# Lessons

Rules and anti-patterns for building and running a block lab. Each is a rule, then the reason. Where a rule has a check in `check.mjs`, the kit holds it; otherwise it is yours to hold. Examples use the demo app, Tidy.

## Method

- **Start from the owner's felt problem and a real screen.** Why: "the inbox is too busy" points at regions; "build a lab" points at nothing.
- **Macro before micro.** Map the coarse regions of the screen first, then parts and fields inside one block. Why: moving or trimming regions first leaves the per-block labs a smaller surface to redesign.
- **Spike one block, show it, then build the rest.** Why: a first pass built across every block, aimed at the wrong target, has to be redone in full.
- **Open each round with 2 to 4 candidates, one marked ★, each with a reason that includes its cost.** Why: a recommendation without its trade-off is a sales line, and a preset nobody chose must not be built.
- **Code starts from a recorded line, not from chat prose.** Why: a ruled line is checkable; a paragraph of preferences is not.
- **When the owner cannot decide, make it an option, keep every candidate built, and let the owner pick later.** When the owner decides, trim the page to the picks. Why: an option is cheap to change; a ruling made under doubt reverses.
- **Honour a requested grouping as the default, not as a possibility.** The Order tab opens on the block's recommended regions. Why: a grouping that has to be switched on first reads as not done.
- **When two layouts differ only because one was not touched, give both the setting.** Ask when the owner tunes one layout. Why: a pin set in one layout leaves the other drawing the field the owner just removed.
- **Surface app bugs the build finds as "app finding, not changed here", with the cause.** Do not draw around them in the lab. Why: a lab behaviour that masks a bug hides it from the port.
- **Cite standards by quote, not gloss.** A rule taken from a style guide names its page and puts the guide's own sentence in quotes; anything else says paraphrase. Why: a paraphrase presented as a quotation is invented evidence.
- **Review a new lab with separate lenses** (nothing lost, standards fidelity, user journeys, lab code) and check each finding against the code before acting. Why: one reviewer misses what another finds, and an unchecked finding can be wrong.

## Honesty

- **Values come from the capture, never from typing.** Why: a lab that shows numbers the app would never show is worse than none.
- **A field the app does not draw today is `isNew`:** tagged `new` in the rail, listed under "Needs code" in Focus, `needs code` in the checklist. Lab-invented copy counts too. Why: the port must know what needs building; no variant may imply a capability the app lacks.
- **Absent data says so in words**: "no due date", "unassigned", "absent: no capture stages it". Never a bare 0 or dash. Why: a 0 reads as a value.
- **Cover every case a user can hit, failures included**: empty, loading, failed, over a limit, a very long text. List the cases the sample cannot reach and say why. Why: a lab showing only the default hides the hard case.
- **Today is the unedited captured app, in the app's own CSS, beside the variant, captioned "the app as it ships, not your picks".** A skin never changes it. Why: when Today is touched, the owner reads it as their own picks, and Focus and Components then appear to disagree.
- **Keep a variant that is the app today** and mark it `today: true` (and the looks and field states: the demo does, per part). Why: without it the checklist cannot tell a change from a keep.
- **Check what a caption or `about` claims against the capture or the code.** A caption says only what the app does. Why: a story that claims behaviour the app does not have has to be redrawn.
- **Keep an experimental option for comparison, label it ("not recommended", "today's layout"), never make it the default.** Why: the owner can still compare without it being built by accident.
- **Do not let a fallback lower quality silently.** If a block cannot draw something, it says so in the cell. Why: the cell's "Extract failed" or "Not in this capture" is a finding; a quietly different drawing is a lie.
- **Read what the capture printed.** The token table, the skipped list and the privacy warnings are findings, not noise. Why: a guessed accent or a leaked address is invisible in the pages until someone looks for it.

## The rail

