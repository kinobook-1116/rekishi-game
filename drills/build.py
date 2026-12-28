"""glossary.js から時代ごとの分野別ドリル drill-<era>.html を作る。python3 drills/build.py"""
import json,os,random,re,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kind import kind,parent
sys.path.insert(0,os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'tools')); from hyo import nw
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G=json.loads(open(os.path.join(root,'glossary.js'),encoding='utf-8').read().split('=',1)[1].rsplit(';',1)[0])
GALL=G
ERA_OF={}
for _g in GALL: ERA_OF.setdefault(re.sub(r'（[^）]*）$','',_g['w']),_g['e'])
GALL=G
G=[g for g in G if not g.get('o')]   # 辞書だけの言葉（glossary/90_jisho-dake.txt）は問題にしない
# 正式な歴史用語でない言葉（説明の言い回し）は、言葉をえらぶ・書く問題の答えにも語句の選択肢にもしない。
# 出来事の理解は必要なので、正誤問題（文の形）には使う。辞書にものこす
NOTERM=set("""室町幕府の滅亡 キリスト教の禁止 四国艦隊下関砲撃事件 鉄道の開通 国会開設の約束 日本の参戦 市民生活の変化 国際連盟からの脱退 ソ連の参戦 連合国軍の占領 男女平等の普通選挙 ソ連の解体 士族の反乱 副葬品""".split())
# 解説：問題文が辞書の説明そのままのときは、くり返さずに「くわしい解説」だけ出す（2026-12-20 木野さん採用：Museの指摘「解説が問題文と同じ」）
# 説明を読めば答えがわかってしまうので、選択肢の問題にはしない（「書いてみよう」にだけ出す。2026-12-20 木野さん「もはや選択肢なくていい」）
NOPICK={"目安箱","松下村塾"}
NANMONW={"杉原千畝"}   # 🔥難問ステージにだけ出す（ふつうの問題の答えにしない。選択肢・正誤の文・単語帳には残す）。2026-12-26 木野さん「杉原千畝の問題は難問へ」   # 松下村塾は記述（わからないなら4択）だけ。2026-12-21 木野さん
# 意味が広く、説明から1つに決まらない（ゆらぐ）言葉は、4択・記述の答えにしない（2026-12-20 木野さん「条約改正って言葉はゆらぐ」）。辞書と正誤問題には残す
NOANS={"条約改正","定住","交易","金属器","くに（国）","中央集権国家","士族の反乱","植民地","社会運動","労働運動","市民生活の変化","軍国主義","全国統一","キリスト教の禁止","キリスト教の禁止（江戸）","朝鮮侵略","日本の参戦","国際連盟からの脱退","ソ連の参戦","鎌倉文化","武家と公家","特産物","国会開設の約束","鉄道の開通","室町幕府の滅亡","終戦","連合国軍の占領","資本主義"}
NOTERM|=NOANS
# 名前を書かせるのはむずかしい言葉（4択の答えにはする。2026-12-21 木野さん「大仙陵古墳の記述は難しい。堺市にある、前方後円墳だ、を問うならわかる」）
NOTYPE={"大仙古墳","隋","新羅","国書","シルクロード","国民学校","大衆文化","赤い鳥","円本","三種の神器","東京オリンピック","東海道新幹線"}   # 選択肢（まちがいの方）にも使わない
# 問題用の説明（drills/qtext.txt）：辞書の説明に答えの一部・略称が入っているものを書きかえる
QTEXT={}
for _l in open(os.path.join(root,'drills','qtext.txt'),encoding='utf-8'):
    _l=_l.strip()
    if _l and not _l.startswith('#'): _a,_b=_l.split('|',1); QTEXT[_a]=_b
# 答えの略称・別名（説明に入っていたら答えがばれる）
ABBR={"大韓民国":"韓国 日韓","朝鮮民主主義人民共和国":"北朝鮮","冷たい戦争":"冷戦","ヤマト政権":"大和政権","大仙古墳":"大山古墳","薩長同盟":"薩摩 長州","薩英戦争":"薩摩","魏志倭人伝":"魏志","極東国際軍事裁判":"東京裁判","御成敗式目":"貞永式目","日米和親条約":"神奈川条約","日中平和友好条約":"中国 友好","日中共同声明":"中華人民共和国","日ソ共同宣言":"ソ連","日韓基本条約":"韓国","中華民国":"中華","中華人民共和国":"中華"}
tpl=open(os.path.join(root,'drills','template.html'),encoding='utf-8').read()
ERAS=[("genshi","原始・古墳","旧石器・縄文・弥生・古墳"),("asuka","飛鳥",""),("nara","奈良",""),("heian","平安",""),("kamakura","鎌倉",""),("muromachi","室町",""),("azuchi","安土・桃山","戦国〜安土・桃山"),("edo1","江戸前期","家康〜7代家継"),("edo2","江戸中期","8代吉宗〜水野忠邦"),("bakumatsu","江戸後期（幕末）","ペリー来航〜江戸幕府の滅亡"),("meiji","明治",""),("taisho","大正",""),("showa1","昭和（戦前・戦中）",""),("showa2","昭和（戦後）","")]
CAT=[("seiji","政治","🏯"),("keizai","社会・経済","🌾"),("bunka","文化","🎨"),("gaikou","外交","⛵")]
def base(w): return re.sub(r'（[^）]*）$','',w)
def parts(w): return [p for p in re.split(r'[・／]|と(?=..)',base(w)) if len(p)>=2]+[base(w)]
# 「物語」「の乱」のような、どの言葉にもつく部分はかくさない（ほかの選択肢も同じ種類なので答えのヒントにならない）
SUFFIX=sorted("""物語 和歌集 歌集 日記 草子 絵巻 絵 図 の乱 の変 の役 の戦い 戦い 戦争 大戦 事件 事変 一揆 条約 条規 同盟 宣言 声明 運動 改革 改新 遺跡 古墳 貝塚 寺 神社 城 堂 京 宮 町 港 藩 法 令 律令 式目 法度 制度 制 政治 貿易 時代 文化 天皇 上皇 将軍 大名 幕府 政権 王国 国 党 会 院 所 府 宗 教 学 銭 器 土器 石器 像 書 記 紀 集 伝 論""".split(),key=len,reverse=True)
GENERIC=set("""時代 天皇 文化 政治 改革 戦争 条約 事件 運動 幕府 制度 遺跡 古墳 貿易 大名 将軍 世界 日本 大戦 社会 中国 上皇 物語 和歌 歌集 日記 労働 労働者 選挙 国民 政府 経済 国際 平和 世界 民主 自由 権利 地方 中央 法律 憲法 農民 商人 武士 貴族 仏教 寺院 朝鮮 朝廷 天下 全国 国家 戦い 反乱 一揆 外国 鎖国 開国 江戸 京都 大阪 奈良 鎌倉 東京 長崎 中国 アメリカ イギリス ロシア ドイツ フランス 主義 文学 産業 工業 農業 生活 平等 組合 内閣 議会 議員 総理 大臣 皇帝 王朝 宣言 共和国 民国 連合 連盟 国連 条例 協定 同盟 時代の 大日本 帝国 日米 日本国 第一 第二 第一次 第二次 普通 基本 教育 家内 工場 手工業 女子 男女 少年 使節 使節団 調査 総司令部 連合国""".split())
def core(w):
    w=base(w)
    for x in SUFFIX:
        if w.endswith(x) and len(w)-len(x)>=2: return w[:-len(x)]
    return w
def subs(w):
    out=set(); w0=base(w); c=core(w)
    for i in range(len(c)):
        for j in range(i+2,len(c)+1):
            t=c[i:j]
            if re.match(r'[ぁ-ん・ー]',t) or re.search(r'[ぁ-ん・ー]$',t) or t in GENERIC: continue
            out.add(t)
    out.add(w0)
    return out
KATA=r'[ァ-ヴー=＝・]'
def mask(g):
    d=g['d']
    for p in sorted(subs(g['w'])|set(parts(g['w'])),key=len,reverse=True):
        if p not in d: continue
        if re.match(KATA,p) or re.search(KATA+'$',p):
            d=re.sub(('(?<!'+KATA+')' if re.match(KATA,p) else '')+re.escape(p)+('(?!'+KATA+')' if re.search(KATA+'$',p) else ''),'〇〇',d)
        else: d=d.replace(p,'〇〇')
    d=re.sub(r'(〇〇)+','〇〇',d)
    return d
GEN2=set(SUFFIX)|set("文化 政治 天皇 上皇 時代 運動 戦争 条約 貿易 遺跡 土器 石器 大名 制度 工業 工場 憲法 一揆 武士 労働 国際 平和 使節団 製鉄所 教育 仏教 和歌集 物語 律令 幕府 同盟 改革 事件 宣言".split())
def bigparts(g):
    """答えの半分以上の長さの固有の部分（「遣唐使の停止」の「遣唐使」、「鎌倉府」の「鎌倉」など）"""
    w=base(g['w']); out=set()
    for i in range(len(w)):
        for j in range(i+2,len(w)+1):
            t=w[i:j]
            if (j-i)*2<len(w) or re.match(r'[ぁ-ん・ー]',t) or re.search(r'[ぁ-ん・ー]$',t) or t in GEN2: continue
            out.add(t)
    return out
def hits(g,t):
    if any(p in t for p in bigparts(g)): return True
    """t の中に答え（またはその固有の部分）が出てくるか"""
    for p in subs(g['w'])|set(parts(g['w'])):
        if p not in t: continue
        if re.match(KATA,p) or re.search(KATA+'$',p):
            if re.search(('(?<!'+KATA+')' if re.match(KATA,p) else '')+re.escape(p)+('(?!'+KATA+')' if re.search(KATA+'$',p) else ''),t): return True
        else: return True
    return False
