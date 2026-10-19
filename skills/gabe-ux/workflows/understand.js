export const meta = {
  name: 'gabe-ux-understand',
  description: 'Map each briefed flow as a verified step graph, and build the UX yardstick and benchmark sets from re-fetched sources',
  whenToUse: 'gabe-ux step 2: run with args = the work dir\'s ux.brief.json, then lift the journal with tools/extract.py',
  phases: [
    { title: 'Map', detail: 'one mapper per brief group, from the code and the captures' },
    { title: 'Verify', detail: 'one skeptic per mapper re-derives every step from the code' },
    { title: 'Research', detail: 'the standards rubric, and one benchmark sweep per brief bench set' },
    { title: 'Check sources', detail: 'each research set re-fetched and pruned' },
  ],
}

// Everything project-specific arrives in args (the brief); this file carries the method only.
const B = args || {}
for (const k of ['product', 'repo', 'codebase', 'language', 'platform', 'app_context', 'evidence', 'groups', 'bench'])
  if (B[k] === undefined) throw new Error(`brief is missing "${k}" (see templates/ux.brief.example.json)`)
for (const g of B.groups) for (const f of g.flows || [])
  for (const k of ['id', 'title', 'start', 'goal', 'hints'])
    if (!f[k]) throw new Error(`brief flow ${f.id || '(no id)'} in group "${g.key}" is missing "${k}"`)
const list = (xs) => (xs || []).map((x) => `- ${x}`).join('\n')
const CODE_SEARCH = B.code_search || 'Code search: grep and read the files; say what you could not find rather than guessing.'

const CTX = `You are working on ${B.product} (repo ${B.repo}). ${B.codebase} The app's on-screen language: ${B.language}.

HARD RULES
- READ-ONLY. Do not edit, create or delete any file. Do not run tests, builds, dev servers, browsers or package installs.
${list(B.hard_rules)}
- ${CODE_SEARCH}

EVIDENCE
${B.evidence.map((x, i) => `${i + 1}. ${x}`).join('\n')}
View images with Read: LOOK at them; they show what a person actually sees (size, placement, whether a control is an icon or a word). The code is the truth when it and a capture disagree.`

const RULES = `HOW TO MODEL A FLOW
- One node per distinct thing the person sees: a screen, a sheet/modal/dialog, a state of a screen that changes what can be done (e.g. "reading 3 photos"), a decision the person must make, a system step the person waits on, and the ends. Kinds: start, screen, sheet, decision, system, end-ok, end-fail, end-quit. Labels <= 28 characters, in English, naming the screen the way a person would, with route when it has one. Typical flow: 7-18 nodes. Never invent screens; never merge two screens into one.
- Edges are the person's actions (or the app's automatic moves). path: main = the shortest normal route a first-time person takes to the goal on ${B.platform} with default settings; alt = a common variant; error = a failure the person can realistically hit; back = the way out/undo. Every main edge must be on one connected route from the start node to an end-ok node.
- action <= 40 chars, imperative, English. control = the exact on-screen label as rendered, in ${B.language} (or "icon: <what it depicts>" for an icon control, with its aria-label/title if any).
- kind: tap (press/click once), type (fill a text field), choose (open a picker AND pick — counts 2 taps), pick-file (file/camera dialog), wait (the app is working), scroll (needed to reach the control), gesture (swipe/long-press/drag/hover), confirm (a second press demanded by a confirm dialog/sheet), read (the person must read/check before acting — 0 taps), auto (the app moves on by itself).
- taps = deliberate presses for this edge (choose = 2; a field that is not autofocused = 1 tap to focus; a file dialog = 2: open + pick). fields = text fields the person must fill (0 if none). wait_s = rough seconds the person waits (0 if none; estimate from code timeouts/polling or the captures).
- visibility — the core of this audit, be strict:
  labeled = visible on arrival, with a text label that names the action;
  icon-only = visible but only an icon (a hover title does not count as a label);
  buried = needs a scroll, a menu, a tab, an overflow, an expand, or another screen before it is visible;
  hidden = no visible affordance — a gesture, a hover-only reveal, keyboard only, or the person must infer that something is pressable or that a state changed;
  auto = the app does it.
- noticing (on an edge) and the flow-level noticing[] list: every place the flow relies on the person noticing something the app does not plainly announce — a silent state change, a badge, a toast that vanishes, an off-screen or below-the-fold button, a disabled button with no reason given, a count, a colour-only signal, text in the wrong language, a required step that does not look required, a destination that changed. risk = how likely a normal person misses it AND what it costs them.
- evidence: file:line in the code for every edge and node (route or component + line), or a capture path when it is what a person sees.
- ${B.platform} first; put other-device differences that change the flow (a bottom bar vs a sidebar, a button below the fold) in device_notes.`

