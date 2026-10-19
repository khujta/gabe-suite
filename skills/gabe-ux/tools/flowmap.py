#!/usr/bin/env python3
"""flowmap — a step graph of one user flow, drawn as a themed, replayable SVG flow diagram.

A flow is the audit's JSON (nodes: screens/sheets/decisions/system/ends; edges: the person's actions, each with
kind, visibility, taps, fields, wait and what the person must notice). Graphviz `dot` lays it out top to bottom;
this module draws the SVG itself so it wears the page's skin (var(--card), var(--ink)… from the artifact chrome)
and so every main-path action carries the same marks:

    (3)  step number on the main path · a glyph for the KIND of act (tap, type, choose, wait…)
    ◆    a VISIBILITY mark — shape AND word, never colour alone: label · icon only · buried · hidden · auto
    👁 2  a NOTICING badge — the flow relies on the person noticing something the app does not announce

Sizes are in px at the roster's smallest base (15px); the page sets the SVG's width in em so it scales with the
reader's text-size dial, and the smallest text inside stays >= 12px at every step (H6).

    python3 flowmap.py <flow.json> -o <preview.html>      # a bare preview page, for eyeballing one diagram
"""
from __future__ import annotations

import html
import json
import subprocess
import sys
import textwrap
from pathlib import Path

BASE = 15.0                      # the roster's smallest base (mono, size step 100) — sizes below are px at this base
F_LABEL, F_SMALL = 13.0, 12.5    # node label / route and edge text; >= 12 at the smallest base
CH = 0.6                         # mono glyph advance in em — the widest family on the roster, so every family fits
WRAP = 20                        # node label wrap, characters
ACT = 24                         # edge action text, characters shown on the diagram (full text in the step list)

# Lucide geometry the builder's ICONS lacks (24×24, stroke).
EXTRA = {
    "pointer": '<path d="M14 4.1 12 6"/><path d="m5.1 8-2.9-.8"/><path d="m6 12-1.9 2"/><path d="M7.2 2.2 8 5.1"/><path d="M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z"/>',
    "keyboard": '<path d="M10 8h.01"/><path d="M12 12h.01"/><path d="M14 8h.01"/><path d="M16 12h.01"/><path d="M18 8h.01"/><path d="M6 8h.01"/><path d="M7 16h10"/><path d="M8 12h.01"/><rect width="20" height="16" x="2" y="4" rx="2"/>',
    "hourglass": '<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/>',
    "hand": '<path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
    "app-window": '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M10 4v4"/><path d="M2 8h20"/><path d="M6 4v4"/>',
    "circle-x": '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    "log-out": '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    "folder-open": '<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
    "check-check": '<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>',
    "arrow-down-up": '<path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><path d="m21 8-4-4-4 4"/><path d="M17 4v16"/>',
    "user": '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    "loader": '<path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/>',
    "split": '<path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"/><path d="m15 9 6-6"/>',
    "eye": '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    "book-open": '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    "list": '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
    "zap": '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    "panel-bottom": '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 15h18"/>',
    "circle-check": '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    "circle-play": '<circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4Z"/>',
    "rotate-ccw": '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    "graph": '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/>',
    "plus": '<path d="M5 12h14"/><path d="M12 5v14"/>',
    "minus": '<path d="M5 12h14"/>',
    "git-merge": '<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/>',
    "copy": '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    "footprints": '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/><path d="M16 17h4"/><path d="M4 13h4"/>',
    "toggle-right": '<circle cx="15" cy="12" r="3"/><rect width="20" height="14" x="2" y="5" rx="7"/>',
    "pencil-line": '<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/><path d="m15 5 3 3"/>',
    "circle-dashed": '<path d="M10.1 2.182a10 10 0 0 1 3.8 0"/><path d="M13.9 21.818a10 10 0 0 1-3.8 0"/><path d="M17.609 3.721a10 10 0 0 1 2.69 2.7"/><path d="M2.182 13.9a10 10 0 0 1 0-3.8"/><path d="M20.279 17.609a10 10 0 0 1-2.7 2.69"/><path d="M21.818 10.1a10 10 0 0 1 0 3.8"/><path d="M3.721 6.391a10 10 0 0 1 2.7-2.69"/><path d="M6.391 20.279a10 10 0 0 1-2.69-2.7"/>',
}

KIND_ICON = {"tap": "pointer", "type": "keyboard", "choose": "list", "pick-file": "folder-open", "wait": "hourglass",
             "scroll": "arrow-down-up", "gesture": "hand", "confirm": "check-check", "read": "book-open", "auto": "zap"}
KIND_WORD = {"tap": "tap", "type": "type", "choose": "choose", "pick-file": "pick a file", "wait": "wait",
             "scroll": "scroll", "gesture": "gesture", "confirm": "confirm", "read": "read", "auto": "automatic"}
NODE_ICON = {"start": "user", "screen": "app-window", "sheet": "panel-bottom", "decision": "split", "system": "loader",
             "end-ok": "circle-check", "end-fail": "circle-x", "end-quit": "log-out", "missing": "circle-dashed"}
# visibility → (word, mark shape). Status colours come from the chrome's fixed palette (never themed).
VIS = {"labeled": ("label", "dot"), "icon-only": ("icon only", "diamond"), "buried": ("buried", "chevron"),
       "hidden": ("hidden", "ring"), "auto": ("auto", "bolt")}
COST_VIS = ("icon-only", "buried", "hidden")
# How well a screen or a move works — the diagram's ONE colour code (operator 2026-10-13: "clear colors for what is
# working, what is not working, what is warning, what is nothing"). Derived by the builder from the verified findings:
# a major finding (severity 3+) → not working, a minor one (2) → warning, none → works; a feature the flow lacks is a
# "missing" node or path → not built. Each level is a shape AND a word, never colour alone.
STATUS = {"ok": ("works", "dot"), "warn": ("warning", "tri"), "bad": ("not working", "x"), "none": ("not built", "ring")}
PATHS = ("main", "alt", "error", "back", "missing")


def esc(s: object) -> str:
    return html.escape(str(s), quote=True)


def icon(name: str, x: float, y: float, size: float, cls: str = "fm-ic") -> str:
    inner = EXTRA.get(name, EXTRA["app-window"])
    k = size / 24
    return f'<g class="{cls}" transform="translate({x:.1f},{y:.1f}) scale({k:.4f})">{inner}</g>'


def tw(text: str, size: float) -> float:
    """Text width at the widest family (mono)."""
    return len(text) * size * CH


# ── the walk: the main path in order, its step numbers, the noticing numbers ─────────────────────────────
def walk(flow: dict) -> dict:
    nodes = {n["id"]: n for n in flow["nodes"]}
    out: dict[str, list[int]] = {}
    for i, e in enumerate(flow["edges"]):
        out.setdefault(e["from"], []).append(i)
    start = next((n["id"] for n in flow["nodes"] if n["kind"] == "start"), flow["nodes"][0]["id"])
    # follow main edges in the order the flow lists them, each once: a tour may come back to a screen (a hub, a list)
    order, used, cur = [], set(), start
    while len(order) < 200:
        nxt = [i for i in out.get(cur, []) if flow["edges"][i]["path"] == "main" and i not in used]
        if not nxt:
            break
        used.add(nxt[0])
        order.append(nxt[0])
        cur = flow["edges"][nxt[0]]["to"]
        if nodes.get(cur, {}).get("kind") == "end-ok":
            break
    step = {ei: k + 1 for k, ei in enumerate(order)}
    path_nodes = [start] + [flow["edges"][i]["to"] for i in order]
    # noticing numbers: flow-level list order; an edge/node shows every number that names it
    marks: dict[str, list[int]] = {}
    for k, n in enumerate(flow.get("noticing", []), 1):
        w = str(n.get("where", "")).replace("→", ">").replace(" ", "")
        marks.setdefault(w, []).append(k)
    rank: dict[str, int] = {}
    for k, n in enumerate(path_nodes):
        rank.setdefault(n, k)
    loops = [i for i, e in enumerate(flow["edges"]) if i not in step and e["to"] in rank and e["from"] in rank
             and rank[e["to"]] <= rank[e["from"]]]
    return {"order": order, "step": step, "start": start, "path_nodes": path_nodes, "marks": marks, "loops": loops,
            "reached_end": nodes.get(cur, {}).get("kind") == "end-ok"}