YEAR=re.compile(r'（\d{3,4}(〜\d{3,4})?年[^）]*）|(?<![約万\d〜])(\d{3,4}(〜\d{3,4})?年)(と\d{3,4}年)?(?![間前代あ以])(\d{1,2}月)?(\d{1,2}日)?(ごろ|ころ)?(の(終わり|はじめ|初め|半ば|末)(ごろ)?)?(からは|には|にも|は|に|、|の|から|まで)?')
def noyear(t):
    """西暦年を消す（年代で答えが決まる問題にしない）"""
    t=YEAR.sub('§',t)
    # 「723年に出された、…」の年を消したときの切れはし（「出された、」）も消す
    t=re.sub(r'(^|。)§[^、。§が]{1,7}?(た|れた)、',r'\1',t)
    t=t.replace('§','')
    t=re.sub(r'^(定めた|結んだ|出した|始まった|起きた)、','',t)   # 「1947年に定めた、…」の年を消したときの切れはし
    t=re.sub(r'^[、・ ]+','',t); t=re.sub(r'（ *）','',t); t=re.sub(r'、、','、',t); t=re.sub(r'(^|。)、',r'\1',t)
    return t
def clue(g):
    if base(g['w']) in QTEXT: return ('desc',QTEXT[base(g['w'])])
    c=clue0(g)
    if not c: return None
    t=noyear(c[1])
    if len(t.replace('（　　　）',''))<12: return None
    return (c[0],t)
def clue0(g):
    """伏せ字を使わずに問題文をつくる。
       答えが出てこない文だけで説明 → ('desc',文)
       できなければ、答えそのものが出てくる文を空欄に → ('blank',文)
       それもなければ None（この言葉は出題しない）"""
    ss=[x for x in re.findall(r'[^。]+。?',g['d']) if x.strip()]
    clean=[x for x in ss if not hits(g,x)]
    w=base(g['w'])
    if clean and clean[0]==ss[0] and len("".join(clean))>=14: return ('desc',"".join(clean))
    # 定義の文（1文目）に答えの一部が入っているとき：答えそのもの・その「・」区切りの部分がなければ、その文は残す
    whole=[p for p in parts(g['w'])]+([core(g['w'])] if len(core(g['w']))>=2 else [])
    # 答えの半分以上の長さの部分（「遣唐使の停止」に対する「遣唐使」など）が入っていたら、その文は使わない
    big=list(bigparts(g))
    if ss and not any(p in ss[0] for p in whole) and not any(t in ss[0] for t in big):
        keep=[ss[0]]+[x for x in ss[1:] if not hits(g,x)]
        return ('desc',"".join(keep))
    if clean and len("".join(clean))>=40: return ('desc',"".join(clean))
    K=r'[一-龥々ァ-ヴー]'
    for x in ss:
        m=re.search(('(?<!'+K+')')+re.escape(w)+('(?!'+K+')' if len(w)==1 else ''),x)
        if m:
            t=x[:m.start()]+'（　　　）'+x[m.end():]
            if not hits(g,t.replace('（　　　）','')): return ('blank',t)
    return None
KTOK=r'[一-龥々ヶァ-ヴーA-ZＡ-Ｚ]'
def leaks(text,ans,others):
    """説明 text に、正解 ans にしかない言葉（ほかの選択肢にはない2字以上の部分）や略称が入っていないか"""
    res=[]
    toks=set(ans[i:j] for i in range(len(ans)) for j in range(i+2,len(ans)+1) if re.fullmatch(KTOK+'+',ans[i:j]))
    for t in sorted(toks,key=len,reverse=True):
        if t in text and not any(t in o for o in others) and not any(t in r for r in res): res.append(t)
    for t in ABBR.get(ans,"").split():
        if t in text and not any(t in o for o in others): res.append(t)
    # 国の略字（日米・日ソ・日中・薩英・遣隋使など）：説明にその国の名があり、略字が正解にしかないとき
    m=re.match(r'日([米ソ中韓朝清英露独伊宋明]+)|薩(英)|遣([隋唐])使',ans)
    if m:
        for c in "".join(x for x in m.groups() if x):
            if any(c in o for o in others): continue
            for nm in COUNTRY[c]:
                if (len(nm)>1 and nm in text) or (len(nm)==1 and re.search(r'(?<![一-龥])'+nm+r'(?![一-龥])',text)): res.append(nm); break
    return res
COUNTRY={'米':['アメリカ','米'],'ソ':['ソ連','ソビエト'],'中':['中国','中華','北京'],'韓':['韓国','韓'],'朝':['朝鮮'],'清':['清'],'英':['イギリス','英'],'露':['ロシア','露'],'独':['ドイツ'],'伊':['イタリア'],'宋':['宋'],'明':['明'],'隋':['隋'],'唐':['唐']}
LEAKS=[]
# まちがえやすい言葉の比較表（drills/hikaku.txt）。答えの言葉が「語」に入っている問題の解説の下に出す
HK=[]
def _hkload():
    cur=None
    for l in open(os.path.join(root,'drills','hikaku.txt'),encoding='utf-8'):
        l=l.rstrip('\n')
        if l.startswith('## '): cur={'t':l[3:].strip(),'w':set(),'rows':[]}; HK.append(cur)
        elif cur and l.startswith('語:'): cur['w']=set(l[2:].split())
        elif cur and l.startswith('|'): cur['rows'].append([c.strip() for c in l.strip('|').split('|')])
_hkload()
def hktable(h):
    td='border:1px solid #d9cbb0;padding:3px 6px;vertical-align:top;text-align:left'
    rs=[]
    for i,r in enumerate(h['rows']):
        cells=''.join((f'<th style="{td};background:#f3ead8">{c}</th>' if (i==0 or j==0) else f'<td style="{td}">{c}</td>') for j,c in enumerate(r))
        rs.append('<tr>'+cells+'</tr>')
    return ('<div style="margin-top:8px"><b>📋 くらべてみよう：'+h['t']+'</b><div style="overflow-x:auto">'
            '<table style="border-collapse:collapse;font-size:13px;line-height:1.5;margin-top:4px;min-width:100%">'+''.join(rs)+'</table></div></div>')
def xs(x):
    """くわしい解説（glossary の5つ目）の <table> に、くらべてみようの表と同じ見た目をつける"""
    td='border:1px solid #d9cbb0;padding:3px 6px;vertical-align:top;text-align:left'
    x=x.replace('<table>','<div style="overflow-x:auto;margin-top:6px"><table style="border-collapse:collapse;font-size:13px;line-height:1.5;min-width:100%">').replace('</table>','</table></div>')
    return x.replace('<th>',f'<th style="{td};background:#f3ead8">').replace('<td>',f'<td style="{td}">')
def hk(*ws):
    ws=[base(w) for w in ws]
    for h in HK:
        if all(w in h['w'] for w in ws): return hktable(h)
    return ''
def okc(x,pick=()):
    if base(x['w']) in NOTERM: return False   # 用語でない言葉の説明は、ほかの言葉につけかえない
    c=clue(x)
    if not (c and c[0]=='desc'): return False
    t=first(c[1])
    return not any(p in t for y in pick for p in parts(y['w']))
def first(d):
    d=noyear(d)
    m=re.match(r'(.+?。)',d); t=m.group(1) if m else d
    if len(t)>=12: return t
    # 1文目が短い（「米づくり。」など）ときは2文目まで（説明ぜんぶにすると、正しい文だけ長くなって答えがわかる）
    m=re.match(r'(.+?。.+?。)',d)
    return m.group(1) if m else d
GW={}
GO={}
def look(w):
    """言葉→辞書の説明の1文目（4択でまちがえたときのひとこと用）"""
    if not GO:
        for g in GALL: GO.setdefault(base(g['w']),g); GO.setdefault(g['w'],g)
    g=GO.get(w); return first(g['d']) if g else None
def xwhy(q):
    """手作りの正誤・4択（extra）で、答えたあと各選択肢の下に出す理由（q.why）。
       書いてあればそのまま、なければ辞書にある言葉の選択肢だけ辞書の説明でうめる（2026-12-21 木野さん）"""
    if not GW:
        for g in G: GW.setdefault(base(g['w']),g); GW.setdefault(g['w'],g)
    w=list(q.get('why') or [])+['']*len(q['opts'])
    for j,o in enumerate(q['opts']):
        if w[j]: continue
        g=GW.get(o.strip())
        if g: w[j]=('⭕ ' if j in q['ans'] else '❌ ')+'「'+base(g['w'])+'」は、'+first(g['d'])
    w=w[:len(q['opts'])]
    if any(w): q['why']=w
def hide(g,d):
    for p in sorted(set(parts(g['w'])),key=len,reverse=True): d=d.replace(p,'これ')
    return d
