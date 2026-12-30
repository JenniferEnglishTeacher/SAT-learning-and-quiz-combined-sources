"""Export the AI hard-practice questions (data/ai-practice-by-category.json) as Word handouts.

One .docx per question type: Part 1 = questions, Part 2 = answer key with English + 中文 explanations,
SAT words and Chinese translation.

    python scripts/export_ai_practice_docx.py --out docx/ai-practice            # every type
    python scripts/export_ai_practice_docx.py --out OUT --only rc:main_idea study:method
"""
import argparse, html, json, re
from collections import defaultdict
from pathlib import Path

from docx import Document
from docx.enum.text import WD_BREAK
from docx.oxml.ns import qn
from docx.shared import Pt, RGBColor, Cm

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "ai-practice-by-category.json"
CAT = {"rc": "Reading Comprehension", "study": "Studies & Arguments", "graph": "Graphs & Tables", "notes": "Student's Notes"}
SUB = {
    "main_idea": "Main idea", "purpose": "Main purpose", "function": "Function of an underlined sentence",
    "detail": "Explicit detail", "inference": "Inference", "cross_text": "Cross-text connections",
    "method": "Scientific methodology - logic and loopholes",
    "support": "Finding that supports a claim", "weaken": "Finding that weakens a claim",
    "quote_lit": "Quotation from a literary work", "quote_source": "Quotation or survey response from a source",
    "paper_view": "Two papers - how one views the other", "study_infer": "What can be inferred from the study",
    "g_complete": "Use data to complete a statement", "g_support": "Data that support or weaken a claim",
    "g_trend": "Trends and implications in the data", "g_limit": "What the data can and cannot show",
    "n_compare": "Compare or contrast", "n_introduce": "Introduce or describe to an audience",
    "n_study": "Present a study", "n_explain": "Explain, give an example or generalize",
    "n_emphasize": "Emphasize significance or a key point", "n_specify": "Identify a specific fact",
}


def set_font(run, size=11, bold=False, italic=False, color=None, underline=False):
    run.font.name = "Georgia"
    run._element.rPr.rFonts.set(qn("w:eastAsia"), "Microsoft JhengHei")
    run.font.size = Pt(size); run.bold = bold; run.italic = italic; run.underline = underline
    if color:
        run.font.color.rgb = RGBColor(*color)


def add_rich(par, text, size=11, color=None):
    """Passage text with <u>, <b>, <i> tags → runs."""
    text = html.unescape(text)
    state = {"u": False, "b": False, "i": False}
    for part in re.split(r"(</?[ubi]>)", text):
        m = re.fullmatch(r"<(/?)([ubi])>", part)
        if m:
            state[m.group(2)] = not m.group(1)
        elif part:
            set_font(par.add_run(part), size, bold=state["b"], italic=state["i"], underline=state["u"], color=color)


def add_figure(doc, f):
    p = doc.add_paragraph(); set_font(p.add_run(f.get("title", "")), 10.5, bold=True)
    if f["type"] == "table":
        cols, rows = f["cols"], f["rows"]
    else:  # bar / line chart → data table
        cols = [f.get("xlab", "")] + [s["name"] for s in f["series"]]
        rows = [[x] + [s["values"][i] for s in f["series"]] for i, x in enumerate(f["x"])]
    t = doc.add_table(rows=1, cols=len(cols)); t.style = "Table Grid"
    for i, c in enumerate(cols):
        set_font(t.rows[0].cells[i].paragraphs[0].add_run(str(c)), 10, bold=True)
    for r in rows:
        cells = t.add_row().cells
        for i, c in enumerate(r):
            set_font(cells[i].paragraphs[0].add_run(re.sub(r"<[^>]+>", "", str(c))), 10)
    note = f.get("note") or (f.get("ylab") and f["type"] != "table" and f"Values: {f['ylab']} ({f['type']} chart on the website)")
    if note:
        set_font(doc.add_paragraph().add_run(str(note)), 9, italic=True, color=(0x5B, 0x67, 0x70))


