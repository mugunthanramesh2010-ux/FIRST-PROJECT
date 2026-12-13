// server/src/ai/generationTrace.js
// Internal Observability & Provenance Generation Trace Logger (Hidden from Students).
// 100% OFFLINE, ZERO CLOUD.

import fs from 'fs';
import path from 'path';

const TRACES_DIR = path.resolve(process.cwd(), 'Viva_Records', 'Traces');
const TRACE_FILE = path.join(TRACES_DIR, 'generation_traces.jsonl');

export const KNOWLEDGE_STATES = {
  PREVIOUSLY_VERIFIED_LOCAL: 'previously_verified_local',
  UPLOADED_DOCUMENT: 'uploaded_document',
  LOCAL_MODEL_INFERRED: 'local_model_inferred',
  LOCALLY_VERIFIED: 'locally_verified',
  INSUFFICIENT_KNOWLEDGE: 'insufficient_knowledge'
};

export function resolveKnowledgeState({ sourceType = '', hasUploadedDoc = false, hasVerifiedKb = false, isValid = true } = {}) {
  if (!isValid) return KNOWLEDGE_STATES.INSUFFICIENT_KNOWLEDGE;
  if (hasUploadedDoc || sourceType === 'verified_document' || sourceType === 'reference_grounded') {
    return KNOWLEDGE_STATES.UPLOADED_DOCUMENT;
  }
  if (sourceType === 'registered_academic_curriculum' || sourceType === 'curriculum_registry' || sourceType === 'offline_ontology') {
    return KNOWLEDGE_STATES.LOCALLY_VERIFIED;
  }
  if (hasVerifiedKb || sourceType === 'persisted_knowledge_base') {
    return KNOWLEDGE_STATES.PREVIOUSLY_VERIFIED_LOCAL;
  }
  return KNOWLEDGE_STATES.LOCAL_MODEL_INFERRED;
}

export function provenanceDescription(knowledgeState) {
  switch (knowledgeState) {
    case KNOWLEDGE_STATES.UPLOADED_DOCUMENT:
      return 'Extracted and grounded from staff-uploaded academic reference document.';
    case KNOWLEDGE_STATES.PREVIOUSLY_VERIFIED_LOCAL:
      return 'Retrieved from previously verified persistent local knowledge repository.';
    case KNOWLEDGE_STATES.LOCALLY_VERIFIED:
      return 'Verified against local curriculum ontology and deterministic validation gates.';
    case KNOWLEDGE_STATES.LOCAL_MODEL_INFERRED:
      return 'Generated from local Edge AI model knowledge (not externally verified; upload reference material for strict provenance).';
    default:
      return 'Insufficient reliable local evidence to assert verified coverage.';
  }
}

export class GenerationTraceLogger {
  ensureDir() {
    try {
      if (!fs.existsSync(TRACES_DIR)) {
        fs.mkdirSync(TRACES_DIR, { recursive: true });
      }
    } catch (e) {}
  }

  record(traceEntry = {}) {
    this.ensureDir();
    const record = {
      requestId: traceEntry.requestId || `trace_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      subject: traceEntry.subject || '',
      topic: traceEntry.topic || '',
      knowledgeState: traceEntry.knowledgeState || KNOWLEDGE_STATES.INSUFFICIENT_KNOWLEDGE,
      retrievedDocumentIds: traceEntry.retrievedDocumentIds || [],
      retrievedSections: traceEntry.retrievedSections || [],
      conceptIds: traceEntry.conceptIds || [],
      learningObjectives: traceEntry.learningObjectives || [],
      questionFormats: traceEntry.questionFormats || [],
      model: traceEntry.model || 'llama3.2:latest',
      durationMs: traceEntry.durationMs || 0,
      rejectedCount: traceEntry.rejectedCount || 0,
      acceptedCount: traceEntry.acceptedCount || 0,
      failureReason: traceEntry.failureReason || null,
      acceptedQuestionIds: traceEntry.acceptedQuestionIds || []
    };

    try {
      fs.appendFileSync(TRACE_FILE, `${JSON.stringify(record)}\n`, 'utf-8');
    } catch (e) {}

    return record;
  }
}

export const generationTrace = new GenerationTraceLogger();