ERA_LABEL={"edo1":"江戸時代前期","edo2":"江戸時代中期","bakumatsu":"江戸時代後期（幕末）","genshi":"旧石器〜古墳時代","asuka":"飛鳥時代","azuchi":"安土・桃山時代","showa1":"昭和（戦前・戦中）","showa2":"昭和（戦後）"}
CTOPIC={"seiji":"政治","keizai":"社会・経済","bunka":"文化","gaikou":"外交"}
# 「＿＿時代」のように、決まった後ろの部分は答えの外に出す（読みも分かるものだけ）
# 別の書き方でも正解にする答え
ALT={"上げ米の制":[("上米の制","あげまいのせい"),("上げ米","あげまい")],"坂本龍馬":[("坂本竜馬","さかもとりょうま")],"御成敗式目":[("貞永式目","じょうえいしきもく")],"領事裁判権":[("治外法権","ちがいほうけん")],"伽耶諸国":[("伽耶","かや"),("加羅諸国","からしょこく"),("加羅","から"),("任那","みまな")],
"極東国際軍事裁判":[("東京裁判","とうきょうさいばん")],"配給制":[("配給","はいきゅう"),("配給制度","はいきゅうせいど")],"朝鮮通信使":[("通信使","つうしんし")],"朝鮮民主主義人民共和国":[("北朝鮮","きたちょうせん")],
"サンフランシスコ平和条約":[("サンフランシスコ講和条約","さんふらんしすここうわじょうやく")],"茶の湯":[("茶道","さどう"),("わび茶","わびちゃ")],"銀閣":[("銀閣寺","ぎんかくじ"),("慈照寺銀閣","じしょうじぎんかく")],"姫路城":[("白鷺城","しらさぎじょう")],
"人形浄瑠璃":[("浄瑠璃","じょうるり")],"中尊寺金色堂":[("金色堂","こんじきどう")],"平等院鳳凰堂":[("鳳凰堂","ほうおうどう")],"フランシスコ=ザビエル":[("ザビエル","ざびえる")],"水墨画":[("墨絵","すみえ")],"栄西":[("栄西","ようさい")],"八幡製鉄所":[("八幡製鉄所","やはたせいてつしょ")],"建武の新政":[("建武の親政","けんむのしんせい")],
"平塚らいてう":[("平塚らいてう","ひらつからいてう")],"安重根":[("安重根","あんじゅうぐん")],"五か条の御誓文":[("五箇条の御誓文","ごかじょうのごせいもん"),("五ヶ条の御誓文","ごかじょうのごせいもん")],"二十一か条の要求":[("二十一条の要求","にじゅういちじょうのようきゅう")],"民選議院設立建白書":[("民撰議院設立建白書","みんせんぎいんせつりつけんぱくしょ")],"大阪万博":[("万博","ばんぱく"),("大阪万国博覧会","おおさかばんこくはくらんかい"),("日本万国博覧会","にほんばんこくはくらんかい")],"比叡山延暦寺":[("延暦寺","えんりゃくじ")],"いわゆる人間宣言":[("人間宣言","にんげんせんげん")],"足尾銅山鉱毒事件":[("足尾鉱毒事件","あしおこうどくじけん")]}  # 別の言い方も正解に
# 別名（2026-12-22 再デバッグ）
for _w,_a in {"幕領":[("天領","てんりょう")],"甲午農民戦争":[("東学党の乱","とうがくとうのらん")],"日米和親条約":[("神奈川条約","かながわじょうやく")],
 "映画（活動写真）":[("活動写真","かつどうしゃしん")],"ラジオ放送":[("ラジオ","らじお")],"異国船打払令":[("外国船打払令","がいこくせんうちはらいれい"),("無二念打払令","むにねんうちはらいれい")],
 "台場":[("お台場","おだいば")],"からかさ連判状":[("傘連判状","からかされんばんじょう")],"大韓民国":[("韓国","かんこく")],
 "安保闘争":[("60年安保","ろくじゅうねんあんぽ"),("安保反対運動","あんぽはんたいうんどう")]}.items():
    ALT[_w]=ALT.get(_w,[])+[x for x in _a if x not in ALT.get(_w,[])]
