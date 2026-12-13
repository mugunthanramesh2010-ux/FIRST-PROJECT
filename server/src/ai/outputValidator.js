// server/src/ai/outputValidator.js
// Validates generated questions for topic grounding, anti-leak, schema validity, and safe rendering.
// 100% OFFLINE, ZERO CLOUD.

import { validateQuestionSchema } from './questionSchemas.js';
import { dynamicKnowledgeBase } from './dynamicKnowledgeBase.js';
import { duplicateDetector } from './duplicateDetector.js';
import { VerifyNumericalCalculation } from '../../../src/services/academicAssessmentEngine.js';

const GENERIC_SHELL_STOPWORDS = new Set([
  'what', 'which', 'how', 'why', 'explain', 'describe', 'define', 'discuss', 'analyze',
  'evaluate', 'determine', 'calculate', 'compare', 'contrast', 'identify', 'state', 'outline',
  'the', 'and', 'for', 'with', 'that', 'this', 'these', 'those', 'from', 'into', 'when',
  'where', 'does', 'did', 'can', 'will', 'would', 'should', 'could', 'are', 'was', 'were',
  'role', 'purpose', 'importance', 'significance', 'fundamental', 'basic', 'core', 'main',
  'primary', 'key', 'essential', 'general', 'overall', 'principle', 'principles', 'mechanism',
  'mechanisms', 'framework', 'system', 'systems', 'process', 'processes', 'operation',
  'operational', 'behavior', 'behaviour', 'performance', 'efficiency', 'stability',
  'application', 'applications', 'concept', 'concepts', 'theory', 'theoretical', 'model',
  'models', 'method', 'methods', 'technique', 'techniques', 'design', 'analysis', 'factor',
  'factors', 'parameter', 'parameters', 'variable', 'variables', 'constraint', 'constraints',
  'relationship', 'relationships', 'component', 'components', 'structure', 'function',
  'functional', 'dynamics', 'invariant', 'invariants', 'engineering', 'science', 'domain',
  'discipline', 'subject', 'topic', 'field', 'context', 'based', 'using', 'within', 'across',
  'between', 'during', 'under', 'affect', 'affects', 'influence', 'govern', 'governs',
  'governing', 'associated', 'relevant', 'appropriate', 'typical', 'standard', 'modern'
]);

