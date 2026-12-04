"""Build data/ai-practice-by-category.json from the plain-text sources in scripts/ai-practice-src/.

Source format (one block per question):

    @@ <id> <genre: lit|sci|soc|hum> <answer: A-D>
    P: passage (may span lines; blank lines kept; <u>, <i>, <b> allowed)
    S: question stem (optional for main_idea / purpose / function / inference)
    A: / B: / C: / D: options
    E: English explanation
    Z: 中文解析
    T: 中文翻譯（文章）
    TS: 中文題幹 (only when S is custom)
    TA: / TB: / TC: / TD: 選項翻譯
    L: logic tag shown after answering (optional)
    G: rhetorical goal (Student's Notes only)
    F: figure as ONE line of JSON (Graphs & Tables only) — same shapes official-categories.js draws:
       {"type":"table","title":"..","cols":[..],"rows":[[..],..],"note":".."}
       {"type":"bar"|"line","title":"..","x":[..],"series":[{"name":"..","values":[..]}],"ymin":0,"ymax":100,"step":20,"ylab":"..","xlab":".."}

The file name decides category + question type:  <order>_<cat>_<sub>.txt
Every passage must contain at least 6 SAT words (TK_VOCAB words with Zipf frequency < 4.0).
Run:  python scripts/build_ai_practice.py [path/to/sat-vocab.js]
"""
import html, json, re, sys
from collections import Counter
from pathlib import Path

try:
    from wordfreq import zipf_frequency
except ImportError:  # pragma: no cover
    sys.exit("pip install wordfreq")

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "scripts" / "ai-practice-src"
OUT = ROOT / "data" / "ai-practice-by-category.json"
VOCAB_JS = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "ext" / "sat-vocab.js"

DEFAULT_STEM = {
    "main_idea": ("Which choice best states the main idea of the text?", "哪個選項最能說明本文的主旨？"),
    "purpose": ("Which choice best states the main purpose of the text?", "哪個選項最能說明本文的主要目的？"),
    "function": ("Which choice best describes the function of the underlined sentence in the text as a whole?", "哪個選項最能描述畫線句在全文中的功能？"),
    "inference": ("Which choice most logically completes the text?", "哪個選項最合邏輯地完成本文？"),
}
STEM_ZH = {  # translations for frequent custom stems
    "Which choice best states the main idea of the poem?": "哪個選項最能說明這首詩的主旨？",
    "Which choice best states the main idea of the passage?": "哪個選項最能說明本段文字的主旨？",
    "Which choice best describes the function of the underlined portion in the text as a whole?": "哪個選項最能描述畫線部分在全文中的功能？",
    "Which choice best describes the function of the underlined line in the text as a whole?": "哪個選項最能描述畫線詩行在全文中的功能？",
    "Which choice best describes the function of the underlined lines in the text as a whole?": "哪個選項最能描述畫線詩行在全文中的功能？",
    "Which choice best describes the function of the underlined question in the text as a whole?": "哪個選項最能描述畫線問句在全文中的功能？",
    "Which choice best states the main purpose of the poem?": "哪個選項最能說明這首詩的主要目的？",
}
SKIP = set("""according common simple people water large small great place point state number order power change light level story study world house group party company system public present general special current process result effect nature natural figure period object subject matter course force account direct certain clear close early fine free full hard high human late likely local long major minor modern open plain poor rich right short single strong whole rather quite really return support include involve provide require consider continue create describe explain example research social important different possible popular complete final recent original actual serious useful notice share spread follow focus handle imagine improve manage mention prepare protect raise range record report search seek solve species structure surface theory thought value variety version volume student school question answer choice sentence text word phrase passage information idea main most best function logical precise conventions standard english underlined following notes topic audience goal relevant data table graph statement finding researchers experiment results technology""".split())
EXCLUDE = {"adapt"}  # appears in "adapted from" intros; not counted
CATS = {"rc", "study", "graph", "notes"}
MIN_SAT = {"rc": 6, "study": 6, "graph": 6, "notes": 4}  # SAT words required per passage
GENRES = {"lit", "sci", "soc", "hum"}
ALLOWED_TAGS = ("u", "i", "b", "br")


def load_vocab():
    if not VOCAB_JS.exists():  # fetch the shared SAT word list from the sibling repo
        import urllib.request
        VOCAB_JS.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve("https://raw.githubusercontent.com/JenniferEnglishTeacher/digital-sat-mock-quizzes/main/assets/sat-vocab.js", VOCAB_JS)
    s = VOCAB_JS.read_text(encoding="utf-8")
    return json.loads(s[s.index("{"): s.rindex("}") + 1])


def lemma(word, V):
    w = word.lower()
    if w in SKIP:
        return None
    if w in V:
        return w
    if len(w) < 5:
        return None
    c = []
    add = lambda x: c.append(x) if len(x) >= 4 else None

    def stem(b):
        add(b); add(b + "e")
        if re.search(r"([b-df-hj-np-tv-z])\1$", b):
            add(b[:-1])
    if w.endswith("ies"): add(w[:-3] + "y")
    if w.endswith("es"): add(w[:-2])
    if w.endswith("s") and not w.endswith("ss"): add(w[:-1])
    if w.endswith("ied"): add(w[:-3] + "y")
    if w.endswith("ed"): stem(w[:-2])
    if w.endswith("ing"): stem(w[:-3])
    if w.endswith("ily"): add(w[:-3] + "y")
    if w.endswith("ly"): add(w[:-2])
    for x in c:
        if x in V and x not in SKIP:
            return x
    return None


