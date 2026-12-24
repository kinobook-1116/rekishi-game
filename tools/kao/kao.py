"""相談役（sims/*.js）に出てくる人物の顔の絵を作る → img/kao/*.svg と kao.js
使い方: python3 tools/kao/kao.py   （顔のない人物がいれば名前を出す。その人はゲームでは絵文字のまま）
部品（服・髪・かぶり物・ひげ）を組み合わせ、H("ファイル名","人物の名前|別の書き方",部品…) で1人。
同じ名前で時代がちがう人は "sim-war2:記録係" のように、相談役のidを前に付ける。
絵は自作（いらすとや風の雰囲気だけ。写し・なぞりはしない）。"""
import os
L="#5b4035"; SKIN="#fbe0c8"; SK2="#f3cdb0"; BK="#4a403f"; W="#fffdf8"
S=f'stroke="{L}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"'
def p(d,f="none",s=S): return f'<path d="{d}" fill="{f}" {s}/>'
def e(x,y,a,b,f,s=S): return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f}" {s}/>'
def mir(g): return g+f'<g transform="matrix(-1 0 0 1 100 0)">{g}</g>'
FACE="M26 49C26 30 36 24 50 24S74 30 74 49C74 65 64 74 50 74S26 65 26 49Z"

# ---- 服 ----
class F(str): pass      # 服の部品のしるし。頭（服でない部品）は AGO だけ下げて、あごを襟に重ねる（首が浮いて見えないように。木野さん）
AGO=7
def fuku(f): return lambda *a,**k: F(f(*a,**k))
def kasane(g,ago): return "".join(x if isinstance(x,F) else f'<g transform="translate(0 {ago})">{x}</g>' for x in g if x)
BODY="M8 104C9 87 22 81 39 79L50 84L61 79C78 81 91 87 92 104Z"
@fuku
def kimono(c,eri=W,kesa=None):
    g=p(BODY,c)+p("M37 76L50 92L63 76L69 80L52 104L45 104L31 80Z",eri)+p("M50 92L45 104")
    if kesa: g+=p("M70 80L83 84L42 106L24 106Z",kesa)+p("M57 87L66 96M43 95L51 102",s=S.replace('"2"','"1.2"'))
    return g
@fuku
def maru(c,eri=W):      # 丸えりの束帯・袍
    return p(BODY,c)+p("M35 78C38 90 62 90 65 78L61 74H39Z",eri)+p("M50 87V104",s=S.replace('"2"','"1.4"'))
@fuku
def yoroi(c,ito):
    g=p(BODY,"#8b6a4f")+p("M29 81H71L74 104H26Z",c)+p("M37 76L50 88L63 76L66 81L50 95L34 81Z",W)
    g+=p("M28 97H72",s=f'stroke="{ito}" stroke-width="3" stroke-dasharray="3 3"')
    return g+mir(p("M8 86L25 80L29 104H5Z",c)+p("M8 92L26 88M7 99L27 96",s=f'stroke="{ito}" stroke-width="2.4" stroke-dasharray="3 2.4"'))
@fuku
def youfuku(c,tie="cho",tc="#4a403f"):
    g=p(BODY,c)+p("M38 77L50 104L62 77Z",W)+mir(p("M37 77L28 85L35 89L32 92L49 106Z",c))
    if tie=="cho": g+=mir(p("M50 87L42 83V92Z",tc))+e(50,87.5,2,2.4,tc)
    else: g+=p("M47 83H53L52 88L55 104H45L48 88Z",tc)
    return g
@fuku
def kodai():            # 白い衣・赤いえり・まが玉の首かざり
    g=p(BODY,W)+p("M35 78C38 92 62 92 65 78L70 80C67 99 33 99 30 80Z","#d9604c")
    for x,y,c in((33,88,"#6fb08f"),(39,94,"#e8b84a"),(61,94,"#e8b84a"),(67,88,"#6fb08f")): g+=e(x,y,2.8,2.8,c)
    return g+p("M47 95C47 91 54 91 54 96C54 101 49 103 46 102C49 100 50 99 49 98C47 98 47 96 47 95Z","#4f9b78")

# ---- 髪 ----
def tate(c): return p("M25 50C20 28 32 17 50 17S80 28 75 50C73 41 69 35 63 32C54 37 40 37 34 33C29 37 27 43 25 50Z",c)
def nagagami(): return p("M50 13C22 13 19 36 19 54C19 74 16 86 14 97H86C84 86 81 74 81 54C81 36 78 13 50 13Z",BK)
def wake(): return p("M24.5 52C20 26 32 15 50 15S80 26 75.5 52C73 40 64 33 50 25C36 33 27 40 24.5 52Z",BK)
def usui(c):            # ひたいの広い、うしろになでつけた髪
    return p("M25 54C18 42 20 17 50 16C80 17 82 42 75 54C73 49 72 45 71 40C70 35 67 31 61 29C54 27 46 27 39 29C33 31 30 35 29 40C28 45 27 49 25 54Z",c)+p("M42 18Q36 20 32 25M58 18Q64 20 68 25",s='stroke="#b3aaa3" stroke-width="1.4" stroke-linecap="round"')
def yokowake(c): return p("M25 50C20 27 32 16 51 16S80 28 75 50C73 43 71 38 69 34C58 35 46 32 40 27C38 33 28 38 25 50Z",c)
MOMI=mir(p("M25.5 53C24 44 25 36 29 31L33 33C29 39 29 46 28 52Z",BK))

# ---- かぶり物 ----
def ei():               # 冠のうしろから下がる「纓（えい）」。顔より先にかく
    return p("M58 16C64 1 80 5 83 24C85 38 84 48 82 58L73 57C75 45 76 32 72 21C69 14 65 15 62 22Z","#5c5150")
def kanmuri():
    return MOMI+p("M37 24C35 10 41 5 50 5S65 10 63 24Z",BK)+p("M27 33C27 22 38 20 50 20S73 22 73 33C64 28 36 28 27 33Z",BK)+p("M31 17H69",s=f'stroke="{L}" stroke-width="3.4" stroke-linecap="round"')
