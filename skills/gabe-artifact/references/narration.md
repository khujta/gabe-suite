# narration — the binding spec for H7, engine "recorded" (script v4)

> Binding for a **narrated explainer**, built only when the operator says the word *narrated* (a page is plain by default — `SKILL.md` H7): a page the operator listens to, section by section, in a recorded neural voice. `SKILL.md` (H7) points here;
> `tools/narrate-tts.py` records it, `tools/narrate-build.py` builds it, `tools/clip-recorder.mjs` + `tools/clip-encode.py` make its action clips,
> `tools/verify-narration.mjs` proves it on the rendered page.
> The operator's words behind it (2026-10-04): *"We did this kind of artifact using the GabeArtifact skill. I wanted to update it to generate artifacts
> more similar to this one"* — the reference was a narrated plan page with a dock menu, per-section dropdowns, a player and a word-timed wave.
> And behind v2 (2026-10-05): *"The transcript should be the actual explanation for any given section… we are defining many things in the transcript,
> but we are not chaining them with examples — ideally a GIF of the action happening or an image of the concept."*
> First v1 page: the Tier 3 explainer (gastify, 8 clips, 7:28, 3.93 MB) — chrome 39/39 · narration 41/41 · motion 9/9.
> And behind v3 (2026-10-05): *"The 'before a run,' 'after a run,' and 'after an edit' were kind of following two different lines… The diagram that
> highlights the states one by one… might be a better way"* — and *"integrate the bar for what we are playing… leave the center space to put the bar
> with the reproduction."*
> First v2 page: a project drill-down recap (7 sections, 6:17, 10 action clips, 24 figures, 7.92 MB standalone) — chrome 36/36 · narration 42/42 · motion 6/6.
> The same page rebuilt as v3 (6:25, 32 cues over 7 figures, 8.03 MB) — chrome 41/41 · narration 49/49 · motion 4/4; with Georgia and the
> rest/replay rule (D5, D15) — chrome 44/44 · narration 52/52 · motion 4/4.
> And behind v4: *"Numbers: the page shows them, the voice says them"* — a number is a pair `[[n:shown|spoken]]` (D16).

## 1 · When it applies — and which engine

| Engine | Voice | Text | Use for |
|---|---|---|---|
| **browser** (`references/read-aloud.md`) | the viewer's speechSynthesis voice | generated from the page's data at view time | pages read in place when the operator asks for read-aloud — reports, dashboards, decision pages whose text changes |
| **recorded** (this file) | a neural voice recorded at build — edge-tts, or Kokoro-82M on the machine (§4) | fixed scripts, one per section | explainers the operator asked to have narrated, listened to start to finish — a plan recap, a design walk-through |

A page carries one engine, never both. The recorded page marks itself `nav#dock[data-narration="recorded"]`; `verify-read-aloud.mjs` SKIPs it by
that mark and names this gate instead. **Nothing is narrated by default: a page is plain unless the operator says the word *narrated*** (`SKILL.md` H7). When one is asked for, the engine is recorded,
written as a standalone file (`SKILL.md`, "Two outputs, one kit"); the browser engine is added only when the operator asks for read-aloud.
Everything H1–H6 says still binds.

## 2 · The work dir

A project explainer lives in the project, gitignored: `.kdbp/explainers/<slug>.html` beside its work dir `.kdbp/explainers/<slug>/`, so the next
explainer starts from the last one's capture script and furniture.

**The worked example** is `examples/narrated-mini/` in this skill — three sections, one cued figure each, mp3 committed. Build it to see every
part of this reference at once, and to have a page the gates must pass: `narrate-build.py <skill>/examples/narrated-mini -o /tmp/mini.html`.
Copy it as the starting work dir of a new explainer when no earlier one exists.

```
.kdbp/explainers/<slug>/
  narration.json    the config (below)
  body.html         the header, one section skeleton each, and the figure blocks — placeholders, no audio, no dock
  txt/<clip>.txt    one script per section: the section's content, paragraphs and figure markers (§3)
  mp3/              written by narrate-tts.py: <clip>.mp3 · <clip>.words.json · <clip>.src.sha256
  clips/            action clips, H.264 MP4, written by clip-encode.py (§9)
  shots/            stills, JPEG
  capture/          the Playwright script that records the clips and stills against the dev server (§9)
  page.css          optional — the page's own furniture
  page.js           optional — the page's own animations (§10)
```

```json
{
  "title": "Tier 3 Operability",            // the <title>: a name, two to four words
  "slug": "tier3-operability",              // output file name
  "description": "…",                       // optional — the standalone <meta name="description">
  "lang": "en",                             // optional — the standalone <html lang>
  "voice": "queue",                         // a new explainer: gabe-voice picks the reader from the operator's queue (below)
                                            // — or any edge-tts voice, or "kokoro-82m:<name>", the local engine (§4)
  "rate": "+4%",                            // edge-tts: a percentage · Kokoro: a speed, "1.0"
  "icons": { "name": "<svg inner markup>" }, // optional, beyond the builder's ~47 Lucide icons
  "ui": "es",                               // optional — the dock's own words: a kit set, or a map of texts (below)
  "sections": [
    { "id": "plan", "clip": "00-plan", "menu": "Plan", "title": "The plan in one minute", "icon": "map" }
  ]
}
```

`id` is the section element's id · `clip` names the script and the audio · `title` is what the sections menu and the player show · `icon` leads
the menu row and the player's title, on the section's own tone. `menu` (a one-word label) is read by nothing since the one-bar dock (§6, D11);
an old config may keep it.

