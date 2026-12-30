/* 寺子屋クエスト：和風の効果音（se.js）2026-12-30 木野さん「まずはのんだけに。反応を聞いてから調整したい」
   - 鳴るのは、あそぶ人が「のん」のとき（と、木野さんが確かめるための管理人モード）だけ。ほかの人には音も🔊ボタンも出ない
   - admin.js の終わりが読みこむ。販売版（hanbai）には admin.js がないので入らない。hubkit.js・buddy.js・items.js には書かない（販売版に移るため）
   - 音は se/*.mp3。場面と音の対応：
     正解 ok（琴）／不正解 ng（三味線）／連続正解 combo1〜4（2・3・4・5連続から上。1回目で正解した数。ペア・仕分け・ならべかえは1つずつ数えない）
     コイン coin（「🪙 +N」のお知らせが出たとき。正解の音に重なるので小さめ）／ステージ・章クリア clear／相棒の出世 level／宝箱 box
     相談役の「判断」で正解 saku（陣太鼓。正解の音の代わり）／集中タイムの宝箱が決まったとき end（お寺の鐘）
     「わからない」・ヒントを使い切ったときは鳴らさない（連続は0にもどる）
   - 音を消すボタンは下のメニューの上の帯（.it-stat）の右。端末ごと（hub-se。cloud.js の SKIP で送らない）
   - 出典：琴・三味線は Fluid (R3) General MIDI SoundFont（© 2000-2002, 2008 Frank Wen、MIT）の MP3版
     https://github.com/gleitz/midi-js-soundfonts （CC BY 3.0）を加工。ほかの音は計算で作ったもの */
window.SE = (function () {
  var WHO = ["のん", "管理人"], KEY = "hub-se";
  var BASE = (document.currentScript && document.currentScript.src || "").replace(/se\.js.*$/, "");
  var NAMES = ["ok", "ng", "combo1", "combo2", "combo3", "combo4", "coin", "clear", "level", "box", "saku", "end"];
  var HOLD = { ok: .5, combo1: .6, combo2: .6, combo3: .6, combo4: .8, saku: 1.3, clear: 1.7, level: 1.8, box: 2.5, end: 1.5 };  /* 次の長い音を待たせる秒数 */
  var GAIN = { coin: .45 };
  var Ctx = window.AudioContext || window.webkitAudioContext, ac = null, out = null, raw = {}, buf = {}, busy = 0, streak = 0, btn = null;

  function who() { try { return localStorage.getItem("hub-player") || ""; } catch (e) { return ""; } }
  function mine() { return !!Ctx && WHO.indexOf(who()) >= 0; }
  function muted() { try { return localStorage.getItem(KEY) === "off"; } catch (e) { return false; } }
  function live() { return mine() && !muted(); }

  function load(n) {
    return raw[n] = raw[n] || fetch(BASE + "se/" + n + ".mp3?v=1").then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(function () { delete raw[n]; return null; });
  }
  function decode(n) {
    return buf[n] = buf[n] || load(n).then(function (b) {
      if (!b) { delete buf[n]; return null; }
      return new Promise(function (ok) { ac.decodeAudioData(b.slice(0), ok, function () { ok(null); }); });
    });
  }
  /* 音は、画面を1回さわってからでないと鳴らせない（ブラウザのきまり）。さわったときに用意する */
  function wake() {
    if (!live()) return;
    if (!ac) { ac = new Ctx(); out = ac.createGain(); out.connect(ac.destination); NAMES.forEach(decode); }
    if (ac.state !== "running") { try { ac.resume(); } catch (e) { } }
  }
  ["pointerdown", "touchend", "click", "keydown"].forEach(function (t) { document.addEventListener(t, wake, true); });

  /* wait：前の音が終わるころまで待ってから鳴らす（クリア・出世・鐘）。delay：少しあとに重ねる（コイン） */
  function play(n, wait, delay) {
    if (!live() || !ac) return;
    var asked = Date.now();
    decode(n).then(function (b) {
      if (!b || !live() || ac.state !== "running" || Date.now() - asked > 800) return;   /* おくれた音は鳴らさない */
      var at = ac.currentTime + (delay || 0); if (wait) at = Math.max(at, Math.min(busy, at + 2));
      var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = GAIN[n] || 1;
      s.connect(g); g.connect(out); s.start(at);
      if (HOLD[n]) busy = Math.max(busy, at + HOLD[n]);
      if (api.log) api.log.push(n);
    });
  }

  function onAnswer(r) {
    if (!r || r.ev !== "回答") return;
    if (r.ok === "×") { streak = 0; if (!/^（/.test(r.ans || "")) play("ng"); return; }
    if (r.ok !== "○") return;
    var one = /^(ペア|ならべかえ|流れ|仕分け)$/.test(r.kind || "");
    if (!one && r.tryNo === 1 && r.step !== "4択で再挑戦") streak++;
    if (r.step === "判断") play("saku");
    else if (!one && r.tryNo === 1 && streak > 1) play("combo" + Math.min(streak - 1, 4));
    else play("ok");
  }
  function onNode(e) {
    if (e.nodeType !== 1 || !live()) return;
    var c = e.classList, t = e.textContent || "";
    if (c.contains("bd-over")) play("level", true);
    else if (c.contains("it-toast")) { if (/🪙\s*\+\d/.test(t)) play("coin", false, .45); else if (/集中できた/.test(t)) play("end", true); }
    else if (c.contains("it-over") && /出世ボーナス\s*🪙\s*\+/.test(t)) play("coin");
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".it-chest .ch");
    if (b && !b.closest(".picked")) play("box");
  }, true);

  function button() {
    var bar = document.querySelector(".it-stat");
    if (!mine() || !bar) { if (btn) { btn.remove(); btn = null; } return; }
    if (!btn) {
      btn = document.createElement("button"); btn.type = "button"; btn.className = "c se-btn"; btn.style.cssText = "min-width:44px;min-height:32px;justify-content:center";
      btn.onclick = function () {
        try { localStorage.setItem(KEY, muted() ? "on" : "off"); } catch (e) { }
        if (out) out.gain.value = muted() ? 0 : 1;
        paint(); if (!muted()) { wake(); setTimeout(function () { play("ok"); }, 60); }
      };
    }
    if (btn.parentNode !== bar) { bar.appendChild(btn); paint(); }
  }
  function paint() { btn.textContent = muted() ? "🔇" : "🔊"; btn.setAttribute("aria-label", muted() ? "効果音を出す" : "効果音を消す"); }

  function hook() {
    if (window.BUDDY && !BUDDY.__se) {
      var a = BUDDY.onAnswer; BUDDY.__se = 1;
      BUDDY.onAnswer = function (r) { try { onAnswer(r); } catch (e) { } return a.apply(this, arguments); };
    }
    if (window.HUB && !HUB.__se) {
      var m = HUB.mark; HUB.__se = 1;
      HUB.mark = function (ev) { try { if (/クリア|エンディング/.test(ev)) play("clear", true); } catch (e) { } return m.apply(this, arguments); };
    }
    if (document.body && !hook.ob) { hook.ob = new MutationObserver(function (l) { l.forEach(function (x) { [].forEach.call(x.addedNodes, onNode); }); }); hook.ob.observe(document.body, { childList: true }); }
    button();
  }
  function ready() { hook(); if (live()) NAMES.forEach(load); }
  hook(); document.addEventListener("DOMContentLoaded", hook);
  if (document.readyState === "complete") ready(); else window.addEventListener("load", ready);
  setInterval(button, 1000);   /* あそぶ人を切りかえたとき・帯があとからできたとき */
  var api = { play: play, log: null };
  return api;
})();
