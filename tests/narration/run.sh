#!/usr/bin/env bash
# Narration fixture battery — the executable contract of
# tools/verify-narration.mjs (the narrated page: one-bar dock, sections menu,
# voice-stepped diagrams, every section reachable under the dock).
#
# A gate that cannot fail is non-evidence. This builds the worked example
# (examples/narrated-mini — its mp3 are committed, so no network and no TTS)
# and proves the gate stays SILENT on it and FIRES on each way the page has
# actually broken while it was being made (archie, 2026-10-05):
#   the sections menu showing before it is asked for, the menu button squeezed
#   to an icon on a phone, a diagram that no longer steps with the voice, a
#   short last section that cannot reach the dock, a dock that is fixed — and
#   the rest/replay rule: play that does not reset a figure, a widget that
#   animates by itself at rest, a widget resting on its first frame —
# and (script v4, number pairs [[n:SHOWN|SPOKEN]]) a shown number that lost the
# words the voice says (the spoken digit check, and the number check alone).
# 1.9.0 adds the defects the Inside GPT-2 case reported: a page of one section
# (silent, its five two-section checks said as SKIP), a figure carrying its own
# .w (silent), and the engine counting that .w as a word (fires); and, with no
# browser, a cue glued to a pair (lint silent, one cued .w.n span built) beside
# the builder still refusing two glued pairs.
# 1.10.0 (KIT-2, defect b): a stage that draws a line by stroke-dashoffset
# (silent) and the same stage resting on that line left undrawn (fires; 1.9.0's
# rest frame could not see it).
# 1.10.0 (KIT-3, defect g): the engine's figure follow cut (fires: the stepped
# figure stays off screen) and the reader's hand widened back to any wheel
# (fires: a wheel the page dispatches holds the follow — the hush() door).
# 1.10.0 (KIT-4): the page seam's seekTo(clip, t) cut back to load-and-play (fires: the voice
# does not land at the time a page asked for), and the seam ending a Play all on a move inside the
# clip it plays (fires: a page's jump button would stop Play all at the end of that section).
# 1.10.0 (KIT-5): the pacing lint, no browser — silent on the example (whose parts:1 cue moved one word earlier: it left
# its step 1.4 s), firing on that cue as it shipped, on a figure's first step pushed back, and on a lead-in estimated
# before recording.
# 1.10.0 (KIT-6): the local engine narrate-kokoro.py on a stand-in kokoro package and a stand-in torch (no model) —
# the recording contract, voice and speed from narration.json, a full alignment, the skip, a failed recording losing its
# stamp (1.9.0 kept it), and each engine refusing the other's voice.
# 1.10.0 (KIT-7): narration.json "ui", the dock's own words — the builder refusing an unknown text and an unknown
# placeholder, "ui": "es" leaving no English text only the kit writes (no browser); the gate silent on the example in
# Spanish (1.9.0 compared the idle line with an English sentence) and firing when the engine writes its own idle line
# in English (on arrival and after Stop).
#
# Before the gate cases, twenty-six fast checks with no browser: the lint of
# narrate-tts.py stays silent on the example and FIRES on a bare digit, a
# malformed pair, a digit on the spoken side, a shown side with no digit, two
# glued pairs and a reserved `@fig n`; the
# spoken text (and so the synthesis stamp) is the same with the pair as with
# plain "three"; the builder renders the pair as one .w.n span; the builder
# prints its icon map with --icons (1.10.0, KIT-4: the seam a tool reads); the
# pacing lint stays silent on the example and FIRES on a step under one and a
# half seconds, on a first step over four, and on that estimated before recording;
# the local engine keeps the recording contract on a stand-in Kokoro (six checks); the interface texts (three).
#
# Each gate case is one run (a silent case ~65 s — the gate plays real audio; a firing case stops early): ~11 min in all (22 gate runs; 675 s measured, 2026-10-21).
# Run it alone; it drives a browser. Hermetic: temp dir only, cleans up.
# Runs from the fork's own tests/ or, unchanged, from the suite repo's tests/.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
if [ -f "$HERE/../../SKILL.md" ]; then SKILL="$(cd "$HERE/../.." && pwd)"
else SKILL="$(cd "$HERE/../.." && pwd)/skills/gabe-artifact"; fi
EX="$SKILL/examples/narrated-mini"
GATE="$SKILL/tools/verify-narration.mjs"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

pass=0; fail=0
ok(){ echo "  ok: $1"; pass=$((pass+1)); }
bad(){ echo "  FAIL: $1"; fail=$((fail+1)); }

[ -d "$EX" ]   || { echo "⛔ missing example: $EX"; exit 2; }
[ -f "$GATE" ] || { echo "⛔ missing gate: $GATE"; exit 2; }

PAGE="$TMP/narrated-mini.html"
python3 -I "$SKILL/tools/narrate-build.py" "$EX" -o "$PAGE" >/dev/null 2>&1 \
  || { echo "⛔ the example did not build"; exit 2; }

# mutate <out-name> <literal|regex> <old> <new> — a stale anchor aborts the run
# (a fixture that was never written would "fire" and prove nothing).
mutate(){
  local out="$TMP/$1"; shift
  if ! python3 - "$PAGE" "$out" "$@" <<'PY'
import re, sys
src, dst, mode, old, new = sys.argv[1:6]
s = open(src, encoding="utf-8").read()
if mode == "regex":
    t, n = re.subn(old, new, s)
    if n == 0: sys.exit("anchor missing: " + old[:70])
else:
    if old not in s: sys.exit("anchor missing: " + old[:70])
    t = s.replace(old, new, 1)
open(dst, "w", encoding="utf-8").write(t)
PY
  then
    echo "  FAIL: mutation anchor no longer matches the built page — fixture not built"
    exit 2
  fi
}

