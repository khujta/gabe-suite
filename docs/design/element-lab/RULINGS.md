# Rulings

The owner's decisions on the blocks, newest last. Appended by `tools/rule.mjs`; each entry holds the ruled lines, what changed and what the app must do to match.

## 2026-10-21 — function

Note: the function's default so far: the console at density 3 (shorter), the minimap shown

### block:function

Ruled lines:

```text
block:function variant=console density=3 icons=line skin=today role.style=chip file.style=both count.style=badge via.style=both pat.style=both | auto: icon=show name=show commit=show file=show count=show role=show via=show pat=show marks=show minimap=show over.plain=show over.diagram=show calls.callers=show calls.self=show calls.calls=show calls.story=show data.about=show data.tables=show data.below=show decides.own=show decides.through=show decides.raises=show record.about=show record.tables=show record.calls=show record.pat=show record.tests=show tests.sum=show tests.tests=show
```

Change vs the recommended defaults:

- density: 4 (dynamic) → 3 (shorter)

PORT CHECKLIST

- [ ] today's variant unknown — compare by hand (ruled: Console)
- [ ] needs code: the minimap (the app does not draw it today; the ruling shows it)

## 2026-10-22 — function

Note: the cards as the operator wants them in function: the Apple skin, the name at 500, the hover chips at 75%, edges 3px, the count bare at 55% fill, corner marks, the pattern as an icon; the portrait, the minimap and the hover card dark, the portrait still being tuned

### block:function

Ruled lines:

```text
block:function variant=console density=3 icons=line skin=apple pf-light=dark mm-light=dark tip-light=dark name-weight=500 hover-chips=75 edge-width=3 count-fill=55 mark-fact=corners role.style=chip file.style=both count.style=bare via.style=both pat.style=icon | auto: icon=show name=show commit=show file=show count=show role=show via=show pat=show marks=show minimap=show over.plain=show over.diagram=show calls.callers=show calls.self=show calls.calls=show calls.story=show data.about=show data.tables=show data.below=show decides.own=show decides.through=show decides.raises=show record.about=show record.tables=show record.calls=show record.pat=show record.tests=show tests.sum=show tests.tests=show
```

Change vs the previous ruling:

- skin: today → apple
- option pf-light: light → dark
- option mm-light: light → dark
- option tip-light: light → dark
- option name-weight: 600 → 500
- option hover-chips: 30 → 75
- option edge-width: 2 → 3
- option count-fill: 15 → 55
- option mark-fact: off → corners
- look count: badge → bare
- look pat: both → icon

PORT CHECKLIST

