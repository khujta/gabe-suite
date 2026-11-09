# The block contract

A block is one region of the app, written as one browser file `<lab-dir>/<id>.js` that calls `LAB.block({ … })` once. The file is ES5 (`var`, `function`; no arrows, template strings, classes or modules) because the pages open from disk. This page lists every key the kit reads and every `ctx` member it provides, as implemented. The demo's `examples/demo/lab/list.js` is the worked example at the end; `topbar.js` is the shortest block to copy from (it covers captured, overlay and derived states, fields, parts, three variants, an option and the Order tab, and sets `today: true` where the app draws that variant or look; it does not use `gallery`, `start`, `art`, `orderSuggest` or `orderOnly`). `scaffold --new-block <id> "<Title>"` starts a block from `templates/block.example.js`.

`LAB.block` validates the definition and reports every violation by name through `console.error` (and `LAB.problems`). `check` fails on any console error, so a violation is a failed check. An illegal block id, or an empty `variants` list, returns `null` and registers nothing. Everything else registers, with the faults named.

**Declare what you read.** A block that calls `ctx.state`, `ctx.on`, `ctx.f` or `ctx.fi` with a field id that is not in `fields` (the reserved `more` is fine), `ctx.o` with an option id that is not in `options`, or `ctx.c` with a part id that is not in `parts`, logs one error per block and id (`<block>: field 'x' is drawn but not declared in fields`). The draw still happens, but the rail has no control for it, so the owner could never pin it: add it to the list.

## Ids

| What | Grammar | Also |
|---|---|---|
| block id | `^[a-z][a-z0-9-]*$` | unique in the lab; the page is `<id>.html`. Not a name the kit styles: every piece root carries the class `bv-<id>`, so an id equal to a kit class (`bar`, `chip`, `tabs`, `row`, `banner`, `title`, `meter`, … about 80 of them) would draw the kit's own rule on your piece. `LAB.block` reports it (`id collides with the kit's own class bv-bar … pick a different id, such as "bar-block"`) and so does `bv-<id>-<variant>`; an id shaped like `i-<icon set>` or `skin-<skin>` is refused too. The list is `LAB._.reservedIds` |
| field, element, part, option, variant, look, state key, order entry | `^[a-z0-9][a-z0-9.-]*$` | unique within their list; state keys may hold dots; an element id is never a field or option id (both mark boxes with `data-bl-f`) |
| option and field ids | not `mode variant density icons skin order more` | never equal to each other; never end in `.style` (a line would read that as a part look) |
| option value ids | same slug grammar | `def` must be one of the values |

## `LAB.block` keys

| Key | Type | Default | Meaning |
|---|---|---|---|
| `id` | string | required | see above |
| `title` | string | the id | the block's name in the top bar, rail and index |
| `what` | string | "" | one line for the rail's info hover card: what the region is for |
| `icon` | string | `icon` of the block's entry in `lab.config.js`, else `square-dashed` | an icon name for the rail head |
| `width` | number, `{density: px}`, or `function(d, opts)` | 360 | px the variants are drawn at; a map uses the nearest density at or below |
| `todayWidth` | same shapes | `width` | px Today is drawn at (the app's own width) |
| `mxCols` | integer ≥ 1 | the density count | matrix columns per row; capped at the density count |
| `states` | list, at least 1 | required | the captured moments the Use case panel's Preview row offers; the first is the default |
| `today` | `function(doc, v)` → Element, or `{el, chain: false}` | the first element of the state | the captured element Today shows. Today wraps it in clones of its ancestors so descendant selectors match (the clones carry no padding, margin, border or size of their own); return `{el: element, chain: false}` to draw it without them |
| `extract` | `function(doc, v, key)` → data or null | required | DOM to plain data |
| `fields` | list | `[]` | what the block can show |
| `parts` | list | `[]` | pieces with several looks (the Components view lists them) |
| `variants` | list, at least 1 | required | whole layouts |
| `options` | list | `[]` | choices that are neither fields nor looks |
| `elements` | list | `[]` | boxes the block marks that are not fields (a card's edge, a row of tabs), so an option can name them in `on`: `{id, label, icon, what, group?}`. See "Marking an element" |
| `order`, `orderRec`, `orderSuggest`, `orderRecWhy`, `orderSuggestWhy`, `orderOnly`, `heads` | see Order | none | the Order tab |
| `icons` | icon-set id | the first configured set | the block's default icon set |
| `art` | `{id, name, about}` | none | an icon set only this block draws |
| `start` | list of line strings | none | the block's opening lines; a ruling wins over them |
| `gallery`, `galleryWord` | `function(doc, V)` → `[{label, data}]`, string | none | Focus also draws the variant once per instance, under "Every <word>" |
| `screens`, `screensWhat` | list of `{id, name, variant?, icon?, what?, how?, step?}`, string | none | the places the app shows the block (a card and the reply box it opens, a wizard's steps). See "Screens" |
| `lookGroups` | list of `{id, name, icon?, what?, screen?, on?, parts, kids?}` | none | the Look tab in sections. See "Screens" |
| `unlisted` | `function(kind, id, layoutId, screenId)` → boolean | none | what the rail leaves out for the layout picked on the screen on show: `kind` is `"field"`, `"option"` or `"part"`. The line keeps it |
| `caseRow`, `caseWhat` | `function(V)` → markup, string | none | a row of the block's own in the Use case panel, under the screens: what a run of the app the stage draws (a picker of recorded runs, say). Nothing in it reaches the lines. `caseWhat` is the story on its folded icon. See "The block's own row" |

`today` here is a function that returns the captured element. It is a different thing from the `today: true` flag on a variant or look and the `today: "hide"` state on a field. Those two are flags the port checklist reads (see "What `rule.mjs` reads").

## States

```js
states: [
  { key: "typical", label: "A normal inbox", group: "Capture", icon: "eye" },
  { key: "long-title", label: "Typical, a very long title", group: "Derived", icon: "type",
    base: "typical", derive: function (doc) { /* change the freshly parsed copy */ } }
]
```

- `key` is a captured state key, a captured fragment key (an overlay or swap), or a new key built with `base` + `derive`. `LAB.doc(key)` looks in that order: state, fragment, derived. The rail lists only the states the capture can supply, and the page opens on the first state the capture has.
- `derive(doc)` receives a fresh parse of the base state's markup. Change it the way the app draws that case (set a text, remove nodes). The block, Today and the lines all read the one derived state. `base` must name a state of this block or a captured state, and `derive` needs `base`.
- A fragment key holds only the added layer. A block whose extract needs the page around it borrows it: `LAB.doc("typical")` (the demo's top bar does this for its `user-menu` overlay). `LAB.docWith(stateKey, fragKey)` returns a fresh document with the fragment applied (an overlay appended, a swap replacing its region).
- `group` puts states in one row of the rail. `icon` is a kit icon name; `glyph` is an svg inner string or `@name`. Without either the state gets a monogram.
- List the failure and empty states. A lab that previews only the default hides the hard case.

## `extract(doc, v, key)`

Turns the captured document into plain data (strings, numbers, booleans, arrays, objects). Return `null` when the state has no such block. A cell that shows nothing says why, and carries `data-bl-why` with the cause: `missing` ("Not in this capture: <state key>": the capture has no such state), `empty` ("<Block> drew nothing for <state>.", with a hint to check that the selector attribute matches the capture: `extract` returned null, or the markup drew nothing) or `error` ("Extract failed: <message>"). A throw is caught and logged once per block and state. `check` quotes the cause in its failure line.

The document is parsed by `DOMParser` and detached: **read attributes and text only**. There is no layout and no computed style, so no `getBoundingClientRect`, no `getComputedStyle`, no `offsetWidth`. `v` is the view; options read through `v.opts` are recorded, so a change of option redraws the data and lights the option in the rail. Never write values into the data that the capture does not hold.

The captured markup has already been cleaned by `LAB.sanitize` (scripts, frames, `on*` handlers, `javascript:` URLs removed), so `extract` never sees runnable markup.

Helpers (they read the attribute the capture marks parts with: `capture.attr` in `lab.config.js` when it is set, else the attribute the capture recorded in `snapshot.js`, else `data-testid`; the demo's is `data-qa`):

| Call | Returns |
|---|---|
| `LAB.q(root, id)` | the first element whose capture attribute equals `id`, or null. A trailing `*` means "starts with" |
| `LAB.qa(root, id)` | an array of all of them |
| `LAB.t(el)` | its text, whitespace collapsed, `""` for null |
| `LAB.tq(root, id)` | `LAB.t(LAB.q(root, id))` |
| `LAB.leaves(el)` | the words an element shows: one string per descendant holding its own text, in order; svg, style and script skipped |
| `LAB.num(s)` | the first number in a string: `"12 open"` is 12, `"5,092ms"` is 5092, `"2.4k"` is 2400, `"1.5M"` is 1500000, `"3 Months"` is 3 (a `k` or `M` multiplies only when no letter follows); null when there is none |
| `LAB.sel(id)` | the selector string behind `q` |

Patterns from the demo's `list.js`:

```js
function rowOf(el) {
  var chk = LAB.q(el, "task-check"), due = LAB.q(el, "task-due"), pr = LAB.q(el, "task-priority");
  var cls = pr ? " " + (pr.getAttribute("class") || "") + " " : "";
  var level = / high /.test(cls) ? "high" : / medium /.test(cls) ? "medium" : / low /.test(cls) ? "low" : "";
  return {
    id: el.getAttribute("data-id") || "",
    selected: el.getAttribute("aria-selected") === "true",
    done: !!chk && chk.hasAttribute("checked"),
    title: LAB.tq(el, "task-title"),
    tags: LAB.qa(el, "task-tag").map(function (t) { return LAB.t(t); }),
    due: due ? LAB.t(due) : "",
    over: !!due && / over /.test(" " + (due.getAttribute("class") || "") + " "),
    level: level
  };
}
```

- State flags come from attributes (`aria-selected`, `checked`, `hidden`) or from a class tested with spaces around it. Bits the app gives no capture id are read by class or tag, still attributes and text only.
- A value the capture lacks becomes a state word in the data's consumer ("no due date", "unassigned"), not `0`.
- `LAB.num(more)` reads "4 more" as 4; the rest of the string (`more.replace(/^\s*[\d.,]+\s*/, "")`) keeps the app's own word.

## Fields

```js
{ id: "overdue", label: "Overdue count", group: "Summary", prio: 2, isNew: true,
  about: "Not in the app yet: how many drawn tasks are past their date, counted from the capture." }
