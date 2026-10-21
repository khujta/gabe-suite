#!/usr/bin/env python3
"""gabe-artifact · local narration synthesis — Kokoro-82M in place of edge-tts (H7, engine "recorded")

The same contract as narrate-tts.py, whose lint, spoken text, stamp and pacing it imports from beside this file: every
txt/<clip>.txt is linted, spoken one paragraph per line, and written as mp3/<clip>.mp3 (mono 48 kbps) +
mp3/<clip>.words.json [[onset_ms, dur_ms, word], …] + mp3/<clip>.src.sha256. Word timings come from Kokoro's own duration
predictor (token start_ts / end_ts, already scaled by speed), regrouped on the script's whitespace, so each entry is one
script word and the count check is exact. One clip at a time (the WSL2 rule: serial work).

  HF_HOME=<weights dir> <venv>/bin/python -E -P narrate-kokoro.py <workdir> [clip ...] [--force] [--espeak-data <dir>]

narration.json names the voice: "voice": "kokoro-82m:<name>" (the name's first letter is Kokoro's language: a American
English, b British, e Spanish, …) and "rate": "<speed>" (1.0 is the voice's own pace). narrate-tts.py refuses this voice
and this tool refuses any other, so a page is recorded by one engine. The weights are never shipped: Kokoro fetches
hexgrad/Kokoro-82M into HF_HOME on its first run. Setup and its traps: references/narration.md §4.
Exit 0 = every clip synthesized or current and clean; 1 = a lint error or a word-count mismatch; 2 = could not run.
"""
import argparse
import importlib.util
import json
import re
import subprocess
import sys
from pathlib import Path

ENGINE = "kokoro-82m:"
SR = 24000
PARA_GAP, CHUNK_GAP = 0.55, 0.12   # seconds of silence between paragraphs / between Kokoro's 510-phoneme chunks


