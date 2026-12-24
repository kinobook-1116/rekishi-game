"""全問リスト（問題・選択肢・正解・解説）を CSV にする。
使い方:
  node tools/zenmon/extract.js /tmp/zm
  python3 tools/zenmon/build.py /tmp/zm zenmon
GitHub Actions（.github/workflows/zenmon.yml）が main への push のたびに走らせ、
zenmon/*.csv を更新する。Googleスプレッドシート「寺子屋クエスト 歴史 全問チェック表」の
ドリル・相談役・ゲームのタブは、この CSV を IMPORTDATA で読んでいる（列の順を変えるときはシートの式も直す）。
ID：<era>-<ステージ>-<問>（ドリル）、<sim-id>-<場面>-<段>、<game-id>-<ステージ>-<問>（安土桃山のゲームは azuchi-game-）
"""
import json, re, html, csv, os, sys, datetime

W = sys.argv[1].rstrip('/') + '/'
OUT = sys.argv[2].rstrip('/') + '/'
os.makedirs(OUT, exist_ok=True)

ERAS = [('genshi', '原始・古墳'), ('asuka', '飛鳥'), ('nara', '奈良'), ('heian', '平安'),
        ('kamakura', '鎌倉'), ('muromachi', '室町'), ('azuchi', '安土桃山'), ('edo1', '江戸前期'),
        ('edo2', '江戸中期'), ('bakumatsu', '幕末'), ('meiji', '明治'), ('taisho', '大正'),
        ('showa1', '昭和戦前'), ('showa2', '昭和戦後')]
MARU = '①②③④⑤⑥⑦⑧'
KIND = {'pick': '説明→言葉（4択）', 'type': '書いて答える', 'tf': '正誤（文をえらぶ）', 'map': '地図の●をえらぶ'}


def clean(s):
    if s is None:
        return ''
    s = str(s)
    s = re.sub(r'<div class="rl">', '\n', s)
    s = re.sub(r'<br\s*/?>', '\n', s)
    s = re.sub(r'</t[dh]>\s*<t[dh][^>]*>', '｜', s)  # 比較表のセル
    s = re.sub(r'</tr>|</div>|</p>|</b>\s*<table|<li[^>]*>', '\n', s)
    s = re.sub(r'<[^>]+>', '', s)
    s = re.sub(r'\n\s*\n+', '\n', s)
    return html.unescape(s).strip()


ORDER = {k: i for i, (k, _) in enumerate(ERAS)}
LABEL = dict(ERAS)
SIM_ERA = {'sim-genshi': 'genshi', 'sim-asuka': 'asuka', 'sim-nara': 'nara', 'sim-heian': 'heian', 'sim-genpei': 'kamakura',
           'sim-mongol': 'kamakura', 'sim-nanboku': 'muromachi', 'muromachi-soudan': 'muromachi',
           'sim-tenka': 'azuchi', 'sim-ieyasu': 'edo1', 'sim-sakoku': 'edo1', 'sim-edomachi': 'edo2', 'sim-edobunka': 'edo2', 'sim-tenpo': 'edo2', 'sim-yoshimune': 'edo2',
           'sim-tanuma': 'edo2', 'bakumatsu-soudan': 'bakumatsu', 'sim-ito': 'meiji', 'sim-nisshin': 'meiji',
           'sim-taisen': 'taisho', 'sim-war2': 'showa1', 'sim-sengo': 'showa2'}
SIM_SORT = ['sim-genshi', 'sim-asuka', 'sim-nara', 'sim-heian', 'sim-genpei', 'sim-mongol', 'sim-nanboku', 'muromachi-soudan',
            'sim-tenka', 'sim-ieyasu', 'sim-sakoku', 'sim-edomachi', 'sim-edobunka', 'sim-yoshimune', 'sim-tanuma', 'sim-tenpo', 'bakumatsu-soudan',
            'sim-ito', 'sim-nisshin', 'sim-taisen', 'sim-war2', 'sim-sengo']
APP_ERA = {'genshi-kuni': 'genshi', 'asuka-kuni': 'asuka', 'nara-miyako': 'nara', 'heian-emaki': 'heian',
           'kamakura-bushi': 'kamakura', 'kamakura-bunka': 'kamakura', 'muromachi-shiwake': 'muromachi',
           'azuchi': 'azuchi', 'edo-shonin': 'edo1', 'edo-roju': 'edo2', 'roju-junban': 'edo2', 'edo-bunka': 'edo2',
           'kurofune': 'bakumatsu', 'meiji-kindai': 'meiji', 'taisho-demo': 'taisho', 'showa1-sensou': 'showa1',
           'showa2-sengo': 'showa2'}