**`ui` — the page's own words** (1.10.0, KIT-7). Everything the kit writes on the page beside the script — the dock's names and hovers, the
player's idle line, the listen rows, a still's or a clip's caption hint, the next buttons, the runtime words — is English unless `ui` says
otherwise; before 1.10.0 it was English always, so no explainer could be in Spanish. `"ui": "es"` takes the kit's set `assets/ui.es.json`;
a map overrides texts one by one (`"ui": { "idle": "…" }`) over the English. The builder refuses a text it does not have (and lists the 39 it
has), an empty one, and a placeholder the text is never given (`row_play_aria` takes `{t}` and `{d}`; `idle` takes none). `lang` stays its own
field: it sets `<html lang>`, `ui` sets the words. The cog's panel is the chrome kit's and stays English.

## 3 · The script (v2, cues v3, numbers v4) — the section IS its script

One line per spoken paragraph. Between paragraphs, the figures that land the idea just spoken:

```
Open a tick, and the panel now lists the distinct paths its requests took, each with its fate, its time and its exact share.
@vid clips/stories-open.mp4 | <b>Open tick 50, scroll its paths.</b> 14 distinct paths; the rare timeout row survives at 1 in 667.
A path names its blocks by vendor, and numbers repeated ones, so three app servers read as number one, two and three.
@img shots/p4-panel.jpg | <b>The top of the panel.</b> The three app servers #1, #2 and #3.
The shares are exact, not sampled. They add up to the whole tick.
@fig paths
```

| Marker | Places | Caption |
|---|---|---|
| `@vid <path> \| caption` | an action clip (§9): muted, looping, played while in view, enlarged on click | after the `\|` — markup allowed; digits allowed (it is never spoken) |
| `@img <path> \| caption` | a still, enlarged on click | same |
| `@fig <id>` | the block in `body.html` between `<!-- fig:<id> -->` and `<!-- /fig -->` — a widget, a table, a chart | inside the block, as its own `<figcaption>` |

**A figure lands the paragraph before it.** The builder ties it to that paragraph (`data-p`) and the page makes it **live** while the voice is in that
paragraph (§7). So the order is always: say the idea, then show it. A figure before the first paragraph has nothing to land.

**What earns a figure:** a paragraph that names a control, a panel, a state or a number the reader has not yet seen. An action — a click, a drag,
a panel opening, a value changing — is a clip; a state is a still; a relation, a sequence or a formula is a widget. A paragraph of pure connective
tissue ("two items stay open") may stand alone; three in a row is a section that has stopped showing.

Lint in `narrate-tts.py`. Errors — nothing is synthesized while one stands:
- **a digit in the spoken text** — write the number as a pair, `[[n:600|six hundred]]`: the page shows the left side, the voice says the right (*six hundred seconds*, not *600 s*). A digit outside a pair is refused, and the right side of a pair obeys every spoken-text rule here;
- **a symbol, path or code fragment** — `` / \ ` _ { } < > | # @ = * ~ ^ $ % + ``;
- **a typographic symbol the voice skips or misreads** — `→ ← · … &`;
- **an unknown marker** — a line starting `@` that is not `@img`, `@vid` or `@fig`.

Warnings — rewrite unless there is a reason:
- a sentence over 30 words (the register's aim is 25);
- a paragraph over 70 words (it is one idea the reader holds until its figure lands);
- three paragraphs in a row with no figure between them;
- a script with no figure at all;
- a script outside 60–230 spoken words (about 25 s to 1.5 min — longer wants a split);
- a clip whose first step comes more than 4 s after its figure goes live — live from the first word of the paragraph before its `@fig` line,
  or of the cue's own paragraph when that one comes first: the reader watches a still picture while the voice explains;
- a step that starts less than 1.5 s after the step before it, any figure, in the same clip — the shortest action a step is given; one
  sentence per step.

The two pacing warnings are timed on `mp3/<clip>.words.json`, through the builder's own tokenizer and aligner, while the recording still spells
at least 95 % of the script's words (cues are never spoken, so moving one keeps a recording current); before a recording, or once the words
have changed, they are estimated at 2.8 spoken words a second (recordings measured 2.5–3.5) and say so. The lint's last line counts both —
`pace measured on the recording for N, estimated for M`.

### Cues (v3) — the voice steps a figure

A widget that animates on its own clock beside the voice makes the reader follow two lines. A **cue** ties a part of a figure to the word that
names it instead:

```
There are two sources, and three moments decide which one answers. [[src:1]]Before a run there are no numbers yet, so the catalog
estimate answers. [[src:2]]After the run, the last run answers, at the tick the canvas shows. [[src:3]]After an edit, that run no longer…
@fig src
```

- `[[fig:k]]` sits before a word, alone or glued to it; the builder puts `data-cue="fig:k"` on that word. It is never spoken and never hashed — a
  cue-only edit does not re-record.
- The figure's parts carry `data-k="k"` (or a list, `data-k="1 5"`, for a part named twice). As the voice passes each cue, the figure takes that
  step: parts naming it read `data-at="now"`, parts named earlier `past`, parts not yet named `next` (dimmed). Style the three in `page.css`.
- **At rest the figure shows whole** — its final frame — whenever no clip is current: never played, stopped, or ended. **When its clip starts it
  resets to its first frame** — step 0, every part `next`, a moving stage empty — and the cues step it from there; a pause holds the step
  (operator 2026-10-05: *"when we play the transcription, it should reset to the original state"*). A reader without audio loses nothing.
- Steps are state, not motion: they hold under reduced motion and Motion: Paused, because they are what the voice is pointing at.
- Do not nest `data-k` parts — the dim compounds.

**What a cued figure is for.** It encodes — an icon and a colour per kind, a bar per share, the app's own status colours on a dot — and the cues walk
the reader through that encoding in the voice's order. A generic table or a row of identical cards does not earn a figure: write it as text.

Lint adds three errors: a malformed `[[`…`]]`; a cue naming a figure this script does not place with `@fig`; a cue closing a paragraph (it would name
no word). The builder adds a fourth: a cue step no `data-k` in the figure's block carries.

### Numbers (v4) — the page shows them, the voice says them

A number in a script is a pair, `[[n:SHOWN|SPOKEN]]`:

```
The panel lists [[n:10,407|about ten thousand]] requests, and [[n:3|three]] of them timed out.
```

- The page shows the left side (digits, commas, `%` and the like are fine there); the recording speaks the right; the reading wave lights the shown number for
  the whole spoken span. A page paragraph never spells out a number the reader needs to see — show the digits through the pair.
- The builder renders a pair as ONE word span, `<span class="w n" data-say="about ten thousand">10,407</span>`, timed at its first spoken word, and aligns the
  boundaries over the spoken words, so `words.json` is unchanged in shape and `narrated.js` needs nothing. A script with no pair builds byte-identical to v3.
- Only the spoken side is spoken, counted (the 60–230 words, the sentence and paragraph lengths) and hashed, so turning a spelled number into a pair — or
  editing the shown side — re-synthesizes nothing.
- Lint adds four errors: a malformed or unclosed pair (both sides filled, no pair inside a pair, a closing `]]`); a pair whose shown side holds no
  digit (a word needs no pair); two pairs glued together (`]][[n:` would speak as one run-on word — put a space between; a cue's `]]` before a pair
  is not glue: `[[parts:1]][[n:3|three]]` is a cue landing on the pair, since a cue lands on the token after it); and the figure id `n`, which is
  reserved (`[[n:3]]` is not a cue, and `@fig n` is refused). A digit or a symbol on the spoken side fails the ordinary spoken-text rules above, naming
  the clip and the paragraph. The builder stops on the same malformed, unclosed or glued pair.
- Cues may sit beside a pair, never inside it.

The visible page keeps its real numbers, ids and merges — in captions, figure blocks and the header. **Every number the page states about the
narration is generated**: `{{RUNTIME}}`, `{{CLIP_COUNT}}`, the durations — never typed. A number the script states is the exception that proves the rule: it
is typed once, as a pair (`[[n:3|three]]`), and the page shows the digits while the voice says the words.

## 4 · The pipeline

One clip at a time, one heavy job at a time (the WSL2 rule).

```bash
# once per machine — the system edge-tts answered 403; 7.2.8 in a venv works
python3 -m venv <scratchpad>/tts-venv && <scratchpad>/tts-venv/bin/pip install -q edge-tts==7.2.8

