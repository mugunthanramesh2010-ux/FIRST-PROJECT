// server/src/ai/dynamicKnowledgeBase.js
// Universal, Dynamically Expandable Academic Knowledge Acquisition & Persistence Engine.
// Supports ANY registered or newly entered subject, topic, subtopic, and concept without code edits.
// Builds 12-dimension topic knowledge structures from uploaded documents, local KB, curriculum registry,
// and validated local Ollama reasoning — with strict cross-subject quarantine & honest gap reporting.
// 100% OFFLINE, ZERO CLOUD.

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { ACADEMIC_REGISTRY, normalizeString } from '../../../src/services/academicAssessmentEngine.js';
import { referenceRetriever } from './referenceRetriever.js';
import { modelRegistry, TASK_ROLES, SINGLE_ACTIVE_MODEL } from './modelRegistry.js';

const KB_BASE_DIR = path.resolve(process.cwd(), 'Viva_Records', 'KnowledgeBase');
const OLLAMA_BASE_URL = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';

const STOP_WORDS = new Set([
  'that', 'this', 'with', 'from', 'when', 'where', 'which', 'while', 'into', 'about',
  'their', 'these', 'those', 'must', 'have', 'been', 'will', 'would', 'could', 'should',
  'over', 'under', 'during', 'between', 'through', 'because', 'system', 'process',
  'method', 'study', 'concept', 'topic', 'subject', 'mechanism', 'operation', 'principle'
]);

export class DynamicKnowledgeBase {
  constructor() {
    this._ensureDir();
  }

  _ensureDir() {
    try {
      if (!fs.existsSync(KB_BASE_DIR)) {
        fs.mkdirSync(KB_BASE_DIR, { recursive: true });
      }
    } catch (e) {
      console.warn('DynamicKnowledgeBase dir init warning:', e.message);
    }
  }

  _subjectSlug(subjectName) {
    return String(subjectName || 'general_discipline')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'general_discipline';
  }

  _topicKey(topicName) {
    return String(topicName || 'core_topic')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'core_topic';
  }

  /**
   * Select an appropriate domain knowledge schema without forcing every discipline into Engineering-only slots
   */
  classifyDomainSchema(subjectName = '', topicName = '') {
    const q = `${subjectName} ${topicName}`.toLowerCase();
    if (/vlsi|cmos|fpga|verilog|hdl|lut|clb|mosfet|transistor|semiconductor|circuit|op-amp|electronics/.test(q)) {
      return {
        domainSchemaType: 'electronics_vlsi_fpga',
        academicDomain: 'Electronics, VLSI & Hardware Systems',
        focusDimensions: ['circuits', 'devices', 'characteristics', 'equations', 'waveforms', 'timing', 'design_constraints']
      };
    }
    if (/communicat|qpsk|gmsk|modulation|pcm|antenna|signal|telecom|rf|wireless|shannon/.test(q)) {
      return {
        domainSchemaType: 'communication_systems',
        academicDomain: 'Communication & Signal Engineering',
        focusDimensions: ['modulation', 'coding', 'signals', 'noise', 'channel_characteristics', 'constellations']
      };
    }
    if (/biotech|bioreactor|oxygen transfer|steriliz|ferment|enzyme|biolog|neurophys|genetic|microbi/.test(q)) {
      return {
        domainSchemaType: 'biotech_life_sciences',
        academicDomain: 'Biotechnology & Biological Sciences',
        focusDimensions: ['biological_processes', 'reactions', 'mass_transfer', 'process_parameters', 'kinetics']
      };
    }
    if (/math|eigen|matrix|calculus|differential|algebra|theorem|proof|probability|statistics/.test(q)) {
      return {
        domainSchemaType: 'mathematics_formal',
        academicDomain: 'Mathematics & Formal Reasoning',
        focusDimensions: ['definitions', 'theorems', 'proofs', 'operations', 'derivations']
      };
    }
    if (/computer|algorithm|data structure|database|sql|operating system|compiler|network|software|ai|machine learning|mlops/.test(q)) {
      return {
        domainSchemaType: 'computer_science_algorithms',
        academicDomain: 'Computer Science & Computing',
        focusDimensions: ['algorithms', 'data_structures', 'programming', 'complexity_bounds', 'architecture']
      };
    }
    if (/management|economics|finance|marketing|commerce|strategy|accounting|supply chain/.test(q)) {
      return {
        domainSchemaType: 'management_economics',
        academicDomain: 'Management, Finance & Economics',
        focusDimensions: ['frameworks', 'models', 'decision_making', 'case_studies', 'valuation']
      };
    }
    if (/humanities|history|law|constitutional|philosophy|literature|ethics|jurisprudence|sociology|art/.test(q)) {
      return {
        domainSchemaType: 'humanities_law',
        academicDomain: 'Humanities, Law & Social Sciences',
        focusDimensions: ['historical_context', 'primary_evidence', 'interpretation', 'argumentation', 'precedents']
      };
    }
    if (/physics|quantum|mechanics|thermodynamic|optics|superconduct|hydrolog|mechanical|civil|chemical|aerospace/.test(q)) {
      return {
        domainSchemaType: 'physical_engineering_sciences',
        academicDomain: 'Physics & Applied Engineering',
        focusDimensions: ['physical_laws', 'variables_and_units', 'assumptions', 'governing_equations', 'failure_modes']
      };
    }
    return {
      domainSchemaType: 'general_academic',
      academicDomain: subjectName || 'Academic Discipline',
      focusDimensions: ['definitions', 'mechanisms', 'relationships', 'applications', 'limitations']
    };
  }

