#!/usr/bin/env bash
# gabe-lab battery — the executable contract of skills/gabe-lab.
#
# The skill turns one app's UI tuning lab into a kit + method any app can use. What can silently go wrong is mostly in
# the joints: a project's own word baked into a shipped file, an arrow function in a file that must open from disk, a
# vendored kit that drifted from its source, a scaffold that overwrites the owner's block, a line the lab writes and
# cannot read back, a ruling that loses the other mode, a page that points at a file that is not there. Each case
# below FIRES on the broken input (a temp copy with the fault planted) and stays SILENT on the good one.
#
#   bash tests/gabe-lab/run.sh                      hermetic: node only, temp dirs, no browser          (fast)
#   GABE_LAB_BROWSER=1 bash tests/gabe-lab/run.sh   + the browser cases: capture against the demo app, check.mjs on
#                                                     the demo and on a single-mode copy, check.mjs on a broken block
#
# Browser cases run one at a time, each wrapped in ~/.local/bin/heavy when it exists (the machine runs one heavy job at
# a time). NEVER run this battery itself under heavy: heavy's lock is not re-entrant, so the cases would deadlock.
# GABE_LAB_SKILL=<dir> points the battery at another copy of the skill. jsdom (JSDOM_DIR=<dir holding node_modules/jsdom>)
# adds the capture-access cases of core.test.mjs; without it they are skipped with a note.
# Exit 0 = all pass, 1 = a case failed, 2 = a file the skill must ship is missing.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../.." && pwd)"
SK="${GABE_LAB_SKILL:-$REPO/skills/gabe-lab}"
TMP="$(mktemp -d)"
export GABE_LAB_TMP="$TMP" GABE_LAB_SKILL="$SK"
trap 'rm -rf "$TMP"' EXIT

# the browser cases take heavy's lock themselves; a battery already holding it (fd 9 is heavy's lock) would deadlock on them
if [ "$(readlink /proc/$$/fd/9 2>/dev/null)" = "/dev/shm/heavy.lock" ]; then
  echo "⛔ run this battery directly, not under heavy: its browser cases wrap themselves (the lock is not re-entrant)"; exit 2
fi

pass=0; fail=0
ok(){ echo "  ok: $1"; pass=$((pass+1)); }
bad(){ echo "  FAIL: $1"; fail=$((fail+1)); }

# relay <title> <cmd...>: run a case file, print its lines, count its "  ok:" and "  FAIL:" lines
relay(){
  local title="$1"; shift
  local out rc p f
  out=$("$@" 2>&1); rc=$?
  echo "$out" | grep -v '^  (' 
  p=$(grep -c '^  ok: ' <<<"$out"); f=$(grep -c '^  FAIL: ' <<<"$out")
  pass=$((pass+p)); fail=$((fail+f))
  if [ $rc -ne 0 ] && [ "$f" -eq 0 ]; then bad "$title crashed (exit $rc): $(tail -3 <<<"$out" | tr '\n' ' ')"; fi
}

# ---- required files: the battery is meaningless without them ----
need=(
  SKILL.md references/method.md references/block-contract.md references/lines.md references/rail-and-views.md
  references/capture.md references/config.md references/lessons.md
  kit/VERSION kit/lab.css kit/lab-rail.css kit/skins/apple.css
  kit/lab-icons.js kit/lab-glyphs.js kit/lab-core.js kit/lab-core-lines.js kit/lab-capture.js
  kit/lab-rail-cards.js kit/lab-rail.js kit/lab-side.js kit/lab-side.css kit/lab-stage-views.js kit/lab-stage.js kit/lab-go.js kit/lab-index.js
  tools/_playwright.mjs tools/build-icons.mjs tools/capture.mjs tools/capture-assets.mjs tools/capture-css.mjs
  tools/capture-css.selftest.mjs tools/capture-inpage.mjs tools/check.mjs tools/check-block.mjs tools/check-go.mjs tools/check-side.mjs tools/check-lib.mjs
  tools/check-pages.mjs tools/check-roundtrip.mjs tools/kit-order.mjs tools/lines.mjs tools/rule.mjs tools/rule-diff.mjs
  tools/scaffold.mjs tools/scaffold-pages.mjs tools/icons.mjs
  templates/block.example.js templates/capture.config.example.json templates/capture.hooks.example.mjs templates/lab.config.example.js
  examples/demo/app/index.html examples/demo/app/tidy.css examples/demo/app/tidy.js examples/demo/app/avatar.svg
  examples/demo/lab/lab.config.js examples/demo/lab/capture.config.json examples/demo/lab/rulings.js
  examples/demo/lab/topbar.js examples/demo/lab/list.js examples/demo/lab/card.js
  examples/demo/lab/topbar.html examples/demo/lab/list.html examples/demo/lab/card.html examples/demo/lab/index.html examples/demo/lab/screen.html
  examples/demo/lab/capture/snapshot.js examples/demo/lab/capture/snapshot.css examples/demo/lab/capture/fonts.css
  examples/demo/lab/kit/VERSION
)
for f in "${need[@]}"; do
  [ -f "$SK/$f" ] || { echo "⛔ missing: ${SK#$REPO/}/$f"; exit 2; }
