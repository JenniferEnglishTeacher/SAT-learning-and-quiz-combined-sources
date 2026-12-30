#!/usr/bin/env python3
"""Build data/satq-by-category.json — the 118 "SAT 難度詞彙題" sets for ① Vocabulary on official-categories.html.

Inputs: source/vocab/satq-sets.json (scripts/import_satq.js), source/vocab/satq-answer-gloss.json (answers missing from the word lists)
Run:    python scripts/build_satq.py
"""
import html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
load = lambda p: json.loads((ROOT / "source" / "vocab" / p).read_text(encoding="utf-8"))
STEM = "Which choice completes the text with the most logical and precise word or phrase?"
ANS = load("satq-answer-gloss.json")


def passage(s):
    s = re.sub(r"_{2,}", "_" * 10, s.replace("；", "; ")).replace("  ", " ")
    s = re.sub(r"([A-Za-z,;])(_{10})", r"\1 \2", s)
    return html.escape(re.sub(r"(_{10})([A-Za-z])", r"\1 \2", s), quote=False)


out, bad = [], []
for i, q in enumerate(load("satq-sets.json"), 1):
    k = "ABCDE".index(q["ans"])
    right = q["opts"][k]
    g = q["gloss"][k]
    en, zh = (g["d"], g["c"]) if g else ANS.get(right.lower(), (None, None))
    p = passage(q["stem"])
    if not en or len(re.findall("_{3,}", p)) != 1 or k >= len(q["opts"]):
        bad.append((q["set"], q["n"], right))
    row = [f"({x}) {o} {zh if j == k else gl['c'] if gl else ''}".rstrip() + (" ✔" if j == k else "")
           for j, (x, o, gl) in enumerate(zip("ABCDE", q["opts"], q["gloss"]))]
    item = {"id": f"satq-{q['set']:03d}-{q['n']:02d}", "test": 0, "mod": 0, "n": i, "u": q["set"], "t": q["tier"], "k": "satq",
            "cat": "vocab", "sub": "wic_blank", "genre": None, "ai": 0, "from": f"Set {q['set']} · Q{q['n']} · {q['src']}",
            "stem": STEM, "opts": q["opts"], "answer": q["ans"], "expl": f"{right}: {en}", "zh": "｜".join(row), "goal": None, "dup": [], "p": p}
    gl = {x["w"]: [x["p"], x["d"], x["c"]] for x in q["gloss"] if x and not x["sat"]}
    if gl:
        item["gl"] = gl  # words the page's own lists may lack: hover meanings
    out.append(item)
if bad or len({q["id"] for q in out}) != len(out):
    sys.exit(f"problems: {bad}")
(ROOT / "data" / "satq-by-category.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print("wrote", len(out))
