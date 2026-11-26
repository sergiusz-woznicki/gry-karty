# b) caly material na zwykle karty: spis, indeksy, 1 strona na gre. python zbior.py
import re, sys
from common import *

# symbole
MECH = {'LEW': 'lewy', 'LIC': 'licytacja o kontrakt (przebijanie)', 'ZAP': 'zapowiedź, ile lew wezmę', 'CEL': 'cel z góry dany', 'CIE': 'w ciemno, naraz', 'UKŁ': 'układy (meldunki)', 'PRZ': 'przebudowa stołu',
        'DOB': 'dobieranie w trakcie', 'WSP': 'wspinaczka (pozbywanie się kombinacji)', 'ZBI': 'zbieranie ze stołu, pamięć', 'DRA': 'draft i silnik', 'TAL': 'budowa talii', 'BIT': 'bitwa na polach albo torach', 'SIA': 'siatka, piramida',
        'MOC': 'moce kart', 'DZI': 'dziadek, talon, automa z kolumn', 'ODK': 'wszystko (prawie) odkryte', 'KAM': 'kampania', 'OCZ': 'oczka (liczenie)', 'PAS': 'pasjans'}
OKA = {'Ż': 'z żoną (koop, klimat)', '8': 'z ośmiolatkiem', 'N': 'ze starszymi dziećmi (14, 18)', 'K': 'z kolegami (3 i więcej)', 'D': 'pojedynek we dwoje', 'S': 'sam'}
CZAS = {1: '◔', 2: '◑', 3: '●'}
KAT = [('P', 'PÓŁBRYDŻ', 'na każdą okazję'), ('Ż', 'Z ŻONĄ', 'koop i klimat'), ('8', 'Z OŚMIOLATKIEM', 'proste zasady'), ('N', 'ZE STARSZYMI DZIEĆMI', 'bitwy, silniki, talie'), ('K', 'Z KOLEGAMI', '3 osoby i więcej'),
       ('D', 'WE DWOJE, POJEDYNEK', 'kompetytywne 2 os'), ('S', 'SAM: LEWOWE', 'solo'), ('T', 'SAM: NIELEWOWE', 'solo')]
# plik, tytul, gracze, talia, czas, tryby, mechaniki, klimat, kategoria, inne okazje, [strony: lista (podtytul, od, do) albo None]
G = []
def g(f, t, os, k, cz, tr, me, kl, kat, ok, parts=None):
    G.append(dict(f=f, t=t, os=os, k=k, cz=cz, tr=tr.split(), me=me.split(), kl=kl, kat=kat, ok=ok, parts=parts))

