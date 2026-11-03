#!/usr/bin/env bash
# suite-doctor — drift check: repo vs ~/.claude (Claude Code is the only harness).
#
# The standing rule this enforces (investigation 2026-07, plan step 0.1):
#   suite changes land in the REPO first; installs are regenerated via
#   ./install.sh, never patched in place. This script makes silent drift
#   visible. Exit 0 = clean, exit 1 = drift found.
#
# Usage: scripts/suite-doctor.sh [--quiet]
set -u
REPO="$(cd "$(dirname "$0")/.." && pwd)"
QUIET="${1:-}"
drift=0

hash_of() { [ -f "$1" ] && md5sum "$1" | cut -d' ' -f1 || echo "MISSING"; }

report() { # status path detail
  drift=1
  echo "DRIFT  $1  $2"
}

check_pair() { # repo_file install_file label
  local rh ih
  rh=$(hash_of "$1"); ih=$(hash_of "$2")
  if [ "$rh" != "$ih" ]; then
    if [ "$ih" = "MISSING" ]; then report "$3" "missing from install: $2"
    elif [ "$rh" = "MISSING" ]; then report "$3" "exists only in install (never committed): $2"
    else report "$3" "differs: $2"
    fi
  fi
}

check_home() { # home label
  local home="$1" label="$2"
  [ -d "$home" ] || { echo "SKIP   $label — $home not present"; return; }
  # skills
  for d in "$REPO"/skills/gabe-*/; do
    name=$(basename "$d")
    while IFS= read -r f; do
      rel="${f#"$d"}"
      check_pair "$f" "$home/skills/$name/$rel" "$label"
    done < <(find "$d" -type f ! -path '*node_modules*' ! -path '*__pycache__*')
    # files present in install but not in repo
    if [ -d "$home/skills/$name" ]; then
      while IFS= read -r f; do
        rel="${f#"$home"/skills/"$name"/}"
        [ -f "$d$rel" ] || report "$label" "exists only in install (never committed): $f"
      done < <(find "$home/skills/$name" -type f ! -path '*__pycache__*')
    fi
  done
  # whole skill dirs present in the install but absent from the repo glob — decommissioned
  # skills (skills/_archive/) must leave the install too, or they stay live and triggerable
  for d in "$home"/skills/gabe-*/; do
    [ -d "$d" ] || continue
    name=$(basename "$d")
    [ -d "$REPO/skills/$name" ] || report "$label" "orphaned skill still installed (not in repo skills/ — decommissioned? remove): $d"
  done
  # commands retired (B2 skills-only migration) — any surviving gabe command file is a straggler
  for f in "$home"/commands/gabe-*.md; do
    [ -e "$f" ] || continue
    report "$label" "retired surface still installed (commands are gone — remove): $f"
  done
  # kdbp session hooks (repo scripts/hooks/kdbp/* → <home>/scripts/hooks/kdbp/*, both directions)
  while IFS= read -r f; do
    rel="${f#"$REPO"/scripts/hooks/kdbp/}"
    check_pair "$f" "$home/scripts/hooks/kdbp/$rel" "$label"
  done < <(find "$REPO/scripts/hooks/kdbp" -type f 2>/dev/null)
  if [ -d "$home/scripts/hooks/kdbp" ]; then
    while IFS= read -r f; do
      rel="${f#"$home"/scripts/hooks/kdbp/}"
      [ -f "$REPO/scripts/hooks/kdbp/$rel" ] || report "$label" "retired hook still installed (A2 KDBP-lite — remove): $f"
    done < <(find "$home/scripts/hooks/kdbp" -type f)
  fi
  # templates (repo templates/* → <home>/templates/gabe/*, both directions;
  # bytecode caches from local python runs are neither shipped nor compared)
  while IFS= read -r f; do
    rel="${f#"$REPO"/templates/}"
    check_pair "$f" "$home/templates/gabe/$rel" "$label"
  done < <(find "$REPO/templates" -type f ! -path '*__pycache__*' ! -name '*.pyc')
  if [ -d "$home/templates/gabe" ]; then
    while IFS= read -r f; do
      rel="${f#"$home"/templates/gabe/}"
      [ -f "$REPO/templates/$rel" ] || report "$label" "exists only in install (never committed): $f"
    done < <(find "$home/templates/gabe" -type f ! -path '*__pycache__*' ! -name '*.pyc')
  fi
}

check_home "$HOME/.claude" "claude"

