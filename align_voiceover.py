"""Forced alignment of the approved Hindi script to the real voiceover.
Fills bee_sting_sync.json with word, scene and subtitle timings (seconds + 30 fps frames).
UNTESTED in the planning environment (no model access there): run it where Whisper models can download.
Usage: python align_voiceover.py 20261206_175446.m4a bee_sting_sync.json out_aligned.json
Requires: pip install stable-ts   (and ffmpeg)"""
import sys, json, csv
import stable_whisper
audio, src, dst = sys.argv[1:4]
FPS = 30
d = json.load(open(src, encoding="utf-8"))
words = [w["text"] for w in d["words"]]
model = stable_whisper.load_model("large-v3")          # use "medium" if memory is short
res = model.align(audio, " ".join(words), language="hi", original_split=True)
aligned = [w for seg in res.segments for w in seg.words]
if len(aligned) != len(words):
    raise SystemExit(f"STOP: aligner produced {len(aligned)} words but the script has {len(words)}. Do not use the result; check the text/model.")
prev = 0.0
for i, w in enumerate(aligned):
    s, e = float(w.start), float(w.end)
    if s < prev - 0.02 or e < s: raise SystemExit(f"STOP: non-monotonic timing at word {i} ({words[i]})")
    d["words"][i].update(start_s=round(s, 3), end_s=round(e, 3), confidence=round(float(getattr(w, "probability", 1.0)), 3))
    prev = e
dur = d["meta"]["audio_duration_s"]
if prev > dur + 0.3: raise SystemExit(f"STOP: last word ends at {prev:.2f}s, beyond audio length {dur}s")
fr = lambda t: round(t * FPS)
W = d["words"]; sc = d["scenes"]
for k, s in enumerate(sc):
    a, b = s["first_word_index"], s["last_word_index"]
    s["start_s"] = 0.0 if k == 0 else W[a]["start_s"]
    s["end_s"] = round(dur, 3) if k == len(sc) - 1 else W[b]["end_s"]
    # cut in the middle of the pause before the next scene
    s["cut_s"] = round(dur, 3) if k == len(sc) - 1 else round((W[b]["end_s"] + W[sc[k + 1]["first_word_index"]]["start_s"]) / 2, 3)
for k, s in enumerate(sc):
    s["start_s"] = 0.0 if k == 0 else sc[k - 1]["cut_s"]
    s["end_s"] = s["cut_s"]
    s["start_frame"], s["end_frame"] = fr(s["start_s"]), fr(s["end_s"])
    bs = s["subtitle_beats"]
    for j, bt in enumerate(bs):
        bt["start_s"] = W[bt["anchor_word_index"]]["start_s"]
        bt["end_s"] = bs[j + 1]["start_s"] if j + 1 < len(bs) else round(W[s["last_word_index"]]["end_s"] + 0.15, 3)
        bt["start_frame"], bt["end_frame"] = fr(bt["start_s"]), fr(bt["end_s"])
# cross-check against the pauses measured on the real audio
sil = d["measured_silences"]["intervals_s"]
unmatched = [(W[i]["text"], W[i]["end_s"], W[i + 1]["start_s"]) for i in range(len(W) - 1)
             if W[i + 1]["start_s"] - W[i]["end_s"] >= 0.3 and not any(abs(a - W[i]["end_s"]) < 0.4 for a, _ in sil)]
low = [(w["i"], w["text"], w["confidence"]) for w in W if w["confidence"] is not None and w["confidence"] < 0.5]
d["meta"]["alignment_status"] = "ALIGNED (forced alignment, stable-ts large-v3); verify review lists before use"
d["meta"]["review"] = {"low_confidence_words": low, "gaps_not_matching_measured_pauses": unmatched}
json.dump(d, open(dst, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
with open(dst.replace(".json", "_scenes.csv"), "w", newline="", encoding="utf-8") as f:
    c = csv.writer(f); c.writerow(["scene", "start_s", "end_s", "start_frame", "end_frame", "text_hi"])
    for s in sc: c.writerow([s["scene"], s["start_s"], s["end_s"], s["start_frame"], s["end_frame"], s["text_hi"]])
with open(dst.replace(".json", "_subtitles.csv"), "w", newline="", encoding="utf-8") as f:
    c = csv.writer(f); c.writerow(["scene", "start_s", "end_s", "start_frame", "end_frame", "line1", "line2", "color"])
    for s in sc:
        for b in s["subtitle_beats"]: c.writerow([s["scene"], b["start_s"], b["end_s"], b["start_frame"], b["end_frame"], b["en_line1"], b["en_line2"], b["color"]])
print("done. low-confidence words:", len(low), "| gaps not matching measured pauses:", len(unmatched))
