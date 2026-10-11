"""D-104 · THE PATTERNS an element takes part in (his: "I had an interview, and I was weak in some fields related to architectures, like MVC,
observer, factory, singleton … I was wondering if we can include some of this in the elements somehow").

A pattern is NAMED from facts the forms feed already holds — never from a name list of the project, never guessed:
  observer  — `handlers{}`: the function that publishes an event announces it, each registered handler reacts, the bus delivers it
  singleton — `inflight.process`: a function cached for the life of the server (functools cache) is the one shared copy; a value built
              once when a middleware is created is one too (an in-flight value)
  di        — `dependencies{}`: a function FastAPI builds and hands in; one with a teardown is opened and closed per request
  factory   — a `binding` switch's `factories`: the function that picks which class to build behind an interface
  strategy  — the same switch: each implementation is one version of the job, the function that calls through the interface uses it
  mvc       — the handler is the controller; the page names it per endpoint (`o.h`), with the tables (the model) and the answer's shape (the view)

Each fact is [pattern, role, detail]; the detail is what the hover card and the portrait say (names, places), each a plain value.
"""
from __future__ import annotations

import collections

PATTERNS = ("mvc", "observer", "singleton", "di", "factory", "strategy")          # the order the page draws them in
ROLES = {"mvc": ("controller",), "observer": ("announces", "reacts", "delivers"), "singleton": ("copy",), "di": ("handed", "opened"),
         "factory": ("picks",), "strategy": ("uses", "version")}
ONCE_RULES = {"functools-cache", "dep-cached", "middleware-init"}               # an in-flight rule whose value is ONE copy for the server's life
DI_RULES = {"dep-solved": "handed", "dep-teardown": "opened"}                    # an in-flight rule whose value FastAPI builds per request


def _short(at) -> str | None:
    if not at:
        return None
    p = str(at).split("/")
    return "/".join(p[-2:])


def _name(fn) -> str:
    return str(fn or "").split("::")[-1]


def _file(fn) -> str | None:
    return _short(str(fn).split("::")[0]) if fn else None


def fn_facts(fj: dict) -> dict:
    """{function key (file::name): [[pattern, role, detail], …]} — feed-wide, in PATTERNS order, each (pattern, role, subject) once."""
    out, seen = collections.defaultdict(list), set()

    def put(fn, pat, role, detail, subj=""):
        if not fn or (fn, pat, role, subj) in seen:
            return
        seen.add((fn, pat, role, subj))
        out[fn].append([pat, role, detail])

    # OBSERVER — every handler of one event, in the order they registered
    by_ev = collections.defaultdict(list)
    for h, rec in sorted((fj.get("handlers") or {}).items()):
        reg = min(((r.get("order"), r.get("of")) for r in rec.get("registration") or []), default=(None, None), key=lambda x: (x[0] is None, x[0] or 0))
        by_ev[(rec.get("event"), (rec.get("publisher") or {}).get("fn"))].append((reg, h, rec))
    for (ev, pub), hs in sorted(by_ev.items(), key=lambda x: (str(x[0][0]), str(x[0][1]))):
        hs.sort(key=lambda x: (x[0][0] is None, x[0][0] or 0, x[1]))
        pat = (hs[0][2].get("publisher") or {}).get("at")
        to = [[_name(h), _file(h)] for _r, h, _x in hs]
        drop = 1 if any(x.get("dropped") for _r, _h, x in hs) else 0
        put(pub, "observer", "announces", {"ev": ev, "at": _short(pat), "to": to, "drop": drop}, ev)
        for i, (_r, h, rec) in enumerate(hs):
            put(h, "observer", "reacts", {"ev": ev, "by": _name(pub), "at": _short(pat), "i": i + 1, "n": len(hs),
                                          "mates": [t for j, t in enumerate(to) if j != i], "drop": 1 if rec.get("dropped") else 0}, ev)
            bus = (rec.get("bus") or {}).get("fn")
            put(bus, "observer", "delivers", {"ev": ev, "by": _name(pub), "to": to, "drop": drop,
                                              "how": (rec.get("bus") or {}).get("execution")}, ev)
    # SINGLETON — a function cached for the life of the server
    for k, row in sorted(((fj.get("inflight") or {}).get("process") or {}).items()):
        rid = (row.get("rule") or {}).get("id") if isinstance(row.get("rule"), dict) else row.get("rule")
        if row.get("fn") and rid in ONCE_RULES:
            put(row["fn"], "singleton", "copy", {"how": rid, "dec": row.get("decorator"), "max": row.get("maxsize"), "n": row.get("applies_to")})
    # DEPENDENCY INJECTION — a function FastAPI builds and hands in
    for d, rec in sorted((fj.get("dependencies") or {}).items()):
        if rec.get("kind") in ("function", "security"):
            put(d, "di", "opened" if rec.get("teardown") else "handed", {"n": rec.get("applies_to"), "sec": 1 if rec.get("kind") == "security" else 0})
    # FACTORY + STRATEGY — a binding: an interface (port), the function that picks its class, the classes, the function calling through it
    binds = {}
    for e in (fj.get("endpoints") or {}).values():
        for s in e.get("switches") or []:
            if s.get("kind") == "binding" and s.get("port"):
                binds.setdefault((s["port"], s.get("fn"), tuple(s.get("factories") or [])), s)
    for (port, ctx, facs), s in sorted(binds.items(), key=lambda x: (x[0][0], str(x[0][1]))):
        impl = [[b.get("impl"), b.get("pred")] for b in s.get("branches") or [] if b.get("impl")]
        names = [i for i, _p in impl]
        for f in facs:
            put(f, "factory", "picks", {"port": port, "impl": impl, "for": _name(ctx)}, port)
        put(ctx, "strategy", "uses", {"port": port, "impl": names, "at": _short(s.get("site")), "by": [_name(f) for f in facs]}, port)
        for b in s.get("branches") or []:
            if b.get("t") and b.get("impl"):
                put(b["t"], "strategy", "version", {"port": port, "impl": b["impl"], "when": b.get("pred"), "others": [n for n in names if n != b["impl"]],
                                                     "by": [_name(f) for f in facs], "for": _name(ctx)}, port)
    return {k: sorted(v, key=lambda x: (PATTERNS.index(x[0]), ROLES[x[0]].index(x[1]))) for k, v in out.items()}


def inf_facts(row: dict) -> list:
    """An in-flight value's patterns, from the rule the feed cites for its lifetime."""
    r = row.get("rule")
    rid = r.get("id") if isinstance(r, dict) else r
    by = _name(row.get("set_by") or row.get("dependency") or "").replace("middleware:", "")
    if rid in ONCE_RULES:
        return [["singleton", "copy", {"how": rid, "by": by or None}]]
    if rid in DI_RULES:
        return [["di", DI_RULES[rid], {"by": by or None}]]
    return []


_MEMO: dict = {}


def facts_of(fj: dict) -> dict:
    """fn_facts, read once per feed."""
    if id(fj) not in _MEMO:
        _MEMO.clear()
        _MEMO[id(fj)] = fn_facts(fj)
    return _MEMO[id(fj)]