SUFX_KANA=[("氏","し"),("氏","じ"),("時代","じだい"),("文化","ぶんか"),("の乱","のらん"),("の変","のへん"),("の役","のえき"),("の戦い","のたたかい"),("条約","じょうやく"),("戦争","せんそう"),("天皇","てんのう"),("上皇","じょうこう"),("遺跡","いせき"),("古墳","こふん"),("貝塚","かいづか"),("事件","じけん"),("運動","うんどう"),("改革","かいかく"),("一揆","いっき"),("和歌集","わかしゅう"),("物語","ものがたり"),("貿易","ぼうえき"),("文化","ぶんか")]
# 正誤問題で、説明をたがいに入れかえる組（2026-12-26 木野さん：百姓一揆に戦争の説明ではなく、まぎらわしい打ちこわしの説明を）
TFPAIR={"百姓一揆":"打ちこわし","打ちこわし":"百姓一揆"}
def tfq(ws,rnd,cname):
    """正誤問題：「言葉」は、説明。正しい組み合わせ／入れかえた組み合わせ"""
    if len(ws)<5: return []
    PAT=[("one","{c}について、正しいものを1つえらぼう"),("ng","{c}について、誤っているものを1つえらぼう"),("two","{c}について、正しいものを2つえらぼう"),("all","{c}について、正しいものをすべてえらぼう"),("one","{c}について、正しいものを1つえらぼう"),("ng","{c}について、誤っているものを1つえらぼう"),("all","{c}について、正しいものをすべてえらぼう"),("two","{c}について、正しいものを2つえらぼう")]
    out=[]; useN={}
    # 言葉が少ない分野で同じ文ばかり出ないように、問題の数を言葉の数に合わせる（5語→3問、6語→4問…最大8問）。2026-12-21 Museの報告
    PAT=PAT[:max(2,min(len(PAT),len(ws)//2))]
    for k,(p,qt) in enumerate(PAT):
      for _try in range(12):
          nt={"one":1,"ng":3,"two":2,"all":rnd.choice([1,2,3,4])}[p]
          # 4つの言葉の説明が、たがいに答え合わせにならないように（「菅原道真」と「遣唐使の停止」など）
          for _ in range(40):
              # まだ使っていない言葉から先に（同じ文のくり返しをへらす）
              fresh=[x for x in ws if useN.get(x['w'],0)<2]
              pool=fresh if len(fresh)>=4 else sorted(ws,key=lambda x:(useN.get(x['w'],0),rnd.random()))[:6]
              pick=rnd.sample(pool,4) if _<35 else rnd.sample(ws,4)
              if not any(related(a['w'],b['w']) or any(p in first(b['d']) for p in parts(a['w'])) for a in pick for b in pick if a is not b): break
          opts=[]; ans=[]; notes=[]; used=set(); tabs=[]; why=[]
          for i,g in enumerate(pick):
              true_=i<nt or base(g['w']) in NOTERM
              if true_:
                  opts.append("「"+base(g['w'])+"」は、"+first(g['d'])); why.append("⭕ 正しい組み合わせ。")
              else:
                  cand=[x for x in ws if x['k']==g['k'] and okc(x,pick) and x not in pick and x['w'] not in used and ok_distr(g,x)] or [x for x in ws if x['k']==g['k'] and okc(x,pick) and x not in pick[:nt] and x is not g and x['w'] not in used and ok_distr(g,x)] or [x for x in G if x['e']==g['e'] and x['k']==g['k'] and okc(x,pick) and x not in pick and x['w'] not in used and ok_distr(g,x)] or [x for x in G if x['e']!=g['e'] and x['e'] in EORD and abs(EORD.index(x['e'])-EORD.index(g['e']))==1 and x['k']==g['k'] and okc(x,pick) and x['w'] not in used and ok_distr(g,x)]
                  if not cand: true_=True; opts.append("「"+base(g['w'])+"」は、"+first(g['d'])); why.append("⭕ 正しい組み合わせ。")
                  else:
                      x=rnd.choice(cand)
                      x=next((y for y in ws if base(y['w'])==TFPAIR.get(base(g['w'])) and y['w'] not in used),x); used.add(x['w'])
                      cx=clue(x)
                      opts.append("「"+base(g['w'])+"」は、"+first(cx[1]))
                      notes.append("「"+base(g['w'])+"」はまちがい。その説明は「<mark class=\"km\">"+base(x['w'])+"</mark>」のこと。")
                      why.append("❌ この説明は「"+base(x['w'])+"」のこと。「"+base(g['w'])+"」は、"+first(g['d']))
                      hx=hk(g['w'],x['w'])
                      if hx and hx not in tabs: tabs.append(hx)
              if (p!="ng" and true_) or (p=="ng" and not true_): ans.append(i)
          need={"one":1,"ng":1,"two":2}.get(p)
          if not ans or (need and len(ans)!=need): continue   # 「1つ」「2つ」の数と正解の数がちがう問題は作らない
          order=list(range(4)); rnd.shuffle(order)
          o2=[opts[i] for i in order]; a2=sorted(order.index(i) for i in ans)
          for g in pick: useN[g['w']]=useN.get(g['w'],0)+1
          out.append({"q":qt.format(c=cname),"opts":o2,"ans":a2,"why":[why[i] for i in order],"exp":("<br>".join(notes) or "4つとも正しい組み合わせ。")+"".join(tabs[:1])})
          break
    return out
# 上位と下位の言葉（「大名」と「外様大名」など）は、同じ問題の選択肢にしない
HIER={"大名":"親藩 譜代大名 外様大名 戦国大名 守護大名 キリシタン大名","武士":"御家人 旗本 武士団 浪人","百姓":"本百姓 小作人 自作農","一揆":"土一揆 正長の土一揆 山城の国一揆 加賀の一向一揆 百姓一揆 島原・天草一揆",
 "元寇":"文永の役 弘安の役","朝鮮侵略":"文禄の役 慶長の役","儒学":"朱子学","儒教":"朱子学","藩":"対馬藩 薩摩藩 松前藩 親藩","検地":"太閤検地","貝塚":"大森貝塚","古墳":"前方後円墳 大仙古墳 高松塚古墳 円墳 方墳","満州":"満州国","遺跡":"",
 "仏教":"天台宗 真言宗 禅宗 浄土教 鎌倉仏教","士族の反乱":"西南戦争","不平等条約":"日米修好通商条約","尊王攘夷運動":"","土一揆":"正長の土一揆"}
# 説明がほとんど同じで、入れかえても「まちがい」と言い切れない組（正誤問題・説明→言葉の選択肢に同時に出さない）
NOTSWAP=[("西郷隆盛","大久保利通"),("西郷隆盛","木戸孝允"),("大久保利通","木戸孝允"),("中大兄皇子","天智天皇"),("中臣鎌足","天智天皇"),
 ("護憲運動","大正デモクラシー"),("労働運動","大正デモクラシー"),("労働運動","社会運動"),("社会運動","大正デモクラシー"),("キリシタン大名","戦国大名"),("有田焼","特産物"),("南蛮貿易","中継貿易"),("遣隋使","遣唐使"),("田沼意次","松平定信"),("田沼意次","水野忠邦"),("松平定信","水野忠邦"),("不平等条約","日朝修好条規"),
 ("藤原頼通","藤原道長"),("アヘン戦争","関ヶ原の戦い"),("百姓一揆","薩英戦争"),("足利尊氏","楠木正成"),("楠木正成","新田義貞"),("足利尊氏","新田義貞"),("封建制度","御恩と奉公"),("兵農分離","士農工商"),("兵農分離","刀狩"),("国書","稲作")]
# 入れかえると文がつながらず、読んだだけでまちがいとわかる組（2026-12-22 再デバッグ）。役所・団体・人の集まり・品物・作品など、種類のちがうものどうし
_F=lambda a,b:[(x,y) for x in a.split() for y in b.split()]
NOTSWAP+=(_F("財閥","全国水平社 国際連盟")+_F("原子爆弾","国民学校 集団疎開 配給制 隣組")+_F("五人組 株仲間 座 惣","江戸幕府 室町幕府 南北朝")
 +_F("成金","お雇い外国人")+_F("石見銀山","上方")+_F("天守","枯山水")+_F("八幡製鉄所","台場")+_F("木綿","有田焼")
 +_F("オランダ風説書","浮世絵 人形浄瑠璃")+_F("大和絵","竹取物語")+_F("茶の湯","水墨画")+_F("平和主義","大東亜共栄圏")+_F("民本主義","征韓論")
 +_F("安政の大獄","足尾銅山鉱毒事件")+_F("アヘン戦争","百姓一揆")+_F("租 庸 調 雑徭","荘園 口分田 条里制")
 +_F("官営工場","八幡製鉄所 富岡製糸場")+_F("寄合","南北朝")+_F("大和絵","枕草子")+_F("狂言 能","水墨画")+_F("石見銀山","将軍のおひざもと 天下の台所")
 +_F("台場","藩校")+_F("飛脚","百姓")+_F("万葉がな","戸籍")+_F("民本主義","殖産興業 大東亜共栄圏")+_F("一里塚","新田開発")+_F("財閥","隣組 大政翼賛会"))
NS={frozenset(x) for x in NOTSWAP}
def related(a,b):
    a=base(a); b=base(b)
    if a in b or b in a: return True
    if frozenset((a,b)) in NS: return True
    return b in HIER.get(a,"").split() or a in HIER.get(b,"").split()
def ok_distr(g,x):
    if related(g['w'],x['w']): return False
    if x['w']==g['w']: return False
    if any(p in g['d'] for p in parts(x['w'])): return False
    if any(p in x['d'] for p in parts(g['w'])): return False
    return True
EORD=[e[0] for e in ERAS]
for g in G: g['k']=kind(g)
EXTRA={"近代の実業家":["岩崎弥太郎","五代友厚","豊田佐吉"],"軍人":["乃木希典","大山巌","山本五十六"],"近代の画家":["横山大観","岡倉天心","高村光雲"],"近代の文学者":["森鴎外","正岡子規","石川啄木"],"近代の医学者":["高峰譲吉","鈴木梅太郎"],"楽器":["琵琶","尺八","琴"],"仏像":["釈迦三尊像","阿弥陀如来像","金剛力士像","興福寺の阿修羅像"],"詩歌":["俳句","和歌","連歌"],"古墳の形":["円墳","方墳","前方後方墳"],"古墳のことば":["埴輪","古墳","円墳"],"古墳":["稲荷山古墳","江田船山古墳","高松塚古墳"],"土器・焼き物":["土師器"],"都":["難波宮","大津宮","長岡京","恭仁京"],"一族":["物部氏","大伴氏","平氏","北条氏"],
 "宗派":["浄土宗","浄土真宗","時宗","日蓮宗","臨済宗","曹洞宗"],"仏教の系統":["密教","法華信仰"],"儒学の学派":["国学","蘭学","仏教"],"学問":["朱子学"],"時代の仏教":["奈良仏教","平安仏教","国家仏教"],"宗教":["神道","道教"],"遺跡の種類":["円墳","方墳"],"町の種類":["寺内町","門前町","港町"],"周辺の国":["朝鮮","シャム（タイ）","ルソン（フィリピン）"],"中国の王朝":["隋","漢","秦","魏"],"朝鮮半島の国":["新羅","高句麗"],"古代日本の小国":["伊都国","狗奴国"],"世界のできごと":["フランス革命","アメリカ独立戦争","辛亥革命","名誉革命"],"改革":["正徳の治","寛政の改革","天保の改革"],"条約の内容":["最恵国待遇"],
 # 人物（@のあとは、使ってよい時代）
 "将軍":["徳川秀忠@edo1","徳川家斉@edo2,bakumatsu","徳川家茂@bakumatsu","足利義昭@muromachi,azuchi"],
 "執権":["北条時政@kamakura"],"幕府の政治家":["大岡忠相@edo2"],"一揆・反乱の指導者":["大塩平八郎@edo1,edo2,bakumatsu"],
 "武士・武将":["今川義元@azuchi","武田勝頼@azuchi"],"幕末の人物":["高杉晋作@bakumatsu"],"近代の政治家":["桂太郎@meiji,taisho"],
 # 人物の追加は、教材やほかのゲームに出てくる人物だけ（教材にない人物は使わない）
 "開国前後に来た欧米人":["レザノフ@edo2,bakumatsu"],"日本と関わった欧米人":["ガスパル=ヴィレラ@kamakura,azuchi","イグナティウス=ロヨラ@kamakura,azuchi","ルイス=フロイス@kamakura,azuchi"],"アジアの人物":["チンギス=ハン","李成桂","尚巴志"],
 "世界の指導者":["ルーズベルト@showa1,showa2","毛沢東@showa1,showa2"]}
from kind import NEAR
import hitokoto
PREFER={"隋":["唐","魏","漢"],"新羅":["百済","高句麗","伽耶諸国"],"国書":["冠位十二階","憲法十七条","改新の詔"],"長安":["平城京","藤原京","難波宮"],"シルクロード":["遣唐使","大宰府","正倉院"],"松下村塾":["鳴滝塾","藩校","寺子屋"],"国民学校":["寺子屋","学制","教育勅語"],"集団疎開":["学徒出陣","配給制","隣組"],"学徒出陣":["集団疎開","配給制","隣組"],"古墳":["環濠集落","貝塚","竪穴住居"],"三種の神器":["大阪万博","特需景気","闇市"],"東京オリンピック":["大阪万博","東海道新幹線","テレビ放送"],"東海道新幹線":["東京オリンピック","大阪万博","テレビ放送"],"大阪万博":["東京オリンピック","東海道新幹線","テレビ放送"],"台場":["五稜郭","出島","居留地"],"市川房枝":["与謝野晶子","津田梅子","吉野作造"],"平塚らいてう":["与謝野晶子","津田梅子","吉野作造"],"津田梅子":["樋口一葉","与謝野晶子","新渡戸稲造"],"ラジオ放送":["郵便制度","電信","テレビ放送"],"戦国大名":["守護大名","国人","地頭"],"キリシタン大名":["守護大名","宣教師","南蛮人"],"貧窮問答歌":["防人の歌","古今和歌集","風土記"],"太政官":["大宰府","神祇官","国府"],"間宮林蔵":["伊能忠敬","杉田玄白","本居宣長"],"ポーツマス条約":["下関条約","日米修好通商条約","日英同盟"],"貴族院":["衆議院","参議院","枢密院"],"植民地":["租借地","居留地","開港地"],"立憲改進党":["自由党","立憲政友会","憲政会"],"太平洋戦争":["日中戦争","日露戦争","第一次世界大戦"],"解体新書":["蘭学事始","古事記伝","世間胸算用"],"藩校":["寺子屋","鳴滝塾","湯島聖堂"],"冷たい戦争":["朝鮮戦争","ベトナム戦争","第二次世界大戦"],"朝鮮戦争":["ベトナム戦争","日中戦争","太平洋戦争"],"摂政":["関白","太政大臣","征夷大将軍"],"法隆寺":["四天王寺","飛鳥寺","東大寺"],
 # あとの時代の言葉を外すと、ひっかけがそろわなくなる言葉（2026-12-20）：同じ時代か前の時代の言葉で
 "卑弥呼":["倭の五王","ワカタケル大王","大王"],"倭の五王":["卑弥呼","豪族","渡来人"],"蘇我氏":["大伴氏","中臣氏"],
 "摂政":["大王","遣隋使","防人"],"憲法十七条":["改新の詔","冠位十二階","氏姓制度"],"改新の詔":["憲法十七条","冠位十二階","氏姓制度"],
 "大化の改新":["壬申の乱","白村江の戦い","冠位十二階"],"公地公民":["氏姓制度","冠位十二階","憲法十七条"],"山上憶良":["行基","鑑真","小野妹子"],
 "フビライ=ハン":["チンギス=ハン","北条時宗","李舜臣"],"マルコ=ポーロ":["チンギス=ハン","北条時宗","道元"],
 # 全問検査でそろえたひっかけ（2026-12-22）：種類がちがって一目で消せるものを、まちがえやすい言葉に
 "高松塚古墳":["大仙古墳","稲荷山古墳","石舞台古墳"],
 "金剛峯寺":["延暦寺","東大寺","平等院鳳凰堂"],
 "中尊寺金色堂":["平等院鳳凰堂","厳島神社","金剛峯寺"],
 "古今和歌集":["万葉集","源氏物語","枕草子"],
 "大輪田泊":["難波津","大宰府","敦賀"],
 "座":["問丸","定期市","二毛作"],
 "問丸":["座","御家人","地頭"],
 "運慶":["栄西","行基","空海"],
 "新古今和歌集":["古今和歌集","万葉集","平家物語"],
 "徒然草":["枕草子","平家物語","源氏物語"],
 "室町幕府":["鎌倉幕府","鎌倉府","六波羅探題"],
 "南北朝":["建武の新政","応仁の乱","承久の乱"],
 "寄合":["座","一揆","定期市"],
 "一揆":["寄合","座","町衆"],
 "観阿弥・世阿弥":["運慶・快慶","最澄・空海","法然・親鸞"],
 "比叡山延暦寺":["石山本願寺","東大寺","興福寺"],
 "石山本願寺":["比叡山延暦寺","東大寺","金剛峯寺"],
 "戦国時代":["平安時代","鎌倉時代","奈良時代"],
 "石高":["刀狩","口分田","荘園"],
 "堺":["種子島","平戸","小田原"],
 "種子島":["堺","平戸","対馬"],
 "兵農分離":["楽市・楽座","分国法","下剋上"],
 "宣教師":["キリシタン大名","渡来人","倭寇"],
 "天守":["石垣","書院造","寝殿造"],
 "織田信長":["武田信玄","上杉謙信","毛利元就"],
 "豊臣秀吉":["武田信玄","上杉謙信","毛利元就"],
 "明智光秀":["柴田勝家","武田勝頼","今川義元"],
 "新井白石":["林羅山","徳川綱吉","石田三成"],
 "江戸幕府":["鎌倉幕府","室町幕府","六波羅探題"],
 "村方三役":["五人組","大目付","惣"],
 "五人組":["村方三役","寄合","惣"],
 "将軍のおひざもと":["天下の台所","門前町","宿場町"],
 "天下の台所":["将軍のおひざもと","門前町","宿場町"],
 "歌舞伎":["人形浄瑠璃","能","狂言"],
 "人形浄瑠璃":["歌舞伎","能","狂言"],
 "浮世絵":["水墨画","大和絵","障壁画"],
 "シャクシャイン":["天草四郎","アテルイ","尚巴志"],
 "長崎":["平戸","堺","博多"],
 "出島":["日本町","唐人屋敷","平戸"],
 "三都":["五街道","門前町","宿場町"],
 "備中ぐわ":["千歯こき","唐み","田げた"],
 "新田開発":["太閤検地","二毛作","楽市・楽座"],
 "株仲間":["座","五人組","問屋"],
 "百姓一揆":["打ちこわし","土一揆","島原・天草一揆"],
 "上げ米の制":["参勤交代","足高の制","囲い米の制"],
 "からかさ連判状":["朱印状","検地帳","高札"],
 "蛮社の獄":["モリソン号事件","大塩平八郎の乱","島原・天草一揆"],
 "モリソン号事件":["蛮社の獄","大塩平八郎の乱","島原・天草一揆"],
 "大政奉還":["王政復古の大号令","公武合体","参勤交代"],
 "王政復古の大号令":["大政奉還","公武合体","異国船打払令"],
 "五稜郭":["江戸城","大阪城","姫路城"],
 "安政の大獄":["蛮社の獄","桜田門外の変","大塩平八郎の乱"],
 "地租改正":["廃藩置県","徴兵令","版籍奉還"],
 "地券":["検地帳","戸籍","朱印状"],
 "朝鮮総督府":["開拓使","大宰府","六波羅探題"],
 "安重根":["李鴻章","李舜臣","袁世凱"],
 "工女":["小作人","屯田兵","お雇い外国人"],
 "お雇い外国人":["屯田兵","宣教師","南蛮人"],
 "小作人":["工女","屯田兵","士族"],
 "官営工場":["問屋制家内工業","株仲間","開拓使"],
 "八幡製鉄所":["富岡製糸場","足尾銅山","長崎造船所"],
 "殖産興業":["富国強兵","文明開化","四民平等"],
 "征韓論":["富国強兵","殖産興業","文明開化"],
 "三国干渉":["日英同盟","甲午農民戦争","黒船来航"],
 "沖縄県":["北海道","鹿児島県","樺太"],
 "欽定憲法":["民定憲法","五日市憲法","教育勅語"],
 "原子爆弾":["焼夷弾","水素爆弾","毒ガス"],
 "成金":["華族","士族","地主"],
 "財閥":["労働組合","立憲政友会","株仲間"],
 "国際連盟":["日英同盟","三国協商","三国同盟"],
 "全国水平社":["労働組合","日本農民組合","新婦人協会"],
 "民本主義":["社会主義","帝国主義","富国強兵"],
 "配給制":["隣組","集団疎開","学徒出陣"],
 "世界恐慌":["米騒動","関東大震災","第一次世界大戦"],
 "皇民化政策":["大東亜共栄圏","富国強兵","国家総動員法"],
 "大東亜共栄圏":["皇民化政策","富国強兵","大政翼賛会"],
 "隣組":["五人組","大政翼賛会","全国水平社"],
 "大政翼賛会":["隣組","立憲政友会","全国水平社"],
 "関東軍":["朝鮮総督府","屯田兵","大政翼賛会"],
 "第二次世界大戦":["第一次世界大戦","日中戦争","太平洋戦争"],
 "国家総動員法":["治安維持法","徴兵令","普通選挙法"],
 "ヒトラー":["ウィルソン","リットン","スターリン"],
 "空襲":["集団疎開","学徒出陣","配給制"],
 "GHQ":["国際連合","国際連盟","関東軍"],
 "マッカーサー":["ヒトラー","ウィルソン","リットン"],
 "自作農":["小作人","地主","工女"],
 "闇市":["定期市","楽市・楽座","配給制"],
 "所得倍増計画":["財閥解体","農地改革","殖産興業"],
 "農地改革":["財閥解体","地租改正","太閤検地"],
 "北方領土":["沖縄","小笠原諸島","竹島"],
 "警察予備隊":["関東軍","屯田兵","国際連合"],
 "自衛隊":["警察予備隊","関東軍","屯田兵"],
 "安保闘争":["米騒動","護憲運動","自由民権運動"],
 "三井高利":["山田長政","千利休","井原西鶴"],"山田長政":["三井高利","千利休","井原西鶴"],"儒学":["仏教","神道","道教"],"朱子学":["仏教","神道","道教"],"満州国":["中華民国","清","朝鮮"]}
# 説明→言葉の選択肢を、同じ種類の言葉にそろえる（2026-12-25 全問チェックの指摘）。自動で選んだあとに入れかえるので、ほかの問題の並びは変わらない。3つしかなかった問題の4つ目は、時代が多少ずれていてもよい（2026-12-25 木野さん「空海とか、道元とか、道鏡とか、親鸞とか」）
SOROE={
 "蘇我氏":"大伴氏 中臣氏 藤原氏","藤原京":"難波宮 大津宮 平安京","法隆寺":"四天王寺 飛鳥寺 東大寺","南蛮貿易":"勘合貿易 日宋貿易 朱印船貿易","中継貿易":"勘合貿易 日宋貿易 朱印船貿易","勘合貿易":"中継貿易 日宋貿易 朱印船貿易",
 "領事裁判権":"関税自主権 最恵国待遇 司法権","関税自主権":"領事裁判権 最恵国待遇 立法権","国学":"蘭学 儒学 朱子学","蘭学":"国学 儒学 朱子学",
 "環濠集落":"古墳 貝塚 高床倉庫","貝塚":"古墳 環濠集落 竪穴住居","大仙古墳":"稲荷山古墳 江田船山古墳 石舞台古墳","渡来人":"大王 豪族 南蛮人","儒教":"道教 神道 仏教","伽耶諸国":"百済 高句麗 高麗",
 "浄土教":"密教 法華信仰 禅宗","宋銭":"和同開珎 富本銭 明銭","東郷平八郎":"乃木希典 小村寿太郎 東条英機","琉球王国":"シャム ルソン 高麗",
 "道鏡":"鑑真 行基 道元","鑑真":"道鏡 行基 空海","行基":"鑑真 道鏡 親鸞","荘園":"口分田 条里制 幕領","天平文化":"白鳳文化 飛鳥文化 国風文化","万葉がな":"木簡 金印 漢文","校倉造":"竪穴住居 高床倉庫 寝殿造","大仏":"釈迦三尊像 興福寺の阿修羅像 金剛力士像",
 "摂政":"大王 大臣 防人","木簡":"万葉がな 国書 金印","戸籍":"木簡 風土記 国書","東大寺":"唐招提寺 法隆寺 四天王寺",
 "平安時代":"奈良時代 飛鳥時代 古墳時代","宋":"唐 隋 漢","坂上田村麻呂":"源義家 平清盛 平将門","平清盛":"坂上田村麻呂 源義家 平将門","源義家":"坂上田村麻呂 平清盛 平将門",
 "院政":"摂関政治 律令政治 氏姓制度","摂関政治":"院政 律令政治 氏姓制度",
 "元":"宋 唐 隋","北条政子":"北条泰時 北条時宗 光明皇后","フビライ=ハン":"チンギス=ハン マルコ=ポーロ 北条時宗",
 "三毛作":"二毛作 二期作 牛馬耕","雪舟":"狩野永徳 栄西 観阿弥・世阿弥","勘合":"朱印状 木簡 国書","倭寇":"悪党 僧兵 防人","港町":"門前町 寺内町 城下町",
 "金閣":"銀閣 花の御所 平等院鳳凰堂","銀閣":"金閣 花の御所 平等院鳳凰堂","花の御所":"金閣 銀閣 平等院鳳凰堂","朝鮮":"高句麗 新羅 百済",
 "幕領":"藩 荘園 口分田","千歯こき":"備中ぐわ 唐み 千石どおし","絵踏":"刀狩 検地 寺請制度","朝鮮通信使":"天正遣欧使節 遣唐使 遣隋使",
 "樽廻船":"北前船 菱垣廻船 朱印船","菱垣廻船":"北前船 樽廻船 朱印船","北前船":"菱垣廻船 樽廻船 朱印船",
 "目安箱":"高札 五人組 からかさ連判状","尊王攘夷運動":"公武合体 ええじゃないか 打ちこわし","ええじゃないか":"尊王攘夷運動 打ちこわし 百姓一揆","薩長同盟":"公武合体 大政奉還 王政復古の大号令",
 "日米和親条約":"日米修好通商条約 日露和親条約 薩長同盟","日米修好通商条約":"日米和親条約 日露和親条約 薩長同盟","生糸":"茶 毛織物 綿織物",
 "富国強兵":"文明開化 征韓論 尊王攘夷運動","自由党":"立憲改進党 立憲政友会 労働組合","学制":"教育勅語 太陽暦 郵便制度","郵便制度":"太陽暦 学制 電信","太陽暦":"学制 郵便制度 電信",
 # 絵の種類は、時代がちがっても絵の種類どうしでくらべる（2026-12-28 木野さん「選択肢は絵の名称に」）
 "大和絵":"水墨画 障壁画 浮世絵","水墨画":"大和絵 障壁画 浮世絵","障壁画":"大和絵 水墨画 浮世絵",
 "大衆文化":"化政文化 元禄文化 国風文化","極東国際軍事裁判":"いわゆる人間宣言 財閥解体 農地改革","いわゆる人間宣言":"極東国際軍事裁判 財閥解体 農地改革"}
# 外国人は数が少ないので、同じグループならどの時代からでも借りる
FOREIGN={"開国前後に来た欧米人","日本と関わった欧米人","アジアの人物","世界の指導者"}
def same_kind(g,ws,words,rnd,n):
    """同じ種類の言葉から n 個：同じ時代・同じ分野 → 同じ時代 → となりの時代（±1）→ 時代に合う追加語。遠い時代からは借りない"""
    out=[]
    # 種類の自動判定ではそろわない言葉は、まちがえやすい言葉をここで決める
    # あとの時代の言葉は、ひっかけの選択肢にも出さない（その時代を初めて学ぶ子は知らない。2026-12-19 木野さん）
    def later(w):
        e=ERA_OF.get(base(w))
        return e in EORD and g['e'] in EORD and EORD.index(e)>EORD.index(g['e'])
    if base(g['w']) in PREFER:
        out=[([x for x in G if base(x['w'])==w] or [{'w':w,'d':'','k':g['k'],'e':g['e']}])[0] for w in PREFER[base(g['w'])] if not later(w)][:n]
    def add(c):
        c=[x for x in c if base(x['w']) not in NOTERM and x['k']==g['k'] and ok_distr(g,x) and x not in out and base(x['w'])!=base(g['w']) and not later(x['w'])]
        rnd.shuffle(c)
        for x in c:
            if len(out)>=n: break
            if not any(related(x['w'],y['w']) for y in out): out.append(x)
    add(ws)
    if len(out)<n: add(words)
    if len(out)<n:
        i=EORD.index(g['e']) if g['e'] in EORD else 0
        add([x for x in G if x['e']!=g['e'] and x['e'] in EORD and abs(EORD.index(x['e'])-i)==1])
    # あとの時代から借りられなくなった分は、2つ前の時代まで（前の時代は習っているのでよい）
    if len(out)<n:
        i=EORD.index(g['e']) if g['e'] in EORD else 0
        add([x for x in G if x['e'] in EORD and i-EORD.index(x['e'])==2])
    if len(out)<n and g['k'] in EXTRA:
        c=[]
        for x in EXTRA[g['k']]:
            x,_,es=x.partition('@')
            if es and g['e'] not in es.split(','): continue
            if x not in g['d'] and x!=base(g['w']) and not later(x) and not any(base(y['w'])==x for y in out): c.append({'w':x,'d':'','k':g['k'],'e':g['e']})
        rnd.shuffle(c)
        for x in c:
            if len(out)<n and not any(related(x['w'],y['w']) for y in out): out.append(x)
    # 人物は、同じ立場なら2〜3つはなれた時代からも借りる（将軍なら将軍、外国人なら外国人）
    if len(out)<n and g['k'] in NEAR:
        i=EORD.index(g['e']) if g['e'] in EORD else 0
        for dd in ((2,3) if g['k'] not in FOREIGN else range(2,len(EORD))): add([x for x in G if x['e'] in EORD and abs(EORD.index(x['e'])-i)==dd])
    # それでも足りない人物は、近い立場（NEAR）の人物から、同じ時代・となりの時代だけ借りる（日本人と外国人はまぜない）
    if len(out)<n and g['k'] in NEAR:
        i=EORD.index(g['e']) if g['e'] in EORD else 0
        near=[x for x in G if base(x['w']) not in NOTERM and x['k'] in NEAR[g['k']] and x['e'] in EORD and (abs(EORD.index(x['e'])-i)<=1 or g['k'] in FOREIGN) and ok_distr(g,x) and x not in out and not later(x['w'])]
        near.sort(key=lambda x:(NEAR[g['k']].index(x['k']),abs(EORD.index(x['e'])-i),rnd.random()))
        for x in near:
            if len(out)<n and not any(related(x['w'],y['w']) for y in out): out.append(x)
    # それでもそろわないときは、もっと前の時代の同じ種類から（前の時代は習っている）。それでも2つなら3択にする
    if len(out)<n:
        i=EORD.index(g['e']) if g['e'] in EORD else 0
        add([x for x in G if x['e'] in EORD and i-EORD.index(x['e'])>2])
    return out[:n]
def kikikata(w,k,opts):
    """説明のあとの聞き方（drills/kikikata.txt）。「天皇」「何氏」のように聞いて、当てはまる選択肢が1つだけなら止める"""
    a=KIKI['w'].get(w) or KIKI['k'].get(k)
    if not a: KERR.append(f"kikikata.txt：「{w}」（{k}）の聞き方がない"); return ''
    for n in ('天皇','氏','寺','城','幕府','党','時代','文化','改革','遺跡','古墳','藩','事件','条約','貿易','家','工場','執権'):
        if ('この'+n in a or '何'+n in a) and opts[0].endswith(n) and sum(o.endswith(n) for o in opts)<2: KERR.append(f"kikikata.txt：「{w}」は「{a}」と聞くと1つにしぼれる：{opts}")
    return a
KERR=[]
KIKI={'k':{},'w':{}}; _s=None
for _l in open(os.path.join(root,'drills','kikikata.txt'),encoding='utf-8'):
    _l=_l.strip()
    if _l.startswith('## '): _s=KIKI['k' if '種類' in _l else 'w']; continue
    if not _l or _l[0]=='#': continue
    for _w in ([_l.split('=')[0]] if _s is KIKI['k'] else _l.split('=')[0].split()): _s[_w]=_l.split('=')[1]
FALLC={"政治":"seiji","社会・経済":"keizai","文化":"bunka","外交":"gaikou"}
def nagare(eid,stages,cats):
    """drills/nagare/<時代>.txt（話の流れ）→ APP.flow。もとの問題は動かさず、場所（ステージの番号・問題の番号）だけを書く。
    ## 名前｜絵文字｜はじめの一言 ／ w 言葉 ／ t 問題文のはじめ（｜ステージ名か選択肢の一部） ／ t[文化] … で分野を決める ／ → 引きの一文 ／ @ ステージ名（そのまま残す） ／ - 外した問題のメモ"""
    fp=os.path.join(root,'drills','nagare',eid+'.txt')
    if not os.path.exists(fp): return None
    cat=dict((a,b) for a,b in cats); P={}; Ty={}; O=[]; used=set()
    for si,s in enumerate(stages):
        for qi,q in enumerate(s['qs']):
            if s['type']=='pick' and '（説明→言葉）' in s['name']: P[q['opts'][q['ans']]]=[si,qi]
            elif s['type']=='type' and '（書いてみよう）' in s['name']: Ty[q['ans'][0]]=[si,qi]
            elif not s.get('relay') and not s['name'].startswith('🔥'): O.append((si,qi,q['q'],s['name']+' '+' '.join(q.get('opts',[]))))
    F=[]; cur=None
    for l in open(fp,encoding='utf-8'):
        l=l.strip()
        if not l or l[0] in '#-' and not l.startswith('## '): continue
        if l.startswith('## '):
            a=l[3:].split('｜'); cur={"name":a[0],"icon":a[1],"intro":a[2],"src":[]}; F.append(cur); continue
        if l.startswith('@ '):
            if l[2:] not in [s['name'] for s in stages]: raise SystemExit(f"nagare/{eid}：ステージ「{l[2:]}」がない")
            F.append({"keep":l[2:],"c":cat.get(l[2:],"")}); used|={(si,qi) for si,s in enumerate(stages) if s['name']==l[2:] for qi in range(len(s['qs']))}; continue
        if l.startswith('→ '): cur['src'][-1]['n']=l[2:]; continue
        m=re.match(r'([wt])(?:\[(.+?)\])? (.+)$',l)
        if not m: raise SystemExit(f"nagare/{eid}：読めない行：{l}")
        c=FALLC.get(m[2]) if m[2] else None
        if m[1]=='w':
            w=m[3]; p=P.get(w); t=Ty.get(w)
            if not (p or t): raise SystemExit(f"nagare/{eid}：言葉「{w}」の問題がない")
            d={"c":c or cat[stages[(p or t)[0]]['name']],"w":w}
            if p: d['p']=p; used.add(tuple(p))
            if t: d['t']=t; used.add(tuple(t))
        else:
            a,_,b=m[3].partition('｜'); h=[x for x in O if x[2].startswith(a) and b in x[2]+x[3]]
            if len(h)!=1: raise SystemExit(f"nagare/{eid}：「{m[3]}」が{len(h)}問に当てはまる")
            r=[h[0][0],h[0][1]]; c=c or cat[stages[r[0]]['name']]
            if c not in FALLC.values(): raise SystemExit(f"nagare/{eid}：「{m[3]}」は分野を [文化] のように書く")
            d={"c":c,"r":r}
            if tuple(r) in used: raise SystemExit(f"nagare/{eid}：「{m[3]}」が2回")
            used.add(tuple(r))
        cur['src'].append(d)
    # 引きの一文に、次の答えの言葉を書かない
    for f in F:
        L=f.get('src') or []
        for x,y in zip(L,L[1:]):
            if x.get('n') and y.get('w') and re.sub('（.*','',y['w']) in x['n']: raise SystemExit(f"nagare/{eid}：引きに次の答え「{y['w']}」がある：{x['n']}")
        if L and L[-1].get('n'): raise SystemExit(f"nagare/{eid}：「{f['name']}」の最後に引きがある")
    rest=[(stages[si]['name'],(stages[si]['qs'][qi].get('opts') or [''])[0] if '説明→' in stages[si]['name'] else stages[si]['qs'][qi]['ans'][0] if '書いて' in stages[si]['name'] else stages[si]['qs'][qi]['q']) for si,s in enumerate(stages) if s['type']!='map' and not s.get('relay') and not s['name'].startswith('🔥') for qi in range(len(s['qs'])) if (si,qi) not in used]
    NOKORI[eid]=rest
    return F
def marker(eid,stages,flow):
    """drills/marker/<時代>.txt：解説の大事な所に黄色いマーカーを引く（2026-12-23 木野さん）。文は変えず <mark class="km"> でかこむだけ
    「## 言葉」の下は 答え＝所｜所、「## 問題文のはじめ」の下は 問題文のはじめ＝所｜所。1つの解説に3か所まで。次の問題の答えには引けない"""
    fp=os.path.join(root,'drills','marker',eid+'.txt')
    if not os.path.exists(fp): return
    W={}; Q={}; D=None; hit=set()
    for l in open(fp,encoding='utf-8'):
        l=l.strip()
        if l.startswith('## '): D={'## 言葉':W,'## 問題文のはじめ':Q}[l]; continue
        if not l or l[0]=='#': continue
        k,v=l.split('＝',1); D[k]=v.split('｜')
        if len(D[k])>3: raise SystemExit(f"marker/{eid}：「{k}」が3か所より多い")
    ans=lambda q:q['opts'][q['ans']] if isinstance(q.get('ans'),int) else q['ans'][0] if q.get('ans') and isinstance(q['ans'][0],str) and 'opts' not in q else ''
    NX={}   # 問題 → すぐあとに出る問題の答えの言葉
    for fl in flow or []:
        L=fl.get('src') or []
        for a,b in zip(L,L[1:]):
            for k in 'ptr':
                if a.get(k): NX.setdefault(tuple(a[k]),[]).append(b.get('w',''))
    for si,st in enumerate(stages):
        for qi,q in enumerate(st['qs'] if 'qs' in st else []):
            if not q.get('exp'): continue
            w=ans(q) if st['type'] in ('pick','type') and not st['name'].startswith('🔥') else ''
            P=W.get(w)
            if P is None:
                ks=[k for k in Q if re.sub('<.*?>','',q.get('q','')).startswith(k)]
                if not ks: continue
                P=Q[max(ks,key=len)]
            if q['exp'].count('<mark')>=3: hit.update(x for x in P if x in re.sub('<.*?>','',q['exp'])); continue   # もう3か所ある解説には足さない
            for x in P:
                for n in NX.get((si,qi),[]):
                    if n and re.sub('（.*','',n) in x: raise SystemExit(f"marker/{eid}：「{x}」は次の答え「{n}」をふくむ")
                parts=re.split(r'(<mark.*?</mark>|<[^>]*>)',q['exp'].split('<div class="rl"')[0]); rest=q['exp'][len(''.join(parts)):]
                for i,t in enumerate(parts):
                    if not t.startswith('<') and x in t: parts[i]=t.replace(x,'<mark class="km">'+x+'</mark>',1); hit.add(x); break
                q['exp']=''.join(parts)+rest
    miss=[x for d in (W,Q) for v in d.values() for x in v if x not in hit]
    if miss: raise SystemExit(f"marker/{eid}：解説にない：{miss}")
NOKORI={}; SPARE={}
NAGAREW={f[:-4]:set(re.findall(r'^w(?:\[.+?\])? (.+)$',open(os.path.join(root,'drills','nagare',f),encoding='utf-8').read(),re.M)) for f in os.listdir(os.path.join(root,'drills','nagare')) if f.endswith('.txt')}
def tsunagi():
    """drills/tsunagi.txt（つながる組）を {時代:{ステージ名:[[問題,引き,問題,…],…]}} にする"""
    T={}; e=s=None
    for l in open(os.path.join(root,'drills','tsunagi.txt'),encoding='utf-8'):
        l=l.strip()
        if l.startswith('# '): continue
        if l.startswith('== '): e=T.setdefault(l[3:],{}); continue
        if l.startswith('## '): s=e.setdefault(l[3:],[[]]); continue
        if not l:
            if s and s[-1]: s.append([])
            continue
        s[-1].append(l[2:] if l.startswith('→ ') else l)
    return T
TSUNAGI=tsunagi()
def chain(eid,stages):
    """ステージに chain:[{"g":[問題の番号…],"n":[引きの一文…]}…] をつける"""
    T=TSUNAGI.get(eid,{}); names=[s['name'] for s in stages]
    for nm in T:
        if nm not in names: raise SystemExit(f"tsunagi.txt：{eid} に「{nm}」がない")
    for s in stages:
        out=[]; seen=set()
        for grp in [g for g in T.get(s['name'],[]) if g]:
            g=[]
            for key in grp[::2]:
                hit=[i for i,q in enumerate(s['qs']) if (q['opts'][q['ans']]==key if s['type']=='pick' else q['ans'][0]==key if s['type']=='type' else q['q'].startswith(key))]
                if len(hit)!=1 or hit[0] in seen: raise SystemExit(f"tsunagi.txt：{eid}「{s['name']}」の「{key}」が{len(hit)}問に当てはまる（または2回目）")
                g.append(hit[0]); seen.add(hit[0])
            if len(grp)%2==0 or len(g)<2: raise SystemExit(f"tsunagi.txt：{eid}「{s['name']}」の組の形がおかしい：{grp[0]}")
            out.append({"g":g,"n":grp[1::2]})
        if out: s['chain']=out
out={}
for eid,ename,esub in ERAS:
    rnd=random.Random(eid)
    words=[g for g in G if g['e']==eid]
    stages=[]; cats=[]
    for cid,cname,icon in CAT:
        ws=[g for g in words if g['c']==cid]
        if eid=='bakumatsu' and cid=='gaikou': ws=ws+[g for g in G if g['e']=='edo2' and g['c']=='gaikou']   # 開国より前の外交も、まとめ直しで出す
        if len(ws)<1: continue
        pool=[x for x in words]
        qs=[]; ts=[]
        for g in ws:
            if base(g['w']) in NOTERM: continue
            ds=same_kind(g,ws,words,rnd,3)
            if len(ds)<2: continue   # 前の時代の言葉だけで3つそろわないときは3択
            opts=[base(g['w'])]+[base(x['w']) for x in ds]
            if base(g['w']) in SOROE: opts=opts[:1]+SOROE[base(g['w'])].split()
            cl=clue(g)
            if not cl: continue
            lk=leaks(cl[1],base(g['w']),opts[1:])
            if lk: LEAKS.append(f"{eid} {cname} {base(g['w'])} {lk} 説明：{cl[1][:40]}")
            kk=kikikata(base(g['w']),g['k'],opts) if cl[0]=='desc' else ""
            qtxt=("この説明にあてはまる言葉は？　"+cl[1]) if cl[0]=='desc' else ("（　　　）にあてはまる言葉は？　"+cl[1])
            if base(g['w']) not in NOPICK and g['w'] not in NOANS and base(g['w']) not in NOANS: qs.append({"q":qtxt,"opts":opts,"ans":0,"k":kk,"exp":base(g['w'])+("" if (cl[0]=='desc' and cl[1]==g['d'] and g.get('x')) else "："+g['d'])+("<br>💡"+xs(g['x']) if g.get('x') else "")+hk(g['w'])})
            kana=[g['r'].replace('・','')]
            # 空欄は言葉全体（「＿＿」）、正解も言葉全体。前は「＿＿事件」と出して「足尾鉱毒事件／足尾鉱毒」の両方を正解にしていたが、空欄と正解がずれるのでやめた（2026-12-20 木野さん）
            w0=base(g['w']); ans=[w0]; kn=list(kana)
            for a1,k1 in ALT.get(w0,[])+(ALT.get(g['w'],[]) if g['w']!=w0 else []):
                ans=ans+[a1]; kn=kn+[k1]
            if cl[0]=='desc': cz=cl[1]+"<br>👉 答え：＿＿"
            else: cz=cl[1].replace('（　　　）','＿＿')
            if g['w'] not in NOANS and base(g['w']) not in NOANS and base(g['w']) not in NOTYPE: ts.append({"cloze":cz,"ans":ans,"kana":kn,"choices":opts,"k":kk,"exp":w0+("<br>💡"+xs(g['x']) if g.get('x') else "")+hk(g['w'])})
        rnd.shuffle(qs); rnd.shuffle(ts)
        # 🔥難問にだけ出す言葉は、まぜたあとで外す（ほかの問題の作り方・順番を変えないため）
        qs=[q for q in qs if q['opts'][q['ans']] not in NANMONW]; ts=[q for q in ts if q['ans'][0] not in NANMONW]
        # えらぶ15問・書く10問まで。どちらかに入った言葉は、もう一方の形も後ろに足す（話の流れで「えらぶ→次からは書く」にするため。前からある問題の番号は変わらない。2026-12-23）
        _w=lambda q:q["opts"][q["ans"]] if "opts" in q else q["ans"][0]
        has={_w(q) for q in qs[:15]}|{_w(q) for q in ts[:10]}|NAGAREW.get(eid,set())   # 話の流れで使う言葉（drills/nagare/）も足す
        SPARE.setdefault(eid,[]).extend((_w(q),q['q']) for q in qs if _w(q) not in has)
        qs=qs[:15]+[q for q in qs[15:] if _w(q) in has]; ts=ts[:10]+[q for q in ts[10:] if _w(q) in has]
        n1=f"{cname}のことば①（説明→言葉）"; n2=f"{cname}のことば②（書いてみよう）"
        if qs:
            stages.append({"type":"pick","name":n1,"intro":f"{ename}の{cname}の言葉。説明を読んで、答えをえらぼう。","ask":"あてはまる言葉は？","qs":qs})
            stages.append({"type":"type","name":n2,"intro":f"{ename}の{cname}の言葉を漢字で書けるかな？ひらがなで読みが合っていたら教えてくれるよ。","q":"説明を読んで、＿＿に入る言葉を書こう","qs":ts})
            cats+= [[n1,cid],[n2,cid]]
        # 言葉が少ない分野は、同じ時代のほかの分野の言葉もまぜて正誤問題をつくる（分野がすこし重なってもよい）
        TFMIN=6   # 5語だけだと正誤が2問だけになるので、6語未満はほかの分野もまぜる（2026-12-21）
        tws=ws if len(ws)>=TFMIN else ws+[x for x in words if x not in ws]
        tq=tfq(tws,rnd,ERA_LABEL.get(eid,ename+"時代")+("の"+CTOPIC.get(cid,cname) if len(ws)>=TFMIN else ""))
        if len(tq)>=2:
            n3=f"{cname}のことば③（正誤問題）" if len(ws)>=TFMIN else f"{cname}とほかの分野のことば（正誤問題）"   # 言葉が少なく他の分野をまぜたときは、名前でそれとわかるように
            stages.append({"type":"tf","name":n3,"intro":f"{ename}{'の'+cname if len(ws)>=TFMIN else ''}の言葉と説明の組み合わせ。正しい？まちがい？「1つ」「2つ」「すべて」「誤っているもの」をよく読もう。","qs":tq})
            cats.append([n3,cid])
    # 地名・地図（drills/maps.json → tools/mkmap.py が maps.js を書く）
    MJ=json.load(open(os.path.join(root,'drills','maps.json'),encoding='utf-8'))
    if eid in MJ:
        mq=[dict({a:b for a,b in q.items() if a!='map'},v="%s_%d"%(eid,q.get('map',k))) for k,m in enumerate(MJ[eid]) for q in m['qs']]
        nm="地図でさがせ！"
        npf=sum(1 for q in mq if MJ[eid][int(q["v"].split("_")[1])]["base"].endswith("_pf")); tap="都道府県" if npf==len(mq) else "●や都道府県" if npf else "●"
        stages.append({"type":"map","name":nm,"intro":f"{ename}の地名を、地図の上でさがそう。{tap}をタップして答えてね。","qs":mq})
        cats.append([nm,"chimei"])
    # 手作りの問題（drills/extra/<時代>.json）を、その分野のあとに足す
    xp=os.path.join(root,'drills','extra',eid+'.json')
    XCRED=[]
    if os.path.exists(xp):
        X=json.load(open(xp,encoding='utf-8'))
        for X1 in (X if isinstance(X,list) else [X]):
            T=X1.get('type','tf')   # 🔥難問の記述は type（2026-12-21）
            if T=='tf':
                for q in X1['qs']:
                    if 'opts' in q: xwhy(q)
            stages.append(dict({"type":T,"name":X1['name'],"intro":X1['intro'],"qs":X1['qs']},**({"q":X1['q']} if X1.get('q') else {}),**({"relay":True} if X1.get('relay') else {}),**({"_sec":X1["rec"]} if X1.get("rec") else {})))
            cats.append([X1['name'],X1['cat']])
            XCRED+=[q['credit'] for q in X1['qs'] if q.get('credit') and q['credit'] not in XCRED]
    if not stages: continue
    chain(eid,stages)
    flow=nagare(eid,stages,cats)
    for s_ in stages:
        if s_['type']=='tf':
            for q in s_['qs']: hitokoto.add(eid,q)   # 1回目にまちがえたときのひとこと
        if s_['type'] in ('pick','type','tf'):
            for q in s_['qs']: hitokoto.pick(eid,q,look)
    marker(eid,stages,flow)
    title=f"{ename} 分野別ドリル"
    APP={"id":"drill-"+eid,"icon":"📝","title":title,"sub":(esub or ename)+"<br>政治・社会と経済・文化・外交の言葉を、分野ごとに練習しよう",
         "host":{"face":"🦉","name":"ドリルの先生","say":"分野ごとに言葉を練習するよ。説明を読んで、どの言葉か考えよう！"},
         "ranks":[{"min":95,"name":"ことば博士","face":"🎓","msg":"ほぼ完ぺき！"},{"min":80,"name":"老中級","face":"🎖️","msg":"まちがえたところだけ見直そう。"},{"min":60,"name":"見習い役人","face":"📜","msg":"いい調子。📖の辞書で説明を読み直そう。"},{"min":0,"name":"寺子屋の子","face":"🌱","msg":"ここから！まちがえたステージをもう一度。"}],
         "stages":stages,"credits":["地図：地球地図日本（国土地理院）の都道府県境データ（dataofjapan/land）と、Natural Earth の陸地・湖のデータをもとに作成"]+XCRED}
    if flow: APP["flow"]=flow
    html=tpl.replace('__TITLE__',title).replace('__ID__','drill-'+eid).replace('__APP__',json.dumps(APP,ensure_ascii=False,indent=0))
    open(os.path.join(root,f'drill-{eid}.html'),'w',encoding='utf-8').write(nw(html))
    out[f'drill-{eid}.html']={"era":eid,"name":ename,"title":title,"cats":cats,"n":sum(len(s['qs']) for s in stages)}
    if flow: out[f'drill-{eid}.html']["flow"]=[[f.get("keep") or f["name"],f.get("icon",""),len(f["src"]) if "src" in f else 0] for f in flow]
hitokoto.games(root,look)
hitokoto.check()
# 総合テストで「えらんだ時代だけ」から選択肢を作り直すための表
KD={base(g['w']):g['k'] for g in G if base(g['w']) not in NOTERM}
REL=[[a,x] for a,v in HIER.items() for x in v.split()]
open(os.path.join(root,'kinds.js'),'w',encoding='utf-8').write('/* drills/build.py が書く：言葉の種類と上下関係 */\nwindow.DKIND='+json.dumps(KD,ensure_ascii=False)+';\nwindow.DREL='+json.dumps(REL,ensure_ascii=False)+';\n')
json.dump(out,open(os.path.join(root,'drills','index.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
for k,v in out.items(): print(k,v['n'],len(v['cats']))
if LEAKS:
    print("\n⚠ 説明に答えの一部・略称が入っている問題（drills/qtext.txt で書きかえる）:",len(LEAKS))
    for x in LEAKS: print("  ",x)
for e,L in NOKORI.items():
    if '-v' in __import__('sys').argv: print("\n["+e+"] 話の流れに入れていない問題",len(L)); [print("  ",a,"／",b) for a,b in L]
if KERR: raise SystemExit("\n".join(KERR))
if '-s' in __import__('sys').argv: json.dump(SPARE,open('/tmp/spare.json','w'),ensure_ascii=False)
