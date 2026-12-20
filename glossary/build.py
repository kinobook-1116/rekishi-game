"""glossary/*.txt から glossary.js（ことばの辞書）を作る。形式: 言葉|よみ|分野|説明（|くわしい解説：ドリルの解説にだけ足す。なくてよい）。# era=xxx 名前 の行で時代"""
import glob,json,os,re
here=os.path.dirname(os.path.abspath(__file__)); out=[]
for f in sorted(glob.glob(os.path.join(here,'*.txt'))):
    era=''; ename=''
    for line in open(f,encoding='utf-8'):
        line=line.strip()
        if not line: continue
        m=re.match(r'#\s*era=(\S+)\s+(\S+)',line)
        if m: era,ename=m.group(1),m.group(2); continue
        if line.startswith('#'): continue
        p=line.split('|')
        if len(p) not in (4,5): print('skip',f,line[:30]); continue
        g={"w":p[0],"r":p[1],"c":p[2],"e":era,"en":ename,"d":p[3]}
        if len(p)==5 and p[4].strip(): g["x"]=p[4].strip()
        if 'jisho-dake' in f: g["o"]=1   # 辞書だけ（問題にしない）
        out.append(g)
js='/* ことばの辞書（glossary/*.txt から build.py で作る。教材の本文をもとに書いた説明） */\nwindow.GLOSSARY='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n'
open(os.path.join(os.path.dirname(here),'glossary.js'),'w',encoding='utf-8').write(js)
print(len(out),'words')
