# AI hard-practice question sources

Plain-text sources for the 🤖 AI Hard Practice questions shown on `official-categories.html` (listed with the official questions in each type; source switch: All / Official / AI). Vocabulary and Grammar AI questions come from `scripts/build_ai_vocab_grammar.py`.

- One file per batch: `<order>_<cat>_<sub>__<part>.txt` — `cat` is `rc`, `study`, `graph` or `notes`; `sub` is the question-type id used in `assets/official-categories.js` (`CATS`). A new question type needs one new entry in `CATS` there.
- Block format, fields and figure JSON: see the docstring of `scripts/build_ai_practice.py`. Read `01_rc_main_idea__01.txt` as the model for quality, length, explanations and translations.
- Build + validate: `python scripts/build_ai_practice.py` → `data/ai-practice-by-category.json` (needs `pip install wordfreq`; downloads the SAT word list on first run). It fails if a passage has fewer SAT words than required (6; Student's Notes 4), a field is missing, or an id repeats. SAT words = words on Jennifer's SAT flash-card list (`sat-vocab.js`) with Zipf frequency < 4; they are highlighted in yellow on the page.
- Word handouts: `python scripts/export_ai_practice_docx.py --out <folder> [--only cat:sub ...]` (needs `python-docx`).
- After adding data, bump `AI_URL ...?v=` in `assets/official-categories.js` and the `?v=` of that script in `official-categories.html`.

Rules for content: 70 questions per type unless told otherwise; answers balanced across A–D; high difficulty with plausible distractors; explanation says why the answer is right and why the most tempting distractor is wrong (English `E:` + 繁體中文 `Z:`); full 繁體中文 translation of passage and options. Literary and speech excerpts only from public-domain works (published before 1929, or official US government speeches), labelled "adapted from" when shortened or edited. Science and social-science passages are hypothetical practice scenarios with fictional researcher names — never attribute invented findings to real people.