```

| Key | Meaning |
|---|---|
| `id`, `label` | `label` defaults to the id. The rail shows `short` when given, else `label` without a trailing "(…)" |
| `group` | the band in the Fields tab; default "Fields" |
| `prio` | integer from 1 (default: the density count). The field shows at density ≥ `prio`, folds at `prio` = density + 1, hides past that |
| `isNew` | the app does not draw it today: a `new` tag in the rail, "Needs code" in Focus, `needs code` in the port checklist |
| `since` | the round that added the field to the rail; marked while it is the block's newest round. Not `isNew`: see "The latest round" |
| `only` | variant ids; the field exists only for them (not counted, not in the line for the others) |
| `today` | `"show"`, `"fold"` or `"hide"`: what the app does with it now. Default `hide` when `isNew`, else `show` |
| `about` | the hover text |

A variant may override priorities: `prio: { assignee: 2 }`, or `prio: function (opts) { return {…}; }` for a variant whose room depends on an option. The owner's pin (`show`, `fold`, `hide`) beats any priority. The reserved field `more` is the "+ more" row; it takes only `auto` or `hide` (`more=hide`).

## Parts and looks

A part is a piece with several looks the owner can pick (priority as flag, chip or dot).

```js
{ id: "priority", name: "Priority", field: "priority", what: "How a task's priority is shown.", width: 220, minD: 2,
  styles: [
    { id: "flag", name: "Flag", summary: "A flag and the word, tinted: as the app draws it.", sketch: [[1, 2]] },
    { id: "chip", name: "Chip", rec: true, summary: "A chip with a shape mark and the word.", sketch: [[3]] },
    { id: "dot",  name: "Dot",  summary: "A shape and the first letter: H, M or L.", sketch: [[1, 1]] }
  ],
  draw: sampled(cPrio) }
