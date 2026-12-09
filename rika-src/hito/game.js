/* ===== 理科クエスト：ヒトのからだ「呼吸・血液の循環」 =====
   クエストを全問正解でクリアすると、つぎのクエストの鍵が開く（品詞クエストと同じしくみ）
   進みぐあい：localStorage rika-hito:プレイヤー名 {cleared:[], best:{}} */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var who = ls("hub-player") || "";
  var SKEY = "rika-hito:" + who, PICK = 10;
  function load() { try { return JSON.parse(ls(SKEY) || "null") || { cleared: [], best: {} }; } catch (e) { return { cleared: [], best: {} }; } }
  function save(s) { ls(SKEY, JSON.stringify(s)); }
  window.RIKA_N = QUESTS.length;
  function show(v) { ["vMap", "vPlay", "vResult"].forEach(function (id) { $(id).hidden = id !== v; }); window.scrollTo(0, 0); }

  /* ---------- 一覧 ---------- */
  function drawMap() {
    var s = load();
    $("quests").innerHTML = QUESTS.map(function (q) {
      var done = s.cleared.indexOf(q.n) >= 0, open = q.n === 1 || s.cleared.indexOf(q.n - 1) >= 0;
      var cls = done ? "done" : open ? "open" : "lock";
      var badge = done ? "🏅 クリア" : open ? "▶ 挑戦できる" : "🔒 前のクエストをクリアすると開く";
      var btn = open ? '<button type="button" class="go" data-q="' + q.n + '">' + (done ? "もう一度" : "挑戦する") + '</button>' : "";
      var best = s.best[q.n] != null ? '<span class="best">さいこう ' + s.best[q.n] + '／' + count(q) + '</span>' : "";
      return '<li class="quest ' + cls + '"><div class="qn">' + q.n + '</div><div class="qb"><b>' + esc(q.t) + '</b><p>' + esc(q.d) + '（' + count(q) + '問・全問正解でクリア）</p><span class="badge">' + badge + '</span>' + best + '</div>' + btn + '</li>';
    }).join("");
    show("vMap");
  }
  function count(q) { return q.mix ? PICK : Math.min(PICK, q.qs.length); }
  $("quests").addEventListener("click", function (e) { var b = e.target.closest("[data-q]"); if (b) start(+b.dataset.q); });

  /* ---------- 出題 ---------- */
  var RUN = null;
  function poolOf(Q) {
    if (!Q.mix) return shuffle(Q.qs).slice(0, PICK);
    /* まとめ：計算など自分の問題から2問＋クエスト1〜5の4択・図から8問 */
    var others = [];
    QUESTS.forEach(function (x) { if (x.n < Q.n && !x.mix) x.qs.forEach(function (q) { if (!q.tf) others.push(q); }); });
    return shuffle(shuffle(Q.qs).slice(0, 2).concat(shuffle(others).slice(0, PICK - 2)));
  }
  function start(n) {
    var Q = QUESTS.filter(function (x) { return x.n === n; })[0]; if (!Q) return;
    RUN = { Q: Q, qs: poolOf(Q).map(function (q) { return { d: q, miss: false }; }), i: 0, ok: 0 };
    window.__RUN = RUN;
    show("vPlay"); drawQ();
  }
  function drawQ() {
    var it = RUN.qs[RUN.i], q = it.d;
    $("qNo").textContent = "クエスト" + RUN.Q.n + "　" + (RUN.i + 1) + " ／ " + RUN.qs.length + " 問め";
    $("qLife").textContent = "正解 " + RUN.ok;
    $("qBar").style.width = (RUN.i / RUN.qs.length * 100) + "%";
    var f = $("qFig");
    if (q.fig && FIG[q.fig]) {
      f.innerHTML = FIG[q.fig](); f.hidden = false;
      [].forEach.call(f.querySelectorAll(".lb"), function (g) { if (q.hl && g.getAttribute("data-l") === q.hl) g.classList.add("hl"); });
    } else { f.innerHTML = ""; f.hidden = true; }
    $("qAsk").innerHTML = esc(q.q).replace(/（([ア-ン①-④A-C])）/g, '<span class="lbl">$1</span>');
    $("qHint").textContent = q.tf ? "あてはまるものを全部えらんでから「これで決定」をおそう" : "";
    it.done = false;
    if (q.tf) {
      it.order = shuffle(q.o.map(function (x, i) { return i; })); it.sel = [];
      $("qChoices").className = "choices tf";
      $("qChoices").innerHTML = it.order.map(function (i) { return '<button type="button" data-o="' + i + '"><span class="ck"></span>' + esc(q.o[i][0]) + '</button>'; }).join("");
      $("qDecide").hidden = false; $("qDecide").disabled = true;
    } else {
      var ch = shuffle([q.a].concat(q.w));
      if (/^[ア-ン①-④A-C]$/.test(q.a)) ch.sort();
      $("qChoices").className = "choices" + (ch.length === 2 ? "" : ch.some(function (c) { return c.length > 9; }) ? " c1" : "");
      $("qChoices").innerHTML = ch.map(function (c) { return '<button type="button" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join("");
      $("qDecide").hidden = true;
    }
    $("qFb").hidden = true; $("qNext").hidden = true;
  }
  function need(q) { return q.o.filter(function (x) { return x[1]; }).length; }
  $("qChoices").addEventListener("click", function (e) {
    var it = RUN.qs[RUN.i], q = it.d; if (it.done) return;
    if (q.tf) {
      var o = e.target.closest("[data-o]"); if (!o) return;
      var i = +o.dataset.o, k = it.sel.indexOf(i);
      if (k >= 0) it.sel.splice(k, 1); else it.sel.push(i);
      o.classList.toggle("sel", k < 0);
      $("qDecide").disabled = it.sel.length === 0;
      return;
    }
    var b = e.target.closest("[data-c]"); if (!b) return;
    var ans = b.dataset.c, ok = ans === q.a;
    [].forEach.call($("qChoices").children, function (x) { x.disabled = true; if (x.dataset.c === q.a) x.classList.add("right"); });
    if (!ok) b.classList.add("wrong");
    finish(it, ok, ans, q.a, "選択");
  });
  $("qDecide").onclick = function () {
    var it = RUN.qs[RUN.i], q = it.d; if (it.done || !it.sel.length) return;
    var good = q.o.map(function (x, i) { return x[1] ? i : -1; }).filter(function (i) { return i >= 0; });
    var ok = it.sel.length === good.length && good.every(function (i) { return it.sel.indexOf(i) >= 0; });
    [].forEach.call($("qChoices").children, function (x) {
      var i = +x.dataset.o; x.disabled = true;
      if (q.o[i][1]) x.classList.add("right"); else if (it.sel.indexOf(i) >= 0) x.classList.add("wrong");
    });
    $("qDecide").hidden = true;
    var txt = function (arr) { return arr.map(function (i) { return q.o[i][0]; }).join("／"); };
    finish(it, ok, txt(it.sel), txt(good), "正誤");
  };
  function finish(it, ok, ans, correct, kind) {
    var q = it.d; it.done = true;
    if (!ok) it.miss = true; else RUN.ok++;
    try { HUB.log({ sec: RUN.Q.t, q: q.q, ans: ans, ok: ok, correct: correct, kind: kind }); } catch (x) {}
    var fb = ok ? "⭕ せいかい！" : "❌ 正しくは「" + esc(q.tf ? correct : q.a) + "」";
    if (q.y) fb += '<div class="naze"><span class="nz">💡 ' + (ok ? "ポイント" : "なぜ？") + '</span>' + esc(q.y) + '</div>';
    $("qFb").innerHTML = fb; $("qFb").className = "fb " + (ok ? "ok" : "ng"); $("qFb").hidden = false;
    $("qLife").textContent = "正解 " + RUN.ok;
    $("qNext").hidden = false; $("qNext").textContent = RUN.i === RUN.qs.length - 1 ? "結果を見る ▶" : "つぎの問題へ ▶";
    $("qNext").focus();
  }
  $("qNext").onclick = function () { RUN.i++; if (RUN.i >= RUN.qs.length) end(); else drawQ(); };

  /* ---------- 結果 ---------- */
  function end() {
    var s = load(), n = RUN.ok, all = RUN.qs.length, clear = n === all, N = RUN.Q.n;
    s.best[N] = Math.max(s.best[N] || 0, n);
    var first = clear && s.cleared.indexOf(N) < 0;
    if (first) s.cleared.push(N);
    save(s);
    try { HUB.mark(clear ? "ステージクリア" : "ステージ終了", { sec: RUN.Q.t, note: n + "/" + all }); } catch (x) {}
    var miss = RUN.qs.filter(function (x) { return x.miss; });
    var last = N === QUESTS.length;
    $("rBody").innerHTML = (clear
      ? '<div class="res win"><div class="big">🏅</div><h2>クエスト' + N + ' クリア！</h2><p>' + all + '問ぜんぶ正解！' + (first && !last ? "<br>つぎのクエストの鍵が開いたよ。" : "") + (first && last ? "<br>「呼吸・血液の循環」のクエストをぜんぶクリアしたね！" : "") + '</p></div>'
      : '<div class="res"><div class="big">' + n + '<small>／' + all + '</small></div><h2>あと ' + (all - n) + '問！</h2><p>全問正解でクリアだよ。まちがえたところを見直して、もう一度挑戦しよう。</p></div>') +
      (miss.length ? '<h3 class="mh">まちがえた問題</h3><ul class="miss">' + miss.map(function (x) {
        var q = x.d, a = q.tf ? q.o.filter(function (o) { return o[1]; }).map(function (o) { return o[0]; }).join("／") : q.a;
        return '<li><p>' + esc(q.q) + '</p><b>' + esc(a) + '</b>' + (q.y ? '<span>' + esc(q.y) + '</span>' : "") + '</li>';
      }).join("") + '</ul>' : "") +
      '<div class="rbtn">' + (clear && !last ? '<button type="button" class="go" id="rNext">つぎのクエストへ ▶</button>' : "") +
      '<button type="button" class="' + (clear && !last ? "ghost" : "go") + '" id="rAgain">もう一度挑戦する</button><button type="button" class="ghost" id="rMap">クエストの一覧へ</button></div>';
    show("vResult");
    $("rAgain").onclick = function () { start(N); };
    $("rMap").onclick = drawMap;
    if ($("rNext")) $("rNext").onclick = function () { start(N + 1); };
  }
  drawMap();
})();
