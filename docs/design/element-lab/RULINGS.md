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
