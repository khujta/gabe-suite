#!/usr/bin/env python3
"""Maps every test that passed at the base to its result at HEAD.

Usage: tests_match.py <base-result> <head-result> [--out match.json]

Each result is a JUnit XML (pytest, vitest) or a jest JSON file, as run-tests.sh writes them. A test is keyed
by (file, full name). A key gone at HEAD is looked up by its full name alone (a moved file), then by its last
title segment (a renamed describe block); only a unique, unused match counts. Prints one summary line and
every base-passing test that is missing, failing or skipped at HEAD.

Exit 0 when every base-passing test passes at HEAD, 1 when any does not, 2 on unreadable input.
Standard library only.
"""
import argparse
import json
import re
import sys
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from pathlib import Path


def junit(path):
    root = ET.parse(path).getroot()
    suites = [root] if root.tag == "testsuite" else list(root.iter("testsuite"))
    pytest_style = any((s.get("name") or "") == "pytest" for s in suites)
    out = {}
    for tc in root.iter("testcase"):
        cls, name = tc.get("classname") or "", tc.get("name") or ""
        if pytest_style:
            parts = cls.split(".")
            mod = [x for x in parts if not x[:1].isupper()]
            klass = [x for x in parts if x[:1].isupper()]
            f = "/".join(mod) + ".py"
            full = (".".join(klass) + "::" if klass else "") + name
        else:
            f, full = (tc.get("file") or cls).replace("\\", "/"), name
        if tc.find("failure") is not None or tc.find("error") is not None:
            st = "failed"
        elif tc.find("skipped") is not None:
            st = "skipped"
        else:
            st = "passed"
        out[(f, full)] = st
    return out


def jest(path):
    d = json.loads(Path(path).read_text())
    root = d.get("rootDir") or ""
    out = {}
    for tr in d.get("testResults", []):
        f = (tr.get("name") or tr.get("testFilePath") or "").replace("\\", "/")
        if root and f.startswith(root):
            f = f[len(root):].lstrip("/")
        for a in tr.get("assertionResults", []):
            full = " > ".join(a.get("ancestorTitles", []) + [a.get("title", "")])
            out[(f, full)] = {"passed": "passed", "failed": "failed"}.get(a.get("status"), "skipped")
        if not tr.get("assertionResults") and tr.get("status") == "failed":
            out[(f, "<suite failed to run>")] = "failed"
    return out


def load(path):
    p = Path(path)
    if not p.exists():
        raise ValueError(f"missing: {p}")
    return jest(p) if p.suffix == ".json" else junit(p)


def last(full):
    return re.split(r" > |::", full)[-1]


def match(base, head):
    by_full, by_last = defaultdict(list), defaultdict(list)
    for k in head:
        by_full[k[1]].append(k)
        by_last[last(k[1])].append(k)
    res, used = {}, set()
    for k, st in base.items():
        if st != "passed":
            continue
        if k in head:
            res[k] = ("same", k, head[k]); used.add(k); continue
        for pool, how in ((by_full[k[1]], "moved"), (by_last[last(k[1])], "renamed")):
            c = [h for h in pool if h not in used and h not in base]
            if len(c) == 1:
                res[k] = (how, c[0], head[c[0]]); used.add(c[0]); break
        else:
            res[k] = ("missing", None, None)
    new = [h for h in head if h not in base and h not in used]
    return res, new


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("base")
    ap.add_argument("head")
    ap.add_argument("--out")
    a = ap.parse_args()
    try:
        base, head = load(a.base), load(a.head)
    except (ValueError, ET.ParseError, json.JSONDecodeError) as e:
        print(f"tests_match: {e}", file=sys.stderr)
        sys.exit(2)
    res, new = match(base, head)
    passing = sum(1 for s in base.values() if s == "passed")
    how = Counter(r[0] for r in res.values())
    bad = sorted((k, r) for k, r in res.items() if r[0] == "missing" or r[2] != "passed")
    fixed = sorted(k for k, s in base.items() if s == "failed" and head.get(k) == "passed")
    still = passing - len(bad)
    summary = {
        "base_passing": passing, "pass_at_head": still, "same": how["same"], "moved": how["moved"],
        "renamed": how["renamed"], "missing": how["missing"],
        "failing_or_skipped": sum(1 for _k, r in bad if r[0] != "missing"),
        "new_at_head": len(new), "new_passing": sum(1 for h in new if head[h] == "passed"),
        "base_failing_now_pass": len(fixed), "head_total": len(head),
    }
    print(f"{still} of {passing} base-passing tests pass at HEAD "
          f"({how['same']} same, {how['moved']} moved, {how['renamed']} renamed); "
          f"{len(new)} new at HEAD ({summary['new_passing']} passing)")
    for k, r in bad:
        print(f"  {'MISSING' if r[0] == 'missing' else r[2].upper()}: {k[0]} :: {k[1]}")
    if a.out:
        Path(a.out).write_text(json.dumps({
            "summary": summary,
            "not_passing": [{"file": k[0], "test": k[1], "how": r[0], "now": r[2]} for k, r in bad],
            "moved": [{"from": list(k), "to": list(r[1])} for k, r in sorted(res.items()) if r[0] in ("moved", "renamed")],
        }, indent=1) + "\n")
    sys.exit(0 if not bad else 1)


if __name__ == "__main__":
    main()
