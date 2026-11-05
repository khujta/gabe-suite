# The proof and the report

Nothing in the report is claimed without the command that showed it (E1, E2). `<run>` is the run dir, `<skill>` this skill's directory.

## 1. The proof

1. **Checks at HEAD.** `bash <skill>/scripts/checks.sh <folder> <run>/checks-head.txt "<check>" …` with the intake's whole list. Compare with `<run>/checks-base.txt` line by line: a check green at the base and red now is a regression the run must repair before handing back, or name at the top of the report.
2. **Tests at HEAD.** `bash <skill>/scripts/run-tests.sh <folder> <runner> <run>/tests-head [same extra args as the base]`.
3. **Match.** `python3 <skill>/scripts/tests_match.py <run>/tests-base.xml <run>/tests-head.xml --out <run>/tests-match.json` (`.json` both sides for jest). Exit 0: every test that passed at the base passes now, moved files followed. Exit 1: it prints each missing, failing or skipped test; find the commit that did it (`git log -S`, `git bisect run` with the one test) and repair or revert before handing back.
   **The served spec**, when the folder serves an API: dump it at HEAD to `<run>/spec-head.json` the same way as the baseline and compare with `spec-base.json`. The report lists every difference as a behaviour change and says what a spec dump cannot show (status codes a handler raises, error bodies), so the `fix:` commits name those themselves.
4. **The diff.** `git log --oneline <base>..HEAD`, `git diff --shortstat <base>...HEAD -- <folder>`, and the same outside the folder (`-- . ':!<folder>'`): outside should hold only the second pass's doc commit.
5. **Conventions.** For each convention the run made one (one error helper for many hand-copied guards, one fetch wrapper, one pager), count the old shape at the base and at HEAD with `git grep -c` on a pattern that matches it. These counts are what the report shows, not adjectives.

## 2. The report: `<run>/REPORT.md`

```markdown
# gabe-simplify: <folder> on <branch>

<N of N> tests that passed before pass now · <k of k> checks pass · <c> commits · <f> files, +<a>/−<d> lines · <minutes> min

## Fixes a person would notice
| Commit | Where (file:line at base) | Before → after | Test that pins it |

## Conventions made one
| Convention | Old shape at base → HEAD | Files |

## Named and left for the owner
- <file:line> — <the gap>, <why it was left: changes who may act / a product value / outside the folder>; seen by <pass 1 | /simplify>; <predates the run | introduced by commit X>

## Checks
| Check | Base | HEAD |

## Scores (desloppify)
Strict <first scan> → <after the review> → <end>; objective <first> → <end>.
The jump comes from the review landing, not from the fixes; judge the run by the sections above.

## How to take it
- Read it: `git log --oneline <base>..<branch>` · `git diff <base>...<branch> -- <folder>`
- Take it through your own review and commit gates (gabe-review on the branch first).
- Drop the docs commit outside the folder if you do not want it: `git revert <hash>` on the branch.
- Drop it all: `git branch -D <branch>` (the run dir `.gabe-simplify/<run-id>/` stays until you delete it).
```

Rows with nothing to show say «none» rather than disappearing. The scores section is the last of the findings on purpose.

## 3. Hand back

Tell the owner, in this order: the verdict line, the branch, the report's path, the fixes a person would notice (one line each), the items named and left, and the one next step (review the branch). Never merge it, push it or open a pull request for it.
