"""
opening.py — a skill guide's first screen and its asks (gabe-skill-guide)

The page opens on an executive summary of the skill, not of our trial: two status labels (Lab only and Not installed,
or Installed <date>) and the verdict, then the costs flagged under them: paid or free and how, Claude's cost a run by
mode, a fee a call when there is one, the time a run by mode, and what an install adds to every session. Section 1,
«At a glance», is five rows the voice cues one at a time: what it does, what it costs, when you need it, what it needs,
what to watch. «In use» moved to the asks: a strip over them, then under each ask the run that tried it, what came back,
and slots the reader types over. guide.py imports this module for the header, the two figures, their refusals and the
numbers they state. Standard library only.

Claude's cost a run is the run's `usd_reported` when Claude Code reported one (a top-level `claude -p` prints it), else
its tokens at the ledger's `rates` (USD per million tokens, with their source and date): new input, cache written for
five minutes or for an hour, cache read and output, plus web searches at a rate per thousand. A run whose cost has no
write_5m and write_1h has no split of its cache writes; `guide.py cost` measures it again.
"""
from __future__ import annotations

import html
import re
from pathlib import Path

FROM = {"here": "Tried here", "use": "In use here", "author": "The author's, not tried here"}
REACHED = {"yes": "reached", "partial": "partly reached", "no": "not reached"}
RATE_KEYS = ("input", "write_5m", "write_1h", "read", "output")
ICON_ID = re.compile(r"[a-z0-9-]+")
PH = re.compile(r"&lt;(.+?)&gt;")
BOLD = re.compile(r"\*\*(.+?)\*\*")
ESC_BRACE = str.maketrans({"{": "&#123;", "}": "&#125;"})
ICONS = {   # Lucide geometry for the opening's icons beyond the kit's set and inside.py's, as the kit inlines them
    "flask-conical": '<path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"/>'
                     '<path d="M6.453 15h11.094"/><path d="M8.5 2h7"/>',
    "wallet": '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/>'
              '<path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    "star": '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 '
            '3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 '
            '0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
}


def e(s) -> str:
    return html.escape(str(s), quote=True).translate(ESC_BRACE)


def t(s) -> str:
    """Ledger text with **bold**: escaped first, so the only markup that reaches the page is <b>."""
    return BOLD.sub(r"<b>\1</b>", e(s))


def kilo(n: int) -> str:
    """Tokens as the page writes them: 2,500 → 3k (half up), under a thousand as they are."""
    n = int(n)
    return str(n) if n < 1000 else f"{(n + 500) // 1000}k"


def model_name(m: str) -> str:
    """claude-sonnet-5-5 → Sonnet 5.5, claude-3-5-sonnet-20241022 → Sonnet 3.5; a trailing date goes."""
    parts = [p for p in m.removeprefix("claude-").split("-") if not (p.isdigit() and len(p) == 8)]
    fam, ver = [p for p in parts if not p.isdigit()], [p for p in parts if p.isdigit()]
    return (fam[0].capitalize() if fam else "Claude") + (" " + ".".join(ver) if ver else "")


def span(vals: list, fmt) -> str:
    """The range of the values measured, as the page writes it; a dash when none was (a transcript without times)."""
    known = [v for v in vals if v is not None]
    if not known:
        return "—"
    lo, hi = min(known), max(known)
    return fmt(lo) if lo == hi else f"{fmt(lo).split(' ')[0]}–{fmt(hi)}"


# ── what a run cost, in USD ─────────────────────────────────────────────────

def tokens_of(row: dict) -> dict:
    """A run keeps its tokens under cost; a compare row keeps them on itself."""
    return (row.get("cost") or {}) if "level" in row else row


