// scripts/benchmark_local_models.mjs
// Benchmarks installed Ollama models on representative offline Viva Analyzer question-generation tasks.
// Run directly on target Windows machine with Ollama running at http://127.0.0.1:11434.

const OLLAMA_URL = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';
const CANDIDATES = ['llama3.2:1b', 'llama3.2:latest', 'llama3:latest'];

const TASKS = [
  {
    name: 'Technical MCQ + Calculation (VLSI CMOS Inverter)',
    prompt: `Subject: VLSI Design | Topic: CMOS Inverter | Concept: Dynamic Switching Power
Return STRICT JSON:
{
  "concept": "Dynamic Switching Power",
  "learningObjective": "Compute dynamic switching power P_dyn = alpha * C_L * V_DD^2 * f",
  "questionText": "Question with concrete parameters and units",
  "type": "mcq",
  "options": ["Opt A", "Opt B", "Opt C", "Opt D"],
  "correctIndex": 0,
  "hints": ["Hint 1", "Hint 2", "Hint 3", "Hint 4"],
  "modelAnswer": "Worked numerical answer with units"
}`
  },
  {
    name: 'Open-World Discovery + Concept Question (Biochemistry)',
    prompt: `Subject: Biochemistry | Topic: Allosteric Enzyme Regulation | Concept: Cooperativity & Hill Coefficient
Return STRICT JSON:
{
  "concept": "Cooperativity & Hill Coefficient",
  "learningObjective": "Distinguish sigmoidal allosteric kinetics from hyperbolic Michaelis-Menten curves",
  "questionText": "Concrete biochemistry question without generic topic substitution",
  "type": "mcq",
  "options": ["Opt A", "Opt B", "Opt C", "Opt D"],
  "correctIndex": 0,
  "hints": ["Hint 1", "Hint 2", "Hint 3", "Hint 4"],
  "modelAnswer": "Explanation referencing R/T state transitions"
}`
  }
];

async function runBenchmark() {
  const tagsRes = await fetch(`${OLLAMA_URL}/api/tags`);
  const tags = await tagsRes.json();
  const installed = new Map((tags.models || []).map(m => [m.name, m]));

  const results = [];
  for (const model of CANDIDATES) {
    if (!installed.has(model)) {
      results.push({ model, installed: false });
      continue;
    }
    const sizeGb = ((installed.get(model).size || 0) / (1024 ** 3)).toFixed(2);
    const taskRuns = [];
    for (const t of TASKS) {
      const start = Date.now();
      let ok = false;
      let validJson = false;
      let has4Opts = false;
      let has4Hints = false;
      let error = null;
      try {
        const res = await fetch(`${OLLAMA_URL}/api/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            prompt: t.prompt,
            stream: false,
            format: 'json',
            options: { temperature: 0.3, num_ctx: 2048, num_predict: 500 }
          })
        });
        const data = await res.json();
        ok = res.ok;
        const parsed = JSON.parse(data.response || '{}');
        validJson = Boolean(parsed.questionText && parsed.questionText.length > 20);
        has4Opts = Array.isArray(parsed.options) && parsed.options.length === 4;
        has4Hints = Array.isArray(parsed.hints) && parsed.hints.length === 4;
      } catch (e) {
        error = e.message;
      }
      taskRuns.push({
        task: t.name,
        durationMs: Date.now() - start,
        ok,
        validJson,
        has4Opts,
        has4Hints,
        error
      });
    }
    results.push({ model, installed: true, diskSizeGB: sizeGb, runs: taskRuns });
  }
  console.log(JSON.stringify({ ollamaUrl: OLLAMA_URL, results }, null, 2));
}

runBenchmark().catch(err => {
  console.error('Benchmark error:', err.message);
  process.exit(1);
});
