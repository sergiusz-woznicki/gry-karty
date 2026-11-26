# c) polbrydz na jednej kartce A4 (dwustronnie, zgiac na pol): python polbrydz.py
import re
from common import *
s = '\n' + read('tt-polbrydz')
q = re.split(r'\n=+\n(\d+)\. ([^\n]+)\n=+\n', s)
d = {int(q[i]): q[i + 2].strip('\n') for i in range(1, len(q), 3)}
a = d[1].replace('osobny plik tt-polbrydz-ext.txt', 'zob. duży zbiór')
front = '''<h1>Półbrydż</h1><p class="sub">Gra na poły poważna.</p><p class="sub2">(Wciskany, Na styk)</p>
<h3>Skala</h3><p class="big">♣ &lt; ♦ &lt; ♥ &lt; ♠ &lt; BA</p><p>Lewy ogółem, 4-8 (z dziadkiem 6-8).</p>
<h3>Punkty (K = kontrakt)</h3><table><tr><td>dokładnie</td><td><b>2 × K</b></td><td>przeciwnik 0</td></tr><tr><td>nadróbki</td><td><b>K</b></td><td>przeciwnik 2 za każdą</td></tr><tr><td>wpadka</td><td><b>0</b></td><td>przeciwnik 4 za każdą brakującą</td></tr></table>
<p>Kontrakt 5: 5 lew = 10:0; 6 = 5:2; 7 = 5:4; 4 = 0:4; 3 = 0:8. Do 50.</p>
<h3>Progi</h3><table><tr><td>2 os, po 8</td><td>4</td></tr><tr><td>2 os, po 10 (do 60)</td><td>5</td></tr><tr><td>2 os, 24 karty, po 6</td><td>3</td></tr><tr><td>2 os, 52 karty, po 13</td><td>7</td></tr><tr><td>talon, cztery ręce</td><td>5</td></tr><tr><td>dziadek</td><td>6</td></tr><tr><td>trzecia ręka, 4 os 1 na 3</td><td>3</td></tr><tr><td>3 os 1 na 2</td><td>4</td></tr><tr><td>3 os para na 1, 4 os pary</td><td>5</td></tr></table>'''
back = '''<h2>Automa na jeden rzut oka</h2><h3>Licytacja</h3><p><b>SIŁA koloru</b> = widoczne karty tego koloru + wszystkie widoczne figury.</p><p>Najniższa legalna odzywka kolorowa, gdzie SIŁA ≥ liczba lew. Zawsze otwiera (nic nie pasuje: 4 w najsilniejszym, remis młodszy). Nie może przebić: raz 5. kolumna, potem pas.</p>
<h3>Lewy</h3><table><tr><th></th><th>chce</th><th>wciska*</th></tr><tr><td>wychodzi</td><td>najwyższe atu, bez atu najwyższa</td><td>najniższa nie-atu</td></tr><tr><td>dokłada</td><td>najniższa bijąca, inaczej najniższa</td><td>najwyższa niebijąca, inaczej najwyższa</td></tr><tr><td>bez koloru</td><td>najniższe bijące atu, inaczej najniższa nie-atu</td><td>jak dokłada</td></tr></table>
<p>* Gdy rozgrywacie wy i macie już swoje K lew. PODMIANKA: spodnia lepsza i legalna? Gra spodnią. Remis: kolor krótszy w widocznych, potem kolumna z lewej.</p><p>Lewa już automy: najniższa.</p>
<h3>Punkty automy</h3><p>Jej nadróbki jej nie szkodzą: 2 × K. Wpadka: 4 dla was za każdą.</p>
<h3>Poziomy</h3><p><b>Łatwy</b> (półgłówek): z podmianką, punktuje jak gracz. <b>Średni</b> (półmózg): bez podmianki. <b>Normalny</b> (półinteligent): z podmianką. <b>Trudny</b> (półbóg): normalny, zaczyna z 10 pkt.</p>
<h3>Kolejność</h3><p>Solo G - A. Koop 2 os: G1 - A1 - G2 - A2. 3 os: i G3 na końcu. Wychodzi miejsce, które wzięło.</p>
<h3>Talia znaczona</h3><p>PUŁAP = jej karty w kolorze + wszystkie kropki - X. Solo 4 (łatwiej 5), koop 2 os 11, 3 os 17.</p>'''
def pan(n, h, c=1, mx=10.5): return '<div class="pan"><div class="fit" style="column-count:%d" data-max="%s" data-min="5.5" data-bal="0" data-name="%s">%s</div></div>' % (c, mx, n, h)
CSS = '''@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Segoe UI",Calibri,Arial,sans-serif;line-height:1.24;color:#000}.page{width:297mm;height:209.8mm;display:flex;page-break-after:always;overflow:hidden}.pan{width:148.5mm;padding:8mm 8mm;display:flex;min-height:0}.fit{flex:1;min-width:0;min-height:0;overflow:hidden;column-gap:4mm}
h1{font-size:2.6em;margin:0}.sub{font-size:1.25em;font-style:italic;margin:0}.sub2{margin:0 0 .6em}.big{font-size:1.5em;margin:.1em 0}h2{font-size:1.2em;margin:0 0 .3em;border-bottom:.6pt solid #000}h3{font-size:1em;margin:.6em 0 .12em;break-after:avoid}h3 span{font-weight:400}p{margin:.18em 0}ul{margin:.1em 0;padding-left:1.2em}li{margin:.1em 0}.sub{margin-left:0}li .sub{font-size:1em;font-style:normal;margin-left:.5em}table{border-collapse:collapse;width:100%}td,th{border:.4pt solid #777;padding:.12em .4em;text-align:left;vertical-align:top}i{font-style:normal}'''
h = '<!doctype html><html lang="pl"><head><meta charset="utf-8"><style>%s</style></head><body><section class="page">%s%s</section><section class="page">%s%s</section>%s</body></html>' % (CSS, pan('tył', back, 1, 10), pan('okładka', front, 1, 12), pan('kompetytywny', '<h2>Kompetytywny 2-4 os</h2>' + to_html(a), 2, 10), pan('solo/koop', '<h2>Solo i koop 1-3 os (zwykła talia)</h2>' + to_html(d[2]), 2, 10), FIT_JS)
if __name__ == '__main__':
    render(h, 'polbrydz-a4')


