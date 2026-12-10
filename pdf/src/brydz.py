# brydz-nauka: osobny zeszyt obok zbioru (gry/brydz-nauka/*.txt): Brydz z automa, licytacja i wist pod zaslona, zaklady o kolor + karta przy stole.
# pdf/brydz/: kazdy rozdzial osobno: <gra>.pdf (A4) i <gra>-ksiazka.pdf (A5, arkusze A4 poziomo, druk dwustronny po krotkiej krawedzi). python brydz.py
# brydz/brydz-z-automa-karta.pdf: karta przy stole, 2 strony A4 poziomo: automa, druk dwustronny (jedna kartka; na stole lezy strona
# "Gracie wy" albo "Grają oni"), rece rozlozone jak przy stole: N u gory, W z lewej, E z prawej, ty na dole.
# brydz/brydz-z-automa-a4-ksiazka.pdf: cala gra na jednej kartce A4 zlozonej dwa razy (A6, common.ksiazka8); okladki: z przodu przygotowanie i kontrakt, z tylu zapis.
import io, re
from common import *
import teoria as T

SRC = ROOT / 'gry' / 'brydz-nauka'
GAMES = ['brydz-z-automa', 'licytacja-pod-zaslona', 'wist-pod-zaslona', 'zaklady-o-kolor']


def norma():
    # tabela normy z tekstu gry (jedno zrodlo): wiersze "   Gracie wy, kolor: 9 lew do 24 pkt, 10 do 30, ..."
    s = io.open(SRC / 'brydz-z-automa.txt', encoding='utf8').read()
    rows = re.findall(r'^ +((?:Gracie wy|Grają oni), (?:kolor|BA)): (.*)\.$', s, re.M)
    assert len(rows) == 4, rows
    return '<table class="t">%s</table>' % ''.join('<tr><th>%s</th><td>%s</td></tr>' % (esc(a), esc(b.replace(' lew ', ' ').replace(' pkt', ''))) for a, b in rows)


KROPKA = '''<p><b>Kropka</b>: z rzędu karta z kropką (od środka); <b>bez kropki</b>: z brzegu; nie ma takiej: z drugiej grupy.</p>
<p><b>Lewa rozstrzygnięta</b>: leży w niej as albo najwyższa karta koloru, jaka jest jeszcze w grze, albo atu na kolor boczny.</p>'''
WSPOLNE = '''<div class="C"><h3>Każda automa</h3>%s
<p><b>Dokłada do koloru:</b> jako <b>trzecia albo czwarta</b>, gdy lewa nierozstrzygnięta: <b>kropka</b> (ale czwarta, gdy bierze jej partner: bez kropki). Inaczej, także zawsze jako druga: <b>bez kropki</b>.</p>
<p><b>Nie ma koloru:</b> bierze jej partner, a lewa rozstrzygnięta albo automa gra czwarta: <b>zrzutka</b>. Inaczej <b>atu bez kropki</b>; nie ma atu: zrzutka.</p>
<p><b>Zrzutka:</b> bez kropki z najdłuższego koloru, który ma (nie atu); remis: starszy.</p>
<p><b>Wychodzi z zakrytej ręki:</b> 2+ kropki w kolorze: kropka; inaczej bez kropki.</p></div>''' % KROPKA


def obronca(partner, para):
    return '<p><b>Wychodzi:</b> kolor, którym ostatnio wyszedł %s, jeśli go ma. Inaczej najdłuższy kolor pary %s spośród tych, które ma; nie atu, chyba że ma same atu. Remis: starszy.</p>' % (partner, para)


