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
rec=open('hinshi-src/recorder.html').read();body=open('hinshi-src/body.html').read();css=open('hinshi-src/style.css').read();js=open('hinshi-src/game.js').read()
import subprocess,datetime
v=datetime.datetime.now().strftime('%Y%m%d%H%M')
rec=re.sub(r'(buddy|hubkit|items)\.js\?v=\d+',lambda m:m.group(1)+'.js?v='+v,rec)
back='''<a href="index.html" id="hub-back" style="display:block;background:#1d3557;color:#fff;font:700 15px/1 'Zen Maru Gothic','Hiragino Maru Gothic ProN',sans-serif;padding:12px 16px;text-decoration:none;letter-spacing:.02em">← 寺子屋クエストにもどる</a>'''
html=f'''<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>品詞クエスト｜寺子屋クエスト</title>
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&display=swap" rel="stylesheet">
<style>
{css}</style>
</head>
<body>{back}{rec}
{body}
<script>
window.WORDS={json.dumps(W,ensure_ascii=False)};
</script>
<script>
{js}</script>
</body>
</html>
'''
open('hinshi.html','w').write(html)
print('built',sum(len(x) for x in W.values()))