APP_SORT = sorted(APP_ERA, key=lambda k: ORDER[APP_ERA[k]])
NEW9 = set()
NEW9 = {'genshi-kuni', 'asuka-kuni', 'nara-miyako', 'heian-emaki', 'kamakura-bushi', 'meiji-kindai',
        'taisho-demo', 'showa1-sensou', 'showa2-sengo'}


def mapq(q):
    ans = re.split(r'[。（(]', clean(q['exp']))[0]
    extra = '地図の●から選ぶ（●の位置はこの表にはない）'
    if q.get('pref'):
        extra += '\n地図の範囲：' + q['pref']
    extra += '\nヒント：' + ' → '.join(clean(h) for h in q.get('hints', []))
    return ans, extra


def typeq(s, q):
    if q.get('cloze'):
        qtext = (s.get('q', '') + '\n' if s.get('q') else '') + q['cloze']
    else:
        qtext = (s.get('q') or 'わたしはだれ？') + '\nヒント（順に出る）：' + ' → '.join(q.get('hints', []))
        if q.get('img'):
            qtext += '\n（絵つき）'
    ans = '／'.join(q['ans'])
    extra = '読み：' + '／'.join(q.get('kana', [])) + '\n（書けないときは選択肢から選べる）'
    return qtext, q['choices'], ans, extra



rows = []  # drill rows
for key, era in ERAS:
    d = json.load(open(W + 'html/drill-' + key + '.json', encoding='utf-8'))
    for si, s in enumerate(d['stages'], 1):
        t = s['type']
        kind = KIND[t]
        if s.get('relay'):
            kind = 'つながりリレー（' + ('正誤' if t == 'tf' else kind) + '）'
        for qi, q in enumerate(s['qs'], 1):
            if q.get('off'):   # 出さない問題（番号は空けておく）
                continue
            qid = f'{key}-{si:02d}-{qi:02d}'
            opts = []
            extra = ''
            if t == 'pick':
                qtext = q['q']
                opts = q['opts']
                ans = MARU[q['ans']] + ' ' + q['opts'][q['ans']]
            elif t == 'tf' and 'opts' not in q:   # 正誤のステージにまざった記述
                qtext = q.get('cloze') or q['q']
                opts = q['choices']
                ans = '／'.join(q['ans'])
            elif t == 'tf':
                qtext = (q['f'] + '｜' if q.get('f') else '') + q['q']
                opts = q['opts']
                a = q['ans'] if isinstance(q['ans'], list) else [q['ans']]
                if s.get('relay'):
                    ans = '・'.join(MARU[i] + ' ' + q['opts'][i] for i in a)
                else:
                    ans = '\n'.join(MARU[i] + ' ' + q['opts'][i] for i in a)
                if q.get('m'):   # 組み合わせ：左の言葉 m[k] に合うのが opts[ans[k]]
                    qtext += '（' + '・'.join(q['m']) + '）'
                    ans = '\n'.join(x + '＝' + q['opts'][i] for x, i in zip(q['m'], a))
                if q.get('why'):
                    extra = '選択肢ごとの説明：\n' + '\n'.join(MARU[i] + ' ' + clean(w) for i, w in enumerate(q['why']))
            if q.get('fig'):
                extra = ('（グラフ・図つきの問題。図はこの表にはない）\n' + extra).strip()
            elif t == 'type':
                qtext, opts, ans, extra = typeq(s, q)
            elif t == 'map':
                qtext = q['q']
                ans, extra = mapq(q)
            opts = list(opts) + [''] * (4 - len(opts))
            rows.append([qid, era, si, clean(s['name']), kind, clean(qtext)] +
                        [clean(o) for o in opts] + [clean(ans), clean(q['exp']), clean(extra)])


def choice_lines(chs):
    out, oks = [], []
    for c in chs:
        if c.get('ok'):
            oks.append(c['t'])
            continue
        parts = ['✕ ' + c['t']]
        for k, lab in (('then', 'もしも'), ('back', '反応'), ('note', '正解後の補足'), ('end', '💥失敗！'), ('later', 'のちの話')):
            if c.get(k):
                parts.append('　' + lab + '：' + c[k])
        out.append('\n'.join(parts))
    return oks, '\n'.join(out)


def howto(m, inp, n, cq):
    how = []
    if m:
        how.append('地図の●から選ぶ')
    if inp:
        how.append('入力（正解とする書き方：' + '／'.join(inp['ans']) + '）→わからなければ選択肢')
    if n:
        how.append(f'{n}つ選ぶ')
    if cq is True:
        how.append('知識の問い')
    elif cq is False:
        how.append('判断の問い（まちがえると「もしも」の話）')
    return '、'.join(how) or '選択肢から選ぶ'


