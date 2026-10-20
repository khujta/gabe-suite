---
name: gabe-lab
description: "A block lab for tuning an existing app's UI with its owner. Claude maps the app's blocks (regions of a screen the owner names), captures the running app, and builds one static page per block: a matrix of variants by densities, a Focus view beside the app as it ships, a Components view of every look, and a settings rail for the app state, layout, shape, look and fields. The owner copies one complete line per layout and pastes it back; a tool turns the lines into rulings, a dated log and a port checklist. Pages open from disk with no server, so it fits any web app."
when_to_use: "Redesign or declutter an existing web UI by looking at real variants before touching code; compare layouts and densities for the regions of a screen; let the owner decide field by field what shows, folds or hides; record those decisions as lines a port can follow. Not for a single mockup (gabe-mockup), a flow audit (gabe-ux) or a design from a blank page."
metadata:
  version: 0.2.0
  status: "v0.1: block lab, matrix, focus, components, screen composer, capture, rulings. The layout composer with presets and narrated walkthroughs are not built."
  method: "Capture the running app, draw every variant from the capture only, let the owner tune and paste complete lines, rule them, port from a checklist, recapture"
---

# Gabe Lab: show the blocks, let the owner tune them, take the decision back as a line

## Gabe execution contract (E1–E7)

This skill runs under the suite execution contract — E1 EVIDENCE · E2 RUN-BEFORE-✅ · E3 NO SILENT DOWNGRADE · E4 REUSE FIRST · E5 STATE SYNC · E6 MISSING ANCHOR = STOP · E7 REPORT WHERE — floors, not ceilings; a skill's own gate may be stricter, never looser. Full text: `../gabe-docs/references/execution-contract.md` (if that file is missing, E6 applies — STOP).

## What it does

It lets the owner go to all the different blocks in an application, see them as a matrix, focus on components, and modify them. A block is a region of a screen the owner names (a top bar, a list, a side card). Claude captures the running app, then draws each block in a few variants at every density from that capture, next to the app exactly as it ships ("Today"). A rail on the left holds every section where the owner tunes what example of the app's state is shown, the layout, the shape, the look and the fields, and a "Your lines" section that carries the decisions back. The owner pastes the lines into chat; `rule.mjs` records them. Nothing in a lab is typed by hand: every value comes from the capture, and a field the app does not draw today is marked "Needs code".

## Usage

`<skill>` is this skill's directory (`~/.claude/skills/gabe-lab` once installed). `<lab-dir>` is the project's lab folder (`docs/design/lab/` by default, any path works).

- `/gabe-lab` reads `references/method.md`, finds where the project stands (lab dir? capture? blocks? rulings?) and takes the next step of the loop below.
- `/gabe-lab init <lab-dir>` runs `node <skill>/tools/scaffold.mjs <lab-dir>`, then edits what it wrote for this app: `lab.config.js` (scaffold already gave it a `storage` key of its own, since labs opened from disk share one `localStorage`; leave `capture.attr` out) and the minimal `capture.config.json` (`app.url`, the attribute, one state; grow it from `templates/capture.config.example.json`).
- `/gabe-lab capture` runs the capture, then `scaffold --update` to refresh the pages.
- `/gabe-lab block <id>` adds one block (`scaffold <lab-dir> --new-block <id> "<Title>"`), writes it from the capture and checks it.
- `/gabe-lab check` runs the headless probe over the whole lab.
- `/gabe-lab rule <paste>` records the lines the owner pasted back.

Every tool takes the lab dir first. Browser runs (`capture`, `check`) go one at a time, wrapped in `~/.local/bin/heavy` where it exists; the tools never call it themselves.

## The loop

Steps 1, 3, 5 and 7 end at an OWNER GATE: stop, show, and wait for the owner's word before the next step.

