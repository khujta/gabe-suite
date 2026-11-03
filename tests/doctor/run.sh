#!/usr/bin/env bash
# suite-doctor fixture battery — the executable contract of scripts/suite-doctor.sh, the repo's TOP-LEVEL gate.
#
# The doctor enforces CLAUDE.md's fixture rule on every other checker ("a checker that cannot be shown to fail is
# not evidence") and was, until 2026-09-10, the largest violation of it: nothing proved any of its invariants could
# FIRE. This battery proves seven of them FIRE and that a clean tree stays SILENT — hermetically: the WORKING TREE's
# tracked files are copied to a temp repo (so the doctor under test is the one you just edited — TRACKED files only, so the untracked-but-installed direction is PLANTED below), `install.sh` lands
# that copy under a FAKE $HOME, and the doctor compares the two. GABE_DOCTOR_NO_BATTERIES=1 skips the G3 sweep (the
# sweep is every other battery's job, and would recurse into this one); the skip must be LOUD — a case pins that.
#   FIRE    — install byte parity (missing from install · differs · a repo file the tar never carried · an install
#             file with no repo counterpart) · SKILL.md ⇄ CLAUDE.md version drift · an UNPARSEABLE version stanza ·
#             the (N skills) count claim
#   SILENT  — a freshly installed copy of the tree reads CLEAN, exit 0, with the sweep-skipped INFO line printed
# Cost ≈ 25 s (one install + eight doctor runs at ~2 s each). Exit 0 = all pass.
set -u
cd "$(dirname "$0")/../.."
pass=0; fail=0
ok()  { pass=$((pass+1)); }
bad() { fail=$((fail+1)); echo "FAIL: $1"; }

T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T/repo" "$T/home"
# The working tree's TRACKED files (index = staged deletions already gone; an unstaged deletion is skipped, never fatal).
git ls-files -z | tar --null -T - -cf - --ignore-failed-read 2>/dev/null | tar -x -C "$T/repo"
[ -f "$T/repo/scripts/suite-doctor.sh" ] && [ -f "$T/repo/install.sh" ] && ok || { bad "fixture: the working tree did not copy"; echo "doctor battery: $pass passed, $fail failed"; exit 1; }
( cd "$T/repo" && HOME="$T/home" bash ./install.sh >"$T/install.out" 2>&1 ) && grep -q "Installed [0-9]*/[0-9]* skills" "$T/install.out" \
  && ok || { bad "fixture: install.sh into the fake HOME"; tail -5 "$T/install.out"; echo "doctor battery: $pass passed, $fail failed"; exit 1; }

doctor() { HOME="$T/home" GABE_DOCTOR_NO_BATTERIES=1 bash "$T/repo/scripts/suite-doctor.sh" >"$T/$1.out" 2>&1; echo $?; }

# ── SILENT: the installed copy of the tree is CLEAN, and the skipped sweep says so ──
[ "$(doctor clean)" = 0 ] && grep -q "suite-doctor: CLEAN" "$T/clean.out" \
  && ok || { bad "SILENT: a freshly installed copy must read CLEAN (exit 0)"; grep -v "^  INFO" "$T/clean.out" | head -8; }
grep -q "battery sweep SKIPPED (GABE_DOCTOR_NO_BATTERIES=1) — not a full CLEAN" "$T/clean.out" \
  && ok || bad "SILENT is LOUD: the skipped sweep must print its INFO line (a CLEAN without batteries is not a full CLEAN)"
grep -q "suite-doctor: CLEAN (INSTALL PARITY + INVARIANTS ONLY — battery sweep skipped, NOT a full CLEAN)" "$T/clean.out" \
  && ok || bad "SILENT is LOUD: the VERDICT line itself is qualified when the sweep was skipped (the last line is what gets copied)"

# ── FIRE: version drift — SKILL.md says one thing, the CLAUDE.md row another ──
SK="$T/repo/skills/gabe-map/SKILL.md"; cp "$SK" "$T/skill.bak"
sed -i 's/^  version: [0-9.]*$/  version: 9.9.9/' "$SK"
[ "$(doctor ver)" = 1 ] && grep -q "version drift: gabe-map SKILL.md=9.9.9 vs CLAUDE.md=" "$T/ver.out" \
  && ok || { bad "FIRE: version drift names the skill and both numbers, exit 1"; grep DRIFT "$T/ver.out" | head -3; }

# ── FIRE: an UNPARSEABLE version stanza is itself drift (M31 — the old sed skipped it silently) ──
sed -i 's/^  version: 9\.9\.9$/version: 9.9.9/' "$SK"
[ "$(doctor unparse)" = 1 ] && grep -q "unparseable version frontmatter: gabe-map" "$T/unparse.out" \
  && ok || { bad "FIRE: a version line at the wrong indent is reported as UNPARSEABLE, never skipped"; grep DRIFT "$T/unparse.out" | head -3; }
