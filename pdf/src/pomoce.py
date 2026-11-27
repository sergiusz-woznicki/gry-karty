# d) karty pomocy do gier na zwykle karty z mocami (MOC): pomoce-zwykle.pdf, 8 kart na A4 (krotkie po dwie w jednym polu). python pomoce.py
import re
from common import *


def ul(*xs): return '<ul>' + ''.join('<li>%s</li>' % re.sub(r'^([^:<]{1,30}):', r'<b>\1:</b>', esc(x)) for x in xs) + '</ul>'
def card(t, h, half=False): return ('half', t, h) if half else ('full', t, h)


C = [
card('8 Zamków: szturm i moce', ul(
    'Zamek: liczba = cel (co najmniej tyle lew), kolor = atu. Wybiera wódz, zmienia się co szturm.',
    'Na styk: zamek i moc. Więcej: zamek bez mocy. Mniej: przepada.',
    '♣ Taran: po wyborze zamku cel o 1 w dół albo w górę.',
    '♠ Zwiad: po rozdaniu stosu podejrzyj drugą kartę w każdej kolumnie.',
    '♥ Posłaniec: dwaj gracze wymieniają po 1 karcie. Solo: z wierzchnią odłożoną, w ciemno.',
    '♦ Przekupstwo: gdy automa wychodzi, ty wskazujesz którą widoczną.',
    'Każda moc raz, potem zamek odwróć.',
    'Wygrana (solo, 2 os): 5 giermek, 6 rycerz, 7 hetman, 8 król. 3 os: o jeden więcej.')),
card('Automa (8 Zamków, półbrydż)', ul(
    'Chce lewę, póki nie macie celu; potem wciska.',
    'Wychodzi, chce: najwyższe atu; bez atu najwyższa. Wciska: najniższa nie-atu.',
    'Dokłada, chce: najniższa bijąca, inaczej najniższa; lewa już jej: najniższa. Wciska: najwyższa niebijąca, inaczej najwyższa.',
    'Bez koloru, chce: najniższe bijące atu, inaczej najniższa nie-atu.',
    'Kolor tylko z widocznych. PODMIANKA: spodnia lepsza i legalna? Gra spodnią.',
    'Remis: kolor krótszy w widocznych, potem kolumna z lewej.')),
card('The Emissary', ul(
    'Królestwa 1-8 (dziewiątki i dziesiątki), na każdym władca K lub Q: jego kolor = atu.',
    'Dobierz 8, wybierz królestwo, wygraj dokładnie tyle debat, ile numer. Debata: wierzch talii, odpowiadasz do koloru.',
    'Doradcy, raz na wizytę, przed odkryciem karty:',
    '♥ odrzuć z ręki wszystkie atu.',
    '♣ dobierz tyle, ile masz trefli.',
    '♠ zamień władcę z władcą nieodwiedzonego królestwa.',
    '♦ dobierz 2, odrzuć 2.',
    'Zdobyty władca: moc swojego koloru, raz na grę.')),
card('For Northwood!: moce', ul(
    'J♠ dobierz do 8.   Q♠ po jednej z talii, odrzuconych i wygranych.   K♠ najwyższą z ręki do wygranych.',
    'J♥ odrzuć wszystkie atu.   Q♥ wierzch wygranych na talię.   K♥ odrzuć dwie o sumie 9.',
    'J♦ dobierz 2, odrzuć 2.   Q♦ obejrzyj 3 z talii, możesz przetasować.   K♦ nazwij kolor, dobierz 2, odrzuć ten kolor.',
    'J♣ zamień władcę po tej samej stronie rzędu.   Q♣ moc obecnego władcy.   K♣ karta z ręki za wierzch talii.',
    'Jeden sojusznik przed rozmową, każdy raz na wizytę. Moc wykonalna = obowiązkowa.',
    'Cele 0-7 od lewej. Trafiony: władca przyjazny (raz zastępuje sojusznika). Na końcu trzy gwiazdki (dziesiątki) widoczne: wygrana.')),
card('Regicide: tura', ul(
    '1. Zagraj kartę albo zestaw (albo pas). 2. Moc koloru. 3. Obrażenia = suma. 4. Wróg żyje: odrzuć karty warte co najmniej jego atak.',
    '♥ leczenie: X odrzuconych pod karczmę.   ♦ dobieranie: razem X kart, po kolei.   ♣ obrażenia ×2.   ♠ tarcza: atak wroga -X na stałe.',
    'Wróg odporny na swój kolor (joker znosi).',
    'Zestaw: ta sama wartość, suma do 10. As (1) z jedną dowolną kartą.',
    'Wrogowie: J 10/20, Q 15/30, K 20/40 (atak/życie). Dokładnie zabity: na wierzch karczmy.',
    'Ręka / jokery w karczmie: 1 os 8 (2 obok), 2 os 7/0, 3 os 6/1, 4 os 5/2.')),
card('Duel 52: moce', ul(
    'Tura: dobierz 1, trzy akcje: zagraj zakrytą na tor, odkryj, atakuj (1; para tej samej rangi razem 2). Karta ma 2 życia.',
    '2 dobierz i odrzuć.   3 zabita zakryta wraca odkryta.   4 podejrzyj zakrytą.   5 odkryj wszystkie swoje na torze.',
    '6 wróg na torze nie atakuje i nie odkrywa przez turę (9 odporna).   7 ulecz całą swoją stronę.',
    '8 (stała) atakujący ją dostaje 1.   9 (stała) ignoruje 6, 8, cios 10; waletowi zadaje 2.',
    '10 (stała) atak rani dwie karty.   J (stała) 3 życia, najpierw trzeba zabić jego.',
    'Q przenieś swoją kartę z innego toru.   K jeszcze raz moce twoich odkrytych na torze.   A +1 akcja.',
    'Wygrana: dwa tory, na których wróg nie ma kart i nie może dołożyć.')),
card('Cuttle', ul(
    'Cel 21 (1 król 14, 2 - 10, 3 - 7, 4 - 5). Tura: dobierz albo zagraj jedną kartę.',
    'A-10 jako punkty, albo zatopienie: wyższą kartą zrzuć punktową przeciwnika (remis rang: ♣ < ♦ < ♥ < ♠).',
    'Działania: A wszystkie punktowe precz. 2 zrzuć trwałą albo kontra w każdej chwili. 3 karta z odrzuconych. 4 przeciwnik odrzuca 2. 5 dobierz 2. 6 wszystkie trwałe precz. 7 wierzch talii zagraj. 9 trwała wraca na rękę.',
    'Trwałe: 8 przeciwnik gra z odkrytą ręką. J przejmij jego punktową. Q chroni twoje przed 2, 9, J. K obniża cel.')),
card('Tichu', ul(
    'Mahjong (1): wychodzi pierwszy; może zażyczyć rangę. Pies: oddaje wyjście partnerowi. Feniks: pojedynczo pół wyżej, w kombinacji dzika, -25. Smok: najwyższa pojedyncza, 25, lewę oddajesz przeciwnikowi.',
    'Kombinacje: pojedyncza, para, trójka, full, kolejne pary, strit 5+. Bijesz tym samym, wyżej. Trzy pasy kończą lewę.',
    'Bomby, w każdej chwili: czwórka, poker 5+.',
    'Punkty: K i 10 po 10, 5 po 5. Wielkie Tichu (po 8 kartach) ±200, Tichu ±100. Para wyszła 1. i 2.: 200.')),
card('Rozkaz: tura i oddziały', ul(
    'Tura: zagraj jedną kartę, dobierz do 4. Zagrane i trafione na twój stos zużytych.',
    'Rozstaw: karta (nie ♥) to oddział jej koloru na pustym polu twojego rzędu. Wzmocnij: dołóż do oddziału tego koloru, najwyżej 3 karty (tyle życia).',
    'Rozkaz: odrzuć kartę, jeden oddział tego koloru działa. ♥ i figura rozkazują każdemu.',
    '♠ piechota: ruch o 1 albo uderzenie w sąsiednie. Kto ją uderzy z sąsiedztwa (poza ♦), sam traci kartę.',
    '♦ działa: ruch o 1 albo strzał dokładnie o 2 pola w linii, nad czymkolwiek. W zwarciu nie biją.',
    '♣ jazda: ruch do 2 pól, potem może uderzyć w sąsiednie.',
    'Trafienie: oddział traci kartę. Odparcie: odrzuć z ręki kartę koloru oddziału wyższą od karty rozkazu i dobierz.',
    'Wygrana: na początku swojej tury stoisz na 3 z 4 celów.')),
card('Zaciąg: tura i kolory', ul(
    'Dobierz 5 (zaczynający w 1. turze 4). Kolor, w którym masz 2+ karty: dobierz 1, raz na kolor.',
    'Siła koloru: najwyższa + 1 za każdą inną jego kartę. Figura podwaja siłę koloru, sama warta 1.',
    '♦ złoto: kupuj z rynku dowolnie wiele; karta kosztuje swoją liczbę, figura 6.',
    '♠ obrażenia. ♥ leczenie, do początkowego życia.',
    '♣ palisada: najwyższa liczba zostaje przed tobą (3+). Atak słabszy o jej liczbę, potem ona na zużyte.',
    'Kolor nieużyty: każda jego karta to 1 złoto. Jedną zagraną wolno wyrzucić na zawsze.',
    'Koop, wróg po każdej turze (figura 10): ♠ rani, ♥ leczy wroga, ♣ mur (wyższy zostaje), ♦ zabiera najdroższą z rynku.')),
card('Pogranicze: tura i kolory', ul(
    'Oblężenie: twój pionek w rzędzie przy bazie wroga zabiera jej 1 życie na początku twojej tury.',
    'Dobierz do 5, zagraj karty po kolei; każda robi jedno. A 1, J Q K 11 12 13.',
    '♣ marsz: pionek o pole (od 7: do dwóch). Z bazy na pole swojego pierwszego rzędu. Na zajęte nie.',
    '♦ zakup: karta nie wyższa, z pola twojego pionka albo sąsiedniego. Pole uzupełnij z talii rynku.',
    '♠ atak: wrogi pionek obok wraca do bazy, jeśli twoja karta jest co najmniej taka jak jego pole.',
    '♥ zaciąg: nowy pionek w bazie (najwyżej 3) albo usuń z ręki A lub 2.',
    'Koniec: baza bez życia; albo talia rynku pusta: po kolejce więcej życia.')),
card('Scoundrel', ul(
    'Trefle i piki potwory (A 14), karo 2-10 broń, kier 2-10 mikstury. Życie 20.',
    'Pokój: dołóż do 4 kart; wolno pominąć (nie dwa razy z rzędu). Weź trzy, czwarta zostaje.',
    'Broń: stara precz. Mikstura: +wartość, jedna na turę. Potwór gołymi rękami: cała wartość; bronią: różnica, a broń odtąd tylko na niższe.'), half=True),
]
# drugie egzemplarze gier we dwoje i w czworo
for t in ('Duel 52: moce', 'Cuttle', 'Tichu', 'Tichu', 'Regicide: tura', 'For Northwood!: moce', 'Rozkaz: tura i oddziały', 'Zaciąg: tura i kolory', 'Pogranicze: tura i kolory'):
    C.append(next(c for c in C if c[1] == t))

