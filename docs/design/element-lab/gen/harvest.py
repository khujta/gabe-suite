#!/usr/bin/env python3
"""The element lab's data, lifted once from the FROZEN all-endpoints page (D-141 pin, D-142).

window.AE_DATA is cut into a shared core and three files per kind (its catalogue, its per-endpoint lists, its hover
records), plus the endpoints' paths and the function run. Each file is a plain script that adds one entry to
window.ELAB_DATA, because the lab's pages open from disk and cannot fetch JSON. What no kind page reads stays out of the
lab, but every run proves the cut is a partition: the files written here, read back, plus the part left out, merge into
the page's own data byte for byte. `--doctor` proves the proof fires: eight tampered copies must each fail it, the
untampered copy must pass.

  python3 gen/harvest.py            write data/*.js, then prove them against the page
  python3 gen/harvest.py --check    prove the files on disk, write nothing
  python3 gen/harvest.py --doctor   the proof on eight tampered copies (all must fire) and on the clean one (must not)
"""
import copy
import hashlib
import json
import pathlib
import sys

LAB = pathlib.Path(__file__).resolve().parent.parent
PAGE = LAB.parent / "workflow-panel" / "all-endpoints.html"
PIN = "6d3e3cc58b6edad0e61767daac8068fe6e2bd6db683e3606f8519c911c3ec8e2"   # D-142: the page as frozen at D-141 (cc53e9ab)
OUT = LAB / "data"
KINDS = ("end", "table", "schema", "fn", "test", "gate", "hook", "inf")
CORE_TOP = ("words", "tok", "sk", "enc", "mo", "ulook", "icons", "marks", "blocks")
CORE_EX = ("kinds", "look", "parts", "icol", "sq", "col", "forms", "fixed", "cardLays", "heres", "hereAts", "hereRests",
           "hereKinds", "regions", "yn", "str", "god", "floor", "dirs", "absent")
# a hover record's kind, from its io head (the frozen card's own table, _ae-card.js CDIK)
CDIK = {"fn": "fn", "handler": "fn", "table": "table", "body": "schema", "reply": "schema", "schema": "schema", "field": "schema",
        "guard": "gate", "fork": "gate", "catch": "gate", "limiter": "gate", "login": "gate", "switch": "gate", "rule": "gate",
        "case": "test", "journey": "test", "hook": "hook", "inflight": "inf", "built": "fn"}
WRAP = "window.ELAB_DATA = window.ELAB_DATA || {};\nwindow.ELAB_DATA[%s] = "


def dump(x):
    return json.dumps(x, ensure_ascii=False, separators=(",", ":"))


def canon(x):
    return json.dumps(x, ensure_ascii=False, separators=(",", ":"), sort_keys=True)


def die(msg):
    sys.stderr.write("harvest: " + msg + "\n")
    sys.exit(1)


def read_page():
    blob = PAGE.read_bytes()
    sha = hashlib.sha256(blob).hexdigest()
    if sha != PIN:
        die(f"{PAGE.name} is not the page frozen at D-141 (sha256 {sha[:12]}…, pinned {PIN[:12]}…): the lab reads the pin only")
    text = blob.decode("utf-8")
    start = text.index("{", text.index("window.AE_DATA"))
    data, end = json.JSONDecoder().raw_decode(text, start)
    return data, text[start:end]


def el_kind(e):
    x = e[7] if len(e) > 7 else None
    io = x.get("io") if isinstance(x, dict) else None
    if not io:
        return None
    head = io["h"][1]
    return "end" if head.startswith("end:") else CDIK.get(head)


def split(D):
    """the page's data as named parts; every datum in exactly one part ('rest' is what no kind page reads)"""
    F = {"core": {"top": {k: D[k] for k in CORE_TOP}, "ex": {k: D["ex"][k] for k in CORE_EX},
                  "rows": [{"id": r["id"], "ent": r["ent"]} for r in D["rows"]]}}
    for k in KINDS:
        F[k + ".cat"] = {K: c for K, c in D["ex"]["cat"].items() if c["k"] == k}
        F[k + ".ex"] = [r["ex"][k] for r in D["rows"]]
        moel = {}
        for i, r in enumerate(D["rows"]):
            got = [[n, e] for n, e in enumerate(r["mo"]["el"]) if el_kind(e) == k]
            if got:
                moel[str(i)] = got
        F[k + ".moel"] = moel
    F["fn.run"] = {"run": D["ex"]["run"], "dexits": [r["d"]["exits"] for r in D["rows"]], "xdexits": [r["xd"]["exits"] for r in D["rows"]]}
    F["paths"] = [r["ex"]["paths"] for r in D["rows"]]
    rest = {"top": {k: v for k, v in D.items() if k not in CORE_TOP and k not in ("rows", "ex")},
            "ex": {k: D["ex"][k] for k in D["ex"] if k not in CORE_EX and k not in ("cat", "run")}, "rows": []}
    for r in D["rows"]:
        q = {k: v for k, v in r.items() if k not in ("id", "ent", "ex", "mo", "d", "xd")}
        q["_mo"] = {k: v for k, v in r["mo"].items() if k != "el"}
        q["_moel"] = [[n, e] for n, e in enumerate(r["mo"]["el"]) if el_kind(e) is None]
        q["_moelN"] = len(r["mo"]["el"])
        q["_d"] = {k: v for k, v in r["d"].items() if k != "exits"}
        q["_xd"] = {k: v for k, v in r["xd"].items() if k != "exits"}
        q["_ex"] = {k: v for k, v in r["ex"].items() if k not in KINDS and k != "paths"}
        rest["rows"].append(q)
    F["rest"] = rest
    return F


