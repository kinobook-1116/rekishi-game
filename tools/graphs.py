"""グラフを読む問題の図（SVG）をつくる。drills/extra/<時代>.json の q.fig に入れる文字列を返す。
データは木野さんの教材の写真（2026-12-21）から読んだ値。折れ線・件数はグラフから目で読んだおおよその値。"""
import math

FONT = "font-family:'Zen Maru Gothic','Hiragino Maru Gothic ProN',sans-serif"

def svg(w, h, body, src):
    return (f'<svg viewBox="0 0 {w} {h+16}" style="width:100%;max-width:{w*1.6:.0f}px;display:block;margin:4px auto;{FONT}" '
            f'role="img">{body}<text x="{w-2}" y="{h+12}" font-size="8" text-anchor="end" fill="#888">{src}</text></svg>')

def donut(cx, cy, r, items, title, colors, ys):
    """items: [(ラベル, 値)]。12時から時計回り。凡例は使わない（2026-12-26 木野さん「凡例とグラフ、わかりにくい」）。
    大きい品は中に、小さい品は左の列に名前と割合を書いて線でつなぐ。ys は左の列の文字の高さ（12時に近い品ほど上）"""
    out = []; lines = []
    tot = sum(v for _, v in items); a = -math.pi/2; n = 0
    for k, (lab, v) in enumerate(items):
        b = a + 2*math.pi*v/tot
        large = 1 if b-a > math.pi else 0
        x1, y1 = cx+r*math.cos(a), cy+r*math.sin(a); x2, y2 = cx+r*math.cos(b), cy+r*math.sin(b)
        out.append(f'<path d="M{x1:.1f},{y1:.1f}A{r},{r} 0 {large} 1 {x2:.1f},{y2:.1f}L{cx},{cy}Z" fill="{colors[k]}" stroke="#fff" stroke-width="1.5"/>')
        m = (a+b)/2
        if v/tot > 0.15:
            tx, ty = cx+r*0.56*math.cos(m), cy+r*0.56*math.sin(m)
            fs = 20 if len(lab) == 1 else 14
            out.append(f'<text x="{tx:.1f}" y="{ty:.1f}" font-size="{fs}" text-anchor="middle" font-weight="700">{lab}</text>'
                       f'<text x="{tx:.1f}" y="{ty+14:.1f}" font-size="13" text-anchor="middle">{v}%</text>')
        else:
            y = ys[n]; n += 1; lx = cx-r-12   # 文字の右はし
            px, py = cx+r*0.90*math.cos(m), cy+r*0.90*math.sin(m)
            lines.append(f'<polyline points="{lx+3:.1f},{y} {px:.1f},{py:.1f}" fill="none" stroke="#555" stroke-width=".9"/><circle cx="{px:.1f}" cy="{py:.1f}" r="1.6" fill="#333"/>'
                         f'<text x="{lx:.1f}" y="{y}" font-size="14" text-anchor="end" font-weight="700">{lab}</text>'
                         f'<text x="{lx:.1f}" y="{y+13}" font-size="13" text-anchor="end">{v}%</text>')
        a = b
    out.append(f'<text x="{cx}" y="{cy+r+18}" font-size="15" text-anchor="middle" font-weight="700">{title}</text>')
    return "".join(out + lines)

def boueki_pie(exp_first="ア", imp_first="イ"):
    """1865年の主要輸出入品の割合。1位の品をア・イで伏せる。
    輸出は赤系、輸入は緑系（2026-12-26 木野さん。折れ線も同じ）。となりどうしは明るさも変える。その他は灰色"""
    ex = [(exp_first, 79.4), ("茶", 10.5), ("蚕卵紙", 3.9), ("海産物", 2.9), ("その他", 3.3)]
    im = [(imp_first, 40.3), ("綿織物", 33.5), ("武器", 7.0), ("艦船", 6.3), ("綿糸", 5.8), ("その他", 7.1)]
    b = donut(115, 140, 54, ex, "輸出品", ["#f6a89c", "#b3261e", "#f7c04a", "#8c3b6e", "#c4c4c4"], [128, 98, 68, 38])
    b += donut(289, 140, 54, im, "輸入品", ["#6fbf73", "#dcec9a", "#1d6b3a", "#8fd6c0", "#2b7f86", "#c4c4c4"], [128, 98, 68, 38])
    b += '<text x="172" y="15" font-size="15" text-anchor="middle" font-weight="700">主な輸出入品の割合（1865年）</text>'
    return svg(345, 220, b, "『幕末貿易史の研究』より作図")