<scratchpad>/tts-venv/bin/python <skill>/tools/narrate-tts.py <workdir> --lint-only   # rules only
<scratchpad>/tts-venv/bin/python <skill>/tools/narrate-tts.py <workdir> [clip …]       # record
python3 <skill>/tools/narrate-build.py <workdir> -o <out.html>                          # build — standalone
python3 <skill>/tools/narrate-build.py <workdir> -o <out.html> --fragment               # build — Artifact form
```

`narrate-tts.py` speaks only the paragraph lines — never an `@` line — through the Python API with `boundary="WordBoundary"`: one event per word,
offsets in 100 ns ticks (÷ 1e4 → ms). The CLI's subtitles give sentences only. It encodes mono 48 kbps with ffmpeg, retries three times, and checks
that the voice spoke as many words as the script holds (tolerance max(2, n/50) — a hyphenated compound may speak as two; a pair counts as its spoken
side). An unchanged script, voice and rate skips (`mp3/<clip>.src.sha256`) — a figure-only edit does not re-record, and neither does a change to the shown
side of a pair; `--force` does. A recording that fails its word check loses its stamp, so the next run records it again (1.9.0 kept the old
stamp beside the failed recording and skipped it as current). Exit 0 ok · 1 lint or word mismatch · 2 could not run.

**The local engine** (1.10.0, KIT-6). edge-tts answered 403 on 2026-10-12, with 7.2.8 already the last release; `narrate-kokoro.py` records the
same three files with Kokoro-82M (Apache-2.0) on the machine, and imports `narrate-tts.py`'s lint, spoken text, stamp and pacing unchanged. A
page names its engine through its voice: `"voice": "kokoro-82m:af_heart"`, `"rate": "1.0"` (a Kokoro speed; the name's first letter is
Kokoro's language — `a` American English, `b` British, `e` Spanish, …). Each tool refuses the other's voice, so one engine records a page.
Word timings come from Kokoro's duration predictor (token `start_ts`/`end_ts`, already scaled by speed), regrouped on the script's spaces, so
each `words.json` entry is one script word and the count check is exact; untimed tokens (punctuation alone) take the gap between their
neighbours. Paragraphs are joined by 0.55 s of silence, Kokoro's 510-phoneme chunks by 0.12 s. Inside GPT-2 was recorded this way: 100 % of
its words aligned, and an independent Whisper transcription of eight clips heard 3.4 % of words differently, almost all number normalisation.

```bash
# once per machine — torch from the user site, so the venv reuses it
python3 -m venv --system-site-packages <scratchpad>/kokoro-venv
<scratchpad>/kokoro-venv/bin/python -E -P -m pip install kokoro soundfile
<scratchpad>/kokoro-venv/bin/python -E -P -m spacy download en_core_web_sm
cp -r <scratchpad>/kokoro-venv/lib/python3.12/site-packages/espeakng_loader/espeak-ng-data <scratchpad>/esd   # a short path