def ama():              # 尼の頭巾（後ろ・前）
    return (p("M50 9C22 9 17 32 18 52C19 72 15 82 11 92C28 99 72 99 89 92C85 82 81 72 82 52C83 32 78 9 50 9Z",W),
            f'<path fill-rule="evenodd" d="M50 9C22 9 17 32 18 52C19 72 17 82 14 90C28 97 42 92 50 84C58 92 72 97 86 90C83 82 81 72 82 52C83 32 78 9 50 9ZM50 29C64 29 71 37 71 50C71 65 62 73 50 73S29 65 29 50C29 37 36 29 50 29Z" fill="{W}" {S}/>'+mir(p("M23 60C24 72 23 80 21 86M29 71C30 78 29 83 28 87",s=f'stroke="#cbbdb0" stroke-width="1.6" stroke-linecap="round"')))
def kabuto(c="#55627a",ito="#c8553d"):
    back=p("M50 12C24 12 20 34 18 50C17 58 13 64 10 68C16 74 26 74 32 70H68C74 74 84 74 90 68C87 64 83 58 82 50C80 34 76 12 50 12Z",c)+mir(p("M18 53L28 56M14 62L29 65",s=f'stroke="{ito}" stroke-width="2.6" stroke-dasharray="3 2.4"'))
    fr=p("M24 38C24 18 34 8 50 8S76 18 76 38C68 33 32 33 24 38Z",c)+p("M50 8V34M37 12C33 19 32 27 32 34M63 12C67 19 68 27 68 34",s=S.replace('"2"','"1.3"'))
    fr+=p("M21 41C24 32 38 30 50 30S76 32 79 41C70 37 30 37 21 41Z","#3f4a5e")
    fr+=mir(p("M48 31C38 29 27 20 27 2C30 1 32 3 33 6C35 16 42 22 50 24V31Z","#eabf4f"))+e(50,27,4.5,4.5,"#f5d679")
    himo=mir(p("M27 58C30 68 38 75 47 77",s='stroke="#c8553d" stroke-width="2.6" stroke-linecap="round"'))+e(50,78,3.4,2.6,"#c8553d")
    return back,fr,himo
def tenugui():
    return p("M23 41C22 20 34 13 50 13S78 20 77 41C66 32 34 32 23 41Z","#e9f0f4")+p("M26 32C36 25 64 25 74 32",s='stroke="#7fa3bd" stroke-width="2.4" stroke-linecap="round"')+p("M75 33C82 29 88 31 90 36C85 37 80 38 76 39Z","#e9f0f4")
def hachimaki_kin():    # 卑弥呼の金の髪かざり（ごく簡単な輪）
    return p("M24 37C36 28 64 28 76 37L76 31C64 22 36 22 24 31Z","#eabf4f")+e(50,27,4,4,"#d9604c")+mir(e(35,29.5,2,2,"#6fb08f"))

# ---- 顔 ----
def kao(mayu="futsu",mc=BK,kuchi="niko",toshi=False,mimi=True,beni=False,hoho=True,me="ten"):
    g=(mir(e(25,53,4.5,6,SKIN)) if mimi else "")+p(FACE,SKIN)
    g+=mir({"futsu":p("M36 45Q41 42 45 44.5",s=f'stroke="{mc}" stroke-width="2.4" stroke-linecap="round"'),
        "futo":p("M34.5 44.5Q40 40.5 45.5 45",s=f'stroke="{mc}" stroke-width="3.8" stroke-linecap="round"'),
        "komari":p("M35.5 46Q41 43.5 44.5 41.5",s=f'stroke="{mc}" stroke-width="2.6" stroke-linecap="round"'),
        "hoso":p("M36 44.5Q41 41.5 45 44",s=f'stroke="{mc}" stroke-width="1.7" stroke-linecap="round"')}[mayu])
    g+=mir(e(40.5,52,2.2,2.7,"#3a2c27",'') if me=="ten" else p("M36.5 52Q40.5 55.5 44.5 52",s='stroke="#3a2c27" stroke-width="2.2" stroke-linecap="round"'))
    if beni: g+=mir(p("M37.5 50.5L35.8 49",s='stroke="#3a2c27" stroke-width="1.6" stroke-linecap="round"'))
    if hoho: g+=mir(e(34,59.5,4.4,3,"#f3a08c",'opacity=".6"'))
    g+=p("M49 56.5Q51.5 58 50 59.5",s=f'stroke="#c98f72" stroke-width="1.7" stroke-linecap="round"')
    if toshi: g+=mir(p("M41 62.5Q38 65 38 68",s='stroke="#d9a98a" stroke-width="1.5" stroke-linecap="round"'))
    g+={"niko":p("M45 64.5Q50 68.5 55 64.5"),"hikume":p("M45.5 67.2Q50 70 54.5 67.2"),"he":p("M45.5 67.5Q50 64 54.5 67.5"),"kiri":p("M45.5 66Q50 67.5 54.5 66"),"beni":p("M46.5 64.5Q50 68 53.5 64.5Q50 63 46.5 64.5Z","#d9604c",'stroke="#c4503f" stroke-width="1.2" stroke-linejoin="round"')}[kuchi]
    return g
def kuchihige(c): return mir(p("M49.5 61.5C45 60 41 62.5 38.5 65.5C43 66 47 65 49.5 63.5Z",c,S.replace('"2"','"1.3"')))
def mijika_kuchihige(c): return p("M50 60.8C46.5 60.4 43.5 61.8 42 64.6C45 65.4 48 65 50 64.2C52 65 55 65.4 58 64.6C56.5 61.8 53.5 60.4 50 60.8Z",c,S.replace('"2"','"1.2"'))
def hoso_hige(c): return mir(p("M48 62Q43 62 40.5 65.5",s=f'stroke="{c}" stroke-width="2.2" stroke-linecap="round"'))
def ago(c): return p("M46.5 71C47 77 48.5 81 50 84C51.5 81 53 77 53.5 71Q50 73 46.5 71Z",c,S.replace('"2"','"1.3"'))
def nagahige(c): return p("M35 66C35 78 41 90 50 95C59 90 65 78 65 66C61 70 56 71 50 71S39 70 35 66Z",c)+p("M45 77Q46 84 48.5 88M55 77Q54 84 51.5 88",s='stroke="#b9b1ab" stroke-width="1.4" stroke-linecap="round"')

ab,af=ama()

