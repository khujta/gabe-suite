#!/usr/bin/env python3
"""gabe-artifact · narration synthesis (H7, engine "recorded")

For each section clip in <workdir>/narration.json: lint txt/<clip>.txt against the spoken-text rules, synthesize it with
the edge-tts Python API (one WordBoundary event per word — the CLI's subtitles give sentences only), encode mono 48 kbps,
and check that the voice spoke as many words as the script holds. One clip at a time (the WSL2 rule: serial work).

  <venv>/bin/python narrate-tts.py <workdir> [clip ...] [--force] [--lint-only]

Needs edge-tts 7.2.8 in a venv (the system build answered 403) and ffmpeg on PATH:
  python3 -m venv <scratch>/tts-venv && <scratch>/tts-venv/bin/pip install -q edge-tts==7.2.8
A clip whose script, voice and rate are unchanged since its last synthesis is skipped (mp3/<clip>.src.sha256).
Exit 0 = every clip synthesized or current and clean; 1 = a lint error or a word-count mismatch; 2 = could not run.

Script v2 : a line that starts with @ places a figure — `@img <path> | caption`, `@vid <path> | caption`,
`@fig <id>` — and is never spoken, linted as speech, counted or hashed; caption edits do not re-synthesize.
The lint also warns where a concept goes unlanded: a clip with no figure, or a run of paragraphs with none between.
Script v3: a cue `[[<fig>:<step>]]` before a word lights that step of an @fig figure while the
voice is on the word. Cues are never spoken or hashed, so adding or moving one never re-synthesizes; the lint checks the
syntax and that the figure is placed in the same script. Spec: references/narration.md §3.
Script v4: a number is a pair, `[[n:10,407|about ten thousand]]` — the page shows the left side, the recording speaks the
right, and the reading wave lights the shown number for the whole spoken span. The digit ban covers only what is spoken:
the right side obeys every spoken-text rule, the left may hold digits, commas, % and the like. A digit outside a pair is
still refused; the shown side must hold a digit, and two pairs need a space between them. Only the spoken side is
hashed, counted and linted as speech, so a script with no pair hashes as before and turning a spelled number into a
pair re-synthesizes nothing. The figure id `n` is reserved. Spec: references/narration.md §3.
Pacing (1.10.0): a figure goes live with the paragraph before its @fig line and holds still until its first cue, and each
cue starts a step that runs until the next. The lint warns when a clip's first step comes more than four seconds after its
figure went live, and when a step starts less than one and a half seconds after the one before it — measured on
mp3/<clip>.words.json when the recording still spells the script, estimated before one. Spec: references/narration.md §3.
"""
import argparse
import asyncio
import hashlib
import importlib.util
import json
import re
import subprocess
import sys
from pathlib import Path

# spoken text: numbers are words, never digits; no ids, paths, code or symbols — a voice reads them as noise
BANNED = [
    (re.compile(r"\d"), "a digit in the spoken text — write the number as a pair [[n:600|six hundred]] (the page shows the left side, the voice says the right)"),
    (re.compile(r"[/\\`_{}<>|#@=*~^$%+]"), "a symbol, path or code fragment — say what it means instead"),
    (re.compile(r"→|←|·|…|&"), "a typographic symbol the voice skips or misreads"),
]
SENTENCE_MAX = 30          # the register's cap is ~25; past 30 is a rewrite
PARA_MAX_WORDS = 70        # a paragraph is one idea the reader holds until its figure lands
UNLANDED_RUN = 3           # this many paragraphs in a row with no figure between them is a concept left unlanded
CLIP_WORDS = (60, 230)     # ~25 s to ~1.5 min of speech; a longer section wants splitting
FIRST_ACTION_MAX = 4.0     # seconds a clip's first cued figure may sit live and still before its first step
CUE_GAP_MIN = 1.5          # seconds from one step's cue to the next — the shortest action a step is given
PACE_RATE = 2.8            # spoken words a second, for the estimate before a recording (measured 2.5–3.5)
PACE_HEARD = 0.95          # share of the script's words a recording must still spell for its timings to count
MARKERS = ("@img", "@vid", "@fig")
CUE = re.compile(r"\[\[([\w-]+):(\d+)\]\]")
PAIR = re.compile(r"\[\[n:(.*?)\]\]")   # [[n:SHOWN|SPOKEN]] — narrate-build.py keeps the same pattern


def pair_sides(body):
    """'SHOWN|SPOKEN' → (shown, spoken), or None when the pair is malformed: no bar, an empty side, a pair inside it."""
    shown, bar, say = body.partition("|")
    if not bar or "[[" in body:
        return None
    shown, say = shown.strip(), say.strip()
    return (shown, say) if shown and say else None


