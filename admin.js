/* 寺子屋クエスト：管理人モード（admin.js）2026-12-14 木野さん
   - 目次のタイトル「寺子屋クエスト」の「ト」を長押し（パソコンはダブルクリックでも） → 数字のパスワード画面。合っていれば管理人モード
   - パスワードはここに書かない。PBKDF2（SHA-256）の結果だけを持って照合する
   - 管理人モードのあいだ：
     ・あそぶ人は「管理人」。コイン・相棒・復習・ベスト記録などは「…:管理人」のキーに分けて保存し、のんの記録はさわらない
     ・回答ログ（スプレッドシートへの送信）は player が「管理人」の行だけ送らない（のんの未送信分はそのまま送る）
     ・「…:管理人」のキーと hub-admin はクラウド保存に送らない（cloud.js の SKIP）
     ・骨董屋のたなは全部開く、コイン・経験値の「1日1回」「1回目だけ」の制限なし、小づちもいつでも使える（items.js / buddy.js が ADMIN.on を見る）
   - どのページでも上に赤い帯が出て、「終わる」で元にもどる
   - cloud.js のすぐあとに読む（localStorage の書きかえを cloud.js より外側で見るため） */
window.ADMIN = (function () {
  var NAME = "管理人", FLAG = "hub-admin";
  var SALT = "terakoya-admin-v1", ITER = 200000;
  var HASH = "6108d885dd0aea007d49fd5a1c9e0a788f8ba152d39a348f6adc42a240988a03";
  var LS = null; try { LS = window.localStorage; } catch (e) { }
  var SP = Storage.prototype, pGet = SP.getItem, pSet = SP.setItem, pRem = SP.removeItem;
  var on = false; try { on = pGet.call(LS, FLAG) === "1"; } catch (e) { }

  /* 端末ごと・プレイヤーに関係なく保存しているもの（ベスト記録など）も、管理人のあいだは別のキーに */
  var GLOBAL = /^(best_|hub-played$|hiyoshi-found$)/;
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
    ".adm-dots{min-height:34px;font-size:26px;letter-spacing:6px;color:#1d3557;margin-bottom:4px}" +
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
      '<div class="adm-dots" aria-live="polite"></div><div class="adm-msg"></div><div class="adm-keys">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button type="button" data-n="' + n + '">' + n + '</button>'; }).join("") +
      '<button type="button" class="bs" data-bs aria-label="1文字けす">⌫</button><button type="button" data-n="0">0</button><button type="button" class="ok" data-ok>OK</button>' +
      '</div><button type="button" class="x" data-x>やめる</button></div>');
    var box = o.querySelector(".adm-pad"), dots = o.querySelector(".adm-dots"), msg = o.querySelector(".adm-msg");
    function show() { dots.textContent = pin.replace(/./g, "●") || " "; }
    function say(t) { msg.textContent = t; }
    function add(n) { if (busy || pin.length >= 16) return; pin += n; say(""); show(); }
    function back() { if (busy) return; pin = pin.slice(0, -1); show(); }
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
      if (/^[0-9]$/.test(e.key)) add(e.key); else if (e.key === "Backspace") back(); else if (e.key === "Enter") ok();
    };
    show();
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

  return { on: on, name: NAME, pad: pad, bindLongPress: bindLongPress, exit: exit };
})();
