import json,sys,re
def apply(path, P, tag):
    s=open(path).read()
    js="(function(){/* "+tag+" */\nconst P="+json.dumps(P,ensure_ascii=False,indent=0)+''';
CHAPTERS.forEach((c,ci)=>c.scenes.forEach((s,si)=>{const o=P[ci+"-"+si]; if(!o) return;
  if(o.text) s.text=o.text; if(o.q) s.q=o.q; if(o.wq) s.why.q=o.wq;
  if(o.choices) s.choices=o.choices.map(a=>a.length===1?{t:a[0],ok:true}:{t:a[0],then:a[1],note:a[2],end:a[3]});
  if(o.wc) s.why.choices=o.wc.map(a=>a.length===1?{t:a[0],ok:true}:{t:a[0],back:a[1],note:a[2],later:a[3]});
  if(o.h) s.hint1=o.h; if(o.wh) s.hint2=o.wh; if(o.g) s.words=o.g; if(o.e) s.exp=o.e;
  let k=0; if(o.c) s.choices.forEach(x=>{ if(!x.ok){ const v=o.c[k++]; if(v){ if(v[0]) x.then=v[0]; x.end=v[1]; } } });
  k=0; if(o.w) s.why.choices.forEach(x=>{ if(!x.ok){ const v=o.w[k++]; if(v){ if(v[0]) x.back=v[0]; if(v[1]) x.later=v[1]; } } });
}));})();
'''
    m=re.search(r'\(function\(\)\{/\* '+re.escape(tag)+r' \*/[\s\S]*?\}\)\(\);\n',s)
    if m: s=s[:m.start()]+js+s[m.end():]
    else:
        i=s.index('const CHAPTERS'); j=s.index('\n];\n',i)+4
        s=s[:j]+js+s[j:]
    open(path,'w').write(s)
