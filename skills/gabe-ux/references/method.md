# Method: how a gabe-ux review reaches its numbers

The binding spec for the pipeline. The prompts themselves live in `../workflows/understand.js` and
`../workflows/evaluate.js`. This file says why they are shaped as they are, and which rules the pages rely on.

## The question

Most UX complaints about a working app come down to two claims:
- the flows cost too many interactions;
- they assume the person will notice something the app never says.

Both can be measured on a step graph:
- **interaction cost:** count the presses, fields, decisions and waits on the main path;
- **assumed noticing:** classify each control's visibility and list every silent state change.

The review measures both, then asks recognised sources whether each measurement is a problem.

## Stage 1 · understand (`workflows/understand.js`)

Two pipelines run side by side.

**Map → verify, one pair per brief group.** A group is usually two flows, which keeps an agent's context on one area of the code.
- The **mapper** reads the captures first (what a person sees), then traces each step in the routes and components (what is really there).
- The **skeptic** gets the mapped graphs and re-derives every main-path edge from the code. It does not trust the mapper's line numbers.
- It returns a full replacement plus a `corrections[]` row for each change. Those land in `data/corrections.json`, and the overview reports how many there were.

**Research → check, one pair per research set.** The sets are the rubric plus one per `bench` entry in the brief.
- The **rubric** agent builds the yardstick from:
  - NN/g's ten heuristics and its 0–4 severity scale;
  - interaction cost and Keystroke-Level Model operator times;
  - discoverability and signifiers, feedback and error recovery;
  - WCAG 2.2 AA;
  - Material 3 and Apple HIG;
  - the brief's `rubric_domain`.
- A **bench** agent collects each app's steps for a task from official help pages.
- The **checker** re-fetches every cited URL and marks each entry `yes` / `partly` / `no`. It drops what no source supports.

### Modelling rules, in short

The canonical text is `RULES` in `understand.js`.

- **Nodes** are what the person sees: screen, sheet, a state that changes what can be done, decision, system wait, and the ends `end-ok`, `end-fail` and `end-quit`. Never invent a screen; never merge two.
- **Edges** are actions. Each has a `path`:
  - `main`: the shortest normal route for a first-time person on the brief's platform;
  - `alt`: a common variant;
  - `error`: a failure the person can realistically hit;
  - `back`: the way out or undo.

  Main edges must form one connected route from start to an `end-ok`.
- **Taps:**
  - one per deliberate press;
  - `choose` = 2 (open and pick);
  - a non-autofocused field = 1;
  - a file dialog = 2.
- **Visibility** is the core of the audit:
  - `labeled`: a word, visible on arrival;
  - `icon-only`: only an icon;
  - `buried`: needs a scroll, menu, tab or another screen;
  - `hidden`: no affordance at all;
  - `auto`: the app does it.
- **noticing[]** lists every silent change, vanishing toast, colour-only signal, unexplained disabled button and below-the-fold action. Each item carries a risk level.

## Stage 2 · count (`tools/build_ux.py`)

`flowmap.walk()` follows main edges in file order from the start node. It uses each edge once and stops at the first `end-ok`. If the walk ends anywhere else, the flow is **NOT REACHED**: the build says so, `--eval-args` warns, and the step graph needs fixing before evaluation.

The KLM conversion is the page's "Counting the cost" section. Operator seconds are read from the rubric; textbook values are the fallback.

| Per | Adds |
|---|---|
| action (not `auto` / `wait`) | M = 1.35 s |
| tap | P + 2B = 1.1 + 0.2 s |
| text field | H + M + 10 × K (ten characters is an assumption, said on the page) |
| wait | its seconds (R) |
| `icon-only` / `buried` / `hidden` step | one more M to find it (a practitioner convention, labelled as such) |

KLM predicts an expert making no errors on a desktop. Read the seconds as floors, and compare flows with each other.

## Stage 3 · evaluate (`workflows/evaluate.js`)

Its args are `eval-args.json`: the brief, the work dir, the capture roots and each flow's counted cost. They come from `build_ux.py --eval-args`, so the evaluator starts from the same numbers the pages show.

Per group:
1. **Evaluator.** Writes findings, a benchmark table, a lean flow and a verdict for each flow.
   - **Findings** cover the main path's cost against the best benchmark, every unlabeled main-path step, every high-risk noticing item, error-path recovery and the WCAG items that apply.
   - **Severity** follows NN/g: frequency × impact × persistence. 4 only when people cannot finish the task.
   - **Images** must show the problem, or be `none`.
2. **Two skeptics, in parallel.**
   - The **evidence** lens opens the code and the image and refutes false claims. It rules on the fix, and checks each lean flow is buildable and still reaches its end.
   - The **standards** lens checks each cited criterion really says this, refutes the weaker of two duplicates, gives its own severity, checks the benchmark is fair, and may add ≤ 2 missed findings per flow.
3. **Repair.** Runs only when a skeptic raised a lean or benchmark issue. It replaces the lean flow and the benchmark for the flows it names.

**The merge rule.** It appears twice, in `merge()` in `evaluate.js` and `merge()` in `extract.py`, and the battery pins it.
- A finding either lens refutes is dropped.
- The standards severity replaces the evaluator's, and the change is noted on the card.
- Up to two missed findings per flow are added, marked as added.
- A repair replaces lean and benchmark.

Then a single **synthesis** agent writes the headline answer, patterns across flows, ranked priorities, strengths and method notes.

## Honesty rules the pages keep

- Benchmark tap counts come only from verified rows. A row whose steps do not make taps countable shows "—", never an estimate.
- Help pages lag their apps; the overview says so.
- A capture is never a judge. Where code and capture disagree, the finding follows the code.
- What was not covered (another platform, a mobile app, logged-out states) goes in the config's `scope_note` and shows on the overview.
- Dropped findings stay on record in `data/dropped.json`, with the lens that dropped each and its reason.

## Re-running

- A workflow's journal path is in its result. If a run was interrupted, resume with `Workflow({scriptPath, resumeFromRunId})`: unchanged agent calls return cached results.
- Re-running `extract.py` overwrites `data/`. Hand-edits to `data/flows/*.json` are lost on a re-lift. Fix the graph, then re-run `build_ux.py`, not the workflow.
- To re-evaluate one group, trim the brief's `groups` to that group, regenerate `eval-args.json` and run `evaluate.js`. Then `extract.py --eval` rewrites only those flows' files; `dropped.json` and `synthesis.json` are replaced.

## Scale and cost

| Run | Agents |
|---|---|
| understand | 2 × groups + 2 × (1 + bench sets) |
| evaluate | 3 × groups + repairs (≤ groups) + 1 |

Fourteen flows in seven groups, with three research sets, took 20 + 29 agents. Say the count before each run.