  _getSubjectFile(subjectName) {
    this._ensureDir();
    return path.join(KB_BASE_DIR, `${this._subjectSlug(subjectName)}.json`);
  }

  _readSubjectStore(subjectName) {
    const filePath = this._getSubjectFile(subjectName);
    if (fs.existsSync(filePath)) {
      try {
        return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  _writeSubjectStore(subjectName, store) {
    this._ensureDir();
    const filePath = this._getSubjectFile(subjectName);
    fs.writeFileSync(filePath, JSON.stringify(store, null, 2), 'utf-8');
    return filePath;
  }

  /**
   * Detect clear cross-subject contamination between declared subject/topic and evidence text
   */
  checkCrossSubjectMismatch(subjectName = '', topicName = '', text = '', options = {}) {
    if (options.interdisciplinary) {
      return { contaminated: false };
    }
    const targetLower = `${subjectName} ${topicName}`.toLowerCase();
    const contentLower = String(text || '').toLowerCase();
    if (!contentLower.trim()) return { contaminated: false };

    const domains = [
      {
        name: 'Biotechnology / Bioprocess',
        subjectPattern: /biotech|bioprocess|ferment|microbi|biolog|bioengineer/i,
        signatureTerms: ['bioreactor', 'oxygen transfer', 'kla', 'sparged', 'aerobic culture broth', 'thermal death kinetics', 'd-value']
      },
      {
        name: 'Communication Engineering',
        subjectPattern: /communicat|telecom|rf|modulation|qpsk|gmsk|wireless|antenna|signal/i,
        signatureTerms: ['qpsk', 'constellation diagram', 'carrier modulation', 'gmsk', 'gaussian pulse shaping', 'shannon channel capacity', 'nyquist sampling']
      },
      {
        name: 'Electrical Machines & Drives',
        subjectPattern: /electrical|motor|drive|induction|power electronics|inverter/i,
        signatureTerms: ['squirrel-cage induction motor', 'constant v/f', 'regenerative braking', 'slip speed', 'stator flux']
      },
      {
        name: 'Computer Science / Databases',
        subjectPattern: /computer|database|sql|software|operating system|algorithm|data structure|networking/i,
        signatureTerms: ['boyce-codd normal form', 'bcnf', 'functional dependency', 'demand paging', 'page table', 'tcp congestion window']
      }
    ];

    for (const dom of domains) {
      if (!dom.subjectPattern.test(targetLower)) {
        const hits = dom.signatureTerms.filter(term => contentLower.includes(term));
        if (hits.length >= 2 || (hits.length === 1 && contentLower.length < 400 && dom.signatureTerms.some(t => t.length >= 8 && contentLower.includes(t)))) {
          return {
            contaminated: true,
            foreignDomain: dom.name,
            matchedForeignTerms: hits,
            reason: `Content matches unrelated discipline "${dom.name}" (${hits.join(', ')}) for "${subjectName} -> ${topicName}".`
          };
        }
      }
    }

    return { contaminated: false };
  }

  /**
   * Register a subject & topic metadata shell cleanly (no hardcoded subject restrictions)
   */
  registerTopic(subjectName, topicName, metadata = {}) {
    const cleanSubj = String(subjectName || '').trim();
    const cleanTop = String(topicName || '').trim();
    if (!cleanSubj || !cleanTop) {
      throw new Error('Subject name and topic name are required to register dynamic knowledge.');
    }

    const existingStore = this._readSubjectStore(cleanSubj) || {
      subjectId: metadata.subjectId || this._subjectSlug(cleanSubj).toUpperCase(),
      subject: cleanSubj,
      academicDomain: metadata.academicDomain || cleanSubj,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      topics: {}
    };

    const tKey = this._topicKey(cleanTop);
    const nowIso = new Date().toISOString();
    const existingTopic = existingStore.topics[tKey];

    if (!existingTopic) {
      existingStore.topics[tKey] = {
        topicId: metadata.topicId || tKey,
        topic: cleanTop,
        subject: cleanSubj,
        interdisciplinary: Boolean(metadata.interdisciplinary),
        evidenceStatus: 'registered_pending_knowledge',
        knowledgeDimensions: null,
        concepts: [],
        learningObjectives: [],
        sourceDocuments: [],
        createdAt: nowIso,
        updatedAt: nowIso
      };
      existingStore.updatedAt = nowIso;
      this._writeSubjectStore(cleanSubj, existingStore);
    }

    return existingStore.topics[tKey];
  }

  /**
   * Retrieve persisted knowledge entry for (subject, topic)
   */
  getTopicKnowledge(subjectName, topicName) {
    const cleanSubj = String(subjectName || '').trim();
    const cleanTop = String(topicName || '').trim();
    if (!cleanSubj || !cleanTop) return null;

    const store = this._readSubjectStore(cleanSubj);
    if (!store || !store.topics) return null;

    const tKey = this._topicKey(cleanTop);
    if (store.topics[tKey]) return store.topics[tKey];

    const normTop = cleanTop.toLowerCase();
    for (const tObj of Object.values(store.topics)) {
      if (tObj.topic.toLowerCase() === normTop) return tObj;
    }
    return null;
  }

  /**
   * Build the 12-dimension academic topic profile from approved text chunks/passages
   */
  buildTopicKnowledgeProfile(subjectName, topicName, chunks = [], metadata = {}) {
    const cleanSubj = String(subjectName || '').trim();
    const cleanTop = String(topicName || '').trim();
    const cleanChunks = (Array.isArray(chunks) ? chunks : []).filter(c => {
      const txt = String(c?.text || '');
      const low = txt.toLowerCase();
      return (
        txt.trim().length > 20 &&
        !low.includes('[content_types]') &&
        !low.includes('schemas.openxmlformats.org') &&
        !txt.includes('\x00')
      );
    });

    if (cleanChunks.length === 0) {
      return null;
    }

    // Cross-subject contamination check across aggregate text
    const combinedText = cleanChunks.map(c => c.text).join('\n');
    const contamination = this.checkCrossSubjectMismatch(cleanSubj, cleanTop, combinedText, metadata);
    if (contamination.contaminated) {
      return {
        contaminated: true,
        ...contamination
      };
    }

    const sentences = [];
    const equations = [];
    const subtopicsSet = new Set();
    const applications = [];
    const termFreqs = {};

    cleanChunks.forEach(chk => {
      if (chk.section && !/^Section \d+$/i.test(chk.section) && !/^Page \d+$/i.test(chk.section)) {
        subtopicsSet.add(chk.section.trim());
      }
      const rawTxt = String(chk.text || '').replace(/\[[^\]]+\]/g, ' ').replace(/\s+/g, ' ').trim();
      const sents = rawTxt.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(s => s.length > 20);
      sents.forEach(s => {
        sentences.push({ text: s, chunk: chk });
        if (/(=|<=|>=|\\frac|\\sum|\bproportional\b|\binversely\b|\bequation\b|\bratio\b)/i.test(s) && s.length < 220) {
          equations.push(s);
        }
        if (/\b(used for|applied in|application|design of|enables|prevents|diagnos|mitigat)/i.test(s)) {
          applications.push(s);
        }
      });

      const tokens = rawTxt.toLowerCase().match(/\b[a-z][a-z0-9\-/]{3,}\b/g) || [];
      tokens.forEach(tok => {
        if (!STOP_WORDS.has(tok) && !/^\d+$/.test(tok)) {
          termFreqs[tok] = (termFreqs[tok] || 0) + 1;
        }
      });
    });

    const topTerms = Object.entries(termFreqs)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 14)
      .map(([t]) => t);

    // Derive core concepts dynamically from section headings + key technical sentences
    const concepts = [];
    const seenConceptNames = new Set();

    // Group or extract concepts from chunks (up to 8 distinct assessable concepts)
    for (let i = 0; i < cleanChunks.length && concepts.length < 8; i++) {
      const chk = cleanChunks[i];
      const rawTxt = String(chk.text || '').replace(/\[[^\]]+\]/g, ' ').replace(/\s+/g, ' ').trim();
      const firstSentence = rawTxt.split(/(?<=[.!?])\s+/)[0] || rawTxt.slice(0, 140);

      let conceptName = '';
      if (chk.section && !/^Section \d+$/i.test(chk.section) && !/^Page \d+$/i.test(chk.section) && chk.section.length >= 4) {
        conceptName = chk.section.trim();
      } else {
        // Derive concise noun-phrase title from sentence terms
        const capPhrases = firstSentence.match(/\b([A-Z][a-zA-Z0-9\-]+(?:\s+[A-Za-z0-9\-]+){0,3})/g) || [];
        const useful = capPhrases.find(p => p.length >= 5 && !/^(This|That|These|When|Where|While|Because|During|Under|In|The|For)\b/.test(p));
        conceptName = useful || `${cleanTop}: ${topTerms[concepts.length] || `Core Aspect ${concepts.length + 1}`}`;
      }

      const normCName = conceptName.toLowerCase();
      if (seenConceptNames.has(normCName)) {
        conceptName = `${conceptName} (${topTerms[concepts.length] || `Aspect ${concepts.length + 1}`})`;
      }
      seenConceptNames.add(conceptName.toLowerCase());

      const cId = `${this._topicKey(cleanTop)}_${this._topicKey(conceptName).slice(0, 32)}_${concepts.length + 1}`;
      const prevConceptId = concepts.length > 0 ? concepts[concepts.length - 1].id : null;

      concepts.push({
        id: cId,
        name: conceptName,
        definition: firstSentence,
        mechanisms: firstSentence,
        processes: sentences.filter(s => chk.text.includes(s.text)).map(s => s.text).slice(0, 2),
        procedures: [],
        principles: [firstSentence],
        relationships: equations.filter(eq => rawTxt.includes(eq)).slice(0, 3),
        variablesAndUnits: Array.from(new Set(rawTxt.match(/\b(?:mV|mM|kW|MHz|GHz|Hz|dB|m\/s|kg|Pa|K|V|A|Ω)\b/g) || [])),
        prerequisites: prevConceptId ? [prevConceptId] : [],
        learningObjective: `Explain, analyze, and apply ${conceptName} within ${cleanTop} based on source evidence: ${firstSentence.slice(0, 110)}`,
        equations: (chk.equations || []).concat(equations.filter(eq => rawTxt.includes(eq))).slice(0, 3),
        numericalMethods: (chk.equations?.length > 0 || /\d+\s*(mV|mM|Hz|V|A|W|kg|K|s|dB)/.test(rawTxt)) ? [`Quantify parameters using ${conceptName} relations`] : [],
        diagramDescriptions: chk.figureId ? [`Diagram reference ${chk.figureId}: ${firstSentence.slice(0, 100)}`] : [],
        applications: applications.filter(a => rawTxt.includes(a)).slice(0, 2),
        evidencePassages: [{
          sourceId: chk.sourceId || null,
          sourceFile: chk.sourceFile || 'uploaded_reference',
          documentVersion: chk.documentVersion || '1.0',
          page: chk.page || 1,
          section: chk.section || conceptName,
          text: rawTxt
        }],
        assessableSkills: [
          `Explain the operating mechanism of ${conceptName}`,
          `Evaluate parameter sensitivity and operating bounds in ${conceptName}`
        ],
        commonMisconceptions: [
          {
            id: `misc_${cId}`,
            description: `Ignoring boundary conditions or inverting the parameter coupling stated for ${conceptName}.`,
            remediation: firstSentence
          }
        ]
      });
    }

    const topicDefinition = sentences[0]?.text || `Authorized syllabus study of ${cleanTop} in ${cleanSubj}.`;
    const subtopics = subtopicsSet.size > 0
      ? Array.from(subtopicsSet)
      : concepts.map(c => c.name);
    const prerequisites = Array.isArray(metadata.prerequisites) && metadata.prerequisites.length > 0
      ? metadata.prerequisites
      : [`Foundational principles of ${cleanSubj}`, ...topTerms.slice(0, 2).map(t => `Fundamentals of ${t}`)];

    const misconceptions = concepts.flatMap(c => c.commonMisconceptions || []);
    const learningObjectives = concepts.map(c => c.learningObjective);

    const domainSchema = this.classifyDomainSchema(cleanSubj, cleanTop);
    const documentReferences = cleanChunks.map(c => ({
      sourceId: c.sourceId || null,
      sourceFile: c.sourceFile || 'uploaded_reference',
      documentVersion: c.documentVersion || '1.0',
      page: c.page || 1,
      section: c.section || cleanTop
    }));

    return {
      contaminated: false,
      academicDomain: domainSchema.academicDomain,
      domainSchemaType: domainSchema.domainSchemaType,
      focusDimensions: domainSchema.focusDimensions,
      topicId: metadata.topicId || this._topicKey(cleanTop),
      topic: cleanTop,
      subject: cleanSubj,
      subjectId: metadata.subjectId || this._subjectSlug(cleanSubj).toUpperCase(),
      units: Array.from(new Set(cleanChunks.map(c => metadata.unit || 'Unit 1'))),
      subtopics,
      microConcepts: concepts,
      interdisciplinary: Boolean(metadata.interdisciplinary),
      staffVerified: Boolean(metadata.staffVerified),
      evidenceStatus: metadata.evidenceStatus || 'verified_document',
      knowledgeVersion: crypto.createHash('sha256').update(combinedText).digest('hex').slice(0, 12),
      sourceDocuments: Array.from(new Set(cleanChunks.map(c => c.sourceFile).filter(Boolean))),
      documentReferences,
      sourceProvenance: metadata.evidenceStatus || 'verified_document',
      questionHistory: metadata.questionHistory || [],
      passages: cleanChunks.map((c, idx) => ({
        passageId: c.id || `kb_psg_${idx + 1}`,
        sourceId: c.sourceId || null,
        documentVersion: c.documentVersion || '1.0',
        sourceFile: c.sourceFile || 'reference',
        sourceDocument: c.sourceFile || 'reference',
        page: c.page || 1,
        pageNumber: c.page || 1,
        section: c.section || cleanTop,
        sectionHeading: c.section || cleanTop,
        passageType: c.passageType || 'text',
        text: c.text
      })),
      knowledgeDimensions: {
        subjectMeaning: `${cleanSubj}: ${cleanTop} curriculum domain`,
        topicDefinition,
        topicBoundaries: `Strictly scoped to ${cleanTop} within ${cleanSubj} (${topTerms.slice(0, 6).join(', ')})`,
        subtopics,
        coreConcepts: concepts.map(c => c.name),
        technicalTerminology: topTerms,
        prerequisites,
        equationsAndRelationships: Array.from(new Set(equations)).slice(0, 8),
        applications: Array.from(new Set(applications)).slice(0, 5),
        learningObjectives,
        commonMisconceptions: misconceptions.map(m => m.description),
        assessableSkills: concepts.flatMap(c => c.assessableSkills)
      },
      concepts,
      learningObjectives,
      updatedAt: new Date().toISOString()
    };
  }

