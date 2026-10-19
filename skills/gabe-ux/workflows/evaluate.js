export const meta = {
  name: 'gabe-ux-evaluate',
  description: 'Score each mapped flow against the yardstick and benchmarks, refute every finding twice, draw leaner flows, synthesize',
  whenToUse: 'gabe-ux step 4: run with args = the work dir\'s eval-args.json (build_ux.py --eval-args), then tools/extract.py --eval',
  phases: [
    { title: 'Evaluate', detail: 'one evaluator per brief group: findings, benchmark, a leaner flow' },
    { title: 'Refute', detail: 'two skeptics per group: the evidence lens and the standards lens' },
    { title: 'Repair', detail: 'a leaner flow or benchmark a skeptic broke is redone' },
    { title: 'Synthesize', detail: 'patterns across flows, what to fix first' },
  ],
}

// Everything project-specific arrives in args (eval-args.json = the brief + work_dir + capture roots + metrics).
const B = args || {}
for (const k of ['product', 'repo', 'codebase', 'language', 'platform', 'evidence', 'groups', 'work_dir', 'metrics'])
  if (B[k] === undefined) throw new Error(`args are missing "${k}" — pass eval-args.json from build_ux.py --eval-args`)
for (const g of B.groups) for (const f of g.flows || [])
  if (!B.metrics[f.id]) throw new Error(`no counted cost for ${f.id} — regenerate eval-args.json after extracting its flow`)
const list = (xs) => (xs || []).map((x) => `- ${x}`).join('\n')
const CODE_SEARCH = B.code_search || 'Code search: grep and read the files; say what you could not find rather than guessing.'
const DATA = `${B.work_dir}/data`
const METRICS = B.metrics
const GROUPS = B.groups.map((g) => ({ key: g.key, flows: g.flows.map((f) => f.id) }))
const benchFiles = (B.bench || []).map((s) => `${DATA}/${s.key}.json (${s.tasks.flatMap((t) => t.flows).join(', ')})`).join(' and ')

const CTX = `You are working on ${B.product} (repo ${B.repo}). ${B.codebase} The app's on-screen language: ${B.language}.

HARD RULES
- READ-ONLY. Do not edit, create or delete any file. Do not run tests, builds, dev servers, browsers or installs.
${list(B.hard_rules)}
- ${CODE_SEARCH}${(B.architecture || []).length ? `
- Architecture you must respect in any fix:
${B.architecture.map((x) => `  - ${x}`).join('\n')}` : ''}

DATA (all read-only)
- The verified step graph of each flow: ${DATA}/flows/<id>.json. Nodes (screens, sheets, decisions, system steps, ends) and edges (the person's actions) with path (main/alt/error/back), action, control (the exact on-screen label or "icon: ..."), kind, visibility (labeled / icon-only / buried / hidden / auto), taps, fields, wait_s, noticing; plus noticing[] (where = node id or "nA>nB", what, risk) and prior[] (earlier audits, with status checked against today's code). The main path = the main edges in file order from the start node. These graphs were mapped from the code and re-derived by a skeptic; trust them unless the code plainly disagrees.
- The yardstick: ${DATA}/rubric.json: criteria with ids (H1-H10 Nielsen, IC*, D*, FB*, ER*, A11Y*, P*, DOM*), each with passes, fails, measure, sources and a verified state; metrics (KLM operators, thresholds); the NN/g 0-4 severity scale. Cite ONLY these ids.
- The benchmarks: ${benchFiles || 'none were built'}: per task, per app: steps, taps, patterns, sources, verified (yes / partly).
- What a person sees:
${B.evidence.map((x) => `  - ${x}`).join('\n')}
  View images with Read and LOOK at them.
- The code is the truth when anything disagrees.`

const OPERATOR = B.operator_quote
  ? `The operator's own words, which this review tests: "${B.operator_quote}" Confirm it where the evidence holds and say plainly where it does not; a flow that is fine is reported as fine.`
  : 'Report what the evidence shows; a flow that is fine is reported as fine.'

const IMAGE_PATHS = `shot: a still's path relative to ${B.stills_root || 'the stills root'} · frame: "<slug>/<clip>.jpg", a contact sheet under ${B.frame_sheets_root || 'the frame-sheets root'} · none: ""`

