#!/usr/bin/env python3
"""
inside.py — a guide's «How it works inside», drawn from the work dir's topology.json (gabe-skill-guide)

Two figures, as the owner ruled them in gabe-lab:

  parts   the isometric stack: a floor per moment the skill reaches the model (every turn, when called, on demand, while
          it works, in the reader's browser, what it leaves, on disk only), a cube per thing on the floor coloured by its
          type, and beside it those things in a row per type under a label that filters; under the floors the files bar
          and a button per type and per file role. Names on the face; what a run does, its file, who decides a gate, a
          role's size, an output and its source wait in a card on hover or focus. Needs and outputs are dashed: their
          group folds, so their details are on hover only.
  steps   the indented outline: the steps down a numbered spine, what each does in italics, the gates that guard it
          under it, its decision with the answers one level deeper (→ on, ↺ back, ■ stop, ✓ done; where each leads on
          hover), and a bracket beside the steps a loop repeats.

The files are counted by topo.py's inventory and the weight read by cost.py's footprint, never typed. A library module for
guide.py: no command line. Standard library only.
"""
from __future__ import annotations

import sys

sys.dont_write_bytecode = True

import html
import json
import math
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cost  # noqa: E402
import topo  # noqa: E402

ESC_BRACE = str.maketrans({"{": "&#123;", "}": "&#125;"})
ICONS = {  # Lucide 0.563 (ISC), beyond the narrated kit's set or drawn on a floor; scaffold adds them to narration.json
    "code": '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
    "monitor": '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
    "folder": '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    "package": '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/>',
    "message-square": '<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/>',
    "wrench": '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"/>',
    "file-text": '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    "book-open": '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    "database": '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',
    "terminal": '<path d="M12 19h8"/><path d="m4 17 6-6-6-6"/>',
    "globe": '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    "eye": '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    "list-checks": '<path d="M13 5h8"/><path d="M13 12h8"/><path d="M13 19h8"/><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/>',
    "shield-check": '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    "layers": '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
    "check": '<path d="M20 6 9 17l-5-5"/>',
    "arrow-right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    "boxes": '<path d="M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z"/><path d="m7 16.5-4.74-2.85"/><path d="m7 16.5 5-3"/><path d="M7 16.5v5.17"/><path d="M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z"/><path d="m17 16.5-5-3"/><path d="m17 16.5 4.74-2.85"/><path d="M17 16.5v5.17"/><path d="M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z"/><path d="M12 8 7.26 5.15"/><path d="m12 8 4.74-2.85"/><path d="M12 13.5V8"/>',
    "plug": '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
    "weight": '<circle cx="12" cy="5" r="3"/><path d="M6.5 8a2 2 0 0 0-1.905 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.925-2.54L19.4 9.5A2 2 0 0 0 17.48 8Z"/>',
    "octagon-x": '<path d="m15 9-6 6"/><path d="M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z"/><path d="m9 9 6 6"/>',
    "file": '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
    "filter": '<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>',
    "list-ordered": '<path d="M10 12h11"/><path d="M10 18h11"/><path d="M10 6h11"/><path d="M4 10h2"/><path d="M4 6h1v4"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>',
    "quote": '<path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/>',
}
KIND_IC = {"script": "terminal", "judgment": "eye", "lint": "list-checks", "stop": "octagon-x", "ci": "globe"}
AT_IC = {"session": "terminal", "build": "code", "page": "monitor", "author": "globe"}
BAND_IC = {"turn": "message-square", "call": "file-text", "demand": "book-open", "work": "wrench", "reader": "monitor",
           "leaves": "package", "disk": "database"}
DISK = ("example", "test", "ci", "eval", "agent", "meta", "other")
TYPES = (("all", "All", "layers"), ("role", "Files", "folder"), ("run", "Runs", "terminal"), ("gate", "Gates", "shield-check"),
         ("need", "Needs", "plug"), ("out", "Makes", "package"))
