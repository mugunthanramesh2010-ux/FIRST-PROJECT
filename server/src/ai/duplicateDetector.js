// server/src/ai/duplicateDetector.js
// Deterministic 5-Level Question Identity, Fingerprinting & Anti-Repetition Engine.
// Level A: Exact Duplicate (Normalized SHA-256)
// Level B: Near Duplicate (Word-reorder, synonym canonicalization, numeric masking, topic-swap stripping)
// Level C: Semantic Duplicate (Local cosine similarity over canonical tokens + character trigrams + concept/task)
// Level D: Template Duplicate (Structural skeleton hash detection)
// Level E: Assessment History + Shuffled Option / Diagram / Hint / Learning-Objective Overlap
// 100% OFFLINE, ZERO AI MODEL REQUIRED.

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const FINGERPRINTS_DIR = path.resolve(process.cwd(), 'Viva_Records', 'Learning_Memory');
const FINGERPRINTS_FILE = path.join(FINGERPRINTS_DIR, 'question_fingerprints.json');

const SYNONYM_MAP = {
  calculate: 'compute',
  determine: 'compute',
  identify: 'compute',
  select: 'compute',
  obtain: 'compute',
  find: 'compute',
  evaluate: 'compute',
  derive: 'compute',
  predict: 'compute',
  explain: 'describe',
  articulate: 'describe',
  clarify: 'describe',
  state: 'describe',
  increase: 'raise',
  elevate: 'raise',
  boost: 'raise',
  decrease: 'lower',
  reduce: 'lower',
  diminish: 'lower',
  attenuate: 'lower',
  mechanism: 'principle',
  process: 'principle',
  behavior: 'principle',
  phenomenon: 'principle',
  velocity: 'speed',
  voltage: 'potential',
  rate: 'frequency',
  primary: 'main',
  principal: 'main',
  fundamental: 'main',
  core: 'main',
  prevent: 'avoid',
  mitigate: 'avoid',
  eliminate: 'avoid',
  suppress: 'avoid',
  bits: 'bit',
  binary: 'bit',
  corresponding: 'match',
  associated: 'match',
  represented: 'encode',
  encoded: 'encode'
};

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'in', 'on', 'at', 'of', 'for', 'to', 'from', 'by', 'with', 'as', 'into',
  'that', 'which', 'who', 'what', 'when', 'where', 'why', 'how', 'does', 'do',
  'did', 'can', 'could', 'would', 'should', 'under', 'during', 'between', 'through',
  'state', 'value', 'given'
]);

export class DuplicateDetector {
  constructor() {
    this._ensureDir();
  }

  _ensureDir() {
    try {
      if (!fs.existsSync(FINGERPRINTS_DIR)) {
        fs.mkdirSync(FINGERPRINTS_DIR, { recursive: true });
      }
      if (!fs.existsSync(FINGERPRINTS_FILE)) {
        fs.writeFileSync(FINGERPRINTS_FILE, JSON.stringify([], null, 2), 'utf-8');
      }
    } catch (e) {}
  }

  _sha256(str) {
    return crypto.createHash('sha256').update(String(str || ''), 'utf-8').digest('hex').slice(0, 20);
  }

  normalizeExact(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Canonicalize wording: mask numbers, remove topic/subject substitutions, map synonyms
   */
  buildNearCanonical(text, subject = '', topic = '', concept = '') {
    let norm = String(text || '').toLowerCase();

    // Strip topic/subject/concept literal words so changing ONLY topic name is detected as near/template dup
    const maskList = [subject, topic, concept]
      .filter(Boolean)
      .flatMap(s => [s, ...String(s).split(/\s+/).filter(w => w.length >= 4)])
      .sort((a, b) => b.length - a.length);

    maskList.forEach(phrase => {
      const cleanP = String(phrase).toLowerCase().trim();
      if (cleanP.length >= 4) {
        const escaped = cleanP.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        norm = norm.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), '#TOPIC');
      }
    });

