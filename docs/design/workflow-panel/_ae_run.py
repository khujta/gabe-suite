"""_ae_run.py — D-137 · A FUNCTION'S WALK, STEP BY STEP (his: "simulations should go step by step and allow drill down").

    import _ae_run as RUN
    runs, line = RUN.walks(am, fj, lv, src, head)      # {function key: walk}, the build's line

Each function's body is read at the map's own commit (`git show <head>:<file>` in the checkout `src`), and every statement that matters
becomes a STEP in the order Python runs it: a dependency FastAPI runs before the body, a call into a function of the app (its arguments'
calls first), a check that refuses, an error it raises, an `except` that turns an error raised below into a status, a read or a write
(the map's own steps), a save (flush, commit, rollback), the answer it serializes, what it returns. A step names the code's line; the walk
keeps the body's lines, so the page can show the code beside the step.

WHAT IS JOINED. A call is a function of the app when the map's call edges from this function name it (the station's fn_edges, by the
called name), when the forms feed says the callee is reached from here, or when its name is one function's alone. A map fact — a refusal,
a raise, a table step, a serializer — lands on the step of its own line (the statement the code writes there), else at its line among
the steps. WHAT IS PROVEN (the build stops otherwise): every map fact of a function falls inside its body's lines and on exactly one step;
the line reports the map's call edges the code places and those it does not (a bound interface's call, say, names the interface).
No wallclock: the same commit gives the same walk.
"""
from __future__ import annotations

import ast
import collections
import re
import subprocess
from pathlib import Path

SRC_CAP = 160                                   # a line of code kept for the page, cut past this (a hover shows the step's own)
LOOPS = (ast.For, ast.AsyncFor, ast.While)
STATUS_RE = re.compile(r"HTTP_(\d{3})_")


def die(msg: str) -> None:
    raise SystemExit(f"gen-all-endpoints: the walk: {msg}")


def _line(at) -> int | None:
    s = str(at or "")
    return int(s.rsplit(":", 1)[1]) if ":" in s and s.rsplit(":", 1)[1].isdigit() else None


def _tail(k: str) -> str:
    return k.split("::", 1)[-1].split(".")[-1]


class Source:
    """the app's files at one commit, read once each"""
    def __init__(self, src: Path, head: str):
        self.src, self.head, self.files = src, head, {}
        r = subprocess.run(["git", "-C", str(src), "cat-file", "-t", head], capture_output=True, text=True)
        if r.returncode or r.stdout.strip() != "commit":
            die(f"the map was taken at {head}; the checkout {src} does not hold it (pass --src <a checkout of the app>)")

    def read(self, f: str):
        if f not in self.files:
            r = subprocess.run(["git", "-C", str(self.src), "show", f"{self.head}:{f}"], capture_output=True, text=True)
            txt = r.stdout if not r.returncode else None
            try:
                self.files[f] = (txt, ast.parse(txt) if txt is not None else None)
            except SyntaxError:
                self.files[f] = (txt, None)
        return self.files[f]


def _find(tree, qual: str, at: int | None):
    """the def of `qual` (Class.method or name) — the one starting at `at` when the feed gives its line"""
    hits = []

    def visit(body, pre):
        for n in body:
            if isinstance(n, ast.ClassDef):
                visit(n.body, pre + [n.name])
            elif isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef)):
                if ".".join(pre + [n.name]) == qual:
                    hits.append(n)
    visit(tree.body, [])
    if at is not None:
        hits = [h for h in hits if h.lineno == at or any(d.lineno == at for d in h.decorator_list)] or hits
    return hits[0] if hits else None


def _status(node) -> int | None:
    """the status an HTTPException(...) names: status.HTTP_404_NOT_FOUND, 404, or status_code=…"""
    args = list(node.args) + [k.value for k in node.keywords if k.arg in ("status_code", None)]
    for a in args[:1] + [k.value for k in node.keywords if k.arg == "status_code"]:
        if isinstance(a, ast.Constant) and isinstance(a.value, int):
            return a.value
        m = STATUS_RE.search(ast.unparse(a))
        if m:
            return int(m.group(1))
    return None


def _detail(node) -> str | None:
    """the words the caller reads: HTTPException's detail, when the code writes it as text"""
    for a in list(node.args[1:2]) + [k.value for k in node.keywords if k.arg == "detail"]:
        if isinstance(a, ast.Constant) and isinstance(a.value, str):
            return a.value
    return None


