---
name: gabe-simplify
description: "A cleanup run on one project folder, on a branch of its own, in two passes. First desloppify (a codebase health CLI) scans the folder, has blind reviewers score it, triages what they found and works the fix queue; then Claude Code's bundled /simplify reviews that run's whole diff and finishes what the first pass left half done. Every commit passes the project's own checks first. At the end every test that passed before is matched by name to its result now, the checks run again, and a report leads with the tests, the checks and the diffs, then the fixes a person would notice and what was named and left for the owner. Never pushes, opens a pull request or merges: the branch stays local."
when_to_use: "Clean up a codebase or one project of a monorepo: duplicated helpers, hand-copied guards, dead code, conventions that drifted, folders that grew tangled, with the real fixes found on the way. Before a big refactor, after a burst of feature work, or on code nobody has tidied. Not for one diff before a commit (gabe-commit's simplify tier), not for hunting bugs (gabe-review), not for a read-only X-ray of where a codebase hurts (gabe-health)."
disable-model-invocation: true
metadata:
  version: 0.2.0
  status: "early: run end to end once on a real project (one API folder, unattended after the owner gate, every commit green alone); its two passes measured on two real apps"
---

# Gabe Simplify: clean one folder in two passes, and prove nothing broke

## Gabe execution contract (E1–E7)

This skill runs under the suite execution contract — E1 EVIDENCE · E2 RUN-BEFORE-✅ · E3 NO SILENT DOWNGRADE · E4 REUSE FIRST · E5 STATE SYNC · E6 MISSING ANCHOR = STOP · E7 REPORT WHERE — floors, not ceilings; a skill's own gate may be stricter, never looser. Full text: `../gabe-docs/references/execution-contract.md` (if that file is missing, E6 applies — STOP).

## What it does

Two tools, each doing the part it is good at, on a branch the owner can take or drop:

1. **desloppify finds what to fix.** Its scan counts the mechanical debt (duplication, dead code, smells), blind reviewer agents score the design, a triage orders the queue, and the run works the queue one green commit at a time. This is the pass that turns up real fixes: an authorization check missing on one function, a sign-in that leaked the last account's scope, a stale stream.
2. **/simplify finishes the job, cheaply.** Claude Code's bundled `/simplify` reads the first pass's whole diff with parallel review agents (reuse, simplification, efficiency) and applies what they agree on. It does not hunt bugs and changes no behaviour, but it carries a half-made convention through the files the first pass missed, fixes docs that name moved paths, and names the gaps it saw without closing them.
3. **The proof.** Every test that passed at the start is matched by name to its result at the end (moved files followed), the project's whole check list runs again, and the report says what changed for a person using the app, before any score.

Why both, and not Anthropic's `code-simplifier` plugin: on the same projects that plugin cost about as much as the first pass and fixed nothing a person would notice, and it brought its own TypeScript style to a codebase that never asked for it. `/simplify` as a second pass cost a tenth of the first.

## Usage

`<skill>` is this skill's directory (`~/.claude/skills/gabe-simplify` once installed).

