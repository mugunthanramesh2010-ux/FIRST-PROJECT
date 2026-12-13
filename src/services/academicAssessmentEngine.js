// src/services/academicAssessmentEngine.js
// VIVA ANALYZER — UNIVERSAL TOPIC-INTELLIGENT QUESTION GENERATION ENGINE
// Multi-Format Question Generation: Core Theory, Numerical Problems, Scenario Vivas,
// Diagram/Image Questions, Comparison & Reasoning, and Analytical Derivations.
// 100% Offline, Grounded in Real Academic Principles, Hidden Multi-Model Compatible.

/**
 * 1. REGISTERED ACADEMIC CURRICULUM & SYLLABUS REGISTRY
 * Maps Registered Subjects, Schedules, Topics, Concepts, and Multi-Format Verified Questions.
 */
export const ACADEMIC_REGISTRY = {
  biotechnology: {
    id: 'biotech',
    name: 'Biotechnology',
    department: 'Biotechnology Engineering',
    topics: {
      'bioreactor design': {
        name: 'Bioreactor Design',
        concepts: {
          'oxygen transfer': {
            name: 'Oxygen Transfer',
            learningObjective: 'Understand gas-liquid mass transfer, kLa measurement, and dissolved oxygen driving force in aerated bioreactors.',
            questions: [
              {
                id: 'bt_bd_ot_1',
                questionText: 'What physical parameter does the volumetric mass-transfer coefficient (kLa) represent in aerated bioreactor operation?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'The rate of oxygen transport across the gas-liquid interface per unit driving force and volume',
                  'The total volumetric flow rate of sparged air entering the bioreactor vessel',
                  'The rate of enzymatic substrate conversion per unit biomass concentration',
                  'The shear stress imparted by the impeller on filamentous cell walls'
                ],
                correctIndex: 0,
                modelAnswer: 'The volumetric mass-transfer coefficient kLa quantifies the combined liquid-side mass transfer coefficient (kL) and specific interfacial gas-liquid surface area (a), characterizing the overall rate of oxygen transport into the liquid medium per unit concentration driving force (C* - CL).',
                explanation: 'Option A is correct because kLa combines the liquid film mass-transfer coefficient (kL) with specific interfacial surface area (a), defining volumetric oxygen transfer rate: OTR = kLa(C* - CL). Options B, C, and D refer to aeration gas flow rate, microbial specific growth/consumption kinetics, and hydrodynamic shear stress, which are distinct physical phenomena.',
                hints: [
                  'Consider how oxygen molecules move from a sparged gas bubble across the liquid film into the surrounding culture broth.',
                  'Think about the two-film theory and the factors that govern interfacial mass transfer across the gas-liquid boundary.',
                  'Recall that kLa combines the liquid-film mass transfer coefficient (kL) with the specific gas-liquid interfacial area per unit liquid volume (a).',
                  'Use the governing mass transfer equation OTR = kLa(C* - CL), where (C* - CL) is the dissolved oxygen concentration driving force.'
                ],
                distractorRationales: [
                  { index: 0, isCorrect: true, type: 'Correct Answer', rationale: 'Defines kLa as the product of liquid film transfer coefficient kL and interfacial area a per unit volume.' },
                  { index: 1, isCorrect: false, type: 'Plausible Misconception', rationale: 'Confuses volumetric transfer coefficient kLa with volumetric air sparge flow rate (vvm or L/min).' },
                  { index: 2, isCorrect: false, type: 'Related Alternative', rationale: 'Describes microbial specific substrate consumption rate (qS) rather than physical oxygen transport.' },
                  { index: 3, isCorrect: false, type: 'Related Alternative', rationale: 'Describes hydrodynamic impeller shear stress (tau) rather than mass transfer.' }
                ],
                expectedKeywords: ['volumetric mass-transfer coefficient', 'kla', 'gas-liquid interface', 'dissolved oxygen', 'driving force', 'interfacial area'],
                rubric: {
                  'Definition of kLa': '40% for correctly explaining kL and specific area a',
                  'Mass Transfer Relationship': '40% for articulating OTR = kLa(C* - CL)',
                  'Operational Significance': '20% for explaining oxygen limitation in aerobic cultures'
                },
                diagramSvg: null
              },
              {
                id: 'bt_bd_ot_num_1',
                questionText: 'An aerobic fermentation in a 1,000 L bioreactor operates with volumetric mass transfer coefficient kLa = 0.04 s^-1. If saturation dissolved oxygen concentration is C* = 8.0 mg/L and bulk liquid dissolved oxygen is maintained at CL = 2.0 mg/L, calculate the instantaneous volumetric Oxygen Transfer Rate (OTR).',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'OTR = kLa * (C* - CL)',
                  givenParameters: { 'kLa': '0.04 s^-1', 'C*': '8.0 mg/L', 'CL': '2.0 mg/L' },
                  stepByStep: 'OTR = 0.04 * (8.0 - 2.0) = 0.04 * 6.0 = 0.24 mg/(L·s)',
                  unit: 'mg/(L·s)',
                  calculatedValue: 0.24
                },
                options: [
                  '0.24 mg/(L·s)',
                  '0.08 mg/(L·s)',
                  '0.48 mg/(L·s)',
                  '2.40 mg/(L·s)'
                ],
                correctIndex: 0,
                modelAnswer: 'The Oxygen Transfer Rate is calculated using OTR = kLa * (C* - CL) = 0.04 s^-1 * (8.0 mg/L - 2.0 mg/L) = 0.04 * 6.0 = 0.24 mg/(L·s).',
                explanation: 'Option A is correct: direct application of the mass transfer rate equation yields OTR = 0.04 s^-1 * (8.0 - 2.0) mg/L = 0.24 mg/(L·s). Options B, C, and D result from arithmetic errors or failing to subtract the bulk dissolved oxygen concentration.',
                hints: [
                  'Recall the governing volumetric oxygen transfer relationship: OTR = kLa * (C* - CL).',
                  'Calculate the dissolved oxygen concentration driving force by subtracting CL from C*: (8.0 - 2.0) = 6.0 mg/L.',
                  'Multiply the driving force of 6.0 mg/L by the transfer coefficient kLa = 0.04 s^-1.',
                  'Multiply the effective driving force (6.0 mg/L) by the transfer coefficient kLa (0.04 s^-1) to find the volumetric transfer rate.'
                ],
                expectedKeywords: ['otr', 'oxygen transfer rate', 'kla', 'driving force', 'calculation', 'mg/(l*s)'],
                rubric: {
                  'Formula Selection': '40% for identifying OTR = kLa(C* - CL)',
                  'Substitution & Units': '30% for correct driving force (8.0 - 2.0 mg/L)',
                  'Calculated Result': '30% for obtaining 0.24 mg/(L·s)'
                },
                diagramSvg: null
              },
              {
                id: 'bt_bd_ot_diag_1',
                questionText: 'Refer to the bioreactor oxygen mass-transfer schematic. In the classical two-film theory of gas-liquid transport for aerobic cultures, where does the dominant physical resistance to oxygen transfer reside?',
                type: 'mcq',
                format: 'Diagram',
                difficulty: 'Intermediate',
                bloomLevel: 'Analysis',
                diagramSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" class="w-full h-auto max-w-[550px]">
  <rect width="600" height="240" rx="12" fill="#FFFDF8" stroke="#E2D3A7" stroke-width="2"/>
  <rect x="30" y="40" width="160" height="160" rx="10" fill="#EBF8FF" stroke="#3182CE" stroke-width="2"/>
  <text x="110" y="30" font-family="sans-serif" font-size="12" font-weight="bold" fill="#2B6CB0" text-anchor="middle">Gas Bubble Core (C_G)</text>
  <rect x="190" y="40" width="40" height="160" fill="#E2E8F0" stroke="#718096" stroke-width="1.5" stroke-dasharray="4"/>
  <text x="210" y="225" font-family="sans-serif" font-size="10" fill="#4A5568" text-anchor="middle">Gas Film</text>
  <line x1="230" y1="40" x2="230" y2="200" stroke="#C53030" stroke-width="2"/>
  <text x="230" y="30" font-family="sans-serif" font-size="11" font-weight="bold" fill="#C53030" text-anchor="middle">Interface (C*)</text>
  <rect x="230" y="40" width="80" height="160" fill="#FED7D7" fill-opacity="0.6" stroke="#E53E3E" stroke-width="2"/>
  <text x="270" y="125" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9B2C2C" text-anchor="middle">Liquid Film (kL)</text>
  <text x="270" y="225" font-family="sans-serif" font-size="10" font-weight="bold" fill="#C53030" text-anchor="middle">Primary Resistance</text>
  <rect x="310" y="40" width="250" height="160" rx="10" fill="#E6FFFA" stroke="#319795" stroke-width="2"/>
  <text x="435" y="30" font-family="sans-serif" font-size="12" font-weight="bold" fill="#234E52" text-anchor="middle">Bulk Liquid Broth (C_L)</text>
  <path d="M 170 80 Q 230 80 230 110 T 310 170 H 450" fill="none" stroke="#2B6CB0" stroke-width="3"/>
  <text x="455" y="175" font-family="sans-serif" font-size="11" font-weight="bold" fill="#2B6CB0">DO Gradient</text>
</svg>`,
                diagramCaption: 'Two-film mass transfer model: Oxygen concentration gradient across gas-liquid boundary layer into bulk liquid broth.',
                options: [
                  'In the stagnant laminar liquid film surrounding the gas bubble, due to the low solubility of oxygen in aqueous broth',
                  'In the interior gas core of the sparged bubble, due to molecular nitrogen interference',
                  'At the stainless steel wall of the bioreactor vessel',
                  'In the gas film on the internal vapor side of the bubble interface'
                ],
                correctIndex: 0,
                modelAnswer: 'Because oxygen has very low solubility in aqueous fermentation broth (Henry’s constant is large), the gas-film resistance is negligible compared to the liquid-film resistance. Hence, the stagnant liquid film surrounding the bubble presents >95% of the total mass transfer resistance.',
                explanation: 'Option A is correct: oxygen is sparingly soluble in water (C* ~ 8 mg/L at 25°C). By two-film theory (1/K_L = 1/k_L + 1/(m*k_G)), the liquid film resistance (1/k_L) dominates the total transport resistance. Options B, C, and D are physically incorrect.',
                hints: [
                  'Observe the diagram highlighting the liquid film layer adjacent to the phase interface.',
                  'Consider the thermodynamic solubility of oxygen in water compared to highly soluble gases like ammonia.',
                  'Recall that for sparingly soluble gases, mass transfer resistance is overwhelmingly concentrated in the liquid boundary film.',
                  'Conclude that the stagnant liquid film around the bubble accounts for virtually all mass transfer resistance.'
                ],
                expectedKeywords: ['two-film theory', 'liquid film resistance', 'oxygen solubility', 'stagnant boundary layer', 'kla'],
                rubric: {
                  'Resistance Identification': '50% for identifying stagnant liquid film',
                  'Solubility Explanation': '50% for linking to low aqueous oxygen solubility'
                }
              },
              {
                id: 'bt_bd_ot_scen_1',
                questionText: 'A 5,000 L fed-batch bioreactor culturing an aerobic recombinant bacterium exhibits a sudden drop in dissolved oxygen (DO) from 45% to 8% within 20 minutes, despite constant sparging at 1.0 VVM. Physical inspection shows the culture broth has become highly viscous due to extracellular polymeric substance (EPS) accumulation. What hydrodynamic mechanism explains this oxygen limitation, and what is the primary operational mitigation?',
                type: 'mcq',
                format: 'Scenario',
                difficulty: 'Advanced',
                bloomLevel: 'Evaluation',
                options: [
                  'Increased broth viscosity suppresses turbulence and dampens bubble breakup, causing bubble coalescence that drastically reduces specific interfacial area (a); increase impeller agitation speed to restore shear-driven dispersion',
                  'High viscosity eliminates the microbial oxygen consumption rate entirely; decrease agitation speed to avoid cavitation',
                  'The dissolved oxygen probe is responding to high hydrostatic pressure; open the vessel exhaust valve to vent all headspace gas',
                  'Viscous fluids permanently decrease pure water Henry’s law constant by a factor of 100; inject liquid nitrogen into the sparger'
                ],
                correctIndex: 0,
                modelAnswer: 'As extracellular polymers increase broth viscosity, fluid turbulence is dampened and bubble coalescence accelerates, causing average bubble diameter to swell. This severely decreases the specific interfacial area (a) and increases boundary film thickness, causing kLa to plummet. The standard corrective action is ramping up impeller speed (and power input P/V) to provide sufficient shear stress for bubble redispersal.',
                explanation: 'Option A accurately diagnoses the bioreactor transport failure: high viscosity decreases Reynolds number and Kolmogorov eddy scale, encouraging bubble coalescence and drastically reducing interfacial area (a). Increasing impeller RPM elevates shear to re-break bubbles and restore kLa. Options B, C, and D represent faulty bioprocess engineering.',
                hints: [
                  'Connect fluid viscosity to fluid flow regime (Reynolds number) and shear dissipation.',
                  'When shear dissipation drops in a viscous broth, do sparged gas bubbles coalesce into larger bubbles or break up into smaller ones?',
                  'Larger bubbles have a significantly lower surface-area-to-volume ratio, slashing specific interfacial area (a).',
                  'Mitigate this by increasing agitation speed to restore high shear stresses at impeller blade tips.'
                ],
                expectedKeywords: ['bubble coalescence', 'viscosity', 'interfacial area', 'shear stress', 'impeller speed', 'kla drop'],
                rubric: {
                  'Phenomenological Diagnosis': '50% for explaining bubble coalescence and area reduction',
                  'Corrective Intervention': '50% for specifying increased agitation speed/shear'
                },
                diagramSvg: null
              }
            ]
          },
          'sterilization': {
            name: 'Sterilization',
            learningObjective: 'Analyze thermal death kinetics of bacterial endospores, Del factor calculation, and batch vs continuous media sterilization.',
            questions: [
              {
                id: 'bt_bd_st_1',
                questionText: 'In thermal media sterilization kinetics, what does the Del factor (nabla) represent?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'The natural logarithm of the ratio of initial to final viable spore count: ln(N0 / Nt)',
                  'The decimal reduction time (D-value) required to kill 90% of the microbial population',
                  'The total mechanical energy transferred by steam injection into the media',
                  'The temperature increase required to decrease the D-value by a factor of 10'
                ],
                correctIndex: 0,
                modelAnswer: 'The Del factor (nabla) is defined as the natural logarithm of the ratio of initial spore population (N0) to the final surviving spore population (Nt), given by nabla = ln(N0/Nt) = integral(kd * dt), quantifying the overall sterilization severity.',
                explanation: 'Option A is correct: the Del factor nabla = ln(N0 / Nt) = kd * t (for isothermal hold) measures the fractional reduction in viable organisms on a natural log scale. Option B describes the D-value. Option D describes the z-value. Option C is unrelated thermodynamics.',
                hints: [
                  'Recall that microbial thermal death follows first-order reaction kinetics: dN/dt = -kd * N.',
                  'Integrate this rate equation from initial population N0 at time zero to population Nt at time t.',
                  'Notice that integrating dN/N yields a natural logarithmic ratio of initial to surviving organisms.',
                  'Express the Del factor formula nabla = ln(N0 / Nt), which equals the integral of the specific death rate kd over time.'
                ],
                expectedKeywords: ['del factor', 'nabla', 'thermal death kinetics', 'first order', 'spore count', 'd-value'],
                rubric: {
                  'Mathematical Definition': '50% for nabla = ln(N0/Nt)',
                  'Kinetic Basis': '50% for linking to first-order thermal death rate kd'
                },
                diagramSvg: null
              },
              {
                id: 'bt_bd_st_2',
                questionText: 'Why is high-temperature short-time (HTST) continuous sterilization preferred over batch sterilization for heat-sensitive culture media?',
                type: 'mcq',
                format: 'Comparison',
                difficulty: 'Intermediate',
                bloomLevel: 'Analysis',
                options: [
                  'Spore thermal death has a higher activation energy than nutrient thermal destruction, favoring high temperatures with short exposure',
                  'Continuous sterilization eliminates the need for steam or pressurized heating vessels entirely',
                  'Batch sterilization cannot kill heat-resistant endospores under any heating duration',
                  'HTST sterilization permanently freezes the culture broth to destroy cell membranes'
                ],
                correctIndex: 0,
                modelAnswer: 'Thermal destruction of bacterial spores has a higher activation energy (Ea ~ 280-350 kJ/mol) than the thermal degradation of vitamins and nutrients (Ea ~ 80-120 kJ/mol). Operating at higher temperatures (e.g. 140°C) accelerates spore death much faster than nutrient damage, allowing short residence times that preserve broth quality.',
                explanation: 'Option A is correct: because Ea(spores) > Ea(nutrients), the rate constant for spore killing increases more rapidly with temperature than nutrient degradation. Short holding times at elevated temperatures achieve required spore reduction while minimizing nutrient damage. Options B, C, and D contain incorrect technical statements.',
                hints: [
                  'Compare the activation energy (Ea) of bacterial spore thermal inactivation against that of vitamin and protein degradation.',
                  'Recall the Arrhenius equation: k = A * exp(-Ea / RT).',
                  'A higher activation energy means the reaction rate is significantly more sensitive to temperature increases.',
                  'At elevated temperatures (135–145°C), spore death rate accelerates dramatically, permitting short hold times that minimize nutrient loss.'
                ],
                expectedKeywords: ['activation energy', 'arrhenius', 'nutrient degradation', 'spore inactivation', 'htst', 'continuous sterilization'],
                rubric: {
                  'Arrhenius Activation Energy Comparison': '50% for explaining Ea(spores) > Ea(nutrients)',
                  'Process Justification': '50% for explaining high temperature with short residence time'
                },
                diagramSvg: null
              }
            ]
          },
          'scale-up and mass transfer': {
            name: 'Scale-Up, Agitation & Bioprocess Kinetics',
            learningObjective: 'Analyze oxygen demand-supply matching, impeller power correlations, chemostat washout, and bioreactor scale-up constraints.',
            questions: [
              {
                id: 'bt_bd_su_1',
                questionText: 'During scale-up of an aerobic stirred-tank bioreactor from bench scale (10 L) to industrial scale (10,000 L), why does maintaining constant tip speed (N * Di) often cause dissolved oxygen depletion while keeping constant P/V drastically increases mechanical power requirements?',
                type: 'mcq',
                format: 'Comparison',
                difficulty: 'Advanced',
                bloomLevel: 'Analysis',
                options: [
                  'Maintaining constant tip speed decreases specific power input P/V inversely with impeller diameter, lowering kLa, whereas constant P/V scales power proportionally with total volume V',
                  'Impeller Reynolds number stays strictly constant regardless of vessel diameter or fluid density',
                  'Oxygen solubility C* drops to zero as hydrostatic head pressure increases with liquid depth',
                  'Turbulent eddy dissipation eliminates gas hold-up in vessels larger than 500 L'
                ],
                correctIndex: 0,
                modelAnswer: 'In turbulent stirred tanks, ungassed power scales as P ~ N^3 * Di^5 while V ~ Di^3, so constant tip speed (N*Di = const) causes P/V ~ 1/Di^2 to drop sharply at large scale, reducing kLa. Conversely, holding P/V constant requires linear growth in motor power (P ~ V).',
                explanation: 'Option A is correct: constant tip speed scales down volumetric power P/V as 1/Di^2, diminishing bubble breakup and kLa, while constant P/V preserves kLa at steep motor power cost.',
                hints: [
                  'Write ungassed turbulent power P = Np * rho * N^3 * Di^5 and tank volume V proportional to Di^3.',
                  'Express volumetric power P/V in terms of impeller tip speed (pi * N * Di) and diameter Di.',
                  'Notice P/V scales proportionally to (tip speed)^3 / Di^2.',
                  'Constant tip speed reduces P/V at larger Di, starving mass transfer, whereas constant P/V requires proportional motor capacity growth.'
                ],
                expectedKeywords: ['scale-up', 'tip speed', 'power per unit volume', 'kla', 'impeller diameter'],
                diagramSvg: null
              },
              {
                id: 'bt_bd_su_2',
                questionText: 'In an aerobic batch culture, cell biomass concentration is X = 8.0 g/L and specific oxygen uptake rate is qO2 = 1.5 mmol O2 / (g cell · h). Calculate the Oxygen Uptake Rate (OUR) required from the bioreactor sparger system.',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'OUR = qO2 * X',
                  givenParameters: { 'qO2': '1.5 mmol/(g·h)', 'X': '8.0 g/L' },
                  stepByStep: 'OUR = 1.5 * 8.0 = 12.0 mmol O2/(L·h)',
                  unit: 'mmol/(L·h)',
                  calculatedValue: 12
                },
                options: [
                  '12.0 mmol O2/(L·h)',
                  '5.33 mmol O2/(L·h)',
                  '9.50 mmol O2/(L·h)',
                  '24.0 mmol O2/(L·h)'
                ],
                correctIndex: 0,
                modelAnswer: 'Volumetric Oxygen Uptake Rate is OUR = qO2 * X = 1.5 mmol/(g·h) * 8.0 g/L = 12.0 mmol O2/(L·h). To avoid oxygen limitation, OTR must stay >= OUR.',
                explanation: 'Option A is correct: multiplying specific uptake rate qO2 (1.5) by cell density X (8.0) gives OUR = 12.0 mmol O2/(L·h).',
                hints: [
                  'Identify specific oxygen consumption rate qO2 and biomass concentration X.',
                  'Apply OUR = qO2 * X.',
                  'Check unit consistency: mmol/(g·h) multiplied by g/L leaves mmol/(L·h).',
                  'Compute the product of 1.5 and 8.0 in mmol O2/(L·h).'
                ],
                expectedKeywords: ['our', 'oxygen uptake rate', 'specific uptake', 'biomass', 'otr'],
                diagramSvg: null
              },
              {
                id: 'bt_bd_su_3',
                questionText: 'What distinguishes the impeller "flooding" regime from the desired "loading" and "complete dispersion" regimes in a sparged Rushton turbine bioreactor?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'At excessive sparge gas flow relative to impeller pumping, gas overwhelms the impeller blades and rises vertically in coarse slugs through the center without radial dispersion',
                  'Liquid medium overflows through the condenser exhaust pipe regardless of gas flow rate',
                  'Impeller rotation stops completely because hydrostatic pressure exceeds motor torque',
                  'Dissolved oxygen rises above 500% saturation due to supersonic bubble formation'
                ],
                correctIndex: 0,
                modelAnswer: 'Impeller flooding occurs when superficial gas velocity exceeds impeller gas-handling capacity: gas bypasses the turbine vertically up the shaft instead of dispersing radially into fine bubbles, sharply dropping kLa and mixing efficiency.',
                explanation: 'Option A is correct: flooding happens when high aeration rate overwhelms impeller pumping momentum, allowing large bubbles to channel directly up the axis.',
                hints: [
                  'Compare the gassing Flow Number Fl_g = Q / (N * Di^3) with the Froude number.',
                  'Visualize what happens to rising air bubbles when agitation speed N is too low for the sparge rate Q.',
                  'Notice how un-dispersed gas slugs channel vertically past the blades.',
                  'Flooding cuts gas-liquid interfacial area a and degrades bioreactor mass transfer.'
                ],
                expectedKeywords: ['flooding', 'loading', 'dispersion', 'rushton turbine', 'sparge', 'flow number'],
                diagramSvg: null
              },
              {
                id: 'bt_bd_su_4',
                questionText: 'Why does adding chemical antifoam (such as silicone oil or polypropylene glycol) to control foam frequently reduce the volumetric oxygen transfer coefficient (kLa) inside a stirred bioreactor?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Analysis',
                options: [
                  'Antifoam accumulates at the gas-liquid interface, increasing rigid film resistance (lowering kL) and promoting bubble coalescence (lowering specific interfacial area a)',
                  'Antifoam chemically precipitates all gaseous oxygen into insoluble solid oxides',
                  'Antifoam completely halts Rushton impeller rotation by freezing the culture broth',
                  'Antifoam doubles Henrys law solubility of oxygen in aqueous salts'
                ],
                correctIndex: 0,
                modelAnswer: 'Surfactant antifoams adsorb onto bubble surfaces, immobilizing the interface (reducing kL) and destabilizing liquid drainage films between colliding bubbles so small bubbles coalesce into larger bubbles (lowering a).',
                explanation: 'Option A is correct: antifoam lowers both kL (interfacial film immobilization) and a (coalescence into larger bubbles), depressing kLa.',
                hints: [
                  'Consider how hydrophobic surfactant antifoams interact with bubble surfaces.',
                  'Evaluate their dual effect on liquid-film mobility (kL) and bubble diameter/coalescence (a).',
                  'Larger coalesced bubbles have smaller surface-area-to-volume ratio.',
                  'Both kL and specific area a drop, lowering kLa.'
                ],
                expectedKeywords: ['antifoam', 'bubble coalescence', 'kla', 'interfacial area', 'film resistance'],
                diagramSvg: null
              },
              {
                id: 'bt_bd_su_5',
                questionText: 'In continuous chemostat operation modeled by Monod growth kinetics mu = mu_max * S / (Ks + S), what happens if the dilution rate D is set strictly greater than the maximum specific growth rate mu_max?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Analysis',
                options: [
                  'Cell washout occurs because biomass is removed faster than cells can divide, driving reactor cell concentration X toward zero',
                  'Steady-state biomass concentration increases exponentially without substrate consumption',
                  'Residual substrate concentration drops to zero while product yield reaches 100%',
                  'The bioreactor enters batch phase with zero outlet effluent flow'
                ],
                correctIndex: 0,
                modelAnswer: 'In a sterile-feed chemostat at steady state, mu = D. Because biological specific growth rate cannot exceed mu_max, setting D > D_crit ≈ mu_max creates a negative net accumulation rate dX/dt = (mu - D)X < 0, washing cells out of the vessel.',
                explanation: 'Option A is correct: washout occurs whenever dilution rate D = F/V exceeds maximum cell division rate mu_max.',
                hints: [
                  'Write the chemostat biomass mass balance: dX/dt = (mu - D) * X.',
                  'Recall that Monod growth rate mu saturates below mu_max.',
                  'Inspect the sign of (mu - D) when D > mu_max.',
                  'Because mu - D < 0, X decreases monotonically until complete cell washout.'
                ],
                expectedKeywords: ['chemostat', 'washout', 'dilution rate', 'monod', 'biomass balance'],
                diagramSvg: null
              },
              {
                id: 'bt_bd_su_6',
                questionText: 'When measuring kLa via the dynamic gassing-out method after stripping dissolved oxygen with nitrogen, why does a slow dissolved-oxygen (DO) electrode response time bias the apparent kLa downward if uncorrected?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Advanced',
                bloomLevel: 'Evaluation',
                options: [
                  'Membrane diffusion lag inside the Clark-type DO probe convolves electrode dynamics with actual broth oxygen accumulation, slowing the measured transient slope',
                  'Nitrogen stripping permanently turns the DO probe platinum cathode into an insulator',
                  'Slow probes pump excess pure oxygen back into the fermentation broth',
                  'DO electrode lag cancels out bulk concentration saturation C* completely'
                ],
                correctIndex: 0,
                modelAnswer: 'Clark polarographic probes have a first-order membrane diffusion time constant tau_p. When kLa * tau_p > 0.1, probe response lags behind true bulk liquid DO concentration, requiring deconvolution of probe dynamics to avoid underestimating kLa.',
                explanation: 'Option A is correct: membrane diffusion delay flattens the measured DO rise curve, causing apparent kLa to be underestimated unless probe time constant tau_p is modeled.',
                hints: [
                  'Trace oxygen transport across the polymer membrane covering a polarographic DO electrode.',
                  'Compare the probe response time constant tau_p with the mass transfer time scale 1 / kLa.',
                  'When 1 / kLa approaches tau_p, probe lag delays the observed transient curve.',
                  'Uncorrected slope fitting yields an artificially lower kLa value.'
                ],
                expectedKeywords: ['dynamic gassing-out', 'do probe', 'time constant', 'kla', 'membrane lag'],
                diagramSvg: null
              },
              {
                id: 'bt_bd_su_7',
                questionText: 'How does hydrostatic pressure in a tall (e.g. 20 m) bubble-column bioreactor affect local equilibrium saturation dissolved oxygen C* near the bottom sparger compared to the top headspace?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                options: [
                  'By Henrys law C* = pO2 / H, higher hydrostatic pressure at the tank bottom increases oxygen partial pressure pO2, elevating local C* and oxygen driving force near the sparger',
                  'Hydrostatic water pressure drives C* at the bottom strictly below top headspace C*',
                  'Henrys constant H doubles every meter of depth so no oxygen dissolves below 5 m',
                  'Atmospheric oxygen partial pressure remains unaffected by liquid head pressure'
                ],
                correctIndex: 0,
                modelAnswer: 'Total gas bubble pressure at the sparger equals headspace pressure plus hydrostatic column pressure rho*g*h. Since oxygen mole fraction yields higher partial pressure pO2, Henrys law increases equilibrium dissolved oxygen C* at the bottom.',
                explanation: 'Option A is correct: increased hydrostatic head raises total pressure and pO2, elevating C* = pO2 / H in the lower region of tall columns.',
                hints: [
                  'Write total pressure P(z) at depth h below the broth surface: P = P_top + rho * g * h.',
                  'Recall Henrys law relating dissolved saturation C* to gas-phase oxygen partial pressure pO2 = yO2 * P.',
                  'Contrast pO2 at 20 m depth (~3 atm total) with headspace (~1 atm).',
                  'Higher pO2 yields roughly proportional increases in local equilibrium solubility C*.'
                ],
                expectedKeywords: ['henrys law', 'hydrostatic pressure', 'partial pressure', 'c*', 'bubble column'],
                diagramSvg: null
              },
              {
                id: 'bt_bd_su_8',
                questionText: 'Why are mammalian cells (e.g., CHO monoclonal antibody cultures) cultivated in low-shear bioreactors using pitched-blade impellers or gentle micro-sparging instead of high-tip-speed Rushton turbines?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'Mammalian cells lack rigid peptidoglycan cell walls and suffer lethal hydrodynamic membrane rupture from intense Kolmogoroff micro-eddies and bursting bubbles',
                  'Mammalian cells strictly require anaerobic fermentation with zero oxygen supply',
                  'Pitched-blade impellers generate infinite kLa without electrical shaft power',
                  'CHO cells possess thermophilic spores that tolerate 121°C turbine shear'
                ],
                correctIndex: 0,
                modelAnswer: 'Unlike walled bacteria and yeast, animal cells have fragile lipid plasma membranes without a protective cell wall. High turbulent shear and bubble rupture at the liquid surface lyse cells, favoring gentle axial-flow impellers and Pluronic F-68 shear protectants.',
                explanation: 'Option A is correct: lack of a rigid cell wall makes mammalian cells vulnerable to small-scale Kolmogorov eddies and bubble-bursting shear.',
                hints: [
                  'Compare microbial cell wall structure (peptidoglycan/chitin) with animal cell membranes.',
                  'Evaluate where fluid shear peaks: Rushton blade trailing vortices and gas bubble bursting.',
                  'Consider how axial-flow marine/pitched-blade impellers minimize peak shear stress.',
                  'Protecting fragile animal cells requires low-shear mixing and mild sparging.'
                ],
                expectedKeywords: ['mammalian cells', 'shear sensitivity', 'cell wall', 'pitched blade', 'cho', 'eddies'],
                diagramSvg: null
              },
              {
                id: 'bt_bd_su_9',
                questionText: 'In an airlift loop bioreactor, what physical driving force circulates the culture liquid upward through the riser and downward through the downcomer without a mechanical shaft?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'The hydrostatic bulk density difference between the aerated lower-density riser column and the gas-free (or lower gas-holdup) downcomer column',
                  'Electromagnetic Lorentz forces acting on neutral dissolved glucose molecules',
                  'Centrifugal torque from external cooling jacket water pipes',
                  'Vacuum suction applied directly above the bottom sparger manifold'
                ],
                correctIndex: 0,
                modelAnswer: 'Gas injection into the riser increases riser gas holdup epsilon_r relative to downcomer epsilon_d, reducing effective riser fluid density rho_eff = rho_L*(1 - epsilon). Gravity converts this density gradient into continuous loop circulation.',
                explanation: 'Option A is correct: unequal gas holdup between riser and downcomer creates a hydrostatic pressure differential driving passive circulation.',
                hints: [
                  'Compare the average density of a gas-liquid dispersion in the sparged riser vs unsparged downcomer.',
                  'Recall that gas bubbles displace heavier liquid, creating hydrostatic pressure difference delta_P = rho_L * g * h * (epsilon_r - epsilon_d).',
                  'No mechanical impeller shaft or seal is needed.',
                  'Density differential drives natural thermosiphon-like loop circulation.'
                ],
                expectedKeywords: ['airlift bioreactor', 'riser', 'downcomer', 'gas holdup', 'density difference'],
                diagramSvg: null
              },
              {
                id: 'bt_bd_su_10',
                questionText: 'If an industrial aerobic fermenter operates with high substrate oxidation rate and insufficient cooling jacket heat-transfer area, why does temperature runaway threaten both cellular metabolism and oxygen supply simultaneously?',
                type: 'mcq',
                format: 'Scenario',
                difficulty: 'Intermediate',
                bloomLevel: 'Analysis',
                options: [
                  'Elevated temperature accelerates microbial metabolic heat and respiration demand while simultaneously reducing oxygen solubility C* in aqueous broth',
                  'Higher temperatures linearly increase aqueous dissolved oxygen solubility C* to infinite levels',
                  'Cooling jacket overheating forces the sparger compressor to inject sterile nitrogen automatically',
                  'Metabolic enthalpy drops below zero during exponential biomass doubling'
                ],
                correctIndex: 0,
                modelAnswer: 'Exothermic aerobic respiration raises broth temperature, accelerating metabolic rates (higher OUR) and enzyme denaturation while lowering equilibrium oxygen solubility C* per Henrys law, creating a dual oxygen-limitation and thermal-stress crisis.',
                explanation: 'Option A is correct: rising temperature increases cellular respiration demand while decreasing equilibrium oxygen solubility C* in water.',
                hints: [
                  'Consider how gas solubility C* changes as aqueous liquid temperature increases.',
                  'Also track what happens to enzymatic respiration rate as broth warms slightly above optimal temperature.',
                  'Notice the opposing squeeze: higher demand (OUR) meets lower driving force (C* - CL).',
                  'Metabolic heat removal via internal coils or external heat exchangers is essential at large scale.'
                ],
                expectedKeywords: ['metabolic heat', 'oxygen solubility', 'temperature runaway', 'heat transfer', 'c*'],
                diagramSvg: null
              },
              {
                id: 'bt_bd_su_11',
                questionText: 'Why is fed-batch substrate feeding used in high-cell-density Escherichia coli or Saccharomyces cerevisiae bioreactors instead of adding all glucose initially in batch mode?',
                type: 'mcq',
                format: 'Comparison',
                difficulty: 'Intermediate',
                bloomLevel: 'Analysis',
                options: [
                  'Excess initial glucose triggers osmotic inhibition and overflow metabolism (acetate or ethanol byproduct accumulation) that outpaces bioreactor OTR capacity',
                  'Fed-batch prevents cells from dividing by permanently depleting nitrogen salts',
                  'Adding all glucose at t = 0 sterilizes the vessel instantaneously via Maillard reaction',
                  'Microbes require zero carbon source after entering logarithmic phase'
                ],
                correctIndex: 0,
                modelAnswer: 'High initial glucose exceeds glycolytic/respiratory oxidative capacity (Crabtree effect in yeast or acetate overflow in E. coli) and exceeds cooling/OTR limits. Controlled exponential feeding keeps specific growth rate mu below the overflow threshold.',
                explanation: 'Option A is correct: controlled substrate limitation suppresses inhibitory overflow byproducts (acetate/ethanol) and matches oxygen uptake OUR to vessel OTR.',
                hints: [
                  'Recall Crabtree overflow metabolism (ethanol) in yeast or acetate excretion in E. coli at excess glucose.',
                  'Connect unrestricted fast growth with peak OUR exceeding maximum vessel OTR.',
                  'Fed-batch regulates specific growth rate mu via feed pump rate.',
                  'Limiting feed rate keeps metabolism oxidative, yields high biomass, and controls heat/OTR demand.'
                ],
                expectedKeywords: ['fed-batch', 'overflow metabolism', 'acetate', 'crabtree effect', 'otr', 'high cell density'],
                diagramSvg: null
              },
              {
                id: 'bt_bd_su_12',
                questionText: 'What does an online off-gas Respiratory Quotient (RQ = CER / OUR) significantly greater than 1.0 indicate during aerobic baker yeast fermentation on glucose?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Advanced',
                bloomLevel: 'Evaluation',
                options: [
                  'Anaerobic or fermentative overflow ethanol synthesis is occurring alongside incomplete glucose oxidation, signaling overfeeding or oxygen limitation',
                  'Cells have entered complete stationary dormancy with zero CO2 evolution',
                  'Pure lipid oxidation is exclusively active inside the culture',
                  'Air sparger compressors are leaking excess compressed oxygen into the broth'
                ],
                correctIndex: 0,
                modelAnswer: 'Complete aerobic glucose stoichiometry yields RQ = 1.0 (6 CO2 evolved per 6 O2 consumed). When glucose overfeeding or DO limitation induces fermentative ethanol production (generating CO2 without O2 consumption), CER/OUR rises sharply above 1.0.',
                explanation: 'Option A is correct: fermentative CO2 production without stoichiometric O2 uptake drives RQ > 1.0, alerting the controller to reduce glucose feed.',
                hints: [
                  'Compare CO2 generated and O2 consumed in full aerobic glucose oxidation: C6H12O6 + 6 O2 -> 6 CO2 + 6 H2O.',
                  'What extra gas is released during ethanol fermentation C6H12O6 -> 2 C2H5OH + 2 CO2?',
                  'Since extra CO2 evolves with zero O2 uptake, the ratio CER / OUR increases.',
                  'Closed-loop feed controllers throttle glucose feed back whenever RQ exceeds ~1.05.'
                ],
                expectedKeywords: ['respiratory quotient', 'cer', 'our', 'ethanol fermentation', 'off-gas analysis'],
                diagramSvg: null
              },
              {
                id: 'bt_bd_su_13',
                questionText: 'In thermal sterilization kinetics, how does the thermal resistance constant (z-value) complement the decimal reduction time (D-value) when scaling steam-in-place cycles across temperatures?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'The D-value is the time at a fixed temperature to reduce viable spores by 90%, while the z-value is the temperature increase required to reduce D-value by a factor of 10',
                  'Both D-value and z-value have identical units of seconds per liter of broth',
                  'The z-value measures the total steam boiler pressure drop in kilopascals',
                  'The D-value increases exponentially whenever hold temperature is raised by z degrees'
                ],
                correctIndex: 0,
                modelAnswer: 'D_T is the holding time at temperature T for one log10 (90%) survivor reduction. Across temperatures, log10(D1/D2) = (T2 - T1) / z, so raising temperature by z degrees speeds decimal spore kill tenfold.',
                explanation: 'Option A is correct: D-value quantifies kill time at constant T (90% drop), whereas z-value quantifies temperature sensitivity per decade change in D.',
                hints: [
                  'Recall the log10 survivor curve vs time slope at constant temperature: 1 log reduction takes time D.',
                  'Now plot log10(D) versus temperature T.',
                  'The temperature span causing D to drop by one decade (factor of 10) is z.',
                  'For Geobacillus stearothermophilus spores at 121°C, D ≈ 1–2 min and z ≈ 10°C.'
                ],
                expectedKeywords: ['d-value', 'z-value', 'thermal resistance', 'spores', 'log reduction'],
                diagramSvg: null
              }
            ]
          }
        }
      },

      'sterilization': {
        name: 'Sterilization',
        prerequisites: ['Microbiology', 'Chemical Reaction Kinetics', 'Thermodynamics'],
        concepts: {
          'thermal death kinetics and del factor': {
            name: 'Thermal Death Kinetics and Del Factor',
            learningObjective: 'Analyze thermal death kinetics of bacterial endospores, Del factor calculation, and batch vs continuous media sterilization.',
            questions: [
              {
                id: 'bt_st_del_1',
                questionText: 'In thermal media sterilization kinetics, what does the Del factor (nabla) represent mathematically and operationally?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'The natural logarithm of the ratio of initial to final viable spore count: nabla = ln(N0 / Nt) = integral(kd * dt)',
                  'The decimal reduction time (D-value) required to kill 90% of the microbial population',
                  'The total mechanical energy transferred by steam injection into the media',
                  'The temperature increase required to decrease the D-value by a factor of 10'
                ],
                correctIndex: 0,
                modelAnswer: 'The Del factor (nabla) is defined as the natural logarithm of the ratio of initial spore population (N0) to the final surviving spore population (Nt), given by nabla = ln(N0/Nt) = integral(kd * dt), quantifying the overall sterilization severity.',
                explanation: 'Option A is correct: the Del factor nabla = ln(N0 / Nt) = kd * t (for isothermal hold) measures the fractional reduction in viable organisms on a natural log scale. Option B describes the D-value. Option D describes the z-value. Option C is unrelated thermodynamics.',
                hints: [
                  'Recall that microbial thermal death follows first-order reaction kinetics: dN/dt = -kd * N.',
                  'Integrate this rate equation from initial population N0 at time zero to population Nt at time t.',
                  'Notice that integrating dN/N yields a natural logarithmic ratio of initial to surviving organisms.',
                  'Express the Del factor formula nabla = ln(N0 / Nt), which equals the integral of the specific death rate kd over time.'
                ],
                distractorRationales: [
                  { index: 0, isCorrect: true, type: 'Correct Answer', rationale: 'Accurately defines Del factor nabla = ln(N0 / Nt) based on first-order thermal death kinetics.' },
                  { index: 1, isCorrect: false, type: 'Plausible Misconception', rationale: 'Confuses Del factor with D-value (decimal reduction time in minutes).' },
                  { index: 2, isCorrect: false, type: 'Irrelevant Concept', rationale: 'Describes mechanical heat exchange energy rather than microbial kill kinetics.' },
                  { index: 3, isCorrect: false, type: 'Plausible Misconception', rationale: 'Confuses Del factor with z-value (thermal resistance temperature sensitivity).' }
                ],
                expectedKeywords: ['del factor', 'nabla', 'thermal death kinetics', 'first order', 'spore count', 'd-value'],
                rubric: {
                  'Mathematical Definition': '50% for nabla = ln(N0/Nt)',
                  'Kinetic Basis': '50% for linking to first-order thermal death rate kd'
                },
                diagramSvg: null
              },
              {
                id: 'bt_st_del_num_1',
                questionText: 'An industrial aerobic fermenter contains culture medium with an initial bacterial spore population of N0 = 10^9 spores. If the acceptable microbial contamination risk is Nt = 10^-3 spores (one contaminated batch per 1,000 runs), calculate the required design Del factor (nabla).',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'nabla = ln(N0 / Nt) = ln(10^9 / 10^-3) = ln(10^12) = 12 * ln(10) = 12 * 2.3026 = 27.63',
                  givenParameters: { 'N0': '10^9 spores', 'Nt': '10^-3 spores' },
                  stepByStep: '1. Ratio N0 / Nt = 10^9 / 10^-3 = 10^12. 2. nabla = ln(10^12) = 12 * 2.302585 = 27.63.',
                  unit: 'dimensionless',
                  calculatedValue: 27.63
                },
                options: [
                  '27.63 (approx 27.6)',
                  '13.82 (approx 13.8)',
                  '12.00',
                  '55.26 (approx 55.3)'
                ],
                correctIndex: 0,
                modelAnswer: 'The required Del factor is nabla = ln(N0 / Nt) = ln(10^9 / 10^-3) = ln(10^12) = 12 * ln(10) = 12 * 2.3026 = 27.63.',
                explanation: 'Option A is correct: the ratio N0 / Nt is 10^(9 - (-3)) = 10^12. The natural log of 10^12 is 12 * 2.3026 = 27.63. Option B uses base-10 logarithm scaling mistakenly divided by 2, Option C uses log10 directly without converting to natural log, and Option D doubles the result.',
                hints: [
                  'Recall the definition of the design Del factor: nabla = ln(N0 / Nt).',
                  'Divide N0 = 10^9 by Nt = 10^-3 to get the overall spore reduction ratio: 10^12.',
                  'Take the natural logarithm (ln) of 10^12, using ln(10^12) = 12 * ln(10).',
                  'Multiply 12 by ln(10) ≈ 2.3026 to obtain the numerical Del factor: 27.63.'
                ],
                distractorRationales: [
                  { index: 0, isCorrect: true, type: 'Correct Answer', rationale: 'Accurately computes nabla = ln(10^12) = 27.63.' },
                  { index: 1, isCorrect: false, type: 'Calculation Error', rationale: 'Halves result through erroneous exponent subtraction.' },
                  { index: 2, isCorrect: false, type: 'Logarithm Base Error', rationale: 'Uses common log log10(10^12) = 12 instead of natural logarithm ln.' },
                  { index: 3, isCorrect: false, type: 'Calculation Error', rationale: 'Doubled result from misapplied kinetic factor.' }
                ],
                expectedKeywords: ['del factor', 'nabla', '27.63', 'ln(n0/nt)', 'spore reduction'],
                rubric: {
                  'Logarithmic Ratio Setup': '50% for ln(10^9 / 10^-3) = ln(10^12)',
                  'Natural Logarithm Evaluation': '50% for 12 * 2.3026 = 27.63'
                },
                diagramSvg: null
              }
            ]
          }
        }
      }
    }
  },

  communication_engineering: {
    id: 'comm_eng',
    name: 'Communication Engineering',
    department: 'Electronics and Communication Engineering (ECE)',
    topics: {
      'modulation': {
        name: 'Modulation',
        concepts: {
          'principles of modulation': {
            name: 'Principles of Modulation',
            learningObjective: 'Understand the necessity of modulation, carrier translation, and spectrum allocation.',
            questions: [
              {
                id: 'ce_mod_1',
                questionText: 'What is the primary technical reason baseband audio signals (20 Hz - 20 kHz) cannot be radiated directly from practical antennas without modulation?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'Efficient radiation requires an antenna dimension proportional to lambda/4, which would require impractically massive antennas (several kilometers long)',
                  'Baseband audio signals are digital and cannot travel through the physical atmosphere',
                  'Audio electromagnetic waves travel at the speed of sound rather than the speed of light',
                  'Free space exhibits an infinite characteristic impedance to signals below 50 kHz'
                ],
                correctIndex: 0,
                modelAnswer: 'Electromagnetic radiation efficiency requires antenna lengths on the order of a quarter wavelength (lambda/4). For a 3 kHz audio signal, lambda = c / f = 3x10^8 / 3000 = 100 km, requiring a 25 km antenna. Modulating onto a high-frequency carrier (e.g. 100 MHz, lambda = 3 m) reduces antenna size to practical physical dimensions (75 cm).',
                explanation: 'Option A is correct: antenna size is inversely proportional to frequency (length ≈ lambda/4). High carrier frequencies reduce wavelength, enabling practical antenna dimensions, frequency division multiplexing, and reduced noise interference. Options B, C, and D contain fundamental physical falsehoods.',
                hints: [
                  'Consider the relationship between signal frequency (f), wavelength (lambda), and speed of light (c): lambda = c / f.',
                  'Recall the standard rule of thumb for resonant antenna dipole dimensions in terms of wavelength.',
                  'Calculate the physical wavelength for an unmodulated 3 kHz audio wave.',
                  'Recognize that modulating onto high carrier frequencies shrinks lambda, making antennas physically practical.'
                ],
                expectedKeywords: ['antenna size', 'wavelength', 'carrier frequency', 'radiation efficiency', 'quarter wavelength', 'multiplexing'],
                rubric: {
                  'Wavelength & Antenna Relationship': '50% for explaining length proportional to lambda/4',
                  'Carrier Frequency Scaling': '50% for demonstrating higher frequency yields practical dimensions'
                },
                diagramSvg: null
              },
              {
                id: 'ce_mod_num_1',
                questionText: 'An RF wireless transmitter is designed to transmit an unmodulated high-frequency sinusoidal carrier at f = 600 MHz. Assuming propagation velocity c = 3.0 x 10^8 m/s, calculate the exact physical length of a resonant quarter-wavelength (lambda / 4) monopole antenna.',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'lambda = c / f; L = lambda / 4',
                  givenParameters: { 'f': '600 MHz (600 x 10^6 Hz)', 'c': '3.0 x 10^8 m/s' },
                  stepByStep: 'lambda = (3.0 x 10^8) / (600 x 10^6) = 0.50 m (50 cm); L = 50 cm / 4 = 12.5 cm (0.125 m)',
                  unit: 'cm',
                  calculatedValue: 12.5
                },
                options: [
                  '12.5 cm (0.125 m)',
                  '50.0 cm (0.500 m)',
                  '25.0 cm (0.250 m)',
                  '6.25 cm (0.0625 m)'
                ],
                correctIndex: 0,
                modelAnswer: 'First determine wavelength: lambda = c / f = (3.0 x 10^8 m/s) / (600 x 10^6 Hz) = 0.50 m = 50 cm. For a quarter-wavelength antenna, length L = lambda / 4 = 50 cm / 4 = 12.5 cm.',
                explanation: 'Option A is correct: lambda = c/f = 0.5 m = 50 cm. Dividing by 4 gives L = 12.5 cm. Option B gives full wavelength (lambda). Option C gives half wavelength (lambda/2). Option D gives an eighth wavelength.',
                hints: [
                  'Recall the wave propagation equation relating velocity, frequency, and wavelength: c = f * lambda.',
                  'Calculate the wavelength lambda = (3 x 10^8) / (600 x 10^6) = 0.5 meters (50 cm).',
                  'Apply the quarter-wavelength relationship: L = lambda / 4.',
                  'Divide 50 cm by 4 to obtain 12.5 cm.'
                ],
                expectedKeywords: ['quarter wavelength', 'antenna length', 'propagation velocity', 'lambda', 'frequency', 'calculation'],
                rubric: {
                  'Wavelength Calculation': '50% for lambda = 0.50 m',
                  'Antenna Sizing': '50% for L = lambda/4 = 12.5 cm'
                },
                diagramSvg: null
              },
              {
                id: 'ce_mod_2',
                questionText: 'How does Frequency Modulation (FM) achieve superior noise immunity compared to Amplitude Modulation (AM)?',
                type: 'mcq',
                format: 'Comparison',
                difficulty: 'Intermediate',
                bloomLevel: 'Analysis',
                options: [
                  'Information is encoded in instantaneous frequency variations, allowing amplitude limiter circuits to clip noise spikes without losing signal information',
                  'FM signals consume less transmission bandwidth than standard AM signals',
                  'FM signals travel through physical ground waveguides that are immune to atmospheric static',
                  'FM transmission does not require an RF carrier oscillator or power amplifier'
                ],
                correctIndex: 0,
                modelAnswer: 'Most atmospheric, electrical, and thermal noise manifests as amplitude fluctuations. In FM, the message is conveyed entirely by shifts in instantaneous frequency while carrier amplitude remains constant. An FM receiver uses amplitude limiters before frequency demodulation, stripping away amplitude noise spikes without corrupting the message.',
                explanation: 'Option A is correct: an FM receiver incorporates a bandpass limiter that clamps amplitude variations to a uniform envelope, effectively removing additive amplitude noise before the discriminator detects frequency deviation. Option B is false (FM bandwidth > AM bandwidth by Carson’s rule). Options C and D are technically incorrect.',
                hints: [
                  'Consider where most natural and man-made electromagnetic interference (like lightning or motor sparks) appears on a radio wave.',
                  'Recall whether the information in FM resides in the signal’s amplitude envelope or its zero-crossing rate.',
                  'Think about what a non-linear amplitude limiter stage does to the incoming FM waveform prior to detection.',
                  'Conclude that clipping amplitude variations eliminates noise without altering the information-bearing frequency deviation.'
                ],
                expectedKeywords: ['amplitude limiter', 'noise immunity', 'instantaneous frequency', 'frequency deviation', 'carson rule'],
                rubric: {
                  'Information Representation': '50% for explaining frequency vs amplitude encoding',
                  'Limiter Function': '50% for explaining how amplitude clamping removes noise'
                },
                diagramSvg: null
              }
            ]
          }
        }
      },
      'digital modulation': {
        name: 'Digital Modulation',
        concepts: {
          'qpsk': {
            name: 'QPSK (Quadrature Phase Shift Keying)',
            learningObjective: 'Analyze constellation mapping, bit rate vs symbol rate, and phase state representation in QPSK.',
            questions: [
              {
                id: 'ce_dm_qpsk_1',
                questionText: 'In conventional Quadrature Phase Shift Keying (QPSK) digital modulation, how many distinct phase states are utilized in the signal constellation, and how many binary bits are represented by each transmitted symbol?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  '4 distinct phase states, with each symbol representing 2 binary bits (k = log2(4) = 2)',
                  '2 distinct phase states, with each symbol representing 1 binary bit',
                  '8 distinct phase states, with each symbol representing 3 binary bits',
                  '16 distinct phase states, with each symbol representing 4 binary bits'
                ],
                correctIndex: 0,
                modelAnswer: 'Conventional QPSK utilizes M = 4 distinct carrier phase states (typically separated by 90 degrees: pi/4, 3pi/4, 5pi/4, 7pi/4). Since M = 2^k, each transmitted symbol represents k = log2(4) = 2 binary bits, allowing a bandwidth efficiency twice that of binary PSK (BPSK).',
                explanation: 'Option A is correct: QPSK uses M = 4 carrier phase shifts, encoding k = log2(4) = 2 bits per symbol (e.g. 00, 01, 11, 10). Option B describes BPSK (M=2, 1 bit/symbol). Option C describes 8-PSK (M=8, 3 bits/symbol). Option D describes 16-QAM or 16-PSK (M=16, 4 bits/symbol).',
                hints: [
                  'Recall the relationship between the number of distinct signal symbols and the number of bits encoded by each symbol in digital modulation.',
                  'Consider how many binary bits can be represented by four distinct signal phase states in the constellation plane.',
                  'Use the fundamental M-ary modulation relationship between symbols M and bits per symbol: k = log2(M).',
                  'Substitute the four distinct QPSK constellation states (M = 4) into that logarithmic relationship to determine the bit capacity.'
                ],
                distractorRationales: [
                  { index: 0, isCorrect: true, type: 'Correct Answer', rationale: 'Conventional QPSK utilizes M = 4 phase states, encoding k = log2(4) = 2 bits per symbol.' },
                  { index: 1, isCorrect: false, type: 'Plausible Misconception', rationale: 'Confuses QPSK with Binary Phase Shift Keying (BPSK), which has only two phase states encoding 1 bit per symbol.' },
                  { index: 2, isCorrect: false, type: 'Related Alternative', rationale: 'Describes 8-PSK modulation where M = 8 constellation points encode 3 bits per symbol.' },
                  { index: 3, isCorrect: false, type: 'Related Alternative', rationale: 'Describes 16-QAM or 16-PSK where M = 16 constellation points encode 4 bits per symbol.' }
                ],
                expectedKeywords: ['qpsk', 'quadrature phase shift keying', 'phase states', 'bits per symbol', 'constellation', 'm-ary'],
                rubric: {
                  'Phase States': '50% for identifying 4 distinct carrier phases',
                  'Symbol Bit Capacity': '50% for calculating k = log2(4) = 2 bits/symbol'
                },
                diagramSvg: null
              },
              {
                id: 'ce_dm_qpsk_graph_1',
                questionText: 'Examine the RF transmitter power amplifier envelope response plot for modulated QPSK signals across its input drive envelope. What behavioral regime occurs when input envelope peaks exceed the linear threshold, and how does this impair QPSK communication?',
                type: 'mcq',
                format: 'Graph',
                difficulty: 'Intermediate',
                bloomLevel: 'Analysis',
                diagramSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 200" class="w-full h-auto max-w-[500px]">
  <rect width="520" height="200" rx="10" fill="#FFFDF8" stroke="#E2D3A7" stroke-width="2"/>
  <line x1="60" y1="160" x2="480" y2="160" stroke="#4A5568" stroke-width="2"/>
  <line x1="60" y1="160" x2="60" y2="30" stroke="#4A5568" stroke-width="2"/>
  <text x="270" y="190" font-family="sans-serif" font-size="11" fill="#4A5568" text-anchor="middle">Input QPSK Envelope Drive (V_in)</text>
  <text x="25" y="95" font-family="sans-serif" font-size="11" fill="#4A5568" text-anchor="middle" transform="rotate(-90 25 95)">PA Output Envelope</text>
  <line x1="240" y1="160" x2="240" y2="40" stroke="#E53E3E" stroke-width="1.5" stroke-dasharray="4"/>
  <text x="240" y="25" font-family="sans-serif" font-size="10" font-weight="bold" fill="#E53E3E" text-anchor="middle">1 dB Compression Threshold</text>
  <path d="M 60 160 L 240 80 Q 320 60 460 55" fill="none" stroke="#2B6CB0" stroke-width="3"/>
  <text x="140" y="110" font-family="sans-serif" font-size="10" fill="#2B6CB0" font-weight="bold">Linear Region</text>
  <text x="360" y="50" font-family="sans-serif" font-size="10" fill="#2B6CB0" font-weight="bold">Saturation Plateau</text>
</svg>`,
                diagramCaption: 'RF Power Amplifier AM-AM envelope transfer characteristic showing Linear Region transitioning across 1 dB Compression Threshold into Saturation Plateau for filtered QPSK signals.',
                options: [
                  'The amplifier enters non-linear gain compression along a saturation plateau, causing AM-to-AM distortion and adjacent-channel spectral regrowth of pulse-shaped QPSK',
                  'Output envelope diverges monotonically to infinite RF power regardless of DC supply rail voltage',
                  'Output power drops discontinuously to zero watts immediately past the linear threshold',
                  'Constellation phase angles remain completely immune while bit error rate falls to zero'
                ],
                correctIndex: 0,
                modelAnswer: 'Pulse-shaped QPSK undergoes amplitude zero-crossings (high PAPR). Driving an RF PA past its 1 dB compression point flattens envelope peaks along a saturation plateau, distorting constellation symmetry and regenerating out-of-band spectral sidelobes.',
                explanation: 'Option A is correct: driving pulse-shaped QPSK into the saturation plateau compresses output gain (AM-AM/AM-PM distortion), corrupting constellation points and creating spectral regrowth.',
                hints: [
                  'Observe the PA transfer curve to the right of the vertical 1 dB Compression Threshold marker.',
                  'Notice how output RF envelope flattens out into a bounded saturation plateau.',
                  'Recall that root-raised-cosine filtered QPSK has non-constant envelope fluctuations.',
                  'Gain compression on envelope peaks creates intermodulation distortion and adjacent-channel spectral regrowth (mitigated via OQPSK or pi/4-QPSK).'
                ],
                expectedKeywords: ['qpsk', 'saturation plateau', 'gain compression', 'spectral regrowth', 'papr', 'linear region'],
                rubric: {
                  'Graph Interpretation': '50% for identifying Linear Region to Saturation Plateau transition',
                  'RF Impact': '50% for linking compression to spectral regrowth and constellation distortion'
                }
              }
            ]
          },
          'bit rate and bandwidth scaling': {
            name: 'Symbol Rate & Passband Bandwidth Scaling',
            learningObjective: 'Relate binary bit rate, M-ary symbol rate, and raised-cosine passband bandwidth.',
            questions: [
              {
                id: 'ce_dm_qpsk_rate_num',
                questionText: 'A digital microwave link uses QPSK modulation to transmit a serial binary stream at bit rate Rb = 12 Mbps through a root-raised-cosine pulse-shaping filter with roll-off alpha = 0.25. Calculate the required QPSK symbol rate (Rs) and null-to-null passband bandwidth (BT).',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'Rs = Rb / log2(4) = Rb / 2; BT = Rs * (1 + alpha)',
                  givenParameters: { 'Rb': '12 Mbps', 'M': '4 (QPSK)', 'alpha': '0.25' },
                  stepByStep: 'Rs = 12 Mbps / 2 bits/sym = 6 Mbaud; BT = 6 Mbaud * (1 + 0.25) = 7.5 MHz',
                  unit: 'MHz',
                  calculatedValue: 7.5
                },
                options: [
                  'Rs = 6 Mbaud, BT = 7.5 MHz',
                  'Rs = 12 Mbaud, BT = 15.0 MHz',
                  'Rs = 3 Mbaud, BT = 3.75 MHz',
                  'Rs = 6 Mbaud, BT = 6.0 MHz'
                ],
                correctIndex: 0,
                modelAnswer: 'Since QPSK encodes k = 2 bits per symbol, symbol rate Rs = Rb / 2 = 12 / 2 = 6 Mbaud. With roll-off factor alpha = 0.25, occupied passband bandwidth BT = Rs * (1 + alpha) = 6 * 1.25 = 7.5 MHz.',
                explanation: 'Option A is correct: Rs = 12 Mbps / 2 = 6 Mbaud, and raised-cosine occupied bandwidth BT = 6 * (1 + 0.25) = 7.5 MHz.',
                hints: [
                  'First determine bits per symbol k = log2(M) = 2 for QPSK.',
                  'Compute symbol rate Rs = Rb / k = 12 Mbps / 2 = 6 Mbaud.',
                  'Apply the raised-cosine passband bandwidth equation BT = Rs * (1 + alpha).',
                  'Substitute Rs = 6 Mbaud and alpha = 0.25 into the raised-cosine bandwidth relation.'
                ],
                expectedKeywords: ['qpsk', 'symbol rate', 'bit rate', 'baud', 'roll-off', 'bandwidth'],
                diagramSvg: null
              }
            ]
          }
        }
      },
      'gmsk': {
        name: 'GMSK / MSK Modulation & Demodulation',
        concepts: {
          'gmsk demodulation': {
            name: 'GMSK Demodulation',
            learningObjective: 'Analyze Gaussian pulse shaping, constant envelope properties, and coherent/non-coherent demodulation in GMSK.',
            questions: [
              {
                id: 'ce_gmsk_1',
                questionText: 'What is the primary purpose of Gaussian pulse shaping in GMSK modulation?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  "To limit the signal's occupied bandwidth by shaping the frequency-modulating data pulses.",
                  "To eliminate the need for a carrier signal.",
                  "To guarantee error-free reception regardless of channel noise.",
                  "To convert every received symbol directly into an analog audio signal."
                ],
                correctIndex: 0,
                modelAnswer: "Gaussian pulse shaping applies a Gaussian pre-modulation filter to baseband rectangular pulses, smoothing phase transitions and strictly limiting the occupied RF bandwidth by suppressing spectral sidelobes.",
                explanation: "Option A is correct: Gaussian filtering pre-shapes frequency-modulating pulses to suppress out-of-band spectral sidelobes, confining bandwidth within the channel. Option B is false because GMSK uses a high-frequency carrier. Option C is false because channel noise still introduces bit errors. Option D is false because pulse shaping modulates digital data, not audio conversion.",
                hints: [
                  "Consider the frequency spectrum and sidelobes of rectangular frequency-shift keying pulses versus smooth Gaussian pulses.",
                  "Recall how sharp symbol transitions in MSK generate substantial adjacent-channel interference.",
                  "Focus on how pre-modulation filtering confines transmitted RF power within the assigned spectral channel.",
                  "Recognize that Gaussian filtering suppresses spectral sidelobes, strictly limiting occupied RF bandwidth."
                ],
                expectedKeywords: ['gaussian pulse shaping', 'occupied bandwidth', 'spectral efficiency', 'sidelobes', 'constant envelope', 'pre-modulation filter'],
                rubric: {
                  'Bandwidth Confinement': '50% for explaining suppression of spectral sidelobes',
                  'Pulse Shaping Mechanics': '50% for identifying pre-modulation filtering of frequency pulses'
                },
                diagramSvg: null
              },
              {
                id: 'ce_gmsk_2',
                questionText: 'Why does GMSK retain a constant envelope characteristic, and why is this critical for mobile RF power amplifiers (such as in GSM)?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Analysis',
                options: [
                  'Modulation occurs strictly in carrier frequency and phase with constant magnitude, allowing high-efficiency non-linear Class C power amplifiers to operate at saturation without spectral regrowth',
                  'Amplitude varies linearly with bit rate to cancel out-of-band adjacent channel interference',
                  'Baseband digital pulses produce pure DC levels that completely bypass the RF power amplification stage',
                  'Phase transitions strictly avoid the origin by superimposing an unmodulated continuous-wave pilot tone'
                ],
                correctIndex: 0,
                modelAnswer: 'Continuous phase frequency shift keying (CPFSK) like GMSK has constant amplitude envelope |s(t)| = A, enabling non-linear Class C power amplifiers to run at high power efficiency without causing non-linear AM-to-AM distortion and adjacent channel spectral regrowth.',
                explanation: 'Option A is correct: the constant envelope property allows transmitters to employ saturated non-linear power amplifiers (such as Class C), which provide superior power efficiency critical for battery-powered mobile terminals without producing spectral splatter.',
                hints: [
                  'Recall the power efficiency difference between linear Class A/AB amplifiers and non-linear Class C amplifiers.',
                  'Consider what happens to non-constant envelope signals when passed through non-linear amplifiers.',
                  'Notice that GMSK modulates phase continuously while keeping RF envelope magnitude constant.',
                  'Conclude that constant envelope prevents non-linear distortion and spectral regrowth in saturated Class C amplifiers.'
                ],
                expectedKeywords: ['constant envelope', 'class c', 'power amplifier', 'saturation', 'spectral regrowth', 'power efficiency'],
                rubric: {
                  'Envelope Invariant': '50% for constant envelope in phase/frequency modulation',
                  'Amplifier Saturation': '50% for high-efficiency non-linear amplifier without spectral regrowth'
                },
                diagramSvg: null
              }
            ]
          }
        }
      },
      'sampling and pcm': {
        name: 'Sampling & Pulse Code Modulation (PCM)',
        concepts: {
          'pcm and nyquist': {
            name: 'Nyquist Sampling & Quantization',
            learningObjective: 'Calculate Nyquist sampling rates, uniform quantization intervals, and digital bit rates in PCM transmission.',
            questions: [
              {
                id: 'ce_pcm_num_1',
                questionText: 'A bandlimited analog voice signal with maximum frequency f_max = 4 kHz is sampled at the standard Nyquist rate and encoded using an 8-bit uniform quantizer (n = 8 bits/sample). What is the resulting transmission bit rate (R_b)?',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'f_s = 2 * f_max; R_b = n * f_s',
                  givenParameters: { 'f_max': '4 kHz (4000 Hz)', 'n': '8 bits/sample' },
                  stepByStep: '1. Nyquist sampling rate f_s = 2 * 4 kHz = 8 kHz (8000 samples/s). 2. Transmission bit rate R_b = n * f_s = 8 * 8000 = 64000 bps = 64 kbps.',
                  unit: 'kbps',
                  calculatedValue: 64
                },
                options: [
                  '64 kbps (64000 bps)',
                  '32 kbps (32000 bps)',
                  '128 kbps (128000 bps)',
                  '16 kbps (16000 bps)'
                ],
                correctIndex: 0,
                modelAnswer: 'The Nyquist rate is f_s = 2 * f_max = 2 * 4 kHz = 8 kHz. Encoding each sample with 8 bits gives a transmission bit rate R_b = n * f_s = 8 * 8000 = 64,000 bps = 64 kbps.',
                explanation: 'Option A is correct: Nyquist theorem requires f_s >= 2*f_max = 8 kHz. With 8 bits per sample, R_b = 8 * 8000 = 64000 bps = 64 kbps. The other options result from using f_s = f_max, 16 bits, or arithmetic errors.',
                hints: [
                  'Recall the Nyquist sampling criterion for minimum sampling frequency: f_s = 2 * f_max.',
                  'Calculate the minimum sampling rate: f_s = 2 * 4000 Hz = 8000 samples/second.',
                  'Multiply sampling rate by number of bits per sample: R_b = n * f_s = 8 * 8000.',
                  'Calculate R_b = 64000 bps = 64 kbps.'
                ],
                expectedKeywords: ['nyquist rate', 'sampling frequency', 'quantization', 'bit rate', '64 kbps', 'pcm'],
                rubric: {
                  'Sampling Rate Determination': '50% for f_s = 8 kHz',
                  'Bit Rate Calculation': '50% for R_b = 64 kbps'
                },
                diagramSvg: null
              }
            ]
          }
        }
      },
      'transmission lines': {
        name: 'Transmission Lines & Microwave Engineering',
        concepts: {
          'vswr and reflection coefficient': {
            name: 'VSWR & Reflection Coefficient',
            learningObjective: 'Compute reflection coefficient, standing wave ratio, and impedance mismatch on RF transmission lines.',
            questions: [
              {
                id: 'ce_txline_num_1',
                questionText: 'A lossless transmission line with characteristic impedance Z_0 = 50 ohms is terminated with a purely resistive load of Z_L = 100 ohms. Calculate the Voltage Standing Wave Ratio (VSWR) on the line.',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'Gamma = (Z_L - Z_0) / (Z_L + Z_0); VSWR = (1 + |Gamma|) / (1 - |Gamma|)',
                  givenParameters: { 'Z_0': '50 ohms', 'Z_L': '100 ohms' },
                  stepByStep: '1. Reflection coefficient Gamma = (100 - 50)/(100 + 50) = 50/150 = 1/3 ≈ 0.333. 2. VSWR = (1 + 0.333)/(1 - 0.333) = 1.333/0.667 = 2.0.',
                  unit: 'ratio',
                  calculatedValue: 2.0
                },
                options: [
                  '2.0:1 (VSWR = 2.0)',
                  '1.5:1 (VSWR = 1.5)',
                  '3.0:1 (VSWR = 3.0)',
                  '0.5:1 (VSWR = 0.5)'
                ],
                correctIndex: 0,
                modelAnswer: 'Reflection coefficient Gamma = (100 - 50)/(100 + 50) = 50/150 = 1/3 = 0.333. VSWR = (1 + |Gamma|) / (1 - |Gamma|) = (1 + 1/3) / (1 - 1/3) = (4/3) / (2/3) = 2.0.',
                explanation: 'Option A is correct: Gamma = (Z_L - Z_0)/(Z_L + Z_0) = 50/150 = 0.333. VSWR = (1 + 0.333)/(1 - 0.333) = 2.0. VSWR is always >= 1.0.',
                hints: [
                  'Recall the formula for reflection coefficient Gamma in terms of load impedance Z_L and characteristic impedance Z_0.',
                  'Compute Gamma = (100 - 50) / (100 + 50) = 50 / 150 = 1/3 ≈ 0.333.',
                  'Apply the relation VSWR = (1 + |Gamma|) / (1 - |Gamma|).',
                  'Calculate VSWR = (1 + 1/3) / (1 - 1/3) = (4/3) / (2/3) = 2.0.'
                ],
                expectedKeywords: ['vswr', 'reflection coefficient', 'characteristic impedance', 'load impedance', 'standing wave'],
                rubric: {
                  'Reflection Coefficient': '50% for Gamma = 0.333',
                  'VSWR Evaluation': '50% for VSWR = 2.0'
                },
                diagramSvg: null
              }
            ]
          }
        }
      },
      'information theory': {
        name: 'Information Theory & Channel Capacity',
        concepts: {
          'shannon capacity': {
            name: 'Shannon-Hartley Channel Capacity',
            learningObjective: 'Apply the Shannon-Hartley theorem to calculate theoretical maximum data rates across bandlimited noisy channels.',
            questions: [
              {
                id: 'ce_it_num_1',
                questionText: 'An AWGN communication channel has a bandwidth B = 3 kHz and a received signal-to-noise ratio SNR = 1023 (approximately 30 dB). According to the Shannon-Hartley theorem, what is the theoretical maximum channel capacity (C)?',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'C = B * log2(1 + SNR)',
                  givenParameters: { 'B': '3000 Hz', 'SNR': '1023' },
                  stepByStep: 'C = 3000 * log2(1 + 1023) = 3000 * log2(1024) = 3000 * 10 = 30000 bps = 30 kbps.',
                  unit: 'kbps',
                  calculatedValue: 30
                },
                options: [
                  '30 kbps (30000 bps)',
                  '3 kbps (3000 bps)',
                  '10 kbps (10000 bps)',
                  '90 kbps (90000 bps)'
                ],
                correctIndex: 0,
                modelAnswer: 'According to Shannon-Hartley theorem: C = B * log2(1 + SNR) = 3000 * log2(1 + 1023) = 3000 * log2(1024) = 3000 * 10 = 30,000 bps = 30 kbps.',
                explanation: 'Option A is correct: C = B * log2(1 + SNR) = 3000 * log2(1024) = 3000 * 10 = 30000 bps = 30 kbps. Other options represent incomplete computations.',
                hints: [
                  'State the Shannon-Hartley channel capacity formula relating bandwidth B and SNR: C = B * log2(1 + SNR).',
                  'Notice that 1 + SNR = 1 + 1023 = 1024 = 2^10.',
                  'Evaluate log2(1024) = 10 bits/symbol.',
                  'Multiply bandwidth B = 3000 Hz by 10 to obtain C = 30000 bps = 30 kbps.'
                ],
                expectedKeywords: ['shannon capacity', 'bandwidth', 'snr', 'log2', '30 kbps', 'channel capacity'],
                rubric: {
                  'Log2 Evaluation': '50% for log2(1024) = 10',
                  'Capacity Multiplication': '50% for C = 30 kbps'
                },
                diagramSvg: null
              },
              {
                id: 'ce_it_scen_1',
                questionText: 'An RF systems engineer is optimizing a deep-space satellite transponder over a channel with bandwidth B = 500 kHz and SNR = 15 dB. During anomalous solar plasma activity, the received noise power doubles while signal power remains unchanged. Under the Shannon-Hartley theorem, what architectural trade-off must the modulation and coding scheme immediately adopt to maintain zero error rate across this degraded link?',
                type: 'mcq',
                format: 'Scenario',
                difficulty: 'Advanced',
                bloomLevel: 'Evaluation',
                options: [
                  'Adaptively reduce the spectral efficiency and constellation density to lower the transmission bit rate below the newly diminished Shannon capacity C = B * log2(1 + SNR)',
                  'Increase the transmission symbol rate above channel bandwidth to overcome plasma absorption through intersymbol interference',
                  'Disable forward error correction (FEC) parity blocks to maximize payload throughput under degraded SNR',
                  'Invert the carrier phase by 180 degrees to cancel out thermal Gaussian background noise'
                ],
                correctIndex: 0,
                modelAnswer: 'Under the Shannon-Hartley theorem C = B·log2(1 + S/N), doubling noise power reduces channel capacity. To prevent bit errors from diverging, adaptive modulation and coding (AMC) must downshift to a lower constellation order and lower code rate, keeping throughput strictly within the diminished channel capacity.',
                explanation: 'Option A is correct: Shannon channel capacity sets the theoretical upper bound for error-free transmission. When SNR degrades, transmission bit rate must be downscaled below the new capacity bound. Options B, C, and D violate communication principles or accelerate failure.',
                hints: [
                  'Recall the Shannon-Hartley channel capacity formula: C = B * log2(1 + SNR).',
                  'Consider how doubling noise power impacts the signal-to-noise ratio and theoretical capacity bound.',
                  'Examine how modern adaptive modulation and coding (AMC) responds to link degradation.',
                  'Conclude that lowering constellation density reduces data rate to remain within the diminished capacity.'
                ],
                expectedKeywords: ['shannon-hartley', 'channel capacity', 'adaptive modulation', 'snr degradation', 'error-free bound'],
                rubric: {
                  'Capacity Bound Analysis': '50% for identifying capacity reduction via C = B*log2(1+SNR)',
                  'Adaptive Engineering Mitigation': '50% for selecting adaptive reduction of transmission rate'
                },
                diagramSvg: null
              },

            ]
          }
        }
      }
    }
  },

  control_systems: {
    id: 'control_sys',
    name: 'Control Systems',
    department: 'Electrical and Electronics Engineering',
    topics: {
      'bode plot stability analysis': {
        name: 'Bode Plot Stability Analysis',
        concepts: {
          'gain and phase margins': {
            name: 'Gain and Phase Margins',
            learningObjective: 'Evaluate closed-loop stability from open-loop frequency response, gain crossover frequency, and phase margin.',
            questions: [
              {
                id: 'cs_bp_gm_1',
                questionText: 'How is the Gain Margin (GM) formally determined from an open-loop Bode plot?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'The negative of the open-loop magnitude in dB at the phase crossover frequency where phase angle equals -180 degrees',
                  'The phase angle in degrees at the gain crossover frequency where magnitude equals 0 dB',
                  'The frequency at which closed-loop resonant peak magnitude reaches maximum amplification',
                  'The slope of the magnitude curve in dB/decade at high frequency asymptotes'
                ],
                correctIndex: 0,
                modelAnswer: 'The Gain Margin (GM) is defined as the factor by which open-loop gain can be increased before the closed-loop system becomes unstable. On a Bode plot, it is measured at the phase crossover frequency (where phase = -180°): GM(dB) = -20*log10|G(j*omega_pc)|.',
                explanation: 'Option A is the exact definition of Gain Margin: GM(dB) = -|G(j*omega_pc)|_dB at the phase crossover frequency where arg(G) = -180°. Option B defines the Phase Margin (PM = 180° + phase at gain crossover). Options C and D define resonant peak and roll-off rate.',
                hints: [
                  'Identify the two critical reference points: gain crossover frequency (|G| = 0 dB) and phase crossover frequency (phase = -180°).',
                  'Recall which crossover frequency is used to measure Gain Margin.',
                  'At the phase crossover frequency (omega_pc), determine how far the magnitude is below 0 dB.',
                  'Express the formulation: GM(dB) = -20*log10|G(j*omega_pc)|, representing allowable gain increase before instability.'
                ],
                distractorRationales: [
                  { index: 0, isCorrect: true, type: 'Correct Answer', rationale: 'Gain Margin is formally defined at the phase crossover frequency (where phase = -180 degrees) as -20*log10|G(j*omega_pc)|.' },
                  { index: 1, isCorrect: false, type: 'Plausible Misconception', rationale: 'Confuses Gain Margin with Phase Margin (evaluated at gain crossover where magnitude = 0 dB).' },
                  { index: 2, isCorrect: false, type: 'Related Alternative', rationale: 'Defines the closed-loop resonant peak Mr and resonant frequency omega_r rather than open-loop Gain Margin.' },
                  { index: 3, isCorrect: false, type: 'Related Alternative', rationale: 'Describes the asymptotic high-frequency roll-off rate rather than stability margin.' }
                ],
                expectedKeywords: ['gain margin', 'phase crossover frequency', 'phase margin', '0 db', '-180 degrees', 'stability'],
                rubric: {
                  'Phase Crossover Identification': '50% for identifying omega_pc where phase = -180°',
                  'Magnitude Formulation': '50% for GM(dB) = -|G(j*omega_pc)|_dB'
                },
                diagramSvg: null
              },
              {
                id: 'cs_bp_num_1',
                questionText: 'A unity-feedback closed-loop control system has an open-loop frequency response G(jw). At the gain crossover frequency w_gc = 2.5 rad/s (where |G(jw_gc)| = 0 dB), the measured phase angle is /_G(jw_gc) = -135 degrees. Calculate the exact Phase Margin (PM) of the system and indicate its stability status.',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'PM = 180° + /_G(jw_gc)',
                  givenParameters: { 'w_gc': '2.5 rad/s', '/_G(jw_gc)': '-135°' },
                  stepByStep: 'PM = 180° + (-135°) = +45° (Positive PM indicates stable closed-loop operation)',
                  unit: 'degrees',
                  calculatedValue: 45
                },
                options: [
                  '+45 degrees (Stable)',
                  '-45 degrees (Unstable)',
                  '+135 degrees (Marginally Stable)',
                  '-180 degrees (Oscillatory)'
                ],
                correctIndex: 0,
                modelAnswer: 'Phase Margin is calculated from PM = 180° + phi_gc. Given phi_gc = -135° at the 0 dB gain crossover frequency, PM = 180° + (-135°) = +45°. Because PM > 0°, the minimum-phase closed-loop system is stable.',
                explanation: 'Option A is correct: PM = 180° + (-135°) = +45°. A positive phase margin of 45° provides healthy closed-loop damping and stability. Options B, C, and D stem from arithmetic signs or confusing crossover definitions.',
                hints: [
                  'Recall the definition of Phase Margin: PM = 180° + /_G(jw_gc).',
                  'Identify the phase angle at the gain crossover frequency: -135 degrees.',
                  'Add 180 degrees to -135 degrees: 180 - 135 = +45 degrees.',
                  'Since PM is positive (+45°), the system is stable.'
                ],
                expectedKeywords: ['phase margin', 'gain crossover frequency', 'stability', '180 degrees', 'degrees'],
                rubric: {
                  'Formula Selection': '40% for PM = 180° + /_G(jw_gc)',
                  'Calculation': '40% for obtaining +45°',
                  'Stability Determination': '20% for concluding stability'
                },
                diagramSvg: null
              },
              {
                id: 'cs_bp_diag_1',
                questionText: 'Refer to the open-loop Bode Plot diagram below. Based on the 0 dB gain crossover frequency (w_gc) and -180 degree phase crossover frequency (w_pc), what are the approximate Gain Margin (GM) and Phase Margin (PM)?',
                type: 'mcq',
                format: 'Diagram',
                difficulty: 'Intermediate',
                bloomLevel: 'Analysis',
                diagramSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 280" class="w-full h-auto max-w-[550px]">
  <rect width="600" height="280" rx="12" fill="#FFFDF8" stroke="#E2D3A7" stroke-width="2"/>
  <!-- Magnitude Subplot -->
  <line x1="60" y1="20" x2="60" y2="130" stroke="#718096" stroke-width="1.5"/>
  <line x1="60" y1="75" x2="560" y2="75" stroke="#C53030" stroke-width="1.5" stroke-dasharray="4"/>
  <text x="50" y="79" font-family="sans-serif" font-size="10" font-weight="bold" fill="#C53030" text-anchor="end">0 dB</text>
  <path d="M 60 40 Q 200 50 300 75 T 500 125" fill="none" stroke="#2B6CB0" stroke-width="2.5"/>
  <circle cx="300" cy="75" r="4" fill="#2B6CB0"/>
  <text x="300" y="65" font-family="sans-serif" font-size="10" font-weight="bold" fill="#2B6CB0" text-anchor="middle">w_gc (0 dB)</text>
  <!-- Phase Subplot -->
  <line x1="60" y1="150" x2="60" y2="260" stroke="#718096" stroke-width="1.5"/>
  <line x1="60" y1="225" x2="560" y2="225" stroke="#C53030" stroke-width="1.5" stroke-dasharray="4"/>
  <text x="50" y="229" font-family="sans-serif" font-size="10" font-weight="bold" fill="#C53030" text-anchor="end">-180°</text>
  <path d="M 60 170 Q 200 175 300 190 T 420 225 T 520 250" fill="none" stroke="#D69E2E" stroke-width="2.5"/>
  <circle cx="420" cy="225" r="4" fill="#D69E2E"/>
  <text x="420" y="215" font-family="sans-serif" font-size="10" font-weight="bold" fill="#D69E2E" text-anchor="middle">w_pc (-180°)</text>
  <!-- Margins Annotations -->
  <line x1="300" y1="75" x2="300" y2="190" stroke="#4A5568" stroke-width="1" stroke-dasharray="2"/>
  <line x1="300" y1="190" x2="300" y2="225" stroke="#2F855A" stroke-width="3"/>
  <text x="310" y="210" font-family="sans-serif" font-size="10" font-weight="bold" fill="#2F855A">PM = +35°</text>
  <line x1="420" y1="105" x2="420" y2="225" stroke="#4A5568" stroke-width="1" stroke-dasharray="2"/>
  <line x1="420" y1="75" x2="420" y2="105" stroke="#2F855A" stroke-width="3"/>
  <text x="430" y="95" font-family="sans-serif" font-size="10" font-weight="bold" fill="#2F855A">GM = +12 dB</text>
</svg>`,
                diagramCaption: 'Bode Plot Diagram: Gain crossover (w_gc) and Phase crossover (w_pc) with positive Gain Margin (GM) and Phase Margin (PM).',
                options: [
                  'GM ≈ +12 dB (at w_pc) and PM ≈ +35 degrees (at w_gc), indicating stable closed-loop behavior',
                  'GM ≈ -12 dB and PM ≈ -35 degrees, indicating severe closed-loop instability',
                  'GM = 0 dB and PM = 0 degrees, indicating marginal oscillation',
                  'GM cannot be measured because w_pc occurs at infinite frequency'
                ],
                correctIndex: 0,
                modelAnswer: 'From the Bode plot diagram, at the phase crossover frequency w_pc (where phase = -180°), the magnitude curve is 12 dB below the 0 dB line, giving GM = +12 dB. At the gain crossover frequency w_gc (where magnitude = 0 dB), the phase curve is 35° above the -180° line, giving PM = +35°. Both margins are positive, ensuring stable closed-loop operation.',
                explanation: 'Option A is correct: the diagram clearly annotates GM = +12 dB at w_pc and PM = +35° at w_gc. With w_gc < w_pc and both margins positive, the system is stable with healthy transient response. Options B, C, and D contradict the annotated graphical data.',
                hints: [
                  'Inspect the upper plot at w_pc: the vertical green line shows the distance from 0 dB down to the magnitude curve.',
                  'Inspect the lower plot at w_gc: the vertical green line shows the distance from -180° up to the phase curve.',
                  'Notice that the magnitude is below 0 dB when phase hits -180°, which means GM is positive (+12 dB).',
                  'Notice that the phase is above -180° when magnitude hits 0 dB, which means PM is positive (+35°).'
                ],
                expectedKeywords: ['bode plot diagram', 'gain margin', 'phase margin', 'w_gc', 'w_pc', 'crossover frequency'],
                rubric: {
                  'Gain Margin Readout': '50% for identifying GM = +12 dB at w_pc',
                  'Phase Margin Readout': '50% for identifying PM = +35° at w_gc'
                }
              },
              {
                id: 'cs_bp_scen_1',
                questionText: 'An industrial robotic arm position servomechanism experiences excessive oscillatory overshoot (45%) and a sluggish settling time of 6.2 seconds under step displacement commands. Frequency-domain analysis shows Gain Margin GM = 16 dB, but Phase Margin PM is only 11 degrees at w_gc = 4 rad/s. Which controller compensation strategy will most effectively increase Phase Margin to > 45 degrees without reducing steady-state positional accuracy?',
                type: 'mcq',
                format: 'Scenario',
                difficulty: 'Advanced',
                bloomLevel: 'Evaluation',
                options: [
                  'Insert a Phase-Lead compensator designed to add maximum phase lead in the vicinity of w_gc, increasing phase margin and system damping',
                  'Insert a pure high-gain integrator to shift the phase down by an additional -90 degrees across all frequencies',
                  'Disable the closed-loop feedback sensor entirely and run the servomechanism in open loop',
                  'Reduce the phase crossover frequency to 0 rad/s by adding infinite series delay'
                ],
                correctIndex: 0,
                modelAnswer: 'A Phase-Lead compensator provides positive phase angle (lead) in a specified frequency band around the gain crossover frequency, directly elevating the Phase Margin (from 11° to > 45°). This increases the damping ratio, dampens transient oscillations, and shortens settling time without degrading steady-state accuracy.',
                explanation: 'Option A is correct: Phase-lead compensation contributes positive phase shift near w_gc, boosting damping ratio zeta ≈ PM / 100 and eliminating excessive overshoot. Option B would introduce negative phase lag, pushing PM negative and causing instability. Options C and D are unviable.',
                hints: [
                  'Analyze the cause of oscillatory overshoot: low phase margin (11°) directly corresponds to low damping ratio (zeta ≈ 0.11).',
                  'Identify which type of compensator adds positive phase shift near the gain crossover frequency.',
                  'Recall that a Phase-Lead compensator has a transfer function (s + z)/(s + p) with z < p, generating positive phase lead.',
                  'Synthesize that adding phase lead boosts Phase Margin to the desired 45°-50° range, stabilizing the response.'
                ],
                expectedKeywords: ['phase-lead compensator', 'phase margin', 'damping ratio', 'overshoot', 'transient response', 'gain crossover'],
                rubric: {
                  'Diagnostic Link': '50% for linking low PM to low damping and overshoot',
                  'Compensation Strategy': '50% for selecting phase-lead compensation to elevate PM'
                },
                diagramSvg: null
              }
            ]
          }
        }
      },
      'frequency response': {
        name: 'Frequency Response',
        concepts: {
          'bode plot': {
            name: 'Bode Plot',
            learningObjective: 'Interpret magnitude and phase frequency response plots, determine gain margin and phase margin, and assess closed-loop stability.',
            questions: [
              {
                id: 'cs_fr_bp_1',
                questionText: 'When evaluating closed-loop stability from an open-loop frequency response on a Bode Plot, how are the Gain Margin (GM) and Phase Margin (PM) determined?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'GM is measured at the phase crossover frequency (where phase = -180°), and PM is measured at the gain crossover frequency (where magnitude = 0 dB)',
                  'GM is measured at the gain crossover frequency (0 dB), and PM is measured at the phase crossover frequency (-180°)',
                  'Both GM and PM are measured strictly at zero frequency (DC steady-state condition)',
                  'GM and PM are measured only when open-loop poles lie on the right-half s-plane'
                ],
                correctIndex: 0,
                modelAnswer: 'On an open-loop Bode plot, Gain Margin is defined at the phase crossover frequency omega_pc (where phase = -180°) as GM(dB) = -20*log10|G(j*omega_pc)|. Phase Margin is defined at the gain crossover frequency omega_gc (where |G(j*omega_gc)| = 1 or 0 dB) as PM = 180° + arg(G(j*omega_gc)).',
                explanation: 'Option A is correct: By definition, the phase crossover frequency (where phase = -180°) determines allowable gain increase (Gain Margin), while the gain crossover frequency (where magnitude = 0 dB) determines allowable phase lag before instability (Phase Margin). Options B, C, and D transpose or misstate these fundamental frequency-domain definitions.',
                hints: [
                  'Identify the two critical crossover frequencies: gain crossover (0 dB magnitude) and phase crossover (-180 degrees phase).',
                  'Recall which frequency dictates the allowable gain increase before the system reaches unity gain with 180-degree phase shift.',
                  'Remember that Gain Margin is evaluated at the phase crossover frequency (-180°).',
                  'Confirm that Phase Margin is evaluated at the gain crossover frequency (0 dB).'
                ],
                expectedKeywords: ['bode plot', 'gain margin', 'phase margin', 'gain crossover', 'phase crossover', 'stability'],
                rubric: {
                  'Phase Crossover / GM': '50% for identifying GM at phase crossover (-180°)',
                  'Gain Crossover / PM': '50% for identifying PM at gain crossover (0 dB)'
                },
                diagramSvg: null
              }
            ]
          }
        }
      },
      'pid_control': {
        name: 'PID Controller Design & Tuning',
        concepts: {
          'pid action': {
            name: 'PID Action & Steady-State Error Elimination',
            learningObjective: 'Analyze Proportional, Integral, and Derivative control actions, pole placement, and steady-state error elimination.',
            questions: [
              {
                id: 'cs_pid_1',
                questionText: 'In a classical closed-loop PID controller, what specific mathematical and operational function does the Integral (I) term provide that Proportional (P) action alone cannot accomplish?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'It integrates tracking error over time, raising the open-loop system type number to completely eliminate steady-state error for step reference inputs',
                  'It anticipates future error trajectories based on rate of change to reduce initial rise time',
                  'It filters high-frequency sensor noise to prevent derivative actuator saturation',
                  'It shifts the system open-loop poles into the right-half s-plane to accelerate transient decay'
                ],
                correctIndex: 0,
                modelAnswer: 'Proportional control alone produces a non-zero steady-state offset error for Type 0 systems because a finite error is required to generate non-zero control effort. The Integral term integrates this error over time, continuously increasing control action until the steady-state error is driven precisely to zero.',
                explanation: 'Option A is correct: the Integral action accumulates persistent errors over time, introducing a pole at s = 0 (integrator) which increases the system type number and forces steady-state error to zero for step inputs. Option B describes Derivative action. Option C describes low-pass filtering. Option D would cause instability.',
                hints: [
                  'Consider what happens to the control output of a P-only controller when the system approaches steady state.',
                  'Notice that a P controller requires a continuous non-zero error to hold a plant at a non-zero steady-state output.',
                  'Think about how an integrator behaves when fed a persistent constant offset error over time.',
                  'Conclude that the Integral term integrates past errors to eliminate steady-state error completely.'
                ],
                expectedKeywords: ['pid controller', 'integral action', 'steady-state error', 'type number', 'proportional control'],
                rubric: {
                  'Integral Role': '50% for integrating error over time to eliminate steady-state error',
                  'System Type': '50% for increasing system type number / pole at s=0'
                },
                diagramSvg: null
              }
            ]
          }
        }
      }
    }
  },

  electrical_engineering: {
    id: 'ee_motor_drives',
    name: 'Electrical Engineering',
    department: 'Electrical and Electronics Engineering',
    topics: {
      'motor drive': {
        name: 'Motor Drive',
        learningObjective: 'Analyze power electronic motor drives, induction motor speed control, inverters, and torque regulation.',
        prerequisites: ['Electric Machines', 'Power Electronics', 'AC Circuit Analysis'],
        concepts: {
          'speed control of an induction motor': {
            name: 'Speed control of an induction motor',
            learningObjective: 'Evaluate variable voltage variable frequency (V/f) control, slip regulation, and inverter switching for induction motors.',
            questions: [
              {
                id: 'ee_md_sc_1',
                questionText: 'In variable frequency (V/f) speed control of a three-phase induction motor operating below the base speed, why must the ratio of stator voltage (V) to supply frequency (f) be maintained constant?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'To keep the air-gap magnetic flux constant and prevent core magnetic saturation while delivering rated maximum torque',
                  'To eliminate rotor copper losses completely by operating with zero slip across all load torques',
                  'To force the rotor mechanical speed to exceed synchronous speed and initiate continuous regenerative braking',
                  'To ensure the motor power factor remains strictly equal to unity across all load variations'
                ],
                correctIndex: 0,
                modelAnswer: 'Below rated base speed, the stator induced EMF is proportional to the product of stator frequency and air-gap flux: E1 ≈ 4.44 * f * N1 * phi_m. Maintaining a constant V/f ratio ensures that the peak magnetic flux phi_m remains constant at its rated value. Decreasing frequency without reducing voltage would cause severe magnetic core saturation, high magnetizing current, and overheating; reducing voltage excessively would diminish available peak breakdown torque (which scales with (V/f)^2).',
                explanation: 'Option A is the exact physical principle of scalar V/f drive control: maintaining constant V/f maintains constant air-gap flux (phi_m ≈ V/f) below base speed, preserving maximum torque capability without saturating the stator core laminations. Option B is incorrect because induction torque fundamentally requires non-zero slip. Options C and D confuse sub-synchronous motoring with super-synchronous regeneration or synchronous motor excitation.',
                hints: [
                  'Recall the relationship between induced back-EMF, stator frequency (f), and mutual air-gap magnetic flux (phi_m): E ≈ k * f * phi_m.',
                  'Consider what happens to the magnetic core if frequency drops while voltage remains at its nominal line level.',
                  'Analyze the motor magnetizing current and magnetic saturation limits in the ferromagnetic core laminations.',
                  'Conclude that holding V/f constant keeps the air-gap flux constant at its design limit, preserving torque without core saturation.'
                ],
                distractorRationales: [
                  { index: 0, isCorrect: true, type: 'Correct Answer', rationale: 'Constant V/f maintains constant air-gap flux (phi ≈ V/f), avoiding magnetic core saturation while providing full rated torque.' },
                  { index: 1, isCorrect: false, type: 'Plausible Misconception', rationale: 'Induction motors fundamentally require non-zero slip (omega_s - omega_r) to induce rotor currents and generate torque.' },
                  { index: 2, isCorrect: false, type: 'Reasoning Error', rationale: 'Regenerative braking occurs when rotor speed exceeds synchronous speed (omega_r > omega_s), not during sub-synchronous V/f motoring.' },
                  { index: 3, isCorrect: false, type: 'Related Alternative', rationale: 'Induction motors operate with a lagging inductive power factor; V/f scalar control does not force unity power factor.' }
                ],
                expectedKeywords: ['v/f control', 'speed control', 'induction motor', 'air-gap flux', 'magnetic saturation', 'rated torque', 'frequency'],
                rubric: {
                  'Flux Relationship': '50% for identifying phi_m proportional to V/f',
                  'Saturation & Torque': '50% for explaining core saturation prevention and peak torque retention'
                },
                diagramSvg: null
              },
              {
                id: 'ee_md_sc_num_1',
                questionText: 'A 4-pole, 50 Hz, 3-phase induction motor operates with a full-load rotor speed of 1440 RPM. If an inverter drive reduces the supply frequency to 30 Hz with constant V/f control while maintaining the same full-load slip speed in RPM, calculate the new rotor speed.',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'Ns = 120 * f / P; N_slip = Ns1 - Nr1; Nr2 = Ns2 - N_slip',
                  givenParameters: { 'P': '4', 'f1': '50 Hz', 'Nr1': '1440 RPM', 'f2': '30 Hz' },
                  stepByStep: 'Ns1 = 120*50/4 = 1500 RPM. Slip speed N_slip = 1500 - 1440 = 60 RPM. At 30 Hz: Ns2 = 120*30/4 = 900 RPM. Therefore Nr2 = 900 - 60 = 840 RPM.',
                  unit: 'RPM',
                  calculatedValue: 840
                },
                options: [
                  '840 RPM',
                  '900 RPM',
                  '780 RPM',
                  '864 RPM'
                ],
                correctIndex: 0,
                modelAnswer: 'At 50 Hz, synchronous speed is Ns1 = 120*50/4 = 1500 RPM. The slip speed is N_slip = 1500 - 1440 = 60 RPM. At 30 Hz, new synchronous speed is Ns2 = 120*30/4 = 900 RPM. Maintaining constant full-load slip speed yields Nr2 = Ns2 - N_slip = 900 - 60 = 840 RPM.',
                explanation: 'Option A is correct: synchronous speed scales linearly with frequency (900 RPM at 30 Hz). Subtracting the rated slip speed of 60 RPM gives 840 RPM. Option B (900 RPM) is synchronous speed with zero torque. Option C (780 RPM) doubles the slip deduction. Option D (864 RPM) incorrectly assumes constant fractional slip rather than constant slip speed under constant V/f.',
                hints: [
                  'Determine the synchronous speed at 50 Hz using Ns = 120 * f / P.',
                  'Calculate the slip speed in RPM at full load: N_slip = Ns1 - Nr1.',
                  'Calculate the new synchronous speed at 30 Hz using Ns2 = 120 * 30 / 4.',
                  'Subtract the 60 RPM slip speed from the new 900 RPM synchronous speed to obtain the rotor operating speed.'
                ],
                distractorRationales: [
                  { index: 0, isCorrect: true, type: 'Correct Answer', rationale: 'Ns2 = 900 RPM; subtracting 60 RPM constant slip speed yields 840 RPM.' },
                  { index: 1, isCorrect: false, type: 'Calculation Error', rationale: 'Represents synchronous speed (900 RPM) where no rotor current is induced.' },
                  { index: 2, isCorrect: false, type: 'Calculation Error', rationale: 'Erroneously subtracts 120 RPM (double the actual slip speed).' },
                  { index: 3, isCorrect: false, type: 'Misconception', rationale: 'Assumes constant fractional slip (s=0.04 -> 864 RPM) instead of constant load slip speed.' }
                ],
                expectedKeywords: ['synchronous speed', 'slip speed', 'inverter frequency', 'v/f control', 'rotor speed', 'rpm'],
                rubric: {
                  'Synchronous Speed': '40% for calculating Ns2 = 900 RPM',
                  'Slip Speed': '30% for determining N_slip = 60 RPM',
                  'Final Speed': '30% for Nr2 = 840 RPM'
                },
                diagramSvg: null
              },
              {
                id: 'ee_md_sc_diag_1',
                questionText: 'Refer to the variable-frequency induction motor torque-speed characteristic curves. In the constant-torque region below base speed (V/f = constant), how does the maximum breakdown torque (T_max) behave as supply frequency is varied from 20 Hz to 50 Hz?',
                type: 'mcq',
                format: 'Diagram',
                difficulty: 'Intermediate',
                bloomLevel: 'Analysis',
                diagramSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 260" class="w-full h-auto max-w-[550px]">
  <rect width="600" height="260" rx="12" fill="#FFFDF8" stroke="#E2D3A7" stroke-width="2"/>
  <line x1="60" y1="220" x2="560" y2="220" stroke="#718096" stroke-width="2"/>
  <line x1="60" y1="20" x2="60" y2="220" stroke="#718096" stroke-width="2"/>
  <text x="560" y="240" font-family="sans-serif" font-size="11" fill="#4A5568" text-anchor="end">Rotor Speed (RPM) →</text>
  <text x="30" y="30" font-family="sans-serif" font-size="11" fill="#4A5568">Torque (N·m) ↑</text>
  <path d="M 60 170 Q 140 60 200 220" fill="none" stroke="#DD6B20" stroke-width="2.5"/>
  <text x="145" y="50" font-family="sans-serif" font-size="10" fill="#DD6B20" font-weight="bold">20 Hz</text>
  <path d="M 60 180 Q 260 60 350 220" fill="none" stroke="#3182CE" stroke-width="2.5"/>
  <text x="265" y="50" font-family="sans-serif" font-size="10" fill="#3182CE" font-weight="bold">35 Hz</text>
  <path d="M 60 190 Q 400 60 500 220" fill="none" stroke="#38A169" stroke-width="2.5"/>
  <text x="405" y="50" font-family="sans-serif" font-size="10" fill="#38A169" font-weight="bold">50 Hz (Base)</text>
  <line x1="60" y1="60" x2="500" y2="60" stroke="#E53E3E" stroke-width="1.5" stroke-dasharray="4"/>
  <text x="65" y="75" font-family="sans-serif" font-size="10" fill="#E53E3E" font-weight="bold">Constant Breakdown Torque T_max</text>
  <text x="280" y="245" font-family="sans-serif" font-size="11" font-weight="bold" fill="#2B6CB0" text-anchor="middle">Constant Torque Region (V/f = const)</text>
</svg>`,
                diagramCaption: 'Family of induction motor torque-speed curves under variable-frequency constant V/f scalar control below rated base speed.',
                options: [
                  'The maximum breakdown torque remains substantially constant across the entire operating frequency range because peak flux is maintained',
                  'The maximum breakdown torque drops linearly to zero as frequency approaches 50 Hz',
                  'The breakdown torque increases with the square of frequency (T_max ∝ f^2), reaching peak value only at 50 Hz',
                  'The synchronous speed remains completely fixed at 1500 RPM regardless of the inverter frequency setpoint'
                ],
                correctIndex: 0,
                modelAnswer: 'Under constant V/f scalar control below base speed, air-gap magnetic flux is held constant. Since maximum breakdown torque T_max is proportional to (V/f)^2, the peak torque capability remains constant across frequencies (with slight reduction at very low frequencies due to stator resistance drop, compensated by IR-boost).',
                explanation: 'Option A is correct: the family of torque-speed curves shifts along the speed axis while maintaining a nearly identical peak breakdown torque T_max because air-gap flux is held constant. Option B is false as torque does not drop to zero. Option C inverts the field-weakening relationship. Option D contradicts the variable synchronous speed Ns = 120*f/P.',
                hints: [
                  'Observe the dashed horizontal reference line connecting the peaks of the torque curves across 20 Hz, 35 Hz, and 50 Hz.',
                  'Recall the governing breakdown torque formula in terms of air-gap flux: T_max ∝ (V/f)^2.',
                  'Consider whether changing the frequency while proportionally scaling voltage alters the peak value of the torque curve.',
                  'Conclude that the peak breakdown torque remains constant, with the operating curve shifting horizontally along the synchronous speed axis.'
                ],
                distractorRationales: [
                  { index: 0, isCorrect: true, type: 'Correct Answer', rationale: 'Peak breakdown torque T_max is proportional to (V/f)^2, which remains constant in the constant-torque region.' },
                  { index: 1, isCorrect: false, type: 'Misconception', rationale: 'Torque does not drop to zero at 50 Hz; 50 Hz is the rated base operating point.' },
                  { index: 2, isCorrect: false, type: 'Reasoning Error', rationale: 'Torque does not scale with f^2; in field weakening above base speed it drops as 1/f or 1/f^2.' },
                  { index: 3, isCorrect: false, type: 'Factually False', rationale: 'Synchronous speed Ns = 120*f/P changes directly with frequency.' }
                ],
                expectedKeywords: ['torque-speed curve', 'breakdown torque', 'constant torque region', 'v/f control', 'induction motor', 'peak torque'],
                rubric: {
                  'Curve Interpretation': '50% for identifying horizontal shift with constant peak',
                  'Physical Rationale': '50% for linking constant T_max to constant air-gap flux'
                }
              }
            ]
          }
        }
      }
    }
  },

  computer_science: {
    id: 'cs',
    name: 'Computer Science',
    department: 'Computer Science Engineering (CSE)',
    topics: {
      'database normalization': {
        name: 'Database Normalization',
        concepts: {
          'normal forms and dependencies': {
            name: 'Normal Forms and Dependencies',
            learningObjective: 'Master functional dependencies, 1NF through BCNF, lossless joins, and dependency preservation.',
            questions: [
              {
                id: 'cs_db_norm_1',
                questionText: 'What distinguishes Boyce-Codd Normal Form (BCNF) from Third Normal Form (3NF)?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'In BCNF, for every non-trivial functional dependency X -> Y, X must be a superkey; 3NF allows Y to be a prime attribute even if X is not a superkey',
                  '3NF applies only to single-attribute primary keys whereas BCNF applies only to composite keys',
                  'BCNF allows multi-valued dependencies whereas 3NF strictly eliminates them',
                  '3NF requires table decomposition into exactly three separate relation schemas'
                ],
                correctIndex: 0,
                modelAnswer: 'In 3NF, for any non-trivial functional dependency X -> Y, either X is a superkey OR Y is a prime attribute (part of a candidate key). BCNF eliminates this second condition: for EVERY non-trivial dependency X -> Y, X must strictly be a superkey.',
                explanation: 'Option A is the precise relational definition: 3NF relaxes BCNF by permitting X -> Y when Y is part of a candidate key (prime attribute). BCNF requires that the determinant X must always be a superkey, eliminating all functional dependency redundancy but occasionally sacrificing dependency preservation. Options B, C, and D are incorrect definitions.',
                hints: [
                  'Recall the formal condition for 3NF: for every non-trivial functional dependency X -> A, what are the two alternative conditions?',
                  'In 3NF, either X is a superkey OR A is a prime attribute.',
                  'Consider which of those two conditions is removed to create the stricter BCNF definition.',
                  'In BCNF, the determinant X must strictly be a superkey in all cases, with no exception for prime attributes.'
                ],
                expectedKeywords: ['bcnf', '3nf', 'superkey', 'prime attribute', 'functional dependency', 'candidate key'],
                rubric: {
                  'Determinant Superkey Rule': '50% for stating X must be superkey in BCNF',
                  '3NF Prime Attribute Exception': '50% for explaining the prime attribute relaxation in 3NF'
                },
                diagramSvg: null
              },
              {
                id: 'cs_db_scen_1',
                questionText: 'A university enrollment table R(StudentID, CourseID, LecturerName, LecturerOffice) has composite candidate key (StudentID, CourseID). Functional dependencies include (StudentID, CourseID) -> LecturerName and LecturerName -> LecturerOffice. When all students drop a specific CourseID, the record for LecturerName and LecturerOffice is completely lost from the database. What type of relational anomaly is this, and which normal form violation causes it?',
                type: 'mcq',
                format: 'Scenario',
                difficulty: 'Advanced',
                bloomLevel: 'Analysis',
                options: [
                  'Deletion anomaly caused by a transitive dependency (CourseID -> LecturerName -> LecturerOffice), violating Third Normal Form (3NF)',
                  'Insertion anomaly caused by non-atomic multivalued attributes violating First Normal Form (1NF)',
                  'Concurrency deadlock anomaly caused by uncommitted row-level locks',
                  'Lossless join anomaly caused by hash table index corruption'
                ],
                correctIndex: 0,
                modelAnswer: 'This is a classical Deletion Anomaly caused by a Transitive Dependency: (StudentID, CourseID) -> LecturerName and LecturerName -> LecturerOffice, where LecturerOffice depends on a non-prime attribute (LecturerName). When the enrollment row is deleted, the lecturer’s office location is accidentally expunged as well. Decomposing into 3NF/BCNF resolves this anomaly.',
                explanation: 'Option A is correct: the loss of secondary lecturer information upon deleting enrollment data exemplifies a deletion anomaly, arising directly from a transitive dependency violating 3NF. Options B, C, and D misidentify both the anomaly and relational design principles.',
                hints: [
                  'Identify what information is unintentionally lost when student enrollment records are deleted.',
                  'Analyze the functional dependencies: does LecturerOffice depend directly on the primary key or via LecturerName?',
                  'Recall that a non-key attribute depending on another non-key attribute constitutes a transitive dependency.',
                  'Conclude that this transitive dependency violates 3NF, creating a deletion anomaly.'
                ],
                expectedKeywords: ['deletion anomaly', 'transitive dependency', 'third normal form', '3nf', 'functional dependency'],
                rubric: {
                  'Anomaly Identification': '50% for identifying deletion anomaly',
                  'Normal Form Violation': '50% for identifying transitive dependency violating 3NF'
                },
                diagramSvg: null
              }
            ]
          }
        }
      },
      'operating systems': {
        name: 'Operating Systems',
        concepts: {
          'virtual memory': {
            name: 'Virtual Memory',
            learningObjective: 'Analyze demand paging, page replacement algorithms, TLB translation, and address translation mechanics.',
            questions: [
              {
                id: 'cs_os_vm_1',
                questionText: 'In an operating system utilizing virtual memory with demand paging, what sequence of actions occurs immediately when the CPU references a valid virtual address whose present/valid bit is 0 in the page table?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'The hardware MMU generates a page fault trap, prompting the OS kernel to allocate a physical frame, read the required page from backing store, update the page table, and restart the faulting instruction',
                  'The operating system immediately terminates the executing process with an unrecoverable segmentation fault signal',
                  'The CPU instruction pipeline halts permanently until all processes in the ready queue complete execution',
                  'The memory management unit writes all dirty cache lines directly to secondary storage without loading any new frames'
                ],
                correctIndex: 0,
                modelAnswer: 'A present bit of 0 triggers a hardware page fault interrupt. The OS page fault handler validates the reference against the process address space descriptors, locates or frees a physical frame using page replacement (e.g., LRU/Clock), issues disk I/O to read the page from swap/backing store, updates the page table entry (setting present bit to 1 and frame number), and restarts the faulting instruction.',
                explanation: 'Option A is correct: Demand paging loads pages lazily upon first reference. A missing page triggers a page fault trap handled by the OS kernel to fetch the page from storage, update page tables, and restart the instruction. Options B, C, and D describe fatal signal termination, CPU stalling, or incorrect cache flushing.',
                hints: [
                  'Recall the definition and role of the present/valid bit in hardware page tables.',
                  'Determine what hardware trap is generated by the Memory Management Unit (MMU) when the present bit is 0.',
                  'Trace the operating system interrupt handler: allocating a physical memory frame and initiating disk I/O.',
                  'Select the sequence where the OS handles the page fault, fetches the page from backing store, updates the entry, and restarts the instruction.'
                ],
                expectedKeywords: ['virtual memory', 'demand paging', 'page fault', 'mmu', 'page table', 'frame allocation', 'backing store'],
                rubric: {
                  'Trap & Interrupt Identification': '40% for identifying page fault interrupt by MMU',
                  'OS Paging Mechanism': '40% for explaining frame allocation and disk fetch',
                  'Instruction Restart': '20% for restarting the faulting instruction'
                },
                diagramSvg: null
              },
              {
                id: 'cs_os_vm_num_1',
                questionText: 'In a demand-paged virtual memory system with a single-level page table, main memory access time is 100 ns and the Translation Lookaside Buffer (TLB) access time is 20 ns. If the TLB hit ratio is 90% (0.90) and no page faults occur during execution, calculate the Effective Memory Access Time (EMAT).',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'EMAT = alpha * (t_tlb + t_mem) + (1 - alpha) * (t_tlb + 2 * t_mem)',
                  givenParameters: { 'alpha': '0.90', 't_tlb': '20 ns', 't_mem': '100 ns' },
                  stepByStep: 'TLB Hit Time = 20 + 100 = 120 ns; TLB Miss Time = 20 + 100 + 100 = 220 ns; EMAT = 0.90 * 120 + 0.10 * 220 = 108 + 22 = 130 ns',
                  unit: 'ns',
                  calculatedValue: 130
                },
                options: [
                  '130 ns',
                  '110 ns',
                  '120 ns',
                  '220 ns'
                ],
                correctIndex: 0,
                modelAnswer: 'On a TLB hit (probability 0.90), time required is TLB access + memory data access = 20 ns + 100 ns = 120 ns. On a TLB miss (probability 0.10), time required is TLB access + page table access + memory data access = 20 ns + 100 ns + 100 ns = 220 ns. EMAT = 0.90(120 ns) + 0.10(220 ns) = 108 ns + 22 ns = 130 ns.',
                explanation: 'Option A is correct: EMAT = 0.90 * (20 + 100) + 0.10 * (20 + 200) = 0.90 * 120 + 0.10 * 220 = 108 + 22 = 130 ns. Option B ignores TLB overhead on misses, Option C ignores misses entirely, and Option D calculates purely the miss penalty.',
                hints: [
                  'Recall the formula for Effective Memory Access Time: EMAT = alpha * (t_hit) + (1 - alpha) * (t_miss).',
                  'Calculate the access time for a TLB hit: t_tlb + t_mem = 20 + 100 = 120 ns.',
                  'Calculate the access time for a TLB miss: t_tlb + 2 * t_mem = 20 + 200 = 220 ns.',
                  'Multiply by probabilities: 0.90 * 120 ns + 0.10 * 220 ns = 108 + 22 = 130 ns.'
                ],
                expectedKeywords: ['emat', 'effective memory access time', 'tlb', 'hit ratio', 'calculation', 'ns'],
                rubric: {
                  'Formula Identification': '40% for identifying EMAT formula',
                  'Hit / Miss Decomposition': '30% for determining 120 ns hit and 220 ns miss times',
                  'Final Result': '30% for calculating 130 ns'
                },
                diagramSvg: null
              }
            ]
          }
        }
      }
    }
  },

  dsa: {
    id: 'cs_dsa',
    name: 'Data Structures & Algorithms',
    department: 'Computer Science and Engineering (CSE)',
    topics: {
      'graph algorithms': {
        name: 'Graph Algorithms',
        concepts: {
          'dijkstra': {
            name: "Dijkstra's Shortest Path Algorithm",
            learningObjective: 'Analyze single-source shortest path finding, priority queue relaxation, non-negative weight invariant, and time complexity.',
            questions: [
              {
                id: 'dsa_ga_dijk_1',
                questionText: "What fundamental invariant guarantees that Dijkstra's algorithm correctly computes single-source shortest paths on weighted graphs?",
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'All edge weights must be strictly non-negative so that once a vertex is extracted from the priority queue, its shortest distance is finalized',
                  'The graph must be a directed acyclic graph (DAG) containing zero cycles',
                  'The graph must be bipartite with vertices partitioned into two independent sets',
                  'All vertices must have an in-degree and out-degree equal to 2'
                ],
                correctIndex: 0,
                modelAnswer: "Dijkstra's algorithm relies on the non-negative edge weight invariant; when a vertex with the minimum tentative distance is extracted from the priority queue, no subsequent path through unvisited vertices can yield a shorter distance.",
                explanation: 'Option A is correct: with non-negative edge weights, adding edges never decreases path cost, guaranteeing greedy choice optimality. Negative edge weights can violate this, requiring Bellman-Ford.',
                hints: [
                  'Consider what property edge weights must satisfy to prevent newly discovered paths from decreasing total cost.',
                  'Think about the greedy choice made when extracting the minimum tentative distance node from the priority queue.',
                  'Recall how negative edge weights can invalidate previously finalized distance estimates.',
                  'Conclude that non-negative edge weights guarantee finalized distances upon priority queue extraction.'
                ],
                expectedKeywords: ['dijkstra', 'non-negative edge weights', 'priority queue', 'relaxation', 'shortest path'],
                rubric: {
                  'Invariant Analysis': '50% for identifying non-negative edge weights',
                  'Optimality Proof': '50% for explaining greedy finalization upon extraction'
                },
                diagramSvg: null
              },
              {
                id: 'dsa_ga_dijk_num_1',
                questionText: "In a weighted directed graph with vertices {A, B, C}, source vertex A has edges (A->B, weight 4), (A->C, weight 2), and (C->B, weight 1). What is the finalized shortest distance from A to B calculated by Dijkstra's algorithm?",
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'dist(A->B) = min(weight(A->B), dist(A->C) + weight(C->B)) = min(4, 2 + 1) = 3',
                  givenParameters: { 'A->B': 4, 'A->C': 2, 'C->B': 1 },
                  stepByStep: '1. Init dist(A)=0, dist(B)=inf, dist(C)=inf. 2. Relax A: dist(C)=2, dist(B)=4. 3. Extract C (min 2), relax C->B: dist(B) = min(4, 2+1) = 3. 4. Final dist(B) = 3.',
                  unit: 'distance units',
                  calculatedValue: 3
                },
                options: [
                  '3 distance units',
                  '4 distance units',
                  '2 distance units',
                  '7 distance units'
                ],
                correctIndex: 0,
                modelAnswer: 'The shortest distance from A to B is 3 distance units via path A -> C -> B (distance 2 + 1 = 3), which relaxes the direct edge A -> B of weight 4.',
                explanation: 'Option A is correct: Edge relaxation through intermediate node C gives dist(A->B) = dist(A->C) + weight(C->B) = 2 + 1 = 3, which is shorter than the direct edge of weight 4.',
                hints: [
                  'Initialize distances from source vertex A: dist(A)=0, dist(B)=inf, dist(C)=inf.',
                  'Relax neighbors of A to get tentative distances: dist(C)=2 and dist(B)=4.',
                  'Extract vertex C with the smallest tentative distance (2) and relax its outgoing edge (C->B) of weight 1.',
                  'Compare the direct distance 4 with the path through C (2 + 1 = 3) to find the minimum distance of 3.'
                ],
                expectedKeywords: ['relaxation', 'shortest path', 'dijkstra', 'distance', 'step-by-step'],
                rubric: {
                  'Relaxation Steps': '50% for calculating path A->C->B',
                  'Final Value': '50% for obtaining 3 distance units'
                },
                diagramSvg: null
              }
            ]
          }
        }
      },
      'kruskal': {
        name: "Kruskal's Minimum Spanning Tree Algorithm",
        concepts: {
          'kruskal mst and dsu': {
            name: "Kruskal's MST & Disjoint Set Union (DSU)",
            learningObjective: "Analyze greedy edge selection, cycle detection, and Disjoint Set Union (DSU) time complexity in Kruskal's algorithm.",
            questions: [
              {
                id: 'dsa_kruskal_1',
                questionText: "In Kruskal's algorithm for finding a Minimum Spanning Tree (MST), how are cycles efficiently detected when examining candidate edges in non-decreasing order of weight?",
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'By maintaining a Disjoint Set Union (DSU) / Union-Find data structure with path compression and union by rank to test edge endpoint connectivity in near-constant amortized time',
                  'By executing a full Breadth-First Search (BFS) across the entire accumulated subgraph for every candidate edge',
                  'By computing the determinant of the graph Laplacian matrix after each candidate edge is considered',
                  'By rejecting any candidate edge whose weight exceeds the median vertex degree of the connected component'
                ],
                correctIndex: 0,
                modelAnswer: "Kruskal's algorithm sorts edges by weight and uses a Disjoint Set Union (DSU) data structure with path compression and union by rank. If find(u) == find(v), adding edge (u, v) creates a cycle and it is skipped; otherwise, union(u, v) merges their sets in alpha(V) amortized time.",
                explanation: "Option A is correct: DSU allows near-constant time cycle checks via find-set operations with inverse Ackermann complexity alpha(V). Running BFS per edge (Option B) degrades performance to O(E * V). Options C and D are computationally irrelevant.",
                hints: [
                  "Recall the greedy strategy of Kruskal's algorithm: sort all edges and greedily add the lightest edge that does not form a cycle.",
                  "Think about which data structure represents connected components and supports find and union operations.",
                  "Consider how path compression and union by rank optimize disjoint-set queries.",
                  "Conclude that Disjoint Set Union (DSU) determines whether two vertices already belong to the same component in near-constant time."
                ],
                expectedKeywords: ['kruskal', 'minimum spanning tree', 'dsu', 'disjoint set union', 'cycle detection', 'path compression'],
                rubric: {
                  'DSU Identification': '50% for identifying Disjoint Set Union / Union-Find',
                  'Cycle Invariant': '50% for explaining find(u) == find(v) detects cycles'
                },
                diagramSvg: null
              }
            ]
          }
        }
      },
      'hashing': {
        name: 'Hash Tables & Collision Resolution',
        concepts: {
          'hash tables and collision': {
            name: 'Hash Tables, Load Factor & Collision Resolution',
            learningObjective: 'Evaluate load factor thresholds, probe sequences, separate chaining, and average search complexity in hash tables.',
            questions: [
              {
                id: 'dsa_hash_1',
                questionText: 'What does the load factor (alpha = n / m) represent in a hash table with m buckets and n stored elements, and how does it constrain collision resolution strategies?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'It measures the average number of elements per bucket; in open addressing (linear/quadratic probing) alpha must remain strictly below 1.0 to guarantee open slots, whereas separate chaining accommodates alpha >= 1.0 with linear search chain degradation',
                  'It quantifies cryptographic hash entropy; open addressing requires alpha = 0 to avoid hash collisions',
                  'It denotes the CPU L1 cache line width in bytes, requiring alpha to equal an exact power of two',
                  'It represents the fraction of deleted tombstones, having zero operational impact on search probe length'
                ],
                correctIndex: 0,
                modelAnswer: 'Load factor alpha = n / m is the ratio of stored elements to table capacity. In open addressing, each slot holds at most one element, so alpha < 1 is strictly required (tables typically rehash at alpha ≈ 0.7). In separate chaining, each slot heads a linked list or tree, allowing alpha > 1 with average lookup time O(1 + alpha).',
                explanation: 'Option A is correct: open addressing stores all entries within the table array itself, making alpha >= 1 impossible without infinite probing or table exhaustion. Separate chaining stores collisions in external chains, functioning even when n exceeds m. Options B, C, and D are factually false.',
                hints: [
                  'Examine the ratio alpha = n / m where n is element count and m is bucket capacity.',
                  'Consider where colliding keys are stored in open addressing versus separate chaining.',
                  'Notice that in open addressing, every element occupies a slot directly in the table array.',
                  'Recognize that open addressing requires alpha < 1.0 because slots cannot exceed capacity, while separate chaining permits alpha >= 1.0.'
                ],
                expectedKeywords: ['load factor', 'hash table', 'open addressing', 'separate chaining', 'collision resolution'],
                rubric: {
                  'Load Factor Definition': '50% for alpha = n / m occupancy ratio',
                  'Strategy Comparison': '50% for open addressing alpha < 1 vs chaining alpha >= 1'
                },
                diagramSvg: null
              }
            ]
          }
        }
      }
    }
  },

  mathematics: {
    id: 'math_la',
    name: 'Linear Algebra',
    department: 'Mathematics & Data Science',
    topics: {
      'eigenvalues and eigenvectors': {
        name: 'Eigenvalues and Eigenvectors',
        concepts: {
          'characteristic equation and eigenspaces': {
            name: 'Characteristic Equation and Eigenspaces',
            learningObjective: 'Compute matrix eigenvalues, determine eigenvectors, and solve the characteristic polynomial det(A - lambda*I) = 0.',
            questions: [
              {
                id: 'math_la_eig_num_1',
                questionText: 'Given the 2x2 real matrix A = [[4, 1], [2, 3]], calculate its eigenvalues by solving the characteristic equation det(A - lambda*I) = 0.',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'det(A - lambda*I) = (4 - lambda)*(3 - lambda) - (1)*(2) = lambda^2 - 7*lambda + 10 = 0',
                  givenParameters: { 'A': '[[4, 1], [2, 3]]' },
                  stepByStep: 'lambda^2 - 7*lambda + 10 = (lambda - 5)*(lambda - 2) = 0 => lambda_1 = 5, lambda_2 = 2',
                  unit: 'dimensionless scalar',
                  calculatedValue: [5, 2]
                },
                options: [
                  'lambda_1 = 5 and lambda_2 = 2',
                  'lambda_1 = 4 and lambda_2 = 3',
                  'lambda_1 = 6 and lambda_2 = 1',
                  'lambda_1 = 7 and lambda_2 = -10'
                ],
                correctIndex: 0,
                modelAnswer: 'The characteristic polynomial is det(A - lambda*I) = (4 - lambda)(3 - lambda) - (1)(2) = lambda^2 - 7*lambda + 12 - 2 = lambda^2 - 7*lambda + 10 = 0. Factoring gives (lambda - 5)(lambda - 2) = 0, yielding eigenvalues lambda_1 = 5 and lambda_2 = 2.',
                explanation: 'Option A is correct: the characteristic equation is det([[4-lambda, 1], [2, 3-lambda]]) = (4-lambda)(3-lambda) - 2 = lambda^2 - 7*lambda + 10 = (lambda - 5)(lambda - 2) = 0. The roots are lambda = 5 and lambda = 2. Note that trace(A) = 4 + 3 = 7 = 5 + 2 and det(A) = 12 - 2 = 10 = 5 * 2, verifying the calculation.',
                hints: [
                  'Formulate the matrix (A - lambda*I): subtract lambda from the main diagonal entries 4 and 3.',
                  'Calculate the determinant of this 2x2 matrix: (4 - lambda)(3 - lambda) - (1 * 2).',
                  'Expand and simplify into a quadratic polynomial: lambda^2 - 7*lambda + 10 = 0.',
                  'Factor the quadratic equation (lambda - 5)(lambda - 2) = 0 to extract the eigenvalues.'
                ],
                expectedKeywords: ['characteristic equation', 'eigenvalues', 'determinant', 'trace', 'roots', 'lambda'],
                rubric: {
                  'Characteristic Polynomial': '50% for deriving lambda^2 - 7*lambda + 10 = 0',
                  'Root Extraction': '50% for finding lambda = 5 and lambda = 2'
                },
                diagramSvg: null
              },
              {
                id: 'math_la_eig_th_1',
                questionText: 'What is the formal geometric definition of an eigenvector v and eigenvalue lambda for a linear transformation represented by square matrix A?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'A non-zero vector v whose direction is unchanged by matrix multiplication, satisfying A*v = lambda*v where lambda is a scalar scaling factor',
                  'Any vector v that is orthogonal to all row vectors of matrix A, satisfying A*v = 0',
                  'A vector v whose Euclidean length is identically equal to the determinant of matrix A',
                  'A unit vector pointing in the direction of the matrix gradient vector'
                ],
                correctIndex: 0,
                modelAnswer: 'An eigenvector of a square matrix A is a non-zero vector v such that multiplying A by v yields a vector parallel to v, scaled by factor lambda: A*v = lambda*v. Geometrically, the transformation A stretches or shrinks v without rotating it into a different line.',
                explanation: 'Option A is the fundamental definition: A*v = lambda*v where v != 0 and lambda is a scalar. The direction of v is preserved (or flipped if lambda < 0), scaled by factor lambda. Options B, C, and D describe null spaces, determinant lengths, or gradient directions.',
                hints: [
                  'Recall the core algebraic eigenvalue equation: A*v = lambda*v.',
                  'Consider what happens geometrically to a vector when multiplied by a matrix if it is simply multiplied by a scalar.',
                  'Notice that multiplying a vector by a scalar only changes its magnitude (or reverses direction if negative), without altering its span/line.',
                  'Conclude that an eigenvector is a non-zero vector whose direction remains invariant under transformation A.'
                ],
                expectedKeywords: ['eigenvector', 'eigenvalue', 'scalar', 'direction invariance', 'scaling factor', 'a*v = lambda*v'],
                rubric: {
                  'Definition Equation': '50% for A*v = lambda*v',
                  'Geometric Interpretation': '50% for direction invariance and scalar stretching'
                },
                diagramSvg: null
              }
            ]
          }
        }
      }
    }
  },

  mlops: {
    id: 'mlops',
    name: 'MLOps',
    department: 'Computer Science and Machine Learning',
    topics: {
      'continuous deployment of ml models': {
        name: 'Continuous Deployment of ML Models',
        concepts: {
          'model rollback': {
            name: 'Canary Deployment and Automated Rollback',
            learningObjective: 'Analyze canary deployment strategies, automated health telemetry triggers, and rapid rollback mechanisms for production ML models.',
            questions: [
              {
                id: 'mlops_cd_canary_1',
                questionText: 'During a canary deployment of a newly trained model, real-time telemetry indicates an anomalous 20% latency spike for 5% of users. What automated MLOps mechanism should immediately be triggered to restore service reliability?',
                type: 'mcq',
                format: 'Scenario',
                difficulty: 'Advanced',
                bloomLevel: 'Evaluation',
                options: [
                  'Automated deployment rollback, routing 100% of live traffic back to the prior stable baseline model in the registry',
                  'Immediate batch retraining from scratch on the primary production database',
                  'Injecting Gaussian noise into incoming feature tensors to smooth out spikes',
                  'Disabling all server monitoring agents to prevent alerts'
                ],
                correctIndex: 0,
                modelAnswer: 'Automated deployment rollback immediately reroutes live inference traffic to the previously verified stable model version in the model registry, neutralizing customer impact while the regression is investigated.',
                explanation: 'Option A is correct: Canary rollouts pair with automated health monitoring; breaching latency or error budgets triggers instant rollback to the stable baseline model. Options B, C, and D exacerbate outages or ignore safety protocols.',
                hints: [
                  'Identify the standard continuous deployment recovery operation when a canary release breaches service level objectives.',
                  'Differentiate between offline model retraining and live traffic routing to a proven model version.',
                  'Evaluate which immediate action stops user exposure to high latency without system downtime.',
                  'Select automated deployment rollback to restore traffic to the stable baseline model.'
                ],
                expectedKeywords: ['canary deployment', 'automated rollback', 'traffic routing', 'stable model', 'service level objectives'],
                rubric: {
                  'Mitigation Strategy': '50% for specifying automated rollback',
                  'Traffic Isolation': '50% for routing traffic back to stable baseline model'
                },
                diagramSvg: null
              }
            ]
          },
          'data drift and concept drift monitoring': {
            name: 'Data Drift and Concept Drift Monitoring',
            learningObjective: 'Analyze distribution shifts in production inference, feature drift detection, and statistical distance metrics.',
            questions: [
              {
                id: 'mlops_cd_drift_1',
                questionText: "An ML model's validation accuracy remains stable, but its production predictions become less accurate as the input data distribution changes. Which monitoring mechanism would help detect this problem?",
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Analysis',
                options: [
                  'Data-drift detection (evaluates shifts in input feature distributions between training and inference)',
                  'Model-version tracking (logs git commits and weights in an artifact store)',
                  'Container-image building (packages dependencies into Docker layers)',
                  'Deployment rollback (reverts to a prior model artifact after threshold breach)'
                ],
                correctIndex: 0,
                modelAnswer: 'Data-drift detection evaluates statistical divergences between the distribution of inference input features and baseline training data P(X), directly alerting engineers to degradation caused by evolving real-world inputs.',
                explanation: 'Option A is correct: Data drift occurs when input distribution P(X) shifts over time despite target distribution P(Y|X) remaining consistent. Monitoring feature drift identifies divergence before catastrophic business failure. Model versioning, container building, and rollback do not evaluate statistical feature distributions.',
                hints: [
                  'Recall the phenomenon where the statistical distribution of inference input features shifts away from baseline training data.',
                  'Distinguish between version tracking, container orchestration, and continuous statistical monitoring on inference payloads.',
                  'Identify whether the problem stems from code version mismatch or statistical input divergence P(X).',
                  'Select data-drift detection as the specialized mechanism that tracks input distribution shifts.'
                ],
                expectedKeywords: ['data drift', 'input distribution', 'feature drift', 'monitoring', 'p(x)', 'divergence'],
                rubric: {
                  'Mechanism Identification': '50% for identifying data-drift detection',
                  'Distribution Shift Analysis': '50% for linking to shifts in inference feature distributions P(X)'
                },
                diagramSvg: null
              },
              {
                id: 'mlops_cd_val_1',
                questionText: 'In a continuous deployment pipeline for machine learning models, what is the primary role of an automated validation gate prior to serving production traffic?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'To benchmark candidate model performance on holdout validation datasets against baseline production thresholds to prevent regression',
                  'To convert training scripts into low-level GPU microcode',
                  'To randomly drop a fraction of incoming inference requests to reduce cluster thermal load',
                  'To delete historical model training checkpoints from object storage'
                ],
                correctIndex: 0,
                modelAnswer: 'An automated validation gate evaluates candidate model metrics (accuracy, latency, fairness) against historical baselines on gold-standard holdout data, ensuring models that underperform are rejected before traffic promotion.',
                explanation: 'Option A is correct: Validation gates enforce strict quality benchmarks and regression testing in CI/CD pipelines before routing production traffic. Options B, C, and D describe irrelevant or harmful actions.',
                hints: [
                  'Consider what quality criteria must be satisfied before promoting a candidate model to production.',
                  'Examine how CI/CD pipelines prevent performance regressions in automated deployments.',
                  'Look for the verification mechanism comparing candidate metrics against baseline thresholds on evaluation data.',
                  'Conclude that validation gates test candidate model metrics against baselines before deployment.'
                ],
                expectedKeywords: ['validation gate', 'ci/cd', 'baseline thresholds', 'regression testing', 'holdout dataset'],
                rubric: {
                  'Gate Purpose': '50% for explaining regression prevention',
                  'Benchmarking Role': '50% for comparing candidate metrics with production baselines'
                },
                diagramSvg: null
              },
              {
                id: 'mlops_cd_canary_1',
                questionText: 'During a canary deployment of a newly trained model, real-time telemetry indicates an anomalous 20% latency spike for 5% of users. What automated MLOps mechanism should immediately be triggered to restore service reliability?',
                type: 'mcq',
                format: 'Scenario',
                difficulty: 'Advanced',
                bloomLevel: 'Evaluation',
                options: [
                  'Automated deployment rollback, routing 100% of live traffic back to the prior stable baseline model in the registry',
                  'Immediate batch retraining from scratch on the primary production database',
                  'Injecting Gaussian noise into incoming feature tensors to smooth out spikes',
                  'Disabling all server monitoring agents to prevent alerts'
                ],
                correctIndex: 0,
                modelAnswer: 'Automated deployment rollback immediately reroutes live inference traffic to the previously verified stable model version in the model registry, neutralizing customer impact while the regression is investigated.',
                explanation: 'Option A is correct: Canary rollouts pair with automated health monitoring; breaching latency or error budgets triggers instant rollback to the stable baseline model. Options B, C, and D exacerbate outages or ignore safety protocols.',
                hints: [
                  'Identify the standard continuous deployment recovery operation when a canary release breaches service level objectives.',
                  'Differentiate between offline model retraining and live traffic routing to a proven model version.',
                  'Evaluate which immediate action stops user exposure to high latency without system downtime.',
                  'Select automated deployment rollback to restore traffic to the stable baseline model.'
                ],
                expectedKeywords: ['canary deployment', 'automated rollback', 'traffic routing', 'stable model', 'service level objectives'],
                rubric: {
                  'Mitigation Strategy': '50% for specifying automated rollback',
                  'Traffic Isolation': '50% for routing traffic back to stable baseline model'
                },
                diagramSvg: null
              },
              {
                id: 'mlops_cd_skew_1',
                questionText: 'What fundamental architectural factor causes training-serving skew in end-to-end machine learning systems?',
                type: 'mcq',
                format: 'Comparison',
                difficulty: 'Intermediate',
                bloomLevel: 'Analysis',
                options: [
                  'Discrepancies between feature transformation logic used during offline batch training and online real-time inference',
                  'Using different CSS styles between development and production dashboards',
                  'Executing neural network training on odd numbered days of the week',
                  'Using SSD storage for checkpoints rather than NVMe drives'
                ],
                correctIndex: 0,
                modelAnswer: 'Training-serving skew is primarily caused by divergent feature pipelines: offline training using batch SQL/Python transformations while online serving uses separate low-latency streaming transformations.',
                explanation: 'Option A is correct: Differences in data handling, time-travel leakage, or dual codebases for feature extraction between offline training and online serving lead directly to training-serving skew. Options B, C, and D are technically irrelevant.',
                hints: [
                  'Recall that training-serving skew is an inconsistency between the model training environment and production inference.',
                  'Analyze where feature transformations are computed during offline training versus live serving.',
                  'Look for discrepancies in feature engineering code, preprocessing libraries, or data freshness.',
                  'Identify divergent feature transformation logic as the root cause of training-serving skew.'
                ],
                expectedKeywords: ['training-serving skew', 'feature engineering', 'offline training', 'online inference', 'pipeline discrepancy'],
                rubric: {
                  'Root Cause Analysis': '50% for identifying feature pipeline discrepancies',
                  'Environment Contrast': '50% for contrasting offline batch with online real-time serving'
                },
                diagramSvg: null
              },
              {
                id: 'mlops_cd_registry_1',
                questionText: 'In a modern MLOps production architecture, what is the primary operational role of a centralized Model Registry?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'To catalog versioned model artifacts, track training hyperparameters and lineage, and govern lifecycle stage transitions',
                  'To automatically generate ground-truth labels without human oversight',
                  'To replace relational database storage for student user credentials',
                  'To dynamically overclock CPU cores during backpropagation'
                ],
                correctIndex: 0,
                modelAnswer: 'A centralized Model Registry provides full lifecycle governance for machine learning models, storing immutable artifacts, tracking lineage, and managing stage transitions from staging to production.',
                explanation: 'Option A is correct: The model registry acts as the single source of truth for model metadata, versioning, container pointers, and governance approvals in MLOps workflows. Options B, C, and D are false descriptions.',
                hints: [
                  'Consider how enterprise MLOps teams govern model promotion between development, staging, and production.',
                  'Identify the system that stores model artifacts, commit lineage, and approval states.',
                  'Differentiate between compute acceleration, data labeling, and artifact governance.',
                  'Select cataloging versioned artifacts and managing lifecycle stage transitions as the core role of a model registry.'
                ],
                expectedKeywords: ['model registry', 'versioning', 'artifacts', 'lineage', 'lifecycle transitions', 'governance'],
                rubric: {
                  'Artifact Management': '50% for cataloging versioned model artifacts and lineage',
                  'Lifecycle Governance': '50% for managing stage transitions from staging to production'
                },
                diagramSvg: null
              }
            ]
          }
        }
      }
    }
  },

  mechanical_engineering: {
    id: 'mech_eng',
    name: 'Mechanical Engineering',
    department: 'Mechanical Engineering',
    topics: {
      'heat transfer': {
        name: 'Heat Transfer',
        prerequisites: ['Thermodynamics', 'Differential Calculus'],
        concepts: {
          'conduction': {
            name: 'Fourier Conduction & Thermal Resistance',
            learningObjective: 'Analyze one-dimensional steady-state heat conduction, thermal resistance networks, and heat flux across planar walls.',
            questions: [
              {
                id: 'me_ht_cond_1',
                questionText: 'In one-dimensional steady-state heat conduction through a homogenous planar wall, what physical principle governs the relationship between heat flux and the temperature gradient according to Fourier\'s Law?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'Heat flux is directly proportional to thermal conductivity and the negative temperature gradient (q = -k dT/dx)',
                  'Heat flux varies inversely with thermal conductivity regardless of the spatial temperature gradient',
                  'Heat flux is zero unless external convection coefficients exceed the critical acoustic boundary',
                  'Heat flux fluctuates stochastically with zero dependence on the conductive medium thickness'
                ],
                correctIndex: 0,
                modelAnswer: 'According to Fourier\'s Law, conductive heat flux is directly proportional to thermal conductivity (k) and the negative temperature gradient in the direction of heat flow: q = -k (dT/dx).',
                explanation: 'Option A is correct: Fourier\'s Law defines conductive heat flux as q = -k (dT/dx), where the negative sign reflects heat flowing in the direction of decreasing temperature. Options B, C, and D violate fundamental conduction thermodynamics.',
                hints: [
                  'Consider the foundational rate equation for conductive heat transfer across a stationary solid medium.',
                  'Examine how thermal conductivity k couples with spatial temperature differential dT/dx.',
                  'Recall why a negative sign appears in Fourier\'s Law to satisfy the second law of thermodynamics.',
                  'Formulate the one-dimensional conduction equation q = -k (dT/dx).'
                ],
                expectedKeywords: ['fourier law', 'conduction', 'thermal conductivity', 'temperature gradient', 'heat flux'],
                rubric: {
                  'Fourier Rate Equation': '50% for identifying q = -k dT/dx',
                  'Thermodynamic Directionality': '50% for explaining negative gradient sign'
                },
                diagramSvg: null
              },
              {
                id: 'me_ht_cond_num_1',
                questionText: 'A plane furnace wall of thickness L = 0.20 m and surface area A = 2.0 m^2 has thermal conductivity k = 0.80 W/(m·K). If the inner surface is at T1 = 800 K and the outer surface is at T2 = 400 K, calculate the steady-state conductive heat transfer rate (Q).',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'Q = k * A * (T1 - T2) / L = 0.80 * 2.0 * (800 - 400) / 0.20 = 1.60 * 400 / 0.20 = 3200 W = 3.2 kW',
                  givenParameters: { 'L': '0.20 m', 'A': '2.0 m^2', 'k': '0.80 W/(m·K)', 'T1': '800 K', 'T2': '400 K' },
                  stepByStep: '1. Delta T = 800 - 400 = 400 K. 2. Q = 0.80 * 2.0 * 400 / 0.20 = 3200 W = 3.2 kW.',
                  unit: 'W',
                  calculatedValue: 3200
                },
                options: [
                  '3200 W (3.2 kW)',
                  '1,600 W (1.6 kW)',
                  '6,400 W (6.4 kW)',
                  '800 W (0.8 kW)'
                ],
                correctIndex: 0,
                modelAnswer: 'The conductive heat transfer rate is Q = k * A * (T1 - T2) / L = 0.80 * 2.0 * (800 - 400) / 0.20 = 3200 W (3.2 kW).',
                explanation: 'Option A is correct: direct substitution into Fourier\'s conduction rate equation gives Q = (0.80 * 2.0 * 400) / 0.20 = 3200 W. Options B, C, and D stem from arithmetic errors or inverted dimensions.',
                hints: [
                  'Recall Fourier\'s Law for total heat flow: Q = k * A * (T1 - T2) / L.',
                  'Calculate the temperature difference: 800 K - 400 K = 400 K.',
                  'Multiply k (0.80) by area A (2.0) and delta T (400) to get 640 W·m.',
                  'Divide 640 by the wall thickness L (0.20 m) to find the conductive rate.'
                ],
                expectedKeywords: ['heat transfer rate', 'fourier conduction', '3200 w', 'thermal conductivity', 'temperature difference'],
                rubric: {
                  'Formula Substitution': '50% for correct setup Q = k*A*DeltaT/L',
                  'Correct Numerical Result': '50% for arriving at 3200 W (3.2 kW)'
                },
                diagramSvg: null
              }
            ]
          }
        }
      },

      'shaft design': {
        name: 'Shaft Design',
        prerequisites: ['Mechanics of Solids', 'Engineering Materials', 'Torsion of Circular Shafts'],
        concepts: {
          'torsional shear stress and shaft diameter': {
            name: 'Torsional Shear Stress and Shaft Diameter',
            learningObjective: 'Analyze pure torsion in circular shafts, calculate polar moment of inertia, evaluate maximum shear stress, and size solid and hollow shaft diameters.',
            questions: [
              {
                id: 'me_sd_tss_1',
                questionText: 'In pure elastic torsion of a solid circular transmission shaft governed by tau / r = T / J = G * theta / L, why does the maximum torsional shear stress occur at the outermost surface radius (r = d/2)?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'Shear strain varies linearly with radial distance from the centroidal axis, reaching maximum distortion at the outer boundary where r = d/2',
                  'Internal friction accumulates entirely at the core axis while surface boundaries experience zero shear distortion',
                  'Centrifugal acceleration expels rotational momentum outwards, creating zero stress along the shaft exterior',
                  'Shear stress is invariant and uniform across the entire cross-section regardless of radial position'
                ],
                correctIndex: 0,
                modelAnswer: 'In circular shafts subjected to torque T, torsional shear stress is given by tau = (T * r) / J, where J is the polar moment of inertia. Assuming planar cross-sections remain plane and rotate without warping, shear strain gamma varies linearly from zero at the center (r = 0) to a maximum at the outer surface (r = d/2). Therefore, maximum torsional shear stress occurs at the outermost boundary.',
                explanation: 'Option A is correct: the torsion equation tau / r = T / J indicates that shear stress is directly proportional to radius r, attaining its maximum value tau_max = (16 * T) / (pi * d^3) at the surface r = d/2. Options B, C, and D contradict elementary elasticity and torsion kinematics.',
                hints: [
                  'Recall the fundamental circular torsion equation: tau / r = T / J = G * theta / L.',
                  'Consider how circumferential displacement and shear strain gamma change as radial distance r increases from the center to the periphery.',
                  'Evaluate the equation at r = 0 (the centroidal axis) and at r = d/2 (the exterior boundary).',
                  'Conclude that linear radial strain progression places maximum shear stress directly at the outer surface.'
                ],
                distractorRationales: [
                  { index: 0, isCorrect: true, type: 'Correct Answer', rationale: 'Correctly applies tau = T*r/J showing linear increase from zero at center to maximum at outer radius.' },
                  { index: 1, isCorrect: false, type: 'Plausible Misconception', rationale: 'Inverts the radial distribution, wrongly asserting maximum stress at the center.' },
                  { index: 2, isCorrect: false, type: 'Irrelevant Physics', rationale: 'Confuses static torsional shear stress with dynamic centrifugal body forces.' },
                  { index: 3, isCorrect: false, type: 'Plausible Misconception', rationale: 'Wrongly assumes uniform stress distribution like axial tension.' }
                ],
                expectedKeywords: ['torsion', 'shear stress', 'polar moment of inertia', 'outer radius', 'linear variation', 'tau = t*r/j'],
                rubric: {
                  'Torsion Equation Identification': '50% for citing tau / r = T / J',
                  'Linear Strain Variation': '50% for explaining zero stress at center and maximum at outer radius'
                },
                diagramSvg: null
              },
              {
                id: 'me_sd_diam_num_1',
                questionText: 'A solid steel transmission shaft transmits power P = 31.4 kW at a rotational speed N = 600 rpm. If the allowable torsional shear stress for the shaft material is tau_allow = 50 MPa (50 N/mm^2), calculate the transmitted torque T and the minimum required shaft diameter d.',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'T = (P * 60) / (2 * pi * N) = (31400 * 60) / (2 * pi * 600) = 500 N*m; d = ((16 * T) / (pi * tau_allow))^(1/3) = ((16 * 500) / (pi * 50e6))^(1/3) = 0.0371 m = 37.1 mm',
                  givenParameters: { 'P': '31.4 kW = 31,400 W', 'N': '600 rpm', 'tau_allow': '50 MPa = 50e6 N/m^2' },
                  stepByStep: '1. Torque T = P / omega = 31400 / (2 * pi * 600 / 60) = 500 N*m. 2. Diameter d = ((16 * 500) / (pi * 50 * 10^6))^(1/3) = (5.093e-5)^(1/3) = 0.03707 m = 37.1 mm.',
                  unit: 'mm',
                  calculatedValue: 37.1
                },
                options: [
                  'Torque T = 500 N*m; Minimum diameter d = 37.1 mm',
                  'Torque T = 250 N*m; Minimum diameter d = 18.5 mm',
                  'Torque T = 1,000 N*m; Minimum diameter d = 74.2 mm',
                  'Torque T = 500 N*m; Minimum diameter d = 14.8 mm'
                ],
                correctIndex: 0,
                modelAnswer: 'The transmitted torque is T = (P * 60) / (2 * pi * N) = (31400 * 60) / (2 * pi * 600) = 500 N*m. Sizing from allowable shear stress d = ((16 * T) / (pi * tau_allow))^(1/3) = ((16 * 500) / (pi * 50 * 10^6))^(1/3) = 0.03707 m = 37.1 mm.',
                explanation: 'Option A is correct: angular velocity omega = 2 * pi * 600 / 60 = 62.83 rad/s; T = 31400 / 62.83 = 500 N*m. Applying the solid shaft sizing equation gives d = (16 * 500 / (pi * 50e6))^(1/3) = 37.1 mm. Options B, C, and D stem from speed conversion mistakes or square root arithmetic instead of cube root.',
                hints: [
                  'Step 1: Compute transmitted torque from power P and speed N: T = (60 * P) / (2 * pi * N).',
                  'Notice that (31,400 * 60) / (2 * 3.1416 * 600) simplifies directly to 500 N*m.',
                  'Step 2: Recall the solid circular shaft sizing relationship: d = ((16 * T) / (pi * tau_allow))^(1/3).',
                  'Substitute T = 500 N*m and tau_allow = 50 * 10^6 N/m^2 into the cube root to find the diameter in meters.'
                ],
                distractorRationales: [
                  { index: 0, isCorrect: true, type: 'Correct Answer', rationale: 'Accurately calculates T = 500 N*m and d = (16*500/(pi*50e6))^(1/3) = 37.1 mm.' },
                  { index: 1, isCorrect: false, type: 'Calculation Error', rationale: 'Halves torque and diameter through arithmetic error.' },
                  { index: 2, isCorrect: false, type: 'Calculation Error', rationale: 'Doubles torque and diameter through inverted angular speed conversion.' },
                  { index: 3, isCorrect: false, type: 'Calculation Error', rationale: 'Uses square root instead of cube root in shaft sizing formula.' }
                ],
                expectedKeywords: ['shaft diameter', 'torque', '500 n*m', '37.1 mm', 'allowable shear stress', 'cube root'],
                rubric: {
                  'Torque Calculation': '50% for calculating T = 500 N*m',
                  'Diameter Sizing': '50% for applying d = (16T / (pi * tau))^(1/3) = 37.1 mm'
                },
                diagramSvg: null
              }
            ]
          },
          'fatigue loading and stress concentration': {
            name: 'Fatigue Loading and Stress Concentration',
            learningObjective: 'Evaluate fatigue limits under cyclic reversed bending and steady torque, analyze stress concentration factors (Kt) at keyways and fillets, and apply Soderberg/Goodman criteria.',
            questions: [
              {
                id: 'me_sd_fat_1',
                questionText: 'When a rotating power transmission shaft operates under cyclic reversed bending combined with steady torsion, why must geometric stress concentration factors (Kt) at keyways and shoulder fillets be evaluated using fatigue endurance limits rather than static yield strength?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'Cyclic alternating stresses initiate progressive microscopic fatigue cracks at geometric stress raisers well below the static yield strength',
                  'Keyways completely eliminate torsional compliance, causing spontaneous brittle explosion under steady torque',
                  'Geometric stress concentrations only matter during assembly and have zero influence during continuous rotational cycles',
                  'Shoulder fillets automatically increase the fatigue endurance limit to infinity regardless of notch radius'
                ],
                correctIndex: 0,
                modelAnswer: 'In rotating shafts, each revolution subjects the outer fibers to completely reversed tension and compression (alternating bending). Geometric discontinuities such as keyways, splines, and shoulder fillets cause localized stress concentrations where cyclic peak stresses initiate microscopic fatigue cracks. These cracks propagate progressively until sudden fatigue failure occurs at nominal stresses far below the material yield strength.',
                explanation: 'Option A is correct: fatigue under rotating reversed bending is the dominant failure mode in transmission shafts, and keyway stress raisers dramatically reduce endurance life through notch sensitivity. Options B, C, and D represent impossible or nonsensical engineering assertions.',
                hints: [
                  'Consider what happens to the surface fibers of a rotating shaft as it turns 360 degrees under a transverse bending load.',
                  'Notice that fibers alternate continuously between tension and compression in each revolution.',
                  'Examine how geometric notches, keyways, and fillets amplify the localized alternating stress field.',
                  'Conclude that fatigue crack initiation at stress raisers occurs at stresses significantly lower than static yield strength.'
                ],
                distractorRationales: [
                  { index: 0, isCorrect: true, type: 'Correct Answer', rationale: 'Correctly identifies cyclic alternating stress fatigue crack initiation at localized stress concentrations.' },
                  { index: 1, isCorrect: false, type: 'Plausible Misconception', rationale: 'Exaggerates keyway effect into spontaneous explosion rather than progressive fatigue cracking.' },
                  { index: 2, isCorrect: false, type: 'Fundamental Error', rationale: 'Falsely asserts stress concentrations do not matter during rotational operation.' },
                  { index: 3, isCorrect: false, type: 'Absurd Physics', rationale: 'Claims infinite endurance limit regardless of fillet geometry.' }
                ],
                expectedKeywords: ['fatigue loading', 'stress concentration', 'reversed bending', 'keyway', 'endurance limit', 'crack initiation'],
                rubric: {
                  'Cyclic Stress Nature': '50% for explaining alternating tension-compression in rotating shafts',
                  'Notch Fatigue Mechanism': '50% for identifying crack initiation at stress concentrations below yield strength'
                },
                diagramSvg: null
              }
            ]
          },
          'combined bending and torsion': {
            name: 'Combined Bending and Torsion',
            learningObjective: 'Apply principal stress theories (Maximum Shear Stress / Tresca and Distortion Energy / von Mises) to evaluate equivalent torque and equivalent bending moment on shafts.',
            questions: [
              {
                id: 'me_sd_comb_1',
                questionText: 'According to the Maximum Shear Stress (Guest / Tresca) theory for a ductile transmission shaft subjected simultaneously to bending moment M and twisting moment T, what is the expression for equivalent twisting moment (Te)?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'Te = sqrt(M^2 + T^2)',
                  'Te = M + T',
                  'Te = 0.5 * (M + sqrt(M^2 + T^2))',
                  'Te = M^2 - T^2'
                ],
                correctIndex: 0,
                modelAnswer: 'The Maximum Shear Stress theory states that yielding begins when the maximum shear stress tau_max reaches the shear yield strength. For a circular shaft subjected to bending stress sigma = 32M / (pi*d^3) and shear stress tau = 16T / (pi*d^3), Mohr\'s circle gives tau_max = 0.5 * sqrt(sigma^2 + 4*tau^2) = (16 / (pi*d^3)) * sqrt(M^2 + T^2). Defining equivalent twisting moment such that tau_max = (16 * Te) / (pi*d^3) yields Te = sqrt(M^2 + T^2).',
                explanation: 'Option A is correct: the equivalent twisting moment under Tresca theory is Te = sqrt(M^2 + T^2). Option C is the equivalent bending moment Me = 0.5 * (M + sqrt(M^2 + T^2)) under Maximum Principal Stress (Rankine) theory. Options B and D are physically invalid algebraic sums.',
                hints: [
                  'Recall how bending stress sigma and torsional shear stress tau combine on the surface element of a shaft using Mohr\'s circle.',
                  'Formulate maximum shear stress: tau_max = sqrt((sigma / 2)^2 + tau^2).',
                  'Substitute sigma = 32M / (pi*d^3) and tau = 16T / (pi*d^3).',
                  'Factor out 16 / (pi*d^3) so the remaining radical expression represents the equivalent twisting moment.'
                ],
                distractorRationales: [
                  { index: 0, isCorrect: true, type: 'Correct Answer', rationale: 'Correctly identifies Te = sqrt(M^2 + T^2) from Mohr circle maximum shear stress.' },
                  { index: 1, isCorrect: false, type: 'Algebraic Error', rationale: 'Simple scalar addition ignoring perpendicular tensor stress directions.' },
                  { index: 2, isCorrect: false, type: 'Plausible Misconception', rationale: 'Confuses equivalent twisting moment (Te) with equivalent bending moment (Me) under Rankine theory.' },
                  { index: 3, isCorrect: false, type: 'Nonsensical Formula', rationale: 'Dimensions and sign incompatible with stress invariants.' }
                ],
                expectedKeywords: ['equivalent twisting moment', 'tresca', 'maximum shear stress theory', 'sqrt(m^2 + t^2)', 'combined loading'],
                rubric: {
                  'Formula Identification': '50% for identifying Te = sqrt(M^2 + T^2)',
                  'Stress State Justification': '50% for linking to Mohr circle shear stress maximum'
                },
                diagramSvg: null
              }
            ]
          }
        }
      },

      'strength of materials': {
        name: 'Strength of Materials',
        prerequisites: ['Engineering Mechanics', 'Statics', 'Calculus'],
        concepts: {
          'bending stress in beams and neutral axis': {
            name: 'Bending Stress in Beams and Neutral Axis',
            learningObjective: 'Apply the flexural formula (sigma / y = M / I = E / R), calculate second moment of area, and evaluate stress distribution across cross-sections.',
            questions: [
              {
                id: 'me_som_bs_1',
                questionText: 'In pure bending of a straight prismatic beam governed by the flexure formula sigma / y = M / I = E / R, what defines the physical significance of the neutral axis across the beam cross-section?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'It is the longitudinal surface where normal bending stress and longitudinal strain are identically zero, passing through the centroid of the cross-section',
                  'It is the plane experiencing maximum compressive stress and zero transverse shear stress',
                  'It represents the extreme outer fiber subjected to maximum tensile elongation during downward flexure',
                  'It shifts position dynamically depending on the magnitude of the applied external bending moment'
                ],
                correctIndex: 0,
                modelAnswer: 'In elementary beam theory (Euler-Bernoulli), the neutral axis is the line of intersection of the neutral surface with the beam cross-section. Along this axis, fibers undergo neither elongation nor contraction, so longitudinal strain and bending stress sigma are identically zero. For pure bending without axial load, force equilibrium requires the neutral axis to pass through the area centroid of the cross-section.',
                explanation: 'Option A is correct: by definition, fibers at the neutral axis experience zero strain and zero bending stress, and the axis passes through the centroid for pure flexure. Option B describes the extreme compressive fiber. Option C describes the extreme tensile fiber. Option D is incorrect because the neutral axis location depends strictly on cross-sectional geometry in linear elasticity, not moment magnitude.',
                hints: [
                  'Recall the Euler-Bernoulli bending assumption: plane sections remain plane and perpendicular to the neutral axis.',
                  'Consider the strain distribution across the beam height as fibers above compress and fibers below elongate.',
                  'Identify the transition boundary where strain changes from positive (tension) to negative (compression).',
                  'Conclude that the neutral axis has zero bending strain and passes through the centroid for symmetric pure bending.'
                ],
                distractorRationales: [
                  { index: 0, isCorrect: true, type: 'Correct Answer', rationale: 'Correctly identifies the zero-strain centroidal plane where bending stress is zero.' },
                  { index: 1, isCorrect: false, type: 'Plausible Misconception', rationale: 'Confuses neutral axis with extreme compressive boundary fiber.' },
                  { index: 2, isCorrect: false, type: 'Plausible Misconception', rationale: 'Confuses neutral axis with extreme tensile boundary fiber.' },
                  { index: 3, isCorrect: false, type: 'Fundamental Error', rationale: 'Falsely asserts neutral axis position varies with applied moment magnitude in linear elasticity.' }
                ],
                expectedKeywords: ['neutral axis', 'bending stress', 'centroid', 'zero strain', 'flexure formula', 'sigma/y = m/i'],
                rubric: {
                  'Definition of Neutral Axis': '50% for stating zero strain and zero bending stress',
                  'Centroidal Location': '50% for explaining passage through cross-section centroid'
                },
                diagramSvg: null
              },
              {
                id: 'me_som_bs_num_1',
                questionText: 'A simply supported steel beam experiences a maximum internal bending moment M = 24 kN*m. The beam has a solid rectangular cross-section of width b = 100 mm and depth h = 200 mm. Calculate the maximum bending stress (sigma_max) in the outermost fibers.',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'sigma_max = M / Z = (6 * M) / (b * h^2) = (6 * 24000) / (0.10 * 0.20^2) = 144000 / 0.004 = 36,000,000 Pa = 36 MPa',
                  givenParameters: { 'M': '24 kN*m = 24,000 N*m', 'b': '100 mm = 0.10 m', 'h': '200 mm = 0.20 m' },
                  stepByStep: '1. Section modulus Z = (b * h^2) / 6 = (0.10 * 0.04) / 6 = 6.667e-4 m^3. 2. sigma_max = M / Z = 24000 / 6.667e-4 = 36 * 10^6 Pa = 36 MPa.',
                  unit: 'MPa',
                  calculatedValue: 36
                },
                options: [
                  '36 MPa',
                  '18 MPa',
                  '72 MPa',
                  '9 MPa'
                ],
                correctIndex: 0,
                modelAnswer: 'The section modulus for a rectangular section is Z = (b * h^2) / 6 = (100 * 200^2) / 6 = 666,667 mm^3. Maximum bending stress is sigma_max = M / Z = (24 * 10^6 N*mm) / (666,667 mm^3) = 36 MPa (36 N/mm^2).',
                explanation: 'Option A is correct: sigma_max = M * y_max / I = (24,000 * 0.10) / (0.10 * 0.20^3 / 12) = 2400 / 6.667e-5 = 36 MPa. Options B, C, and D result from dividing by h instead of h^2, doubling from incorrect centroid distance, or factor-of-four arithmetic errors.',
                hints: [
                  'Recall the flexure formula for maximum fiber stress: sigma_max = M / Z, where Z is the section modulus.',
                  'Compute rectangular section modulus: Z = (b * h^2) / 6.',
                  'Convert dimensions to consistent units: b = 100 mm, h = 200 mm, M = 24 * 10^6 N*mm.',
                  'Divide bending moment M by section modulus Z: 24,000,000 / 666,667 = 36 MPa.'
                ],
                distractorRationales: [
                  { index: 0, isCorrect: true, type: 'Correct Answer', rationale: 'Accurately computes Z = b*h^2/6 and sigma = M/Z = 36 MPa.' },
                  { index: 1, isCorrect: false, type: 'Calculation Error', rationale: 'Halves result by using y = h/4 instead of h/2.' },
                  { index: 2, isCorrect: false, type: 'Calculation Error', rationale: 'Doubles result by using Z = b*h^2/12 instead of /6.' },
                  { index: 3, isCorrect: false, type: 'Calculation Error', rationale: 'Divided by area instead of section modulus.' }
                ],
                expectedKeywords: ['bending stress', 'section modulus', '36 mpa', 'flexure formula', 'rectangle'],
                rubric: {
                  'Section Modulus Calculation': '50% for calculating Z = b*h^2/6 = 6.667e-4 m^3',
                  'Bending Stress Evaluation': '50% for calculating sigma = M/Z = 36 MPa'
                },
                diagramSvg: null
              }
            ]
          }
        }
      },

      'motor drive': {
        name: 'Motor Drive',
        learningObjective: 'Analyze variable frequency drives, induction motor speed-torque regulation, V/f control, slip dynamics, and electric braking.',
        prerequisites: ['Electric Machines', 'Power Electronics', 'AC Circuits'],
        concepts: {
          'variable frequency drives and torque regulation': {
            name: 'Variable Frequency Drives and Torque Regulation',
            learningObjective: 'Analyze V/f scalar control below base speed, air-gap flux regulation, inverter PWM, slip torque generation, and regenerative vs dynamic braking.',
            questions: [
              {
                id: 'me_md_vfd_1',
                questionText: 'In variable frequency (V/f) speed control of a three-phase induction motor operating below the base rated frequency, why must the ratio of stator voltage (V) to supply frequency (f) be maintained approximately constant?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'To keep the air-gap magnetic flux approximately constant and prevent core magnetic saturation while delivering rated maximum torque',
                  'To operate with zero rotor slip across all load torques and eliminate all rotor copper losses completely',
                  'To force the rotor mechanical speed to exceed synchronous speed and sustain continuous regenerative braking',
                  'To fix the motor power factor strictly to unity across all load variations'
                ],
                correctIndex: 0,
                modelAnswer: 'Induced stator EMF is proportional to the product of stator frequency and mutual air-gap magnetic flux: E1 ≈ 4.44 * f * N1 * Phi_m. Maintaining a constant V/f ratio ensures that peak magnetic flux Phi_m remains constant at its rated design level below base speed. Reducing frequency without reducing voltage would cause severe ferromagnetic core saturation and overheating; reducing voltage excessively would diminish available breakdown torque.',
                explanation: 'Option A is correct: scalar V/f control maintains constant flux (Phi ≈ V/f) below base speed, preserving maximum torque capability without core saturation. Options B, C, and D confuse induction motor physics with synchronous machines, zero-slip superconductivity, or super-synchronous regeneration.',
                hints: [
                  'Recall the transformer induced EMF equation for AC machines: E ≈ 4.44 * f * N * Phi.',
                  'Consider what happens to core magnetic flux Phi if frequency f is reduced while voltage V remains at nominal line value.',
                  'Examine how ferromagnetic core saturation limits torque and causes high magnetizing current spikes.',
                  'Conclude that maintaining constant V/f ratio maintains constant magnetic air-gap flux.'
                ],
                distractorRationales: [
                  { index: 0, isCorrect: true, type: 'Correct Answer', rationale: 'Correctly identifies that holding V/f constant maintains rated air-gap flux and avoids core saturation.' },
                  { index: 1, isCorrect: false, type: 'Impossible Physics', rationale: 'Induction torque requires non-zero slip; zero slip produces zero rotor current and zero torque.' },
                  { index: 2, isCorrect: false, type: 'Plausible Misconception', rationale: 'Sub-synchronous motoring does not exceed synchronous speed.' },
                  { index: 3, isCorrect: false, type: 'Irrelevant Feature', rationale: 'Induction motor power factor is load-dependent and cannot remain unity under scalar V/f.' }
                ],
                expectedKeywords: ['v/f control', 'air-gap flux', 'saturation', 'induction motor', 'breakdown torque', 'frequency'],
                rubric: {
                  'Flux Relationship': '50% for explaining Phi proportional to V/f',
                  'Saturation Prevention': '50% for explaining avoidance of core saturation and preservation of torque'
                },
                diagramSvg: null
              },
              {
                id: 'me_md_braking_1',
                questionText: 'In industrial electric motor drive applications, what fundamental operational mechanism distinguishes regenerative braking from dynamic (rheostatic) braking?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'Regenerative braking returns mechanical kinetic energy as electrical power back into the AC supply grid or DC link bus, whereas dynamic braking dissipates the energy as heat across an external resistor bank',
                  'Regenerative braking applies mechanical friction brake calipers directly to the motor rotor shaft while dynamic braking reverses stator phase sequence',
                  'Regenerative braking disconnects the inverter bridge completely while dynamic braking utilizes permanent magnet field excitation',
                  'Regenerative braking only operates at standstill (zero speed) while dynamic braking functions exclusively above synchronous speed'
                ],
                correctIndex: 0,
                modelAnswer: 'During regenerative braking, the motor acts as a generator (operating with negative slip in induction motors or negative torque in PM/synchronous drives). The bi-directional power electronic inverter converts this kinetic energy and feeds electrical power back to the supply grid or DC bus capacitors. In contrast, dynamic (rheostatic) braking diverts the generated electrical energy into a braking resistor via a chopper circuit, where it is dissipated entirely as thermal waste heat.',
                explanation: 'Option A is correct: regenerative braking recovers kinetic energy into the electrical supply system, whereas dynamic braking burns the energy as heat in a resistor. Options B, C, and D confuse mechanical braking, plugging (reverse phase), or standstill locking.',
                hints: [
                  'Think about where the kinetic energy of the rotating mechanical load goes when braking is applied.',
                  'Consider whether the electrical drive returns energy to the grid/DC bus or converts it to thermal dissipation.',
                  'Recall that dynamic braking utilizes a chopper circuit and a high-wattage resistor bank.',
                  'Differentiate energy recovery (regeneration) from thermal dissipation across braking resistors (dynamic).'
                ],
                distractorRationales: [
                  { index: 0, isCorrect: true, type: 'Correct Answer', rationale: 'Correctly contrasts electrical grid energy return (regenerative) with thermal resistor dissipation (dynamic).' },
                  { index: 1, isCorrect: false, type: 'Misclassification', rationale: 'Confuses electrical braking with mechanical friction calipers or plugging.' },
                  { index: 2, isCorrect: false, type: 'Technical Inaccuracy', rationale: 'Inverter remains active during regeneration to control current return.' },
                  { index: 3, isCorrect: false, type: 'Operational Inversion', rationale: 'Regenerative braking requires non-zero rotation; at standstill zero EMF is generated.' }
                ],
                expectedKeywords: ['regenerative braking', 'dynamic braking', 'braking resistor', 'energy return', 'inverter', 'thermal dissipation'],
                rubric: {
                  'Regenerative Mechanism': '50% for explaining return of electrical energy to grid/DC bus',
                  'Dynamic Braking Mechanism': '50% for explaining dissipation as heat in braking resistor'
                },
                diagramSvg: null
              }
            ]
          }
        }
      }
    }
  },

  civil_engineering: {
    id: 'civil_eng',
    name: 'Civil Engineering',
    department: 'Civil & Structural Engineering',
    topics: {
      'structural mechanics': {
        name: 'Structural Mechanics',
        prerequisites: ['Statics', 'Strength of Materials'],
        concepts: {
          'beam bending': {
            name: 'Euler-Bernoulli Beam Theory and Bending Stress',
            learningObjective: 'Analyze flexural stress distribution, elastic neutral axis, and section modulus under pure transverse bending.',
            questions: [
              {
                id: 'ce_sm_bb_1',
                questionText: 'In symmetric pure bending of an elastic prismatic beam governed by Euler-Bernoulli beam theory, what stress condition exists along the beam\'s neutral axis?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'Normal flexural bending stress is exactly zero because longitudinal strain vanishes along the centroidal neutral surface',
                  'Normal bending stress reaches its maximum tensile limit along the neutral axis',
                  'Shear stress and normal stress both diverge to infinity at the neutral plane',
                  'Bending stress fluctuates symmetrically with zero dependence on distance from the centroid'
                ],
                correctIndex: 0,
                modelAnswer: 'Under Euler-Bernoulli beam theory, the neutral axis corresponds to the centroidal fiber where longitudinal strain and flexural bending stress are identically zero (sigma = M*y/I = 0 where y = 0).',
                explanation: 'Option A is correct: the flexural formula sigma = (M*y)/I shows that when y = 0 (at the neutral axis), normal bending stress is identically zero. Options B, C, and D misrepresent flexural mechanics.',
                hints: [
                  'Recall the flexure formula relating normal bending stress to distance y from the neutral axis.',
                  'Think about where tensile fibers transition into compressive fibers across the cross-section.',
                  'Identify the geometric axis where longitudinal strain equals zero.',
                  'Apply the bending stress equation sigma = (M*y)/I at y = 0.'
                ],
                expectedKeywords: ['neutral axis', 'euler-bernoulli', 'bending stress', 'flexure formula', 'centroidal fiber'],
                rubric: {
                  'Flexure Formula Application': '50% for identifying sigma = M*y/I',
                  'Neutral Axis Condition': '50% for concluding sigma = 0 at y = 0'
                },
                diagramSvg: null
              },
              {
                id: 'ce_sm_bb_num_1',
                questionText: 'A rectangular timber beam is subjected to a maximum bending moment of M = 18 kN·m. If the cross-section has an elastic section modulus of Z = 6.0 × 10^-4 m^3, calculate the maximum flexural bending stress (sigma_max).',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'sigma_max = M / Z = 18,000 N·m / 0.0006 m^3 = 30,000,000 Pa = 30 MPa',
                  givenParameters: { 'M': '18 kN·m (18,000 N·m)', 'Z': '6.0 × 10^-4 m^3' },
                  stepByStep: '1. Convert M: 18 kN·m = 18,000 N·m. 2. sigma = M / Z = 18,000 / 0.0006 = 30,000,000 Pa = 30 MPa.',
                  unit: 'MPa',
                  calculatedValue: 30
                },
                options: [
                  '30 MPa',
                  '15 MPa',
                  '45 MPa',
                  '10.8 MPa'
                ],
                correctIndex: 0,
                modelAnswer: 'The maximum bending stress is sigma_max = M / Z = 18,000 N·m / (6.0 × 10^-4 m^3) = 30,000,000 Pa = 30 MPa.',
                explanation: 'Option A is correct: maximum flexural stress equals moment divided by section modulus: sigma_max = M / Z = 18,000 / 0.0006 = 30 MPa. Options B, C, and D result from calculation errors or unit confusion.',
                hints: [
                  'Recall the maximum flexural stress formula using section modulus: sigma_max = M / Z.',
                  'Convert the moment M into standard SI units: 18 kN·m = 18,000 N·m.',
                  'Divide 18,000 N·m by 0.0006 m^3.',
                  'Express 30,000,000 Pa in megapascals (MPa).'
                ],
                expectedKeywords: ['bending stress', 'section modulus', '30 mpa', 'flexural formula', 'maximum moment'],
                rubric: {
                  'Formula Selection': '50% for sigma = M / Z',
                  'Correct Stress Value': '50% for arriving at 30 MPa'
                },
                diagramSvg: null
              }
            ]
          }
        }
      }
    }
  },

  physics: {
    id: 'physics',
    name: 'Physics',
    department: 'Department of Physics',
    topics: {
      'quantum mechanics': {
        name: 'Quantum Mechanics',
        concepts: {
          'schrodinger wave equation': {
            name: 'Schrödinger Wave Equation',
            learningObjective: 'Analyze the time-dependent and time-independent Schrödinger equations, wave function normalization, and probability density.',
            questions: [
              {
                id: 'phys_qm_sch_1',
                questionText: 'In quantum mechanics, what physical meaning is attributed to the product of a particle wave function and its complex conjugate |ψ(x, t)|² according to the Born statistical interpretation?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'The spatial probability density of finding the particle in a differential volume around position x at time t',
                  'The exact deterministic velocity vector of the particle at time t',
                  'The total electrostatic charge distributed continuously throughout physical space',
                  'The instantaneous mechanical stress exerted by the particle on surrounding space'
                ],
                correctIndex: 0,
                modelAnswer: 'According to Max Born’s statistical interpretation, |ψ(x, t)|² represents the probability density, meaning |ψ(x, t)|² dx is the probability of detecting the particle in interval [x, x+dx].',
                explanation: 'Option A is correct: Max Born formulated that quantum wave functions represent probability amplitudes, with modulus squared representing probability density. Options B, C, and D are classical or physically incorrect concepts.',
                hints: [
                  'Consider Max Born’s foundational statistical interpretation of quantum wave mechanics.',
                  'Recall that the wave function ψ(x, t) itself is a complex-valued probability amplitude.',
                  'Think about what integrating |ψ(x, t)|² over all space equals (normalization to 1).',
                  'Select the spatial probability density of detecting the particle at position x at time t.'
                ],
                expectedKeywords: ['schrodinger', 'born interpretation', 'probability density', 'wave function', 'normalization'],
                rubric: {
                  'Physical Meaning': '50% for identifying spatial probability density',
                  'Born Interpretation': '50% for explaining modulus squared probability amplitude'
                },
                diagramSvg: null
              },
              {
                id: 'phys_qm_sch_num_1',
                questionText: 'A particle of mass m is confined to a one-dimensional infinite potential well of width L. According to the time-independent Schrödinger equation, what is the ratio of the second excited state energy (n = 3) to the ground state energy (n = 1)?',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'E_n = (n^2 * pi^2 * hbar^2) / (2 * m * L^2) => E_3 / E_1 = 3^2 / 1^2 = 9',
                  givenParameters: { 'Ground state': 'n = 1', 'Second excited state': 'n = 3' },
                  stepByStep: 'Energy levels scale with n^2: E_n = n^2 * E_1. For the second excited state n = 3, E_3 / E_1 = 3^2 / 1^2 = 9.',
                  unit: 'ratio',
                  calculatedValue: 9
                },
                options: [
                  '9 (nine times the ground state energy)',
                  '3 (three times the ground state energy)',
                  '4 (four times the ground state energy)',
                  '6 (six times the ground state energy)'
                ],
                correctIndex: 0,
                modelAnswer: 'Because energy eigenvalues scale quadratically with quantum number n (E_n = n²·E₁), the second excited state (n = 3) has an energy E₃ = 3²·E₁ = 9·E₁.',
                explanation: 'Option A is correct: E_n = n²·h²/(8mL²). The ground state is n = 1 and the second excited state is n = 3, yielding an energy ratio of 3² / 1² = 9.',
                hints: [
                  'Recall the energy eigenvalue formula for a particle in an infinite potential well: E_n proportional to n².',
                  'Identify the quantum number n corresponding to the ground state (n = 1) and second excited state (n = 3).',
                  'Calculate the ratio (n_3 / n_1)² = 3² / 1².',
                  'Conclude that the energy ratio is 9.'
                ],
                expectedKeywords: ['infinite potential well', 'energy eigenvalue', 'quantum number', 'quadratic scaling', 'schrodinger'],
                rubric: {
                  'Eigenvalue Formula': '50% for identifying E_n proportional to n²',
                  'Ratio Computation': '50% for calculating 3² = 9'
                },
                diagramSvg: null
              }
            ]
          }
        }
      }
    }
  },

  chemistry: {
    id: 'chemistry',
    name: 'Chemistry',
    department: 'Department of Chemistry and Chemical Engineering',
    topics: {
      'chemical kinetics': {
        name: 'Chemical Kinetics',
        concepts: {
          'arrhenius activation energy': {
            name: 'Arrhenius Activation Energy',
            learningObjective: 'Analyze temperature dependence of reaction rates, activation energy Ea, pre-exponential factor A, and catalyst mechanisms.',
            questions: [
              {
                id: 'chem_ck_arr_1',
                questionText: 'According to the Arrhenius equation k = A * exp(-Ea / (R*T)), what thermodynamic effect does adding a positive catalyst have on the reaction kinetics?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'It lowers the activation energy (Ea) by providing an alternative reaction pathway, thereby exponentially increasing the rate constant k',
                  'It increases the overall thermodynamic enthalpy change (ΔH) of the chemical reaction',
                  'It raises the universal gas constant (R) by creating localized thermal gradients',
                  'It eliminates the pre-exponential frequency factor (A) completely'
                ],
                correctIndex: 0,
                modelAnswer: 'A positive catalyst provides an alternative reaction mechanism with a lower activation energy barrier (Ea), which exponentially increases the reaction rate constant k = A·exp(-Ea/RT) without changing the overall reaction enthalpy or equilibrium constant.',
                explanation: 'Option A is correct: Catalysts lower the transition state energy barrier Ea. Because Ea appears as a negative exponent in k = A·exp(-Ea/RT), decreasing Ea causes an exponential increase in reaction rate constant. It does not alter ΔH or equilibrium.',
                hints: [
                  'Examine how the rate constant k depends on activation energy Ea in the Arrhenius equation.',
                  'Consider whether a catalyst alters the thermodynamic equilibrium or the kinetic pathway.',
                  'Recall that catalysts provide an alternative pathway with a lower transition-state energy barrier.',
                  'Conclude that lowering Ea exponentially increases the rate constant k without changing enthalpy ΔH.'
                ],
                expectedKeywords: ['arrhenius', 'activation energy', 'catalyst', 'rate constant', 'alternative pathway', 'exponential increase'],
                rubric: {
                  'Kinetic Mechanism': '50% for explaining lower activation energy pathway',
                  'Arrhenius Law': '50% for linking lower Ea to exponential increase in k'
                },
                diagramSvg: null
              },
              {
                id: 'chem_ck_arr_num_1',
                questionText: 'If the rate constant of a chemical reaction doubles when the temperature increases from T1 to T2, and the Arrhenius relationship ln(k2/k1) = (Ea/R) * (1/T1 - 1/T2) applies, what does ln(k2/k1) evaluate to?',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'ln(k2/k1) = ln(2) = 0.693',
                  givenParameters: { 'k2 / k1': 2 },
                  stepByStep: 'The rate constant doubles, so k2/k1 = 2. Direct evaluation of ln(2) yields 0.693.',
                  unit: 'dimensionless',
                  calculatedValue: 0.693
                },
                options: [
                  '0.693',
                  '2.000',
                  '0.301',
                  '1.386'
                ],
                correctIndex: 0,
                modelAnswer: 'When a reaction rate doubles, k2/k1 = 2, and the natural log ratio is ln(2) ≈ 0.693.',
                explanation: 'Option A is correct: ln(k2/k1) = ln(2) ≈ 0.693. Option C is log10(2), Option B is the ratio itself without the logarithm, and Option D is 2*ln(2).',
                hints: [
                  'Identify the ratio of rate constants k2/k1 when the reaction rate doubles.',
                  'Substitute k2/k1 = 2 into the logarithmic term ln(k2/k1).',
                  'Compute the natural logarithm of 2.',
                  'Conclude that ln(2) ≈ 0.693.'
                ],
                expectedKeywords: ['arrhenius', 'ln(2)', 'rate constant', 'activation energy', 'doubling rate'],
                rubric: {
                  'Log Formulation': '50% for identifying ln(2)',
                  'Numerical Evaluation': '50% for calculating 0.693'
                },
                diagramSvg: null
              }
            ]
          }
        }
      }
    }
  },

  economics: {
    id: 'economics',
    name: 'Economics',
    department: 'Department of Economics and Finance',
    topics: {
      'financial economics': {
        name: 'Financial Economics',
        concepts: {
          'capital asset pricing model': {
            name: 'Capital Asset Pricing Model (CAPM)',
            learningObjective: 'Analyze the Capital Asset Pricing Model (CAPM), beta coefficient as systematic risk, risk-free rate, and expected return on capital.',
            questions: [
              {
                id: 'econ_fe_capm_1',
                questionText: 'Under the Capital Asset Pricing Model (CAPM), what risk component is captured by an asset beta (β), and why is unsystematic risk not compensated with a risk premium in equilibrium?',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Understanding',
                options: [
                  'Beta captures systematic (undiversifiable market) risk; unsystematic risk is not compensated because investors can eliminate it costlessly through portfolio diversification',
                  'Beta captures unsystematic (company-specific) risk; systematic risk can be completely eliminated by holding government bonds',
                  'Beta measures total bankruptcy probability, and market risk is ignored in equilibrium pricing',
                  'Beta measures accounting book-value depreciation over time with zero market covariance'
                ],
                correctIndex: 0,
                modelAnswer: 'In CAPM, beta measures an asset’s sensitivity to systematic market movements (undiversifiable risk). Because unsystematic (firm-specific) risk can be eliminated by holding a well-diversified portfolio, the market does not offer an expected return premium for bearing it.',
                explanation: 'Option A is correct: CAPM establishes that expected return depends solely on systematic risk beta = Cov(Ri, Rm) / Var(Rm). Idiosyncratic risk is diversified away in efficient portfolios. Options B, C, and D confuse systematic with unsystematic risk.',
                hints: [
                  'Distinguish between company-specific (idiosyncratic) risk and broad market (systematic) risk.',
                  'Consider what happens to idiosyncratic firm risk when an investor holds a portfolio of many uncorrelated stocks.',
                  'Recall why the market only pays a risk premium for risks that cannot be diversified away.',
                  'Select systematic market risk as the risk captured by beta and eliminated unsystematic risk as uncompensated.'
                ],
                expectedKeywords: ['capm', 'beta', 'systematic risk', 'unsystematic risk', 'diversification', 'expected return'],
                rubric: {
                  'Systematic Risk Identification': '50% for defining beta as systematic market sensitivity',
                  'Diversification Principle': '50% for explaining why unsystematic risk receives no premium'
                },
                diagramSvg: null
              },
              {
                id: 'econ_fe_capm_num_1',
                questionText: 'According to the CAPM formula E(Ri) = Rf + βi * [E(Rm) - Rf], if the risk-free rate is Rf = 4%, the expected return on the market portfolio is E(Rm) = 12%, and stock X has a beta of β = 1.25, calculate the expected return of stock X.',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                numericalDetails: {
                  formula: 'E(Ri) = Rf + beta * (E(Rm) - Rf) = 4% + 1.25 * (12% - 4%) = 4% + 1.25 * 8% = 4% + 10% = 14%',
                  givenParameters: { 'Rf': '4%', 'E(Rm)': '12%', 'beta': '1.25' },
                  stepByStep: '1. Calculate market risk premium: E(Rm) - Rf = 12% - 4% = 8%. 2. Multiply by beta: 1.25 * 8% = 10%. 3. Add risk-free rate: 4% + 10% = 14%.',
                  unit: '%',
                  calculatedValue: 14
                },
                options: [
                  '14%',
                  '15%',
                  '10%',
                  '12%'
                ],
                correctIndex: 0,
                modelAnswer: 'Using the CAPM equation: E(Ri) = 4% + 1.25 * (12% - 4%) = 4% + 1.25 * 8% = 4% + 10% = 14%.',
                explanation: 'Option A is correct: Market risk premium is 12% - 4% = 8%. The asset risk premium is 1.25 * 8% = 10%. Adding the risk-free rate of 4% gives 14%.',
                hints: [
                  'Recall the CAPM formula: E(Ri) = Rf + beta * (E(Rm) - Rf).',
                  'Compute the market risk premium by subtracting Rf (4%) from E(Rm) (12%): 8%.',
                  'Multiply the market risk premium (8%) by beta (1.25) to get the asset risk premium of 10%.',
                  'Add the risk-free rate (4%) to 10% to find the expected return of 14%.'
                ],
                expectedKeywords: ['capm', 'expected return', 'beta', 'risk-free rate', 'market risk premium', '14%'],
                rubric: {
                  'Risk Premium Calculation': '50% for calculating market premium 8% and asset premium 10%',
                  'Final Expected Return': '50% for arriving at 14%'
                },
                diagramSvg: null
              }
            ]
          }
        }
      }
    }
  },

  neurophysics: {
    id: 'neurophysics',
    name: 'Neurophysics',
    department: 'Physics',
    topics: {
      'neurophysics': {
        name: 'Neurophysics',
        concepts: {
          'resting_membrane_potential': {
            name: 'Resting Membrane Potential & Nernst Equation',
            questions: [
              {
                id: 'np_rmp_q1',
                type: 'mcq',
                format: 'Theory',
                bloomLevel: 'Understanding',
                questionText: 'In neurophysics, how does an unstimulated neuronal membrane establish its negative resting potential (-70 mV), and why is it far closer to the potassium equilibrium potential (E_K ≈ -90 mV) than the sodium equilibrium potential (E_Na ≈ +60 mV)?',
                options: [
                  'The resting membrane has a far higher permeability to potassium ions through open leak channels (P_K >> P_Na), so potassium efflux dominates the electrochemical potential according to the Goldman-Hodgkin-Katz equation',
                  'The resting membrane is completely impermeable to all cations except sodium, which causes intracellular sodium depletion',
                  'The electrogenic Na⁺/K⁺ pump directly produces the entire -70 mV potential across the membrane in the absence of any passive ion fluxes',
                  'Extracellular chloride ions freely diffuse across the lipid bilayer until intracellular and extracellular chloride concentrations become identical'
                ],
                correctIndex: 0,
                modelAnswer: 'The resting membrane potential (-70 mV) is primarily governed by the selective permeability of resting leak K⁺ channels (P_K >> P_Na). As K⁺ diffuses down its chemical concentration gradient, it leaves behind an excess of trapped impermeant intracellular anions, creating an inside-negative electrical potential that counteracts further K⁺ efflux at electrochemical equilibrium.',
                explanation: 'Option A is correct: In resting neuronal membranes, the permeability to potassium (P_K) via leak potassium channels is approximately 25 to 50 times greater than that to sodium (P_Na). Consequently, the resting membrane potential (V_m) calculated by the Goldman-Hodgkin-Katz (GHK) voltage equation settles close to the potassium reversal potential E_K (-90 mV). Option B is incorrect because sodium permeability is minimal at rest. Option C is incorrect because the Na⁺/K⁺ pump generates only ~5 mV of the potential directly. Option D is incorrect because chloride is distributed passively in response to the resting potential.',
                hints: [
                  'Recall the Goldman-Hodgkin-Katz (GHK) voltage equation and the relative permeabilities of K⁺ and Na⁺ in an unstimulated neuron.',
                  'Consider the role of non-gated potassium leak channels in establishing passive membrane conductance at rest.',
                  'Potassium ions diffuse down their chemical concentration gradient out of the cell, leaving uncompensated negative organic anions inside.',
                  'Because P_K is roughly 25 to 50 times higher than P_Na, the resting membrane potential settles close to E_K (-70 to -90 mV).'
                ],
                expectedKeywords: ['potassium', 'permeability', 'goldman', 'leak channels', 'electrochemical', 'resting potential', 'efflux']
              },
              {
                id: 'np_rmp_q2',
                type: 'mcq',
                format: 'Numerical',
                bloomLevel: 'Application',
                questionText: 'Using the Nernst equation E = (RT / zF) * ln([K⁺]_out / [K⁺]_in) at mammalian body temperature (37°C, where 2.303*RT/F ≈ 61.5 mV), calculate the potassium equilibrium potential (E_K) if [K⁺]_in = 140 mM and [K⁺]_out = 4.0 mM.',
                options: [
                  '-94.9 mV, calculated as 61.5 mV * log10(4.0 / 140)',
                  '+61.5 mV, assuming identical intracellular and extracellular ionic concentrations',
                  '-32.4 mV, resulting from omitting the logarithmic concentration ratio',
                  '+94.9 mV, resulting from inverting the ratio to [K⁺]_in / [K⁺]_out'
                ],
                correctIndex: 0,
                modelAnswer: 'E_K = 61.5 mV * log10(4 / 140) = 61.5 mV * log10(0.02857) = 61.5 mV * (-1.544) ≈ -94.9 mV.',
                explanation: 'Option A is correct: E_K = (61.5 mV / +1) * log10(4 / 140) = 61.5 * (-1.544) = -94.9 mV. Option D inverts the concentration quotient. Options B and C reflect calculation errors.',
                hints: [
                  'State the Nernst equation for a monovalent cation: E = 61.5 mV * log10([C]_out / [C]_in).',
                  'Substitute [K⁺]_out = 4.0 mM and [K⁺]_in = 140 mM into the ratio: 4.0 / 140 ≈ 0.02857.',
                  'Take the base-10 logarithm: log10(0.02857) ≈ -1.544.',
                  'Multiply by 61.5 mV to obtain E_K ≈ -94.9 mV.'
                ],
                expectedKeywords: ['nernst', '61.5', '-94.9 mv', 'logarithm', 'equilibrium potential']
              },
              {
                id: 'np_rmp_q3',
                type: 'mcq',
                format: 'Scenario',
                bloomLevel: 'Analysis',
                questionText: 'In a cellular neurophysics experiment, the extracellular potassium concentration surrounding a neuron is acutely elevated from 4.0 mM to 20.0 mM. What is the immediate physical consequence on the neuronal membrane potential?',
                options: [
                  'The resting membrane potential depolarizes (shifts toward 0 mV) because the reduced chemical concentration gradient decreases the driving force for outward potassium diffusion',
                  'The resting membrane potential strongly hyperpolarizes toward -120 mV because elevated external potassium forces rapid potassium influx through leak channels',
                  'The resting membrane potential remains exactly -70 mV because the lipid bilayer is an insulator that prevents any change in equilibrium potential',
                  'The membrane potential immediately locks at +60 mV due to irreversible spontaneous sodium channel inactivation'
                ],
                correctIndex: 0,
                modelAnswer: 'Elevating [K⁺]_out decreases the concentration gradient across the membrane (from 140/4 to 140/20), which shifts E_K from -95 mV to approximately -52 mV according to the Nernst equation. This depolarizes the resting membrane potential.',
                explanation: 'Option A is correct: Since resting membrane potential is dominated by potassium permeability, raising external K⁺ diminishes the chemical concentration gradient for K⁺ efflux. Consequently, E_K shifts positively (E_K = 61.5 * log10(20/140) ≈ -51.9 mV), depolarizing the resting neuron and increasing neuronal excitability. Option B is physically impossible because K⁺ still has a higher concentration inside than outside. Options C and D violate electrodiffusion physics.',
                hints: [
                  'Analyze how the Nernst potential E_K changes when [K⁺]_out increases from 4 mM to 20 mM.',
                  'With higher external potassium, the chemical driving force pushing K⁺ out of the cell is reduced.',
                  'Calculate the new E_K: 61.5 * log10(20/140) ≈ -52 mV, which is less negative than -95 mV.',
                  'Because V_m follows E_K closely at rest, the membrane depolarizes toward threshold.'
                ],
                expectedKeywords: ['depolarize', 'concentration gradient', 'potassium', 'efflux', 'excitability']
              },
              {
                id: 'np_rmp_q4',
                type: 'mcq',
                format: 'Diagram',
                bloomLevel: 'Analysis',
                questionText: 'Analyze the neurophysics action potential voltage-versus-time trajectory shown below. What molecular mechanism initiates the rapid all-or-none depolarizing upstroke (Phase 1) once the membrane potential crosses the threshold of approximately -55 mV?',
                options: [
                  'Positive feedback activation of voltage-gated Na⁺ channel activation gates (m-gates), causing rapid regenerative sodium influx that drives V_m toward E_Na (+60 mV)',
                  'Delayed activation of voltage-gated K⁺ channel n-gates causing sustained outward potassium efflux',
                  'Slow inactivation of sodium channel h-gates coupled with rapid chloride ion expulsion',
                  'Deactivation of the electrogenic Na⁺/K⁺-ATPase pump by membrane depolarization'
                ],
                correctIndex: 0,
                modelAnswer: 'Once membrane potential reaches threshold (~ -55 mV), voltage sensors on voltage-gated Na⁺ channels open activation m-gates. The inward Na⁺ current further depolarizes the membrane, opening additional Na⁺ channels in a regenerative Hodgkin cycle.',
                explanation: 'Option A is correct: Depolarization past threshold triggers the Hodgkin cycle: depolarization -> opening of voltage-gated Na⁺ channels -> inward Na⁺ current -> further depolarization. This positive feedback loop produces the rapid rising phase. Option B describes the repolarization phase. Option C describes the termination of the peak. Option D does not drive the action potential upstroke.',
                hints: [
                  'Identify the ion channel responsible for the rapid depolarization phase of the action potential.',
                  'Consider the regenerative positive feedback loop known as the Hodgkin cycle.',
                  'Voltage-gated sodium channels open rapidly when membrane potential crosses threshold (-55 mV).',
                  'Inward Na⁺ flow down both chemical and electrical gradients drives V_m rapidly toward E_Na (+60 mV).'
                ],
                expectedKeywords: ['hodgkin cycle', 'voltage-gated', 'sodium', 'depolarization', 'activation gates'],
                diagramSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 320" width="100%" height="220" style="background:#0f172a;border-radius:8px;padding:8px;">
  <rect width="600" height="320" fill="#0f172a"/>
  <!-- Grid -->
  <line x1="80" y1="40" x2="560" y2="40" stroke="#334155" stroke-dasharray="3,3"/>
  <line x1="80" y1="100" x2="560" y2="100" stroke="#334155" stroke-dasharray="3,3"/>
  <line x1="80" y1="160" x2="560" y2="160" stroke="#334155" stroke-dasharray="3,3"/>
  <line x1="80" y1="220" x2="560" y2="220" stroke="#334155" stroke-dasharray="3,3"/>
  <line x1="80" y1="280" x2="560" y2="280" stroke="#334155" stroke-dasharray="3,3"/>
  <!-- Axes -->
  <line x1="80" y1="30" x2="80" y2="290" stroke="#94a3b8" stroke-width="2"/>
  <line x1="80" y1="220" x2="560" y2="220" stroke="#64748b" stroke-width="1.5"/>
  <!-- Axis Labels -->
  <text x="25" y="45" fill="#f87171" font-size="11" font-family="sans-serif">+40 mV (Peak)</text>
  <text x="35" y="105" fill="#94a3b8" font-size="11" font-family="sans-serif">0 mV</text>
  <text x="15" y="165" fill="#fbbf24" font-size="11" font-family="sans-serif">-55 mV (Threshold)</text>
  <text x="15" y="225" fill="#38bdf8" font-size="11" font-family="sans-serif">-70 mV (Resting)</text>
  <text x="15" y="285" fill="#818cf8" font-size="11" font-family="sans-serif">-80 mV (AHP)</text>
  <text x="280" y="310" fill="#94a3b8" font-size="12" font-family="sans-serif">Time (milliseconds)</text>
  <!-- Action Potential Waveform -->
  <path d="M 80 220 L 160 220 Q 180 220 200 160 L 240 40 Q 255 35 270 120 L 320 280 Q 360 285 400 220 L 550 220" fill="none" stroke="#38bdf8" stroke-width="3.5"/>
  <!-- Annotations -->
  <circle cx="200" cy="160" r="5" fill="#fbbf24"/>
  <text x="210" y="155" fill="#fbbf24" font-size="11" font-family="sans-serif">Threshold</text>
  <circle cx="240" cy="40" r="5" fill="#f87171"/>
  <text x="250" y="35" fill="#f87171" font-size="11" font-family="sans-serif">Na⁺ Influx Peak</text>
  <circle cx="320" cy="280" r="5" fill="#818cf8"/>
  <text x="330" y="295" fill="#818cf8" font-size="11" font-family="sans-serif">Hyperpolarization (K⁺ Efflux)</text>
  <text x="220" y="18" fill="#e2e8f0" font-size="13" font-weight="bold" font-family="sans-serif">Neuronal Action Potential Dynamics</text>
</svg>`
              }
            ]
          },
          'hodgkin_huxley_dynamics': {
            name: 'Hodgkin-Huxley Model & Action Potential Dynamics',
            questions: [
              {
                id: 'np_hh_q1',
                type: 'mcq',
                format: 'Theory',
                bloomLevel: 'Understanding',
                questionText: 'In the mathematical Hodgkin-Huxley model of axonal membrane biophysics, how is the total transmembrane ionic current I_ion formulated in terms of conductance and driving force?',
                options: [
                  'I_ion = g_Na * m³ * h * (V_m - E_Na) + g_K * n⁴ * (V_m - E_K) + g_L * (V_m - E_L)',
                  'I_ion = g_Na * (V_m - E_Na) + g_K * (V_m - E_K) without voltage-dependent gating variables',
                  'I_ion = C_m * (dV_m / dt) with zero conductance contributions from potassium or sodium ions',
                  'I_ion = g_L * exp(V_m / E_L) representing purely exponential leak transport'
                ],
                correctIndex: 0,
                modelAnswer: 'The Hodgkin-Huxley equation models ionic current as the sum of sodium, potassium, and leak currents: I_ion = g_Na * m³h * (V - E_Na) + g_K * n⁴ * (V - E_K) + g_L * (V - E_L), where m is sodium activation, h is sodium inactivation, and n is potassium activation.',
                explanation: 'Option A is correct: Hodgkin and Huxley modeled sodium conductance with three activation particles (m³) and one inactivation particle (h), and delayed-rectifier potassium conductance with four activation particles (n⁴). Each component is multiplied by its electrochemical driving force (V_m - E_ion). Option B omits gating variables. Option C is the capacitive displacement current, not ionic current. Option D is fictitious.',
                hints: [
                  'Recall the four gating variables in the classic Hodgkin-Huxley squid giant axon formulation: m, h, and n.',
                  'Sodium conductance is proportional to m³h; potassium conductance is proportional to n⁴.',
                  'Each current component obeys Ohm\'s law: I = g * (V_m - E_rev).',
                  'Sum the sodium, potassium, and leak terms to get total ionic current.'
                ],
                expectedKeywords: ['hodgkin huxley', 'm3h', 'n4', 'driving force', 'conductance', 'activation', 'inactivation']
              },
              {
                id: 'np_hh_q2',
                type: 'mcq',
                format: 'Theory',
                bloomLevel: 'Analysis',
                questionText: 'What physiological mechanism explains the absolute refractory period in neuronal action potential generation?',
                options: [
                  'The voltage-gated Na⁺ channel inactivation gates (h-gates) remain closed and cannot be reopened until the membrane repolarizes to resting potential',
                  'The delayed rectifier potassium channels are completely closed, preventing repolarization',
                  'The intracellular ATP concentration drops to zero, temporarily disabling all membrane transport',
                  'The cell membrane becomes physically damaged by electrical breakdown of the lipid bilayer'
                ],
                correctIndex: 0,
                modelAnswer: 'During the absolute refractory period, voltage-gated sodium channels are in an inactivated state (h-gates closed). No stimulus, regardless of intensity, can recruit enough sodium channels to generate a new action potential until the membrane repolarizes and h-gates de-inactivate.',
                explanation: 'Option A is correct: Following the action potential peak, sodium channel inactivation h-gates close rapidly and remain locked shut until negative membrane potential is restored during repolarization. Therefore, Na⁺ conductance cannot be activated. Option B describes relative refractory effects. Options C and D are false.',
                hints: [
                  'Differentiate between activation (m-gate) and inactivation (h-gate) of voltage-gated sodium channels.',
                  'Consider why a second action potential cannot fire immediately after the peak regardless of stimulus strength.',
                  'Sodium channels enter a non-conducting inactivated conformation (h-gate shut) at depolarized potentials.',
                  'Recovery from inactivation requires repolarization to approximately -60 mV to reset the h-gates.'
                ],
                expectedKeywords: ['absolute refractory', 'inactivation', 'h-gate', 'sodium channel', 'repolarization']
              }
            ]
          },
          'cable_theory': {
            name: 'Axonal Cable Theory & Saltatory Conduction',
            questions: [
              {
                id: 'np_cable_q1',
                type: 'mcq',
                format: 'Theory',
                bloomLevel: 'Understanding',
                questionText: 'In axonal cable theory, how does the space constant (length constant lambda = sqrt(r_m / r_i)) govern electrotonic passive signal decay along a cylindrical neuronal dendrite or unmyelinated axon?',
                options: [
                  'It defines the distance along the cable at which a passive voltage deflection decays to 1/e (approximately 37%) of its initial value at the site of current injection',
                  'It measures the time required for the membrane capacitance to charge to 63% of steady-state voltage',
                  'It determines the maximum firing frequency of the neuron in action potentials per second',
                  'It represents the physical diameter of the axon divided by the myelin sheath thickness'
                ],
                correctIndex: 0,
                modelAnswer: 'The space constant lambda = sqrt(r_m / r_i) represents the distance over which a steady-state passive electrotonic voltage perturbation decays to 1/e (~36.8%) of its maximum value: V(x) = V_0 * exp(-x / lambda).',
                explanation: 'Option A is correct: From the 1D cable equation d²V/dx² = V / lambda², the steady-state solution for an infinite cylinder is V(x) = V_0 * e^(-x/lambda). Thus at x = lambda, V = V_0 / e ≈ 0.368 * V_0. Option B defines the membrane time constant tau = r_m * c_m. Options C and D are unrelated concepts.',
                hints: [
                  'Recall the 1D steady-state cable equation d²V/dx² = V / lambda².',
                  'Lambda is defined as sqrt(r_m / r_i), where r_m is membrane resistance and r_i is internal axial resistance.',
                  'Exponential decay follows V(x) = V_0 * exp(-x / lambda).',
                  'When x = lambda, exp(-1) = 1/e ≈ 0.368, meaning voltage decays by ~63% to 37% of initial value.'
                ],
                expectedKeywords: ['space constant', 'length constant', 'lambda', '1/e', 'decay', 'cable theory']
              },
              {
                id: 'np_cable_q2',
                type: 'mcq',
                format: 'Theory',
                bloomLevel: 'Analysis',
                questionText: 'Why does myelination of an axon drastically increase the action potential conduction velocity while decreasing metabolic energy expenditure?',
                options: [
                  'Myelin wraps the axon in multiple compact lipid membranes, substantially increasing membrane resistance (r_m) and decreasing membrane capacitance (c_m), enabling rapid electrotonic current spread between nodes of Ranvier (saltatory conduction)',
                  'Myelin replaces the lipid bilayer with solid protein filaments that conduct electrons directly like a copper wire',
                  'Myelin generates extra ATP along the internodes to power continuous opening of sodium channels',
                  'Myelin decreases the space constant lambda to zero so that action potentials travel without electrical fields'
                ],
                correctIndex: 0,
                modelAnswer: 'Myelination increases the effective membrane thickness, drastically decreasing capacitance (C = epsilon * A / d) and increasing membrane resistance. This allows current to flow passively with minimal leak along the internode to depolarize the next node of Ranvier, producing saltatory conduction.',
                explanation: 'Option A is correct: By increasing the distance d between intracellular and extracellular conducting fluids, capacitance decreases inversely (C = epsilon*A/d), while insulation increases r_m. As a result, time constant tau_m decreases at the internode and lambda increases, allowing rapid saltatory propagation. Action potentials only regenerate at nodes of Ranvier, saving energy by reducing the number of Na⁺/K⁺ ions to be pumped back.',
                hints: [
                  'Consider how increasing membrane thickness affects capacitance C = epsilon * A / d.',
                  'Lower capacitance means less charge is needed to change the transmembrane voltage.',
                  'High membrane resistance prevents current from leaking out across the internodal membrane.',
                  'Action potentials jump from one node of Ranvier to the next via saltatory conduction.'
                ],
                expectedKeywords: ['myelination', 'saltatory conduction', 'capacitance', 'nodes of ranvier', 'membrane resistance']
              }
            ]
          }
        }
      }
    }
  },

  vlsi_design: {
    id: 'vlsi_design',
    name: 'VLSI Design',
    department: 'Electronics & VLSI',
    topics: {
      'cmos_inverter': {
        name: 'CMOS Inverter',
        concepts: {
          'cmos_switching_threshold_power': {
            name: 'CMOS Inverter Switching Threshold, Sizing & Dynamic Power',
            questions: [
              {
                id: 'vlsi_cmos_q1',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Analysis',
                questionText: 'In a static complementary CMOS inverter, why is the PMOS pull-up transistor typically sized 2 to 2.5 times wider ((W/L)_p > (W/L)_n) than the NMOS pull-down transistor to achieve a symmetric switching threshold V_M ≈ V_DD / 2?',
                options: [
                  'Hole mobility mu_p in PMOS is roughly 2 to 2.5 times lower than electron mobility mu_n in NMOS, so widening PMOS equalizes pull-up and pull-down transconductance k_p = k_n',
                  'PMOS devices exhibit zero gate-oxide capacitance, so increasing PMOS width eliminates total switching load capacitance',
                  'Making PMOS wider lowers the threshold voltage magnitude |V_tp| to zero volts during static high output states',
                  'Wider PMOS channels inject majority electrons directly into the n-well to eliminate propagation delay asymmetry'
                ],
                correctIndex: 0,
                modelAnswer: 'For a symmetric CMOS inverter (V_M = V_DD / 2 when |V_tp| = V_tn), pull-up and pull-down strength factor beta_p = mu_p * C_ox * (W/L)_p must equal beta_n = mu_n * C_ox * (W/L)_n. Because hole mobility mu_p is 2–2.5x lower than electron mobility mu_n in silicon, (W/L)_p must be scaled up by mu_n / mu_p.',
                explanation: 'Option A is correct: Symmetric voltage transfer characteristics (V_M = V_DD/2) and equal rise/fall propagation delays (t_pLH = t_pHL) require equal pull-up and pull-down drive current, i.e., mu_p * (W/L)_p = mu_n * (W/L)_n. Option B is false because widening PMOS increases C_g. Options C and D describe physically incorrect transistor behavior.',
                hints: [
                  'Compare carrier mobility for electrons (NMOS) versus holes (PMOS) in crystalline silicon.',
                  'Write the drain current strength factor k = mu * C_ox * (W/L) for both pull-up and pull-down networks.',
                  'To equalize V_M to V_DD / 2, the ratio r = sqrt(k_p / k_n) must equal 1 when |V_tp| = V_tn.',
                  'Compensate lower hole mobility mu_p by increasing the PMOS width-to-length ratio (W/L)_p proportionally.'
                ],
                expectedKeywords: ['cmos inverter', 'hole mobility', 'electron mobility', 'switching threshold', 'sizing', 'transconductance']
              },
              {
                id: 'vlsi_cmos_num_2',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                questionText: 'For a CMOS inverter driving a load capacitance C_L = 200 fF at V_DD = 1.0 V, clock frequency f = 1 GHz, and switching activity factor alpha = 0.5, compute the dynamic switching power P_dyn.',
                numericalDetails: {
                  formula: 'P_dyn = alpha * C_L * V_DD^2 * f = 0.5 * 200e-15 * (1.0)^2 * 1e9 = 100e-6 W = 100 uW',
                  givenParameters: { 'alpha': '0.5', 'C_L': '200 fF', 'V_DD': '1.0 V', 'f': '1 GHz' },
                  stepByStep: '1. Convert C_L = 200 fF = 2e-13 F and f = 1 GHz = 1e9 Hz. 2. Compute V_DD^2 = 1.0 V^2. 3. Multiply alpha * C_L * V_DD^2 * f = 0.5 * 2e-13 * 1 * 1e9 = 1e-4 W = 100 uW.',
                  unit: 'uW',
                  calculatedValue: 100
                },
                options: [
                  '100 uW',
                  '200 uW',
                  '400 uW',
                  '50 uW'
                ],
                correctIndex: 0,
                modelAnswer: 'Using P_dyn = alpha * C_L * V_DD^2 * f = 0.5 * 200e-15 * 1.0^2 * 1e9 = 100e-6 W = 100 uW.',
                explanation: 'Option A is correct: Dynamic switching power is P_dyn = alpha * C_L * V_DD^2 * f = 0.5 * 200 fF * 1.0 V^2 * 1 GHz = 100 uW. Option B omits the activity factor alpha = 0.5. Options C and D mis-scale frequency or capacitance.',
                hints: [
                  'Apply the CMOS dynamic switching power equation P_dyn = alpha * C_L * V_DD^2 * f.',
                  'Convert 200 femtofarads (fF) to 200e-15 F and 1 GHz to 1e9 Hz.',
                  'Compute C_L * V_DD^2 * f first to get the unscaled switching power.',
                  'Multiply that product by the activity factor alpha = 0.5 and express the final result in microwatts.'
                ],
                expectedKeywords: ['dynamic power', 'cmos', 'capacitance', 'switching activity', '100 uw']
              },
              {
                id: 'vlsi_cmos_q3',
                type: 'mcq',
                format: 'Design',
                difficulty: 'Advanced',
                bloomLevel: 'Evaluation',
                questionText: 'What physical layout safeguard prevents CMOS latch-up caused by parasitic vertical PNP and lateral NPN bipolar transistors forming a silicon-controlled rectifier (SCR) between V_DD and GND?',
                options: [
                  'Placing closely spaced well taps (n+ in n-well tied to V_DD) and substrate contacts (p+ in p-substrate tied to GND) plus guard rings to keep base-emitter junctions below 0.7 V',
                  'Removing all metal interconnect layers above polysilicon gates so parasitic capacitance becomes negative',
                  'Routing clock nets exclusively over un-contacted floating n-wells to maximize substrate resistance',
                  'Connecting the NMOS p-substrate directly to V_DD and the PMOS n-well to GND'
                ],
                correctIndex: 0,
                modelAnswer: 'Latch-up triggers when substrate/well resistance R_sub or R_well develops a >0.7 V drop that forward-biases the parasitic BJT emitter-base junction, engaging positive feedback (beta_n * beta_p >= 1). Placing frequent well/substrate taps and guard rings shunts parasitic current to supply rails and lowers R_well/R_sub.',
                explanation: 'Option A is correct: Frequent heavily doped well/substrate ties and guard rings reduce parasitic well/substrate series resistances (R_well, R_sub), preventing voltage drops large enough (~0.7 V) to turn on the parasitic thyristor. Option D forward-biases the well-substrate PN junction immediately. Options B and C worsen reliability.',
                hints: [
                  'Identify the two parasitic BJTs in bulk CMOS: vertical PNP (p+/n-well/p-sub) and lateral NPN (n+/p-sub/n-well).',
                  'Latch-up requires parasitic loop gain beta_PNP * beta_NPN >= 1 and IR voltage drop >= 0.7 V across R_well or R_sub.',
                  'To stop R_well * I or R_sub * I from reaching 0.7 V, minimize the parasitic substrate/well resistance.',
                  'Use low-resistance substrate/well contacts (taps) and minority-carrier guard rings connected to GND and V_DD.'
                ],
                expectedKeywords: ['latch-up', 'scr', 'parasitic bjt', 'guard ring', 'well tap', 'substrate resistance']
              }
            ]
          }
        }
      }
    }
  },

  fpga_architecture: {
    id: 'fpga_architecture',
    name: 'FPGA Architecture',
    department: 'Digital & Reconfigurable Systems',
    topics: {
      'lut_architecture': {
        name: 'LUT Architecture',
        concepts: {
          'lut_sram_mapping_clb': {
            name: 'Lookup Table Truth-Table Mapping, CLB Slices & Timing Closure',
            questions: [
              {
                id: 'fpga_lut_num_1',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                questionText: 'How many SRAM configuration memory bits does a single k-input FPGA lookup table (LUT6, k = 6) require to implement an arbitrary single-output Boolean truth table?',
                numericalDetails: {
                  formula: 'SRAM Configuration Bits per k-input LUT = 2^k = 2^6 = 64 bits',
                  givenParameters: { 'k (LUT inputs)': '6 inputs', 'outputs per single LUT6': '1 output bit' },
                  stepByStep: '1. A k-input combinational logic function has 2^k possible input combinations. 2. Each combination maps to 1 stored output bit in SRAM cells routed through a 2^k:1 multiplexer. 3. For k = 6, 2^6 = 64 SRAM configuration bits.',
                  unit: 'bits',
                  calculatedValue: 64
                },
                options: [
                  '64 SRAM configuration bits',
                  '12 SRAM configuration bits',
                  '32 SRAM configuration bits',
                  '128 SRAM configuration bits'
                ],
                correctIndex: 0,
                modelAnswer: 'A k-input combinational FPGA lookup table (LUT) implements any arbitrary Boolean function of k variables by storing its complete 2^k-row truth table in SRAM cells fed into a 2^k-to-1 multiplexer. For a 6-input LUT (LUT6), 2^6 = 64 SRAM bits are required.',
                explanation: 'Option A is correct: Storing the full truth table for k = 6 independent Boolean inputs requires 2^6 = 64 SRAM bits. Option B multiplies 6*2. Option C corresponds to 2^5 = 32 (LUT5). Option D corresponds to 2^7 = 128.',
                hints: [
                  'Consider how many rows appear in a complete Boolean truth table with k input variables.',
                  'An FPGA k-LUT stores one output bit per truth-table row and selects it via a multiplexer tree controlled by the k inputs.',
                  'Evaluate 2^k for a standard 6-input LUT (k = 6).',
                  '2^6 equals 64 SRAM configuration bits.'
                ],
                expectedKeywords: ['lut6', '64 bits', 'truth table', 'sram', 'multiplexer', 'boolean function']
              },
              {
                id: 'fpga_lut_q2',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Analysis',
                questionText: 'Within an FPGA Configurable Logic Block (CLB), what functional difference distinguishes a LUT operating in Distributed RAM / SRL mode from a standard combinational LUT?',
                options: [
                  'Its internal configuration SRAM cells become dynamically writable synchronous memory (or shift-register stages) via dedicated write-enable/clock routing, rather than remaining read-only combinational truth tables',
                  'It permanently converts programmable interconnect switches into hard-wired ASIC metal traces after power-up',
                  'It bypasses all flip-flops and clocks to operate purely as an unclocked analog comparator',
                  'It replaces external DDR SDRAM controllers without consuming any logic slice routing resources'
                ],
                correctIndex: 0,
                modelAnswer: 'In SLICEM/memory-capable FPGA LUTs (e.g., distributed RAM or SRL32), additional write-address decoder and synchronous write-clock circuitry allow user RTL to dynamically write into the LUT SRAM array during operation, implementing shallow high-bandwidth FIFOs or delay lines without allocating dedicated BRAM blocks.',
                explanation: 'Option A is correct: Memory-capable LUTs expose write-enable and synchronous clock signals to update the LUT truth-table SRAM array at runtime as small distributed RAM or shift registers. Option B is false (FPGAs remain reprogrammable). Options C and D are technically inaccurate.',
                hints: [
                  'Contrast read-only configuration SRAM access during normal logic mode against SLICEM write ports.',
                  'Think about where small, low-latency scratchpad arrays or 16/32-bit shift registers live in an FPGA slice.',
                  'A LUT truth table is physically made of SRAM cells; exposing write strobe and address allows runtime writes.',
                  'This allows synchronous writes into distributed LUTRAM while combinational reads remain asynchronous.'
                ],
                expectedKeywords: ['distributed ram', 'clb', 'sram', 'slicem', 'synchronous write', 'shift register']
              },
              {
                id: 'fpga_lut_q3',
                type: 'mcq',
                format: 'Analysis',
                difficulty: 'Advanced',
                bloomLevel: 'Evaluation',
                questionText: 'During FPGA static timing closure, a registered path between two CLB flip-flops shows negative setup slack caused by a chain of six cascaded 6-LUTs and long programmable routing delays. Which RTL architectural optimization directly increases f_max without altering overall functional behavior?',
                options: [
                  'Pipelining the combinational LUT chain by inserting intermediate CLB registers (flip-flops) to halve logic levels per clock period, while retiming register boundaries',
                  'Converting synchronous flip-flops into transparent combinational latches driven by unbuffered clock gating',
                  'Increasing the target FPGA core clock frequency in the XDC/SDC constraint file without modifying RTL',
                  'Disabling place-and-route timing analysis so negative slack warnings are hidden from reports'
                ],
                correctIndex: 0,
                modelAnswer: 'Setup timing constraint requires T_clk >= t_clk_to_q + t_comb + t_route + t_setup - T_skew. Inserting pipeline registers cuts t_comb + t_route (number of cascaded LUT levels + routing hops) between adjacent flip-flops, increasing the maximum sustainable clock frequency f_max at the cost of extra latency cycles.',
                explanation: 'Option A is correct: Because every CLB LUT already pairs with dedicated flip-flops in the same slice, pipelining breaks the 6-LUT critical path into shorter register-to-register segments, dramatically reducing combinational/routing delay per cycle. Options C and D only mask timing violations; Option B creates clock-skew hazards.',
                hints: [
                  'Write the setup time inequality: T_clk >= t_co + t_logic + t_route + t_setup.',
                  'Recall that excessive cascaded LUTs increase both t_logic (LUT delay) and inter-CLB programmable routing delay t_route.',
                  'Check what hardware resources sit immediately at the output of every FPGA LUT inside a CLB slice.',
                  'Insert pipeline flip-flops to split the deep combinational path across multiple clock cycles.'
                ],
                expectedKeywords: ['setup slack', 'pipelining', 'f_max', 'lut', 'routing delay', 'retiming']
              }
            ]
          }
        }
      }
    }
  },

  electronics_devices: {
    id: 'electronics_devices',
    name: 'Electronics Engineering',
    department: 'Electronics & Semiconductor Devices',
    topics: {
      'mosfet_operating_regions': {
        name: 'MOSFET Operating Regions',
        concepts: {
          'mosfet_bias_saturation': {
            name: 'MOSFET Cutoff, Triode & Saturation Regions and Drain Current Equations',
            questions: [
              {
                id: 'elec_mosfet_num_1',
                type: 'mcq',
                format: 'Numerical',
                difficulty: 'Intermediate',
                bloomLevel: 'Application',
                questionText: 'An enhancement-mode n-channel MOSFET has threshold voltage V_th = 1.0 V, process transconductance parameter k_n = mu_n*C_ox*(W/L) = 2.0 mA/V^2, lambda = 0 V^-1, V_GS = 3.0 V, and V_DS = 4.0 V. Determine its operating region and drain current I_D.',
                numericalDetails: {
                  formula: 'Check V_GS > V_th (3V > 1V) and V_DS >= V_GS - V_th (4V >= 2V -> Saturation); I_D = 0.5 * k_n\'*(W/L) * (V_GS - V_th)^2 = 0.5 * 2 mA/V^2 * (3 - 1)^2 = 4.0 mA',
                  givenParameters: { 'V_th': '1.0 V', 'V_GS': '3.0 V', 'V_DS': '4.0 V', 'k_n = mu_n*C_ox*(W/L)': '2.0 mA/V^2', 'lambda': '0 V^-1' },
                  stepByStep: '1. Overdrive voltage V_ov = V_GS - V_th = 3.0 - 1.0 = 2.0 V. 2. Since V_DS = 4.0 V >= V_ov (2.0 V), the nMOSFET is in Saturation (pinch-off). 3. Drain current I_D = 0.5 * 2.0 mA/V^2 * (2.0 V)^2 = 1.0 * 4 = 4.0 mA.',
                  unit: 'mA',
                  calculatedValue: 4
                },
                options: [
                  'Saturation region with I_D = 4.0 mA',
                  'Triode (linear) region with I_D = 4.0 mA',
                  'Saturation region with I_D = 8.0 mA',
                  'Cutoff region with I_D = 0 mA'
                ],
                correctIndex: 0,
                modelAnswer: 'Since V_GS = 3.0 V > V_th = 1.0 V, the overdrive voltage is V_ov = 2.0 V. Because V_DS = 4.0 V >= V_ov = 2.0 V, the nMOSFET operates in saturation (channel pinched off near the drain), yielding I_D = 0.5 * 2.0 mA/V^2 * (2.0)^2 = 4.0 mA.',
                explanation: 'Option A is correct: Both saturation conditions V_GS > V_th and V_DS >= V_GS - V_th (4.0 V >= 2.0 V) hold, so quadratic saturation law gives I_D = 4.0 mA. Option B misidentifies the region (triode requires V_DS < 2.0 V). Option C omits the factor of 1/2. Option D incorrectly assumes cutoff.',
                hints: [
                  'First calculate the overdrive voltage V_ov = V_GS - V_th.',
                  'Compare V_DS against V_ov: if V_DS < V_ov it is in triode; if V_DS >= V_ov it is in saturation.',
                  'Because V_DS = 4.0 V >= 2.0 V, select the saturation current formula I_D = (1/2) * k_n * (V_GS - V_th)^2.',
                  'Substitute k_n = 2.0 mA/V^2 and V_ov = 2.0 V into the square-law equation.'
                ],
                expectedKeywords: ['mosfet', 'saturation', 'overdrive voltage', 'pinch-off', 'drain current', '4.0 ma']
              },
              {
                id: 'elec_mosfet_q2',
                type: 'mcq',
                format: 'Theory',
                difficulty: 'Intermediate',
                bloomLevel: 'Analysis',
                questionText: 'What physical phenomenon inside a MOSFET channel causes finite output resistance r_o = 1 / (lambda * I_D) when V_DS increases beyond V_GS - V_th in the saturation region?',
                options: [
                  'Channel-length modulation: increasing V_DS expands the drain depletion region toward the source, shortening the effective conducting channel length L_eff and slightly raising I_D',
                  'Complete gate-oxide dielectric breakdown converting the insulating SiO2 barrier into an ohmic short circuit',
                  'Reversal of channel majority carriers from electrons to protons inside the p-type substrate',
                  'Zero carrier drift velocity causing drain current I_D to drop exponentially to zero as V_DS rises'
                ],
                correctIndex: 0,
                modelAnswer: 'Beyond V_DS = V_ov, the pinch-off point moves incrementally away from the drain toward the source by delta_L as V_DS increases. Since I_D is inversely proportional to effective channel length (L - delta_L), drain current rises linearly with V_DS as (1 + lambda*V_DS), producing finite small-signal output resistance r_o = (lambda * I_D)^-1.',
                explanation: 'Option A is correct: Channel-length modulation shortens L_eff as drain-to-body reverse bias widens the drain depletion region, introducing the (1 + lambda * V_DS) factor and finite output resistance r_o = V_A / I_D. Options B, C, and D do not explain Early-effect / channel-length modulation.',
                hints: [
                  'Consider what happens to the pinch-off point near the drain terminal when V_DS keeps increasing past V_DSAT = V_GS - V_th.',
                  'Remember that saturation current I_D varies inversely with the effective channel length L_eff.',
                  'A wider drain depletion region reduces L_eff = L - delta_L, making I_D gently slope upward with V_DS.',
                  'This Early-like effect introduces channel-length modulation parameter lambda and finite r_o = 1 / (lambda * I_D).'
                ],
                expectedKeywords: ['channel-length modulation', 'output resistance', 'lambda', 'pinch-off', 'depletion region', 'mosfet']
              },
              {
                id: 'elec_mosfet_q3',
                type: 'mcq',
                format: 'Design',
                difficulty: 'Advanced',
                bloomLevel: 'Analysis',
                questionText: 'In an n-channel MOSFET whose source terminal rises to a positive potential V_SB > 0 relative to the grounded p-substrate, how does the Body Effect alter threshold voltage V_th and drain current?',
                options: [
                  'The depletion region beneath the channel widens, increasing the threshold voltage V_th = V_th0 + gamma*(sqrt(2*phi_F + V_SB) - sqrt(2*phi_F)) and reducing drain current I_D for a fixed V_G',
                  'Threshold voltage V_th drops linearly to zero volts, driving the transistor deeper into triode conduction',
                  'Substrate-to-source reverse bias eliminates oxide capacitance C_ox completely from small-signal transconductance',
                  'Threshold voltage becomes independent of doping density and source-body bias V_SB'
                ],
                correctIndex: 0,
                modelAnswer: 'Positive source-to-body voltage V_SB reverse-biases the source-substrate PN junction, widening the bulk depletion region and exposing more negatively ionized acceptor charge Q_dep. A larger gate voltage is then needed to invert the channel, raising V_th and lowering (V_GS - V_th) and I_D.',
                explanation: 'Option A is correct: Reverse body bias V_SB > 0 widens the depletion region, increasing the bulk charge term in V_th via body-effect coefficient gamma, which increases V_th and reduces overdrive voltage V_GS - V_th. Options B, C, and D contradict MOS electrostatics.',
                hints: [
                  'Treat the p-type body/substrate as a secondary back-gate terminal reverse-biased when V_SB > 0.',
                  'Reverse bias widens the depletion region beneath the inversion layer, exposing more fixed acceptor ions.',
                  'More immobile depletion charge requires greater positive gate voltage to attract inversion electrons.',
                  'Therefore V_th increases according to V_th0 + gamma*(sqrt(2*phi_F + V_SB) - sqrt(2*phi_F)), reducing I_D.'
                ],
                expectedKeywords: ['body effect', 'threshold voltage', 'depletion region', 'source-body bias', 'gamma', 'drain current']
              }
            ]
          }
        }
      }
    }
  },
};

/**
 * Normalizes input strings for robust keyword matching
 */
export function normalizeString(str) {
  return String(str || '').toLowerCase().trim().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ');
}

export function generateQuestionFingerprints(pkg = {}) {
  const normSubj = normalizeString(pkg.subject || '');
  const normTop = normalizeString(pkg.topic || '');
  const normConcept = normalizeString(pkg.concept || '');
  const fullQ = normalizeString(pkg.questionText || '');
  const normQ = fullQ.length > 80 ? `${fullQ.slice(0, 50)}_${fullQ.slice(-30)}` : fullQ;

  const semanticFingerprint = `${normSubj}::${normTop}::${normConcept}::${normQ}`;
  const structuralFingerprint = `${pkg.format || 'Theory'}::${pkg.type || 'mcq'}::${(pkg.options || []).length}::${pkg.numericalDetails ? 'num' : 'non-num'}`;

  return {
    semanticFingerprint,
    structuralFingerprint
  };
}

/**
 * 2. ACADEMIC CONTEXT RESOLVER
 * Resolves registered subject, scheduled topic, specific concept, and learning objectives.
 * Returns recoverable error when schedule context is missing or ambiguous.
 */
export function SynthesizeConceptFacetQuestion({
  subjectName,
  topic,
  concept,
  facetIndex = 0,
  plannedFormat = null,
  context = {},
  seenFingerprints = new Set()
}) {
  const cleanSubj = String(subjectName || '').trim();
  const cleanTop = String(topic || '').trim();
  const cleanC = String(concept || cleanTop).replace(/\([^)]*\)/g, '').trim();

  // Never emit canned boilerplate ("In the study of X...", "scaling an input baseline...", "closed-loop stability schematic").
  // Instead, search verified ACADEMIC_REGISTRY subtopics/concepts matching this subject/topic before reporting exhaustion.
  const normS = normalizeString(cleanSubj);
  const normT = normalizeString(cleanTop);
  const regSubj = Object.values(ACADEMIC_REGISTRY).find(s => {
    const sn = normalizeString(s.name);
    return sn === normS || (normS.length >= 4 && (sn.includes(normS) || normS.includes(sn)));
  });

  if (regSubj) {
    const candidates = [];
    for (const topObj of Object.values(regSubj.topics || {})) {
      const tn = normalizeString(topObj.name);
      const isTopicMatch = !normT || normT === normS || normS.includes(normT) || tn.includes(normT) || normT.includes(tn);
      for (const cObj of Object.values(topObj.concepts || {})) {
        for (const q of (cObj.questions || [])) {
          candidates.push({ topName: topObj.name, conceptName: cObj.name, q, priority: isTopicMatch ? 1 : 0 });
        }
      }
    }
    candidates.sort((a, b) => b.priority - a.priority);

    const unseen = candidates.filter(({ topName, conceptName, q }) => {
      const fp = `reg_${q.id}`;
      return !seenFingerprints.has(fp) && !seenFingerprints.has(`${cleanSubj}::${topName}::${conceptName}::${q.id}`);
    });

    if (unseen.length > 0) {
      const pick = unseen[Math.abs(facetIndex) % unseen.length];
      return {
        ...pick.q,
        subject: regSubj.name,
        topic: pick.topName,
        concept: pick.conceptName,
        verifiedReference: pick.q,
        semanticFingerprint: `reg_${pick.q.id}`,
        structuralFingerprint: `${pick.q.format || 'Theory'}_${pick.q.bloomLevel || 'Understanding'}`,
        isSynthesizedFacet: false
      };
    }
  }

  return {
    id: `q_exhausted_${Date.now()}`,
    valid: false,
    error: 'INSUFFICIENT_QUESTION_DIVERSITY',
    message: `No additional unique validated concepts available for "${cleanSubj || 'Subject'} -> ${cleanTop || 'Topic'}" without repeating questions or using generic templates.`,
    questionText: '',
    verifiedReference: null
  };
}

export function resolveAcademicContext(inputContext = {}) {
  const {
    subjectId,
    subjectName,
    subject,
    topic,
    scheduledTopic,
    concept,
    selectedConcept,
    questionType = 'mixed',
    difficulty = 'Intermediate',
    academicLevel = 'Undergraduate',
    learningObjective = '',
    referenceMaterial = ''
  } = inputContext;

  const BANNED_PLACEHOLDERS = /^(academic discipline|syllabus topic|assigned concept|universal domain|curriculum topic|core concept|core theoretical principles|general academic curriculum|foundational mechanism|direct formulation|operational performance|registered academic discipline|sample topic|default topic|unassigned|all key concepts|placeholder|general topic|assigned topic|custom topic)$/i;

  let resolvedSubjectName = (subjectName || subject || '').trim();
  let resolvedTopicName = (scheduledTopic || topic || '').trim();
  let resolvedConceptName = (selectedConcept || concept || '').trim();

  if (BANNED_PLACEHOLDERS.test(resolvedSubjectName)) resolvedSubjectName = '';
  if (BANNED_PLACEHOLDERS.test(resolvedTopicName)) resolvedTopicName = '';
  if (BANNED_PLACEHOLDERS.test(resolvedConceptName)) resolvedConceptName = '';

  // If topic was set identically to subject, treat it as topic unassigned
  if (resolvedTopicName && resolvedSubjectName && normalizeString(resolvedTopicName) === normalizeString(resolvedSubjectName)) {
    resolvedTopicName = '';
  }

  // Safety check for missing / ambiguous schedule context
  if (!resolvedTopicName && !resolvedSubjectName) {
    const knownSubject = subjectId && Object.entries(ACADEMIC_REGISTRY).some(([k, s]) => k === subjectId || s.id === subjectId);
    if (!knownSubject) {
      return {
        valid: false,
        error: 'MISSING_SCHEDULE_CONTEXT',
        message: 'Ambiguous or unassigned schedule context. Staff assignment or syllabus section required.',
        subjectId: subjectId || 'unknown',
        subjectName: '',
        topic: '',
        concept: ''
      };
    }
  }

  // Search Academic Registry
  const normSubj = normalizeString(resolvedSubjectName);
  const normTopic = normalizeString(resolvedTopicName);
  let normConcept = normalizeString(resolvedConceptName);

  // Strict Cross-Discipline Quarantine: Prevent alien concepts from contaminating academic context
  const isBiotechSubj = /biotech|bio|ferment|microb/i.test(normSubj);
  const isCommSubj = /communication|signal|telecom|carrier|antenna|modulation/i.test(normSubj);
  const isCSSubj = /computer|software|database|algorithm|dsa|data structure/i.test(normSubj);
  const BIOTECH_TERMS = /oxygen transfer|bioreactor|kla|fermentation|sparged|culture broth|sterilization|del factor|microbial kinetics|two-film theory/i;
  const COMM_TERMS = /qpsk|gmsk|constellation|carrier modulation|shannon|vswr|pulse shaping|baseband radiation/i;

  if (!isBiotechSubj && BIOTECH_TERMS.test(normConcept)) {
    resolvedConceptName = '';
    normConcept = '';
  }
  if (!isCommSubj && COMM_TERMS.test(normConcept)) {
    resolvedConceptName = '';
    normConcept = '';
  }

  let matchedSubjectKey = null;
  let matchedTopicKey = null;
  let matchedConceptKey = null;

  // 1. Direct Subject Match
  if (subjectId) {
    for (const [sKey, sObj] of Object.entries(ACADEMIC_REGISTRY)) {
      if (sKey === subjectId || sObj.id === subjectId) {
        matchedSubjectKey = sKey;
        break;
      }
    }
  }

  // 1a. Priority Exact Subject Match
  if (!matchedSubjectKey && normSubj) {
    for (const [sKey, sObj] of Object.entries(ACADEMIC_REGISTRY)) {
      const sNameNorm = normalizeString(sObj.name);
      const sKeyNorm = sKey.replace(/_/g, ' ');
      if (normSubj === sKey || normSubj === sKeyNorm || normSubj === sNameNorm) {
        matchedSubjectKey = sKey;
        break;
      }
    }
  }

  // 1b. Boundary / Substring Subject Match
  if (!matchedSubjectKey && normSubj) {
    for (const [sKey, sObj] of Object.entries(ACADEMIC_REGISTRY)) {
      const sNameNorm = normalizeString(sObj.name);
      const sKeyNorm = sKey.replace(/_/g, ' ');
      const sKeyRegex = new RegExp('\\b' + sKeyNorm.replace(/[^a-z0-9]/gi, '') + '\\b', 'i');
      const sNameRegex = new RegExp('\\b' + sNameNorm.replace(/[^a-z0-9]/gi, '') + '\\b', 'i');
      if (sKeyRegex.test(normSubj) || sNameRegex.test(normSubj) ||
          (normSubj.length >= 4 && sNameNorm.includes(normSubj) && !['engineering', 'science', 'technology', 'studies', 'physics'].includes(normSubj))) {
        matchedSubjectKey = sKey;
        break;
      }
    }
  }

  // 2. Topic Matching & Cross-Subject Topic Pinning
  if (normTopic) {
    let candidateSubjectKey = null;
    let candidateTopicKey = null;
    let bestScore = 0;

    // Strict Subject Lock: If subject is matched, ONLY scan topics belonging to that subject!
    const subjectsToScan = matchedSubjectKey && ACADEMIC_REGISTRY[matchedSubjectKey]
      ? [[matchedSubjectKey, ACADEMIC_REGISTRY[matchedSubjectKey]]]
      : Object.entries(ACADEMIC_REGISTRY);

    for (const [sKey, sObj] of subjectsToScan) {
      for (const [tKey, tObj] of Object.entries(sObj.topics)) {
        const tNameNorm = normalizeString(tObj.name);
        const tKeyNorm = tKey.replace(/_/g, ' ');
        if (normTopic === tKey || normTopic === tKeyNorm || normTopic === tNameNorm) {
          candidateSubjectKey = sKey;
          candidateTopicKey = tKey;
          bestScore = 1000;
          break;
        }
        if (normTopic.includes(tKeyNorm) || normTopic.includes(tNameNorm) || tNameNorm.includes(normTopic) ||
            (normTopic.includes('shaft') && tKey.includes('shaft')) ||
            (normTopic.includes('machine design') && tKey.includes('shaft')) ||
            (normTopic.includes('bending') && (tKey.includes('strength') || tKey.includes('structural'))) ||
            (normTopic.includes('strength') && tKey.includes('strength')) ||
            (normTopic.includes('steriliz') && tKey.includes('steriliz')) ||
            (normTopic.includes('motor') && tKey.includes('motor')) ||
            (normTopic.includes('drive') && tKey.includes('drive')) ||
            (normTopic.includes('vfd') && tKey.includes('motor')) ||
            (normTopic.includes('oxygen') && (tKey.includes('bioreactor') || tKey.includes('oxygen'))) ||
            (normTopic.includes('gmsk') && (tKey.includes('gmsk') || tNameNorm.includes('gmsk'))) ||
            (normTopic.includes('pcm') && (tKey.includes('pcm') || tNameNorm.includes('pcm'))) ||
            (normTopic.includes('sampling') && (tKey.includes('sampling') || tNameNorm.includes('sampling'))) ||
            (normTopic.includes('transmission') && (tKey.includes('transmission') || tNameNorm.includes('transmission'))) ||
            (normTopic.includes('shannon') && (tKey.includes('information') || tNameNorm.includes('information'))) ||
            (normTopic.includes('kruskal') && (tKey.includes('kruskal') || tNameNorm.includes('kruskal'))) ||
            (normTopic.includes('hash') && (tKey.includes('hash') || tNameNorm.includes('hash'))) ||
            (normTopic.includes('pid') && (tKey.includes('pid') || tNameNorm.includes('pid'))) ||
            ((normTopic.includes('cmos inverter') || (matchedSubjectKey === 'vlsi_design' && (normTopic.includes('cmos') || normTopic.includes('inverter')))) && tKey.includes('cmos')) ||
            ((normTopic.includes('lut') || (matchedSubjectKey === 'fpga_architecture' && (normTopic.includes('fpga') || normTopic.includes('clb')))) && tKey.includes('lut')) ||
            ((normTopic.includes('mosfet') || (matchedSubjectKey === 'electronics_devices' && normTopic.includes('operating region'))) && tKey.includes('mosfet'))) {
          const matchLen = Math.max(tKey.length, tNameNorm.length);
          if (matchLen > bestScore) {
            bestScore = matchLen;
            candidateSubjectKey = sKey;
            candidateTopicKey = tKey;
          }
        }
      }
      if (bestScore === 1000) break;
    }

    if (candidateTopicKey) {
      if (!matchedSubjectKey) {
        matchedSubjectKey = candidateSubjectKey;
      }
      matchedTopicKey = candidateTopicKey;

      const tObj = ACADEMIC_REGISTRY[matchedSubjectKey || candidateSubjectKey].topics[candidateTopicKey];
      if (resolvedConceptName) {
        let bestConceptKey = null;
        let bestConceptScore = 0;

        for (const [cKey, cObj] of Object.entries(tObj.concepts)) {
          const cNameNorm = normalizeString(cObj.name);
          const cKeyNorm = cKey.replace(/_/g, ' ');
          if (normConcept === cKey || normConcept === cKeyNorm || normConcept === cNameNorm) {
            bestConceptKey = cKey;
            bestConceptScore = 1000;
            break;
          }
          if (normConcept.includes(cKeyNorm) || normConcept.includes(cNameNorm) || cNameNorm.includes(normConcept) ||
              (normConcept.includes('torsion') && cKey.includes('torsion')) ||
              (normConcept.includes('diameter') && cKey.includes('diameter')) ||
              (normConcept.includes('fatigue') && cKey.includes('fatigue')) ||
              (normConcept.includes('stress concentration') && cKey.includes('fatigue')) ||
              (normConcept.includes('combined') && cKey.includes('combined')) ||
              (normConcept.includes('neutral axis') && cKey.includes('neutral axis')) ||
              (normConcept.includes('bending stress') && cKey.includes('bending stress')) ||
              (normConcept.includes('del factor') && cKey.includes('del factor')) ||
              (normConcept.includes('thermal death') && cKey.includes('del factor')) ||
              (normConcept.includes('induction') && (cKey.includes('induction') || cKey.includes('torque'))) ||
              (normConcept.includes('speed') && (cKey.includes('speed') || cKey.includes('torque'))) ||
              (normConcept.includes('v/f') && (cKey.includes('induction') || cKey.includes('torque'))) ||
              (normConcept.includes('braking') && cKey.includes('torque')) ||
              (normConcept.includes('pulse') && cKey.includes('gmsk')) ||
              (normConcept.includes('vswr') && cKey.includes('vswr')) ||
              (normConcept.includes('shannon') && cKey.includes('shannon')) ||
              (normConcept.includes('kruskal') && cKey.includes('kruskal')) ||
              (normConcept.includes('hash') && cKey.includes('hash')) ||
              (normConcept.includes('pid') && cKey.includes('pid'))) {
            const matchLen = Math.max(cKey.length, cNameNorm.length);
            if (matchLen > bestConceptScore) {
              bestConceptScore = matchLen;
              bestConceptKey = cKey;
            }
          }
        }
        if (bestConceptKey) matchedConceptKey = bestConceptKey;
      }
    }
  }

  const hasExplicitCustomTopic = Boolean(resolvedTopicName && !matchedTopicKey);
  const registeredSubject = matchedSubjectKey ? ACADEMIC_REGISTRY[matchedSubjectKey] : null;
  let registeredTopic = (registeredSubject && matchedTopicKey) ? registeredSubject.topics[matchedTopicKey] : null;

  if (registeredSubject && !registeredTopic && !hasExplicitCustomTopic) {
    matchedTopicKey = Object.keys(registeredSubject.topics)[0];
    registeredTopic = registeredSubject.topics[matchedTopicKey];
  }

  let registeredConcept = (registeredTopic && matchedConceptKey) ? registeredTopic.concepts[matchedConceptKey] : null;
  if (registeredTopic && !registeredConcept) {
    matchedConceptKey = Object.keys(registeredTopic.concepts)[0];
    registeredConcept = registeredTopic.concepts[matchedConceptKey];
  }

  const finalSubjectName = registeredSubject ? registeredSubject.name : resolvedSubjectName;
  let finalTopicName = registeredTopic ? registeredTopic.name : resolvedTopicName;
  if (!finalTopicName && registeredSubject) {
    const firstTop = Object.values(registeredSubject.topics)[0];
    if (firstTop) finalTopicName = firstTop.name;
  }

  let finalConceptName = registeredConcept ? registeredConcept.name : resolvedConceptName;
  if (!finalConceptName && registeredTopic) {
    const firstConc = Object.values(registeredTopic.concepts)[0];
    if (firstConc) finalConceptName = firstConc.name;
  }
  if (!finalConceptName) {
    finalConceptName = finalTopicName || finalSubjectName;
  }

  if (!finalTopicName || BANNED_PLACEHOLDERS.test(finalTopicName)) {
    return {
      valid: false,
      error: 'INVALID_TOPIC_PLACEHOLDER',
      message: 'Staff-assigned topic is missing, a generic placeholder, or invalid. Concrete curriculum definition required.',
      subjectId: matchedSubjectKey || subjectId,
      subjectName: finalSubjectName,
      topic: '',
      concept: ''
    };
  }

  return {
    valid: true,
    subjectId: matchedSubjectKey || registeredSubject?.id || subjectId || 'custom_subject',
    canonicalSubjectId: registeredSubject?.id || matchedSubjectKey || subjectId || 'custom_subject',
    subjectName: finalSubjectName,
    topicId: matchedTopicKey || (registeredTopic ? normalizeString(registeredTopic.name).replace(/\s+/g, '_') : 'custom_topic'),
    canonicalTopicId: matchedTopicKey || (registeredTopic ? normalizeString(registeredTopic.name).replace(/\s+/g, '_') : 'custom_topic'),
    topic: finalTopicName,
    requestedTopic: resolvedTopicName || finalTopicName,
    conceptId: matchedConceptKey || (registeredConcept ? normalizeString(registeredConcept.name).replace(/\s+/g, '_') : 'custom_concept'),
    concept: finalConceptName,
    learningObjective: (() => {
      const rawLO = registeredConcept?.learningObjective || learningObjective || `Demonstrate rigorous technical reasoning in ${finalTopicName}`;
      return (!isBiotechSubj && BIOTECH_TERMS.test(rawLO)) ? `Demonstrate rigorous technical reasoning in ${finalTopicName}` : rawLO;
    })(),
    learningObjectives: [(() => {
      const rawLO = registeredConcept?.learningObjective || learningObjective || `Demonstrate rigorous technical reasoning in ${finalTopicName}`;
      return (!isBiotechSubj && BIOTECH_TERMS.test(rawLO)) ? `Demonstrate rigorous technical reasoning in ${finalTopicName}` : rawLO;
    })()],
    permittedPrerequisites: registeredTopic?.prerequisites || ['Foundational mathematical and scientific principles'],
    syllabusSource: registeredSubject ? 'curriculum_registry' : (inputContext.syllabusSource || 'staff_assignment'),
    requestedQuestionCount: inputContext.count || inputContext.totalCount || 1,
    questionType,
    difficulty,
    academicLevel,
    referenceMaterial,
    sessionHistory: inputContext.sessionHistory || [],
    index: inputContext.index,
    questionNumber: inputContext.questionNumber,
    customKnowledge: inputContext.customKnowledge,
    isCustomTopic: hasExplicitCustomTopic,
    isRegisteredInCurriculum: hasExplicitCustomTopic ? false : Boolean(registeredSubject && registeredTopic)
  };
}

/**
 * Phase 6 Concept Blueprint Constructor
 * Generates an end-to-end curriculum assessment blueprint for any subject and topic.
 */
export function createConceptBlueprint(subjectName, topicName, count = 10, format = 'mixed') {
  const resolved = resolveAcademicContext({ subjectName, topic: topicName });
  const finalSubj = resolved.valid ? resolved.subjectName : (subjectName || 'General Engineering');
  const finalTop = resolved.valid ? resolved.topic : (topicName || 'Core Topic');

  let concepts = [];
  const regSubj = Object.values(ACADEMIC_REGISTRY).find(s =>
    normalizeString(s.name) === normalizeString(finalSubj) ||
    normalizeString(s.id) === normalizeString(finalSubj)
  );
  if (regSubj) {
    const regTop = Object.values(regSubj.topics).find(t =>
      normalizeString(t.name) === normalizeString(finalTop) ||
      normalizeString(finalTop).includes(normalizeString(t.name)) ||
      normalizeString(t.name).includes(normalizeString(finalTop))
    );
    if (regTop && regTop.concepts) {
      concepts = Object.values(regTop.concepts).map(c => c.name);
    }
  }
  if (concepts.length === 0) {
    const extracted = ExtractUniversalConcepts(finalSubj, finalTop);
    concepts = extracted.concepts.map(c => c.name);
  }
  if (concepts.length === 0) {
    concepts = [`Foundations of ${finalTop}`, `Analytical Modeling of ${finalTop}`, `System Optimization in ${finalTop}`];
  }

  const formats = format && format !== 'mixed'
    ? [format]
    : ['Theory', 'Numerical', 'Diagram', 'Graph', 'Scenario', 'Derivation'];

  const bloomProgression = ['Remembering', 'Understanding', 'Application', 'Analysis', 'Evaluation', 'Creation'];

  const blueprint = [];
  const numQuestions = Math.max(1, parseInt(count, 10) || 10);

  for (let i = 0; i < numQuestions; i++) {
    const assignedConcept = concepts[i % concepts.length];
    const assignedFormat = formats[i % formats.length];
    const assignedBloom = bloomProgression[Math.min(i, bloomProgression.length - 1)];
    const assignedDiff = i < 3 ? 'Beginner' : (i < 7 ? 'Intermediate' : 'Advanced');
    const marks = assignedDiff === 'Beginner' ? 5 : (assignedDiff === 'Intermediate' ? 10 : 15);

    blueprint.push({
      questionIndex: i,
      questionNumber: i + 1,
      subject: finalSubj,
      topic: finalTop,
      concept: assignedConcept,
      format: assignedFormat,
      bloomLevel: assignedBloom,
      difficulty: assignedDiff,
      marks,
      learningObjective: `Demonstrate technical understanding of ${assignedConcept} in ${finalTop}`,
      estimatedMinutes: Math.round(marks * 1.2)
    });
  }

  return {
    subject: finalSubj,
    topic: finalTop,
    totalQuestions: numQuestions,
    targetFormat: format || 'mixed',
    conceptsUsed: Array.from(new Set(blueprint.map(b => b.concept))),
    blueprint
  };
}

export function ExtractUniversalConcepts(subjectName = '', topicName = '', context = {}) {
  const cleanSubject = String(subjectName || 'Engineering').trim();
  const cleanTopic = String(topicName || 'System Analysis').trim();

  const isMathOrPhysics = /math|algebra|calculus|physics|mechanics|control/i.test(cleanSubject + cleanTopic);
  const isBiotechOrChem = /biotech|bio|chemical|biology|fermentation|cell/i.test(cleanSubject + cleanTopic);
  const isComputerScience = /computer|software|database|algorithm|network|security|data/i.test(cleanSubject + cleanTopic);
  const isElectronics = /electronic|circuit|communication|signal|telecom|electrical/i.test(cleanSubject + cleanTopic);

  return {
    subject: cleanSubject,
    topic: cleanTopic,
    categories: {
      fundamentalDefinitions: `Core operational terminology and definitions defining ${cleanTopic}.`,
      internalWorkingMechanisms: `Kinetic and state transitions governing ${cleanTopic}.`,
      constituentParts: `Constituent components and functional subsystem interactions in ${cleanTopic}.`,
      governingPrinciples: `Conservation laws and foundational physical/computational theorems in ${cleanTopic}.`,
      mathematicalRelationships: isMathOrPhysics || isElectronics
        ? `Analytical governing equations, matrix formulations, and frequency-domain transforms.`
        : `Quantitative input-output transfer models and conservation balances.`,
      assumptionsAndLimitations: `Boundary conditions, linearity bounds, and steady-state equilibrium constraints.`,
      causeAndEffect: `Dynamic sensitivity and parameter perturbation responses in ${cleanTopic}.`,
      designParameters: `Operating setpoints, dimensional ratios, and critical scaling parameters.`,
      performanceMeasures: `Efficiency metrics, stability margins, throughput rates, and error bounds.`,
      failureModesAndTroubleshooting: `Oscillatory instability, saturation, deadlocks, and degradation remediation.`,
      applicationsAndImplications: `Industrial deployment, field implementation, and real-world system architecture.`,
      comparisonsBetweenMethods: `Trade-offs against alternative paradigms (e.g. speed vs accuracy, batch vs continuous).`,
      numericalProcedures: isMathOrPhysics || isElectronics || isBiotechOrChem
        ? `Step-by-step quantitative parameter calculation with verifiable units.`
        : `Algorithmic ranking and computational evaluation procedures.`,
      diagramsAndVisuals: isElectronics || isMathOrPhysics || isBiotechOrChem
        ? `Block schematics, frequency plots, flowcharts, or process flow diagrams.`
        : null,
      commonMisconceptions: `Confusion between steady-state and transient responses, or confounding dependent with independent variables.`
    }
  };
}

/**
 * Dynamic Subject Knowledge Representation Generator
 * Constructs comprehensive subject ontology from syllabus, course notes, or context.
 */
export function BuildDynamicKnowledgeMap(subjectName = '', topicName = '', context = {}) {
  const universal = ExtractUniversalConcepts(subjectName, topicName, context);
  const cleanSubject = universal.subject;
  const cleanTopic = universal.topic;

  const isMathOrPhysics = /math|algebra|calculus|physics|mechanics|control/i.test(cleanSubject + cleanTopic);
  const isBiotechOrChem = /biotech|bio|chemical|biology|fermentation|cell/i.test(cleanSubject + cleanTopic);
  const isElectronics = /electronic|circuit|communication|signal|telecom|electrical/i.test(cleanSubject + cleanTopic);

  const concepts = [
    {
      id: `${cleanTopic.toLowerCase().replace(/\s+/g, '_')}_fundamentals`,
      name: `Core Principles of ${cleanTopic}`,
      type: 'foundational_concept',
      prerequisites: [`Prerequisite principles of ${cleanSubject}`],
      learningObjectives: [`Articulate physical/computational basis of ${cleanTopic}`],
      keyTerminology: [cleanTopic, 'Governing Relationship', 'Operational Parameters']
    },
    {
      id: `${cleanTopic.toLowerCase().replace(/\s+/g, '_')}_mechanisms`,
      name: `Dynamic Mechanisms & Derivations`,
      type: 'analytical_mechanism',
      prerequisites: [`Core Principles of ${cleanTopic}`],
      equations: isMathOrPhysics || isElectronics
        ? ['Input-Output Transfer Differential Relation', 'Boundary Condition Equations']
        : ['Conservation & Rate Balance Equation'],
      assumptions: ['Steady-state or quasi-linear operating regime', 'Negligible parasitic losses within specified bounds']
    },
    {
      id: `${cleanTopic.toLowerCase().replace(/\s+/g, '_')}_diagnostics`,
      name: `Troubleshooting & Failure Modes`,
      type: 'diagnostic_application',
      prerequisites: [`Dynamic Mechanisms & Derivations`],
      failureConditions: ['Operating parameter saturation', 'Boundary constraint violation', 'Instability excursion'],
      commonMisconceptions: ['Confounding rate parameters with equilibrium states', 'Ignoring ambient boundary assumptions']
    }
  ];

  return {
    subject: cleanSubject,
    topic: cleanTopic,
    syllabusSection: context.syllabusSection || `${cleanSubject} Unit Syllabus`,
    sourceProvenance: context.referenceMaterial ? 'course_material_grounded' : 'curriculum_ontology_grounded',
    sourceReferences: context.referenceEvidence || [],
    concepts,
    universalCategories: universal.categories,
    pedagogicalRubric: {
      'Conceptual Understanding': '40% for accurate definitions, terminology, and core operating principles',
      'Analytical Rigor': '30% for mathematical derivations, equations, correct assumptions, and units',
      'Application & Diagnosis': '30% for troubleshooting scenarios, failure mode identification, and boundary conditions'
    }
  };
}

/**
 * 4. QUESTION FORMAT PLANNER
 * Determines appropriate format: Theory, Numerical, Scenario, Diagram, Comparison, or Derivation.
 */
export function PlanQuestionFormat(subject = '', topic = '', requestedFormat = 'mixed', context = {}) {
  const subLower = String(subject || '').toLowerCase();
  const topLower = String(topic || '').toLowerCase();

  const supportsNumerical = /control|bioreactor|oxygen|antenna|modulation|eigen|matrix|circuit|physics|chemistry|mechanic|signal|heat|thermo|conduction|fourier|beam|stress/i.test(subLower + ' ' + topLower);
  const supportsDiagram = /bode|circuit|bioreactor|block diagram|signal|antenna|flowchart|conduction|beam/i.test(subLower + ' ' + topLower);

  if (requestedFormat && requestedFormat !== 'mixed') {
    if (requestedFormat === 'numerical' && !supportsNumerical) {
      return 'theory'; // Gracefully fall back to theory if topic does not support calculations
    }
    return requestedFormat;
  }

  // Varied rotation for mixed mode
  const index = Number(context.index || 0);
  if (supportsDiagram && index % 4 === 2) return 'diagram';
  if (supportsNumerical && index % 3 === 1) return 'numerical';
  if (index % 5 === 3) return 'scenario';
  if (index % 4 === 3) return 'comparison';
  return 'theory';
}

/**
 * 5. DIAGRAM & SVG GENERATOR
 * Generates vector SVG visuals when materially helpful to assess the concept.
 * Returns null when visual is unnecessary.
 */
export function GenerateDiagramSvg(subject = '', topic = '', concept = '', questionData = {}) {
  const norm = (subject + ' ' + topic + ' ' + concept).toLowerCase();

  // 1. Control Systems Bode Plot Diagram
  if (norm.includes('bode') || norm.includes('gain margin') || norm.includes('phase margin')) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 280" class="w-full h-auto max-w-[550px]">
  <rect width="600" height="280" rx="12" fill="#FFFDF8" stroke="#E2D3A7" stroke-width="2"/>
  <line x1="60" y1="20" x2="60" y2="130" stroke="#718096" stroke-width="1.5"/>
  <line x1="60" y1="75" x2="560" y2="75" stroke="#C53030" stroke-width="1.5" stroke-dasharray="4"/>
  <text x="50" y="79" font-family="sans-serif" font-size="10" font-weight="bold" fill="#C53030" text-anchor="end">0 dB</text>
  <path d="M 60 40 Q 200 50 300 75 T 500 125" fill="none" stroke="#2B6CB0" stroke-width="2.5"/>
  <circle cx="300" cy="75" r="4" fill="#2B6CB0"/>
  <text x="300" y="65" font-family="sans-serif" font-size="10" font-weight="bold" fill="#2B6CB0" text-anchor="middle">w_gc (0 dB)</text>
  <line x1="60" y1="150" x2="60" y2="260" stroke="#718096" stroke-width="1.5"/>
  <line x1="60" y1="225" x2="560" y2="225" stroke="#C53030" stroke-width="1.5" stroke-dasharray="4"/>
  <text x="50" y="229" font-family="sans-serif" font-size="10" font-weight="bold" fill="#C53030" text-anchor="end">-180°</text>
  <path d="M 60 170 Q 200 175 300 190 T 420 225 T 520 250" fill="none" stroke="#D69E2E" stroke-width="2.5"/>
  <circle cx="420" cy="225" r="4" fill="#D69E2E"/>
  <text x="420" y="215" font-family="sans-serif" font-size="10" font-weight="bold" fill="#D69E2E" text-anchor="middle">w_pc (-180°)</text>
  <line x1="300" y1="75" x2="300" y2="190" stroke="#4A5568" stroke-width="1" stroke-dasharray="2"/>
  <line x1="300" y1="190" x2="300" y2="225" stroke="#2F855A" stroke-width="3"/>
  <text x="310" y="210" font-family="sans-serif" font-size="10" font-weight="bold" fill="#2F855A">PM = +35°</text>
  <line x1="420" y1="105" x2="420" y2="225" stroke="#4A5568" stroke-width="1" stroke-dasharray="2"/>
  <line x1="420" y1="75" x2="420" y2="105" stroke="#2F855A" stroke-width="3"/>
  <text x="430" y="95" font-family="sans-serif" font-size="10" font-weight="bold" fill="#2F855A">GM = +12 dB</text>
</svg>`;
  }

  // 2. Control Systems Feedback Block Diagram
  if (norm.includes('feedback') || norm.includes('block diagram') || norm.includes('closed loop')) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 180" class="w-full h-auto max-w-[500px]">
  <rect width="540" height="180" rx="10" fill="#FFFDF8" stroke="#E2D3A7" stroke-width="2"/>
  <circle cx="100" cy="90" r="16" fill="#FFF8E8" stroke="#B7791F" stroke-width="2"/>
  <text x="100" y="95" font-family="sans-serif" font-size="16" font-weight="bold" fill="#B7791F" text-anchor="middle">∑</text>
  <line x1="30" y1="90" x2="84" y2="90" stroke="#2D3748" stroke-width="2" marker-end="url(#arrow)"/>
  <text x="50" y="80" font-family="sans-serif" font-size="11" font-weight="bold" fill="#2D3748">R(s)</text>
  <line x1="116" y1="90" x2="190" y2="90" stroke="#2D3748" stroke-width="2"/>
  <text x="150" y="80" font-family="sans-serif" font-size="10" fill="#718096">E(s)</text>
  <rect x="190" y="65" width="120" height="50" rx="6" fill="#EBF8FF" stroke="#3182CE" stroke-width="2"/>
  <text x="250" y="95" font-family="sans-serif" font-size="14" font-weight="bold" fill="#2B6CB0" text-anchor="middle">G(s)</text>
  <line x1="310" y1="90" x2="480" y2="90" stroke="#2D3748" stroke-width="2"/>
  <text x="460" y="80" font-family="sans-serif" font-size="11" font-weight="bold" fill="#2D3748">Y(s)</text>
  <circle cx="390" cy="90" r="4" fill="#2D3748"/>
  <line x1="390" y1="90" x2="390" y2="150" stroke="#2D3748" stroke-width="2"/>
  <line x1="390" y1="150" x2="310" y2="150" stroke="#2D3748" stroke-width="2"/>
  <rect x="190" y="125" width="120" height="50" rx="6" fill="#EDF2F7" stroke="#4A5568" stroke-width="2"/>
  <text x="250" y="155" font-family="sans-serif" font-size="14" font-weight="bold" fill="#2D3748" text-anchor="middle">H(s)</text>
  <line x1="190" y1="150" x2="100" y2="150" stroke="#2D3748" stroke-width="2"/>
  <line x1="100" y1="150" x2="100" y2="106" stroke="#2D3748" stroke-width="2"/>
  <text x="110" y="120" font-family="sans-serif" font-size="12" font-weight="bold" fill="#C53030">-</text>
</svg>`;
  }

  // 2b. Communication Engineering Constellation Diagram
  const isCommContext = /communication|telecom|signal|carrier|antenna/i.test(subject);
  if (isCommContext || norm.includes('constellation') || norm.includes('qpsk') || norm.includes('carrier modulation')) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 240" class="w-full h-auto max-w-[450px]">
  <rect width="500" height="240" rx="10" fill="#FFFDF8" stroke="#E2D3A7" stroke-width="2"/>
  <line x1="50" y1="120" x2="450" y2="120" stroke="#718096" stroke-width="1.5"/>
  <line x1="250" y1="20" x2="250" y2="220" stroke="#718096" stroke-width="1.5"/>
  <text x="440" y="110" font-family="sans-serif" font-size="12" font-weight="bold" fill="#4A5568">In-Phase (I)</text>
  <text x="260" y="35" font-family="sans-serif" font-size="12" font-weight="bold" fill="#4A5568">Quadrature (Q)</text>
  <circle cx="170" cy="60" r="7" fill="#2B6CB0"/>
  <text x="170" y="50" font-family="sans-serif" font-size="10" font-weight="bold" fill="#2B6CB0" text-anchor="middle">01 (135°)</text>
  <circle cx="330" cy="60" r="7" fill="#2B6CB0"/>
  <text x="330" y="50" font-family="sans-serif" font-size="10" font-weight="bold" fill="#2B6CB0" text-anchor="middle">00 (45°)</text>
  <circle cx="170" cy="180" r="7" fill="#2B6CB0"/>
  <text x="170" y="200" font-family="sans-serif" font-size="10" font-weight="bold" fill="#2B6CB0" text-anchor="middle">11 (225°)</text>
  <circle cx="330" cy="180" r="7" fill="#2B6CB0"/>
  <text x="330" y="200" font-family="sans-serif" font-size="10" font-weight="bold" fill="#2B6CB0" text-anchor="middle">10 (315°)</text>
  <circle cx="250" cy="120" r="113" fill="none" stroke="#CBD5E0" stroke-width="1" stroke-dasharray="4"/>
</svg>`;
  }

  // 3. Biotechnology Bioreactor Oxygen Transfer Diagram (Strictly quarantined to Biotechnology)
  const isBiotechContext = /biotech|bio/i.test(subject);
  if (isBiotechContext && (norm.includes('oxygen transfer') || norm.includes('bioreactor') || norm.includes('kla'))) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" class="w-full h-auto max-w-[550px]">
  <rect width="600" height="240" rx="12" fill="#FFFDF8" stroke="#E2D3A7" stroke-width="2"/>
  <rect x="30" y="40" width="160" height="160" rx="10" fill="#EBF8FF" stroke="#3182CE" stroke-width="2"/>
  <text x="110" y="30" font-family="sans-serif" font-size="12" font-weight="bold" fill="#2B6CB0" text-anchor="middle">Gas Bubble Core (C_G)</text>
  <rect x="190" y="40" width="40" height="160" fill="#E2E8F0" stroke="#718096" stroke-width="1.5" stroke-dasharray="4"/>
  <text x="210" y="225" font-family="sans-serif" font-size="10" fill="#4A5568" text-anchor="middle">Gas Film</text>
  <line x1="230" y1="40" x2="230" y2="200" stroke="#C53030" stroke-width="2"/>
  <text x="230" y="30" font-family="sans-serif" font-size="11" font-weight="bold" fill="#C53030" text-anchor="middle">Interface (C*)</text>
  <rect x="230" y="40" width="80" height="160" fill="#FED7D7" fill-opacity="0.6" stroke="#E53E3E" stroke-width="2"/>
  <text x="270" y="125" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9B2C2C" text-anchor="middle">Liquid Film (kL)</text>
  <text x="270" y="225" font-family="sans-serif" font-size="10" font-weight="bold" fill="#C53030" text-anchor="middle">Primary Resistance</text>
  <rect x="310" y="40" width="250" height="160" rx="10" fill="#E6FFFA" stroke="#319795" stroke-width="2"/>
  <text x="435" y="30" font-family="sans-serif" font-size="12" font-weight="bold" fill="#234E52" text-anchor="middle">Bulk Liquid Broth (C_L)</text>
  <path d="M 170 80 Q 230 80 230 110 T 310 170 H 450" fill="none" stroke="#2B6CB0" stroke-width="3"/>
  <text x="455" y="175" font-family="sans-serif" font-size="11" font-weight="bold" fill="#2B6CB0">DO Gradient</text>
</svg>`;
  }

  // 4. Electronics Passive RC Filter Circuit
  if (norm.includes('filter') || norm.includes('circuit') || norm.includes('rc network') || norm.includes('cutoff frequency')) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 180" class="w-full h-auto max-w-[450px]">
  <rect width="500" height="180" rx="10" fill="#FFFDF8" stroke="#E2D3A7" stroke-width="2"/>
  <circle cx="50" cy="60" r="5" fill="#2D3748"/>
  <text x="50" y="45" font-family="sans-serif" font-size="12" font-weight="bold" fill="#2D3748" text-anchor="middle">V_in</text>
  <line x1="55" y1="60" x2="150" y2="60" stroke="#2D3748" stroke-width="2"/>
  <rect x="150" y="45" width="80" height="30" fill="#FFF8E8" stroke="#B7791F" stroke-width="2"/>
  <text x="190" y="65" font-family="sans-serif" font-size="12" font-weight="bold" fill="#8B5E34" text-anchor="middle">R = 10 kΩ</text>
  <line x1="230" y1="60" x2="350" y2="60" stroke="#2D3748" stroke-width="2"/>
  <circle cx="350" cy="60" r="5" fill="#2D3748"/>
  <circle cx="450" cy="60" r="5" fill="#2D3748"/>
  <line x1="350" y1="60" x2="450" y2="60" stroke="#2D3748" stroke-width="2"/>
  <text x="450" y="45" font-family="sans-serif" font-size="12" font-weight="bold" fill="#2D3748" text-anchor="middle">V_out</text>
  <line x1="350" y1="65" x2="350" y2="95" stroke="#2D3748" stroke-width="2"/>
  <line x1="330" y1="95" x2="370" y2="95" stroke="#2B6CB0" stroke-width="3"/>
  <line x1="330" y1="105" x2="370" y2="105" stroke="#2B6CB0" stroke-width="3"/>
  <text x="385" y="104" font-family="sans-serif" font-size="11" font-weight="bold" fill="#2B6CB0">C = 10 nF</text>
  <line x1="350" y1="105" x2="350" y2="140" stroke="#2D3748" stroke-width="2"/>
  <line x1="335" y1="140" x2="365" y2="140" stroke="#718096" stroke-width="2"/>
  <line x1="342" y1="145" x2="358" y2="145" stroke="#718096" stroke-width="1.5"/>
  <line x1="347" y1="150" x2="353" y2="150" stroke="#718096" stroke-width="1"/>
</svg>`;
  }

  // Purely conceptual/humanities topics do NOT require diagrams
  return null;
}

/**
 * 6. NUMERICAL VERIFICATION SERVICE
 * Validates solvable mathematical problems, units, formula consistency, and tolerances.
 */
export function VerifyNumericalCalculation(questionPackage) {
  if (questionPackage.format !== 'Numerical' || !questionPackage.numericalDetails) {
    return { valid: true, isNumerical: false };
  }

  const { formula, givenParameters, stepByStep, calculatedValue } = questionPackage.numericalDetails;

  const errors = [];
  if (!formula || typeof formula !== 'string') errors.push('Numerical question lacks explicit mathematical formula.');
  if (!givenParameters || Object.keys(givenParameters).length === 0) errors.push('Numerical question lacks given input parameters.');
  if (!stepByStep) errors.push('Numerical question lacks step-by-step arithmetic derivation.');

  // Validate answer option matches calculated value
  if (questionPackage.options && typeof questionPackage.correctIndex === 'number') {
    const correctOpt = String(questionPackage.options[questionPackage.correctIndex]);
    if (Array.isArray(calculatedValue)) {
      const allPresent = calculatedValue.every(v => correctOpt.includes(String(v)));
      if (!allPresent) {
        errors.push(`Correct option "${correctOpt}" does not contain all calculated values ${calculatedValue.join(', ')}.`);
      }
    } else {
      const valStr = String(calculatedValue);
      const cleanOpt = correctOpt.replace(/,/g, '');
      if (!cleanOpt.includes(valStr.split('.')[0])) {
        errors.push(`Correct option "${correctOpt}" does not correspond to calculated value ${valStr}.`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    isNumerical: true,
    errors
  };
}


/**
 * Internal Question-Generation Contract Factory
 * Establishes formal contract grounding questions in authoritative context.
 */
export function createQuestionGenerationContract(inputContext = {}) {
  const resolved = resolveAcademicContext(inputContext);
  if (!resolved.valid) {
    return {
      valid: false,
      error: resolved.error || 'INVALID_CONTEXT',
      message: resolved.message || 'Cannot form contract: context is invalid'
    };
  }

  const contract = {
    contractVersion: '2.0-grounded',
    subjectId: resolved.subjectId,
    subjectName: resolved.subjectName,
    scheduleId: inputContext.scheduleId || `sched_${resolved.subjectId}_${Date.now()}`,
    assignedTopic: resolved.topic,
    selectedConcept: resolved.concept,
    learningObjective: resolved.learningObjective,
    syllabusExcerpts: inputContext.syllabusSection || inputContext.referenceMaterial || null,
    concreteAssessableConcept: resolved.concept,
    expectedKnowledgeRequired: [
      resolved.concept,
      resolved.topic,
      'Analytical Formulation',
      'Boundary Conditions',
      'Governing Principles'
    ],
    questionType: resolved.questionType,
    difficulty: resolved.difficulty,
    academicLevel: resolved.academicLevel,
    isRegisteredInCurriculum: resolved.isRegisteredInCurriculum,
    generationPolicy: {
      singleDefensibleAnswer: true,
      antiLeakHints: true,
      noGenericTemplates: true,
      maxAttempts: 3
    }
  };

  return {
    valid: true,
    contract
  };
}

/**
 * Helper: Build a non-generic, document- or domain-grounded question item for custom/arbitrary topics.
 */
function synthesizeCustomGroundedPackage({ subjectName, topic, concept, plannedFormat, context }) {
  const cleanC = String(concept || topic).replace(/\([^)]*\)/g, '').trim();
  const cleanT = String(topic || subjectName).trim();
  const cleanS = String(subjectName || cleanT).trim();
  const isSameFocus = normalizeString(cleanC) === normalizeString(cleanT) || !cleanC;
  const focusTerm = isSameFocus ? cleanT : cleanC;
  const idx = Math.max(0, Number(context.index || context.questionNumber || 1) - 1);

  const sourceText = context.sourceBlueprint?.sourcePassages?.[0]?.text ||
                     context.referencePassages?.[idx % Math.max(1, context.referencePassages?.length || 1)]?.text ||
                     context.referenceEvidence?.[idx % Math.max(1, context.referenceEvidence?.length || 1)]?.text ||
                     context.documentContext || '';

  // Clean bracketed citations like [doc.pdf, p.1] while checking readable sentences
  const rawEvidence = sourceText || context.customKnowledge?.corePrinciple || '';
  const cleanSource = rawEvidence.replace(/\[[^\]]+\]/g, ' ').replace(/\s+/g, ' ').trim();
  const sentences = cleanSource
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 25 && !/\[content_types\]|schemas\.openxmlformats|^\s*<\?xml/i.test(s));

  const hasSourceEvidence = Boolean(sentences.length > 0);
  if (hasSourceEvidence) {
    const conceptTokens = cleanC.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    const matchingSentences = sentences.filter(s => conceptTokens.some(t => s.toLowerCase().includes(t)));
    let targetSentence = (matchingSentences.length > 0
      ? matchingSentences[idx % matchingSentences.length]
      : sentences[idx % sentences.length]
    ).replace(/\s+/g, ' ').trim();

    if (sentences.length === 1 && idx > 0) {
      const subClauses = targetSentence.split(/\s+(?:while|whereas|because|thereby|and)\s+/i).map(s => s.trim()).filter(s => s.length > 18);
      if (subClauses.length > 1) {
        targetSentence = subClauses[idx % subClauses.length];
      }
    }

    const shortClaim = targetSentence.length > 170 ? targetSentence.slice(0, 167).trim() + '...' : targetSentence;
    const altSentence = sentences.find(s => s !== targetSentence);

    // Extract key technical phrase around verbs (prevents / governs / requires / determines / produces / increases / reduces / uses)
    const clauseMatch = targetSentence.match(/\b(prevents?|governs?|requires?|determines?|produces?|increases?|reduces?|maintains?|maintaining|preventing|transfers?|enables?|causes?|achieves?|captures?|occurs?\s+when)\s+([^.,;]+)/i);
    const rawClause = clauseMatch ? `${clauseMatch[1]} ${clauseMatch[2]}`.trim() : shortClaim;
    const keyClause = rawClause.length > 110 ? rawClause.slice(0, 107).trim() + '...' : rawClause;
    const shortClause = keyClause;

    // Extract significant technical noun tokens from the evidence for plausible contrast distractors
    const techWords = Array.from(new Set(
      (targetSentence.match(/\b[a-zA-Z][a-zA-Z0-9\-/]{3,}\b/g) || [])
        .filter(w => !/^(that|this|with|from|when|where|which|while|into|prior|minimum|maximum|duration|because|through|under|during|between|about|their|these|those|system|must|remain|based|across|within)$/i.test(w))
    ));
    const anchor1 = techWords[0] || focusTerm;
    const anchor2 = techWords[1] || techWords[0] || cleanT;
    const anchor3 = techWords[2] || anchor2;

    const docPromptVariants = [
      isSameFocus
        ? `In ${cleanT}, how do ${anchor1} and ${anchor2} interact to govern system behavior and performance?`
        : `Regarding ${cleanC} in ${cleanT}, how do ${anchor1} and ${anchor2} govern the observed operating mechanism?`,
      `Which operational constraint involving ${anchor1} and ${anchor2} must hold for ${focusTerm} in ${cleanT}?`,
      `When analyzing ${focusTerm} within ${cleanT}, what behavior arises from the relationship connecting ${anchor1}, ${anchor2}, and ${anchor3}?`,
      `In ${cleanT} (${cleanC}), what technical condition on ${anchor1} distinguishes valid operation involving ${anchor2} from failure or miscalibration?`
    ];
    const questionText = docPromptVariants[idx % docPromptVariants.length];

    const normalizedVerb = clauseMatch
      ? `It ${shortClause.replace(/^preventing\b/i, 'prevents').replace(/^maintaining\b/i, 'maintains').replace(/^(is|are|was|were)\s+/i, 'operates such that ')}`
      : `${shortClause.charAt(0).toUpperCase()}${shortClause.slice(1)}`;
    const correctOpt = normalizedVerb;
    const distractor1 = idx % 2 === 0
      ? `It decouples ${anchor1} completely from ${anchor2} so operating parameters fluctuate randomly`
      : `Disabling ${anchor1} improves steady efficiency without affecting ${anchor2}`;
    const distractor2 = altSentence
      ? `It forces steady uncoupled saturation completely independent of ${anchor1} and ${anchor2}`
      : (idx % 2 === 0
        ? `It eliminates transient coupling between ${anchor1} and ${anchor2}`
        : `Nominal performance requires maximizing deviation between ${anchor1} and ${anchor2}`);
    const distractor3 = idx % 2 === 0
      ? `It replaces dependence on ${anchor1} with an uncontrolled reverse threshold in ${cleanT}`
      : `Unbounded increases in ${anchor2} eliminate structural dependence on ${anchor1}`;

    const options = [correctOpt, distractor1, distractor2, distractor3].map(o => o.charAt(0).toUpperCase() + o.slice(1));
    return {
      questionText,
      format: 'Theory',
      isSourceBacked: true,
      synthesizedItem: {
        id: `q_src_${Date.now()}_${idx}`,
        questionText,
        format: 'Theory',
        bloomLevel: idx % 2 === 0 ? 'Understanding' : 'Analysis',
        options,
        correctIndex: 0,
        modelAnswer: targetSentence,
        explanation: `Option A is correct because the authorized reference establishes that ${targetSentence}`,
        hints: [
          `Focus on the key constraint involving ${anchor1} mentioned in the ${cleanT} reference.`,
          `Identify how ${anchor1} interacts with ${anchor2} in the stated process.`,
          `Consider what fails or becomes unstable if this requirement on ${anchor1} is violated.`,
          `Select the choice that preserves the exact technical relationship stated for ${focusTerm}.`
        ],
        expectedKeywords: [focusTerm.toLowerCase(), anchor1.toLowerCase(), anchor2.toLowerCase(), cleanT.toLowerCase()]
      }
    };
  }

  // Domain-semantic synthesis when no uploaded document is present (NO repetitive boilerplate)
  const combined = `${cleanS} ${cleanT} ${cleanC}`.toLowerCase();
  const isHydro = /hydrolog|stormwater|detention|watershed|runoff|hydraulic|drainage|aquifer|basin|culvert/i.test(combined);
  const isPolymer = /polymer|rheolog|extrusion|die swell|viscoelastic|thermoplastic|monomer|glass transition/i.test(combined);
  const isRobotics = /robot|slam|kinematic|localization|lidar|odometry|trajectory|actuator|autonomous/i.test(combined);
  const isQuantumOrSupercond = /superconduct|meissner|cooper pair|flux quantiz|josephson/i.test(combined);
  const isNeuroOrBio = /neuro|synap|biophys|enzyme|protein|genetic|membrane|cell/i.test(combined);

  const isAero = /supersonic|hypersonic|oblique shock|prandtl|aerodynamic|shock polar|wedge shock|mach/i.test(combined);
  const isFluid = /boundary layer|fluid|viscosity|turbulent|laminar|navier|reynolds|pressure gradient/i.test(combined);
  const isNanotech = /nanotub|graphene|chiral|fullerene|quantum dot|nanomaterial|nanotechnolog|bandgap/i.test(combined);
  const isDistributed = /paxos|raft|consensus|quorum|leader election|byzantine|replicated log/i.test(combined);
  const isQuantumInfo = /quantum (?:information|teleport|comput|fourier)|shor|entangl|bell state|qubit|period finding|grover/i.test(combined) && !/photonics|grating/i.test(combined);
  const isSolarMPPT = /photovoltaic|mppt|maximum power point|perturb and observe|solar cell|irradiance/i.test(combined);
  const isAstroIsotope = /astrochem|exoplanet|isotope|deuterium|fractionation|rayleigh distillation/i.test(combined);

  let qText = '';
  let opts = [];
  let modelAnswer = '';
  let explanation = '';
  let hints = [];
  let expectedKeywords = [cleanT.toLowerCase()];
  if (!isSameFocus) expectedKeywords.push(cleanC.toLowerCase());

  if (isQuantumInfo) {
    if (/shor|fourier|period/i.test(combined)) {
      qText = `In Shor's quantum factoring algorithm (${cleanT}), why is the ${focusTerm} critical after modular exponentiation f(x) = a^x mod N?`;
      opts = [
        `The Quantum Fourier Transform constructively interferes periodic peaks spaced by r to extract the hidden modular period with polynomial gate complexity O((log N)^2)`,
        `The Quantum Fourier Transform brute-forces all N classical divisors simultaneously in a single measurement shot without entanglement`,
        `The Quantum Fourier Transform collapses qubit superposition permanently into thermal equilibrium prior to modular exponentiation`,
        `The Quantum Fourier Transform eliminates the need for continued-fraction post-processing on measured registers`
      ];
      modelAnswer = `Evaluating modular exponentiation creates a periodic superposition with period r. Applying the QFT maps phase periodicity in the input register into sharp interference peaks near multiples of 2^n / r, enabling continued-fraction classical extraction of period r and prime factors of N.`;
      explanation = `Option A is correct: QFT amplifies amplitudes at k ≈ s * (2^n / r) via constructive interference so continued fractions recover the period r efficiently.`;
      hints = [
        `Recall how modular exponentiation entangles input x with periodic output f(x) = a^x mod N.`,
        `Because measuring the second register leaves a periodic comb of states separated by period r, direct measurement gives a random phase offset.`,
        `The QFT converts translation-invariant periodic amplitudes into peaked probability spikes proportional to 1/r in the frequency basis.`,
        `Extract period r from peak location k / 2^n using continued fractions, then compute gcd(a^(r/2) ± 1, N).`
      ];
      expectedKeywords.push('quantum fourier transform', 'period', 'modular exponentiation', 'interference', 'shor', 'qft');
    } else {
      qText = `In quantum teleportation (${cleanT}), why must Alice transmit two classical bits obtained from her ${focusTerm} to Bob before Bob can reconstruct the unknown qubit |psi>?`;
      opts = [
        `The shared Bell measurement projects Alice's qubits onto one of four maximally entangled states, requiring two classical bits to tell Bob which Pauli correction (I, X, Z, or XZ) restores |psi> without violating no-signaling`,
        `The two classical bits carry the continuous complex amplitudes alpha and beta directly over fiber cable`,
        `Without classical transmission, quantum entanglement propagates phase information faster than light`,
        `The classical bits regenerate a second identical copy of |psi> at Alice's node in compliance with qubit cloning`
      ];
      modelAnswer = `Bell State Measurement collapses Alice's unknown state and half of the EPR pair onto one of four Bell outcomes, collapsing Bob's distant qubit into a Pauli-rotated version of |psi>. Bob needs Alice's 2-bit measurement outcome to apply {I, X, Z, XZ} and prevent faster-than-light signaling or cloning.`;
      explanation = `Option A is correct: Bell projection yields 4 equiprobable outcomes encoded in 2 classical bits, indicating which single-qubit Pauli correction recovers |psi> while respecting causality and no-cloning.`;
      hints = [
        `Write the 3-qubit state (|psi>_A tensor |Phi+>_AB) in the 4-state Bell basis {|Phi+>, |Phi->, |Psi+>, |Psi->}.`,
        `Observe that Bob's qubit assumes four rotated forms differing by Pauli operators I, X, Z, and XZ.`,
        `How many classical bits are needed to distinguish 4 equiprobable measurement outcomes?`,
        `Classical communication preserves relativistic no-signaling while Alice's original state is destroyed (no-cloning theorem).`
      ];
      expectedKeywords.push('bell state', 'entanglement', 'classical bits', 'pauli', 'teleportation', 'no-cloning');
    }
  } else if (isSolarMPPT) {
    qText = `In photovoltaic ${cleanT}, what limitation arises in the ${focusTerm} algorithm under uniform vs rapid irradiance changes?`;
    opts = [
      `At steady irradiance the operating point oscillates continuously around the MPP (dP/dV = 0), and during fast irradiance ramps P&O can track in the wrong voltage direction`,
      `Perturb & Observe permanently short-circuits the PV array terminals whenever irradiance doubles`,
      `Perturb & Observe computes the open-circuit Voc analytically without measuring voltage or current sensors`,
      `At the maximum power point, array voltage drops strictly to zero while current equals short-circuit Isc`
    ];
    modelAnswer = `Perturb & Observe steps duty cycle/voltage by delta_V and inspects delta_P: near the P-V peak (dP/dV = 0) fixed step size causes steady-state oscillation loss, and rapid irradiance increase raises power even on the wrong side of the peak, causing transient mis-tracking.`;
    explanation = `Option A is correct: P&O uses discrete voltage perturbations around dP/dV = 0, causing steady-state oscillation and temporary wrong-way tracking under rapidly shifting solar irradiance.`;
    hints = [
      `Sketch the non-linear Power vs Voltage (P-V) curve of a PV module showing dP/dV > 0 left of MPP and dP/dV < 0 right of MPP.`,
      `Trace what happens once the controller reaches the peak and still applies fixed perturbation +/- delta_V.`,
      `Consider what happens to delta_P if irradiance increases between two consecutive sampling steps while stepping away from V_mpp.`,
      `Fixed-step P&O exhibits steady-state oscillation around the peak and confusion during fast irradiance ramps.`
    ];
    expectedKeywords.push('mppt', 'perturb and observe', 'irradiance', 'oscillation', 'p-v curve', 'duty cycle');
  } else if (isAstroIsotope) {
    qText = `In planetary atmospheric chemistry (${cleanT}), what physical mechanism drives ${focusTerm} enrichment of heavy D/H ratios relative to primordial protostellar gas?`;
    opts = [
      `Preferential thermal Jeans or hydrodynamic atmospheric escape of lighter protium (1H) relative to heavier deuterium (2D), coupled with lower zero-point vibrational energy in deuterated molecules`,
      `Nuclear fusion reactions inside cool planetary tropospheres converting hydrogen directly into helium-4`,
      `Identical gravitational scale heights and zero kinetic mass difference between H2O and HDO vapor`,
      `Magnetic deflection trapping massless neutral hydrogen atoms selectively inside rocky cores`
    ];
    modelAnswer = `Deuterium (mass 2 amu) has a larger gravitational scale height barrier and lower thermal escape velocity tail than protium (mass 1 amu), plus stronger molecular bonding via lower zero-point energy, causing Rayleigh fractionation that enriches atmospheric D/H over geological loss.`;
    explanation = `Option A is correct: lighter H escapes planetary gravity wells preferentially and HDO/HD retain chemical differences through mass-dependent zero-point vibrational energy.`;
    hints = [
      `Compare thermal RMS speeds (v_rms ~ sqrt(3kT/m)) of light 1H vs heavier 2D isotopes at exobase temperatures.`,
      `Consider how lighter species populate higher gravitational scale heights H = kT/(mg) near the exobase.`,
      `Account for Rayleigh distillation enriching the residual heavier isotope as light gas escapes to space.`,
      `Mass difference between H and D drives preferential light-H escape and D/H enrichment.`
    ];
    expectedKeywords.push('deuterium', 'fractionation', 'isotope', 'scale height', 'escape', 'ratio');
  } else if (isNanotech) {
    qText = `In ${cleanT} (${cleanS}), how does the chiral vector (n, m) determining ${focusTerm} control whether a single-walled carbon nanotube behaves as metallic or semiconducting?`;
    opts = [
      `When (n - m) is an integer multiple of 3 (including armchair n = m), the subbands cross at the Fermi level giving metallic conduction; otherwise a curvature- and diameter-dependent electronic bandgap opens`,
      `All zigzag nanotubes (m = 0) behave exclusively as wide-bandgap insulators regardless of lattice index n`,
      `Electronic bandgap scales directly proportionally with tube radius so larger-diameter tubes act as insulators`,
      `Chirality alters only thermal mass while having zero effect on graphene Brillouin zone slicing`
    ];
    modelAnswer = `Rolling a graphene sheet along chiral vector Ch = n*a1 + m*a2 imposes periodic boundary conditions on allowed k-states. Metallic conduction occurs when (n - m) mod 3 = 0 because allowed wavevectors intersect the K Dirac points; otherwise a semiconducting bandgap inversely proportional to diameter (~0.9 eV / d_nm) opens.`;
    explanation = `Option A is correct: zone-folding boundary conditions determine whether allowed k-lines intersect the Dirac K-points; metallic behavior holds when (n - m) mod 3 = 0, while others are semiconducting.`;
    hints = [
      `Consider how rolling a 2D graphene lattice into a cylinder discretizes circumferential electron wavevectors.`,
      `Recall the graphene Dirac cones at the K points of the hexagonal Brillouin zone.`,
      `Evaluate the divisibility condition on chiral indices (n - m) modulo 3.`,
      `Metallic conductivity occurs when (n - m) mod 3 = 0; otherwise an inverse-diameter bandgap opens.`
    ];
    expectedKeywords.push('chirality', 'chiral vector', 'bandgap', 'metallic', 'semiconducting', 'dirac');
  } else if (isDistributed) {
    qText = `In distributed consensus protocols (${cleanT}), why must every committed operation and leader election (${focusTerm}) obtain votes from a strict majority quorum of nodes?`;
    opts = [
      `Because any two majority quorums share at least one overlapping node, preventing split-brain conflicting decisions and preserving log consistency`,
      `Because majority quorums guarantee O(1) network latency regardless of geographical WAN distance`,
      `Because non-quorum follower nodes are permanently disconnected from participating in future terms`,
      `Because majority voting removes all need for persistent write-ahead storage or term numbers`
    ];
    modelAnswer = `Majority quorum intersection ensures that at least one node in a newly elected leader's quorum holds all previously committed log entries, preventing split-brain divergence across network partitions.`;
    explanation = `Option A is correct: by the pigeonhole principle, any two subsets of size > N/2 intersect in at least one node, guaranteeing log safety and preventing two conflicting leaders in the same term.`;
    hints = [
      `Apply the pigeonhole principle to two subsets of N cluster nodes, each containing at least floor(N/2) + 1 replicas.`,
      `Consider what happens if two network partitions could both independently elect a leader ("split-brain").`,
      `Think about how a new leader learns which log entries were already committed in prior terms.`,
      `Quorum intersection guarantees overlapping voters carry previously committed entries across terms.`
    ];
    expectedKeywords.push('quorum', 'leader election', 'majority', 'consistency', 'split-brain', 'consensus');
  } else if (isFluid) {
    qText = `In fluid mechanics (${cleanT}), what physical mechanism triggers ${focusTerm} along a solid surface exposed to a strong adverse pressure gradient (dp/dx > 0)?`;
    opts = [
      `Low-momentum fluid near the wall decelerates until wall shear stress drops to zero (du/dy|_wall = 0), causing flow reversal and wake detachment`,
      `High-momentum freestream fluid accelerates infinitely, lowering wall shear stress below ambient atmospheric pressure`,
      `Dynamic viscosity drops identically to zero in the viscous sublayer whenever Reynolds number increases`,
      `Favorable negative pressure gradient pulls reversed wake streamlines forward into laminar attachment`
    ];
    modelAnswer = `${focusTerm} occurs under an adverse pressure gradient (dp/dx > 0) when boundary-layer momentum cannot overcome rising downstream pressure, forcing du/dy at the wall to zero and initiating backflow and detached eddies.`;
    explanation = `Option A is correct: in an adverse pressure gradient, wall fluid loses kinetic energy through viscous shear until velocity gradient du/dy|_wall = 0 and flow separates from the surface.`;
    hints = [
      `Compare a favorable pressure gradient (dp/dx < 0) with an adverse pressure gradient (dp/dx > 0) along a curved surface.`,
      `Examine how viscous friction slows fluid particles closest to the no-slip wall.`,
      `Recall the exact kinematic condition at the separation point: wall shear stress tau_w = mu * (du/dy)|_wall = 0.`,
      `Beyond separation, backflow lifts the shear layer away from the body, enlarging pressure drag.`
    ];
    expectedKeywords.push('adverse pressure gradient', 'wall shear stress', 'flow reversal', 'no-slip', 'separation', 'momentum');
  } else if (isAero) {
    qText = `In compressible supersonic flow over a two-dimensional compression wedge (${focusTerm}), how do static pressure, Mach number, and stagnation pressure change across an attached oblique shock wave?`;
    opts = [
      `Static pressure increases and Mach number decreases (while remaining supersonic on the weak shock branch), whereas total stagnation pressure drops due to irreversible shock entropy generation`,
      `Static pressure decreases across the shock while total stagnation pressure increases proportionally with deflection angle`,
      `The flow accelerates isentropically through the shock wave with zero entropy change`,
      `Static temperature drops abruptly while flow Mach number jumps identically to zero regardless of wedge angle`
    ];
    modelAnswer = `Across an attached oblique shock in supersonic flow, normal momentum and energy jump conditions compress the fluid: static pressure, density, and temperature increase, Mach number drops (weak shock branch typically remains supersonic M2 > 1), and irreversible entropy rise reduces total stagnation pressure P02 < P01.`;
    explanation = `Option A is correct: oblique shock compression increases static pressure/temperature and reduces Mach number and stagnation pressure via irreversible entropy generation.`;
    hints = [
      `Apply conservation of mass, normal momentum, and energy across the normal velocity component Mn1 = M1 sin(beta).`,
      `Remember that only the velocity component normal to the oblique shock front jumps from supersonic to subsonic.`,
      `Consider the Second Law entropy increase Delta_s > 0 across any shock wave.`,
      `Entropy generation causes total stagnation pressure P02 to decrease relative to upstream P01 while static pressure p2 > p1 rises.`
    ];
    expectedKeywords.push('oblique shock', 'mach number', 'static pressure', 'stagnation pressure', 'entropy', 'deflection');
  } else if (isHydro) {
    const scenarios = [
      {
        q: `In urban hydrology, how does a stormwater detention basin attenuate peak downstream discharge during an intense storm hydrograph?`,
        o: [
          `By temporarily storing excess storm runoff volume and releasing it through an engineered outlet structure at a controlled outflow rate`,
          `By permanently infiltrating 100% of surface runoff into deep bedrock aquifers with zero surface discharge`,
          `By accelerating overland sheet flow velocity using smooth concrete channels to flush peak runoff downstream faster`,
          `By evaporating the entire storm volume instantaneously during peak rainfall intensity`
        ],
        ans: `A stormwater detention basin provides temporary storage volume that reduces peak outflow rate below peak inflow rate and delays the peak timing via a controlled outlet (orifice/weir/riser).`,
        h: [
          `Compare inflow hydrograph peak vs. outflow hydrograph peak using conservation of mass (I - O = dS/dt).`,
          `Recall that detention (dry) basins hold runoff temporarily and drain through a hydraulic outlet control.`,
          `Higher temporary storage S absorbs the peak surge so outflow O rises gradually.`,
          `Peak discharge attenuation occurs through controlled throttling via orifices or weirs.`
        ],
        kw: ['storage', 'outflow', 'hydrograph', 'attenuation', 'outlet', 'orifice']
      },
      {
        q: `Which hydrological routing equation governs stage-storage-discharge behavior in a stormwater detention basin?`,
        o: [
          `The continuity conservation equation I(t) - O(t) = dS/dt coupled with the outlet head-discharge rating curve`,
          `Darcy's steady saturated groundwater law without storage volume dependence`,
          `Manning's uniform open-channel equation assuming constant peak runoff velocity`,
          `Fourier's conductive diffusion equation with linear boundary temperature`
        ],
        ans: `Level-pool reservoir routing solves the continuity balance I(t) - O(t) = dS/dt together with the basin stage-storage curve and outlet stage-discharge curve.`,
        h: [
          `Consider conservation of water mass entering (inflow I) and leaving (outflow O) the basin.`,
          `Account for the rate of change of stored water volume dS/dt inside the basin.`,
          `Combine mass balance with hydraulic equations relating water depth (stage) to orifice/weir outflow.`,
          `The governing ODE is I(t) - O(t) = dS/dt.`
        ],
        kw: ['continuity', 'inflow', 'outflow', 'storage', 'routing', 'stage-discharge']
      }
    ];
    const pick = scenarios[idx % scenarios.length];
    qText = pick.q; opts = pick.o; modelAnswer = pick.ans; explanation = `Option A is correct: ${pick.ans}`; hints = pick.h; expectedKeywords.push(...pick.kw);
  } else if (isPolymer) {
    qText = `In ${cleanT}, what rheological mechanism explains ${focusTerm} when polymer melt exits a constricted capillary or extrusion die?`;
    opts = [
      `Elastic recovery of flow-oriented macromolecular chains upon stress relaxation outside the die wall, increasing extrudate cross-sectional area`,
      `Instantaneous thermal crystallization occurring before the melt exits the die lip`,
      `Complete Newtonian viscous dissipation that reduces the extrudate diameter strictly below die diameter`,
      `Chemical cross-linking decomposition triggered by zero wall shear stress`
    ];
    modelAnswer = `${focusTerm} arises because entangled polymer chains stretched by normal and shear stresses inside the die store elastic energy and recoil radially upon exit where wall constraint vanishes.`;
    explanation = `Option A is correct: Viscoelastic polymer melts store normal stress differences (N1) during confined shear/extensional flow; once unconfined at the die exit, elastic chain recovery causes lateral expansion (${focusTerm}).`;
    hints = [
      `Consider why viscoelastic polymer melts retain elastic "memory" of prior shear and extensional deformation.`,
      `Examine how coiled polymer macromolecules stretch and orient along streamlines inside the die land.`,
      `When the melt leaves the die wall boundary, the constraining radial stress disappears.`,
      `Entropy-driven recoil of oriented chains produces radial swelling of the extrudate.`
    ];
    expectedKeywords.push('viscoelastic', 'elastic recovery', 'shear', 'normal stress', 'chains');
  } else if (isRobotics) {
    qText = `In ${cleanT}, what primary estimation problem must ${focusTerm} solve when an autonomous robot navigates an unmapped environment using noisy odometry and sensor scans?`;
    opts = [
      `Jointly estimating the robot's sequential pose trajectory and consistent spatial landmark map while correcting cumulative drift via loop closure`,
      `Replacing all onboard inertial and LiDAR sensors with open-loop dead reckoning for infinite duration`,
      `Hardcoding fixed GPS coordinates offline prior to robot deployment`,
      `Eliminating probabilistic uncertainty by ignoring sensor measurement covariance matrices`
    ];
    modelAnswer = `${focusTerm} must jointly build a consistent map of unknown features while localizing the robot within that map, bounding cumulative odometry drift through loop closure and probabilistic filtering/graph optimization.`;
    explanation = `Option A is correct: Simultaneous localization and mapping couples pose estimation and landmark estimation because odometry error accumulates unless corrected by re-observing known landmarks (loop closure).`;
    hints = [
      `Note the circular dependency: an accurate map requires accurate robot poses, and localization requires a map.`,
      `Consider what happens to pure wheel odometry or IMU integration over long paths without external correction.`,
      `Identify how re-visiting previously mapped landmarks corrects accumulated pose drift.`,
      `Loop closure constraints enable joint probabilistic optimization of trajectory and map.`
    ];
    expectedKeywords.push('pose', 'map', 'odometry', 'drift', 'loop closure', 'uncertainty');
  } else if (isQuantumOrSupercond) {
    qText = `In ${cleanT}, what physical phenomenon characterizes ${focusTerm} when a material is cooled below its critical transition temperature T_c in a weak external magnetic field?`;
    opts = [
      `Active expulsion of magnetic flux lines from the bulk interior (Meissner effect) accompanied by zero DC electrical resistance and quantized fluxoids in units of Phi_0 = h / (2e)`,
      `Linear increase in Ohmic resistivity proportional to cooling below T_c due to lattice freezing`,
      `Spontaneous conversion of ferromagnetic domains into permanent insulating barriers`,
      `Complete disappearance of Planck's constant dependence in macroscopic superconducting loops`
    ];
    modelAnswer = `Below T_c, Cooper pairing yields macroscopic phase coherence: DC resistance vanishes, magnetic flux is expelled from the interior (Meissner effect), and trapped magnetic flux through a ring is quantized in multiples of Phi_0 = h / (2e).`;
    explanation = `Option A is correct: Superconductivity exhibits both zero resistance and the Meissner effect, while single-valued macroscopic Cooper-pair wavefunction phase forces magnetic flux quantization in units of h/(2e).`;
    hints = [
      `Recall the distinction between a hypothetical "perfect conductor" and a true superconductor (Meissner-Ochsenfeld effect).`,
      `Consider how electron Cooper pairs (charge 2e) form a coherent macroscopic quantum state below T_c.`,
      `Evaluate the consequence of single-valued phase winding around a closed superconducting loop.`,
      `Flux quantization occurs in integer multiples of the flux quantum Phi_0 = h / (2e).`
    ];
    expectedKeywords.push('meissner', 'critical temperature', 'cooper pairs', 'flux quantum', 'zero resistance');
  } else {
    // Do NOT synthesize generic template filler ("During transient operation...", "It enforces coupled conservation...").
    // Honest reporting ensures arbitrary topics without uploaded docs or verified domain knowledge cannot be masked by boilerplate.
    return {
      questionText: '',
      format: plannedFormat ? plannedFormat.charAt(0).toUpperCase() + plannedFormat.slice(1) : 'Theory',
      diagramSvg: null,
      isSourceBacked: false,
      insufficientKnowledge: true,
      error: 'INSUFFICIENT_TOPIC_KNOWLEDGE',
      message: `Insufficient verified academic evidence or syllabus subtopics for "${cleanS} -> ${cleanT}". Upload reference materials or specify narrower concepts.`
    };
  }

  return {
    questionText: qText,
    format: plannedFormat ? plannedFormat.charAt(0).toUpperCase() + plannedFormat.slice(1) : 'Theory',
    diagramSvg: plannedFormat === 'diagram' ? GenerateDiagramSvg(cleanS, cleanT, cleanC) : null,
    isSourceBacked: false,
    synthesizedItem: {
      id: `q_dyn_${Date.now()}_${idx}`,
      questionText: qText,
      format: plannedFormat ? plannedFormat.charAt(0).toUpperCase() + plannedFormat.slice(1) : 'Theory',
      bloomLevel: idx % 3 === 0 ? 'Understanding' : idx % 3 === 1 ? 'Application' : 'Analysis',
      options: opts,
      correctIndex: 0,
      modelAnswer,
      explanation,
      hints,
      expectedKeywords
    }
  };
}

/**
 * 7. TASK A: GenerateQuestion(context)
 * Generates an academically appropriate question text strictly grounded in context.
 */
export function GenerateQuestion(context) {
  const resolved = resolveAcademicContext(context);
  if (!resolved.valid) {
    return {
      questionText: 'Ambiguous or unassigned schedule context. Staff assignment or syllabus section required.',
      verifiedReference: null,
      error: resolved.error
    };
  }

  const { subjectName, topic, concept, questionType } = resolved;
  const plannedFormat = PlanQuestionFormat(subjectName, topic, questionType, context);

  // 1. Search Academic Registry (exact subject first, then word-boundary match)
  let regSubj = Object.values(ACADEMIC_REGISTRY).find(s => {
    const s1 = normalizeString(s.name);
    const s2 = normalizeString(subjectName);
    return s1 === s2;
  });
  if (!regSubj) {
    regSubj = Object.values(ACADEMIC_REGISTRY).find(s => {
      const s1 = normalizeString(s.name);
      const s2 = normalizeString(subjectName);
      const s1Clean = s1.replace(/[^a-z0-9]/gi, '');
      const s2Clean = s2.replace(/[^a-z0-9]/gi, '');
      if (s1Clean.length < 3 || s2Clean.length < 3) return false;
      const s1Regex = new RegExp('\\b' + s1Clean + '\\b', 'i');
      const s2Regex = new RegExp('\\b' + s2Clean + '\\b', 'i');
      return s1Regex.test(s2) || s2Regex.test(s1);
    });
  }
  if (regSubj) {
    const normTopic = normalizeString(topic);
    // 1. Try exact topic match first
    let regTopic = Object.values(regSubj.topics).find(t => normalizeString(t.name) === normTopic);
    // 2. Try prefix/suffix/keyword/concept match across registered subject topics
    if (!regTopic) {
      regTopic = Object.values(regSubj.topics).find(t => {
        const tNorm = normalizeString(t.name);
        const normConcept = normalizeString(concept);
        if (tNorm.includes(normTopic) || normTopic.includes(tNorm) ||
          (normTopic.includes('database') && tNorm.includes('database')) ||
          (normTopic.includes('deployment') && tNorm.includes('deployment')) ||
          (normTopic.includes('bioreactor') && tNorm.includes('bioreactor')) ||
          (normTopic.includes('frequency') && !normTopic.includes('modulation') && (tNorm.includes('bode') || tNorm.includes('frequency'))) ||
          (normConcept.includes('bode') && tNorm.includes('bode'))) {
          return true;
        }
        // Check if requested topic is actually a concept or subtopic key inside this topic (e.g. "QPSK", "Frequency Modulation", "PCM")
        return Object.entries(t.concepts || {}).some(([cKey, cObj]) => {
          const cNorm = normalizeString(cObj.name || cKey);
          return cNorm === normTopic ||
            (normTopic.length >= 3 && (cNorm.includes(normTopic) || normTopic.includes(cNorm))) ||
            (cObj.questions || []).some(q => (q.questionText || '').toLowerCase().includes(normTopic));
        });
      });
    }

    // 2b. Broad-Subject Granularity Expansion:
    // If topic is broad (e.g. "Communication" inside "Communication Engineering", "Biotechnology", "Core Topics"),
    // decompose across all syllabus subtopics/concepts rather than falling out to generic boilerplate!
    const normSubj = normalizeString(regSubj.name);
    const isBroadTopic = !regTopic && (
      normTopic === normSubj ||
      (normTopic.length >= 4 && normSubj.includes(normTopic)) ||
      normTopic.includes('core topics') ||
      normTopic === 'general' ||
      normTopic === 'fundamentals' ||
      /^(?:curriculum topic|core concept|general academic curriculum|sample topic|default topic|unassigned|placeholder|general topic|assigned topic|custom topic)$/i.test(String(topic || '').trim())
    );

    if (isBroadTopic) {
      const subtopicPool = [];
      for (const tObj of Object.values(regSubj.topics || {})) {
        for (const cObj of Object.values(tObj.concepts || {})) {
          for (const q of (cObj.questions || [])) {
            subtopicPool.push({ subtopicName: tObj.name, conceptName: cObj.name, q });
          }
        }
      }
      const normConcept = normalizeString(concept);
      const filteredPool = subtopicPool.filter(({ q }) => {
        if (context.seenQuestionIds && context.seenQuestionIds.has(q.id)) return false;
        if (context.seenFingerprints && context.seenFingerprints.has(q.id)) return false;
        return true;
      });

      if (filteredPool.length > 0) {
        const idxHint = Math.max(0, (context.index ? context.index - 1 : (context.questionNumber ? context.questionNumber - 1 : 0)));
        // Prefer concept match if explicitly specified cleanly, else rotate smoothly across subtopics
        let chosen = filteredPool.find(item =>
          normConcept && normConcept !== normTopic &&
          (normalizeString(item.conceptName).includes(normConcept) || normalizeString(item.subtopicName).includes(normConcept))
        );
        if (!chosen && plannedFormat !== 'theory' && plannedFormat !== 'mcq') {
          chosen = filteredPool.find(item => (item.q.format || '').toLowerCase() === plannedFormat);
        }
        if (!chosen) {
          chosen = filteredPool[idxHint % filteredPool.length];
        }
        return {
          questionText: chosen.q.questionText,
          verifiedReference: chosen.q,
          resolvedSubtopic: chosen.subtopicName,
          resolvedConcept: chosen.conceptName,
          format: chosen.q.format || 'Theory',
          diagramSvg: chosen.q.diagramSvg || null,
          diagramCaption: chosen.q.diagramCaption || null,
          numericalDetails: chosen.q.numericalDetails || null
        };
      }
    }

    if (regTopic) {
      const normConcept = normalizeString(concept);
      let regConcept = Object.values(regTopic.concepts).find(c => {
        const cNorm = normalizeString(c.name);
        return cNorm === normConcept || cNorm.includes(normConcept) || normConcept.includes(cNorm);
      });
      if (!regConcept) {
        regConcept = Object.values(regTopic.concepts).find(c => {
          const cNorm = normalizeString(c.name);
          return (normConcept.includes('normal') && cNorm.includes('normal')) ||
            (normConcept.includes('rollback') && (cNorm.includes('rollback') || cNorm.includes('deploy') || cNorm.includes('drift'))) ||
            (normConcept.includes('oxygen') && cNorm.includes('oxygen')) ||
            (normConcept.includes('qpsk') && cNorm.includes('qpsk')) ||
            (normConcept.includes('eigen') && cNorm.includes('eigen')) ||
            (normConcept.includes('steriliz') && cNorm.includes('steriliz')) ||
            (normConcept.includes('bode') && cNorm.includes('bode'));
        });
      }
      
      // If concept was not found in this topic, search other topics in this subject for matching concept
      if (!regConcept) {
        for (const otherTopic of Object.values(regSubj.topics)) {
          const found = Object.values(otherTopic.concepts).find(c => {
            const cNorm = normalizeString(c.name);
            return cNorm.includes(normConcept) || normConcept.includes(cNorm) ||
              (normConcept.includes('qpsk') && cNorm.includes('qpsk')) ||
              (normConcept.includes('normal') && cNorm.includes('normal'));
          });
          if (found) {
            regConcept = found;
            break;
          }
        }
      }

      if (!regConcept) {
        regConcept = Object.values(regTopic.concepts)[0];
      }

      if (regConcept && regConcept.questions?.length > 0) {
        // Priority 1a: Check if questionText specifically matches concept or refined subtopic keywords
        const normReqTopic = normalizeString(context.requestedTopic || topic);
        let matched = regConcept.questions.find(q => {
          const qTextLower = String(q.questionText || '').toLowerCase();
          if (normConcept.includes('rollback') && (qTextLower.includes('rollback') || qTextLower.includes('canary'))) return true;
          if (normConcept.includes('drift') && qTextLower.includes('drift')) return true;
          if (normConcept.includes('validation') && qTextLower.includes('validation gate')) return true;
          if (normReqTopic && normReqTopic !== normalizeString(regTopic.name) && qTextLower.includes(normReqTopic)) return true;
          return false;
        });

        // Priority 1b: Check options and explanation if question text didn't match
        if (!matched) {
          matched = regConcept.questions.find(q => {
            const combined = (q.questionText + ' ' + (q.options || []).join(' ') + ' ' + (q.explanation || '')).toLowerCase();
            if (normConcept.includes('rollback') && (combined.includes('rollback') || combined.includes('canary'))) return true;
            if (normConcept.includes('drift') && combined.includes('drift')) return true;
            return false;
          });
        }

        // Priority 2: Check matching format
        if (!matched && plannedFormat !== 'theory' && plannedFormat !== 'mcq') {
          matched = regConcept.questions.find(q => {
            if (plannedFormat === 'numerical') return q.format === 'Numerical';
            if (plannedFormat === 'diagram') return q.format === 'Diagram';
            if (plannedFormat === 'scenario') return q.format === 'Scenario';
            if (plannedFormat === 'comparison') return q.format === 'Comparison';
            return false;
          });
        }

        // Priority 3: Fall back to question by index or first matching question
        if (!matched) {
          const idx = (context.index ? context.index - 1 : (context.questionNumber ? context.questionNumber - 1 : 0)) % regConcept.questions.length;
          matched = regConcept.questions[idx] || regConcept.questions.find(q => q.type === 'mcq') || regConcept.questions[0];
        }

        // Deduplication against seenQuestionIds & seenFingerprints
        if (matched && context.seenQuestionIds && context.seenQuestionIds.has(matched.id)) {
          const unseen = regConcept.questions.find(q => !context.seenQuestionIds.has(q.id));
          if (unseen) {
            matched = unseen;
          } else {
            // Find in other concepts of the same topic
            let topicUnseen = null;
            for (const oc of Object.values(regTopic.concepts)) {
              topicUnseen = oc.questions.find(q => !context.seenQuestionIds.has(q.id));
              if (topicUnseen) break;
            }
            if (!topicUnseen && context.allowSiblingSubtopics !== false) {
              // Check sibling syllabus topics inside the same authoritative subject
              for (const siblingTop of Object.values(regSubj.topics || {})) {
                for (const sc of Object.values(siblingTop.concepts || {})) {
                  topicUnseen = (sc.questions || []).find(q => !context.seenQuestionIds.has(q.id));
                  if (topicUnseen) break;
                }
                if (topicUnseen) break;
              }
            }
            if (topicUnseen) {
              matched = topicUnseen;
            } else {
              return {
                questionText: '',
                verifiedReference: null,
                exhausted: true,
                error: 'INSUFFICIENT_QUESTION_DIVERSITY',
                message: `All unique validated questions for "${regSubj.name} -> ${regTopic.name}" have already been delivered in this session.`
              };
            }
          }
        }

        return {
          questionText: matched.questionText,
          verifiedReference: matched,
          resolvedSubtopic: regTopic.name,
          resolvedConcept: regConcept.name,
          format: matched.format || 'Theory',
          diagramSvg: matched.diagramSvg || null,
          diagramCaption: matched.diagramCaption || null,
          numericalDetails: matched.numericalDetails || null
        };
      }
    }
  }

  // 2. Concrete Concept-Grounded & Domain-Adaptive Synthesis for custom / staff-defined topics
  const customBuilt = synthesizeCustomGroundedPackage({
    subjectName,
    topic,
    concept,
    plannedFormat: context.format ? context.format.toLowerCase() : plannedFormat,
    context
  });

  if (customBuilt.insufficientKnowledge || !customBuilt.questionText) {
    return {
      questionText: '',
      verifiedReference: null,
      insufficientKnowledge: true,
      error: customBuilt.error || 'INSUFFICIENT_TOPIC_KNOWLEDGE',
      message: customBuilt.message
    };
  }

  return {
    questionText: customBuilt.questionText,
    verifiedReference: customBuilt.isSourceBacked ? customBuilt.synthesizedItem : null,
    synthesizedItem: customBuilt.synthesizedItem,
    format: customBuilt.format || 'Theory',
    numericalDetails: null,
    diagramSvg: customBuilt.diagramSvg || null
  };
}

/**
 * 8. TASK B: GenerateOptions(question, context)
 * Generates 4 distinct, plausible, grammatically consistent options.
 */
export function GenerateOptions(question, context) {
  const resolved = resolveAcademicContext(context);
  const itemRef = question.verifiedReference || question.synthesizedItem;

  if (itemRef?.options) {
    return [...itemRef.options];
  }

  const cleanC = resolved.concept.replace(/\([^)]*\)/g, '').trim();
  const cleanT = resolved.topic.trim();

  if (question.format === 'Scenario') {
    return [
      `The system adjusts its state variables dynamically to maintain equilibrium within safe operating limits for ${cleanC}`,
      `The system exhibits unbounded open-loop divergence because feedback regulation is completely absent`,
      `The operating parameters collapse instantaneously to zero, terminating all system activity`,
      `The system output remains totally invariant regardless of any magnitude of perturbation in ${cleanT}`
    ];
  }

  const correctOpt = `It establishes the formal analytical relationship coupling input parameters to dynamic response for ${cleanC}`;
  const distractor1 = `It predicts that increasing the input parameter produces an inverted reciprocal response across all operating ranges`;
  const distractor2 = `It treats the system as a static open-loop process, ignoring dynamic state transitions in ${cleanT}`;
  const distractor3 = `It assumes ideal lossless operation without accounting for dissipative losses or boundary impedance`;

  return [correctOpt, distractor1, distractor2, distractor3];
}

/**
 * 9. TASK C: GenerateAnswerKey(question, options, context)
 * Assigns verified correct index and reference.
 */
export function GenerateAnswerKey(question, options, context) {
  const itemRef = question.verifiedReference || question.synthesizedItem;
  if (typeof itemRef?.correctIndex === 'number') {
    const origCorrectText = itemRef.options[itemRef.correctIndex];
    const newIdx = options.indexOf(origCorrectText);
    return {
      correctIndex: newIdx !== -1 ? newIdx : 0,
      verifiedAnswerText: origCorrectText || options[0]
    };
  }
  return {
    correctIndex: 0,
    verifiedAnswerText: options[0]
  };
}

/**
 * 10. TASK D: GenerateExplanation(question, answer, context)
 * Generates scientifically valid explanation supporting the correct answer.
 */
export function GenerateExplanation(question, answer, context) {
  const itemRef = question.verifiedReference || question.synthesizedItem;
  if (itemRef?.explanation) {
    return itemRef.explanation;
  }

  const resolved = resolveAcademicContext(context);
  return `The correct answer accurately models the governing relationship and dynamic state transitions of ${resolved.concept} in ${resolved.topic}. The distractor options incorrectly assume unphysical lossless conditions, inverted parameter dependencies, or total absence of dynamic feedback.`;
}

/**
 * 11. TASK E: GenerateHint(question, answer, context, hintLevel, previousHints)
 * Generates progressive 4-tier hints specifically for the question.
 */
export function GenerateHint(question = {}, answer = '', context = {}, hintLevel = 1, previousHints = []) {
  const itemRef = question.verifiedReference || question.synthesizedItem;
  const candidateHints = Array.isArray(itemRef?.hints) && itemRef.hints.length > 0
    ? itemRef.hints
    : (Array.isArray(question.hints) && question.hints.length > 0 ? question.hints : null);
  if (candidateHints) {
    const idx = Math.min(Math.max(0, hintLevel - 1), candidateHints.length - 1);
    return candidateHints[idx];
  }

  // Construct strictly question-specific hints from the active item's own target, rubric, equations, or keywords
  const resolved = resolveAcademicContext(context);
  const concept = question.concept || resolved.concept || '';
  const formula = question.numericalDetails?.formula || question.assessmentTarget?.governingRelations?.[0] || '';
  const rubricVals = question.rubric && typeof question.rubric === 'object'
    ? Object.values(question.rubric).map(v => String(v || '').trim()).filter(Boolean)
    : [];
  const kw = Array.isArray(question.expectedKeywords) ? question.expectedKeywords.filter(Boolean).slice(0, 3) : [];
  const qSnippet = String(question.questionText || question.text || '').replace(/\s+/g, ' ').slice(0, 95);

  switch (hintLevel) {
    case 1:
      return `Targeted Recall (${concept}): Anchor your analysis on the key terms [${kw.join(', ') || concept}] tested in "${qSnippet}".`;
    case 2:
      return formula
        ? `Relevant Connection (${concept}): Connect the given inputs using the governing equation ${formula}.`
        : rubricVals[0]
          ? `Relevant Connection (${concept}): Connect the question conditions to ${rubricVals[0]}`
          : `Relevant Connection (${concept}): Determine how changing ${kw[0] || concept} directly constrains ${kw[1] || resolved.topic}.`;
    case 3:
      return rubricVals[1]
        ? `Reasoning Direction (${concept}): Execute the analytical step — ${rubricVals[1]}`
        : `Reasoning Direction (${concept}): Trace step-by-step how ${question.learningObjective || question.assessmentTarget?.learningObjective || qSnippet} resolves the unknown quantity.`;
    case 4:
      return rubricVals[2]
        ? `Near-Solution Guidance (${concept}): Final check — ${rubricVals[2]}`
        : question.explanation
          ? `Near-Solution Guidance (${concept}): Cross-check against the constraint: ${String(question.explanation).slice(0, 115)}`
          : `Near-Solution Guidance (${concept}): Verify units, sign conventions, and boundary limits for ${formula || kw[0] || concept}.`;
    default:
      return `Targeted Guidance (${concept}): Verify the analytical link between ${kw.join(' and ') || concept} in this problem.`;
  }
}

/**
 * 12. TASK F: EvaluateResponse(question, expectedAnswer, rubric, studentResponse)
 * Evaluates student answer with deterministic scoring.
 */
export function EvaluateResponse(question, expectedAnswer, rubric = {}, studentResponse = '') {
  if (question.type === 'mcq') {
    const selectedIdx = typeof studentResponse === 'number' ? studentResponse : parseInt(studentResponse, 10);
    const isCorrect = selectedIdx === question.correctIndex;
    return {
      isCorrect,
      score: isCorrect ? 100 : 0,
      status: isCorrect ? 'Correct' : 'Needs Improvement',
      feedback: isCorrect
        ? 'Accurate technical answer selected. Demonstrates robust conceptual understanding.'
        : `Option selected does not match the validated answer key. Review governing principles of ${question.concept || 'the topic'}.`
    };
  }

  // Descriptive text answer evaluation
  const resp = String(studentResponse || '').toLowerCase().trim();
  if (resp.length < 10) {
    return {
      isCorrect: false,
      score: 15,
      status: 'Needs Improvement',
      feedback: 'Response is too brief to evaluate technical depth. Detail the governing mechanisms.'
    };
  }

  const keywords = question.expectedKeywords || ['mechanism', 'principle', 'operation'];
  const matched = keywords.filter(kw => resp.includes(kw.toLowerCase()));
  const coverageRatio = matched.length / Math.max(1, keywords.length);

  let score = 50;
  if (coverageRatio >= 0.5) score = 85;
  if (coverageRatio >= 0.8) score = 95;
  if (coverageRatio < 0.25) score = 40;

  return {
    isCorrect: score >= 70,
    score,
    status: score >= 80 ? 'Correct' : score >= 50 ? 'Partially Correct' : 'Needs Improvement',
    feedback: `Identified ${matched.length}/${keywords.length} key technical concepts (${matched.join(', ') || 'none'}). Evaluated against academic rubric.`
  };
}

/**
 * Task F2: GenerateFollowUp(question, studentResponse, evaluation, context)
 * Generates an adaptive oral follow-up question locked to the active concept.
 */
export function GenerateFollowUp(question, studentResponse = '', evaluation = {}, context = {}) {
  const resolved = resolveAcademicContext(context);
  const targetConcept = question.concept || resolved.concept;
  const targetTopic = question.topic || resolved.topic;
  return `How would changing the operating parameters in ${targetTopic} alter the primary response of ${targetConcept}?`;
}

/**
 * 13. TASK G: ValidateQuestion(questionPackage, context)
 * Quality gate for academic grounding, distinct options, and consistency.
 */
export function ValidateQuestion(questionPackage = {}, context = {}) {
  const errors = [];
  const warnings = [];
  const gateDiagnostics = {
    gateA: { passed: true, message: 'Gate A (Context Integrity): Verified.' },
    gateB: { passed: true, message: 'Gate B (Technical Meaning): Verified.' },
    gateC: { passed: true, message: 'Gate C (Question Quality): Verified.' },
    gateD: { passed: true, message: 'Gate D (Answer-Key Correctness): Verified.' },
    gateE: { passed: true, message: 'Gate E (MCQ Integrity): Verified.' },
    gateF: { passed: true, message: 'Gate F (Hint & Explanation Integrity): Verified.' },
    gateG: { passed: true, message: 'Gate G (Duplicate Detection): Verified.' },
    gateH: { passed: true, message: 'Gate H (Media Integrity): Verified.' },
    gateI: { passed: true, message: 'Gate I (Novelty): Verified.' },
    gateJ: { passed: true, message: 'Gate J (Assessment Integrity): Verified.' }
  };
  let failedGate = null;

  const failGate = (gateKey, gateName, message) => {
    gateDiagnostics[gateKey] = { passed: false, message: `${gateName}: ${message}` };
    if (!failedGate) failedGate = gateName;
    errors.push(message);
  };

  const qText = String(questionPackage.questionText || '');
  const qSubj = String(questionPackage.subject || '').trim();
  const qTopic = String(questionPackage.topic || '').trim();
  const qConcept = String(questionPackage.concept || '').trim();

  // ----------------------------------------------------
  // GATE A: CONTEXT INTEGRITY & PLACEHOLDER REJECTION
  // ----------------------------------------------------
  const BANNED_PLACEHOLDERS = [
    'Curriculum Topic', 'Core Concept', 'Sample Topic', 'Default Topic',
    'Unassigned', 'All Key Concepts', 'Placeholder', 'Core Theoretical Principles',
    'Universal Discipline', 'General Academic Curriculum', 'Assigned Topic'
  ];

  for (const ph of BANNED_PLACEHOLDERS) {
    const phLower = ph.toLowerCase();
    if (qSubj.toLowerCase() === phLower || qTopic.toLowerCase() === phLower || qConcept.toLowerCase() === phLower) {
      failGate('gateA', 'Gate A (Context Integrity)', `Placeholder label "${ph}" detected in question academic metadata.`);
      break;
    }
    if (qText.includes(ph)) {
      failGate('gateA', 'Gate A (Context Integrity)', `Question text contains banned placeholder "${ph}".`);
      break;
    }
  }

  const expectedSubj = String(context.subjectName || context.subject || '').trim().toLowerCase();
  const lowerQSubj = qSubj.toLowerCase();
  const sameRegisteredSubject = expectedSubj && lowerQSubj && Object.entries(ACADEMIC_REGISTRY).some(([sKey, sObj]) => {
    const keyNorm = sKey.replace(/_/g, ' ').toLowerCase();
    const nameNorm = String(sObj.name || '').toLowerCase();
    const matchesExpected = expectedSubj === keyNorm || expectedSubj === nameNorm || nameNorm.includes(expectedSubj);
    const matchesQuestion = lowerQSubj === keyNorm || lowerQSubj === nameNorm || nameNorm.includes(lowerQSubj);
    return matchesExpected && matchesQuestion;
  });
  if (expectedSubj && lowerQSubj && expectedSubj !== lowerQSubj && !lowerQSubj.includes(expectedSubj) && !expectedSubj.includes(lowerQSubj) && !sameRegisteredSubject) {
    failGate('gateA', 'Gate A (Context Integrity)', `Context Integrity Error: Question subject "${qSubj}" does not match authoritative context "${context.subjectName || context.subject}".`);
  }

  // ----------------------------------------------------
  // GATE B: TECHNICAL MEANING & BANNED BOILERPLATE
  // ----------------------------------------------------
  const bannedBoilerplatePhrases = [
    'What operational mechanism and governing constraints define the function of',
    'Core Theoretical Foundations, Dynamic Principles, and Governing Invariants',
    'Core Theoretical Foundations',
    'Dynamic Principles, and Governing Invariants',
    'verified operational relationship and governing constraints',
    'secondary transient artifact',
    'inverts the parameter scaling relationship',
    'establishes the formal analytical relationship coupling input parameters',
    'defines the functional role of',
    'What operational mechanism defines',
    'What governing constraints determine',
    'What foundational principles explain',
    'What dynamic relationship governs',
    'Which verified operational relationship',
    'operates completely detached from the physical dynamics',
    'forces instantaneous saturation with zero damping',
    'The sensor measurements remain completely static and invariant',
    'In the rigorous scientific analysis of',
    'rigorous scientific analysis',
    'fundamental conservation law and governing relationship establishes dynamic equilibrium',
    'governing relationship establishes dynamic equilibrium',
    'zero thermodynamic or computational cost',
    'uncalibrated stochastic divergence',
    'operates completely detached from any boundary constraints',
    'Governing Conservation Equations and Analytical Formulations',
    'Foundational Principles, Definitions & Structural Axioms',
    'Core Theoretical Framework',
    'Operational purpose and governing significance',
    'Universal Discipline',
    'Foundational Mechanism',
    'Direct Formulation',
    'Structural Axioms',
    'governs operational performance',
    'operational performance',
    '[Foundational Reinforcement]',
    'Foundational Reinforcement',
    '[Advanced Synthesis & Edge Analysis]',
    'Reviewing the underlying causal mechanism',
    'What fundamental mechanism or governing principle characterizes',
    'how does the foundational principle of',
    'an unexpected transient deviation is observed under nominal boundary conditions',
    'In Communication Engineering, how does the foundational principle',
    'govern system behavior and physical or mathematical constraints',
    'which key criterion distinguishes its governing behavior from conventional alternative methods',
    'foundational conservation law or rate formulation establishes the governing equation',
    'What core technical principle governs the implementation',
    'What fundamental mechanism governs operational performance',
    'What is the foundational principle of this subject',
    'Which structural framework determines system behaviour',
    'governing quantitative relations of',
    'explain the core mechanism of',
    'what are the fundamental principles of',
    'describe the governing principles of',
    'explain the basic functioning of',
    'what fundamental principle defines the theoretical basis and operational behavior',
    'scaling an input baseline of',
    'coordinates closed-loop stability across the primary signal path',
    'what behavioral regime is observed as excitation exceeds the linear threshold',
    'automated telemetry registers an anomalous 40% performance drop',
    'minimum required design capacity',
    '[Content_Types]',
    'schemas.openxmlformats.org'
  ];

  // Broad-subject parroting guard (e.g. "Explain the core mechanism of Communication." without specific concepts/tasks)
  const lowerCleanQ = qText.toLowerCase().trim();
  if (/^(?:explain|describe|outline|state|discuss|what\s+(?:are|is))\s+(?:the\s+)?(?:core|basic|fundamental|governing|primary|general|main)\s+(?:mechanism|principles?|functioning|concepts?|theory|framework|basis|operation)\s+of\s+[a-z0-9\s,&/-]{3,65}[.?!]?$/i.test(lowerCleanQ)) {
    failGate('gateB', 'Gate B (Technical Meaning)', 'Question merely parrots a broad subject/topic name in a generic template instead of testing a concrete academic concept or task.');
  }

  for (const phrase of bannedBoilerplatePhrases) {
    if (qText.toLowerCase().includes(phrase.toLowerCase())) {
      failGate('gateB', 'Gate B (Technical Meaning)', `Question text contains banned generic boilerplate: "${phrase}".`);
      break;
    }
  }

  if (Array.isArray(questionPackage.options)) {
    const bannedOptionPhrases = [
      'secondary transient artifact',
      'inverts the parameter scaling relationship',
      'establishes the formal analytical relationship coupling input parameters',
      'predicts that increasing the input parameter produces an inverted reciprocal response',
      'treats the system as a static open-loop process, ignoring dynamic state transitions',
      'assumes ideal lossless operation without accounting for dissipative losses',
      'operates completely detached from the physical dynamics',
      'forces instantaneous saturation with zero damping',
      'The sensor measurements remain completely static and invariant',
      'verified operational relationship and governing constraints',
      'Core Theoretical Foundations',
      'zero thermodynamic or computational cost',
      'uncalibrated stochastic divergence',
      'operates completely detached from any boundary constraints',
      'passive measurement baseline',
      'isolates external environmental noise',
      'damping threshold',
      'primary transfer mechanism and equilibrium response',
      'foundational mechanism and operational constraints',
      'arbitrary assumption that has no physical or mathematical relevance',
      'contradicts fundamental scientific laws and is rejected in practice',
      'operates with zero consideration of boundary parameters',
      'unbounded internal energy creation with zero thermodynamic dissipation',
      're-calibrating operating variables restores nominal equilibrium',
      'independent invariant parameter that disregards the physical constraints',
      'zero dissipative loss or impedance across boundaries',
      'zero impedance across all system interfaces',
      'uncalibrated random noise source without deterministic analytical structure',
      'ignores state variable progression, leading to uncontrolled open-loop divergence',
      'characteristic functional behavior, state transitions, and governing parameters',
      'instantaneously vanish under nominal excitation',
      'transfer rate for',
      'postulate that internal mass and energy spontaneously originate',
      'elimination of all spatial coordinates and temporal derivatives',
      'assumption that boundary conditions exert zero mathematical influence',
      'spontaneous reduction of operating temperatures to absolute zero',
      'instantaneous conversion of electrical or algorithmic state data into pure physical mass',
      'dynamic equilibrium state established under static load',
      'it defines deterministic transfer functions and boundary relationships',
      'it assumes static open-loop behavior with non-responsive operational thresholds',
      'it enforces coupled conservation and constitutive constraints',
      'primary operational mechanism governing topic dynamics',
      '[Content_Types]',
      'schemas.openxmlformats.org'
    ];

    questionPackage.options.forEach((opt, idx) => {
      const optStr = String(opt || '').toLowerCase();
      for (const phrase of bannedOptionPhrases) {
        if (optStr.includes(phrase.toLowerCase())) {
          failGate('gateB', 'Gate B (Technical Meaning)', `Option ${idx + 1} contains banned boilerplate phrase: "${phrase}".`);
          break;
        }
      }
    });
  }

  // Cross-discipline quarantine
  const qLower = qText.toLowerCase();
  const subjLower = String(questionPackage.subject || context.subjectName || context.subject || '').toLowerCase();
  const topicLower = String(questionPackage.topic || context.topic || context.scheduledTopic || '').toLowerCase();

  const isCommContext = subjLower.includes('communication') || topicLower.includes('modulation') || topicLower.includes('gmsk') || topicLower.includes('pcm') || topicLower.includes('transmission line');
  const isCSContext = subjLower.includes('computer science') || subjLower.includes('dsa') || topicLower.includes('operating system') || topicLower.includes('database') || topicLower.includes('algorithm') || topicLower.includes('kruskal') || topicLower.includes('hashing');

  const conceptLower = qConcept.toLowerCase();

  if (isCommContext) {
    const invalidCommPhrases = [
      'conservation law', 'dynamic equilibrium', 'mass flux', 'dissipated work', 'thermodynamic dissipation',
      'governing conservation equations', 'internal mass and energy', 'bioreactor', 'oxygen transfer',
      'aerobic', 'fermentation', 'kla', 'sparged', 'culture broth', 'dissolved oxygen'
    ];
    if (conceptLower.includes('oxygen transfer') || conceptLower.includes('bioreactor') || conceptLower.includes('sterilization')) {
      failGate('gateB', 'Gate B (Technical Meaning)', `Cross-discipline violation: Communication Engineering cannot assess Biotechnology concept "${qConcept}".`);
    }
    for (const phrase of invalidCommPhrases) {
      if (qLower.includes(phrase)) {
        failGate('gateB', 'Gate B (Technical Meaning)', `Cross-discipline violation: Communication Engineering context contains unrelated physical phrase "${phrase}".`);
        break;
      }
    }
    if (Array.isArray(questionPackage.options)) {
      questionPackage.options.forEach((opt, idx) => {
        const oLower = String(opt || '').toLowerCase();
        for (const phrase of invalidCommPhrases) {
          if (oLower.includes(phrase)) {
            failGate('gateB', 'Gate B (Technical Meaning)', `Cross-discipline violation: Communication Engineering option ${idx + 1} contains unrelated phrase "${phrase}".`);
            break;
          }
        }
      });
    }
  }

  if (isCSContext) {
    const invalidCsPhrases = [
      'conservation law', 'dynamic equilibrium', 'mass flux', 'thermodynamic dissipation',
      'bioreactor', 'oxygen transfer', 'kla', 'internal mass and energy'
    ];
    for (const phrase of invalidCsPhrases) {
      if (qLower.includes(phrase)) {
        failGate('gateB', 'Gate B (Technical Meaning)', `Cross-discipline violation: Computer Science context contains unrelated physical phrase "${phrase}".`);
        break;
      }
    }
  }

  if (subjLower.includes('biotechnology') || topicLower.includes('bioreactor') || topicLower.includes('oxygen transfer')) {
    const csKeywords = [
      'operating system', 'virtual memory', 'demand paging', 'cpu scheduling', 'deadlock', 'page table',
      'file system', 'inode', 'bode plot', 'gain margin', 'phase margin', 'qpsk', 'modulation',
      'database normalization', 'bcnf', 'eigenvalue', 'electric vehicle', 'ev battery', 'powertrain',
      'regenerative braking', 'inverter', 'motor drive', 'internal combustion', 'internet', 'tcp/ip',
      'routing protocol', 'packet switching', 'nuclear', 'radioactive'
    ];
    for (const kw of csKeywords) {
      if (qLower.includes(kw)) {
        failGate('gateB', 'Gate B (Technical Meaning)', `Cross-discipline violation: Biotechnology context contains CS/EE keyword "${kw}".`);
        break;
      }
    }
  }

  const isMotorDriveContext = subjLower.includes('electrical') || topicLower.includes('motor') || topicLower.includes('drive') || topicLower.includes('induction');
  if (isMotorDriveContext) {
    const invalidMotorPhrases = [
      'bioreactor', 'oxygen transfer', 'kla', 'fermentation', 'sparged', 'culture broth',
      'demand paging', 'virtual memory', 'page table', 'bcnf', 'packet switching'
    ];
    for (const phrase of invalidMotorPhrases) {
      if (qLower.includes(phrase)) {
        failGate('gateB', 'Gate B (Technical Meaning)', `Cross-discipline violation: Motor Drive context contains unrelated phrase "${phrase}".`);
        break;
      }
    }
    if (Array.isArray(questionPackage.options)) {
      questionPackage.options.forEach((opt, idx) => {
        const oLower = String(opt || '').toLowerCase();
        for (const phrase of invalidMotorPhrases) {
          if (oLower.includes(phrase)) {
            failGate('gateB', 'Gate B (Technical Meaning)', `Cross-discipline violation: Motor Drive option ${idx + 1} contains unrelated phrase "${phrase}".`);
            break;
          }
        }
      });
    }
  }

  const isShaftDesignContext = topicLower.includes('shaft') || (subjLower.includes('mechanical') && topicLower.includes('machine design'));
  if (isShaftDesignContext) {
    const invalidShaftPhrases = [
      'bioreactor', 'oxygen transfer', 'kla', 'fermentation', 'sparged', 'culture broth',
      'demand paging', 'virtual memory', 'page table', 'bcnf', 'packet switching',
      'qpsk', 'carrier phase', 'modulation order', 'bode plot', 'gain margin'
    ];
    for (const phrase of invalidShaftPhrases) {
      if (qLower.includes(phrase)) {
        failGate('gateB', 'Gate B (Technical Meaning)', `Cross-discipline violation: Shaft Design context contains unrelated phrase "${phrase}".`);
        break;
      }
    }
    if (Array.isArray(questionPackage.options)) {
      questionPackage.options.forEach((opt, idx) => {
        const oLower = String(opt || '').toLowerCase();
        for (const phrase of invalidShaftPhrases) {
          if (oLower.includes(phrase)) {
            failGate('gateB', 'Gate B (Technical Meaning)', `Cross-discipline violation: Shaft Design option ${idx + 1} contains unrelated phrase "${phrase}".`);
            break;
          }
        }
      });
    }
  }

  const isStrengthOfMaterialsContext = topicLower.includes('strength of materials') || topicLower.includes('bending stress');
  if (isStrengthOfMaterialsContext) {
    const invalidSomPhrases = [
      'bioreactor', 'oxygen transfer', 'kla', 'fermentation', 'sparged', 'culture broth',
      'demand paging', 'virtual memory', 'page table', 'bcnf', 'packet switching',
      'qpsk', 'carrier phase', 'modulation order', 'bode plot', 'gain margin'
    ];
    for (const phrase of invalidSomPhrases) {
      if (qLower.includes(phrase)) {
        failGate('gateB', 'Gate B (Technical Meaning)', `Cross-discipline violation: Strength of Materials context contains unrelated phrase "${phrase}".`);
        break;
      }
    }
    if (Array.isArray(questionPackage.options)) {
      questionPackage.options.forEach((opt, idx) => {
        const oLower = String(opt || '').toLowerCase();
        for (const phrase of invalidSomPhrases) {
          if (oLower.includes(phrase)) {
            failGate('gateB', 'Gate B (Technical Meaning)', `Cross-discipline violation: Strength of Materials option ${idx + 1} contains unrelated phrase "${phrase}".`);
            break;
          }
        }
      });
    }
  }

  // ----------------------------------------------------
  // GATE C: QUESTION QUALITY, CLARITY & TOPIC GROUNDING
  // ----------------------------------------------------
  const trimmedQ = qText.trim();
  if (!qText || trimmedQ.length < 20) {
    failGate('gateC', 'Gate C (Question Quality)', 'Question text is missing, empty, or shorter than 20 characters.');
  } else {
    if (!/[?.!:\)\]]$/.test(trimmedQ)) {
      failGate('gateC', 'Gate C (Question Quality)', 'Question text must conclude with proper punctuation (e.g., "?", ".", or ":").');
    }
    if (/\$\{[^}]*\}|\bundefined\b|\bNaN\b|\[object Object\]/.test(trimmedQ)) {
      failGate('gateC', 'Gate C (Question Quality)', 'Question text contains unparsed template variable or interpolation leak.');
    }

    // Cross-Domain Specificity / Reusability Check (reject if swapping topic/subject leaves an empty generic shell)
    const DOMAIN_SHELL_STOPWORDS = new Set([
      'what', 'which', 'how', 'why', 'explain', 'describe', 'define', 'discuss', 'analyze',
      'evaluate', 'determine', 'calculate', 'compare', 'contrast', 'identify', 'state', 'outline',
      'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'when', 'where', 'does',
      'role', 'purpose', 'importance', 'significance', 'fundamental', 'basic', 'core', 'main',
      'primary', 'key', 'essential', 'general', 'overall', 'principle', 'principles', 'mechanism',
      'mechanisms', 'framework', 'system', 'systems', 'process', 'processes', 'operation',
      'operational', 'behavior', 'behaviour', 'performance', 'efficiency', 'stability',
      'application', 'applications', 'concept', 'concepts', 'theory', 'theoretical', 'model',
      'models', 'method', 'methods', 'technique', 'design', 'analysis', 'factor', 'factors',
      'parameter', 'parameters', 'variable', 'variables', 'constraint', 'constraints',
      'relationship', 'relationships', 'component', 'components', 'structure', 'function',
      'functional', 'dynamics', 'invariant', 'invariants', 'engineering', 'science', 'domain',
      'discipline', 'subject', 'topic', 'field', 'context', 'based', 'using', 'within', 'across',
      'between', 'during', 'under', 'affect', 'affects', 'influence', 'govern', 'governs', 'governing'
    ]);
    let maskedQ = trimmedQ;
    [qSubj, qTopic, qConcept].filter(s => s && s.length >= 3).forEach(lbl => {
      const esc = lbl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      maskedQ = maskedQ.replace(new RegExp(`\\b${esc}\\b`, 'gi'), '<TOPIC>');
    });
    const genericShellRe = /^(?:what|which|explain|describe|outline|state|discuss|how|why)\s+(?:is|are|does|do)?\s*(?:the\s+)?(?:fundamental|core|basic|primary|main|key|essential|general|underlying|governing|operational)\s+(?:role|purpose|significance|importance|principle|principles|mechanism|mechanisms|framework|functioning|function|behavior|concept|theory|basis)\s+(?:of\s+)?<TOPIC>(?:\s+(?:in|for|within)\s+(?:this\s+)?(?:subject|topic|domain|discipline|engineering|science|systems?|applications?|practice))?[?.!]?$/i;
    const labelSet = new Set(`${qSubj} ${qTopic}`.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 3));
    const qTokens = trimmedQ.toLowerCase().split(/[^a-z0-9_]+/).filter(w => w.length >= 3);
    const domainSpecificTokens = qTokens.filter(w => !DOMAIN_SHELL_STOPWORDS.has(w) && !labelSet.has(w));
    const hasEquationsOrUnits = /[=<>≈≠≤≥^√∑∫∂]/.test(trimmedQ) ||
      /\b\d+(?:\.\d+)?\s*(?:V|mV|kV|A|mA|Hz|kHz|MHz|GHz|W|mW|uW|kW|rad\/s|rpm|N|Nm|Pa|kPa|MPa|GPa|s|ms|us|ns|L|mL|mg\/L|mol|M|mM|bits?|kbps|Mbps|dB|%)\b/i.test(trimmedQ) ||
      Boolean(questionPackage.diagramSvg) || Boolean(questionPackage.numericalDetails);
    if (genericShellRe.test(maskedQ) || (!hasEquationsOrUnits && domainSpecificTokens.length < 2 && qTokens.length <= 22)) {
      failGate('gateC', 'Gate C (Question Quality)', 'Specificity Gate failed: Question uses a domain-agnostic shell that could be reused across unrelated subjects without technical substance.');
    }
  }

  if (questionPackage.format === 'Diagram') {
    if (!questionPackage.diagramSvg || !questionPackage.diagramSvg.includes('<svg') || !questionPackage.diagramSvg.includes('</svg>')) {
      failGate('gateC', 'Gate C (Question Quality)', 'Diagram format question is missing valid SVG diagram code.');
    }
  }

  // ----------------------------------------------------
  // GATE D: TECHNICAL CORRECTNESS & NUMERICAL CALCULATION
  // ----------------------------------------------------
  if (questionPackage.type === 'mcq' || (Array.isArray(questionPackage.options) && questionPackage.options.length > 0)) {
    if (typeof questionPackage.correctIndex !== 'number' || questionPackage.correctIndex < 0 || questionPackage.correctIndex > 3) {
      failGate('gateD', 'Gate D (Answer-Key Correctness)', `Invalid correctIndex: ${questionPackage.correctIndex}. Must be an integer 0, 1, 2, or 3.`);
    } else if (Array.isArray(questionPackage.options)) {
      const correctOpt = questionPackage.options[questionPackage.correctIndex];
      if (!correctOpt || String(correctOpt).trim().length === 0) {
        failGate('gateD', 'Gate D (Answer-Key Correctness)', 'Option at correctIndex is empty or undefined.');
      }
    }
  }

  if (questionPackage.format === 'Numerical') {
    const numVal = VerifyNumericalCalculation(questionPackage);
    if (!numVal.valid) {
      failGate('gateD', 'Gate D (Answer-Key Correctness)', numVal.errors.join('; '));
    }
  }

  // ----------------------------------------------------
  // GATE E: MCQ INTEGRITY, DISTINGUISHABILITY & OPTION QUALITY
  // ----------------------------------------------------
  if (questionPackage.type === 'mcq') {
    if (!Array.isArray(questionPackage.options) || questionPackage.options.length !== 4) {
      failGate('gateE', 'Gate E (MCQ Integrity)', `MCQ must have exactly 4 options (found ${questionPackage.options?.length || 0}).`);
    } else {
      const trimmedOpts = questionPackage.options.map(o => String(o || '').trim());
      // 1. Min length
      if (trimmedOpts.some(o => o.length < 3)) {
        failGate('gateE', 'Gate E (MCQ Integrity)', 'One or more MCQ options are too short (< 3 characters) or empty.');
      }
      // 2. Exact duplicates
      const uniqueOpts = new Set(trimmedOpts.map(o => o.toLowerCase()));
      if (uniqueOpts.size !== 4) {
        failGate('gateE', 'Gate E (MCQ Integrity)', 'MCQ contains duplicate options.');
      }
      // 3. Paraphrase detection (Jaccard similarity > 0.88 on non-trivial words without distinct numbers)
      for (let i = 0; i < trimmedOpts.length; i++) {
        for (let j = i + 1; j < trimmedOpts.length; j++) {
          const numsI = (trimmedOpts[i].match(/\d+(\.\d+)?/g) || []).join(',');
          const numsJ = (trimmedOpts[j].match(/\d+(\.\d+)?/g) || []).join(',');
          if (numsI && numsJ && numsI !== numsJ) {
            continue; // Distinct quantitative values / parameter options
          }
          const wordsI = new Set(trimmedOpts[i].toLowerCase().split(/\s+/).filter(w => w.length > 2));
          const wordsJ = new Set(trimmedOpts[j].toLowerCase().split(/\s+/).filter(w => w.length > 2));
          if (wordsI.size > 3 && wordsJ.size > 3) {
            const intersection = [...wordsI].filter(x => wordsJ.has(x)).length;
            const union = new Set([...wordsI, ...wordsJ]).size;
            const jaccard = intersection / union;
            if (jaccard > 0.88) {
              failGate('gateE', 'Gate E (MCQ Integrity)', `Options ${i + 1} and ${j + 1} are trivial paraphrases of each other (similarity ${(jaccard * 100).toFixed(0)}%).`);
            }
          }
        }
      }
      // 4. Balanced length check (avoid conspicuously long giveaway option)
      if (typeof questionPackage.correctIndex === 'number' && questionPackage.correctIndex >= 0 && questionPackage.correctIndex < 4) {
        const correctOpt = trimmedOpts[questionPackage.correctIndex];
        const distractorLengths = trimmedOpts.filter((_, idx) => idx !== questionPackage.correctIndex).map(o => o.length);
        const avgDistractorLen = distractorLengths.reduce((a, b) => a + b, 0) / distractorLengths.length;
        if (avgDistractorLen >= 5 && correctOpt.length > avgDistractorLen * 3.0 && correctOpt.length > 60) {
          failGate('gateE', 'Gate E (MCQ Integrity)', `Correct option length (${correctOpt.length}) is conspicuously longer than distractors (avg ${avgDistractorLen.toFixed(0)}), creating a predictable pattern.`);
        }
      }
      // 5. Option does not repeat question text verbatim
      const qWords = new Set(String(questionPackage.questionText || '').toLowerCase().split(/\s+/).filter(w => w.length > 3));
      if (qWords.size > 5) {
        for (let i = 0; i < trimmedOpts.length; i++) {
          const optWords = trimmedOpts[i].toLowerCase().split(/\s+/).filter(w => w.length > 3);
          const matchedWords = optWords.filter(w => qWords.has(w)).length;
          if (optWords.length > 4 && matchedWords / optWords.length > 0.85) {
            failGate('gateE', 'Gate E (MCQ Integrity)', `Option ${i + 1} repeats the question text instead of answering it.`);
          }
        }
      }
    }
  }

  // ----------------------------------------------------
  // GATE F: HINT & EXPLANATION INTEGRITY
  // ----------------------------------------------------
  if (!Array.isArray(questionPackage.hints) || questionPackage.hints.length < 4) {
    failGate('gateF', 'Gate F (Hint & Explanation Integrity)', `Expected 4-tier progressive hints (found ${questionPackage.hints?.length || 0}).`);
  } else {
    const hintTrimmed = questionPackage.hints.map(h => String(h).trim().toLowerCase());
    const uniqueHints = new Set(hintTrimmed);
    if (uniqueHints.size < questionPackage.hints.length) {
      failGate('gateF', 'Gate F (Hint & Explanation Integrity)', 'Repeated hints detected: hints contain duplicate entries.');
    }

    // Anti-leak check for Tiers 1-3
    if (questionPackage.type === 'mcq' && Array.isArray(questionPackage.options) && typeof questionPackage.correctIndex === 'number') {
      const correctText = String(questionPackage.options[questionPackage.correctIndex] || '').toLowerCase().trim();
      questionPackage.hints.forEach((h, i) => {
        const lowerH = String(h).toLowerCase();
        if (correctText.length > 8 && lowerH.includes(correctText)) {
          failGate('gateF', 'Gate F (Hint & Explanation Integrity)', `Hint level ${i + 1} leaks the full correct answer.`);
        }
      });
    }
  }

  if (!questionPackage.explanation || String(questionPackage.explanation).trim().length < 20) {
    failGate('gateF', 'Gate F (Hint & Explanation Integrity)', 'Explanation is missing or shorter than 20 characters.');
  } else {
    const expl = String(questionPackage.explanation).toLowerCase();
    if (expl.includes('The correct response accurately states the governing operational role') ||
        expl.includes('Alternative choices describe passive measurement baselines') ||
        expl.includes('Alternative choices introduce non-physical assumptions') ||
        expl.includes('complete variable decay') ||
        expl.includes('infinite conductivity')) {
      failGate('gateF', 'Gate F (Hint & Explanation Integrity)', 'Explanation contains banned generic template phrasing.');
    }
    if (questionPackage.type === 'mcq' && typeof questionPackage.correctIndex === 'number') {
      const otherLetters = ['option a', 'option b', 'option c', 'option d'].filter((_, i) => i !== questionPackage.correctIndex);
      if (expl.includes('is correct') && otherLetters.some(ol => expl.includes(ol + ' is correct'))) {
        failGate('gateF', 'Gate F (Hint & Explanation Integrity)', 'Contradictory explanation: mentions an incorrect option as correct.');
      }
    }
  }

  // ----------------------------------------------------
  // GATE G: DUPLICATE DETECTION & FINGERPRINTING
  // ----------------------------------------------------
  if (context.seenQuestionIds && questionPackage.id && context.seenQuestionIds.has(questionPackage.id)) {
    failGate('gateG', 'Gate G (Duplicate Detection)', `Question ID "${questionPackage.id}" duplicates a question already presented in this session.`);
  }

  if (context.seenFingerprints && questionPackage.semanticFingerprint && context.seenFingerprints.has(questionPackage.semanticFingerprint)) {
    failGate('gateG', 'Gate G (Duplicate Detection)', `Semantic fingerprint matches a question already presented in this session.`);
  }

  // ----------------------------------------------------
  // GATE H: MEDIA & DIAGRAM RELEVANCE INTEGRITY
  // ----------------------------------------------------
  if (questionPackage.diagramSvg) {
    if (typeof questionPackage.diagramSvg !== 'string' || !questionPackage.diagramSvg.includes('<svg') || !questionPackage.diagramSvg.includes('</svg>')) {
      failGate('gateH', 'Gate H (Media Integrity)', 'Visual question format requires valid SVG diagram code.');
    } else {
      const svgLower = questionPackage.diagramSvg.toLowerCase();
      const captionLower = String(questionPackage.diagramCaption || '').toLowerCase();
      const combinedSvg = `${svgLower} ${captionLower}`;

      // Cross-discipline diagram validation: reject unrelated equipment schematics
      if (isCommContext && (combinedSvg.includes('bioreactor') || combinedSvg.includes('gas bubble') || combinedSvg.includes('oxygen transfer') || combinedSvg.includes('liquid film'))) {
        failGate('gateH', 'Gate H (Media Integrity)', 'Cross-discipline diagram violation: Bioreactor oxygen-transfer schematic cannot be attached to Communication Engineering.');
      } else if (isMotorDriveContext && (combinedSvg.includes('bioreactor') || combinedSvg.includes('gas bubble') || combinedSvg.includes('oxygen transfer'))) {
        failGate('gateH', 'Gate H (Media Integrity)', 'Cross-discipline diagram violation: Bioreactor diagram cannot be attached to Motor Drive.');
      } else if (isCSContext && (combinedSvg.includes('bioreactor') || combinedSvg.includes('gas bubble') || combinedSvg.includes('oxygen transfer'))) {
        failGate('gateH', 'Gate H (Media Integrity)', 'Cross-discipline diagram violation: Bioreactor diagram cannot be attached to Computer Science.');
      } else if (subjLower.includes('biotechnology') && (combinedSvg.includes('qpsk') || combinedSvg.includes('constellation') || combinedSvg.includes('induction motor') || combinedSvg.includes('bode plot'))) {
        failGate('gateH', 'Gate H (Media Integrity)', 'Cross-discipline diagram violation: Electronics/control diagram cannot be attached to Biotechnology.');
      }
    }
  } else if (questionPackage.format === 'Diagram' || questionPackage.format === 'Graph') {
    failGate('gateH', 'Gate H (Media Integrity)', 'Visual question format requires valid SVG diagram code.');
  }

  // ----------------------------------------------------
  // GATE I: NOVELTY & SESSION DEDUPLICATION
  // ----------------------------------------------------
  if (context.seenQuestionIds && questionPackage.id && context.seenQuestionIds.has(questionPackage.id)) {
    failGate('gateI', 'Gate I (Novelty)', `Question ID "${questionPackage.id}" duplicates a question already presented in this session.`);
  }

  // ----------------------------------------------------
  // GATE J: ASSESSMENT INTEGRITY
  // ----------------------------------------------------
  if (questionPackage.difficulty) {
    const validDiffs = ['Beginner', 'Intermediate', 'Advanced', 'Foundation', 'Proficient'];
    const cleanDiff = String(questionPackage.difficulty).split('/')[0].trim();
    if (!validDiffs.some(vd => cleanDiff.toLowerCase().includes(vd.toLowerCase()))) {
      failGate('gateJ', 'Gate J (Assessment Integrity)', `Invalid difficulty level: "${questionPackage.difficulty}".`);
    }
  }
  if (questionPackage.bloomLevel) {
    const validBlooms = ['Remembering', 'Understanding', 'Application', 'Analysis', 'Evaluation', 'Creation'];
    if (!validBlooms.some(vb => String(questionPackage.bloomLevel).toLowerCase().includes(vb.toLowerCase()))) {
      failGate('gateJ', 'Gate J (Assessment Integrity)', `Invalid Bloom taxonomy level: "${questionPackage.bloomLevel}".`);
    }
  }

  return {
    valid: errors.length === 0,
    failedGate,
    gates: gateDiagnostics,
    gateDiagnostics,
    errors,
    warnings
  };
}

export function invalidateDefectiveQuestionCaches(records = []) {
  const quarantined = [];
  const valid = [];

  records.forEach(item => {
    const qText = String(item.questionText || '');
    const hasDefect = qText.includes('Foundational Mechanism') ||
      qText.includes('Direct Formulation') ||
      qText.includes('Core Theoretical Framework') ||
      qText.includes('Structural Axioms') ||
      qText.includes('operational performance') ||
      qText.includes('Foundational Reinforcement') ||
      qText.includes('[Foundational Reinforcement]') ||
      qText.includes('[Advanced Synthesis & Edge Analysis]') ||
      qText.includes('Reviewing the underlying causal mechanism') ||
      qText.includes('What fundamental mechanism or governing principle characterizes') ||
      qText.includes('how does the foundational principle of') ||
      qText.includes('Core Theoretical Principles') ||
      qText.includes('In Communication Engineering, how does the foundational principle') ||
      (Array.isArray(item.options) && item.options.some(o => {
        const s = String(o);
        return s.includes('passive measurement baseline') ||
          s.includes('damping threshold') ||
          s.includes('unbounded internal energy creation') ||
          s.includes('re-calibrating operating variables restores nominal equilibrium');
      }));

    if (hasDefect) {
      quarantined.push({
        id: item.id || 'unknown',
        reason: 'Contained deprecated generic template phrasing',
        quarantinedAt: new Date().toISOString()
      });
    } else {
      valid.push(item);
    }
  });

  return { valid, quarantined };
}

/**
 * 14. MASTER END-TO-END QUESTION PACKAGE GENERATOR
 * Generates verified, multi-format academic question packages across all disciplines.
 */
export function GenerateAcademicQuestionPackage(context = {}) {
  let ctx = context;
  if (typeof context === 'string') {
    const topicArg = arguments[1] || context;
    const optArg = arguments[2] && typeof arguments[2] === 'object' ? arguments[2] : {};
    ctx = { subjectName: context, topic: topicArg, ...optArg };
  }

  // Handle batch generation when count > 1 is requested directly on GenerateAcademicQuestionPackage
  if (ctx.count && typeof ctx.count === 'number' && ctx.count > 1) {
    const targetCount = Math.max(1, Math.min(50, ctx.count));
    const packages = [];
    const seenQuestionIds = ctx.seenQuestionIds instanceof Set 
      ? new Set(ctx.seenQuestionIds) 
      : new Set(Array.isArray(ctx.seenQuestionIds) ? ctx.seenQuestionIds : []);
    const seenFingerprints = ctx.seenFingerprints instanceof Set 
      ? new Set(ctx.seenFingerprints) 
      : new Set(Array.isArray(ctx.seenFingerprints) ? ctx.seenFingerprints : []);

    for (let i = 0; i < targetCount; i++) {
      const singlePkg = GenerateAcademicQuestionPackage({
        ...ctx,
        count: 1,
        index: i + 1,
        totalCount: targetCount,
        seenQuestionIds,
        seenFingerprints
      });
      if (singlePkg.valid) {
        seenQuestionIds.add(singlePkg.id);
        if (singlePkg.semanticFingerprint) seenFingerprints.add(singlePkg.semanticFingerprint);
        seenFingerprints.add(normalizeString(singlePkg.questionText).slice(0, 60));
        packages.push(singlePkg);
      }
    }

    if (packages.length > 0) {
      return {
        ...packages[0],
        questions: packages,
        count: packages.length,
        totalCount: targetCount,
        valid: packages.every(p => p.valid)
      };
    }
  }

  // Handle Exclusive Source Mode ("Uploaded Material Only")
  if (ctx.exclusiveSourceOnly) {
    const hasSource = (ctx.sourceBlueprint && ctx.sourceBlueprint.sourcePassages?.length > 0) ||
                      (ctx.referencePassages && ctx.referencePassages.length > 0);
    if (!hasSource) {
      return {
        valid: false,
        error: 'INSUFFICIENT_SOURCE_EVIDENCE',
        message: 'Uploaded reference material does not contain validated evidence for this topic. In exclusive source mode, questions cannot be generated without validated source content.',
        validation: { valid: false, errors: ['No validated source passages available in exclusive source mode.'] }
      };
    }
  }

  const resolved = resolveAcademicContext(ctx);
  resolved.seenQuestionIds = ctx.seenQuestionIds || ctx.seenIds || null;
  resolved.seenFingerprints = ctx.seenFingerprints || null;
  resolved.documentContext = ctx.documentContext || '';
  resolved.referencePassages = ctx.referencePassages || null;
  resolved.referenceEvidence = ctx.referenceEvidence || null;
  resolved.sourceBlueprint = ctx.sourceBlueprint || null;
  resolved.customKnowledge = ctx.customKnowledge || null;
  resolved.index = ctx.index;
  resolved.questionNumber = ctx.questionNumber;
  resolved.format = ctx.format || null;
  resolved.allowSiblingSubtopics = ctx.allowSiblingSubtopics;
  if (!resolved.valid) {
    return {
      valid: false,
      error: resolved.error,
      message: resolved.message,
      validation: { valid: false, errors: [resolved.message] }
    };
  }

  const maxAttempts = 3;
  let lastPackage = null;
  let lastValidation = null;

  let lastError = null;
  let lastErrorMsg = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    // Step 1: Generate Question & Planned Format
    const qData = GenerateQuestion(resolved);
    if (qData?.exhausted || qData?.insufficientKnowledge || !qData?.questionText) {
      lastError = qData?.error || 'INSUFFICIENT_TOPIC_KNOWLEDGE';
      lastErrorMsg = qData?.message || `Insufficient validated academic content for "${resolved.subjectName} -> ${resolved.topic}".`;
      break;
    }

    // Step 2: Generate Options
    let options = null;
    let correctIndex = null;
    let distractorRationales = null;
    let optionsRationale = null;
    const isText = resolved.questionType === 'text' || resolved.questionType === 'descriptive';
    const isMcq = !isText;

    if (isMcq) {
      const rawOptions = GenerateOptions(qData, resolved);
      if (rawOptions && Array.isArray(rawOptions) && rawOptions.length === 4) {
        // Shuffle options using Fisher-Yates while preserving correctIndex and distractor rationales
        const itemRef = qData.verifiedReference || qData.synthesizedItem;
        const origCorrect = itemRef?.correctIndex ?? 0;
        const refRationales = itemRef?.distractorRationales || [];
        const indexed = rawOptions.map((opt, i) => {
          const foundRef = refRationales.find(r => r.index === i) || refRationales[i];
          return {
            text: opt,
            isCorrect: i === origCorrect,
            rationaleObj: foundRef || {
              index: i,
              isCorrect: i === origCorrect,
              type: i === origCorrect ? 'Correct Answer' : (i % 2 === 1 ? 'Plausible Misconception' : 'Reasoning Error'),
              rationale: i === origCorrect
                ? `Accurately identifies the foundational governing principle and operative constraints of ${resolved.concept}.`
                : `Plausible distractor reflecting common student error or adjacent mechanism in ${resolved.topic}.`
            }
          };
        });
        for (let j = indexed.length - 1; j > 0; j--) {
          const k = Math.floor(Math.random() * (j + 1));
          [indexed[j], indexed[k]] = [indexed[k], indexed[j]];
        }
        options = indexed.map(item => item.text);
        correctIndex = indexed.findIndex(item => item.isCorrect);
        if (correctIndex === -1) correctIndex = 0;
        distractorRationales = indexed.map((item, newIdx) => ({
          index: newIdx,
          optionText: item.text,
          isCorrect: item.isCorrect,
          type: item.rationaleObj?.type || (item.isCorrect ? 'Correct Answer' : 'Plausible Distractor'),
          rationale: item.rationaleObj?.rationale || 'Distractor based on conceptual misconception.'
        }));
        optionsRationale = distractorRationales.map(r => `${r.type}: ${r.rationale}`);
      }
    }

    const itemMetaRef = qData.verifiedReference || qData.synthesizedItem;

    // Step 3: Generate Answer Key & Model Answer
    const modelAnswer = isMcq
      ? (options ? options[correctIndex] : null)
      : (itemMetaRef?.modelAnswer || `Comprehensive technical analysis of ${resolved.concept} in ${resolved.topic}.`);

    // Step 4: Generate Explanation
    let explanation = GenerateExplanation(qData, modelAnswer, resolved);
    if (isMcq && typeof correctIndex === 'number') {
      const letters = ['Option A', 'Option B', 'Option C', 'Option D'];
      const chosenLetter = letters[correctIndex];
      explanation = explanation.replace(/Option [A-D] is correct/i, `${chosenLetter} is correct`);
    }

    // Step 5: Generate Progressive Hints (Levels 1 to 4)
    const hints = [1, 2, 3, 4].map(lvl => GenerateHint(qData, modelAnswer, resolved, lvl));

    // Step 6: Extract Universal Concepts (15 Categories)
    const conceptAnalysis = ExtractUniversalConcepts(resolved.subjectName, resolved.topic, resolved);

    const questionPackage = {
      id: qData.verifiedReference?.id || `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      subject: resolved.subjectName,
      subjectId: resolved.subjectId,
      topic: resolved.topic,
      subtopic: qData.resolvedSubtopic || resolved.topic,
      concept: qData.resolvedConcept || resolved.concept,
      learningObjective: resolved.learningObjective,
      type: isMcq ? 'mcq' : 'text',
      questionType: resolved.questionType,
      format: qData.format || 'Theory',
      difficulty: resolved.difficulty,
      academicLevel: resolved.academicLevel,
      bloomLevel: itemMetaRef?.bloomLevel || (isMcq ? 'Understanding' : 'Application'),
      questionText: qData.questionText,
      options,
      correctIndex,
      distractorRationales,
      optionsRationale,
      modelAnswer,
      explanation,
      hints,
      diagramSvg: qData.diagramSvg || null,
      diagramCaption: qData.diagramCaption || null,
      numericalDetails: qData.numericalDetails || null,
      calculationData: qData.numericalDetails ? {
        ...qData.numericalDetails,
        stepByStepSolution: qData.numericalDetails.stepByStep || qData.numericalDetails.stepByStepSolution || ''
      } : null,
      conceptAnalysis,
      expectedKeywords: itemMetaRef?.expectedKeywords || [resolved.concept.toLowerCase(), resolved.topic.toLowerCase(), 'mechanism', 'analysis'],
      rubric: qData.verifiedReference?.rubric || {
        'Technical Accuracy': '50% for core concept articulation',
        'Analytical Rigor': '50% for governing relations and boundary constraints'
      },
      verifiedReference: Boolean(qData.verifiedReference),
      sourceReference: ctx.sourceReference ||
        (ctx.sourceBlueprint?.sourcePassages?.[0] ? {
          document: ctx.sourceBlueprint.sourcePassages[0].sourceDocument,
          page: ctx.sourceBlueprint.sourcePassages[0].pageNumber,
          section: ctx.sourceBlueprint.sourcePassages[0].sectionHeading,
          citation: ctx.sourceBlueprint.primaryCitation
        } : (ctx.referencePassages?.[0] ? {
          document: ctx.referencePassages[0].sourceDocument || ctx.referencePassages[0].sourceFile,
          page: ctx.referencePassages[0].pageNumber || ctx.referencePassages[0].page,
          section: ctx.referencePassages[0].sectionHeading || ctx.referencePassages[0].section,
          citation: ctx.referencePassages[0].citation || `${ctx.referencePassages[0].sourceDocument || ctx.referencePassages[0].sourceFile}, Page ${ctx.referencePassages[0].pageNumber || 1}`
        } : null)),
      semanticFingerprint: qData.verifiedReference?.semanticFingerprint || `fp_${(qData.verifiedReference?.id || (resolved.concept + '_' + (qData.format || 'theory') + '_' + (qData.questionText || '').slice(0, 35))).toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      attemptNumber: attempt
    };

    // Step 7: Validate Complete Package
    const validation = ValidateQuestion(questionPackage, resolved);
    questionPackage.validation = validation;
    questionPackage.valid = validation.valid;

    if (validation.valid) {
      return questionPackage;
    }

    if (questionPackage.id) {
      if (!resolved.seenQuestionIds) resolved.seenQuestionIds = new Set();
      resolved.seenQuestionIds.add(questionPackage.id);
    }
    lastPackage = questionPackage;
    lastValidation = validation;
  }

  // All attempts failed. Try to retrieve only a validated question matching exact subject, topic, concept from registry
  if (resolved.isRegisteredInCurriculum) {
    const sObj = Object.values(ACADEMIC_REGISTRY).find(s => normalizeString(s.name) === normalizeString(resolved.subjectName));
    const tObj = sObj && Object.values(sObj.topics).find(t => normalizeString(t.name) === normalizeString(resolved.topic));
    const cObj = tObj && Object.values(tObj.concepts).find(c => normalizeString(c.name) === normalizeString(resolved.concept));
    const fallbackQ = cObj?.questions?.[0];
    if (fallbackQ) {
      const fallbackPkg = {
        id: fallbackQ.id,
        subject: resolved.subjectName,
        subjectId: resolved.subjectId,
        topic: resolved.topic,
        concept: resolved.concept,
        learningObjective: cObj.learningObjective,
        type: fallbackQ.type || 'mcq',
        format: fallbackQ.format || 'Theory',
        difficulty: fallbackQ.difficulty || resolved.difficulty,
        bloomLevel: fallbackQ.bloomLevel || 'Understanding',
        questionText: fallbackQ.questionText,
        options: fallbackQ.options ? [...fallbackQ.options] : null,
        correctIndex: fallbackQ.correctIndex ?? 0,
        distractorRationales: fallbackQ.distractorRationales || (fallbackQ.options ? fallbackQ.options.map((opt, i) => ({
          index: i,
          optionText: opt,
          isCorrect: i === (fallbackQ.correctIndex ?? 0),
          type: i === (fallbackQ.correctIndex ?? 0) ? 'Correct Answer' : 'Plausible Distractor',
          rationale: i === (fallbackQ.correctIndex ?? 0)
            ? `Accurate technical formulation for ${resolved.concept}.`
            : `Plausible distractor in ${resolved.topic}.`
        })) : null),
        optionsRationale: (fallbackQ.distractorRationales || (fallbackQ.options ? fallbackQ.options.map((opt, i) => ({
          type: i === (fallbackQ.correctIndex ?? 0) ? 'Correct Answer' : 'Plausible Distractor',
          rationale: i === (fallbackQ.correctIndex ?? 0) ? `Accurate formulation for ${resolved.concept}.` : `Plausible distractor in ${resolved.topic}.`
        })) : [])).map(r => `${r.type}: ${r.rationale}`),
        modelAnswer: fallbackQ.modelAnswer,
        explanation: fallbackQ.explanation,
        hints: fallbackQ.hints ? [...fallbackQ.hints] : [],
        diagramSvg: fallbackQ.diagramSvg || null,
        numericalDetails: fallbackQ.numericalDetails || null,
        verifiedReference: true,
        valid: true
      };
      const v = ValidateQuestion(fallbackPkg, resolved);
      if (v.valid) {
        fallbackPkg.validation = v;
        return fallbackPkg;
      }
    }
  }

  // All attempts failed or topic lacked non-repetitive grounded content: return honest recoverable error (never fabricate filler)
  return {
    id: `q_ungrounded_${Date.now()}`,
    subject: resolved.subjectName,
    subjectId: resolved.subjectId,
    topic: resolved.topic,
    concept: resolved.concept,
    learningObjective: resolved.learningObjective,
    questionText: '',
    options: null,
    hints: [],
    verifiedReference: false,
    sourceReference: null,
    valid: false,
    error: lastError || lastValidation?.failedGate || 'INSUFFICIENT_TOPIC_KNOWLEDGE',
    message: lastErrorMsg || (lastValidation?.errors && lastValidation.errors[0]) || `Unable to generate a non-repetitive, validated question for "${resolved.subjectName} -> ${resolved.topic}". Please specify concrete syllabus subtopics or upload approved reference material.`,
    validation: lastValidation || {
      valid: false,
      failedGate: 'gateB',
      errors: [lastErrorMsg || 'Insufficient validated academic evidence or unique question diversity.']
    }
  };
}