NOUN = {"role": "file role", "run": "run", "gate": "gate", "need": "need", "out": "output"}
CARD_IC = {"Runs in": "monitor", "File": "file", "Source": "quote", "Decided by": "eye", "Only": "filter", "At step": "list-ordered",
           "Command": "terminal", "Checks": "list-checks", "Size": "weight", "Leads to": "arrow-right", "Guarded by": "shield-check",
           "Passes when": "check", "Files": "folder", "Holds": "boxes", "Counts": "list-ordered"}
BRANCH = {"go": "→", "loop": "↺", "stop": "■", "end": "✓"}
COLW = 172
SIDE_PARTS, SIDE_STEPS = .8, .85   # the side text against the names: the parts' ruling sets 80 %, the steps keep 85 %


def e(s) -> str:
    return html.escape(str(s), quote=True).translate(ESC_BRACE)


def plural(n: int, w: str) -> str:
    return f"{n} {w}{'' if n == 1 else 's'}"


def ic(name: str) -> str:
    return "{{ICON:%s}}" % name


def fmt(x: float) -> str:
    """A coordinate as the lab writes it: one decimal, rounded half up, no trailing .0."""
    v = math.floor(x * 10 + .5) / 10
    return str(int(v)) if v == int(v) else str(v)


# ── the data: topology.json, the inventory and the footprint ───────────────

def problems(work: Path) -> list[str]:
    """What the inside needs and does not have; guide.py's scaffold and lint refuse on any of them."""
    f = work / "topology.json"
    if not f.is_file():
        return ["topology.json: none in the work dir; write the inside first (references/page.md §1, tools/topo.py)"]
    t = json.loads(f.read_text(encoding="utf-8"))
    skill = Path(t.get("skill_dir", ""))
    if not (skill / "SKILL.md").is_file():
        return [f"topology.json: skill_dir {skill} holds no SKILL.md"]
    out = [f"topology.json: {p}" for p in topo.problems(t, topo.inventory(skill))]
    return out + ["topology.json: no steps" for _ in [0] if not t.get("steps")]


def data(work: Path) -> dict:
    t = json.loads((work / "topology.json").read_text(encoding="utf-8"))
    skill = Path(t["skill_dir"])
    inv, fp = topo.inventory(skill), cost.footprint(skill)
    runs = [{**r, "atName": topo.AT[r["at"]], "n": len(topo.matched(inv, r["path"])) if r.get("path") else 0} for r in t.get("runs", [])]
    gates = [{**g, "kindName": topo.KINDS[g["kind"]], "checks": g.get("checks", [])} for g in t.get("gates", [])]
    roles = [{"id": rid, "name": name, "what": what, "count": inv["roles"][rid]["count"], "bytes": inv["roles"][rid]["bytes"],
              "files": inv["roles"][rid]["files"]} for rid, name, what in topo.ROLES if inv["roles"][rid]["count"]]
    refs = inv["roles"]["reference"]
    steps, idx = [], {s["id"]: i for i, s in enumerate(t.get("steps", []))}
    for i, s in enumerate(t.get("steps", [])):
        d = s.get("decision")
        dec = None
        if d:
            bs = []
            for b in d["branches"]:
                to = b["to"]
                kind = to if to in ("stop", "end") else "go" if to == "next" or idx[to] > i else "loop"
                bs.append({**b, "kind": kind})
            dec = {"q": d["q"], "src": d.get("src"), "branches": bs}
        steps.append({**s, "n": i + 1, "gates": [g["id"] for g in gates if g.get("step") == s["id"]], "dec": dec})
    return {"skill": t["skill"], "lead": t.get("lead", ""), "runs": runs, "gates": gates, "roles": roles,
            "outputs": t.get("outputs", []), "needs": t.get("needs", []), "steps": steps, "idx": idx,
            "weight": {"tokens": fp["listing_tokens"], "entry": fp["skill_md"], "refs": refs["bytes"], "refsN": refs["count"],
                       "disk": inv["bytes"], "files": inv["files"]}}


