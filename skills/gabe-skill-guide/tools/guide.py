#!/usr/bin/env python3
"""
guide.py — the ledger and the page of a skill guide (gabe-skill-guide)

One work dir per guided skill holds `guide.json`, the ledger every number on the page comes from:

  init <work> --skill <dir> --subject "…"   a ledger with the three runs (small, typical, stretch) and their folders
  footprint <work>                          what the skill costs to keep installed (cost.py footprint)
  cost <work> <run> <transcript.jsonl>      what one run cost, from its subagent's transcript (cost.py measure)
  compare <work> <label> <transcript.jsonl> a past build measured the same way, for the bill: the yardstick's own build
                                            when its transcripts exist, or another build with the skill
  check <work> <run> <name> <state>         one check re-run by the guide's author: pass · partial · fail · skip,
        [--detail "…"] [--log <file>]       with the log it printed (hashed)
  scaffold <work>                           the narrated page's work dir `page/`: narration.json, body.html with every
                                            figure generated from the ledger, page.css, page.js, a stub per script that
                                            does not exist yet (scripts are written by hand and never overwritten).
                                            The page opens on the skill at a glance (its status, its costs flagged, what
                                            it does, costs, needs and when: tools/opening.py), then its capabilities with
                                            an example each, how to ask for it, strong at and watch for, how it works
                                            inside (the parts and the steps, from topology.json: tools/inside.py), and the
                                            questions; it refuses a ledger without them, a work dir without a topology
                                            that lints, and an answer that names no change
  lint <work>                               the same refusals, every script written (no TODO), every number the voice
                                            says, the shown side of a [[n:shown|spoken]] pair, found in the ledger, and an
                                            opening sentence no sibling guide's opening shares word for word
  evidence <work> [-o evidence.html]        the evidence book: each source with the sha256 it was recorded with, re-hashed
                                            now; a source whose bytes changed stops it (exit 1)

The page shows what a run of the skill costs (USD, time, what an install adds); the checks, the transcripts and the logs
stay in the ledger and the evidence book, for a host's dashboard. The ledger's commands are in ledger.py, the opening in
opening.py, the inside in inside.py.
The page is then recorded by gabe-voice (voice.py record; a new page says "voice": "queue", operator ruling 2026-12-01),
built by gabe-artifact's narrated engine (narrate-build.py) and gated by its verify-*.mjs; see references/page.md.
scaffold keeps a page's voice and rate when narration.json already names them, so a re-scaffold never re-records a
page in another voice; --voice / --rate change them. Standard library only.
Exit: 0 done · 1 refused (a stale source, an unwritten script, a number not in the ledger) · 2 usage
"""
from __future__ import annotations

import sys

sys.dont_write_bytecode = True

import argparse
import base64
import html
import json
import re
import statistics
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cost  # noqa: E402
import inside  # noqa: E402
import opening  # noqa: E402
from ledger import at, cmd_check, cmd_compare, cmd_cost, cmd_footprint, cmd_init, load, sha, STATES  # noqa: E402

SECTIONS = (  # id · clip · title · icon
    ("glance", "00-glance", "At a glance", "gauge"),
    ("can", "01-can", "What it can do", "zap"),
    ("use", "02-use", "How to use it", "terminal"),
    ("weigh", "03-weigh", "Strong at, watch for", "list-checks"),
    ("inside", "04-inside", "How it works inside", "layers"),
    ("waiting", "05-waiting", "Waiting on you", "flag"),
)
PAIR = re.compile(r"\[\[n:([^|\]]+)\|[^\]]+\]\]")
NUM = re.compile(r"\d[\d,]*(?:\.\d+)?")
ESC_BRACE = str.maketrans({"{": "&#123;", "}": "&#125;"})


# ── the ledger's numbers ────────────────────────────────────────────────────

def norm(s: str) -> str:
    return s.replace(",", "")


