/* ===== 歴史ゲーム館：相棒（育成と相棒カード） =====
   - 保存はこの端末の localStorage（プレイヤーごと）
   - 経験値は「1回目で正解」のときだけ。同じ問題は1日1回まで。前にまちがえた問題を1回目で正解するとボーナス */
window.BUDDY = (function () {
  var ANIMALS = [["hamster", "ハムスター"], ["mouse", "ねずみ"], ["rabbit", "うさぎ"], ["cat", "ねこ"]];
  var RANKS = ["寺子屋の子", "見習い役人", "若年寄", "老中", "大老"];
  var TH = [0, 100, 300, 600, 1000];
  var BASE = (document.currentScript && document.currentScript.src || "").replace(/buddy\.js.*$/, "");
  var hubEl = null;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function player() { try { return localStorage.getItem("hub-player") || ""; } catch (e) { return ""; } }
  function key() { return "hub-buddy:" + player(); }
  function load() { try { return JSON.parse(localStorage.getItem(key()) || "null"); } catch (e) { return null; } }
  function save(s) { try { localStorage.setItem(key(), JSON.stringify(s)); } catch (e) { } }
  function lvOf(xp) { var l = 0; for (var i = 0; i < TH.length; i++) if (xp >= TH[i]) l = i; return l; }
  function img(a, l) { return BASE + "img/buddy/" + a + "_" + (l + 1) + ".webp"; }
  function aname(a) { for (var i = 0; i < ANIMALS.length; i++) if (ANIMALS[i][0] === a) return ANIMALS[i][1]; return ""; }
  function today() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function pet(s) { return s && s.cur ? s.pets[s.cur] : null; }

  /* ---------- 見た目（CSS） ---------- */
  var css = "" +
    ".bd-float{position:fixed;right:14px;bottom:10px;width:112px;z-index:9000;pointer-events:none;text-align:center;font-family:'Zen Maru Gothic','Hiragino Maru Gothic ProN',sans-serif}" +
    ".bd-float img{width:100%;height:auto;transform-origin:50% 100%;animation:bd-idle 2.4s ease-in-out infinite}" +
    ".bd-float .bd-tag{display:inline-block;margin-top:-4px;background:#1d3557;color:#fff;font-size:12px;font-weight:700;border-radius:99px;padding:2px 10px;white-space:nowrap}" +
    ".bd-float .bd-mini{height:6px;border-radius:9px;background:#fff;border:1px solid #e6d9bf;margin:4px 8px 0;overflow:hidden}" +
    ".bd-float .bd-mini i{display:block;height:100%;background:#e3b23c;transition:width .6s}" +
    "@media(max-width:820px){.bd-float{width:76px;right:6px}.bd-float .bd-tag{font-size:11px}}" +
    "@keyframes bd-idle{0%,100%{transform:scale(1,1)}50%{transform:scale(1.02,.97)}}" +
    ".bd-joy{animation:bd-joy .7s ease-out!important}" +
    "@keyframes bd-joy{30%{transform:translateY(-40px) rotate(-6deg)}55%{transform:translateY(0) scale(1.08,.9)}75%{transform:translateY(-12px) rotate(4deg)}}" +
    ".bd-sad{animation:bd-sad .9s ease-in-out!important}" +
    "@keyframes bd-sad{20%{transform:translateX(-6px) rotate(-4deg)}40%{transform:translateX(6px) rotate(4deg)}65%{transform:translateY(5px) scale(1,.93)}}" +
    ".bd-pop{position:absolute;left:50%;top:-8px;transform:translateX(-50%);font-weight:900;font-size:20px;color:#d8452f;animation:bd-pop 1.1s ease-out forwards;text-shadow:0 2px 0 #fff;white-space:nowrap}" +
    "@keyframes bd-pop{to{opacity:0;transform:translate(-50%,-34px)}}" +
    ".bd-over{position:fixed;inset:0;z-index:9500;background:rgba(29,53,87,.72);display:flex;align-items:center;justify-content:center;padding:16px;font-family:'Zen Maru Gothic','Hiragino Maru Gothic ProN',sans-serif}" +
    ".bd-box{background:#fbf5e8;border-radius:24px;padding:22px 22px 18px;max-width:380px;width:100%;text-align:center;color:#3b2a1e;animation:bd-in .4s ease-out}" +
    "@keyframes bd-in{from{transform:scale(.8);opacity:0}}" +
    ".bd-box h3{margin:0 0 6px;font-size:22px;font-weight:900}" +
    ".bd-box p{margin:6px 0 12px;font-weight:700}" +
    ".bd-box button{font:inherit;font-weight:900;font-size:17px;min-height:48px;padding:8px 28px;border-radius:14px;border:0;background:#e3b23c;color:#3b2a1e;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.15)}" +
    ".bd-card{width:170px;height:226px;margin:6px auto 12px;perspective:700px}" +
    ".bd-card .in{position:relative;width:100%;height:100%;transition:transform .9s .5s;transform-style:preserve-3d}" +
    ".bd-card.got .in{transform:rotateY(180deg)}" +
    ".bd-face{position:absolute;inset:0;border-radius:14px;backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;border:4px solid #e6d9bf;padding:8px}" +
    ".bd-back{background:repeating-linear-gradient(45deg,#1d3557 0 9px,#24406a 9px 18px);border-color:#1d3557;color:#fff;font-size:40px;font-weight:900}" +
    ".bd-front{transform:rotateY(180deg);background:#fff}" +
    ".bd-front img{max-width:100%;max-height:74%}" +
    ".bd-front b{font-size:14px;margin-top:4px;line-height:1.3}" +
    ".bd-r5 .bd-front{border-color:#e3b23c;background:#fff8e1}" +
    ".bd-flash{animation:bd-flash 1.4s ease}" +
    "@keyframes bd-flash{0%{filter:none;transform:scale(1)}40%{filter:brightness(3);transform:scale(1.15) rotate(360deg)}100%{filter:none;transform:scale(1) rotate(720deg)}}" +
    "@media(prefers-reduced-motion:reduce){.bd-float img,.bd-joy,.bd-sad,.bd-flash,.bd-card .in,.bd-box{animation:none!important;transition:none!important}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---------- ゲーム画面の小さな相棒 ---------- */
  var floatEl = null;
  function mountFloat() {
    if (hubEl) return;
    var s = load(), p = pet(s);
    if (!p) return;
    if (!floatEl) { floatEl = document.createElement("div"); floatEl.className = "bd-float"; floatEl.setAttribute("aria-hidden", "true"); document.body.appendChild(floatEl); }
    var lv = lvOf(p.xp);
    var pct = lv >= 4 ? 100 : Math.round((p.xp - TH[lv]) / (TH[lv + 1] - TH[lv]) * 100);
    floatEl.innerHTML = '<img src="' + img(s.cur, lv) + '" alt=""><div><span class="bd-tag">' + esc(p.name || aname(s.cur)) + '</span></div><div class="bd-mini"><i style="width:' + pct + '%"></i></div>';
  }
  function react(cls, text) {
    var targets = [];
    if (floatEl) targets.push(floatEl);
    if (hubEl) { var h = hubEl.querySelector(".bd-hubpet"); if (h) targets.push(h.parentNode); }
    targets.forEach(function (box) {
      var im = box.querySelector("img"); if (!im) return;
      im.classList.remove("bd-joy", "bd-sad"); void im.offsetWidth; im.classList.add(cls);
      setTimeout(function () { im.classList.remove(cls); }, 900);
      if (text) { var t = document.createElement("div"); t.className = "bd-pop"; t.textContent = text; box.style.position = box.style.position || "relative"; box.appendChild(t); setTimeout(function () { t.remove(); }, 1100); }
    });
  }

  /* ---------- 出世（進化）の演出 ---------- */
  function evolveShow(a, lv, name, onClose) {
    var o = document.createElement("div"); o.className = "bd-over";
    o.innerHTML = '<div class="bd-box" role="dialog" aria-label="出世した"><h3>出世した！</h3>' +
      '<p>' + esc(name) + 'は「' + RANKS[lv] + '」になった</p>' +
      '<div class="bd-card ' + (lv === 4 ? "bd-r5" : "") + '"><div class="in"><div class="bd-face bd-back">？</div>' +
      '<div class="bd-face bd-front"><img src="' + img(a, lv) + '" alt=""><b>' + esc(aname(a)) + '<br>' + RANKS[lv] + '</b></div></div></div>' +
      '<p style="font-size:14px">相棒カードを手に入れた！</p><button type="button">やったね！</button></div>';
    document.body.appendChild(o);
    setTimeout(function () { var c = o.querySelector(".bd-card"); if (c) c.classList.add("got"); }, 50);
    o.querySelector("button").onclick = function () { o.remove(); if (onClose) onClose(); };
  }

  /* ---------- 答えを受け取る（HUB.log から呼ばれる） ---------- */
  function onAnswer(r) {
    var s = load(), p = pet(s);
    if (!p || !r || r.ev !== "回答" || (r.ok !== "○" && r.ok !== "×")) return;
    var qk = [r.game, r.sec, r.q, r.step].join("|");
    s.missed = s.missed || {};
    if (r.ok === "×") { if (r.tryNo === 1) s.missed[qk] = 1; save(s); react("bd-sad"); return; }
    if (r.tryNo !== 1) { react("bd-joy"); return; }
    var d = today();
    if (!s.day || s.day.date !== d) s.day = { date: d, keys: {} };
    if (s.day.keys[qk]) { react("bd-joy"); save(s); return; }
    var gain = 10;
    if (s.missed[qk]) { gain += 10; delete s.missed[qk]; }
    s.day.keys[qk] = 1;
    var before = lvOf(p.xp); p.xp += gain; var after = lvOf(p.xp);
    save(s);
    react("bd-joy", "+" + gain + (gain > 10 ? " ふくしゅう！" : ""));
    mountFloat(); if (hubEl) renderHub();
    if (after > before) setTimeout(function () { evolveShow(s.cur, after, p.name || aname(s.cur), function () { if (hubEl) renderHub(); }); }, 700);
  }

  /* ---------- 目次ページ：相棒コーナー ---------- */
  function renderHub() {
    if (!hubEl) return;
    var pl = player();
    if (!pl) { hubEl.innerHTML = '<div class="bd-hub"><p class="bd-note">「だれがあそぶ？」をえらぶと、相棒に会えるよ。</p></div>'; return; }
    var s = load();
    if (!s || !s.cur || s.choosing) { renderChoose(s); return; }
    var p = pet(s), lv = lvOf(p.xp);
    var next = lv >= 4 ? "さいこうの位！" : "つぎの出世まで あと " + (TH[lv + 1] - p.xp);
    var pct = lv >= 4 ? 100 : Math.round((p.xp - TH[lv]) / (TH[lv + 1] - TH[lv]) * 100);
    var cards = ANIMALS.map(function (A) {
      var pp = s.pets[A[0]], l = pp ? lvOf(pp.xp) : -1;
      return '<div class="bd-row"><span class="bd-rowname">' + A[1] + '</span>' + RANKS.map(function (r, i) {
        var got = i <= l;
        return '<div class="bd-mc ' + (got ? "got" : "") + (i === 4 && got ? " r5" : "") + '" title="' + (got ? A[1] + "・" + r : "まだ") + '">' + (got ? '<img src="' + img(A[0], i) + '" alt="' + A[1] + r + '">' : "？") + '</div>';
      }).join("") + '</div>';
    }).join("");
    var nOwned = ANIMALS.reduce(function (n, A) { var pp = s.pets[A[0]]; return n + (pp ? lvOf(pp.xp) + 1 : 0); }, 0);
    var canNew = lv >= 4 && ANIMALS.some(function (A) { return !s.pets[A[0]]; });
    hubEl.innerHTML = '<div class="bd-hub">' +
      '<div class="bd-main"><div class="bd-stage"><img class="bd-hubpet" src="' + img(s.cur, lv) + '" alt="' + esc(p.name) + '"></div>' +
      '<div class="bd-info"><div class="bd-rank">' + RANKS[lv] + '</div><div class="bd-name">' + esc(p.name || aname(s.cur)) + '<small>（' + aname(s.cur) + '）</small></div>' +
      '<div class="bd-bar"><i style="width:' + pct + '%"></i></div><div class="bd-next">レベル ' + (lv + 1) + '／5　' + next + '</div>' +
      '<p class="bd-note">1回目で正解すると経験値+10。まちがえた問題を、べつの日に1回目で正解するとボーナス+10。</p>' +
      (canNew ? '<button type="button" class="bd-btn" data-act="new">新しい相棒をむかえる</button>' : '') +
      '</div></div>' +
      '<div class="bd-shelfhead">相棒カード　' + nOwned + '／20</div><div class="bd-shelf">' + cards + '</div></div>';
  }
  function renderChoose(s) {
    var started = (s && s.pets) || {};
    var opts = ANIMALS.filter(function (A) { return !started[A[0]]; });
    hubEl.innerHTML = '<div class="bd-hub"><div class="bd-choosehead">' + (s && s.cur ? "新しい相棒をえらんでね" : "いっしょに出世する相棒をえらんでね") + '</div>' +
      '<div class="bd-choose">' + opts.map(function (A) {
        return '<button type="button" class="bd-opt" data-a="' + A[0] + '"><img src="' + img(A[0], 0) + '" alt=""><span>' + A[1] + '</span></button>';
      }).join("") + '</div>' +
      '<div class="bd-namerow"><label for="bdName">名前をつけてね</label><input id="bdName" maxlength="10" placeholder="例：もちまる"></div>' +
      '<p class="bd-err" id="bdErr" role="alert"></p>' +
      (s && s.cur ? '<button type="button" class="bd-btn bd-ghost" data-act="cancel">やめる</button>' : '') + '</div>';
  }
  function hubClick(e) {
    var b = e.target.closest("button"); if (!b || !hubEl.contains(b)) return;
    var s = load() || { pets: {} };
    if (b.dataset.act === "new") { s.choosing = true; save(s); renderHub(); return; }
    if (b.dataset.act === "cancel") { delete s.choosing; save(s); renderHub(); return; }
    if (b.dataset.a) {
      var nm = (document.getElementById("bdName") || {}).value || "";
      nm = nm.trim();
      if (!nm) { var er = document.getElementById("bdErr"); if (er) er.textContent = "先に名前を入れてね"; return; }
      s.pets = s.pets || {}; s.pets[b.dataset.a] = { xp: 0, name: nm.slice(0, 10) }; s.cur = b.dataset.a; delete s.choosing;
      save(s); renderHub();
      setTimeout(function () { react("bd-joy", "よろしくね！"); }, 50);
    }
  }
  var hubCss = "" +
    ".bd-hub{background:var(--card,#fffdf7);border:2px solid var(--line,#e6d9bf);border-radius:20px;padding:18px;margin:0 0 28px}" +
    ".bd-main{display:grid;grid-template-columns:200px minmax(0,1fr);gap:18px;align-items:center}" +
    "@media(max-width:600px){.bd-main{grid-template-columns:1fr;text-align:center}}" +
    ".bd-stage{position:relative;height:220px;border-radius:16px;background:#dcecf7;overflow:visible;display:flex;align-items:flex-end;justify-content:center;border-bottom:26px solid #c9a874}" +
    ".bd-stage img{height:190px;width:auto;margin-bottom:-14px;transform-origin:50% 100%;animation:bd-idle 2.4s ease-in-out infinite}" +
    ".bd-rank{display:inline-block;background:#1d3557;color:#fff;border-radius:99px;padding:2px 14px;font-weight:900;font-size:14px}" +
    ".bd-name{font-size:26px;font-weight:900;line-height:1.3;margin:4px 0}.bd-name small{font-size:14px;font-weight:700;opacity:.7}" +
    ".bd-bar{height:18px;border-radius:99px;background:#fff;border:2px solid var(--line,#e6d9bf);overflow:hidden}.bd-bar i{display:block;height:100%;background:#e3b23c;transition:width .6s}" +
    ".bd-next{font-weight:700;font-size:14px;margin-top:4px}.bd-note{font-size:14px;color:var(--sub,#6f6151);margin:8px 0}" +
    ".bd-btn{font:inherit;font-weight:900;min-height:44px;padding:6px 18px;border-radius:12px;border:0;background:#e3b23c;color:#3b2a1e;cursor:pointer;margin-top:6px}.bd-ghost{background:transparent;border:2px solid var(--line,#e6d9bf)}" +
    ".bd-shelfhead{font-weight:900;margin:16px 0 8px}" +
    ".bd-shelf{max-width:520px}.bd-row{display:grid;grid-template-columns:76px repeat(5,minmax(0,1fr));gap:6px;align-items:center;margin-bottom:6px}.bd-rowname{font-size:13px;font-weight:700}" +
    ".bd-mc{aspect-ratio:3/4;border-radius:8px;background:#1d3557;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;border:2px solid #1d3557}" +
    ".bd-mc.got{background:#fff;border-color:var(--line,#e6d9bf)}.bd-mc.r5{border-color:#e3b23c;background:#fff8e1}.bd-mc img{max-width:92%;max-height:92%}" +
    ".bd-choosehead{font-weight:900;font-size:18px;margin-bottom:10px}" +
    ".bd-choose{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px}" +
    ".bd-opt{font:inherit;font-weight:900;border:2px solid var(--line,#e6d9bf);background:#fff;border-radius:16px;padding:8px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;color:var(--ink,#3b2a1e)}.bd-opt:hover,.bd-opt:focus-visible{border-color:#e3b23c;outline:none}.bd-opt img{height:110px;width:auto}" +
    ".bd-namerow{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px;font-weight:700}.bd-namerow input{font:inherit;font-size:16px;min-height:44px;padding:6px 12px;border-radius:10px;border:2px solid var(--line,#e6d9bf);width:200px}" +
    ".bd-err{color:#d8452f;font-weight:700;font-size:14px;margin:6px 0 0;min-height:1em}";
  function mountHub(el) {
    hubEl = el;
    if (floatEl) { floatEl.remove(); floatEl = null; }
    var s2 = document.createElement("style"); s2.textContent = hubCss; document.head.appendChild(s2);
    el.addEventListener("click", hubClick);
    el.addEventListener("input", function (e) { if (e.target.id === "bdName") { var er = document.getElementById("bdErr"); if (er) er.textContent = ""; } });
    renderHub();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountFloat); else mountFloat();
  return { onAnswer: onAnswer, mountHub: mountHub, refresh: function () { mountFloat(); renderHub(); } };
})();
