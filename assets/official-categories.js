/* Official Digital SAT questions (Practice Tests 1–10) + AI practice questions, grouped by category — official-categories.html */
(() => {
  const DATA_URL = 'data/official-by-category.json?v=20261204b';
  const AI_URL = 'data/ai-practice-by-category.json?v=20261231n';
  const AI_VG_URL = 'data/ai-vocab-grammar-by-category.json?v=20261231b';
  const SATQ_URL = 'data/satq-by-category.json?v=20261231s';
  const SRCS = { all: ['全部 All', '官方題＋AI 模擬題'], off: ['📘 官方題 Official', '官方試題'], ai: ['🤖 AI 模擬題', 'AI 模擬試題'], b1100: ['📗 Barron’s 1100', 'Barron’s 1100 Words 第 1–46 回選擇題'], satq: ['📙 教甄詞彙題', 'SAT 難度詞彙題 Set 1–118（歷屆教甄）'] };
  const GROUP = { off: '📘 官方題', ai: '🤖 AI 模擬題', b1100: '📗 Barron’s 1100 Words 選擇題', satq: '📙 SAT 難度詞彙題（歷屆教甄）' };
  const TIERS = ['Level 1 基礎', 'Level 2 進階', 'Level 3 挑戰'];
  const kind = q => q.k ? q.k : q.b ? 'b1100' : q.ai ? 'ai' : 'off';
  const KEY = 'sat-official-categories-v1';
  const QUIZ_BASE = 'https://jenniferenglishteacher.github.io/digital-sat-mock-quizzes/';

  const CATS = [
    { id: 'vocab', n: '①', en: 'Vocabulary', zh: '字彙 Words in Context', subs: [
      ['wic_blank', 'Most logical & precise word', '填空：選最精準的字'],
      ['wic_meaning', '“Most nearly mean”', '文中詞義：字在本文的意思'] ] },
    { id: 'grammar', n: '②', en: 'Grammar', zh: '文法與轉折語', subs: [
      ['boundaries', 'Sentence Boundaries & Conjunctions', '句子界線與連接詞'],
      ['transition-punct', 'Punctuating Transition Words', '轉折副詞的標點'],
      ['colons-commas', 'Colons, Commas & Dashes', '冒號、逗號與破折號'],
      ['possessive', 'Possessives & Plurals', '所有格與複數'],
      ['verb-form', 'Verb Forms', '動詞形式'],
      ['verb-tense', 'Verb Tense', '動詞時態'],
      ['sv', 'Subject–Verb Agreement', '主詞動詞一致'],
      ['pronoun', 'Pronoun & Determiner Agreement', '代名詞與限定詞一致'],
      ['modifier', 'Modifiers & Comparisons', '修飾語與比較'],
      ['transitions', 'Transitions (logic)', '轉折語（邏輯關係）'] ] },
    { id: 'rc', n: '③', en: 'Reading Comprehension', zh: '閱讀理解', genre: true, subs: [
      ['main_idea', 'Main idea', '主旨'],
      ['purpose', 'Main purpose', '寫作目的'],
      ['structure', 'Overall structure', '整體結構'],
      ['function', 'Function of an underlined sentence / portion', '劃線句（部分）的功能'],
      ['detail', 'Explicit detail (“According to the text…”)', '細節：文中明確資訊'],
      ['inference', 'Inference (“most logically completes”)', '推論：完成最合邏輯的結論'],
      ['cross_text', 'Cross-text connections (Text 1 & Text 2)', '雙文本比較'] ] },
    { id: 'study', n: '④', en: 'Studies & Arguments', zh: '研究與論證分析', genre: true, subs: [
      ['support', 'Finding that SUPPORTS a hypothesis / claim', '哪個發現「支持」假說或主張'],
      ['weaken', 'Finding that WEAKENS / UNDERMINES a claim', '哪個發現「削弱」主張'],
      ['quote_lit', 'Quotation from a literary work illustrates a claim', '文學引文佐證主張'],
      ['quote_source', 'Quotation / survey response from a scholar or study', '學者、研究或調查引文佐證'],
      ['method', 'Scientific methodology: logic & loopholes', '研究方法：邏輯與漏洞（支持／削弱）'],
      ['paper_view', 'Two papers: how one views the other', '兩篇論文：一方如何看待另一方'],
      ['study_infer', 'What can be inferred from the study', '從研究可推論出什麼'] ] },
    { id: 'graph', n: '⑤', en: 'Graphs & Tables', zh: '圖表理解與分析', subs: [
      ['g_complete', 'Use data to complete a statement / example', '用圖表數據完成敘述'],
      ['g_support', 'Data that support or weaken a claim', '圖表數據支持或削弱主張'],
      ['g_trend', 'Trends & implications in the data', '圖表趨勢與意涵'],
      ['g_limit', 'What the data can and cannot show', '數據的限制與所需證據'] ] },
    { id: 'notes', n: '⑥', en: 'Student’s Notes', zh: '學生筆記（修辭綜合）', subs: [
      ['n_compare', 'Compare / contrast (similarity, difference)', '比較或對比'],
      ['n_introduce', 'Introduce / describe to an audience', '向（不）熟悉的讀者介紹'],
      ['n_study', 'Present a study (aim, method, findings)', '呈現研究：目的、方法、結果'],
      ['n_explain', 'Explain, give an example or generalize', '解釋、舉例或歸納'],
      ['n_emphasize', 'Emphasize significance / a key point', '強調重點或意義'],
      ['n_specify', 'Identify a specific fact (who / when / where / which)', '指出一項具體資訊'] ] },
  ];
  const GENRES = { lit: ['Literature', '文學（小說、詩、劇本、回憶錄）'], sci: ['Natural science', '自然科學'], soc: ['Social science & history', '社會科學與歷史'], hum: ['Humanities & arts', '人文與藝術'] };
  const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));
  const SUBNAME = {}; CATS.forEach(c => c.subs.forEach(([id, en, zh]) => { SUBNAME[c.id + ':' + id] = { en, zh }; }));

  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const blanks = h => h.replace(/_{3,}/g, '<span class="gb-blank">______</span>');
  const AI_SHORT = { main_idea: 'Main idea', purpose: 'Main purpose', function: 'Function', detail: 'Detail', inference: 'Inference', cross_text: 'Cross-text', method: 'Methodology', support: 'Support a claim', weaken: 'Weaken a claim', quote_lit: 'Literary quotation', quote_source: 'Quotation / survey', paper_view: 'Two papers', study_infer: 'Study inference', g_complete: 'Complete with data', g_support: 'Data & claims', g_trend: 'Trends', g_limit: 'Data limits', n_compare: 'Compare / contrast', n_introduce: 'Introduce', n_study: 'Present a study', n_explain: 'Explain', n_emphasize: 'Emphasize', n_specify: 'Specific fact' };
  const src = q => q.b || q.k ? q.from : q.from ? `AI · ${q.from}` : q.ai ? `AI Practice · ${AI_SHORT[q.sub] || q.sub} #${q.n}` : `Test ${q.test} · M${q.mod} · Q${q.n}`;
  const srcOK = (q, s) => s === 'all' || kind(q) === s;
  const href = o => '#' + new URLSearchParams(Object.fromEntries(Object.entries(o).filter(([k, v]) => v && !(k === 'src' && v === 'all'))));
  const quizUrl = q => QUIZ_BASE + (q.test === 10 ? `Practice_Test_10_Module_${q.mod}_mock_quiz.html` : `practice_test_${q.test}_module_${q.mod}_mock_quiz.html`);

  const AI_NOTE = {
    vocab: '🤖 AI 模擬題：原創 Mock 1–25，每題約 50 字短文，至少含 8 個 SAT 詞彙，難度 CEFR B2–C1。',
    grammar: '🤖 AI 模擬題：依官方文法考點編寫；來源標示「改寫自官方」者，是由官方題縮短改寫。',
  };

  let ALL = [], BYID = {}, order = null;
  let state = { answers: {}, wrong: {} };
  try { state = Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

  function readHash() {
    const p = new URLSearchParams(location.hash.slice(1));
    const cat = CAT[p.get('cat')] ? p.get('cat') : 'vocab';
    const s = SRCS[p.get('src')] ? p.get('src') : 'all';
    return { cat, sub: p.get('sub') || '', g: p.get('g') || '', src: s, u: p.get('u') || '' };
  }
  function setHash(v) {
    order = null; location.hash = href({ cat: v.cat, sub: v.sub, g: v.g, src: v.src, u: v.u }).slice(1);
  }

  function filtered(view, ignoreSub) {
    const term = $('#oc-search').value.trim().toLowerCase();
    const test = $('#oc-test').value; const f = $('#oc-filter').value; const nodup = $('#oc-nodup').checked;
    return ALL.filter(q => q.cat === view.cat && srcOK(q, view.src)
      && (ignoreSub || !view.sub || q.sub === view.sub)
      && (!view.g || q.genre === view.g)
      && (!view.u || String(q.u) === view.u)
      && (!test || String(q.test) === test)
      && (!nodup || !q.dup.length || q.dup.every(d => BYID[d] && (BYID[d].test * 10 + BYID[d].mod) * 100 + BYID[d].n > (q.test * 10 + q.mod) * 100 + q.n))
      && (f !== 'todo' || !state.answers[q.id])
      && (f !== 'wrong' || state.wrong[q.id])
      && (!term || ((q.from || '') + ' ' + q.p + ' ' + q.stem + ' ' + q.opts.join(' ')).toLowerCase().includes(term)));
  }

  function renderTabs(view) {
    $('#oc-tabs').innerHTML = CATS.map(c => {
      const s = ALL.some(q => q.cat === c.id && srcOK(q, view.src)) ? view.src : 'all';  // no questions from this source here
      const n = ALL.filter(q => q.cat === c.id && srcOK(q, s)).length;
      return `<a role="tab" href="${href({ cat: c.id, src: s })}" class="${view.cat === c.id ? 'active' : ''}"><strong>${c.n} ${esc(c.en)}</strong><span>${esc(c.zh)} · ${n}</span></a>`;
    }).join('');
  }

  function split(list) {
    const c = { off: 0, ai: 0, b1100: 0, satq: 0 }; list.forEach(q => c[kind(q)]++);
    return `<small class="oc-split">${[c.off && `📘 官方 ${c.off}`, c.ai && `🤖 AI ${c.ai}`, c.b1100 && `📗 Barron’s ${c.b1100}`, c.satq && `📙 教甄 ${c.satq}`].filter(Boolean).join(' · ')}</small>`;
  }

  function renderSide(view) {
    const c = CAT[view.cat]; const base = filtered(view, true);
    const items = [['', 'All question types', '全部題型']].concat(c.subs);
    const nav = items.map(([id, en, zh]) => {
      const list = id ? base.filter(q => q.sub === id) : base;
      if (id && !ALL.some(q => q.cat === c.id && q.sub === id && srcOK(q, view.src))) return '';
      const done = list.filter(q => state.answers[q.id]).length; const pct = list.length ? Math.round(done / list.length * 100) : 0;
      return `<a class="gb-cnav ${view.sub === id ? 'active' : ''}" href="${href({ cat: view.cat, sub: id, g: view.g, src: view.src })}"><span class="gb-cnav-t"><b>${esc(en)}</b><small>${esc(zh)}</small>${split(list)}</span><span class="gb-cnav-n">${done}/${list.length}</span><span class="gb-bar"><i style="width:${pct}%"></i></span></a>`;
    }).join('');
    let extra = '';
    if (view.cat === 'grammar') extra = `<div class="oc-side-links"><p class="eyebrow">更多文法練習</p><a class="gb-btn gb-btn-sm" href="grammar-bank.html?set=official">① Official Grammar Bank（規則說明）</a><a class="gb-btn gb-btn-sm" href="grammar-bank.html?set=ai">② AI-generated Grammar Qs</a></div>`;
    $('#oc-subs').innerHTML = nav + extra;
    $('#oc-sub-select').innerHTML = items.filter(([id]) => !id || ALL.some(q => q.cat === c.id && q.sub === id && srcOK(q, view.src))).map(([id, en, zh]) => `<option value="${id}" ${view.sub === id ? 'selected' : ''}>${esc(zh)} · ${esc(en)}</option>`).join('');
  }

  /* ---------- 圖表：依官方試題重新繪製 ---------- */
  const PAL = ['#8f9aa3', '#2f3e46', '#c9d2d8', '#5f6f78', '#1b262c'];
  const fmt = (v, dec) => dec ? Number(v).toFixed(dec) : Number(v).toLocaleString('en-US');
  function figure(f) {
    const title = `<figcaption class="oc-fig-title">${esc(f.title)}</figcaption>`;
    if (f.type === 'table') {
      return title + `<div class="oc-table-wrap"><table class="oc-table"><thead><tr>${f.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${
        f.rows.map(r => `<tr>${r.map((c, i) => `<td${i ? '' : ' class="oc-rowhead"'}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${f.note ? `<p class="oc-fig-note">${esc(f.note)}</p>` : ''}`;
    }
    const W = 640, H = 340, L = 70, R = 16, T = 14, rot = f.x.some(x => x.length > 7), B = rot ? 96 : 46;
    const pw = W - L - R, ph = H - T - B, n = f.x.length, ns = f.series.length;
    const y = v => T + ph - (v - f.ymin) / (f.ymax - f.ymin) * ph;
    let g = '';
    for (let v = f.ymin; v <= f.ymax + 1e-9; v += f.step) {
      g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="oc-grid"/><text x="${L - 6}" y="${y(v) + 4}" class="oc-tick" text-anchor="end">${fmt(v, f.dec)}</text>`;
    }
    const gw = pw / n;
    const xl = (i, cx) => rot ? `<text transform="translate(${cx},${T + ph + 14}) rotate(-35)" class="oc-tick" text-anchor="end">${esc(f.x[i])}</text>` : `<text x="${cx}" y="${T + ph + 18}" class="oc-tick" text-anchor="middle">${esc(f.x[i])}</text>`;
    let marks = '';
    if (f.type === 'bar') {
      const bw = Math.min(46, gw * 0.75 / ns);
      f.x.forEach((_, i) => {
        const cx = L + gw * i + gw / 2, x0 = cx - bw * ns / 2;
        f.series.forEach((s, k) => { const v = s.values[i]; marks += `<rect x="${x0 + k * bw}" y="${y(v)}" width="${bw - 1}" height="${Math.max(0, y(f.ymin) - y(v))}" fill="${PAL[k]}" stroke="#1b262c" stroke-width=".6"><title>${esc(s.name)} · ${esc(f.x[i])}: ${fmt(v, f.dec)}</title></rect>`; });
        marks += xl(i, cx);
      });
    } else {
      const cx = i => L + gw * i + gw / 2;
      f.x.forEach((_, i) => { marks += `<line x1="${cx(i)}" x2="${cx(i)}" y1="${T}" y2="${T + ph}" class="oc-grid"/>` + xl(i, cx(i)); });
      const shapes = ['tri', 'sq', 'circ', 'dia'];
      f.series.forEach((s, k) => {
        const col = PAL[k === 0 ? 1 : k === 1 ? 3 : k === 2 ? 4 : 0];
        marks += `<polyline fill="none" stroke="${col}" stroke-width="2" ${s.dash ? 'stroke-dasharray="7 4"' : s.dot ? 'stroke-dasharray="2 4" stroke-linecap="round"' : ''} points="${s.values.map((v, i) => cx(i) + ',' + y(v)).join(' ')}"/>`;
        s.values.forEach((v, i) => { const X = cx(i), Y = y(v), sh = shapes[k % 4];
          const m = sh === 'tri' ? `<path d="M${X},${Y - 6}L${X + 5.5},${Y + 4}L${X - 5.5},${Y + 4}Z" fill="${col}"/>` : sh === 'sq' ? `<rect x="${X - 4.5}" y="${Y - 4.5}" width="9" height="9" fill="#fff" stroke="${col}" stroke-width="2"/>` : sh === 'circ' ? `<circle cx="${X}" cy="${Y}" r="5" fill="#fff" stroke="${col}" stroke-width="2"/>` : `<path d="M${X},${Y - 6}L${X + 6},${Y}L${X},${Y + 6}L${X - 6},${Y}Z" fill="${col}"/>`;
          marks += m.replace('/>', `><title>${esc(s.name)} · ${esc(f.x[i])}: ${fmt(v, f.dec)}</title></${m.slice(1, m.indexOf(' '))}>`); });
      });
    }
    const axes = `<line x1="${L}" x2="${L}" y1="${T}" y2="${T + ph}" class="oc-axis"/><line x1="${L}" x2="${W - R}" y1="${T + ph}" y2="${T + ph}" class="oc-axis"/>`;
    const yl = f.ylab || ''; let lines = [yl];
    if (yl.length > 36) { const cut = yl.lastIndexOf(' ', Math.ceil(yl.length / 2) + 6); lines = [yl.slice(0, cut), yl.slice(cut + 1)]; }
    const ylab = `<text transform="translate(${lines.length > 1 ? 12 : 18},${T + ph / 2}) rotate(-90)" class="oc-alab" text-anchor="middle">${lines.map((t, i) => `<tspan x="0" dy="${i ? 14 : 0}">${esc(t)}</tspan>`).join('')}</text>`;
    const svg = `<svg viewBox="0 0 ${W} ${H}" class="oc-chart" role="img" aria-label="${esc(f.title)}">${g}${axes}${marks}${ylab}</svg>`;
    const legend = `<div class="oc-legend">${f.series.map((s, k) => {
      const col = f.type === 'bar' ? PAL[k] : PAL[k === 0 ? 1 : k === 1 ? 3 : k === 2 ? 4 : 0];
      return `<span><i class="${f.type === 'bar' ? 'sw' : 'ln' + (s.dash ? ' dash' : s.dot ? ' dot' : '')}" style="--c:${col}"></i>${esc(s.name)}</span>`; }).join('')}</div>`;
    return title + svg + (f.xlab ? `<p class="oc-xlab">${esc(f.xlab)}</p>` : '') + legend;
  }

  function card(q) {
    const art = document.createElement('article'); art.className = 'grammar-question gb-q oc-q'; art.id = q.id;
    const sn = SUBNAME[q.cat + ':' + q.sub] || { zh: q.sub };
    const dup = q.dup.length ? `<span class="oc-dup" title="This question also appears in another test">also ${q.dup.map(d => { const x = BYID[d]; return x ? esc(src(x)) : d; }).join(', ')}</span>` : '';
    art.innerHTML = `
      <div class="gb-q-head">
        ${kind(q) !== 'off' ? `<span class="gb-badge ${{ ai: 'ai', b1100: 'oc-b1100', satq: 'oc-satq' }[kind(q)]}">${{ ai: '🤖 AI 模擬題', b1100: '📗 Barron’s 1100', satq: '📙 教甄歷屆' }[kind(q)]}</span><span class="gb-origin">${esc(src(q))}</span>` : `<span class="gb-badge official">官方 Official</span>
        <a class="gb-origin oc-src" href="${quizUrl(q)}" target="_blank" rel="noopener" title="Open the full module quiz">${esc(src(q))} ↗</a>`}
        <span class="gb-tag gb-tag-sub">${esc(sn.zh)}</span>
        ${q.genre ? `<span class="gb-tag oc-genre oc-g-${q.genre}">${esc(GENRES[q.genre][0])}</span>` : ''}
        ${dup}
        <span class="gb-status"></span>
      </div>
      ${q.fig ? `<figure class="oc-fig">${figure(q.fig)}</figure>` : ''}
      <p class="question-passage${q.sub === 'method' ? ' oc-paper' : ''}">${blanks(q.p)}</p>
      ${q.sw && q.sw.length ? `<div class="oc-sw"><span class="oc-sw-label">🔑 SAT words</span>${q.sw.map(w => `<span class="sat" tabindex="0" data-w="${esc(w)}">${esc(w)}</span>`).join('')}</div>` : ''}
      <p class="question-direction">${esc(q.stem)}</p>
      <div class="grammar-options oc-options${q.opts.some(o => o.length > 55) ? ' oc-long' : ''}"></div>
      ${q.tr ? `<details class="oc-tr"><summary>🈶 展開中文翻譯</summary><div class="oc-tr-body">
        <p class="oc-tr-p">${blanks(esc(q.tr.p))}</p>
        <p class="oc-tr-s">${esc(q.tr.s)}</p>
        <ol class="oc-tr-o">${q.tr.o.map((t, i) => `<li><b>${'ABCD'[i]})</b> ${esc(t)}</li>`).join('')}</ol>
      </div></details>` : ''}
      <div class="gb-after" hidden><div class="grammar-feedback"></div><div class="gb-q-actions"></div></div>`;
    const box = art.querySelector('.grammar-options');
    q.opts.forEach((v, i) => {
      const k = 'ABCDE'[i]; const b = document.createElement('button');
      b.type = 'button'; b.className = 'grammar-option'; b.dataset.k = k;
      b.innerHTML = `<strong>${k})</strong><span>${esc(v)}</span>`;
      b.addEventListener('click', () => { if (art.dataset.graded) return; record(q, k); show(art, q, k); updateCounts(); });
      box.append(b);
    });
    const prev = state.answers[q.id]; if (prev) show(art, q, prev);
    return art;
  }

  function record(q, sel) {
    state.answers[q.id] = sel;
    if (sel === q.answer) delete state.wrong[q.id]; else state.wrong[q.id] = Date.now();
    save();
  }

  function show(art, q, sel) {
    art.dataset.graded = '1'; const ok = sel === q.answer;
    art.classList.toggle('is-right', ok); art.classList.toggle('is-wrong', !ok);
    art.querySelectorAll('.grammar-option').forEach(b => { b.disabled = true; b.classList.remove('correct', 'wrong'); if (b.dataset.k === q.answer) b.classList.add('correct'); else if (b.dataset.k === sel) b.classList.add('wrong'); });
    const st = art.querySelector('.gb-status'); st.textContent = ok ? '✓' : '✗'; st.className = 'gb-status ' + (ok ? 'ok' : 'no');
    const after = art.querySelector('.gb-after'); after.hidden = false;
    const fb = art.querySelector('.grammar-feedback'); fb.className = 'grammar-feedback ' + (ok ? 'correct' : 'wrong');
    const zh = (q.tr && q.tr.e) || q.zh;
    fb.innerHTML = `<strong>${ok ? '✓ Correct!' : `✗ Answer: ${q.answer}`}</strong>${q.lt ? `<span class="oc-lt">🔍 ${esc(q.lt)}</span>` : ''}<p>${esc(q.expl || '')}</p>${zh ? `<p lang="zh-Hant" class="gb-zh">${esc(zh)}</p>` : ''}`;
    const act = art.querySelector('.gb-q-actions');
    act.innerHTML = `<button type="button" class="gb-btn gb-btn-sm">再做一次</button>${state.wrong[q.id] ? '<span class="gb-inwrong">已加入錯題清單</span>' : ''}`;
    act.querySelector('button').onclick = () => { delete state.answers[q.id]; save(); art.replaceWith(card(q)); updateCounts(); };
  }

  function render() {
    const view = readHash();
    renderTabs(view); renderSide(view);
    const c = CAT[view.cat]; let list = filtered(view);
    if (order) { const pos = Object.fromEntries(order.map((id, i) => [id, i])); list = list.slice().sort((a, b) => (pos[a.id] ?? 1e9) - (pos[b.id] ?? 1e9)); }
    const done = list.filter(q => state.answers[q.id]); const right = done.filter(q => state.answers[q.id] === q.answer);
    const sn = view.sub ? SUBNAME[view.cat + ':' + view.sub] : null;
    const gchips = c.genre ? `<div class="gb-chips oc-gchips"><span class="gb-dim">文章類型：</span><a href="${href({ cat: view.cat, sub: view.sub, src: view.src })}" class="${view.g ? '' : 'active'}">All genres</a>${Object.entries(GENRES).map(([g, [en, zh]]) => {
      const n = ALL.filter(q => q.cat === view.cat && (!view.sub || q.sub === view.sub) && q.genre === g && srcOK(q, view.src)).length;
      return `<a href="${href({ cat: view.cat, sub: view.sub, g, src: view.src })}" class="${view.g === g ? 'active' : ''}" title="${esc(zh)}">${esc(en)} · ${n}</a>`; }).join('')}</div>` : '';
    const hasAI = ALL.some(q => q.ai && q.cat === view.cat);
    const schips = hasAI ? `<div class="gb-chips oc-schips"><span class="gb-dim">題目來源：</span>${Object.entries(SRCS).filter(([k]) => ALL.some(q => q.cat === view.cat && srcOK(q, k))).map(([k, [en, zh]]) => {
      const n = ALL.filter(q => q.cat === view.cat && (!view.sub || q.sub === view.sub) && srcOK(q, k)).length;
      return `<a href="${href({ cat: view.cat, sub: view.sub, g: view.g, src: k })}" class="${view.src === k ? 'active' : ''}${k === 'ai' ? ' oc-ai-chip' : ''}" title="${esc(zh)}">${esc(en)} · ${n}</a>`; }).join('')}</div>` : '';
    const sets = view.cat === 'vocab' && ['ai', 'b1100', 'satq'].includes(view.src) ? [...new Set(ALL.filter(q => q.cat === 'vocab' && kind(q) === view.src).map(q => q.u))] : [];
    const tierOf = {}; if (view.src === 'satq') ALL.forEach(q => { if (q.k === 'satq') tierOf[q.u] = q.t; });
    const opt = u => `<option value="${u}" ${view.u === String(u) ? 'selected' : ''}>${{ ai: 'Mock', b1100: 'Unit', satq: 'Set' }[view.src]} ${u}</option>`;
    const setSel = sets.length ? `<div class="gb-chips oc-schips"><label class="gb-dim" for="oc-set">回數：</label><select id="oc-set" class="oc-set"><option value="">全部 ${sets.length} 回</option>${view.src === 'satq' ? TIERS.map((t, ti) => `<optgroup label="${t}">${sets.filter(u => tierOf[u] === ti).map(opt).join('')}</optgroup>`).join('') : sets.map(opt).join('')}</select></div>` : '';
    const main = $('#oc-main');
    main.innerHTML = `
      <div class="gb-chead">
        <div><p class="eyebrow">${c.n} ${esc(c.en.toUpperCase())} · ${esc(c.zh)}</p>
        <h2>${sn ? esc(sn.en) + ` <small>${esc(sn.zh)}</small>` : 'All question types <small>全部題型</small>'}</h2>
        <p class="gb-dim">${list.length} 題 · 已作答 ${done.length} · 答對 ${right.length}${view.g ? ' · ' + esc(GENRES[view.g][1]) : ''}</p></div>
      </div>
      ${schips}${setSel}${gchips}
      ${(view.src === 'all' || view.src === 'ai') && AI_NOTE[view.cat] ? `<p class="oc-ai-note">${AI_NOTE[view.cat]}</p>` : ''}
      ${view.src !== 'off' && hasAI && ['rc', 'study', 'graph'].includes(view.cat) ? '<p class="oc-ai-note">🤖 AI 高難度模擬題：文學與演說選文取自公版作品（部分改寫、刪節）；科學與社會科學短文為依真實研究領域撰寫的練習情境，研究者姓名為虛構。每篇至少含 6 個 SAT 單字（🔑 黃底字，滑過看中英解釋）。</p>' : ''}
      <div class="gb-list"></div>`;
    if (sets.length) $('#oc-set').addEventListener('change', e => setHash({ ...view, u: e.target.value }));
    const box = main.querySelector('.gb-list');
    if (!list.length) { box.innerHTML = '<div class="gb-empty">沒有符合的題目。試試清除搜尋或切換篩選。</div>'; return; }
    const nKind = { off: 0, ai: 0, b1100: 0, satq: 0 }; list.forEach(q => nKind[kind(q)]++);
    const mixed = !order && Object.values(nKind).filter(Boolean).length > 1;
    let i = 0; const step = 25;
    const more = () => { list.slice(i, i + step).forEach((q, k) => {
      const prev = list[i + k - 1];
      if (mixed && (!prev || kind(prev) !== kind(q))) { const h = document.createElement('h3'); h.className = 'oc-group'; h.textContent = `${GROUP[kind(q)]}（${nKind[kind(q)]} 題）`; box.append(h); }
      box.append(card(q)); }); i += step;
      const old = box.querySelector('.oc-more'); if (old) old.remove();
      if (i < list.length) { const b = document.createElement('button'); b.className = 'gb-btn oc-more'; b.textContent = `顯示更多（還有 ${list.length - i} 題）`; b.onclick = more; box.append(b); } };
    more();
  }

  function updateCounts() { $('#oc-wrong-n').textContent = Object.keys(state.wrong).filter(id => BYID[id]).length; renderSide(readHash()); }

  function renderWrong() {
    const ids = Object.keys(state.wrong).filter(id => BYID[id]).sort((a, b) => state.wrong[b] - state.wrong[a]);
    $('#oc-wrong-list').innerHTML = ids.length ? ids.map(id => { const q = BYID[id]; const sn = SUBNAME[q.cat + ':' + q.sub] || {};
      return `<a class="oc-wrong-item" href="${href({ cat: q.cat, sub: q.sub, src: kind(q) })}" data-id="${id}"><b>${esc(src(q))}</b> · ${esc(CAT[q.cat].zh)} · ${esc(sn.zh || '')}<br><span class="gb-dim">${esc(q.p.replace(/<[^>]+>/g, '').slice(0, 90))}…</span></a>`; }).join('') : '<p class="gb-dim">目前沒有錯題 🎉</p>';
    $('#oc-wrong-list').querySelectorAll('a').forEach(a => a.addEventListener('click', () => { closeDrawer(); $('#oc-filter').value = 'all'; setTimeout(() => { const el = document.getElementById(a.dataset.id); if (el) el.scrollIntoView({ behavior: 'smooth' }); }, 250); }));
  }
  function openDrawer() { renderWrong(); $('#oc-drawer').hidden = false; $('#oc-overlay').hidden = false; }
  function closeDrawer() { $('#oc-drawer').hidden = true; $('#oc-overlay').hidden = true; }

  function csv() {
    const rows = [['Source', 'Category', 'Question type', 'Genre', 'Passage', 'Question', 'A', 'B', 'C', 'D', 'Your answer', 'Correct answer', 'Explanation', '中文解析']];
    Object.keys(state.wrong).filter(id => BYID[id]).forEach(id => { const q = BYID[id]; const sn = SUBNAME[q.cat + ':' + q.sub] || {};
      rows.push([src(q), CAT[q.cat].en, sn.en || q.sub, q.genre ? GENRES[q.genre][0] : '', q.p.replace(/<[^>]+>/g, ''), q.stem, ...q.opts, state.answers[id] || '', q.answer, q.expl || '', q.zh || '']); });
    const text = '﻿' + rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    a.download = 'SAT_official_mistakes.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function init() {
    $('#oc-test').innerHTML += Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}">Practice Test ${i + 1}</option>`).join('');
    ['#oc-search', '#oc-test', '#oc-filter', '#oc-nodup'].forEach(s => $(s).addEventListener(s === '#oc-search' ? 'input' : 'change', render));
    $('#oc-sub-select').addEventListener('change', e => { const v = readHash(); setHash({ ...v, sub: e.target.value }); });
    $('#oc-shuffle').addEventListener('click', () => { order = ALL.map(q => q.id).sort(() => Math.random() - .5); render(); });
    $('#oc-wrong-btn').addEventListener('click', openDrawer);
    $('#oc-drawer-close').addEventListener('click', closeDrawer); $('#oc-overlay').addEventListener('click', closeDrawer);
    $('#oc-wrong-practice').addEventListener('click', () => { closeDrawer(); $('#oc-filter').value = 'wrong'; render(); });
    $('#oc-wrong-csv').addEventListener('click', csv);
    $('#oc-wrong-clear').addEventListener('click', () => { if (confirm('清除全部錯題？')) { state.wrong = {}; save(); renderWrong(); updateCounts(); } });
    window.addEventListener('hashchange', () => { order = null; render(); window.scrollTo({ top: document.querySelector('.gb-toolbar').offsetTop - 10 }); });
    Promise.all([fetch(DATA_URL).then(r => r.json()), ...[AI_URL, AI_VG_URL, SATQ_URL].map(u => fetch(u).then(r => r.ok ? r.json() : []).catch(() => []))]).then(([off, ai1, ai2, satq]) => {
      const ai = ai1.concat(ai2);
      const d = off.concat(ai, satq);
      ALL = d; BYID = Object.fromEntries(d.map(q => [q.id, q]));
      if (window.ocAddGloss) d.forEach(q => q.gl && Object.entries(q.gl).forEach(([w, g]) => window.ocAddGloss(w, g[0], g[1], g[2])));
      const uniq = new Set(off.map(q => [q.id].concat(q.dup).sort()[0])).size;
      $('#oc-sub').textContent = `${off.length} official Reading & Writing questions (${uniq} unique) from Practice Tests 1–10, Module 1 & 2 — regrouped into 6 categories and ${CATS.reduce((n, c) => n + c.subs.length, 0)} question types${ai.length ? ` · plus ${ai.filter(q => !q.b).length} 🤖 AI and ${ai.filter(q => q.b).length} 📗 Barron’s 1100 practice questions and ${satq.length} 📙 teacher-exam vocabulary questions listed under the same question types` : ''}. 點選項立即顯示對錯與中英解析；黃底字＝SAT 單字（滑過發音＋中英解釋＋字卡連結，可加入複習清單之後測驗）；官方題與閱讀、研究、圖表題可展開中文翻譯。`;
      $('#oc-wrong-n').textContent = Object.keys(state.wrong).filter(id => BYID[id]).length;
      render();
    }).catch(() => { $('#oc-main').innerHTML = '<div class="gb-empty">題目載入失敗，請重新整理頁面。</div>'; });
  }
  init();
})();
