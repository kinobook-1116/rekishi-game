// ゲーム館の問題データ（HTMLの const APP、sims/*.js）を JSON にして出す
// 使い方: node tools/zenmon/extract.js <出力フォルダ>
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = process.argv[2];
fs.mkdirSync(path.join(OUT, 'html'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'sims'), { recursive: true });
function grab(src, marker) {
  const i = src.indexOf(marker);
  if (i < 0) return null;
  let j = src.indexOf('{', i), d = 0, q = null;
  for (let k = j; k < src.length; k++) {
    const c = src[k];
    if (q) { if (c === '\\') k++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') q = c;
    else if (c === '{') d++;
    else if (c === '}' && --d === 0) return vm.runInNewContext('(' + src.slice(j, k + 1) + ')');
  }
  throw new Error('APP の終わりが見つからない: ' + marker);
}
for (const f of fs.readdirSync(ROOT).filter(f => f.endsWith('.html'))) {
  const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
  if (!src.includes('const APP = {') && !src.includes('const APP={')) continue;
  const app = grab(src, src.includes('const APP = {') ? 'const APP = {' : 'const APP={');
  fs.writeFileSync(path.join(OUT, 'html', f.replace(/\.html$/, '.json')), JSON.stringify(app));
}
// SC() は sims/build.py の中にある（相談役の場面を作る関数）
const SC = fs.readFileSync(path.join(ROOT, 'sims', 'build.py'), 'utf8').split("SC='''")[1].split("'''")[0];
for (const f of fs.readdirSync(path.join(ROOT, 'sims')).filter(f => f.endsWith('.js'))) {
  const src = fs.readFileSync(path.join(ROOT, 'sims', f), 'utf8');
  const ctx = {};
  vm.runInNewContext(SC + src + '\n;this.META=META;this.CHAPTERS=CHAPTERS;', ctx);
  fs.writeFileSync(path.join(OUT, 'sims', f.replace(/\.js$/, '.json')), JSON.stringify({ META: ctx.META, CHAPTERS: ctx.CHAPTERS }));
}
