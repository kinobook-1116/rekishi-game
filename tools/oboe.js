// 「☆ 覚える言葉に入れる」の表（tools/oboe.txt）を hubkit.js に書きこむ
// 使い方: node tools/oboe.js
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const norm = (t) => String(t || '').replace(/[\s　「」『』（）()]/g, '');
const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'glossary.js'), 'utf8'))(w);
const dict = new Set();
w.GLOSSARY.forEach((g) => { const m = /（([^）]*)）/.exec(g.w); dict.add(norm(g.w.replace(/（[^）]*）/g, ''))); if (m) dict.add(norm(m[1])); });
const T = { r: [], ng: [] }, nashi = new Set(), seen = new Set(); let bad = 0;
fs.readFileSync(path.join(__dirname, 'oboe.txt'), 'utf8').split('\n').forEach((l, i) => {
  if (!l.trim() || l[0] === '#') return;
  const c = l.split('｜');
  if (c[0] === '@出さない') { T.ng.push(...c[1].split(' ').map(norm)); return; }
  const ws = c[2] === '-' ? [] : (c[2] || '').split('、'), k = c[0] + '｜' + c[1];
  if (c.length !== 3 || !c[2] || ws.length > 3 || seen.has(k)) { console.error(`${i + 1}行目の書き方がちがう（3つに分ける・言葉は3つまで・同じ行は1つ）: ${l}`); bad = 1; return; }
  seen.add(k); ws.forEach((x) => { if (!dict.has(norm(x))) nashi.add(x); });
  T.r.push([norm(c[0]), norm(c[1]), ws]);
});
if (bad) process.exit(1);
const f = path.join(ROOT, 'hubkit.js'), h = fs.readFileSync(f, 'utf8');
if (!/\/\*表\*\/.*\/\*表おわり\*\//.test(h)) throw new Error('hubkit.js に表の場所がない');
fs.writeFileSync(f, h.replace(/\/\*表\*\/.*\/\*表おわり\*\//, () => '/*表*/' + JSON.stringify(T) + '/*表おわり*/'));
console.log(`${T.r.length}行を書きこんだ。辞書にない言葉（説明は問題の解説になる）: ${[...nashi].join('、')}`);