run_gate(){ node "$GATE" "$1" >/dev/null 2>&1; echo $?; }

# lint_exit <old> <new> — the tts lint on a temp copy of the example whose 00-script.txt has <old> replaced by <new>
# (old "" = no edit); sets LX to the exit code and leaves what the lint printed in $TMP/lint.out. A stale anchor aborts
# the run, like mutate().
LX=""
lint_exit(){
  local wd; wd="$(mktemp -d "$TMP/lint.XXXXXX")"
  cp -r "$EX/." "$wd/"
  if [ -n "$1" ] && ! python3 -I - "$wd/txt/00-script.txt" "$1" "$2" <<'PY'
import sys
path, old, new = sys.argv[1:4]
s = open(path, encoding="utf-8").read()
if old not in s: sys.exit("anchor missing: " + old[:70])
open(path, "w", encoding="utf-8").write(s.replace(old, new, 1))
PY
  then
    echo "  FAIL: lint anchor no longer matches the example script — fixture not built" >&2
    exit 2
  fi
  python3 -I "$SKILL/tools/narrate-tts.py" "$wd" --lint-only >"$TMP/lint.out" 2>&1; LX=$?
}

# variant <name> <file> <old> <new> [<file> <old> <new> …] — a temp copy of the example with each edit applied; prints
# its path. Call it as V="$(variant …)" || exit 2: a stale anchor aborts the run, like mutate().
variant(){
  local wd; wd="$(mktemp -d "$TMP/$1.XXXXXX")"; shift
  cp -r "$EX/." "$wd/"
  python3 -I - "$wd" "$@" <<'PY' || { echo "  FAIL: variant anchor no longer matches the example — fixture not built" >&2; return 2; }
import sys
from pathlib import Path
wd, e = Path(sys.argv[1]), sys.argv[2:]
for f, old, new in zip(e[0::3], e[1::3], e[2::3]):
    p = wd / f
    s = p.read_text(encoding="utf-8")
    if old not in s: sys.exit("anchor missing: " + old[:70])
    p.write_text(s.replace(old, new, 1), encoding="utf-8")
PY
  echo "$wd"
}

echo "narration battery"

# ── 0 · the script side: number pairs (no browser) ─────────────────────────
# A number is written [[n:SHOWN|SPOKEN]]: the page shows the left, the voice
# says the right. The digit ban covers only what is spoken.
lint_exit '' ''; if [ "$LX" = "0" ]; then ok "lint is silent on the example (a pair, no bare digit)"; else bad "the lint fails the worked example"; fi
lint_exit '[[n:3|three]]' '3'; if [ "$LX" = "1" ]; then ok "lint fires on a bare digit outside a pair"; else bad "a bare digit not caught"; fi
lint_exit '[[n:3|three]]' '[[n:3|]]'; if [ "$LX" = "1" ]; then ok "lint fires on a malformed pair"; else bad "a pair with an empty side not caught"; fi
lint_exit '[[n:3|three]]' '[[n:3|3]]'; if [ "$LX" = "1" ]; then ok "lint fires on a digit on the spoken side"; else bad "a spoken digit not caught"; fi
lint_exit '[[n:3|three]]' '[[n:x|three]]'; if [ "$LX" = "1" ]; then ok "lint fires on a pair whose shown side has no digit"; else bad "a no-digit pair not caught"; fi
lint_exit '[[n:3|three]]' '[[n:3|three]][[n:4|four]]'; if [ "$LX" = "1" ]; then ok "lint fires on two glued pairs"; else bad "glued pairs not caught"; fi
lint_exit '@fig parts' $'@fig parts\n@fig n'; if [ "$LX" = "1" ]; then ok "lint fires on the reserved figure id n"; else bad "@fig n not caught"; fi
# the pair must not move the synthesis stamp: spoken() with the pair equals spoken() with plain "three", and the stamp
# computed from it equals the committed mp3/00-script.src.sha256 (so the committed recording stays current)
if python3 -I - "$SKILL/tools/narrate-tts.py" "$EX" <<'PY'
import hashlib, importlib.util, json, sys
from pathlib import Path
spec = importlib.util.spec_from_file_location("narrate_tts", sys.argv[1])
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
ex = Path(sys.argv[2])
txt = (ex / "txt" / "00-script.txt").read_text(encoding="utf-8")
assert "[[n:3|three]]" in txt, "the example script lost its pair"
plain = txt.replace("[[n:3|three]]", "three")
assert m.spoken(txt) == m.spoken(plain), "spoken text differs with the pair"
cfg = json.loads((ex / "narration.json").read_text(encoding="utf-8"))
src = hashlib.sha256(f"{cfg.get('voice', 'en-US-AndrewNeural')}|{cfg.get('rate', '+4%')}|{m.spoken(txt)}".encode()).hexdigest()
assert src == (ex / "mp3" / "00-script.src.sha256").read_text().strip(), "stamp differs from the committed one"
PY
then ok "the pair leaves the spoken text and the synthesis stamp unchanged"; else bad "the pair changed the spoken text or the stamp"; fi
if [ "$(grep -o '<span class="w n" data-say="three">3</span>' "$PAGE" | wc -l)" = "1" ]; then ok "the builder renders the pair as one .w.n span"; else bad "the pair is not rendered as one .w.n span"; fi
# 1.9.0, defect d: a cue glued to a pair ([[parts:1]][[n:3|three]]) is a cue landing on the pair, not two glued pairs —
# the lint and the builder both read the cue's ]] as glue. The spoken text is unchanged, so the committed mp3 still fits.
CUED_PAIR_OLD='arrives in [[n:3|three]] [[parts:1]]parts. A paragraph'
CUED_PAIR_NEW='arrives in [[parts:1]][[n:3|three]] parts. A paragraph'
lint_exit "$CUED_PAIR_OLD" "$CUED_PAIR_NEW"; if [ "$LX" = "0" ]; then ok "lint is silent on a cue glued to a pair"; else bad "the lint reads a cue glued to a pair as two glued pairs"; fi
CP="$(variant cued-pair txt/00-script.txt "$CUED_PAIR_OLD" "$CUED_PAIR_NEW")" || exit 2
if python3 -I "$SKILL/tools/narrate-build.py" "$CP" -o "$TMP/cued-pair.html" >/dev/null 2>&1 \
   && [ "$(grep -o '<span class="w n" data-cue="parts:1" data-say="three">3</span>' "$TMP/cued-pair.html" | wc -l)" = "1" ]; then
  ok "the builder lands a cue glued to a pair on the pair's one .w.n span"
