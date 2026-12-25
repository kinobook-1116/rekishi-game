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
console.log(`junban.js：${T.length}ゲーム ${T.reduce((a, g) => a + g.st.length, 0)}ステージ`); if (bad) process.exitCode = 1;

/* ---------- 総合テスト・復習・苦手用：全部の問題の年（junban-all.js） ----------
   年は ①junban.txt の年 ②答えの言葉の年（tools/junban-kotoba.txt） ③正しい文・問題文に出てくる言葉の年 ④解説の年 の順に決める。
   決められなかった問題は、同じステージの真ん中の年にする（--all をつけると、真ん中においた問題と、文や解説から決めた問題の一覧を出す） */
const sg = fs.readFileSync(path.join(ROOT, "sougou.html"), "utf8"), SRC = eval(/const SRC=(\[[\s\S]*?\]);/.exec(sg)[1]);
const win = {}; new Function("window", "location", "document", fs.readFileSync(path.join(ROOT, "cats.js"), "utf8") + ";window.CATS=window.CATS||(typeof CATS!=='undefined'?CATS:null)")(win, { search: "" }, {});
const KW = {}; let era = "";
fs.readFileSync(path.join(__dirname, "junban-kotoba.txt"), "utf8").split("\n").forEach(l => {
  if (l.startsWith("# ")) return void (KW[era = l.slice(2).trim()] = {}); if (!era) return;
  const t = l.trim().split(/\s+/); for (let i = 0; i + 1 < t.length; i += 2) { if (!isFinite(t[i + 1])) { console.log("× 言葉と年の組がずれている：", era, t[i], t[i + 1]); process.exit(1); } KW[era][t[i]] = +t[i + 1]; }
});
const ORD = Object.keys(KW), LO = [-40000, 530, 700, 780, 1175, 1330, 1540, 1600, 1715, 1790, 1868, 1911, 1927, 1945], HI = [530, 712, 794, 1190, 1335, 1570, 1610, 1716, 1845, 1870, 1912, 1927, 1945.7, 2030];
const strip = t => String(t == null ? "" : t).replace(/<[^>]+>/g, ""), base = w => strip(w).replace(/（[^）]*）$/, "");
const all = {}, guess = [], loose = []; let units = 0;
SRC.forEach(([f, era0]) => {
  const id = f.replace(".html", ""), key = Object.keys(FILE).find(k => FILE[k] === id) || id, h = fs.readFileSync(path.join(ROOT, f), "utf8"), game = /var GAME = "([^"]+)"/.exec(h)[1];
  const A = stagesOf(key).stages || stagesOf(key), O = all[game] = {};
  A.forEach(st => {
    const L = st.qs || st.items || st.pairs; if (!L || st.type === "order") return;
    const e = (win.CATS && win.CATS.eraOf && win.CATS.eraOf(f, st.name)) || era0, n = ORD.indexOf(e), near = ORD.slice().sort((a, b) => Math.abs(ORD.indexOf(a) - n) - Math.abs(ORD.indexOf(b) - n));
    const word = w => KW[e][w], first = t => { /* 文の中で、いちばん前に出てくる言葉（長いものを先に見る） */
      let b = null; Object.keys(KW[e]).forEach(w => { if (w.length < 2) return; const k = t.indexOf(w); if (k >= 0 && (!b || k < b[0] || k === b[0] && w.length > b[1].length)) b = [k, w]; }); return b ? KW[e][b[1]] : null; };
    const inEra = t => { for (const m of t.matchAll(/(紀元前)?(\d{2,5})年/g)) { const y = (m[1] ? -1 : 1) * m[2]; if (y >= LO[n] && y <= HI[n]) return y; } return null; };
    const given = (out[key] || {})[st.name];
    const ys = L.map((q, i) => {
      units++; if (given && given[i] != null) return given[i];
      const pick = st.type === "pick" || st.type === "tf" && q.opts, ans = st.type === "sort" ? q[0] || q[4] : st.type === "match" ? q[0] : pick ? [].concat(q.ans).map(a => q.opts[a]).join("／") : st.type === "map" ? "" : [].concat(q.ans || q.items || "")[0];
      const text = strip([ans, st.type === "match" ? q[1] : "", q.q, q.cloze].join(" ")), exp = strip(st.type === "sort" ? q[2] : st.type === "match" ? q[2] : q.exp).split("📋")[0];
      const rest = [() => /^\d{3,4}年$/.test(strip(ans)) ? parseInt(ans) : null, () => word(base(ans)), () => first(strip(ans)), () => inEra(text), () => first(text), () => inEra(exp), () => first(exp), () => st.type === "sort" ? first(strip((q[3] || []).join("／"))) : null, () => st.type === "sort" ? first(strip(st.bins[q[1]])) : null];
      for (let k = 0; k < rest.length; k++) { const y = rest[k](); if (y != null) { if (k > 1) loose.push(`${y}｜${game}｜${st.type}｜${k}｜${strip(ans).slice(0, 34)}｜${strip(q.q || q.cloze || q[1] || "").slice(0, 60)}`); return y; } }
      for (const x of near.slice(1, 3)) if (KW[x][base(ans)] != null) return Math.min(HI[n], Math.max(LO[n], KW[x][base(ans)]));
      return null;
    });
    const ok = ys.filter(y => y != null).sort((a, b) => a - b), mid = ok.length ? ok[ok.length >> 1] : (Math.max(LO[n], -5000) + HI[n]) / 2;
    O[st.name] = ys.map((y, i) => { if (y == null) { guess.push(`${game}｜${st.name}｜${JSON.stringify(L[i]).slice(0, 90)}`); return mid; } return y; });
  });
});
fs.writeFileSync(path.join(ROOT, "junban-all.js"), `/* 総合テスト・復習・苦手を年代順に出すための年の表（2026-12-25 木野さん）。node tools/junban.js が書く。直接直さない。問題文は入らない
   JUNBAN_ALL.year(ゲーム, ステージ名, 番号)：その問題の年（表になければ null）
   JUNBAN_ALL.stages(一覧)：ステージを _e（時代の番号）→ _yr（年）の順にならべる
   JUNBAN_ALL.mean(年の一覧)：ステージの年（真ん中） */
window.JUNBAN_ALL = (function () {
  var T = /*表*/${JSON.stringify(all).replace(/\},"/g, '},\n"')}/*表おわり*/;
  function mean(a) { a = a.filter(function (y) { return y != null; }).sort(function (x, y) { return x - y; }); return a.length ? a[a.length >> 1] : 9999; }
  return { eras: ${JSON.stringify(ORD)}, mean: mean,
    year: function (g, sec, i) { var y = (T[String(g).replace(/^hanbai-/, "")] || {})[sec]; return y && y[i] != null ? y[i] : y ? mean(y) : null; },
    stages: function (L) { return L.map(function (s, i) { return [s, i]; }).sort(function (a, b) { return a[0]._e - b[0]._e || a[0]._yr - b[0]._yr || a[1] - b[1]; }).map(function (x) { return x[0]; }); } };
})();
`);
console.log(`junban-all.js：${units}問（うち年が決まらず、ステージの真ん中においた問題 ${guess.length}）`); if (process.argv.includes("--all")) console.log(guess.join("\n") + "\n---- 文や解説から決めた問題\n" + loose.join("\n"));