def numbers(work: Path) -> set[str]:
    """The counts the inside shows, so a script may say them (guide.py lint): its runs, gates, file roles, outputs, needs,
    steps, decisions and loops, its files, its listing's tokens, its references and its floors."""
    if problems(work):
        return set()
    d = data(work)
    loops = sum(1 for s in d["steps"] for b in (s["dec"] or {}).get("branches", []) if b["kind"] == "loop")
    ns = [len(d[k]) for k in ("runs", "gates", "roles", "outputs", "needs", "steps")]
    ns += [sum(1 for s in d["steps"] if s["dec"]), loops, d["weight"]["files"], d["weight"]["tokens"], d["weight"]["refsN"], len(bands(d))]
    return {str(n) for n in ns}


# ── the hover card: what the face leaves off, hidden details included ────────

def card(title: str, rows: list[tuple]) -> tuple[str, str]:
    """(the host's attributes, the card) for an item; rows are (label, value, kind): kind p is prose, under the rule;
    code sets the value in the mono face; list draws a list as items that wrap. No row with a value, no card."""
    rows = [r for r in rows if r[1] not in (None, "", [])]
    if not rows:
        return "", ""
    facts, prose = [r for r in rows if r[2] != "p"], [r for r in rows if r[2] == "p"]
    lis = []
    for label, v, kind in facts:
        val = ("<span class=\"tpc-l\">" + "".join(f"<span>{e(x)}</span>" for x in v) + "</span>" if kind == "list"
               else f"<code>{e(v)}</code>" if kind == "code" else e(v))
        name = CARD_IC.get(label) or ("folder" if label.startswith("Largest") else "check")
        lis.append(f'<span class="tpc-li"><span class="tpc-i">{ic(name)}</span><span class="tpc-k">{e(label)}</span>'
                   f'<span class="tpc-v">{val}</span></span>')
    ul = f'<span class="tpc-ul{" tpc-ruled" if prose else ""}">{"".join(lis)}</span>' if lis else ""
    ps = "".join(f'<span class="tpc-p">{f"<em>{e(lb)}</em>" if len(prose) > 1 else ""}{e(v)}</span>' for lb, v, _ in prose)
    return ' tabindex="0"', f'<span class="tpc" role="tooltip"><span class="tpc-h">{e(title)}</span>{ul}{ps}</span>'


def host(cls: str, rows_title: str, rows: list[tuple]) -> tuple[str, str]:
    """A class attribute with tpc-has when the item has a card, its tabindex, and the card."""
    a, c = card(rows_title, rows)
    return (f'class="{cls}{" tpc-has" if c else ""}"{a}', c)


# ── the parts: the isometric stack ──────────────────────────────────────────

def role_rows(r: dict) -> list[tuple]:
    big = sorted(r["files"], key=lambda f: -f[1])[:5]
    return [("Size", f"{plural(r['count'], 'file')} · {topo.size(r['bytes'])}", ""), ("For", r["what"], "p"),
            (f"Largest 5 of {len(r['files'])}" if len(r["files"]) > 5 else "Files", [f"{p}  {topo.size(b)}" for p, b in big], "list")]


def run_node(r: dict, tk: str) -> str:
    path = r.get("path") and r["path"] + (f" · {r['n']} files" if r["n"] > 1 else "")
    a, c = host("tp-chipline", r["name"], [("Runs in", r["atName"], ""), ("Does", r.get("what"), "p"), ("File", path, "code"),
                                           ("Source", r.get("src"), "code")])
    return (f'<div {a} data-tk="{tk}"><span class="tp-chip" data-run-at="{e(r["at"])}">{ic(AT_IC.get(r["at"], "terminal"))}'
            f'<b>{e(r["name"])}</b></span>{c}</div>')


