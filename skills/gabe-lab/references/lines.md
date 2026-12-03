# Lines, rulings and the port record

A line is the owner's decision for one layout of one block, written so it can be pasted into chat and read back by a tool. Everything here is what `kit/lab-core-lines.js` and `tools/rule.mjs` do. All examples are from the demo app, Tidy.

## The grammar

```
line      = "block:" id { " " token } [ " | pinned: " pin { " " pin } ] [ " | type: " type { " " type } ] [ " | auto: " auto { " " auto } ] [ " # comment" ]
token     = "mode=" mode
          | "variant=" variant
          | "density=" 1..N
          | "icons=" iconset
          | "skin=" skin
          | option "=" value
          | "order=" arrangement
          | part ".style=" look
pin       = field "=" ( "show" | "fold" | "hide" )  |  "more=hide"
type      = field "=" size [ "/" font ]  |  field "=/" font
size      = number unit              (unit: rem em vw px pt in; rem and em 0.5-4 by 1/32, vw 0.5-5 by 0.05, px 8-64 by 1, pt 6-48 by 0.5, in 0.08-0.67 by 0.01)
auto      = field "=" ( "show" | "fold" | "hide" )
```

`N` is the lab's density count (2 to 6; the demo has 3: Lean, Standard, Rich). Ids are lowercase letters, digits, dots and hyphens (a mode or skin id may hold dots; a pasted `mode=v1.comfortable` is read whole).

A complete line from the demo:

```
block:list mode=comfortable variant=two-line density=3 icons=line skin=today separators=zebra order=summary,header/rows,footer priority.style=chip due.style=text tags.style=text | pinned: tags=hide | auto: list-title=show count=show new-task=show check=show title=show priority=show due=show assignee=show overflow=show overdue=show progress=show
```

| Part of the line | Meaning |
|---|---|
| `block:list` | the block id; a line must start with it |
| `mode=comfortable` | which layout this line sets. A single-mode lab never writes it |
| `variant=`, `density=` | the shape. The density is the dial: 1 shows the fewest fields |
| `icons=`, `skin=` | the icon set and the skin (see `config.md`) |
| `separators=zebra` | an option, written only when it differs from its default and (if it has `only`) the variant uses it. Options with `noLine: true` are never written |
| `order=…` | the arrangement of the Order tab (`region/region`, parts split by `,`); written only when it is not the block's recommended one |
| `priority.style=chip` | the look of a part. Written for every part the variant draws, so the line is complete; for a part the variant does not draw (`only`), only when it was picked, and then read back as named |
| `\| pinned:` | the fields the owner pinned (show, fold or hide) and `more=hide`. Everything else follows the density |
| `\| type:` | (0.8.0) a field's size and face set in the Fields tab: `title=1.25rem/head`, `level=0.75rem`, `name=/segoe`. Written for every field that has one, in every layout's line (the type is shared by the layouts, like the options); a field with none is left to the look. The size keeps the unit the owner set it in: `rem` (the default) follows the reader's text size, `vw` follows the window's width, `px`, `pt` and `in` are fixed. The face is an id from the lab's `fonts` (`config.md`). A list set on its band (0.8.1) writes each of its fields here, one entry each. A list with columns (0.8.2) writes a key per column, `cost.label=1rem/segoe cost.value=1.25rem/consolas`, never the field itself |
| `\| auto:` | what the density gives every other field. Lint only: the loader ignores it, so a later change of a field's priority moves the field, not the old line |
| `# …` | a comment from the first `#` that follows a space (or starts the line) to the end. Stripped |

## Complete, by design

A line carries every look, every changed option and every pin, and then `auto:` lists the state of the rest. That makes a pasted line a record: it reads the same whatever the lab recommends later. The owner never has to write it; the rail builds it. Claude must not shorten a line.

## Layouts (modes)

Layouts are named in `lab.config.js` (`modes`, each with an id, a name and a density). Each one keeps its own variant, density and pins, so a line per layout is all a block needs: `block:list mode=compact …` and `block:list mode=comfortable …`. The icons, options, skin, order and looks belong to the block, not to the layout. When several lines of one block arrive in one paste, **the last line read names them**, so a last line that leaves out an option puts it back to its default (a paste whose last line omits `separators=zebra` resets it to `lines`).