def chon(c=BK):         # 月代（さかやき）とまげ
    return mir(p("M25 55C18 42 20 24 37 20C33 28 30 34 30 41C28 45 27 50 25 55Z",c))+p("M45 26C42 18 44 9 50 9S58 18 55 26Q50 28 45 26Z",c)+p("M45 20H55",s='stroke="#fffdf8" stroke-width="2.2"')
def mage(c=BK):         # なでつけた髪に、上のまげ（古代・総髪）
    return p("M44 19C40 11 44 5 50 5S60 11 56 19Z",c)+usui(c)+p("M44.5 17H55.5",s='stroke="#fffdf8" stroke-width="2.2"')
KUBI=F(p("M41 68H59V80L50 90L41 80Z",SKIN))
def ushiro(c=BK): return p("M58 20C74 8 88 20 86 40C85 50 80 54 77 58C78 44 76 32 66 26Z",c)
def nuno(c): return p("M24 39C36 31 64 31 76 39L76 32C64 23 36 23 24 32Z",c)
def bosa(c=BK): return p("M23 56C14 34 24 14 36 17C40 10 48 14 51 11C58 10 62 16 67 16C80 20 84 38 77 56C75 48 73 42 69 37L62 40L57 34L50 40L43 34L38 40L31 37C27 42 25 48 23 56Z",c)
def bosa_back(c=BK): return p("M50 12C22 12 15 36 16 56L11 70L20 68L21 80L31 74H69L79 80L80 68L89 70L84 56C85 36 78 12 50 12Z",c)
def mizura(c=BK): return mir(p("M25 45C15 45 14 53 18 57C12 60 12 70 19 72C26 72 29 66 26 59C30 55 30 48 25 45Z",c)+p("M17 57.5H26",s='stroke="#d9604c" stroke-width="2.4" stroke-linecap="round"'))
def tenpyo(hana=False): # 奈良・飛鳥の女性の髪
    g=p("M38 18C32 4 42 -1 50 4C58 -1 68 4 62 18Z",BK)+p("M24 57C13 46 14 18 50 15C86 18 87 46 76 57C75 45 66 36 50 27C34 36 25 45 24 57Z",BK)
    return g+(mir(e(34,18,3.4,3.4,"#f08f8a")+e(34,18,1,1,"#f5d679",""))+e(50,16,4.4,4.4,"#eabf4f")+e(50,16,1.6,1.6,"#d9604c","") if hana else p("M40 17H60",s='stroke="#eabf4f" stroke-width="3" stroke-linecap="round"'))
def sokuhatsu(): return e(50,13,11,8,BK)+p("M24 54C12 40 20 13 50 13S88 40 76 54C75 44 70 36 62 33C54 30 44 30 38 33C30 36 25 44 24 54Z",BK)
def matome(): return p("M25 53C17 27 31 14 50 14S83 27 75 53C73 42 65 34 44 26C38 34 28 40 25 53Z",BK)
def sagegami(): return p("M50 13C24 13 21 36 21 54C21 68 24 74 28 80H72C76 74 79 68 79 54C79 36 76 13 50 13Z",BK)

def tateeboshi(c=BK): return MOMI+p("M29 33C28 14 33 -5 50 -7C64 -7 71 12 71 33C60 27 40 27 29 33Z",c)+p("M50 -7C58 4 60 16 57 28M30 26C40 21 60 21 70 26",s=S.replace('"2"','"1.4"'))
def orieboshi(c=BK): return MOMI+p("M27 33C31 18 40 8 50 4L77 13C72 19 72 27 73 33C61 27 39 27 27 33Z",c)+p("M50 4L57 20L77 13M57 20L55 28",s=S.replace('"2"','"1.4"'))
def koukan(c):          # 飛鳥・奈良の、やわらかい布の冠
    return MOMI+p("M36 23C32 6 42 3 50 6C58 3 68 6 64 23Z",c)+p("M26 35C25 20 38 17 50 17S75 20 74 35C64 28 36 28 26 35Z",c)
def himo_back(c): return mir(p("M27 30C19 36 17 50 19 62L26 60C25 50 27 42 30 38Z",c))
def shabo():            # 明（中国）や琉球の役人・王の帽子「烏紗帽」
    return MOMI+p("M36 24C34 8 42 5 50 5S66 8 64 24Z",BK)+p("M26 35C25 21 38 18 50 18S75 21 74 35C64 28 36 28 26 35Z",BK)
def hane(): return mir(p("M30 24C18 18 6 20 3 25C6 31 18 31 30 29Z",BK))
def oukan():            # 古墳時代の金の冠（帯に立ちかざり）
    t=lambda x,y:p(f"M{x-2.2} 30V{y}H{x+2.2}V30Z","#eabf4f")+p(f"M{x-6} {y+5}H{x+6}",s=f'stroke="{L}" stroke-width="5" stroke-linecap="round"')+p(f"M{x-6} {y+5}H{x+6}",s='stroke="#eabf4f" stroke-width="2.4" stroke-linecap="round"')+e(x,y-1,3,3,"#6fb08f")
    return t(33,14)+t(67,14)+t(50,8)+p("M24 38C36 30 64 30 76 38L76 30C64 22 36 22 24 30Z","#eabf4f")+"".join(e(x,y,1.8,1.8,"#d9604c",S.replace('"2"','"1"')) for x,y in((34,29.5),(50,27.8),(66,29.5)))
def zukin(c): return MOMI+p("M25 34C10 24 24 6 50 6S90 24 75 34C62 27 38 27 25 34Z",c)+p("M25 37C38 29 62 29 75 37L75 31C62 23 38 23 25 31Z",c)
def soto(c):            # 僧がかぶる、首までおおう頭巾
    return f'<path fill-rule="evenodd" d="M50 9C24 9 19 30 19 48C19 64 16 72 13 82C28 92 42 90 50 84C58 90 72 92 87 82C84 72 81 64 81 48C81 30 76 9 50 9ZM50 28C64 28 72 36 72 50C72 65 63 74 50 74S28 65 28 50C28 36 36 28 50 28Z" fill="{c}" {S}/>'
