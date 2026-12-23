"""飛鳥のドリルを15→6ステージにまとめた見本（mihon-asuka.html）を書く。2026-12-23 木野さんに見てもらう用。
本番の drill-asuka.html を先に作っておく（drills/build.py）。ホームからはリンクしない。
・言葉の問題は「①えらぶ」と「②書く」を1つにまとめ、①を1回目で正解したことがあれば、次からは書く
・問題ごとに元のステージ名（_sec）を持ち、記録の key は本番と同じ → 本番に入れるときも、これまでの正答率が続く
・見本では localStorage を見本だけの入れ物にすりかえ、回答ログも送らない"""
import json,os,re
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd=lambda *p:open(os.path.join(root,*p),encoding='utf-8').read()
html=rd('drill-asuka.html')
i=html.index('const APP = ')+len('const APP = '); APP,n=json.JSONDecoder().raw_decode(html[i:])
ST={s['name']:s for s in APP['stages']}
KANA={}
for f in sorted(os.listdir(os.path.join(root,'glossary'))):
    if f.endswith('.txt'):
        for l in rd('glossary',f).splitlines():
            c=l.split('|')
            if len(c)>3: KANA.setdefault(c[0],c[1])
TAG={'seiji':'🏯 政治','keizai':'🌾 社会・経済','bunka':'🎨 文化','gaikou':'🌏 外交'}
SEC={'seiji':'政治のことば','bunka':'文化のことば','gaikou':'外交のことば'}
P={};T={}
for c,s in SEC.items():
    for q in ST[s+'①（説明→言葉）']['qs']: P[q['opts'][q['ans']]]=(c,q)
    for q in ST[s+'②（書いてみよう）']['qs']: T[q['ans'][0]]=(c,q)
def W(w):
    c=(P.get(w) or T[w])[0]; p=P.get(w); t=T.get(w)
    if p and not t:
        q=p[1]; t=(c,{"cloze":q['q'].replace('この説明にあてはまる言葉は？　','')+'<br>👉 答え：＿＿',"ans":[w],"kana":[KANA[w]],"choices":q['opts'],"exp":q['exp']})
    if t and not p:
        q=t[1]; p=(c,{"q":'この説明にあてはまる言葉は？　'+q['cloze'].split('<br>👉')[0],"opts":q['choices'],"ans":0,"exp":q['exp']})
    return {"w":w,"c":c,"pick":dict(p[1],_t='pick',_sec=SEC[c]+'①（説明→言葉）'),"type":dict(t[1],_t='type',_sec=SEC[c]+'②（書いてみよう）')}
def H(c,sec,head):
    h=[q for q in ST[sec]['qs'] if q['q'].startswith(head)]; assert len(h)==1,head
    return {"c":c,"one":dict(h[0],_t='tf',_sec=sec)}
KZ='社会・経済④（飛鳥のくらしと土地）'; TN='時代をつなげて考えよう'; TS='年とできごと'
HAKUHO={"c":"bunka","one":{"_t":"tf","_sec":"文化のことば③（まとめ直し）","q":"藤原京がつくられたころに栄えた、白鳳文化の説明として正しいものを1つえらぼう",
 "opts":["天皇中心の国づくりが進む中で、唐のはじめごろの影響を受けた","聖徳太子や蘇我氏が寺を建て、日本で最初の仏教文化が生まれた","豪族の大きな墓のまわりに、人や馬の形の埴輪がならべられた","朝鮮半島から移り住んだ人々が、須恵器の焼き方を伝えた"],"ans":[0],
 "exp":"白鳳文化は、天武天皇・持統天皇のころの、明るく若々しい文化。前の飛鳥文化は、聖徳太子のころの日本で最初の仏教文化。どちらも仏教の影響が強いので、「だれのころか」で見分けよう。",
 "why":["⭕ 壬申の乱のあと、天武・持統天皇のもとで栄えた。","❌ これは飛鳥文化。白鳳文化より前の、聖徳太子のころ。","❌ これは古墳時代。寺が建てられる前のこと。","❌ これも古墳時代の、渡来人の話。"]}}