def why_no_usd(g: dict, row: dict) -> str:
    """Why a run's USD cannot be worked out, or "" when it can."""
    if row.get("usd_reported") is not None:
        return ""
    c = tokens_of(row)
    if not c or "output" not in c:
        return "it was not measured (guide.py cost)"
    models = c.get("models") or []
    if len(models) != 1:
        return f"it ran on {len(models)} models; record the USD Claude Code reported (--usd)"
    rates = g.get("rates") or {}
    r = (rates.get("models") or {}).get(models[0])
    if not (rates.get("source") and rates.get("date")):
        return "rates has no source and date: read them from the claude-api skill's pricing table"
    if not r or any(not isinstance(r.get(k), (int, float)) for k in RATE_KEYS):
        return f"rates.models has no {models[0]} with {', '.join(RATE_KEYS)}"
    if "write_5m" not in c:
        return "its cache writes are not split by lifetime; measure it again with guide.py cost"
    if c["write_5m"] + c["write_1h"] != c.get("cache_write", 0):
        return "its transcript does not split every cache write by lifetime; record the USD Claude Code reported (--usd)"
    if c.get("web_searches") and not isinstance(rates.get("web_search_per_k"), (int, float)):
        return "it ran web searches and rates has no web_search_per_k"
    return ""


def usd(g: dict, row: dict) -> float | None:
    if row.get("usd_reported") is not None:
        return float(row["usd_reported"])
    if why_no_usd(g, row):
        return None
    c, rates = tokens_of(row), g["rates"]
    r = rates["models"][c["models"][0]]
    tok = (c["input"] * r["input"] + c["write_5m"] * r["write_5m"] + c["write_1h"] * r["write_1h"]
           + c["cache_read"] * r["read"] + c["output"] * r["output"]) / 1e6
    return tok + (c.get("web_searches") or 0) * (rates.get("web_search_per_k") or 0) / 1000


def modes(g: dict) -> list[dict]:
    """Each way of using the skill the ledger prices, with its runs' mean USD and their time and output."""
    runs = {r["id"]: r for r in g["runs"]}
    out = []
    for m in (g.get("price") or {}).get("modes") or []:
        rs = [runs[x] for x in m.get("runs") or [] if x in runs and runs[x].get("cost")]
        vals = [usd(g, r) for r in rs]
        if not rs or None in vals:
            continue
        out.append({"name": m["name"], "sub": m.get("sub", ""), "per": m["per"], "runs": rs,
                    "usd": sum(vals) / len(vals),
                    "mins": span([r["cost"]["wall_min"] for r in rs], lambda v: f"{v} min"),
                    "out": span([r["cost"]["output"] for r in rs], kilo),
                    "n": "1 run" if len(rs) == 1 else f"mean of {len(rs)} runs"})
    return out


def scale_row(g: dict) -> dict | None:
    sc = (g.get("price") or {}).get("scale")
    return next((c for c in g.get("compare") or [] if sc and c.get("label") == sc.get("compare")), None)


def session_tokens(g: dict) -> int | None:
    pf, f = g.get("plugin_footprint") or {}, g.get("footprint") or {}
    return pf.get("always_on_tokens") or f.get("listing_tokens")


def about(g: dict) -> str:
    """«about » when the session's tokens are the footprint's estimate (characters ÷ 4), not a measured count."""
    return "" if (g.get("plugin_footprint") or {}).get("always_on_tokens") else "about "


# ── the header: status labels, then the costs flagged ───────────────────────

def li(icon: str, text: str) -> str:
    return f"<li>{{{{ICON:{icon}}}}}<span>{t(text)}</span></li>"


def flag(cls: str, icon: str, name: str, text: str) -> str:
    c = f' class="{cls}"' if cls else ""
    return f"<li{c}>{{{{ICON:{icon}}}}}<b>{e(name)}</b><span>{t(text)}</span></li>"


