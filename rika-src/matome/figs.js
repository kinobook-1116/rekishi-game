/* 社会・歴史「日本の歴史 まとめ」用：../chiri/figs.js をもとに、東アジアの地図（MAPS.asia）も使えるようにしたもの
   fig:"jp:…"＝日本地図、fig:"as:…"＝東アジアの地図（書き方は同じ。z を書かなければ東アジア全体） */
/* ===== 図：日本地図（maps.js の MAPS.ok を使う。tools/mkmap.py と同じ投影）に印をつける =====
   fig:"jp:印;印;…" 印は  p,経度,緯度,ラベル（点）  l,経度1,緯度1,経度2,緯度2,ラベル（山脈などの線）
   z,西,南,東,北（見せる範囲。なければ本州・四国・九州・北海道） */
window.FIG = (function () {
  var BB, W = 900, lat0, SX, SY;
  function base(b) { BB = b; lat0 = (BB[1] + BB[3]) / 2 * Math.PI / 180; SX = W / (BB[2] - BB[0]); SY = SX / Math.cos(lat0); }
  function P(lon, lat) { return [(lon - BB[0]) * SX, (BB[3] - lat) * SY]; }
  var INK = "#2a2118";
  function jp(spec) { return draw(spec, "ok", [126.8, 25.8, 146.8, 45.8], [128.6, 30.9, 146.0, 45.6]); }
  function as(spec) { return draw(spec, "asia", [104, 20, 150, 54], [104, 20, 150, 54]); }
  function draw(spec, key, bb, z) {
    var M = window.MAPS && MAPS[key]; if (!M) return "";
    base(bb); var marks = [];
    String(spec || "").split(";").forEach(function (s) {
      var a = s.split(","); if (!a[0]) return;
      if (a[0] === "z") z = a.slice(1, 5).map(Number); else marks.push(a);
    });
    var p0 = P(z[0], z[3]), p1 = P(z[2], z[1]), vw = p1[0] - p0[0], vh = p1[1] - p0[1];
    var k = vw / 480;   /* 画面の1pxが地図の何単位か（だいたい） */
    var s = '<svg viewBox="' + p0[0].toFixed(1) + " " + p0[1].toFixed(1) + " " + vw.toFixed(1) + " " + vh.toFixed(1) + '" xmlns="http://www.w3.org/2000/svg" role="img" class="jpmap" font-family="Zen Maru Gothic,Hiragino Maru Gothic ProN,sans-serif">';
    s += '<style>.jpmap .sea{fill:#cfe6f2}.jpmap .land path{fill:#f6efdf;stroke:#b9ad95;stroke-width:' + (1.1 * k).toFixed(2) + '}.jpmap .lake{fill:#cfe6f2;stroke:#9cc3d8;stroke-width:' + (1 * k).toFixed(2) + '}</style>';
    s += '<rect x="' + p0[0] + '" y="' + p0[1] + '" width="' + vw + '" height="' + vh + '" fill="#cfe6f2"/>' + M.svg;
    marks.forEach(function (a) {
      var lab = a[0] === "l" ? a[5] : a[3], q, x, y;
      if (a[0] === "l") {
        var A = P(+a[1], +a[2]), B = P(+a[3], +a[4]);
        s += '<line x1="' + A[0] + '" y1="' + A[1] + '" x2="' + B[0] + '" y2="' + B[1] + '" stroke="#a0662b" stroke-opacity=".85" stroke-width="' + (9 * k) + '" stroke-linecap="round"/>';
        x = (A[0] + B[0]) / 2; y = (A[1] + B[1]) / 2;
      } else { q = P(+a[1], +a[2]); x = q[0]; y = q[1]; s += '<circle cx="' + x + '" cy="' + y + '" r="' + (5 * k) + '" fill="#c0392b" stroke="#fff" stroke-width="' + (1.5 * k) + '"/>'; }
      if (lab) {
        var tx = x + 22 * k, ty = y - 16 * k;
        s += '<g class="lb" data-l="' + lab + '"><line x1="' + x + '" y1="' + y + '" x2="' + tx + '" y2="' + ty + '" stroke="' + INK + '" stroke-width="' + (1.5 * k) + '"/>' +
          '<circle cx="' + tx + '" cy="' + ty + '" r="' + (12 * k) + '" fill="#fff" stroke="' + INK + '" stroke-width="' + (2 * k) + '"/>' +
          '<text x="' + tx + '" y="' + (ty + 5 * k) + '" text-anchor="middle" font-size="' + (14 * k) + '" font-weight="900" fill="' + INK + '">' + lab + '</text></g>';
      }
    });
    return s + "</svg>";
  }
  return { jp: jp, as: as };
})();