def sat_words(text, V):
    """Distinct SAT-level vocab words in text, rarest first (same matching as oc-lookup.js)."""
    plain = re.sub(r"<[^>]+>", " ", text)
    found = {}
    for tok in re.findall(r"[A-Za-z]+(?:-[A-Za-z]+)*", plain):
        parts = [tok] if lemma(tok, V) else tok.split("-")
        for p in parts:
            l = lemma(p, V)
            if l and " " not in l and l not in EXCLUDE and zipf_frequency(l, "en") < 4.0:
                found.setdefault(l, zipf_frequency(l, "en"))
    return sorted(found, key=lambda w: found[w])


def clean_html(s):
    s = html.escape(s, quote=False)
    for t in ALLOWED_TAGS:
        s = s.replace(f"&lt;{t}&gt;", f"<{t}>").replace(f"&lt;/{t}&gt;", f"</{t}>").replace(f"&lt;{t}/&gt;", f"<{t}/>")
    return s


def plain(s):
    return re.sub(r"<[^>]+>", "", s)


FIELD = re.compile(r"^(P|S|A|B|C|D|E|Z|T|TS|TA|TB|TC|TD|L|F|G):\s?(.*)$")


def parse(path):
    items, cur, key = [], None, None
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.rstrip()
        if line.startswith("@@"):
            parts = line[2:].split()
            cur = {"id": parts[0], "genre": parts[1], "answer": parts[2], "_line": len(items)}
            items.append(cur); key = None
            continue
        if cur is None or line.startswith("#"):
            continue
        m = FIELD.match(line)
        if m:
            key = m.group(1); cur[key] = m.group(2)
        elif key:
            cur[key] += "\n" + line
    for it in items:
        for k in list(it):
            if isinstance(it[k], str):
                it[k] = it[k].strip("\n").strip()
    return items


def main():
    V = load_vocab()
    out, problems = [], []
    seen, count = set(), Counter()
    for path in sorted(SRC.glob("*.txt")):
        m = re.match(r"\d+_(rc|study|graph|notes)_([a-z_]+?)(?:__\d+)?\.txt$", path.name)
        if not m:
            continue
        cat, sub = m.groups()
        for it in parse(path):
            count[sub] += 1; n = count[sub]
            qid = "ai-" + it["id"]
            where = f"{path.name}:{it['id']}"
            if qid in seen:
                problems.append(f"{where} duplicate id")
            seen.add(qid)
            miss = [k for k in ("P", "A", "B", "C", "D", "E", "Z", "T", "TA", "TB", "TC", "TD") if not it.get(k)]
            if miss:
                problems.append(f"{where} missing {miss}")
                continue
            if it["genre"] not in GENRES or it["answer"] not in "ABCD":
                problems.append(f"{where} bad genre/answer")
            stem = it.get("S") or DEFAULT_STEM.get(sub, (None,))[0]
            stem_zh = it.get("TS") or (DEFAULT_STEM[sub][1] if not it.get("S") and sub in DEFAULT_STEM else STEM_ZH.get(stem))
            if not stem_zh and sub in DEFAULT_STEM and stem == DEFAULT_STEM[sub][0]:
                stem_zh = DEFAULT_STEM[sub][1]
            if not stem or not stem_zh:
                problems.append(f"{where} missing stem or stem translation")
            sw = sat_words(it["P"], V)
            if len(sw) < MIN_SAT[cat]:
                problems.append(f"{where} only {len(sw)} SAT words: {sw}")
            if sub == "function" and "<u>" not in it["P"]:
                problems.append(f"{where} no underline")
            if sub == "inference" and "______" not in it["P"]:
                problems.append(f"{where} no blank")
            if sub == "cross_text" and "Text 2" not in it["P"]:
                problems.append(f"{where} no Text 2")
            q = {
                "id": qid, "test": 0, "mod": 0, "n": n, "cat": cat, "sub": sub, "genre": it["genre"], "ai": 1,
                "stem": stem, "opts": [it[k] for k in "ABCD"], "answer": it["answer"],
                "expl": it["E"], "zh": it["Z"], "goal": None, "dup": [],
                "p": clean_html(it["P"]),
                "tr": {"p": plain(it["T"]), "s": stem_zh, "o": [it["T" + k] for k in "ABCD"], "e": it["Z"]},
                "sw": sw[:8],
            }
            if it.get("L"):
                q["lt"] = it["L"]
            if it.get("G"):
                q["goal"] = it["G"]
            if it.get("F"):
                try:
                    q["fig"] = json.loads(it["F"])
                except ValueError as e:
                    problems.append(f"{where} bad figure JSON: {e}")
            if cat == "graph" and not q.get("fig"):
                problems.append(f"{where} graph question without F: figure")
            out.append(q)
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    by = Counter((q["cat"], q["sub"]) for q in out)
    print(f"wrote {len(out)} questions → {OUT.relative_to(ROOT)}")
    for (c, s), k in sorted(by.items()):
        ans = Counter(q["answer"] for q in out if q["cat"] == c and q["sub"] == s)
        gen = Counter(q["genre"] for q in out if q["cat"] == c and q["sub"] == s)
        print(f"  {c}:{s:<11} {k:>3}  answers {dict(sorted(ans.items()))}  genres {dict(gen)}")
    if problems:
        print(f"\n{len(problems)} problem(s):")
        print("\n".join("  " + p for p in problems))
        sys.exit(1)


if __name__ == "__main__":
    main()
