/* 話の流れ（2026-12-23 木野さん）：ドリルの問題を、時代の話の順に並べたステージで出す。
   ・もとの問題（APP.stages）は動かさない。並べ方だけを drills/nagare/<時代>.txt に書き、build.py が APP.flow にする
     → 正答率・コイン・総合テスト・復習・全問チェック表のIDは、今までのまま。nagare の txt を消して build.py を走らせれば前の形に戻る
   ・言葉の問題は、えらぶ問題を1回目で正解したことがあれば、次からは書く問題になる
   ・?mae=1 をつけると、前のステージ一覧（見くらべる用） */
(function(){
  var PRM={}; try{ new URLSearchParams(location.search).forEach(function(v,k){ PRM[k]=v; }); }catch(e){}
  var FALL=[["seiji","🏯","政治"],["keizai","🌾","社会・経済"],["bunka","🎨","文化"],["gaikou","🌏","外交"]];
  var FTAG={}; FALL.forEach(function(f){ FTAG[f[0]]=f[1]+" "+f[2]; });
  var INTRO={pick:"言葉の問題を、ぜんぶ選択肢で出すよ。",type:"言葉の問題を、ぜんぶ書いて答えるよ。",tf:"文を読んで、正しいもの・誤っているものをえらぼう。"};
  /* 1つの形・1つの分野だけを集めた練習。link はゲームのステージへ */
  var HOWS=[["pick","🔍","言葉をえらぶ",function(d){return d.pick;}],["type","✍️","言葉を書く",function(d){return d.type;}],["tf","⭕","正しい文をえらぶ",function(d){return d.one&&d.one._t==="tf";}],["map","🗾","地図"],
    ["sort","🗂","仕分け"],["match","🧩","組み合わせ（ペア）"],["order","⏳","ならべかえ"],["photo","🖼","写真を見て答える"]];
  /* 一覧の見出し（2026-12-23 木野さん「飛鳥ドリルって名前やめて飛鳥時代にして」） */
  var ERANAME={genshi:"原始・古墳時代",asuka:"飛鳥時代",nara:"奈良時代",heian:"平安時代",kamakura:"鎌倉時代",muromachi:"室町時代",azuchi:"安土・桃山時代",edo1:"江戸時代（前期）",edo2:"江戸時代（中期）",bakumatsu:"江戸時代（幕末）",meiji:"明治時代",taisho:"大正時代",showa1:"昭和時代（戦前・戦中）",showa2:"昭和時代（戦後）"};
  var RAW=null, OLD=null, ALL=[];
  /* template.html が const APP のすぐあとで呼ぶ。話の流れの一覧を使うときは true */
  window.NAGARE_SETUP=function(APP){
    if(!APP.flow||PRM.mae) return false;
    var old=OLD=APP.stages;
    if(PRM.stage&&old.some(function(s){return s.name===PRM.stage&&!s.relay&&s.type!=="map"&&!/^🔥/.test(s.name);})&&!APP.flow.some(function(s){return s.name===PRM.stage||s.keep===PRM.stage;})) return false; /* 前のステージへのリンク */
    function pick(p,t){ return Object.assign({},old[p[0]].qs[p[1]],{_t:t||old[p[0]].type,_sec:old[p[0]]._sec||old[p[0]].name}); }
    var id=0;
    RAW=APP.flow.filter(function(f){return !f.keep;}).map(function(f,a){
      var src=f.src.map(function(d,b){ var o={f:FTAG[d.c],c:d.c,nx:d.n||"",id:a*1000+b,w:d.w};
        if(d.p) o.pick=pick(d.p); if(d.t) o.type=pick(d.t); if(d.r) o.one=pick(d.r); return o; });
      return {type:"mix",name:f.name,icon:f.icon,intro:f.intro,q:"",src:src,chain:[],qs:src.map(function(d){return d.one||d.pick||d.type;})}; });
    var one=function(re){ return old.filter(re); }, k=0; ALL=[];
    var mid=APP.flow.map(function(f,a){ if(!f.keep){ ALL=ALL.concat(RAW[k].src); return RAW[k++]; }
      var st=old.filter(function(s){return s.name===f.keep;})[0], si=old.indexOf(st);
      /* そのまま残したステージの問題も、分野・解き方の練習には入れる */
      if(FTAG[f.c]) ALL=ALL.concat(st.qs.map(function(q,b){ return {f:FTAG[f.c],c:f.c,nx:"",id:1e6+a*1000+b,one:pick([si,b])}; }));
      return st; });
    APP.stages=one(function(s){return s.relay;}).concat(mid,one(function(s){return s.type==="map";}),one(function(s){return /^🔥/.test(s.name);}));
    APP.stages.forEach(function(s){ if(s.relay) s.icon="🔗"; else if(/^🔥/.test(s.name)) s.icon="🔥"; });
    APP.id+="-nagare"; APP.title=ERANAME[String(APP.id).replace(/^drill-|-nagare$/g,"")]||APP.title.replace(" 分野別ドリル",""); document.title=APP.title; /* 画面に出る名前だけ。記録の題（HUB の TITLE）はそのまま（2026-12-23 木野さん） */
    var c=/^(分野|解き方)：/.exec(PRM.stage||"")&&PRM.stage; if(c) APP.stages.push(setStage(c));
    return true;
  };
  function all(){ return ALL; }
  function setStage(name){ var f=FALL.filter(function(x){return name==="分野："+x[2];})[0], h=HOWS.filter(function(x){return name==="解き方："+x[2];})[0], src, force="", intro;
    if(f){ src=all().filter(function(d){return d.c===f[0];}); intro=f[2]+"の問題を、時代の順に集めたよ。"; }
    else { src=all().filter(h[3]); intro=INTRO[h[0]]; force=h[0]==="tf"?"":h[0]; }
    return {type:"mix",field:1,name:name,icon:(f||h)[1],intro:intro,q:"",chain:[],src:src,force:force,qs:src.map(function(d){return d.one||d.pick||d.type;})}; }
  /* template.html・tf.js の関数がそろったあとに1回だけ動かす */
  window.NAGARE_START=function(){
    ICON.mix="📖"; KIND.mix="話の順に（えらぶ → 次からは書く）"; HOW.mix="話の順に問題が出るよ。言葉の問題は、1回目で正解したら、次に遊ぶときは書く問題になるよ。";
    var DRAW={pick:drawPick,type:drawType,tf:drawTf,map:drawMap}, RT=renderType, KEYS=stageKeys, LOG=HUB.log, NEXT=chainNext, PLAY=play, QR0=QR, END=stageEnd;
    var FN={pick:"drawPick",type:"drawType",tf:"drawTf",map:"drawMap"};
    function hkey(q){ return KEYS(Object.assign({type:q._t,_sec:q._sec,q:"",qs:[q]}))[0][0]; }
    function rev(){ try{ return JSON.parse(localStorage.getItem("hub-review:"+localStorage.getItem("hub-player"))||"{}")||{}; }catch(e){ return {}; } }
    function choose(st,d,o){ if(d.one) return d.one; if(!d.pick||!d.type) return d.pick||d.type; if(st.force) return d[st.force];
      var x=o[hkey(d.pick)], y=o[hkey(d.type)]; return (x&&x.fn>x.fmiss)||y?d.type:d.pick; }
    /* mx：この回に出す形（pick/type/one）。はじめに決めて S に入れ、再読み込みしても同じ問題から続ける */
    function pickMx(st){ var o=rev(); return st.src.map(function(d){ var q=choose(st,d,o); return q===d.one?"one":q===d.type?"type":"pick"; }); }
    function build(st,mx){ st.qs=st.src.map(function(d,i){ return Object.assign({},d[mx[i]],{_f:d.f,_id:d.id,_nx:d.nx}); }); st._mx=mx.join(); }
    function mix(){ var st=typeof S!=="undefined"&&S&&APP.stages[S.si]; return st&&st.type==="mix"?st:null; }
    function tag(q){ var c=app.querySelector(".card .q"); if(c&&!app.querySelector(".rtag")) c.insertAdjacentHTML("beforebegin",'<div class="rtag">'+q._f+"</div>"); }
    function drawAny(kind){ return function(st){ if(st.type!=="mix") return DRAW[kind](st);
      if(S.mx&&st._mx!==S.mx.join()) build(st,S.mx);
      var q=st.qs[S.qs[S.qk]]; S.mq=S.qs;
      Object.defineProperty(st,"_sec",{value:q._sec,writable:true,configurable:true,enumerable:false}); /* 記録は、もとのステージ名で続ける */
      DRAW[q._t](st); tag(q); }; }
    Object.keys(FN).forEach(function(k){ window[FN[k]]=drawAny(k); });
    window.renderType=function(st,q,msg){ RT(st,q,msg); if(st.type==="mix") tag(q); };
    window.chainNext=function(st,o){ if(st.type!=="mix") return NEXT(st,o); var a=st.qs[o[S.qk]], b=st.qs[o[S.qk+1]];
      return b&&a._nx&&b._id===a._id+1?'<div class="rnext"><b>🔗 '+a._nx+"</b></div>":""; };
    HUB.log=function(o){ var st=mix(); if(st){ o=Object.assign({},o,{sec:st._sec}); seen(st.name); } else if(S&&APP.stages[S.si]) seen(APP.stages[S.si].name); return LOG.call(HUB,o); };
    /* ホームのカードの「あそんだ」 */
    function seen(n){ try{ var k="hub-nagare:"+localStorage.getItem("hub-player"), o=JSON.parse(localStorage.getItem(k)||"{}"), f=GAME_ID+"|"+n; if(!o[f]){ o[f]=1; localStorage.setItem(k,JSON.stringify(o)); } }catch(e){} }
    window.stageKeys=function(st){ if(st.type!=="mix") return KEYS(st); var o=rev(); return st.src.map(function(d){ return [hkey(choose(st,d,o))]; }); };
    window.play=function(){ var st=APP.stages[S.si]; if(st.type!=="mix") return PLAY();
      S.mx=pickMx(st); S.fld=st.field?st.name:""; build(st,S.mx); S.qs=st.qs.map(function(x,i){return i;}); S.qk=0; S.count=st.qs.length; window.drawPick(st); toTop(); };
    window.stageEnd=function(){ END(); var n=APP.stages[S.si+1], c=APP.stages[S.si];
      if(n&&(n.field||c.field)) document.querySelectorAll('#app button[onclick^="S.plan.push"]').forEach(function(b){b.remove();}); };
    window.playSet=function(name){ var i=APP.stages.findIndex(function(s){return s.field;}), st=setStage(name); if(i<0) i=APP.stages.push(st)-1; else APP.stages[i]=st; startRun([i]); };
    /* 仕分け・ペア・ならべかえ・写真は、この時代のゲームのステージへ（記録はゲームのまま続く） */
    var ERA=GAME_ID.replace("drill-","");
    function links(k){ var out=[]; if(!window.CATS||!window.STINFO) return out;
      Object.keys(CATS.map).forEach(function(f){ if(/^drill-/.test(f)||!STINFO[f]) return; CATS.map[f].forEach(function(x){ var si=STINFO[f][x[0]]; if(!si||(x[2]||NAGARE_ERA[f])!==ERA) return;
        if(k==="photo"?si[1]&&!/sort|match|order|flow/.test(si[0]):k==="order"?si[0]==="order"||si[0]==="flow":si[0]===k) out.push([f+"?cat="+x[1]+"&stage="+encodeURIComponent(x[0])+"&ret="+GAME_ID+".html",x[0],(CATS.info(x[1])||{}).icon||"📖"]); }); });
      return out; }
    window.playHow=function(k){ var h=HOWS.filter(function(x){return x[0]===k;})[0]; if(k==="map") return startRun([APP.stages.findIndex(function(s){return s.type==="map";})]); if(h[3]) return playSet("解き方："+h[2]);
      S=null; header(); app.innerHTML='<div class="card"><h1>'+h[1]+" "+h[2]+'</h1><p class="small">やりたいステージをえらぼう</p>'+links(k).map(function(x){ return '<a class="stagebtn" style="text-decoration:none;color:inherit" href="'+x[0].replace(/&/g,"&amp;")+'"><span class="ic">'+x[2]+"</span><span>"+x[1]+"</span></a>"; }).join("")+'<button class="btn sub" onclick="goTitle()">↩️ ステージ一覧にもどる</button></div>'; toTop(); };
    window.goTitle=function(){ S=null; var i=APP.stages.findIndex(function(s){return s.field;}); if(i>=0) APP.stages.splice(i,1); header();
      var head=function(t){ return '<div style="font-weight:800;margin-top:18px">'+t+"</div>"; };
      var chips=function(s){ return s.src?FALL.filter(function(f){return s.src.some(function(d){return d.c===f[0];});}).map(function(f){return '<span class="rtag" style="margin:4px 4px 0 0;font-size:11px">'+f[1]+" "+f[2]+"</span>";}).join(""):""; };
      var grid=function(a){ return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">'+a.map(function(x){ return '<button class="stagebtn" style="margin:0;padding:10px" onclick="'+x[0]+'"><span class="ic">'+x[1]+'</span><span style="line-height:1.35">'+x[2]+'<br><span class="small">'+x[3]+"</span></span></button>"; }).join("")+"</div>"; };
      var A=all(), hasMap=APP.stages.some(function(s){return s.type==="map";});
      app.innerHTML='<div class="card"><h1>'+APP.title+"</h1>"+(earnBadge(APP.stages)?'<div class="small">'+earnBadge(APP.stages)+"　きょう、1回目で正解するとコインがもらえる問題の数</div>":"")+
        head("📚 話の流れで選ぶ")+APP.stages.map(function(s,i){ var b=earnBadge([s]); return '<button class="stagebtn" onclick="startRun(['+i+'])"><span class="ic">'+icOf(s)+'</span><span><span class="small">'+countOf(s)+"問</span><br>"+nmOf(s)+"<br>"+chips(s)+'</span><span class="st">'+(G.best[i]!=null?"ベスト "+G.best[i]+"%":"")+(b?"<br>"+b:"")+"</span></button>"; }).join("")+
        (window.SHIN?'<div id="shinG"></div>'+head("🔀 この時代をまぜて出題")+mixRow("🎲 ランダム","mix")+mixRow("💪 苦手だけ","nigate"):"")+
        head("✏️ 解き方で選ぶ")+grid(HOWS.map(function(h){ var n=h[3]?A.filter(h[3]).length:h[0]==="map"?(hasMap?countOf(APP.stages.filter(function(s){return s.type==="map";})[0]):0):links(h[0]).length; return n?["playHow('"+h[0]+"')",h[1],h[2],n+(h[3]||h[0]==="map"?"問":"ステージ")]:null; }).filter(Boolean))+
        head("🏷 分野で選ぶ")+grid(FALL.map(function(f){ var n=A.filter(function(d){return d.c===f[0];}).length; return n?["playSet('分野："+f[2]+"')",f[1],f[2],n+"問"]:null; }).filter(Boolean))+
        '<p class="small" style="margin-top:14px">1回目で正解した問題の割合が「正答率」だよ。まちがえたところは最後にまとめて復習できるよ。</p>'+(APP.credits?'<details class="credits"><summary>🖼 画像の出典</summary><ul>'+APP.credits.map(function(c){return "<li>"+c+"</li>";}).join("")+"</ul></details>":"")+"</div>"; if(window.SHIN) shinGames(); };
    /* 見本（hubkit.js の SHIN）：分野えらびをはさまないので、その時代の相談役・ゲームと、まぜて出題もこの一覧に出す */
    function mixRow(t,mode){ return '<div style="display:flex;align-items:center;gap:8px;margin-top:8px"><b style="flex:0 0 6.6em;font-size:15px">'+t+"</b>"+[5,10,15].map(function(n){
      return '<a class="stagebtn" style="margin:0;padding:10px 4px;flex:1;justify-content:center;text-decoration:none;color:inherit;font-weight:800" href="sougou.html?mode='+mode+"&amp;era="+ERA+"&amp;n="+n+"&amp;go=1&amp;ret="+GAME_ID+'.html">'+n+"問</a>"; }).join("")+"</div>"; }
    var HUBD=null;
    function shinGames(){ if(HUBD) return shinPut();
      fetch("index.html",{cache:"no-cache"}).then(function(r){return r.text();}).then(function(t){
        HUBD={g:JSON.parse(/const DATA=(\{[\s\S]*?\});\s*\n/.exec(t)[1]).games,s:JSON.parse(/const SIMERA=(\{[\s\S]*?\});/.exec(t)[1])}; shinPut(); }).catch(function(){}); }
    function shinPut(){ var el=document.getElementById("shinG"); if(!el) return; var M=(window.CATS&&CATS.map)||{};
      var row=function(href,ic,t,d){ return '<a class="stagebtn" style="text-decoration:none;color:inherit" href="'+(href+(href.indexOf("?")<0?"?":"&")+"ret="+GAME_ID+".html").replace(/&/g,"&amp;")+'"><span class="ic">'+ic+"</span><span>"+t+'<br><span class="small">'+d+"</span></span></a>"; };
      var sims=HUBD.g.filter(function(g){return (HUBD.s[g.id]||[]).indexOf(ERA)>=0;}).sort(function(a,b){return (a.o||0)-(b.o||0);}).map(function(g){ return row(g.file,'<img src="img/soudanyaku.svg" alt="" style="width:30px;height:30px;display:block">',g.t.replace(/ ?～.*$/,""),g.d); });
      var games=[]; HUBD.g.forEach(function(g){ if(/^drill-/.test(g.id)||g.era==="sim"||g.era==="all") return; var f=g.file.split("?")[0];
        if(g.era===ERA) return games.push(row(g.file,"🎮",g.t,g.d));
        (M[f]||[]).forEach(function(x){ if(x[2]===ERA) games.push(row(f+"?cat="+x[1]+"&stage="+encodeURIComponent(x[0]),"🎮",x[0],"ゲーム「"+g.t+"」の中の1ステージ")); }); });
      el.innerHTML=(sims.length?head("👴 相談役になって進む")+sims.join(""):"")+(games.length?head("🎮 ゲームで遊ぶ")+games.join(""):""); }
    var head=function(t){ return '<div style="font-weight:800;margin-top:18px">'+t+"</div>"; };
    var SIG=snapSig; window.snapSig=function(si){ var st=APP.stages[si]; return st&&st.type==="mix"?st.name+"|"+st.src.map(function(d){return JSON.stringify(d.one||d.pick||d.type).length;}).join():SIG(si); };
    var snap=null; try{ snap=JSON.parse(sessionStorage.getItem(SNAPK)||"null"); }catch(e){}
    if(snap&&snap.S&&snap.S.fld&&!APP.stages.some(function(s){return s.field;})) APP.stages.push(setStage(snap.S.fld));
    snapWrap();
    var first=function(){ if(!S&&!app.children.length) goTitle(); };
    if(!snap) first(); else document.addEventListener("DOMContentLoaded",function(){ setTimeout(first,0); });
  };
  window.NAGARE_ERA={"genshi-kuni.html":"genshi","asuka-kuni.html":"asuka","nara-miyako.html":"nara","heian-emaki.html":"heian","kamakura-bushi.html":"kamakura","kamakura-bunka.html":"kamakura","muromachi-shiwake.html":"muromachi","azuchi.html":"azuchi","edo-shonin.html":"edo1","edo-roju.html":"edo2","edo-bunka.html":"edo2","roju-junban.html":"edo2","kurofune.html":"bakumatsu","meiji-kindai.html":"meiji","taisho-demo.html":"taisho","showa1-sensou.html":"showa1","showa2-sengo.html":"showa2"};
})();