STRONA_WY = '''<section class="strona"><h2>Gracie wy <span>rozgrywasz ty, dziadkiem jest N; E i W bronią</span></h2><div class="stol">
<div class="N"><h3>N: dziadek</h3><p>Odkryty po wiście. Grasz za niego.</p></div>
<div class="W"><h3>W: obrońca</h3><p>Wistuje.</p>%s</div>
%s
<div class="E"><h3>E: obrońca</h3>%s</div>
<div class="S"><h3>S: ty</h3><p>Kolejność: S, W, N, E. Kolor pary: ile kart w kolorze mają razem W i E (z koszulek).</p></div>
</div></section>''' % (obronca('E', 'W+E'), WSPOLNE, obronca('W', 'W+E'))
ROZGR = '''<p><b>Wychodzi</b> (E albo W, kto wziął lewę), pierwsze pasujące:</p><ol>
<li>kontrakt kolorowy, E+W mają więcej atu niż N+S, a wy jeszcze macie atu: <b>atu</b>;</li>
<li>kolor, w którym najwyższą kartę w grze ma dziadek W, a żaden z was go nie przebije (każdy z was ma ten kolor albo nie macie atu, albo BA); remis: starszy;</li>
<li>najdłuższy kolor pary E+W (nie atu); remis: starszy.</li></ol>'''
STRONA_ONI = '''<section class="strona"><h2>Grają oni <span>rozgrywa E, dziadkiem jest W; wistujesz ty</span></h2><div class="stol">
<div class="N"><h3>N: twój partner, obrońca</h3><p>Zakryty.</p>%s</div>
<div class="W"><h3>W: dziadek</h3><p>Odkryty po wiście; automa gra z niego dokładnie: zamiast kropki <b>najniższa karta, która bije</b> (nie ma: najniższa), zamiast bez kropki <b>najniższa</b>.</p>%s<p>Z dziadka: w 1 i 2 najwyższa, w 3 najniższa.</p></div>
%s
<div class="E"><h3>E: rozgrywający</h3><p>Zakryty.</p>%s</div>
<div class="S"><h3>S: ty</h3><p>Wistujesz. Kolejność: S, W, N, E. Kolor pary N+S: N z koszulek, ty ze swojej ręki.</p></div>
</div></section>''' % (obronca('ty', 'N+S'), ROZGR, WSPOLNE, ROZGR)
PRZOD = '''<h2>Brydż z automą: przygotowanie i kontrakt</h2>
<h3>Przygotowanie</h3><p>Ty S, partner N naprzeciw, W po lewej, E po prawej. Po 13 kart. N, E, W zakryte, każda ręka w 4 rzędach (kolor na rząd); kropki bliżej środka, bez kropki z brzegu.</p>
<h3>Kto gra</h3><p>Twoje PH (A 4, K 3, D 2, W 1) + PH partnera N z kropek. Ich PH: 40 minus wasze.</p>
<table class="t"><tr><th>kropki N</th><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td><td>8</td><td>9</td><td>10</td><td>11</td><td>12</td></tr>
<tr><th>PH</th><td>2</td><td>3</td><td>5</td><td>7</td><td>8</td><td>10</td><td>12</td><td>13</td><td>15</td><td>17</td><td>18</td><td>20</td></tr></table>
<p><b>23+</b> wy (rozgrywasz ty, dziadek N). <b>do 17</b> oni (rozgrywa E, dziadek W, wistujesz ty). <b>18-22:</b> obie strony ustalają miano i punkty strony z <b>krótkościami</b> (niżej); gra ta z większą liczbą, remis: starsze miano; obie BA po 20: nowe rozdanie.</p>
<h3>Kontrakt</h3><p><b>Miano</b> (rozgrywający + dziadek): 8+ kier/pik (dłuższy, remis pik) &gt; każda ręka osobno bez singla i renonsu: BA &gt; 8+ trefl/karo (dłuższy, remis karo) &gt; BA.</p>
<p><b>Punkty strony:</b> PH strony; w kontrakcie kolorowym plus <b>krótkości</b> każdej ręki: dubel 1, singiel 2, renons 3 (nie w atu).</p>
<table class="t"><tr><th></th><th>20-22</th><th>23-24</th><th>25</th><th>26-28</th><th>29-32</th></tr><tr><th>BA</th><td>1</td><td>2</td><td>3</td><td>3</td><td>3</td></tr><tr><th>♥ ♠</th><td>2</td><td>3</td><td>3</td><td>4</td><td>4</td></tr><tr><th>♣ ♦</th><td>2</td><td>3</td><td>3</td><td>3</td><td>5</td></tr></table>
<p>33+ szlemik, 37+ szlem.</p>
<h3>Podbicie (rober, chicago)</h3><p>Przed wistem. Gracie wy: dowolny wyższy kontrakt. Grają oni: przebij ich kontrakt dowolnym wyższym (rozgrywasz ty, dziadek N); ich dograną albo szlem: z kontrą. Niżej nie wolno; automa dalej nie licytuje.</p>'''
TYL = '''<h2>Zapis</h2><h3>Robrowy</h3><table class="t">
<tr><th>pod kreską</th><td>kontrakt wykonany: ♣♦ 20, ♥♠ 30, BA 40 + 30 za lewę ponad 6</td></tr>
<tr><th>partia</th><td>100 pod kreską (też na raty); podkreśl, obie strony od zera</td></tr>
<tr><th>nadróbka</th><td>jak lewa (BA 30)</td></tr>
<tr><th>wpadka</th><td>50 za lewę, po partii 100</td></tr>
<tr><th>z kontrą</th><td>pod kreską x2; +50 za wykonanie; nadróbka 100 / po partii 200; wpadka 100, 200, 200, dalej 300 / po partii 200, dalej 300</td></tr>
<tr><th>szlemik, szlem</th><td>500 / po partii 750, 1000 / 1500</td></tr>
<tr><th>rober (2 partie)</th><td>700, gdy oni bez partii; inaczej 500</td></tr></table>
<p>Wynik: wszystkie zapisy wasze minus ich. Plus: wygrany rober, 1000+: świetny.</p>
<h3>Chicago (zamiast robra)</h3><p>Runda 4 rozdań; założenia: 1. nikt, 2. oni, 3. wy, 4. obie strony. Jak rober, ale: 100 pod kreską = dograna, od razu 300 / po partii 500, obie strony od zera; koniec rundy: częściówka pod kreską +100; bez premii za robra.</p>
<h3>Porównawczy</h3><p>Seria 4 albo 8 rozdań, bez podbijania. Rozgrywasz: wasze lewy minus norma. Bronisz: norma minus ich lewy. Norma (lewy do punktów strony):</p>
%s
<p>Suma serii: 0 przeciętny; dobry +2 (4 rozdania) / +3 (8), świetny +4 / +6.</p>
<p><b>Ile losu</b> (lepszy gracz wygrywa ze słabszym na innych kartach): chicago 65%% (4 rozdania) / 73%% (8); porównawczy 73%% / 84%%; rober 71%%.</p>'''
CCSS = '''h1{break-before:page}h1:first-of-type{break-before:auto}.strona{break-before:page;font-size:.92em}.strona h2{margin-top:0}.strona h2 span{font-weight:400;font-size:.75em;color:#444;margin-left:.6em}
.strona h3{margin:.1em 0 .15em;font-size:1.05em}.strona p{margin:.15em 0}.strona ol{margin:.1em 0;padding-left:1.3em}.strona li{margin:.08em 0}
.stol{display:grid;grid-template-columns:1fr 1.15fr 1fr;grid-template-areas:". N ." "W C E" ". S .";gap:3mm}
.stol>div{border:.6pt solid #555;border-radius:2mm;padding:1.5mm 2.5mm}.stol .C{grid-area:C;background:#f2f2f2}.stol .N{grid-area:N}.stol .W{grid-area:W}.stol .E{grid-area:E}.stol .S{grid-area:S}
table.t{border-collapse:collapse;margin:.2em 0}table.t td,table.t th{border:.4pt solid #777;padding:.05em .35em;text-align:left}'''
# karta osobno: A4 poziomo
KCSS = '''@page{size:A4 landscape;margin:0}body{margin:0}.strona{box-sizing:border-box;width:297mm;height:209mm;padding:9mm 11mm;overflow:hidden;font-size:12pt}.strona:first-child{break-before:auto}'''


