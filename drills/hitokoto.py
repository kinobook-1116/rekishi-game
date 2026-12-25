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
KOTOBA={}   # 言葉をえらぶ4択のひとこと（辞書にない言葉）
for _l in open(os.path.join(_here,'hitokoto-kotoba.txt'),encoding='utf-8'):
    _l=_l.strip()
    if _l and _l[0]!='#': _k,_v=_l.split('|'); KOTOBA[_k]=_v
_strip=lambda s:re.sub(r'<[^>]+>','',str(s))
NEG=re.compile('誤っているもの|まちがっているもの')
NEGP=re.compile('まちがっている|誤っている|正しくない')
def yo_end(s):
    """最後の文だけ「〜だよ。」にする。（ ）で終わる文は、その前につける"""
    m=re.match(r'^(.*?)(（[^（）]*）)?。?$',s,re.S); a,b=m.group(1),m.group(2) or ''
    if re.search(r'(よ|！|？)$',a): return a+b+('' if a[-1] in '！？' else '。')
    # 動詞・形容詞・「た」「ない」で終わる文は「よ」、名詞で終わる文は「だよ」
    v=re.search(r'(た|だ|ない|いる|ある|あたる|残る|れる|せる|った|んだ|ぶ|む|う|く|す|つ|ぬ|大きい|多い|少ない|近い|遠い)$',a) or re.search(r'(がえ|まも|つく|ふえ|へ|とど|かわ|する|え|め|べ|け|げ|て|ね|じ|ち|み|り|き|ぎ|び)る$',a)
    return a+('よ' if v and not a.endswith(('みつ','いくつ','一つ','しかた','残るかす')) else 'だよ')+b+'。'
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
def leak(ans,s,w=''):
    """文の中に答えの言葉（「・」で区切った一部もふくむ）が入っているか。えらんだ言葉そのものに入っている分は数えない"""
    s=s.replace(w,'') if w else s
    a=re.sub(r'（[^）]*）','',_strip(ans))
    return any(len(p)>=2 and p in s for p in [a]+re.split('[・／=＝]',a)) if len(a)<=16 else False
def pick(eid,q,look):
    """言葉をえらぶ4択（pick）と「書いてみよう」の4択：えらんだ言葉が何なのかを話す。look(言葉)＝辞書の説明の1文目（なければ None）"""
    if q.get('choices'): opts,ans=q['choices'],0
    elif isinstance(q.get('ans'),int) and len(q.get('opts',[]))>2: opts,ans=q['opts'],q['ans']   # 2択は1回で終わる
    else: return
    qt=_strip(q.get('q') or q.get('cloze') or ''); neg=bool(NEGP.search(qt)); out=[]; a=_strip(opts[ans]); why=q.get('why') or {}
    for j,o in enumerate(opts):
        if j==ans: out.append(''); continue
        t=_strip(o); s=''; w=(why.get(str(j)) or why.get(j)) if isinstance(why,dict) else why[j]
        for f in FIX:
            if f[0]==eid and (f[1][1:]==a if f[1][:1]=='=' else f[1] in qt) and t.startswith(f[2]): s=f[3]; f[4]+=1; break
        if not s and w: s=yo(re.sub('^(これ|それ)は正しい(よ。|（.*）。?|。)','',w),t,neg) or 'これは正しい文だよ。'; s=re.sub('。[^。]*(へ|とともに|も)だよ。$','。',s)
        if not s and neg: s='これは正しい文だよ。'
        if not s: s=KOTOBA.get(t,'')
        if not s:
            d=look(t)
            if d:
                s='「'+t+'」は、'+yo_end(d)
                if leak(a,s,t) and '。' in d[:-1]: s='「'+t+'」は、'+yo_end(d.split('。')[0])   # 答えの言葉が入るときは、はじめの文だけ
        if s and not neg and leak(a,s,t): print('  ！ひとことに答え：',eid,qt[:24],'◎'+a,'|',t,'|',s); s=''
        elif not s and not eid.startswith('g-'): print('  ！ひとことがない：',eid,qt[:24],'◎'+a,'|',t)
        out.append(s)
    if any(out): q['yo']=out
def games(root,look):
    """時代別ゲーム（<id>.html と、その元の apps/<id>.js）の4択に yo:[…] を書きこむ。何度実行しても同じ結果になる"""
    import glob,json
    lit=r'"(?:[^"\\]|\\.)*"'
    arr=r'\[(?:'+lit+r',?)*\]'
    get=lambda k,l:re.search(r'[{,]'+k+r':('+(lit if k in('q','cloze') else arr)+')',l)
    for p in sorted(glob.glob(os.path.join(root,'*.html'))+glob.glob(os.path.join(root,'apps','*.js'))):
        n=os.path.splitext(os.path.basename(p))[0]
        if n.startswith(('drill-','sim-','sougou')): continue
        s=open(p,encoding='utf-8').read()
        if p.endswith('.html') and 'function pPick' not in s: continue
        fx=[f[4] for f in FIX]; L=s.split('\n')
        for i,l in enumerate(L):
            if not re.match(r'\s*\{',l) or not ('opts:[' in l or 'choices:[' in l): continue
            l=re.sub(r',yo:'+arr,'',l); q={}
            for k in('q','cloze','opts','choices'):
                m=get(k,l)
                if m: q[k]=json.loads(m.group(1))
            m=re.search(r'[\],]ans:(\d+)',l)
            if m: q['ans']=int(m.group(1))
            m=re.search(r',why:(\{.*?\})(?=[,}])',l)
            if m: q['why']={a or b:json.loads(c) for a,b,c in re.findall(r'(?:(\d+)|"(\d+)"):('+lit+')',m.group(1))}
            pick('g-'+n,q,look)
            if q.get('yo'):
                m=get('choices' if q.get('choices') else 'opts',l)
                l=l[:m.end()]+',yo:'+json.dumps(q['yo'],ensure_ascii=False,separators=(',',':'))+l[m.end():]
            L[i]=l
        t='\n'.join(L)
        if t!=s: open(p,'w',encoding='utf-8').write(t)
def check():
    for f in FIX:
        if not f[4]: print('  ！hitokoto.txt の行が使われていない：','|'.join(f[:3]))