def header(g: dict, closed: str = "") -> str:
    s, p, ms = g["status"], g["price"], modes(g)
    if s["stage"] == "lab":
        head = '<span class="gl-lab">{{ICON:flask-conical}}<b>Lab only</b></span>\n      <span>{{ICON:x}}Not installed</span>'
    else:
        head = f'<span>{{{{ICON:calendar}}}}Installed <b>{e(s["installed"])}</b></span>'
    n = session_tokens(g)
    flags = [flag("gl-paid", "wallet", "Paid", p["how"]) if p["paid"] else flag("gl-nofee", "check", "Free", p["how"]),
             flag("", "calculator", "Claude, a run", " · ".join(f"USD {m['usd']:.2f} {m['per']}" for m in ms))]
    if p.get("fee"):
        flags.append(flag("", "database", p.get("fee_title") or "Data, a call", p["fee"]))
    flags += [flag("", "timer", "Time", " · ".join(f"{m['mins']} {m['per']}" for m in ms)),
              flag("", "layers", "Every session",
                   f"{about(g)}{n:,} tokens once installed" if s["stage"] == "lab" else f"{about(g)}{n:,} tokens in every session")]
    return (f'<div class="facts gl-status">\n      {head}\n'
            f'      <span>{{{{ICON:circle-check}}}}Verdict: <b>{e(g["why"]["keep"])}</b></span>{closed}\n'
            f'      <span>{{{{ICON:headphones}}}}<b>{{{{RUNTIME}}}}</b> of narration</span>\n    </div>\n'
            f'    <ul class="gl-flags" aria-label="What it costs, at a glance">\n      ' + "\n      ".join(flags) + "\n    </ul>")


# ── section 1, «At a glance»: five rows, one cue each ───────────────────────

def bar(name: str, sub: str, v: float, widest: float, mins: str, out: str, n: str, cls: str = "") -> str:
    return (f'<li class="gl-bar{cls}"><span class="gl-bn"><b>{e(name)}</b><em>{e(sub)}</em></span>'
            f'<span class="gl-track"><i style="--w:{min(v / widest, 1) if widest else 0:.3f}"></i></span>'
            f'<span class="gl-bv"><b>USD {v:.2f}</b><em>{e(mins)} · {e(out)} tokens out · {e(n)}</em></span></li>')


def col(title: str, sub: str, items: list, cls: str = "") -> str:
    lis = "".join(li(x["icon"], x["text"]) for x in items)
    return (f'<div class="gl-col{cls}"><h4>{e(title)}</h4>' + (f'<p class="gl-sub">{t(sub)}</p>' if sub else "")
            + f'<ul class="gl-list">{lis}</ul></div>')


def row(k: int, icon: str, title: str, inner: str, cls: str = "") -> str:
    return (f'<section class="gl-row{cls}" data-k="{k}"><h3><span class="g-n">{k}</span>{{{{ICON:{icon}}}}}{e(title)}</h3>'
            f"{inner}</section>")