    // Mask numbers + units
    norm = norm.replace(/\b\d+(?:\.\d+)?\b/g, '#NUM');
    norm = norm.replace(/[^a-z0-9#\s]/g, ' ').replace(/\s+/g, ' ').trim();

    const tokens = norm.split(' ').filter(Boolean).map(tok => SYNONYM_MAP[tok] || tok);
    return tokens.join(' ');
  }

  /**
   * Structural skeleton for Level D template detection
   */
  buildTemplateSkeleton(text, subject = '', topic = '', concept = '') {
    const near = this.buildNearCanonical(text, subject, topic, concept);
    const words = near.split(' ').filter(Boolean);
    const skeletonWords = words.map(w => {
      if (w === '#TOPIC' || w === '#NUM' || STOP_WORDS.has(w) || Object.values(SYNONYM_MAP).includes(w)) {
        return w;
      }
      return w.length >= 5 ? '#NOUN' : w;
    });
    return skeletonWords.join(' ');
  }

  /**
   * Deterministic character-trigram + token vector cosine similarity
   */
  computeSemanticSimilarity(textA, textB, context = {}) {
    const canonA = this.buildNearCanonical(textA, context.subject, context.topic, context.concept)
      .replace(/#TOPIC|#NUM/g, '')
      .trim();
    const canonB = this.buildNearCanonical(textB, context.subject, context.topic, context.concept)
      .replace(/#TOPIC|#NUM/g, '')
      .trim();

    const buildVec = (str) => {
      const vec = new Map();
      const words = str.split(/\s+/).filter(w => w.length > 2 && !STOP_WORDS.has(w));
      words.forEach(w => vec.set(`w:${w}`, (vec.get(`w:${w}`) || 0) + 2));
      const compact = str.replace(/\s+/g, '_');
      for (let i = 0; i <= compact.length - 3; i++) {
        const tri = compact.slice(i, i + 3);
        vec.set(`t:${tri}`, (vec.get(`t:${tri}`) || 0) + 0.5);
      }
      return vec;
    };

    const vecA = buildVec(canonA);
    const vecB = buildVec(canonB);
    if (vecA.size === 0 || vecB.size === 0) return 0;

    let dot = 0;
    let magA = 0;
    let magB = 0;
    for (const [k, v] of vecA.entries()) {
      magA += v * v;
      if (vecB.has(k)) dot += v * vecB.get(k);
    }
    for (const v of vecB.values()) magB += v * v;

    const denom = Math.sqrt(magA) * Math.sqrt(magB);
    return denom > 0 ? Number((dot / denom).toFixed(4)) : 0;
  }

  computeOptionFingerprint(options) {
    if (!Array.isArray(options) || options.length === 0) return null;
    const sortedNorms = options
      .map(o => this.normalizeExact(o))
      .filter(Boolean)
      .sort();
    return this._sha256(sortedNorms.join('||'));
  }

  computeDiagramFingerprint(svg) {
    if (!svg || typeof svg !== 'string') return null;
    const normalizedSvg = svg.replace(/\s+/g, ' ').replace(/id="[^"]*"/g, '').trim();
    return this._sha256(normalizedSvg);
  }

  /**
   * Level G structural SVG signature ignoring <text> labels so relabeled diagrams are detected
   */
  computeDiagramStructureFingerprint(svg) {
    if (!svg || typeof svg !== 'string') return null;
    const stripped = svg
      .replace(/<text\b[^>]*>.*?<\/text>/gi, '<text/>')
      .replace(/id="[^"]*"/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    return this._sha256(stripped);
  }

  /**
   * Extract meaningful semantic task words (stripping filler glue words like "match"/"encode"/"bit")
   */
  _extractTaskCoreTokens(nearCanonical) {
    const glue = new Set([...STOP_WORDS, 'match', 'encode', '#topic', '#num']);
    return String(nearCanonical || '')
      .split(/\s+/)
      .map(t => t.trim())
      .filter(t => t.length >= 2 && !glue.has(t));
  }

  computeHintFingerprint(hints) {
    if (!Array.isArray(hints) || hints.length === 0) return null;
    return this._sha256(hints.map(h => this.normalizeExact(h)).sort().join('||'));
  }

  /**
   * Build complete fingerprint record for persistence & inspection
   */
  buildQuestionFingerprint(question, context = {}) {
    const qText = String(question.questionText || question.text || '');
    const subject = question.subject || context.subject || context.subjectName || '';
    const topic = question.topic || context.topic || '';
    const concept = question.concept || question.conceptId || context.concept || '';

    const exactNorm = this.normalizeExact(qText);
    const nearCanon = this.buildNearCanonical(qText, subject, topic, concept);
    const skeleton = this.buildTemplateSkeleton(qText, subject, topic, concept);

    const numericalParams = (qText.match(/\b\d+(?:\.\d+)?\b/g) || []).slice(0, 10);

    const subtopic = question.subtopic || context.subtopic || topic;
    return {
      questionId: question.id || `q_fp_${Date.now()}`,
      subjectId: question.subjectId || context.subjectId || subject.toLowerCase().replace(/[^a-z0-9]/g, '_'),
      topicId: question.topicId || context.topicId || topic.toLowerCase().replace(/[^a-z0-9]/g, '_'),
      subtopicId: question.subtopicId || context.subtopicId || String(subtopic).toLowerCase().replace(/[^a-z0-9]/g, '_'),
      conceptId: concept,
      learningObjective: question.learningObjective || context.learningObjective || '',
      questionText: qText,
      questionType: question.type || 'mcq',
      cognitiveLevel: question.bloomLevel || 'Understanding',
      difficulty: question.difficulty || 'Intermediate',
      requiredKnowledge: question.expectedKeywords || [],
      reasoningTask: question.reasoningTask || question.format || 'Theory',
      numericalParams,
      isNumericalTask: Boolean(question.format === 'Numerical' || question.numericalDetails || (numericalParams.length >= 2 && /\b(calculate|compute|determine|find|what is)\b/i.test(qText))),
      exactHash: this._sha256(exactNorm),
      nearCanonical: nearCanon,
      nearHash: this._sha256(nearCanon.split(' ').sort().join(' ')),
      coreTaskHash: this._sha256(this._extractTaskCoreTokens(nearCanon).sort().join(' ') + '|' + numericalParams.join(',')),
      templateSkeleton: skeleton,
      templateHash: this._sha256(skeleton),
      optionFingerprint: this.computeOptionFingerprint(question.options),
      diagramIdentity: question.diagramCaption || (question.diagramSvg ? 'svg_diagram' : null),
      diagramFingerprint: this.computeDiagramFingerprint(question.diagramSvg),
      diagramStructureHash: this.computeDiagramStructureFingerprint(question.diagramSvg),
      hintFingerprint: this.computeHintFingerprint(question.hints),
      semanticFingerprint: question.semanticFingerprint || this._sha256(`${subject}::${topic}::${concept}::${nearCanon}`),
      sourceDocumentReferences: question.sourceReference ? [question.sourceReference] : (question.referenceEvidence || []),
      studentUsageHistory: context.studentId ? [context.studentId] : [],
      createdAt: new Date().toISOString(),
      useCount: 1,
      lastUsedAt: new Date().toISOString()
    };
  }

  /**
   * Check a candidate question against existing history (Levels A through E)
   */
  checkDuplicate(candidate, history = [], options = {}) {
    const ctx = {
      subject: options.subject || candidate.subject || '',
      topic: options.topic || candidate.topic || '',
      concept: options.concept || candidate.concept || ''
    };

    const candFp = this.buildQuestionFingerprint(candidate, ctx);
    const prevList = Array.isArray(history) ? history : [];

    for (const prev of prevList) {
      const prevText = String(prev.questionText || prev.text || '');
      if (!prevText.trim()) continue;
      const prevFp = prev.exactHash ? prev : this.buildQuestionFingerprint(prev, ctx);

      // Level A: Exact Duplicate
      if (candFp.exactHash === prevFp.exactHash) {
        return {
          isDuplicate: true,
          level: 'LEVEL_A_EXACT',
          matchedQuestionId: prevFp.questionId,
          reason: 'Level A (Exact Duplicate): Question is a duplicate of a previously asked question (identical normalized text).'
        };
      }

      // Level B: Near / Wording Duplicate (word reordering, synonym substitution, numeric relabeling, topic swap, paraphrased identical task)
      const candBagWords = new Set(this._extractTaskCoreTokens(candFp.nearCanonical));
      const prevBagWords = new Set(this._extractTaskCoreTokens(prevFp.nearCanonical));
      const intersection = [...candBagWords].filter(w => prevBagWords.has(w)).length;
      const union = new Set([...candBagWords, ...prevBagWords]).size;
      const nearJaccard = union > 0 ? intersection / union : 0;

      const sameNumTokens = JSON.stringify(candFp.numericalParams) === JSON.stringify(prevFp.numericalParams);
      if (candFp.nearHash === prevFp.nearHash || (candFp.coreTaskHash && prevFp.coreTaskHash && candFp.coreTaskHash === prevFp.coreTaskHash) || nearJaccard >= 0.78 || (nearJaccard >= 0.7 && candFp.numericalParams.length > 0 && sameNumTokens)) {
        return {
          isDuplicate: true,
          level: 'LEVEL_B_NEAR',
          similarity: Number(nearJaccard.toFixed(3)),
          matchedQuestionId: prevFp.questionId,
          reason: `Level B (Near Duplicate): Question is a duplicate of a previously asked question (reordered wording, synonym substitution, numeric relabeling, or topic swap; overlap ${(nearJaccard * 100).toFixed(0)}%).`
        };
      }

      // Level F: Numerical Repetition (same calculation structure/template with only superficial number changes)
      if (
        candFp.isNumericalTask &&
        prevFp.isNumericalTask &&
        candFp.templateHash === prevFp.templateHash &&
        !options.allowNumericDrill
      ) {
        return {
          isDuplicate: true,
          level: 'LEVEL_F_NUMERICAL',
          matchedQuestionId: prevFp.questionId,
          reason: 'Level F (Numerical Repetition): Question repeats the same calculation structure with only superficial number changes.'
        };
      }

      // Level C: Semantic Duplicate
      const semSim = this.computeSemanticSimilarity(candFp.questionText, prevFp.questionText, ctx);
      const sameSubjectTopic =
        String(candFp.subjectId || '').toLowerCase() === String(prevFp.subjectId || '').toLowerCase() &&
        String(candFp.topicId || '').toLowerCase() === String(prevFp.topicId || '').toLowerCase();
      if (semSim >= 0.80 || (sameSubjectTopic && semSim >= 0.68 && candFp.conceptId && candFp.conceptId === prevFp.conceptId && !options.allowIntentionalRevision)) {
        return {
          isDuplicate: true,
          level: 'LEVEL_C_SEMANTIC',
          similarity: semSim,
          matchedQuestionId: prevFp.questionId,
          reason: `Level C (Semantic Duplicate): Question is a duplicate of a previously asked question (cosine similarity ${(semSim * 100).toFixed(0)}%).`
        };
      }

      // Level D: Template Duplicate (same structural phrasing skeleton across different topics/nouns)
      const skelTokens = candFp.templateSkeleton.split(' ').filter(Boolean);
      if (skelTokens.length >= 6 && candFp.templateHash === prevFp.templateHash) {
        return {
          isDuplicate: true,
          level: 'LEVEL_D_TEMPLATE',
          matchedQuestionId: prevFp.questionId,
          reason: 'Level D (Template Duplicate): Identical sentence skeleton with only nouns or topic names substituted.'
        };
      }

      // Level E / G: Shuffled MCQ Options / Repeated or Relabeled Diagram / Repeated Hints / Repeated Concept+Task
      if (candFp.optionFingerprint && prevFp.optionFingerprint && candFp.optionFingerprint === prevFp.optionFingerprint) {
        return {
          isDuplicate: true,
          level: 'LEVEL_E_REUSED_OPTIONS',
          matchedQuestionId: prevFp.questionId,
          reason: 'Level E (Reused Options): MCQ reuses identical option set with reordered positions.'
        };
      }

      if (!options.allowSharedDiagram && candFp.diagramFingerprint && prevFp.diagramFingerprint && candFp.diagramFingerprint === prevFp.diagramFingerprint) {
        return {
          isDuplicate: true,
          level: 'LEVEL_E_REPEATED_DIAGRAM',
          matchedQuestionId: prevFp.questionId,
          reason: 'Level E (Repeated Diagram): Reuses an identical SVG diagram already displayed in this session.'
        };
      }

      if (!options.allowSharedDiagram && candFp.diagramStructureHash && prevFp.diagramStructureHash && candFp.diagramStructureHash === prevFp.diagramStructureHash) {
        return {
          isDuplicate: true,
          level: 'LEVEL_G_DIAGRAM',
          matchedQuestionId: prevFp.questionId,
          reason: 'Level G (Diagram Repetition): Reuses the same SVG diagram structure with relabeled text already displayed in this session.'
        };
      }

      if (candFp.hintFingerprint && prevFp.hintFingerprint && candFp.hintFingerprint === prevFp.hintFingerprint) {
        return {
          isDuplicate: true,
          level: 'LEVEL_E_REPEATED_HINTS',
          matchedQuestionId: prevFp.questionId,
          reason: 'Level E (Repeated Hints): Reuses identical progressive hint sequence from an earlier question.'
        };
      }

      if (
        options.enforceUniqueObjectives &&
        candFp.learningObjective &&
        prevFp.learningObjective &&
        this.normalizeExact(candFp.learningObjective) === this.normalizeExact(prevFp.learningObjective) &&
        !options.allowIntentionalRevision
      ) {
        return {
          isDuplicate: true,
          level: 'LEVEL_E_REPEATED_OBJECTIVE',
          matchedQuestionId: prevFp.questionId,
          reason: 'Level E (Repeated Learning Objective): Repeats identical learning objective within the same assessment without remediation reason.'
        };
      }
    }

    return {
      isDuplicate: false,
      fingerprint: candFp
    };
  }

  /**
   * Persist question fingerprint to persistent store
   */
  recordFingerprint(question, context = {}) {
    this._ensureDir();
    const fp = this.buildQuestionFingerprint(question, context);
    try {
      const store = JSON.parse(fs.readFileSync(FINGERPRINTS_FILE, 'utf-8') || '[]');
      const idx = store.findIndex(item => item.exactHash === fp.exactHash);
      if (idx !== -1) {
        store[idx].useCount = (store[idx].useCount || 1) + 1;
        store[idx].lastUsedAt = new Date().toISOString();
      } else {
        store.push(fp);
      }
      fs.writeFileSync(FINGERPRINTS_FILE, JSON.stringify(store.slice(-1000), null, 2), 'utf-8');
    } catch (e) {}
    return fp;
  }

  getStoredFingerprints(subject = '', topic = '') {
    this._ensureDir();
    try {
      const store = JSON.parse(fs.readFileSync(FINGERPRINTS_FILE, 'utf-8') || '[]');
      if (!subject && !topic) return store;
      const sSlug = subject ? subject.toLowerCase().replace(/[^a-z0-9]/g, '_') : '';
      const tSlug = topic ? topic.toLowerCase().replace(/[^a-z0-9]/g, '_') : '';
      return store.filter(fp =>
        (!sSlug || fp.subjectId === sSlug) &&
        (!tSlug || fp.topicId === tSlug)
      );
    } catch (e) {
      return [];
    }
  }
}

export const duplicateDetector = new DuplicateDetector();
