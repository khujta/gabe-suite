# Data model: what each file in a work dir holds

```
<work-dir>/
  ux.brief.json        what to review and with what evidence         → the workflows' args
  ux.config.json       how the pages name things and where images live → build_ux.py
  eval-args.json       the brief + work_dir + capture roots + metrics  ← build_ux.py --eval-args
  data/flows/F*.json   the verified step graph of each flow            ← extract.py
  data/corrections.json  every change the map skeptic made
  data/rubric.json     the yardstick (checked)
  data/bench-*.json    one per bench set in the brief (checked)
  data/eval/F*.json    findings, benchmark, lean flow, verdict         ← extract.py --eval
  data/dropped.json    findings a skeptic refuted, and why
  data/synthesis.json  headline, patterns, priorities, strengths, method notes
  narrated/F*/         optional narrated pilot (pages.md)
  F*-<slug>.html  overview.html  yardstick.html  index.html
```

Flow ids are `F` plus digits; the builder globs `F*.json`. A state field `_state` marks how far each file got:
- flows are `verified` or `draft`;
- research sets are `checked` or `unchecked`.

## ux.brief.json

The workflows read it. Template: `../templates/ux.brief.example.json`.

| Key | Req | Meaning |
|---|---|---|
| `product` | ✓ | the app's name, as prompts and pages say it |
| `repo` | ✓ | absolute path to the app's checkout |
| `codebase` | ✓ | one or two sentences: where routes, components and UI strings live |
| `language` | ✓ | the on-screen language; controls are quoted as rendered |
| `platform` | ✓ | what the main path assumes, e.g. "desktop web, 1280 wide" |
| `app_context` | ✓ | a paragraph for the research agents: what the app does, for whom |
| `evidence` | ✓ | numbered evidence lines: captures with their path patterns, earlier audits for `prior[]`, design intent |
| `groups` | ✓ | `[{key, flows: [{id, title, guide, actor, start, goal, hints}]}]`: two flows per group is the tested size |
| `bench` | ✓ | `[{key: "bench-<name>", scope, tasks: [{task, flows}], apps, patterns?}]`; `[]` is allowed |
| `hard_rules` | | extra read-only rules (private folders, branches another session owns) |
| `code_search` | | how agents should search; name the `mcp__gabe-map__*` tools here when the project has a map |
| `architecture` | | rules a fix must respect (one editor, the primitives) |
| `operator_quote` | | the operator's own words the review tests |
| `rubric_domain` | | domain sources for the yardstick |
| `limits` | | the method notes' scope line |
| `skip_research` | | `true` reuses an earlier rubric and bench files |

## ux.config.json

The page builder reads it. Template: `../templates/ux.config.example.json`. Paths are relative to the work dir, or absolute.

| Key | Meaning |
|---|---|
| `product`, `scope` | "every main flow of the {product} {scope}" |
| `audience` | the hub's fact line ("users and admins") |
| `foot` | the hub sidebar's foot line |
| `source_note` | the hub's "Read-only: …" note |
| `mapped_from` | trusted HTML for the overview's method paragraph: what the graphs were mapped from |
| `scope_note` | trusted HTML: what the review did not cover |
| `captures` | what the capture set is called ("the guide") |
| `guide_link` | `{href: "../guide/{}.html", label}`: a flow's "how it works" page; omitted when unset |
| `stills`, `frame_sheets`, `frame_tile` | where finding images resolve: stills by path, sheets as `<slug>/<clip>.jpg`, tiles `[w, h, gap]` on a 3×2 grid |
| `logo` | a PNG for the hub's brand; empty for none |
| `groups` | the hub's nav: `[{label, tone: g-now|g-board|g-ent|g-docs|g-code, items: [ids, "overview", "yardstick"]}]` |
| `flow_icons` | flow id → Lucide icon name from gabe-artifact's ICONS or flowmap's EXTRA |

The brief's groups batch agents. The config's groups order the hub. They usually differ.

## Flow (`data/flows/F*.json`)

`{id, title, actor, goal, start, guide, nodes[], edges[], noticing[], prior[], device_notes, notes}`

