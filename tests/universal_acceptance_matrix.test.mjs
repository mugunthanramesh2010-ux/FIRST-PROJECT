import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { domainQuestionPlanner } from '../server/src/ai/domainQuestionPlanner.js';
import { dynamicKnowledgeBase } from '../server/src/ai/dynamicKnowledgeBase.js';
import { documentProcessor } from '../server/src/ai/documentProcessor.js';
import { referenceRetriever } from '../server/src/ai/referenceRetriever.js';
import { outputValidator } from '../server/src/ai/outputValidator.js';
import { KNOWLEDGE_STATES, resolveKnowledgeState } from '../server/src/ai/generationTrace.js';
import { generateQuestionsFromDocument } from '../src/services/aiQuestionService.js';
import { StudentMasteryModel, selectAdaptiveNextQuestion } from '../src/services/topicMasteryEngine.js';

async function runUniversalAcceptanceMatrix() {
  console.log('Running Section 8 & 10 Universal Subject-Topic Acceptance Matrix Tests...');

  const tempSubjectDir = path.resolve(process.cwd(), 'Viva_Records', 'Documents', 'FACULTY_UNIV_TEST');
  const tempKbDir = path.resolve(process.cwd(), 'Viva_Records', 'KnowledgeBase', 'quantum_sensors');
  const tempMgmtKbDir = path.resolve(process.cwd(), 'Viva_Records', 'KnowledgeBase', 'management');
  const tempHistKbDir = path.resolve(process.cwd(), 'Viva_Records', 'KnowledgeBase', 'history');

  try {
    // ------------------------------------------------------------------------
    // 1. Cross-Disciplinary Parity (Beyond Hardcoded Engineering Lists)
    // ------------------------------------------------------------------------
    const crossDisciplinaryCases = [
      { subject: 'History', topic: 'Industrial Revolution', expectedSchema: 'humanities_history' },
      { subject: 'Management', topic: 'Inventory Optimization', expectedSchema: 'management_economics' },
      { subject: 'Economics', topic: 'Inflation', expectedSchema: 'management_economics' },
      { subject: 'Physics', topic: "Maxwell's Equations", expectedSchema: 'general_academic_discipline' },
      { subject: 'Computer Science', topic: 'Graph Traversal', expectedSchema: 'computer_science' },
      { subject: 'Mathematics', topic: 'Partial Differentiation', expectedSchema: 'mathematics_formal' }
    ];

    for (const c of crossDisciplinaryCases) {
      const target = await domainQuestionPlanner.buildAssessmentTarget({
        subject: c.subject,
        topic: c.topic,
        difficulty: 'Intermediate',
        questionFormat: 'mcq',
        useOllamaDiscovery: false
      });
      assert.equal(target.ready, true, `Planner must accept open-world topic ${c.subject} -> ${c.topic}`);
      assert.equal(target.subject, c.subject);
      assert.equal(target.topic, c.topic);
      assert.ok(target.assessmentTarget?.learningObjective && target.assessmentTarget.learningObjective.length > 10);
      assert.ok(!/Academic Discipline|Syllabus Topic|Assigned Concept/i.test(target.assessmentTarget.learningObjective));
    }

    // Check History vs Management schema distinction
    const histSchema = dynamicKnowledgeBase.classifyDomainSchema('History', 'Industrial Revolution');
    const mgmtSchema = dynamicKnowledgeBase.classifyDomainSchema('Management', 'Inventory Optimization');
    assert.notEqual(histSchema.domainSchemaType, mgmtSchema.domainSchemaType, 'Different disciplines must resolve distinct knowledge schemas');

    // ------------------------------------------------------------------------
    // 2. Brand-New Staff-Defined Subject & Topic + Document Ingestion (No Source Code Edit)
    // ------------------------------------------------------------------------
    const newSubject = 'Quantum Sensors';
    const newTopic = 'NV Center Magnetometry';
    const sampleDoc = [
      '# Nitrogen-Vacancy Center Magnetometry',
      '1. Spin-State Hamiltonian and Zero-Field Splitting',
      'Negatively charged nitrogen-vacancy (NV-) centers in diamond exhibit a spin-triplet ground state (S = 1) with a crystal zero-field splitting D = 2.87 GHz between ms = 0 and ms = +/-1 sublevels.',
      'Under an external axial magnetic field B_z, the degenerate ms = +1 and ms = -1 states experience Zeeman splitting delta_f = 2 * gamma_e * B_z, where gamma_e = 28 GHz/T is the electron gyromagnetic ratio.',
      '2. Optically Detected Magnetic Resonance (ODMR) Readout',
      'Continuous-wave ODMR excites NV centers with a 532 nm green laser and detects spin-dependent red photoluminescence (637-800 nm) contrast because ms = +/-1 undergoes preferential intersystem crossing via dark singlet states.',
      'Minimum shot-noise-limited DC magnetic sensitivity eta scales inversely with sqrt(N * T2*), where N is emitter count and T2* is inhomogeneous dephasing time.'
    ].join('\n\n');

    const ingest = documentProcessor.processDocument(
      'FACULTY_UNIV_TEST',
      'SUBJ_QS_101',
      'nv_magnetometry_notes.txt',
      sampleDoc,
      { subject: newSubject, topic: newTopic, targetSections: ['ALL'] }
    );
    assert.equal(ingest.success, true, 'Document processor must ingest brand-new subject document');
    assert.ok(ingest.chunksCount >= 2, 'Extracted multiple structured chunks');

    const retrieval = referenceRetriever.retrievePassages(
      'FACULTY_UNIV_TEST',
      'SUBJ_QS_101',
      {
        topic: newTopic,
        concept: 'Zeeman splitting ODMR',
        learningObjective: 'Calculate Zeeman splitting delta_f = 2 * gamma_e * B_z'
      },
      5,
      { subject: newSubject, exclusiveSourceOnly: true }
    );
    assert.equal(retrieval.found, true, 'Reference retriever must isolate and return uploaded NV Magnetometry chunks');
    assert.ok(retrieval.passages.some(p => p.text.includes('2.87 GHz') || p.text.includes('28 GHz/T')));

    const acq = await dynamicKnowledgeBase.acquireTopicKnowledge({
      subject: newSubject,
      topic: newTopic,
      facultyId: 'FACULTY_UNIV_TEST',
      referencePassages: retrieval.passages,
      useOllama: false
    });
    assert.equal(acq.adequateKnowledge, true, 'KB must establish adequate knowledge from uploaded document');
    assert.equal(
      resolveKnowledgeState({ sourceType: 'verified_document', hasUploadedDoc: true, isValid: true }),
      KNOWLEDGE_STATES.UPLOADED_DOCUMENT
    );

    const generatedQs = generateQuestionsFromDocument(
      sampleDoc,
      newTopic,
      1,
      { subject: newSubject, concept: 'Zeeman Splitting & ODMR' }
    );
    assert.ok(Array.isArray(generatedQs) && generatedQs.length >= 1, 'Document-grounded generator must produce real NV magnetometry question');
    const q = generatedQs[0];
    assert.ok(
      /nv|zeeman|odmr|2\.87|gyromagnetic|diamond|spin|photoluminescence/i.test(q.questionText),
      `Generated question must reference actual document concepts, got: ${q.questionText}`
    );

    const validResult = outputValidator.validate({
      ...q,
      subject: newSubject,
      topic: newTopic,
      concept: 'Zeeman Splitting & ODMR',
      type: q.type || 'mcq'
    }, {
      subject: newSubject,
      topic: newTopic,
      concept: 'Zeeman Splitting & ODMR'
    });
    assert.equal(validResult.isValid, true, `Generated question for brand-new topic must pass OutputValidator: ${JSON.stringify(validResult.errors)}`);

    // ------------------------------------------------------------------------
    // 3. Deliberate Cross-Subject Contamination Rejection
    // ------------------------------------------------------------------------
    const contaminatedResult = outputValidator.validate({
      subject: newSubject,
      topic: newTopic,
      concept: 'Oxygen Transfer',
      type: 'mcq',
      questionText: 'How does bioreactor gas-liquid kLa affect oxygen mass transfer rate in an aerobic fermenter?',
      options: ['Increases OTR linearly', 'Halves dissolved O2', 'Stops agitation', 'Eliminates sterile barrier'],
      correctIndex: 0,
      hints: ['Mass transfer', 'kLa * (C* - C)', 'Aeration rate', 'Sparger velocity'],
      modelAnswer: 'OTR = kLa * (C* - C) inside a bioreactor.'
    }, {
      subject: newSubject,
      topic: newTopic
    });
    assert.equal(contaminatedResult.isValid, false, 'Validator MUST reject injected Biotechnology content under Quantum Sensors');

    // Cross-subject chunk leakage quarantine in ReferenceRetriever
    documentProcessor.processDocument(
      'FACULTY_UNIV_TEST',
      'SUBJ_QS_101',
      'leaked_biotech_notes.txt',
      'Aerobic bioreactor oxygen transfer coefficient kLa determines gas-liquid mass transfer rate during fermentation.',
      { subject: 'Biotechnology', topic: 'Oxygen Transfer' }
    );
    const isolatedRetrieval = referenceRetriever.retrievePassages(
      'FACULTY_UNIV_TEST',
      'SUBJ_QS_101',
      { topic: 'Oxygen Transfer', concept: 'kLa', learningObjective: 'Analyze oxygen transfer' },
      5,
      { subject: newSubject, exclusiveSourceOnly: true }
    );
    assert.equal(isolatedRetrieval.found, false, 'ReferenceRetriever MUST block Biotechnology chunks when subject is Quantum Sensors');

    // ------------------------------------------------------------------------
    // 4. Adaptive Next-Question Targeting & Boundary Enforcement
    // ------------------------------------------------------------------------
    const modelStruggling = new StudentMasteryModel();
    const modelStrong = new StudentMasteryModel();
    const initialPkg = selectAdaptiveNextQuestion({
      subjectName: newSubject,
      topicName: newTopic,
      masteryModel: modelStruggling,
      dynamicKnowledge: acq.knowledge,
      documentContext: sampleDoc
    });
    const activeConceptId = initialPkg.conceptId;

    const nextForStruggling = selectAdaptiveNextQuestion({
      subjectName: newSubject,
      topicName: newTopic,
      masteryModel: modelStruggling,
      lastEvaluation: { status: 'Incorrect', tier: 'INCORRECT_KNOWN_MISCONCEPTION', conceptId: activeConceptId },
      previousQuestions: [{ id: 'q1', conceptId: activeConceptId, concept: initialPkg.concept, format: 'Theory' }],
      dynamicKnowledge: acq.knowledge,
      documentContext: sampleDoc
    });
    const nextForStrong = selectAdaptiveNextQuestion({
      subjectName: newSubject,
      topicName: newTopic,
      masteryModel: modelStrong,
      lastEvaluation: { status: 'Correct', tier: 'CORRECT_SOUND_REASONING', conceptId: activeConceptId },
      previousQuestions: [{ id: 'q1', conceptId: activeConceptId, concept: initialPkg.concept, format: 'Theory' }],
      dynamicKnowledge: acq.knowledge,
      documentContext: sampleDoc
    });

    assert.ok(nextForStruggling && nextForStruggling.concept && nextForStruggling.adaptiveReason, 'Struggling student receives adaptive next concept');
    assert.ok(nextForStrong && nextForStrong.concept && nextForStrong.adaptiveReason, 'Strong student receives adaptive next concept');
    assert.equal(nextForStruggling.topic, newTopic, 'Struggling adaptive target stays locked to assigned topic');
    assert.equal(nextForStrong.topic, newTopic, 'Strong adaptive target stays locked to assigned topic');
    assert.notEqual(
      nextForStruggling.adaptiveReason,
      nextForStrong.adaptiveReason,
      'Different student mastery outcomes must yield distinct adaptive trajectories within the assigned topic'
    );

    console.log('ALL Section 8 & 10 Universal Subject-Topic Acceptance Matrix Tests PASSED!');
  } finally {
    try { fs.rmSync(tempSubjectDir, { recursive: true, force: true }); } catch {}
    try { fs.rmSync(tempKbDir, { recursive: true, force: true }); } catch {}
    try { fs.rmSync(tempMgmtKbDir, { recursive: true, force: true }); } catch {}
    try { fs.rmSync(tempHistKbDir, { recursive: true, force: true }); } catch {}
  }
}

runUniversalAcceptanceMatrix().catch(err => {
  console.error('UNIVERSAL ACCEPTANCE MATRIX TEST FAILURE:', err);
  process.exit(1);
});
