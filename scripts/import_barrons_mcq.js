// Snapshot the 46 x 20 MCQs of the Barron's 1100 site into source/vocab/barrons-1100-mcq.json.
// Run: node scripts/import_barrons_mcq.js <path to a clone of Barron-s-1100-words-webpage-new>
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = process.argv[2], units = {}, gloss = {};
for (let u = 1; u <= 46; u++) {
  const c = { window: {} }; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(src, `unit${u}-data.js`), 'utf8'), c);
  units[u] = c.window.FLASHCARD_UNITS[u];
  units[u].cards.forEach(k => { gloss[k.word.toLowerCase()] ??= [k.chinese, k.definition]; });
}
const out = [];
for (let u = 1; u <= 46; u++) {
  const own = Object.fromEntries(units[u].cards.map(k => [k.word.toLowerCase(), [k.chinese, k.definition]]));
  units[u].quiz.forEach((q, i) => out.push({ u, n: i + 1, passage: q.question, opts: q.options.map(o => o.text), ans: q.answer,
    gloss: q.options.map(o => own[o.text.toLowerCase()] || gloss[o.text.toLowerCase()] || null) }));
}
fs.writeFileSync(path.join(__dirname, '..', 'source', 'vocab', 'barrons-1100-mcq.json'), JSON.stringify(out));
console.log(out.length, 'questions');
