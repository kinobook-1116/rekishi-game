/* 寺子屋クエスト：ログインとクラウド保存（cloud.js）
   - どのページでも <head> の最初に読みこむ（ゲームが localStorage を読む前に動くように）
   - localStorage への書きこみを見はって、キーごとに「値と更新時刻」をクラウド保存用の
     Apps Script（tools/gas/cloud-save.gs）へ送る。ページを開いたときは、ほかの端末で
     進んだ分を受けとって、変わっていれば1回だけ読みなおす
   - 初めてログインした端末では、その端末のデータをクラウドへ引っ越す。クラウドにも
     ちがう値があるときはクラウドを残し、端末の値は消さずにクラウドの「控え」に入れる
     （ベスト記録のような数字は大きい方を残す）
   - EXEC と CLIENT_ID が空のあいだは何もしない */
/* 🪙 をどの機械でも金貨に（2026-12-18 木野さん）：絵文字はOSごとにデザインがちがい、Appleは銀貨になる。
   Google（Noto Color Emoji）の🪙1文字だけのフォントを、ページで使っている字体に「🪙だけ」足す。
   COLRv1（Chrome・Edge・Firefox）と SVG（Safari）の2つ。fonts/ に置いてある */
(function () {
  try {
    var b = (document.currentScript && document.currentScript.src || "").replace(/[^\/]*$/, "") + "fonts/";
    var src = 'url(' + b + 'coin-colr.woff2) format("woff2") tech(color-COLRv1),url(' + b + 'coin-svg.woff2) format("woff2") tech(color-SVG),url(' + b + 'coin-svg.woff2) format("woff2")';
    var css = ["M PLUS 1p", "Zen Maru Gothic", "Zen Kaku Gothic New", "Shippori Mincho B1", "DotGothic16"].map(function (f) {
      return '@font-face{font-family:"' + f + '";src:' + src + ';unicode-range:U+1FA99;font-display:block}';
    }).join("");
    var st = document.createElement("style"); st.id = "coin-font"; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  } catch (e) { }
})();
window.CLOUD = (function () {
  var EXEC = "";
  var CLIENT_ID = "";
  var ON = !!(EXEC && CLIENT_ID);

  var LS = window.localStorage, SP = Storage.prototype;
  var oSet = SP.setItem, oRem = SP.removeItem, oGet = SP.getItem;
  var SKIP = /^(hub-pending|hub-items-pending|cloud-|hub-admin|hub-bdpos|hub-sel$|hub-se$|hub-subj$|hanbai-)|:管理人$/;  /* :管理人 は管理人モード（admin.js）の記録。hanbai- は同じサイトにある販売版の記録。hub-bdpos は相棒を置いた場所、hub-sel・hub-subj はホームでえらんだ時代・分野・教科（どれも端末ごと。送ると、ほかの端末でえらんだものに勝手に変わる）。どれもクラウドに送らない */
  function get(k) { try { return oGet.call(LS, k); } catch (e) { return null; } }
  function set(k, v) { try { oSet.call(LS, k, v); } catch (e) { } }
  function rem(k) { try { oRem.call(LS, k); } catch (e) { } }
  function J(k, d) { try { return JSON.parse(get(k) || "null") || d; } catch (e) { return d; } }

  var meta = J("cloud-meta", {}), dirty = J("cloud-dirty", {});
  function saveMeta() { set("cloud-meta", JSON.stringify(meta)); set("cloud-dirty", JSON.stringify(dirty)); }
  function token() { return get("cloud-token") || ""; }
  function user() { return J("cloud-user", null); }
  function gameKeys() {
    var a = [];
    try { for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (k && !SKIP.test(k)) a.push(k); } } catch (e) { }
    return a;
  }

  var state = "idle", listeners = [];
  function setState(s) { state = s; listeners.forEach(function (f) { try { f(s); } catch (e) { } }); }

  /* --- 書きこみを見はる --- */
  var timer = null;
  function touch(k) {
    if (!ON || !token() || SKIP.test(k)) return;
    var t = Date.now(); if (meta[k] && meta[k] >= t) t = meta[k] + 1;
    meta[k] = t; dirty[k] = 1; saveMeta();
    if (!timer) timer = setTimeout(flush, 15000);
  }
  SP.setItem = function (k, v) { oSet.call(this, k, v); if (this === LS) touch(String(k)); };
  SP.removeItem = function (k) { oRem.call(this, k); if (this === LS) touch(String(k)); };

  function call(body, keep) {
    var s = JSON.stringify(body);
    return fetch(EXEC, { method: "POST", credentials: "omit", keepalive: !!keep && s.length < 60000,
      headers: { "Content-Type": "text/plain;charset=utf-8" }, body: s })
      .then(function (r) { return r.json(); })
      .then(function (r) { if (r && r.err === "login") { dropLogin(); } return r; });
  }

  /* --- 送る --- */
  var sending = false;
  function flush(keep) {
    timer = null;
    if (!ON || !token()) return Promise.resolve();
    if (sending) { if (!timer) timer = setTimeout(flush, 1500); return Promise.resolve(); }
    var keys = Object.keys(dirty); if (!keys.length) { setState("saved"); return Promise.resolve(); }
    var items = {}, sent = {};
    keys.forEach(function (k) { items[k] = { v: get(k), t: meta[k] || Date.now() }; sent[k] = items[k].t; });
    sending = true; setState("saving");
    return call({ op: "push", token: token(), items: items }, keep === true).then(function (r) {
      sending = false;
      if (!r || !r.ok) { setState("error"); return; }
      keys.forEach(function (k) { if (meta[k] === sent[k]) delete dirty[k]; });
      saveMeta();
      if (Object.keys(dirty).length) timer = setTimeout(flush, 500); else setState("saved");
    }).catch(function () { sending = false; setState("error"); });
  }

  /* --- 受けとる：新しい方を残す --- */
  function numOf(v) { return v !== null && v !== "" && isFinite(+v) ? +v : null; }
  function apply(data, first) {
    var changed = false, backup = {}, now = Date.now();
    data = data || {};
    Object.keys(data).forEach(function (k) {
      if (SKIP.test(k)) return;
      var s = data[k], lv = get(k);
      if (first) {
        if (lv === null) { if (s.v !== null) { set(k, s.v); changed = true; } meta[k] = s.t; return; }
        if (s.v === lv) { meta[k] = s.t; delete dirty[k]; return; }
        if (dirty[k] && meta[k] > s.t) return;
        var a = numOf(lv), b = numOf(s.v);
        if (a !== null && b !== null && a > b) { meta[k] = now; dirty[k] = 1; return; }
        if (s.v === null) { meta[k] = now; dirty[k] = 1; return; }
        backup[k] = lv; set(k, s.v); meta[k] = s.t; delete dirty[k]; changed = true; return;
      }
      if (meta[k] && meta[k] >= s.t) return;
      if (s.v === null) { if (lv !== null) { rem(k); changed = true; } }
      else if (s.v !== lv) { set(k, s.v); changed = true; }
      meta[k] = s.t; delete dirty[k];
    });
    gameKeys().forEach(function (k) {
      if (!data[k]) { if (!meta[k]) meta[k] = now; dirty[k] = 1; }
    });
    saveMeta();
    return { changed: changed, backup: backup };
  }

  function pull(force) {
    if (!ON || !token()) return Promise.resolve(false);
    var last = +(sessionStorage.getItem("cloud-pulled") || 0);
    if (!force && Date.now() - last < 20000) { if (Object.keys(dirty).length) flush(); return Promise.resolve(false); }
    setState("loading");
    return call({ op: "pull", token: token() }).then(function (r) {
      if (!r || !r.ok) { setState(token() ? "error" : "out"); return false; }
      sessionStorage.setItem("cloud-pulled", String(Date.now()));
      var res = apply(r.data, false);
      if (Object.keys(dirty).length) flush(); else setState("saved");
      if (res.changed && !sessionStorage.getItem("cloud-reloaded")) {
        sessionStorage.setItem("cloud-reloaded", "1"); location.reload(); return true;
      }
      sessionStorage.removeItem("cloud-reloaded");
      return res.changed;
    }).catch(function () { setState("error"); return false; });
  }

  /* --- ログイン・ログアウト --- */
  function onCredential(resp) {
    setState("loading");
    call({ op: "login", idToken: resp.credential }).then(function (r) {
      if (!r || !r.ok) { setState("out"); alertMsg(r && r.err === "allow" ? "このアカウントでは使えません。" : "ログインできませんでした。"); return; }
      set("cloud-token", r.token); set("cloud-user", JSON.stringify(r.user));
      var res = apply(r.data, true);
      var b = Object.keys(res.backup).length ? res.backup : null;
      var items = {};
      Object.keys(dirty).forEach(function (k) { items[k] = { v: get(k), t: meta[k] }; });
      return call({ op: "push", token: r.token, items: items, backup: b }).then(function (p) {
        if (p && p.ok) { dirty = {}; saveMeta(); }
        sessionStorage.setItem("cloud-pulled", String(Date.now()));
        setState("saved");
        location.reload();
      });
    }).catch(function () { setState("error"); alertMsg("ログインできませんでした。通信を確かめてください。"); });
  }
  function dropLogin() { rem("cloud-token"); rem("cloud-user"); setState("out"); }
  function logout() {
    flush().then(function () {
      if (Object.keys(dirty).length) { alertMsg("まだ保存できていない記録があります。通信を確かめてから、もう一度ログアウトしてください。"); return; }
      var t = token();
      call({ op: "logout", token: t }).catch(function () { });
      /* この端末からは記録を消す（クラウドには残っている）。ほかの人がログインしても混ざらないように */
      gameKeys().forEach(rem);
      ["cloud-token", "cloud-user", "cloud-meta", "cloud-dirty"].forEach(rem);
      meta = {}; dirty = {};
      location.reload();
    });
  }
  var msgEl = null;
  function alertMsg(s) { if (msgEl) { msgEl.textContent = s; msgEl.hidden = false; } }

  /* --- 目次のログイン欄 --- */
  function gis(cb) {
    if (window.google && google.accounts && google.accounts.id) return cb();
    var s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true;
    s.onload = cb; document.head.appendChild(s);
  }
  function mount(el) {
    if (!ON || !el) return;
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    var LABEL = { saving: "保存中…", saved: "保存ずみ ✓", loading: "読みこみ中…", error: "いまは保存できていません（あとで送ります）", idle: "クラウドに保存" };
    function draw() {
      var u = user();
      if (token() && u) {
        el.innerHTML = '<span class="cl-ic">☁</span><span class="cl-who">' + esc(u.name || u.email) + '</span>' +
          '<span class="cl-st" data-st="' + state + '">' + (LABEL[state] || "") + '</span>' +
          '<button type="button" class="cl-out">ログアウト</button><span class="cl-msg" hidden></span>';
        el.querySelector(".cl-out").onclick = function () { if (confirm("ログアウトしますか？（記録はクラウドに残ります）")) logout(); };
      } else {
        el.innerHTML = '<span class="cl-ic">☁</span><span class="cl-txt">ログインすると、どの端末でも続きから遊べます</span>' +
          '<span class="cl-btn"></span><span class="cl-msg" hidden></span>';
        gis(function () {
          google.accounts.id.initialize({ client_id: CLIENT_ID, callback: onCredential, ux_mode: "popup", auto_select: false });
          google.accounts.id.renderButton(el.querySelector(".cl-btn"), { type: "standard", size: "medium", text: "signin_with", shape: "pill", locale: "ja" });
        });
      }
      msgEl = el.querySelector(".cl-msg");
    }
    listeners.push(function () {
      var st = el.querySelector(".cl-st");
      if (st && token()) { st.textContent = LABEL[state] || ""; st.dataset.st = state; } else draw();
    });
    draw();
  }

  if (ON) {
    if (token() && !user()) dropLogin();
    window.addEventListener("pagehide", function () { flush(true); });
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(true); });
    pull(false);
  }
  return { on: ON, mount: mount, pull: pull, flush: flush, user: function () { return token() ? user() : null; },
    state: function () { return state; }, _cfg: function (e, c) { EXEC = e; CLIENT_ID = c; ON = !!(e && c); } };
})();