g('tt-polbrydz', 'Półbrydż: kompetytywny', '2-4', '32', 2, 'K', 'LEW LIC DZI', 0, 'P', '8KDN', (1,))
g('tt-polbrydz', 'Półbrydż: solo i koop', '1-3', '32-40', 2, 'S C', 'LEW LIC DZI', 0, 'P', 'Ż8S', (2,))
g('tt-polbrydz', 'Półbrydż: talia znaczona', '1-3', '32-52', 2, 'S C', 'LEW LIC', 0, 'P', 'ŻS', (3,))
g('tt-polbrydz-ext', 'Półbrydż ext. 1: Drabina, Tajny kontrakt', '1-4', '32', 2, 'K S* C*', 'LEW LIC CIE ZAP', 0, 'P', '8KD', (1, 2))
g('tt-polbrydz-ext', 'Półbrydż ext. 2: Połówki, Draft 16', '2-3', '32', 2, 'K', 'LEW CIE ZBI ODK', 0, 'P', '8D', (3, 4, 5, 6, 7))
g('tt-zamki', '8 Zamków', '1-3', '52', 3, 'S* C*', 'LEW CEL DZI MOC KAM', 1, 'Ż', '8S')
g('tt-regicide', 'Regicide', '1-4', '54', 2, 'S C', 'MOC', 1, 'Ż', 'SN')
g('tt-the-emissary', 'The Emissary', '1-2', '52', 2, 'S C* K+', 'LEW CEL MOC', 1, 'Ż', 'S')
g('tt-for-northwood', 'For Northwood!', '1-2', '52', 2, 'S C*', 'LEW CEL MOC', 1, 'Ż', 'S')
g('tt-crew', 'The Crew', '1-5', '2×52', 1, 'C S*', 'LEW CEL', 1, 'Ż', '8KN')
g('tt-german-whist', 'German Whist', '1-3', '52', 1, 'K S*', 'LEW DOB', 0, '8', 'DS')
g('tt-open-whist', 'Open Whist', '1-4', '52', 2, 'K S* C*', 'LEW ODK DZI', 0, '8', 'DSŻ')
g('tt-turnover-bridge', 'Turnover Bridge', '2', '52', 1, 'K S+', 'LEW ODK', 0, '8', 'D')
g('mix-skitgubbe', 'Skitgubbe', '2-4', '52', 1, 'K', 'LEW WSP ZBI', 0, '8', 'N')
g('mix-kasyno-scopa', 'Kasyno i Scopa', '2-4', '40-52', 1, 'K S+', 'ZBI', 0, '8', 'D')
g('inne-gops', 'GOPS', '2-3', '52', 1, 'K', 'CIE', 0, '8', 'D')
g('inne-mgla', 'Mgła', '2', '26', 1, 'K', 'BIT CIE', 1, '8', 'ND')
g('inne-rozkaz', 'Rozkaz', '2, 4', '2×13', 2, 'K', 'BIT', 1, 'N', 'D')
g('inne-duel-52', 'Duel 52', '1-4', '52', 2, 'K S', 'BIT MOC', 0, 'N', 'D')
g('inne-cuttle', 'Cuttle', '2', '52', 1, 'K', 'MOC', 0, 'N', 'D')
g('inne-zaciag', 'Zaciąg', '1-3', '2×52', 2, 'K S* C*', 'TAL DOB', 1, 'N', 'DŻ')
g('inne-sasiedzi', 'Sąsiedzi', '2-4', '52', 2, 'K', 'DRA', 1, 'N', 'K')
g('inne-lancuch', 'Łańcuch', '2-4', '80', 2, 'K', 'DRA', 1, 'N', 'K')
g('uk-machiavelli', 'Machiavelli', '1-5', '52-104', 2, 'K S* C*', 'UKŁ PRZ DOB', 0, 'N', 'Ż8KS')
g('wsp-big-two', 'Big Two', '2-4', '52', 1, 'K', 'WSP', 0, 'N', 'K')
g('tt-spades', 'Spades', '1-4', '52', 2, 'K S* C*', 'LEW ZAP', 0, 'K', 'ŻS')
g('tt-minibridge', 'MiniBridge', '1-4', '52', 1, 'K S* C+', 'LEW DZI', 0, 'K', 'SD')
g('tt-ninety-nine', 'Ninety-Nine', '1-4', '36', 2, 'K S* C*', 'LEW ZAP', 0, 'K', 'SN')
g('tt-oh-hell', 'Oh Hell i Wizard', '1-7', '52-60', 2, 'K S C+', 'LEW ZAP', 0, 'K', 'N8S')
g('tt-500', '500', '2-5', '43', 2, 'K S+ C+', 'LEW LIC DZI', 0, 'K', 'D')
g('tt-skat', 'Skat', '3', '32', 2, 'K S+', 'LEW LIC DZI OCZ', 0, 'K', '')
g('tt-tysiac', 'Tysiąc', '2-4', '24', 3, 'K', 'LEW LIC UKŁ DZI OCZ', 0, 'K', 'ND')
g('tt-358', '358', '3', '52', 2, 'K', 'LEW CEL DZI', 0, 'K', '')
g('tt-kierki', 'Kierki', '2-4', '52', 3, 'K', 'LEW CEL OCZ', 0, 'K', 'ND')
g('wsp-tichu', 'Tichu', '3-4', '56', 3, 'K', 'WSP MOC', 0, 'K', 'N')
g('uk-kanasta', 'Kanasta', '2-4', '108', 2, 'K S+ C+', 'UKŁ DOB', 0, 'K', 'N')
g('tt-honeymoon-bridge', 'Brydż na dwoje', '2', '52', 2, 'K', 'LEW LIC DZI DOB', 0, 'D', '')
g('tt-slim-tricks', 'Slim Tricks', '2', '32', 2, 'K', 'LEW LIC', 0, 'D', '')
g('tt-schnapsen', 'Schnapsen i 66', '2', '20', 1, 'K', 'LEW DOB OCZ', 0, 'D', '')
g('tt-skat-oficerski', 'Skat oficerski', '2', '32', 1, 'K S+', 'LEW ODK DZI', 0, 'D', '8')
g('tt-cross-purposes', 'Cross Purposes', '2, 4', '52', 1, 'K', 'LEW', 0, 'D', 'K')
g('mix-remik-lewowy', 'Remik lewowy', '2-4', '32', 1, 'K S+', 'LEW UKŁ', 0, 'D', 'N')
g('mix-machiavelli-lewy', 'Machiavelli + lewy', '2-4', '52-104', 2, 'K S+ C+', 'LEW UKŁ PRZ', 0, 'D', 'N')
g('mix-pikieta', 'Pikieta', '2', '32', 3, 'K', 'LEW UKŁ', 0, 'D', '')
g('mix-bezik-pinochle', 'Bezik i Pinochle', '2', '48-64', 2, 'K', 'LEW UKŁ DOB OCZ', 0, 'D', '')
g('uk-remik-rynek', 'Remik z rynkiem', '1-5', '52-104', 2, 'K S+', 'UKŁ DOB', 0, 'D', '8N')
g('uk-conquian', 'Conquian', '2-3', '40', 1, 'K', 'UKŁ DOB', 0, 'D', '')
g('uk-gin', 'Gin', '2', '52', 2, 'K', 'UKŁ DOB', 0, 'D', '')
g('wsp-haggis', 'Haggis', '2-3', '52', 2, 'K', 'WSP', 0, 'D', 'K')
g('tt-solo-bridge-CUSTOM', 'Brydż solo (znaczona)', '1', '52', 2, 'S', 'LEW LIC DZI', 0, 'S', '')
g('tt-bridge-for-one', 'Bridge for One (boty)', '1', '52', 2, 'S', 'LEW LIC DZI', 0, 'S', '')
g('tt-lonely-hearts', 'Lonely Hearts', '1', '52', 2, 'S C+ K+', 'LEW SIA', 0, 'S', '')
g('tt-optrita', 'Optrita: Lines', '1', '54', 2, 'S C+ K+', 'LEW SIA', 0, 'S', '')
g('tt-solo-lewowe', 'Pięć krótkich lewowych', '1', '20-54', 1, 'S', 'LEW ZAP', 0, 'S', '')
g('solo-card-capture', 'Card Capture', '1', '54', 2, 'S K+', 'TAL', 1, 'T', 'N')
g('solo-gridcannon', 'Gridcannon', '1', '54', 1, 'S', 'SIA', 1, 'T', '')
g('solo-peasants-revolt', "Peasant's Revolt", '1', '52', 3, 'S', 'TAL UKŁ', 1, 'T', '')
g('solo-area-52', 'Area 52', '1', '52', 1, 'S', 'BIT', 1, 'T', '')
g('solo-scoundrel', 'Scoundrel', '1', '44', 1, 'S', 'MOC', 1, 'T', 'Ż8')
g('solo-pasjanse-otwarte', 'Pasjanse otwarte', '1', '52', 2, 'S', 'PAS ODK', 0, 'T', '')

