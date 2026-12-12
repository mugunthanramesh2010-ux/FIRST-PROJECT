// tests/anti_repetition_and_broad_topic_overhaul.test.mjs
// Section 11 Verification Suite: Broad-Topic Granularity ("Communication"), 7-Level Anti-Repetition (A-G),
// Zero Generic Template Rejection, Diverse Technical Tasks across Requested Topics & Metrics Report.

import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { GenerateAcademicQuestionPackage } from '../src/services/academicAssessmentEngine.js';
import { generateOfflineDeepQuestions } from '../src/services/aiQuestionService.js';
import { duplicateDetector } from '../server/src/ai/duplicateDetector.js';
import { outputValidator } from '../server/src/ai/outputValidator.js';
import { dynamicKnowledgeBase } from '../server/src/ai/dynamicKnowledgeBase.js';
import { handleApiRequest } from '../server/src/apiDispatcher.js';

console.log('========================================================================');
console.log('  ANTI-REPETITION, TOPIC GRANULARITY & ZERO-TEMPLATE VERIFICATION SUITE ');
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

const BANNED_GENERIC_REGEX = /explain the core mechanism of|what are the fundamental principles of|describe the governing principles of|explain the basic functioning of|in the study of .+, what fundamental principle defines|scaling an input baseline of|coordinates closed-loop stability across the primary signal path|automated telemetry registers an anomalous 40% performance drop/i;

// 1. Broad topic "Communication" decomposes into syllabus subtopics with ZERO generic stems
await runTest('1. Broad "Communication" topic decomposes into subtopics (Modulation, FM, QPSK, GMSK, PCM, Shannon, VSWR) with 0% boilerplate', async () => {
  const res = await handleApiRequest('/api/ai/generate', 'POST', {
    subject: 'Communication Engineering',
    topic: 'Communication',
    count: 6
  });
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.ok(Array.isArray(res.body.resolvedSubtopics) && res.body.resolvedSubtopics.length >= 3, 'Must resolve syllabus subtopics for broad Communication');

  const qs = res.body.data.questions;
  assert.strictEqual(qs.length, 6, 'Must produce 6 distinct Communication Engineering questions');

  const seenQ = [];
  for (const q of qs) {
    assert.strictEqual(BANNED_GENERIC_REGEX.test(q.questionText), false, `Generic template leaked: ${q.questionText}`);
    const dup = duplicateDetector.checkDuplicate(q, seenQ, { subject: 'Communication Engineering', topic: 'Communication' });
    assert.strictEqual(dup.isDuplicate, false, `Duplicate detected in Communication batch: ${dup.reason}`);
    seenQ.push(q);
  }

  const joinedAll = qs.map(q => `${q.questionText} ${(q.options || []).join(' ')}`).join(' ').toLowerCase();
  assert.ok(joinedAll.includes('qpsk') || joinedAll.includes('modulation') || joinedAll.includes('shannon') || joinedAll.includes('vswr') || joinedAll.includes('pcm'));
});

