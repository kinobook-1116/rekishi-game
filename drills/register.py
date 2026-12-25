"""drills/index.json をもとに cats.js・sougou.html・index.html にドリルと時代を登録する"""
import json,os,re
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
idx=json.load(open(os.path.join(root,'drills','index.json'),encoding='utf-8'))
ERAS=[("genshi","原始・古墳","旧石器〜古墳（〜6世紀）","#8a6d3b"),("asuka","飛鳥","6世紀末〜710年","#6b8e23"),("nara","奈良","710年〜794年","#b5651d"),("heian","平安","794年〜1185年ごろ","#c2577a"),
 ("kamakura",None,None,None),("muromachi",None,None,None),("azuchi",None,None,None),("edo1","江戸前期","1603年〜1716年","#2f5d9a"),("edo2","江戸中期","1716年〜1853年","#3e6fb0"),("bakumatsu","江戸後期（幕末）","1853年〜1867年","#c0392b"),
 ("meiji","明治","1868年〜1912年","#2e6f9e"),("taisho","大正","1912年〜1926年","#7b5ea7"),("showa1","昭和（戦前・戦中）","1926年〜1945年","#5a5a5a"),("showa2","昭和（戦後）","1945年〜1989年ごろ","#2a8c82")]
# cats.js
c=open(os.path.join(root,'cats.js'),encoding='utf-8').read()
block='    /* ドリル（drills/register.py が書く） */\n'+''.join('    "%s": %s,\n'%(f,json.dumps(v['cats'],ensure_ascii=False)) for f,v in idx.items())+'    /* ドリルここまで */\n'
c=re.sub(r'    /\* ドリル（drills/register.py が書く） \*/\n.*?    /\* ドリルここまで \*/\n','',c,flags=re.S)
c=c.replace('  map: {\n','  map: {\n'+block,1)
# 話の流れのステージ（drills/nagare/。名前・絵文字・問題数）。ホームのカードが使う
fl='  flow: '+json.dumps({f:v['flow'] for f,v in idx.items() if v.get('flow')},ensure_ascii=False)+',\n'
c=re.sub(r'  flow: \{.*\},\n','',c); c=c.replace('  map: {\n',fl+'  map: {\n',1)
open(os.path.join(root,'cats.js'),'w',encoding='utf-8').write(c)
# sougou.html SRC & ERAS
s=open(os.path.join(root,'sougou.html'),encoding='utf-8').read()
m=re.search(r'const SRC=\[(.*?)\];',s,re.S); src=json.loads('['+m.group(1)+']')
src=[x for x in src if not x[0].startswith('drill-')]+[[f,v['era']] for f,v in idx.items()]
s=s[:m.start()]+'const SRC='+json.dumps(src,ensure_ascii=False)+';'+s[m.end():]
order=[e[0] for e in ERAS]
names={"kamakura":"鎌倉","muromachi":"室町","azuchi":"安土・桃山"}
for e in ERAS:
    if e[1]: names[e[0]]=e[1]
s=re.sub(r'const ERAS=\[\[.*?\]\];','const ERAS='+json.dumps([[e,names[e]] for e in order],ensure_ascii=False)+';',s,flags=re.S)
open(os.path.join(root,'sougou.html'),'w',encoding='utf-8').write(s)
# index.html DATA & SRC_FILES
h=open(os.path.join(root,'index.html'),encoding='utf-8').read()
ids0=[g['id'] for g in json.loads(h[h.find('const DATA=')+11:h.find(';\n',h.find('const DATA='))])['games'] if g['id'].startswith('drill-')]
if sorted(ids0)==sorted(f[:-5] for f in idx): print('ok',len(idx)); raise SystemExit   # ドリルが増えていなければ index.html はそのまま
i=h.find('const DATA='); j=h.find(';\n',i); d=json.loads(h[i+11:j])
have={e['id']:e for e in d['eras']}
new=[]
for eid,n,yr,col in ERAS:
    if eid in have: new.append(dict(have[eid],**({"name":n,"yr":yr,"c":col} if n else {})))
    elif n: new.append({"id":eid,"name":n,"yr":yr,"c":col})
for e in d['eras']:
    if e['id'] not in [x['id'] for x in new] and e['id']!='edo': new.append(e)
d['eras']=new
d['games']=[g for g in d['games'] if not g['id'].startswith('drill-')]
for f,v in idx.items():
    d['games'].append({"id":f[:-5],"era":v['era'],"engine":"app","file":f,"t":v['title'],"d":"時代の大事な言葉を、政治・社会と経済・文化・外交に分けて練習。","k":"ドリル","at":"2026-12-01"})
h=h[:i+11]+json.dumps(d,ensure_ascii=False)+h[j:]
m=re.search(r'const SRC_FILES=(\{.*?\});',h); sf=json.loads(m.group(1))
sf={k:v for k,v in sf.items() if not k.startswith('drill-')}; sf.update({f:v['era'] for f,v in idx.items()})
h=h[:m.start()]+'const SRC_FILES='+json.dumps(sf,ensure_ascii=False)+';'+h[m.end():]
open(os.path.join(root,'index.html'),'w',encoding='utf-8').write(h)
print('ok',len(idx))