def kasa(): return p("M50 -2C60 6 84 24 98 34C80 43 20 43 2 34C16 24 40 6 50 -2Z","#e8cf93")+p("M50 0L30 38M50 0L70 38M50 0V40",s=S.replace('"2"','"1.2"'))
def jingasa(c="#4c4a52"): return p("M50 7C70 7 88 22 95 33C80 40 20 40 5 33C12 22 30 7 50 7Z",c)+e(50,22,4.6,4.6,"#eabf4f")
def silkhat(): return p("M31 28L29 -4C40 -8 60 -8 71 -4L69 28Z",BK)+p("M31 21H69L69 28H31Z","#8a5a5a")+p("M18 28C30 36 70 36 82 28C78 25 74 26 69 27C58 31 42 31 31 27C26 26 22 25 18 28Z",BK)
def bowler(): return p("M29 30C27 6 38 3 50 3S73 6 71 30Z","#6a5a50")+p("M19 29C32 38 68 38 81 29C76 26 73 27 71 28C58 33 42 33 29 28C27 27 24 26 19 29Z","#6a5a50")
def nakaore(c): return p("M28 30C29 10 34 4 42 6Q50 11 58 6C66 4 71 10 72 30Z",c)+p("M28 24C40 29 60 29 72 24V31H28Z",BK)+p("M12 31C28 40 72 40 88 31C80 26 74 28 72 29C58 34 42 34 28 29C26 28 20 26 12 31Z",c)
def seibou(c,obi="#eabf4f",mon=None): # 制帽
    return MOMI+p("M20 21C24 8 38 6 50 6S76 8 80 21L74 31H26Z",c)+p("M26 25C40 20 60 20 74 25V34C62 29 38 29 26 34Z",obi)+p("M27 33C38 28 62 28 73 33C68 41 32 41 27 33Z","#3f3a3d")+e(50,17,3.6,3.6,mon or "#eabf4f")
def usuge(c):           # 頭の上に数本だけの髪（横の髪はなし。木野さん）
    return p("M37 27Q46 20 62 25M40 30Q50 24 64 29",s=f'stroke="{c}" stroke-width="2" stroke-linecap="round"')
def herumetto(): return MOMI+p("M23 34C21 14 35 7 50 7S79 14 77 34Z","#f2d25c")+p("M18 34C36 28 64 28 82 34C80 39 72 37 50 36S20 39 18 34Z","#f2d25c")+p("M50 7V29",s=S.replace('"2"','"1.4"'))
def megane(): return mir(e(40.5,52,7.2,6.6,"none",'stroke="#5b4035" stroke-width="1.7"')+p("M33.3 51L26 49",s='stroke="#5b4035" stroke-width="1.7"'))+p("M47.7 51Q50 49.5 52.3 51",s='stroke="#5b4035" stroke-width="1.7"')
# 服
@fuku
def kamishimo(c,naka="#e9e4da"): return kimono(naka)+mir(p("M38 79L3 82L14 104H41L47 93Z",c)+p("M34 84L38 104M26 84L28 104",s=S.replace('"2"','"1.1"')))+mir(e(24,95,2.8,2.8,W,S.replace('"2"','"1"')))
@fuku
def haori(c,naka="#cfc7ba",eri=W): return kimono(naka,eri)+mir(p("M36 78C20 81 9 87 8 104H40L35 90Z",c))+p("M37 98Q50 103 63 98",s=f'stroke="{W}" stroke-width="2.2"')
@fuku
def kariginu(c): return maru(c)+mir(p("M30 82L24 104",s=S.replace('"2"','"1.4"')))+e(63,83,2.6,2.6,"#d9604c")
@fuku
def hitatare(c): return kimono(c)+mir(p("M27 84L24 104",s=S.replace('"2"','"1.4"')))+p("M50 93L45 100M50 93L55 100",s=f'stroke="{W}" stroke-width="2.4" stroke-linecap="round"')
@fuku
def gunpuku(c,kata=True,eri=None): return p(BODY,c)+p("M37 74H63L65 84Q50 90 35 84Z",eri or c)+p("M50 87V104")+e(50,92,1.9,1.9,"#eabf4f")+e(50,99,1.9,1.9,"#eabf4f")+(mir(p("M10 88L27 81L30 87L10 95Z","#eabf4f")) if kata else "")
@fuku
def chousan(c): return p(BODY,c)+p("M38 75H62L63 83Q50 88 37 83Z",c)+p("M50 85L66 92L72 104")+e(58,89,1.7,1.7,W)
@fuku
def kegawa(c="#b58a5e"): return p("M7 104L10 93L15 95L18 86L25 88L30 80L37 83L41 78Q50 88 59 78L63 83L70 80L75 88L82 86L85 95L90 93L93 104Z",c)+p("M28 93L31 97M44 94L47 98M62 92L65 96M74 97L77 100",s=S.replace('"2"','"1.4"'))
@fuku
def kantoui(c,mon=None):
    g=p(BODY,c)+p("M37 77L50 91L63 77",SKIN)
    return g+(mir(p("M12 99Q17 92 22 99T32 99T42 99",s=f'stroke="{mon}" stroke-width="2.4" stroke-linecap="round"')) if mon else "")
@fuku
def tama(): return "".join(e(x,y,2.8,2.8,c) for x,y,c in((36,83,"#6fb08f"),(41,89,"#7fa3bd"),(59,89,"#7fa3bd"),(64,83,"#6fb08f")))+p("M47 89C47 85 54 85 54 90C54 95 49 97 46 96C49 94 50 93 49 92C47 92 47 90 47 89Z","#4f9b78")
@fuku
def attus(): return kimono("#d9bd8c","#4f5d78")+mir(p("M14 94C20 86 27 90 24 96C22 100 17 98 19 95",s='stroke="#4f5d78" stroke-width="2.6" stroke-linecap="round"'))
@fuku
def hiza_eri(): return kimono("#7a5a80")+"".join(e(x,y,5,4.4,W) for x,y in((33,78),(41,83),(50,85),(59,83),(67,78)))+p("M50 91V102M46 95H54",s='stroke="#eabf4f" stroke-width="2.6" stroke-linecap="round"')
@fuku
def hakui(): return youfuku(W,"nekutai","#6f8f7d")
@fuku
def blouse(): return p(BODY,"#7f8d74")+mir(p("M37 77L50 88L40 95L30 82Z",W))+e(50,96,1.6,1.6,W)
@fuku
def sagyou(c): return p(BODY,c)+mir(p("M37 77L50 87L41 93L31 82Z",c))+p("M50 87V104")+e(50,97,1.6,1.6,W)
@fuku
def juzu(): return "".join(e(x,y,2.5,2.5,"#a8734a",S.replace('"2"','"1.2"')) for x,y in((34,83),(37,89),(42,94),(48,97),(54,96),(60,92),(64,86)))
def hige_hoho(c):       # もみあげから続くひげ
    return p("M26 50C25 70 34 84 50 85S75 70 74 50C71 58 68 62 61 61C55 60 45 60 39 61C32 62 29 58 26 50Z",c)+p("M45 66.5Q50 71 55 66.5Q50 65 45 66.5Z","#d98876",S.replace('"2"','"1.3"'))