order = [k for k, _, _ in KAT]
G.sort(key=lambda x: order.index(x['kat']))
FIRST = 4  # spis 1, indeksy 2-3
for i, x in enumerate(G): x['s'] = FIRST + i
NP = FIRST + len(G)


def kod(x, okaz=True):
    s = '<b>%s</b> os · %sk · %s · %s · %s' % (x['os'], x['k'], CZAS[x['cz']], ' '.join(x['tr']), ' '.join(x['me']))
    if x['kl']: s += ' · ✿'
    if okaz and x['ok']: s += ' <span class="ok">+%s</span>' % x['ok']
    return s


def rng(o):
    r = set()
    for p in o.replace(' ', '').split(','):
        a, _, b = p.partition('-'); r |= set(range(int(a), int(b or a) + 1))
    return r


def body_of(x):
    s = read(x['f']).strip('\n')
    L = s.split('\n')
    if x['parts']:
        secs = re.split(r'\n=+\n(\d+)\. ([^\n]+)\n=+\n', '\n' + s)
        d = {int(secs[i]): (secs[i + 1], secs[i + 2]) for i in range(1, len(secs), 3)}
        meta = ''
        if x['f'] == 'tt-polbrydz':
            meta = 'Figura = J Q K A; K = liczba lew w kontrakcie; "strona" = gracz, para, drużyna lub automa.' if x['parts'] == (1,) else 'Punktacja i reguły bazowe: strona %d.' % G[0]['s']
            if x['parts'] == (3,): meta = 'Punktacja: strona %d. Automa z kolumnami: strona %d.' % (G[0]['s'], G[1]['s'])
        else:
            meta = 'Wszystko, o czym tu nie mowa, jak w półbrydżu (od strony %d). Resztki: talia do gry ma 32 karty (7-A), więc 2-6 leżą odłogiem. Tu się przydają: na szczeble i zapowiedzi.' % G[0]['s']
        parts = x['parts']
        if len(parts) == 1: b = d[parts[0]][1].strip('\n')
        else: b = '\n\n'.join('====\n%d. %s\n====\n\n%s' % (k, d[k][0], d[k][1].strip('\n')) for k in parts)
        return meta, b
    rest = L[1:]
    meta = []
    while rest and rest[0].strip(): meta.append(rest.pop(0))
    if x['f'] == 'tt-solo-bridge-CUSTOM':
        rest = L[1:]; meta = []
    return meta, '\n'.join(rest)


