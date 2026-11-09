#!/usr/bin/env python3
"""Function Console Journeys: writes body.html and narration.json for gabe-artifact's narrated builder.

Five journeys walk the element lab's console (command, middle, portrait) on one function of Gustify's
POST /cooking/sessions/{session_id}/complete, the endpoint the lab draws. The middle's cards, the tables, the endings and
the tests come from cards.json (the frozen page's AE_DATA, gustify map head 05007957); the portrait's facts are the map's,
read for this page. The sketches are the console as the lab draws it, always in the Apple dark skin; each step of a
journey is an overlay the voice lights (data-k), and a dashed blue outline is a candidate the lab does not draw yet.
Every script opens on its section's title and goal: the build stops if one does not.

  python3 build.py                                   body.html + narration.json
  heavy <kokoro python> <skill>/tools/narrate-kokoro.py .     the voice (mp3/)
  python3 <skill>/tools/narrate-build.py . -o function-journeys.html
"""
import json
import subprocess
import sys
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
SKILL = HERE.parents[2] / "skills" / "gabe-artifact"
DATA = json.loads((HERE / "cards.json").read_text(encoding="utf-8"))

EXTRA = {  # Lucide geometry the kit's starter set lacks
    "table": '<path d="M12 3v18"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/>',
    "smartphone": '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
    "braces": '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>',
    "zoom-in": '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/>',
    "circle-help": '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    "mouse-pointer-click": '<path d="M14 4.1 12 6"/><path d="m5.1 8-2.9-.8"/><path d="m6 12-1.9 2"/><path d="M7.2 2.2 8 5.1"/><path d="M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z"/>',
    "square-dashed": '<path d="M5 3a2 2 0 0 0-2 2"/><path d="M19 3a2 2 0 0 1 2 2"/><path d="M21 19a2 2 0 0 1-2 2"/><path d="M5 21a2 2 0 0 1-2-2"/><path d="M9 3h1"/><path d="M9 21h1"/><path d="M14 3h1"/><path d="M14 21h1"/><path d="M3 9v1"/><path d="M21 9v1"/><path d="M3 14v1"/><path d="M21 14v1"/>',
}
KIT_ICONS = json.loads(subprocess.check_output([sys.executable, str(SKILL / "tools" / "narrate-build.py"), "--icons"]))
ICONS = {**KIT_ICONS, **EXTRA}

# ── the app's look: Apple dark (docs/design/workflow-panel/_ae-apple.css) ──
INK, SOFT, MUTED, FAINT = "#fff", "rgba(235,235,245,.82)", "rgba(235,235,245,.6)", "rgba(235,235,245,.28)"
CARD, RAISED, HAIR, TRACK, SEL = "#1c1c1e", "#2c2c2e", "rgba(84,84,88,.65)", "rgba(118,118,128,.24)", "#636366"
ACC, CAND, GOD, AMBER, RCOL, WCOL = "#0a84ff", "#64d2ff", "#ff453a", "#ff9f0a", "#30d158", "#ff9f0a"
ROLE = {"accessor": "#40c8e0", "pure": "#8e8e93", "caller": "#0a84ff", "gate": "#ffd60a", "none": "#48484a"}
KIND = {"ending": "#ff9f0a", "table": "#ac8e68", "schema": "#bf5af2", "function": "#7d7aff", "test": "#30d158",
        "gate": "#ffd60a", "client": "#ff6482", "in-flight": "#98989d"}
END = {"success": "#30d158", "refusal": "#ff9f0a", "framework": "#98989d", "validation": "#bf5af2", "uncaught": "#ff453a"}
STAGES = ["EDGE", "GATE", "INPUT", "HANDLER", "EFFECTS", "ANSWER", "UNCAUGHT", "NONE"]
FS = '-apple-system, BlinkMacSystemFont, &quot;SF Pro Text&quot;, &quot;Segoe UI&quot;, system-ui, sans-serif'

CARDS = DATA["cards"]
COUNT = {k: sum(1 for c in CARDS if c["role"] == k) for k in ROLE}
STAGE_N = {st: sum(1 for c in CARDS if c["stage"] == st) for st in ("GATE", "HANDLER", "NONE")}
TABS = [("ending", "flag", len(DATA["endings"])), ("table", "table", len(DATA["tables"])), ("schema", "braces", 2),
        ("function", "fn", len(CARDS)), ("test", "check", len(DATA["tests"])), ("gate", "shield-check", 22),
        ("client", "smartphone", 1), ("in-flight", "activity", 10)]   # schema · gate · client · in-flight: the lab's head
CELLS = [("Q", "Overview", "eye", SOFT), ("W", "Call chain", "git-branch", KIND["function"]), ("E", "Data", "database", KIND["table"]),
         ("R", "Decides", "gavel", KIND["gate"]), ("T", "Record", "git-commit", "#98989d"), ("A", "Tests", "list-checks", KIND["test"]),
         ("S", "ending", "flag", KIND["ending"]), ("D", "table", "table", KIND["table"]), ("F", "schema", "braces", KIND["schema"]),
         ("G", "function", "fn", KIND["function"]), ("Z", "test", "check", KIND["test"]), ("X", "gate", "shield-check", KIND["gate"]),
         ("C", "client", "smartphone", KIND["client"]), ("V", "in-flight", "activity", KIND["in-flight"]), ("B", "Clear", "x", "#98989d")]
VIEWS = [("Overview", "eye"), ("Call chain", "git-branch"), ("Data", "database"), ("Decides", "gavel"), ("Record", "git-commit"),
         ("Tests", "list-checks")]
CS_BADGES = {"W": 4, "E": 10, "R": 5, "A": 4}   # complete_session's counts on the lab's command

# ── svg atoms ──
def tw(s, size=13):
    return len(s) * size * 0.57


def T(x, y, s, size=13, fill=INK, anchor="start", weight=400, ls=None, italic=False, mono=False):
    a = f' text-anchor="{anchor}"' if anchor != "start" else ""
    w = f' font-weight="{weight}"' if weight != 400 else ""
    l = f' letter-spacing="{ls}"' if ls else ""
    i = ' font-style="italic"' if italic else ""
    m = ' class="mono"' if mono else ""
    return f'<text x="{x:g}" y="{y:g}" font-size="{size:g}" fill="{fill}"{a}{w}{l}{i}{m}>{escape(s)}</text>'


