# Pages: what the builder draws, and the gate it must pass

Every page is a plain gabe-artifact page with one centred column, one cog, the font roster, three skins and the 12px floor. It is a standalone file: every image is embedded and every script is inline. The kit comes from gabe-artifact's `narrate-build.py` (`chrome_blocks`, `ICONS`), so a chrome change there reaches these pages on the next build.

## A flow page (`F*-<slug>.html`)

| # | Section | id | Built from |
|---|---|---|---|
| 1 | The flow as it stands | `flow` | the count tiles, the **spine** (and the **full map**), the step table, the other paths, phone notes |
| 8 | Every state, as a graph | `states` | the **state graph**; becomes the **compare tool** when the evaluation carries proposal ops or decision options |
| 7 | Decisions to settle | `decide` | `decisions[]`, when present |
| 2 | What the person has to notice | `notice` | `noticing[]`, numbered as on the diagrams |
| 3 | Against the yardstick | `findings` | the findings index, then a card per finding, with the image, criteria chips and verify notes |
| 4 | How other apps do it | `bench` | the benchmark table (app, taps or —, steps, pattern, source), best and lesson |
| 5 | A leaner flow | `lean` | the lean summary, the before/after counts, the lean spine, the numbered changes |
| 6 | Earlier audits | `prior` | `prior[]` with status |

The numbers are `data-sec` tones (section pill colours), not reading order. The ids are the hub's deep-link targets (`#F04/findings`) and the center's future sub-nav.

### The diagrams (`tools/flowmap.py`)

- **Spine.** The main path runs down the middle as numbered steps. Each screen's other exits sit beside it: ↑ back up the path, ↓ ahead on it, → off it. Visibility shows as a badge on each move: a word, an icon, buried, hidden. Noticing numbers show as marks. Hovering a step lights its table row, and the reverse.
- **Full map.** Every node and edge, laid out by rank.
- **State graph.** Each screen is a state with a status mark from its findings:
  - severity ≥ 3 → `bad`;
  - 2 → `warn`;
  - a step that is not built yet → `none`;
  - otherwise `ok`.
- **Compare.** Today's graph against the union of every proposal, with a Today / With your picks switch. Each change and each decision option is a switch. The counts (taps, things to notice, findings cleared) update both ways. A decision preset jumps to the recommended set.

### Where a finding points

`where_text()` turns `n3>n4` into "step 2". It turns an off-path edge into its action and a node into its label. The raw id shows only when nothing matches. The battery pins this.

### Images

- `shot` resolves under the config's `stills`, trying shorter tails of the cited path until one exists.
- `frame` crops tile k (1–6, left to right, top to bottom) from `<frame_sheets>/<slug>/<clip>.jpg`, using `frame_tile` for the tile size.
- Images wider than 1100px are scaled down and re-encoded as JPEG.
- An image that does not resolve is left out silently. The gate does not catch a missing image, so spot-check a few.

## The overview and the yardstick

- **overview.html** carries:
  - the numbers: a scorecard, and a dot plot per flow of taps now, leaner, and the fewest any benchmarked app needs;
  - decisions to settle;
  - what to fix first, and what keeps going wrong (the synthesis);
  - severity flow by flow, and what already holds up;
  - earlier audits that are still true;
  - how this was done (`mapped_from`, `scope_note`, the corrections count).
- **yardstick.html** carries the criteria (each opens to passes / fails / measure / sources), counting the cost (KLM), the severity scale, and the apps compared with.

## The hub (`index.html`)

It has a sidebar (groups from the config, a nav item per page, a sub-list of the eight sections for the open flow), a topbar with a crumb and an "open on its own" link, and an iframe stage. Its landing shows a card per page with each flow's steps as chips. `#<id>` routes to a page; `#<id>/<section>` routes to a section. At phone width the sidebar becomes a Pages sheet that closes on Escape and returns focus. The frame's CSS and JS live in `tools/hub_kit.py`, and its data is `window.__HUB = {name, brand, groups}`.

## The gate (`tools/gate.sh <work-dir> [pages]`)

The gate is strictly serial: one browser at a time, never in parallel with other heavy work.
1. `gabe-artifact/tools/verify-artifact-chrome.mjs`, per page: the chrome, the 12px floor at the roster's smallest base, the skins, the cog.
2. `gabe-artifact/tools/verify-motion.mjs`, per page: every animation replays, pauses from the cog, and renders finished under reduced motion.
3. `tools/check_hub.mjs index.html <out>`, in light, dark and phone. It checks:
   - the text floor, and no sideways scroll;
   - a card and a nav item per page;
   - deep links;
   - the phone sheet and Escape;
   - nav routing and the brand returning to the landing;
   - no console errors.

`GATE PASS` only when every step exits 0. Logs and screenshots go to a temp dir printed at the end.

**The floor bites SVG text.** Diagram text is scaled by its viewBox, so a 12px badge in a scaled-down SVG renders under 12px. The badges are authored at 12.5px for that reason. Check any new diagram text with the chrome gate, not by eye.

## The narrated pilot (only when the operator says "narrated")

When `<work>/narrated/<fid>/narration.json` exists, the build writes `body.html`, `page.css` and `page.js` into that folder. Once every clip in the script has its `mp3/`, the build hands the folder to gabe-artifact's recorded engine (`narrate-build.py`), which replaces the plain page with the narrated one.

The script's `narration.json` says `"voice": "queue"`, and gabe-voice records it (operator 2026-12-01: everything that does voice goes through gabe-voice): `<venv>/bin/python ~/.claude/skills/gabe-voice/tools/voice.py plan <dir>`, then `voice.py record <dir>` in the background (it takes one of two recording slots). Lint first with `gabe-artifact/tools/narrate-tts.py <dir> --lint-only`. Gate with `verify-narration.mjs` as well.

The script's clip paths are relative to the narrated folder, so the work dir must sit where those relative paths resolve. Gabe-artifact's `references/narration.md` is the spec. A narrated page is never the default (H7).