def gate_node(g: dict, d: dict) -> str:
    step = next((s["name"] for s in d["steps"] if s["id"] == g.get("step")), "")
    a, c = host("tp-gate tp-badged", g["name"], [("Decided by", g["kindName"], ""), ("Guards", g.get("what"), "p"), ("At step", step, ""),
                                                ("Passes when", g.get("pass"), ""), ("Command", g.get("cmd"), "code"),
                                                ("Checks", g["checks"], "list"), ("Source", g.get("src"), "code")])
    when = f'<span class="tp-when">only {e(g["when"])}</span>' if g.get("when") else ""
    return (f'<div {a} data-tk="gate"><div class="tp-gl"><span class="tp-chip tp-k-{e(g["kind"])}">{ic(KIND_IC.get(g["kind"], "shield-check"))}'
            f'<b>{e(g["name"])}</b></span>{when}</div>{c}</div>')


def bands(d: dict) -> list[dict]:
    """The moments a skill reaches the model, each with what it holds."""
    role = {r["id"]: r for r in d["roles"]}
    nbytes = lambda ids: sum(role[i]["bytes"] for i in ids if i in role)  # noqa: E731
    runs = lambda ats: [r for r in d["runs"] if r["at"] in ats]  # noqa: E731
    gates = lambda kinds: [g for g in d["gates"] if g["kind"] in kinds]  # noqa: E731
    w = d["weight"]
    out = [
        {"id": "turn", "name": "Every turn", "note": "The listing Claude reads to pick a skill", "bytes": w["tokens"] * 4, "roles": [], "runs": [], "gates": []},
        {"id": "call", "name": "When called", "note": "SKILL.md, read in full", "bytes": w["entry"], "roles": ["entry"], "runs": [], "gates": gates(["stop"])},
        {"id": "demand", "name": "On demand", "note": "References a step names", "bytes": w["refs"], "roles": ["reference"], "runs": [], "gates": []},
        {"id": "work", "name": "While it works", "note": "Claude's session and the build", "bytes": nbytes(["library", "tool"]), "roles": ["library", "tool"],
         "runs": runs(["session", "build"]), "gates": gates(["script", "judgment", "lint"]), "needs": True},
        {"id": "reader", "name": "In the reader's browser", "note": "What the page carries", "bytes": 0, "roles": [], "runs": runs(["page"]), "gates": []},
        {"id": "leaves", "name": "What it leaves", "note": "Its outputs", "bytes": 0, "roles": [], "runs": [], "gates": [], "outputs": True},
        {"id": "disk", "name": "On disk only", "note": "Never read while it works", "bytes": nbytes(DISK), "roles": list(DISK), "runs": runs(["author"]), "gates": gates(["ci"])},
    ]
    for b in out:
        b["roles"] = [role[i] for i in b["roles"] if i in role]
        b["needs"] = d["needs"] if b.get("needs") else []
        b["outputs"] = d["outputs"] if b.get("outputs") else []
    return out


def items(b: dict) -> list[tuple[str, str, str]]:
    """A floor's things, one cube each: (its type for the filter, its extra attribute, its class)."""
    return ([(f"role role:{r['id']}", f' data-role="{e(r["id"])}"', "tp-role") for r in b["roles"]]
            + [("run", "", "k-run")] * len(b["runs"]) + [("gate", "", "k-gate")] * len(b["gates"])
            + [("need", "", "k-need")] * len(b["needs"]) + [("out", "", "k-out")] * len(b["outputs"]))


def box(gx, gy, s, u0, u1, v0, v1, lift, t, cls, extra="") -> str:
    """A box in 2:1 isometric from its top face in grid units, raised by lift, t deep: the two faces the reader sees, then the top."""
    P = lambda u, v, dy=0: f"{fmt(gx + (u - v) * s)},{fmt(gy + (u + v) * s / 2 - lift + dy)}"  # noqa: E731
    return (f'<g class="{cls}"{extra}><polygon class="l" points="{" ".join([P(u0, v1), P(u1, v1), P(u1, v1, t), P(u0, v1, t)])}"/>'
            f'<polygon class="r" points="{" ".join([P(u1, v0), P(u1, v1), P(u1, v1, t), P(u1, v0, t)])}"/>'
            f'<polygon class="t" points="{" ".join([P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)])}"/></g>')


