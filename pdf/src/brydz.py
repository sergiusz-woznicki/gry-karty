# brydz-nauka: osobny zeszyt obok zbioru (gry/brydz-nauka/*.txt): Brydz z automa, licytacja i wist pod zaslona, zaklady o kolor + karta przy stole.
# brydz-nauka.pdf (A4) i brydz-nauka-ksiazka.pdf (A5, arkusze A4 poziomo, druk dwustronny po krotkiej krawedzi). python brydz.py
# brydz-automa-karta.pdf: karta przy stole, A4 poziomo, jednostronnie; zgiac na pol (lewa polowa: przygotowanie i zapis, prawa: rozgrywka).
import io, re
from common import *
import teoria as T

SRC = ROOT / 'gry' / 'brydz-nauka'
GAMES = ['brydz-z-automa', 'licytacja-pod-zaslona', 'wist-pod-zaslona', 'zaklady-o-kolor']

CARD1 = '''<h2>Brydż z automą: przygotowanie i zapis</h2>
<h3>Przygotowanie</h3><p>Ty S, partner N naprzeciw, W po lewej, E po prawej. Po 13 kart. N, E, W zakryte, każda ręka w 4 rzędach (kolor na rząd); kropki bliżej środka, bez kropki z brzegu.</p>
<h3>Kto gra</h3><p>Twoje punkty (A 4, K 3, D 2, W 1) + punkty N z kropek:</p>
<table class="t"><tr><th>kropki N</th><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td><td>8</td><td>9</td><td>10</td><td>11</td><td>12</td></tr>
<tr><th>punkty</th><td>2</td><td>3</td><td>5</td><td>7</td><td>8</td><td>10</td><td>12</td><td>13</td><td>15</td><td>17</td><td>18</td><td>20</td></tr></table>
<p><b>21+</b> wy (rozgrywasz ty, dziadek N). <b>do 19</b> oni (rozgrywa E, dziadek W, wistujesz ty; ich punkty = 40 minus wasze). <b>20</b> nowe rozdanie.</p>
<h3>Kontrakt</h3><p><b>Miano</b> (rozgrywający + dziadek): 8+ kier/pik (dłuższy, remis pik) &gt; każda ręka osobno bez singla i renonsu: BA &gt; 8+ trefl/karo (dłuższy, remis karo) &gt; BA.</p>
<table class="t"><tr><th></th><th>20-22</th><th>23-24</th><th>25+</th></tr><tr><th>BA</th><td>1</td><td>2</td><td>3</td></tr><tr><th>♥ ♠</th><td>2</td><td>3</td><td>4</td></tr><tr><th>♣ ♦</th><td>2</td><td>3 (do 28)</td><td>5 od 29</td></tr></table>
<p>33+ szlemik, 37+ szlem. Bez kontry.</p>
<h3>Zapis (robrowy)</h3><table class="t">
<tr><th>pod kreską</th><td>kontrakt wykonany: ♣♦ 20, ♥♠ 30, BA 40 + 30 za lewę ponad 6</td></tr>
<tr><th>partia</th><td>100 pod kreską (też na raty); podkreśl, obie strony od zera</td></tr>
<tr><th>nadróbka</th><td>jak lewa (BA 30)</td></tr>
<tr><th>wpadka</th><td>50 za lewę, po partii 100</td></tr>
<tr><th>szlemik, szlem</th><td>500 / po partii 750, 1000 / 1500</td></tr>
<tr><th>rober (2 partie)</th><td>700, gdy oni bez partii; inaczej 500</td></tr></table>
<p>Wynik: wszystkie zapisy wasze minus ich. Plus: wygrany rober, 1000+: świetny.</p>'''
CARD2 = '''<h2>Brydż z automą: rozgrywka</h2>
<p><b>Wist:</b> ręka po lewej rozgrywającego (gracie wy: W; grają oni: ty). Potem dziadek odkrywa karty. Wasz kontrakt: grasz za siebie i dziadka. Ich kontrakt: grasz za siebie; N, E i dziadek W to automa.</p>
<p class="m"><b>Kropka</b> z rzędu od środka, <b>bez kropki</b> z brzegu; brak: z drugiej grupy. <b>Nie do pobicia:</b> as, najwyższa karta w grze, przebitka. <b>Figura:</b> W, D, K, A.</p>
<h3>Automa obrońca (E i W, gdy gracie wy; N, gdy grają oni)</h3><ul>
<li><b>Wychodzi:</b> kolor partnera. 1. wist w kolor: singiel boczny, gdy ma atu. Inaczej najdłuższy swój (nie atu); omija kolor, w którym dziadek po niej ma asa albo renons z atu. Remis: więcej kropek, potem starszy. 2+ kropki: kropka, inaczej bez.</li>
<li><b>Dokłada:</b> bierze partner (dziadek po nim nie pobije): bez kropki. Druga: bez kropki (figura z dziadka: kropka). Trzecia, czwarta: kropka, chyba że lewa nie do pobicia.</li>
<li><b>Bez koloru:</b> bierze partner: zrzutka bez kropki z najdłuższego. Inaczej przebija bez kropki. Bez atu: zrzutka z najdłuższego.</li></ul>
<h3>Automa rozgrywająca (E; dziadek W gra dokładnie)</h3><ul>
<li><b>Wychodzi:</b> więcej atu niż wy, a wy macie atu: atu (E kropka, dziadek najwyższe). Inaczej kolor z najwyższą kartą w dziadku, gdy nikt nie przebije (dziadek najwyższa, E bez kropki). Inaczej najdłuższy wspólny, nie atu (dziadek najniższa; E: 2+ kropki kropka).</li>
<li><b>Dokłada:</b> lewa ich i pewna albo gra czwarta, albo wasza przebitka: najniższa. Dziadek drugi: najniższa bijąca i najwyższa w grze, inaczej najniższa; trzeci/czwarty: najniższa bijąca. E: druga bez kropki; trzecia/czwarta kropka, chyba że nie do pobicia.</li>
<li><b>Bez koloru:</b> lewa ich: zrzutka z najkrótszego. Inaczej przebija najniższym. Bez atu: z najkrótszego.</li></ul>'''
CARD = '<section class="karta">%s</section><section class="karta">%s</section>' % (CARD1, CARD2)
CCSS = '''h1{break-before:page}h1:first-of-type{break-before:auto}.karta{break-before:page;font-size:.92em}.karta h2{margin-top:0}.karta h3{margin:.6em 0 .15em}table.t{border-collapse:collapse;margin:.2em 0}table.t td,table.t th{border:.4pt solid #777;padding:.05em .35em;text-align:left}.m{color:#333}'''
# karta osobno: A4 poziomo, dwie polowki A5 obok siebie, linia zgiecia na srodku
KCSS = '''@page{size:A4 landscape;margin:0}body{margin:0}.arkusz{display:flex;width:297mm;height:209mm}
.karta{box-sizing:border-box;width:148.5mm;height:209mm;padding:10mm 11mm;overflow:hidden;font-size:10.3pt;break-before:auto}.karta+.karta{border-left:.4pt dashed #999}'''


def doc():
    parts = []
    for g in GAMES:
        s = io.open(SRC / (g + '.txt'), encoding='utf8').read().replace('\r\n', '\n')
        L = s.split('\n')
        parts.append('<h1>%s</h1><p class="st">%s</p>%s' % (esc(L[0]), esc(L[1]), to_html('\n'.join(L[2:]), True)))
    return '<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Brydż: nauka</title><style>%s%s</style></head><body>%s%s</body></html>' % (T.CSS, CCSS, ''.join(parts), CARD)


def card():
    return '<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Brydż z automą: karta</title><style>%s%s%s</style></head><body><div class="arkusz">%s</div></body></html>' % (T.CSS, CCSS, KCSS, CARD)


if __name__ == '__main__':
    d = doc()
    render(d, 'brydz-nauka')
    render(d.replace(T.CSS, T.CSS5), 'brydz-nauka-a5', show=False)
    n, L = impose_a5(OUT / 'brydz-nauka-a5.pdf', OUT / 'brydz-nauka-ksiazka.pdf')
    os.remove(OUT / 'brydz-nauka-a5.pdf')
    print('brydz-nauka-ksiazka: stron A5', n, '->', L, 'arkuszy', L // 4)
    render(card(), 'brydz-automa-karta')
