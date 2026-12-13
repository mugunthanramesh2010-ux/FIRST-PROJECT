import assert from 'node:assert/strict';
import {
  GenerateAcademicQuestionPackage,
  ValidateQuestion
} from '../src/services/academicAssessmentEngine.js';
import {
  autoDetectConcepts,
  generateConceptGroundedQuestions
} from '../src/services/subjectConceptOntology.js';
import { generateQuestionsFromDocument } from '../src/services/aiQuestionService.js';
import { domainQuestionPlanner } from '../server/src/ai/domainQuestionPlanner.js';
import { outputValidator } from '../server/src/ai/outputValidator.js';
import { questionGenerator } from '../server/src/ai/questionGenerator.js';
import { assessmentManager } from '../server/src/services/assessmentManager.js';
import {
  KNOWLEDGE_STATES,
  resolveKnowledgeState,
  provenanceDescription,
  generationTrace
} from '../server/src/ai/generationTrace.js';
import fs from 'node:fs';
import path from 'node:path';

async function runTests() {
  console.log('Running Domain Planner, Specificity Gate, Document Extraction & Integrity Overhaul Tests...');

  // 1. Cross-Domain Parity Test across 8 distinct disciplines (including VLSI, FPGA, Electronics)
  const domainCases = [
    { subject: 'Communication Engineering', topic: 'QPSK', expectToken: /phase|constellation|bit|symbol|qpsk/i },
    { subject: 'Biotechnology', topic: 'Oxygen Transfer', expectToken: /oxygen|kla|bioreactor|gas|transfer/i },
    { subject: 'Mechanical Engineering', topic: 'Shaft Design', expectToken: /torsion|shear|shaft|stress|torque|fatigue/i },
    { subject: 'Computer Science', topic: 'Database Normalization', expectToken: /normal|bcnf|3nf|dependency|key|relation/i },
    { subject: 'Mathematics', topic: 'Eigenvalues', expectToken: /eigen|matrix|characteristic|determinant|lambda|vector/i },
    { subject: 'VLSI', topic: 'CMOS Inverter', expectToken: /pmos|nmos|cmos|switching|threshold|mobility|power|latch/i },
    { subject: 'FPGA', topic: 'LUT Architecture', expectToken: /lut|sram|truth|clb|multiplexer|routing|timing/i },
    { subject: 'Electronics', topic: 'MOSFET Operating Regions', expectToken: /mosfet|saturation|triode|v_gs|v_ds|threshold|channel|body/i }
  ];

  const collectedConcepts = new Set();
  const collectedStems = new Set();

  for (let i = 0; i < domainCases.length; i++) {
    const dc = domainCases[i];
    const targetPlan = await domainQuestionPlanner.buildAssessmentTarget({
      subject: dc.subject,
      topic: dc.topic,
      difficulty: 'Intermediate',
      questionFormat: 'mcq',
      index: i,
      useOllamaDiscovery: false
    });

    assert.ok(targetPlan.assessmentTarget, `${dc.subject} -> ${dc.topic} must build an assessmentTarget`);
    assert.ok(
      Array.isArray(targetPlan.domainStructure?.dimensions) && targetPlan.domainStructure.dimensions.length >= 2,
      `${dc.subject} must classify domain reasoning dimensions`
    );

    const pkg = GenerateAcademicQuestionPackage({
      subjectName: dc.subject,
      topic: dc.topic,
      questionType: 'mcq',
      difficulty: 'Intermediate',
      index: i + 1
    });

    assert.equal(pkg.valid, true, `Registry package failed for ${dc.subject} -> ${dc.topic}: ${pkg.message || ''}`);
    assert.match(
      `${pkg.questionText} ${pkg.explanation}`,
      dc.expectToken,
      `${dc.subject} question must reflect real domain concepts`
    );

    const qGate = ValidateQuestion(pkg, { subjectName: dc.subject, topic: dc.topic });
    assert.equal(qGate.valid, true, `ValidateQuestion failed for ${dc.subject}: ${(qGate.errors || []).join(', ')}`);

    const outGate = outputValidator.validate(pkg, {
      subject: dc.subject,
      topic: dc.topic,
      assessmentTarget: targetPlan.assessmentTarget
    });
    assert.equal(outGate.isValid, true, `OutputValidator rejected valid ${dc.subject} item: ${(outGate.checks?.reasons || []).join(', ')}`);
    assert.equal(outGate.checks.domainQualityGate.specificityPassed, true);

    collectedConcepts.add(pkg.concept || dc.topic);
    collectedStems.add(pkg.questionText);
  }

  assert.equal(collectedStems.size, domainCases.length, 'Every discipline must produce a genuinely distinct question stem');
  assert.ok(collectedConcepts.size >= 7, 'Each discipline must assess distinct domain concepts');

  // 2. Domain-Agnostic Shell Rejection Test
  const genericInterchangeable = {
    id: 'q_bad_shell_1',
    subject: 'VLSI Design',
    topic: 'CMOS Inverter',
    concept: 'CMOS Inverter',
    type: 'mcq',
    format: 'Theory',
    questionText: 'What is the fundamental role of CMOS Inverter in engineering systems?',
    options: [
      'It optimizes operational behavior across dynamic constraints',
      'It reverses the input-output relationship instantaneously',
      'It ignores system boundary parameters completely',
      'None of the above'
    ],
    correctIndex: 0,
    explanation: 'CMOS Inverter governs fundamental system design efficiency across engineering contexts.',
    hints: [
      'Think about the main role of CMOS Inverter.',
      'Consider fundamental principles in engineering.',
      'Relate performance to system constraints.',
      'Pick the balanced operational description.'
    ]
  };
  const shellValEngine = ValidateQuestion(genericInterchangeable, { subjectName: 'VLSI Design', topic: 'CMOS Inverter' });
  assert.equal(shellValEngine.valid, false, 'ValidateQuestion MUST reject domain-agnostic shell questions');
  const shellOutVal = outputValidator.validate(genericInterchangeable, { subject: 'VLSI Design', topic: 'CMOS Inverter' });
  assert.equal(shellOutVal.isValid, false, 'OutputValidator MUST reject domain-agnostic shell questions');

  // 3. Document Extraction Overhaul (No legacy template strings & handles equations + causal physics)
  const sampleDoc = `
[Content_Types].xml <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>

In n-channel MOSFET operation, channel-length modulation occurs when V_DS increases past V_DSAT because the pinch-off point moves slightly toward the source, shortening effective channel length L_eff.

Drain saturation current is governed by I_D = 0.5 * mu_n * C_ox * (W/L) * (V_GS - V_th)^2 * (1 + lambda * V_DS).

Static timing closure in a 6-input LUT architecture requires keeping combinational propagation plus routing delay below T_clk - t_setup - t_clk_to_q at 100 MHz operating frequency.
`;
  const docQuestions = generateQuestionsFromDocument(sampleDoc, 'MOSFET Operating Regions', 3);
  assert.equal(docQuestions.length, 3, 'Should extract 3 real document questions skipping XML metadata');
  for (const dq of docQuestions) {
    assert.ok(!/how do .* and .* interact/i.test(dq.questionText), 'Must not emit legacy document interaction template');
    assert.ok(!dq.options.some(o => /removes the dependency on/i.test(o)), 'Must not emit legacy distractor template');
    assert.ok(!dq.questionText.toLowerCase().includes('content_types'), 'Must strip Office XML manifest metadata');
    const dqVal = ValidateQuestion(dq, { subjectName: 'MOSFET Operating Regions', topic: 'MOSFET Operating Regions' });
    assert.equal(dqVal.valid, true, `Document question failed ValidateQuestion: ${(dqVal.errors || []).join(', ')}`);
  }

  // 4. Honest Insufficient-Knowledge Handling for Unfamiliar Topic with No Docs / Offline Ollama
  const prevUrl = process.env.OLLAMA_HOST;
  const gapQ = await questionGenerator.generateProceduralFallbackQuestion({
    subject: 'Quantum Optomechanics',
    topic: 'Cavity Sideband Cooling of Nanomechanical Resonators',
    conceptId: 'Phonon Occupancy Limit',
    questionType: 'conceptual',
    targetDifficulty: 'Advanced'
  });
  assert.equal(gapQ.valid, false, 'Unknown open-world topic without registry/docs must report valid:false rather than guessing regex template');
  assert.equal(gapQ.error, 'INSUFFICIENT_TOPIC_KNOWLEDGE');

  // 5. Transparent Assessment Integrity + Per-Student Variants + Follow-up Oral Prompt
  const createdIds = [];
  const attemptIdsToClean = [];
  try {
    const asg = await assessmentManager.createAssessment({
      title: 'VLSI Timing & CMOS Integrity Verification Exam',
      subject: 'VLSI',
      subjectId: 'VLSI301',
      topic: 'CMOS Inverter',
      concepts: ['CMOS Switching Threshold', 'Dynamic Power', 'Latch-up Prevention'],
      classYear: 'III',
      targetSections: ['A'],
      department: 'Electronics and Communication Engineering',
      questionCount: 3,
      questionFormats: ['mcq'],
      durationMinutes: 20,
      totalMarks: 30,
      requireCameraMonitoring: true,
      requireFullscreen: true,
      allowFollowUpOral: true,
      perStudentVariantMode: true,
      useOllama: false
    }, { username: 'FAC_TEST', name: 'Dr. Test', department: 'Electronics and Communication Engineering' });
    createdIds.push(asg.id);

    assert.equal(asg.requireCameraMonitoring, true);
    assert.equal(asg.perStudentVariantMode, true);
    assert.ok(asg.integrityLimitationsNotice.includes('cannot detect external devices'));

    const studentA = { username: 'stu_alpha', regNo: '24ECE001', fullName: 'Alpha Student', department: 'Electronics and Communication Engineering', year: 'III', section: 'A' };
    const studentB = { username: 'stu_beta', regNo: '24ECE002', fullName: 'Beta Student', department: 'Electronics and Communication Engineering', year: 'III', section: 'A' };

    const startA = assessmentManager.startAttempt(asg.id, studentA, { cameraStatus: 'active' });
    const startB = assessmentManager.startAttempt(asg.id, studentB, { cameraStatus: 'denied' });
    assert.equal(startA.success, true);
    assert.equal(startB.success, true);
    attemptIdsToClean.push(startA.attempt.attemptId, startB.attempt.attemptId);

    // Ensure student sanitization hides correctIndex/modelAnswer and carries transparent config
    assert.equal(startA.attempt.questions[0].correctIndex, undefined, 'Student view must never leak correctIndex');
    assert.equal(startA.attempt.integrityConfig.requireCameraMonitoring, true);
    assert.equal(startB.attempt.integrityConfig.cameraStatus, 'denied');

    // Verify per-student variant differs cleanly in order or MCQ option order while preserving learning objectives
    const sigA = startA.attempt.questions.map(q => `${q.id}:${(q.options || []).join('|')}`).join('||');
    const sigB = startB.attempt.questions.map(q => `${q.id}:${(q.options || []).join('|')}`).join('||');
    assert.notEqual(sigA, sigB, 'Different students must receive per-student shuffled question/option variants');

    // Record supported browser integrity events (tab switch, focus blur, fullscreen exit, camera status)
    assessmentManager.logIntegrityObservation(startA.attempt.attemptId, studentA, { type: 'visibility_change', details: 'Tab hidden 2s' });
    assessmentManager.logIntegrityObservation(startA.attempt.attemptId, studentA, { type: 'window_blur', details: 'Focus lost' });
    const fsObs = assessmentManager.logIntegrityObservation(startA.attempt.attemptId, studentA, { type: 'fullscreen_exit', details: 'Exited fullscreen' });
    assert.equal(fsObs.success, true);
    assert.equal(fsObs.breakdown.fullscreenExitCount, 1);

    // Answer Student A questions accurately against Student A's own shuffled variant
    const rawAttemptA = assessmentManager.attempts[startA.attempt.attemptId];
    const finalAnswersA = {};
    rawAttemptA.studentQuestions.forEach(q => {
      finalAnswersA[q.id] = { selectedOption: q.correctIndex, hintsUsed: 0, timeSpentSec: 12 };
    });

    const subA = assessmentManager.submitAttempt(startA.attempt.attemptId, studentA, { answers: finalAnswersA });
    assert.equal(subA.success, true);
    assert.equal(subA.evaluation.percentage, 100, 'Server must grade against student variant shuffled correctIndex accurately');
    assert.equal(subA.integrityAudit.requiresOralVerification, true, '3 browser interruption events must trigger optional oral verification');
    assert.equal(subA.integrityAudit.reviewFlag, 'HUMAN_REVIEW_RECOMMENDED');

    // Trigger follow-up oral defense prompt anchored to the submitted question
    const oralRes = assessmentManager.generateFollowUpOralPrompt(startA.attempt.attemptId, studentA);
    assert.equal(oralRes.success, true);
    assert.ok(oralRes.oralPrompt.promptText.includes('VLSI'));
    assert.equal(oralRes.oralPrompt.requiresHumanReview, true);
  } finally {
    // Cleanup temporary test artifacts from persisted files
    attemptIdsToClean.forEach(id => { delete assessmentManager.attempts[id]; });
    createdIds.forEach(id => { delete assessmentManager.assessments[id]; });
    assessmentManager.saveAttempts();
    assessmentManager.saveAssessments();
  }

  // 6. Strict Placeholder Metadata & Fallback Template Rejection Check
  const phDetect = autoDetectConcepts('Academic Discipline', 'Syllabus Topic');
  assert.equal(phDetect.subject, '', 'Must strip Academic Discipline placeholder');
  assert.equal(phDetect.topic, '', 'Must strip Syllabus Topic placeholder');
  const emptyGen = generateConceptGroundedQuestions('', '', '');
  assert.deepEqual(emptyGen, [], 'Must never fabricate questions from missing subject/topic');

  const phOutVal = outputValidator.validate({
    subject: 'Academic Discipline',
    topic: 'Syllabus Topic',
    concept: 'Assigned Concept',
    type: 'text',
    questionText: 'Explain the conceptual mechanism and governing equations for this topic.',
    hints: ['a', 'b', 'c', 'd']
  }, { subject: 'Academic Discipline', topic: 'Syllabus Topic' });
  assert.equal(phOutVal.isValid, false, 'OutputValidator MUST reject placeholder metadata & fallback stem');

  // 7. Knowledge States, Provenance & GenerationTrace Persistence Check
  assert.equal(
    resolveKnowledgeState({ sourceType: 'verified_document', hasUploadedDoc: true, isValid: true }),
    KNOWLEDGE_STATES.UPLOADED_DOCUMENT
  );
  assert.equal(
    resolveKnowledgeState({ sourceType: 'curriculum_registry', isValid: true }),
    KNOWLEDGE_STATES.LOCALLY_VERIFIED
  );
  assert.equal(
    resolveKnowledgeState({ sourceType: 'persisted_knowledge_base', hasVerifiedKb: true, isValid: true }),
    KNOWLEDGE_STATES.PREVIOUSLY_VERIFIED_LOCAL
  );
  assert.equal(
    resolveKnowledgeState({ sourceType: 'edge_ai', isValid: true }),
    KNOWLEDGE_STATES.LOCAL_MODEL_INFERRED
  );
  assert.equal(
    resolveKnowledgeState({ sourceType: 'verified_document', isValid: false }),
    KNOWLEDGE_STATES.INSUFFICIENT_KNOWLEDGE
  );
  assert.ok(provenanceDescription(KNOWLEDGE_STATES.LOCAL_MODEL_INFERRED).includes('not externally verified'));

  const traceRec = generationTrace.record({
    subject: 'VLSI',
    topic: 'CMOS Inverter',
    knowledgeState: KNOWLEDGE_STATES.LOCALLY_VERIFIED,
    conceptIds: ['cmos_inverter'],
    model: 'llama3.2:latest',
    acceptedCount: 1
  });
  assert.equal(traceRec.subject, 'VLSI');
  assert.equal(traceRec.model, 'llama3.2:latest');
  const tracePath = path.resolve(process.cwd(), 'Viva_Records', 'Traces', 'generation_traces.jsonl');
  assert.equal(fs.existsSync(tracePath), true, 'generation_traces.jsonl must be persisted');

  console.log('ALL Domain Planner, Specificity Gate, Document Extraction & Integrity Overhaul Tests PASSED!');
}

runTests().catch(err => {
  console.error('TEST FAILURE:', err);
  process.exit(1);
});
