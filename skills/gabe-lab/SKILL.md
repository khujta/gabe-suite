---
name: gabe-lab
description: "A block lab for tuning an existing app's UI with its owner. Claude maps the app's blocks (regions of a screen the owner names), captures the running app, and builds one static page per block: a matrix of variants by densities, a Focus view beside the app as it ships, a Components view of every look, and a settings rail for the app state, layout, shape, look and fields. The owner copies one complete line per layout and pastes it back; a tool turns the lines into rulings, a dated log and a port checklist. Pages open from disk with no server, so it fits any web app."
when_to_use: "Redesign or declutter an existing web UI by looking at real variants before touching code; compare layouts and densities for the regions of a screen; let the owner decide field by field what shows, folds or hides; record those decisions as lines a port can follow. Not for a single mockup (gabe-mockup), a flow audit (gabe-ux) or a design from a blank page."
metadata:
  version: 0.8.4
  status: "v0.7: block lab, matrix, focus, components, screen composer, capture, rulings; three areas on a block page (the top bar with the Layout picker, the settings rail in tabs, the Use case panel on the right), go-to-it in Focus with a Go back pill, and Undo; a block on several screens with Go to for an option another screen draws, the Look tab in sections; each block's latest round's choices marked in the rail; a scale of steps drawn as a slider. The layout composer with presets and narrated walkthroughs are not built."
  method: "Capture the running app, draw every variant from the capture only, let the owner tune and paste complete lines, rule them, port from a checklist, recapture"
---

# Gabe Lab: show the blocks, let the owner tune them, take the decision back as a line

## Gabe execution contract (E1–E7)

This skill runs under the suite execution contract — E1 EVIDENCE · E2 RUN-BEFORE-✅ · E3 NO SILENT DOWNGRADE · E4 REUSE FIRST · E5 STATE SYNC · E6 MISSING ANCHOR = STOP · E7 REPORT WHERE — floors, not ceilings; a skill's own gate may be stricter, never looser. Full text: `../gabe-docs/references/execution-contract.md` (if that file is missing, E6 applies — STOP).

## What it does

It lets the owner go to all the different blocks in an application, see them as a matrix, focus on components, and modify them. A block is a region of a screen the owner names (a top bar, a list, a side card). Claude captures the running app, then draws each block in a few variants at every density from that capture, next to the app exactly as it ships ("Today"). A rail on the left holds the settings, one tab at a time (shape, elements, order, look, fields), above a "Your lines" section that carries the decisions back; the layout being set is picked in the top bar; a **Use case** panel on the right holds what the stage shows (the captured state, the screen, choices that only pick what is drawn), none of it a decision. The settings that name an app state, a layout, a shape, a look or a field are all here. The owner pastes the lines into chat; `rule.mjs` records them. Nothing in a lab is typed by hand: every value comes from the capture, and a field the app does not draw today is marked "Needs code".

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
5. **Tuning rounds.** The owner opens the pages, tunes, clicks Copy in the rail and pastes the lines back (also from the All lines page). Answer in the owner's terms; change blocks only when a variant or look is missing. **A round that adds or changes a choice marks it:** tag each new or changed option, value, part, look, field or layout with `since: "<round id>"` (`valuesSince` for a value added to an older option; a round id is the date, then letters after a space for a second round that day: `"2026-10-25"`, `"2026-10-25 B"`). The rail marks what each block's newest round added, so a round that adds to one block moves that block's marks and leaves every other block's where they are (`references/block-contract.md`, "The latest round"). A round that changes no choice adds no tag. **OWNER GATE 3, every round:** the owner says "this round is done" or tunes again.
6. **Rule.** Write the pasted text to a file, run `node <skill>/tools/rule.mjs <lab-dir> <file> --dry-run --note "<why>"`, read the lint report, then run it without `--dry-run`. It writes `rulings.js` and appends `RULINGS.md` with a PORT CHECKLIST. Copy the suggested decision entry into the project's decision log when it keeps one.
7. **Port checklist into the project's plan.** Put the checklist items in the project's own plan or backlog as tasks, one block at a time, with the ruled lines attached. **OWNER GATE 4:** the owner approves the items and which block is ported first.
8. **Port in the app.** Change the app, not the lab, following the checklist: `show → hide` stops drawing a field, `needs code` builds a field and its data, `restructure` changes the layout, `build look` adds a look.
9. **Recapture.** Run `capture` again and `scaffold --update`. Today now shows the ported app, the ruling still stands, and `check` stays green. Report where the pages and `RULINGS.md` are.

