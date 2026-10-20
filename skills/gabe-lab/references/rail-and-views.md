# The rail and the views

What the owner sees on a block page: `<lab-dir>/<id>.html`. Three parts: the **top bar**, the **settings rail** on the left, and the **stage** on the right. Every pick redraws the whole page and is saved as lines in this browser; the URL hash keeps the view. Examples are from the demo app, Tidy.

## The top bar

From left to right: the brand (`brand` in `lab.config.js`), a link per block (the current one marked), **All lines**, **Screen** (only when the config has `screen`), any extra `pages`, then on a block page the view switch (**Matrix**, **Focus**, and **Components** only when the block has parts), the **Today beside** tickbox (Focus only), the **Mark fields** tickbox, and the capture stamp (`captured 2026-10-19 · a1b2c3d`, with `*` when the working tree was dirty; "no capture" without one). On a narrow screen the bar scrolls sideways inside itself.

**Mark fields** draws a pink outline round every field and element in the stage, so the owner sees which box a rail row means. Hovering a rail control outlines the boxes it changes on the stage in the same way (see "What lights up").

## The rail, card by card

Top to bottom. A control drawn as a glyph or one word carries its story in a hover card (a short rest on it, or keyboard focus). Cards fold to their header; the fold is remembered across the block pages in this browser. At 900px and under the rail becomes a drawer above the stage with a **Settings** button.

