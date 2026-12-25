/* 出題を年代順にする表を作る（2026-12-25 木野さん「基本的には年代順の方がいいのでは。ランダムで、ってやつ選んだ時以外は」）。
     node tools/junban.js
   もとは tools/junban.txt（ゲーム > ステージ > 「年｜問題のはじめ」）。これから junban.js（年の数だけ。問題文は入らない）を書く。
   ・年は、その問題で聞いているできごとの年。紀元前は「-300」、同じ年の中の前後は「1945.3」「1945.6」のように小数で書く
   ・同じ数が並ぶところは、問題データの順に出る（グラフの問題など）
   ・問題文を直したときは、これを走らせると txt の「問題のはじめ」も新しくなる。問題を足したときは「？」の行ができるので、年を書いてもう一度走らせる
   ・txt にないステージ（仕分け・組み合わせ・リレー・地理のような問題・「何年？」）は、今までどおりの出し方 */
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, ".."), TXT = path.join(__dirname, "junban.txt");
const FILE = { bunka: "edo-bunka", seiji: "edo-roju", keizai: "edo-shonin", kamabunka: "kamakura-bunka", bakumatsu: "kurofune" };
function data(h, mark, close) { /* HTML の中の const APP = {…} などを読む */
  const i = h.indexOf(mark); if (i < 0) return null;
  const j = i + mark.length;
  for (let e = h.indexOf(close, j); e > 0; e = h.indexOf(close, e + 1)) { try { return eval("(" + h.slice(j, e + 1) + ")"); } catch (x) { } }
  return null;
}
function stagesOf(id) {
  const h = fs.readFileSync(path.join(ROOT, (FILE[id] || id) + ".html"), "utf8");
  if (id === "rekishi-matome") return data(h, h.match(/QUESTS\s*=\s*(?=\[)/)[0], "]").map(Q => ({ name: String(Q.n), qs: Q.qs }));
  const b = h.indexOf("\nconst APP = "), e = h.indexOf("\nconst ICON=");
  if (/^drill-/.test(id)) return data(h, "\nconst APP = ", "}\n") || data(h, "\nconst APP = ", "}").stages;
  return new Function("window", h.slice(b, e).replace(/<\/script>\s*<script>/g, "\n") + "\n;return APP")({}).stages; /* あとから足すステージ（edo-bunka の写真のステージ）もふくめる */
}
const head = q => String(q.items ? q.items.join("→") : (q.q || q.cloze || (q.hints || []).join("／") || "") + (q.q || q.cloze || q.hints ? "" : [].concat(q.opts || []).join("／"))).replace(/<[^>]+>|[\n|｜]/g, "").slice(0, 40);
const T = []; let g = null, s = null, bad = 0;
fs.readFileSync(TXT, "utf8").split("\n").forEach(l => {
  if (l.startsWith("# ")) T.push(g = { id: l.slice(2).trim(), st: [] });
  else if (l.startsWith("## ")) g.st.push(s = { name: l.slice(3).trim(), L: [] });
  else if (l.includes("｜")) { const k = l.indexOf("｜"); s.L.push([l.slice(0, k).trim(), l.slice(k + 1)]); }
});
const out = {}, txt = [];
T.forEach(g => {
  const A = stagesOf(g.id).stages || stagesOf(g.id); out[g.id] = {}; txt.push("# " + g.id);
  g.st.forEach(s => {
    const st = A.find(x => x.name === s.name); if (!st) { console.log("× ステージがない：", g.id, s.name); bad++; return; }
    const H = st.qs.map(head), left = s.L.slice(), same = left.length === H.length;
    const y = H.map((h, i) => { /* 問題の数が同じなら並びのとおり。ちがえば問題文でさがす */
      const k = same ? i : left.findIndex(x => x && x[1] === h), r = k >= 0 && left[k]; if (r && !same) left[k] = null;
      if (!r || !isFinite(r[0]) || r[0] === "") { console.log("？ 年を書く：", g.id, s.name, h); bad++; return null; }
      return +r[0]; });
    st._done = 1; out[g.id][s.name] = y; txt.push("## " + s.name, ...H.map((h, i) => (y[i] === null ? "？" : y[i]) + "｜" + h));
  });
  /* 表にないステージを知らせる（年で並べられないものは、そのままでよい） */
  A.forEach(x => { if (!x._done && !x.relay && (/^drill-/.test(g.id) ? x.type === "map" || /^🔥/.test(x.name) : /^(pick|type|tf|map|flow)$/.test(x.type))) console.log("・年の表なし（まぜて出る）：", g.id, x.name); });
});
fs.writeFileSync(TXT, txt.join("\n") + "\n");
const JS = path.join(ROOT, "junban.js"), src = fs.readFileSync(JS, "utf8");
fs.writeFileSync(JS, src.replace(/\/\*表\*\/[\s\S]*?\/\*表おわり\*\//, () => "/*表*/" + JSON.stringify(out).replace(/\},"/g, '},\n"') + "/*表おわり*/"));
console.log(`junban.js：${T.length}ゲーム ${T.reduce((a, g) => a + g.st.length, 0)}ステージ`); if (bad) process.exit(1);