# ---- suite invariants (meta-review 2026-07-16: the five review rounds' recurring classes) ----
check_invariants() {
  # P2/P4 + G3 (alignment review 2026-07-22) — EVERY zero-arg battery under
  # tests/*/run.sh must run green: one invariant, so a new battery is enforced
  # the day it lands and a dead one rots loudly instead of silently. A missing
  # required harness is a report, not a CLEAN (M32). Non-battery CLIs opt out
  # here BY NAME with their reason — the contract for batteries is zero-arg.
  [ -f "$REPO/tests/hooks/run.sh" ] || report "invariant" "hook harness MISSING: tests/hooks/run.sh"
  # GABE_DOCTOR_NO_BATTERIES=1 skips the sweep (tests/doctor proves the doctor's OWN invariants without a
  # 2–4 min battery run; a session checking install parity alone can use it too) — said out loud, never CLEAN-silent.
  [ "${GABE_DOCTOR_NO_BATTERIES:-0}" = 1 ] && echo "  INFO   battery sweep SKIPPED (GABE_DOCTOR_NO_BATTERIES=1) — not a full CLEAN"
  for h in "$REPO"/tests/*/run.sh; do
    [ "${GABE_DOCTOR_NO_BATTERIES:-0}" = 1 ] && break
    [ -f "$h" ] || continue
    case "$h" in
      */tests/_archive/*) continue ;;
      */tests/scope-prompt-harness/*) continue ;;  # arg-driven CLI, needs API key — not a zero-arg battery
    esac
    _out=$(bash "$h" 2>&1); _rc=$?
    if [ $_rc -ne 0 ]; then
      report "invariant" "harness FAILING — run: bash ${h#"$REPO"/}"
    elif echo "$_out" | grep -qiE "SKIP ⚠|DID NOT RUN|SKIPPED-COVERAGE"; then
      # report-never-gate: a green exit that SKIPPED coverage (no chrome/ts on this host)
      # must not read as full CLEAN — surface it so a fresh machine knows to provision.
      echo "  INFO   ${h#"$REPO"/} passed but SKIPPED coverage: $(echo "$_out" | grep -iE "SKIP ⚠|DID NOT RUN" | head -1 | sed 's/^ *//')"
    fi
  done
  # P3 — version parity: SKILL.md metadata.version must match the CLAUDE.md Capabilities row.
  # An UNPARSEABLE version stanza is itself drift (M31): the old sed silently
  # skipped any frontmatter that drifted from the two-space shape.
  for d in "$REPO"/skills/gabe-*/; do
    name=$(basename "$d")
    sv=$(sed -n 's/^  version: \([0-9.]*\)$/\1/p' "$d/SKILL.md" | head -1)
    cv=$(sed -n "s/^| \*\*$name\*\* | \([0-9.]*\) |.*/\1/p" "$REPO/CLAUDE.md" | head -1)
    if [ -z "$sv" ]; then
      report "invariant" "unparseable version frontmatter: $name (expected '  version: X.Y.Z')"
    elif [ "$sv" != "$cv" ]; then
      report "invariant" "version drift: $name SKILL.md=$sv vs CLAUDE.md=${cv:-NO ROW}"
    fi
  done
  # M27 — the always-loaded dispatch surface: description+when_to_use chars per
  # skill against the suite's own 1,536 cap (prose-only until now), and the
  # aggregate printed every run so growth is visible, never sensed.
  while IFS= read -r line; do
    case "$line" in
      OVER\ *) report "invariant" "dispatch surface over the 1,536-char cap: ${line#OVER }" ;;
      TOTAL\ *) [ "$QUIET" = "--quiet" ] || echo "INFO   dispatch surface: ${line#TOTAL }" ;;
    esac
  done < <(python3 - "$REPO" <<'PY'
import re, sys
from pathlib import Path
total = 0
for skill in sorted(Path(sys.argv[1]).glob("skills/gabe-*/SKILL.md")):
    text = skill.read_text()
    m = re.match(r"\A---\n(.*?)\n---\n", text, re.S)
    if not m:
        continue
    fm, chars = m.group(1), 0
    for key in ("description", "when_to_use"):
        km = re.search(rf"^{key}:(.*?)(?=^\S|\Z)", fm, re.S | re.M)
        if km:
            chars += len(" ".join(km.group(1).split()))
    total += chars
    if chars > 1536:
        print(f"OVER {skill.parent.name} = {chars} chars")
print(f"TOTAL {total} chars across the installed skills' frontmatter")
PY
)
  # P3 — skill-count claims in the two hand-kept indexes vs the directory truth
  n=$(ls -d "$REPO"/skills/gabe-*/ 2>/dev/null | wc -l)
  for f in CLAUDE.md README.md; do
    while IFS= read -r claim; do
      [ "$claim" = "$n" ] || report "invariant" "$f claims ($claim skills) but skills/gabe-*/ has $n"
    done < <(grep -oE '\([0-9]+ skills\)' "$REPO/$f" | grep -oE '[0-9]+')
  done
  # P6 — portability: shipped surfaces must not couple to one machine
  # (pattern split so this script never matches itself; bytecode caches excluded;
  # example probes/ excluded — AUTHOR-TIME playwright instruments, machine-bound
  # BY DESIGN with the fresh-machine recipe in their run.sh headers; they never
  # execute on a twin machine, so the operator path is not a portability leak)
  op_path="/home/""khujta"
  hits=$(grep -rl "$op_path" "$REPO"/skills "$REPO"/templates "$REPO"/scripts "$REPO"/prompts "$REPO"/schemas "$REPO/install.sh" 2>/dev/null | grep -vE '_archive|__pycache__|\.pyc$|/example/[^/]+/probes/' || true)
  [ -n "$hits" ] && report "invariant" "operator-machine path in shipped surface(s): $(echo "$hits" | tr '\n' ' ')"
  bare=$(grep -rn '\$GABE_SUITE_ROOT' "$REPO"/templates "$REPO"/skills 2>/dev/null | grep -v 'GABE_SUITE_ROOT:-' || true)
  [ -n "$bare" ] && report "invariant" "bare \$GABE_SUITE_ROOT (no :-\$HOME/.claude fallback): $(echo "$bare" | cut -d: -f1-2 | tr '\n' ' ')"
  # The install root's old name: nothing sets it any more (settings.json wires the hooks with
  # GABE_SUITE_ROOT), so a use of it in a shipped surface or an installed doc is a stale name.
  # Pattern split so this script never matches itself.
  old_root="ECC""_ROOT"
  stale=$(grep -rn "$old_root" "$REPO"/skills "$REPO"/templates "$REPO"/scripts "$REPO"/prompts "$REPO"/schemas "$REPO/install.sh" \
    "$REPO/README.md" "$REPO/docs/README.md" "$REPO/docs/WORKFLOW.md" "$REPO/docs/GAPS.md" "$REPO/docs/suite-state-audit.md" \
    "$REPO/docs/workflows" "$REPO/docs/architecture" 2>/dev/null | grep -vE '_archive|__pycache__|\.pyc' || true)
  [ -n "$stale" ] && report "invariant" "old install-root name $old_root (rename to GABE_SUITE_ROOT): $(echo "$stale" | cut -d: -f1-2 | tr '\n' ' ')"
  # G1 — runtime docs must never present an ARCHIVED skill in INVOCABLE form:
  # docs/WORKFLOW.md, docs/GAPS.md, docs/workflows/ and prompts/ install as
  # live guidance, and a /gabe-<archived> there routes users to a skill that
  # no longer exists. Non-invocable mentions (archive paths, prose history)
  # stay legal — the check keys on the slash-command form only.
  for d in "$REPO"/skills/_archive/*/; do
    [ -d "$d" ] || continue
    slug=$(basename "$d")
    hits=$(grep -rlE "(^|[[:space:]\`(|])/$slug\b" \
      "$REPO/docs/WORKFLOW.md" "$REPO/docs/GAPS.md" \
      "$REPO/docs/workflows" "$REPO/prompts" 2>/dev/null || true)
    [ -n "$hits" ] && report "invariant" "archived skill /$slug still presented as live in: $(echo "$hits" | tr '\n' ' ')"
  done
  # P3/P4 — docsite staleness. The check itself lives in its own script so it
  # can be exercised by a battery against fixture repos: inline here it could
  # only ever run against this repo, and a check that compares against files
  # that no longer exist reports CLEAN forever. See tests/docsite-staleness/.
  while IFS= read -r line; do
    report "invariant" "$line"
  done < <(bash "$REPO/scripts/checkers/docsite-staleness.sh" "$REPO" 2>/dev/null | grep '^docsite: ' | grep -v 'source(s) checked')
  # gabe-map MCP registration — INFO only, never DRIFT: registration is the operator's ask-first
  # consent, but an unregistered server must be VISIBLE ("the tools aren't showing" is not a
  # re-install). Own script + battery (tests/mcp-registration) so it can be proven to fire.
  while IFS= read -r line; do echo "  INFO   $line"; done < <(bash "$REPO/scripts/checkers/mcp-registration.sh" 2>/dev/null)
}
check_invariants

if [ "$drift" -eq 0 ]; then
  if [ "${GABE_DOCTOR_NO_BATTERIES:-0}" = 1 ]; then
    # the last line is the one a session copies and records — it must not claim a sweep that never ran
    [ "$QUIET" = "--quiet" ] || echo "suite-doctor: CLEAN (INSTALL PARITY + INVARIANTS ONLY — battery sweep skipped, NOT a full CLEAN)"
  else
    [ "$QUIET" = "--quiet" ] || echo "suite-doctor: CLEAN — repo and ~/.claude are in sync."
  fi
  exit 0
else
  echo "suite-doctor: DRIFT FOUND — reconcile via the repo (commit repo-ward captures, then ./install.sh). Never patch installs in place."
  exit 1
fi
