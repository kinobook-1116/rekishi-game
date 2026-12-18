#!/usr/bin/env python3
"""app系ゲーム（仕分け・ペア・ならべかえ・流れ・さがせ・書いてこたえる）を apps/<id>.js から作る。
ひな形は kurofune.html（エンジンは app系共通）。apps/<id>.js の中身：
  // main:#色
  const APP = { id:"<id>", title:"…", ... };
使い方：python3 tools/mkapp.py genshi-kuni [...]   （引数なしで apps/*.js 全部）
"""
import re, sys, os, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TPL = open(os.path.join(ROOT, "kurofune.html"), encoding="utf-8").read()
a = TPL.index("const APP = {"); b = TPL.index("const ICON=")

def build(path):
    src = open(path, encoding="utf-8").read()
    gid = re.search(r'id:"([^"]+)"', src).group(1)
    title = re.search(r'title:"([^"]+)"', src).group(1)
    main = re.search(r'//\s*main:(#[0-9a-fA-F]{6})', src).group(1)
    body = src[src.index("const APP = {"):].rstrip() + "\n\n"
    h = TPL[:a] + body + TPL[b:]
    h = h.replace("<title>黒船来航！幕末タイムトラベル</title>", "<title>%s</title>" % title, 1)
    h = h.replace('var GAME = "kurofune", TITLE = "黒船来航！幕末タイムトラベル";', 'var GAME = "%s", TITLE = "%s";' % (gid, title), 1)
    h = h.replace("--main:#2d4a7a;}", "--main:%s;}" % main, 1)
    assert 'GAME = "%s"' % gid in h
    out = os.path.join(ROOT, gid + ".html")
    open(out, "w", encoding="utf-8").write(h)
    print("wrote", out)

args = sys.argv[1:] or [os.path.basename(p)[:-3] for p in sorted(glob.glob(os.path.join(ROOT, "apps", "*.js")))]
for g in args:
    build(os.path.join(ROOT, "apps", g + ".js"))
