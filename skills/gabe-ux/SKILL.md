---
name: gabe-ux
description: "Standards-based UX review of an app's main flows: each flow mapped from code and captures as a verified step graph, counted (taps, fields, waits, unlabeled steps, things to notice, KLM seconds), scored against a re-fetched yardstick (NN/g, WCAG 2.2, platform guidelines) and benchmarked against other apps' help pages. Every finding faces two skeptics, every flow gets a leaner version, and the result is plain gabe-artifact pages plus a hub. Proof of concept: the hub stands in for the command center until its navigation carries these sections."
when_to_use: "Audit whether an app's workflows cost too many interactions or assume people notice things the app never says; compare flows with a published standard and with how other apps do the same job; draw the flows as diagrams with evidence. Not for a single screen's visual polish (gabe-mockup) or a role-played walkthrough of one flow (gabe-myopic)."
metadata:
  version: 0.1.0
  status: "proof of concept: standalone hub today, command-center pages later"
  method: "Step-graph mapping + skeptic re-derivation, NN/g heuristic evaluation and severity, Keystroke-Level Model, WCAG 2.2 AA, help-page benchmarks"
---

# Gabe UX: count the taps, mark the guesses, hold it to a yardstick

## Gabe execution contract (E1–E7)

This skill runs under the suite execution contract — E1 EVIDENCE · E2 RUN-BEFORE-✅ · E3 NO SILENT DOWNGRADE · E4 REUSE FIRST · E5 STATE SYNC · E6 MISSING ANCHOR = STOP · E7 REPORT WHERE — floors, not ceilings; a skill's own gate may be stricter, never looser. Full text: `../gabe-docs/references/execution-contract.md` (if that file is missing, E6 applies — STOP).

## What this does

It answers one question about an app with evidence instead of taste: **do its flows cost too many interactions, and where do they count on the person noticing something the app never says?** Each main flow becomes a step graph mapped from the code and the app's own captures, then re-derived by a skeptic. The graph is counted, scored against a yardstick of re-fetched standards, and set beside how other apps do the same job. Every finding must survive two skeptics. Each flow then gets a leaner version an engineer could build next.

The output is one plain page per flow, an overview, the yardstick and a hub. All wear gabe-artifact's chrome and are gated by its tools.

Where `/gabe-myopic` role-plays a short-sighted person through one flow, `/gabe-ux` measures many flows against published sources. They complement each other: myopic finds the trap, ux counts what it costs and who else avoids it.

## Usage

`/gabe-ux <app or flows>` runs the whole pipeline. `/gabe-ux build <work-dir>` rebuilds the pages from existing data. `/gabe-ux gate <work-dir>` re-gates them.

`<skill>` below is this skill's directory (`~/.claude/skills/gabe-ux` once installed). Every tool takes the work dir as its first argument.

## The pipeline

| # | Step | Run | Writes |
|---|---|---|---|
| 1 | **Brief.** Choose the flows, group them two per agent, give each a start, a goal and code hints; name the evidence (captures, earlier audits) and the benchmark sets. Show the operator the flow list before spending agents. | copy `templates/ux.brief.example.json` and `templates/ux.config.example.json` into the work dir | `ux.brief.json`, `ux.config.json` |
| 2 | **Understand.** Map → skeptic per group; rubric and benchmark research → source check, in parallel. | `Workflow({scriptPath: "<skill>/workflows/understand.js", args: <ux.brief.json>})` | a journal |
| 3 | **Lift.** | `python3 <skill>/tools/extract.py <work> <journal.jsonl>` | `data/flows/`, `rubric.json`, `bench-*.json`, `corrections.json` |
| 4 | **Count.** Draft pages build now. Any flow reported `NOT REACHED` gets fixed before evaluation. | `python3 <skill>/tools/build_ux.py <work>` then `… --eval-args` | pages, `eval-args.json` |
| 5 | **Evaluate.** Evaluator → evidence and standards skeptics in parallel → repair when they broke a lean flow or benchmark; then one synthesis. | `Workflow({scriptPath: "<skill>/workflows/evaluate.js", args: <eval-args.json>})` | a journal |
| 6 | **Lift.** | `python3 <skill>/tools/extract.py <work> <journal.jsonl> --eval` | `data/eval/`, `dropped.json`, `synthesis.json` |
| 7 | **Build.** | `python3 <skill>/tools/build_ux.py <work>` | every page and `index.html` |
| 8 | **Gate.** Strictly serial, one browser at a time. | `bash <skill>/tools/gate.sh <work>` | logs in a temp dir; `GATE PASS` |
| 9 | **Report.** Where the pages are, the counts, what stayed unverified. Offer to publish in one line; the pages are plain unless narration is asked for. | — | — |