def glued(line):
    """True when a pair's closing ]] runs straight into the next pair. A cue's ]] before a pair is not glue: a cue lands on
    the token after it, and a pair is a token."""
    return any(line.startswith("[[n:", m.end()) for m in PAIR.finditer(line))


def resolve(line):
    """A paragraph line with every number pair replaced by its spoken side (a malformed pair is left for the lint)."""
    return PAIR.sub(lambda m: (pair_sides(m.group(1)) or (None, m.group(0)))[1], line)


def uncue(line):
    """A paragraph line without its cues: the words the voice says and the page shows."""
    return " ".join(CUE.sub(" ", line).split())


def spoken(text):
    """The voice's text: every non-empty line that is not a figure marker, pairs resolved to their spoken side, cues
    dropped, one paragraph per line."""
    return "\n".join(uncue(resolve(ln)) for ln in text.splitlines() if ln.strip() and not ln.strip().startswith("@"))


def lint(clip, text):
    errs, warns = [], []
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    paras = [ln for ln in lines if not ln.startswith("@")]
    if not paras:
        return [f"{clip}: empty script"], warns
    run, figs = 0, 0
    placed = {ln.split()[1] for ln in lines if ln.startswith("@fig") and len(ln.split()) > 1}
    badpair = set()   # paragraphs whose pair is malformed: said once, then not linted as speech
    for n, p in enumerate(paras, 1):
        for m in PAIR.finditer(p):
            sides = pair_sides(m.group(1))
            if sides is None and re.fullmatch(r"\d+", m.group(1)):
                errs.append(f"{clip} ¶{n}: the figure id n is reserved for number pairs — {m.group(0)!r} is not a cue; write [[n:SHOWN|SPOKEN]]")
                badpair.add(n)
            elif sides is None:
                errs.append(f"{clip} ¶{n}: a malformed number pair {m.group(0)!r} — write [[n:SHOWN|SPOKEN]], both sides filled, no pair inside a pair")
                badpair.add(n)
            elif not re.search(r"\d", sides[0]):
                errs.append(f"{clip} ¶{n}: the pair {m.group(0)!r} shows no digit — a pair is for a number the page shows (the gate refuses a shown side without one); spell a plain word out instead")
        if glued(p) and n not in badpair:
            errs.append(f"{clip} ¶{n}: two number pairs with nothing between them — the voice would say one run-together word; put a space or a word between them")
            badpair.add(n)
        q = PAIR.sub(" pair ", p)   # cues are checked around the pairs, never inside them
        if "[[n:" in CUE.sub("", q) and n not in badpair:
            errs.append(f"{clip} ¶{n}: an unclosed number pair — [[n:SHOWN|SPOKEN]] needs its closing ]]")
            badpair.add(n)
        for fig in sorted({f for f, _ in CUE.findall(q)} - placed):
            errs.append(f"{clip} ¶{n}: cue [[{fig}:…]] names a figure this script never places — add `@fig {fig}` or fix the id")
        if ("[[" in CUE.sub("", q) or "]]" in CUE.sub("", q)) and n not in badpair:
            errs.append(f"{clip} ¶{n}: a cue that is not [[figure:step]]")
        if re.search(CUE.pattern + r"\s*$", q):
            errs.append(f"{clip} ¶{n}: a cue closes the paragraph — a cue lands on the word after it")
    paras = [uncue(resolve(p)) for p in paras]   # from here on: what the voice says
    for ln in lines:
        if ln.startswith("@"):
            if ln.split()[0] not in MARKERS:
                errs.append(f"{clip}: unknown marker {ln.split()[0]!r} — one of {', '.join(MARKERS)}")
            if ln.split()[0] == "@fig" and ln.split()[1:2] == ["n"]:
                errs.append(f"{clip}: `@fig n` — the figure id n is reserved for number pairs")
            figs += 1
            run = 0
            continue
        run += 1
        if run == UNLANDED_RUN:
            warns.append(f"{clip}: {UNLANDED_RUN} paragraphs in a row with no figure — land the idea on a still or a clip ({ln[:50]}…)")
    if not figs:
        warns.append(f"{clip}: no figure at all — every section lands on at least one visual")
    for n, p in enumerate(paras, 1):
        for rx, why in BANNED:
            m = rx.search(p)
            if m and n not in badpair:
                errs.append(f"{clip} ¶{n}: {m.group(0)!r} — {why}")
        for s in re.split(r"(?<=[.!?])\s+", p):
            if len(s.split()) > SENTENCE_MAX:
                warns.append(f"{clip} ¶{n}: a {len(s.split())}-word sentence — split it ({s[:60]}…)")
        if len(p.split()) > PARA_MAX_WORDS:
            warns.append(f"{clip} ¶{n}: {len(p.split())} words — split it, or land it on a figure sooner (≤ {PARA_MAX_WORDS})")
    total = sum(len(p.split()) for p in paras)
    if not CLIP_WORDS[0] <= total <= CLIP_WORDS[1]:
        warns.append(f"{clip}: {total} words, outside {CLIP_WORDS[0]}–{CLIP_WORDS[1]}")
    return errs, warns