else bad "a cue glued to a pair does not build into one cued .w.n span"; fi
GP="$(variant glued-pairs txt/00-script.txt '[[n:3|three]]' '[[n:3|three]][[n:4|four]]')" || exit 2
if ! python3 -I "$SKILL/tools/narrate-build.py" "$GP" -o "$TMP/glued-pairs.html" >"$TMP/out" 2>&1 && grep -q "two number pairs with nothing between them" "$TMP/out"; then
  ok "the builder still refuses two glued pairs"; else bad "the builder let two glued pairs through"; fi

# the builder's icon seam (1.10.0, KIT-4): --icons prints the map a tool reads instead of parsing narrate-build.py, and
# every icon the example's sections name is in it (the 1.9.0 builder refuses the flag)
if python3 -I "$SKILL/tools/narrate-build.py" --icons >"$TMP/icons.json" 2>"$TMP/out" && python3 -I - "$TMP/icons.json" "$EX/narration.json" <<'PY'
import json, sys
m = json.load(open(sys.argv[1], encoding="utf-8"))
need = [s["icon"] for s in json.load(open(sys.argv[2], encoding="utf-8"))["sections"] if s.get("icon")]
assert isinstance(m, dict) and len(m) >= 10 and all(isinstance(v, str) and "<" in v for v in m.values()), "not an icon map"
assert need and all(n in m for n in need), f"missing: {[n for n in need if n not in m]}"
PY
then ok "the builder prints its icon map (--icons), every icon the example names in it"; else bad "the builder's --icons seam is missing or incomplete"; fi

# pacing (1.10.0, KIT-5): a clip's first step within four seconds of its figure going live, and no step starting under one
# and a half seconds after the one before it — measured on the committed recording (cues are never spoken, so moving one
# keeps it current), estimated at the lint's words-a-second rate once the words change and nothing has been recorded
lint_exit '' ''
if [ "$LX" = "0" ] && ! grep -q '^WARN' "$TMP/lint.out" && grep -q 'pace measured on the recording for 3, estimated for 0' "$TMP/lint.out"; then
  ok "pacing is silent on the example, measured on its recording"; else bad "the pacing lint is not silent on the example, or did not measure it"; fi
lint_exit '[[parts:1]]parts. A paragraph' 'parts. [[parts:1]]A paragraph'
if [ "$LX" = "0" ] && grep -q '^WARN  00-script ¶2: \[\[parts:2\]\] starts 1\.[0-4] s after \[\[parts:1\]\] — ' "$TMP/lint.out" && [ "$(grep -c '^WARN' "$TMP/lint.out")" = "1" ]; then
  ok "pacing fires, measured, on a step with no room to play (the example's cue as it shipped before 1.10.0)"; else bad "a step under one and a half seconds not caught"; fi
lint_exit '[[parts:1]]parts. A paragraph says it. [[parts:2]]A figure' 'parts. A paragraph says it. A figure'
if [ "$LX" = "0" ] && grep -q '^WARN  00-script ¶2: \[\[parts:3\]\] is the first thing that moves, [0-9.]* s after its figure goes live — ' "$TMP/lint.out"; then
  ok "pacing fires, measured, on a figure that sits still too long before its first step"; else bad "a late first step not caught on the recording"; fi
lint_exit 'Each idea arrives' 'Before any of that, think of the way a good teacher walks a class through an idea. Each idea arrives'
if [ "$LX" = "0" ] && grep -q '^WARN  00-script ¶2: \[\[parts:1\]\] is the first thing that moves, [0-9.]* s after its figure goes live (estimated at 2.8 words a second, before recording)' "$TMP/lint.out" \
   && grep -q 'pace measured on the recording for 2, estimated for 1' "$TMP/lint.out"; then
  ok "pacing fires, estimated before recording, on a lead-in that holds the first step back"; else bad "a late first step not caught before recording"; fi

# the local engine (1.10.0, KIT-6): narrate-kokoro.py writes the same three files as narrate-tts.py under the same stamp,
# timed by Kokoro's own duration predictor. Proved on a stand-in kokoro package (no model; one token a word at a steady
# 0.3 s, punctuation as a token of its own, the way Kokoro splits it) and a stand-in torch, so nothing loads a model.
STUB="$TMP/kokoro-stub"; mkdir -p "$STUB/kokoro" "$STUB/torch"
printf 'class cuda:\n    @staticmethod\n    def is_available():\n        return False\n' >"$STUB/torch/__init__.py"
cat >"$STUB/kokoro/__init__.py" <<'PY'
import os, re
from types import SimpleNamespace
import numpy as np
SR, WORD = 24000, 0.3
class _A:
    def __init__(self, a): self.a = a
    def detach(self): return self
    def cpu(self): return self
    def numpy(self): return self.a