def glance(g: dict) -> tuple[str, str]:
    """The figure's inner HTML and its caption; guide.py wraps them as a board."""
    G, p = g["glance"], g["price"]
    d = G["does"]
    flow = d["flow"]
    tried = sum(1 for s in flow if s.get("tried", True))
    steps = "".join(f'<li style="--i:{i}"{"" if s.get("tried", True) else " data-key"}>{{{{ICON:{s["icon"]}}}}}'
                    f'<b>{e(s["title"])}</b><span>{e(s.get("sub", ""))}</span></li>' for i, s in enumerate(flow))
    bracket = ""
    if tried < len(flow):
        spans = (f'<span class="gl-free">{e(d["tried"])}</span>' if tried else "") + f'<span class="gl-paidspan">{e(d["untried"])}</span>'
        cols = " ".join(f"{k}fr" for k in (tried, len(flow) - tried) if k)
        bracket = f'<p class="gl-span" style="grid-template-columns:{cols}">{spans}</p>'
    does = row(1, "zap", "What it does", f'<ol class="gl-flow" style="--n:{len(flow)}">{steps}</ol>{bracket}', " gl-does")

    ms, yard = modes(g), scale_row(g)
    yard_usd = usd(g, yard) if yard else None
    widest = max([m["usd"] for m in ms] + ([yard_usd] if yard_usd is not None else []) or [0])
    bars = "".join(bar(m["name"], m["sub"], m["usd"], widest, m["mins"], m["out"], m["n"]) for m in ms)
    if yard and yard_usd is not None:
        sc = p["scale"]
        bars += bar(sc["name"], sc.get("sub", ""), yard_usd, widest, span([yard.get("wall_min")], lambda v: f"{v} min"),
                    kilo(yard["output"]), "1 run", " gl-yard")
    rows = [r for m in ms for r in m["runs"]] + ([yard] if yard else [])
    names = ", ".join(sorted({model_name(x) for r in rows for x in tokens_of(r).get("models") or []}))
    rates = g.get("rates") or {}
    how = ("at API rates, as Claude Code reports it" if all(r.get("usd_reported") is not None for r in rows)
           else f"at API rates of {rates.get('date', '')}, from each run's tokens")
    sub = f"{names} {how}" + (f"; {p['note']}" if p.get("note") else "")
    costs = G.get("costs") or {}
    n = session_tokens(g)
    pf = g.get("plugin_footprint") or {}
    listing = f"the {pf['skills']} skills' listing" if pf.get("skills") else "its listing, in every turn"
    install = [{"icon": "layers", "text": f"**{about(g)}{n:,} tokens**: {listing}"}] + (costs.get("install") or [])
    cols = [f'<div class="gl-col gl-claude"><h4>Claude, a run</h4><p class="gl-sub">{t(sub)}</p><ul class="gl-bars">{bars}</ul></div>']
    if costs.get("data"):
        cols.append(col(costs.get("data_title") or p.get("fee_title") or "Data, a call", costs.get("data_sub", ""), costs["data"]))
    cols.append(col("Once installed", "what it adds to every session", install))
    cost_row = row(2, "calculator", "What it costs", f'<div class="gl-cols" style="--c:{len(cols) - 1}">{"".join(cols)}</div>', " gl-costs")

    w = G["when"]
    table = ""
    if w.get("table"):
        T = w["table"]

        def cell(c: dict) -> str:
            ok = c.get("ok")
            if ok is None:
                return f"<td>{t(c['text'])}</td>"
            return f'<td data-ok="{str(bool(ok)).lower()}">{{{{ICON:{"check" if ok else "x"}}}}}{t(c["text"])}</td>'
        head = '<th scope="col"></th>' + "".join(f'<th scope="col">{e(c)}</th>' for c in T["cols"])
        body = "".join(f'<tr><th scope="row">{e(r["name"])}</th>{"".join(cell(c) for c in r["cells"])}</tr>' for r in T["rows"])
        cap = f"<caption>{e(T['caption'])}</caption>" if T.get("caption") else ""
        table = f'<table class="gl-reach">{cap}<thead><tr>{head}</tr></thead><tbody>{body}</tbody></table>'
    not_for = f'<p class="gl-not"><b>Not for</b>{t(w["not_for"])}</p>' if w.get("not_for") else ""
    when = row(3, "locate", "When you need it", f'<p class="gl-lead">{t(w["lead"])}</p>{table}{not_for}')
    needs = row(4, "key-round", "What it needs", f'<ul class="gl-list">{"".join(li(x["icon"], x["text"]) for x in G["needs"])}</ul>')
    watch = row(5, "alert", "Watch", f'<ul class="gl-list">{"".join(li(x["icon"], x["text"]) for x in G["watch"])}</ul>')
    inner = f'<div class="gl" data-fx="glance">{does}{cost_row}<div class="gl-trio">{when}{needs}{watch}</div></div>'
    caption = "<b>At a glance</b> — what it does, what it costs, when you need it, what it needs and what to watch."
    return inner, caption + (f" {t(G['caption'])}" if G.get("caption") else "")


# ── «How to ask for it»: where the asks are in use, slots to type over, the run that tried each one ──

