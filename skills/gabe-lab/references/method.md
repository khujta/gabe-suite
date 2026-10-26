# The method

The lab exists for one purpose: the owner goes to all the different blocks in an application, sees them as a matrix, focuses on components, modifies them, and sends the decision back as a line. Everything below serves that loop. Every example uses the demo app, "Tidy", a task inbox in `examples/demo/`.

## The loop with its gates

| # | Step | Who acts | Produces | Gate |
|---|---|---|---|---|
| 1 | Map the blocks, macro first | Claude asks, the owner names regions | a block table (id, title, purpose) and a state list | **OWNER GATE 1**: the owner confirms blocks and states |
| 2 | Capture | Claude | `capture/` (states, fragments, css, icons, assets) | none; read the counts and the token table |
| 3 | Spike one block | Claude | one block page, checked, with screenshots | **OWNER GATE 2**: the owner says the shape is right |
| 4 | The rest of the blocks | Claude | one page per block, `check` green | none |
| 5 | Tuning rounds | the owner | lines pasted into chat | **OWNER GATE 3**: the owner closes each round |
| 6 | Rule | Claude | `rulings.js`, `RULINGS.md`, a decision entry | none |
| 7 | Port checklist into the plan | Claude | tasks in the project's own plan | **OWNER GATE 4**: the owner approves items and order |
| 8 | Port in the app | Claude, in the app's code | the app changed | the project's own commit gate |
| 9 | Recapture | Claude | a new `capture/`, Today equals the port | none |

A gate means stop. Show the page (its path, or screenshots from `check --shots`), say in two sentences what to look at, and wait. A gate that was skipped is reported as skipped (E3), not passed.

Before any multi-agent fan-out (several agents drawing variants or mockups), run the premise past the owner with one cheap single-agent spike. Orchestrate to verify, not to generate taste.

## How to pick blocks

1. **Start from the owner's felt problem and a real screen.** "The inbox is too busy" is a better start than "build a lab". Look at the captured screen together.
2. **Regions the owner can point at.** A block is a region of a screen with one root element in the capture: the top bar, the task list, the task card. The owner names it; Claude gives it an id (`topbar`, `list`, `card`: lowercase letters, digits, hyphens, beginning with a letter) and a one-line purpose.
3. **Macro before micro.** First the coarse regions of the screen, then, inside a block, parts and fields. A small piece (a priority badge) is a part with looks or a field with a priority, not a block, until the owner asks for it to stand alone.
4. **Name the states.** Every way the region can look: a normal one, empty, loading, failed, long text, missing data. Capture the ones the app can reach. Derive the ones it cannot (`base` + `derive`, see `block-contract.md`). List the cases the sample cannot reach and say why. A lab that shows only the default hides the hard case.
5. **One block first.** Pick the region the owner complained about, or the largest. Spike it (step 3). The other blocks wait for the owner's word.

Write the block table into the reply before any code:

| id | title | what it is for | states |
|---|---|---|---|
| `topbar` | Top bar | brand, search, filter, bell, account | typical, user menu open, filter open |
| `list` | Task list | the inbox: heading, rows, "N more" | typical, empty, busy, error, long title |
| `card` | Task card | the selected task's detail | typical, empty, busy, bare |

## How to write variants honestly

The honesty rules are the point of the lab. A lab that shows things the app would never show is worse than none.

- **Draw only from the capture.** `extract(doc)` reads attributes and text from the captured document and returns plain data; a variant draws that data. Values are never typed into a block file. Absent data says so in words ("no due date", "unassigned"), never a bare 0 or dash.
- **A field the app does not draw today is `isNew`.** It still draws (counted from captured data, like an "overdue" count), shows a `new` tag in the rail, and appears under "Needs code" in Focus. Lab-invented copy counts as new too. A variant must not imply a capability the app lacks.
- **Keep one variant that is the app today.** Give it `today: true` and, per part, give the look the app draws `today: true`. Field `today` defaults to `show` (`hide` for `isNew`); set `today: "fold"` or `"hide"` where the app does otherwise. These flags are what the port checklist compares a ruling with. Without them the checklist says "compare by hand".
- **3 to 5 variants, one ★.** Mark one `rec: true`. Differences are in structure (one line against two, grouped against flat), not in colour. Each `summary` gives a reason **and a cost**: "Gives a long title the full width. Costs one more line per row." A recommendation without its cost is a sales line.
- **3 to 4 looks per part, one ★.** A part is a piece with several looks (priority as flag, chip or dot). Every variant that draws the part uses the look the owner picked, so looks are shared across layouts.
- **Fields carry a priority.** `prio` is the lowest density at which the field shows; one density below it folds behind "+ N more"; past that it hides. Put the app's essentials at 1. Group fields so the rail reads as bands.
- **Failure and empty states are previews, not afterthoughts.** If a state cannot be captured, derive it from a captured one the way the app draws that case.
- **Check claims against the capture.** If a variant's `about` says what the app does ("opens a menu"), the capture or the code must show it.
- **A look or variant that stays in the lab for comparison is labelled** ("not recommended", "today's layout") and is never the default.