def page_game(x):
    meta, b = body_of(x)
    b, st = split_stats(b)
    ml = meta if isinstance(meta, str) else ' '.join(meta)
    ml = re.sub(r'\s*Wersja tematyczna \(Muminki[^\n]*?\.txt', '', ml)
    # odnosniki do plikow -> strony
    pg = {}
    for y in G: pg.setdefault(y['f'], y['s'])
    def lk(t):
        t = re.sub(r'\[?([a-z]+-[A-Za-z0-9-]+)\.txt\]?(, sekcja \d| \(sekcja \d\))?', lambda m: ('s. %d' % (next(y['s'] for y in G if y['f'] == 'tt-polbrydz' and y['parts'] == (int(m[2].strip(' ,()').split()[-1]),)) if m[2] and m[1] == 'tt-polbrydz' else pg[m[1]])) if m[1] in pg else m[0], t)
        return t
    b = lk(b); ml = lk(ml)
    kn = [k for k in KAT if k[0] == x['kat']][0]
    return '''<section class="page" id="p%d"><header><div class="t">%s</div><div class="kat">%s</div><div class="k">%s</div><div class="nr">%d</div></header>
<div class="meta">%s</div><div class="fit" data-max="12.3" data-min="6.5" data-name="%s">%s</div></section>''' % (x['s'], esc(x['t']), kn[1], kod(x), x['s'], esc(ml), esc(x['t']), to_html(b))


def toc():
    h = []
    for k, n, o in KAT:
        h.append('<div class="ct"><h2>%s <span>%s</span></h2><table><colgroup><col style=\"width:24%%\"><col style=\"width:6%%\"><col style=\"width:9%%\"><col style=\"width:4%%\"><col style=\"width:12%%\"><col style=\"width:23%%\"><col style=\"width:4%%\"><col style=\"width:11%%\"><col style=\"width:7%%\"></colgroup>' % (n, o))
        for x in G:
            if x['kat'] == k:
                me = ' '.join(x['me'])
                h.append('<tr><td class="n"><a href="#p%d">%s</a></td><td>%s</td><td>%sk</td><td>%s</td><td>%s</td><td class="m">%s</td><td>%s</td><td class="ok">%s</td><td class="s">%d</td></tr>' % (x['s'], esc(x['t']), x['os'], x['k'], CZAS[x['cz']], ' '.join(x['tr']), me, '✿' if x['kl'] else '', ('+' + x['ok']) if x['ok'] else '', x['s']))
        h.append('</table></div>')
    leg = '''<div class="leg"><b>Symbole.</b> Osoby, talia (k = kart), czas: ◔ do 15 min, ◑ 15-40, ● dłużej. <b>K</b> kompetytywnie, <b>S</b> solo, <b>C</b> koop; * tryb dopisany i symulowany, + dopisany, niesprawdzony. ✿ klimat. Okazje po plusie: ''' + ', '.join('<b>%s</b> %s' % (a, b) for a, b in OKA.items()) + '.<br><b>Mechaniki.</b> ' + ', '.join('<b>%s</b> %s' % (a, b) for a, b in MECH.items()) + '.</div>'
    return '<section class="page" id="spis"><header><div class="t">GRY NA ZWYKŁE KARTY</div><div class="kat">spis</div><div class="k">Indeksy: strony 2-3, alfabetyczny na końcu (s. %d). Gry na talie muminkowe i All In są w osobnym zbiorze.</div><div class="nr">1</div></header>%s<div class="fit toc" data-max="9.5" data-name="spis">%s</div></section>' % (NP, leg, '\n'.join(h))


