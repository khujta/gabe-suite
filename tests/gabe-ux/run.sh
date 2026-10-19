#!/usr/bin/env bash
# gabe-ux battery — the executable contract of skills/gabe-ux/tools and workflows.
#
# The skill turns a brief and two workflow runs into plain pages. What can silently go wrong is mostly in the
# joints: a flow whose main path never reaches its end, a project's own words baked into a shipped tool, a skeptic's
# refutation that never drops the finding, a template prompt that reads a brief key nobody filled. Each case
# below FIRES on the broken input and stays SILENT on the good one.
#
# Hermetic: a temp work dir built by fixtures/make.py; no browser, no model call (the workflow templates run
# against stub agents in wf-dryrun.mjs). Exit 0 = all pass.
set -u
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
SK="$REPO/skills/gabe-ux"
HERE="$REPO/tests/gabe-ux"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

pass=0; fail=0
ok(){ echo "  ok: $1"; pass=$((pass+1)); }
bad(){ echo "  FAIL: $1"; fail=$((fail+1)); }

for f in tools/build_ux.py tools/extract.py tools/flowmap.py tools/hub_kit.py tools/gate.sh tools/check_hub.mjs tools/shot_el.mjs \
         workflows/understand.js workflows/evaluate.js templates/ux.brief.example.json templates/ux.config.example.json SKILL.md; do
  [ -f "$SK/$f" ] || { echo "⛔ missing: skills/gabe-ux/$f"; exit 2; }
done
W="$TMP/work"
python3 "$HERE/fixtures/make.py" "$W" >/dev/null || { echo "⛔ fixture build failed"; exit 2; }

