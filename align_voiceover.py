#!/usr/bin/env python3
"""Forced alignment of the approved Hindi script to the real voiceover (strict version).

WHY THIS REPLACES THE STABLE-TS VERSION
  stable-ts uses Whisper cross-attention to place 337 Hindi words on a 110 s recording. That method is
  fragile for long non-English text: once it drifts it runs out of audio ("Failed to align the last
  247/337 words after 01:49.340" means it had already consumed the whole 109.6 s on the first ~90 words).
  This version uses CTC forced alignment (MMS-300m aligner, romanised Hindi), which has to place EVERY
  word in order, and then REFUSES to write timings unless every check below passes.

USAGE
  python align_voiceover.py AUDIO.m4a bee_sting_sync.json out_aligned.json
  python align_voiceover.py --validate-only out_aligned.json          # re-check an existing result

OUTPUT (only if all checks pass): out_aligned.json, out_aligned_scenes.csv, out_aligned_subtitles.csv
ON FAILURE: exit code 1, nothing is written except out_aligned_DIAGNOSTICS.json (rejected raw output + the
list of problems). No timestamp is ever guessed, interpolated or filled in.
"""
import sys, os, re, json, csv, math, subprocess

FPS = 30
MIN_WORD_S, MAX_WORD_S = 0.04, 2.5       # a word shorter than 2 CTC frames or longer than 2.5 s is rejected
RATE_MIN, RATE_MAX = 12, 55              # words starting in any 10 s window (1.2 to 5.5 words/s)
SIL_TOL, SIL_MATCH_MIN = 0.35, 0.90      # word boundary must fall in/near a measured pause; >=90% of pauses
MIN_SCENE_S, MIN_BEAT_S = 0.5, 0.15
LANG = "hin"
# Alignment-only spoken forms for tokens the aligner cannot read. The script text itself is NEVER changed.
SPOKEN = {"30": "तीस", "60": "साठ", "ATM": "एटीएम"}


class Fail(Exception):
    pass


def align_form(w):
    core = re.sub(r"[^\w]", "", w, flags=re.UNICODE)
    if core in SPOKEN:
        return w.replace(core, SPOKEN[core])
    if re.search(r"\d", w):
        raise Fail(f"word {w!r} contains digits with no spoken form in SPOKEN; add one (alignment only)")
    return w


# ---------------------------------------------------------------- preflight on the sync JSON
def preflight(d):
    W, S = d["words"], d["scenes"]
    n = len(W)
    if [w["i"] for w in W] != list(range(n)):
        raise Fail("word indices are not 0..N-1 in order")
    exp = 0
    for s in S:
        if s["first_word_index"] != exp or s["last_word_index"] < s["first_word_index"]:
            raise Fail(f"scene {s['scene']} word range breaks contiguity at {exp}")
        exp = s["last_word_index"] + 1
        prev = -1
        for b in s["subtitle_beats"]:
            a = b["anchor_word_index"]
            if not (s["first_word_index"] <= a <= s["last_word_index"]) or a <= prev:
                raise Fail(f"scene {s['scene']} subtitle anchor {a} is outside the scene or out of order")
            prev = a
    if exp != n:
        raise Fail(f"scenes cover {exp} words but the script has {n}")
    for s in S:  # the scene text must equal the words it points at, so nothing was reworded
        if s["text_hi"] != " ".join(w["text"] for w in W[s["first_word_index"]:s["last_word_index"] + 1]):
            raise Fail(f"scene {s['scene']} text_hi does not match its words")


# ---------------------------------------------------------------- the aligner (model code; needs internet + ffmpeg)
def run_ctc(audio, forms):
    import torch
    from ctc_forced_aligner import (load_audio, load_alignment_model, generate_emissions, preprocess_text,
                                    get_alignments, get_spans, postprocess_results, text_normalize)
    empty = [f for f in forms if not text_normalize(f, LANG).strip()]
    if empty:
        raise Fail(f"these words normalise to empty text and cannot be aligned: {empty[:10]}")
    device = "cuda" if torch.cuda.is_available() else "cpu"
    model, tokenizer = load_alignment_model(device, dtype=torch.float16 if device == "cuda" else torch.float32)
    wave = load_audio(audio, model.dtype, model.device)
    emissions, stride = generate_emissions(model, wave, batch_size=4)
    tokens_starred, text_starred = preprocess_text(" ".join(forms), romanize=True, language=LANG)
    segments, scores, blank = get_alignments(emissions, tokens_starred, tokenizer)
    spans = get_spans(tokens_starred, segments, blank)
    return postprocess_results(text_starred, spans, stride, scores)