simrows = []
SIMINFO = []
for sid in SIM_SORT:
    sim = json.load(open(W + 'sims/' + sid + '.json', encoding='utf-8'))
    title = sim['META']['title']
    era = LABEL[SIM_ERA[sid]]
    sc = 0
    start = len(simrows)
    for ch in sim['CHAPTERS']:
        for s in ch['scenes']:
            sc += 1
            words = '\n'.join(f'{w[0]}：{w[1]}' for w in s.get('words', []))
            last = not s.get('why')
            speaker = (s['who']['name'] + '：') if s.get('who') else ''
            oks, wrong = choice_lines(s['choices'])
            simrows.append([f'{sid}-{sc:02d}-1', era, title, f'{ch["no"]} {ch["title"]}', s['year'],
                            speaker + clean(s['text']), clean(s['q']), '・'.join(f'{m[0]}＝{m[1]}' for m in s['match1']) if s.get('match1') else '・'.join(oks), clean(wrong),
                            '組み合わせ（右の人物は余る）' if s.get('match1') else howto(s.get('map1'), s.get('in1'), s.get('n1'), bool(s.get('cq'))),
                            clean(s.get('hint1', '')), words if last else '',
                            clean(s['exp']) if last else '（2段目の行）', s.get('key', '')])
            if s.get('why'):
                w = s['why']
                oks, wrong = choice_lines(w['choices'])
                simrows.append([f'{sid}-{sc:02d}-2', era, title, f'{ch["no"]} {ch["title"]}', s['year'],
                                '（1段目の続き）', clean(w['q']), '・'.join(oks), clean(wrong),
                                howto(w.get('map'), w.get('input'), w.get('n'), None),
                                clean(s.get('hint2', '')), words, clean(s['exp']), s.get('key', '')])
    SIMINFO.append((sid, title, SIM_ERA[sid], sc, len(simrows) - start))

GK = {'sort': '仕分け', 'match': 'ペア合わせ', 'order': 'ならべかえ', 'pick': '選ぶ', 'flow': '流れをつなげ',
      'type': '書いて答える', 'map': '地図の●をえらぶ'}
approws = []
APPINFO = []
for gid in APP_SORT:
    d = json.load(open(W + 'html/' + gid + '.json', encoding='utf-8'))
    title = d['title']
    era = LABEL[APP_ERA[gid]]
    start = len(approws)
    for si, s in enumerate(d['stages'], 1):
        t = s['type']
        ask = clean(s.get('ask', ''))
        base = [era, title, si, clean(s['name']), GK[t]]
        n = 0

        def add(qtext, opts, ans, exp, extra=''):
            nonlocal_n[0] += 1
            approws.append([f'{"azuchi-game" if gid=="azuchi" else gid}-{si:02d}-{nonlocal_n[0]:02d}'] + base +
                           [clean(qtext), clean(opts), clean(ans), clean(exp), clean(extra)])
        nonlocal_n = [0]
        if t == 'sort':
            bins = s['bins']
            hint = '\n'.join(s.get('binHint', []))
            for it in s['items']:
                add((ask + '\n' if ask else '') + it[0], ' ／ '.join(bins), bins[it[1]],
                    it[2] if len(it) > 2 else '', hint)
        elif t == 'match':
            rights = [p[1] for p in s['pairs']]
            for p in s['pairs']:
                add((ask + '\n' if ask else '') + p[0], '（同じステージの右側から選ぶ）', p[1],
                    p[2] if len(p) > 2 else '')
        elif t == 'order' and s.get('qs'):
            for q in s['qs']:
                its = q['items']
                add((ask or '古い順にならべよう') + '\n' + '\n'.join('・' + x[0] for x in its), '',
                    ' → '.join(f'{x[0]}（{x[1]}）' for x in its), q.get('exp', ''), '表示はばらばらに出る。正解欄の順が正しい順')
        elif t == 'order':
            for i, it in enumerate(s['items'], 1):
                add((ask or '古い順にならべよう') + '\n' + it[0], '', f'{i}番目（{it[1]}）', '',
                    '同じステージの全体の順：' + ' → '.join(x[0] for x in s['items']))
        elif t == 'flow':
            for q in s['qs']:
                add('正しい順につなげよう\n' + '\n'.join('・' + x for x in q['items']), '', ' → '.join(q['items']),
                    q.get('exp', ''), '表示はばらばらに出る。正解欄の順が正しい流れ')
        elif t == 'pick':
            for q in s['qs']:
                why = ''
                if q.get('why'):
                    why = 'ほかの選択肢を選んだときの文：' + ' ／ '.join(f'{MARU[int(k)]}{v}' for k, v in q['why'].items())
                add(q.get('q') or ask, '\n'.join(MARU[i] + o for i, o in enumerate(q['opts'])),
                    MARU[q['ans']] + ' ' + q['opts'][q['ans']], q.get('exp', ''), why)
        elif t == 'type':
            for q in s['qs']:
                qtext, opts, ans, extra = typeq(s, q)
                add(qtext, ' ／ '.join(opts), ans, q.get('exp', ''), extra)
        elif t == 'map':
            for q in s['qs']:
                ans, extra = mapq(q)
                add(q['q'], '', ans, q['exp'], extra)
    APPINFO.append((gid, title, APP_ERA[gid], len(approws) - start))


