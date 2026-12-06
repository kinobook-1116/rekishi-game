/* 分野の札（ステージ・章ごと）。目次の「分野でえらぶ」と総合テストが使う。
   ゲーム側は ?cat=seiji などで開くと、その分野のステージだけを続けて遊ぶ。
   ステージ名を変えたら、ここも直す。 */
window.CATS = {
  list: [
    { id: "seiji",  name: "政治",       icon: "🏯", c: "#c0392b", d: "幕府のしくみ・改革・天下統一・倒幕" },
    { id: "keizai", name: "社会・経済", icon: "🌾", c: "#2e8b57", d: "農業・商業・交通・一揆・町のくらし" },
    { id: "bunka",  name: "文化",       icon: "🎨", c: "#8e44ad", d: "仏教・建築・絵画・文学・学問" },
    { id: "gaikou", name: "外交",       icon: "⛵", c: "#1f6fb2", d: "貿易・外国船・条約・開国" },
    { id: "sougou", name: "総合",       icon: "🌏", c: "#6b5a3e", d: "分野も時代もまぜて出る仕上げのテスト" }
  ],
  map: {
    /* ドリル（drills/register.py が書く） */
    "drill-genshi.html": [["社会・経済のことば①（説明→言葉）", "keizai"], ["社会・経済のことば②（書いてみよう）", "keizai"], ["社会・経済のことば③（正誤問題）", "keizai"], ["文化のことば①（説明→言葉）", "bunka"], ["文化のことば②（書いてみよう）", "bunka"], ["文化のことば③（正誤問題）", "bunka"], ["外交のことば①（説明→言葉）", "gaikou"], ["外交のことば②（書いてみよう）", "gaikou"], ["外交のことば③（正誤問題）", "gaikou"]],
    "drill-asuka.html": [["政治のことば①（説明→言葉）", "seiji"], ["政治のことば②（書いてみよう）", "seiji"], ["政治のことば③（正誤問題）", "seiji"], ["文化のことば①（説明→言葉）", "bunka"], ["文化のことば②（書いてみよう）", "bunka"], ["文化のことば③（正誤問題）", "bunka"], ["外交のことば①（説明→言葉）", "gaikou"], ["外交のことば②（書いてみよう）", "gaikou"], ["外交のことば③（正誤問題）", "gaikou"], ["社会・経済④（古墳・飛鳥のくらしと土地）", "keizai"]],
    "drill-nara.html": [["政治のことば①（説明→言葉）", "seiji"], ["政治のことば②（書いてみよう）", "seiji"], ["政治のことば③（正誤問題）", "seiji"], ["社会・経済のことば①（説明→言葉）", "keizai"], ["社会・経済のことば②（書いてみよう）", "keizai"], ["社会・経済のことば③（正誤問題）", "keizai"], ["文化のことば①（説明→言葉）", "bunka"], ["文化のことば②（書いてみよう）", "bunka"], ["文化のことば③（正誤問題）", "bunka"]],
    "drill-heian.html": [["政治のことば①（説明→言葉）", "seiji"], ["政治のことば②（書いてみよう）", "seiji"], ["政治のことば③（正誤問題）", "seiji"], ["文化のことば①（説明→言葉）", "bunka"], ["文化のことば②（書いてみよう）", "bunka"], ["文化のことば③（正誤問題）", "bunka"], ["外交④（なぜ？どうなった？）", "gaikou"], ["政治④（なぜ？どうなった？）", "seiji"], ["社会・経済④（なぜ？どうなった？）", "keizai"]],
    "drill-kamakura.html": [["政治のことば①（説明→言葉）", "seiji"], ["政治のことば②（書いてみよう）", "seiji"], ["政治のことば③（正誤問題）", "seiji"], ["文化のことば①（説明→言葉）", "bunka"], ["文化のことば②（書いてみよう）", "bunka"], ["文化のことば③（正誤問題）", "bunka"], ["外交のことば①（説明→言葉）", "gaikou"], ["外交のことば②（書いてみよう）", "gaikou"], ["外交のことば③（正誤問題）", "gaikou"]],
    "drill-muromachi.html": [["政治のことば①（説明→言葉）", "seiji"], ["政治のことば②（書いてみよう）", "seiji"], ["政治のことば③（正誤問題）", "seiji"], ["社会・経済のことば①（説明→言葉）", "keizai"], ["社会・経済のことば②（書いてみよう）", "keizai"], ["社会・経済のことば③（正誤問題）", "keizai"], ["文化のことば①（説明→言葉）", "bunka"], ["文化のことば②（書いてみよう）", "bunka"], ["文化のことば③（正誤問題）", "bunka"], ["外交のことば①（説明→言葉）", "gaikou"], ["外交のことば②（書いてみよう）", "gaikou"], ["外交のことば③（正誤問題）", "gaikou"]],
    "drill-azuchi.html": [["政治のことば①（説明→言葉）", "seiji"], ["政治のことば②（書いてみよう）", "seiji"], ["政治のことば③（正誤問題）", "seiji"], ["社会・経済のことば①（説明→言葉）", "keizai"], ["社会・経済のことば②（書いてみよう）", "keizai"], ["社会・経済のことば③（正誤問題）", "keizai"], ["文化のことば①（説明→言葉）", "bunka"], ["文化のことば②（書いてみよう）", "bunka"], ["文化のことば③（正誤問題）", "bunka"], ["外交のことば①（説明→言葉）", "gaikou"], ["外交のことば②（書いてみよう）", "gaikou"], ["外交のことば③（正誤問題）", "gaikou"]],
    "drill-edo.html": [["政治のことば①（説明→言葉）", "seiji"], ["政治のことば②（書いてみよう）", "seiji"], ["政治のことば③（正誤問題）", "seiji"], ["社会・経済のことば①（説明→言葉）", "keizai"], ["社会・経済のことば②（書いてみよう）", "keizai"], ["社会・経済のことば③（正誤問題）", "keizai"], ["文化のことば①（説明→言葉）", "bunka"], ["文化のことば②（書いてみよう）", "bunka"], ["文化のことば③（正誤問題）", "bunka"], ["外交のことば①（説明→言葉）", "gaikou"], ["外交のことば②（書いてみよう）", "gaikou"], ["外交のことば③（正誤問題）", "gaikou"]],
    "drill-bakumatsu.html": [["政治のことば①（説明→言葉）", "seiji"], ["政治のことば②（書いてみよう）", "seiji"], ["政治のことば③（正誤問題）", "seiji"], ["外交のことば①（説明→言葉）", "gaikou"], ["外交のことば②（書いてみよう）", "gaikou"], ["外交のことば③（正誤問題）", "gaikou"]],
    "drill-meiji.html": [["政治のことば①（説明→言葉）", "seiji"], ["政治のことば②（書いてみよう）", "seiji"], ["政治のことば③（正誤問題）", "seiji"], ["社会・経済のことば①（説明→言葉）", "keizai"], ["社会・経済のことば②（書いてみよう）", "keizai"], ["社会・経済のことば③（正誤問題）", "keizai"], ["文化のことば①（説明→言葉）", "bunka"], ["文化のことば②（書いてみよう）", "bunka"], ["文化のことば③（正誤問題）", "bunka"], ["外交のことば①（説明→言葉）", "gaikou"], ["外交のことば②（書いてみよう）", "gaikou"], ["外交のことば③（正誤問題）", "gaikou"]],
    "drill-taisho.html": [["政治のことば①（説明→言葉）", "seiji"], ["政治のことば②（書いてみよう）", "seiji"], ["政治のことば③（正誤問題）", "seiji"], ["社会・経済のことば①（説明→言葉）", "keizai"], ["社会・経済のことば②（書いてみよう）", "keizai"], ["社会・経済のことば③（正誤問題）", "keizai"], ["外交のことば①（説明→言葉）", "gaikou"], ["外交のことば②（書いてみよう）", "gaikou"], ["外交のことば③（正誤問題）", "gaikou"], ["文化④（時代をまたぐ正誤問題）", "bunka"]],
    "drill-showa1.html": [["政治のことば①（説明→言葉）", "seiji"], ["政治のことば②（書いてみよう）", "seiji"], ["政治のことば③（正誤問題）", "seiji"], ["社会・経済のことば①（説明→言葉）", "keizai"], ["社会・経済のことば②（書いてみよう）", "keizai"], ["社会・経済のことば③（正誤問題）", "keizai"], ["外交のことば①（説明→言葉）", "gaikou"], ["外交のことば②（書いてみよう）", "gaikou"], ["外交のことば③（正誤問題）", "gaikou"], ["文化④（戦争中のくらし・時代をまたぐ正誤問題）", "bunka"]],
    "drill-showa2.html": [["政治のことば①（説明→言葉）", "seiji"], ["政治のことば②（書いてみよう）", "seiji"], ["政治のことば③（正誤問題）", "seiji"], ["社会・経済のことば①（説明→言葉）", "keizai"], ["社会・経済のことば②（書いてみよう）", "keizai"], ["社会・経済のことば③（正誤問題）", "keizai"], ["外交のことば①（説明→言葉）", "gaikou"], ["外交のことば②（書いてみよう）", "gaikou"], ["外交のことば③（正誤問題）", "gaikou"]],
    /* ドリルここまで */
    "kamakura-bunka.html": [
      ["宗派と開いた人", "bunka"], ["念仏？題目？禅？", "bunka"], ["文化の展示室", "bunka"], ["作品と人物", "bunka"],
      ["まちがいさがし", "bunka"], ["わたしはだれ？", "bunka"], ["穴うめに挑戦", "sougou"]
    ],
    "muromachi-shiwake.html": [
      ["年代ならべ（1334〜1488年）", "sougou"], ["流れをつなげ（原因→結果）", "sougou"], ["北山文化？東山文化？", "bunka"],
      ["一揆を仕分けよう", "keizai"], ["日明貿易：輸出？輸入？", "gaikou"], ["室町幕府のしくみ", "seiji"],
      ["産業と民衆の言葉", "keizai"], ["なかまはずれ・まちがいさがし", "sougou"], ["おまけ：発展問題", "sougou"], ["わたしはだれ？", "sougou"]
    ],
    "azuchi.html": [
      ["信長？秀吉？", "seiji"], ["どこでおきた？", "sougou"], ["地図でさがせ！", "sougou"], ["わたしはだれ？", "sougou"],
      ["どっちが先？ 信長・秀吉・家康", "seiji"], ["流れをつなげ", "sougou"], ["安土・桃山 なるほどクイズ", "sougou"], ["書いて覚えよう", "sougou"]
    ],
    "edo-roju.html": [
      ["改革の順番", "seiji"], ["だれの時代のできごと？", "seiji"], ["どっちが先？", "seiji"], ["政策はだれのもの？①", "seiji"],
      ["政策はだれのもの？②", "seiji"], ["わたしはだれ？", "seiji"], ["用語と中身のペア", "seiji"], ["まちがいさがし", "seiji"],
      ["穴うめ・ワークに挑戦", "seiji"], ["三大ききん仕分け", "seiji"]
    ],
    "edo-shonin.html": [
      ["町の仕分け①", "keizai"], ["町の仕分け②", "keizai"], ["なかまはずれをさがせ", "keizai"], ["三都の仕分け", "keizai"],
      ["航路をたどれ", "keizai"], ["航路をたどれ②", "keizai"], ["船の仕分け", "keizai"], ["どの街道？", "keizai"],
      ["農業を進めたもの（農具・肥料・農書）", "keizai"], ["産地と特産品①", "keizai"], ["産地と特産品②", "keizai"], ["ほんとはどっち？", "keizai"],
      ["穴うめ・ワークに挑戦", "keizai"]
    ],
    "edo-bunka.html": [
      ["元禄？化政？①", "bunka"], ["元禄？化政？②", "bunka"], ["作者と作品（元禄）", "bunka"], ["作者と作品（化政・文芸）", "bunka"],
      ["浮世絵の部屋", "bunka"], ["学問の部屋", "bunka"], ["わたしはだれ？", "bunka"], ["まちがいさがし", "bunka"],
      ["穴うめ・作品名に挑戦", "bunka"], ["この句はだれ？", "bunka"], ["名画・名品の部屋", "bunka"], ["絵を見て　元禄？化政？", "bunka"]
    ],
    "roju-junban.html": [
      ["順番ならべ①（前半）", "seiji"], ["順番ならべ②（幕末）", "seiji"], ["役職はなに？", "seiji"], ["だれのとき？", "seiji"],
      ["どっちが先？", "seiji"], ["わたしはだれ？", "seiji"], ["ボス戦：全員ならべ", "seiji"]
    ],
    "kurofune.html": [
      ["どこの国？", "gaikou"], ["わたしはだれ？（開国まで）", "gaikou"], ["流れをつなげ①（開国まで）", "gaikou"],
      ["和親条約？修好通商条約？", "gaikou"], ["輸出品？輸入品？", "gaikou"], ["開国と貿易 まちがいさがし", "gaikou"],
      ["書いて覚えよう①（外国船〜開国）", "gaikou"], ["幕府・薩摩・長州・土佐", "seiji"], ["わたしはだれ？（倒幕）", "seiji"],
      ["流れをつなげ②（幕府がたおれるまで）", "seiji"], ["どこでおきた？", "sougou"], ["なかまはずれ・幕末クイズ", "sougou"],
      ["書いて覚えよう②（幕府の滅亡）", "seiji"]
    ]
  },
  catOf: function (file, name) {
    var m = this.map[file] || [];
    for (var i = 0; i < m.length; i++) if (m[i][0] === name) return m[i][1];
    return "";
  },
  info: function (id) {
    for (var i = 0; i < this.list.length; i++) if (this.list[i].id === id) return this.list[i];
    return null;
  },
  /* ゲームの最後で呼ぶ：?cat= があれば、その分野のステージ（章）だけで始める */
  auto: function (names, start) {
    var c = "";
    try { c = new URLSearchParams(location.search).get("cat") || ""; } catch (e) {}
    if (!c) return;
    var file = decodeURIComponent(location.pathname.split("/").pop() || "");
    var self = this, plan = [];
    names.forEach(function (n, i) { if (self.catOf(file, n) === c) plan.push(i); });
    if (!plan.length) return;
    /* ふつうのゲーム：その分野のステージだけにして、ステージ一覧を出す（ほかの分野はまぜない） */
    if (typeof APP !== "undefined" && APP.stages && typeof goTitle === "function") {
      try {
        APP.stages = plan.map(function (i) { return APP.stages[i]; });
        APP.id = APP.id + "-" + c;
        var ci = self.info(c); if (ci) { APP.title = APP.title + "（" + ci.name + "）"; }
        try { G.best = JSON.parse(localStorage.getItem("best_" + APP.id) || "{}") || {}; } catch (e) { G.best = {}; }
        goTitle();
        /* ?stage= があれば、そのステージから始める */
        var sn = ""; try { sn = new URLSearchParams(location.search).get("stage") || ""; } catch (e) {}
        if (sn) { for (var k = 0; k < APP.stages.length; k++) if (APP.stages[k].name === sn) { start([k]); break; } }
        return;
      } catch (e) {}
    }
    start(plan);
  }
};
