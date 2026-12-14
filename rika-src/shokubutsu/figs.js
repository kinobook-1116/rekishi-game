/* ===== 図（SVG）：第1回「植物の増え方と分類」の教材の図をもとに、ゲーム用に描き直したもの =====
   FIG[名前](引数) は SVG の文字列。ラベルは <g class="lb" data-l="ア">。問題の hl のラベルが光る */
window.FIG = (function () {
  var INK = "#2a2118", G = "#5d9b4a", GL = "#a8d08d", Y = "#f2c94c", P = "#f4a7b9", BR = "#9c6b3c";
  function lb(id, x, y, tx, ty) {
    return '<g class="lb" data-l="' + id + '"><line x1="' + x + '" y1="' + y + '" x2="' + tx + '" y2="' + ty + '" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<circle cx="' + tx + '" cy="' + ty + '" r="13" fill="#fff" stroke="' + INK + '" stroke-width="2"/>' +
      '<text x="' + tx + '" y="' + (ty + 5.5) + '" text-anchor="middle" font-size="15" font-weight="900" fill="' + INK + '">' + id + '</text></g>';
  }
  function t(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || "middle") + '" font-size="' + (o.s || 13) + '" font-weight="' + (o.w || 700) + '" fill="' + (o.c || INK) + '">' + s + '</text>'; }
  function svg(w, h, body) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Zen Maru Gothic,Hiragino Maru Gothic ProN,sans-serif">' + body + '</svg>';
  }
  function tag(id, x, y) { return '<g class="lb" data-l="' + id + '"><circle cx="' + x + '" cy="' + y + '" r="14" fill="#fff" stroke="' + INK + '" stroke-width="2"/>' + t(x, y + 5.5, id, { s: 15, w: 900 }) + '</g>'; }

  /* 花のつくり（断面）：ア柱頭 イやく ウ花糸 エ花びら オがく カ子房 キ胚珠 ク花柱 */
  function flower() {
    var s = "";
    s += '<path d="M190,300 V250" stroke="' + G + '" stroke-width="10"/>';
    s += '<path d="M150,245 C120,240 95,225 85,205 M230,245 C260,240 285,225 295,205" stroke="' + G + '" stroke-width="9" fill="none" stroke-linecap="round"/>';   /* がく */
    s += '<path d="M160,240 C110,215 70,140 80,70 C110,110 140,170 168,225z" fill="' + P + '" stroke="' + INK + '" stroke-width="1.5"/>';
    s += '<path d="M220,240 C270,215 310,140 300,70 C270,110 240,170 212,225z" fill="' + P + '" stroke="' + INK + '" stroke-width="1.5"/>';
    /* めしべ */
    s += '<path d="M190,245 C160,245 160,195 178,180 V95 H202 V180 C220,195 220,245 190,245z" fill="' + GL + '" stroke="' + INK + '" stroke-width="2"/>';
    s += '<ellipse cx="190" cy="88" rx="22" ry="10" fill="' + G + '" stroke="' + INK + '" stroke-width="2"/>';
    s += '<ellipse cx="190" cy="215" rx="9" ry="13" fill="#fff8d6" stroke="' + INK + '" stroke-width="1.5"/>';
    /* おしべ */
    s += '<path d="M168,235 C150,200 140,160 140,120 M212,235 C230,200 240,160 240,120" stroke="' + INK + '" stroke-width="2.5" fill="none"/>';
    s += '<ellipse cx="140" cy="110" rx="9" ry="15" fill="' + Y + '" stroke="' + INK + '" stroke-width="1.5"/><ellipse cx="240" cy="110" rx="9" ry="15" fill="' + Y + '" stroke="' + INK + '" stroke-width="1.5"/>';
    s += lb("ア", 205, 85, 255, 40) + lb("イ", 132, 105, 95, 40) + lb("ウ", 143, 165, 60, 150) + lb("エ", 90, 110, 35, 95);
    s += lb("オ", 95, 212, 40, 235) + lb("カ", 205, 230, 300, 255) + lb("キ", 196, 212, 320, 205) + lb("ク", 197, 140, 320, 130);
    return svg(360, 310, s);
  }

  /* ツツジの花の分解図：ア がく イ おしべ ウ 花びら エ めしべ（A やく B 花糸 C 柱頭 D 子房） */
  function tsutsuji() {
    var s = "";
    /* ア がく（5つにさけた1枚） */
    s += '<path d="M15,110 C20,90 30,92 33,105 C36,80 48,80 50,105 C54,78 66,78 68,105 C72,82 84,84 86,105 C90,90 100,92 102,110 C80,122 38,122 15,110z" fill="' + GL + '" stroke="' + INK + '" stroke-width="1.5"/>';
    s += t(58, 150, "ア", { s: 16, w: 900 });
    /* イ おしべ10本 */
    for (var i = 0; i < 10; i++) { var x = 125 + i * 9; s += '<path d="M' + x + ',130 V' + (62 + (i % 3) * 3) + '" stroke="' + INK + '" stroke-width="1.6"/><ellipse cx="' + x + '" cy="' + (58 + (i % 3) * 3) + '" rx="3" ry="5" fill="' + Y + '" stroke="' + INK + '"/>'; }
    s += t(165, 150, "イ", { s: 16, w: 900 });
    s += lb("A", 211, 58, 232, 40) + lb("B", 207, 110, 232, 120);
    /* ウ 花びら（根元がくっついた1枚） */
    s += '<path d="M255,120 C250,80 258,60 268,55 C272,40 285,40 290,52 C298,38 312,40 315,55 C326,48 338,58 333,75 C345,85 342,110 330,120 C305,130 280,130 255,120z" fill="' + P + '" stroke="' + INK + '" stroke-width="1.5"/><path d="M268,100 L278,62 M292,100 V55 M315,100 L312,58" stroke="#e58aa1" stroke-width="1.5"/>';
    s += t(295, 150, "ウ", { s: 16, w: 900 });
    /* エ めしべ */
    s += '<path d="M380,40 C386,60 386,100 384,118" stroke="' + G + '" stroke-width="3" fill="none"/><circle cx="379" cy="37" r="5" fill="' + G + '" stroke="' + INK + '"/><ellipse cx="384" cy="124" rx="9" ry="10" fill="' + GL + '" stroke="' + INK + '" stroke-width="1.5"/>';
    s += t(384, 160, "エ", { s: 16, w: 900 });
    s += lb("C", 375, 36, 350, 22) + lb("D", 392, 126, 412, 108);
    return svg(430, 170, s);
  }

  /* マツの枝：ア め花（枝の先） イ お花（新しい枝の根元） ウ 1年前に受粉しため花 エ まつかさ（2年前に受粉しため花） */
  function matsu() {
    var s = "";
    s += '<path d="M180,330 C178,260 182,200 190,120 M182,250 C150,240 120,250 95,275" stroke="' + BR + '" stroke-width="7" fill="none" stroke-linecap="round"/>';
    for (var i = 0; i < 14; i++) { var a = -150 + i * 22, r = 75, y0 = 150 + (i % 2) * 8; s += '<line x1="188" y1="' + y0 + '" x2="' + (188 + Math.cos(a * Math.PI / 180) * r) + '" y2="' + (y0 + Math.sin(a * Math.PI / 180) * r * .6 + 40) + '" stroke="' + G + '" stroke-width="2"/>'; }
    /* め花（先） */
    s += '<ellipse cx="190" cy="110" rx="7" ry="10" fill="#c0392b" stroke="' + INK + '"/><ellipse cx="203" cy="118" rx="6" ry="9" fill="#c0392b" stroke="' + INK + '"/>';
    /* お花（根元にたくさん） */
    for (var j = 0; j < 7; j++) s += '<ellipse cx="' + (178 + (j % 4) * 7) + '" cy="' + (205 + Math.floor(j / 4) * 14) + '" rx="5" ry="8" fill="' + Y + '" stroke="' + INK + '"/>';
    /* 1年前に受粉しため花 */
    s += '<ellipse cx="170" cy="255" rx="9" ry="11" fill="#7b5e3b" stroke="' + INK + '"/>';
    /* まつかさ */
    s += '<ellipse cx="100" cy="292" rx="17" ry="24" fill="#8a5a2b" stroke="' + INK + '" stroke-width="2"/><path d="M86,280 H114 M84,292 H116 M86,304 H114 M100,270 V315" stroke="#5c3a17" stroke-width="1.5"/>';
    s += lb("ア", 198, 108, 255, 80) + lb("イ", 200, 215, 270, 215) + lb("ウ", 162, 255, 110, 220) + lb("エ", 115, 300, 50, 315);
    s += t(355, 335, "※色は見分けやすくしたもの", { s: 10, c: "#6f6151", a: "end" });
    return svg(360, 340, s);
  }

  /* マツのりん片：ア め花のりん片 イ お花のりん片（A 胚珠 B 花粉のう） */
  function rinpen() {
    var s = "";
    s += '<path d="M40,140 C30,90 60,40 100,35 C140,40 170,90 160,140 C130,150 70,150 40,140z" fill="#c98b5a" stroke="' + INK + '" stroke-width="2"/>';
    s += '<ellipse cx="80" cy="120" rx="12" ry="9" fill="#fff3c4" stroke="' + INK + '" stroke-width="1.5"/><ellipse cx="120" cy="120" rx="12" ry="9" fill="#fff3c4" stroke="' + INK + '" stroke-width="1.5"/>';
    s += t(100, 180, "ア", { s: 16, w: 900 });
    s += '<path d="M240,140 C232,95 255,50 290,45 C325,50 348,95 340,140 C315,150 265,150 240,140z" fill="#f0d98c" stroke="' + INK + '" stroke-width="2"/>';
    s += '<ellipse cx="270" cy="115" rx="14" ry="20" fill="' + Y + '" stroke="' + INK + '" stroke-width="1.5"/><ellipse cx="310" cy="115" rx="14" ry="20" fill="' + Y + '" stroke="' + INK + '" stroke-width="1.5"/>';
    s += t(290, 180, "イ", { s: 16, w: 900 });
    s += lb("A", 120, 120, 190, 95) + lb("B", 312, 110, 370, 80);
    s += t(100, 22, "りん片の内側", { s: 11, c: "#6f6151" }) + t(290, 22, "りん片の外側", { s: 11, c: "#6f6151" });
    return svg(400, 190, s);
  }

  /* 双子葉類と単子葉類：根・茎の断面・葉脈（ア〜カ） */
  function soushi() {
    var s = "";
    s += t(30, 70, "①", { s: 16, w: 900 }) + t(30, 190, "②", { s: 16, w: 900 });
    /* ① 主根と側根／輪に並ぶ維管束／網状脈 */
    s += '<path d="M95,30 V120" stroke="' + BR + '" stroke-width="5"/>';
    for (var i = 0; i < 6; i++) { var y = 45 + i * 13, d = i % 2 ? 1 : -1; s += '<path d="M95,' + y + ' l' + (d * 28) + ',' + 10 + '" stroke="' + BR + '" stroke-width="2"/>'; }
    s += '<circle cx="205" cy="75" r="38" fill="#e7f2dc" stroke="' + INK + '" stroke-width="2"/>';
    for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4; s += '<ellipse cx="' + (205 + Math.cos(a) * 24) + '" cy="' + (75 + Math.sin(a) * 24) + '" rx="5" ry="7" fill="' + G + '"/>'; }
    s += '<path d="M300,115 C270,90 275,45 315,25 C355,45 360,90 330,115z" fill="' + GL + '" stroke="' + INK + '" stroke-width="2"/><path d="M315,25 V115 M315,50 l-18,10 M315,50 l18,10 M315,72 l-20,12 M315,72 l20,12 M315,94 l-16,10 M315,94 l16,10 M303,62 l-6,8 M327,62 l6,8" stroke="' + G + '" stroke-width="1.5" fill="none"/>';
    /* ② ひげ根／散らばる維管束／平行脈 */
    for (var m = 0; m < 9; m++) s += '<path d="M95,150 C' + (70 + m * 6) + ',180 ' + (60 + m * 8) + ',210 ' + (55 + m * 10) + ',235" stroke="' + BR + '" stroke-width="2" fill="none"/>';
    s += '<circle cx="205" cy="195" r="38" fill="#e7f2dc" stroke="' + INK + '" stroke-width="2"/>';
    var pts = [[190, 175], [215, 172], [230, 190], [222, 212], [198, 216], [182, 198], [205, 195], [195, 185], [214, 205], [233, 205], [180, 185]];
    pts.forEach(function (p) { s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="4" ry="5" fill="' + G + '"/>'; });
    s += '<path d="M315,240 C300,200 300,170 315,145 C330,170 330,200 315,240z" fill="' + GL + '" stroke="' + INK + '" stroke-width="2"/><path d="M315,145 V240 M309,155 C303,185 303,210 311,236 M321,155 C327,185 327,210 319,236" stroke="' + G + '" stroke-width="1.5" fill="none"/>';
    s += t(95, 262, "根", { s: 13 }) + t(205, 262, "茎の断面", { s: 13 }) + t(315, 262, "葉", { s: 13 });
    s += tag("ア", 140, 30) + tag("イ", 250, 30) + tag("ウ", 360, 30) + tag("エ", 140, 150) + tag("オ", 250, 150) + tag("カ", 360, 150);
    return svg(380, 270, s);
  }

  /* タンポポの種子（果実）：ア 冠毛（わた毛） イ 柄 ウ 果実（子房が育ったもの） */
  function tanpopo() {
    var s = "";
    for (var i = 0; i < 17; i++) { var a = (-170 + i * 10) * Math.PI / 180; s += '<line x1="150" y1="70" x2="' + (150 + Math.cos(a) * 60) + '" y2="' + (70 + Math.sin(a) * 45) + '" stroke="#9a8f7e" stroke-width="1.4"/>'; }
    s += '<path d="M150,70 V190" stroke="#9a8f7e" stroke-width="2"/>';
    s += '<path d="M150,190 C142,200 142,228 150,240 C158,228 158,200 150,190z" fill="#a0723f" stroke="' + INK + '" stroke-width="1.5"/>';
    s += lb("ア", 190, 45, 250, 40) + lb("イ", 152, 140, 230, 140) + lb("ウ", 156, 215, 230, 215);
    return svg(300, 250, s);
  }

  /* いろいろな花粉（①マツ ②カボチャ ③トウモロコシ ④ユリ） */
  function kafun() {
    var s = "";
    /* ① マツ：本体＋空気袋2つ */
    s += '<ellipse cx="40" cy="80" rx="18" ry="22" fill="#e9dcc0" stroke="' + INK + '" stroke-width="1.5"/><ellipse cx="80" cy="80" rx="18" ry="22" fill="#e9dcc0" stroke="' + INK + '" stroke-width="1.5"/><ellipse cx="60" cy="80" rx="20" ry="16" fill="#cdb98c" stroke="' + INK + '" stroke-width="1.5"/>';
    /* ② カボチャ：とげ */
    s += '<circle cx="160" cy="80" r="26" fill="#f7e49a" stroke="' + INK + '" stroke-width="1.5"/>';
    for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8; s += '<line x1="' + (160 + Math.cos(a) * 26) + '" y1="' + (80 + Math.sin(a) * 26) + '" x2="' + (160 + Math.cos(a) * 34) + '" y2="' + (80 + Math.sin(a) * 34) + '" stroke="' + INK + '" stroke-width="2"/>'; }
    /* ③ トウモロコシ：小さくなめらか */
    s += '<circle cx="250" cy="80" r="16" fill="#f3efe1" stroke="' + INK + '" stroke-width="1.5"/><circle cx="244" cy="74" r="3" fill="#cfc6ad"/>';
    /* ④ ユリ：細長くあみ目もよう */
    s += '<ellipse cx="335" cy="80" rx="30" ry="15" fill="#f5c98a" stroke="' + INK + '" stroke-width="1.5"/><path d="M310,80 H360 M318,70 V90 M330,66 V94 M342,66 V94 M352,70 V90" stroke="#c48a3a" stroke-width="1"/>';
    s += t(60, 135, "①", { s: 16, w: 900 }) + t(160, 135, "②", { s: 16, w: 900 }) + t(250, 135, "③", { s: 16, w: 900 }) + t(335, 135, "④", { s: 16, w: 900 });
    s += t(195, 20, "（大きさはそろえていません）", { s: 11, c: "#6f6151" });
    return svg(390, 145, s);
  }

  /* 光周性：明期と暗期の帯。引数 "暗期の区間,…|…" 例 "15-24|12-24|8-16x12" （xの後は光を当てた時刻） */
  function hikari(arg) {
    var rows = String(arg || "").split("|"), W = 300, X = 50, s = "";
    rows.forEach(function (r, i) {
      var y = 20 + i * 38, parts = r.split("x"), dk = parts[0].split("-").map(Number), br = parts[1] ? Number(parts[1]) : null;
      s += t(22, y + 16, "①②③④⑤"[i], { s: 15, w: 900 });
      s += '<rect x="' + X + '" y="' + y + '" width="' + W + '" height="22" fill="#fff" stroke="' + INK + '" stroke-width="1.5"/>';
      s += '<rect x="' + (X + dk[0] / 24 * W) + '" y="' + y + '" width="' + ((dk[1] - dk[0]) / 24 * W) + '" height="22" fill="#2a2118"/>';
      if (br != null) s += '<rect x="' + (X + br / 24 * W - 3) + '" y="' + y + '" width="6" height="22" fill="#fff"/>';
      s += '<g class="lb" data-l="' + "①②③④⑤"[i] + '"></g>';
    });
    var yb = 20 + rows.length * 38;
    for (var h = 0; h <= 24; h += 4) s += '<line x1="' + (X + h / 24 * W) + '" y1="' + (yb - 6) + '" x2="' + (X + h / 24 * W) + '" y2="' + yb + '" stroke="' + INK + '"/>' + t(X + h / 24 * W, yb + 14, h, { s: 11 });
    s += t(X + W / 2, yb + 30, "時刻（時）　□ 明るい　■ 暗い", { s: 11, c: "#6f6151" });
    return svg(370, yb + 38, s);
  }

  /* 顕微鏡：ア 接眼レンズ イ 対物レンズ ウ 反射鏡 エ 調節ねじ */
  function kenbikyo() {
    var s = "";
    s += '<path d="M60,300 H220 L200,280 H80z" fill="#6b7a8f" stroke="' + INK + '" stroke-width="2"/>';
    s += '<path d="M190,282 C200,220 200,160 170,110" stroke="#6b7a8f" stroke-width="18" fill="none"/>';
    s += '<rect x="70" y="190" width="110" height="12" fill="#8c99ab" stroke="' + INK + '" stroke-width="1.5"/>';  /* ステージ */
    s += '<rect x="102" y="55" width="26" height="100" rx="4" fill="#9aa6b8" stroke="' + INK + '" stroke-width="2"/>';   /* 鏡筒 */
    s += '<rect x="98" y="40" width="34" height="18" rx="3" fill="#d6dbe3" stroke="' + INK + '" stroke-width="2"/>';    /* 接眼 */
    s += '<rect x="106" y="155" width="18" height="24" fill="#d6dbe3" stroke="' + INK + '" stroke-width="2"/>';          /* 対物 */
    s += '<ellipse cx="115" cy="245" rx="22" ry="8" fill="#e8eef5" stroke="' + INK + '" stroke-width="2"/>';             /* 反射鏡 */
    s += '<circle cx="185" cy="130" r="14" fill="#b0bac8" stroke="' + INK + '" stroke-width="2"/>';                      /* 調節ねじ */
    s += lb("ア", 132, 48, 200, 35) + lb("イ", 106, 170, 45, 165) + lb("ウ", 95, 245, 40, 240) + lb("エ", 197, 125, 245, 110);
    return svg(280, 310, s);
  }

  return { flower: flower, tsutsuji: tsutsuji, matsu: matsu, rinpen: rinpen, soushi: soushi, tanpopo: tanpopo, kafun: kafun, hikari: hikari, kenbikyo: kenbikyo };
})();
