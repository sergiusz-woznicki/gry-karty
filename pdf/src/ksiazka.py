# b') ten sam zbior jako ksiazeczka A5: arkusze A4 poziomo, druk dwustronny (odwracanie po krotkiej krawedzi), zgiac na pol, zszyc.
# Gra na stronie A5; gdy sie nie miesci (czcionka < MIN1), na rozkladowce (dwie strony obok siebie). python ksiazka.py
import re
import zbior as Z
from common import *

MIN1 = 7.4   # najmniejsza czcionka na pojedynczej stronie
W, H = 148.5, 210.0  # strona A5 w mm
OUT_M, IN_M = 7.0, 10.0  # margines zewnetrzny i wewnetrzny (przy grzbiecie)

CSS = Z.CSS.replace('.page{width:210mm;height:296.8mm;padding:9mm 10mm 8mm 13mm;', '.page{width:%smm;height:%smm;padding:7mm %smm 9mm %smm;' % (W, H - .2, OUT_M, IN_M)) + '''
@page{size:A4 landscape;margin:0}
.page{page-break-after:auto}.page.w2{width:%smm;padding-left:%smm}.page.w2 .fit{column-gap:%smm}.page.w2 header,.page.w2 .meta{width:calc(50%% - %smm)}
.page.one .fit{column-count:1}.page.w2 .fit.toc{column-count:2}.toc td{font-size:.95em}.slot.L .page.one{padding-left:%smm;padding-right:%smm}
header .t{font-size:12pt}header .kat{font-size:7pt}header .k{font-size:7.5pt}header .nr{display:none}.meta{font-size:7.5pt}
.sheet{width:297mm;height:209.9mm;display:flex;overflow:hidden;page-break-after:always;position:relative}
.slot{width:%smm;height:%smm;overflow:hidden;position:relative}.slot>.in{position:absolute;top:0}
.pn{position:absolute;bottom:3.5mm;font-size:8pt;font-weight:700}.slot.L .pn{left:%smm}.slot.R .pn{right:%smm}
.title{padding:14mm 12mm}.title h1{font-size:24pt;margin:0 0 2mm}.title p{font-size:9pt}.title .leg{font-size:8pt;border:0}''' % (2 * W, OUT_M, 2 * IN_M, IN_M, OUT_M, IN_M, W, H, OUT_M, OUT_M)


def sec(name, header, body, wide, cls='', maxf=12.3, minf=6.5):
    return '<section class="page %s %s"><header>%s</header><div class="fit %s" data-max="%s" data-min="%s" data-name="%s">%s</div></section>' % ('w2' if wide else 'one', cls, header, cls, maxf, minf, esc(name), body)


def hdr(t, kat, k): return '<div class="t">%s</div><div class="kat">%s</div><div class="k">%s</div>' % (t, kat, k)


def items():
    """lista (nazwa, funkcja(wide) -> html sekcji)"""
    L = []
    def toc_body():
        h = []
        for k, n, o in Z.KAT:
            h.append('<div class="ct"><h2>%s <span>%s</span></h2><table><colgroup><col style="width:39%%"><col style="width:9%%"><col style="width:11%%"><col style="width:5%%"><col style="width:15%%"><col style="width:6%%"><col style="width:7%%"><col style="width:8%%"></colgroup>' % (n, o))
            for x in Z.G:
                if x['kat'] == k:
                    h.append('<tr><td class="n">%s</td><td>%s</td><td>%sk</td><td>%s</td><td>%s</td><td>%s</td><td class="ok">%s</td><td class="s">%d</td></tr>' % (esc(x['t']), x['os'], x['k'], Z.CZAS[x['cz']], ' '.join(x['tr']), '✿' if x['kl'] else '', ('+' + x['ok']) if x['ok'] else '', x['s']))
            h.append('</table></div>')
        return ''.join(h)
    L.append(('spis', lambda w: sec('spis', hdr('SPIS', '', 'Mechaniki (skróty) przy każdej grze w nagłówku i w indeksie.'), toc_body(), w, 'toc', 9.5)))
    def ixs(i, w):
        hh, b = re.findall(r'<header>(.*?)</header><div class="fit idx"[^>]*>(.*?)</div></section>', Z.idx(), re.S)[i]
        return sec('indeks%d' % i, re.sub(r'<div class="nr">\d+</div>', '', hh), b, w, 'idx', 10)
    for i in range(2):
        L.append(('indeks%d' % i, lambda w, i=i: ixs(i, w)))
    for x in Z.G:
        def g(w, x=x):
            s = Z.page_game(x)
            m = re.search(r'<header>(.*?)</header>\s*<div class="meta">(.*?)</div><div class="fit"[^>]*>(.*)</div></section>', s, re.S)
            return sec(x['t'], m[1], m[3], w, maxf=12.3).replace('</header>', '</header><div class="meta">%s</div>' % m[2])
        L.append((x['t'], g))
    def al(w):
        m = re.search(r'<header>(.*?)</header><div class="fit idx alfa"[^>]*>(.*)</div></section>', Z.alpha(), re.S)
        return sec('alfa', re.sub(r'<div class="nr">\d+</div>', '', m[1]), m[2], w, 'idx alfa', 10.5)
    L.append(('alfa', al))
    return L