def orders(D):
    """key orders, so a merge restores the page's own order (identical on every row, one row lacks mo.dx)"""
    r0 = D["rows"][0]
    return {"top": list(D), "ex": list(D["ex"]), "row": list(r0), "rowex": list(r0["ex"]), "mo": list(r0["mo"]),
            "d": list(r0["d"]), "xd": list(r0["xd"])}


def merge(F, O):
    def order(d, keys):
        miss = [k for k in d if k not in keys]
        if miss:
            raise ValueError("keys outside the order: " + ", ".join(miss[:5]))
        return {k: d[k] for k in keys if k in d}
    C, R = F["core"], F["rest"]
    ex = dict(C["ex"])
    ex.update(R["ex"])
    cat = {}
    for k in KINDS:
        for K, c in F[k + ".cat"].items():
            if K in cat:
                raise ValueError("an element in two catalogues: " + K)
            if c.get("k") != k:   # a union would hide it; the kind's own page would draw it as this kind
                raise ValueError(f"{K} is a {c.get('k')} filed under {k}")
            cat[K] = c
        for i, recs in F[k + ".moel"].items():
            wrong = [idx for idx, e in recs if el_kind(e) != k]
            if wrong:
                raise ValueError(f"row {i}: hover record {wrong[0]} is not a {k} record")
    ex["cat"] = dict(sorted(cat.items()))
    ex["run"] = F["fn.run"]["run"]
    rows = []
    for i, c in enumerate(C["rows"]):
        q = dict(R["rows"][i])
        mo, mel, n, d, xd, rx0 = q.pop("_mo"), q.pop("_moel"), q.pop("_moelN"), q.pop("_d"), q.pop("_xd"), q.pop("_ex")
        r = dict(q)
        r["id"], r["ent"] = c["id"], c["ent"]
        els = [None] * n
        for parts in [mel] + [F[k + ".moel"].get(str(i), []) for k in KINDS]:
            for idx, x in parts:
                if els[idx] is not None:
                    raise ValueError(f"row {i}: hover record {idx} in two parts")
                els[idx] = x
        if any(x is None for x in els):
            raise ValueError(f"row {i}: a hover record is missing")
        mo = dict(mo)
        mo["el"] = els
        r["mo"] = order(mo, O["mo"])
        d = dict(d)
        d["exits"] = F["fn.run"]["dexits"][i]
        r["d"] = order(d, O["d"])
        xd = dict(xd)
        xd["exits"] = F["fn.run"]["xdexits"][i]
        r["xd"] = order(xd, O["xd"])
        rx = dict(rx0)
        rx.update({k: F[k + ".ex"][i] for k in KINDS})
        rx["paths"] = F["paths"][i]
        r["ex"] = order(rx, O["rowex"])
        rows.append(order(r, O["row"]))
    out = dict(C["top"])
    out.update(R["top"])
    out["rows"] = rows
    out["ex"] = order(ex, O["ex"])
    return order(out, O["top"])


def file_text(name, part):
    return WRAP % json.dumps(name) + dump(part).replace("<", "\\u003c") + ";\n"


def read_file(name):
    p = OUT / ("ae-" + name + ".js")
    if not p.exists():
        raise FileNotFoundError(p.name)
    t = p.read_text(encoding="utf-8")
    head = WRAP % json.dumps(name)
    if not t.startswith(head) or not t.endswith(";\n"):
        raise ValueError(p.name + " is not a harvest file")
    return json.loads(t[len(head):-2])