done
for f in "$HERE"/{lib,static.test,core.test,rail.test,screens.test,side.test,go.test,guards.test,tools.test,scaffold.test,lines.test,rule.test,latest.test,slide.test,browser.test,browser-rail.test,browser-latest.test,browser-go.test,browser-side.test,browser-slide.test}.mjs; do
  [ -f "$f" ] || { echo "⛔ missing: tests/gabe-lab/$(basename "$f")"; exit 2; }
done
command -v node >/dev/null || { echo "⛔ node is required"; exit 2; }
node -e 'process.exit(+process.versions.node.split(".")[0] >= 18 ? 0 : 1)' || { echo "⛔ node >= 18 is required"; exit 2; }

if [ -z "${GABE_LAB_NESTED:-}" ]; then
  echo "required files"
  cp -r "$SK" "$TMP/skill-missing" && rm "$TMP/skill-missing/tools/rule.mjs"
  out=$(GABE_LAB_NESTED=1 GABE_LAB_SKILL="$TMP/skill-missing" bash "$0" 2>&1); rc=$?
  [ $rc -eq 2 ] && grep -q "tools/rule.mjs" <<<"$out" && ok "FIRES: a skill missing tools/rule.mjs makes the battery exit 2, naming it" || bad "a missing file was not refused (rc=$rc): $(head -2 <<<"$out" | tr '\n' ' ')"
  rm -rf "$TMP/skill-missing"
  ok "every file the skill must ship is present (${#need[@]} checked)"
fi

echo "static: words, ES5, size, syntax, vendored kit, skill text"
relay static node "$HERE/static.test.mjs"
echo "kit core (node only)"
relay core node "$HERE/core.test.mjs"
echo "rail: tabs, the open tab, strings, lab-rail.css (node only)"
relay rail node "$HERE/rail.test.mjs"
echo "the latest round: each block's own, since / valuesSince marks in the rail, the head chip, the guards (node only)"
relay latest node "$HERE/latest.test.mjs"
echo "a slider: option.slide's range, its ticks in rows, the guards, the wiring (node only)"
relay slide node "$HERE/slide.test.mjs"
echo "screens, the Look tab in sections, unlisted, a part's options, ctx.take (node only)"
relay screens node "$HERE/screens.test.mjs"
echo "the Use case panel: what the stage shows on the right, the rail's tab bands, Go to (node only)"
relay side node "$HERE/side.test.mjs"
echo "go to it, Go back, Undo: part.spot, the script on every page, the strings (node only)"
relay go node "$HERE/go.test.mjs"
echo "guards: the mistakes the kit and tools name"
relay guards node "$HERE/guards.test.mjs"
echo "tools: selftest, usage, refusals"
relay tools node "$HERE/tools.test.mjs"
echo "scaffold"
relay scaffold node "$HERE/scaffold.test.mjs"
echo "lines: the demo lab round-trips"
relay lines node "$HERE/lines.test.mjs"
echo "rule"
relay rule node "$HERE/rule.test.mjs"

# ---- browser cases: only with GABE_LAB_BROWSER=1, one at a time, each under heavy when it exists ----
if [ "${GABE_LAB_BROWSER:-}" = "1" ]; then
  HEAVY="$HOME/.local/bin/heavy"
  if [ -x "$HEAVY" ]; then wrap=("$HEAVY"); else wrap=(); echo "  note: ~/.local/bin/heavy not found, browser cases run unwrapped"; fi
  if node --input-type=module -e "await import('$SK/tools/_playwright.mjs')" >/dev/null 2>&1; then
    for c in capture capture-fire capture-guards kit-capture kit-light rail-tabs check-demo check-guards check-single check-fire; do
      echo "browser: $c"
      relay "browser $c" "${wrap[@]}" node "$HERE/browser.test.mjs" "$c"
    done
    echo "browser: rail-fixes"
    relay "browser rail-fixes" "${wrap[@]}" node "$HERE/browser-rail.test.mjs"
    echo "browser: the latest round's marks"
    relay "browser latest" "${wrap[@]}" node "$HERE/browser-latest.test.mjs"
    echo "browser: go-to, Go back, Undo, Copy"
    relay "browser go" "${wrap[@]}" node "$HERE/browser-go.test.mjs"
    echo "browser: the three areas - the Use case panel, the top bar, the tab bands, Go to, folded and open"
    relay "browser side" "${wrap[@]}" node "$HERE/browser-side.test.mjs"
    echo "browser: a slider - ticks on their stops, live while moving, a pick on release, the focus kept"
    relay "browser slide" "${wrap[@]}" node "$HERE/browser-slide.test.mjs"
  else
    echo "browser"
    bad "playwright does not resolve (PLAYWRIGHT_DIR, npm i playwright, or the suite's gabe-docsite): browser cases cannot run"
  fi
else
  echo "browser cases skipped (GABE_LAB_BROWSER=1 runs them)"
fi

echo
echo "gabe-lab battery: $pass passed, $fail failed"
[ $fail -eq 0 ]
