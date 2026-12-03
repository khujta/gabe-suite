# page — the guide as a narrated page (binding)

> Binding for step 7 of `/gabe-skill-guide`. The page is a recorded narrated explainer on gabe-artifact's engine
> (`../gabe-artifact/references/narration.md`): every rule there binds here. This file adds what a guide's page holds.

The page sells the skill to whoever would use it. It opens on an executive summary of the skill, not of our trial:
what it is here, what it costs at once, then what it does, costs, needs and when. Then it
answers: what can it do, how do I ask for it, where is it strong and what should I watch for, and what waits on the
owner. It shows what a run costs (USD and time by mode, a fee a call, what an install adds to every session); it shows
no check, transcript or log: those stay in `guide.json` and the evidence book, where the host's dashboard reads them.

## 1 · The sections

`guide.py scaffold` writes them in this order, every figure generated from the ledger and, for the inside, from the work
dir's `topology.json` (§1b). It refuses (exit 1, `STOP`) a ledger missing any field a figure needs and a topology that
does not lint; `guide.py lint` applies the same refusals.

| # | Section | Says | Figures (generated) |
|---|---|---|---|
| 1 | At a glance | what it does, what it costs, when you need it, what it needs, what to watch: one cued row each (§1c) | `glance`: the steps in order (the ones tried here under one bracket, the untried dashed under another) · Claude's cost a run as a bar per mode (and one for scale), a fee a call, what an install adds · when (a line, a table of what it reaches, what it is not for) · what it needs · what to watch |
| 2 | What it can do | each capability in a breath, then the author's range | `caps`: a segmented control, one capability a tab, its still (*Try it live* loads the page), its line, its source tag and the ⓘ for the figure's legend · `range` when the ledger lists the author's examples |
| 3 | How to use it | where the asks are in use, then each use with its ask | `uses`: a strip saying where they are in use, then one row a use: its ask with slots the reader types over, Copy (with the reader's words), *See it* (opens its capability), the run that tried it (title, reached, minutes, USD) or its source tag, and what came back |
| 4 | Strong at, watch for | each strength, then each limit with what to put in the ask | `weigh`: two columns, each row naming the build that showed it |
| 5 | How it works inside | when each part reaches the model, then the steps in order with their gates and decisions | `parts`: a floor per moment (every turn, when called, on demand, while it works, in the reader's browser, what it leaves, on disk only), a cube per thing on it coloured by its type, its things beside it in a row per type, the files bar and a filter per type under the floors · `steps`: the steps down a numbered spine, what each does, the gates under it, its decision with the answers one level deeper, a bracket for a loop. Names on the face, every detail in a hover card |
| 6 | Waiting on you | each question and what each answer changes | `waiting`: options naming what they change and who acts, ★ on the recommendation, a note, Copy answers. Dropped once the guide closes (`closed` in the ledger, method §6) |

The header opens on the two labels, the domain (what it works on) and the verb (what it does), and names the skills that
share both; then the promise; then the status labels (*Lab only* and *Not installed*, or *Installed <date>*) with the
verdict and the narration's length; then the cost flags: paid or free and how, Claude a run by mode, a fee a call when
there is one, the time a run by mode, and the tokens an install adds to every session. The page ends on `record`, one line
that says where the builds' checks and logs live.

### 1c · The opening's ledger

`tools/opening.py` draws the header's labels and flags, `glance` and `uses` from these fields; scaffold refuses a
ledger without them. `**bold**` in a text becomes bold on the page, after escaping.

```
status   {stage: lab | installed, installed: a date when installed}
in_use   {where, line}                                  the strip over the asks (cue 1 of uses)
price    {paid, how, fee?, fee_title?, note?, run_note?, modes [{name, sub, per, runs [run ids]}], scale? {compare: a compare label, name, sub}}
rates    {source, date, models {<model id>: {input, write_5m, write_1h, read, output}}, web_search_per_k}   USD per million tokens
glance   {does {flow [{icon, title, sub, tried?}], tried, untried}, costs {data [{icon, text}], data_title?, data_sub?, install [{icon, text}]},
          when {lead, table? {caption, cols [], rows [{name, cells [{ok: true | false | null, text}]}]}, not_for}, needs [{icon, text}], watch [{icon, text}], caption?}
uses[]   … run (the run that tried it), back (what came back)
why      {need, keep (the verdict), line}               kept for the record; the verdict is on the header
```

A run's USD is its `usd_reported` when Claude Code reported one (`guide.py cost … --usd`, from a top-level `claude -p`),
else its tokens at `rates`: new input, the cache written for five minutes and for an hour, the cache read and the output,
plus its web searches at `web_search_per_k`. The rates come from the claude-api skill's pricing table, never from memory,
with its source and date; a run that ran on two models, or whose cache writes are not split, is priced only with
`--usd`. A mode's bar is the mean of its runs; the bars scale to the widest. The steps of `does.flow` tried here come
first, the untried last (two to six steps). The session's tokens are `plugin_footprint.always_on_tokens` when the skill
comes in a plugin, else the listing's (`guide.py footprint`).

### 1b · The topology

`topology.json` in the work dir is the inside's ledger, written by hand from the skill: every node cites a line of the
skill (`src`, `path:line`) and a `quote` found on that line, and `tools/topo.py lint <work>` checks every quote, every id,
every gate at a step and every branch to a step. The files are never typed: `topo.py` counts them by role (entry,
reference, example, library, tool, test, ci, eval, agent, meta, other) and `cost.py` reads the listing's weight.

```
{skill, skill_dir, lead, runs[], gates[], outputs[], needs[], steps[]}
runs     id · name · at (session | build | page | author) · path (a glob of the skill's files) · what · src · quote
gates    id · name · kind (script | judgment | lint | stop | ci) · step (a step's id; none for ci) · when · what · pass · cmd · checks[] · src · quote
outputs  id · name · what · path · src · quote
needs    id · name · kind (runtime | browser | gpu | network | python | skill | file | tool) · when · why · src · quote
steps    id · name · what · src · quote · decision {q, src, quote, branches [{label, to (a step's id | next | stop | end), note, src, quote}]}
```

The two figures are the ones the owner ruled in gabe-lab (`tools/inside.py` says which look is which):
an isometric stack drawn as cubes on plates, the side text at 80 % of the names; an indented outline whose step names
lead, the side text at 85 %. Needs and outputs are dashed: their details are on hover only.

## 2 · The cue numbers each figure carries

A script steps a figure with `[[<fig>:<k>]]` before the word that names part *k* (narration.md §3).

| Figure | `data-k` |
|---|---|
| `glance` | 1 what it does · 2 what it costs · 3 when you need it · 4 what it needs · 5 what to watch |
| `caps` | one per capability: cue *k* selects tab *k* while the voice plays; the reader picks any tab after |
| `range` | one per example, in the ledger's order |
| `uses` | 1 the in-use strip; then each use's card, then each of its slots, in order (a card is lit while the voice is on any of its slots); the voice need not cue every slot |
| `weigh` | the strengths first (1…n), then the limits (n+1…) |
| `parts` | 1 every turn · 2 when called · 3 on demand · 4 while it works · 5 in the reader's browser · 6 what it leaves · 7 on disk only · 8 the files bar and the types |
| `steps` | one per step, in order: cue *k* is step *k* |
| `waiting` | one per question |

## 3 · Writing the scripts

- One script per section in `page/txt/<clip>.txt` (`00-glance` … `05-waiting`); scaffold writes a stub with the section's
  `@fig` lines in place and never overwrites a script. Replace the stub's first line with the paragraphs; keep each `@fig`
  after the paragraph it lands. A figure's cues sit in the one or two paragraphs before its `@fig`.
- 60 to 230 spoken words a section, at most 70 a paragraph, a sentence under 30 words, at most two paragraphs before a
  figure; the movement register: the thing, what it does, what follows.
- The first sentence of «At a glance» is this skill's own: `guide.py lint` refuses one that a sibling guide (another
  work dir beside this one) opens on word for word. Open on what the skill does for the reader, not on the guide.
- Say what the skill does; say a cost only where the glance shows it, once. A number the voice says is a pair,
  `[[n:2026-10-29|October twenty-ninth]]`, and `guide.py lint` refuses a shown number the ledger does not hold (the USD
  and the spans the opening works out are known to it).
- What it can do: one short clause per capability, named as its tab is. How to use it: what to put in each ask. Strong
  at, watch for: each limit with the words that avoid it.
- The last section names each question once and, for each answer, what it changes; it ends on what waits until the owner
  answers (the asks' `waits`, each written as a clause: «Until you answer, » goes before them, their final stop goes and
  a common first word is lowered), never on «nothing moves» when nothing does.

## 4 · The look

Look A, the Blackboard stage of Neo's architecture explainer (3Blue1Brown's ink), set in Computer Modern: scaffold writes `"font": "cm"` in
`narration.json` (the cog's Computer Modern, 17 px, tracking 0; a family the reader picked still wins; the ledger's `font` overrides it). In the dark
theme a black ground and a black stage for the figures that show the skill (`glance`, `caps`, `range`); in the light theme a
white ground and those boards on the page's own card; every other section on a raised band,
captions in Computer Modern (KaTeX's Main cuts, inlined as `"GSG CM"`; `assets/fonts/PROVENANCE.md`). It is the face of
the kit's default skin only: the cog's other skins keep theirs. Components follow the Apple rules: sentence case,
hairlines, translucent fills, concentric radii (12 · 8 · 6), one prominent action a figure, status in a word and an icon.
All of it lives in `assets/guide-page.css` and `assets/guide-page.js`; scaffold copies them into `page/`.

**Light and dark.** Both themes are designed. Each still on a board has a light twin, `<name>-light.<ext>` beside it in
`page/shots/`, captured the same way with the light theme (an anatomy figure: its `-light.html` file or `--theme light`;
a page of the host: its capture tool's light theme), at the dark one's size; scaffold writes the pair and the stylesheet
shows the one that matches the theme on show, and the evidence book lists both. A still with no twin shows in both themes,
which suits a print sheet only. A live page (`Try it live`) opens in the theme on show: scaffold's page.js sets the
figure's `.iso` `data-theme` before it loads and again when the theme changes. The cog gets a **Mode** row (Auto follows
the system, Light, Dark), kept in the browser under `gabe:skill-guide:mode`; inside a host's frame (an Artifact) the row
is left out, because the host's toggle owns the theme there (gabe-artifact's rule for its own cog).