```

| Key | Meaning |
|---|---|
| `field` | the field the part carries; its row lights with the part, and Focus says when the part folds or hides |
| `reads` | field ids the part draws, in place of the fields its drawing read through `ctx`. Give it when every part reads every field (one function drawing the whole card), or Focus lights every part for every field. Components reads it too: an option that declares `on` lights for a part whose `reads` (else the fields its drawing read) or `field` holds a box it names |
| `styles` | at least one look: `{id, name, rec?, summary, glyph?, sketch?, today?}`. At most one `rec` |
| `draw(d, ctx)` | draws the part from the block's data in the look `ctx.c(partId)` returns. Return null when there is nothing to draw |
| `width` | px the part is drawn at in Components (default: the block width) |
| `minD` | the least density Components draws it at. Without it, a part whose fields fold at density 1 draws as a bare "+N more" and its looks look empty |
| `has(d)` | tells Components a state shows the part only in passing; it prefers a state where `has` is true |
| `only` | variant ids that draw this part; other variants draw their own, and Components says so |
| `screen` | the screen id the part is drawn on, when it is not the first screen that draws it (`only` decides that otherwise). Going to the part puts that screen on the stage |
| `spot` | `"pane"` or `"tabbar"` (optional): what the Focus go-to link rings for this part. `"pane"` rings the whole stage pane (`[data-bl-pane]`) holding the part's box; `"tabbar"` rings the tab strip of the tab set (`[data-bl-tabs]`) holding it. Anything else is a lint error (`part "<id>" spot must be "pane" or "tabbar"`) and the key is dropped. Without it the part's first box is rung |

**Going to a part in Focus.** The part's name in the Look tab is a link in Focus (see `rail-and-views.md`, "Go to it"). The kit finds the box from the part's `field`, then the fields only this part reads, then the other fields it reads (`reads`), so give a part its `field` (or `reads`) or it can only be gone to when something else draws that field; a part with none of them has nothing to go to and the pill says it draws nothing in this preview. `only` decides whether a variant must be picked first. For a part whose look is a whole region, say what to ring:

```js
{ id: "sections", name: "Sections", field: "description", only: ["tabbed"], spot: "tabbar",
  what: "How the card's sections are switched.",
  styles: [ { id: "segmented", name: "Segmented", rec: true, summary: "A segmented control.", sketch: [[2, 2, 2]] } ],
  draw: function (d, ctx) { /* … LAB.ui.tabs(...) … */ } },
{ id: "subtasks", name: "Subtasks", field: "subtasks", spot: "pane", /* … */ }
```

The marked boxes (`ctx.f`) carry `data-bl-f`; the jump needs the part to mark its field with `ctx.f(...)` like any field, and to draw its stage tabs with `LAB.ui.tabs(list, look, {key: "…"})` (not a class of the app) so the kit can open the tab that holds the box; the `key` keeps the tab it opened through the next redraw. A section that folds (`data-bl-fold` header, `data-bl-foldbox` box, `LAB.toggleFold`) is unfolded to the same way.

Which look is drawn: the owner's pick, else the variant's own `parts: { pid: lookId }`, else the look marked `rec`, else the first. A part's `draw` also serves `ctx.part(pid)`, so variants reuse it. When the data is a list (rows), write the cell as a plain function shared by the variants and let the part's own `draw` show it on a few sample rows, as the demo's `sampled(cell)` does.

## Variants

```js
{ id: "two-line", name: "Two lines", rec: true,
  summary: "The title on top, its date, owner and tags in a quiet line below; priority at the right.",
  about: "Gives a long title the full width and moves the small facts underneath, so the row reads in one glance.",
  prio: { assignee: 2 },
  sketch: [[1, 5, 2], [0, 3, 2], [1, 5, 2], [0, 3, 2]],
  render: function (d, ctx) { /* return markup */ } }
```

| Key | Meaning |
|---|---|
| `rec` | the ★ variant. At most one; the first variant stands in when none is marked |
| `summary` | the hover line. Give a reason and a cost |
| `about` | the longer story in Focus (falls back to `summary`) |
| `prio` | priority overrides (map, or function of the options) |
| `parts` | this variant's own look per part |
| `width` | same shapes as the block's; falls back to it |
| `glyph`, `sketch` | how the variant looks on the rail; one of them, else a monogram |
| `today` | `true` marks the variant that is the app as it ships (read by `rule.mjs`) |
| `render(d, ctx)` | returns the markup |

`render` returns a `LAB.h` node, a `LAB.raw` string, or an array of them. A plain string is escaped. Whatever `ctx.more()` has left unplaced is appended after `render`.

## Screens

A block the app shows in more than one place declares its `screens`. The first is where the stage opens. A screen that names a `variant` draws that variant whatever the layout; one that names none draws the layout picked in Shape.

```js
screens: [
  { id: "card", name: "Card", icon: "layout-grid", step: true, what: "The side panel on the selected task.", how: "Click a task in the list." },
  { id: "reply", name: "Reply", icon: "message-square", step: true, variant: "composer", what: "The reply box.", how: "Click the card's comment box." }
],
```

- **The Screen row.** It sits in the Use case panel right under Preview and the stamp and, like Preview, changes nothing in the lines: the screen on show is the view's (`V.screen`, `sc=` in the hash), never a line token. `how` is the line under the row (how the app gets there), `what` goes to the button's hover card, and consecutive `step: true` screens are joined by a chevron. `screensWhat` re-words the row's own hover text.
- **Layouts.** A variant a screen draws is no layout: Shape and the matrix list the others, and the Shape tab notes that the screen draws its own. A line keeps the layout picked on every screen and carries the looks, options and field priorities of every screen's parts, each read in the variant that draws it (the layout when it does, else the first screen's own variant that does). A line or hash from before the screens that named a screen's own variant opens that screen on the recommended layout.
- **Parts.** A part whose `only` names a screen's own variant is listed in the Look tab and the Components view on that screen; going to it from another screen puts its screen on the stage (Go back puts it back). `part.screen` names the screen when two would draw it.
- **What the rail leaves out.** `unlisted(kind, id, layoutId, screenId)` returns true for a field, option or part the rail should not list there (a field the reply box never draws, an option that places something the reply box lacks). The line still carries it, and the counts in Fields leave it out.
- **An option another screen draws.** An option the screen on show does not draw (its `only`, or `unlisted` here) but another screen does stays in its band, dimmed, with **Go to <screen>** beside its name; Go to, or a value picked there, puts that screen on the stage and lights the row. The demo's `actions-at` is one on the Reply screen. An option no screen draws, a `noLine` one, or one waiting on `when` is not listed.
- **An option on a part.** `part: "<part id>"` on an option draws its row under that part's looks in the Look tab (not in a "The block" band), while a variant that draws the part is drawn.
- **The Look tab in sections.** `lookGroups` lists the sections, each with the parts it shows; `kids` nests sections one level or more. Every section is listed whatever the screen on show, each read on its own `screen` (a sub-section with none is read on its parent's): what that screen draws for the layout picked, greyed what it does not. The section on show is marked "on show" (`on` lists more screens it counts as on); the others carry a **Show** button that puts their screen on the stage. A part two sections show has its looks in the first that draws it, and the others name it as a button that brings its row into view. Every part must be in some section; `LAB.block` names one that is not.
- **A variant that places its folds.** `ctx.take()` hands over the fields folded so far, and `ctx.more(word, taken)` draws them where the variant likes (a head's folds in the head), while the rest fold at the foot as usual:

```js
render: function (d, ctx) {
  var head = [titleNode(d, ctx), commentsNode(d, ctx)], headFolds = ctx.take();
  return h("div.cd.cd-composer", h("div.cd-head", head, ctx.more("about the task", headFolds)), ctx.part("reply"), ctx.more("details"));
}
```

`ctx.screen` is the screen on show and `ctx.layout` the layout picked (on a screen's own variant, the layout the other screens draw). The demo's `card.js` has two screens, four sections, an `unlisted`, a part only the reply box draws (`send`) and an option on it (`send-word`).

### The block's own row

`caseRow(V)` returns markup the Use case panel draws under the screens, wrapped by the kit in `div.bl-case[data-bl-rrow=case]`: a control the kit has no word for that picks what the stage draws (one recorded run of the app among many, a case found in a journey). It is called on every draw with the view; return `null` to draw nothing. Its controls are the block's own: wire them with a listener of the block's (on `document`, delegated by a `data-` attribute of the block's prefix), keep what they pick in the block's own state, and redraw with `LAB.set` or `LAB.render`. Nothing it picks reaches a line. `caseWhat` is the hover story on its folded icon; the icon's name is the `caseName` string ("Case"). `LAB.block` names a `caseRow` that is not a function.

## Markup helpers

`LAB.h("div.cls.other", {attr: value}, child, …)` builds markup. Strings are escaped; a node from `LAB.h` or `LAB.raw` is trusted; `null`, `false` and `""` are skipped; arrays flatten; `true` makes a boolean attribute; `class` in the attributes merges with the selector's classes. `LAB.ui` holds shared primitives styled by `kit/lab.css`: `tone chip dot bar kv tile sec btn spark meter ring blocks10 word cells tabs`. `LAB.ui.chip(text, tone, icon)` returns null for empty text; tones are `ok info warn bad`. `LAB.ui.tabs(list, look, {open, key})` draws tabs the stage switches; `LAB.toggleFold` folds sections that carry `data-bl-fold`.

The primitives read the app's captured tokens, so a variant looks like the app with no CSS of its own. A block that needs more ships `<id>.css`, loaded after the skins, and may use `--bv-panel --bv-text --bv-dim --bv-surface --bv-border --bv-accent --bv-on-accent --bv-well --bv-hair --bv-ok --bv-warn --bv-bad --bv-info --bv-r --bv-font --bv-mono`. Prefix the block's classes (`.ls-` for the list) so they never collide with the lab's `bl-` and `bv-` classes, and keep the block id off the kit's own class names (see Ids). A piece's root carries `bv bv-<block> bv-<block>-<variant> bv-d<n> bv-i-<icons> bv-skin-<skin>`.

For titles use the app's heading face: `font-family: var(--app-heading)` in the block's CSS, or the kit's `.bv-title`, `.bv-sec-h` and `.bv-big`, which read `--bv-head` (the captured `heading` token, else the body font). The block's CSS file is linked into its page by `scaffold --update`: **create `<id>.css`, then run `scaffold --update`**, or the block draws unstyled (and `check` fails, naming the file).

**After a redraw: `LAB.after`.** A list of functions the kit runs after every redraw of a page that draws blocks (a block page, All lines and Screen), once `LAB.hydrate` has filled every island and the pieces are fitted. A block that must reach into what it drew (say, to put back a live node of the app's own code where its island holds a copy, so the node keeps its listeners) pushes one function, once, with `LAB.after.push(fn)`, and finds its pieces under `#bl-stage`. A hook that throws is caught and the page goes on. On All lines and Screen the pieces are drawings with no rail: `LAB.view()` is null there and `LAB.setOpt` does nothing.

