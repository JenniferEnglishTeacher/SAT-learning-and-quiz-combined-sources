#!/usr/bin/env python3
"""Build data/ai-vocab-grammar-by-category.json — AI questions for ① Vocabulary and ② Grammar on official-categories.html.

Inputs:
  source/vocab/mock-500.json   copy of tools/sat-level/mock/mock.json in Barron-s-1100-words-webpage-new (Mock 1-25)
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
        id=f"ai-voc-{n:03d}", n=n, cat="vocab", sub="wic_blank", from_=f"Mock {(n - 1) // 20 + 1} · Q{n}",
        stem=VOCAB_STEM, opts=q["opts"], answer=q["ans"],
        expl=f"{right}: {g['d']}" if g["d"] else "",
        zh="｜".join(f"({k}) {o} {gloss[o.lower()]['zh']}{' ✔' if k == q['ans'] else ''}" for k, o in zip("ABCD", q["opts"])),
        p=html.escape(q["passage"], quote=False), sw=[w for w in q["sat"] if w not in {o.lower() for o in q["opts"]}][:8]))  # option words would hint at the answer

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
bad = [q["id"] for q in out if len(set(q["opts"])) != 4 or q["answer"] not in list("ABCD") or not re.search("_{3,}", q["p"])]
if bad or len({q["id"] for q in out}) != len(out):
    sys.exit(f"problems: {bad}")
OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"wrote {len(out)} → {OUT.name}; skipped {skipped}", Counter((q["cat"], q["sub"]) for q in out))
