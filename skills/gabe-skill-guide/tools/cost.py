#!/usr/bin/env python3
"""
cost.py — what a piece of work cost, read from Claude Code's transcripts (gabe-skill-guide)

A transcript is one JSONL file under ~/.claude/projects/: a main session, a subagent, or an agent of a workflow. This tool
reads the cost side of a run from it, and only numbers, labels, models, timestamps and file paths; never the text:

  measure <file.jsonl>…   the cost of given transcripts: a guide's run (one subagent)
  trace <needle>          every transcript whose tool calls wrote under a path containing <needle>: the original build of
                          a yardstick, agent by agent
  footprint <skill-dir>   what a skill costs to keep installed: its listing (name, description, when_to_use) in every
                          turn, its SKILL.md and references, its examples and tools

Per transcript: its label (a subagent's own short description, from its .meta.json), the model, the wall time from the
first line to the last, split into the model's time (gaps that end in an answer) and the tools' time (gaps that end in a
tool result: builds, browsers, a queue for a machine slot), the turns (one per API answer, deduplicated by message id), the
tokens (new input, cache written, split by the cache's lifetime, five minutes or an hour, cache read, output; output
counts thinking and the text of every Write), the web searches the model ran, the tool calls that touched the needle, and
which files of a skill it read: through Read, the Skill tool's SKILL.md, or a .md named in a Bash command by its full path
or relative after the command names the skill's folder. A skill is looked for under ~/.claude/skills/ and under any other
root given (`--skills`, or guide.py's skill_dir): a skill installed in a project or a plugin reads from there.

A main session that only read or ran something under the needle is named but not summed (its span holds other work).

Usage:
  python3 cost.py measure <agent.jsonl> --needle "runs/2-typical/" [--skills <dir>/] --json out.json --md out.md
  python3 cost.py trace "figures/kitchen/" --md then.md
  python3 cost.py footprint ~/.claude/skills/anatomy --json footprint.json
Exit: 0 = done · 1 = nothing matched · 2 = usage

Standard library only.
"""
from __future__ import annotations

import sys

sys.dont_write_bytecode = True

import argparse
import json
import os
import re
from datetime import datetime
from pathlib import Path

ROOT = Path.home() / ".claude" / "projects"
SKILLS = str(Path.home() / ".claude" / "skills") + "/"
TOKENS = ("input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens", "output_tokens")
WRITES = {"Write", "Edit", "MultiEdit", "NotebookEdit"}
REL_DOC = re.compile(r"(?<![\w/.~-])([\w-]+/[\w./-]*[\w-]\.(?:md|txt))")   # references/kit.md, relative to where the command stands
FRONT = re.compile(r"^---\n(.*?)\n---\n", re.S)


def _when(ts: str | None) -> datetime | None:
    try:
        return datetime.fromisoformat(ts.replace("Z", "+00:00")) if ts else None
    except ValueError:
        return None


def roots_of(skills: str | tuple[str, ...]) -> tuple[str, ...]:
    """The folders skills are read from, each absolute and ending in /: ~/.claude/skills/ and any other given (a folder of
    skills, a project's or a plugin's, or one skill's own folder). ~ and a relative path are expanded; links are kept as
    written, since a transcript writes paths that way."""
    given = (skills,) if isinstance(skills, str) else tuple(skills)
    return tuple(dict.fromkeys(os.path.abspath(os.path.expanduser(r)) + "/" for r in given if r))


def one_skill(root: str) -> bool:
    """A root that is one skill's own folder (its SKILL.md in it), not a folder of skills."""
    return (Path(root) / "SKILL.md").is_file()


def key_of(root: str, rest: str) -> str:
    """A read's key, <skill folder>/<path inside it>, whichever kind of root it was read under."""
    return f"{Path(root).name}/{rest}" if one_skill(root) else rest


def spelled(root: str) -> tuple[str, ...]:
    """A root as a command may spell it: in full, or from ~ when it is under the home folder."""
    home = str(Path.home()) + "/"
    return (root, "~/" + root[len(home):]) if root.startswith(home) else (root,)


