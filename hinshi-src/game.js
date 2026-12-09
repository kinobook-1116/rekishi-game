/* ===== 品詞クエスト =====
   クエスト1「品詞分類表の道」：単語を分類表のとおりに分けて、最後に何詞か4択。10問全問正解でクリア */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var who = ls("hub-player") || "";
  var SKEY = "hinshi-quest:" + who;
  function load() { try { return JSON.parse(ls(SKEY) || "null") || { cleared: [], best: {} }; } catch (e) { return { cleared: [], best: {} }; } }
  function save(s) { ls(SKEY, JSON.stringify(s)); }

  /* ---------- 単語（WORDS は {品詞: [[文, 単語, 言い切り], ...]}） ---------- */
  var HS = ["動詞", "形容詞", "形容動詞", "名詞", "副詞", "連体詞", "接続詞", "感動詞", "助動詞", "助詞"];
  /* 分類表の道すじ */
  var ROUTE = {
    "動詞": ["自立語", "活用がある", "ウ段の音で終わる"],
    "形容詞": ["自立語", "活用がある", "「い」で終わる"],
    "形容動詞": ["自立語", "活用がある", "「だ」で終わる"],
    "名詞": ["自立語", "活用がない", "主語になる"],
    "副詞": ["自立語", "活用がない", "主語にならない", "修飾語になる", "主に用言を修飾する"],
    "連体詞": ["自立語", "活用がない", "主語にならない", "修飾語になる", "体言だけを修飾する"],
    "接続詞": ["自立語", "活用がない", "主語にならない", "接続語になる"],
    "感動詞": ["自立語", "活用がない", "主語にならない", "独立語になる"],
    "助動詞": ["付属語", "活用がある"],
    "助詞": ["付属語", "活用がない"]
  };
  var WHY = {
    "動詞": "動作・作用・存在を表す。言い切りの形がウ段の音（例：走る・読む）で終わる用言。",
    "形容詞": "性質・状態を表す。言い切りの形が「い」（例：楽しい・高い）で終わる用言。",
    "形容動詞": "性質・状態を表す。言い切りの形が「だ」（例：静かだ・元気だ）で終わる用言。",
    "名詞": "ものやことがらの名前。「が」「は」をつけると主語になれる（体言）。",
    "副詞": "動きの様子や程度を表し、主に用言（動詞・形容詞・形容動詞）をくわしくする。",
    "連体詞": "体言（名詞）だけをくわしくする。活用しない。",
    "接続詞": "語と語、文と文などをつなぐ。",
    "感動詞": "感動・呼びかけ・応答・あいさつなど。ふつう文の初めにあって、独立語になる。",
    "助動詞": "ほかの単語のあとについて意味をそえる。付属語で、活用がある。",
    "助詞": "ほかの単語のあとについて、語と語の関係を示したり意味をそえたりする。付属語で、活用がない。"
  };
  var STEPS = {
    jf: { ask: "自立語？ それとも 付属語？", hint: "それだけで意味がわかって文節をつくれる → 自立語", ch: ["自立語", "付属語"], step: "自立語か付属語か" },
    kt: { ask: "活用はある？", hint: "あとに続く言葉によって、単語の終わりの形が変わる → 活用がある", ch: ["活用がある", "活用がない"], step: "活用があるか" },
    yg: { ask: "言い切りの形は、どれで終わる？", hint: "「。」で終わる形（言い切りの形）にして考えよう", ch: ["ウ段の音で終わる", "「い」で終わる", "「だ」で終わる"], step: "言い切りの形" },
    sg: { ask: "主語になれる？", hint: "「が」「は」をつけて主語にできる単語（体言）かどうか", ch: ["主語になる", "主語にならない"], step: "主語になれるか" },
    yk: { ask: "主語にならないなら、文の中でどんな役目になる？", hint: "くわしくする／つなぐ／ほかと関係なく独立している", ch: ["修飾語になる", "接続語になる", "独立語になる"], step: "文の中での役目" },
    sy: { ask: "何をくわしくする（修飾する）？", hint: "動詞・形容詞・形容動詞が用言、名詞が体言", ch: ["主に用言を修飾する", "体言だけを修飾する"], step: "何を修飾するか" }
  };
  function stepsFor(h) {
    var r = ROUTE[h], out = [["jf", r[0]], ["kt", r[1]]];
    if (r[0] === "自立語") {
      if (r[1] === "活用がある") out.push(["yg", r[2]]);
      else { out.push(["sg", r[2]]); if (r[3]) out.push(["yk", r[3]]); if (r[4]) out.push(["sy", r[4]]); }
    }
    out.push(["hs", h]);
    return out;
  }
  var GROUP = { "動詞": "y", "形容詞": "y", "形容動詞": "y", "名詞": "n", "副詞": "n", "連体詞": "n", "接続詞": "n", "感動詞": "n", "助動詞": "f", "助詞": "f" };
  function hsChoices(h) {
    var same = shuffle(HS.filter(function (x) { return x !== h && GROUP[x] === GROUP[h]; }));
    var other = shuffle(HS.filter(function (x) { return x !== h && GROUP[x] !== GROUP[h]; }));
    return shuffle([h].concat(same.concat(other).slice(0, 3)));
  }

  /* ---------- クエストの一覧 ---------- */
  var QUESTS = [
    { n: 1, t: "品詞分類表の道", d: "単語を分類表のとおりに分けて、何詞かを当てよう（10問・全問正解でクリア）", ready: 1 },
    { n: 2, t: "名詞", d: "普通名詞・固有名詞・数詞・代名詞・形式名詞" },
    { n: 3, t: "動詞", d: "活用・自動詞と他動詞・可能動詞" },
    { n: 4, t: "形容詞・形容動詞", d: "「ない」と「だ」の見分け方" },
    { n: 5, t: "副詞・連体詞", d: "呼応の副詞・まぎらわしい連体詞" },
    { n: 6, t: "接続詞・感動詞", d: "接続詞のはたらき（順接・逆接など）" },
    { n: 7, t: "助動詞①", d: "れる・られる／う・よう／た／ない" },
    { n: 8, t: "助動詞②", d: "そうだ／ようだ／らしい" },
    { n: 9, t: "助詞①", d: "の／が／さえ" },
    { n: 10, t: "助詞②", d: "と／で" }
  ];
  window.HINSHI_N = QUESTS.length;
  function show(v) { ["vMap", "vPlay", "vResult"].forEach(function (id) { $(id).hidden = id !== v; }); window.scrollTo(0, 0); }

  function drawMap() {
    var s = load();
    $("quests").innerHTML = QUESTS.map(function (q) {
      var done = s.cleared.indexOf(q.n) >= 0;
      var open = q.n === 1 || s.cleared.indexOf(q.n - 1) >= 0;
      var cls = done ? "done" : open && q.ready ? "open" : "lock";
      var badge = done ? "🏅 クリア" : !open ? "🔒 前のクエストをクリアすると開く" : q.ready ? "▶ 挑戦できる" : "🛠️ じゅんび中";
      var btn = open && q.ready ? '<button type="button" class="go" data-q="' + q.n + '">' + (done ? "もう一度" : "挑戦する") + '</button>' : "";
      var best = s.best[q.n] != null ? '<span class="best">さいこう ' + s.best[q.n] + '／10</span>' : "";
      return '<li class="quest ' + cls + '"><div class="qn">' + q.n + '</div><div class="qb"><b>' + esc(q.t) + '</b><p>' + esc(q.d) + '</p><span class="badge">' + badge + '</span>' + best + '</div>' + btn + '</li>';
    }).join("");
    show("vMap");
  }
  $("quests").addEventListener("click", function (e) { var b = e.target.closest("[data-q]"); if (b) start(+b.dataset.q); });

  /* 分類表 */
  $("table").innerHTML = '<div class="tbl">' +
    '<div class="tc"><b>自立語</b><div class="tc2"><b>活用がある（用言）</b><span>ウ段の音で終わる … <em>動詞</em></span><span>「い」で終わる … <em>形容詞</em></span><span>「だ」で終わる … <em>形容動詞</em></span></div>' +
    '<div class="tc2"><b>活用がない</b><span>主語になる（体言） … <em>名詞</em></span><span>修飾語になる：主に用言を修飾 … <em>副詞</em></span><span>修飾語になる：体言を修飾 … <em>連体詞</em></span><span>接続語になる … <em>接続詞</em></span><span>独立語になる … <em>感動詞</em></span></div></div>' +
    '<div class="tc"><b>付属語</b><div class="tc2"><span>活用がある … <em>助動詞</em></span><span>活用がない … <em>助詞</em></span></div></div></div>';
  $("btnTable").onclick = function () { var t = $("table"); t.hidden = !t.hidden; this.textContent = t.hidden ? "📋 品詞分類表を見る" : "📋 分類表をとじる"; };

  /* ---------- クエスト1 ---------- */
  var SEC = "品詞分類表の道", RUN = null;
  var recent = [];
  try { recent = JSON.parse(ls("hinshi-recent:" + who) || "[]") || []; } catch (e) {}
  function pickWord(h) {
    var all = WORDS[h], pool = all.filter(function (w) { return recent.indexOf(w[0]) < 0; });
    if (!pool.length) pool = all;
    var w = pool[Math.floor(Math.random() * pool.length)];
    recent.push(w[0]); if (recent.length > 120) recent = recent.slice(-120);
    return w;
  }
  function start(n) {
    if (n !== 1) return;
    var qs = shuffle(HS).map(function (h) { var w = pickWord(h); return { h: h, s: w[0], w: w[1], base: w[2], steps: stepsFor(h), miss: false }; });
    ls("hinshi-recent:" + who, JSON.stringify(recent));
    RUN = { qs: qs, i: 0, k: 0, ok: 0 }; window.__RUN = RUN;
    show("vPlay"); drawQ();
  }
  function plain(s) { return s.replace(/[{}]/g, ""); }
  function drawQ() {
    var q = RUN.qs[RUN.i], st = q.steps[RUN.k];
    $("qNo").textContent = "クエスト1　" + (RUN.i + 1) + " ／ " + RUN.qs.length + " 問め";
    $("qLife").textContent = "正解 " + RUN.ok;
    $("qBar").style.width = (RUN.i / RUN.qs.length * 100) + "%";
    $("qSent").innerHTML = esc(q.s).replace(/\{(.+?)\}/, '<mark>$1</mark>');
    $("qWord").textContent = "「" + q.w + "」";
    $("qPath").innerHTML = q.steps.slice(0, RUN.k).map(function (x) { return '<span>' + esc(x[1]) + '</span>'; }).join('<i>→</i>');
    var def = st[0] === "hs" ? { ask: "つまり、何詞？", hint: "ここまでの分類から考えよう", ch: hsChoices(q.h), step: "何詞か" } : STEPS[st[0]];
    q.cur = def;
    $("qAsk").textContent = def.ask;
    $("qHint").textContent = def.hint;
    $("qChoices").className = "choices" + (def.ch.length === 4 ? " c4" : def.ch.length === 3 ? " c3" : "");
    $("qChoices").innerHTML = def.ch.map(function (c) { return '<button type="button" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join("");
    $("qFb").hidden = true; $("qNext").hidden = true;
  }
  $("qChoices").addEventListener("click", function (e) {
    var b = e.target.closest("[data-c]"); if (!b || b.disabled) return;
    var q = RUN.qs[RUN.i], st = q.steps[RUN.k], ans = b.dataset.c, ok = ans === st[1];
    [].forEach.call($("qChoices").children, function (x) { x.disabled = true; if (x.dataset.c === st[1]) x.classList.add("right"); });
    if (!ok) { b.classList.add("wrong"); q.miss = true; }
    try { HUB.log({ sec: SEC, q: q.w + "（" + plain(q.s) + "）", step: q.cur.step, ans: ans, ok: ok, correct: st[1], kind: "選択" }); } catch (x) {}
    var last = RUN.k === q.steps.length - 1;
    var fb = ok ? "⭕ せいかい！" : "❌ 正しくは「" + st[1] + "」";
    if (st[0] === "yg" && q.base) fb += '<br><span class="sub">言い切りの形は「' + esc(q.base) + '」</span>';
    if (last) fb += '<div class="why"><b>' + esc(q.h) + '</b>：' + esc(WHY[q.h]) + '<br><span class="sub">分類：' + q.steps.slice(0, -1).map(function (x) { return esc(x[1]); }).join(" → ") + ' → ' + esc(q.h) + '</span></div>';
    $("qFb").innerHTML = fb; $("qFb").className = "fb " + (ok ? "ok" : "ng"); $("qFb").hidden = false;
    if (last && !q.miss) RUN.ok++;
    $("qLife").textContent = "正解 " + RUN.ok;
    if (ok && !last) { var tok = RUN; var ti = RUN.i, tk = RUN.k; setTimeout(function () { if (RUN !== tok || RUN.i !== ti || RUN.k !== tk) return; RUN.k++; drawQ(); }, 650); return; }
    $("qNext").hidden = false; $("qNext").textContent = last ? (RUN.i === RUN.qs.length - 1 ? "結果を見る ▶" : "つぎの単語へ ▶") : "つづける ▶";
    $("qNext").focus();
  });
  $("qNext").onclick = function () {
    var q = RUN.qs[RUN.i];
    if (RUN.k < q.steps.length - 1) { RUN.k++; drawQ(); return; }
    RUN.i++; RUN.k = 0;
    if (RUN.i >= RUN.qs.length) { window.stageEnd(); return; }
    drawQ();
  };
  window.stageEnd = function () {
    var s = load(), n = RUN.ok, all = RUN.qs.length, clear = n === all;
    s.best[1] = Math.max(s.best[1] || 0, n);
    var first = clear && s.cleared.indexOf(1) < 0;
    if (clear && s.cleared.indexOf(1) < 0) s.cleared.push(1);
    save(s);
    try { HUB.mark(clear ? "ステージクリア" : "ステージ終了", { sec: SEC, note: n + "/" + all }); } catch (x) {}
    var miss = RUN.qs.filter(function (q) { return q.miss; });
    $("rBody").innerHTML = (clear
      ? '<div class="res win"><div class="big">🏅</div><h2>クエスト1 クリア！</h2><p>' + all + '問ぜんぶ正解。分類表の道を歩ききったね！' + (first ? "<br>つぎのクエストの鍵が開いたよ。" : "") + '</p></div>'
      : '<div class="res"><div class="big">' + n + '<small>／' + all + '</small></div><h2>あと ' + (all - n) + '問！</h2><p>全問正解でクリアだよ。毎回ちがう単語が出るから、もう一度挑戦しよう。</p></div>') +
      (miss.length ? '<h3 class="mh">まちがえた単語</h3><ul class="miss">' + miss.map(function (q) {
        return '<li><p>' + esc(q.s).replace(/\{(.+?)\}/, '<mark>$1</mark>') + '</p><b>' + esc(q.w) + ' … ' + esc(q.h) + '</b><span>' + q.steps.slice(0, -1).map(function (x) { return esc(x[1]); }).join(" → ") + '</span></li>';
      }).join("") + '</ul>' : "") +
      '<div class="rbtn"><button type="button" class="go" id="rAgain">もう一度挑戦する</button><button type="button" class="ghost" id="rMap">クエストの一覧へ</button></div>';
    show("vResult");
    $("rAgain").onclick = function () { start(1); };
    $("rMap").onclick = drawMap;
  };
  drawMap();
  if (window.CATS && CATS.auto) {}
})();
