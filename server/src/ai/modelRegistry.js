// server/src/ai/modelRegistry.js
// Discovers, catalogues, and assigns roles to locally installed Ollama AI models.
// 100% OFFLINE, ZERO CLOUD.

const OLLAMA_BASE_URL = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';

export const SINGLE_ACTIVE_MODEL = 'llama3.2:latest';

// Documented backup of legacy 4-role configuration prior to single-model consolidation
export const LEGACY_MULTI_MODEL_BACKUP = {
  consolidatedAt: '2026-12-12',
  reason: 'Empirical benchmark selected llama3.2:latest (3.2B Q4_K_M, num_ctx=2048) over llama3.2:1b (failed Carnot calculation 0.375 vs 0.5 & emitted ["1","2","3","4"] MCQ options), llama3:latest (8B, 5.91 GB & 26s, failed Carnot 0.833), and cloud_gpt (requires external network).',
  legacyRoles: {
    fast: 'llama3.2:1b',
    reasoning: 'llama3.2:latest',
    review: 'llama3:latest',
    cloud: 'gpt-4o-mini'
  }
};

export const TASK_ROLES = {
  FAST: 'fast',
  REASONING: 'reasoning',
  REVIEW: 'review',
  EMBEDDING: 'embedding',
  VISION: 'vision'
};

// Known local model profiles and their operational characteristics
const MODEL_PROFILES = {
  'llama3.2:1b': {
    family: 'llama',
    role: TASK_ROLES.FAST,
    contextWindow: 4096,
    speedScore: 98,
    reasoningScore: 78,
    strengths: ['Low latency', 'Concept-specific short questions', 'Taxonomy classification', 'Progressive hints']
  },
  'llama3.2:latest': {
    family: 'llama',
    role: TASK_ROLES.REASONING,
    contextWindow: 8192,
    speedScore: 82,
    reasoningScore: 91,
    strengths: ['Balanced reasoning', 'Conceptual analysis', 'Indirect hints', 'Structured evaluation']
  },
  'llama3:latest': {
    family: 'llama',
    role: TASK_ROLES.REASONING,
    contextWindow: 8192,
    speedScore: 72,
    reasoningScore: 95,
    strengths: ['Deep reasoning', 'Mathematical derivations', 'Misconception analysis', 'Multi-step proofs']
  },
  'qwen2.5:1.5b': {
    family: 'qwen',
    role: TASK_ROLES.FAST,
    contextWindow: 8192,
    speedScore: 95,
    reasoningScore: 82,
    strengths: ['Fast structured output', 'Code reasoning', 'STEM definitions']
  },
  'qwen2.5:3b': {
    family: 'qwen',
    role: TASK_ROLES.REASONING,
    contextWindow: 8192,
    speedScore: 85,
    reasoningScore: 92,
    strengths: ['Complex derivations', 'Circuit reasoning', 'Mathematical checks']
  }
};

class ModelRegistry {
  constructor() {
    this.installedModels = [];
    // Single Active AI Architecture: all active roles map strictly to ONE model (llama3.2:latest)
    this.roleAssignments = {
      [TASK_ROLES.FAST]: SINGLE_ACTIVE_MODEL,
      [TASK_ROLES.REASONING]: SINGLE_ACTIVE_MODEL,
      [TASK_ROLES.REVIEW]: SINGLE_ACTIVE_MODEL,
      [TASK_ROLES.EMBEDDING]: null,
      [TASK_ROLES.VISION]: null
    };
    this.lastDiscovered = null;
    this.preferredModel = SINGLE_ACTIVE_MODEL;
  }

  /**
   * Discover installed models from Ollama runtime
   */
  async discoverModels() {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(`${OLLAMA_BASE_URL}/api/tags`, { signal: controller.signal });
      clearTimeout(timeout);

      if (!res.ok) {
        throw new Error(`Ollama returned status ${res.status}`);
      }

      const data = await res.json();
      const rawModels = (data.models || []).map(m => m.name);
      this.installedModels = rawModels;
      this.lastDiscovered = new Date().toISOString();

      this._recomputeAssignments();
      return {
        available: true,
        installedModels: this.installedModels,
        assignments: this.roleAssignments,
        lastDiscovered: this.lastDiscovered
      };
    } catch (err) {
      this.installedModels = [];
      return {
        available: false,
        installedModels: [],
        assignments: this.roleAssignments,
        error: err.message,
        fallbackMode: 'procedural_ontology'
      };
    }
  }

  /**
   * Pin ONE active model (llama3.2:latest preferred) across all tasks — never load multiple models concurrently
   */
  _recomputeAssignments() {
    const list = this.installedModels;
    if (list.length === 0) return;

    const selected =
      list.find(m => m === SINGLE_ACTIVE_MODEL) ||
      list.find(m => m.includes('llama3.2:latest')) ||
      list.find(m => m.includes('3b') || m.includes('qwen2.5:3b')) ||
      list[0];

    this.roleAssignments[TASK_ROLES.FAST] = selected;
    this.roleAssignments[TASK_ROLES.REASONING] = selected;
    this.roleAssignments[TASK_ROLES.REVIEW] = selected;
    this.roleAssignments[TASK_ROLES.VISION] = null;
    this.roleAssignments[TASK_ROLES.EMBEDDING] = null;

    this.preferredModel = selected;
  }

  /**
   * Get the single active model (same model across all roles to prevent multi-model memory spikes)
   */
  getModelForRole(role) {
    return this.preferredModel || this.roleAssignments[role] || SINGLE_ACTIVE_MODEL;
  }

  /**
   * Get metadata profile for a model
   */
  getModelProfile(modelName) {
    return MODEL_PROFILES[modelName] || {
      family: 'custom',
      role: TASK_ROLES.REASONING,
      contextWindow: 4096,
      speedScore: 70,
      reasoningScore: 80,
      strengths: ['General Local Inference']
    };
  }

  /**
   * Get user-visible AI status manifest
   */
  getStatusManifest() {
    return {
      ollamaUrl: OLLAMA_BASE_URL,
      isOnline: this.installedModels.length > 0,
      installedModels: this.installedModels,
      roleAssignments: this.roleAssignments,
      preferredModel: this.preferredModel,
      lastDiscovered: this.lastDiscovered,
      aiMode: this.installedModels.length > 0 ? 'single_local_model_ollama' : 'airgap_procedural_ontology',
      singleActiveModel: this.preferredModel,
      offlineGuaranteed: true
    };
  }
}

export const modelRegistry = new ModelRegistry();
