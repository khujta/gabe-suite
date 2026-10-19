#!/usr/bin/env python3
"""Lift a UX workflow's results out of its journal into data/ — the verified flow when the skeptic has run, the mapper's
draft (marked draft) until then; the research sets after their source check, else the raw research (marked unchecked).

    python3 extract.py <work-dir> <journal.jsonl>          # understand workflow → data/flows/*.json, rubric.json, bench-*.json
    python3 extract.py <work-dir> <journal.jsonl> --eval   # evaluate workflow → data/eval/*.json, synthesis.json

The journal is the workflow run's journal.jsonl (its path is in the Workflow result); labels are map:/verify:/
research:/check: and eval:/evidence:/standards:/repair:/synthesis, as the two templates in ../workflows/ emit them.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

DATA = Path("data")     # set from <work-dir> in __main__


def entries(journal: Path) -> dict[str, dict]:
    """label → result, keeping the last result per label."""
    label, out = {}, {}
    for line in journal.read_text().splitlines():
        d = json.loads(line)
        if d.get("label"):
            label[d["key"]] = d["label"]
        if "result" in d and d["key"] in label and d["result"] is not None:
            out[label[d["key"]]] = d["result"]
    return out


def write(p: Path, obj) -> None:
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(obj, ensure_ascii=False, indent=1))


def understand(res: dict[str, dict]) -> None:
    corrections = []
    for lab, r in sorted(res.items()):
        if not lab.startswith("map:"):
            continue
        g = lab[4:]
        ver = res.get(f"verify:{g}")
        flows = (ver or r)["flows"]
        for f in flows:
            f["_state"] = "verified" if ver else "draft"
            write(DATA / "flows" / f"{f['id']}.json", f)
            print(f"{f['id']}  {f['_state']:8}  {len(f['nodes'])} nodes · {len(f['edges'])} edges · {len(f.get('noticing', []))} to notice")
        if ver:
            corrections += [{**c, "group": g} for c in ver.get("corrections", [])]
    write(DATA / "corrections.json", corrections)
    keys = sorted({lab.split(":", 1)[1] for lab in res if lab.startswith(("research:", "check:"))})
    for key in keys:      # rubric, and one bench-<set> per benchmark set in the brief
        name = f"{key}.json"
        got = res.get(f"check:{key}") or res.get(f"research:{key}")
        if got:
            got["_state"] = "checked" if f"check:{key}" in res else "unchecked"
            write(DATA / name, got)
            print(f"{name}  {got['_state']}")
    print(f"{len(corrections)} skeptic corrections")


def merge(ev: dict, evidence: dict | None, standards: dict | None, repair: dict | None) -> tuple[list[dict], list[dict]]:
    """One group's evaluation after its two skeptics → (flows, dropped). A finding either skeptic refutes is dropped;
    severity is the standards check's; a missed problem the standards check adds is kept and marked. The repair, when
    it ran, replaces the leaner flows it names. Mirrors merge() in the evaluate workflow."""
    ve = {v["key"]: v for v in (evidence or {}).get("verdicts", [])}
    vs = {v["key"]: v for v in (standards or {}).get("verdicts", [])}
    fixed = {f["id"]: f for f in (repair or {}).get("flows", [])}
    flows, dropped = [], []
    for f in ev.get("flows", []):
        kept = []
        for x in f.get("findings", []):
            e, st = ve.get(x["key"], {}), vs.get(x["key"], {})
            if e.get("refuted") or st.get("refuted"):
                dropped.append({"flow": f["id"], "key": x["key"], "title": x.get("title"),
                                "by": "evidence" if e.get("refuted") else "standards", "why": (e if e.get("refuted") else st).get("reason", "")})
                continue
            notes = []
            sev = st.get("severity")
            if isinstance(sev, int) and sev != x.get("severity"):
                notes.append(f"Severity {x.get('severity')} → {sev} on review: {st.get('reason', '')}".strip())
                x["severity"] = sev
            if e.get("fix_note"):
                notes.append(f"On the fix: {e['fix_note']}")
            if notes:
                x["verify_note"] = " ".join(notes)
            kept.append(x)
        for x in (standards or {}).get("missing", []):
            if x.get("key", "").startswith(f["id"] + "-"):
                x["verify_note"] = "Added by the standards check; it rests on the verified step graph."
                kept.append(x)
        f["findings"] = kept
        if f["id"] in fixed:
            f["lean"] = fixed[f["id"]]["lean"]
            f["benchmark"] = fixed[f["id"]]["benchmark"]
        flows.append(f)
    return flows, dropped


def evaluate(res: dict[str, dict]) -> None:
    all_dropped = []
    for lab, r in sorted(res.items()):
        if not lab.startswith("eval:"):
            continue
        g = lab[5:]
        flows, dropped = merge(r, res.get(f"evidence:{g}"), res.get(f"standards:{g}"), res.get(f"repair:{g}"))
        all_dropped += dropped
        for f in flows:
            write(DATA / "eval" / f"{f['id']}.json", f)
            print(f"eval {f['id']}  {len(f.get('findings', []))} findings kept")
    write(DATA / "dropped.json", all_dropped)
    print(f"{len(all_dropped)} findings dropped by the skeptics")
    if "synthesis" in res:
        write(DATA / "synthesis.json", res["synthesis"])
        print("synthesis.json")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit("usage: extract.py <work-dir> <journal.jsonl> [--eval]")
    DATA = Path(sys.argv[1]).resolve() / "data"
    res = entries(Path(sys.argv[2]))
    (evaluate if "--eval" in sys.argv else understand)(res)
