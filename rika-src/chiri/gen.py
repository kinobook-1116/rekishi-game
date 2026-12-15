# 地理の問題の元（qs.txt＝基本編、chihou.txt＝地方のすがた）から data.js を作る。
#   python3 rika-src/chiri/gen.py && python3 rika-src/build.py chiri chihou
# 書き方（1行1問）:
#   @番号|単元名|説明                              … 単元のはじまり
#   q 問題文 = 正解 / 誤答 / 誤答 / 誤答 ; 💡説明 ; 図   … 4択（図は jp:… 。figs.js を見る）
#   tf 問題文 ; 💡説明   のあとに  + 正しい文 / - 誤った文 を1行ずつ   … 正誤（正しいものを全部えらぶ）
# 問題文に正解だけにある語が入っていたら警告する（作問ルール：答えの一部を問題文に書かない）
import json,os,re,sys
R=os.path.dirname(os.path.abspath(__file__))
def parse(fn):
    QS=[];cur=None;last=None;warn=[]
    for ln,raw in enumerate(open(os.path.join(R,fn),encoding='utf8'),1):
        s=raw.rstrip('\n')
        if not s.strip() or s.lstrip().startswith('//'): continue
        if s.startswith('@'):
            n,t,d=s[1:].split('|'); cur={'n':int(n),'t':t.strip(),'d':d.strip(),'qs':[]}; QS.append(cur); continue
        if s.startswith('q '):
            parts=[x.strip() for x in s[2:].split(' ; ')]
            qa=parts[0]; q,ans=qa.split(' = ',1); opts=[x.strip() for x in ans.split(' / ')]
            o={'q':q.strip(),'a':opts[0],'w':opts[1:]}
            if len(parts)>1 and parts[1]: o['y']=parts[1]
            if len(parts)>2 and parts[2]: o['fig']=parts[2]
            if len(set(opts))!=len(opts) or len(opts)<2: warn.append('%s:%d 選択肢がおかしい %s'%(fn,ln,opts))
            # 共通の語尾をのぞいた「正解だけの部分」が問題文にあるか
            core=opts[0]
            for suf in sorted({x[-k:] for x in opts for k in range(1,4) if len(x)>k},key=len,reverse=True):
                if all(x.endswith(suf) for x in opts): core=opts[0][:-len(suf)]; break
            if len(core)>=2 and core in o['q'] and not any(core in w for w in opts[1:]) and not any(w in o['q'] for w in opts[1:]): warn.append('%s:%d 問題文に答え「%s」: %s'%(fn,ln,core,o['q']))
            cur['qs'].append(o); last=o; continue
        if s.startswith('tf '):
            parts=[x.strip() for x in s[3:].split(' ; ')]
            o={'tf':1,'q':parts[0],'o':[]}
            if len(parts)>1 and parts[1]: o['y']=parts[1]
            cur['qs'].append(o); last=o; continue
        if s[:2] in ('+ ','- ') and last and last.get('tf'):
            last['o'].append([s[2:].strip(),1 if s[0]=='+' else 0]); continue
        warn.append('%s:%d 読めない行: %s'%(fn,ln,s))
    # 同じ文の問題（地図の（ア）は？など）は、記録用の k に答えを足して区別する（game.js・hubkit.js は k||q を使う）
    for Q in QS:
        cnt={}
        for q in Q['qs']: cnt[q['q']]=cnt.get(q['q'],0)+1
        seen=set()
        for q in Q['qs']:
            if cnt[q['q']]>1: q['k']=q['q']+'〔'+(q.get('a') or '')+'〕'
            k=q.get('k',q['q'])
            if k in seen: warn.append('同じ問題: %s'%(k,))
            seen.add(k)
            if q.get('tf') and not any(x[1] for x in q['o']): warn.append('正しい文がない: '+q['q'])
    return QS,warn
def write(fn,out,head):
    QS,warn=parse(fn)
    for w in warn: print('⚠',w)
    js='/* '+head+'\n   gen.py が '+fn+' から作る。直すときは '+fn+' を直して gen.py → build.py */\nwindow.QUESTS = '+json.dumps(QS,ensure_ascii=False,indent=0).replace('\n','')+';\n'
    js=js.replace('{"n"','\n{"n"').replace('{"q"','\n {"q"').replace('{"tf"','\n {"tf"')
    os.makedirs(os.path.join(R,'..',out),exist_ok=True)
    open(os.path.join(R,'..',out,'data.js'),'w',encoding='utf8').write(js)
    print(out,len(QS),'単元',sum(len(Q['qs']) for Q in QS),'問')
    return len(warn)
w=write('qs.txt','chiri','社会・地理「日本の地理」の問題（教材：日本の地理 基本編の本文・要点チェックとその解答）')
if os.path.exists(os.path.join(R,'chihou.txt')):
    w+=write('chihou.txt','chihou','社会・地理「地方のすがた」の問題（教材：発展編 地方のすがた の白地図と解答）')
    import shutil; shutil.copy(os.path.join(R,'figs.js'),os.path.join(R,'..','chihou','figs.js'))
sys.exit(1 if w and '--strict' in sys.argv else 0)
