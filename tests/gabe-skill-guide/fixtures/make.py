#!/usr/bin/env python3
"""Fixture for the gabe-skill-guide battery: a fake installed skill and a fake subagent transcript.

<root>/.claude/skills/fig-skill/   SKILL.md (frontmatter), references/x.md, examples/one/, tools/t.mjs
<root>/lab/fig-lab/               a skill in a lab folder (outside ~/.claude/skills/), read once by the run
<root>/agent-run.jsonl             a run: lines out of order, an answer streamed twice, the skill read three ways
                                   (the Skill tool, Read, a cd then a relative path in Bash), a Write under the needle,
                                   cache writes split by lifetime (60 for five minutes, 40 for an hour, each answer),
                                   one web search on the streamed answer, and a command whose text holds SECRET-CMD
                                   (it must never reach any output)
<root>/agent-run.meta.json         its label
<root>/agent-run-2.jsonl           the same run with one line more: another transcript (another sha256)
<root>/proj/myskill/               a skill in a project folder, beside proj/other/ and proj/myskill-old/
<root>/roots-run.jsonl             a run that reads the skill three ways (the Skill tool, Read, a cd then a relative path),
                                   reads a sibling folder and a folder whose name starts with the skill's, names a lab
                                   file through ~/.claude/skills/, and streams one answer twice, the fuller one first
"""
import json
import sys
from pathlib import Path

root = Path(sys.argv[1])
skill = root / ".claude" / "skills" / "fig-skill"
(skill / "references").mkdir(parents=True)
(skill / "examples" / "one").mkdir(parents=True)
(skill / "tools").mkdir()
(skill / "SKILL.md").write_text('---\nname: fig-skill\ndescription: "Draws figures."\nwhen_to_use: "When a figure helps."\n---\n\n# Fig\n' + "x\n" * 40)
(skill / "references" / "x.md").write_text("r" * 100)
(skill / "examples" / "one" / "build.mjs").write_text("//\n")
(skill / "tools" / "t.mjs").write_text("//\n")
S = str(root / ".claude" / "skills") + "/"
(root / "lab" / "fig-lab" / "references").mkdir(parents=True)
(root / "lab" / "fig-lab" / "references" / "y.md").write_text("y" * 50)
L = str(root / "lab") + "/"


def ans(ts, mid, out, tools=(), searches=0):
    u = {"input_tokens": 10, "cache_creation_input_tokens": 100, "cache_read_input_tokens": 1000, "output_tokens": out,
         "cache_creation": {"ephemeral_5m_input_tokens": 60, "ephemeral_1h_input_tokens": 40}}
    if searches:
        u["server_tool_use"] = {"web_search_requests": searches, "web_fetch_requests": 0}
    return {"type": "assistant", "timestamp": ts, "message": {"id": mid, "model": "claude-sonnet-5-5", "usage": u,
            "content": [{"type": "tool_use", "name": n, "input": i} for n, i in tools]}}


def res(ts):
    return {"type": "user", "timestamp": ts, "message": {"content": [{"type": "tool_result", "content": "ok"}]}}


lines = [
    {"type": "user", "timestamp": "2026-11-01T10:00:00Z", "message": {"content": "the prompt"}},
    ans("2026-11-01T10:01:00Z", "m1", 500, [("Skill", {"skill": "fig-skill"})]),
    res("2026-11-01T10:01:30Z"),
    ans("2026-11-01T10:02:00Z", "m2", 700, [("Read", {"file_path": S + "fig-skill/references/x.md"}),
                                             ("Read", {"file_path": L + "fig-lab/references/y.md"})], searches=1),
    ans("2026-11-01T10:02:00Z", "m2", 700, [], searches=1),           # the same answer streamed again: counted once
    res("2026-11-01T10:05:00Z"),
    res("2026-11-01T10:04:00Z"),                                        # written out of order
    ans("2026-11-01T10:06:00Z", "m3", 300, [("Bash", {"command": f"cd {S}fig-skill && cat references/x.md # SECRET-CMD"})]),
    res("2026-11-01T10:09:00Z"),
    ans("2026-11-01T10:10:00Z", "m4", 900, [("Write", {"file_path": str(root / "runs/1-small/dial.html"), "content": "<p>"})]),
]
(root / "agent-run.jsonl").write_text("\n".join(json.dumps(x) for x in lines) + "\n")
(root / "agent-run.meta.json").write_text(json.dumps({"description": "Guide run: fixture"}))
(root / "agent-run-2.jsonl").write_text("\n".join(json.dumps(x) for x in lines) + "\n{}\n")

P = root / "proj"
(P / "myskill" / "references").mkdir(parents=True)
(P / "myskill" / "SKILL.md").write_text('---\nname: myskill\ndescription: "A skill in a project."\n---\n\n# My skill\n')
(P / "myskill" / "references" / "a.md").write_text("a" * 30)
(P / "myskill" / "references" / "d.md").write_text("d" * 20)
(P / "other").mkdir()
(P / "other" / "b.md").write_text("b" * 10)
(P / "myskill-old").mkdir()
(P / "myskill-old" / "c.md").write_text("c" * 10)
(root / "lab" / "fig-lab" / "references" / "z.md").write_text("z" * 5)
R = str(P) + "/"
roots_run = [
    {"type": "user", "timestamp": "2026-11-01T11:00:00Z", "message": {"content": "the prompt"}},
    ans("2026-11-01T11:01:00Z", "r1", 10, [("Skill", {"skill": "myskill"})]),
    ans("2026-11-01T11:02:00Z", "r2", 20, [("Read", {"file_path": R + "myskill/references/a.md"}),
                                            ("Read", {"file_path": R + "other/b.md"}),
                                            ("Read", {"file_path": R + "myskill-old/c.md"})]),
    ans("2026-11-01T11:03:00Z", "r3", 30, [("Bash", {"command": f"cd {R}myskill && cat references/d.md"})]),
    ans("2026-11-01T11:04:00Z", "r4", 40, [("Bash", {"command": "cat ~/.claude/skills/fig-lab/references/z.md"})]),
    ans("2026-11-01T11:05:00Z", "p1", 100),
    ans("2026-11-01T11:05:00Z", "p1", 40),      # a partial of the same answer, written after the fuller one
]
(root / "roots-run.jsonl").write_text("\n".join(json.dumps(x) for x in roots_run) + "\n")
print(S)
