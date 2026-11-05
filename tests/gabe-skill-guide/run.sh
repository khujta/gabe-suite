#!/usr/bin/env bash
# gabe-skill-guide battery — the executable contract of skills/gabe-skill-guide/tools.
#
# A guide's numbers come from transcripts and a ledger, so what can silently go wrong is a number: time counted twice
# when lines arrive out of order, an answer counted once per streamed block, a skill read that never registers, a
# command's text leaking into a report, a number the voice says that no source holds, a log edited after it was
# recorded, a run priced without its cache writes split by lifetime, a page that shows a transcript or asks a question
# whose answers change nothing. Each case FIRES on the broken input and stays SILENT on the good one.
#
# Hermetic: a temp dir built by fixtures/make.py; no browser, no model call, no network. Exit 0 = all pass.
set -u
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
SK="$REPO/skills/gabe-skill-guide"
HERE="$REPO/tests/gabe-skill-guide"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

pass=0; fail=0
ok(){ echo "  ok: $1"; pass=$((pass+1)); }
bad(){ echo "  FAIL: $1"; fail=$((fail+1)); }

for f in SKILL.md tools/cost.py tools/guide.py tools/ledger.py tools/opening.py assets/guide-page.css assets/guide-page.js references/method.md references/page.md; do
  [ -f "$SK/$f" ] || { echo "⛔ missing: skills/gabe-skill-guide/$f"; exit 2; }
done
SKILLS=$(python3 "$HERE/fixtures/make.py" "$TMP") || { echo "⛔ fixture build failed"; exit 2; }