S1=("仏教と聖徳太子","🙏","仏教をめぐる争いから、聖徳太子の国づくりへ。「この後どうなる？」と考えながら進もう！",[
 (W('仏教'),"この教えが日本に正式に伝わったのは、いつごろ？"),
 (H('bunka',TS,'百済から'),"受け入れをめぐって、豪族が争いはじめる。勝って力をのばしたのは？"),
 (W('蘇我氏'),"この一族が力をのばしたころ、日本で初めて女性が天皇になった。だれ？"),
 (W('推古天皇'),"この天皇を助けて政治を動かす役目がおかれた。何という？"),
 (W('摂政'),"この役目につき、蘇我馬子と力を合わせた皇族は？"),
 (W('聖徳太子'),"争ってばかりの豪族たちに、太子は何を示した？"),
 (W('憲法十七条'),"国の中をまとめた太子は、海の向こうに目を向ける。そのころの中国の王朝は？"),
 (W('隋'),"この強い国へ、海をわたって太子の手紙をとどけたのはだれ？"),
 (W('小野妹子'),"皇帝を怒らせた、その手紙を何という？"),
 (W('国書'),"学んできた仏教が、日本の中でも広まっていく。すると、何が変わった？"),
 (H('bunka',KZ,'仏教が広まったことで'),"太子も、斑鳩に寺を建てた。何という寺？"),
 (W('法隆寺'),"寺や仏像を中心に、新しい文化が花開く。どんな文化だった？"),
 (H('bunka',TN,'飛鳥文化の特色'),"")])
S2=("大化の改新と白村江の戦い","⚔️","豪族の国から、天皇中心の国へ。ところが、海の向こうで大事件がおこる！",[
 (H('keizai',KZ,'大化の改新より前の'),"その豪族の中でも、蘇我氏が天皇をしのぐ勢いに。皇族と組んで立ち向かったのは？"),
 (W('中臣鎌足'),"蘇我氏をたおした2人は、国のしくみを大きく変えはじめる。この改革の名は？"),
 (W('大化の改新'),"この改革が始まったのは、いつごろ？"),
 (H('seiji',TS,'中大兄皇子らが'),"次の年、新しい政治の方針が示された。その名は？"),
 (W('改新の詔'),"豪族がばらばらに力をもつ国を、どう変えようとした？"),
 (H('keizai',KZ,'大化の改新で示された方針'),"土地も人々も、国が直接おさめる。この考え方を何という？"),
 (W('公地公民'),"この国づくりのお手本になった、海の向こうの大帝国は？"),
 (W('唐'),"この大帝国と手を結んで、朝鮮半島を統一した国は？"),
 (W('新羅'),"その新羅にほろぼされたのは、昔から日本と仲のよかった国。仏教を伝えてくれたのは？"),
 (H('gaikou',TN,'6世紀に、日本の朝廷へ'),"この国を助けようと大軍を送り、敗れた皇族は？"),
 (W('中大兄皇子'),"唐や新羅が、海をこえてせめてくるかもしれない。九州を守ったのはだれ？"),
 (W('防人'),"朝廷は、ほかにどんな手を打った？"),
 (H('gaikou',KZ,'白村江の戦いのあと、朝廷が'),"守りのために、家族と別れて遠くへ旅立つ人がいた。残された歌を読んでみよう。"),
 (H('bunka',TN,'「からころも'),"")])
S3=("壬申の乱と藤原京","👑","あとつぎをめぐる大きな戦い。勝った天皇は、どんな国をつくった？",[
 (W('天智天皇'),"この天皇の死後、弟と子があとつぎを争う。勝って天皇になったのは？"),
 (W('天武天皇'),"強い力をもった天皇のもとで、国は何をつくりはじめた？"),
 (H('keizai',KZ,'天武天皇のころに'),"国づくりのとちゅうで、天皇が亡くなる。あとを受けついだのは？"),
 (W('持統天皇'),"夫が思いえがいた本格的な都が、ついに完成。その名は？"),
 (W('藤原京'),"新しい都ができていくころ、どんな文化が栄えた？"),
 (HAKUHO,"このころの墓から、色あざやかな壁画が見つかった。何という古墳？"),
 (W('高松塚古墳'),"さいごに、飛鳥時代の国づくりをふり返ろう。1つだけ、ちがう時代のことがまじっている。"),
 (H('seiji',KZ,'飛鳥時代に、国のしくみを'),"")])
stages=[]
for nm,ic,intro,L in (S1,S2,S3):
    src=[]
    for x,nx in L:
        d={"f":TAG[x['c']],"c":x['c'],"nx":nx}
        d.update({"w":x['w'],"pick":x['pick'],"type":x['type']} if 'w' in x else {"one":x['one']}); src.append(d)
    stages.append({"type":"mix","icon":ic,"name":nm,"intro":intro,"q":"説明を読んで、＿＿に入る言葉を書こう","src":src,"chain":[],"qs":[(d.get('one') or d['pick']) for d in src]})