HF_HOME=<weights dir> <scratchpad>/kokoro-venv/bin/python -E -P <skill>/tools/narrate-kokoro.py <workdir> [clip …] --espeak-data <scratchpad>/esd
```

Three traps, each of which cost a run. `-E -P`, never `-I`: torch lives in the user site, which `-I` switches off (`-P` still keeps the cwd
out of the import path). espeak-ng holds its data path in a 160-byte buffer: inside a scratchpad venv the path runs past it, espeak falls back to
its compiled-in path and the process dies on `phontab: No such file or directory` without flushing stdout — hence `--espeak-data` with a copy
at a short path. The weights are never shipped: Kokoro fetches `hexgrad/Kokoro-82M` into `HF_HOME` on its first run.

`narrate-build.py` pastes the kit's three blocks, injects `assets/narrated.css` (+ `page.css`) before the cog's CSS, generates the dock, lifts the
figure blocks out of `body.html`, fills the placeholders, places every figure after its paragraph, aligns every script word to a boundary, embeds
the audio, clips and stills as base64 `data:` URIs, and appends `assets/narrated.js` (+ `page.js`). Standalone, it writes the doctype, `<html lang>`
and a `<head>` with charset, viewport, `color-scheme: light dark`, the title and the description. It dies on an unfilled placeholder, a section with
no listen row or script, an `@fig` with no block, a block no script places, a block defined twice, an unknown marker, an unknown extra font, or —
with `--fragment` — a page past 15 MB.

## 5 · Placeholders in `body.html`

| Placeholder | Becomes |
|---|---|
| `{{ICON:name}}` | an inline Lucide `<svg>` |
| `{{LISTEN:clip[:label]}}` | the section's listen row: play pill, seek bar, time |
| `{{TX:clip}}` | the script — every paragraph shown as `<p data-p>`, every word a `.w` span (a number pair is ONE `.w.n` span: the shown number as its text, the spoken words in `data-say`); every figure placed after its paragraph as `<figure class="fig" data-p>` |
| `{{NEXT:id}}` | the section foot: "Next: <the next section's title>"; the last section gets "Back to the top" |
| `{{IMG:path}}` | a file under the work dir as a `data:` URI |
| `{{RUNTIME}}` · `{{CLIP_COUNT}}` | "about 6½ min" · the clip count |

A section is `<section class="sec" data-sec="N" id="<id>">` with a `.sec-head h2` led by `{{ICON:…}}` (H5, H6), then `{{LISTEN}}`, `{{TX}}` and
`{{NEXT}}`. Its figure blocks may sit anywhere in `body.html` — the builder lifts them out — but keep each beside the section that places it.

A widget block is `<div class="widget panel">…</div><figcaption>…</figcaption>`: `.panel` is a hairline frame — no accent rail (H5, retired
2026-10-05); the chrome gate fails one. `.wide` on the widget lets it take the full column instead of the widget measure (H1). Parts a script cues
carry `data-k` (§3, cues).

## 6 · The dock — one bar

One sticky `nav#dock` at the top of the flow, never fixed. Since v3 it is **one row** that carries the cog as well (operator 2026-10-05:
*"integrate the bar for what we are playing… with the configuration"*), so nothing on the page is fixed at all (H2).

- **Left · the sections menu.** One button — a list icon, the reader's place (`3 / 7`), a chevron — opens a panel listing every section: its icon on
  the section's own tone, its title, its duration, and a play button for its audio. Focus moves in; the arrow keys walk the rows; Escape (focus back),
  an outside click or opening the cog closes it. The scrollspy marks the row in view (`data-current` + `aria-current="location"`) and the button counts
  it; the row playing shows a pause icon.
- **Left · Play all and Next** — icons only, each named on hover (`title`) and to a screen reader (`aria-label`). Play all chains to the end and turns
  into pause while it runs; Next scrolls to the following section.
- **Centre · the player.** Start over · previous · play/pause · next | what is playing — the section's icon on its tone, its title, the time — over the
  seek bar | restart this section · stop · speed (1 → 1.15 → 1.3 → 0.85, saved as `gabe:narration:rate`).
- **Right · the cog**, the kit's own, riding in the bar; its panel drops under it.
- **Its words are the page's** (`ui`, §2). The builder writes each in the page's language, and the idle line twice: as the title's text and
  as `#pl-title[data-idle-text]`, the line the engine paints whenever nothing is loaded (on arrival, after Stop); `#player[data-idle]` says whether anything is loaded (the builder
  writes `true`; 1.9.0 left it unset until the first play, so the idle line was not muted on arrival). The gate asks "is nothing playing"
  through those two, never through an English sentence.
