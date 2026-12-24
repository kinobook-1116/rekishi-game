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
       'sim_hoppo':[138.5,41.0,149.4,49.1],
       # 台湾から千島列島まで（下関条約でゆずり受けた土地。2026-12-24 木野さん）
       'sim_shimonoseki':[117.2,21.2,157.2,51.4]}
# ●でなく、土地の形（海岸線）を押す地図（2026-12-24 木野さん。北方領土「線とかで囲む？」→ 下関条約「エリアの色が変わって選択したように」）
#   切り取る範囲：[経度,緯度] の多角形。その中の陸地を土地の形にする。pad＝囲みの線を海岸からはなす幅（px。小さい島ほど大きく）。
#   shima＝大きな陸地（1平方度以上）を入れない
#   tsunagu＝はなれた島を1本の線でつないで、ひとつの囲みにする
AREA={'sim_hoppo':{
  "北方領土":dict(kiri=[[145.38,43.62],[145.72,43.25],[146.6,43.2],[149.4,45.0],[149.4,45.9],[148.0,45.9],[145.2,44.3]],pad=16,tsunagu=True,shima=True),
  "サハリン（樺太）":dict(kiri=[[141.2,45.7],[145.5,45.7],[145.5,50.5],[141.6,50.5]],pad=9),
  "利尻島・礼文島":dict(kiri=[[140.8,44.9],[141.4,44.9],[141.4,45.6],[140.8,45.6]],pad=16,tsunagu=True),
  "奥尻島":dict(kiri=[[139.2,41.9],[139.7,41.9],[139.7,42.4],[139.2,42.4]],pad=16)},
 'sim_shimonoseki':{
  # 条約で決めた境：鴨緑江の河口から鳳凰城・海城・営口をむすぶ線より南（返したあとの租借地より広い）
  "遼東半島":dict(kiri=[[124.36,40.05],[124.2,40.45],[124.0,40.47],[122.78,40.87],[122.1,40.68],[120.8,39.6],[121.0,38.5],[123.0,38.6]],pad=6),
  "山東半島":dict(kiri=[[119.35,35.2],[119.05,37.4],[120.5,38.15],[123.2,38.1],[123.2,35.2]],pad=6),
  "朝鮮半島":dict(kuni=["KOR","PRK"],kiri=[[124,33.9],[131,33.9],[131,43.2],[124,43.2]],pad=6),
  "台湾・澎湖諸島":dict(kiri=[[119.2,21.7],[122.3,21.7],[122.3,25.5],[119.9,25.5],[119.2,23.9]],pad=9,tsunagu=True),
  "樺太の南半分":dict(kiri=[[141.4,45.7],[145.5,45.7],[145.5,50.0],[141.6,50.0]],pad=6),
  # 1875年の樺太・千島交換条約でゆずり受けた、得撫島から占守島まで
  "千島列島":dict(kiri=[[149.35,45.3],[150.6,45.5],[156.6,50.5],[156.6,50.93],[155.9,51.0],[154.0,50.0],[149.35,46.3]],pad=15,tsunagu=True)}}
def katachi(k,bb,P):
    """AREA の土地の形：{名前:{l:陸地の線, d:まわりの囲み}}（どちらも SVG の path）"""
    from shapely.geometry import Polygon,LineString,shape
    from shapely.ops import unary_union,transform,nearest_points
    out={}
    for n,a in AREA[k].items():
        clip=Polygon(a["kiri"])
        if "kuni" in a: G=[shape(f['geometry']).buffer(0) for f in mkmap.load('countries.geojson')['features'] if f['properties'].get('ADM0_A3') in a["kuni"]]
        else: G=mkmap.layer(mkmap.BASES[k][3],bb)[0]
        if a.get("shima"): G=[p for q in G for p in getattr(q,"geoms",[q]) if p.area<1]   # 北海道の本島は入れない
        g=transform(lambda x,y,z=None:P(x,y),unary_union([p.intersection(clip) for p in G if not p.is_empty]).buffer(0))
        isl=[p for p in (g.geoms if hasattr(g,'geoms') else [g]) if p.geom_type=='Polygon']
        parts=list(isl)
        if a.get("tsunagu"):   # いちばん近い島どうしを順につなぐ
            on=[isl[0]]; rest=isl[1:]
            while rest:
                d,q,r=min(((x.distance(y),x,y) for x in on for y in rest),key=lambda t:t[0])
                parts.append(LineString([t.coords[0] for t in nearest_points(q,r)])); on.append(r); rest.remove(r)
        w=unary_union([p.buffer(a["pad"]+8) for p in parts]).buffer(-8).simplify(0.8)
        ID=lambda x,y:(x,y)
        big=max(p.area for p in isl)
        out[n]={"l":"".join(mkmap.path(p,ID,0.8) for p in isl),"d":"".join(mkmap.path(Polygon(p.exterior),ID,0.8) for p in (w.geoms if hasattr(w,'geoms') else [w]) if p.area>big*0.05 or a.get("tsunagu"))}
    return out
W=900
out={}
ONLY=[a for a in sys.argv[1:] if a.startswith("sim_")]   # 名前を書くと、その地図だけ作り、ほかは今の simmaps/ のまま（python3 tools/mksimmap.py sim_hoppo）
if ONLY:
    for f in glob.glob(os.path.join(root,'simmaps','*.js')): out.update(json.loads(open(f,encoding='utf-8').read().split('window.SIMMAPS=',1)[1].rstrip().rstrip(';')))
for k,pts in SPEC.items():
    if ONLY and k not in ONLY: continue
    cx=sum(p[0] for p in pts)/len(pts); cy=sum(p[1] for p in pts)/len(pts)
    c=math.cos(math.radians(cy))
    # ●がいちばん遠いところまでの距離の1.6倍（最低0.9度）を、中心から端までにする
    r=max(max(abs(p[0]-cx) for p in pts), max(abs(p[1]-cy) for p in pts)/c)*1.6
    r=max(r,0.9)
    hw=r; hh=r*c*0.9
    bb=FIXBB[k] if k in FIXBB else [round(cx-hw,3),round(cy-hh,3),round(cx+hw,3),round(cy+hh,3)]
    mkmap.BASES[k]=("🗾 地図",bb,W,"jpw" if k=="sim_hoppo" else "world" if k=="sim_shimonoseki" else "jp")
    m,P=mkmap.base(k)
    m["bb"]=bb; del m["title"]
    if k in AREA: m["area"]=katachi(k,bb,P)
    out[k]=m
    print(k,bb,m["h"],len(m["svg"])//1024,"KB")
HEAD='/* tools/mksimmap.py が書く。地図：地球地図日本（国土地理院）の都道府県境データと、Natural Earth の陸地・湖のデータをもとに作成 */\n'
# ゲーム館：シミュごとに使う地図だけ（simmaps/<id>.js）。販売版の sim.html 用に simmaps.js（天下統一の相談役の分）も書く
os.makedirs(os.path.join(root,'simmaps'),exist_ok=True)
for sid,names in USE.items():
    open(os.path.join(root,'simmaps',sid+'.js'),'w',encoding='utf-8').write(HEAD+'window.SIMMAPS='+json.dumps({k:out[k] for k in names},ensure_ascii=False)+';\n')
open(os.path.join(root,'simmaps.js'),'w',encoding='utf-8').write(HEAD+'window.SIMMAPS='+json.dumps({k:out[k] for k in USE.get('sim-tenka',[])},ensure_ascii=False)+';\n')
print("simmaps.js",os.path.getsize(os.path.join(root,'simmaps.js'))//1024,"KB","/ simmaps/",len(USE))