class KPipeline:
    def __init__(self, lang_code, repo_id=None, device=None): self.lang = lang_code
    def __call__(self, text, voice=None, speed=1.0, split_pattern=None):
        drop, log = os.environ.get("KOKORO_STUB_DROP"), os.environ.get("KOKORO_STUB_LOG")
        if log:
            with open(log, "a", encoding="utf-8") as f: f.write(f"{self.lang}|{voice}|{speed}\n")
        toks, t, words = [], 0.0, [w for w in text.split() if w != drop]
        for i, w in enumerate(words):
            core, punct = re.match(r"^(.*?)([.,;:!?]*)$", w).groups()
            gap = "" if i == len(words) - 1 else " "
            if core:
                toks.append(SimpleNamespace(text=core, start_ts=t, end_ts=t + WORD / speed, whitespace="" if punct else gap)); t += WORD / speed
            if punct:
                toks.append(SimpleNamespace(text=punct, start_ts=None, end_ts=None, whitespace=gap))
        n = int((t + 0.2) * SR)
        yield SimpleNamespace(audio=_A((0.05 * np.sin(2 * np.pi * 220 * np.arange(n) / SR)).astype(np.float32)), tokens=toks)
PY
# kokoro_run <workdir> [<word the voice drops>] [args …] — sets KX; output in $TMP/kokoro.out, one line per paragraph
# the stand-in spoke in $TMP/kokoro.log. -P, not -I: the engine needs numpy and soundfile from the user site.
kokoro_run(){ local wd="$1" drop="$2"; shift 2
  ( cd "$TMP" && env PYTHONPATH="$STUB" KOKORO_STUB_LOG="$TMP/kokoro.log" KOKORO_STUB_DROP="$drop" \
    python3 -P "$SKILL/tools/narrate-kokoro.py" "$wd" "$@" >"$TMP/kokoro.out" 2>&1 ); KX=$?; }