  /**
   * Ingest cleaned chunks from an uploaded document into the expandable Knowledge Base
   */
  ingestDocumentKnowledge(subjectName, topicName, chunks = [], metadata = {}) {
    const cleanSubj = String(subjectName || '').trim();
    const cleanTop = String(topicName || '').trim();
    if (!cleanSubj || !cleanTop) {
      return { success: false, error: 'SUBJECT_AND_TOPIC_REQUIRED' };
    }

    const profile = this.buildTopicKnowledgeProfile(cleanSubj, cleanTop, chunks, {
      ...metadata,
      evidenceStatus: 'verified_document'
    });

    if (!profile) {
      return {
        success: false,
        error: 'INSUFFICIENT_DOCUMENT_CONTENT',
        message: 'Uploaded document contained zero readable academic passages after structural filtering.'
      };
    }

    if (profile.contaminated) {
      return {
        success: false,
        error: 'CROSS_SUBJECT_CONTAMINATION',
        message: profile.reason,
        foreignDomain: profile.foreignDomain,
        matchedForeignTerms: profile.matchedForeignTerms
      };
    }

    const store = this._readSubjectStore(cleanSubj) || {
      subjectId: profile.subjectId,
      subject: cleanSubj,
      academicDomain: cleanSubj,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      topics: {}
    };

    const tKey = this._topicKey(cleanTop);
    store.topics[tKey] = {
      ...profile,
      createdAt: store.topics[tKey]?.createdAt || new Date().toISOString()
    };
    store.updatedAt = new Date().toISOString();
    this._writeSubjectStore(cleanSubj, store);

    return {
      success: true,
      knowledge: store.topics[tKey]
    };
  }

