"""地名クイズの地図をつくる → maps.js（window.MAPS）
   もと：地球地図日本（国土地理院）の都道府県境データ（dataofjapan/land の japan.geojson）、
         Natural Earth の陸地・湖（パブリックドメイン）。地図データは /home/claude/geo（か環境変数 GEO）に置く（リポジトリには入れない）。
         countries.geojson＝ne_50m_admin_0_countries、lakes.geojson＝ne_10m_lakes
   使い方：python3 tools/mkmap.py  （drills/maps.json の地図と地点を読む）
         python3 tools/mkmap.py --pts （地点だけ変えたとき。地図の形は今の maps.js のまま）"""
import json,math,os,sys
from shapely.geometry import shape,box,mapping
from shapely.ops import unary_union
GEO=os.environ.get('GEO','/home/claude/geo')
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASES={  # id: (タイトル, [西,南,東,北], 幅, 使うデータ)
 "jp":   ("🗾 日本", [128.0,30.6,146.2,45.7],900,"jp"),
 "ok":   ("🗾 日本（沖縄もふくむ）", [126.8,25.8,146.8,45.8],900,"jp"),
 "kansai":("🔍 近畿（拡大）", [134.9,33.85,136.5,35.45],900,"jp"),   # 難波宮など。はじめは府県の境なし（jp0）にしたが、2026-12-23 木野さん「やはり県境いるわ」で境ありに
 "kanto":("🔍 関東（拡大）", [138.5,34.45,140.4,36.9],900,"jp"),
 "kyushu":("🔍 九州北部（拡大）", [129.3,31.9,132.2,34.1],900,"jp"),
 "asia": ("🌏 東アジア", [104,20,150,54],900,"world"),
 "kinki_pf":("🗾 近畿のまわり（都府県をタップ）", [134.0,33.4,137.0,35.85],900,"pref"),
 "kanto_pf":("🗾 関東のまわり（都県をタップ）", [138.2,34.55,141.0,37.25],900,"pref"),
 "kyushu_pf":("🗾 九州北部（県をタップ）", [129.4,31.2,132.2,34.1],900,"pref"),
}
FINE={"jp","ok","asia"}   # 広い地図は、選ぶ●のまわりに寄せて出す（hubkit.js の mapZoom）ので、線を細かくかいておく（2026-12-25）
def load(p): return json.load(open(os.path.join(GEO,p)))
_cache={}
def layer(kind,bb):
    key=(kind,tuple(bb))
    if key in _cache: return _cache[key]
    clip=box(bb[0]-1,bb[1]-1,bb[2]+1,bb[3]+1)
    if kind in ("jp","jpw"):   # jpw＝せまい地図でも大陸・サハリンをかく（北方領土の地図）
        polys=[shape(f['geometry']).buffer(0).intersection(clip) for f in load('japan.geojson')['features']]
        if kind=="jpw":
            kita=box(145.2,43.0,149.4,45.9)   # 北方領土は日本のデータでかく
            polys+= [shape(f['geometry']).buffer(0).intersection(clip).difference(kita) for f in load('countries.geojson')['features'] if f['properties'].get('ADM0_A3')!='JPN']
        elif (bb[2]-bb[0])>12:   # 広い地図は大陸も少し
            polys+= [shape(f['geometry']).buffer(0).intersection(clip) for f in load('countries.geojson')['features'] if f['properties'].get('ADM0_A3')!='JPN']
    else:
        polys=[shape(f['geometry']).buffer(0).intersection(clip) for f in load('countries.geojson')['features']]
        polys=[unary_union(polys)]
    # 湖は大きいものだけ（広い地図ではさらにしぼる）。日本の地図では琵琶湖くらい
    amin=0.05 if (bb[2]-bb[0])<6 else (0.08 if kind=='jp' else 2.0)
    lakes=[shape(f['geometry']).buffer(0).intersection(clip) for f in load('lakes.geojson')['features'] if shape(f['geometry']).intersects(clip) and shape(f['geometry']).area>=amin]
    _cache[key]=(polys,lakes); return _cache[key]
def proj(bb,W):
    lat0=math.radians((bb[1]+bb[3])/2); kx=W/((bb[2]-bb[0])*math.cos(lat0))*math.cos(lat0); 
    sx=W/(bb[2]-bb[0]); sy=sx/math.cos(lat0)
    H=int(round((bb[3]-bb[1])*sy))
    return (lambda lon,lat:((lon-bb[0])*sx,(bb[3]-lat)*sy)),H,sx
def path(g,P,tol,fine=False):
    num=(lambda v:("%.1f"%v).replace(".0","")) if fine else (lambda v:"%d"%round(v)); least=0.7 if fine else 2
    out=[]
    geoms=[g] if g.geom_type=='Polygon' else list(getattr(g,'geoms',[]))
    for p in geoms:
        if p.geom_type!='Polygon' or p.is_empty: continue
        p=p.simplify(tol,preserve_topology=True)
        for ring in [p.exterior]+list(p.interiors):
            pts=[P(x,y) for x,y in ring.coords]
            if len(pts)<4: continue
            xs=[a for a,b in pts]; ys=[b for a,b in pts]
            if max(xs)-min(xs)<least and max(ys)-min(ys)<least: continue
            out.append("M"+"L".join(num(a)+","+num(b) for a,b in pts)+"Z")
    return "".join(out)