**Scale:** step 2 runs 2 agents per brief group plus 2 per research set. Step 5 runs 3–4 per group plus 1. Fourteen flows in seven groups with three research sets came to 20 + 29 agents. State the count before each workflow runs. Invoking this skill is the opt-in to its two workflows.

`skip_research: true` in the brief reuses an earlier yardstick and benchmarks. Copy their `data/*.json` into the work dir first.

## Rules that hold every run

- **Read-only against the app.** Mapping and evaluation agents edit nothing, run no builds, tests, browsers or installs. The pages are written only into the work dir.
- **The code is the truth** when it and a capture disagree. Captures show what a person sees; they never judge.
- **Every claim carries its source.** A step cites file:line; a criterion and a benchmark row cite a URL a checker re-fetched. A benchmark tap count the help page does not support is marked unverified, never guessed.
- **Two skeptics, either can kill.** If the evidence lens or the standards lens refutes a finding, it is dropped and recorded in `dropped.json`. The standards lens sets severity (NN/g 0–4). It may add at most two missed findings per flow.
- **KLM gives floors, not stopwatches.** It models an expert making no errors. The extra M per unlabeled step is a practitioner convention, and the page says so.
- **A flow that is fine is reported as fine.** The operator's question is tested, not confirmed.
- **No project words in the skill.** Product name, scope, audience, capture names and guide links all come from `ux.config.json`. The battery fails on a baked-in project string or an operator path.

## Inputs the skill needs

- **A codebase** the agents can read, ideally with a codebase map (`mcp__gabe-map__*`). Name the map tools in the brief's `code_search`.
- **Captures**, strongly recommended: a narrated guide or screenshots of the live app, plus 3×2 contact sheets of clips. Findings embed their stills. Without captures the mapping is code-only, and the report must say so.
- **The operator's question** (`operator_quote`): the evaluation and the synthesis answer it.

## Pages

A flow page has these sections:
- the flow as it stands: a spine diagram with status marks, and the full map;
- every state as a graph, which becomes a compare tool when the evaluation carries proposal ops;
- decisions to settle;
- what the person has to notice;
- findings against the yardstick;
- how other apps do it;
- a leaner flow;
- earlier audits.

The overview carries the scorecard, priorities, patterns, severity, strengths and the method. The yardstick carries the criteria, the cost model, the severity scale and the apps compared. Anatomy and gates: `references/pages.md`.

## Targets

| Target | State |
|---|---|
| **hub** (today) | `index.html` frames the pages the way the command center's sidebar will: groups from `ux.config.json`, deep links `#<flow>/<section>`, a phone sheet. `tools/check_hub.mjs` gates it. |
| **center** (later) | One center page per flow, with the eight sections as sub-nav. This waits on the center's navigation carrying them. `references/center-target.md` holds the contract and what is missing. |

## References

| File | Holds |
|---|---|
| `references/method.md` | the pipeline in full, merge rules, KLM conversion, severity, honesty rules, scale |
| `references/data-model.md` | brief, config, flow, evaluation, proposal ops, decisions, synthesis, rubric and bench schemas |
| `references/pages.md` | page anatomy, diagrams (spine, full map, state graph, compare), the gate, the narrated pilot |
| `references/center-target.md` | the command-center target: the sections it needs, the hub as stand-in, integration status |

## Tools

`tools/build_ux.py` renders the pages. It loads `flowmap.py`, which draws the diagrams, and `hub_kit.py`, the hub frame. It also loads gabe-artifact's `narrate-build.py` for the chrome kit and icons, so gabe-artifact must be installed beside it.

The other tools:
- `tools/extract.py` lifts the journals into `data/`;
- `tools/gate.sh` runs gabe-artifact's chrome and motion gates, then `check_hub.mjs`;
- `tools/shot_el.mjs` screenshots one element at reduced motion.

Battery: `tests/gabe-ux/run.sh`.
