#!/usr/bin/env python3
"""Build a tiny gabe-ux work dir: config, two flows (F01 reaches its end, F02 never does), one evaluation, a
minimal yardstick, and two journals (understand + evaluate) in the shape the Workflow runtime writes.

    python3 make.py <dir>
"""
import json
import sys
from pathlib import Path

D = Path(sys.argv[1])


def w(rel: str, obj) -> None:
    p = D / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(obj, indent=1))


def edge(a, b, path, action, control, kind="tap", vis="labeled", taps=1, fields=0):
    return {"from": a, "to": b, "path": path, "action": action, "control": control, "kind": kind, "visibility": vis,
            "taps": taps, "fields": fields, "wait_s": 0, "noticing": "", "evidence": "web/x.tsx:1"}


def node(i, kind, label, route=""):
    return {"id": i, "kind": kind, "label": label, "route": route, "evidence": "web/x.tsx:1", "shot": ""}


F01 = {"id": "F01", "title": "Add a purchase", "actor": "user", "goal": "A purchase is saved", "start": "On home", "guide": "",
       "nodes": [node("n1", "start", "Home", "/"), node("n2", "screen", "New purchase", "/new"),
                 node("n3", "sheet", "Pick a category"), node("n4", "end-ok", "Saved")],
       "edges": [edge("n1", "n2", "main", "Press plus", "icon: plus", vis="icon-only"),
                 edge("n2", "n3", "main", "Pick a category", "Category", kind="choose", taps=2),
                 edge("n3", "n4", "main", "Save it", "Save", fields=1),
                 edge("n2", "n1", "back", "Close the form", "icon: x", vis="icon-only")],
       "noticing": [{"where": "n1>n2", "what": "The plus has no word", "risk": "high", "evidence": "web/x.tsx:1"}],
       "prior": [], "device_notes": "", "notes": ""}
F02 = {**F01, "id": "F02", "title": "A flow that never ends",
       "nodes": [node("n1", "start", "Home"), node("n2", "screen", "Somewhere"), node("n3", "end-ok", "Done")],
       "edges": [edge("n1", "n2", "main", "Go somewhere", "Go"), edge("n2", "n3", "alt", "Finish", "Finish")],
       "noticing": []}

FINDING = {"key": "F01-1", "title": "The plus button has no word on it", "criteria": ["H6"], "severity": 3, "where": "n1>n2",
           "what": "A first-time person hunts for it.", "evidence": "web/x.tsx:1",
           "image": {"source": "none", "path": "", "frame": 0, "caption": ""}, "fix": "Label it Add.", "effort": "S", "prior": ""}
LEAN_FLOW = {**F01, "edges": [edge("n1", "n2", "main", "Press Add", "Add"), *F01["edges"][1:3]], "noticing": []}
EVAL = {"id": "F01", "verdict": "Short, but its first step is a bare icon.",
        "findings": [FINDING, {**FINDING, "key": "F01-2", "title": "A refuted claim", "severity": 2}],
        "benchmark": {"task": "Add an expense", "rows": [{"app": "Other", "taps": 3, "steps": "Tap add, type, save", "pattern": "labelled add",
                                                         "source": "https://example.com/help"}], "best": "Other", "lesson": "Label the add button."},
        "lean": {"summary": "Label the add button.", "changes": [{"change": "Label the plus", "saves": "1 less to notice", "criteria": ["H6"]}],
                 "flow": LEAN_FLOW}}
RUBRIC = {"criteria": [{"id": "H6", "name": "Recognition rather than recall", "family": "heuristic", "source_urls": ["https://example.com/h6"],
                        "passes": "Controls carry words.", "fails": "Bare icons.", "measure": "Count icon-only steps.", "verified": "yes"}],
          "metrics": {"definitions": [], "klm": [{"operator": "M (mental)", "seconds": 1.35, "meaning": "think", "source_urls": []}], "thresholds": []},
          "severity_scale": [{"level": k, "name": n, "meaning": n} for k, n in enumerate(["none", "cosmetic", "minor", "major", "catastrophe"])],
          "notes": "", "_state": "checked"}

w("ux.config.json", {"product": "acme", "scope": "web app", "audience": "people who buy things", "foot": "web app, test fixture",
                     "source_note": "built from a fixture", "groups": [{"label": "Start here", "tone": "g-now", "items": ["overview", "yardstick"]},
                                                                      {"label": "Adding", "tone": "g-board", "items": ["F01", "F02"]}],
                     "flow_icons": {"F01": "image"}})
w("data/flows/F01.json", F01)
w("data/flows/F02.json", F02)
w("data/eval/F01.json", {**EVAL, "findings": [FINDING]})
w("data/rubric.json", RUBRIC)
w("brief.json", {"product": "acme", "groups": [{"key": "g1", "flows": [{"id": "F01"}, {"id": "F02"}]}]})


def journal(rel: str, results: dict) -> None:
    lines = []
    for k, (label, res) in enumerate(results.items()):
        lines += [json.dumps({"key": f"a{k}", "label": label}), json.dumps({"key": f"a{k}", "result": res})]
    (D / rel).write_text("\n".join(lines) + "\n")


journal("understand.jsonl", {"map:g1": {"flows": [F01]}, "verify:g1": {"flows": [F01], "corrections": [{"flow": "F01", "where": "n1>n2", "was": "a", "now": "b", "why": "c"}]},
                             "map:g2": {"flows": [F02]}, "research:rubric": RUBRIC, "check:rubric": RUBRIC,
                             "research:bench-capture": {"tasks": [], "notes": "raw"}})
journal("evaluate.jsonl", {"eval:g1": {"flows": [EVAL]},
                           "evidence:g1": {"verdicts": [{"key": "F01-2", "refuted": True, "reason": "the code says otherwise", "image_ok": True, "fix_note": ""}], "lean_issues": []},
                           "standards:g1": {"verdicts": [{"key": "F01-1", "refuted": False, "reason": "minor on reflection", "severity": 2}], "bench_issues": [], "missing": []},
                           "synthesis": {"headline": "h", "patterns": [], "priorities": [], "strengths": [], "method_notes": ""}})
print(f"fixture at {D}")
