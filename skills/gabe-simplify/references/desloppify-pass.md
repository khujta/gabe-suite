# Pass 1: desloppify's loop, as gabe-simplify runs it

desloppify (`references/install.md`) keeps its state in `<folder>/.desloppify/` and tells the agent what to do next through `desloppify next`. This page is the loop in the order a run takes it, with the places where gabe-simplify's rules differ from the tool's own advice. `<folder>` is the project folder, `<run>` the run dir preflight printed, `<skill>` this skill's directory.

## 0. The shell

Start every shell command that touches the project with:

```bash
export PATH=<skill>/scripts/bin:$PATH DESLOPPIFY_NO_BADGE=true UV_OFFLINE=1 npm_config_offline=true
```

The first entry turns off the jscpd detector (it would run `npx --yes jscpd`, an unpinned download). `DESLOPPIFY_NO_BADGE` keeps the tool from writing a scorecard image into the project. The last two make uv and npm fail rather than fetch.

## 1. Exclusions and the first scan

1. Exclude the generated files the intake named: `desloppify exclude <path>` for each, from `<folder>`.
   A generated route tree (file-based routing) is the exception worth knowing: excluding it makes every live route look like an orphan file. Leave it scanned, or expect orphan findings for routes and skip them with that reason.
2. `desloppify --lang <python|typescript|…> scan --path .` from `<folder>`, then `desloppify status > <run>/status-start.txt`.
3. `desloppify next`. It names the next step: usually a review request before any fix. With `--dry-run`, stop here and report the status and the first ten items of `desloppify plan queue`.

## 2. The blind review (the scores and most of the real findings come from here)

1. `desloppify review --prepare`. It writes `query.json` and `.desloppify/review_packet_blind.json`. When it writes no blind packet, `desloppify review --run-batches --dry-run` does (seen on a real run); use that packet, never the targets in `query.json`.
2. Read the dimensions and their definitions from `query.json` (`dimension_prompts`). Group them into three or four batches by theme (architecture, code quality, testing, conventions).
3. Launch one reviewer per batch with the Agent tool (`subagent_type: general-purpose`, `model: sonnet`), in waves of three to five, and wait for a wave before the next. Each reviewer gets only:
   - the folder path and its batch's dimensions with their definitions;
   - the blind packet's path (`.desloppify/review_packet_blind.json`), never `query.json`'s targets or any score;
   - its output path, `<run>/review/batch-<N>.raw.txt` (plain text holding JSON, never a `.json` name);
   - the format: `{"assessments": {"<dimension>": 0-100}, "findings": [{"dimension", "identifier", "summary", "related_files", "evidence", "suggestion", "confidence"}]}`, `"findings": []` when it finds nothing; `related_files` and `evidence` are lists of strings (the import refuses anything else);
   - the integrity rule: score from code evidence only, no target, when evidence is mixed score lower and say why, score every dimension given.
   No conversation history goes to a reviewer. If one comes back empty or cut short, rerun that batch alone, in a smaller wave.
4. Merge: average a dimension scored by more than one batch, concatenate the findings, write `<run>/review/merged.json`.
5. Import: `desloppify review --import <run>/review/merged.json --manual-override --attest "Claude subagents ran blind reviews against review_packet_blind.json"`. That attestation is true only when step 3 happened as written; otherwise import without it and say so in the notes.
6. Scan again as its own command (`desloppify scan --path .`), not with `--scan-after-import`, then `desloppify status` and note the scores. The strict score jumps here, before any fix.

## 3. Triage

1. `desloppify plan triage --run-stages --runner claude` prints the stages (observe, reflect, organize, enrich).
2. For each stage: `desloppify plan triage --stage-prompt <stage>`, one subagent (`model: sonnet`) with that prompt, then `desloppify plan triage` to see the result, then `desloppify plan triage --confirm <stage> --attestation "<what that stage actually did>"`.
3. `desloppify plan triage --complete --strategy "<the execution plan>" --attestation "<what was done>"`.

Each attestation describes its own step. One pasted text for several stages is not an attestation.

The tool refuses, and the fix is to do what it asks, not to force it: an observe report that does not cite the findings by their full IDs; a cluster with fewer steps than issues; a step that names a path that does not exist. A cluster step that would write outside the folder (a decisions file, `.kdbp/`) is held for the owner, not done.

## 4. The fix loop

Repeat until the queue is empty or the cap's fix time is spent:

1. `desloppify next` (or `next --cluster <name>` to work a group). Read the finding, then the code it points at. A finding that is wrong (a public key flagged as a secret, a route flagged as an orphan, a "duplicate" that differs on purpose) gets `desloppify plan skip <id> --note "<reason>"`, or wontfix with the reason, and the run moves on.
2. Fix it properly: if the convention spans twenty files, touch twenty files. A fix that changes behaviour takes the `fix:` commit of the SKILL's rules, with a test that pins it.
3. Resolve it the way `next` prints (`desloppify plan resolve <id>` with the attestation it asks for, true).
4. At the end of a logical batch:
   - `git status`: revert anything outside `<folder>` (`git checkout -- <path>`) and anything that changed a product value; note both;
   - `bash <skill>/scripts/checks.sh <folder> <run>/checks-latest.txt "<check>" …` until it exits 0, repairing honestly or reverting the change that broke it;
   - the tests of the files the batch touched (their test files, through `heavy`), or the whole suite when the batch changed something shared (a helper, a schema, a base class); every test must pass;
   - when the folder serves an API, dump its spec as at the baseline and compare it with `<run>/spec-base.json`: a difference is either the batch's named behaviour change or a slip to put back (a docstring the framework publishes counts);
   - `git add <each file of the batch>` and `git commit -m "gabe-simplify: <what changed> (desloppify <ids or cluster>)"`;
   - `desloppify plan commit-log record`.
5. Fix agents, when used, work one at a time or on disjoint files, so every commit passes the checks on its own.

## 5. The rescan and where to stop

- When the queue is empty, `desloppify scan --path .` and `desloppify status > <run>/status-end.txt`, then follow `next` into the next cycle if the cap allows.
- If the tool refuses a rescan (plan items remain) or a re-review (the queue must drain first), that is where the honest path ends for this run. Never `--force-rescan`, `--force-review-rerun` or `--force-resolve`.
- Stop the pass with the time steps 4 to 6 need still left.

## 6. The pass's notes

Write `<run>/desloppify-notes.md`:

- the exclusions and why;
- the scores (overall, strict, objective) after the first scan, after the review, at the end;
- every commit: its hash, its files, what changed, the finding it resolved; the `fix:` commits first;
- findings judged wrong and what was done instead; edits reverted (outside the folder, product values);
- where the tool blocked and what was done; the queue left (`desloppify plan queue | head -30`);
- tool problems seen (a crash, a count that looks wrong): for the notes only, never an upstream issue or pull request.
