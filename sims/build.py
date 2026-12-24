"""sims/<id>.js（META・SUMMARY・CHAPTERS）から <id>.html を作る。使い方: python3 sims/build.py [id ...]"""
import sys,os,re,glob
here=os.path.dirname(os.path.abspath(__file__)); root=os.path.dirname(here)
tpl=open(os.path.join(here,'template.html'),encoding='utf-8').read()
SC='''function SC(o){
  const ch=o.c.map(a=>a.length===1?{t:a[0],ok:true}:(o.cq?{t:a[0],back:a[1],note:a[2],later:a[3]}:{t:a[0],then:a[1],note:a[2],end:a[3]}));
  const wy=(o.w||[]).map(a=>a.length===1?{t:a[0],ok:true}:{t:a[0],back:a[1],note:a[2],later:a[3]});
  const s={year:o.y,text:o.t,q:o.q||"どう助言する？",choices:ch,why:o.w?{q:o.wq,choices:wy}:null,exp:o.e,key:o.k};
  if(o.who) s.who={face:o.who[0],name:o.who[1]};
  if(o.who2) s.who2={face:o.who2[0],name:o.who2[1]};  /* 2問目だけ話し手が変わる場面 */
  if(o.ad) s.ad=o.ad;
  if(o.h) s.hint1=o.h;
  if(o.wh) s.hint2=o.wh;
  if(o.g) s.words=o.g;
  if(o.wn&&s.why) s.why.n=o.wn;
  if(o.wall&&s.why){ s.why.all=true; s.why.n=wy.filter(x=>x.ok).length; }  /* 2段目「すべてえらぼう」：いくつえらぶかを画面に出さない */
  if(o.cq||o.na) s.cq=true;  /* na：名前や先のことを聞く1段目。まちがいは「もしもの話」のまま、正解の見出しだけ「正解は「〇〇」！」にする */
  if(o.cn) s.n1=o.cn;
  if(o.m1){ s.match1=o.m1; s.n1=o.m1.length; if(o.m1w) s.match1w=o.m1w; }  /* 組み合わせ：m1:[[左の言葉, 正解の名前, 左右を入れちがえたときの一言], …]。右は c の全部（余りが誤答） */
  if(o.ci) s.in1={ans:o.ci,kana:o.ck||[]};
  if(o.wi&&s.why) s.why.input={ans:o.wi,kana:o.wk||[]};
  if(o.cmap) s.map1=o.cmap;
  if(o.wmap&&s.why) s.why.map=o.wmap;
  if(o.cpic) s.choices.forEach(x=>{ x.pic=o.cpic[x.t]; });  /* 絵でえらぶ1段目：cpic:{えらぶ言葉:"<img src='img/〇.jpg'>"}。言葉は答えたあとの説明と記録にだけ出る */
  if(o.wpic&&s.why) s.why.choices.forEach(x=>{ x.pic=o.wpic[x.t]; });  /* 絵でえらぶ2段目（書き方は cpic と同じ） */
  if(o.cfig) s.fig=o.cfig;  /* 1段目の問いの下に見せる絵（答えの名前を alt やファイル名に書かない） */
  if(o.wfig&&s.why) s.why.fig=o.wfig;  /* 2段目の問いの下に見せる絵 */
  if(o.smap) s.map0=o.smap;  /* 1段目の問いに見せるだけの地図（●はタップしない。記述と合わせて使う） */
  return s;
}
'''
ids=sys.argv[1:] or [os.path.basename(f)[:-3] for f in glob.glob(os.path.join(here,'*.js'))]
for i in ids:
    d=open(os.path.join(here,i+'.js'),encoding='utf-8').read()
    m=re.search(r'title:"([^"]+)",\s*sub:"([^"]+)"',d)
    title=m.group(1)+' ～'+m.group(2)+'～'
    mp=os.path.join(root,'simmaps',i+'.js')
    mv=__import__('hashlib').md5(open(mp,'rb').read()).hexdigest()[:8] if os.path.exists(mp) else '0'
    out=tpl.replace('__MAPV__',mv).replace('__TITLE__',title).replace('__ID__',i).replace('__DATA__',SC+d)
    open(os.path.join(root,i+'.html'),'w',encoding='utf-8').write(out); print('built',i+'.html')