- `/gabe-simplify <folder>` runs both passes on one project folder (default cap 90 minutes).
- `/gabe-simplify <folder> --minutes 45` sets the cap; the second pass and the proof get their time out of it.
- `/gabe-simplify <folder> --only simplify --base <ref>` runs only the second pass and the proof, on the diff from `<ref>` (a feature branch's work, another cleanup). desloppify is not needed for this.
- `/gabe-simplify <folder> --dry-run` stops after the first scan: what the run would work on, at the cost of a few minutes.
- `/gabe-simplify <folder> --only simplify --base <ref> --stay`, on a `gabe-simplify/` branch, resumes a run in a fresh session: the second pass and the proof on the branch the first pass left, with that run's baseline carried over.

## Needs

- `desloppify` on PATH at the pinned version, installed as `references/install.md` says. Preflight stops with exit 3 when it is missing (not for `--only simplify`).
- A git repository with nothing uncommitted inside the folder.
- The project's checks: lint, types, tests, and the CI's other gates (API drift, schema snapshots, custom gate scripts). Its CLAUDE.md, CI workflow or `mcp__gabe-kdbp__verify_commands` names them.
- One project per run. In a monorepo, run once per project folder; desloppify scans one coherent project at a time.

## The run

Step 1 ends at an OWNER GATE: stop, show, wait for the owner's word. After it the run goes on its own until the report.

1. **Intake.** Name the folder, its language, its checks as its CI runs them (every gate, not only the tests), the generated files nobody edits (to exclude), the test runner, the cap, and, when the folder serves an API, how to dump its spec from the code (FastAPI's `app.openapi()`, the project's export script): a gate that compares committed files cannot see a change in what the code serves. Run `python3 <skill>/scripts/preflight.py <folder> --check` and show what it found. **OWNER GATE:** the owner confirms the checks, the exclusions and the cap before anything is spent.
2. **Preflight and baseline.** `python3 <skill>/scripts/preflight.py <folder> [--base <ref>] [--stay]` creates the branch `gabe-simplify/<date>-<folder>` from HEAD, keeps `.desloppify/` and `.gabe-simplify/` out of git through the repo's local exclude file, and writes `run.json` in the run dir it prints (`<run>` below). Then, on the untouched tree: `bash <skill>/scripts/checks.sh <folder> <run>/checks-base.txt "<check>" …` and `bash <skill>/scripts/run-tests.sh <folder> <runner> <run>/tests-base`, and the spec dump to `<run>/spec-base.json` when there is one. A red check at the start stops the run: the cleanup cannot prove it kept what was already broken. With `--stay`, preflight carries the first run's baseline (`run.json`'s `carried_baseline`) and these two commands are skipped; with `--only simplify` alone, the baseline is the tree the second pass starts from.
3. **Pass 1, desloppify.** `references/desloppify-pass.md`: exclusions, scan, the blind review, triage, the fix loop, the rescan. One commit per logical batch, the checks green before each. Leave enough of the cap for steps 4 to 6 (about 15 minutes on a 50,000-line project). If the session's context was compacted during the pass, stop after its notes and hand the owner the resume line above (`--base` is `run.json`'s `base`): the second pass reads the whole diff better from a fresh context.
4. **Pass 2, /simplify.** `references/second-pass.md`: invoke the bundled skill on `<base>...HEAD` for this folder, check what it changed, commit inside the folder and outside it separately, record what it named and left.
5. **Proof.** `references/verify-and-report.md`: the checks at HEAD, the tests at HEAD, `python3 <skill>/scripts/tests_match.py <run>/tests-base.xml <run>/tests-head.xml --out <run>/tests-match.json` (`.json` for jest), the diff counted.
6. **Report and hand back.** Write `<run>/REPORT.md` from the template in `references/verify-and-report.md`, then tell the owner the branch, the report's path, the one-line verdict and how to take the branch or drop it. Never merge it.

## Rules

- Never push, open a pull request or an issue, or merge. Never run `desloppify setup`, `desloppify update-skill` or `desloppify config set commit_pr`, and skip the upstream-fix advice desloppify gives: a tool problem goes in the run's notes.
- Never use a `--force` flag of desloppify (`--force-rescan`, `--force-review-rerun`, `--force-resolve`), and never give an attestation for a step that did not happen. When the tool blocks, take its own path (fix, triage, skip with a real reason) or stop there and write down where and why.
- Every commit: the project's checks (`scripts/checks.sh`) and the tests of what the batch touched pass first; stage the files that batch touched by name, never `git add -A` or `git add .`. Never weaken, skip or delete a test, and never lower a threshold to make a check pass.
- Treat each finding as a claim: read the code before acting on it. A finding that is wrong gets skipped with the reason.
- A fix that changes what a user or caller sees (who may act, what is shown, what is returned) gets its own commit whose message starts `fix:` and names the behaviour, with a test that pins it where one can be written. A value that reads as a product decision (a cap, a limit, a price) is not changed in a cleanup: name it for the owner.
- Write only inside the folder and the run dir. Edits a helper made elsewhere are reverted before a commit, except the second pass's own doc fixes, which get their own commit (`references/second-pass.md`).
- Install nothing during a run: `UV_OFFLINE=1` and `npm_config_offline=true` on every shell command that touches the project, and `<skill>/scripts/bin` first on PATH (it turns off one detector that would fetch jscpd from npm).
- In a project with `.kdbp/`, run no lifecycle command and do not edit `.kdbp/`: the branch goes through the owner's own review and commit gates when they take it.
- On a machine with `heavy`, every check, typecheck, lint, test or build runs through it, one at a time (the two scripts do this themselves).

## What a run costs

Measured on two real apps with Sonnet 5.5 at list price, one project of 50,000–55,000 lines each:

| Pass | Time (wall) | Model time | Price |
|---|---|---|---|
| desloppify, the full loop | 56–72 min | 59–98 min (reviewer agents in parallel) | $23–34 |
| /simplify on that diff | 3–36 min (mostly waiting on the tests) | 4–7 min | $2–4 |
| The whole skill, end to end (both passes and the proof, one API project) | 74 min | 62 min (27 helpers) | $32 |

The proof adds one full run of the tests and checks at HEAD. A `--dry-run` costs a scan and a status, a few minutes.

## What to watch

- **The score is not the result.** desloppify's strict score jumps from about 22 to about 75 when the blind review lands, before any fix; a second review moved single dimensions by up to 12 points either way. The report leads with tests, checks and diffs, and gives the scores last.
- **The tool may refuse to rescan** while plan items remain, and a re-review may wait on a drained queue. Stop there honestly; never force.
- **Helpers stray.** desloppify's fix agents have edited files outside the folder and changed a product value inside a cleanup. Check `git status` before every commit.
- **One tree, one writer.** Agents writing to the same tree at once made a commit that failed on its own. Fix in sequence, or on disjoint files.
- **Checks beyond the tests.** The slips the runs left were in CI gates nobody ran (an API spec not regenerated, a gate reading a moved file). Run the whole list from the intake.

## Neighbours

- `gabe-commit`'s simplify tier: one commit's changed code, offered at the commit gate. gabe-simplify is a folder on a branch, run on purpose.
- `gabe-review` hunts bugs in a diff; run it on the branch before merging it. `gabe-health` reads where a codebase hurts from its history, without changing it; a good way to pick the folder.
- `references/install.md`: what is installed, from which pinned commit, and how to check it.
