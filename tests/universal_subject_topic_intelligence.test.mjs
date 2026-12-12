// tests/universal_subject_topic_intelligence.test.mjs
// End-to-End Universal Acceptance Suite (No Hardcoded Subject/Topic Edits Required):
// Proves ANY brand-new staff-defined subject & topic undergoes:
// 1. Honest knowledge-gap reporting before material upload
// 2. Document ingestion & 12-dimension DynamicKnowledgeBase acquisition
// 3. Dynamic Concept Graph construction
// 4. Assessment creation & persistence
// 5. Sanitized student API delivery
// 6. Divergent per-student adaptive progression on the brand-new topic
// 7. Rejection of deliberately injected cross-subject contamination

import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { handleApiRequest } from '../server/src/apiDispatcher.js';
import { outputValidator } from '../server/src/ai/outputValidator.js';
import { dynamicKnowledgeBase } from '../server/src/ai/dynamicKnowledgeBase.js';

console.log('========================================================================');
console.log('  UNIVERSAL SUBJECT-TOPIC INTELLIGENCE — FULL ACCEPTANCE SUITE          ');
console.log('========================================================================\n');

let passed = 0;
let failed = 0;

async function runTest(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  ✓ PASS: ${name}`);
  } catch (err) {
    failed++;
    console.error(`  ✗ FAIL: ${name}`);
    console.error(`    ${err.message}`);
    process.exitCode = 1;
  }
}

// Clean prior test artifacts in KB & test doc directory for determinism
const kbAcousticFile = path.resolve('Viva_Records/KnowledgeBase/marine_acoustics.json');
const kbAgroFile = path.resolve('Viva_Records/KnowledgeBase/agronomy.json');
const docMarineDir = path.resolve('Viva_Records/Documents/prof_marine_01/MA-402');
try { if (fs.existsSync(kbAcousticFile)) fs.unlinkSync(kbAcousticFile); } catch {}
try { if (fs.existsSync(kbAgroFile)) fs.unlinkSync(kbAgroFile); } catch {}
try { if (fs.existsSync(docMarineDir)) fs.rmSync(docMarineDir, { recursive: true, force: true }); } catch {}

await runTest('1. Completely unknown subject/topic without reference doc reports honest INSUFFICIENT_TOPIC_KNOWLEDGE', async () => {
  const res = await handleApiRequest('/api/knowledge/acquire', 'POST', {
    subject: 'Marine Acoustics',
    topic: 'Underwater Sonar Beamforming',
    useOllama: false,
    requireVerifiedKnowledge: true
  });

  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.adequateKnowledge, false, 'Must report inadequate knowledge honestly');
  assert.strictEqual(res.body.error, 'INSUFFICIENT_TOPIC_KNOWLEDGE');
  assert.ok(res.body.knowledgeGap?.actionRequired?.includes('Upload an approved reference document'), 'Must request approved reference material');
});

await runTest('2. Uploading document dynamically registers brand-new subject+topic & extracts 12-dimension knowledge', async () => {
  const lectureNotes = [
    'Section: Delay-and-Sum Beamforming\nIn underwater sonar beamforming, time-delayed hydrophone array signals add coherently along the steered arrival angle while suppressing off-axis ambient ocean noise. The steering delay tau_i equals (d_i * sin(theta)) / c, where c is sound speed in seawater (~1500 m/s).',
    'Section: Grating Lobes and Element Spacing\nTo prevent spatial aliasing (grating lobes) at full steering angles, hydrophone spacing d must satisfy d <= lambda / 2. Exceeding half-wavelength spacing creates false target bearings in sonar angular spectra.',
    'Section: Dolph-Chebyshev Window Shading\nApplying Dolph-Chebyshev amplitude shading tapers outer array elements to suppress sidelobe levels relative to the mainlobe beamwidth.'
  ].join('\n\n');

  const uploadRes = await handleApiRequest('/api/documents/upload', 'POST', {
    facultyId: 'prof_marine_01',
    subjectId: 'MA-402',
    filename: 'sonar_beamforming_notes.txt',
    contentPayload: lectureNotes,
    metadata: {
      subject: 'Marine Acoustics',
      topic: 'Underwater Sonar Beamforming',
      classYear: 'III',
      targetSections: ['A']
    }
  });

  assert.strictEqual(uploadRes.status, 200);
  assert.strictEqual(uploadRes.body.success, true);
  assert.ok(uploadRes.body.knowledgeAcquired, 'Knowledge acquisition summary must be returned');
  assert.ok(uploadRes.body.knowledgeAcquired.concepts.length >= 2, 'Must extract multiple distinct concepts');

  // Verify persisted knowledge file exists without code changes
  const inspectRes = await handleApiRequest('/api/knowledge/inspect', 'POST', {
    subject: 'Marine Acoustics',
    topic: 'Underwater Sonar Beamforming'
  });
  assert.strictEqual(inspectRes.status, 200);
  const kb = inspectRes.body.knowledge;
  assert.strictEqual(kb.subject, 'Marine Acoustics');
  assert.strictEqual(kb.topic, 'Underwater Sonar Beamforming');
  assert.ok(kb.knowledgeDimensions.topicDefinition.toLowerCase().includes('sonar'));
  assert.ok(kb.knowledgeDimensions.equationsAndRelationships.length >= 1, 'Must extract equations/relationships');
  assert.ok(kb.knowledgeDimensions.technicalTerminology.includes('beamforming'));
});

await runTest('3. Concept Graph, Assessment Creation & Student API Delivery work end-to-end on the newly learned topic', async () => {
  // Concept graph
  const graphRes = await handleApiRequest('/api/ai/concept-graph', 'POST', {
    subject: 'Marine Acoustics',
    topic: 'Underwater Sonar Beamforming'
  });
  assert.strictEqual(graphRes.status, 200);
  assert.ok(graphRes.body.graph.totalNodes >= 3, 'Concept graph must contain root + extracted concept nodes');
  assert.ok(graphRes.body.graph.edges.some(e => e.relation === 'PREREQUISITE_FOR'), 'Concept graph must construct prerequisite edges');

  // Assessment Creation
  const createRes = await handleApiRequest('/api/assessments/create', 'POST', {
    title: 'Sonar Beamforming Assessment',
    subject: 'Marine Acoustics',
    subjectId: 'MA-402',
    topic: 'Underwater Sonar Beamforming',
    classYear: 'III',
    targetSections: ['A'],
    questionCount: 3,
    questionFormats: ['mcq'],
    requireVerifiedKnowledge: true,
    facultyUser: { username: 'prof_marine_01', name: 'Dr. Marine', department: 'Marine Engineering' }
  });
  assert.strictEqual(createRes.status, 200);
  const asg = createRes.body.assessment;
  assert.strictEqual(asg.subject, 'Marine Acoustics');
  assert.strictEqual(asg.topic, 'Underwater Sonar Beamforming');
  assert.strictEqual(asg.questions.length, 3);

  const distinctQTexts = new Set(asg.questions.map(q => q.questionText));
  assert.strictEqual(distinctQTexts.size, 3, 'All 3 generated questions must be distinct and document-grounded');
  asg.questions.forEach(q => {
    const joined = `${q.questionText} ${(q.options || []).join(' ')}`.toLowerCase();
    assert.ok(joined.includes('sonar') || joined.includes('hydrophone') || joined.includes('beamforming') || joined.includes('grating') || joined.includes('dolph'),
      `Question must assess Sonar Beamforming content, got: ${q.questionText}`);
    assert.strictEqual(q.options.length, 4);
    assert.strictEqual(q.hints.length, 4);
  });

  // Student Delivery
  const startRes = await handleApiRequest('/api/assessments/start', 'POST', {
    assessmentId: asg.id,
    studentUser: { username: 'std_m_a', regNo: 'MA2601', year: 'III', section: 'A', department: 'Marine Engineering' }
  });
  assert.strictEqual(startRes.status, 200);
  const delivered = startRes.body.attempt.questions;
  assert.strictEqual(delivered.length, 3);
  delivered.forEach(dq => {
    assert.strictEqual(dq.correctIndex, undefined, 'Must hide correctIndex from student');
    assert.strictEqual(dq.modelAnswer, undefined, 'Must hide modelAnswer from student');
    assert.strictEqual(dq.topic, 'Underwater Sonar Beamforming');
  });
});

await runTest('4. Two students on the brand-new topic adapt along different paths based on individual weaknesses', async () => {
  const firstQ = {
    id: 'sonar_q1',
    subject: 'Marine Acoustics',
    topic: 'Underwater Sonar Beamforming',
    concept: 'Delay-and-Sum Beamforming',
    format: 'Theory'
  };

  // Student Alpha answers INCORRECTLY twice -> needs simplified remediation on Delay-and-Sum Beamforming
  await handleApiRequest('/api/ai/adaptive/next-question', 'POST', {
    studentId: 'student_alpha_sonar',
    facultyId: 'prof_marine_01',
    subject: 'Marine Acoustics',
    topic: 'Underwater Sonar Beamforming',
    question: firstQ,
    studentAnswer: 'Random guess',
    isCorrect: false,
    previousQuestions: [firstQ]
  });

  const alphaNextRes = await handleApiRequest('/api/ai/adaptive/next-question', 'POST', {
    studentId: 'student_alpha_sonar',
    facultyId: 'prof_marine_01',
    subject: 'Marine Acoustics',
    topic: 'Underwater Sonar Beamforming',
    question: firstQ,
    studentAnswer: 'Still unsure',
    isCorrect: false,
    previousQuestions: [firstQ]
  });

  // Student Beta answers CORRECTLY -> advances to another weak/unvisited concept (e.g., Grating Lobes / Window Shading)
  const betaNextRes = await handleApiRequest('/api/ai/adaptive/next-question', 'POST', {
    studentId: 'student_beta_sonar',
    facultyId: 'prof_marine_01',
    subject: 'Marine Acoustics',
    topic: 'Underwater Sonar Beamforming',
    question: firstQ,
    studentAnswer: 'tau_i = (d_i * sin(theta)) / c aligns arrival wave phases coherently',
    isCorrect: true,
    previousQuestions: [firstQ]
  });

  assert.strictEqual(alphaNextRes.status, 200);
  assert.strictEqual(betaNextRes.status, 200);
  assert.strictEqual(alphaNextRes.body.nextQuestion.topic, 'Underwater Sonar Beamforming');
  assert.strictEqual(betaNextRes.body.nextQuestion.topic, 'Underwater Sonar Beamforming');
  assert.strictEqual(alphaNextRes.body.adaptiveStep.adaptiveDecision.action, 'REMEDIATE_SIMPLIFIED');
  assert.notStrictEqual(
    alphaNextRes.body.selectedConcept,
    betaNextRes.body.selectedConcept,
    'Student struggling on Delay-and-Sum and Student advancing must diverge in next concept while staying in Underwater Sonar Beamforming'
  );
});

await runTest('5. Repeat dynamic acquisition on a second unknown discipline (Agronomy -> Soil Salinity Remediation)', async () => {
  const agroDoc = [
    'Section: Leaching Fraction Calculation\nIn agronomic soil salinity remediation, the leaching fraction LF = D_dw / D_iw represents the fraction of infiltrated irrigation water draining below the root zone to flush soluble salts.',
    'Section: Gypsum Amendment for Sodic Soils\nApplying agricultural gypsum (CaSO4.2H2O) replaces exchangeable sodium ions (Na+) on clay colloids with divalent calcium (Ca2+), restoring soil flocculation and hydraulic permeability.'
  ].join('\n\n');

  const acq = await dynamicKnowledgeBase.acquireTopicKnowledge({
    subject: 'Agronomy',
    topic: 'Soil Salinity Remediation',
    subjectId: 'AGR-210',
    facultyId: 'prof_agro',
    documentContext: agroDoc
  });
  assert.strictEqual(acq.adequateKnowledge, true);
  assert.ok(acq.knowledge.concepts.some(c => c.name.includes('Leaching') || c.name.includes('Gypsum')));

  const createRes = await handleApiRequest('/api/assessments/create', 'POST', {
    title: 'Soil Remediation Quiz',
    subject: 'Agronomy',
    subjectId: 'AGR-210',
    topic: 'Soil Salinity Remediation',
    classYear: 'II',
    targetSections: ['A'],
    questionCount: 2,
    questionFormats: ['mcq'],
    requireVerifiedKnowledge: true,
    facultyUser: { username: 'prof_agro', department: 'Agronomy' }
  });
  assert.strictEqual(createRes.status, 200);
  const questions = createRes.body.assessment.questions;
  assert.strictEqual(questions.length, 2);
  assert.ok(questions.some(q => q.questionText.toLowerCase().includes('leaching') || q.questionText.toLowerCase().includes('gypsum')));
});

await runTest('6. Deliberate cross-subject contamination injection MUST be rejected across upload, assessment, and validator', async () => {
  // 6a. Inject Biotechnology / Bioreactor content into Marine Acoustics upload
  const contaminatedUpload = await handleApiRequest('/api/documents/upload', 'POST', {
    facultyId: 'prof_marine_01',
    subjectId: 'MA-402',
    filename: 'injected_bioreactor_contamination.txt',
    contentPayload: 'In an aerobic sparged bioreactor, oxygen transfer rate OTR equals kLa * (C* - C) inside sterile culture broth.',
    metadata: {
      subject: 'Marine Acoustics',
      topic: 'Underwater Sonar Beamforming'
    }
  });
  assert.strictEqual(contaminatedUpload.status, 400, 'Contaminated document upload must be rejected');
  assert.strictEqual(contaminatedUpload.body.error, 'CROSS_SUBJECT_CONTAMINATION');

  // 6b. Inject Bioreactor content directly into assessment creation
  const badCreate = await handleApiRequest('/api/assessments/create', 'POST', {
    title: 'Tampered Sonar Quiz',
    subject: 'Marine Acoustics',
    topic: 'Underwater Sonar Beamforming',
    documentContext: 'Bioreactor oxygen transfer rate and kLa determine dissolved oxygen in sparged aerobic culture broth.',
    facultyUser: { username: 'prof_marine_01' }
  });
  assert.strictEqual(badCreate.status, 400);
  assert.ok(badCreate.body.error.includes('CROSS_SUBJECT_CONTAMINATION'));

  // 6c. Validator rejects QPSK content inside Agronomy assessment
  const valRes = outputValidator.validate({
    questionText: 'Why does QPSK constellation diagram encode 2 binary bits per symbol via carrier modulation?',
    type: 'mcq',
    subject: 'Agronomy',
    topic: 'Soil Salinity Remediation',
    options: ['4 phase states', '2 phase states', '8 phase states', '16 phase states'],
    correctIndex: 0,
    hints: ['Hint 1', 'Hint 2', 'Hint 3', 'Hint 4']
  }, { subject: 'Agronomy', topic: 'Soil Salinity Remediation' });
  assert.strictEqual(valRes.isValid, false, 'Validator must reject cross-subject QPSK leakage in Agronomy');
});

console.log('\n------------------------------------------------------------------------');
console.log(`  UNIVERSAL INTELLIGENCE RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log('------------------------------------------------------------------------\n');
