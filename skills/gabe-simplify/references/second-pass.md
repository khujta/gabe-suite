# Pass 2: /simplify on the run's diff

`/simplify` ships with Claude Code (nothing to install). It reviews changed code with parallel agents for reuse, simplification, efficiency and altitude, applies the fixes it settles on, and stops. It does not hunt bugs and it does not commit. Here it reads the whole diff the branch holds, so it sees every file pass 1 touched together, which pass 1's batch-by-batch loop never did.

## 1. Invoke it

From the repository root, on the cleanup branch, with the shell's offline variables set (`desloppify-pass.md` §0):

- Skill tool, `skill: "simplify"`, args: `Review the diff <base>...HEAD limited to <folder>/ (this branch's cleanup commits). Keep every behaviour; name anything that would change who may act or what a caller sees, and leave it.`
- `<base>` is `run.json`'s `base`: the commit the branch started from, or the `--base` given with `--only simplify`.

Let it finish. Its last message lists what it changed and what it named and left.

## 2. Check and commit

1. `git status --porcelain`. Split its edits in two: inside `<folder>`, and outside it.
2. Inside: `bash <skill>/scripts/checks.sh <folder> <run>/checks-pass2.txt "<check>" …`. Green: stage those files by name, commit `gabe-simplify: /simplify second pass on <base>..<head before it>`. Red: repair the break honestly or revert the edit that caused it (`git checkout -- <path>`), note which, and check again.
3. Outside: these are usually docs, comments and runbooks that name a path or a name pass 1 moved. Read each. If it only follows a move, commit those files apart: `gabe-simplify: /simplify, outside <folder> (docs naming moved paths)`, so the owner can drop that one commit. Anything else outside the folder is reverted and noted.
4. Nothing changed: no commit, and the report says /simplify found nothing to change.

## 3. What it named and left

Copy each item it named and left into `<run>/simplify-notes.md`, with its file and line. Then check each one in the code before it reaches the report: open the file at the base and at HEAD, say whether the gap predates the run, and whether pass 1 closed the same gap elsewhere (a check added to two queries and missing from a third is the typical shape). Items that hold go to the report's «named and left for the owner»; items that do not are dropped with one line saying why.