cp "$T/skill.bak" "$SK"

# ── FIRE: the (N skills) count claim in CLAUDE.md drifts from skills/gabe-*/ ──
N=$(ls -d "$T/repo"/skills/gabe-*/ | wc -l); cp "$T/repo/CLAUDE.md" "$T/claude.bak"
sed -i "s/($N skills)/($((N+1)) skills)/" "$T/repo/CLAUDE.md"
[ "$(doctor count)" = 1 ] && grep -q "CLAUDE.md claims ($((N+1)) skills) but skills/gabe-\*/ has $N" "$T/count.out" \
  && ok || { bad "FIRE: the skill-count claim is checked against the directory truth"; grep DRIFT "$T/count.out" | head -3; }
cp "$T/claude.bak" "$T/repo/CLAUDE.md"

# ── FIRE: install byte parity — a file missing from the install, then one that differs ──
IN="$T/home/.claude/skills/gabe-red/SKILL.md"; cp "$IN" "$T/inst.bak"
rm -f "$IN"
[ "$(doctor missing)" = 1 ] && grep -q "missing from install: .*skills/gabe-red/SKILL.md" "$T/missing.out" \
  && ok || { bad "FIRE: a file the repo ships that the install lacks is named"; grep DRIFT "$T/missing.out" | head -3; }
cp "$T/inst.bak" "$IN"; echo "# patched in place" >>"$IN"
[ "$(doctor differs)" = 1 ] && grep -q "differs: .*skills/gabe-red/SKILL.md" "$T/differs.out" \
  && ok || { bad "FIRE: an install patched in place reads as 'differs' (never patch ~/.claude in place)"; grep DRIFT "$T/differs.out" | head -3; }
cp "$T/inst.bak" "$IN"

# ── FIRE: the untracked direction (planted — the fixture tar is tracked-only): a repo template file no install carries,
#    then an install file with no repo counterpart ──
echo "# probe" >"$T/repo/templates/untracked-probe.md"
[ "$(doctor untracked)" = 1 ] && grep -q "missing from install: .*untracked-probe.md" "$T/untracked.out" \
  && ok || { bad "FIRE: a template file the repo carries and the install lacks is named (the forward walk)"; grep DRIFT "$T/untracked.out" | head -3; }
rm -f "$T/repo/templates/untracked-probe.md"
echo "# stray" >"$T/home/.claude/templates/gabe/stray-probe.md"
[ "$(doctor stray)" = 1 ] && grep -q "exists only in install (never committed): .*stray-probe.md" "$T/stray.out" \
  && ok || { bad "FIRE: an install file with no repo counterpart is named (the reverse walk)"; grep DRIFT "$T/stray.out" | head -3; }
rm -f "$T/home/.claude/templates/gabe/stray-probe.md"

# ── FIRE: the install root's old name comes back in a skill, then the new name without its fallback ──
#    (name split so `git grep` for the old name stays empty in this repo)
SK="$T/repo/skills/gabe-red/SKILL.md"; cp "$SK" "$T/red.bak"
echo 'Run `node ${ECC''_ROOT:-$HOME/.claude}/x.mjs`.' >>"$SK"
[ "$(doctor oldroot)" = 1 ] && grep -q "old install-root name ECC.ROOT (rename to GABE_SUITE_ROOT): .*skills/gabe-red/SKILL.md:" "$T/oldroot.out" \
  && ok || { bad "FIRE: a use of the old install-root name in a shipped skill is named with its line"; grep -i root "$T/oldroot.out" | head -3; }
cp "$T/red.bak" "$SK"; echo 'Run `node $GABE_SUITE_ROOT/x.mjs`.' >>"$SK"
[ "$(doctor bareroot)" = 1 ] && grep -q "bare \$GABE_SUITE_ROOT (no :-\$HOME/.claude fallback): .*skills/gabe-red/SKILL.md:" "$T/bareroot.out" \
  && ok || { bad "FIRE: GABE_SUITE_ROOT without its \$HOME/.claude fallback is named"; grep -i root "$T/bareroot.out" | head -3; }
grep -q "old install-root name" "$T/bareroot.out" && bad "SILENT: the new name must not read as the old one" || ok
cp "$T/red.bak" "$SK"

# ── SILENT again: every mutation restored → CLEAN (the restores above are real, not assumed) ──
[ "$(doctor clean2)" = 0 ] && ok || { bad "SILENT: after restoring every mutation the copy must read CLEAN again"; grep DRIFT "$T/clean2.out" | head -5; }

echo "doctor battery: $pass passed, $fail failed"
[ "$fail" -eq 0 ]
