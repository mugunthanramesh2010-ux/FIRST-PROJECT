// server/src/apiDispatcher.js
// Central API Request Dispatcher for VIVA ANALYSER.
// Directly integrated into standalone server (server.cjs) and Vite dev server (vite.config.js).
// 100% OFFLINE, ZERO CLOUD.

import { accountService } from './services/accounts.js';
import { sessionService } from './services/sessions.js';
import { modelRegistry, SINGLE_ACTIVE_MODEL } from './ai/modelRegistry.js';
import { outputValidator, checkHintSpecificityAndConsistency } from './ai/outputValidator.js';
import { duplicateDetector } from './ai/duplicateDetector.js';
import { modelHealth } from './ai/modelHealth.js';
import { contextBuilder } from './ai/contextBuilder.js';
import { questionGenerator } from './ai/questionGenerator.js';
import { answerAnalyser } from './ai/answerAnalyser.js';
import { hintGenerator, deriveQuestionSpecificHints } from './ai/hintGenerator.js';
import { difficultyEngine } from './ai/difficultyEngine.js';
import { masteryEngine } from './ai/masteryEngine.js';
import { documentProcessor } from './ai/documentProcessor.js';
import { referenceRetriever } from './ai/referenceRetriever.js';
import { eventLogger } from './antiCheat/eventLogger.js';
import { generateOfflineDeepQuestions } from '../../src/services/aiQuestionService.js';
import { sessionPlanner } from './ai/sessionPlanner.js';
import { learningMemory } from './services/learningMemory.js';
import { multiModelOrchestrator } from './ai/orchestrator/multiModelOrchestrator.js';
import { assessmentManager } from './services/assessmentManager.js';
import { conceptGraphEngine } from './ai/conceptGraphEngine.js';
import { adaptiveStudentIntelligence } from './ai/adaptiveStudentIntelligence.js';
import { selfLearningService } from './services/selfLearningService.js';
import { dynamicKnowledgeBase } from './ai/dynamicKnowledgeBase.js';
import { domainQuestionPlanner } from './ai/domainQuestionPlanner.js';
import { generationTrace, resolveKnowledgeState, provenanceDescription } from './ai/generationTrace.js';
import { GenerateAcademicQuestionPackage } from '../../src/services/academicAssessmentEngine.js';