Never run steps 3 or 4 on blocks the owner did not name, and never fan out agents to draw variants before the spike has been shown (one cheap single-agent spike first).

## What the owner sees

A block page has three areas, each with one job. The top bar: which page, which view, Today beside, and in its right corner the Layout picker. The settings rail on the left, everything that reaches the lines: a head, a bar of tabs, the open tab's pane, and Your lines. The Use case panel on the right, what the stage shows and nothing that reaches a line: Preview, the capture's stamp, the Screen row, a block's own row and the options that only pick what is shown; it folds to a column of icons. An option in the lines that another screen draws stays in its tab, dimmed, with a Go to. A control drawn as a glyph or one word carries its story in a hover card, and every value that can has a glyph (words are the fallback). The light runs both ways: hovering a box on the stage puts a count on the tabs that hold the controls that change it (it never opens a tab), and hovering or picking a control outlines and flashes the box. Details: `references/rail-and-views.md`.

| Where | Section | The owner tunes | Changes the line |
|---|---|---|---|
| Rail head | Head | block name, info card, the **latest round** chip (how many choices this block's last round added; a click steps through them), **Copy** (an icon, always reachable), **Undo** (steps back through this visit's changes; Ctrl/Cmd+Z too) | no |
| Use case panel | Preview | which captured state of the app the stage draws (typical, empty, failed, derived), and the capture's stamp under it | no |
| Use case panel | Screen | for a block the app shows in more than one place (a card and the reply box it opens): which screen the stage draws, and how the app gets there | no |
| Use case panel | The block's row, Shown | a block's own preview row (`caseRow`: which recorded run, say), and the options that only pick what is shown (`noLine`: a menu drawn open) | no |
| Top bar, right | Layout | which layout (mode) is being set; each keeps its own variant, density and pins. Under 900px it is a card in the rail's drawer | yes |
| Tab 1 | Shape | the variant (★ marks the recommendation), the density dial, and **The block**: the block's options of where it sits and how big (`tab: "shape"`) | yes |
| Tab 2 | Elements | the options that name what they change (`on`), one band per element: its icon, then a row of glyphs per option. A tab only for a block that has such options | yes |
| Tab 3 | Order | the block's parts as chips in regions: drag or arrow keys. A tab only for a block with `order` | yes |
| Tab 4 | Look | **The block** (the block's other options), icon set, skin, and the look of each component, with the component's own options under its looks; a part whose field is hidden here carries a "hidden · show" pill. A block may list its components in sections, each with Show for its screen | yes |
| Tab 5 | Fields | **Mark fields** (outlines every field on the stage), then per field: Auto, Show, Fold, Hide; the "+ more" row | yes |
| Below the tabs | Your lines | the complete line per layout, Copy, Recommended or Ruled, Clear pins, paste and Load | is the line |

The open tab is the owner's own (kept in this browser for every block page), never part of a line. A block without a pane for a tab simply has no such tab; with one pane there is no tab bar.

**Go to it, Go back, Undo.** In Focus, a name in the rail that stands for something on the stage is a link to it: the owner clicks it and the stage scrolls to that box and rings it for a moment. When the layout does not draw it, the lab draws it first (picks a variant that does, pins the field to show), opens whatever hides it (a closed fold, a "+N more", another stage tab) and says what it did in a pill over the stage, **Go back**, which puts everything back with one tap. **Undo** in the rail's head (or Ctrl/Cmd+Z) steps back through every change made on this visit, because going to a thing can switch on something the owner did not want. Neither is stored or goes into a line. Details: `references/rail-and-views.md`, "Go to it", "Go back" and "Undo".

The stage has three views, plus two pages that are not one block's.

| View | Shows |
|---|---|
| Matrix | every variant at every density, Today above, a tag on the cell each layout uses; click a cell to open Focus |
| Focus | Today beside the live variant, what shows, folds and hides, the components in use, "Needs code"; a part's name in the Look tab, an Elements band's icon and a look picked in the rail go to their box on the stage |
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

The other files in `tools/` are library modules the commands import; they have no command line and print nothing: `check-block`, `check-go`, `check-side`, `check-pages`, `check-lib`, `check-roundtrip`, `capture-inpage`, `capture-css`, `capture-assets`, `rule-diff`, `scaffold-pages`, `lines`, `kit-order`, `_playwright`. (`capture-css.selftest.mjs` is a no-browser self-test: `node tools/capture-css.selftest.mjs`.)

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

## What changed in 0.8.4

Two touches to 0.8.3's batch, from the gamer lab's owner on 2026-11-08: "we need a button to deselect everything when we are in batch mode in a section, like an X next to the number in the title of the section", and the column names after each row become "a one-character label". Re-vendor (`scaffold --update`); a block needs no change.

- **An × after a section's count** (`button.bl-batch-x`), drawn while any row is ticked: it unticks every row of the section; what the batch set stays.
- **A column's tag** after a row's name is its first letter (Cost a run L, Cost a run V), or as many letters as tell the list's columns apart; the column's name stays in the row's hover card.
- check: the batch guard also reads no × before a tick, then clicks the × and reads every row unticked with the batch's type kept.

## What changed in 0.8.3

Every section batches, by ticks that only select, from the gamer lab, whose owner found 0.8.2's column lines under each stat and its Sets row "too disruptive" on 2026-11-08 and asked instead to "duplicate the rows before the name of the row. Let's expand this to every section … Every section can modify fields in a batch way … we have a new column. It's only going to have one check or one dot to mark or unmark, and all should start unmarked. At the top of the section … we will say how many … are selected … and have the option to enter the [batch] mode." Re-vendor (`scaffold --update`); a block needs no change (`lists` is no longer needed for the batch; `cols` keeps working).

- **A tick before every row's name**, in every section, none ticked at first. A tick only selects: the stage and the line do not move (0.8.2's ticked-after-follows is gone; a row ticked later takes the batch's values when the batch is set again).
- **The section's band**: `N selected` and the way into the batch editor (Face, Unit, Size), which sets every ticked row. It opens on the biggest size set among the ticked ("the default value on the batch, it should be the value of the BGS font", read as the biggest) and the face of the first ticked ("Font family can be the first one selected as the default").
- **A list's columns are rows**: a field with `cols` draws one flat row per column (Cost · label, Cost · value), each with its tick and its own size and face; Auto, Show, Fold and Hide on the first. The column lines under a row and the Sets row are gone.
- Port checklist: `set type: every row of <group> (…)` for any section set alike. `LAB.tickType(group, "all"|"none"|"key:<key>")` only selects. check: the batch guard (each block's first section of two or more rows) reads unticked at first, ticks that change nothing, a batch on the ticked only, the biggest size on opening, a row ticked after that waits, the face on every ticked, and None + Recommended clearing all.

## What changed in 0.8.2

A list's band sets what is ticked, and a row's label and value are separate, from the gamer lab, whose owner saw on 2026-11-08 that the Stats band changed "the characters on the left and the right, but they have different families and different sizes", and asked for "a tick next to each column or each subsection … the first field that we tick as the default, and the other fields … follow", so the left texts and the right texts are set "in batch, but in different batches" (0.8.3 replaced its ticks, Sets row and column lines, above). Re-vendor (`scaffold --update`); a block opts in with `cols` and the `data-bl-tc` marks.

- **List columns**: `lists: [{ group, cols: [[id, name, about?], …] }]` (`block-contract.md`, "A list's columns"), each text marked `data-bl-tc="<id>"` in the field. Each column of each row is a type key, `<field>.<column>`, in the line, the hash and an option's `type`; the field itself is then set only by its columns. The kit's `U.kv` and `U.tile` mark `label` and `value`, `U.chip` its text as `value`.
- **Ticks**: every list member carries one, and the band sets only the ticked. The first ticked is the default the band shows; one ticked after follows it (takes the size and face it has set); one unticked keeps its own. The editor opens on Sets (a button per column, All, None). Ticks are the visit's only. A list without `cols` ticks its rows, all at first.
- Port checklist: `set type: the <column> of every row of <group> (…)` once per column set alike. `LAB.tickType(group, "all"|"none"|"col:<id>"|"key:<key>")`; `LAB.setType` takes a type key. check: the list guard ticks None, then batch A (the first column), sets the band and reads A set and B untouched, ticks B and reads it follow, sets one apart and reads mixed, unticks A and reads Auto give B back with A kept. The round trip types the first column key too. The demo card's Facts have Label and Value columns.

## What changed in 0.8.1

A list's size and face in one control, from the gamer lab, whose owner asked on 2026-11-08 for groups "of elements with the same font … not … everything, just … lists": "For list items, we should have a control for the whole list instead of having to adjust them one by one." Re-vendor (`scaffold --update`); a block opts in by naming its lists.

- **`lists: ["<group>", …]`** on a block (`block-contract.md`, "A list of fields drawn alike"): the group's band in the Fields tab carries the size and face buttons and the editor, and they set every field of the group with one redraw. The band reads the shared value, `mixed` when a row was set on its own after, or on Auto what the look draws (`≈` when the rows differ). Rows keep their own buttons.
- The line is unchanged (each field under `| type:`); the port checklist says `set type: every row of <group> (…)` once for a list set alike.
- `LAB.setType("@<group>", "size"|"font", value)` sets a list from a block's own control. check: a new guard sets a list's size on its band, reads it on every row of the line, sets one row apart and reads `mixed`, then gives every row back with Auto. The demo card's Facts are a list.

## What changed in 0.8.0

A field's size and face move into the Fields tab, from the gamer lab, whose owner asked on 2026-11-08 to "avoid these kinds of super fine-tuning controls that we put in the Look section … pass it over into the fields section, where we can put the size", "using … a dynamic measure, so we don't end up doing … one design that will be fixed for one kind of screen only, unless we request it", with "bidirectional change propagation" between Look and Fields. Re-vendor (`scaffold --update`); a block needs no change, and one with options that set a size or face may declare them with `type`.

- **The Fields row.** The one-letter state mark is gone: a row whose field is not drawn in full is dimmed whole. In its place, the field's **size** (a number and its unit) and **face** ("Aa" in it); on Auto they show, dimmed, what the stage draws. Either opens the field's editor under its row: Face (the lab's fonts as glyphs), Unit (rem, em, vw, px, pt, in; rem by default) and a Size slider that shows the size on the stage as it moves. `rail-and-views.md`, "A field's size and face".
- **The line** gains `| type: <field>=<size>[/<font>] …` between `pinned:` and `auto:`, and the hash `t=`; the lint names a bad size, unit, range or face. The port checklist says `set type: <field> size … face …`. `lines.md`.
- **`option.type`**: `{ <field>: { <value>: "<size>[/<font>]" } }` tells the kit what an option's CSS draws, so picking the option gives the field back to it, a size set in Fields that equals a value picks that value, and one that equals none dims the option with a **Fields** chip. `block-contract.md`, "An option that sets a field's size or face".
- **`fonts`** in `lab.config.js` (`config.md`): the faces on offer, by default the skin's title, text and mono faces, Segoe UI, Computer Modern and Consolas.
- `LAB.setType(field, "size"|"font", value)` sets a type from a block's own control. check: the row state is read from `data-bl-state`; a new guard sets a size and face in the rail and reads them in the line and on the stage; the line round-trip covers each unit and face.

## What changed in 0.7.0

Two pieces from the labs running on 0.5.0 and 0.6.0. Re-vendor (`scaffold --update`); a lab whose `lab.config.js` sets `latest` must remove it (`LAB.config` names it).

- **Each block marks its own latest round**, from the lab that first had the marks, whose owner set the rule on 2026-10-25: "We are always going to leave the latest lime dot per section active. Even if in another section we create new options, that will only affect the latest for the new section, but not for the others." A block's round is the newest `since:` or `valuesSince` among its own choices (`R.roundOf`); round ids order by their date, then the letters after a space (`"2026-10-25 AA"` follows `"2026-10-25 Z"`). `latest` in `lab.config.js` is retired, and `LAB.block` names a round id that is not a trimmed non-empty string. `latestTip` and `latestSay` say "this block's latest round".
- **A slider** for an option whose values are steps along one scale (a fill, a width), from element-lab's `lib/opt-slider.js` (its owner: "whenever we have this kind of option, I prefer a slider"): `slide: { unit: "%", live: function (v) {} }` on the option draws a range across its row and its value at the end, the buttons kept under it as ticks (a click on one picks that stop). It picks on release; `live` shows a step on the stage while the thumb moves; the arrow keys keep the focus across each redraw. Past 21 stops a tick is drawn every fifth stop and the ticks sit in staggered rows (2, past 40 stops 3), each that many stops wide on its own stop, so a click lands on the stop it aims at. `LAB.block` names a `slide` of the wrong shape or with fewer than 3 steps. A lab that carries its own slider hook drops it: the kit draws the same option key.
- Demo: the list's Zebra tint (0 to 100 by 2, 51 stops); the card tags an older round than the list's and keeps its marks.

## What changed in 0.6.0

Three areas on a block page, each with one job, ported from a lab whose owner settled what lives in the top bar, what in the left rail, and added a right-hand panel for the use case the stage shows. Re-vendor (`scaffold --update`): it writes the panel's script, stylesheet and `<aside id="bl-side">`, and `check` names a page without them. A block needs no change; an option whose kind is shape takes `tab: "shape"`.

- **The top bar**: the pages, the view, Today beside, and the Layout picker in its right corner. Mark fields moved to the top of the Fields tab; on a block page the capture's stamp moved to the panel (All lines and Screen keep it in the bar).
- **The rail**: only what reaches the lines. The header above the tabs is gone: the block's own options in the lines sit in a **The block** band at the top of the Look tab, or of the Shape tab with `option.tab: "shape"`; `on`, `card` and `part` options stay where they were. An option the screen on show does not draw but another screen does is listed dimmed with **Go to <screen>**; Go to, or a value picked there, puts that screen on the stage and lights the row.
- **The Use case panel** (`#bl-side`, `kit/lab-side.js` and `kit/lab-side.css`): Preview, the stamp, the Screen row, `caseRow(V)` (a block's own row; `caseWhat` its story), and the `noLine` options. It folds to a 46 px column (the screens stay one click each, or with no screens the captured states, every other row an icon that opens the panel at it), remembered at `<storage>::side` (`useCaseFoldUnder: 1600` in `lab.config.js` opens it folded on a narrower window, for a block that needs the stage's width); 280 px between 901 and 1200 px; under 900 px it sits under the rail's drawer, above the stage. Latest marks, the dependency light and hover cards reach it.
- `LAB.block` names a `tab` other than `"shape"` or `"look"`, a `tab` on an option with `on`, `card`, `part` or `noLine`, and a `caseRow` that is not a function. New strings: `useCase…`, `preview`, `previewTip`, `caseName`, `shownTip`, `theBlock…`, `goTo`, `goToTip`, `drawnThere`, `markFieldsTip`, `markFieldsRow` (`config.md`). New icons: `panel-right-open`, `panel-right-close`, `scan-eye`.
- check (`check-side.mjs`): what the panel holds and the rail does not, the top bar, each option in its tab's band, Go to, folded and open (the stage takes the room, a new page keeps it, a folded icon opens at its row, a page opens it folded where `useCaseFoldUnder` says and the fit guard measures it so), and 390 px; the stamp, Mark fields, option and screen guards read the new places.

## What changed in 0.5.0

The latest round's choices are marked in the rail, ported from a lab whose owner asked for it ("we're always going to have the latest changes highlighted", "only on the options"). Nothing changes for a lab without `latest`. (0.7.0 retired `latest`: each block marks its own newest round.) A kit vendored earlier should be re-vendored (`scaffold --update`).

- `latest` in `lab.config.js` names the round; `since:` on an option, part, look, field or variant, and `valuesSince: { value: round }` on an option, tag what a round added or changed. A row it added (option, part, field) gets a lime wash and a LATEST pill; a value, look or layout added to an older row gets a dot; the tab, Look section and card holding a mark get a dot.
- The head bar's chip counts the marks this layout and screen draw, names the rest in its card, and steps through them on a click (opening each one's tab, bringing it into view, flashing it).
- Only the rail: the stage, Components, All lines and Screen are never marked, and nothing goes into a line.
- `LAB_CONFIG.latest` must be a non-empty string; `LAB.block` names a `valuesSince` key that is not one of the option's values. New strings: `latestTitle`, `latestGo`, `latestTip`, `latestMore`, `latestAway`, `latestSay`. New tokens in every theme: `--bl-latest`, `--bl-on-latest`, `--bl-latest-wash`, `--bl-latest-wash2`.

## What changed in 0.4.0

A block on several screens, and the Look tab in sections, ported from a lab that needed them (a card and the reply box it opens; a details panel with nested panes). Nothing changes for a block that does not declare them. A kit vendored earlier should be re-vendored (`scaffold --update`).

- `screens`: the places the app shows the block. The Screen row sits under Preview and, like it, changes nothing in the lines (`sc=` in the hash). A screen may draw a variant of its own: Shape then lists only the layouts, and a line keeps the layout picked on every screen while carrying every screen's looks. A line or hash from before that named such a variant opens its screen.
- `lookGroups`: the Look tab in sections (nested with `kids`), every section listed whatever the screen on show; Show puts a section's screen on the stage, and a part two sections show is set in one and named, a click away, in the other.
- `unlisted(kind, id, layout, screen)` keeps a field, option or part out of the rail where it means nothing; `option.part` puts an option under its part's looks; `part.screen` names the screen a part is drawn on.
- `ctx.take()` and `ctx.more(word, taken)` let a variant draw a head's folds in the head; `ctx.screen` and `ctx.layout` name the screen on show and the layout picked.
- Go to it puts the part's screen on the stage when the screen on show does not draw it ("Reply opened"), and Go back puts the screen back.
- check: a guard per screen (each draws every cell, Shape keeps the layouts, the lines do not move) and one for the sections (Show, and the named part's row); the matrix, Shape and Components counts follow the screen on show.
- The demo's card has a second screen, the reply box, with four sections, an `unlisted`, a part only the reply box draws and an option on it.

## What changed in 0.3.2

The rail stays put across a pick. A kit vendored at 0.3.1 or earlier should be re-vendored (`scaffold --update`); a lab that worked around it in its own code (a rail-keep hook) can drop that file.

- The control the pointer or the keys used keeps its place on the screen: once the block's `LAB.after` hooks have run, the rail is scrolled to put it back (its row if the control was not drawn again), and once more a microtask later for a hook that reshapes the rail late. A redraw no rail control started keeps the scroll; a scroll of the rail since the press wins. The rail has `overflow-anchor: none`.
- A hook that reshapes the rail does it in the hook or a microtask, never a frame or a timer later (`references/block-contract.md`).
- Escape in Focus leaves a block that took the key (`preventDefault`) in Focus, for a block with its own way back.
- check: the Components guard brings the first look into view before it hovers, so a go-to guard that left the stage scrolled no longer fails it with "0 lit".

## What changed in 0.3.1

Go to it in a block drawn in islands, and Go back, made sound. A kit vendored at 0.3.0 should be re-vendored (`scaffold --update`).

- A part drawn first is rung even when its island lays its ghost boxes again before the ring (they are looked for again), and the ring survives a later re-lay; a part an island draws inside a closed tab, `<details>` or fold is opened to by its island.
- Go back puts a variant or pin back in the layout it was changed in and only while it still holds what the jump set; it is kept the moment a jump changes something, so jumps fired back to back make one chain. From the keyboard it returns focus to the link.
- `check` adds a drawn-first guard (each part gone to from a variant that leaves it out), keys, back-to-back and layout-switch guards, and fails a "draws nothing" that is not true and Look rows with no link.

## What changed in 0.3.0

The rail went from a stack of folding cards to **tabs**, and the **Layout picker moved to the top bar**.

- The rail is a head, a header (Preview and the options row), a tab bar (Shape, Elements, Order, Look, Fields), one open pane, then Your lines. The open tab is remembered per browser (`<storage>::railTab`), never in a line or the hash.
- A hover on the stage badges the tabs that hold the controls it lights; it does not open a tab or scroll the rail.
- A Look row whose field is hidden in this layout gets a "hidden · show" pill that shows the field.
- Every option value, look and state should carry a glyph ("icons instead of so much wording"); `LAB_GLYPHS.place` gives placement glyphs (top, bottom, left, right, centre, off).
- The kit has a second stylesheet, `kit/lab-rail.css`. `scaffold --update` links it right after `lab.css`; a page written by hand must add `<link rel="stylesheet" href="kit/lab-rail.css">` after `kit/lab.css` or the tabs draw unstyled. To move an older lab up, run `scaffold --update` (it re-vendors `kit/` and regenerates the pages), then `check`.
- **Go to it in Focus, Go back, Undo** (one new kit script, `kit/lab-go.js`). A Look part's name and an Elements band's icon go to their box on the stage; a part the layout leaves out is drawn first and the **Go back** pill undoes that and any other thing the jump opened; **Undo** (head bar, Ctrl/Cmd+Z) keeps up to 80 steps for this visit; **Copy** in the head is an icon. A part may say `spot: "pane" | "tabbar"` to be rung as a whole pane or tab strip. `scaffold --update` writes the new `<script>` tag (after `lab-stage.js`); a page written by hand must add `<script src="kit/lab-go.js"></script>` after `kit/lab-stage.js`, or the page works as before, with no links or pill and an Undo button that stays disabled.
- No new `lab.config.js` key; the new words are `strings` keys (`references/config.md`). Probes and scripts that clicked rail controls must open the control's tab first (`references/rail-and-views.md`, "Driving the rail from a script").

## Rules that hold every run

- **Honest by construction.** A variant draws only what the capture holds. A field the app does not draw today is `isNew` and shows under "Needs code". Absent data says "no due date", never a bare 0.
- **Today is untouched.** It is the captured markup in the app's own CSS, captioned "the app as it ships, not your picks".
- **The latest round is marked, per block, in the rail only.** Every round that adds or changes a choice tags it `since:`; each block marks its own newest round, and the marks never touch the stage.
- **Complete lines.** A line carries every option, look and pin, then what the density gives the other fields, so it reads the same whatever the lab recommends later.
- **The kit is never edited in a lab.** A kit defect is fixed in the skill's source repository and the skill reinstalled, then `scaffold --update` refreshes the lab's copy; a workaround for one project belongs in the block file. Never patch an installed copy or a lab's `kit/`. No secrets in any lab file; a login comes from the environment.
- **Rerun `scaffold --update` after creating or removing a block's `<id>.css`** (or editing `files`, skins or the config's blocks); `check` fails on a page that is stale or does not link a file that exists.
- **Serial and small.** One browser job at a time. A block that grows past its budget is split, not stretched. What v0.1 leaves out is listed in `references/method.md`.

## References

| Read | For |
|---|---|
| `references/method.md` | the loop with its gates, picking blocks, writing variants honestly, tuning rounds, rulings to port, scale limits, what is out of v0.1 |
| `references/block-contract.md` | every `LAB.block` key and `ctx` member, extract patterns, sketches, glyphs, states, options (and which tab each lands in), order, the rail's DOM hooks, a worked example |
| `references/lines.md` | the line grammar, completeness, modes, lint messages, hash and storage keys, `rulings.js`, `RULINGS.md` |
| `references/rail-and-views.md` | the top bar, the rail's tabs and panes, the Layout picker, the light, go to it / Go back / Undo, the three views, Today isolation, All lines, Screen, themes, accessibility rules, the kit's files, driving the rail from a script |
| `references/capture.md` | before the first capture (serving the app, Playwright), `capture.config.json`, steps, hooks, privacy, fragments, tokens, CSS rewriting, limits, apps behind a login |
| `references/config.md` | every `lab.config.js` key, the `strings`, storage keys, skins, icon sets, themes |
| `references/lessons.md` | the rules and anti-patterns for building and running a lab, each with its reason |
