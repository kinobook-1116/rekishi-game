#!/bin/sh
# 共通JSを直したら実行：各HTMLの ?v= を今の時刻にして、古いJSが残らないようにする
cd "$(dirname "$0")/.." && V=$(TZ=Asia/Tokyo date +%Y%m%d%H%M) && for f in *.html drills/template.html sims/template.html; do sed -i -E "s#src=\"(buddy|hubkit|cats|tf|glossary|kinds|maps|kao|furigana|items|cloud|admin|imgsrc|stinfo|nagare|junban|junban-all)\.js(\?v=[0-9]+)?\"#src=\"\1.js?v=$V\"#g" "$f"; done
# ホームのゲームへのリンクの版番号（index.html の GV）
sed -i -E "s#const GV=\"[0-9]+\";#const GV=\"$V\";#" index.html
