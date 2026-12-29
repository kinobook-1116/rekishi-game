/* 問題のむずかしさ（★）の表：tools/hoshi.txt → cats.js の HOSHI。使い方：node tools/hoshi.js（--list で全ステージの★を出す） */
const fs = require("fs"), path = require("path"), vm = require("vm"), ROOT = path.join(__dirname, ".."), JS = path.join(ROOT, "cats.js");
const load = () => { const w = { location: { search: "" }, document: { title: "", addEventListener() { } }, localStorage: { getItem() { return null; } }, URLSearchParams, console }; w.window = w; vm.createContext(w); for (const f of ["cats.js", "nagare.js"]) vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), w); return w; };
const ERAS = ["genshi", "asuka", "nara", "heian", "kamakura", "muromachi", "azuchi", "edo1", "edo2", "bakumatsu", "meiji", "taisho", "showa1", "showa2"];
const app = e => JSON.parse(/\nconst APP = (\{.*?\});\n/s.exec(fs.readFileSync(path.join(ROOT, `drill-${e}.html`), "utf8"))[1]);
let H = load().HOSHI; const T = {}, A = Object.fromEntries(ERAS.map(e => [e, app(e)])), bad = [];
const qs = ERAS.flatMap(e => A[e].stages.flatMap(s => (s.qs || []).map(q => H.plain(q.q)))), words = {}; let era = "";
for (const e of ERAS) words[e] = new Set(A[e].stages.filter(s => s.type === "pick" || s.type === "type").flatMap(s => s.qs.map(q => H.plain(s.type === "pick" ? q.opts[q.ans] : q.ans[0]).replace(/（[^）]*）$/, ""))));
for (const l of fs.readFileSync(path.join(__dirname, "hoshi.txt"), "utf8").split("\n")) {
  if (l.startsWith("## ")) { era = l.slice(3).trim(); continue; }
  if (!l.trim() || l[0] === "#") continue;
  const m = /^文 ([123]) (.+)$/.exec(l);
  if (m) { const x = [...new Set(qs.filter(q => q.startsWith(m[2])))]; if (x.length !== 1) bad.push(`「${m[2]}」が ${x.length} 問に当てはまる`); else T["q" + H.hash(x[0])] = +m[1]; continue; }
  for (const w of l.trim().split(/\s+/)) { if (!words[era].has(w)) bad.push(`${era}：「${w}」が答えの問題がない`); T["w" + H.hash(w)] = 1; }
}
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
const s = fs.readFileSync(JS, "utf8"), r = s.replace(/\/\*★表\*\/.*?\/\*★表おわり\*\//s, () => "/*★表*/" + JSON.stringify(T) + "/*★表おわり*/"); if (r !== s) fs.writeFileSync(JS, r);
console.log("★の表：", Object.keys(T).length, "件");
if (process.argv.includes("--list")) { const w = load(); for (const e of ERAS) { const a = A[e]; a.stages.forEach(s => { if (s.qs) s.qs = s.qs.filter(q => !q.off); }); const L = w.NAGARE_LIST({ game: "drill-" + e, stages: a.stages, flow: a.flow }, e); console.log(L.name); L.flow.forEach(f => console.log("  ", f.s, f.name)); } }