- **node:** `{id, kind, label, route, evidence, shot}`. `kind` is one of start, screen, sheet, decision, system, end-ok, end-fail, end-quit.
- **edge:** `{from, to, path, action, control, kind, visibility, taps, fields, wait_s, noticing, evidence}`.
  - `path`: main, alt, error, back.
  - `kind`: tap, type, choose, pick-file, wait, scroll, gesture, confirm, read, auto.
  - `visibility`: labeled, icon-only, buried, hidden, auto.
- **noticing:** `{where, what, risk: low|medium|high, evidence}`. `where` is a node id, an edge `nA>nB`, or a chain `nA>nB>nC`; commas separate several.
- **prior:** `{ref, summary, status: still-true|fixed|changed|unclear, evidence}`.

## Evaluation (`data/eval/F*.json`)

`{id, verdict, findings[], benchmark, lean, decisions?}`

- **finding:** `{key: "F04-3", title, criteria: [rubric ids], severity: 0-4, where, what, evidence, image: {source: shot|frame|none, path, frame: 1-6, caption}, fix, effort: S|M|L, prior, verify_note?}`
- **benchmark:** `{task, rows: [{app, taps|null, steps, pattern, source}], best, lesson}`
- **lean:** `{summary, changes: [change], flow: <a flow>}`. A change is `{change, saves, criteria}`. It turns into a **proposal** when it also carries:
  - `id`, `title`, `note`;
  - `ops`: graph edits, below;
  - `fixes`: finding keys it answers;
  - `clears`: noticing indexes it removes;
  - `eases`: `{finding key: new severity}`;
  - `effects`: plain-text consequences.
- **decision:** `{id, q, rec, alt, impact, where: [where], findings: [keys], options: {rec: {label, ops, fixes, clears, eases, effects}, alt: {…, lean_change?}}}`. The page renders the recommendation beside the alternative. In the compare tool, the decision becomes a three-way choice: today, the recommendation, the alternative.

### Proposal ops

The compare tool applies them to today's graph in the browser.

| op | Fields | Effect |
|---|---|---|
| `merge` | `node, into` | the node's edges move to `into`; the node goes |
| `remove` | `node` | the node goes |
| `remove-edge` | `edge: "e<N>"` | edge N (its index in the flow file) goes |
| `edit-edge` | `edge, …fields` | overwrite path / kind / taps / action / control |
| `add-edge` | `id, from, to, path, action, control, taps, kind` | a new move |
| `add-node` | `id, kind, label` | a new screen |
| `rename` | `node, label` | relabel |
| `build` | `node, label` | a step that is not built yet becomes real |

No workflow template writes proposals or decisions yet. A follow-up pass adds them to `data/eval/*.json` by hand or by agent. The pages render whatever is present.

## eval-args.json

The brief, plus:
- `work_dir`;
- `stills_root` and `frame_sheets_root` (from the config);
- `metrics: {F*: {title, steps, taps, fields, wait_s, unlabeled, noticing, noticing_high, klm_s, reached_end}}`.

Regenerate it after any change to `data/flows/`.

## Rubric (`data/rubric.json`)

- `criteria`: `[{id, name, family, source_urls, passes, fails, measure, verified}]`.
  - Ids: H1–H10 (Nielsen), then IC*, D*, FB*, ER*, A11Y*, P*, DOM*.
  - `family` is one of heuristic, interaction-cost, discoverability, feedback, error-recovery, accessibility, platform, domain.
- `metrics`: `{definitions[], klm: [{operator: "M (mental preparation)", seconds, meaning, source_urls}], thresholds: [{claim, value, strength, source_urls}]}`. The KLM letter leads the operator string; `build_ux.py` reads seconds by that letter.
- `severity_scale`: `[{level, name, meaning}]`.
- `notes`.

## Bench (`data/bench-<name>.json`)

`{tasks: [{task, flows, apps: [{app, platform, steps[], taps|null, patterns[], source_urls[], as_of, confidence, verified}], takeaways[]}], notes}`

## Synthesis (`data/synthesis.json`)

`{headline, patterns: [{id, title, what, flows, findings, criteria, fix, effort}], priorities: [{rank, title, why, flows, findings, effort, saves}], strengths[], method_notes}`