1. **Map the blocks, macro first.** Ask the owner which regions of which screens to tune. Name each one (id, title, what it is for) and list the app states that matter, including the failure and empty ones. Coarse regions before small pieces. Details: `references/method.md`. **OWNER GATE 1:** the owner confirms the block list and the states to capture.
2. **Capture.** `init`, then write `capture.config.json` (one entry per state, one per openable fragment such as a menu). Start the app at `app.url` and make sure Playwright resolves (`capture.md`, "Before the first capture"), then `~/.local/bin/heavy node <skill>/tools/capture.mjs <lab-dir>` and `node <skill>/tools/scaffold.mjs <lab-dir> --update`. Read the printed counts and the token table; a skipped state or a fallback token is a finding, not a warning to ignore. Details: `references/capture.md`.
3. **Spike ONE block.** Write that block only (`references/block-contract.md`): 3 to 5 variants with one ★ and reasons that include the cost, a few parts with looks, fields with priorities. Run `~/.local/bin/heavy node <skill>/tools/check.mjs <lab-dir> --block <id> --shots`, read the screenshots, then show the owner the page. **OWNER GATE 2:** the owner says whether the shape of the thing is right. Do not build the other blocks first.
4. **The rest.** Build the remaining blocks one at a time with what the spike taught, then `check` the whole lab (`/gabe-lab check`).
5. **Tuning rounds.** The owner opens the pages, tunes, clicks Copy in the rail and pastes the lines back (also from the All lines page). Answer in the owner's terms; change blocks only when a variant or look is missing. **OWNER GATE 3, every round:** the owner says "this round is done" or tunes again.
6. **Rule.** Write the pasted text to a file, run `node <skill>/tools/rule.mjs <lab-dir> <file> --dry-run --note "<why>"`, read the lint report, then run it without `--dry-run`. It writes `rulings.js` and appends `RULINGS.md` with a PORT CHECKLIST. Copy the suggested decision entry into the project's decision log when it keeps one.
7. **Port checklist into the project's plan.** Put the checklist items in the project's own plan or backlog as tasks, one block at a time, with the ruled lines attached. **OWNER GATE 4:** the owner approves the items and which block is ported first.
8. **Port in the app.** Change the app, not the lab, following the checklist: `show → hide` stops drawing a field, `needs code` builds a field and its data, `restructure` changes the layout, `build look` adds a look.
9. **Recapture.** Run `capture` again and `scaffold --update`. Today now shows the ported app, the ruling still stands, and `check` stays green. Report where the pages and `RULINGS.md` are.

Never run steps 3 or 4 on blocks the owner did not name, and never fan out agents to draw variants before the spike has been shown (one cheap single-agent spike first).

## What the owner sees

The settings rail, top to bottom. A control drawn as a glyph or one word carries its story in a hover card. The light runs both ways: hovering a box on the stage lights the controls that change it, and hovering or picking a control outlines and flashes the box. Details: `references/rail-and-views.md`.

| Rail section | The owner tunes | Changes the line |
|---|---|---|
| Head | block name, info card, **Copy** (always reachable) | no |
| Preview | which captured state of the app the stage draws (typical, empty, failed, derived) | no |
| Options | choices that are not fields or looks and name no element | yes |
| Layout | which layout (mode) is being set; each keeps its own variant, density and pins | yes |
| Shape | the variant (★ marks the recommendation) and the density dial | yes |
| Elements | the options that name what they change (`on`), one band per element: its icon, then a row of glyphs per option | yes |
| Order | the block's parts as chips in regions: drag or arrow keys | yes |
| Look | icon set, skin, and the look of each component | yes |
| Fields | per field: Auto, Show, Fold, Hide; the "+ more" row | yes |
| Your lines | the complete line per layout, Copy, Recommended or Ruled, Clear pins, paste and Load | is the line |

The stage has three views, plus two pages that are not one block's.

| View | Shows |
|---|---|
| Matrix | every variant at every density, Today above, a tag on the cell each layout uses; click a cell to open Focus |
| Focus | Today beside the live variant, what shows, folds and hides, the components in use, "Needs code" |
| Components | every look of every part side by side, drawn in the current variant's frame; hover a look and the rail lights what changes it |
| All lines | every block's lines to copy at once, the cards drawn from the saved picks |
| Screen | the blocks placed on a grid as one screen, or the captured screen as it ships |

## When the owner pastes a line

A line is `block:<id> [mode=…] variant=… density=… icons=… skin=… [options] [order=…] [<part>.style=…] [| pinned: …] [| auto: …]`, one per layout. Lines may arrive run together on one row; the splitter breaks them at `block:`.

1. Save the paste to a scratch file and run `rule.mjs … --dry-run`. Each line is linted with the kit's own `LAB.lintLine`; every token the kit would skip is printed as `ignored: <reason>`. Show the owner those reasons; do not drop them quietly.
2. Never edit `rulings.js` by hand and never patch a block file to match a line. `rule.mjs` rebuilds the ruling, proves it reloads to the same view in every layout, and only then writes.
3. A line that is not a block line, or names an unknown block or layout, writes nothing (exit 1). `--strict` also stops on ignored tokens.
4. A new paste replaces the lines of the layouts it names; the other layouts and blocks keep theirs. The line grammar and the file formats are in `references/lines.md`.

## Tools

All under `<skill>/tools/`, Node 18+, no dependencies except Playwright (resolved at run time) for `capture` and `check`. These are the commands (each prints its usage with `--help`, except `build-icons`):

