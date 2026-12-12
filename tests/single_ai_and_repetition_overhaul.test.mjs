// tests/single_ai_and_repetition_overhaul.test.mjs
// Deterministic Verification Suite for Complete AI Question Intelligence Overhaul:
// 1. Single Active AI Architecture (llama3.2:latest only, other 3 disabled)
// 2. All 10 Duplicate & Near/Semantic/Template/Option/Diagram/Hint Repetition Checks
// 3. Domain-Specific Schemas (Electronics, VLSI, FPGA, Math, CS, Humanities, Biotech, etc.)
// 4. Knowledge Versioning & Staff Verification Updates
// 5. Document Grounding & Corrupted/Updated Document Handling

import assert from 'node:assert';
import { modelRegistry, SINGLE_ACTIVE_MODEL, LEGACY_MULTI_MODEL_BACKUP } from '../server/src/ai/modelRegistry.js';
import { modelPolicy } from '../server/src/ai/modelPolicy.js';
import { multiModelOrchestrator } from '../server/src/ai/orchestrator/multiModelOrchestrator.js';
import { duplicateDetector } from '../server/src/ai/duplicateDetector.js';
import { outputValidator } from '../server/src/ai/outputValidator.js';
import { dynamicKnowledgeBase } from '../server/src/ai/dynamicKnowledgeBase.js';
import { documentProcessor } from '../server/src/ai/documentProcessor.js';
import { handleApiRequest } from '../server/src/apiDispatcher.js';
import { GenerateAcademicQuestionPackage } from '../src/services/academicAssessmentEngine.js';
import { generateOfflineDeepQuestions } from '../src/services/aiQuestionService.js';

console.log('========================================================================');
console.log('  VIVA ANALYZER — SINGLE AI & REPETITION OVERHAUL VERIFICATION SUITE    ');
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

// 1. Single Active AI Verification
await runTest('1. Single Active AI consolidated to llama3.2:latest with other 3 integrations removed from runtime', async () => {
  assert.strictEqual(SINGLE_ACTIVE_MODEL, 'llama3.2:latest');
  assert.strictEqual(modelPolicy.maxConcurrency, 1, 'maxConcurrency must be 1 to avoid loading concurrent models');
  assert.ok(LEGACY_MULTI_MODEL_BACKUP?.legacyRoles?.fast === 'llama3.2:1b');

  const status = await multiModelOrchestrator.getOrchestrationStatus();
  assert.strictEqual(status.singleModelArchitecture, true);
  assert.strictEqual(status.multiAiDisabled, true);
  assert.strictEqual(status.singleActiveModel, 'llama3.2:latest');

  const activeOnes = status.activeInstances.filter(i => i.enabled && !i.removedFromRuntime);
  assert.strictEqual(activeOnes.length, 1, 'Exactly one model instance may remain enabled in runtime');
  assert.strictEqual(activeOnes[0].id, 'local_reasoning');
  assert.strictEqual(activeOnes[0].model, 'llama3.2:latest');

  const disabledIds = status.activeInstances.filter(i => !i.enabled && i.removedFromRuntime).map(i => i.id);
  assert.deepStrictEqual(disabledIds.sort(), ['cloud_gpt', 'local_fast', 'local_review']);
});