def uses(g: dict) -> tuple[str, str]:
    """The asks' figure: the in-use strip (cue 1), then each ask's card and each of its slots, cued in order."""
    caps = {c["id"]: (i, c) for i, c in enumerate(g["capabilities"], 1)}
    runs = {r["id"]: r for r in g["runs"]}
    k, rows, tried = 1, [], False
    for u in g["uses"]:
        ci, c = caps.get(u.get("cap"), (0, {}))
        k += 1
        ks = [k]

        def slot(m: re.Match) -> str:
            nonlocal k
            k += 1
            ks.append(k)
            return (f'<span class="g-ph" contenteditable="plaintext-only" role="textbox" spellcheck="false" tabindex="0" '
                    f'aria-label="Your words for: {m.group(1)}" data-was="{m.group(1)}" data-k="{k}">{m.group(1)}</span>')
        ask = PH.sub(slot, e(u["ask"]))
        see = f'<button type="button" class="g-see" data-cap="{ci}">See it: {e(c["name"])}</button>' if ci else ""
        r = runs.get(u.get("run"))
        if r:
            tried = True
            v = usd(g, r)
            bits = [REACHED.get(r.get("reached"), ""), f"{r['cost']['wall_min']} min" if r.get("cost") else "",
                    f"USD {v:.2f} of Claude" if v is not None else "", (g.get("price") or {}).get("run_note", "")]
            ran = (f'<span class="g-tag" data-from="here">Tried here</span><b>«{e(r.get("title") or r["level"])}»</b>'
                   f'<span>{e(" · ".join(b for b in bits if b))}</span>')
        else:
            frm = c.get("from") if c.get("from") in FROM else "author"
            ran = f'<span class="g-tag" data-from="{frm}">{FROM[frm]}</span>'
        back = f'<p class="gl-back"><em>Came back</em>{t(u["back"])}</p>' if u.get("back") else ""
        rows.append(f'<li data-k="{" ".join(map(str, ks))}"><div class="g-use-h"><b>{e(u["use"])}</b>{see}</div>'
                    f'<div class="g-ask"><p data-ask="{e(u["ask"])}">{ask}</p>'
                    f'<button type="button" class="g-copy-ask" aria-label="Copy this ask">Copy</button></div>'
                    f'<p class="gl-ran">{ran}</p>{back}</li>')
    iu = g["in_use"]
    tag = (f'<span class="gl-lab">{{{{ICON:flask-conical}}}}<b>In use: {e(iu["where"])}</b></span>' if g["status"]["stage"] == "lab"
           else f'<span class="gl-here">{{{{ICON:locate}}}}<b>In use: {e(iu["where"])}</b></span>')
    note = f'<p class="g-note" data-focus="hide">{e(g["uses_note"])}</p>' if g.get("uses_note") else ""
    inner = f'<p class="gl-inuse" data-k="1">{tag}<span>{t(iu["line"])}</span></p><ol class="g-uses gl-uses">{"".join(rows)}</ol>{note}'
    caption = ("<b>How to ask for it</b> — type over the slanted words; <i>See it</i> opens the capability above"
               + (", and under each ask tried here is the run that tried it." if tried else "."))
    return inner, caption


# ── what the ledger must hold, and the numbers the opening states ────────────