# ---------------------------------------------------------------- validation (pure python, no model)
def finite(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool) and math.isfinite(x)


def validate_words(W, dur, silences):
    P = []
    for w in W:
        s, e = w["start_s"], w["end_s"]
        if not finite(s) or not finite(e):
            P.append(f"word {w['i']} {w['text']!r}: missing or non-finite time ({s}, {e})")
    if P:
        return P                                   # never do arithmetic on missing values
    for i, w in enumerate(W):
        s, e = w["start_s"], w["end_s"]
        if s < 0 or e > dur + 0.05: P.append(f"word {i} {w['text']!r}: outside audio (0..{dur}) at {s:.2f}-{e:.2f}")
        if e - s < MIN_WORD_S - 0.001: P.append(f"word {i} {w['text']!r}: duration {e - s:.3f}s is below {MIN_WORD_S}s")
        if e - s > MAX_WORD_S: P.append(f"word {i} {w['text']!r}: duration {e - s:.2f}s is above {MAX_WORD_S}s")
        if i and s < W[i - 1]["end_s"] - 0.02: P.append(f"word {i} {w['text']!r}: starts before the previous word ends")
    if W[0]["start_s"] > 1.2: P.append(f"first word starts at {W[0]['start_s']:.2f}s but speech begins at the start of the file")
    speech_end = silences[-1][0] if silences and silences[-1][1] >= dur - 0.1 else dur
    if abs(W[-1]["end_s"] - speech_end) > 1.0:
        P.append(f"last word ends at {W[-1]['end_s']:.2f}s but measured speech ends at {speech_end:.2f}s")
    t0 = 0
    while t0 + 10 <= dur + 0.001:                  # speaking-rate sanity: catches the 90-words-in-110-s collapse
        c = sum(1 for w in W if t0 <= w["start_s"] < t0 + 10)
        if not (RATE_MIN <= c <= RATE_MAX):
            P.append(f"speaking-rate check: {c} words start in {t0}-{t0 + 10}s (expected {RATE_MIN}-{RATE_MAX})")
        t0 += 5
    bounds = [w["start_s"] for w in W] + [w["end_s"] for w in W]
    missed = [(a, b) for a, b in silences if not any(a - SIL_TOL <= t <= b + SIL_TOL for t in bounds)]
    frac = 1 - len(missed) / max(len(silences), 1)
    if frac < SIL_MATCH_MIN:
        P.append(f"only {frac:.0%} of the {len(silences)} measured pauses coincide with a word boundary (need {SIL_MATCH_MIN:.0%}); "
                 f"unmatched pauses: {[(round(a, 2), round(b, 2)) for a, b in missed][:12]}")
    for a, b in silences:
        if b - a >= 0.4:
            inside = [w["i"] for w in W if w["start_s"] >= a + 0.05 and w["end_s"] <= b - 0.05]
            if inside: P.append(f"words {inside} lie entirely inside the measured pause {a:.2f}-{b:.2f}s")
    return P


def build_scenes(d, dur):
    W, S, P = d["words"], d["scenes"], []
    cuts = []
    for k, s in enumerate(S):
        if k == len(S) - 1: cuts.append(dur)
        else: cuts.append((W[s["last_word_index"]]["end_s"] + W[S[k + 1]["first_word_index"]]["start_s"]) / 2)
    for k, s in enumerate(S):
        st = 0.0 if k == 0 else cuts[k - 1]
        en = cuts[k]
        if en - st < MIN_SCENE_S: P.append(f"scene {s['scene']} is only {en - st:.2f}s long")
        s.update(start_s=round(st, 3), end_s=round(en, 3), cut_s=round(en, 3),
                 start_frame=round(st * FPS), end_frame=round(en * FPS))
        bs = s["subtitle_beats"]
        for j, b in enumerate(bs):
            bst = W[b["anchor_word_index"]]["start_s"]
            if j + 1 < len(bs): ben = W[bs[j + 1]["anchor_word_index"]]["start_s"]
            else: ben = min(W[s["last_word_index"]]["end_s"] + 0.15, en)
            if ben - bst < MIN_BEAT_S: P.append(f"scene {s['scene']} subtitle beat {j + 1} lasts only {ben - bst:.2f}s")
            b.update(start_s=round(bst, 3), end_s=round(ben, 3), start_frame=round(bst * FPS), end_frame=round(ben * FPS))
    fr = [s["start_frame"] for s in S]
    if any(b <= a for a, b in zip(fr, fr[1:])): P.append("scene start frames are not strictly increasing")
    return P