- Under 980px *start over* and *restart* leave the bar (the menu's first row and the previous button cover them). Under 640px the bar takes two rows:
  menu · Play all · Next … cog, then the player, with the title on its own line and the time beside the seek bar. A jump parks the section below the
  dock: `--dock-h` is measured (ResizeObserver) and `.sec { scroll-margin-top: calc(var(--dock-h) + 14px) }`.
- **The last section reaches the dock too.** A short last section on a short page cannot scroll up there — it lands mid-screen, the counter names
  the section above it and Play starts that one's clip (the worked example failed three checks on exactly this). The engine measures what the page
  lacks below the last section and grows its end by that much: `--tail` on `.artifact-page::after`, re-measured a frame after the dock or the page
  resizes (resizing inside the ResizeObserver callback itself is a loop error).

## 7 · The audio engine (`assets/narrated.js`)

One `Audio()` for the page. Play on a section loads its clip, applies the rate (after every `load()` — a new source resets it), and paints every
view of the state: listen rows, the menu's rows, the player's icon, tone and title. `ended` plays the next clip and scrolls to it when the chain is on (Play all, Start over).
Space on the page body toggles. The page seam `window.__narration` (below) is what the gate and a page's own `page.js` use;
`state().live` names the live paragraph as `<clip>:<p>`, `state().steps` the step each cued figure shows.

**The seams** (1.10.0, KIT-4). What a page's own code or a tool outside the kit may lean on; anything else — function names inside
`narrated.js`, the dock's inner markup, a section row's `.seek` and `.play` — can change in any release, and code that drives those breaks
silently (Inside GPT-2's jump buttons faked a row's `input` event, at a thousandth of the clip, until 1.10.0).

| Seam | What it is | Direction |
|---|---|---|
| `window.__narration` data | `ORDER` (clip ids in page order) · `DURS[clip]` (seconds) · `TIMES[clip]` (ms per word) · `CUES[clip]` (`{ i, fig, k }`) · `state()` (`{ clip, chain, here, rate, live, steps }`) · `audio` (listen to its events, read `currentTime` and `paused`) | read only — never set `audio.src` or `audio.currentTime`: the dock, the rows, the wave and the cues would not hear it |
| `window.__narration.seekTo(clip, t[, { play: false }])` | moves the voice to *t* seconds on that clip's clock; loads the clip and plays unless `play` is `false`; a Play all chain survives a move inside the clip it is playing and ends on any other, as with the row's own seek bar; returns `false` for an unknown clip or a bad time | page → kit |
| `window.__narration.pause()` | pauses, if anything plays | page → kit |
| `narration:follow` event, `{ detail: { fig } }` on `document` | holds that figure for the follow (§7, the figure follow) | page → kit |
| `data-follow-box` · `data-follow-skip` | name a figure's frame for the follow | page → kit |
| `data-fx` + `window.FXREPLAY[slug]` · `data-k` parts + `[[fig:k]]` cues | a stage the kit replays and rests; the parts a cue steps (H4, §3) | page → kit |
| `data-step` on a cued figure · `data-at` (now · past · next) on its parts · `data-live` on a figure | what the engine is showing | kit → page (read) |
| `narrate-build.py --icons` | the kit's icon map as JSON (name → Lucide inner SVG) | kit → tool |
| `narrate-build.py` as a module: `ICONS`, `chrome_blocks()` | the icon map and the chrome blocks 1–3 (gabe-ux imports both) | kit → tool |

The gate drives the two verbs (§11, group 3) and the battery fires when `seekTo` ignores its time; `--icons` is one of its fast checks.

**Live figures.** Each frame the engine finds the paragraph under the voice. When it changes, every figure tied to it gets `data-live="true"` and
every other figure loses it; a live clip restarts from its first frame, and a live widget replays each `[data-fx]` stage inside it through
`window.FXREPLAY`. The page follows the voice — it scrolls the live figure into view — unless the reader scrolled in the last five seconds
(`FOLLOW_QUIET`): a reader who went looking for something keeps their place. The reader's hand is the reader's own input — a trusted
wheel, touch or scroll key (`isTrusted`); a wheel the page dispatches is not a hand (1.10.0: 1.9.0 heard any wheel, and Inside GPT-2 kept the
follow quiet by dispatching one every 400 ms). Under reduced motion or Motion: Paused a figure still goes live (the
outline), but nothing restarts. A **cued** figure (`data-cued`, §3) neither outlines nor replays when it goes live — its parts carry the voice.

**The cue engine.** At load the engine reads every `data-cue` word into `CUES[clip]`. Each frame it takes the word under the voice and, for each
figure the clip cues, the last cue at or before it: that step goes on the figure as `data-step`, and every `[data-k]` part gets `data-at`
now · past · next. While a clip is current, every figure it cues sits on step 0 (every part `next`) until its first cue; with no clip current —
stopped, ended, never played — every figure loses both and shows whole.

**The figure follow** (1.10.0, KIT-3). A cue names the figure the voice is on, and the page keeps *that figure* in view — not only the figure
tied to the paragraph under the voice. A figure can be placed by one paragraph and stepped by the next (nine of Inside GPT-2's eleven clips do
it), and the paragraph follow, which moves only when the paragraph changes, left such a figure off screen while the voice stepped it.

- **Hold.** When the last cue the voice has passed changes to one of step 1 or more, its figure is *held*: a cue crossed in playback always
  takes the hold; a seek that lands past a cue takes it too, unless the page asked for a figure of its own in the last 3 s (below); a seek
  that lands before every cue of the clip lets go. While a figure is held the paragraph follow yields — a figure the voice is stepping outranks
  its paragraph.
- **Place.** On the frame a figure takes the hold, then four times a second, while the audio plays and the reader's hand has been still for five seconds, the held figure's **frame** —
  every `[data-follow-box]` inside it, or else the widget's children less its `figcaption` and any `[data-follow-skip]` (a step list, a pan
  hint), or else the widget — goes under the dock: whole when it fits between the dock and the window's foot, its top at the dock + 12 px when it
  does not. A frame already in place is left alone; a figure on step 0 (waiting) is never moved; a move waits 0.9 s for the last to settle.
  The first check is not throttled: the page starts moving as the voice names the part. A quarter-second late start let a click aimed
  at a figure's own button land on the dock, the frame sliding under it (Inside GPT-2's formal grid at 390 px, 2026-10-20).
- **Release.** A second and a half after the voice passes the held figure's last cue in the clip the hold ends; if the paragraph changed
  meanwhile, the paragraph follow catches up. A clip change, or stop, ends it too.
- **A page asks; it never fakes a hand.** `document.dispatchEvent(new CustomEvent("narration:follow", { detail: { fig: "<data-fig>" } }))`
  holds that figure (a jump button, before it calls `seekTo`). The data on `window.__narration` stays read-only (the seams, above).

**Clips on the page.** Every `@vid` is muted, looping and `playsinline`; an IntersectionObserver plays it while it is in view and pauses it when it
leaves. Motion: Paused pauses every clip. Under reduced motion a clip never plays: it rests on its last frame — the finished state — with native
controls, so the reader can still run it by hand. A click on any clip or still opens it in `dialog#zoom` at full size; Escape or a click closes it
and focus returns to the figure.

## 8 · The reading wave

The wave lights the word under the voice and its neighbours, a crest that moves with the speech. A number pair is one span, timed at its first spoken word, so the shown number stays the crest for the whole of its spoken words.

