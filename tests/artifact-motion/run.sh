#!/usr/bin/env bash
# Motion-gate fixture battery (13 cases; 1.10.0 adds 7–13) — the executable contract of
# skills/gabe-artifact/tools/verify-motion.mjs.
#
# H4 says a page's animation must be replayable, pausable from the cog, and
# safe under reduced motion. Until now nothing proved the GATE could catch a
# page that broke any of those: the tool was hardcoded to its own catalog file
# and could not be pointed at an artifact at all, so every "motion verified"
# claim rested on a run that never happened. This battery pins each obligation
# with a fixture that FIRES and one that stays SILENT.
#
# Hermetic: temp copies only; the gate serves its own page on 127.0.0.1.
# Exit 0 = all pass.
set -u
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
GATE="$REPO/skills/gabe-artifact/tools/verify-motion.mjs"
FIX="$REPO/tests/artifact-motion/fixtures/motion-ok.html"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

pass=0; fail=0
ok(){ echo "  ok: $1"; pass=$((pass+1)); }
bad(){ echo "  FAIL: $1"; fail=$((fail+1)); }

[ -f "$GATE" ] || { echo "⛔ missing gate: $GATE"; exit 2; }
[ -f "$FIX" ]  || { echo "⛔ missing fixture: $FIX"; exit 2; }

# A stale anchor must abort, never skip: a fixture that was not built makes the
# gate "fire" on a missing file, and the case reports green proving nothing.
mutate(){
  local out="$TMP/$1"; shift
  if ! python3 - "$FIX" "$out" "$@" <<'PY'
import sys
src, dst, old, new = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
s = open(src, encoding="utf-8").read()
if old not in s:
    sys.exit("anchor missing: " + old[:70])
open(dst, "w", encoding="utf-8").write(s.replace(old, new, 1))
PY
  then
    echo "  FAIL: mutation anchor no longer matches the fixture — not built"
    exit 2
  fi
}

run_gate(){ node "$GATE" "$1" >"$TMP/out" 2>&1; echo $?; }

echo "artifact-motion battery"

# ── 1 · SILENT on a fixture that honours H4 in full ────────────────────────
if [ "$(run_gate "$FIX")" = "0" ]; then ok "a compliant page passes the gate"; else bad "compliant fixture should pass"; cat "$TMP/out"; fi

# ── 2 · FIRES when the animation never moves ───────────────────────────────
# The loop is removed; replay redraws the same frame forever.
mutate frozen.html '    loop = setInterval(function () {' '    if (0) setInterval(function () {'
if [ "$(run_gate "$TMP/frozen.html")" != "0" ]; then ok "fires when an animation is frozen after replay"; else bad "frozen animation not caught"; fi

# ── 3 · FIRES when the cog pause does not reach a JS-driven animation ──────
# Exactly the defect found in the shipped kit on 2026-07-31: CSS and SMIL froze,
# setInterval kept running, and nothing reported it.
mutate unpausable.html '    if (window.__rebuildMotion) window.__rebuildMotion();' '    /* pause never reaches JS animation */'
if [ "$(run_gate "$TMP/unpausable.html")" != "0" ]; then ok "fires when Paused does not freeze a JS animation"; else bad "unpausable animation not caught"; fi

# ── 4 · FIRES when reduced motion renders an EMPTY stage ───────────────────
# The start state is the trap: a reader with reduced motion must get the
# finished frame, never a blank one.
mutate empty-reduced.html 'if (reduced || !on) { cells.forEach(function (c) { c.setAttribute("data-hot", "true"); }); return; }' \
'if (reduced || !on) { document.getElementById("cells").innerHTML = ""; return; }'
if [ "$(run_gate "$TMP/empty-reduced.html")" != "0" ]; then ok "fires when reduced motion leaves an empty stage"; else bad "empty reduced-motion stage not caught"; fi

# ── 5 · a page with NO animation reports SKIP, loudly, and does not pass green ─
# "Nothing to verify" and "verified" must never read the same.
cat > "$TMP/still.html" <<'HTML'
<title>still page</title><div class="artifact-page"><p>No animation here.</p></div>
HTML
code=$(run_gate "$TMP/still.html")
if [ "$code" = "0" ] && grep -q "SKIP  no animation found" "$TMP/out"; then
  ok "a still page reports SKIP rather than a silent pass"
else
  bad "still page: expected exit 0 with a loud SKIP (got exit $code)"
fi

# ── 6 · the gate refuses a page whose cog cannot pause ─────────────────────
mutate no-cog.html '<div class="af-group" role="radiogroup" aria-label="Motion" id="af-motion"></div>' \
'<div class="af-group" role="radiogroup" aria-label="Motion" id="af-motion-renamed"></div>'
node "$GATE" "$TMP/no-cog.html" >"$TMP/out" 2>&1
if grep -q "SKIP  cog Motion group absent" "$TMP/out"; then ok "names the missing cog Motion group instead of assuming it passed"; else bad "absent cog group not reported"; fi