- A paste replaces only the layouts it names. The other layouts and blocks keep their lines.
- A pick of a look is named on every line of its block, because the looks are the block's. So when a pasted line leaves out a part its variant does not draw, that part was not picked: the load drops its pick in every layout, even one a ruling or the block's start lines make. A line that leaves out a part its variant draws is incomplete and changes nothing about that part.
- A line with no `mode=` (an old line, or one from a single-layout lab) sets the layout whose density is nearest (the first one on a tie) and seeds the others with the same variant at their own densities.
- A line that names a `mode=` but not a `density=` takes that layout's density.
- With exactly one mode, `mode=` is never written and no Layout picker is drawn.
- The Layout picker in the top bar is how the owner picks the layout being set; the pick is the line's `mode=` (and the page's `m=` in the hash). Nothing else about the rail's tabs is in a line.

## Splitting a paste

Chat windows wrap long lines. The splitter (`LAB.splitLines`, one linear scan) breaks at a new row, and before any `block:` followed by a lowercase letter that comes after whitespace. This paste splits into two lines:

```
block:list mode=compact variant=rows density=2 icons=line skin=today block:card mode=comfortable variant=panel density=3 icons=line skin=today
```

Every row is trimmed and an empty row is skipped. The Load box in the rail and on the All lines page, and `rule.mjs`, use the same splitter.

## Lint

`LAB.lintLine(line)` is the one place that says what would be skipped. It returns `{ok, id, mode, problems, skip}`; `skip` is true for an empty or comment-only row. A problem never aborts the line: the kit reads the rest, and the loader ignores the token. The messages, with the wording the tools print:

| Cause | Message |
|---|---|
| line does not start with `block:<id>` | `not a block line (a line starts "block:<id> ")` |
| the block is not registered | `unknown block "<id>" (blocks: …)` |
| a token without `=` or with an empty side | `malformed token "<kv>" (a token is name=value)` |
| the same name twice | `token "<name>" is repeated (the later one wins)` |
| a segment after `\|` that is not `pinned:`, `type:` or `auto:` | `segment "<w>" after \| is neither "pinned:", "type:" nor "auto:"` |
| bad `mode` | `unknown mode "<m>" (modes: …)` |
| bad `variant` | `unknown variant "<v>" (variants: …)` |
| bad `density` | `density "<d>" is not a whole number from 1 to <N>` |
| bad `icons` | `unknown icon set "<i>" (sets: …)` |
| bad `skin` | `unknown skin "<s>" (skins: …)` |
| `order` with no Order tab | `block "<id>" has no order to set` |
| `order` with unknown parts | `order names unknown part "<p>" (parts: …)` |
| bad option value | `option "<o>" has no value "<v>" (values: …)` |
| a pin that is not show, fold or hide | `field "<f>" state "<s>" is not show, fold or hide` |
| `more=` other than `hide` | `"more" takes only hide (more=hide); "<v>" is not accepted` |
| a part that does not exist | `block "<id>" has no part "<p>"` |
| a look that does not exist | `part "<p>" has no look "<l>" (looks: …)` |
| any other name | `unknown token "<k>=<v>" (not a variant, density, icons, skin, mode, order, option, field or part look of block "<id>")` |
| a `type:` entry without `=` or a value | `type: "<kv>" is not field=size/font` |
| a `type:` entry for an unknown field | `type: block "<id>" has no field "<f>"` |
| a `type:` entry for a field a list sets by its columns (0.8.2) | `type: field "<f>" is set by its columns (<f>.<a>, <f>.<b>)` |
| the same field twice in `type:` | `type: "<f>" is repeated (the later one wins)` |
| a size that is not a number and a unit | `type: <f> size "<s>" is not a number and a unit (rem, em, vw, px, pt, in)` |
| a size outside its unit's range | `type: <f> size "<s>" is outside <min>–<max><unit>` |
| a face the lab does not list | `type: <f> font "<x>" is not one of the lab's (<ids>)` |
| a bad `auto:` entry | `auto: "<kv>" is not field=show\|fold\|hide of block "<id>" (auto: is ignored on load)` |

An unknown field in `pinned:` reads as `unknown token`. A skipped token leaves that setting at the block's default for the line.

## The hash

The page keeps the view in the URL hash so a link reopens it. Keys: `s` state, `m` mode (left out in a single-mode lab), `v` variant, `d` density, `i` icon set, `skin`, `view` (`matrix`, `focus` or `parts`), `today=0` (Today hidden in Focus), `marks=1` (field marks on), `o=id:value,…` options, `c=part:look,…` looks, `f=field:state,…` pins, `t=field:size/font,…` the fields' types (0.8.0), `ord=` the order. Example:

```
#s=typical&m=compact&v=rows&d=2&i=tint&skin=apple&view=matrix&o=separators:lines&c=due:chip&f=tags:hide,more:hide
```

A hash that carries `v=` is the whole truth for its mode (pins, looks and order reset first). A partial hash such as `#view=parts` changes only what it names. Unknown ids are ignored. The hash is the view; the line is the decision.

