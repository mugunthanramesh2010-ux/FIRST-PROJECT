// tests/document_pipeline_and_topic_lock_audit.test.mjs
// End-to-End Regression Suite: Binary DOCX Parsing (Central Directory + XML Entities),
// Corrupted Upload Rejection, Subject/Section Retrieval Permissions, Assessment Lifecycle & Cache Isolation.

import assert from 'node:assert';
import zlib from 'node:zlib';
import { documentProcessor } from '../server/src/ai/documentProcessor.js';
import { referenceRetriever } from '../server/src/ai/referenceRetriever.js';
import { handleApiRequest } from '../server/src/apiDispatcher.js';
import { generateQuestionsFromDocument } from '../src/services/aiQuestionService.js';
import { GenerateAcademicQuestionPackage } from '../src/services/academicAssessmentEngine.js';

console.log('========================================================================');
console.log('  DOCUMENT PIPELINE, PERMISSIONS & TOPIC-LOCK AUDIT SUITE              ');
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

/**
 * Helper: Build a real PKZip buffer WITH Central Directory + EOCD (and optional bit-3 Data Descriptor simulation)
 */
function buildZipWithCentralDirectory(files, useZeroLocalSizes = false) {
  const localParts = [];
  const cdParts = [];
  let offset = 0;

  for (const { name, content } of files) {
    const raw = Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf-8');
    const compressed = zlib.deflateRawSync(raw);
    const nameBuf = Buffer.from(name, 'utf-8');

    const local = Buffer.alloc(30 + nameBuf.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(useZeroLocalSizes ? 0x0008 : 0, 6);
    local.writeUInt16LE(8, 8); // deflate
    local.writeUInt32LE(useZeroLocalSizes ? 0 : compressed.length, 18);
    local.writeUInt32LE(useZeroLocalSizes ? 0 : raw.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    nameBuf.copy(local, 30);

    localParts.push(local, compressed);

    const cd = Buffer.alloc(46 + nameBuf.length);
    cd.writeUInt32LE(0x02014b50, 0);
    cd.writeUInt16LE(20, 4);
    cd.writeUInt16LE(20, 6);
    cd.writeUInt16LE(useZeroLocalSizes ? 0x0008 : 0, 8);
    cd.writeUInt16LE(8, 10); // deflate
    cd.writeUInt32LE(compressed.length, 20);
    cd.writeUInt32LE(raw.length, 24);
    cd.writeUInt16LE(nameBuf.length, 28);
    cd.writeUInt16LE(0, 30);
    cd.writeUInt16LE(0, 32);
    cd.writeUInt32LE(offset, 42);
    nameBuf.copy(cd, 46);
    cdParts.push(cd);

    offset += local.length + compressed.length;
  }

  const cdOffset = offset;
  const cdBuf = Buffer.concat(cdParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(cdOffset, 16);

  return Buffer.concat([...localParts, cdBuf, eocd]);
}

// 1. Binary DOCX with Data Descriptor / Central Directory + XML entities + [Content_Types].xml
await runTest('1. DOCX parser extracts headings/tables, decodes XML entities, strips [Content_Types].xml via Central Directory', () => {
  const docxBuffer = buildZipWithCentralDirectory([
    {
      name: '[Content_Types].xml',
      content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/></Types>'
    },
    {
      name: '_rels/.rels',
      content: '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>'
    },
    {
      name: 'word/document.xml',
      content: `
        <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
          <w:body>
            <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Speed Control &amp; V/f Ratio in Induction Motor Drives</w:t></w:r></w:p>
            <w:p><w:r><w:t>Maintaining a constant V/f ratio below base frequency preserves air-gap magnetic flux &amp; rated torque.</w:t></w:r></w:p>
            <w:tbl><w:tr><w:tc><w:p><w:r><w:t>Frequency (Hz)</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Stator Voltage (V)</w:t></w:r></w:p></w:tc></w:tr><w:tr><w:tc><w:p><w:r><w:t>25 Hz</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>200 V</w:t></w:r></w:p></w:tc></w:tr></w:tbl>
          </w:body>
        </w:document>`
    }
  ], true);

  const res = documentProcessor.processDocument(
    'prof_audit',
    'EE_MOTOR_AUDIT',
    'induction_motor_notes.docx',
    `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${docxBuffer.toString('base64')}`,
    {
      subject: 'Electrical Engineering',
      topic: 'Motor Drive',
      classYear: 'III',
      targetSections: ['A']
    }
  );

  assert.strictEqual(res.success, true, 'Valid DOCX archive should be parsed cleanly');
  assert.ok(res.chunksCount >= 2, 'Should extract paragraph and table chunks');
  assert.strictEqual(res.chunks.some(c => c.text.includes('[Content_Types]') || c.text.includes('openxmlformats')), false, 'Container XML must never appear in chunks');
  assert.ok(res.chunks.some(c => c.text.includes('V/f ratio') && c.text.includes('& rated torque')), 'XML entities must be decoded cleanly');
  assert.ok(res.chunks.some(c => c.passageType === 'table' && c.text.includes('25 Hz | 200 V')), 'DOCX tables must be preserved');
  assert.strictEqual(res.chunks[0].subject, 'Electrical Engineering');
  assert.strictEqual(res.chunks[0].topic, 'Motor Drive');
  assert.ok(res.chunks[0].documentVersion && res.chunks[0].sourceId, 'Provenance metadata must be stored on chunks');
});

// 2. Corrupted binary/encoding upload MUST fail cleanly instead of indexing noise
await runTest('2. Corrupted binary payload uploaded as .txt fails explicitly instead of indexing garbage', () => {
  const corruptPayload = 'PK\x03\x04\x14\x00\x00\x00\x08\x00binary\x00\x00\uFFFD\uFFFD\uFFFDgarbage';
  const res = documentProcessor.processDocument('prof_audit', 'EE_MOTOR_AUDIT', 'corrupted_upload.txt', corruptPayload, {
    subject: 'Electrical Engineering',
    topic: 'Motor Drive'
  });

  assert.strictEqual(res.success, false, 'Corrupted binary text upload must report failure');
  assert.strictEqual(res.status, 'failed');
  assert.strictEqual(res.chunksCount, 0);
});

// 3. Retrieval enforces subject and section access permissions
await runTest('3. Retrieval enforces subject metadata and class section access permissions', () => {
  // Upload Biotechnology chunk into same folder namespace by mistake or shared path
  documentProcessor.processTextDocument(
    'prof_audit',
    'EE_MOTOR_AUDIT',
    'biotech_leak.txt',
    'Bioreactor oxygen transfer rate depends on kLa and dissolved oxygen saturation in sparged aerobic culture broth.',
    {
      subject: 'Biotechnology',
      topic: 'Oxygen Transfer',
      targetSections: ['B']
    }
  );

  // Student in Electrical Engineering Section A querying Motor Drive
  const retAllowed = referenceRetriever.retrievePassages('prof_audit', 'EE_MOTOR_AUDIT', 'Motor Drive', 5, {
    subject: 'Electrical Engineering',
    section: 'A'
  });
  assert.strictEqual(retAllowed.found, true, 'Authorized Section A Electrical Engineering retrieval should succeed');
  assert.ok(retAllowed.passages.every(p => !p.text.toLowerCase().includes('bioreactor')), 'Biotechnology chunk must never leak into Electrical Engineering retrieval');
  assert.ok(retAllowed.passages[0].documentVersion, 'Retrieved passage must carry documentVersion');

  // Student in Section B trying to retrieve Section-A-only Motor Drive doc
  const retDenied = referenceRetriever.retrievePassages('prof_audit', 'EE_MOTOR_AUDIT', 'Motor Drive', 5, {
    subject: 'Electrical Engineering',
    section: 'B'
  });
  assert.strictEqual(retDenied.found, false, 'Section B student must not retrieve Section-A-restricted Motor Drive document');
});

// 4. API workflow: Upload -> Create Assessment -> Topic Switch Invalidates Cache -> Student Start Strips Keys
await runTest('4. Full API roundtrip: upload, create, student sanitization, and topic-switch cache invalidation', async () => {
  const createRes = await handleApiRequest('/api/assessments/create', 'POST', {
    title: 'Drives Unit Test',
    subject: 'Electrical Engineering',
    subjectId: 'EE_AUDIT_2',
    topic: 'Motor Drive',
    concepts: ['Speed control of an induction motor'],
    classYear: 'III',
    targetSections: ['A'],
    questionCount: 2,
    questionFormats: ['mcq'],
    documentContext: 'Constant V/f control prevents magnetic core saturation while maintaining rated electromagnetic torque across variable speeds.',
    facultyUser: { username: 'prof_audit', name: 'Prof Audit', department: 'Electrical Engineering' }
  });

  assert.strictEqual(createRes.status, 200);
  const asg = createRes.body.assessment;
  assert.strictEqual(asg.topic, 'Motor Drive');
  assert.ok(asg.cacheKey && asg.cacheKey.includes('motor drive'), 'Assessment must store structured cacheKey');

  // Student starts assessment -> verify keys & telemetry stripped
  const startRes = await handleApiRequest('/api/assessments/start', 'POST', {
    assessmentId: asg.id,
    studentUser: { username: 'std_audit_a', regNo: 'EE26A01', year: 'III', section: 'A', department: 'Electrical Engineering' }
  });
  assert.strictEqual(startRes.status, 200);
  const studentQuestions = startRes.body.attempt.questions;
  assert.strictEqual(studentQuestions.length, 2);
  studentQuestions.forEach(sq => {
    assert.strictEqual(sq.correctIndex, undefined, 'correctIndex must not be exposed to student');
    assert.strictEqual(sq.modelAnswer, undefined, 'modelAnswer must not be exposed to student');
    assert.strictEqual(sq.explanation, undefined, 'explanation must not be exposed to student');
    assert.strictEqual(sq.topic, 'Motor Drive');
  });

  // Faculty changes topic to Bode Plot Stability Analysis -> stale Motor Drive questions & cacheKey must invalidate
  const updRes = await handleApiRequest('/api/assessments/update', 'POST', {
    assessmentId: asg.id,
    updateData: {
      subject: 'Control Systems',
      subjectId: 'CS_CTRL',
      topic: 'Bode Plot Stability Analysis',
      concepts: ['Gain and Phase Margins']
    }
  });
  assert.strictEqual(updRes.status, 200);
  const updated = updRes.body.assessment;
  assert.strictEqual(updated.topic, 'Bode Plot Stability Analysis');
  assert.ok(updated.version >= 2, 'Updating active assessment must bump version');
  assert.ok(updated.cacheKey.includes('bode plot stability analysis'), 'cacheKey must reflect new topic');
  assert.ok(updated.questions.every(q => q.topic === 'Bode Plot Stability Analysis'));
  assert.ok(updated.questions.every(q => !q.questionText.toLowerCase().includes('bioreactor')));
});

// 5. Uploaded document question generation & arbitrary topic synthesis contain zero generic filler
await runTest('5. Document-grounded & arbitrary topic synthesis produce authentic technical items with zero generic filler', () => {
  const docQuestions = generateQuestionsFromDocument(
    'In stormwater detention basins, temporary storage attenuates the peak downstream discharge hydrograph by throttling outflow through an orifice or weir.',
    'Stormwater Detention Basins',
    2
  );
  assert.ok(docQuestions.length >= 1);
  assert.ok(!docQuestions[0].options.some(o => o.includes('primary technical relationship and governing conditions')));

  const dynPkg = GenerateAcademicQuestionPackage({
    subjectName: 'Urban Hydrology',
    topic: 'Stormwater Detention Basins',
    questionType: 'mcq'
  });
  assert.strictEqual(dynPkg.valid, true);
  assert.strictEqual(dynPkg.verifiedReference, false);
  assert.ok(dynPkg.questionText.toLowerCase().includes('stormwater detention basin') || dynPkg.questionText.toLowerCase().includes('detention basin'));
  assert.ok(!dynPkg.options.some(o => o.includes('ideal lossless operation')));
});

console.log('\n------------------------------------------------------------------------');
console.log(`  AUDIT SUITE RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log('------------------------------------------------------------------------\n');
