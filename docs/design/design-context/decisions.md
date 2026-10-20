# Decision log — panels and graph (template: design-context-agent-guide.md §10)

Entries D-001…D-006 are BACKFILLED from 2026-09-17: they were ruled by seeing, with no test run. They stand until a test
says otherwise; "Tests run: none" is the honest record, not a gap to hide.

## D-001 — The endpoint's stages are the standard spine
Date: 2026-09-17 · Fader moved: space (the axis every topic shares) · Variants compared: the six part panels alone vs the same on EDGE · GATE · INPUT · HANDLER · EFFECTS · ANSWER (+ the 500 bay, the client screen)
Tests run: none (ruled by seeing the robot and the WHEN picture) · Result: adopted
Decision + reason: every endpoint in every app gets the same eight-row spine; doors compare, a gap is a silhouette. Record: `workflow-panel/endpoint-stages.md`.
Revisit if: a second door (GET /recipes, 22 paths) does not read on the spine, or a timed question is slower than on the old panels.

## D-002 — The Blocks card is the table's face in every layout
Date: 2026-09-17 · Fader moved: none (a constant, P6) · Variants compared: stage grid (WHEN) vs the Blocks card grouped by stage
Tests run: none · Result: adopted — the stage only groups the block (rows or columns)
Decision + reason: the block was tuned over a week and reads well; positional constancy across layouts.
Revisit if: the glyph-face count fails P3 (the face shows ~7 attributes today) or the 5-second test recalls fewer than 4.
Backfill 2026-09-23 (the one line of `console-rules.md`, 2026-09-18, not already below; that file is now `records/console-rules.md`): function cards are "usable now, to be revisited — possibly another layout, possibly an attribute every function block must surface."

## D-003 — The rail is grouped by the region a control changes, and every control is tagged
Date: 2026-09-17 · Fader moved: none on the console (lab chrome) · Tests run: probe only · Result: adopted
Revisit if: a control's region tag is wrong in use.

## D-004 — An animation opens on its finished frame; Replay runs it
Date: 2026-09-17 · Fader moved: state (transitions) · Tests run: motion gate · Result: adopted — agrees with P10 (never require watching an animation to read a static value)
Revisit if: never expected.

## D-005 — Page content is centred on the operator's wide screen
Date: 2026-09-17 · Fader moved: space · Tests run: none · Result: adopted for local pages and artifacts; the artifact kit's H1 still says left
Revisit if: the kit flip is landed.

## D-006 — The command card navigates topic and label (seven groups, ≤ 3 levels, the cancel corner everywhere)
Date: 2026-09-17 · Fader moved: several at once (grouping · depth · what a cell opens) — the pattern this log exists to stop
Tests run: probe only · Result: adopted as the default, not tested against the part buttons for speed
Revisit if: timed questions show the part buttons are faster for "open topic X".

## D-007 — Data's default is the Blocks card grouped by stage (rows), with columns as the compared option
Date: 2026-09-17, committed 2026-09-18 · Fader moved: space (grouping by stage) — plus two more in the same build (placement · empty stages), which the method now forbids in one variant
Variants compared: stage grid (WHEN) · stage blocks in rows · stage blocks in columns — seen one at a time in the lab, not side by side
Tests run: probe only (1,013 structure asserts: the block is proven identical to the Blocks block table for table); none of the five design tests
Result: adopted as the Data default by the operator's words ("we keep the blocks … group them in rows or in columns")
Decision + reason: positional constancy (P6) — the table's face never changes; the stage is only a group. The stage header states the expectation (P12: one tooltip per concept), not a diagnosis.
Revisit if: GET /recipes (22 paths) does not fit the bands; the squint test cannot tell the six bands apart; rows vs columns has never been timed on Q1/Q2 — run that before calling either the winner.

---

# Gabe's corrections to D-001 … D-007 (2026-09-18) — his words, condensed; the full rules lived in `console-rules.md` (now `records/console-rules.md` — its three lines not carried here are backfilled under D-002 and D-008) and live in `prisms.md`

