#!/usr/bin/env python3
"""
topo.py — the inside of a skill, for a guide's "How it works inside" (gabe-skill-guide)

A skill's work dir holds `topology.json`, the curated ledger of what is inside it: what runs and where, the quality gates,
what it makes, what it needs, and its steps with their decisions. Every node cites a line of the skill (`src`, path:line)
and a `quote` found on that line. The files themselves are counted here, never typed:

  inventory <skill-dir>                    every file by its role (entry, reference, example, library, tool, test, ci, eval,
                                           agent, meta, other), with counts and bytes, as JSON
  lint <work>                              every quote on its line, every id unique, every gate at a step, every branch to a
                                           step, `next`, `stop` or `end`, every run's path matching a file
  today -o <file> <work> [<work> …]        the plain page: the ledger and the inventory as lists, every part marked with
                                           data-qa for gabe-lab's capture; with several work dirs, one per #<skill>

Standard library only. Exit: 0 done · 1 refused (a quote not on its line, a dangling id) · 2 usage
"""
from __future__ import annotations

import sys

sys.dont_write_bytecode = True

import argparse
import fnmatch
import html
import json
import re
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cost  # noqa: E402

ROLES = (  # id · name · how it reaches the work
    ("entry", "SKILL.md", "Read in full when the skill is called."),
    ("reference", "References", "Read on demand, when a step names one."),
    ("example", "Examples", "Finished work to open before starting."),
    ("library", "Library", "Code a build imports or pastes into what it makes."),
    ("tool", "Tools", "Scripts Claude runs during the work."),
    ("test", "Tests", "The author's tests of the tools."),
    ("ci", "CI", "The author's checks, run on the author's repository."),
    ("eval", "Evals", "The author's prompts for grading the skill."),
    ("agent", "Other agents", "Settings for agents other than Claude."),
    ("meta", "Repository", "Readme, licence, changelog and the like."),
    ("other", "Other", "Files no role above covers."),
)
AT = {"session": "Claude's session", "build": "The build", "page": "The reader's browser", "author": "The author's repository"}
KINDS = {"script": "A script decides", "judgment": "Claude judges", "lint": "A lint refuses", "stop": "Stops the work",
         "ci": "The author's CI"}
NEEDS = ("runtime", "browser", "gpu", "network", "python", "skill", "file", "tool")
ENDS = ("next", "stop", "end")
SKIP = {"__pycache__", "node_modules", ".git"}
META = re.compile(r"(README|CHANGELOG|LICENSE|CONTRIBUTING|CODE_OF_CONDUCT|SECURITY)(\.\w+)?$|\.git\w+$|package(-lock)?\.json$", re.I)
SRC = re.compile(r"(.+):(\d+)$")


def e(s) -> str:
    return html.escape(str(s), quote=True)


def size(n: int) -> str:
    return f"{n / 1e6:.1f} MB" if n >= 1e6 else f"{n / 1e3:.0f} KB" if n >= 1e3 else f"{n} B"


def role(rel: Path) -> str:
    top, name = rel.parts[0], rel.name
    if rel.as_posix() == "SKILL.md":
        return "entry"
    if top == ".github":
        return "ci" if rel.parts[1:2] == ("workflows",) else "meta"
    if top == "tests" or re.search(r"\.test\.|selftest", name):
        return "test"
    if top == "references" or (len(rel.parts) == 1 and rel.suffix == ".md" and not META.match(name)):
        return "reference"
    if top == "examples":
        return "example"
    if top in ("kit", "assets", "lib", "templates"):
        return "library"
    if top in ("scripts", "tools", "bin"):
        return "tool"
    if top in ("evals", "agents"):
        return top[:-1]
    return "meta" if len(rel.parts) == 1 and META.match(name) else "other"


def inventory(skill: Path) -> dict:
    roles = {r: {"count": 0, "bytes": 0, "files": []} for r, _, _ in ROLES}
    for p in sorted(skill.rglob("*")):
        rel = p.relative_to(skill)
        if not p.is_file() or SKIP & set(rel.parts):
            continue
        r, n = roles[role(rel)], p.stat().st_size
        r["count"] += 1
        r["bytes"] += n
        r["files"].append([rel.as_posix(), n])
    return {"skill": skill.name, "dir": str(skill), "files": sum(r["count"] for r in roles.values()),
            "bytes": sum(r["bytes"] for r in roles.values()), "roles": roles}


def load(work: Path) -> dict:
    f = work / "topology.json"
    if not f.is_file():
        raise SystemExit(f"topo: no {f}")
    return json.loads(f.read_text(encoding="utf-8"))


def files_of(inv: dict) -> list[str]:
    return [f for r in inv["roles"].values() for f, _ in r["files"]]