def skill_md(root: str, name: str) -> str | None:
    """The SKILL.md the Skill tool loads for `name` under a root, as a path relative to the root."""
    if not name:
        return None
    if one_skill(root):
        own = frontmatter((Path(root) / "SKILL.md").read_text(encoding="utf-8", errors="replace")).get("name")
        return "SKILL.md" if name in (Path(root).name, own) else None
    return f"{name}/SKILL.md" if (Path(root) / name / "SKILL.md").is_file() else None


def skill_files(cmd: str, skills: str = SKILLS) -> list[str]:
    """The .md and .txt files of a skill a Bash command names, relative to the root `skills`: by their full path, or
    relative to a skill's folder the same command names (cd into it, then cat references/x.md). Only this root's own
    spellings count, so a folder outside ~/.claude/skills/ is never credited with a read there. Paths only; the command
    is dropped."""
    alts = "|".join(re.escape(r) for r in spelled(skills))
    named = re.findall(rf"(?:{alts})([\w.-]+(?:/[\w./-]*[\w-])?)", cmd)
    if one_skill(skills):   # what follows the root is already a path inside the skill
        here = any(re.search(rf"{re.escape(r.rstrip('/'))}(?![\w.-])", cmd) for r in spelled(skills))
        rels = named + (REL_DOC.findall(cmd) if here else [])
    else:
        dirs = dict.fromkeys(n.split("/", 1)[0] for n in named)
        rels = [n for n in named if "/" in n] + [f"{d}/{r}" for d in dirs for r in REL_DOC.findall(cmd)]
    return [r for r in dict.fromkeys(rels) if Path(r).suffix in (".md", ".txt") and (Path(skills) / r).is_file()]


def label_of(f: Path) -> str:
    """A subagent's or workflow agent's own short label (its .meta.json «description»), else the file's stem."""
    try:
        d = json.loads(f.with_suffix(".meta.json").read_text(encoding="utf-8"))
        return str(d.get("description") or f.stem)[:60]
    except (OSError, ValueError):
        return f.stem


def measure(f: Path, needle: str | None = None, skills: str | tuple[str, ...] = SKILLS) -> dict:
    roots = roots_of(skills)
    usage: dict[str, dict] = {}
    models: set[str] = set()
    t0 = t1 = None          # the earliest and the latest moment seen: lines are not always written in order
    model_s = tool_s = 0.0
    touched = writes = 0
    files: set[str] = set()
    skill_reads: dict[str, int] = {}
    with f.open(encoding="utf-8", errors="replace") as fh:
        for line in fh:
            try:
                o = json.loads(line)
            except ValueError:
                continue
            when = _when(o.get("timestamp"))
            if when:
                if t1:             # time past the latest moment seen: the model's when it ends in an answer, else the tools'
                    gap = max(0.0, (when - t1).total_seconds())
                    if o.get("type") == "assistant":
                        model_s += gap
                    else:
                        tool_s += gap
                t0 = min(t0, when) if t0 else when
                t1 = max(t1, when) if t1 else when
            if o.get("type") != "assistant":
                continue
            m = o.get("message") or {}
            if m.get("usage") and m.get("id"):   # streamed blocks repeat the answer's usage: keep it once, the fullest
                had = usage.get(m["id"])
                if not had or int(m["usage"].get("output_tokens") or 0) >= int(had.get("output_tokens") or 0):
                    usage[m["id"]] = m["usage"]
            if m.get("model") and m["model"] != "<synthetic>":
                models.add(m["model"])
            for c in m.get("content") or []:
                if not (isinstance(c, dict) and c.get("type") == "tool_use"):
                    continue
                inp = c.get("input") or {}
                fp = str(inp.get("file_path") or inp.get("notebook_path") or "")
                root = next((r for r in roots if fp.startswith(r)), None)
                if root and c.get("name") == "Read":
                    p = Path(fp)
                    skill_reads[key_of(root, fp[len(root):])] = p.stat().st_size if p.is_file() else 0
                if c.get("name") == "Bash":      # a skill read through cat or sed: keep the path, drop the command
                    for r in roots:
                        for rel in skill_files(str(inp.get("command") or ""), r):
                            skill_reads.setdefault(key_of(r, rel), (Path(r) / rel).stat().st_size)
                if c.get("name") == "Skill":     # the Skill tool loads the skill's SKILL.md into the turn
                    name = str(inp.get("skill") or "")
                    hit = next(((r, s) for r in roots if (s := skill_md(r, name))), None)
                    if hit:
                        skill_reads.setdefault(key_of(*hit), (Path(hit[0]) / hit[1]).stat().st_size)
                if needle and ((needle in fp) if fp else (needle in json.dumps(inp))):
                    touched += 1
                    if c.get("name") in WRITES:
                        writes += 1
                        files.add(fp.split(needle, 1)[-1])
    tot = {k: sum(int(u.get(k) or 0) for u in usage.values()) for k in TOKENS}
    part = lambda key, sub: sum(int((u.get(key) or {}).get(sub) or 0) for u in usage.values())  # noqa: E731
    agent = f.with_suffix(".meta.json").is_file()
    return {"file": str(f), "label": label_of(f), "agent": agent, "counted": agent or writes > 0,
            "models": sorted(models), "start": t0.isoformat() if t0 else None, "end": t1.isoformat() if t1 else None,
            "wall_min": round((t1 - t0).total_seconds() / 60, 1) if t0 and t1 else None,
            "model_min": round(model_s / 60, 1), "tool_min": round(tool_s / 60, 1), "turns": len(usage),
            "input": tot["input_tokens"], "cache_write": tot["cache_creation_input_tokens"],
            "cache_read": tot["cache_read_input_tokens"], "output": tot["output_tokens"],
            "write_5m": part("cache_creation", "ephemeral_5m_input_tokens"), "write_1h": part("cache_creation", "ephemeral_1h_input_tokens"),
            "web_searches": part("server_tool_use", "web_search_requests"),
            "touched": touched, "writes": writes, "files": sorted(files), "skill_reads": skill_reads}


