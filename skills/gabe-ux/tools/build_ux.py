#!/usr/bin/env python3
"""gabe-ux page builder: one plain gabe-artifact page per flow, an overview, the yardstick, and a hub that frames them
the way a command-center sidebar will.

    python3 build_ux.py <work-dir>              # every page whose data exists
    python3 build_ux.py <work-dir> F04 F07      # just these flows (+ the hub)
    python3 build_ux.py <work-dir> --eval-args  # writes eval-args.json: ux.brief.json plus each flow's counted cost,
                                                # the evaluate workflow's args; builds no page

<work-dir> holds ux.config.json (templates/ux.config.example.json) and data/, written by the skill's two workflows
through extract.py; the pages are written next to them. Read-only against the app.
    data/flows/<id>.json      the verified step graph of each flow as it stands (flowmap.py draws it)
    data/eval/<id>.json       findings against the yardstick, the benchmark, a leaner flow, and optional proposal ops
    data/rubric.json          the yardstick: criteria, KLM operators, severity scale (sources re-fetched)
    data/bench-*.json         how other apps do each task (sources re-fetched)
    data/synthesis.json       the cross-flow patterns and priorities

Pages are plain (H7: no voice unless asked) and carry the house chrome from the gabe-artifact kit. Every image is
embedded, so each page is one standalone file. Evidence images come from the project's captures: stills under
config "stills", and tiles cropped from 3x2 clip contact sheets under config "frame_sheets".
"""
from __future__ import annotations

import base64
import html
import importlib.util
import io
import json
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

TOOLS = Path(__file__).resolve().parent
SKILL = TOOLS.parents[1] / "gabe-artifact"     # the sibling suite skill: chrome kit, icons, narration engine, gates
SHEET_TILE = (520, 628, 6)       # a clip's frame sheet: 3x2 tiles of 520x628 with a 6px gutter (config "frame_tile")