def problems(work: Path, g: dict) -> list[str]:
    out = []
    s = g.get("status") or {}
    if s.get("stage") not in ("lab", "installed"):
        out.append("status.stage is not lab or installed")
    elif s["stage"] == "installed" and not s.get("installed"):
        out.append("status.installed is empty: the date it was installed")
    iu = g.get("in_use") or {}
    out += [f"in_use.{k} is empty: where the asks run today, and one line on it" for k in ("where", "line") if not iu.get(k)]
    p = g.get("price") or {}
    if not isinstance(p.get("paid"), bool):
        out.append("price.paid is not true or false")
    if not p.get("how"):
        out.append("price.how is empty: how it is paid for, or why it is free")
    runs = {r["id"]: r for r in g["runs"]}
    if not p.get("modes"):
        out.append("price.modes: none written (a name, a «per», the runs that measure it)")
    for i, m in enumerate(p.get("modes") or [], 1):
        out += [f"price.modes[{i}].{k} is empty" for k in ("name", "per") if not m.get(k)]
        if not m.get("runs"):
            out.append(f"price.modes[{i}].runs: none named")
        for rid in m.get("runs") or []:
            r = runs.get(rid)
            if not r:
                out.append(f"price.modes[{i}]: run {rid} is not in the ledger")
            elif not r.get("cost"):
                out.append(f"price.modes[{i}]: run {rid} was not measured (guide.py cost)")
            elif why_no_usd(g, r):
                out.append(f"price.modes[{i}]: run {rid} has no USD: {why_no_usd(g, r)}")
    sc = p.get("scale")
    if sc:
        y = scale_row(g)
        if not sc.get("name"):
            out.append("price.scale.name is empty")
        if not y:
            out.append(f"price.scale.compare {sc.get('compare')!r} names no compare row")
        elif why_no_usd(g, y):
            out.append(f"price.scale: the compare row has no USD: {why_no_usd(g, y)}")
    if session_tokens(g) is None:
        out.append("no session tokens: run guide.py footprint (or record plugin_footprint.always_on_tokens)")
    G = g.get("glance") or {}
    d = G.get("does") or {}
    flow = d.get("flow") or []
    if not 2 <= len(flow) <= 6:
        out.append("glance.does.flow: two to six steps")
    for i, x in enumerate(flow, 1):
        out += [f"glance.does.flow[{i}].{k} is empty" for k in ("icon", "title") if not x.get(k)]
    tried = [x.get("tried", True) for x in flow]
    if False in tried:
        if True in tried[tried.index(False):]:
            out.append("glance.does.flow: the steps tried here come first, the untried last (one bracket each)")
        if not d.get("untried"):
            out.append("glance.does.untried is empty: what the steps not tried here need")
        if True in tried and not d.get("tried"):
            out.append("glance.does.tried is empty: how the steps tried here ran")
    w = G.get("when") or {}
    if not w.get("lead"):
        out.append("glance.when.lead is empty: when you need it, one line")
    T = w.get("table")
    if T:
        n = len(T.get("cols") or [])
        out += [f"glance.when.table.rows[{i}]: {len(r.get('cells') or [])} cells for {n} columns"
                for i, r in enumerate(T.get("rows") or [], 1) if len(r.get("cells") or []) != n or not r.get("name")]
        out += [f"glance.when.table.rows[{i}].cells[{k}]: no text" for i, r in enumerate(T.get("rows") or [], 1)
                for k, x in enumerate(r.get("cells") or [], 1) if not x.get("text")]
    costs = G.get("costs") or {}
    for side in ("data", "install"):
        out += [f"glance.costs.{side}[{i}]: an icon and a text, both" for i, x in enumerate(costs.get(side) or [], 1)
                if not (x.get("icon") and x.get("text"))]
    for side in ("needs", "watch"):
        if not G.get(side):
            out.append(f"glance.{side}: none written")
        out += [f"glance.{side}[{i}]: an icon and a text, both" for i, x in enumerate(G.get(side) or [], 1)
                if not (x.get("icon") and x.get("text"))]
    lists = flow + (G.get("needs") or []) + (G.get("watch") or []) + ((G.get("costs") or {}).get("data") or []) \
        + ((G.get("costs") or {}).get("install") or [])
    out += [f"glance: icon {x['icon']!r} is not an icon id" for x in lists if x.get("icon") and not ICON_ID.fullmatch(x["icon"])]
    for i, u in enumerate(g.get("uses") or [], 1):
        if u.get("run") and u["run"] not in runs:
            out.append(f"uses[{i}].run {u['run']} is not in the ledger")
    return out


def numbers(g: dict) -> list[str]:
    """The figures the opening computes (USD, spans of minutes and tokens), as the page writes them."""
    out = []
    for m in modes(g):
        out += [f"{m['usd']:.2f}", m["mins"], m["out"]]
    y = scale_row(g)
    v = usd(g, y) if y else None
    if v is not None:
        out += [f"{v:.2f}", kilo(y["output"])]
    for r in g["runs"]:
        v = usd(g, r) if r.get("cost") else None
        if v is not None:
            out += [f"{v:.2f}", kilo(r["cost"]["output"])]
    n = session_tokens(g)
    if n:
        out.append(f"{n:,}")
    return out