def mijikahige(c): return p("M32 63C34 74 42 80 50 80S66 74 68 63C63 70 58 72 50 72S37 70 32 63Z",c,S.replace('"2"','"1.5"'))

def svg(*g,SC=1.12,sx=1,ago=AGO):
    SC=SC*(1.06 if ago>4 else 1)  # 頭を下げてあいた上のぶん、少し大きく
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g transform="translate({50-50*SC*sx:.3g} {100-100*SC:.4g}) scale({SC*sx:.3g} {SC:.3g})">'+kasane(g,ago)+"</g></svg>"
HAI="#d8d2cc"; SHIRO="#eeeae4"; NEZU="#8d8580"; CHA="#8a6248"
K=kao; P={}; NA={}
def H(key,names,*g,**k):
    assert key not in P,key
    P[key]=svg(*g,**k)
    for n in names.split("|"):
        if n: assert n not in NA,n; NA[n]=key
def kan(key,names,fuku,*g,f=None,**k): H(key,names,ei(),fuku,f or K(),*g,kanmuri(),**{"SC":.93,**k})
def tat(key,names,fuku,*g,f=None,**k): H(key,names,fuku,f or K(),*g,tateeboshi(),**{"SC":.92,**k})
def ori(key,names,fuku,*g,f=None,**k): H(key,names,fuku,f or K(),*g,orieboshi(),**{"SC":.96,**k})
def cho(key,names,fuku,*g,f=None,c=BK,**k): H(key,names,fuku,f or K(),*g,chon(c),**{"SC":1.05,**k})
def kab(key,names,c,ito,*g,f=None):
    b,fr,hi=kabuto(c,ito); H(key,names,b,yoroi(c,"#e0a13c"),f or K("futo",kuchi="kiri",mimi=False),*g,fr,hi,SC=.92)
kh,hh=kuchihige,hoso_hige

