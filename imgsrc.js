/* 作品・史料の画像の出典（写真の右下に小さく出す）。画像名 → 短い出典。
   くわしいライセンスは各ゲームのメニュー「🖼 画像の出典」(APP.credits) に書く。 */
window.IMGSRC = {
  "art_isawa_map.jpg": "地球地図日本（国土地理院）をもとに作成",
  "art_manshu_map.jpg": "Natural Earth（パブリックドメイン）をもとに作成",
  "art_kamakura_daibutsu.jpg": "江戸村のとくぞう／CC BY-SA 4.0／Wikimedia Commons",
  "art_nisenen.jpg": "木野さん撮影（見本）",
  "art_kinin.jpg": "Wikimedia Commons（パブリックドメイン）",
  "art_sannai.jpg": "DoWhile／パブリックドメイン／Wikimedia Commons",
  "art_yoshinogari.jpg": "Saigen Jiro／CC0／Wikimedia Commons",
  "art_takayuka.jpg": "Vihiqebia／CC BY-SA 3.0／Wikimedia Commons",
  "art_daisen.jpg": "国土地理院の空中写真（出典を書いて使用）",
  "art_takamatsu.jpg": "Wikimedia Commons（パブリックドメイン）",
  "art_wado.jpg": "ColBase（東京国立博物館）CC BY 4.0",
  "art_daigokuden.jpg": "Tsuyoshi chiba／CC BY-SA 4.0／Wikimedia Commons",
  "art_moko.jpg": "Wikimedia Commons（パブリックドメイン）",
  "art_nagashino.jpg": "Wikimedia Commons（パブリックドメイン）",
  "art_nanban.jpg": "Wikimedia Commons（パブリックドメイン）",
  "art_okuni.jpg": "Wikimedia Commons（パブリックドメイン）",
  "art_arita2.jpg": "メトロポリタン美術館（CC0）",
  "art_fumie.jpg": "ColBase（東京国立博物館）CC BY 4.0",
  "art_tsushinshi.jpg": "PHGCOM／CC BY-SA 3.0／Wikimedia Commons",
  "art_senba.jpg": "katorisi／CC BY-SA 3.0／Wikimedia Commons",
  "art_nogu4.jpg": "木野さん提供のイラスト",
  "art_bicchu.jpg": "katorisi／CC BY 2.5／Wikimedia Commons",
  "art_perry.jpg": "Wikimedia Commons（パブリックドメイン）",
  "art_goryokaku.jpg": "京浜にけ／CC BY-SA 3.0／Wikimedia Commons",
  "art_dejima.jpg": "Wikimedia Commons（パブリックドメイン）",
  "art_eejanaika.jpg": "Wikimedia Commons（パブリックドメイン）",
  "art_tomioka.jpg": "国立国会図書館デジタルコレクション（パブリックドメイン）",
  "art_kenpo.jpg": "Wikimedia Commons（パブリックドメイン）",
  "art_gyofu.jpg": "Wikimedia Commons（パブリックドメイン）",
  "art_normanton.jpg": "Wikimedia Commons（パブリックドメイン）",
  "art_shinsai.jpg": "Wikimedia Commons（パブリックドメイン）",
  "art_dome.jpg": "Oilstreet／CC BY 2.5／Wikimedia Commons",
  "art_gakuto.jpg": "Wikimedia Commons（パブリックドメイン）",
  "mikaeri.jpg": "Wikimedia Commons（パブリックドメイン）",
  "poppin.jpg": "Wikimedia Commons（パブリックドメイン）",
  "sharaku.jpg": "Wikimedia Commons（パブリックドメイン）",
  "nami.jpg": "Wikimedia Commons（パブリックドメイン）",
  "kaitai.jpg": "Wikimedia Commons（パブリックドメイン）",
  "akafuji.jpg": "メトロポリタン美術館（CC0）",
  "nihonbashi.jpg": "メトロポリタン美術館（CC0）",
  "elekiter.jpg": "写真 Momotarou2012／CC BY-SA 3.0／Wikimedia Commons",
  "art_kaen.jpg": "写真 Saigen Jiro／パブリックドメイン／Wikimedia Commons",
  "art_dogu.jpg": "写真 Saigen Jiro／パブリックドメイン／Wikimedia Commons",
  "art_yayoi.jpg": "メトロポリタン美術館（CC0）",
  "art_dotaku.jpg": "メトロポリタン美術館（CC0）",
  "art_haniwa.jpg": "メトロポリタン美術館（CC0）",
  "art_horyuji.jpg": "写真 ONO Masanobu／CC0／Wikimedia Commons",
  "art_daibutsu.jpg": "写真 sailko／CC BY-SA 3.0／Wikimedia Commons",
  "art_shosoin.jpg": "写真 Z Tanuki／CC BY 3.0／Wikimedia Commons",
  "art_toshodaiji.jpg": "写真 Naokijp／CC BY-SA 4.0／Wikimedia Commons",
  "art_byodoin.jpg": "写真 663highland／CC BY 2.5／Wikimedia Commons",
  "art_itsukushima.jpg": "写真 JordyMeow／CC BY-SA 3.0／Wikimedia Commons",
  "art_genji.jpg": "Wikimedia Commons（パブリックドメイン）",
  "art_nandaimon.jpg": "写真 663highland／CC BY 2.5／Wikimedia Commons",
  "art_kongorikishi.jpg": "写真 Mass Ave 975／CC BY-SA 3.0／Wikimedia Commons",
  "art_kinkaku.jpg": "写真 Jaycangel／CC BY-SA 3.0／Wikimedia Commons",
  "art_ginkaku.jpg": "木野さん撮影",
  "art_ryoanji.jpg": "写真 663highland／CC BY-SA 4.0／Wikimedia Commons",
  "art_sesshu.jpg": "ColBase（東京国立博物館）CC BY 4.0",
  "art_himeji.jpg": "写真 Reggaeman／パブリックドメイン／Wikimedia Commons",
  "art_karajishi.jpg": "Wikimedia Commons（パブリックドメイン）",
  "art_kohan.jpg": "Wikimedia Commons（パブリックドメイン）"
};
(function () {
  try {
    var st = document.createElement("style");
    /* 出典は写真の上に重ねず、写真のすぐ下に小さく書く（小さい写真だと絵や問題文にかぶった。2026-12-21 Museの報告） */
    st.textContent = ".pw{position:relative;display:inline-flex;flex-direction:column;max-width:100%;vertical-align:top}.pw img{max-width:100%;display:block;margin:0 auto}" +
      ".pws{display:block;width:0;min-width:100%;box-sizing:border-box;font:10px/1.3 sans-serif;color:#777;padding:2px 2px 0;text-align:right;white-space:normal;word-break:break-all;pointer-events:none}";
    document.head.appendChild(st);
  } catch (e) {}
})();
/* 画像タグを出典つきのわくで包む（出典がわからない画像はそのまま） */
window.PW = function (n, tag, block) {
  var s = window.IMGSRC && window.IMGSRC[n];
  if (!s) return tag;
  return '<span class="pw"' + (block ? ' style="display:block;width:fit-content;margin:0 auto 4px"' : '') + '>' + tag + '<span class="pws">' + s + '</span></span>';
};
