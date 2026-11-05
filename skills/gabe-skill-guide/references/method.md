# method — how a guide is made (binding)

> Binding for `/gabe-skill-guide`. `SKILL.md` points here for the ladder, the prompts, the runs, the measuring and the
> verifying; `references/page.md` takes over at the page.

**Host bindings.** Two things this method names by role, never by path: the host's **run lock** (§3), which lets
one guide's run go at a time, and the host's **labels list** (§7), the domains and verbs its guides share. A host
that keeps them names their paths in its own notes (its agents' files, its CLAUDE.md); a host without them skips the
lock and writes the labels by hand.

## 1 · The ladder

One subject, three asks. The subject is chosen so all three are the same thing at three sizes, and so the reader can
picture it without the skill: a dial gauge, a weekly report, a search on one topic.

| Run | Visual skill | Text skill | What it shows |
|---|---|---|---|
| **Small** | the subject as a still: no motion, no interaction | one short answer on the subject, the skill's default output | the floor: what the skill gives for the least ask, and its least cost |
| **Typical** | the subject as people use the skill for it: interactive, both themes, the skill's checks | the skill's full run on the subject, as its README shows it | the everyday price and quality |
| **Stretch** | the subject taken to a second job the skill advertises but the examples do not show (motion audited, a model behind the controls, a print) | the skill pushed past its examples: a harder source, a longer span, a second language | where it gives way |

**The yardstick.** The skill's own example of the subject, when it ships one: the author's best case, and the fair mark
for the typical run. Else a past build of the subject whose transcripts still exist (`cost.py trace` finds its agents;
`guide.py compare` puts each in the bill, hashed). A build of another subject with the same skill may sit there too, labelled as such. Else none, and the page says so. Small and typical never see the yardstick; stretch may
start from it.

**The caps.** Each run gets a cap in minutes, agreed at owner gate 1: up to an hour for small and typical; the
stretch's from the longest run the skill documents (its README's deep mode, its stated time a source) plus a margin,
never the hour by default, since a stretch that hits a cap the skill was never meant to fit measures the cap. The cap
goes in the prompt's limits; a run past it is stopped and recorded `partial`, with the cap in its `gaps`.

## 2 · The brief and the prompts

`brief.md` describes the subject once: its parts with sizes, its card or frame, and how it behaves when asked to be
interactive. Every run reads the same brief; only the ask grows. A brief is written from the subject, never from the
yardstick's code, so a run cannot rebuild the yardstick from the brief alone.

Each `prompt.md`, in this order:

1. **The ask:** "Use the <skill> skill to …", the run's level in one sentence, and why: "This is a measured test of what
   the skill builds from a brief and what that costs, so work as you would for a real delivery: build, run the skill's
   own checks, fix what they find, then stop."
2. **The yardstick rule:** small and typical: "do not open, copy or read anything in <folder>"; stretch: "you may start
   from <folder> (copy it; never edit the skill's files)".
3. **What to deliver, in the run's folder only:** the result (both themes for a visual skill) and its build script; the
   behaviours asked; the skill's own checks, named, run on the final build, through the machine's job gate where it has
   one; a `RUN-NOTES.md` (parts or sections by group, which behaviours work, the last line of each check, what it did not
   do and why, the three problems that took the longest).
4. **The limits:** the run's cap in minutes; never publish, upload or share; install nothing from the network; write
   nothing outside the folder and leave the other runs' folders as they are; never `pkill -f` or `pgrep -f` (a pattern
   that matches its own command line waits on itself).

A prompt is the guide's own text and is shown on the page in full; hash it before the run (`guide.py cost` records it).

## 3 · The runs

- **One subagent per run, through the Agent tool**, `general-purpose`, the model fixed in the ledger, the prompt passed
  word for word, in the background. A headless `claude -p` with edits allowed may be refused by an auto-mode classifier;
  the Agent tool is the route that works, and a refusal is reported (E3).