def trace(needle: str, root: Path = ROOT, skills: str | tuple[str, ...] = SKILLS) -> list[dict]:
    rows = []
    for f in root.rglob("*.jsonl"):
        try:
            if needle.encode() not in f.read_bytes():
                continue
        except OSError:
            continue
        r = measure(f, needle, skills)
        if r["touched"]:
            rows.append(r)
    return sorted(rows, key=lambda r: r["start"] or "")


def frontmatter(text: str) -> dict[str, str]:
    """The flat keys of a SKILL.md frontmatter that Claude Code lists in every turn: name, description, when_to_use."""
    m = FRONT.match(text)
    out: dict[str, str] = {}
    lines = m.group(1).splitlines() if m else []
    i = 0
    while i < len(lines):
        line = lines[i]
        i += 1
        k, sep, v = line.partition(":")
        if not sep or line.startswith((" ", "\t")):
            continue
        v = v.strip()
        # A value may go on in the indented lines under its key: a block scalar (> folds them, | keeps the breaks)
        # or a plain scalar wrapped over several lines.
        more = []
        while i < len(lines) and (lines[i].startswith((" ", "\t")) or not lines[i].strip()):
            more.append(lines[i].strip())
            i += 1
        if v[:1] in (">", "|"):
            v = ("\n" if v[0] == "|" else " ").join(x for x in more if x)
        elif more:
            v = " ".join([v] + [x for x in more if x])
        if k in ("name", "description", "when_to_use"):
            out[k] = v.strip().strip('"').strip("'")
    return out


def footprint(skill: Path) -> dict:
    """What a skill costs to keep: its listing in every turn (characters, and tokens at about four characters each:
    Inferred, not counted by a tokenizer), its SKILL.md and references, and how many examples and tools it ships."""
    md = skill / "SKILL.md"
    text = md.read_text(encoding="utf-8", errors="replace") if md.is_file() else ""
    fm = frontmatter(text)
    listing = sum(len(v) for v in fm.values()) + len(fm.get("name", "")) + 8
    ref = skill / "references"
    refs = sorted(ref.rglob("*.md"), key=lambda p: str(p.relative_to(ref))) if ref.is_dir() else []
    def count(sub: str) -> int:
        d = skill / sub
        return sum(1 for p in d.iterdir() if not p.name.startswith((".", "_"))) if d.is_dir() else 0
    return {"skill": skill.name, "dir": str(skill), "listing_chars": listing, "listing_tokens": round(listing / 4),
            "skill_md": len(text.encode()), "skill_md_lines": text.count("\n"),
            "references": {str(p.relative_to(ref)): p.stat().st_size for p in refs}, "references_bytes": sum(p.stat().st_size for p in refs),
            "examples": count("examples"), "tools": count("tools") + count("scripts"),
            "files": sum(1 for p in skill.rglob("*") if p.is_file() and not any(x.startswith(".") for x in p.relative_to(skill).parts))}


