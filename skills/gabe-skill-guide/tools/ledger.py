#!/usr/bin/env python3
"""
ledger.py — a skill guide's ledger, guide.json, and the commands that measure into it (gabe-skill-guide)

guide.py's init, footprint, cost, compare and check live here: the ledger with its three runs, what the skill costs to
keep installed, what each run cost (cost.py on its transcript), a past build measured the same way, and each check the
guide's author ran again, with its log hashed. A run or a compare row measured again on another transcript drops the USD
reported for the old one. guide.py imports this module and owns the command line. Standard library only.
"""
from __future__ import annotations

import hashlib
import json
import sys
from datetime import date
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import cost  # noqa: E402
import opening  # noqa: E402

LEVELS = (("small", "Small", "1-small"), ("typical", "Typical", "2-typical"), ("stretch", "Stretch", "3-stretch"))
STATES = ("pass", "partial", "fail", "skip")


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def load(work: Path) -> dict:
    f = work / "guide.json"
    if not f.is_file():
        sys.exit(f"guide: no guide.json in {work} (run init first)")
    return json.loads(f.read_text(encoding="utf-8"))


def save(work: Path, g: dict) -> None:
    (work / "guide.json").write_text(json.dumps(g, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")


def run_of(g: dict, rid: str) -> dict:
    for r in g["runs"]:
        if r["id"] == rid:
            return r
    sys.exit(f"guide: no run «{rid}» (runs: {', '.join(r['id'] for r in g['runs'])})")


def rel(work: Path, p: str | Path) -> str:
    p = Path(p).expanduser().resolve()
    try:
        return str(p.relative_to(work.resolve()))
    except ValueError:
        return str(p)


def at(work: Path, p: str) -> Path:
    q = Path(p).expanduser()
    return q if q.is_absolute() else work / q


# ── ledger commands ─────────────────────────────────────────────────────────

def cmd_init(a) -> int:
    work = a.work
    if (work / "guide.json").exists():
        print(f"guide: {work}/guide.json exists; edit it", file=sys.stderr)
        return 1
    skill = Path(a.skill).expanduser().resolve()
    if not (skill / "SKILL.md").is_file():
        print(f"guide: no SKILL.md in {skill}", file=sys.stderr)
        return 1
    runs = []
    for rid, level, folder in LEVELS:
        (work / "runs" / folder).mkdir(parents=True, exist_ok=True)
        runs.append({"id": rid, "level": level, "title": "", "ask": "", "dir": f"runs/{folder}",
                     "prompt": f"runs/{folder}/prompt.md", "page": "", "still": "", "yardstick": False,
                     "cost": None, "checks": [], "gaps": [], "reached": "", "summary": ""})
    g = {"skill": skill.name, "skill_dir": str(skill), "kind": a.kind, "title": skill.name.capitalize(),
         "date": date.today().isoformat(), "model": a.model, "subject": a.subject, "brief": "brief.md",
         "yardstick": {"label": "", "page": "", "still": "", "note": ""}, "compare": [],
         "footprint": None, "runs": runs, "verdict": "", "promise": "",
         "why": {"need": "", "keep": "", "line": ""}, "status": {"stage": "lab", "installed": ""},
         "in_use": {"where": "", "line": ""},
         "price": {"paid": False, "how": "", "modes": [{"name": "", "sub": "", "per": "", "runs": []}]},
         "rates": {"source": "", "date": "", "models": {}, "web_search_per_k": None},
         "glance": {"does": {"flow": [], "tried": "", "untried": ""}, "costs": {"data": [], "install": []},
                    "when": {"lead": "", "not_for": ""}, "needs": [], "watch": []},
         "labels": {"domain": {"name": "", "icon": "", "plain": ""}, "verb": {"name": "", "icon": "", "plain": ""}, "same": []},
         "capabilities": [], "range": [], "uses": [], "uses_note": "", "strong": [], "watch": [], "asks": [], "record": "",
         "extra_numbers": {}}
    save(work, g)
    print(f"guide: wrote {work}/guide.json and runs/{{{','.join(x[2] for x in LEVELS)}}}/")
    return 0


def cmd_footprint(a) -> int:
    g = load(a.work)
    g["footprint"] = cost.footprint(Path(g["skill_dir"]))
    md = Path(g["skill_dir"]) / "SKILL.md"
    g["footprint"]["skill_md_sha"] = sha(md)
    save(a.work, g)
    f = g["footprint"]
    print(f"guide: {g['skill']}: listing ≈{f['listing_tokens']} tokens a turn · SKILL.md {f['skill_md'] // 1024} KB · "
          f"references {f['references_bytes'] // 1024} KB in {len(f['references'])} files")
    return 0


def cmd_cost(a) -> int:
    g = load(a.work)
    r = run_of(g, a.run)
    t = Path(a.transcript).expanduser()
    if not t.is_file():
        print(f"guide: no transcript {t}", file=sys.stderr)
        return 1
    m = cost.measure(t, a.needle or r["dir"].rstrip("/") + "/", roots(g))
    keep = ("label", "models", "start", "end", "wall_min", "model_min", "tool_min", "turns", "input", "cache_write",
            "write_5m", "write_1h", "cache_read", "output", "web_searches", "writes", "skill_reads")
    # measured again, a run keeps what was written by hand beside its numbers (a note on an overlap, say)
    was, now = (r.get("cost") or {}).get("transcript_sha"), sha(t)
    r["cost"] = (r.get("cost") or {}) | {k: m[k] for k in keep} | {"transcript": str(t), "transcript_sha": now}
    if a.usd is not None:
        r["usd_reported"] = a.usd
    elif was != now:   # another transcript: the USD reported with the old one is not this run's
        r.pop("usd_reported", None)
    p = at(a.work, r["prompt"])
    if p.is_file():
        r["prompt_sha"] = sha(p)
    save(a.work, g)
    c = r["cost"]
    v = opening.usd(g, r)
    print(f"guide: {a.run}: {c['wall_min']} min ({c['model_min']} model · {c['tool_min']} tools) · {c['turns']} turns · "
          f"{cost.k(c['output'])} output · {cost.k(c['cache_read'])} cache read · skill reads {len(c['skill_reads'])} files · "
          + (f"USD {v:.2f}" if v is not None else f"no USD yet: {opening.why_no_usd(g, r)}"))
    return 0


def roots(g: dict) -> tuple[str, ...]:
    """Where a run reads the skill from: ~/.claude/skills/, and the guided skill's own folder (a lab's copy, a project's),
    or the folder of skills that holds it when that folder is named skills. Never a wider parent: a skill at /proj/x would
    count every read under /proj/ as the skill's."""
    d = Path(g["skill_dir"]).expanduser()
    return (cost.SKILLS, str(d.parent if d.parent.name == "skills" else d) + "/")


def cmd_compare(a) -> int:
    g = load(a.work)
    t = Path(a.transcript).expanduser()
    if not t.is_file():
        print(f"guide: no transcript {t}", file=sys.stderr)
        return 1
    m = cost.measure(t)
    keep = ("models", "start", "end", "wall_min", "model_min", "tool_min", "turns", "input", "cache_write", "write_5m",
            "write_1h", "cache_read", "output", "web_searches")
    old = next((x for x in g.get("compare", []) if x.get("label") == a.label), {})
    row = old | {"label": a.label, **{k: m[k] for k in keep}, "transcript": str(t), "transcript_sha": sha(t)}
    if a.usd is not None:
        row["usd_reported"] = a.usd
    elif old.get("transcript_sha") != row["transcript_sha"]:   # another build: the USD reported for the old one goes
        row.pop("usd_reported", None)
    g["compare"] = [x for x in g.get("compare", []) if x.get("label") != a.label] + [row]
    save(a.work, g)
    print(f"guide: compare «{a.label}»: {row['wall_min']} min ({row['model_min']} model · {row['tool_min']} tools) · "
          f"{row['turns']} turns · {cost.k(row['output'])} output")
    return 0


def cmd_check(a) -> int:
    g = load(a.work)
    r = run_of(g, a.run)
    row = {"name": a.name, "state": a.state, "detail": a.detail or ""}
    if a.log:
        lp = Path(a.log).expanduser()
        if not lp.is_file():
            print(f"guide: no log {lp}", file=sys.stderr)
            return 1
        row |= {"log": rel(a.work, lp), "sha": sha(lp)}
    r["checks"] = [c for c in r["checks"] if c["name"] != a.name] + [row]
    save(a.work, g)
    print(f"guide: {a.run}: {a.name} = {a.state}")
    return 0
