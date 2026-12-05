"""言葉の種類（人物・場所・できごと・しくみ・もの・その他）を説明の文末から決める。
   上書きは drills/kind_fix.txt（言葉|種類）"""
import re,os
P="人物 人 僧 高僧 天皇 上皇 法皇 皇帝 女王 大王 王 将軍 執権 武将 大名 武士 商人 農民 女性 作家 画家 浮世絵師 歌人 俳人 医学者 医者 学者 政治家 首相 司令官 指導者 仏師 御家人 子 妻 弟 子孫 一人 老中 大臣 外務大臣 兵士 役人 貴族 豪族 一族 皇子 思想家 学者 宣教師 実業家 軍人 運動家 詩人 科学者 細菌学者 小説家 文学者 音楽家 彫刻家 絵師 国学者 蘭学者 測量家 藩主 出身 総理大臣 天皇の弟 母 娘 息子 父 兄 姉".split()
PL="国 小国 都 都市 町 城 寺 遺跡 古墳 島 港 地 地方 県 山 川 湾 半島 貝塚 集落 墓 市 宮 神社 屋敷 別荘 阿弥陀堂 国分寺 倉庫 宝物庫 窓口 航路 道 関所 宿場 銀山 鉱山 炭鉱 製鉄所 工場 製糸場 王朝 帝国 地域 植民地 租借地 大陸 府 藩 門".split()
EV="戦い 戦争 乱 変 役 事件 一揆 反乱 戦乱 改革 運動 打ちこわし できごと 出来事 合戦 襲来 出兵 朝鮮出兵 侵略 政変 革命 暴動 騒動 恐慌 不景気 好景気 景気 ききん 開国 来航 遠征 会議 選挙 宣言 独立 統一 併合 撤兵".split()
SY="法律 法令 法 きまり 制度 しくみ 役職 役所 税 政策 条約 和親条約 修好通商条約 憲法 組織 同盟 政治 政党 権利 方針 基本方針 組合 団体 国際機関 政府 幕府 貿易 関係 体制 令 身分 証明書 札 印 金 銅銭 貨幣 通貨 方法".split()
OB="土器 石器 青銅器 鉄器 道具 農具 肥料 歌集 和歌集 歴史書 物語 随筆 絵 絵巻 仏像 彫刻 書物 本 文字 人形 土製品 石碑 船 建物 寺院 像 鏡 剣 文書 書類 記録 地図 新聞 雑誌 辞書 小説 作品 劇 芸能 文化 宗教 仏教 学問 教え 工業 産業 作物 品".split()
def strip_paren(s): return re.sub(r'（[^）]*）$','',s.strip())
def head(d):
    m=re.match(r'(.+?)。',d); f=m.group(1) if m else d
    return strip_paren(f)
FIX={}
fp=os.path.join(os.path.dirname(__file__),'kind_fix.txt')
if os.path.exists(fp):
    for line in open(fp,encoding='utf-8'):
        line=line.strip()
        if line and not line.startswith('#') and '|' in line:
            w,k=line.split('|',1); FIX[w.strip()]=k.strip()