- **Encode, do not list.** A field is a mark, a row of four buttons and a hover card with its words; settings sit in tabs, one pane at a time, that show the current choice as glyphs. Why: a listing of every setting at once is too much to read.
- **Every word that is not a title goes on hover; a group always shows its title.** Why: atomic fields must read as atomic, and groups without titles are unreadable.
- **An option with a glyph per value draws as a title over icons, default marked, name on hover.** Why: it reads like Look, so the owner does not learn a second control.
- **Preview states are icon buttons with names in the hover card.** Why: a row of long labels pushes the rail off the screen.
- **Copy is reachable from every view.** A sticky head bar holds the block name and Copy. Why: in Focus the Your lines card is several screens below the stage. The head bar's Copy and Undo are icons (the names are on hover and for screen readers) so the bar has room for the block's name beside them.
- **Hovering connects stage and rail, in both directions.** Hovering a cell, field or element lights every rail control that can change it (the tabs that hold them carry a count); hovering a control outlines what it changes, and a pick flashes it once the stage is drawn again. The rail scrolls only after a rest, only when nothing lit is in the open tab's view, never while the pointer crosses the stage, never on redraw, and a hover never switches the tab. Why: the owner finds what a pick changes by seeing it, without reading; a control that is lit out of view, or a rail that jumps under the pointer, is worse than no light.
- **Group the controls by the element they change, and draw each as an icon with its words on hover.** Why: a rail that grows with every section setting turns into a wall of words; bands under the element's icon read at a glance.
- **Compute dependencies from instrumented reads, plus a class test on a hidden copy, wherever the kit can see the reads.** Why: a sweep of hundreds of clicks finds misses a declared list would have missed, and a stylesheet from disk cannot be read.
- **Declare them where it cannot: a block that draws through foreign code, or whose parts all read every option, gives `option.on` and `part.reads`.** Prove the declaration with a real hover (`check` hovers every declared box). Why: there the recorded reads light every control for every box, which tells the owner nothing.
- **Region styling is by quiet background fill, not coloured borders;** titles name what the region holds and corners carry a state mark. Why: coloured borders compete with the content.
- **Standardise repeated rows** (label left, value right, mark, meter). A long rule collapses to one row with a short name, an info glyph and the full rule on hover. Why: a long rule that takes three rows breaks the layout.
- **When something is unmet, the warning mark changes in every place it appears** (warning tone, not the neutral one). Why: a mark that changes in one place and not another reads as two different things.
- **Previews and picks must be clickable and change the stage at once.** Test with real clicks. Why: a pick whose candidates do not change when clicked is useless.
- **Draw a control only when it has a choice.** One icon set, one skin or one mode gets no row, no tab, no segment. Why: a control with a single option invites a click that does nothing.

### From the owner's round of 2026-10-19

The owner's own words, each with what the kit does about it. They are the reason the rail is in tabs.

- **"so many options in the left panel" → tabs.** Group the settings into tabs of one kind each (Shape, Elements, Order, Look, Fields), open one at a time, and keep what belongs above them (Preview, and the options that change the whole block) in a header that is always in view. Why: a stack of folding cards still made the owner scroll past what they did not want; a tab hides it without losing it. A tab is a class flip, not a redraw, and the open one is remembered, so switching never costs the stage, the focus or a half-pasted Load.
- **"Layout → top-right corner."** The layout being set goes in the top bar's right end, as a labelled group of buttons with what the other layouts use beside it, not in the rail. Why: the layout decides which line every other control writes to, so it is the first thing to see and the last thing to lose. Under 900px the same control is a card in the drawer; a script must take the visible one.
- **"when I highlight something, it always goes to the fields section."** A hover from the stage puts a count on the tabs that hold the lit controls; it never opens a tab and never scrolls the rail to a closed one. Why: the old rail jumped to a pane the owner had not asked for, so the light got in the way of the work. The rail moves only for a control lit in the tab that is already open, after a rest.
- **"I don't see where the ports can be tuned."** When a layout hides a part's field (by the density or a pin), the part's row in the Look tab says so with a "hidden · show" pill and a click shows the field. Why: a look that changes nothing on the stage looks broken; say that it is hidden, why, and offer the one-click way back. The tab stays Look, so the owner keeps tuning.
- **"more icons instead of so much wording."** Every option value, look, variant and state gets a glyph, and the words go to the hover card. Where the kit has no glyph, use the generic ones (`LAB_GLYPHS.place` for where something sits) or add a lucide name with `build-icons --add`; never draw an app's own icons into the kit. Why: a row of words is read; a row of icons is recognised, and the rail is narrow. A control with one value lacking a glyph falls back to words as a whole, so finish the set.