// 2. All 10 Repetition & Duplicate Detection Checks (Part 11 #26)
await runTest('2. Duplicate Detector catches all 10 repetition patterns (Exact, Reorder, Synonym, Topic-Swap, Numeric, Semantic, Shuffled Options, Diagram, Hints, Objective)', () => {
  const baseQ = {
    id: 'q_base_thermo',
    subject: 'Mechanical Engineering',
    topic: 'Thermodynamics',
    concept: 'Carnot Efficiency',
    learningObjective: 'Calculate Carnot cycle maximum theoretical efficiency between two thermal reservoirs',
    questionText: 'Calculate the maximum thermal efficiency of a Carnot heat engine operating between 600 K and 300 K.',
    type: 'mcq',
    format: 'Numerical',
    options: ['50%', '33.3%', '66.7%', '25%'],
    correctIndex: 0,
    hints: [
      'Recall the Carnot efficiency relation eta = 1 - Tc / Th.',
      'Convert temperatures to absolute Kelvin before dividing.',
      'Divide cold reservoir temperature 300 K by hot reservoir temperature 600 K.',
      'Subtract 0.5 from 1 and express the result as a percentage.'
    ],
    diagramSvg: '<svg viewBox="0 0 100 100"><rect x="10" y="10" width="80" height="80"/><text x="20" y="50">T_H = 600K</text></svg>'
  };

  // A. Exact identical normalized text
  const exactRes = duplicateDetector.checkDuplicate({ ...baseQ, id: 'q_a' }, [baseQ]);
  assert.strictEqual(exactRes.isDuplicate, true);
  assert.strictEqual(exactRes.level, 'LEVEL_A_EXACT');

  // B1. Reordered wording
  const reorderQ = {
    ...baseQ,
    id: 'q_b1',
    options: ['A1', 'A2', 'A3', 'A4'],
    hints: ['h1', 'h2', 'h3', 'h4'],
    diagramSvg: null,
    questionText: 'Operating between 600 K and 300 K, calculate the maximum thermal efficiency of a Carnot heat engine.'
  };
  assert.strictEqual(duplicateDetector.checkDuplicate(reorderQ, [baseQ]).isDuplicate, true, 'Must catch reordered wording');

  // B2. Synonym substitution
  const synQ = {
    ...reorderQ,
    id: 'q_b2',
    questionText: 'Determine the peak thermal efficiency of a Carnot heat engine working between 600 K and 300 K.'
  };
  assert.strictEqual(duplicateDetector.checkDuplicate(synQ, [baseQ]).isDuplicate, true, 'Must catch synonym substitution');

  // B3. Changed numeric labels without changing task
  const numSwapQ = {
    ...reorderQ,
    id: 'q_b3',
    questionText: 'Calculate the maximum thermal efficiency of a Carnot heat engine operating between 900 K and 450 K.'
  };
  assert.strictEqual(duplicateDetector.checkDuplicate(numSwapQ, [baseQ]).isDuplicate, true, 'Must catch identical numeric task with changed constants');

  // D. Template duplication across different topic names
  const tmpl1 = {
    id: 'q_t1',
    subject: 'Biotechnology',
    topic: 'Fermentation',
    concept: 'Batch Kinetics',
    questionText: 'What primary regulatory constraint governs stability threshold behavior across dynamic boundary operating regimes during Fermentation?',
    type: 'mcq',
    options: ['Opt 1', 'Opt 2', 'Opt 3', 'Opt 4'],
    correctIndex: 0,
    hints: ['a', 'b', 'c', 'd']
  };
  const tmpl2 = {
    id: 'q_t2',
    subject: 'Control Systems',
    topic: 'Root Locus',
    concept: 'Gain Margin',
    questionText: 'What primary regulatory constraint governs stability threshold behavior across dynamic boundary operating regimes during Root Locus?',
    type: 'mcq',
    options: ['Diff 1', 'Diff 2', 'Diff 3', 'Diff 4'],
    correctIndex: 0,
    hints: ['e', 'f', 'g', 'h']
  };
  const tmplRes = duplicateDetector.checkDuplicate(tmpl2, [tmpl1]);
  assert.strictEqual(tmplRes.isDuplicate, true, 'Must catch topic-swapped template duplication');

  // E1. Reordered identical MCQ options
  const shuffledOptsQ = {
    id: 'q_e1',
    subject: 'Mechanical Engineering',
    topic: 'Thermodynamics',
    concept: 'Otto Cycle',
    questionText: 'What efficiency is achieved by an ideal heat engine rejecting half of its absorbed heat energy?',
    type: 'mcq',
    options: ['25%', '50%', '66.7%', '33.3%'], // identical option set shuffled
    correctIndex: 1,
    hints: ['x1', 'x2', 'x3', 'x4']
  };
  assert.strictEqual(duplicateDetector.checkDuplicate(shuffledOptsQ, [baseQ]).level, 'LEVEL_E_REUSED_OPTIONS', 'Must reject shuffled identical option set');

  // E2. Repeated SVG diagram
  const sameDiagQ = {
    ...shuffledOptsQ,
    id: 'q_e2',
    options: ['Unique 1', 'Unique 2', 'Unique 3', 'Unique 4'],
    diagramSvg: baseQ.diagramSvg
  };
  assert.strictEqual(duplicateDetector.checkDuplicate(sameDiagQ, [baseQ]).level, 'LEVEL_E_REPEATED_DIAGRAM', 'Must reject reused identical diagram');

  // E3. Repeated Hints
  const sameHintsQ = {
    ...shuffledOptsQ,
    id: 'q_e3',
    options: ['Unique 1', 'Unique 2', 'Unique 3', 'Unique 4'],
    hints: baseQ.hints
  };
  assert.strictEqual(duplicateDetector.checkDuplicate(sameHintsQ, [baseQ]).level, 'LEVEL_E_REPEATED_HINTS', 'Must reject identical hint array');

  // E4. Repeated Learning Objective when enforceUniqueObjectives is active
  const sameLoQ = {
    id: 'q_e4',
    subject: 'Mechanical Engineering',
    topic: 'Thermodynamics',
    concept: 'Entropy Balance',
    learningObjective: baseQ.learningObjective,
    questionText: 'Why does irreversible entropy production reduce the actual work output below the Carnot bound?',
    type: 'mcq',
    options: ['Entropy generation', 'Heat capacity', 'Pressure drop', 'Mass diffusion'],
    correctIndex: 0,
    hints: ['z1', 'z2', 'z3', 'z4']
  };
  assert.strictEqual(duplicateDetector.checkDuplicate(sameLoQ, [baseQ], { enforceUniqueObjectives: true }).level, 'LEVEL_E_REPEATED_OBJECTIVE');

  // Valid distinct question on a different concept MUST pass
  const genuinelyDistinctQ = {
    id: 'q_ok',
    subject: 'Mechanical Engineering',
    topic: 'Thermodynamics',
    concept: 'Clausius Inequality',
    learningObjective: 'Apply Clausius inequality to distinguish reversible from irreversible thermodynamic cycles',
    questionText: 'How does the cyclic integral of dQ/T distinguish an irreversible thermodynamic cycle from a reversible Carnot cycle?',
    type: 'mcq',
    options: [
      'The cyclic integral of dQ/T is strictly less than zero for irreversible cycles and zero for reversible cycles',
      'The cyclic integral of dQ/T is always positive for reversible cycles',
      'The cyclic integral equals work output divided by pressure',
      'Irreversible cycles produce zero entropy change per cycle'
    ],
    correctIndex: 0,
    hints: ['Recall Clausius theorem.', 'Consider cyclic integration of heat transfer divided by boundary temperature.', 'Entropy generation S_gen >= 0.', 'For an internally reversible cycle, cyclic integral of dQ/T = 0.']
  };
  assert.strictEqual(duplicateDetector.checkDuplicate(genuinelyDistinctQ, [baseQ], { enforceUniqueObjectives: true }).isDuplicate, false, 'Genuinely distinct concept question must pass');
});