# c') ta sama tresc na kartce skladanej dwa razy, na krzyz (A6). Strona A: u gory (do gory nogami) tyl | okladka, na dole rozkladowka; strona B: cala kartka.
fr_a, fr_b = front.split('<h3>Progi</h3>')
bk_a, bk_b = back.split('<h3>Poziomy</h3>')
INSTR = '<p class="ins">Druk dwustronny, odwracanie po dłuższej krawędzi. Składanie: strona z okładką do siebie, rozkładówką (Automa) w dół i prosto; górną połowę zegnij do tyłu, potem całość na pół w pionie, okładką na wierzch. Tę stronę widać po rozłożeniu całej kartki.</p>'
def p6(n, h, c=1, mx=10): return '<div class="p6"><div class="fit" style="column-count:%d" data-max="%s" data-min="5" data-bal="0" data-name="%s">%s</div></div>' % (c, mx, n, h)
CSS4 = '''@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Segoe UI",Calibri,Arial,sans-serif;line-height:1.22;color:#000}
.page{width:210mm;height:296.8mm;page-break-after:always;overflow:hidden;display:flex;flex-direction:column}.half{height:148.4mm;display:flex}.rot{transform:rotate(180deg)}
.p6{width:105mm;padding:7mm 7mm;display:flex;min-height:0}.wide{width:210mm;padding:7mm 7mm;display:flex}.wide .fit{column-gap:14mm}.full{flex:1;padding:8mm 8mm 4mm;display:flex;min-height:0}.full .fit{column-gap:5mm;column-rule:.3pt solid #bbb}
.fit{flex:1;min-width:0;min-height:0;overflow:hidden}.ins{font-size:7pt;color:#444;padding:0 8mm 4mm;margin:0}
h1{font-size:2.4em;margin:0}.sub{font-size:1.2em;font-style:italic;margin:0}.sub2{margin:0 0 .5em}.big{font-size:1.4em;margin:.1em 0}h2{font-size:1.15em;margin:0 0 .3em;border-bottom:.6pt solid #000}h3{font-size:1em;margin:.55em 0 .1em;break-after:avoid}h3 span{font-weight:400}p{margin:.18em 0}ul{margin:.1em 0;padding-left:1.15em}li{margin:.1em 0}li .sub{font-size:1em;font-style:normal;margin-left:.5em}table{border-collapse:collapse;width:100%}td,th{border:.4pt solid #777;padding:.1em .35em;text-align:left;vertical-align:top}i{font-style:normal}'''
h4 = '<!doctype html><html lang="pl"><head><meta charset="utf-8"><style>%s</style></head><body><section class="page"><div class="half rot">%s%s</div><div class="half"><div class="wide"><div class="fit" style="column-count:2" data-max="12" data-min="5" data-name="rozkladowka">%s</div></div></div></section><section class="page"><div class="full"><div class="fit" style="column-count:3" data-max="10" data-min="5" data-name="kartka">%s</div></div>%s</section>%s</body></html>' % (
    CSS4, p6('tył', '<h3>Progi</h3>' + fr_b + '<h3>Poziomy</h3>' + bk_b, 1, 10), p6('okładka', fr_a, 1, 13), bk_a,
    '<h2>Kompetytywny 2-4 os</h2>' + to_html(a) + '<h2>Solo i koop 1-3 os (zwykła talia)</h2>' + to_html(d[2]), INSTR, FIT_JS)