def base(bid):
    title,bb,W,kind=BASES[bid]; P,H,sx=proj(bb,W); fine=bid in FINE; tol=(0.45 if fine else 1.2)/sx
    if kind=="pref":
        # 都道府県ごとの形（タップして答える）
        clip=box(bb[0]-1,bb[1]-1,bb[2]+1,bb[3]+1); svg='<rect width="%d" height="%d" class="sea"/><g class="land">'%(W,H)
        cx={}
        for f in load('japan.geojson')['features']:
            g=shape(f['geometry']).buffer(0).intersection(clip)
            if g.is_empty: continue
            d=path(g,P,tol)
            if not d: continue
            n=f['properties']['nam_ja']; svg+='<path d="%s" class="pf" data-n="%s"/>'%(d,n)
            c=g.representative_point(); x,y=P(c.x,c.y); cx[n]=[round(x),round(y)]
        svg+='</g>'
        polys,lakes=layer("jp",bb)
        svg+='<g class="lake">'+"".join('<path d="%s" class="lake"/>'%path(g,P,tol) for g in lakes if not g.is_empty and path(g,P,tol))+'</g>'
        return {"w":W,"h":H,"svg":svg,"title":title,"mode":"pref","cx":cx},P
    polys,lakes=layer("jp" if kind=="jp0" else kind,bb)
    if kind=="jp0": polys=[unary_union([g.buffer(0.0008) for g in polys if not g.is_empty]).buffer(-0.0008)]
    svg='<rect width="%d" height="%d" class="sea"/><g class="land">'%(W,H)+"".join('<path d="%s"/>'%path(g,P,tol,fine) for g in polys if not g.is_empty and path(g,P,tol,fine))+'</g>'
    svg+='<g class="lake">'+"".join('<path d="%s" class="lake"/>'%path(g,P,tol,fine) for g in lakes if not g.is_empty and path(g,P,tol,fine))+'</g>'
    return {"w":W,"h":H,"svg":svg,"title":title},P
_PF=None
def pref_of(lon,lat):
    """地点のある都道府県（海外は空）。同じ都道府県の点は、1つの問題にいっしょに出さない（hubkit.js の mapEntries）"""
    global _PF
    from shapely.geometry import Point
    if _PF is None: _PF=[(f['properties']['nam_ja'],shape(f['geometry']).buffer(0)) for f in load('japan.geojson')['features']]
    pt=Point(lon,lat); best=("",0.08)
    for n,g in _PF:
        if g.contains(pt): return n
        d=g.distance(pt)
        if d<best[1]: best=(n,d)
    return best[0]
def region_of(lon,lat):
    """海外の地点の地域。同じ地域の点は1つの問題にいっしょに出さない（白村江・新羅・百済は「朝鮮半島」とわかれば十分）"""
    if lat>=45 or (lon>=130.5 and lat>=42.5): return "ロシア"
    if lat<26 and lon>=119: return "台湾"
    if lon>=124.6 and 33<=lat<=43: return "朝鮮"
    if lat>=38.7 and lon>=120.5: return "満州"
    return "中国"
def main():
    spec=json.load(open(os.path.join(root,'drills','maps.json'),encoding='utf-8'))
    used=sorted({m['base'] for era in spec.values() for m in era})
    MAPS={}; PR={}
    if '--pts' in sys.argv:   # 地図の形は作り直さず、地点だけ入れなおす（陸地データがなくてもよい）
        old=json.loads(open(os.path.join(root,'maps.js'),encoding='utf-8').read().split('window.MAPS=',1)[1].rsplit(';',1)[0])
        for b in used:
            if b not in old: MAPS[b],PR[b]=base(b); continue   # 新しい地図だけ形を作る
            MAPS[b]=old[b]; t,bb,W,k=BASES[b]; PR[b]=proj(bb,W)[0]
    else:
        for b in used: MAPS[b],PR[b]=base(b)
    for eid,maps in spec.items():
        for k,m in enumerate(maps):
            P=PR[m['base']]; pts={}
            for pid,(lon,lat,lab,*anc) in m.get('pts',{}).items():
                x,y=P(lon,lat); pts[pid]=[round(x),round(y),lab,(anc[0] if anc else ("end" if x>MAPS[m['base']]['w']*0.7 else "start")),pref_of(lon,lat),lon,lat,("" if pref_of(lon,lat) else region_of(lon,lat))]
            MAPS["%s_%d"%(eid,k)]={"base":m['base'],"title":m.get('title') or MAPS[m['base']]['title'],"pts":pts,"mode":MAPS[m['base']].get('mode','dot')}
    # 近すぎる点を知らせる
    for k,v in MAPS.items():
        if 'pts' not in v: continue
        L=list(v['pts'].items())
        for i in range(len(L)):
            for j in range(i+1,len(L)):
                d=math.hypot(L[i][1][0]-L[j][1][0],L[i][1][1]-L[j][1][1])
                if d<40: print("近い：",k,L[i][0],L[j][0],round(d))
    open(os.path.join(root,'maps.js'),'w',encoding='utf-8').write('/* tools/mkmap.py が書く。地図：地球地図日本（国土地理院）の都道府県境データと、Natural Earth の陸地・湖のデータをもとに作成 */\nwindow.MAPS='+json.dumps(MAPS,ensure_ascii=False)+';\n')
    print("maps.js",os.path.getsize(os.path.join(root,'maps.js'))//1024,"KB",len(MAPS))
if __name__=="__main__": main()