stages.append(ST['地図でさがせ！']); stages.append(next(s for s in APP['stages'] if s.get('relay'))); stages.append(next(s for s in APP['stages'] if s['name'].startswith('🔥')))
old=sum(len(s['qs']) for s in APP['stages']); new=sum(len(s['qs']) for s in stages); print('問題',old,'→',new,'／ステージ',len(APP['stages']),'→',len(stages))
APP.update(id='drill-asuka-mihon',title='飛鳥ドリル（6ステージの見本）',sub='話の流れでまとめ直した見本です。コインや正答率は、本番には入りません。',stages=stages)
html=html[:i]+json.dumps(APP,ensure_ascii=False)+html[i+n:]
SHIM="""<script>/* 見本：記録は見本だけの入れ物に（タブを閉じると消える）。回答ログは送らない */
(function(){var K="mihon-asuka",m={};try{m=JSON.parse(sessionStorage.getItem(K)||"{}")}catch(e){}
if(!m["hub-player"])m["hub-player"]="見本";function sv(){try{sessionStorage.setItem(K,JSON.stringify(m))}catch(e){}}
var L={getItem:function(k){k=String(k);return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null},setItem:function(k,v){m[String(k)]=String(v);sv()},removeItem:function(k){delete m[String(k)];sv()},clear:function(){m={};sv()},key:function(i){return Object.keys(m)[i]||null}};
Object.defineProperty(L,"length",{get:function(){return Object.keys(m).length}});
Object.defineProperty(window,"localStorage",{configurable:true,get:function(){return L}});
if(window.localStorage!==L)throw new Error("mihon");
var F=window.fetch;window.fetch=function(u){var x=new URL(String(u&&u.url||u),location.href);return x.origin===location.origin?F.apply(window,arguments):Promise.resolve(new Response("{}"))};navigator.sendBeacon=function(){return true};
window.MIHON_RESET=function(){L.clear();location.href=location.pathname};})();</script>"""
html=re.sub(r'<script src="cloud\.js[^"]*"></script><script src="admin\.js[^"]*"></script>',lambda m:SHIM+'<meta name="robots" content="noindex">',html,count=1)
assert 'mihon-asuka' in html and 'src="cloud.js' not in html
html=re.sub(r'<title>.*?</title>','<title>飛鳥ドリル（見本）</title>',html,count=1)
a='if(window.CATS&&!DRILL_CAT) drillPick(); else goTitle();'; assert html.count(a)==1; html=html.replace(a,'')
MIX=r"""<script>
/* ===== 見本：いろいろな形の問題を、話の順に1つのステージで出す（type:"mix"） ===== */
ICON.mix="📖"; KIND.mix="話の順に（えらぶ → 次からは書く）"; HOW.mix="話の順に問題が出るよ。言葉の問題は、1回目で正解したら、次に遊ぶときは書く問題になるよ。";
const KAI=(function(){ try{ return new URLSearchParams(location.search).get("kai")||""; }catch(e){ return ""; } })();
const FALL=[["seiji","🏯","政治"],["keizai","🌾","社会・経済"],["bunka","🎨","文化"],["gaikou","🌏","外交"]];
const RAW={pick:drawPick,type:drawType,tf:drawTf,map:drawMap}, RT=renderType, KEYS0=stageKeys, LOG0=HUB.log, SRC=APP.stages.filter(s=>s.type==="mix");
SRC.forEach((s,a)=>s.src.forEach((d,b)=>d.id=a*100+b));
function hkey(q){ return KEYS0(Object.assign({type:q._t,_sec:q._sec,q:"",qs:[q]}))[0][0]; }
/* えらぶ問題を1回目で正解したことがある言葉は、次から書く */
function written(d){ if(KAI==="2") return true; let o={}; try{ o=JSON.parse(localStorage.getItem("hub-review:"+localStorage.getItem("hub-player"))||"{}"); }catch(e){}
  const x=o[hkey(d.pick)], y=o[hkey(d.type)]; return !!((x&&x.fn>x.fmiss)||y); }
function resolve(st){ st.qs=st.src.map(d=>Object.assign({},d.one||(written(d)?d.type:d.pick),{_f:d.f,_id:d.id,_nx:d.nx})); }
function playMix(st){ resolve(st); S.qs=st.qs.map((x,i)=>i); S.mq=S.qs; S.qk=0; S.count=st.qs.length; drawPick(st); }
function tagOn(q){ const c=app.querySelector(".card .q"); if(c&&!app.querySelector(".rtag")) c.insertAdjacentHTML("beforebegin",'<div class="rtag">'+q._f+"</div>"); }
function drawAny(kind){ return function(st){ if(st.type!=="mix") return RAW[kind](st);
  const q=st.qs[S.qs[S.qk]]; Object.defineProperty(st,"_sec",{value:q._sec,writable:true,configurable:true,enumerable:false}); RAW[q._t](st); tagOn(q); }; }
["pick","type","tf","map"].forEach(k=>{ window[{pick:"drawPick",type:"drawType",tf:"drawTf",map:"drawMap"}[k]]=drawAny(k); });
window.renderType=function(st,q,msg){ RT(st,q,msg); if(st.type==="mix") tagOn(q); };
const NEXT0=chainNext;
window.chainNext=function(st,o){ if(st.type!=="mix") return NEXT0(st,o); const a=st.qs[o[S.qk]], b=st.qs[o[S.qk+1]];
  return b&&a._nx&&b._id===a._id+1?'<div class="rnext"><b>🔗 '+a._nx+"</b></div>":""; };
HUB.log=function(o){ const st=S&&APP.stages[S.si]; if(st&&st.type==="mix") o=Object.assign({},o,{sec:st._sec}); return LOG0.call(HUB,o); };
window.stageKeys=function(st){ return st.type!=="mix"?KEYS0(st):st.src.map(d=>[hkey(d.one||(written(d)?d.type:d.pick))]); };
window.play=(p=>function(){ const st=APP.stages[S.si]; if(st.type==="mix"){ playMix(st); toTop(); } else p(); })(play);
/* 分野だけで練習：話のステージから、その分野の問題を集める */
function playField(c){ const f=FALL.find(x=>x[0]===c); let i=APP.stages.findIndex(s=>s.field);
  const st={type:"mix",field:c,name:f[2]+"だけで練習",intro:f[2]+"の問題を、時代の順に集めたよ。",q:SRC[0].q,chain:[],src:[].concat(...SRC.map(s=>s.src.filter(d=>d.c===c)))}; resolve(st);
  if(i<0) i=APP.stages.push(st)-1; else APP.stages[i]=st; startRun([i]); }
const END0=stageEnd;
window.stageEnd=function(){ END0(); /* 最後の話のあとに「分野だけ」のステージへ進まないように */
  document.querySelectorAll('#app button[onclick^="S.plan.push"]').forEach(b=>{ if(/だけで練習/.test(b.textContent)) b.remove(); }); };
window.goTitle=function(){ S=null; const i=APP.stages.findIndex(s=>s.field); if(i>=0) APP.stages.splice(i,1); header();
  const cnt=c=>SRC.reduce((n,s)=>n+s.src.filter(d=>d.c===c).length,0);
  const chips=s=>s.src?FALL.filter(f=>s.src.some(d=>d.c===f[0])).map(f=>`<span class="rtag" style="margin:4px 4px 0 0;font-size:11px">${f[1]} ${f[2]}</span>`).join(""):"";
  app.innerHTML=`<div class="card"><h1>${APP.title}</h1><p class="small">${APP.sub}</p>
    <div class="small" style="margin:10px 0;padding:10px;border-radius:12px;background:#fff3d6"><b>見くらべる用</b><br>
      <a href="?">初めて遊ぶ画面（言葉はえらぶ）</a>　／　<a href="?kai=2">2回目からの画面（言葉は書く）</a><br>いまは「${KAI==="2"?"2回目から":"初めて"}」　<a href="drill-asuka.html">今の飛鳥ドリル（15ステージ）</a>　<a href="#" onclick="MIHON_RESET();return false">見本の記録を消す</a></div>
    <div style="font-weight:800;margin-top:14px">📚 話の流れで</div>
    ${APP.stages.map((s,i)=>`<button class="stagebtn" onclick="startRun([${i}])"><span class="ic">${s.icon||ICON[s.type]}</span><span><span class="small">${s.qs.length}問</span><br>${s.name}<br>${chips(s)}</span></button>`).join("")}
    <div style="font-weight:800;margin-top:18px">🏷 分野だけで練習</div>
    ${FALL.map(f=>`<button class="stagebtn" onclick="playField('${f[0]}')"><span class="ic">${f[1]}</span><span>${f[2]}<br><span class="small">${cnt(f[0])}問</span></span></button>`).join("")}</div>`;
};
SRC.forEach(resolve); if(!sessionStorage.getItem(SNAPK)) goTitle(); else document.addEventListener("DOMContentLoaded",()=>setTimeout(()=>{ if(!app.children.length) goTitle(); },0));
</script>
</body>"""
html=html.replace('</body>',MIX,1) if html.count('</body>')==1 else 1/0
open(os.path.join(root,'mihon-asuka.html'),'w',encoding='utf-8').write(html)
