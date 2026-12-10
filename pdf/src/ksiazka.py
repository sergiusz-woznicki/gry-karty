# b') ten sam zbior jako ksiazeczka A5: arkusze A4 poziomo, druk dwustronny (odwracanie po krotkiej krawedzi). Arkusze ida zeszytami
# po ok. ZESZYT: kazdy zeszyt zgiac na pol i zszyc osobno, zeszyty polozyc jeden za drugim (i ew. skleic grzbietem).
# Gra na stronie A5; gdy sie nie miesci (czcionka < MIN1), na rozkladowce. Rozdzialy (rodziny) sie nie mieszaja: w obrebie rozdzialu
# wolno zamienic kolejnosc, zeby rozkladowka zaczela sie na lewej stronie; inaczej strona zostaje pusta. python ksiazka.py
import re, copy
import zbior as Z
from common import *

MIN1 = 7.4   # najmniejsza czcionka na pojedynczej stronie
ZESZYT = 7   # arkuszy w zeszycie (ok.)
W, H = 148.5, 210.0  # strona A5 w mm
OUT_M, IN_M = 7.0, 10.0  # margines zewnetrzny i wewnetrzny (przy grzbiecie)

CSS = Z.CSS.replace('.page{width:210mm;height:296.8mm;padding:9mm 10mm 8mm 13mm;', '.page{width:%smm;height:%smm;padding:7mm %smm 9mm %smm;' % (W, H - .2, OUT_M, IN_M)) + '''
@page{size:A4 landscape;margin:0}
.page{page-break-after:auto}.page.w2{width:%smm;padding-left:%smm}.page.w2 .fit{column-gap:%smm}.page.w2 header,.page.w2 .meta{width:calc(50%% - %smm)}.page.w2 header.in{width:auto;break-inside:avoid}.page.w2 .fit .meta{width:auto}
.page.one .fit{column-count:1}.page.w2 .fit.toc{column-count:2}.toc td{font-size:.95em}.slot.L .page.one{padding-left:%smm;padding-right:%smm}
header .t{font-size:12pt}header .kat{font-size:7pt}header .k{font-size:7.5pt}header .nr{display:none}.meta{font-size:7.5pt}
.sheet{width:297mm;height:209.9mm;display:flex;overflow:hidden;page-break-after:always;position:relative}
.slot{width:%smm;height:%smm;overflow:hidden;position:relative}.slot>.in{position:absolute;top:0}
.pn{position:absolute;bottom:3.5mm;font-size:8pt;font-weight:700}.slot.L .pn{left:%smm}.slot.R .pn{right:%smm}
.title{padding:14mm 12mm}.title h1{font-size:24pt;margin:0 0 2mm}.title p{font-size:9pt}.title p.kryt{font-size:11pt;font-style:italic;font-weight:700;margin:0 0 3mm}.title .leg{font-size:7.6pt;border:0}''' % (2 * W, OUT_M, 2 * IN_M, IN_M, OUT_M, IN_M, W, H, OUT_M, OUT_M)
COLS5 = '<colgroup><col style="width:27%"><col style="width:7%"><col style="width:9%"><col style="width:4%"><col style="width:9%"><col style="width:20%"><col style="width:7%"><col style="width:11%"><col style="width:6%"></colgroup>'


def sec(name, header, body, wide, cls='', maxf=12.3, minf=6.5, meta=''):
    if wide and cls not in ('toc', 'idx', 'idx alfa'):  # rozkladowka: naglowek tylko nad lewa strona, prawa zaczyna sie od gory
        return '<section class="page w2 %s"><div class="fit %s" data-max="%s" data-min="%s" data-name="%s"><header class="in">%s</header>%s%s</div></section>' % (
            cls, cls, maxf, minf, esc(name), header, meta, body)
    return '<section class="page %s %s"><header>%s</header>%s<div class="fit %s" data-max="%s" data-min="%s" data-name="%s">%s</div></section>' % (
        'w2' if wide else 'one', cls, header, meta, cls, maxf, minf, esc(name), body)


def hdr(t, kat, k): return '<div class="t">%s</div><div class="kat">%s</div><div class="k">%s</div>' % (t, kat, k)