const EDGE = {
  type: 'object',
  required: ['from', 'to', 'path', 'action', 'control', 'kind', 'visibility', 'taps', 'fields', 'wait_s', 'noticing', 'evidence'],
  properties: {
    from: { type: 'string' }, to: { type: 'string' },
    path: { enum: ['main', 'alt', 'error', 'back'] },
    action: { type: 'string' }, control: { type: 'string' },
    kind: { enum: ['tap', 'type', 'choose', 'pick-file', 'wait', 'scroll', 'gesture', 'confirm', 'read', 'auto'] },
    visibility: { enum: ['labeled', 'icon-only', 'buried', 'hidden', 'auto'] },
    taps: { type: 'integer' }, fields: { type: 'integer' }, wait_s: { type: 'number' },
    noticing: { type: 'string' }, evidence: { type: 'string' },
  },
}
const NODE = {
  type: 'object', required: ['id', 'kind', 'label', 'route', 'evidence', 'shot'],
  properties: {
    id: { type: 'string' },
    kind: { enum: ['start', 'screen', 'sheet', 'decision', 'system', 'end-ok', 'end-fail', 'end-quit'] },
    label: { type: 'string' }, route: { type: 'string' }, evidence: { type: 'string' },
    shot: { type: 'string', description: 'a capture still or contact-sheet path showing this node, or empty' },
  },
}
const FLOW = {
  type: 'object',
  required: ['id', 'title', 'actor', 'goal', 'start', 'guide', 'nodes', 'edges', 'noticing', 'prior', 'device_notes', 'notes'],
  properties: {
    id: { type: 'string' }, title: { type: 'string' }, actor: { type: 'string', description: 'who walks it, e.g. user or admin' },
    goal: { type: 'string' }, start: { type: 'string' }, guide: { type: 'string', description: 'the capture page slug, or empty' },
    nodes: { type: 'array', items: NODE }, edges: { type: 'array', items: EDGE },
    noticing: { type: 'array', items: { type: 'object', required: ['where', 'what', 'risk', 'evidence'], properties: {
      where: { type: 'string', description: 'node id, or edge as "nA>nB"' }, what: { type: 'string' },
      risk: { enum: ['low', 'medium', 'high'] }, evidence: { type: 'string' } } } },
    prior: { type: 'array', items: { type: 'object', required: ['ref', 'summary', 'status', 'evidence'], properties: {
      ref: { type: 'string', description: 'the earlier audit item, e.g. "July walk step 5" or a backlog id' }, summary: { type: 'string' },
      status: { enum: ['still-true', 'fixed', 'changed', 'unclear'] }, evidence: { type: 'string' } } } },
    device_notes: { type: 'string' }, notes: { type: 'string' },
  },
}
const MAP_OUT = { type: 'object', required: ['flows'], properties: { flows: { type: 'array', items: FLOW } } }
const VERIFY_OUT = {
  type: 'object', required: ['flows', 'corrections'],
  properties: {
    flows: { type: 'array', items: FLOW },
    corrections: { type: 'array', items: { type: 'object', required: ['flow', 'where', 'was', 'now', 'why'], properties: {
      flow: { type: 'string' }, where: { type: 'string' }, was: { type: 'string' }, now: { type: 'string' }, why: { type: 'string' } } } },
  },
}

