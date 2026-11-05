#!/bin/bash
# Runs a project's test suite and keeps one result per test, for tests_match.py.
# Usage: run-tests.sh <dir> <kind> <out-prefix> [extra runner args...]
#   kind: pytest | vitest | jest | auto   (auto: pyproject.toml → pytest; package.json naming vitest or jest)
#   writes <out-prefix>.xml (pytest, vitest: JUnit) or <out-prefix>.json (jest) and <out-prefix>.log
# The runner's exit code is kept in the log; this script exits 0 when a result file was written, 2 otherwise.
# Uses `uv run` for pytest when the folder or a parent has uv.lock. Inside one heavy slot when heavy exists.
if [ -z "${GABE_SIMPLIFY_IN_HEAVY:-}" ] && [ "${GABE_SIMPLIFY_NO_HEAVY:-}" != 1 ]; then
  H=$(command -v heavy || { [ -x "$HOME/.local/bin/heavy" ] && echo "$HOME/.local/bin/heavy"; })
  [ -n "$H" ] && exec env GABE_SIMPLIFY_IN_HEAVY=1 "$H" bash "$0" "$@"
fi
dir=$1; kind=$2; out=$3; shift 3
case $out in /*) ;; *) out=$PWD/$out ;; esac
cd "$dir" || exit 9
if [ "$kind" = auto ]; then
  if [ -f pyproject.toml ] || [ -f pytest.ini ] || [ -f setup.cfg ]; then kind=pytest
  elif [ -f package.json ] && grep -q '"vitest"' package.json; then kind=vitest
  elif [ -f package.json ] && grep -q '"jest"' package.json; then kind=jest
  else echo "run-tests: cannot tell the runner in $dir; pass pytest, vitest or jest" >&2; exit 2; fi
fi
uvlock() { d=$PWD; while [ "$d" != / ]; do [ -f "$d/uv.lock" ] && return 0; d=$(dirname "$d"); done; return 1; }
rm -f "$out.xml" "$out.json"
case $kind in
  pytest) if uvlock; then py=(uv run pytest); else py=(python3 -m pytest); fi
          "${py[@]}" -q -p no:cacheprovider --junitxml="$out.xml" "$@" > "$out.log" 2>&1 ;;
  vitest) npx vitest run --reporter=junit --outputFile="$out.xml" "$@" > "$out.log" 2>&1 ;;
  jest)   npx jest --runInBand --json --outputFile="$out.json" "$@" > "$out.log" 2>&1 ;;
  *) echo "run-tests: unknown kind $kind" >&2; exit 2 ;;
esac
e=$?
echo "runner exit $e" >> "$out.log"
[ -s "$out.xml" ] || [ -s "$out.json" ] || { echo "run-tests: no result file written (runner exit $e); see $out.log" >&2; exit 2; }
echo "runner exit $e · results in $(ls "$out".xml "$out".json 2>/dev/null)"