| Section | Contents | Changes the line? |
|---|---|---|
| Head | the block's icon and name, an info button (the block's `what`), **Copy** | no |
| Preview | one glyph per captured state, grouped by the state's `group`; the previewed state's name at the right. Hover tells whether a state was built from another | no |
| Options | each block option that names no element (`on`), is not in a card of its own and applies to the picked variant (`only`, `when`): a title over glyphs when every value has a glyph, else the values in words; an option with an `icon` is one row, the icon in place of its title. A `•` marks the default | yes (when not the default and not `noLine`) |
| Layout | one glyph per layout, plus a row "Compact uses Two lines at 1 …" for each other layout | yes (`mode=`; selecting a layout changes which one is being set) |
| Shape | a button per variant (its glyph or sketch; ★ marks the recommended one, or the ruled one once there is a ruling) and the density dial 1 to N, each with a hover story: "Fields of priority 1–2 show, 3 folds behind + more, the rest hide. Here: 7 show · 2 fold · 3 hide." | yes |
| Elements | the options that name what they change (`on`), one band per element: the element's icon (its name and story on hover) beside the rows that change it, each row an icon and a line of glyphs. Bands sit under their element's `group`; a band shows while one of its options applies. Present only for a block whose options declare `on` | yes (each option as in Options) |
| Order | the variant's parts as chips in regions; drag them, or use the arrow keys; **Recommended groups**, **Suggested groups**, **One list**. Present only for a block with `order` | yes (`order=`) |
| Look | the icon set and the skin (each row drawn only when the lab has two or more of them), then a row per part with one glyph per look (★ recommended or ruled, `•` this variant's own); **Every look side by side** opens Components. A lab with one icon set, one skin and no parts has no Look card | yes (`icons=`, `skin=`, `<part>.style=`) |
| Fields | a band per group with a count of how many fields show, fold and hide. A row per field: its label, a one-letter mark of its current state, and four buttons: **A**uto, **S**how, **F**old, **H**ide. A `new` tag marks fields the app lacks. A last band "Folded fields" holds the "+ more" row (Auto or Hide only) | yes (`\| pinned:`) |
| Your lines | the complete line per layout (the one being set is lit), the ruling note, **Copy**, **Recommended** (**Ruled** once a ruling exists), **Clear pins**, a paste box and **Load** | is the line |

Details that matter:

- **Layout and the other layouts.** The Layout card is hidden in a single-layout lab. A layout keeps its own variant, density and pins; icons, looks, options, skin and order are shared by all of them.
- **Density.** 1 shows the fewest fields. The labels are the `densities` names from the config. A field shows at density ≥ its priority, folds at priority = density + 1 and hides past that.
- **Fields states.** The one-letter mark is S, F or H. The Auto button's hover says what the density gives ("Follow the density: fold here."). A pin overrides auto. A field that the picked variant does not draw (`only`) is not listed.
- **The "+ more" row.** Where folded fields go: a "+N more" row at the foot of the block. Hiding it leaves folded fields drawn nowhere on the block (they stay listed in the Fields card), so Fold then works as Hide. Show and Fold are disabled for it.
- **Preview** changes nothing in the line. A state the capture cannot supply is not listed.
- **Recommended / Ruled.** Sets every layout back to the ruling's lines, else the block's `start` lines, else the recommended variant at each layout's own density, with icons, options, looks and order. It does not clear the skin or layout picks of the lab. **Clear pins** unpins every field in the layout being set.
- **Load.** The pasted lines for this block apply here, each setting its own layout. Lines for other blocks are saved to their pages. With none for this block the first named block's page opens in the layout its last line names.
- **Copy.** Puts every layout's line on the clipboard, with a "Copied" confirmation that is also read to screen readers.

### What lights up (the dependency light)

The light runs both ways.

**From the stage to the rail.** Hovering a look in Components lights the rail controls that change it: the part's row and look, the fields it reads, other parts' looks it draws, the options, the density, variant, icon set, and, fainter, the skin and the previewed state. In the Matrix and in Focus, hovering a marked box (a field or an element) lights its field row, every option that names it in `on` (strongest) and its band in the Elements card; the boxes around it light their options fainter. A ghost box laid over a shadow root counts as the box under the pointer when it is the smallest there, even inside a real marked box. In Focus it also lights the parts that draw the field, in their look. A card header says how many of its controls are lit (`3 lit · 1 in other shapes`). A control that is out of the rail's view is scrolled to after the pointer rests (Focus). Escape clears the light.

**From the rail to the stage.** Hovering or focusing a rail control outlines on the stage the boxes it changes: an option its `on` boxes, a field row, a part's looks or an element's band its own box. A pick flashes those boxes once the stage is drawn again (about 1.2 s; a steady ring under reduced motion); the hover ring yields to the flash, so a pick made with the pointer on its control still shows it. Controls that change every box (the variant, the density, the skin) outline and flash nothing.

The light is recorded where the kit can see the reads and declared where it cannot. For a block drawn through `ctx`, the kit records what each drawing read (fields, looks, options, icons, density, variant), and it also tests the CSS by trying the part with each other density, variant and icon-set class on a hidden copy. A part whose look changes with the density because of a stylesheet therefore lights the density dial though its code never asked. A block whose drawing comes from foreign code, or whose parts all read every option, declares it instead: `option.on` names the boxes an option changes, and `part.reads` the fields a part draws. An option that declares `on` is lit by the declaration only. A box drawn inside a shadow root is found through the ghost boxes `LAB.ghosts` lays over it (block-contract.md, "Marking an element").

## The three views

Pick them in the top bar. `Escape` in Focus returns to the Matrix.

### Matrix

Every variant at every density, drawn from the previewed state in the chosen icon set. A caption says `3 variants × 3 densities, drawn from A normal inbox in the line icons.`

- Today sits above the grid, captioned "the app as it ships, not your picks".
- A row per variant, with its name (★ for recommended or ruled) and its summary. A cell per density.
- The lit cell is the layout being set. Another layout's pick carries a tag with that layout's name; the tags sit in a band above the piece (beside the cell's caption), never over it.
- A piece taller than its cell is cut, and the cell says so with a mark ("cut — open in Focus"); a piece that fits has no mark.
- A cell that draws nothing says why in one line: `Not in this capture: <state key>` (the capture lacks that state), `<Block> drew nothing for <state>.` with a hint to check the selector attribute (`extract` returned null), or `Extract failed: <message>`.
- A wide variant (over 640 px at any density) takes two columns; `mxCols` on the block limits the columns. A density header row shows only when every variant fits in the row.
- Click a cell (or press Enter or Space on it) and the page jumps to Focus on that variant and density, and the pick becomes the one being set. Cells are inert drawings: their own buttons are not tab stops.

### Focus

One variant at one density, large.

- **Today beside** (default on): the app as it ships, then the live variant: `Two lines ★ · 3 Balanced · shows 9 · folds 2 · hides 1`.
- Under it: the variant's `about`, then **Components** (each part and the look it uses, with "(folded at 3: in + more)" or "(hidden at 3)" when its field is out), a note when the variant has tabs ("One tab at a time"), and **Needs code**: the `isNew` fields currently showing.
- A block with a `gallery` also draws "Every <word>": the same variant and density once for each instance.
- Hover a field in the live piece and the rail lights its row and the parts that draw it.

### Components

Present when the block has parts. Each part is a row; each look of it is a cell, drawn inside the picked variant's frame at the current density and icon set.

- Click a cell and that look is picked. The Matrix, Focus and the line follow.
- ★ is the recommended look (the ruled one once there is a ruling); "default here" marks the variant's own look.
- A part the previewed state lacks is drawn from the first state that has it, and the label says "Drawn from …". A part whose fields fold at this density is drawn at the density it needs (`minD` or the first density where it has words), and the label says so.
- A part the picked variant draws itself (`only`) says "<Variant> draws its own; these looks apply to …".

## Today: how the app is shown untouched

Today draws the captured markup in the app's own CSS inside a **shadow root** (an island), so the app's element-level rules (`button { … }`, `h2 { … }`) cannot touch the lab and the lab's cannot touch the app.

- The island holds `<link href="capture/snapshot.css">` and two wrappers, `.lab-app-root` (the page's `<html>`) and `.lab-app-body` (its `<body>`). The captured class, inline style and other attributes of `<html>` and `<body>` (`lang`, `data-theme`, …) are written onto the wrappers. The capture rewrote the CSS selectors `:root`, `html` and `body` to those wrappers.
- The root draws in the app's colour scheme and language, never the lab's: `color-scheme` is `normal` unless the app's own CSS sets one (the kit's rule sits in `:where()`, so any rule of the app's wins), and a page captured with no `lang` gets `lang=""`. Without both, a native control or a scroll bar in Today drew in the lab's dark scheme and the text took the lab's language. The document mode cannot follow the app: a shadow root takes the lab page's standards mode, so an app in quirks mode (no doctype) is drawn in standards mode, and the tools say so in a note (`capture.md`, "What the capture cannot hold").
- The element is wrapped in shallow clones of its ancestors up to (not including) `body` (tag, class, style, id and `data-*` only), so descendant selectors like `.inbox .row` still match. The clones keep their colours and background but lose their padding, margin, border, size and shadow, so a block deep in the page (a table inside a padded `main`) is not drawn with the page's dead space around it. A block's `today` may return `{el, chain: false}` to skip the clones.
- An overlay or popover (a menu captured on its own) is drawn in flow at its natural size: its `position`, offsets and transform are neutralised, so Today shows it rather than an empty frame.
- `@media` rules were frozen at the capture's viewport and `rem` values converted to px, so the page's width and root font size do not move Today.
- Asset links (`assets/…`) are rewritten to the configured base. A web font that cannot load offline falls back and does not fail the page.
- Today's width is the block's `todayWidth` (else `width`); it is zoomed to fit the cell, never reflowed.

Variants drawn by `ctx.captured(el)` use the same island. Before it is drawn, the captured markup is cleaned of anything that can run (`LAB.sanitize`).

## All lines and Screen

Neither page has a rail.

**All lines** (`index.html`): every block drawn in the lab's current layout and skin from this browser's saved picks, with its line under the card, and one **Copy every line** button for the lot. A block the owner has not touched says `# recommended, untouched` (or `# ruled, untouched`). Layout and skin switches on the page apply to all blocks. Each card's title links to its page with the hash of that view. A block that throws shows "could not be drawn" and the others are unaffected.

**Screen** (`screen.html`, present when `lab.config.js` has `screen`): a CSS grid at `width` px; `areas` and `place` map grid areas to blocks. **Your picks** draws every block from its saved lines; **Today** shows the captured screen as it ships (with a State switch when the capture has several). Click an area to open that block's page. See `config.md` for the keys.

Both pages run each block's `LAB.after` hooks after every redraw, as a block page does, so a block that puts live nodes back into its islands draws them here too (`block-contract.md`, "After a redraw").

## Themes and skins

The lab's chrome has a dark and a light set (`theme: "dark" | "light" | "auto"`); `auto` follows the system. The chrome's six card accents (layout, shape, look, fields, lines, order) are chosen so card titles keep at least 4.5:1 contrast in both themes (`check` measures it). A **skin** is the format a block page draws in: `today` is the app as it ships; `apple` ships in the kit. A skin never changes data or fields. It is a stylesheet scoped to `.bv-skin-<id>` (see `config.md`).

## Accessibility rules for the lab and for blocks

- **Text is 10px or more**, in the chrome and in anything a block draws. Pixel units are used throughout so the app's root size does not scale the lab.
- **State is never colour alone.** Show, fold and hide carry the letters S, F, H; ★ and `•` mark recommended and default; tones in a block (a priority, a status) carry a shape or a word as well as a colour.
- **Every control is a real button** (or a role=button with a tab stop and Enter/Space), with an `aria-label` and `aria-pressed` for the ones that act as a choice; the hover card is attached by `aria-describedby`, and a keyboard focus shows it at once.
- **Motion respects the reader's setting.** Under `prefers-reduced-motion: reduce` no transition or animation runs. `prefers-contrast: more` strengthens lines and dim text.
- **Touch targets** grow to 36 px on a coarse pointer.
- **No sideways scroll at 390 px** on any page (`check` tests it). The page scrolls as a whole; the top bar scrolls inside itself.
- **A live region** announces "Copied" and load results.
- **Order without a mouse.** Focus a chip; Up and Down move it; Down past the last part starts a region of its own.
