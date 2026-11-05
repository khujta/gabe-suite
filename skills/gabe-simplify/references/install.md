# What gabe-simplify needs installed

## desloppify, pinned

| | |
|---|---|
| Source | https://github.com/peteromallet/desloppify |
| Commit | `3a7735d531a96b6a226bfbdc9fd662b14195f857` (package version 1.0) |
| Fingerprint | `46c12bb9065e2b594a08246be08f610356d1638c625da9c67388a72a804e710d`: sha256 over the sorted lines «relative path, NUL, file sha256» of the source tree at that commit |
| License | OSNL-0.2: free for individual and internal use. The suite does not carry desloppify's code or its skill text; gabe-simplify calls the installed command. |
| Python | the system's `python3` (3.12) |
| Alongside it | `ruff==0.15.9`, `PyYAML==6.0.3`, `defusedxml==0.7.1`: desloppify runs ruff as `python -m ruff` inside its own environment, and reads YAML plans and XML |
| Left out | the tree-sitter and bandit extras, Pillow (the scorecard image), jscpd (`scripts/bin/jscpd` refuses it) |

Install from a clean export of the pinned commit, after checking its fingerprint:

```bash
src=$(mktemp -d)
git -C <a clone of desloppify> archive 3a7735d531a96b6a226bfbdc9fd662b14195f857 | tar -x -C "$src"
# fingerprint of $src must equal the one above; stop if it does not
uv tool install --python /usr/bin/python3 \
  --with ruff==0.15.9 --with PyYAML==6.0.3 --with defusedxml==0.7.1 "$src"
desloppify --version    # desloppify 1.0 · Python 3.12.x at ~/.local/share/uv/tools/desloppify/bin/python
```

Undo: `uv tool uninstall desloppify`.

Never run `desloppify setup` or `desloppify update-skill`: they write desloppify's own skill into the user's Claude Code setup, from text fetched at that moment and unpinned. gabe-simplify replaces that skill.

## Moving the pin

A new desloppify commit is tried before the pin moves: its own static review, then a cleanup run on a lab copy of a real project with the proof of `verify-and-report.md`. Only then do the commit, the fingerprint and the versions above change, in one commit of this file.

## /simplify

Bundled with Claude Code; nothing to install. `claude --version` names the build that carries it.