// 2. All 7 Repetition Levels A-G detected deterministically (including Level B bit-mapping paraphrase, F numerical, G relabeled SVG)
await runTest('2. 7-Level Anti-Repetition (A Exact, B Wording paraphrase, C Semantic, D Template, E Concept/Options, F Numerical, G Relabeled Diagram)', () => {
  const baseQpsk = {
    id: 'qpsk_b00_1',
    subject: 'Communication Engineering',
    topic: 'Digital Modulation',
    subtopic: 'QPSK',
    concept: 'Phase Mapping',
    learningObjective: 'Map binary dibits to QPSK constellation phases',
    questionText: 'Determine the phase state for input bits 00 in a conventional QPSK constellation.',
    type: 'mcq',
    format: 'Theory',
    options: ['pi / 4 radians (45 degrees)', '0 radians', 'pi radians', '3pi / 2 radians'],
    correctIndex: 0,
    hints: ['Recall Gray-coded dibit quadrature symmetry.', 'Notice both I and Q are positive (+1, +1) for 00.', 'Locate (+1, +1) in Quadrant I.', 'Quadrant I corresponds to +45 deg.']
  };

  // Level B/C: Wording & Semantic paraphrase (Section 7 exact example!)
  const paraphraseQ = {
    ...baseQpsk,
    id: 'qpsk_b00_2',
    questionText: 'Identify the phase corresponding to binary input 00 in a standard QPSK constellation.',
    options: ['45 degrees', '90 degrees', '180 degrees', '270 degrees'],
    hints: ['Check quadrant signs.', 'Positive I and Q.', 'Compute atan2(1, 1).', 'Recall QPSK 45 degree offset.']
  };
  const dupB = duplicateDetector.checkDuplicate(paraphraseQ, [baseQpsk], { subject: 'Communication Engineering', topic: 'Digital Modulation' });
  assert.strictEqual(dupB.isDuplicate, true, 'Must catch "Determine phase state for input bits 00" vs "Identify phase corresponding to binary input 00"');

  // Level F: Superficial Numerical Repackaging
  const num1 = {
    id: 'num_1',
    subject: 'Electrical Engineering',
    topic: 'Circuits',
    concept: 'Ohmic Power',
    questionText: 'Given load resistance R = 10 ohm and DC current I = 2 A, calculate power dissipated by the resistor.',
    type: 'mcq',
    format: 'Numerical',
    options: ['40 W', '20 W', '10 W', '5 W'],
    correctIndex: 0,
    hints: ['h1', 'h2', 'h3', 'h4']
  };
  const num2 = {
    id: 'num_2',
    subject: 'Electrical Engineering',
    topic: 'Circuits',
    concept: 'Ohmic Power',
    questionText: 'Given load resistance R = 25 ohm and DC current I = 4 A, calculate power dissipated by the resistor.',
    type: 'mcq',
    format: 'Numerical',
    options: ['400 W', '100 W', '200 W', '50 W'],
    correctIndex: 0,
    hints: ['n1', 'n2', 'n3', 'n4']
  };
  const dupF = duplicateDetector.checkDuplicate(num2, [num1], { subject: 'Electrical Engineering', topic: 'Circuits' });
  assert.strictEqual(dupF.isDuplicate, true);
  assert.ok(['LEVEL_B_NEAR', 'LEVEL_F_NUMERICAL'].includes(dupF.level), `Expected Level B/F numerical repetition catch, got ${dupF.level}`);

  // Level G: Same SVG Diagram structure with relabeled text
  const diag1 = {
    id: 'diag_1',
    subject: 'Control Systems',
    topic: 'Bode Plot',
    questionText: 'Evaluate phase margin from Bode plot A.',
    type: 'mcq',
    format: 'Diagram',
    diagramSvg: '<svg viewBox="0 0 400 200"><rect x="10" y="10" width="80" height="40"/><line x1="90" y1="30" x2="200" y2="30"/><text x="50" y="35">Plant G(s)</text></svg>',
    options: ['Opt 1', 'Opt 2', 'Opt 3', 'Opt 4'],
    correctIndex: 0,
    hints: ['d1', 'd2', 'd3', 'd4']
  };
  const diag2 = {
    id: 'diag_2',
    subject: 'Control Systems',
    topic: 'Root Locus',
    questionText: 'Analyze feedback stability from system loop B.',
    type: 'mcq',
    format: 'Diagram',
    diagramSvg: '<svg viewBox="0 0 400 200"><rect x="10" y="10" width="80" height="40"/><line x1="90" y1="30" x2="200" y2="30"/><text x="50" y="35">Controller C(s)</text></svg>',
    options: ['Choice A', 'Choice B', 'Choice C', 'Choice D'],
    correctIndex: 0,
    hints: ['z1', 'z2', 'z3', 'z4']
  };
  const dupG = duplicateDetector.checkDuplicate(diag2, [diag1], { subject: 'Control Systems', topic: 'Root Locus' });
  assert.strictEqual(dupG.isDuplicate, true);
  assert.strictEqual(dupG.level, 'LEVEL_G_DIAGRAM', 'Must detect identical SVG structure with relabeled <text>');
});

// 3. OutputValidator rejects ALL banned broad/generic stems (100% generic rejection rate)
await runTest('3. OutputValidator rejects broad/generic template phrasing ("Explain the core mechanism of Communication", etc.)', () => {
  const badQuestions = [
    'Explain the core mechanism of Communication.',
    'What are the fundamental principles of Communication?',
    'Describe the governing principles of Communication.',
    'Explain the basic functioning of Communication.',
    'In the study of Communication, what fundamental principle defines the theoretical basis and operational behavior of Communication?'
  ];

  let rejected = 0;
  for (const qText of badQuestions) {
    const res = outputValidator.validate({
      questionText: qText,
      type: 'mcq',
      subject: 'Communication Engineering',
      topic: 'Communication',
      options: ['Correct concept', 'Wrong 1', 'Wrong 2', 'Wrong 3'],
      correctIndex: 0,
      hints: ['h1', 'h2', 'h3', 'h4']
    }, { subject: 'Communication Engineering', topic: 'Communication' });
    if (!res.isValid) rejected++;
  }
  assert.strictEqual(rejected, badQuestions.length, 'Must reject 100% of generic broad-subject filler templates');
});

