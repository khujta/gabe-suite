# `lab.config.js`

The project's own settings for the lab. `scaffold` creates it from `templates/lab.config.example.js` once and never overwrites it. Every page loads it first; it assigns `window.LAB_CONFIG`. Only `blocks` matters at the start (and `storage`, which must be your own: see below); every other key has a default, which the kit fills in. Mistakes are reported on the console, once, by name (`LAB_CONFIG: …`), and `check` fails on them. The demo's `examples/demo/lab/lab.config.js` is a small working one (Tidy).

```js
window.LAB_CONFIG = {
  brand: "Tidy block lab",
  storage: "tidy-lab",
  blocks: [
    { id: "topbar", title: "Top bar", icon: "panel-top" },
    { id: "list", title: "Task list", icon: "list" },
    { id: "card", title: "Task card", icon: "layout-grid" }
  ],
  densities: ["Lean", "Standard", "Rich"],
  modes: [
    { id: "compact", name: "Compact", density: 1, about: "A dense inbox: only what you scan for." },
    { id: "comfortable", name: "Comfortable", density: 3, about: "A roomy inbox: the full picture per task." }
  ],
  capture: {},
  theme: "auto",
  screen: { width: 1280, columns: "1fr 340px", rows: "auto 1fr", areas: ["topbar topbar", "list card"], place: { topbar: "topbar", list: "list", card: "card" } }
};
```

## Keys