const flowBrief = (f) => `- ${f.id} "${f.title}"${f.actor ? ` (walked by: ${f.actor})` : ''}${f.guide ? ` — capture page: ${f.guide}` : ''}. Starts: ${f.start}. Goal: ${f.goal}. Code to start from: ${f.hints}.`

const mapPrompt = (g) => `${CTX}

TASK: map these ${g.flows.length} flows of the app as step graphs for a UI/UX audit whose question is: how many interactions does each flow cost, and where does it assume the person will notice something? Use the flow ids given.
${g.flows.map(flowBrief).join('\n')}

Work: read the capture page's text and look at its stills and contact sheets first (what a person sees), then trace each step in the routes/components (what is really there now, which label, which icon, what is disabled, what needs a scroll). Fill prior[] from the earlier audits named in EVIDENCE that concern these flows, each checked against today's code (empty when none are named).

${RULES}

Return the flows via the schema. Be exact: this graph is drawn as a diagram and every tap is counted.`

const verifyPrompt = (g, mapped) => `${CTX}

TASK: you are the skeptic for a UI/UX audit. Another agent mapped these flows as step graphs (below). Your job is to REFUTE what is wrong, then return the corrected graphs. Re-derive every main-path edge yourself from the code and the captures; do not trust the mapper's line numbers.

Check, edge by edge: does that control exist with that exact label now? Is its visibility right (a word vs only an icon; on arrival vs after a scroll/menu)? Are taps/fields counted by the rules? Is a step missing (a confirm dialog, a required field, a picker) or invented? Does the main path really connect start to an end-ok? Are the noticing entries real (the app truly does not announce it) and is anything missing? Is each prior[] status right against today's code? Do the evidence citations point at the right lines?

${RULES}

MAPPED FLOWS (JSON):
${JSON.stringify(mapped)}

Return the corrected flows (complete, same ids — a full replacement, not a diff) and a corrections[] entry for every change you made (where = node/edge id, was, now, why with file:line). If a flow is right, return it unchanged and say so in no correction.`

const BENCH = {
  type: 'object', required: ['tasks', 'notes'],
  properties: {
    tasks: { type: 'array', items: { type: 'object', required: ['task', 'flows', 'apps', 'takeaways'], properties: {
      task: { type: 'string' }, flows: { type: 'array', items: { type: 'string' }, description: 'the flow ids this task compares with' },
      apps: { type: 'array', items: { type: 'object', required: ['app', 'platform', 'steps', 'taps', 'patterns', 'source_urls', 'as_of', 'confidence', 'verified'], properties: {
        app: { type: 'string' }, platform: { type: 'string' }, steps: { type: 'array', items: { type: 'string' } },
        taps: { type: ['integer', 'null'] }, patterns: { type: 'array', items: { type: 'string' } },
        source_urls: { type: 'array', items: { type: 'string' } }, as_of: { type: 'string' },
        confidence: { enum: ['high', 'medium', 'low'] }, verified: { enum: ['yes', 'partly', 'no', 'unchecked'] } } } },
      takeaways: { type: 'array', items: { type: 'string' } } } } },
    notes: { type: 'string' },
  },
}
const RUBRIC = {
  type: 'object', required: ['criteria', 'metrics', 'severity_scale', 'notes'],
  properties: {
    criteria: { type: 'array', items: { type: 'object', required: ['id', 'name', 'family', 'source_urls', 'passes', 'fails', 'measure', 'verified'], properties: {
      id: { type: 'string' }, name: { type: 'string' },
      family: { enum: ['heuristic', 'interaction-cost', 'discoverability', 'feedback', 'error-recovery', 'accessibility', 'platform', 'domain'] },
      source_urls: { type: 'array', items: { type: 'string' } }, passes: { type: 'string' }, fails: { type: 'string' },
      measure: { type: 'string', description: 'how to check it on a step graph or a screen' },
      verified: { enum: ['yes', 'partly', 'no', 'unchecked'] } } } },
    metrics: { type: 'object', required: ['definitions', 'klm', 'thresholds'], properties: {
      definitions: { type: 'array', items: { type: 'object', required: ['metric', 'definition', 'source_urls'], properties: { metric: { type: 'string' }, definition: { type: 'string' }, source_urls: { type: 'array', items: { type: 'string' } } } } },
      klm: { type: 'array', items: { type: 'object', required: ['operator', 'seconds', 'meaning', 'source_urls'], properties: { operator: { type: 'string', description: 'the letter first, then the name in brackets, e.g. "M (mental preparation)"' }, seconds: { type: 'number' }, meaning: { type: 'string' }, source_urls: { type: 'array', items: { type: 'string' } } } } },
      thresholds: { type: 'array', items: { type: 'object', required: ['claim', 'value', 'strength', 'source_urls'], properties: { claim: { type: 'string' }, value: { type: 'string' }, strength: { enum: ['standard', 'research', 'guideline', 'practitioner-convention'] }, source_urls: { type: 'array', items: { type: 'string' } } } } } } },
    severity_scale: { type: 'array', items: { type: 'object', required: ['level', 'name', 'meaning'], properties: { level: { type: 'integer' }, name: { type: 'string' }, meaning: { type: 'string' } } } },
    notes: { type: 'string' },
  },
}