print(len(rows), len(simrows), len(approws))

# 表に入れていないゲーム・相談役があれば知らせる（入れるなら上の SIM_ERA / APP_ERA に足す）
SKIP = {'sougou', 'kamakura-gyakubiki', 'kamakura-yontaku'}
for f in sorted(os.listdir(W + 'html')):
    g = f[:-5]
    if not g.startswith('drill-') and g not in APP_ERA and g not in SKIP:
        print('::warning::全問リストに入っていないゲーム:', g)
for f in sorted(os.listdir(W + 'sims')):
    if f[:-5] not in SIM_ERA:
        print('::warning::全問リストに入っていない相談役:', f[:-5])

dhead = ['ID', '時代', 'ステージ', 'ステージ名', '形式', '問題文', '選択肢①', '選択肢②', '選択肢③', '選択肢④',
         '正解', '解説', '補足（読み・ヒント・選択肢ごとの説明など）']
shead = ['ID', '時代', '相談役', '章', '年', '場面（相談相手のセリフ）', '問い', '正解', 'まちがえた選択肢と、そのときの文',
         '答え方', 'ヒント', '言葉ヒント', '解説（正解のあと）', 'キーワード']
ahead = ['ID', '時代', 'ゲーム', 'ステージ', 'ステージ名', '形式', '問題（カード・できごと）', '選択肢・箱', '正解', '解説', '補足']


def write(name, head, data):
    with open(OUT + name, 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f, quoting=csv.QUOTE_ALL, lineterminator='\n')
        w.writerow(head)
        for r in data:
            w.writerow(['' if v is None else str(v) for v in r])


# シートが読む分け版（時代ごと・見出しなし。1つのファイルが大きいと IMPORTDATA が読めないため）
PART = OUT + 'parts/'
os.makedirs(PART, exist_ok=True)
for f in os.listdir(PART):
    os.remove(PART + f)
for i, (key, e) in enumerate(ERAS, 1):
    for name, data in (('drill', rows), ('soudan', simrows), ('game', approws)):
        with open(PART + f'{name}-{i:02d}.csv', 'w', encoding='utf-8', newline='') as f:
            w = csv.writer(f, quoting=csv.QUOTE_ALL, lineterminator='\n')
            for r in data:
                if r[1] == e:
                    w.writerow(['' if v is None else str(v) for v in r])

write('drill.csv', dhead, rows)
write('soudan.csv', shead, simrows)
write('game.csv', ahead, approws)

# 時代ごとの数（シートの「進み具合」タブ用）
cnt = {e: [0, 0, 0] for _, e in ERAS}
for r in rows: cnt[r[1]][0] += 1
for r in simrows: cnt[r[1]][1] += 1
for r in approws: cnt[r[1]][2] += 1
jst = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)
sha = os.environ.get('GITHUB_SHA', '')[:7]
with open(OUT + 'info.csv', 'w', encoding='utf-8', newline='') as f:
    w = csv.writer(f, quoting=csv.QUOTE_ALL, lineterminator='\n')
    w.writerow(['時代', 'ドリル', '相談役', 'ゲーム', '合計'])
    for _, e in ERAS:
        c = cnt[e]
        w.writerow([e] + c + [sum(c)])
    t = [sum(cnt[e][i] for _, e in ERAS) for i in range(3)]
    w.writerow(['合計'] + t + [sum(t)])
    w.writerow(['更新', jst.strftime('%Y-%m-%d %H:%M') + '（日本時間）', sha, '', ''])

# 相談役・ゲームの内わけ（シートの「進み具合」タブ用）
with open(OUT + 'uchiwake.csv', 'w', encoding='utf-8', newline='') as f:
    w = csv.writer(f, quoting=csv.QUOTE_ALL, lineterminator='\n')
    w.writerow(['時代', '種類', '名前', '問題数'])
    for sid, title, era, sc, n in SIMINFO:
        w.writerow([LABEL[era], '相談役', f'{title}（{sc}場面）', n])
    for gid, title, era, n in sorted(APPINFO, key=lambda x: ORDER[x[2]]):
        w.writerow([LABEL[era], 'ゲーム', title, n])
