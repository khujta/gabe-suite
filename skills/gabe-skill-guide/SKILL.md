---
name: gabe-skill-guide
description: "A field guide to one Claude Code skill, built the same way every time. It tries the skill on one subject three times, small, typical and stretch, by one subagent each, measures every run from its transcript (the model's time, the tools' time, turns, tokens, the skill's files it read) and checks every result again by hand. Then it writes a page that sells the skill to whoever would use it: its two labels and its status, what a run costs by mode, what it can do, how to ask for it, where it is strong and what to watch, how it works inside, and what waits on the owner. A narrated, animated page on gabe-artifact's engine (1.10.0 or later), in Look A, set in Computer Modern, with a Focus mode that hides the running text. Checks and logs stay in the ledger and an evidence book for the host's dashboard."
when_to_use: "After a skill is tried or installed, to keep one page per skill that says why we have it and what it can do: a skill tried in a lab, a skill a team is about to rely on, a skill whose reasons nobody wrote down. Not for deciding whether a skill is safe to install (a static review, collisions), not for a skill's own tests, and not for a page about an app (gabe-artifact, gabe-imagine)."
metadata:
  version: 0.8.1
  status: "proof of concept: the first guide is anatomy's, on its own dial gauge"
---

# Gabe Skill Guide: why we have a skill, what it can do, how to ask for it

## Gabe execution contract (E1–E7)

This skill runs under the suite execution contract — E1 EVIDENCE · E2 RUN-BEFORE-✅ · E3 NO SILENT DOWNGRADE · E4 REUSE FIRST · E5 STATE SYNC · E6 MISSING ANCHOR = STOP · E7 REPORT WHERE — floors, not ceilings; a skill's own gate may be stricter, never looser. Full text: `../gabe-docs/references/execution-contract.md` (if that file is missing, E6 applies — STOP).

## What it does

A skill's description says what it promises. A guide shows it working, so that months later, with many skills installed, anyone can open one page and find why we installed it and the ways to use it. It has two halves with two readers:

- **The page sells.** It opens on an executive summary of the skill, not of our trial: its status, what a run costs by mode, what an install adds to every session, then at a glance what it does, costs, needs, when and what to watch. Then what it can do (each capability with its example, tagged by where the example comes from), how to ask for it (the asks in use, with the run that tried each), where it is strong and what to watch for, how it works inside (its parts by when they reach the model, its steps with their gates and decisions), and the questions that wait on the owner. Every claim on it comes from what the runs showed.
- **The ledger measures.** The same subject asked of the skill three times, at three sizes, each by a fresh subagent on the same model, the cost read from each run's transcript, every check run again by the guide's author. Those numbers stay in `guide.json` and the evidence book, where a host's dashboard reads them; the page shows what a run costs (USD and minutes by mode, at the rates the ledger names), never a check, a transcript or a log.

The cost is never estimated. `tools/cost.py` reads it from Claude Code's own transcripts (`~/.claude/projects/…/subagents/agent-<id>.jsonl`): wall time split into the model's time and the tools' time, the turns, the tokens, and which files of the skill the run read. It reads numbers, labels and paths only, never the text of a transcript.

## Usage

`<skill>` is this skill's directory (`~/.claude/skills/gabe-skill-guide` once installed); `<work>` is one guide's work dir (outside any repo by default, e.g. `~/claude-lab/guides/<skill>/`).

- `/gabe-skill-guide <skill-name> [subject]` runs the loop below from the intake.
- `/gabe-skill-guide build <work>` re-scaffolds, lints, records and builds the page from an existing ledger.
- `/gabe-skill-guide check <work>` lints the ledger and rebuilds the evidence book (it stops on a changed source).

## The loop

Steps 1 and 8 end at an OWNER GATE: stop, show, wait for the owner's word.