def stamp(voice, rate, text):
    """What a recording was made from: both engines write it to mp3/<clip>.src.sha256, and a clip is current while it
    matches. Cues and the shown side of a pair are not in the spoken text, so editing them never re-records."""
    return hashlib.sha256(f"{voice}|{rate}|{text}".encode()).hexdigest()


def current(wd, clip, voice, rate, text):
    s, mp3 = wd / "mp3" / f"{clip}.src.sha256", wd / "mp3" / f"{clip}.mp3"
    return mp3.exists() and s.exists() and s.read_text().strip() == stamp(voice, rate, text)


def seal(wd, clip, ok, voice, rate, text):
    """Stamp a recording that passed its word check; unstamp one that failed, so the next run records it again (1.9.0
    left the old stamp beside a failed recording, and the next run skipped that recording as current)."""
    s = wd / "mp3" / f"{clip}.src.sha256"
    if ok:
        s.write_text(stamp(voice, rate, text))
    else:
        s.unlink(missing_ok=True)


def builder():
    """narrate-build.py beside this file: pacing is measured with the tokenizer and aligner the page is built with."""
    spec = importlib.util.spec_from_file_location("narrate_build", Path(__file__).resolve().with_name("narrate-build.py"))
    nb = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(nb)
    return nb


def pace(nb, clip, text, bounds=None):
    """Pacing warnings for one lint-clean script, and whether they were measured on its recording (else estimated).
    Times are the voice's: a cue starts at the onset of the word it lands on, a paragraph at its first word's."""
    paras, tie = [], {}   # tie: figure → the paragraph it goes live with (the one before its @fig line)
    for ln in (ln.strip() for ln in text.splitlines()):
        if ln.startswith("@fig") and len(ln.split()) > 1:
            tie.setdefault(ln.split()[1], max(len(paras) - 1, 0))
        elif ln and not ln.startswith("@"):
            paras.append(ln)
    toks = [nb.page_tokens(p) for p in paras]
    flat = [w for pt in toks for _, say, _, _ in pt for w in say]
    exact = False
    if bounds:
        wt, _ = nb.align(flat, bounds)
        spelt = {}
        for b in bounds:
            spelt.setdefault(b[0], set()).add(nb.norm(b[2]))

        def same(a, b):   # align()'s own match: exact or prefix, on lowercased alphanumerics
            return bool(a) and bool(b) and (a == b or a.startswith(b) or b.startswith(a))
        heard = sum(any(same(nb.norm(w), s) for s in spelt.get(t, ())) for w, t in zip(flat, wt))
        exact = heard >= PACE_HEARD * len(flat)   # a stale recording aligns by substitution, so it spells few words
    if not exact:
        wt = [round(1000 * i / PACE_RATE) for i in range(len(flat))]
    steps, starts, at = [], [], 0   # steps: (ms, "fig:k", paragraph) for every cue of step one or later
    for pi, pt in enumerate(toks):
        starts.append(wt[at])
        for _, say, cs, _ in pt:
            steps += [(wt[at], c, pi) for c in cs if int(c.split(":")[1]) >= 1]
            at += len(say)
    how = "" if exact else f" (estimated at {PACE_RATE:g} words a second, before recording)"
    warns = []
    if steps:
        t, c, pi = steps[0]
        wait = (t - starts[min(pi, tie.get(c.split(":")[0], pi))]) / 1000
        if wait > FIRST_ACTION_MAX:
            warns.append(f"{clip} ¶{pi + 1}: [[{c}]] is the first thing that moves, {wait:.1f} s after its figure goes live{how}"
                         f" — the reader watches a still figure; open on the action or cue it sooner (≤ {FIRST_ACTION_MAX:g} s)")
    for (t0, c0, _), (t1, c1, pi) in zip(steps, steps[1:]):
        if (t1 - t0) / 1000 < CUE_GAP_MIN:
            warns.append(f"{clip} ¶{pi + 1}: [[{c1}]] starts {(t1 - t0) / 1000:.1f} s after [[{c0}]]{how} — the step before it"
                         f" has no room to play; give each step a sentence of its own (≥ {CUE_GAP_MIN:g} s)")
    return warns, exact