def matched(inv: dict, pattern: str) -> list[str]:
    return [f for f in files_of(inv) if fnmatch.fnmatchcase(f, pattern)]


def cited(t: dict) -> list[tuple[str, dict]]:
    """Every node that cites the skill: (where, node)."""
    out = [("lead", t)] if t.get("src") else []
    for k in ("runs", "gates", "outputs", "needs", "steps"):
        out += [(f"{k}.{n.get('id', '?')}", n) for n in t.get(k, [])]
    for s in t.get("steps", []):
        d = s.get("decision")
        if d:
            out.append((f"steps.{s['id']}.decision", d))
            out += [(f"steps.{s['id']}.{b.get('label', '?')}", b) for b in d.get("branches", []) if b.get("src")]
    return out


def problems(t: dict, inv: dict) -> list[str]:
    skill, out, lines = Path(t["skill_dir"]), [], {}
    for where, n in cited(t):
        m = SRC.match(n.get("src") or "")
        if not m:
            out.append(f"{where}: src is not path:line ({n.get('src')!r})")
            continue
        f, i = skill / m[1], int(m[2])
        if f not in lines:
            lines[f] = f.read_text(encoding="utf-8", errors="replace").splitlines() if f.is_file() else None
        if lines[f] is None:
            out.append(f"{where}: {m[1]} is not in the skill")
        elif not 1 <= i <= len(lines[f]):
            out.append(f"{where}: {m[1]} has {len(lines[f])} lines, not {i}")
        elif not n.get("quote") or " ".join(n["quote"].split()) not in " ".join(lines[f][i - 1].split()):
            out.append(f"{where}: quote not on {n['src']}: {n.get('quote')!r}")
    steps = [s["id"] for s in t.get("steps", [])]
    for k in ("runs", "gates", "outputs", "needs", "steps"):
        ids = [n.get("id") for n in t.get(k, [])]
        out += [f"{k}: id {i!r} twice" for i in set(ids) if ids.count(i) > 1]
    for r in t.get("runs", []):
        if r.get("at") not in AT:
            out.append(f"runs.{r['id']}: at {r.get('at')!r} is not one of {', '.join(AT)}")
        if r.get("path") and not matched(inv, r["path"]):
            out.append(f"runs.{r['id']}: no file matches {r['path']!r}")
    for g in t.get("gates", []):
        if g.get("kind") not in KINDS:
            out.append(f"gates.{g['id']}: kind {g.get('kind')!r} is not one of {', '.join(KINDS)}")
        if g.get("kind") != "ci" and g.get("step") not in steps:
            out.append(f"gates.{g['id']}: step {g.get('step')!r} is not a step")
    for n in t.get("needs", []):
        if n.get("kind") not in NEEDS:
            out.append(f"needs.{n['id']}: kind {n.get('kind')!r} is not one of {', '.join(NEEDS)}")
    for s in t.get("steps", []):
        for b in (s.get("decision") or {}).get("branches", []):
            if b.get("to") not in steps and b.get("to") not in ENDS:
                out.append(f"steps.{s['id']}: branch {b.get('label')!r} goes to {b.get('to')!r}, not a step or {'/'.join(ENDS)}")
    return out


def cite(n: dict) -> str:
    return f'<cite data-qa="src" data-src="{e(n["src"])}" data-quote="{e(n.get("quote", ""))}">{e(n["src"])}</cite>' if n.get("src") else ""


def li(qa: str, attrs: dict, body: str) -> str:
    a = "".join(f' data-{k}="{e(v)}"' for k, v in attrs.items() if v not in (None, ""))
    return f'<li data-qa="{qa}"{a}>{body}</li>'


def span(qa: str, text, tag: str = "span") -> str:
    return f'<{tag} data-qa="{qa}">{e(text)}</{tag}>' if text not in (None, "") else ""