def prove(F, D, raw, O):
    """None when the parts merge into the page's data byte for byte, else what differs"""
    try:
        M = merge(F, O)
    except (ValueError, KeyError, IndexError, TypeError) as e:
        return "the merge refused: " + str(e)
    if canon(M) != canon(D):
        return "the merge differs from the page's data (sha256 %s vs %s)" % (
            hashlib.sha256(canon(M).encode()).hexdigest()[:12], hashlib.sha256(canon(D).encode()).hexdigest()[:12])
    if dump(M).replace("<", "\\u003c") != raw:
        return "the merge holds the same data but not the page's own text (key order or escapes)"
    return None


def tamper(F):
    """eight tampered copies, each one change a reader would never see by eye"""
    def g(fn):
        G = copy.deepcopy(F)
        fn(G)
        return G
    def one_gate(G):
        k = next(iter(G["gate.cat"]))
        G["gate.cat"][k]["n"] = str(G["gate.cat"][k].get("n", "")) + "x"
    def drop_fn_hover(G):
        i = next(iter(G["fn.moel"]))
        G["fn.moel"][i].pop()
    def swap_tests(G):
        a, b = [i for i, x in enumerate(G["test.ex"]) if x][:2]
        G["test.ex"][a], G["test.ex"][b] = G["test.ex"][b], G["test.ex"][a]
    def inf_as_hook(G):
        k = next(iter(G["inf.cat"]))
        G["hook.cat"][k] = G["inf.cat"].pop(k)
    def shift_hover(G):
        i = next(iter(G["fn.moel"]))
        G["fn.moel"][i][0][0] += 1
    def drop_rest_field(G):
        r = G["rest"]["rows"][0]
        r.pop(next(k for k in r if not k.startswith("_")))
    def edit_word(G):
        G["core"]["top"]["words"]["h1"] = str(G["core"]["top"]["words"]["h1"]) + " "
    def empty_paths(G):
        i = next(i for i, x in enumerate(G["paths"]) if x)
        G["paths"][i] = []
    return [("a gate's name gains a letter", g(one_gate)), ("a function hover record dropped", g(drop_fn_hover)),
            ("two endpoints' test lists swapped", g(swap_tests)), ("an in-flight value filed under client hook", g(inf_as_hook)),
            ("a hover record moved one place", g(shift_hover)), ("a row field left out of rest", g(drop_rest_field)),
            ("a word edited in the core", g(edit_word)), ("an endpoint's paths emptied", g(empty_paths))]


def main(argv):
    mode = argv[1] if len(argv) > 1 else "write"
    if mode not in ("write", "--check", "--doctor"):
        die("usage: harvest.py [--check | --doctor]")
    D, raw = read_page()
    O = orders(D)
    F = split(D)
    if mode == "--doctor":
        clean = prove(json.loads(json.dumps(F, ensure_ascii=False)), D, raw, O)
        print(("FAIL  " if clean else "ok    ") + "the clean copy " + ("fired: " + clean if clean else "stays silent"))
        bad = 1 if clean else 0
        for word, G in tamper(F):
            why = prove(json.loads(json.dumps(G, ensure_ascii=False)), D, raw, O)
            print(("ok    " if why else "FAIL  ") + word + (": fired (" + why + ")" if why else ": stayed SILENT"))
            bad += 0 if why else 1
        print("doctor: " + ("PASS 9/9" if not bad else f"FAIL {bad} of 9"))
        return 1 if bad else 0
    names = [n for n in F if n != "rest"]
    if mode == "write":
        OUT.mkdir(exist_ok=True)
        keep = {"ae-" + n + ".js" for n in names}
        for old in OUT.glob("ae-*.js"):
            if old.name not in keep:
                old.unlink()
        for n in names:
            (OUT / ("ae-" + n + ".js")).write_text(file_text(n, F[n]), encoding="utf-8")
    try:
        disk = {n: read_file(n) for n in names}
    except (FileNotFoundError, ValueError) as e:
        die("the files on disk cannot be read back: " + str(e))
    stale = [n for n in names if (OUT / ("ae-" + n + ".js")).read_text(encoding="utf-8") != file_text(n, F[n])]
    disk["rest"] = json.loads(json.dumps(F["rest"], ensure_ascii=False))
    why = prove(disk, D, raw, O)
    if why or stale:
        die((why or "") + ("; stale files: " + ", ".join(stale) if stale else ""))
    sizes = {n: (OUT / ("ae-" + n + ".js")).stat().st_size for n in names}
    print(f"harvest: {len(names)} files, {sum(sizes.values()):,} bytes; rest (not written, read by no kind page) "
          f"{len(dump(F['rest']).encode()):,} bytes")
    print(f"proof: the files read back + rest merge into the page's data byte for byte "
          f"({len(D['rows'])} endpoints, {len(D['ex']['cat']):,} elements, page sha256 {PIN[:12]}…)")
    for n in names:
        print(f"  ae-{n}.js  {sizes[n]:>10,}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
