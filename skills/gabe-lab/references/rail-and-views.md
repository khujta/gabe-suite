# The rail and the views

What the owner sees on a block page: `<lab-dir>/<id>.html`. Four parts, each with its own job: the **top bar** (which page, which view, Today beside, and in its corner the layout being set), the **settings rail** on the left, in tabs (everything that reaches the lines), the **stage** in the middle, and the **Use case panel** on the right (what the stage shows: none of it is in the lines). Every pick redraws the whole page and is saved as lines in this browser; the URL hash keeps the view. Switching a rail tab is the one change that is not a redraw. Examples are from the demo app, Tidy.

## The top bar

From left to right: the brand (`brand` in `lab.config.js`), the nav (a link per block with the current one marked, **All lines**, **Screen** only when the config has `screen`, any extra `pages`), then on a block page the view switch (**Matrix**, **Focus**, and **Components** only when the block has parts), the **Today beside** tickbox (Focus only), and last, in the bar's right corner, the **Layout** picker. On All lines and Screen the capture stamp (`captured 2026-10-19 · a1b2c3d`, with `*` when the working tree was dirty; "no capture" without one) takes the corner; on a block page it is the Use case panel's. On a narrow screen the bar scrolls sideways inside itself.

**Mark fields**, the first row of the Fields tab, draws a pink outline round every field and element in the stage, so the owner sees which box a rail row means. Hovering a rail control outlines the boxes it changes on the stage in the same way (see "What lights up").

**The nav gives way.** The nav shrinks and scrolls on its own (no scroll bar) so the bar's right end always shows. The page the owner is on is scrolled into view after each draw of the bar; an edge with more links behind it fades; a vertical wheel over the nav scrolls it sideways when it overflows. On All lines and Screen the stamp is the other part that shrinks (it ends in an ellipsis). Draw the bar with `LAB.drawTop(activeId)`, never by assigning `#bl-top` innerHTML: `LAB.page`, All lines and Screen already do.

### The Layout picker

The layout being set, as the last item of the bar after a thin divider: a dim **Layout** label (its hover card says what a layout is), one button per layout (its glyph and its name; the hover card gives the layout's `about` and says the block keeps its own variant, density and pins for it), then one chip for each other layout, with two glyphs (the variant that layout uses, and its density) and a hover card "Compact uses Two lines at density 1 · Lean, 2 pinned. Switch to change it." The picked layout is saved as `mode=` in the line and at `<storage>::mode`, as before.

- Block pages only: All lines and Screen have their own layout switch on the page.
- Not drawn when the lab has one layout (`modes` with one entry), and then it takes no room.
- At 900px and under the picker leaves the bar. The drawer then shows a **Layout** card above the tabs (three glyphs per chip: the layout, the variant, the density), so exactly one picker is visible at any width. Both exist in the page; a script must pick the visible one.

## The rail, tab by tab

Top to bottom: the **head bar**, the **tab bar**, the **open pane**, and the **Your lines** card. A control drawn as a glyph or one word carries its story in a hover card (a short rest on it, or keyboard focus). At 900px and under the rail becomes a drawer above the stage with a **Settings** button. Wherever a value can be told by a picture, it is: every option value, look, variant and state should carry a glyph (`glyph`, `sketch` or `"@lucide-name"`; `LAB_GLYPHS.place` has top, bottom, left, right, centre and off for a placement) and the words stay in the hover card. The words are the fallback, not the design.

| Where | Contents | Changes the line? |
|---|---|---|
| Head bar | the block's icon and name, an info button (the block's `what`), **Copy** (an icon only; a tick stands in for it a moment once copied), **Undo** (see "Undo"); pinned at the top of the rail on a wide screen | no |
| Tab **Shape** | a button per variant (its glyph or sketch; ★ marks the recommended one, or the ruled one once there is a ruling) and the density dial 1 to N, each with a hover story: "Fields of priority 1–2 show, 3 folds behind + more, the rest hide. Here: 7 show · 2 fold · 3 hide."; then **The block**, the block's options with `tab: "shape"` (below). Pane head: the variant and the density | yes |
| Tab **Elements** | the options that name what they change (`on`), one band per element: the element's icon (its name and story on hover) beside the rows that change it, each row an icon and a line of glyphs. Bands sit under their element's `group`; a band shows while one of its options applies. Pane head: how many elements. Present only for a block whose options declare `on` | yes (each option as in The block, below) |
| Tab **Order** | the variant's parts as chips in regions; drag them, or use the arrow keys; **Recommended groups**, **Suggested groups**, **One list**; an option with `card: "order"` sits here. A variant that lays itself out keeps its own order, and the pane says so ("its own"). Present only for a block with `order` | yes (`order=`) |
| Tab **Look** | **The block** first, the block's other options (below); the icon set and the skin (each row drawn only when the lab has two or more of them), then a row per part with one glyph per look (★ recommended or ruled, `•` this variant's own), and under its looks the part's own options (`option.part`); **Every look side by side** opens Components. With `lookGroups` the parts sit in sections (below). Absent for a lab with one icon set, one skin and no parts | yes (`icons=`, `skin=`, `<part>.style=`, a part's options) |
| Tab **Fields** | **Mark fields** first, then a band per group with a count of how many fields show, fold and hide (in the pane head). A row per field: its label, four buttons (**A**uto, **S**how, **F**old, **H**ide), then the field's **size** and **face** (0.8.0). A row whose field is not drawn in full here is dimmed whole (hover or focus brings it back). A `new` tag marks fields the app lacks. A last band "Folded fields" holds the "+ more" row (Auto or Hide only) | yes (`\| pinned:`) |
| Your lines | the complete line per layout (the one being set is lit), the ruling note, **Copy**, **Recommended** (**Ruled** once a ruling exists), **Clear pins**, a paste box and **Load** | is the line |

