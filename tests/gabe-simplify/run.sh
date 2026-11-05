#!/usr/bin/env bash
# Battery for gabe-simplify's scripts and SKILL.md shape. Each check has a case that FIRES and one that stays
# SILENT. Runs on throwaway git repos in a temp dir; no network, no heavy (GABE_SIMPLIFY_NO_HEAVY=1), seconds.
set -u
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SK="$ROOT/skills/gabe-simplify"
S="$SK/scripts"
pass=0; fail=0
ok(){ echo "  ok: $1"; pass=$((pass+1)); }
bad(){ echo "  FAIL: $1"; fail=$((fail+1)); }
expect(){ # $1 want-exit, $2 got-exit, $3 label
  [ "$1" = "$2" ] && ok "$3 (exit $2)" || bad "$3: want exit $1, got $2"; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
export GABE_SIMPLIFY_NO_HEAVY=1 GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t

# a fake desloppify that answers --version, and a PATH without one
mkdir -p "$T/fake" "$T/none"
printf '#!/bin/sh\necho "desloppify 1.0"\n' > "$T/fake/desloppify"; chmod +x "$T/fake/desloppify"
for t in git python3 bash sed tail date mktemp; do ln -sf "$(command -v $t)" "$T/none/$t"; done

mkrepo(){ rm -rf "$1"; mkdir -p "$1/app" "$1/other"; git -C "$1" init -q -b main
  echo "x = 1" > "$1/app/a.py"; echo "y" > "$1/other/b.txt"; git -C "$1" add -A; git -C "$1" commit -qm init; }

echo "preflight"
R="$T/r1"; mkrepo "$R"
out=$(PATH="$T/fake:$PATH" python3 "$S/preflight.py" "$R/app" --check); e=$?
expect 0 $e "clean folder, --check: ready"
[ "$(git -C "$R" rev-parse --abbrev-ref HEAD)" = main ] && ok "--check leaves the branch alone" || bad "--check switched branch"

out=$(PATH="$T/fake:$PATH" python3 "$S/preflight.py" "$R/app" --branch gabe-simplify/t1); e=$?
expect 0 $e "clean folder: branch created"
[ "$(git -C "$R" rev-parse --abbrev-ref HEAD)" = gabe-simplify/t1 ] && ok "on the new branch" || bad "not on the new branch"
grep -qx ".desloppify/" "$R/.git/info/exclude" && grep -qx ".gabe-simplify/" "$R/.git/info/exclude" \
  && ok "state dirs in the local exclude file" || bad "exclude file missing entries"
rd=$(printf '%s' "$out" | python3 -c 'import json,sys; print(json.load(sys.stdin)["run_dir"])')
[ -f "$rd/run.json" ] && ok "run.json written" || bad "run.json missing"
[ -z "$(git -C "$R" status --porcelain)" ] && ok "run dir and state stay out of git status" || bad "git status not clean after preflight"
PATH="$T/fake:$PATH" python3 "$S/preflight.py" "$R/app" --branch gabe-simplify/t2 >/dev/null 2>"$T/err2"; e=$?
expect 0 $e "a second run on the same folder, same second: its own run dir"
[ ! -s "$T/err2" ] && ok "no traceback on the second run" || bad "second run printed: $(head -c 200 "$T/err2")"
[ "$(ls "$R/.gabe-simplify" | wc -l)" = 2 ] && ok "two run dirs kept apart" || bad "run dirs: $(ls "$R/.gabe-simplify")"
n=$(grep -c "^.desloppify/$" "$R/.git/info/exclude")
[ "$n" = 1 ] && ok "a second run does not repeat the exclude lines" || bad "exclude lines repeated ($n)"

R="$T/r2"; mkrepo "$R"; echo "x = 2" > "$R/app/a.py"
PATH="$T/fake:$PATH" python3 "$S/preflight.py" "$R/app" --check >/dev/null; expect 2 $? "FIRES: tracked change inside the folder"
R="$T/r3"; mkrepo "$R"; echo "new" > "$R/app/new.py"
PATH="$T/fake:$PATH" python3 "$S/preflight.py" "$R/app" --check >/dev/null; expect 2 $? "FIRES: untracked file inside the folder"
R="$T/r4"; mkrepo "$R"; echo "z" > "$R/other/b.txt"
PATH="$T/fake:$PATH" python3 "$S/preflight.py" "$R/app" --check >/dev/null; expect 0 $? "SILENT: a change outside the folder"
R="$T/r5"; mkrepo "$R"; git -C "$R" branch gabe-simplify/taken
PATH="$T/fake:$PATH" python3 "$S/preflight.py" "$R/app" --branch gabe-simplify/taken --check >/dev/null; expect 2 $? "FIRES: branch name taken"
PATH="$T/none" python3 "$S/preflight.py" "$R/app" --check >/dev/null; expect 3 $? "FIRES: desloppify missing"
PATH="$T/none" GABE_SIMPLIFY_NO_DESLOPPIFY=1 python3 "$S/preflight.py" "$R/app" --check >/dev/null; expect 0 $? "SILENT: desloppify missing, --only simplify"
python3 "$S/preflight.py" "$T/nowhere" --check >/dev/null; expect 2 $? "FIRES: folder does not exist"

R="$T/r6"; mkrepo "$R"; base=$(git -C "$R" rev-parse HEAD)
PATH="$T/fake:$PATH" python3 "$S/preflight.py" "$R/app" --stay --base "$base" --check >/dev/null; expect 2 $? "FIRES: --stay on a branch that is not gabe-simplify/"
o1=$(PATH="$T/fake:$PATH" python3 "$S/preflight.py" "$R/app" --branch gabe-simplify/r6)
d1=$(printf '%s' "$o1" | python3 -c 'import json,sys; print(json.load(sys.stdin)["run_dir"])'); echo "<testsuites/>" > "$d1/tests-base.xml"; echo "base" > "$d1/checks-base.txt"
echo "x = 3" > "$R/app/a.py"; git -C "$R" commit -qam "pass 1"
PATH="$T/fake:$PATH" python3 "$S/preflight.py" "$R/app" --stay --check >/dev/null; expect 2 $? "FIRES: --stay without --base"
o2=$(GABE_SIMPLIFY_NO_DESLOPPIFY=1 python3 "$S/preflight.py" "$R/app" --stay --base "$base"); expect 0 $? "SILENT: --stay on the first pass's branch"
d2=$(printf '%s' "$o2" | python3 -c 'import json,sys; print(json.load(sys.stdin)["run_dir"])')
[ "$(git -C "$R" rev-parse --abbrev-ref HEAD)" = gabe-simplify/r6 ] && ok "--stay keeps the branch" || bad "--stay switched branch"
[ -f "$d2/tests-base.xml" ] && [ -f "$d2/checks-base.txt" ] && ok "--stay carries the first run's baseline" || bad "baseline not carried"

echo "checks.sh"
bash "$S/checks.sh" "$T/r1/app" "$T/c1.txt" "true" "echo hi" >/dev/null; expect 0 $? "SILENT: all pass"
grep -q "^exit 0" "$T/c1.txt" && grep -q "result: all pass" "$T/c1.txt" && ok "writes each exit and the result" || bad "output file shape"
bash "$S/checks.sh" "$T/r1/app" "$T/c2.txt" "true" "exit 4" >/dev/null; expect 1 $? "FIRES: one check fails"
grep -q "^exit 4" "$T/c2.txt" && ok "keeps the failing exit code" || bad "failing exit code not recorded"
bash "$S/checks.sh" "$T/nowhere" "$T/c3.txt" "true" >/dev/null 2>&1; expect 9 $? "FIRES: bad directory"

echo "tests_match.py"
F="$T/fx"; mkdir -p "$F"
cat > "$F/py-base.xml" <<'X'
<testsuites><testsuite name="pytest"><testcase classname="tests.test_a" name="test_one"/><testcase classname="tests.test_a.TestB" name="test_two"/><testcase classname="tests.test_a" name="test_was_failing"><failure/></testcase></testsuite></testsuites>
X
cat > "$F/py-same.xml" <<'X'
<testsuites><testsuite name="pytest"><testcase classname="tests.test_a" name="test_one"/><testcase classname="tests.test_a.TestB" name="test_two"/><testcase classname="tests.test_a" name="test_was_failing"/><testcase classname="tests.test_c" name="test_new"/></testsuite></testsuites>
X
cat > "$F/py-lost.xml" <<'X'
<testsuites><testsuite name="pytest"><testcase classname="tests.test_a" name="test_one"/></testsuite></testsuites>
X
cat > "$F/py-skip.xml" <<'X'
<testsuites><testsuite name="pytest"><testcase classname="tests.test_a" name="test_one"><skipped/></testcase><testcase classname="tests.test_a.TestB" name="test_two"/></testsuite></testsuites>
X
python3 "$S/tests_match.py" "$F/py-base.xml" "$F/py-same.xml" --out "$F/m.json" >/dev/null; expect 0 $? "SILENT: pytest, all still pass"
python3 -c "import json;d=json.load(open('$F/m.json'))['summary'];assert d['base_passing']==2 and d['base_failing_now_pass']==1 and d['new_at_head']==1, d" \
  && ok "counts base-passing, newly passing and new tests" || bad "summary counts"
python3 "$S/tests_match.py" "$F/py-base.xml" "$F/py-lost.xml" >/dev/null; expect 1 $? "FIRES: a base-passing test is gone"
python3 "$S/tests_match.py" "$F/py-base.xml" "$F/py-skip.xml" >/dev/null; expect 1 $? "FIRES: a base-passing test is skipped now"
cat > "$F/vi-base.xml" <<'X'
<testsuites name="vitest tests"><testsuite name="src/lib/money.test.ts"><testcase classname="src/lib/money.test.ts" name="money &gt; formats COP"/><testcase classname="src/lib/money.test.ts" name="money &gt; rounds"/></testsuite></testsuites>
X
cat > "$F/vi-moved.xml" <<'X'
<testsuites name="vitest tests"><testsuite name="src/features/money/money.test.ts"><testcase classname="src/features/money/money.test.ts" name="money &gt; formats COP"/><testcase classname="src/features/money/money.test.ts" name="money &gt; rounds"/></testsuite></testsuites>
X
python3 "$S/tests_match.py" "$F/vi-base.xml" "$F/vi-moved.xml" --out "$F/v.json" >/dev/null; expect 0 $? "SILENT: vitest file moved, tests followed"
python3 -c "import json;assert json.load(open('$F/v.json'))['summary']['moved']==2" && ok "moved tests counted as moved" || bad "moved count"
cat > "$F/j-base.json" <<'X'
{"rootDir":"/w","testResults":[{"name":"/w/src/a.test.ts","assertionResults":[{"ancestorTitles":["A"],"title":"works","status":"passed"}]}]}
X
cat > "$F/j-fail.json" <<'X'
{"rootDir":"/w","testResults":[{"name":"/w/src/a.test.ts","assertionResults":[{"ancestorTitles":["A"],"title":"works","status":"failed"}]}]}
X
python3 "$S/tests_match.py" "$F/j-base.json" "$F/j-base.json" >/dev/null; expect 0 $? "SILENT: jest unchanged"
python3 "$S/tests_match.py" "$F/j-base.json" "$F/j-fail.json" >/dev/null; expect 1 $? "FIRES: jest test fails now"
python3 "$S/tests_match.py" "$F/none.xml" "$F/py-base.xml" >/dev/null 2>&1; expect 2 $? "FIRES: missing input"

echo "jscpd stub"
"$S/bin/jscpd" >/dev/null 2>&1; expect 3 $? "refuses"

echo "SKILL.md"
n=$(wc -l < "$SK/SKILL.md"); [ "$n" -le 200 ] && ok "SKILL.md is $n lines (≤ 200)" || bad "SKILL.md is $n lines (> 200)"
c=$(python3 - "$SK/SKILL.md" <<'P'
import re, sys
t = open(sys.argv[1]).read().split("---")[1]
d = re.search(r'^description: "(.*)"$', t, re.M).group(1)
w = re.search(r'^when_to_use: "(.*)"$', t, re.M).group(1)
print(len(d) + len(w))
P
)
[ "$c" -le 1536 ] && ok "description + when_to_use = $c chars (≤ 1,536)" || bad "description + when_to_use = $c chars"
grep -q "gabe-docs/references/execution-contract.md" "$SK/SKILL.md" && ok "carries the contract pointer" || bad "contract pointer missing"
for r in desloppify-pass second-pass verify-and-report install; do
  [ -f "$SK/references/$r.md" ] && ok "references/$r.md exists" || bad "references/$r.md missing"; done
grep -q "46c12bb9065e2b594a08246be08f610356d1638c625da9c67388a72a804e710d" "$SK/references/install.md" \
  && ok "install.md pins the fingerprint" || bad "install.md fingerprint missing"
# What the first end-to-end run taught (each line fires if the text that carries it is lost)
P1="$SK/references/desloppify-pass.md"
grep -q "the tests of the files the batch touched" "$P1" && grep -q "the tests of what the batch touched" "$SK/SKILL.md" \
  && ok "a commit waits on the batch's tests, not only checks.sh" || bad "pre-commit tests missing (pass 1 §4 or SKILL rules)"
grep -q "spec-base.json" "$SK/SKILL.md" && grep -q "spec-base.json" "$P1" && grep -q "spec-head.json" "$SK/references/verify-and-report.md" \
  && ok "a served spec is dumped at base, compared per commit and at HEAD" || bad "the spec dump is missing somewhere"
grep -q "are lists of strings" "$P1" && grep -q "run-batches --dry-run" "$P1" && grep -q "full IDs" "$P1" \
  && ok "pass 1 names what the tool refuses" || bad "a tool refusal note is missing in pass 1"

echo "gabe-simplify battery: $pass passed, $fail failed"
[ "$fail" -eq 0 ]
