// Snapshot the "SAT 難度詞彙題" sets (past Taiwan teacher-exam vocabulary questions) into source/vocab/satq-sets.json.
// Run: node scripts/import_satq.js <path to a clone of Barron-s-1100-words-webpage-new>
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = process.argv[2], c = { window: {} }; vm.createContext(c);
const load = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), c);
['teacher-exam/assets/sat-vocab.js', 'sat-level/assets/extra-vocab.js', 'sat-level/data/exams.js'].forEach(load);
const V = c.window.TK_VOCAB, X = c.window.TK_EXTRA;
function find(word) { // same inflection rules as assets/oc-lookup.js; exact match in either list wins
  const w = word.toLowerCase().trim();
  const hit = x => V[x] ? [x, V[x], 1] : X[x] ? [x, X[x], 0] : null;
  if (hit(w)) return hit(w);
  const cand = [], add = x => { if (x.length >= 4) cand.push(x); };
  const stem = b => { add(b); add(b + 'e'); if (/([b-df-hj-np-tv-z])\1$/.test(b)) add(b.slice(0, -1)); };
  if (w.endsWith('ies') || w.endsWith('ied')) add(w.slice(0, -3) + 'y');
  if (w.endsWith('es')) add(w.slice(0, -2));
  if (w.endsWith('s') && !w.endsWith('ss')) add(w.slice(0, -1));
  if (w.endsWith('ed')) stem(w.slice(0, -2));
  if (w.endsWith('ing')) stem(w.slice(0, -3));
  if (w.endsWith('ily')) add(w.slice(0, -3) + 'y');
  if (w.endsWith('ly')) add(w.slice(0, -2));
  for (const x of cand) if (hit(x)) return hit(x);
  return null;
}
const out = [];
for (const m of c.window.TK_EXAM_LIST.filter(x => x.id.startsWith('satq-'))) {
  load(`sat-level/data/${m.id}.js`);
  c.window.TK_EXAMS[m.id].groups.forEach(g => g.questions.forEach(q => out.push({
    set: m.set, tier: m.tier, n: q.n, src: q.src, stem: q.stem, opts: q.opts, ans: q.ans,
    gloss: q.opts.map(o => { const f = find(o); return f && { w: f[0], p: f[1].p, d: f[1].d, c: f[1].c, sat: f[2] }; }) })));
}
fs.writeFileSync(path.join(__dirname, '..', 'source', 'vocab', 'satq-sets.json'), JSON.stringify(out));
console.log(out.length, 'questions');
