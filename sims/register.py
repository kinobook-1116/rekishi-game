"""sims/*.js から作った sim-*.html を index.html の DATA（era sim）に登録する"""
import json,os,re,glob
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P={"sim-genshi":("原始・古墳",100),"sim-asuka":("古墳・飛鳥",600),"sim-nara":("奈良",720),"sim-heian":("平安",790),"sim-genpei":("鎌倉",1180),"sim-mongol":("鎌倉",1270),"sim-nanboku":("南北朝〜室町",1333),
 "sim-tenka":("安土・桃山",1560),"sim-ieyasu":("江戸初め",1600),"sim-sakoku":("江戸初め",1604),"sim-edomachi":("江戸中期",1700),"sim-edobunka":("江戸中期",1701),"sim-yoshimune":("江戸（享保）",1716),"sim-tanuma":("江戸（田沼〜寛政）",1772),"sim-tenpo":("江戸（化政〜天保）",1793),
 "sim-gaikou":("幕末",1853),"sim-ito":("明治",1868),"sim-nisshin":("明治",1894),"sim-taisen":("大正",1914),"sim-shakai":("大正",1918),"sim-war2":("昭和（戦前・戦中）",1929),"sim-sengo":("昭和（戦後）",1945)}
h=open(os.path.join(root,'index.html'),encoding='utf-8').read()
i=h.find('const DATA='); j=h.find(';\n',i); d=json.loads(h[i+11:j])
d['games']=[g for g in d['games'] if g['id']!='edo2-soudan']  # 5つに分けた（2026-12-24）
ids={g['id'] for g in d['games']}
for f in sorted(glob.glob(os.path.join(root,'sims','sim-*.js'))):
    sid=os.path.basename(f)[:-3]
    if not os.path.exists(os.path.join(root,sid+'.html')): continue
    s=open(f,encoding='utf-8').read()
    m=re.search(r'title:"([^"]+)",\s*sub:"([^"]+)"',s); lead=re.sub(r'<span[\s\S]*$','',re.search(r'lead:"((?:[^"\\]|\\.)*)"',s).group(1))
    g={"id":sid,"era":"sim","engine":"soudan","file":sid+".html","t":m.group(1)+" ～"+m.group(2)+"～","d":re.sub(r'<br>','',lead).replace('あなたは時をかける『相談役』。',''),"k":"物語","at":"2026-12-06","p":P.get(sid,("",0))[0],"o":P.get(sid,("",0))[1]}
    old_at={x['id']:x.get('at') for x in d['games']}.get(sid)
    g['at']=old_at or __import__('datetime').date.today().isoformat()
    d['games']=[x for x in d['games'] if x['id']!=sid]+[g]
h=h[:i+11]+json.dumps(d,ensure_ascii=False)+h[j:]
open(os.path.join(root,'index.html'),'w',encoding='utf-8').write(h); print('registered')
