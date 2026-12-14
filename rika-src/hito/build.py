import re,datetime,os
D=os.path.dirname(os.path.abspath(__file__))
def rd(p):return open(os.path.join(D,p),encoding='utf8').read()
H=os.path.join(D,'..','..')
rec=open(os.path.join(H,'hinshi-src','recorder.html'),encoding='utf8').read()
rec=re.sub(r'var GAME = "[^"]*", TITLE = "[^"]*";','var GAME = "rika-hito", TITLE = "呼吸・血液の循環";',rec,count=1)
assert 'rika-hito' in rec
v=datetime.datetime.now().strftime('%Y%m%d%H%M')
rec=re.sub(r'(buddy|hubkit|items)\.js\?v=\d+',lambda m:m.group(1)+'.js?v='+v,rec)
css=open(os.path.join(H,'hinshi-src','style.css'),encoding='utf8').read()+rd('extra.css')
back='''<a href="index.html" id="hub-back" style="display:block;background:#1d3557;color:#fff;font:700 15px/1 'Zen Maru Gothic','Hiragino Maru Gothic ProN',sans-serif;padding:12px 16px;text-decoration:none;letter-spacing:.02em">← 寺子屋クエストにもどる</a>'''
html=f'''<!DOCTYPE html>
<html lang="ja">
<head><script src="cloud.js?v=202612122328"></script><script src="admin.js?v=202612140155"></script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>呼吸・血液の循環｜寺子屋クエスト</title>
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&display=swap" rel="stylesheet">
<style>
{css}</style>
</head>
<body>{back}{rec}
{rd('body.html')}
<script>
{rd('data.js')}
{rd('figs.js')}
</script>
<script>
{rd('game.js')}</script>
</body>
</html>
'''
open(os.path.join(H,'rika-hito.html'),'w',encoding='utf8').write(html)
import json
print('built rika-hito.html')