function checkCrossDomainSpecificity(question = {}, context = {}) {
  const qText = String(question.questionText || question.text || '').trim();
  const subject = String(context.subject || question.subject || '').trim();
  const topic = String(context.topic || question.topic || '').trim();
  const concept = String(context.concept || question.concept || question.conceptId || '').trim();

  // Replace explicit subject/topic/concept strings with <TOPIC> to expose interchangeable shell phrasing
  let masked = qText;
  [subject, topic, concept].filter(s => s && s.length >= 3).forEach(label => {
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    masked = masked.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), '<TOPIC>');
  });

  const genericMaskedRegex = /^(?:what|which|explain|describe|outline|state|discuss|how|why)\s+(?:is|are|does|do)?\s*(?:the\s+|various\s+|different\s+|major\s+|important\s+|key\s+)?(?:fundamental|core|basic|primary|main|key|essential|general|underlying|governing|operational|important|various|major)?\s*(?:role|purpose|significance|importance|principle|principles|mechanism|mechanisms|framework|functioning|function|behavior|behaviour|concept|concepts|theory|basis|features|applications|advantages(?:\s+and\s+disadvantages)?|limitations|challenges|methods|architecture|components|system\s+work(?:ing)?)\s*(?:of\s+|involved\s*(?:in\s+)?)?<TOPIC>(?:\s+(?:in|for|within)\s+(?:this\s+)?(?:subject|topic|domain|discipline|engineering|science|systems?|applications?|practice))?[?.!]?$/i;

  const semanticGenericStemRegex = /^(?:explain|discuss|describe|outline|list|state|summarize)\s+(?:the\s+)?(?:important\s+|fundamental\s+|core\s+|basic\s+|major\s+|key\s+|various\s+|different\s+|primary\s+)?(?:principles?|features?|applications?|advantages(?:\s+and\s+disadvantages)?|limitations?|challenges?|architecture|major\s+components?|methods?|working|mechanism|significance|role)\b(?:\s+(?:of|in|involved))?\b/i;

  const labelTokens = new Set(
    `${subject} ${topic}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(w => w.length >= 3)
  );

  const rawTokens = qText
    .toLowerCase()
    .split(/[^a-z0-9_]+/)
    .filter(w => w.length >= 3);

  const nonGenericTokens = rawTokens.filter(
    w => !GENERIC_SHELL_STOPWORDS.has(w) && !labelTokens.has(w)
  );

  const hasSymbolicOrQuantitativeContent =
    /[=<>≈≠≤≥^√∑∫∂]/.test(qText) ||
    /\b\d+(?:\.\d+)?\s*(?:V|mV|kV|A|mA|uA|Hz|kHz|MHz|GHz|W|mW|uW|kW|rad\/s|rpm|N|Nm|Pa|kPa|MPa|GPa|s|ms|us|ns|L|mL|mg\/L|mol|M|mM|bits?|kbps|Mbps|dB|%)\b/i.test(qText) ||
    Boolean(question.mathBlock) ||
    Boolean(question.diagramSvg);

  const shortGenericShell = semanticGenericStemRegex.test(masked.trim()) && !hasSymbolicOrQuantitativeContent && nonGenericTokens.length < 4;

  const isInterchangeableShell =
    genericMaskedRegex.test(masked) ||
    shortGenericShell ||
    (!hasSymbolicOrQuantitativeContent && nonGenericTokens.length < 2 && rawTokens.length <= 22);

  return {
    passed: !isInterchangeableShell,
    specificityTokens: nonGenericTokens.slice(0, 8),
    hasSymbolicOrQuantitativeContent,
    reason: isInterchangeableShell
      ? 'Specificity Gate: Question uses a domain-agnostic shell or broad topic-substitution pattern that lacks a concrete concept/assessment target.'
      : null
  };
}

const BANNED_GENERIC_HINT_PATTERNS = [
  /think about the fundamental concept/i,
  /recall the (?:basic|fundamental) (?:principles|concepts|definition)/i,
  /consider the (?:important|key) factors/i,
  /think about the working mechanism/i,
  /remember the relevant formula/i,
  /analyze the topic carefully/i,
  /consider the applications/i,
  /start with the definition/i,
  /break the problem into smaller parts/i,
  /review the basic concepts/i,
  /review the core operational/i,
  /review the fundamental scientific definition/i,
  /examine the primary state variables and physical or mathematical/i,
  /consider how input variations propagate/i,
  /analyze governing equations and parameter dependencies/i,
  /evaluate operational boundary limits and edge conditions/i,
  /synthesize system response under stress or variation/i,
  /check the options carefully/i,
  /think about the relationship between/i,
  /consider the fundamental definition and operational/i,
  /relate the input parameters or governing laws/i,
  /analyze the governing laws, definitions, and operational constraints/i,
  /^hint\s*\d*\s*:?\s*(?:conceptual|formula|method|insight)\s*clue$/i
];

function hintTokenSet(text = '') {
  return new Set(
    String(text || '')
      .toLowerCase()
      .split(/[^a-z0-9_]+/)
      .filter(w => w.length >= 3 && !GENERIC_SHELL_STOPWORDS.has(w))
  );
}

function jaccardSimilarity(setA, setB) {
  if (!setA.size || !setB.size) return 0;
  let inter = 0;
  setA.forEach(t => { if (setB.has(t)) inter++; });
  return inter / (setA.size + setB.size - inter);
}

export function checkHintSpecificityAndConsistency(question = {}, context = {}, { strict = false } = {}) {
  const hints = Array.isArray(question.hints) ? question.hints.map(h => String(h || '').trim()) : [];
  const reasons = [];

  for (let i = 0; i < hints.length; i++) {
    const h = hints[i];
    if (BANNED_GENERIC_HINT_PATTERNS.some(re => re.test(h))) {
      reasons.push(`Generic filler hint rejected at Hint ${i + 1}: "${h.slice(0, 75)}"`);
    }
  }

  // Detect duplicate or near-identical repeated hints across levels
  const nonTrivialHints = hints.filter(h => h.length > 10);
  if (nonTrivialHints.length >= 2) {
    const sets = nonTrivialHints.map(hintTokenSet);
    for (let i = 0; i < sets.length; i++) {
      for (let j = i + 1; j < sets.length; j++) {
        const sim = jaccardSimilarity(sets[i], sets[j]);
        const identical = nonTrivialHints[i].toLowerCase() === nonTrivialHints[j].toLowerCase();
        if (identical || (sets[i].size >= 3 && sets[j].size >= 3 && sim >= 0.78)) {
          reasons.push(`Hints ${i + 1} and ${j + 1} are repetitive and lack progressive differentiation (similarity ${(sim * 100).toFixed(0)}%).`);
          break;
        }
      }
      if (reasons.length > 0) break;
    }
  }

  if (strict) {
    if (hints.length !== 4) {
      reasons.push(`Question requires exactly 4 progressive hints (found ${hints.length}).`);
    } else {
      hints.forEach((h, idx) => {
        if (h.length < 18) {
          reasons.push(`Hint ${idx + 1} is too brief or uninformative (${h.length} chars) to guide reasoning.`);
        }
      });

      const anchorPool = hintTokenSet([
        question.questionText || question.text || '',
        question.concept || '',
        context.concept || '',
        question.modelAnswer || '',
        question.explanation || '',
        ...(question.expectedKeywords || [])
      ].join(' '));

      if (anchorPool.size >= 3) {
        let groundedCount = 0;
        hints.forEach(h => {
          const hs = hintTokenSet(h);
          let matches = 0;
          hs.forEach(tok => { if (anchorPool.has(tok)) matches++; });
          if (matches >= 1) groundedCount++;
        });
        if (groundedCount < 2) {
          reasons.push(`Hints lack direct grounding in the specific question/concept/answer (${groundedCount}/4 aligned).`);
        }
      }
    }
  }

  return {
    passed: reasons.length === 0,
    reasons
  };
}

export function checkAnswerConsistency(question = {}) {
  const reasons = [];
  if (question.type === 'mcq' && Array.isArray(question.options) && typeof question.correctIndex === 'number') {
    const chosen = String(question.options[question.correctIndex] || '').trim().toLowerCase();
    const mAns = String(question.modelAnswer || '').trim().toLowerCase();
    if (chosen && mAns && mAns.length >= 2) {
      const exactMatches = question.options
        .map((o, i) => ({ i, norm: String(o || '').trim().toLowerCase() }))
        .filter(item => item.norm && (mAns === item.norm || (item.norm.length >= 3 && mAns.includes(item.norm) && !chosen.includes(item.norm))));
      if (exactMatches.length === 1 && exactMatches[0].i !== question.correctIndex) {
        reasons.push(`MCQ answer-key contradiction: modelAnswer matches Option ${exactMatches[0].i + 1} ("${question.options[exactMatches[0].i]}") while correctIndex points to Option ${question.correctIndex + 1} ("${question.options[question.correctIndex]}").`);
      }
    }
  }
  return {
    passed: reasons.length === 0,
    reasons
  };
}

function extractOptionText(opt) {
  if (typeof opt === 'object' && opt !== null) {
    return String(opt.text ?? opt.option ?? opt.label ?? opt.value ?? '').trim();
  }
  return String(opt || '').trim();
}

export class OutputValidator {
  /**
   * Validate question before it reaches the student
   */
  validate(question, context = {}) {
    if (Array.isArray(question?.options)) {
      question.options = question.options.map(extractOptionText);
    }
    const checks = {
      schemaValid: false,
      antiLeakPassed: true,
      notDuplicate: true,
      safeRendering: true,
      topicGrounded: true,
      domainQualityGate: {
        domainIdentity: true,
        conceptIdentity: Boolean(context.conceptId || context.concept || question.concept),
        knowledgeRequirement: true,
        reasoningValidity: true,
        evidenceSupported: true,
        specificityPassed: true,
        hintSpecificityPassed: true,
        answerConsistencyPassed: true
      },
      reasons: []
    };

    // 1. Schema Check
    const schemaRes = validateQuestionSchema(question);
    checks.schemaValid = schemaRes.valid;
    if (!schemaRes.valid) {
      checks.reasons.push(...schemaRes.errors);
    }

    // 2. Anti-Leak Check: Verify hints do NOT give away the exact MCQ option or answer
    if (question.type === 'mcq' && Array.isArray(question.options) && typeof question.correctIndex === 'number') {
      const correctText = String(question.options[question.correctIndex] || '').toLowerCase().trim();
      const hints = Array.isArray(question.hints) ? question.hints : [];

      hints.forEach((h, hIdx) => {
        const lowerH = String(h).toLowerCase();
        // If hint literally repeats the entire correct answer option
        if (correctText.length > 5 && lowerH.includes(correctText)) {
          checks.antiLeakPassed = false;
          checks.reasons.push(`Hint ${hIdx + 1} leaks the exact correct answer.`);
        }
      });
    }

    // 3. 5-Level Duplicate & Repetition Detection Check (Levels A-E)
    const history = context.previouslyAskedQuestions || [];
    const currentText = String(question.questionText || question.text || '').toLowerCase().trim();
    const dupCheck = duplicateDetector.checkDuplicate(question, history, {
      subject: context.subject || question.subject || '',
      topic: context.topic || question.topic || '',
      concept: context.concept || question.concept || question.conceptId || '',
      allowIntentionalRevision: Boolean(context.allowIntentionalRevision),
      enforceUniqueObjectives: Boolean(context.enforceUniqueObjectives)
    });

    if (dupCheck.isDuplicate) {
      checks.notDuplicate = false;
      checks.duplicateLevel = dupCheck.level;
      checks.reasons.push(dupCheck.reason || 'Question is a duplicate of a previously asked question in this session.');
    }

    // 3b. Deterministic Numerical Correctness Verification
    if (question.format === 'Numerical' || question.numericalDetails) {
      const numVal = VerifyNumericalCalculation(question);
      if (!numVal.valid) {
        checks.reasons.push(...(numVal.errors || ['Numerical calculation or unit validation failed.']));
      }
    }

    // 4. Safe Rendering Check: Disallow raw HTML or script tags
    const fullText = JSON.stringify(question);
    if (/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi.test(fullText) || /javascript:/i.test(fullText)) {
      checks.safeRendering = false;
      checks.reasons.push('Model output contains unsafe scripts or dangerous markup.');
    }

    // 5. Topic Grounding, Strict Metadata Validation & Cross-Discipline Quarantine Checks
    const topic = String(context.topic || '').toLowerCase();
    const subject = String(context.subject || '').toLowerCase();
    const qLower = currentText.toLowerCase();

    const META_PLACEHOLDER_RE = /^(academic discipline|syllabus topic|assigned concept|curriculum topic|core concept|assigned topic|universal domain|default topic|unassigned|all key concepts|core fundamental mechanism|custom discipline|core principles|core topic)$/i;
    const rawMetaSubj = String(question.subject || context.subject || '').trim();
    const rawMetaTop = String(question.topic || context.topic || '').trim();
    const rawMetaConcept = String(question.concept || question.conceptId || context.concept || '').trim();
    if (!rawMetaSubj || !rawMetaTop || META_PLACEHOLDER_RE.test(rawMetaSubj) || META_PLACEHOLDER_RE.test(rawMetaTop) || META_PLACEHOLDER_RE.test(rawMetaConcept)) {
      checks.topicGrounded = false;
      checks.reasons.push(`Invalid or placeholder academic metadata rejected (subject="${rawMetaSubj}", topic="${rawMetaTop}", concept="${rawMetaConcept}").`);
    }

    // Check banned inflated / generic placeholder phrasing
    if (currentText.includes('Foundational Principles, Definitions & Structural Axioms')) {
      checks.reasons.push('Question contains banned padding phrase: "Foundational Principles, Definitions & Structural Axioms".');
    }
    if (qLower.includes('core operational mechanism and governing significance') ||
        qLower.includes('explain the conceptual mechanism and governing equations for this topic') ||
        qLower.includes('explain the core operational boundary conditions of this topic') ||
        /which technical condition regarding .+ accurately reflects the physical constraint/i.test(qLower)) {
      checks.reasons.push('Question contains banned generic fallback template phrasing.');
    }
    if (qLower.includes('core theoretical framework')) {
      checks.reasons.push('Question contains banned template phrase: "Core Theoretical Framework".');
    }
    if (qLower.includes('operational purpose and governing significance')) {
      checks.reasons.push('Question contains banned template phrase: "Operational purpose and governing significance".');
    }
    if (currentText.includes('Universal Discipline')) {
      checks.reasons.push('Question contains banned placeholder: "Universal Discipline".');
    }
    if (qLower.includes('[content_types]') || qLower.includes('schemas.openxmlformats.org')) {
      checks.reasons.push('Question contains corrupted Office XML manifest metadata.');
    }
    if (qLower.includes('what operational mechanism and governing constraints define the function of') ||
        qLower.includes('core theoretical foundations, dynamic principles, and governing invariants') ||
        qLower.includes('what fundamental principle defines the theoretical basis and operational behavior') ||
        qLower.includes('scaling an input baseline of') ||
        qLower.includes('coordinates closed-loop stability across the primary signal path') ||
        qLower.includes('what behavioral regime is observed as excitation exceeds the linear threshold') ||
        qLower.includes('automated telemetry registers an anomalous 40% performance drop') ||
        qLower.includes('minimum required design capacity')) {
      checks.reasons.push('Question contains banned abstract template phrasing.');
    }

    // Reject broad-subject parroting stems without concrete academic concept/task
    if (/^(?:explain|describe|outline|state|discuss|what\s+(?:are|is))\s+(?:the\s+)?(?:core|basic|fundamental|governing|primary|general|main)\s+(?:mechanism|principles?|functioning|concepts?|theory|framework|basis|operation)\s+of\s+[a-z0-9\s,&/-]{3,65}[.?!]?$/i.test(qLower.trim()) ||
        /\b(?:explain the core mechanism of|what are the fundamental principles of|describe the governing principles of|explain the basic functioning of)\b/i.test(qLower)) {
      checks.reasons.push('Generic broad-subject prompt rejected: question only asks for the core/fundamental principles of the topic name without testing concrete knowledge.');
    }

    // Cross-discipline quarantine checks
    if ((subject.includes('biotechnology') || topic.includes('bioreactor') || topic.includes('oxygen transfer')) &&
        (qLower.includes('electric vehicle') || qLower.includes('ev battery') || qLower.includes('powertrain') || qLower.includes('regenerative braking') || qLower.includes('inverter') || qLower.includes('motor drive') || qLower.includes('internal combustion') || qLower.includes('internet') || qLower.includes('tcp/ip') || qLower.includes('routing protocol') || qLower.includes('packet switching'))) {
      checks.reasons.push('Cross-discipline violation: Unrelated Internet, networking, or automotive question rejected for Biotechnology / Oxygen Transfer schedule.');
    }
    if (subject.includes('biotechnology') && (qLower.includes('nuclear') || qLower.includes('radioactive'))) {
      checks.reasons.push('Cross-discipline violation: Biotechnology question discusses unrelated nuclear physics.');
    }

    const combinedCandidateText = `${qLower} ${Array.isArray(question.options) ? question.options.join(' ').toLowerCase() : ''}`;
    const dynamicContam = dynamicKnowledgeBase.checkCrossSubjectMismatch(context.subject || '', context.topic || '', combinedCandidateText, {
      interdisciplinary: Boolean(context.interdisciplinary)
    });
    if (dynamicContam.contaminated) {
      checks.reasons.push(`Cross-discipline violation: ${dynamicContam.reason}`);
    }

    // 6. MCQ Quality Controls
    if (question.type === 'mcq') {
      if (!Array.isArray(question.options) || question.options.length !== 4) {
        checks.reasons.push(`MCQ must have exactly 4 options (found ${question.options?.length || 0}).`);
      } else {
        const uniqueOpts = new Set(question.options.map(o => String(o).trim().toLowerCase()));
        if (uniqueOpts.size !== question.options.length) {
          checks.reasons.push('MCQ contains duplicate options.');
        }

        question.options.forEach((opt, idx) => {
          const oLower = String(opt).toLowerCase();
          if (oLower.includes('[object object]') || oLower === 'undefined' || oLower === 'nan') {
            checks.reasons.push(`Option ${idx + 1} contains invalid serialization artifact.`);
          }
          if (oLower.includes('infinite power amplification') || oLower.includes('zero-loss infinite power')) {
            checks.reasons.push(`Option ${idx + 1} contains banned absurd claim: "infinite power amplification".`);
          }
          if (oLower.includes('arbitrary empirical approximation')) {
            checks.reasons.push(`Option ${idx + 1} contains banned generic template phrasing.`);
          }
          if (oLower.includes('eliminates the requirement for boundary conditions') || oLower.includes('eliminating boundary conditions')) {
            checks.reasons.push(`Option ${idx + 1} contains banned generic distractor phrasing.`);
          }
          if (oLower.includes('secondary transient artifact') ||
              oLower.includes('inverts the parameter scaling relationship') ||
              oLower.includes('verified operational relationship and governing constraints') ||
              oLower.includes('establishes the formal analytical relationship coupling input parameters') ||
              oLower.includes('defines deterministic transfer functions and boundary relationships') ||
              oLower.includes('assumes static open-loop behavior with non-responsive operational thresholds') ||
              oLower.includes('enforces coupled conservation and constitutive constraints') ||
              oLower.includes('primary operational mechanism governing topic dynamics')) {
            checks.reasons.push(`Option ${idx + 1} contains banned generic template phrasing.`);
          }
        });

        if (typeof question.correctIndex !== 'number' || question.correctIndex < 0 || question.correctIndex >= question.options.length) {
          checks.reasons.push(`Invalid correctIndex: ${question.correctIndex}.`);
        }

        if (question.explanation && typeof question.correctIndex === 'number') {
          const expLower = question.explanation.toLowerCase();
          if (question.correctIndex === 0 && (expLower.includes('option b is correct') || expLower.includes('option c is correct') || expLower.includes('option d is correct'))) {
            checks.reasons.push('Contradictory explanation: Explanation indicates an option that contradicts correctIndex.');
          }
        }
      }
    }

    if (topic && topic.length > 3) {
      // Check if topic, subject subtopics, or KB technical terms are reflected in question, concept, or expected keywords
      const subtopicList = Array.isArray(context.subtopics) ? context.subtopics : [];
      const kbTerms = Array.isArray(context.knowledgeKeywords) ? context.knowledgeKeywords : [];
      const alignmentPool = [topic, String(context.subject || ''), ...subtopicList, ...kbTerms]
        .join(' ')
        .toLowerCase()
        .split(/[\s,()/-]+/)
        .filter(w => w.length > 3 && !/^(core|topic|topics|engineering|science|systems|general|principles)$/.test(w));
      const matchedWord = alignmentPool.length === 0 || alignmentPool.some(w =>
        qLower.includes(w) ||
        String(question.concept || '').toLowerCase().includes(w) ||
        (question.expectedKeywords || []).some(k => String(k).toLowerCase().includes(w))
      );
      if (!matchedWord && !context.referenceEvidence?.length) {
        checks.topicGrounded = false;
        checks.domainQualityGate.domainIdentity = false;
        checks.reasons.push(`Question lacks direct lexical alignment with target topic "${context.topic}".`);
      }
    }

    // 7. Cross-Domain Specificity & Reusability Quality Gate
    const specCheck = checkCrossDomainSpecificity(question, context);
    checks.domainQualityGate.specificityPassed = specCheck.passed;
    checks.domainQualityGate.knowledgeRequirement = specCheck.passed && Boolean(
      specCheck.hasSymbolicOrQuantitativeContent ||
      specCheck.specificityTokens.length >= 2 ||
      (question.requiredAnswerConcepts && question.requiredAnswerConcepts.length >= 2)
    );
    checks.domainQualityGate.reasoningValidity = Boolean(
      question.questionType ||
      question.format ||
      context.assessmentTarget?.reasoningOperation ||
      /\b(calculate|derive|compare|explain why|determine|predict|identify|analyze|classify|compute|sketch|interpret)\b/i.test(qLower)
    );
    checks.domainQualityGate.evidenceSupported = Boolean(
      (context.referenceEvidence && context.referenceEvidence.length > 0) ||
      question.sourceType === 'registered_academic_curriculum' ||
      question.sourceType === 'dynamic_knowledge_base' ||
      question.sourceType === 'domain_model_grounded' ||
      question.assessmentTarget?.evidencePassages?.length > 0 ||
      (question.expectedKeywords && question.expectedKeywords.length >= 2)
    );

    if (!specCheck.passed) {
      checks.reasons.push(specCheck.reason);
    }

    // 8. Hint Specificity & Question-Answer-Hint Consistency Gate
    const hintCheck = checkHintSpecificityAndConsistency(question, context, {
      strict: Boolean(context.strictConsistency)
    });
    checks.domainQualityGate.hintSpecificityPassed = hintCheck.passed;
    if (!hintCheck.passed) {
      checks.reasons.push(...hintCheck.reasons);
    }

    const ansCheck = checkAnswerConsistency(question);
    checks.domainQualityGate.answerConsistencyPassed = ansCheck.passed;
    if (!ansCheck.passed) {
      checks.reasons.push(...ansCheck.reasons);
    }

    const isValid = checks.schemaValid && checks.antiLeakPassed && checks.notDuplicate && checks.safeRendering && checks.reasons.length === 0;
    return {
      isValid,
      checks,
      sanitizedQuestion: isValid ? this.sanitizeQuestion(question) : null
    };
  }

  /**
   * Sanitize question content for safe React rendering
   */
  sanitizeQuestion(q) {
    const clone = JSON.parse(JSON.stringify(q));
    // Ensure all strings are safe and trimmed
    clone.questionText = String(clone.questionText || clone.text || '').trim();
    if (Array.isArray(clone.options)) {
      clone.options = clone.options.map(extractOptionText);
    }
    if (Array.isArray(clone.hints)) {
      clone.hints = clone.hints.map(h => String(h || '').trim());
    }
    return clone;
  }
}

export const outputValidator = new OutputValidator();