def decal(name, gx, gy, s, u0, u1, v0, v1, t) -> str:
    """The floor's icon on its plate: upright on the front face where the plate is deep enough, flat on the top otherwise."""
    uc, vc, w = (u0 + u1) / 2, (v0 + v1) / 2, min(u1 - u0, v1 - v0)
    q, qf = .5 * w * s / 24, min(.62 * (u1 - u0) * s / 24, .72 * t / 24)
    if qf * 24 >= 9:
        m = [qf, qf / 2, 0, qf, gx + s * (uc - v1) - 12 * qf, gy + s / 2 * (uc + v1) + t / 2 - 18 * qf]
    else:
        m = [q, q / 2, -q, q / 2, gx + s * (uc - vc), gy + s / 2 * (uc + vc) - 12 * q]
    mx = " ".join(str(int(v)) if v == int(v) else str(v) for v in (math.floor(x * 1000 + .5) / 1000 for x in m))
    return (f'<g class="tp-fic" transform="matrix({mx})" fill="none" stroke="currentColor" stroke-width="2" '
            f'stroke-linecap="round" stroke-linejoin="round">{ICONS[name]}</g>')


def floor_svg(b: dict) -> str:
    """The Stack look: a cube per thing on the floor, coloured by its type, four to a row and sixteen to a layer, on a
    plate; past 48 a count. A floor with no file of the skill on it has a dashed plate."""
    its = items(b)
    cap, s, ch, per, layer, mg, tb = 48, 11, 10, 4, 16, .4, 9
    n = min(len(its), cap)
    cols, rows = max(1, min(per, n)), max(1, math.ceil(min(n, layer) / per))
    layers = math.ceil(n / layer) if n else 0
    gx, gy = COLW / 2 + (rows - cols) * s / 2, 4 + mg * s + layers * ch
    cubes = sorted(({"k": k, "l": k // layer, "i": (k % layer) % per, "j": (k % layer) // per} for k in range(n)),
                   key=lambda c: (c["l"], c["i"] + c["j"]))
    body = (box(gx, gy, s, -mg, cols + mg, -mg, rows + mg, 0, tb, "tp-fl" + ("" if b["bytes"] else " tp-hollow"))
            + decal(BAND_IC[b["id"]], gx, gy, s, -mg, cols + mg, -mg, rows + mg, tb)
            + "".join(box(gx, gy, s, c["i"] + .1, c["i"] + .9, c["j"] + .1, c["j"] + .9, (c["l"] + 1) * ch, ch,
                          f"tp-cu {its[c['k']][2]}", f' data-tk="{its[c["k"]][0]}"{its[c["k"]][1]}') for c in cubes))
    bottom = gy + (cols + rows + 2 * mg) * s / 2 + tb + 4
    if len(its) > cap:
        body += f'<text class="tp-fmore" x="{COLW - 4}" y="{fmt(bottom - 4)}" text-anchor="end">+{len(its) - cap}</text>'
    return (f'<svg class="tp-slab" data-band="{b["id"]}" viewBox="0 0 {COLW} {fmt(bottom)}" width="{COLW}" '
            f'height="{math.ceil(bottom)}" aria-hidden="true">{body}</svg>')


def floor_rows(b: dict, d: dict) -> list[tuple]:
    files = sum(r["count"] for r in b["roles"])
    holds = " · ".join(x for x in (plural(len(b["runs"]), "run") if b["runs"] else "", plural(len(b["gates"]), "gate") if b["gates"] else "",
                                   plural(len(b["roles"]), "file role") if b["roles"] else "",
                                   plural(len(b["needs"]), "need") if b["needs"] else "",
                                   plural(len(b["outputs"]), "output") if b["outputs"] else "") if x)
    drawn = f"A cube per item: {plural(len(items(b)), 'cube')}, coloured by type."
    if not b["bytes"]:
        drawn += " Dashed: none of it is a file of the skill."
    return [("Holds", holds or "the listing alone", ""),
            ("Size", (f"{plural(files, 'file')} · " if files else "") + (topo.size(b["bytes"]) if b["bytes"] else "no files"), ""),
            ("Drawn", drawn, "p"), ("Is", b["note"], "p")]


def gkey(T: tuple, n: int, where: str) -> str:
    a, c = host("tp-gk", f"{T[1]} · {where}", [("Counts", plural(n, NOUN[T[0]]), ""), ("Click", "Shows only this type; click again for all.", "p")])
    return f'<button type="button" {a} data-g="{T[0]}" data-tp-f="{T[0]}" aria-pressed="false">{ic(T[2])}<b>{T[1]}</b>{c}</button>'


def band_body(b: dict, d: dict) -> str:
    """The things on a floor, a row per type under its label; needs and outputs dashed (their group folds: details on hover)."""
    lead = []
    if b["id"] == "turn":
        lead.append(f'<span class="tp-what">{e(d["skill"])}\'s name and description</span>')
    if b["id"] == "work" and not d["runs"]:
        lead.append('<p class="tp-nothing">Nothing runs: the model reads the skill and follows it.</p>')
    by = {"role": [], "run": [], "gate": [], "need": [], "out": []}
    for r in b["roles"]:
        a, c = host("tp-chip tp-role", r["name"], role_rows(r))
        by["role"].append(f'<span {a} data-role="{e(r["id"])}" data-tk="role role:{e(r["id"])}">{ic("file-text" if r["id"] == "entry" else "folder")}'
                          f'<b>{e(r["name"])}</b>{c}</span>')
    by["run"] = [run_node(r, "run") for r in b["runs"]]
    by["gate"] = [gate_node(g, d) for g in b["gates"]]
    for n in b["needs"]:
        a, c = host("tp-cl", n["name"], [("Why", n.get("why"), "p"), ("Source", n.get("src"), "code")])
        when = f'<span class="tp-when">only {e(n["when"])}</span>' if n.get("when") else ""
        by["need"].append(f'<span {a} data-tp-fold data-tk="need"><span class="tp-chip tp-need">{ic("plug")}<b>{e(n["name"])}</b></span>{when}{c}</span>')
    for o in b["outputs"]:
        a, c = host("tp-chip tp-outc", o["name"], [("Is", o.get("what"), "p"), ("File", o.get("path"), "code"), ("Source", o.get("src"), "code")])
        by["out"].append(f'<span {a} data-tp-fold data-tk="out">{ic("package")}<b>{e(o["name"])}</b>{c}</span>')
    grps = [f'<div class="tp-grp" data-g="{T[0]}">{gkey(T, len(by[T[0]]), b["name"])}<div class="tp-gi">{"".join(by[T[0]])}</div></div>'
            for T in TYPES[1:] if by[T[0]]]
    return "".join(lead + grps) or '<span class="tp-mute">nothing here</span>'


def types_bar(d: dict, k: int) -> str:
    n = {"role": len(d["roles"]), "run": len(d["runs"]), "gate": len(d["gates"]), "need": len(d["needs"]), "out": len(d["outputs"])}
    n["all"] = sum(n.values())
    files = sum(r["count"] for r in d["roles"])
    total = sum(r["bytes"] for r in d["roles"]) or 1
    bar = ('<div class="tp-bar" role="img" aria-label="Files by role">' + "".join(
        f'<i data-role="{e(r["id"])}" data-tp-f="role:{e(r["id"])}" style="width:{max(.6, 100 * r["bytes"] / total):.2f}%" '
        f'title="{e(r["name"])}: {plural(r["count"], "file")}, {topo.size(r["bytes"])}"></i>' for r in d["roles"]) + "</div>") if d["roles"] else ""
    btns = []
    for T in TYPES:
        if not n[T[0]]:
            continue
        says = (f"{plural(n['all'], 'item')} on the floors" if T[0] == "all" else
                f"{plural(n['role'], 'file role')} · {plural(files, 'file')}" if T[0] == "role" else plural(n[T[0]], NOUN[T[0]]))
        a, c = host(f"tp-tb tp-tk-{T[0]}", T[1], [("Counts", says, ""), ("Click", "Shows every type again." if T[0] == "all" else
                                                                    "Shows only this type; click again for all.", "p")])
        btns.append(f'<button type="button" {a} data-tp-f="{T[0]}" aria-pressed="{"true" if T[0] == "all" else "false"}">'
                    f'{ic(T[2])}<b>{T[1]}</b><span class="tp-n">{n[T[0]]}</span>{c}</button>')
    if d["roles"]:
        btns.append('<span class="tp-tsep" aria-hidden="true"></span>')
    for r in d["roles"]:
        a, c = host("tp-tb tp-tbr", r["name"], role_rows(r))
        btns.append(f'<button type="button" {a} data-role="{e(r["id"])}" data-tp-f="role:{e(r["id"])}" aria-pressed="false">'
                    f'<span class="tp-sw" data-role="{e(r["id"])}"></span><span>{e(r["name"])}</span>'
                    f'<span class="tp-n">{topo.size(r["bytes"])}</span>{c}</button>')
    return (f'<div class="tp-types" data-k="{k}">{bar}<div class="tp-tf" role="toolbar" aria-label="Show one type">'
            f'{"".join(btns)}</div></div>')


def parts(d: dict) -> str:
    """The parts figure. Cues: floor k is data-k k (1 every turn … 7 on disk only), the types bar the next."""
    floors = []
    for k, b in enumerate(bands(d), 1):
        fa, fc = host("tp-fw", b["name"], floor_rows(b, d))
        ha, hc = host("tp-band-h", b["name"], [("Size", topo.size(b["bytes"]) if b["bytes"] else "", "")])
        floors.append(f'<div class="tp-floor" data-band="{b["id"]}" data-k="{k}"><div {fa}>{floor_svg(b)}{fc}</div>'
                      f'<div class="tp-floor-b"><div {ha}><b>{e(b["name"])}</b><span>{e(b["note"])}</span>{hc}</div>'
                      f'<div class="tp-band-b" data-tp-g="rows">{band_body(b, d)}</div></div></div>')
    lead = f'<p class="tp-lead">{e(d["lead"])}</p>' if d["lead"] else ""
    return (f'<div class="g-in"><div class="tp tp-iso" style="--tp-side:{SIDE_PARTS}"><div class="tp-head"><h3 class="tp-h">Inside {e(d["skill"])}</h3>'
            f'{lead}</div><div class="tp-floors">{"".join(floors)}</div>{types_bar(d, len(floors) + 1)}</div></div>')


# ── the steps: the indented outline ─────────────────────────────────────────

def target(b: dict, d: dict, i: int) -> str:
    if b["kind"] == "stop":
        return "stops the work"
    if b["kind"] == "end":
        return "done"
    j = i + 1 if b["to"] == "next" else d["idx"].get(b["to"], -1)
    return f'{d["steps"][j]["n"]} · {d["steps"][j]["name"]}' if 0 <= j < len(d["steps"]) else b["to"]


def loops_of(d: dict) -> list[dict]:
    return [{"top": d["idx"][b["to"]], "bot": i, "label": b["label"]} for i, s in enumerate(d["steps"])
            for b in (s["dec"] or {}).get("branches", []) if b["kind"] == "loop" and b["to"] in d["idx"]]


def gutter(i: int, loops: list[dict]) -> str:
    if not loops:
        return ""
    segs = []
    for k, L in enumerate(loops):
        if not L["top"] <= i <= L["bot"]:
            continue
        at = ("fl-lp-1" if i == L["top"] == L["bot"] else "fl-lp-s" if i == L["top"] else "fl-lp-e" if i == L["bot"] else "fl-lp-m")
        title = f' title="«{e(L["label"])}» sends the work back to step {L["top"] + 1}"' if i == L["bot"] else ""
        segs.append(f'<span class="fl-lp {at}" style="left:{4 + k * 9}px"{title}></span>')
    return f'<span class="fl-gut" style="width:{8 + len(loops) * 9}px">{"".join(segs)}</span>'


def steps(d: dict) -> str:
    """The steps figure. Cues: step n is data-k n."""
    loops, gates = loops_of(d), {g["id"]: g for g in d["gates"]}
    decs = sum(1 for s in d["steps"] if s["dec"])
    count = " · ".join(x for x in (plural(len(d["steps"]), "step"), plural(decs, "decision"),
                                   plural(len(loops), "loop") if loops else "", plural(len(gates), "gate") if gates else "") if x)
    lis = []
    for i, s in enumerate(d["steps"]):
        a, c = host("fl-head fl-node", f'{s["n"]} · {s["name"]}', [("Source", s.get("src"), "code")])
        what = f'<span class="fl-what">{e(s["what"])}</span>' if s.get("what") else ""
        body = []
        gs = [gates[g] for g in s["gates"] if g in gates]
        if gs:
            badges = []
            for g in gs:
                ga, gc = host("fl-gate", g["name"], [("Decided by", g["kindName"], ""), ("Guards", g.get("what"), "p"),
                                                     ("Passes when", g.get("pass"), ""), ("Command", g.get("cmd"), "code"),
                                                     ("Checks", g["checks"], "list"), ("Source", g.get("src"), "code")])
                when = f'<span class="fl-when">only {e(g["when"])}</span>' if g.get("when") else ""
                badges.append(f'<span {ga}><span class="fl-badge fl-k-{e(g["kind"])}">{ic(KIND_IC.get(g["kind"], "shield-check"))}'
                              f'<b>{e(g["name"])}</b></span>{when}{gc}</span>')
            body.append(f'<div class="fl-gates">{ic("shield-check")}{"".join(badges)}</div>')
        if s["dec"]:
            qa, qc = host("fl-q", s["dec"]["q"], [("Source", s["dec"].get("src"), "code")])
            bs = []
            for b in s["dec"]["branches"]:
                ba, bc = host(f'fl-tw fl-{b["kind"]}', b["label"], [("Leads to", target(b, d, i), ""), ("Means", b.get("note"), "p"),
                                                                     ("Source", b.get("src"), "code")])
                bs.append(f'<li {ba}><span class="fl-glyph">{BRANCH[b["kind"]]}</span><b>{e(b["label"])}</b>{bc}</li>')
            body.append(f'<div class="fl-dec"><div {qa}><span class="fl-qm"><i>?</i></span><span>{e(s["dec"]["q"])}</span>{qc}</div>'
                        f'<ul class="fl-tree">{"".join(bs)}</ul></div>')
        inner = f'<div class="fl-in">{"".join(body)}</div>' if body else ""
        last = " fl-last" if i == len(d["steps"]) - 1 else ""
        lis.append(f'<li class="fl-step{last}" data-k="{s["n"]}">{gutter(i, loops)}<div class="fl-main"><div {a}>'
                   f'<span class="fl-n">{s["n"]}</span><div class="fl-node-b"><b class="fl-name">{e(s["name"])}</b>{what}</div>{c}</div>'
                   f'{inner}</div></li>')
    return (f'<div class="g-in"><div class="fl fl-outline" style="--fl-side:{SIDE_STEPS}"><div class="fl-top"><h3 class="fl-h">How {e(d["skill"])} runs</h3>'
            f'<span class="fl-count">{count}</span></div><ol class="fl-spine">{"".join(lis)}</ol></div></div>')
