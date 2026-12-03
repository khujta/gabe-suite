---
name: gabe-lens
description: "Cognitive translation — analogies, spatial maps, constraint boxes, one-line handles, adapted to your cognitive suit; SOFTWARE, something that runs (a feature, a change, a repo) told outside in, one operation at a time; and PLAIN, the one-sentence reader-side line that labels a thing on a legend or a hover card."
when_to_use: "Explain this concept my way, give me a handle / analogy / map for X, explain this code, feature, change or repo (what it does, then what happens inside, in order), annotate this file, calibrate my suit, or write the PLAIN line for a legend row, hover card or icon (`/gabe-lens plain X`, 'in plain-line voice')."
metadata:
  version: 2.7.0
---

# Gabe Lens — Cognitive Translation Skill

## Gabe execution contract (E1–E7)

This skill runs under the suite execution contract — E1 EVIDENCE · E2 RUN-BEFORE-✅ · E3 NO SILENT DOWNGRADE · E4 REUSE FIRST · E5 STATE SYNC · E6 MISSING ANCHOR = STOP · E7 REPORT WHERE — floors, not ceilings; a skill's own gate may be stricter, never looser. Full text: `../gabe-docs/references/execution-contract.md` (if that file is missing, E6 applies — STOP).

## What this does

Transform complex technical concepts into a format that matches how the user actually thinks. This skill teaches any agent HOW to explain things so the user absorbs and retains them. It does not change WHAT is communicated — only the format.

## Cognitive Suit — Loading the Profile

Before producing any Gabe Block, check for a profile at `~/.claude/gabe-lens-profile.md`.

- **If the file exists:** read the `suit` field from frontmatter. Load the matching suit from `SUITS.md` and adapt all output accordingly.
- **If the file does not exist:** use the default suit (Spatial-Analogical).
- **To calibrate:** run `/gabe-lens calibrate`. This presents the same concept in 4 suits and saves the user's choice.
- **To reset to default:** run `/gabe-lens calibrate reset`.

Available suits: Spatial-Analogical (default), Sequential-Procedural, Abstract-Structural, Narrative-Contextual. Full definitions in `SUITS.md`.

## Usage / modes

| Mode | Usage | Output |
|---|---|---|
| **Explain — Full** (default) | `/gabe-lens [concept or question]` (`block [concept]` forces the block) | One complete Gabe Block (~200-350 tokens) when the subject is one idea; the software shape when it is something that runs (Procedure, step 4) |
| **Explain — Brief** | `/gabe-lens brief [concept]` (alias `bf`) | Constraint box + one-line handle only (~40-80 tokens) |
| **Explain — Oneliner** | `/gabe-lens oneliner [concept]` (alias `ol`) | The one-line handle alone (~5-15 tokens) |
| **Explain — Software** | `/gabe-lens software [subject]` (alias `sw`) | A feature, a request, a change, a code path or a repo told outside in: what it does for its user, what goes in and comes out, the pain, then the inside one operation at a time. No token cap; the length follows the operations |
| **Plain** | `/gabe-lens plain [concept]` (alias `pl`) | ONE sentence naming what the thing IS, from the reader's side — the voice of a legend row, an icon's hover card, a tooltip. Not a compression of a Gabe Block: a different shape, no analogy, no map (~10-25 tokens) |
| **Annotate** | `/gabe-lens annotate [file-path]` (alias `an`) | Companion file `{name}-gabe-lens.md` with full Gabe Blocks for the source's 3-5 most complex concepts |
| **Calibrate** | `/gabe-lens calibrate` (or `calibrate reset`) | Interactive: renders one concept in all 4 suits, saves the user's pick to the profile file |

## Procedure

1. Treat any text after the invocation as `$ARGUMENTS`; the leading token selects the mode (default = Explain — Full).
2. Read `references/lens-spec.md` IN FULL before producing any block — the binding spec for the cognitive profile, the Gabe Block template, per-component rules, analogy hygiene, and when to (not) apply a block. If missing, E6 applies — STOP.
3. Load the cognitive suit per "Loading the Profile" above; for `calibrate`, read `SUITS.md` directly to render the 4-suit comparison. For `plain`, the suit does NOT apply — the plain line has one voice, defined in the spec's "Plain" section.
4. Name the shape of the subject. This step runs in Explain — Full and in `software`; every other mode (`brief`, `oneliner`, `plain`, `annotate`, `calibrate`) skips it and behaves as before.
   - **One idea** (a property, a trade-off, a failure mode, an abstraction): continue with step 5.
   - **Something that runs** (a feature, a request, a change, a code path, a repo, a set of checks; a true answer would start "first …, then …"): read `references/explaining-software.md` and answer in its shape instead of a Gabe Block, running its "Before you send it" check.
   - **Both** (a behaviour with one hard idea inside): the software shape, with one Gabe Block inside it at the point the idea is first needed.
   - The test is the shape of the subject, never how technical it is. `software` forces the second branch and `block` forces the first.
5. Identify the target concept(s) from `$ARGUMENTS` (or, for `annotate`, from the target file's 3-5 most complex/critical concepts — not trivial facts).
6. Produce the block(s) at the mode's fidelity level, running the spec's pre-emit self-check before emitting.

## Output contract (summary)

A full Gabe Block has: THE PROBLEM (or WHAT IT ENABLES for tool/building-block concepts) → THE ANALOGY (a physical system) → HOW IT MAPS (load-bearing arrow-lines) → THE MAP (ASCII spatial diagram, ≤15 lines) → CONSTRAINT BOX (IS / IS NOT / DECIDES) → EASY TO CONFUSE WITH (optional) → ONE-LINE HANDLE (≤10 words) → ANALOGY LIMITS → SIGNAL (Quick check ✓ / Deeper question ◆). Brief and Oneliner modes are compressions of the same content, not different content.

Apply a Gabe Block for architecture decisions, trade-off resolutions, failure modes, new abstractions, and counter-intuitive findings. Skip it for trivial facts, step-by-step procedures the reader performs, self-explanatory code, and concepts the user has already demonstrated understanding of.

**Software** is a different shape, not a longer block: what the thing does for its user, what goes in and comes out, the pain when there is one, the basics a later part leans on, then one real case followed one operation at a time (where it comes from, what it has, what it changes, what it establishes, what it propagates, why it is there), and an ending that says what was not checked and what the reader's move is. `references/explaining-software.md` is binding for it, with the mark of each rule (said, held, built, proposed).

**Plain** emits one sentence and nothing else: a concrete noun for what the thing IS, then at most one em dash introducing the clause that sharpens it. Written from the reader's side of the screen, present tense, no jargon the sentence has not earned, a role word always followed by its object (a fetcher OF what, a check IN which function), the meaning in words before any code, and the honest negative said out loud when that IS the meaning. It is what a legend column, an icon tooltip or a hover card opens with — never a paragraph, never a Gabe Block.

The full output contract in the spec is binding.