A hook may reshape the rail too (gather rows into one; a slider needs no hook since kit 0.7.0: `option.slide`). Do it in the hook itself, or at the latest in a microtask it queues (`Promise.resolve().then(...)`): the kit puts the rail's scroll back after the hooks, and catches up once with a microtask, so the control the owner used keeps its place on the screen. A rail reshaped a frame or a timer later (`requestAnimationFrame`, `setTimeout`) moves under the owner's pointer. Keep the rail's `data-bl-*` attributes on what you redraw, so the control used is found again.

**Escape.** In Focus, Escape returns to the Matrix. A block with its own way back (a detail it opened, a step it went into) takes the key by handling `keydown` on its own element and calling `e.preventDefault()`; the kit then leaves Focus alone.

**Marking an element.** An element is a box with `data-bl-f="<element id>"`, the attribute `ctx.f` puts on a field. Set it on the node yourself (`h("div.ls-rows", { "data-bl-f": "rows" }, …)`), or, when foreign code draws the node, on the node that code returns. A box inside a shadow root (an island) is invisible to the page's selectors: after the redraw, call `LAB.ghosts(wrap, root)` from a `LAB.after` hook, with the island's parent and its `shadowRoot`. It lays an empty light-DOM box over each marked box in the root, lays them again when the drawing resizes, and keeps the light they had. The rail's light finds those boxes by their rectangles, the smallest under the pointer first and the larger ones around it.

## The `ctx` members

`ctx` is built per drawing and records what the drawing read, so hovering a look in Components can light the rail controls that change it. An option that declares `on` is lit by its declaration, not by what a drawing read.