def R(x, y, w, h, rx=0, fill="none", stroke=None, sw=1, dash=None, cls="", op=None):
    s = f' stroke="{stroke}" stroke-width="{sw:g}"' if stroke else ""
    d = f' stroke-dasharray="{dash}"' if dash else ""
    c = f' class="{cls}"' if cls else ""
    o = f' opacity="{op:g}"' if op is not None else ""
    return f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" rx="{rx:g}" fill="{fill}"{s}{d}{c}{o}/>'


def C(cx, cy, r, fill, stroke=None, sw=1):
    s = f' stroke="{stroke}" stroke-width="{sw:g}"' if stroke else ""
    return f'<circle cx="{cx:g}" cy="{cy:g}" r="{r:g}" fill="{fill}"{s}/>'


def G(inner, title=None, k=None, cls=""):
    t = f"<title>{escape(title)}</title>" if title else ""
    kk = f' data-k="{k}"' if k else ""
    c = f' class="{cls}"' if cls else ""
    return f"<g{c}{kk}>{t}{''.join(inner) if isinstance(inner, list) else inner}</g>"


def ico(name, x, y, size, col, sw=2):
    if name == "fn":
        return T(x + size / 2, y + size * 0.84, "ƒ", size * 1.1, col, "middle", 700, italic=True)
    return (f'<svg x="{x:g}" y="{y:g}" width="{size:g}" height="{size:g}" viewBox="0 0 24 24" fill="none" stroke="{col}" '
            f'stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round">{ICONS[name]}</svg>')


def ring(r, col=ACC, pad=3, rx=8, dash=None, sw=2.5):
    x, y, w, h = r
    return R(x - pad, y - pad, w + 2 * pad, h + 2 * pad, rx, "none", col, sw, dash, cls="hl")


def badge(n, x, y, col=ACC):
    return C(x, y, 10, col, "#000", 1.5) + T(x, y + 4.5, str(n), 13, "#001018" if col == CAND else "#fff", "middle", 700)


def rowmark(n, i, rows=1, col=ACC):
    """Marks portrait rows i..i+rows-1 as one list selection: a tint behind them, a bar in the panel's left margin,
    the step's badge in the gutter. Rows are 18 units apart, so an outline would cross a neighbour's text; this never does."""
    top, bot = 106 + i * 18 - 12.5, 106 + (i + rows - 1) * 18 + 2.5
    return (R(757, top, 226, bot - top, 4, col, cls="hlf", op=.16)
            + f'<line class="hl" x1="755" y1="{top + 1:g}" x2="755" y2="{bot - 1:g}" stroke="{col}" stroke-width="3" stroke-linecap="round"/>'
            + badge(n, 745, 106 + i * 18 - 5, col))


def pill(x, y, s, col=ACC, anchor="start", ink="#fff"):
    w = tw(s) + 18
    x = x - w if anchor == "end" else x - w / 2 if anchor == "middle" else x
    return R(x, y - 15, w, 22, 11, col) + T(x + 9, y, s, 13, ink, weight=600)


def cand_tag(x, y, s, anchor="start"):
    return pill(x, y, "+ " + s, CAND, anchor, "#001018")


def cover(x, y, w, h):
    """A candidate drawn over a panel: what the lab could show there, outlined dashed blue."""
    return R(x, y, w, h, 10, "#06121a", CAND, 2, "7 5")


def ov(k, inner):
    return G(inner, k=k, cls="ov")


def center(r):
    x, y, w, h = r
    return (round(x + w / 2), round(y + h / 2))


# ── the console's geometry (viewBox 1000 × 440) ──
MID, POR, CMD = (126, 10, 616, 420), (752, 10, 238, 252), (752, 270, 238, 160)
BANDS = [("EDGE", 24), ("GATE", 44), ("INPUT", 24), ("HANDLER", 84), ("EFFECTS", 24), ("ANSWER", 24), ("NONE", 40)]
BX, BW, CX0, CW = 132, 606, 228, 506
BY = {}
_y = 116
for _n, _h in BANDS:
    BY[_n] = (_y, _h)
    _y += _h + 5


def band_rect(st):
    return (BX, BY[st][0], BW, BY[st][1])


def tab_rects(lit):
    out, x, wl = {}, 136, 128
    wo = (596 - wl) / (len(TABS) - 1)
    for k, _, _ in TABS:
        w = wl if k == lit else wo
        out[k] = (x, 52, w, 26)
        x += w
    return out


def chip_rects(chips):
    out, x = {}, 136
    for name, n, _ in chips:
        w = tw(f"{name} {n}") + 30
        out[name] = (x, 86, w, 22)
        x += w + 6
    return out


ROLE_CHIPS = [(r, COUNT[r], ROLE[r]) for r in ("accessor", "pure", "caller", "gate", "none")]


def card_layout():
    pos, by = {}, {"GATE": [], "HANDLER": [], "NONE": []}
    for c in CARDS:
        by[c["stage"]].append(c)
    g = by["GATE"]
    cw = (CW - (len(g) - 1) * 4) / len(g)
    for i, c in enumerate(g):
        pos[c["file"] + "::" + c["name"]] = (CX0 + i * (cw + 4), BY["GATE"][0] + 4, cw, 36)
    h = by["HANDLER"]
    per = (len(h) + 1) // 2
    cw = (CW - (per - 1) * 4) / per
    for i, c in enumerate(h):
        r, col = divmod(i, per)
        pos[c["file"] + "::" + c["name"]] = (CX0 + col * (cw + 4), BY["HANDLER"][0] + 4 + r * 40, cw, 36)
    for i, c in enumerate(by["NONE"]):
        pos[c["file"] + "::" + c["name"]] = (CX0 + i * (cw + 4), BY["NONE"][0] + 4, cw, 32)
    return pos


POS = card_layout()


def card(name):
    for c in CARDS:
        if c["name"] == name:
            return POS[c["file"] + "::" + name]
    raise KeyError(name)


