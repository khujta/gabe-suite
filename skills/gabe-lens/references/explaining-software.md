# Explaining software

Read this file when the subject is **something that runs**: a feature, a request, a change, a code path, a
repository, a set of checks, a run. For **one idea** (a property, a trade-off, a failure mode, an abstraction) stay
with the Gabe Block of `lens-spec.md`; nothing here applies to it.

A Gabe Block answers "what is this, and what is it like?". A reader who asks about software asks something else:
"what does it do, for whom, and what happens inside, in order?". An analogy alone leaves that reader able to nod and
unable to say it back. The rules below are what closed that gap.

## Where the rules come from

They were tuned over 59 narrated pages about real software and 96 of the user's messages on how to explain, in
November 2026,
and are restated here for any medium: a chat answer, a doc, a report, a page. Each rule carries a mark:

- **said**: the user's own correction or ask. Only these are rulings.
- **held**: a form the user accepted, asked for again or praised.
- **built**: the practice of the finished pages, with no word from the user on it.
- **proposed**: written here to make the rules usable outside a page, in no source, to be ruled.

Limits: one reader (suit Sequential-Procedural), one kind of subject, eleven working days. A rule marked held, built
or proposed is a default; a later correction from the reader wins over it.

## Which shape: one idea, or something that runs

| The question | Shape | Answer with |
|---|---|---|
| "What is idempotency?" · "Why a queue here and not a lock?" | one idea | a Gabe Block |
| "What happens when a payment fails?" · "What does this change do?" · "How is this repository put together?" | something that runs | this file |
| "How does the retry work, and why is it safe to run twice?" | both | this file, with one Gabe Block inside, placed where the idea is first needed |

The test is the shape of the subject, never how technical it is: every row above is technical. Ask whether a true
answer would start "first …, then …". If it would, the subject runs.

A procedure the reader performs (install steps, a checklist) is neither shape: list the steps, as `lens-spec.md` says.

## The order of an answer

Outside in. Each line is one part of the answer. Leave a part out only when the subject has none.

1. **What it does for whoever uses it**, in one sentence that person would say. [said, three times]
   "It turns a spreadsheet export into a file other programs can read."
2. **What goes in and what comes out.** [said] "You give it a file of rows and a name for the result. It gives back
   one record for each row."
3. **The pain**, when the subject is a change, a request or a fix: who had it, when, their sentence word for word, and
   the extra step they took to get round it. Say that the words are theirs. [said for the pain; built for the quoting]
4. **Today, the change, after**, when something changed or is asked to change: how it works today, what changes, what
   that solves. [said, twice]
5. **The basics a later part leans on**, one sentence each, in the order they depend on each other. Nothing is used
   before it is said. [said]
6. **The inside**: one real thing followed from the call to the answer, one operation at a time (next section). [built]
7. **The ending**: what the result shows and what it does not, what nobody ran, what is the reader's to settle and
   the exact move. [said for the move; built for the rest]

When the reader gave their own list of questions, those questions are the sections, in the order given. [held]

## One operation at a time

Longer and in order beats compact. A dense paragraph that names six things at once reads as cryptic; the same content
as six short entries is followed at once. [said, three times]

For each operation, in the order it runs, say:

| Say | Meaning |
|---|---|
| where it comes from | who or what starts it, and what it receives |
| what it has | the information in hand at that moment |
| what it changes | what is different once it has run |
| what it establishes | what is now true, that later operations rely on |
| what it propagates | what it hands on, and to whom |
| why it is there | what would go wrong without it |

The list is the user's own [said]: "what we change … what gets established … what we modify … what gets propagated,
if anything". Drop a line that has nothing to say, except "it propagates nothing", which the reader needs to know.

**One operation, written out** (an invented converter from rows of text to records):

> **2. Split the row.** It receives one line of text from the loop that reads the file. It has the column names, read
> once from the first line. It changes nothing in the file; it produces a list of values, one for each column. It
> establishes that the row has as many values as there are columns, and stops with the line number when it does not.
> It hands the values to the step that builds the record. Without it, a comma inside a quoted address would move
> every later value one column to the right.

**Size.** There is no token cap on this shape: its length follows the number of operations. Past about a dozen
operations, group them into phases, name the phases first, then walk each. [proposed; a walk of 5 to 12 steps read
well on the pages, built]

## The rules, by what they govern

**Names and grain**

- **A name is said by its role.** "The second version's checks", never a bare number; "the handler that formats a
  message", then its identifier in code type. A label says what the thing is, every time it appears. [said]
- **One concrete case carries a rule.** One named case with small numbers, told before the rule it shows. A share is
  said as a count first ("five of seven"), then what it is measured against. [said twice for the example; built for
  the case going first]
- **A link says what it carries.** "The parsed arguments go to the planner", not "A calls B". A path is named after
  what travels along it, not after a file. [built]
- **A point of view is named.** Say from which one the thing is told: what runs and in what order, or how it is
  operated, designed, built, tested, secured, hosted. For a change, say which of them it does not touch: "security:
  not touched" is what bounds the change. [said]

**Following a thing**

- **Follow one real thing from the call to the answer**: one request, one record, one comparison. Never the general
  case first. [built]
- **Walk back from the symptom** when the question starts at something seen. What does the user see? Which part
  writes it? How does the user reach that part? So where would a change join? One question and its answer a hop. [built]
- **The why is the code's own text.** Quote its comments and docstrings with their lines before offering a motive of
  your own, and say which is which. [built]
- **What was asked, beside what it leaves unsaid.** Put the short ask next to the longer list the code holds, and say
  which items are written only in the code or its tests. [built]

**Two readings, two sides**

- **A thing that reads two ways is one small case, read twice.** The case; "read one way, …"; "read the other way,
  …"; what each leads to; what was settled. [held]
- **Side by side: pair by job, not by file.** A row names a job, and each side says how its code does that job and
  where. Put software the reader already knows on one side. [held]

**Lists and endings**

- **Each item of a list says four things**: what it does, what it rests on, what sets it apart from its neighbours,
  and how necessary it is ("needed", "might not be needed"). Group items into families by behaviour, never one by one
  in file order. [said, twice]
- **Say what a choice changes.** After every option offered, one sentence on what it changes further on. [said]
- **Say what kind of claim a result is**: what it shows, what it does not, what was not verified. A list of matches
  is what was searched for, not proof that nothing else exists. [built]
- **End on what is the reader's to settle**, with the exact words to say or the action to take. [said]
- **It worked if the reader can say it back** in their own words. Offer that check when the subject is one the reader
  must own. [said: "at the end … I should be able to rewrite or write the test in my own words"]

## When an explanation did not land

- **Change the structure, not only the words.** Reorder, split, move a part to another place, add context and
  options. Rewording the same order a second time fails the same way. [said, twice]
- **Offer the plain line** (`/gabe-lens plain`) for a dense text of your own that the reader has to build on. [said:
  the user asked for it by name]

## Before you send it

1. Does the first sentence say what it does for its user, in words that user would say?
2. Is every name introduced by its role before it is used, and every basic said before the part that leans on it?
3. Is one real case followed, with small numbers?
4. Is there one operation an entry, in the order it runs?
5. Does the ending say what was not checked and what the reader's move is?
6. Could the reader say it back without this text in front of them?

## When the result is a page

A narrated or animated page about software has more rules: how many parts a drawing holds, the grain of a section,
how a state or a before-and-after is drawn, and the order of sections for each kind of page. Those live with the
method that builds the page (gabe-explainer, `references/explaining-software.md`, when that skill is present). This
file still governs how the page tells it.
