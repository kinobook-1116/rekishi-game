"""グラフを読む問題の図（SVG）をつくる。drills/extra/<時代>.json の q.fig に入れる文字列を返す。
データは木野さんの教材の写真（2026-12-21）から読んだ値。折れ線・件数はグラフから目で読んだおおよその値。"""
import math

FONT = "font-family:'Zen Maru Gothic','Hiragino Maru Gothic ProN',sans-serif"

def svg(w, h, body, src):
    return (f'<svg viewBox="0 0 {w} {h+16}" style="width:100%;max-width:{w*1.6:.0f}px;display:block;margin:4px auto;{FONT}" '
            f'role="img">{body}<text x="{w-2}" y="{h+12}" font-size="8" text-anchor="end" fill="#888">{src}</text></svg>')

def donut(cx, cy, r, items, title, colors):
    """items: [(ラベル, 値)]。12時から時計回り"""
    out = []
    tot = sum(v for _, v in items); a = -math.pi/2; small = []
    for k, (lab, v) in enumerate(items):
        b = a + 2*math.pi*v/tot
        large = 1 if b-a > math.pi else 0
        x1, y1 = cx+r*math.cos(a), cy+r*math.sin(a); x2, y2 = cx+r*math.cos(b), cy+r*math.sin(b)
        ri = r*0.40
        x3, y3 = cx+ri*math.cos(b), cy+ri*math.sin(b); x4, y4 = cx+ri*math.cos(a), cy+ri*math.sin(a)
        out.append(f'<path d="M{x1:.1f},{y1:.1f}A{r},{r} 0 {large} 1 {x2:.1f},{y2:.1f}L{x3:.1f},{y3:.1f}A{ri},{ri} 0 {large} 0 {x4:.1f},{y4:.1f}Z" fill="{colors[k%len(colors)]}" stroke="#fff" stroke-width="1"/>')
        m = (a+b)/2; big = v/tot > 0.15
        if big:
            tx, ty = cx+r*0.71*math.cos(m), cy+r*0.71*math.sin(m)
            out.append(f'<text x="{tx:.1f}" y="{ty-1:.1f}" font-size="11" text-anchor="middle" font-weight="700">{lab}</text>'
                       f'<text x="{tx:.1f}" y="{ty+10:.1f}" font-size="10" text-anchor="middle">{v}%</text>')
        else:
            small.append((lab, v, colors[k%len(colors)]))
        a = b
    out.append(f'<text x="{cx}" y="{cy+4}" font-size="11" text-anchor="middle" font-weight="700">{title}</text>')
    for k, (lab, v, c) in enumerate(small):   # 小さい品は下に一覧で（となりとくっつかないように、列の間をあける）
        x = cx - r - 8 + (k % 2)*(r+16); y = cy + r + 14 + (k//2)*13
        out.append(f'<rect x="{x:.1f}" y="{y-8}" width="9" height="9" fill="{c}" stroke="#999" stroke-width=".5"/><text x="{x+12:.1f}" y="{y}" font-size="10">{lab} {v}%</text>')
    return "".join(out)

def boueki_pie(exp_first="ア", imp_first="イ"):
    """1865年の主要輸出入品の割合。1位の品をア・イで伏せる"""
    ex = [(exp_first, 79.4), ("茶", 10.5), ("蚕卵紙", 3.9), ("海産物", 2.9), ("その他", 3.3)]
    im = [(imp_first, 40.3), ("綿織物", 33.5), ("武器", 7.0), ("艦船", 6.3), ("綿糸", 5.8), ("その他", 7.1)]
    b = donut(85, 92, 62, ex, "輸出品", ["#9fc5e8", "#4f8fc9", "#b9d4ee", "#7fb0dc", "#e3eef8"])
    b += donut(260, 92, 62, im, "輸入品", ["#f6c48b", "#fbe0bd", "#c97f3a", "#e6a35f", "#a86424", "#f3ead9"])
    b += '<text x="172" y="14" font-size="12" text-anchor="middle" font-weight="700">主な輸出入品の割合（1865年）</text>'
    return svg(345, 198, b, "『幕末貿易史の研究』より作図")

# 貿易額（百万ドル）。教材のグラフから読んだおおよその値
YRS = list(range(1859, 1868))
EXP = [0.6, 4.8, 3.9, 7.5, 12.6, 11.0, 18.7, 17.1, 12.5]
IMP = [0.5, 1.6, 2.2, 3.3, 4.9, 7.1, 14.5, 14.5, 18.5]
YEXP = [0.3, 4.0, 2.6, 6.5, 10.6, 9.2, 17.8, 14.4, 10.2]
YIMP = [0.2, 0.8, 1.3, 2.3, 3.3, 5.6, 13.1, 11.7, 13.1]

def boueki_line():
    W, H, L, T, R, B = 345, 210, 34, 22, 335, 180
    X = lambda i: L + (R-L)*i/(len(YRS)-1); Y = lambda v: B - (B-T)*v/20
    b = '<text x="172" y="12" font-size="12" text-anchor="middle" font-weight="700">貿易額の変化</text>'
    b += f'<text x="2" y="{T-8}" font-size="8">（百万ドル）</text>'
    for v in range(0, 21, 5):
        b += f'<line x1="{L}" y1="{Y(v):.1f}" x2="{R}" y2="{Y(v):.1f}" stroke="#ddd"/><text x="{L-4}" y="{Y(v)+3:.1f}" font-size="9" text-anchor="end">{v}</text>'
    for i, y in enumerate(YRS):
        b += f'<text x="{X(i):.1f}" y="{B+12}" font-size="9" text-anchor="middle">{y if i==0 else str(y)[2:]}{"年" if i==0 else ""}</text>'
    def line(vals, col, dash):
        pts = " ".join(f"{X(i):.1f},{Y(v):.1f}" for i, v in enumerate(vals))
        return f'<polyline points="{pts}" fill="none" stroke="{col}" stroke-width="2.2" {"stroke-dasharray=\"3 3\"" if dash else ""}/>'
    b += line(EXP, "#e0663c", 0) + line(YEXP, "#1f9a8a", 0) + line(IMP, "#e0663c", 1) + line(YIMP, "#1f9a8a", 1)
    # 凡例
    lg = [("輸出総額", "#e0663c", 0), ("横浜港の輸出", "#1f9a8a", 0), ("輸入総額", "#e0663c", 1), ("横浜港の輸入", "#1f9a8a", 1)]
    for k, (t, c, d) in enumerate(lg):
        x, y = L+6, T+6+k*12
        b += f'<line x1="{x}" y1="{y}" x2="{x+16}" y2="{y}" stroke="{c}" stroke-width="2.2" {"stroke-dasharray=\"3 3\"" if d else ""}/><text x="{x+20}" y="{y+3}" font-size="9">{t}</text>'
    return svg(W, B+14, b, "『幕末貿易史の研究』より作図（おおよその値）")

# 百姓一揆の件数（1年ごと）。教材のグラフの形をかんたんにしたもの（おおよその値）
def ikki_series(end):
    import random
    rnd = random.Random(7)
    pts = {}
    for y in range(1600, end+1):
        base = 8 + 10*(y-1600)/250        # しだいにふえる
        pts[y] = max(1, base + rnd.uniform(-5, 6))
    # ききんの山（年, 高さ）
    for y, h in [(1733, 30), (1750, 33), (1764, 30), (1783, 45), (1787, 52), (1836, 98), (1837, 70), (1866, 88)]:
        if y <= end: pts[y] = h
    return pts

def ikki(end=1850, marks=True):
    W, L, T, R, B = 345, 30, 30, 326, 160
    span = end-1600
    X = lambda y: L + (R-L)*(y-1600)/span; Y = lambda v: B - (B-T)*v/120
    b = '<text x="172" y="12" font-size="12" text-anchor="middle" font-weight="700">百姓一揆の件数（1年ごと）</text>'
    b += f'<text x="2" y="{T-8}" font-size="8">（件）</text>'
    for v in range(0, 121, 20):
        b += f'<line x1="{L}" y1="{Y(v):.1f}" x2="{R}" y2="{Y(v):.1f}" stroke="#e4e4e4"/><text x="{L-4}" y="{Y(v)+3:.1f}" font-size="8" text-anchor="end">{v}</text>'
    for y in range(1600, end+1, 50):
        b += f'<text x="{X(y):.1f}" y="{B+11}" font-size="8" text-anchor="middle">{y}{"年" if y==1600 else ""}</text>'
    p = ikki_series(end)
    pts = f"{X(1600):.1f},{B} " + " ".join(f"{X(y):.1f},{Y(v):.1f}" for y, v in sorted(p.items())) + f" {X(end):.1f},{B}"
    b += f'<polygon points="{pts}" fill="#b7dfb9" stroke="#5aa55e" stroke-width=".6"/>'
    if marks:
        for lab, y in [("A", 1785), ("B", 1836)] + ([("C", 1866)] if end >= 1866 else []):
            if y <= end:
                b += f'<circle cx="{X(y):.1f}" cy="{Y(p.get(y,p[y-1]) if lab!="A" else 52)-10:.1f}" r="7" fill="#fff" stroke="#c0392b" stroke-width="1.5"/><text x="{X(y):.1f}" y="{Y(p.get(y,0) if lab!="A" else 52)-6.5:.1f}" font-size="9" font-weight="700" fill="#c0392b" text-anchor="middle">{lab}</text>'
    return svg(W, B+12, b, "教材のグラフをもとにかんたんにしたもの（おおよその形）")

if __name__ == "__main__":
    open("/tmp/g.html", "w").write("<meta charset=utf-8>" + boueki_pie() + boueki_line() + ikki() + ikki(1867))