const FINDING = {
  type: 'object',
  required: ['key', 'title', 'criteria', 'severity', 'where', 'what', 'evidence', 'image', 'fix', 'effort', 'prior'],
  properties: {
    key: { type: 'string', description: '"<flow id>-<n>", e.g. F04-3' },
    title: { type: 'string', description: 'one plain sentence naming the problem, <= 90 chars, no jargon' },
    criteria: { type: 'array', items: { type: 'string' }, description: '1-3 rubric ids' },
    severity: { type: 'integer', minimum: 0, maximum: 4 },
    where: { type: 'string', description: 'a node id or an edge "nA>nB" from the flow file' },
    what: { type: 'string', description: '2-4 sentences: what happens, who it hurts, what it costs' },
    evidence: { type: 'string', description: 'file:line in the code and/or a capture path' },
    image: { type: 'object', required: ['source', 'path', 'frame', 'caption'], properties: {
      source: { enum: ['shot', 'frame', 'none'] },
      path: { type: 'string', description: IMAGE_PATHS },
      frame: { type: 'integer', description: 'frame: 1-6 in the 3x2 sheet, left to right, top to bottom; else 0' },
      caption: { type: 'string', description: 'what to look at, <= 100 chars' } } },
    fix: { type: 'string', description: `one concrete change in ${B.product}'s own terms, reusing what exists` },
    effort: { enum: ['S', 'M', 'L'] },
    prior: { type: 'string', description: 'the prior[] ref this repeats, or ""' },
  },
}
const EDGE = {
  type: 'object',
  required: ['from', 'to', 'path', 'action', 'control', 'kind', 'visibility', 'taps', 'fields', 'wait_s', 'noticing', 'evidence'],
  properties: {
    from: { type: 'string' }, to: { type: 'string' }, path: { enum: ['main', 'alt', 'error', 'back'] },
    action: { type: 'string' }, control: { type: 'string' },
    kind: { enum: ['tap', 'type', 'choose', 'pick-file', 'wait', 'scroll', 'gesture', 'confirm', 'read', 'auto'] },
    visibility: { enum: ['labeled', 'icon-only', 'buried', 'hidden', 'auto'] },
    taps: { type: 'integer' }, fields: { type: 'integer' }, wait_s: { type: 'number' }, noticing: { type: 'string' }, evidence: { type: 'string' },
  },
}
const NODE = {
  type: 'object', required: ['id', 'kind', 'label', 'route', 'evidence', 'shot'],
  properties: {
    id: { type: 'string' }, kind: { enum: ['start', 'screen', 'sheet', 'decision', 'system', 'end-ok', 'end-fail', 'end-quit'] },
    label: { type: 'string' }, route: { type: 'string' }, evidence: { type: 'string' }, shot: { type: 'string' },
  },
}
const FLOW = {
  type: 'object',
  required: ['id', 'title', 'actor', 'goal', 'start', 'guide', 'nodes', 'edges', 'noticing', 'prior', 'device_notes', 'notes'],
  properties: {
    id: { type: 'string' }, title: { type: 'string' }, actor: { type: 'string' }, goal: { type: 'string' }, start: { type: 'string' }, guide: { type: 'string' },
    nodes: { type: 'array', items: NODE }, edges: { type: 'array', items: EDGE },
    noticing: { type: 'array', items: { type: 'object', required: ['where', 'what', 'risk', 'evidence'], properties: {
      where: { type: 'string' }, what: { type: 'string' }, risk: { enum: ['low', 'medium', 'high'] }, evidence: { type: 'string' } } } },
    prior: { type: 'array', items: { type: 'object' } }, device_notes: { type: 'string' }, notes: { type: 'string' },
  },
}
const BENCHOUT = {
  type: 'object', required: ['task', 'rows', 'best', 'lesson'],
  properties: {
    task: { type: 'string' },
    rows: { type: 'array', items: { type: 'object', required: ['app', 'taps', 'steps', 'pattern', 'source'], properties: {
      app: { type: 'string' }, taps: { type: ['integer', 'null'] }, steps: { type: 'string' }, pattern: { type: 'string' }, source: { type: 'string' } } } },
    best: { type: 'string' }, lesson: { type: 'string' },
  },
}
const LEAN = {
  type: 'object', required: ['summary', 'changes', 'flow'],
  properties: {
    summary: { type: 'string' },
    changes: { type: 'array', items: { type: 'object', required: ['change', 'saves', 'criteria'], properties: {
      change: { type: 'string' }, saves: { type: 'string' }, criteria: { type: 'array', items: { type: 'string' } } } } },
    flow: FLOW,
  },
}
const EVAL = {
  type: 'object', required: ['id', 'verdict', 'findings', 'benchmark', 'lean'],
  properties: { id: { type: 'string' }, verdict: { type: 'string' }, findings: { type: 'array', items: FINDING }, benchmark: BENCHOUT, lean: LEAN },
}
const EVAL_OUT = { type: 'object', required: ['flows'], properties: { flows: { type: 'array', items: EVAL } } }
const EVIDENCE_OUT = {
  type: 'object', required: ['verdicts', 'lean_issues'],
  properties: {
    verdicts: { type: 'array', items: { type: 'object', required: ['key', 'refuted', 'reason', 'image_ok', 'fix_note'], properties: {
      key: { type: 'string' }, refuted: { type: 'boolean' }, reason: { type: 'string' }, image_ok: { type: 'boolean' },
      fix_note: { type: 'string', description: 'empty if the fix is sound; else what is wrong with it and the better fix, one sentence' } } } },
    lean_issues: { type: 'array', items: { type: 'object', required: ['flow', 'issue'], properties: { flow: { type: 'string' }, issue: { type: 'string' } } } },
  },
}
const STANDARDS_OUT = {
  type: 'object', required: ['verdicts', 'bench_issues', 'missing'],
  properties: {
    verdicts: { type: 'array', items: { type: 'object', required: ['key', 'refuted', 'reason', 'severity'], properties: {
      key: { type: 'string' }, refuted: { type: 'boolean' }, reason: { type: 'string' }, severity: { type: 'integer', minimum: 0, maximum: 4 } } } },
    bench_issues: { type: 'array', items: { type: 'object', required: ['flow', 'issue'], properties: { flow: { type: 'string' }, issue: { type: 'string' } } } },
    missing: { type: 'array', items: FINDING, description: 'at most 2 per flow' },
  },
}
const REPAIR_OUT = {
  type: 'object', required: ['flows'],
  properties: { flows: { type: 'array', items: { type: 'object', required: ['id', 'lean', 'benchmark'], properties: { id: { type: 'string' }, lean: LEAN, benchmark: BENCHOUT } } } },
}
const SYNTH = {
  type: 'object', required: ['headline', 'patterns', 'priorities', 'strengths', 'method_notes'],
  properties: {
    headline: { type: 'string', description: '2-3 sentences: the answer to the operator, in plain words' },
    patterns: { type: 'array', items: { type: 'object', required: ['id', 'title', 'what', 'flows', 'findings', 'criteria', 'fix', 'effort'], properties: {
      id: { type: 'string' }, title: { type: 'string' }, what: { type: 'string' }, flows: { type: 'array', items: { type: 'string' } },
      findings: { type: 'array', items: { type: 'string' } }, criteria: { type: 'array', items: { type: 'string' } }, fix: { type: 'string' }, effort: { enum: ['S', 'M', 'L'] } } } },
    priorities: { type: 'array', items: { type: 'object', required: ['rank', 'title', 'why', 'flows', 'findings', 'effort', 'saves'], properties: {
      rank: { type: 'integer' }, title: { type: 'string' }, why: { type: 'string' }, flows: { type: 'array', items: { type: 'string' } },
      findings: { type: 'array', items: { type: 'string' } }, effort: { enum: ['S', 'M', 'L'] }, saves: { type: 'string' } } } },
    strengths: { type: 'array', items: { type: 'string' } },
    method_notes: { type: 'string' },
  },
}

