// ステージ一覧のカードに出す「解答方式」と🖼（写真がメイン）を stinfo.js に書き出す。
// 使い方：node tools/stinfo.js （リポジトリのルートで。Playwright の chromium を使う）
// ゲームのステージを足したり名前を変えたりしたら、cats.js を直したあとにこれを走らせる。
const fs=require("fs"),path=require("path"),http=require("http");
const {chromium}=require("playwright");
const ROOT=path.resolve(__dirname,"..");
global.window={}; eval(fs.readFileSync(path.join(ROOT,"cats.js"),"utf8"));
const FILES=Object.keys(window.CATS.map);
const TYPES={"html":"text/html","js":"text/javascript","jpg":"image/jpeg","png":"image/png","svg":"image/svg+xml","json":"application/json","css":"text/css"};
const srv=http.createServer((q,r)=>{const p=path.join(ROOT,decodeURIComponent(q.url.split("?")[0]));
  fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();return;} r.writeHead(200,{"Content-Type":TYPES[p.split(".").pop()]||"application/octet-stream"});r.end(d);});});
srv.listen(0,async()=>{
  const port=srv.address().port, b=await chromium.launch(), out={};
  const one=async f=>{
    const pg=await b.newPage();
    await pg.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.fulfill({status:200,body:""}));
    await pg.goto(`http://127.0.0.1:${port}/${f}?mae=1`); /* mae=1：話の流れ（nagare.js）にまとめる前の、もとのステージで調べる */ await pg.waitForTimeout(400);
    const r=await pg.evaluate(()=>{ if(typeof APP==="undefined"||!APP.stages) return null; const o={};
      APP.stages.forEach(s=>{const qs=s.qs||[]; let m=s.type;
        if(m==="pick"){const n=qs[0]&&qs[0].opts?qs[0].opts.length:4; m=n===2?"pick2":"pick";}
        if(m==="type"&&(s.choices||qs.some(q=>q.choices&&q.choices.length))) m="type4";
        o[s.name]=[m,typeof PICMAIN==="function"&&PICMAIN(s)?1:0];}); return o;});
    if(r) got[f]=r; else console.warn("APP.stages がない:",f);
    await pg.close();
  };
  const got={}, q=FILES.slice(); await Promise.all([1,2,3,4].map(async()=>{ while(q.length) await one(q.shift()); })); FILES.forEach(f=>{ if(got[f]) out[f]=got[f]; });
  await b.close(); srv.close();
  fs.writeFileSync(path.join(ROOT,"stinfo.js"),"/* tools/stinfo.js が書く。ステージ名 → [解答方式, 写真がメインなら1] */\nwindow.STINFO="+JSON.stringify(out)+";\n");
  console.log("wrote stinfo.js",Object.keys(out).length,"files");
});