- The centre word is a fractional index, binary-searched in the clip's onset times each frame.
- Each word within ±4 of the centre gets a weight `w = exp(−(j − c)² / (2 · 0.9²))`, set as `--w` on the word.
- `.w` draws the weight as `-webkit-text-stroke: calc(var(--w) * 0.8px)` and a `color-mix` toward `--ink`.
- Only the script's words are words: the engine times `.tx > p > .w`, and the stroke rule is `:where(.tx > p) > .w` (the specificity of a bare
  `.w`). A figure that reuses the class for its own labels sits at `.tx > .fig`, outside that scope, so it never shifts the timings — the 1.8.0
  engine read every `.w` in the clip, so past a figure the wave lit a word behind the voice, one place behind for every label before it.

**ONE copy of each word.** A stroke never changes a glyph's advance, so nothing reflows. Never cross-fade a regular and a bold copy: in a
proportional face the two read as two words.

Under reduced motion or Motion: Paused, the wave narrows to the current word alone — the reading position stays, the movement goes.

## 9 · Action clips (`tools/clip-recorder.mjs` + `tools/clip-encode.py`)

A clip shows the app doing the one thing its paragraph says — a click, a drag, a panel opening — in a few seconds, then rests on the result.

**Record** from a Playwright test in `capture/` against the dev server, one test per clip so a bad one re-records alone
(`npx playwright test -c capture/capture.config.ts -g "<name>"`; the config's `outputDir` sits outside the repo):

```js
import { installCursor, glide, tap, park, startClip } from "<skill>/tools/clip-recorder.mjs";
await installCursor(page, { titles: true });     // before goto; titles paints `title` tooltips, which a screencast never shows
const rec = await startClip(page, "room-open", FRAMES);
await tap(page, page.getByTestId("sim-open-tick"));   // the drawn cursor glides there and rings on the press
await rec.stop(await cropAround(page, [button, panel], 10));
```

- Frames come from CDP `Page.startScreencast` (JPEG q85, every second frame), each with its real timestamp — Playwright's own `recordVideo` is VP8 at a
  fixed bitrate and blurs 12px UI text.
- **Record at deviceScaleFactor 1.** Headless Chromium's screencast arrives at CSS-pixel size whatever the DPR; a page shows a clip at its own size.
  (A clip whose frames really are 2× — clip-encode prints the scale — is named `<name>@2x.mp4`, and the builder halves it.)
- **Crop around the pressed element and what it opened**, with 10px of air, ≤ ~1240px wide. Take the pressed element's box **before** the click — a
  panel opening can move it.
- **Hover the element that owns the title you mean.** With `titles: true` the cursor paints the nearest `[title]` under it; a child with its own title
  (a select inside a card) wins, and the clip explains the wrong thing.

**Encode** one clip at a time, then delete its frames once the clip is good:

```bash
python3 <skill>/tools/clip-encode.py <frames>/room-open clips/room-open.mp4 [--speed 2] [--crf 24]
```

Each frame holds for its real on-screen time; the first holds 0.5 s longer (lead) and the last 1.8 s (hold), so the loop rests on the finished state.
H.264 `slow`, CRF 24, 30 fps, yuv420p, faststart, no audio. `--speed` plays the action faster than it was recorded — for a step where the app is slow
(a slider drag re-renders on every step) — while the lead and the hold keep their length. Aim for 6–15 s on the page; the recap's ten clips run
6.7–14.6 s, three of them sped up (×1.3, ×2, ×2.5).

## 10 · Page animations on a narrated page

H4 binds as everywhere, with two additions:

- **Rest on the finished frame.** With no clip current a stage shows its finished state and holds still — it never animates on load, nor when it
  scrolls into view (operator 2026-10-05: *"when we are not reproducing transcriptions, they should go to the final state, ending the animation,
  not at the beginning of the animation"*). A stage dimmed or empty while it waits is what a thumbnail and a skimmer see.
- **The voice and the picture move together** — through cues and live figures (§7), never on a figure's own timer. A figure the voice walks
  through is cued, and has no animation of its own: the steps are the movement. A stage that genuinely moves (bars filling to their shares)
  follows its figure's `data-step`: none → the finished frame · `0` → the first frame (play just started) · `k` → step *k*, animated. A replay
  through `FXREPLAY` runs from zero at rest and re-applies the step on a stepped figure, so it never runs ahead of the voice. A widget that replays on a clock
  beside the voice (the v2 recap's timeline and moments) is the defect v3 removed; so is a `page.js` that replays a whole section when narration
  starts it (v1).

`window.FXREPLAY[slug]` and `window.__rebuildMotion` are the H4 contract unchanged. The portable worked example is `examples/narrated-mini/page.js`
(one stage, `meter`, ~25 lines: a `MutationObserver` on its figure's `data-step`, `rest()` at load); the drill-down recap's `page.js` (`paths`) is
the full-size one.

## 11 · The gate (`tools/verify-narration.mjs`, 58 checks, real audio: 29 s on the worked example, 142 s on Inside GPT-2 — 2026-10-20)

Chromium runs with `--autoplay-policy=no-user-gesture-required` over a local http server. Five groups:

1. **Structure** — no console errors; the hook exists; the dock is sticky, nothing on the page is fixed and the cog rides in the dock, the dock's
   controls end before it; **the dock says nothing is playing in the page's own words** (`#player[data-idle]`, and the title equal to
   `#pl-title[data-idle-text]` — 1.10.0, KIT-7); one iconed, playable menu row per clip; the menu hidden; Play all and Next named icons; every clip has a duration, a
   listen row and its script; **every section lands its script on at least one
   figure**; one rising timing per word; no digit or symbol in the spoken text (a number pair is read by its spoken side, `data-say`); every number the page shows carries the words the voice says (the shown side holds a digit, the spoken side is non-empty with no digit or symbol); `--dock-h` and the scroll margin agree; the next-button chain ends
   at the top; no sideways scroll at 1280px; **at rest a moving figure shows its finished frame and holds still** — each stage sampled at uneven
   gaps, then replayed through `FXREPLAY` and left to settle: the settled frame must be the frame it rested on. A frame is every element's size,
   computed transform, opacity, dash-offset, colours, fill and stroke, a path's `d`, a shape's `points`, and the stage's text — the same channel
   lists the motion gate reads (1.10.0). The 1.9.0 frame read size, opacity, transform and background only: a line drawn by `stroke-dashoffset`
   could rest undrawn, or stop half-drawn, and pass.
2. **Sections menu** — focus moves in; the arrows walk the rows; Escape returns focus; an outside click (in the left gutter — the page centre can sit
   under the open menu) closes it, and so does opening the cog; a row lands its section under the dock once the smooth scroll settles; the scrollspy
   marks it and the button counts it (`3 / 7`); Next goes to the following section — from the section under test, or from the one before it when
   that is the last, so the check runs on every page of two sections or more (the 1.8.0 gate dropped it, unreported, when the section under test was
   the last: 52 checks on its own three-section example, reported green).
3. **Player** — play starts the section in view and names it; **the figure tied to the paragraph under the voice goes live, and only it**; the wave's
   top word sits within ±2 of the timed index with 2–9 words lit, drawn as a stroke on one copy; **the wave stays on the voice past a figure** —
   seeked into the first paragraph that follows a figure, the top word is still within ±2 (a figure's own `.w` is not a word, §7); dock seek, row seek, restart, speed (persisting
   into next), previous, Space; Motion: Paused narrows to one word; **a cue word steps its figure** — seeked through a section bar to a cue of step
   2 or more, clear of the next cue, the figure shows that step with its part *now* and an earlier one *past*; **play resets a cued figure to
   its first frame** — a clip played from its start shows a figure cued more than 2.5 s in on step 0, every part waiting, its moving stage off the
   finished frame (a figure with a stage is preferred; the stage is measured paused and centred, where its finished frame was — measured wherever
   the voice had scrolled the page, a rounded size could differ and pass a stage still on its finished frame, 1.10.0, KIT-7); stop clears the clip, returns every figure whole and **every moving figure to its
   finished frame** (each stage measured centred in view, where its rest frame was, and the page put back: a part's rounded box can differ by a
   pixel far below the window, 1.10.0, KIT-4); start over and Play all chain; **the page brings the figure the voice steps into view** — paused 1.1 s before a cue of
   step 1 or more (a figure placed by another paragraph preferred), the figure scrolled off screen, then played: once it shows that step its
   frame sits between the dock and the window's foot; **only the reader's own hand holds the follow** — the same pass with a wheel the page
   dispatches still brings the figure, and with a real wheel the page stays where the reader left it (1.10.0, KIT-3; the 1.9.0 kit failed both on the
   worked example: the frame stayed above the window, from −270 to −126 px); **a page moves the voice through the seam** — on a clip other than
   the one loaded, `seekTo(clip, t)` at 40 % lands within 0.3 s of *t* and plays, the wave on the voice and the dock naming it; `pause()` pauses;
   `seekTo(clip, t, { play: false })` at 70 % moves there without playing; an unknown clip returns `false`; under Play all, a move inside the
   playing clip keeps the chain and a move to another clip ends it (1.10.0, KIT-4).
4. **Reduced motion** — exactly one word lit.
5. **Phone (390px)** — no sideways scroll; the dock ≤ 30% of the screen; no dock control overlaps another, and no dock button spills out of its own
   box; what is playing keeps ≥ 120px; the menu opens inside the screen; nothing in the dock (the cog's panel aside — chrome), the script, listen
   rows or section foot under 12px.

**A check the page cannot answer says so.** Five checks need a second section — the arrows walking the rows, Next, next, previous, and Play all
chaining — and on a page of one they print `SKIP` with the reason; a page with no paragraph after a figure skips the past-figure check the same way,
and a page too short to scroll a cued figure off screen skips the two figure-follow checks. A SKIP is never counted as passed: the worked example
cut to one section reads `51/51 checks passed, 7 skipped (each SKIP line says why)` (measured 2026-10-21; this line said 49/49, stale since KIT-4). The 1.8.0 gate, on the same
one-section page, reached for a second section's seek bar and stopped INCOMPLETE 30/31 — a page of one section could not pass it at all.

A run that crashes prints `INCOMPLETE n/m` and exits 2 — never a pass. **Fire-proof:** with the `[hidden]` rule stripped (the v1 defect —
`.dd { display:flex }` beats `hidden`, every dropdown renders open) the v2 gate failed three checks and stopped INCOMPLETE 13/16. With the phone's
`.dock .toc-btn { width: auto }` stripped (the v3 defect — a 32px square squeezed "3 / 7" under Play all) the gate fails one check, *toc-btn spills
29px*; a box-overlap test alone passed it, because the button's box never touched its neighbour, only its text did.

**The battery** `tests/narration/run.sh` keeps that proof standing: it builds the worked example and requires the gate SILENT on it and FIRING on
fifteen mutations — the menu shipped without `hidden`, the phone's `.dock .toc-btn { width: auto }` stripped, every `data-cue` removed, the `--tail` rule
removed, the dock made fixed, play without the step-0 reset, a widget that animates when scrolled into view, a widget resting on its first
frame, a shown number that lost the words the voice says, a shown number whose spoken words are empty, the engine's word selector widened back
to every `.w` in the clip while a figure carries `.w` labels of its own, and a stage resting on a line its replay draws but left undrawn
(`stroke-dashoffset`; the 1.9.0 gate passes it), the engine's figure follow cut, the reader's hand widened back to any wheel
(a wheel the page dispatches holds the follow — the door Inside GPT-2's `hush()` used), the page seam's `seekTo` cut back to load-and-play, and the seam ending a Play all on a move inside the clip it plays, and — on the example built with `"ui": "es"` — the engine writing its own idle line in English (it fails on arrival and after Stop). It also requires the gate to pass, with 7 SKIPs, on the example cut to one section, and to stay
SILENT on a figure with `.w` labels when the selector is scoped, on a stage that draws its line by `stroke-dashoffset` and on the example in Spanish. Twenty-two gate runs,
~11 min (675 s measured 2026-10-21); run it alone. Twenty-six fast checks with no browser come first: the lint silent on the example and firing on a bare digit, a malformed
pair, a digit on the spoken side, a shown side with no digit, two glued pairs and a reserved `@fig n`; the lint silent on a cue set right before a
pair; the spoken text (so the synthesis stamp) the same with the pair as without; the builder rendering the pair as one `.w.n` span, rendering a cued
pair as one `.w.n` span carrying its `data-cue`, and refusing two glued pairs; the builder printing its icon map with `--icons`; the pacing
lint silent on the example, firing on a step with no room to play and on a late first step, both measured on the recording, and on a late
first step estimated before recording; the local engine, on a stand-in Kokoro, writing the three files under the shared
stamp with one `words.json` entry a script word, taking its voice and speed from `narration.json`, building with every word aligned,
skipping a current clip, unstamping a recording that dropped a word, and refusing an edge-tts voice (as `narrate-tts.py` refuses a Kokoro one);
the builder refusing a `ui` text it does not have and a placeholder a text is never given, and `"ui": "es"` leaving none of thirteen English
texts only the kit writes (the English page, with a still added so the figure texts are proven too, shows all thirteen).

**Waits are measured, never slept.** A jump on a long page is a smooth scroll that can take over a second (1.3 s on the recap's 18,000px page); the
gate polls `scrollY` until two reads agree before it checks where the section landed. A fixed sleep passed on a short page and failed on a long one.

## 12 · Size budget

Mono 48 kbps ≈ 0.36 MB per minute of speech; base64 adds a third → ≈ 0.48 MB per minute on the page. Stills go in as JPEG (≈ 50–100 KB each), never
PNG. Clips are the weight: ≈ 0.2–1 MB each at CRF 24, depending on crop and motion — the recap's ten came to about 4.5 MB of its 7.92 MB.

- **Artifact (`--fragment`):** the builder dies past 15 MB (the host caps at 16) — about 25 minutes of narration with no clips, far less with them.
- **Standalone:** no cap; the builder WARNs past 40 MB, where a file stops travelling by mail or chat. Trim clips before narration.

## 13 · Decisions taken

| # | Decision | Status |
|---|---|---|
| D1 | Engine: recorded edge-tts for a narrated explainer; browser speech for a page read in place when read-aloud is asked for | taken (2026-10-04) |
| D2 | Voice: `en-US-AndrewNeural` at +4%, matching the reference; per page in the config. The ruled browser voice (en-GB, see `read-aloud.md` §5) maps to `en-GB-SoniaNeural` +15% when a page wants it | default — the operator's to change |
| D3 | The wave is allowed; it narrows to one word under reduced motion and Motion: Paused. Smooth scroll stays on, off under reduced motion | taken (2026-10-04) |
| D4 | ~~Summary + transcript: the first paragraph shows open; the rest folds~~ — superseded by D7 | superseded (2026-10-05) |
| D5 | Georgia joins the roster as its third family (16px, +0.005em); the page-level `extra_fonts` opt-in retires | taken (2026-10-05, operator: *"yes, let's add Georgia to the available fonts"*) |
| D6 | The dock IS the read-aloud bar (H7) on a recorded page, with a speed control added | taken (2026-10-04) |
| D7 | Script v2: the script IS the section — every paragraph shown, each idea landed on a clip, still or widget placed by `@vid`/`@img`/`@fig`, and the figure goes live while its paragraph is spoken | taken (2026-10-05, operator) |
| D8 | A project explainer is a standalone HTML file in gitignored `.kdbp/explainers/`; the Artifact form is `--fragment`, on request | taken (2026-10-05, operator) |
| D9 | One centred column with text set left; prose on a ~70-character measure, media breaking out to its own width (H1) | taken (2026-10-05, operator) |
| D10 | Script v3 cues: a figure the voice explains is stepped by `[[fig:k]]` cue words, never by its own timer; at rest it shows whole | taken (2026-10-05, operator) |
| D11 | One-bar dock: sections menu + Play all + Next (icons) left, the player centre, the cog right; nothing fixed | taken (2026-10-05, operator) |
| D12 | Figures encode (icon + colour per kind, bars for shares, status dots); a generic table or a uniform card grid becomes text; the accent rail is retired | taken (2026-10-05, operator) |
| D13 | Text size (100–135 %) and spacing (tight · normal · airy) in the cog, persisted beside the family | taken (2026-10-05, operator) |
| D14 | On a narrated page the voice is an animation's replay (its cue word; a seek back replays it) — no Replay button beside it | taken, provisional (2026-10-05, operator: *"that might be"*) |
| D15 | With no clip current every figure and moving stage shows its final frame and holds still; play resets the section's figures to their first frame and the cues step them | taken (2026-10-05, operator) |
| D16 | A page is plain by default — no player bar, no spoken summaries, no audio; a narrated page only on the word *narrated*, the read-aloud bar only on a request for read-aloud (reverses D-076). Numbers: the page shows them, the voice says them — a number is a pair `[[n:shown\|spoken]]` (script v4) and the digit ban covers only the spoken side | taken (2026-10-09, operator) |