def ref(xs):
    return ', '.join('<a href="#p%d">%s</a>&nbsp;%d' % (x['s'], esc(x['t']).replace(' ', '&nbsp;') if len(x['t']) < 22 else esc(x['t']), x['s']) for x in xs) or '-'


def idx():
    A, B = [], []
    def sec(L, t, rows): L.append('<h2>%s</h2>' % t + ''.join('<p><b>%s</b> %s</p>' % (a, ref(b)) for a, b in rows if b))
    occ = {'Ż': [], '8': [], 'N': [], 'K': [], 'D': [], 'S': []}
    for x in G:
        own = {'P': '', 'T': 'S'}.get(x['kat'], x['kat'])
        for o in occ:
            if o == own or o in x['ok']: occ[o].append(x)
    sec(A, 'OKAZJE (razem z dodatkowymi)', [(o + ' ' + OKA[o], occ[o]) for o in occ])
    sec(A, 'LICZBA GRACZY', [('1 sam', [x for x in G if 1 in rng(x['os'])]), ('2', [x for x in G if 2 in rng(x['os'])]), ('3', [x for x in G if 3 in rng(x['os'])]), ('4', [x for x in G if 4 in rng(x['os'])]), ('5 i więcej', [x for x in G if max(rng(x['os'])) >= 5])])
    tr = lambda c: [x for x in G if any(t[0] == c for t in x['tr'])]
    sec(A, 'TRYB', [('C koop', tr('C')), ('S solo (poza grami tylko solo)', [x for x in tr('S') if x['os'] != '1']), ('tylko solo', [x for x in G if x['os'] == '1']), ('tylko K', [x for x in G if x['tr'] == ['K']])])
    sec(B, 'MECHANIKI', [('%s %s' % (m, n), [x for x in G if m in x['me']]) for m, n in MECH.items()])
    L = [x for x in G if 'LEW' in x['me']]
    sec(B, 'LEWOWE DOKŁADNIEJ', [('z licytacją o kontrakt', [x for x in L if 'LIC' in x['me']]), ('z zapowiedzią', [x for x in L if 'ZAP' in x['me']]), ('z celem z góry', [x for x in L if 'CEL' in x['me']]), ('z układami', [x for x in L if 'UKŁ' in x['me']]), ('czyste, bez zapowiadania', [x for x in L if not set(x['me']) & {'LIC', 'ZAP', 'CEL', 'UKŁ'}])])
    sec(B, 'KLIMAT', [('✿ z klimatem', [x for x in G if x['kl']])])
    sec(B, 'CZAS', [('◔ do 15 min', [x for x in G if x['cz'] == 1]), ('● długie', [x for x in G if x['cz'] == 3])])
    def dk(x): return x['k']
    sec(B, 'TALIA', [('20-32 karty', [x for x in G if x['k'] in ('20', '24', '32', '26', '32-40', '2×13')]), ('36-48', [x for x in G if x['k'] in ('36', '40', '43', '44', '40-52', '48-64')]), ('z jokerami', [x for x in G if x['k'] in ('54', '56', '108', '20-54', '52-60')]), ('dwie talie', [x for x in G if x['k'] in ('2×52', '52-104', '108', '80', '48-64')])])
    out = ''
    for n, L, t in ((2, A, 'INDEKS: OKAZJE, GRACZE, TRYB'), (3, B, 'INDEKS: MECHANIKI, KLIMAT, CZAS, TALIA')):
        out += '<section class="page"><header><div class="t">%s</div><div class="kat"></div><div class="k">Liczba przy nazwie to strona.</div><div class="nr">%d</div></header><div class="fit idx" data-max="10" data-name="indeks%d">%s</div></section>' % (t, n, n, ''.join(L))
    return out