const WEB = `Use the web: load WebSearch and WebFetch with ToolSearch (query "select:WebSearch,WebFetch"). WebSearch takes mode "standard" (default) or "extended" for hard-to-find facts. Every claim carries a real URL you actually opened; nothing from memory alone. Set verified to "unchecked" — a checker re-fetches your sources next. Do not read or change any file in the repo; this is web research.`
const APP = `The app being evaluated: ${B.product}. ${B.app_context}`

const rubricPrompt = `${APP}

TASK: build the YARDSTICK for a standards-based evaluation of this app's task flows — heuristic evaluation + interaction cost + discoverability + accessibility — so each flow can be scored against recognised sources rather than taste.

Cover, with criteria an evaluator can apply to a step graph or a screen:
- Nielsen Norman Group's 10 usability heuristics (current wording on nngroup.com) and NN/g's severity rating scale (0-4).
- Interaction cost (NN/g's definition), and the Keystroke-Level Model (Card, Moran & Newell) operator times, plus published touch-screen KLM extensions if any — so a count of taps, fields, decisions and waits converts to an estimated time. Hick-Hyman and Fitts only as they bear on choices and target size.
- Discoverability and signifiers: NN/g on icon usability (icons need text labels), hidden/hamburger navigation discoverability, flat-design clickability signifiers, below-the-fold primary actions, progressive disclosure, empty states.
- Feedback and error recovery: visibility of system status, confirmation dialogs vs undo (NN/g, Material snackbars), destructive actions, preventing duplicates, autosave vs explicit apply.
- WCAG 2.2 AA success criteria that bear on these flows (e.g. 2.5.8 Target Size Minimum, 1.4.1 Use of Color, 3.3.1/3.3.3 errors, 3.2.x predictability, 3.3.7 Redundant Entry, 3.3.8 Accessible Authentication, 4.1.2 Name Role Value for icon-only buttons, 4.1.3 Status Messages) — link w3.org.
- Platform: Material Design 3 and Apple Human Interface Guidelines on touch target sizes (48dp / 44pt), FAB, bottom sheets, dialogs, snackbars/undo, navigation bars — link the official pages.
- Domain: ${B.rubric_domain || 'credible guidance specific to this kind of app (e.g. NN/g on forms and data entry, GOV.UK Design System patterns, Baymard only where it transfers)'}. Mark anything that is just common practice as practitioner-convention.

Give each criterion a short id (H1-H10 for Nielsen; IC*, D*, FB*, ER*, A11Y*, P*, DOM* for the rest), what passing and failing look like in a flow, and how to measure it. Include thresholds only where a source states one (and say how strong it is).

${WEB}`

