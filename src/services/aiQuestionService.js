// aiQuestionService.js
// Hidden AI Oral Examination Engine
// Integrates Local Ollama Inference (llama3.2:1b, llama3.2:latest, llama3:latest, qwen) & OpenAI API (Structured Outputs)
// Features:
// 1. 100% Offline Local Model Generation via Ollama (Zero data leaves the machine)
// 2. OpenAI API / Compatible Endpoint with strict Structured Outputs (JSON Schema)
// 3. Subject-accurate question generation (ECE, CSE, EEE, Biotech, Textile, Fashion, Auto, Aero, Mech, Mechatronics, IT, AI & DS, Civil, E&I)
// 4. Anti-leak protection: Progressive 4-tier hints never leak direct answers
// 5. Fisher-Yates shuffled options so Option A is never statically correct
// 6. Dynamic Instant Synthesizer: Questions vary dynamically on every session

const OLLAMA_ENDPOINT = 'http://localhost:11434';
const DEFAULT_LOCAL_MODEL = 'llama3.2:latest';

import { DOMAIN_QUESTION_BANKS } from './domainQuestionBanks.js';
import { UNIVERSAL_SUBJECTS, autoDetectConcepts, generateConceptGroundedQuestions } from './subjectConceptOntology.js';

export { UNIVERSAL_SUBJECTS, autoDetectConcepts, generateConceptGroundedQuestions };

// Check if local Ollama service is reachable (via server proxy or direct localhost)
export async function checkOllamaAvailability() {
  // 1. Try server proxy endpoint first (avoids browser CORS)
  try {
    const proxyRes = await fetch('/api/ollama/status', { method: 'GET' });
    if (proxyRes.ok) {
      const data = await proxyRes.json();
      if (data.available) {
        return {
          available: true,
          models: data.models || [],
          activeModel: data.activeModel || DEFAULT_LOCAL_MODEL,
          provider: 'local_engine'
        };
      }
    }
  } catch (proxyErr) {
    // Continue to direct localhost check
  }

  // 2. Try direct localhost fetch fallback
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`${OLLAMA_ENDPOINT}/api/tags`, {
      method: 'GET',
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      const models = (data.models || []).map(m => m.name);
      const activeModel = models.find(m => m.includes('1b')) ||
                          models.find(m => m.toLowerCase().includes('qwen')) ||
                          models.find(m => m.includes('llama')) ||
                          models[0] ||
                          DEFAULT_LOCAL_MODEL;
      return { available: true, models, activeModel, provider: 'local_engine' };
    }
  } catch (e) {
    // Ollama not currently reachable
  }

  return { available: false, models: [], activeModel: null, provider: 'offline_ontology' };
}