PL = 'aąbcćdeęfghijklłmnńoóprsśtuvwxyzźż'
def plkey(t):
    return [PL.index(c) if c in PL else ord(c) for c in t.lower()]


def alpha():
    xs = sorted(G, key=lambda x: plkey(x['t']))
    rows, last = [], ''
    for x in xs:
        l = x['t'][0].upper()
        if not l.isalpha(): l = '#'
        if l != last: rows.append('<h2>%s</h2>' % l); last = l
        rows.append('<p><a href="#p%d"><b>%s</b></a> <span class="ok">%s os · %s · %s</span> <span class="pg">%d</span></p>' % (x['s'], esc(x['t']), x['os'], CZAS[x['cz']], ' '.join(x['tr']), x['s']))
    return '<section class="page" id="alfa"><header><div class="t">INDEKS ALFABETYCZNY</div><div class="kat"></div><div class="k">Liczba po prawej to strona.</div><div class="nr">%d</div></header><div class="fit idx alfa" data-max="10.5" data-name="alfa">%s</div></section>' % (NP, ''.join(rows))


CSS = '''@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Segoe UI",Calibri,Arial,sans-serif;color:#000;line-height:1.28}
.page{width:210mm;height:296.8mm;padding:9mm 10mm 8mm 13mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden}
header{display:grid;grid-template-columns:1fr auto;border-bottom:1.2pt solid #000;padding-bottom:1mm;margin-bottom:1.5mm;align-items:end}
header .t{font-size:16pt;font-weight:700;line-height:1.1}header .kat{font-size:8.5pt;text-align:right;letter-spacing:.04em}header .k{font-size:9.5pt}header .nr{font-size:14pt;font-weight:700;text-align:right}
.ok{color:#555}.meta{font-size:8.5pt;color:#333;margin-bottom:1.5mm}.meta:empty{display:none}
.fit{flex:1;min-height:0;column-count:2;column-gap:6mm;overflow:hidden}
h2{font-size:1.08em;margin:.5em 0 .25em;border-bottom:.5pt solid #999}h2:first-child,h3:first-child{margin-top:0}h2 span{font-weight:400;font-size:.85em}
h3{font-size:1em;margin:.65em 0 .15em;break-after:avoid}h3 span{font-weight:400}p{margin:.2em 0}ul{margin:.1em 0;padding-left:1.25em}li{margin:.12em 0}li.n{list-style:none;margin-left:-1.1em}.sub{margin-left:.6em;color:#111}
i{font-style:normal}.skrot{font-style:italic}a{color:inherit;text-decoration:none}
.toc{column-count:1;line-height:1.14}.ct{break-inside:avoid}.toc table{border-collapse:collapse;width:100%;table-layout:fixed}.toc td{padding:.03em .22em;vertical-align:top;white-space:nowrap;border-bottom:.3pt dotted #bbb}.toc td.n{font-weight:600;white-space:normal}.toc td.m{white-space:normal}.toc td.s{text-align:right;font-weight:700}
.leg{font-size:7.6pt;line-height:1.25;margin-bottom:1.5mm;border-bottom:.5pt solid #999;padding-bottom:1mm}
.idx p{margin:.25em 0 .35em}.idx p b:first-child{display:inline-block;margin-right:.3em}.alfa h2{margin:.4em 0 .1em;break-after:avoid}.alfa p{margin:.08em 0;display:flex;gap:.4em}.alfa .ok{flex:1;font-size:.8em;align-self:center}.alfa .pg{font-weight:700}'''
pages = [page_game(x) for x in G]
html_text = '<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Gry na zwykłe karty</title><style>%s</style></head><body>%s%s%s%s%s</body></html>' % (CSS, toc(), idx(), ''.join(pages), alpha(), FIT_JS)
if __name__ == '__main__':
    render(html_text, 'gry-zwykle-karty')