export async function handleApiRequest(pathname, method, body, headers = {}) {
  // Extract session token from Authorization header or Cookie
  const authHeader = headers['authorization'] || headers['Authorization'] || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : (headers['x-session-token'] || null);
  const session = sessionService.getSession(token);

  // 1. AUTH ROUTES
  if (pathname === '/api/auth/register' && method === 'POST') {
    return accountService.register(body);
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    const authRes = accountService.authenticate(body.username, body.password);
    if (!authRes.success) {
      return { status: 401, body: authRes };
    }
    const sess = sessionService.createSession(authRes.user);
    return {
      status: 200,
      body: {
        success: true,
        user: authRes.user,
        sessionId: sess.sessionId,
        token: sess.sessionId
      }
    };
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    sessionService.destroySession(token);
    return { status: 200, body: { success: true } };
  }

  if (pathname === '/api/auth/session' && method === 'GET') {
    if (!session) {
      return { status: 401, body: { authenticated: false, error: 'Session expired or invalid.' } };
    }
    return { status: 200, body: { authenticated: true, user: session } };
  }

  if (pathname === '/api/auth/recovery/request' && method === 'POST') {
    return { status: 200, body: accountService.generateRecoveryToken(body.username) };
  }

  if (pathname === '/api/auth/recovery/reset' && method === 'POST') {
    const resetRes = accountService.resetPasswordWithToken(body.username, body.token, body.newPassword);
    if (resetRes.success) {
      sessionService.destroyUserSessions(body.username);
    }
    return { status: resetRes.success ? 200 : 400, body: resetRes };
  }

  // 2. AI MODEL STATUS & ORCHESTRATION
  if (pathname === '/api/ai/models/status' && method === 'GET') {
    const health = await modelHealth.checkHealth();
    return { status: 200, body: { success: true, ...health } };
  }
  // 2b. ENSEMBLE ORCHESTRATION STATUS (Faculty only)
  if (pathname === '/api/ai/orchestrator/status' && method === 'GET') {
    const status = await multiModelOrchestrator.getOrchestrationStatus();
    return { status: 200, body: { success: true, ...status } };
  }

  // 2c. TEN-STAGE TOPIC-LOCKED CURRICULUM SESSION PLAN
  if (pathname === '/api/ai/viva/session-plan' && method === 'POST') {
    const { subject, topic, count, mode } = body;
    const plan = sessionPlanner.createSessionPlan(subject, topic, { count: count || 10, mode: mode || 'Mixed' });
    return { status: 200, body: { success: true, plan } };
  }

  // 3. GROUNDED MULTIMODAL QUESTION GENERATION
  if (pathname === '/api/ai/viva/grounded-question' && method === 'POST') {
    const context = contextBuilder.buildContext({
      facultyId: session?.username || body.facultyId || 'FACULTY_DEFAULT',
      subject: body.subject || 'Engineering',
      subjectId: body.subjectId || 'ENG',
      unit: body.unit || 'Unit 1',
      topic: body.topic || 'Core Concept',
      subtopic: body.subtopic || '',
      conceptId: body.conceptId || '',
      learningOutcome: body.learningOutcome || 'Demonstrate deep conceptual and analytical understanding',
      targetDifficulty: body.difficulty || 'moderate',
      questionType: body.questionType || 'conceptual',
      previouslyAsked: body.previouslyAsked || [],
      knownMisconceptions: body.knownMisconceptions || []
    });

    if (Array.isArray(body.referenceEvidence) && body.referenceEvidence.length > 0 && (!context.referenceEvidence || context.referenceEvidence.length === 0)) {
      context.referenceEvidence = body.referenceEvidence;
    }

    const question = await questionGenerator.generateQuestion(context, body);

    // Strict student-facing isolation: strip answer keys, rubrics, and internal model telemetry
    const isStudent = body.isStudentFacing || session?.role === 'student' || body.role === 'student';
    let safeQuestion = question;
    if (isStudent && question) {
      const { correctIndex, modelAnswer, rubric, telemetry, sourceInstance, distractorRationales, optionsRationale, ...sanitized } = question;
      safeQuestion = sanitized;
    }

    return {
      status: 200,
      body: {
        success: true,
        question: safeQuestion,
        context: {
          conceptId: context.conceptId,
          sourceType: context.sourceType,
          evidenceCount: context.referenceEvidence.length
        }
      }
    };
  }

  // 4. LAYERED ANSWER EVALUATION
  if (pathname === '/api/ai/viva/evaluate-layered' && method === 'POST') {
    const { question, studentAnswer, hintsUsed, answerTimeSec, sessionId } = body;
    const studentId = session?.username || body.studentId || 'STUDENT';

    const evaluation = await answerAnalyser.evaluateAnswer({
      question,
      studentAnswer,
      hintsUsed: hintsUsed || 0,
      answerTimeSec: answerTimeSec || 0
    });

    const masterySummary = masteryEngine.updateMastery(
      sessionId || `sess_${Date.now()}`,
      studentId,
      question,
      evaluation,
      { hintsUsed, timeSpentSec: answerTimeSec }
    );

    // Record in persistent learning memory and get topic-adaptive progression
    const persistentRecord = learningMemory.recordInteraction(
      studentId,
      question,
      studentAnswer,
      evaluation,
      { hintsUsed, timeSpentSec: answerTimeSec }
    );

    const adaptiveStep = learningMemory.getAdaptiveStep(
      studentId,
      question.subject,
      question.topic,
      body.assessmentMode || 'practice'
    );

    const adaptiveNext = difficultyEngine.determineNextStep(
      evaluation,
      question,
      masterySummary.historyCount
    );

    return {
      status: 200,
      body: {
        success: true,
        evaluation,
        adaptiveNext,
        adaptiveStep,
        masterySummary,
        persistentRecord
      }
    };
  }

  // 4b. STUDENT TOPIC-SPECIFIC LEARNING PROFILE
  if (pathname === '/api/ai/viva/learning-profile' && method === 'GET') {
    const studentId = session?.username || body.studentId || 'STUDENT';
    const profile = learningMemory.getStudentProfile(studentId);
    return { status: 200, body: { success: true, profile } };
  }

  // 5. CONCEPT-SPECIFIC PROGRESSIVE HINT
  if (pathname === '/api/ai/viva/hint' && method === 'POST') {
    const { question, currentHintLevel = 0, missingConcepts = [], studentError = null, errorCategory = null, studentAnswer = null } = body;
    const hint = hintGenerator.getNextHint(question, currentHintLevel, { missingConcepts, studentError, errorCategory, studentAnswer });
    return { status: 200, body: { success: true, hint } };
  }

  // 6. FACULTY DOCUMENT UPLOAD & INGESTION (PDF, DOCX, PPTX, XLSX, CSV, TXT, Images, ZIP)
  if ((pathname === '/api/documents/upload' || pathname === '/api/documents/process') && method === 'POST') {
    if (session && session.role !== 'faculty') {
      return { status: 403, body: { success: false, error: 'Only faculty members may upload reference documents.' } };
    }
    const facultyId = session?.username || body.facultyId || 'FACULTY_DEFAULT';
    const { subjectId = 'GENERAL', filename, textContent, contentPayload, metadata = {} } = body;
    const payload = contentPayload !== undefined ? contentPayload : textContent;

    const result = documentProcessor.processDocument(facultyId, subjectId, filename, payload, metadata);

    // Automatically expand DynamicKnowledgeBase when subject + topic are provided
    if (result.success && result.chunks?.length > 0 && metadata?.subject && metadata?.topic) {
      const kbRes = dynamicKnowledgeBase.ingestDocumentKnowledge(
        metadata.subject,
        metadata.topic,
        result.chunks,
        {
          subjectId,
          interdisciplinary: Boolean(metadata.interdisciplinary)
        }
      );
      if (!kbRes.success && kbRes.error === 'CROSS_SUBJECT_CONTAMINATION') {
        // Purge contaminated file & chunks immediately so it can never pollute retrieval
        documentProcessor.removeDocument(facultyId, subjectId, result.filename || filename);
        return {
          status: 400,
          body: {
            success: false,
            error: kbRes.error,
            message: kbRes.message,
            foreignDomain: kbRes.foreignDomain,
            matchedForeignTerms: kbRes.matchedForeignTerms
          }
        };
      }
      if (kbRes.success && kbRes.knowledge) {
        result.knowledgeAcquired = {
          topic: kbRes.knowledge.topic,
          subject: kbRes.knowledge.subject,
          evidenceStatus: kbRes.knowledge.evidenceStatus,
          concepts: kbRes.knowledge.concepts.map(c => c.name),
          learningObjectives: kbRes.knowledge.learningObjectives,
          technicalTerminology: kbRes.knowledge.knowledgeDimensions?.technicalTerminology || []
        };
      }
    }

    return { status: 200, body: result };
  }

  // 6b-ext. DYNAMIC TOPIC KNOWLEDGE ACQUISITION & INSPECTION APIS
  if (pathname === '/api/knowledge/acquire' && method === 'POST') {
    const facultyId = session?.username || body.facultyId || 'FACULTY_DEFAULT';
    const acqRes = await dynamicKnowledgeBase.acquireTopicKnowledge({
      subject: body.subject || body.subjectName,
      topic: body.topic,
      subjectId: body.subjectId || '',
      facultyId,
      documentContext: body.documentContext || '',
      referencePassages: body.referencePassages || [],
      staffSyllabus: body.staffSyllabus || '',
      interdisciplinary: Boolean(body.interdisciplinary),
      useOllama: body.useOllama !== false,
      requireVerifiedKnowledge: body.requireVerifiedKnowledge !== false,
      timeoutMs: body.timeoutMs || 20000
    });
    return {
      status: acqRes.adequateKnowledge ? 200 : (acqRes.error === 'CROSS_SUBJECT_CONTAMINATION' ? 400 : 200),
      body: {
        success: Boolean(acqRes.adequateKnowledge),
        ...acqRes
      }
    };
  }

  if (pathname === '/api/knowledge/inspect' && (method === 'GET' || method === 'POST')) {
    const subj = body.subject || body.subjectName || headers['x-subject'];
    const top = body.topic || headers['x-topic'];
    const kb = dynamicKnowledgeBase.getTopicKnowledge(subj, top);
    return {
      status: kb ? 200 : 404,
      body: kb ? { success: true, knowledge: kb } : { success: false, error: 'TOPIC_KNOWLEDGE_NOT_FOUND' }
    };
  }

  if (pathname === '/api/knowledge/update' && method === 'POST') {
    if (session && session.role !== 'faculty') {
      return { status: 403, body: { success: false, error: 'Only faculty may modify topic knowledge entries.' } };
    }
    const updRes = dynamicKnowledgeBase.updateTopicKnowledge(
      body.subject || body.subjectName,
      body.topic,
      body.updates || {}
    );
    return { status: updRes.success ? 200 : 404, body: updRes };
  }

  // 6b. LIST & INSPECT PROCESSED DOCUMENTS
  if (pathname === '/api/documents/list' && (method === 'GET' || method === 'POST')) {
    const facultyId = session?.username || body.facultyId || 'FACULTY_DEFAULT';
    const subjectId = body.subjectId || 'GENERAL';
    const docs = documentProcessor.listProcessedDocuments(facultyId, subjectId);
    return { status: 200, body: { success: true, count: docs.length, documents: docs } };
  }

  if (pathname === '/api/documents/inspect' && (method === 'GET' || method === 'POST')) {
    const facultyId = session?.username || body.facultyId || 'FACULTY_DEFAULT';
    const { subjectId = 'GENERAL', filename } = body;
    const doc = documentProcessor.getProcessedDocument(facultyId, subjectId, filename);
    return { status: doc.found ? 200 : 404, body: doc };
  }

  if (pathname === '/api/documents/update-chunks' && method === 'POST') {
    if (session && session.role !== 'faculty') {
      return { status: 403, body: { success: false, error: 'Only faculty members may edit document chunks.' } };
    }
    const facultyId = session?.username || body.facultyId || 'FACULTY_DEFAULT';
    const { subjectId = 'GENERAL', filename, chunks = [] } = body;
    const res = documentProcessor.updateDocumentChunks(facultyId, subjectId, filename, chunks);
    return { status: 200, body: res };
  }

  // 6c. HYBRID SOURCE RETRIEVAL
  if (pathname === '/api/documents/retrieve' && method === 'POST') {
    const facultyId = session?.username || body.facultyId || 'FACULTY_DEFAULT';
    const { subjectId = 'GENERAL', topic, concept, learningObjective, maxPassages = 5, exclusiveSourceOnly = false, requiredFormat } = body;
    const res = referenceRetriever.retrievePassages(facultyId, subjectId, topic, maxPassages, {
      concept,
      learningObjective,
      exclusiveSourceOnly,
      requiredFormat
    });
    return { status: 200, body: res };
  }

  // 6d. CONCEPT KNOWLEDGE GRAPH
  if (pathname === '/api/ai/concept-graph' && method === 'POST') {
    const { subject, topic, referencePassages = [] } = body;
    const graph = conceptGraphEngine.buildConceptGraph(subject, topic, referencePassages);
    return { status: 200, body: { success: true, graph } };
  }

  // 6e. SELF-LEARNING ARENA APIS
  if (pathname === '/api/ai/self-learning/module' && method === 'POST') {
    const facultyId = session?.username || body.facultyId || 'FACULTY_DEFAULT';
    const { subject, topic, exclusiveSourceOnly = false } = body;
    const modData = selfLearningService.getLearningModule(subject, topic, facultyId, { exclusiveSourceOnly });
    return { status: 200, body: modData };
  }

  if (pathname === '/api/ai/self-learning/practice' && method === 'POST') {
    const { subject, topic, count = 5, exclusiveSourceOnly = false, referencePassages = [] } = body;
    const pSet = selfLearningService.generatePracticeSet(subject, topic, count, { exclusiveSourceOnly, referencePassages });
    return { status: 200, body: pSet };
  }

  if (pathname === '/api/ai/self-learning/attempt' && method === 'POST') {
    const studentId = session?.username || body.studentId || 'STUDENT';
    const { subject, topic, question, selectedIndex, hintsUsed = 0, timeSpentSec = 20 } = body;
    const aRes = selfLearningService.submitPracticeAttempt({
      studentId,
      subject,
      topic,
      question,
      selectedIndex,
      hintsUsed,
      timeSpentSec
    });
    return { status: 200, body: aRes };
  }

  // 6f. ADAPTIVE INTELLIGENCE BKT / IRT EVIDENCE UPDATE
  if (pathname === '/api/ai/adaptive/update-evidence' && method === 'POST') {
    const studentId = session?.username || body.studentId || 'STUDENT';
    const { subject, topic, question, studentAnswer, isCorrect, hintsUsed = 0, responseTimeSeconds = 30 } = body;
    const adRes = adaptiveStudentIntelligence.processAnswerAndPlanNext({
      studentId,
      subject,
      topic,
      question,
      studentAnswer,
      isCorrect,
      hintsUsed,
      responseTimeSeconds
    });
    return { status: 200, body: { success: true, ...adRes } };
  }

  // 6g. DYNAMIC ADAPTIVE NEXT-QUESTION GENERATION ACROSS ANY TOPIC
  if (pathname === '/api/ai/adaptive/next-question' && method === 'POST') {
    const studentId = session?.username || body.studentId || 'STUDENT';
    const {
      subject,
      topic,
      question,
      studentAnswer,
      isCorrect,
      hintsUsed = 0,
      responseTimeSeconds = 30,
      previousQuestions = [],
      questionType = 'mcq',
      isStudentFacing = true
    } = body;

    const adRes = adaptiveStudentIntelligence.processAnswerAndPlanNext({
      studentId,
      subject,
      topic,
      question: question || { id: 'q_init', concept: body.concept || topic, format: 'Theory' },
      studentAnswer,
      isCorrect: Boolean(isCorrect),
      hintsUsed,
      responseTimeSeconds
    });

    const acq = await dynamicKnowledgeBase.acquireTopicKnowledge({
      subject,
      topic,
      facultyId: body.facultyId || 'FACULTY_DEFAULT',
      documentContext: body.documentContext || '',
      useOllama: false
    });

    const concepts = acq.adequateKnowledge && acq.knowledge?.concepts?.length > 0 ? acq.knowledge.concepts : [];
    const seenTexts = new Set((previousQuestions || []).map(pq => String(pq.questionText || pq.text || '').toLowerCase().trim()));
    const studentState = adaptiveStudentIntelligence.getStudentState(studentId, subject, topic);

    let chosenConcept = null;
    const currentConceptName = question?.concept || question?.conceptId || adRes.adaptiveDecision?.targetConcept || '';
    if (concepts.length > 0) {
      if (adRes.adaptiveDecision?.action === 'REMEDIATE_SIMPLIFIED' || adRes.adaptiveDecision?.action === 'DIAGNOSTIC_RETRY') {
        chosenConcept = concepts.find(c =>
          c.name === currentConceptName ||
          c.name.toLowerCase().includes(currentConceptName.toLowerCase()) ||
          currentConceptName.toLowerCase().includes(c.name.toLowerCase())
        ) || (currentConceptName ? {
          name: currentConceptName,
          learningObjective: `Remediate and reinforce understanding of ${currentConceptName} in ${topic}`,
          evidencePassages: acq.knowledge?.passages || []
        } : concepts[0]);
      } else {
        // Student succeeded -> progress to next unvisited / lowest-mastery concept in the same topic
        const scored = [...concepts].sort((a, b) => {
          const mA = studentState.conceptMastery[a.name]?.pMastery ?? 0;
          const mB = studentState.conceptMastery[b.name]?.pMastery ?? 0;
          return mA - mB;
        });
        chosenConcept = scored.find(c =>
          c.name !== currentConceptName &&
          !c.name.toLowerCase().includes(currentConceptName.toLowerCase())
        ) || scored[0];
      }
    }

    const pkg = GenerateAcademicQuestionPackage({
      subjectName: subject,
      topic,
      concept: chosenConcept?.name || adRes.adaptiveDecision?.targetConcept || topic,
      learningObjective: chosenConcept?.learningObjective || '',
      questionType,
      difficulty: adRes.adaptiveDecision?.recommendedDifficulty || 'Intermediate',
      referencePassages: chosenConcept?.evidencePassages || acq.knowledge?.passages || [],
      documentContext: body.documentContext || '',
      index: (previousQuestions?.length || 0) + 1,
      seenFingerprints: seenTexts
    });

    let deliveredQuestion = pkg;
    if (isStudentFacing && pkg && pkg.valid) {
      const { correctIndex, modelAnswer, rubric, distractorRationales, optionsRationale, ...sanitized } = pkg;
      deliveredQuestion = sanitized;
    }

    return {
      status: pkg?.valid ? 200 : 400,
      body: {
        success: Boolean(pkg?.valid),
        topicLocked: true,
        adaptiveStep: adRes,
        selectedConcept: chosenConcept?.name || pkg?.concept || topic,
        nextQuestion: deliveredQuestion,
        error: pkg?.error || null
      }
    };
  }

  // 7. ANTI-MALPRACTICE EVENT LOGGING
  if (pathname === '/api/anti-cheat/event' && method === 'POST') {
    const { eventType, eventData = {}, sessionId } = body;
    const studentId = session?.username || body.studentId || 'STUDENT';
    const record = eventLogger.logEvent(eventType, eventData, sessionId, studentId);
    return { status: 200, body: { success: true, loggedIndex: record.index } };
  }

  if (pathname === '/api/anti-cheat/verify' && method === 'GET') {
    const result = eventLogger.verifyAuditChain();
    return { status: 200, body: result };
  }

  // 8. OLLAMA STATUS CHECK (Single Active Model Architecture)
  if (pathname === '/api/ollama/status' && method === 'GET') {
    const discovery = await modelRegistry.discoverModels();
    const isOnline = discovery.available && discovery.installedModels.length > 0;
    const activeModel = modelRegistry.getModelForRole('reasoning') || SINGLE_ACTIVE_MODEL;
    return {
      status: 200,
      body: {
        available: isOnline,
        singleModelArchitecture: true,
        models: isOnline ? [activeModel] : [],
        installedModels: discovery.installedModels || [],
        activeModel: isOnline ? activeModel : null,
        provider: isOnline ? 'ollama' : 'offline_ontology'
      }
    };
  }

  // 9. UNIFIED AI QUESTION GENERATION (/api/ai/generate proxy — Single Model + Knowledge Grounded + Validated)
  if (pathname === '/api/ai/generate' && method === 'POST') {
    const genReqStart = Date.now();
    const { topic = 'Core Principles', count = 5, subject, documentContext = '', strictDocumentOnly = false, conceptId = '', concept = '', previousQuestions = [] } = body;
    const targetCount = Math.min(50, Math.max(1, parseInt(count, 10) || 5));
    const cleanTopic = (topic || subject || 'Core Principles').trim();
    const cleanSubject = (subject || body.subjectName || cleanTopic).trim();
    const targetConcept = (conceptId || concept || cleanTopic).trim();

    // Acquire verified knowledge first (document / persisted KB / registry)
    const acq = await dynamicKnowledgeBase.acquireTopicKnowledge({
      subject: cleanSubject,
      topic: cleanTopic,
      facultyId: session?.username || body.facultyId || 'FACULTY_DEFAULT',
      documentContext,
      useOllama: false
    });

    if (acq.error === 'CROSS_SUBJECT_CONTAMINATION') {
      return { status: 400, body: { success: false, error: acq.error, message: acq.message } };
    }

    const resolvedSubtopics = acq.knowledge?.subtopics || acq.knowledge?.knowledgeDimensions?.subtopics || [];
    const kbKeywords = acq.knowledge?.knowledgeDimensions?.technicalTerminology || [];
    const hasRealUploadedPassages = acq.sourceType === 'verified_document' &&
      Array.isArray(acq.knowledge?.passages) &&
      acq.knowledge.passages.some(p => p?.text && p.text.length >= 60 && !String(p.sourceFile || '').startsWith('syllabus:'));
    const hasRealDocument = Boolean(documentContext && documentContext.trim().length >= 60) || hasRealUploadedPassages;
    const kbEvidence = acq.adequateKnowledge && acq.knowledge?.passages?.length > 0
      ? acq.knowledge.passages.slice(0, 6).map(p => `[${p.sourceFile || 'Ref'}, p.${p.pageNumber || 1}] ${p.text}`).join('\n\n')
      : (documentContext ? documentContext.slice(0, 2000) : '');
    const docEvidenceForExtract = hasRealDocument
      ? (documentContext && documentContext.trim().length >= 60
          ? documentContext
          : acq.knowledge.passages.filter(p => p?.text && p.text.length >= 60).map(p => p.text).join('\n\n'))
      : '';

    // Single active model (llama3.2:latest) with bounded context window num_ctx: 2048
    const localModel = modelRegistry.getModelForRole('reasoning') || SINGLE_ACTIVE_MODEL;
    const validatedQuestions = [];
    const priorSeed = Array.isArray(previousQuestions)
      ? previousQuestions.map(q => (typeof q === 'string' ? { questionText: q } : q)).filter(Boolean)
      : [];
    const seenTexts = new Set(priorSeed.map(q => String(q.questionText || '').toLowerCase()).filter(Boolean));
    const seenIds = new Set(priorSeed.map(q => q?.id).filter(Boolean));
    const rejectedGeneric = [];

    const roundPlanBase = await domainQuestionPlanner.buildAssessmentTarget({
      subject: cleanSubject,
      topic: cleanTopic,
      concept: targetConcept,
      learningObjective: body.learningObjective || '',
      difficulty: body.difficulty || 'Intermediate',
      questionFormat: body.questionType || 'mcq',
      documentContext,
      referenceEvidence: acq.knowledge?.passages || [],
      facultyId: session?.username || body.facultyId || 'FACULTY_DEFAULT',
      index: 0,
      useOllamaDiscovery: !acq.adequateKnowledge
    });

    const maxOllamaRounds = Math.min(3, Math.ceil(targetCount / 2));
    for (let round = 0; round < maxOllamaRounds && validatedQuestions.length < targetCount; round++) {
      try {
        const batchSize = Math.min(2, targetCount - validatedQuestions.length);
        const roundTargetPlan = round === 0
          ? roundPlanBase
          : await domainQuestionPlanner.buildAssessmentTarget({
              subject: cleanSubject,
              topic: cleanTopic,
              concept: targetConcept,
              learningObjective: body.learningObjective || '',
              difficulty: body.difficulty || 'Intermediate',
              questionFormat: body.questionType || 'mcq',
              documentContext,
              referenceEvidence: acq.knowledge?.passages || [],
              facultyId: session?.username || body.facultyId || 'FACULTY_DEFAULT',
              index: round,
              useOllamaDiscovery: false
            });
        const roundTarget = roundTargetPlan.assessmentTarget;
        const roundSubtopicHint = resolvedSubtopics.length > 0
          ? resolvedSubtopics.slice((round * 2) % resolvedSubtopics.length).concat(resolvedSubtopics).slice(0, 4).join(', ')
          : '';
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 24000);
        const alreadyAsked = [...priorSeed, ...validatedQuestions];

        const prompt = `You are a distinguished university oral viva examiner in "${cleanSubject}" on topic "${cleanTopic}"${targetConcept !== cleanTopic ? ` (focus concept: "${targetConcept}")` : ''}.
DOMAIN REASONING PROFILE (${roundTargetPlan.domainStructure?.domain || cleanSubject}): ${(roundTargetPlan.domainStructure?.dimensions || []).join(', ')}
CONCEPT-FIRST ASSESSMENT BLUEPRINT (MANDATORY):
- Domain / Subject: ${roundTarget.domain || cleanSubject} -> ${cleanSubject}
- Topic / Subtopic: ${cleanTopic} -> ${roundTargetPlan.subtopic || roundTarget.concept}
- Actual Concept: ${roundTarget.actualConcept || roundTarget.concept}
- Concept Definition: ${roundTarget.conceptDefinition || ''}
- Learning Objective: ${roundTarget.learningObjective}
- Assessment Target: ${roundTarget.assessmentTarget || roundTarget.learningObjective}
- Specific Skill Tested: ${roundTarget.specificSkillBeingTested || roundTarget.reasoningOperation}
- Required Reasoning: ${roundTarget.reasoningRequired || (roundTarget.requiredKnowledge || []).slice(0, 4).join(' | ')}
- Governing Relations / Equations: ${(roundTarget.governingRelations || []).slice(0, 3).join(' ; ')}
- Expected Answer Evidence: ${roundTarget.expectedEvidenceInAnswer || ''}
${roundSubtopicHint ? `SYLLABUS SUBTOPICS TO ASSESS ACROSS DISTINCT CONCEPTS: ${roundSubtopicHint}\n` : ''}${kbEvidence ? `AUTHORITATIVE REFERENCE PASSAGES (MUST GROUND IN THESE):\n${kbEvidence.slice(0, 1200)}\n` : ''}${alreadyAsked.length > 0 ? `DO NOT REPEAT THESE PREVIOUS QUESTIONS OR SAME CALCULATION TASKS:\n${alreadyAsked.slice(-5).map(p => `- ${p.questionText}`).join('\n')}\n` : ''}
Generate ${batchSize} distinct, concrete academic viva questions strictly grounded in "${cleanSubject} -> ${cleanTopic}".
MANDATORY RULES:
1. NEVER write broad topic-substitution questions ("Explain the fundamental principles / core mechanism / architecture / features / applications / advantages and disadvantages / working of ${cleanTopic}").
2. Every question must assess ONE concrete technical task (parameter calculation, phase/constellation/waveform interpretation, operating-region classification, method comparison, fault diagnosis, derivation, execution trace, case application) anchored in ${roundTarget.actualConcept || roundTarget.concept}.
3. For MCQs: 4 technically plausible options grounded in the exact problem, modelAnswer MUST match options[correctIndex] cleanly (0-indexed!).
4. Hints MUST contain 4 progressive QUESTION-SPECIFIC clues referencing the exact formula, entity, condition, or step in THAT question (NEVER write "Recall the basic formula", "Consider the variables", "Review the concepts", "Check the options carefully", or repeat sentences):
   - Hint 1 (Targeted Recall): Cite the exact definition, structure, law, or input in this question.
   - Hint 2 (Relevant Connection): Cite the exact governing equation, causal relationship, or rule linking the inputs.
   - Hint 3 (Reasoning Direction): Walk through the intermediate analytical step without revealing the answer.
   - Hint 4 (Near-Solution Guidance): Point to the deciding numerical/logical check while withholding the verbatim answer option.
Return STRICT JSON:
{
  "topic": "${cleanTopic}",
  "questions": [
    {
      "subtopic": "Concrete subtopic",
      "concept": "Concrete concept",
      "learningObjective": "Specific measurable objective",
      "reasoningTask": "Calculation | Comparison | Diagnosis | Mechanism | Interpretation",
      "questionText": "Concrete academic question with specific scenario, equation, or task",
      "type": "mcq",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "bloomLevel": "Apply",
      "hints": [
        "Targeted Recall referencing specific entity/law in this question",
        "Relevant Connection citing the exact equation or rule linking inputs",
        "Reasoning Direction detailing the intermediate step",
        "Near-Solution Guidance checking final constraint without copying the answer"
      ],
      "modelAnswer": "Exact option text matching options[correctIndex] plus concise verification",
      "expectedKeywords": ["keyword1", "keyword2", "keyword3"]
    }
  ]
}`;

        const ollamaRes = await fetch('http://127.0.0.1:11434/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            model: localModel,
            prompt,
            stream: false,
            format: 'json',
            options: {
              temperature: 0.35,
              num_ctx: 2048,
              num_predict: 1100,
              top_p: 0.9
            }
          })
        });
        clearTimeout(timeoutId);

        if (ollamaRes.ok) {
          const raw = await ollamaRes.json();
          const parsed = JSON.parse(raw.response);
          if (parsed?.questions && Array.isArray(parsed.questions)) {
            for (const rawQ of parsed.questions) {
              if (validatedQuestions.length >= targetCount) break;
              const normalizedRawOpts = Array.isArray(rawQ.options)
                ? rawQ.options.map(o => (typeof o === 'object' && o !== null ? String(o.text ?? o.option ?? o.label ?? o.value ?? '').trim() : String(o || '').trim()))
                : rawQ.options;
              const candidate = {
                ...rawQ,
                options: normalizedRawOpts,
                id: `q_ai_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                subject: cleanSubject,
                topic: cleanTopic,
                subtopic: rawQ.subtopic || resolvedSubtopics[validatedQuestions.length % Math.max(1, resolvedSubtopics.length)] || cleanTopic,
                concept: rawQ.concept || targetConcept,
                assessmentTarget: roundTargetPlan.assessmentTarget,
                sourceType: 'ollama_single_validated'
              };
              // Reconcile unambiguous MCQ modelAnswer <-> option index slip from compact local models
              if (candidate.type === 'mcq' && Array.isArray(candidate.options) && candidate.options.length === 4 && candidate.modelAnswer) {
                const mNorm = String(candidate.modelAnswer).trim().toLowerCase();
                const currentOpt = String(candidate.options[candidate.correctIndex] || '').trim().toLowerCase();
                if (currentOpt && mNorm !== currentOpt) {
                  const uniqueMatch = candidate.options
                    .map((o, idx) => ({ idx, oNorm: String(o || '').trim().toLowerCase() }))
                    .filter(x => x.oNorm && (mNorm === x.oNorm || (x.oNorm.length >= 2 && mNorm.startsWith(x.oNorm))));
                  if (uniqueMatch.length === 1) {
                    candidate.correctIndex = uniqueMatch[0].idx;
                  }
                }
              }
              const crossCheck = dynamicKnowledgeBase.checkCrossSubjectMismatch(
                cleanSubject,
                cleanTopic,
                `${candidate.questionText || ''} ${(candidate.options || []).join(' ')}`
              );
              if (crossCheck.contaminated) continue;

              // Upgrade raw LLM generic/incomplete hints to question-specific clues BEFORE strict validation
              const rawHintCheck = checkHintSpecificityAndConsistency(candidate, {
                subject: cleanSubject,
                topic: cleanTopic,
                assessmentTarget: roundTargetPlan.assessmentTarget
              }, { strict: true });
              if (!rawHintCheck.passed) {
                candidate.hints = deriveQuestionSpecificHints(candidate, {
                  assessmentTarget: roundTargetPlan.assessmentTarget,
                  actualConcept: candidate.concept
                });
              }

              const val = outputValidator.validate(candidate, {
                subject: cleanSubject,
                topic: cleanTopic,
                subtopics: resolvedSubtopics,
                knowledgeKeywords: kbKeywords,
                assessmentTarget: roundTargetPlan.assessmentTarget,
                strictConsistency: true,
                previouslyAskedQuestions: [...priorSeed, ...validatedQuestions]
              });
              if (!val.isValid) {
                rejectedGeneric.push({ questionText: candidate.questionText, reasons: val.checks?.reasons || [] });
                continue;
              }
              const dup = duplicateDetector.checkDuplicate(candidate, [...priorSeed, ...validatedQuestions], {
                subject: cleanSubject,
                topic: cleanTopic
              });
              if (!dup.isDuplicate) {
                const accepted = {
                  ...val.sanitizedQuestion,
                  assessmentTarget: roundTargetPlan.assessmentTarget,
                  sourceType: 'ollama_single_validated'
                };
                duplicateDetector.recordFingerprint(accepted, { subject: cleanSubject, topic: cleanTopic, subtopic: accepted.subtopic });
                validatedQuestions.push(accepted);
                seenIds.add(accepted.id);
                seenTexts.add(accepted.questionText.toLowerCase());
              } else {
                rejectedGeneric.push({ questionText: candidate.questionText, reasons: [dup.reason] });
              }
            }
          }
        }
      } catch (ollamaErr) {
        // Fall back cleanly to deterministic validated synthesis below (never invoke a 2nd AI model)
        break;
      }
    }

    // Fill remaining count using deterministic domain/document-grounded generator (subject-locked & zero duplicates)
    if (validatedQuestions.length < targetCount && !strictDocumentOnly) {
      const remaining = targetCount - validatedQuestions.length;
      // 1. Prioritize verified syllabus / AcademicAssessmentEngine entries before legacy domain banks
      let extraIdx = validatedQuestions.length + 1;
      let attempts = 0;
      while (validatedQuestions.length < targetCount && attempts < remaining + 10) {
        attempts++;
        const pkg = GenerateAcademicQuestionPackage({
          subjectName: cleanSubject,
          topic: cleanTopic,
          concept: targetConcept,
          documentContext: docEvidenceForExtract,
          index: extraIdx++,
          seenQuestionIds: seenIds,
          seenFingerprints: seenTexts
        });
        if (pkg && pkg.valid && pkg.questionText) {
          const taggedPkg = { ...pkg, subject: cleanSubject, topic: cleanTopic, sourceType: 'offline_ontology' };
          const dup = duplicateDetector.checkDuplicate(taggedPkg, [...priorSeed, ...validatedQuestions], { subject: cleanSubject, topic: cleanTopic });
          if (!dup.isDuplicate && !seenTexts.has(taggedPkg.questionText.toLowerCase())) {
            duplicateDetector.recordFingerprint(taggedPkg, { subject: cleanSubject, topic: cleanTopic, subtopic: taggedPkg.subtopic || cleanTopic });
            validatedQuestions.push(taggedPkg);
            seenIds.add(taggedPkg.id);
            seenTexts.add(taggedPkg.questionText.toLowerCase());
          }
        } else if (pkg && (pkg.error === 'INSUFFICIENT_QUESTION_DIVERSITY' || pkg.error === 'INSUFFICIENT_TOPIC_KNOWLEDGE')) {
          break;
        }
      }
      if (validatedQuestions.length < targetCount) {
        const domainQuestions = generateOfflineDeepQuestions(cleanTopic, targetCount, docEvidenceForExtract, cleanSubject);
        for (const dq of domainQuestions) {
          if (validatedQuestions.length >= targetCount) break;
          const normalizedDq = { ...dq, subject: cleanSubject, topic: cleanTopic, sourceType: 'offline_ontology' };
          const crossCheck = dynamicKnowledgeBase.checkCrossSubjectMismatch(
            cleanSubject,
            cleanTopic,
            `${normalizedDq.questionText || ''} ${(normalizedDq.options || []).join(' ')}`
          );
          if (crossCheck.contaminated) continue;
          const rawFallbackHints = checkHintSpecificityAndConsistency(normalizedDq, {
            subject: cleanSubject,
            topic: cleanTopic,
            assessmentTarget: roundPlanBase.assessmentTarget
          }, { strict: true });
          if (!rawFallbackHints.passed) {
            normalizedDq.hints = deriveQuestionSpecificHints(normalizedDq, {
              assessmentTarget: roundPlanBase.assessmentTarget,
              actualConcept: normalizedDq.concept || cleanTopic
            });
          }
          const val = outputValidator.validate(normalizedDq, {
            subject: cleanSubject,
            topic: cleanTopic,
            subtopics: resolvedSubtopics,
            knowledgeKeywords: kbKeywords,
            assessmentTarget: roundPlanBase.assessmentTarget,
            strictConsistency: true,
            previouslyAskedQuestions: [...priorSeed, ...validatedQuestions]
          });
          if (!val.isValid) continue;
          const dup = duplicateDetector.checkDuplicate(normalizedDq, [...priorSeed, ...validatedQuestions], { subject: cleanSubject, topic: cleanTopic });
          if (!dup.isDuplicate && !seenTexts.has((normalizedDq.questionText || '').toLowerCase())) {
            duplicateDetector.recordFingerprint(normalizedDq, { subject: cleanSubject, topic: cleanTopic, subtopic: normalizedDq.subtopic || cleanTopic });
            validatedQuestions.push(normalizedDq);
            seenIds.add(normalizedDq.id);
            seenTexts.add((normalizedDq.questionText || '').toLowerCase());
          }
        }
      }
    }

    const insufficientDiversity = validatedQuestions.length < targetCount;
    const finalQuestions = validatedQuestions.slice(0, targetCount).map(q => {
      const kState = resolveKnowledgeState({
        sourceType: q.sourceType,
        hasUploadedDoc: hasRealDocument,
        hasVerifiedKb: Boolean(acq.adequateKnowledge && acq.sourceType === 'persisted_knowledge_base')
      });
      return {
        ...q,
        knowledgeState: kState,
        provenanceLabel: provenanceDescription(kState)
      };
    });

    generationTrace.record({
      subject: cleanSubject,
      topic: cleanTopic,
      knowledgeState: finalQuestions[0]?.knowledgeState || 'insufficient_knowledge',
      retrievedDocumentIds: (acq.knowledge?.sourceDocuments || []).filter(Boolean),
      retrievedSections: resolvedSubtopics,
      conceptIds: finalQuestions.map(q => q.concept).filter(Boolean),
      learningObjectives: finalQuestions.map(q => q.learningObjective).filter(Boolean),
      questionFormats: finalQuestions.map(q => q.format || q.type).filter(Boolean),
      model: localModel,
      durationMs: Date.now() - genReqStart,
      rejectedCount: rejectedGeneric.length,
      acceptedCount: finalQuestions.length,
      failureReason: finalQuestions.length === 0 ? 'insufficient_knowledge_or_validation_rejected' : null,
      acceptedQuestionIds: finalQuestions.map(q => q.id).filter(Boolean)
    });

    return {
      status: 200,
      body: {
        success: finalQuestions.length > 0,
        provider: finalQuestions.some(q => q.sourceType === 'ollama_single_validated') ? 'ollama_single_validated' : 'offline_ontology',
        model: localModel,
        knowledgeState: finalQuestions[0]?.knowledgeState || 'insufficient_knowledge',
        resolvedSubtopics,
        rejectedCount: rejectedGeneric.length,
        insufficientDiversity,
        ...(insufficientDiversity ? {
          diversityNotice: finalQuestions.length === 0
            ? `Broad/ungrounded topic "${cleanTopic}" lacks enough distinct concepts. Provide syllabus subtopics or upload reference documents.`
            : `Generated ${finalQuestions.length} unique validated questions before exhausting non-repetitive subtopic concepts.`
        } : {}),
        questions: finalQuestions,
        data: {
          questions: finalQuestions
        }
      }
    };
  }

  // 10. UNIFIED ASSESSMENT EVALUATION (/api/assessment/evaluate)
  if (pathname === '/api/assessment/evaluate' && method === 'POST') {
    const {
      question,
      studentAnswer,
      answerText: rawAnswerText,
      correctIndex,
      options,
      type,
      expectedKeywords = [],
      hintsUsed = 0,
      answerTimeSec = 0
    } = body;
    const effectiveAnswer = studentAnswer !== undefined ? studentAnswer : rawAnswerText;
    const qObj = (question && typeof question === 'object') ? question : {};
    const effType = (type || qObj.type || (Array.isArray(options || qObj.options) ? 'mcq' : 'text')).toLowerCase();
    const effCorrectIdx = correctIndex !== undefined ? correctIndex : qObj.correctIndex;
    const effOptions = options || qObj.options;
    const effKeywords = (expectedKeywords && expectedKeywords.length > 0) ? expectedKeywords : (qObj.expectedKeywords || []);

    if (effType === 'mcq' && effCorrectIdx !== undefined && effCorrectIdx !== null) {
      const targetIdx = typeof effCorrectIdx === 'number' ? effCorrectIdx : parseInt(effCorrectIdx, 10);
      const studentIdx = typeof effectiveAnswer === 'number' ? effectiveAnswer : parseInt(effectiveAnswer, 10);
      const isCorrect = studentIdx === targetIdx;
      const penalty = Math.min(30, (hintsUsed || 0) * 8);
      const score = isCorrect ? Math.max(50, 100 - penalty) : 0;
      const selectedText = (effOptions && effOptions[studentIdx]) ? effOptions[studentIdx] : `Option ${studentIdx + 1}`;
      return {
        status: 200,
        body: {
          success: true,
          isCorrect,
          score,
          feedback: isCorrect
            ? `Correct technical option selected: "${selectedText}".`
            : `Selected option does not articulate the required governing principle.`,
          evaluation: {
            score,
            isCorrect,
            status: isCorrect ? 'Correct' : 'Needs Work',
            demonstratedConcepts: isCorrect ? [`Understands ${qObj.topic || 'the concept'}`] : [],
            missingConcepts: isCorrect ? [] : [`Review ${qObj.topic || 'the concept'}`]
          }
        }
      };
    }

    // Conceptual & Multimodal Layered Evaluation
    const evaluation = await answerAnalyser.evaluateAnswer({
      question: question || {
        text: 'Assess conceptual foundation',
        topic: 'Subject Principle',
        expectedKeywords
      },
      studentAnswer: effectiveAnswer,
      hintsUsed,
      answerTimeSec
    });

    return {
      status: 200,
      body: {
        success: true,
        isCorrect: evaluation.isCorrect,
        score: evaluation.score,
        feedback: evaluation.feedback,
        demonstratedConcepts: evaluation.demonstratedConcepts,
        missingConcepts: evaluation.missingConcepts,
        evaluation
      }
    };
  }

  // 11. STAFF ASSESSMENT CREATION, COHORT ENFORCEMENT & LIVE SESSIONS
  if (pathname === '/api/assessments/publish-status' && method === 'GET') {
    const requestId = headers['x-request-id'] || (body?.requestId) || '';
    const job = assessmentManager.getPublishJobStatus(requestId);
    if (!job) {
      return { status: 404, body: { success: false, status: 'not_found', message: 'No publish job found for requestId.' } };
    }
    return {
      status: 200,
      body: {
        success: job.status !== 'failed',
        status: job.status,
        stage: job.stage,
        assessmentId: job.assessmentId || null,
        assessment: job.assessment ? assessmentManager.sanitizeAssessmentForFaculty?.(job.assessment) || job.assessment : null,
        error: job.error || null
      }
    };
  }

  if (pathname === '/api/assessments/create' && method === 'POST') {
    if (session && session.role && session.role.toLowerCase() === 'student') {
      return {
        status: 403,
        body: {
          success: false,
          status: 'failed',
          message: 'Forbidden: Only authorized academic staff can create or publish assessments.',
          error: 'Forbidden: Only authorized academic staff can create or publish assessments.'
        }
      };
    }
    const faculty = session || body.facultyUser || { role: 'faculty', username: 'faculty' };
    try {
      const created = await assessmentManager.createAssessment(body, faculty);
      return {
        status: 200,
        body: {
          success: true,
          message: 'Assessment published successfully',
          assessmentId: created.id,
          status: created.status || 'published',
          assessment: created
        }
      };
    } catch (err) {
      const msg = err?.message || 'Failed to publish assessment.';
      return {
        status: msg.startsWith('DATABASE_PERSISTENCE_FAILED') ? 500 : 400,
        body: {
          success: false,
          status: 'failed',
          message: msg,
          error: msg
        }
      };
    }
  }

  if (pathname === '/api/assessments/faculty' && method === 'GET') {
    const list = assessmentManager.listFacultyAssessments(session?.username);
    return { status: 200, body: { success: true, assessments: list } };
  }

  if (pathname === '/api/assessments/update' && method === 'POST') {
    try {
      const updated = assessmentManager.updateAssessment(body.assessmentId, body.updateData, session);
      return { status: 200, body: { success: true, assessment: updated } };
    } catch (err) {
      return { status: 400, body: { success: false, error: err.message } };
    }
  }

  if (pathname === '/api/assessments/duplicate' && method === 'POST') {
    try {
      const dup = assessmentManager.duplicateAssessment(body.assessmentId, session);
      return { status: 200, body: { success: true, assessment: dup } };
    } catch (err) {
      return { status: 400, body: { success: false, error: err.message } };
    }
  }

  if (pathname === '/api/assessments/close' && method === 'POST') {
    try {
      const closed = assessmentManager.closeAssessment(body.assessmentId);
      return { status: 200, body: { success: true, assessment: closed } };
    } catch (err) {
      return { status: 400, body: { success: false, error: err.message } };
    }
  }

  if (pathname === '/api/assessments/eligible' && (method === 'GET' || method === 'POST')) {
    const studentUser = session || body?.studentUser || accountService.getAccount(headers['x-student-id'] || body?.studentId);
    if (!studentUser) {
      return { status: 401, body: { success: false, error: 'Student authentication required.' } };
    }
    const eligible = assessmentManager.listEligibleAssessments(studentUser);
    return { status: 200, body: { success: true, assessments: eligible } };
  }

  if (pathname === '/api/assessments/start' && method === 'POST') {
    const studentUser = session || body?.studentUser || accountService.getAccount(headers['x-student-id'] || body?.studentId);
    if (!studentUser) {
      return { status: 401, body: { success: false, error: 'Student authentication required.' } };
    }
    const startRes = assessmentManager.startAttempt(body.assessmentId, studentUser, {
      ip: headers['x-forwarded-for'] || '127.0.0.1',
      userAgent: headers['user-agent'] || 'Browser',
      cameraStatus: body.cameraStatus || undefined
    });
    return { status: startRes.status || (startRes.success ? 200 : 400), body: startRes };
  }

  if (pathname === '/api/assessments/autosave' && method === 'POST') {
    const studentUser = session || body?.studentUser || accountService.getAccount(headers['x-student-id'] || body?.studentId);
    if (!studentUser) {
      return { status: 401, body: { success: false, error: 'Student authentication required.' } };
    }
    const saveRes = assessmentManager.autosaveAnswer(body.attemptId, studentUser, body.answer || body);
    return { status: saveRes.status || (saveRes.success ? 200 : 400), body: saveRes };
  }

  if (pathname === '/api/assessments/integrity-observation' && method === 'POST') {
    const studentUser = session || body?.studentUser || accountService.getAccount(headers['x-student-id'] || body?.studentId);
    if (!studentUser) {
      return { status: 401, body: { success: false, error: 'Student authentication required.' } };
    }
    const obsRes = assessmentManager.logIntegrityObservation(body.attemptId, studentUser, body.observation || body);
    return { status: 200, body: obsRes };
  }

  if (pathname === '/api/assessments/submit' && method === 'POST') {
    const studentUser = session || body?.studentUser || accountService.getAccount(headers['x-student-id'] || body?.studentId);
    if (!studentUser) {
      return { status: 401, body: { success: false, error: 'Student authentication required.' } };
    }
    const subRes = assessmentManager.submitAttempt(body.attemptId, studentUser, body);
    return { status: subRes.status || (subRes.success ? 200 : 400), body: subRes };
  }

  if (pathname === '/api/assessments/oral-followup' && method === 'POST') {
    const studentUser = session || body?.studentUser || accountService.getAccount(headers['x-student-id'] || body?.studentId);
    if (!studentUser) {
      return { status: 401, body: { success: false, error: 'Student authentication required.' } };
    }
    const oralRes = assessmentManager.generateFollowUpOralPrompt(body.attemptId, studentUser);
    return { status: oralRes.status || (oralRes.success ? 200 : 400), body: oralRes };
  }

  // Live Monitor Telemetry (Faculty only)
  if (pathname.startsWith('/api/assessments/') && pathname.endsWith('/live-monitor') && method === 'GET') {
    const parts = pathname.split('/');
    const assessmentId = parts[3];
    try {
      const monitorData = assessmentManager.getLiveMonitor(assessmentId, session);
      return { status: 200, body: { success: true, monitor: monitorData } };
    } catch (err) {
      return { status: 400, body: { success: false, error: err.message } };
    }
  }

  // Single assessment lookup
  if (pathname.startsWith('/api/assessments/') && method === 'GET') {
    const parts = pathname.split('/');
    const assessmentId = parts[3];
    if (assessmentId && assessmentId !== 'faculty' && assessmentId !== 'eligible') {
      const asg = assessmentManager.getAssessment(assessmentId);
      if (!asg) {
        return { status: 404, body: { success: false, error: 'Assessment not found.' } };
      }
      const isStudent = session?.role === 'student' || headers['x-user-role'] === 'student';
      if (isStudent) {
        const studentUser = session || accountService.getAccount(headers['x-student-id']);
        const elig = assessmentManager.checkStudentEligibility(asg, studentUser);
        if (!elig.eligible) {
          return { status: 403, body: { success: false, error: `Access denied: ${elig.reason}` } };
        }
        return { status: 200, body: { success: true, assessment: assessmentManager.sanitizeAssessmentForStudent(asg) } };
      }
      return { status: 200, body: { success: true, assessment: asg } };
    }
  }

  // Route not handled here
  return null;
}