1. **Intake.** Name the skill, its kind (`visual`: it makes something to look at; `text`: it answers, researches or writes), the subject all three runs build, the yardstick (the skill's own example of that subject when it ships one, else a past build of it with transcripts, else none), the model, and the budget: each run's cap, up to an hour for small and typical, the stretch's from the longest run the skill documents (`references/method.md` §1). **OWNER GATE 1:** the owner confirms the subject, the yardstick, the model and the caps before a run is spent.
2. **Ledger and footprint.** `python3 <skill>/tools/guide.py init <work> --skill <skill-dir> --subject "…" [--kind text] [--model …]`, then `guide.py footprint <work>`: what the skill costs to keep installed (for the host's dashboard).
3. **Brief and prompts.** One `brief.md` for the subject, then one `prompt.md` per run, written by the rules in `references/method.md` §2: the same brief, a bigger ask each time, the skill's own checks named, a notes file, the yardstick kept out of reach of the runs it measures.
4. **Runs, one at a time.** One subagent per run (the Agent tool, the model fixed, the prompt passed word for word, in the background), each in its own folder; the next starts when the last ends, so their minutes do not mix. Where the host keeps a run lock (`references/method.md`, «Host bindings»), take it before each run and free it on the notification. A headless run that waits on background agents needs `CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0`, its cap and a check that its last step ran (`references/method.md` §3). Then `guide.py cost <work> <run> <transcript>`.
5. **Verify by hand.** Run the skill's checks again yourself, capture the result (both themes, desktop and 390 px for a visual skill), drive what the prompt asked for, put it beside the yardstick, and record each check with its log: `guide.py check <work> <run> "<name>" pass|partial|fail|skip --detail "…" --log <file>`. Write the run's `gaps`, `reached` and `summary` in the ledger from what you saw, never from the run's notes (`references/method.md` §5).
6. **The showcase.** Write the page's half of the ledger from what step 5 saw (`references/method.md` §7): the two `labels` (one domain, what it works on; one verb, what it does; from the host's list when it keeps one, with the skills that share both), the promise, `why`, the opening (`status`, `in_use`, `price` with its modes, `rates` from the claude-api skill's pricing table with its source and date, and `glance`; `references/page.md` §1c), the `capabilities` (each with its still, its source tag and, for a page, a live view), the author's `range`, the `uses` with their asks (and the run that tried each), `strong` and `watch` (each watch with what to ask for), and the `asks`, whose every option names what it changes and who acts. Copy the stills into `page/shots/` (WebP keeps the page light). Write `topology.json`, the inside, from the skill's own lines (`references/page.md` §1b) and run `topo.py lint <work>`.
7. **The page and its gates.** `guide.py scaffold <work>` refuses a ledger missing any of step 6; it writes `page/` for gabe-artifact's engine with every figure generated from the ledger. Write the six scripts in `page/txt/` (`references/page.md`), `guide.py lint <work>`, record with gabe-voice (`voice.py record`, in the background; the page says `"voice": "queue"`) and build with gabe-artifact 1.10.0 or later (`narrate-build.py`; its Focus mode and Computer Modern), then `guide.py evidence <work>`. Run `verify-artifact-chrome.mjs`, `verify-narration.mjs` and `verify-motion.mjs` one at a time through `~/.local/bin/heavy` where it exists; look at the page at desktop and 390 px in both themes. Deliver only on green and paste the counts.
8. **Report.** The page's path, the evidence book's, the work dir, and the one line the guide ends on. **OWNER GATE 2:** the owner answers the questions in the page's last section (Waiting on you) and pastes them back; each answer does what its option said, nothing else moves. Then close the guide: the answers go to `closed` in the ledger, `asks` empties, and a scaffold and build drop the last section (`references/method.md` §6).

## Tools

All under `<skill>/tools/`, Python 3 standard library only.

| Tool | Command | Writes |
|---|---|---|
| cost | `cost.py measure <agent.jsonl> [--needle <dir/>] [--md f] [--json f]` · `cost.py trace "<dir/>"` · `cost.py footprint <skill-dir>` | nothing unless `--md`/`--json` |
| guide | `guide.py init · footprint · cost · compare · check · scaffold · lint · evidence <work> …` | `guide.json`; `page/` (scaffold); the evidence book |
| topo | `topo.py inventory <skill-dir>` · `topo.py lint <work>` · `topo.py today -o <file> <work> …` | nothing unless `-o` (a plain page of the topology, for gabe-lab's capture) |

`ledger.py` (the ledger and its measuring commands), `opening.py` (the opening and the asks) and `inside.py` (the inside's two figures, from `topology.json`, the inventory and the footprint) are libraries guide.py imports.

`cost.py trace` finds every agent that wrote under a folder: the yardstick's original build, when agents built it. `guide.py compare <work> "<label>" <agent.jsonl>` measures one such transcript into the ledger, hashed as a run is. Exit codes: 0 done · 1 refused or nothing matched · 2 usage.

## Files in a work dir

```
brief.md                         the subject, written once, read by every run
runs/1-small/prompt.md …         one prompt per run, and everything the run delivered (it writes only in its folder)
verify/                          what the guide's author ran again: logs, captures, drive scripts
guide.json                       the ledger: the showcase (promise, why, capabilities, range, uses, strong, watch, asks)
                                 and the measure (footprint, runs with cost, checks, gaps; compare; extra_numbers)
topology.json                    the inside: runs, gates, outputs, needs, steps, each citing a line of the skill
page/                            gabe-artifact's work dir: narration.json, body.html, page.css, page.js (generated);
                                 txt/*.txt (written by hand, never overwritten); shots/, mp3/
page/<skill>-guide.html          the guide, standalone; page/<skill>-guide.evidence.html the evidence book
```

## Rules

- **The page sells, the dashboard measures.** Status, what a run costs, capabilities, examples, uses, strengths and limits go on the page; checks, transcripts and logs stay in the ledger and the evidence book for the host's dashboard. A USD on the page is reported by Claude Code or worked out at the ledger's `rates`, never from memory.
- **The opening is the skill's own.** «At a glance» opens on a sentence no sibling guide shares word for word; `guide.py lint` refuses one that does.
- **Both themes are designed.** The blackboard stage is the dark theme's; in the light theme the boards are the page's own card. Every still on a board gets a light twin captured the same way (`<name>-light.<ext>` beside it in `page/shots/`), and a live page opens in the theme on show. A still without a twin shows in both themes: right for print sheets, wrong for a capture of a dark figure.
- **A live view never scrolls inside the page.** *Try it live* fits the frame to its figure: the frame takes the figure's height, an anatomy figure keeps the width it was drawn for, scaled to the frame as its still is, and the wheel always moves the page. Words that would make the frame taller go behind the ⓘ beside the action: an anatomy figure's legend (its keys and caption, read from the page at scaffold) opens there as a card on hover, on focus or with a tap.
- **Two labels, never three.** One domain and one verb, the primary of each; a second candidate stays in the host's list as `also`. Scaffold refuses a ledger without both.
- **Every claim comes from a run or a named example.** Each capability says where its example comes from: *Tried here* (a run of this guide), *In use here* (a page that relies on it), or *The author's* (shipped with the skill, not tried here). A strength or a limit names the build that showed it.
- **A question changes something.** Every option of an ask says what it changes (a file, a step, a spend) and who acts; scaffold refuses one that does not. «Nothing moves until you answer» is said only when something does wait: the ask's `waits`.
- **Every number the voice says is in the ledger:** a `[[n:shown|spoken]]` pair whose shown side `lint` finds there; a constant from the brief goes in `extra_numbers` with its source.
- **The author re-runs, the run is not quoted.** A run's notes list what it did not do; they never say how it looks beside the yardstick. The anatomy REACH that led to this skill had every check green and notes that never said the figure came out without colour.
- **One run at a time, one model.** Parallel runs share the machine and their minutes mix; a second model is a second guide.
- **Transcripts give numbers only.** Never copy a transcript's text, a command or a prompt sent to an agent into a guide.
- **A run that a classifier or a permission refuses** is reported as refused, with the reason, and retried through the Agent tool; never a silent skip (E3).
