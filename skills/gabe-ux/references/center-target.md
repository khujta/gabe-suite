# The command-center target: not wired yet

gabe-ux is a proof of concept. Today it emits a **standalone hub**, and its pages are gabe-artifact pages. The goal is one command-center page per flow, sitting in the center's navigation beside the code map, the entities and the prisms. This file records what that target needs, so the work can resume without re-deriving it.

## Why the hub stands in

The center's navigation has no place for a review's sections yet:
- the center nav lists pages, not a page's own sections;
- there is no "UX review" group with a page per flow;
- nothing carries a flow's status (how many findings, how severe) into the nav.

So `index.html` frames the pages the way the center's sidebar will:
- groups from `ux.config.json`;
- a nav item per page;
- the open flow's eight sections as a sub-list;
- deep links `#<flow>/<section>`.

What the hub proves, the center can copy.

## The sections a flow page needs in the center nav

| Section id | Title | Present when |
|---|---|---|
| `flow` | The flow as it stands | always |
| `states` | Every state, as a graph | always (it becomes the compare tool when the evaluation carries proposals) |
| `decide` | Decisions to settle | the evaluation carries `decisions[]` |
| `notice` | What the person has to notice | always |
| `findings` | Against the yardstick | an evaluation exists |
| `bench` | How other apps do it | an evaluation exists |
| `lean` | A leaner flow | an evaluation exists |
| `prior` | Earlier audits | always |

The overview's sections are `numbers`, `decide`, `priorities`, `patterns`, `severity`, `strengths`, `prior` and `method`. The yardstick's are `criteria`, `cost`, `severity` and `bench`.

## What integration needs

The precedent is gabe-imagine's disk target (`../../gabe-imagine/references/disk-target.md`). Prisms render into `docs/site/center/prism-<slug>.html` against the center shell, and a seam file (`nav.json`) tells the center build what to list. A gabe-ux center target would follow the same shape:

1. **A center leg in the builder.** `build_ux.py --target center --shell <shell-dir> --nav <nav.json>` renders each page into the center shell instead of the artifact chrome. It would write `docs/site/center/ux-<fid>.html`, `ux-overview.html` and `ux-yardstick.html`. The content functions already return section HTML, so only the frame changes.
2. **A nav seam.** A `ux` group in `nav.json`:
   - one item per page, carrying its section ids as children;
   - a status per flow item (findings by severity, end reached or not), so the nav shows where it hurts.
3. **Section sub-nav in the center shell.** The shell must render a page's children and scroll-spy them. This is the piece the center lacks today.
4. **A refresh leg.** The center's refresh script rebuilds the UX pages from `data/` without re-running any agent. The workflows stay operator-initiated.
5. **Gates.** The chrome and motion gates move to the center's own gate chain. `check_hub.mjs` retires once the center's nav covers what it checks.

## Integration status

| Piece | State |
|---|---|
| Pages, diagrams, compare tool | built (gabe-artifact chrome) |
| Hub as the nav stand-in | built, gated by `check_hub.mjs` |
| Section ids stable for deep links | built |
| `--target center` render | not built |
| `ux` group in `nav.json` | not built |
| Section sub-nav in the center shell | not built: the blocker |
| Refresh leg | not built |

When the center gains section sub-nav, start with step 1 and keep the hub working beside it until the center page passes the same checks.
