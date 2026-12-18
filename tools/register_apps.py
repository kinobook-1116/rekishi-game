#!/usr/bin/env python3
"""apps/<id>.js で作った app系ゲームを、ゲーム館に登録する（何度回してもよい）。
index.html の DATA.games と SRC_FILES、cats.js、sougou.html の SRC、items.js の RV_GAMES に足す。
分野はステージの順に REG の cats にならべる（3つめに時代idを書くと、そのステージだけ時代を変えられる）。"""
import re, json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rd(f): return open(os.path.join(ROOT, f), encoding="utf-8").read()
def wr(f, s): open(os.path.join(ROOT, f), "w", encoding="utf-8").write(s)

REG = json.load(open(os.path.join(ROOT, "apps", "register.json"), encoding="utf-8"))

def stages(gid):
    s = rd("apps/%s.js" % gid)
    return re.findall(r'\{type:"\w+",\s*name:"([^"]+)"', s)

idx = rd("index.html"); cats = rd("cats.js"); sg = rd("sougou.html"); it = rd("items.js")
m = re.search(r'const DATA=(\{.*?\});\n', idx, re.S); data = json.loads(m.group(1))
m2 = re.search(r'const SRC_FILES=(\{.*?\});', idx); srcf = json.loads(m2.group(1))
m3 = re.search(r'const SRC=(\[.*?\]);', sg); src = json.loads(m3.group(1))
for r in REG:
    gid, era = r["id"], r["era"]; f = gid + ".html"
    names = stages(gid); assert len(names) == len(r["cats"]), (gid, len(names), len(r["cats"]))
    g = {"id": gid, "era": era, "engine": "app", "file": f, "t": r["t"], "d": r["d"], "k": "ゲーム", "at": r["at"]}
    games = [x for x in data["games"] if x["id"] != gid]
    # 同じ時代の最後のゲーム（ドリルの前）に入れる
    pos = next((i for i, x in enumerate(games) if x["id"] == "drill-" + era), len(games))
    games.insert(pos, g); data["games"] = games
    srcf[f] = era
    if not any(x[0] == f for x in src):
        k = next((i for i, x in enumerate(src) if x[0].startswith("drill-")), len(src)); src.insert(k, [f, era])
    rows = [[n] + (c if isinstance(c, list) else [c]) for n, c in zip(names, r["cats"])]
    body = ",\n      ".join(", ".join(json.dumps(x, ensure_ascii=False) for x in [row]) .replace("], [", "], [") for row in rows)
    entry = '    "%s": [\n      %s\n    ]' % (f, body)
    pat = re.compile(r'    "%s": \[\n.*?\n    \]' % re.escape(f), re.S)
    if pat.search(cats): cats = pat.sub(lambda _: entry, cats)
    else:
        a = cats.index('    "kurofune.html": [')
        cats = cats[:a] + entry + ",\n" + cats[a:]
    mm = re.search(r'var RV_GAMES = /\^\(drill-\[a-z0-9\]\+\|([^)]*)\)\$/;', it)
    lst = mm.group(1).split("|")
    if gid not in lst:
        lst.append(gid)
        it = it[:mm.start(1)] + "|".join(lst) + it[mm.end(1):]
idx = idx[:m.start(1)] + json.dumps(data, ensure_ascii=False) + idx[m.end(1):]
m2 = re.search(r'const SRC_FILES=(\{.*?\});', idx)
idx = idx[:m2.start(1)] + json.dumps(srcf, ensure_ascii=False) + idx[m2.end(1):]
sg = sg[:m3.start(1)] + json.dumps(src, ensure_ascii=False) + sg[m3.end(1):]
wr("index.html", idx); wr("cats.js", cats); wr("sougou.html", sg); wr("items.js", it)
print("registered", [r["id"] for r in REG])
