"""Compare your original script file against bee_sting_sync.json, word by word.
Usage (Termux or anywhere): python3 verify_script.py script.txt bee_sting_sync.json
Delivery-tag lines such as [Hook, shocked] are ignored. Words are whitespace-separated tokens."""
import sys, re, json, unicodedata
txt = open(sys.argv[1], encoding="utf-8").read()
lines = [l for l in txt.split("\n") if l.strip() and not re.fullmatch(r"\[[^\]]*\]", l.strip())]
nfc = lambda s: unicodedata.normalize("NFC", s)
orig = nfc(" ".join(lines)).split()
jw = [nfc(w["text"]) for w in json.load(open(sys.argv[2], encoding="utf-8"))["words"]]
print(f"script words (whitespace tokens, tags removed): {len(orig)}")
print(f"JSON words: {len(jw)}")
rx = len(re.findall(r"\w+", " ".join(lines)))
print("regex \\w+ tokens in script (splits Hindi words at vowel signs, so it over-counts):", rx)
if orig == jw:
    print("RESULT: IDENTICAL. Same words, same order.")
else:
    n = next((i for i, (a, b) in enumerate(zip(orig, jw)) if a != b), min(len(orig), len(jw)))
    print(f"RESULT: DIFFERENT. First difference at word index {n}:")
    print("  script:", orig[max(0, n - 3):n + 4]); print("  json  :", jw[max(0, n - 3):n + 4])
    print("  missing from JSON:", [w for w in orig if w not in set(jw)][:20]); print("  extra in JSON:", [w for w in jw if w not in set(orig)][:20])
