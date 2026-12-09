/* ===== 図（SVG）：教材の図をもとに、ゲーム用に描き直したもの =====
   FIG[名前]() は SVG の文字列。ラベル（ア・イ…）は <g class="lb" data-l="ア"> で、問題で光らせる */
window.FIG = (function () {
  var B = "#3a78c2", R = "#d2473a", P = "#8b5aa8", INK = "#2a2118", BG = "#fffdf7";
  function lb(id, x, y, tx, ty) {
    /* (x,y) を指す引き出し線と、丸いラベル (tx,ty) */
    return '<g class="lb" data-l="' + id + '"><line x1="' + x + '" y1="' + y + '" x2="' + tx + '" y2="' + ty + '" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<circle cx="' + tx + '" cy="' + ty + '" r="13" fill="#fff" stroke="' + INK + '" stroke-width="2"/>' +
      '<text x="' + tx + '" y="' + (ty + 5.5) + '" text-anchor="middle" font-size="15" font-weight="900" fill="' + INK + '">' + id + '</text></g>';
  }
  function t(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || "middle") + '" font-size="' + (o.s || 13) + '" font-weight="' + (o.w || 700) + '" fill="' + (o.c || INK) + '">' + s + '</text>'; }
  function svg(w, h, body) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Zen Maru Gothic,Hiragino Maru Gothic ProN,sans-serif">' +
      '<defs><marker id="ar" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="' + INK + '"/></marker></defs>' + body + '</svg>';
  }
  function line(d, c, w, arrow) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 8) + '" stroke-linejoin="round" stroke-linecap="round"' + (arrow ? ' marker-end="url(#ar)"' : "") + '/>'; }
  function flow(d) { return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="1.6" marker-end="url(#ar)" opacity=".75"/>'; }

  /* 心臓の断面（正面から見た図。図の左がからだの右） */
  function heart() {
    var s = "";
    s += t(190, 304, "正面から見た図（図の左側が、からだの右側）", { s: 12, c: "#6f6151" });
    /* 血管 */
    s += line("M60,30 V270 M60,120 H112", B, 16);                       /* 大静脈 */
    s += line("M188,180 V40 Q188,24 172,24 H110", B, 14);               /* 肺動脈（右心室→肺へ） */
    s += line("M214,180 V32 Q214,14 232,14 H318 Q334,14 334,32 V250", R, 16);   /* 大動脈（左心室→全身へ） */
    s += line("M258,42 V82", R, 12);                                    /* 肺静脈（肺から→左心房） */
    /* 部屋 */
    s += '<rect x="110" y="80" width="66" height="80" rx="16" fill="#a9c8ee" stroke="' + INK + '" stroke-width="2"/>';
    s += '<rect x="110" y="166" width="94" height="112" rx="22" fill="#7fa9dd" stroke="' + INK + '" stroke-width="2"/>';
    s += '<rect x="226" y="80" width="66" height="80" rx="16" fill="#f2b1a8" stroke="' + INK + '" stroke-width="2"/>';
    s += '<rect x="208" y="166" width="94" height="116" rx="24" fill="#e7796b" stroke="' + INK + '" stroke-width="7"/>';
    /* 弁 */
    s += '<path d="M133,160 l10,9 l10,-9 M249,160 l10,9 l10,-9" stroke="#fff" stroke-width="3.5" fill="none"/>';
    /* 流れ */
    s += flow("M143,100 V150") + flow("M259,100 V150") + flow("M170,250 Q188,240 188,200") + flow("M240,250 Q214,240 214,200");
    s += t(258, 36, "肺から", { s: 11, c: "#6f6151" }) + t(98, 18, "肺へ", { s: 11, c: "#6f6151" }) + t(334, 268, "全身へ", { s: 11, c: "#6f6151" }) + t(60, 285, "全身から", { s: 11, c: "#6f6151" });
    /* ラベル：ア右心房 イ右心室 ウ左心房 エ左心室 オ大静脈 カ肺動脈 キ肺静脈 ク大動脈 */
    s += lb("ア", 120, 100, 92, 70) + lb("イ", 125, 240, 92, 250) + lb("ウ", 282, 100, 300, 64) + lb("エ", 290, 250, 360, 215);
    s += lb("オ", 60, 200, 25, 200) + lb("カ", 150, 24, 140, 50) + lb("キ", 258, 60, 230, 50) + lb("ク", 334, 120, 360, 120);
    return svg(380, 312, s);
  }

  /* 肺と肺胞 */
  function lung() {
    var s = "";
    s += t(110, 18, "ヒトの肺", { s: 13 }) + t(300, 18, "肺の一部を拡大", { s: 13 });
    s += line("M110,30 V110", "#c9a27a", 12);                         /* 気管 */
    s += line("M110,108 L80,135 M110,108 L140,135", "#c9a27a", 9);  /* 気管支 */
    s += '<path d="M78,125 C40,120 22,170 25,215 C28,245 60,250 95,240 C100,200 98,160 78,125z" fill="#f4b8c4" stroke="' + INK + '" stroke-width="2"/>';
    s += '<path d="M142,125 C180,120 198,170 195,215 C192,245 160,250 125,240 C120,200 122,160 142,125z" fill="#f4b8c4" stroke="' + INK + '" stroke-width="2"/>';
    s += '<path d="M15,262 Q110,228 205,262" fill="none" stroke="#b5651d" stroke-width="7"/>';   /* 横かくまく */
    /* 肺胞の拡大 */
    s += line("M240,60 H262", "#c9a27a", 9);
    var cx = [285, 310, 300, 330, 280, 318], cy = [80, 75, 105, 100, 120, 130];
    for (var i = 0; i < cx.length; i++) s += '<circle cx="' + cx[i] + '" cy="' + cy[i] + '" r="17" fill="#fbe1e6" stroke="' + INK + '" stroke-width="1.6"/>';
    s += '<path d="M262,60 C270,70 268,95 275,110 M262,60 C290,58 300,90 330,85 M300,140 C310,115 335,120 345,100" fill="none" stroke="' + R + '" stroke-width="2.5"/>';
    s += '<path d="M265,135 C280,125 300,128 322,112 M270,95 C290,92 305,118 338,125" fill="none" stroke="' + B + '" stroke-width="2.5"/>';
    /* ラベル：ア気管 イ気管支 ウ肺 エ横かくまく オ肺胞 カ毛細血管 */
    s += lb("ア", 110, 60, 60, 50) + lb("イ", 132, 125, 175, 95) + lb("ウ", 165, 200, 215, 200) + lb("エ", 160, 247, 210, 285);
    s += lb("オ", 312, 132, 300, 185) + lb("カ", 338, 125, 355, 175);
    return svg(380, 300, s);
  }

  /* 全身の血液の循環（模式図） */
  function circ() {
    var s = "";
    s += t(30, 16, "← からだの右側", { s: 11, a: "start", c: "#6f6151" }) + t(350, 16, "からだの左側 →", { s: 11, a: "end", c: "#6f6151" });
    function box(x, y, w, h, name, fill) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + (fill || BG) + '" stroke="' + INK + '" stroke-width="2"/>' + t(x + w / 2, y + h / 2 + 5, name, { s: 14, w: 900 }); }
    /* 血管 */
    s += line("M150,110 H105 V45 H140", B, 7);     /* 肺動脈 */
    s += line("M240,45 H285 V95 H230", R, 7);      /* 肺静脈 */
    s += line("M230,140 H320 V392 H240", R, 7);    /* 大動脈（右の太い線） */
    s += line("M140,392 H60 V120 H150", B, 7);     /* 大静脈（左の太い線） */
    s += line("M320,212 H240", R, 5) + line("M320,282 H240", R, 5) + line("M320,342 H240", R, 5);   /* 肝臓・小腸・腎臓へ */
    s += line("M190,265 V232", P, 6);              /* 門脈 */
    s += line("M140,212 H60", B, 5);               /* 肝静脈 */
    s += line("M140,342 H60", B, 5);               /* 腎静脈 */
    /* 器官 */
    s += box(140, 25, 100, 40, "肺", "#fbe1e6");
    s += '<rect x="150" y="85" width="80" height="70" rx="14" fill="#fff" stroke="' + INK + '" stroke-width="2"/>' +
      '<rect x="150" y="85" width="40" height="70" rx="14" fill="#a9c8ee" stroke="' + INK + '" stroke-width="2"/><rect x="190" y="85" width="40" height="70" rx="14" fill="#f2b1a8" stroke="' + INK + '" stroke-width="2"/>' + t(190, 175, "心臓", { s: 13, w: 900 });
    s += box(140, 195, 100, 36, "肝臓", "#eed6b8") + box(140, 265, 100, 36, "小腸", "#f7e6b0") + box(140, 325, 100, 36, "腎臓", "#e9c9b5") + box(140, 376, 100, 34, "全身", BG);
    /* 流れの向き */
    s += flow("M95,80 V60") + flow("M295,60 V80") + flow("M330,250 V280") + flow("M50,300 V270");
    /* ラベル：ア肺動脈 イ肺静脈 ウ大動脈 エ大静脈 オ門脈 カ肝静脈 キ腎動脈 ク腎静脈 */
    s += lb("ア", 105, 70, 75, 70) + lb("イ", 285, 70, 310, 60) + lb("ウ", 320, 180, 352, 180) + lb("エ", 60, 160, 28, 160);
    s += lb("オ", 190, 248, 228, 250) + lb("カ", 100, 212, 100, 240) + lb("キ", 280, 342, 280, 315) + lb("ク", 100, 342, 100, 370);
    return svg(380, 420, s);
  }

  /* 血液の成分（血球） */
  function cells() {
    var s = "";
    s += '<ellipse cx="70" cy="80" rx="46" ry="30" fill="' + R + '" stroke="' + INK + '" stroke-width="2"/><ellipse cx="70" cy="80" rx="22" ry="12" fill="#a8322a"/>';
    s += '<circle cx="200" cy="80" r="50" fill="#f3eef8" stroke="' + INK + '" stroke-width="2"/><path d="M175,70 C170,50 200,45 205,62 C225,55 235,80 218,92 C222,110 190,112 188,98 C168,102 160,82 175,70z" fill="' + P + '"/>';
    for (var i = 0; i < 9; i++) s += '<circle cx="' + (165 + (i * 37) % 70) + '" cy="' + (55 + (i * 23) % 55) + '" r="2.4" fill="#b9a2cc"/>';
    var px = [310, 325, 300, 335, 318, 305, 330], py = [60, 70, 85, 92, 100, 110, 115];
    for (var j = 0; j < px.length; j++) s += '<path d="M' + px[j] + ',' + py[j] + ' l6,-3 l4,5 l-5,5 l-6,-2z" fill="#c9a6c9" stroke="' + INK + '" stroke-width="1"/>';
    s += t(70, 150, "A", { s: 18, w: 900 }) + t(200, 150, "B", { s: 18, w: 900 }) + t(318, 150, "C", { s: 18, w: 900 });
    s += '<g class="lb" data-l="A"></g><g class="lb" data-l="B"></g><g class="lb" data-l="C"></g>';
    return svg(380, 165, s);
  }

  /* 腎臓のまわり */
  function kidney() {
    var s = "";
    s += line("M175,15 V250", B, 12) + line("M205,15 V250", R, 12);
    s += t(150, 30, "大静脈", { s: 11, a: "end" }) + t(230, 30, "大動脈", { s: 11, a: "start" });
    s += '<path d="M70,90 C40,90 40,170 70,170 C95,170 95,145 90,130 C95,115 95,90 70,90z" fill="#c8664f" stroke="' + INK + '" stroke-width="2"/>';
    s += '<path d="M310,90 C340,90 340,170 310,170 C285,170 285,145 290,130 C285,115 285,90 310,90z" fill="#c8664f" stroke="' + INK + '" stroke-width="2"/>';
    s += line("M92,122 H199", R, 4) + line("M92,138 H175", B, 4) + line("M288,122 H205", R, 4) + line("M288,138 H181", B, 4);
    s += line("M80,168 C90,220 160,240 172,268", "#d9b44a", 4) + line("M300,168 C290,220 220,240 208,268", "#d9b44a", 4);
    s += '<path d="M150,262 C150,250 230,250 230,262 C240,300 140,300 150,262z" fill="#f1d38a" stroke="' + INK + '" stroke-width="2"/>';
    s += line("M190,292 V318", "#d9b44a", 4);
    /* ラベル：ア腎臓 イ輸尿管 ウぼうこう エ尿道 オ腎動脈 カ腎静脈 */
    s += lb("ア", 50, 130, 20, 100) + lb("イ", 100, 205, 40, 220) + lb("ウ", 218, 275, 300, 280) + lb("エ", 190, 310, 250, 320);
    s += lb("オ", 250, 122, 265, 70) + lb("カ", 130, 138, 120, 70);
    return svg(380, 335, s);
  }

  /* 皮ふの断面（かんせん） */
  function skin() {
    var s = "";
    s += '<rect x="10" y="30" width="360" height="40" fill="#f6dcc3"/><rect x="10" y="70" width="360" height="110" fill="#fbecc5"/><path d="M10,180 H370" stroke="#e0b866" stroke-width="3"/>';
    s += t(360, 22, "皮ふの表面", { s: 11, a: "end", c: "#6f6151" });
    [110, 260].forEach(function (x) {
      s += '<path d="M' + x + ',30 V125" stroke="' + INK + '" stroke-width="3" fill="none"/>';
      s += '<path d="M' + (x - 22) + ',140 c0,-25 44,-25 44,0 c0,25 -44,25 -44,0 m6,0 c0,-17 32,-17 32,0 c0,17 -32,17 -32,0 m6,0 c0,-9 20,-9 20,0" stroke="#8a6a2d" stroke-width="3" fill="#e8d48e"/>';
      s += '<path d="M' + (x - 30) + ',180 C' + (x - 40) + ',150 ' + (x - 30) + ',120 ' + (x - 10) + ',125" stroke="' + R + '" stroke-width="2.5" fill="none"/>';
      s += '<path d="M' + (x + 30) + ',180 C' + (x + 40) + ',150 ' + (x + 30) + ',120 ' + (x + 10) + ',125" stroke="' + B + '" stroke-width="2.5" fill="none"/>';
    });
    s += lb("ア", 128, 145, 185, 120);
    return svg(380, 190, s);
  }

  /* いろいろな動物の心臓（部屋の数の模式図） */
  function hearts() {
    var s = "";
    function room(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + c + '" stroke="' + INK + '" stroke-width="2"/>'; }
    /* ① 1心房1心室 */
    s += room(15, 40, 70, 40, "#a9c8ee") + room(15, 84, 70, 56, "#7fa9dd");
    /* ② 2心房1心室 */
    s += room(105, 40, 34, 40, "#a9c8ee") + room(141, 40, 34, 40, "#f2b1a8") + '<rect x="105" y="84" width="70" height="56" rx="10" fill="url(#mix)" stroke="' + INK + '" stroke-width="2"/>';
    /* ③ 不完全な2心房2心室（かべが中とちゅうまで） */
    s += room(195, 40, 34, 40, "#a9c8ee") + room(231, 40, 34, 40, "#f2b1a8") + '<rect x="195" y="84" width="70" height="56" rx="10" fill="url(#mix2)" stroke="' + INK + '" stroke-width="2"/><path d="M230,140 V108" stroke="' + INK + '" stroke-width="4"/>';
    /* ④ 2心房2心室 */
    s += room(285, 40, 34, 40, "#a9c8ee") + room(321, 40, 34, 40, "#f2b1a8") + room(285, 84, 34, 56, "#7fa9dd") + room(321, 84, 34, 56, "#e7796b");
    s = '<defs><linearGradient id="mix"><stop offset="0" stop-color="#7fa9dd"/><stop offset=".5" stop-color="#b48fc9"/><stop offset="1" stop-color="#e7796b"/></linearGradient>' +
      '<linearGradient id="mix2"><stop offset="0" stop-color="#7fa9dd"/><stop offset=".45" stop-color="#9f8fd0"/><stop offset=".55" stop-color="#d98a9a"/><stop offset="1" stop-color="#e7796b"/></linearGradient></defs>' + s;
    s += t(50, 26, "①", { s: 18, w: 900 }) + t(140, 26, "②", { s: 18, w: 900 }) + t(230, 26, "③", { s: 18, w: 900 }) + t(320, 26, "④", { s: 18, w: 900 });
    s += t(190, 162, "上の2つが心房、下が心室。青は静脈血、赤は動脈血", { s: 11, c: "#6f6151" });
    s += '<g class="lb" data-l="①"></g><g class="lb" data-l="②"></g><g class="lb" data-l="③"></g><g class="lb" data-l="④"></g>';
    return svg(370, 172, s);
  }

  return { heart: heart, lung: lung, circ: circ, cells: cells, kidney: kidney, skin: skin, hearts: hearts };
})();
