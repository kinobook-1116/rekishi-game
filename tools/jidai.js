/* 問題文のはじめに足す時代の言葉の表を作る（2026-12-25 木野さん「何時代なのか、何世紀なのか、がわかるような問題文になってないと困る」）。
     node tools/jidai.js
   もとは tools/jidai.txt（# ゲーム > 「足す言葉｜問題文」。足さないと決めた問題は「-｜問題文」）。これから jidai.js（問題文は入らない）を書く。
   ・tools/bump.sh がいっしょに走らせる。時代のわかる言葉がなく、表にもない問題（足した・直した問題）には、その時代の名前が自動で入り、一覧が出る。文がつながるか・答えのヒントにならないかを読んで、おかしければ txt を直してもう一度走らせる
   ・時代の名前を足すと答えがわかる問題は、世紀で書くか「-」にする
   ・時代の名前では広すぎるときは、為政者の名前で「徳川綱吉のころ、」と書いてよい（同日 木野さん「為政者の名前でもいいからね？」）。その名前が、問題文・選択肢・同じステージのほかの問題の答えに出るときは使わない
   ・写真の問題・ならべかえ・🔥難問・「年とできごと」は対象にしない（まぜて出ない、または時代が答えのヒントになる） */
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, ".."), TXT = path.join(__dirname, "jidai.txt"), JS = path.join(ROOT, "jidai.js");
const win = {}; new Function("window", fs.readFileSync(JS, "utf8"))(win); const J = win.JIDAI;
const SRC = eval(/const SRC=(\[[\s\S]*?\]);/.exec(fs.readFileSync(path.join(ROOT, "sougou.html"), "utf8"))[1]);
/* 時代がわかる言葉。これが問題文にあれば、足さなくてよい */
const KNOWN = /時代|世紀|(?<![約そ])(?<!\d)\d{3,4}年(?!間|以上|あまり|ほど|近く|にわた|続い|つづ|も|の歴史)|聖徳太子|信長|秀吉|家康|頼朝|義満|義政|尊氏|後醍醐|ペリー|卑弥呼|元寇|モンゴル|道長|清盛|聖武天皇|桓武天皇|天武天皇|天智天皇|中大兄|持統|蘇我|北条(時宗|泰時|政子)|吉宗|綱吉|家光|定信|忠邦|田沼|井伊直弼|西郷|大久保利通|伊藤博文|明治|大正|昭和|太平洋戦争|日中戦争|日露戦争|日清戦争|第[一二]次世界大戦|関東大震災|応仁の乱|関ヶ原|承久の乱|戊辰戦争|邪馬台国|縄文|弥生|ヤマト政権|古墳|鎌倉幕府|室町幕府|江戸幕府|平安京|平城京|GHQ|戦後|ザビエル|鎖国|開国|元禄|化政|享保|寛政|天保|幕末|ポツダム|高度経済成長|戦国|桃山|飛鳥|天平/;
/* 自動で入れる言葉 */
const ERA = { genshi: "原始・古墳時代", asuka: "飛鳥時代", nara: "奈良時代", heian: "平安時代", kamakura: "鎌倉時代", muromachi: "室町時代", azuchi: "戦国〜安土桃山時代", edo1: "江戸時代", edo2: "江戸時代", bakumatsu: "江戸時代の終わりごろ", meiji: "明治時代", taisho: "大正時代", showa1: "昭和の戦争の時代", showa2: "戦後" };
const SKIP = /^(写真で|🔥|絵を見て|名画・)|年とできごと/;
function stagesOf(f) {
  const h = fs.readFileSync(path.join(ROOT, f), "utf8"), b = h.indexOf("\nconst APP = "), e = h.indexOf("\nconst ICON=");
  if (!/^drill-/.test(f)) return new Function("window", h.slice(b, e).replace(/<\/script>\s*<script>/g, "\n") + "\n;return APP")({}).stages;
  const j = b + "\nconst APP = ".length; for (let k = h.indexOf("}", j); k > 0; k = h.indexOf("}\n", k + 1)) { try { return JSON.parse(h.slice(j, k + 1)).stages; } catch (x) { } }
  const k = h.indexOf("};\n", j); return JSON.parse(h.slice(j, k + 1)).stages;
}
const W = new Map(); let bad = 0;
fs.readFileSync(TXT, "utf8").split("\n").forEach(l => { const k = l.indexOf("｜"); if (k > 0 && !l.startsWith("# ")) W.set(l.slice(k + 1), l.slice(0, k)); });
const out = {}, txt = [], seen = new Set(), H = new Map(); let n = 0;
SRC.forEach(([f, era]) => {
  txt.push("# " + f.replace(".html", ""));
  stagesOf(f).forEach(st => {
    if (st.type === "order" || SKIP.test(st.name)) return;
    (st.qs || st.items || st.pairs || []).forEach(q => {
      if (q.off || q.img || Array.isArray(q) && st.type === "sort" && q[4]) return;
      const k = J.key(st, q); if (seen.has(k)) return; seen.add(k);
      let w = W.get(k); W.delete(k);
      if (w == null) { if (KNOWN.test(k) || !/^(pick|type|tf|map)$/.test(st.type)) return;
        w = ERA[era] + (st.type === "type" && !q.cloze && !q.q ? "のこと。" : /^どっちが先/.test(k) ? "のできごとで、" : /^[^、。]{2,24}(について|の特色として|の説明として|の理由として)/.test(k) ? "の" : "、");
        console.log("・自動で足した（読んで確かめる）：", f, st.name, "｜", w + k.slice(0, 60)); }
      txt.push(w + "｜" + k); if (w === "-") return;
      const h = J.hash(k); if (H.has(h)) { console.log("× 印がぶつかった：", k, H.get(h)); bad++; } H.set(h, k);
      out[w] = (out[w] || "") + h; n++;
    });
  });
});
W.forEach((w, k) => console.log("・問題がなくなった（表から消した）：", w, k.slice(0, 60)));
fs.writeFileSync(TXT, txt.join("\n") + "\n");
fs.writeFileSync(JS, fs.readFileSync(JS, "utf8").replace(/\/\*表\*\/[\s\S]*?\/\*表おわり\*\//, () => "/*表*/" + JSON.stringify(out).replace(/","/g, '",\n"') + "/*表おわり*/"));
console.log(`jidai.js：${n}問に時代の言葉を足した（${Object.keys(out).length}通り）`); if (bad) process.exitCode = 1;
