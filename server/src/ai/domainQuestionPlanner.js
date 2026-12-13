// server/src/ai/domainQuestionPlanner.js
// Domain-Aware Academic Knowledge Reasoning & Concrete Assessment Target Planner.
// Ensures no domain uses generic question-only prompting: every question receives a structured
// Assessment Target before generation begins.

import { dynamicKnowledgeBase } from './dynamicKnowledgeBase.js';
import { ACADEMIC_REGISTRY, normalizeString } from '../../../src/services/academicAssessmentEngine.js';

export const DOMAIN_REASONING_STRUCTURES = {
  electronics_devices: {
    domain: 'Electronics & Semiconductor Devices',
    knowledgeDimensions: ['device physics', 'V-I terminal equations', 'operating regions (cutoff/triode/saturation)', 'small-signal models', 'frequency limits'],
    preferredOperations: ['region_classification', 'drain_current_calculation', 'characteristic_interpretation', 'fault_diagnosis'],
    requiredComponents: ['terminal voltages', 'governing semiconductor equation', 'operating condition']
  },
  vlsi_physical_design: {
    domain: 'VLSI Design & CMOS Circuits',
    knowledgeDimensions: ['CMOS pull-up/pull-down networks', 'switching threshold', 'dynamic vs static power', 'Elmore/RC propagation delay', 'noise margins', 'layout latch-up'],
    preferredOperations: ['power_delay_calculation', 'sizing_tradeoff', 'timing_constraint_analysis', 'layout_failure_diagnosis'],
    requiredComponents: ['transistor sizing ratio', 'capacitive load or delay model', 'voltage scaling relationship']
  },
  fpga_reconfigurable: {
    domain: 'FPGA Architecture & Digital Hardware',
    knowledgeDimensions: ['k-input SRAM LUTs', 'CLB slice structure', 'programmable interconnect routing', 'flip-flop setup/hold timing', 'BRAM vs distributed LUTRAM'],
    preferredOperations: ['truth_table_mapping', 'resource_estimation', 'timing_closure_analysis', 'cdc_synchronization'],
    requiredComponents: ['LUT input fan-in', 'boolean logic capacity 2^k bits', 'clock-domain or timing constraint']
  },
  communication_systems: {
    domain: 'Communication Engineering',
    knowledgeDimensions: ['carrier modulation', 'constellation geometry', 'SNR & bit-error trade-off', 'Nyquist sampling & quantization', 'Shannon channel capacity'],
    preferredOperations: ['constellation_mapping', 'symbol_bit_rate_calculation', 'snr_noise_comparison', 'spectral_efficiency_analysis'],
    requiredComponents: ['modulation order M', 'bandwidth/symbol rate relation', 'noise/interference mechanism']
  },
  biotechnology_bioprocess: {
    domain: 'Biotechnology & Bioprocess Engineering',
    knowledgeDimensions: ['gas-liquid mass transfer (kLa)', 'oxygen demand vs supply (OUR/OTR)', 'thermal spore kill kinetics', 'Monod chemostat balance', 'hydrodynamic shear'],
    preferredOperations: ['mass_transfer_calculation', 'sterilization_kinetics_sizing', 'washout_condition_diagnosis', 'scaleup_comparison'],
    requiredComponents: ['driving force / kinetic rate constant', 'bioprocess constraint', 'physical limiting regime']
  },
  mechanical_design: {
    domain: 'Mechanical Engineering & Machine Design',
    knowledgeDimensions: ['torsional shear & bending stress', 'combined fatigue criteria (Goodman/Soderberg)', 'stress concentration', 'shaft stiffness & deflection', 'material failure theories'],
    preferredOperations: ['stress_sizing_calculation', 'failure_criterion_selection', 'design_tradeoff', 'critical_section_diagnosis'],
    requiredComponents: ['applied load/torque', 'section geometry (J, I)', 'allowable stress or safety factor']
  },
  computer_science: {
    domain: 'Computer Science & Databases',
    knowledgeDimensions: ['functional dependencies', 'normal forms (3NF/BCNF)', 'algorithmic complexity', 'concurrency/quorum protocols', 'state invariants'],
    preferredOperations: ['dependency_violation_diagnosis', 'decomposition_verification', 'complexity_derivation', 'protocol_trace'],
    requiredComponents: ['formal invariant or dependency rule', 'anomaly/edge condition', 'state outcome']
  },
  mathematics_formal: {
    domain: 'Mathematics & Linear Algebra',
    knowledgeDimensions: ['definitions & axioms', 'characteristic polynomials', 'eigenspaces & diagonalization', 'matrix invariants', 'convergence bounds'],
    preferredOperations: ['exact_computation', 'theorem_verification', 'proof_step_analysis', 'counterexample_identification'],
    requiredComponents: ['formal mathematical operator', 'symbolic/exact relation', 'boundary hypothesis']
  }
};