# pakowanie: polowki parami w jedno pole
cells, half = [], []
for kind, t, h in C:
    one = '<div class="card %s"><h4>%s</h4><div class="fit" data-bal="0" data-max="11" data-min="5.5" data-name="%s">%s</div></div>' % (kind, esc(t), esc(t), h)
    if kind == 'half':
        half.append(one)
        if len(half) == 2: cells.append('<div class="cell two">%s</div>' % ''.join(half)); half = []
    else: cells.append('<div class="cell">%s</div>' % one)
if half: cells.append('<div class="cell two">%s</div>' % half[0])
PAGES = []
for i in range(0, len(cells), 8):
    PAGES.append('<section class="page"><div class="grid">%s</div><footer><span>Karty pomocy do gier na zwykłe karty z mocami kart. Wyciąć; drugie egzemplarze dla gier we dwoje i w czworo.</span><span>%d</span></footer></section>' % (''.join(cells[i:i + 8]), len(PAGES) + 1))
CSS = '''@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Segoe UI",Calibri,Arial,sans-serif;color:#000;line-height:1.22}
.page{width:210mm;height:296.8mm;padding:6mm 7mm 4mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden}
.grid{flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(4,1fr);min-height:0}
.cell{border:.5pt dashed #888;display:flex;flex-direction:column;min-height:0;overflow:hidden}.cell.two .card{height:50%}.cell.two .card+.card{border-top:.5pt dashed #888}
.card{flex:1;padding:2.5mm 3.5mm 2mm;display:flex;flex-direction:column;min-height:0;overflow:hidden}
h4{font-size:11.5pt;margin:0 0 1mm;border-bottom:.8pt solid #000}.fit{flex:1;min-height:0;overflow:hidden}
ul{margin:0;padding-left:1em}li{margin:.12em 0}i{font-style:normal}footer{display:flex;justify-content:space-between;font-size:8pt;color:#555;margin-top:1.5mm}'''
html_text = '<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Karty pomocy</title><style>%s</style></head><body>%s%s</body></html>' % (CSS, ''.join(PAGES), FIT_JS)
if __name__ == '__main__':
    render(html_text, 'pomoce-zwykle')