const benchPrompt = (s) => `${APP}

TASK: BENCHMARK how leading apps do the ${s.scope} tasks, step by step, from their official help centres / docs (support articles with numbered steps are the best source; app-store descriptions and reviews only as a fallback, with lower confidence).

Tasks (and the ${B.product} flow each compares with):
${s.tasks.map((t, i) => `${i + 1}. ${t.task} (${t.flows.join(', ')})`).join('\n')}

Apps to try (pick the 5-8 per task with the best documentation): ${s.apps}

For each app on each task: the ordered steps a person takes, a tap count when the steps make it countable (null if not), notable patterns (${s.patterns || 'auto-capture, auto-save with no review step, background processing with a notification, duplicate detection, undo instead of confirm, inline edit, bulk actions, auto-apply settings'}), source URLs, as_of date of the source. Finish each task with 2-4 takeaways: what the best-in-class flow looks like and how few steps it takes.

${WEB}`

const RESEARCH = [
  { key: 'rubric', schema: RUBRIC, prompt: rubricPrompt },
  ...B.bench.map((s) => {
    if (!/^bench-[a-z0-9-]+$/.test(s.key)) throw new Error(`bench set key "${s.key}" must look like bench-<name> (extract.py writes data/<key>.json)`)
    return { key: s.key, schema: BENCH, prompt: benchPrompt(s) }
  }),
]

const checkPrompt = (r, out) => `${APP}

TASK: you check a research set before it is used to judge an app. Re-fetch the cited URLs (load WebFetch and WebSearch with ToolSearch, query "select:WebSearch,WebFetch") and try to REFUTE each entry: does the page exist, and does it actually say those steps / that criterion / that number? Set verified per entry: yes (the source says it), partly (fix the entry to what the source says), no (the source does not support it — drop the entry unless you find a source that does, then replace the URL and mark yes). Fix tap counts that the steps do not support. Prefer official pages; flag stale sources (older than three years) in notes. Do not add new apps or criteria beyond what is needed to fill a gap left by a dropped entry.

Return the same structure, corrected, with every verified field set (never "unchecked"), and in notes say how many entries you dropped, fixed and confirmed.

RESEARCH SET "${r.key}" (JSON):
${JSON.stringify(out)}`

phase('Map')
const mapsP = pipeline(
  B.groups,
  (g) => agent(mapPrompt(g), { label: `map:${g.key}`, phase: 'Map', schema: MAP_OUT }),
  (mapped, g) => mapped ? agent(verifyPrompt(g, mapped.flows), { label: `verify:${g.key}`, phase: 'Verify', schema: VERIFY_OUT }) : null,
)
const researchP = B.skip_research ? Promise.resolve([]) : pipeline(
  RESEARCH,
  (r) => agent(r.prompt, { label: `research:${r.key}`, phase: 'Research', schema: r.schema }),
  (out, r) => out ? agent(checkPrompt(r, out), { label: `check:${r.key}`, phase: 'Check sources', schema: r.schema }) : null,
)
if (B.skip_research) log('skip_research: the yardstick and benchmarks are reused from an earlier run')
const [maps, research] = await Promise.all([mapsP, researchP])

const flows = maps.filter(Boolean).flatMap((m) => m.flows)
const corrections = maps.filter(Boolean).flatMap((m) => m.corrections)
const missing = B.groups.flatMap((g) => g.flows.map((f) => f.id)).filter((id) => !flows.some((f) => f.id === id))
if (missing.length) log(`flows missing after verify: ${missing.join(', ')}`)

const summary = flows.map((f) => {
  const main = f.edges.filter((e) => e.path === 'main')
  return {
    id: f.id, title: f.title, nodes: f.nodes.length, edges: f.edges.length, main: main.length,
    taps: main.reduce((s, e) => s + (e.taps || 0), 0), fields: main.reduce((s, e) => s + (e.fields || 0), 0),
    wait_s: main.reduce((s, e) => s + (e.wait_s || 0), 0),
    noticing: f.noticing.length, noticing_high: f.noticing.filter((n) => n.risk === 'high').length,
    prior: f.prior.length, prior_still: f.prior.filter((p) => p.status === 'still-true').length,
  }
})
return {
  summary, missing,
  corrections: corrections.length,
  research: research.map((r, i) => r ? { key: RESEARCH[i].key, items: (r.criteria || r.tasks || []).length, notes: r.notes } : { key: RESEARCH[i].key, failed: true }),
}