const metricLine = (id) => {
  const m = METRICS[id]
  if (!m) return `- ${id}: no counted cost (absent from metrics)`
  return `- ${id} "${m.title}": main path ${m.steps} steps, ${m.taps} taps, ${m.fields} text fields, ~${m.wait_s}s waiting, ${m.unlabeled} steps whose control has no word or is out of view, ${m.noticing} things to notice (${m.noticing_high} high risk), KLM estimate ~${m.klm_s}s.`
}

const evalPrompt = (g) => `${CTX}

${OPERATOR}

TASK: evaluate flows ${g.flows.join(' and ')} against the yardstick and the benchmarks. Their counted cost, from the step graphs:
${g.flows.map(metricLine).join('\n')}

Read each flow file, the rubric, the matching benchmark task, the capture page (slug = the flow's "guide" field) with its stills and contact sheets, and the code where you need to confirm a detail. Then, FOR EACH FLOW:

1. findings: the problems, most severe first. Cover at least: the main path's interaction cost against the best benchmark (taps, fields, decisions, waits; is each step needed?); every icon-only, buried or hidden step on the main path; every high-risk noticing item; recovery on the error paths (is the way out labelled, is work kept, undo vs confirm); the WCAG 2.2 AA items that apply (target size, icon-only controls without names, status messages, colour-only signals, focus). Merge duplicates; one finding may cover several steps if it is one problem. Do not pad: a flow that is fine gets few findings.
   - severity by the rubric's NN/g scale: frequency x impact x persistence. 4 only when people cannot finish the task; 3 when many people are slowed or misled and lose work or money; 2 when some people are slowed; 1 cosmetic.
   - image: choose a still or a contact-sheet frame that SHOWS the problem. Look at it first; the caption says where to look. Use "none" rather than a picture that does not show it.
   - fix: one concrete change in ${B.product}'s own terms (component, label, behaviour), reusing what exists.
2. benchmark: the matching task from the bench file. 3-7 rows, only verified yes/partly entries, taps as the file gives them (null if not countable). best = the app with the leanest sound flow; lesson = one sentence for ${B.product}.
3. lean: a leaner version of THIS flow that an engineer could build next sprint, in the same schema as the flow file (new node/edge ids are fine; nodes and edges must reference each other; a main path from the start node to an end-ok, in file order). Remove taps, put words on icon-only controls, surface buried ones, announce silent changes, use undo instead of a confirm where the yardstick supports it, merge screens that only relay. Keep the error and back paths that still exist (with their visibility as it would be). noticing[] = what the person would still have to notice in the leaner flow. prior = []. Do NOT cut a step the task truly needs: reviewing what an automated step produced before saving is not waste. summary: two sentences. changes: each change, what it saves ("-2 taps · 1 less to notice") and the criteria it answers.
4. verdict: 2-3 plain sentences: how the flow measures up, and its single biggest problem.

Return every flow via the schema.`