export class DomainQuestionPlanner {
  classifyReasoningStructure(subject = '', topic = '', concept = '') {
    const combined = `${subject} ${topic} ${concept}`.toLowerCase();
    if (/\b(?:vlsi|cmos|inverter|elmore|propagation delay|latch-up|micron|scaling|static power|dynamic power)\b/.test(combined)) {
      return { key: 'vlsi_physical_design', ...DOMAIN_REASONING_STRUCTURES.vlsi_physical_design };
    }
    if (/\b(?:fpga|lut|clb|look-up table|bitstream|vivado|quartus|bram|slice|hdl|verilog|vhdl|routing)\b/.test(combined)) {
      return { key: 'fpga_reconfigurable', ...DOMAIN_REASONING_STRUCTURES.fpga_reconfigurable };
    }
    if (/\b(?:mosfet|fet|nmos|pmos|threshold voltage|vth|drain current|channel-length|triode|saturation|electronics|op-amp|transistor|bjt)\b/.test(combined)) {
      return { key: 'electronics_devices', ...DOMAIN_REASONING_STRUCTURES.electronics_devices };
    }
    if (/\b(?:communication|qpsk|bpsk|qam|modulation|pcm|nyquist|shannon|constellation|fm\b|am\b|gmsk|carrier|antenna|vswr)\b/.test(combined)) {
      return { key: 'communication_systems', ...DOMAIN_REASONING_STRUCTURES.communication_systems };
    }
    if (/\b(?:biotech|bioreactor|oxygen transfer|kla|otr|our|steriliz|ferment|chemostat|monod|enzyme)\b/.test(combined)) {
      return { key: 'biotechnology_bioprocess', ...DOMAIN_REASONING_STRUCTURES.biotechnology_bioprocess };
    }
    if (/\b(?:mechanical|shaft|torsion|fatigue|bending|stress|strain|goodman|mohr|beam|gear|bearing|fluid|thermodynamic|carnot)\b/.test(combined)) {
      return { key: 'mechanical_design', ...DOMAIN_REASONING_STRUCTURES.mechanical_design };
    }
    if (/\b(?:database|normalization|bcnf|3nf|sql|algorithm|data structure|paxos|raft|os\b|deadlock|paging|computer science)\b/.test(combined)) {
      return { key: 'computer_science', ...DOMAIN_REASONING_STRUCTURES.computer_science };
    }
    if (/\b(?:math|linear algebra|eigenvalue|eigenvector|matrix|determinant|calculus|differential equation|theorem|proof)\b/.test(combined)) {
      return { key: 'mathematics_formal', ...DOMAIN_REASONING_STRUCTURES.mathematics_formal };
    }

    const kbSchema = dynamicKnowledgeBase.classifyDomainSchema(subject, topic);
    return {
      key: kbSchema.domainSchemaType,
      domain: kbSchema.academicDomain,
      knowledgeDimensions: kbSchema.focusDimensions,
      preferredOperations: ['mechanism_explanation', 'parameter_relationship', 'quantitative_application', 'comparative_analysis'],
      requiredComponents: kbSchema.focusDimensions.slice(0, 3)
    };
  }