KV="$(variant kokoro narration.json '"voice": "en-US-AndrewNeural"' '"voice": "kokoro-82m:bf_emma"' narration.json '"rate": "+4%"' '"rate": "1.0"')" || exit 2
rm -f "$KV"/mp3/*; : >"$TMP/kokoro.log"
kokoro_run "$KV" ''
if [ "$KX" = "0" ] && [ "$(ls "$KV"/mp3/*.mp3 | wc -l)" = "3" ] && python3 -I - "$SKILL/tools/narrate-tts.py" "$KV" <<'PY'
import importlib.util, json, sys
from pathlib import Path
spec = importlib.util.spec_from_file_location("t", sys.argv[1]); t = importlib.util.module_from_spec(spec); spec.loader.exec_module(t)
wd = Path(sys.argv[2]); cfg = json.loads((wd / "narration.json").read_text(encoding="utf-8"))
for s in cfg["sections"]:
    c = s["clip"]; text = t.spoken((wd / "txt" / f"{c}.txt").read_text(encoding="utf-8"))
    w = json.loads((wd / "mp3" / f"{c}.words.json").read_text(encoding="utf-8"))
    assert [x[2] for x in w] == text.split(), f"{c}: words.json is not the script, one entry a word"
    assert all(isinstance(x[0], int) and x[1] >= 0 for x in w) and all(b[0] >= a[0] for a, b in zip(w, w[1:])), f"{c}: onsets not ms, rising"
    assert t.current(wd, c, cfg["voice"], cfg["rate"], text), f"{c}: the stamp is not the shared one"
PY
then ok "the local engine writes the mp3, one words.json entry a script word and the shared stamp (a stand-in Kokoro)"; else bad "the local engine broke the recording contract"; fi
if [ "$(sort -u "$TMP/kokoro.log")" = "b|bf_emma|1.0" ] && grep -q 'pace measured on the recording for 3, estimated for 0' "$TMP/kokoro.out"; then
  ok "the local engine takes voice, language and speed from narration.json, and the pacing lint reads its timings as a recording"
else bad "the local engine ignored narration.json's voice, or its timings do not read as a recording"; fi
if python3 -I "$SKILL/tools/narrate-build.py" "$KV" -o "$TMP/kokoro.html" >"$TMP/out" 2>&1 && [ "$(grep -c 'align .*: \([0-9]*\)/\1 words matched' "$TMP/out")" = "3" ]; then
  ok "the builder aligns every word of a local recording"; else bad "the builder cannot align a local recording"; fi
: >"$TMP/kokoro.log"; kokoro_run "$KV" ''
if [ "$KX" = "0" ] && [ ! -s "$TMP/kokoro.log" ] && [ "$(grep -c '^skip ' "$TMP/kokoro.out")" = "3" ]; then
  ok "the local engine skips a clip whose script, voice and rate are unchanged"; else bad "the local engine re-recorded a current clip"; fi
kokoro_run "$KV" 'parts.' 00-script --force
if [ "$KX" = "1" ] && grep -q '^FAIL  00-script: 98 words for 99' "$TMP/kokoro.out" && [ ! -e "$KV/mp3/00-script.src.sha256" ]; then
  ok "a recording that drops a word fails and loses its stamp, so the next run records it again (1.9.0 kept the old one)"
else bad "a recording that dropped a word kept a stamp"; fi
EV="$(variant edge-voice)" || exit 2
kokoro_run "$EV" ''; KE="$KX"; python3 -I "$SKILL/tools/narrate-tts.py" "$KV" >"$TMP/out" 2>&1; TE=$?
if [ "$KE" = "2" ] && grep -q 'records only kokoro-82m:' "$TMP/kokoro.out" && [ "$TE" = "2" ] && grep -q 'record it with narrate-kokoro.py' "$TMP/out"; then
  ok "each engine refuses the other's voice, so a page is recorded by one"; else bad "an engine took a voice that is not its own"; fi

# ── 0c · the interface texts (1.10.0, KIT-7, no browser): narration.json "ui" ──
# The dock, the player, the listen rows and the figures spoke English whatever the page's language. "ui" names a kit
# set ("es": assets/ui.es.json) or maps texts; the builder refuses a text it does not have and a placeholder the text is
# never given. TELL lists English texts only the kit's defaults carry — the English page must show every one, the
# Spanish page none.
TELL='Nothing playing|Restart this section|Sections and narration|Narration player|Seek within|click it to enlarge|Enlarged figure|Back to the top|press for the next speed|you are in|Start over from|Go to the next section|Previous section'
UK="$(variant ui-key narration.json '"voice": "en-US-AndrewNeural"' '"ui": {"nope": "x"}, "voice": "en-US-AndrewNeural"')" || exit 2
python3 -I "$SKILL/tools/narrate-build.py" "$UK" -o "$TMP/uk.html" >"$TMP/out" 2>&1; code=$?
if [ "$code" = "2" ] && grep -q "\"ui\" has no text 'nope'" "$TMP/out" && [ ! -f "$TMP/uk.html" ]; then
  ok "the builder refuses an interface text it does not have, and lists the ones it has"; else bad "an unknown ui text built (exit $code)"; fi
UP="$(variant ui-ph narration.json '"voice": "en-US-AndrewNeural"' '"ui": {"idle": "Nada {x}"}, "voice": "en-US-AndrewNeural"')" || exit 2
python3 -I "$SKILL/tools/narrate-build.py" "$UP" -o "$TMP/up.html" >"$TMP/out" 2>&1; code=$?
if [ "$code" = "2" ] && grep -q "names {x}, which it is never given" "$TMP/out" && [ ! -f "$TMP/up.html" ]; then
  ok "the builder refuses a placeholder the interface text is never given"; else bad "a ui text with an unknown placeholder built (exit $code)"; fi
ES="$(variant spanish narration.json '"voice": "en-US-AndrewNeural"' '"ui": "es", "lang": "es", "voice": "en-US-AndrewNeural"')" || exit 2
python3 -I "$SKILL/tools/narrate-build.py" "$ES" -o "$TMP/es.html" >/dev/null 2>&1 || { echo "⛔ the Spanish example did not build"; exit 2; }
# the example places no still, so the figure texts are proven on a copy that adds one (a 4×3 PNG written here), in each language
STILL='keeps a line of its own.'; STILL_TO="$STILL"$'\n''@img still.png | The dock on a phone'
ENF="$(variant en-still txt/02-bar.txt "$STILL" "$STILL_TO")" || exit 2
ESF="$(variant es-still txt/02-bar.txt "$STILL" "$STILL_TO" narration.json '"voice": "en-US-AndrewNeural"' '"ui": "es", "voice": "en-US-AndrewNeural"')" || exit 2
python3 -I - "$ENF/still.png" "$ESF/still.png" <<'PY'
import struct, sys, zlib
def chunk(t, d): return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", 4, 3, 8, 2, 0, 0, 0)) \
      + chunk(b"IDAT", zlib.compress(b"".join(b"\x00" + b"\x40\x60\xc0" * 4 for _ in range(3)))) + chunk(b"IEND", b"")
for f in sys.argv[1:]: open(f, "wb").write(png)
PY
python3 -I "$SKILL/tools/narrate-build.py" "$ENF" -o "$TMP/en-still.html" >/dev/null 2>&1 && python3 -I "$SKILL/tools/narrate-build.py" "$ESF" -o "$TMP/es-still.html" >/dev/null 2>&1 \
  || { echo "⛔ the example with a still did not build"; exit 2; }
tell(){ python3 -I - "$1" "$TELL" <<'PY'
import sys; s = open(sys.argv[1], encoding="utf-8").read(); print(sum(t in s for t in sys.argv[2].split("|")))
PY
}
en_n="$(tell "$TMP/en-still.html")"; es_n="$(tell "$TMP/es-still.html")"; tn="$(echo "$TELL" | tr '|' '\n' | wc -l)"
if [ "$en_n" = "$tn" ] && [ "$es_n" = "0" ] && grep -q 'data-idle-text="Nada en reproducción · presiona reproducir"' "$TMP/es.html" \
   && grep -q '<div class="player" id="player" role="group" aria-label="Reproductor de la narración" data-idle="true">' "$TMP/es.html" \
   && grep -q 'aria-label="Ampliar: The dock on a phone"' "$TMP/es-still.html"; then
  ok "\"ui\": \"es\" builds the dock, the rows and the figures in Spanish: none of the kit's $tn English texts left (the English page shows all)"
else bad "the Spanish build kept English texts: $es_n of $tn left (the English page shows $en_n)"; fi

# ── 1 · SILENT on the worked example ────────────────────────────────────────
if [ "$(run_gate "$PAGE")" = "0" ]; then ok "silent on the worked example"; else bad "the gate fails the worked example"; fi

# ── 2 · FIRES when the sections menu shows before it is asked for ──────────
# The builder ships the menu with `hidden`; without it the panel sits open over
# the page. (Stripping the kit's [hidden] rule alone is NOT a defect in v3: the
# menu has no display rule, so the browser's own [hidden] still hides it — the
# rule guards the day it gets one. Tried first; the gate rightly stayed silent.)
mutate menu-open.html literal '<div class="toc" id="toc" hidden>' '<div class="toc" id="toc">'
if [ "$(run_gate "$TMP/menu-open.html")" != "0" ]; then ok "fires when the sections menu shows unasked"; else bad "an always-open menu not caught"; fi

# ── 3 · FIRES when the menu button is squeezed to an icon on a phone ───────
# The phone's 32px icon-button rule caught the menu button too: "k / n" spilled.
mutate toc-squeezed.html literal '.dock .toc-btn { width: auto; }' ''
if [ "$(run_gate "$TMP/toc-squeezed.html")" != "0" ]; then ok "fires when a dock control spills its box on a phone"; else bad "squeezed menu button not caught"; fi

# ── 4 · FIRES when a diagram no longer steps with the voice ────────────────
mutate no-cues.html regex ' data-cue="[^"]*"' ''
if [ "$(run_gate "$TMP/no-cues.html")" != "0" ]; then ok "fires when the diagrams lose their cues"; else bad "cue-less diagrams not caught"; fi

# ── 5 · FIRES when the last section cannot reach the dock ──────────────────
# Without the tail a short last section lands mid-screen: the counter names the
# section above it and Play starts that one's clip.
mutate no-tail.html literal '.artifact-page::after { content: ""; display: block; height: var(--tail, 0px); }' ''
if [ "$(run_gate "$TMP/no-tail.html")" != "0" ]; then ok "fires when the last section cannot park under the dock"; else bad "unreachable last section not caught"; fi

# ── 6 · FIRES when the dock is fixed instead of riding the page ────────────
mutate dock-fixed.html literal 'position: sticky; top: env(safe-area-inset-top, 0px);' 'position: fixed; top: env(safe-area-inset-top, 0px);'
if [ "$(run_gate "$TMP/dock-fixed.html")" != "0" ]; then ok "fires when the dock is fixed"; else bad "a fixed dock not caught"; fi

# ── 7 · FIRES when play does not reset a cued figure to its first frame ────
# Operator 2026-10-05: "when we play the transcription, it should reset to the
# original state". Without step 0 the figure shows whole until its first cue.
mutate no-reset.html literal 'if (!(q.fig in want)) want[q.fig] = 0; ' ''
if [ "$(run_gate "$TMP/no-reset.html")" != "0" ]; then ok "fires when play does not reset a figure to its first frame"; else bad "play without a reset not caught"; fi

# ── 8 · FIRES when a moving figure animates by itself at rest ──────────────
# The recap's first widget ran once on load and again when scrolled into view.
mutate self-start.html literal 'rest();   /* at rest: the finished frame */' 'new IntersectionObserver(function (es) { if (es[0].isIntersecting) run(); }).observe(stage);'
if [ "$(run_gate "$TMP/self-start.html")" != "0" ]; then ok "fires when a moving figure animates at rest"; else bad "a self-starting widget not caught"; fi

