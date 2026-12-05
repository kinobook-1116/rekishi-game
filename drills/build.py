"""glossary.js から時代ごとの分野別ドリル drill-<era>.html を作る。python3 drills/build.py"""
import json,os,random,re
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G=json.loads(open(os.path.join(root,'glossary.js'),encoding='utf-8').read().split('=',1)[1].rsplit(';',1)[0])
tpl=open(os.path.join(root,'drills','template.html'),encoding='utf-8').read()
ERAS=[("genshi","原始","旧石器・縄文・弥生"),("asuka","古墳・飛鳥",""),("nara","奈良",""),("heian","平安",""),("kamakura","鎌倉",""),("muromachi","室町",""),("azuchi","安土・桃山","戦国〜安土・桃山"),("edo","江戸",""),("bakumatsu","幕末",""),("meiji","明治",""),("taisho","大正",""),("showa1","昭和（戦前・戦中）",""),("showa2","昭和（戦後）","")]
CAT=[("seiji","政治","🏯"),("keizai","社会・経済","🌾"),("bunka","文化","🎨"),("gaikou","外交","⛵")]
def base(w): return re.sub(r'（[^）]*）$','',w)
def parts(w): return [p for p in re.split(r'[・／]',base(w)) if len(p)>=2]+[base(w)]
STOP={"時代","天皇","文化","政治","改革","戦争","条約","事件","運動","幕府","制度","遺跡","古墳","貿易","大名","将軍","世界","日本","大戦","社会","中国","時代の","上皇"}
def subs(w):
    w=base(w); out=set()
    for i in range(len(w)):
        for j in range(i+2,len(w)+1):
            t=w[i:j]
            if re.fullmatch(r'[ぁ-ん・ー]+',t) or t in STOP: continue
            out.add(t)
    return out
def mask(g):
    d=g['d']
    for p in sorted(subs(g['w'])|set(parts(g['w'])),key=len,reverse=True):
        if p in d: d=d.replace(p,'〇〇')
    d=re.sub(r'(〇〇)+','〇〇',d)
    return d
def ok_distr(g,x):
    if x['w']==g['w']: return False
    if any(p in g['d'] for p in parts(x['w'])): return False
    if any(p in x['d'] for p in parts(g['w'])): return False
    return True
out={}
for eid,ename,esub in ERAS:
    rnd=random.Random(eid)
    words=[g for g in G if g['e']==eid]
    stages=[]; cats=[]
    for cid,cname,icon in CAT:
        ws=[g for g in words if g['c']==cid]
        if len(ws)<3: continue
        pool=[x for x in words]
        qs=[]; ts=[]
        for g in ws:
            same=[x for x in ws if ok_distr(g,x)]; other=[x for x in pool if x['c']!=cid and ok_distr(g,x)]
            rnd.shuffle(same); rnd.shuffle(other)
            ds=(same+other)[:3]
            if len(ds)<3: continue
            opts=[base(g['w'])]+[base(x['w']) for x in ds]
            qs.append({"q":"この説明にあてはまる言葉は？　"+mask(g),"opts":opts,"ans":0,"exp":base(g['w'])+"（"+g['r']+"）："+g['d']})
            kana=[g['r'].replace('・','')]
            ts.append({"cloze":"＿＿："+mask(g),"ans":[base(g['w'])],"kana":kana,"choices":opts,"exp":base(g['w'])+"（"+g['r']+"）"})
        if len(qs)<3: continue
        rnd.shuffle(qs); rnd.shuffle(ts)
        n1=f"{cname}のことば①（説明→言葉）"; n2=f"{cname}のことば②（書いてみよう）"
        stages.append({"type":"pick","name":n1,"intro":f"{ename}の{cname}の言葉。説明を読んで、あてはまる言葉をえらぼう。","ask":"あてはまる言葉は？","qs":qs[:15]})
        stages.append({"type":"type","name":n2,"intro":f"{ename}の{cname}の言葉を漢字で書けるかな？ひらがなで読みが合っていたら教えてくれるよ。","q":"＿＿に入る言葉は？","qs":ts[:10]})
        cats+= [[n1,cid],[n2,cid]]
    if not stages: continue
    title=f"{ename} 分野別ドリル"
    APP={"id":"drill-"+eid,"icon":"📝","title":title,"sub":(esub or ename)+"<br>政治・社会と経済・文化・外交の言葉を、分野ごとに練習しよう",
         "host":{"face":"🦉","name":"ドリルの先生","say":"分野ごとに言葉を練習するよ。説明を読んで、どの言葉か考えよう！"},
         "ranks":[{"min":95,"name":"ことば博士","face":"🎓","msg":"ほぼ完ぺき！"},{"min":80,"name":"老中級","face":"🎖️","msg":"まちがえたところだけ見直そう。"},{"min":60,"name":"見習い役人","face":"📜","msg":"いい調子。📖の辞書で説明を読み直そう。"},{"min":0,"name":"寺子屋の子","face":"🌱","msg":"ここから！まちがえたステージをもう一度。"}],
         "stages":stages}
    html=tpl.replace('__TITLE__',title).replace('__ID__','drill-'+eid).replace('__APP__',json.dumps(APP,ensure_ascii=False,indent=0))
    open(os.path.join(root,f'drill-{eid}.html'),'w',encoding='utf-8').write(html)
    out[f'drill-{eid}.html']={"era":eid,"name":ename,"title":title,"cats":cats,"n":sum(len(s['qs']) for s in stages)}
json.dump(out,open(os.path.join(root,'drills','index.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
for k,v in out.items(): print(k,v['n'],len(v['cats']))