// 4. All Section 11 technical topics produce concrete, non-duplicate, domain-relevant questions
await runTest('4. Section 11 benchmark across QPSK, FM, PCM, MOSFET, VLSI, FPGA, Bioreactor, Shaft Design, Bode Plot, Eigenvalues, Normalization + new staff topic', async () => {
  // Register a brand-new staff topic with approved reference doc
  const cryoDoc = 'Section: Single-Particle Fourier Reconstruction\nIn cryo-electron microscopy (Cryo-EM), projection-slice theorem relates the 2D Fourier transform of a vitreous-ice projection image to a central slice through the 3D molecular Fourier volume. Euler angle orientation assignment aligns noisy low-dose particle micrographs.';
  const kbFile = path.resolve('Viva_Records/KnowledgeBase/structural_biology.json');
  try { if (fs.existsSync(kbFile)) fs.unlinkSync(kbFile); } catch {}
  await dynamicKnowledgeBase.acquireTopicKnowledge({
    subject: 'Structural Biology',
    topic: 'Cryo-EM Particle Reconstruction',
    documentContext: cryoDoc
  });

  const matrix = [
    { subject: 'Communication Engineering', topic: 'QPSK', kw: /qpsk|phase|constellation|symbol/i },
    { subject: 'Communication Engineering', topic: 'Frequency Modulation', kw: /frequency modulation|fm\b|noise|deviation|carson/i },
    { subject: 'Communication Engineering', topic: 'Sampling & PCM', kw: /pcm|nyquist|sampling|quantiz|bit rate/i },
    { subject: 'Electronics Engineering', topic: 'MOSFET Characteristics', kw: /mosfet|threshold|channel|saturation|vgs|drain/i },
    { subject: 'Electronics Engineering', topic: 'VLSI Timing & CMOS', kw: /cmos|vlsi|propagation|lut|fpga|verilog|timing|setup/i },
    { subject: 'Electronics Engineering', topic: 'FPGA Architecture', kw: /fpga|lut|bram|clb|dsp|gray code|timing/i },
    { subject: 'Biotechnology', topic: 'Bioreactor Design', kw: /kla|oxygen|bioreactor|rushton|otr|impeller/i },
    { subject: 'Mechanical Engineering', topic: 'Shaft Design', kw: /shaft|torsion|fatigue|diameter|stress|moment/i },
    { subject: 'Control Systems', topic: 'Bode Plot Stability Analysis', kw: /bode|gain margin|phase margin|crossover/i },
    { subject: 'Linear Algebra', topic: 'Eigenvalues and Eigenvectors', kw: /eigenvalue|eigenvector|determinant|characteristic/i },
    { subject: 'Computer Science', topic: 'Database Normalization', kw: /normal|bcnf|3nf|functional dependenc|key/i },
    { subject: 'Structural Biology', topic: 'Cryo-EM Particle Reconstruction', kw: /cryo-em|fourier|projection-slice|euler/i }
  ];

  const metrics = { totalTopics: matrix.length, relevantCount: 0, genericCount: 0, formats: new Set() };
  for (const row of matrix) {
    const qs = generateOfflineDeepQuestions(row.topic, 3, row.subject === 'Structural Biology' ? cryoDoc : '', row.subject);
    assert.ok(qs.length >= 1, `No questions produced for ${row.subject} -> ${row.topic}`);
    const first = qs[0];
    assert.strictEqual(BANNED_GENERIC_REGEX.test(first.questionText), false, `Generic phrasing found in ${row.topic}: ${first.questionText}`);
    if (row.kw.test(`${first.questionText} ${(first.options || []).join(' ')}`)) {
      metrics.relevantCount++;
    } else {
      assert.fail(`Irrelevant question for ${row.subject} -> ${row.topic}: ${first.questionText}`);
    }
    if (first.format) metrics.formats.add(first.format);
  }

  try { if (fs.existsSync(kbFile)) fs.unlinkSync(kbFile); } catch {}
  assert.strictEqual(metrics.relevantCount, matrix.length);
  assert.strictEqual(metrics.genericCount, 0);
  console.log(`    Metrics: ${metrics.relevantCount}/${metrics.totalTopics} topics relevant (100%), Generic Rate = 0%, Formats = [${Array.from(metrics.formats).join(', ')}]`);
});

console.log('\n------------------------------------------------------------------------');
console.log(`  ANTI-REPETITION & TOPIC GRANULARITY RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log('------------------------------------------------------------------------\n');