## Storage

Each block's lines live in `localStorage` at `<storage>:<blockId>` (one text, one line per layout). `<storage>` is the `storage` key of `lab.config.js` (default `gabe-lab`; no colon or space). Every lab opened from disk shares one `localStorage`, so each lab needs a key of its own or it reads another lab's lines; `scaffold` writes one into every new lab, and a lab copied by hand needs a new one. Lab-wide picks sit at `<storage>::mode`, `<storage>::skin`, `<storage>::railFolds` (which cards are folded) and `<storage>::railTab` (which rail tab is open). `railTab` is the owner's own convenience: it is never written into a line, the hash, a ruling or `RULINGS.md`, and a pasted line cannot set it. A Load, a Recommended or a Clear pins leaves the open tab as it is. The key is removed whenever the block equals its defaults (the ruling, else `def.start`, else the recommended view), so a block with no key is "untouched". Storage is per browser: the owner on another machine starts from the ruling. If storage is blocked, the page still works and Copy still gives the line.

## Precedence

What a block page opens on: **ruling (`LAB_RULINGS`) > the block's `def.start` lines > the base defaults** (the ★ variant, each layout's own density, every look at its ★ or its variant's own, options at `def`, fields on auto, the first state). The owner's saved lines in this browser sit on top of all three. "Recommended" and "Ruled" (the rail button swaps its name once a ruling exists) bring the page back to the layer below the saved lines.

## `rulings.js`

Generated by `rule.mjs`. Never edited by hand:

```js
/* Generated by gabe-lab rule — edit by pasting lines, not by hand */
window.LAB_RULINGS = {
  "list": {
    lines: [
      "block:list mode=compact variant=rows density=2 …",
      "block:list mode=comfortable variant=two-line density=3 …"
    ],
    at: "2026-10-19",
    note: "keeps the due date loud"
  }
};
```

Keys follow the lab's block order. A ruled block always holds one complete line per layout, so it loads the same with or without a start line. With a ruling, the stars follow it, the rail shows its note, and a block that has no saved lines opens on it. The empty file `window.LAB_RULINGS = {};` is the starting state.

## `rule.mjs`, step by step

`node <skill>/tools/rule.mjs <lab-dir> <pasted.txt | -> [--dry-run] [--note "<why>"] [--date YYYY-MM-DD] [--strict]`

1. Split the paste, lint every line, print `ok`, `WARN … ignored: <reason>` or `ERROR`. The report counts rows; a comment-only row is skipped but numbered.
2. **Refuses (exit 1, nothing written)** for a row that is not a block line, an unknown block or an unknown layout (an unknown layout is fatal because the kit would silently re-route the line). `--strict` also refuses when any token was ignored. Without it, ignored tokens are warnings.
3. Per block, merge the pasted lines over the current view (the previous ruling, else the start lines, else the recommended defaults), and rebuild one canonical line per layout.
4. Install the rebuilt ruling in a sandbox and require that it lints clean and reloads to the same view in every layout. If not, nothing is written.
5. Print each ruled line, the change against the previous ruling (or the start lines, or the recommended defaults), the PORT CHECKLIST, and a suggested decision entry. `--dry-run` stops here.
6. Write `rulings.js`, append `RULINGS.md`, and read `rulings.js` back the way a page does. Nothing outside the lab directory is written.

Exit codes: 0 done, 1 refused, 2 the lab directory, the input or a kit file cannot be read.

Real output on the demo, for the paste below (a list line and a card line) with `--note "keeps the due date loud"` and `--dry-run`:

```
block:list mode=compact variant=rows density=2 icons=line skin=today separators=zebra due.style=chip | pinned: tags=hide
block:card mode=comfortable variant=summary density=3 icons=line skin=today
```