- [ ] today's variant unknown — compare by hand (ruled: Console)
- [ ] needs code: the minimap (the app does not draw it today; the ruling shows it)
- [ ] build look the number of Lines (the app draws number and unit, boxed today)
- [ ] build look the glyph of Pattern (the app draws glyph and word today)
- [ ] option the portrait: light or dark: dark (the block's default is light)
- [ ] option the minimap: light or dark: dark (the block's default is light)
- [ ] option the hover card: light or dark: dark (the block's default is light)
- [ ] option the card's name: weight: 500 (the block's default is 600)
- [ ] option the hover card's chips: 75% (the block's default is 30%)
- [ ] option edge thickness: 3px (the block's default is 2px)
- [ ] option count fill: 55% (the block's default is 15%)
- [ ] option extra mark: corners (the block's default is not marked)
- [ ] skin: Apple — apply its look across the block

## 2026-10-23 — function

Note: The operator, 2026-10-23: config card and portrait overview done

### block:function

Ruled lines:

```text
block:function variant=console density=3 icons=line skin=apple pf-light=dark mm-light=dark tip-light=dark name-weight=500 view-title=hide hover-chips=75 edge-width=3 count-fill=55 mark-fact=corners over.plain.plain.form=lv over.plain.doc.form=iv role.style=chip file.style=both count.style=bare via.style=both pat.style=icon | auto: icon=show name=show commit=show file=show count=show role=show via=show pat=show marks=show minimap=show over.plain=show over.diagram=show calls.callers=show calls.self=show calls.calls=show calls.story=show data.about=show data.tables=show data.below=show decides.own=show decides.through=show decides.raises=show record.about=show record.tables=show record.calls=show record.pat=show record.tests=show tests.sum=show tests.tests=show
```

Change vs the previous ruling:

- option view-title: show → hide
- option over.plain.plain.form: ilv → lv
- option over.plain.doc.form: under → iv

PORT CHECKLIST

- [ ] today's variant unknown — compare by hand (ruled: Console)
- [ ] needs code: the minimap (the app does not draw it today; the ruling shows it)
- [ ] build look the number of Lines (the app draws number and unit, boxed today)
- [ ] build look the glyph of Pattern (the app draws glyph and word today)
- [ ] option the portrait: light or dark: dark (the block's default is light)
- [ ] option the minimap: light or dark: dark (the block's default is light)
- [ ] option the hover card: light or dark: dark (the block's default is light)
- [ ] option the card's name: weight: 500 (the block's default is 600)
- [ ] option the view's title: hidden (the block's default is as the page)
- [ ] option the hover card's chips: 75% (the block's default is 30%)
- [ ] option edge thickness: 3px (the block's default is 2px)
- [ ] option count fill: 55% (the block's default is 15%)
- [ ] option extra mark: corners (the block's default is not marked)
- [ ] option the sentence: label · value (the block's default is icon · label · value)
- [ ] option doc: icon · value (the block's default is icon · label, value under)
- [ ] skin: Apple — apply its look across the block

## 2026-10-23 — function

Note: The operator, 2026-10-23: the Call chain's config, and the run, told's number column as narrow as the number ("puts the value too far away and leaves a big gap between the number and the step definition"): story-num=tight added to the pasted line from those words

### block:function

Ruled lines:

```text
block:function variant=console density=3 icons=line skin=apple pf-light=dark mm-light=dark tip-light=dark name-weight=500 view-title=hide hover-chips=75 edge-width=3 count-fill=55 mark-fact=corners over.plain.plain.form=lv over.plain.doc.form=iv calls.callers.caller.form=iv calls.callers.calledby.form=iv story=one story-num=tight role.style=chip file.style=both count.style=bare via.style=both pat.style=icon | auto: icon=show name=show commit=show file=show count=show role=show via=show pat=show marks=show minimap=show over.plain=show over.diagram=show calls.callers=show calls.self=show calls.calls=show calls.story=show data.about=show data.tables=show data.below=show decides.own=show decides.through=show decides.raises=show record.about=show record.tables=show record.calls=show record.pat=show record.tests=show tests.sum=show tests.tests=show
```

Change vs the previous ruling:

- option calls.callers.caller.form: ilv → iv
- option calls.callers.calledby.form: ilv → iv
- option story: own → one
- option story-num: label → tight

PORT CHECKLIST

- [ ] today's variant unknown — compare by hand (ruled: Console)
- [ ] needs code: the minimap (the app does not draw it today; the ruling shows it)
- [ ] build look the number of Lines (the app draws number and unit, boxed today)
- [ ] build look the glyph of Pattern (the app draws glyph and word today)
- [ ] option the portrait: light or dark: dark (the block's default is light)
- [ ] option the minimap: light or dark: dark (the block's default is light)
- [ ] option the hover card: light or dark: dark (the block's default is light)
- [ ] option the card's name: weight: 500 (the block's default is 600)
- [ ] option the view's title: hidden (the block's default is as the page)
- [ ] option the hover card's chips: 75% (the block's default is 30%)
- [ ] option edge thickness: 3px (the block's default is 2px)
- [ ] option count fill: 55% (the block's default is 15%)
- [ ] option extra mark: corners (the block's default is not marked)
- [ ] option the sentence: label · value (the block's default is icon · label · value)
- [ ] option doc: icon · value (the block's default is icon · label, value under)
- [ ] option callers: icon · value (the block's default is icon · label · value)
- [ ] option called by: icon · value (the block's default is icon · label · value)
- [ ] option the story: with what each call it makes does (the block's default is of its own steps)
- [ ] option the run, told: the number's column: as narrow as the number (the block's default is as a label)
- [ ] skin: Apple — apply its look across the block

## 2026-10-23 — function

Note: The operator, 2026-10-23: the portrait's Data, Decides, Record and Tests views (Data unchanged), and a test's file on its id's line, at the far right ("I would like the file location to be in the same row as the test identifier, on the same right side"): tests-at=right added from those words. Their lines came from the Portrait variant; the section picks are ruled on the Console ruling, which stays

### block:function

Ruled lines:

```text
block:function variant=console density=3 icons=line skin=apple pf-light=dark mm-light=dark tip-light=dark name-weight=500 view-title=hide hover-chips=75 edge-width=3 count-fill=55 mark-fact=corners over.plain.plain.form=lv over.plain.doc.form=iv calls.callers.caller.form=iv calls.callers.calledby.form=iv story=one story-num=tight decides.own.refuse.form=iv decides.through.callst.form=iv decides.raises.raise.form=iv record.about.doc.form=iv record.about.raises.form=iv tests.sum.lay=beside tests.sum.tests.form=ilv tests.sum.npass.form=ilv tests.sum.corpus.form=ilv tests.sum.statuses.form=iv tests.tests.lay=above tests.tests.tpass.form=ilv tests-at=right role.style=chip file.style=both count.style=bare via.style=both pat.style=icon | auto: icon=show name=show commit=show file=show count=show role=show via=show pat=show marks=show minimap=show over.plain=show over.diagram=show calls.callers=show calls.self=show calls.calls=show calls.story=show data.about=show data.tables=show data.below=show decides.own=show decides.through=show decides.raises=show record.about=show record.tables=show record.calls=show record.pat=show record.tests=show tests.sum=show tests.tests=show
```

Change vs the previous ruling:

- option decides.own.refuse.form: under → iv
- option decides.through.callst.form: under → iv
- option decides.raises.raise.form: under → iv
- option record.about.doc.form: under → iv
- option record.about.raises.form: ilv → iv
- option tests.sum.lay: cells → beside
- option tests.sum.tests.form: under → ilv
- option tests.sum.npass.form: under → ilv
- option tests.sum.corpus.form: under → ilv
- option tests.sum.statuses.form: under → iv
- option tests.tests.lay: cells → above
- option tests.tests.tpass.form: under → ilv
- option tests-at: under → right

PORT CHECKLIST

- [ ] today's variant unknown — compare by hand (ruled: Console)
- [ ] needs code: the minimap (the app does not draw it today; the ruling shows it)
- [ ] build look the number of Lines (the app draws number and unit, boxed today)
- [ ] build look the glyph of Pattern (the app draws glyph and word today)
- [ ] option the portrait: light or dark: dark (the block's default is light)
- [ ] option the minimap: light or dark: dark (the block's default is light)
- [ ] option the hover card: light or dark: dark (the block's default is light)
- [ ] option the card's name: weight: 500 (the block's default is 600)
- [ ] option the view's title: hidden (the block's default is as the page)
- [ ] option the hover card's chips: 75% (the block's default is 30%)
- [ ] option edge thickness: 3px (the block's default is 2px)
- [ ] option count fill: 55% (the block's default is 15%)
- [ ] option extra mark: corners (the block's default is not marked)
- [ ] option the sentence: label · value (the block's default is icon · label · value)
- [ ] option doc: icon · value (the block's default is icon · label, value under)
- [ ] option callers: icon · value (the block's default is icon · label · value)
- [ ] option called by: icon · value (the block's default is icon · label · value)
- [ ] option the story: with what each call it makes does (the block's default is of its own steps)
- [ ] option the run, told: the number's column: as narrow as the number (the block's default is as a label)
- [ ] option its own checks: icon · value (the block's default is icon · label, value under)
- [ ] option refusals through its calls: icon · value (the block's default is icon · label, value under)
- [ ] option errors it raises: icon · value (the block's default is icon · label, value under)
- [ ] option raises: icon · value (the block's default is icon · label · value)
- [ ] option how about the proof is laid: name beside (the block's default is in cells)
- [ ] option tests: icon · label · value (the block's default is icon · label, value under)
- [ ] option passing: icon · label · value (the block's default is icon · label, value under)
- [ ] option corpus: icon · label · value (the block's default is icon · label, value under)
- [ ] option statuses it checks: icon · value (the block's default is icon · label, value under)
- [ ] option how tests through it is laid: name above (the block's default is in cells)
- [ ] option tests that pass: icon · label · value (the block's default is icon · label, value under)
- [ ] option tests through it: the file: on the id's line, at the right (the block's default is on the line under)
- [ ] skin: Apple — apply its look across the block

## 2026-11-02 — function

Note: The operator, 2026-11-02: "this is the new default". The portrait above the command (con-end=stack) on a 2560 x 1440 screen, a piece turned off keeps its place, the widths and heights as tuned; story-num=tight kept from the 2026-10-23 ruling (that pick was added from their words, so their browser never stored it and the paste carried the default)

### block:function

Ruled lines:

```text
block:function variant=console density=3 icons=line skin=apple pf-light=dark mm-light=dark tip-light=dark name-weight=500 view-title=hide hover-chips=75 edge-width=3 count-fill=55 mark-fact=corners over.plain.plain.form=lv over.plain.doc.form=iv calls.callers.caller.form=iv calls.callers.calledby.form=iv story=one story-num=tight decides.own.refuse.form=iv decides.through.callst.form=iv decides.raises.raise.form=iv record.about.doc.form=iv record.about.raises.form=iv tests.sum.lay=beside tests.sum.tests.form=ilv tests.sum.npass.form=ilv tests.sum.corpus.form=ilv tests.sum.statuses.form=iv tests.tests.lay=above tests.tests.tpass.form=ilv tests-at=right con-w=2560 con-end=stack pf-tall=own pf-h=390 con-off=hold con-sh=1440 w-minimap=16 w-middle=68 w-portrait=19 w-command=16 h-minimap=75 h-middle=70 h-portrait=70 h-command=75 role.style=chip file.style=both count.style=bare via.style=both pat.style=icon | auto: icon=show name=show commit=show file=show count=show role=show via=show pat=show marks=show minimap=show middle=show portrait=show command=show over.plain=show over.diagram=show calls.callers=show calls.self=show calls.calls=show calls.story=show data.about=show data.tables=show data.below=show decides.own=show decides.through=show decides.raises=show record.about=show record.tables=show record.calls=show record.pat=show record.tests=show tests.sum=show tests.tests=show
```

Change vs the previous ruling:

- option con-w: 1920 → 2560
- option con-end: command → stack
- option pf-tall: bar → own
- option pf-h: 560 → 390
- option con-off: close → hold
- option con-sh: 1080 → 1440
- option w-minimap: 15 → 16
- option w-middle: 45 → 68
- option w-portrait: 25 → 19
- option w-command: 15 → 16
- option h-minimap: 100 → 75
- option h-middle: 100 → 70
- option h-portrait: 100 → 70
- option h-command: 100 → 75

PORT CHECKLIST

- [ ] today's variant unknown — compare by hand (ruled: Console)
- [ ] needs code: the minimap (the app does not draw it today; the ruling shows it)
- [ ] needs code: the middle (the app does not draw it today; the ruling shows it)
- [ ] needs code: the command (the app does not draw it today; the ruling shows it)
- [ ] build look the number of Lines (the app draws number and unit, boxed today)
- [ ] build look the glyph of Pattern (the app draws glyph and word today)
- [ ] option the portrait: light or dark: dark (the block's default is light)
- [ ] option the minimap: light or dark: dark (the block's default is light)
- [ ] option the hover card: light or dark: dark (the block's default is light)
- [ ] option the card's name: weight: 500 (the block's default is 600)
- [ ] option the view's title: hidden (the block's default is as the page)
- [ ] option the hover card's chips: 75% (the block's default is 30%)
- [ ] option edge thickness: 3px (the block's default is 2px)
- [ ] option count fill: 55% (the block's default is 15%)
- [ ] option extra mark: corners (the block's default is not marked)
- [ ] option the sentence: label · value (the block's default is icon · label · value)
- [ ] option doc: icon · value (the block's default is icon · label, value under)
- [ ] option callers: icon · value (the block's default is icon · label · value)
- [ ] option called by: icon · value (the block's default is icon · label · value)
- [ ] option the story: with what each call it makes does (the block's default is of its own steps)
- [ ] option the run, told: the number's column: as narrow as the number (the block's default is as a label)
- [ ] option its own checks: icon · value (the block's default is icon · label, value under)
- [ ] option refusals through its calls: icon · value (the block's default is icon · label, value under)
- [ ] option errors it raises: icon · value (the block's default is icon · label, value under)
- [ ] option raises: icon · value (the block's default is icon · label · value)
- [ ] option how about the proof is laid: name beside (the block's default is in cells)
- [ ] option tests: icon · label · value (the block's default is icon · label, value under)
- [ ] option passing: icon · label · value (the block's default is icon · label, value under)
- [ ] option corpus: icon · label · value (the block's default is icon · label, value under)
- [ ] option statuses it checks: icon · value (the block's default is icon · label, value under)
- [ ] option how tests through it is laid: name above (the block's default is in cells)
- [ ] option tests that pass: icon · label · value (the block's default is icon · label, value under)
- [ ] option tests through it: the file: on the id's line, at the right (the block's default is on the line under)
- [ ] option the screen's width: 2560px (the block's default is 1920px)
- [ ] option the bar's right end: the portrait above the command (the block's default is the command)
- [ ] option the portrait's height: its own (the block's default is a share of the bar)
- [ ] option the portrait's own height: 390px (the block's default is 560px)
- [ ] option a piece turned off: keep its place (the block's default is close up)
- [ ] option the screen's height: 1440px (the block's default is 1080px)
- [ ] option the minimap's width: 16% (the block's default is 15%)
- [ ] option the middle's width: 68% (the block's default is 45%)
- [ ] option the portrait's width: 19% (the block's default is 25%)
- [ ] option the command's width: 16% (the block's default is 15%)
- [ ] option the minimap's height: 75% (the block's default is 100%)
- [ ] option the middle's height: 70% (the block's default is 100%)
- [ ] option the portrait's height: 70% (the block's default is 100%)
- [ ] option the command's height: 75% (the block's default is 100%)
- [ ] skin: Apple — apply its look across the block