def metrics(flow: dict, w: dict | None = None) -> dict:
    w = w or walk(flow)
    main = [flow["edges"][i] for i in w["order"]]
    acts = [e for e in main if e["kind"] not in ("auto", "wait", "read")]
    nodes = {n["id"]: n for n in flow["nodes"]}
    return {
        "steps": len(main), "actions": len(acts),
        "taps": sum(int(e.get("taps") or 0) for e in main),
        "fields": sum(int(e.get("fields") or 0) for e in main),
        "waits": sum(1 for e in main if e["kind"] == "wait"),
        "wait_s": round(sum(float(e.get("wait_s") or 0) for e in main)),
        "decisions": sum(1 for e in main if e["kind"] == "choose") + sum(1 for n in w["path_nodes"] if nodes.get(n, {}).get("kind") == "decision"),
        "screens": len({n for n in w["path_nodes"] if nodes.get(n, {}).get("kind") in ("screen", "sheet")}),
        "unlabeled": sum(1 for e in main if e["visibility"] in COST_VIS),
        "vis": {v: sum(1 for e in main if e["visibility"] == v) for v in VIS},
        "noticing": len(flow.get("noticing", [])),
        "noticing_high": sum(1 for n in flow.get("noticing", []) if n.get("risk") == "high"),
        "reached_end": w["reached_end"],
    }


# ── sizes ───────────────────────────────────────────────────────────────────────────────────────────────
def node_box(n: dict) -> tuple[list[str], str, float, float]:
    lines = textwrap.wrap(n["label"], WRAP)[:2] or [n["id"]]
    route = (n.get("route") or "").strip()
    if len(route) > 26:
        route = route[:25] + "…"
    w = max(max(tw(t, F_LABEL) for t in lines), tw(route, F_SMALL) if route else 0) + 22 + 26 + 20   # + the status mark
    h = 14 + len(lines) * 17 + (16 if route else 0) + 6
    if n["kind"] in ("start", "end-ok", "end-fail", "end-quit"):
        w += 10
    if n["kind"] == "decision":
        w += 28
    return lines, route, max(w, 120), max(h, 40)


def edge_text(e: dict) -> str:
    a = e.get("action") or ""
    return a if len(a) <= ACT else a[: ACT - 1].rstrip() + "…"


def edge_box(e: dict, numbered: bool, marks: list[int]) -> tuple[float, float]:
    w = 24 + 20 + tw(edge_text(e), F_SMALL) + 8          # badge + kind glyph + text
    w += 18 + tw(VIS[e["visibility"]][0], F_SMALL)        # visibility mark + word
    if int(e.get("taps") or 0) > 1:
        w += tw(f"×{e['taps']}", F_SMALL) + 8
    if marks:
        w += 22 + tw(",".join(map(str, marks)), F_SMALL) + 8
    return w + 12 + 18, 26                                 # + the status mark


# ── layout ──────────────────────────────────────────────────────────────────────────────────────────────
def layout(flow: dict, w: dict) -> dict:
    lines = ['digraph G {', ' graph [rankdir=TB, nodesep=0.42, ranksep=0.34, splines=spline, pad=0.15];',
             ' node [shape=box, fixedsize=true, label=""];']
    boxes = {}
    for n in flow["nodes"]:
        lab, route, bw, bh = node_box(n)
        boxes[n["id"]] = (lab, route, bw, bh)
        lines.append(f' "{n["id"]}" [width={bw / 72:.3f}, height={bh / 72:.3f}];')
    eboxes = {}
    for i, e in enumerate(flow["edges"]):
        mk = w["marks"].get(f'{e["from"]}>{e["to"]}', [])
        ew, eh = edge_box(e, i in w["step"], mk)
        eboxes[i] = (ew, eh, mk)
        if i in w["loops"]:
            continue      # a loop back up the main path: dot would re-rank it and park its label far off — render() arcs it
        attrs = [f'label=<<TABLE BORDER="0" CELLPADDING="0" CELLSPACING="0"><TR><TD FIXEDSIZE="TRUE" WIDTH="{ew:.0f}" HEIGHT="{eh:.0f}"> </TD></TR></TABLE>>']
        attrs.append("weight=12" if i in w["step"] else "weight=1")
        lines.append(f' "{e["from"]}" -> "{e["to"]}" [{", ".join(attrs)}];')
    lines.append("}")
    res = subprocess.run(["dot", "-Tjson"], input="\n".join(lines), capture_output=True, text=True, check=True)
    d = json.loads(res.stdout)
    W, H = (float(v) for v in d["bb"].split(",")[2:])
    pos = {}
    for o in d.get("objects", []):
        if "pos" in o:
            x, y = (float(v) for v in o["pos"].split(","))
            pos[o["name"]] = (x, H - y)
    names = {o["_gvid"]: o["name"] for o in d.get("objects", [])}
    paths = []
    for k, ed in enumerate(d.get("edges", [])):
        pts, end = [], None
        for tok in ed["pos"].split():
            if tok.startswith("e,"):
                x, y = (float(v) for v in tok[2:].split(","))
                end = (x, H - y)
            elif tok.startswith("s,"):
                continue
            else:
                x, y = (float(v) for v in tok.split(","))
                pts.append((x, H - y))
        lp = None
        if "lp" in ed:
            x, y = (float(v) for v in ed["lp"].split(","))
            lp = (x, H - y)
        paths.append({"tail": names[ed["tail"]], "head": names[ed["head"]], "pts": pts, "end": end, "lp": lp})
    return {"W": W, "H": H, "pos": pos, "boxes": boxes, "eboxes": eboxes, "paths": paths}


# ── drawing ─────────────────────────────────────────────────────────────────────────────────────────────
def vis_mark(kind: str, x: float, y: float) -> str:
    if kind == "dot":
        return f'<circle class="fm-vm" cx="{x:.1f}" cy="{y:.1f}" r="4"/>'
    if kind == "diamond":
        return f'<path class="fm-vm" d="M{x:.1f} {y - 5:.1f} L{x + 5:.1f} {y:.1f} L{x:.1f} {y + 5:.1f} L{x - 5:.1f} {y:.1f}Z"/>'
    if kind == "chevron":
        return f'<path class="fm-vm" d="M{x - 5:.1f} {y - 3:.1f} L{x:.1f} {y + 3:.1f} L{x + 5:.1f} {y - 3:.1f}" fill="none" stroke-width="2.4"/>'
    if kind == "ring":
        return f'<circle class="fm-vm" cx="{x:.1f}" cy="{y:.1f}" r="4.2" fill="none" stroke-width="1.8" stroke-dasharray="2.2 1.8"/>'
    return f'<path class="fm-vm" d="M{x + 1:.1f} {y - 6:.1f} L{x - 4:.1f} {y + 1:.1f} L{x:.1f} {y + 1:.1f} L{x - 1:.1f} {y + 6:.1f} L{x + 4:.1f} {y - 1:.1f} L{x:.1f} {y - 1:.1f}Z"/>'


def status_mark(level: str, x: float, y: float) -> str:
    """A status shape centred on (x, y): a dot (works), a triangle (warning), a ringed x (not working), a dashed ring (not built)."""
    shape = STATUS[level][1]
    if shape == "dot":
        body = f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5"/>'
    elif shape == "tri":
        body = f'<path d="M{x:.1f} {y - 6:.1f} L{x + 6.5:.1f} {y + 5:.1f} L{x - 6.5:.1f} {y + 5:.1f}Z"/>'
    elif shape == "x":
        body = (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="6.5"/><path class="fm-sx" d="M{x - 2.8:.1f} {y - 2.8:.1f} L{x + 2.8:.1f} {y + 2.8:.1f} '
                f'M{x + 2.8:.1f} {y - 2.8:.1f} L{x - 2.8:.1f} {y + 2.8:.1f}"/>')
    else:
        body = f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5.5" fill="none" stroke-width="1.8" stroke-dasharray="2.4 2"/>'
    return f'<g class="fm-st fm-st-{level}" aria-hidden="true">{body}</g>'