**The block** is a band in the Shape tab and one in the Look tab, under the block's icon: the block's own options in the lines, those that name no element (no `on`, the Elements tab's), sit in no card (`card`) and belong to no part (`part`, under its looks). `tab: "shape"` puts one in Shape (where the actions sit, say); the rest are Look's. Each is a title over glyphs when every value has a glyph, else the values in words; an option with an `icon` is one row, the icon in place of its title. A `•` marks the default. The band wraps: an option in glyphs is as wide as its glyphs, so two short ones share a line; an option in words takes a whole line. An option that only picks what the stage shows (`noLine`) is not here: it is the Use case panel's.

**A slider.** An option whose values are steps along one scale (`slide`, `block-contract.md`) is a range across its row with the value at the end, its buttons kept under it as ticks: drag the thumb and the stage shows each step as it passes (when the block gives `live`), let go and it is picked; a click on a tick picks that stop; the arrow keys step one stop at a time and keep the keyboard on the slider. A fine scale draws a tick every fifth stop (the others under the pointer, or picked) and spreads its ticks over two or three thin rows, so each one is wide enough to hit.

**Drawn on another screen (Go to).** For a block with `screens`, an option the screen on show does not draw but another does stays in its band, on a line of its own, its values dimmed (full strength under the pointer or the keyboard), and **Go to <screen>** beside its name. Go to, or a value picked on that row, puts that screen on the stage and lights the row a moment, the keyboard on its value. An option no screen draws, or one waiting on another option's value (`when`), is not listed.

### The tabs

- **Which tabs.** Shape, Elements, Order, Look, Fields, in that order, each in its own colour. A tab exists only when its pane does (a pane that has nothing to hold is not drawn): Elements needs an option with `on`, Order a block with `order` (and the picked variant inside `orderOnly`), Look an icon-set or skin choice or a part. With one pane the rail has no tab bar, only that pane. There is no setting that turns tabs off.
- **One pane open.** Every pane is in the page; the closed ones are hidden. A click on a tab is a class flip, not a redraw: the stage, the focus and a half-pasted Load box stay. If the rail was scrolled past the tab bar, the new pane opens just under the bar.
- **Remembered.** The open tab is the owner's own: it is saved in this browser at `<storage>::railTab`, once for every block and every variant, and a reload brings it back. A page that has no such tab (a block with no Order pane) opens its first tab and leaves the saved one alone, so the next block that has it opens there. It is never in the URL hash or in a line. A redraw keeps the open tab.
- **Counts.** Each tab says how many of its controls are lit from the stage (a small number at its corner, shown only while something is lit), closed tabs included. See "What lights up".
- **Keyboard.** The tab bar is one Tab stop (the open tab is it; the others are skipped). Left and Right move to the next tab and open it, with no wrap; Home and End go to the first and last. Focus follows.
- **Narrow rails.** When the tabs do not fit they show only their icons: five tabs at a rail 420px wide or less, four at 275px or less. Every tab keeps its name for screen readers and a hover card (its name and one line on what is inside). A browser without container queries shows ellipsized labels instead.
- **Pinned.** At 901px and over the head bar and then the tab bar stay at the top while the pane scrolls. In the narrow drawer nothing is pinned; the drawer scrolls as a whole.
- **Words.** The tab names, their hover lines and the other words of the rail are `LAB.str` keys a project can re-word (`config.md`, `strings`). A tab of a project's own with pane id `foo` is labelled by `tabFoo` and `tabFooTip`.

Details that matter:

- **Layout and the other layouts.** The picker is in the top bar (above); a single-layout lab has none. A layout keeps its own variant, density and pins; icons, looks, options, skin and order are shared by all of them.
- **Density.** 1 shows the fewest fields. The labels are the `densities` names from the config. A field shows at density ≥ its priority, folds at priority = density + 1 and hides past that.
- **Fields states.** A row whose field folds or hides is dimmed whole; the lit button names its pin, and the Auto button's hover says what the density gives ("Follow the density: fold here."). A pin overrides auto. A field that the picked variant does not draw (`only`) is not listed. (Before 0.8.0 a one-letter mark, S, F or H, sat beside the label.)
- **A section's batch** (0.8.1 for lists, every section 0.8.3). Each row carries a tick before its name, none ticked at first. The section's band says how many are ticked (`0 selected`, dashed while none is), carries an × after the count while any is (0.8.4: it unticks them all; what was set stays) and opens the batch editor under it, the same Face, Unit and Size a row's editor holds; it sets every ticked row with one redraw (the slider shows the size on each while it moves). It opens on the biggest size set among the ticked and the face of the first ticked; a dotted edge says the ticked differ now. A unit picked there converts every ticked row set. A tick only selects: nothing on the stage moves when a row is ticked or unticked, and a row ticked later takes the batch's values only when the batch is set again. The rows keep their own buttons. Ticks last the visit and never reach a line.
- **A list's columns** (0.8.2; rows of their own 0.8.3). A field of a list with `cols` draws a row per column, flat (a stat's label row, then its value row), the column named by a one-letter tag after the name (0.8.4; more letters only when two columns start alike; the name in the hover card), each with its tick and its own size and face; Auto, Show, Fold and Hide sit on the first. The label rows and the value rows are ticked, and batched, apart.
- **A field's size and face** (0.8.0). Two buttons end each row: the size (a number and its unit) and the face ("Aa" in that face). On Auto they are dashed and dimmed and show what the stage draws now, read from the field's box in the cell of the picked layout and density. Either opens the field's editor under its row, one at a time: **Face** (Auto, then each of the lab's fonts as "Aa" in its face, the name in the hover card), **Unit** (rem, em, vw, px, pt, in; a size set is converted to the same length in the new unit), **Size** (a slider over the unit's range, the value at its end, Auto beside it). The slider shows the size on the stage while it moves and sets it on release. What is set goes to the line under `| type:` (`lines.md`) and draws on every variant except the Today frame. **rem is the default** because it follows the reader's text size and is the same at every width; `vw` grows with the window; `px`, `pt` and `in` are fixed, for a design that is meant for one screen. An option that declares `type` (`block-contract.md`) and the size set here stay in step: picking a value of the option gives the field back to it, a size that equals a value picks it, and a size that equals none dims the option and marks it **Fields**. Recommended clears every type; Clear pins does not.
- **The "+ more" row.** Where folded fields go: a "+N more" row at the foot of the block. Hiding it leaves folded fields drawn nowhere on the block (they stay listed in the Fields tab), so Fold then works as Hide. Show and Fold are disabled for it.
- **A hidden part ("hidden · show").** A Look row for a part the picked variant draws, whose field this layout hides (by the density or by a pin), changes nothing on the stage, so its looks are dimmed and a small pill sits beside its name: an eye-off glyph and "hidden · show". Hover says "Hidden in this layout" and why (pinned to hide, or past the density). Click it and the field is pinned to show, exactly as the S button of the Fields tab does; the Look tab stays open. A part whose field is the "+ more" row has no pill (that row only takes Auto or Hide).
- **Names that go somewhere.** In Focus a part's name in the Look tab and an Elements band's icon are links to their box on the stage (a small locate glyph after the name): "Go to it" below.
- **Preview** (in the Use case panel) changes nothing in the line. A state the capture cannot supply is not listed.
- **Screens.** For a block the app shows in more than one place (`screens`), the Use case panel's Screen row picks which the stage draws, and like Preview it changes nothing in the line (it is in the URL hash as `sc=`). A screen with a variant of its own draws it whatever the layout: Shape keeps listing the layouts, with a note that this screen draws its own, and the layout picked is the one the other screens draw. The Look tab and Components list the parts the screen on show draws, Fields the fields it lists, the bands the options it draws and, dimmed with a Go to, those another screen draws; what a block leaves out on a screen (`unlisted`) is still in the line.
- **The Look tab in sections.** A block with `lookGroups` lists its parts in sections, every section whatever the screen on show, each read on its own screen. The section on show says "on show"; another has **Show**, which puts its screen on the stage. A part two sections show has its looks in one, and the other names it ("Drawn here too, set under Talk:") as a button that scrolls its row into view and lights it a moment. A sub-section is indented under its parent and read on its parent's screen unless it names its own.
- **Recommended / Ruled.** Sets every layout back to the ruling's lines, else the block's `start` lines, else the recommended variant at each layout's own density, with icons, options, looks and order. It does not clear the skin or layout picks of the lab. **Clear pins** unpins every field in the layout being set.
- **Load.** The pasted lines for this block apply here, each setting its own layout. Lines for other blocks are saved to their pages. With none for this block the first named block's page opens in the layout its last line names.
- **Copy.** Puts every layout's line on the clipboard, with a "Copied" confirmation that is also read to screen readers. The head bar's Copy is only an icon (name "Copy lines" for screen readers and the hover card); the tick that shows for 1.2 s is its confirmation. The Copy in Your lines keeps its word.
- **Folding.** The Layout card (drawer) and Your lines still fold to their header, and the fold is remembered across block pages in this browser (`<storage>::railFolds`). The panes do not fold; the tabs choose.

### What lights up (the dependency light)

The light runs both ways.

**From the stage to the rail.** Hovering a look in Components lights the rail controls that change it: the part's row and look, the fields it reads, other parts' looks it draws, the options, the density, variant, icon set, and, fainter, the skin and the previewed state. In the Matrix and in Focus, hovering a marked box (a field or an element) lights its field row, every option that names it in `on` (strongest) and its band in the Elements tab; the boxes around it light their options fainter. A ghost box laid over a shadow root counts as the box under the pointer when it is the smallest there, even inside a real marked box. In Focus it also lights the parts that draw the field, in their look.

The lit controls can sit in a tab that is closed, so **the tabs carry the count**: each tab that holds lit controls shows a small number at its corner, the open one and the closed ones alike. The Fields pane head adds "· N in other shapes" for fields a hovered part reads that the picked shape leaves out of the rail. **A hover never opens a tab, and never moves the rail** while the pointer crosses the stage. After the pointer rests (about 450 ms) a lit control in the OPEN tab that is out of view is scrolled to (a control under the pinned tab bar counts as out of view); a lit control in another tab is not, because the number says where it is. Click that tab and the lit control is brought to the centre of the rail. The Layout card and Your lines, which are not panes, still say `3 lit` on their header. In Components and in Focus the light stays while the pointer crosses the stage's gaps, so it can reach the rail and its tab counts; another box takes it, and Escape clears it.

**From the rail to the stage.** Hovering or focusing a rail control outlines on the stage the boxes it changes: an option its `on` boxes, a field row, a part's looks or an element's band its own box. A pick flashes those boxes once the stage is drawn again (about 1.2 s; a steady ring under reduced motion); the hover ring yields to the flash, so a pick made with the pointer on its control still shows it. Controls that change every box (the variant, the density, the skin) outline and flash nothing.

The light is recorded where the kit can see the reads and declared where it cannot. For a block drawn through `ctx`, the kit records what each drawing read (fields, looks, options, icons, density, variant), and it also tests the CSS by trying the part with each other density, variant and icon-set class on a hidden copy. A part whose look changes with the density because of a stylesheet therefore lights the density dial though its code never asked. A block whose drawing comes from foreign code, or whose parts all read every option, declares it instead: `option.on` names the boxes an option changes, and `part.reads` the fields a part draws. An option that declares `on` is lit by the declaration only. A box drawn inside a shadow root is found through the ghost boxes `LAB.ghosts` lays over it (block-contract.md, "Marking an element").

### Go to it (Focus)

The owner's words (2026-10-20): when we select something that is not available or not on the screen, in Focus, we go to that section.

In **Focus** the rail's names for things the stage draws are links. Clicking one scrolls the stage to that box and rings it (an outline, 1.9 s, one ring at a time) so the owner sees which box the control means.

- **What is a link.** A Look part's name (a `span` with a locate glyph after it: Enter or Space works too); an Elements band's icon (its target is the band's boxes, the same ones its hover lights); a look picked in the rail (the stage is drawn again, then the part is gone to); and the "hidden · show" pill (it shows the field, then goes to the part). The hover card of a link adds "Click to go to it on the stage", and, when the part is not drawn now, "drawn there first, and Go back undoes that".
- **Focus only.** Matrix and Components draw no links, and a jump outside Focus does nothing. The lab never switches the view by itself: the owner is where they chose to be.
- **Draw first.** A part with no box on the stage is made to have one, never refused silently: (1) when the picked variant does not draw it (`only`), a variant that does is picked, the recommended one first ("Summary picked"); (2) when its field resolves to hide, or to fold while the "+ more" row is hidden, the field is pinned to show ("Priority shown"). The stage is drawn again and the box looked for again. If there is still none, the live block is rung and the pill says "<name> draws nothing in this preview" (the empty state draws no priority at all, for instance).
- **Which box.** A part's box is the first of: its own `field`, the fields only it reads, then the rest of the fields it reads (`reads`, else what its drawing read through `ctx`). The first field that has a box on the stage wins, and of its boxes one in view before one in a closed pane; a block drawn inside a shadow root is found through the ghost boxes (the same ones the hover light uses). A ghost is laid only over a box with a size, so a field a shadow root draws inside a closed pane, `<details>` or fold is found by its island instead: the island is opened to, and once its ghost boxes are laid the field's box is rung (an island that opens nothing has no box to show, so the pill says it draws nothing). A ghost laid again while it is rung (the island resized) keeps the ring, and one laid again between the redraw and the ring (an island settles a frame or two after a draw-first) is looked for again, so the ring lands on the new one. A part may set `spot` to ring more than its first box: `"pane"` rings the whole stage pane (`[data-bl-pane]`) holding it, `"tabbar"` rings the tab strip of the tab set (`[data-bl-tabs]`) holding it. With no pane or tabs around it the box itself is rung.
- **Opened to.** Walking up from the box to the stage, the lab opens what hides it and remembers each: a closed `<details>` (the "+N more" of a card, say), the stage tab that holds a hidden pane (a click on its button, so the tab stays picked through the next redraw), and a folded section (`LAB.toggleFold`, a kit fold box). If it opened anything it waits 380 ms for the opening to finish, then scrolls to the box when it is not in view (to its top when it is taller than 70% of the stage, else to its middle; smooth, or at once under reduced motion) and rings it.
- **Narrow screens.** At 900px and under the rail is a drawer above the stage: a jump closes it so the stage shows, and Go back opens it again where it was.

### Go back

Going to a thing can change things the owner did not ask for (a variant picked, a field shown, a fold opened). So a jump that changed something says what it did and offers the way back: a pill over the stage, centred beside the rail (full width, centred, on a narrow screen; hidden while the drawer is open), that never takes the keyboard's focus.

- **Shown** only when the jump scrolled the stage, opened something, drew something first or found nothing. A jump to a box already in view that changed nothing shows no pill.
- **Words.** "Next step · Summary picked — Go back undoes it", "Reply · Comment box shown — Go back undoes it", "Sections · back to where you were" (nothing changed but the scroll), "Priority draws nothing in this preview · …". Several changes are joined with commas and the tail says "undoes them". When the only change starts with the name gone to ("Done so far shown"), the name is not said twice.
- **One pill for a chain.** The first jump of a chain keeps where the owner was: the stage's and the window's scroll, the rail's scroll and open tab, the variant and the pins before they were changed (each with the layout it was changed in), and every fold, `<details>` and stage tab the chain opened. A later jump adds to it, so one **Go back** returns to where the owner started, however many jumps came between. It is kept the moment the jump changes something, not when its scroll lands, so jumps fired back to back (Enter held on a link) still make one chain.
- **Go back** puts all of that back (variant and pins first, in reverse; then the folds and tabs; then the rail's tab and scroll, and the stage's scroll) and the pill goes. A variant or pin is put back in the layout the jump changed it in, even when another layout is picked now, and only while it still holds what the jump set: a variant or pin the owner picked since is theirs, and stays. **Stay here** (the ✕) dismisses the pill and keeps everything. When the keyboard was on the pill, either button returns it to the link the chain started from.
- **It also goes away** when the view leaves Focus, on Undo, and when the owner loads lines.
- It is not stored and not in a line.

### Undo

The rail's head has an **Undo** button beside Copy. Every change to the view on this page is one step: a view, a preview state, an option, a variant or density, a look, a pin, a pasted Load, and the variant or pin a jump drew first. The lab keeps the state before each change, up to 80, for this visit only: it is never stored, never in a line or the hash, and reloading or opening another block starts empty.

- **Undo** takes the last one off the stack and draws it. The button is disabled while the stack is empty; its hover card says how many are kept ("… 3 kept this visit. Ctrl+Z does it too.") or, when empty, that nothing is kept yet. The layout (mode) and the skin, which are saved on their own, are set back to what they were too.
- **Ctrl or Cmd + Z** does the same, except while the owner is typing in a text box, a select or an editable region (the Load box keeps its own undo). With Shift or Alt it is left alone.
- **What it does not undo:** the open rail tab, a scroll, a fold or stage tab the owner opened by hand. Those are not part of the view. Undoing a jump's draw-first brings back the variant and pins; the Go back pill goes with it.
- Block pages only: All lines and Screen have no head bar.

### The latest round

What the last round of changes added to a block's choices is marked in its rail, so the owner finds it without reading the whole rail again. Each block marks its own latest round: the newest round its choices are tagged with (`since:` on an option, a part, a look, a field or a layout; `valuesSince:` for a value added to an older option, `block-contract.md`). A choice from an earlier round is not marked, so a round that adds to a block moves that block's marks to what it added, and leaves every other block's where they are: each page keeps a lime mark on what last changed there.

- **A row the round added** (an option, a part in the Look tab, a field) has a soft wash in the latest colour and a small **LATEST** pill after its name (an option drawn as an icon row, its name in the hover card, has the wash alone).
- **A value, a look or a layout added to an older row** has a dot in its top-left corner.
- **The tab, the Look section and the card holding a mark** carry a dot too (a tab's sits top-left; the top-right holds the lit count), so a closed tab still says it has one.
- **The head bar** has a round chip with a sparkle and a count: the marks this layout and screen draw. Its hover card names them, and names the ones another layout or screen draws. A click steps through them: each one opens its tab, comes into view and flashes. With nothing marked here it is disabled; on a block that tags nothing it is not drawn.
- A marked choice's hover card ends with the line "Added in this block's latest round (…)".
- **Only the rail.** The stage, Components, All lines and Screen never show a mark: the marks are about the choices, not about the block being tuned. Nothing about them is stored or goes into a line.
- The colour is lime in the dark chrome (`--bl-latest`, `#bef264`) and a deep olive in the light one, apart from every tab and field accent. The pink `new` pill on a field is a different thing: it says the app does not draw that field yet.

### The rail stays put

Every pick draws the rail again, then the block's `LAB.after` hooks run and may reshape it (rows gathered into one). The rail keeps its place across that:

- **The control used stays where it was on the screen.** A press, a key or a change on a rail control (an option, a slider, a layout value, a field pin, a look, an Order item, a head button, a go-to link) holds where that control sits, and its row's place too. Once the hooks have run, the rail is scrolled so the control is back there, or its row if the control was not drawn again. A hook that reshapes the rail a microtask late is caught up with once.
- **A redraw no rail control started** (a pick on the stage, a script's `LAB.set`, a reload) keeps the rail's scroll as it was, put back after the hooks too.
- **The owner's scroll wins.** A scroll of the rail between the press and the pick, a drag, or a press anywhere else lets the hold go. A tab, a card's fold or the scroll bar holds nothing; they draw nothing.
- The rail has `overflow-anchor: none`, so the browser's scroll anchoring never moves it by what a hook took away above the view.
- Go back, which puts back its own rail scroll, wins over the hold.

## The Use case panel

The right-hand column of a block page (`#bl-side`, titled **Use case**): what the stage shows, none of it in the lines. Top to bottom:

| Row | Contents |
|---|---|
| Preview | one glyph per captured state, grouped by the state's `group`; the previewed state's name beside them. Hover tells whether a state was built from another |
| Stamp | the capture the previews come from: `captured 2026-10-19 · a1b2c3d` (`*` when the working tree was dirty; "no capture" without one) |
| Screen | a block with `screens` only: a button per screen (its icon and name; `what` and `how` in the hover card), consecutive steps joined by a chevron, and under them how the app gets to the screen on show. The stage, Shape, Look and Fields follow the screen on show |
| The block's own row | `caseRow(V)`, a block's own control for what a run of the app the stage draws (`block-contract.md`) |
| Shown | the options that only pick what is shown (`noLine`), drawn as the rail's are |

- **Folded.** The fold button in the panel's title bar folds it to a column of icons at the page's right edge (46 px) and the stage takes the room. The column holds the button that opens it again, one button per screen (a screen stays one click; a block with no screens gets one per captured state, in its state groups, instead), and an icon per other row (Preview, the block's own row, the shown options) whose hover card says what it holds; a click opens the panel at that row, lit a moment, the keyboard on its control. Folding moves the keyboard to the button that undoes it.
- **Remembered.** Folded or open is the owner's, saved in this browser at `<storage>::side` for every block page; never in the hash or a line. Until the owner picks, the panel opens open, or folded on a window narrower than `useCaseFoldUnder` (`config.md`) and wider than 900 px: a block that needs the stage's width says so there.
- **The latest round.** A mark on a panel row is drawn as the rail draws it; folded, a dot on the open button and on the icon of the row holding it. The head bar's chip steps into the panel too, opening it when folded.
- **Sizes.** 320 px wide, 280 px between 901 and 1200 px. At 900 px and under the panel sits under the rail's drawer, above the stage, and its folded column is a row. A hover card beside the panel opens to its left.
- **Lights.** The dependency light reaches the panel: a stage box lights the panel's options that change it, and a panel option outlines its boxes, as the rail's do.

## The three views

Pick them in the top bar. `Escape` in Focus returns to the Matrix, unless a block on the stage took the key for its own way back (it called `preventDefault()`).

### Matrix

Every variant at every density, drawn from the previewed state in the chosen icon set. With screens, the rows are what the screen on show draws: every layout, or the screen's own variant alone; the caption starts with the screen's name. A caption says `3 variants × 3 densities, drawn from A normal inbox in the line icons.`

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
- With screens, the rows are the parts the screen on show draws, and the head names the screen.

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

Neither page has a rail or a Layout picker in its bar.

**All lines** (`index.html`): every block drawn in the lab's current layout and skin from this browser's saved picks, with its line under the card, and one **Copy every line** button for the lot. A block the owner has not touched says `# recommended, untouched` (or `# ruled, untouched`). Layout and skin switches on the page apply to all blocks. Each card's title links to its page with the hash of that view. A block that throws shows "could not be drawn" and the others are unaffected.

**Screen** (`screen.html`, present when `lab.config.js` has `screen`): a CSS grid at `width` px; `areas` and `place` map grid areas to blocks. **Your picks** draws every block from its saved lines; **Today** shows the captured screen as it ships (with a State switch when the capture has several). Click an area to open that block's page. See `config.md` for the keys.

Both pages run each block's `LAB.after` hooks after every redraw, as a block page does, so a block that puts live nodes back into its islands draws them here too (`block-contract.md`, "After a redraw").

## Themes and skins

The lab's chrome has a dark and a light set (`theme: "dark" | "light" | "auto"`); `auto` follows the system. The chrome's seven accents (layout, shape, elements, order, look, fields, lines) colour a tab, its pane and the card titles that remain, and are chosen to hold contrast in both themes (`check` measures the card titles). A **skin** is the format a block page draws in: `today` is the app as it ships; `apple` ships in the kit. A skin never changes data or fields. It is a stylesheet scoped to `.bv-skin-<id>` (see `config.md`).

## Accessibility rules for the lab and for blocks

- **Text is 10px or more**, in the chrome and in anything a block draws. Pixel units are used throughout so the app's root size does not scale the lab.
- **State is never colour alone.** Show, fold and hide carry the letters S, F, H on the lit button, and a row not drawn in full is dimmed; ★ and `•` mark recommended and default; tones in a block (a priority, a status) carry a shape or a word as well as a colour.
- **Every control is a real button** (or a role=button with a tab stop and Enter/Space), with an `aria-label` and `aria-pressed` for the ones that act as a choice; the hover card is attached by `aria-describedby`, and a keyboard focus shows it at once.
- **Motion respects the reader's setting.** Under `prefers-reduced-motion: reduce` no transition or animation runs. `prefers-contrast: more` strengthens lines and dim text.
- **Tabs are a real tab list.** The bar is `role=tablist` named "Settings"; each tab is a `role=tab` with `aria-selected` and `aria-controls`, its pane a `role=tabpanel` named by it. Only the open tab is a Tab stop; arrows, Home and End move between tabs. An icon-only tab keeps its `aria-label`. `prefers-contrast: more` doubles a tab's border.
- **Touch targets** grow to 36 px on a coarse pointer (tabs included).
- **No sideways scroll at 390 px** on any page (`check` tests it). The page scrolls as a whole; the top bar scrolls inside itself.
- **A live region** announces "Copied" and load results.
- **Go-to links are buttons.** A rail name or an Elements band icon that goes to the stage is `role=button` with a tab stop, and Enter and Space work; the band icon has an `aria-label` ("Go to <name> on the stage"). The Go back pill is a `role=status` region, its two buttons are named ("Go back", "Stay here"), and it never steals focus; Go back or Stay here from the keyboard returns focus to the link the chain started from, and the last Undo (which disables its button) moves focus to Copy. Ctrl/Cmd+Z and Escape read the element that really has the keyboard, inside a shadow root too, so typing in an island's box keeps its own undo. Under `prefers-reduced-motion: reduce` the ring is steady and the scroll is at once. On a coarse pointer the pill's buttons are 36 px.
- **Order without a mouse.** Focus a chip; Up and Down move it; Down past the last part starts a region of its own.

## The kit's files

`kit/` is vendored into each lab by `scaffold`. The page scripts load in the order of `tools/kit-order.mjs` (scaffold and the node loader both read it): `lab-icons`, `lab-glyphs`, `lab-core` (strings, store, the block loader), `lab-core-lines` (lines, lint, the block definition check), `lab-capture`, `lab-rail-cards`, `lab-rail` (the rail, the light, the tabs), **`lab-side`** (the Use case panel), `lab-stage-views` (Matrix, Focus, Components), `lab-stage` (render, events, Copy), **`lab-go.js`** (go to it, the Go back pill, Undo; internals at `LAB._.go`), `lab-index`. Three stylesheets, `lab.css`, then `lab-rail.css` (tabs, the Layout picker, the nav fade, the jump ring, the pill), then `lab-side.css` (the Use case panel, the dimmed rows and their Go to). A hand-written page must load `lab-side.js` after `lab-rail.js` and before `lab-stage.js`, link `lab-side.css` after `lab-rail.css`, and load `lab-go.js` right after `lab-stage.js`; without `lab-go.js` there are no links, no pill and Undo stays disabled. `check` names a page missing the panel's files. The kit adds the `<aside id="bl-side">` before `#bl-stage` when a page lacks it; scaffold writes it.

## Driving the rail from a script

For a probe, a Playwright journey or a screenshot script (the hooks are the same `data-bl-*` attributes the kit has always used, plus the new ones):

- **Open the tab first.** A control in a closed pane exists but is hidden. Click `#bl-rail [data-bl-rtab=<id>]` (`shape`, `elements`, `order`, `look`, `fields`) before clicking a field button, a look, an order chip or an option band in that pane; or query the pane, which is always in the page, as `#bl-rail [data-bl-rpane=<id>]`. To ask whether a control is visible, test `el.closest('[hidden]')`, not only its size.
- **Two Layout pickers exist.** `[data-bl-set=mode]` matches the bar's buttons and the drawer card's. Take the visible one (the bar's at 901px and over, the card's at 900px and under); never `.first()`.
- **Counts are on the tabs.** Read `#bl-rail .bl-rtab[data-deps]` (a bare number, only while something is lit) and `.bl-rpane-h[data-away]`; a hover leaves the open tab as it was.
- **The tab is storage.** It is at `<storage>::railTab`, not in the hash or the lines, so a reload keeps it and a typed Load text survives a tab click.
- **No tab bar for one pane.** `.bl-rtabs` is drawn with two panes or more (`data-n` is their number).
- **All lines and Screen have no Layout picker** in their bar.
- **Hidden-part pill.** `button.bl-hid[data-bl-act=field-show][data-f=<field id>]` inside a Look row.
- **Go to it needs Focus first.** `[data-bl-jump]` exists only in Focus: click `#bl-top [data-bl-set=view][data-v=focus]`, then open the Look tab (a part name) or the Elements tab (a band icon) and click `#bl-rail [data-bl-jump=<part id>]` or `[data-bl-jump="el:<element id>"]`. A jump outside Focus does nothing.
- **The pill is on `body`.** `#bl-back` is a child of `body`, not of the rail or the stage; it exists only while there is something to go back to. Its buttons are `[data-bl-back]` (Go back) and `[data-bl-back-x]` (Stay here). The ring is the class `bl-jump` on the box (or boxes) in `#bl-stage` for 1.9 s.
- **Wait about a second after a jump** (the 380 ms opening, then a smooth scroll). Playwright's `click` scrolls the rail to the link first, which changes what Go back must restore; click in the page (`el.click()`) when the test is about the rail's scroll, and press Enter on the focused Go back button instead of the mouse when the stage must not move the rail.
- **The Use case panel.** `#bl-side`: Preview `[data-bl-set=state]`, the stamp `.bl-side-cap`, screens `[data-bl-set=screen]` (the folded column's are `[data-bl-side-set=screen]`), the block's own row `[data-bl-rrow=case]`, the shown options `[data-bl-opt=<id>]`. Fold with `[data-bl-side=shut]`, open with `[data-bl-side=open]`, open at a row with `[data-bl-side-to=state|case|shown]`; `body.bl-side-shut` while folded. A panel folded in an earlier run stays folded (storage): open it first.
- **Mark fields** is `[data-bl-toggle=marks]` in the Fields pane: open the tab first.
- **Go to.** A row another screen draws is `#bl-rail [data-bl-away=<screen id>]` (its `data-bl-rrow` is `opt:<option id>`), its button `[data-bl-go=<screen id>]`.
- **Undo.** `button[data-bl-act=undo]` in the head bar (`disabled` while empty; its count is in the hover text, the `data-tip-b` attribute), `button.bl-head-copy` for the icon-only Copy (`.bl-done` while the tick shows), and Ctrl+Z on `document` (not inside a text box).
