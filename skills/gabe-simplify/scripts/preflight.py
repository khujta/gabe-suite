#!/usr/bin/env python3
"""Preflight for one gabe-simplify run: refuse or branch, before anything is changed.

Usage: preflight.py <folder> [--base <ref>] [--branch <name>] [--stay] [--check]

Checks, in order (exit 2 = refused, 3 = a tool is missing, 0 = ready):
  - <folder> is a directory inside a git work tree
  - nothing uncommitted inside <folder> (tracked changes or untracked files)
  - desloppify answers `--version` on PATH (skipped with GABE_SIMPLIFY_NO_DESLOPPIFY=1, for `--only simplify`)
  - the branch name is free, or with --stay: HEAD is already on a gabe-simplify/ branch (a second pass resumed
    in a fresh session works on the branch the first pass left)
Then, unless --check: adds `.desloppify/` and `.gabe-simplify/` to the repo's local exclude file (never
committed), creates `<repo>/.gabe-simplify/<run-id>/run.json`, and switches to the new branch from HEAD (with
--stay it stays where it is).
Prints one JSON object (the run record) on stdout. Standard library only.
"""
import argparse
import datetime as dt
import json
import os
import re
import subprocess
import sys
from pathlib import Path

EXCLUDES = (".desloppify/", ".gabe-simplify/")


def git(cwd, *args, check=True):
    r = subprocess.run(["git", *args], cwd=cwd, capture_output=True, text=True)
    if check and r.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)}: {r.stderr.strip()}")
    return r.stdout.strip()


def refuse(code, msg):
    print(json.dumps({"ready": False, "exit": code, "reason": msg}))
    sys.exit(code)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("folder")
    ap.add_argument("--base", help="the diff base for the report (default: HEAD at the start)")
    ap.add_argument("--branch", help="branch name (default: gabe-simplify/<YYYYMMDD>-<folder slug>)")
    ap.add_argument("--stay", action="store_true", help="stay on the current gabe-simplify/ branch (a resumed second pass)")
    ap.add_argument("--check", action="store_true", help="check only: no exclude, no run dir, no branch")
    a = ap.parse_args()

    folder = Path(a.folder).resolve()
    if not folder.is_dir():
        refuse(2, f"not a directory: {folder}")
    try:
        top = Path(git(folder, "rev-parse", "--show-toplevel"))
    except RuntimeError:
        refuse(2, f"not inside a git work tree: {folder}")
    rel = folder.relative_to(top).as_posix() if folder != top else "."

    dirty = git(top, "status", "--porcelain", "--untracked-files=all", "--", rel)
    dirty = [ln for ln in dirty.splitlines() if not any(x in ln for x in EXCLUDES)]
    if dirty:
        refuse(2, f"{len(dirty)} uncommitted path(s) inside {rel}/, first: {dirty[0][3:]}; commit or stash them first")

    version = None
    if os.environ.get("GABE_SIMPLIFY_NO_DESLOPPIFY") != "1":
        try:
            r = subprocess.run(["desloppify", "--version"], capture_output=True, text=True, timeout=60)
            version = (r.stdout or r.stderr).strip().splitlines()[0] if r.returncode == 0 else None
        except (OSError, subprocess.TimeoutExpired):
            version = None
        if not version:
            refuse(3, "desloppify is not on PATH; see references/install.md")

    head = git(top, "rev-parse", "HEAD")
    head_ref = git(top, "rev-parse", "--abbrev-ref", "HEAD")
    base = git(top, "rev-parse", a.base) if a.base else head
    slug = re.sub(r"[^a-z0-9]+", "-", rel.lower()).strip("-") or "root"
    stamp = dt.datetime.now().strftime("%Y%m%d")
    branch = a.branch or f"gabe-simplify/{stamp}-{slug}"
    if a.stay:
        if not head_ref.startswith("gabe-simplify/"):
            refuse(2, f"--stay works only on a gabe-simplify/ branch; HEAD is on {head_ref}")
        if not a.base:
            refuse(2, "--stay needs --base <ref>: the commit the first pass started from")
        branch = head_ref
    elif git(top, "rev-parse", "--verify", "--quiet", f"refs/heads/{branch}", check=False):
        refuse(2, f"branch {branch} already exists; pass --branch <other name>")

    run_id = f"{stamp}-{slug}-{dt.datetime.now().strftime('%H%M%S')}"
    n = 1
    while (top / ".gabe-simplify" / run_id).exists():   # two runs in one second
        n += 1
        run_id = f"{stamp}-{slug}-{dt.datetime.now().strftime('%H%M%S')}-{n}"
    rec = {
        "ready": True, "exit": 0, "repo": str(top), "folder": rel, "branch": branch,
        "started_on": head_ref, "head_at_start": head, "base": base,
        "desloppify": version, "run_dir": str(top / ".gabe-simplify" / run_id),
        "started": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "other_dirty_paths": len(git(top, "status", "--porcelain").splitlines()),
    }
    prev = None
    if a.stay:   # the latest earlier run on this branch: its baseline (taken before pass 1) carries over
        runs = sorted((top / ".gabe-simplify").glob("*/run.json"), key=lambda p: p.stat().st_mtime)
        for p in reversed(runs):
            if json.loads(p.read_text()).get("branch") == branch:
                prev = p.parent
                break
        rec["resumes"] = str(prev) if prev else None
    if a.check:
        rec["checked_only"] = True
        print(json.dumps(rec, indent=1))
        return

    exclude = Path(git(top, "rev-parse", "--git-path", "info/exclude"))
    if not exclude.is_absolute():
        exclude = top / exclude
    exclude.parent.mkdir(parents=True, exist_ok=True)
    have = exclude.read_text().splitlines() if exclude.exists() else []
    add = [x for x in EXCLUDES if x not in have]
    if add:
        with exclude.open("a") as f:
            f.write(("\n" if have and have[-1] else "") + "\n".join(add) + "\n")

    if not a.stay:
        git(top, "switch", "-c", branch)
    run_dir = Path(rec["run_dir"])
    run_dir.mkdir(parents=True, exist_ok=False)
    if prev:
        carried = [f for f in sorted(prev.iterdir()) if f.name.startswith(("checks-base", "tests-base"))]
        for f in carried:
            (run_dir / f.name).write_bytes(f.read_bytes())
        rec["carried_baseline"] = [f.name for f in carried]
    (run_dir / "run.json").write_text(json.dumps(rec, indent=1) + "\n")
    print(json.dumps(rec, indent=1))


if __name__ == "__main__":
    main()