def _cname(f) -> str | None:
    return f.id if isinstance(f, ast.Name) else f.attr if isinstance(f, ast.Attribute) else None


def _exc_names(t) -> list:
    if t is None:
        return ["*"]
    if isinstance(t, ast.Tuple):
        return [x for e in t.elts for x in _exc_names(e)]
    return [_cname(t) or ast.unparse(t)]


class Walker:
    """one function's events, in the order Python runs them; each carries the blocks it sits in"""
    def __init__(self, resolve):
        self.ev, self.resolve, self.spans, self.tries = [], resolve, [], {}

    def expr(self, node, ctx, awaited=False):
        if node is None:
            return
        if isinstance(node, (ast.Lambda, ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            return
        if isinstance(node, ast.Await):
            self.expr(node.value, ctx, True)
            return
        if isinstance(node, (ast.ListComp, ast.SetComp, ast.GeneratorExp, ast.DictComp)):
            for g in node.generators:
                self.expr(g.iter, ctx)
            inner = ctx + [("loop", node.lineno, "")]
            for g in node.generators:
                for c in g.ifs:
                    self.expr(c, inner)
            for x in ([node.key, node.value] if isinstance(node, ast.DictComp) else [node.elt]):
                self.expr(x, inner)
            return
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Attribute):
                self.expr(node.func.value, ctx)
            for a in node.args:
                self.expr(a, ctx)
            for k in node.keywords:
                self.expr(k.value, ctx)
            name = _cname(node.func)
            recv = ast.unparse(node.func.value) if isinstance(node.func, ast.Attribute) else None
            self.ev.append({"l": node.lineno, "k": "raw", "n": name, "recv": recv, "aw": awaited, "ctx": ctx, "node": node})
            return
        for ch in ast.iter_child_nodes(node):
            self.expr(ch, ctx)

    def stmts(self, body, ctx):
        for s in body:
            self.stmt(s, ctx)

    def stmt(self, s, ctx):
        if isinstance(s, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            return
        self.spans.append((s.lineno, s.end_lineno or s.lineno, ctx))
        if isinstance(s, ast.If):
            t = ast.unparse(s.test)
            self.expr(s.test, ctx)
            self.stmts(s.body, ctx + [("if", s.lineno, t)])
            if s.orelse:
                self.stmts(s.orelse, ctx + [("else", s.lineno, t)])
        elif isinstance(s, (ast.Try, getattr(ast, "TryStar", ast.Try))):
            self.stmts(s.body, ctx + [("try", s.lineno, "")])
            self.tries[s.lineno] = [[h.lineno, " | ".join(_exc_names(h.type))] for h in s.handlers]   # every handler, one with no event too
            for h in s.handlers:
                self.stmts(h.body, ctx + [("except", h.lineno, " | ".join(_exc_names(h.type)), s.lineno)])   # the try it guards
            self.stmts(s.orelse, ctx)
            self.stmts(s.finalbody, ctx + [("finally", s.lineno, "")])
        elif isinstance(s, LOOPS):
            head = ast.unparse(s.test) if isinstance(s, ast.While) else f"{ast.unparse(s.target)} in {ast.unparse(s.iter)}"
            self.expr(s.test if isinstance(s, ast.While) else s.iter, ctx)
            self.stmts(s.body, ctx + [("loop", s.lineno, head)])
            self.stmts(s.orelse, ctx)
        elif isinstance(s, (ast.With, ast.AsyncWith)):
            for it in s.items:
                self.expr(it.context_expr, ctx)
            self.stmts(s.body, ctx)
        elif isinstance(s, ast.Return):
            self.expr(s.value, ctx)
            self.ev.append({"l": s.lineno, "k": "ret", "v": ast.unparse(s.value) if s.value is not None else None, "ctx": ctx})
        elif isinstance(s, ast.Raise):
            ex = s.exc
            if isinstance(ex, ast.Call) and _cname(ex.func) == "HTTPException":
                for a in list(ex.args) + [k.value for k in ex.keywords]:
                    self.expr(a, ctx)
                self.ev.append({"l": s.lineno, "k": "refuse", "st": _status(ex), "w": _detail(ex), "ctx": ctx})
            else:
                if isinstance(ex, ast.Call):
                    for a in list(ex.args) + [k.value for k in ex.keywords]:
                        self.expr(a, ctx)
                self.ev.append({"l": s.lineno, "k": "raise", "err": (_cname(ex.func) if isinstance(ex, ast.Call) else _cname(ex) if ex is not None else None),
                                "re": ex is None, "ctx": ctx})
        elif hasattr(ast, "Match") and isinstance(s, ast.Match):
            self.expr(s.subject, ctx)
            for c in s.cases:
                self.stmts(c.body, ctx + [("if", c.pattern.lineno, ast.unparse(c.pattern))])
        else:
            for ch in ast.iter_child_nodes(s):
                if isinstance(ch, ast.expr):
                    self.expr(ch, ctx)


def _blocks(ctx) -> list:
    """the blocks a step sits in, outermost first, as the page reads them: [kind, line, text] (an except adds the line of its try)"""
    return [list(c) for c in ctx]


def walks(am: dict, fj: dict, lv: dict, src: Path, head: str) -> tuple:
    """({function key: walk}, the build's line). A walk: {at, end, src: [lines], steps: [...], tries: {line: [[line, names]]}, args: [[name, type]]}; a step:
    {l, k, …} with k one of dep · call · check · catch · raise · read · write · save · answer · ret · swallow"""
    S = Source(src, head)
    FI = am.get("function_insight") or {}
    FF = fj.get("functions") or {}
    edges = collections.defaultdict(set)
    for e in lv.get("fn_edges") or []:
        if e.get("rel") in ("calls", "binds") and e.get("s") and e.get("t"):
            edges[e["s"].replace("#", "::")].add(e["t"].replace("#", "::"))
    reached = collections.defaultdict(dict)                       # the forms feed: callee reached from K at a line
    for q, f in FF.items():
        for b in f.get("reached_by") or []:
            if b.get("via") and b.get("site"):
                reached[b["via"]][_line(b["site"])] = q
    by_tail = collections.defaultdict(set)
    for q in FI:
        by_tail[_tail(q)].add(q)
    steps_of = collections.defaultdict(list)
    for sid, s in (fj.get("steps") or {}).items():
        if s.get("fn"):
            steps_of[s["fn"]].append(s)
    out, T = {}, collections.Counter()
    for K in sorted(FI):
        fi = FI[K]
        f = fi.get("file") or K.split("::")[0]
        qual = K.split("::", 1)[1] if "::" in K else fi.get("fn")
        txt, tree = S.read(f)
        if tree is None:
            T["nosrc"] += 1
            continue
        node = _find(tree, qual, _line((FF.get(K) or {}).get("at")))
        if node is None:
            T["nodef"] += 1
            continue
        at, end = node.lineno, node.end_lineno
        lines = txt.splitlines()
        cls = qual.split(".")[0] if "." in qual else None
        mine = edges.get(K, set())

        def resolve(name, recv, line):
            if not name:
                return None
            q = reached.get(K, {}).get(line)
            if q and _tail(q) == name:
                return q
            hit = sorted(t for t in mine if _tail(t) == name)
            if hit:
                return hit if len(hit) > 1 else hit[0]          # a bound interface: every version the map binds it to
            if recv == "self" and cls:
                q = f"{f}::{cls}.{name}"
                if q in FI:
                    return q
            if recv is None and len(by_tail.get(name, ())) == 1:
                return next(iter(by_tail[name]))
            return None

        W = Walker(resolve)
        deps = []
        for a in node.args.args + node.args.kwonlyargs:
            src0 = ast.unparse(a.annotation) if a.annotation is not None else ""
            for m in re.finditer(r"Depends\(\s*([A-Za-z_][\w.]*)", src0):
                q = resolve(m.group(1).split(".")[-1], None, a.lineno) or next(iter(by_tail.get(m.group(1).split(".")[-1], ())), None)
                q = q[0] if isinstance(q, list) else q
                deps.append({"l": a.lineno, "k": "dep", "fn": q, "n": m.group(1), "ctx": []})
        for d in node.args.defaults + node.args.kw_defaults:
            if d is not None and isinstance(d, ast.Call) and _cname(d.func) == "Depends" and d.args:
                n0 = _cname(d.args[0])
                q = resolve(n0, None, d.lineno) or next(iter(by_tail.get(n0 or "", ())), None)
                q = q[0] if isinstance(q, list) else q
                deps.append({"l": d.lineno, "k": "dep", "fn": q, "n": n0, "ctx": []})
        W.stmts(node.body, [])
        ev = deps + W.ev
        pos = list(node.args.posonlyargs) + list(node.args.args)               # what it is handed, Depends aside: the explanation's "takes"
        dflt = [None] * (len(pos) - len(node.args.defaults)) + list(node.args.defaults)
        args = []
        for a, d in list(zip(pos, dflt)) + list(zip(node.args.kwonlyargs, node.args.kw_defaults)):
            ann = ast.unparse(a.annotation) if a.annotation is not None else ""
            if a.arg in ("self", "cls") or "Depends(" in ann or (d is not None and "Depends(" in ast.unparse(d)):
                continue
            args.append([a.arg, ann[:60]] if ann else [a.arg])
        for e in ev:
            if e["k"] == "raw":
                e["fn"] = resolve(e["n"], e["recv"], e["l"])
                if e["fn"] == K or e["fn"] == [K]:
                    e["fn"] = None
        # the map's facts of this function, each to land on one step
        facts = []
        for r0 in (FF.get(K) or {}).get("refusals") or []:
            facts.append(("refuse", _line(r0.get("at")), r0))
        for z in (FF.get(K) or {}).get("raises") or []:
            facts.append(("raise", _line(z.get("at")), z))
        for s0 in steps_of.get(K, []):
            facts.append(("step", _line(s0.get("at")), s0))
        for s0 in ((fi.get("access") or {}).get("serializes") or []):
            facts.append(("ser", s0.get("line"), s0))
        for w0 in (FF.get(K) or {}).get("swallows") or []:
            facts.append(("swallow", _line(w0.get("at")), w0))
        steps, seen_op = [], set()
        placed = collections.defaultdict(list)
        for kind, l, x in facts:
            if l is None or not (at <= l <= end):
                die(f"{K}: the map places a {kind} at line {l}, outside its body ({at}..{end})")
            placed[l].append((kind, x))
        used = set()

        def take(e):
            """a code event, with the map's facts of its line joined to it"""
            l, k = e["l"], e["k"]
            F = placed.get(l, [])
            if k == "refuse":
                for i, (kind, x) in enumerate(F):
                    if kind == "refuse" and (l, i) not in used:
                        used.add((l, i)); e["st"] = x.get("status", e.get("st")); e["p"] = x.get("pred")
                        e["exit"] = list(dict.fromkeys(s.get("exit") for s in x.get("surfaces_on") or [] if s.get("exit")))
                        break
                return e
            if k == "raise":
                for i, (kind, x) in enumerate(F):
                    if kind == "raise" and (l, i) not in used:
                        used.add((l, i)); e["err"] = x.get("cls") or e.get("err"); e["p"] = x.get("pred"); e["msg"] = x.get("msg")
                        e["to"] = [[t.get("endpoint"), t.get("status"), _line(t.get("at"))] for t in x.get("translated_by") or []]
                        break
                return e
            if k == "raw":
                for i, (kind, x) in enumerate(F):
                    if (l, i) in used:
                        continue
                    if kind == "step":
                        op = x.get("op")
                        key = (l, op, x.get("table"))
                        used.add((l, i))
                        if key in seen_op:
                            continue
                        seen_op.add(key)
                        kk = "read" if op == "read" else "save" if op in ("commit", "flush", "rollback") and not x.get("table") else "write"
                        steps.append({"l": l, "k": kk, "op": op, "t": x.get("table"), "c": 1 if x.get("cond") else 0, "ctx": e["ctx"]})
                    elif kind == "ser":
                        used.add((l, i)); steps.append({"l": l, "k": "answer", "cls": x.get("cls"), "ctx": e["ctx"]})
                if e.get("fn"):
                    fq = e["fn"] if isinstance(e["fn"], list) else [e["fn"]]
                    return {"l": l, "k": "call", "fn": fq[0], "alt": fq[1:], "n": e["n"], "aw": 1 if e["aw"] else 0, "ctx": e["ctx"]}
                return None
            return e
        for e in ev:
            x = take(e)
            if x is not None:
                steps.append(x)
        # a fact no code event of its line took: at its line among the steps (and counted)
        for l in sorted(placed):
            for i, (kind, x) in enumerate(placed[l]):
                if (l, i) in used:
                    continue
                if kind == "step":
                    key = (l, x.get("op"), x.get("table"))
                    if key in seen_op:
                        continue
                    seen_op.add(key)
                    op = x.get("op")
                    st = {"l": l, "k": "read" if op == "read" else "save" if op in ("commit", "flush", "rollback") and not x.get("table") else "write",
                          "op": op, "t": x.get("table"), "c": 1 if x.get("cond") else 0}
                elif kind == "refuse":
                    st = {"l": l, "k": "refuse", "st": x.get("status"), "p": x.get("pred"), "exit": list(dict.fromkeys(s.get("exit") for s in x.get("surfaces_on") or [] if s.get("exit")))}
                elif kind == "raise":
                    st = {"l": l, "k": "raise", "err": x.get("cls"), "p": x.get("pred"), "msg": x.get("msg"),
                          "to": [[t.get("endpoint"), t.get("status"), _line(t.get("at"))] for t in x.get("translated_by") or []]}
                elif kind == "ser":
                    st = {"l": l, "k": "answer", "cls": x.get("cls")}
                else:
                    st = {"l": l, "k": "swallow", "err": x.get("types")}
                j = next((n for n, s0 in enumerate(steps) if s0["l"] > l), len(steps))
                inner = [sp for sp in W.spans if sp[0] <= l <= sp[1]]          # the innermost statement of that line: its blocks
                st["ctx"] = min(inner, key=lambda sp: sp[1] - sp[0])[2] if inner else []
                st["byline"] = 1
                steps.insert(j, st)
                T["byline"] += 1
        # a refusal inside an except is the except's: the error it catches becomes this status
        for s0 in steps:
            blk = [c for c in s0.get("ctx") or [] if c[0] == "except"]
            if s0["k"] == "refuse" and blk:
                s0["k"] = "catch"; s0["err"] = blk[-1][2]
            elif s0["k"] == "refuse":
                s0["k"] = "check"
                ifs = [c for c in s0.get("ctx") or [] if c[0] in ("if", "else")]
                if ifs and not s0.get("p"):
                    s0["p"] = ("not " if ifs[-1][0] == "else" else "") + ifs[-1][2]
            elif s0["k"] == "raise" and s0.get("re"):
                s0["err"] = next((c[2] for c in reversed(s0.get("ctx") or []) if c[0] == "except"), s0.get("err"))
        # the statuses the walk can end with, each catch tied to the calls of its own try
        for i, s0 in enumerate(steps):
            if s0["k"] == "catch":
                ex = next((c for c in reversed(s0["ctx"]) if c[0] == "except"), None)
                t0 = ex[3] if ex and len(ex) > 3 else None
                s0["from"] = [j for j, s1 in enumerate(steps[:i]) if s1["k"] == "call" and any(c[0] == "try" and c[1] == t0 for c in s1.get("ctx") or [])]
        for s0 in steps:
            T[s0["k"]] += 1
            s0["ctx"] = _blocks(s0.get("ctx") or [])
            s0.pop("node", None); s0.pop("recv", None); s0.pop("re", None)
            if not s0["ctx"]:
                s0.pop("ctx")
            for q in [q for q, v in s0.items() if v in (None, [], "")]:
                s0.pop(q)
        named = {q for s0 in steps for q in [s0.get("fn")] + (s0.get("alt") or []) if q}
        T["edges"] += len(mine)
        T["edges_placed"] += len(mine & named)
        T["fns"] += 1
        out[K] = {"at": at, "end": end, "src": [ln.rstrip()[:SRC_CAP] for ln in lines[at - 1:end]], "steps": steps}
        if W.tries:
            out[K]["tries"] = {str(t): h for t, h in W.tries.items()}
        if args:
            out[K]["args"] = args
    tot = sum(T[k] for k in ("dep", "call", "check", "catch", "raise", "read", "write", "save", "answer", "ret", "swallow"))
    line = (f"D-137 · walks {T['fns']} functions at {head} ({T['nosrc']} with no source, {T['nodef']} with no def), {tot} steps — "
            f"calls {T['call']} · checks {T['check']} · catches {T['catch']} · raises {T['raise']} · reads {T['read']} · writes {T['write']} · "
            f"saves {T['save']} · answers {T['answer']} · returns {T['ret']} · dependencies {T['dep']}; the map's facts on a step of their own line, "
            f"{T['byline']} by their line alone; the map's call edges the code places {T['edges_placed']} of {T['edges']}")
    return out, line
