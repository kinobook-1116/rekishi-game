/* 寺子屋クエスト：和風の効果音（se.js）2026-12-30 木野さん「まずはのんだけに。反応を聞いてから調整したい」
   - 鳴るのは、あそぶ人が「のん」のとき（と、木野さんが確かめるための管理人モード）だけ。ほかの人には音も🔊ボタンも出ない
   - admin.js の終わりが読みこむ。販売版（hanbai）には admin.js がないので入らない。hubkit.js・buddy.js・items.js には書かない（販売版に移るため）
   - 音は se/*.mp3。場面と音の対応：
     正解 ok（琴。ピンポーンと下がる）／連続正解 combo1〜4（2・3・4・5連続から上。1つごとに高くなり、5連続からはドミソと上がって締める。2027-01-01 木野さん。
     1回目で正解した数。ペア・仕分け・ならべかえは数えず ok のまま。まちがい・「わからない」で0にもどる）／不正解 ng（三味線。「わからない」・ヒントを使い切ったときは鳴らさない）／ステージ・章クリア clear／相棒の出世 level（太鼓と尺八）／宝箱 box
     相談役の正解も ok（陣太鼓はやめた。2027-01-01 木野さん）／集中タイムの宝箱が決まったとき end（お寺の鐘）
     クリック・コインは音なし（2026-12-31 木野さん）
   - 音を消すボタンは下のメニューの上の帯（.it-stat）の右。端末ごと（hub-se。cloud.js の SKIP で送らない）
   - 出典：琴・三味線・尺八は Fluid (R3) General MIDI SoundFont（© 2000-2002, 2008 Frank Wen、MIT）の MP3版
     https://github.com/gleitz/midi-js-soundfonts （CC BY 3.0）を加工。ほかの音は計算で作ったもの */
window.SE = (function () {
  var WHO = ["のん", "管理人"], KEY = "hub-se";
  var BASE = (document.currentScript && document.currentScript.src || "").replace(/se\.js.*$/, "");
  var NAMES = ["ok", "ng", "combo1", "combo2", "combo3", "combo4", "clear", "level", "box", "end"];
  var HOLD = { ok: .8, combo1: .8, combo2: .8, combo3: .8, combo4: .6, clear: 1.7, level: 1.8, box: 2.5, end: 1.5 };  /* 次の長い音を待たせる秒数 */
  var Ctx = window.AudioContext || window.webkitAudioContext, ac = null, out = null, raw = {}, buf = {}, busy = 0, streak = 0, btn = null;

  function who() { try { return localStorage.getItem("hub-player") || ""; } catch (e) { return ""; } }
  function mine() { return !!Ctx && WHO.indexOf(who()) >= 0; }
  function muted() { try { return localStorage.getItem(KEY) === "off"; } catch (e) { return false; } }
  function live() { return mine() && !muted(); }

  function load(n) {
    return raw[n] = raw[n] || fetch(BASE + "se/" + n + ".mp3?v=8").then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(function () { delete raw[n]; return null; });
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

  /* wait：前の音が終わるころまで待ってから鳴らす（クリア・出世・鐘） */
  function play(n, wait) {
    if (!live() || !ac) return;
    var asked = Date.now();
    decode(n).then(function (b) {
      if (!b || !live() || ac.state !== "running" || Date.now() - asked > 800) return;   /* おくれた音は鳴らさない */
      var at = ac.currentTime; if (wait) at = Math.max(at, Math.min(busy, at + 2));
      var s = ac.createBufferSource(); s.buffer = b; s.connect(out); s.start(at);
      if (HOLD[n]) busy = Math.max(busy, at + HOLD[n]);
      if (api.log) api.log.push(n);
    });
  }

  function onAnswer(r) {
    if (!r || r.ev !== "回答") return;
    if (r.ok === "×") { streak = 0; if (!/^（/.test(r.ans || "")) play("ng"); return; }
    if (r.ok !== "○") return;
    var up = r.tryNo === 1 && r.step !== "4択で再挑戦" && !/^(ペア|ならべかえ|流れ|仕分け)$/.test(r.kind || "");
    if (up) streak++;
    play(up && streak > 1 ? "combo" + Math.min(streak - 1, 4) : "ok");
  }
  function onNode(e) {
    if (e.nodeType !== 1 || !live()) return;
    var c = e.classList, t = e.textContent || "";
    if (c.contains("bd-over")) play("level", true);
    else if (c.contains("it-toast") && /集中できた/.test(t) && !/🪙/.test(t)) play("end", true);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".it-chest .ch");
    if (b && !b.closest(".picked")) play("box");
  }, true);

  function button() {
    var bar = document.querySelector(".it-stat");
    if (!mine() || !bar) { if (btn) { btn.remove(); btn = null; } return; }
    if (!btn) {
      btn = document.createElement("button"); btn.type = "button"; btn.className = "c se-btn"; 
      btn.onclick = function () {
        try { localStorage.setItem(KEY, muted() ? "on" : "off"); } catch (e) { }
        if (out) out.gain.value = muted() ? 0 : 1;
        paint(); if (!muted()) { wake(); setTimeout(function () { play("ok"); }, 60); }
      };
    }
    if (btn.parentNode !== bar) { bar.appendChild(btn); paint(); }
  }
/* 絵文字の🔊は小さくて見えにくかったので、大きなスピーカーの絵に（2026-12-31 木野さん）。音あり＝紺に白、音なし＝白に灰色の✕ */
  function paint() {
    var m = muted(), wide = window.innerWidth >= 480;
    btn.style.cssText = "flex:0 0 auto;display:flex;flex-direction:row;align-items:center;justify-content:center;gap:6px;min-width:44px;height:36px;padding:0 " + (window.innerWidth < 380 ? 4 : 12) + "px;border-radius:99px;font-size:14px;border:2px solid " + (m ? "#8a8a90;background:#fff;color:#66666c" : "#1d3557;background:#1d3557;color:#fff");
    btn.innerHTML = '<svg viewBox="0 0 32 24" width="37" height="28" aria-hidden="true" style="display:block;flex:none"><path d="M2 8.5h5.5L15 2v20l-7.500-6.500H2z" fill="currentColor"/>' +
      '<path d="' + (m ? "M20 7.500l9 9M29 7.500l-9 9" : "M19 8a5.500 5.500 0 0 1 0 8M22.500 4.800a10 10 0 0 1 0 14.400M26 1.800a14.500 14.500 0 0 1 0 20.400") + '" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>' + (wide ? "<span>" + (m ? "音なし" : "音あり") + "</span>" : "");
    btn.setAttribute("aria-label", m ? "効果音を出す（いまは音なし）" : "効果音を消す（いまは音あり）"); btn.title = m ? "音を出す" : "音を消す";
  }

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