# 貿易額（百万ドル）。教材のグラフから読んだおおよその値
YRS = list(range(1859, 1868))
EXP = [0.6, 4.8, 3.9, 7.5, 12.6, 11.0, 18.7, 17.1, 12.5]
IMP = [0.5, 1.6, 2.2, 3.3, 4.9, 7.1, 14.5, 14.5, 18.5]
YEXP = [0.3, 4.0, 2.6, 6.5, 10.6, 9.2, 17.8, 14.4, 10.2]
YIMP = [0.2, 0.8, 1.3, 2.3, 3.3, 5.6, 13.1, 11.7, 13.1]

def boueki_line():
    """色＝輸出（赤系）と輸入（緑系。2026-12-26 木野さん）、太い線＝総額、細い点線＝横浜港。凡例は使わず、線の右はしに名前を書く"""
    W, L, T, R, B = 345, 24, 40, 238, 205
    X = lambda i: L + (R-L)*i/(len(YRS)-1); Y = lambda v: B - (B-T)*v/20
    b = '<text x="172" y="15" font-size="15" text-anchor="middle" font-weight="700">貿易額の変化</text>'
    b += f'<text x="2" y="{T-8}" font-size="11">（百万ドル）</text>'
    for v in range(0, 21, 5):
        b += f'<line x1="{L}" y1="{Y(v):.1f}" x2="{R}" y2="{Y(v):.1f}" stroke="#ddd"/><text x="{L-4}" y="{Y(v)+4:.1f}" font-size="12" text-anchor="end">{v}</text>'
    for i, y in enumerate(YRS):
        b += f'<text x="{X(i) if i else 4:.1f}" y="{B+15}" font-size="12" text-anchor="{"start" if i==0 else "middle"}">{y if i==0 else str(y)[2:]}</text>'
    b += f'<text x="{R+10}" y="{B+15}" font-size="12">（年）</text>'
    EX, IM = "#b3261e", "#2fa866"
    for name, vals, col, yoko, ly in [("輸出総額", EXP, EX, 0, 117), ("横浜港の輸出", YEXP, EX, 1, 142),
                                      ("輸入総額", IMP, IM, 0, 54), ("横浜港の輸入", YIMP, IM, 1, 92)]:
        pts = " ".join(f"{X(i):.1f},{Y(v):.1f}" for i, v in enumerate(vals)); ye = Y(vals[-1])
        st = 'stroke-width="1.7" stroke-dasharray="4 2.5"' if yoko else 'stroke-width="2.8"'
        b += f'<polyline points="{pts}" fill="none" stroke="{col}" stroke-linejoin="round" {st}/><circle cx="{R}" cy="{ye:.1f}" r="2.4" fill="{col}"/>'
        b += f'<line x1="{R+3}" y1="{ye:.1f}" x2="{R+13}" y2="{ly}" stroke="{col}" stroke-width=".9"/><text x="{R+16}" y="{ly+5}" font-size="14" font-weight="700">{name}</text>'
    return svg(W, B+22, b, "『幕末貿易史の研究』より作図（おおよその値）")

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
    return svg(W, B+12, b, "件数のうつりかわりをかんたんにした図（おおよその形）")

if __name__ == "__main__":
    open("/tmp/g.html", "w").write("<meta charset=utf-8>" + boueki_pie() + boueki_line() + ikki() + ikki(1867))