def load_tts():
    """narrate-tts.py beside this file: one lint, one spoken text, one stamp and one pacing rule for both engines."""
    spec = importlib.util.spec_from_file_location("narrate_tts", Path(__file__).resolve().with_name("narrate-tts.py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def pipeline(lang, espeak_data=None):
    """Kokoro's pipeline for one language, on the GPU when there is one."""
    if espeak_data:
        import misaki.espeak  # noqa: F401 — sets the loader's (long) data path at import; the override must come after it
        from phonemizer.backend.espeak.wrapper import EspeakWrapper
        EspeakWrapper.set_data_path(espeak_data)
    from kokoro import KPipeline
    try:
        import torch
        dev = "cuda" if torch.cuda.is_available() else "cpu"
    except ImportError:
        dev = "cpu"
    return KPipeline(lang_code=lang, repo_id="hexgrad/Kokoro-82M", device=dev), dev


def speak(np, pipe, para, voice, speed, t0):
    """One paragraph → (audio, [[start_s, end_s, word], …], end time) with times offset by t0; words split on the script's
    spaces."""
    audio, groups, cur, at = [], [], [], t0
    for r in pipe(para, voice=voice, speed=speed, split_pattern=None):
        if r.audio is None:
            continue
        if audio:
            audio.append(np.zeros(int(CHUNK_GAP * SR), dtype=np.float32))
            at += CHUNK_GAP
        for t in r.tokens or []:
            cur.append((t.text, None if t.start_ts is None else at + t.start_ts, None if t.end_ts is None else at + t.end_ts))
            if t.whitespace:
                groups.append(cur)
                cur = []
        a = r.audio.detach().cpu().numpy().astype(np.float32)
        audio.append(a)
        at += len(a) / SR
    if cur:
        groups.append(cur)
    words = []
    for g in groups:
        s = next((x[1] for x in g if x[1] is not None), None)
        e = next((x[2] for x in reversed(g) if x[2] is not None), None)
        words.append([s, e, "".join(x[0] for x in g)])
    return (np.concatenate(audio) if audio else np.zeros(0, dtype=np.float32)), words, at


def fill(words, end):
    """Untimed words (punctuation alone, a chunk the predictor ran short on) take the gap between their timed neighbours."""
    for k, w in enumerate(words):
        if w[0] is None:
            w[0] = words[k - 1][1] if k and words[k - 1][1] is not None else (words[k - 1][0] if k else 0.0)
        if w[1] is None:
            nxt = next((x[0] for x in words[k + 1:] if x[0] is not None), end)
            w[1] = max(w[0], nxt)
    return words


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("workdir")
    ap.add_argument("clips", nargs="*")
    ap.add_argument("--espeak-data", help="a copy of espeakng_loader/espeak-ng-data at a short path (see the spec)")
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    tts = load_tts()
    wd = Path(a.workdir).resolve()
    cfg = json.loads((wd / "narration.json").read_text(encoding="utf-8"))
    voice, rate = cfg.get("voice", ""), str(cfg.get("rate", "1.0"))
    if not voice.startswith(ENGINE) or len(voice) <= len(ENGINE):
        print(f"narration.json names the voice {voice!r} — this tool records only {ENGINE}<name> "
              f'(e.g. "voice": "{ENGINE}af_heart", "rate": "1.0"); an edge-tts voice records with narrate-tts.py')
        sys.exit(2)
    name = voice[len(ENGINE):]
    try:
        speed = float(rate.split()[-1])   # "1.0"; an older page wrote "speed 1.0"
    except (ValueError, IndexError):
        print(f"narration.json rate {rate!r} is not a Kokoro speed — write it as a number, e.g. \"1.0\"")
        sys.exit(2)
    clips = a.clips or [s["clip"] for s in cfg["sections"]]
    (wd / "mp3").mkdir(exist_ok=True)

    texts, raws, bad = {}, {}, False
    for clip in clips:
        p = wd / "txt" / f"{clip}.txt"
        if not p.exists():
            print(f"FAIL  {clip}: no script at {p}")
            bad = True
            continue
        raw_text = p.read_text(encoding="utf-8")
        errs, warns = tts.lint(clip, raw_text)
        texts[clip], raws[clip] = tts.spoken(raw_text), raw_text
        for e in errs:
            print(f"FAIL  {e}")
        for w in warns:
            print(f"WARN  {w}")
        bad |= bool(errs)
    if bad:
        print("lint failed — nothing synthesized")
        sys.exit(1)

    todo = [c for c in clips if a.force or not tts.current(wd, c, voice, rate, texts[c])]
    if todo:
        try:
            import numpy as np
            import soundfile as sf
            pipe, dev = pipeline(name[0], a.espeak_data)
        except ImportError as e:
            print(f"Kokoro is not importable here ({e.name}) — run this with the venv's python (see references/narration.md §4)")
            sys.exit(2)

    for clip in clips:
        text = texts[clip]
        mp3 = wd / "mp3" / f"{clip}.mp3"
        if clip not in todo:
            print(f"skip  {clip}: unchanged since its last synthesis")
            continue
        pieces, words, at = [], [], 0.0
        for i, para in enumerate(text.split("\n")):
            if i:
                pieces.append(np.zeros(int(PARA_GAP * SR), dtype=np.float32))
                at += PARA_GAP
            au, ws, at = speak(np, pipe, para, name, speed, at)
            pieces.append(au)
            words += ws
        audio = np.concatenate(pieces)
        words = fill(words, len(audio) / SR)
        raw = wd / "mp3" / f"{clip}.raw.wav"
        sf.write(raw, audio, SR, subtype="PCM_16")
        subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(raw), "-ac", "1", "-b:a", "48k", str(mp3)], check=True)
        raw.unlink()
        out = [[round(s * 1000), max(0, round((e - s) * 1000)), w] for s, e, w in words]
        (wd / "mp3" / f"{clip}.words.json").write_text(json.dumps(out), encoding="utf-8")
        script = text.split()
        n_script = len(script)
        off = sum(1 for x, y in zip(script, out) if norm(x) != norm(y[2]))
        ok = len(out) == n_script and off <= max(2, n_script // 50)
        print(f"{'ok  ' if ok else 'FAIL'}  {clip}: {len(out)} words for {n_script} script words · {off} differ · "
              f"{len(audio) / SR:.1f}s · {mp3.stat().st_size // 1024} KB · {dev}")
        if not ok:
            for x, y in zip(script, out):
                if norm(x) != norm(y[2]):
                    print(f"      script {x!r} ≠ voice {y[2]!r}")
        tts.seal(wd, clip, ok, voice, rate, text)
        bad |= not ok
    exact, est = tts.pace_report(wd, raws)
    print(f"pace measured on the recording for {exact}, estimated for {est}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