def card_html():
    return STRONA_WY + STRONA_ONI


DIR = 'brydz/'  # pdf/brydz/ (i pdf/src/brydz/ na html)


# slowa do pogrubienia w srodku zdania (tekst gry bez znacznikow)
BOLD = {'brydz-z-automa': ['punkty strony, z krótkościami', 'dolicz krótkości każdej']}


def doc(g):
    # jeden rozdzial = osobny PDF; bez "Skad te liczby" i bez karty (karta osobno)
    s = io.open(SRC / (g + '.txt'), encoding='utf8').read().replace('\r\n', '\n')
    L = s.split('\n')
    body, _ = split_stats('\n'.join(L[2:]))
    h = to_html(body, True)
    for a in BOLD.get(g, []):
        assert h.count(a) == 1, a
        h = h.replace(a, re.sub(r'(krótkości(?:ami)?)', r'<b>\1</b>', a))
    return '<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>%s</title><style>%s%s</style></head><body><h1>%s</h1><p class="st">%s</p>%s</body></html>' % (esc(L[0]), T.CSS, CCSS, esc(L[0]), esc(L[1]), h)


def card():
    return '<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Brydż z automą: karta</title><style>%s%s%s</style></head><body>%s</body></html>' % (T.CSS, CCSS, KCSS, card_html())


