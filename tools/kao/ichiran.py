# 全員の一覧（木野さんに見せる画像）: python3 ichiran.py <sims> <out.html>
import sys,kao
T={"sim-genshi":"原始・古墳","sim-asuka":"飛鳥","sim-nara":"奈良","sim-heian":"平安","sim-genpei":"鎌倉（源平〜執権）","sim-mongol":"鎌倉（元寇〜滅亡）","sim-nanboku":"南北朝","muromachi-soudan":"室町","sim-tenka":"天下統一","sim-ieyasu":"徳川家康","sim-sakoku":"江戸のはじめ","sim-yoshimune":"徳川吉宗","sim-tanuma":"田沼・松平","sim-edomachi":"江戸の町と産業","sim-edobunka":"江戸の文化と学問","sim-tenpo":"家斉〜天保","bakumatsu-soudan":"幕末","sim-ito":"明治（国づくり）","sim-nisshin":"明治（日清・日露）","sim-taisen":"大正","sim-war2":"戦争の時代","sim-sengo":"戦後"}
D={}
for i,n in kao.names_in(sys.argv[1]): D.setdefault(i,[]).append(n)
shown=set(); h=""
for i,t in T.items():
    c=""
    for n in D.pop(i):
        k=kao.key_of(i,n)
        if k and k not in shown: shown.add(k); c+=f'<div class=b><div class=L>{kao.P[k]}</div>{n}</div>'
    if c: h+=f"<h2>{t}</h2><div class=g>{c}</div>"
assert not D,D
print(len(shown),len(kao.P))
open(sys.argv[2],"w").write('<meta charset=utf-8><style>*{box-sizing:border-box}body{margin:0;padding:20px;width:1000px;background:#fbf5e9;color:#2b2622;font-family:"M PLUS 1p",sans-serif}h2{margin:10px 0 6px;font-size:19px}.g{display:grid;grid-template-columns:repeat(8,1fr);gap:10px 8px}.b{text-align:center;font-weight:800;font-size:12px;line-height:1.3}.L{width:104px;height:104px;margin:0 auto 4px;background:#fff;border:2px solid #e6dccb;border-radius:50%;overflow:hidden}.L svg{width:100%;height:100%;display:block}</style>'+h)