**No region scrolls on its own.** The capability tabs wrap to a second row when they do not fit.
A capability's still enlarges on a click (the kit's zoom), since a page of words is unreadable at board width.

**A live view never scrolls inside the page.** The frame starts at its still's height and, once the page loads,
takes the figure's own height: page.js drops the wrapper's margins and the legend, and an anatomy figure keeps the
width its `.iso-page` rule was drawn for, scaled to the frame (CSS zoom) as its still is, so its corner labels never
run into each other and a pointer still lands on the part drawn under it. Any other page wider than its frame is scaled
to fit the same way, measured once at its natural width with its widest sideways scroller. Nothing scrolls inside the frame, so the
wheel moves the page. The legend goes behind the **ⓘ** beside the action: scaffold reads it from the page
(`figcaption.iso-legend`: each key's swatch, when it is the kit's own, and its label; the caption) into a card that
opens on hover or focus and stays with a tap, closed by a second tap, a tap elsewhere or Escape. It opens upward
when there is no room below. A capability whose page has no legend has no ⓘ.

**Focus** (the dock's button, gabe-artifact 1.10.0) hides every spoken paragraph and what the page marks `data-focus="hide"`:
the lead, the use note and the record line. The labels, titles, figures with their words, captions and the questions stay,
so the page still reads as a sheet of capabilities with the voice off.

## 5 · Build and gates

```bash
python3 <skill>/tools/guide.py cost <work> <run> <agent.jsonl> [--usd N]   # again for a run whose cost has no write_5m/write_1h
python3 <skill>/tools/guide.py scaffold <work>            # page/: narration.json, body.html, page.css, page.js, stubs
python3 <skill>/tools/guide.py lint <work>                # PASS before any recording
<venv>/bin/python <artifact>/tools/narrate-tts.py <work>/page --lint-only
<venv>/bin/python <voice>/tools/voice.py plan <work>/page    # who would read it and what it spends; spends nothing
heavy <venv>/bin/python <voice>/tools/voice.py record <work>/page   # in the background; records only what changed
python3 <artifact>/tools/narrate-build.py <work>/page -o <work>/page/<skill>-guide.html
python3 <skill>/tools/guide.py evidence <work>            # stops on a changed source
heavy node <artifact>/tools/verify-artifact-chrome.mjs <work>/page/<skill>-guide.html
heavy node <artifact>/tools/verify-narration.mjs <work>/page/<skill>-guide.html
heavy node <artifact>/tools/verify-motion.mjs <work>/page/<skill>-guide.html
```

`<artifact>` is gabe-artifact's directory, 1.10.0 or later (Focus, Computer Modern, the pace lint); `<voice>` is
gabe-voice's; `<venv>` holds edge-tts and gabe-voice's providers (narration.md §4). A new page says `"voice": "queue"`
and gabe-voice picks its reader (operator ruling 2026-12-01: everything that does voice goes through gabe-voice);
`scaffold --voice edge:en-US-AndrewNeural` pins one voice of the queue. `voice.py record` takes one of its recording
slots and waits up to 30 minutes for one (exit 75 if none frees), so run it in the background. A page scaffolded before
the ruling keeps its voice and is not moved to the queue (operator 2026-12-03: nothing made before is retrofitted). If it
is ever recorded again, it names that voice by its queue id (`edge:en-US-AndrewNeural`): `narrate-tts.py` refuses a
bare edge-tts name since 2026-12-03, and the clips recorded already stay current under the id. Scaffold again whenever the ledger
changes: the figures follow it; the scripts and the recordings stay unless their spoken words changed.

## 6 · Size and where it goes

A capability with a live view embeds its page once, behind its still, as an `<iframe srcdoc>` loaded on a click: about
the page's own size each (an anatomy figure is 200 to 500 KB). Stills as WebP keep the rest light. The guide is a
standalone file; it is not published unless the owner asks (then `--fragment`, under 15 MB). A host that keeps a
dashboard (a lab's trial card) links the guide's path and reads `guide.json` for its numbers; the ledger is the
interface, the page is not parsed.