def k(n: int) -> str:
    return f"{n / 1e6:.2f}M" if n >= 1e6 else f"{n / 1e3:.0f}k" if n >= 1e3 else str(n)


def table(rows: list[dict]) -> str:
    """Counted rows (an agent, or a session that wrote under the needle) and their sum; a main session that only read or
    ran something there is named under the table, not summed: its whole span is not this work's."""
    aparte = [r for r in rows if not r.get("counted", True)]
    rows = [r for r in rows if r.get("counted", True)]
    out = ["| Agent | Model | Start (UTC) | Wall | Model's time | Tools' time | Turns | Output | Cache read | Cache written | New input | Writes |",
           "|---|---|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|"]
    for r in rows:
        out.append(f"| {r['label']} | {', '.join(m.replace('claude-', '') for m in r['models'])} | {(r['start'] or '')[:16].replace('T', ' ')} "
                   f"| {r['wall_min']} min | {r['model_min']} min | {r['tool_min']} min | {r['turns']} | {k(r['output'])} | {k(r['cache_read'])} "
                   f"| {k(r['cache_write'])} | {k(r['input'])} | {r['writes']} |")
    if len(rows) > 1:
        s = {x: sum(r[x] for r in rows) for x in ("turns", "output", "cache_read", "cache_write", "input", "writes")}
        mins = {x: round(sum(r[x] or 0 for r in rows), 1) for x in ("wall_min", "model_min", "tool_min")}
        out.append(f"| **Sum** | | | {mins['wall_min']} min | {mins['model_min']} min | {mins['tool_min']} min | {s['turns']} | {k(s['output'])} "
                   f"| {k(s['cache_read'])} | {k(s['cache_write'])} | {k(s['input'])} | {s['writes']} |")
    if aparte:
        out.append(f"\nAlso touched it without writing, not counted: {len(aparte)} main session{'' if len(aparte) == 1 else 's'} "
                   f"({', '.join(r['label'][:8] for r in aparte)}): orchestration or reading, mixed with other work.")
    return "\n".join(out) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    t = sub.add_parser("trace")
    t.add_argument("needle")
    t.add_argument("--root", type=Path, default=ROOT)
    m = sub.add_parser("measure")
    m.add_argument("files", nargs="+", type=Path)
    m.add_argument("--needle")
    fp = sub.add_parser("footprint")
    fp.add_argument("skill", type=Path)
    for p in (t, m):
        p.add_argument("--skills", action="append", default=[], help="another folder skills are read from (repeatable)")
    for p in (t, m, fp):
        p.add_argument("--json", type=Path)
    for p in (t, m):
        p.add_argument("--md", type=Path)
    a = ap.parse_args()
    if a.cmd == "footprint":
        if not (a.skill / "SKILL.md").is_file():
            print(f"cost: no SKILL.md in {a.skill}", file=sys.stderr)
            return 1
        out = footprint(a.skill)
        if a.json:
            a.json.write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")
        print(json.dumps(out, indent=1))
        return 0
    roots = (SKILLS, *a.skills)
    rows = trace(a.needle, a.root, roots) if a.cmd == "trace" else [measure(f, a.needle, roots) for f in a.files]
    if not rows:
        print("cost: nothing matched", file=sys.stderr)
        return 1
    if a.json:
        a.json.write_text(json.dumps(rows, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    if a.md:   # a title, so a reader knows what the table holds
        what = (f"what it cost then: every agent that worked under «{a.needle}»" if a.cmd == "trace"
                else f"what it cost: {', '.join(r['label'] for r in rows)}")
        a.md.write_text(f"# Cost — {what}\n\n" + table(rows), encoding="utf-8")
    print(table(rows), end="")
    return 0


if __name__ == "__main__":
    sys.exit(main())