def draw_node(n: dict, cx: float, cy: float, box: tuple, on_path: bool, step_at: int, marks: list[int],
              st: tuple | None = None) -> str:
    lab, route, w, h = box
    x0, y0 = cx - w / 2, cy - h / 2
    k = n["kind"]
    if k == "missing":
        st = ("none", st[1] if st else "")
    cls = f"fm-node fm-{k}" + (" fm-main" if on_path else "") + (f" st-{st[0]}" if st else "")
    if k in ("start", "end-ok", "end-fail", "end-quit"):
        shape = f'<rect class="fm-shape" x="{x0:.1f}" y="{y0:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{h / 2:.1f}"/>'
    elif k == "decision":
        s = 14
        shape = (f'<path class="fm-shape" d="M{x0 + s:.1f} {y0:.1f} H{x0 + w - s:.1f} L{x0 + w:.1f} {cy:.1f} '
                 f'L{x0 + w - s:.1f} {y0 + h:.1f} H{x0 + s:.1f} L{x0:.1f} {cy:.1f}Z"/>')
    else:
        shape = f'<rect class="fm-shape" x="{x0:.1f}" y="{y0:.1f}" width="{w:.1f}" height="{h:.1f}" rx="9"/>'
        if k == "sheet":
            shape += f'<path class="fm-handle" d="M{cx - 14:.1f} {y0 + 6:.1f} H{cx + 14:.1f}"/>'
    ix = x0 + (24 if k == "decision" else 12)
    ty = y0 + 14 + 12
    parts = [shape, icon(NODE_ICON.get(k, "app-window"), ix, cy - 8, 16)]
    tx = ix + 24
    for t in lab:
        parts.append(f'<text class="fm-nl" x="{tx:.1f}" y="{ty:.1f}">{esc(t)}</text>')
        ty += 17
    if route:
        parts.append(f'<text class="fm-route" x="{tx:.1f}" y="{ty - 1:.1f}">{esc(route)}</text>')
    if marks:
        mx, my = x0 + w + 14, y0 + 12      # beside the box's top-right, clear of the edge label above
        parts.append(f'<g class="fm-notice"><rect x="{mx - 10:.1f}" y="{my - 9:.1f}" width="{20 + tw(",".join(map(str, marks)), F_SMALL):.1f}" height="18" rx="9"/>'
                     + icon("eye", mx - 6, my - 6, 12, "fm-ic") +
                     f'<text x="{mx + 9:.1f}" y="{my + 4.2:.1f}">{",".join(map(str, marks))}</text></g>')
    if st:
        parts.append(status_mark(st[0], x0 + w - 14, cy))
    title = (f'<title>{esc(n["label"])}{" — " + esc(n.get("route")) if n.get("route") else ""}'
             f'{(" · " + STATUS[st[0]][0] + (": " + esc(st[1]) if st[1] else "")) if st else ""}</title>')
    return f'<g class="{cls}" data-node="{esc(n["id"])}" data-pos="{step_at}">{title}{"".join(parts)}</g>'


def draw_edge(e: dict, i: int, geo: dict, p: dict, step: int | None, marks: list[int], st: tuple | None = None) -> str:
    pts, end = p["pts"], p["end"]
    if not pts:
        return ""
    d = f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"
    for j in range(1, len(pts) - 2, 3):
        (a, b), (c, dd), (ee, f) = pts[j], pts[j + 1], pts[j + 2]
        d += f" C{a:.1f} {b:.1f} {c:.1f} {dd:.1f} {ee:.1f} {f:.1f}"
    if end:
        d += f" L{end[0]:.1f} {end[1]:.1f}"
    path = e["path"]
    if path == "missing":
        st = ("none", st[1] if st else "")
    cls = f"fm-edge fm-{path}" + (" fm-main" if step else "") + (f" st-{st[0]}" if st else "")
    out = [f'<path class="fm-line" d="{d}" marker-end="url(#fm-arrow-{path})"/>']
    if p["lp"]:
        ew, eh, _ = geo["eboxes"][i]
        lx, ly = p["lp"]
        x0, y0 = lx - ew / 2, ly - eh / 2
        out.append(f'<rect class="fm-lbg" x="{x0:.1f}" y="{y0:.1f}" width="{ew:.1f}" height="{eh:.1f}" rx="7"/>')
        x = x0 + 6
        cy = ly
        if step:
            out.append(f'<circle class="fm-badge" cx="{x + 9:.1f}" cy="{cy:.1f}" r="9.5"/>'
                       f'<text class="fm-badge-n" x="{x + 9:.1f}" y="{cy + 4.3:.1f}">{step}</text>')
        else:
            glyph = {"alt": "", "error": "!", "back": "", "missing": "?"}.get(path, "")
            out.append(f'<circle class="fm-badge-o" cx="{x + 9:.1f}" cy="{cy:.1f}" r="8.5"/>'
                       + (f'<text class="fm-badge-o-n" x="{x + 9:.1f}" y="{cy + 4.3:.1f}">{glyph}</text>' if glyph else
                          icon("rotate-ccw" if path == "back" else "split", x + 3.5, cy - 5.5, 11, "fm-ic fm-ic-o")))
        x += 24
        out.append(icon(KIND_ICON.get(e["kind"], "pointer"), x, cy - 7.5, 15))
        x += 20
        txt = edge_text(e)
        out.append(f'<text class="fm-et" x="{x:.1f}" y="{cy + 4.2:.1f}">{esc(txt)}</text>')
        x += tw(txt, F_SMALL) + 8
        if int(e.get("taps") or 0) > 1:
            t = f"×{e['taps']}"
            out.append(f'<text class="fm-x" x="{x:.1f}" y="{cy + 4.2:.1f}">{t}</text>')
            x += tw(t, F_SMALL) + 8
        word, mark = VIS[e["visibility"]]
        out.append(f'<g class="fm-vis fm-v-{e["visibility"]}">{vis_mark(mark, x + 5, cy)}'
                   f'<text x="{x + 13:.1f}" y="{cy + 4.2:.1f}">{esc(word)}</text></g>')
        x += 18 + tw(word, F_SMALL)
        if marks:
            nums = ",".join(map(str, marks))
            out.append(f'<g class="fm-notice"><rect x="{x + 2:.1f}" y="{cy - 9:.1f}" width="{20 + tw(nums, F_SMALL):.1f}" height="18" rx="9"/>'
                       + icon("eye", x + 6, cy - 6, 12, "fm-ic") + f'<text x="{x + 21:.1f}" y="{cy + 4.2:.1f}">{nums}</text></g>')
        if st:
            out.append(status_mark(st[0], x0 + ew - 13, cy))
    tip = f'{("Step " + str(step) + ": ") if step else (path + ": ")}{e.get("action", "")} — {KIND_WORD.get(e["kind"], e["kind"])}, {VIS[e["visibility"]][0]}'
    if e.get("control"):
        tip += f' · control: {e["control"]}'
    if e.get("noticing"):
        tip += f' · must notice: {e["noticing"]}'
    if st:
        tip += f' · {STATUS[st[0]][0]}' + (f': {st[1]}' if st[1] else "")
    return f'<g class="{cls}" data-edge="{i}" data-step="{step or 0}"><title>{esc(tip)}</title>{"".join(out)}</g>'


def render(flow: dict, uid: str) -> tuple[str, dict]:
    """→ (the <svg> markup, the walk + metrics). uid prefixes ids so several diagrams share a page."""
    w = walk(flow)
    m = metrics(flow, w)
    geo = layout(flow, w)
    on_path = {n: k for k, n in enumerate(w["path_nodes"])}
    edges = []
    by_pair: dict[tuple, list[int]] = {}
    for i, e in enumerate(flow["edges"]):
        by_pair.setdefault((e["from"], e["to"]), []).append(i)
    used: dict[tuple, int] = {}
    for p in geo["paths"]:
        key = (p["tail"], p["head"])
        k = used.get(key, 0)
        used[key] = k + 1
        i = by_pair[key][k]
        e = flow["edges"][i]
        edges.append((0 if i in w["step"] else 1, draw_edge(e, i, geo, p, w["step"].get(i), w["marks"].get(f'{e["from"]}>{e["to"]}', []))))
    # loops: an arc out to the left of the spine, its label in a gutter beside the arc's apex
    rank = {n: k for k, n in enumerate(w["path_nodes"])}
    gutter = 0.0
    loop_geo = []
    for k, i in enumerate(sorted(w["loops"], key=lambda i: rank[flow["edges"][i]["from"]] - rank[flow["edges"][i]["to"]])):
        e = flow["edges"][i]
        span = w["path_nodes"][rank[e["to"]]: rank[e["from"]] + 1]
        x_min = min(geo["pos"][n][0] - geo["boxes"][n][2] / 2 for n in span)
        apex = x_min - 22 - 16 * k
        (tx, ty), (hx, hy) = geo["pos"][e["from"]], geo["pos"][e["to"]]
        t0 = (tx - geo["boxes"][e["from"]][2] / 2, ty + 6)
        h0 = (hx - geo["boxes"][e["to"]][2] / 2 - 3, hy - 6)
        ew = geo["eboxes"][i][0]
        lp = (apex - 8 - ew / 2, (t0[1] + h0[1]) / 2)
        gutter = max(gutter, -(lp[0] - ew / 2) + 4)
        loop_geo.append((i, {"tail": e["from"], "head": e["to"], "lp": lp, "end": None,
                             "pts": [t0, (apex, t0[1]), (apex, h0[1]), h0]}))
    for i, p in loop_geo:
        e = flow["edges"][i]
        edges.append((1, draw_edge(e, i, geo, p, None, w["marks"].get(f'{e["from"]}>{e["to"]}', []))))
    nodes = []
    for n in flow["nodes"]:
        cx, cy = geo["pos"][n["id"]]
        nodes.append(draw_node(n, cx, cy, geo["boxes"][n["id"]], n["id"] in on_path, on_path.get(n["id"], -1), w["marks"].get(n["id"], [])))
    W, H = geo["W"], geo["H"]
    for p in geo["paths"]:
        if p["lp"]:
            pi = by_pair[(p["tail"], p["head"])][0]
            W = max(W, p["lp"][0] + geo["eboxes"][pi][0] / 2 + 4)
    for nid, (cx, cy) in geo["pos"].items():
        W = max(W, cx + geo["boxes"][nid][2] / 2 + (40 if w["marks"].get(nid) else 0))
    W, H = W + 16 + gutter, H + 16
    defs = markers(uid)
    # non-main edges first, so the main path draws on top
    body = own_markers("".join(s for _, s in sorted(edges, key=lambda t: -t[0])) + "".join(nodes), uid)
    svg = (f'<svg class="fm" id="fm-{uid}" viewBox="0 0 {W:.0f} {H:.0f}" style="width:{W / BASE:.2f}em" role="img" '
           f'aria-label="{esc(flow["title"])}: flow diagram, {m["steps"]} steps on the main path">'
           f'<defs>{defs}</defs><g transform="translate({8 + gutter:.1f},8)">{body}</g></svg>')
    return svg, {**w, **m, "W": W, "H": H}