# ==== 原始・古墳 ====
H("kyusekki","旧石器時代のむれの長",bosa_back(),kegawa(),K("futo"),hige_hoho(BK),bosa(),SC=1.0)
H("jomon","縄文のむらの長",kantoui("#c99a6b","#8a4f3a"),K("futo"),mijikahige(BK),mage(),nuno("#c8553d"),SC=1.0)
H("yayoi","弥生のむらの長",kantoui("#eee3c8"),K(),hh(BK),mizura(),wake(),nuno(W),SC=1.05)
H("nakoku","奴国の王",kantoui("#7fa3bd"),tama(),K(),hh(BK),ago(BK),mizura(),wake(),nuno("#d9604c"),SC=1.0)
H("himiko","卑弥呼",nagagami(),kodai(),K("hoso",kuchi="beni",mimi=False,beni=True),wake(),hachimaki_kin(),SC=1.02)
H("ookimi","ヤマト政権の大王",kantoui(W),tama(),K("futo"),kh(BK),ago(BK),mizura(),wake(),oukan(),SC=.98)
# ==== 飛鳥 ====
H("shotoku","聖徳太子",himo_back("#5c5150"),maru("#c8644a"),K("hoso"),hh(BK),koukan(BK),SC=.96)
H("imoko","小野妹子",himo_back("#8aa9c4"),maru("#6c93b5"),K(),koukan("#8aa9c4"),SC=.96)
H("nakanooe","中大兄皇子",maru("#5d8f7b"),K("futo",kuchi="kiri"),mage(),SC=1.02)
H("tenji","天智天皇",himo_back("#5c5150"),maru("#d9a441"),K("futo"),kh(BK),ago(BK),koukan(BK),SC=.96)
H("oama","大海人皇子",maru("#a8563f"),K("futo",kuchi="kiri"),hh(BK),mage(),nuno("#c8553d"),SC=1.02)
H("jito","持統天皇",kimono("#8d6aa0","#f0d9a0"),K("hoso",kuchi="beni",beni=True,mimi=False),tenpyo(),SC=.96)
# ==== 奈良 ====
H("nara_daijin","朝廷の大臣",himo_back("#5c5150"),maru("#7a5a8c"),K(mc=NEZU,toshi=True),kh(HAI),ago(HAI),koukan(BK),SC=.96)
H("nara_nomin","村の農民",kimono("#d8c7a2","#efe6cf"),K("komari"),mage(),SC=1.02)
H("shomu","聖武天皇",ei(),maru("#c8553d"),K(),kh(BK),ago(BK),kanmuri(),SC=.93)
H("gyoki","行基",kimono("#a8815a",W,"#c9a06a"),K(mc=HAI,toshi=True),juzu())
H("ganjin","鑑真",kimono("#a5503c",W,"#d08a4e"),K(toshi=True,me="toji"))
H("komyo","光明皇后",kimono("#e08f86","#f7e3b0"),K("hoso",kuchi="beni",beni=True,mimi=False),tenpyo(True),SC=.96)
# ==== 平安 ====
kan("kanmu","桓武天皇",maru("#d9a441"),kh(BK),ago(BK),f=K("futo"))
H("saicho","最澄",kimono("#8a6a4a",W,"#c9a06a"),K(mimi=False),soto("#efe3c8"),SC=1.05,ago=2)
kan("michinaga","藤原道長",maru("#4f4a55"),kh(BK),ago(BK),sx=1.07)
kan("michizane","菅原道真",maru("#5a6c9c"),hh(NEZU),mijikahige(HAI),f=K(mc=NEZU))
kan("yorimichi","藤原頼通",maru("#b5483a"),hh(BK),f=K("hoso"))
ori("chiho_bushi","地方の武士",yoroi("#8a5a3c","#e0a13c"),mijikahige(BK),f=K("futo",kuchi="kiri"))
tat("kizoku","朝廷の貴族",kariginu("#7fae8a"),hh(BK),f=K("hoso"))
tat("kiyohira","藤原清衡",kariginu("#e0b04a"),kh(HAI),ago(HAI),f=K(mc=NEZU))
tat("kiyomori","平清盛",kariginu("#b5483a"),kh(BK),ago(BK),f=K("futo",kuchi="kiri"))
# ==== 鎌倉 ====
tat("yoritomo","源頼朝",maru("#4f4a55"),hh(BK),ago(BK),f=K(kuchi="kiri"))
kab("yoshitsune","源義経","#b5483a","#f2e3b0",f=K(mimi=False))
ori("gokenin","御家人",yoroi("#5f7a5a","#e0a13c"),kh(BK),f=K("futo",kuchi="kiri"))
ori("yasutoki","北条泰時",hitatare("#6d9a86"),hh(BK),ago(BK))
H("masako","北条政子",kimono("#8a7a9c"),ab,K("hoso",kuchi="beni",mimi=False,beni=True),af,SC=1.03,ago=2)
ori("tokimune","北条時宗|8代執権",hitatare("#4f6a9c"),hh(BK),f=K("futo",kuchi="kiri"))
kab("kyushu","九州の御家人","#5f7a5a","#e0a13c",mijikahige(BK))
ori("komatta","困った御家人",hitatare("#b59a78"),mijikahige(BK),f=K("komari",kuchi="he"))
kab("nitta","新田義貞","#7a4a6a","#e0a13c",kh(BK))
# ==== 室町・戦国 ====
kan("godaigo","後醍醐天皇",maru("#c98a3c"),hh(BK),ago(BK),f=K("futo"))
kab("takauji","足利尊氏","#55627a","#c8553d",kh(BK))
H("yoshimitsu","足利義満|3代将軍・足利義満",kimono("#6f6a86",W,"#e5b94e"),K(),hh(BK),ago(BK))
ori("kyo_machi","京都の町の人",kimono("#a3b18a"))
ori("shugo","ある国の守護",hitatare("#8f6a4a"),kh(BK),f=K("futo"))
H("min","明の使者|明の使い",hane(),maru("#c8553d","#c8553d"),K(),hh(BK),ago(BK),shabo(),SC=.95)
H("hakata","博多の商人",kimono("#8a7a4f"),K(),hh(BK),zukin("#7a5a80"),SC=1.0)
H("shohashi","尚巴志",hane(),maru("#4f8f96","#f0c95e"),K("futo"),kh(BK),ago(BK),shabo(),SC=.95)
H("ainu","蝦夷地のアイヌの人",sagegami(),attus(),K("futo"),mijikahige(BK),wake(),nuno("#4f5d78"),SC=1.03)
H("choro","村の長老",kimono("#9a8a78"),K("futo",mc=HAI,toshi=True),nagahige(SHIRO),p("M45 67.5Q50 71 55 67.5"),kh(SHIRO),mage(HAI),SC=1.0)
H("bashaku","近江の馬借",kimono("#6f7f5a","#e9e0c8"),K("futo",kuchi="kiri"),mijikahige(BK),MOMI,tenugui())
ori("kokujin","山城の国人",hitatare("#6a7f4f"),mijikahige(BK),f=K("futo",kuchi="kiri"))
H("monto","加賀の門徒",kimono("#8f8272"),K("futo"),juzu(),MOMI,tate(BK))
H("abura","京都の油売り",kimono("#d9a45a"),K(),hh(BK),MOMI,tenugui())
H("minato","港町の大商人",haori("#4f7a8c"),K(mc=NEZU,toshi=True),kh(HAI),zukin("#b5653f"),SC=1.0)
tat("yoshimasa","8代将軍・足利義政",kariginu("#8fa3b8"),hh(BK),f=K("hoso"))
tat("kuge","都をはなれる公家",kariginu("#9a8fb0"),f=K("komari",kuchi="he"))
cho("kerai","守護大名の家来",kamishimo("#6b7a5a"),f=K("futo",kuchi="kiri"))
ori("imagawa","戦国大名",hitatare("#9a5a7a"),kh(BK),ago(BK))
cho("sengoku","ある戦国大名",kamishimo("#7a4a3a"),kh(BK),mijikahige(BK),f=K("futo",kuchi="kiri"))
H("chizu","戦国の地図係",kimono("#6f9a94"),K(),mage(),SC=1.0)
H("sesshu","画僧・雪舟",kimono("#6a6460",W,"#a8815a"),K(mc=NEZU,toshi=True),zukin("#4f4a55"),SC=1.03)
H("monogatari","町の物語好き",sagegami(),kimono("#e0a08a","#f7e3b0"),KUBI,K("hoso",kuchi="niko",beni=True,mimi=False),wake(),SC=1.08)
# ==== 安土桃山・江戸のはじめ ====
cho("nobunaga","織田信長",kamishimo("#5f8a5a","#f0dfb0"),hh(BK),ago(BK),f=K("futo",kuchi="kiri"))
cho("hideyoshi","豊臣秀吉",haori("#e5b94e","#c8553d"),hh(NEZU),ago(NEZU),f=K(mc=NEZU,toshi=True),c=NEZU)
kab("chosen_daimyo","朝鮮にわたった大名","#4f4a55","#e0a13c",mijikahige(BK),f=K("komari",kuchi="kiri",mimi=False))
H("kiroku","sim-tenka:記録係",kimono("#8a9ab0"),K(),mage(),SC=1.0)
kan("ieyasu","徳川家康",maru("#4f4a55"),kh(HAI),ago(HAI),f=K(mc=NEZU,toshi=True),sx=1.1)
cho("iemitsu","徳川家光",kamishimo("#5a5a8c"),hh(BK),f=K("futo",kuchi="kiri"))
H("amakusa","天草四郎",ushiro(),hiza_eri(),K("hoso"),yokowake(BK),SC=1.05)
# ==== 江戸 ====
cho("yoshimune","徳川吉宗",kamishimo("#6a8a5a"),f=K("futo"),sx=1.04)
cho("tanuma","田沼意次",kamishimo("#c08a3c"),f=K(toshi=True))
cho("sadanobu","松平定信|老中・松平定信",kamishimo("#4f6a8c"),f=K("hoso",kuchi="kiri"))
cho("tadakuni","水野忠邦|老中・水野忠邦",kamishimo("#7a5a7a"),f=K("futo",kuchi="kiri",mc=NEZU,toshi=True),c=NEZU)
cho("roju","幕府の老中",kamishimo("#7a7468"),f=K("komari",mc=NEZU,toshi=True),c=HAI)
cho("bakufu","bakumatsu-soudan:幕府の役人",kamishimo("#5f7f96"))
cho("bakufu2","sim-tenpo:幕府の役人",kamishimo("#5f7f96"))
ori("muro_yakunin","muromachi-soudan:幕府の役人",hitatare("#b0814a"),hh(BK))
cho("nagasaki","長崎の役人",kamishimo("#8c5a4a"),f=K("futo"))
H("rinzo","探検家・間宮林蔵",kimono("#5a7a6a"),K("futo"),MOMI,kasa(),SC=.92)
H("uraga","浦賀奉行所の役人",haori("#4f5d78"),K("komari"),MOMI,jingasa(),SC=.95)
H("hakone","箱根の関所の役人",haori("#7a5a3c"),K("futo",kuchi="kiri"),MOMI,jingasa("#7a4038"),SC=.95)
cho("harimaya","大阪の商人・播磨屋",haori("#3f6a7a","#d9c08a"))
cho("tenmaya","大商人・天満屋",haori("#8a4f6a","#e8d5a0"),f=K(toshi=True),sx=1.07)
cho("ihei","村の名主・伊兵衛",haori("#6a6a4a","#b8a880"),f=K("futo",toshi=True))
H("wakai_isha","江戸の若い医者",haori("#5a7f73"),K(),mage(),SC=1.0)
cho("machibugyo","江戸の町奉行",kamishimo("#3f4a5e"),f=K("futo",kuchi="kiri"))
cho("daikan","村をあずかる代官",haori("#8a7a5a"),f=K())
cho("honya","本屋の主人",kimono("#4f6a8c","#d9c08a"),f=K(toshi=True))
cho("shinnosuke","学問好きの若者・新之助",kimono("#7fb0c4"),f=K("hoso"))
cho("chonin","江戸の町人",kimono("#5a6f9c","#4f4a55"))
cho("osaka_chonin","大阪の町人",kimono("#8a6a4a","#e8dcc0"),f=K("komari"))
cho("terakoya","寺子屋の先生",haori("#5a7a68","#e8dcc0"),f=K("hoso",kuchi="niko"))
cho("matsumae","松前藩の役人",haori("#5a6a7a","#a8815a"),f=K("futo"))
@fuku
def G(x,y,k,*g): return f'<g transform="translate({x} {y}) scale({k})">'+kasane(g,AGO)+"</g>"
H("kazan_choei","渡辺崋山と高野長英",G(27,13,.82,haori("#5a7f73"),K("futo"),mijikahige(BK),mage()),G(-9,24,.82,haori("#6a5a7a"),K("hoso",mc=BK),chon()),SC=1.0)
# ==== 幕末 ====
H("perry","アメリカの提督・ペリー",gunpuku("#3f4f78",eri="#eabf4f"),K("futo",mc=CHA),yokowake(CHA),MOMI.replace(BK,CHA))
cho("ii","大老・井伊直弼",kamishimo("#a5483a"),f=K("futo",kuchi="kiri"),sx=1.06)
cho("yokohama","横浜の商人",haori("#b07a3c","#8aa9b8"))
cho("satsuma","薩摩藩の家老",haori("#4a4a55"),mijikahige(BK),f=K("futo",kuchi="kiri"))
cho("choshu","長州藩の家老",haori("#4f6a5a"),f=K(kuchi="kiri"))
H("ryoma","土佐藩出身・坂本龍馬",ushiro(),haori("#4a4a55","#9a8a78"),K("futo"),bosa(),SC=1.03)
cho("yoshinobu","15代将軍・徳川慶喜",haori("#4f4a55","#8a7a9c"),f=K(kuchi="kiri"))
H("saigo","薩摩藩士・西郷隆盛",haori("#5a5f6a","#b8a880"),K("futo"),tate(BK),sx=1.1,SC=1.08)
cho("katsu","幕臣・勝海舟",haori("#3f5a7a","#c9b48a"),f=K("hoso"))
H("okubo","新政府の大久保利通|大久保利通",youfuku("#3f4350"),K("futo"),hige_hoho(BK),kh(BK),yokowake(BK))
H("kyubakufu","旧幕府軍の隊長",gunpuku("#3f4a5e"),K("futo",kuchi="kiri"),kh(BK),usui(BK))
# ==== 明治 ====
H("kaitakushi","開拓使の役人",youfuku("#5a4a40"),K(),kh(BK),MOMI,bowler(),SC=1.0)
H("meiji_yakunin","明治政府の役人",youfuku("#3f4350"),K(),hh(BK),MOMI,silkhat(),SC=.9)
H("iwakura","岩倉具視",haori("#4f4a55","#8a8a96"),K("hoso",mc=NEZU,toshi=True,kuchi="kiri"),mage(NEZU),SC=1.0)
H("ito","伊藤博文",youfuku("#4d5468"),K("futo",mc="#8f8782",toshi=True),nagahige(SHIRO),p("M45 67.5Q50 71 55 67.5"),kh(SHIRO),usui(HAI))
H("itagaki","板垣退助",haori("#6a5a4a","#a8a090"),K("futo",mc=NEZU),nagahige("#a39b95"),p("M45 67.5Q50 71 55 67.5"),kh("#a39b95"),tate(NEZU))
H("mutsu","陸奥宗光",youfuku("#4a4f5c","nekutai","#7a5a80"),K(),mijikahige(BK),kh(BK),usui(BK))
H("gaimu_meiji","sim-nisshin:外務省の役人",youfuku("#5a6478","nekutai","#4f7a8c"),K(),hh(BK),yokowake(BK))
H("seifu","政府の役人",youfuku("#6a5f58","nekutai","#8a4f3a"),K(),kh(BK),tate(BK))
H("komura","小村寿太郎",youfuku("#3f4350","cho"),K(kuchi="kiri"),kh(BK),yokowake(BK))
H("togo","東郷平八郎",gunpuku("#3f4a6a"),K("futo",mc=NEZU,kuchi="kiri"),mijikahige(HAI),kh(HAI),seibou("#3f4a6a"),SC=1.0)
H("kisha_meiji","sim-nisshin:東京の新聞記者",kimono("#7a8a9c"),K(),MOMI,nakaore("#a8937a"),SC=.98)
H("shozo","田中正造",haori("#4f4a55","#9a948a"),K("futo",mc=HAI,toshi=True),nagahige(SHIRO),p("M45 67.5Q50 71 55 67.5"),kh(SHIRO),bosa(HAI))
# ==== 大正 ====
H("okuma","大隈重信",youfuku("#3f4350","nekutai","#6a7a8c"),K(mc=HAI,toshi=True,kuchi="kiri"),tate(SHIRO))
H("pekin","北京の新聞記者",chousan("#6d8fae"),K(),tate(BK))
H("funagaisha","神戸の船会社の社長",youfuku("#5a4a6a","cho","#c8553d"),K(toshi=True),kh(BK),MOMI,silkhat(),SC=.9,sx=1.06)
H("nitobe","新渡戸稲造",youfuku("#5a5f55","nekutai","#5f7a5a"),K(),kh(NEZU),usui(NEZU),megane())
H("hara","原敬",youfuku("#4a4a50","nekutai","#4f4a55"),K(mc=NEZU),kh(HAI),usui(SHIRO))
H("yoshino","吉野作造",youfuku("#6a5a4a","nekutai","#4f6a8c"),K(),yokowake(BK),megane())
H("terauchi","首相・寺内正毅",gunpuku("#8a7f5a"),K("futo",kuchi="kiri",mc=NEZU),kh(NEZU),seibou("#8a7f5a","#b5483a"),SC=1.0)
H("raicho","平塚らいてう",kimono("#8a6aa0","#f0dfe8"),K("hoso",kuchi="beni",beni=True,mimi=False),sokuhatsu(),SC=1.03)
H("kato","加藤高明",youfuku("#3f4350","nekutai","#a5483a"),K(mc=NEZU,toshi=True),kh(NEZU),yokowake(NEZU))
H("tokyo_yakunin","東京の役人",gunpuku("#3f4350",False),K(),kh(BK),seibou("#3f4350","#6a6f7c"),SC=1.0)
# ==== 昭和 ====
H("shusho","吉田茂",youfuku("#6b7280","nekutai","#b5483a"),K(mc="#6f6763",toshi=True),usuge(NEZU),megane(),sx=1.04)
H("shusho2","首相・鳩山一郎",youfuku("#5a4f48","nekutai","#4f6a8c"),K(kuchi="hikume",mc=HAI,toshi=True),mijika_kuchihige("#bdb5ae"),tate(SHIRO),megane())
H("shusho3","佐藤栄作",youfuku("#4a5468","nekutai","#5f7a5a"),K(),usui(BK))
H("norin","農林省の役人",youfuku("#8a7f6a","nekutai","#5a6a4a"),K(),tate(BK),megane())
H("kojo","大阪の工場の社長",sagyou("#8fa3a8"),K("futo",toshi=True),tate(NEZU),sx=1.05)
H("kokutetsu","国鉄の技師",sagyou("#5f7f96"),K(),herumetto(),SC=1.03)
H("ishi","海ぞいの町の医師",hakui(),K(),yokowake(BK),megane())
H("kisha","sim-war2:東京の新聞記者",youfuku("#8a7a68","nekutai","#5a4a40"),K(),MOMI,nakaore("#8a7a68"),SC=.98)
H("soncho","長野の村の村長",haori("#5f6a55","#b0a890"),K("futo",mc=NEZU,toshi=True),kh(NEZU),tate(NEZU))
H("chonaikai","町内会長",sagyou("#8a8a68"),K(mc=HAI,toshi=True),usui(SHIRO))
H("kiroku_showa","sim-war2:記録係",youfuku("#6d7f8c","nekutai","#4f4a55"),K(),yokowake(BK))
H("gaimu_showa","sim-war2:外務省の役人",youfuku("#4a4f5c","nekutai","#8a4f5a"),K(),usui(BK),megane())
H("sensei","東京の国民学校の先生",mir(e(27,63,7,9,BK)),blouse(),KUBI,K("hoso",kuchi="beni",mimi=True),matome())