def section(t: dict, inv: dict, fp: dict) -> str:
    steps = {s["id"]: (i, s) for i, s in enumerate(t.get("steps", []), 1)}
    runs = []
    for r in t.get("runs", []):
        n = len(matched(inv, r["path"])) if r.get("path") else 0
        runs.append(li("run", {"id": r["id"], "at": r["at"], "path": r.get("path"), "n": n or None},
                       f'{span("run-name", r["name"], "b")} {span("run-what", r.get("what"))} '
                       f'{span("run-at", AT[r["at"]])} {span("run-path", r.get("path"), "code")} {cite(r)}'))
    told = {f for r in t.get("runs", []) if r.get("path") for f in matched(inv, r["path"])}
    rest = [f for f, _ in inv["roles"]["tool"]["files"] if f not in told]
    other = "" if runs else '<p data-qa="run-none">Nothing runs: the model reads the skill and follows it.</p>'
    other += (f'<p data-qa="run-other" data-n="{len(rest)}">Also in tools/ and scripts/, not described: '
             + ", ".join(f'<code data-qa="run-other-file">{e(f)}</code>' for f in rest) + "</p>") if rest else ""
    gates = []
    for g in t.get("gates", []):
        checks = "".join(f'<li data-qa="gate-check">{e(c)}</li>' for c in g.get("checks", []))
        gates.append(li("gate", {"id": g["id"], "kind": g["kind"], "step": g.get("step"), "when": g.get("when")},
                        f'{span("gate-name", g["name"], "b")} {span("gate-kind", KINDS[g["kind"]])} '
                        f'{span("gate-what", g.get("what"))} {span("gate-cmd", g.get("cmd"), "code")} '
                        + (f'<span data-qa="gate-pass">Passes when: {e(g["pass"])}</span> ' if g.get("pass") else "")
                        + (f'<span data-qa="gate-when">Only {e(g["when"])}</span> ' if g.get("when") else "")
                        + (f'<ul data-qa="gate-checks">{checks}</ul>' if checks else "") + cite(g)))
    roles = []
    for rid, name, what in ROLES:
        r = inv["roles"][rid]
        if not r["count"]:
            continue
        files = "".join(li("file", {"path": f, "bytes": b}, f"<code>{e(f)}</code> {size(b)}") for f, b in r["files"])
        count = f"{r['count']} file" + "s" * (r["count"] != 1)
        roles.append(li("role", {"role": rid, "count": r["count"], "bytes": r["bytes"]},
                        f'{span("role-name", name, "b")} {span("role-count", count)} '
                        f'{span("role-bytes", size(r["bytes"]))} {span("role-what", what)} '
                        f'<details><summary>The files</summary><ul>{files}</ul></details>'))
    outs = [li("output", {"id": o["id"], "path": o.get("path")},
               f'{span("out-name", o["name"], "b")} {span("out-what", o.get("what"))} {span("out-path", o.get("path"), "code")} {cite(o)}')
            for o in t.get("outputs", [])]
    needs = [li("need", {"id": n["id"], "kind": n["kind"], "when": n.get("when")},
                f'{span("need-name", n["name"], "b")} {span("need-why", n.get("why"))} '
                + (f'<span data-qa="need-when">Only {e(n["when"])}</span> ' if n.get("when") else "") + cite(n))
             for n in t.get("needs", [])]
    refs = inv["roles"]["reference"]
    weight = (f'<dl data-qa="topo-weight">'
              f'<dt>The listing, every turn</dt><dd data-qa="w-listing" data-tokens="{fp["listing_tokens"]}">about {fp["listing_tokens"]} tokens</dd>'
              f'<dt>SKILL.md, when called</dt><dd data-qa="w-entry" data-bytes="{fp["skill_md"]}">{size(fp["skill_md"])}</dd>'
              f'<dt>References, on demand</dt><dd data-qa="w-refs" data-bytes="{refs["bytes"]}" data-count="{refs["count"]}">'
              f'{size(refs["bytes"])} in {refs["count"]} file{"s" * (refs["count"] != 1)}</dd>'
              f'<dt>On disk</dt><dd data-qa="w-disk" data-bytes="{inv["bytes"]}" data-files="{inv["files"]}">'
              f'{size(inv["bytes"])} in {inv["files"]} files</dd></dl>')
    flow = []
    for i, s in enumerate(t.get("steps", []), 1):
        gs = " ".join(g["id"] for g in t.get("gates", []) if g.get("step") == s["id"])
        dec = ""
        d = s.get("decision")
        if d:
            bs = []
            for b in d["branches"]:
                to = b["to"]
                kind = to if to in ("stop", "end") else "go" if to == "next" or steps[to][0] > i else "loop"
                where = {"next": "the next step", "stop": "stop", "end": "done"}.get(to) or steps[to][1]["name"]
                bs.append(li("branch", {"to": to, "kind": kind},
                             f'{span("branch-label", b["label"], "b")} {span("branch-note", b.get("note"))} '
                             f'<span data-qa="branch-to">→ {e(where)}</span> {cite(b)}'))
            dec = (f'<div data-qa="decision" data-id="{e(s["id"])}">{span("decision-q", d["q"], "p")} {cite(d)}'
                   f'<ul>{"".join(bs)}</ul></div>')
        flow.append(li("step", {"id": s["id"], "n": i, "gates": gs},
                       f'{span("step-name", s["name"], "b")} {span("step-what", s.get("what"))} {cite(s)}{dec}'))
    return (f'<section data-qa="topo" data-skill="{e(t["skill"])}" data-files="{inv["files"]}" data-bytes="{inv["bytes"]}">'
            f'<h2 data-qa="topo-head">Inside {e(t["skill"])}</h2>{span("topo-lead", t.get("lead"), "p")}'
            f'<h3>What runs</h3><ul data-qa="topo-runs">{"".join(runs)}</ul>{other}'
            f'<h3>Quality gates</h3><ul data-qa="topo-gates">{"".join(gates)}</ul>'
            f'<h3>Files</h3><ul data-qa="topo-files">{"".join(roles)}</ul>'
            f'<h3>What it makes</h3><ul data-qa="topo-outputs">{"".join(outs)}</ul>'
            f'<h3>What it needs</h3><ul data-qa="topo-needs">{"".join(needs)}</ul>'
            f'<h3>Weight</h3>{weight}'
            f'<h3>Steps and decisions</h3><ol data-qa="flow">{"".join(flow)}</ol></section>')