def expand():
    """wpisy z parts5 dziela sie na kilka stron; nazwy do indeksow wg sekcji"""
    out, cnt = [], {}
    for x in Z.G:
        base = x['t'].split(' (')[0]
        if not x.get('parts5'):
            cnt[base] = cnt.get(base, 0) + 1
            if cnt[base] > 1: x['t'] = '%s (%d)' % (base, cnt[base])
            out.append(x); continue
        for i, p in enumerate(x['parts5']):
            y = copy.deepcopy(x); y['parts'] = p
            y['names'] = [n for n in x['names'] if n[1].get('sec') in p]
            cnt[base] = cnt.get(base, 0) + 1
            if cnt[base] > 1: y['t'] = '%s (%d)' % (base, cnt[base])
            out.append(y)
    return out


def items():
    """lista (nazwa, rodzina, funkcja(wide) -> html sekcji)"""
    L = []
    for i, fs in enumerate((Z.KAT[:Z.order.index(Z.SPLIT)], Z.KAT[Z.order.index(Z.SPLIT):])):
        L.append(('spis%d' % i, '_', lambda w, fs=fs, i=i: sec('spis%d' % i, hdr('SPIS' + (', cd.' if i else ''), 'wg rodzin', 'Każda gra osobno, także te opisane razem. Mechaniki i okazje: legenda na s. 1.'),
                                                           ''.join(Z.toc_fam(*f, cols=COLS5) for f in fs), w, 'toc', 9.5)))
    def ixs(i, w):
        hh, b = re.findall(r'<header>(.*?)</header><div class="fit idx"[^>]*>(.*?)</div></section>', Z.idx(True), re.S)[i]
        return sec('indeks%d' % i, re.sub(r'<div class="nr">\d+</div>', '', hh), b, w, 'idx', 10)
    for i in range(Z.NIDX - 1):
        L.append(('indeks%d' % i, '_', lambda w, i=i: ixs(i, w)))
    for x in Z.G:
        def g(w, x=x):
            t, kat, k, meta, pod, h = Z.page_parts(x)
            m = '<div class="meta">%s%s</div>' % (esc(meta), ('<br>' + pod) if pod else '')
            return sec(t, hdr(esc(t), kat, k), h, w, meta=m)
        L.append((x['t'], x['kat'], g))
    def al(w):
        m = re.search(r'<header>(.*?)</header><div class="fit idx alfa"[^>]*>(.*)</div></section>', Z.alpha(), re.S)
        return sec('alfa', re.sub(r'<div class="nr">\d+</div>', '', m[1]), m[2], w, 'idx alfa', 10.5)
    L.append(('alfa', '_', al))
    return L


def doc(body): return '<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Gry na zwykłe karty</title><style>%s</style></head><body>%s%s</body></html>' % (CSS, body, FIT_JS)


TITLE = '<div class="title"><h1>Gry na zwykłe karty</h1><p class="kryt">Tradycyjne, adaptacje i pomysły własne. Minimum reguł i losu, maksimum kombinowania i strategii. Bez liczenia oczek i premii za szczęśliwy traf.</p><p>Zbiór zasad, ułożony wg rodzin: gry podobne leżą obok siebie. Spis od s. 2, indeksy dalej, alfabetyczny na końcu. Liczba w odnośniku (s. 12) to strona.</p><div class="leg">%s</div></div>'