```
block:list  ruled lines (2):
  block:list mode=compact variant=rows density=2 icons=line skin=today separators=zebra priority.style=flag due.style=chip tags.style=pills | pinned: tags=hide | auto: …
  block:list mode=comfortable variant=two-line density=3 icons=line skin=today separators=zebra priority.style=chip due.style=chip tags.style=text | auto: …
  change vs the recommended defaults:
    - variant: two-line → rows  [compact]
    - density: 1 (Lean) → 2 (Standard)  [compact]
    - option separators: lines → zebra
    - look priority: chip → flag  [compact]
    - look due: text → chip
    - look tags: text → pills  [compact]
    - field tags: auto (hide) → hide  [compact]
    - … (the fields the density change moves)
  PORT CHECKLIST:
    - show → hide: stop drawing Tags  [compact]
    - show → fold: draw Assignee only behind "+ more"  [compact]
    - needs code: Overdue count (the app does not draw it today; the ruling shows it)  [compact]
    - needs code: Done so far (the app does not draw it today; the ruling folds it)  [compact]
    - build look Chip of Due date (the app draws Date today)  [compact]
    - option Row dividers: Zebra (the block's default is Lines)  [compact]
block:card  ruled lines (2):
  …
  PORT CHECKLIST:
    - restructure: Summary (the app draws Panel today)  [comfortable]
    - needs code: Next step (the app does not draw it today; the ruling shows it)  [comfortable]
    - build look Chips of Facts (the app draws Table today)  [comfortable]
    - build look Meter of Subtasks (the app draws Checklist today)  [comfortable]
    - build look Split of Actions (the app draws Buttons today)  [comfortable]

Suggested decision entry:
2026-10-19 - Ruling: list, card
  Chosen:    block list - compact: Rows at density 2 (looks priority=flag, due=chip, tags=pills) | block card - comfortable: Summary at density 3 (looks meta=chips, subtasks=meter, actions=split) - keeps the due date loud
  Over:      block list - the recommended defaults: compact: Two lines | block card - the recommended defaults: comfortable: Summary
  Breaks if: list: the new fields (Overdue count, Done so far) cannot be built or fed with data | card: the new field (Next step) cannot be built or fed with data
  Port:      list: 6 items (see RULINGS.md 2026-10-19) | card: 5 items (see RULINGS.md 2026-10-19)
```

The checklist names the app's own variant and looks (`the app draws Panel today`) because the demo flags them `today: true`; a block that flags none prints `today's variant unknown — compare by hand` instead.

(Some lines are shortened with `…` here.) The ruled line for the layout the owner did not touch (`comfortable`) is the old view rewritten in full, not the pasted text; that is why the ruling holds a line per layout.

## `RULINGS.md`

Created with a short header on the first ruling, then one section per run:

```
## 2026-10-19 — list, card

Note: keeps the due date loud

### block:list

Ruled lines:           (a fenced block of the lines)
Change vs the recommended defaults:   (bullets)
PORT CHECKLIST         (a "- [ ]" item each)
```

The checklist is read by a person porting the app, so every item is one sentence and names the field or look by its label.

## The port checklist

Items, in the order they print. Layout names in brackets mean the item applies to that layout only.

| Item | When |
|---|---|
| `today's variant unknown — compare by hand (ruled: <name>)` | no variant carries `today: true` (or id `today`) |
| `restructure: <name> (the app draws <today's> today)` | the ruled variant differs from the today variant |
| `show → hide: stop drawing X` | the field's today state is show and the ruling hides it |
| `show → fold: draw X only behind "+ more"` | today shown, ruled folded (the first word is the field's today state, so `fold → show` and `hide → show: draw X in full` also occur) |
| `<today> → show: draw X in full` | the app folds or hides it today, the ruling shows it |
| `needs code: X (the app does not draw it today; the ruling shows it / folds it)` | `isNew` field ruled show or fold |
| `more → hide: drop the "+ more" row (a folded field is then not drawn at all; it shows only in the Fields tab of the lab)` | `more=hide` is pinned |
| `build look <L> of <P> (the app draws <T> today)` | a look is picked that the app does not draw today. With no `today: true` look the item ends `(today's look unknown — compare by hand)` and is listed only for a look picked off the variant's own |
| `option <name>: <value> (the block's default is <value>)` | a non-default option |
| `icon set: <name> (default <name>)` | a non-default icon set |
| `skin: <name> — apply its look across the block` | a skin other than the first |
| `set type: every row of <group> (<fields>) size <size> face <font> (the look draws the rest)` | (0.8.1; any section 0.8.3) every field of a section carries the same type: one item for the section |
| `set type: the <column> of every row of <group> (<fields>) size <size> face <font> (the look draws the rest)` | (0.8.2) one column of every row of a list carries the same type: one item per column (a row's column set apart is its own item, `set type: <field> · <column> …`) |
| `set type: <field> size <size> face <font> (the look draws the rest)` | (0.8.0) a field has a size or face set in the Fields tab; only the parts set are named |
| `order: arrange the parts in regions <a/b,c>` or `order: one region - no grouping of the parts` | an explicit arrangement |

The flags that decide these are `isNew`, field `today`, variant `today: true` and look `today: true` (see `block-contract.md`). A checklist that says "compare by hand" is the kit being honest that the block file did not say what the app does today.

## Port notes

Put the checklist into the project's plan one block at a time. Attach the ruled lines to the task. Mention in the decision entry any earlier decision this one reverses. After a port, recapture and move the `today: true` flags (see `method.md`), so the next ruling is compared with the app as it now is.
