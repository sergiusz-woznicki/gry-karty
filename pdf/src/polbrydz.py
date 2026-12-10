# c) polbrydz na jednej kartce A4 jako ksiazeczka A6 (uklad: common.ksiazka8): 1 okladka (punkty, progi, wycena reki), 2-7 opis, 8 cala automa. python polbrydz.py
import re
from common import *
s = '\n' + read('tt-polbrydz')
q = re.split(r'\n=+\n(\d+)\. ([^\n]+)\n=+\n', s)
d = {int(q[i]): q[i + 2].strip('\n') for i in range(1, len(q), 3)}
a = d[1].replace(': rozszerzenia, tt-polbrydz-ext.txt.', ': rozszerzenia w zbiorze Gry na zwykłe karty.')
front = '''<h2>Półbrydż</h2>
<h3>Punkty (K = kontrakt), do 50</h3><table><tr><td>dokładnie</td><td><b>2 × K</b></td><td>przeciwnik 0</td></tr><tr><td>nadróbki</td><td><b>K</b></td><td>przeciwnik 2 za każdą</td></tr><tr><td>wpadka</td><td><b>0</b></td><td>przeciwnik 4 za każdą brakującą</td></tr></table>
<p>Kontrakt 5: 5 lew = 10:0; 6 = 5:2; 7 = 5:4; 4 = 0:4; 3 = 0:8.</p>
<h3>Porównawczy, 8 rozdań (3 os: 9)</h3><table><tr><td>wykonany</td><td><b>2 × K</b>, +&nbsp;1 za nadróbkę, +&nbsp;5&nbsp;od&nbsp;K&nbsp;6</td><td>przeciwnik 0</td></tr><tr><td>wpadka</td><td><b>0</b></td><td>przeciwnik 4 za każdą brakującą</td></tr><tr><td>wyrównanie</td><td colspan="2">kto miał mniej PH: + tyle pkt, o ile PH miał mniej</td></tr></table>
<h3>Próg (najniższy kontrakt)</h3><table><tr><td><b>3</b></td><td>24 karty; trzecia ręka; 4 os 1 na 3</td></tr><tr><td><b>4</b></td><td>2 os po 8 kart; 3 os 1 na 2</td></tr><tr><td><b>5</b></td><td>2 os po 10 kart (do 60); talon; cztery ręce; 3 os para na 1; 4&nbsp;os&nbsp;pary</td></tr><tr><td><b>6</b></td><td>dziadek</td></tr><tr><td><b>7</b></td><td>52 karty</td></tr></table>
<h3>Wycena ręki (2 os po 8 kart)</h3><table><tr><td>PH</td><td>A 4, K 3, Q 2, J 1</td></tr><tr><td>krótkości</td><td>dubel 1, singiel 2, renons 3; nie w atu i nie w BA</td></tr><tr><td>atu</td><td>najdłuższy kolor; + 2 za każdy atut ponad trzeci</td></tr></table>
<table class="wyc"><tr><th>razem pkt</th><td>0-9</td><td>10-14</td><td>15-19</td><td>20-24</td><td>25-29</td><td>30+</td></tr><tr><th>kontrakt</th><td>pas</td><td><b>4</b></td><td><b>5</b></td><td><b>6</b></td><td><b>7</b></td><td><b>8</b></td></tr><tr><th>porównawczy</th><td>pas*</td><td colspan="2"><b>4*</b></td><td colspan="2"><b>6</b></td><td><b>7</b></td></tr></table>
<p>* Przeciwnik zalicytował 4 w starszym kolorze: od 6 pkt licytuj 5.</p>
<p>Brakuje 1 pkt do wyższego kontraktu i masz renons: licytuj o 1 wyżej (nie w porównawczym).</p>'''
back = '''<h2>Automa na jeden rzut oka</h2><h3>Licytacja</h3><p><b>SIŁA koloru</b> = widoczne karty tego koloru + wszystkie widoczne figury.</p><p>Najniższa legalna odzywka kolorowa, gdzie SIŁA ≥ liczba lew. Zawsze otwiera (nic nie pasuje: 4 w najsilniejszym, remis młodszy). Nie może przebić: raz 5. kolumna, potem pas.</p>
<h3>Lewy</h3><table><tr><th></th><th>chce</th><th>wciska*</th></tr><tr><td>wychodzi</td><td>najwyższe atu, bez atu najwyższa</td><td>najniższa nie-atu</td></tr><tr><td>dokłada</td><td>najniższa bijąca, inaczej najniższa</td><td>najwyższa niebijąca, inaczej najwyższa</td></tr><tr><td>bez koloru</td><td>najniższe bijące atu, inaczej najniższa nie-atu</td><td>jak dokłada</td></tr></table>
<p>* Gdy strona rozgrywająca (wy albo ona) ma już swoje K lew. PODMIANKA: spodnia lepsza i legalna? Gra spodnią. Remis: kolor krótszy w widocznych, potem kolumna z lewej.</p><p>Lewa już automy: najniższa.</p>
<h3>Punkty automy</h3><p>Jak gracza, nadróbki też jej szkodzą. Za to zaczyna z punktami.</p>
<h3>Poziomy (start automy)</h3><p><b>Najłatwiejszy</b> (półanalfabeta): bez podmianki, 15. <b>Łatwy</b> (półgłówek): 10. <b>Normalny</b> (półinteligent): 20. <b>Trudny</b> (półbóg): 25. Wy od zera, do 50.</p><p><b>Porównawczy</b> (zawsze chce; norma PH solo 10, koop 20 / 24): start łatwy, normalny, trudny: solo 0, 10, 20; koop 2 os 20, 30, 40; 3 os 40, 50, 60.</p>
<h3>Kolejność</h3><p>Solo G - A. Koop 2 os: G1 - A1 - G2 - A2. 3 os: i G3 na końcu. Wychodzi miejsce, które wzięło.</p>
<h3>Talia znaczona</h3><p>PUŁAP = jej karty w kolorze + wszystkie kropki - X. Solo 4 (łatwiej 5), koop 2 os 11, 3 os 17.</p>'''
FLOW = '<h2>Kompetytywny 2-4 os</h2>' + to_html(a) + '<h2>Solo i koop 1-3 os (zwykła talia)</h2>' + to_html(d[2])
if __name__ == '__main__':
    ksiazka8('polbrydz-a4-ksiazka', front, FLOW, back, '.wyc{margin-top:.35em}.wyc td{text-align:center}')