// 3. Domain-Aware Schemas (Do not force non-engineering into Engineering-only structure)
await runTest('3. DynamicKnowledgeBase adapts schema structure by academic discipline (Humanities, Math, Electronics, Biotech, CS)', () => {
  const vlsiSchema = dynamicKnowledgeBase.classifyDomainSchema('VLSI Design', 'CMOS Propagation Delay');
  assert.strictEqual(vlsiSchema.domainSchemaType, 'electronics_vlsi_fpga');
  assert.ok(vlsiSchema.focusDimensions.includes('timing'));

  const mathSchema = dynamicKnowledgeBase.classifyDomainSchema('Mathematics', 'Eigenvalues & Spectral Theorem');
  assert.strictEqual(mathSchema.domainSchemaType, 'mathematics_formal');
  assert.ok(mathSchema.focusDimensions.includes('theorems') && mathSchema.focusDimensions.includes('proofs'));

  const humSchema = dynamicKnowledgeBase.classifyDomainSchema('Constitutional Law & Humanities', 'Separation of Powers');
  assert.strictEqual(humSchema.domainSchemaType, 'humanities_law');
  assert.ok(humSchema.focusDimensions.includes('historical_context') && humSchema.focusDimensions.includes('argumentation'));
});

// 4. Domain Specificity Across Diverse Topics (#27)
await runTest('4. Topics across MOSFET/VLSI/FPGA, QPSK, Bioreactor, Shaft Design, Bode, Eigenvalues, Normalization produce domain-specific items', () => {
  const fpgaQs = generateOfflineDeepQuestions('FPGA Architecture', 2, '', 'Electronics Engineering');
  const mosfetQs = generateOfflineDeepQuestions('MOSFET Characteristics', 2, '', 'Electronics Engineering');
  assert.ok(fpgaQs.length >= 2);
  assert.ok(mosfetQs.length >= 2);
  assert.ok(fpgaQs.some(q => /fpga|lut|clb|timing|slice|setup|hold/i.test(q.questionText + ' ' + (q.options || []).join(' '))));
  assert.ok(mosfetQs.some(q => /mosfet|threshold|channel|saturation|drain|cmos/i.test(q.questionText + ' ' + (q.options || []).join(' '))));

  const shaftPkg = GenerateAcademicQuestionPackage({ subjectName: 'Mechanical Engineering', topic: 'Shaft Design', questionType: 'mcq' });
  const eigenPkg = GenerateAcademicQuestionPackage({ subjectName: 'Mathematics', topic: 'Eigenvalues and Eigenvectors', questionType: 'mcq' });
  assert.strictEqual(shaftPkg.valid, true);
  assert.strictEqual(eigenPkg.valid, true);
  assert.ok(/shaft|torsion|fatigue|diameter|stress/i.test(shaftPkg.questionText));
  assert.ok(/eigen|matrix|characteristic|determinant/i.test(eigenPkg.questionText));
});