# ── 7–12 · the channels the 1.9.0 fingerprint could not see (gabe-artifact 1.10.0, KIT-2 defect c) ──
# A second stage, "blind", sits beside the cells and moves through ONE channel only: a path's d inside the same box, a
# polygon's points, a text change of equal length (a counter in the fixture's monospace face), a fill set by a CSS
# class. On those the gate must see motion (SILENT); 1.9.0 called each one frozen. leak=1 keeps the channel moving
# after Paused while a visible mark (data-hot) stops: the gate must FIRE; 1.9.0 saw the mark stop and passed it.
blind(){  # blind <out> <d|points|text|fill> <leak 0|1>
  if ! python3 - "$FIX" "$TMP/$1" "$2" "$3" <<'PY'
import sys
src, dst, ch, leak = sys.argv[1:5]
s = open(src, encoding="utf-8").read()
mark = {"d": '<svg width="60" height="20" viewBox="0 0 60 20"><path id="bx" d="M0 0 L60 20 M0 20 L60 0" stroke="currentColor"/></svg>',
        "points": '<svg width="60" height="20" viewBox="0 0 60 20"><polygon id="bx" points="0,0 60,0 60,20 0,20"/></svg>',
        "text": '<span id="bx">10</span>',
        "fill": '<svg width="60" height="20" viewBox="0 0 60 20"><rect id="bx" width="60" height="20"/></svg>'}[ch]
frames = {"d": '["M0 0 L60 20 M0 20 L60 0", "M0 0 L60 0 L60 20 L0 20 Z"]',
          "points": '["0,0 60,0 60,20 0,20", "0,20 60,20 60,0 0,0 30,10"]',
          "text": '["10", "11", "12", "13", "14"]',
          "fill": '["a", "b"]'}[ch]
put = {"d": 'el.setAttribute("d", v)', "points": 'el.setAttribute("points", v)',
       "text": 'el.textContent = v', "fill": 'el.setAttribute("class", "bx-" + v)'}[ch]
stage = ('<div class="panel" data-fx="blind">' + mark + '<i id="bh" data-hot="false"></i></div>\n  ')
css = '  #bx.bx-a { fill: #4f46e5; } #bx.bx-b { fill: #0e7c8c; }\n</style>'
js = """<script>
(function () {
  var el = document.getElementById("bx"), hot = document.getElementById("bh"), F = %s, LEAK = %s;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches, loop = null, i = 0;
  function frame(k) { var v = F[k]; %s; }
  function build() {
    if (loop) { clearInterval(loop); loop = null; }
    var on = MOTION.on;
    hot.setAttribute("data-hot", "true");
    if (reduced || (!on && !LEAK)) { frame(F.length - 1); return; }
    i = 0; frame(0);
    loop = setInterval(function () {
      i = (i + 1) %% F.length; frame(i);
      if (LEAK && MOTION.on) hot.setAttribute("data-hot", String(i %% 2 === 0));   /* the visible mark stops on Paused */
    }, 400);
  }
  window.FXREPLAY["blind"] = build;
  build();
})();
</script>
""" % (frames, "true" if leak == "1" else "false", put)
for a in ('<div class="panel" data-fx="probe">', '</style>'):
    if s.count(a) != 1:
        sys.exit("anchor missing: " + a)
s = s.replace('<div class="panel" data-fx="probe">', stage + '<div class="panel" data-fx="probe">', 1)
s = s.replace('</style>', css, 1) + js
open(dst, "w", encoding="utf-8").write(s)
PY
  then
    echo "  FAIL: blind-stage anchor no longer matches the fixture — not built"
    exit 2
  fi
}
for ch in d points text fill; do
  blind "blind-$ch.html" "$ch" 0
  code=$(run_gate "$TMP/blind-$ch.html")
  if [ "$code" = "0" ] && grep -q "^PASS  blind animates after replay" "$TMP/out"; then
    ok "sees a motion made only of $ch (1.9.0 called it frozen)"
  else
    bad "motion made only of $ch: expected the gate silent with blind animating (exit $code)"; grep -E "^(FAIL|PASS  blind)" "$TMP/out" | head -3
  fi
done
for ch in text d; do
  blind "leak-$ch.html" "$ch" 1
  code=$(run_gate "$TMP/leak-$ch.html")
  if [ "$code" != "0" ] && grep -q "^FAIL  paused, but these kept moving.*blind" "$TMP/out"; then
    ok "fires when Paused leaves a $ch channel moving (1.9.0 passed it)"
  else
    bad "Paused leaking through $ch not caught (exit $code)"; grep -E "^(FAIL|PASS  cog)" "$TMP/out" | head -3
  fi
done

# ── 13 · the two gates read one frame (fast, no browser) ───────────────────
# verify-narration.mjs compares a moving stage's rest frame with the same two lists; when they parted (1.9.0), the
# narration gate could not see a stroke-dashoffset the motion gate could.
NARR="$REPO/skills/gabe-artifact/tools/verify-narration.mjs"
if [ -n "$(grep -E '^const FP_(STYLE|ATTR) = ' "$GATE")" ] && diff <(grep -E '^const FP_(STYLE|ATTR) = ' "$GATE") <(grep -E '^const FP_(STYLE|ATTR) = ' "$NARR") >/dev/null; then
  ok "verify-motion and verify-narration read the same channels"
else
  bad "the two gates' frame lists differ (or are missing)"
fi

echo "artifact-motion: $pass passed, $fail failed"
[ "$fail" -eq 0 ] || exit 1