def build():
    Z.G[:] = expand()
    for x in Z.G: x['s'] = 100
    Z.NP = 100
    IT = items()
    probe = ''.join('<div style="width:%smm;height:%smm;overflow:hidden;page-break-after:always">%s</div>' % (W, H, f(False)) for _, _, f in IT)
    rep = render(doc(probe), 'ksiazka-probe', show=False)
    os.remove(OUT / 'ksiazka-probe.pdf')
    def wide(n):
        v = rep.get(n, '0'); return v.endswith('!') or float(v.rstrip('!')) < MIN1
    # strona 1 tytul; rozkladowka zaczyna sie na stronie parzystej (lewej); zamiana tylko w obrebie rodziny
    pages, p = [('T', None, None)], 2
    queue = [(n, k, f, wide(n)) for n, k, f in IT]
    blanks = 0; kat = {n: k for n, k, _, _ in queue}
    def baza(n): return re.split(r':| \(', n)[0]
    while queue:
        n, k, f, w = queue[0]
        if w and p % 2 == 1:
            # czesci tej samej gry (Polbrydz: ..., rozszerzenia (2)) zostaja w swojej kolejnosci
            j = next((i for i, q in enumerate(queue) if not q[3] and q[1] == k and k != '_' and baza(q[0]) not in [baza(x[0]) for x in queue[:i]]), None)
            if j is not None: n, k, f, w = queue.pop(j)
            elif pages[-1][0].startswith('indeks') and not pages[-1][2]:  # zamiast pustej strony: ostatni indeks na rozkladowke
                pages[-1] = (*pages[-1][:2], True); p += 1; continue
            elif k != '_' and kat.get(pages[-1][0]) == k and not pages[-1][2] and baza(pages[-1][0]) != baza(n):  # rozkladowka przed ostatnia gra z tego rozdzialu
                prev = pages.pop(); pages += [(n, f, w), prev]; queue.pop(0)
                for x in Z.G:
                    if x['t'] == n: x['s'] = p - 1
                    if x['t'] == prev[0]: x['s'] = p + 1
                p += 2; continue
            else: pages.append(('B', None, None)); p += 1; blanks += 1; continue
        else: queue.pop(0)
        pages.append((n, f, w))
        for x in Z.G:
            if x['t'] == n: x['s'] = p
        if n == 'alfa': Z.NP = p
        p += 2 if w else 1
    L = p - 1
    while L % 4: L += 1
    # spis gier odwoluje sie do stron: kolejnosc Z.G wg stron
    Z.G.sort(key=lambda x: x['s'])
    logical, q = {}, 1
    for n, f, w in pages:
        if n == 'T':
            logical[q] = ('<section class="page one">%s</section>' % (TITLE % Z.legend()), 0); q += 1; continue
        if n == 'B': logical[q] = ('', 0); q += 1; continue
        logical[q] = (f, w, 0); q += 1
        if w: logical[q] = (f, w, 1); q += 1
    while q <= L: logical[q] = ('', 0); q += 1
    def slot(n, side):
        e = logical[n]
        if len(e) == 2: h, off = e
        else:
            f, w, off = e; h = f(w)
        pad = '' if not h else '<div class="pn">%d</div>' % n
        return '<div class="slot %s"><div class="in" style="left:%smm">%s</div>%s</div>' % (side, -W if off else 0, h, pad)
    # zeszyty po ok. ZESZYT arkuszy, kazdy zlozony i zszyty osobno; ulozone jeden za drugim daja cala ksiazke
    n = L // 4; k = max(1, round(n / ZESZYT)); sizes = [n // k + (1 if i < n % k else 0) for i in range(k)]
    sheets, s0, zesz = [], 1, []
    for m in sizes:
        e = s0 + 4 * m - 1; zesz.append((m, s0, e))
        for i in range(m):
            a, b, c, d = e - 2 * i, s0 + 2 * i, s0 + 1 + 2 * i, e - 1 - 2 * i
            sheets.append('<div class="sheet">%s%s</div>' % (slot(a, 'L'), slot(b, 'R')))
            sheets.append('<div class="sheet">%s%s</div>' % (slot(c, 'L'), slot(d, 'R')))
        s0 = e + 1
    # rozkladowka na styku zeszytow (lewa polowa na koncu jednego, prawa na poczatku nastepnego)
    styk, q = [], 1
    for nm, f, w in pages:
        if w and any(q == e for _, _, e in zesz[:-1]): styk.append(nm)
        q += 2 if w else 1
    return doc(''.join(sheets)), L, [(n, w) for n, f, w in pages], blanks, zesz, styk


if __name__ == '__main__':
    h, L, pl, blanks, zesz, styk = build()
    rep = render(h, 'gry-zwykle-karty-ksiazka')
    print('stron A5:', L, 'arkuszy:', L // 4, 'pustych w srodku:', blanks)
    a = 1
    for i, (m, s0, e) in enumerate(zesz):
        print('zeszyt %d: arkusze %d-%d (%d), strony %d-%d' % (i + 1, a, a + m - 1, m, s0, e)); a += m
    if styk: print('rozkladowki na styku zeszytow:', styk)
    print('rozkladowki:', [n for n, w in pl if w])