## Tuning rounds

A round is the owner changing things in the browser and pasting lines. Claude's job between rounds is small.

1. The owner opens a block page (`<lab-dir>/<id>.html`), picks a state (Preview, in the Use case panel on the right), a layout (top bar, right), then works through the rail's tabs: a variant, a density and the block's options of shape (Shape), options that name an element (Elements), an order (Order), looks and the block's other options (Look) and field pins (Fields). The page saves the lines in that browser only; the open tab is the owner's own and is not part of them. In Focus a part's name goes to its box on the stage, drawing it first if the layout leaves it out, and the Go back pill and Undo (Ctrl/Cmd+Z) take back anything that did not suit.
2. The owner clicks **Copy** (pinned at the top of the rail on every view) and pastes into chat. Several blocks can arrive in one paste; the Load box on any page also takes them.
3. Claude lints the paste (`rule.mjs --dry-run`), shows any `ignored:` reasons, and shows the diff and port items it would record. A paste in chat is the owner's decision, so run `rule.mjs` for real once the owner closes the round (GATE 3). A later paste replaces the layouts it names, so a ruling is cheap to change.
4. If the owner wants a variant, look or option that does not exist, add it to the block file and run `check --block <id>`. Do not rename existing ids: a ruled line that names a removed id is read with that token ignored. If an id must go, say so and re-ask for that line.
5. If the owner cannot decide, make it an option (not a ruling), keep every candidate built, and let the owner pick later. When the owner decides, trim the page to the picks.
6. When the owner tunes one layout only, ask whether the other layout takes the same setting. Layouts that differ only because one was not touched should not diverge by accident.

## Rulings and the port

`rule.mjs` turns the pasted lines into three things (formats in `lines.md`): `rulings.js` (what the pages read: stars follow the ruled variant, "Ruled" restores it), a dated entry in `RULINGS.md`, and a suggested decision entry printed to the terminal.

The PORT CHECKLIST lists what the app must change to match the ruling:

| Item | Meaning |
|---|---|
| `show → hide: stop drawing X` | the app draws X today, the ruling hides it |
| `show → fold` / `<today> → show` | draw X only behind "+ more" / draw X in full (the first word is what the app does with X today) |
| `needs code: X` | the app does not draw X; the ruling shows or folds it; build it and its data |
| `restructure: V (the app draws W today)` | the variant differs from the one flagged `today: true` |
| `build look L of P` | the ruling picked look L of part P |
| `option …`, `icon set …`, `skin …`, `order …` | a non-default option, icon set, skin or arrangement |
| `today's variant unknown — compare by hand` | no variant carries `today: true` |

Port one block at a time (GATE 4), with the ruled lines attached to the task. If a ruling reverses an earlier decision, write that in `--note` and in the decision entry so a later port does not silently undo it. After the port, recapture. Today now shows the ported app, so move the `today: true` flag to the variant (and the look and field `today` states) that now match the app, so the next checklist starts from the truth.

The kit proves the loop as far as the checklist. The port itself, and recapture after it, are done in the app's own code and have no tool; the report says which items were done.

## Scale limits and the scope gate

- **Cells.** A block page draws variants × densities cells (4 variants at 4 densities is 16). Past 5 variants or 4 densities the owner's attention is the limit, not the machine. Prefer 3 to 4 densities, 2 layouts, 3 to 5 variants, 3 looks per part, up to about 20 fields, up to about 8 states.
- **Capture reach.** Every field needs a reachable state. A field whose state no capture stages cannot be previewed; say so in the block table instead of faking it.
- **Code size.** One code file stays under 800 lines. Split a large block with `files` in `lab.config.js` (a helper script loaded after the block's own).
- **Time.** If one block takes more than the rounds planned for it, stop and report what is left instead of stretching.
- **Scope gate.** The lab tunes blocks. Before building anything else the owner asks for, ask: is this a block the owner named, a variant, a look, a field? If it is something else (a narrated tour, a recording, art generation, a new kind of page), say it is outside v0.1, note it, and ask whether to start a separate piece of work. "Contained to the lab" is not a reason to skip the gate.
- **Machine.** Heavy jobs one at a time. `check` for the whole lab is a single browser run; do not start `capture` beside it.

## What is out of v0.1

Not built, and not to be implied:

- The layout composer with presets: screen shells with a recommended preset and cited standards, a change drawer, slots that blocks fill, Send and Bring between the composer and a block page. The Screen page (blocks on a grid, Today or your picks) is the v0.1 composer.
- Narrated walkthroughs: scripted tours, recorded voice, audio, timed captions.
- Generated artwork (icons, portraits, illustrations). Block-specific image icon sets via `art` are supported; generating the images is not.
- Per-state viewports (one viewport per capture), capture of shadow DOM, iframes, the top layer or hover states.
- Several deciders. The loop assumes one owner pasting complete lines; a vote or a merge of rulings is not designed.