| Tool | Command | Browser |
|---|---|---|
| scaffold | `node scaffold.mjs <lab-dir> [--update] [--force-pages]` · `node scaffold.mjs <lab-dir> --new-block <id> "<Title>"` | no |
| capture | `~/.local/bin/heavy node capture.mjs <lab-dir> [--only <stateKey>]` | yes |
| check | `~/.local/bin/heavy node check.mjs <lab-dir> [--out <dir>] [--shots] [--block <id>] [--quick]` | yes |
| rule | `node rule.mjs <lab-dir> <pasted.txt \| -> [--dry-run] [--note "<why>"] [--date YYYY-MM-DD] [--strict]` | no |
| icons | `node icons.mjs [filter] [<lab-dir>]` lists the icon names a block can draw | no |
| build-icons | `node build-icons.mjs <lucide-react-dir> [--add a,b] [--out file]` | no |

The other files in `tools/` are library modules the commands import; they have no command line and print nothing: `check-block`, `check-pages`, `check-lib`, `check-roundtrip`, `capture-inpage`, `capture-css`, `capture-assets`, `rule-diff`, `scaffold-pages`, `lines`, `kit-order`, `_playwright`. (`capture-css.selftest.mjs` is a no-browser self-test: `node tools/capture-css.selftest.mjs`.)

`check` reads the lab as well as the pages. It prints one line per failure and `check: PASS n/n`, and writes `record.json` and, with `--shots`, screenshots to the folder it names. Typical failures it names: a console error (a block that reads a field, option or part it did not declare; a block id equal to a kit class), a generated page that is stale or does not link an existing `<id>.css` (`run scaffold --update`), a `capture.attr` that differs from the snapshot's, a state key the capture lacks, a cell that drew nothing (`[missing]`, `[empty]` or `[error]`), a missing icon. A row ending `skipped: <why>` passed because the block has nothing to test there (no fields, no `ctx.arrange`); a `note:` line (the capture is older than `capture.config.json`, or the app renders in quirks mode, which the lab draws in standards mode) does not fail.

Exit codes: capture 0 done, 1 an assertion failed (files are written first) or a setup step failed (nothing written), 2 usage, config or an unreachable `app.url` (nothing written). check 0 pass, 1 fail, 2 the lab cannot load. rule 0 done, 1 refused (a bad line, an unknown or unloadable block, a config problem), 2 unreadable input. scaffold 0 done, 1 error (`--update` and `--new-block` need an existing lab dir with `lab.config.js`). icons 0, 2 usage.

## Files in a lab directory

```
lab.config.js  capture.config.json  capture.hooks.mjs?   project-owned: you and the owner edit these (scaffold writes the first two; the hooks file you copy from templates/)
<block>.js  <block>.css?                                  project-owned: one block per file
capture/   snapshot.js snapshot.css fonts.css assets/     generated by capture; never edited
kit/                                                      vendored by scaffold from <skill>/kit; never edited
<block>.html  index.html  screen.html                     generated by scaffold
rulings.js  RULINGS.md                                    written by rule.mjs; never edited by hand
```

## Rules that hold every run

- **Honest by construction.** A variant draws only what the capture holds. A field the app does not draw today is `isNew` and shows under "Needs code". Absent data says "no due date", never a bare 0.
- **Today is untouched.** It is the captured markup in the app's own CSS, captioned "the app as it ships, not your picks".
- **Complete lines.** A line carries every option, look and pin, then what the density gives the other fields, so it reads the same whatever the lab recommends later.
- **The kit is never edited in a lab.** A kit defect is fixed in the skill's source repository and the skill reinstalled, then `scaffold --update` refreshes the lab's copy; a workaround for one project belongs in the block file. Never patch an installed copy or a lab's `kit/`. No secrets in any lab file; a login comes from the environment.
- **Rerun `scaffold --update` after creating or removing a block's `<id>.css`** (or editing `files`, skins or the config's blocks); `check` fails on a page that is stale or does not link a file that exists.
- **Serial and small.** One browser job at a time. A block that grows past its budget is split, not stretched. What v0.1 leaves out is listed in `references/method.md`.

## References

| Read | For |
|---|---|
| `references/method.md` | the loop with its gates, picking blocks, writing variants honestly, tuning rounds, rulings to port, scale limits, what is out of v0.1 |
| `references/block-contract.md` | every `LAB.block` key and `ctx` member, extract patterns, sketches, states, options, order, a worked example |
| `references/lines.md` | the line grammar, completeness, modes, lint messages, hash and storage keys, `rulings.js`, `RULINGS.md` |
| `references/rail-and-views.md` | each rail card, the three views, Today isolation, All lines, Screen, themes, accessibility rules |
| `references/capture.md` | before the first capture (serving the app, Playwright), `capture.config.json`, steps, hooks, privacy, fragments, tokens, CSS rewriting, limits, apps behind a login |
| `references/config.md` | every `lab.config.js` key, skins, icon sets, themes |
| `references/lessons.md` | the rules and anti-patterns for building and running a lab, each with its reason |
