/* 記述の答えの「別の言い方」（iikata.txt）を、実際のゲームの判定に通す。
   つかい方：リポジトリの一番上で  node tools/kotoba/check.js  （サーバーは自分で立てる。--write で hubkit.js の表も作り直す）
   ・全ゲームの記述の答えを集める → 表にない答えを「未記入」に出す
   ・言い方を1つずつ判定に通す → しるし（なし＝正解・~＝書き直し・!＝不正解・?＝不正解＋ひとこと・+＝正解＋ひとこと）どおりにならないものを出す
   ・穴うめは、空欄の前後の言葉まで書いた形（桶狭間＋の戦い）も通す
   ・2つ書き（領事裁判権（治外法権）・A・B・A/B・A=B）も通す（hubkit.js の HUBTWO）
   ・ちがう答えどうしが同じと判定されないか（衝突）も見る
   結果は tools/kotoba/kekka.csv（答え,言い方,結果,ゲーム） */
const fs = require("fs"), path = require("path"), http = require("http");
let pw; try { pw = require("playwright"); } catch (e) { pw = require("/opt/node22/lib/node_modules/playwright"); }
const D = path.resolve(__dirname, "../.."), T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const f = path.join(D, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { "Content-Type": T[path.extname(f)] || "application/octet-stream" }); r.end(e ? "" : b); }); });
const HYO = {};
fs.readFileSync(__dirname + "/iikata.txt", "utf8").split("\n").forEach(l => { if (!l.trim() || l[0] === "#") return; const i = l.indexOf("："); HYO[l.slice(0, i)] = l.slice(i + 1).split("｜").map(x => x.trim()).filter(Boolean); });
/* ページの中：記述の答えを全部集めて、言い方を判定に通す */
function page([HYO, raw]) {
  const A = [], seen = new Set();
  const add = (ans, kana, q, c) => A.push({ ans, kana: kana || [], c: String(c || "").replace(/<[^>]*>/g, ""), q: String(q || "").replace(/<[^>]*>/g, "") });
  try { CHAPTERS.forEach(c => c.scenes.forEach(s => [1, 2].forEach(st => { try { const i = stepInput(s, st); if (i && i.ans) add(i.ans, i.kana, (s.text || "") + (st === 1 ? s.q : s.why.q)); } catch (e) {} }))); } catch (e) {}
  const walk = x => { if (!x || typeof x !== "object" || seen.has(x)) return; seen.add(x); if (Array.isArray(x.ans) && typeof x.ans[0] === "string" && Array.isArray(x.kana)) add(x.ans, x.kana, x.cloze || x.q, x.cloze); (Array.isArray(x) ? x : Object.values(x)).forEach(walk); };
  try { walk(APP); } catch (e) {}
  const out = [], done = new Set(), TW = [], TWN = { n: 0 };
  A.forEach(a => {
    const w = a.ans[0], k = a.ans.join("|") + a.kana.join("|") + a.q; if (done.has(k)) return; done.add(k);
    const Q = a.c, sim = typeof hit !== "function", HH = (L, nv) => sim ? L.some(x => norm(x) === nv) : hit(L, nv);
    const judge = v => { const two = !raw && window.HUBTWO ? HUBTWO(a.ans, v, norm, a.kana, Q) : ""; if (two === false) return "書き直し"; let nv = two || norm(v); if (!two && !raw && window.HUBSAME) nv = HUBSAME(a.ans, nv, norm, Q);
      if (HH(a.ans, nv)) return !raw && window.HUBCOPY && HUBCOPY(a.ans, v, a.q) ? "問題文の言葉" : "○"; if (window.HUBNEAR && !HH(a.kana, nv) && HUBNEAR(a.ans, nv, norm, a.kana)) return "書き直し";
      return HH(a.kana, nv) || mixOK(a.ans, a.kana, nv) ? "漢字で" : "×"; };
    out.push([w, "", HYO[w] ? "" : "表なし", a.q, ""]);
    /* 2つ書き（領事裁判権（治外法権）など）：正解どうし＝正解、正解とちがう言葉＝書き直し、ちがう言葉どうし＝正解にしない */
    if (!raw) {
      const B = [...new Set((HYO[w] || []).filter(x => !/^[~!?+]/.test(x)).concat(a.ans.slice(1), a.kana))].filter(x => norm(x) !== norm(w)), X = ["大宝律令", "日米修好通商条約"].filter(x => !a.ans.some(y => norm(y).includes(norm(x)) || norm(x).includes(norm(y))));
      const two = (v, want) => { const r = judge(v); if (!want.includes(r)) TW.push([w, v, r]); TWN.n++; };
      B.forEach(b => [`${w}（${b}）`, `${b}(${w})`, `${w}・${b}`, `${b}/${w}`, `${w}=${b}`].forEach(v => two(v, ["○", "問題文の言葉"])));
      X.forEach(x => [`${w}（${x}）`, `${x}・${w}`, `${x}(${w})`].forEach(v => two(v, ["書き直し"])));
      if (X.length > 1) two(`${X[0]}（${X[1]}）`, ["×"]);
    }
    const T = [w].concat(HYO[w] || []);
    const m = /^(.*?)＿+(.*)$/.exec(Q); if (m) { const t = /^(の?[一-龠ァ-ヶー]{1,4})/.exec(m[2]); if (t && !raw) T.push(w + t[1]); }
    T.forEach(x => { const mk = /^[~!?+]/.test(x) ? x[0] : "", s = mk ? x.slice(1).split("=")[0] : x, r = judge(s); out.push([w, s, r, a.q, (mk === "~" ? r !== "×" : mk === "!" || mk === "?" ? r === "×" || (mk === "!" && r !== "○") : r === "○" || r === "漢字で" || r === "問題文の言葉") ? "" : "★", mk]); });
  });
  return { out, TW, twn: TWN.n, n: Object.fromEntries([...new Set(A.map(a => a.ans[0]))].map(w => [w, norm(w)])) };
}
async function run(b, U, fl, raw) {
  const rows = [], N = {}, col = new Set(), TW = new Set(); let twn = 0;
  await Promise.all([0, 1, 2, 3].map(async w => { const p = await b.newPage(); await p.route(/^https?:\/\/(?!localhost)/, r => r.fulfill({ status: 200, body: "" }));
    for (let i = w; i < fl.length; i += 4) { await p.goto(U + fl[i] + (fl[i].startsWith("drill") ? "?mae=1" : "")); const r = await p.evaluate(page, [HYO, raw]); r.TW.forEach(x => TW.add(x.join(" ← ").replace(/ ← ([^←]*)$/, " …$1") + " " + fl[i])); twn += r.twn; r.out.forEach(o => rows.push([...o, fl[i].replace(".html", "")])); Object.entries(r.n).forEach(([k, v]) => { if (N[v] && N[v] !== k) col.add([N[v], k].sort().join(" = ")); N[v] = N[v] || k; }); } await p.close(); }));
  return { rows, col, TW, twn };
}
(async () => {
  await new Promise(r => srv.listen(0, r)); const U = "http://localhost:" + srv.address().port + "/";
  const b = await pw.chromium.launch(), arg = process.argv.slice(2), only = arg.filter(x => x[0] !== "-");
  const fl = fs.readdirSync(D).filter(f => f.endsWith(".html") && (only.length ? only.includes(f.replace(".html", "")) : /国姓爺\/g/.test(fs.readFileSync(D + "/" + f, "utf8"))));
  if (arg.includes("--write")) {  /* もとの判定で足りない言い方だけを hubkit.js の表に入れる */
    const f = D + "/hubkit.js", h = fs.readFileSync(f, "utf8"), put = t => fs.writeFileSync(f, h.replace(/\/\*IIKATA\*\/[\s\S]*?\/\*IIKATA-END\*\//, () => "/*IIKATA*/\n" + t + "    /*IIKATA-END*/"));
    put("");  /* 前の表を空にして、もとの判定だけで調べる */
    const S = {}; (await run(b, U, fl, true)).rows.forEach(([w, v, r, , , mk]) => { if (!v || (HYO[w] || []).every(x => x.replace(/^[~!?+]/, "").split("=")[0] !== v) || mk === "!") return;
      const x = HYO[w].find(x => x.replace(/^[~!?+]/, "").split("=")[0] === v), msg = x.split("=")[1];
      if (mk === "?" || mk === "+" ? true : mk === "~" ? (r === "×" || msg) : (r !== "○" && r !== "漢字で") || (!mk && /[・（(=＝／/]/.test(v))) (S[w] = S[w] || new Set()).add(x); });
    const K = Object.keys(S).sort();
    put(K.map(w => "    " + JSON.stringify(w) + ": " + JSON.stringify([...S[w]].sort().join("|"))).join(",\n") + "\n"); console.log("hubkit.js の表：", K.length, "語");
  }
  const { rows, col, TW, twn } = await run(b, U, fl, false); await b.close(); srv.close();
  const M = {}; rows.forEach(([w, v, r, q, ng, mk, f]) => { if (f === undefined) { f = mk; } const k = [w, v, r, ng].join("\t"); (M[k] = M[k] || { f: new Set(), q }).f.add(f); });
  const L = Object.entries(M).map(([k, m]) => [...k.split("\t"), [...m.f].join(" "), m.q]);
  const e = s => /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  fs.writeFileSync(__dirname + "/kekka.csv", "\ufeff答え,言い方,結果,ゲーム\n" + L.filter(x => x[1]).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0).map(x => [x[0], x[1], x[2], x[4]].map(e).join(",")).join("\n") + "\n");
  const bad = L.filter(x => x[3] === "★"), c = r => L.filter(x => x[1] && x[2] === r).length;
  console.log("ページ", fl.length, "／答え", new Set(L.map(x => x[0])).size, "／言い方", L.filter(x => x[1]).length, "（○", c("○"), "漢字で", c("漢字で"), "書き直し", c("書き直し"), "問題文の言葉", c("問題文の言葉"), "×", c("×") + "）／しるしどおりでない", bad.length);
  bad.forEach(x => console.log(x[2], x[0], "←", x[1], "［" + x[4].slice(0, 40) + "］", x[5].slice(0, 60)));
  console.log("2つ書き：", twn, "とおり／しるしどおりでない", TW.size); [...TW].slice(0, 60).forEach(x => console.log("  2つ書き", x));
  L.filter(x => x[2] === "問題文の言葉").forEach(x => console.log("問題文の言葉：", x[0], "←", x[1], "［" + x[4] + "］"));
  if (arg.includes("-v")) console.log("表にない答え：", [...new Set(L.filter(x => x[2] === "表なし").map(x => x[0]))].join("・"));
  console.log("同じと判定される答えの組：", [...col].join("／"));
})().catch(e => { console.error(e); process.exit(1); });
