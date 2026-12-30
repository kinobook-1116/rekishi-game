/* 寺子屋クエスト：管理人モード（admin.js）2026-12-14 木野さん
   - 目次のタイトル「寺子屋クエスト」の「ト」を長押し（パソコンはダブルクリックでも） → 数字のパスワード画面。合っていれば管理人モード
   - パスワードはここに書かない。PBKDF2（SHA-256）の結果だけを持って照合する
   - 管理人モードのあいだ：
     ・あそぶ人は「管理人」。コイン・相棒・復習・ベスト記録などは「…:管理人」のキーに分けて保存し、のんの記録はさわらない
     ・回答ログ（スプレッドシートへの送信）は player が「管理人」の行だけ送らない（のんの未送信分はそのまま送る）
     ・「…:管理人」のキーと hub-admin はクラウド保存に送らない（cloud.js の SKIP）
     ・骨董屋のたなは全部開く、経験値の「1日1回」「1回目だけ」の制限なし、小づちもいつでも使える（items.js / buddy.js が ADMIN.on を見る）
     ・コインは、あそぶ人と同じきまり（1回目で正解・同じ問題は1日1回）。前は制限なしで、まちがえたあとの正解やとき直しでも増えて見えた（2026-12-22）。たくさんほしいときは管理人パネルの「+100」「+1000」
   - どのページでも上に赤い帯が出て、「終わる」で元にもどる
   - cloud.js のすぐあとに読む（localStorage の書きかえを cloud.js より外側で見るため） */