def ledger_numbers(g: dict) -> set[str]:
    """Every number the page may state: the ledger's own values, as written and as the figures format them."""
    out: set[str] = set()

    def add(v) -> None:
        if isinstance(v, bool) or v is None:
            return
        if isinstance(v, (int, float)):
            out.update({norm(str(v)), norm(f"{v:.1f}"), norm(f"{v:.0f}")})
            if v >= 1e3:
                out.update(NUM.findall(norm(cost.k(int(v)))))
        elif isinstance(v, str):
            out.update(norm(x) for x in NUM.findall(v))
        elif isinstance(v, dict):
            for x in v.values():
                add(x)
        elif isinstance(v, list):
            for x in v:
                add(x)

    skip = ("transcript", "transcript_sha", "sha", "prompt_sha", "skill_md_sha", "start", "end", "date", "skill_dir", "dir")

    def walk(v) -> None:
        if isinstance(v, dict):
            for k2, x in v.items():
                if k2 not in skip:
                    walk(x) if isinstance(x, (dict, list)) else add(x)
        elif isinstance(v, list):
            for x in v:
                walk(x) if isinstance(x, (dict, list)) else add(x)

    walk(g)
    for k2 in g.get("extra_numbers", {}):
        out.update(norm(x) for x in NUM.findall(k2))
    f = g.get("footprint") or {}
    if f:
        add(f["skill_md"] // 1024)
        add(f["references_bytes"] // 1024)
        add(len(f["references"]))
    runs = [r for r in g["runs"] if r.get("cost")]
    add(len(g["runs"]))
    for r in runs:   # derived: shares, ratios and the median read
        c = r["cost"]
        if c["wall_min"]:
            add(round(100 * c["model_min"] / c["wall_min"]))
        add(sum(c["skill_reads"].values()) // 1024)
        for cmp in g.get("compare", []):
            for key in ("wall_min", "output", "model_min"):
                if cmp.get(key) and c.get(key) is not None:
                    add(round(100 * c[key] / cmp[key]))
                    add(round(cmp[key] / c[key], 1) if c[key] else None)
    reads = [sum(r["cost"]["skill_reads"].values()) for r in runs if r["cost"]["skill_reads"]]
    if reads:
        add(int(statistics.median(reads)) // 1024)
    out.update(norm(x) for s in opening.numbers(g) for x in NUM.findall(s))
    return {x for x in out if x}


# ── the page: what the skill can do, read from the ledger ───────────────────
# The page sells the skill to whoever would use it: the skill at a glance (opening.py), what it can do (each capability
# with its example), how to ask for it, where it is strong and what to watch for, and what waits on the owner. It shows
# what a run costs; the checks, the transcripts and the logs stay in the ledger and the evidence book.

FROM = opening.FROM
PH = re.compile(r"&lt;(.+?)&gt;")
ICON_ID = re.compile(r"[a-z0-9-]+")
CM = (("Regular", 400), ("Bold", 700))   # the caption face, assets/fonts/ (PROVENANCE.md)


def e(s) -> str:
    """Ledger text into the page: HTML-escaped, and its braces too, so no {{…}} written in a ledger reaches the builder."""
    return html.escape(str(s), quote=True).translate(ESC_BRACE)


def mins(v) -> str:
    return "—" if v is None else f"{v:.1f} min"


def fig(fid: str, inner: str, caption: str, board: bool = True) -> str:
    """A figure block. A board is wider than the text: Look A's black stage in the dark theme, the page's own card in the light one; a flat one sits on the page's ground, in the text's column."""
    return (f"    <!-- fig:{fid} -->\n    <div class=\"widget {'g-board wide' if board else 'g-flat'}\">{inner}</div>\n"
            f"    <figcaption>{caption}</figcaption>\n    <!-- /fig -->\n")


def twin(path: str) -> str:
    """A still's light twin: <name>-light.<ext> beside it."""
    p = Path(path)
    return str(p.with_name(f"{p.stem}-light{p.suffix}"))


def img(work: Path, path: str, alt: str) -> str:
    """A still, and its light twin when page/ holds one; the stylesheet shows the one that matches the theme on show."""
    if not (work / "page" / twin(path)).is_file():
        return f'<img src="{{{{IMG:{e(path)}}}}}" alt="{e(alt)}">'
    return (f'<img src="{{{{IMG:{e(path)}}}}}" alt="{e(alt)}" data-tone="dark">'
            f'<img src="{{{{IMG:{e(twin(path))}}}}}" alt="{e(alt)}" data-tone="light">')


def frame(work: Path, page: str, label: str) -> str:
    """A delivered page behind its still: an <iframe srcdoc> kept in a <template>, loaded only on a click."""
    src = at(work, page) if page else None
    if not (src and src.is_file() and src.suffix in (".html", ".htm")):
        return ""
    doc = src.read_text(encoding="utf-8", errors="replace")
    return f'<template><iframe title="{e(label)}, live" srcdoc="{e(doc)}"></iframe></template>'


LEGEND = re.compile(r'<figcaption class="iso-legend">(.*?)</figcaption>', re.S)
KEY = re.compile(r'<span class="iso-key">(<svg class="iso-swatch".*?</svg>)(.*?)</span>', re.S)
SWATCH = re.compile(r'<svg class="iso-swatch" data-mark="[a-z]+" viewBox="0 0 16 10" aria-hidden="true">'
                    r'(?:<path(?: class="iso-swatch-crease")? d="[0-9 .,MLHVZmlhvz-]+"/>)+</svg>')
CAPTION = re.compile(r'<span class="iso-caption">(.*?)</span>', re.S)
INFO = '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>'   # Lucide info, beyond the kit's set


def plain(s: str) -> str:
    return html.unescape(re.sub(r"<[^>]+>", "", s)).strip()


def legend(work: Path, page: str) -> tuple[list[tuple[str, str]], str]:
    """An anatomy figure's legend, read from its page: each key (its swatch when it is the kit's own, and its label) and
    the caption. It goes behind the capability's ⓘ; the live view leaves it out, so the frame holds the figure only."""
    src = at(work, page) if page else None
    if not (src and src.is_file() and src.suffix in (".html", ".htm")):
        return [], ""
    m = next((m for m in LEGEND.finditer(src.read_text(encoding="utf-8", errors="replace")) if "${" not in m.group(1)), None)
    if not m:   # no legend, or only the kit's own template of one
        return [], ""
    keys = [(sw if SWATCH.fullmatch(sw) else "", plain(t)) for sw, t in KEY.findall(m.group(1))]
    cap = CAPTION.search(m.group(1))
    return [k for k in keys if k[1]], plain(cap.group(1)) if cap else ""


def info(i: int, keys: list[tuple[str, str]], caption: str) -> str:
    """The ⓘ beside a capability's action: the figure's legend in a card that opens on hover, on focus or with a tap."""
    if not (keys or caption):
        return ""
    ks = "".join(f'<li>{sw}<span>{e(t)}</span></li>' for sw, t in keys)
    body = (f"<ul>{ks}</ul>" if ks else "") + (f"<p>{e(caption)}</p>" if caption else "")
    return (f'<button type="button" class="g-info" aria-expanded="false" aria-controls="cap-i{i}" '
            f'aria-label="In the figure: its parts and how it works">{{{{ICON:info}}}}</button>'
            f'<div class="g-info-card" id="cap-i{i}" role="note" hidden><p class="g-info-h">In the figure</p>{body}</div>')


def stills_of(g: dict, c: dict) -> list[str]:
    run = next((r for r in g["runs"] if r["id"] == c.get("run")), {})
    return [s for s in (c.get("stills") or [c.get("still") or run.get("still")]) if s]


def zoom(work: Path, still: str, name: str) -> str:
    """A capability's still, enlarged on a click (the kit's zoom): a page of words is unreadable at board width."""
    return (f'<button type="button" class="g-zoom" data-zoom aria-label="Enlarge: {e(name)}">'
            f'{img(work, still, name + ", at rest")}</button>')


def fig_caps(work: Path, g: dict) -> str:
    tabs, panels = [], []
    for i, c in enumerate(g["capabilities"], 1):
        on = i == 1
        run = next((r for r in g["runs"] if r["id"] == c.get("run")), {})
        page = (c.get("page") or run.get("page", "")) if c.get("live") else ""
        live = frame(work, page, c["name"])
        stills = stills_of(g, c)
        src = f"the «{run.get('title') or run.get('level', '')}» build" if run else c.get("where", "")
        btn = '<button type="button" class="g-open">Try it live</button>' if live else ""
        acts = btn + info(i, *legend(work, c.get("page") or run.get("page", "")))
        acts = f'<div class="g-acts">{acts}</div>' if acts else ""
        tabs.append(f'<button type="button" role="tab" id="cap-t{i}" aria-controls="cap-p{i}" aria-selected="{str(on).lower()}" '
                    f'tabindex="{0 if on else -1}" data-k="{i}">{{{{ICON:{c.get("icon", "box")}}}}}<span>{e(c["name"])}</span></button>')
        panels.append(f'<div role="tabpanel" id="cap-p{i}" aria-labelledby="cap-t{i}" class="g-cap" data-k="{i}"{"" if on else " hidden"}>'
                      f'<div class="g-view" data-n="{len(stills)}">{"".join(zoom(work, s, c["name"] + (f" ({k} of {len(stills)})" if len(stills) > 1 else "")) for k, s in enumerate(stills, 1))}{live}</div>'
                      f'<div class="g-cap-side"><p class="g-line">{e(c["line"])}</p>'
                      f'<p class="g-src"><span class="g-tag" data-from="{e(c["from"])}">{FROM[c["from"]]}</span>{e(src)}</p>'
                      f'{acts}</div></div>')
    return fig("caps", f'<div class="g-caps" data-fx="caps"><div class="g-seg" role="tablist" aria-label="What it can do">'
               f'{"".join(tabs)}</div>{"".join(panels)}</div>',
               "<b>What it can do</b> — one capability a tab. <i>Tried here</i> is a build we ran and checked by hand, "
               "<i>in use here</i> a page that relies on it, <i>the author's</i> an example that ships with the skill.")


def fig_range(work: Path, g: dict) -> str:
    items = "".join(f'<li data-k="{i}"><button type="button" class="g-thumb" data-zoom aria-label="Enlarge: {e(x["name"])}">'
                    f'{img(work, x["still"], x["name"])}</button><b>{e(x["name"])}</b><span>{e(x["does"])}</span></li>'
                    for i, x in enumerate(g["range"], 1))
    what = ("the machines its author ships with it, at rest, each with what the reader can do to it" if g.get("kind") != "text"
            else "the examples its author ships with it, each with what it shows")
    return fig("range", f'<ul class="g-range">{items}</ul>', f"<b>Its range</b> — {what}; click one to enlarge it.")


def fig_weigh(g: dict) -> str:
    n = len(g["strong"])
    good = "".join(f'<li data-k="{i}"><b>{e(x["text"])}</b><span class="g-by">{e(x["by"])}</span></li>'
                   for i, x in enumerate(g["strong"], 1))
    watch = "".join(f'<li data-k="{n + i}"><b>{e(x["text"])}</b><span class="g-tip"><em>Ask for</em>{e(x["tip"])}</span>'
                    f'<span class="g-by">{e(x["by"])}</span></li>' for i, x in enumerate(g["watch"], 1))
    return fig("weigh", f'<div class="g-weigh"><div class="g-col" data-side="strong"><h3>{{{{ICON:circle-check}}}}Strong at</h3>'
               f'<ul>{good}</ul></div><div class="g-col" data-side="watch"><h3>{{{{ICON:alert}}}}Watch for</h3><ul>{watch}</ul></div></div>',
               "<b>Strong at, watch for</b> — each read from what the builds showed, under it the build that showed it; "
               "under a limit, what to put in the ask.", board=False)


OPENERS = {"a", "all", "an", "any", "both", "each", "every", "it", "its", "my", "no", "none", "nothing", "our", "some", "that",
           "the", "their", "there", "these", "they", "this", "those", "we", "you", "your"}


def clause(s: str) -> str:
    """A wait as it joins «Until you answer, …»: no final stop, and a common first word in lower case (a name keeps its own)."""
    s = s.strip().rstrip(".")
    w = s.split(" ", 1)[0]
    return s[:1].lower() + s[1:] if w.lower() in OPENERS and (len(w) == 1 or w[1:].islower()) else s


def fig_waiting(g: dict) -> str:
    waits = [q["waits"] for q in g["asks"] if q.get("waits")]
    head = f"Until you answer, {'; '.join(clause(w) for w in waits)}." if waits else "Nothing waits on these answers; they shape what comes next."
    asks = []
    for i, q in enumerate(g["asks"], 1):
        rec = q.get("rec", 0)
        opts = "".join(f'<label><input type="radio" name="ask{i}" value="{e(o["label"])}"{" checked" if j == rec else ""}>'
                       f'<b>{"★ " if j == rec else ""}{e(o["label"])}</b><span class="g-chg"><em>Changes</em>{e(o["changes"])}</span>'
                       f'<span class="g-who"><em>Who acts</em>{e(o["who"])}</span></label>' for j, o in enumerate(q["options"]))
        asks.append(f'<li data-k="{i}"><p class="q">{e(q["q"])}</p><div class="g-opts">{opts}</div>'
                    f'<input class="g-note-in" type="text" aria-label="A note on question {i}, optional" placeholder="A note, if you want one"></li>')
    return fig("waiting", f'<p class="g-wait">{e(head)} ★ is the recommendation; each option says what it changes and who acts.</p>'
               f'<ol class="g-asks">{"".join(asks)}</ol><button class="g-copy" type="button">Copy answers</button>'
               '<pre class="g-copied" hidden></pre>',
               "<b>Waiting on you</b> — pick, copy, paste the lines back in chat.", board=False)


# ── scaffold ────────────────────────────────────────────────────────────────

def problems(work: Path, g: dict) -> list[str]:
    """What the page needs from the ledger and does not have; scaffold and lint refuse on any of them."""
    out = []
    if not g.get("promise"):
        out.append("promise is empty: the skill's promise, one line")
    lab = g.get("labels") or {}
    out += [f"labels.{ax}.name is empty: one domain (what it works on) and one verb (what it does), from the host's list"
            for ax in ("domain", "verb") if not (lab.get(ax) or {}).get("name")]
    out += [f"labels.{ax}.icon {lab[ax]['icon']!r} is not an icon id (lowercase letters, digits and hyphens)"
            for ax in ("domain", "verb") if (lab.get(ax) or {}).get("icon") and not ICON_ID.fullmatch(lab[ax]["icon"])]
    w = g.get("why") or {}
    out += [f"why.{k} is empty: {say}" for k, say in (("need", "what asked for the skill"), ("keep", "the verdict, a few words"),
                                                       ("line", "the verdict's reason, one line")) if not w.get(k)]
    runs = {r["id"] for r in g["runs"]}
    for i, c in enumerate(g.get("capabilities") or [], 1):
        out += [f"capabilities[{i}].{k} is empty" for k in ("id", "name", "line") if not c.get(k)]
        if c.get("from") not in FROM:
            out.append(f"capabilities[{i}].from is not one of {', '.join(FROM)}")
        if c.get("from") == "here" and c.get("run") not in runs:
            out.append(f"capabilities[{i}]: tried here, but its run is not in the ledger")
        out += [f"capabilities[{i}]: still {s} is not in page/" for s in stills_of(g, c) if not (work / "page" / s).is_file()]
        if not stills_of(g, c):
            out.append(f"capabilities[{i}]: no still")
    out += [f"range: still {x.get('still')} is not in page/" for x in g.get("range") or []
            if not (x.get("still") and (work / "page" / x["still"]).is_file())]
    ids = {c.get("id") for c in g.get("capabilities") or []}
    for i, u in enumerate(g.get("uses") or [], 1):
        if not (u.get("use") and u.get("ask")):
            out.append(f"uses[{i}]: a use and an ask, both")
        if u.get("cap") and u["cap"] not in ids:
            out.append(f"uses[{i}].cap {u['cap']} is not a capability")
    for side, need in (("strong", ("text", "by")), ("watch", ("text", "tip", "by"))):
        out += [f"{side}[{i}].{k} is empty" for i, x in enumerate(g.get(side) or [], 1) for k in need if not x.get(k)]
    out += [f"{k}: none written" for k in ("capabilities", "uses", "strong", "watch") if not g.get(k)]
    closed = g.get("closed")
    if closed:
        if not (closed.get("date") and closed.get("answers")):
            out.append("closed: a date and the answers given, both")
        if g.get("asks"):
            out.append("asks: a closed guide asks nothing; move the answers to closed.answers")
    elif not g.get("asks"):
        out.append("asks: none written (or close the guide: closed.date and closed.answers)")
    for i, q in enumerate(g.get("asks") or [], 1):
        opts = q.get("options") or []
        if not q.get("q") or len(opts) < 2:
            out.append(f"asks[{i}]: a question and two options at least")
        if not 0 <= q.get("rec", 0) < len(opts):
            out.append(f"asks[{i}].rec names no option")
        for j, o in enumerate(opts, 1):
            out += [f"asks[{i}].options[{j}].{k} is empty: an answer that changes nothing is not a question; say what it changes "
                    f"(a file, a step, a spend) and who acts, or drop it" for k in ("label", "changes", "who") if not o.get(k)]
    return out + opening.problems(work, g) + inside.problems(work)


def labels(g: dict) -> str:
    """The skill's two labels, what it works on and what it does, at the top of the page; then the skills that share both."""
    lab, chips = g["labels"], ""
    for ax, word in (("domain", "Domain"), ("verb", "Verb")):
        icon = "{{ICON:%s}}" % lab[ax]["icon"] if lab[ax].get("icon") else ""
        chips += (f'<span class="g-label" data-axis="{ax}" title="{e(lab[ax].get("plain", ""))}"><em>{word}</em>'
                  f'{icon}<b>{e(lab[ax]["name"])}</b></span>')
    same = lab.get("same") or []
    if same:
        chips += f'<span class="g-same">Same two labels: <b>{e(", ".join(same))}</b></span>'
    return f'<p class="g-labels">{chips}</p>'


def closed_fact(g: dict) -> str:
    c = g.get("closed")
    return f"\n      <span>{{{{ICON:flag}}}}Closed <b>{e(c['date'])}</b></span>" if c and c.get("date") else ""


def sections(g: dict) -> list[dict]:
    """The page's sections; a closed guide (its questions answered, `closed` in the ledger) ends on the one before Waiting."""
    return [{"id": s, "clip": c, "title": title, "icon": icon} for s, c, title, icon in SECTIONS
            if not (s == "waiting" and g.get("closed"))]


def figs_of(work: Path, g: dict, sid: str) -> list[tuple[str, str]]:
    if sid == "glance":
        return [("glance", fig("glance", *opening.glance(g)))]
    if sid == "can":
        return [("caps", fig_caps(work, g))] + ([("range", fig_range(work, g))] if g.get("range") else [])
    if sid == "inside":
        d = inside.data(work)
        return [("parts", fig("parts", inside.parts(d), "A floor for each moment the skill reaches the model and a cube for each "
                              "thing on it, coloured by its type. Hover any item for what it does and where it is written; "
                              "pick a type under the floors to see it alone.")),
                ("steps", fig("steps", inside.steps(d), "The steps in order, the gates that guard each one and where every answer "
                              "leads; a bracket beside the steps marks what a loop repeats."))]
    return {"use": [("uses", fig("uses", *opening.uses(g), board=False))], "weigh": [("weigh", fig_weigh(g))],
            "waiting": [("waiting", fig_waiting(g))]}.get(sid, [])


def faces() -> str:
    """The caption face, inlined: Computer Modern through KaTeX's two Main cuts (assets/fonts/)."""
    fonts = Path(__file__).resolve().parent.parent / "assets" / "fonts"
    return "".join(f'  @font-face {{ font-family: "GSG CM"; font-style: normal; font-weight: {wt}; font-display: swap; '
                   f'src: url(data:font/woff2;base64,{base64.b64encode((fonts / f"KaTeX_Main-{cut}.woff2").read_bytes()).decode()}) format("woff2"); }}\n'
                   for cut, wt in CM)


def cmd_scaffold(a) -> int:
    work, g = a.work, load(a.work)
    bad = problems(work, g)
    if bad:
        for line in bad:
            print("scaffold:", line)
        print("scaffold: STOP — write these in guide.json first (references/page.md §1)")
        return 1
    page = work / "page"
    (page / "txt").mkdir(parents=True, exist_ok=True)
    (page / "shots").mkdir(exist_ok=True)
    secs = sections(g)
    # the page's voice: --voice, else the one it was recorded in, else gabe-voice's queue (operator ruling 2026-12-01)
    was = json.loads((page / "narration.json").read_text(encoding="utf-8")) if (page / "narration.json").is_file() else {}
    narration = {"title": g["title"], "slug": f"{g['skill']}-guide",
                 "description": f"What the {g['skill']} skill can do, how to ask for it, where it is strong and what to watch for.",
                 "voice": a.voice or was.get("voice") or "queue", "rate": a.rate or was.get("rate") or "+4%",
                 "font": g.get("font") or "cm",
                 "icons": {"info": INFO, **inside.ICONS, **opening.ICONS, **(g.get("icons") or {})}, "sections": secs}
    (page / "narration.json").write_text(json.dumps(narration, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    parts = [f"""<div class="artifact-page">
  <header>
    <p class="eyebrow">{{{{ICON:search}}}}Skill guide · {e(g['skill'])}</p>
    {labels(g)}
    <h1>{e(g['title'])}</h1>
    <p class="lead" data-focus="hide">{e(g['promise'])}</p>
    {opening.header(g, closed_fact(g))}
  </header>
"""]
    for i, s in enumerate(secs, 1):
        parts.append(f"""
  <!-- ── {s['id']} ── -->
  <section class="sec" data-sec="{(i - 1) % 9 + 1}" id="{s['id']}">
    <div class="sec-head"><h2>{{{{ICON:{s['icon']}}}}}{e(s['title'])}</h2></div>
    {{{{LISTEN:{s['clip']}:Listen}}}}
    {{{{TX:{s['clip']}}}}}
""")
        for fid, block in figs_of(work, g, s["id"]):
            parts.append(block)
        parts.append(f"    {{{{NEXT:{s['id']}}}}}\n  </section>\n")
        tx = page / "txt" / f"{s['clip']}.txt"
        if not tx.exists():
            stub = [f"TODO: the script of «{s['title']}». One spoken paragraph per line; each figure below lands the paragraph before it."]
            stub += [f"@fig {fid}" for fid, _ in figs_of(work, g, s["id"])]
            tx.write_text("\n".join(stub) + "\n", encoding="utf-8")
    if g.get("record"):
        parts.append(f'  <p class="g-record" data-focus="hide">{{{{ICON:archive}}}}{e(g["record"])}</p>\n')
    parts.append("</div>\n")
    (page / "body.html").write_text("".join(parts), encoding="utf-8")
    assets = Path(__file__).resolve().parent.parent / "assets"
    (page / "page.css").write_text(faces() + (assets / "guide-page.css").read_text(encoding="utf-8"), encoding="utf-8")
    (page / "page.js").write_text((assets / "guide-page.js").read_text(encoding="utf-8"), encoding="utf-8")
    print(f"guide: wrote {page}/ (narration.json, body.html, page.css, page.js; scripts kept: "
          f"{sum(1 for s in secs if (page / 'txt' / (s['clip'] + '.txt')).read_text().find('TODO') < 0)} of {len(secs)} written)")
    return 0


ABBR = re.compile(r"\b(?:e\.g|i\.e|etc|vs|cf)\.", re.I)   # a stop that does not end a sentence


def first_sentence(tx: Path) -> str:
    """A script's first spoken sentence, as heard: cues out, a number as shown, an abbreviation's stop kept inside the
    sentence, then case, punctuation (curly quotes too) and spacing folded."""
    for line in tx.read_text(encoding="utf-8").splitlines():
        if line.strip() and not line.startswith("@") and "TODO" not in line:
            s = re.sub(r"\[\[[^\]]*\]\]", "", re.sub(r"\[\[n:([^|\]]+)\|[^\]]+\]\]", r"\1", line))
            s = ABBR.sub(lambda m: m.group(0).replace(".", "\0"), s.strip())
            s = re.split(r"(?<=[.!?])\s", s, maxsplit=1)[0].replace("\0", "")
            return " ".join(re.sub(r"[^\w\s]", " ", s.lower()).split())
    return ""


def same_opening(work: Path, g: dict) -> tuple[list[str], int]:
    """Each guide opens on its own skill: no opening sentence shared word for word with a sibling guide's. Returns the
    refusals and how many sibling guides were compared."""
    own = work / "page" / "txt" / f"{sections(g)[0]['clip']}.txt"
    first = first_sentence(own) if own.is_file() else ""
    here = work.resolve()
    sibs = [s for s in sorted(here.parent.glob("*/page/txt/00-*.txt")) if here not in s.parents]
    return ([f"{own.name}: its opening sentence is the {sib.parents[2].name} guide's, word for word; open on this skill"
             for sib in sibs if first and first_sentence(sib) == first], len({s.parents[2] for s in sibs}))


def cmd_lint(a) -> int:
    g = load(a.work)
    known = ledger_numbers(g) | inside.numbers(a.work)
    bad = problems(a.work, g)
    for s in sections(g):
        tx = a.work / "page" / "txt" / f"{s['clip']}.txt"
        if not tx.is_file() or "TODO" in tx.read_text(encoding="utf-8"):
            bad.append(f"{s['clip']}: not written")
            continue
        for shown in PAIR.findall(tx.read_text(encoding="utf-8")):
            for n in NUM.findall(shown):
                if norm(n) not in known:
                    bad.append(f"{s['clip']}: «{shown}» — {n} is not in the ledger (add it to extra_numbers with its source)")
    shared, n = same_opening(a.work, g)
    bad += shared
    for line in bad:
        print("lint:", line)
    print(f"lint: {'FAIL' if bad else 'PASS'} · {len(known)} numbers in the ledger · "
          + (f"its opening compared with {n} other guide{'' if n == 1 else 's'}" if n
             else "no other guide beside it, so its opening was compared with none"))
    return 1 if bad else 0


# ── evidence ────────────────────────────────────────────────────────────────

def sources(work: Path, g: dict) -> list[tuple[str, str, Path, str | None]]:
    """(what, run, path, the sha it was recorded with) for every source of the page."""
    out = [("SKILL.md", "—", Path(g["skill_dir"]) / "SKILL.md", (g.get("footprint") or {}).get("skill_md_sha")),
           ("brief", "—", at(work, g.get("brief") or "brief.md"), None)]
    y = g.get("yardstick") or {}
    if y.get("page"):
        out.append(("yardstick page", "—", at(work, y["page"]), None))
    if y.get("still"):
        out.append(("yardstick still", "—", work / "page" / y["still"], None))
    for c in g.get("compare", []):
        if c.get("transcript"):
            out.append((f"transcript: {c['label']}", "then", Path(c["transcript"]), c.get("transcript_sha")))
    for r in g["runs"]:
        if r.get("prompt_sha"):
            out.append(("prompt", r["id"], at(work, r["prompt"]), r["prompt_sha"]))
        if r.get("cost"):
            out.append(("transcript", r["id"], Path(r["cost"]["transcript"]), r["cost"]["transcript_sha"]))
        for ch in r.get("checks", []):
            if ch.get("log"):
                out.append((f"log: {ch['name']}", r["id"], at(work, ch["log"]), ch["sha"]))
        if r.get("page"):
            out.append(("page", r["id"], at(work, r["page"]), None))
        for key in ("still", "still_light"):   # stills are relative to page/, where the builder embeds them from
            if r.get(key):
                out.append((key.replace("_", " "), r["id"], work / "page" / r[key], None))
    w = g.get("why") or {}
    if w.get("use_still"):
        out.append(("still", "why", work / "page" / w["use_still"], None))
    for c in g.get("capabilities", []):
        out += [("still", f"can: {c['id']}", work / "page" / s, None) for s in stills_of(g, c)]
        if c.get("page"):
            out.append(("page", f"can: {c['id']}", at(work, c["page"]), None))
    out += [("still", f"range: {x['name']}", work / "page" / x["still"], None) for x in g.get("range", [])]
    out.append(("topology", "inside", work / "topology.json", None))
    have = {p for _, _, p, _ in out}
    out += [(f"{what}, light", rid, tw, None) for what, rid, p, _ in list(out)
            if "still" in what and (tw := p.with_name(f"{p.stem}-light{p.suffix}")) not in have and tw.is_file()]
    return out


def cmd_evidence(a) -> int:
    work, g = a.work, load(a.work)
    rows, stale = [], []
    for what, rid, p, want in sources(work, g):
        now = sha(p) if p.is_file() else None
        state = "missing" if now is None else ("recorded" if want is None else ("same" if now == want else "CHANGED"))
        if state in ("missing", "CHANGED") and want is not None:
            stale.append(f"{rid} {what}: {p} {state}")
        rows.append(f"<tr data-state=\"{state}\"><td>{e(rid)}</td><td>{e(what)}</td><td><code>{e(p)}</code></td>"
                    f"<td><code>{e((now or '—')[:16])}</code></td><td>{e(state)}</td></tr>")
    if stale:
        for s in stale:
            print("evidence: stale:", s)
        print("evidence: STOP — a source changed since it was recorded; re-measure or re-check it")
        return 1
    costs = []
    rows_ = [(r["level"], r, r.get("cost")) for r in g["runs"]] + [(f"then: {c['label']}", c, c) for c in g.get("compare", [])]
    for name, row, c in rows_:   # a run keeps its tokens under cost, a compare row on itself; a note is written by hand
        if c and "output" in c:
            v = opening.usd(g, row)
            how = "" if v is None else (" (reported)" if row.get("usd_reported") is not None else " (rates)")
            costs.append(f"<tr><td>{e(name)}</td><td>{e(', '.join(c['models']))}</td><td>{mins(c['wall_min'])}</td>"
                         f"<td>{mins(c['model_min'])}</td><td>{mins(c['tool_min'])}</td><td>{c['turns']}</td><td>{c['output']:,}</td>"
                         f"<td>{c['cache_read']:,}</td><td>{c.get('cache_write', 0):,}</td><td>{c.get('input', 0):,}</td>"
                         f"<td>{'—' if v is None else f'{v:.3f}'}{how}</td><td>{e(c.get('note') or row.get('note') or '')}</td></tr>")
    rt = g.get("rates") or {}
    rates = (f"Rates: {e(rt.get('source'))}, {e(rt.get('date') or '—')}; USD per million tokens: "
             + "; ".join(f"{e(m)} {', '.join(f'{k} {v}' for k, v in r.items())}" for m, r in (rt.get("models") or {}).items())
             + (f"; web search USD {rt['web_search_per_k']} per 1,000" if rt.get("web_search_per_k") else "") + "."
             if rt.get("source") else "No rates in the ledger: each USD is the one Claude Code reported.")
    reads = "".join(f"<tr><td>{e(r['level'])}</td><td><code>{e(f)}</code></td><td>{v:,}</td></tr>"
                    for r in g["runs"] if r.get("cost") for f, v in r["cost"]["skill_reads"].items())
    out = a.out or work / "page" / f"{g['skill']}-guide.evidence.html"
    out.write_text(EVIDENCE.format(title=e(g["title"]), skill=e(g["skill"]), date=e(g["date"]), rows="".join(rows),
                                   costs="".join(costs), reads=reads, rates=rates), encoding="utf-8")
    print(f"evidence: wrote {out} · {len(rows)} sources, all as recorded")
    return 0


EVIDENCE = """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark"><title>{title}: evidence</title><style>
:root{{--bg:#f7f7f5;--ink:#1d1d1b;--soft:#5b5b57;--rule:#d9d9d4;--ok:#1f7a4d;--bad:#b3261e}}
@media (prefers-color-scheme: dark){{:root{{--bg:#141413;--ink:#e8e8e3;--soft:#a3a39c;--rule:#33332f;--ok:#5cc28e;--bad:#f08b83}}}}
body{{margin:0;background:var(--bg);color:var(--ink);font:15px/1.6 ui-monospace,monospace}}main{{max-width:72rem;margin:0 auto;padding:24px 16px}}
h1{{font-size:1.4em}}h2{{font-size:1.1em;margin-top:2em}}table{{border-collapse:collapse;width:100%;font-size:.92em}}
td,th{{border-bottom:1px solid var(--rule);padding:6px 8px;text-align:left;vertical-align:top}}code{{word-break:break-all}}
tr[data-state=same] td:last-child{{color:var(--ok)}}p{{color:var(--soft)}}.wrap{{overflow-x:auto}}</style></head><body><main>
<h1>{title}: evidence</h1><p>The guide's page and the runs behind it come from these sources. The page shows each mode's cost in USD and its
time; the full counts below stay here and in the host's dashboard. Each source was hashed when it was recorded and is hashed again
when this book is built; a source whose bytes changed stops the build. Transcripts are read for numbers, labels and paths only, never their text.</p>
<h2>Sources</h2><div class="wrap"><table><thead><tr><th>For</th><th>What</th><th>Path</th><th>sha256 now</th><th>State</th></tr></thead><tbody>{rows}</tbody></table></div>
<h2>Cost, run by run (cost.py measure)</h2><div class="wrap"><table><thead><tr><th>Run</th><th>Model</th><th>Wall</th><th>Model's time</th><th>Tools' time</th>
<th>Turns</th><th>Output</th><th>Cache read</th><th>Cache written</th><th>New input</th><th>USD</th><th>Note</th></tr></thead><tbody>{costs}</tbody></table></div>
<p>{rates}</p>
<h2>What each run read of the skill</h2><div class="wrap"><table><thead><tr><th>Run</th><th>File</th><th>Bytes</th></tr></thead><tbody>{reads}</tbody></table></div>
<p>{skill} · {date}</p></main></body></html>
"""


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("init")
    p.add_argument("work", type=Path)
    p.add_argument("--skill", required=True)
    p.add_argument("--subject", required=True)
    p.add_argument("--kind", choices=("visual", "text"), default="visual")
    p.add_argument("--model", default="claude-sonnet-5-5")
    p = sub.add_parser("footprint")
    p.add_argument("work", type=Path)
    p = sub.add_parser("cost")
    p.add_argument("work", type=Path)
    p.add_argument("run")
    p.add_argument("transcript")
    p.add_argument("--needle")
    p.add_argument("--usd", type=float, help="the cost Claude Code reported for the run (claude -p prints total_cost_usd)")
    p = sub.add_parser("compare")
    p.add_argument("work", type=Path)
    p.add_argument("label")
    p.add_argument("transcript")
    p.add_argument("--usd", type=float, help="the cost Claude Code reported for that build")
    p = sub.add_parser("check")
    p.add_argument("work", type=Path)
    p.add_argument("run")
    p.add_argument("name")
    p.add_argument("state", choices=STATES)
    p.add_argument("--detail")
    p.add_argument("--log")
    p = sub.add_parser("scaffold")
    p.add_argument("work", type=Path)
    p.add_argument("--voice", help="\"queue\" (gabe-voice picks the reader), a queue voice such as edge:en-US-AndrewNeural "
                                   "(pinned); a bare edge-tts name is refused at record since 2026-12-03 (write edge:<name>); "
                                   "default: the page's own, else queue")
    p.add_argument("--rate", help="default: the page's own, else +4%%")
    p = sub.add_parser("lint")
    p.add_argument("work", type=Path)
    p = sub.add_parser("evidence")
    p.add_argument("work", type=Path)
    p.add_argument("-o", "--out", type=Path)
    a = ap.parse_args()
    a.work = a.work.expanduser()
    return {"init": cmd_init, "footprint": cmd_footprint, "cost": cmd_cost, "compare": cmd_compare, "check": cmd_check,
            "scaffold": cmd_scaffold, "lint": cmd_lint, "evidence": cmd_evidence}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main())