def markers(uid: str) -> str:
    """Arrowheads, one set per diagram (ids carry the diagram's uid — several diagrams share a page)."""
    return "".join(
        f'<marker id="fm-arrow-{k}-{uid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
        f'<path class="fm-arrow fm-arrow-{k}" d="M0 0 L10 5 L0 10z"/></marker>' for k in PATHS)


def own_markers(body: str, uid: str) -> str:
    for k in PATHS:
        body = body.replace(f'url(#fm-arrow-{k})', f'url(#fm-arrow-{k}-{uid})')
    return body


# ── the spine: the main path straight down, each screen's other exits as chips beside it ─────────────────
CHIP_H, CHIP_GAP, STUB, ROW_GAP, DEST = 42.0, 6.0, 40.0, 50.0, 24


def chip_text(e: dict, nodes: dict, rank: dict, k: int) -> tuple[str, str]:
    dest = nodes.get(e["to"], {}).get("label", e["to"])
    if len(dest) > DEST:
        dest = dest[: DEST - 1].rstrip() + "…"
    arrow = "→"
    if e["to"] in rank:
        arrow = "↑" if rank[e["to"]] <= k else "↓"
    return edge_text(e), f"{arrow} {dest}"


def chip_w(e: dict, line2: str, marks: list[int]) -> float:
    w1 = tw(edge_text(e), F_SMALL) + (tw(f"×{e['taps']}", F_SMALL) + 8 if int(e.get("taps") or 0) > 1 else 0)
    w1 += (24 + tw(",".join(map(str, marks)), F_SMALL)) if marks else 0
    w2 = tw(line2, F_SMALL) + 16 + tw("not built" if e["path"] == "missing" else VIS[e["visibility"]][0], F_SMALL)
    return 50 + max(w1, w2) + 10 + 18                      # + the status mark


def draw_chip(e: dict, i: int, x0: float, y0: float, cw: float, line2: str, marks: list[int], bus_x: float, ny: float,
              st: tuple | None = None) -> str:
    path = e["path"] if e["path"] != "main" else "alt"
    if path == "missing":
        st = ("none", st[1] if st else "")
    cy1, cy2 = y0 + 15, y0 + 32
    stub = (f'<path class="fm-line" d="M{bus_x:.1f} {ny:.1f} V{y0 + CHIP_H / 2:.1f} H{x0 + cw + 2:.1f}" '
            f'marker-end="url(#fm-arrow-{path})"/>')
    out = [stub, f'<rect class="fm-lbg fm-chip" x="{x0:.1f}" y="{y0:.1f}" width="{cw:.1f}" height="{CHIP_H:.1f}" rx="8"/>']
    bx = x0 + 14
    glyph = {"error": "!", "missing": "?"}.get(path, "")
    out.append(f'<circle class="fm-badge-o" cx="{bx:.1f}" cy="{cy1 - 4:.1f}" r="8.5"/>'
               + (f'<text class="fm-badge-o-n" x="{bx:.1f}" y="{cy1 + 0.3:.1f}">{glyph}</text>' if glyph else
                  icon("rotate-ccw" if path == "back" else "split", bx - 5.5, cy1 - 9.5, 11, "fm-ic fm-ic-o")))
    out.append(icon(KIND_ICON.get(e["kind"], "pointer"), x0 + 27, cy1 - 11.5, 14))
    x = x0 + 48
    txt = edge_text(e)
    out.append(f'<text class="fm-et" x="{x:.1f}" y="{cy1:.1f}">{esc(txt)}</text>')
    x += tw(txt, F_SMALL) + 8
    if int(e.get("taps") or 0) > 1:
        t = f"×{e['taps']}"
        out.append(f'<text class="fm-x" x="{x:.1f}" y="{cy1:.1f}">{t}</text>')
        x += tw(t, F_SMALL) + 8
    if marks:
        nums = ",".join(map(str, marks))
        out.append(f'<g class="fm-notice"><rect x="{x - 2:.1f}" y="{cy1 - 13:.1f}" width="{20 + tw(nums, F_SMALL):.1f}" height="17" rx="8.5"/>'
                   + icon("eye", x + 2, cy1 - 10.5, 12, "fm-ic") + f'<text x="{x + 17:.1f}" y="{cy1:.1f}">{nums}</text></g>')
    out.append(f'<text class="fm-dest" x="{x0 + 48:.1f}" y="{cy2:.1f}">{esc(line2)}</text>')
    vx = x0 + 48 + tw(line2, F_SMALL) + 10
    word, mark = VIS[e["visibility"]]
    if path == "missing":                                  # nothing on screen to see: the chip says so instead
        word = "not built"
        out.append(f'<g class="fm-vis fm-v-none"><text x="{vx:.1f}" y="{cy2:.1f}">{word}</text></g>')
    else:
        out.append(f'<g class="fm-vis fm-v-{e["visibility"]}">{vis_mark(mark, vx + 4, cy2 - 4)}'
                   f'<text x="{vx + 12:.1f}" y="{cy2:.1f}">{esc(word)}</text></g>')
    if st:
        out.append(status_mark(st[0], x0 + cw - 13, y0 + CHIP_H / 2))
    tip = f'{path}: {e.get("action", "")} — {KIND_WORD.get(e["kind"], e["kind"])}, {word}'
    if e.get("control"):
        tip += f' · control: {e["control"]}'
    if e.get("noticing"):
        tip += f' · must notice: {e["noticing"]}'
    if st:
        tip += f' · {STATUS[st[0]][0]}' + (f': {st[1]}' if st[1] else "")
    return (f'<g class="fm-edge fm-{path} fm-branch{(" st-" + st[0]) if st else ""}" data-edge="{i}" data-step="0">'
            f'<title>{esc(tip)}</title>{"".join(out)}</g>')