# ── 9 · FIRES when a moving figure rests on its first frame ────────────────
# Operator 2026-10-05: "when we are not reproducing transcriptions, they should
# go to the final state … not at the beginning of the animation".
mutate first-frame.html literal 'rest();   /* at rest: the finished frame */' 'to(0, false);'
if [ "$(run_gate "$TMP/first-frame.html")" != "0" ]; then ok "fires when a moving figure rests on its first frame"; else bad "a widget resting on its first frame not caught"; fi

# ── 10 · FIRES when a shown number loses its spoken words ──────────────────
# Script v4: the page shows 3, the voice says "three". A number span without its
# words (the pair flattened to the bare digit) puts a digit in the spoken text.
mutate pair-lost.html literal '<span class="w n" data-say="three">3</span>' '<span class="w">3</span>'
if [ "$(run_gate "$TMP/pair-lost.html")" != "0" ]; then ok "fires when a shown number loses its spoken words"; else bad "a number without its spoken words not caught"; fi

# ── 11 · FIRES when a shown number's spoken words are empty ─────────────────
# Only the number check can catch this: the spoken text gains no digit, the span
# just says nothing (the digit check of case 10 passes on this page).
mutate pair-nosay.html literal '<span class="w n" data-say="three">3</span>' '<span class="w n" data-say="">3</span>'
if [ "$(run_gate "$TMP/pair-nosay.html")" != "0" ]; then ok "fires when a shown number has no spoken words"; else bad "a number with empty spoken words not caught"; fi

# ── 12 · SILENT on a page of one section, and says what it skipped (1.9.0, defect e) ──
# The gate took ORDER[1] for "another section's bar" and stopped INCOMPLETE on a page with one. Now every check one
# section can answer runs; the ones that need a second print SKIP and are not counted as passed. The example's "cues"
# section alone: its moving stage and a paragraph after its figure keep the rest, reset and wave checks in play.
# 1.10.0 (KIT-3): the page is too short to scroll its figure off screen, so the two figure-follow checks SKIP as well
# and say so — seven in all.
ONE="$(mktemp -d "$TMP/one.XXXXXX")"; cp -r "$EX/." "$ONE/"
python3 -I - "$ONE" <<'PY' || { echo "  FAIL: the one-section anchors no longer match the example — fixture not built"; exit 2; }
import json, sys
from pathlib import Path
wd = Path(sys.argv[1])
cfg = json.loads((wd / "narration.json").read_text(encoding="utf-8"))
cfg["sections"] = [s for s in cfg["sections"] if s["id"] == "cues"]
assert len(cfg["sections"]) == 1, "the example lost its cues section"
(wd / "narration.json").write_text(json.dumps(cfg, indent=2), encoding="utf-8")
b = (wd / "body.html").read_text(encoding="utf-8")
a, z = b.index("<!-- ── the script ── -->"), b.index("<!-- ── cues ── -->")
b = b[:a] + b[z:]
a = b.index("<!-- ── the bar ── -->")
b = b[:a] + b[b.index("</section>", a) + len("</section>"):]
(wd / "body.html").write_text(b, encoding="utf-8")
for clip in ("00-script", "02-bar"):
    (wd / "txt" / f"{clip}.txt").unlink()
    for f in (wd / "mp3").glob(f"{clip}.*"): f.unlink()
