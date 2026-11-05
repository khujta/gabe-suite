#!/bin/bash
# Runs a project's checks one by one and writes each command, its last lines and its exit code.
# Usage: checks.sh <dir> <out-file> <command>...   Exit 0 when every command passes, 1 otherwise, 9 on a bad dir.
# On a machine with `heavy` (a slot limiter for heavy jobs), the whole list runs inside one heavy slot;
# GABE_SIMPLIFY_NO_HEAVY=1 turns that off.
if [ -z "${GABE_SIMPLIFY_IN_HEAVY:-}" ] && [ "${GABE_SIMPLIFY_NO_HEAVY:-}" != 1 ]; then
  H=$(command -v heavy || { [ -x "$HOME/.local/bin/heavy" ] && echo "$HOME/.local/bin/heavy"; })
  [ -n "$H" ] && exec env GABE_SIMPLIFY_IN_HEAVY=1 "$H" bash "$0" "$@"
fi
dir=$1; out=$2; shift 2
cd "$dir" || exit 9
fail=0
{ echo "# $(date -u +%FT%TZ) $(git rev-parse --short HEAD 2>/dev/null) $dir"
  for c in "$@"; do
    s=$(date +%s); o=$(bash -c "$c" 2>&1); e=$?
    [ $e -ne 0 ] && fail=1
    echo "## $c"; printf '%s\n' "$o" | sed -E $'s/\033\\[[0-9;]*m//g' | tail -6
    echo "exit $e · $(( $(date +%s) - s )) s"
  done
  echo "# result: $([ $fail -eq 0 ] && echo all pass || echo FAIL)"
} > "$out"
tail -1 "$out"
exit $fail
