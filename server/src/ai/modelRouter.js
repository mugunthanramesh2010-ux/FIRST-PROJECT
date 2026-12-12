// server/src/ai/modelRouter.js
// Central Orchestrator & Task-Based Router for Local Ollama AI Models.
// 100% OFFLINE, ZERO CLOUD.

import { modelRegistry, TASK_ROLES, SINGLE_ACTIVE_MODEL } from './modelRegistry.js';
import { modelHealth } from './modelHealth.js';
import { taskClassifier, TASK_TYPES } from './taskClassifier.js';
import { modelPolicy } from './modelPolicy.js';

const OLLAMA_BASE_URL = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';

export class ModelRouter {
  /**
   * Execute an assessment task through the appropriate local model
   * @param {string} taskType - Key from TASK_TYPES
   * @param {string} prompt - Assessment prompt
   * @param {object} options - Context, temperature, systemPrompt, etc.
   */
  async executeTask(taskType, prompt, options = {}) {
    const startTime = Date.now();
    const requirements = taskClassifier.classify(taskType, options);
    // Single-model architecture: always run the single selected active model (llama3.2:latest)
    const assignedModel = modelRegistry.getModelForRole(TASK_ROLES.REASONING) || SINGLE_ACTIVE_MODEL;

    // If no models are installed or Ollama was discovered offline, fast-path to offline fallback
    if (modelRegistry.installedModels.length === 0) {
      return {
        success: false,
        fallbackRequired: true,
        error: 'Local Ollama runtime offline. Active mode: airgap procedural ontology.',
        telemetry: {
          taskType,
          fallbackUsed: true,
          provider: 'offline_fallback'
        }
      };
    }

    modelPolicy.assertZeroCloud(`${OLLAMA_BASE_URL}/api/generate`);
    modelHealth.trackRequestStart();
    await modelPolicy.acquireWorkerSlot();

    let attempts = 0;
    const maxAttempts = modelPolicy.maxRetries + 1;
    let lastError = null;
    let rawResponse = null;
    let chosenModel = assignedModel;
    let fallbackUsed = false;

    try {
      while (attempts < maxAttempts) {
        attempts++;
        try {
          const controller = new AbortController();
          const timeoutMs = options.timeoutMs || requirements.timeoutMs;
          const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

          const payload = {
            model: chosenModel,
            prompt: prompt,
            system: options.systemPrompt || 'You are an authoritative oral viva examiner. Return strictly valid JSON.',
            stream: false,
            format: 'json',
            options: {
              temperature: options.temperature ?? requirements.temperature,
              num_predict: Math.min(900, requirements.maxTokens || 700),
              top_p: 0.9,
              num_ctx: 2048 // Bounded KV cache keeps footprint ~2.3 GB VRAM instead of 18+ GB
            }
          };

          const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: controller.signal
          });
          clearTimeout(timeoutId);

          if (!res.ok) {
            const errBody = await res.text();
            throw new Error(`Ollama returned status ${res.status}: ${errBody}`);
          }

          const resData = await res.json();
          rawResponse = resData.response;
          break; // Successful call
        } catch (err) {
          lastError = err;
          // If connection refused, Ollama daemon is offline -> break immediately
          if (err.cause?.code === 'ECONNREFUSED' || err.message?.includes('fetch failed') || err.message?.includes('ECONNREFUSED')) {
            modelRegistry.installedModels = [];
            break;
          }
          // Single-model guarantee: never automatically failover to another AI model!
        }
      }

      const durationMs = Date.now() - startTime;

      if (!rawResponse) {
        // Ollama offline or all attempts exhausted -> Clean procedural fallback flag
        modelHealth.trackRequestEnd(false, durationMs);
        return {
          success: false,
          fallbackRequired: true,
          error: lastError ? lastError.message : 'Local model invocation exhausted',
          telemetry: {
            taskType,
            attemptedModel: chosenModel,
            durationMs,
            fallbackUsed: true,
            provider: 'offline_fallback'
          }
        };
      }

      modelHealth.trackRequestEnd(true, durationMs);

      // Attempt to parse structured JSON
      let parsedJson = null;
      try {
        parsedJson = JSON.parse(rawResponse);
      } catch (jsonErr) {
        // Clean markdown code blocks if Ollama included them
        const cleaned = rawResponse.replace(/```json\s*/gi, '').replace(/```\s*$/g, '').trim();
        try {
          parsedJson = JSON.parse(cleaned);
        } catch (e) {
          parsedJson = { rawText: rawResponse };
        }
      }

      return {
        success: true,
        data: parsedJson,
        raw: rawResponse,
        telemetry: {
          taskType,
          model: chosenModel,
          role: requirements.role,
          durationMs,
          fallbackUsed,
          provider: 'ollama'
        }
      };
    } finally {
      modelPolicy.releaseWorkerSlot();
    }
  }

  /**
   * Secondary multi-model review removed (single-AI architecture uses deterministic checks instead)
   */
  async runIndependentReview(primaryEvaluation, question, studentAnswer) {
    return {
      reviewed: false,
      consensus: true,
      note: 'Deterministic rubric cross-check active; secondary model call disabled to avoid multi-AI overhead.'
    };
  }
}

export const modelRouter = new ModelRouter();