def render_spine(flow: dict, uid: str, status: dict | None = None) -> tuple[str, dict]:
    """→ (the <svg>, walk + metrics). The main path runs down one column, numbered; every other exit from a screen
    on it is a chip to its left, saying what the person does and where it leads (↑ back up the path, ↓ ahead on
    it, → off it). Exits from screens off the path are on the full map (render())."""
    w = walk(flow)
    m = metrics(flow, w)
    nodes = {n["id"]: n for n in flow["nodes"]}
    st_n, st_e = (status or {}).get("n", {}), (status or {}).get("e", {})
    spine = w["path_nodes"]                              # one row per visit: a tour can pass a screen twice
    rank: dict[str, int] = {}
    for k, n in enumerate(spine):
        rank.setdefault(n, k)                            # a screen's side exits hang on its first visit
    out_of: dict[str, list[int]] = {}
    for i, e in enumerate(flow["edges"]):
        if i not in w["step"] and e["from"] in rank:
            out_of.setdefault(e["from"], []).append(i)
    order_rank = {"error": 0, "alt": 1, "main": 1, "back": 2}
    for k in out_of:
        out_of[k].sort(key=lambda i: order_rank.get(flow["edges"][i]["path"], 3))
    boxes = {n: node_box(nodes[n]) for n in set(spine)}
    nw = max(b[2] for b in boxes.values())
    chips = {}
    for nid, idx in out_of.items():
        for i in idx:
            e = flow["edges"][i]
            mk = w["marks"].get(f'{e["from"]}>{e["to"]}', [])
            l1, l2 = chip_text(e, nodes, rank, rank[nid])
            chips[i] = (chip_w(e, l2, mk), l2, mk)
    lw = max([c[0] for c in chips.values()] or [0])
    sx = (lw + STUB if chips else 0) + nw / 2          # the spine's x
    y, ys, rows, rows_y, label_y = 0.0, [], [], [], []   # rows_y / label_y: vertical extents, for a narrated page's crops
    for k, nid in enumerate(spine):
        nh = boxes[nid][3]
        mine = out_of.get(nid, []) if rank[nid] == k else []
        ch = len(mine) * (CHIP_H + CHIP_GAP) - CHIP_GAP if mine else 0
        rh = max(nh, ch)
        cy = y + rh / 2
        ys.append(cy)
        rows.append((k, nid, cy, ch, mine))
        rows_y.append((y + 8, y + rh + 8))
        y += rh + (ROW_GAP if k < len(spine) - 1 else 0)
    H = y
    parts_e, parts_n, parts_c = [], [], []
    right = sx + nw / 2
    for k, i in enumerate(w["order"]):
        e = flow["edges"][i]
        y1, y2 = ys[k], ys[k + 1]
        top, bot = y1 + boxes[e["from"]][3] / 2, y2 - boxes[e["to"]][3] / 2
        mk = w["marks"].get(f'{e["from"]}>{e["to"]}', [])
        ew, eh = edge_box(e, True, mk)
        geo = {"eboxes": {i: (ew, eh, mk)}}
        p = {"pts": [(sx, top), (sx, top), (sx, bot - 1), (sx, bot - 1)], "end": None, "lp": (sx + 12 + ew / 2, (top + bot) / 2)}
        label_y.append(((top + bot) / 2 - eh / 2 + 8, (top + bot) / 2 + eh / 2 + 8))
        parts_e.append(draw_edge(e, i, geo, p, k + 1, mk, st_e.get(i)))
        right = max(right, sx + 12 + ew)
    for k, nid, cy, ch, mine in rows:
        n = nodes[nid]
        lab, route, _, nh = boxes[nid]
        mk = w["marks"].get(nid, []) if rank[nid] == k else []
        again = rank[nid] < k
        if again:
            route = ("again · " + route) if route else "again"
            route = route if len(route) <= 26 else route[:25] + "…"
            nh = max(nh, 14 + len(lab) * 17 + 16 + 6)
        g = draw_node(n, sx, cy, (lab, route, nw, nh), True, k, mk, st_n.get(nid) if rank[nid] == k else None)
        if again:
            g = g.replace('class="fm-node ', 'class="fm-node fm-again ', 1)
        parts_n.append(g)
        if mk:
            right = max(right, sx + nw / 2 + 30 + tw(",".join(map(str, mk)), F_SMALL))
        if not mine:
            continue
        bus_x = sx - nw / 2 - STUB / 2
        parts_c.append(f'<path class="fm-bus" d="M{sx - nw / 2:.1f} {cy:.1f} H{bus_x:.1f}"/>')
        y0 = cy - ch / 2
        for i in mine:
            cw, l2, mk2 = chips[i]
            ce = flow["edges"][i]
            cst = st_e.get(i) or (("none", "") if nodes.get(ce["to"], {}).get("kind") == "missing" else None)
            parts_c.append(draw_chip(ce, i, lw - cw, y0, cw, l2, mk2, bus_x, cy, cst))
            y0 += CHIP_H + CHIP_GAP
    W, H = right + 16, H + 16
    defs = markers(uid)
    body = own_markers("".join(parts_c) + "".join(parts_e) + "".join(parts_n), uid)
    svg = (f'<svg class="fm fm-spine" id="fm-{uid}" viewBox="0 0 {W:.0f} {H:.0f}" style="width:{W / BASE:.2f}em" role="img" '
           f'aria-label="{esc(flow["title"])}: the main path, {m["steps"]} steps, with {len(chips)} other exits beside it">'
           f'<defs>{defs}</defs><g transform="translate(8,8)">{body}</g></svg>')
    return svg, {**w, **m, "W": W, "H": H, "branches": len(chips), "rows_y": rows_y, "label_y": label_y}



# ── the state graph: every screen and state one node, every move one arrow, nothing else ──────────────────
# Operator 2026-10-13: "a graph … just nodes, state nodes of the current state on the user flows". The node IS its
# status mark, enlarged — a green dot works, an amber triangle warns, a red ringed x does not work, a dashed ring is
# not built; an end state wears an outer ring and the start is a solid ink dot (the state-diagram convention). A move
# stays ink unless a finding marks it. Graphviz lays it out; the main path runs straight down the left.
SG_R, SG_WRAP, SG_LH, SG_FIT = 11.0, 18, 15.0, 1040.0


def sg_glyph(level: str, kind: str, x: float, y: float, ring: bool = True) -> str:
    r = SG_R
    if kind == "start":
        return f'<circle class="sg-start" cx="{x:.1f}" cy="{y:.1f}" r="{r - 2:.1f}"/>'
    ring_ = f'<circle class="sg-ring" cx="{x:.1f}" cy="{y:.1f}" r="{r + 4:.1f}"/>' if ring and kind.startswith("end-") else ""
    if level == "warn":
        body = (f'<path class="sg-g" d="M{x:.1f} {y - r - 1:.1f} L{x + r + 1.5:.1f} {y + r - 2:.1f} '
                f'L{x - r - 1.5:.1f} {y + r - 2:.1f}Z"/><path class="sg-bang" d="M{x:.1f} {y - 4:.1f} V{y + 2:.1f} M{x:.1f} {y + 5.5:.1f} V{y + 5.6:.1f}"/>')
    elif level == "bad":
        body = (f'<circle class="sg-g" cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}"/><path class="sg-x" d="M{x - 4.2:.1f} {y - 4.2:.1f} '
                f'L{x + 4.2:.1f} {y + 4.2:.1f} M{x + 4.2:.1f} {y - 4.2:.1f} L{x - 4.2:.1f} {y + 4.2:.1f}"/>')
    elif level == "none":
        body = f'<circle class="sg-g" cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}"/>'
    else:
        body = (f'<circle class="sg-g" cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}"/><path class="sg-tick" d="M{x - 4.5:.1f} {y + .2:.1f} '
                f'L{x - 1.2:.1f} {y + 3.6:.1f} L{x + 4.8:.1f} {y - 3.4:.1f}"/>')
    return ring_ + body


def edge_key(ref: str) -> str:
    """An option names a move as e<index> (the flow's edge order) or by the id it added; the SVG carries the bare index."""
    return ref[1:] if ref[:1] == "e" and ref[1:].isdigit() else ref


def union_plan(flow: dict, shown: list[int], options: list[tuple[str, list[dict]]]) -> dict:
    """Every node and move that any choice of the options can produce, so one layout holds today and every proposal.
    A merged node may end up as itself or what it merged into, a rewired move as any target it was given: each move gets
    one drawn variant per (from, to) it can take. A loop a merge makes (a move between the two merged screens) is dropped.
    → {"nodes": {id: node}, "today": {ids}, "labels": {id: [(option id, label)]}, "variants": [(key, from, to, path, today)]}"""
    nodes = {n["id"]: dict(n) for n in flow["nodes"]}
    today = set(nodes)
    labels = {nid: [("", n["label"])] for nid, n in nodes.items()}
    alias: dict[str, set] = {}
    ends: dict[str, list] = {str(i): [{flow["edges"][i]["from"]}, {flow["edges"][i]["to"]}, flow["edges"][i]["path"]] for i in shown}

    def need(nid: str, oid: str) -> None:
        if nid not in nodes:
            raise ValueError(f'{flow["id"]}: option {oid} names node {nid!r}, which is not on the graph')

    for oid, ops in options:
        for op in ops:
            o = op["op"]
            if o == "add-node":
                nodes[op["id"]] = {"id": op["id"], "kind": op.get("kind", "screen"), "label": op["label"]}
                labels.setdefault(op["id"], []).append((oid, op["label"]))
            elif o in ("merge", "remove", "rename", "build"):
                need(op["node"], oid)
                if o == "merge":
                    need(op["into"], oid)
                    alias.setdefault(op["node"], set()).add(op["into"])
                elif op.get("label"):
                    labels[op["node"]].append((oid, op["label"]))
            elif o in ("remove-edge", "edit-edge"):
                k = edge_key(op["edge"])
                if k not in ends:
                    if not k.isdigit() or int(k) >= len(flow["edges"]):
                        raise ValueError(f'{flow["id"]}: option {oid} names move {op["edge"]!r}, which is not on the graph')
                    e = flow["edges"][int(k)]
                    ends[k] = [{e["from"]}, {e["to"]}, e["path"]]
                for f in ("from", "to"):
                    if op.get(f):
                        need(op[f], oid)
                        ends[k][0 if f == "from" else 1].add(op[f])
            elif o == "add-edge":
                need(op["from"], oid), need(op["to"], oid)
                ends[op["id"]] = [{op["from"]}, {op["to"]}, op.get("path", "alt")]
            else:
                raise ValueError(f'{flow["id"]}: option {oid} has an unknown op {o!r}')

    def res(nid: str, seen: tuple = ()) -> set:
        out = {nid}
        for t in alias.get(nid, ()):
            if t not in seen:
                out |= res(t, seen + (nid,))
        return out

    variants = []
    for k, (fs, ts, path) in ends.items():
        base = flow["edges"][int(k)] if k.isdigit() else None
        seen = set()
        for f in sorted(fs):
            for t in sorted(ts):
                pairs = [(r, r) for r in sorted(res(f))] if f == t else [(a, b) for a in sorted(res(f)) for b in sorted(res(t))]
                for a, b in pairs:
                    if (a == b and f != t) or (a, b) in seen:
                        continue
                    seen.add((a, b))
                    variants.append((k, a, b, path, base is not None and (a, b) == (base["from"], base["to"])))
    return {"nodes": nodes, "today": today, "labels": labels, "variants": variants}


