#!/usr/bin/env bash
# KDBP CHECKPOINT — PreToolUse hook for Bash (git commit detection)
# 1) Reminds to use /gabe-commit instead of raw git commit.
# 2) D7 deterministic WARNS (never blocks — debts warn; only plan-proof-guard blocks lies):
#    · a STAGED NEW test file with no C[N] id marker (see gabe-red references/red-spec.md)
#    · a declared case id (current phase's `cases` record) that greps 0 hits in the corpus
set -euo pipefail
if [ -f ".kdbp/BEHAVIOR.md" ]; then
  input=$(cat)
  # Fast exit: both checks below need `git commit` or a PLAN file in the command. Every other
  # Bash call leaves here, before Python starts (measured idle: ~4 ms vs ~27 ms; under load the
  # Python start was what ran into the 5 s timeout). A raw-JSON superset: JSON escapes neither
  # the space in `git commit` nor the letters of `PLAN.json`/`PLAN.md`.
  case "$input" in *"git commit"*|*PLAN.json*|*PLAN.md*) ;; *) exit 0 ;; esac
  # Extract tool_input.command with a real JSON parse (the grep '[^"]*' form truncates at the
  # first escaped quote — `echo "building" && git commit` would slip through), then emit it
  # with quoted spans removed so a `git commit` inside a quoted ARGUMENT (git log --grep
  # "; git commit") never false-triggers. Stripping happens ONLY when shlex confirms the
  # quoting is balanced — an unterminated quote (typo) keeps the raw command, so a real
  # `git commit` can never be swallowed (false-warn over false-silence; a parity count
  # cannot make that guarantee). Grep fallback (raw, unstripped) when python3 is absent.
  cmd_bare=""
  if command -v python3 >/dev/null 2>&1; then
    cmd_bare=$(printf '%s' "$input" | python3 -c '
import json, re, shlex, sys
try:
    cmd = json.load(sys.stdin).get("tool_input", {}).get("command", "")
except Exception:
    cmd = ""
bare = cmd
try:
    shlex.split(cmd)  # raises ValueError on unbalanced quoting
    bare = re.sub(r"\"[^\"]*\"", "", cmd)
    bare = re.sub(r"\x27[^\x27]*\x27", "", bare)
except ValueError:
    pass  # unbalanced (typo) → keep raw; never strip on a guess
print(bare)' 2>/dev/null || true)
  fi
  if [ -z "$cmd_bare" ]; then
    cmd_bare=$(printf '%s' "$input" | grep -o '"command"[[:space:]]*:[[:space:]]*"[^"]*"' | head -1 | sed 's/"command"[[:space:]]*:[[:space:]]*"//' | sed 's/"$//' || true)
  fi
  # --- shell-side PLAN edit warn: plan-proof-guard watches Write/Edit tools only; a
  #     sed/jq/python/redirect touching the PLAN mirrors slips past the lie-block unseen.
  #     Warn-tier (a bypass ATTEMPT is a debt; the lie, if any, is caught on the next
  #     tool-side PLAN write). Reads (cat/grep/jq without -i etc.) stay silent via the
  #     mutation-verb requirement.
  if [ -n "$cmd_bare" ] && printf '%s' "$cmd_bare" | grep -qE '\.kdbp/PLAN\.(json|md)' 2>/dev/null; then
    if printf '%s' "$cmd_bare" | grep -qE '(sed[[:space:]]+-i|[[:space:]]-i[[:space:]].*\.kdbp/PLAN|jq .*>[[:space:]]*[^>]*\.kdbp/PLAN|>[[:space:]]*[^>]*\.kdbp/PLAN\.(json|md)|tee[[:space:]]+[^|]*\.kdbp/PLAN|python3?[[:space:]].*\.kdbp/PLAN)' 2>/dev/null; then
      echo "[WARN] KDBP PLAN-EDIT: shell-side edit of .kdbp/PLAN.* — plan-proof-guard cannot see this write (it watches Write/Edit tools). Use the Edit/Write tool or a real parser via the skill steps; the honesty checks run there."
    fi
  fi

  if [ -n "$cmd_bare" ] && printf '%s' "$cmd_bare" | grep -qE '(^|&&[[:space:]]*|;[[:space:]]*)git commit' 2>/dev/null; then
      echo "[WARN] KDBP CHECKPOINT: Use /gabe-commit instead of raw git commit"

      # --- C-ID warn: new test files staged without an id marker ---
      # NUL-delimited so filenames with spaces/globs survive (an unquoted for-loop word-splits)
      while IFS= read -r -d '' f; do
        [ -f "$f" ] || continue
        if ! printf '%s' "$f" | grep -qE '(^|/)tests?/|(^|/)test_[^/]+\.|\.(test|spec)\.[a-zA-Z]+$'; then
          continue
        fi
        # token must not ride inside another word (SEC101, RFC1234, UTC2024 are not case ids);
        # ERE form of red-spec's anchored pattern — portable, no grep -P dependency
        if ! grep -qE '(^|[^A-Za-z0-9])C[0-9]{1,5}([^0-9]|$)' "$f" 2>/dev/null; then
          echo "[WARN] C-ID: new test file $f carries no C[N] case id (gabe-red red-spec — ids are born in test names)"
        fi
      done < <(git diff --cached --name-only --diff-filter=A -z 2>/dev/null || true)

      # --- declared-case warn: the current phase's case ids must exist in the corpus ---
      if [ -f ".kdbp/PLAN.json" ] && command -v python3 >/dev/null 2>&1; then
        ids=$(python3 -c '
import json,re
try:
    p=json.load(open(".kdbp/PLAN.json"))
    cur=str(p.get("current_phase",""))
    for ph in p.get("phases",[]) or []:
        if str(ph.get("id"))==cur:
            print(" ".join(sorted(set(re.findall(r"(?<![A-Za-z0-9])C[0-9]{1,5}(?![0-9])", ph.get("cases") or "")))))
except Exception:
    pass' 2>/dev/null || true)
        if [ -n "$ids" ]; then
          # ONE corpus pass collects every id present; each declared id is then a set lookup. A
          # git grep per id cost 1.2–1.5 s each in an 8k-file repo, so 4 ids ran past the 5 s
          # hook timeout. Same rule as red-spec's ERE (no alnum before, no digit after, so C147
          # never rides on C1472 or ABC147): the pattern consumes the char BEFORE the id, never
          # the one after, so adjacent ids (test_C147_C148, "C1,C2") each match; 6+ digit runs
          # drop after. Exclude .kdbp — the PLAN that DECLARES the id must not satisfy its own
          # corpus check. -I skips binaries: an id that lives only in a binary is no test.
          found=" $(git grep -ohIE '(^|[^A-Za-z0-9])C[0-9]+' -- ':(exclude).kdbp' 2>/dev/null \
            | grep -oE 'C[0-9]+' | grep -xE 'C[0-9]{1,5}' | sort -u | tr '\n' ' ' || true)"
          for cid in $ids; do
            case "$found" in
              *" $cid "*) ;;
              *) echo "[WARN] C-ID: declared $cid (current phase Cases record) greps 0 hits in the corpus — write the test with $cid in its name, or fix the id in the Cases record" ;;
            esac
          done
        fi
      fi
  fi
fi