PY
python3 -I "$SKILL/tools/narrate-build.py" "$ONE" -o "$TMP/one.html" >/dev/null 2>&1 || { echo "  FAIL: the one-section page did not build"; exit 2; }
node "$GATE" "$TMP/one.html" >"$TMP/out" 2>&1; code=$?
if [ "$code" = "0" ] && grep -q "^SKIP  Next goes to the following section" "$TMP/out" \
   && grep -q "^SKIP  the page brings the figure the voice steps into view.*cannot be scrolled off screen" "$TMP/out" \
   && grep -q "checks passed, 7 skipped" "$TMP/out"; then
  ok "silent on a page of one section, the five checks that need a second and the two a short page cannot scroll for said as SKIP"
else bad "one section: expected exit 0 with seven SKIP lines (got exit $code: $(tail -1 "$TMP/out"))"; fi

# ── 13 · SILENT when a figure carries its own .w (1.9.0, defect f) ──────────
# A figure's .w was counted as a transcript word: one timing per word failed, and every word after the figure lit off
# its voice. Four of them in the bar figure, which a paragraph follows in the clip the gate plays.
mutate fig-w.html literal '<b>Left</b>' '<b>Left</b><span class="w">one</span><span class="w">two</span><span class="w">three</span><span class="w">four</span>'
if [ "$(run_gate "$TMP/fig-w.html")" = "0" ]; then ok "silent when a figure carries its own .w"; else bad "a figure's own .w broke the narration"; fi

# ── 14 · FIRES when the engine counts a figure's words (1.9.0, defect f) ───
# The same page with the engine's word list widened back to every .w in the transcript block: the wave past the
# figure lights four words behind the voice.
python3 -I - "$TMP/fig-w.html" "$TMP/fig-w-wide.html" <<'PY' || { echo "  FAIL: the engine's word selector is not in the page — fixture not built"; exit 2; }
import sys
s = open(sys.argv[1], encoding="utf-8").read()
old = """'.tx[data-clip="' + clip + '"] > p > .w'"""
if s.count(old) != 1: sys.exit("anchor missing")
open(sys.argv[2], "w", encoding="utf-8").write(s.replace(old, """'.tx[data-clip="' + clip + '"] .w'"""))
PY
node "$GATE" "$TMP/fig-w-wide.html" >"$TMP/out" 2>&1; code=$?
if [ "$code" != "0" ] && grep -q "^FAIL  the wave stays on the voice past a figure" "$TMP/out"; then ok "fires when the wave counts a figure's words"; else bad "a wave counting a figure's words not caught (exit $code)"; fi

# ── 15 · SILENT on a stage that draws a line by stroke-dashoffset (1.10.0, KIT-2 defect b) ──
# The meter also draws a line, the way a figure's arrows are drawn: whole at rest, undrawn when play starts, a third
# per cue, whole again on stop. The richer rest frame must not cry wolf on a stage that keeps the contract.
DASH_MARK='<div class="mini-meter" data-fx="meter" aria-hidden="true"><i></i></div>'
DASH_LINE='<div class="mini-meter" data-fx="meter" aria-hidden="true"><i></i><svg width="100" height="4" viewBox="0 0 100 4"><line x1="0" y1="2" x2="100" y2="2" stroke="currentColor" stroke-dasharray="100"></line></svg></div>'
DASH="$(variant dash body.html "$DASH_MARK" "$DASH_LINE" \
  page.js 'var fill = stage.firstElementChild, fig = stage.closest(".fig");' 'var fill = stage.firstElementChild, fig = stage.closest(".fig"), line = stage.querySelector("line");' \
  page.js '    fill.style.width = (f * 100).toFixed(2) + "%";' '    fill.style.width = (f * 100).toFixed(2) + "%"; line.style.strokeDashoffset = ((1 - f) * 100).toFixed(2);')" || exit 2
python3 -I "$SKILL/tools/narrate-build.py" "$DASH" -o "$TMP/dash.html" >/dev/null 2>&1 || { echo "  FAIL: the line-drawing page did not build"; exit 2; }
node "$GATE" "$TMP/dash.html" >"$TMP/out" 2>&1; code=$?
if [ "$code" = "0" ]; then ok "silent on a stage that draws its line by stroke-dashoffset"; else bad "a stage drawing its line correctly failed (exit $code)"; grep "^FAIL" "$TMP/out" | head -3; fi

# ── 16 · FIRES when a stage rests on a line left undrawn (1.10.0, KIT-2 defect b) ──
# The same page, but at rest the line is left undrawn while its replay ends drawn: the rest frame is not the finished
# frame. 1.9.0's rest frame read size, opacity, transform and background only, and passed it.
UNDRAWN="$(variant undrawn body.html "$DASH_MARK" "$DASH_LINE" \
  page.js 'var fill = stage.firstElementChild, fig = stage.closest(".fig");' 'var fill = stage.firstElementChild, fig = stage.closest(".fig"), line = stage.querySelector("line");' \
  page.js '    fill.style.width = (f * 100).toFixed(2) + "%";' '    fill.style.width = (f * 100).toFixed(2) + "%"; line.style.strokeDashoffset = ((1 - f) * 100).toFixed(2);' \
  page.js '  function rest() { to(1, false); }' '  function rest() { to(1, false); line.style.strokeDashoffset = "100"; }')" || exit 2
python3 -I "$SKILL/tools/narrate-build.py" "$UNDRAWN" -o "$TMP/undrawn.html" >/dev/null 2>&1 || { echo "  FAIL: the undrawn-line page did not build"; exit 2; }
node "$GATE" "$TMP/undrawn.html" >"$TMP/out" 2>&1; code=$?
if [ "$code" != "0" ] && grep -q "^FAIL  at rest a moving figure shows its finished frame.*meter rests on a frame its replay does not end on" "$TMP/out"; then
  ok "fires when a stage rests on a line left undrawn"
else bad "a stage resting on an undrawn line not caught (exit $code)"; grep "^FAIL" "$TMP/out" | head -3; fi