window.ADMIN = (function () {
  var NAME = "管理人", FLAG = "hub-admin";
  var BASE = (document.currentScript && document.currentScript.src || "").replace(/admin\.js.*$/, "");
  var SALT = "terakoya-admin-v1", ITER = 200000;
  var HASH = "6108d885dd0aea007d49fd5a1c9e0a788f8ba152d39a348f6adc42a240988a03";
  var LS = null; try { LS = window.localStorage; } catch (e) { }
  var SP = Storage.prototype, pGet = SP.getItem, pSet = SP.setItem, pRem = SP.removeItem;
  var on = false; try { on = pGet.call(LS, FLAG) === "1"; } catch (e) { }

  /* 端末ごと・プレイヤーに関係なく保存しているもの（ベスト記録など）も、管理人のあいだは別のキーに */
  var GLOBAL = /^(best_|hub-played$|hub-sel$|hub-subj$|hiyoshi-found$)/;
  function mapKey(k) { k = String(k); return GLOBAL.test(k) ? k + ":" + NAME : k; }
  if (on && LS) {
    SP.getItem = function (k) {
      if (this === LS) { if (String(k) === "hub-player") return NAME; k = mapKey(k); }
      return pGet.call(this, k);
    };
    SP.setItem = function (k, v) {
      if (this === LS) { if (String(k) === "hub-player") return; k = mapKey(k); }
      return pSet.call(this, k, v);
    };
    SP.removeItem = function (k) {
      if (this === LS) { if (String(k) === "hub-player") return; k = mapKey(k); }
      return pRem.call(this, k);
    };
  }

  /* 回答ログ：管理人の行は送らない（モードを終えたあとに残っていた分も） */
  if (window.fetch) {
    var oFetch = window.fetch;
    window.fetch = function (u, o) {
      try {
        if (o && typeof o.body === "string" && o.body.indexOf('"rows"') >= 0) {
          var b = JSON.parse(o.body);
          if (b && Array.isArray(b.rows)) {
            var keep = b.rows.filter(function (r) { return !r || r.player !== NAME; });
            if (keep.length !== b.rows.length) {
              if (!keep.length) return Promise.resolve(new Response(null, { status: 204 }));
              var b2 = {}; for (var x in b) b2[x] = b[x]; b2.rows = keep;
              var o2 = {}; for (var y in o) o2[y] = o[y]; o2.body = JSON.stringify(b2);
              o = o2;
            }
          }
        }
      } catch (e) { }
      return oFetch.call(this, u, o);
    };
  }

  function setFlag(v) {
    try { if (v) pSet.call(LS, FLAG, "1"); else pRem.call(LS, FLAG); } catch (e) { }
  }
  function exit() { setFlag(false); location.reload(); }

  /* ---------- 見た目 ---------- */
  var css =
    "#adm-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#8b1e1e;color:#fff;font:800 14px/1.3 'Zen Maru Gothic','Hiragino Maru Gothic ProN',sans-serif;padding:8px 14px}" +
    "#adm-bar span{flex:1}#adm-bar small{font-weight:600;opacity:.85}" +
    "#adm-bar button,.adm-pad button{font:inherit;cursor:pointer}" +
    "#adm-bar button{background:#fff;color:#8b1e1e;border:0;border-radius:99px;padding:6px 14px;font-weight:900}" +
    ".adm-over{position:fixed;inset:0;z-index:99999;background:rgba(20,16,12,.6);display:flex;align-items:center;justify-content:center;padding:16px}" +
    ".adm-pad{background:#fffdf7;border-radius:20px;padding:20px 18px 16px;width:min(320px,100%);box-shadow:0 10px 40px rgba(0,0,0,.35);text-align:center;font:700 16px/1.4 'Zen Maru Gothic','Hiragino Maru Gothic ProN',sans-serif;color:#2a2118}" +
    ".adm-pad h3{margin:0 0 10px;font-size:18px}" +
    ".adm-in{display:block;box-sizing:border-box;width:100%;height:46px;margin:0 0 4px;padding:0 10px;border:2px solid #c9bda9;border-radius:12px;background:#fff;text-align:center;font:700 26px/1 sans-serif;letter-spacing:6px;color:#1d3557}" +
    ".adm-in:focus{outline:none;border-color:#1d3557}" +
    ".adm-msg{min-height:22px;font-size:14px;color:#a23b2a}" +
    ".adm-keys{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:8px}" +
    ".adm-keys button{height:58px;border-radius:14px;border:2px solid #e6d9bf;background:#fff;font-size:24px;font-weight:900;color:#2a2118}" +
    ".adm-keys button:active{background:#f3ead9}" +
    ".adm-keys .ok{background:#1d3557;border-color:#1d3557;color:#fff;font-size:18px}" +
    ".adm-keys .bs{font-size:20px}" +
    ".adm-pad .x{margin-top:12px;background:none;border:0;color:#6f6151;font-weight:700;text-decoration:underline}" +
    ".adm-pad.shake{animation:admShake .4s}" +
    "@keyframes admShake{20%,60%{transform:translateX(-10px)}40%,80%{transform:translateX(10px)}}" +
    ".adm-lp,.adm-lp *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;cursor:inherit}";
  function addCss() {
    if (document.getElementById("adm-css")) return;
    var s = document.createElement("style"); s.id = "adm-css"; s.textContent = css; (document.head || document.documentElement).appendChild(s);
  }
  function bar() {
    if (!on || document.getElementById("adm-bar")) return;
    addCss();
    var d = document.createElement("div"); d.id = "adm-bar"; d.setAttribute("role", "status");
    d.innerHTML = "<span>🔑 管理人モード <small>のんの記録・コインとは別。回答ログは送りません</small></span><button type=\"button\">管理人モードを終わる</button>";
    d.querySelector("button").onclick = exit;
    document.body.insertBefore(d, document.body.firstChild);
  }
  /* body ができたらすぐ（中身が入る前に）帯を入れる。あとから上にさしこむとスクロール位置がずれるため */
  if (on) {
    if (document.body) bar();
    else {
      var mo = new MutationObserver(function () { if (document.body) { mo.disconnect(); bar(); } });
      mo.observe(document.documentElement, { childList: true });
      document.addEventListener("DOMContentLoaded", bar);
    }
  }

  /* ---------- パスワード ---------- */
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return (b < 16 ? "0" : "") + b.toString(16); }).join(""); }
  function verify(pin) {
    if (!window.crypto || !crypto.subtle || !window.TextEncoder) return Promise.reject(new Error("nocrypto"));
    var enc = new TextEncoder();
    return crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveBits"]).then(function (k) {
      return crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode(SALT), iterations: ITER, hash: "SHA-256" }, k, 256);
    }).then(function (b) { return hex(b) === HASH; });
  }
  var miss = 0, waitUntil = 0;
  function overlay(inner) {
    addCss();
    var o = document.createElement("div"); o.className = "adm-over";
    o.innerHTML = inner; document.body.appendChild(o);
    function close() { o.remove(); document.removeEventListener("keydown", key); }
    function key(e) { if (e.key === "Escape") close(); else if (o.onKey) o.onKey(e); }
    document.addEventListener("keydown", key);
    o.addEventListener("click", function (e) { if (e.target === o || e.target.closest("[data-x]")) close(); });
    o.close = close;
    return o;
  }
  function pad() {
    if (document.querySelector(".adm-over")) return;
    if (on) {
      var c = overlay('<div class="adm-pad"><h3>🔑 管理人モード中</h3><p style="font-size:14px;font-weight:600">終わると、のんの記録にもどります。</p>' +
        '<div class="adm-keys" style="grid-template-columns:1fr"><button type="button" class="ok" data-exit>管理人モードを終わる</button></div><button type="button" class="x" data-x>とじる</button></div>');
      c.querySelector("[data-exit]").onclick = exit;
      return;
    }
    var pin = "", busy = false;
    var o = overlay('<div class="adm-pad" role="dialog" aria-label="管理人パスワード"><h3>🔑 管理人パスワード</h3>' +
      '<input class="adm-in" type="password" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="16" placeholder="キーボードでも入れられます" aria-label="パスワード（数字）"><div class="adm-msg" aria-live="polite"></div><div class="adm-keys">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button type="button" data-n="' + n + '">' + n + '</button>'; }).join("") +
      '<button type="button" class="bs" data-bs aria-label="1文字けす">⌫</button><button type="button" data-n="0">0</button><button type="button" class="ok" data-ok>OK</button>' +
      '</div><button type="button" class="x" data-x>やめる</button></div>');
    var box = o.querySelector(".adm-pad"), inp = o.querySelector(".adm-in"), msg = o.querySelector(".adm-msg");
    /* 数字のボタンでも、キーボード（スマホの数字キー・パソコン）でも入れられる（2026-12-22 木野さん）。
       全角の数字は半角にし、数字以外はすてる。password 欄なので日本語入力（IME）はかからない */
    function show() { if (inp.value !== pin) inp.value = pin; }
    function say(t) { msg.textContent = t; }
    function add(n) { if (busy || pin.length >= 16) return; pin += n; say(""); show(); }
    function back() { if (busy) return; pin = pin.slice(0, -1); show(); }
    inp.addEventListener("input", function () {
      if (busy) { show(); return; }
      var v = inp.value.replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).replace(/[^0-9]/g, "").slice(0, 16);
      if (v !== pin) say("");
      pin = v; show();
    });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); ok(); }
      e.stopPropagation();  /* 下の o.onKey で二重に入らないように（Escape だけは閉じる） */
      if (e.key === "Escape") o.close();
    });
    function ok() {
      if (busy || !pin) return;
      var w = waitUntil - Date.now();
      if (w > 0) { say("少し待ってね（あと" + Math.ceil(w / 1000) + "秒）"); return; }
      busy = true; say("たしかめています…");
      verify(pin).then(function (good) {
        busy = false;
        if (good) { setFlag(true); say("ひらきました"); setTimeout(function () { location.reload(); }, 200); return; }
        miss++; pin = ""; show();
        if (miss >= 5) { waitUntil = Date.now() + 30000; miss = 0; say("ちがいます。30秒たってからもう一度"); }
        else say("ちがいます");
        box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
      }).catch(function () { busy = false; say("この画面ではたしかめられませんでした"); });
    }
    o.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.n != null) add(b.dataset.n); else if (b.hasAttribute("data-bs")) back(); else if (b.hasAttribute("data-ok")) ok();
    });
    o.onKey = function (e) {
      /* 入力欄の外にフォーカスがあるとき（ボタンをおしたあとなど）：数字なら欄にもどして入れる */
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); add(e.key); inp.focus(); }
      else if (e.key === "Backspace") { e.preventDefault(); back(); }
      else if (e.key === "Enter") { e.preventDefault(); ok(); }
    };
    show();
    /* パソコン（マウス）ではすぐ打てるように欄にフォーカス。スマホはキーボードが数字ボタンをかくすので、欄をタップしたときだけ */
    if (window.matchMedia && matchMedia("(pointer:fine)").matches) setTimeout(function () { inp.focus(); }, 0);
  }

  /* 長押し（スマホ・パソコン共通）かダブルクリックで pad() を開く（指を動かしたり、早くはなしたら長押しはやめる） */
  function bindLongPress(el, ms) {
    if (!el) return;
    /* 隠し入口なので、見た目・カーソル・選択のしかたは見出しのほかの字と同じにする（選べなくするのは見出しぜんぶ） */
    addCss(); (el.closest("h1,h2,header") || el).classList.add("adm-lp");
    ms = ms || 1200;
    var t = null, sx = 0, sy = 0;
    function stop() { if (t) { clearTimeout(t); t = null; } }
    el.addEventListener("pointerdown", function (e) { sx = e.clientX; sy = e.clientY; stop(); t = setTimeout(function () { t = null; pad(); }, ms); });
    el.addEventListener("pointermove", function (e) { if (t && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 12) stop(); });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { el.addEventListener(n, stop); });
    el.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    /* パソコンではダブルクリックでも開く（2026-12-14 木野さん） */
    el.addEventListener("dblclick", function (e) { e.preventDefault(); stop(); pad(); });
  }


  /* ---------- 管理人の問題めくり（2026-12-18 木野さん） ----------
     ・正解したあとも、ほかの選択肢をおすと「その答えだったら何と言われるか」が見られる（記録・点数には入らない）
     ・下のメニューの上に「◀ 前の問題／次の問題 ▶」。答えなくても行き来できる
     対象：ドリル型（drills/template.html とその仲間：APP・S・drawPick…）とシミュ・相談役型（sims/template.html：CHAPTERS・state・scene…）
     どちらもページの関数を外から包むだけ。ほかのつくりのページでは何もしない */
  function has(n) { try { return typeof window[n] === "function"; } catch (e) { return false; } }
  function G(n) { try { return (0, eval)(n); } catch (e) { return undefined; } }
  function engine() {
    if (G("typeof APP") === "object" && has("play") && has("drawPick")) return "drill";
    if (G("typeof CHAPTERS") === "object" && has("scene") && has("pick")) return "sim";
    return "";
  }
  function wrap(n, after) {
    var f = window[n]; if (typeof f !== "function" || f.__adm) return;
    var w = function () { var r = f.apply(this, arguments); try { after.apply(this, arguments); } catch (e) { } return r; };
    w.__adm = 1; window[n] = w;
  }
  var css2 =
    ".adm-peek{margin:10px 0;padding:10px 12px;border-radius:12px;border:2px dashed #8b1e1e;background:#fff5f3;font-size:14.5px;line-height:1.6}" +
    ".adm-peek .h{font-weight:900;color:#8b1e1e;margin-bottom:2px}.adm-peek .later{margin-top:6px;font-size:13.5px;opacity:.9}" +
    ".adm-peekable{cursor:pointer!important;opacity:1!important}.adm-peekable.adm-peeked{outline:3px solid #8b1e1e;outline-offset:2px}" +
    ".adm-nav{flex:0 0 100%;display:flex;gap:8px;padding:4px 6px 2px;margin-bottom:2px;border-bottom:1px dashed #e6d9bf}" +
    ".adm-nav button{flex:1;font:900 13.5px/1.2 'Zen Maru Gothic','Hiragino Maru Gothic ProN',sans-serif;color:#fff;background:#8b1e1e;border:0;border-radius:99px;padding:8px 6px;cursor:pointer}" +
    ".adm-nav span{align-self:center;font:800 12px/1.2 sans-serif;color:#8b1e1e;white-space:nowrap}" +
    "body.adm-nav-on.hk-has-bar{padding-bottom:124px}body.adm-nav-on.hk-has-bar.it-stat-on{padding-bottom:158px}" +
    "body.adm-nav-on .bd-float{bottom:150px}" +
    ".mdot.adm-peeked .dot,.pf.adm-peeked{fill:#8b1e1e!important}.mdot.adm-peeked .mlab,.mlab.adm-show{display:block!important;fill:#8b1e1e!important}";
  function addCss2() {
    if (document.getElementById("adm-css2")) return;
    var s = document.createElement("style"); s.id = "adm-css2"; s.textContent = css2; document.head.appendChild(s);
  }
  /* 答えずみの画面で、ほかの選択肢をおせるようにする。fb(idx) がその選択肢のときの返事（html） */
  function peekable(sel, attr, fb, before) {
    addCss2();
    var bs = [].slice.call(document.querySelectorAll(sel));
    if (!bs.length || bs.some(function (b) { return !b.disabled; })) return;
    /* 正解が出るまでは見せない（まちがえたあと少しのあいだ全部おせなくなるのを、答えずみとまちがえないように。2026-12-22 木野さん「これまずいよ」） */
    if (!bs.some(function (b) { return b.classList.contains("ok"); })) return;
    bs.forEach(function (b) {
      if (b.classList.contains("ok")) return;
      var idx = attr(b); if (idx == null) return;
      b.disabled = false; b.classList.add("adm-peekable"); b.removeAttribute("onclick");
      b.onclick = function (e) {
        e.preventDefault(); e.stopPropagation();
        bs.forEach(function (x) { x.classList.remove("adm-peeked"); }); b.classList.add("adm-peeked");
        showPeek(label(b), fb(idx, label(b)), before);
      };
    });
  }
  /* 「◯◯をえらんでいたら…」の箱を before の前に出す */
  function showPeek(name, html, before) {
    addCss2();
    var box = document.getElementById("admPeek");
    if (!box) { box = document.createElement("div"); box.id = "admPeek"; box.className = "adm-peek"; var t = document.getElementById(before); if (t) t.parentNode.insertBefore(box, t); else document.getElementById("app").appendChild(box); }
    box.innerHTML = '<div class="h">🔑 「' + String(name).slice(0, 60) + '」をえらんでいたら…</div>' + (html || "（この答えの説明はありません）");
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  /* 前に割りこむ包み（pre が true を返したら、もとの関数は呼ばない） */
  function wrapPre(n, pre) {
    var f = window[n]; if (typeof f !== "function" || f.__admPre) return;
    var w = function () { try { if (pre.apply(this, arguments)) return; } catch (e) { } return f.apply(this, arguments); };
    w.__admPre = 1; w.__adm = f.__adm; window[n] = w;
  }
  /* ボタンの文字（ふりがな・ア イ ウの印をのぞく） */
  function label(b) {
    var c = b.cloneNode(true);
    [].slice.call(c.querySelectorAll("rt,rp,fu-t,.mk,.small")).forEach(function (x) { x.remove(); });
    return (c.textContent || "").replace(/\s+/g, " ").trim();
  }
  /* ドリルの選択肢は用語なので、辞書（glossary.js）の説明を出す。管理人のときだけ読みこむ */
  var GL = null;
  function loadGloss() {
    if (window.GLOSSARY || document.getElementById("adm-gl")) return;
    var sc = document.createElement("script"); sc.id = "adm-gl";
    sc.src = BASE + "glossary.js";
    document.head.appendChild(sc);
  }
  function gloss(t) {
    var L = window.GLOSSARY; if (!L || !t) return "";
    if (!GL) { GL = {}; L.forEach(function (x) { var w = String(x.w || ""); GL[w] = GL[w] || x; var b = w.replace(/（[^）]*）$/, ""); GL[b] = GL[b] || x; }); }
    var k = String(t).replace(/\s+/g, ""), x = GL[k] || GL[k.replace(/（[^）]*）$/, "")];
    return x ? '<div>📖 <b>' + x.w + '</b>：' + x.d + (x.x ? '<br>💡' + x.x : "") + '</div>' : "";
  }
  function navBar(prev, next, where) {
    addCss2();
    var el = document.getElementById("admNav");
    if (!el) {
      el = document.createElement("div"); el.id = "admNav"; el.className = "adm-nav";
      el.innerHTML = '<button type="button" data-d="-1">◀ 前の問題</button><span></span><button type="button" data-d="1">次の問題 ▶</button>';
      el.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; if (b.dataset.d === "1") next(); else prev(); setTimeout(upd, 50); };
    }
    function upd() { try { el.querySelector("span").textContent = where() || ""; } catch (e) { } }
    function place() {
      var bar = document.querySelector(".hk-bar");
      if (bar) { if (el.parentNode !== bar) { bar.insertBefore(el, bar.firstChild); bar.classList.add("it-stbar"); document.body.classList.add("adm-nav-on"); } }
      else if (!el.parentNode) { var a = document.getElementById("adm-bar"); if (a) a.appendChild(el); }
    }
    place(); upd();
    /* 下のメニューはあとから作られることがあるので、しばらく見はる */
    var n = 0, t = setInterval(function () { place(); upd(); if (++n > 20) clearInterval(t); }, 500);
    return upd;
  }

  /* wrap() は1つの関数に1回だけなので、位置の表示の更新は別に包む */
  function wrapAfter(n, after) {
    var f = window[n]; if (typeof f !== "function" || f.__admAfter) return;
    var w = function () { var r = f.apply(this, arguments); try { setTimeout(after, 0); } catch (e) { } return r; };
    w.__admAfter = 1; w.__adm = f.__adm; w.__admPre = f.__admPre; window[n] = w;
  }
  function drillAddon() {
    var MULTI = { pick: 1, type: 1, tf: 1, flow: 1, map: 1, mix: 1 };
    var DRAW = { pick: "drawPick", type: "drawType", tf: "drawTf", flow: "drawFlow", map: "drawMap", sort: "drawSort", mix: "drawPick" };
    var ORD = {};
    function stages() { return G("APP").stages; }
    function S() { return G("S"); }
    function cnt(st) { return MULTI[st.type] ? st.qs.length : st.type === "sort" ? st.items.length : 1; }
    function idxOf(st, s) { return st.type === "sort" ? s.sk : MULTI[st.type] ? s.qk : 0; }
    function go(si, k) {
      var A = stages(); if (si < 0 || si >= A.length) return;
      var s = S();
      if (!s) { window.startRun([si]); s = S(); }
      if (!Array.isArray(s.plan)) s.plan = [];
      if (s.plan.indexOf(si) < 0) s.plan.push(si);
      var same = s.si === si && s.stTotal != null && !(k === 0 && atEnd());
      s.pi = s.plan.indexOf(si); s.si = si;
      var st = A[si];
      /* 同じステージの中でめくるだけのときは、正答率の数えはじめをもどさない（結果が「0/1問」になっていた。2026-12-22 Museの報告） */
      
      s.count = cnt(st); s.done = MULTI[st.type] || st.type === "sort" ? (k === "last" ? cnt(st) - 1 : k || 0) : 0;
      if (!same) { s.stStart = s.score; s.stTotal = s.total; }
      window.play();
      /* play() は毎回問題をシャッフルするので、管理人がめくるときは順番を固定する（2026-12-20 木野さん）。
         4択・書く・正誤・仕分けは問題データの順（1番から）、地図はそのステージで最初に出た順をおぼえておく */
      var key = st.type === "sort" ? "sq" : st.type === "map" ? "mq" : MULTI[st.type] ? "qs" : "";
      if (key) {
        var ord = key === "mq" ? (ORD[si] || (ORD[si] = s.mq.slice())) : st.chain && window.chainUnits ? [].concat.apply([], window.chainUnits(st)) : (key === "sq" ? st.items : st.qs).map(function (x, i) { return i; });
        if (key === "qs" && window.JUNBAN) ord = JUNBAN.order(st, ord) || ord; /* 子どもの画面と同じ、年の古い順 */
        s[key] = ord.slice();
      }
      if (k === "last") k = cnt(st) - 1;
      if (k > 0) { if (st.type === "sort") s.sk = k; else s.qk = k; }
      if (key || k > 0) { s.sqrK = -1; s.boK = -1; var f = window[DRAW[st.type]]; if (f) f(st); }
      try { window.header(); } catch (e) { }
      try { window.scrollTo(0, 0); } catch (e) { }
    }
    function cur() { var s = S(); if (!s) return null; var st = stages()[s.si]; return { s: s, st: st, k: idxOf(st, s) || 0 }; }
    function atEnd() { return /ステージクリア/.test((document.querySelector("#app .band .k") || {}).textContent || ""); }
    function atFinal() { return !!document.querySelector("#app .rank") && !document.querySelector("#app .band"); }
    function inQ() { return !!document.querySelector("#app .opt,#app .mdot,#app .mc,#app #ansIn,#app .bin,#app .card .q"); }
    function next() {
      leave();
      var c = cur(); if (!c) return go(0, 0);
      if (atFinal()) return;   /* さいごのまとめの画面では、これより先はない */
      /* ステージのはじめの画面なら、その1問目。ステージ結果の画面なら、次のステージへ（最後のステージなら、まとめの結果へ） */
      if (atEnd()) { if (c.s.si + 1 < stages().length) return go(c.s.si + 1, 0); return window.finalScreen(); }
      if (!inQ() && document.querySelector('#app [onclick="play()"]')) return go(c.s.si, 0);
      if (c.k < cnt(c.st) - 1) return go(c.s.si, c.k + 1);
      /* 最後の問題のあとは、かならずステージ結果の画面を見せる（結果が出ずに次のステージへ飛んでいた。2026-12-22 Museの報告） */
      window.stageEnd();
    }
    /* まちがえたまま「次の問題」で進んだ問題も、まちがいとして数える。
       ふつうは正解を出したときに数えるので、とばすと誤答が分母から消えて「4/4・100%」になっていた（2026-12-22 Museの報告） */
    var wrong = null;
    if (window.HUB && HUB.log) {
      var log0 = HUB.log;
      HUB.log = function (o) {
        var c = cur();
        if (c && o && o.ok === false && !(wrong && wrong.si === c.s.si && wrong.k === c.k && wrong.total === c.s.total)) wrong = { si: c.s.si, k: c.k, total: c.s.total, q: o.q, a: o.correct };
        return log0.apply(this, arguments);
      };
    }
    function leave() {
      var c = cur(), w = wrong; wrong = null;
      if (c && w && w.si === c.s.si && w.k === c.k && w.total === c.s.total && !atEnd() && !atFinal()) window.half({ si: w.si, q: w.q, a: w.a });
    }
    /* とばした問題があるステージの結果には、その数を書き、「かんぺき！」は出さない */
    wrap("stageEnd", function () {
      var c = cur(), card = document.querySelector("#app .card"); if (!c || !card || c.st.type === "match" || c.st.type === "order") return;
      var skip = cnt(c.st) - (c.s.total - c.s.stTotal); if (skip <= 0) return;
      card.insertAdjacentHTML("afterbegin", '<div class="small" style="margin-bottom:8px;color:#8b1e1e;font-weight:700">🔑 「次の問題」でとばした' + skip + '問は、正答率に数えていません</div>');
      [].slice.call(card.querySelectorAll("div")).forEach(function (d) { if (!d.children.length && /かんぺき！/.test(d.textContent)) d.textContent = "🔑 とばした問題があります"; });
    });
    function prev() {
      leave();
      var c = cur(); if (!c) return go(0, 0);
      if (atEnd()) return go(c.s.si, "last");
      if (c.k > 0) return go(c.s.si, c.k - 1);
      if (c.s.si > 0) go(c.s.si - 1, "last");
    }
    function where() { var c = cur(); if (!c) return ""; return "ステージ" + (c.s.si + 1) + "・" + Math.min(c.k + 1, cnt(c.st)) + "/" + cnt(c.st); }
    var upd = navBar(prev, next, where);
    /* 「次へ」で進んだときも、下の「ステージ○・○/○」を今の問題に合わせる */
    ["header", "drawPick", "drawTf", "drawType", "drawFlow", "drawMap", "drawSort"].forEach(function (n) { wrapAfter(n, upd); });
    drillPeek();
  }
  /* 正解のあと、ほかの選択肢の説明を見られる（管理人だけでなく、あそぶ人みんな。2026-12-18 木野さん） */
  function drillPeek() {
    function stages() { return G("APP").stages; }
    function S() { return G("S"); }
    function cur() { var s = S(); if (!s) return null; var st = stages()[s.si]; return { s: s, st: st }; }
    loadGloss();
    /* 4択：正解したら（答えが決まったら）ほかの選択肢の「ちがうよ」の説明を見られる */
    wrap("pPick", function () {
      var c = cur(); if (!c) return; var q = c.st.qs[c.s.qs[c.s.qk]];
      peekable("#app .opt", function (b) { var m = /^p(\d+)$/.exec(b.id || ""); return m ? +m[1] : null; },
        function (i, t) { return (q.why && q.why[i] ? '<div>' + (/^[⭕❌]/.test(q.why[i]) ? '' : NGX + ' ') + NGT(q.why[i]) + '</div>' : "") + (gloss(t) || (q.why && q.why[i] ? "" : NGX + " ちがうよ（この言葉の説明は辞書にありません）")); }, "fb");
    });
    /* 地図：正解したあとに、ほかの●（都道府県）をおすと、その場所の名前と説明 */
    function mapPeek(g, name) {
      [].slice.call(document.querySelectorAll("#app .adm-peeked")).forEach(function (x) { x.classList.remove("adm-peeked"); });
      if (g) g.classList.add("adm-peeked");
      showPeek(name, gloss(name) || "📍 そこは「" + name + "」", "fb");
    }
    wrapPre("mTap", function (id) {
      var s = S(); if (!s || !s.mdone) return false;
      var st = stages()[s.si], q = st.qs[s.mq[s.qk]], M = G("MAPS")[q.v]; if (q.ans.indexOf(id) >= 0) return true;
      addCss2(); var l = document.getElementById("ml_" + id); if (l) l.classList.add("show", "adm-show");
      mapPeek(document.getElementById("md_" + id), M.pts[id][2]); return true;
    });
    wrapPre("pTap", function (ev) {
      var s = S(); if (!s || !s.mdone) return false;
      var p = ev.target.closest && ev.target.closest(".pf"); if (!p) return true;
      var st = stages()[s.si], q = st.qs[s.mq[s.qk]]; if (p.dataset.n === q.pref) return true;
      mapPeek(p, p.dataset.n); return true;
    });
    /* 書く問題の「4択で再挑戦」も同じ */
    wrap("tPick", function () {
      peekable("#app .opt", function (b) { var m = /^t(\d+)$/.exec(b.id || ""); return m ? +m[1] : null; },
        function (i, t) { return gloss(t) || NGX + " ちがうよ（この言葉の説明は辞書にありません）"; }, "fb");
    });
  }

  function simAddon() {
    function st() { return G("state"); }
    function chs() { return G("CHAPTERS"); }
    function start(ci) { var s0 = st(); if (!s0 || s0.ci == null || !s0.plan) window.startGame(chs().map(function (c, i) { return i; })); var s = st(); s.plan = chs().map(function (c, i) { return i; }); s.review = false; s.ci = ci; s.pi = ci; }
    function go(ci, si, step) {
      var C = chs(); if (ci < 0 || ci >= C.length) return;
      var s0 = st(), same = !!s0 && s0.ci === ci && s0.chapStart != null && s0.mode === "scene";
      start(ci); var s = st(); s.si = Math.max(0, Math.min(si === "last" ? C[ci].scenes.length - 1 : si, C[ci].scenes.length - 1)); if (!same) s.chapStart = s.score;
      window.scene();
      if (step === 2 && C[ci].scenes[s.si].why) {
        window.toWhy();
        /* 1段目に答えずに進んだとき、答えたように見えないようにする（2026-12-22 Museの報告） */
        var ad = document.querySelector("#app .adopted"), ok1 = C[ci].scenes[s.si].choices.filter(function (x) { return x.ok; })[0];
        if (ad && ok1) ad.innerHTML = "🔑 1段目は、まだ答えていません（正解は「" + ok1.t + "」）";
      }
    }
    function cur() { var s = st(); if (!s || s.ci == null || !chs()[s.ci]) return null; if (s.review) { var r = G("retryList")[G("ri")]; return { ci: r.ci, si: r.si, step: s.step || 1, s: s }; } return { ci: s.ci, si: s.si, step: s.step || 1, s: s, inScene: s.mode === "scene" }; }
    function next() {
      var c = cur(), C = chs(); if (!c) return go(0, 0, 1);
      if (c.s.mode === "final") return;
      if (!c.inScene) { if (c.s.mode === "chapEnd") return c.ci + 1 < C.length ? go(c.ci + 1, 0, 1) : window.finalScreen(); return go(c.ci, c.si, 1); }
      var sc = C[c.ci].scenes[c.si];
      if (c.step === 1 && sc.why) return go(c.ci, c.si, 2);
      if (c.si < C[c.ci].scenes.length - 1) return go(c.ci, c.si + 1, 1);
      /* 章の最後のあとは、かならず章のまとめを出す（2026-12-22 Museの報告） */
      if (!c.s.review) window.chapterEnd();
    }
    function prev() {
      var c = cur(), C = chs(); if (!c) return go(0, 0, 1);
      if (c.s.mode === "chapEnd" || c.s.mode === "final") return go(c.ci, c.si, C[c.ci].scenes[c.si].why ? 2 : 1);
      if (c.inScene && c.step === 2) return go(c.ci, c.si, 1);
      if (c.si > 0) { var p = C[c.ci].scenes[c.si - 1]; return go(c.ci, c.si - 1, p.why ? 2 : 1); }
      if (c.ci > 0) { var pc = C[c.ci - 1].scenes, l = pc[pc.length - 1]; go(c.ci - 1, "last", l.why ? 2 : 1); }
    }
    function where() { var c = cur(); if (!c) return ""; var C = chs(); return (C[c.ci].no || "") + " 場面" + (c.si + 1) + "/" + C[c.ci].scenes.length + (C[c.ci].scenes[c.si].why ? (c.step === 2 ? "・理由" : "・判断") : ""); }
    var upd = navBar(prev, next, where);
    ["scene", "toWhy", "chapterEnd", "chapterIntro"].forEach(function (n) { wrapAfter(n, upd); });
    function fb(i) {
      var s = st(), sc = window.cur().s, list = window.stepList(sc, s.step || 1), ch = list[i]; if (!ch) return "";
      var h = "";
      if (ch.then) {
        var end = String(ch.end || "").split("｜");
        h += '<div>📜 あなたのこたえが' + (sc.ad || "採用され") + 'た… ' + ch.then + '</div><div style="margin-top:6px"><b>💥 失敗！' + (ch.end ? "「" + end[0] + "」" : "") + '</b> ' + (end[1] || "") + '</div>';
      } else if (ch.back) h += '<div>🤔 ' + ch.back + '</div>';
      if (ch.later) h += '<div class="later">📜 のちの話：' + ch.later + '</div>';
      return h;
    }
    function after() {
      var s = st(); if (!s || !s.answered) return;
      if (!document.querySelector("#app .choice.ok")) return;
      peekable("#app .choice", function (b) { return b.dataset.idx != null ? +b.dataset.idx : null; }, fb, "res");
    }
    ["pick", "pickWhy", "submitSel"].forEach(function (n) { wrap(n, after); });
    /* 地図の●でえらぶ問題：正解のあと、ほかの●をおすと説明（もとの pick は答えずみなので何もしない） */
    ["pick", "pickWhy"].forEach(function (n) {
      wrapPre(n, function (idx) {
        var s = st(); if (!s || !s.answered) return false;
        var g = document.querySelector('#app .mdot[data-idx="' + idx + '"]');
        if (!g || !document.querySelector("#app .mdot.ok") || g.classList.contains("ok")) return false;
        addCss2();
        [].slice.call(document.querySelectorAll("#app .mdot.adm-peeked")).forEach(function (x) { x.classList.remove("adm-peeked"); });
        g.classList.add("adm-peeked");
        var list = window.stepList(window.cur().s, s.step || 1);
        showPeek((list[idx] || {}).t || "", fb(idx), "res"); return true;
      });
    });
  }

  function addon() {
    if (!on) return;
    var e = engine();
    if (e === "drill") drillAddon(); else if (e === "sim") simAddon();
  }
  function playerAddon() { if (engine() === "drill") drillPeek(); }
  var boot = on ? addon : playerAddon;
  if (document.readyState === "complete") setTimeout(boot, 0); else window.addEventListener("load", boot);

  /* 効果音（se.js）。販売版に移らないよう、全ページにあるこのファイルから読む（2026-12-30） */
  (function () { var c = document.currentScript; if (!c) return; var e = document.createElement("script"); e.src = c.src.replace(/admin\.js/, "se.js"); document.head.appendChild(e); })();

  return { on: on, name: NAME, pad: pad, bindLongPress: bindLongPress, exit: exit };
})();