def cell(letter):
    i = [c[0] for c in CELLS].index(letter)
    r, c = divmod(i, 5)
    return (763 + c * 44, 296 + r * 44, 40, 38)


def prow(i, n=1):
    return (762, 106 + i * 18 - 14, 218, 18 * n)


# ── panels ──
def minimap():
    dots = [C(30 + c * 16, 58 + r * 16, 2.6, FAINT) for r in range(20) for c in range(4)]
    return G([R(10, 10, 106, 420, 12, "none", "rgba(235,235,245,.3)", 1.2, "5 5"),
              T(63, 32, "MINIMAP", 13, MUTED, "middle", 600, ".05em"), *dots,
              T(63, 400, "follows", 13, MUTED, "middle"), T(63, 418, "the click", 13, MUTED, "middle")],
             "Minimap: left out of these journeys, it follows whatever is clicked")


def tabs(lit):
    out = [R(136, 52, 596, 26, 8, TRACK)]
    for (k, icon, n), (x, y, w, h) in zip(TABS, tab_rects(lit).values()):
        lab = f"{k} {n}" if k == lit else str(n)
        cw = 15 + 5 + tw(lab)
        sx = x + (w - cw) / 2
        inner = [R(x + 2, 54, w - 4, 22, 6, SEL)] if k == lit else []
        inner += [ico(icon, sx, 57.5, 15, KIND[k]), T(sx + 20, 69.5, lab, 13, INK if k == lit else SOFT, weight=600 if k == lit else 400)]
        out.append(G(inner, f"{k} · {n}"))
    return out


def chips(items, title_of=lambda n: n):
    out = []
    for (name, n, col), (x, y, w, h) in zip(items, chip_rects(items).values()):
        out.append(G([R(x, y, w, h, 11, RAISED, HAIR), C(x + 12, y + 11, 4.5, col), T(x + 21, y + 15.5, f"{name} {n}", 13, SOFT)],
                     title_of(name)))
    return out


def bands(filled, names=None):
    out = []
    for n, (y, h) in BY.items():
        label = (names or {}).get(n, "NO STAGE" if n == "NONE" else n)
        if n in filled:
            out.append(R(BX, y, BW, h, 7, "rgba(118,118,128,.12)"))
        else:
            out.append(R(BX, y, BW, h, 7, "none", "rgba(235,235,245,.2)", 1, "4 4"))
        out.append(T(140, y + h / 2 + 4.5, label, 13, MUTED if n in filled else FAINT, weight=600, ls=".04em"))
    return out


def middle(lit="function", picked=None):
    out = [R(*MID, 12, CARD, HAIR), R(136, 19, 46, 20, 6, "rgba(48,209,88,.18)"), T(159, 33.5, "POST", 13, "#30d158", "middle", 700),
           T(190, 33.5, "/cooking/sessions/{session_id}/complete", 13, INK, mono=True), T(732, 33.5, "13 paths · 12 endings", 13, MUTED, "end"),
           f'<line x1="126" x2="742" y1="44" y2="44" stroke="{HAIR}"/>', *tabs(lit), *chips(ROLE_CHIPS), *bands({"GATE", "HANDLER", "NONE"})]
    for c in CARDS:
        x, y, w, h = POS[c["file"] + "::" + c["name"]]
        inner = [R(x, y, w, h, 6, RAISED, HAIR, .6), C(x + 9, y + 10, 4, ROLE[c["role"]]),
                 R(x + 6, y + 19, (w - 12) * .82, 4, 2, "rgba(235,235,245,.3)"), R(x + 6, y + 26, (w - 12) * .5, 4, 2, "rgba(235,235,245,.16)")]
        if c["name"] == "complete_session":
            inner.append(R(x - 1.5, y - 1.5, w + 3, h + 3, 7, "none", GOD, 2))
        if c["name"] == picked:
            inner.append(R(x - 4, y - 4, w + 8, h + 8, 9, "none", INK, 1.5))
        out.append(G(inner, f"{c['name']} · {c['role']} · {c['file'] or 'no file'}"))
    return G(out)


def portrait_empty():
    x, y, w, h = POR
    return G([R(x, y, w, h, 12, CARD, HAIR), T(871, 120, "ƒ", 44, FAINT, "middle", 700, italic=True),
              T(871, 160, "Click a card:", 13, MUTED, "middle"), T(871, 178, "the portrait magnifies it", 13, MUTED, "middle")],
             "Portrait: the magnifier of the one card clicked")


def portrait(fn, sub, view, rows):
    x, y, w, h = POR
    out = [R(x, y, w, h, 12, CARD, HAIR), C(772, 31, 11, "rgba(125,122,255,.22)"), T(772, 36.5, "ƒ", 15, KIND["function"], "middle", 700, italic=True),
           T(790, 35, fn, 13, INK, weight=700), T(790, 52, sub, 13, MUTED), R(762, 62, 218, 24, 7, TRACK)]
    sw = 218 / 6
    for i, (name, icon) in enumerate(VIEWS):
        sx = 762 + i * sw
        inner = [R(sx + 2, 64, sw - 4, 20, 5, SEL)] if name == view else []
        inner.append(ico(icon, sx + sw / 2 - 7.5, 66.5, 15, INK if name == view else MUTED))
        out.append(G(inner, name))
    for i, r in enumerate(rows):
        yy = 106 + i * 18
        kind = r[0]
        if kind == "h":
            out += [T(766, yy, r[1], 13, MUTED, weight=600, ls=".04em"), T(978, yy, r[2], 13, SOFT, "end")]
        elif kind == "t":
            out.append(T(766, yy, r[1], 13, r[4] if len(r) > 4 else INK, italic=len(r) > 5))
            if r[2]:
                out.append(T(978, yy, r[2], 13, r[3] if len(r) > 3 else SOFT, "end", 600))
        elif kind == "dot":
            out += [C(770, yy - 4.5, 4.5, r[1]), T(780, yy, r[2], 13, INK)]
        elif kind == "rw":
            out.append(T(766, yy, r[1], 13, INK))
            if len(r) > 3:
                out.append(T(940, yy, r[3], 13, MUTED, "end"))
            out += [R(946, yy - 11, 12, 12, 3, RCOL if "r" in r[2] else "none", RCOL if "r" in r[2] else FAINT, 1.2),
                    R(962, yy - 11, 12, 12, 3, WCOL if "w" in r[2] else "none", WCOL if "w" in r[2] else FAINT, 1.2)]
        elif kind == "sq":
            out += ending_squares(766, yy - 12)
    return G(out, f"Portrait: {fn} · {view}")