if __name__ == '__main__':
    render(h4, 'polbrydz-a4-na4')


# c'') ksiazeczka A6 z jednej kartki A4: zlozyc dwa razy na krzyz, rozciac gorne zgiecie. 8 stron: 1 okladka (punkty, progi), 2-7 opis, 8 cala automa.
# Strona A: gora (do gory nogami) 5 | 4, dol 8 | 1. Strona B: gora 3 | 6, dol 2 | 7. Druk dwustronny, odwracanie po dluzszej krawedzi.
PW, PH = 105.0, 148.4
FLOW = '<h2>Kompetytywny 2-4 os</h2>' + to_html(a) + '<h2>Solo i koop 1-3 os (zwykła talia)</h2>' + to_html(d[2]) + '<p class="ins">Druk: dwustronnie, odwracanie po dłuższej krawędzi. Strona z okładką do siebie, okładka w prawym dolnym rogu. Górną połowę zegnij do tyłu, potem lewą połowę do tyłu. Rozetnij górne zgięcie.</p>'
CSS8 = CSS4 + '''.sl{width:%smm;height:%smm;overflow:hidden;position:relative}.sl>.in{position:absolute;top:0;height:%smm;display:flex}
.pg{width:%smm;height:%smm;padding:8mm 6.5mm 6mm;display:flex}.flow{width:%smm;height:%smm;padding:8mm 6.5mm 6mm;display:flex}.flow .fit{column-gap:13mm}
.pn{position:absolute;bottom:2.2mm;width:100%%;text-align:center;font-size:7pt;font-weight:700}''' % (PW, PH, PH, PW, PH, 6 * PW, PH)
def flowpage(k):
    return '<div class="sl"><div class="in" style="left:-%smm"><div class="flow"><div class="fit" style="column-count:6" data-max="12" data-min="5" data-bal="0" data-name="opis">%s</div></div></div><div class="pn">%d</div></div>' % (k * PW, FLOW, k + 2)
def onepage(n, h, mx):
    return '<div class="sl"><div class="pg"><div class="fit" data-max="%s" data-min="5" data-bal="0" data-name="%s">%s</div></div></div>' % (mx, n, h)
P8 = {1: onepage('okładka', front, 13), 8: onepage('automa', back, 10)}
for k in range(6): P8[k + 2] = flowpage(k)
def row(l, r, rot): return '<div class="half%s">%s%s</div>' % (' rot' if rot else '', P8[l], P8[r])
h8 = '<!doctype html><html lang="pl"><head><meta charset="utf-8"><style>%s</style></head><body><section class="page">%s%s</section><section class="page">%s%s</section>%s</body></html>' % (
    CSS8, row(4, 5, 1), row(8, 1, 0), row(6, 3, 1), row(2, 7, 0), FIT_JS)
if __name__ == '__main__':
    render(h8, 'polbrydz-a4-ksiazka')