echo "cost.py"
m=$(cd "$SK/tools" && python3 -c "
import json, sys; sys.dont_write_bytecode = True
import cost
r = cost.measure(__import__('pathlib').Path('$TMP/agent-run.jsonl'), 'runs/1-small/', skills='$SKILLS')
print(json.dumps(r))")
get(){ python3 -c "import json,sys; r=json.loads(sys.argv[1]); print(eval(sys.argv[2]))" "$m" "$1"; }
[ "$(get 'r["wall_min"]')" = "10.0" ] && ok "wall is the earliest to the latest line (10.0 min), lines out of order" || bad "wall = $(get 'r["wall_min"]')"
[ "$(get 'round(r["model_min"] + r["tool_min"], 1)')" = "10.0" ] && ok "model's time + tools' time = wall: no gap counted twice" || bad "split = $(get 'r["model_min"]') + $(get 'r["tool_min"]')"
[ "$(get 'r["model_min"]')" = "3.5" ] && ok "the model's time is the gaps that end in an answer (1 + 0.5 + 1 + 1 = 3.5 min)" || bad "model_min = $(get 'r["model_min"]')"
[ "$(get 'r["turns"]')" = "4" ] && [ "$(get 'r["output"]')" = "2400" ] && ok "an answer streamed twice counts once (4 turns, 2,400 output)" || bad "turns $(get 'r["turns"]'), output $(get 'r["output"]')"
[ "$(get 'sorted(r["skill_reads"])')" = "['fig-skill/SKILL.md', 'fig-skill/references/x.md']" ] && ok "skill reads: the Skill tool, Read, and a relative path after cd" || bad "skill_reads = $(get 'sorted(r["skill_reads"])')"
[ "$(get 'r["writes"]')" = "1" ] && [ "$(get 'r["counted"]')" = "True" ] && ok "a Write under the needle counts the agent" || bad "writes $(get 'r["writes"]')"
[ "$(get 'r["write_5m"], r["write_1h"], r["cache_write"], r["web_searches"]')" = "(240, 160, 400, 1)" ] \
  && ok "cache writes split by lifetime (240 five-minute, 160 one-hour, of 400) and a streamed answer's web search counted once" \
  || bad "split $(get 'r["write_5m"], r["write_1h"], r["cache_write"], r["web_searches"]')"
grep -q "SECRET" <<<"$m" && bad "a command's text reached the output" || ok "no command text in the measure (SECRET-CMD absent)"
lab=$(python3 "$SK/tools/cost.py" measure "$TMP/agent-run.jsonl" --skills "$TMP/lab/" --json "$TMP/lab.json" 2>&1 >/dev/null; \
      python3 -c "import json; print(sorted(json.load(open('$TMP/lab.json'))[0]['skill_reads']))")
grep -q "fig-lab/references/y.md" <<<"$lab" && ok "a skill read from a folder outside ~/.claude/skills/ counts with --skills (B1)" || bad "lab read: $lab"
rl=$(cd "$TMP" && python3 "$SK/tools/cost.py" measure agent-run.jsonl --skills lab --json lab-rel.json 2>&1 >/dev/null; \
     python3 -c "import json; print(sorted(json.load(open('$TMP/lab-rel.json'))[0]['skill_reads']))")
tl=$(HOME="$TMP" python3 "$SK/tools/cost.py" measure "$TMP/agent-run.jsonl" --skills '~/lab/' --json "$TMP/lab-tilde.json" 2>&1 >/dev/null; \
     python3 -c "import json; print(sorted(json.load(open('$TMP/lab-tilde.json'))[0]['skill_reads']))")
grep -q "fig-lab/references/y.md" <<<"$rl" && grep -q "fig-lab/references/y.md" <<<"$tl" \
  && ok "a relative --skills root and a ~ one count the lab's read (each expanded, not dropped)" || bad "relative or ~ root: $rl · $tl"
al=$(python3 "$SK/tools/cost.py" measure "$TMP/roots-run.jsonl" --skills "$TMP/lab/" --json "$TMP/alias.json" 2>&1 >/dev/null; \
     python3 -c "import json; r=json.load(open('$TMP/alias.json'))[0]; print(sorted(r['skill_reads']), r['output'], r['turns'])")
grep -q "fig-lab/references/z.md" <<<"$al" && bad "a lab root was credited with a read named through ~/.claude/skills/: $al" \
  || ok "a command naming ~/.claude/skills/ credits no other root (the lab's file of the same name stays out)"
grep -q "\] 200 5$" <<<"$al" && ok "an answer streamed twice keeps its fuller usage, whatever the order (5 turns, 200 output, not 140)" || bad "partials: $al"
out=$(python3 "$SK/tools/cost.py" measure "$TMP/agent-run.jsonl" --md "$TMP/run.md" 2>&1)
grep -q "Guide run: fixture" "$TMP/run.md" && ! grep -q SECRET "$TMP/run.md" && ok "the table names the run by its label, no command text" || bad "md table: $(head -3 "$TMP/run.md")"
fp=$(python3 "$SK/tools/cost.py" footprint "$TMP/.claude/skills/fig-skill")
python3 -c "import json,sys; f=json.loads(sys.argv[1]); assert f['files']==4 and f['examples']==1 and f['references_bytes']==100 and f['listing_tokens']>0" "$fp" \
  && ok "footprint counts files under a path holding /.claude (4), examples, references" || bad "footprint: $fp"
python3 "$SK/tools/cost.py" footprint "$TMP/nowhere" >/dev/null 2>&1; [ $? -eq 1 ] && ok "footprint of a folder with no SKILL.md is refused" || bad "no-SKILL.md footprint not refused"

echo "guide.py"
W="$TMP/work"; G="python3 $SK/tools/guide.py"
$G init "$W" --skill "$TMP/.claude/skills/fig-skill" --subject "a gauge" >/dev/null && [ -s "$W/guide.json" ] && [ -d "$W/runs/2-typical" ] \
  && ok "init writes the ledger and the three run folders" || bad "init"
$G init "$W" --skill "$TMP/.claude/skills/fig-skill" --subject "a gauge" >/dev/null 2>&1; [ $? -eq 1 ] && ok "init refuses to overwrite a ledger" || bad "init overwrote"
$G footprint "$W" >/dev/null && ok "footprint lands in the ledger" || bad "footprint"
printf 'Use the fig-skill skill to draw {{ICON:x}} a gauge.\n' > "$W/runs/1-small/prompt.md"
$G cost "$W" small "$TMP/agent-run.jsonl" >/dev/null && grep -q '"transcript_sha"' "$W/guide.json" && grep -q '"prompt_sha"' "$W/guide.json" \
  && ok "cost records the run with its transcript's and its prompt's sha256" || bad "cost"
python3 -c "import json,sys; c=json.load(open('$W/guide.json'))['runs'][0]['cost']; sys.exit(0 if 'fig-skill/SKILL.md' in c['skill_reads'] and c['write_1h']==160 else 1)" \
  && ok "guide.py cost reads the skill from the folder that holds it and keeps the cache split" || bad "guide cost: $(python3 -c "import json; print(json.load(open('$W/guide.json'))['runs'][0]['cost'])")"
$G compare "$W" "A past build" "$TMP/agent-run.jsonl" >/dev/null && $G compare "$W" "A past build" "$TMP/agent-run.jsonl" >/dev/null \
  && python3 -c "import json,sys; c=json.load(open(sys.argv[1]))['compare']; assert len(c)==1 and c[0]['model_min']==3.5 and len(c[0]['transcript_sha'])==64" "$W/guide.json" \
  && ok "compare measures a past build as a run is measured, hashed; the same label replaces its row" || bad "compare"
python3 - "$W/guide.json" <<'EOF'
import json, sys; g = json.load(open(sys.argv[1])); g["compare"][0]["page"] = "yard/plan.md"; json.dump(g, open(sys.argv[1], "w"))
EOF
$G compare "$W" "A past build" "$TMP/agent-run.jsonl" --usd 0.09 >/dev/null \
  && python3 -c "import json,sys; c=json.load(open(sys.argv[1]))['compare'][0]; sys.exit(0 if c['end'] and c['write_5m']==240 and c['usd_reported']==0.09 and c['page']=='yard/plan.md' else 1)" "$W/guide.json" \
  && ok "a compare row keeps its end, its tokens, the USD reported and what was written beside it" || bad "compare row: $(python3 -c "import json; print(json.load(open('$W/guide.json'))['compare'][0])")"
RW="$TMP/rootwork"; $G init "$RW" --skill "$TMP/proj/myskill" --subject "a gauge" >/dev/null && $G cost "$RW" small "$TMP/roots-run.jsonl" >/dev/null
[ "$(python3 -c "import json; print(sorted(json.load(open('$RW/guide.json'))['runs'][0]['cost']['skill_reads']))")" \
  = "['myskill/SKILL.md', 'myskill/references/a.md', 'myskill/references/d.md']" ] \
  && ok "a skill in a project folder counts its own reads only (not its sibling folder, not myskill-old/), keyed as name/path" \
  || bad "skill root: $(python3 -c "import json; print(sorted(json.load(open('$RW/guide.json'))['runs'][0]['cost']['skill_reads']))")"
UW="$TMP/usdwork"; $G init "$UW" --skill "$TMP/.claude/skills/fig-skill" --subject "a gauge" >/dev/null
usd(){ python3 -c "import json,sys; g=json.load(open('$UW/guide.json')); print(g['runs'][0].get('usd_reported'), (g.get('compare') or [{}])[0].get('usd_reported'))"; }
$G cost "$UW" small "$TMP/agent-run.jsonl" --usd 5.00 >/dev/null; $G compare "$UW" "Past" "$TMP/agent-run.jsonl" --usd 0.5 >/dev/null
$G cost "$UW" small "$TMP/agent-run.jsonl" >/dev/null; $G compare "$UW" "Past" "$TMP/agent-run.jsonl" >/dev/null
[ "$(usd)" = "5.0 0.5" ] && ok "measured again on the same transcript, a run and a compare row keep the USD reported" || bad "same transcript: $(usd)"
$G cost "$UW" small "$TMP/agent-run-2.jsonl" >/dev/null; $G compare "$UW" "Past" "$TMP/agent-run-2.jsonl" >/dev/null
[ "$(usd)" = "None None" ] && ok "measured on another transcript without --usd, the old USD goes (it was another run's)" || bad "stale USD kept: $(usd)"
echo "audit passed: 0 problems" > "$W/audit.log"
$G check "$W" small "Audit" pass --detail "0 problems" --log "$W/audit.log" >/dev/null && grep -q '"sha"' "$W/guide.json" && ok "check records its log's sha256" || bad "check"
mkdir -p "$W/runs/1-small" "$W/page/shots"; printf '<p>live {{SECRET}} page</p>' > "$W/runs/1-small/dial.html"
printf 'png' > "$W/page/shots/small.png"
out=$($G scaffold "$W" 2>&1); [ $? -eq 1 ] && grep -q "STOP" <<<"$out" && grep -q "promise is empty" <<<"$out" && grep -q "capabilities: none written" <<<"$out" \
  && grep -q "labels.domain.name is empty" <<<"$out" && grep -q "labels.verb.name is empty" <<<"$out" \
  && ok "scaffold FIRES on a ledger without the showcase (no promise, no capabilities, no domain or verb label)" || bad "scaffold built an empty showcase: $out"
grep -q "topology.json: none in the work dir" <<<"$out" && ok "scaffold FIRES on a work dir without topology.json (the inside has nothing to draw)" || bad "no topology passed: $out"
python3 - "$W" <<'EOF'
import json, sys
p = sys.argv[1] + "/guide.json"; g = json.load(open(p))
g["runs"][0].update(title="A still", page="runs/1-small/dial.html", still="shots/small.png", reached="yes")
g["promise"] = "Draws a gauge."
g["uses_note"] = "Works in React too."; g["record"] = "Costs and logs: the host's card."
g["labels"] = {"domain": {"name": "Visuals and media", "icon": "image}}{{SECRET", "plain": "Things to look at."},
               "verb": {"name": "Explain", "icon": "eye", "plain": "Makes an idea understood."}, "same": ["gauge-kit"]}
g["why"] = {"need": "A page needed a gauge.", "keep": "Keep", "line": "Clean on the first build."}
g["in_use"] = {"where": "one page", "line": "The **gauge page** uses it."}
g["price"] = {"paid": False, "how": "free, MIT", "modes": [{"name": "A figure", "sub": "fig-skill", "per": "a figure", "runs": ["small"]}],
              "scale": {"compare": "A past build", "name": "Claude alone", "sub": "for scale"}, "run_note": "nothing bought"}
g["rates"] = {"source": "", "date": "", "models": {}, "web_search_per_k": None}   # filled below: a ledger without rates is refused
g["glance"] = {"does": {"flow": [{"icon": "pencil", "title": "You name it", "sub": "an object"},
                                 {"icon": "image", "title": "A figure", "sub": "drawn", "tried": False},
                                 {"icon": "eye", "title": "It looks", "sub": "and fixes"}],
                        "tried": "Tried here", "untried": "Not tried here"},
               "costs": {"install": [{"icon": "terminal", "text": "Node, to check"}]},
               "when": {"lead": "A figure that **explains**.", "not_for": "a chart",
                        "table": {"caption": "Tried on a gauge", "cols": ["Claude alone", "fig-skill"],
                                  "rows": [{"name": "A dial", "cells": [{"ok": False, "text": "flat"}, {"ok": True, "text": "drawn"}]}]}},
               "needs": [{"icon": "terminal", "text": "Node"}], "watch": [{"icon": "alert", "text": "It decides the rest pose"}]}
g["capabilities"] = [{"id": "still", "name": "A still", "icon": "image", "from": "here", "run": "small", "live": True, "line": "A finished gauge."}]
g["uses"] = [{"use": "A figure", "cap": "still", "run": "small", "back": "a gauge, at rest",
              "ask": "Use the fig-skill skill to draw <the object> {{ICON:leak}} for <the page>."}]
g["strong"] = [{"text": "Looks finished", "by": "the small build"}]
g["watch"] = [{"text": "Decides what is left open", "tip": "the rest pose", "by": "the small build"}]
g["asks"] = [{"q": "Keep it?", "rec": 0, "waits": "The next guide waits.", "options": [
    {"label": "Keep", "changes": "it stays installed", "who": "El Claude"}, {"label": "Drop", "who": "El Claude"}]}]
json.dump(g, open(p, "w"))
t = {"skill": "fig-skill", "skill_dir": g["skill_dir"], "lead": "Draws a figure, then looks at it.",
     "runs": [{"id": "t", "name": "The checker", "at": "session", "path": "tools/t.mjs", "what": "Checks the figure.", "src": "SKILL.md:3", "quote": "Draws figures."}],
     "gates": [{"id": "look", "name": "A look", "kind": "judgment", "step": "draw", "what": "Claude looks at {{SECRET}} it.", "src": "SKILL.md:7", "quote": "# Fig"}],
     "outputs": [{"id": "fig", "name": "A figure", "what": "The drawing.", "src": "SKILL.md:3", "quote": "Draws figures."}],
     "needs": [{"id": "node", "name": "Node.js", "kind": "runtime", "when": "to check", "why": "Runs the checker.", "src": "SKILL.md:4", "quote": "When a figure helps."}],
     "steps": [{"id": "draw", "name": "Draw", "what": "Draws it.", "src": "SKILL.md:3", "quote": "Paints figures.",
                "decision": {"q": "Right?", "src": "SKILL.md:7", "quote": "# Fig", "branches": [{"label": "No", "to": "draw", "note": "Again."}, {"label": "Yes", "to": "end"}]}}]}
json.dump(t, open(sys.argv[1] + "/topology.json", "w"))
EOF
out=$($G scaffold "$W" 2>&1); [ $? -eq 1 ] && grep -q "asks\[1\].options\[2\].changes is empty: an answer that changes nothing" <<<"$out" \
  && ok "scaffold FIRES on an option that names no change" || bad "an option without 'changes' passed: $out"
grep -q "labels.domain.icon .* is not an icon id" <<<"$out" && ok "scaffold FIRES on a label icon that is not a plain icon id" || bad "a braced icon id passed: $out"
grep -q "topology.json: steps.draw: quote not on SKILL.md:3" <<<"$out" && ok "scaffold FIRES on a topology quote that is not on its line" || bad "a misquoted step passed: $out"
grep -q "run small has no USD: rates has no source and date" <<<"$out" && ok "scaffold FIRES on a run priced from rates with no source and date" || bad "unsourced rates passed: $out"
grep -q "glance.does.flow: the steps tried here come first" <<<"$out" && ok "scaffold FIRES on an untried step before a tried one (one bracket each)" || bad "flow order passed: $out"
python3 - "$W" <<'EOF'
import json, sys
p = sys.argv[1] + "/guide.json"; g = json.load(open(p))
g["asks"][0]["options"][1]["changes"] = "it is removed, with a backup"
g["labels"]["domain"]["icon"] = "image"
g["rates"] = {"source": "fixture rates, not real prices", "date": "2026-10-06", "web_search_per_k": 10,
              "models": {"claude-sonnet-5-5": {"input": 2, "write_5m": 2.5, "write_1h": 4, "read": 0.2, "output": 10}}}
f = g["glance"]["does"]["flow"]; f.append(f.pop(1))   # the untried step last
json.dump(g, open(p, "w"))
t = json.load(open(sys.argv[1] + "/topology.json")); t["steps"][0]["quote"] = "Draws figures."
json.dump(t, open(sys.argv[1] + "/topology.json", "w"))
EOF
python3 - "$W/guide.json" <<'EOF'
import json, sys; g = json.load(open(sys.argv[1])); g["runs"][0]["cost"].pop("write_5m"); json.dump(g, open(sys.argv[1] + ".nosplit", "w"))
EOF
cp "$W/guide.json" "$W/guide.json.ok"; mv "$W/guide.json.nosplit" "$W/guide.json"
out=$($G scaffold "$W" 2>&1); [ $? -eq 1 ] && grep -q "its cache writes are not split by lifetime; measure it again with guide.py cost" <<<"$out" \
  && ok "scaffold FIRES on a run measured before the cache split (no USD without it)" || bad "an unsplit run was priced: $out"
mv "$W/guide.json.ok" "$W/guide.json"
$G scaffold "$W" >/dev/null && ok "scaffold is SILENT once every option names what it changes and who acts" || bad "scaffold: $($G scaffold "$W" 2>&1 | tail -3)"
(cd "$SK/tools" && python3 - "$W" <<'PY') && ok "scaffold FIRES, never crashes, on a cost item or a reach cell with no text" || bad "missing keys in glance.costs or a cell"
import json, sys; sys.dont_write_bytecode = True
from pathlib import Path
import opening
w = Path(sys.argv[1]); g = json.load(open(w / "guide.json"))
g["glance"]["costs"]["data"] = [{"icon": "globe"}]; g["glance"]["costs"]["install"].append({"text": "no icon"})
g["glance"]["when"]["table"]["rows"][0]["cells"][1] = {"ok": True}
p = opening.problems(w, g)
assert "glance.costs.data[1]: an icon and a text, both" in p and "glance.costs.install[2]: an icon and a text, both" in p, p
assert "glance.when.table.rows[1].cells[2]: no text" in p, p
PY
(cd "$SK/tools" && python3 - <<'PY') && ok "numbers at the edges: 2,500 is 3k and 500 stays 500 (no 0k), no time measured is a dash, an older model id reads Sonnet 3.5" || bad "kilo, span or model_name"
import sys; sys.dont_write_bytecode = True
import opening as o
assert (o.kilo(499), o.kilo(500), o.kilo(1499), o.kilo(1500), o.kilo(2500)) == ("499", "500", "1k", "2k", "3k")
m = lambda v: f"{v} min"   # noqa: E731
assert o.span([None, None], m) == "—" and o.span([None, 2.5], m) == "2.5 min" and o.span([1.0, 2.5], m) == "1.0–2.5 min"
assert o.model_name("claude-3-5-sonnet-20241022") == "Sonnet 3.5" and o.model_name("claude-sonnet-5-5") == "Sonnet 5.5"
PY
(cd "$SK/tools" && python3 - <<'PY') && ok "no USD from rates for a run on two models, with searches and no search rate, or with a split that does not add up; a reported USD still stands" || bad "USD refusals"
import sys; sys.dont_write_bytecode = True
import opening as o
g = {"rates": {"source": "fixture", "date": "2026-10-06", "web_search_per_k": None,
               "models": {"m": {"input": 1, "write_5m": 1, "write_1h": 1, "read": 1, "output": 1}}}}
base = {"models": ["m"], "input": 1, "cache_write": 10, "write_5m": 6, "write_1h": 4, "cache_read": 1, "output": 1, "web_searches": 0}
run = lambda **k: {"level": "Small", "cost": base | k}   # noqa: E731
assert "it ran on 2 models" in o.why_no_usd(g, run(models=["m", "n"]))
assert "no web_search_per_k" in o.why_no_usd(g, run(web_searches=2))
assert "does not split every cache write" in o.why_no_usd(g, run(write_5m=5))
assert o.why_no_usd(g, run()) == "" and abs(o.usd(g, run()) - 13e-6) < 1e-12
assert o.usd(g, run(models=["m", "n"]) | {"usd_reported": 1.5}) == 1.5
PY
B="$W/page/body.html"
miss=""; for f in glance caps uses weigh parts steps waiting; do grep -q "<!-- fig:$f -->" "$B" || miss="$miss $f"; done
[ -z "$miss" ] && ok "every section's figures are generated (glance caps uses weigh parts steps waiting)" || bad "figures missing:$miss"
grep -q 'fig:why\|g-why\|Why it' "$B" && bad "the old «Why it's here» opening is still drawn" || ok "the page no longer opens on «Why it's here»"
python3 "$HERE/checks.py" header "$B" "$W/page/narration.json" \
  && ok "the header: Lab only, Not installed, the verdict, then the flags (Free, Claude USD 0.04 a figure, time, every session)" || bad "header"
python3 "$HERE/checks.py" glance "$B" \
  && ok "«At a glance»: five cued rows, the untried step dashed under its own bracket, a bar per mode and one for scale, the reach table" || bad "glance"
python3 "$HERE/checks.py" uses "$B" \
  && ok "the asks: an in-use strip (cue 1), each card and slot cued in order, slots you type over, the run that tried it and what came back" || bad "uses"
grep -q 'Until you answer, the next guide waits. ★' "$B" && ok "a wait written as a sentence joins «Until you answer, …» as a clause (no capital, no double stop)" || bad "waits: $(grep -o 'Until you answer[^★]*' "$B")"
python3 - "$B" <<'PY' && ok "the inside: 7 floors and the types bar cue 1–8, the step cues 1, a cube per thing, needs and outputs dashed, the loop bracketed" || bad "the inside's figures"
import re, sys
b = open(sys.argv[1]).read()
parts = b[b.index("<!-- fig:parts -->"):b.index("<!-- fig:steps -->")]; steps = b[b.index("<!-- fig:steps -->"):b.index("<!-- fig:waiting -->")]
assert re.findall(r'data-k="(\d+)"', parts) == [str(k) for k in range(1, 9)], re.findall(r'data-k="(\d+)"', parts)
assert re.findall(r'data-k="(\d+)"', steps) == ["1"]
assert parts.count('class="tp-cu ') == 8          # a cube per thing: 4 file roles (SKILL.md, references, examples, tools), the run, the gate, the need, the output
assert parts.count('data-tp-fold data-tk="need"') == 1 and parts.count('data-tp-fold data-tk="out"') == 1
assert '<span class="tp-when">only to check</span>' in parts and 'class="fl-lp fl-lp-1"' in steps
assert '<span class="fl-glyph">↺</span><b>No</b>' in steps and '<span class="fl-glyph">✓</span><b>Yes</b>' in steps
assert 'data-at=' not in parts + steps        # data-at is the narration engine's cue state: a run's place is data-run-at
PY
grep -q '<span class="tpc-k">Leads to</span><span class="tpc-v">1 · Draw</span>' "$B" && grep -q '<span class="tpc-k">Source</span><span class="tpc-v"><code>SKILL.md:3</code></span>' "$B" \
  && ok "the hover cards hold what the face leaves off: where an answer leads, the source line" || bad "cards: $(grep -o '<span class="tpc".\{0,300\}' "$B" | head -2)"
python3 -c "import json,sys; i=json.load(open('$W/page/narration.json'))['icons']; sys.exit(0 if {'plug','package','monitor','quote','list-ordered'} <= set(i) else 1)" \
  && ok "narration.json carries the inside's icons beyond the kit's set" || bad "the inside's icons are missing from narration.json"
grep -q "<!-- fig:range -->" "$B" && bad "a range figure with no range in the ledger" || ok "no range in the ledger, no range figure"
grep -q '{{SECRET}}\|{{ICON:leak}}' "$B" && bad "a {{…}} inside an embedded page or a ledger ask reaches the builder" || ok "braces inside a live page or a ledger ask are escaped (the builder sees no placeholder)"
grep -qi 'g-bill\|g-foot\|g-tiles\|transcript\|sha256\|audit.log' "$B" && bad "the page shows a trace or a check: $(grep -oi 'g-bill\|g-foot\|g-tiles\|transcript\|sha256\|audit.log' "$B" | sort -u | tr '\n' ' ')" \
  || ok "the page holds no transcript, check or log (they stay in the ledger and the book); it shows the costs a run"
grep -q 'class="g-chg"><em>Changes</em>it is removed' "$B" && grep -q 'class="g-who"><em>Who acts</em>El Claude' "$B" \
  && ok "each option says what it changes and who acts" || bad "an option lost its change or its actor"
grep -q '<span class="g-label" data-axis="domain" title="Things to look at."><em>Domain</em>{{ICON:image}}<b>Visuals and media</b>' "$B" \
  && grep -q '<em>Verb</em>{{ICON:eye}}<b>Explain</b>' "$B" && grep -q 'Same two labels: <b>gauge-kit</b>' "$B" \
  && ok "the header names the two labels, what it works on and what it does, and the skills that share both" || bad "labels: $(grep -o '<p class="g-labels">.\{0,300\}' "$B")"
[ "$(python3 -c "import json;print(json.load(open('$W/page/narration.json')).get('font'))")" = "cm" ] && grep -q '<p class="lead" data-focus="hide">' "$B" \
  && grep -q '<p class="g-record" data-focus="hide">' "$B" && grep -q '<p class="g-note" data-focus="hide">' "$B" \
  && ok "the page opens in Computer Modern (narration.json font cm) and Focus hides its lead, its use note and its record line" || bad "font or Focus marks missing"
grep -q '<img src="{{IMG:shots/small.png}}" alt="A still, at rest">' "$B" && ! grep -q 'data-tone' "$B" \
  && ok "a still with no light twin is one image, shown in both themes" || bad "an untwinned still: $(grep -o '<img[^>]*small[^>]*>' "$B")"
printf 'png' > "$W/page/shots/small-light.png"; $G scaffold "$W" >/dev/null
grep -q '<img src="{{IMG:shots/small.png}}" alt="A still, at rest" data-tone="dark"><img src="{{IMG:shots/small-light.png}}" alt="A still, at rest" data-tone="light">' "$B" \
  && grep -q '<button type="button" class="g-zoom" data-zoom aria-label="Enlarge: A still"><img src="{{IMG:shots/small.png}}"' "$B" \
  && ok "a still with a light twin (<name>-light beside it) becomes a dark and a light image, and a capability's still enlarges on a click" || bad "twins: $(grep -o '<img[^>]*>' "$B" | head -3)"
grep -q '\.g-zoom:focus-visible { outline: 3px solid .*outline-offset: -3px; }' "$W/page/page.css" \
  && ok "a zoom button's focus ring is drawn inside it (its frame clips anything outside)" || bad "focus ring: $(grep -o '\.g-zoom:focus-visible[^}]*}' "$W/page/page.css")"
python3 "$HERE/checks.py" wrap "$W/page/page.css" \
  && ok "no region scrolls on its own: the capability tabs wrap (no overflow-x anywhere in page.css)" || bad "a region scrolls sideways: $(grep -n 'overflow-x' "$W/page/page.css" | head -3)"
python3 - "$W/page/page.css" <<'PY' && ok "the black stage is the dark theme's only (system dark not forced light, or forced dark); each tone hides in the other theme" || bad "the stage or the tone swap leaks into the light theme"
import re, sys
css = open(sys.argv[1]).read()
sys_dark = re.search(r'@media \(prefers-color-scheme: dark\) \{\s*:where\([^{]*:not\(\[data-theme="light"\]\)\) \.fig > \.widget\.g-board \{[^}]*background: #000;', css)
forced = re.search(r':where\([^{]*\[data-theme="dark"\]\) \.fig > \.widget\.g-board \{[^}]*background: #000;', css)
swap = all(s in css for s in ('@media (prefers-color-scheme: light) { :root:not([data-theme="dark"]) img[data-tone="dark"]',
                              '@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) img[data-tone="light"]',
                              ':root[data-theme="dark"] img[data-tone="light"], :root[data-theme="light"] img[data-tone="dark"]'))
sys.exit(0 if sys_dark and forced and swap and css.count("background: #000;") == 2 else 1)
PY
JS="$W/page/page.js"
grep -q 'gabe:skill-guide:mode' "$JS" && grep -q '{ id: "auto", label: "Auto"' "$JS" && grep -q 'window.self !== window.top' "$JS" && grep -q 'lf.srcdoc = toneDoc(lf.srcdoc)' "$JS" \
  && ok "the cog gets a Mode row (Auto, Light, Dark; kept per browser; left out inside a host's frame) and a live page opens in the theme on show" || bad "the Mode row or the live page's theme is missing"
n=$(grep -o "data-k=\"" "$B" | wc -l); [ "$n" -ge 10 ] && ok "cue parts carry data-k ($n)" || bad "only $n data-k"
[ "$(ls "$W/page/txt" | wc -l)" = "6" ] && grep -q "@fig glance" "$W/page/txt/00-glance.txt" && grep -q "@fig parts" "$W/page/txt/04-inside.txt" && grep -q "@fig steps" "$W/page/txt/04-inside.txt" \
  && ok "a stub per section (6), each naming its figures" || bad "stubs: $(ls "$W/page/txt" | tr '\n' ' ')"
out=$($G lint "$W" 2>&1); [ $? -eq 1 ] && grep -q "not written" <<<"$out" && ok "lint FIRES on a stub left in place" || bad "lint passed stubs"
for f in "$W"/page/txt/*.txt; do sed -i '1s/.*/Plain words here./' "$f"; done
printf 'It took [[n:10.0 min|ten minutes]] and [[n:2,400|about two thousand]] tokens, [[n:USD 0.04|four cents]].\n@fig glance\n' > "$W/page/txt/00-glance.txt"
out=$($G lint "$W" 2>&1); [ $? -eq 0 ] && ok "lint is SILENT when every number is in the ledger (10.0 min, 2,400, and the USD the page works out)" || bad "lint: $out"
mkdir -p "$TMP/other/page/txt"; printf 'It took [[n:10.0 min|ten minutes]] and [[n:2,400|about two thousand]] tokens, [[n:USD 0.04|four cents]].\n' > "$TMP/other/page/txt/00-glance.txt"
out=$($G lint "$W" 2>&1); [ $? -eq 1 ] && grep -q "00-glance.txt: its opening sentence is the other guide's, word for word" <<<"$out" \
  && ok "lint FIRES on an opening sentence a sibling guide shares word for word" || bad "a shared opening passed: $out"
printf 'Draws a gauge for one page.\n' > "$TMP/other/page/txt/00-glance.txt"
out=$($G lint "$W" 2>&1); [ $? -eq 0 ] && ok "lint is SILENT when the sibling opens on its own words" || bad "lint: $out"
printf 'It took [[n:10.0 min|ten minutes]] and [[n:2,400|about two thousand]] tokens, [[n:USD 0.04|four cents]]!\n' > "$TMP/other/page/txt/00-glance.txt"
out=$($G lint "$W" 2>&1); [ $? -eq 1 ] && grep -q "word for word" <<<"$out" \
  && ok "lint FIRES on a sibling's opening that differs only in its punctuation (a ! for a .)" || bad "punctuation passed: $out"
cp "$W/page/txt/00-glance.txt" "$TMP/glance.keep"
printf 'It draws, e.g. a gauge, in [[n:10.0 min|ten minutes]].\n@fig glance\n' > "$W/page/txt/00-glance.txt"
printf 'It draws, e.g. a dial.\n' > "$TMP/other/page/txt/00-glance.txt"
out=$($G lint "$W" 2>&1); [ $? -eq 0 ] && grep -q "its opening compared with 1 other guide$" <<<"$out" \
  && ok "lint keeps «e.g.» inside a sentence (openings that share only «It draws, e.g.» pass) and says how many guides it compared" || bad "e.g.: $out"
cp "$TMP/glance.keep" "$W/page/txt/00-glance.txt"; printf 'Draws a gauge for one page.\n' > "$TMP/other/page/txt/00-glance.txt"
mkdir -p "$TMP/solo"; cp -r "$W" "$TMP/solo/w"
out=$($G lint "$TMP/solo/w" 2>&1); [ $? -eq 0 ] && grep -q "no other guide beside it, so its opening was compared with none" <<<"$out" \
  && ok "lint says so when no other guide stands beside it (a PASS that compared nothing is not silent)" || bad "no sibling: $out"
printf 'It reaches the model on [[n:7|seven]] floors, in [[n:1|one]] step.\n@fig parts\n@fig steps\n' > "$W/page/txt/04-inside.txt"
out=$($G lint "$W" 2>&1); [ $? -eq 0 ] && ok "lint takes the inside's counts as known (7 floors, 1 step)" || bad "lint refused the inside's counts: $out"
printf 'It took [[n:12.5 min|twelve minutes]].\n@fig glance\n' > "$W/page/txt/00-glance.txt"
out=$($G lint "$W" 2>&1); [ $? -eq 1 ] && grep -q "12.5 is not in the ledger" <<<"$out" && ok "lint FIRES on a number the ledger does not hold" || bad "lint missed 12.5: $out"
echo "first line kept" > "$W/page/txt/01-can.txt"; $G scaffold "$W" >/dev/null
grep -q "first line kept" "$W/page/txt/01-can.txt" && ok "scaffold never overwrites a written script" || bad "scaffold overwrote a script"
$G evidence "$W" >/dev/null && [ -s "$W/page/fig-skill-guide.evidence.html" ] && ok "evidence builds when every source is as recorded" || bad "evidence"
! grep -q SECRET "$W/page/fig-skill-guide.evidence.html" && ok "the evidence book holds no command text" || bad "command text in the evidence book"
EV="$W/page/fig-skill-guide.evidence.html"
grep -q "transcript: A past build" "$EV" && grep -q "page/shots/small.png" "$EV" && grep -q "page/shots/small-light.png" "$EV" && grep -q '<td>brief</td>' "$EV" \
  && grep -q '<td>topology</td>' "$EV" \
  && ok "the book lists the brief, the topology, the past build's transcript and each still under page/, light twins included" || bad "evidence sources: $(grep -o '<td>[a-z:A-Z ]*</td>' "$EV" | sort -u | tr '\n' ' ')"
python3 - "$W/guide.json" <<'EOF'
import json, sys; g = json.load(open(sys.argv[1])); g["runs"][0]["cost"]["note"] = "ran beside another guide's run"; json.dump(g, open(sys.argv[1], "w"))
EOF
$G evidence "$W" >/dev/null; grep -q "<td>ran beside another guide&#x27;s run</td>" "$EV" && grep -q "<td>then: A past build</td>" "$EV" \
  && grep -q "<td>0.036 (rates)</td>" "$EV" && grep -q "<td>0.090 (reported)</td>" "$EV" && grep -q "fixture rates, not real prices, 2026-10-06" "$EV" \
  && ok "the book prints each run's note, the compare rows' cost beside the runs', each USD with how it was got, and the rates' source" || bad "evidence costs: $(grep -o '<tr><td>Small.\{0,400\}' "$EV")"
echo "audit passed: 1 problem" > "$W/audit.log"
out=$($G evidence "$W" 2>&1); [ $? -eq 1 ] && grep -q "CHANGED" <<<"$out" && ok "evidence FIRES (stops) when a log changed after it was recorded" || bad "a changed log passed: $out"
grep -q 'class="g-info"' "$B" && bad "an ⓘ for a page with no legend" || ok "a capability whose page has no legend has no ⓘ"
python3 - "$W/runs/1-small/dial.html" <<'PY'
import sys
sw = '<svg class="iso-swatch" data-mark="lit" viewBox="0 0 16 10" aria-hidden="true"><path d="M2 4.5 8 1.5 14 4.5 14 6 8 9 2 6Z"/><path class="iso-swatch-crease" d="M2 4.5 8 7.5 14 4.5"/></svg>'
forged = '<svg class="iso-swatch" data-mark="flat" viewBox="0 0 16 10" aria-hidden="true" onload="steal()"><path d="M2 6.5 8 3.5 14 6.5 8 9.5Z"/></svg>'
tpl = '<figcaption class="iso-legend">${keys.map(k => `<span class="iso-key">TEMPLATE</span>`)}</figcaption>'
real = ('<figcaption class="iso-legend"><span class="iso-keys">'
        f'<span class="iso-key">{sw}Plunger &amp; needle</span><span class="iso-key">{forged}The plate</span></span>'
        '<span class="iso-caption">A dial {{SECRET}} on a <b>plate</b>.</span></figcaption>')
open(sys.argv[1], "w").write(f"<p>live page</p><script>const t = '{tpl}';</script>{real}")
PY
$G scaffold "$W" >/dev/null
grep -q '<div class="g-acts"><button type="button" class="g-open">Try it live</button><button type="button" class="g-info" aria-expanded="false" aria-controls="cap-i1"' "$B" \
  && grep -q '<div class="g-info-card" id="cap-i1" role="note" hidden><p class="g-info-h">In the figure</p><ul><li><svg class="iso-swatch" data-mark="lit"' "$B" \
  && grep -q '<li><span>The plate</span></li>' "$B" && grep -q '<span>Plunger &amp; needle</span>' "$B" \
  && grep -q '<p>A dial &#123;&#123;SECRET&#125;&#125; on a plate.</p>' "$B" \
  && ok "the page's legend goes behind an ⓘ beside the action: the kit's swatch kept, its label and its caption as text" || bad "ⓘ: $(grep -o '<div class="g-acts">.\{0,600\}' "$B")"
[ -z "$(grep -o '<div class="g-info-card".\{0,800\}' "$B" | grep -o 'onload')" ] \
  && ok "a swatch that is not the kit's own is dropped from the card (no attribute of the page's reaches the guide)" || bad "a forged swatch reached the card"
[ -z "$(grep -o '<div class="g-info-card".\{0,800\}' "$B" | grep -o 'TEMPLATE\|{{SECRET}}')" ] \
  && ok "the kit's own template of a legend is skipped and the caption's braces are escaped" || bad "template or braces in the card"
python3 -c "import json,sys; sys.exit(0 if 'info' in json.load(open('$W/page/narration.json')).get('icons', {}) else 1)" \
  && ok "narration.json carries the info icon (beyond the kit's set)" || bad "no info icon in narration.json"
$G scaffold "$W" >/dev/null; JS="$W/page/page.js"
grep -q '\.iso-legend{display:none!important}' "$JS" && grep -q 'html,body{overflow:hidden!important' "$JS" && grep -q 'pg.style.zoom = String(Math.min(1, f.clientWidth / f._w))' "$JS" \
  && grep -q 'lf.addEventListener("load", function () { fit(lf); })' "$JS" && grep -q 'b.setAttribute("aria-expanded", "true")' "$JS" \
  && ok "a live page fits its frame (no scroll inside, legend out, drawn width scaled to the frame) and the ⓘ opens on hover, focus or a tap" || bad "the fit or the ⓘ is missing from page.js"
grep -q 'd.documentElement.style.zoom = String(Math.max(FLOOR, Math.min(1, f.clientWidth / (f._n + 4))))' "$JS" && grep -q 'var FLOOR = 0.5;' "$JS" \
  && grep -q 'd.fonts.ready.then(function () { size(f, d); })' "$JS" && grep -q 'window.FXREPLAY.glance' "$JS" && ! grep -q 'FXREPLAY.why' "$JS" \
  && grep -q 'p.setAttribute("data-ask", out)' "$JS" \
  && ok "page.js scales any live page wider than its frame (measured again on a resize and once fonts load, never below half), replays «At a glance» and copies an ask with your words" || bad "the general fit, the glance stage or the slots are missing from page.js"
grep -q 'closest(".tpc-has")' "$JS" && grep -q 'document.querySelectorAll(".g-in .tp")' "$JS" && grep -q 'F = F === f ? "all" : f;' "$JS" \
  && ok "page.js places the hover cards beside their item and filters the floors by type" || bad "the cards or the filter are missing from page.js"
# a closed guide: the answers are recorded, nothing is asked, and the page ends before Waiting on you
python3 - "$W/guide.json" <<'EOF'
import json, sys; g = json.load(open(sys.argv[1])); g["closed"] = {"date": "2026-11-02", "answers": ["Keep it? → Keep"]}; json.dump(g, open(sys.argv[1], "w"))
EOF
out=$($G scaffold "$W" 2>&1); [ $? -eq 1 ] && grep -q "asks: a closed guide asks nothing" <<<"$out" \
  && ok "a closed guide that still asks is refused" || bad "closed with asks: $(tail -2 <<<"$out")"
python3 - "$W/guide.json" <<'EOF'
import json, sys; g = json.load(open(sys.argv[1])); g["asks"] = []; g["closed"] = {"date": "2026-11-02", "answers": []}; json.dump(g, open(sys.argv[1], "w"))
EOF
out=$($G scaffold "$W" 2>&1); [ $? -eq 1 ] && grep -q "closed: a date and the answers given, both" <<<"$out" \
  && ok "a guide closed without its answers is refused" || bad "closed without answers: $(tail -2 <<<"$out")"
python3 - "$W/guide.json" <<'EOF'
import json, sys; g = json.load(open(sys.argv[1])); g["closed"]["answers"] = ["Keep it? → Keep"]; json.dump(g, open(sys.argv[1], "w"))
EOF
$G scaffold "$W" >/dev/null && ! grep -q '<!-- fig:waiting -->' "$W/page/body.html" && grep -q 'Closed <b>2026-11-02</b>' "$W/page/body.html" \
  && python3 -c "import json,sys; s=[x['id'] for x in json.load(open('$W/page/narration.json'))['sections']]; sys.exit(0 if s[-1] == 'inside' and 'waiting' not in s else 1)" \
  && ok "a closed guide drops Waiting on you, ends on How it works inside and says Closed in its head" || bad "the closed guide still asks or does not say so"

echo "skill"
lines=$(wc -l < "$SK/SKILL.md"); [ "$lines" -le 200 ] && ok "SKILL.md is $lines lines (≤ 200)" || bad "SKILL.md is $lines lines"
chars=$(python3 -c "
import re,sys; t=open('$SK/SKILL.md').read(); fm=re.match(r'^---\n(.*?)\n---', t, re.S).group(1)
d=re.search(r'^description: \"(.*)\"$', fm, re.M).group(1); w=re.search(r'^when_to_use: \"(.*)\"$', fm, re.M).group(1); print(len(d)+len(w))")
[ "$chars" -le 1536 ] && ok "description + when_to_use = $chars characters (≤ 1,536)" || bad "frontmatter is $chars characters"
for f in tools/cost.py tools/guide.py tools/ledger.py tools/opening.py tools/inside.py tools/topo.py; do n=$(wc -l < "$SK/$f"); [ "$n" -le 800 ] || echo "  note: $f is $n lines (size budget 800, report-never-gate)"; done

echo "gabe-skill-guide: $pass passed, $fail failed"
[ $fail -eq 0 ]
