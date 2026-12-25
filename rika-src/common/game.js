/* ===== 理科の問題ページ（共通）：window.UNIT と window.QUESTS（各単元の data.js）で動く =====
   鍵なし。どの単元からでも、ランダム10問で解ける（2026-12-13 木野さんの依頼）
   q.k があれば記録（HUB.log の q）は k を使う（同じ文の地図問題を区別する。社会・地理）
   記録：localStorage <UNIT.id>:プレイヤー名 {cleared:[全問正解した単元], best:{単元:最高正解数}} */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var who = ls("hub-player") || "";
  var GID = (window.UNIT && UNIT.id) || "rika-hito", SKEY = GID + ":" + who, PICK = 10;
  function load() { try { return JSON.parse(ls(SKEY) || "null") || { cleared: [], best: {} }; } catch (e) { return { cleared: [], best: {} }; } }
  function save(s) { ls(SKEY, JSON.stringify(s)); }
  window.RIKA_N = QUESTS.length;
  function show(v) { ["vMap", "vPlay", "vResult"].forEach(function (id) { $(id).hidden = id !== v; }); window.scrollTo(0, 0); }

  /* ---------- 一覧（鍵なし。どの単元もランダム10問。2026-12-13 木野さんの指定） ---------- */
  /* 稼げる問題の目印（hubkit.js）：きょう1回目で正解するとコインがもらえる問題の数 */
  function earnB(N) {
    try { var u = HUBKIT.rikaUnits(GID, QUESTS).filter(function (x) { return x.n === N; })[0]; return u ? HUBKIT.earnBadge(u.keys) : ""; } catch (e) { return ""; }
  }
  function drawMap() {
    var s = load();
    $("quests").innerHTML = QUESTS.map(function (Q) {
      var N = Q.n, n = Math.min(PICK, poolAll(Q).length), done = s.cleared.indexOf(N) >= 0;
      var best = s.best[N] != null ? '<span class="best">さいこう ' + s.best[N] + '／' + n + '</span>' : "";
      return '<li class="quest open' + (done ? " done" : "") + '"><div class="qn">' + N + '</div><div class="qb"><b>' + esc(Q.t) + '</b><p>' + esc(Q.d) + '（' + n + '問）</p>' + (done ? '<span class="badge">🏅 全問正解したことがある</span>' : "") + best + (earnB(N) ? '<div class="earnb">' + earnB(N) + '</div>' : "") + '</div>' +
        '<button type="button" class="go" data-q="' + N + '">挑戦する</button></li>';
    }).join("");
    show("vMap");
  }
  function poolAll(Q) {
    if (!Q.mix) return Q.qs;
    var all = Q.qs.slice();
    QUESTS.forEach(function (x) { if (x.n < Q.n && !x.mix) x.qs.forEach(function (q) { if (!q.tf) all.push(q); }); });
    return all;
  }
  $("quests").addEventListener("click", function (e) { var b = e.target.closest("[data-q]"); if (b) start(+b.dataset.q); });

  /* ---------- 出題 ---------- */
  var RUN = null;
  function poolOf(Q, k) {
    var all = poolAll(Q);
    if (!Q.mix) return shuffle(all).slice(0, PICK);
    /* まとめ：計算など自分の問題から2問＋ほかの単元から8問 */
    return shuffle(shuffle(Q.qs).slice(0, 2).concat(shuffle(all.slice(Q.qs.length)).slice(0, PICK - 2)));
  }
  /* pair が同じ問題はセットで出す（酸素がいちばん多い血管＝肺静脈／少ない血管＝肺動脈。2026-12-14 木野さんの指定） */
  function pairUp(sel, all) {
    sel = sel.slice();
    sel.forEach(function (q) {
      if (!q.pair) return;
      all.forEach(function (x) {
        if (x === q || x.pair !== q.pair || sel.indexOf(x) >= 0) return;
        for (var i = sel.length - 1; i >= 0; i--) if (!sel[i].pair) { sel[i] = x; return; }
      });
    });
    /* となりどうしに並べる */
    var out = [], used = [];
    sel.forEach(function (q) {
      if (used.indexOf(q) >= 0) return;
      out.push(q); used.push(q);
      if (q.pair) sel.forEach(function (x) { if (x !== q && x.pair === q.pair && used.indexOf(x) < 0) { out.push(x); used.push(x); } });
    });
    return out;
  }
  /* 選んだ10問を、年の古い順に出す（junban.js の表がある単元だけ。2026-12-25 木野さん） */
  function byYear(Q, sel) {
    var y = window.JUNBAN && JUNBAN.years(GID, String(Q.n)); if (!y) return sel;
    return JUNBAN.sort(sel, function (q) { return y[Q.qs.indexOf(q)]; });
  }
  function start(n, k) {
    var Q = QUESTS.filter(function (x) { return x.n === n; })[0]; if (!Q) return;
    RUN = { Q: Q, k: k, qs: byYear(Q, pairUp(poolOf(Q, k), poolAll(Q))).map(function (q) { return { d: q, miss: false }; }), i: 0, ok: 0 };
    window.__RUN = RUN;
    show("vPlay"); drawQ();
  }
  /* 一度でもまちがえた問題に、その問題の正答率を出す（hubkit.js）。HUB.log と同じ sec・q */
  function QR(sec, q, kind) { try { return window.HUBKIT && HUBKIT.qrate ? HUBKIT.qrate({ game: GID, sec: sec, q: q, kind: kind }) : ""; } catch (x) { return ""; } }
  function drawQ() {
    var it = RUN.qs[RUN.i], q = it.d;
    $("qQr").innerHTML = QR(RUN.Q.t, q.k || q.q, q.tf ? "正誤" : "");
    $("qNo").textContent = RUN.Q.t + "　" + (RUN.i + 1) + " ／ " + RUN.qs.length + " 問め";
    $("qBar").style.width = (RUN.i / RUN.qs.length * 100) + "%";
    var f = $("qFig");
    var fn = q.fig ? String(q.fig).split(":")[0] : "", fa = q.fig ? String(q.fig).split(":").slice(1).join(":") : "";
    if (fn && FIG[fn]) {
      f.innerHTML = FIG[fn](fa); f.hidden = false;
      [].forEach.call(f.querySelectorAll(".lb"), function (g) { if (q.hl && g.getAttribute("data-l") === q.hl) g.classList.add("hl"); });
    } else { f.innerHTML = ""; f.hidden = true; }
    $("qAsk").innerHTML = esc(q.q).replace(/（([ア-ン①-⑨A-F])）/g, '<span class="lbl">$1</span>');
    $("qHint").textContent = q.tf ? "あてはまるものを全部えらんでから「これで決定」をおそう" : "";
    it.done = false;
    if (q.tf) {
      it.order = shuffle(q.o.map(function (x, i) { return i; })); it.sel = [];
      $("qChoices").className = "choices tf";
      $("qChoices").innerHTML = it.order.map(function (i) { return '<button type="button" data-o="' + i + '"><span class="ck"></span>' + esc(q.o[i][0]) + '</button>'; }).join("");
      $("qDecide").hidden = false; $("qDecide").disabled = true;
    } else {
      var ch = shuffle([q.a].concat(q.w));
      if (/^[ア-ン①-⑨A-F]$/.test(q.a)) ch.sort();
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
    try { HUB.log({ sec: RUN.Q.t, q: q.k || q.q, ans: ans, ok: ok, correct: correct, kind: kind }); } catch (x) {}
    var fb = ok ? "⭕ せいかい！" : q.y ? "" : NGX + " 正しくは「" + esc(q.tf ? correct : q.a) + "」";   /* まちがいのときは、正解の選択肢に⭕がつくので解説だけ（2026-12-25 木野さん） */
    if (q.y) fb += '<div class="naze"><span class="nz">💡 ' + (ok ? "ポイント" : "なぜ？") + '</span>' + esc(q.y) + '</div>';
    $("qFb").innerHTML = fb; $("qFb").className = "fb " + (ok ? "ok" : q.y ? "kai" : "ng"); $("qFb").hidden = false;
    $("qNext").hidden = false; $("qNext").textContent = RUN.i === RUN.qs.length - 1 ? "結果を見る ▶" : "つぎの問題へ ▶";
    $("qNext").focus();
  }
  $("qNext").onclick = function () { RUN.i++; if (RUN.i >= RUN.qs.length) end(); else drawQ(); };

  /* ---------- 結果 ---------- */
  function end() {
    var s = load(), n = RUN.ok, all = RUN.qs.length, clear = n === all, N = RUN.Q.n;
    s.best[N] = Math.max(s.best[N] || 0, n);
    if (clear && all >= Math.min(PICK, poolAll(RUN.Q).length) && s.cleared.indexOf(N) < 0) s.cleared.push(N);
    save(s);
    try { HUB.mark(clear ? "ステージクリア" : "ステージ終了", { sec: RUN.Q.t, note: n + "/" + all }); } catch (x) {}
    var miss = RUN.qs.filter(function (x) { return x.miss; });
    $("rBody").innerHTML = (clear
      ? '<div class="res win"><div class="big">🏅</div><h2>全問正解！</h2><p>' + esc(RUN.Q.t) + 'の' + all + '問、ぜんぶ正解だよ。</p></div>'
      : '<div class="res"><div class="big">' + n + '<small>／' + all + '</small></div><h2>' + esc(RUN.Q.t) + '</h2><p>まちがえたところを見直して、もう一度やってみよう。</p></div>') +
      (miss.length ? '<h3 class="mh">まちがえた問題</h3><ul class="miss">' + miss.map(function (x) {
        var q = x.d, a = q.tf ? q.o.filter(function (o) { return o[1]; }).map(function (o) { return o[0]; }).join("／") : q.a;
        return '<li><p>' + esc(q.q) + '</p><b>' + esc(a) + '</b>' + (q.y ? '<span>' + esc(q.y) + '</span>' : "") + '</li>';
      }).join("") + '</ul>' : "") +
      '<div class="rbtn"><button type="button" class="go" id="rAgain">もう一度挑戦する</button><button type="button" class="ghost" id="rMap">単元の一覧へ</button></div>';
    show("vResult");
    var Q = RUN.Q;
    $("rAgain").onclick = function () { start(Q.n); };
    $("rMap").onclick = drawMap;
  }
  drawMap();
})();