# ksiazeczka A4: w srodku tekst gry bez czesci, ktore sa na okladkach (przygotowanie, kontrakt, zapis); z nich tylko to, czego tam brak
def a4():
    s = io.open(SRC / 'brydz-z-automa.txt', encoding='utf8').read().replace('\r\n', '\n')
    L = s.split('\n')
    body, _ = split_stats('\n'.join(L[2:]))
    cz = [x.strip('\n') for x in re.split(r'\n\* \* \*\n', body)]
    by = {x.split('\n')[0].split(' (')[0]: x for x in cz}
    prz = re.search(r'Przykład: (wasze PH .*)', by['Kto gra'])[1]
    jas = re.search(r'Jassem .*', by['Zapis robrowy'])[0]
    pomoc = '<h3>Kto gra: przykład (18-22)</h3><p>%s</p>' % esc(prz[0].upper() + prz[1:])
    zapis = '<h3>Zapis: dopowiedzenia</h3><ul><li>Rober: bez premii za honory. %s</li><li>Chicago: 100 pod kreską zbiera się od razu albo na raty w obrębie rundy.</li><li>Porównawczy: wysokość kontraktu i założenia nie mają znaczenia, liczą się lewy.</li><li>Ile losu (okładka): jak często komputer mocny ma lepszy wynik od prostego, gdy grają inne karty.</li></ul>' % esc(jas)
    flow = '<h1 class="t">%s</h1><p>%s</p>' % (esc(L[0]), esc(L[1])) + to_html(cz[0], True) + '<p><b>Przygotowanie, kontrakt:</b> okładka z przodu. <b>Zapis:</b> okładka z tyłu.</p>' + pomoc + to_html(by['Rozgrywka'] + '\n\n' + by['Automa'], True) + zapis
    ksiazka8(DIR + 'brydz-z-automa-a4-ksiazka', PRZOD, flow, TYL % norma(), 'table.t{margin:.2em 0}h1.t{font-size:1.6em}', (10, 13.4, 10))


if __name__ == '__main__':
    (OUT / 'src' / 'brydz').mkdir(exist_ok=True)
    for g in GAMES:
        d = doc(g)
        render(d, DIR + g)
        render(d.replace(T.CSS, T.CSS5), DIR + g + '-a5', show=False)
        n, L = impose_a5(OUT / (DIR + g + '-a5.pdf'), OUT / (DIR + g + '-ksiazka.pdf'))
        os.remove(OUT / (DIR + g + '-a5.pdf'))
        print(g + '-ksiazka: stron A5', n, '->', L, 'arkuszy', L // 4)
    render(card(), DIR + 'brydz-z-automa-karta')
    a4()