def render_states(flow: dict, uid: str, status: dict | None = None, options: list | None = None) -> tuple[str, dict]:
    """→ (the <svg>, counts). status = the builder's {"n": {id: (level, why)}, "e": {i: (level, why)}}.
    options = [(option id, ops)]: the graph is drawn LIVE — every node and move the options can produce is laid out
    with today's, the rest hidden (cmp-off) until the page's compare engine picks them; every status glyph is drawn
    and the node's st-* class chooses one."""
    live = options is not None
    w = walk(flow)
    st_n, st_e = (status or {}).get("n", {}), (status or {}).get("e", {})
    pos: dict[str, int] = {}
    for k, nid in enumerate(w["path_nodes"]):
        pos.setdefault(nid, k)
    rank = dict(pos)
    d = 2 * SG_R + 12
    # the way back from each screen is left out: every screen has one, and drawn they cross the graph (the map shows them)
    shown = [i for i, e in enumerate(flow["edges"]) if e["path"] != "back"]
    linked = {x for i in shown for x in (flow["edges"][i]["from"], flow["edges"][i]["to"])}
    for i, e in enumerate(flow["edges"]):      # …unless it is the only way to a screen: then it stays, or the screen floats
        if e["path"] == "back" and (e["to"] not in linked or e["from"] not in linked):
            shown.append(i)
            linked |= {e["from"], e["to"]}
    shown.sort()
    U = union_plan(flow, shown, options or [])
    nodes, today_n = U["nodes"], U["today"]
    V = U["variants"]

    def lay(wrap: int, nodesep: float) -> tuple[dict, dict, float, float]:
        geo_n, lines = {}, ['digraph G {', f' graph [rankdir=TB, nodesep={nodesep}, ranksep=0.30, splines=spline, pad=0.1];',
                            ' node [shape=plain, label=""];']
        for nid, n in nodes.items():
            labs = [(v, textwrap.wrap(t, wrap)[:4]) for v, t in U["labels"][nid]]
            lw = max(tw(t, F_LABEL) for _, lab in labs for t in lab) + 8
            lh = max(d, max(len(lab) for _, lab in labs) * SG_LH + 4)
            geo_n[nid] = (labs, lw, lh)
            grp = ', group="main"' if nid in pos else ""
            lines.append(f' "{nid}" [label=<<TABLE BORDER="0" CELLBORDER="0" CELLSPACING="0" CELLPADDING="0"><TR>'
                         f'<TD PORT="c" FIXEDSIZE="TRUE" WIDTH="{d:.0f}" HEIGHT="{d:.0f}"> </TD>'
                         f'<TD FIXEDSIZE="TRUE" WIDTH="{lw:.0f}" HEIGHT="{lh:.0f}"> </TD></TR></TABLE>>{grp}];')
        for k, a, b, path, today in V:
            if today:
                i = int(k)
                back = i in w["loops"] or (a in rank and b in rank and rank[b] < rank[a])
                attrs = ["weight=10" if i in w["step"] else "weight=1"] + (["constraint=false"] if back else [])
            else:      # a proposed move ranks only a screen that is new; between today's screens it bends around them
                attrs = ["weight=2"] if (a not in today_n or b not in today_n) else ["constraint=false"]
            lines.append(f' "{a}":c -> "{b}":c [{", ".join(attrs)}];')
        lines.append("}")
        # a screen with many side exits fans them across one rank and runs off the column: unflatten staggers them
        src = subprocess.run(["unflatten", "-f", "-l", "3"], input="\n".join(lines), capture_output=True, text=True, check=True).stdout
        g = json.loads(subprocess.run(["dot", "-Tjson"], input=src, capture_output=True, text=True, check=True).stdout)
        W, H = (float(v) for v in g["bb"].split(",")[2:])
        return g, geo_n, W, H

    # the column holds ~1060px at the roster's base: a wider graph re-lays with shorter label lines before it scrolls
    tries = [lay(wr, ns) for wr, ns in ((SG_WRAP, .32), (14, .26), (11, .2))[:1]]
    while tries[-1][2] > SG_FIT and len(tries) < 3:
        wr, ns = ((SG_WRAP, .32), (14, .26), (11, .2))[len(tries)]
        tries.append(lay(wr, ns))
    g, geo_n, W, H = min(tries, key=lambda t: (t[2] > SG_FIT, t[2] * (t[3] ** .5)))
    names = {o["_gvid"]: o["name"] for o in g.get("objects", [])}
    ctr = {}
    for o in g.get("objects", []):
        x, y = (float(v) for v in o["pos"].split(","))
        _, lw, lh = geo_n[o["name"]]
        ctr[o["name"]] = (x - (d + lw) / 2 + d / 2, H - y)
    by_pair: dict[tuple, list[int]] = {}
    for j, (k, a, b, path, today) in enumerate(V):
        by_pair.setdefault((a, b), []).append(j)
    used: dict[tuple, int] = {}
    parts_e, parts_n, count = [], [], {"ok": 0, "warn": 0, "bad": 0, "none": 0}
    for ed in g.get("edges", []):
        key = (names[ed["tail"]], names[ed["head"]])
        q = used.get(key, 0)
        used[key] = q + 1
        k, a, b, path, today = V[by_pair[key][min(q, len(by_pair[key]) - 1)]]
        base = flow["edges"][int(k)] if k.isdigit() else None
        pts = [tuple(float(v) for v in t.split(",")) for t in ed["pos"].split() if not t.startswith(("e,", "s,"))]
        pts = [(x, H - y) for x, y in pts]
        if len(pts) < 4:
            continue
        # land the arrow on the target's glyph, not the table cell around it
        (hx, hy) = ctr[b]
        rr = SG_R + (6 if nodes[b]["kind"].startswith("end-") else 2)
        L = max(((hx - pts[-1][0]) ** 2 + (hy - pts[-1][1]) ** 2) ** .5, .01)
        ux, uy = (hx - pts[-1][0]) / L, (hy - pts[-1][1]) / L
        pts[-1] = (hx - ux * rr, hy - uy * rr)
        i = int(k) if today else None
        stv = (("none", "") if path == "missing" or nodes[b]["kind"] == "missing" else st_e.get(i)) if today else None
        dd = f"M{pts[0][0]:.1f} {pts[0][1]:.1f}" + "".join(
            f" C{pts[j][0]:.1f} {pts[j][1]:.1f} {pts[j + 1][0]:.1f} {pts[j + 1][1]:.1f} {pts[j + 2][0]:.1f} {pts[j + 2][1]:.1f}"
            for j in range(1, len(pts) - 2, 3))
        step = w["step"].get(i) if today else None
        cls = (f"sg-edge sg-{path}" + (" sg-main" if step else "") + (f" st-{stv[0]}" if stv else "")
               + ("" if today else " cmp-off"))
        # the status mark: beside a straight move down the main column, at the curve's middle elsewhere
        j = max(0, min(len(pts) - 4, (len(pts) - 1) // 2 // 3 * 3))
        p0, p1, p2, p3 = pts[j], pts[j + 1], pts[j + 2], pts[j + 3]
        mid = tuple(.125 * p0[c] + .375 * p1[c] + .375 * p2[c] + .125 * p3[c] for c in (0, 1))
        if a in pos and b in pos and abs(ctr[a][0] - ctr[b][0]) < 4 and ctr[b][1] > ctr[a][1]:
            mid = (ctr[a][0] - SG_R - 9, (ctr[a][1] + ctr[b][1]) / 2)
        levels = ("warn", "bad") if live else ((stv[0],) if stv and stv[0] in ("warn", "bad") else ())
        mark = "".join(f'<g class="sg-mk sg-mk-{lv}">{status_mark(lv, mid[0], mid[1])}</g>' for lv in levels)
        act = (base or {}).get("action", "") if base else next((op.get("action", "") for _, ops in options or [] for op in ops
                                                                  if op.get("op") == "add-edge" and op.get("id") == k), "")
        tip = (f'{("Step " + str(step) + ": ") if step else (path + ": ")}{nodes[a]["label"]} → {nodes[b]["label"]}'
               f' — {act}' + (f' · {STATUS[stv[0]][0]}' + (f': {stv[1]}' if stv[1] else "") if stv else ""))
        parts_e.append(f'<g class="{cls}" data-edge="{esc(k)}" data-step="{step or 0}"'
                       + (f' data-from="{esc(a)}" data-to="{esc(b)}"' if live else "") + f'><title>{esc(tip)}</title>'
                       f'<path class="sg-line" d="{dd}" marker-end="url(#sg-arrow-{path}-{uid})"/>{mark}</g>')
    for nid, n in nodes.items():
        cx, cy = ctr[nid]
        labs, lw, lh = geo_n[nid]
        on = nid in today_n
        level = ("none" if n["kind"] == "missing" else (st_n.get(nid) or ("ok", ""))[0]) if on else "ok"
        why = (st_n.get(nid) or ("", ""))[1] if on else ""
        if on:
            count[level] += 1
        tx = cx + d / 2 + 2
        txt = ""
        for q, (v, lab) in enumerate(labs):
            ty = cy - (len(lab) - 1) * SG_LH / 2 + 4.5
            t = "".join(f'<text class="sg-l" x="{tx:.1f}" y="{ty + r * SG_LH:.1f}">{esc(s)}</text>' for r, s in enumerate(lab))
            txt += f'<g class="sg-lv{" cmp-off" if q else ""}" data-lv="{esc(v)}">{t}</g>' if live else t
        p = pos.get(nid, -1)
        num = (f'<text class="sg-num" x="{cx - SG_R - 6:.1f}" y="{cy + 4.5:.1f}">{p if p > 0 else ""}</text>'
               if live or p > 0 else "")
        cls = f"sg-node sg-{n['kind']} st-{level}" + (" sg-on" if nid in pos else "") + ("" if on else " cmp-off cmp-new")
        title = (f'<title>{esc(n["label"])}{" — " + esc(n.get("route")) if n.get("route") else ""} · {STATUS[level][0]}'
                 f'{": " + esc(why) if why else ""}</title>')
        if live:
            ring = f'<circle class="sg-ring" cx="{cx:.1f}" cy="{cy:.1f}" r="{SG_R + 4:.1f}"/>' if n["kind"].startswith("end-") else ""
            halo = f'<circle class="sg-halo" cx="{cx:.1f}" cy="{cy:.1f}" r="{SG_R + (9 if ring else 5):.1f}"/>'
            glyph = halo + ring + "".join(f'<g class="sg-gv sg-gv-{lv}">{sg_glyph(lv, n["kind"], cx, cy, ring=False)}</g>'
                                          for lv in ("ok", "warn", "bad", "none"))
        else:
            glyph = sg_glyph(level, n["kind"], cx, cy)
        parts_n.append(f'<g class="{cls}" data-node="{esc(nid)}" data-pos="{p}">{title}{glyph}{num}{txt}</g>')
    defs = "".join(f'<marker id="sg-arrow-{k}-{uid}" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="{11 if k == "main" else 9}" markerHeight="{11 if k == "main" else 9}" '
                   f'orient="auto-start-reverse"><path class="sg-arrow sg-arrow-{k}" d="M0 0 L10 5 L0 10z"/></marker>' for k in PATHS)
    W, H = W + 16 + 22, H + 16
    svg = (f'<svg class="fm sg{" sg-live" if live else ""}" id="sg-{uid}" viewBox="0 0 {W:.0f} {H:.0f}" style="width:{W / BASE:.2f}em" role="img" '
           f'aria-label="{esc(flow["title"])}: every state as one node, {len(flow["nodes"])} states and {len(shown)} moves">'
           f'<defs>{defs}</defs><g transform="translate(30,8)">{"".join(parts_e)}{"".join(parts_n)}</g></svg>')
    return svg, {"count": count, "states": len(flow["nodes"]), "moves": len(shown),
                 "back": len(flow["edges"]) - len(shown), "W": W, "H": H, "shown": shown}


CSS = """
.fm-wrap { overflow-x: auto; overflow-y: hidden; padding: 4px 0 8px; }
.fm .fm-again .fm-shape { stroke-dasharray: 3 3; }
.fm .fm-bus { fill: none; stroke: var(--muted); stroke-width: 1.4; opacity: .7; }
.fm .fm-branch .fm-line { stroke-width: 1.4; }
.fm .fm-dest { fill: var(--muted); }
svg.fm { display: block; height: auto; max-width: none; font-family: var(--af-stack); overflow: visible; }
.fm text { fill: var(--ink); font-size: 12.5px; letter-spacing: 0; }
.fm .fm-nl { font-size: 13px; font-weight: 600; }
.fm .fm-route { fill: var(--muted); font-size: 12.5px; }
.fm .fm-ic { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; color: var(--muted); }
.fm .fm-shape { fill: var(--card); stroke: var(--rule); stroke-width: 1.4; }
.fm .fm-handle { stroke: var(--muted); stroke-width: 2.4; stroke-linecap: round; }
.fm .fm-system .fm-shape { stroke-dasharray: 5 4; fill: var(--raised); }
.fm .fm-decision .fm-shape { fill: var(--raised); }
.fm .fm-start .fm-shape { fill: var(--accent-soft); stroke: var(--accent); }
.fm .fm-end-ok .fm-shape { stroke: var(--good); stroke-width: 2; }
.fm .fm-end-ok .fm-ic { color: var(--good); }
/* an error path and a failed end are KINDS of move, drawn in ink: colour is kept for status alone */
.fm .fm-end-fail .fm-shape { stroke: var(--ink-soft); stroke-width: 2; stroke-dasharray: 5 3; }
.fm .fm-end-fail .fm-ic { color: var(--ink-soft); }
.fm .fm-end-quit .fm-shape { stroke: var(--muted); stroke-dasharray: 2 3; }
.fm .fm-node.fm-main .fm-shape { stroke: color-mix(in srgb, var(--accent) 55%, var(--rule)); }
.fm .fm-node.fm-end-ok .fm-shape { stroke: var(--good); }
.fm .fm-line { fill: none; stroke: var(--muted); stroke-width: 1.4; opacity: .7; }
.fm .fm-main .fm-line { stroke: var(--accent); stroke-width: 2.4; opacity: 1; }
.fm .fm-error .fm-line { stroke: var(--ink-soft); stroke-dasharray: 6 4; opacity: .85; }
.fm .fm-back .fm-line { stroke-dasharray: 2 4; }
.fm .fm-arrow { fill: var(--muted); } .fm .fm-arrow-main { fill: var(--accent); } .fm .fm-arrow-error { fill: var(--ink-soft); }
.fm .fm-lbg { fill: var(--card); stroke: var(--rule-soft); opacity: .96; }
.fm .fm-main .fm-lbg { stroke: color-mix(in srgb, var(--accent) 30%, var(--rule)); }
.fm .fm-badge { fill: var(--accent); }
.fm .fm-badge-n { fill: #fff; font-weight: 700; text-anchor: middle; font-size: 12.5px; }
.fm .fm-badge-o { fill: var(--card); stroke: var(--muted); stroke-width: 1.3; }
.fm .fm-error .fm-badge-o { stroke: var(--ink-soft); }
.fm .fm-badge-o-n { fill: var(--ink); font-weight: 700; text-anchor: middle; font-size: 12.5px; }
.fm .fm-ic-o { color: var(--muted); }
.fm .fm-et { fill: var(--ink); }
.fm .fm-alt .fm-et, .fm .fm-back .fm-et { fill: var(--ink-soft); }
.fm .fm-x { fill: var(--accent); font-weight: 700; }
.fm .fm-vis text { fill: var(--ink-soft); }
/* visibility marks: shape + word in ink. Colour on the diagram means ONE thing — how well it works (status, below) */
.fm .fm-vm { fill: var(--ink-soft); stroke: var(--ink-soft); }
.fm .fm-v-labeled .fm-vm { fill: var(--muted); stroke: var(--muted); }
.fm .fm-v-buried .fm-vm { fill: none; }
.fm .fm-v-hidden .fm-vm { fill: none; }
.fm .fm-v-icon-only text, .fm .fm-v-buried text, .fm .fm-v-hidden text { fill: var(--ink); font-weight: 700; }
.fm .fm-notice rect { fill: var(--raised); stroke: var(--ink-soft); }
.fm .fm-notice .fm-ic { color: var(--ink); }
.fm .fm-notice text { fill: var(--ink); font-weight: 700; }
/* status: works · warning · not working · not built — a shape and a word (legend), the box and label tinted to match */
.fm .fm-st circle, .fm .fm-st path { stroke: none; }
.fm .fm-st-ok circle { fill: var(--good); }
.fm .fm-st-warn path { fill: var(--warning); }
.fm .fm-st-bad circle { fill: var(--critical); } .fm .fm-st-bad .fm-sx { stroke: #fff; stroke-width: 1.8; stroke-linecap: round; }
.fm .fm-st-none circle { fill: none; stroke: var(--muted); }
.fm .fm-node.st-ok .fm-shape { stroke: color-mix(in srgb, var(--good) 70%, var(--rule)); }
.fm .fm-node.st-warn .fm-shape { stroke: var(--warning); stroke-width: 2; fill: color-mix(in srgb, var(--warning) 9%, var(--card)); }
.fm .fm-node.st-bad .fm-shape { stroke: var(--critical); stroke-width: 2.2; fill: color-mix(in srgb, var(--critical) 8%, var(--card)); }
.fm .st-ok > .fm-lbg { stroke: color-mix(in srgb, var(--good) 55%, var(--rule)); }
.fm .st-warn > .fm-lbg { stroke: var(--warning); stroke-width: 1.6; fill: color-mix(in srgb, var(--warning) 10%, var(--card)); }
.fm .st-bad > .fm-lbg { stroke: var(--critical); stroke-width: 1.8; fill: color-mix(in srgb, var(--critical) 9%, var(--card)); }
.fm .st-none > .fm-lbg { stroke: var(--muted); stroke-dasharray: 4 3; fill: var(--raised); }
.fm .fm-missing .fm-shape { stroke: var(--muted); stroke-dasharray: 4 3; fill: var(--raised); }
.fm .fm-missing .fm-nl, .fm .st-none .fm-et, .fm .st-none .fm-dest { fill: var(--muted); font-style: italic; }
.fm .fm-missing-line, .fm .fm-missing .fm-line { stroke: var(--muted); stroke-dasharray: 3 4; }
.fm .fm-missing .fm-badge-o { stroke: var(--muted); stroke-dasharray: 2 2; }
.fm .fm-missing .fm-badge-o-n { fill: var(--muted); }
.fm .fm-arrow-missing { fill: var(--muted); }
.fm .fm-node.fm-end-fail.st-ok .fm-shape { stroke: var(--ink-soft); }
/* the state graph */
.fm.sg .sg-l { font-size: 13px; fill: var(--ink-soft); }
.fm.sg .sg-on .sg-l { fill: var(--ink); font-weight: 600; }
.fm.sg .sg-line { fill: none; stroke: var(--ink-soft); stroke-width: 1.3; opacity: .75; }
.fm.sg .sg-main .sg-line { stroke: var(--ink); stroke-width: 2.6; opacity: 1; }
.fm.sg .sg-back .sg-line { stroke-dasharray: 1.5 3.5; stroke-linecap: round; }
.fm.sg .sg-error .sg-line { stroke-dasharray: 6 4; }
.fm.sg .sg-missing .sg-line, .fm.sg .st-none .sg-line { stroke: var(--muted); stroke-dasharray: 3 4; opacity: 1; }
.fm.sg .st-warn .sg-line { stroke: var(--warning); opacity: 1; stroke-width: 2.2; }
.fm.sg .st-bad .sg-line { stroke: var(--critical); opacity: 1; stroke-width: 2.4; }
.fm.sg .sg-main.st-warn .sg-line, .fm.sg .sg-main.st-bad .sg-line { stroke-width: 3; }
.fm.sg .sg-arrow { fill: var(--ink-soft); } .fm.sg .sg-arrow-main { fill: var(--ink); } .fm.sg .sg-arrow-missing { fill: var(--muted); }
.fm.sg .sg-start { fill: var(--ink); }
.fm.sg .sg-ring { fill: none; stroke: var(--ink-soft); stroke-width: 1.4; }
.fm.sg .st-ok .sg-g { fill: var(--good); }
.fm.sg .st-warn .sg-g { fill: var(--warning); stroke: color-mix(in srgb, var(--warning) 70%, var(--ink)); stroke-width: 1; stroke-linejoin: round; }
.fm.sg .st-bad .sg-g { fill: var(--critical); }
.fm.sg .st-none .sg-g { fill: var(--raised); stroke: var(--muted); stroke-width: 1.8; stroke-dasharray: 3 2.6; }
.fm.sg .st-none .sg-l { fill: var(--muted); font-style: italic; }
.fm.sg .sg-tick, .fm.sg .sg-x { fill: none; stroke: #fff; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.fm.sg .sg-bang { fill: none; stroke: #1b1300; stroke-width: 2.2; stroke-linecap: round; }
.fm.sg .sg-node.fm-hl .sg-g, .fm.sg .sg-edge.fm-hl .sg-line { filter: drop-shadow(0 0 4px var(--accent)); }
.fm.sg .sg-num { font-size: 12.5px; font-weight: 700; fill: var(--ink); text-anchor: end; font-variant-numeric: tabular-nums; }
/* the compare engine (live graphs): every glyph and mark is drawn, the node's st-* class shows one; a proposal's parts wait hidden */
.fm.sg .cmp-off { display: none; }
.fm.sg .sg-node:not(.st-ok) > .sg-gv-ok, .fm.sg .sg-node:not(.st-warn) > .sg-gv-warn,
.fm.sg .sg-node:not(.st-bad) > .sg-gv-bad, .fm.sg .sg-node:not(.st-none) > .sg-gv-none { display: none; }
.fm.sg .sg-edge:not(.st-warn) > .sg-mk-warn, .fm.sg .sg-edge:not(.st-bad) > .sg-mk-bad { display: none; }
.fm.sg .sg-halo { display: none; fill: none; stroke: var(--accent); stroke-width: 2; stroke-dasharray: 4 3; }
.fm.sg .cmp-new > .sg-halo { display: inline; }
.fm.sg .cmp-new .sg-l, .fm.sg .cmp-ren .sg-l { fill: var(--accent); }
.fm.sg .sg-edge.cmp-new:not(.st-warn):not(.st-bad) .sg-line { stroke: var(--accent); opacity: 1; }
.fm.sg .sg-edge.cmp-new:not(.st-warn):not(.st-bad).sg-main .sg-line { stroke-width: 2.8; }
.fm.sg .cmp-gone { opacity: .38; }
.fm.sg .cmp-gone .sg-line { stroke-dasharray: 2 4; stroke: var(--muted); }
.fm.sg .cmp-gone .sg-g { fill: var(--raised); stroke: var(--muted); stroke-dasharray: 2 2.5; }
.fm.sg .cmp-gone .sg-tick, .fm.sg .cmp-gone .sg-x, .fm.sg .cmp-gone .sg-bang, .fm.sg .cmp-gone .sg-mk { display: none; }
.fm.sg .cmp-gone .sg-l { text-decoration: line-through; fill: var(--muted); }
.fm.sg.cmp-hl-on .sg-node:not(.cmp-hl), .fm.sg.cmp-hl-on .sg-edge:not(.cmp-hl) { opacity: .16; }
.fm.sg.cmp-hl-on .cmp-hl .sg-g, .fm.sg.cmp-hl-on .cmp-hl .sg-line { filter: drop-shadow(0 0 3px var(--accent)); }
/* the walker: replay dims the main path, then lights it step by step (final frame = all lit) */
.fm .fm-main { transition: opacity .35s ease; }
.fm.fm-walking .fm-main:not(.fm-lit) { opacity: .2; }
.fm.fm-walking .fm-lit.fm-now .fm-lbg { stroke: var(--accent); stroke-width: 2; }
.fm.fm-walking .fm-node.fm-lit.fm-now .fm-shape { stroke: var(--accent); stroke-width: 2.6; }
@media (prefers-reduced-motion: reduce) { .fm .fm-main { transition: none; } }
"""


def preview(flow: dict, out: Path) -> None:
    svg, info = render(flow, "p")
    page = (f'<!doctype html><meta charset="utf-8"><title>{esc(flow["title"])}</title>'
            f'<style>:root{{--af-stack:ui-monospace,monospace;--ground:#f6f7f9;--card:#fff;--raised:#fbfcfd;--ink:#141a24;'
            f'--ink-soft:#3d4756;--muted:#677081;--rule:#e7e9ee;--rule-soft:#eef0f4;--accent:#4f46e5;--accent-soft:#eef0fe;'
            f'--good:#0ca30c;--warning:#fab219;--serious:#ec835a;--critical:#d03b3b}}'
            f'body{{background:var(--ground);font:16.5px/1.5 var(--af-stack);color:var(--ink);padding:24px}}{CSS}</style>'
            f'<h1 style="font-size:1.4em">{esc(flow["title"])}</h1>'
            f'<pre>{esc(json.dumps({k: info[k] for k in ("steps","actions","taps","fields","waits","wait_s","decisions","screens","unlabeled","noticing","reached_end")}))}</pre>'
            f'<div class="fm-wrap">{svg}</div>')
    out.write_text(page)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src = Path(sys.argv[1])
    dst = Path(sys.argv[sys.argv.index("-o") + 1]) if "-o" in sys.argv else src.with_suffix(".html")
    data = json.loads(src.read_text())
    preview(data["flows"][0] if "flows" in data else data, dst)
    print("OK", dst)