def write_outputs(d, dst):
    with open(dst, "w", encoding="utf-8") as f: json.dump(d, f, ensure_ascii=False, indent=1)
    base = dst[:-5] if dst.endswith(".json") else dst
    with open(base + "_scenes.csv", "w", newline="", encoding="utf-8") as f:
        c = csv.writer(f); c.writerow(["scene", "start_s", "end_s", "start_frame", "end_frame", "text_hi"])
        for s in d["scenes"]: c.writerow([s["scene"], s["start_s"], s["end_s"], s["start_frame"], s["end_frame"], s["text_hi"]])
    with open(base + "_subtitles.csv", "w", newline="", encoding="utf-8") as f:
        c = csv.writer(f); c.writerow(["scene", "start_s", "end_s", "start_frame", "end_frame", "line1", "line2", "color"])
        for s in d["scenes"]:
            for b in s["subtitle_beats"]: c.writerow([s["scene"], b["start_s"], b["end_s"], b["start_frame"], b["end_frame"], b["en_line1"], b["en_line2"], b["color"]])


def audio_duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True, check=True).stdout.strip()
    return float(out)


def main(argv, aligner=run_ctc, probe=audio_duration):
    if len(argv) == 2 and argv[0] == "--validate-only":
        d = json.load(open(argv[1], encoding="utf-8"))
        preflight(d)
        dur = d["meta"]["audio_duration_s"]
        P = validate_words(d["words"], dur, d["measured_silences"]["intervals_s"])
        if not P: P = build_scenes(d, dur)
        print("VALID" if not P else "INVALID:\n  " + "\n  ".join(P)); return 0 if not P else 1
    audio, src, dst = argv[:3]
    d = json.load(open(src, encoding="utf-8"))
    base = dst[:-5] if dst.endswith(".json") else dst
    try:
        preflight(d)
        dur = d["meta"]["audio_duration_s"]
        real = probe(audio)
        if abs(real - dur) > 0.1: raise Fail(f"audio is {real:.2f}s but the sync file expects {dur}s: wrong recording?")
        forms = [align_form(w["text"]) for w in d["words"]]
        res = aligner(audio, forms)
    except Fail as e:
        print("STOP:", e); return 1
    problems = []
    if len(res) != len(forms): problems.append(f"aligner returned {len(res)} words, script has {len(forms)}")
    elif any(r.get("text") != f for r, f in zip(res, forms)): problems.append("aligner word order/text differs from the script")
    else:
        for w, r, f in zip(d["words"], res, forms):
            w["start_s"] = None if r.get("start") is None else round(float(r["start"]), 3)
            w["end_s"] = None if r.get("end") is None else round(float(r["end"]), 3)
            w["confidence"] = None if r.get("score") is None else round(float(r["score"]), 3)
            if f != w["text"]: w["align_form"] = f
        problems += validate_words(d["words"], dur, d["measured_silences"]["intervals_s"])
        if not problems: problems += build_scenes(d, dur)
    if problems:
        json.dump({"status": "REJECTED - do not use", "problems": problems, "raw_aligner_output": res},
                  open(base + "_DIAGNOSTICS.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1, default=str)
        print(f"ALIGNMENT REJECTED ({len(problems)} problems). First 15:\n  " + "\n  ".join(problems[:15]))
        print(f"Details: {base}_DIAGNOSTICS.json. No timings were written."); return 1
    sc = sorted((w["confidence"], w["i"], w["text"]) for w in d["words"] if w["confidence"] is not None)[:15]
    d["meta"]["alignment_status"] = "ALIGNED and VALIDATED (CTC forced alignment, MMS-300m, language hin)"
    d["meta"]["review"] = {"lowest_score_words (mean log-prob; review by ear)": [list(x) for x in sc]}
    write_outputs(d, dst)
    print("ALIGNED and validated. Wrote", dst, "and the two CSV files. Lowest-score words to check by ear:", sc[:8]); return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