- **One at a time, across guides too.** Start the next run when the last one's notification arrives. Two runs at once
  share the machine's slots and memory, and each one's tools' time grows with the other's work. Where the host keeps a
  run lock («Host bindings», above), take it before the Agent call (its `take <guide> <run>`; a refusal means another
  guide's run is on, so wait) and free it when the notification arrives. Rebuilds, captures and gates are not runs and take the job gate only.
- **Each run in its own folder.** A run reads, copies and tidies nothing in an earlier run's folder; the stretch may
  start from the yardstick, never from a sibling run, and a re-run gets a new folder, the old one kept for the ledger.
- **Bounded:** build, check, fix, stop. No reviewer between passes: a run measures the skill and one model, not a team.
  When the yardstick had reviews between its passes (a critic, a skeptic), the page says so: its final is a ceiling.
- **A headless run** (`claude -p`, for a skill that has to run at the top level) of a skill that waits on background
  subagents can end after ten minutes with exit 0 and its work unfinished. Set
  `CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0`, put the run's cap around it (`timeout`), and before measuring it check that
  the run's own last step ran: its notes file written, its final check's log on disk. A run without it is `partial`.
- **Find the transcript** under `~/.claude/projects/<project>/<session>/subagents/agent-<id>.jsonl`; its `.meta.json`
  carries the description the Agent call gave it. Then `guide.py cost <work> <run> <transcript>`; for a headless run,
  add `--usd <total_cost_usd>` from the JSON it printed, so the page shows what Claude Code reported.

## 4 · What the cost means

| Field | Read from | Means |
|---|---|---|
| Wall | the earliest and the latest timestamp | from the run's first line to its last |
| Model's time | gaps that end in an answer | the model reading, thinking and writing |
| Tools' time | gaps that end in a tool result | builds, browsers, a queue for a slot: the machine, not the skill |
| Turns | answers, deduplicated by message id | how many times the model answered |
| Output | `output_tokens` | what the model wrote, thinking and the text of every file included |
| Cache write | `cache_creation_input_tokens`, split by `cache_creation` into five minutes and an hour | the context stored for the next turns; the hour costs more |
| Cache read | `cache_read_input_tokens` | the context read again on every turn; it dominates the count |
| Web searches | `server_tool_use.web_search_requests` | searches billed apart from the tokens |
| Skill reads | Read, the Skill tool, a .md named in Bash, under `~/.claude/skills/` or the skill's own root | the skill's files the run actually loaded, with sizes; a skill installed in a project or a plugin counts too |
| USD | `usd_reported`, else the tokens at `rates` | what a run cost at API rates; the page shows it by mode |

The model's time is the skill's price in attention; the tools' time is the machine's, and moves with what else runs on it.
Compare runs on the model's time and the output tokens first.

**The rates.** `rates` in the ledger holds USD per million tokens by model (`input`, `write_5m`, `write_1h`, `read`,
`output`) and `web_search_per_k`, copied from the claude-api skill's pricing table, never from memory, with its `source`
and `date`; a rate the table derives (a cache write from its multiplier) says so in the source. Helper agents a run
spawns are not in its transcript and not in its USD: the evidence book says so in the run's `cost.note`. A run whose
`cost` has no `write_5m` and `write_1h` has no five-minute and one-hour split; measure it again (`guide.py cost` on the same transcript keeps its
note) or give `--usd`, else the page has no USD for its mode and scaffold says why.

## 5 · Verifying by hand

The run's notes are a lead, never evidence. For every run, in `verify/`, through the machine's job gate:

- **Rebuild** from the run's own script and confirm the bytes match what it delivered.
- **Re-run the skill's own checks** with their full output kept as a log (`--log`); never trim a summary line away.
- **Capture** at desktop and at 390 px, in both themes (a visual skill), and one still per run at rest for the page
  (`still` in the ledger, copied into `page/shots/`).
- **Drive** what the prompt asked for (keys, pointer, controls, reduced motion) and record what the readout says.
- **Look** at the captures beside the yardstick's, and write what differs: colour, shapes, missing parts, legibility.
  This is where a run whose checks are all green turns out partial.
- **Record** each check with `guide.py check` (state, one-line detail, log), then write the run's `gaps` (what it did not
  do, in a sentence each), `reached` (yes · partial · no) and `summary` (one line) by hand in the ledger.

## 6 · The asks