| Key | Default | Meaning |
|---|---|---|
| `brand` | `"Block lab"` | the wordmark in the top bar and the `<title>` prefix of every page |
| `storage` | `"gabe-lab"` | the `localStorage` namespace: block lines at `<storage>:<blockId>`, lab-wide picks at `<storage>::<key>` (`mode`, `skin`, `railFolds`, `railTab`). No colon or space. **Set one that is unique to this lab.** Pages opened from disk (`file://`) share one storage across every lab on the machine, so labs with the same key silently adopt each other's picks. `scaffold` writes a key of its own into a new lab: the project folder's name plus `-lab-` and 4 hex of the lab's path (`tidy-lab-3f2a`). The default `gabe-lab`, the template's `my-app-lab` and the demo's `tidy-lab` are taken, and `check` notes the shipped ones; a lab copied by hand keeps its source's key, so give the copy a new one |
| `blocks` | `[]` | one entry per block, in nav order: `{ id, title, icon?, files? }`. `id` matches `^[a-z][a-z0-9-]*$` and names the files `<id>.js` (registers the block with `LAB.block`), `<id>.css` (optional, loaded after the skins) and `<id>.html` (generated). `icon` is a kit icon name for the rail head. `files` lists extra scripts or styles that block needs, loaded after its own; a file that does not exist is skipped with a warning at scaffold time. Add one with `scaffold <lab-dir> --new-block <id> "<Title>"` |
| `pages` | `[]` | extra links after All lines and Screen: `[{ href: "notes.html", title: "Notes" }]` |
| `densities` | `["Glance","Compact","Balanced","Full"]` | 2 to 6 names for the density dial. **The first is the least detail** (density 1 shows only the fields of priority 1, in the roomiest type); the last shows everything. More than 6 are cut to 6; fewer than 2 are rejected and the default is used |
| `modes` | one mode `default` | the layouts: `[{ id, name, density, about }]`. `density` is where that layout starts on the dial, 1 to the density count. One mode hides the Layout picker (the top bar's, and the drawer card's) and drops `mode=` from every line. A mode id is a slug |
| `iconSets` | `line`, `tint`, `none` | how icons are drawn: `{ id, name, about, glyph?, sketch? }`. The kit knows `line` (outline), `tint` (outline in a toned square) and `none` (words only) by id; any other id draws as a line set unless a block adds its own with `art` |
| `skins` | `today`, `apple` | formats every block page can draw in: `{ id, name, about, css?, glyph?, sketch? }`. A skin with `css` has that file linked on every page, after `kit/lab.css` and `kit/lab-rail.css` and before the blocks' styles. The first skin is the default |
| `fonts` | the skin's three, then Segoe UI, Computer Modern, Consolas | (0.8.0) the faces the Fields tab offers for a field, and the ids a line's `\| type:` names: `{ id, name, about, stack }`, `stack` the CSS `font-family` it sets. The defaults: `head` (`var(--bv-head)`, the skin's title face), `text` (`var(--bv-font)`), `mono` (`var(--bv-mono)`), `segoe`, `cm` (`'CMU Serif', 'Latin Modern Roman', …, serif`), `consolas`. A face given as `var(--…)` is read on the stage, where the skin sets it, so its glyph in the rail draws in the face the stage would. A list replaces the defaults; an entry without a `stack` is reported and dropped. Load a web font's `@font-face` in a skin or a block's CSS: the kit links none |
| `capture` | `{ base: "capture/" }` | `attr` is the attribute the app marks its parts with (what `LAB.q` reads). **Leave it out**: the kit follows the attribute the capture recorded (`capture.config.json` `attr`, written to `capture/snapshot.js`), else `data-testid`. Name it only to force one; a name that differs from the snapshot's is reported once (`lab.config.js` against `capture/snapshot.js`), `scaffold --update` warns, and `check` fails, because every cell would read empty. It must be an attribute name, not `class` or `style`. `base` is where `capture/` lives relative to the pages (a trailing slash is added); the capture tool always writes `<lab-dir>/capture/`, so leave `base` alone (`scaffold` warns when it is anything else) |
| `theme` | `"dark"` | the lab's own chrome: `"dark"`, `"light"` or `"auto"` (follows the system) |
| `latest` | retired | kit 0.5.0 and 0.6.0 named the latest round here; since 0.7.0 each block marks its own newest `since:` / `valuesSince` round (`block-contract.md`, "The latest round"), so a round that adds to one block leaves the others' marks. `LAB.config` names a `latest` it finds: remove it |
| `useCaseFoldUnder` | none | a window width in pixels (`1600`): a block page opened on a window narrower than this, and wider than 900 px, opens the Use case panel folded, so the stage keeps the room a wide block needs. Opened or folded there by hand, the panel stays as the owner left it on every block page (this browser only). Leave it out and the panel opens open. Anything but a positive number is reported |
| `tokens` | `{}` | overrides for the app tokens the capture recorded: `font heading bg fg muted surface border accent accentFg radius mono`. A value here beats the captured one. `heading` becomes `--app-heading` (the font a block's titles use; it falls back to `font`). Set these when the capture's table (see `capture.md`, Tokens) warned that a guess fell back |
| `screen` | none | the whole-screen composer. Leave it out for no Screen page. See below |
| `strings` | the defaults below | the words the lab says, overridden |

An unknown key is ignored. A bad value is reported and replaced by the default.

### `screen`

```js
screen: {
  width: 1280,                         // px the grid is drawn at, then scaled to fit
  columns: "1fr 340px",                // grid-template-columns
  rows: "auto 1fr",                    // grid-template-rows
  areas: ["topbar topbar", "list card"],   // grid-template-areas, one string per row; "." is empty
  place: { topbar: "topbar", list: "list", card: "card" }   // area name -> block id
}
```

An area with no block says so on the page; a block that fails to draw shows "could not be drawn" and the rest still draw. Each area is clickable and opens that block's page. **Your picks** uses each block's saved lines in the current layout and skin, and its first captured state (the page also has a State switch); **Today** shows the captured screen as it ships.

### `strings`

The kit's words, overridable one by one:

`copy` Copy, `copied` Copied, `copyLines` Copy lines, `copyAll` Copy every line, `pasteTo` "paste back to Claude", `recommended` Recommended, `ruled` Ruled, `clearPins` Clear pins, `load` Load, `pastePlaceholder` "Paste lines to load them", `noCapture` "Not in this capture", `todayCaption` "the app as it ships, not your picks", `todayWord` Today, `untouched` "# recommended, untouched", `ruledUntouched` "# ruled, untouched", `allLines` All lines, `screen` Screen, `matrix` Matrix, `focus` Focus, `components` Components, `todayBeside` "Today beside", `markFields` "Mark fields", `needsCode` "Needs code", `more` more, `rulingNote` "The owner's ruling", `cut` "cut — open in Focus" (the mark on a Matrix cell whose piece is taller than its cell).

The words of the tabbed rail and the top bar's Layout picker (added in 0.3.0; a project re-words any of them, and none is required):

| Key | Default | Where it shows |
|---|---|---|
| `settings` | Settings | the drawer toggle's text and name, and the tab bar's accessible name |
| `layout` | Layout | the picker's label and its group name (the top bar's and the drawer card's), and the drawer card's title |
| `view` | View | the top bar's Matrix / Focus / Components group name |
| `layoutTip` | "The layout this page sets. Each block keeps its own variant, density, pins, looks, options and regions for each layout; the icons and the skin are shared." | the picker label's hover card |
| `tabShape` `tabElements` `tabOrder` `tabLook` `tabFields` | Shape, Elements, Order, Look, Fields | a tab's label (and its `aria-label`) |
| `tabShapeTip` `tabElementsTip` `tabOrderTip` `tabLookTip` `tabFieldsTip` | one line each on what the pane holds | a tab's hover card, under its name |
| `inOtherShapes` | in other shapes | the Fields pane head, after a count, while a hovered part reads fields this shape leaves out |
| `elementsOne` `elementsN` | 1 element, {n} elements | the Elements pane head |
| `orderOwn` | its own | the Order pane head for a variant that lays itself out |
| `orderOwnNote` | "{name} lays itself out in one strip, so it keeps its own order. The other variants take the regions." (`{name}` is the variant) | the Order pane body for that variant |
| `hiddenShow` | hidden · show | the Look pill |
| `showField` `showFieldIn` | Show {field}, Show {field} in this layout (`{field}` is the field's short label) | the pill's accessible name (the second where the lab has more than one layout) |
| `hiddenTitle` `hiddenPinned` `hiddenPast` | Hidden in this layout, Pinned to hide, Past the density | the pill's hover card title, and its reason |
| `hiddenWhy` | "{why}{in}, so these looks change nothing on the stage. Click to show it; the Fields tab pins it to show." (`{why}` is the reason, `{in}` is `hiddenIn`, empty in a one-layout lab) | the pill's hover card |
| `hiddenIn` | " in {mode}" (`{mode}` is the layout's name) | the layout in the pill's hover card |

The words of going to a thing in Focus, the Go back pill and Undo (added in 0.3.0, also re-wordable):

| Key | Default | Where it shows |
|---|---|---|
| `jumpTip` | Click to go to it on the stage | the hover card of a go-to link (a Look part's name, an Elements band's icon) |
| `jumpDrawFirst` | drawn there first, and Go back undoes that | added to that hover card when the thing is not drawn now |
| `jumpTo` | Go to {name} on the stage | an Elements band icon's accessible name (`{name}` is the element) |
| `goBack` | Go back | the pill's button |
| `stay` | Stay here | the pill's dismiss (✕) accessible name |
| `backUndoesOne` `backUndoesMany` | Go back undoes it, Go back undoes them | the tail of the pill's sentence, for one change and for several |
| `backWhere` | back to where you were | the pill's sentence when the jump only moved the view |
| `drawsNothing` | {name} draws nothing in this preview | the pill's lead when the thing has no box even after drawing it first |
| `picked` `shown` | {name} picked, {name} shown | what the pill says a jump did: a variant picked, a field shown |
| `undo` | Undo | the head bar button's word |
| `undoTip` | Undo the last action | its hover card title and accessible name |
| `undoKept` | "Puts the page back as it was before your last change — {n} kept this visit. Ctrl+Z does it too." | its hover card while something is kept (`{n}` is the count) |
| `undoNone` | "Nothing to undo yet: your changes on this visit are kept here, the last one first." | its hover card while nothing is |

The words of a block's screens and the Look tab in sections (added in 0.4.0, re-wordable; `screen` above is the Screen page, a different word):

| Key | Default | Where it shows |
|---|---|---|
| `screenPick` | Screen | the Screen row's label and group name |
| `screenPickTip` | "Which screen of the block the stage draws. Like Preview, it changes nothing in your lines: they keep every screen's looks." | the label's hover card (a block's `screensWhat` wins) |
| `screenNote` | "{screen} draws {name} whatever the layout. The layout picked here is the one the other screens draw." | the Shape tab on a screen with its own variant (`{screen}`, `{name}` the variant) |
| `lookShow` `lookShowName` `lookShowTip` | show, Show {name}, "Puts {screen} on the stage, as the Screen row does. It changes nothing in your lines." | a section's Show button: its word, accessible name and hover card |
| `lookOnShow` `lookOnShowTip` | on show, The stage draws this section now. | the mark on the section on show |
| `lookAlso` `lookAlsoTip` | "Drawn here too, set under {at}:", "Drawn here too, in the look picked under {at}. Click to go to it." | a section naming a part set in another (`{at}` is that section's path) |
| `drawnOn` | Drawn on {screen}. | a section title's hover card |
| `opened` | {name} opened | what the Go back pill says a jump did when it put another screen on the stage |
| `latestTitle` `latestGo` | "Latest round · {round}", "Latest round: {n} marked. Step through them" | the head chip's hover card title and its accessible name |
| `latestTip` `latestMore` `latestAway` | "What this block's latest round added to its choices, marked in the rail: {names}.\nClick to step through them: …", "{n} more in other layouts or screens", "Not in the rail for this layout or screen: {names}." | the head chip's card, and what it says of the marks another layout or screen draws |
| `latestSay` | "Added in this block's latest round ({round}): marked in the rail until a round adds to this block again." | the last line of a marked choice's hover card |

The words of the Use case panel and the rail's "The block" bands (added in 0.6.0, re-wordable):

| Key | Default | Where it shows |
|---|---|---|
| `useCase` | Use case | the panel's title, and its name for screen readers |
| `useCaseOpen` `useCaseOpenTip` | Open the use case, "What the stage shows, in full: {what}." | the folded column's open button: its name and hover card (`{what}` lists the rows) |
| `useCaseFold` `useCaseFoldShort` `useCaseFoldTip` | Fold the use case to a column, Fold to a column, "Folds this panel to a column of icons at the page's right edge, and the stage takes the room. …" | the fold button: its accessible name, hover title and hover card |
| `useCaseTo` | Opens the panel at it. | the last line of a folded icon's hover card |
| `preview` `previewTip` | Preview, "Which captured moment of the app the stage draws. It changes nothing in your lines." | the Preview row's label and its hover card |
| `caseName` | Case | the name of the block's own row (`caseRow`) on its folded icon (a block's `caseWhat` is the story) |
| `shownTip` | "Which {names} the stage shows. It changes nothing in your lines." | the folded icon of the options that only pick what is shown |
| `theBlock` `theBlockShape` `theBlockLook` | The block, "Where the whole {name} sits, how big it is, … each in your lines. …", "How the whole {name} is drawn, each in your lines. …" | the band head in the Shape and Look tabs, and its hover card in each (`{name}` is the block's title) |
| `goTo` `goToTip` | Go to {screen}, "Drawn on {screen}, not on the screen on show. Goes there, this row lit, …" | the Go to beside an option another screen draws, and its hover card |
| `drawnThere` | "Drawn on {screen}, not on this screen: picking it shows {screen}. It is in your lines either way." | the hover card of such an option's name |
| `markFieldsTip` `markFieldsRow` | "Outlines each field on the stage, so you can see which one a row tunes.", Mark fields on the stage | Mark fields at the top of the Fields tab: its hover card and its words (`markFields` is the hover title) |

The head bar's Copy is an icon: it reads `copyLines` for its name and hover card, and shows a tick for a moment instead of `copied` (the word still goes to screen readers).

A tab is labelled by `"tab"` plus the pane id with a capital, and its hover line by the same plus `Tip`.

There is no config flag for tabs, and no key to place the Layout picker: the rail is always in tabs and the picker is always in the top bar (the rail's drawer card under 900px). Nor is there one for the Use case panel: a block page always has it, open or folded.

## Density names

`densities` names the dial. The words are the owner's: use the ones the app's people would say (Lean, Standard, Rich). The kit says "density" in the rail; the names show on the buttons' hover cards and in the Matrix headers. A field's `prio` is a number from 1 to the count, the lowest density at which it shows.

## Layouts

A layout is a named preset (not a viewport) that keeps its own variant, density and pins for every block. Two is the usual number: a dense one and a roomy one. Name them for how the owner thinks of the use (Compact, Comfortable), give each its starting density, and write one sentence in `about`. If the owner wants one decision for the whole app, use one mode.

## Skins

A skin is a stylesheet that restyles the shared primitives (`bv-*` classes) for every variant, so the owner can see the same decision in another format. It changes no data and no field.

1. Add `{ id: "paper", name: "Paper", about: "Soft borders, serif headings", css: "paper.css" }` to `skins`.
2. In `paper.css`, scope every rule to `.bv-skin-paper` and wrap the selectors in `:where()` so a rule weighs what the primitive weighs and wins by loading later; a block's own rule, loaded after the skins, keeps its say:

```css
:where(.bv-skin-paper) .bv-chip { border-radius: 3px; background: color-mix(in srgb, var(--bv-text) 10%, transparent); }
:where(.bv-skin-paper) .bv-sec-h { font-family: Georgia, serif; text-transform: none; }
```

3. Use the tokens (`--bv-panel --bv-text --bv-dim --bv-surface --bv-border --bv-accent …`) rather than colours, so the skin sits on a light app and a dark one. The Today skin carries no class and is never touched. The piece root carries `bv-skin-<id>`.
4. Rerun `scaffold --update` so the pages link the file (`check` fails with `pages are stale` or `<file> exists but is not linked` until you do). A new skin id is valid in lines (`skin=paper`) immediately. The kit's `kit/skins/apple.css` is the worked example; do not edit it in a lab.

Keep text at 10px or more and never carry a state in colour alone (see `rail-and-views.md`).

## Icon sets

`iconSets` decides how every block draws `ctx.ic(...)` icons: `line`, `tint`, `none`. To add one that is a different set of drawings (a block's own image set), the block declares `art: { id, name, about }` and passes `{ art: "assets/x.svg" }` to `ctx.ic`; the set then appears in that block's Look card only. Generating the images is out of scope.

## Adding icons

Icons are looked up in this order: icons the block registered, the capture's own (harvested), the kit's set of 178 lucide icons (`kit/lab-icons.js`). To see the names: `node <skill>/tools/icons.mjs [filter] [<lab-dir>]` lists the kit's names, narrowed by a substring filter, and with a lab dir also the icons the capture harvested. `check`'s missing-icon failure points at the same two fixes below.

- **For one block:** `LAB.icons({ "tidy-bird": "<path d='…'/>" })` at the top of its file (the inner markup of a 24x24 outline icon; `{ vb: "0 0 20 20", d: "…" }` for another box).
- **For the kit:** the kit's set is generated from an installed `lucide-react` (its ISC licence text travels with the file):

```
node <skill>/tools/build-icons.mjs <lucide-react-dir> --add smile,bike [--out <file>]
node <skill>/tools/scaffold.mjs <lab-dir> --update
```

`<lucide-react-dir>` is the package folder (with `package.json`, `LICENSE` and `dist/esm/icons/`). The tool keeps the names already in the kit, adds yours, follows a renamed icon to its real file, and exits 1 when a name cannot be found. Without `--out` it writes the skill's own `kit/lab-icons.js`, so the change reaches every lab at its next `scaffold --update`. `check` fails on any icon a block asks for that no table holds, and names it.

## Themes

The chrome has a dark and a light set of tokens (`--bl-*`, in `kit/lab.css`; the tabs, the Layout picker and the nav fade are in `kit/lab-rail.css`) picked by `theme`. `auto` follows `prefers-color-scheme`. The block pieces do not follow the chrome: they take the app's own tokens from the capture, so a dark app looks dark inside a light chrome. Card accents are tuned to keep contrast in both chrome themes. The latest round's marks take `--bl-latest`, `--bl-on-latest` and two washes, set in each theme.

## Files the config points at

```
lab.config.js        this file (project-owned)
<id>.js  <id>.css    one block each (project-owned)
paper.css            a skin's css, wherever `css` points (project-owned)
capture/             written by capture
kit/                 written by scaffold from <skill>/kit
```

**A page links a block's `<id>.css` and its `files` only when `scaffold --update` has run since the file existed.** Create or remove `<id>.css` (or edit `files`) and rerun `scaffold --update`, or the block draws unstyled. `check` fails on it by name: `<file> exists but is not linked from <page> — run scaffold --update`, and `pages are stale — run scaffold --update: <page>` when a generated page differs from what scaffold would write now.