def ending_squares(x0, y0):
    out = []
    ends = sorted(DATA["endings"], key=lambda e: STAGES.index(e["stage"]))
    for i, e in enumerate(ends):
        x = x0 + i * 17.5
        col = END[e["kind"]]
        pinned = bool(e["tests"])
        stroke, sw = (GOD, 2) if e["code"] == 409 else (col, 1.3)
        out.append(G(R(x, y0, 14, 14, 3, col if pinned else "none", stroke, sw),
                     f"{e['code']} {e['kind']} · {e['stage']} · " + (", ".join(e["tests"]) if pinned else "no test")))
    return out


def command(badges=None, label="level 1"):
    out = [R(*CMD, 12, CARD, HAIR), T(762, 289, "COMMAND", 13, MUTED, weight=600, ls=".05em"), T(980, 289, label, 13, MUTED, "end")]
    for L, name, icon, col in CELLS:
        x, y, w, h = cell(L)
        b = (badges or {}).get(L)
        inner = [R(x, y, w, h, 8, RAISED, HAIR, .6), T(x + 5, y + 14, L, 13, MUTED, weight=600, mono=True), ico(icon, x + 12, y + 18, 16, col)]
        if b:
            inner.append(T(x + w - 4, y + 14, str(b), 13, SOFT, "end"))
        out.append(G(inner, f"{L} · {name}" + (f" · {b}" if b else "")))
    return G(out)


