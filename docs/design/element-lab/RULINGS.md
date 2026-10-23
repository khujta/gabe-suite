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