PAGE = """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark"><title>Inside the skill</title><style>
:root{--ink:#1f2328;--soft:#59636e;--line:#d1d9e0;--bg:#fff;--code:#f6f8fa}
@media (prefers-color-scheme:dark){:root{--ink:#e6edf3;--soft:#9198a1;--line:#3d444d;--bg:#0d1117;--code:#151b23}}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 "Segoe UI",system-ui,sans-serif}
nav{display:flex;gap:12px;padding:12px 16px;border-bottom:1px solid var(--line)}nav a{color:var(--soft)}
#app{max-width:760px;margin:0 auto;padding:8px 16px 48px}
h2{margin:16px 0 4px}h3{margin:24px 0 6px;font-size:1.05em}
ul,ol{padding-left:1.3em}li{margin:4px 0}cite,[data-qa=run-at],[data-qa=gate-kind],[data-qa=role-what]{color:var(--soft);font-style:normal;font-size:.9em}
code{background:var(--code);padding:0 4px;border-radius:4px;font-size:.88em}
dl{display:grid;grid-template-columns:max-content 1fr;gap:4px 16px}dd{margin:0}
details{margin:2px 0 0}summary{color:var(--soft);cursor:pointer}
</style></head><body>{nav}<main id="app">{app}</main>{templates}{script}</body></html>
"""
SWITCH = ('<script>(function(){var app=document.getElementById("app");function show(){var t=document.getElementById("t-"'
          '+location.hash.slice(1))||document.querySelector("template");app.innerHTML=t.innerHTML;'
          'document.title="Inside "+t.getAttribute("data-skill");}addEventListener("hashchange",show);show();})();</script>')


def cmd_inventory(a) -> int:
    print(json.dumps(inventory(Path(a.skill)), indent=1))
    return 0


def cmd_lint(a) -> int:
    t = load(a.work)
    bad = problems(t, inventory(Path(t["skill_dir"])))
    for p in bad:
        print("topo:", p)
    n = len(cited(t))
    print(f"topo: {t['skill']}: {n} citations, {len(t.get('steps', []))} steps, {len(t.get('gates', []))} gates · "
          + (f"{len(bad)} refused" if bad else "every quote on its line"))
    return 1 if bad else 0


def cmd_today(a) -> int:
    parts, bad = [], []
    for w in a.work:
        t = load(w)
        skill = Path(t["skill_dir"])
        inv = inventory(skill)
        bad += [f"{t['skill']}: {p}" for p in problems(t, inv)]
        parts.append((t["skill"], section(t, inv, cost.footprint(skill))))
    if bad:
        for p in bad:
            print("topo:", p)
        return 1
    if len(parts) == 1:
        page = PAGE.replace("{nav}", "").replace("{app}", parts[0][1]).replace("{templates}", "").replace("{script}", "")
    else:
        nav = "<nav>" + "".join(f'<a href="#{e(s)}">{e(s)}</a>' for s, _ in parts) + "</nav>"
        tpl = "".join(f'<template id="t-{e(s)}" data-skill="{e(s)}">{body}</template>' for s, body in parts)
        page = PAGE.replace("{nav}", nav).replace("{app}", "").replace("{templates}", tpl).replace("{script}", SWITCH)
    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page, encoding="utf-8")
    print(f"topo: {out} · {', '.join(s for s, _ in parts)}")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(prog="topo.py", description=__doc__.split("\n\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("inventory")
    p.add_argument("skill")
    p.set_defaults(fn=cmd_inventory)
    p = sub.add_parser("lint")
    p.add_argument("work", type=Path)
    p.set_defaults(fn=cmd_lint)
    p = sub.add_parser("today")
    p.add_argument("-o", "--out", required=True)
    p.add_argument("work", type=Path, nargs="+")
    p.set_defaults(fn=cmd_today)
    a = ap.parse_args()
    return a.fn(a)


if __name__ == "__main__":
    sys.exit(main())