REL="儒教 仏教 天台宗 真言宗 浄土教 鎌倉仏教 禅宗 キリスト教 儒学 国学 蘭学 朱子学 浄土宗 浄土真宗 時宗 法華宗 臨済宗 曹洞宗 民本主義 資本主義 軍国主義 社会主義 平和主義 国民主権 基本的人権の尊重".split()
WORK="漢書地理志 後漢書東夷伝 魏志倭人伝 古事記 日本書紀 風土記 万葉集 古今和歌集 竹取物語 源氏物語 枕草子 新古今和歌集 徒然草 御伽草子 解体新書 学問のすゝめ 平家物語 金剛力士像 大和絵 水墨画 障壁画 浮世絵 貧窮問答歌 二条河原落書 能 狂言 歌舞伎 人形浄瑠璃 連歌 狂歌 川柳 好太王の碑 土佐日記 往生要集 東海道中膝栗毛 富嶽三十六景 東海道五十三次 青鞜 ラジオ放送 墨ぬり教科書 教育勅語 五日市憲法".split()
PARENT={}
for _k in "国 遺跡の種類 町の種類 遺跡・古墳 寺社 城・屋敷 施設 都 町 道・航路 藩・領地 地名".split(): PARENT[_k]="場所"
for _k in "法令 貿易 税・土地 制度・しくみ".split(): PARENT[_k]="法・制度"
for _k in "戦い・乱 事件 運動 改革 政策".split(): PARENT[_k]="できごと"
PARENT["一族"]="人物"
for _k in "儒学の学派 学問 宗教 宗派 仏教の系統 時代の仏教".split(): PARENT[_k]="考え・主義"
def parent(k): return PARENT.get(k,k)
FINAL={"ソ連の解体":"できごと","天皇の人間宣言":"できごと","全国統一":"できごと"}
def kind(g):
    if g['w'] in FINAL: return FINAL[g['w']]
    k=kind0(g)
    if k=="法・制度":
        w=re.sub(r'（[^）]*）$','',g['w'])
        if w in ("租","調","庸","雑徭","口分田","荘園","不輸の権","不入の権","条里制","地租改正","農地改革","公地公民","上米の制"): return "税・土地"
        if re.search(r'貿易$',w) or w=="鎖国": return "貿易"
        if re.search(r'(法|令|律令|式目|法度|定書|詔|憲法|十七条|御誓文|掲示|勅語)$',w) and w not in ("欽定憲法",): return "法令"
        return "制度・しくみ"
    w=re.sub(r'（[^）]*）$','',g['w'])
    if w in ("蘇我氏","藤原氏","奥州藤原氏"): return "一族"
    if k=="できごと":
        if re.search(r'(事件|獄|騒動|大火|震災)$',w): return "事件"
        if re.search(r'(運動|デモクラシー|闘争|争議|一揆|打ちこわし|ええじゃないか|米騒動)$',w): return "運動" if not re.search(r'一揆$',w) else "戦い・乱"
        if re.search(r'(戦い|戦争|の役|乱|変|陣|事変|海戦|戦|出兵|侵略|攻撃|焼き打ち|元寇|大戦|反乱|参戦|空襲)$',w): return "戦い・乱"
        if re.search(r'(改革|改新|維新)$',w): return "改革"
        if re.search(r'(奉還|置県|改正|解体|開化|検地|刀狩|禁止|大号令|宣言|分離)$',w): return "政策"
        if re.search(r'(干渉|併合|統一|返還|占領|脱退|撤兵)$',w): return "できごと"
        return k
    if k!="場所": return k
    w=re.sub(r'（[^）]*）$','',g['w']); f=head(g['d'])
    if w in ("唐","宋","元","明","清","高麗","百済","朝鮮","倭","くに","満州") or re.search(r'(国|王朝|国家|諸国)$',f) or re.search(r'(国|民国|共和国)$',w): return "国"
    if w in ("古墳","前方後円墳","貝塚","環濠集落"): return "遺跡の種類"
    if re.search(r'(遺跡|古墳|墳|貝塚|集落)$',w): return "遺跡・古墳"
    if re.search(r'(寺|神社|堂|門|院)$',w) or w in ("正倉院",): return "寺社"
    if re.search(r'(城|郭|御所|閣)$',w): return "城・屋敷"
    if w in ("駅","石塁","信玄堤","関所","藩校","官営工場","八幡製鉄所","蔵屋敷","塩田"): return "施設"
    if w in ("藤原京","平城京","平安京"): return "都"
    if w in ("門前町","港町","城下町","宿場町","自治都市"): return "町の種類"
    if re.search(r'(町|都市)$',w) or w in ("三都","居留地","闇市","出島"): return "町"
    if re.search(r'(街道|航路|切通し)$',w) or w in ("東海道",): return "道・航路"
    if re.search(r'藩$',w) or w in ("幕領",): return "藩・領地"
    return "地名"
def kind0(g):
    if g['w'] in FIX: return FIX[g['w']]
    w=re.sub(r'（[^）]*）$','',g['w'])
    if w.endswith('時代') or w in ('元禄時代',): return "時代"
    if w.endswith('文化'): return "文化"
    if w in ("儒学","国学","蘭学"): return "学問"
    if w in ("朱子学",): return "儒学の学派"
    if w in ("天台宗","真言宗"): return "宗派"
    if w in ("禅宗","浄土教"): return "仏教の系統"
    if w in ("鎌倉仏教",): return "時代の仏教"
    if w in REL and not re.search(r'(主義|主権|尊重)$',w): return "宗教"
    if w in REL: return "考え・主義"
    if w in WORK: return "作品・芸能"
    if re.search(r'(条約|条規|同盟|声明|共同宣言|ポツダム宣言|二十一か条の要求)$',w): return "条約・外交"
    f=head(g['d'])
    if re.search(r'(こと|ことば)$',f): return "できごと"
    for name,L in (("人物",P),("できごと",EV),("場所",PL),("法・制度",SY),("もの",OB)):
        for x in sorted(L,key=len,reverse=True):
            if f.endswith(x): return name
    if re.search(r'(天皇|上皇|将軍)$',g['w']): return "人物"
    return "もの"
