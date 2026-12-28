import json,re
W={};cur=None
for line in open('hinshi-src/words.txt',encoding='utf8'):
    line=line.rstrip('\n')
    if not line or line.startswith('#'):continue
    if line.startswith('@'):cur=line[1:];W[cur]=[];continue
    ex={}
    if ' ＞ ' in line:
        line,f=line.split(' ＞ ');ex['forms']=[] if f.strip()=='=' else f.strip().split('・')
    m=re.search(r'\[(.+?)\](?=\{)',line)
    if m: ex['pre']=m.group(1);line=line.replace(m.group(0),m.group(1))
    m=re.search(r'《(.+?)》',line)
    if m: ex['tgt']=m.group(1);line=line.replace(m.group(0),m.group(1))
    assert not re.search(r'[\[\]《》＞]',line),line
    m=re.search(r'\{(.+?)\}',line);assert m,line
    parts=m.group(1).split('|');w=parts[0];base=parts[1] if len(parts)>1 else w
    W[cur].append([line.replace(m.group(0),'{'+w+'}'),w,base]+([ex] if ex else []))

# 品詞ドリル（drill.txt）
TAG={'名':'名詞','動':'動詞','形':'形容詞','形動':'形容動詞','副':'副詞','連':'連体詞','接':'接続詞','感':'感動詞','助動':'助動詞','助':'助詞'}
D={'corpus':[],'ate':{},'soto':{}};cur=None
for n,line in enumerate(open('hinshi-src/drill.txt',encoding='utf8'),1):
    line=line.rstrip('\n')
    if not line.strip() or line.startswith('#'):continue
    if line.startswith('@'):cur=line[1:].strip();continue
    if cur=='文':
        toks=[]
        for t in line.split():
            if '/' in t:
                w,tg=t.split('/');assert tg in TAG,(n,t);toks.append([w,TAG[tg]])
            else: toks.append([t,''])
        D['corpus'].append(toks);continue
    assert cur in TAG.values(),(n,cur)
    kind,rest=line[0],line[1:].strip()
    f=[x.strip() for x in rest.split('|')]
    if kind=='当':
        ask,sent,ans,ch=f[:4];ex=f[4] if len(f)>4 else ''
        ch=[c.strip() for c in ch.split(',')];assert ans in ch,(n,ans,ch)
        D['ate'].setdefault(cur,[]).append({'ask':ask,'s':sent,'a':ans,'ch':ch,'ex':ex})
    elif kind=='外':
        ask,ss,a,ex=f;ss=[x.strip() for x in ss.split(' / ')];assert len(ss)==4,(n,ss);a=int(a);assert 1<=a<=4
        D['soto'].setdefault(cur,[]).append({'ask':ask,'ss':ss,'a':a-1,'ex':ex})
    else: raise SystemExit('bad line %d'%n)
rec=open('hinshi-src/recorder.html').read();body=open('hinshi-src/body.html').read();css=open('hinshi-src/style.css').read();js=open('hinshi-src/game.js').read()
import subprocess,datetime
v=datetime.datetime.now().strftime('%Y%m%d%H%M')
rec=re.sub(r'(buddy|hubkit|items)\.js\?v=\d+',lambda m:m.group(1)+'.js?v='+v,rec)
back='''<a href="index.html" id="hub-back" style="display:block;background:#1d3557;color:#fff;font:700 15px/1 'Zen Maru Gothic','Hiragino Maru Gothic ProN',sans-serif;padding:12px 16px;text-decoration:none;letter-spacing:.02em">← 寺子屋クエストにもどる</a>'''
html=f'''<!DOCTYPE html>
<html lang="ja">
<head><script src="cloud.js?v=202612122328"></script><script src="admin.js?v=202612181436"></script>
<meta charset="utf-8"><meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>品詞ドリル｜寺子屋クエスト</title>
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&display=swap" rel="stylesheet">
<style>
{css}</style>
</head>
<body>{back}{rec}
{body}
<script>
window.WORDS={json.dumps(W,ensure_ascii=False)};
window.DRILL={json.dumps(D,ensure_ascii=False)};
</script>
<script>
{js}</script>
</body>
</html>
'''
open('hinshi.html','w').write(html)
print('built',sum(len(x) for x in W.values()),'corpus',len(D['corpus']),{k:(len(D['ate'].get(k,[])),len(D['soto'].get(k,[]))) for k in TAG.values()})