  /**
   * Plan a concrete Assessment Target BEFORE generating a question.
   */
  async buildAssessmentTarget({
    subject = '',
    topic = '',
    concept = '',
    learningObjective = '',
    difficulty = 'Intermediate',
    questionFormat = 'mcq',
    documentContext = '',
    referenceEvidence = [],
    facultyId = 'FACULTY_DEFAULT',
    index = 0,
    useOllamaDiscovery = false
  } = {}) {
    const cleanSubj = String(subject || '').trim();
    const cleanTop = String(topic || '').trim();

    if (!cleanSubj || !cleanTop) {
      return {
        ready: false,
        error: 'MISSING_SCHEDULE_CONTEXT',
        message: 'Both subject and topic are required to build a valid assessment target.'
      };
    }

    const structure = this.classifyReasoningStructure(cleanSubj, cleanTop, concept);

    // 1. Acquire verified knowledge from DynamicKnowledgeBase / Documents / Registry
    const acq = await dynamicKnowledgeBase.acquireTopicKnowledge({
      subject: cleanSubj,
      topic: cleanTop,
      facultyId,
      documentContext,
      referencePassages: referenceEvidence,
      useOllama: useOllamaDiscovery
    });

    if (acq.error === 'CROSS_SUBJECT_CONTAMINATION') {
      return { ready: false, error: acq.error, message: acq.message };
    }

    // 2. Check curriculum registry concepts if KB didn't resolve explicit concepts
    let targetConcepts = acq.adequateKnowledge && Array.isArray(acq.knowledge?.concepts)
      ? acq.knowledge.concepts
      : [];

    if (targetConcepts.length === 0) {
      const normS = normalizeString(cleanSubj);
      const normT = normalizeString(cleanTop);
      const regSubj = Object.values(ACADEMIC_REGISTRY).find(s => {
        const sn = normalizeString(s.name);
        return sn === normS || (normS.length >= 4 && (sn.includes(normS) || normS.includes(sn)));
      });
      if (regSubj) {
        for (const tObj of Object.values(regSubj.topics || {})) {
          const tn = normalizeString(tObj.name);
          if (tn === normT || (normT.length >= 3 && (tn.includes(normT) || normT.includes(tn))) ||
              Object.values(tObj.concepts || {}).some(c => normalizeString(c.name).includes(normT))) {
            for (const cObj of Object.values(tObj.concepts || {})) {
              targetConcepts.push({
                name: cObj.name,
                learningObjective: cObj.learningObjective,
                equations: (cObj.questions || []).map(q => q.numericalDetails?.formula).filter(Boolean),
                subtopic: tObj.name
              });
            }
          }
        }
      }
    }

    const pickedConceptObj = targetConcepts.length > 0
      ? targetConcepts[index % targetConcepts.length]
      : null;

    const selectedConcept = concept && normalizeString(concept) !== normalizeString(cleanTop)
      ? concept
      : (pickedConceptObj?.name || acq.knowledge?.concepts?.[index % Math.max(1, (acq.knowledge?.concepts || []).length)]?.name || cleanTop);

    const selectedOperation = structure.preferredOperations[index % structure.preferredOperations.length];
    const trivialLoRe = /^(?:understand|learn|know|review|explain|describe)\s+(?:the\s+)?(?:topic|subject|fundamentals|basics|principles|concepts?)(?:\s+of\s+.+)?$/i;
    const rawCandidateLo = (learningObjective && !trivialLoRe.test(learningObjective.trim()))
      ? learningObjective.trim()
      : (pickedConceptObj?.learningObjective && !trivialLoRe.test(String(pickedConceptObj.learningObjective).trim())
          ? pickedConceptObj.learningObjective
          : '');
    const resolvedLO = rawCandidateLo
      || `Perform ${selectedOperation.replace(/_/g, ' ')} on ${selectedConcept} within ${cleanTop} using domain-specific evidence`;

    const equations = pickedConceptObj?.equations?.length > 0
      ? pickedConceptObj.equations
      : (acq.knowledge?.knowledgeDimensions?.equationsAndRelationships || []);

    const passages = Array.isArray(acq.knowledge?.passages) && acq.knowledge.passages.length > 0
      ? acq.knowledge.passages
      : referenceEvidence;

    const mergedDimensions = Array.from(new Set([
      ...(structure.knowledgeDimensions || []),
      ...((acq.knowledge?.knowledgeDimensions?.coreConcepts || []).slice(0, 3))
    ]));

    const conceptDef = pickedConceptObj?.definition
      || pickedConceptObj?.governingPrinciples
      || acq.knowledge?.knowledgeDimensions?.topicDefinition
      || `${selectedConcept} (${structure.domain}): ${mergedDimensions.slice(0, 3).join(', ')}`;

    const evidenceStrings = passages.slice(0, 4).map(p =>
      typeof p === 'string' ? p : `[${p.sourceFile || p.sourceDocument || 'Ref'}, p.${p.page || p.pageNumber || 1}] ${(p.text || '').slice(0, 180)}`
    );
    if (evidenceStrings.length === 0 && pickedConceptObj?.provenance) {
      evidenceStrings.push(pickedConceptObj.provenance);
    }
    if (evidenceStrings.length === 0 && equations.length > 0) {
      evidenceStrings.push(`Governing relations: ${equations.slice(0, 2).join('; ')}`);
    }

    const cognitiveMap = { Foundation: 'Understand', Intermediate: 'Apply', Advanced: 'Analyze' };
    const cogLevel = cognitiveMap[difficulty] || 'Apply';
    const concreteTargetSummary = `${selectedOperation.replace(/_/g, ' ')} on ${selectedConcept}: ${resolvedLO}`;
    const expectedEvidenceSummary = pickedConceptObj?.expectedAnswer
      || equations.slice(0, 2).join('; ')
      || `Demonstrate ${selectedOperation.replace(/_/g, ' ')} referencing ${mergedDimensions.slice(0, 2).join(' and ')}`;

    return {
      ready: true,
      hasVerifiedEvidence: Boolean(acq.adequateKnowledge || passages.length > 0 || pickedConceptObj),
      sourceType: acq.sourceType || (pickedConceptObj ? 'curriculum_registry' : 'domain_structure'),
      subject: cleanSubj,
      topic: cleanTop,
      subtopic: pickedConceptObj?.subtopic || acq.knowledge?.subtopics?.[index % Math.max(1, (acq.knowledge?.subtopics || []).length)] || selectedConcept,
      domainStructure: {
        ...structure,
        dimensions: mergedDimensions
      },
      blueprint: {
        domain: structure.domain || cleanSubj,
        subject: cleanSubj,
        topic: cleanTop,
        subtopic: pickedConceptObj?.subtopic || acq.knowledge?.subtopics?.[index % Math.max(1, (acq.knowledge?.subtopics || []).length)] || selectedConcept,
        actualConcept: selectedConcept,
        conceptDefinition: conceptDef,
        knowledgeEvidence: evidenceStrings,
        learningObjective: resolvedLO,
        assessmentTarget: concreteTargetSummary,
        specificSkillBeingTested: selectedOperation,
        reasoningRequired: (structure.requiredComponents || mergedDimensions.slice(0, 3)).join('; '),
        expectedEvidenceInAnswer: expectedEvidenceSummary,
        questionType: questionFormat,
        difficulty,
        cognitiveLevel: cogLevel
      },
      assessmentTarget: {
        domain: structure.domain || cleanSubj,
        actualConcept: selectedConcept,
        concept: selectedConcept,
        conceptDefinition: conceptDef,
        knowledgeEvidence: evidenceStrings,
        learningObjective: resolvedLO,
        specificSkillBeingTested: selectedOperation,
        reasoningRequired: (structure.requiredComponents || mergedDimensions.slice(0, 3)).join('; '),
        expectedEvidenceInAnswer: expectedEvidenceSummary,
        assessmentTarget: concreteTargetSummary,
        cognitiveLevel: cogLevel,
        requiredKnowledge: mergedDimensions,
        reasoningOperation: selectedOperation,
        governingRelations: equations.slice(0, 4),
        difficulty,
        format: questionFormat,
        evidencePassages: passages.slice(0, 4),
        sourceReferences: (passages || []).slice(0, 3).map(p => ({
          document: p.sourceFile || p.sourceDocument || 'syllabus',
          page: p.page || p.pageNumber || 1,
          section: p.section || p.sectionHeading || cleanTop
        }))
      }
    };
  }
}

export const domainQuestionPlanner = new DomainQuestionPlanner();