const evidencePrompt = (g, ev) => `${CTX}

TASK: you are a skeptic on the EVIDENCE. Another agent evaluated flows ${g.flows.join(' and ')} (below). For every finding, try to REFUTE it on the facts:
- Open the cited code and the flow file. Does the app really behave so today? Is that control really icon-only / buried / hidden? Are the counts right? A finding whose core claim is false is refuted. A finding that is true but overstated is NOT refuted (the standards skeptic rules on severity).
- Open the image (the still, or the contact sheet and its frame k of 6). Does it show what the caption says? image_ok false if not.
- The fix: does it fit the architecture (CTX), and would it actually solve the problem? fix_note = "" if sound, else one sentence on the better fix.
Then check each LEAN flow: is every change buildable in this codebase; does its main path really run from the start node to an end-ok; did it cut a step the task needs; does it invent capabilities the backend lacks (check the API where in doubt)? Each problem → lean_issues.
Refute with evidence (file:line), never with taste. Default to not refuted when the evidence supports the claim.

EVALUATION (JSON):
${JSON.stringify(ev)}`

const standardsPrompt = (g, ev) => `${CTX}

TASK: you are a skeptic on the STANDARD. Another agent evaluated flows ${g.flows.join(' and ')} (below) against the yardstick in ${DATA}/rubric.json. For every finding, try to REFUTE it on the standard:
- Does each cited criterion actually say this (read its passes/fails/measure in the rubric; open its source when unsure)? A finding whose criteria do not support it, and no other rubric criterion does, is refuted. A wrong id with a right one available is NOT refuted: say which id in reason.
- Is it a duplicate of another finding in this set? Refute the weaker duplicate.
- Severity: give YOUR severity on the NN/g scale (frequency x impact x persistence); 4 only when people cannot finish the task. Be calibrated: most problems are 2 or 3.
Then check each benchmark: same task scope as the ${B.product} flow, taps counted the same way (deliberate presses), only verified yes/partly rows from the bench files, a fair "best"? Each problem → bench_issues.
Finally, missing: at most 2 problems per flow the evaluator clearly missed that the yardstick plainly covers (e.g. a high-risk noticing item or an icon-only main-path step with no finding), in the finding schema, keys continuing the flow's numbering.

EVALUATION (JSON):
${JSON.stringify(ev)}`

const repairPrompt = (g, ev, issues) => `${CTX}

TASK: two skeptics found problems with the leaner flows and/or benchmarks the evaluation below proposed for ${g.flows.join(' and ')}. Fix them. For each flow return the lean (summary, changes, flow in the step-graph schema with a main path from the start node to an end-ok) and the benchmark, corrected where the issues say and unchanged where they do not. Check the code before you claim the app can do something.

ISSUES:
${issues.map((x) => `- ${x.flow}: ${x.issue}`).join('\n')}

EVALUATION (JSON):
${JSON.stringify(ev.flows.map((f) => ({ id: f.id, lean: f.lean, benchmark: f.benchmark })))}`