### From the owner's round of 2026-10-20

- **"when we select something that is not available or not on the screen, in focus, we go to that section … an undo button because, in the action of going to that section, we might enable something that we might not want to enable."** In Focus a name in the rail that stands for something on the stage goes to it, and what the lab had to turn on to get there (a variant picked, a field shown, a fold or tab opened) is said in a pill with a way back. Every change to the view is undoable for this visit. The rule: **a jump that changes state says what it did and offers the way back; every change is undoable this visit.** Why: a control that quietly turns something on to show it to you teaches the owner not to click; one that says so, and can be undone in one tap, can be clicked freely. Details that carry the rule:
  - One Go back for a whole chain of jumps, because the owner's question is "take me back to where I was", not "undo the last jump".
  - Go back puts back only what still holds what the jump set, in the layout it was set in. A blind restore wrote the first layout's variant into the layout picked since, and undid a pick the owner made after the jump.
  - A ghost box is not a stable element: an island lays its ghosts again as it settles, a frame or two after a redraw. A jump that drew its part first held the ghost it found right after the redraw and, finding it detached, showed the pill with no ring (element-lab, Portrait to Role, 2026-10-20). Look the box up again at ring time; keep the ring class across a re-lay (GHOSTKEEP).
  - Keep the Go back record when the jump changes the page, not when its delayed scroll lands: a second jump inside the 380 ms opening started a record of its own, and Go back stopped half-way.
  - Draw first, never refuse: a go-to link that did nothing would look broken, so the lab draws the part or says "draws nothing in this preview" and rings the block.
  - The pill never takes focus and is dismissed with Stay here, which keeps everything.
  - The Undo stack lives for the visit only and holds the whole view per step; the open rail tab, scrolls and hand-opened folds are not part of a view and are not on it.
  - The kit's own redraws that must not be recorded (Undo itself) are flagged, so Undo never undoes itself.
  - Jump only in Focus, and never switch the view for the owner.
- **"Whenever I change an option ... the left bar moves a lot" → the control used keeps its place on the screen.** The rail is drawn again on every pick and a block's hooks may reshape it after; its scroll, put back before the hooks, drifted by what they took away above the view (263 px a pick in one lab, with the browser's scroll anchoring). The kit turns anchoring off on the rail and, after the hooks, scrolls the rail so the control the pointer or the keys used sits where it was. Why: a rail that jumps under the pointer makes the owner hunt for the control after every pick.

### From a lab whose blocks open more blocks (2026-10)

- **A block the app shows in more than one place gets screens, not more variants.** A card's reply box drawn as a fifth "variant" turned up in Shape as a layout to pick, and a line that picked it lost the card's own layout. A screen is where the block is, picked like Preview and kept out of the lines; a variant of its own is drawn there whatever the layout. Why: the owner tunes the card and its reply box in one line, and a line is a layout, not a place.
- **The rail lists what the screen on show draws, and the line keeps the rest.** On the reply box, the card's actions placement and the fields it never draws were controls that changed nothing (`unlisted`). Why: a control with no effect on the stage looks broken; leaving it out of the rail, never out of the line, keeps the line complete.
- **A long Look tab reads in sections, each on its own screen, every one listed.** A details panel's Look tab ran to fourteen parts in one column. Sections name what they hold, the one on show is marked, and Show moves the stage to another's screen. A part two sections show is set once and named, a click away, in the other. Why: the owner tunes by where a thing sits on the screen; a part listed twice with two sets of looks would have two answers for one line token.
- **A part's own options sit under its looks.** "Send says" belongs to the Send button, not to the block. Why: an option far from what it changes is hunted for.

### From a lab's round on what lives where (2026-10)

The owner settled what the top bar holds, what the left rail holds, and asked for a panel on the right for the use case the stage shows.