# ── 17 · FIRES when the page no longer follows the figure the voice steps (1.10.0, KIT-3 defect g) ──
# The engine's figure follow is cut: the paragraph follow alone is 1.9.0's, which let a figure the voice was naming
# sit off screen (Inside GPT-2: 9 of 11 clips cue a figure another paragraph placed).
mutate nofollow.html literal '  function keep(c) {' '  function keep(c) { return;'
node "$GATE" "$TMP/nofollow.html" >"$TMP/out" 2>&1; code=$?
if [ "$code" != "0" ] && grep -q "^FAIL  the page brings the figure the voice steps into view" "$TMP/out"; then ok "fires when the page does not follow the figure the voice steps"
else bad "a page that does not follow the stepped figure not caught (exit $code)"; grep "^FAIL" "$TMP/out" | head -3; fi

# ── 18 · FIRES when a wheel the page dispatches holds the follow (1.10.0, KIT-3: the hush() door) ──
# The engine hears any wheel as the reader's hand again, as 1.9.0 did; a page could then keep the follow quiet by
# dispatching one. The figure follow itself still works, so only the hand check may fire.
mutate anywheel.html literal 'window.addEventListener(ev, function (e) { if (e.isTrusted) userAt = Date.now(); }' 'window.addEventListener(ev, function (e) { userAt = Date.now(); }'
node "$GATE" "$TMP/anywheel.html" >"$TMP/out" 2>&1; code=$?
if [ "$code" != "0" ] && grep -q "^FAIL  only the reader's own hand holds the follow.*after a page's wheel: held" "$TMP/out" \
   && grep -q "^PASS  the page brings the figure the voice steps into view" "$TMP/out"; then ok "fires when a wheel the page dispatches holds the follow"
else bad "a page's wheel holding the follow not caught alone (exit $code)"; grep "^FAIL" "$TMP/out" | head -3; fi

# ── 19 · FIRES when the page seam ignores the time it is given (1.10.0, KIT-4) ──
# seekTo(clip, t) loads the clip and plays, but no longer seeks: the voice starts where the clip happens to be. Page code
# (a "play this figure" button) would land on the wrong sentence; only the seam check may fire.
mutate noseek.html literal 'load(clip); seekSec(t);' 'load(clip);'
node "$GATE" "$TMP/noseek.html" >"$TMP/out" 2>&1; code=$?
if [ "$code" != "0" ] && grep -q "^FAIL  a page moves the voice through the seam" "$TMP/out" && [ "$(grep -c '^FAIL' "$TMP/out")" = "1" ]; then ok "fires when the page seam ignores the time it is given"
else bad "a seam that ignores its time not caught alone (exit $code)"; grep "^FAIL" "$TMP/out" | head -3; fi

# ── 20 · FIRES when the page seam ends Play all on a move inside the clip it plays (1.10.0, KIT-4) ──
# The row's own seek bar keeps the chain when it moves inside the playing clip; a seam that always ends it would stop a
# Play all at the end of the section whenever a page button jumped back inside it. Only the seam check may fire.
mutate chainend.html literal 'if (clip !== current || audio.paused) chain = false;' 'chain = false;'
node "$GATE" "$TMP/chainend.html" >"$TMP/out" 2>&1; code=$?
if [ "$code" != "0" ] && grep -q "^FAIL  a page moves the voice through the seam.*chain ended, a move to" "$TMP/out" && [ "$(grep -c '^FAIL' "$TMP/out")" = "1" ]; then ok "fires when the page seam ends Play all on a move inside its clip"
else bad "a seam that ends Play all inside its clip not caught alone (exit $code)"; grep "^FAIL" "$TMP/out" | head -3; fi

# ── 21 · SILENT on the example in Spanish (1.10.0, KIT-7) ───────────────────
# The 1.9.0 gate failed any page whose dock was not in English: three checks compared the player's title with
# "Nothing playing · press play". They now read #player[data-idle] and the page's own #pl-title[data-idle-text].
node "$GATE" "$TMP/es.html" >"$TMP/out" 2>&1; code=$?
if [ "$code" = "0" ] && grep -q '^PASS  the dock says nothing is playing, in the page.s own words.*"Nada en reproducción' "$TMP/out"; then
  ok "silent on the example in Spanish, the idle line read in the page's own words"
else bad "the gate fails the example in Spanish (exit $code)"; grep "^FAIL" "$TMP/out" | head -3; fi

# ── 22 · FIRES when the engine writes its idle line in English (1.10.0, KIT-7) ──
# The builder writes the Spanish idle line, but the engine paints its own on arrival and again after Stop. Exactly the
# two checks that read the idle line may fire: the one on arrival and the one after Stop.
PAGE_EN="$PAGE"; PAGE="$TMP/es.html"
mutate es-idle-en.html literal 'var t = current ? secOf(current).title : IDLE;' 'var t = current ? secOf(current).title : "Nothing playing · press play";'
PAGE="$PAGE_EN"
node "$GATE" "$TMP/es-idle-en.html" >"$TMP/out" 2>&1; code=$?
if [ "$code" != "0" ] && grep -q '^FAIL  the dock says nothing is playing, in the page.s own words.*≠ data-idle-text' "$TMP/out" \
   && grep -q '^FAIL  stop pauses, clears the clip and unlights every word.*≠ data-idle-text' "$TMP/out" && [ "$(grep -c '^FAIL' "$TMP/out")" = "2" ]; then
  ok "fires when the engine writes its idle line in English on a Spanish page"
else bad "an English idle line on a Spanish page not caught by its two checks alone (exit $code)"; grep "^FAIL" "$TMP/out" | head -3; fi

echo "narration: $pass passed, $fail failed"
[ "$fail" -eq 0 ] || exit 1