def level2(title, items, back=True):
    """A candidate second level of the command: its cells, drawn over the first."""
    out = [cover(754, 273, 234, 155), T(762, 290, title, 13, CAND, weight=700, ls=".04em")]
    for n, (name, cnt, col) in enumerate(items + ([("Back", "B", None)] if back else [])):
        x, y = 760 + (n % 2) * 114, 298 + (n // 2) * 32
        if col is None:
            out.append(G([R(x, y, 110, 26, 7, RAISED, HAIR), T(x + 9, y + 17.5, "B", 13, MUTED, weight=600, mono=True),
                          T(x + 24, y + 17.5, "Back", 13, SOFT)], "B · Back"))
            continue
        out.append(G([R(x, y, 110, 26, 7, RAISED, CAND, 1), C(x + 11, y + 13, 4.5, col), T(x + 21, y + 17.5, name, 13, INK),
                      T(x + 104, y + 17.5, str(cnt), 13, SOFT, "end")], f"{name} · {cnt}"))
    return out


def cursor(slug, pts):
    p = " ".join(f"{x},{y}" for x, y in pts)
    x, y = pts[-1]
    return (f'<g class="cur" data-fx="{slug}" data-pts="{p}" style="transform:translate({x}px,{y}px)" aria-hidden="true">'
            f'<path d="M0 0 L0 18 L4.6 13.6 L7.6 20.6 L10.4 19.4 L7.4 12.6 L13.4 12.6 Z" fill="#fff" stroke="#000" stroke-width="1.3" '
            f'stroke-linejoin="round"/></g>')


def svg(parts, label):
    return (f'<div class="sk"><svg viewBox="0 0 1000 440" role="img" aria-label="{escape(label)}" font-family="{FS}">'
            f'<rect width="1000" height="440" rx="14" fill="#000"/>{"".join(parts)}</svg></div>')


START = (150, 428)
PORTRAIT_CS = ("complete_session", "cooking.py:544 · 164 lines")
OVER_CS = [("t", "Atomic completion: session,", "", SOFT, SOFT, 1), ("t", "dish history, ingredients.", "", SOFT, SOFT, 1),
           ("dot", ROLE["accessor"], "accessor · async"), ("t", "reached", "L1 · post_complete"), ("t", "returns", "CompletionResult"),
           ("t", "commits", "0 · its caller does")]


def dims(keep):
    return [R(*POS[c["file"] + "::" + c["name"]], 6, "#000", op=.66) for c in CARDS if not keep(c)]


# ── the five journeys ──
def j_find():
    acc = chip_rects(ROLE_CHIPS)["accessor"]
    cs = card("complete_session")
    over = portrait(*PORTRAIT_CS, "Overview", OVER_CS)
    roles = [(r, COUNT[r], ROLE[r]) for r in ("accessor", "pure", "caller", "gate", "none")]
    steps = [
        ov(1, [ring(cell("G")), ring(tab_rects("function")["function"], rx=7), badge(1, cell("G")[0], cell("G")[1])]),
        ov(2, [ring(band_rect("GATE"), pad=1), ring(band_rect("HANDLER"), pad=1), badge(2, BX, BY["GATE"][0]),
               pill(734, BY["EDGE"][0] + 17, " · ".join(f"{'no stage' if st == 'NONE' else st} {n}" for st, n in STAGE_N.items()), anchor="end")]),
        ov(3, [*dims(lambda c: c["role"] == "accessor"), ring(acc, rx=13), badge(3, acc[0], acc[1]),
               pill(CX0, BY["INPUT"][0] + 17, f"{COUNT['accessor']} stay lit · {len(CARDS) - COUNT['accessor']} dimmed")]),
        ov(4, [ring(cs, GOD, 4, sw=3), badge(4, cs[0], cs[1], GOD), pill(cs[0], BY["EFFECTS"][0] + 17, "complete_session · 164 lines · over 50", GOD)]),
        ov(5, [over, ring(POR, pad=-1, rx=12), badge(5, POR[0] + 4, POR[1] + 4)]),
        ov(6, [*level2("LEVEL 2 · ROLES", roles), badge(6, 754, 273, CAND), cand_tag(740, 101.5, "dim, never hide", "end")]),
    ]
    pts = [START, center(cell("G")), center(band_rect("HANDLER")), center(acc), center(cs), (800, 34), (870, 340)]
    base = [minimap(), middle(), portrait_empty(), command()]
    return svg(base + steps + [cursor("cur-find", pts)], "Journey one on the console: G, the accessor chip, the complete_session card")


DATA_ROWS = [("h", "TABLES", "reads 3 · writes 4"), ("rw", "cooking_sessions", "rw"), ("rw", "recipes", "r"),
             ("rw", "recipe_ingredients", "r"), ("rw", "dish_history_events", "w"), ("rw", "ingredient_history_events", "w"),
             ("rw", "pantry_items", "w"), ("rw", "notifications", "w", "via a call"), ("t", "commits", "no · its caller does", AMBER)]


def table_tab():
    written = {"cooking_sessions", "dish_history_events", "ingredient_history_events", "pantry_items"}
    out = [cover(130, 47, 610, 368), *tabs("table")]
    for i, t in enumerate(DATA["tables"]):
        r, c = divmod(i, 2)
        x, y = 146 + c * 296, 92 + r * 34
        inner = [R(x, y, 286, 28, 7, RAISED, HAIR, .6), T(x + 8, y + 18.5, t["name"], 13, INK if t["name"] in written else SOFT),
                 R(x + 250, y + 8, 11, 11, 3, RCOL if "r" in t["rw"] else "none", RCOL if "r" in t["rw"] else FAINT),
                 R(x + 266, y + 8, 11, 11, 3, WCOL if "w" in t["rw"] else "none", WCOL if "w" in t["rw"] else FAINT)]
        if t["name"] in written:
            inner.append(R(x - 2.5, y - 2.5, 291, 33, 9, "none", WCOL, 2))
        out.append(G(inner, f"{t['name']} · {t['rw']}"))
    out.append(cand_tag(146, 392, "Data turns the middle to the table tab"))
    return out


def j_writes():
    data = portrait(*PORTRAIT_CS, "Data", DATA_ROWS)
    commit = prow(8)
    steps = [
        ov(1, [data, ring(cell("E")), badge(1, cell("E")[0], cell("E")[1])]),
        ov(2, [rowmark(2, 1, 6)]),
        ov(3, [rowmark(3, 7)]),
        ov(4, [rowmark(4, 8, col=AMBER)]),
        ov(5, [*table_tab(), badge(5, 130, 47, CAND)]),
        ov(6, [R(763, commit[1] + 1, 216, 17, 4, CARD), T(766, commit[1] + 14, "commits · no", 13, AMBER),
               R(862, commit[1], 116, 19, 9.5, "none", CAND, 1.5, "4 3"), T(920, commit[1] + 14, "post_complete ↗", 13, CAND, "middle", 600),
               badge(6, 990, commit[1] + 9, CAND)]),
    ]
    pts = [START, center(cell("E")), center(prow(1, 6)), center(prow(7)), center(commit), (430, 200), (930, commit[1] + 10)]
    base = [minimap(), middle(picked="complete_session"), portrait(*PORTRAIT_CS, "Overview", OVER_CS), command(CS_BADGES)]
    return svg(base + steps + [cursor("cur-writes", pts)], "Journey two on the console: E, the tables complete_session reads and writes")


DEC_ROWS = [("h", "CHECKS", "2"), ("t", "cs is None", "404", AMBER), ("t", "cs.user_id != user_id", "404", AMBER),
            ("h", "RAISES", "3"), ("t", "SessionNotFoundError ×2", "404", AMBER), ("t", "ValueError", "no status", GOD)]


def ending_tab():
    kinds = [(k, sum(1 for e in DATA["endings"] if e["kind"] == k), END[k]) for k in END]
    out = [cover(130, 47, 610, 368), *tabs("ending"), *chips(kinds),
           *bands({"EDGE", "GATE", "INPUT", "HANDLER", "ANSWER", "NONE"}, {"NONE": "UNCAUGHT"})]
    by = {}
    for e in DATA["endings"]:
        by.setdefault("NONE" if e["stage"] == "UNCAUGHT" else e["stage"], []).append(e)
    rect404 = None
    for st, es in by.items():
        y, h = BY[st]
        for i, e in enumerate(es):
            x, ch = CX0 + i * 84, min(h - 8, 30)
            yy = y + (h - ch) / 2
            out.append(G([R(x, yy, 78, ch, 7, RAISED, END[e["kind"]], 1.3), C(x + 11, yy + ch / 2, 4.5, END[e["kind"]]),
                          T(x + 22, yy + ch / 2 + 4.5, str(e["code"]), 13, INK, weight=700)],
                         f"{e['code']} · {e['kind']} · {e['say'] or 'no detail'}"))
            if e["code"] == 404:
                rect404 = (x, yy, 78, ch)
    out += [ring(rect404, pad=4), cand_tag(734, BY["EFFECTS"][0] + 17, "Decides lights its endings here", "end")]
    return out, rect404


def j_refuses():
    dec = portrait(*PORTRAIT_CS, "Decides", DEC_ROWS)
    tab, r404 = ending_tab()
    kinds = [(k, sum(1 for e in DATA["endings"] if e["kind"] == k), END[k]) for k in END]
    steps = [
        ov(1, [dec, ring(cell("R")), badge(1, cell("R")[0], cell("R")[1])]),
        ov(2, [rowmark(2, 1, 2)]),
        ov(3, [rowmark(3, 4, 2), R(902, 106 + 5 * 18 - 13, 82, 17, 5, "none", CAND, 1.5, "4 3"),
               cand_tag(980, 226, "flag a raise, no status", "end")]),
        ov(4, [*tab, badge(4, 130, 47, CAND)]),
        ov(5, [*level2("LEVEL 2 · PATHS BY KIND", kinds), badge(5, 754, 273, CAND)]),
    ]
    pts = [START, center(cell("R")), center(prow(1, 2)), center(prow(5)), center(r404), (808, 315)]
    base = [minimap(), middle(picked="complete_session"), portrait(*PORTRAIT_CS, "Overview", OVER_CS), command(CS_BADGES)]
    return svg(base + steps + [cursor("cur-refuses", pts)], "Journey three on the console: R, the checks and raises of complete_session")


REACH = [("pantry", 20, 20), ("cooking", 14, 18), ("recipe", 9, 28), ("settings", 4, 5), ("legal-consent", 2, 4), ("auth", 1, 4),
         ("progression", 1, 1)]   # endpoints reaching AuthContext.require_household, by entity (the map, 05007957)


def by_entity():
    out = [cover(130, 47, 610, 368), T(146, 76, "51 OF 80 ENDPOINTS REACH require_household", 13, CAND, weight=700, ls=".03em")]
    px = (712 - 310) / max(t for _, _, t in REACH)
    for i, (ent, n, tot) in enumerate(REACH):
        y = 100 + i * 40
        out.append(G([T(146, y + 14, ent, 13, INK), T(300, y + 14, f"{n} of {tot}", 13, SOFT, "end"),
                      R(310, y, tot * px, 18, 5, "rgba(118,118,128,.35)"), R(310, y, n * px, 18, 5, KIND["gate"])],
                     f"{ent}: {n} of {tot} endpoints"))
    out.append(cand_tag(146, 392, "in the app scope: the endpoints by entity"))
    lit = [C(30 + c * 16, 58 + r * 16, 3.2, CAND) for r in range(20) for c in range(4) if (r * 4 + c) % 3 == 0]
    return out + lit + [cand_tag(63, 380, "lit", "middle")]


def j_reach():
    gate = chip_rects(ROLE_CHIPS)["gate"]
    rh = card("AuthContext.require_household")
    over = portrait("require_household", "AuthContext · context.py:52", "Overview",
                    [("dot", ROLE["gate"], "gate"), ("t", "refuses", "409 setup required", AMBER), ("t", "when self.household is None", "", "", SOFT),
                     ("t", "tests through it", "4"), ("t", "a test that pins the 409", "none", GOD)])
    chain = portrait("require_household", "AuthContext · context.py:52", "Call chain",
                     [("h", "CALLERS HERE", "1"), ("t", "post_complete", "L0"), ("t", "  ↳ require_household", "L1"), ("h", "ACROSS THE APP", ""),
                      ("t", "51 of 80 endpoints reach it", "", "", SOFT), ("t", "the console cannot show them", "", "", AMBER)])
    steps = [
        ov(1, [*dims(lambda c: c["role"] == "gate"), ring(gate, rx=13), badge(1, gate[0], gate[1])]),
        ov(2, [over, ring(rh, pad=4), badge(2, rh[0], rh[1]), pill(CX0, BY["EFFECTS"][0] + 17, "require_household · 409 setup required", AMBER, ink="#1c1000")]),
        ov(3, [chain, ring(cell("W")), badge(3, cell("W")[0], cell("W")[1])]),
        ov(4, [R(846, 274, 140, 20, 10, "#06121a", CAND, 1.5, "5 4"), R(912, 276, 72, 16, 8, SEL),
               T(879, 288.5, "here · 1", 13, SOFT, "middle", 600), T(948, 288.5, "app · 51", 13, INK, "middle", 600), badge(4, 986, 274, CAND)]),
        ov(5, [*by_entity(), badge(5, 130, 47, CAND)]),
    ]
    pts = [START, center(gate), center(rh), center(cell("W")), (948, 284), (420, 240)]
    base = [minimap(), middle(), portrait(*PORTRAIT_CS, "Overview", OVER_CS), command()]
    return svg(base + steps + [cursor("cur-reach", pts)], "Journey four on the console: the gate chip, require_household, its callers")


TEST_ROWS = [("h", "TESTS THROUGH IT", "4")] + [("t", t["id"], str(t["pins"][0]), RCOL if t["pins"][0] == 200 else AMBER)
                                               for t in DATA["tests"] if t["id"] != "C251"] + \
            [("h", "THE ENDPOINT", "3 of 12 pinned"), ("sq",), ("t", "409 setup required", "no test", GOD)]


def j_proof():
    tests = portrait(*PORTRAIT_CS, "Tests", TEST_ROWS)
    gaps = [card("_upsert_node_progress"), card("recompute_skills_for_cook")]
    steps = [
        ov(1, [tests, ring(cell("A")), badge(1, cell("A")[0], cell("A")[1])]),
        ov(2, [rowmark(2, 1, 4)]),
        ov(3, [rowmark(3, 5, 3)]),
        ov(4, [R(BX - 3, BY["GATE"][0] - 3, BW + 6, BY["NONE"][0] + BY["NONE"][1] - BY["GATE"][0] + 6, 9, "none", CAND, 2, "7 5"),
               cand_tag(734, BY["INPUT"][0] + 17, "proof lens: what a test pins dims · 25 of 35 stay lit", "end"),
               R(856, 275, 132, 18, 9, "#06121a", CAND, 1.5, "4 3"), T(922, 288.5, "lens · proof", 13, CAND, "middle", 600), badge(4, 856, 275, CAND)]),
        ov(5, [*[ring(g, AMBER, 4) for g in gaps], badge(5, gaps[0][0], gaps[0][1], AMBER),
               pill(734, BY["EFFECTS"][0] + 17, "node_progress · skill_progress writers: 0 paths · 0 tests", AMBER, "end", "#1c1000")]),
    ]
    pts = [START, center(cell("A")), center(prow(1, 4)), center(prow(5, 3)), (922, 284), center(gaps[0])]
    base = [minimap(), middle(picked="complete_session"), portrait(*PORTRAIT_CS, "Overview", OVER_CS), command(CS_BADGES)]
    return svg(base + steps + [cursor("cur-proof", pts)], "Journey five on the console: A, the tests through complete_session")


def panels():
    return svg([G([minimap()], k=4), G([middle(), pill(734, BY["NONE"][0] + 26, "the ground", anchor="end")], k=2),
                G([portrait(*PORTRAIT_CS, "Overview", OVER_CS), pill(980, 250, "the magnifier", anchor="end")], k=3),
                G([command(CS_BADGES), pill(980, 289, "points of view", anchor="end")], k=1)],
               "The console: command bottom right, the middle, the portrait top right, the minimap left")


# ── the page around the sketches ──
def i(name):
    return "{{ICON:" + name + "}}"


def hv(icon, tip, text="", cls=""):
    c = f" {cls}" if cls else ""
    t = f"<span>{escape(text)}</span>" if text else ""
    return f'<span class="hv{c}" tabindex="0" data-tip="{escape(tip)}">{i(icon)}{t}</span>'


def strip(items):
    out = []
    for it in items:
        out.append('<span class="sep" aria-hidden="true">›</span>' if it == ">" else hv(*it))
    return f'<div class="qstrip">{"".join(out)}</div>'


STRIPS = {
    "intro": [("circle-help", "Five questions a developer asks of one function", "5"), ("terminal", "Command: points of view"),
              ("layers", "Middle: the ground"), ("zoom-in", "Portrait: the magnifier")],
    "console": [("terminal", "Command: the views and the kinds, never a value"), ("layers", "Middle: every card, in bands by stage"),
                ("zoom-in", "Portrait: the one card clicked"), ("map", "Minimap: follows the click; left out", "", "off")],
    "find": [("circle-help", "Which function matters?"), ("terminal", "Press G: the function tab", "G"), ">",
             ("layers", "The accessor chip: 14 stay lit", "chip"), ">", ("layers", "The card ringed red: 164 lines", "card"), ">",
             ("zoom-in", "The portrait: its overview"), ("square-dashed", "1 candidate: roles as level 2, dim never hide", "1", "cand")],
    "writes": [("circle-help", "What does it write?"), ("terminal", "Press E: Data", "E"), ">", ("zoom-in", "Reads 3 · writes 4 · commits no"),
               ("square-dashed", "2 candidates: the middle follows the view; who commits, one press away", "2", "cand")],
    "refuses": [("circle-help", "Why would it refuse?"), ("terminal", "Press R: Decides", "R"), ">", ("zoom-in", "2 checks · 3 raises · 1 with no status"),
                ("square-dashed", "3 candidates: flag a raise with no status; endings in the middle; a path level by kind", "3", "cand")],
    "reach": [("circle-help", "Who else needs it?"), ("layers", "The gate chip: 1 stays lit", "chip"), ">", ("layers", "require_household: 409", "card"),
              ">", ("terminal", "Press W: Call chain", "W"), ">", ("zoom-in", "1 caller here; 51 of 80 across the app"),
              ("square-dashed", "2 candidates: a scope here or app; endpoints by entity", "2", "cand")],
    "proof": [("circle-help", "Is each ending proven?"), ("terminal", "Press A: Tests", "A"), ">", ("zoom-in", "4 tests · 3 of 12 endings pinned"),
              ("square-dashed", "1 candidate: a proof lens", "1", "cand")],
    "board": [("terminal", "Command: 4 asks", "4"), ("layers", "Middle: 3 asks", "3"), ("zoom-in", "Portrait: 2 asks", "2")],
}

GOALS = {
    "intro": "leave with a short list of options for the lab, each tied to a question.",
    "console": "know which panel answers which kind of question.",
    "find": "reach the function that matters in three clicks.",
    "writes": "name every table it writes, and who commits.",
    "refuses": "tell which ending a refusal reaches, and which error has no status.",
    "reach": "see what breaks across the app before you change one function.",
    "proof": "find the endings no test pins.",
    "board": "pick which options the lab builds first.",
}
SECTIONS = [("intro", "00-intro", "What this page walks", "map"), ("console", "01-console", "Three panels, one ladder", "panel-bottom"),
            ("find", "02-find", "Which function matters?", "search"), ("writes", "03-writes", "What does it write?", "database"),
            ("refuses", "04-refuses", "Why would it refuse?", "gavel"), ("reach", "05-reach", "Who else needs it?", "git-fork"),
            ("proof", "06-proof", "Is each ending proven?", "list-checks"), ("board", "07-board", "What the journeys ask for", "list")]


def cards(items, cls="jcards"):
    li = "".join(f'<li data-k="{k}"><span class="ic">{i(ic)}</span><b>{escape(t)}</b><span>{escape(s)}</span>'
                 + (f'<em class="j">{escape(tag)}</em>' if tag else "") + "</li>" for k, (ic, t, s, tag) in enumerate(items, 1))
    return f'<ol class="{cls}">{li}</ol>'


def tile(icon, col, tip):
    inner = '<b class="fn">ƒ</b>' if icon == "fn" else i(icon)
    return f'<span class="g" style="--c:{col}" title="{escape(tip)}">{inner}</span>'


def ladder():
    kinds = "".join(tile(ic, KIND[k], f"{k} · {n}") for k, ic, n in TABS)
    roles = "".join(f'<span class="chip"><i style="--c:{ROLE[r]}"></i>{r} {COUNT[r]}</span>' for r in ROLE_CHIPS_ORDER)
    views = "".join(tile(ic, "#ebebf5", n) for n, ic in VIEWS)
    rungs = [("A piece", "one of 8 kinds", f'<div class="glyphs">{kinds}</div>'),
             ("A flavor", "the role inside the kind", f'<div class="chips">{roles}</div>'),
             ("One function", "the card you pick", '<div class="fcard"><i style="--c:#40c8e0"></i><b>complete_session</b><span>164 lines</span></div>'),
             ("One view", "of 6, overview to tests", f'<div class="glyphs">{views}</div>')]
    li = "".join(f'<li data-k="{k}"><span class="rung">{k} · {escape(a)}</span>{body}<span class="sub">{escape(b)}</span></li>'
                 for k, (a, b, body) in enumerate(rungs, 1))
    return f'<ol class="ladder">{li}</ol>'


ROLE_CHIPS_ORDER = ["accessor", "pure", "caller", "gate", "none"]

BOARD = [("terminal", "Command", [("Roles as a second level", "J1"), ("A path level, by kind of ending", "J3"),
                                  ("A scope: this endpoint or the whole app", "J4"), ("A proof lens", "J5")]),
         ("layers", "Middle", [("Follow the portrait's view", "J2 J3"), ("Dim, never hide", "J1"), ("Endpoints by entity, in the app scope", "J4")]),
         ("zoom-in", "Portrait", [("Who commits, one press away", "J2"), ("Flag a raise with no status", "J3")])]


def board():
    cols = ""
    for k, (ic, name, items) in enumerate(BOARD, 1):
        li = "".join(f'<li><span>{escape(t)}</span><em class="j">{escape(j)}</em></li>' for t, j in items)
        cols += f'<div data-k="{k}"><h4>{i(ic)}{name} <b>{len(items)}</b></h4><ul>{li}</ul></div>'
    return f'<div class="board">{cols}</div>'


def fig(fid, body, caption, wide=False):
    return (f"<!-- fig:{fid} -->\n<div class=\"widget panel{' wide' if wide else ''}\">{body}</div>\n"
            f"<figcaption>{caption}</figcaption>\n<!-- /fig -->\n")


FIGS = {
    "intro": fig("plan", cards([("search", "Which function matters?", "three clicks to the one that counts", "J1"),
                                ("database", "What does it write?", "every table, and who commits", "J2"),
                                ("gavel", "Why would it refuse?", "each refusal's ending", "J3"),
                                ("git-fork", "Who else needs it?", "its reach across the app", "J4"),
                                ("list-checks", "Is each ending proven?", "the endings no test pins", "J5"),
                                ("list", "What the journeys ask for", "the options, by panel", "")]),
                 "<b>Five journeys, one list</b>: each journey asks one question of one function.")
           + fig("how", cards([("circle-help", "A question and a goal", "each journey opens on them", ""),
                               ("mouse-pointer-click", "One click at a time", "the panel that answers lights up", ""),
                               ("square-dashed", "A dashed blue outline", "a candidate the lab does not draw yet", "")], "jcards how"),
                 "<b>How each journey is walked</b>: numbered steps on the console, then the candidates."),
    "console": fig("panels", panels(), "<b>The console</b>: the command, the middle, the portrait. The minimap follows the click.", True)
               + fig("ladder", ladder(), "<b>The ladder a click climbs</b>: piece, flavor, function, view."),
    "find": fig("find", j_find(), "<b>Journey one</b>: G, the accessor chip, the card. Three clicks.", True),
    "writes": fig("writes", j_writes(), "<b>Journey two</b>: E turns the portrait to the tables; R and W squares are reads and writes.", True),
    "refuses": fig("refuses", j_refuses(), "<b>Journey three</b>: R turns the portrait to the checks and the raises.", True),
    "reach": fig("reach", j_reach(), "<b>Journey four</b>: the gate chip, the card, W. Bars: endpoints per entity that reach the gate.", True),
    "proof": fig("proof", j_proof(), "<b>Journey five</b>: A turns the portrait to the tests; filled squares are pinned endings.", True),
    "board": fig("board", board(), "<b>Nine candidates</b>, sorted by the panel that would carry them; the chip names the journey."),
}

HEADER = f"""<div class="artifact-page">
  <header>
    <p class="eyebrow">{i("route")}Element lab · the console · functions</p>
    <h1>Function Console Journeys</h1>
    <p class="lead">Five walks through the console on one Gustify function, each ending on what the console could add.</p>
    <div class="facts">
      <span>{i("route")}<b>5</b> journeys</span><span>{i("panel-bottom")}<b>3</b> panels</span>
      <span>{i("square-dashed")}<b>9</b> candidates</span><span>{i("headphones")}<b>{{{{RUNTIME}}}}</b></span>
    </div>
    <div class="legend">
      {hv("terminal", "Command: points of view, the views and the kinds; never a value", "Command")}
      {hv("layers", "Middle: the ground, every card of the endpoint in bands by stage", "Middle")}
      {hv("zoom-in", "Portrait: the magnifier of the one card clicked", "Portrait")}
      {hv("map", "Minimap: follows the click; left out here", "Minimap", "off")}
      {hv("square-dashed", "Candidate: something the lab does not draw yet", "Candidate", "cand")}
      <span class="hv" tabindex="0" data-tip="Step: the click the voice is on, numbered in order"><b class="num">1</b><span>Step</span></span>
    </div>
    <p class="src">{hv("database", "The lab's snapshot: Gustify's map at 05007957. The live code has moved since: complete_session now adds a 409 for a session that is not active, and load_owned_session was split out.", "gustify map · 05007957")}
      <span><code>POST /cooking/sessions/{{session_id}}/complete</code>, the endpoint the lab draws.</span></p>
  </header>
"""


def section(n, sid, clip, title, icon):
    return (f'  <section class="sec" data-sec="{n}" id="{sid}">\n'
            f'    <div class="sec-head"><h2>{i(icon)}{escape(title)}</h2></div>\n    {strip(STRIPS[sid])}\n'
            f'    {{{{LISTEN:{clip}:Listen}}}}\n    {{{{TX:{clip}}}}}\n{FIGS[sid]}    {{{{NEXT:{sid}}}}}\n  </section>\n')


def check_openings():
    bad = []
    for sid, clip, title, _ in SECTIONS:
        first = (HERE / "txt" / f"{clip}.txt").read_text(encoding="utf-8").split("\n", 1)[0]
        if not first.startswith(title) or f"The goal here: {GOALS[sid]}" not in first:
            bad.append(f"{clip}: must open on {title!r} and 'The goal here: {GOALS[sid]}'")
    return bad


def main():
    bad = check_openings()
    if bad:
        sys.exit("build.py: " + "\n  ".join(bad))
    body = HEADER + "".join(section(n, *s) for n, s in enumerate(SECTIONS, 1)) + "</div>\n"
    (HERE / "body.html").write_text(body, encoding="utf-8")
    cfg = {"title": "Function Console Journeys", "slug": "function-journeys",
           "description": "Five journeys through the element lab's console on one Gustify function, and the options they ask for.",
           "voice": "kokoro-82m:bf_emma", "rate": "1.2",
           "sections": [{"id": s, "clip": c, "title": t, "icon": ic} for s, c, t, ic in SECTIONS], "icons": EXTRA}
    (HERE / "narration.json").write_text(json.dumps(cfg, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"body.html {len(body):,} chars · {len(SECTIONS)} sections · {len(CARDS)} cards")


if __name__ == "__main__":
    main()