- **Each area of a block page has one job.** The top bar: which page, which view, Today beside, the layout being set in its corner. The rail: everything that reaches the lines, in tabs. The panel on the right: what the stage shows (the captured moment, the screen, a block's own preview row, the options that only pick what is drawn), none of it in a line. Why: side by side above the tabs, a pick that changes a line and one that only changes the view look the same; the area they sit in says which.
- **The block's own options go in the tab of their kind, under a band named for the block.** Where it sits, how big, what opens: Shape. How it is drawn: Look. Why: a row above the tabs had no kind, so every new option landed there and pushed the tabs down.
- **An option another screen draws stays listed, dimmed, with a Go to.** Go to, or a pick on that row, puts its screen on the stage and lights the row. Why: left out (`unlisted`), the owner on the wrong screen could not find it; drawn as usual, a pick changed nothing they could see.
- **A panel that folds keeps its commonest pick one click away.** Folded to a column, each screen is still a button (on a block with no screens, each captured state); every other row is an icon that opens the panel at that row. Why: a folded panel that must be opened for the pick made most is opened every time.
- **A block that needs the stage's width opens with the panel folded.** On a window narrower than it needs (`useCaseFoldUnder`), the panel starts as a column; opened there, it stays open. Why: in a second lab with a wide block, the open panel's 320 px pushed pieces past their matrix cells, and that lab had folded its own panel under 1600 px by hand.
- **Mark fields sits with the fields.** Why: it helps read the Fields tab's rows; in the top bar it was a page switch far from what it explains.

### From two labs' rounds on marks and scales (2026-10-25)

- **Each block keeps its own latest mark.** A round that adds to one block moves that block's marks; the others keep theirs. Why: with one round for the whole lab, adding an option to one section wiped the lime dots from every other section, and the owner lost what had last changed there ("we are always going to leave the latest lime dot per section active").
- **A scale of steps is a slider, not a row of buttons.** Widths, fills and shares that go by 1% are 51 or 101 values; as buttons they wrap over several lines and no one reads them. Why: the owner asked for 1% steps on the console's widths, and "whenever we have this kind of option, I prefer a slider".
- **A fine slider's ticks need room to be hit.** The ticks are the buttons, so a click on one picks its stop; 51 in one row are about a pixel wide each, and a click lands on a neighbour. Staggered over 2 or 3 rows, each tick is that many stops wide and centred on its own stop. Why: in the kit's wrapping row the 51st tick was 0.08 px wide and sat off its stop.
- **A slider picks on release.** The rail is drawn again on every pick, so a pick while dragging would rebuild the thumb under the pointer; the stage follows the drag through `live` instead, and the arrow keys keep their focus across each redraw.

## Lines and rulings

- **Lines are complete**: every option, every look the variant draws, pins, then the auto states. Never a diff against defaults. Why: a diff cannot tell a choice from a default once the lab's recommendation changes.
- **Settings are per layout (variant, density, pins); icons, looks, options, skin and order are shared.** A look clicked applies to every layout; a pasted line changes only what it shows differently. Why: the owner wants real layouts, and one set scaled by density cannot give a panel a different variant for each.
- **The "+ more" row is pinnable** (`more=hide`). Why: with it hidden, folded fields are drawn nowhere on the block and only the Fields tab lists them, which is a layout choice the owner makes on purpose.
- **Never edit `rulings.js` by hand; never leave ruled lines only in prose.** Put them in `rulings.js` through `rule.mjs` (or in `start` lines) and in the decision log. Why: lines held only in plan prose leave blocks opening on lab defaults while the index shows no owner pick.
- **A ruling entry says Chosen, Over, Breaks if, and Port,** and names what would reverse it. An earlier decision a ruling reverses is named in `--note` and in the entry. Why: standing decisions must be re-asserted, not silently undone.
- **Update the probes in the same round as any change to a block's opening configuration** (its opening line, its variant count). Why: otherwise the regression run fails for the wrong reason.
- **Give each lab its own `storage` key.** Why: labs opened from disk share one `localStorage`, so two labs with the same key read each other's lines.

## Visuals and accessibility

- **Text is 10px or more in any skin; icon-only controls have names for screen readers; a mark that carries state uses shape as well as colour.** Why: a floor from the platform guidelines, asserted by the probe.
- **Never autoplay motion or sound; respect reduced motion.** Why: motion the reader did not ask for is a barrier for some readers.
- **Test phone width.** At 390px nothing scrolls sideways and shapes do not change (a square button must not become a pill). Why: shrinking layouts quietly change controls.
- **Only the nav (with a floor of 140px) and the capture stamp may shrink in the top bar; the view switch, the tickboxes and the Layout picker never do.** The nav scrolls inside itself with the current page kept in view. Test the bar at 1440 and 390. Why: with a tenth nav link in the way, Matrix, Focus and Components, or the layout being set, could collapse to nothing.
- **A piece shrunk to fit its cell fits inside the cell's padding, not its edge; a piece its box is sized to is not zoomed.** Why: otherwise a right edge is cut, or a piece drawn at 458px in a 460px box blurs its hairlines.
- **A captured svg with an intrinsic height inside a flex container must have its height follow its viewBox.** Why: it shrinks to the column width while its height stays, pushing content hundreds of pixels down.
- **Namespace each layer's CSS classes, and keep a block id off the kit's own class names.** Why: two layers sharing a class put links where they cannot be clicked, and a block id equal to a kit class draws the kit's rule on the piece.
- **Do the first format pass (a new skin) on one block, have the owner look, then apply it to the rest.** Why: a skin applied everywhere first is redone everywhere if it is off target.
- **Mark what is cut.** A piece taller than its cell says "cut — open in Focus". Why: a silently clipped cell looks like the whole drawing.

## Testing

- **The page opens from disk with no server and the probe asserts 0 page errors.** Why: that is the acceptance, and a server hides file:// failures.
- **Capture with a real browser, not a re-implementation of the app's formatting.** Why: a node script would have to re-derive each component's output.
- **Scratch Playwright configs set `outputDir` outside the project.** Why: the default wipes the project's results folder at the start of a run and destroys untracked evidence.
- **Verify pixels or outcomes, not names.** A check of an animation diffs the pixels or the measured output. Why: frames that differ by a few pixels pass a check that only sees the frame names change.
- **Drag handlers do not mutate the DOM inside `dragstart`:** open the drop gaps one tick later, and test with real mouse drags. Why: Chrome cancels a drag whose page moves under it.
- **A queued or animated move cancels any pending move on the same part.** Why: a pending frame lands on the wrong item.
- **Crawl every drawn text once before recording or captioning anything from it.** Why: a crawl finds duplicated words and sentences starting in lower case from concatenated data strings.
- **Heavy checks run serially, browser jobs behind a lock.** Why: a parallel burst on a constrained machine can exhaust it.
- **Commit lab work regularly.** Why: a lab's blocks, pages and probes left untracked are lost with the working tree.

## Scale

- **Put an explicit out-of-scope list and a size or time check on the lab.** When one block exceeds its budget, stop and report. Why: once the core is done, side requests (tours, voices, artwork, maths) can take far more time than block tuning, each contained to the lab and so easy to wave through.
- **One code file stays under about 800 lines;** split a block with `files`. Why: a 1,500-line engine file accepted as a prototype becomes the thing everything else waits on.
- **Cost a matrix before drawing it** (for instance 250 combinations), draw the dimension that differs, share stages across things that behave alike, and mark approximations with a visible symbol. Why: one more dimension can multiply the work by an order of magnitude.
- **Keep the asset budget visible.** Estimate size before recording or generating many files and report it. Why: a set of assets can triple in size before anyone picks one.
- **Scope gate before new kinds of page.** Ask: is this a block the owner named, a variant, a look, a field? If not, it is outside v0.1: note it and ask. Why: see the first rule of this section.
- **The kit is never patched in a lab.** A kit defect is fixed in the skill's source and reinstalled, then `scaffold --update`; a workaround for one project belongs in the block file. Why: a patched copy is overwritten at the next update and hides the defect from every other lab.