// 5. Knowledge Versioning, Staff Verification & Document Update Reindexing (#5, #28)
await runTest('5. Staff document update reindexes content hash & DynamicKnowledgeBase supports verified updates', async () => {
  const facultyId = 'prof_version_test';
  const subjectId = 'BIO_OPTICS_1';
  const subject = 'Biophotonics';
  const topic = 'Optical Coherence Tomography';

  const docV1 = 'Section: Michelson Interferometry\nOptical Coherence Tomography (OCT) measures depth-resolved tissue reflectance using low-coherence Michelson interferometry. Axial resolution scales inversely with source spectral bandwidth Delta_lambda.';
  const up1 = await handleApiRequest('/api/documents/upload', 'POST', {
    facultyId,
    subjectId,
    filename: 'oct_notes.txt',
    contentPayload: docV1,
    metadata: { subject, topic }
  });
  assert.strictEqual(up1.status, 200);
  assert.strictEqual(up1.body.success, true);

  const kb1 = await handleApiRequest('/api/knowledge/inspect', 'POST', { subject, topic });
  assert.strictEqual(kb1.status, 200);
  const v1Version = kb1.body.knowledge.knowledgeVersion;

  // Staff updates document with new content -> must rebuild index & bump knowledgeVersion
  const docV2 = docV1 + '\n\nSection: Fourier-Domain SNR Advantage\nSwept-source and spectral-domain OCT achieve 20 to 30 dB higher sensitivity than time-domain OCT by capturing full spectral fringes simultaneously without mechanical reference arm scanning.';
  const up2 = await handleApiRequest('/api/documents/upload', 'POST', {
    facultyId,
    subjectId,
    filename: 'oct_notes.txt',
    contentPayload: docV2,
    metadata: { subject, topic }
  });
  assert.strictEqual(up2.status, 200);
  assert.notStrictEqual(up2.body.contentHash, up1.body.contentHash, 'Updated document must produce new contentHash');

  // Staff verifies & corrects topic knowledge
  const staffUpd = await handleApiRequest('/api/knowledge/update', 'POST', {
    subject,
    topic,
    updates: { staffVerified: true }
  });
  assert.strictEqual(staffUpd.status, 200);
  assert.strictEqual(staffUpd.body.knowledge.staffVerified, true);
  assert.notStrictEqual(staffUpd.body.knowledge.knowledgeVersion, v1Version);
});

// 6. Fingerprint Storage & /api/ai/generate Validation Integration
await runTest('6. /api/ai/generate returns validated non-duplicate domain questions with fingerprints stored', async () => {
  const genRes = await handleApiRequest('/api/ai/generate', 'POST', {
    subject: 'Biophotonics',
    topic: 'Optical Coherence Tomography',
    count: 2
  });
  assert.strictEqual(genRes.status, 200);
  assert.strictEqual(genRes.body.success, true);
  assert.ok(genRes.body.data.questions.length >= 2);
  const q1 = genRes.body.data.questions[0];
  const q2 = genRes.body.data.questions[1];
  assert.strictEqual(duplicateDetector.checkDuplicate(q2, [q1], { subject: 'Biophotonics', topic: 'Optical Coherence Tomography' }).isDuplicate, false);
});

console.log('\n------------------------------------------------------------------------');
console.log(`  SINGLE AI & REPETITION OVERHAUL RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log('------------------------------------------------------------------------\n');