def doc(body): return '<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Gry na zwykłe karty</title><style>%s</style></head><body>%s%s</body></html>' % (CSS, body, FIT_JS)


TITLE = '<div class="title"><h1>Gry na zwykłe karty</h1><p>Zbiór zasad. Spis na stronie 2, indeksy dalej, alfabetyczny na końcu. Gry na talie Muminków i All In są w osobnym zbiorze.</p><div class="leg">%s</div></div>'


def build():
    for x in Z.G: x['s'] = 100
    Z.NP = 100
    IT = items()
    # przebieg 1: wszystko na jednej stronie, sprawdz czcionke
    probe = ''.join('<div style="width:%smm;height:%smm;overflow:hidden;page-break-after:always">%s</div>' % (W, H, f(False)) for _, f in IT)
    rep = render(doc(probe), 'ksiazka-probe', show=False)
    os.remove(OUT / 'ksiazka-probe.pdf')
    def wide(n):
        v = rep.get(n, '0'); return v.endswith('!') or float(v.rstrip('!')) < MIN1
    # numeracja: strona 1 tytul; rozkladowka zaczyna sie na stronie parzystej (lewej)
    pages, p = [('T', None)], 2
    queue = [(n, f, wide(n)) for n, f in IT]
    while queue:
        n, f, w = queue[0]
        if w and p % 2 == 1:
            j = next((i for i, q in enumerate(queue) if not q[2] and i < 4), None)
            if j is not None: n, f, w = queue.pop(j)
            else: pages.append(('B', None)); p += 1; continue
        else: queue.pop(0)
        pages.append((n, (f, w))); p += 2 if w else 1
        for x in Z.G:
            if x['t'] == n: x['s'] = p - (2 if w else 1)
    L = p - 1
    while L % 4: L += 1
    # strony logiczne: (html sekcji, przesuniecie 0/1)
    logical = {}
    q = 1
    alfa_p = None
    for n, v in pages:
        if n == 'T':
            logical[q] = ('<section class="page one">%s</section>' % (TITLE % Z.toc().split('<div class="leg">')[1].split('</div>')[0]), 0); q += 1; continue
        if n == 'B': logical[q] = ('', 0); q += 1; continue
        if n == 'alfa': Z.NP = q
        f, w = v
        logical[q] = (f, w, 0); q += 1
        if w: logical[q] = (f, w, 1); q += 1
    while q <= L: logical[q] = ('', 0); q += 1
    # spis odwoluje sie do stron: odswiez po numeracji
    html_of = {}
    def slot(n, side):
        e = logical[n]
        if len(e) == 2:
            h, off = e
        else:
            f, w, off = e
            h = f(w)
        mv = -W if off else 0
        pad = '' if not h else '<div class="pn">%d</div>' % n
        return '<div class="slot %s"><div class="in" style="left:%smm">%s</div>%s</div>' % (side, mv, h, pad)
    # marginesy: strona parzysta (lewa) ma wewnetrzny z prawej; nieparzysta z lewej. Pojedyncza: przesun zawartosc.
    sheets = []
    for i in range(L // 4):
        a, b, c, d = L - 2 * i, 1 + 2 * i, 2 + 2 * i, L - 1 - 2 * i
        sheets.append('<div class="sheet">%s%s</div>' % (slot(a, 'L'), slot(b, 'R')))
        sheets.append('<div class="sheet">%s%s</div>' % (slot(c, 'L'), slot(d, 'R')))
    body = ''.join(sheets)
    return doc(body), L, [(n, v[1] if v else None) for n, v in pages]


if __name__ == '__main__':
    h, L, pl = build()
    rep = render(h, 'gry-zwykle-karty-ksiazka')
    print('stron A5:', L, 'arkuszy:', L // 4)
    print('rozkladowki:', [n for n, w in pl if w])
