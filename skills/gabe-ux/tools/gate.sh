#!/usr/bin/env bash
# gate.sh <work-dir> [page.html …] — the review's gate pass, strictly serial: per page gabe-artifact's chrome gate,
# then its motion gate; then check_hub.mjs on index.html. One browser at a time, never in parallel.
# Default pages: every F*.html plus overview.html and yardstick.html in the work dir.
# Logs and screenshots go to a fresh temp dir, printed at the end. Exit 0 only when every step passed.
set -u
WORK=$(cd "${1:?usage: gate.sh <work-dir> [page.html …]}" && pwd) || exit 2
shift
HERE=$(cd "$(dirname "$0")" && pwd)
ART="$HERE/../../gabe-artifact/tools"
[ -f "$ART/verify-artifact-chrome.mjs" ] || ART="$HOME/.claude/skills/gabe-artifact/tools"
[ -f "$ART/verify-artifact-chrome.mjs" ] || { echo "gabe-artifact's gates not found beside this skill or in ~/.claude/skills" >&2; exit 2; }
OUT=$(mktemp -d "${TMPDIR:-/tmp}/gabe-ux-gate.XXXXXX")
cd "$WORK" || exit 2
PAGES=${*:-$(ls F*.html overview.html yardstick.html 2>/dev/null)}
[ -n "$PAGES" ] || { echo "no pages in $WORK — run build_ux.py first" >&2; exit 2; }
failed=0
for page in $PAGES; do
  for step in chrome motion; do
    log="$OUT/${page%.html}.$step.log"
    if [ $step = chrome ]; then tool=verify-artifact-chrome.mjs; else tool=verify-motion.mjs; fi
    timeout 300 node "$ART/$tool" "$page" >"$log" 2>&1
    rc=$?
    [ $rc -eq 0 ] || failed=$((failed + 1))
    printf '%s\t%s\trc=%s\t%s\n' "${page%.html}" "$step" "$rc" "$(grep -v '^\s*$' "$log" | tail -1 | cut -c1-120)" | tee -a "$OUT/summary.tsv"
  done
done
if [ -f index.html ]; then
  timeout 300 node "$HERE/check_hub.mjs" index.html "$OUT" >"$OUT/hub.log" 2>&1
  rc=$?
  [ $rc -eq 0 ] || failed=$((failed + 1))
  printf 'hub\tcheck\trc=%s\t%s\n' "$rc" "$(tail -1 "$OUT/hub.log")" | tee -a "$OUT/summary.tsv"
fi
echo "logs: $OUT"
[ $failed -eq 0 ] && echo "GATE PASS" || { echo "GATE FAIL — $failed step(s)"; exit 1; }