The page ends on what waits on the owner: one to four questions in `asks`, the recommended option first (`rec`). A
question earns its place only when its answer changes something, so every option says what it changes (`changes`: a
file, a step, a spend) and who acts (`who`); `scaffold` and `lint` refuse an option without both. `waits` names what
stays blocked until the owner answers ("the next skill guide waits"); leave it out when nothing does, and the voice never
says «nothing moves» then. Typical asks: does the guide's form hold for the next skill; install, keep or drop the skill
(an install goes through the host's own gate); a second run with a bigger budget for the stretch's gap.

Once every answer has done what its option said, the guide closes: the answers move to `closed` (`date`, and one line per
answer in `answers`, the question and the option picked), `asks` empties, and `scaffold` drops Waiting on you. The page
then ends on How it works inside and its head says «Closed <date>»; `lint` refuses a closed guide that still asks, or
one closed without its date and answers.

## 7 · The ledger (`guide.json`)

Two halves: the showcase the page is built from, and the measure a host's dashboard reads. `init`, `footprint`, `cost`,
`compare` and `check` write the measure; the author writes the showcase by hand (step 6) from what step 5 saw. The
opening's fields (`status`, `in_use`, `price`, `rates`, `glance`) are drawn by `tools/opening.py`; their shapes are in
`references/page.md` §1c.

**An older ledger** is found by its shape, never by a version. A run whose `cost` has no `write_5m`/`write_1h` takes
`guide.py cost` again on its transcript, or `--usd` (§4). A ledger without `status`, `in_use`, `price`, `rates` or
`glance` takes them before its next scaffold (scaffold names each one missing), and its `00-glance` and `02-use`
scripts are written again, since they voice those fields.

```json
{
 "skill": "anatomy", "skill_dir": "…/skills/anatomy", "kind": "visual", "title": "Anatomy", "date": "2026-11-02",
 "model": "claude-sonnet-5-5", "subject": "a dial indicator on a surface plate", "brief": "brief.md",

 "labels": {"domain": {"name": "Visuals and media", "icon": "image", "plain": "what the domain covers, one line"},
            "verb": {"name": "Explain", "icon": "eye", "plain": "what the verb means, one line"}, "same": ["gabe-imagine"]},
 "font": "cm",
 "promise": "the skill's promise, one line (the header)",
 "why": {"need": "what brought it in", "keep": "Keep", "line": "the verdict in a sentence"},
 "status": {"stage": "installed", "installed": "2026-10-29"},
 "in_use": {"where": "one page", "line": "The **kitchen page** draws its figures with it."},
 "price": {"paid": false, "how": "free, MIT", "run_note": "nothing bought",
           "modes": [{"name": "A still", "sub": "no motion", "per": "a figure", "runs": ["small"]},
                     {"name": "Interactive", "sub": "both themes, checked", "per": "a figure", "runs": ["typical", "stretch"]}],
           "scale": {"compare": "The author's own", "name": "The author's build", "sub": "for scale"}},
 "rates": {"source": "claude-api skill 2.1.318, Current Models (cached: 2026-10-06)", "date": "2026-10-06",
           "models": {"claude-sonnet-5-5": {"input": 2.0, "write_5m": 2.5, "write_1h": 4.0, "read": 0.2, "output": 10.0}},
           "web_search_per_k": 10.0},
 "glance": {"does": {"flow": [{"icon": "pencil", "title": "Brief", "sub": "parts with sizes"},
                              {"icon": "image", "title": "Draw", "sub": "solid parts, shaded"},
                              {"icon": "file-text", "title": "Print", "sub": "an A4 sheet", "tried": false}],
                     "tried": "Tried here", "untried": "Not tried here"},
            "costs": {"install": [{"icon": "layers", "text": "a listing line, no hooks"}]},
            "when": {"lead": "A figure that **explains** a part.", "not_for": "a chart of data"},
            "needs": [{"icon": "terminal", "text": "Node, to check"}], "watch": [{"icon": "eye", "text": "colour, by eye"}]},
 "capabilities": [{"id": "drive", "name": "Interactive", "icon": "gauge", "from": "here", "run": "typical",
                   "still": "shots/run-typical.webp", "live": true, "line": "what it does, one or two sentences"},
                  {"id": "light", "name": "Light and water", "icon": "waves", "from": "author",
                   "still": "shots/ex-ripple-tank.webp", "live": true, "page": "…/ripple-tank.html",
                   "where": "ripple-tank, in the skill's examples", "line": "…"},
                  {"id": "print", "name": "Print", "icon": "file-text", "from": "author",
                   "stills": ["shots/print-a.webp", "shots/print-b.webp"], "where": "…", "line": "…"}],
 "range": [{"name": "Arcade cabinet", "still": "shots/ex-arcade-cabinet.webp", "does": "what it shows, a phrase"}],
 "uses": [{"use": "Explain how a program works", "cap": "software", "run": "typical", "back": "what came back, a phrase",
           "ask": "Use the anatomy skill to draw <the program> as a real place, …"}],
 "uses_note": "one line under the uses: what works that the guide did not try",
 "strong": [{"text": "It looks finished on the first build", "by": "all three builds"}],
 "watch": [{"text": "It may compute what you asked it to measure", "tip": "the measure by name: «…».",
            "by": "the «A second job» build"}],
 "asks": [{"q": "…", "rec": 0, "waits": "what stays blocked until the answer (optional)",
           "options": [{"label": "…", "changes": "what this answer changes", "who": "who acts on it"}]}],
 "closed": {"date": "YYYY-MM-DD, written only once every answer is done (asks is then [])", "answers": ["question → the option picked"]},
 "record": "one line: where the builds' costs and logs live (the host's dashboard)",
 "verdict": "one line, for the host's card",

 "yardstick": {"label": "The author's own", "page": "…/dial-indicator.html", "still": "shots/yard.png", "note": "…"},
 "compare": [{"label": "…", "wall_min": 0, "model_min": 0, "tool_min": 0, "output": 0, "transcript": "…", "transcript_sha": "…"}],
 "footprint": {"listing_tokens": 0, "skill_md": 0, "references": {}, "…": "written by guide.py footprint"},
 "runs": [{"id": "small", "level": "Small", "title": "A still", "ask": "one line", "dir": "runs/1-small",
           "prompt": "runs/1-small/prompt.md", "page": "runs/1-small/dial.html", "still": "shots/small.png",
           "still_light": "shots/small-light.png", "cost": {"written by guide.py cost": true},
           "checks": [{"name": "…", "state": "pass"}], "gaps": ["…"], "reached": "yes", "summary": "…"}],
 "extra_numbers": {"20": "one needle turn is 20 units of travel (brief.md)"}
}
```

- **`labels`**: two, never three: one domain (what the skill works on) and one verb (what it does), the primary of each,
  copied from the host's labels list when it keeps one («Host bindings»); `same` names the skills with
  both labels the same. `icon` is a kit icon id. `font` is optional: the page's default family, a roster id (`cm` when left out).
- **`capabilities`**: one tab each, in the order the voice names them. `from` is `here` (a run of this guide; `run` names
  it and its still is the run's unless the capability sets one), `use` (a page that relies on the skill) or `author`
  (shipped with the skill, not tried here; `where` names it). `live: true` puts a *Try it live* button on the still,
  loading the run's `page` or the capability's own; `stills` shows several side by side. `icon` is a kit icon name.
- **`uses`**: `<…>` marks a slot the reader types over (Copy takes their words); `cap` links the row's *See it* to a
  capability; `run` names the run that tried the ask (its title, reach, minutes and USD print under it) and `back` what
  came back. A use with no run carries its capability's source tag instead.
- **`status`**, **`price`**, **`rates`**, **`glance`**: the opening (`references/page.md` §1c). `status.stage` is `lab`
  until the host installs the skill; `price.modes` groups the runs a reader would ask for alike, and every run in a mode
  needs a USD (reported, or at `rates`).
- **`watch`**: `tip` completes «Ask for …» and names the words that avoid the limit.
- Every `still` and `stills` path is relative to `page/` (the builder embeds them from there; WebP keeps the page light);
  every other path is relative to the work dir or absolute. The page reads the measure's half only for what a run
  costs (USD and minutes by mode, the tokens an install adds); its checks, transcripts and logs are the evidence book's
  and the host's dashboard's.