def _load(name: str, path: Path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


flowmap = _load("flowmap", TOOLS / "flowmap.py")
NB = _load("narrate_build", SKILL / "tools/narrate-build.py")
HUB = _load("hub_kit", TOOLS / "hub_kit.py")
ICONS = {**NB.ICONS, **flowmap.EXTRA}

# Set by configure() from <work-dir>/ux.config.json; every path in it is relative to the work dir (or absolute).
UX = DATA = NARR = STILLS = SHEETS = LOGO = None
PRODUCT, SCOPE, AUDIENCE, SOURCE_NOTE, FOOT = "the app", "app", "its users", "", ""
MAPPED_FROM, SCOPE_NOTE, CAPTURES = "the code and the captures", "", "the captures"   # trusted HTML from the operator's config
GUIDE_LINK: dict | None = None   # {"href": "../guide/{}.html", "label": ...}: a flow's "how it works" page; omitted when unset
GROUPS: list = []        # the hub sidebar: [{"label", "tone": g-now|g-board|g-ent|g-docs|g-code, "items": [ids]}]
FLOW_ICON: dict = {}     # flow id -> Lucide icon name (gabe-artifact ICONS + flowmap.EXTRA)


def configure(work: Path) -> None:
    global UX, DATA, NARR, STILLS, SHEETS, LOGO, SHEET_TILE, PRODUCT, SCOPE, AUDIENCE, SOURCE_NOTE, FOOT, GROUPS, FLOW_ICON
    global MAPPED_FROM, SCOPE_NOTE, CAPTURES, GUIDE_LINK
    cfg = json.loads((work / "ux.config.json").read_text())
    path = lambda k: (work / cfg[k]).resolve() if cfg.get(k) else None
    UX, DATA, NARR = work, work / "data", work / "narrated"
    STILLS, SHEETS, LOGO = path("stills"), path("frame_sheets"), path("logo")
    SHEET_TILE = tuple(cfg.get("frame_tile") or SHEET_TILE)
    PRODUCT = cfg["product"]
    SCOPE, AUDIENCE = cfg.get("scope", SCOPE), cfg.get("audience", AUDIENCE)
    SOURCE_NOTE, FOOT = cfg.get("source_note", ""), cfg.get("foot", cfg.get("scope", ""))
    GROUPS, FLOW_ICON = cfg["groups"], cfg.get("flow_icons", {})
    MAPPED_FROM, SCOPE_NOTE = cfg.get("mapped_from", MAPPED_FROM), cfg.get("scope_note", "")
    CAPTURES, GUIDE_LINK = cfg.get("captures", CAPTURES), cfg.get("guide_link")


SEV = {0: ("not a problem", "sev0"), 1: ("cosmetic", "sev1"), 2: ("minor", "sev2"), 3: ("major", "sev3"), 4: ("catastrophe", "sev4")}
RISK = {"low": "sev1", "medium": "sev2", "high": "sev3"}

esc = flowmap.esc


def ic(name: str, size: int | None = None) -> str:
    inner = ICONS.get(name) or ICONS["file-text"]
    dim = f' width="{size}" height="{size}"' if size else ""
    return (f'<svg viewBox="0 0 24 24"{dim} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" '
            f'stroke-linejoin="round" aria-hidden="true">{inner}</svg>')


def links(urls, word: str | None = "source") -> str:
    """Source links; word=None shows each URL's host and path."""
    urls = [urls] if isinstance(urls, str) else (urls or [])
    return " ".join(f'<a href="{esc(u)}" target="_blank" rel="noopener">{esc(word or re.sub(r"^https?://(www[.])?", "", u)[:60])}</a>' for u in urls)


def jread(p: Path):
    return json.loads(p.read_text()) if p.exists() else None


def slugify(t: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")[:40]


def guide_link(guide: str) -> str:
    """The flow's "how it works" page, when the config names where those live."""
    if not (guide and GUIDE_LINK):
        return ""
    href = GUIDE_LINK["href"].replace("{}", guide)
    return f'<a href="{esc(href)}">{ic("book-open", 14)}{esc(GUIDE_LINK.get("label", "how it works"))}</a>'


def page_file(fid: str, flow: dict | None) -> str:
    if fid in ("overview", "yardstick"):
        return f"{fid}.html"
    return f"{fid}-{slugify(flow['title'])}.html" if flow else f"{fid}.html"


# ── evidence images ─────────────────────────────────────────────────────────────────────────────────────
def image_uri(img: dict | None) -> tuple[str, int, int] | None:
    """A finding's image → (data URI, width, height). shot = a capture still (config "stills"); frame = tile k of a clip's frame sheet."""
    if not img or img.get("source") in (None, "", "none"):
        return None
    path = str(img.get("path") or "")
    try:
        from PIL import Image
    except ImportError:
        return None
    if img["source"] == "frame":
        m = re.search(r"([\w-]+)/([\w.-]+?)\.(?:jpg|mp4)$", path)
        if not m:
            return None
        sheet = SHEETS / m.group(1) / f"{m.group(2)}.jpg" if SHEETS else None
        if not sheet or not sheet.exists():
            return None
        k = max(1, min(6, int(img.get("frame") or 1))) - 1
        tw_, th, gap = SHEET_TILE
        x, y = (k % 3) * (tw_ + gap), (k // 3) * (th + gap)
        im = Image.open(sheet).convert("RGB").crop((x, y, x + tw_, y + th))
    else:
        parts = Path(path).parts
        p = next((STILLS / Path(*parts[i:]) for i in range(len(parts)) if STILLS and (STILLS / Path(*parts[i:])).is_file()), None)
        if p is None:
            return None
        im = Image.open(p).convert("RGB")
        if im.width > 1100:
            im = im.resize((1100, round(im.height * 1100 / im.width)))
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=80, optimize=True)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode(), im.width, im.height


def figure(img: dict | None, cls: str = "ev") -> str:
    got = image_uri(img)
    if not got:
        return ""
    uri, w, h = got
    cap = esc(img.get("caption") or "")
    return (f'<figure class="{cls}"><button class="zoomable" type="button" aria-label="Enlarge: {cap}">'
            f'<img src="{uri}" width="{w}" height="{h}" alt="{cap}" loading="lazy"></button>'
            f'<figcaption>{cap}</figcaption></figure>')


# ── KLM: taps, fields, choices and waits → an estimated time (operators from the yardstick) ──────────────
CHARS_PER_FIELD = 10      # typed characters assumed per text field (a merchant, an amount): an assumption, said on the page


def klm_ops(rubric: dict | None) -> dict:
    """KLM operator seconds, read from the yardstick (original desktop KLM values) with the textbook values as fallback."""
    ops = {"P": 1.1, "B": 0.1, "M": 1.35, "H": 0.4, "K": 0.2}
    for o in (rubric or {}).get("metrics", {}).get("klm", []):
        m = re.match(r"([PBMHK]) \(", o.get("operator", ""))
        if m and isinstance(o.get("seconds"), (int, float)) and o["seconds"] > 0:
            ops[m.group(1)] = float(o["seconds"])
    return ops


def klm_seconds(flow: dict, w: dict, ops: dict) -> int:
    """The yardstick's step-graph conversion: per action one M (Card, Moran & Newell place M before each command);
    per tap P + a press and release (2B); per text field H + M + CHARS_PER_FIELD x K; a wait adds its seconds (R);
    a control without a word on it, or out of view, adds one more M to find it (a practitioner convention, labelled)."""
    t = 0.0
    tap = ops["P"] + 2 * ops["B"]
    for i in w["order"]:
        e = flow["edges"][i]
        if e["kind"] not in ("auto", "wait"):
            t += ops["M"]
        t += int(e.get("taps") or 0) * tap
        if e["kind"] == "scroll" and not int(e.get("taps") or 0):
            t += ops["P"]
        t += int(e.get("fields") or 0) * (ops["H"] + ops["M"] + CHARS_PER_FIELD * ops["K"])
        t += float(e.get("wait_s") or 0)
        if e["visibility"] in flowmap.COST_VIS:
            t += ops["M"]
    return round(t)


# ── page pieces ─────────────────────────────────────────────────────────────────────────────────────────
ST_LEVEL = {4: "bad", 3: "bad", 2: "warn"}
ST_RANK = {"ok": 0, "warn": 1, "bad": 2, "none": 3}
ST_COUNT = {"ok": "work", "warn": "warning", "bad": "not working", "none": "not built"}


def status_map(flow: dict, ev: dict | None) -> dict | None:
    """The verified findings → how well each screen and move works: {"n": {id: (level, why)}, "e": {edge index: (level, why)}}.
    A major finding (3+) marks its place not working, a minor one (2) a warning, none leaves it working; a missing node or
    path is not built whatever is said about it. The why is the findings' keys and titles, for the tooltip."""
    if ev is None:
        return None
    by_pair = {}
    for i, e in enumerate(flow["edges"]):
        by_pair.setdefault((e["from"], e["to"]), i)
    lv = {"n": {n["id"]: "none" if n["kind"] == "missing" else "ok" for n in flow["nodes"]},
          "e": {i: "none" if e["path"] == "missing" else "ok" for i, e in enumerate(flow["edges"])}}
    why = {"n": {}, "e": {}}

    def put(kind: str, key, level: str, text: str) -> None:
        if key not in lv[kind]:
            return
        why[kind].setdefault(key, []).append(text)
        if ST_RANK[level] > ST_RANK[lv[kind][key]]:
            lv[kind][key] = level

    for f in ev.get("findings", []):
        level = ST_LEVEL.get(int(f.get("severity", 0)))
        if not level:
            continue
        text = f'{f.get("key", "")} {f.get("title", "")}'.strip()
        for part in re.split(r"[,;]\s*", str(f.get("where", "")).replace("→", ">")):
            ids = [x.strip() for x in part.split(">") if x.strip()]
            if len(ids) == 1:
                put("n", ids[0], level, text)
            for a, b in zip(ids, ids[1:]):
                put("e", by_pair.get((a, b)), level, text)
    return {k: {key: (lv[k][key], "; ".join(why[k].get(key, []))) for key in lv[k]} for k in ("n", "e")}


def st_svg(level: str, size: int = 14) -> str:
    return (f'<svg class="fm st-ic" viewBox="-8 -8 16 16" width="{size}" height="{size}" aria-hidden="true">'
            f'{flowmap.status_mark(level, 0, 0)}</svg>')


def status_key(status: dict) -> str:
    """Above the map: how many of its moves work, warn, fail or are not built — the colour code read once, with counts."""
    c = {k: 0 for k in ST_COUNT}
    for level, _ in status["e"].values():
        c[level] += 1
    items = "".join(f'<span class="sk sk-{k}">{st_svg(k)}<b>{c[k]}</b> {ST_COUNT[k]}</span>' for k in ST_COUNT if c[k])
    return f'<div class="stkey"><span class="skl">Every move on this map:</span>{items}</div>'


SG_COUNT = {"ok": "work", "warn": "warning", "bad": "not working", "none": "not built"}


def sg_mini(level: str, kind: str = "screen", size: int = 20) -> str:
    return (f'<svg class="fm sg" viewBox="-17 -17 34 34" width="{size}" height="{size}" aria-hidden="true">'
            f'<g class="st-{level}">{flowmap.sg_glyph(level, kind, 0, 0)}</g></svg>')


def sg_line(path: str, extra: str = "") -> str:
    return (f'<svg class="fm sg" viewBox="0 0 30 10" width="30" height="10" aria-hidden="true">'
            f'<g class="sg-edge sg-{path}{extra}"><path class="sg-line" d="M1 5 H29"/></g></svg>')


def states_block(flow: dict, uid: str, status: dict, keyed=None) -> tuple[str, dict]:
    """Every state as one node, every move an arrow — the key above it, the graph, a caption. keyed(svg) adds narration steps."""
    svg, gi = flowmap.render_states(flow, uid, status)
    if keyed:
        svg = keyed(svg)
    c = gi["count"]
    marks = "".join(f'<span class="sk">{sg_mini(k)}<b>{c[k]}</b> {SG_COUNT[k]}</span>' for k in SG_COUNT if c[k])
    lines = (f'<span class="sk">{sg_line("main")}main path</span><span class="sk">{sg_line("alt")}another move</span>'
             f'<span class="sk">{sg_line("error")}goes wrong</span>'
             f'<span class="sk">{sg_line("alt", " st-warn")}a move with a warning</span>'
             f'<span class="sk">{sg_line("alt", " st-bad")}a move that does not work</span>'
             f'<span class="sk">{sg_line("missing")}not built</span>'
             f'<span class="sk">{sg_mini("ok", "start", 18)}the start</span><span class="sk">{sg_mini("ok", "end-ok", 22)}an end</span>')
    key = (f'<div class="sgkey"><div class="sgrow"><span class="skl">{gi["states"]} states:</span>{marks}</div>'
           f'<div class="sgrow sgrow-l">{lines}</div></div>')
    return (f'{key}<div class="fm-wrap sg-wrap">{svg}</div>'
            f'<p class="cap">Every screen and state of this flow as one node, every move as an arrow. The numbers are the steps '
            f'of the main path; a node off it is a side screen, an error or a way out.'
            + (f' The {gi["back"]} ways back to the screen before are left out here; the map above draws them.' if gi["back"] else "")
            + ' Hover a node or an arrow for its name and what the findings say.</p>'), gi


# ── compare: today's state graph against the same graph with the proposed changes applied ────────────────────
# A flow's eval carries its changes as graph edits (lean.changes[].ops) and each decision's ways as options
# (decisions[].options.rec/alt). One union layout holds every part any pick can produce; the page's engine (JS_CMP)
# applies the picks, walks the main path again and re-reads each part's status from the findings still open.
CMP_ICONS = ("plus", "minus", "git-merge", "footprints", "pointer", "app-window", "pencil-line", "check", "eye", "copy")
CMP_METRICS = (("steps", "Steps"), ("taps", "Taps"), ("notice", "To notice"), ("major", "Major open"),
               ("minor", "Minor open"), ("states", "States"))


def where_targets(flow: dict, where) -> dict:
    """A finding's or noticing item's where → {"n": [node ids], "e": [edge indices as strings]}, read like status_map."""
    by_pair = {}
    for i, e in enumerate(flow["edges"]):
        by_pair.setdefault((e["from"], e["to"]), i)
    out = {"n": [], "e": []}
    for part in re.split(r"[,;]\s*", str(where or "").replace("→", ">").replace(" ", "")):
        ids = [x for x in part.split(">") if x]
        if len(ids) == 1:
            out["n"].append(ids[0])
        out["e"] += [str(by_pair[(a, b)]) for a, b in zip(ids, ids[1:]) if (a, b) in by_pair]
    return out


def compare_options(ev: dict | None) -> tuple[list, list]:
    """The changes that carry graph edits, and the decisions that carry options."""
    if not ev:
        return [], []
    return ([c for c in (ev.get("lean") or {}).get("changes", []) if c.get("id") and "ops" in c],
            [d for d in ev.get("decisions", []) if d.get("options")])


def compare_model(fid: str, flow: dict, ev: dict, changes: list, decs: list) -> dict:
    keep = lambda o: {"ops": o.get("ops", []), "fixes": o.get("fixes", []), "clears": o.get("clears", []),
                      "eases": o.get("eases", {}), "effects": o.get("effects", [])}
    today = {"key": "today", "label": "As it is today", "ops": [], "fixes": [], "clears": [], "eases": {}, "effects": []}
    return {
        "fid": fid, "title": flow["title"], "start": flow.get("start") or flow["nodes"][0]["id"],
        "nodes": {n["id"]: {"kind": n["kind"], "label": n["label"]} for n in flow["nodes"]},
        "edges": {str(i): {k: e.get(k) for k in ("from", "to", "path", "kind", "taps", "action", "control")}
                  for i, e in enumerate(flow["edges"])},
        "findings": [{"key": f["key"], "sev": int(f.get("severity", 0)), "title": f.get("title", ""), **where_targets(flow, f.get("where"))}
                     for f in ev.get("findings", [])],
        "notice": [where_targets(flow, n.get("where")) for n in flow.get("noticing", [])],
        "changes": [{"id": c["id"], "title": c["title"], **keep(c)} for c in changes],
        "decisions": [{"id": d["id"], "q": d["q"], "options": [today] + [{"key": k, "label": o["label"], **keep(o)}
                                                                      for k, o in d["options"].items()]} for d in decs],
        "icons": {k: ICONS[k] for k in CMP_ICONS},
    }


def compare_block(fid: str, flow: dict, ev: dict, status: dict, uid: str, changes: list, decs: list, with_cap: bool = True) -> tuple[str, dict]:
    """The state graph as a compare tool: a Today / With your picks switch, the counts both ways, and a panel of
    switches — one per change, one choice per decision — each with its note, its marks and how it would be built."""
    opts = [(c["id"], c["ops"]) for c in changes] + [(f'{d["id"]}:{k}', o.get("ops", [])) for d in decs for k, o in d["options"].items()]
    svg, gi = flowmap.render_states(flow, uid, status, options=opts)
    model = json.dumps(compare_model(fid, flow, ev, changes, decs), ensure_ascii=False).replace("</", "<\\/")
    lean = (ev.get("lean") or {}).get("changes", [])
    c = gi["count"]
    marks = "".join(f'<span class="sk" data-c="{k}"{"" if c[k] else " hidden"}>{sg_mini(k)}<b>{c[k]}</b> {SG_COUNT[k]}</span>' for k in SG_COUNT)
    new_mini = (f'<svg class="fm sg" viewBox="-17 -17 34 34" width="22" height="22" aria-hidden="true"><g class="sg-node st-ok cmp-new">'
                f'<circle class="sg-halo" cx="0" cy="0" r="16"/>{flowmap.sg_glyph("ok", "screen", 0, 0)}</g></svg>')
    lines = (f'<span class="sk">{sg_line("main")}main path</span><span class="sk">{sg_line("alt")}another move</span>'
             f'<span class="sk">{sg_line("error")}goes wrong</span><span class="sk">{sg_line("missing")}not built</span>'
             f'<span class="sk">{new_mini}{sg_line("alt", " cmp-new")}new or changed</span>'
             f'<span class="sk">{sg_line("alt", " cmp-gone")}goes</span>')
    key = (f'<div class="sgkey"><div class="sgrow"><span class="skl"><span data-cs>{gi["states"]}</span> states:</span>{marks}</div>'
           f'<div class="sgrow sgrow-l">{lines}</div></div>')
    bar = (f'<div class="cmp-bar"><div class="cmp-view" role="radiogroup" aria-label="Which graph to show">'
           f'<button type="button" role="radio" aria-checked="true" data-view="today">Today</button>'
           f'<button type="button" role="radio" aria-checked="false" data-view="proposed">With your picks</button></div>'
           f'<label class="cmp-goes"><input type="checkbox" checked> show what goes</label></div>')
    ms = "".join(f'<div class="cmp-m" data-m="{k}"><span class="l">{esc(t)}</span><b class="v">–</b><span class="was"></span></div>'
                 for k, t in CMP_METRICS)

    def how(text: str, saves: str = "", crit: list | None = None) -> str:
        if not text:
            return ""
        tail = " · ".join(x for x in (esc(saves), ("answers " + ", ".join(esc(x) for x in crit)) if crit else "") if x)
        return (f'<details class="cmp-how"><summary>How it would be built</summary><p>{esc(text)}</p>'
                + (f'<p class="muted">{tail}</p>' if tail else "") + '</details>')

    dec_html = ""
    for d in decs:
        rows = ""
        for k in ("today", "rec", "alt"):
            o = d["options"].get(k, {})
            label = "As it is today" if k == "today" else o.get("label", k)
            note = {"today": "Nothing changes here.", "rec": d.get("rec", ""), "alt": d.get("alt", "")}[k]
            lc = lean[o["lean_change"] - 1] if k == "alt" and o.get("lean_change") else {}
            rows += (f'<div class="cmp-o" data-opt="{esc(d["id"])}:{k}"><label class="cmp-t"><input type="radio" name="{uid}-{esc(d["id"])}" '
                     f'value="{k}" data-dec="{esc(d["id"])}"><span><b>{esc(label)}</b>'
                     + (' <span class="tag cmp-rec">recommended</span>' if k == "rec" else "") + '</span></label>'
                     f'<p class="note">{esc(note)}</p><div class="cmp-fx" data-fx="{esc(d["id"])}:{k}"></div>'
                     + how(lc.get("change", ""), lc.get("saves", ""), lc.get("criteria")) + '</div>')
        dec_html += (f'<fieldset class="cmp-dec"><legend>{esc(d["q"])}</legend>'
                     + (f'<p class="impact">{esc(d["impact"])}</p>' if d.get("impact") else "") + rows + '</fieldset>')
    ch_html = "".join(
        f'<li class="cmp-o" data-opt="{esc(x["id"])}"><label class="cmp-t"><input type="checkbox" value="{esc(x["id"])}" data-ch>'
        f'<span><b>{esc(x["title"])}</b></span></label><p class="note">{esc(x.get("note", ""))}</p>'
        f'<div class="cmp-fx" data-fx="{esc(x["id"])}"></div>{how(x.get("change", ""), x.get("saves", ""), x.get("criteria"))}</li>'
        for x in changes)
    panel = (f'<aside class="cmp-panel" aria-label="Proposed changes"><div class="cmp-ms" aria-live="polite">{ms}</div>'
             f'<p class="cmp-msl">With your picks, against today. Major and minor count the findings still open.</p>'
             f'<div class="cmp-pre"><button type="button" class="btn" data-preset="rec">Recommended</button>'
             f'<button type="button" class="btn" data-preset="all">All on</button>'
             f'<button type="button" class="btn" data-preset="none">All off</button>'
             f'<button type="button" class="btn" data-copy>{ic("copy", 14)}<span>Copy my picks</span></button></div>'
             + (f'<h3 class="cmp-h">{ic("flag", 15)}Decisions</h3>{dec_html}' if decs else "")
             + (f'<h3 class="cmp-h">{ic("toggle-right", 15)}Changes</h3><ul class="cmp-chs">{ch_html}</ul>' if changes else "")
             + '</aside>')
    cap = ('<p class="cap">Every screen and state of this flow as one node, every move as an arrow; the numbers are the steps of the '
           'main path. Switch a change on or off, or pick a way for each decision: the counts change at once. <b>Today</b> shows the graph '
           'as it stands; <b>With your picks</b> shows it after them, with new and changed parts in the accent colour and what goes dimmed '
           'and struck through. Each change\'s marks are measured on its own; the counts add your picks together. Hover a change to light '
           'what it touches.'
           + (f' The {gi["back"]} ways back to the screen before are left out here; the map above draws them.' if gi["back"] else "") + '</p>')
    html_ = (f'<div class="sgcmp" data-uid="{esc(uid)}"><script type="application/json" class="cmp-model">{model}</script>'
             f'<div class="cmp-grid"><div class="cmp-graph" style="flex-basis:{gi["W"] / flowmap.BASE:.2f}em">{bar}{key}<div class="fm-wrap sg-wrap">{svg}</div></div>{panel}</div>{cap if with_cap else ""}</div>')
    return html_, gi


def start_label(flow: dict) -> str:
    """The flow's start names a node; the header shows that screen's name, never its id."""
    st = flow.get("start", "")
    return next((n["label"] for n in flow["nodes"] if n["id"] == st), st)


def sec(n: int, icon_name: str, title: str, inner: str, sid: str, count: str = "") -> str:
    tail = f'<span class="n">{esc(count)}</span>' if count else ""
    return (f'<section class="sec" data-sec="{n}" id="{sid}"><div class="sec-head"><h2>{ic(icon_name)}{esc(title)}</h2>{tail}</div>'
            f"{inner}</section>")


def tiles(m: dict, secs: float) -> str:
    items = [("steps on the main path", m["steps"], "", "route"), ("taps and clicks", m["taps"], "", "pointer"),
             ("fields to type", m["fields"], "", "keyboard"),
             ("waits", m["waits"], f'~{m["wait_s"]}s in all' if m["wait_s"] else "", "hourglass"),
             ("controls without a word on them", m["unlabeled"], "", "eye"),
             ("things to notice", m["noticing"], f'{m["noticing_high"]} high risk' if m["noticing_high"] else "", "alert"),
             ("estimated time (KLM)", f"~{secs}s", "", "timer")]
    return '<div class="tiles">' + "".join(
        f'<div class="tile"><span class="tl">{ic(i, 16)}{esc(lab)}</span><b>{esc(v)}</b>'
        + (f'<span class="tn">{esc(note)}</span>' if note else "") + "</div>" for lab, v, note, i in items) + "</div>"


def legend() -> str:
    kinds = "".join(f'<li>{ic(flowmap.KIND_ICON[k], 15)}{esc(flowmap.KIND_WORD[k])}</li>' for k in
                    ("tap", "type", "choose", "pick-file", "wait", "scroll", "gesture", "confirm", "read", "auto"))
    vis = "".join(f'<li class="vis v-{k}"><svg viewBox="-8 -8 16 16" width="14" height="14" aria-hidden="true">'
                  f'{flowmap.vis_mark(shape, 0, 0)}</svg>{esc(word)}</li>' for k, (word, shape) in flowmap.VIS.items())
    stat = "".join(f'<li>{st_svg(k)}{esc(word)}</li>' for k, (word, _) in flowmap.STATUS.items())
    return (f'<details class="legend"><summary>{ic("list", 15)}How to read the diagram</summary><div class="lg">'
            f'<div><h4>Does it work?</h4><ul>{stat}</ul><p>Read from the verified findings below: a major finding marks its place '
            f'not working, a minor one a warning. Not built: something this job needs that the app does not have yet, drawn dashed. '
            f'Hover a mark for the finding.</p></div>'
            f'<div><h4>What the person does</h4><ul>{kinds}</ul></div>'
            f'<div><h4>Can they see the control?</h4><ul>{vis}</ul><p>label: a visible word names the action · icon only: a picture, no word · '
            f'buried: needs a scroll, a menu or another screen first · hidden: nothing on screen says it is there.</p></div>'
            f'<div><h4>Marks</h4><ul><li><span class="b-main">1</span>a step on the main path</li><li><span class="b-alt"></span>another way, or a way back</li>'
            f'<li><span class="b-err">!</span>something going wrong</li><li><span class="b-miss">?</span>not built yet</li><li><span class="b-eye">{ic("eye", 12)}2</span>the person has to notice something (list below)</li>'
            f'<li><span class="b-x">×2</span>more than one tap</li>'
            f'<li><span class="b-x">↑ ↓ →</span>where a side exit leads: back up the path, ahead on it, off it</li></ul></div></div></details>')


def step_table(flow: dict, w: dict, status: dict | None = None) -> str:
    rows = []
    nodes = {n["id"]: n for n in flow["nodes"]}
    for i in w["order"]:
        e = flow["edges"][i]
        k = w["step"][i]
        word, _ = flowmap.VIS[e["visibility"]]
        marks = w["marks"].get(f'{e["from"]}>{e["to"]}', [])
        notice = "".join(f'<a class="eye" href="#n{flow["id"]}-{m}">{ic("eye", 12)}{m}</a>' for m in marks)
        rows.append(
            f'<tr data-step="{k}"><td class="k"><span class="b-main">{k}</span></td>'
            f'<td><b>{esc(e.get("action"))}</b>{notice}<span class="to">→ {esc(nodes.get(e["to"], {}).get("label", e["to"]))}</span></td>'
            f'<td class="ctl">{esc(e.get("control") or "—")}</td>'
            f'<td class="kd">{ic(flowmap.KIND_ICON.get(e["kind"], "pointer"), 14)}{esc(flowmap.KIND_WORD.get(e["kind"], e["kind"]))}'
            f'{(" ×" + str(e["taps"])) if int(e.get("taps") or 0) > 1 else ""}{(" · " + str(e["fields"]) + " field") if int(e.get("fields") or 0) else ""}'
            f'{(" · ~" + str(round(float(e["wait_s"]))) + "s") if float(e.get("wait_s") or 0) else ""}</td>'
            f'<td><span class="vis v-{e["visibility"]}"><svg viewBox="-8 -8 16 16" width="13" height="13" aria-hidden="true">'
            f'{flowmap.vis_mark(flowmap.VIS[e["visibility"]][1], 0, 0)}</svg>{esc(word)}</span></td>'
            + (f'<td><span class="st st-{status["e"][i][0]}" title="{esc(status["e"][i][1])}">{st_svg(status["e"][i][0])}'
               f'{esc(flowmap.STATUS[status["e"][i][0]][0])}</span></td>' if status else "") + "</tr>")
    return ('<div class="tbl-wrap"><table class="steps"><thead><tr><th>#</th><th>The person</th><th>Control on screen</th>'
            '<th>Kind</th><th>Seen?</th>' + ("<th>Works?</th>" if status else "") + '</tr></thead><tbody>' + "".join(rows) + "</tbody></table></div>")


def other_paths(flow: dict, w: dict) -> str:
    nodes = {n["id"]: n for n in flow["nodes"]}
    others = [e for i, e in enumerate(flow["edges"]) if i not in w["step"]]
    if not others:
        return ""
    word = {"alt": "Another way", "error": "When it goes wrong", "back": "The way back", "main": "Also on the way", "missing": "Not built yet"}
    lis = "".join(f'<li class="p-{e["path"]}"><span class="pk">{esc(word.get(e["path"], e["path"]))}</span>'
                  f'<b>{esc(e.get("action"))}</b> <span class="to">from {esc(nodes.get(e["from"], {}).get("label", e["from"]))} → '
                  f'{esc(nodes.get(e["to"], {}).get("label", e["to"]))}</span> <span class="ctl">{esc(e.get("control") or "")}</span></li>'
                  for e in others)
    return f'<details class="others"><summary>{ic("split", 15)}{len(others)} other paths on the diagram</summary><ul>{lis}</ul></details>'


def diagram(flow: dict, uid: str, caption: str, full_map: bool = True, status: dict | None = None) -> tuple[str, dict]:
    svg, info = flowmap.render_spine(flow, uid, status)
    svg = add_costs(svg, flow, info)
    fold = ""
    if full_map and len(flow["nodes"]) > len(info["path_nodes"]):
        msvg, _ = flowmap.render(flow, f"{uid}m")
        fold = (f'<details class="fullmap"><summary>{ic("split", 15)}Every path: {len(flow["nodes"])} screens and states, '
                f'{len(flow["edges"])} moves, including the exits from screens off the main path</summary>'
                f'<div class="fm-wrap">{msvg}</div><p class="cap">The whole graph. The main path is the thick line; red dashes are '
                f'things going wrong, dotted lines the way back.</p></details>')
    stage = (f'<div class="fm-stage" data-fx="flow-{uid}">'
             f'<div class="fm-bar"><span class="fm-tally" aria-live="off">—</span>'
             f'<button class="btn fm-replay" type="button">{ic("rotate-ccw", 14)}Replay the walk</button></div>'
             + (status_key(status) if status else "")
             + f'<div class="fm-wrap">{svg}</div><p class="cap">{esc(caption)}</p>{fold}</div>')
    return stage, info


def noticing_list(flow: dict) -> str:
    items = []
    for k, n in enumerate(flow.get("noticing", []), 1):
        risk = n.get("risk", "medium")
        items.append(f'<li id="n{flow["id"]}-{k}"><span class="num">{ic("eye", 13)}{k}</span>'
                     f'<span class="tag {RISK.get(risk, "sev2")}">{esc(risk)} risk</span>'
                     f'<p>{esc(n.get("what"))}</p><p class="evd">{esc(n.get("where"))} · {esc(n.get("evidence"))}</p></li>')
    return f'<ol class="notice">{"".join(items)}</ol>' if items else '<p class="muted">Nothing on this flow relies on the person noticing something unannounced.</p>'


def where_text(flow: dict, w: dict, where: str) -> str:
    """A finding's where ("n3>n4", "p4>p5>p7", "s9>s15, s14") → words: the step number on the main path, else the action, else the screen."""
    nodes = {n["id"]: n for n in flow["nodes"]}
    by_pair = {}
    for i, e in enumerate(flow["edges"]):
        by_pair.setdefault((e["from"], e["to"]), i)
    out, steps = [], []
    for part in re.split(r"[,;]\s*", str(where).replace("→", ">")):
        ids = [x.strip() for x in part.split(">") if x.strip()]
        if len(ids) == 1:
            if ids[0] in nodes:
                out.append(nodes[ids[0]]["label"])
            continue
        for a, b in zip(ids, ids[1:]):
            i = by_pair.get((a, b))
            if i is not None and i in w["step"]:
                steps.append(w["step"][i])
            elif i is not None:
                out.append(flow["edges"][i]["action"])
            elif a in nodes and b in nodes:
                out.append(f'{nodes[a]["label"]} → {nodes[b]["label"]}')
    if steps:
        steps = sorted(set(steps))
        run = f"step {steps[0]}" if len(steps) == 1 else ("steps " + (f"{steps[0]}–{steps[-1]}" if steps == list(range(steps[0], steps[-1] + 1)) else ", ".join(map(str, steps))))
        out.insert(0, run)
    seen = []
    for x in out:
        if x not in seen:
            seen.append(x)
    return " · ".join(seen[:3]) or str(where)


def finding_index(fs: list[dict]) -> str:
    """A short index above the cards: severity and title, each a link down to its card."""
    rows = "".join(f'<li><a href="#{esc(f.get("key", ""))}"><span class="sev {SEV.get(int(f.get("severity", 2)), SEV[2])[1]}">'
                   f'{int(f.get("severity", 2))}</span><span>{esc(f.get("title"))}</span></a></li>' for f in fs)
    return f'<ol class="findex">{rows}</ol>'


def change_item(c: dict, crit_names: dict) -> str:
    """One proposed change: its first sentence leads in bold, the rest reads plain, then what it saves and the criteria it answers."""
    t = str(c.get("change", ""))
    m = re.match(r"(.{12,180}?[.:;])\s+(.+)", t, re.S)
    lead, rest = (m.group(1), m.group(2)) if m else (t, "")
    chips = "".join(f'<a class="chip" href="yardstick.html#{esc(x)}" title="{esc(crit_names.get(x, x))}">{esc(x)}</a>' for x in c.get("criteria", []))
    saves = f'<span class="saves">{esc(c["saves"])}</span>' if c.get("saves") else ""
    return f'<li><p><b>{esc(lead)}</b> {esc(rest)}</p><p class="cmeta">{saves}{chips}</p></li>'


def finding_card(f: dict, crit_names: dict, where: str = "") -> str:
    sev = int(f.get("severity", 2))
    word, cls = SEV.get(sev, SEV[2])
    chips = "".join(f'<a class="chip" href="yardstick.html#{esc(c)}" title="{esc(crit_names.get(c, c))}">{esc(c)}'
                    f'{(" · " + esc(crit_names[c])) if c in crit_names else ""}</a>' for c in f.get("criteria", []))
    prior = f'<p class="prior">{ic("archive", 13)}Already on record: {esc(f["prior"])}</p>' if f.get("prior") else ""
    adj = f'<p class="vnote">{ic("gavel", 13)}{esc(f["verify_note"])}</p>' if f.get("verify_note") else ""
    return (f'<article class="finding {cls}" id="{esc(f.get("key", ""))}"><header><span class="sev {cls}">{sev} · {esc(word)}</span>'
            f'<h3>{esc(f.get("title"))}</h3><span class="where">{ic("route", 12)} {esc(where or f.get("where", ""))}</span></header>'
            f'<div class="fbody"><div class="ftext"><p>{esc(f.get("what"))}</p><div class="chips">{chips}</div>'
            f'<p class="fix"><b>{ic("route", 14)}Fix</b> {esc(f.get("fix"))} <span class="effort">effort {esc(f.get("effort", "?"))}</span></p>'
            f'{prior}{adj}<p class="evd">{esc(f.get("evidence"))}</p></div>{figure(f.get("image"))}</div></article>')


def decisions_block(fid: str, flow: dict, w: dict, ev: dict | None) -> str:
    """The choices this flow waits on: the question, the recommendation, the other way, what each changes, and where on the map."""
    cards = []
    for d in (ev or {}).get("decisions") or []:
        where = where_text(flow, w, ", ".join(d.get("where", [])))
        fl = "".join(f'<a class="chip" href="#{esc(k)}">{esc(k)}</a>' for k in d.get("findings", []))
        cards.append(f'<article class="decide" id="{esc(fid)}-{esc(d["id"])}"><h3>{ic("flag", 16)}{esc(d["q"])}</h3>'
                     f'<p class="rec"><b>Recommended</b>{esc(d["rec"])}</p><p class="alt"><b>Or</b>{esc(d["alt"])}</p>'
                     f'<p class="impact">{esc(d["impact"])}</p>'
                     f'<p class="dmeta"><span>{ic("route", 12)} {esc(where)}</span>{fl}</p></article>')
    return f'<div class="decides">{"".join(cards)}</div>' if cards else ""


def decisions_overview(order: list, flows: dict, evals: dict) -> str:
    seen: dict = {}
    for fid in order:
        for d in (evals.get(fid) or {}).get("decisions") or []:
            seen.setdefault(d["id"], (d, []))[1].append(fid)
    if not seen:
        return ""
    cards = []
    for did, (d, fids) in seen.items():
        links = "".join(f'<a class="chip" href="{page_file(f, flows[f])}#{esc(f)}-{esc(did)}">{esc(f)} {esc(flows[f]["title"])}</a>' for f in fids)
        cards.append(f'<article class="decide"><h3>{ic("flag", 16)}{esc(d["q"])}</h3>'
                     f'<p class="rec"><b>Recommended</b>{esc(d["rec"])}</p><p class="alt"><b>Or</b>{esc(d["alt"])}</p>'
                     f'<p class="impact">{esc(d["impact"])}</p><p class="dmeta">{links}</p></article>')
    return f'<div class="decides">{"".join(cards)}</div>'


def bench_bars(b: dict, own_taps: int, keyed: bool = False) -> str:
    """The product's taps beside each app whose steps could be counted; keyed, each bar carries a narration step: the product 1,
    then one step per distinct count, fewest first."""
    counted = sorted([r for r in b["rows"] if r.get("app") and isinstance(r.get("taps"), int)], key=lambda r: r["taps"])
    top = max([own_taps] + [r["taps"] for r in counted]) or 1
    kof = {t: i + 2 for i, t in enumerate(sorted({r["taps"] for r in counted}))}
    k = lambda v: f' data-k="{v}"' if keyed else ""
    bars = [f'<div class="bar me"{k(1)}><span class="bl">{esc(PRODUCT)}</span><span class="bt"><i style="width:{own_taps / top * 100:.1f}%"></i></span><b>{own_taps}</b></div>']
    for r in counted:
        bars.append(f'<div class="bar"{k(kof[r["taps"]])}><span class="bl">{esc(r["app"])}</span><span class="bt"><i style="width:{r["taps"] / top * 100:.1f}%"></i></span><b>{r["taps"]}</b></div>')
    return f'<div class="bars" role="img" aria-label="Taps to finish the task, {esc(PRODUCT)} against other apps">{"".join(bars)}</div>'


def bench_block(b: dict | None, own_taps: int) -> str:
    if not b or not b.get("rows"):
        return '<p class="muted">No documented benchmark for this task.</p>'
    rows = [r for r in b["rows"] if r.get("app")]
    trs = "".join(f'<tr><td><b>{esc(r["app"])}</b></td><td class="num">{esc(r["taps"]) if r.get("taps") is not None else "—"}</td>'
                  f'<td>{esc(r.get("steps", ""))}</td><td>{esc(r.get("pattern", ""))}</td>'
                  f'<td>{links(r.get("source"))}</td></tr>'
                  for r in rows)
    return (f'<p class="lead2">{esc(b.get("task", ""))}</p>{bench_bars(b, own_taps)}'
            f'<p class="cap">Taps on the main path. Other apps\' counts come from their own help pages, re-fetched to check; an app whose steps could not be counted is in the table only.</p>'
            f'<div class="tbl-wrap"><table class="bench"><thead><tr><th>App</th><th>Taps</th><th>How it goes</th><th>Worth borrowing</th><th></th></tr></thead><tbody>{trs}</tbody></table></div>'
            f'<p class="lesson">{ic("flag", 15)}<span><b>{esc(b.get("best", ""))}</b> {esc(b.get("lesson", ""))}</span></p>')


def prior_list(flow: dict) -> str:
    if not flow.get("prior"):
        return '<p class="muted">No earlier audit or open row names this flow.</p>'
    word = {"still-true": ("still true", "sev3"), "fixed": ("fixed", "ok"), "changed": ("changed", "sev2"), "unclear": ("unclear", "sev1")}
    return "<ul class=\"priors\">" + "".join(
        f'<li><span class="tag {word.get(p.get("status"), ("?", "sev1"))[1]}">{esc(word.get(p.get("status"), (p.get("status"),))[0])}</span>'
        f'<b>{esc(p.get("ref"))}</b> {esc(p.get("summary"))} <span class="evd">{esc(p.get("evidence", ""))}</span></li>' for p in flow["prior"]) + "</ul>"


def delta(cur: dict, lean: dict, cur_s: float, lean_s: float) -> str:
    rows = [("taps and clicks", cur["taps"], lean["taps"]), ("steps", cur["steps"], lean["steps"]),
            ("fields to type", cur["fields"], lean["fields"]), ("controls without a word", cur["unlabeled"], lean["unlabeled"]),
            ("things to notice", cur["noticing"], lean["noticing"]), ("seconds (KLM)", cur_s, lean_s)]
    top = max(max(a, b) for _, a, b in rows[:5]) or 1
    out = []
    for lab, a, b in rows:
        scale = (max(a, b) or 1) if lab.startswith("seconds") else top
        out.append(f'<div class="db"><span class="dl">{esc(lab)}</span><span class="dt">'
                   f'<i class="a" style="left:{a / scale * 100:.1f}%"></i><i class="b" style="left:{b / scale * 100:.1f}%"></i>'
                   f'<i class="ln" style="left:{min(a, b) / scale * 100:.1f}%;width:{abs(a - b) / scale * 100:.1f}%"></i></span>'
                   f'<b>{esc(a)} → {esc(b)}</b></div>')
    return ('<div class="dumb" role="img" aria-label="The flow now against the leaner flow">'
            '<div class="dkey"><span><i class="a"></i>now</span><span><i class="b"></i>leaner</span></div>' + "".join(out) + "</div>")


# ── pages ───────────────────────────────────────────────────────────────────────────────────────────────
PAGE_CSS = flowmap.CSS + r"""
.kicker { font-size: var(--fs-min); letter-spacing: .16em; text-transform: uppercase; color: var(--accent); margin: 0; }
h1 { font-size: 2em; line-height: 1.15; margin-block: 8px 0; text-wrap: balance; }
.lead { color: var(--ink-soft); max-width: 70ch; margin-top: 12px; }
.meta { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.meta span, .meta a { display: inline-flex; align-items: center; gap: 6px; font-size: var(--fs-sm); padding: 3px 10px; border-radius: 999px;
  border: 1px solid var(--rule); background: var(--card); color: var(--ink-soft); text-decoration: none; }
.meta a:hover { border-color: var(--accent); color: var(--accent); }
.muted { color: var(--muted); }
.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.5rem), 1fr)); gap: 10px; }
.tile { background: var(--card); border: 1px solid var(--rule); border-radius: var(--radius); padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; }
.tile .tl { display: flex; align-items: center; gap: 6px; font-size: var(--fs-min); color: var(--muted); line-height: 1.3; }
.tile b { font-size: 1.45em; font-variant-numeric: tabular-nums; }
.tile .tn { font-size: var(--fs-min); color: var(--ink-soft); }
.fullmap { margin-top: 6px; border-top: 1px solid var(--rule-soft); padding-top: 8px; }
.fullmap summary { cursor: pointer; display: flex; align-items: center; gap: 8px; font-size: var(--fs-sm); color: var(--ink-soft); }
.fullmap[open] summary { margin-bottom: 8px; }
.legend, .others { border: 1px solid var(--rule); border-radius: var(--radius); background: var(--card); padding: 8px 12px; }
.legend summary, .others summary { cursor: pointer; display: flex; align-items: center; gap: 8px; font-size: var(--fs-sm); color: var(--ink-soft); }
.lg { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: 14px; margin-top: 10px; }
.lg h4 { margin: 0 0 6px; font-size: var(--fs-sm); }
.lg ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; font-size: var(--fs-sm); }
.lg li { display: flex; align-items: center; gap: 8px; }
.lg p { font-size: var(--fs-min); color: var(--muted); margin-top: 6px; }
.b-main, .b-alt, .b-err, .b-eye, .b-x { display: inline-grid; place-items: center; min-width: 1.5em; height: 1.5em; border-radius: 999px; font-size: var(--fs-min); font-weight: 700; }
.b-main { background: var(--accent); color: #fff; }
.b-alt { border: 1.5px solid var(--muted); }
.b-err { border: 1.5px dashed var(--ink-soft); color: var(--ink); }
.b-eye { display: inline-flex; gap: 3px; padding: 0 7px; background: var(--raised); border: 1px solid var(--ink-soft); }
.b-x { color: var(--accent); }
.vis { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
.vis svg .fm-vm { fill: var(--ink-soft); stroke: var(--ink-soft); }
.v-labeled svg .fm-vm { fill: var(--muted); stroke: var(--muted); }
.v-buried svg .fm-vm, .v-hidden svg .fm-vm { fill: none; }
.b-miss { display: inline-grid; place-items: center; min-width: 1.5em; height: 1.5em; border-radius: 999px; font-size: var(--fs-min); font-weight: 700;
  border: 1.5px dashed var(--muted); color: var(--muted); }
/* status: one colour code on the page — works · warning · not working · not built, each a shape and a word */
.st-ic { flex: none; vertical-align: -2px; }
.st { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; font-weight: 600; }
.st-warn { color: color-mix(in srgb, var(--warning) 55%, var(--ink)); } .st-bad { color: var(--critical); } .st-none { color: var(--muted); font-style: italic; }
.stkey { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; font-size: var(--fs-sm); padding: 6px 10px; border-radius: var(--radius); background: var(--raised); }
.stkey .skl { color: var(--muted); }
.stkey .sk { display: inline-flex; align-items: center; gap: 6px; }
.stkey .sk b { font-variant-numeric: tabular-nums; }
.others .p-missing .pk { color: var(--muted); font-style: italic; }
.sgkey { display: flex; flex-direction: column; gap: 8px; margin: 4px 0 10px; }
.sgrow { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; font-size: var(--fs-sm); }
.sgrow .sk { display: inline-flex; align-items: center; gap: 7px; } .sgrow .sk b { font-variant-numeric: tabular-nums; }
.sgrow .skl { font-weight: 600; } .sgrow-l { color: var(--ink-soft); }
.sg-wrap svg.fm.sg { margin: 0 auto; }
.decides { display: grid; gap: 12px; }
.decide { border: 1px solid var(--rule); border-radius: var(--radius); background: var(--card); padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; }
.decide:target { border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent-soft); }
.decide h3 { margin: 0; font-size: 1.05em; display: flex; gap: 8px; align-items: baseline; } .decide h3 svg { flex: none; align-self: center; color: var(--accent); }
.decide p { margin: 0; }
.decide .rec b, .decide .alt b { display: inline-block; min-width: 7.5em; font-size: var(--fs-sm); }
.decide .rec b { color: var(--good); } .decide .alt b { color: var(--muted); }
.decide .impact { color: var(--ink-soft); }
.decide .dmeta { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; font-size: var(--fs-min); color: var(--muted); }
.v-icon-only, .v-buried, .v-hidden { font-weight: 700; }
.fm-stage { display: flex; flex-direction: column; gap: 8px; background: var(--card); border: 1px solid var(--rule); border-radius: var(--radius); padding: 12px; }
.fm-bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.fm-tally { font-size: var(--fs-sm); color: var(--ink-soft); font-variant-numeric: tabular-nums; }
.btn { margin-left: auto; display: inline-flex; align-items: center; gap: 6px; font: inherit; font-size: var(--fs-sm); padding: 5px 12px; border-radius: 999px;
  border: 1px solid var(--rule); background: var(--raised); color: var(--ink); cursor: pointer; }
.btn:hover { border-color: var(--accent); color: var(--accent); }
.cap { font-size: var(--fs-min); color: var(--muted); }
.fm .fm-hl .fm-lbg { stroke: var(--accent); stroke-width: 2.4; }
.fm .fm-node.fm-hl .fm-shape { stroke: var(--accent); stroke-width: 2.6; }
.tbl-wrap { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; font-size: var(--fs-sm); }
th, td { text-align: left; padding: 7px 9px; border-bottom: 1px solid var(--rule-soft); vertical-align: top; }
th { font-size: var(--fs-min); color: var(--muted); font-weight: 600; letter-spacing: .04em; }
.steps tr[data-step] { cursor: default; }
.steps tr.on td { background: var(--accent-soft); }
.steps .k { width: 2.4em; }
.steps .to { display: block; color: var(--muted); font-size: var(--fs-min); }
.steps .ctl { font-family: var(--af-stack); color: var(--ink-soft); }
.steps .kd { white-space: nowrap; } .steps .kd svg { vertical-align: -2px; margin-right: 5px; color: var(--muted); }
.eye { display: inline-flex; align-items: center; gap: 3px; margin-left: 8px; padding: 0 7px; border-radius: 999px; font-size: var(--fs-min); font-weight: 700;
  background: var(--raised); border: 1px solid var(--ink-soft); color: var(--ink); text-decoration: none; }
.others ul { margin: 10px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; font-size: var(--fs-sm); }
.others .pk { display: inline-block; min-width: 9.5em; color: var(--muted); }
.others .p-error .pk { color: var(--ink); font-weight: 700; }
.others .to, .others .ctl { color: var(--muted); }
.tag { display: inline-block; font-size: var(--fs-min); font-weight: 700; padding: 1px 9px; border-radius: 999px; border: 1px solid; white-space: nowrap; }
.sev0, .sev1 { --t: var(--muted); } .sev2 { --t: var(--warning); } .sev3 { --t: var(--serious); } .sev4 { --t: var(--critical); } .ok { --t: var(--good); }
.tag, .sev { border-color: var(--t); background: color-mix(in srgb, var(--t) 16%, var(--card)); color: var(--ink); }
.notice { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.notice li { display: grid; grid-template-columns: auto auto 1fr; gap: 6px 10px; align-items: baseline; padding: 10px 12px; border: 1px solid var(--rule); border-radius: var(--radius); background: var(--card); }
.notice li:target { border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent-soft); }
.notice .num { display: inline-flex; align-items: center; gap: 4px; font-weight: 700; }
.notice p { grid-column: 3; }
.notice .evd { grid-column: 1 / -1; }
.evd { font-size: var(--fs-min); color: var(--muted); overflow-wrap: anywhere; }
.findings { display: flex; flex-direction: column; gap: 14px; }
.finding { border: 1px solid var(--rule); border-radius: var(--radius); background: var(--card); padding: 14px; display: flex; flex-direction: column; gap: 10px; }
.finding header { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 12px; }
.finding h3 { margin: 0; font-size: 1.05em; flex: 1 1 18rem; }
.finding .where { font-size: var(--fs-min); color: var(--muted); }
.sev { display: inline-block; font-size: var(--fs-min); font-weight: 700; padding: 2px 10px; border-radius: 999px; border: 1.5px solid; white-space: nowrap; }
.fbody { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 17rem); gap: 14px; align-items: start; }
.fbody:not(:has(figure)) { grid-template-columns: 1fr; }
.ftext { display: flex; flex-direction: column; gap: 8px; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip { font-size: var(--fs-min); padding: 1px 9px; border-radius: 999px; border: 1px solid var(--rule); background: var(--raised); color: var(--ink-soft); text-decoration: none; }
.chip:hover { border-color: var(--accent); color: var(--accent); }
.fix b { display: inline-flex; align-items: center; gap: 5px; color: var(--accent); margin-right: 4px; }
.effort { font-size: var(--fs-min); color: var(--muted); margin-left: 6px; white-space: nowrap; }
.prior, .vnote { display: flex; gap: 6px; align-items: baseline; font-size: var(--fs-sm); color: var(--ink-soft); }
.prior > svg, .vnote > svg, .lesson > svg { flex: none; align-self: center; }
figure.ev { margin: 0; display: flex; flex-direction: column; gap: 6px; }
figure.ev img, .zoomable img { width: 100%; height: auto; border-radius: 8px; border: 1px solid var(--rule); display: block; background: var(--raised); }
.zoomable { padding: 0; border: 0; background: none; cursor: zoom-in; display: block; width: 100%; }
figcaption { font-size: var(--fs-min); color: var(--muted); }
dialog.zoom { border: 0; padding: 0; background: transparent; max-width: 96vw; max-height: 94vh; }
dialog.zoom::backdrop { background: rgba(10, 14, 22, .78); }
dialog.zoom img { max-width: 96vw; max-height: 94vh; width: auto; height: auto; border-radius: 10px; display: block; }
.lead2 { color: var(--ink-soft); }
.bars { display: flex; flex-direction: column; gap: 6px; max-width: 40rem; }
.bar { display: grid; grid-template-columns: 9.5em 1fr 2.5em; gap: 10px; align-items: center; font-size: var(--fs-sm); }
.bar .bt { height: 12px; background: var(--rule-soft); border-radius: 999px; overflow: hidden; }
.bar .bt i { display: block; height: 100%; background: var(--s1); border-radius: 999px; }
.bar.me .bt i { background: var(--s2); }
.bar.me .bl { font-weight: 700; }
.bar b { font-variant-numeric: tabular-nums; text-align: right; }
.bench .num { font-variant-numeric: tabular-nums; }
.bench a { color: var(--accent); }
.lesson { display: flex; gap: 8px; align-items: baseline; padding: 10px 12px; border-radius: var(--radius); background: var(--accent-soft); }
.cmp { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr)); gap: 14px; align-items: start; }
.changes { margin: 14px 0; padding: 0; list-style: none; counter-reset: chg; display: grid; gap: 12px; }
.changes li { counter-increment: chg; display: grid; grid-template-columns: 1.6em minmax(0, 1fr); column-gap: 8px; }
.changes li::before { content: counter(chg); grid-row: span 2; text-align: right; font-weight: 700; color: var(--accent); font-variant-numeric: tabular-nums; }
.changes p { margin: 0; overflow-wrap: anywhere; }
.changes .cmeta { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-top: 6px; }
.changes .saves { color: var(--muted); font-size: var(--fs-sm); margin-right: 4px; }
.findex { list-style: none; margin: 0 0 16px; padding: 0; display: grid; gap: 6px; }
.findex a { display: flex; gap: 10px; align-items: baseline; color: var(--ink); text-decoration: none; }
.findex a:hover span:last-child { text-decoration: underline; color: var(--accent); }
.findex .sev { flex: none; min-width: 1.6em; text-align: center; }
.dumb { display: flex; flex-direction: column; gap: 8px; max-width: 44rem; }
.dkey { display: flex; gap: 16px; font-size: var(--fs-min); color: var(--muted); }
.dkey span { display: inline-flex; align-items: center; gap: 6px; }
.dkey i, .dt i:not(.ln) { width: 11px; height: 11px; border-radius: 50%; display: inline-block; box-sizing: border-box; }
.dkey i.a, .dt i.a { background: var(--s2); } .dkey i.b, .dt i.b { background: var(--s3); }
/* taps dot plot: now is a ring, leaner a dot inside it, the fewest elsewhere a smaller dot, so equal values still show */
.dumb.wide .dt i.a, .dumb.wide .dkey i.a { width: 16px; height: 16px; background: transparent; border: 3px solid var(--s2); }
.dumb.wide .dt i.b, .dumb.wide .dkey i.b { width: 9px; height: 9px; }
.dumb.wide .dt i.c, .dumb.wide .dkey i.c { width: 7px; height: 7px; outline: 2px solid var(--card); }
.dumb.wide .dt i:not(.ln) { top: 7px; transform: translate(-50%, -50%); }
.db { display: grid; grid-template-columns: 11em 1fr 6.5em; gap: 10px; align-items: center; font-size: var(--fs-sm); }
.dt { position: relative; height: 14px; }
.dt::before { content: ""; position: absolute; left: 0; right: 0; top: 6px; height: 2px; background: var(--rule-soft); }
.dt i { position: absolute; top: 1.5px; transform: translateX(-50%); }
.dt i.ln { height: 3px; top: 5.5px; background: var(--muted); border-radius: 2px; transform: none; width: 0; }
.db b { font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap; }
.priors { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 8px; font-size: var(--fs-sm); }
.priors .tag { margin-right: 8px; }
.verdict { padding: 12px 14px; border-radius: var(--radius); border: 1px solid var(--rule); background: var(--card); }
.pager { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; font-size: var(--fs-sm); }
.pager a { color: var(--accent); text-decoration: none; }
@media (max-width: 720px) {
  .fbody { grid-template-columns: 1fr; }
  .bar { grid-template-columns: 7.5em 1fr 2em; }
  .db { grid-template-columns: 1fr 5.5em; } .db .dl { grid-column: 1 / -1; }
  .notice li { grid-template-columns: auto 1fr; } .notice p { grid-column: 1 / -1; }
}
"""

JS_HEAD = r"""
(function () {
  "use strict";
"""
JS_WALK = r"""
  var FX = window.FXREPLAY = window.FXREPLAY || {};
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".fm-stage[data-fx]").forEach(function (stage) {
    var key = stage.getAttribute("data-fx"), svg = stage.querySelector("svg.fm-spine"), tally = stage.querySelector(".fm-tally");
    if (!svg) return;
    var edges = Array.prototype.slice.call(svg.querySelectorAll(".fm-edge.fm-main")).sort(function (a, b) {
      return +a.getAttribute("data-step") - +b.getAttribute("data-step"); });
    var nodes = {}; svg.querySelectorAll(".fm-node.fm-main").forEach(function (n) { nodes[n.getAttribute("data-pos")] = n; });
    var acc = edges.map(function (e) { return JSON.parse(e.getAttribute("data-cost") || "{}"); });
    var timers = [];
    function say(k) {
      var t = 0, f = 0, s = 0, n = 0;
      for (var i = 0; i < k; i++) { t += acc[i].t || 0; f += acc[i].f || 0; s += acc[i].s || 0; n += acc[i].n || 0; }
      tally.textContent = (k === edges.length ? "All " : "Step " + k + " of ") + edges.length + " steps · " + t + " taps · " + f +
        (f === 1 ? " field" : " fields") + (s ? " · ~" + s + "s waiting" : "") + (n ? " · " + n + " to notice" : "");
    }
    function finalFrame() {
      timers.forEach(clearTimeout); timers = [];
      svg.classList.remove("fm-walking");
      svg.querySelectorAll(".fm-lit, .fm-now").forEach(function (el) { el.classList.remove("fm-lit", "fm-now"); });
      say(edges.length);
    }
    function build() {
      finalFrame();
      if (!window.MOTION || !MOTION.on || reduced) return;
      svg.classList.add("fm-walking");
      if (nodes["0"]) nodes["0"].classList.add("fm-lit", "fm-now");
      say(0);
      edges.forEach(function (e, i) {
        timers.push(setTimeout(function () {
          svg.querySelectorAll(".fm-now").forEach(function (el) { el.classList.remove("fm-now"); });
          e.classList.add("fm-lit", "fm-now");
          var n = nodes[String(i + 1)]; if (n) n.classList.add("fm-lit", "fm-now");
          say(i + 1);
        }, 500 + i * 650));
      });
      timers.push(setTimeout(finalFrame, 500 + edges.length * 650 + 900));
    }
    FX[key] = build;
    stage.querySelector(".fm-replay").addEventListener("click", build);
    say(edges.length);
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { io.disconnect(); build(); } }); }, { threshold: 0.25 });
      io.observe(svg);
    }
  });
  window.__rebuildMotion = function () { Object.keys(FX).forEach(function (k) { try { FX[k](); } catch (e) {} }); };
"""
JS_LINK = r"""
  /* a step row and its edge light each other (a narrated page splits the map into crops: every copy lights) */
  document.querySelectorAll("table.steps").forEach(function (tb) {
    var svgs = [].slice.call(tb.closest(".sec").querySelectorAll("svg.fm-spine"));
    if (!svgs.length) return;
    function hl(k, on) {
      svgs.forEach(function (svg) {
        var e = svg.querySelector('.fm-edge[data-step="' + k + '"]'), n = svg.querySelector('.fm-node[data-pos="' + k + '"]');
        [e, n].forEach(function (el) { if (el) el.classList.toggle("fm-hl", on); });
      });
      var r = tb.querySelector('tr[data-step="' + k + '"]'); if (r) r.classList.toggle("on", on);
    }
    tb.querySelectorAll("tr[data-step]").forEach(function (r) {
      var k = r.getAttribute("data-step");
      r.addEventListener("mouseenter", function () { hl(k, true); }); r.addEventListener("mouseleave", function () { hl(k, false); });
    });
    svgs.forEach(function (svg) {
      svg.querySelectorAll(".fm-edge.fm-main").forEach(function (e) {
        var k = e.getAttribute("data-step");
        e.addEventListener("mouseenter", function () { hl(k, true); }); e.addEventListener("mouseleave", function () { hl(k, false); });
      });
    });
  });
  /* evidence images open large */
  var dlg = document.getElementById("zoom");
  document.querySelectorAll(".zoomable").forEach(function (b) {
    b.addEventListener("click", function () {
      var img = dlg.querySelector("img"), v = dlg.querySelector("video");
      if (v) { try { v.pause(); } catch (e) {} v.hidden = true; }
      img.hidden = false; img.src = b.querySelector("img").src; img.alt = b.querySelector("img").alt; dlg.showModal();
    });
  });
  if (dlg) dlg.addEventListener("click", function () { dlg.close(); });
  /* a link to a criterion opens it */
  function openHash() {
    var id = decodeURIComponent(location.hash.slice(1)), el = id && document.getElementById(id);
    if (el && el.tagName === "DETAILS") { el.open = true; el.scrollIntoView({ block: "start" }); }
  }
  window.addEventListener("hashchange", openHash); openHash();
"""
JS_CMP = r"""
  /* compare: today's state graph against the same graph with the picked changes applied — one layout holds both */
  document.querySelectorAll(".sgcmp").forEach(function (root) {
    var M, svg = root.querySelector("svg.sg-live");
    try { M = JSON.parse(root.querySelector("script.cmp-model").textContent); } catch (err) { return; }
    if (!svg) return;
    var uid = root.getAttribute("data-uid"), KEY = "gx:ux-cmp:" + M.fid;
    var RANK = { ok: 0, warn: 1, bad: 2, none: 3 }, WORD = { ok: "works", warn: "warning", bad: "not working", none: "not built" };
    var KINDS = ["start", "screen", "sheet", "decision", "system", "end-ok", "end-fail", "end-quit", "missing"];
    var PATHS = ["main", "alt", "error", "back", "missing"];
    var SEV = { 2: "minor", 3: "major", 4: "catastrophe" };
    function ek(s) { return /^e\d+$/.test(s) ? s.slice(1) : s; }
    function lvOf(sev) { return sev >= 3 ? "bad" : sev === 2 ? "warn" : null; }
    function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
    function q(s) { s = String(s || ""); return "“" + (s.length > 26 ? s.slice(0, 25) + "…" : s) + "”"; }
    var ALL = {}, FIND = {};
    M.findings.forEach(function (f) { FIND[f.key] = f; });
    M.changes.forEach(function (c) { c.oid = c.id; ALL[c.id] = c; });
    M.decisions.forEach(function (d) { d.options.forEach(function (o) { o.oid = d.id + ":" + o.key; ALL[o.oid] = o; }); });

    function chosen(p) {
      var out = M.changes.filter(function (c) { return p.on[c.id]; });
      M.decisions.forEach(function (d) { var o = ALL[d.id + ":" + (p.dec[d.id] || "today")]; if (o) out.push(o); });
      return out;
    }
    function apply(opts) {
      var N = {}, E = {}, alias = {}, n = 0;
      Object.keys(M.nodes).forEach(function (id) { var x = M.nodes[id]; N[id] = { kind: x.kind, label: x.label, lv: "" }; });
      Object.keys(M.edges).forEach(function (k) {
        var x = M.edges[k];
        E[k] = { from: x.from, to: x.to, path: x.path, kind: x.kind, taps: +x.taps || 0, action: x.action || "", control: x.control || "", order: +k };
      });
      opts.forEach(function (o) {
        (o.ops || []).forEach(function (op) {
          var e;
          if (op.op === "merge") { alias[op.node] = op.into; delete N[op.node]; }
          else if (op.op === "remove") delete N[op.node];
          else if (op.op === "remove-edge") delete E[ek(op.edge)];
          else if (op.op === "edit-edge") {
            e = E[ek(op.edge)];
            if (e) ["from", "to", "path", "action", "control", "taps", "kind"].forEach(function (f) { if (op[f] !== undefined) e[f] = op[f]; });
          } else if (op.op === "add-edge") {
            E[op.id] = { from: op.from, to: op.to, path: op.path || "alt", kind: op.kind || "tap", taps: +op.taps || 0,
                         action: op.action || "", control: op.control || "", order: 1000 + n++ };
          } else if (op.op === "add-node") N[op.id] = { kind: op.kind || "screen", label: op.label, lv: o.oid };
          else if (op.op === "rename" && N[op.node]) { N[op.node].label = op.label; N[op.node].lv = o.oid; }
          else if (op.op === "build" && N[op.node]) {
            N[op.node].kind = op.kind || "screen";
            if (op.label) { N[op.node].label = op.label; N[op.node].lv = o.oid; }
          }
        });
      });
      function res(id) { var g = 0; while (alias[id] && g++ < 20) id = alias[id]; return id; }
      Object.keys(E).forEach(function (k) {
        var e = E[k], f = res(e.from), t = res(e.to);
        if (!N[f] || !N[t] || (f === t && e.from !== e.to)) { delete E[k]; return; }
        e.f = f; e.t = t;
      });
      /* the main path: from the start, the first unused main move out of each screen, until an end that works */
      var out = {};
      Object.keys(E).sort(function (a, b) { return E[a].order - E[b].order; }).forEach(function (k) { (out[E[k].f] = out[E[k].f] || []).push(k); });
      var start = res(M.start), cur = start, order = [], used = {};
      while (order.length < 200) {
        var nx = (out[cur] || []).filter(function (k) { return E[k].path === "main" && !used[k]; })[0];
        if (!nx) break;
        used[nx] = 1; order.push(nx); cur = E[nx].t;
        if (N[cur] && N[cur].kind === "end-ok") break;
      }
      var step = {}, pos = {};
      pos[start] = 0;
      order.forEach(function (k, i) { step[k] = i + 1; if (!(E[k].t in pos)) pos[E[k].t] = i + 1; });
      /* status: the worst open finding on each part — a fix closes one, an ease lowers it, a merge carries it along */
      var fixed = {}, ease = {}, cleared = {};
      opts.forEach(function (o) {
        (o.fixes || []).forEach(function (f) { fixed[f] = 1; });
        (o.clears || []).forEach(function (i) { cleared[i] = 1; });
        Object.keys(o.eases || {}).forEach(function (f) { ease[f] = Math.min(ease[f] == null ? 9 : ease[f], o.eases[f]); });
      });
      var open = M.findings.filter(function (f) { return !fixed[f.key]; }).map(function (f) {
        return { key: f.key, title: f.title, sev: Math.min(f.sev, ease[f.key] == null ? 9 : ease[f.key]), n: f.n, e: f.e };
      });
      var stN = {}, stE = {}, whyN = {}, whyE = {};
      function bump(st, why, id, lv, t) { (why[id] = why[id] || []).push(t); if (!st[id] || RANK[lv] > RANK[st[id]]) st[id] = lv; }
      open.forEach(function (f) {
        var lv = lvOf(f.sev);
        if (!lv) return;
        f.n.forEach(function (id) { var r = res(id); if (N[r]) bump(stN, whyN, r, lv, f.key + " " + f.title); });
        f.e.forEach(function (k) { if (E[k]) bump(stE, whyE, k, lv, f.key + " " + f.title); });
      });
      Object.keys(N).forEach(function (id) { N[id].st = N[id].kind === "missing" ? "none" : stN[id] || "ok"; N[id].why = (whyN[id] || []).join("; "); });
      Object.keys(E).forEach(function (k) {
        var e = E[k];
        e.st = e.path === "missing" || N[e.t].kind === "missing" ? "none" : stE[k] || "ok";
        e.why = (whyE[k] || []).join("; ");
      });
      var notice = M.notice.filter(function (x, i) {
        if (cleared[i + 1]) return false;
        if (!x.n.length && !x.e.length) return true;
        return x.n.some(function (id) { return N[res(id)]; }) || x.e.some(function (k) { return E[k]; });
      }).length;
      return { N: N, E: E, step: step, pos: pos, order: order, alias: alias, open: open,
               m: { steps: order.length, taps: order.reduce(function (s, k) { return s + E[k].taps; }, 0), notice: notice,
                    major: open.filter(function (f) { return f.sev >= 3; }).length,
                    minor: open.filter(function (f) { return f.sev === 2; }).length, states: Object.keys(N).length } };
    }

    var S0 = apply([]);
    /* what one option does on its own, against today: the marks, what it settles, and the parts it touches */
    function measure(o) {
      var S1 = apply([o]), fx = [], touch = {};
      var d = S1.m.steps - S0.m.steps, t = S1.m.taps - S0.m.taps;
      if (d) fx.push([d < 0 ? "less" : "more", "footprints", (d < 0 ? "removes " : "adds ") + plural(Math.abs(d), "step")]);
      if (t) fx.push([t < 0 ? "less" : "more", "pointer", t < 0 ? plural(-t, "tap") + " fewer" : plural(t, "tap") + " more"]);
      var added = {};
      (o.ops || []).forEach(function (op) { if (op.op === "add-edge" && op.control) added[op.control] = op; });
      (o.ops || []).forEach(function (op) {
        var e = op.edge ? M.edges[ek(op.edge)] : null, lab = function (id) { return (S1.N[id] || M.nodes[id] || {}).label || id; };
        if (op.op === "merge") fx.push(["merge", "git-merge", "folds " + q(M.nodes[op.node].label) + " into " + q(M.nodes[op.into].label)]);
        else if (op.op === "remove") fx.push(["less", "minus", ((M.nodes[op.node] || {}).kind || "").indexOf("end-") === 0 ? "removes the dead end " + q(M.nodes[op.node].label) : "removes " + q(M.nodes[op.node].label)]);
        else if (op.op === "add-node") fx.push(["more", "app-window", "adds a screen: " + q(op.label)]);
        else if (op.op === "build") fx.push(["more", "app-window", "builds " + q(op.label || M.nodes[op.node].label)]);
        else if (op.op === "add-edge" && op.control && o.ops.some(function (x) { return x.op === "remove-edge" && (M.edges[ek(x.edge)] || {}).control === op.control; }))
          fx.push(["merge", "git-merge", q(op.control) + " goes straight to " + q(lab(op.to))]);
        else if (op.op === "add-edge") fx.push(["more", "plus", op.control ? "adds a button: " + q(op.control) : "adds a move: " + q(op.action)]);
        else if (op.op === "remove-edge" && e && +e.taps && !added[e.control]) fx.push(["less", "minus", "removes an action: " + q(e.control || e.action)]);
        else if (op.op === "edit-edge" && e && op.control && op.control !== e.control)
          fx.push(["word", "pencil-line", e.control && e.path !== "missing" ? q(e.control) + " becomes " + q(op.control) : "adds a button: " + q(op.control)]);
      });
      /* a screen still there but no longer on the main path is one the person skips */
      Object.keys(S0.pos).forEach(function (id) {
        if (S1.N[id] && !(id in S1.pos) && S0.pos[id] > 0) fx.push(["less", "minus", "skips " + q(S1.N[id].label)]);
      });
      (o.effects || []).forEach(function (x) { fx.push([x.type === "rewords" ? "word" : "more", x.type === "rewords" ? "pencil-line" : "plus", x.label]); });
      if (!fx.length && o.key !== "today") fx.push(["word", "pencil-line", "changes words, not the graph"]);
      var set = [];
      (o.fixes || []).forEach(function (k) { var f = FIND[k]; if (f) set.push("fixes " + k + " (" + (SEV[f.sev] || "minor") + ")"); });
      Object.keys(o.eases || {}).forEach(function (k) { var f = FIND[k]; if (f) set.push("eases " + k + " from " + SEV[f.sev] + " to " + SEV[o.eases[k]]); });
      if ((o.clears || []).length) set.push("clears " + plural(o.clears.length, "thing") + " to notice");
      /* touched: parts that appear, go, or change label, kind, path or status */
      Object.keys(Object.assign({}, S0.N, S1.N)).forEach(function (id) {
        var a = S0.N[id], b = S1.N[id];
        if (!a || !b || a.lv !== b.lv || a.kind !== b.kind || a.st !== b.st) touch["n:" + id] = 1;
      });
      Object.keys(Object.assign({}, S0.E, S1.E)).forEach(function (k) {
        var a = S0.E[k], b = S1.E[k];
        if (a && (!b || a.f !== b.f || a.t !== b.t || a.path !== b.path || a.st !== b.st)) touch["e:" + k + "|" + a.f + "|" + a.t] = 1;
        if (b && (!a || a.f !== b.f || a.t !== b.t || a.path !== b.path || a.st !== b.st)) touch["e:" + k + "|" + b.f + "|" + b.t] = 1;
      });
      return { fx: fx, set: set, touch: touch };
    }
    var MEAS = {};
    Object.keys(ALL).forEach(function (oid) { MEAS[oid] = measure(ALL[oid]); });
    root.querySelectorAll(".cmp-fx[data-fx]").forEach(function (el) {
      var m = MEAS[el.getAttribute("data-fx")];
      if (!m) return;
      el.innerHTML = m.fx.map(function (x) {
        return '<span class="fx fx-' + x[0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + (M.icons[x[1]] || "") + "</svg>" +
          x[2].replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</span>";
      }).join("") + (m.set.length ? '<p class="cmp-set">' + m.set.join(" · ") + "</p>" : "");
    });

    /* the picks: every change on and every decision its recommended way, unless this reader saved others */
    function preset(kind) {
      var p = { on: {}, dec: {} };
      M.changes.forEach(function (c) { p.on[c.id] = kind !== "none"; });
      M.decisions.forEach(function (d) { p.dec[d.id] = kind === "rec" ? "rec" : kind === "none" ? "today" : (P && P.dec[d.id]) || "rec"; });
      return p;
    }
    var P = null;
    try { P = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (err) { P = null; }
    if (!P || !P.on || !P.dec) P = preset("rec");
    function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (err) {} }
    var view = "today", goes = true, SP = apply(chosen(P));
    var nodeEls = {}, edgeEls = [].slice.call(svg.querySelectorAll(".sg-edge"));
    svg.querySelectorAll(".sg-node").forEach(function (g) { nodeEls[g.getAttribute("data-node")] = g; });
    function tog(el, c, on) { el.classList.toggle(c, !!on); }

    function draw() {
      var S = view === "today" ? S0 : SP, ghost = view !== "today" && goes, prop = view !== "today";
      Object.keys(nodeEls).forEach(function (id) {
        var g = nodeEls[id], n = S.N[id], n0 = S0.N[id], gone = !n && ghost && !!n0, x = n || n0;
        tog(g, "cmp-off", !n && !gone); tog(g, "cmp-gone", gone);
        if (!x) return;
        Object.keys(RANK).forEach(function (lv) { tog(g, "st-" + lv, x.st === lv); });
        KINDS.forEach(function (k) { tog(g, "sg-" + k, x.kind === k); });
        tog(g, "sg-on", n && id in S.pos);
        tog(g, "cmp-new", prop && n && !n0);
        tog(g, "cmp-ren", prop && n && n0 && n.lv !== n0.lv);
        var lvs = [].slice.call(g.querySelectorAll(".sg-lv")), hit = lvs.filter(function (l) { return l.getAttribute("data-lv") === x.lv; })[0] || lvs[0];
        lvs.forEach(function (l) { tog(l, "cmp-off", l !== hit); });
        var num = g.querySelector(".sg-num");
        if (num) num.textContent = n && S.pos[id] > 0 ? S.pos[id] : "";
        g.querySelector("title").textContent = x.label + " · " + (gone ? "goes" : WORD[x.st] + (x.why ? ": " + x.why : ""));
      });
      edgeEls.forEach(function (g) {
        var k = g.getAttribute("data-edge"), f = g.getAttribute("data-from"), t = g.getAttribute("data-to");
        var e = S.E[k], here = !!e && e.f === f && e.t === t, e0 = S0.E[k], was = !!e0 && e0.f === f && e0.t === t;
        var gone = !here && ghost && was, x = here ? e : e0;
        tog(g, "cmp-off", !here && !gone); tog(g, "cmp-gone", gone);
        if (!x) return;
        PATHS.forEach(function (p) { tog(g, "sg-" + p, x.path === p); });
        g.querySelector(".sg-line").setAttribute("marker-end", "url(#sg-arrow-" + x.path + "-" + uid + ")");
        tog(g, "sg-main", here && S.step[k]);
        Object.keys(RANK).forEach(function (lv) { tog(g, "st-" + lv, x.st === lv); });
        tog(g, "cmp-new", prop && here && (!was || e0.path !== e.path));
        g.setAttribute("data-step", (here && S.step[k]) || 0);
        g.querySelector("title").textContent = (here && S.step[k] ? "Step " + S.step[k] + ": " : x.path + ": ") +
          (S.N[x.f] || S0.N[x.f]).label + " → " + (S.N[x.t] || S0.N[x.t]).label + " — " + (x.control || x.action) +
          (gone ? " · goes" : x.st !== "ok" ? " · " + WORD[x.st] + (x.why ? ": " + x.why : "") : "");
      });
      var c = { ok: 0, warn: 0, bad: 0, none: 0 };
      Object.keys(S.N).forEach(function (id) { c[S.N[id].st]++; });
      root.querySelectorAll("[data-c]").forEach(function (el) {
        var k = el.getAttribute("data-c");
        el.hidden = !c[k]; el.querySelector("b").textContent = c[k];
      });
      var cs = root.querySelector("[data-cs]");
      if (cs) cs.textContent = S.m.states;
      root.querySelectorAll(".cmp-m").forEach(function (el) {
        var k = el.getAttribute("data-m"), a = S0.m[k], b = SP.m[k], dd = b - a;
        el.querySelector(".v").textContent = b;
        el.querySelector(".was").textContent = dd ? (dd < 0 ? "−" + -dd : "+" + dd) + " · was " + a : "as today";
        tog(el, "less", dd < 0); tog(el, "more", dd > 0);
      });
    }
    function sync() {
      root.querySelectorAll("input[data-ch]").forEach(function (i) { i.checked = !!P.on[i.value]; tog(i.closest(".cmp-o"), "off", !i.checked); });
      root.querySelectorAll("input[data-dec]").forEach(function (i) {
        i.checked = (P.dec[i.getAttribute("data-dec")] || "today") === i.value;
        tog(i.closest(".cmp-o"), "off", !i.checked);
      });
      SP = apply(chosen(P));
      draw();
    }
    root.addEventListener("change", function (ev) {
      var i = ev.target;
      if (i.matches("input[data-ch]")) P.on[i.value] = i.checked;
      else if (i.matches("input[data-dec]")) P.dec[i.getAttribute("data-dec")] = i.value;
      else if (i.closest(".cmp-goes")) { goes = i.checked; draw(); return; }
      else return;
      save(); sync();
    });
    root.querySelectorAll("[data-view]").forEach(function (b) {
      b.addEventListener("click", function () {
        view = b.getAttribute("data-view");
        root.querySelectorAll("[data-view]").forEach(function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false"); });
        draw();
      });
    });
    root.querySelectorAll("[data-preset]").forEach(function (b) {
      b.addEventListener("click", function () { P = preset(b.getAttribute("data-preset")); save(); sync(); });
    });
    /* hovering an option lights the parts it touches and dims the rest */
    function light(oid) {
      var t = oid ? MEAS[oid].touch : null;
      tog(svg, "cmp-hl-on", !!t);
      Object.keys(nodeEls).forEach(function (id) { tog(nodeEls[id], "cmp-hl", t && t["n:" + id]); });
      edgeEls.forEach(function (g) {
        tog(g, "cmp-hl", t && t["e:" + g.getAttribute("data-edge") + "|" + g.getAttribute("data-from") + "|" + g.getAttribute("data-to")]);
      });
    }
    root.querySelectorAll(".cmp-o[data-opt]").forEach(function (el) {
      var oid = el.getAttribute("data-opt");
      el.addEventListener("mouseenter", function () { light(oid); });
      el.addEventListener("mouseleave", function () { light(null); });
      el.addEventListener("focusin", function () { light(oid); });
      el.addEventListener("focusout", function () { light(null); });
    });
    /* copy my picks: plain words, to paste back into the conversation */
    var cp = root.querySelector("[data-copy]");
    if (cp) cp.addEventListener("click", function () {
      var on = M.changes.filter(function (c) { return P.on[c.id]; }), off = M.changes.filter(function (c) { return !P.on[c.id]; });
      var lines = [M.fid + " · " + M.title + " — my picks"];
      M.decisions.forEach(function (d) { lines.push(d.q + " → " + ALL[d.id + ":" + (P.dec[d.id] || "today")].label); });
      lines.push("On: " + (on.map(function (c) { return c.title; }).join("; ") || "none"));
      lines.push("Off: " + (off.map(function (c) { return c.title; }).join("; ") || "none"));
      lines.push("Result: " + SP.m.steps + " steps (today " + S0.m.steps + "), " + SP.m.taps + " taps (today " + S0.m.taps + "), " +
        SP.m.notice + " to notice (today " + S0.m.notice + "), " + SP.m.major + " major and " + SP.m.minor + " minor findings open (today " +
        S0.m.major + " and " + S0.m.minor + ").");
      var text = lines.join("\n"), lab = cp.querySelector("span");
      function done(ok) { lab.textContent = ok ? "Copied" : "Copy failed"; setTimeout(function () { lab.textContent = "Copy my picks"; }, 1600); }
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "absolute"; ta.style.left = "-9999px";
        document.body.appendChild(ta); ta.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (err) {}
        ta.remove(); done(ok);
      }
      try { navigator.clipboard.writeText(text).then(function () { done(true); }, fallback); } catch (err) { fallback(); }
    });
    root.__cmp = { apply: apply, chosen: chosen, picks: function () { return P; }, S0: S0, measure: MEAS };
    sync();
  });
"""
JS_TAIL = "})();\n"
PAGE_JS = JS_HEAD + JS_WALK + JS_LINK + JS_CMP + JS_TAIL


def add_costs(svg: str, flow: dict, w: dict) -> str:
    """Stamp each main edge with its cost so the walker's tally can add as it goes."""
    for i in w["order"]:
        e = flow["edges"][i]
        marks = w["marks"].get(f'{e["from"]}>{e["to"]}', [])
        n_to = len(w["marks"].get(e["to"], []))
        cost = json.dumps({"t": int(e.get("taps") or 0), "f": int(e.get("fields") or 0), "s": round(float(e.get("wait_s") or 0)),
                           "n": len(marks) + n_to}, separators=(",", ":"))
        svg = svg.replace(f'data-edge="{i}" data-step="{w["step"][i]}"', f'data-edge="{i}" data-step="{w["step"][i]}" data-cost=\'{cost}\'', 1)
    return svg


def wrap_page(title: str, description: str, inner: str) -> str:
    css, cog_html, cog_js = NB.chrome_blocks()
    zoom = '<dialog class="zoom" id="zoom" aria-label="Enlarged image"><img alt=""></dialog>'
    return (f'<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
            f'<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="color-scheme" content="light dark">\n'
            f'<meta name="description" content="{esc(description)}">\n<title>{esc(title)}</title>\n'
            f"<style>{css}\n{PAGE_CSS}\n{EXTRA_CSS}</style>\n</head>\n<body>\n<main class=\"artifact-page\">{inner}</main>\n{zoom}\n{cog_html}\n"
            f"<script>\n{cog_js}\n{PAGE_JS}\n</script>\n</body>\n</html>\n")


def flow_page(fid: str, flow: dict, ev: dict | None, rubric: dict | None, order: list, flows: dict) -> tuple[str, dict]:
    ops = klm_ops(rubric)
    crit_names = {c["id"]: c["name"] for c in (rubric or {}).get("criteria", [])}
    status = status_map(flow, ev)
    stage, info = diagram(flow, fid, f'{flow["title"]}, as it stands. The numbered steps run down the middle; '
                          f'each screen\'s other exits sit beside it: ↑ back up the path, ↓ ahead on it, → off it. '
                          f'Each box and move carries its status mark. Hover a step, or a row below, to light the other.',
                          status=status)
    secs = klm_seconds(flow, info, ops)
    guide = flow.get("guide", "")
    head = (f'<header><p class="kicker">{esc(PRODUCT)} · UX review · {esc(fid)}</p><h1>{esc(flow["title"])}</h1>'
            f'<p class="lead"><b>Goal:</b> {esc(flow.get("goal"))} <b>Starts:</b> {esc(start_label(flow))}</p>'
            f'<div class="meta"><span>{ic("user", 14)}{esc(flow.get("actor", "user"))}</span>'
            + guide_link(guide)
            + f'<a href="yardstick.html">{ic("ruler", 14)}the yardstick</a></div>'
            + (f'<p class="verdict">{esc(ev["verdict"])}</p>' if ev and ev.get("verdict") else "") + "</header>")
    parts = [head]
    flow_sec = tiles(info, secs) + legend() + stage + step_table(flow, info, status) + other_paths(flow, info)
    if flow.get("device_notes"):
        flow_sec += f'<p class="muted">{ic("panel-left", 14)} <b>On a phone:</b> {esc(flow["device_notes"])}</p>'
    parts.append(sec(1, "route", "The flow as it stands", flow_sec, "flow", f'{info["steps"]} steps'))
    cchanges, cdecs = compare_options(ev)
    if cchanges or cdecs:
        sgb, gi = compare_block(fid, flow, ev, status, f"{fid}g", cchanges, cdecs)
    else:
        sgb, gi = states_block(flow, f"{fid}g", status)
    parts.append(sec(8, "graph", "Every state, as a graph", sgb, "states", f'{gi["states"]} states'))
    dec = decisions_block(fid, flow, info, ev)
    if dec:
        parts.append(sec(7, "flag", "Decisions to settle", dec, "decide", f'{len(ev["decisions"])} to settle'))
    parts.append(sec(2, "eye", "What the person has to notice", noticing_list(flow), "notice", f'{info["noticing"]} items'))
    if ev:
        fs = sorted(ev.get("findings", []), key=lambda f: -int(f.get("severity", 0)))
        parts.append(sec(3, "gavel", "Against the yardstick", finding_index(fs) + '<div class="findings">' + "".join(finding_card(f, crit_names, where_text(flow, info, f.get("where", ""))) for f in fs) + "</div>"
                         if fs else '<p class="muted">No finding survived verification.</p>', "findings", f"{len(fs)} findings"))
        parts.append(sec(4, "bar-chart", "How other apps do it", bench_block(ev.get("benchmark"), info["taps"]), "bench"))
        lean = ev.get("lean") or {}
        if lean.get("flow"):
            lstage, linfo = diagram(lean["flow"], f"{fid}L", "A leaner flow, proposed. Same marks as above.", full_map=False)
            lsecs = klm_seconds(lean["flow"], linfo, ops)
            changes = "".join(change_item(c, crit_names) for c in lean.get("changes", []))
            parts.append(sec(5, "spline", "A leaner flow", f'<p>{esc(lean.get("summary", ""))}</p>{delta(info, linfo, secs, lsecs)}'
                             f'<ol class="changes">{changes}</ol>{lstage}', "lean"))
    parts.append(sec(6, "archive", "Earlier audits", prior_list(flow), "prior", f'{len(flow.get("prior", []))} on record'))
    k = order.index(fid)
    prev_ = order[k - 1] if k > 0 else None
    next_ = order[k + 1] if k + 1 < len(order) else None
    pager = '<nav class="pager">' + (f'<a href="{page_file(prev_, flows.get(prev_))}">← {esc(flows[prev_]["title"]) if prev_ in flows else prev_}</a>' if prev_ else "<span></span>") \
        + (f'<a href="{page_file(next_, flows.get(next_))}">{esc(flows[next_]["title"]) if next_ in flows else next_} →</a>' if next_ else "") + "</nav>"
    parts.append(pager)
    info["pager"] = pager
    desc = f'{flow["title"]}: the flow as it stands, {info["taps"]} taps over {info["steps"]} steps, measured against usability standards and other apps.'
    return wrap_page(f'{flow["title"]} · {PRODUCT} UX', desc, "".join(parts)), {**info, "seconds": secs}


# ── the narrated build: a flow page read aloud (gabe-artifact recorded engine, H7 — built only where asked) ──────
# ux/narrated/<fid>/ holds narration.json (sections + "ux": the map's crops and beats) and txt/<clip>.txt (the scripts);
# this builder writes body.html, page.css and page.js beside them, and narrate-build.py makes the page once
# gabe-voice (voice.py record) has recorded every clip. The map is too tall to stay on screen while the voice walks it, so it is cut
# into crops of a few rows each; each crop is its own figure, and the beats step all of them.
NB_TOOL = SKILL / "tools/narrate-build.py"
NARR_CSS = r"""
.cmp-panel { top: 84px; max-height: calc(100vh - 100px); }
svg.fm.fm-crop { overflow: hidden; }
.fig .fm-stage { padding: 10px; }
.fig[data-step] .fm [data-k][data-at="now"] { filter: drop-shadow(0 0 5px color-mix(in srgb, var(--accent) 75%, transparent)); }
.fig[data-step] .fm [data-k][data-at="now"] .fm-shape, .fig[data-step] .fm [data-k][data-at="now"] > .fm-lbg { stroke-width: 3; }
.stmarks { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px 12px; }
.stmarks .sk { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 999px; border: 1px solid var(--rule);
  background: var(--card); font-size: var(--fs-sm); }
.stmarks .sk b { font-variant-numeric: tabular-nums; }
.fig[data-step] .sk[data-at="now"], .fig[data-step] .decide[data-at="now"], .fig[data-step] .notice li[data-at="now"],
.fig[data-step] .findex li[data-at="now"], .fig[data-step] .bar[data-at="now"], .fig[data-step] .db[data-at="now"],
.fig[data-step] .priors li[data-at="now"] { box-shadow: 0 0 0 2px var(--accent); border-radius: var(--radius); }
.fig .findex { margin: 0; } .fig .bars, .fig .dumb { max-width: none; }
.detail { display: flex; flex-direction: column; gap: 14px; margin-top: 8px; }
"""


def keyed_spine(svg: str, flow: dict, info: dict, beats: list) -> str:
    """data-k on every screen, move and side exit of a spine, from the beats: a step's move and the screen it reaches take
    the beat holding that step (the start takes step 1's); a side exit takes the beat that names it, else its screen's."""
    step_k = {s: b["k"] for b in beats if b.get("steps") for s in range(b["steps"][0], b["steps"][1] + 1)}
    first = min(step_k.values())
    by_pair = {}
    for i, e in enumerate(flow["edges"]):
        by_pair.setdefault(f'{e["from"]}>{e["to"]}', i)
    exit_k = {by_pair[q]: b["k"] for b in beats for q in b.get("exits", []) if q in by_pair}
    pos_k = {p: step_k.get(max(p, 1), first) for p in range(len(info["path_nodes"]))}
    node_k: dict = {}
    for p, nid in enumerate(info["path_nodes"]):
        node_k.setdefault(nid, pos_k[p])
    svg = re.sub(r'data-node="[^"]+" data-pos="(-?\d+)"', lambda m: f'{m.group(0)} data-k="{pos_k.get(int(m.group(1)), first)}"', svg)

    def edge(m):
        i, st = int(m.group(1)), int(m.group(2))
        k = step_k.get(st, first) if st else exit_k.get(i, node_k.get(flow["edges"][i]["from"], first))
        return f'{m.group(0)} data-k="{k}"'
    return re.sub(r'data-edge="(\d+)" data-step="(\d+)"', edge, svg)


def keyed_states(svg: str, flow: dict, status: dict) -> str:
    """data-k on the state graph, five beats: 1 the main path · 2 the side screens · 3 the failures and ways out ·
    4 what is not built · 5 (again) every node and move a finding marks."""
    onp = set(flowmap.walk(flow)["path_nodes"])
    N = {n["id"]: n for n in flow["nodes"]}
    bad = lambda st: 5 if st and st[0] in ("warn", "bad") else None

    def node(m):
        nid, kind = m.group(1), N[m.group(1)]["kind"]
        k = 1 if nid in onp else 4 if kind == "missing" else 3 if kind in ("end-fail", "end-quit") else 2
        return m.group(0) + ' data-k="' + " ".join(str(x) for x in (k, bad(status["n"].get(nid))) if x) + '"'

    def edge(m):
        i, stp = int(m.group(1)), int(m.group(2))
        e, to = flow["edges"][int(m.group(1))], N[flow["edges"][int(m.group(1))]["to"]]["kind"]
        k = 1 if stp else 4 if e["path"] == "missing" or to == "missing" else 3 if e["path"] == "error" or to in ("end-fail", "end-quit") else 2
        return m.group(0) + ' data-k="' + " ".join(str(x) for x in (k, bad(status["e"].get(i))) if x) + '"'
    svg = re.sub(r'data-node="([^"]+)" data-pos="-?\d+"', node, svg)
    return re.sub(r'data-edge="(\d+)" data-step="(\d+)"', edge, svg)


def crop_spine(svg: str, info: dict, a: int, b: int) -> str:
    """Rows a..b of a spine: the viewBox cut just above row a's incoming move and just below row b."""
    rows, labels, last = info["rows_y"], info["label_y"], len(info["rows_y"]) - 1
    y0 = 0.0 if a == 0 else max(0.0, min(labels[a - 1][0], rows[a][0]) - 6)
    y1 = info["H"] if b >= last else rows[b][1] + 6
    svg = re.sub(r'viewBox="0 0 (\d+) \d+"', lambda m: f'viewBox="0 {y0:.0f} {m.group(1)} {y1 - y0:.0f}"', svg, count=1)
    return svg.replace('class="fm fm-spine"', 'class="fm fm-spine fm-crop"', 1)


def keyed_list(html_: str, tag: str, ks: list) -> str:
    """data-k on each <tag …> in order."""
    it = iter(ks)
    return re.sub(rf"<{tag}(?=[\s>])", lambda m: f'<{tag} data-k="{next(it)}"', html_)


def tally_text(flow: dict, w: dict) -> str:
    n = sum(len(w["marks"].get(f'{flow["edges"][i]["from"]}>{flow["edges"][i]["to"]}', [])) + len(w["marks"].get(flow["edges"][i]["to"], []))
            for i in w["order"])
    return (f'All {w["steps"]} steps · {w["taps"]} taps · {w["fields"]} {"field" if w["fields"] == 1 else "fields"}'
            + (f' · ~{w["wait_s"]}s waiting' if w["wait_s"] else "") + (f" · {n} to notice" if n else ""))


def narrated_body(fid: str, flow: dict, ev: dict | None, rubric: dict | None, cfg: dict, pager: str) -> str:
    ux = cfg["ux"]
    ops = klm_ops(rubric)
    crit_names = {c["id"]: c["name"] for c in (rubric or {}).get("criteria", [])}
    status = status_map(flow, ev)
    _, info = flowmap.render_spine(flow, fid, status)
    secs = klm_seconds(flow, info, ops)
    byid = {s["id"]: s for s in cfg["sections"]}

    def fig(bid: str, inner: str, cap: str, wide: bool = False) -> str:
        return (f'<!-- fig:{bid} -->\n<div class="widget panel{" wide" if wide else ""}">{inner}</div>\n'
                f'<figcaption>{cap}</figcaption>\n<!-- /fig -->\n')

    def section(n: int, sid: str, icon_name: str, count: str, figs: str, detail: str = "") -> str:
        s = byid[sid]
        tail = f'<span class="n">{esc(count)}</span>' if count else ""
        return (f'<section class="sec" data-sec="{n}" id="{sid}"><div class="sec-head"><h2>{ic(icon_name)}{esc(s["title"])}</h2>{tail}</div>\n'
                + "{{LISTEN:" + s["clip"] + ":" + s.get("listen", "Listen") + "}}\n{{TX:" + s["clip"] + "}}\n" + figs
                + (f'<div class="wide detail">{detail}</div>\n' if detail else "") + "{{NEXT:" + sid + "}}\n</section>\n")

    guide = flow.get("guide", "")
    head = (f'<header><p class="kicker">{esc(PRODUCT)} · UX review · {esc(fid)} · narrated</p><h1>{esc(flow["title"])}</h1>'
            f'<p class="lead"><b>Goal:</b> {esc(flow.get("goal"))} <b>Starts:</b> {esc(start_label(flow))}</p>'
            f'<div class="meta"><span>{ic("user", 14)}{esc(flow.get("actor", "user"))}</span><span>{ic("headphones", 14)}' + "{{RUNTIME}}"
            + ' of narration</span>'
            + guide_link(guide)
            + f'<a href="yardstick.html">{ic("ruler", 14)}the yardstick</a></div>'
            + (f'<p class="verdict">{esc(ev["verdict"])}</p>' if ev and ev.get("verdict") else "")
            + f'<div class="wide">{tiles(info, secs)}</div>'
            + '<p class="muted">Press play in the bar above, or read down the page. The map lights the part the voice is naming; '
              'stop, and it shows whole.</p></header>\n')
    out = ['<div class="artifact-page">\n', head]

    # 1 · the flow: the marks, then the map in crops, every crop keyed to the beats
    c = {k: 0 for k in ST_COUNT}
    for level, _ in status["e"].values():
        c[level] += 1
    marks = "".join(f'<span class="sk" data-k="{i}">{st_svg(k, 16)}<b>{c[k]}</b> {ST_COUNT[k]}</span>'
                    for i, k in enumerate(ST_COUNT, 1))
    figs = fig("marks", f'<div class="stmarks">{marks}</div>',
               "<b>One mark on every box and move</b> — read from the verified findings: a major finding is not working, a minor one a warning.")
    for j, mp in enumerate(ux["maps"]):
        svg, _ = flowmap.render_spine(flow, f'{fid}{mp["id"]}', status)
        svg = crop_spine(keyed_spine(svg, flow, info, ux["beats"]), info, *mp["pos"])
        bar = f'<div class="fm-bar"><span class="fm-tally">{esc(tally_text(flow, info))}</span></div>' if j == 0 else ""
        figs += fig(mp["id"], f'<div class="fm-stage">{bar}<div class="fm-wrap">{svg}</div></div>', mp["cap"], wide=True)
    fold = ""
    if len(flow["nodes"]) > len(info["path_nodes"]):
        msvg, _ = flowmap.render(flow, f"{fid}m")
        fold = (f'<details class="fullmap"><summary>{ic("split", 15)}Every path: {len(flow["nodes"])} screens and states, '
                f'{len(flow["edges"])} moves, including the exits from screens off the main path</summary>'
                f'<div class="fm-wrap">{msvg}</div></details>')
    detail = legend() + step_table(flow, info, status) + other_paths(flow, info) + fold
    if flow.get("device_notes"):
        detail += f'<p class="muted">{ic("panel-left", 14)} <b>On a phone:</b> {esc(flow["device_notes"])}</p>'
    out.append(section(1, "flow", "route", f'{info["steps"]} steps', figs, detail))

    # 1b · every state as a graph
    if "states" in byid:
        sgb, gi = states_block(flow, f"{fid}g", status, keyed=lambda svg: keyed_states(svg, flow, status))
        key, rest = sgb.split('<div class="fm-wrap sg-wrap">', 1)
        graph, cap = rest.rsplit('</div><p class="cap">', 1)
        out.append(section(8, "states", "graph", f'{gi["states"]} states',
                           fig("states", f'{key}<div class="fm-wrap sg-wrap">{graph}</div>', "<b>Every state, one node each</b> — " + cap.removesuffix("</p>"), wide=True)))

    # 2 · the decisions
    decs = (ev or {}).get("decisions") or []
    if "decide" in byid and decs:
        dec = keyed_list(decisions_block(fid, flow, info, ev), "article", list(range(1, len(decs) + 1)))
        out.append(section(7, "decide", "flag", f"{len(decs)} to settle", fig("decide", dec, "<b>The choices this flow waits on</b> — each with the recommended way, the other way, and what each changes.")))

    # 3 · what the person has to notice: the high-risk items, keyed; the whole list below
    if "notice" in byid:
        hi = [n for n in flow.get("noticing", []) if n.get("risk") == "high"]
        lis = "".join(f'<li data-k="{i}"><span class="num">{ic("eye", 13)}{flow["noticing"].index(n) + 1}</span>'
                      f'<span class="tag sev3">high risk</span><p>{esc(n.get("what"))}</p></li>' for i, n in enumerate(hi, 1))
        out.append(section(2, "notice", "eye", f'{info["noticing"]} items',
                           fig("notice-hi", f'<ol class="notice">{lis}</ol>', f"<b>The {len(hi)} high-risk ones</b> — numbered as in the full list below."),
                           noticing_list(flow)))

    # 4 · the findings: each major its own beat, the minors one together; the cards below
    if ev and "findings" in byid:
        fs = sorted(ev.get("findings", []), key=lambda f: -int(f.get("severity", 0)))
        nmaj = sum(1 for f in fs if int(f.get("severity", 0)) >= 3)
        ks = [i + 1 if int(f.get("severity", 0)) >= 3 else nmaj + 1 for i, f in enumerate(fs)]
        out.append(section(3, "findings", "gavel", f"{len(fs)} findings",
                           fig("findex", keyed_list(finding_index(fs), "li", ks), "<b>Every finding, worst first</b> — the number is the severity; each links to its card below."),
                           '<div class="findings">' + "".join(finding_card(f, crit_names, where_text(flow, info, f.get("where", ""))) for f in fs) + "</div>"))

    # 5 · other apps
    b = (ev or {}).get("benchmark")
    if b and b.get("rows") and "bench" in byid:
        out.append(section(4, "bench", "bar-chart", "",
                           fig("bench", bench_bars(b, info["taps"], keyed=True), f"<b>Taps on the main path</b>, {esc(PRODUCT)} against each app whose steps could be counted."),
                           re.sub(r'<div class="bars".*?</div></div>', "", bench_block(b, info["taps"]), count=1, flags=re.S)))

    # 6 · the leaner flow
    lean = (ev or {}).get("lean") or {}
    if lean.get("flow") and "lean" in byid:
        lstage, linfo = diagram(lean["flow"], f"{fid}L", "A leaner flow, proposed. Same marks as above.", full_map=False)
        lstage = lstage.replace(f' data-fx="flow-{fid}L"', "").replace(
            re.search(r'<button class="btn fm-replay".*?</button>', lstage, re.S).group(0), "")
        lsecs = klm_seconds(lean["flow"], linfo, ops)
        dl = keyed_list(delta(info, linfo, secs, lsecs), 'div class="db"', [1, 2, 2, 3, 3, 4])
        changes = "".join(change_item(x, crit_names) for x in lean.get("changes", []))
        figs = fig("lean", dl, "<b>Now against leaner</b> — the open dot is the flow today, the filled one the proposal.")
        cchanges, cdecs = compare_options(ev)
        if cchanges or cdecs:
            cmp, _ = compare_block(fid, flow, ev, status, f"{fid}c", cchanges, cdecs, with_cap=False)
            figs += fig("cmp", cmp, "<b>Try the changes on the state graph</b> — switch each change on or off and pick a way for each "
                        "decision; the counts and the graph follow. Today shows it as it stands, With your picks after them: new and "
                        "changed parts in the accent colour, what goes dimmed and struck through. Hover a change to light what it touches.", wide=True)
        out.append(section(5, "lean", "spline", "", figs, f'<p>{esc(lean.get("summary", ""))}</p><ol class="changes">{changes}</ol>{lstage}'))

    # 7 · earlier audits
    if "prior" in byid:
        order_k = {"fixed": 1, "still-true": 2, "changed": 3, "unclear": 3}
        pl = keyed_list(prior_list(flow), "li", [order_k.get(x.get("status"), 3) for x in flow.get("prior", [])])
        out.append(section(6, "prior", "archive", f'{len(flow.get("prior", []))} on record',
                           fig("prior", pl, "<b>Every earlier finding on this flow</b> — fixed, still true, or changed, each checked against the code today.")))
    out.append(pager + "\n</div>\n")
    return "".join(out)


def build_narrated(fid: str, flow: dict, ev: dict | None, rubric: dict | None, pager: str) -> bool:
    """Writes the work dir's generated files; builds the page over the plain one once every clip is recorded."""
    wd = NARR / fid
    if not (wd / "narration.json").exists():
        return False
    cfg = json.loads((wd / "narration.json").read_text())
    (wd / "body.html").write_text(narrated_body(fid, flow, ev, rubric, cfg, pager))
    (wd / "page.css").write_text(PAGE_CSS + EXTRA_CSS + NARR_CSS)
    (wd / "page.js").write_text(JS_HEAD + JS_LINK + JS_CMP + JS_TAIL)
    missing = [s["clip"] for s in cfg["sections"] if not (wd / "mp3" / f'{s["clip"]}.mp3').exists()]
    if missing:
        print(f"..  {fid} narrated: not recorded yet ({', '.join(missing)}) — record with gabe-voice: voice.py record {wd}, then rebuild")
        return False
    out = UX / page_file(fid, flow)
    r = subprocess.run([sys.executable, str(NB_TOOL), str(wd), "-o", str(out)], capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"narrate-build failed for {fid}:\n{r.stdout}{r.stderr}")
    print(f"OK  {out.name} · narrated · " + " · ".join(ln.strip() for ln in r.stdout.splitlines() if ln.strip())[:300])
    return True


# ── the overview, the yardstick, the hub ─────────────────────────────────────────────────────────────────
def sev_counts(ev: dict | None) -> list[int]:
    c = [0] * 5
    for f in (ev or {}).get("findings", []):
        c[max(0, min(4, int(f.get("severity", 0))))] += 1
    return c


def best_bench(ev: dict | None) -> tuple[str, int] | None:
    rows = [r for r in ((ev or {}).get("benchmark") or {}).get("rows", []) if isinstance(r.get("taps"), int)]
    if not rows:
        return None
    r = min(rows, key=lambda r: r["taps"])
    return r["app"], r["taps"]


def scorecard(order: list, flows: dict, stats: dict, evals: dict) -> str:
    rows = []
    for fid in order:
        f, m, ev = flows[fid], stats[fid], evals.get(fid)
        sc = sev_counts(ev)
        bb = best_bench(ev)
        lean = m.get("lean_taps")
        sevs = "".join(f'<span class="sv sev{k}" title="{SEV[k][0]}">{sc[k]}</span>' for k in (4, 3, 2))
        hi = f' <span class="hi">{m["noticing_high"]} high</span>' if m["noticing_high"] else ""
        ls = f' → ~{m["lean_s"]}s' if m.get("lean_s") is not None else ""
        rows.append(
            f'<tr><td><a href="{page_file(fid, f)}"><b>{esc(fid)}</b> {esc(f["title"])}</a></td>'
            f'<td class="num">{m["steps"]}</td><td class="num">{m["taps"]}</td><td class="num">{m["fields"]}</td>'
            f'<td class="num">{m["wait_s"]}s</td><td class="num">{m["unlabeled"]}</td>'
            f'<td class="num">{m["noticing"]}{hi}</td><td class="num">~{m["seconds"]}s{ls}</td>'
            f'<td class="num">{f"{lean}" if lean is not None else "—"}</td>'
            f'<td class="best">{esc(re.sub(r"\s*\(.*$", "", bb[0])) + " · " + str(bb[1]) if bb else "—"}</td>'
            f'<td class="sevs">{sevs}</td></tr>')
    return ('<div class="tbl-wrap"><table class="score"><thead><tr><th>Flow</th><th>Steps</th><th>Taps</th><th>Fields</th><th>Waiting</th>'
            '<th>No word on it</th><th>To notice</th><th>Time (KLM) now → leaner</th><th>Leaner taps</th><th>Fewest taps elsewhere</th>'
            '<th title="findings by severity: catastrophe · major · minor">Findings 4 · 3 · 2</th></tr></thead><tbody>'
            + "".join(rows) + "</tbody></table></div>")


def taps_chart(order: list, flows: dict, stats: dict, evals: dict) -> str:
    """One row per flow: taps now, leaner, and the fewest any benchmarked app needs — a dot plot on one scale."""
    top = 1
    for fid in order:
        m, bb = stats[fid], best_bench(evals.get(fid))
        top = max(top, m["taps"], m.get("lean_taps") or 0, bb[1] if bb else 0)
    rows = []
    for fid in order:
        m, bb = stats[fid], best_bench(evals.get(fid))
        pts = [("a", m["taps"], "now")]
        if m.get("lean_taps") is not None:
            pts.append(("b", m["lean_taps"], "leaner"))
        if bb:
            pts.append(("c", bb[1], bb[0]))
        lo, hi = min(v for _, v, _ in pts), max(v for _, v, _ in pts)
        dots = "".join(f'<i class="{c}" style="left:{v / top * 100:.1f}%" title="{esc(t)}: {v}"></i>' for c, v, t in pts)
        rows.append(f'<div class="db"><span class="dl"><a href="{page_file(fid, flows[fid])}">{esc(fid)} {esc(flows[fid]["title"])}</a></span>'
                    f'<span class="dt"><i class="ln" style="left:{lo / top * 100:.1f}%;width:{(hi - lo) / top * 100:.1f}%"></i>{dots}</span>'
                    f'<b>{" · ".join(str(v) for _, v, _ in pts)}</b></div>')
    return ('<div class="dumb wide" role="img" aria-label="Taps per flow: now, the leaner flow, and the fewest any benchmarked app needs">'
            f'<div class="dkey"><span><i class="a"></i>{esc(PRODUCT)} now</span><span><i class="b"></i>leaner flow</span>'
            '<span><i class="c"></i>fewest taps in another app</span></div>' + "".join(rows) + "</div>")


def pattern_cards(syn: dict | None, flows: dict) -> str:
    if not syn or not syn.get("patterns"):
        return '<p class="muted">The cross-flow synthesis has not run yet.</p>'
    out = []
    for pt in syn["patterns"]:
        links = " ".join(f'<a class="chip" href="{page_file(f, flows.get(f))}#findings">{esc(f)}</a>' for f in pt.get("flows", []) if f in flows)
        crit = " ".join(f'<a class="chip" href="yardstick.html#{esc(c)}">{esc(c)}</a>' for c in pt.get("criteria", []))
        out.append(f'<article class="finding"><header><h3>{esc(pt.get("title"))}</h3><span class="where">{len(pt.get("flows", []))} flows</span></header>'
                   f'<p>{esc(pt.get("what"))}</p><div class="chips">{links}</div><div class="chips">{crit}</div>'
                   f'<p class="fix"><b>{ic("route", 14)}Fix once</b> {esc(pt.get("fix"))} <span class="effort">effort {esc(pt.get("effort", "?"))}</span></p></article>')
    return '<div class="findings">' + "".join(out) + "</div>"


def priority_list(syn: dict | None, flows: dict) -> str:
    if not syn or not syn.get("priorities"):
        return '<p class="muted">The cross-flow synthesis has not run yet.</p>'
    lis = []
    for pr in sorted(syn["priorities"], key=lambda r: r.get("rank", 99)):
        links = " ".join(f'<a class="chip" href="{page_file(f, flows.get(f))}#findings">{esc(f)}</a>' for f in pr.get("flows", []) if f in flows)
        lis.append(f'<li><div><b>{esc(pr.get("title"))}</b> <span class="effort">effort {esc(pr.get("effort", "?"))}</span></div>'
                   f'<p>{esc(pr.get("why"))}</p>' + (f'<p class="saves">{esc(pr["saves"])}</p>' if pr.get("saves") else "")
                   + f'<div class="chips">{links}</div></li>')
    return f'<ol class="prio">{"".join(lis)}</ol>'


def sev_chart(order: list, flows: dict, evals: dict) -> str:
    top = max([sum(sev_counts(evals.get(f))) for f in order] + [1])
    rows = []
    for fid in order:
        c = sev_counts(evals.get(fid))
        segs = "".join(f'<i class="sev{k}" style="width:{c[k] / top * 100:.1f}%" title="{c[k]} {SEV[k][0]}"></i>' for k in (4, 3, 2, 1) if c[k])
        rows.append(f'<div class="bar"><span class="bl">{esc(fid)}</span><span class="bt stack">{segs}</span><b>{sum(c)}</b></div>')
    key = "".join(f'<span><i class="sev{k}"></i>{k} · {SEV[k][0]}</span>' for k in (4, 3, 2, 1))
    return f'<div class="dkey">{key}</div><div class="bars" role="img" aria-label="Findings per flow by severity">{"".join(rows)}</div>'


def still_true(order: list, flows: dict) -> str:
    lis = []
    for fid in order:
        for pr in flows[fid].get("prior", []):
            if pr.get("status") == "still-true":
                lis.append(f'<li><a class="chip" href="{page_file(fid, flows[fid])}#prior">{esc(fid)}</a> <b>{esc(pr.get("ref"))}</b> {esc(pr.get("summary"))}</li>')
    return f'<ul class="priors">{"".join(lis)}</ul>' if lis else '<p class="muted">No earlier finding is still open.</p>'


def overview_page(order: list, flows: dict, stats: dict, evals: dict, syn: dict | None, rubric: dict | None, corrections: list) -> str:
    tot = {k: sum(stats[f][k] for f in order) for k in ("taps", "noticing", "noticing_high", "unlabeled")}
    n_find = sum(len((evals.get(f) or {}).get("findings", [])) for f in order)
    n_major = sum(sum(sev_counts(evals.get(f))[3:]) for f in order)
    head = (f'<header><p class="kicker">{esc(PRODUCT)} · UX review</p><h1>Count the taps, mark the guesses, hold it to a yardstick</h1>'
            f'<p class="lead">{esc((syn or {}).get("headline") or f"{len(order)} flows of the {PRODUCT} {SCOPE}, mapped step by step from the code and the captures, then measured against published usability standards and against how other apps do the same job.")}</p>'
            f'<div class="meta"><span>{ic("route", 14)}{len(order)} flows</span><span>{ic("pointer", 14)}{tot["taps"]} taps on the main paths</span>'
            f'<span>{ic("eye", 14)}{tot["noticing"]} things to notice · {tot["noticing_high"]} high risk</span>'
            f'<span>{ic("gavel", 14)}{n_find} findings · {n_major} major or worse</span>'
            f'<a href="yardstick.html">{ic("ruler", 14)}the yardstick</a></div></header>')
    method = (f'<p>Each flow was mapped as a step graph from {MAPPED_FROM}, then re-derived by a second agent told to refute it ({len(corrections)} corrections). '
              f'Each step records what the person does, the control on screen, how many taps and fields it costs, and whether the control '
              f'carries a word, only an icon, sits out of view, or has nothing on screen at all. Times are Keystroke-Level Model estimates '
              f'from those counts. Findings cite a criterion from the yardstick and were each put to two skeptics, one checking the code '
              f'and the screenshots, one checking the standard was applied right; a finding either could refute was dropped.</p>'
              f'<p class="muted">{SCOPE_NOTE + " " if SCOPE_NOTE else ""}Other apps\' steps come from their own help pages, re-fetched to check, and can lag their apps.</p>')
    parts = [head,
             sec(1, "bar-chart", "The numbers", scorecard(order, flows, stats, evals) + taps_chart(order, flows, stats, evals), "numbers", f"{len(order)} flows"),
             *([sec(8, "flag", "Decisions to settle", decisions_overview(order, flows, evals), "decide")] if decisions_overview(order, flows, evals) else []),
             sec(2, "flag", "Fix these first", priority_list(syn, flows), "priorities"),
             sec(3, "layers", "What keeps going wrong", pattern_cards(syn, flows), "patterns", f'{len((syn or {}).get("patterns", []))} patterns'),
             sec(4, "alert", "How bad, flow by flow", sev_chart(order, flows, evals), "severity", f"{n_find} findings")]
    if syn and syn.get("strengths"):
        parts.append(sec(5, "circle-check", "What already holds up", "<ul class=\"plain\">" + "".join(f"<li>{esc(x)}</li>" for x in syn["strengths"]) + "</ul>", "strengths"))
    parts.append(sec(6, "archive", "Earlier audits, still true today", still_true(order, flows), "prior"))
    parts.append(sec(7, "search", "How this was done", method, "method"))
    return wrap_page(f"{PRODUCT} UX review", f"{len(order)} {PRODUCT} flows: taps, fields, waits and what a person must notice, measured against usability standards and other apps.", "".join(parts))


def yardstick_page(rubric: dict | None, benches: list) -> str:
    ops = klm_ops(rubric)
    head = (f'<header><p class="kicker">{esc(PRODUCT)} · UX review</p><h1>The yardstick</h1>'
            '<p class="lead">What every flow is measured against: published usability heuristics, interaction-cost models, accessibility success '
            'criteria and platform guidelines, each with its source. A finding on a flow page cites one of these by its id.</p></header>')
    if not rubric:
        return wrap_page(f"UX yardstick · {PRODUCT}", f"The usability criteria the {PRODUCT} UX review measures against.", head + '<p class="muted">The research has not landed yet.</p>')
    fam_word = {"heuristic": "Usability heuristics", "interaction-cost": "Interaction cost", "discoverability": "Discoverability and signifiers",
                "feedback": "Feedback and system status", "error-recovery": "Errors and recovery", "accessibility": "Accessibility (WCAG 2.2 AA)",
                "platform": "Platform guidelines", "domain": "Finance and data-entry practice"}
    vword = {"yes": ("source checked", "ok"), "partly": ("source partly supports", "sev2"), "no": ("not supported", "sev3"), "unchecked": ("unchecked", "sev1")}
    groups = {}
    for c in rubric.get("criteria", []):
        groups.setdefault(c.get("family", "heuristic"), []).append(c)
    blocks = []
    for fam in fam_word:
        if fam not in groups:
            continue
        cards = "".join(
            f'<details class="crit" id="{esc(c["id"])}"><summary><span class="cid">{esc(c["id"])}</span><b>{esc(c["name"])}</b>'
            f'<span class="tag {vword.get(c.get("verified"), vword["unchecked"])[1]}">{vword.get(c.get("verified"), vword["unchecked"])[0]}</span></summary>'
            f'<div class="cb"><p><span class="k">Passes</span>{esc(c.get("passes"))}</p><p><span class="k">Fails</span>{esc(c.get("fails"))}</p>'
            f'<p><span class="k">How it is measured</span>{esc(c.get("measure"))}</p><p class="src">{links(c.get("source_urls"), None)}</p></div></details>'
            for c in groups[fam])
        blocks.append(f'<h3 class="fam">{esc(fam_word[fam])} <span class="muted">· {len(groups[fam])}</span></h3><div class="crits">{cards}</div>')
    met = rubric.get("metrics", {})
    klm = "".join(f'<tr><td><b>{esc(o.get("operator"))}</b></td><td class="num">{esc(o.get("seconds"))}s</td><td>{esc(o.get("meaning"))}</td>'
                  f'<td>{links(o.get("source_urls"))}</td></tr>' for o in met.get("klm", []))
    defs = "".join(f'<li><b>{esc(d.get("metric"))}</b> {esc(d.get("definition"))}</li>' for d in met.get("definitions", []))
    thr = "".join(f'<tr><td>{esc(t.get("claim"))}</td><td>{esc(t.get("value"))}</td><td>{esc(t.get("strength"))}</td>'
                  f'<td>{links(t.get("source_urls"))}</td></tr>' for t in met.get("thresholds", []))
    cost = (f'<ul class="plain">{defs}</ul><h3 class="fam">Keystroke-Level Model operators</h3><div class="tbl-wrap"><table><thead><tr><th>Operator</th><th>Time</th><th>Meaning</th><th></th></tr></thead><tbody>{klm}</tbody></table></div>'
            + (f'<h3 class="fam">Thresholds a source states</h3><div class="tbl-wrap"><table><thead><tr><th>Claim</th><th>Value</th><th>Strength</th><th></th></tr></thead><tbody>{thr}</tbody></table></div>' if thr else "")
            + f'<h3 class="fam">How a flow page turns its counts into seconds</h3><ul class="plain">'
            f'<li>Every action the person takes: one mental step, M = {ops["M"]}s (Card, Moran and Newell put an M before each command).</li>'
            f'<li>Every tap or click: point P = {ops["P"]}s, plus press and release 2 × B = {2 * ops["B"]:.1f}s.</li>'
            f'<li>Every text field: hand to keyboard H = {ops["H"]}s, an M to recall what to type, and {CHARS_PER_FIELD} characters × K = {ops["K"]}s (ten characters is an assumption).</li>'
            f'<li>Every wait: its seconds, as estimated from the code or {esc(CAPTURES)} (R).</li>'
            f'<li>A control with no word on it, or out of view: one more M to find it. This one is a practitioner convention, not part of published KLM.</li></ul>'
            '<p class="muted">KLM predicts an expert who makes no errors, on a desktop. A first-time person on a phone is slower, so read these as floors and compare flows with each other, not with a stopwatch.</p>')
    scale = "".join(f'<li><span class="sev sev{min(4, int(s.get("level", 0)))}">{esc(s.get("level"))} · {esc(s.get("name"))}</span> {esc(s.get("meaning"))}</li>' for s in rubric.get("severity_scale", []))
    bl = []
    for b in benches:
        for t in (b or {}).get("tasks", []):
            apps = ", ".join(f'<a href="{esc((a.get("source_urls") or ["#"])[0])}" target=_blank rel=noopener>{esc(a.get("app"))}</a>' for a in t.get("apps", []))
            bl.append(f'<li><b>{esc(t.get("task"))}</b> <span class="muted">({", ".join(t.get("flows", []))})</span><br>{apps}</li>')
    parts = [head,
             sec(1, "gavel", "The criteria", '<p class="muted">Open a row for what passing and failing look like, how it is measured, and its sources.</p>' + "".join(blocks), "criteria", f'{len(rubric.get("criteria", []))} criteria'),
             sec(2, "timer", "Counting the cost", cost, "cost"),
             sec(3, "alert", "How bad is it", f'<ul class="scale">{scale}</ul>', "severity"),
             sec(4, "bar-chart", "Apps we compared with", f'<ul class="plain">{"".join(bl)}</ul>' if bl else '<p class="muted">No benchmark set yet.</p>', "bench")]
    if rubric.get("notes"):
        parts.append(f'<p class="muted">{esc(rubric["notes"])}</p>')
    return wrap_page(f"UX yardstick · {PRODUCT}", f"The usability criteria, cost model and severity scale the {PRODUCT} UX review measures against, with sources.", "".join(parts))


EXTRA_CSS = r"""
/* compare: the state graph beside its switches */
.sgcmp { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }
/* the graph takes its own width, the panel the rest; the panel drops below when both do not fit */
.cmp-grid { display: flex; flex-wrap: wrap; gap: 18px; align-items: flex-start; }
.cmp-graph { flex: 0 1 auto; min-width: 0; max-width: 100%; display: flex; flex-direction: column; gap: 8px; }
.cmp-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; }
.cmp-view { display: inline-flex; padding: 3px; gap: 2px; border: 1px solid var(--rule); border-radius: 999px; background: var(--raised); }
.cmp-view button { font: inherit; font-size: var(--fs-sm); border: 0; background: none; color: var(--ink-soft); padding: 5px 14px; border-radius: 999px; cursor: pointer; }
.cmp-view button[aria-checked="true"] { background: var(--accent); color: #fff; font-weight: 600; }
.cmp-view button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.cmp-goes { display: inline-flex; align-items: center; gap: 7px; font-size: var(--fs-sm); color: var(--ink-soft); cursor: pointer; }
.cmp-goes input, .cmp-t input { accent-color: var(--accent); }
.cmp-panel { box-sizing: border-box; flex: 1 1 17rem; min-width: min(17rem, 100%); position: sticky; top: 12px; max-height: calc(100vh - 24px); overflow-y: auto; display: flex; flex-direction: column; gap: 10px;
  padding: 12px 14px; border: 1px solid var(--rule); border-radius: var(--radius); background: var(--card); }
.cmp-ms { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.cmp-m { display: flex; flex-direction: column; gap: 1px; padding: 6px 9px; border-radius: var(--radius); background: var(--raised); border: 1px solid var(--rule-soft); }
.cmp-m .l { font-size: var(--fs-min); color: var(--muted); }
.cmp-m .v { font-size: 1.4em; line-height: 1.15; font-variant-numeric: tabular-nums; }
.cmp-m .was { font-size: var(--fs-min); color: var(--muted); font-variant-numeric: tabular-nums; }
.cmp-m.less { border-color: color-mix(in srgb, var(--accent) 45%, var(--rule)); } .cmp-m.less .v { color: var(--accent); }
.cmp-m.more .v { color: var(--ink); } .cmp-m.more { border-style: dashed; border-color: var(--ink-soft); }
.cmp-msl { margin: -4px 0 0; font-size: var(--fs-min); color: var(--muted); }
.cmp-pre { display: flex; flex-wrap: wrap; gap: 6px; }
.cmp-pre .btn { margin-left: 0; }
.cmp-pre .btn svg { width: 14px; height: 14px; }
.cmp-h { display: flex; align-items: center; gap: 7px; margin: 6px 0 0; font-size: var(--fs-sm); font-weight: 700; }
.cmp-h svg { width: 15px; height: 15px; color: var(--muted); }
.cmp-chs { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.cmp-o { display: flex; flex-direction: column; gap: 5px; padding: 8px 10px; border-radius: var(--radius); border: 1px solid var(--rule-soft); background: var(--raised); }
.cmp-o:hover, .cmp-o:focus-within { border-color: var(--accent); }
.cmp-o.off { background: var(--card); }
.cmp-o.off .cmp-fx, .cmp-o.off .note { opacity: .7; }
.cmp-t { display: flex; align-items: flex-start; gap: 9px; cursor: pointer; }
.cmp-t input { margin: .3em 0 0; flex: none; }
.cmp-o .note { margin: 0; font-size: var(--fs-sm); color: var(--ink-soft); overflow-wrap: anywhere; }
.tag.cmp-rec { color: var(--accent); border-color: color-mix(in srgb, var(--accent) 45%, var(--rule)); font-weight: 600; }
.cmp-fx { display: flex; flex-wrap: wrap; gap: 4px 6px; }
.fx { display: inline-flex; align-items: center; gap: 5px; max-width: 100%; font-size: var(--fs-min); padding: 1px 9px 1px 6px; border-radius: 999px;
  border: 1px solid var(--rule); background: var(--card); color: var(--ink); overflow-wrap: anywhere; }
.fx svg { width: 13px; height: 13px; flex: none; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.fx-more { color: var(--accent); border-color: color-mix(in srgb, var(--accent) 40%, var(--rule)); }
.fx-merge { border-style: dashed; border-color: var(--ink-soft); }
.fx-word { color: var(--muted); }
.cmp-set { flex-basis: 100%; margin: 2px 0 0; font-size: var(--fs-min); color: var(--ink-soft); }
.cmp-how summary { font-size: var(--fs-min); color: var(--muted); cursor: pointer; }
.cmp-how p { margin: 4px 0 0; font-size: var(--fs-sm); overflow-wrap: anywhere; }
fieldset.cmp-dec { border: 0; margin: 0; padding: 0; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
fieldset.cmp-dec legend { padding: 0; margin-bottom: 4px; font-size: var(--fs-sm); font-weight: 600; }
.cmp-dec .impact { margin: 0 0 2px; font-size: var(--fs-min); color: var(--muted); }
@media (max-width: 760px) { .cmp-panel { position: static; max-height: none; overflow: visible; } }
.tbl-wrap a, .plain a, .priors a:not(.chip) { color: var(--accent); }
.score td { white-space: nowrap; }
.score th { white-space: normal; vertical-align: bottom; }
.score td:first-child { white-space: normal; min-width: 12rem; }
.score td.best { white-space: normal; min-width: 7rem; }
.score a { color: var(--ink); text-decoration: none; } .score a:hover { color: var(--accent); }
.num { font-variant-numeric: tabular-nums; }
.hi { color: var(--ink); font-weight: 700; font-size: var(--fs-min); }
.sevs { display: flex; gap: 4px; }
.sv { display: inline-grid; place-items: center; min-width: 1.9em; padding: 0 4px; border-radius: 6px; font-weight: 700; border: 1px solid var(--t); background: color-mix(in srgb, var(--t) 16%, var(--card)); }
.dumb.wide { max-width: none; margin-top: 16px; }
.dumb.wide .db { grid-template-columns: minmax(0, 17rem) 1fr 7em; }
.dumb.wide .dl a { color: var(--ink); text-decoration: none; } .dumb.wide .dl a:hover { color: var(--accent); }
.dkey i.c, .dt i.c { background: var(--s1); }
.dkey i[class^="sev"] { width: 11px; height: 11px; border-radius: 3px; display: inline-block; background: var(--t); }
.bt.stack { display: flex; } .bt.stack i { background: var(--t); border-radius: 0; }
.bt.stack i:first-child { border-radius: 999px 0 0 999px; } .bt.stack i:last-child { border-radius: 0 999px 999px 0; }
.prio { margin: 0; padding-left: 1.4em; display: flex; flex-direction: column; gap: 12px; }
.prio li { padding-left: 4px; } .prio p { margin: 4px 0; color: var(--ink-soft); } .prio .saves { color: var(--muted); font-size: var(--fs-sm); }
.plain { margin: 0; padding-left: 1.2em; display: flex; flex-direction: column; gap: 6px; }
.fam { margin: 18px 0 8px; font-size: 1.02em; }
.crits { display: flex; flex-direction: column; gap: 6px; }
.crit { border: 1px solid var(--rule); border-radius: var(--radius); background: var(--card); }
.crit[open] { border-color: color-mix(in srgb, var(--accent) 40%, var(--rule)); }
.crit:target { box-shadow: 0 0 0 2px var(--accent-soft); }
.crit summary { cursor: pointer; display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; padding: 9px 12px; }
.crit summary b { flex: 1 1 16rem; }
.crit .cb { padding: 0 14px 12px; display: flex; flex-direction: column; gap: 8px; font-size: var(--fs-sm); max-width: 62rem; }
.crit .cb p { margin: 0; } .crit .k { display: block; color: var(--muted); font-size: var(--fs-min); letter-spacing: .04em; }
.cid { font-weight: 700; color: var(--accent); min-width: 4.2em; }
.src { font-size: var(--fs-min); display: flex; flex-wrap: wrap; gap: 4px 10px; } .src a { color: var(--accent); overflow-wrap: anywhere; }
.scale { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.scale .sev { margin-right: 8px; }
@media (max-width: 720px) { .dumb.wide .db { grid-template-columns: 1fr 6em; } }
"""


def hub(order: list, flows: dict, stats: dict, evals: dict) -> str:
    """The hub frame (sidebar · topbar · iframe stage), its landing a card per flow."""
    icons = {**NB.ICONS, **flowmap.EXTRA}
    sv = lambda n, s=17: HUB.svg(icons, n, s)
    logo = base64.b64encode(LOGO.read_bytes()).decode() if LOGO and LOGO.exists() else ""
    tones = {"g-now": "#0d7a84", "g-board": "#1f6feb", "g-ent": "#0a7d6b", "g-docs": "#8e4585", "g-code": "#5a53a8"}
    secs = [("flow", "route", "The flow as it stands"), ("states", "graph", "Every state, as a graph"), ("decide", "flag", "Decisions to settle"),
            ("notice", "eye", "What the person has to notice"), ("findings", "gavel", "Against the yardstick"),
            ("bench", "bar-chart", "How other apps do it"), ("lean", "spline", "A leaner flow"), ("prior", "archive", "Earlier audits")]
    pages_js, side, cards = [], [], []
    side.append(f'<div class="brandrow"><a class="brand" href="#"><span class="logo">'
                + (f'<img src="data:image/png;base64,{logo}" width="26" height="26" alt="" style="image-rendering:pixelated">' if logo else "")
                + f'</span><span><b>{esc(PRODUCT)}</b><small>UX review</small></span></a>'
                f'<button class="navbtn" id="navbtn" type="button" aria-expanded="false" aria-controls="navlist">{sv("list", 15)}Pages</button></div>')
    side.append('<div class="navlist" id="navlist">')
    side.append(f'<a class="navitem" href="#">{sv("map")} All flows</a>')
    for g in GROUPS:
        side.append(f'<div class="navlabel {g["tone"]}">{esc(g["label"])}</div>')
        t = tones[g["tone"]]
        gcards = []
        pg = []
        for fid in g["items"]:
            if fid in ("overview", "yardstick"):
                title = "Overview" if fid == "overview" else "The yardstick"
                icon_n = "bar-chart" if fid == "overview" else "ruler"
                file = f"{fid}.html"
                built = (UX / file).exists()
                pg.append({"slug": fid, "title": title, "file": file, "built": built})
                side.append(f'<a class="navitem" data-slug="{fid}" href="#{fid}">{sv(icon_n)} {title}</a>')
                desc = ("The scorecard of every flow, the patterns that repeat, and what to fix first." if fid == "overview"
                        else "The usability criteria, the cost model and the severity scale, each with its source.")
                gcards.append(f'<a class="card" href="#{fid}" style="--t:{t}"><div class="hd"><span class="ic">{sv(icon_n, 18)}</span><b>{title}</b></div><p>{desc}</p></a>')
                continue
            if fid not in flows:
                continue
            f, m, ev = flows[fid], stats[fid], evals.get(fid)
            file = page_file(fid, f)
            pg.append({"slug": fid, "title": f["title"], "file": file, "built": (UX / file).exists()})
            side.append(f'<a class="navitem" data-slug="{fid}" href="#{fid}" title="{esc(f.get("goal", ""))}">{sv(FLOW_ICON.get(fid, "route"))} {esc(f["title"])} '
                        f'<span class="count">{m["taps"]} taps</span></a>')
            subs = "".join(f'<a href="#{fid}/{sid}">{sv(si, 13)}{esc(st)}</a>' for sid, si, st in secs
                           if (sid != "lean" or (ev or {}).get("lean")) and (sid != "decide" or (ev or {}).get("decisions")))
            side.append(f'<nav class="navsub" data-for="{fid}" aria-label="{esc(f["title"])} sections" hidden>{subs}</nav>')
            sc = sev_counts(ev)
            chips = (f'<li>{m["steps"]} steps</li><li>{m["taps"]} taps</li><li>{m["noticing"]} to notice</li>'
                     + (f'<li>{sc[3] + sc[4]} major</li>' if ev else "") + (f'<li>~{m["seconds"]}s</li>'))
            gcards.append(f'<a class="card" href="#{fid}" style="--t:{t}"><div class="hd"><span class="ic">{sv(FLOW_ICON.get(fid, "route"), 18)}</span>'
                          f'<b>{esc(f["title"])}</b><span class="rt">{esc(fid)}</span></div><p>{esc(f.get("goal", ""))}</p><ol>{chips}</ol></a>')
        pages_js.append({"label": g["label"], "pages": pg})
        cards.append(f'<section class="grp" style="--t:{t}"><h2><i></i>{esc(g["label"])}</h2><div class="cards">{"".join(gcards)}</div></section>')
    stamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%MZ")
    tt = sum(stats[f]["taps"] for f in order)
    side.append(f'<div class="foot">{len(order)} flows · {tt} taps<br>{esc(FOOT)}<br>built {stamp}</div></div>')
    home = (f'<div class="wrap"><p class="kicker">{esc(PRODUCT)} · UX review</p><h1>Count the taps, mark the guesses</h1>'
            f'<p class="lead">Every main flow of the {esc(PRODUCT)} {esc(SCOPE)}, mapped step by step: what the person presses, what it costs, and where the app '
            f'counts on them noticing something it never says. Each flow is measured against published usability standards and against how other '
            f'apps do the same job, with a leaner version beside it. Start with the overview, or pick a flow.</p>'
            f'<div class="facts"><span>{sv("route", 15)}<b>{len(order)}</b> flows</span><span>{sv("pointer", 15)}<b>{tt}</b> taps on the main paths</span>'
            f'<span>{sv("eye", 15)}<b>{sum(stats[f]["noticing"] for f in order)}</b> things to notice</span><span>{sv("users", 15)}{esc(AUDIENCE)}</span></div>'
            f'{"".join(cards)}<p class="note">Read-only: {esc(SOURCE_NOTE) + ". " if SOURCE_NOTE else ""}'
            f'Each page is a standalone file; this hub frames them the way the command center\'s sidebar will.</p></div>')
    js = HUB.JS
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>{esc(PRODUCT)} UX review</title>
<meta name="description" content="Every main {esc(PRODUCT)} flow: taps, fields, waits and what a person must notice, measured against usability standards and other apps.">
<style>{HUB.CSS}
.navitem .count{{white-space:nowrap}}</style>
</head>
<body>
<div class="app">
<aside class="side" aria-label="UX review pages">
{chr(10).join(side)}
</aside>
<main class="main">
  <div class="topbar"><div class="crumb" id="crumb"><b>UX review</b></div><div class="spacer"></div><a class="pill" id="solo" href="#" target="_blank" rel="noopener" hidden>{sv("panel-right", 14)}Open alone</a></div>
  <div class="home" id="home">{home}</div>
  <div class="stage" id="stage" hidden><iframe id="page" title="UX review page"></iframe></div>
</main>
</div>
<script>window.__HUB = {json.dumps({"name": "UX review", "brand": PRODUCT, "groups": pages_js})};</script>
<script>{js}</script>
</body>
</html>
"""


def eval_args(flows: dict, ops: dict) -> None:
    """The evaluate workflow's args: the brief, where its data and captures live, and metrics{} — each briefed flow's
    main-path cost as the pages count it."""
    brief = jread(UX / "ux.brief.json")
    if not brief:
        sys.exit("--eval-args needs <work-dir>/ux.brief.json (templates/ux.brief.example.json)")
    ids = [f["id"] for g in brief["groups"] for f in g["flows"]]
    gone = [i for i in ids if i not in flows]
    if gone:
        sys.exit(f"no data/flows/ for {', '.join(gone)} — run the understand workflow and extract.py first")
    metrics = {}
    for fid in ids:
        w = flowmap.walk(flows[fid])
        m = flowmap.metrics(flows[fid], w)
        metrics[fid] = {"title": flows[fid]["title"], **{k: m[k] for k in ("steps", "taps", "fields", "wait_s", "unlabeled", "noticing", "noticing_high")},
                        "klm_s": klm_seconds(flows[fid], w, ops), "reached_end": m["reached_end"]}
        if not m["reached_end"]:
            print(f"WARN {fid}: its main path never reaches an end-ok node; fix the step graph before evaluating it")
    where = {"work_dir": str(UX), "stills_root": str(STILLS or ""), "frame_sheets_root": str(SHEETS or "")}
    (UX / "eval-args.json").write_text(json.dumps({**brief, **where, "metrics": metrics}, ensure_ascii=False, indent=1))
    print(f"OK  eval-args.json — the brief plus {len(ids)} flows' counted cost")


def main() -> None:
    if len(sys.argv) < 2 or not (Path(sys.argv[1]) / "ux.config.json").exists():
        sys.exit("usage: build_ux.py <work-dir> [F04 F07 overview yardstick] — <work-dir> needs ux.config.json")
    configure(Path(sys.argv[1]).resolve())
    only = set(sys.argv[2:])
    rubric = jread(DATA / "rubric.json")
    benches = [jread(b) for b in sorted(DATA.glob("bench-*.json"))]
    syn = jread(DATA / "synthesis.json")
    corrections = jread(DATA / "corrections.json") or []
    flows = {p.stem: json.loads(p.read_text()) for p in sorted((DATA / "flows").glob("F*.json"))}
    evals = {p.stem: json.loads(p.read_text()) for p in sorted((DATA / "eval").glob("F*.json"))} if (DATA / "eval").exists() else {}
    order = [i for g in GROUPS for i in g["items"] if i.startswith("F") and i in flows]
    ops = klm_ops(rubric)
    stats = {}
    for fid in order:
        f = flows[fid]
        w = flowmap.walk(f)
        m = flowmap.metrics(f, w)
        m["seconds"] = klm_seconds(f, w, ops)
        lean = ((evals.get(fid) or {}).get("lean") or {}).get("flow")
        if lean:
            lw = flowmap.walk(lean)
            lm = flowmap.metrics(lean, lw)
            m["lean_taps"], m["lean_s"] = lm["taps"], klm_seconds(lean, lw, ops)
        stats[fid] = m
    if "--eval-args" in only:
        eval_args(flows, ops)
        return
    for fid in order:
        if only and fid not in only:
            continue
        page, info = flow_page(fid, flows[fid], evals.get(fid), rubric, order, flows)
        (UX / page_file(fid, flows[fid])).write_text(page)
        build_narrated(fid, flows[fid], evals.get(fid), rubric, info["pager"])
        print(f"OK  {page_file(fid, flows[fid])} · {len(page.encode()) / 1e6:.2f} MB · {info['steps']} steps · {info['taps']} taps · "
              f"{info['noticing']} to notice · end {'reached' if info['reached_end'] else 'NOT REACHED'}")
    if not only or "overview" in only:
        (UX / "overview.html").write_text(overview_page(order, flows, stats, evals, syn, rubric, corrections))
        print("OK  overview.html")
    if not only or "yardstick" in only:
        (UX / "yardstick.html").write_text(yardstick_page(rubric, benches))
        print("OK  yardstick.html")
    (UX / "index.html").write_text(hub(order, flows, stats, evals))
    print(f"OK  index.html — {len(order)} flows")


if __name__ == "__main__":
    main()
