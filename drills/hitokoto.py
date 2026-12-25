"""正誤問題（tf）で1回目にまちがえたとき、えらんだ選択肢について出すひとこと（q.yo）を作る。
   もとは答えのあとに出る説明（q.why）。話し言葉にし、答えがわかってしまうものは hitokoto.txt の文を使う"""
import os,re
_here=os.path.dirname(os.path.abspath(__file__))
YEAR={}; FIX=[]
for _l in open(os.path.join(_here,'hitokoto.txt'),encoding='utf-8'):
    _l=_l.strip()
    if not _l or _l[0]=='#': continue
    _p=_l.split('|')
    if len(_p)==2: YEAR[_p[0]]=_p[1]
    else: FIX.append([*_p,0])
_strip=lambda s:re.sub(r'<[^>]+>','',str(s))
NEG=re.compile('誤っているもの|まちがっているもの')
def yo_end(s):
    """最後の文だけ「〜だよ。」にする。（ ）で終わる文は、その前につける"""
    m=re.match(r'^(.*?)(（[^（）]*）)?。?$',s,re.S); a,b=m.group(1),m.group(2) or ''
    if re.search(r'(よ|！|？)$',a): return a+b+('' if a[-1] in '！？' else '。')
    # 動詞・形容詞・「た」「ない」で終わる文は「よ」、名詞で終わる文は「だよ」
    v=re.search(r'(た|だ|ない|いる|ある|あたる|残る|れる|せる|った|んだ|ぶ|む|う|く|す|つ|ぬ|大きい|多い|少ない|近い|遠い)$',a) or re.search(r'(がえ|まも|つく|ふえ|へ|とど|かわ|する|え|め|べ|け|げ|て|ね|じ|ち|み|り|き|ぎ|び)る$',a)
    return a+('よ' if v and not a.endswith(('みつ','いくつ')) else 'だよ')+b+'。'
def yo(w,opt,neg):
    w=_strip(w).strip()
    m=re.match(r'^[⭕❌]?\s*',w); ok=w.startswith('⭕'); w=w[m.end():]
    if not w: return ''
    if neg or ok or re.match('正しい。|正しい組み合わせ。',w):   # 誤っているものをさがす問題で、正しい文をえらんだとき
        w=re.sub(r'^(正しい組み合わせ|正しい)。','',w).replace('（正しい文）','')
        return 'これは正しい文だよ。'+(yo_end(w) if w else '')
    m=re.match(r'^この説明は(「.+?」)のこと。(.*)$',w,re.S)
    if m: return 'それは'+m.group(1)+'の説明だよ。'+(yo_end(m.group(2)) if m.group(2) else '')
    if w.startswith('逆。'): w='逆だよ。'+w[2:]
    elif re.match(r'^[^。、は]{2,16}のこと。',w): w='それは'+w
    elif len(opt)<=16 and '―' not in opt and '＝' not in opt and not re.match(r'^(それ|これ)|^[^。、]{1,24}[はも]|^逆|^民主化',w) and not re.search('ではない|なく',w.split('。')[0]):
        w='「'+opt+'」は、'+w
    return yo_end(w)
def add(eid,q):
    if 'opts' not in q or q.get('m') or q.get('choices') or not isinstance(q.get('ans'),list): return
    neg=bool(NEG.search(q['q'])); out=[]
    for j,o in enumerate(q['opts']):
        if j in q['ans']: out.append(''); continue
        t=_strip(o); s=YEAR.get(t,'')
        for f in FIX:
            if f[0]==eid and f[1] in _strip(q['q']) and t.startswith(f[2]): s=f[3]; f[4]+=1; break
        s=s or yo((q.get('why') or ['']*9)[j],t,neg)
        for a in q['ans']:   # 答えの言葉が入っていたら知らせる（hitokoto.txt に書く）
            c=_strip(q['opts'][a]); m=re.match('^「(.+?)」は',c); k=m.group(1) if m else c
            if not neg and len(k)<=14 and k in s.replace(t,''): print('  ！ひとことに答え：',eid,_strip(q['q'])[:30],'|',t[:20],'|',s)
        if not s: print('  ！ひとことがない：',eid,_strip(q['q'])[:30],'|',t[:20])
        out.append(s)
    q['yo']=out
def check():
    for f in FIX:
        if not f[4]: print('  ！hitokoto.txt の行が使われていない：','|'.join(f[:3]))