- **D-001 stands, scoped.** The spine is the structure for API endpoints in general — the result of working a lot on the endpoint itself. Whether it translates to the other element kinds is open: start with it, then look at the principal kinds. Priorities (tier 1 in the graph): backend endpoints · functions · schemas · models; frontend views · components · stores · hooks.
- **D-002 is downgraded from a law to a default.** "The block card is the table's face in every layout" was an assumption made while settling things; probably not the case. The blocks for tables/models and for schemas are right ("we nailed them"); function cards are to be revisited; tests have no card at all, only labels — wanted; other block kinds may come.
- **D-003 was read as the MIDDLE section, and that reading is the ruling that matters** (the lab's controls rail stays grouped by region — lab chrome). See D-008.
- **D-004 is scoped to ARTIFACTS** (start finished + a repeat button; the gabe-artifact skill may change for it). Panels follow the guide's animation directions (P10). The 3D graph's animations are a separate topic, at the end.
- **D-005 is scoped to ARTIFACTS.** Exploration pages use the endpoint lab's layout — configuration on the left, the page on the right.
- **D-006 stands with a constraint:** the command card holds topics and points of view, **nothing with actual codes**. See D-008 and D-009.
- **D-007 stands** as the default for API endpoints: on entering an endpoint, what we rationalise first are its stages / facets / general attributes, and grouping by position gives that structure quickly.

## D-008 — What each console region may hold
Date: 2026-09-18 · Fader moved: none — a rule of the space family
Decision: COMMAND = concepts and points of view only (topics · prisms · kinds of ending), never a code or a value · MIDDLE = the ground of operations, everything available under the point of view, specifics and the filter by code live here, drill-down in several ways (data · functions · cases · paths — behaviour, not only reach) · PORTRAIT = the detail of the one thing clicked.
Reason: the command helps you know what is available to explore and move through it swiftly; specifics would crowd it.
Known conflict: the built PATHS ▸ level lists fourteen endings by status code — to be reworked into kinds in the loop.
Revisit if: a kind-only command makes "open the 409" slower than today (timed on Q2/Q6).
Backfill 2026-09-23 (the two lines of `console-rules.md`, 2026-09-18, this entry did not carry; that file is now `records/console-rules.md`): the PORTRAIT never holds navigation. And, marked there "a possibility, not a decision": the command panel gets a section of the possible paths as KINDS of response, and the middle shows everything with the filter by code.

## D-009 — Hovers have three depths
Date: 2026-09-18 · Decision: headers · the command panel · little buttons · settings → very short, one brief explanation (+ ONE example of application if complex, nothing more) · elements with more to show (tables · models · function blocks) → a detail hover with more context, less than the portrait · click → the portrait.
Known conflict: command cells, headers and rail controls open multi-row cards today — to be shortened.
Revisit if: a short hover leaves a control unusable without the docs.

## D-010 — Loop 1 runs on the endpoint card as a whole; importance is proposed by the agent and corrected by Gabe
Date: 2026-09-18 · Inventory: `inventory-endpoint.md` (ratings 3 · 2 · 1 with a reason each, cardinalities measured over 80 doors).
Revisit if: Gabe's corrections move more than a third of the ratings — then the rating rule itself is wrong, not the rows.

## D-011 — "Prism" means a point of view
Date: 2026-09-18 · Decision: in the design context, a prism is a standpoint from which an element is read (data effects · in-flight state · decision points · structures · functions by how crucial they are · coverage · context · reach outward — candidates in `prisms.md`). The depth rule: detail where something can change the path, the data, the context or the flow; the rest is mentioned, never drilled.
Note: the suite's authored "prism pages" (gabe-imagine) share the word and are a different thing.

## D-012 — The kinds of ending are fixed slots, drawn even when empty
Date: 2026-09-18 · Fader moved: Space (fixed slot vs flowing) · State (resting)
Decision: success · refusal · framework · validation · uncaught are FIVE constant slots on an endpoint, always drawn in the same order; a kind with no ending is drawn hollow (the zero state), never removed; an empty kind that should not be empty raises an alert (a write endpoint with no refusal · a body with no validation). The same idea is expected on other element kinds, with their own constants.
Reason (Gabe, on the rating sheet): "These families might be constants here in the API endpoint and later in other elements, so we will still show them even if they are empty. They might surface some kind of flag or warning." It is P6 (positional constancy) and the element-forms idea that an empty slot is a finding.
Tests run: none. Revisit if: a kind is empty on every endpoint of an app, so its slot is only noise there.

## D-013 — The endpoint inventory's ratings are ruled; request-scoped state sits at 1 by Gabe's own rule
Date: 2026-09-18 · Input: the RATINGS text pasted from `rate-endpoint.html` (inventory 05cdd08f): 3 changed · 39 confirmed · 1 untouched.
Decision: the ratings in `inventory-endpoint.md` are the record — file:line 1 · signature 2 (the async mark) · deciding branches 3 with an alert · own guards 3 left as proposed. Request-scoped state moves 2 → 1: he confirmed 2 but wrote "maybe a 1 since it's just information… if there is some important information that we can have by having this as a 2 (so we can filter something that is important), we might keep it as a 2", and today nothing can be filtered by it — the three instances the feed knows (auth context · idempotency key · database session) already ride on rows rated 2 or 3, and no generation arm reads request-scoped state in general.
Also: four rows were ADDED after his pass, marked (proposed) — events published · tasks dispatched · outside services called · delivery (a stream) — because his note on `signature` described "other code subscribed to the action", which exists in the feed and was missing from the inventory. They wait for his rating.
Revisit if: a generation arm reads request.state / context variables in general and finds state that no other row carries — then request-scoped state is worth a 2 again.
**FIRED 2026-09-22, and the answer is NO on this app** — the general arm is built (Slice 12, `320a7b4`). On gustify it finds ONE request-scoped name, `idempotency_key`, which the repeat row already carries; there is no context variable at all. So request-scoped state stays a **1** here by his own rule, and the general reading it waited for is the row below it (in-flight values, 706 rows over the 80 endpoints) — which is worth its 2 for what NO other row carried: the 468 process-scoped things every request shares (a setting read once at start, a counter built once) and the lifetime of each. On the other study apps the answer would differ — gastify has 96 context variables and tier3 1,977 — so the rule is re-read per app, never settled once.

## D-014 — How M1 is measured: three agent raters, a judge on hard splits, and a cut at the widest gap
Date: 2026-09-18 · Fader moved: none — this is the method's own instrument, logged so its weak points stay visible
Decision: M1 (attribute × question) is filled by THREE AGENT raters, each from a different seat (operator at the console · data engineer · minimalist), merged by the median; a 0 against a 2 is a hard split and only there a fourth agent rules as judge. The questions are grouped by average-linkage on idf-weighted cosine similarity, and the CUT falls at the widest drop between two consecutive joins — no hand-picked threshold. An attribute's home is the block where its total use is highest; an attribute needed in three or more blocks sits in the shared band on top. M2 (attribute × zoom) is a stated rule in `gen-matrices.js`, never a judgement.
Reason: the first cut used a similarity threshold of 0.42, which landed INSIDE a band of three near-equal joins (0.44 · 0.43 · 0.41) and merged tests into the endings and security into the route; the page then told Gabe "tests form no view of their own". A review caught it. The joins run 0.79 … 0.565, then drop to 0.44: the widest gap, and the cut it gives keeps all six lab parts as blocks. The three joins just past it are shown to him as merge candidates, which is what his Merge verdict is for.
Tests run: probe-matrices 76 asserts (the cut is asserted to be the ladder's widest drop; a claim on a card must be checkable on that card); a four-lens review + verifier, 47 findings, 31 confirmed and fixed. Not run: any test with Gabe — the blocks are a proposal until he rules.
Known weak points, said on the page: the raters are agents, not people · three blocks hold a single question · 202 of 301 marked cells had the raters one step apart.
Revisit if: Gabe corrects the question list (the blocks are made of his questions, so they move with it) · his verdicts merge or drop more than a third of the blocks (then the questions, not the clustering, are the thing to fix) · a second rating run on the same input moves a block.
**Correction, 2026-09-22 (a count only; the ruled text above stands):** FOUR blocks hold a single question, not three — Proof (Q4) · Client (Q8) · Standard or specialist (Q12) · In-flight state (Q16), as `prisms-endpoint.json` `blocks` and `prisms.md` record.

## D-015 — The API endpoint has eleven prisms; all kept, none merged
Date: 2026-09-19 · Input: the RULING text pasted from `matrices-endpoint.html` (m1 95121cec) — eleven `keep`, no note.
Decision: Endings · Data effects · Overview and risk · Gates and decisions · Standard or specialist · Functions · Stages and order · In-flight state · Structures · Proof · Client are the points of view of the API endpoint (table in `prisms.md`). The three merge candidates past the cut stay apart.
Consequence: the command panel's topic level grows from the lab's six parts to eleven concepts — over the "about seven" a menu holds comfortably, and D-006/D-008 cap nesting at three levels. How the eleven are grouped or paged in the command panel is a display question for the variants step, decided by seeing; it is NOT decided here.
Also asked the same day, answered in `gaps-endpoint` (the evaluation page): whether response shape per ending and context-giving functions should leave their rating of 2 (recommendation: keep both at 2 — raising the first moves nothing, raising the second spends a face slot on a value that is the same on 78 of 80 endpoints, lowering either hides it from the 4–5 questions that need it).
Tests run: none with Gabe beyond the ruling itself. Revisit if: the variants step shows eleven entries cannot be navigated in the command panel within three levels · the question list changes (the blocks are made of it).

## D-016 — What M1 left over: ten pieces of work are "do", one is "later"; two attributes dropped, three demoted, four kept
Date: 2026-09-19 · Input: the RULING text pasted from `gaps-endpoint.html` (eval c2f7f9c5), every line his.
Decision: DO 1 The route, in order · 2 What an empty slot means · 3 What each ending carries · 4 Whose write it is · 5 Proof you can open · 6 Inside the calls · 7 How common each piece is · 8 Field rules, and a line to open · 10 What the screen does on each ending · 11 What stays alive during the request (the agent had said "later" on 8, 10 and 11). LATER: 9 Why a touch happens, and why it survives. Attributes: KEEP provisions · race on a unique key · cases · signature (the agent had said demote: the async mark separates nothing in this app); DEMOTE entity · cluster · rate limit · journeys; DROP steps in the longest chain · usage · fan-in.
Consequence: the living inventory changes (61 rows, 20 of them proposed) while M1 round 1 stays a record (`m1-round1.inventory.md`); the order and the definition of done are in `program-leftovers.md`. A piece lands FACTS and corrections with components the lab already has; how the card finally shows them is decided later, by the loop (M3 → variants → tests), by seeing.
Trigger for piece 9 (a "later" needs one): when pieces 1 and 6 have landed — they give a table touch the numbered step and the opened call its condition attaches to — or sooner if Q1 · Q2 · Q19 come up again.
Revisit if: a piece turns out to cost more than its estimate by a whole tier (hours → a day → days) — then it is re-priced on the page before it is built.

## D-017 — What happens in the code is shown; how the map knows it sits behind "more information"
Date: 2026-09-20 · Input: Gabe, reading the review page — "Things that are related to how we found the information, like reasons that are more related to our framework than the actual code, should be hidden and not always shown … they don't offer information about what is happening, actually, in the table, but about how we actually mapped that in our codebase map. Any kind of decision of this nature should be hidden. We will get it behind some information options or a plus information option that we can toggle later."
Decision: a fact has one of two natures. **About the code** — what a table, a function, an ending or a route IS and DOES — is shown. **About the map** — how we found it, which reading found it, whether a zero was measured or never read, a place that is a guess, a roster, a word of our own framework — is nice to have and NOT critical: hidden by default, to live behind one "more information" option that is toggled.
Consequence: (1) the lab — the table record goes back to four rows; the fifth row `found by` (leftovers piece 4) is hidden behind a switch that is off (`window.MOREINFO`), the fact stays generated. Hover cards are not "always shown", so facts of this nature that ride a hover stay where they are. (2) decision pages — a decision of this nature is not put in front of him: it is left to Claude's pick, folded away, and listed as such in the pasted text. (3) the same rule cuts reading: on the review page the 30 norm lines that are drawn nowhere yet fold away too, and a card shows its decision, its why, and what each option sets in motion, with the rest behind "more".
Trigger for the toggle (a "later" needs one): when the display step starts (M3 → the variants gallery), where it is built as one rail option and decided by seeing — or sooner, the first time a fact about the map is needed to trust a number on a card.
Revisit if: a fact about the map changes what he would DO — a list he cannot trust, a count that is a floor. Then that one fact is promoted, as an alert, never the whole class.

## D-018 — The review of the leftovers program: his rulings on what I wrote, piece 10 lands, piece 11 follows it
Date: 2026-09-20 · Input: the REVIEW text pasted from `review-leftovers.html` (now `records/review/`; review 7aa8b87d · POST /setup/complete @ 05007957 · 47 his · 10 left as my pick).
Decision, his: **the 36 norm lines** — 34 ok; `tables · GATE` and `security · EDGE` reword, with no note, so I propose the words and show them before they land. **vocab: sweep** — door and lock leave every drawn string the lab owns, and the probe asserts that quote them; the two sentences lifted from the suite's legend stay (a separate suite change, not ruled). **thresholds: 9 in 10 · 1 in 10** stay. **roles: any raise counts.** **through-route: the most checks, and none named when two tie.** **test roles: the words are right.** **piece 10: land it.** **piece 11: after piece 10.** Opened from the folded section and ruled: the slot sentences are right · mark a helper's guessed place · "after the handler" stays. Already his by D-017: `found by` sits behind "more information".
Left to my pick by D-017 (choices inside the framework), so they stand as I picked: a `useNavigate` roster — yes · the word for "the caller decides" — `beyond one level`, not the design's `returned` · `toast` as a library idiom — yes · `useTranslation` with no app using it — no · piece 11's part keeps the name `inflight`.
The five layout cards came pasted as "my pick, not ruled" — never an approval — and were then ruled by his follow-up in the chat, "go with the recommendation": the three new rows on the function record stay · what sits inside a call becomes a RAIL OPTION with three states (always open · closed until clicked · closed; open by default until he has seen all three) · the two rows and the section on an ending's record stay · field and column rules stay on hover cards · this endpoint's place stays on the whole-app card. One correction attached to the place card is a defect, not a choice, and is fixed: the counts took the app's startup as an endpoint (81, the app has 80).
Consequence: the lab changes land first (the sweep · the tie rule · the guess mark, on hover cards only by D-017 · the count), then piece 10's generation part by its plan (`docs/design/element-forms/plans/slice-11e-does.plan.md`), spec block first, with the four picks above written into it.
Revisit if: the first dry run of piece 10 shows `no-rows` or `beyond one level` on most places the client reads a failure — the plan's own BREAKS IF — then it is re-priced on a page before more is built.

## D-019 — Piece 10 seen in the lab; the two rewordings, the push, the order after piece 11, and piece 11's three rulings — "land it"
Date: 2026-09-21 · Input: his reply in the chat, after he followed the real-click walk and saw piece 10's row ("rewordings: ok · push the suite: yes · piece 9: after 11 · rating pass: after 11 · R1: U15 · R2: carrier · R3: in · land it").
Decision, his: **the two norm lines he had ruled "reword" take my words** — `tables · GATE`: "the rows the login check reads or creates to know who is calling" · `security · EDGE`: "the app-wide checks — the rate limit and the origin rules; a repeat key where the app reads one". **Push the suite: yes** — done the same hour, `graft-adoption` at `ee59102` on both remotes; the twins' push and PR stay his. **Piece 9 after piece 11** — its "later" trigger fired (pieces 1 and 6 landed); it opens with its own plan once piece 11 is in the lab. **The rating pass after piece 11** — so every row has its real example and he rates once. **Piece 11, the three rulings:** R1 the slot is **U15** · R2 `dies` describes the **carrier** (the slot that holds the value, not the object behind it; a server-wide object handed in is caught in two shapes and says so) · R3 values handed in by a dependency are rows — **in** (behind `OPTIONS.inflight_dep_values`, the first thing cut if the scope must shrink). **"Land it."**
Left to my pick by D-017 (choices inside the framework), as the spec states them: the part runs in its own stage · rows carry no id · the second round of detectors (12b) is deferred until the dry run shows gastify's `user_id` read unfound or tier3's unknown rows outnumbering its proven ones.
Consequence: `amendment-1.md` Slice 12 goes from PROPOSED to AUTHORIZED and lands in the spec's order — the carrier lift first, proven byte-identical on gustify before any new code; a review of the real feeds before the commit; the lab feed built at the lab's own head; a real-click walk before any click path is handed to him.
Revisit if: he reads "with the answer" on a row whose object outlives the request and finds it misleading (R2 then says `unknown` there — one roster line), or the dry run shows the dependency-value rows drowning the other seven kinds (R3 is then cut by its option).

## D-020 — The rating pass is closed: the twenty rows added after his first pass are ruled, one demoted by his own earlier rule
Date: 2026-09-22 · Input: his reply in the chat, after the suite was pushed ("push and on The rating pass. proceed with your proposed ratings").
Decision, his: **the pass is closed and the judgment is the agent's.** He had ruled (D-019) that the rating pass waits until piece 11 lands, so that every row would carry a real example generated from the feed rather than a promise; with all ten pieces of work done he handed the call over rather than rating the twenty by hand.
What the agent did with it, rather than rubber-stamping: read each of the twenty back against HIS scale (3 = a thing that can change the path, the data, the context or the flow · 2 = a thing that gives context to something rated 3 · 1 = a thing that gets mentioned and never drilled into) and against the evidence the ten pieces had since measured. **Nineteen stood. One moved:** *how this table was found* 2 → **1**, by his own D-017 — it says how the MAP knows a table is touched, not what happens to the table, and he had already ruled that kind of fact "nice to have but not critical" and put it behind a plus-information option; the lab gates its row that way today. The rows the measurement most strongly confirmed: *the predicate per decision point* (3 — 59 failures inside calls, 26 answered here, 7 nothing catches, 21 deeper than the reading follows), *what the case asserts* (3 — of 324 calls that test an endpoint, 302 assert only the status, so "tested" without it is not a fact), *why this slot is empty* (3 — it is what makes every other empty row believable), and *in-flight values* (2 — the request-scoped half adds nothing another row lacks, exactly as D-013 predicted, while the 468 process-scoped things every request shares were carried by nothing else).
Consequence: the endpoint card's inventory is fully ruled — 26 rows at 3, 25 at 2, 9 at 1 over 60 attributes — and nothing on it is a proposal. The rating sheet stops being a form and becomes a record. Loop 1 moves to its display half: M1 round 2 re-cuts the blocks against the ruled inventory, then M3, then the variants, decided by SEEING built options.
Revisit if: a built variant shows a row rated 2 doing the work of a 3 on the face (or the reverse) — then that row is re-rated from what he sees, which is the loop's own method, not from the table.

## D-021 — The card stays ELEVEN blocks; the brain map groups by stage AND by section, toggleable
Date: 2026-09-22 · Input: his reply in the chat, after M1 round 2 re-cut the matrix to eight ("11 blocks" · "both, toggleable").
Decision, his: **the eleven blocks stand.** M1 round 2 scored the 18 attributes added since round 1 and the parameter-free cut
fell at eight: Proof folded into Endings, and Stages and order + Gates and decisions + Standard or specialist merged into one.
The merge survived four attempts to prove it an artifact. He keeps his eleven. **The round-2 CELLS stand as data** — every
attribute's home and the shared spine are read from them; only the CUT is his, not the arithmetic's.
**The brain map's grouping rail offers BOTH his six stages and the inventory's seven sections, toggleable.**
Consequence: the matrices page must say plainly that it draws a cut the arithmetic did not choose — the ladder's own cut was
eight, his ruling holds eleven — and show both, so the choice stays visible rather than silently overwritten. The brain map and
the lab's section map already read the eleven with round-2 homes, so they need no change. A stage grouping needs a block→stage
mapping that nothing in the data supplies; it is AUTHORED as a proposal, and a block that spans stages sits under its own
"across the stages" branch rather than being forced onto one.
Revisit if: a built variant shows a merged pair (Proof beside Endings, or Stages beside Gates) reading as one subject on the
face — then the arithmetic's eight gets a second look, judged by seeing.

## D-022 — Where each block lives in the lab, and what a click does
Date: 2026-09-22 · Input: his reply after both were explained with options ("agree with your recommendations").
Decision, his — **the block-to-surface pairings**, on the principle that a block has a page, has no page yet, or is a running
header across every page: **Endings keeps** the command panel (picking an ending redraws every part) · **In-flight state has
NO PAGE YET** — the portrait's path record carries it only once a route is picked, which is a workaround, not a home ·
**Standard or specialist has NO PAGE YET** — it compares endpoints, and no part does that · **Stages and order is a RUNNING
HEADER** — it belongs to every part, not to Data alone. The other seven pairings stand as proposed.
Decision, his — **what a click does: option C.** A click always SHOWS. Keep only — a filter — is NEVER a click: it is its own
control, and it says visibly that it is on until it is removed. Open and Follow remain as moves a node offers.
Why: forcing two blocks onto the nearest existing part hid two real gaps, and "no page yet" is the more useful answer because
the gaps are what the next piece should build. And a filter that switches on from an ordinary click is the thing that confuses
people — clicking a folder opens it; you never want it to silently hide every other folder.
Consequence: the lab's section map gains a third kind of pairing, the running header, and shows three gaps instead of one
(Overview and risk · In-flight state · Standard or specialist). The brain map's moves drop Keep only from the click and gain a
Keep-only CONTROL that shows its state, so option C can be seen working rather than read about.
Revisit if: a running header reads as noise once every part carries its own stage reading — then it becomes a chapter again.

---

# Entries D-023 … (2026-09-22) — today's rule and ask, then the rulings that had no home

D-023 and D-024 were ruled or asked today. D-025 … D-033 are BACKFILLED on 2026-09-22 from the source each one names: a ruling
that lived only in session memory, a brief or a commit body now has one home here. Every quote was checked against its source
— for his typed words, the session transcript (`~/.claude/projects/-home-khujta-projects-gabe-lens/<session>.jsonl`, times in
UTC). Where a line is the agent's reading and not his words, it says so.

## D-023 — No propagation: the work stays in the Gabe Suite
Date: 2026-09-22 · Input: his message in the chat (transcript `fa35dc07…`, 20:57 UTC): "And by the way, our work now will not
affect anything anymore. We will not propagate any more changes for now. We will just work in the Gabe Suite for now."
Decision, his: nothing is propagated to the twins (gustify, gastify) and no twin is rebuilt, until he says otherwise.
Consequence: the design pages read the FROZEN lab feed — `~/.cache/gabe-map-baselines/lab-input/{forms.json,archmap.json}`
(gustify @ `05007957`, every arm on; backup `lab-input.bak-2026-09-22`) — and `_lab-ep.js` is regenerated only with
`--forms` pointing there. The "twins" step is suspended wherever a definition of done carries it: `program-leftovers.md`
(the paragraph for the generation pieces) and the landing orders in `element-forms/amendment-1.md` (e.g. Slice 11e's and
Slice 12's). Those files are not edited; this entry is what suspends them. The twins' unpushed commits stay his, and are no
longer a next step.
Revisit if: he names a twin again, or the station (Gabe Universe) must show arm data — no committed twin feed carries any.

## D-024 — His ask: simpler docs, a method for what matters, the brain map folded into the lab, one page for every endpoint
Date: 2026-09-22 · Input: two messages (transcript `fa35dc07…`). This is an ASK, not a display ruling.
- 15:18 UTC, the second section: "in the lab, we will do a division on the right side, where we have the middle panel, the
  rail, and the command panel. We will have a second section below that one where we will show all the information in an
  indented format that we have for an API endpoint. The idea is that, as we go through the different sections in the
  panels, we highlight what parts of information are we show[ing] on the panels".
- 20:57 UTC, the consolidation: "Check the documentation that we have generated for this. Consolidate some things. See if
  there is redundant work. Establish a method to be able to figure out what is more important and what is not." · "I would
  like to simplify the documentation that we have." · "I would like to see if we should tackle something important before
  we consolidate this in the endpoint lab." · "matrices for your context are very good to have around." · "the other one
  for the brain map endpoint didn't really cover it. I would like to consolidate it in the endpoint lab instead of having a
  separate file. I need to see what is happening in the panels when we go through the brain map and highlight the different
  fields that we navigate through that brain map." · and one more page: "all the fields that we have available in the
  different dimensions and group them intuitively for one of the applications … let's pick one of them … all of one type of
  element on the same page at the same time … Maybe one row per endpoint, or maybe two columns per row, or three … so I can
  spot patterns".
Consequence: (1) the docs — every ruling gets one home here (this entry and D-025 … D-033), `STATE.md` is rewritten as one
page, `method.md` keeps method only and gains the importance procedure; no file moves until the fold and the skeptics'
verdicts. (2) the fold — the brain map's tree leaves its page for a data file the lab reads, then a FIELD layer (attribute →
the element a panel draws) so navigating lights fields, not only blocks; the second section and the fold are the same thing,
built once. Where it sits is a display choice, built as rail options and picked by seeing. `brainmap-endpoint.html` retires
only after D-021, D-022 and its open picks are carried. (3) the all-endpoints page — the app is the agent's pick, gustify,
because the frozen feed is gustify's (D-023); rows vs two or three columns per row are built as options. (4) the matrices
pages stay, by his words.
Revisit if: the field layer can be generated for fewer than half the attributes — then the authored proposals outnumber the
measured ones and the layer is re-priced on a page before it is built.
Note 2026-09-23: the fold is built — the lab's section map tab carries the brain map's groupings, Keep only, the moves and the
three placements, and its probe carries the brain map's ruling asserts. `brainmap-endpoint.html` retired to `records/brainmap/`
(with its template, probe, walk and pictures); `gen-brainmap.js` writes only the tree the lab reads. NOT carried, against
this entry's own condition: the page's drawn layouts A–D — among them "As sketched" at about 45°, his D-032 ask — and
shared fields drawn as one band. The lab draws the map as an indented tree only; the retired page still opens from
`records/brainmap/`, and STATE asks him whether the drawings belong in the lab.

## D-025 — Standing rules of this loop (backfilled 2026-09-22)
The working rules that until today lived in memory, briefs or commit bodies. One line each: the rule · since · source.
1. **Display is decided by SEEING built options, and generation is finished before display.** Since 2026-09-14 · transcript
   `fa35dc07…` 13:55 UTC: "Just skip the decision. I want to be able to see all of them and then decide. Anything related to
   how we display information, we basically are not going to decide from summaries or text." and, first, "I want to complete
   our codebase generation first." · memory `decide-display-by-seeing.md`.
2. **Every choice the agent would make alone is built as a switchable rail option, with the agent's pick marked.** Since
   2026-09-13 · transcript 19:18 UTC: "let's build them all and have them as options to choose in the left panel to
   experiment with them." · memory `options-not-decisions.md`. Bounded since 2026-09-18 by method rule 2 (3–5 variants, one
   fader each). "The pick marked" is the agent's practice, not his words.
3. **Facts are generated, never typed** — a number inside an authored sentence is a token the generator fills. Since
   2026-09-09 (the kind lab's law) · memory `kind-lab-arc.md`; `program-leftovers.md` definition of done, item 1; enforced by
   the brain map's generator since `8f1bbbf`. The AGENT's law; he has never contradicted it, but it is not his words.
4. **A click path handed to him comes from a real-click walk** (words read off the controls, a picture per step), never from
   a probe's script calls. Since 2026-09-21 · transcript 13:44 UTC, after a script-derived path failed him: "Can you maybe do
   a playwright test and navigate through the sections to see if they are actually displaying?" · memory
   `click-paths-from-real-clicks.md` · commit `6e72cdc`. His words ask only for the walk; the rule itself (words off the
   controls, a picture per step, never a probe's script calls) is the AGENT's standing rule drawn from it
   (`program-leftovers.md`, "STANDING RULE FROM THIS"), not his words.
5. **A ruling is written into the design-context docs, never only into session memory — into `decisions.md`, in the same
   commit that acts on it.** Since 2026-09-18 · transcript 14:57 UTC: "let's make sure to not save this only in the context
   memory of this session, but also save all this information in the actual design context documents." · commit `a2abb89`.
   The same-commit clause is added 2026-09-22, because rulings kept leaking into commit bodies and memory.
6. **Analysis, not diagnosis.** A verdict is restated as the fact underneath it (a rank in a distribution, what a test
   asserted, a floor). Since 2026-09-19 · transcript 22:07 UTC: "…having this tool as an analysis tool of the codebase and
   not a diagnostic tool." (and 2026-09-17, 23:24 UTC, on the stage hovers: "the information that we should get there is not
   diagnostic") · memory `gaps-endpoint-eval.md` · commit `2ff4716`. His words are the standpoint; restating a verdict as
   the fact underneath it (a rank, what a test asserted, a floor) is the AGENT's reading of it, recorded in
   `gaps-endpoint-eval.md`, not his words.
7. **Explanations for him are pictures, one part per page**, built from the gabe-artifact kit and the pattern libraries, one
   idea per section, words on hover, each section ending with a short "take from this". Since 2026-09-17 · transcript 17:34
   UTC: "this is unreadable, too much for my cognitive bandwidth. Again, visual representations: Gabe Artifact skill." ·
   17:35 UTC: "let's do it only for the tables section, only for models and tables" · 18:42 UTC: "after each table … put
   some brief pointers with a plain explanation about what is expected" · memory `one-part-as-pictures.md` · commit `9c568e4`.
8. **He reviews built work — and rates — on a GENERATED decision page** with options, the agent's picks, real-click pictures
   and one copy button, never a text plan or a markdown table. Since 2026-09-18 (15:10 UTC: "Maybe we can do a GabeArtifact
   with the table … and we can put a copy button so I can copy the ratings") and 2026-09-20 (18:50 UTC: "let's create an
   artifact for it, just like we did for the other decisions, with the options, some recommendations, and everything that
   needs to be read and figured out") · memory `rating-sheet.md`, `review-page.md` · commit `3ff8d79`.
9. **Two navigation systems are explained on a page of their own before he is asked to rule on them.** Since 2026-09-17 ·
   transcript 05:06 UTC: "Can we create a diagram that shows me all the possible options to navigate this? I also want to
   understand how they relate to the buttons that we already have in the panel" · answered by `workflow-panel/command-map.html`
   (`5b73e2e`) · memory `command-card-rules.md`. His words ask for the diagram; "before he is asked to rule on them" is the
   AGENT's rule (the "How to apply" of `command-card-rules.md`), not his words.
Revisit if: a rule here contradicts a later ruling of his — the later ruling wins and this line gets a dated note.

## D-026 — The six parts of an element, from his alphabet, and the lab's no-loss law (backfilled 2026-09-22)
Date: 2026-09-10 · 2026-09-11 · 2026-09-12 · Source: transcript `fa35dc07…`; memory `operator-alphabet-rulings.md`,
`endpoint-lab-arc.md`; commit `390e270`.
- **The alphabet as it binds the lab (2026-09-10, 17:30 UTC).** A "how many" is "crucial"; its fields group into DIMENSIONS
  — data · functions · tests · widening · flags or security · schemas (he also named dependencies) — which became the six
  PARTS, each a fixed slot. C:
  "use the icon instead of the word. If we hover over the icon, we will see what we mean by that icon." D: "limit to one or
  two of these representations per element" (the agent placed them: FUNCTIONS with a moving bead, WIDENING as the ladder); F
  merges into D. E: stacks for data, "the sequence might be used in things that relate more to the ephemeral, like functions
  or states". I: commit is the DATABASE transaction, never git — his question ("Is that what you mean by commit, or is the
  comment in the sense of GitHub?") answered that way. J (mutation), K (speed) and M (waiting): agreed — M in his words
  "agree with these". B, G, H and L: he asked for applied examples — L (acceleration) in his words "This is more difficult
  to grasp, so I will need examples of the application of this".
  **Tension with D-017, not resolved here:** his G intuition was about data's LIFETIME (ephemeral, in transit, deleted later);
  the agent's applied example made G the MAP's certainty (dashed inferred · hatched unmeasured · hollow measured-zero), and
  by D-017 a fact about the map is hidden by default. Which reading G keeps is his.
- **No loss (2026-09-11, 13:07 UTC):** "If we have more information than what we are showing today, that's okay, but what we
  cannot do is show less or lose information." Every row the station's card shows lands somewhere in the lab; a hover card
  counts.
- **Schemas split back out of Data (2026-09-12, commit `390e270`):** "Merging them was too much" — six parts again, DATA ·
  SCHEMAS · FUNCTIONS · TESTS · WIDENING · SECURITY. `workflow-panel/ep-brief.md` still describes the merge; it is superseded
  on this point.
Revisit if: a part stays empty on most endpoints of an app (then its fixed slot is noise there, as D-012 asks of endings).

## D-027 — The Pattern Book laws, and which boot lines are his (backfilled 2026-09-22)
Date: 2026-09-11 … 2026-09-13 · Source: `workflow-panel/panel-patterns.html` (commit `559b8d7`, the full text — it stays the
home of every rule); transcript `fa35dc07…`; memory `panel-pattern-book.md`, `endpoint-lab-arc.md`; `probe-eplab.mjs`.
- **The five laws** (panel-patterns.html): the panel holds only what ships · icons are the labels · a card mirrors its thing ·
  every look is a setting, pasted back as a copy line · measure what is drawn. Its card law carries "no feed-wide comparison"
  on a card (rank, median and the heaviest belong one level up).
- **His words behind the rules:** "I want all the controls minimized except for the one that we are working on currently"
  (2026-09-12, 14:56 UTC) · a slider's current value opens a third along: "The size right now should be like a third of the
  available sizes to select." (2026-09-13, 15:12 UTC) · "I kind of agree with that, but I didn't ask for that" → anything
  drawn by choice becomes a dial with a none option, and unique was narrowed to corners (2026-09-13, 16:12 UTC) · one hover
  per drawn element: "consolidate the hover only to show the hover that we are showing for the whole table" (2026-09-13).
- **Which boot lines are his.** He pasted the DATA line — nine versions from 2026-09-12 16:11 to 2026-09-13 16:59 UTC; at
  14:54 UTC on 09-13 he said "take this as the default configuration for everything" over an earlier version, and the line
  the lab boots on is his LAST paste (16:59 UTC), except `shown as stageblocks` and the `stages` segment D-007 added. He
  pasted the HEAD BAR line (2026-09-11, 17:55 and 18:11 UTC), the PART BUTTONS line (2026-09-11 19:42 UTC, revised 2026-09-12
  14:17 and 14:42 UTC) and the FRAME line (2026-09-12, 14:42 UTC; its parts now close the bench, head-bar and part-buttons
  copy lines). The COMMAND · MIDDLE · PORTRAIT lines (`CMDBOOT` · `MIDBOOT` · `PORTBOOT` in `probe-eplab.mjs`) were never
  pasted by him — they are the agent's defaults.
- **What the probe pins, measured 2026-09-22.** Word for word (`===`): his DATA line and the agent's three lines. His HEAD BAR,
  PART BUTTONS and FRAME lines are NOT pinned: `probe-eplab.mjs` checks only their endings (the frame parts, by regex), the
  head line's shape (`verbosity … LEFT … RIGHT … off … styles`), or the line against itself before and after an action. Their
  words — e.g. `styles kind(none,icon 24) … kindword(rect)`, `glyph 22px ghost at 77% · titles caps` — are asserted
  nowhere, so a rail change can overwrite them and nothing goes red. Owed before the fold (D-024) changes the rail: pin those
  three word for word, and put a comment beside every pinned line saying whose it is and when he pasted it (audit 2026-09-22,
  `rulingsToLift` #25). Not done in this backfill: the probe is outside the three design-context docs this wave edits.
Revisit if: he pastes a line for a region — it replaces the agent's default word for word.

## D-028 — Go shallow (backfilled 2026-09-22)
Date: 2026-09-13 · Source: transcript `fa35dc07…` 20:16 UTC; memory `shallow-logic-map.md`.
His words: "so we are missing something like a shallow internal wiring map right (we don't want to map everything for that is
better to watch code directly) ?"
Decision: the map follows the major paths inside pieces that carry logic and stops; the code itself is the deep view. It is
encoded, without his quote, as the element forms' depth rule — `element-forms/plan.md` D6 (handler + one call level + the
dependency chain) and `amendment-1.md` D17.
Revisit if: a question he asks cannot be answered one level down and the answer changes an ending.

## D-029 — One kind at a time, and the lab is the API endpoint kind only (backfilled 2026-09-22)
Date: 2026-09-09 · 2026-09-17 · Source: transcript `0b3d1f35…` 2026-09-09 19:58 UTC; commit `a015def`; memory
`kind-lab-arc.md`, `endpoint-lab-arc.md`.
- **One kind at a time (2026-09-09):** "…continue with the next one and start merging and seeing patterns … but one at a
  time." Nothing is generalised from one kind. The kind ORDER the kind lab recorded is superseded by his tier-1 priorities
  (2026-09-18, under D-001): backend endpoints · functions · schemas · models; frontend views · components · stores · hooks.
- **Lab scope (2026-09-17, 22:19 UTC, `a015def`):** "Right now, we are working just in the setup for this API endpoint, and
  that's it for setup complete. The API endpoint is it. The entity one, we will work on that separately. It is a completely
  different setup" (the transcript; the `a015def` body condenses it). The entity card and the scope pick left the lab.
Revisit if: the second kind (functions) opens — it gets its own inventory and loop, never the endpoint's by copy.

## D-030 — The console model WHAT × PATH × TIME, and the arrange lab parked (backfilled 2026-09-22)
Date: 2026-09-17 · Source: transcript `fa35dc07…` 16:13 UTC and 17:19 UTC; memory `console-model-what-path-time.md`,
`arrange-lab.md`, `field-atlas.md`; `workflow-panel/arrange-brief.md`.
- **The model, his words (16:13 UTC):** "The first dimension is just rich, but the second one is like path, moment, or
  case/use case. For tables, we might want to see those for use case, and the same goes for schemas, functions, tests … it
  should be path dimension, because inside each path we might also have time". The agent's reading, built in the arrange lab:
  every standpoint has three views — all · path · time — and tests have no time inside ("a case proves an ending", the
  agent's words); dimensions are typed by nature (global · temporal · standpoint · control · transient · record). D-008 now
  governs which region holds what; this entry is the axis model beside it.
- **The arrange lab is parked, not retired (17:19 UTC):** "the [arrange] lab will still exist, but I will work in both the
  [arrange] lab and the endpoint lab. In the endpoint lab, we are polishing what we are actually going to show for a given
  entity." (the transcript's speech-to-text reads "range lab"). D-010 then put loop 1 on the endpoint card.
Revisit if: loop 1 reaches layout across regions (the variants step) — the arrange lab is the tool for that.

## D-031 — The selection-independent WORLD region (backfilled 2026-09-22)
Date: 2026-09-08 · Source: transcript `0b3d1f35…` 13:16 UTC; `workflow-panel/CONSOLE-MAP.md` (§ the information / action
law) and `MINIMAP-CONSTRAINTS.md` (C3, C5).
His words: "on the left, we have a panel to have the high overview. That would be a mini map of the entirety of the map in
2D" · "this entire panel is dedicated to the information about what you have selected. The right-hand side panel is dedicated
to the actions." So LEFT = the minimap · CENTRE = information · RIGHT = actions are his. The agent's reading from the game
console adds only the framing: the left is the WORLD — selection-independent — and holds the global counters beside his
minimap. D-008 replaced what the centre and right hold for the endpoint console; the WORLD region is PARKED, not dropped. His
minimap asks stand with it: "The map should be able to rotate just like we do" (a camera-relative projection), and the size:
after it read as "a sixth of the page" he asked "Let's try a fourth of the page, 25% of the page" — `MINIMAP-CONSTRAINTS.md`
C5 implements it as `--dock: 25vh` (sizing in `vh` is the agent's mechanism). The audit (2026-09-22, `rulingsToLift` #21)
also wanted a line for this region in `suite-backlog.md`; it is owed, not written — this wave edits only the three
design-context docs.
Revisit if: the station (Gabe Universe) work opens — the world counters are the first thing a selection must never erase.

## D-032 — The brain map is a navigator, and his display words from looking at it (backfilled 2026-09-22)
Date: 2026-09-21 · Source: transcript `fa35dc07…` (UTC times below); commits `7f0390b`, `535c07a`, `2294e74`, `eae286e`.
- 21:43 UTC: "I would need a brain map for navigation of resulting panels, lilke is shown in the image (rotate it 45
  degreewes though)". Built as a NAVIGATOR, not a diagram: clicking a node opens its panel into the tray (`7f0390b`).
- 22:37 UTC: "The panel is too small to see. Can you use more of the screen? … I would like to have the panel tray on the
  right side." (`535c07a`)
- 23:00 UTC: "consolidate this artifact's layout to use the entire page with the right panel … the navigation of the actions
  in the right-side panel … whether they are going to select new data or show new data (maybe in the middle section or in
  the portrait) … The arrow is weird". (`2294e74`; the moves a node offers — Show · Keep only · Open · Follow — and the
  region each answers in are the agent's PROPOSAL, since ruled in part by D-022.)
- 23:19 UTC, in the lab: "Let's add the endpoint card section map with the indented map … We will open things on the
  indented map or the other way around … a way to put feedback as a copy button in that left panel. With this, I should
  actually see what is happening in the panels, not only read about it" (`eae286e`, the lab's third rail tab).
Consequence: these are display requirements the fold (D-024) inherits — the whole width, the tray on the right, every move
saying which region answers, an arrow that no longer reads as weird, both directions of navigation, a feedback copy. The fix
built for the arrow — one short hop from the opened node to ITS panel (`2294e74`) — is the AGENT's, not his requirement: in
the fold it is an option picked by seeing (D-025.2), not a ruled line.
Note: `brainmap.words.json` `acts._why` dates the 23:00 ask 2026-09-22; the transcript and the commit put it on 2026-09-21.
Revisit if: in the fold, a placement he picks by seeing contradicts one of these lines — the picture wins, and the line gets a
dated note.


## D-033 — His scorecard U1–U14: the slots an element's form must fill (backfilled 2026-09-22)
Date: 2026-09-13 · 2026-09-21 · Source: `logic-map/element-forms.html` (the slot list U1–U14 and the `COVER` table of what
the map captured on 2026-09-13 — it stays their only full home); `element-forms/plan.md` ("The operator accepted the approach
on the Element Forms page", `df62e8c`); `element-forms/amendment-1.md` R1, ruled 2026-09-21 ("U1–U14 are his scorecard; U15
is the next free number" — U15 is in-flight state, Slice 12).
The slots: U1 Purpose · U2 Inputs · U3 Preconditions · U4 Defaults · U5 Bounds · U6 Paths · U7 Refusal reasons · U8 Switches
& flags · U9 Effects · U10 Invariants · U11 Failure handling · U12 Repeat safety · U13 Observability · U14 Tests per path. An
empty slot is a finding, the way a scorecard with no capping rule was one.
Not built as a slot of their own, by the 2026-09-22 audit (`rulingsToLift` #26): U1 Purpose · U2 Inputs · U4 Defaults · U5
Bounds · U10 Invariants · U13 Observability. Some of their facts are read in passing by other arms (e.g. schema and setting
bounds by the short arm); no arm fills these slots as slots. `element-forms.html` marks U1 Purpose and U10 Invariants as
needing a person's judgement.
Consequence: `method.md` step 1 reads these slots as inventory rows for every kind; nothing here builds them.
Revisit if: a kind's inventory rates one of the six at 3 — then that slot is priced as an arm on a page before it is built.

## D-034 — The all-endpoints table's defaults, icons for its options, and the shared attributes made prominent
Date: 2026-09-22 · Input: his reply after opening `workflow-panel/all-endpoints.html`, pasting the page's own copy line.
Decision, his — **the table's defaults**, pasted (its lines joined here with " / "): "page: all-endpoints · gustify @ 05007957
/ layout: one per row / grouped by: entity (7) / columns: every column · their own group, first · stage order / sorted: in
path order", with "your words:" left empty. Those five rails stop being
the agent's picks and become his defaults. The rails his paste does not name (a group of a single endpoint · group order ·
numbers · a column's most common value) stay the agent's picks, marked as such.
Decision, his — **the options become icons**: "The titles are okay, but the options should be mostly icons, so they occupy
less space. The options might be noted by having the border of the square dash." Each option is a small icon square, its
words on hover (a control's hover stays short, D-009); the agent's unruled pick wears a DASHED border — the same mark the
decision pages use for "my pick".
Decision, his — **the shared attributes stand out**: "can we mark the [shared] attributes because they are in their own
group? I would like to be able to see them more prominently somehow, maybe with some header distinction or highlight". (His
dictated "chart attributes" is read as the Shared group — the columns the page groups as "their own group, first".) How
they stand out is built as options and decided by seeing (D-025.2).
Consequence: the page's rail shrinks to titles + icon squares; the Shared group's header (and its cells) carry a distinct
treatment; the probe asserts his five defaults, the dashed mark on exactly the unruled picks, and every icon's hover.
Revisit if: an icon square cannot be told from its neighbours at a glance — then that option gets a short word beside it.

## D-035 — The endpoint lab: the section map lives below, simpler and in icons, and the lab switches endpoints
Date: 2026-09-23 · Input: his message with a screenshot of the lab (the section map full width below the panels) and a
hand-drawn sketch.
Decision, his: "In the endpoint lab, I would like to: Consolidate the layout we have in the image. Leave the section map in
the bottom section and remove it from the top-left section selector, where we have the controls and the [no-loss] list.
Restructure it to be more simplified and use more icons. Right now, I cannot understand what is happening in that section
map. Be able to change the endpoint for any of the other endpoints that we have here in the all endpoints.html file."
(Dictated; "now list" read as the no-loss list, the rail's second tab.)
Consequence: the map's placement is RULED — full width below the panels; the rail-tab and right-column placements leave with
the rail's "section map" tab, and the rail is back to controls · no-loss. The section map is redrawn to be read at a glance —
icons and marks instead of sentences — and what is still the agent's choice inside it is built as options, the pick dashed
(D-034's convention). The lab opens any of the endpoints the all-endpoints page lists, the facts for each generated the same
way as today's one baked endpoint (never typed).
Revisit if: the simpler map loses a fact he then asks for — it returns behind "more information", not on the face.

## D-036 — The all-endpoints page: the table, then one endpoint compared three ways
Date: 2026-09-23 · Input: the same message and his sketch ("THE ENDPOINTS · OPTIONS · a table SHARED | ENDINGS | Proof | … ·
ENDPOINT INFO FROM GRAPH · INFO FROM CODE MAP").
Decision, his: "the all endpoints will have just two sections: The endpoints with the table, as shown in the screenshot where I
hand-drew everything. One specific endpoint. For whatever endpoint we select, we are showing the detail in a right-side panel.
I would like to change that. Instead of that, I would like to see the information that we show in the right-side panel or from
the code map in the column on the right, on the endpoint. On the left, I want us to show the information that we are showing
today in the Gabe universe. I didn't put it, but in the middle, probably I will add a narrower third column with the gaps.
Also, let's add icons and colors, if possible, to the different sections that we have in the table form for all the endpoints
in the all endpoints.html file, to align it better with our controls in the endpoint lab and the sections in the all
endpoints. For more information on what I'm looking at, they remain, but at the end or bottom of the page."
Consequence: the page has two sections — THE ENDPOINTS (options, then the table) and ONE ENDPOINT (the row picked in the
table): left, what the Gabe Universe shows for it today; right, what the code map knows (today's side panel); a narrow middle
column of the gaps between them (built, and marked as the agent's reading of "the gaps" until he rules it). The table's block
groups carry an icon and a colour, the same as the lab's parts where a block is paired to one. "More information" moves to the
end of the page.
Revisit if: the universe column and the code-map column cannot be read side by side at 1920 — then they stack, left above right.

## D-037 — Design pages are checked lightly; the heavy proof is for what ships
Date: 2026-09-23 · Input: his question after a build ran 253 minutes, three-quarters of it in browser tests.
His words: "What are we gaining with these tests? What we're doing right now is not application development itself. It's just
developing some panels for me to look at, navigate, and establish how we are going to represent the different elements in the
Gabe universe. This is not part of the application, so I'm not sure if we are gaining much by testing that much at this stage
in this context."
Decision — the agent's reading of his direction, his to adjust. For the DESIGN pages (the endpoint lab, the all-endpoints
page, the matrices, any page he looks at to decide how the universe draws an element):
- KEEP: the numbers on a page are true — checked inside its generator, no browser, seconds (a page he reads patterns from must
  not lie) · a SMOKE check — every page loads without a page error, and the lab opens every endpoint · ONE real-click walk at
  the end of a build, because its pictures are what he reviews (D-025.4) · ONE read-only review only when a page shows NEW
  numbers or claims.
- DROP for design pages: sabotage (mutant) runs proving each check can fail · the full probe re-run after every edit · second
  review rounds on layout polish.
- The existing full probes are kept, not deleted, and run ONCE before a commit, not during iteration.
- Unchanged: the suite's GENERATION code that ships (the forms arms, the station's generators, hooks) keeps its full proof —
  batteries that fire and stay silent, mutants, dry runs (CLAUDE.md's rules).
Why: the tests found real defects — but the ones that mattered to him (false numbers on the all-endpoints page) came from
reviews reading the data against its source; the browser re-runs and sabotage checks mostly re-proved panels that are
exploration, not product, at ~75% of every build's time.
Revisit if: a design page shows him a wrong number or breaks while he is navigating it — then that page's check grows back.

## D-038 — The all-endpoints page: less title, a link into the Gabe Universe, the non-actionable text behind a toggle
Date: 2026-09-23 · Input: his message after opening the page.
Decision, his: "in the top section on the one endpoint, we reduce the amount of title that we have there. We have a [Gabe]
universe in place … already running … Let's use that to be able to produce the same kind of link that we have for the endpoint
lab, but for the Gabe universe. That way, I can check in the endpoint lab or the Gabe universe what is being shown. I can also
compare against the actual universe to see if our aggregate description of the [Gabe] universe matches the actual [display] in
the [Gabe] universe and the titles and description in general. Whatever is not actionable, let's hide it in a toggle button
next to the title in one endpoint and also in the endpoints. For the endpoints, I want to hide whatever is above it, like the
description of the title. All 80 endpoints, not justified, one row each."
Consequence: the station gains a `?node=<id>` deep link (both copies of gabe-universe.html; its battery proves it fires on a
real endpoint and stays silent on an unknown id), and ONE ENDPOINT links to it beside the lab link. Each section's title
carries one toggle; everything that is not a control, a value or a link — ledes, column descriptions, the build command, the
head line — sits behind it, closed by default. "All 80 endpoints, not justified, one row each" asks for NO change: the agent
first read it as "every endpoint at once, one unwrapped line each"; asked, he answered "Nothing — leave the table as it was"
(2026-09-23). The table stays as D-034/D-036 left it.
Revisit if: a hidden line turns out to be one he reads every time — it comes back to the face.

## D-039 — The selected endpoint's row is pinned at the top of the all-endpoints page
Date: 2026-09-24 · Input: his message.
Decision, his: "when we select an endpoint in the one endpoint section … When we scroll down to the one endpoint, I want to have
that particular row from the endpoints table with all the labels for all the column names for that row, but only that one. If I
scroll down, I should still see that one for the selected endpoint. Actually, we can put that at the top of everything … When we
scroll down, we're always going to see the table and the row for the specific API endpoint."
Consequence: a pin at the very top of the page holds the table's block and column names and the SELECTED row, and stays on screen
through the table and down into ONE ENDPOINT. It is drawn by the table's own renderer (its header still sorts and lights), copies
the table's measured column widths and follows its sideways scroll, so it reads as the top of the same table; while the table is
scrolled, the table's own header tucks behind it and its rows run on under the pinned row. Picking a row updates it; clicking the
pinned row goes to ONE ENDPOINT.
Revisit if: the pin's height crowds the screen at 1080 — then its block-name row folds away and only the column names stay.

## D-040 — The universe column draws the station's own visual encoding, and the gaps go both ways
Date: 2026-09-24 · Input: his message with a screenshot of the station's CONNECTIONS row (writes_to 3 · reads_from 7 · touches 2 ·
walled by 1, each group badged INFERRED / STRUCTURAL, its items as coloured chips with kind icons, "+1 more").
Decision, his: "In all the endpoints where we show one endpoint in the Gabe universe … Some groupings are not applied here and are
not clear. For example, in the connections, write-to and read-from … are shown in the universe as very well-established different
groups … Here they are just text items next to each other. We don't want that. We don't want to lose that kind of grouping,
coloring, and labeling … so when I compare, I compare not just the text but also the visual encoding that we already created in
the [Gabe] universe." And: "I'm not sure if the gaps are only in the left-to-right direction. Maybe there are some in the
right-to-left direction. We should have a toggle button at the top of the gaps section, maybe two buttons to see the gaps between
what the [Gabe] universe has in relation to the map and what the map might have in relation to the [Gabe] universe."
Consequence: ONE ENDPOINT's left column draws each station row the way the station draws it — groups, their labels and badges,
chips with their kind icons and colours, the "+N more" — its look lifted from gabe-universe.html itself, never retyped. THE GAPS
carries two buttons: what the code map holds that the universe does not show (today's reading), and what the universe shows that
the code map does not hold (new) — both marked as the agent's reading of "the gaps".
Revisit if: a station row's look cannot be lifted without copying the station's code wholesale — then that row links to the
station (?node=) instead of imitating it.

## D-041 — Click an element of information and it lights everywhere it appears: the table, the universe column, the code map
Date: 2026-09-24 · Input: his message.
Decision, his: "in the panels for the [Gabe] universe and the code map, in the one endpoint and all endpoints, when I select, I
should be able to click the elements of information that we are showing. That should highlight that element throughout all the
panels in the table, in the Gabe universe, and in the code map. That way, I can clearly see if something is there or not and how
it's being represented in different ways across the different interfaces that we have, which are the three ones: the table for all
endpoints, the Gabe Universe section, the code map section in the one endpoint."
Consequence: every element of information the universe and code-map columns draw (a table or its model, a function, a guard, a
schema, a flag, a test case, a status, a file) carries one identity key, the same key space the table's rows already hold their
members in. Clicking one lights it in all three places at once — the table (the endpoints whose rows hold it, and the cells that
count it), the universe column and the code-map column (every chip or pair that is it, however it is drawn) — and each place says
plainly when the element is NOT there. One click again, or clear, puts it out. How a model class and its table are treated as one
element is the agent's reading, said on the page.
Also this date: "All this work can remain local for now. Just committed." — commit the design work; no push until he says.
Revisit if: a key joins two things he sees as different (or misses one he sees as the same) — then that alias is split or added.

## D-042 — When the code map lacks a lit element, it says WHY, and links the field that holds it another way
Date: 2026-09-24 · Input: his message.
Decision, his: "when something is missing, I would like to know the reason. It's missing because it's not important, we
deprioritize it, we are showing it with a different layout or in a different way in another field, or something like that. If
it's in another field, it should link to the other field. When I click that or hover over it, it should highlight the other field.
This should only apply to the code map section on the right side."
Consequence: the code-map column's "not here" line (D-041) carries the reason(s), each derived from data the page holds, never
typed per element — counted, not named (a field counts it without naming it) · shown another way in another field · low priority
(its attribute is rated 1, D-020) · about the map, not the code (D-017) · not carried (a real gap, pointing at THE GAPS). A reason
that names another field links it: hovering or clicking the link lights that field. The reason vocabulary and which kinds map to
which fields are the agent's reading, said on the page. Only the code-map column; the universe column's note stays as it is.
Revisit if: a reason reads as an excuse for a gap he wants closed — then it is re-worded as a gap, not a reason.

## D-043 — In the code map, every verb and every catalog value wears a visual encoding
Date: 2026-09-24 · Input: his message.
Decision, his: "in the code map section on the right side, in the one endpoint on all endpoint.html, let's look out for the verbs
like read and write, or any other action. Let's make sure that all the verbs have some coloring label or icon associated with them.
Also, if there is any catalog of anything like a type of function, type of schema, or something else, that also should be encoded
with a visual aid like coloring or an icon."
Consequence: in ONE ENDPOINT's code-map column, every action word (read · write · read-and-write · saved · rolled back · …) and every
value drawn from a fixed catalog (kind of ending · stage · fate of a write · in-flight lifetime · switch kind · function role · schema
kind · piece commonness · alarm family · …) is a chip with a colour and/or an icon, its words on hover. An encoding the page, the lab
or the station already uses for the same catalog is REUSED, read from where it lives, never re-invented; a catalog with no encoding
yet gets one small set, marked as the agent's proposal, its colours kept apart from the status and series colours. Only the code-map
column changes.
Revisit if: two catalogs end up wearing look-alike chips — then one of them switches to an icon-only encoding.

## D-044 — A gap's hover says why the gap exists and how it is solved, or that it is not being solved
Date: 2026-09-24 · Input: his message.
Decision, his: "in the gaps, especially in the ones that are in the universe and not in the code map, when I hover over it, it gives
me more information. Can we also put the reason why we have that gap and how we solve it, or if we are not solving it?"
Consequence: every item in THE GAPS — above all the "in the universe, not in the code map" direction — carries, in its hover, the
REASON (the same derived reasons as D-042) and a STATUS: solved elsewhere (with the field that holds it, a link) · not solving (and
why — rated 1, D-020; about the map, D-017; …) · open (and how it would be solved — what the code map's data would have to carry,
and from where). The status lines are one authored table, the agent's proposal, said on the page; the reasons stay derived. The
wording states facts and plans, not verdicts (D-025.6).
Revisit if: an "open" line has no plan he can act on — then it names the missing measurement instead of a fix.

## D-045 — The embed-graph seats ship, board seats 10 + 11 first
Date: 2026-09-24 · Input: the gastify brief `~/.kdbp/handoffs/2026-09-24-gastify-to-suite-seats.md` (Q1), put to him as a
question in session `92f1e6c5…`, and his message: "Can we make these changes without disrupting the other work and then
propagate it to the twin projects, so the [Gabe] command centers get updated with these changes, following the recommended paths
mentioned in the message from the other session on Gastify?"
Decision, his: yes to the seats; the first slice is the board's two seats — 10, the commit picker, and 11, the spine strip —
not all eleven.
Consequence: the seats stop being a mock (`embed-graph/seats/`) for the board only: the generators and the shell emit them, so a
normal regen draws them from each center's own data. Seats 3, 4, 1/2, 5, 6/7, 8 and 9 wait, one page family at a time, until the
feed shape (D-048) is ruled again for them.
Revisit if: the board's seated page costs more to load than the board is worth (the 1.6 MB `3d-bundle.js` was never measured on
a center page) — then the seats become opt-in per center.

## D-046 — "3D mini planes" means panes
Date: 2026-09-24 · Input: the same question round (embed-graph README D1).
Decision, his: panes — small 3D viewports, each about one subject — not drawn layer floors.
Consequence: `embed-graph/README.md` D1 is closed; the layer banding stays inside each pane.
Revisit if: he asks for the layers to be visible surfaces.

## D-047 — The pane runtime is copied into the shell; the station keeps its own copy, guarded by a drift check
Date: 2026-09-24 · Input: the same question round (embed-graph README D2).
Decision, his: option (b) — all seven runtime files (`_grammar.js`, `_slice.js`, `_uni-grammar.js`, `_pane.js`,
`_pane-console.js`, `_pane.css`, `_pane-console.css`) are re-extracted fresh into `templates/center/shell/assets/`, with a
public `GabePane.destroy` and the pane CSS scoped under `.seat`; `gabe-universe.html` is NOT cut over and keeps its private
copies; `tests/gabe-universe` gains an assert that fails when the two drift.
Consequence: every center ships the runtime on a normal regen; the station is not edited, so the D-040/D-041 work beside it is
untouched. Cutting the station over (option a) is its own later change.
Revisit if: the drift assert fires twice in a month — the copy costs more than the refactor, and the cut-over is due.

## D-048 — The board is the first page, and it loads the whole feed
Date: 2026-09-24 · Input: the same question round (embed-graph README D3 and the open feed-shape item `pending-02`).
Decision, his: the board first; the board loads the whole `c4-graph.js`, `commits.js` and `workflows.js`, no per-subject slices.
Consequence: one page carries the feed cost. Before any feature, ledger or tests seat, the feed shape is ruled again (per-subject
slice files at regen time vs the whole feed on every page).
Revisit if: a second page family is seated — that is the trigger to rule the feed shape again.

## D-049 — D-023 is lifted for the seats only; the suite propagates gustify, gastify propagates itself
Date: 2026-09-24 · Input: the same question round (brief Q2).
Decision, his: D-023 ("no propagation") is lifted for the board-seats slice only. The suite session propagates gustify itself
and commits there on its current branch, as `816665b2` did, with no push. Gastify gets the exact command and the hand-back
report, and runs its own propagation through `/gabe-commit` (its D130) — the suite commits nothing in gastify.
Consequence: the return path of the gastify brief is open for this slice; everything else under D-023 (the design pages read the
frozen lab feed, no twin rebuild for design work) still stands.
Revisit if: another slice needs a twin — each lift is its own entry.

## D-050 — The seats are built on their own branch and worktree, merged at the end, not pushed
Date: 2026-09-24 · Input: the same question round (the agent's question: a parallel session was busy in the same tree with an
uncommitted `decisions.md`).
Decision, his: all seat work happens on branch `center/seats` in the worktree `.claude/worktrees/seats` (off `6294da9`); the
branch merges into `graft-adoption` when the slice is green, and only then does `./install.sh` run (`~/.claude` is shared, and an
early install would show drift in the other session's doctor). Nothing is pushed: the other session's D-041 keeps its work local,
and a push of `graft-adoption` would publish it. Gastify checks byte parity against this checkout, on the same machine.
Consequence: the brief's Q3 ("push `graft-adoption` first") is replaced by this entry.
Revisit if: gastify needs the suite sha from a remote — then the push is his call.

## D-051 — The brief's other recommendations stand as the build's defaults
Date: 2026-09-24 · Input: the agent listed them before the question round as "taken unless you overrule"; he overruled none.
This is the agent's reading of his silence, said here so it can be overturned.
Decision (defaults, not his words): Q4 (b) — the `commits.js` cap stays, its wording is corrected, and the beat tail refreshes
it. Q5 — one fixed spine parser (newest first by date, deduped, `green@<sha>` read from Gates when Commits is `—`, archives read,
EXEC and EXECUTE one beat, sha length normalized before any join), writing a gitignored spine feed beside `commits.js` with an
always-written stub. Q6 (a) — done-card chips read PENDING by header with a positional fallback past the header. Q7 — the
`load_ledger` order fix lands first, as its own commit. Q8 — the board seats mount through a generator token. Q9 — the pane keeps
its dark ground for now. The suite centre's own shell fork (`docs/center/shell`) is out of this slice.
Revisit if: he names any of these.

## D-052 — Every element the page names wears the station's glyph and colour, and its subcategory as a label at the end
Date: 2026-09-25 · Input: his message.
Decision, his: "we can inherit more things from the Gabe universe. Whenever we mention something that is a component in the
universe (whatever it is: a table, a function, an API endpoint, a store view, or any other kind of element that we put in the
graph), we should put it with the icon that we are putting in the graph, at least. Ideally, also with the color … there are things
that have subcategories, like functions, endpoints, and others. For those, we should find a way to be able to communicate both
things: the color of the element used [and] the category, maybe with a label at the end."
Consequence: on the all-endpoints page, every mention of a station element (a model/table, a function, an endpoint, a schema, a
flag, a store, a view, a hook, a route, a module, a provider, an entity, …) is drawn with the station's glyph for its KIND in the
station's KIND colour (KINDCOL); where the kind has subcategories — a function's role, an endpoint's method, a component's class, a
hook's role, a module's class, a provider's class, delivery — a small label at the END names the subcategory in the station's badge
colour (__BADGE_COL). All of it lifted from gabe-universe.html, never retyped (the drift guard of D-040). A mention whose kind the
station does not draw (a setting, a test case, a status) keeps the page's own encoding and says so; the kind mapping is the agent's
proposal where it is not one-to-one.
Revisit if: a kind colour and a subcategory label read as one thing — then the label moves inside the chip's outline.

## D-053 — The endings and the own checks are one table, in the order they happen
Date: 2026-09-25 · Input: his question on the code map ("Can you explain to me the difference between the endings and its own
checks? Does it happen at a different moment … maybe create a stage 0"), the agent's answer, and his reply.
Decision, his: "Build it and also consider the time dimension. Order it in the order that they happen." — "it" being the agent's
proposal: the two lists repeat each other (every own check names the ending it produces; POST /recipe-creation/gustify's 11 own
checks ARE its 11 HANDLER endings), so merge them, and split HANDLER into its real moments instead of a stage 0 (eight of that
endpoint's eleven checks run only after the main call has failed).
Consequence: on the all-endpoints page's code map, "the endings" and "its own checks" become ONE table. Each own check sits on the
row of the ending it produces; a row decided by shared code (the rate limiter, the login check, FastAPI) names who decides it. The
rows run in the order a request meets them, DERIVED from the feed's path chains (never typed), with UNCAUGHT last; "each path's
fate" follows the same order. INPUT splits into reads the body · checks the fields, and HANDLER into checks · after a call failed
(one group per catch). A fact the time order exposes, shown rather than hidden: FastAPI reads the body BEFORE the login check, so
INPUT appears on both sides of GATE — the D-001 spine is a reading order, not always the time order. How the moments and the
check are drawn are the agent's picks, built as options (D-025.2).
Revisit if: a request's real order is not a single line (the moments of two branches read as one sequence and mislead) — then the
table draws the branches side by side.

## D-054 — The moments are a dimension every section can wear: explore a moment × section view, and copy the code map's settings
Date: 2026-09-26 · Input: his message on the D-053 build, with a screenshot of POST /cooking/sessions.
Decision, his: "we have some configuration there, but I don't have a button to copy it. Let's make sure that the code map has a
button to copy it" — and: "are these moments universal or something that we can apply to all the other sections … In the data
effects, in the function structures, in clients, and all the other sections, can we apply the same thing? I think that this is a
very nice dimension to have. That probably will be moved also in the middle panel. Maybe everything can be shown as this kind of
dimension, and we can group them by them and assign columns to each one of these dimensions. Let's explore that option."
Consequence: the code map gets a Copy button for its own settings, and the page's bottom text carries them too. The exploration is
measured first — per block, whether the feed records WHEN each element acts — and then built as a full-width BY MOMENT section on
the all-endpoints page (the agent's call: see it here before it moves into the lab's middle panel): moments in time order × the
timed blocks, a path choice (all paths or one ending — his WHAT × PATH × TIME of 2026-09-17), and the untimed blocks in a band of
their own with the reason. It is the TIME half of that model made finer: the stage spine (D-001) stays the coarse axis, the moments
are its inner grain, derived per endpoint from the code.
Revisit if: a block's elements can only be placed by guessing — then that block stays out of the matrix and the gap is named, never
filled.

## D-055 — BY MOMENT reads as columns of chips; the code map can dim what BY MOMENT already carries; the path row is codes only
Date: 2026-09-26 · Input: his message on the D-054 build, with a screenshot of POST /cooking/sessions.
Decision, his: "this table by moment is wonderful. Definitely, I ordered the moments as columns and the cells as chips." — "in the
code map [I want] a switch where we hide or dim down all the fields that we have in the code map that are already covered in the by
moment table, to see if we are missing something else … address the gaps that we have in the code map to see if we really need them
put in or surfaced in the code map. If so, we can add them, and that may impact the time moment table too." — "compress the path
section, which is using two rows right now. Put only the codes, like 429, 429, 422, 400, all paths, and so on. If I hover over it,
it will tell me the information about it." — "In the column names for the by moment column, in the handler, the important
information to have is the `accept` and the `functioning` boolean. Those two. All the other information … can be encoded in the
hover window."
Consequence: BY MOMENT's defaults are his (moments as columns · cells as chips), marked ruled. The code map gets a switch — show
all · dim · hide — over every element BY MOMENT places, so what is left bright is what has no moment. The path choice is one row of
status codes in time order, the rest in each code's hover. A HANDLER column's header carries two things — read by the agent as the
EXCEPT class caught and the FUNCTION that raised (his words were dictated; his to correct) — the rest in the header's hover. The
gaps (what the universe shows and the code map does not, and what the code map shows with no moment) are evaluated one by one with a
recommendation each; nothing is added before he rules on that list.
Revisit if: dimming hides a field he needs to read while comparing — then dim becomes an outline on the covered elements instead.

## D-056 — The gap list: twelve adds built on the page, the reach fix deferred
Date: 2026-09-26 · Input: the agent's gap evaluation on D-055 (33 rows, one recommendation each) and its recommendation to accept
1–12 (page-only) and defer 13 (generation work).
Decision, his: "agree with your recommendations".
Consequence: built on the all-endpoints page, each where the evaluation placed it — (1) the functions behind the handler by name,
at the call that reaches them · (2) the tests that arrange this endpoint, in Proof, no moment · (3) declared vs undeclared on each
ending · (4) the fate of the writes on a picked path, on the write chips · (5) the race on a unique key, on the flush chip with its
500 · (6) a test that fits several endings rides each, hollow · (7) response headers per ending, in its hover · (8) nested schemas
under the top schema · (9) who fetches it when it is a file or a piece the code map missed, at "the screen sends it" · (10) the
limiter's numbers, the auth scheme and what a case asserts, in the hovers · (11) the handler's signature and docstring, in its
hover · (12) the stream delivery badge on the answer. The twenty rows marked shown another way, not needed or timeless stay as they
are.
Deferred, with its trigger: (13) the reach fix — the map misses imports made inside a function, so UserDietaryProfile, two more
tables and five functions on POST /cooking/sessions have no recorded step — waits until generation work reopens (D-023 lifted);
it changes the forms generators, so it takes the full proof regime, not D-037's.

## D-057 — What BY MOMENT already draws counts as carried; five more facts get a moment
Date: 2026-09-26 · Input: the agent's verified analysis of what hide mode leaves bright on POST /cooking/sessions (34 rows, 29
held, 5 corrected), asked by him: "can we do analysis about info that is not being showed in the moments? some of it might not fit
in there but some might".
Decision, his: "build 1 and 2".
Consequence: (1) the code map's "what BY MOMENT carries" switch counts what BY MOMENT already draws — declared success (the filled
success chip), the alarms undeclared · text-only · shared-status · race-500 (their endings and the raced flush), each path's fate
(the write chips on a picked path), the handler's file (its chip's hover), method and path and the first URL segment (the heading).
(2) five facts get a place: (a) reason-lost — the words the service raises, in the hover of the check that raises them · (b)
reason-collapsed — the client's branch chip after the answer shows the status it reads and what it does · (c) the path row gets one
code per PATH, not per ending, where several paths reach one ending (the replay 201 and the first-run 201) · (d) the functions
behind with no call edge or known by name only, as chips at the call that reaches them, on its paths as an upper bound · (e)
escape-500 — the cause in the 500 chip's hover. The timeless fields (fate tally, step count, behind count, proof rank, the
arranging tests, the entity) stay where they are.

## D-058 — The universe and the gaps panels get the same "what BY MOMENT carries" switch
Date: 2026-09-26 · Input: his message on the D-057 build, with a screenshot of THE GAPS on POST /cooking/sessions.
Decision, his: "I want the same buttons to hide or dim the information that we already put below, but in the Gabe universe, I want
to be able to see in both panels what is already on the by moment table."
Consequence: THE GABE UNIVERSE and THE GAPS panels of ONE ENDPOINT each get the show all · dim · hide switch the code map has
(D-055), over the same join: an element BY MOMENT draws — by its element key, or by name for a name-only chip — is carried; a row
whose elements are all carried is carried whole; a count or text item stays bright unless every member it counts is carried. Each
panel's header counts what BY MOMENT carries and what is left. One switch per panel (the agent's call, his to overturn: dim one
panel while reading another whole). Both copy texts carry the switches.

## D-059 — The reach fix is built now; the twins' code-vs-map coverage audit waits for the elements bar
Date: 2026-09-27 · Input: the agent's explanation of the reach fix (the paths reader sees only a file's top-level imports; gustify
imports its own modules inside 17 functions at 32 places) and its recommendation to do it next.
Decision, his: "do the [reach] fix" — and: "save this other item for when we have figured out the command bar we are designing now
for all elements: map twin all's code against the coverage of the resulting codebase map and Gabe Universe, with that check for the
things we are not putting in the map/universe, classify them by importance/relevance from an architect's pov and evaluate if scan
must be wider or [deeper] to reach some of those gaps … parallel to this session or after we finish our current work and settle in
a new layout for the elements bar in the Gabe Universe diagram".
Consequence: (1) the reach fix — `_a3_paths_read` also reads the imports written inside a function, scoped to that function — is
built as generation code under the FULL proof regime (fixture cases that fire and stay silent, mutants, the forms batteries, an A/B
dry run of the old and new generators on copies of the four targets, id stability, re-blessed baselines, the doctor), not D-037's.
D-023 holds: nothing is written into a twin; the design pages keep gustify @ 05007957 — their feed is rebuilt from a read-only copy
of that commit, and swapped only if the old generators reproduce today's feed from the same copy. (2) the coverage audit is parked
in STATE.md with its trigger: the elements bar's new layout settled — or a parallel session he starts, read-only on the twins.

## D-060 — The reach fix's four follow-ups are built
Date: 2026-09-27 · Input: the four follow-ups the reach fix (D-059) found and did not build, each needing a ruling.
Decision, his: "lets tackle these" — and on the coverage audit file another session wrote: "the coverage audit is in fact the
parallel work, your [decision] was ok".
Consequence, each under the FULL proof regime of D-059 (fixtures that fire and stay silent, mutants, serial batteries, an A/B dry run
on copies of the four targets, re-blessed baselines, the lab feed rebuilt from a copy of gustify @ 05007957, the doctor):
(1) module-level library aliases of ORM verbs (`pg_insert`, `sa_delete`, …) are read as those verbs, like the function-local ones —
the byte rule is lifted for this change on purpose (gustify 2 sites, tier3 23); (2) `reached_by` keeps every route a root takes to a
function, so its path list is the union and no true path reference is dropped (tier3 loses 14 today); (3) the call graph's missing
same-module calls — `_stages` (a plain call, long_prep.py:100), `_label` and `_hold_hours` (inside keyword arguments, :84–85), the
last two not even nodes — are diagnosed first, then fixed in suite code; graft is third-party and stays untouched; (4) the baseline
checker stops reading the board's "on the board N days" text as a real change.

## D-061 — The board's relative dates are counted when the page opens; the helpers stand on their caller's paths; the small items close
Date: 2026-09-27 · Input: the D-060 report's two open calls (BY MOMENT's deep helpers on an upper bound; the board still changing daily)
and its "left open" list.
Decision, his: "let's tackle the two goals … About the board, it still changes daily. If there is a day there, let's make it so that
the dates are kind of absolute in the sense that commits will not change date (because those are commits). Any other date that we
show should be calculated on the fly against today, not recorded hard in the code somewhere when we generate this. It should be
dynamic. No matter if we open the thing today or tomorrow, the calculation will happen at the moment that we open it … It's okay
that we don't show things like yesterday or 2 days ago and only show the distance in days. Also, I would like to tackle the left
open and small items."
Consequence: (1) the board generator writes no wallclock-relative text: a commit's date stays absolute; every other date goes into
the page as an absolute date and the page's own script shows the distance in days when it is opened — "N days", no "yesterday" or
"today" words; the board is byte-stable across days, so the baseline checker's board rule goes if nothing needs it. (2) BY MOMENT
places a function behind the handler on the paths of the caller it hangs under, not on every path of the handler call. (3) the small
items: a project function literally named `delete`/`select` is no ORM verb; functions drawn by rule 2 get their qualified id (the id
changes are listed); the contract arm's idioms and the model arm's guard-use check ask the shared verb rule; map-baseline's git
status runs with GIT_OPTIONAL_LOCKS=0. Generation code takes the full proof (D-059); the page change takes D-037's.

## D-062 — The center's other relative dates count at open; name-joined chips follow their caller; the suite board is rebuilt; the all-endpoints page is audited
Date: 2026-09-27 · Input: the D-061 report's open list and the agent's recommendations 1–3.
Decision, his: "I agree with the recommendations. Let's tackle the still open items with your recommendations. And once we do that,
let's see if we need to update anything else in the all-endpoints HTML file."
Consequence: (1) the "T−N" freshness cells on the center's index and test-corpora pages — and any other date text a center page
computes at build time — are written as absolute dates and counted by the page when it opens (D-061's mechanism, a3-days.js), and
the baseline checker's T−N rule goes if nothing needs it; full proof (D-059). (2) BY MOMENT's name-joined chips (D-057 (d)) stand on
their caller chip's paths, like walk-placed functions (D-061 (2)); the upper-bound line only where the caller carries it. (3) the
suite center's own board, index and test-corpora pages are rebuilt so the page he opens counts at open time. (4) the all-endpoints
page is audited against the current feeds and generators — words, info texts, gap and band reasons, hovers, counts, references to
states since resolved (the reach fix, the deferred item 13, "upper bound", "depth not known") — and every stale item is fixed; the
page change takes D-037's light checks. Accepted by the agent (review F6, his to overturn): a report that used to read "never" or "?"
in a Last-run cell gets ONE NEW badge the first time it is counted — no target has such a report today.

## D-063 — Two proof regimes for generation code: full for what the map says, lighter for how it is shown
Date: 2026-09-27 · Input: his question on why a fix takes 3–5 hours (measured: the reach fix 8.3 h, D-060 4.1 h, D-061 3.2 h — serial
batteries, mutants, four-target A/B, the doctor, review loops) and the agent's proposal.
Decision, his: "yes on lighter regime".
Consequence: a generation change that alters WHAT THE MAP SAYS — ids, nodes, edges, steps, paths, reach, endpoint facts — keeps the
full regime of D-059 (fixtures fire + silent, ≥3 mutants per item, every touched battery, A/B on the four targets, re-blessed
baselines, the doctor). A DISPLAY-SIDE generation change — how a fact is rendered (dates, labels, page scripts, words) — takes the
lighter regime: fixtures fire + silent, 1–2 mutants per item, only the batteries the changed files touch during build, the A/B on
the gustify copy + tier3 only (gastify/keypro when the change touches what they exercise), and small fixes batched with ONE doctor
run at the end. Design pages keep D-037. Runs already launched keep the regime they were briefed with (D-062 stays full).

## D-064 — A function behind drops the paths that leave before it; BY MOMENT ends with a "no moment" column of metadata
Date: 2026-09-28 · Input: the D-062 audit's open overstatement and his look at the all-endpoints page.
Decision, his: "apply the recommendation, and also in all endpoints I think we are missing in the table at the end the [metadata]
which is naturally not associated to any moment, but there could be things like cluster, entity, file and line and so on".
Consequence: (1) a function behind the handler stands only on the paths that reach it — the paths the map shows leaving before it
(a returning fork, a check that fires first) are dropped, the rule checks inside a call already follow (e.g. on POST
/cooking/sessions, assert_recipe_allergen_safe and the chips under it leave the replay 201 and the 404). (2) BY MOMENT's table ends
with a "no moment" column (a last row when moments are rows): per block, the facts that have no moment by nature — the endpoint's
metadata (method and path, entity, cluster, handler file and line, URL segment, signature, docstring, and the like the feeds hold) and
the timeless summaries (the fate tally, the step count, the behind count, the proof rank, the arranging tests, the alarms row); the
NO MOMENT band keeps only what should have a moment but the feed cannot place. The column's placement is the agent's reading of "in
the table at the end", his to correct. Page-only: D-037's light checks.

## D-065 — Journeys enter BY MOMENT: a test's walk across endpoints is the outer time around one request
Date: 2026-09-28 · Input: his question on why the tables show nothing of the Gabe Universe's journeys, and the agent's answer (a
journey is a test that walks across several endpoints; the tables keep only the step it takes here; the D-055 evaluation's "not
needed" was right for the web/e2e groups, wrong for the pytest journeys, whose ordered calls the feed holds — 191 of 306 named
journey rows).
Decision, his: "build A and B".
Consequence: (A) BY MOMENT's Proof row gets each journey's OTHER steps at the outer moments — its earlier requests at "before any
request", its later ones at "after the answer"; this endpoint's own step stays the proof chip at its ending; with a path picked,
only the journeys whose step here ends on that path stay. Two looks, built as options (D-025.2): one chip per journey per side with
the ordered steps in its hover (the agent's pick, dashed) · every step as its own endpoint chip, in order. (B) the "no moment"
column's Proof cell names the journeys that cannot be ordered — the web/e2e groups the tests arm does not read, and tests with no
recorded walk — each with the reason. The D-055 evaluation row "journeys · not needed" is superseded for the pytest journeys.
Page-only: D-037's light checks. Reading the web/e2e reports is generation work, left for later.

## D-066 — His human-reader feedback on the all-endpoints page: fix each item, and name the pattern behind it
Date: 2026-09-30 · Input: his message at the handoff, and his dictated note "API Hover Legend Consolidation" (Wispr Flow,
2026-09-30), read on POST /cooking/sessions, BY MOMENT.
Decision, his: "I took my time to look at it as a human, and I ended up having a lot of feedback about it. The idea is to take
that feedback and work on it, but also identify the patterns, because we reach a point where we created all these endpoints
screens. Probably, for you as a model or machine reading all this information, it was there and well contextualized. … there
are a lot of things that were not obvious for the human reading this. Those things I would like to carry over later to identify
the patterns, so that we try to avoid that in the future. I don't expect that to be perfect, but we can build towards it,
including some of it in the GABE SUITE".
Consequence: every item of the note is logged in `legibility-feedback.md` BEFORE it is fixed — his words verbatim, where on the
page, what a human could not tell, the fix, a pattern tag named from that item's evidence, a status (round 1: 23 items, L-01 …
L-23). Each item is fixed under D-037's light checks; each ruling the note makes goes into this file in the commit that acts on
it (D-025.5); a representation he asks for is built as options with the agent's pick dashed (D-025.2). When the items are
worked, the tags are grouped into patterns — count, example items, why it was clear to the model and not to him — each with a
proposal for how the suite could catch or prevent it, shown on a generated page (D-025.8). Carrying a pattern into the suite is
a meta change: drafted, and nothing lands before his "land it".

## D-067 — One hover per item, in before · checks · gives; what a kind means moves to the row's legend
Date: 2026-09-30 · Input: his note "API Hover Legend Consolidation", legibility-feedback.md L-01, L-02, L-03, L-04, L-22; the hovers
investigation (P1–P5).
Decision, his: "something that repeats always with the same text, that is not something that we should put as a hover. Instead, it
should be something con— consolidated section, like a legend for a table" (L-01) · "we should consolidate in just one hover this whole
icon … the hover … between items contains the different information because they are different items" (L-02) · "both 4, 29 say. The
same, exactly the same … So I don't see the difference between one and the other" (L-03) · "in the row endings, at the beginning we can
have when we hover in top of the ending, we can show the different labels that we manage show" (L-04, the legend's place) · "whatever
dynamic information we have that should give in enough static context to be understandable … the input process and output like okay
initial conditions what are we checking then how are we checking that and then what are we producing" (L-22).
Consequence: (1) BY MOMENT: every chip is ONE hover — the kind label, the status square, the station glyph and the role label inside it
stay drawn (D-052) but no longer hover apart (D-044's precedent); the empty cells lose their native "nothing here" tooltip. (2) An
item's hover is its OWN facts in three parts in the order the code meets them — before (what must hold, what brings the code here) ·
checks (what it checks or does, and where) · gives (what comes out, and what that does) — for every kind BY MOMENT draws: ending,
own guard, deciding branch, catch, rate limiter, login check, table op, save step, function, handler, body, body field, reply, schema,
hook, file, screen, cache write, reason site, in-flight value, switch, piece, middleware, 422 rule, test case, journey. The generator
writes the lines from the feed (`_ae_io.io_of`, the one builder later kinds extend; words mo.io); a part the feed holds nothing for is
left out, never guessed. (3) The two 429s (his L-03) now lead with what makes each itself: the sensitive limit (7 routes, 23 endpoints,
checked at rate_limit.py:117, 20 per 60 seconds) and the global one (every request but /healthz, 79 endpoints, :121, 120 per 60 s); the
build now STOPS when two items of one block at one moment would read the same, naming them (on its first run it stopped on GET /recipes:
C316, C574 and C811 each fit several 400s at one moment whose words are the same — a proof now names where the ending it proves is
produced; C237's four chips on POST /cooking/sessions each name the status and the ending they prove). (4) The row's legend: pointing at a row's name
shows the kinds of item it holds and the labels its chips wear, each cloned as drawn, with what it means and how many are here — his
placement, the default, marked ruled (D-067). (5) Page-wide (D-017): no hover says where the page took its colour or icon ("as the table
draws it", "as the Gabe Universe draws it", the station's card); a table column's label, meaning and rating sit on its head only, with
each stage's meaning on a stage column's head and the findings' order on the dots column's head — a cell, a stage pip, a finding dot says
only its own. (6) THE ENDPOINTS' id cell is one hover; each item of ONE ENDPOINT's code map (a list item, a keyed name, a row of the
endings table) is one hover of its own, so pointing at a name no longer shows the field's words.
Options built (D-025.2): the legend's place — on the row's name (his, ruled, the default) · above the table, one line per row (the
external legend he named as the other option); the hovers' form — labelled lines, top to bottom (the agent's pick, dashed) · one
sentence, the parts joined by arrows. His to pick by seeing. Page-only: D-037's light checks.

## D-068 — BY MOMENT's shape: stages over the moments with the forks bracketed; the endpoint metadata out of the table; each row's head carries its pinned-row columns; the columns widen, hide and fit
Date: 2026-09-30 · Input: his note "API Hover Legend Consolidation", legibility-feedback.md L-05, L-06, L-07, L-20, L-21; the table and
lost-columns investigations.
Decision, his: "We can probably have another header row for principal moments, like the— the core stages, and inside we can put branches
of those stages … we need to have visibility of that" (L-05) · "put it in a different— in another row, separate from the table at the end.
Or at the beginning. With the metadata. And we can put labels on that metadata saying that some data pertains to the proof section, or the
data effects" (L-06) · "Same thing for "overview" and "risk". That is also metadata information" (L-07) · "those are interesting pieces that
I would like to see reflected here somehow" (L-20) · "Click the columns for accommodation … give a little more width … and to also hide
other columns … a button that will force accommodation by minimizing or moving the other columns around" (L-21).
Consequence: (1) his words — a row of stages over the moments; my reading of it — neighbouring moments of one stage share a cell, INPUT is
drawn twice in time order ("1 of 2", "2 of 2", D-053), the handler's own save stands under EFFECTS, the server starting, the screen and
what follows the answer share a cell named "outside the request", and each stage cell counts the endings that leave it. The generator
PROVES the stage of every ending's moment is the stage the pinned row's stages column reads for it. The seven-bar stage mark left the
moment heads. (2) his words — branches visible; my reading — the excepts of ONE try (its catches, grouped by the paths the feed records
through that try) and the moment the handler goes on to when nothing is raised are one fork, under a bracket "one of N" whose hover names
each way; the generator derives it per endpoint and STOPS when a path takes two ways of one fork, or a path through the try takes none
and does not leave inside it (55 tries, 119 ways on the feed). (3) his words — the no-moment column and the Overview and risk row leave the
table; my reading — an ENDPOINT METADATA block inside BY MOMENT, one card per block that has facts, headed by its mark and name, the
Overview first; what sums the endpoint up is drawn with the pinned row's own cell and head word (fate, steps, proven, alarms, behind,
pieces, lacks), what it is as chips; the proof's two counts stand one under the other, each saying what it counts (proven 2/14 — endings;
named 4/11, rank 3–6 of 80 — refusals). "Carried" is unchanged: the proofs read the record (r.mo.nm), not the drawing; the carry words
that said "stands at a moment" or "last column" now say "or in its endpoint metadata". (4) his words — the pinned row's sub-columns
reflected; my reading — each row's head repeats its block's columns of the pinned row with the same head words and this endpoint's values
(a shared column on the row that draws the most of its members — endings on Endings, tables on Data effects, guards and login on Gates
and decisions, reply on Structures; the stages column is the band), a click lights the members BY MOMENT draws and outlines the pinned-row
cell, and every chip's hover ends "counted in: …". Each row's head also carries an options slot for that row alone (for now, "hide this
row"); the table's options stay in the bar, grouped under labels (the table · the items · the columns). (5) his words — widen, hide, a
fitting button; my reading — a click on a head widens its column to what it holds (again gives it back), its × hides it, the bar lists
what is hidden with "show all", "fit to the box" makes the table fit; the state is kept through a resize and a reload, and the copy text
says the columns only when they are not as they open.
Options built (D-025.2), my picks dashed: the header — stages over moments with a bracket over the ways (my pick) · three rows, stage ·
road · moment; saving — under EFFECTS (my pick) · under HANDLER with an empty EFFECTS outline; the metadata — after the table (my pick, his
first words) · before it; a head's click — names whole (my pick) · every item on one line; fit — narrow the rest to strips of counts (my
pick) · wrap into bands. His to pick by seeing. The forks and the stage proof are display-side generation (D-063's lighter regime);
the rest is page-only: D-037's light checks.

## D-069 — Every element says what it is: a gate names its function, its condition and what happens; a function always wears its glyph; the client says what it fetches and which function reads the answer; in-flight values and Standard or specialist get their own look
Date: 2026-09-30 · Input: his note "API Hover Legend Consolidation", legibility-feedback.md L-09, L-10, L-11, L-12 (the R/W colour
only), L-14, L-15, L-16, L-17, L-18; the gates, functions-data, client, inflight-specialist and lost-columns investigations.
Decision, his: "if we have different gates and decisions, we should show the function method. Of the place where they are being
called … ideally a function with a function role. It's okay if the functions gets repeated" (L-09) · "we will most likely mutate that
to have a chain of functions. With the actual gates and decisions, like the flag or the condition that they are evaluating. And then
… the effect of that … we should encode that with some color" (L-10) · "can we also put some roles in the gates and decisions
themselves? I'm not sure about this" (L-11) · "Those two, if they are functions, they should be given a function, icon, and a role.
And I would like to know why we haven't done that" (L-14) · "the hook is kind of the frontend function … it's a fetcher. But what is
fetching and from where?" (L-15) · "Why do they trigger? In which context? A function I gave what is happening there" (L-16) ·
"I would like to give it an appropriate icon to that row … surface what we are affecting" (L-17) · "let's give it an icon also … I'm
not sure what what are we representing here … maybe can be merged with gates and decisions … tell me about that" (L-18).
Consequence (his asks, built; how each is drawn is my reading): (1) every gate and switch names the function it runs in — the
function whose raise or refusal the feed records at a check's line, a fork's and a catch's own function, the middleware a rate limit
runs in (RateLimitMiddleware, the station's middleware node, glyph, no role: the station draws no function node for its dispatch) —
as a station element with its glyph and role (D-052); the build STOPS when a gate runs in no function the feed names or a check is
recorded in two (704 gates and switches: 523 in a function, 181 in a middleware). (2) Each gate is a chain: its host, its condition
(a catch's "except …"; a fork's last arm "otherwise"), then what happens — the ending's status (a click lights it) or "returns" ·
"passes the error on" · "goes on" · "decides" · "can end at" (the TokenVerifier binding: either choice ends the same). (3) A function
always wears the function glyph, a name the feeds join to no function too; its role where a source knows it — the station's, the
lab's walk, then the station's own rule on the feed's own facts (accessor when the forms feed records a read or write in its body;
gate by `_a3_graft._is_gate_name`, read, never retyped; caller and pure never said here); with no role it wears glyph and name, and
its hover says what it does (where it is defined, the tables it touches, the in-flight value it reads: get_idempotency_key "reads
idempotency_key, set by IdempotencyMiddleware (idempotency.py:25)"). Why some have no role, answered for him here, not on the page
(D-017): the code map reads ten folders of apps/api; reference/, middleware/, i18n/, net/, streaming/ and config.py are not among
them, so the station draws no node for their functions. A class the handler builds (36: ActiveCookingResponse, RecipeDemand …) wears
its schema's or model's glyph, its function key second; the name index reads the forms feed's call rows (equipment_codes gains its
key). (4) BY MOMENT's R and W letters wear the code map's colours (read green, write orange). (5) The refresh chip names its trigger
("useStartCooking · on success · refresh ["cooking"]") and, one line each, the hooks whose saved answers it throws away and the GET each
sends again (useActiveCooking → GET /cooking/active, useRemindersDue → GET /cooking/reminders/due, from each query's own
invalidated_by); its hover names each reply, the tables it reads, and the tables this request wrote that it reads. (6) The client's
branches stand under the function they sit in (describeStartCookingError, the function glyph, no role: the station draws no node for
it), with the way the error comes (from useCookingLoopActions, error handed over at lines 303, 386, in RecipeBrowseContainer — the
feed's origins, each hop resolved to the frontend piece the c4 graph spans over its line); each line leads with its verb ("reads 409
×2 → “cooking.error.start_concurrent_cap”"), the reason-collapsed alarm where the feed flags it; an "any other status" line holds the
endings no branch compares (its does is not recorded — a feed gap, D-023); the hover title no longer ends in the feed's word "none".
The send cell reads in tap order: RecipeBrowseContainer → useCookingLoopActions (orchestrator, "sends it at 293, 382") →
useStartCooking; useStartCooking's hover says what it sends, that a failed send is not tried again, and where an error goes. (7) An
in-flight value's face is its kind's glyph in the row's one hue, its name, its type, its kind in plain words at its end ("from a
dependency", "setting at start", "built at start", "on the request"; a lock's kind is "held") and its lifetime in the pinned row's
words (request · server); a value the server keeps is filled, one that goes with the answer outlined, an unknown one dashed. (8) Each
row's head hover says the question the row answers (Gates and decisions, In-flight state, Standard or specialist). His L-18 question,
answered: the row asks "is this endpoint built like the others, and what is unusual about it?" — its switches are set by the server's
settings (79 of 80 endpoints carry the same binding and flag), its pieces are counted against the 80 endpoints (norm ≥ 9 in 10, rare
≤ 1 in 10); only the switches decide something along the way, so the merge is built as options. A rare piece says how rare it is
("6 of 80"). Every number above is the feed's; the build line says them (D-069 ·).
Options built (D-025.2), my picks dashed, each in its row's options slot (D-068): the gates — function a head, its gates under it (my
pick, B) · one chain per gate (A) · function · condition · effect side by side (C); the effect — the ending's colour with its stage lit
on a small spine (my pick, e1) · a band in a colour per stage (e2, a stage palette of mine); gate icons — an icon per kind (my pick, the
page's own glyphs: a gauge, a shield, a split, a reply, a sliders mark for a switch; their legend line says "my proposal: the station
draws no node for this") · one gate icon (a diamond) · none; gate roles — where it decides (my pick, R2: app-wide · at login · in a
dependency · in the handler · inside a call) · what it does (R1: refuses · translates · routes · passes on · swallows) · what a check
guards (R3: bad input · not found · conflict …) · none; function marks (lost-columns P2) — what it decides and touches: the statuses its
own code decides, R/W per table, the login check's own tables hollow (my pick) · name and role only; standard or specialist — split into
the gates (my pick, M1: a switch beside what it switches, "set by settings"; a rare piece a label on the item it names, "rare · 6 of 80",
a click lights the piece; its pieces and lacks stay in the endpoint metadata) · merged into the gates as they are (M2) · kept as its
row, in lanes "set by settings" and "rare here" (M3). The row marks: In-flight state an hourglass in its hue, Standard or specialist a
puzzle — my picks, dashed; timer and activity were the other candidates for In-flight, a star and a fingerprint for Standard or
specialist; the lab's section map keeps its no-page mark until he rules (D-036). My proposal for the review page: the pinned row's
"screen" head counts the hook that sends the request, not a screen — rename it "sends it" (lost-columns P3); his word stays until he
rules. Not built here: the data-effects connector diagram and the in-flight lifelines (C2), the bench (L-23). Feed gaps left as they
are (D-023, generation work): start_session's raise at services/cooking.py:129 is not joined to its 404 (its effect reads "not
recorded"), assert_recipe_allergen_safe's raise is not joined to this endpoint, the fall-through branch records no does, the via hops
carry no function names, and the code map does not read apps/api/middleware/ or reference/. Display-side generation (D-063's lighter
regime) and page-only: D-037's light checks.

## D-070 — What is affected, drawn across the moments: Data effects as a map of functions and tables; each in-flight value as a lifeline
Date: 2026-09-30 · Input: his note "API Hover Legend Consolidation", legibility-feedback.md L-12 and L-17; the functions-data (P-L12b)
and inflight-specialist (P3) investigations.
Decision, his: "put functions on the— in a block. In different blocks the functions on the left. And in the right the tables. And have
sort of a mind map that gives you the relationship between the functions and the tables. Where the connectors will describe the kind
of operation … In data effects we want to say, okay, we are affecting these tables, but how? With what function?" (L-12) · "inflight
state is basically some sort of temporary flag that we store or something like that, right, that will affect something. So the idea
here is visualize or surface what we are affecting. Um, So I would like to dig deeper on that to see possibilities on what we could
represent on that inflight state." (L-17)
Consequence (his asks, built; how each is drawn is my reading): (1) Data effects as connectors (his L-12): the generator turns the row's
placed chips into one record per endpoint (`_ae_rel.data_links`) — the functions in the order they first touch data, the tables in the
order they are first touched, each function → table its reads and writes in time order, a step with no table of its own (a flush, a
savepoint) a tick on the function's last write before it, a commit or rollback a rule naming who commits, the race on the link it breaks
— and PROVES it draws exactly the row's chips, each once, each at a moment one of its paths passes (feed-wide: 744 links, 1,000 reads
and writes, 138 links that read and then write, 179 ticks, 136 rules, 2 races). His colours, read as "write red, read green": the page's
own read green and write orange (red is the station's accessor label beside the function; amber its gate label); a function that reads
a table and then writes it gets both lines, green above orange, in that order. The path picker dims what a path does not run. (2) Each
in-flight value's lifeline (his L-17): the moment it is set, every moment that reads it (a middleware's read at the edge, a
dependency's in the dependencies, the handler's on its line or on the call its read hangs under — a line between two runs goes on into
the next), what each read can decide (an ending checked or produced at that very line, a rate limit checked there, the Idempotency-Key's
400 and its get-or-create claim on cooking_sessions), and when it dies — with the answer (on a picked path, where that path's answer
leaves) or kept by the server past it. PROVEN in the generator: a value is never read before it is set; an ending a read decides leaves
at or after the read, on one of its paths; a path that leaves inside a moment before a read there is not on that read (the 409 at the
checks leaves at cooking.py:125, before the key is read at :126 — 60 such dot-paths feed-wide); the claim is the placed write of the
claimed table. Values set together by one owner, read at the same moments and dying alike fold into one lane that opens (the seven
rate-limit values: "rate limiter · 7"; 80 folds, 446 values; 696 lanes, 701 read dots). 49 of the lanes' reads stand at no moment the
page can name; each is said on its lane's end ("also read at …").
Options built (D-025.2), my picks dashed, each in its row's options slot (D-068): Data effects — chips (as before) · a small map per
moment, inside each cell · one map for the endpoint, full width under the Data effects row (my pick, P-L12b's B; with moments as rows
it stands under the table); In-flight values — chips where set (as before) · a lifeline each (my pick, P3's A; with moments as rows,
each lane a rail down the cell) · echoes where read (P3's B). The Data effects row's head now says its question ("Which function reads or
writes which table, when, and is the write saved?"); the row legend names the new marks (a read's dot, the cross at the answer, the
arrow past it, the fold, the map's lines, ticks, rules and race). His to pick by seeing. Display-side generation (D-063's lighter
regime) and page-only: D-037's light checks.

## D-071 — The examples bench: one example of every kind of element, a column each, its controls below it
Date: 2026-09-30 · Input: his note 'API Hover Legend Consolidation', legibility-feedback.md L-23 (with L-08, L-13, L-11).
Decision, his: "I want a section where we put an example that we can change like let's say an example of a table an example
of a schema example of uh a test example of how we represent a function and so on … let's do for endings too … it will be
different columns one by other one by one throughout. The width of the page … each column will contain the title with the
selector of the element that we are showing … and if they have roles also the role to look for filter for roles then the the
representation itself of the element we already have defined that for the tables so we can pick it up … and after that we will
put the controls … where we can drag and drop the different elements that we show inside uh show show them or not size color";
for tests (L-08): "the data structures, the functions, the models … the gates and decisions … in-flight states … what is being
tested"; for functions (L-13): "with a little bit more of detail. And in blocks".
Consequence: a section EXAMPLES (`sec-ex`) stands between ONE ENDPOINT and BY MOMENT and follows the endpoint the table has open.
His words decide: the section and its place; one column per kind in his order (ending · table · schema · function · test ·
gate or decision · client hook · in-flight value), each a title, a selector with a role filter, the element drawn, and below
it the controls — the parts dragged between the lines or out of the block, their size, the colours — and a copy button; the
table's look is his DATA line (D-027), lifted from the lab and proven word for word by the build against probe-eplab.mjs.
The agent's picks: every kind is drawn in the lab's block anatomy (title lines with a left and a right side → a strip of
marks → a list a click opens → ONE hover in · does · out, L-22); the schema and the function boot on the lab's own looks (its
SCHCFG and FNCFG, not ruled); the ending, test, gate, hook and in-flight parts, lines and sizes are mine (dashed). The test
block (L-08) opens on the ordered chain its request runs through here — request → checks passed → branch → functions → tables
(saved or not) → ending — and says what the test does not tell (the body, header values a fixture sets, which of n ways to a
status it takes, what one step hands the next, checks inside a loop) as facts about the test. The gate column's role filter
(L-11) reads nine roles from the feed's own groups (rate limiter · login scheme · login check · field rule · own check · check
one call down · branch that picks the answer · catch that translates · switch), each block naming the function it runs in
with its role (L-09) and its effect (L-10). Options built (D-025.2), my pick first: the columns — one row across the page
(sideways when narrower) · wrapped rows · an upper and a lower row; the element lit elsewhere — the column follows it · stays;
per column, which elements — this endpoint · every endpoint (an element not on the open endpoint is drawn as on the first
endpoint that has it; the role filter then counts every role it has anywhere); hiding a part — dragged into "not drawn" (the
lab's on/off picks are not repeated). A kind whose arm the feed lacks says absent. Not built: EX-5, the bench's looks drawn in
BY MOMENT's chips (one hover per chip, L-02) — trigger: he rules a kind's look; that look then becomes the words file's default
("ruled") and a BY MOMENT cell option "blocks from the bench" is built and decided by seeing. Page-only: D-037's light checks.

## D-072 — The review pages: more width, icons with one legend, a spoken summary at the start of each section
Date: 2026-10-01 · Input: his message after reading legibility-review.html (legibility-feedback.md L-24..L-26)
Decision, his: "I have been looking at the page. It's very dense. We can use more width to better accommodate the tables. There are
some rows that might benefit from this and end up in one row only. The status column, for example, in the first table on the What
Round 1B Left, is using two rows. It can change to just one. Can we also use more encoding using icons and summarize things? At the
beginning of each set of tables, I would like a summary that I can copy and paste and read out loud in a chat that I have dedicated
to reading out loud your messages."
Consequence (his asks, built; how each is drawn is my reading; the listen button is my proposal): (1) Width (L-24): the page's column
stays centred and takes the screen, min(96vw, 1800px), so 1800 px at 1920 and 1536 at 1600, and every table spans it. A table's
columns are of two kinds: a short value (an id, a count, a status, a kind, a verdict, a mark) never wraps, a prose column takes the
width that is left. The status of a What round 1b left row is now two marks on one line, and an item card's keys no longer wrap.
The probe measures it at 1920 and at 1600: 779 cells of short-value columns in 28 tables, none taller than one line, no table wider
than its box, no sideways scroll; the page still reflows at 390. (2) Icons (L-25): 39 inline-svg marks (Lucide geometry, the
gabe-artifact kit's own; legibility-review.icons.json, geometry only, no words) for fixed, partly fixed, left, open, yours to
rule, my pick, yours, ruled, built, waiting on your pick, question answered, logged, the three kinds of open row, how a measure
moved and what a question is about; and one mark of its own for each of the 10 patterns (the build stops on a pattern with none or
two sharing one), drawn on cards, chips and tables. The words stand once, in a legend under the page's head (7 groups, the patterns
last), and in each mark's hover; a table cell shows the mark and its number. Prose counts became stacked bars (fixed, partly, left,
yours to rule) per item, pattern and question, and five overview tables open Your items, The patterns, Your calls, Your questions
and What round 1b left. (3) Spoken summary (L-26): each of the 8 sections opens with 3 to 6 sentences in plain words, an item or a
pattern by its name and never an id, a path, a symbol or code, with a "copy to read aloud" button whose copied text is the text
shown; "copy every summary" at the top copies all 8 in page order, each headed by its section's name. The summaries are GENERATED:
the words file holds sentence templates, the generator fills every number from the data, and the build stops on an id, a path, a
symbol, a quote, a {token} left in, or a sentence count outside 3 to 6. (4) My proposal, drawn dashed because you did not ask for
it: a listen / stop button beside each copy button, and one for every summary, using the browser's own speech (free, nothing sent
anywhere, works in Windows Chrome). It prefers an English voice named Natural or Google, reads sentence by sentence, has one speed
control (slower, normal, faster) the browser remembers, and hides where the browser has no speech. The round-2 items (L-24..L-26)
sit as the last 3 cards of Your items, built and not yet reviewed, and wear no pattern (patterns.json is round 1's record). The
page's work head counts the reviewed work and no longer the two logs (the ledger and this file), which are written in the same
commit as the page and could never name their own commit. Page-only: D-037's light checks (generator --check, the probe once: 42
passed, a picture of each section's top at 1920 and at 1600).

## D-073 — A voice lab: one text read by every voice, every setting tunable, one copy button
Date: 2026-10-01 · Input: his message after the text-to-speech exploration (D-072).
Decision, his: "I would like to dedicate one iteration to creating an artifact, maybe dedicated to just voices, different kinds of voices
in a given text, with things that I can tune out, like options, if it's possible. I can decide on the voice with a copy button, so I end
up copying back the configuration that I want for the voices."
Consequence: a voice lab page in `legibility/voices/`: a text he can edit (it opens on the review page's spoken summaries); every voice
his browser offers, played live, with its settings tunable (voice, speed, pitch, volume, the pauses between sentences and between
sections, whether section names are read); the free local voices (Piper) rendered on this machine as samples at three speeds; what
ElevenLabs and Kokoro would need, said plainly; one copy button that writes his configuration as a line to paste back. The pick is kept
in one saved voice setting (`gabe:voice:v1`) that the review page reads too. The defaults are the agent's picks, dashed (D-025.2); his
pasted configuration becomes the ruled default. Published as a private Artifact when built.

## D-074 — While a voice plays, the review page's contents bar freezes at the top and steers the reading
Date: 2026-10-01 · Input: his message, logged as legibility-feedback.md L-27.
Decision, his: "when we put a voice, I would like it so that when I scroll down, the header navigation bar gets frozen on the top section.
That way, I can stop or skip to a later section of the transcript, and it will also take me to that section on the page."
Consequence: on the review page, while a voice plays the contents bar sticks to the top with play/pause, stop, the previous and next
section and the sections themselves, the one being read lit; a skip moves the reading AND scrolls the page there. "Only while a voice
plays" is his reading and the default; "always" is an option (the agent's, dashed). The page reads the saved voice setting the voice lab
writes (D-073). The voice lab uses the same bar.

## D-075 — His voice: Google UK English Female, speed 1.15 — the default for every page that reads aloud
Date: 2026-10-01 · Input: the line he copied from the voice lab (D-073).
Decision, his: "this is my pick VOICE · engine browser · voice Google UK English Female · lang en-GB · speed 1.15 · pitch 1.0 · volume
1.0 · pause between sentences 250 ms · between sections 900 ms · section names read · yours: voice, speed, pitch, pause between sentences
· still my pick: volume, pause between sections, section names"
Consequence: one file, `legibility/voices/voice.ruled.json`, holds the pick, and both page builders read it. RULED (his): voice Google UK
English Female (en-GB) · speed 1.15 · pitch 1.0 · pause between sentences 250 ms. Still the agent's picks, at the same values (his line
says so; a "my pick" is never a ruling): volume 1.0 · pause between sections 900 ms · section names read. The voice lab opens on it with
his four values filled ("yours") and "back to the default" returns to it; the review page reads in his voice when the browser holds no
saved setting (before, it had no pause and speed 1). His voice is one of Chrome's online Google voices: where it is missing (Edge, another
browser) the pages fall back to a British Google voice, then an English Natural or Google voice, then the browser's default, and say so.

## D-076 — The player bar shows all the time on pages that read aloud; every future artifact gets it
Date: 2026-10-01 · Input: his two messages after D-075, logged as legibility-feedback.md L-28.
Decision, his: "when we scroll down, we still show the bar with the reproduction of the audio and some hashtags or markers to transport
to the different sections of the artifact page. This is especially where we have to make some decisions and change the audio that we
are reproducing. Also, I would like to save this for any future artifact that we create, especially with the GabeArtifact skill." —
then, having played it: "I just started reproducing the audio, and the bar appeared, and it's perfect. The only thing is that I would
like to see that bar all the time on this kind of artifacts."
Consequence: (1) the bar as built (D-074: play/pause, stop, previous and next, the section chips that move the reading and the page, the
speed) is kept as it is; its default becomes "always" — his ruling, on the review page and on the voice lab — and D-074's "only while a
voice plays" becomes the other option. No decision markers are added: his second message says the bar is right as it stands. (2) "save
this for any future artifact": recorded as his standing preference at once; the gabe-artifact change (the read-aloud bar + the spoken
summary rules as a reusable part) is a suite change, so it is drafted first and lands on his "land it" (iterate-before-implement).
Reversed 2026-10-09 (the suite reset, ledger item 4; his "items 2 and 4 looks good" on the draft): a page is plain by default, with no
bar, no spoken summaries and no audio. A narrated page is built only when he says the word narrated, and the read-aloud bar is added only
when he asks for read-aloud; pages that already carry the bar keep it. The digit ban now covers only what is spoken: a recorded script
writes a number as a pair, [[n:shown|spoken]], so the page shows the digits and the voice says the words (gabe-artifact 1.8.0).

## D-077 — The bar's menu nests by section; every decision gets its own spoken summary and a plain line
Date: 2026-10-01 · Input: his message after D-076, logged as legibility-feedback.md L-29.
Decision, his: "I would like to have a more indented way, like with dropdowns, maybe by sections, because I also want to implement
summaries, especially in the parts where we have to make decisions, including some explanation using gabe-lens plain."
Consequence: on the review page the bar's section chips become dropdowns, each listing its decision points indented under it (the looks
to pick, the proposals, each pattern's land-it choices, the L-19 recommendation); a section with no decision stays a plain chip. Each
decision gets a short spoken summary (what it decides, its options and what each sets in motion, my pick, his pick when made — generated
from the page's data) and one sentence in the gabe-lens plain voice saying what it means for him; picking a decision scrolls the page
there and moves the reading to it. Scoping the summaries to decision points is the agent's reading of "especially in the parts where we
have to make decisions", his to widen. The read-aloud draft for gabe-artifact (D-076) takes the same nested shape.

## D-078 — Every decision shows an example and its impact; every icon's hover follows this round's hover rules
Date: 2026-10-02 · Input: his dictated message after D-077, logged as legibility-feedback.md L-30 (the "read as" line is the agent's
reading of the dictation, his to correct).
Decision, his: "include examples a d impact on the desición items and for icons use the rules we identified to.pjt text to show about the
icons when we hover them"
Consequence: (1) each of the 53 decision cards (and its spoken summary) gains an EXAMPLE — one concrete case from the real page (POST
/cooking/sessions on the frozen feed) of what the choice is about — and the IMPACT of each option: what changes on the page, for him, or in
the suite if he picks it, generated from the page's data where the data holds it and authored with tokens where it does not. (2) every
icon on the review page gets a hover written by the rules this round named (D-067, D-009, D-017, the patterns P1/P2/P7): one hover per item
(an icon inside an item adds to that item's one hover; a standalone icon is its own item); the hover says the item's own fact in plain
words, in before · checks · gives order where it fits; what a kind of icon means is said once, in the legend; a control's hover is very
short (a verb and its object); no word about the page or the map. The read-aloud draft (D-076) takes the example and impact fields too.

## D-079 — Every pattern and decision opens with the pain, a gabe-lens analogy, and the cost of solving it
Date: 2026-10-02 · Input: his message after D-078, logged as legibility-feedback.md L-31.
Decision, his: "The explanations used and read aloud in each one of the items on the patterns or the places where I need to make decisions
are still too cryptic for me and difficult to follow. Can you use more analogies powered by the Gabe Lens? Especially, I would like to know
the pain that we are trying to solve and the cost of solving it."
Consequence: on the review page each of the 10 patterns and the 53 decisions gets, before anything else, written in his calibrated suit
(Sequential-Procedural, ~/.claude/gabe-lens-profile.md): THE PAIN — what goes wrong for him today, as a step that fails, with the real case
and its count; ONE ANALOGY — a process he knows (a recipe, an assembly line, a protocol), with where it stops; THE COST — what solving it
takes (work, his time, run time, what it adds or bends) and what not solving it costs; a ONE-LINE HANDLE. The patterns also get the suit's
box, DOES / DOES NOT / DECIDES WHEN. They are read aloud in that order, before the options. Numbers are generated; the words are authored with
the gabe-lens method and checked for jargon.

## D-080 — The decision and situation blocks wear icons and visual encodings; each icon's hover explains it
Date: 2026-10-02 · Input: his message during the D-079 build, logged as legibility-feedback.md L-32.
Decision, his: "in all these blocks where we are trying to communicate something that needs to be decided or a situation, let's use more
icons and more visual encoding of the meaning that we are trying to communicate. Remember that the icons, when we hover on top of them,
should give a little explanation of what they are trying to communicate."
Consequence: built in the same pass as D-079: the pain gets an icon and a meter of its real size; the analogy an icon for its kind of
process; the cost a small/medium/large meter beside the "if not" mark, a cost-versus-pain balance where it fits; the handle a pin; a
pattern's steps become numbered chips joined by arrows with the failing step marked; its box reads as does / does not / decides-when marks;
each option's impact is marked as a gain, a cost or neutral. Every icon's hover says what it communicates there (D-078's rules: one hover
per item, the item's own fact, a kind's meaning once in the legend, controls a verb and its object). Sizes come from the page's data.

## D-081 — His review of round 1: the looks he ruled, the suite proposals he lands, the ones he changes or defers
Date: 2026-10-02 · Input: his REVIEW text from legibility-review.html (head "REVIEW · legibility r1 · 8d02cb1a · gustify @05007957 ·
7bb7b1b", "41 yours · 12 left as my pick"). A line "my pick, not ruled" is NOT a ruling and stays my pick.
Decision, his (each line as he gave it):
- LOOKS RULED (all-endpoints.html): legend on the row's name (already D-067) · hovers as labelled lines · metadata after the table · a head's
  click puts every item on one line (over my "names whole") · fit wraps into bands (over my "narrow the rest") · heads ride under the pinned
  row · gates as the function with its gates under it · the effect in the ending's colour with its stage lit · an icon per gate kind · gate
  roles "where it decides" · function marks "what it decides and touches" · standard or specialist split into the gates · data effects as a
  small map per moment (over my "one map for the endpoint") · the page's colours for writes · a test's earlier requests get their own moment
  · in-flight values as a lifeline each · bench columns as an upper and a lower row (over my "one row") · a click elsewhere: follow it ·
  bench scope: this endpoint · open fitted when it is wider than the box (R-11) · player: the bar always (D-076), follow the reading on.
- STILL MY PICK, NOT RULED: the header (stages over moments) and saving (under EFFECTS) — "I can't see the difference … in the screenshots,
  they show the same thing"; every bench kind's look except the table's (D-027); F24 (rename "screen"), the L-19 Security recommendation and
  EX-5 — "I will need a better depiction of what would happen on the different options on this. I don't get what is happening here";
  after a decision: stop there.
- SUITE PROPOSALS — LAND IT: A1 (the legibility audit) · P1.1 · P1.2 · P2.2 · P3.1 · P4.1 · P4.2 · P5.2 · P7.1 · P7.2 · P8.1 · P8.2 · P9.1 ·
  P10.1 · P10.2.
- CHANGE IT: P3.2 — "For new kinds of elements, the idea is not to create them dynamically … put them with a generic label, like 'unknown'
  maybe, and then be able to check all the unknowns … a skill or tool to evaluate which ones deserve to be considered included in the kinds";
  P2.1 — "I would like to be able to produce a better corpus that has these rules embedded, rather than generating something, then correcting
  everything … label different parts, such as hovers related to endings, databases, schemas, functions … and then check those dynamically …
  one final pass, something like that, but I don't want to have n passes by the n points of view".
- NOT YET: P5.1 — "too much for now … we might end up solving this during the consolidation of our navigation bar … a very shallow version,
  like a very quick check or a use case"; P6.1 and P6.2 — "Our work should lean more toward how to structure the data better instead of trying
  to identify confusion among different definitions … I prefer to focus on encoding, structuring, grouping, movement, coloring, shapes, icons".
- On P1.1 he adds: "we can repeat some information in the hover, but only a small part … if they are going to contain similar content, it
  should be a label or a very short note … The majority of the hover information should be used for the content that is actually changing …
  if we have to explain something complicated regarding the label or the concept … put it in a separate appendix, like in the legend section".
Consequence: (1) the ruled looks become the pages' defaults, marked ruled; (2) the landed proposals are carried into the suite (skills,
references, the audit tool with its battery, the execution contract, the page generators' build checks), each with fixtures that fire and
stay silent, install and a clean doctor; (3) P3.2 and P2.1 are redrafted to his words and shown again before they land; (4) P5.1, P6.1 and
P6.2 wait — trigger: the navigation bar's consolidation; P5.1 may become a shallow quick check then; (5) his other notes are logged as
legibility items L-33 … L-39 and worked: the frontend lab's hover format for every hover (L-33), the identical pictures (L-34), clearer
depictions of unclear options (L-35), a simpler bench (L-36), a resizable widened column (L-37), sliding a wide table with Shift and the wheel
(L-38), and dedicated bench sections for the gate card, the stage encoding, gate roles, function marks, the standard-or-specialist split and
the metadata layouts (L-39, a later design pass — trigger: this pass lands).

## D-082 — The pending choices are already gathered: the dashed circles in the bar's menu (no new section)
Date: 2026-10-02 · Input: his message after the round-3 page pass, logged as legibility-feedback.md L-40, and his follow-up with a screenshot
of the "Your calls" menu.
Decision, his: "On the legibility review, can I get a section or a button for the pending decisions where we updated the content for me to make
the decision?" — then: "Seems like I can't see them in the circles that are not with the checkmark in this table, right? If that is the case,
just tell me, and I will go through them."
Consequence: confirmed — in the bar's menu every dashed circle is a choice still waiting on him and the count on the "Your calls" chip (12) is
exactly those: the header, saving, the seven bench kind looks, F24, L-19, EX-5 (the "after a decision" option sits in the bar's player
options). He goes through them from there; no "decide now" section is built. His round-1 review text is kept as a record
(`legibility/review-r1.his.txt`) for when a page has to know what still waits on him.

## D-083 — A card's layout is decided on the all-endpoints bench, not on the review page
Date: 2026-10-02 · Input: his message after D-082 ("eligibility review" read as the legibility review — dictation).
Decision, his: "all the decisions that are related to the layout of any card for any element, let's leave them to be determined in the All
Endpoints screen, where we have these cards. I will do the modification there and will let you know about the configuration that we should
follow … we can defer these decisions on the eligibility review for now, pending a decision about those elements in the All Endpoints section,
which is after we finish with this one. For example, for each card, the decision should be made in the All Endpoints, not here in the
legibility".
Consequence: on the review page the pending card-layout choices — the seven bench kind looks (ending, schema, function, test, gate or decision,
client hook, in-flight value) and EX-5 (the bench's looks in the table's chips) — are marked DEFERRED, decided on the all-endpoints bench; they
leave the count of choices waiting on him and the copy text says where they will be decided. Still pending on the review page: the header and
saving (the table's layout), F24 and L-19. Trigger to take them up: the legibility work is finished; he then configures the cards on the
all-endpoints bench and pastes the configuration (the bench's copy lines), which becomes the ruled default. His card rulings in D-081 stand,
and their refinement joins the same bench work (L-39). The agent's sorting of which choices are card layouts is his to correct.

## D-084 — His second paste of round 1: the header, saving, F24 and L-19 ruled; Security becomes a ninth row
Date: 2026-10-02 · Input: his REVIEW text from the review page (head `bff9244a`), kept as `legibility/review-r1b.his.txt`.
Decision, his: the header stays **stages over moments** and saving stays **under EFFECTS** (both "yours, same as my pick"); the pinned row's
Client column is renamed **"sends it"** (F24); L-19 is **G2 · a ninth row, Security**, over my pick G1 — "9th row because security might grow in
the future." His other lines repeat D-067 · D-076 · D-081 · D-083 unchanged. `pl.after` (what the player does after a decision) stays "my pick,
not ruled" — open.
Reading: every note on his lines except L-19's is the text of his round-1 notes, word for word (the page keeps a note in his browser), so they
are read as carried — already logged as L-33 … L-39 and the D-081 redrafts — not as new feedback. If a note is new (the header and saving
pictures still showing him no difference), he says so and it is logged.
Consequence: on all-endpoints.html the Client head reads "sends it" on the pinned row, on BY MOMENT's Client head and in every hover that names
the column; BY MOMENT gains a ninth row, **Security**, after Gates and decisions. Its home facts — the app-wide middleware in run order, the two
switches that turn a check on, the CORS allowed origins and the secrets read on the path (the last two read from the feed's settings, "not
recorded" where the feed lacks them) — sit in the Security row in full. The security facts that already live in other rows (the 401 and 429
endings, the limiters, the users row the login adds, the login check, the repeat key) are a choice made alone, so it is built as options
(D-025.2): **a short mark in Security that points to its home row** (my pick, dashed) or **moved into Security**. The review page reads both
records in order, so a fresh page shows these four ruled.
Revisit if: a security fact appears on another endpoint that fits neither the home facts nor the marked ones — it is added to the row's roster
by name, never by guess.

## D-085 — Swaps deleted; the read-aloud bar lands; my recommended picks become his; "go" on the queue
Date: 2026-10-02 · Input: his message "I confirm delete the old swaps. also land it use recommended approach on pending esicion. go"
("esicion" read as "decision" — dictation).
Decision, his: (1) the two old WSL swap files in Windows Temp are deleted (done: `1E706178…` 4.57 GB, `3A761F6D…` 0.88 GB; the live
`5C520C0D…` kept; C: 49 → 54 GB free). (2) **Land it** — the read-aloud bar (D-076 … D-078, draft `legibility/drafts/gabe-artifact-read-aloud/`)
lands in the gabe-artifact skill, under the full proof regime for suite code; the draft's eleven open choices take the draft's picks (its
README, "Open choices"). (3) **The recommended approach on the pending decisions**: the Security look is **marks to their home row**
(`mo.secmv`), the player's after-a-decision is **stop there** (`pl.after`). (4) **Go** on the queue: P4.1 · P8.1 · P10.1, the P3.2 and P2.1
redrafts, L-33, L-39.
Reading: "use recommended approach" is read as covering the choices that carried a recommendation when he wrote it. The rate limit middleware
standing twice in the Security row had none yet, so it is built as an option — **merged** (the switch nests inside its numbered middleware;
my pick, dashed) or **apart** — and stays his.
How the queue is built — his P2.1 note (D-081) governs it: *"produce a better corpus that has these rules embedded, rather than generating
something, then correcting everything … label different parts, such as hovers related to endings, databases, schemas, functions … and then
check those dynamically … one final pass, something like that, but I don't want to have n passes."* So P4.1 (both ends of a relation), P8.1
(a count's label from its own definition; state words) and P10.1 (a standing rule gets a check on a running rail) are built as checks AT
EMISSION over labelled hovers — every hover is made by one emitter that knows its element's kind, and the rules for that kind run as it is
made — not as passes over a finished page; the audit A1 stays the one final pass. L-33's card (the endpoint lab's hover format, its origin
traced first) is that emitter's one output. P2.1 and P3.2 are redrafted to his words and shown for a new "land it" (P3.2's note: an unknown
kind gets the generic label "unknown", accumulated and judged in batches by a tool, never labelled live). L-39's bench sections follow, on
the same emitter.
Revisit if: a rule cannot be checked at emission (it needs the whole page, like twins across sections) — it stays in the audit, by name.

## D-086 — Lean testing and a disk that is not rewritten: restore points, compaction, browsers in memory
Date: 2026-10-03 · Input: his message "I want to do 1, 2, and 4. Also, what are we gaining with so much testing from the doctor? Since these
pages are not an actual application, they are just showcases of something, so testing them really isn't a test of the app itself. I don't
know what we are actually gaining with this."
Why it came up: C: fell 54 → 33 GB in an evening of agent builds while no file grew (the WSL vhdx, Docker's vhdx, the swap file and the
pagefile allocation byte-identical; −15 GB/h building, −5 GB/h idle). WSL had WRITTEN 49 GB to its disk in 37 hours while storing little — our
outputs are small (the endpoints page 8.8 MB, every walk picture 118 MB), the rewriting is not. Suspected sink: Windows restore points copying
every overwritten block (unconfirmed until his admin check).
Decision, his: (1) cap restore-point storage — `C:\Users\Gabe\disk-fix\1-restore-points.ps1` (admin; reads first, asks before capping at
15 GB); (2) compact the WSL disk file (383 GB holding 231 GB) — `2-compact-wsl.ps1` with every WSL window closed; (4) we write less.
Item 4, measured: one review-page check writes 222 MB to the WSL disk with Chrome's throwaway profile in /tmp, and 2 MB with it in /dev/shm
(idle noise ≈ 5 MB). Built: `~/.local/bin/heavy <command>` — one heavy job at a time (lock `/dev/shm/heavy.lock`), TMPDIR in RAM, a C: floor
of 40 GB checked first (exit 3; HEAVY_FORCE=1 overrides).
The answer to his question, and the testing rule that follows (my proposal under his "4"; his to overrule): the doctor never tests these
pages — it tests the suite code that runs inside his real apps (hooks, map generators, forms arms, map tools), which is real software. The
waste was running ALL of it (66 test folders, 11 with a browser, 6–14 min) for a change to one skill. From now on: a suite change runs only
that skill's batteries plus the parity check (`GABE_DOCTOR_NO_BATTERIES=1 scripts/suite-doctor.sh`, seconds); the full sweep runs once,
before a push. A design page: its check once per batch of edits; a walk only when a click path is handed to him (D-025.4), re-shooting what
changed. Every browser run goes through `heavy`.
Revisit if: a break in an untouched battery reaches a push sweep twice — then the per-change set widens to the batteries that import the
changed files.

## D-087 — A bench column keeps its size; its width control narrows only the element it draws
Date: 2026-10-03 · Input: his message with a picture of the EXAMPLES bench (ending · table · schema · function columns at the default width).
Decision, his: "in the All Endpoints section, where I will test different configurations, I want the size of the squares for each element to
remain the same. It doesn't matter if I change the width. The full width is something we are not going to use. We are only going to use the
original one, the default one at the beginning, like in the screenshot, or the last three options. If I select any of the last three options,
the only thing that should change is the width of the element we are working on, not the width of the entire square for the element's
configuration".
Consequence: each bench column's width options (L-36: dynamic · full · shorter · compact · most compact) become **the default (as in his
picture) · shorter · compact · most compact** — "full" is removed. A column's box — its head, its parts lines, size and colour controls —
keeps the default size whatever width is picked; the width narrows only the drawn element at the top of the column. A saved "full" reads as
the default. The width still rides the column's copy line.

## D-088 — The endpoint lab's hover card is the hover of the endpoints page: the cells and every bench example first
Date: 2026-10-03 · Input: his message with a picture of the endpoint lab's hover on the `locations` table block (glyph and bold name · the
entity in its colour · the class · the file · a rule · the channel pill "reads" · the field count and each mark with its count · a footer
"click to open its whole record in the portrait").
Decision, his: "I need that for the hover information that we show, especially on these cells. In all the examples, we go and check how we
did it in the frontend lab. As you can see in the screenshot, the hover that we show there is much more beautiful, better structured, and
more detailed. It communicates better with symbols and colors what we want to say there in the hover."
Consequence: L-33 is confirmed and phase 2 (D-085) starts on all-endpoints.html: every element hover — the BY MOMENT cells' element chips and
every element on the EXAMPLES bench — is drawn by ONE card renderer in the lab's format (traced in `legibility/drafts/hover-and-corpus/`):
head (the kind's glyph and colour, the bold name, a value at the right) · the identity lines with their icons (entity in its colour, class,
file) · a rule · the element's own pills and marks with counts · a rule · a quiet footer naming what a click does. The card mirrors the
element's own block (same glyph, colour and marks, as the lab's block card mirrors its block) and adds the detail. The rules of P1.1 · P2.1 ·
P4.1 · P8.1 are checked as each card is made (D-085). The kind-level plain line stays only on control and head cards (my pick, not ruled —
the research flagged that a kind's line repeated on every item is what P1.1 forbids). The review page joins later.

## D-089 — An element's block has hover REGIONS: the glyph and status, the title, and each item of the last row
Date: 2026-10-03 · Input: his message while configuring the ending on the all-endpoints bench (dictated; "52 elements" read as "the two
elements", "reference titles" as the block's title words).
Decision, his: "for the ending, I am working on the configuration. The configuration so far is super good. The only thing that I would
change is the hover. In general, the hover should work as it is today. For example, if we hover over any of the [two] elements, which is the
icon of the glyph and the status, it should give a different hover only regarding the glyph and the status. For the items at the end in the
last row, each item should have its own hover notice about what it is. That way, we will have three regions for hovering: the first section
for the two items, for the [title], and then for each one of the where sections."
Consequence: on the ending block (the bench, and wherever the bench's ending look is drawn) hovering is split by part: (1) the glyph and the
status → a card about the glyph and the status only (the kind of ending and what the status means); (2) the title and the block's other parts
→ today's full card (D-088); (3) each item of the last row (the where line) → its own card saying what that item is. The regions follow the
parts wherever he places them on the bench (a part carries its region), so the same mechanism serves the other kinds when he configures
them. His bench configuration in his browser (saved settings, the copy line) is kept as it is. Assumed (his to correct): the stage and the
ways count belong to the title region.

## D-090 — Every element kind hovers by region, as the ending does
Date: 2026-10-03 · Input: his message after D-089 ("endpoints" read as "endings" — dictation).
Decision, his: "Let's apply this not only to the [endings], but to all the other elements that have a similar structure, which I think are
all the elements."
Consequence: the three hover regions of D-089 go on every kind of the EXAMPLES bench — table, schema, function, test, gate or decision, client
hook, in-flight value — and wherever the bench's look of a kind is drawn. The same rule picks each kind's parts (a choice made alone, his to
correct by one table entry): **glyph and status** = the glyph plus the coloured pill that classifies the element (a table's reads/writes, a
schema's in/out, a function's role, a test's state, a gate's role, a hook's role, an in-flight value's lifetime); **title** = the name and every
other part (today's full card); **each item** = every location part (file, where, class, set by) and each mark of the strip, one card per item.
His bench configurations stay as saved (keys, part ids, copy lines unchanged).

## D-091 — The bench blocks take the lab's type, icon size and line alignment, and its field marks: paler when nullable, corners when unique
Date: 2026-10-03 · Input: his message with a picture comparing the all-endpoints bench's `users` table block with the endpoint lab's.
Decision, his: "The font is different. I don't know if maybe the icon size is different. In the endpoint lab, we have the lines actually
aligning, and not in the old endpoints. We should fix that. Also, there is some encoding for the keys that can be null or not on the tables.
There are some markers in the corners … We should apply that in the table section here, and we can do the same for anything similar on the
other elements. Maybe in other elements, we might do that with different colors … We might do the same on schemas if there is something like
that. For functions, endpoints, gates, or any other element, we might do something similar, but maybe in the other corners or with other
colors, if we have to do some encoding like that."
Reading (from the lab's code, `_lab-ep-panels.js` sqNode + `_lab-ep.css` "THE UNIQUE CORNERS" / "FIELD-MARK OPACITY"): in the lab the
CORNERS (an L at top-right and bottom-left, accent colour) mark a UNIQUE column; a column that CAN BE NULL (`| None`) is drawn PALER (the
optional stop of one opacity bar). Both come over.
Consequence: (1) every bench block (and the bench look wherever drawn) takes the lab block's font (monospace), sizes (icon 13 · name 13 ·
other parts 12, read from the lab's BKDEF) and alignment (a fixed icon column, so each line's text starts at the same x); (2) the TABLE block's
field marks become the lab's: type-coloured marks, nullable paler, unique cornered; (3) the SCHEMA block's field marks take the same mark,
with an optional field (not required) paler — the schema's analogue of nullable; (4) other kinds get a corner or colour encoding only where
the feed carries a real yes/no property of the same nature — proposed as options with my pick dashed, never invented.

## D-092 — The gaps between a row's icons hover nothing; no legend under the field marks
Date: 2026-10-05 · Input: his message after D-091, with two pictures (the ending's strip hovered; the `users` block with its legend row).
Decision, his: "when I hover in the last row on the end, for example, or in any other row that has this kind of thing, there is a little
moment where I show the hover for the whole block … What we could do is put a container around all these icons and make it so the container
doesn't offer any hover action. Instead of showing the huge hover, which is for the whole container, we don't show any hover when I am moving
from one to the other." And: "in Users and other places where we have this notation with the optional and unique [encoding] on the icons, we
also put the legend … We don't want that. In the endpoint lab, we are not putting that there. That is information not necessary."
Consequence: (1) every group of a block's hover items that sit side by side — the strip's marks, a part's items, tagged parts next to each
other on one line (the glyph and its status, a gate's function and level) — is a QUIET BAND: in a gap between two of them no card shows,
neither the item's nor the block's; on the items each card shows as before, and the rest of the block (its title, the empty rest of a row)
still shows the block's card. D-089's "a gap keeps the block's own card" is replaced for gaps inside a band. (2) The legend row under a table's
and a schema's strip ("optional 2 · unique 2", and the item-4 option's entry) is removed; what a paler or a cornered mark means stays in
each mark's own card. Chosen alone (his to correct): the band is the group's own outline, computed at hover time, not a wrapper element — a
wrapper would move the lines D-091 aligned to the lab's pixels and would not follow a part he drags elsewhere.

## D-093 — The bench's controls, second revision: fixed glyph and marks, a form per part, a hover switch per part
Date: 2026-10-05 · Input: his two messages after D-092 ("the two controls" read as "the controls" — dictation).
Decision, his: "I want to have a second revision in the options for each example of the different elements because they are too generic.
If we look in the endpoint lab, we have better options for the containers for the tables, for example: - The size of the glyph will not
change. - Mark size won't change either. - The gap between marks won't change either. - Glyph color won't change. It would be its kind's
color in every case. What could change is the way that we display data. For example, we still have differences against the endpoint lab.
We still show the six fields and the name fields there. That should be an option to show or not show that kind of thing, like the
labeling, the content, just the number, just the icon, or the position in some other thing … We have draggable sections for the items.
That's okay … let's rethink how we show the [controls] now on the elements in all endpoints." And: "let's make a hover for every one of
the items, and we will have an option to enable or disable the hover. The default should be as we have configured today."
Consequence: (1) glyph size, mark size, the gap between marks and the glyph's colour leave the controls — fixed at the lab's values, the
glyph in its kind's colour; a saved configuration that set them is read with those keys ignored. (2) Each part gets a FORM — what it shows
of its data (the word and the value, the value alone, the number alone, the glyph alone, the glyph and the value), only the forms the part's
data can take; the lines and dragging stay. (3) Every part gets a hover card of its own, and a switch per part: on = its own card, off = the
block's card; the default is today's (the glyph and status and each item on, the title parts off). (4) The controls are laid out again
around the part, four sections always on the page: LINES (drag a part to a line, a side, or not drawn) · EACH PART (one row per part: its
name, its forms as icon squares, a size for a text part, its hover switch; picking a part on the block lights its row) · BOX (edge, chips,
counts) · MARKS (drawn as, coloured by, corners, and the marks' hover switch). Read alone (his to correct): "off" means the block's card,
not no card; every part has a row at once, not only the picked one, so a form is one click from anywhere; a text part keeps its size
control; a status chip takes three forms (in its box · the word in its colour · a dot, the word on its hover); "name and word" puts the
part's own name before its value ("class User"); the box options and the marks' drawing stay as options.

## D-094 — The bench's controls as four tabs: order · show · format · hover
Date: 2026-10-05 · Input: his message after D-093, on the built controls.
Decision, his: "the configuration part is getting crowded, so let's make the configuration different tabs … I would like to have separate
sections for: the hover · the order of the parts · the format (whatever is related to size, colors, borders, or anything else). Maybe there
is another section where we can separate things."
Consequence: each column's controls are four TABS, one pane shown at a time — ORDER (the three lines and not drawn, dragged as before) ·
SHOW (the "another section": each part that takes more than one form, its forms; and the kind's extra mark, where it has one) · FORMAT
(the text parts' sizes, the box — edge, chips, counts — and how the marks are drawn) · HOVER (a switch for every part and one for the
marks). Nothing sits in two tabs; reset and copy stay under the tabs on every tab. Measured on the table column: the controls stood about
790 px with everything on the page; by tab they stand 302 · 267 · 511 · 406 px. Chosen alone (his to correct): a tab picked in one column
opens in every column (the bench compares kinds side by side), it is kept per viewer, and the order tab opens first; the tabs are words,
not icon squares (they name sections, they are not looks); SHOW lists only the parts with a choice, FORMAT only the text parts.

## D-095 — The hover card's layout: the section name above its content, a wider card, or both
Date: 2026-10-05 · Input: his message on the ending's hover card (with two screenshots).
Decision, his: "For all those sections where we have 'before checks' and 'gives,' let's make the information in a second row after that one.
Instead of having two columns … we will have just one row, and we will put the message after that. It could be a configuration in the hover
… or we can expand the width a little bit to accommodate things better based on the content inside, or a combination of both."
Consequence: the hover tab gains CARD LAYOUT, four options per column — name beside (today: the section name in its own column, the content
beside it) · name above (the name on its own row, the content under it at full width) · wider (name beside, the card may grow from 360 to
520 px when its content needs it) · name above, wider. The copy line names the layout only when it is not the default. Measured: on 401
invalid token (DELETE /me, a short card) name above is 258 px wide against 308 beside, and "wider" changes nothing — the content fits; on GET
/recipes' 400 invalid temperature code (a long check) beside is 360 × 438, above 360 × 473, wider 520 × 387, above-and-wider 520 × 422.
Chosen alone (his to correct): the default is NAME ABOVE (dashed) — his first ask; "wider" is a ceiling, not a fixed width, so a short card
stays short; the layout is per column like every other look, and every card a column opens takes it (the block's card and the parts' cards).

## D-096 — The item's own mark in its strip, as a choice: a ring · in its colour · a box behind it · double · the others paler · not marked
Date: 2026-10-05 · Input: his message on the ending's hover card (same message as D-095).
Decision, his: "some icons … the gate 401 refusal has a border that is thicker than the other ones … That's something similar to the
encoding that we do in tables for the keys that are required and the ones that are optional. I would like to be able to tailor that also. Go
and check in the endpoint lab how we were able to tailor that kind of thing … Maybe the same one with a different color, or another one mainly
related to the border."
Consequence: the thick ring is the strip marking the item's OWN place — an ending's way out, a test's acting call, a gate's own check (one
per strip). The format tab's marks section gains THIS ITEM'S MARK on those three kinds, six looks as icon squares the way the lab offers an
encoding (the extra mark's off · corners · grey): a ring (today) · a ring in the mark's own colour · a pale box of its colour behind it · a
double ring · the others paler (no ring; the other marks drop to the optional stop a table's nullable columns use) · not marked — and the
ring's thickness, 1 to 4 px, under the ring looks. The copy line names the look only off the default. Found on the way and fixed: the faded
marks (a gate the way passes, a field past the shown ones) had drawn at full strength since D-091 — the lab's imported opacity rule outranked
the bench's; they fade to 0.38 again. Chosen alone (his to correct): the default stays today's ring, dashed; the look is per column; a ring
drawn inside the mark was built and dropped — on a 14 px mark it reads as a dark square.

## D-097 — An ending's "how": what in the code makes it, as a part he can draw
Date: 2026-10-05 · Input: his message on the ending's hover card (same message as D-095).
Decision, his: "when I hover over this invalid token 401, the fourth field says 'except invalid token error.' What is that? That might be
something we want to show as well. It seems like not everyone has this … I want to know what that is and whether that might be something we
want to show in this card for these endings."
Consequence: the line is the feed's `via` — what in the code turns the request into this ending, beside "where" (its file and line). It takes
four shapes, said in words on a new ending part HOW: an error the code catches ("catches InvalidTokenError") · a call it is raised in
("raised inside AuthContext.require_household, called at api/cooking.py:572") · a security scheme ("refused by HTTPBearer") · a middleware
("refused by RateLimitMiddleware"). Measured over the page's 728 endings: 394 have one — catches 141 · middleware 103 · scheme 78 · call 72 —
and 334 say nothing (a success, a plain raise in the handler); swept, every one of the 394 draws its words, none empty or unfilled. The hover
card keeps the raw line in its head. Chosen alone (his to correct): HOW starts in NOT DRAWN — he drags it onto a line to see it on the block;
it is a separate part from WHERE (the call shape names a second file); the words name the code, never the feed's syntax.

## D-098 — One kind tailored at a time: its controls and the lab's portrait, in a row under the columns
Date: 2026-10-05 · Input: his message on the ending's hover card (same message as D-095).
Decision, his: "I need the things we are going to show in the endpoint lab that would be in the portrait section when we click any of these
to see the details inside. Let's make it so that only one of these can be active at a time. Can we modify one of these at a time and, when we
do, show the different options to tailor it? We also move them in a row, showing the current section where we tailor this and the section of
the portrait that we will show when we click that item."
Consequence: every column's head gains a TAILOR square (a sliders icon; hover "tailor the ending"); one column is active at a time, drawn
with an outline and its square pressed. The controls leave the columns — the eight columns keep only their element — and one row under the
grid holds the active kind: HOW IT IS DRAWN at the left (the four tabs, unchanged) and WHAT OPENS ON A CLICK at the right, the portrait the
lab opens for that element. The ending's portrait is built from the bench's own data: its head (glyph · status · words · stage), then WHAT IT
IS (stage · where · how · check · code · answer form · in the contract), BEFORE · CHECKS · GIVES (the card's lines, on the page's colours),
THE ANSWER IT SENDS (media · model · fields · body · headers), THE RULES THAT REFUSE THE BODY (each rule's place, type and limit — on 42 of
the 728 endings, 281 rules), WAYS THAT END HERE (one strip per way, the ending's own mark ringed — 14 endings have more than one) and TESTS
THAT PROVE IT (184 endings have one). The table, schema, function and test say their portrait is owed; the gate, the client hook and the
in-flight value say the lab opens none. The active kind survives a reload.
Chosen alone (his to correct): the ending is active until he picks; the portrait is rebuilt on the bench's data, not imported from the lab;
its lines section keeps the label beside its lines (the row is wide, so the hover card's D-095 layout does not apply to it); the other kinds'
portraits wait for his read of this one.

## D-099 — The tailoring area: the kind's column cloned with a dropdown, its controls, and its portrait in the lab's frame
Date: 2026-10-05 · Input: his message after D-098, with a screenshot of the endpoint lab's portrait panel (a table's record).
Decision, his: "We are not there yet. In this section for Tailoring, let's have a section similar to the eight sections we have in Examples. It
should have a dropdown where we can change the kind of item we want to change, including table schema, functions, and so on. We will then clone
the same configuration section we have for that specific element. We're also going to show that element in what would be the portrait panel.
[…] tables, for example, have different sections. I would like to replicate something similar here, actually kind of the same, because what we
are going to configure is what we are going to show there in the endpoint lab later […] I want to be able to see in the Tailoring configuration
section […] how the card is going to look next to what we are going to show in the portrait for each one of these elements. You can interpolate
or approximate what we want to show in that portrait section by looking in the endpoint lab at what we already have for the tables."
Consequence: the row under the columns becomes TAILORING. At its left, THE ELEMENT: the chosen kind's Examples column drawn again — the same
scope and width squares, roles, picker and steps, the same block — bound to the same state, so a step there moves the column above too. The
kind's name in its head is a dropdown of all eight; picking one makes it the one tailored, as its tailor square does. HOW IT IS DRAWN (the four
tabs) sits under it. At its right, WHAT OPENS ON A CLICK: a portrait in the lab's own frame — its dark panel 440 × 560, the head with the
subject's glyph, its name in caps, the view's name and one square per way of drawing it, the body one of the lab's records (glyph and name, rows
of icon · label · value, sections in caps, field tables whose rows share one grid). The views are the lab's: a table's Record · Shape · Wheel ·
Keys, a schema's and a function's Record, an ending's Exit (D-098's sections, now in record form), a test's Case. The gate, the client hook and
the in-flight value — which the lab opens no portrait for — are drawn in the same record from the bench's data, and the frame says so in one
line under its head. The field marks wear the column's look. The kind, the view per kind and both options survive a reload. Every element on
all 80 endpoints draws one (728 endings · 648 tables · 218 schemas · 1,529 functions · 544 tests · 1,063 gates · 51 client hooks · 706
in-flight values); the 44 functions the map knows by name only say so, as their card and block do.
Chosen alone (his to correct): the column's tailor squares stay beside the dropdown; two options of mine, each its default dashed — where the
controls sit (under the element · right of the portrait) and the portrait's box (the lab's 440 × 560 that scrolls · as tall as its record);
the frame keeps the lab's dark colours in the light theme, as the hover card does (D-088); the approximated three follow the record pattern,
not a new layout.
Found while building: the page's kit owns a class `.out` (an output box 7em tall), which caught the lab's foreign-key class `fkx out` — the
portrait's classes avoid `out` and `in`. A kind the endpoint has none of (DELETE /me reads no body, so it has no schema) first drew "Pick an
element in its column", with nothing to pick; the portrait now says what its column says, "nothing of this kind on this endpoint".
Came in from outside this lane: the rebuild inlines gabe-artifact 1.7.0's chrome (`020c2aae`, the other session's), which opens every page at
text size 110 % — the whole page's text is a tenth larger than at D-098 (body 15 → 16.5 px); the cog's text size takes it back to 100 %. The
portrait frame is sized in pixels and keeps 440 × 560.

## D-100 — The ending's card gains how · answer form · in the contract; the portrait gets its own controls (order · show · layout)
Date: 2026-10-08 · Input: his message after D-099 (dictated).
Decision, his: "In the card, I think we are missing some elements. I can see that when we click the card or in the portrait section, we have:
the stage, which we show; the where, which we show; the how, which we are not showing; the answer from; the in contract. Let's make those
available. In the portrait section, let's also add some configuration on the right of the portrait, similar to the configuration that we have
for the card, but for the portrait: stuff like what we show, how we show it, the order of the things in different sections, and the layout.
For example, in the hover, you change the layout in the before section because it was too long. We have a similar situation here in the
portrait, in the before section, so that layout might change for any of the other sections too. For checks and gives."
Read as (dictation): "answer from" = the portrait's ANSWER FORM row; "in contract" = its IN THE CONTRACT row; "the card" = the bench's block,
whose controls are the four tabs order · show · format · hover.
Consequence, the card: the ending gains four parts — answer form, in the contract, check, code (the portrait's facts rows, each in words).
Line 3 is now where · how | answer form · in the contract; check and code start in not drawn, his to drag in. The feed's form words become
plain words (text → "a fixed message", object → "an object with fields", default-phrase → "the status's own phrase", dynamic → "a message built
when it runs"), and a contract the feed does not know now says "not known" — the portrait said "not declared" for the 80 endings whose
contract is unknown. Feed: 728 endings — form text 264 · object 195 · default-phrase 80 · dynamic 28 · none 161; in the contract declared
180 · not declared 468 · not known 80; a check 223; a code 92.
Consequence, the portrait: a column right of it, HOW THE PORTRAIT IS DRAWN, three tabs. ORDER — the sections top to bottom, each with its
rows; drag a section above or below another, a row along its own section, either into a not-drawn bin. SHOW — per row: icon · label · value,
label · value, icon · value, or the value alone. LAYOUT — per section that names things: the names beside or above (before, checks and gives
are now a section each, their name the card's own). Kept per kind and per way of drawing it ("end:exit", "table:record", …), through a reload;
back to the default and copy under the tabs, as the card's. It works the same for all eight kinds: the record is taken apart after it is drawn —
its sections, its top rows as one section ("its facts"), each top table as its own section; rows under one key (a rule, a send) move as one.
Chosen alone (his to correct, each default dashed): every row as the lab draws it (icon · label · value), names beside — except before,
checks and gives, whose name sits above its lines, as he picked for the hover (D-095); the controls sit right of the portrait in every case
(the card's "where the controls sit" option moves only the card's); a table's Shape and Wheel have no sections and say so; table sections
(fields · tables it touches · functions it calls) are ordered but not laid out — a table's header row is already its names.

## D-101 — A remembered look's new parts find their place; a PARTS tab, one row per part; the item's own mark in two channels
Date: 2026-10-08 · Input: his message after D-100 (dictated, pasted).
Decision, his: "I still don't see the 'How' field when I go to the 'Show' section. … Where should I activate or deactivate the things that
show in the cart? If I go to 'Show', things are dim or grayed out, but if I go to 'Order', I cannot see the 'How' section. It's kind of
confusing here. Let's take a step back and see if there is a better way to orchestrate how we structure the different things that we show.
Also, in the forms section at the end, the items mark: we have different encodings, but none is good enough because they are doing too many
things at the same time. Look at the endpoint lab and see how we structure the way to handle the highlight on the marks. We use a combination
of grades, things that are optional, with some edge marks in the corners for the things that are required."
Read as (dictation): "cart" = the card; "forms section at the end" = the FORMAT tab's last section; "the items mark" = this item's mark
(D-096); "grades" = the lab's opacity bar, whose paler stop marks an optional field; "edge marks in the corners for the things that are
required" = the lab's corners, which mark a unique key.
Cause found: his browser kept a look saved before D-097. The bench put a remembered look over its own whole, so a part that did not exist when
it was saved (how, then answer form · in the contract · check · code) sat on no line and not in not drawn — ORDER had no chip for it, and SHOW
listed it greyed because it was not drawn. Turning a part on or off lived only in ORDER, while SHOW greyed what ORDER left off.
Consequence: (1) a part a remembered look does not place lands where the bench's own look draws it (line 3 for how · answer form · in the
contract, not drawn for check · code). (2) A PARTS tab opens first — one row per part, in the order the card draws it, then the marks: its eye
(drawn or not — off puts it in not drawn, on puts it back where the bench draws it, else at the end of the last line), where it is ("line 3,
left" / "not drawn"), what it shows, its size, its own hover. The four tabs stay as they were until he has seen it. (3) This item's mark
becomes two controls, each changing one thing, as the lab's field marks: its own mark SHAPED — corners (top right · bottom left · both) · a
ring (its thickness) · no shape — and the other marks TONED — as drawn · paler (the optional stop, 50 %). The six bundled looks (ring · in its
colour · a box behind it · double · the others paler · not marked) are gone; a remembered one falls back to the bench's own.
Chosen alone (his to correct, each default dashed or named "my pick"): corners at both ends with the others paler — his "combination"; the
corners in the accent colour on a child of the mark, so a yes/no fact's corners (top left · bottom right, D-091) can sit on the same mark; the
parts tab opens first; a part switched on that the bench does not draw goes to the end of the last line's right side; the eye and hover
columns are headed by their icons, their words on hover. The portrait's own controls (D-100) are not regrouped yet — the same parts-table
shape waits on his read of the card's.
Proof: full probe 1036 passed · 0 failed (two stale pins re-pinned: a drag that assumed ORDER opens first, and D-081's four tabs);
the item's mark read by computed styles in each look, and by a close-up at 4× with the mouse off the marks.

## D-102 — The parts list stands still; the card's controls left, the portrait's right; the case chips are icons
Date: 2026-10-08 · Input: his message after D-101 (dictated, pasted).
Decision, his: "the options should be kind of static in the sense that, for example, if in parts I click the hide glyph, it shouldn't move from
its position. It just keeps the same position, but hides it, and that's it. The list shouldn't be dynamic in the sense of changing the
configurations. Also, let's put what we are modifying in the middle, like the actual card that we are modifying, in the middle panel in the
endpoint lab in the future, next to it, but with a reduced width. That way, we can put the configurations for the card on the left and the
configurations for the portrait on the right. Also, for the selectors of the different cards that we have, where it says: All cases · Refusal ·
Framing · Validation success · Uncot. Leave only the icons. No need to have the words there. The hover is enough."
Read as (dictation): "Framing" = framework; "Validation success" = the two chips validation and success; "Uncot" = uncaught; "All cases" =
the "all" chip; "the middle panel in the endpoint lab" = the portrait, drawn as the lab's middle panel draws it.
Consequence: (1) the PARTS rows stand in the bench's own order (its lines, then not drawn), whatever the card does; hiding a part keeps its
row, which reads "hidden · line 3, left", and the look remembers the place (look.was), so the eye again puts it back on the same line, side
and place. A part dragged into not drawn in ORDER has no remembered place; its eye puts it where the bench draws it. (2) "Where the controls
sit" gains "both sides", now the default: the card's controls · the element, narrower (280 px) · the portrait · the portrait's controls. The
other two arrangements stay. (3) Every column's case chips are their icons only; the word and the count ("refusal · 9 of 14 on this
column") moved to the chip's label and its hover. The "all" chip took an icon of four squares.
Chosen alone (his to correct): the element at 280 px and the card's controls at 460 px (at 400 the parts table wrapped); the count kept in
the hover rather than dropped; the same icon-only rule on every column's chips, not only the ending's; "both sides" carries the dash of a
default not yet ruled, since the dash marks any default he has not confirmed by looking.
Proof: full probe 1038 passed · 0 failed (the D-099 arrangement and the in-flight chip words re-pinned to D-102); the look by real clicks
(hide and show "where" round-trips the look byte for byte; the arrangement read by box positions).

## D-103 — Four sections side by side; a parts tab on both sides; a part's name shows its value
Date: 2026-10-09 · Input: his message after D-102 (dictated, pasted).
Decision, his: "In the section of parts, when we are tailoring things, we have three columns right now … I want that to be four sections: 1. How
the element is drawn, with all the options to tailor the element 2. Just the element 3. What opens on a click, showing the portrait 4. How the
portrait is drawn. Also, in both sections, we should have the parts section where we can choose what to show or not show. When I hover over
it, it should show the current value for the current selection of the element that we are dealing with right now. If I go and hover, for
example, on how it is drawn in glyph, it should show me the refuser glyph that we are showing. Only that, only the fields associated with
the glyph, the status, stage, words, and so on."
Read as (dictation): "the section of parts" = the tailoring area; "both sections" = the two control sections, the card's and the portrait's;
"the refuser glyph" = the refusal glyph the ending shows.
Cause found: his browser remembered "under the element" from before D-102, and a remembered arrangement wins over a new default — the card's
controls stacked under the element, so four sections read as three columns.
Consequence: (1) a tab or an arrangement remembered before this version is not taken as his pick (the bench saves a version, lv 3): the area
opens on both sides — how it is drawn · the element · what opens on a click · how the portrait is drawn — each with its title, in one row;
picks made from now on are remembered. (2) The portrait's controls gain a PARTS tab, opening first: every section and, under it, its rows,
in the order the portrait draws them, each with an eye; hiding keeps the row in the list (D-102) and the section or row leaves the portrait;
its eye again puts it back in place. (3) In both PARTS tabs a part's name, pointed at or focused, shows that part alone as the tailored
element draws it — the glyph alone, "429" alone, a portrait section alone, one row alone — a hidden part too (the card draws it off the page
with every part on; the portrait keeps what it took out). Leaving the name empties the box.
Chosen alone (his to correct): the value box beside the name, outside the area so nothing that reads the area finds its copies; the card's
frame (its edge bar and padding) left out of the box, so only the part shows; the box on focus too, for the keyboard.
Proof: full probe 1041 passed · 0 failed (D-100's three portrait tabs re-pinned to four, parts first); the look by real clicks from a
bench remembered "under" — four titled sections in one row, each preview holding only its part, hide and show round-tripping on both sides.

## D-104 — The patterns an element takes part in: a part on the function and the in-flight value, a card per pattern
Date: 2026-10-10 · Input: his message after D-103 (dictated), then "go patterns" on my proposal.
Decision, his: "What I want to do here is that I had an interview, and I was weak in some fields related to architectures, like MVC,
observer, factory, singleton, that kind of thing, and also in the O notation. I was wondering if we can include some of this in the elements
somehow." · "go patterns".
Read as (dictation): "the swing parallel session" = the parallel session (its telemetry work, not this page); "the O notation" = Big-O;
"the elements" = the bench's element blocks.
Consequence: (1) a function and an in-flight value gain a part, PATTERN, on line 3 at the right: one chip per pattern the element takes part
in — the pattern's glyph in its colour, then "pattern · role" (MVC · controller · observer · announces / reacts / delivers · singleton · the
one copy · dependency injection · handed in / opened and closed · strategy · uses the interface / one version). (2) Each chip hovers its own
card: what the pattern is in one plain line, what this element does in it, the others in it (the event, who reacts — listeners that share a
name told apart by their file — the interface, its versions, the condition that picks one, the factory) and the place. (3) The portrait
gains the section "patterns it takes part in", one row per pattern; each row has its own key, so the parts tab hides one pattern by name.
(4) The names come from the feed's own facts (`_ae_pat.py`), never from a list of names: the event bus's handlers, a function cached for the
server's life, a FastAPI dependency, a binding's factory and versions. MVC's controller is the endpoint's handler, its model the endpoint's
tables, its view the answer's shape. On cooking-complete five of the six show: MVC and observer on post_complete, observer on the bus and on
both listeners, dependency injection on get_auth_context and on the session and ctx values, strategy on build_auth_context and on both token
verifiers, singleton on the rate limiter's two stores.
Found: the factory (get_verifier) has no block on any endpoint. The page's function lists stop at the first dependency: get_auth_context is
listed, its own dependencies (_resolve_verifier → get_verifier, and get_session) are not. So the factory shows where it acts — a line on the
strategy cards, "picked by get_verifier", with the factory's glyph and the pill "factory · picks the class".
Chosen alone (his to correct): line 3 at the right on both kinds; no MVC part on each table and answer shape (every item would carry the same
chip) — the controller's card names them instead; the six glyphs and colours; MVC's model = every table the endpoint reaches (16 on
cooking-complete).
Deferred: Big-O, until he has seen the pattern part — it needs a map arm that reads loops around queries (N+1), a map-side change with its
own regime (D-063). The function list one dependency deeper, until he asks to see get_verifier as its own block (map-side too).
Proof: full probe 1047 passed · 0 failed (five D-104 checks by real clicks on cooking-complete — the handler's two chips, the observer and MVC
cards, the strategy card with its factory line, a listener first of two, the session, the rate limiter's store and a value in no pattern, the
portrait's section; ten stale pins re-pinned: D-090's function and in-flight copy lines, default rows and region table gain the pattern part,
nothing else moved, and a chip is read as the part around it). Every pattern card on the 80 endpoints (698) made through the card guard:
none with an issue, none with a word left unfilled. Build + `--check` current.

## D-105 — A hover for every field of the portrait: label and value one target, the card its element's part gives, his switch per row
Date: 2026-10-12 · Input: his two messages after D-104 (dictated).
Decision, his: "On the portrait section, we also should have hovers, just like we have in the element. I'm also going to choose which hover
to keep." · "And the hovers there should be by field, including the label. For example, for the row or for the stage, whatever we hover on
in the stage, in the label section or in the content section, we should hover over the same information for the stage."
Read as: "the portrait section" = the whole portrait panel (his D-099 word); "by field, including the label" = each field — a row, a
table's line, a cell of the shape, a segment of the wheel, a key — is ONE hover target, its label and its value alike; "just like we have in
the element" = a field gives the card the element's same part gives; "choose which hover to keep" = a hover switch per section and per row
in the portrait's parts tab, on by default.
Consequence: (1) Every field of every portrait hovers one card; nothing inside a field hovers on its own. (2) The element decides which
card. A part its D-093 switch leaves off — the stage, the answer form, in the contract, check, code, each kind's name and count, as the
bench opens — gives the block's own card, on the element and on its portrait row alike; turned on, both give the part's own card. A part
whose region draws no card of its own (an ending's how) gives the block's card on both. A table's field line, a function's table line and a
test's step hover the card of their mark on the strip; a pattern row its chip's card (D-104). (3) A field the element draws no part for
(the answer's media, body and headers, a function's doc …) hovers a card of its own: its glyph, its value in full, its label. A label too
long to be one (a refused body's field path, "body.items.[].display_name") names the card, and the value is its line. (4) The parts tab
gains a hover switch after each eye, on by default. Off takes the card off that row's fields; a section's switch, off every field in it.
The copy line names what is off ("no hover card on stage") and says nothing while all are on, so the default line is unchanged.
(5) The card guard keeps its rules on every card. A docstring the card quotes is the code's words, marked data-code, so a "here" inside
one is not read as the page talking about itself.
Chosen alone (his to correct): every switch on by default; the card follows the element's own switch, not a second choice on the
portrait; no footer on a portrait's card (a click on a field opens nothing); not made hovers this round — the record's head, the ending's
ways, the tests pills, the "endings it proves" list, the before · checks · gives lines (each a line with its own words, or a click).
Found: the table dish_history_events' own card on GET /recipes breaks P4.1 — its strip does not name build_cooked_ledger, one of its
functions — on the element as well as on the portrait. Open, not fixed (the D-105 sweep judges only the cards D-105 draws).
Proof: full probe 1054 passed · 0 failed (seven D-105 checks: on POST /cooking/sessions the ending's stage, by its label or its value,
gives the card the element's stage gives, and its where the element's where card; the answer's media a card of its own; his stage switch
off takes the card off both and the copy line says so, on puts it back; the element's own stage switch on gives the stage's card on the
element and on the portrait alike; a table's field line its mark's card; post_complete's observer row its chip's card; and the sweep
below). Swept on 2805 portraits (every ending, the first five of each other kind on every endpoint): all 23982 fields hover, each one card,
none breaking a rule of the card, none leaving a token unfilled. Build + `--check` current.
Corrected the same day, his: "Let's check the layout that we use … the layout is awful for the parts now in the portrait section. Let's
make sure that we are using a comfortable layout that can actually be read across the different sections." Read as: the portrait's parts
tab (his screenshot did not come through; mine showed each name broken one letter per line — the new switch took the name's column of a
two-column grid, the column was 3425 px tall). Now it is laid out as the element's parts table beside it, so the two read the same: a head
row (drawn · hover card, each its icon, its word on hover), then per section and row its eye, its name, its hover switch last; a section's
name set apart from its rows (bold, a rule above), its rows indented. 3425 → 853 px on the ending. The order, show and layout tabs were
already readable and are unchanged. Proof: full probe 1055 passed · 0 failed (one more D-105 check: on the ending's parts tab no row is
taller than 40 px, no name narrower than 100 px, every row its eye first and its hover switch last, the head row's two icons named).

## D-106 — An ending's portrait gets tabs, as a table's does: Exit · Way · Answer · Proof, each with its own controls
Date: 2026-10-12 · Input: his message after D-105's layout fix (dictated).
Decision, his: "Just like we had in the endpoint lab, where we have different tabs in the portrait section for the tables, let's do the same
here for the endpoints or the endings in the portrait. Let's have different tabs also. We might change the options that we can tailor in the
portrait, in how the portrait is drawn, based on the tab that we are displaying."
Read as: "different tabs in the portrait section for the tables" = a table's four views (Record · Shape · Wheel · Keys), the squares at
the head of the portrait's frame (D-099); "the endpoints or the endings" = the ending element (the Endings column); "the options that we can
tailor … based on the tab" = the portrait's controls (parts · order · show · layout) follow the view.
Consequence: (1) The ending's frame gains three squares beside the lab's Exit: Way, Answer, Proof. Each is drawn from the bench's data,
and the frame says so in one line ("The lab draws an ending one way, Exit. This view is drawn from the bench's own data, beside it.").
(2) WAY: a table per way through the code (step · what happens · where), a line per step in the order a request meets it. The step is the
strip's mark and its number. What happens is the kind of step in ink (check it passes, check that stops it, call, fork, switch, the way
out), then what it does. Where is the file by name and line. The first way's lines hover their marks' cards, as the strip does.
(3) ANSWER: what it means (status, meaning, answer form, in the contract, model), the body (a cell per field), beside the body (media,
headers), and, where the ending has them, the rules that refuse the body (field · refusal · limit). Its status and meaning rows hover the
element's status card. (4) PROOF: the tests that prove it (test · what it checks · file). Each line: the test's glyph in its state's colour,
its id, its name and the statuses its requests to this endpoint check, its file by name and line. (5) Each view keeps its own look (D-100's
"kind:view" key), so the controls follow the tab: Way's parts are its ways, with no rows to show; Answer's its three or four sections, with
rows; Proof's its one table; Exit's unchanged. The body hidden on Answer leaves Exit's answer drawn. An ending no way reaches, or no test
proves, has nothing to tailor on that view, and the controls say so.
Chosen alone (his to correct, by seeing): the three views and what each holds; their names and icons (Way · journey, Answer · schema,
Proof · test); the file by its name only in Way and Proof (the lab's 440 holds three columns only so: the middle column is the reading, the
file at most 11em); only the first way's lines hover their marks (the strip draws the first way); Exit stays the lab's view as it was, so
the answer's facts show on both Exit and Answer.
Proof: the nine D-106 checks alone 9/9, by real clicks on POST /setup/complete's 200 (three ways of 16 · 18 · 20 steps, eight tests, six
body fields): each square draws its view and Exit is the lab's; Way a table per way, the first way's lines carrying their marks; Answer its
three sections and a cell per body field; Proof the eight tests; the parts tab lists each view's own sections (Exit 6 · Way 3 · Answer 3 ·
Proof 1); the body hidden on Answer stays hidden through Proof, Exit and a reload, and Exit keeps every section; way 1's step 3 hovers its
mark's card, the status row the element's status card, a test's line a card of its own; on the stream's 422 the seven rules after the body.
Swept: all 728 endings in each of Way · Answer · Proof draw, their words whole, all 12133 fields one card each (Way 6269 · Answer 5456 ·
Proof 408; 5990 way lines give their mark's card), none breaking a rule of the card; the one ending no way reaches and the 544 no test proves
have nothing to tailor on that view. Full probe 1064 passed · 0 failed. Build + `--check` current.

## D-107 — A view's square hovers the house card, the frame's notes move onto it, Way · Answer · Proof are drawn in rows, each view's name is an option
Date: 2026-10-12 · Input: his message after D-106 (dictated).
Decision, his: "The hover format for the buttons that allow us to change the different views in the portrait section should be the same as
the hover format we have for everything else inside the sections. … when I go to the way section in the portrait, I get a text at the top
that says, "The left draws an ending one-way exit. This view is drawn from the bench owns data." Beside it, what is that, and what is it
related to? I don't know. If it's related to any of the options in place, it should be on the hover, not there occupying vital space on the
way section. The way section: the portrait is drawn for the way section is too poor. I don't see any new fields to show or layout that we
can use. It's super static. Each one of the portrait sections should have equivalent configurable parts, as we have for the fifth section,
the one that says "exit". By the way, "exit" would be the correct name. Maybe another name might be better to understand, or "exit" is okay.
That could be an option too. About what names to put in each one of the sections of the portrait."
Read as: "the buttons that allow us to change the different views" = the frame's view squares (Exit · Way · Answer · Proof); "the hover
format … inside the sections" = the house card every portrait field hovers (D-105); "The left draws" = "The lab draws" (D-106's frame note);
"the fifth section, the one that says exit" = the first view, Exit; "That could be an option too" = each view's name, his to pick.
Consequence: (1) Each view square hovers the house card: the view's glyph and name, "a way of drawing it", what the view draws in one line,
where it is drawn from (the lab's own; the bench's facts, for him to judge; or, for the gate, the hook and the in-flight value, the lab's
record pattern), then the sections it draws for this element as he has tailored them, each with its count. (2) The frame holds no note:
D-106's bench line and D-099's approximation line both move onto the square's card. (3) WAY is rows: about the ways (how many reach it,
steps per way, the steps every way shares, the check, where it ends), then the ways, a caption per way ("way 1 · 16 steps") and a row per
step in the order a request meets it. Each step is keyed by its kind (switch · check it passes · check that stops it · call · fork · the way
out): an eye hides every call or every passing check, the show tab picks each kind's form, the layout tab puts the ways beside, above or in
cells. The steps keep their order: his order moves sections, never a step. The first way's steps still hover their marks' cards.
(4) ANSWER is rows: what it means, the body (a row per field, first drawn as icon and name, in cells), beside the body, and the rules that
refuse it, a row each as Exit draws them. (5) PROOF is rows: about the proof (tests, passing, failing, the statuses they check, test files,
corpus), then a row per test keyed by its state, so an eye hides every passing test. (6) A third layout, in cells: each row a cell, the
cells side by side across the portrait's width, a cell's value under its name. Sections of rows get it; sections of lines do not.
(7) Each view's name is a dropdown above the tabs ("this view's name"). The frame, the square, its card and the copy line follow it; a
reload keeps it; my pick again forgets it.
Chosen alone (his to correct, by seeing): the names offered (Exit · Record · Overview; Way · Path · Steps; Answer · Reply · Response;
Proof · Tests · Evidence), the first my pick; what each summary holds; the body in cells, its fields as icon and name; the card's section
lines with counts; cells as the third layout.
Not moved (the same principle, still open): the controls' hint paragraph above each tab's pane ("Every section of the portrait …").
Proof: the fourteen D-106 · D-107 checks alone 14/14, by real clicks on POST /setup/complete's 200 (three ways of 16 · 18 · 20 steps, 15 of
16 shared, eight tests, six body fields): four squares, no frame note, each square's card its name, kind, line, source and sections; Way's
summary and its 54 steps in the chain's order, the first way's 16 carrying their marks; Answer's six body rows in cells; Proof's eight rows;
every view with rows to show, sections to lay out and a name to pick; an eye hides the 27 passing checks and the rest keep their order, the
calls drawn as their value, the ways in cells, and the copy line says so; each view's look kept through a reload; Way's reset; the name
"Steps" on the frame, the square, its card and the copy line, kept by a reload, forgotten by my pick; each row one hover; the 422's seven
rules as rows; the gate, hook and in-flight value cards carry the sentence their frame held. Swept: all 728 endings in each of Way · Answer
· Proof draw in rows, their words whole, all 16010 fields one card each (Way 8689 · Answer 5456 · Proof 1865; 5990 steps give their mark's
card), none breaking a rule of the card, every one with sections to tailor, every square's card whole. Full probe 1069 passed · 0 failed. Build +
`--check` current.

## D-108 — A portrait's field hovers its own card: what the field tells, then only what the portrait does not already show
Date: 2026-10-13 · Input: his message after D-107 (dictated).
Decision, his: "Another thing: especially in the portrait section, the hovers that we do in the portrait should be only for the fields that
we are hovering over, not showing everything in the hover. That's not the idea at all. The idea is that we show only relevant information
here because, in the portrait, we are seeing what we show when we hover over the element in the card. We don't want to repeat the same
information again. We just want to give a little bit more context about any field that we can hover over in top of"
Read as: "the hovers that we do in the portrait" = the cards a portrait's fields give (D-105); "showing everything" = the element's whole
card (the stage, the how, the check, a test's name, a gate's condition gave it) and part cards that repeat the field's value; "in top of"
(cut off) = on top of what the portrait already shows.
Consequence: (1) Every field of every portrait hovers one card, the FIELD's own, never the element's: the field's glyph and its name (its
label; a line's or a mark's own name, a column's name), its section in the head's corner, one line of what the field tells about the
element. (2) Under that line, at most three lines from the card its part gives on the element (a column's family and its rules, a test
step's file and helper, a gate's role in a sentence, a value's lifetime explained), only the ones whose words the portrait does not already
show. A line all of whose words stand in the portrait, or in the card's own line, is left out; a row of pills keeps only the pills the
portrait lacks. (3) The field's value is never said again: the portrait shows it. (4) The element's own hover switch (D-093) decides the
element's card only; the portrait's field keeps its own card either way. His per-row hover switch in the parts tab (D-105) still takes a
field's card away. (5) One line per field kind, written for every field the portraits draw (an ending's four views, the table, schema,
function, test, gate, hook and in-flight value), in the words file beside the portrait's other words.
Chosen alone (his to correct, by seeing): the cap of three lines; the one-line sentences; "the portrait already shows it" judged by its words
(each word of the line somewhere in the portrait); the section's name in the head's corner.
Proof: by real hovers on POST /cooking/sessions: the stage, by its label or its value, gives one card, the stage's own ("stage", where in
the request it leaves), never the element's stage card; the where the same; the answer's media its own card, its value never said; the
element's stage switch changes the element's card only; a table's column its own card (its name, one line, two lines its mark adds); post_complete's
observer row one card by label or value, never the chip's. On POST /setup/complete's 200: way 1's step its own card, never its mark's
whole card; the answer's status its own, never the element's; a test's row its own. Swept: all 23982 fields of the D-099 portraits and
all 16010 of Way · Answer · Proof, each one card and each the field's own, none breaking a rule of the card; each card with its one line,
none with more than three lines past it, not one of those a line the portrait already shows. Every field of every element on every
endpoint (9615 element views) has its line. The look: nine fields hovered by a real mouse on DELETE /pantry/items/{item_id}. Full probe
1070 passed · 0 failed. Build + `--check` current.

## D-109 — Every control says what it is when pointed at, and lights what it changes: in the portrait, on the element, in the other side's controls
Date: 2026-10-13 · Input: his message after D-108 (dictated, with a picture of the 401 · INVALID TOKEN portrait).
Decision, his: "In the portrait itself, look at the fields and, for example, the parts. This should apply to everything, to all the options
that we can tune. When we hover over an option, we see what that option is about. For whatever part of the hovering we are doing, whether it
is the button to hide it, the label, the button to change the hover, or the order section, just hovering over the element that we want to
move or, when we are hovering over the options for a given element, showing it. Whenever we are going to modify something, we should
highlight it in the portrait, in the element itself, and in the other section of the configuration. Whenever we are pondering modifying
something, I want to immediately see the control that I am navigating over and what it is going to affect."
Read as: "all the options that we can tune" = every control of the tailoring row (both sides' tabs, eyes, labels, hover switches, order
chips, forms, layouts, selects, ranges, back-to-first and copy), the row's own options, a column's picks and the bench's; "the other section
of the configuration" = the other side's controls (the element's for a portrait control, the portrait's for an element control);
"highlight" = a ring.
Consequence: (1) Every such control hovers one card of the house (D-088): its name and where it sits in the head's corner (portrait · show,
element · parts …), one line of what it does, one of what it is now (drawn or not, the form or size now, "1 of 7 sections", the pick mark),
then what it changes (the portrait's section or row, the element's parts, the whole portrait or element). (2) While the pointer or the
keyboard rests on a control, the control is ringed and what it changes is ringed where it is drawn: the portrait's section or row, the
element's part on the clone and in its column, the matching control on the other side (a row the open tab has no control for lights its
section's). (3) What a control lights is his to pick, in the row's head: ring it, fade the rest (my pick, the rest at 28%) · ring it · the
control alone. (4) The card moves clear of a part's preview (D-103) when both are open.
Chosen alone (his to correct, by seeing): the amber ring (yellow on the dark portrait); the fade to 28%; the card's lines; the default.
Proof: by real pointer moves on DELETE /pantry/items/{item_id}'s 429 ending, the page on its own picks: 24 controls (the portrait's eye,
label, hover switch, section and row chips, a form, a row's label in SHOW, a layout, back-to-first, a tab; the element's eye, label, hover
switch, select, order chip, a form, a format option, a range, back-to-first, a tab; the row's look and lights, a column's pick, the bench's)
each open one card, none breaking a rule of the card, the renderer's log empty; a portrait row's form rings that row, the element's stage
on the clone and in its column, and the element's stage control, and fades 33 more; the element's stage row rings the portrait's stage
row and its control there; the three lights do what they say; a control reached by the keyboard the same. The older probe sections open
on the before look with the lights off. Full probe 1077 passed · 1 failed — the failure a stale pin (the row's head gained the look and the lights, each with its pick), re-pinned and passing alone. Build + `--check` current.

## D-110 — The hover cards and the portrait get an after look in Apple's style, beside the lab's on a toggle
Date: 2026-10-13 · Input: the same message.
Decision, his: "For these components for the cars and the portrait, let's use the Apple design skill and have a toggle button that allows
us to see the before and after."
Read as: "cars" = cards (dictated); "the Apple design skill" — no such skill is on this machine, so the after look follows Apple's Human
Interface Guidelines; "these components" = the hover cards and the portrait (the controls keep their look).
Consequence: (1) A toggle, "the look", in the tailoring row's head: before (the lab's) · after · Apple style (my pick). (2) After: the system
font (SF Pro on a Mac, Segoe UI on Windows) and SF Mono for code; the card a dark translucent material with a blur, 14px corners, its
section block a rounded inset; the portrait a grouped list — its sections rounded insets on a near-black ground, hairline separators inset
past a row's icon, labels not in capitals, the view squares a segmented control, a 16px frame. (3) Kept: the frame's 440 × 560, the head's
38px, a square's 26 × 24, 12px the floor of every text, a chip's box as the bench sets it (D-088). (4) Remembered per browser.
Chosen alone (his to correct, by seeing): after as the default; every value of the after look.
Proof: the page opens on the after look (the SF Pro stack, a 16px frame, 440 × 560); "before" puts back the lab's frame (12px) and card
(10px, no blur), the same 440 × 560, and a reload keeps it. Full probe 1077 passed · 1 failed — the failure a stale pin (the row's head gained the look and the lights, each with its pick), re-pinned and passing alone. Build + `--check` current.

## D-111 — A change in the portrait's controls keeps the portrait where it was scrolled
Date: 2026-10-13 · Input: his message after D-109/D-110 were asked (pasted).
Decision, his: "In the show section on the portrait, when I unset it and change the media section, the portrait always goes back to the top
section every time I make that change, instead of staying in its current position. We should fix that so the portrait position doesn't
reset when we change those."
Consequence: the portrait's redraw keeps its scroll and its controls' scroll, for a change in its own controls and for the row's look.
Proof: scrolled to 240px, a form changed in SHOW keeps 240px, the look switched keeps 240px. Full probe 1077 passed · 1 failed — the failure a stale pin (the row's head gained the look and the lights, each with its pick), re-pinned and passing alone. Build + `--check` current.

## D-115 — Before · checks · gives are drawn as the portrait's own rows: each line its name and its own hover, nothing capped
Date: 2026-10-13 · Input: his message after D-111 (dictated, with his configuration for the ending's portrait).
Decision, his: "I'm missing some hovers in the gifts section."
Read as: "gifts" = gives (dictated); "hovers" = a card per line, as every other field of the portrait has (D-105, D-108).
Consequence: (1) Before · checks · gives were the element card's line markup carried into the portrait, so their lines had no hover of their
own. Now each line is a portrait row: the line's icon, its value (chips, pills, code and place as the card draws them), its name, and one
hover. (2) Each line kind has a name (84, for the ending, gate, hook and in-flight value: "answers", "in the contract", "raised inside",
"caught as", "computed header", "read by" …) and a one-line card sentence (34 for the ending's and the screens' lines; any other line takes
its section's sentence). The card is the field's own (D-108): name, section in the corner, the sentence, at most three lines the portrait
does not show. (3) Each line is listed in the parts tab with its eye, its hover switch and its order (D-100, D-105); a line is drawn icon
and value by default, its name in SHOW. (4) The portrait draws every line, in lines mode always: the element card's caps (one before, two
checks, three gives, six in all) and its sentence mode stay on the element. (5) Laid beside, a line section's name takes a column on the left.
Chosen alone (his to correct, by seeing): the names and sentences; icon and value as the default form.
Proof: by real hovers and clicks: on DELETE /cooking/sessions/{session_id}/photos/{slot}'s 401, all 7 lines are rows, each named and
hovering, no card markup left in the portrait; the gives "answers" line hovers its own card by its icon or its value ("answers", in "gives",
"The status the caller gets back, with the words it carries."), a before line its own; the parts tab lists every line, and the "answers" hover
switch takes its card off and puts it back; GET /recipe-creation/gustify/stream's gives draws all 8 lines, a note among them, and laid beside
its name sits 74px left of its rows. The older D-099/D-100 pins re-pinned to the new rows. Full probe 1085 passed · 1 failed — the failure a stale drag (the ORDER list now lists every line, so its drop point sat under the page's pinned header), re-pinned and D-100 passing alone, 9 · 0. Build + `--check` current.

## D-116 — What only gives said moves to Answer and Proof: the message the caller reads, a streamed answer, a header worked out as it answers, the screens that read it, a test that fits
Date: 2026-10-13 · Input: the same message.
Decision, his: "I am also wondering what the difference is between the gifts section and the answer it sends … I am hiding some sections,
mainly because we already have other sections dedicated to those … in the answer, we have everything related to the answer sent. I am
wondering, for example, if these gifts might go in answers or not. We might have the test section, the test that proves it, might go in
Improve."
Read as: "Improve" = Proof (dictated); "the answer" = the Answer view; his Exit hides the answer it sends, the ways and the tests because
Answer, Way and Proof show them.
Consequence: (1) Gives and the answer it sends are the same handover: gives says it in sentences, the answer section in rows. About seven in
ten gives lines repeat the head, the "in the contract" row or the Answer and Proof views. (2) The facts only gives showed now stand in
Answer and Proof. Answer: a "message" row when the caller's words differ from the head's (83 endings, 57 of them "a list of what is wrong,
per field" where the head shows the code); "sent as: a stream, in parts as it is made" on the streamed answer; a header worked out as it
answers says so ("Cache-Control, worked out as it answers"); a section "screens that read it" (the screen that reads it, a screen without a
branch for it, or no screen code). Proof: a test that fits this ending without naming it carries a "fits" chip. (3) Gives stays in Exit,
drawn: his to hide by its eye now that nothing is only there.
Chosen alone (his to correct, by seeing): the message row only where it differs; the screens as their own section of Answer.
Proof: by real clicks: the 422 on DELETE /cooking/sessions/{session_id}/photos/{slot} shows its message beside the head's meaning, with its own
card, and "no screen code reads it"; GET /me's 401 names the screen that reads it; the stream's answer says it is sent as a stream and its
headers are worked out as it answers; DELETE /pantry/items/{item_id}'s ending marks its one test "fits". Full probe 1085 passed · 1 failed — the failure a stale drag (the ORDER list now lists every line, so its drop point sat under the page's pinned header), re-pinned and D-100 passing alone, 9 · 0. Build + `--check` current.

## D-112 — Every portrait section can lay its rows in two columns, names beside or above
Date: 2026-10-13 · Input: his message after D-109/D-110 were asked (pasted; queued behind D-111, built after D-115/D-116).
Decision, his: "We can change the layout for the initial fields. I would like two-column layout options available in the section where it
is, and in all the sections."
Read as: "the initial fields" = what it is (stage, where, how, answer form, in the contract); "in all the sections" = every section of every
view that LAYOUT reaches.
Consequence: (1) LAYOUT gains two options for every section: "columns, names beside" and "columns, names above". The section's rows split
into a left and a right column, read left to right; the section's name, and anything not a row, spans both. (2) Beside keeps a narrow name
column inside each row; above puts the name on a line over its value. (3) Before · checks · gives get them too, their lines split the same
way. (4) Kept per kind and view, said in the copy line.
Chosen alone (his to correct, by seeing): two equal columns, a 14px gap; the names' width when beside.
Proof: by real clicks on DELETE /cooking/sessions/{session_id}/photos/{slot}'s 401: LAYOUT offers both on every section; what it is in two
columns, 5 rows left then right, each under half the section's 414px, names beside their values, then above them; gives in two columns; a
reload keeps them and the copy line says them. Full probe 1092 passed · 0 failed. Build + `--check` current.

## D-113 — A line section can stack each line: a raise's function and place, then its message, then its if as code
Date: 2026-10-13 · Input: the same message.
Decision, his: "In the Before section where we have the functions, I would like to also have the option to have the first line with the
warning sign, the name of the function as it is today, and the line number in the file. The code itself that is mentioned should be in the
second section. The if statement should go into the next row, and if possible, I would like to put it as a code snippet."
Read as: "the option" = a layout beside the others; "the code itself that is mentioned" = what the raise says (its message, which the feed
holds and the line did not draw), so the second line does not repeat the third; "the if statement" = the condition the raise sits inside,
whole, as code. BREAKS IF he meant the full raise statement (the feed does not hold it).
Consequence: (1) Before · checks · gives gain a third layout, "stacked". (2) A raise's line on it: line one, the warning sign, the function's
chip and its place (verifier.py:89) beside it; line two, its message in quotes; line three, `if <condition>:` in a code block, in the code
font in both looks. The inline "if" and condition step aside. (3) Any other line stacked puts its quotes and its code each on a line of its
own under its chips. (4) The message and the if are not drawn in the other layouts.
Chosen alone (his to correct, by seeing): the name "stacked"; the message as the middle line; the code block's look.
Proof: by real clicks on the same ending: before stacked, each of its two raises on three lines — "_get_firebase_app" with verifier.py:89 ·
"GUSTIFY_FIREBASE_PROJECT_ID is not set" · `if _firebase_app is None and not settings.firebase_project_id:` in a monospace font; by default
neither the message nor the if is seen; gives stacked takes the section's width a line. Full probe 1092 passed · 0 failed. Build + `--check` current.

## D-114 — The Overview draws a diagram of the ending, first, in four styles: flow (my pick), hub, outline, lanes
Date: 2026-10-13 · Input: his message after D-109/D-110 were asked (pasted; queued behind D-111, built after D-112/D-113), asked again in his
message after D-111 ("Am I also missing the diagram or diagrams options?").
Decision, his: "I think we can remove the parts in the portrait, so I will probably work with that. We are missing some kind of diagram, a
little explanatory diagram with the ending in the middle, the ways, the paths, and all that, so we can quickly grasp everything linked to
this ending. I would like different options for the diagram to be included in the overview section."
Read as: "the overview section" = the Exit view (named Overview in his configuration); "remove the parts" = his to hide by their eyes, so
nothing is taken out; "different options" = styles side by side in LAYOUT, decided by seeing (D-091).
Consequence: (1) The Overview gains a section "diagram", drawn first, his to move and hide like any other. (2) Its nodes are the portrait's
own rows, so each has an eye, a hover switch and its own card (D-105, D-108); its edges are one drawing behind them, by one law: solid, a
request travels it; dashed, it only relates. (3) LAYOUT offers the diagram four styles and no other section any of them. FLOW: the ways in
from the left as the strip's own marks, each way a run, into the ending in the middle, out to what it hands out, and who relies on it under
that. HUB: the ending in the middle, each kind of thing tied to it in a slot of its own around it (raised by, check, where, ways, answer,
tests, screens). OUTLINE: a short tree, the ending first, a line for each thing tied to it. LANES: the request's six stages side by side, the
way in as a track to this ending's stage, the endpoint's other endings in theirs, this one lit. (4) What is missing is drawn, never hidden:
no test, no way, no screen code, each a dashed node; a success shows no screens. (5) A node's words are cut where it is drawn, whole on its
card; an ending's pill in lanes says that ending whole on its card. (6) The eye on a row his eye already hides (passed checks, D-098) takes
it off the diagram too, and its edges with it. (7) Kept per kind and view, said in the copy line ("diagram (flow)").
Chosen alone (his to correct, by seeing): the four styles and flow as the default (dashed in LAYOUT, "my pick"); three ways drawn at most,
a way past 22 marks folded to its first 9 and last 2; eight tests, four endings a stage, then "+N more"; the edge law; a diagram of up to
360px tall in a 390px-wide portrait.
Proof: by real clicks on five endings: LAYOUT offers the diagram its four styles and no other section any of them; flow on POST /_e2e/seed
draws its 3 ways as 53 marks (the first way's 16 carry their marks' cards) and 7 edges; the eye on the passed checks takes 53 marks to 36
and the edges are drawn again; lanes lights ANSWER and puts the endpoint's 7 other endings in their stages; the ending in the middle hovers
"this ending", another ending's pill hovers its whole name. Swept across all 728 endings in hub, outline and lanes (7963 · 9685 · 16526
nodes): every node a hover, none outside its canvas, no token left unfilled; the tallest diagram 253px in flow, 326 in hub, 339 in outline,
309 in lanes. D-112's LAYOUT pin re-pinned: every section but the diagram gets the columns. Full probe 1101 passed · 0 failed. Build + `--check` current.

## D-117 — An ending's head is the ending: its code as a pill, its own icon, its words, its stage; the body's first line names the view
Date: 2026-10-13 · Input: his message after D-114 (pasted, dictated, with a picture of the head "◎ 500 · UNCAUGHT  Exit" over the row
"⚠ uncaught [500] UNCAUGHT").
Decision, his: "the title is redundant. The first line we show in the portrait and the title itself are redundant. The first line should be
the title of the current section we are on. The titles will be: Overview, Ways, Answers, Tests. That way, we can leave space at the top for
the return code with the background color and the icon that comes next. On Error, we have this red icon. On Narrow to Success, we have this
green icon … Narrow Validation has a schema thing there, and that should be in the title next to the return code, with the background color
for the return code in a pill format. That way, we can remove the middle dot separator, and we will separate things using the icons
themselves."
Read as: "Narrow to Success" = a success ending (the green icon), "Narrow Validation" = a validation ending (the schema icon), dictated;
the stage stays in the head, after the words, led by an icon instead of the dot.
Consequence: (1) An ending's head is its code as a round pill in its status colour, then its own icon (the ending's glyph, coloured by
the look), then its words, then its stage led by the journey's icon; no kind icon, no view name, no dot. (2) The body's first line is the
view's name with the view's icon: Overview · Ways · Answers · Tests by default; the names he had (Exit, Way, Answer, Proof, and the rest)
stay options in the view's name control (D-107). (3) The old first row (icon · words · code · stage) is gone from every view, its facts
now the head. (4) Lighting the view's name in the controls (D-109) lights that first line. (5) A field's card that names its frame copies
the head too, so its lines still match what is drawn. The other kinds' heads (table, schema, function, test) are unchanged.
Chosen alone (his to correct, by seeing): the stage's place (after the words) and its icon (the journey's); the pill's roundness.
Proof: by real clicks on POST /setup/complete's 200, on each of the four views: the head is pill → icon → words → stage, no view
name, no dot after the code, the pill round (radius ≥ 12px) in its status colour; the body's first child is the one title row, naming the
view (Overview · Ways · Answers · Tests); no old first row left. Seen on four endings in both looks: 422 "pydantic error type" INPUT,
429 EDGE (its long words wrap to three lines in the head), two 200s ANSWER. Full probe 1109 passed · 0 failed on the build before the review's two fixes; after them the diagram blocks 17 passed · 0 failed, the sweep of 728 endings in six styles among them. Build + `--check` current.

## D-118 — What the diagram draws is his to choose, a kind at a time: a glyph for each kind under the diagram's styles
Date: 2026-10-13 · Input: the same message.
Decision, his: "Include options to remove fields from the diagram. For example, I might not want to show context that by line 99 there, or
I might not want to show other elements inside the diagrams."
Read as: "context that by line 99" = the "where" node (the file and line the ending is raised at), dictated; "fields" = the diagram's
nodes, a kind at a time.
Consequence: (1) LAYOUT draws a row "what it shows" under the diagram's styles: a glyph for each kind of node the diagram holds, pressed =
drawn; a click takes the kind out of the diagram in every style, a second click puts it back. (2) The diagram's PARTS rows are the same
kinds in the same order (raised by, check, where, stage, ways, passed checks, other endings, status, media, fields, headers, declared,
tests, screens), so the glyph and the PARTS eye are one switch, each showing the other. (3) A kind taken out takes its edges with it and
leaves nothing hollow: a zone, a run, a "+N more" or a line name with nothing left is not drawn, a grid closes its emptied rows and
columns, the outline's trunk ends at its last drawn line, the rail's track runs on to the next stage still drawn. (4) It stays out when
the style changes and after a reload, and the copy line says it. The ending itself is no kind: every edge needs it. (5) The row
lists the kinds the drawn style holds: rail draws no "where", so its row has no glyph for it; spine, hub and outline do.
Chosen alone (his to correct, by seeing): the kinds and their order; the ways' steps one kind, the tests one kind.
Proof: on POST /_e2e/seed in flow, LAYOUT draws six glyphs (the ways in, checks it passes, status, media, declared, tests), the same
kinds in the same order as the PARTS rows; a click on status takes it out (58 → 57 nodes, 7 → 6 edges), the PARTS eye reads not drawn,
the copy line says "not drawn status", a second click puts all back; every kind taken out, in each of the seven styles, leaves only the
ending (no edge, no hollow zone, no "+N more"), flow and hub closing their grid on it; the tests taken out in flow stay out in hub and
after a reload; the outline's trunk ends at its last drawn line; in his default look the mouse on a glyph lights its nodes alone in the
diagram. In rail, the stage names taken out close their column, a stage with nothing left gives up its dot and the track runs on. A read-only review (three lenses,
a skeptic each) confirmed two defects, both fixed: rail kept the rows and gutters of emptied stages (the ending 36px under the way in,
now 12px), and a long way's "+N more" went with its steps alone (now it stays while its passed checks are drawn: POST
/cooking/sessions, 17 of them); the probe check for both fired on the build before the fix and passes after. Lanes gives up its track's
row the same way.

## D-119 — Three more diagram styles that read down a narrow portrait: top to bottom, spine, rail
Date: 2026-10-13 · Input: the same message.
Decision, his: "about the diagrams, I would like more examples and more layouts for the diagram, including one that goes from the top to
the bottom. Maybe include two more options that might accommodate better on this layout."
Read as: "more examples" = more styles to compare side by side (not more endings to flip through); "this layout" = the portrait, about
390px wide.
Consequence: LAYOUT offers the diagram seven styles, the three new after the four, flow still the default. TOP TO BOTTOM: the ways in,
then the ending, then what it hands out, then who relies on it, each under the last; what relates (raised by) hangs off the right margin,
dashed. SPINE: the ending at the top, a line down from it; what comes in meets it from the left, what it hands out leaves it to the
right. RAIL: a track down the left through the stages the request passes before this ending, the endpoint's other endings in theirs,
this one lit, its answer under it. Each follows the edge law (D-114) and his kinds (D-118).
Chosen alone (his to correct, by seeing): the three styles and their order; top to bottom is my pick of the three, flow stays the
default.
Proof: LAYOUT offers the diagram its seven styles (flow · hub · outline · lanes · top to bottom · spine · rail), flow my pick and
no other section any of them; by real clicks on five endings, each style's every node a hover of its own card, inside the canvas, words
never under 12px. On POST /_e2e/seed: top to bottom draws 3 runs and 5 edges; spine 6 edges to and from its line; rail the stages down
to ANSWER, lit, the track through them. Swept across all 728 endings: 11699 nodes in top to bottom, 12215 in spine, 17209 in rail, every
node a hover, none outside its canvas, none taller than 360px, no token unfilled. Seen at about 390px in both looks: the tallest of the
three 267px (spine, DELETE /me's 429).

## D-120 — The machine: the endpoint drawn in perspective, the ending its stop
Date: 2026-10-14 · Input: his message of 2026-10-14.
Decision, his: "check this file, which is an HTML file that we are creating for Archie … We use Anatomy, a tool that creates this kind
of visualization. I would like to see if we can create this kind of visualization for the portrait section on the overview as a
replacement or something to the side in the elements for the diagram section."
Read as: "this file" = Archie's `docs/gabe/design/ui-reorg/blocks/explainers.html` (read only; Archie is another project). An eighth
diagram style, picked in LAYOUT, that REPLACES the flat drawing — not one beside it: the portrait is about 390px wide and the diagram
stays under 360px, so a second drawing has no room.
Consequence: LAYOUT offers the diagram eight styles, "machine" last, flow still the default. The endpoint is a small machine seen
from above at an angle: the caller at the left, a belt through five stations (EDGE a door, GATE a barrier, INPUT a hood, HANDLER a
turntable, ANSWER the out tray) and a pit behind the handler for UNCAUGHT. The request, a blue puck, rides the belt to the stage that
ends it; that stage lit in the ending's status colour, the stages after it pale, the answer arcing back to the caller with an arrow.
Its words are the portrait's rows like every style's: each stage's name under it with the endpoint's other endings there (four a
stage, then "+N more"), the pit's name and its pill on one line over it; the ending above its stage, a dotted pointer down to it; what
comes in at the top; what it hands out and who proves it below. His kinds (D-118) take its nodes out like any style's.
The projection is our own few lines (`_ae-mach.js`, `mcP`), not Anatomy's kit: the permission check refused to bring a third-party
file into this repo. The kit is MIT, pure SVG math (wheresryan22/anatomy @ dbf697a); swapping it in is one function's change if he
allows it.
Chosen alone (his to correct, by seeing): the camera (76° around, 27° up); the shapes of the stations; the colours (the request blue,
the stop its status colour, the rest grey); the pit's name and pill on one line, so the drawing never steps down under an ending drawn
on the right; the drawing at its own 390px, centred in a wider portrait (the first full probe caught it grown to 367px at 414 wide).
Not built: motion (Archie's riding dots), a second camera, the ending's check and place on the machine (left to the facts, as rail and
lanes leave them).
Proof: full probe 1111 passed · 0 failed. Swept across all 728 endings in the machine: the tallest 357px, none outside its canvas, no stage column spilling
below the drawing. A new rule for every style, two nodes never over each other: 0 overlaps across 728 endings in each of the eight
styles (the machine's first build had one: the pit's column under the ending drawn on the right). Seen at about 390px in both looks on
one ending per stage.

## D-121 — The lab's look, grouped: each portrait section on a card of its own
Date: 2026-10-14 · Input: his message of 2026-10-14, with a picture of the Apple look's portrait.
Decision, his: "We are not using the Apple view style in the end, but I would like to extract a couple of things from there. As you
can see, for example, they are using background colors that highlight the content in each section. That allows every section to be
grouped better visually instead of having a plain, huge section. I would like to do something like that, if possible, in our style."
Read as: "not using it in the end" = the Apple look stops being a candidate for the default; its code stays, one click away (removing
it is a separate small change, his to call). "a couple of things" = he named one, the section backgrounds; the others are his to name.
"in our style" = the lab's font, mono heads and near-square corners kept; only the grouping taken.
Consequence: the look offers three: lab, lab grouped, Apple style; lab grouped is the pick. D-110's names ("before", "after · Apple
style") read as one pair, so with a third look they become "lab" and "Apple style". In lab grouped the record lies on the lab's darkest
ground and each portrait section (the diagram, what it is, before, checks, gives, the answer it sends) sits on a card of the lab's
panel colour, a line around it, 6px corners (Apple's are 12), 8px between cards. A section holding a table keeps the table inside its
card, a line above it. The plain lab look is unchanged.
Chosen alone (his to correct, by seeing): the two names changed; the card colour (the lab's own panel, not a new one), the darker ground under the cards, the
6px corners, the 8px gap; lab grouped made the pick.
Not built: Apple's other parts (its font, its blue, its rounded heads); the Apple look's removal.
Proof: full probe 1112 passed · 0 failed. On GET /recipes's invalid token (401): a fresh page opens in lab grouped, each section a card rgb(24, 33, 54) at
6px over rgb(12, 19, 34); plain lab has no card; Apple's cards rgb(28, 28, 30) at 12px. Seen in all three looks on that ending.
By real clicks (the board's GET /recipes → the ending's tailor square → the head's "the look"): lab, then lab, grouped, the page
following each; the machine on a grouped card, its pit's name on the card's own colour. The rename came after the full probe; the
walk and the build check ran after it.

## D-122 — A cell's name on one line
Date: 2026-10-15 · Input: his message of 2026-10-15, with a picture of an ending's Ways view (his config: about the ways in cells).
Decision, his: "About the ways that reset, can we compress that a little bit because it's using two lines, and I would like to use it in
just one line, as you can see in the image?"
Read as: "the ways that reset" = the cell "ways that reach it" (dictated). "Compress" = the cell takes the room its name needs; the name
is never wrapped and never cut. The rule belongs to the in-cells layout, so every section laid out in cells gets it.
Consequence: in cells, a cell is at least as wide as its icon and its name on one line, and the line's room is shared out among the
cells on it; a cell that does not fit goes to the next line and takes its width. On his 401: "ways that reach it" and "steps per way"
side by side, "where" under them, its path on one line.
Chosen alone (his to correct, by seeing): a name widens its cell rather than being cut with "…"; the narrowest cell stays 124px, as
before.
Proof: full probe 1113 passed · 1 failed — the failure the new D-123 check's own (it read the look's empty `"wg":null` as a stored pick); fixed, the D-122 · D-123 block run alone 2 passed · 0 failed. On his 401 and on POST /setup/complete, about the ways in cells by a real click: every cell's
icon and name on one line (the longest, "steps every way shares"), none overflowing.

## D-123 — The ways and their steps: each step once, the ways that take it beside it
Date: 2026-10-15 · Input: the same message.
Decision, his: "The relationship between the ways and the steps: are the steps related to the ways in some way? If so, we might need
another column to say which way corresponds to which steps, or are they something completely separate? If they are related, we need to
find an example where we have more than one way."
Read as: related — a way IS its steps: the steps a request meets, in order, on one route to the ending. 713 of the 728 endings have one
way; 14 have more (12 two, 2 three) and one has none. The view put a caption over each way and drew every step again under it, so
POST /setup/complete's 200 (ways of 16, 18 and 20 steps, 15 shared) drew 54 rows.
Consequence: where an ending has more than one way, LAYOUT gains "the ways drawn" under the ways' own layout, with three drawings. EACH
STEP ONCE, ITS WAYS BESIDE (my pick; his column): every step once, in the order a request meets it, a number per way in its own slot,
muted where every way takes the step, lit where the ways part (54 rows become 22, 7 lit). A LIST PER WAY: D-107's, kept. TOGETHER, THEN
APART: the 12 steps every way takes before they part, once, then each way from there (30 rows). A step's card says which ways take it.
One way draws as before, in all three.
Chosen alone (his to correct, by seeing): the three drawings and my pick; numbers in slots, not colours; muted where shared, lit where
they part; the column at the row's left; where two ways part, the earlier way's steps first; the control only where there is more than
one way.
Not built: naming a way by what parts it (POST /setup/complete's three are a replay, a setup already completed, and everything else)
instead of a number; the diagram (D-114) still draws way 1 only.
Proof: full probe 1113 passed · 1 failed — the failure the new D-123 check's own (it read the look's empty `"wg":null` as a stored pick); fixed, the D-122 · D-123 block run alone 2 passed · 0 failed. Measured by real clicks on POST /setup/complete's 200 (22 rows · 54 · 30) and GET
/recipe-creation/gustify/stream's 422 (ways of 5 and 8: 8 rows, 3 lit, the three steps only way 2 takes); each way's steps, read back
from each drawing, are the same in all three. By real clicks from a fresh page: the board's POST /setup/complete → the ending
column's list, "200 · reply of 6 fields" → its tailor square → the portrait's Ways square → LAYOUT → "the ways drawn", my pick pressed.


## D-124 — The ways as lanes: a lane per way, its steps as icons
Date: 2026-10-15 · Input: his message of 2026-10-15, on D-123's drawings.
Decision, his: "This dynamic layout for endpoints that have more than one way into them is not ideal. Could we also find a
representation like when we show the different steps, where we group them and transpose them only as icons with color in a different
dimension? We show them as rows instead of columns, and we can clearly see the routing between the different ways or paths of the
endpoints."
Read as: "like when we show the different steps" = the element's strip of marks, each step one coloured icon. "Transpose … rows instead
of columns" = each way a row running left to right, its steps along it, the words of each step moved to its hover. "Group them" = the
steps the ways take together drawn once, over the rows of those ways. "The routing" = where the rows run together, part and rejoin
must show at a glance.
Consequence: a fourth drawing, A LANE PER WAY, ITS STEPS AS ICONS, becomes my pick in "the ways drawn" (D-123's three stay, one click
away). Each way is a lane, its number at its left; each step is the strip's own icon in its kind's colour (a check that passes pale, as
the strip draws it), once, in the order a request meets it. A run of steps the same ways take is ONE box spanning those ways' lanes; a
lane's line runs behind, from its first box to its last. On POST /setup/complete's 200: 22 steps in six boxes — 12 all three ways take,
then way 1's replay fork, 2 steps ways 2 and 3 share, way 2's fork, way 3's three, then 3 all take again. A step's card says its words
and which ways take it (way 1's steps keep their marks' cards, D-105, which say the step). Each kind's eye reaches the lanes (the passing
checks hidden leave 9 of 22); a step's form and the names' layout are the other drawings', so SHOW and LAYOUT leave them out while the
lanes are drawn.
Chosen alone (his to correct, by seeing): the lanes made my pick; the box per run, not a connector per step; boxes the ways take apart
lit in the accent, shared ones plain; the lane number as a chip, with no hover of its own; the icons shrink to fit (the feed's longest,
relief-accept's 25 · 25, at 11px) rather than wrap; the caption "{n} steps · a lane per way".
Not built: a lane named by what parts it instead of a number; the diagram (D-114) drawing every way.
Proof: full probe 1116 passed · 0 failed (the run before stopped on an older hover check that looked for way 1's step as a row of its
own; re-pinned to find it in a box, the portrait checks alone 16 passed · 0 failed, then the full run). The D-124 check, made to fail
twice on purpose (the lines cut one box short; the boxes one lane short), fails both times. Measured by real clicks on POST
/setup/complete's 200 (3 lanes, 22 steps, 6 boxes, 4 lit; the icons 12px) and on relief-accept's 200 (25 · 25 steps, 26 drawn once,
11px), both inside the portrait; each way read back from the lanes gives the same steps, in the same order, as the column, the list and
the fork. By real clicks from a fresh page: the board's POST /setup/complete → the ending column's list, "200 · reply of 6 fields" → its
tailor square → the portrait's Ways square — the lanes drawn on opening → LAYOUT → "the ways drawn", the lanes pressed and my pick.



## D-125 — His Ways view ruled; long boxes wrap; a step's detail on a click
Date: 2026-10-15 · Input: his message of 2026-10-15 with a screenshot of POST /cooking/sessions's 201, on D-124's lanes.
Decision, his: "examples · the portrait · ending · Ways · sections about the ways (in cells): ways that reach it, steps per way, steps
every way shares, where → the ways (a lane per way, its steps as icons) · not drawn — (your choice) This would be the default
configuration for this screen. I really love the new way that we are drawing the ways. The only thing would be if we can use more rows
in the sections where we have many icons. We have VR icons because the idea is that we can click them and, below them, show the detail
about them: one detail at a time."
Read as (dictated): his pasted line is the Ways view's default — the one change from mine is about the ways in cells; the lanes stay
the pick. "More rows" = a box with many icons wraps them onto more lines instead of squeezing one line. "VR icons" = bigger icons: they
are buttons, and a click draws that step's detail under the lanes, one at a time.
Consequence: on a fresh page the Ways view draws about the ways in cells, and its copy line is his paste word for word, the mark now
"(my pick)" because his look is the default. The lanes are ONE grid: a row per way, a column per box, each lane's line a grid item
from its first box to its last, under them. Icons are 16px in a 22px button (were 12px, squeezed to 11). Each column's width is shared
top down so the lanes stay as short as they can: each box starts on one line; while the lanes are wider than the section, a box gives
up an icon where that costs the fewest lines; each box then evens its lines (16 steps on 2 lines of 8, not 15 and 1); width left over
goes back to the box with the most lines. On POST /cooking/sessions's 201 (20 · 23 steps, 24 drawn once): the 16 shared on 2 lines of
8. On POST /setup/complete's 200 (22): the 12 shared on 3 lines of 4 (the plain CSS grid gave 6 lines of 2). A box on one lane hugs its
icons; a box across lanes stretches to hold each lane's line. A click on an icon presses it and draws its detail under the lanes: its
kind, what it does, how it reads in the code (a check's outcome and words as written, a call's function, a fork's condition, only when
the words do not already hold it), the file and line, and its step number on each way that takes it ("step 5 of 20 · step 5 of 23").
Clicking another icon switches the detail; the same icon again, its ✕ or Escape closes it; Enter opens it. A step's card ends "click
to see its detail below the lanes" ("click to close its detail" while open). The detail is not in the look: a redraw closes it.
Chosen alone (his to correct, by seeing): the fit rule (fewest lines, evened) over the grid's even split; 16px icons in 22px buttons;
the detail as a card under the lanes rather than a popover; its lines and their order; the caption gains "click a step for its
detail".
Not built (still open from D-123/D-124): a lane named by what parts it; the diagram drawing every way.
Proof: full probe 1119 passed · 0 failed (the first run stopped at 1118 passed · 1 failed: the width sweep never re-fit, because the lab page,
opened later in the same browser, hid the portrait's page, and a hidden page runs no resize observer or animation frame; the probe now
brings the page to the front for the lanes; a second run lost its browser in a later sweep, under another session's load, outside the
lanes). The portrait block alone 19 passed · 0 failed. Six breaks made on purpose each fail: the step numbers one off; the same click
not closing; the boxes not wrapping; a box across lanes not stretching to hold their lines; the lines not evened; the open detail
counted as the portrait's own words. Measured on a fresh page (the portrait 392px wide): POST /cooking/sessions's 201, the 16 shared on
2 lines, then 1 · 4 on 2 · 3 on 2; POST /setup/complete's 200, the 12 shared on 3 lines; relief-accept's 200, 12 on 3 · 1 · 1 · 12 on
2; at 280 · 320 · 360 · 392 · 414px the setup lanes take 6 · 3 · 3 · 3 · 2 lines. By real clicks from a fresh page: the board's POST
/cooking/sessions → the ending column's list → its tailor square → the portrait's Ways square — about the ways in cells, the lanes, "24
steps · a lane per way · click a step for its detail" → the first lit fork → its detail ("existing is not None · this way takes it ·
services/cooking.py:130 · step 17 of 20") → the third shared step → the detail switched ("under the global limit: 120 per 60 seconds
· else 429 Rate limit exceeded. Try again shortly. · middleware/rate_limit.py:121 · step 3 of 20 · step 3 of 23") → its ✕ → closed;
no page errors.


## D-126 — The ways' detail always open: on the first step, or on the ending
Date: 2026-10-16 · Input: his message of 2026-10-15 with a screenshot of POST /cooking/sessions's 201, the lanes with a step's detail open.
Decision, his: "By the way, this screen on the ways for the endings should always have something open in the ways at the bottom. Whatever
it is should be the first one, or maybe the actual ending. I let you decide that, but it should always have something open. We just select
different things in the ways, but something should always be open so that space is always used."
Consequence: the lanes are drawn with one step's detail open, and one is always open: a click on another step opens its; the open step
again, Escape, or anything else leaves it open (the close button is gone). "The detail opens on" in LAYOUT, under the ways drawn while the
lanes are: the first step (my pick: the head already names the ending) or the ending — the way out every way reaches, the last exit icon.
His pick is remembered in the look and named in the copy line: "the ways (a lane per way, its steps as icons, the first step's detail
open)". The step's card ends "its detail is open below the lanes" while it is the open one.
Chosen alone (his to correct, by seeing): the first step as my pick; the switch as two glyphs under the ways drawn.
Proof: full probe 1119 passed · 0 failed; the portrait block alone 19 passed · 0 failed. The D-125 check re-pinned: drawn open on the first
step, no close button, the same step again and Escape leave it open, every step by a real click opens its own; "the ending" opens the way
out (step 21 on POST /setup/complete's 200, "the way out · 200 · ANSWER"), named in the copy line, "the first step" forgets it. Three
breaks made on purpose each fail: the open step closing on a second click; nothing open when drawn; the switch ignored.


## D-127 — A word of ours says, on its card, what it means
Date: 2026-10-16 · Input: his two messages, with a screenshot of the status card on POST /cooking/sessions's 201 in Answers.
Decision, his: "I have seen that there are different kinds of fields where, when we hover over them, we show information. There are fields,
for example, about the line where something is defined. There is no doubt about what that is, or about the object in the code that we are
returning. That's something else also related to the code. There are some fields that are encoded in our scripts, like here: the status
`created`. In this context, `created` means something in terms of the structure and in terms of what we deduce from the code. Any kind of
field that we have this way is part of a list of other fields or static values that we define in a given variable. That doesn't really
carry a meaning deeper than the one that we give when we extract the information from the codebase. We should define in place what that
is about in this context." · "Talking about the information that we show on hover".
Read as (dictated): a field whose value is a fact of the code (a file and line, the object returned, a field's name) needs nothing more; a
field whose value is a word from one of our own lists (a status, a role, a stage, an answer form, "declared", "reads + writes", a lifetime)
gets a line on its card saying what that word means here.
Consequence: such a field's card carries, right under what the field tells, one line led by the value as the portrait shows it: "Created
(201): the request worked and something new was created" · "declared: the route's declared responses list this status, so the API's
documentation shows it" · "none beside the body: the code sets no header of its own on this answer" · "ANSWER: it leaves as the answer goes
back, where every success leaves". Twenty-two lists: a table's and a schema's channel, a schema's extra fields, a function's role, level
and commit, an ending's stage, way out, answer form, contract, headers (when none), status and stream, a corpus, a test's state and role, a
gate's role and level, a hook's role and kind, an in-flight thing's kind and lifetime; the Overview's diagram draws status and contract with
theirs. The words are the page's own (`ex.pf.voc`), else the lists' existing plain lines (the status words, the roles, the lifetimes). This
partly reverses D-108's "the field's value is never said again": for these values the value leads the line that defines it. A field whose
value is a fact of the code carries no such line.
Chosen alone (his to correct, by seeing): the form "value: what it means"; the tag glyph; each definition's words; a diagram lane's stage
keeps its card, which already says what the stage means.
Proof: full probe 1126 passed · 0 failed; the two card sweeps alone 6 passed · 0 failed. Made to break, each fails: no definition line —
the D-127 check and the Way · Answer · Proof sweep; a list with no words of its own, and a code fact given a list (728 endings wrong) — the
D-127 check; the contract row with no list — the sweep.


## D-128 — Answers' first section bare; one line between a card's groups
Date: 2026-10-16 · Input: his message with a screenshot of the meaning card on POST /cooking/sessions's 201 in Answers.
Decision, his: "The 'What it means' title is not needed. It's redundant. It's assumed that we will define what it means inside. Also, be
careful with the double lines, double redundant lines. As you can see in this screenshot, in the hover, we have some redundancy on the
separator lines."
Consequence: Answers' first section draws no heading; its name stays for LAYOUT, the copy line and the top right of its fields' cards, as
"its facts" already does. On every card the line under the head's lines is taken out when a block's own top line or the footer's follows
it, or when nothing does, and a block that shows nothing is hidden: the meaning card drew two lines straight over each other, now one; the
contract card ended on a line with nothing under it, now none. The guard holds every card to it with three rules of the card's form: two
lines with nothing between, a line with nothing under it, a block that shows nothing.
Chosen alone (his to correct, by seeing): the section's name kept at the top right of its cards.
Proof: full probe 1126 passed · 0 failed. Made to break, each fails: the cards left untidied — the D-128 check and both card sweeps;
Answers' first section with its heading — the D-128 check.


## D-129 — His Answers and Tests looks ruled
Date: 2026-10-16 · Input: his two pasted lines, "config for answers on ending portrait" and "config for tests portrait".
Decision, his: "examples · the portrait · ending · Answers · sections what it means (in cells): status, meaning, message, answer form, in the
contract → the body (in cells): field → beside the body (name beside): media as icon · value, headers as icon · value → the rules that
refuse the body (name beside): rule as icon · value → screens that read it (name beside): no branch · not drawn — (your choice)" ·
"examples · the portrait · ending · Tests · sections about the proof (name beside): tests as icon · value, passing as icon · value,
statuses it checks as icon · value, test files as icon · value, corpus as icon · value → tests that prove it (name above): tests that pass
· not drawn — (your choice)"
Read as: each line is its view's default, as his D-125 paste was. Where they differ from mine: what it means in cells (was names beside);
beside the body's rows and the rules' rows as icon · value; about the proof's rows as icon · value; tests that prove it with names above
(was beside). The rest of his Answers line (message, answer form, the rules, screens) is what the ending he copied it on has: on a fresh
page it is, word for word, the line of POST /cooking/sessions's 422 and of three more endings; his Tests line is that of 177.
Consequence: a fresh look draws his; its copy line is his paste less the "as icon · value" (that form is now the first, so unnamed),
marked "(my pick)". The stream and the failing tests, in neither line, take the first form of their sections' other rows.
Proof: full probe 1126 passed · 0 failed; the portrait block alone 20 passed · 0 failed. Made to break: icon · value taken away as the
sections' first form — the D-129 check fails.


## D-130 — His Overview: the diagram and before, three styles on the title row
Date: 2026-10-16 · Input: his pasted Overview line and his dictated message.
Decision, his: "examples · the portrait · ending · Overview · sections diagram (machine): raised by, stages, the ways in, checks it passes,
other endings, status, media, the body's fields, in the contract, tests that prove it, screens that read it → before (stacked): raised
inside · not drawn what it is, checks, gives, the answer it sends, ways that end here, tests that prove it (your choice)" · "Overview will
have two sections: just a diagram and the Before, and that's it. On the diagram, we will show different kinds of diagrams, and the
default one will be the last one, the machine one. … I want the lanes one, the top-to-bottom one, and the machine one to be available.
Those three should be in the same line, like the three buttons should be in the same line. That is the [diagram] title, but on the right
side, at the end of that row."
Read as: his line is the Overview's default, as his D-125 and D-129 pastes were; "diary" is "diagram".
Consequence: a fresh Overview draws two sections, the diagram in machine and before stacked; what it is, checks, gives, the answer it
sends, the rules, ways that end here and tests that prove it start in "not drawn", his to bring back. On a fresh page his line is, word
for word, the copy line of 108 endings (DELETE /pantry/items/{item_id}'s 401 among them), marked "(my pick)". The diagram's title row ends
in three buttons on one line, lanes · top to bottom · machine, machine pressed and dashed as my pick; a click redraws the diagram and is
saved like any LAYOUT pick. "Back to the default" comes back to his.
Chosen alone (his to correct, by seeing): LAYOUT still offers all eight styles, machine now the dashed one — one word from him and the
other five go; the title-row buttons 24px.
Proof: full probe 1126 passed · 0 failed. Made to break, each fails: no Overview default — the three D-130 checks; no title-row switch —
the D-130 check, and its clicks time out. The first full run stopped at 5 failed and one block thrown: D-100, D-103 and D-109 were written
against the probe's own saved Overview (flow, before above). Re-pinned (CHANGED D-130): the probe opens on his default, or on the page's
picks with that Overview where a check needs every section.


## D-131 — Every kind's portrait as the ending's: the element in the head, its rows in their first forms
Date: 2026-10-16 · Input: his message, "I want you to do an analysis about these fields because I would like to propagate those patterns
into the rest of the kinds of elements. considering current configuration for the card and portrait"; the field-rules page (artifact
1mfUrmnmcoKdJfrZpcGTGY, v2 after its Gabe review); his goal: "once the probe comes with answers, proceed with recommended options for the
review and apply changes on all endpoints.html file for cards and portraits, then apply these changes in endpoint lab".
Read as: the review's recommended options are its MVP tier, which lifts the BLOCK (30 → 73): "name above" made a row's own form, the
before · checks · gives baseline corrected to D-130, four unplaced rows placed, the card read part by part, the page put through the chrome
gate, a test's name and the doubled view name corrected. The rule row of his D-129 Answers look (the field it sits on shows only on
hover) changes his ruled look, so it waits for his yes, as the page's third pick says.
Consequence, the bench: on a fresh page every kind's portrait holds the element in its head, its own glyph (a table's block glyph, a
function's in its role's colour, a gate's, a hook's station, an in-flight value's) and its name. The view's name leaves the head and is the
body's first line (Record · Shape · Wheel · Keys · Case), as the ending's is (D-117); with nothing drawn the head keeps the kind and the
view. Rows open in the page's first forms. Icon · value where the label only says what the icon and the value do: a table's entity,
model, file and channel; a schema's channel, entity, body, file and who else returns it; a function's role, entity, level, file, size and
commit; a test's file, corpus, state and role; a gate's role, where, file and what it gives; a hook's role, call kind, file and what it
sends; an in-flight value's kind, where it lives, where it is set and by whom. A new form, "icon · label, value under", where the value
is long: a function's doc, a test's name, a gate's condition, an in-flight value's value. The name kept where it says where or which (a
schema's parent and extra fields, a function's does and inside, and every row not named here). A function's and an in-flight value's
pattern are laid with their names above; before, on a gate, a hook and an in-flight value, stacked as the Overview's (D-130). A test's and
a hook's card draw their file as glyph and word, as a function's does.
Consequence, the lab: the endpoint lab's table (record, shape, wheel, keys), its schema and function records and its Case take the same
head and the same first forms. What the record's first line carried about the element moves up with its glyph: a schema's docstring icon, a
function's commit dot. The Case is drawn as the records are, its fact tags on the same rows. The path, the exit and the section map keep
their heads. The lab has no controls for the forms: the bench is where they change.
Chosen alone (his to correct, by seeing): every first form and layout above, dashed in SHOW and LAYOUT as my picks; a function's head
glyph in its role's colour (muted where the map has no key for it); the lab Case's row icons, the bench's.
Proof: full probe 1130 passed · 0 failed; the lab's probe 1571 passed · 0 failed; the bench's D-131 block alone 4 passed · 0 failed, the
lab's alone 7 passed · 0 failed, on the lab and on a copy of it with nothing broken. Made to break, each fails. The bench: no first forms
— every kind, and the gate's SHOW check; "under" drawing the value beside — the test's and the gate's rows (a long value wraps under by
itself, a short one sits beside); the head keeping the view's name — every kind; no first layouts — function, gate, hook, in-flight value;
the card's file the word — the card check. The lab: no first forms, the head keeping the view's name, the first line no title — table,
shape, function, case; "under" beside — function and case; the glyph left on the record line — shape, function, case (a table's head
takes the data part's own glyph). The first full runs stopped at 3 failed each, all pins on the old markup: the hook's copy line and the
alignment check's five kinds with a text-led line (the hook's file now leads with its glyph: four), the table's name read in the body
twice, the case's rows as the old rows. Re-pinned (CHANGED D-131).
Amended the same day, with the field-rules page's v3 (the review's remaining findings, on the page's wording: the forms named as the
bench names them, a real stacked line, a count with its unit as icon · value, rule 3 dropping a label and never data such as a hook's
onSuccess, the ways' detail always open, the table's four views): a gate's level opens icon · value too. Each of its five words (app-wide,
at login, in a dependency, in the handler, inside a call) says where the check runs, so its label only repeated it; the page had kept it on
rule 5. Proof: full probe 1130 passed · 0 failed; the D-131 block alone 4 passed · 0 failed; made to break, the gate's level keeping its
label fails the per-kind check on the gate alone, and no first forms still fails every kind. The lab draws no gate, so it is unchanged.



## D-132 — Each rule beside its field on an ending's Answers
Date: 2026-10-16 · Input: his answer to the field-rules review's F6 ("D-129's rules row as icon · value drops the field name: 'missing',
'ge=1' with no 'query.limit'"), asked as a question with three looks drawn: field beside (my recommendation), his look kept, the field
inside the value. He chose "Field beside".
Consequence: on an ending's Answers, the rules that refuse the body open as icon · label · value: each rule's field (body.recipe_id,
query.limit) is its label, beside the rule and its value (greater_than_equal · ge=1). Two rules on one field, or one rule on two fields,
now read apart without a hover. The rest of his D-129 look stands: what it means in cells, beside the body as icon · value, Tests as he
pasted. His copy line is unchanged, a first form being unnamed either way; icon · value stays one click away in SHOW.
Proof: full probe 1130 passed · 0 failed; the check alone passes on the bench (POST /cooking/sessions's 422: four rules, each beside its
field) and fails on a copy of the bench whose rules open as icon · value again. The field-rules page's third pick and its Answers row
say the ruling (artifact 1mfUrmnmcoKdJfrZpcGTGY, v5). Re-pinned (CHANGED D-132): the D-129 check's rules, icon · value → icon · label · value.



## D-133 — A function's portrait in views, its Overview a diagram
Date: 2026-10-16 · Input: his message, "Now let's move to the next one. Well, the ending is close to something that happens, like a bell, so
we will leave the data elements to the end. We will skip the table schema for now, and we'll go straight to function. On function, when I
selected it now, I still see many things that need to be reviewed. Among them, portrait doesn't have sections. It only has a record
section … I selected the first function, which is post start session. Make sure that we have functions from different kinds. I think that
we have accessor, pure, gate, and color. I don't know if there is more, but if there is, we should have examples too … at least we need
diagrams, just like we did on the endings."
Read as: "color" is caller (the roles are accessor · caller · pure · gate, and none); "sections" are the portrait's views. The roles'
examples on POST /cooking/sessions: post_start_session (caller, the endpoint's own function), AuthContext.require_household (gate),
start_session (accessor), concurrent_cook_cap_for_tier (pure), get_idempotency_key (none, called off the walk), with
FirebaseTokenVerifier.verify three calls down, assert_recipe_allergen_safe whose raise maps to no status here, and derive_restrictions,
which the map knows by name only.
Consequence: a function's portrait opens on Overview, among Overview · Calls · Data · Decides · Record. Overview is a diagram with the
function in the middle, then its facts (role, entity, level, file, size, whether it commits, doc). Above it, who calls it: the route for the endpoint's own
function; otherwise the chain from the endpoint's own function down, rebuilt up the levels by the name each level says called; otherwise the
one the handler's chain names. Below it, what a request travels on: its calls (each in its role's colour, with the statuses that call can end
the request with), the tables it touches in its own body, its own refusals, what it returns. Dashed, what only relates: its file, the
errors it raises (with the status each becomes here), the patterns it takes part in. Calls lists who calls it and what it calls; Data
whether it commits, its own tables (each hovering its mark) and the tables its calls reach, with the functions that reach them; Decides its
own checks (the status, the words the caller reads, the condition as written), the calls that can end the request and with what, its
raises and where each is. Record stays the lab's. Each view is drawn in sections of rows, so PARTS, ORDER, SHOW and LAYOUT reach it.
The diagram keeps the ending's law and zones, in seven styles: top to bottom, flow, hub, outline, spine, and lanes and rail by level of
calls where the ending's run by stage. Lanes put the endpoint's levels side by side, each holding that level's functions as glyphs (who
calls it ringed, what it calls full, the rest pale), the function lit in its own. The machine stays the ending's. The title row offers
top to bottom · rail · lanes.
Chosen alone (his to correct, by seeing): the four views and their names; top to bottom as the first style, dashed as my pick; the three on
the title row; who calls it cut to three (the first, a count, the last) and each kind of node to six, with a count; a function returning
None draws no return node (its facts still say it).
Proof: full probe 1136 passed · 0 failed (the 1130 before and the D-133 block's 6); the D-133 block alone 6 passed · 0 failed on the bench, and 2 failed on a copy of it whose function portrait opens on Record again (the views, the judge's silence). The judge fires on ten reads doctored to break each rule (views, opening view, the diagram's callers and style, the callers' count, a table of its own and one through its calls, a raise, a call that can refuse, the sections' order), each time naming only the rule broken. Walked by real clicks, every view and every style of the eight functions: no page error, no node past the canvas. The first full run stopped at 3 failed. Two were the change itself: the
function's kinds of node had been written into the ending's table, so a way's call step became "what it calls" and no longer left with the
ways in (D-118 caught it: each kind of element now keys its diagram's rows in a table of its own); and no opening view drew whether a
function commits (D-127's list "commits" had no field), so the Overview's facts carry it again. The third was a pin on the old markup.
Re-pinned (CHANGED D-133): the D-099 check's views and source for a function (Overview, drawn from the bench); D-100's function look
kept apart from the ending's (diagram · about, top to bottom · name beside); D-104's and D-105's pattern
rows, read on Record; D-131's function check, on Overview, its patterns section checked by D-133 on Record.

## D-134 — A function's rows: each call its level, the chips placed, statuses as pills, a second line; the Overview holds all of Record, and a Tests view
Date: 2026-10-17 · Input: his message, "Now start the part where we refine what we show. In the calls section we show different functions
with their type and level on the right side. That level, like L0, appears on all the functions. If so can we show all the functions as we
show who calls them? Also if L0 is constant, as are L1, L2, L3, L4, and so on, that will reduce the space we allocate for that column's
width. For the type, color should be all the way to the right … I would like to try putting the type, like color, before the name of the
function. I would like to do the same for data, putting the operation before the table name … maybe in two lines with the title, as we show
in table touches. In the second line, we put the via something … The return codes are generally shown not in squares but in peels, and I
would like to keep that kind of layout. Finally, record is almost perfect … Everything that is in record should be on overview … What I'm
missing instead of record is test. Just like we had in the ending tests function section, we are missing the test section or evidence
section in functions."
Read as: "peels" are pills; "the type, like color" is the role chip (and, by his "the same for data", a table's read or write and a check's
status). "Try" makes before-the-name an option, and his first instruction, all the way to the right, the default. "Instead of record is
test" read both ways: a Tests view of its own, drawn as the ending's Tests, and a tests section in Record, which the Overview carries because
it now holds all of Record.
Consequence: in Calls, each call is labelled with its callee's level as who calls it is (the item one level down; "—" when the walk never
reaches it), and a section whose labels are all levels narrows its label column to one level's width. A row of Calls, Data or Decides is
its name, what follows the name, a note, and its chips; LAYOUT has a row per view ("the chips sit": at the row's end · before the name ·
right after the name). At the row's end the chips are flush right, after the note. Before the name they are one column as wide as the
view's widest, so names line up across its sections; a row with no chip keeps the column (an empty slot, or a dashed "—" pill where a status
is missing). A row's first line never wraps away from its chips; a long name breaks at its joints. A table its calls reach says "via …" on
a second line of its own, and so do a check's condition under its words and a raise's place. A status is a pill, round, everywhere in the
function's portrait. The Overview is the diagram, then all Record holds: its facts, the tables it touches, the functions it calls, its
patterns, the tests through it. Record gains that tests section, and a Tests view (before Record) draws the tests whose way runs through it
as the ending's Tests does: about the proof, then each test with its statuses and place. The diagram draws a dot per test (up to eight, more
than five in two even rows, the rest counted) in every style, or a "no test" node.
Fixed on the way: the diagram's count of tests past eight had been tagged with the ending's kind, so it was always hidden on a function.
Chosen alone (his to correct, by seeing): the row's end as the default, dashed as my pick; the place set per view, for every function; "—"
for a call off the walk; the empty slot and the dashed "—" pill before the name; one column across a view's sections; the dots' two rows;
the Tests view's name and its place before Record; the tests section's pills green, as the ending's Overview draws them.
Proof: full probe 1141 passed · 0 failed (the 1136 before and the D-134 block's 5); the D-134 block alone 5 passed · 0 failed, with the
page shown and with another page in front of it. On D-133's eight functions, by real clicks in each of the three places, its truth derived
apart from the page (each call's level, the tables below with a named toucher, the tests whose way runs through it): the levels and the
narrow column, the chips flush right, one column before the name, right after it; via on its own line; every status round; Tests, Record
and the Overview's tests; LAYOUT's row on Calls · Data · Decides alone, the row's end pressed and dashed, a click on it bringing it back. The
judge fires on eleven reads doctored to break each rule, each time naming only the rule broken, and fails a copy of the page whose rows drop
the chips before the name. The first full run stopped at 2 failed: the column before the name was measured at the next frame only, and the
lab page opened earlier keeps this one hidden, where no frame runs; it is measured now once the drawn view is in the page, again at the
next frame. Re-pinned (CHANGED D-134): the D-099 check's views for a function (and Tests); D-100's function look (the Overview's last
section the tests through it); D-133's views, its Overview's sections (the diagram, then all the Record holds) and its message.

## D-135 — A function's links tagged, the function between who calls it and what it calls, each section's title its icon and card; Record apart from the Overview
Date: 2026-10-17 · Input: his message, "Perfect. Now specifically in the Portrait in Functions: in the call chain, some encoding needs to
happen via some color or an icon, maybe, because we have two sections: who calls it and the functions it calls. Something I would like to
also try is to put the function itself in the middle of these two blocks and represent that the function is calling the whole "who calls
it" block. Below the function, we will have the functions that it calls, represented inside the function, something like that. That will
be another representation. I would like to be able to see that, and turning it off is necessary. Also, in the titles, we need some kind of
encoding that allows us to identify and try to grasp whatever is in "who calls it," like imports or something like that. "Functions it
calls" might include stuff we call inside the function. Also, the extend capability, the one that we mentioned in my interviews for F5 API,
is something that we can highlight here or something that might be worth highlighting here. Same study on the data section: we need some
encoding somehow about the table it touches and the ones that go through its calls, so they are different. Maybe in both titles and in
those kinds of titles, we need some hover information about the title itself. This will probably be a constant for the titles, so we may
need to create hovers for some titles like this too, to explain better what is inside for these cases, for example. Let's separate the
record and the overview. Let's remove from the overview whatever it is on the record, and let's leave in the overview only the diagram. The
record is good as a section by itself."
Read as: "F5 API" is FastAPI, and "the extend capability" its Depends: a function FastAPI runs first and hands in through the signature,
not a call in the body. "The function is calling the whole who-calls-it block" read as one arrow from that whole block into the function:
the chain above reaches it. "Like imports" read as how each function on the chain reaches the next.
Consequence: each link of the walk says how it is made: a call in the body (no tag), FastAPI's Depends (a pink plug, "Depends"), or a
version bound to an interface (a brown fork, "bound"). The tag sits on who calls it's rows, on the function itself, on each call it makes,
on its refusals through its calls, in the diagram (the icon, its word on hover) and in Record (the level row, the calls table); a row's
hover says what the link means. The bench carries the link's kind from the walk (depends · binds), and the dependencies FastAPI runs first
lead the handler's calls. Each section of Calls, Data and Decides has a stripe and an icon in its title: who calls it teal, what it calls
purple, its own tables, checks and raises solid in the function's colour, the tables and refusals its calls reach dashed purple. Each of
those titles hovers a card: what the section holds in one line, then for who calls it and what it calls a line per kind of link with its
count, for the others its count of rows. Calls opens with the function between: who calls it above, one teal arrow from that whole block
into the function, the function framed in its colour, its calls inside the frame under a dotted purple line; a switch in the title row lays
them as a list (two sections, no frame), and back. The Overview is the diagram alone; Record is a view of its own (CHANGED D-134).
Chosen alone (his to correct, by seeing): the function between as the default, dashed as my pick; the four colours; the icons; "bound" as
the word for a binding; the calls inside the frame, never indented (an indent broke D-134's one column of names across a view, which the
D-134 block caught, so the frame and the dotted line say "inside"); the title cards on the function's sections alone.
Fixed on the way: the lab's skin gives a section no inset, so a stripe touched its rows' icons and who calls it stood 10px left of the
framed function; every striped section now has a 10px inset in every skin (the first full run's two D-134 and two D-135 failures).
Not built: the forms feed names more dependencies than the walk carries (get_session, bearer_scheme, _resolve_verifier, get_settings; the
walk reaches get_auth_context alone by Depends), so those links are not tagged; title cards on the other kinds' sections.
Proof: full probe 1145 passed · 0 failed (the 1141 before and the D-135 block's 4). The first full run stopped at 6 failed: the sweep
and D-127 read a function's Overview for what is now Record's alone, and the lab skin's missing inset (above) broke the one column in
D-134's and D-135's blocks; both fixed, the run again clean. The D-135 block alone 4 passed · 0 failed, with the page shown and with another page in front of it; D-133's 6 · 0 and
D-134's 5 · 0 again. On POST /cooking/sessions, by real clicks on the handler, its FastAPI dependency, a version bound three levels down and
an accessor, its truth rebuilt from the walk's data apart from the page: each link's tag in who calls it, on the function, in what it calls,
in the diagram and in Record, and on no other link; each title's icon, card and stripe; the function between — the order, the frame, the
arrow, the dotted line, the names in one column; the switch to a list and back, pressed and dashed; the Overview the diagram alone; a real
hover on a title shows its card. The judge fires on sixteen reads doctored to break each rule, each time naming only the rule broken, and
fails a copy of the page that knows no kind of link. Re-pinned (CHANGED D-135): D-131's function view (Record); D-133's Overview sections
and its doctored read; D-134's tests rule (the tests section Record's alone); the D-098 · D-099 sweep reads a function's Record, then its
Overview, so its facts, its words of our lists (D-127) and "known by name only" are read where they now are.

## D-136 — A function's portrait as he set it: three diagram styles, the Call chain, its calls inside the function, the kind of each function a table is reached through, Tests last; each pattern its pieces; a card's ⓘ lines at its end
Date: 2026-10-17 · Input: his message, with two screenshots (the framed start_session in Calls; post_start_session's Record), quoted in
part: "I want to keep the following diagrams: the hub, which is the second; the outline, which is the third; the rail, which is the last
one" · his Calls config, "Calls named Call chain" · "above the L1 Start Session, we have a line that seems like a separator line, which
shouldn't be there. After that, we have a separator with a dotted line. Instead of that, I would like to have the function that it calls
inside a second container inside the one for the Start Session, or formatted in an indented way … Also, with the titles about the function
it calls" · Data: "when the tables are through his calls, we access them via some other functions, right? If that is the case, we need to
say what kind of function it is. Probably all of them will be accessors" · Decides: "all should use last show option: icon, label, value
under" · Tests: "this tab should be the last in the portrait instead of record", both sections in cells, test files not drawn · Record:
"the 7 calls have a double line in the top section … We should fix that" · "in the patterns, we say NBC that there is something that is a
controller … If we mention a pattern, we should mention the different pieces in that pattern … what is the model, which is the view, and
what is the controller? … in a mini diagram form" · "move all the information, all the things that are after an information icon, to the
end of the hover. Do not remove it yet … with a separator and with a less prominent font or color" · "are we maybe missing the esquemas
used by the functions? Is that something that we can get from the current model of our codebase map?"
Read as: "NBC" is MVC, "esquemas" schemas, "his calls" its calls. The diagrams are counted in the order the switch drew them (flow, hub,
outline, lane, down, spine, rail, machine): the hub, the outline, the rail are kept, the hub first. His Tests readout lists the rows in the
order his page drew them (the copy reads them in that order), so tests · passing · corpus · statuses is his arrangement.
Consequence: a function's Overview offers three styles (the hub the default, dashed; the outline; the rail), the other five gone from its
code. The views read Overview · Call chain · Data · Decides · Record · Tests. In Call chain the functions it calls sit inside the
function's frame with their own title and stripe: in a box of their own (my pick, dashed), indented under the function, or as a list below
who calls it; no line above the function's row, no dotted line; their names a column of their own, further in. In Data each table its calls
reach names every function it goes through with its kind beside it, a chip in the kind's colour. Decides draws every row icon · label,
value under. Tests is the last view, both its sections in cells, every row value under, test files not drawn, the corpus before the
statuses it checks. Record's calls table draws one line on top in every skin (the grp skin drew the section's line and the table's own). Each
pattern a function takes part in is a small diagram of its pieces, the function's own lit and its name bold: MVC the model (the tables it
touches) ← controller → view (the answer's shape); observer who announces → the event → who reacts (the listeners told apart by their file);
factory and strategy, two by two, who uses → the interface ↓ the versions ← what picks the class; a singleton or a dependency its one copy,
with who builds it or how many endpoints it is handed to. The row's role chip is gone: the lit box says the role. Every hover card puts its
ⓘ lines last, under a line, fainter (at the cards' 12px floor).
Chosen alone (his to correct, by seeing): the box as the default way to nest, dashed; a section's, a view's and a control's card keep their
ⓘ line on top, because that line is what one hovers them for (a field's card, a part's card and the rest move theirs to the end); the
failing-test and no-test rows in Tests value under too, for one look; the two-by-two drawing for four pieces; a cap of four names a piece,
then "+n more".
Found on the way: of the 139 functions a table is reached through, feed-wide, 135 are accessors, 2 gates (assert_recipe_allergen_safe
among them) and 2 carry no kind (load_user_language and load_canonical_display_map, apps/api/i18n/user_language.py; both read a table, so
accessors by what they do, and the role rule left them blank): those two draw no chip.
Schemas (his question, answered, nothing built): the map knows some. A function's answer shape is already shown ("returns X": 77 of 522
functions name a schema); a handler's serializer is in the feed (access.serializes, 48 functions, 39 of them handlers); the universe's
schema homing wires 36 other functions to schemas (77 wires); a function's parameters are dropped before the bench sees them. 103 of 522
functions have at least one schema link. Two ways: a cheap one in the bench (read returns and serializes into a "schemas it uses" section),
or the full one in the generator (each function's schemas with how it uses them — takes, returns, serializes — fixtures that fire and stay
silent). Measured after (the map's own file): of 442 functions below the handlers, 43 touch a schema (10%), 36 beyond "returns X";
the map already carries the links (77 wires — takes · returns · uses — and 198 references from the schemas, every one matched to a
function), so no generator change is needed. His answer: "agree we skip schemas" — none on a function's portrait; who takes and who builds
a schema belongs on the schema's portrait, when its round comes (44 schemas have two functions or more).
His Call chain, pasted on the handler: "who calls it (name beside): the route → this function (name beside): L0 → functions it calls (name
beside): functions it calls · not drawn — · the chips at the row's end (your choice)" — the defaults word for word, and "(your choice)"
says he keeps a look of his own; the copy named no nesting, so it now ends on how the functions it calls sit ("the functions it calls in a
box inside the function", indented, or as a list), and his next paste says which. Proof: the D-136 block alone 5 · 0 — his paste is a
fresh look's copy line word for word less that clause, the clause naming each of the three once he picks it; `--check` current; no other
block reads a function's Call chain copy, so the round's full run stays the one on `e7929103`.
Not built: a kind for the two functions with none (a muted chip, or the role rule); a call row's card names its head by its level ("L1")
where the function's name would say more.
Proof: full probe 1146 passed · 3 failed of 1149 (the 1145 before and the D-136 block's 4). The three, fixed: D-089 — the ⓘ lines at 11px,
under the cards' 12px floor, now 12px (measured by a real hover in lab · grp · apple: 12px, faded to .78); D-100 — the function's Overview
pinned to reopen in the retired first style, now the hub; D-128 — the meaning card allowed one line, now one more when it closes on the ⓘ
block (his separator), still none stacked or hanging. The blocks alone: D-133 6 · 0, D-134 5 · 0, D-135 4 · 0, D-136 4 · 0 (the judge silent
on every real read, firing on 19 doctored reads, failing 3 broken pages). The second full run, after the three fixes (`e7929103`): 1149
passed · 0 failed.

## D-137 — A function run step by step with drill-down, explained, and measured against every function; the Apple look on the rest of the page
Date: 2026-10-17 · Input: his message, dictated: "let's apply the same apple design skill to the other components, go wild with options
for metrics or simulation stats and explanation about functionsx we were far of the target(simulations should go ATP by step and allow
drill down)".
Read as: "ATP by step" is step by step; "functionsx" functions. No Apple design skill exists here: "the same apple design" is D-110's after
look (Apple's guidelines), which dressed the hover cards and the portrait only, so "the other components" are the rest of the page — the
board, one endpoint, the examples, the tailoring row, by moment, the copy, more information. "Simulation" is a run of a function's body,
step by step, with the calls it makes opened on demand. "Go wild with options" is many switches, each my pick first and dashed, decided by
seeing. "Far off the target" says the function views so far (D-133 … D-136) described a function's links and missed what it does.
Consequence: a function's portrait gains three views after Call chain — Run · Explain · Stats — read from a walk of each function's body:
the generator reads the app's checkout at the map's commit and turns each function into its steps (if, loop, try, call, a dependency,
check, catch, raise, return, read, write, save), each with its line. RUN plays the function from the request (a handler) or from its
first line (the rest; "from the route" a switch): the edge, the body, the checks before the handler, into each call, the raise and the
handler that catches it, the answer. PLAY OUT: every ending the run reaches is a status pill, ×n when several ways reach it; picking one
plays it; its ways are numbered chips, the way played told in one line; an ending no step reaches is named, its pill unpressable (the
server's 500). STEP THROUGH: a debugger's buttons — first, back, step into, step over, step out, play, last — and the keyboard's arrows,
Home and End; "step n of N"; a seismograph, a tick per step, lower the deeper, each tick a click; the run so far (the step, how deep,
functions entered, reads, writes, what a commit kept, frames open, the ending). It opens on its last step (animations start finished).
Six switches: how it is drawn (steps · code · card · lanes), drill-down (inline: a call's steps a box inside its row, opened when the run
enters it · zoom: one function at a time with its breadcrumbs · flat: every frame open and indented), the steps ahead (dim · show · hide),
where it opens (the end · the start), from (here · the route, for a function under the handler), the run so far (one line · tiles · the
ledger of tables · off). EXPLAIN: one plain line; a box of what it does (takes, first, calls, reads, writes, commits, answers or returns),
what it leaves to others (no table written, no commit, no check of who asks, no test …) and when it ends (each raise and return, the
status the Run plays it to — a raise its caller turns into a status counts); the default run told as numbered steps (its own steps, or one
level down); seven questions answered (what it takes, what runs first, what it gives back, what can go wrong, what it changes, who uses
it, what tests it). STATS: ten numbers — lines, steps, calls, callers, branches, exits, tables, depth, reach, steps run — each ranked
against every function with a walk (522), in four styles (bars · tiles · rings · a histogram); each ending played, its steps and depth;
the kinds of its steps. Under the Apple skin the rest of the page dresses too: Apple's grouped ground, light and dark (#f2f2f7 · black);
section titles as large titles in sentence case, their icon in system blue; every rail and the tailoring tabs as segmented controls, my
pick still dashed; the board and by moment as inset grouped tables with hairline rows and a translucent header; one endpoint's columns and
the examples as rounded insets; the picked column outlined in system blue; buttons filled; the copy a filled field; the element forms and
the universe card in the system font, each column's own look (its chip) untouched. Lab and grp stay as they were; grp stays the default.
Chosen alone (his to correct, by seeing): every switch's default (steps · inline · dim · the end · here · one line; bars; own steps); a
run 9 calls deep at most and 90 places to end per function (each check, raise, catch, return it reaches), the rest counted; the 500 named, not played; the histogram's bins; the ending pill and
the way chip of my pick dashed when pressed too (the house rule, as the hub is); sentence case for the page's titles; the system font for
the forms' words (Segoe UI on Windows), the code's paths with them.
Found on the way: the handler of POST /cooking/sessions reaches 13 of its 14 endings by its code; the 14th, the 500, is Starlette's
ServerErrorMiddleware, which no step raises. The rate limiter's two 429s (sensitive · global) take the same steps and end apart, so a
way is told apart by its ending too. The 201 has 15 ways. start_session's raise on line 129 maps to no status by itself; the Run plays it
to the 404 its caller answers.
Not built: a kind for the two functions with none (D-136); a call row's card names its head by its level.
Proof: the walks — 522 functions at `05007957`, none without its source or its def, 2278 steps (calls 629 · checks 56 · catches 65 ·
raises 110 · reads 204 · writes 152 · saves 120 · answers 93 · returns 668 · dependencies 177), the map's call edges placed by the code
460 of 460. The D-137 block alone 3 · 0: the judge silent on the real read, firing on 16 doctored reads, each naming only its rule. It
found one fault, fixed: the ending pill of my pick turned solid once pressed; it stays dashed pressed or not. D-133 6 · 0 and D-136 5 · 0
with the views re-pinned (the portrait offers nine; their judges read their six). Full probe 1153 passed · 0 failed. The page grows
9.38 → 10.41 MB (the walks). The click path walked by real clicks on a fresh page, no page error: the board's row → the function's tailor
square → Run → first · step into ×3 · step out · last → the 404 → code · zoom → Explain → Stats → rings → Apple style.

## D-138 — Data's functions one pill each, the Call chain's box the one way; what Run, Explain and Stats cost, weighed
Date: 2026-10-18 · Input: his message, dictated: "In Data we have to work a little bit more because, for the functions, the type of
function that we are putting is too prominent. In Data, for the functions, we will just use the little square with the function icon
inside … at the beginning of the function name and enclose everything together in one pill or one little container with the color of the
kind of function that it is." · "in the function section I only want the first option that we have for the three different layouts …
Draw the function it calls in a box inside the function. We will use the first one, and that will be the default. No possibility of
changing to the other layouts." · "I want to understand the level of effort that is needed to produce the Run tab, the Explain tab, and
the Stats tab in terms of the data that we are showing there. My guess is that a lot of information there was not already available and
extracted by our code map scripts. I want to know how much the distance and the difference are, what is worth keeping that will really
clarify things, and, in contrast, what the effort that it takes to generate".
Read as: "the function section" is Call chain, the switch of three on its title line. "Too prominent" is D-136's role chip beside each
function a table is reached through. The effort question asks for an analysis, not a build.
Consequence: DATA — each function a table is reached through is one pill: the function glyph first, its name, the pill tinted the colour
its kind is drawn in, no role chip; the kind stays on the pill (data-role) and in its card. CALL CHAIN — the functions it calls sit in a
box inside the function, the one way: the title line's switch is gone, and with it the copy line's "the functions it calls …" clause
(D-136); a look saved with indent or list draws the box. THE ANALYSIS — published narrated as "Weighing the Walk"
(claude.ai/artifact/AGpACUyYkoKuYjPtWkNcB3, v3: 13 sections, 10:13 of voice): the 28 fields Run, Explain and Stats show, sorted by where
each comes from — 2 proven map facts today, 15 read off the code by the walk, 7 played in the browser, 4 combined by the page; nine
priced next stops, A to I, with the fields each gains and what it adds to the base map build (measured on gustify: the base 56.9 s · 600 MB;
the eight forms arms on, 85.4 s · 776 MB, forms 323 KB → 5.58 MB); every file the suite generates, and who keeps each one right, three
kept by nothing. His ruling on it is D-139.
Found on the way: the Data tab reads the example station's levels copy, made by another run than the lab's frozen archmap. The two
disagree on one function: post_start_session's read of the dietary profile table on line 138. So the Data tab says it touches no table
in its own body, where the code, the walk and the map's record all place the read — 1 of 1,351 pills wrong. A fresh build agrees on all
374 functions. Nothing guards the frozen feed (two files made once by hand, outside git and the doctor, 44 commits behind), and 80 portraits
have no map record, so they show bare.
Proof: the D-136 block 5 · 0 with its pins changed (the box the one way, no switch on the title line; each via pill tinted its kind's colour,
glyph first); the judge fires on doctored copies — a pill without its kind's tint, a switch back on the title line. The page is current (--check). The full probe was
queued behind two other sessions' browser jobs and cancelled; it runs once with D-139's round, over both.


## D-139 — The function portrait in his six views: the one line on the Overview, the run, told on the Call chain; the map's record read first (stop B)
Date: 2026-10-18 · Input: his message, dictated, on "Weighing the Walk" (D-138): "I think we can record what we could gain here and only go
for the B option for now. About the portrait, what I'm interested in keeping could be the Explain tab, which I would move into the
Overview. I will merge those two and keep the In One Line section and the one for Run, where it tells every check passes. Tell me about
being able to keep those functions in the portrait, if it's possible or not, and how much effort that would be. … In the end, we will end
up with the tabs of Overview and Call Chain. In Call Chain, we can maybe put the information for the run that we have in the Explain tab.
For In One Line, we can put it in the Overview. Then we will have the Data tab, Decides, Record, and Tests."
Read as: "the one for Run, where it tells every check passes" is Explain's section "the run, told · every check passes". "Keep those
functions": both kept sections are possible today; the one line can read the map now, the story stays on the walk (stop D would prove it).
B on what survives is two reads: the one line and the Data pill read the map's own function record first. The checksum (B17) stays
recorded, not built ("B only").
Consequence: THE VIEWS — a function's portrait offers Overview · Call chain · Data · Decides · Record · Tests; Run, Explain and Stats are
gone, with their code (the Run's deck, its four styles and six switches, the Explain box and questions, the Stats metrics), their words
and their styles. OVERVIEW — the one line on top, then the diagram: its name, what it is handed, what FastAPI runs first, what it calls,
the tables it reads and writes, whether it commits, the class it answers with (else what it returns), and the statuses it and its calls
can end the request with ("can end the request with 404, 409 and 422", where it said "{n} ways"); its docstring under it. CALL CHAIN —
the run, told closes it, after the function and its calls: every check passes, a numbered line a step, its own steps or each call's one
level down too (the story's switch, its own steps my pick, dashed). Both sections carry the "own" stripe and a title card. B — the
generator hands the page the map's own function record (function_insight access: the tables it reads and writes, the class it answers
with); the one line and the Data tab's own tables read it first, the levels copy only where the map has none: 1,347 pills from the
record, and D-138's one wrong pill (post_start_session's read of the dietary profile table) now right. The commit stays the page's own,
a commit step in the endpoint's data (N3-19), because the map's flag counts a flush as a commit: of the 119 walked functions it flags,
51 commit, 53 only flush and 15 save nothing in their own steps. Read from the map, start_session, which only flushes, would say it commits. The page keeps no line of the code: the walk
names each step's line and says it in words. The page 10.40 → 9.74 MB; the run's code 296 → 120 lines.
Recorded, not built: the stops C to I with their gains, loads and triggers (suite-backlog B16), and the frozen feed's keeper (B17).
Each new row hovers one plain line of its own (the sentence; a step), as every field's card does (D-108); the copy line names the
run, told's rows "steps" and its switch.
Proof: the full probe 1153 passed · 0 failed (53 min; D-137's block of three checks replaced by D-139's three), with pins changed in D-090
(the handler's table mark, now the map's), D-100, D-133, D-135 and D-136 (the run, told closes the Call chain; his pasted copy line gains
its clause) and the views' judges (the six). D-139's block rebuilds the one line apart from the page, from the archmap file's record and
the endpoint's data, and finds it word for word on post_start_session and start_session; the judge stays silent on both real reads and
fires on each of 15 doctored copies, naming only the rule broken (views · over ×2 · line ×2 · data · chain ×2 · story ×2 · deep · switch ·
gone · words · apple). The page is current (--check).

## D-140 — Every kind's sections as a function's: stripe, title icon, title card; the six kinds' pills round
Date: 2026-10-18 · Input: his message, typed: "we are done with functions card and portrait. based on the modifications we have done on endings
and functions let's do same kind of changes and enable options to customize the other elements".
Read as: "the other elements" are the six kinds left: table, schema, test, gate, hook, in-flight value. Of the 36 things endings and functions
gained (D-100 … D-139), about 15 already work on every kind (the tailoring tabs, a field's card, the copy line, the skins); the rest were written
for one kind. Two layers: first what needs no choice of content, on all six at once; then one kind a round, its views and its Overview diagram,
in his D-133 order — the kinds that happen first (gate, hook, test), the data elements last (table, schema, in-flight value). Where a row's chips
sit (D-134) moves to each kind's round: these kinds' rows hold no name with chips beside it, as a function's call does.
Consequence: each section of the six kinds takes D-135's stripe, title icon and title card by what it holds — what reaches the element (in,
teal: a gate's before, a hook's screens and before, a value's before, a table pointed at by), what the element reaches (out, purple: a gate's
gives, a hook's sends, refresh and gives, a value's reads and gives, a test's proves and steps, a table points at), its own work (own, in the
colour its glyph wears in the head: a gate's checks, a hook's checks and react, a value's checks, a table's and a schema's fields, a table's
unique keys). A table section has no title line, its header row its names: the icon and the card sit on the header's first cell. Its facts,
a pattern and the tests stay plain, as a function's Record and Tests do. Each title card: the section's name, its plain line, its rows
counted (a table's lines, a lane's keys). The six kinds' status pills are round; the ending's stay square, his to rule (D-134).
Proof: the D-140 block 3 passed · 0 failed — on POST /cooking/sessions the first element of each kind, every view: 21 sections striped (5 in ·
9 out · 7 own, each own stripe the head glyph's colour), each with its icon and card; 7 plain; the judge fires on 10 doctored copies, naming
only the rule broken. D-135 4 · 0 and D-133 6 · 0 unchanged. The page is current (--check). The full probe runs once with the gate's round.

## D-141 — A gate's portrait in views: Overview (the one line, the diagram in his three styles), Order, Shared, Record, Tests
Date: 2026-10-18 · Input: his message of D-140, typed: "we are done with functions card and portrait. based on the modifications we have done
on endings and functions let's do same kind of changes and enable options to customize the other elements".
Read as: layer 2, the first kind's round in his D-133 order (gate → hook → test, then table → schema → in-flight value): the gate gets what
the function got in D-133 … D-139 — views where the lab drew one, an Overview that opens on one line and then a diagram in his three styles,
and a switch for each choice a view makes, my pick first and dashed.
Consequence: THE VIEWS — Overview · Order · Shared · Record · Tests, opening on Overview. No Decides: a gate IS a decision, and the Record's
before · checks · gives already say what it decides. OVERVIEW — the one line: its name, its kind and level, where it runs (a field rule: the
body it checks), what it counts (a limiter's requests per seconds, when its name does not say it), what it picks between (a switch), the
statuses it refuses or translates with (else its word), its place ("is number 13 of the 21 gates a request meets here"), how many endpoints
have it, its tests. Then the diagram in his three styles, as a function's (D-136): the hub, my pick — the gate in the middle; the nearest gate
before it, its condition and its file above; where it runs and what it gives beside it; the nearest gate after it, who else has it and its
tests under it. The outline — a short tree, the gate first. The rail — a track down the request's levels from the route to the gate, the gates
before it marks on their level (eight a level, the rest counted), the gate lit on its own level, last. ORDER — the gates a request meets on
this endpoint before it and after it, each its glyph, name, kind and statuses, its level the label; the gate framed between them in its colour,
an arrow in (teal) and one out (purple). Two switches on the title: the nearest three each side, the rest counted "+n earlier" · "+n later"
(my pick: at sixty gates, POST /setup/complete, the list ran 58 rows), or all of them; every gate, or only those that can end the request.
SHARED — the endpoints the same gate guards (the same kind and what names it in the code: a limiter's key, a login function, a guard's
condition, a field rule): by part of the product (my pick: its endpoints counted, its statuses, the endpoints listed under it) or each endpoint
on its own (its part, statuses, tests); this one first, marked "this one", then its part, then the rest by part. TESTS — the ending's proof,
in cells as a function's. RECORD — the lab's approximation, as it was. The order a request meets the gates is the levels' — the app's
middleware, login, another dependency, FastAPI's check of the input, the handler, a function it calls — a switch first in its level (it decides
what runs), a catch last (it waits for an error from below), the handler's catches after every call's, the bench's order breaking a tie.
Stripes (D-135): the one line its own, the gates before it in, after it and Shared out; the framed gate and the diagram plain. The rows of
Order and Shared hold a name with chips beside it, so the chips' place (D-134) is offered there, the row's end my pick. A view's card names
the gate's own Overview and Tests.
Caught on the way: the diagram's condition node was first named gdCond, the name of the moments grid's own function that words each gate
card; the page inlines every piece into one scope, a later declaration wins, and every gate card in BY MOMENT lost its name (the full
probe's D-069 and R-03 failed on it). Renamed gdCheck; the generator now refuses a top-level function declared twice in one script.
Proof: the full probe 1160 passed · 0 failed (its first run, 1153 · 5, caught the collision and three stale readers), with pins changed in D-099 (the gate's five views, opening on Overview; the table's header read past
D-140's icon), D-131 and D-105 (a gate's Record clicked and swept as a function's, so D-127 still finds the gate's role and level words;
the sweep now reads the gate's Overview too) and D-140 (its new sections' stripes; the framed gate a 2px frame, never a stripe). D-141's block writes the request order apart from the page and judges 12 gates — one of
each of POST /cooking/sessions' nine roles, the first, middle and last of POST /setup/complete's sixty — in every view: the one line word for
word, the nearest gate each side in the hub and the outline, the rail's levels and marks, Order's rows in its three settings with their hints,
the frame and its two arrows, the switches and their dashed picks, Shared both ways, Tests, Record's sections, no token leaked, Order's switch
kept through a reload. The judge stays silent on the page and fires on 20 doctored copies, naming only the rule broken (views · over · line ·
hub ×2 · outline · rail · order ×2 · all · ends · frame ×2 · sw · shared · each · tests · record · words · kept). The generator's refusal fires on a
function declared twice and stays silent on the page and on two nested functions of one name. The page 9.74 → 9.77 MB; `_ae-gate.js` 148
lines, `_ae-gate.css` 23. The page is current (--check).

## D-142 — The element lab: every universe kind a Gabe Lab block with a page of its own; all-endpoints frozen at D-141
Date: 2026-10-19 · Input: his messages of 2026-10-19, dictated: the ask ("All endpoints web, we won't touch it for now anymore … extract what
we have in the examples section and create different subsections on a page emulating this other page", archie's `ui-reorg/blocks/topbar.html`),
his rulings on plan v2, his message on the skill ("we created a skill that emulates this … It's called Gabe Lab from this point forward … Once we
do that, we revise the plan, and then we proceed with the creation of the KLAB for this part of our development"), and his answer at Gate 1
("forget about clusters I meant something that is variable inside entities. About the rest, we can continue with your suggestions, including
the one for the pasted line D125, D129, D130, and D136. We can convert them all at once").
Decision, his — **one page per kind**: "Each one of the sections has its own dedicated page … the page remains easier to load instead of having a
big blob." **The entity joins**: "The entity joins this page, yes, it does." This replaces D-029's clause "The entity one, we will work on that
separately"; D-029's one kind at a time stands. **One by one**: "It doesn't matter, but we will go one by one." **Route and type, the map first**:
"We are missing something to be generated in the code map for route and type. If so, we should tackle that right away … and then take care of the
UI part." **Gabe Lab is the engine.** **No clusters**: "When I mentioned clusters, I meant subgroups inside the entities, but I just realized that
that is variable, so no need to have them created." **His pasted lines (D-125, D-129, D-130, D-136) are converted once** to the kit's grammar.
Read as: "KLAB" is Gabe Lab, dictated. "Your suggestions" are plan v3's answers: Gate 1 holds — 25 blocks and the nine moved blocks' 38 states;
map-first covers the provider and the prompt too (M4, M5, each right before its page); the cluster's arc (M3) and its block are dropped.
Consequence: the lab is a Gabe Lab lab at `docs/design/element-lab/`. 25 blocks, ids in the kit's grammar — moved from the frozen page:
`ending` (`end` is a kit class) · `table` · `schema` · `function` · `test` · `gate` · `hook` · `request-state` · `server-state` (in-flight state
split by lifetime, D-069's words); new: `endpoint` · `middleware` · `flag` · `provider` · `prompt` · `web-call` · `view` · `component` · `store` ·
`module` · `route` · `type` · `unknown` · `entity` · `external` · `unclaimed`. A moved block's states are its cases in the frozen page, read from
the page's data: ending success · refusal · validation · framework · uncaught; table reads · writes · reads and writes; schema in · out · in,
nested · out, nested; function accessor · caller · pure · gate · none; test act · check · arrange · service · helper; gate limiter · scheme · login
· rule · own · down · branch · catch · switch; hook fetcher · none; request state · dependency value; server state setting once · built once ·
cache. A new block's states are set at the start of its own round. The loop is the skill's: Gate 1 (this), capture, the spike (function),
Gate 2, the other moved blocks, then one kind at a time — tuning rounds (Gate 3) and `rule.mjs` writing the ruling. The port steps (7–9)
belong to carrying the cards into the Gabe Universe station, a later arc.
Chosen alone, overrule any (plan v3, artifact `LKHgkGnYa6ZZk5vjD5VoiG`): the kit as it ships first, a kit gap built in `skills/gabe-lab` only
when the spike hits it (nine named: element picker · data-only blocks · his old lines · grouped icon links · a hover that shows a value · the
index loading the core once · text size · Gallery as a view · rail card names) · his four widths dynamic · shorter · compact · tight are the
kit's density dial, every part at priority 1 so no width hides one (D-026) · the frozen page is the capture's Today, and its `AE_DATA`, lifted
once, is a shared core plus a data file per kind (Gabe Lab's "draw only from the capture" widens to "or from data generated from the map, never
typed") · M1 route and M2 type run after Gate 2 and before any new kind · the spike is the function (the kind he finished last) · storage
`gabe-elab` · an external table is one entity's key into another's table (13 pairs, 4 tables) · request state and server state, not "process
state".
Frozen: `../workflow-panel/all-endpoints.html` at `cc53e9ab`, 9,773,212 bytes, sha256
`6d3e3cc58b6edad0e61767daac8068fe6e2bd6db683e3606f8519c911c3ec8e2`; its generator, pieces and probe are not edited — `git diff --quiet` on
that folder is the proof. His reads of D-139, D-140 and D-141 move to the lab's pages.

## D-143 — The element lab's capture: the frozen bench as 63 states, its data lifted into 27 files
Date: 2026-10-19 · Input: D-142 (Gate 1 holds; the lab follows the skill's loop) · Step 2 of the Gabe Lab loop, mine.
Consequence: `../element-lab/` is scaffolded (kit 0.1.0) and captured. The capture drives the frozen page's own bench through its API
(`window.__allepEx`): for each moved block's case it picks the first element drawn in that role, renders, measures the card at the four
widths into attributes (`data-lab-w-dynamic` … `data-lab-w-tight`, the px the frozen CSS gives at 1440), then prunes the page to the one
column and its portrait. 63 states: the 38 cases, plus the function's five views (calls · data · decides · record · tests) per role (25),
so the function's views need no fragment. Snapshot 1.90 MB; 0 skipped, 0 fragments. The lab's config: brand "Element lab", storage
`gabe-elab`, the densities his four widths in his words (most compact · compact · shorter · dynamic), one layout (`bench`), and the frozen
page's catalog light tokens as overrides — the capture guessed the accent from a near-white button (rgb 251 252 253, radius 50%) and fell
back on the surface; those two are findings, so the tokens are named from `capture/snapshot.css`, not typed. 0 icons were harvested: the
blocks draw through islands in the page's own CSS.
The data: `gen/harvest.py` reads the frozen page (refuses unless its sha256 is D-142's pin) and splits `AE_DATA` into a shared core and a
file per kind (catalogue · examples · hover records; the function adds its runs and exits) — 27 files, 5,532,230 bytes, each a script
(`window.ELAB_DATA[name] = …`) so a page opened from disk loads it. 3,222,466 bytes no kind page reads stay unwritten. The proof: the files
read back, plus the unwritten rest, merge into the page's data byte for byte (80 endpoints, 2,749 elements). `--doctor`: eight tampered
copies fire (a duplicate, a wrong-kind catalogue entry, a wrong-kind hover record, a record in two files, a missing record, a key outside
the order, …), the clean one stays silent — 9/9.
Found, not fixed (a kit round owes it): `LAB.docWith` swaps by `LAB.q(doc, region)` while the capture stores a resolved selector, so a
swap fragment never lands; the demo's fixtures hide it. The views-as-states route avoids it here.

## D-144 — The function spike: the frozen page's own card and portrait as a Gabe Lab block, three variants, the look as options
Date: 2026-10-19 · Input: D-142 (the spike is the function) · D-143 (the capture) · Step 3 of the Gabe Lab loop, mine; at Gate 2.
Consequence: `../element-lab/function.html` draws one function of the Examples bench through the frozen page's own code (`xBlock`,
`pfFrame`, over the lifted data), so every pixel is the page's. Three variants: **Column** ★ (the card over its portrait, as the bench
ships it; Today is this) · **Card** (the card alone; the density dial is his four widths, 48 · 64 · 80 · 100 % of the column) ·
**Portrait** (the portrait alone, one width at every density, D-087). Five captured functions, one per role (accessor · caller · pure ·
gate, another endpoint's · none), each in its six views (Overview · Call chain · Data · Decides · Record · Tests); the view is an option
kept out of the lines, drawn in the rail's head under the Preview states, not a Preview state. Nine card fields (glyph · name · commit · file · lines
· role · where · pattern · marks) and the six views' 17 sections are the rail's fields. The five parts with forms (role · lines · file ·
where · pattern) are its looks, their names and words XW's. The page's look controls are its options: edge side · edge pattern · edge
thickness, chip box · chip fill, count box · count fill, marks drawn as · mark corners, where the chips sit, the story, the diagram. The
nine from edge side to mark corners draw the card only: asked of the frozen page for the five functions in their six views, no option
and no form moves a pixel of the portrait (eight rename classes on the Overview's diagram and on the Record's tables and functions,
which no rule reads there; the chip box and fill would draw the Record's test pills, and no test runs through any of the five), so the
Portrait variant takes the page's own look. Which list
is open and which view shows stay out of the lines (a click, not a decision). A guard fails the page with a console error when the
frozen page's words drift from the block's names (each look's words, each card part's name).
Left out, said here: the page's "marks coloured by" (it colours a table's or a schema's fields, never a function's marks) and its extra
mark for writes saved by a commit: 160 of 1,529 function draws carry it feed-wide (59 of 426 functions; 158 saved by a commit, 2 not),
none of the five captured. The commit part is never drawn: none of the five captured functions commits to the database. Not carried:
each row's own form and size, a section's layout (in cells · stacked · name beside · as icon · value), the hover cards.
His pasted lines, converted once (D-142 asked for all at once; only D-136 converts before the ending block exists): D-136's Call chain
paste matches the page's defaults, and its layout words ("name beside") are not carried, so the block's default line stands for it
(`rule.mjs --dry-run`: reads back, lints clean, 0 port items); the nesting clause has no option yet (a section layout). D-125, D-129 and
D-130 are the ending's portrait (Ways · Answers · Tests · Overview) and are section layouts: they wait for the ending block, a capture
of its views, and his answer on carrying section layouts.
Kit fixes on the way (`skills/gabe-lab`, each with its battery): 0.1.1 a `var()` shorthand Chrome cannot write back is rebuilt
(`f55d362c`) · 0.1.2 and 0.1.3 a pick on a part the variant does not draw is named, read back, and dropped when a line leaves it out
(`c95f1dc0`, `cd8779ea`; fuzz over 11,664 views: the original kit failed 2,430 line, 1,161 text and 536 undrawn-style round-trips,
0.1.3 fails 0 of each, 0.1.2 alone left 0 · 496 · 880) · 0.1.4 Today draws in the app's colour scheme and language, not the lab's
(`82b7915d`) · 0.1.5 the capture records the app's document mode, and the tools say when the lab cannot draw it (`859aa5ba`) · 0.1.6
All lines and Screen run a block's `LAB.after` hooks, so the function's live nodes draw there too (`a35dabc9`).
Proof: `check --shots` over the whole lab, the function block in it, PASS 55/55. The chrome proofs, 2,041 passed · 0 failed against the
frozen page in standards mode (a scratch copy with `<!doctype html>` prepended; the frozen file untouched): the Column in 5 roles × 6
views against Today (markup, computed style element by element, section and part rects, sizes, the card→portrait gap, drawn 1:1) and
against the frozen page drawn live (the same less the gap: the page draws its portrait apart from its column); the Portrait variant in
the same 30 and at d1–d3, against Today; the card and the Column at his four widths, against the frozen page; 111 option values and
looks, each where it reaches (the Overview and the Record, from a probe of 39 values × 30 role-views on the frozen page), set on the
frozen page through its own setters, none moving a pixel of the portrait; the Portrait variant holding each of the nine and drawing
Today's portrait; every drawn element inside its piece in Matrix and
Focus; each comparator caught on a mutated piece (markup, style, rects, sizes, gap, spill, zoom), against Today and through the frozen
comparison; the drift guard firing on drifted words. Against the frozen file as it opens from disk, 2,040 · 1: it has no doctype, so
it renders in quirks mode, and one line holding only an inline block (the gate's Decides, `if self.household is None`) is 0.7px shorter
there. A shadow root cannot take quirks mode, so the lab draws it in standards mode and says so (kit 0.1.5; the recapture's only change
is `"mode": "BackCompat"`, its sha and time). Left out of the comparison on the captured root alone, printed, and asserted the same pair
in every case: position and inset (the kit's island rule) and min-size (the root's container). The frozen page's own console errors:
0. The proofs ran on the tree committed with this entry (the sha256 over its 21 files, first 16 digits: `a1e6f8aac775eb31`).
Chosen alone (his to correct, by seeing): the Column the recommendation (it is the page as it ships) · the density dial as his width
switch, the portrait at one width · the view as an option kept out of the lines.
Open for him at Gate 2: is the shape right (three variants; the look as options; the sections as fields)? Carry a section's layout and a
row's form into the block (his D-125 … D-136 pastes need them)? Capture more functions: a committer, a god function, a function with no
key, one with writes saved by a commit.

## D-145 — Gate 2 on the function: the page's shape holds; section layouts and row forms in the block, icons grouped by what they change, the light both ways, four more cases
Date: 2026-10-19 · Input: his Gate 2 answer, dictated (2026-10-19) · D-144 (the spike) · kit 0.2.0 (`ff32dd23`) · Step 3 of the Gabe Lab loop, at
the Gate 2 follow-up.
His words, the ones that decide: "The shape is all right, meaning the overall shape of the page, not the shape section. Section layouts
and row forms should go to the block." · "I think we have enough examples, one for each kind of function. If there is another relevant
example, we can add it." · "more icons than words. When I hover over it, they should say the definition with words" · "I would like to be
able to change the sections in the portrait … We can probably do all at the same time" · "When I go and change something, the element
should highlight … when we hover over any element, the options that modify the element also highlight in the left panel."
Read as (stated to him): Gate 2 passes on the page's shape · section layouts and row forms go into the block, for all six views · the five
roles already cover every kind of function, so only four relevant cases are added · the rail's controls become icons, their words in the
hover, grouped by the element they change · "all at the same time" is a view value, **all**, the six views one under another · the light
runs both ways, and a change flashes what it changed.
Consequence: `../element-lab/function.html` carries the frozen page's portrait tailoring as options. The six views' **19 sections** are
fields (shown · folded · hidden); **15 section layouts** (the page's five: name beside · name above · in cells · columns, names beside ·
columns, names above) and **28 row forms** (the page's: icon · label · value and its shorter forms) are options, each read from the page's own tailoring (`XS.pt["fn:<view>"]`), named and glyphed
in the page's words (`PF.ctl`, `XW.knob.does`, `pfRowName`, each row's own icon). The pattern rows take one form for every pattern. A
layout or form draws in Today's frame through the page's `pfFrame`, so what the rail sets is what the page would draw.
The rail: **58 options, every one an icon** with its words in a hover, set in the Elements card under the **31 elements** they change (the
card · the portrait · each view's sections and rows), banded by the view. An option shows only while its view is picked or the view is
**all** (`when`). The words are the page's where it has them: a row says what it is (`PF.fp.fn`), a section what it holds (`PF.sh.fn`),
the story and the extra mark theirs; a row form names the states it is drawn for ("Drawn for: …"). Every section's band has a glyph: the
page's, or, where the page draws it bare, the glyph of the same-named section in another view (the Record's tables and calls take Data's
and Call chain's), or the lab's pick for the five that have none anywhere (its facts · the diagram · this function · patterns · the
tests). Folding "this function" leaves the calls nested in it on the stage, as hiding it does.
The light (kit 0.2.0): hovering a control outlines what it changes on the stage; hovering the stage lights every control that changes the
element under the pointer, and dimmer, those of the boxes around it; a change flashes what it changed for 1.2 s.
Four cases, captured in the six views each (63 → **87 states**): **commits** (`complete_setup`) · **refusals through its calls**
(`post_complete`) · **a commit saves its write** (`resolve_or_create_user`) · **by name only** (`_load_json`, no key in the map). The
first two draw the Record's test pills, so the chip box and fill reach the portrait there and nowhere else. The commit part is drawn.
The block registers after the frozen page's files have loaded (`lib/fn-register.js`, the last of its files), so its rail reads the page's
words and glyphs; in node, where nothing draws, it falls back to the page's tables, and names every row as the browser does (the port
checklist reads "passing", "statuses it checks", not the section's name twice). A drift guard prints a console error, which fails
`check`, when the capture, in any state, draws a section, row, layout, form or row name the block's tables do not hold, or the reverse,
or a section has no glyph.
Found, not fixed (kit, said here): the line lint accepts an option a line never carries (`view` and `list`, kept out of the lines; an option
the line's variant does not draw), so `rule.mjs` refuses such a hand-typed line ("does not reload identically", nothing written). The
rail's Copy never writes one, and the committed block had the same exposure. `when` reads options only, so the chip box and fill stay in
the Portrait's rail on views where they reach nothing; their words say where they reach (the Record's test pills: commits, refusals
through its calls). The kit fix is to dim a control whose elements are not on the stage. `LAB.version` still reads 0.1.0 in kit 0.2.0.
Proof: node load 0 errors · a probe of 68 checks, 68 passed (the views and their bands, compact rows, every layout and form including the
calls nested in the function's own section, the patterns, all six, the chip box moving only the Record's tests, both lights, the flash, the
four cases; every band with a glyph, every option with words, each row the page's words, folding "this function" keeping the calls; the
drift guard firing on a mutated layout, a mutated row, a node row name off the capture's, a later state's layout off the block's and a
section with no glyph, whose band then draws the kit's dashed square) · `check --block function --shots` PASS 93/93 · the frozen page
untouched (`git diff --quiet docs/design/workflow-panel`) · a `rule.mjs --dry-run` of a line with Tests row forms (reads back, the
checklist names each row) · an adversarial verify (three lenses, one skeptic): 16 findings, 10 confirmed (7 once merged: the bare
section glyphs, the fold of "this function", the chip box's reach, six options without words, the rows' generic words, node's row
names, a drift guard reading the first state only), all fixed above; 6 refuted.
Chosen alone (his to correct, by seeing): the four cases · each control's glyph, from the page's own glyph tables (a sketch where the
page has none: the card's look controls; a kit icon for the five bare sections) · **all** as a seventh view value · a layout control only
on the Column and the Portrait · folding a section lifts out a shown section nested in it.
Open for him (Gate 2 follow-up): do the icons and the grouping read, and does the light land where he looks? Then the other moved blocks
(step 4), M1 route and M2 type.