// Mirrors merge() in tools/extract.py: a finding either skeptic refutes is dropped; severity is the standards
// check's; the standards check may add up to 2 missed findings per flow; a repair replaces the lean and benchmark.
function merge(ev, evid, stand, repair) {
  const ve = {}, vs = {}, fixed = {}
  for (const v of (evid && evid.verdicts) || []) ve[v.key] = v
  for (const v of (stand && stand.verdicts) || []) vs[v.key] = v
  for (const f of (repair && repair.flows) || []) fixed[f.id] = f
  const dropped = []
  const flows = ev.flows.map((f) => {
    const kept = []
    for (const x of f.findings) {
      const e = ve[x.key] || {}, s = vs[x.key] || {}
      if (e.refuted || s.refuted) { dropped.push({ flow: f.id, key: x.key, by: e.refuted ? 'evidence' : 'standards' }); continue }
      kept.push(Number.isInteger(s.severity) ? { ...x, severity: s.severity } : x)
    }
    for (const x of (stand && stand.missing) || []) if ((x.key || '').startsWith(f.id + '-')) kept.push(x)
    const rf = fixed[f.id]
    return { ...f, findings: kept, lean: rf ? rf.lean : f.lean, benchmark: rf ? rf.benchmark : f.benchmark }
  })
  return { flows, dropped }
}

const merged = await pipeline(
  GROUPS,
  (g) => agent(evalPrompt(g), { label: `eval:${g.key}`, phase: 'Evaluate', schema: EVAL_OUT }),
  async (ev, g) => {
    if (!ev) return null
    const [evid, stand] = await parallel([
      () => agent(evidencePrompt(g, ev), { label: `evidence:${g.key}`, phase: 'Refute', schema: EVIDENCE_OUT }),
      () => agent(standardsPrompt(g, ev), { label: `standards:${g.key}`, phase: 'Refute', schema: STANDARDS_OUT }),
    ])
    const issues = [...((evid && evid.lean_issues) || []), ...((stand && stand.bench_issues) || [])]
    let repair = null
    if (issues.length) repair = await agent(repairPrompt(g, ev, issues), { label: `repair:${g.key}`, phase: 'Repair', schema: REPAIR_OUT })
    return merge(ev, evid, stand, repair)
  },
)

const ok = merged.filter(Boolean)
const flows = ok.flatMap((m) => m.flows)
const dropped = ok.flatMap((m) => m.dropped)
const missing = GROUPS.flatMap((g) => g.flows).filter((id) => !flows.some((f) => f.id === id))
if (missing.length) log(`flows with no evaluation: ${missing.join(', ')}`)

phase('Synthesize')
const compact = flows.map((f) => ({
  id: f.id, verdict: f.verdict, metrics: METRICS[f.id],
  findings: f.findings.map((x) => ({ key: x.key, title: x.title, severity: x.severity, criteria: x.criteria, where: x.where, fix: x.fix, effort: x.effort, prior: x.prior })),
  best: f.benchmark && f.benchmark.best, lesson: f.benchmark && f.benchmark.lesson, lean: f.lean && f.lean.summary,
}))
const synth = await agent(`${CTX}

${OPERATOR}

TASK: you write the cross-flow synthesis of this UX review. Below: every flow's counted cost, its verdict, and the findings that survived two skeptics (each cites rubric ids from ${DATA}/rubric.json). Read the rubric for the criteria names.

Return:
- headline: 2-3 plain sentences that answer the operator: is it too many interactions, too much left to notice, both, or neither, and where.
- patterns: the problems that repeat across flows (3-8), each with the finding keys and flows it covers, the criteria, ONE fix that solves it everywhere (in ${B.product}'s terms, reusing what exists), effort.
- priorities: what to fix first (5-10), ranked by severity x reach / effort; each with why, flows, finding keys, effort, and what it saves (taps, things to notice, a failure avoided).
- strengths: 3-6 things the flows already do well against the yardstick (only with evidence in the findings or verdicts).
- method_notes: 2-4 sentences on the limits of this review (${B.limits || `${B.platform} first, KLM is expert error-free time, benchmarks from help pages`}).

FLOWS (JSON):
${JSON.stringify(compact)}`, { label: 'synthesis', phase: 'Synthesize', schema: SYNTH })

return {
  flows: flows.map((f) => ({ id: f.id, findings: f.findings.length, sev: [0, 1, 2, 3, 4].map((k) => f.findings.filter((x) => x.severity === k).length), lean_main: f.lean ? f.lean.flow.edges.filter((e) => e.path === 'main').length : null })),
  dropped: dropped.length, missing,
  synthesis: synth ? { patterns: synth.patterns.length, priorities: synth.priorities.length, headline: synth.headline } : null,
}
