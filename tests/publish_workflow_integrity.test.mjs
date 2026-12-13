import assert from 'node:assert/strict';
import { handleApiRequest } from '../server/src/apiDispatcher.js';
import { assessmentManager } from '../server/src/services/assessmentManager.js';
import { sessionService } from '../server/src/services/sessions.js';

async function runPublishIntegrityTests() {
  console.log('Running Staff Viva Assessment Architect — Publish Workflow Integrity Tests...');
  const createdIds = [];
  const origSave = assessmentManager.saveAssessments.bind(assessmentManager);

  // Register test student token cleanly for auth check
  const stuSession = sessionService.createSession({ username: 'stu_pub_test', regNo: '26PUB01', role: 'student', year: 'III', section: 'A', department: 'Electrical Engineering' });

  try {
    // 1. Authorization guard: student role MUST NOT publish assessments
    const forbiddenRes = await handleApiRequest('/api/assessments/create', 'POST', {
      title: 'Unauthorized Publish',
      subject: 'VLSI',
      topic: 'CMOS Inverter',
      questionCount: 1
    }, { authorization: `Bearer ${stuSession.sessionId}` });
    assert.equal(forbiddenRes.status, 403);
    assert.equal(forbiddenRes.body.success, false);
    assert.equal(forbiddenRes.body.status, 'failed');

    // 2. Document extraction verification: missing indexed document must fail clearly instead of silent empty publish
    const missingDocRes = await handleApiRequest('/api/assessments/create', 'POST', {
      title: 'Missing Doc Publish',
      subject: 'VLSI',
      topic: 'CMOS Inverter',
      questionCount: 2,
      uploadedFileName: 'unparsed_missing_notes.pdf',
      documentContext: '',
      facultyUser: { username: 'fac_pub_1', name: 'Prof Pub', department: 'ECE' }
    });
    assert.equal(missingDocRes.status, 400);
    assert.equal(missingDocRes.body.success, false);
    assert.equal(missingDocRes.body.status, 'failed');
    assert.ok(missingDocRes.body.message.includes('DOCUMENT_EXTRACTION_FAILED'));

    // 3. Structured success contract + exact marks distribution (100 across 3 questions = 100) + idempotency
    const reqId = `pub_idem_${Date.now()}`;
    const pubPayload = {
      clientRequestId: reqId,
      title: 'CMOS Inverter Verification Viva',
      subject: 'VLSI',
      subjectId: 'VLSI301',
      topic: 'CMOS Inverter',
      concepts: ['CMOS Switching Threshold', 'Dynamic Power', 'Latch-up Prevention'],
      academicYear: '2026-2027',
      classYear: 'III',
      targetSections: ['A'],
      durationMinutes: 20,
      totalMarks: 100,
      questionCount: 3,
      questionFormats: ['mcq'],
      attemptLimit: 2,
      useOllama: false,
      facultyUser: { username: 'fac_pub_1', name: 'Prof Pub', department: 'ECE' }
    };

    const firstPub = await handleApiRequest('/api/assessments/create', 'POST', pubPayload);
    assert.equal(firstPub.status, 200);
    assert.equal(firstPub.body.success, true);
    assert.equal(firstPub.body.message, 'Assessment published successfully');
    assert.equal(firstPub.body.status, 'published');
    assert.ok(firstPub.body.assessmentId);
    createdIds.push(firstPub.body.assessmentId);

    const asg = firstPub.body.assessment;
    assert.equal(asg.questions.length, 3);
    assert.equal(asg.attemptLimit, 2);
    assert.equal(asg.durationMinutes, 20);
    const totalAllocated = asg.questions.reduce((s, q) => s + q.marks, 0);
    assert.equal(totalAllocated, 100, 'Question marks must sum exactly to totalMarks (100)');
    assert.ok(asg.questions.every(q => Array.isArray(q.options) && q.options.length === 4 && Array.isArray(q.hints) && q.hints.length === 4));

    // Idempotent retry returns SAME assessmentId without creating duplicate
    const retryPub = await handleApiRequest('/api/assessments/create', 'POST', pubPayload);
    assert.equal(retryPub.status, 200);
    assert.equal(retryPub.body.assessmentId, firstPub.body.assessmentId, 'Idempotent retry must reuse existing assessment');

    // Publish status endpoint reflects completed job
    const jobRes = await handleApiRequest('/api/assessments/publish-status', 'GET', {}, { 'x-request-id': reqId });
    assert.equal(jobRes.status, 200);
    assert.equal(jobRes.body.status, 'published');
    assert.equal(jobRes.body.assessmentId, firstPub.body.assessmentId);

    // 4. Class & section authorization enforcement on published assessment
    const startSecA = await handleApiRequest('/api/assessments/start', 'POST', {
      assessmentId: asg.id,
      studentUser: { username: 'stu_a', regNo: '26ECEA01', year: 'III', section: 'A', department: 'ECE' }
    });
    assert.equal(startSecA.status, 200, 'Authorized Section A student must start published assessment');

    const startSecB = await handleApiRequest('/api/assessments/start', 'POST', {
      assessmentId: asg.id,
      studentUser: { username: 'stu_b', regNo: '26ECEB01', year: 'III', section: 'B', department: 'ECE' }
    });
    assert.equal(startSecB.status, 403, 'Unauthorized Section B student MUST be blocked');

    // 5. Database failure rollback: failed save must NOT leave status: published in memory
    assessmentManager.saveAssessments = () => {
      throw new Error('DISK_WRITE_ERROR_SIMULATED');
    };
    const rollbackRes = await handleApiRequest('/api/assessments/create', 'POST', {
      clientRequestId: `pub_fail_${Date.now()}`,
      title: 'Rollback Check Exam',
      subject: 'VLSI',
      topic: 'CMOS Inverter',
      questionCount: 2,
      useOllama: false,
      facultyUser: { username: 'fac_pub_1', name: 'Prof Pub', department: 'ECE' }
    });
    assert.equal(rollbackRes.status, 400);
    assert.equal(rollbackRes.body.success, false);
    assert.equal(rollbackRes.body.status, 'failed');
    assert.equal(
      Object.values(assessmentManager.assessments).some(a => a.title === 'Rollback Check Exam'),
      false,
      'Failed DB persistence must roll back memory record cleanly'
    );

    console.log('ALL Staff Viva Assessment Architect Publish Integrity Tests PASSED!');
  } finally {
    assessmentManager.saveAssessments = origSave;
    sessionService.destroySession?.(stuSession.sessionId);
    createdIds.forEach(id => { delete assessmentManager.assessments[id]; });
    origSave();
  }
}

runPublishIntegrityTests().catch(err => {
  console.error('PUBLISH INTEGRITY TEST FAILURE:', err);
  process.exit(1);
});