echo "build_ux.py"
out=$(python3 "$SK/tools/build_ux.py" "$TMP/nowhere" 2>&1); rc=$?
[ $rc -ne 0 ] && grep -q "ux.config.json" <<<"$out" && ok "a work dir with no ux.config.json is refused, naming the file" || bad "missing config not refused (rc=$rc)"
out=$(python3 "$SK/tools/build_ux.py" "$W" 2>&1); rc=$?
[ $rc -eq 0 ] && ok "the fixture builds" || bad "fixture build failed: $(tail -2 <<<"$out")"
grep -q "^OK  F01-.*end reached" <<<"$out" && ok "F01 (main path ends at end-ok) reports end reached" || bad "F01 not reported reached"
grep -q "^OK  F02-.*end NOT REACHED" <<<"$out" && ok "F02 (main path never ends) FIRES: NOT REACHED" || bad "F02 dead end not reported"
for p in index.html overview.html yardstick.html F01-add-a-purchase.html; do [ -s "$W/$p" ] || bad "page missing: $p"; done
grep -q '"brand": "acme"' "$W/index.html" && ok "the hub's brand comes from config (acme)" || bad "hub brand not from config"
grep -q "people who buy things" "$W/index.html" && grep -q "web app, test fixture" "$W/index.html" && ok "audience and foot come from config" || bad "audience/foot not from config"
hits=$(grep -l -i "gastify\|desktop first\|users and admins\|Expo mobile" "$W"/*.html 2>/dev/null)
[ -z "$hits" ] && ok "no page carries another project's words" || bad "baked-in project words in: $hits"
grep -q "how it works" "$W/F01-add-a-purchase.html" && bad "a guide link rendered with no guide_link configured" || ok "no guide link without guide_link"

echo "where_text"
res=$(cd "$SK/tools" && python3 - "$W/data/flows/F01.json" <<'PY'
import importlib.util, json, sys
spec = importlib.util.spec_from_file_location("b", "build_ux.py"); b = importlib.util.module_from_spec(spec); spec.loader.exec_module(b)
f = json.load(open(sys.argv[1])); w = b.flowmap.walk(f)
print(json.dumps([b.where_text(f, w, x) for x in ("n1>n2", "n1>n2>n3", "n2>n1", "n3", "zz")]))
PY
)
python3 - "$res" <<'PY' && ok "a where names steps, actions and screens in words, raw only when unknown" || bad "where_text: $res"
import json, sys
r = json.loads(sys.argv[1])
assert r == ["step 1", "steps 1–2", "Close the form", "Pick a category", "zz"], r
PY

echo "extract.py"
python3 "$SK/tools/extract.py" "$TMP/u" "$W/understand.jsonl" >/dev/null 2>&1
python3 - "$TMP/u/data" <<'PY' && ok "verified flows marked verified, unverified ones draft; checked research marked checked, raw unchecked" || bad "understand extract states wrong"
import json, sys
from pathlib import Path
d = Path(sys.argv[1])
s = lambda p: json.loads((d / p).read_text())["_state"]
assert s("flows/F01.json") == "verified" and s("flows/F02.json") == "draft", "flow states"
assert s("rubric.json") == "checked" and s("bench-capture.json") == "unchecked", "research states"
assert len(json.loads((d / "corrections.json").read_text())) == 1, "corrections"
PY
python3 "$SK/tools/extract.py" "$TMP/e" "$W/evaluate.jsonl" --eval >/dev/null 2>&1
python3 - "$TMP/e/data" <<'PY' && ok "a finding the evidence skeptic refutes FIRES: dropped; the standards severity wins on the kept one" || bad "evaluate merge wrong"
import json, sys
from pathlib import Path
d = Path(sys.argv[1])
ev = json.loads((d / "eval/F01.json").read_text())
keys = [x["key"] for x in ev["findings"]]
assert keys == ["F01-1"], keys
assert ev["findings"][0]["severity"] == 2 and "Severity 3 → 2" in ev["findings"][0]["verify_note"], ev["findings"][0]
drop = json.loads((d / "dropped.json").read_text())
assert [(x["key"], x["by"]) for x in drop] == [("F01-2", "evidence")], drop
assert (d / "synthesis.json").exists()
PY

echo "--eval-args"
out=$(python3 "$SK/tools/build_ux.py" "$W" --eval-args 2>&1); rc=$?
[ $rc -ne 0 ] && grep -q "ux.brief.json" <<<"$out" && ok "no ux.brief.json: --eval-args refuses, naming the file" || bad "--eval-args without a brief not refused (rc=$rc)"
cp "$W/brief.json" "$W/ux.brief.json"
out=$(python3 "$SK/tools/build_ux.py" "$W" --eval-args 2>&1); rc=$?
python3 - "$W/eval-args.json" <<'PY' && ok "eval-args.json carries the brief, the work dir and each flow's counted cost" || bad "eval-args.json wrong"
import json, sys
a = json.load(open(sys.argv[1]))
m = a["metrics"]
assert a["product"] == "acme" and a["work_dir"].endswith("/work"), a.get("work_dir")
assert m["F01"]["taps"] == 4 and m["F01"]["reached_end"] is True and m["F01"]["klm_s"] > 0, m["F01"]
assert m["F02"]["reached_end"] is False
PY
grep -q "WARN F02" <<<"$out" && ok "a briefed flow with no end FIRES a WARN before evaluation" || bad "no WARN for F02"

echo "workflow templates (stub agents)"
python3 - "$SK/templates/ux.brief.example.json" "$TMP/brief-args.json" "$TMP/eval-args.json" "$TMP/brief-broken.json" <<'PY'
import json, sys
b = json.load(open(sys.argv[1]))
json.dump(b, open(sys.argv[2], "w"))
ids = [f["id"] for g in b["groups"] for f in g["flows"]]
m = {i: {"title": i, "steps": 3, "taps": 4, "fields": 1, "wait_s": 0, "unlabeled": 1, "noticing": 1, "noticing_high": 0, "klm_s": 12, "reached_end": True} for i in ids}
json.dump({**b, "work_dir": "/w", "stills_root": "/s", "frame_sheets_root": "/f", "metrics": m}, open(sys.argv[3], "w"))
del b["groups"]
json.dump(b, open(sys.argv[4], "w"))
PY
r=$(node "$HERE/wf-dryrun.mjs" "$SK/workflows/understand.js" "$TMP/brief-args.json")
python3 - "$r" <<'PY' && ok "understand.js runs on the example brief: map/verify per group, research/check per set, no unfilled prompt" || bad "understand dry run: $r"
import json, sys
r = json.loads(sys.argv[1])
assert r["ok"] and not r["error"] and not r["bad_prompts"], r
want = {"map:capture", "verify:capture", "map:admin", "verify:admin", "research:rubric", "check:rubric",
        "research:bench-capture", "check:bench-capture", "research:bench-admin", "check:bench-admin"}
assert set(r["labels"]) == want, sorted(set(r["labels"]) ^ want)
PY
r=$(node "$HERE/wf-dryrun.mjs" "$SK/workflows/evaluate.js" "$TMP/eval-args.json")
python3 - "$r" <<'PY' && ok "evaluate.js runs on eval args: eval/evidence/standards per group, then synthesis, no unfilled prompt" || bad "evaluate dry run: $r"
import json, sys
r = json.loads(sys.argv[1])
assert r["ok"] and not r["error"] and not r["bad_prompts"], r
want = {"eval:capture", "evidence:capture", "standards:capture", "eval:admin", "evidence:admin", "standards:admin", "synthesis"}
assert set(r["labels"]) == want, sorted(set(r["labels"]) ^ want)
PY
r=$(node "$HERE/wf-dryrun.mjs" "$SK/workflows/understand.js" "$TMP/brief-broken.json")
grep -q '"error":"brief is missing \\"groups\\"' <<<"$r" && ok "a brief with no groups FIRES before any agent runs" || bad "broken brief not refused: $r"
python3 -c "import json,sys; b=json.load(open(sys.argv[1])); del b['groups'][0]['flows'][0]['hints']; json.dump(b, open(sys.argv[2], 'w'))" \
  "$TMP/brief-args.json" "$TMP/brief-nohints.json"
r=$(node "$HERE/wf-dryrun.mjs" "$SK/workflows/understand.js" "$TMP/brief-nohints.json")
grep -q 'is missing \\"hints\\"' <<<"$r" && ok "a briefed flow with no code hints FIRES before any agent runs" || bad "flow without hints not refused: $r"
python3 -c "import json,sys; a=json.load(open(sys.argv[1])); a['metrics'].pop('F02'); json.dump(a, open(sys.argv[2], 'w'))" \
  "$TMP/eval-args.json" "$TMP/eval-nometric.json"
r=$(node "$HERE/wf-dryrun.mjs" "$SK/workflows/evaluate.js" "$TMP/eval-nometric.json")
grep -q 'no counted cost for F02' <<<"$r" && ok "eval args missing a flow's counted cost FIRE before any agent runs" || bad "missing metric not refused: $r"
r=$(node "$HERE/wf-dryrun.mjs" "$SK/workflows/evaluate.js" "$TMP/brief-args.json")
grep -q 'args are missing \\"work_dir\\"' <<<"$r" && ok "evaluate.js on a bare brief (no --eval-args) FIRES" || bad "bare brief not refused by evaluate: $r"

echo "shipped surface"
scan(){ grep -rIl -e "/home/[a-z]" -e "/tmp/claude-" -e "gastify" "$1" --exclude-dir=__pycache__ 2>/dev/null; }
hits=$(scan "$SK")
[ -z "$hits" ] && ok "no operator path or project name in skills/gabe-ux" || bad "machine path or project name in: $hits"
mkdir -p "$TMP/probe" && cp -r "$SK/tools" "$TMP/probe/" && echo '# /home/someone/project' >> "$TMP/probe/tools/flowmap.py"
[ -n "$(scan "$TMP/probe")" ] && ok "the scan FIRES on a planted operator path" || bad "scan blind to a planted path"
bash -n "$SK/tools/gate.sh" && node --check "$SK/tools/check_hub.mjs" && node --check "$SK/tools/shot_el.mjs" \
  && ok "gate.sh, check_hub.mjs and shot_el.mjs parse" || bad "a browser helper does not parse"

echo
echo "gabe-ux battery: $pass passed, $fail failed"
[ $fail -eq 0 ]
