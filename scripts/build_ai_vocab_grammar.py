#!/usr/bin/env python3
"""Build data/ai-vocab-grammar-by-category.json — AI and Barron's 1100 questions for ① Vocabulary and ② Grammar on official-categories.html.

Inputs:
  source/vocab/mock-500.json   copy of tools/sat-level/mock/mock.json in Barron-s-1100-words-webpage-new (Mock 1-25)
  source/vocab/barrons-1100-mcq.json  Barron's 1100 Units 1-46 x 20 (scripts/import_barrons_mcq.js)
  data/grammar/bank.json       items with set == "ai" (run build_grammar_bank.py first)

Quick Review items whose passage is word-for-word an official question are left out: the official one is already listed.
Run:  python scripts/build_ai_vocab_grammar.py
"""
import html, json, re, sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "ai-vocab-grammar-by-category.json"
VOCAB_STEM = "Which choice completes the text with the most logical and precise word or phrase?"
load = lambda p: json.loads((ROOT / p).read_text(encoding="utf-8"))
key = lambda s: re.sub(r"[^a-z]", "", re.sub(r"<[^>]+>", "", html.unescape(s)).lower())


def base(**kw):
    return {"test": 0, "mod": 0, "genre": None, "ai": 1, "goal": None, "dup": [], **kw}


out = []
for q in load("source/vocab/mock-500.json"):
    gloss = {g["w"].lower(): g for g in q["gloss"]}
    right = q["opts"]["ABCD".index(q["ans"])]
    g = gloss[right.lower()]
    n = q["n"]
    out.append(base(
        id=f"ai-voc-{n:03d}", n=n, u=(n - 1) // 20 + 1, cat="vocab", sub="wic_blank", from_=f"Mock {(n - 1) // 20 + 1} · Q{n}",
        stem=VOCAB_STEM, opts=q["opts"], answer=q["ans"],
        expl=f"{right}: {g['d']}" if g["d"] else "",
        zh="｜".join(f"({k}) {o} {gloss[o.lower()]['zh']}{' ✔' if k == q['ans'] else ''}" for k, o in zip("ABCD", q["opts"])),
        p=html.escape(q["passage"], quote=False), sw=[w for w in q["sat"] if w not in {o.lower() for o in q["opts"]}][:8]))  # option words would hint at the answer

# Slips in the source passages: stray extra blanks, or no blank at all. (unit, question): [(old, new), ...]
B = "_" * 10
FIX = {
    (23, 7): [(f"advocates all {B} in", "advocates all united in")],
    (24, 5): [(f"apparently {B} in the belief", "apparently steadfast in the belief")],
    (25, 8): [(f"members now {B} across", "members now scattered across")],
    (28, 4): [("proved fundamentally incompatible when", f"proved far from {B} with one another when")],
    (29, 11): [(f"two {B} groups", "two rival groups"), (f"swiftly {B} d by", "swiftly quelled by")],
}
FORMS = {"attenuate": "減弱；使變細", "ambiguity": "模稜兩可", "profundity": "深奧；深度", "triviality": "瑣碎；瑣事",
         "complacency": "自滿", "mitigate": "減輕；緩和", "candidly": "坦率地", "naively": "天真地", "copiously": "大量地",
         "diverge": "分歧；岔開", "burgeon": "迅速成長", "ascertained": "查明；確定（過去式）", "disseminated": "散布；傳播（過去式）"}
for q in load("source/vocab/barrons-1100-mcq.json"):
    p = q["passage"]
    for a, b in FIX.get((q["u"], q["n"]), []):
        assert p.count(a) == 1, (q["u"], q["n"], a)
        p = p.replace(a, b)
    i = "ABCD".index(q["ans"])
    zh = [g[0] if g else FORMS[o.lower()] for o, g in zip(q["opts"], q["gloss"])]
    out.append(base(
        id=f"b1100-{q['u']:02d}-{q['n']:02d}", n=(q["u"] - 1) * 20 + q["n"], u=q["u"], b=1, cat="vocab", sub="wic_blank",
        from_=f"Barron's 1100 Unit {q['u']} · Q{q['n']}", stem=VOCAB_STEM, opts=q["opts"], answer=q["ans"],
        expl=f"{q['opts'][i]}: {q['gloss'][i][1]}",
        zh="｜".join(f"({k}) {o} {z}{' ✔' if k == q['ans'] else ''}" for k, o, z in zip("ABCD", q["opts"], zh)),
        p=html.escape(p, quote=False)))

official = {key(q["p"]) for q in load("data/official-by-category.json")}
skipped, n = [], 0
for q in load("data/grammar/bank.json")["items"]:
    if q["set"] != "ai":
        continue
    if key(q["passage"]) in official:
        skipped.append(q["id"]); continue
    n += 1
    out.append(base(
        id="ai-gr-" + q["id"], n=n, cat="grammar", sub=q["concept"], from_=re.sub(r"^AI · ", "", q["origin"]),
        stem=q["stem"], opts=[q["options"][k] for k in "ABCD"], answer=q["answer"],
        expl=q["explanation"], zh="", lt=q["skill"], p=html.escape(q["passage"], quote=False)))

for q in out:
    q["from"] = q.pop("from_")
bad = [q["id"] for q in out if len(set(q["opts"])) != 4 or q["answer"] not in list("ABCD") or not re.search("_{3,}", q["p"]) or (q["cat"] == "vocab" and len(re.findall("_{3,}", q["p"])) != 1)]
if bad or len({q["id"] for q in out}) != len(out):
    sys.exit(f"problems: {bad}")
OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"wrote {len(out)} → {OUT.name}; skipped {skipped}", Counter((q["cat"], q["sub"]) for q in out))
