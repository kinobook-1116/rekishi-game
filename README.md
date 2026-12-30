# 歴史ゲーム館

歴史の学習ゲーム集です。

## 検索に出さない（2026-12-28 木野さん）

- 公開版 https://terakoya-quest.com/ と検索で重ならないよう、全部のページに `<meta name="robots" content="noindex">` を入れてある（文字コードの行のうしろ）。新しいページにも入れる。ドリル・相談役・理科・国語はひな形と build.py に入っているので、作り直しても残る
- robots.txt で止めない（検索エンジンが noindex を読めなくなり、かえって残る）

## 効果音（2026-12-30 木野さん）

- `se.js` と `se/*.mp3`。いまは、あそぶ人が「のん」のとき（と管理人モード）だけ鳴る。広げるときは `se.js` の `WHO`
- `admin.js` の終わりが `se.js` を読む。販売版には入らない（`hubkit.js`・`buddy.js`・`items.js` に書くと販売版に移るので書かない）
- 出典：琴・三味線は Fluid (R3) General MIDI SoundFont（© 2000-2002, 2008 Frank Wen、MIT License）の [MP3版](https://github.com/gleitz/midi-js-soundfonts)（[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/us/)）を加工。太鼓・小判・鐘などは計算で作った音
