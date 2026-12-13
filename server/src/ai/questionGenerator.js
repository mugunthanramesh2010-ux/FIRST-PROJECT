// server/src/ai/questionGenerator.js
// Domain-grounded multimodal question generator for ANY discipline.
// ECE, CSE, Mechanical, Medicine, Law, Economics, Interdisciplinary, etc.
// 100% OFFLINE, ZERO CLOUD.

import { modelRouter } from './modelRouter.js';
import { TASK_TYPES } from './taskClassifier.js';
import { outputValidator } from './outputValidator.js';
import { QUESTION_TYPES, DIFFICULTY_LEVELS } from './questionSchemas.js';
import { GenerateAcademicQuestionPackage } from '../../../src/services/academicAssessmentEngine.js';
import { multiModelOrchestrator } from './orchestrator/multiModelOrchestrator.js';
import { duplicateDetector } from './duplicateDetector.js';
import { dynamicKnowledgeBase } from './dynamicKnowledgeBase.js';
import { domainQuestionPlanner } from './domainQuestionPlanner.js';
import { generationTrace, resolveKnowledgeState, provenanceDescription } from './generationTrace.js';
import { checkHintSpecificityAndConsistency } from './outputValidator.js';
import { deriveQuestionSpecificHints } from './hintGenerator.js';

