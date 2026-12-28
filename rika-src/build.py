# 理科の問題ページを作る：python3 rika-src/build.py hito（または shokubutsu）。引数なしは全部
# 単元ごとのフォルダに unit.json（id・out・title・sub・icon、head＝足すscriptタグ）、data.js（問題）、figs.js（図）。共通のしくみは common/
import re,datetime,os,json,sys
R=os.path.dirname(os.path.abspath(__file__)); H=os.path.join(R,'..')
def rd(*p):return open(os.path.join(R,*p),encoding='utf8').read()
def build(u):
    U=json.loads(rd(u,'unit.json'))
    rec=open(os.path.join(H,'hinshi-src','recorder.html'),encoding='utf8').read()
    rec=re.sub(r'var GAME = "[^"]*", TITLE = "[^"]*";','var GAME = "%s", TITLE = "%s";'%(U['id'],U['title']),rec,count=1)
    assert U['id'] in rec
    v=datetime.datetime.now().strftime('%Y%m%d%H%M')
    rec=re.sub(r'(buddy|hubkit|items)\.js\?v=\d+',lambda m:m.group(1)+'.js?v='+v,rec)
    css=open(os.path.join(H,'hinshi-src','style.css'),encoding='utf8').read()+rd('common','extra.css')
    body=rd('common','body.html').replace('{SUB}',U['sub']).replace('{ICON}',U['icon']).replace('{TITLE}',U['title'])
    back='''<a href="index.html" id="hub-back" style="display:block;background:#1d3557;color:#fff;font:700 15px/1 'Zen Maru Gothic','Hiragino Maru Gothic ProN',sans-serif;padding:12px 16px;text-decoration:none;letter-spacing:.02em">← 寺子屋クエストにもどる</a>'''
    # cloud.js / admin.js の ?v= は今のページのものを引きつぐ
    old=open(os.path.join(H,U['out']),encoding='utf8').read() if os.path.exists(os.path.join(H,U['out'])) else open(os.path.join(H,'rika-hito.html'),encoding='utf8').read()
    head=re.search(r'<head>(.*?)\n<meta charset',old,re.S).group(1)
    html=f'''<!DOCTYPE html>
<html lang="ja">
<head>{head}
<meta charset="utf-8"><meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{U['title']}｜寺子屋クエスト</title>
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&display=swap" rel="stylesheet">
<style>
{css}</style>
</head>
<body>{back}{rec}{U.get('head','')}
{body}
<script>
window.UNIT={json.dumps({k:v for k,v in U.items() if k!='head'},ensure_ascii=False)};
{rd(u,'data.js')}
{rd(u,'figs.js')}
</script>
<script>
{rd('common','game.js')}</script>
</body>
</html>
'''
    open(os.path.join(H,U['out']),'w',encoding='utf8').write(html)
    print('built',U['out'])
units=sys.argv[1:] or [d for d in sorted(os.listdir(R)) if os.path.exists(os.path.join(R,d,'unit.json'))]
for u in units: build(u)