| Member | Returns / does |
|---|---|
| `ctx.d` | the density number (1 to N) |
| `ctx.variant` | the variant id |
| `ctx.icons` | the icon-set id |
| `ctx.v` | a deep copy of the view (mode, skin, previewed state, pins) |
| `ctx.stateKey` | the previewed state's key |
| `ctx.piece` | the block id |
| `ctx.o(optId)` | the option's current value |
| `ctx.c(partId)` | the look id picked for the part |
| `ctx.state(fid)` | `"show"`, `"fold"` or `"hide"` for the field. `String(ctx.state)` is the previewed state key |
| `ctx.on(fid)` | true when the field's state is `show` |
| `ctx.f(fid, node)` | the node if the field shows; nothing if it hides; if it folds, the node is parked for `ctx.more()`. A null, false or empty node returns null. `data-bl-f="fid"` is added to the node's first opening tag (hyphenated custom tags and leading whitespace are fine) |
| `ctx.fi(fid, node)` | the same for a field drawn once per list item. A fold cannot park N copies, so it folds to the item's tooltip and the drawer line says "On hover: <field>" once |
| `ctx.more(word?, taken?)` | the "+N more" disclosure of the parked fields, plus the hover line. Idempotent: a second call draws nothing, so a variant and its frame can both call it. Draws nothing when the owner pinned `more=hide`. Given `taken` (from `ctx.take()`), it draws those instead |
| `ctx.take()` | the fields parked since the last `take` or `more`, handed to the variant to place with `ctx.more(word, taken)` |
| `ctx.screen`, `ctx.layout` | the screen on show (null without `screens`), and the layout picked (on a screen's own variant, the layout the other screens draw) |
| `ctx.arrange(list, opt)` | the parts in the owner's regions (see Order) |
| `ctx.ic(name, opt)` | an icon in the chosen set. `opt`: `size`, `bare` (no tinted square), `always` (draw even when the set is "none"), `tone`, `art` (image path for the block's own set). `always` + `bare` draws the same line icon in every set |
| `ctx.part(pid)` | that part drawn from the same data in its picked look |
| `ctx.captured(el, opt)` | an element of the capture replayed in the app's own CSS, inside an isolation island |
| `ctx.deps` | what the drawing read: `{f, c, o, ic, d, variant, order}` (for the kit) |

`ctx.f` on a node that is not an element string (a text, an array) still works; the mark goes on the first opening tag of the rendered html.

## Options

```js
options: [
  { id: "separators", name: "Row dividers", def: "lines", values: [
    ["lines", "Lines", "A hairline between rows, as the app draws it."],
    ["zebra", "Zebra", "Every other row tinted, no lines."],
    ["none", "None", "No dividers; the spacing does the work."] ] }
]
```

`values` are `[id, label, about?, glyph?]`. An option whose every value has a glyph is drawn as a title over icons; otherwise as words. `only: [variantIds]` shows the option, and writes it in the line, only while one of those variants is picked (with screens: drawn on the screen on show). `part: "<part id>"` draws it under that part's looks in the Look tab. `noLine: true` keeps a lab-only preview choice (a menu open, say) out of the lines, and puts it in the Use case panel. `tab: "shape"` puts it in the Shape tab's "The block" band instead of Look's. `card: "order"` draws the option inside the Order tab (a region look). `slide` draws it as a slider (below). The line carries `id=value` only when the value differs from `def`.

**Where an option lands.** Ask whether it reaches the lines. One that only picks what the stage shows (`noLine`: a menu drawn open, the node a preview centres on) sits in the **Use case panel** on the right, always in view. One in the lines sits in the rail: with `on` in the **Elements** tab, in the band of its first element; with `card: "order"` in the **Order** tab; with `part` under that part's looks; the rest in **The block**, a band at the top of the Look tab, or of the Shape tab with `tab: "shape"` (a placement, say, that changes the block's shape). `tab` takes `"shape"` or `"look"` and only on such an option; `LAB.block` names one on an option with `on`, `card`, `part` or `noLine`. Each is shown only while its `only` and `when` allow, or dimmed with a Go to when another screen draws it (Screens). In a band a glyph option is as wide as its glyphs and short ones share a line; one in words takes a whole line. Give every value a glyph (the fourth item of the value) wherever you can: **icons instead of so much wording.** A glyph is svg inner markup, `"@lucide-name"` (a name `icons.mjs` lists; add a missing one with `build-icons --add`), or one of the kit's: `LAB_GLYPHS.place.top`, `.bottom`, `.left`, `.right`, `.centre`, `.off` draw where something sits on a screen, so a placement option needs no hand-drawn svg:

```js
{ id: "bar", name: "Bar position", def: "top", values: [
  ["top", "Top", "Along the top.", LAB_GLYPHS.place.top],
  ["left", "Left", "Down the left.", LAB_GLYPHS.place.left],
  ["off", "Off", "Not drawn.", LAB_GLYPHS.place.off] ] }
```

Four keys make an option an icon row that lights both ways:

| Key | Meaning |
|---|---|
| `on` | the field or element ids the option changes (a string is one id; `"more"` is the "+ more" row). The option moves from its "The block" band into the Elements tab, in the band of `on[0]`; hovering one of those boxes lights it, and hovering or picking it outlines and flashes them |
| `icon` | a kit icon name drawn in place of the option's title, which moves to the hover card with `about` |
| `about` | the option's story in the hover card |
| `when` | `{ optionId: [value ids] }`: the rail shows the option only while each named option holds one of those values (a section's layout only while its view is picked, say). The line carries it either way. A named option may not carry a `when` of its own (a chain, and so a cycle, could hide both for good), and the list may not be empty; `LAB.block` names either. `check` picks the first listed value before it tests the option |

**A slider.** An option whose values are steps along one scale (a fill, a width, a share of the screen) takes `slide: { unit, live }`: the rail draws a range across the row and the value with its unit at the end, and keeps the buttons under it as ticks, one per stop, out of the tab order (a click on one picks that stop). The range picks on release, as a click on its tick would; `live(value)`, when given, runs on every move of the thumb so the stage can show the step before it is picked (set a CSS variable on the boxes it changes; the pick draws it after). The value is a number when the id reads as one. Past 21 stops a tick is drawn every fifth stop (the others on hover or picked), and the ticks sit in staggered rows, 2 past 21 stops and 3 past 40, each that many stops wide and centred on its own stop: 51 ticks in one row are a pixel wide and a click lands on a neighbour. `LAB.block` names a `slide` that is not `{ unit: string, live: function }` (both optional) and a slider with fewer than 3 values. `unit` and `live` are the slider's own; the line carries `id=value` as for any option.

```js
{ id: "zebra-tint", name: "Zebra tint", on: ["rows"], when: { separators: ["zebra"] }, def: "100",
  values: [["0", "0"], ["2", "2"], /* … */ ["100", "100"]],
  slide: { unit: "%", live: function (v) {
    document.querySelectorAll("#bl-stage .ls-rows").forEach(function (el) { el.style.setProperty("--ls-zebra", v + "%"); });
  } } }
```

```js
elements: [{ id: "rows", label: "Rows", icon: "list", what: "The box of task rows." }],
options: [{ id: "separators", name: "Row dividers", icon: "rows-3", about: "What divides one row from the next.", on: ["rows"], def: "lines",
  values: [["lines", "Lines", "A hairline between rows.", '<path d="M4 7H20M4 12H20M4 17H20"/>'], …] }]
```

**An option that sets a field's size or face** (0.8.0). An option whose values change the size or the face of a field (a title that grows with a "Big" value, a version tag set in mono) declares it with `type: { <field id>: { <value id>: "<size>[/<font>]" } }`, sizes in a unit the Fields tab knows (`rem` by default, see `lines.md`) and fonts by the lab's ids (`config.md`, `fonts`). The block's CSS still draws the option as before; `type` only tells the kit what that CSS draws, so the two ways of setting it agree:

- Picking a value of the option clears what the Fields tab set for those parts of those fields: the option draws them again.
- A size or face set in the Fields tab that equals one of the option's values (a size to a quarter pixel) picks that value instead of being kept as the field's own.
- One that equals none stays the field's own (`| type:` in the line), and the option shows it is set apart: no value lit, the row dimmed, a **Fields** chip whose hover names the fields.

Name only the values that set it: a value left out sets nothing there. `LAB.block` names a `type` of the wrong shape, an unknown field or value, and a size or face that does not read.

```js
{ id: "ver-size", name: "Version size", part: "level", def: "m",
  values: [["s", "Small"], ["m", "Medium"], ["l", "Large"]],
  type: { level: { s: "0.6875rem", m: "0.75rem", l: "1.0625rem" } } }
```

**A section's batch** (0.8.1 for lists, every section 0.8.3). Every section of the Fields tab (the fields that share a `group`) sets its rows' size and face at once, so the owner does not tune the rows one by one. A tick sits before each row's name, none ticked at first. The section's band shows how many rows are ticked (`0 selected`), an × after the count while any is ticked (0.8.4: it unticks them all, and what the batch set stays), and opens the batch editor under the band, the same Face, Unit and Size a row's editor holds; it sets every ticked row with one redraw. It opens on the biggest size set among the ticked and on the face of the first ticked (a row on Auto counts as unset); a dotted band says the ticked rows differ now. A tick only selects: ticking or unticking a row changes nothing on the stage or in the line, and a row ticked after the batch was set takes its values only when the batch is set again. A row left unticked keeps its own. The ticks last the visit and never reach a line. Which rows go together is the owner's call: a title, a date and a menu in one batch is allowed, and rarely what they want. The line still names each field under `| type:`, and the port checklist folds a section whose rows all carry the same type into one item. `lists: ["<group>"]` is no longer needed for the batch (it still parses); `LAB.block` names a `lists` that is not a list, or a group no field has.

```js
fields: [
  { id: "cost", label: "Cost a run", group: "Stats", prio: 1 },
  { id: "time", label: "Time a run", group: "Stats", prio: 1 },
  { id: "uses", label: "Uses", group: "Stats", prio: 2 }
],
// no lists entry needed (0.8.3): the Stats section batches its ticked rows
```

A section's look scales with it only when its rows' inner sizes are in `em`: the size lands on the field's first tag (`ctx.f`), so a label or a value inside it set in `px` keeps its size.

**A list's columns: `cols`** (0.8.2; drawn as rows of their own 0.8.3). Rows that draw two texts apart, a stat's name in the text face and its figure in mono, are not one font: a size and a face set on the field reach only what inherits them, and the value keeps its own. Name the texts as columns: a list entry `{ group: "<group>", cols: [[id, name, about?], …] }`, and mark each text inside the field `data-bl-tc="<id>"` (the kit's `U.kv` and `U.tile` mark `label` and `value`, `U.chip` its text as `value`). Each column of each row is then a type of its own, keyed `<field>.<column>` (`cost.label`), and the field is set only by its columns. The first tag in the field that carries the mark takes the column's size and face. In the Fields tab such a field draws one flat row per column, one under the other: the field's name and the column's tag (0.8.4: its first letter, or as many letters as tell the columns apart: Cost a run L, Cost a run V; the column's name in the row's hover card), its tick, its own size and face; Auto, Show, Fold and Hide sit on the first. So the owner ticks every label row and sets them as one batch, then unticks them, ticks every value row and sets those as another. `LAB.block` names a `cols` that is not a list of `[id, name]`, a column id that is not an id or comes twice, and a field id that reads as a column of another field (`cost.label` beside a list field `cost` with a `label` column).

```js
lists: [{ group: "Stats", cols: [["label", "Label", "The stat's name"], ["value", "Value", "What it says"]] }],
// in the block: h("span.uc-bar-l", { "data-bl-tc": "label" }, s.label), h("b.uc-bar-v", { "data-bl-tc": "value" }, s.value)
```

A column no look draws (a chip draws only its value) is still a row, with its tick and its two buttons: they set nothing until a look draws it, and the button reads Auto dimmed.

## The latest round: `since` and `valuesSince`

Each round that adds a choice to the rail, or changes one, tags it with the round's id. Each block marks its own latest round: the newest id among its own `since` and `valuesSince` tags, and nothing else. An earlier round's tags stay in the file and simply stop being marked once a newer round adds to the same block; a round that adds to another block leaves this one's marks where they are (the owner of the lab the marks came from: "Even if in another section we create new options, that will only affect the latest for the new section, but not for the others"). Since kit 0.7.0 there is no `latest` in `lab.config.js`; `LAB.config` names one.

A round id is a date, then letters after a space for a second round that day: `"2026-10-25"`, `"2026-10-25 B"`, … `"2026-10-25 Z"`, `"2026-10-25 AA"`. Ids order by the date, then by the letters (a longer run of letters is later). `LAB.block` names an id that is not a non-empty string without spaces around it.

| Key | On | Meaning |
|---|---|---|
| `since: "<round>"` | an option, a part, a look (`styles[]`), a field, a variant | the round that added or changed it. A row (option, part, field) gets a wash and a LATEST pill; a look or a layout gets a dot |
| `valuesSince: { <value id>: "<round>" }` | an option | the round a value joined an option that is older than it; the value gets a dot. `LAB.block` names a key that is not one of the option's values |

```js
options: [
  { id: "separators", name: "Row dividers", def: "lines", valuesSince: { dots: "2026-10-23" }, values: [
    ["lines", "Lines"], ["zebra", "Zebra"], ["dots", "Dotted"] ] },
  { id: "pace", name: "Pace", def: "calm", since: "2026-10-23", values: [["calm", "Calm"], ["brisk", "Brisk"]] }
]
```

Tag the choice, not what it draws: a mark is about what the owner can now pick, never the block on the stage. A round that only changes the stage (a fix, a new capture) adds no tag. A value of a row the round added carries no tag of its own; the row's mark covers it.

## Order, regions and `ctx.arrange`

```js
order: [ { id: "header", label: "Heading", field: "list-title", icon: "type", what: "…" }, … ],
orderRec: "header/summary/rows,footer",
heads: { 1: "Heading", 2: "Content" }
```

- `order` lists the parts that move (an entry may be a bare id). `field` ties a chip to a field row; `icon` and `what` dress the chip.
- The arrangement is one string: regions split by `/`, the parts in a region by `,`. `orderRec` is the block's recommended regions and the page's opening arrangement; `"one"` means the variant's own order as one list. `orderSuggest` adds a "Suggested groups" button. `orderRecWhy` and `orderSuggestWhy` are their hover text. `orderOnly` limits the Order tab to some variants (for the others it is not drawn).
- `ctx.arrange([[id, node, corner?], …], opt)` is called from `render` with every part the variant can place, drawn or not. With no arrangement it returns the nodes in the order given. With one, it returns `div.bv-regions.bv-rg-<look>` holding a `section.bv-region` per region (attributes `data-bv-region`, `data-bv-at`, `data-bv-has`), with a title from `heads[place]` or `opt.head(region, corners)`. `opt.look` names the class (default `card`). `opt.wrap(regions, corners)` lets the variant draw the regions itself; each region has `ids`, `at` and `body`. A third list element, `corner`, rides in the region title or right-aligned over its part.
- **A horizontal strip (a top bar, a toolbar, a row of tabs) needs `opt.wrap`.** Without it each region is a vertical card (with the title `heads` gives it), and a strip reads as a stack. `wrap` receives the regions and returns the markup; it also runs for a single region (One list), so the strip survives every arrangement. Draw each region's `body` in a row yourself:

```js
function arranged(d, ctx) {
  return ctx.arrange([["brand", brandNode(d, ctx)], ["search", ctx.part("search")], ["account", ctx.part("account")]], {
    wrap: function (regions) {
      return regions.map(function (r) { return h("div.tb-region", { class: "tb-at-" + r.at }, r.body); });   /* r.ids, r.at, r.body */
    }
  });
}
```

```css
.bv-topbar .tb-bar { display: flex; align-items: center; gap: 12px; }
.bv-topbar .tb-region { display: flex; align-items: center; gap: 8px; min-width: 0; }
.bv-topbar .tb-region:first-child { flex: 1 1 auto; }   /* the first region takes the room left over */
```

  The demo's `topbar.js` does exactly this; its third variant lays itself out and never calls `ctx.arrange`.
- A variant that lays itself out and never calls `ctx.arrange` keeps its own order, and the Order tab says so ("its own").

The Order tab is shared by every layout; the arrangement is written as `order=header/summary/rows,footer` and left out when it equals `orderRec`.

## Sketches and glyphs

Every rail control that stands for a variant, look, mode, density, icon set, skin or state is drawn as a glyph, and a glyph is never blank. Precedence: `glyph` (svg inner markup, or `"@lucide-name"`), then `sketch`, then a monogram of the name.

A `sketch` is a wireframe made of rows, top to bottom. Each row is a run of left-aligned bars whose widths are relative units on one scale shared by all rows (a row summing to 5 fills the width); `0` is a small gap.

```js
sketch: [[1, 5, 2, 2, 1], [1, 4, 2, 2, 1]]       // two table-like rows: box, title, two small cells, a badge
sketch: [[3], [1, 5, 2], [1, 4, 2]]              // a heading, then two rows
sketch: { dir: "col", rows: [[1], [4]] }         // columns left to right, each a stack of bars by relative height
sketch: { frame: false, rows: [[2, 2]] }         // no outline
```

Densities, modes, icon sets, skins and the three views have generic glyphs from the kit; a config item may carry its own `glyph` or `sketch`.

**Icons instead of words.** The owner prefers a picture to a sentence. A part's looks, a variant's shapes, an option's values and a state each get a glyph or a sketch; the rail then draws them as one line of icons and moves the words to the hover card. The rule is all-or-nothing per control: an option draws as icons only when every value has a glyph, and a part's looks only when every look has a `glyph` or `sketch`, so one missing glyph sends the whole control back to words. The kit adds `LAB_GLYPHS.place` for where something sits (`top bottom left right centre off`; `LAB.glyphPlace(id, size)` draws one). A lucide name the kit lacks is added with `build-icons --add` (`config.md`).

## The rail's DOM hooks

For a block's own CSS, a probe or a screenshot script. The `data-bl-*` hooks are stable; the classes are the kit's.

| Hook | Where | Meaning |
|---|---|---|
| `.bl-rtabs` | rail | the tab bar, `role=tablist`; `data-n` is the number of panes; drawn only with two or more |
| `.bl-rtab`, `data-bl-rtab=<id>` | in the bar | a tab (`shape`, `elements`, `order`, `look`, `fields`); `.on` and `aria-selected=true` mark the open one; `data-deps=<N>` is the lit count while something is lit |
| `.bl-rpane`, `data-bl-rpane=<id>` | rail | a pane, always in the page, `hidden` while closed; `data-card=<id>` too |
| `.bl-rpane-h` | in a pane | the pane's one-line head; `data-away` carries the "in other shapes" note on Fields while lit |
| `[data-bl-rrow^=block-]` then `.bl-opts` | Shape and Look tabs, at the top | "The block": a band head (`block-shape`, `block-look`), then the options in the lines that land there (absent when none) |
| `.bl-opt-away[data-bl-away=<screen id>]`, `button.bl-go[data-bl-go=<screen id>][data-bl-go-opt=<option id>]` | in a band | an option another screen draws, dimmed, and its Go to |
| `.bl-field[data-bl-row=<field>][data-bl-state=show\|fold\|hide]`, `.bl-off` | Fields tab | (0.8.0) a field's row and the state it is in now; `.bl-off` dims a row whose field is not drawn in full |
| `.bl-ty > button[data-bl-tyopen=<field>][data-v=size\|font]`, `.bl-ty-auto` | in a Fields row | the field's size and face; `.bl-ty-auto` while it follows the look (the button then shows, dimmed, what the stage draws) |
| `.bl-tyed[data-bl-tyed=<field>]`: `[data-bl-tyfont]`, `[data-bl-tyunit]`, `input[data-bl-tyrange][data-unit]`, `[data-bl-tysize]` | under the open row | the field's type editor: a face, a unit, the size slider, the size back to Auto |
| `.bl-opt-ovr`, `.bl-ovr` | in a band | (0.8.0) an option with `type` whose fields the Fields tab set apart, and its **Fields** chip |
| `.bl-flist > .bl-fg-h[data-bl-lrow=@<group>]`, its `button.bl-batch[data-bl-tyopen=@<group>][data-v=batch]` (`b` the count; `.on` open, `.bl-batch-0` nothing ticked, `.bl-ty-mixed` the ticked differ); `button.bl-batch-x[data-bl-tytick=@<group>][data-v=none]` (0.8.4, only while a row is ticked); `.bl-tyed-list[data-bl-tyed=@<group>]` | Fields tab | (0.8.3) a section's band: how many rows are ticked, and the way into its batch editor under the band; the editor's controls take the key `@<group>` |
| `.bl-fl-tk > .bl-fl-h > .bl-tk[data-bl-tytick=@<group>][data-v=key:<key>]` (`.on`) and `.bl-fl-t`, the tick and the name on one line (a column's pill and the new mark wrap under the name); `.bl-field.bl-field-col[data-bl-crow=<field>.<column>]` with `.bl-colt` (the column's tag, 0.8.4) | Fields tab | (0.8.3) a row's tick, before its name; a field's second and later column rows (the first carries `data-bl-row`), each with its own `[data-bl-tyopen=<field>.<column>]` |
| `[data-bl-tc=<column>]` | in a block's field | (0.8.2) the text a list column sets (`U.kv`, `U.tile`: `label`, `value`; `U.chip`: `value`) |
| `#bl-side`, `body.bl-sided`, `body.bl-side-shut` | page, right of the stage | the Use case panel (block pages only); `bl-side-shut` while folded |
| `.bl-side-open > header.bl-head` | in the panel | Preview (`[data-bl-rrow=state]`), the stamp (`.bl-side-cap`), the Screen row, `.bl-case[data-bl-rrow=case]` (caseRow), `.bl-opts[data-bl-rrow=shown]` (the `noLine` options) |
| `.bl-screens[data-bl-rrow=screen]`, `[data-bl-set=screen][data-v=<screen id>]` | in the panel, under Preview | the Screen row (blocks with `screens`); `aria-pressed=true` on the screen on show; `.bl-screen-how` is its how line |
| `.bl-side-strip`, `[data-bl-side=open\|shut]`, `[data-bl-side-set=screen]`, `.bl-side-to[data-bl-side-to=state\|case\|shown]` | the folded column | open and fold, a screen in one click, an icon that opens the panel at its row (lit `.bl-rgo` for 1.6 s) |
| `label.bl-marks-tog`, `[data-bl-toggle=marks]` | Fields tab, first | Mark fields |
| `.bl-lg[data-bl-lgroup=<id>]`, `.bl-lg-top`, `.bl-lg-sub`, `.bl-lg-on` | Look tab | a section (`lookGroups`), top level or nested; `.bl-lg-on` while its screen is on show |
| `[data-bl-show=<screen id>]`, `[data-bl-goto=<part id>]` | in a section | Show (puts the section's screen on the stage), and a part set in another section (brings its row into view; the row carries `.bl-rgo` for 1.6 s) |
| `.bl-popts[data-bl-popts=<part id>]` | a Look row | the part's own options (`option.part`) |
| `.bl-modepick`, `[data-bl-set=mode][data-v=<mode id>]` | top bar, last item, in its corner | the Layout picker (two or more layouts, block pages only); the drawer's twin is the card `#bl-rail .bl-c-layout`, shown at 900px and under |
| `.bl-hid[data-bl-act=field-show][data-f=<field id>]`, `.bl-part-hid` | a Look row | the "hidden · show" pill, and the row it dims |
| `data-bl-set`, `data-bl-opt`, `data-bl-field`, `data-bl-part`, `data-bl-act`, `data-bl-railfold`, `data-bl-item`, `data-bl-jump`, `data-bl-latest`, `data-bl-slide` | rail | the pick controls, as before; a keyboard focus on any of them (and on a tab or a go-to link) survives a redraw |
| `.bl-slide > .bl-track > input[type=range][data-bl-slide=<option id>]`, `.bl-stops(.bl-rows) > button[data-bl-opt][data-v]`, `output.bl-slide-v` | an option row | a slider (`option.slide`): the range, its ticks (`--n` stops, `--k` rows; each tick `--i`, `--row`, `.bl-minor` between every fifth past 21 stops), the value at the end |
| `.bl-part-go[data-bl-jump=<part id>]`, `[data-bl-jump="el:<element id>"]` | rail, Focus only | a go-to link (`role=button`, `tabindex=0`): a Look part's name, or an Elements band's icon (`.bl-band-go`) |
| `.bl-jump` | on the stage | the ring on the box just gone to, for 1.9 s |
| `#bl-back` | child of `body` | the Go back pill (`role=status`); it exists only while there is something to go back to. Inside: `button.bl-back-go[data-bl-back]`, `span.bl-back-what`, `button.bl-back-x[data-bl-back-x]` |
| `button.bl-head-copy[data-bl-act=copy]` | head bar | the icon-only Copy; `.bl-done` while its tick shows |
| `button.bl-head-undo[data-bl-act=undo]` | head bar | Undo; `disabled` while nothing is kept; the count is in the `data-tip-b` hover text |
| `button.bl-latest-go[data-bl-latest]`, `.bl-latest-n` | head bar | the block's latest round's chip and its count (the marks this layout and screen draw); absent when the block tags nothing, `disabled` with none drawn here. A click steps through them |
| `.bl-latest`, `.bl-latest-v`, `.bl-has-latest`, `.bl-latest-flash` | rail and panel | a row the block's latest round added (option row, `.bl-part`, `.bl-field`), a value, look or layout it added, a tab, `.bl-lg` section or card holding one, and the mark the chip just stepped to (1.6 s) |

## Icons

`LAB.svg(name, size)` looks in this order: icons the block registered with `LAB.icons({ name: "<svg inner>" })` (or `{ vb: "0 0 20 20", d: "<inner>" }` for a non-24 box), the capture's own icons (harvested at capture time), then the kit's set of 178 lucide icons. Some lucide renames resolve (`home`, `edit`, `filter`, `alert-triangle`, `more-horizontal`). `check` fails on a missing icon (`LAB.missingIcons()`). `node <skill>/tools/icons.mjs [filter] [<lab-dir>]` prints the names (the kit's, and with a lab dir the capture's too). Add kit icons with `build-icons.mjs` (see `config.md`); a missing icon fails `check` with `missing icon: <name> (block <id>). Add it with LAB.icons({ "<name>": "<svg inner markup>" }) in <id>.js, or into the kit with …`.

## What `rule.mjs` reads

Only these flags decide the port checklist: field `today` (default `show`, `hide` for `isNew`), a variant with `today: true` (or id `today`), a look with `today: true` (or id `today`), and `isNew`. Set them to what the app does now: the demo's three blocks flag the variant that is the app (`rows`, `panel`, `classic`) and, per part, the look the app draws, so its checklist says `restructure: …` and `build look … (the app draws … today)` instead of "compare by hand". With none, the checklist says "compare by hand" instead of guessing.

## Worked example: the demo's `list.js`

The Tidy task list: heading and count, one row per task, the "N more" button. It has 6 states, 12 fields, 3 parts, 3 variants, 1 option and 4 order entries, in 298 lines.

1. **States.** Four captured (`typical empty busy error`) and two derived from `typical`: `long-title` rewrites the first row's title and removes its tags; `unplanned` removes the date and owner of rows 2 and 3. No capture is needed for the derived two.
2. **Extract.** `rowOf` (above) per `task-row`; the block-level data holds `state` (`list`, `busy`, `empty` or `error`, decided from the skeleton rows, the empty node and the visible banner), the title and count words, `rows`, `moreN` from `LAB.num` and the app's `moreWord`.
3. **Fields.** Twelve in four groups (Header, Row, Footer, Summary). `overdue` and `progress` are `isNew`: counted from the captured rows, drawn by the lab, flagged "Needs code".
4. **Cells.** `prioNode`, `dueNode`, `tagsNode` take the look from `ctx.c(partId)` and branch on it; `cPrio = function (r, ctx) { return ctx.fi("priority", prioNode(r, ctx.c("priority"), ctx)); }` gates each one per row, so a folded priority becomes the row's tooltip and the drawer reads "On hover: Priority".
5. **Parts.** `priority`, `due`, `tags`, three looks each, each `draw` is `sampled(cell)`: the cell on three sample rows. `minD` is 2, 2 and 3, the density at which each part has words to compare.
6. **Frame.** All three variants share `frame(d, ctx, rowsFn)`, which returns `h("div.ls", ctx.arrange([["header", …], ["summary", …], ["rows", …], ["footer", …]], { look: "line" }))`. List-level fields use `ctx.f` (a fold lands in the footer's `ctx.more()`); per-row fields use `ctx.fi`. The footer shows fewer rows at lean densities and adds the hidden ones to the app's own "N more".
7. **Variants.** `rows` is the app today (`today: true`, `parts: { priority: "flag", due: "date", tags: "pills" }`, one line per task; the looks `flag`, `date` and `pills` carry `today: true` too); `two-line` is ★ with `prio: { assignee: 2 }`; `grouped` puts High, Medium and Low headings above the rows when the Priority field shows and falls back to a flat list when it does not.
8. **Option and order.** `separators` (Lines, Zebra, None) and an `order` of header, summary, rows, footer with `orderRec: "header/summary/rows,footer"`.

With two layouts (compact at density 1, comfortable at density 3) the opening lines are:

```
block:list mode=compact variant=two-line density=1 icons=line skin=today priority.style=chip due.style=text tags.style=text | auto: list-title=show count=fold new-task=show check=show title=show priority=fold due=fold tags=hide assignee=fold overflow=show overdue=fold progress=hide
block:list mode=comfortable variant=two-line density=3 icons=line skin=today priority.style=chip due.style=text tags.style=text | auto: list-title=show count=show new-task=show check=show title=show priority=show due=show tags=show assignee=show overflow=show overdue=show progress=show
```

To port this pattern to another app: replace the states and the extract, rewrite the field list from what the owner sees in the region, give each repeating cell a `ctx.fi`, keep the shared frame, and keep one variant that draws the app as it is. Then run `check --block <id>`.

## A new block, in order

1. `node <skill>/tools/scaffold.mjs <lab-dir> --new-block <id> "<Title>"` (adds the config entry and a skeleton block file).
2. Replace `states` and `extract`; keep `today` unless the root is not the first element.
3. Write fields, then parts, then variants (the `today: true` one first). If the block has a `<id>.css`, run `scaffold --update` once it exists.
4. `~/.local/bin/heavy node <skill>/tools/check.mjs <lab-dir> --block <id> --shots`; read the screenshots; fix every named failure.
5. Show the owner (GATE 2 for the first block).