def names_in(d):
    import re,glob
    r=[]
    for f in sorted(glob.glob(d+"/*.js")):
        t=open(f,encoding="utf-8").read(); i=os.path.basename(f)[:-3]
        for m in re.finditer(r'face:"[^"]+",\s*name:"([^"]+)"|who2?:\["[^"]+",\s*"([^"]+)"',t):
            x=(i,m.group(1) or m.group(2))
            if x not in r: r.append(x)
    return r
def key_of(i,n): return NA.get(i+":"+n) or NA.get(n)

if __name__=="__main__":
    import json,hashlib
    root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    out=os.path.join(root,"img","kao"); os.makedirs(out,exist_ok=True)
    for f in os.listdir(out):
        if f[:-4] not in P: os.remove(os.path.join(out,f))
    for k,v in P.items(): open(os.path.join(out,k+".svg"),"w",encoding="utf-8").write(v)
    ver=hashlib.md5("".join(P.values()).encode()).hexdigest()[:8]
    js="""/* 相談役の人物の顔の絵（tools/kao/kao.py が作る。直すのはそちら） */
(function(){
const V="%s", K=%s;
/* w={face:絵文字,name:名前} → 顔の絵。絵がない人・読みこめないときは絵文字のまま */
window.KAO=function(id,w){
  const k=K[id+":"+w.name]||K[w.name]; if(!k) return w.face;
  return `<img src="img/kao/${k}.svg?v=${V}" alt="" data-e="${w.face}" onerror="this.replaceWith(this.dataset.e)" style="width:100%%;height:100%%;border-radius:50%%;display:block">`;
};
})();
"""%(ver,json.dumps(NA,ensure_ascii=False,separators=(",",":")))
    open(os.path.join(root,"kao.js"),"w",encoding="utf-8").write(js)
    print(len(P),"枚。顔のない人物:",[x for x in names_in(os.path.join(root,"sims")) if not key_of(*x)] or "なし")
