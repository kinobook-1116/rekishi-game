"""相談役シミュの地図問題用の地図（sims/*.js の sim_… の地図をぜんぶ作る） → simmaps.js（window.SIMMAPS）
   問題ごとに、●の中心が地図の中心にくるように範囲を決める（2026-12-18 木野さん）。
   ●の位置（経度・緯度）は sims/<id>.js の cmap / wmap に書き、ここには地図の名前と地点だけ書く。
   地図データは tools/mkmap.py と同じ（GEO=/path/to/geo python3 tools/mksimmap.py）"""
import json,math,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mkmap
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# 地図の名前と●の地点は、sims/*.js の cmap / wmap（{b:"sim_…",p:{"地名":[経度,緯度],…}}）から読む
import glob,re
SPEC={}; USE={}
for f in sorted(glob.glob(os.path.join(root,"sims","*.js"))):
    sid=os.path.basename(f)[:-3]; USE[sid]=[]
    for m in re.finditer(r'map:\{b:"(sim_[a-z0-9_]+)",p:(\{[^}]*\})\}',open(f,encoding="utf-8").read()):
        SPEC.setdefault(m.group(1),[]).extend(v for v in json.loads(m.group(2)).values() if v not in SPEC.get(m.group(1),[])); USE[sid].append(m.group(1))  # 同じ地図を2つの問い（wmap と smap）で使うときは、●を合わせて範囲を決める
# 範囲を手で決めた地図（関東の拡大。答えの鎌倉が真ん中にこないようにする。2026-12-24 木野さん）
FIXBB={'sim_kamakura':[138.5,34.55,140.1,35.9],
       # 中国地方から岐阜くらいまで（吉野。2026-12-24 木野さん）
       'sim_yoshino':[130.8,33.35,137.7,36.65],
       # 北海道のまわり（北方領土。2026-12-24 木野さん）
       'sim_hoppo':[138.5,41.0,149.4,49.1]}
# ●でなく、線で囲んだ島のまとまりを押す地図（[経度,緯度] の点をなめらかにつなぐ。2026-12-24 木野さん「線とかで囲む？」）
def maru(x,y,rx,ry): return [[round(x+rx*math.cos(math.radians(a)),2),round(y+ry*math.sin(math.radians(a)),2)] for a in range(0,360,45)]
AREA={'sim_hoppo':{
  "北方領土":[[145.42,43.52],[145.87,43.33],[146.5,43.4],[147.2,43.65],[148.1,44.3],[149.1,45.25],[149.05,45.72],[148.3,45.65],[147.1,45.0],[146.3,44.7],[145.55,44.2],[145.28,43.8]],
  "サハリン（樺太）":[[141.35,48.75],[141.6,47.6],[141.55,46.4],[142.0,45.75],[143.0,45.85],[143.85,46.3],[143.6,47.1],[143.2,47.7],[144.0,48.2],[145.0,48.5],[144.6,49.0],[142.9,49.0]],
  "利尻島・礼文島":maru(141.13,45.28,0.5,0.4),
  "奥尻島":maru(139.47,42.14,0.48,0.38)}}
W=900
out={}
for k,pts in SPEC.items():
    cx=sum(p[0] for p in pts)/len(pts); cy=sum(p[1] for p in pts)/len(pts)
    c=math.cos(math.radians(cy))
    # ●がいちばん遠いところまでの距離の1.6倍（最低0.9度）を、中心から端までにする
    r=max(max(abs(p[0]-cx) for p in pts), max(abs(p[1]-cy) for p in pts)/c)*1.6
    r=max(r,0.9)
    hw=r; hh=r*c*0.9
    bb=FIXBB[k] if k in FIXBB else [round(cx-hw,3),round(cy-hh,3),round(cx+hw,3),round(cy+hh,3)]
    mkmap.BASES[k]=("🗾 地図",bb,W,"jpw" if k=="sim_hoppo" else "jp")
    m,P=mkmap.base(k)
    m["bb"]=bb; del m["title"]
    if k in AREA: m["area"]=AREA[k]
    out[k]=m
    print(k,bb,m["h"],len(m["svg"])//1024,"KB")
HEAD='/* tools/mksimmap.py が書く。地図：地球地図日本（国土地理院）の都道府県境データと、Natural Earth の陸地・湖のデータをもとに作成 */\n'
# ゲーム館：シミュごとに使う地図だけ（simmaps/<id>.js）。販売版の sim.html 用に simmaps.js（天下統一の相談役の分）も書く
os.makedirs(os.path.join(root,'simmaps'),exist_ok=True)
for sid,names in USE.items():
    open(os.path.join(root,'simmaps',sid+'.js'),'w',encoding='utf-8').write(HEAD+'window.SIMMAPS='+json.dumps({k:out[k] for k in names},ensure_ascii=False)+';\n')
open(os.path.join(root,'simmaps.js'),'w',encoding='utf-8').write(HEAD+'window.SIMMAPS='+json.dumps({k:out[k] for k in USE.get('sim-tenka',[])},ensure_ascii=False)+';\n')
print("simmaps.js",os.path.getsize(os.path.join(root,'simmaps.js'))//1024,"KB","/ simmaps/",len(USE))