export class QuestionGenerator {
  /**
   * Generates a grounded, multimodal question using DomainQuestionPlanner -> single llama3.2 -> OutputValidator
   */
  async generateQuestion(context, options = {}) {
    const preTargetPlan = await domainQuestionPlanner.buildAssessmentTarget({
      subject: context.subject || '',
      topic: context.topic || '',
      concept: context.conceptId || context.concept || '',
      learningObjective: context.learningOutcome || context.learningObjective || '',
      difficulty: context.targetDifficulty || context.difficulty || 'Intermediate',
      questionFormat: context.questionType || 'conceptual',
      documentContext: context.documentContext || '',
      referenceEvidence: context.referenceEvidence || [],
      facultyId: context.facultyId || 'FACULTY_DEFAULT',
      index: (context.previouslyAskedQuestions?.length || 0),
      useOllamaDiscovery: Boolean(options.useOllamaDiscovery)
    });

    const enrichedContext = {
      ...context,
      assessmentTarget: preTargetPlan.assessmentTarget,
      subtopic: preTargetPlan.subtopic || context.subtopic || '',
      domainStructure: preTargetPlan.domainStructure
    };

    // 0. Try Single Active Model Orchestrator if enabled
    try {
      const singleModelQ = await multiModelOrchestrator.generateEnsembleQuestion(enrichedContext, options);
      if (singleModelQ) {
        singleModelQ.assessmentTarget = singleModelQ.assessmentTarget || preTargetPlan.assessmentTarget;
        const dupRes = duplicateDetector.checkDuplicate(singleModelQ, enrichedContext.previouslyAskedQuestions || [], {
          subject: enrichedContext.subject,
          topic: enrichedContext.topic,
          concept: enrichedContext.conceptId
        });
        if (!dupRes.isDuplicate) {
          duplicateDetector.recordFingerprint(singleModelQ, enrichedContext);
          return singleModelQ;
        }
      }
    } catch (e) {
      // Continue to local router / deterministic fallback
    }

    const {
      subject,
      topic,
      conceptId,
      learningOutcome,
      targetDifficulty,
      questionType,
      referenceEvidence = []
    } = context;

    // Include acquired Knowledge Base domain structure & subtopic granularity if available
    const kbEntry = dynamicKnowledgeBase.getTopicKnowledge(subject, topic);
    const resolvedAcq = (!kbEntry && referenceEvidence.length === 0)
      ? await dynamicKnowledgeBase.acquireTopicKnowledge({ subject, topic, useOllama: false })
      : null;
    const kbData = kbEntry || resolvedAcq?.knowledge || null;
    const subtopicList = kbData?.knowledgeDimensions?.subtopics || kbData?.subtopics || [];
    const kbSummary = kbData?.knowledgeDimensions
      ? `\nDOMAIN KNOWLEDGE CONTEXT (${kbData.academicDomain || subject}):\nDefinition: ${kbData.knowledgeDimensions.topicDefinition}\nSyllabus Subtopics: ${subtopicList.slice(0, 6).join(', ')}\nKey Terms: ${(kbData.knowledgeDimensions.technicalTerminology || []).slice(0, 8).join(', ')}\n`
      : '';

    const plannedTarget = preTargetPlan.assessmentTarget;
    const targetBlock = `
ASSESSMENT TARGET SPECIFICATION (MANDATORY):
- Discipline Reasoning Focus: ${(preTargetPlan.domainStructure?.dimensions || []).join(', ')}
- Subtopic: ${preTargetPlan.subtopic || topic}
- Specific Concept: ${plannedTarget.concept}
- Measurable Learning Objective: ${plannedTarget.learningObjective}
- Required Reasoning Operation: ${plannedTarget.reasoningOperation}
- Required Knowledge: ${(plannedTarget.requiredKnowledge || []).slice(0, 4).join(' | ') || conceptId}
- Governing Equations / Relations: ${(plannedTarget.governingRelations || []).slice(0, 3).join(' ; ') || 'Domain conservation/constitutive principles'}
`;

    // 1. Build prompt for local Ollama model
    const evidenceText = referenceEvidence.length > 0
      ? `\nFACULTY REFERENCE PASSAGES (STRICT GROUNDING REQUIRED):\n` +
        referenceEvidence.map((p, i) => `[Source: ${p.sourceFile}, p.${p.page}] ${p.text}`).join('\n\n')
      : `\nNO REFERENCE DOCUMENTS: Generate rigorous technical questions grounded strictly in the academic domain of "${subject} -> ${topic}".`;

    const prompt = `You are a distinguished university oral viva examiner in "${subject}".
Conduct an in-depth oral examination on:
Subject: ${subject}
Topic: ${topic}
Concept: ${plannedTarget.concept || conceptId}
Learning Objective: ${plannedTarget.learningObjective || learningOutcome}
Target Difficulty: ${targetDifficulty}
Question Representation: ${questionType}
${targetBlock}${kbSummary}${evidenceText}

Generate exactly ONE concrete, concept-specific viva question assessing a real technical calculation, mechanism, distinction, fault analysis, or derivation.
NEVER ask generic broad-subject questions like "Explain the core mechanism of ${topic}" or "What are the fundamental principles of ${topic}".
${subtopicList.length > 0 ? `Target one concrete subtopic or concept from: ${subtopicList.slice(0, 6).join(', ')}.` : ''}
Support multimodal blocks if appropriate:
- If derivation: ask student to derive the governing relation step-by-step with LaTeX equations.
- If numerical: specify given values, units, formula, and requested quantity.
- If circuit/diagram/graph: describe the SVG or visual parameters clearly.
- If code: provide an algorithm snippet to trace or debug.

Provide 4 question-specific progressive hints grounded in the exact problem parameters above (NEVER write generic phrases like "Recall the basic principles", "Remember the relevant formula", "Think about the relationship", "Check the options carefully", or repeat the same phrase):
- Hint 1 (Targeted Recall): Cite the exact entity, phenomenon, law, or input condition in the question.
- Hint 2 (Relevant Connection): Specify the governing equation, boundary relation, or causal link tying the inputs together.
- Hint 3 (Reasoning Direction): Give the concrete intermediate analytical step needed to compute or diagnose the answer.
- Hint 4 (Near-Solution Guidance): Point directly to the deciding constraint or value check without copying the verbatim final answer.

Return STRICT JSON:
{
  "questionText": "Detailed technical question here",
  "type": "text",
  "bloomLevel": "Application",
  "difficulty": "${targetDifficulty}",
  "questionType": "${questionType}",
  "mathBlock": "Optional LaTeX expression (e.g. \\\\zeta = \\\\frac{c}{2\\\\sqrt{km}})",
  "givenParameters": {"parameter": "value and units"},
  "requiredAnswerConcepts": ["concept1", "concept2", "concept3"],
  "rubric": {
    "step1": "State governing law and assumptions",
    "step2": "Apply analytical transformation",
    "step3": "Derive final expression with units"
  },
  "hints": [
    "Targeted Recall: ...",
    "Relevant Connection: ...",
    "Reasoning Direction: ...",
    "Near-Solution Guidance: ..."
  ],
  "expectedKeywords": ["keyword1", "keyword2", "keyword3"]
}`;

    // 2. Execute via SINGLE active local model (bounded retries for validation/duplication; no second model!)
    const taskKey = ['derivation', 'numerical', 'circuit', 'code'].includes(questionType)
      ? TASK_TYPES.COMPLEX_REASONING_QUESTION
      : TASK_TYPES.FAST_QUESTION;

    for (let attempt = 1; attempt <= 2; attempt++) {
      const genStart = Date.now();
      const res = await modelRouter.executeTask(taskKey, prompt, { questionType });

      if (res.success && res.data && res.data.questionText) {
        const qData = res.data;
        qData.id = `q_ai_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        qData.conceptId = conceptId;
        qData.concept = qData.concept || plannedTarget.concept || conceptId;
        qData.learningObjective = qData.learningObjective || plannedTarget.learningObjective;
        qData.assessmentTarget = plannedTarget;
        qData.topic = topic;
        qData.subject = subject;
        qData.referenceEvidence = referenceEvidence;
        qData.sourceType = referenceEvidence.length > 0 ? 'reference_grounded' : 'domain_model_grounded';
        qData.knowledgeState = resolveKnowledgeState({
          sourceType: qData.sourceType,
          hasUploadedDoc: referenceEvidence.length > 0,
          hasVerifiedKb: Boolean(kbEntry)
        });
        qData.provenanceLabel = provenanceDescription(qData.knowledgeState);
        qData.telemetry = res.telemetry;

        // If raw LLM hints are generic, short, incomplete, or repetitive, derive progressive question-specific hints
        const rawHintCheck = checkHintSpecificityAndConsistency(qData, { ...enrichedContext, assessmentTarget: plannedTarget }, { strict: true });
        if (!rawHintCheck.passed) {
          qData.hints = deriveQuestionSpecificHints(qData, { assessmentTarget: plannedTarget, actualConcept: qData.concept });
        }

        const validation = outputValidator.validate(qData, {
          ...enrichedContext,
          assessmentTarget: plannedTarget,
          subtopics: subtopicList,
          knowledgeKeywords: kbData?.knowledgeDimensions?.technicalTerminology || [],
          strictConsistency: true
        });
        if (validation.isValid) {
          duplicateDetector.recordFingerprint(validation.sanitizedQuestion, context);
          generationTrace.record({
            subject,
            topic,
            knowledgeState: qData.knowledgeState,
            retrievedDocumentIds: referenceEvidence.map(p => p.documentId || p.sourceFile).filter(Boolean),
            conceptIds: [qData.concept],
            learningObjectives: [qData.learningObjective],
            questionFormats: [questionType],
            model: res.telemetry?.model || 'llama3.2:latest',
            durationMs: Date.now() - genStart,
            rejectedCount: attempt - 1,
            acceptedCount: 1,
            acceptedQuestionIds: [qData.id]
          });
          return validation.sanitizedQuestion;
        }
      }
    }

    // 3. Procedural Fallback when local Ollama is offline or generation invalid
    return this.generateProceduralFallbackQuestion(context);
  }

  /**
   * Deterministic domain-grounded synthesis (activates when Ollama is offline)
   * 100% offline, zero cloud, completely domain-accurate.
   */
  generateProceduralFallbackQuestion(context) {
    const {
      subject,
      topic,
      conceptId,
      targetDifficulty,
      questionType,
      referenceEvidence,
      previouslyAskedQuestions = []
    } = context;

    const cleanTopic = topic || subject || 'General Engineering';
    const cleanSubj = subject || topic || 'General Engineering';
    const isDerivation = questionType === 'derivation';
    const isNumerical = questionType === 'numerical';
    const isCircuit = questionType === 'circuit_analysis';
    const isCaseStudy = questionType === 'case_study';
    const isMcq = questionType === 'mcq';

    const seenIds = new Set(previouslyAskedQuestions.map(q => q?.id).filter(Boolean));
    const seenFps = new Set(previouslyAskedQuestions.map(q => q?.semanticFingerprint).filter(Boolean));

    // 1. Resolve through Academic Assessment Registry first (with index + seenQuestionIds for non-repetition!)
    const acadPkg = GenerateAcademicQuestionPackage({
      subjectName: cleanSubj,
      topic: cleanTopic,
      concept: conceptId || cleanTopic,
      questionType: questionType || 'conceptual',
      difficulty: targetDifficulty || 'Intermediate',
      academicLevel: 'Undergraduate',
      referenceEvidence,
      referencePassages: referenceEvidence,
      index: previouslyAskedQuestions.length + 1,
      seenQuestionIds: seenIds,
      seenFingerprints: seenFps
    });

    if (acadPkg && acadPkg.valid && (acadPkg.verifiedReference || referenceEvidence?.length > 0)) {
      return {
        id: acadPkg.id || `q_proc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        subject: acadPkg.subject,
        topic: acadPkg.topic,
        subtopic: acadPkg.subtopic || acadPkg.topic,
        conceptId: acadPkg.concept,
        concept: acadPkg.concept,
        assessmentTarget: context.assessmentTarget || null,
        questionText: acadPkg.questionText,
        text: acadPkg.questionText,
        type: acadPkg.type,
        questionType: acadPkg.questionType,
        difficulty: acadPkg.difficulty,
        bloomLevel: acadPkg.bloomLevel,
        options: acadPkg.options,
        correctIndex: acadPkg.correctIndex,
        modelAnswer: acadPkg.modelAnswer,
        explanation: acadPkg.explanation,
        diagramSvg: acadPkg.diagramSvg || null,
        referenceEvidence: referenceEvidence || [],
        sourceType: 'registered_academic_curriculum',
        requiredAnswerConcepts: Object.values(acadPkg.rubric || {}),
        rubric: acadPkg.rubric,
        hints: acadPkg.hints,
        expectedKeywords: acadPkg.expectedKeywords,
        telemetry: {
          provider: 'academic_assessment_engine',
          fallbackUsed: true,
          durationMs: 2
        }
      };
    }

    // Do NOT synthesize regex/keyword-guessed fallback prose for unknown open-world topics.
    // Instead return an honest insufficient-knowledge error requesting approved documents or active AI discovery.
    return {
      id: `q_gap_${Date.now()}`,
      valid: false,
      error: acadPkg?.error || 'INSUFFICIENT_TOPIC_KNOWLEDGE',
      message: acadPkg?.message || `Insufficient verified academic knowledge or reference documents for "${cleanSubj} -> ${cleanTopic}". Upload reference material or enable local AI discovery to populate concepts before generating questions.`,
      subject: cleanSubj,
      topic: cleanTopic,
      questionText: ''
    };
  }
}

export const questionGenerator = new QuestionGenerator();
