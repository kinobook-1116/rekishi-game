"""相談役シミュの地図問題用の地図 → simmaps.js（window.SIMMAPS）
   問題ごとに、●の中心が地図の中心にくるように範囲を決める（2026-12-18 木野さん）。
   ●の位置（経度・緯度）は sims/<id>.js の cmap / wmap に書き、ここには地図の名前と地点だけ書く。
   地図データは tools/mkmap.py と同じ（GEO=/path/to/geo python3 tools/mksimmap.py）"""
import json,math,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mkmap
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# 地図の名前: ●の地点（経度,緯度）。範囲は●のまわりに自動で決める
SPEC={
 "sim_okehazama":[(136.98,35.06),(138.19,36.61),(130.95,33.96)],
 "sim_nagashino":[(137.56,34.92),(136.47,35.36),(135.10,34.64)],
 "sim_azuchi":[(136.14,35.16),(136.76,35.42),(135.52,34.69),(136.91,35.18)],
 "sim_osakajo":[(135.52,34.69),(136.14,35.16),(139.77,35.69)],
 "sim_hojo":[(139.15,35.25),(139.55,35.32),(139.77,35.69),(138.94,34.68)],
 "sim_sekigahara":[(136.47,35.36),(135.50,34.69),(138.38,34.98),(139.77,35.69)],
 "sim_edo":[(139.77,35.69),(135.76,35.01),(138.38,34.98)],
}
W=900
out={}
for k,pts in SPEC.items():
    cx=sum(p[0] for p in pts)/len(pts); cy=sum(p[1] for p in pts)/len(pts)
    c=math.cos(math.radians(cy))
    # ●がいちばん遠いところまでの距離の1.6倍（最低0.9度）を、中心から端までにする
    r=max(max(abs(p[0]-cx) for p in pts), max(abs(p[1]-cy) for p in pts)/c)*1.6
    r=max(r,0.9)
    hw=r; hh=r*c*0.9
    bb=[round(cx-hw,3),round(cy-hh,3),round(cx+hw,3),round(cy+hh,3)]
    mkmap.BASES[k]=("🗾 地図",bb,W,"jp")
    m,P=mkmap.base(k)
    m["bb"]=bb; del m["title"]
    out[k]=m
    print(k,bb,m["h"],len(m["svg"])//1024,"KB")
open(os.path.join(root,'simmaps.js'),'w',encoding='utf-8').write('/* tools/mksimmap.py が書く。地図：地球地図日本（国土地理院）の都道府県境データと、Natural Earth の陸地・湖のデータをもとに作成 */\nwindow.SIMMAPS='+json.dumps(out,ensure_ascii=False)+';\n')
print("simmaps.js",os.path.getsize(os.path.join(root,'simmaps.js'))//1024,"KB")
