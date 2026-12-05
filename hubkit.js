/* 歴史ゲーム館の共通道具：復習の記録とブックマーク（辞書）
   - buddy.js の onAnswer から HUBKIT.onAnswer(r) が呼ばれる（全ゲーム共通）
   - 記録はこの端末の localStorage（プレイヤーごと）
     hub-review:<名前>  … 問題ごとの成績 {key: {g,t,sec,q,step,c,n,miss,fn,fmiss,lastFirst,at}}
     hub-bm:<名前>      … ブックマーク [{w,n,t,sec,at}]
   - どのページにも左下に📖ボタン。☆は答えのあとの説明の横に出る */
window.HUBKIT = (function () {
  function ls(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; }
  }
  function player() { return ls("hub-player") || ""; }
  function jget(k, d) { try { return JSON.parse(ls(k) || "null") || d; } catch (e) { return d; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function key(r) { return [r.game, r.sec, r.q, r.step || ""].join("|"); }

  /* ---------- 復習の記録 ---------- */
  function revKey() { return "hub-review:" + player(); }
  function loadRev() { return jget(revKey(), {}); }
  function saveRev(o) {
    var ks = Object.keys(o);
    if (ks.length > 3000) { ks.sort(function (a, b) { return (o[a].at || 0) - (o[b].at || 0); }); ks.slice(0, ks.length - 3000).forEach(function (k) { delete o[k]; }); }
    ls(revKey(), JSON.stringify(o));
  }
  var recent = [];
  /* 覚える言葉にするもの：仕分けは仕分けた言葉（グループ名は説明に）、ペアは「左 ― 右」、ほかは正解 */
  function termOf(r) {
    if (!r.correct) return null;
    if (r.kind === "仕分け") { var it = String(r.q).replace(/^[^：]*：/, ""); return { w: it, pre: "【" + r.correct + "】" }; }
    if (r.kind === "ペア") return { w: r.q + " ― " + r.correct, pre: "" };
    return { w: r.correct, pre: "" };
  }
  function onAnswer(r) {
    if (!r || r.ev !== "回答" || (r.ok !== "○" && r.ok !== "×") || !player()) return;
    var o = loadRev(), k = key(r), x = o[k] || { g: r.game, t: r.title, sec: r.sec, q: r.q, step: r.step || "", n: 0, miss: 0, fn: 0, fmiss: 0 };
    x.c = r.correct; x.t = r.title; x.n++; if (r.ok === "×") x.miss++;
    if (r.tryNo === 1) { x.fn++; if (r.ok === "×") x.fmiss++; x.lastFirst = r.ok; }
    x.at = Date.now();
    o[k] = x; saveRev(o);
    var tm = termOf(r);
    if (tm) {
      recent = recent.filter(function (a) { return a.w !== tm.w; });
      recent.unshift({ w: tm.w, n: tm.pre, t: r.title, sec: r.sec, q: r.q });
      recent = recent.slice(0, 12);
      setTimeout(function () { addStar(r, tm, r.ok !== "○"); }, 80);
    }
  }
  /* まちがえた問題：さいごの1回目がまちがい。まちがえやすい：1回目で2回以上まちがえた */
  function lists() {
    var o = loadRev(), wrong = [], hard = [];
    Object.keys(o).forEach(function (k) {
      var x = o[k]; x.key = k;
      if (x.lastFirst === "×") wrong.push(x);
      if (x.fmiss >= 2 || (x.miss >= 3)) hard.push(x);
    });
    /* 相棒の「1回目でまちがえた」記録（前からある分）も入れる */
    try {
      var b = JSON.parse(ls("hub-buddy:" + player()) || "null");
      if (b && b.missed) Object.keys(b.missed).forEach(function (k) {
        if (o[k]) return;
        var p = k.split("|");
        wrong.push({ key: k, g: p[0], sec: p[1], q: p[2], step: p[3] || "", t: "", fmiss: 1, miss: 1, at: Number(b.missed[k]) || 0, old: true });
      });
    } catch (e) {}
    wrong.sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
    hard.sort(function (a, b) { return (b.fmiss - a.fmiss) || (b.miss - a.miss); });
    return { wrong: wrong, hard: hard, all: o };
  }

  /* ---------- ブックマーク ---------- */
  function bmKey() { return "hub-bm:" + player(); }
  function loadBm() { return jget(bmKey(), []); }
  function saveBm(a) { ls(bmKey(), JSON.stringify(a.slice(0, 1000))); }
  function hasBm(w) { return loadBm().some(function (b) { return b.w === w; }); }
  function addBm(e) {
    if (!player()) { alert("目次で「だれがあそぶ？」をえらんでから使ってね"); return false; }
    var a = loadBm().filter(function (b) { return b.w !== e.w; });
    e.at = Date.now(); a.unshift(e); saveBm(a);
    try { if (window.HUB && HUB.mark) HUB.mark("ブックマーク", { sec: e.sec, q: e.w, note: e.n }); } catch (x) {}
    return true;
  }
  function delBm(w) { saveBm(loadBm().filter(function (b) { return b.w !== w; })); }

  function textOf(el) { return el ? (el.textContent || "").replace(/\s+/g, " ").trim() : ""; }
  /* 答えのあとの説明の横に☆をつける */
  function addStar(r, tm, wrongCase) {
    var box = null, cands = document.querySelectorAll("#fb .fb, #res .result, .fb.good, .fb.bad, .result");
    if (cands.length) box = cands[cands.length - 1];
    if (!box || box.querySelector(".hk-star")) return;
    if (wrongCase && !/正解は|こたえ|答え/.test(textOf(box))) return; /* まちがいの直後で正解が出ていないときは出さない */
    var n = tm.pre + (textOf(box.querySelector(".n")) || textOf(box).replace(/^[^\s]*\s*/, "").slice(0, 140));
    var b = document.createElement("button");
    b.type = "button"; b.className = "hk-star";
    function draw() { var on = hasBm(tm.w); b.classList.toggle("on", on); b.textContent = (on ? "★ 覚える言葉に入れた：" : "☆ 覚える言葉に入れる：") + tm.w; }
    draw();
    b.onclick = function (ev) {
      ev.stopPropagation();
      if (hasBm(tm.w)) delBm(tm.w); else addBm({ w: tm.w, n: n, t: r.title, sec: r.sec, q: r.q });
      draw(); badge();
    };
    box.appendChild(b);
  }

  /* ---------- 📖 ボタンと辞書パネル ---------- */
  var css = ".hk-fab{position:fixed;left:14px;bottom:14px;z-index:9000;width:58px;height:58px;border-radius:50%;border:3px solid #fff;background:#1d3557;color:#fff;font-size:28px;line-height:1;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)}" +
    ".hk-fab b{position:absolute;right:-6px;top:-6px;min-width:22px;height:22px;border-radius:11px;background:#d9a521;color:#2a2118;font:900 12px/22px sans-serif;padding:0 5px}" +
    ".hk-star{display:block;margin-top:8px;font:800 14px/1.3 'Zen Maru Gothic',sans-serif;padding:7px 12px;border-radius:99px;border:2px solid #d9a521;background:#fffbea;color:#6b4e00;cursor:pointer;text-align:left}" +
    ".hk-star.on{background:#d9a521;color:#2a2118}" +
    ".hk-over{position:fixed;inset:0;z-index:9500;background:rgba(10,20,35,.45);display:flex;justify-content:flex-start}" +
    ".hk-pan{width:min(440px,100%);height:100%;background:#fffdf7;color:#2a2118;display:flex;flex-direction:column;font:500 15px/1.6 'Zen Maru Gothic','Hiragino Maru Gothic ProN',sans-serif;box-shadow:4px 0 24px rgba(0,0,0,.3)}" +
    ".hk-pan header{background:#1d3557;color:#fff;padding:14px 16px;display:flex;align-items:center;gap:10px}" +
    ".hk-pan header h2{margin:0;font:800 20px/1.2 'Shippori Mincho B1',serif;flex:1}" +
    ".hk-pan header button{font-size:22px;background:none;border:0;color:#fff;cursor:pointer}" +
    ".hk-tabs{display:flex;gap:6px;padding:10px 12px 0}" +
    ".hk-tabs button{flex:1;font:800 14px/1 inherit;font-family:inherit;padding:10px 6px;border-radius:10px 10px 0 0;border:2px solid #e6d9bf;border-bottom:0;background:#f3ead9;color:#6f6151;cursor:pointer}" +
    ".hk-tabs button.on{background:#fffdf7;color:#1d3557}" +
    ".hk-body{flex:1;overflow:auto;padding:12px 14px 30px;border-top:2px solid #e6d9bf}" +
    ".hk-body input{width:100%;font:600 17px/1 inherit;font-family:inherit;padding:12px;border-radius:12px;border:2px solid #e6d9bf;margin-bottom:10px}" +
    ".hk-it{border:2px solid #e6d9bf;border-radius:14px;padding:10px 12px;margin:0 0 10px;background:#fff}" +
    ".hk-it .w{font:900 18px/1.3 inherit;font-family:inherit;display:flex;gap:8px;align-items:flex-start}" +
    ".hk-it .w span{flex:1}" +
    ".hk-it .w button{border:0;background:none;font-size:20px;cursor:pointer;color:#d9a521;padding:0}" +
    ".hk-it .n{color:#4a3f33;font-size:14.5px;margin-top:4px}" +
    ".hk-it .src{color:#8a7c69;font-size:12.5px;margin-top:4px}" +
    ".hk-empty{color:#6f6151;padding:10px 4px}" +
    "@media (prefers-color-scheme:dark){.hk-pan{background:#1d2c3e;color:#f3ead9}.hk-it{background:#14202e;border-color:#2f425a}.hk-it .n{color:#d8ccb8}.hk-tabs button{background:#14202e;border-color:#2f425a}.hk-tabs button.on{background:#1d2c3e;color:#9fc3ea}.hk-body{border-color:#2f425a}.hk-body input{background:#14202e;color:#f3ead9;border-color:#2f425a}}";
  function addCss() { if (document.getElementById("hk-css")) return; var s = document.createElement("style"); s.id = "hk-css"; s.textContent = css; document.head.appendChild(s); }
  var fab;
  function badge() { if (!fab) return; var n = loadBm().length; fab.innerHTML = "📖" + (n ? "<b>" + n + "</b>" : ""); }
  function mountFab() {
    addCss();
    if (fab) return;
    fab = document.createElement("button");
    fab.type = "button"; fab.className = "hk-fab"; fab.title = "覚える言葉（ブックマーク）";
    fab.setAttribute("aria-label", "覚える言葉（ブックマーク）をひらく");
    fab.onclick = function () { open(); };
    document.body.appendChild(fab); badge();
  }
  var tab = "bm", query = "";
  function open(t) {
    if (t) tab = t;
    var o = document.createElement("div"); o.className = "hk-over";
    o.innerHTML = '<div class="hk-pan" role="dialog" aria-label="覚える言葉"><header><h2>📖 覚える言葉</h2><button type="button" aria-label="とじる">✕</button></header>' +
      '<div class="hk-tabs"><button type="button" data-t="bm">ブックマーク</button><button type="button" data-t="recent">さっきの答え</button></div><div class="hk-body"></div></div>';
    document.body.appendChild(o);
    o.addEventListener("click", function (e) { if (e.target === o) o.remove(); });
    o.querySelector("header button").onclick = function () { o.remove(); };
    o.querySelector(".hk-tabs").onclick = function (e) { var b = e.target.closest("[data-t]"); if (b) { tab = b.dataset.t; draw(); } };
    var body = o.querySelector(".hk-body");
    function item(e, on) {
      return '<div class="hk-it"><div class="w"><span>' + esc(e.w) + '</span><button type="button" data-w="' + esc(e.w) + '" aria-label="' + (on ? "はずす" : "入れる") + '">' + (on ? "★" : "☆") + '</button></div>' +
        (e.n ? '<div class="n">' + esc(e.n) + '</div>' : "") +
        '<div class="src">' + esc([e.t, e.sec].filter(Boolean).join("｜")) + (e.q && e.q !== e.w ? '<br>問題：' + esc(e.q) : "") + '</div></div>';
    }
    function draw() {
      o.querySelectorAll(".hk-tabs button").forEach(function (b) { b.classList.toggle("on", b.dataset.t === tab); });
      if (!player()) { body.innerHTML = '<p class="hk-empty">目次で「だれがあそぶ？」をえらぶと使えるよ。</p>'; return; }
      if (tab === "bm") {
        var a = loadBm(), qq = query.trim();
        var hit = qq ? a.filter(function (b) { return (b.w + " " + (b.n || "") + " " + (b.t || "")).indexOf(qq) >= 0; }) : a;
        body.innerHTML = '<input type="search" placeholder="🔍 言葉をさがす（例：検地）" value="' + esc(query) + '">' +
          (a.length ? (hit.length ? hit.map(function (b) { return item(b, true); }).join("") : '<p class="hk-empty">見つからなかったよ。</p>')
            : '<p class="hk-empty">まだ入っていないよ。問題に答えたあとに出る「☆ 覚える言葉に入れる」をおすと、ここにたまっていくよ。</p>');
        var inp = body.querySelector("input");
        inp.oninput = function () { query = inp.value; var p = inp.selectionStart; draw(); var i2 = body.querySelector("input"); i2.focus(); try { i2.setSelectionRange(p, p); } catch (e) {} };
      } else {
        body.innerHTML = recent.length ? '<p class="hk-empty">このページで答えた問題の正解だよ。☆をおすとブックマークに入るよ。</p>' + recent.map(function (e) { return item(e, hasBm(e.w)); }).join("")
          : '<p class="hk-empty">このページで答えると、正解の言葉がここにならぶよ。</p>';
      }
      body.querySelectorAll("button[data-w]").forEach(function (btn) {
        btn.onclick = function () {
          var w = btn.dataset.w;
          if (hasBm(w)) delBm(w);
          else { var e = recent.filter(function (x) { return x.w === w; })[0]; if (e) addBm({ w: e.w, n: e.n || "", t: e.t, sec: e.sec, q: e.q }); }
          draw(); badge();
        };
      });
    }
    draw();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountFab); else mountFab();
  return { onAnswer: onAnswer, lists: lists, open: open, loadBm: loadBm, badge: badge, key: key };
})();