  /**
   * Allow staff to verify, correct, or update extracted knowledge for a topic
   */
  updateTopicKnowledge(subjectName, topicName, updates = {}) {
    const cleanSubj = String(subjectName || '').trim();
    const cleanTop = String(topicName || '').trim();
    const store = this._readSubjectStore(cleanSubj);
    const tKey = this._topicKey(cleanTop);
    if (!store || !store.topics[tKey]) {
      return { success: false, error: 'TOPIC_KNOWLEDGE_NOT_FOUND' };
    }
    const existing = store.topics[tKey];
    const nextVersion = crypto.createHash('sha256')
      .update(`${existing.knowledgeVersion || '1'}:${JSON.stringify(updates)}:${Date.now()}`)
      .digest('hex')
      .slice(0, 12);

    store.topics[tKey] = {
      ...existing,
      ...updates,
      knowledgeVersion: nextVersion,
      staffVerified: updates.staffVerified !== undefined ? Boolean(updates.staffVerified) : true,
      updatedAt: new Date().toISOString()
    };
    store.updatedAt = new Date().toISOString();
    this._writeSubjectStore(cleanSubj, store);
    return { success: true, knowledge: store.topics[tKey] };
  }

  /**
   * Query SINGLE local Ollama model (llama3.2:latest) to dynamically acquire topic structure
   */
  async _acquireFromLocalOllama(subjectName, topicName, options = {}) {
    if (!modelRegistry.installedModels || modelRegistry.installedModels.length === 0) {
      await modelRegistry.discoverModels();
    }
    const installed = modelRegistry.installedModels || [];
    const modelName = modelRegistry.getModelForRole(TASK_ROLES.REASONING) || SINGLE_ACTIVE_MODEL;
    if (!modelName || installed.length === 0) {
      return null;
    }
    const domainSchema = this.classifyDomainSchema(subjectName, topicName);

    const prompt = `You are a university curriculum specialist establishing academic boundaries for:
Subject: "${subjectName}"
Academic Domain: "${domainSchema.academicDomain}" (focus areas: ${domainSchema.focusDimensions.join(', ')})
Topic: "${topicName}"

Return ONLY valid JSON describing this exact topic's verified academic scope:
{
  "topicDefinition": "Concise, rigorous definition of ${topicName}",
  "topicBoundaries": "What belongs in ${topicName} vs unrelated fields",
  "subtopics": ["Subtopic 1", "Subtopic 2", "Subtopic 3"],
  "concepts": [
    {
      "name": "Concrete concept 1",
      "definition": "Clear technical mechanism or definition",
      "learningObjective": "Specific assessable objective",
      "equations": ["Governing equation if applicable"],
      "misconception": "Common student error"
    },
    {
      "name": "Concrete concept 2",
      "definition": "Clear technical mechanism or definition",
      "learningObjective": "Specific assessable objective",
      "equations": [],
      "misconception": "Common student error"
    }
  ],
  "technicalTerminology": ["term1", "term2", "term3", "term4", "term5"],
  "prerequisites": ["Prerequisite 1", "Prerequisite 2"],
  "applications": ["Real application 1"]
}`;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs || 20000);
      const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          model: modelName,
          prompt,
          stream: false,
          format: 'json',
          options: { temperature: 0.25, num_predict: 900, num_ctx: 2048 }
        })
      });
      clearTimeout(timeoutId);
      if (!res.ok) return null;

      const raw = await res.json();
      const parsed = JSON.parse(raw.response);
      if (!parsed || !parsed.topicDefinition || !Array.isArray(parsed.concepts) || parsed.concepts.length === 0) {
        return null;
      }

      // Reject generic template hallucinations or cross-subject leaks from model
      const serialized = JSON.stringify(parsed);
      const contamination = this.checkCrossSubjectMismatch(subjectName, topicName, serialized, options);
      if (contamination.contaminated) {
        return null;
      }
      if (/Core Theoretical Foundations|Governing Invariants|secondary transient artifact/i.test(serialized)) {
        return null;
      }

      const syntheticPassages = parsed.concepts.map((c, idx) => ({
        id: `ollama_kb_${idx + 1}`,
        sourceFile: `local_model_validated:${modelName}`,
        section: c.name || topicName,
        page: idx + 1,
        passageType: 'text',
        text: `${c.definition}${c.equations?.length ? ' Key relation: ' + c.equations.join('; ') : ''}`,
        equations: c.equations || []
      }));

      const profile = this.buildTopicKnowledgeProfile(subjectName, topicName, syntheticPassages, {
        ...options,
        evidenceStatus: 'model_qualified',
        prerequisites: parsed.prerequisites
      });
      if (profile && !profile.contaminated) {
        profile.knowledgeDimensions.topicDefinition = parsed.topicDefinition;
        profile.knowledgeDimensions.topicBoundaries = parsed.topicBoundaries || profile.knowledgeDimensions.topicBoundaries;
        profile.knowledgeDimensions.applications = parsed.applications || profile.knowledgeDimensions.applications;
        profile.knowledgeDimensions.technicalTerminology = Array.from(new Set([
          ...(parsed.technicalTerminology || []),
          ...profile.knowledgeDimensions.technicalTerminology
        ])).slice(0, 14);
        profile.qualifiedModelNotice = `Acquired via validated local model reasoning (${modelName}); attach staff reference material for institutional citation.`;
        return profile;
      }
    } catch (e) {
      return null;
    }
    return null;
  }

  /**
   * Central Dynamic Knowledge Acquisition Workflow:
   * 1. Check persisted KnowledgeBase for (subject, topic)
   * 2. Check ACADEMIC_REGISTRY if exact match exists
   * 3. Retrieve authorized uploaded documents (or passed documentContext / referencePassages)
   * 4. Attempt validated local Ollama knowledge discovery (if enabled)
   * 5. Otherwise return honest INSUFFICIENT_TOPIC_KNOWLEDGE gap diagnostic requesting reference material
   */
  async acquireTopicKnowledge({
    subject,
    topic,
    subjectId = '',
    facultyId = 'FACULTY_DEFAULT',
    documentContext = '',
    referencePassages = [],
    staffSyllabus = '',
    interdisciplinary = false,
    useOllama = false,
    requireVerifiedKnowledge = true,
    timeoutMs = 20000
  } = {}) {
    const cleanSubj = String(subject || '').trim();
    const cleanTop = String(topic || '').trim();

    if (!cleanSubj || !cleanTop) {
      return {
        adequateKnowledge: false,
        error: 'MISSING_SCHEDULE_CONTEXT',
        message: 'Both subject and topic are required to establish academic knowledge.'
      };
    }

    // 1. If fresh inline documentContext or referencePassages are supplied, check & ingest immediately
    const inlineChunks = [];
    if (Array.isArray(referencePassages) && referencePassages.length > 0) {
      referencePassages.forEach((p, i) => {
        if (p && p.text) {
          inlineChunks.push({
            id: p.passageId || `psg_${i + 1}`,
            sourceFile: p.sourceFile || p.sourceDocument || 'uploaded_reference',
            documentVersion: p.documentVersion || '1.0',
            section: p.section || p.sectionHeading || cleanTop,
            page: p.page || p.pageNumber || 1,
            text: p.text,
            equations: p.equations || []
          });
        }
      });
    }
    if (documentContext && String(documentContext).trim().length > 25) {
      const cleanedParagraphs = String(documentContext)
        .replace(/\[[^\]]+\]/g, ' ')
        .split(/\n\s*\n/)
        .map(p => p.trim())
        .filter(p => p.length > 25 && !/\[content_types\]|schemas\.openxmlformats\.org/i.test(p));
      cleanedParagraphs.forEach((p, idx) => {
        const lines = p.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        let sectionHeading = `${cleanTop} Section ${idx + 1}`;
        let bodyText = p;
        const secLine = lines[0]?.match(/^(?:Section|Topic|Chapter|Module|#+)\s*[:\-]?\s*(.+)$/i);
        if (secLine && lines.length > 1) {
          sectionHeading = secLine[1].trim();
          bodyText = lines.slice(1).join(' ').trim();
        }
        inlineChunks.push({
          id: `doc_ctx_${idx + 1}`,
          sourceFile: 'staff_reference_material',
          section: sectionHeading,
          page: idx + 1,
          text: bodyText
        });
      });
    }
    if (staffSyllabus && String(staffSyllabus).trim().length > 25) {
      inlineChunks.push({
        id: 'staff_syllabus_1',
        sourceFile: 'staff_syllabus',
        section: cleanTop,
        page: 1,
        text: String(staffSyllabus).trim()
      });
    }

    if (inlineChunks.length > 0) {
      const ingestRes = this.ingestDocumentKnowledge(cleanSubj, cleanTop, inlineChunks, {
        subjectId,
        interdisciplinary
      });
      if (!ingestRes.success) {
        return {
          adequateKnowledge: false,
          error: ingestRes.error,
          message: ingestRes.message,
          foreignDomain: ingestRes.foreignDomain,
          matchedForeignTerms: ingestRes.matchedForeignTerms
        };
      }
      return {
        adequateKnowledge: true,
        sourceType: 'verified_document',
        knowledge: ingestRes.knowledge
      };
    }

    // 2. Check persisted Dynamic Knowledge Base on disk
    const persisted = this.getTopicKnowledge(cleanSubj, cleanTop);
    if (persisted && persisted.concepts?.length > 0 && persisted.evidenceStatus !== 'registered_pending_knowledge') {
      return {
        adequateKnowledge: true,
        sourceType: persisted.evidenceStatus || 'persisted_knowledge_base',
        knowledge: persisted
      };
    }

    // 3. Check uploaded documents on disk for this faculty + subject
    const docLookup = referenceRetriever.retrievePassages(facultyId, subjectId || cleanSubj, cleanTop, 8, {
      subject: cleanSubj,
      topic: cleanTop
    });
    if (docLookup.found && docLookup.passages.length > 0) {
      const ingestRes = this.ingestDocumentKnowledge(cleanSubj, cleanTop, docLookup.passages, {
        subjectId,
        interdisciplinary
      });
      if (ingestRes.success) {
        return {
          adequateKnowledge: true,
          sourceType: 'verified_document',
          knowledge: ingestRes.knowledge
        };
      }
      if (ingestRes.error === 'CROSS_SUBJECT_CONTAMINATION') {
        return {
          adequateKnowledge: false,
          error: ingestRes.error,
          message: ingestRes.message
        };
      }
    }

    // 4. Check curriculum registry (exact/whole-word subject & topic match, plus broad-topic subtopic decomposition)
    const normSubj = normalizeString(cleanSubj);
    const normTop = normalizeString(cleanTop);
    const regSubj = Object.values(ACADEMIC_REGISTRY).find(s => {
      const sn = normalizeString(s.name);
      return sn === normSubj || (normSubj.length >= 4 && sn.includes(normSubj));
    });
    const regTopic = regSubj && Object.values(regSubj.topics).find(t => {
      const tn = normalizeString(t.name);
      return tn === normTop || (normTop.length >= 4 && (tn.includes(normTop) || normTop.includes(tn)));
    });

    const isBroadSubjectTopic = regSubj && !regTopic && (
      normTop === normalizeString(regSubj.name) ||
      (normTop.length >= 4 && normalizeString(regSubj.name).includes(normTop)) ||
      normTop.includes('core topics') ||
      normTop === 'general' ||
      normTop === 'fundamentals'
    );

    if (regTopic || isBroadSubjectTopic) {
      const topicEntries = regTopic ? [regTopic] : Object.values(regSubj.topics || {});
      const regConcepts = [];
      for (const tEntry of topicEntries) {
        for (const [cKey, cObj] of Object.entries(tEntry.concepts || {})) {
          regConcepts.push({
            id: cKey,
            subtopic: tEntry.name,
            name: cObj.name,
            definition: cObj.learningObjective || `${cObj.name} in ${tEntry.name}`,
            prerequisites: [],
            learningObjective: cObj.learningObjective || `Understand and apply ${cObj.name}`,
            equations: (cObj.questions || []).map(q => q.numericalDetails?.formula).filter(Boolean),
            evidencePassages: (cObj.questions || []).slice(0, 1).map((q, qi) => ({
              passageId: q.id || `reg_${cKey}_${qi}`,
              sourceFile: `syllabus:${regSubj.name}:${tEntry.name}`,
              section: tEntry.name,
              page: 1,
              text: `${cObj.name}: ${cObj.learningObjective || ''} ${(q.modelAnswer || '').slice(0, 220)}`.trim()
            })),
            assessableSkills: [`Explain and solve problems on ${cObj.name}`],
            commonMisconceptions: []
          });
        }
      }

      return {
        adequateKnowledge: true,
        sourceType: regTopic ? 'curriculum_registry' : 'curriculum_registry_subtopics',
        knowledge: {
          topicId: this._topicKey(regTopic ? regTopic.name : regSubj.name),
          topic: regTopic ? regTopic.name : cleanTop,
          subject: regSubj.name,
          subjectId: regSubj.id,
          isBroadTopic: Boolean(isBroadSubjectTopic),
          subtopics: topicEntries.map(t => t.name),
          evidenceStatus: regTopic ? 'curriculum_registry' : 'curriculum_registry_subtopics',
          knowledgeDimensions: {
            subjectMeaning: `${regSubj.name}: ${regTopic ? regTopic.name : 'Full Syllabus Scope'}`,
            topicDefinition: regTopic
              ? `Verified curriculum specification for ${regTopic.name} in ${regSubj.name}.`
              : `Broad topic "${cleanTop}" decomposed into syllabus subtopics: ${topicEntries.map(t => t.name).join(', ')}.`,
            topicBoundaries: `Scoped strictly to ${regTopic ? regTopic.name : regSubj.name} syllabus subtopics and concepts.`,
            subtopics: topicEntries.map(t => t.name),
            coreConcepts: regConcepts.map(c => c.name),
            technicalTerminology: Array.from(new Set([
              ...topicEntries.map(t => t.name),
              ...regConcepts.map(c => c.name)
            ])),
            prerequisites: (regTopic?.prerequisites) || [`Foundations of ${regSubj.name}`],
            equationsAndRelationships: regConcepts.flatMap(c => c.equations),
            applications: [],
            learningObjectives: regConcepts.map(c => c.learningObjective),
            commonMisconceptions: [],
            assessableSkills: regConcepts.flatMap(c => c.assessableSkills)
          },
          concepts: regConcepts,
          learningObjectives: regConcepts.map(c => c.learningObjective),
          passages: regConcepts.flatMap(c => c.evidencePassages || [])
        }
      };
    }

    // 5. Try local Ollama dynamic discovery if enabled
    if (useOllama) {
      const ollamaProfile = await this._acquireFromLocalOllama(cleanSubj, cleanTop, {
        subjectId,
        interdisciplinary,
        timeoutMs
      });
      if (ollamaProfile) {
        const store = this._readSubjectStore(cleanSubj) || {
          subjectId: ollamaProfile.subjectId,
          subject: cleanSubj,
          academicDomain: cleanSubj,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          topics: {}
        };
        store.topics[this._topicKey(cleanTop)] = ollamaProfile;
        store.updatedAt = new Date().toISOString();
        this._writeSubjectStore(cleanSubj, store);

        return {
          adequateKnowledge: true,
          sourceType: 'model_qualified',
          knowledge: ollamaProfile
        };
      }
    }

    // 6. Honest Knowledge Gap Reporting (Register pending shell & request reference document)
    this.registerTopic(cleanSubj, cleanTop, { subjectId, interdisciplinary });

    return {
      adequateKnowledge: false,
      error: 'INSUFFICIENT_TOPIC_KNOWLEDGE',
      subject: cleanSubj,
      topic: cleanTop,
      knowledgeGap: {
        subject: cleanSubj,
        topic: cleanTop,
        missingDimensions: [
          'verifiedReferenceDocuments',
          'topicDefinition',
          'coreConcepts',
          'learningObjectives'
        ],
        actionRequired: `Insufficient verified academic evidence for "${cleanSubj} -> ${cleanTop}". Upload an approved reference document (PDF, DOCX, PPTX, TXT) or staff syllabus notes so Viva Analyzer can acquire concepts and generate reliable questions.`
      },
      message: `Insufficient verified knowledge for "${cleanSubj} -> ${cleanTop}". Please upload an approved reference document or syllabus material.`
    };
  }
}

export const dynamicKnowledgeBase = new DynamicKnowledgeBase();