def pace_report(wd, raws):
    """Print the pacing warnings of every lint-clean script; return (measured on a recording, estimated)."""
    nb, n = builder(), [0, 0]
    for clip, text in raws.items():
        w = wd / "mp3" / f"{clip}.words.json"
        warns, exact = pace(nb, clip, text, json.loads(w.read_text(encoding="utf-8")) if w.exists() else None)
        for x in warns:
            print(f"WARN  {x}")
        n[not exact] += 1
    return n


async def synth(edge_tts, text, voice, rate, raw):
    words = []
    c = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    with open(raw, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":   # offset and duration are 100 ns ticks
                words.append([round(ch["offset"] / 1e4), round(ch["duration"] / 1e4), ch["text"]])
    return words


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("workdir")
    ap.add_argument("clips", nargs="*")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--lint-only", action="store_true")
    a = ap.parse_args()
    wd = Path(a.workdir).resolve()
    cfg = json.loads((wd / "narration.json").read_text(encoding="utf-8"))
    voice, rate = cfg.get("voice", "en-US-AndrewNeural"), cfg.get("rate", "+4%")
    clips = a.clips or [s["clip"] for s in cfg["sections"]]
    (wd / "mp3").mkdir(exist_ok=True)

    bad = False
    texts, raws = {}, {}
    for clip in clips:
        p = wd / "txt" / f"{clip}.txt"
        if not p.exists():
            print(f"FAIL  {clip}: no script at {p}")
            bad = True
            continue
        raw_text = p.read_text(encoding="utf-8")
        errs, warns = lint(clip, raw_text)
        texts[clip], raws[clip] = spoken(raw_text), raw_text
        for e in errs:
            print(f"FAIL  {e}")
        for w in warns:
            print(f"WARN  {w}")
        bad |= bool(errs)
    if bad:
        print("lint failed — nothing synthesized")
        sys.exit(1)
    if a.lint_only:
        exact, est = pace_report(wd, raws)
        print(f"lint clean · {len(texts)} scripts · pace measured on the recording for {exact}, estimated for {est}")
        return

    if voice.startswith("kokoro-82m:"):
        print(f"narration.json names the local voice {voice!r} — record it with narrate-kokoro.py (this tool speaks edge-tts voices)")
        sys.exit(2)
    if voice == "queue" or voice.split(":", 1)[0] in ("gemini", "elevenlabs", "cartesia", "edge"):
        print(f"narration.json says \"voice\": {voice!r}: gabe-voice picks the reader and records the page — "
              "<venv>/bin/python ~/.claude/skills/gabe-voice/tools/voice.py record <workdir> (this tool speaks edge-tts voices)")
        sys.exit(2)
    # the lock (operator 2026-12-03, «lock it», B-091): every recorded voice goes through gabe-voice. A bare edge-tts name is
    # the same voice as its "edge:" id in gabe-voice's queue file, and a clip this tool sealed stays current under the id
    print(f"narration.json says \"voice\": {voice!r}: every recorded voice goes through gabe-voice since 2026-12-03 — write "
          f"\"voice\": \"edge:{voice}\" (the same voice; a clip recorded already stays current, nothing is recorded again), then "
          "<venv>/bin/python ~/.claude/skills/gabe-voice/tools/voice.py record <workdir>. The lint (--lint-only) still runs here")
    sys.exit(2)
    try:
        import edge_tts
    except ImportError:
        print("edge-tts is not importable here — run this with the venv's python (see the docstring)")
        sys.exit(2)

    for clip in clips:
        text = texts[clip]
        mp3 = wd / "mp3" / f"{clip}.mp3"
        if not a.force and current(wd, clip, voice, rate, text):
            print(f"skip  {clip}: unchanged since its last synthesis")
            continue
        raw = wd / "mp3" / f"{clip}.raw.mp3"
        words = None
        for attempt in range(3):
            try:
                words = asyncio.run(synth(edge_tts, text, voice, rate, raw))
                break
            except Exception as e:   # the service drops connections now and then
                print(f"retry {clip}: {type(e).__name__}: {e}")
        if words is None:
            print(f"FAIL  {clip}: synthesis failed three times")
            sys.exit(2)
        subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(raw), "-ac", "1", "-b:a", "48k", str(mp3)], check=True)
        raw.unlink()
        (wd / "mp3" / f"{clip}.words.json").write_text(json.dumps(words), encoding="utf-8")
        n_script = len(text.split())
        ok = abs(len(words) - n_script) <= max(2, n_script // 50)   # a hyphenated compound may speak as two words
        print(f"{'ok  ' if ok else 'FAIL'}  {clip}: {len(words)} boundaries for {n_script} script words · {mp3.stat().st_size // 1024} KB")
        seal(wd, clip, ok, voice, rate, text)
        bad |= not ok
    exact, est = pace_report(wd, raws)
    print(f"pace measured on the recording for {exact}, estimated for {est}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