def build(qs, title, path):
    doc = Document()
    for s in doc.sections:
        s.left_margin = s.right_margin = Cm(2); s.top_margin = s.bottom_margin = Cm(1.8)
    h = doc.add_paragraph(); set_font(h.add_run(title), 18, bold=True, color=(0x15, 0x3A, 0x4A))
    set_font(doc.add_paragraph().add_run(f"Digital SAT · AI-generated high-difficulty practice · {len(qs)} questions · each passage contains at least 6 SAT words"), 9.5, italic=True, color=(0x5B, 0x67, 0x70))
    set_font(doc.add_paragraph().add_run("Part 1 · Questions"), 14, bold=True)
    for q in qs:
        p = doc.add_paragraph(); p.paragraph_format.space_before = Pt(10); p.paragraph_format.keep_with_next = True
        set_font(p.add_run(f"{q['n']}."), 11.5, bold=True)
        if q.get("fig"):
            add_figure(doc, q["fig"])
        for block in q["p"].split("\n\n"):
            bp = doc.add_paragraph(); bp.paragraph_format.space_after = Pt(4)
            add_rich(bp, block.replace("_______", "________"))
        sp = doc.add_paragraph(); set_font(sp.add_run(q["stem"]), 11, bold=True)
        for k, o in zip("ABCD", q["opts"]):
            op = doc.add_paragraph(); op.paragraph_format.left_indent = Cm(0.6); op.paragraph_format.space_after = Pt(1)
            set_font(op.add_run(f"{k}) "), 11, bold=True); set_font(op.add_run(o), 11)
        if q.get("sw"):
            wp = doc.add_paragraph(); set_font(wp.add_run("SAT words: " + ", ".join(q["sw"])), 9, italic=True, color=(0x8A, 0x6D, 0x1F))
    doc.paragraphs[-1].add_run().add_break(WD_BREAK.PAGE)
    set_font(doc.add_paragraph().add_run("Part 2 · Answer key, explanations and Chinese translation"), 14, bold=True)
    kp = doc.add_paragraph()
    set_font(kp.add_run("   ".join(f"{q['n']}.{q['answer']}" for q in qs)), 10, bold=True)
    for q in qs:
        p = doc.add_paragraph(); p.paragraph_format.space_before = Pt(8)
        set_font(p.add_run(f"{q['n']}. Answer: {q['answer']}"), 11, bold=True, color=(0x16, 0x5B, 0x3E))
        if q.get("lt"):
            set_font(p.add_run(f"   [{q['lt']}]"), 9.5, italic=True)
        set_font(doc.add_paragraph().add_run(q["expl"]), 10.5)
        set_font(doc.add_paragraph().add_run(q["zh"]), 10.5, color=(0x29, 0x4B, 0x57))
        tr = q.get("tr")
        if tr:
            tp = doc.add_paragraph(); set_font(tp.add_run("中譯：" + tr["p"]), 9.5, color=(0x5B, 0x67, 0x70))
            op = doc.add_paragraph(); set_font(op.add_run(tr["s"] + "  " + "  ".join(f"{k}) {t}" for k, t in zip("ABCD", tr["o"]))), 9.5, color=(0x5B, 0x67, 0x70))
    doc.save(path)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(ROOT / "docx" / "ai-practice"))
    ap.add_argument("--only", nargs="*", help="cat:sub filters, e.g. rc:main_idea")
    a = ap.parse_args()
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    groups = defaultdict(list)
    for q in json.loads(DATA.read_text(encoding="utf-8")):
        groups[(q["cat"], q["sub"])].append(q)
    for (cat, sub), qs in groups.items():
        if a.only and f"{cat}:{sub}" not in a.only:
            continue
        name = SUB.get(sub, sub.replace("_", " ").title())
        fn = f"Digital SAT AI Qs - {CAT[cat]} - {name} ({len(qs)}Q).docx".replace("&", "and")
        build(sorted(qs, key=lambda q: q["n"]), f"{CAT[cat]} · {name}", out / fn)
        print("wrote", out / fn)


if __name__ == "__main__":
    main()