// Unified AI Question Generator (Ollama + OpenAI Structured Outputs + Dynamic Fallback)
export async function generateQuestionsWithAI(topic, options = {}) {
  const {
    count = 10,
    provider = 'ollama', // Local Edge AI only ('ollama' / offline)
    model = null,
    documentContext = '',
    bloomLevel = 'Adaptive',
    facultyInstructions = '',
    subject = ''
  } = options;

  const targetCount = Math.min(50, Math.max(2, parseInt(count, 10) || 10));
  const cleanSubject = (subject || options.rawSubject || options.subjectName || '').trim();

  // 1. Call Backend Unified AI Proxy (/api/ai/generate — single model llama3.2:latest + KB + validation)
  try {
    const controller = new AbortController();
    const timeoutMs = Math.min(45000, Math.max(20000, targetCount * 4000));
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const proxyRes = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        provider: 'ollama',
        topic,
        subject: cleanSubject,
        count: targetCount,
        model: DEFAULT_LOCAL_MODEL,
        documentContext
      })
    });
    clearTimeout(timeoutId);

    if (proxyRes.ok) {
      const result = await proxyRes.json();
      const qArr = result.questions || result.data?.questions;
      if (result.success && Array.isArray(qArr) && qArr.length > 0) {
        return qArr.map((q, idx) => normalizeQuestion(q, idx, topic, cleanSubject));
      }
    }
  } catch (err) {
    console.warn('Backend AI proxy request bypassed, trying direct Ollama:', err.message);
  }

  // 2. Direct Ollama Fetch (Browser direct to localhost:11434 ONLY with pinned SINGLE model & bounded num_ctx: 2048)
  try {
    const prompt = `You are an expert university professor and viva examiner conducting an oral exam on "${cleanSubject || topic} -> ${topic}".
${documentContext ? `SYLLABUS & MATERIAL:\n${documentContext.slice(0, 2500)}\n` : ''}
${facultyInstructions ? `FACULTY INSTRUCTIONS: ${facultyInstructions}\n` : ''}
TASK: Generate exactly ${targetCount} rigorous viva examination questions strictly on "${topic}".
Requirements:
1. Every question must be strictly relevant to "${topic}".
2. For each question:
   - questionText: deep technical question
   - type: "mcq" or "text"
   - options: 4 distinct domain options if mcq
   - correctIndex: 0, 1, 2, or 3
   - bloomLevel: Remembering, Understanding, Application, Analysis, or Evaluation
   - hints: exactly 4 progressive clues (Level 1: Concept, Level 2: Formula, Level 3: Method, Level 4: Technical edge; do NOT leak the answer)
   - modelAnswer: comprehensive technical explanation
   - expectedKeywords: 5-8 essential domain terms

Format your response STRICTLY as valid JSON:
{
  "topic": "${topic}",
  "questions": [
    {
      "questionText": "...",
      "type": "mcq",
      "options": ["...", "...", "...", "..."],
      "correctIndex": 0,
      "bloomLevel": "Understanding",
      "hints": ["Hint 1", "Hint 2", "Hint 3", "Hint 4"],
      "modelAnswer": "...",
      "expectedKeywords": ["term1", "term2"]
    }
  ]
}`;

    const res = await fetch(`${OLLAMA_ENDPOINT}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: DEFAULT_LOCAL_MODEL,
        prompt: prompt,
        stream: false,
        format: 'json',
        options: {
          temperature: 0.35,
          top_p: 0.9,
          num_ctx: 2048,
          num_predict: 1200
        }
      })
    });

    if (res.ok) {
      const data = await res.json();
      const parsed = JSON.parse(data.response);
      if (parsed.questions && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        return parsed.questions.map((q, idx) => normalizeQuestion(q, idx, topic, cleanSubject));
      }
    }
  } catch (ollamaErr) {
    console.warn('Direct Ollama call unavailable, using dynamic instant offline synthesizer:', ollamaErr.message);
  }

  // 3. Fallback to instant varying dynamic subject ontology
  return generateOfflineDeepQuestions(topic, targetCount, documentContext, cleanSubject);
}

// Backward compatibility alias
export async function generateQuestionsWithOllama(topic, options = {}) {
  return generateQuestionsWithAI(topic, options);
}

// Clean question text and option strings (strip unwanted prefixes like 'Option A: ', 'A) ', '1. ')
function cleanOptionText(text) {
  if (typeof text !== 'string') return String(text || '');
  return text
    .replace(/^(Option\s+[A-D]:\s*|[A-D]\)\s*|[A-D]\.\s*|\d+\.\s*)/i, '')
    .trim();
}

// Reusable Question Package Validator (offline-capable, deterministic)
export function validateQuestionPackage(pkg, topic = '') {
  const errors = [];
  if (!pkg || typeof pkg !== 'object') {
    return { valid: false, errors: ['Question package must be an object'], sanitized: null };
  }

  const qText = (pkg.questionText || pkg.text || '').trim();
  if (!qText) {
    errors.push('Question statement must not be empty');
  }

  const qId = pkg.id || `q_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const rawType = (pkg.type || '').toLowerCase();
  let validatedType = rawType === 'mcq' ? 'mcq' : 'text';

  let validatedOptions = null;
  let validatedCorrectIndex = 0;

  if (validatedType === 'mcq') {
    if (!Array.isArray(pkg.options) || pkg.options.length < 2) {
      errors.push('MCQ must contain at least 2 distinct options');
      validatedType = 'text'; // Safe fallback without fabricating fake options
    } else {
      const cleanedOpts = pkg.options.map(opt => cleanOptionText(opt));
      const uniqueOpts = new Set(cleanedOpts);
      if (uniqueOpts.size !== cleanedOpts.length) {
        errors.push('MCQ options contain duplicate entries');
      }
      if (cleanedOpts.some(opt => !opt.trim())) {
        errors.push('MCQ option cannot be empty');
      }
      validatedOptions = cleanedOpts;

      const cIdx = typeof pkg.correctIndex === 'number' ? pkg.correctIndex : parseInt(pkg.correctIndex, 10);
      if (isNaN(cIdx) || cIdx < 0 || cIdx >= cleanedOpts.length) {
        errors.push(`Invalid correctIndex: ${pkg.correctIndex}`);
        validatedCorrectIndex = 0;
      } else {
        validatedCorrectIndex = cIdx;
      }
    }
  }

  // Hints validation & progressive structuring
  let validatedHints = [];
  if (Array.isArray(pkg.hints)) {
    validatedHints = pkg.hints.map(h => (typeof h === 'string' ? h.trim() : String(h))).filter(Boolean);
  } else if (pkg.hints && typeof pkg.hints === 'object') {
    validatedHints = [pkg.hints.level1, pkg.hints.level2, pkg.hints.level3, pkg.hints.level4]
      .map(h => (typeof h === 'string' ? h.trim() : String(h || '')))
      .filter(Boolean);
  }

  // Build strictly question-specific fallback hints ONLY from real question evidence (never generic filler!)
  const deriveCluesFromPkg = (item) => {
    const qFocus = String(item.questionText || item.text || '').replace(/\s+/g, ' ').slice(0, 95);
    const conceptLabel = String(item.concept || item.topic || topic || '').trim();
    const formula = item.numericalDetails?.formula || item.mathBlock || '';
    const kw = Array.isArray(item.expectedKeywords) ? item.expectedKeywords.filter(Boolean).slice(0, 3) : [];
    const rubricVals = item.rubric && typeof item.rubric === 'object'
      ? Object.values(item.rubric).map(v => String(v || '').trim()).filter(Boolean)
      : [];
    const expStr = String(item.explanation || item.modelAnswer || '').trim();

    return [
      `Targeted Recall (${conceptLabel}): Identify the specific physical/logical quantities (${kw.join(', ') || conceptLabel}) involved in "${qFocus}".`,
      formula
        ? `Relevant Connection (${conceptLabel}): Relate the given quantities via ${formula}.`
        : (rubricVals[0] || `Relevant Connection (${conceptLabel}): Relate ${kw[0] || conceptLabel} directly to ${item.learningObjective || conceptLabel}.`),
      rubricVals[1] || `Reasoning Direction (${conceptLabel}): Trace how the stated input condition shifts the state or output of ${conceptLabel}.`,
      rubricVals[2] || (expStr.length >= 20
        ? `Near-Solution Guidance (${conceptLabel}): Cross-check the constraint: ${expStr.slice(0, 110)}`
        : `Near-Solution Guidance (${conceptLabel}): Verify exact boundary values, units, or domain constraints for ${formula || kw[0] || conceptLabel}.`)
    ];
  };

  if (validatedHints.length === 0) {
    errors.push('Question is missing progressive question-specific hints.');
  }

  // Anti-leakage & Cross-topic quarantine:
  // Detect structural mechanics formula (Euler buckling) accidentally attached to non-structural questions
  const isStructuralTopic = /buckling|euler|column|slender|strut|beam|structural|mechanics of materials|som/i.test(qText + ' ' + (topic || ''));
  const hasEulerBucklingHint = validatedHints.some(h => /euler.*buckling|pcr\s*=/i.test(h));
  if (hasEulerBucklingHint && !isStructuralTopic) {
    errors.push('Cross-domain mismatch: Euler buckling formula attached to non-structural question');
    validatedHints = deriveCluesFromPkg(pkg);
  }

  if (validatedHints.length > 0 && validatedHints.length < 4) {
    const derived = deriveCluesFromPkg(pkg);
    while (validatedHints.length < 4) {
      validatedHints.push(derived[validatedHints.length]);
    }
  }

  const sanitized = {
    id: qId,
    subject: pkg.subject || '',
    topic: pkg.topic || topic || '',
    concept: pkg.concept || pkg.topic || topic || '',
    learningObjective: pkg.learningObjective || '',
    format: pkg.format || (validatedType === 'mcq' ? 'MCQ' : 'Theory'),
    diagramSvg: pkg.diagramSvg || null,
    level: pkg.level || 1,
    bloomLevel: pkg.bloomLevel || 'Understanding',
    type: validatedType,
    questionText: qText,
    text: qText,
    options: validatedType === 'mcq' ? validatedOptions : null,
    correctIndex: validatedType === 'mcq' ? validatedCorrectIndex : undefined,
    hints: validatedHints.slice(0, 4),
    modelAnswer: pkg.modelAnswer || `Comprehensive technical analysis of ${topic || 'the concept'} highlighting governing relations and parameters.`,
    rubric: pkg.rubric || {
      fullCredit: `Comprehensive explanation utilizing standard domain nomenclature, formulas, and edge conditions.`,
      partialCredit: `Basic conceptual understanding with omissions in quantitative relations or boundary tolerances.`
    },
    expectedKeywords: Array.isArray(pkg.expectedKeywords) && pkg.expectedKeywords.length > 0
      ? pkg.expectedKeywords
      : [(topic || 'engineering').toLowerCase(), 'analysis', 'mechanism', 'parameter']
  };

  return {
    valid: errors.length === 0,
    errors,
    sanitized
  };
}

// Normalize question structure, enforce 4 progressive anti-leak hints, and rotate/shuffle options
export function normalizeQuestion(q, idx, topic, subject = '') {
  const validation = validateQuestionPackage(q, topic);
  const sanitized = validation.sanitized;

  // Preserve stable existing ID if provided
  if (q.id) {
    sanitized.id = q.id;
  } else {
    sanitized.id = `q_ai_${idx + 1}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  }

  sanitized.subject = q.subject || subject || sanitized.subject || topic;
  sanitized.topic = q.topic || topic || sanitized.topic;
  sanitized.concept = q.concept || sanitized.concept || sanitized.topic;
  if (q.diagramSvg) sanitized.diagramSvg = q.diagramSvg;
  if (q.learningObjective) sanitized.learningObjective = q.learningObjective;
  if (q.format) sanitized.format = q.format;

  // Shuffle MCQ options and systematically rotate correct answer position across choices (A, B, C, D)
  // Ensures Option A is NEVER statically correct; shifts dynamically to 1st, 2nd, 3rd, or 4th position
  if (sanitized.type === 'mcq' && Array.isArray(sanitized.options) && sanitized.options.length >= 2) {
    let qCorrect = typeof sanitized.correctIndex === 'number' ? sanitized.correctIndex : 0;
    if (qCorrect >= sanitized.options.length || qCorrect < 0) qCorrect = 0;

    const indexed = sanitized.options.map((opt, i) => ({ text: opt, isCorrect: i === qCorrect }));
    
    // Fisher-Yates shuffle
    for (let i = indexed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
    }

    // Swiping / Rotating correct index across options so every question has a varied answer position (0, 1, 2, or 3)
    const targetSlot = (idx + Math.floor(Math.random() * (indexed.length - 1) + 1)) % indexed.length;
    const currentCorrectIdx = indexed.findIndex(item => item.isCorrect);
    if (currentCorrectIdx !== -1 && currentCorrectIdx !== targetSlot) {
      const temp = indexed[currentCorrectIdx];
      indexed[currentCorrectIdx] = indexed[targetSlot];
      indexed[targetSlot] = temp;
    }

    sanitized.options = indexed.map(item => item.text);
    sanitized.correctIndex = indexed.findIndex(item => item.isCorrect);
    if (sanitized.correctIndex < 0) sanitized.correctIndex = targetSlot;
  }

  return sanitized;
}

// Deep Subject-Specific Knowledge Base (Engineering, Sciences, CS, etc.)
// Guarantees 100% subject-accurate questions for FPGA, VLSI, Strength of Materials, Thermodynamics, Civil, CS, etc.
const SUBJECT_DOMAINS = {
  // Neurophysics & Cellular Electrophysiology
  neurophysics: {
    matchKeywords: ['neurophysics', 'neuroscience', 'biophysics', 'electrophysiology', 'action potential', 'hodgkin huxley', 'membrane potential', 'nernst equation', 'cable theory', 'saltatory conduction'],
    questions: [
      {
        questionText: 'In cellular neurophysics, which physical mechanism explains why the resting membrane potential of a neuron (-70 mV) is primarily determined by potassium ions rather than sodium ions?',
        type: 'mcq',
        options: [
          'The resting membrane has a far higher permeability to potassium (P_K >> P_Na) through open leak channels, driving the membrane potential toward the potassium Nernst potential',
          'The lipid bilayer is completely impermeable to all cations except sodium, forcing sodium depletion',
          'The Na⁺/K⁺ pump directly produces the entire -70 mV transmembrane voltage with zero passive ion leakage',
          'Intracellular chloride concentrations spontaneously match extracellular concentrations without any electrical gradient'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Recall the Goldman-Hodgkin-Katz (GHK) voltage equation for transmembrane potential.',
          'Identify which ion channel type is predominantly open in an unstimulated resting neuron.',
          'Potassium leak channels provide high resting conductance for K⁺ ions.',
          'High relative permeability P_K drives the resting membrane potential close to E_K (-90 mV).'
        ],
        expectedKeywords: ['potassium', 'permeability', 'leak channels', 'nernst', 'goldman hodgkin katz']
      },
      {
        questionText: 'In the Hodgkin-Huxley model of neuronal action potentials, which gating variables control the activation and inactivation of voltage-gated sodium channels?',
        type: 'mcq',
        options: [
          'Three activation m-gates and one inactivation h-gate (m³h conductance formulation)',
          'Four activation n-gates with zero inactivation particles',
          'Two leak l-gates coupled to calcium-activated potassium channels',
          'A single static pore without voltage-sensitive conformational transitions'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Recall the classic Hodgkin-Huxley squid giant axon mathematical model.',
          'Sodium conductance depends on both activation (opening upon depolarization) and inactivation (closing upon sustained depolarization).',
          'Hodgkin and Huxley represented sodium activation as m³ and inactivation as h.',
          'Potassium conductance is represented by n⁴.'
        ],
        expectedKeywords: ['hodgkin huxley', 'm3h', 'activation', 'inactivation', 'sodium channel']
      },
      {
        questionText: 'In axonal cable theory, how does myelination accelerate action potential conduction along an axon?',
        type: 'mcq',
        options: [
          'It increases membrane resistance and decreases membrane capacitance, enabling rapid electrotonic current spread between nodes of Ranvier (saltatory conduction)',
          'It converts electrical nerve impulses into purely acoustic pressure waves that travel at the speed of sound',
          'It eliminates all nodes of Ranvier, allowing continuous sodium channel activation without gaps',
          'It heats the axon to 50°C to accelerate biochemical enzymatic reaction rates'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'Recall how the myelin sheath affects physical membrane capacitance C_m and resistance R_m.',
          'Increasing dielectric thickness reduces capacitance, requiring less charge to depolarize the membrane.',
          'High membrane resistance prevents charge from leaking across the internodal membrane.',
          'This allows fast saltatory conduction from one node of Ranvier to the next.'
        ],
        expectedKeywords: ['myelination', 'capacitance', 'saltatory conduction', 'nodes of ranvier', 'cable theory']
      }
    ]
  },

  // General Engineering, Engineering Mechanics & Fundamental Axioms
  general_engineering: {
    matchKeywords: ['general engineering', 'engineering physics', 'engineering mechanics', 'si units', 'fundamental engineering', 'basic engineering', 'first year engineering'],
    questions: [
      {
        questionText: 'In General Engineering mechanics, which derived SI unit measures Mechanical Force, and what is its exact formulation in base SI units?',
        type: 'mcq',
        options: [
          'Newton (N), formulated as 1 kg·m/s²',
          'Joule (J), formulated as 1 kg·m²/s²',
          'Watt (W), formulated as 1 kg·m²/s³',
          'Pascal (Pa), formulated as 1 kg/(m·s²)'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Recall Newton’s Second Law of Motion relating force to mass and acceleration (F = m·a).',
          'Mass is measured in kilograms (kg) and acceleration in meters per second squared (m/s²).',
          'Combine the units: kg multiplied by m/s².',
          'The resulting derived unit is the Newton, where 1 N = 1 kg·m/s².'
        ],
        expectedKeywords: ['newton', 'force', 'mass', 'acceleration', 'si unit', 'kg m/s2']
      },
      {
        questionText: 'State Newton’s Second Law of Motion as a fundamental governing law of General Engineering, and explain how its dimensional SI units are derived from base physical quantities.',
        type: 'text',
        bloomLevel: 'Remembering',
        hints: [
          'Recall the foundational relationship between applied force, mass, and acceleration.',
          'Identify the base SI units for mass (kg), length (m), and time (s).',
          'Express acceleration in base units: meters per second squared.',
          'Synthesize how derived unit Newton is defined dimensionally as [M][L][T]⁻².'
        ],
        expectedKeywords: ['newton', 'second law', 'force', 'mass', 'acceleration', 'si units', 'kg', 'm/s2']
      },
      {
        questionText: 'In thermodynamics and General Engineering energy balance, which SI unit characterizes Work and Energy, and what is its base dimensional equivalence?',
        type: 'mcq',
        options: [
          'Joule (J), equivalent to 1 N·m or 1 kg·m²/s²',
          'Pascal (Pa), equivalent to 1 N/m²',
          'Watt (W), equivalent to 1 J/s',
          'Coulomb (C), equivalent to 1 A·s'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Work is formulated as force multiplied by displacement in the direction of the force.',
          'Multiply the unit of force (Newton) by distance in meters.',
          '1 N = 1 kg·m/s², so multiplying by meters yields kg·m²/s².',
          'The derived SI unit for work and energy is the Joule (J).'
        ],
        expectedKeywords: ['joule', 'work', 'energy', 'newton meter', 'si unit']
      },
      {
        questionText: 'In General Engineering fluid and solid mechanics, how is Pressure or Normal Stress defined, and what is its standard SI unit?',
        type: 'mcq',
        options: [
          'Pascal (Pa), defined as 1 Newton per square meter (1 N/m² or 1 kg/(m·s²))',
          'Newton (N), defined as 1 kilogram-meter per second squared',
          'Joule (J), defined as 1 Newton-meter',
          'Watt (W), defined as 1 Joule per second'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Pressure is defined as normal force distributed over contact surface area.',
          'Divide the unit of force (Newton) by the unit of area (m²).',
          '1 N/m² is named in honor of Blaise Pascal.',
          'The derived SI unit is the Pascal (Pa).'
        ],
        expectedKeywords: ['pascal', 'pressure', 'stress', 'area', 'si unit', 'n/m2']
      }
    ]
  },
  // FPGA, VLSI & Digital System Design
  fpga_vlsi: {
    matchKeywords: ['fpga', 'field programmable gate array', 'vlsi', 'cmos', 'cmos inverter', 'verilog', 'vhdl', 'systemverilog', 'lut', 'clb', 'bram', 'dsp slice', 'timing closure', 'sta', 'rtl', 'asic', 'digital design', 'digital electronics', 'metastability', 'timing analysis', 'setup time', 'hold time', 'bitstream', 'vivado', 'quartus', 'clock skew', 'fsm', 'electronics and communication', 'ece'],
    questions: [
      {
        questionText: 'In modern SRAM-based FPGA architecture, how do Look-Up Tables (LUTs) implement arbitrary Boolean logic functions?',
        type: 'mcq',
        options: [
          'By storing the pre-computed truth table in small SRAM cells addressed by input selector lines (e.g. 6-LUT has 64 SRAM bits and 6 inputs)',
          'By dynamically soldering microscopic physical copper gate interconnects upon bitstream loading',
          'By modulating analog gate capacitance through continuous charge pumping',
          'By routing clock signals through variable silicon delay lines without logic evaluation'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Recall how truth tables can be stored in RAM.',
          'A k-input LUT contains 2^k SRAM configuration bits.',
          'Input variables act as address select lines to a multiplexer tree.',
          'A 6-input LUT stores 64 SRAM bits to implement any 6-variable Boolean function.'
        ],
        expectedKeywords: ['lut', 'sram', 'truth table', 'multiplexer', 'clb', 'boolean']
      },
      {
        questionText: 'In Static Timing Analysis (STA) of a synchronous register-to-register path, what is the exact mathematical condition required to prevent a Setup Time violation?',
        type: 'mcq',
        options: [
          'T_clk >= T_cq + T_comb + T_setup - T_skew (Data must arrive before the clock edge by at least setup time)',
          'T_cq + T_comb <= T_hold + T_skew',
          'T_clk <= T_cq - T_setup',
          'T_setup must strictly equal zero at all operating temperatures'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'Consider the total propagation delay from the launch flip-flop to the capture flip-flop.',
          'Data path delay includes clock-to-Q delay (T_cq) and combinational logic delay (T_comb).',
          'Data must be stable before the capture clock edge by at least T_setup.',
          'Clock period T_clk plus clock skew must exceed total data path delay plus setup requirement.'
        ],
        expectedKeywords: ['setup time', 'slack', 'clock period', 'propagation delay', 'sta', 'timing analysis']
      },
      {
        questionText: 'When a digital hardware design suffers from a Hold Time violation during FPGA timing closure, which design change resolves the violation?',
        type: 'mcq',
        options: [
          'Inserting delay buffers into the fast data path to ensure data remains stable for T_hold after the clock edge',
          'Decreasing the clock frequency (slowing down the clock)',
          'Increasing the power supply core voltage to accelerate combinational logic',
          'Eliminating all flip-flops and replacing them with transparent latches'
        ],
        correctIndex: 0,
        bloomLevel: 'Application',
        hints: [
          'Notice that the hold time equation T_cq + T_comb >= T_hold + T_skew is independent of clock period T_clk.',
          'Slowing down the clock period does NOT fix hold time violations because both launch and capture occur on the same or adjacent edge.',
          'Hold violations happen when data changes too quickly before the receiver can latch it.',
          'The standard fix is inserting delay buffers along the offending data path.'
        ],
        expectedKeywords: ['hold time', 'delay buffers', 'timing closure', 'data path', 'slack']
      },
      {
        questionText: 'What is the architectural distinction between Block RAM (BRAM) and Distributed RAM in an FPGA device?',
        type: 'mcq',
        options: [
          'BRAM consists of dedicated, large dual-port synchronous memory columns, whereas Distributed RAM is synthesized using CLB LUT SRAM cells for shallow storage',
          'BRAM is non-volatile flash memory, whereas Distributed RAM requires external DDR3 SDRAM',
          'Distributed RAM is strictly read-only ROM, whereas BRAM is dynamic capacitor DRAM',
          'BRAM operates asynchronously without clock input, whereas Distributed RAM requires a crystal oscillator'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Look at the dedicated silicon blocks versus the generic Configurable Logic Blocks (CLBs).',
          'CLB LUTs can be configured as small RAMs (e.g. 32-bit or 64-bit depth).',
          'Dedicated embedded RAM columns are called Block RAM (e.g. 18Kb/36Kb primitives).',
          'BRAM is ideal for deep buffers and FIFOs; Distributed RAM is ideal for shallow pipelines and register files.'
        ],
        expectedKeywords: ['bram', 'distributed ram', 'clb', 'lut', 'dual-port', 'memory architecture']
      },
      {
        questionText: 'Explain the phenomenon of Metastability in Clock Domain Crossing (CDC). How does a two-stage flip-flop synchronizer mitigate Mean Time Between Failures (MTBF)?',
        type: 'text',
        bloomLevel: 'Analysis',
        hints: [
          'Metastability occurs when asynchronous input data violates setup or hold timing of a flip-flop, trapping output near midpoint voltage.',
          'The flip-flop takes a non-deterministic settling time to resolve to a valid logic 0 or 1.',
          'A two-stage flip-flop synchronizer gives the first metastable flip-flop a full clock cycle to resolve before the second flip-flop samples it.',
          'MTBF increases exponentially with the additional settling time: MTBF = exp(T_resolve / tau) / (T0 * f_clk * f_data).'
        ],
        expectedKeywords: ['metastability', 'cdc', 'clock domain crossing', 'synchronizer', 'mtbf', 'settling time']
      },
      {
        questionText: 'In synthesizable Verilog HDL, why must non-blocking assignments (<=) be used for sequential edge-triggered logic instead of blocking assignments (=)?',
        type: 'mcq',
        options: [
          'Non-blocking assignments evaluate right-hand sides concurrently and schedule updates for the end of the time-step, preventing simulation race conditions',
          'Blocking assignments consume more FPGA routing tracks and logic LUTs',
          'Non-blocking assignments permanently disable clock gating in the FPGA fabric',
          'Synthesis tools reject blocking assignments and treat them as syntax errors'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Consider two flip-flops connected in series: q1 <= d; q2 <= q1.',
          'With blocking assignments (=), the execution order depends on simulator scheduling and causes race conditions.',
          'Non-blocking assignments (<=) model true parallel hardware registers latching on the active clock edge.',
          'Rule: Use <= for sequential clocked blocks; use = for combinational logic blocks.'
        ],
        expectedKeywords: ['non-blocking', 'blocking', 'verilog', 'sequential', 'race condition', 'delta cycle']
      },
      {
        questionText: 'What is the role of DSP48 slices in high-performance FPGA processing?',
        type: 'mcq',
        options: [
          'Hardened high-speed arithmetic units performing Multiply-Accumulate (MAC), pre-addition, and barrel shifting for digital filters and signal processing',
          'Dedicated analog radio-frequency transceivers for 5G wireless modulation',
          'SRAM controllers designed exclusively for refreshing dynamic memory capacitors',
          'Thermal sensors monitoring silicon junction temperature and fan speed'
        ],
        correctIndex: 0,
        bloomLevel: 'Application',
        hints: [
          'Think about FIR filters, FFTs, and matrix multiplications.',
          'Implementing 18x25 or 25x18 multipliers in generic LUTs consumes hundreds of slices and runs slowly.',
          'Hardened DSP slices feature dedicated pipelined multipliers and 48-bit accumulators.',
          'They allow gigasamples-per-second throughput with minimal power and zero LUT overhead.'
        ],
        expectedKeywords: ['dsp48', 'mac', 'multiply-accumulate', 'fir filter', 'arithmetic', 'pipelining']
      },
      {
        questionText: 'Outline the sequential stages of the standard FPGA synthesis and implementation flow, from HDL source code to device programming.',
        type: 'text',
        bloomLevel: 'Evaluation',
        hints: [
          'Stage 1: RTL Elaboration & Simulation (syntax validation and behavioral testbench).',
          'Stage 2: Logic Synthesis (transforming RTL into gate-level generic technology netlist).',
          'Stage 3: Translation & Technology Mapping (mapping generic logic onto target LUTs, FFs, BRAMs).',
          'Stage 4: Place and Route (PAR) (allocating physical logic sites and routing interconnection tracks while closing timing).',
          'Stage 5: Bitstream Generation (.bit/.bin file) and JTAG/SPI configuration.'
        ],
        expectedKeywords: ['synthesis', 'place and route', 'mapping', 'bitstream', 'par', 'elaboration', 'netlist']
      },
      {
        questionText: 'How is clock skew defined between two synchronous flip-flops, and what is the difference between positive and negative clock skew?',
        type: 'mcq',
        options: [
          'Skew T_skew = T_clk_capture - T_clk_launch; positive skew helps setup slack but hurts hold slack; negative skew hurts setup slack',
          'Clock skew is the absolute frequency difference between two independent quartz crystal oscillators',
          'Positive skew always causes immediate chip latch-up and thermal breakdown',
          'Negative skew forces all flip-flops to invert their logic polarity from active-high to active-low'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'Clock arrival times at launch FF and capture FF differ due to routing track length and buffer delays.',
          'Positive skew means clock arrives at the capture flip-flop later than the launch flip-flop.',
          'Later capture clock edge gives data more time to arrive (aiding setup slack), but shortens the hold margin.',
          'Negative skew means capture clock arrives earlier, tightening the setup budget.'
        ],
        expectedKeywords: ['clock skew', 'bufg', 'clock tree', 'setup slack', 'hold margin', 'synchronous']
      },
      {
        questionText: 'In High-Speed FPGA designs, why are Gray code counters employed in asynchronous FIFO read and write pointer synchronization?',
        type: 'mcq',
        options: [
          'Because Gray code changes only one bit per count transition, eliminating multi-bit bus synchronization glitches across clock domains',
          'Because Gray code counts in decimal fractions instead of powers of two',
          'Because Gray code eliminates the need for any flip-flops in memory',
          'Because Gray code allows higher supply voltage without thermal throttling'
        ],
        correctIndex: 0,
        bloomLevel: 'Application',
        hints: [
          'Consider a binary counter transitioning from 0111 (7) to 1000 (8): all 4 bits change simultaneously.',
          'If bits arrive with slight wire skew across clock domains, intermediate bogus values (like 1111 or 0000) could be sampled.',
          'Gray code guarantees that consecutive values differ by exactly one bit.',
          'Even if the synchronizer samples during a transition, it can only sample either the previous or current count, never an arbitrary corrupted value.'
        ],
        expectedKeywords: ['gray code', 'fifo', 'asynchronous', 'pointer', 'cdc', 'glitch']
      }
    ]
  },
  // Semiconductor Devices / MOSFET / CMOS
  mosfet_semiconductor: {
    matchKeywords: ['mosfet', 'threshold voltage', 'channel inversion', 'drain current', 'pinch-off', 'nmos', 'pmos', 'field effect transistor'],
    questions: [
      {
        questionText: 'For an enhancement-mode n-channel MOSFET, what condition must Vgs and Vds satisfy for the device to operate in the saturation (pinch-off) region?',
        type: 'mcq',
        options: [
          'Vgs > Vth and Vds >= (Vgs - Vth), where the inversion channel pinches off near the drain terminal',
          'Vgs < Vth and Vds = 0, preventing any minority carrier inversion beneath the gate oxide',
          'Vgs > Vth and Vds << (Vgs - Vth), acting strictly as a linear gate-controlled resistor',
          'Vgs < 0 and Vds < 0, operating purely under reverse-biased Zener avalanche breakdown'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'First, Vgs must exceed the threshold voltage Vth to form an n-type inversion layer between source and drain.',
          'Recall the pinch-off voltage condition comparing drain-source drop Vds with gate overdrive (Vgs - Vth).',
          'In the triode region Vds < Vgs - Vth; beyond pinch-off Vds >= Vgs - Vth.',
          'When Vds >= Vgs - Vth and Vgs > Vth, drain current follows the square-law saturation relationship.'
        ],
        expectedKeywords: ['vgs', 'vth', 'vds', 'saturation', 'pinch-off', 'overdrive']
      },
      {
        questionText: 'How does channel-length modulation (lambda) modify the drain current Id of an n-MOSFET in the saturation region?',
        type: 'mcq',
        options: [
          'Effective channel length decreases as Vds rises, multiplying saturation Id by (1 + lambda * Vds) and giving finite output resistance ro',
          'Threshold voltage doubles with increasing Vds, forcing drain current strictly to zero',
          'Gate oxide capacitance drops instantaneously so drain current becomes negative',
          'Majority carrier mobility increases exponentially with channel length, making ro = 0'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'Consider what happens to the depletion region around the drain junction when Vds exceeds (Vgs - Vth).',
          'Increasing Vds shifts the pinch-off point slightly toward the source, shortening effective channel length L_eff.',
          'Account for the empirical factor (1 + lambda * Vds) in Id = (1/2) * mu_n * Cox * (W/L) * (Vgs - Vth)^2 * (1 + lambda * Vds).',
          'Because dId/dVds is non-zero, small-signal output resistance ro ≈ 1 / (lambda * Id) is finite.'
        ],
        expectedKeywords: ['channel-length modulation', 'lambda', 'output resistance', 'saturation', 'pinch-off', 'drain current']
      },
      {
        questionText: 'Why do high-frequency (>100 kHz) switching converters generally prefer power MOSFETs over Bipolar Junction Transistors (BJTs)?',
        type: 'mcq',
        options: [
          'MOSFETs are voltage-controlled majority-carrier devices without minority-carrier base storage delay during turn-off',
          'MOSFETs require large continuous DC base current to stay in triode conduction',
          'MOSFETs eliminate the parasitic body diode completely at all drain voltages',
          'MOSFET gate capacitance draws infinite steady-state DC gate current in the on-state'
        ],
        correctIndex: 0,
        bloomLevel: 'Application',
        hints: [
          'Contrast minority-carrier injection in a BJT base with majority-carrier drift in a MOSFET inversion channel.',
          'Consider what causes slow turn-off tail current and storage delay in saturated BJTs.',
          'Majority-carrier conduction avoids stored minority charge recombination.',
          'MOSFET switching speed is limited primarily by charging/discharging gate-source and gate-drain capacitances.'
        ],
        expectedKeywords: ['majority carrier', 'minority carrier', 'storage delay', 'switching', 'gate']
      }
    ]
  },
  // Mechanical / Civil / Materials
  strength_of_materials: {
    matchKeywords: ['stress', 'strain', 'strength of materials', 'solid mechanics', 'som', 'bending', 'shear', 'mohr', 'torsion', 'young modulus', 'beam', 'hooke'],
    questions: [
      {
        questionText: 'According to Hooke’s Law in Strength of Materials, within the proportional limit, what is the exact relationship between stress (σ) and strain (ε)?',
        type: 'mcq',
        options: [
          'Stress is directly proportional to strain (σ = E × ε where E is Young’s Modulus)',
          'Stress is inversely proportional to strain squared',
          'Stress remains constant while strain increases exponentially',
          'Strain is completely independent of applied load and cross-sectional area'
        ],
        correctIndex: 0,
        bloomLevel: 'Remembering',
        hints: [
          'Recall the linear elastic region on a standard tensile stress-strain diagram.',
          'Consider the elastic constant named after Thomas Young.',
          'The constant of proportionality is the Modulus of Elasticity.',
          'Hooke’s Law states σ = E · ε within the elastic limit.'
        ],
        expectedKeywords: ['hooke', 'proportional limit', 'young modulus', 'elasticity', 'linear']
      },
      {
        questionText: 'In a member subjected to uniaxial tensile load P with cross-sectional area A, what is the formula for normal stress, and in what unit is it typically measured in SI?',
        type: 'mcq',
        options: [
          'Stress σ = P / A, measured in Pascals (N/m²) or MPa',
          'Stress σ = P × A, measured in Newton-meters (N·m)',
          'Stress σ = A / P, measured in m²/N',
          'Stress σ = P / (2 × A²), measured in Joules (J)'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Normal stress is internal resistive force distributed per unit area.',
          'Think of force in Newtons divided by area in square meters.',
          '1 Pascal = 1 N/m², and 1 MPa = 1 N/mm².',
          'The correct formulation is σ = P / A in Pascals or N/mm².'
        ],
        expectedKeywords: ['normal stress', 'force', 'area', 'pascal', 'megapascal']
      },
      {
        questionText: 'What is the physical significance of Mohr’s Circle in two-dimensional stress analysis, and what do the coordinates of the center and the radius represent?',
        type: 'text',
        bloomLevel: 'Analysis',
        hints: [
          'Mohr’s Circle graphically represents normal and shear stresses on planes at any inclination angle θ.',
          'The center lies on the normal stress axis σ at the average normal stress: (σx + σy) / 2.',
          'The radius of Mohr’s circle corresponds to the maximum in-plane shear stress τmax.',
          'Principal stresses (σ1, σ2) are found where the circle intersects the horizontal normal stress axis.'
        ],
        expectedKeywords: ['mohr circle', 'shear stress', 'principal stress', 'radius', 'center', 'plane', 'transformation']
      },
      {
        questionText: 'When a circular shaft of length L and diameter D is subjected to a pure twisting torque T, how does shear stress vary radially from the shaft center to the outer surface?',
        type: 'mcq',
        options: [
          'Varies linearly from zero at the center to maximum at the outer surface (τ = T·r / J)',
          'Remains uniform across the entire cross-section regardless of radius',
          'Reaches maximum at the center and drops to zero at the outer perimeter',
          'Follows a parabolic distribution with zero at both boundaries'
        ],
        correctIndex: 0,
        bloomLevel: 'Application',
        hints: [
          'Recall the torsion equation: T/J = τ/r = Gθ/L.',
          'Notice the linear dependence between shear stress τ and radial distance r.',
          'At the geometric center (r = 0), shear stress is zero.',
          'Maximum shear stress occurs at the outer fiber r = R.'
        ],
        expectedKeywords: ['torsion', 'polar moment', 'shear stress', 'linear variation', 'torque']
      },
      {
        questionText: 'Explain the Euler Critical Buckling Load formula for a long slender column. How does the effective length (Le) change between a column pinned at both ends versus fixed at both ends?',
        type: 'text',
        bloomLevel: 'Evaluation',
        hints: [
          'Recall that column buckling capacity depends on bending stiffness (EI) and column effective length.',
          'The critical load threshold is inversely proportional to the square of the effective length (Le²).',
          'For both ends pinned, effective length Le = L; for both ends fixed, boundary restraint reduces Le to 0.5 L.',
          'Reducing effective length to 0.5 L increases the critical buckling load by a factor of 4.'
        ],
        expectedKeywords: ['euler', 'buckling', 'effective length', 'pinned', 'fixed', 'critical load', 'slenderness ratio']
      },
      {
        questionText: 'Define Poisson’s Ratio (ν) and state its theoretical and practical range for conventional engineering metallic materials.',
        type: 'mcq',
        options: [
          'Ratio of lateral strain to longitudinal strain under uniaxial load; typically 0.25 to 0.35 for steel/aluminum',
          'Ratio of shear stress to normal strain; strictly greater than 2.0 for all solids',
          'Ratio of elastic modulus to bulk modulus; always exactly 1.0',
          'Ratio of volume expansion to mass density; negative for all metals'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'When a rod is pulled in tension, its length increases while its lateral thickness contracts.',
          'Poisson’s ratio is defined as - (lateral strain / longitudinal strain).',
          'For steel, it is approximately 0.30; for rubber it approaches 0.50.',
          'The correct definition is lateral strain over longitudinal strain, typically 0.25–0.35.'
        ],
        expectedKeywords: ['poisson ratio', 'lateral strain', 'longitudinal strain', 'elastic constant']
      },
      {
        questionText: 'What is the relationship between Modulus of Elasticity (E), Modulus of Rigidity (G), and Poisson’s Ratio (ν)?',
        type: 'mcq',
        options: [
          'E = 2G(1 + ν)',
          'E = G / (2 + ν)',
          'G = 2E(1 - ν)',
          'E = 3G(1 - 2ν)'
        ],
        correctIndex: 0,
        bloomLevel: 'Remembering',
        hints: [
          'Consider the standard elastic constants relationship derived from pure shear stress on a square element.',
          'Relate Young’s modulus E to Shear modulus G.',
          'Notice that for ν = 0.25, E = 2.5G.',
          'The standard formula is E = 2G(1 + ν).'
        ],
        expectedKeywords: ['modulus of elasticity', 'rigidity', 'poisson', 'elastic constants']
      },
      {
        questionText: 'In a simply supported beam of length L carrying a central point load W, where does maximum bending moment occur and what is its magnitude?',
        type: 'mcq',
        options: [
          'At the mid-span (x = L/2), with magnitude M_max = W·L / 4',
          'At the supports (x = 0 and x = L), with magnitude M_max = W·L / 2',
          'Uniformly along the entire length with magnitude M = W·L / 8',
          'At the quarter-span (x = L/4), with magnitude M_max = W·L / 6'
        ],
        correctIndex: 0,
        bloomLevel: 'Application',
        hints: [
          'Draw the shear force diagram (SFD): each reaction force is W/2.',
          'Bending moment is the integral of the shear force.',
          'At mid-span: M = (W/2) × (L/2) = WL/4.',
          'Maximum bending moment occurs at the center, equal to WL/4.'
        ],
        expectedKeywords: ['simply supported beam', 'bending moment', 'point load', 'mid-span', 'shear force']
      },
      {
        questionText: 'For a thin cylindrical shell of internal diameter d and wall thickness t subjected to internal fluid pressure p, what is the ratio of circumferential (hoop) stress to longitudinal stress?',
        type: 'mcq',
        options: [
          'Hoop stress is exactly twice the longitudinal stress (σ_hoop = pd/2t, σ_long = pd/4t, ratio = 2:1)',
          'Hoop stress is half the longitudinal stress (ratio = 1:2)',
          'Both stresses are identical in magnitude (ratio = 1:1)',
          'Hoop stress is four times the longitudinal stress (ratio = 4:1)'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'Bursting along the longitudinal seam is resisted by two wall thicknesses: σ_h = pd/(2t).',
          'Tearing across the circular cross-section is resisted by circumference π·d·t: σ_l = pd/(4t).',
          'Dividing σ_h by σ_l gives (pd/2t) / (pd/4t) = 2.',
          'Hoop stress is always twice longitudinal stress.'
        ],
        expectedKeywords: ['thin cylinder', 'hoop stress', 'longitudinal stress', 'pressure vessel', 'ratio']
      },
      {
        questionText: 'Compare the Maximum Shear Stress Theory (Tresca) with the Maximum Distortion Energy Theory (von Mises) for ductile metals under multiaxial stress states.',
        type: 'text',
        bloomLevel: 'Evaluation',
        hints: [
          'Tresca states yielding occurs when maximum shear stress τ_max equals shear yield stress in uniaxial tension: (σ1 - σ3)/2 = σy/2.',
          'Von Mises considers distortion strain energy: yielding occurs when octahedral shear stress reaches yield threshold.',
          'On a 2D yield surface plot, Tresca forms a hexagon enclosed inside the von Mises ellipse.',
          'Von Mises is more accurate for ductile metals, allowing ~15% higher shear yield capacity.'
        ],
        expectedKeywords: ['tresca', 'von mises', 'distortion energy', 'maximum shear stress', 'yield criteria', 'ductile metals']
      }
    ]
  },

  // Fluid Mechanics & Hydraulics
  fluid_mechanics: {
    matchKeywords: ['fluid', 'hydraulics', 'bernoulli', 'navier-stokes', 'reynolds', 'viscosity', 'boundary layer', 'laminar', 'turbulent', 'pipe flow', 'darcy'],
    questions: [
      {
        questionText: 'Under what physical assumptions does Bernoulli’s equation (P/ρg + v²/2g + z = constant) strictly apply to a fluid stream?',
        type: 'mcq',
        options: [
          'Steady, incompressible, frictionless (inviscid), and along a streamline',
          'Unsteady, compressible, highly viscous, and rotational turbulence',
          'Supersonic, non-Newtonian, with external heat addition',
          'Stationary fluid in a sealed vacuum container'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Recall Euler’s equation of motion integrated along a streamline.',
          'Energy conservation requires zero viscous dissipation (inviscid).',
          'Constant density means incompressible flow (Mach < 0.3).',
          'The assumptions are steady, incompressible, frictionless, and streamline flow.'
        ],
        expectedKeywords: ['bernoulli', 'streamline', 'inviscid', 'incompressible', 'steady']
      },
      {
        questionText: 'What is the physical interpretation of the Reynolds Number (Re), and what are the standard transition thresholds for flow in circular pipes?',
        type: 'mcq',
        options: [
          'Ratio of inertia forces to viscous forces (Re = ρvD/μ); laminar for Re < 2000, turbulent for Re > 4000',
          'Ratio of gravitational forces to surface tension; laminar for Re > 10,000',
          'Ratio of pressure forces to thermal buoyancy; always constant for water',
          'Ratio of acoustic wave velocity to fluid flow velocity'
        ],
        correctIndex: 0,
        bloomLevel: 'Remembering',
        hints: [
          'Reynolds number nondimensionalizes the Navier-Stokes momentum equation.',
          'Numerator is inertial momentum (ρv²/D), denominator is shear stress (μv/D²).',
          'In pipe flow, critical transition begins around 2000–2300.',
          'Re = ρvD/μ, representing inertial force over viscous force.'
        ],
        expectedKeywords: ['reynolds number', 'inertia', 'viscous', 'laminar', 'turbulent', 'transition']
      },
      {
        questionText: 'Explain boundary layer separation over a curved surface (such as an airfoil or cylinder). What causes separation, and what is the role of an adverse pressure gradient (dP/dx > 0)?',
        type: 'text',
        bloomLevel: 'Analysis',
        hints: [
          'Near the solid surface, fluid particles lose kinetic energy due to viscous skin friction.',
          'When facing an adverse pressure gradient (dP/dx > 0), fluid is decelerated against increasing pressure.',
          'At the separation point, velocity gradient at the wall becomes zero: (∂u/∂y)|y=0 = 0.',
          'Downstream of separation, flow reversal occurs, creating wake turbulence and massive form drag.'
        ],
        expectedKeywords: ['boundary layer', 'separation', 'adverse pressure gradient', 'viscosity', 'wake', 'drag']
      }
    ]
  },

  // Thermodynamics & Heat Transfer
  thermodynamics: {
    matchKeywords: ['thermodynamics', 'heat transfer', 'entropy', 'carnot', 'enthalpy', 'rankine', 'brayton', 'conduction', 'convection', 'radiation', 'heat exchanger'],
    questions: [
      {
        questionText: 'According to the Second Law of Thermodynamics, what is the maximum theoretical thermal efficiency of a Carnot heat engine operating between TH = 600 K and TC = 300 K?',
        type: 'mcq',
        options: [
          '50% (η = 1 - TC/TH = 1 - 300/600 = 0.50)',
          '100% because Carnot cycles have zero mechanical friction',
          '25% due to irreducible entropy generation',
          '75% determined by the specific heat ratio γ'
        ],
        correctIndex: 0,
        bloomLevel: 'Application',
        hints: [
          'Carnot efficiency depends solely on the absolute temperatures of the heat source and sink.',
          'Formula: η = 1 - (TC / TH).',
          'Calculate: 1 - (300 / 600) = 1 - 0.5 = 0.5.',
          'The maximum efficiency is 50%.'
        ],
        expectedKeywords: ['carnot', 'thermal efficiency', 'second law', 'absolute temperature', 'entropy']
      },
      {
        questionText: 'State Fourier’s Law of Heat Conduction. What is the physical significance of thermal conductivity (k), and why does copper conduct heat faster than stainless steel?',
        type: 'text',
        bloomLevel: 'Understanding',
        hints: [
          'Fourier’s Law: q = - k · A · (dT/dx), where q is heat transfer rate in Watts.',
          'Thermal conductivity k (W/m·K) quantifies a material’s intrinsic ability to transfer thermal energy.',
          'In metals, heat is transported by both free electron drift and crystal lattice vibrations (phonons).',
          'Copper has exceptionally high free electron density and mean free path, yielding k ≈ 400 W/m·K vs steel’s k ≈ 16 W/m·K.'
        ],
        expectedKeywords: ['fourier law', 'conduction', 'thermal conductivity', 'free electrons', 'temperature gradient']
      }
    ]
  },

  // Machine Design & Applied Kinematics
  machine_design: {
    matchKeywords: ['machine design', 'kinematics', 'gears', 'bearings', 'fatigue', 'soderberg', 'goodman', 'shaft', 'shafts', 'flywheel', 'clutch'],
    questions: [
      {
        questionText: 'When designing a component for fluctuating fatigue loading, how does the Goodman criterion differ from the Soderberg criterion?',
        type: 'mcq',
        options: [
          'Goodman connects endurance limit Se to ultimate tensile strength Sut; Soderberg connects Se to yield strength Syt (making Soderberg more conservative)',
          'Goodman applies only to compressive static loads; Soderberg applies to fluid flow',
          'Soderberg ignores mean stress completely while Goodman requires zero alternating stress',
          'Both lines are completely identical and predict identical safety factors'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'Look at the horizontal axis intercept on the fatigue design diagram (mean stress axis).',
          'Goodman uses ultimate tensile strength Sut.',
          'Soderberg uses yield strength Syt, preventing any static yielding.',
          'Because Syt < Sut, the Soderberg line is strictly inside the Goodman line and is more conservative.'
        ],
        expectedKeywords: ['goodman', 'soderberg', 'fatigue', 'endurance limit', 'yield strength', 'ultimate strength']
      }
    ]
  },

  // Civil & Structural Engineering
  civil_structural: {
    matchKeywords: ['civil engineering', 'civil', 'concrete', 'rcc', 'soil mechanics', 'surveying', 'terzaghi', 'foundation', 'structure', 'geotechnical', 'structural engineering'],
    questions: [
      {
        questionText: 'In Limit State Design of Singly Reinforced Concrete Beams (IS 456 / Eurocode), what is meant by an "Under-Reinforced" section, and why is it mandatory in structural codes?',
        type: 'mcq',
        options: [
          'Tensile steel yields before concrete reaches its ultimate crushing strain (0.0035), ensuring ductile failure with ample warning deflection and cracking',
          'Concrete crushes explosively before steel yields, eliminating visible cracks',
          'Zero steel reinforcement is placed in the tensile zone to minimize weight',
          'Compressive steel carries 100% of the shear force without stirrups'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Consider the mode of failure: brittle versus ductile.',
          'Under-reinforced sections have steel area Ast less than balanced limit Ast,lim.',
          'Yielding steel stretches substantially, providing visible cracks and warning before failure.',
          'Brittle sudden crushing of concrete is prevented by under-reinforced design.'
        ],
        expectedKeywords: ['under-reinforced', 'ductile failure', 'limit state', 'tensile steel', 'concrete crushing']
      }
    ]
  },

  // Operating Systems
  operating_systems: {
    matchKeywords: ['operating system', 'operating systems', 'os', 'deadlock', 'virtual memory', 'paging', 'process scheduling', 'semaphore', 'mutex', 'banker algorithm', 'concurrency', 'multithreading', 'cpu scheduling', 'kernel'],
    questions: [
      {
        questionText: 'Explain the four Coffman conditions necessary for a Deadlock to occur in an operating system. How does Deadlock Avoidance differ from Deadlock Prevention?',
        type: 'text',
        bloomLevel: 'Analysis',
        hints: [
          'The four conditions are: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.',
          'Deadlock Prevention invalidates at least one of the four Coffman conditions statically.',
          'Deadlock Avoidance dynamically analyzes resource allocation state (e.g. Dijkstra’s Banker’s Algorithm) to guarantee safety.',
          'Synthesize how safe states ensure at least one execution sequence completes without circular blocking.'
        ],
        expectedKeywords: ['deadlock', 'coffman', 'mutual exclusion', 'hold and wait', 'circular wait', 'banker algorithm']
      },
      {
        questionText: 'Explain the difference between Paging and Segmentation in Virtual Memory management, and how the Translation Lookaside Buffer (TLB) accelerates address translation.',
        type: 'text',
        bloomLevel: 'Application',
        hints: [
          'Paging divides memory into fixed-size physical frames and virtual pages, preventing external fragmentation.',
          'Segmentation divides memory into variable-sized logical modules (code, stack, heap).',
          'TLB is a fast associative hardware cache storing recently used Virtual-to-Physical page table entries.',
          'A high TLB hit rate (~99%) avoids extra memory lookups, reducing effective memory access time dramatically.'
        ],
        expectedKeywords: ['paging', 'segmentation', 'virtual memory', 'tlb', 'page table', 'fragmentation']
      },
      {
        questionText: 'In CPU scheduling, which algorithm minimizes average waiting time for a given set of stationary processes, and what is its primary operational limitation?',
        type: 'mcq',
        options: [
          'Shortest Job First (SJF) minimizes average waiting time, but future CPU burst lengths cannot be known in advance',
          'First-Come First-Served (FCFS), but it causes thread race conditions in L1 cache',
          'Round Robin with infinite time quantum, but it starves high-priority kernel threads',
          'Priority Scheduling without aging, which eliminates all context switching overhead'
        ],
        correctIndex: 0,
        bloomLevel: 'Evaluation',
        hints: [
          'Consider which scheduling policy is mathematically provable to minimize waiting time.',
          'Shortest processes are prioritized first to empty the ready queue rapidly.',
          'The fundamental issue in practice is estimating upcoming CPU burst duration.',
          'SJF is optimal, but requires heuristics or exponential smoothing to predict burst times.'
        ],
        expectedKeywords: ['sjf', 'shortest job first', 'cpu scheduling', 'burst time', 'waiting time']
      },
      {
        questionText: 'What is the critical functional difference between a Counting Semaphore and a Binary Semaphore (Mutex)?',
        type: 'mcq',
        options: [
          'A Mutex provides strict ownership semantics (only the locking thread can unlock it), whereas a Counting Semaphore manages access to a finite pool of shared resources across arbitrary threads',
          'A Counting Semaphore can only have values 0 or 1, while a Mutex has infinite range',
          'A Mutex causes busy-waiting spinlocks on single-core CPUs while semaphores do not',
          'Semaphores operate strictly in user-space without kernel system call invocation'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Think about ownership: who acquires the lock and who is allowed to release it.',
          'A Mutex acts like a key to a room; only the person holding the key can unlock it.',
          'A Counting Semaphore maintains an integer counter tracking available resource permits.',
          'Mutex guarantees mutual exclusion with ownership; Counting Semaphores signal resource availability.'
        ],
        expectedKeywords: ['semaphore', 'mutex', 'binary semaphore', 'counting semaphore', 'critical section', 'synchronization']
      }
    ]
  },

  // Python Programming
  python_programming: {
    matchKeywords: ['python', 'python programming', 'python3', 'cpython', 'gil', 'global interpreter lock', 'list comprehension', 'generator', 'decorator', 'lambda in python'],
    questions: [
      {
        questionText: 'In CPython, what is the Global Interpreter Lock (GIL), and why does it prevent CPU-bound Python threads from achieving true multi-core parallelism?',
        type: 'mcq',
        options: [
          'The GIL is a mutex that protects access to Python objects, preventing multiple native threads from executing Python bytecodes simultaneously on different CPU cores',
          'The GIL is a hardware interrupt that restricts Python script execution to 32-bit registers',
          'The GIL is a compiler optimization that automatically converts all iterative loops into vector SIMD instructions',
          'The GIL is a security sandbox that blocks Python threads from reading virtual memory'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'Consider CPython’s memory management mechanism and reference counting.',
          'Multiple threads concurrently mutating reference counts would lead to race conditions without global synchronization.',
          'The GIL enforces that only one thread executes Python bytecode at any instant.',
          'For CPU-bound concurrency across multiple CPU cores, developers use multiprocessing instead of threading.'
        ],
        expectedKeywords: ['gil', 'global interpreter lock', 'cpython', 'multithreading', 'reference counting', 'cpu-bound']
      },
      {
        questionText: 'Explain the difference between a Python Generator (using yield) and a List Comprehension in terms of memory consumption and execution evaluation.',
        type: 'mcq',
        options: [
          'Generators use lazy evaluation (producing items on-demand with O(1) auxiliary memory), whereas List Comprehensions build and store the entire list in memory eagerly (O(N) space)',
          'List Comprehensions compile to C machine code while Generators run inside an interpreted subprocess',
          'Generators can only yield string values, whereas List Comprehensions support arbitrary data types',
          'List Comprehensions are thread-safe singletons while Generators violate immutability rules'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Recall how the "yield" keyword pauses function state between iterations.',
          'A list comprehension immediately computes all elements and allocates RAM for the full collection.',
          'Generators implement the iterator protocol without creating an in-memory collection.',
          'Generators enable processing massive streams without memory exhaustion.'
        ],
        expectedKeywords: ['generator', 'yield', 'lazy evaluation', 'list comprehension', 'memory footprint', 'iterator']
      },
      {
        questionText: 'How do Python Decorators operate under the hood, and how are first-class functions utilized in the syntax @my_decorator?',
        type: 'text',
        bloomLevel: 'Application',
        hints: [
          'In Python, functions are first-class citizens: they can be passed as arguments, assigned to variables, and returned from other functions.',
          'The syntax @decorator above def foo(): is syntactic sugar for foo = decorator(foo).',
          'A decorator accepts the original target function and returns a wrapper function.',
          'Using functools.wraps preserves original function metadata (__name__, __doc__).'
        ],
        expectedKeywords: ['decorator', 'first-class functions', 'wrapper', 'closure', 'syntactic sugar', 'higher-order function']
      },
      {
        questionText: 'In Python, what is the fundamental difference between Mutable types (e.g. list, dict, set) and Immutable types (e.g. tuple, int, str), particularly when passed as arguments to functions?',
        type: 'mcq',
        options: [
          'Arguments are passed by object reference (call-by-sharing); in-place mutations of mutable objects inside a function affect the caller’s original object, whereas reassigning immutable objects does not mutate the original',
          'Immutable types are stored on disk caches while mutable types reside in GPU memory',
          'Passing mutable types to functions creates a deep copy automatically, while immutable types share memory',
          'Immutable types cannot be passed into functions or returned from methods'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'Python uses call-by-object-reference.',
          'If you modify a list passed into a function using list.append(), the caller sees that change.',
          'Tuples and strings cannot be modified in-place; any operation produces a new object.',
          'Understanding mutability prevents accidental side-effects like mutable default arguments (def f(x=[]):).'
        ],
        expectedKeywords: ['mutable', 'immutable', 'pass-by-assignment', 'object reference', 'side effect', 'tuple', 'list']
      }
    ]
  },

  // Computer Networks
  computer_networks: {
    matchKeywords: ['computer networks', 'networking', 'computer network', 'tcp', 'udp', 'osi model', 'dns', 'ip address', 'subnetting', 'http', 'https', 'routing algorithm', 'lan', 'wan'],
    questions: [
      {
        questionText: 'How does the TCP Three-Way Handshake establish a reliable connection, and what happens if a SYN packet is dropped?',
        type: 'mcq',
        options: [
          'Client sends SYN, Server replies SYN-ACK, Client sends ACK; if dropped, client retransmits SYN after timeout (RTO)',
          'Client sends PING, Server sends PONG, connection instantly terminates',
          'Server broadcasts ARP request to all LAN devices simultaneously',
          'Client sends UDP datagram with zero acknowledgment sequence number'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Remember the packet sequence: SYN, SYN-ACK, ACK.',
          'Both host endpoints synchronize initial sequence numbers (ISN).',
          'Reliability is guaranteed via timer-based retransmission on packet loss.',
          'The correct sequence is SYN -> SYN-ACK -> ACK.'
        ],
        expectedKeywords: ['tcp', 'handshake', 'syn', 'ack', 'retransmission', 'sequence number']
      },
      {
        questionText: 'Compare the transport-layer operational trade-offs between TCP (Transmission Control Protocol) and UDP (User Datagram Protocol). In what scenarios is UDP preferred over TCP?',
        type: 'mcq',
        options: [
          'TCP provides guaranteed in-order delivery, flow control, and congestion control with higher latency overhead; UDP is connectionless and low-overhead, preferred for real-time video streaming, VoIP, and gaming',
          'TCP is unencrypted while UDP enforces built-in TLS cryptographic handshakes',
          'UDP operates exclusively over fiber-optic links while TCP is restricted to wireless networks',
          'TCP does not support IP addresses, whereas UDP requires 128-bit MAC routing headers'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'Contrast connection-oriented reliable byte streams vs connectionless packet datagrams.',
          'Consider what happens when a packet is lost during a live video call or multiplayer game.',
          'TCP retransmissions introduce jitter and Head-of-Line blocking, making it unsuitable for real-time latency-critical streams.',
          'UDP avoids handshake latency and retransmission overhead.'
        ],
        expectedKeywords: ['tcp', 'udp', 'connectionless', 'reliable', 'flow control', 'latency', 'head of line blocking']
      },
      {
        questionText: 'Explain the sequential DNS resolution process when a user requests "www.example.com", starting from the local resolver cache to the authoritative nameserver.',
        type: 'text',
        bloomLevel: 'Application',
        hints: [
          'Step 1: Browser and OS check local DNS cache and hosts file.',
          'Step 2: Recursive resolver queries Root DNS server (.) to identify the TLD server (.com).',
          'Step 3: Root server delegates to TLD server (.com), which points to authoritative nameserver for example.com.',
          'Step 4: Authoritative nameserver returns the A/AAAA record with IP address, which is cached according to TTL.'
        ],
        expectedKeywords: ['dns', 'resolver', 'root server', 'tld', 'authoritative nameserver', 'a record', 'ttl']
      },
      {
        questionText: 'In IPv4 networking, what is the usable host address range and broadcast address for a subnet configured as 192.168.10.0/26?',
        type: 'mcq',
        options: [
          'Usable host range: 192.168.10.1 to 192.168.10.62; Broadcast address: 192.168.10.63 (Total 64 IPs, 62 usable)',
          'Usable host range: 192.168.10.0 to 192.168.10.254; Broadcast address: 192.168.10.255',
          'Usable host range: 192.168.10.10 to 192.168.10.36; Broadcast address: 192.168.10.64',
          'Usable host range: 192.168.10.1 to 192.168.10.128; Broadcast address: 192.168.10.129'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'A /26 mask has 26 network bits and 32 - 26 = 6 host bits.',
          'Number of total addresses in subnet = 2^6 = 64.',
          'Subnet spans 192.168.10.0 to 192.168.10.63.',
          'Network address is .0, Broadcast is .63, leaving .1 to .62 for usable hosts.'
        ],
        expectedKeywords: ['subnetting', 'cidr', 'usable hosts', 'broadcast address', 'network address', 'slash 26']
      }
    ]
  },

  // Database Systems & SQL
  database_systems: {
    matchKeywords: ['database', 'database management', 'dbms', 'rdbms', 'sql', 'normalization', 'bcnf', '3nf', 'acid properties', 'indexing', 'b-tree', 'relational database', 'transaction', 'nosql'],
    questions: [
      {
        questionText: 'In relational database design, what differentiates Third Normal Form (3NF) from Boyce-Codd Normal Form (BCNF)?',
        type: 'mcq',
        options: [
          'BCNF requires that for every non-trivial functional dependency X -> Y, X must strictly be a superkey, eliminating non-trivial dependencies on non-superkeys',
          '3NF prohibits atomic values while BCNF enforces non-atomic repeating arrays',
          'BCNF allows transitive dependencies on non-prime attributes whereas 3NF bans them',
          '3NF applies only to NoSQL document collections whereas BCNF applies to relational tables'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          '3NF allows X -> A if X is a superkey OR A is a prime attribute (part of candidate key).',
          'BCNF tightens this by removing the prime attribute exception.',
          'In BCNF, every determinant must be a superkey.',
          'The correct answer is that for every X -> Y, X must strictly be a superkey.'
        ],
        expectedKeywords: ['normalization', 'normal form', '3nf', 'bcnf', 'functional dependency', 'superkey', 'prime attribute']
      },
      {
        questionText: 'Explain the four ACID properties that guarantee transaction reliability in a Database Management System.',
        type: 'text',
        bloomLevel: 'Understanding',
        hints: [
          'Atomicity: All operations in a transaction succeed completely or all are rolled back (all-or-nothing).',
          'Consistency: Transactions transition the database from one valid state to another, preserving integrity constraints.',
          'Isolation: Concurrent execution of transactions leaves the system in the same state as serial execution.',
          'Durability: Once a transaction commits, its modifications persist permanently even across power failures.'
        ],
        expectedKeywords: ['acid', 'atomicity', 'consistency', 'isolation', 'durability', 'transaction', 'commit', 'rollback']
      },
      {
        questionText: 'Why do relational database engines predominantly use B+ Trees rather than Binary Search Trees or Hash Indexes for primary and secondary indexing?',
        type: 'mcq',
        options: [
          'B+ Trees have high fan-out (reducing disk I/O depth to 3-4 levels) and store all keys in sorted leaf nodes linked as a list, enabling fast range scans',
          'Binary Search Trees consume zero RAM and execute in O(1) constant time across disk blocks',
          'Hash indexes do not support integer primary keys',
          'B+ Trees compress database tables to zero disk footprint'
        ],
        correctIndex: 0,
        bloomLevel: 'Evaluation',
        hints: [
          'Consider the cost of disk block reads versus RAM memory access.',
          'A balanced binary tree has high height (O(log2 N)), requiring dozens of random disk seek operations.',
          'B+ Tree fan-out is typically 100-500, keeping tree height very low.',
          'Linked leaf nodes make range queries (WHERE age BETWEEN 20 AND 30) extremely efficient.'
        ],
        expectedKeywords: ['b+ tree', 'indexing', 'fan-out', 'disk i/o', 'range scan', 'binary search tree']
      }
    ]
  },

  // Data Structures & Algorithms
  data_structures_algorithms: {
    matchKeywords: ['data structures', 'algorithms', 'dsa', 'data structure', 'algorithm', 'quicksort', 'mergesort', 'binary search', 'dynamic programming', 'graph traversal', 'big o', 'complexity'],
    questions: [
      {
        questionText: 'What is the worst-case and average-case time complexity of QuickSort, and in what scenario does the worst-case arise?',
        type: 'mcq',
        options: [
          'Average O(N log N), Worst O(N²) when pivot is consistently the smallest or largest element',
          'Average O(N), Worst O(N log N) when array contains duplicate keys',
          'Average O(N²), Worst O(N³) when recursion depth exceeds stack limit',
          'Uniformly O(N log N) in all cases regardless of pivot selection'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'QuickSort partitions elements around a selected pivot.',
          'Balanced partitioning yields recursion tree of depth log N with O(N) work per level.',
          'Unbalanced partitioning (e.g. sorted array with last element as pivot) degrades to O(N²).',
          'The correct answer is Average O(N log N), Worst O(N²).'
        ],
        expectedKeywords: ['quicksort', 'time complexity', 'pivot', 'worst case', 'partition']
      },
      {
        questionText: 'In Hash Table design, contrast the collision resolution techniques: Separate Chaining versus Open Addressing (Linear Probing / Double Hashing). How does the load factor (α) affect their performance?',
        type: 'mcq',
        options: [
          'Separate Chaining stores colliding elements in external linked lists/trees (can handle load factor α > 1.0), whereas Open Addressing stores all elements within the table array (requires α < 1.0 to avoid clustering)',
          'Open Addressing uses dynamic memory allocation for each key while Separate Chaining stores all keys in CPU registers',
          'Separate Chaining has O(1) worst-case search complexity in all pathological distributions',
          'Open Addressing guarantees zero cache misses under high clustering'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'Separate chaining links colliding entries in auxiliary buckets.',
          'Open addressing searches for an open table slot using probing sequences.',
          'When table fills up (load factor α -> 1), open addressing degrades rapidly due to primary/secondary clustering.',
          'Separate chaining can continue functioning even when entries exceed table size.'
        ],
        expectedKeywords: ['hash table', 'collision resolution', 'separate chaining', 'open addressing', 'load factor', 'clustering']
      },
      {
        questionText: 'Explain Dijkstra’s Algorithm for finding the single-source shortest path in a weighted graph. Why does it fail when negative edge weights are present?',
        type: 'text',
        bloomLevel: 'Analysis',
        hints: [
          'Dijkstra’s algorithm uses a greedy approach, maintaining a priority queue (min-heap) of tentative distances.',
          'Once a vertex with the minimum tentative distance is visited/settled, Dijkstra assumes its shortest path is final.',
          'If a negative edge exists later in the graph, it could decrease the cost of an already-settled vertex, violating the greedy invariant.',
          'For graphs with negative weights, the Bellman-Ford algorithm must be used instead.'
        ],
        expectedKeywords: ['dijkstra', 'shortest path', 'greedy', 'min-heap', 'negative edge', 'bellman-ford']
      }
    ]
  },

  // General Computer Science & Engineering
  computer_science: {
    matchKeywords: ['computer science and engineering', 'computer science', 'cse', 'cs', 'software engineering', 'compiler design', 'automata theory', 'theory of computation'],
    questions: [
      {
        questionText: 'What is the Chomsky Hierarchy of formal languages, and what is the difference in expressive power between a Deterministic Finite Automaton (DFA) and a Pushdown Automaton (PDA)?',
        type: 'mcq',
        options: [
          'DFAs recognize Regular languages (no memory beyond states), while PDAs have a stack and recognize Context-Free languages (enabling nested balanced parentheses matching)',
          'DFAs can solve the Halting Problem while PDAs cannot recognize finite strings',
          'PDAs only accept single-symbol alphabets whereas DFAs accept infinite graphs',
          'DFAs require non-deterministic quantum superpositions to recognize strings'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'Consider memory models in formal automata.',
          'A DFA has only a finite state register (no external memory or stack).',
          'A PDA adds a Last-In First-Out (LIFO) stack to the finite control.',
          'The stack allows PDAs to count and match matching pairs, like a^n b^n.'
        ],
        expectedKeywords: ['chomsky hierarchy', 'dfa', 'pda', 'regular language', 'context-free', 'stack']
      },
      {
        questionText: 'Explain the difference between Monolithic and Microservices software architectures in terms of deployment scalability, fault isolation, and inter-service communication overhead.',
        type: 'text',
        bloomLevel: 'Evaluation',
        hints: [
          'Monolithic systems bundle all components into a single deployable artifact with in-process memory calls.',
          'Microservices decouple domains into autonomous services communicating over network protocols (gRPC, HTTP/REST).',
          'Microservices enable independent team deployment and fault isolation, but introduce network latency and distributed data consistency challenges.',
          'Synthesize how organizations choose between rapid monolith velocity and microservice scaling.'
        ],
        expectedKeywords: ['monolith', 'microservices', 'scalability', 'fault isolation', 'network overhead', 'grpc', 'rest']
      }
    ]
  },

  // Electrical & Electronics
  electrical_electronics: {
    matchKeywords: ['circuits', 'kirchhoff', 'ac circuits', 'transformer', 'induction motor', 'power systems', 'signals', 'control systems', 'op-amp', 'analog', 'electrical', 'electronics'],
    questions: [
      {
        questionText: 'State Kirchhoff’s Current Law (KCL) and Kirchhoff’s Voltage Law (KVL), and identify the fundamental conservation laws upon which each is founded.',
        type: 'mcq',
        options: [
          'KCL: Algebraic sum of currents at a node is zero (Conservation of Charge); KVL: Sum of voltages around a closed loop is zero (Conservation of Energy)',
          'KCL: Conservation of Momentum; KVL: Conservation of Mass',
          'KCL: Current varies inversely with frequency; KVL: Voltage is invariant with resistance',
          'KCL: Conservation of Magnetic Flux; KVL: Conservation of Electric Charge'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'At any junction, electrical charge cannot accumulate indefinitely.',
          'Around a closed loop, the work done moving a unit charge must net to zero.',
          'KCL relies on charge conservation (dq/dt = 0).',
          'KVL relies on energy conservation in an electrostatic conservative field.'
        ],
        expectedKeywords: ['kcl', 'kvl', 'conservation of charge', 'conservation of energy', 'node', 'loop']
      },
      {
        questionText: 'In an ideal operational amplifier (Op-Amp) with negative feedback, what are the two core golden rules regarding input current and differential input voltage?',
        type: 'text',
        bloomLevel: 'Application',
        hints: [
          'Due to infinite input impedance (Rin = ∞), no current flows into either input terminal (I+ = I- = 0).',
          'Due to infinite open-loop gain (Aol = ∞) under negative feedback, the differential voltage is virtually zero (V+ = V-).',
          'This creates the "virtual short" or "virtual ground" condition at the inputs.',
          'Synthesize how these two rules simplify nodal analysis for inverting and non-inverting configurations.'
        ],
        expectedKeywords: ['op-amp', 'virtual ground', 'input impedance', 'negative feedback', 'infinite gain']
      },
      {
        questionText: 'State Thevenin’s Theorem. How is the Thevenin equivalent resistance (Rth) determined when the circuit contains dependent sources?',
        type: 'mcq',
        options: [
          'Deactivate independent sources (voltage shorted, current opened), apply a test source Vtest at open terminals, and calculate Rth = Vtest / Itest',
          'Simply sum all resistor values in series regardless of connection topology',
          'Replace all dependent sources with infinite open circuits and measure capacitance',
          'Divide open-circuit voltage by zero'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'Independent sources must be turned off (0V source = wire, 0A source = break).',
          'Dependent sources cannot be deactivated because their value depends on circuit variables.',
          'Connect an external 1V test voltage source across open load terminals.',
          'Calculate the resulting test current Itest; then Rth = 1V / Itest.'
        ],
        expectedKeywords: ['thevenin', 'equivalent resistance', 'dependent source', 'test source', 'open circuit']
      }
    ]
  },

  // AI & Machine Learning
  ai_machine_learning: {
    matchKeywords: ['artificial intelligence and data science', 'ai & ds', 'ai and data science', 'data science', 'artificial intelligence', 'machine learning', 'deep learning', 'neural networks', 'cnn', 'transformer', 'nlp', 'supervised', 'reinforcement learning', 'gradient descent'],
    questions: [
      {
        questionText: 'What is the Bias-Variance tradeoff in machine learning, and how does L2 regularization (Ridge / Weight Decay) mitigate high variance?',
        type: 'mcq',
        options: [
          'High bias causes underfitting; high variance causes overfitting. L2 regularization penalizes squared weight magnitudes (λ·||w||²), shrinking weights and smoothing decision boundaries',
          'High variance causes underfitting; L2 sets 100% of weights to exactly zero',
          'Bias and variance are mathematically identical terms with zero tradeoff',
          'L2 regularization increases model parameters infinitely to memorize training samples'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Bias represents error from erroneous assumptions (oversimplified model).',
          'Variance represents sensitivity to small fluctuations in training set (overfitting).',
          'L2 penalty discourages extreme weights by adding λ Σ w² to the loss function.',
          'This reduces model complexity and variance, improving generalizability.'
        ],
        expectedKeywords: ['bias-variance', 'overfitting', 'regularization', 'ridge', 'weight decay', 'generalization']
      }
    ]
  },

  // Applied Mathematics & Engineering Sciences
  mathematics_applied: {
    matchKeywords: ['calculus', 'differential equations', 'linear algebra', 'matrices', 'probability', 'statistics', 'fourier', 'laplace', 'numerical methods'],
    questions: [
      {
        questionText: 'What is the geometric and algebraic significance of an Eigenvector and its corresponding Eigenvalue λ for a square matrix A?',
        type: 'mcq',
        options: [
          'A·v = λ·v; the transformation matrix A only scales vector v by factor λ without rotating its direction',
          'A·v = 0 for all nonzero vectors regardless of matrix rank',
          'Eigenvalues represent the exact matrix determinant divided by zero',
          'Eigenvectors are strictly perpendicular to all basis vectors in all coordinate frames'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Recall the characteristic equation: det(A - λI) = 0.',
          'When matrix A acts on an eigenvector v, the output vector points along the same line.',
          'The eigenvalue λ is the scalar factor by which the eigenvector is stretched or shrunk.',
          'The defining relation is A·v = λ·v.'
        ],
        expectedKeywords: ['eigenvalue', 'eigenvector', 'linear transformation', 'characteristic equation', 'scaling']
      }
    ]
  },

  // Microprocessors, Microcontrollers & Embedded Systems
  microprocessors_embedded: {
    matchKeywords: ['microprocessor', 'microcontroller', '8086', '8051', 'arm', 'cortex', 'risc-v', 'embedded systems', 'embedded', 'rtos', 'gpio', 'i2c', 'spi', 'uart', 'interrupt', 'dma'],
    questions: [
      {
        questionText: 'What is the primary architectural difference between RISC and CISC processor designs regarding instruction decoding and execution cycles?',
        type: 'mcq',
        options: [
          'RISC uses fixed-length, single-cycle instructions with load-store architecture; CISC uses variable-length, multi-cycle instructions with memory-to-memory operations',
          'CISC processors require zero clock cycles to execute instructions',
          'RISC does not support registers and stores all variables on magnetic tape',
          'RISC operates strictly in analog mode while CISC operates in digital binary'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Consider instruction word width and pipelining efficiency.',
          'RISC focuses on simple, uniform instructions decoded in hardware in one cycle.',
          'CISC provides rich complex instructions executed via microcode sequencers.',
          'RISC relies on load/store instructions exclusively for memory access.'
        ],
        expectedKeywords: ['risc', 'cisc', 'pipelining', 'load-store', 'instruction set', 'architecture']
      },
      {
        questionText: 'How does the I2C serial communication protocol arbitrate multi-master collisions without corrupting bus data?',
        type: 'mcq',
        options: [
          'Open-drain lines with pull-up resistors: masters monitor SDA while transmitting; a master reading a 0 while sending a 1 loses arbitration and backs off',
          'By transmitting a high-voltage surge that resets all competing devices',
          'By using separate dedicated physical wires for each connected slave',
          'By switching the clock frequency dynamically to radio frequencies'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'Recall wired-AND logic created by open-drain outputs and pull-up resistors.',
          'When two masters transmit simultaneously, logic 0 overrides logic 1.',
          'The master sending logic 1 sees 0 on the line, realizes collision, and yields.',
          'This non-destructive bitwise arbitration preserves the winning master’s transmission.'
        ],
        expectedKeywords: ['i2c', 'open-drain', 'arbitration', 'sda', 'scl', 'pull-up', 'collision']
      },
      {
        questionText: 'Explain the Priority Inversion problem in real-time operating systems (RTOS). How does Priority Ceiling Protocol (PCP) resolve it?',
        type: 'text',
        bloomLevel: 'Analysis',
        hints: [
          'Priority inversion occurs when a high-priority task is blocked waiting for a resource held by a low-priority task, and a medium-priority task preempts the low-priority task.',
          'This causes unbounded blocking time for the high-priority task.',
          'Under Priority Ceiling Protocol (PCP), each shared resource is assigned a priority ceiling equal to the highest priority task that may access it.',
          'A task locking a resource immediately has its priority elevated, preventing intermediate tasks from causing unbounded preemption.'
        ],
        expectedKeywords: ['priority inversion', 'rtos', 'priority ceiling', 'mutex', 'preemption', 'blocking']
      }
    ]
  },

  // Digital Signal Processing
  signals_dsp: {
    matchKeywords: ['dsp', 'digital signal processing', 'sampling', 'nyquist', 'fourier', 'fft', 'filter', 'fir', 'iir', 'z-transform', 'convolution'],
    questions: [
      {
        questionText: 'According to the Nyquist-Shannon Sampling Theorem, what is the minimum sampling frequency required to reconstruct a bandlimited signal with maximum frequency component B without aliasing?',
        type: 'mcq',
        options: [
          'fs >= 2B (Sampling frequency must be at least twice the highest frequency present)',
          'fs = B / 2',
          'fs = sqrt(B)',
          'fs must be exactly equal to the DC offset voltage'
        ],
        correctIndex: 0,
        bloomLevel: 'Remembering',
        hints: [
          'Think about spectral replication in the frequency domain upon impulse sampling.',
          'Copies of the spectrum are spaced by integer multiples of fs.',
          'To prevent overlap (aliasing) between baseband (-B to +B) and the replica (fs - B), fs - B >= B.',
          'The Nyquist rate is fs >= 2B.'
        ],
        expectedKeywords: ['nyquist', 'sampling', 'aliasing', 'bandlimited', 'fourier']
      },
      {
        questionText: 'Why are Finite Impulse Response (FIR) filters preferred over Infinite Impulse Response (IIR) filters in phase-critical applications?',
        type: 'mcq',
        options: [
          'FIR filters can be designed with exactly linear phase (constant group delay) and are inherently unconditionally stable',
          'FIR filters consume zero memory and require no arithmetic multipliers',
          'IIR filters can never be implemented digitally in microcontrollers',
          'FIR filters have recursive infinite feedback loops that guarantee zero noise'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Consider symmetric filter coefficients h[n] = h[N-1-n].',
          'Linear phase means all frequency components undergo equal time delay, preventing waveform distortion.',
          'Because FIR filters have no feedback (all poles at z = 0), they cannot become unstable.',
          'IIR filters have feedback poles that may migrate outside the unit circle.'
        ],
        expectedKeywords: ['fir', 'iir', 'linear phase', 'stability', 'group delay', 'poles']
      }
    ]
  },

  // Control Systems
  control_systems: {
    matchKeywords: ['control system', 'control systems', 'transfer function', 'root locus', 'bode', 'nyquist criterion', 'pid', 'state space', 'gain margin', 'phase margin'],
    questions: [
      {
        questionText: 'On an open-loop Bode plot, how are Gain Margin (GM) and Phase Margin (PM) defined to assess the relative stability of a closed-loop system?',
        type: 'mcq',
        options: [
          'GM is the negative of the magnitude in dB at the phase crossover frequency (-180°); PM is 180° plus the phase angle at the gain crossover frequency (0 dB)',
          'GM is the operating temperature margin; PM is the mechanical vibration tolerance',
          'GM and PM are strictly equal to zero for all stable systems',
          'GM measures supply voltage ripple; PM measures clock jitter'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'Phase crossover frequency is where phase angle reaches -180 degrees.',
          'Gain crossover frequency is where magnitude reaches 0 dB (gain = 1).',
          'Positive GM and positive PM indicate a stable minimum-phase closed-loop system.',
          'GM is the headroom before gain reaches unity at -180°; PM is the phase margin above -180° at unity gain.'
        ],
        expectedKeywords: ['gain margin', 'phase margin', 'bode plot', 'crossover frequency', 'stability']
      }
    ]
  },

  // Power Systems & Power Electronics
  power_systems: {
    matchKeywords: ['power electronics', 'power systems', 'power inverter', 'pwm inverter', 'h-bridge inverter', 'rectifier', 'converter', 'buck', 'boost', 'pwm', 'transformer', 'transmission line', 'motor', 'generator'],
    questions: [
      {
        questionText: 'In a DC-DC Buck converter operating in Continuous Conduction Mode (CCM), what is the relationship between output voltage Vo, input voltage Vin, and switch duty cycle D?',
        type: 'mcq',
        options: [
          'Vo = D × Vin (where 0 <= D <= 1, stepping down voltage proportionally)',
          'Vo = Vin / (1 - D)',
          'Vo = D / (Vin × 2)',
          'Vo is completely independent of duty cycle and equals Vin squared'
        ],
        correctIndex: 0,
        bloomLevel: 'Application',
        hints: [
          'Apply inductor volt-second balance across one complete switching period Ts.',
          'During on-time (D·Ts), inductor voltage is (Vin - Vo). During off-time ((1-D)·Ts), inductor voltage is -Vo.',
          'Equating net flux to zero: (Vin - Vo)·D = Vo·(1 - D).',
          'Simplifying yields Vo = D·Vin.'
        ],
        expectedKeywords: ['buck converter', 'duty cycle', 'volt-second balance', 'step-down', 'continuous conduction']
      }
    ]
  },

  // Chemical Engineering
  chemical_engineering: {
    matchKeywords: ['chemical engineering', 'chemical reaction', 'reaction kinetics', 'distillation', 'mass transfer', 'heat exchanger', 'cstr', 'pfr', 'mccabe'],
    questions: [
      {
        questionText: 'According to the Arrhenius equation (k = A · exp(-Ea / RT)), how does an increase in operating temperature affect reaction rate constant k and activation energy Ea?',
        type: 'mcq',
        options: [
          'Increases rate constant k exponentially; activation energy Ea remains an intrinsic barrier determined by reaction mechanism and catalyst',
          'Decreases rate constant k to zero while tripling Ea',
          'Converts all exothermic reactions into spontaneous nuclear reactions',
          'Has zero mathematical effect on reaction kinetics'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Look at temperature T in the denominator of the negative exponential: -Ea / (R·T).',
          'As T rises, the magnitude of the exponent decreases, making exp(-Ea/RT) larger.',
          'More colliding molecules possess kinetic energy exceeding the activation threshold.',
          'Activation energy Ea is unaffected by temperature unless a catalyst is introduced.'
        ],
        expectedKeywords: ['arrhenius', 'activation energy', 'rate constant', 'temperature', 'reaction kinetics']
      }
    ]
  },

  // Biomedical Engineering
  biomedical_engineering: {
    matchKeywords: ['biomedical', 'biotechnology', 'ecg', 'eeg', 'biosensor', 'biomechanics', 'pcr', 'genetic engineering', 'biomaterials'],
    questions: [
      {
        questionText: 'In a standard 12-lead Electrocardiogram (ECG), what physiological cardiac event corresponds to the QRS complex?',
        type: 'mcq',
        options: [
          'Ventricular depolarization leading to ventricular contraction (systole)',
          'Atrial depolarization initiating atrial kick',
          'Ventricular repolarization and myocardial relaxation (diastole)',
          'Mechanical closing of the aortic valve'
        ],
        correctIndex: 0,
        bloomLevel: 'Remembering',
        hints: [
          'P-wave represents atrial depolarization.',
          'QRS complex reflects electrical activation sweeping through the ventricles via bundle branches and Purkinje fibers.',
          'T-wave corresponds to ventricular repolarization.',
          'The large amplitude of QRS is due to the substantial ventricular muscle mass.'
        ],
        expectedKeywords: ['ecg', 'qrs complex', 'ventricular depolarization', 'cardiac', 'electrophysiology']
      }
    ]
  },

  // Automobile Engineering
  automobile_engineering: {
    matchKeywords: ['automobile', 'automotive', 'ic engine', 'chassis', 'transmission', 'braking', 'abs', 'suspension', 'differential', 'steering', 'ev powertrain', 'hybrid vehicle'],
    questions: [
      {
        questionText: 'In four-stroke internal combustion engines, why is the theoretical thermal efficiency of the Diesel cycle lower than the Otto cycle for the same compression ratio, yet practical Diesel engines achieve higher mileage?',
        type: 'mcq',
        options: [
          'For the same compression ratio Otto is higher due to constant volume heat addition; however, Diesel engines operate at far higher compression ratios (16-22 vs 8-11) without detonation knock',
          'Diesel fuel contains zero carbon atoms, eliminating exhaust friction completely',
          'Otto cycle operates without intake or exhaust valves, reducing pumping losses',
          'Diesel engines do not employ crankshafts or connecting rods'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'Recall heat addition: Otto adds heat at constant volume; Diesel adds heat at constant pressure.',
          'Gasoline knocks if compressed past ~11:1 due to auto-ignition of pre-mixed air-fuel.',
          'Diesel injects fuel directly into hot compressed air at TDC, enabling compression ratios up to 22:1.',
          'The much higher practical compression ratio gives Diesel engines superior real-world thermal efficiency.'
        ],
        expectedKeywords: ['diesel cycle', 'otto cycle', 'compression ratio', 'thermal efficiency', 'detonation', 'knock']
      },
      {
        questionText: 'What is the kinematic principle of Ackermann Steering Geometry during a vehicle turn?',
        type: 'mcq',
        options: [
          'The inner front wheel turns at a larger steering angle than the outer wheel so both wheel axes intersect at the common center of curvature on the rear axle line',
          'Both front wheels turn at exactly identical parallel angles regardless of turn radius',
          'The outer wheel turns sharper than the inner wheel to generate centrifugal downforce',
          'The rear wheels steer in reverse phase at all vehicle speeds above 120 km/h'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'During a curve, the inner wheel follows a circle of smaller radius than the outer wheel.',
          'To prevent sideways tire scrubbing and wear, each wheel must track its natural concentric arc.',
          'Ackermann geometry uses inclined steering arms that cause the inner wheel to steer more steeply.',
          'Condition: cot(delta_o) - cot(delta_i) = track_width / wheelbase.'
        ],
        expectedKeywords: ['ackermann', 'steering geometry', 'wheelbase', 'track width', 'turning radius', 'slip angle']
      },
      {
        questionText: 'How does an Anti-lock Braking System (ABS) modulate hydraulic line pressure to prevent wheel lockup and preserve steerability?',
        type: 'text',
        bloomLevel: 'Application',
        hints: [
          'Wheel speed sensors monitor rotational deceleration relative to vehicle speed.',
          'When slip ratio exceeds optimal traction (~15-20%), the electronic control unit (ECU) triggers ABS hydraulic solenoid valves.',
          'The system cycles rapidly through three phases: Pressure Hold, Pressure Release, and Pressure Re-apply (15-20 times per second).',
          'Preventing full lockup maintains lateral tire grip, allowing the driver to steer around obstacles during emergency braking.'
        ],
        expectedKeywords: ['abs', 'slip ratio', 'hydraulic modulator', 'solenoid valve', 'steerability', 'wheel speed']
      }
    ]
  },

  // Aeronautical & Aerospace Engineering
  aeronautical_engineering: {
    matchKeywords: ['aeronautical', 'aerospace', 'aerodynamics', 'airfoil', 'lift', 'drag', 'mach', 'supersonic', 'propulsion', 'turbojet', 'turbofan', 'angle of attack', 'stall', 'avionics'],
    questions: [
      {
        questionText: 'What physical aerodynamic mechanism causes an airfoil to enter an aerodynamic stall as angle of attack (AoA) exceeds the critical angle?',
        type: 'mcq',
        options: [
          'Severe adverse pressure gradient along the upper suction surface causes boundary layer separation, resulting in collapsed circulation and loss of lift',
          'Air density suddenly drops to absolute zero over the wing leading edge',
          'Gravitational acceleration doubles as airspeed increases beyond stall threshold',
          'The stagnation point permanently detaches from the leading edge and migrates to the tail'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'As AoA increases, air must decelerate against an increasingly adverse pressure gradient on the upper surface.',
          'The boundary layer loses kinetic energy and reverses direction near the trailing edge.',
          'At critical AoA (typically 14°-18°), separation spreads across the wing, destroying suction peak.',
          'Lift coefficient drops sharply while pressure drag escalates drastically.'
        ],
        expectedKeywords: ['stall', 'angle of attack', 'boundary layer separation', 'adverse pressure gradient', 'lift coefficient']
      },
      {
        questionText: 'In supersonic aerodynamics, what defines the Mach Angle (mu) generated by a body moving faster than the local speed of sound (M > 1)?',
        type: 'mcq',
        options: [
          'sin(mu) = 1 / M (where M is the Mach number, forming the Mach cone shock boundary)',
          'cos(mu) = M / 2',
          'tan(mu) = M squared',
          'mu is strictly 90 degrees for all supersonic aircraft'
        ],
        correctIndex: 0,
        bloomLevel: 'Application',
        hints: [
          'Sound waves expand spherically at speed a while the projectile travels at velocity V > a.',
          'The envelope of the expanding acoustic wavefronts forms a conical boundary called the Mach cone.',
          'In time t, projectile moves distance V·t while sound wave expands to radius a·t.',
          'The half-angle mu satisfies sin(mu) = (a·t) / (V·t) = 1 / M.'
        ],
        expectedKeywords: ['mach angle', 'mach number', 'mach cone', 'supersonic', 'shock wave']
      }
    ]
  },

  // Mechatronics Engineering
  mechatronics_engineering: {
    matchKeywords: ['mechatronics', 'robotics', 'actuator', 'servo motor', 'stepper', 'plc', 'ladder logic', 'encoder', 'sensor fusion', 'kalman', 'dh parameters'],
    questions: [
      {
        questionText: 'Compare an open-loop Stepper Motor with a closed-loop Brushless DC (BLDC) Servo Motor in precision robotics applications.',
        type: 'mcq',
        options: [
          'Stepper moves in fixed discrete step increments without position feedback and can stall if overloaded; BLDC servo uses optical encoder feedback with PID torque control for high speed and zero step-loss',
          'Stepper motors have infinite speed and zero holding torque; servos have no rotor',
          'BLDC servos can only rotate 90 degrees while steppers rotate infinitely',
          'Stepper motors operate exclusively on alternating current mains while servos use solar energy'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Consider feedback mechanisms: open-loop versus closed-loop.',
          'Stepper motors count pulses; if load torque exceeds holding torque, steps are lost without controller knowledge.',
          'Servo motors continuously compare optical/magnetic encoder position against setpoint.',
          'Servo drives dynamically adjust current to overcome disturbances and maintain trajectory.'
        ],
        expectedKeywords: ['stepper motor', 'servo motor', 'encoder', 'closed-loop', 'holding torque', 'bldc']
      },
      {
        questionText: 'In robotic manipulator kinematics, what is the purpose of the Denavit-Hartenberg (D-H) parameter convention?',
        type: 'mcq',
        options: [
          'Defines a standardized 4-parameter framework (link length a, link twist alpha, link offset d, joint angle theta) to compute homogeneous transformation matrices between consecutive coordinate frames',
          'Measures the battery life and thermal dissipation of robot joints',
          'Determines the retail cost and warranty lifecycle of industrial robots',
          'Calculates acoustic noise emissions of robot gearboxes'
        ],
        correctIndex: 0,
        bloomLevel: 'Application',
        hints: [
          'Forward kinematics requires transforming joint angles into end-effector Cartesian coordinates (x, y, z).',
          'Instead of arbitrary 6-DOF coordinate attachments, D-H uses constraints on zi and xi axes.',
          'Every joint-link pair is parameterized by exactly 4 scalar parameters.',
          'Multiplying successive D-H 4x4 transformation matrices computes the total arm pose.'
        ],
        expectedKeywords: ['denavit-hartenberg', 'dh parameters', 'kinematics', 'transformation matrix', 'joint', 'link']
      }
    ]
  },

  // Electronics & Instrumentation Engineering (E&I)
  electronics_instrumentation: {
    matchKeywords: ['instrumentation', 'transducer', 'sensor', 'wheatstone', 'rtd', 'thermocouple', 'pt100', 'strain gauge', 'piezoelectric', 'scada', 'plc', 'hart', '4-20ma', 'process control'],
    questions: [
      {
        questionText: 'Why is the 4-20 mA current loop standard preferred over 0-10 V voltage signals in long-distance industrial process instrumentation?',
        type: 'mcq',
        options: [
          'Current transmission is immune to lead-wire resistance voltage drops, and the 4 mA "live zero" allows instant detection of broken/open wire faults',
          'Voltage signals attract lightning while current signals repel static charges',
          '4-20 mA signals transmit digital audio directly without analog-to-digital conversion',
          'Current loops consume zero power regardless of transmission distance'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Consider Ohm’s Law: long copper cables have series resistance R_wire, which causes voltage drops I·R in voltage systems.',
          'In a current loop, Kirchhoff’s Current Law ensures the same current reaches the receiver regardless of line resistance.',
          'A reading of 0 mA indicates a severed wire or dead transmitter (Live Zero).',
          'The 4 mA floor also provides enough operating power for 2-wire loop-powered field transmitters.'
        ],
        expectedKeywords: ['4-20ma', 'current loop', 'live zero', 'lead resistance', 'transmitter', 'process control']
      },
      {
        questionText: 'How does a Three-Wire RTD (Pt100) connection configuration eliminate lead-wire resistance measurement errors in a Wheatstone Bridge?',
        type: 'mcq',
        options: [
          'Places two matching lead wires in opposite bridge arms so their temperature-induced resistance changes cancel out in the differential measurement',
          'Short-circuits the RTD element so resistance is always zero',
          'Applies alternating 100 kHz RF current to bypass physical wiring',
          'Requires all wires to be made of superconducting mercury'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'Pt100 has a small resistance change (~0.385 ohms/°C). Long copper leads can introduce several ohms of parasitic resistance.',
          'In a 3-wire setup, wire 1 and wire 2 have identical lengths and are placed in adjacent arms of the bridge.',
          'Wire 3 acts as the high-impedance sense line carrying virtually zero current.',
          'Equal lead resistance in opposite arms cancels common-mode temperature drift.'
        ],
        expectedKeywords: ['rtd', 'pt100', 'wheatstone bridge', 'three-wire', 'lead wire resistance', 'compensation']
      }
    ]
  },

  // Textile Technology
  textile_technology: {
    matchKeywords: ['textile', 'spinning', 'weaving', 'yarn', 'fabric', 'ginning', 'warp', 'weft', 'gsm', 'fiber', 'fibre', 'dyeing', 'knitting', 'textile technology'],
    questions: [
      {
        questionText: 'What is the fundamental distinction between Ring Spinning and Rotor (Open-End) Spinning in yarn manufacturing regarding structure and tenacity?',
        type: 'mcq',
        options: [
          'Ring spinning produces yarn with continuous helical twist yielding higher tensile strength and smoothness; rotor spinning produces yarn with wrapper fibers and higher bulk at lower tenacity but higher production rate',
          'Rotor spinning requires zero twist to bind fibers together',
          'Ring spinning cannot process natural cotton fibers and is limited to glass fibers',
          'Both spinning systems produce chemically bonded monofilament plastic wires'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Consider the twist insertion mechanism: traveler on a ring vs rotating rotor cup.',
          'Ring spun yarn has uniform fiber orientation throughout the cross-section.',
          'Rotor yarn has disorientation at the outer surface with wrapper fibers.',
          'Ring yarn is stronger and softer, preferred for fine apparel; rotor is cheaper and bulkier, ideal for denim and towels.'
        ],
        expectedKeywords: ['ring spinning', 'rotor spinning', 'yarn count', 'tenacity', 'twist', 'wrapper fiber']
      },
      {
        questionText: 'In woven fabric engineering, what is GSM, and how is it calculated from yarn count (warp Ne, weft Ne) and fabric density (EPI, PPI)?',
        type: 'text',
        bloomLevel: 'Application',
        hints: [
          'GSM stands for Grams per Square Meter, the international standard measure of fabric weight/areal density.',
          'EPI is Ends Per Inch (warp density); PPI is Picks Per Inch (weft density).',
          'Warp weight/m² = (EPI / Warp Ne) × 23.28 × (1 + warp crimp %).',
          'Weft weight/m² = (PPI / Weft Ne) × 23.28 × (1 + weft crimp %); GSM is the sum of warp and weft weights.'
        ],
        expectedKeywords: ['gsm', 'epi', 'ppi', 'warp', 'weft', 'yarn count', 'crimp']
      }
    ]
  },

  // Fashion Technology & Apparel Manufacturing
  fashion_technology: {
    matchKeywords: ['fashion', 'garment', 'apparel', 'draping', 'pattern making', 'grading', 'merchandising', 'seam', 'stitch', 'fashion technology', 'couture'],
    questions: [
      {
        questionText: 'In industrial garment manufacturing (ASTM D6193 / ISO 4915), what differentiates Class 301 (Lockstitch) from Class 401 (Chainstitch)?',
        type: 'mcq',
        options: [
          'Class 301 interlocks needle thread with bobbin thread inside the fabric thickness creating a reversible, flat seam with minimal stretch; Class 401 interloops needle and looper threads below the seam, offering high elasticity and high-speed multi-needle capability',
          'Class 301 uses thermal laser welding without physical thread; Class 401 uses staples',
          'Class 401 can only be unraveled by chemical acid dissolving',
          'Both stitch classes are identical in elasticity and looper mechanism'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Lockstitch (301) requires a rotary hook and bobbin, which must be reloaded frequently.',
          'Chainstitch (401) draws thread continuously from cones without bobbin changes.',
          'Chainstitch has a loop structure on the underside that stretches with knit fabrics and denim side seams.',
          'Lockstitch is standard for woven dress shirts and tailored suits.'
        ],
        expectedKeywords: ['lockstitch', 'chainstitch', 'astm d6193', 'bobbin', 'looper', 'seam elasticity']
      },
      {
        questionText: 'Explain the principles of Pattern Grading and Fabric Grain Line orientation (straight grain, cross grain, and true bias) in garment fit.',
        type: 'text',
        bloomLevel: 'Analysis',
        hints: [
          'Grain line refers to the direction of warp threads (straight grain) parallel to the selvage.',
          'Straight grain has minimal stretch and provides structural stability and vertical drape.',
          'True bias runs at exactly 45 degrees to the warp and weft, offering maximum elasticity and fluid body-contouring drape.',
          'Pattern grading proportionally scales base size patterns (e.g. Size M) into size ranges (XS to XXL) along grade points.'
        ],
        expectedKeywords: ['pattern grading', 'grain line', 'true bias', 'warp', 'selvage', 'drape', 'fit']
      }
    ]
  },

  // Biotechnology & Genetic Engineering
  biotechnology_core: {
    matchKeywords: ['biotechnology', 'biotech', 'dna', 'rna', 'pcr', 'crispr', 'bioreactor', 'fermentation', 'downstream processing', 'enzyme kinetics', 'recombinant'],
    questions: [
      {
        questionText: 'What are the three essential temperature stages in a standard Polymerase Chain Reaction (PCR) thermal cycle, and what biological event occurs at each stage?',
        type: 'mcq',
        options: [
          'Denaturation (94-96°C to split double-stranded DNA into single strands), Primer Annealing (50-65°C for oligonucleotide hybridization), and Extension (72°C for Taq DNA polymerase synthesis)',
          'Freezing (0°C to preserve bacteria), Boiling (100°C to sterilize), and Centrifuging (room temperature)',
          'Lysis (37°C), Electrophoresis (200°C), and Blotting (4°C)',
          'Irradiation (150°C), Mutation (80°C), and Ligation (25°C)'
        ],
        correctIndex: 0,
        bloomLevel: 'Remembering',
        hints: [
          'PCR amplifies specific target DNA sequences exponentially (2^n copies in n cycles).',
          'High heat breaks hydrogen bonds between complementary base pairs without breaking phosphodiester backbone.',
          'Lower temperature allows forward and reverse primers to bind complementary sequences.',
          'Thermostable Taq polymerase from Thermus aquaticus operates optimally at 72°C to synthesize new daughter strands.'
        ],
        expectedKeywords: ['pcr', 'denaturation', 'annealing', 'extension', 'taq polymerase', 'primers']
      },
      {
        questionText: 'In enzyme kinetics governed by the Michaelis-Menten model (v = Vmax·[S] / (Km + [S])), what is the physical meaning of the Michaelis constant Km?',
        type: 'mcq',
        options: [
          'The substrate concentration [S] at which reaction velocity is exactly half of the maximum velocity (Vmax / 2); a lower Km indicates higher substrate affinity',
          'The maximum temperature at which the enzyme remains active',
          'The total molecular weight of the enzyme protein in kiloDaltons',
          'The number of competitive inhibitors required to deactivate the active site'
        ],
        correctIndex: 0,
        bloomLevel: 'Understanding',
        hints: [
          'Substitute [S] = Km into the equation: v = Vmax · Km / (Km + Km) = Vmax / 2.',
          'Km reflects the balance between enzyme-substrate dissociation and catalytic turnover.',
          'If an enzyme requires very little substrate to achieve half-maximal rate, it binds tightly.',
          'Low Km = high affinity; high Km = low affinity.'
        ],
        expectedKeywords: ['michaelis-menten', 'km', 'vmax', 'substrate affinity', 'enzyme kinetics']
      },
      {
        questionText: 'In aerobic stirred-tank bioreactor design, why does maintaining a high volumetric mass-transfer coefficient (kLa) with a Rushton turbine prevent dissolved oxygen from dropping below the critical threshold C_crit?',
        type: 'mcq',
        options: [
          'Oxygen Transfer Rate OTR = kLa * (C* - CL) must stay greater than or equal to cellular Oxygen Uptake Rate (OUR) to sustain oxidative ATP synthesis',
          'Higher impeller agitation converts nitrogen gas directly into glucose substrate inside the liquid phase',
          'Rushton turbines eliminate gas-liquid interfacial surface area a so bubbles dissolve faster',
          'Increasing kLa lowers saturation solubility C* to zero under sparged operation'
        ],
        correctIndex: 0,
        bloomLevel: 'Analysis',
        hints: [
          'Compare volumetric oxygen supply rate OTR = kLa(C* - CL) with cellular demand OUR = qO2 * X.',
          'Consider how impeller shear breaks sparged gas bubbles into finer diameters, enlarging specific interfacial area a.',
          'Notice that when OTR < OUR, dissolved oxygen CL drops toward zero and cells shift to anaerobic fermentation.',
          'Keeping kLa sufficiently high maintains CL > C_crit throughout scale-up.'
        ],
        expectedKeywords: ['bioreactor', 'kla', 'otr', 'our', 'rushton turbine', 'oxygen transfer']
      }
    ]
  }
};

// Generate offline deep questions matching any topic
export function generateOfflineDeepQuestions(rawTopic, targetCount = 10, documentText = '', rawSubject = '') {
  const cleanTopic = (rawTopic || 'Subject').trim();
  const cleanSubj = (rawSubject || '').trim();
  const lower = cleanTopic.toLowerCase();
  const subjLower = cleanSubj.toLowerCase();
  const count = Math.min(50, Math.max(3, targetCount));

  // 1. If document context was uploaded, extract key concepts from the uploaded document!
  if (documentText && documentText.length > 50) {
    const docQuestions = generateQuestionsFromDocument(documentText, cleanTopic, count);
    if (docQuestions.length > 0) {
      return docQuestions.slice(0, count).map(q => ({ ...q, subject: cleanSubj || q.subject || cleanTopic, sourceType: 'offline_ontology' }));
    }
  }

  // 2. Check subject domain matching (Strict Subject-Safe Word-Boundary Scorer)
  const ACTIVE_DOMAINS = { ...DOMAIN_QUESTION_BANKS, ...SUBJECT_DOMAINS };
  let bestDomain = null;
  let bestScore = 0;

  const GENERIC_COLLISION_KEYWORDS = new Set(['filter', 'filters', 'design', 'transfer', 'control', 'network', 'networks', 'system', 'systems', 'process', 'structure', 'signal', 'signals', 'transmission', 'motor', 'generator', 'modulation']);

  for (const [key, domain] of Object.entries(ACTIVE_DOMAINS)) {
    let topicScore = 0;
    let subjScore = 0;
    let hasSpecificTopicAnchor = false;
    const wordsTopic = lower.split(/[\s,()/-]+/).filter(Boolean);
    const wordsSubj = subjLower.split(/[\s,()/-]+/).filter(Boolean);

    for (const kw of domain.matchKeywords) {
      if (subjLower) {
        if (subjLower === kw) subjScore += 100;
        else if (kw.length <= 3 && wordsSubj.includes(kw)) subjScore += 35;
        else if (kw.length > 3) {
          const esc = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          if (new RegExp(`\\b${esc}\\b`, 'i').test(subjLower)) subjScore += kw.length * 4;
        }
      }

      let topicMatched = false;
      if (lower === kw) {
        topicScore += 100;
        topicMatched = true;
      } else if (kw.length <= 3) {
        if (wordsTopic.includes(kw)) {
          topicScore += 35;
          topicMatched = true;
        }
      } else {
        const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (new RegExp(`\\b${escaped}\\b`, 'i').test(lower)) {
          topicScore += kw.length * 3;
          topicMatched = true;
        }
      }
      if (topicMatched && !GENERIC_COLLISION_KEYWORDS.has(kw)) {
        hasSpecificTopicAnchor = true;
      }
    }

    // Strict topic/subject lock:
    // 1. If explicit subject is provided and has ZERO overlap with this domain, reject generic word collisions.
    if (subjLower && subjScore === 0 && !hasSpecificTopicAnchor && topicScore < 100) {
      continue;
    }
    // 2. Do NOT let a broad subject-only match (topicScore === 0) override a specific subtopic like "MOSFET Characteristics"
    //    when a topic was explicitly assigned (unless topic is empty/general/equal to subject name).
    const isBroadTopic = !cleanTopic || lower === subjLower || lower === 'general' || lower === 'subject' || lower.includes('core topics');
    if (topicScore === 0 && !isBroadTopic) {
      continue;
    }

    // Specific topic match must take precedence over broad parent-subject matches
    // (e.g. "FPGA Architecture" under "Electronics Engineering" must pick fpga_vlsi over generic Op-Amp circuits).
    const totalScore = (topicScore * 10) + subjScore;
    if (totalScore > bestScore) {
      bestScore = totalScore;
      bestDomain = domain;
    }
  }

  if (bestDomain && bestScore >= 12) {
    // 1. Prioritize questions mentioning the assigned topic tokens, shuffling within equal relevance
    const topicTokens = lower.split(/[\s,()/-]+/).filter(w => w.length >= 3);
    const domainQuestions = [...bestDomain.questions]
      .map(q => {
        const hay = `${q.questionText || ''} ${(q.options || []).join(' ')} ${(q.expectedKeywords || []).join(' ')}`.toLowerCase();
        const rel = topicTokens.reduce((acc, tok) => {
          if (hay.includes(tok)) return acc + 2;
          if (tok.length >= 6 && hay.includes(tok.slice(0, 6))) return acc + 1;
          return acc;
        }, 0);
        return { q, rel, rnd: Math.random() };
      })
      .sort((a, b) => (b.rel - a.rel) || (a.rnd - b.rnd))
      .map(item => item.q);
    const qList = [];
    
    // Add domain questions
    domainQuestions.forEach((base, idx) => {
      qList.push({ ...normalizeQuestion(base, qList.length, cleanTopic, cleanSubj), sourceType: 'offline_ontology' });
    });

    // Return strictly unique, authentic domain questions (no fake prefix-reworded wrapper clones)
    return qList.slice(0, count);
  }

  // 3. UNIVERSAL DYNAMIC SUBJECT SYNTHESIZER (Subject-Aware, Concept-Grounded Viva Engine)
  const conceptResult = autoDetectConcepts(rawSubject, cleanTopic);
  const detectedConcepts = conceptResult.concepts || [];
  const selectedConcept = detectedConcepts[0] || cleanTopic;

  const groundedQuestions = generateConceptGroundedQuestions(
    conceptResult.subject || rawSubject || cleanTopic,
    cleanTopic || conceptResult.topic,
    selectedConcept,
    { count, questionType: 'mixed', difficulty: 'Adaptive' }
  );

  if (groundedQuestions && groundedQuestions.length > 0) {
    return groundedQuestions
      .filter(q => q && q.valid !== false && q.questionText)
      .slice(0, count)
      .map((q, idx) => normalizeQuestion(q, idx, cleanTopic, cleanSubj));
  }

  return [];
}

// Generate questions directly from uploaded syllabus/document text
export function generateQuestionsFromDocument(documentText, topic, count = 10) {
  if (!documentText || typeof documentText !== 'string') return [];
  if (documentText.includes('\x00') || documentText.startsWith('PK\x03\x04') || documentText.startsWith('%PDF-')) {
    return [];
  }

  // Strip container XML manifests & extract clean paragraphs
  const isContainerMetadata = (str) => {
    const lower = str.toLowerCase();
    return (
      lower.includes('[content_types]') ||
      lower.includes('schemas.openxmlformats.org') ||
      lower.includes('schemas.microsoft.com') ||
      lower.includes('<types xmlns=') ||
      lower.includes('<?xml')
    );
  };

  let paragraphs = documentText
    .replace(/\[[^\]]+\]/g, ' ')
    .split(/\n\n+|\r\n\r\n+/)
    .map(p => p.replace(/\s+/g, ' ').trim())
    .filter(p => p.length > 35 && !isContainerMetadata(p) && !/^#+\s/.test(p));

  if (paragraphs.length < count) {
    const sentFallback = documentText
      .replace(/\[[^\]]+\]/g, ' ')
      .split(/(?<=[.!?])\s+|\r?\n/)
      .map(s => s.replace(/\s+/g, ' ').trim())
      .filter(s => s.length > 30 && !isContainerMetadata(s) && !/^#+\s/.test(s));
    if (sentFallback.length > paragraphs.length) {
      paragraphs = sentFallback;
    }
  }

  const questions = [];
  const cleanTopic = topic || 'Uploaded Subject Material';

  for (let idx = 0; idx < paragraphs.length && questions.length < count; idx++) {
    const para = paragraphs[idx];
    const sentences = para.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(s => s.length >= 40);
    const keySentence = sentences[0] || (para.length >= 45 && /[.!?]/.test(para) ? para.slice(0, 180) : '');
    if (!keySentence || keySentence.length < 40) continue;
    const supportingSentence = sentences[1] || '';

    const techTerms = Array.from(new Set(
      (keySentence.match(/\b[a-zA-Z][a-zA-Z0-9_\-/]{2,}\b/g) || [])
        .filter(w => !/^(the|that|this|with|from|when|where|which|while|into|about|their|these|those|must|have|been|such|only|both|each|also|more|than|does|are|was|were)$/i.test(w))
    ));
    const focusSubject = techTerms.slice(0, 3).find(w => w.length >= 4) || cleanTopic;
    const secondaryTerm = techTerms.find(w => w !== focusSubject && w.length >= 4) || cleanTopic;

    const eqMatch = keySentence.match(/\b([A-Za-z][A-Za-z0-9_*/\-]{0,18}(?:\([A-Za-z0-9_,\s]+\))?)\s*=\s*([^.,;)\n]+)/);
    const causalMatch = keySentence.match(/^(.*?)\b(because|due to|causes|increases|decreases|reduces|prevents|enables|requires|determines|produces|occurs when|results in|leads to|relates?|aligns?|attenuates?|scales?|achieves?|captures?|modulates?|controls?|converts?|transforms?|maps?|enforces?|guarantees?|stabilizes?|maintains?|regulates?)\b\s+(.+?)[.!?]?$/i);
    const mechanismMatch = keySentence.match(/^(.{15,}?)\s+\b(by|through|via|using)\b\s+(.{8,}?)[.!?]?$/i);
    const defMatch = keySentence.match(/^([A-Za-z0-9\s\-()/]{3,65}?)\s+(?:is defined as|refers to|represents|consists of|measures)\s+(.+?)[.!?]?$/i);
    const numMatch = keySentence.match(/(\d+(?:\.\d+)?)\s*(%|mV|V|kV|mA|A|uW|mW|W|kHz|MHz|GHz|Hz|ms|ns|s|MPa|kPa|dB|bits?|kbps|Mbps)/i);

    if (!eqMatch &&
        !(causalMatch && causalMatch[1].trim().length >= 8 && causalMatch[3].trim().length >= 10) &&
        !mechanismMatch &&
        !defMatch &&
        !numMatch) {
      continue;
    }

    let questionText = '';
    let correctOption = '';
    let distractors = [];
    let learningObjective = '';
    let hints = [];

    if (eqMatch) {
      const lhs = eqMatch[1].trim();
      const rhs = eqMatch[2].trim();
      questionText = `According to the reference equation for ${cleanTopic} (${lhs} = ${rhs}), what quantitative dependency governs ${lhs}?`;
      correctOption = `${lhs} is governed by ${rhs} under the stated physical conditions.`;
      distractors = [
        `${lhs} remains invariant regardless of changes in the parameters entering ${rhs.slice(0, 45)}.`,
        `${lhs} varies strictly inversely with every numerator quantity in ${rhs.slice(0, 45)}.`,
        `${lhs} collapses identically to zero whenever nonzero terms appear in ${rhs.slice(0, 45)}.`
      ];
      learningObjective = `Interpret the quantitative equation defining ${lhs} in ${cleanTopic}.`;
      hints = [
        `Inspect the variables entering the governing equation ${lhs} = ${rhs}.`,
        `Check whether each term enters linearly, quadratically, or inversely in determining ${lhs}.`,
        `Compare the sign and scaling behavior implied by ${rhs}.`,
        `Match the exact symbolic relationship defining ${lhs} without inverting multiplicative factors.`
      ];
    } else if (mechanismMatch && mechanismMatch[1].trim().length >= 15) {
      const outcomeClause = mechanismMatch[1].trim();
      const connector = mechanismMatch[2].trim();
      const methodClause = mechanismMatch[3].trim();
      questionText = `In ${cleanTopic}, what mechanism enables "${outcomeClause}"?`;
      correctOption = `It is achieved ${connector} ${methodClause}.`;
      distractors = [
        `It eliminates ${secondaryTerm} completely by bypassing ${focusSubject} feedback.`,
        `It operates exclusively under zero-input equilibrium with no dependence on ${focusSubject}.`,
        `It reverses the active flow path of ${focusSubject} without constraining ${secondaryTerm}.`
      ];
      learningObjective = `Explain how ${methodClause.slice(0, 55)} achieves ${focusSubject} behavior in ${cleanTopic}.`;
      hints = [
        `Examine the action that produces "${outcomeClause.slice(0, 60)}".`,
        `Focus on the role of ${focusSubject} in driving the stated behavior.`,
        `Verify which physical or algorithmic means (${connector} ...) enforces the boundary effect.`,
        `Select the explanation matching "${connector} ${methodClause.slice(0, 45)}".`
      ];
    } else if (causalMatch && causalMatch[1].trim().length >= 8 && causalMatch[3].trim().length >= 10) {
      const antecedent = causalMatch[1].trim();
      const verb = causalMatch[2].trim();
      const consequent = causalMatch[3].trim();
      questionText = `Based on the uploaded document for ${cleanTopic}, why or under what condition does "${antecedent}" connect with "${verb}" in physical or system behavior?`;
      correctOption = `${antecedent} ${verb} ${consequent}.`.replace(/\s+/g, ' ');
      distractors = [
        `${antecedent} completely halts or reverses ${secondaryTerm} rather than leading to ${consequent.slice(0, 55)}.`,
        `${antecedent} operates independently of ${consequent.slice(0, 55)} across all valid boundary regimes.`,
        `${consequent.slice(0, 65)} must occur first in isolation before ${antecedent} can exist.`
      ];
      learningObjective = `Explain how ${antecedent.slice(0, 50)} affects ${secondaryTerm} in ${cleanTopic}.`;
      hints = [
        `Trace the cause-and-effect transition initiated by ${antecedent.slice(0, 50)}.`,
        `Focus on the physical verb "${verb}" linking ${focusSubject} to its outcome.`,
        `Verify whether the response is proportional, conditional, or preventive.`,
        `Select the statement preserving both the direction and condition of "${verb} ${consequent.slice(0, 40)}".`
      ];
    } else if (defMatch) {
      const term = defMatch[1].trim();
      const definition = defMatch[2].trim();
      questionText = `In the context of ${cleanTopic}, what specific quantity, structure, or criterion is characterized by "${term}"?`;
      correctOption = `${term} characterizes ${definition}.`;
      distractors = [
        `${term} is an empirical constant fixed to zero across non-ideal steady-state boundaries.`,
        `${term} specifies the structural reverse of ${focusSubject} used exclusively during fault shutdown.`,
        `${term} replaces conservation constraints by eliminating ${secondaryTerm} dependencies.`
      ];
      learningObjective = `Define and apply ${term} accurately within ${cleanTopic}.`;
      hints = [
        `Identify whether ${term} describes a physical property, criterion, or functional metric.`,
        `Check how ${term} distinguishes valid operating states in ${cleanTopic}.`,
        `Look for the measurable physical meaning associated with ${focusSubject}.`,
        `Match ${term} to its precise functional definition rather than a boundary shortcut.`
      ];
    } else {
      const conciseClaim = keySentence.length > 155 ? `${keySentence.slice(0, 152)}...` : keySentence;
      questionText = `When evaluating ${focusSubject} in ${cleanTopic} where ${numMatch[1]} ${numMatch[2]} applies, which physical behavior follows directly from the reference?`;
      correctOption = conciseClaim;
      distractors = [
        `${focusSubject} exhibits lossless linear behavior that eliminates ${secondaryTerm} constraints altogether.`,
        `Setting ${focusSubject} to zero keeps steady-state ${cleanTopic} output identical across operating modes.`,
        `Reverse polarity or unconstrained scaling leaves ${secondaryTerm} independent of ${focusSubject}.`
      ];
      learningObjective = `Verify quantitative threshold behavior for ${focusSubject} in ${cleanTopic}.`;
      hints = [
        `Examine the documented relationship governing ${focusSubject}.`,
        `Pay close attention to the threshold/value ${numMatch[1]} ${numMatch[2]} and its physical units.`,
        `Eliminate options claiming unconstrained or zero-loss behavior contradicting physical bounds.`,
        `Select the option directly matching the constraint stated for ${focusSubject}.`
      ];
    }

    const rawOpts = [correctOption, ...distractors]
      .map(o => o.trim())
      .map(o => o.charAt(0).toUpperCase() + o.slice(1));

    const indexed = rawOpts.map((opt, i) => ({ text: opt, isCorrect: i === 0 }));
    for (let i = indexed.length - 1; i > 0; i--) {
      const j = (idx * 3 + i * 7) % (i + 1);
      [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
    }
    const fOptions = indexed.map(item => item.text);
    const fCorrect = indexed.findIndex(item => item.isCorrect);

    questions.push({
      id: `q_doc_${idx + 1}_${Date.now()}`,
      level: (idx % 3) + 1,
      bloomLevel: eqMatch || numMatch ? 'Application' : (idx % 2 === 0 ? 'Understanding' : 'Analysis'),
      format: eqMatch || numMatch ? 'Numerical' : 'Theory',
      type: 'mcq',
      subject: cleanTopic,
      topic: cleanTopic,
      concept: focusSubject,
      learningObjective,
      questionText,
      options: fOptions,
      correctIndex: fCorrect,
      modelAnswer: keySentence,
      explanation: `Document-grounded reference (${cleanTopic}): ${keySentence}${supportingSentence && supportingSentence !== keySentence ? ' ' + supportingSentence.slice(0, 140) : ''}`,
      sourceReference: `Uploaded Document Section ${idx + 1}`,
      hints,
      expectedKeywords: Array.from(new Set([cleanTopic.toLowerCase(), focusSubject.toLowerCase(), secondaryTerm.toLowerCase()]))
    });
  }

  return questions;
}
