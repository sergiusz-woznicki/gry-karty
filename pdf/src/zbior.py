# b) caly material na zwykle karty: spis, indeksy, 1 strona na gre, wg rodzin. python zbior.py
import re, sys
from common import *

MECH = {'LEW': 'lewy', 'LIC': 'licytacja o kontrakt (przebijanie)', 'ZAP': 'zapowiedź, ile lew wezmę', 'CEL': 'cel z góry dany', 'CIE': 'w ciemno, naraz',
        'MEL': 'meldunki (układy z ręki, pokazane)', 'UKŁ': 'układy wykładane na stół (remik)', 'PRZ': 'przebudowa stołu', 'TAB': 'tableau: własny obszar kart przed sobą',
        'DOB': 'dobieranie w trakcie', 'RYN': 'rynek: odkryte karty do wyboru', 'WSP': 'wspinaczka (pozbywanie się kombinacji)', 'POK': 'układy pokerowe (strit, kolor, full...)', 'ZBI': 'zbieranie ze stołu',
        'DRA': 'draft (wybierasz i podajesz dalej)', 'SIL': 'silnik (karty napędzają następne)', 'TAL': 'budowa talii', 'BIT': 'bitwa na polach albo torach', 'MAP': 'mapa: oddziały albo pionki chodzą po polach', 'SIA': 'siatka, piramida',
        'MOC': 'moce kart', 'DZI': 'dziadek, talon albo automa', 'ODK': 'wszystko (prawie) odkryte', 'KAM': 'kampania (wynik przechodzi na następne rozdania)', 'OCZ': 'oczka (liczenie)', 'PAS': 'pasjans', 'BLF': 'blef: opłaca się udawać, wróg zgaduje', 'AUK': 'licytacja jawna (aukcja o karty)', 'WIĘ': 'większość: kto ma więcej przy celu'}
OKA = {'Ż': 'z żoną (koop, klimat)', '8': 'z ośmiolatkiem', 'N': 'ze starszymi dziećmi (14, 18)', 'K': 'z kolegami (3 i więcej)', 'D': 'pojedynek we dwoje', 'S': 'sam'}
CZAS = {1: '◔', 2: '◑', 3: '●'}
KAT = [('P', 'PÓŁBRYDŻ', 'i jego rozszerzenia'), ('B', 'WOKÓŁ BRYDŻA', 'brydż uproszczony, we dwoje, solo'), ('C', 'LEWOWE Z LICYTACJĄ', 'przebijanie o kontrakt'),
       ('D', 'LEWOWE Z ZAPOWIEDZIĄ', 'każdy mówi, ile weźmie'), ('E', 'LEWOWE Z NARZUCONYM CELEM', 'cel daje rozdanie albo zadanie'), ('F', 'LEWOWE Z MELDUNKAMI', 'układy z ręki dają punkty'),
       ('G', 'INNE LEWOWE', 'bez licytacji i zapowiedzi'), ('H', 'UKŁADOWE', 'remiki: układy na stół'), ('I', 'UKŁADOWE Z LEWAMI', 'lewa decyduje o układach'),
       ('J', 'WSPINACZKOWE', 'pozbądź się kart kombinacjami'), ('K', 'KLIMATYCZNE', 'klimat jest trzonem gry'), ('M', 'POKEROWE', 'układy pokerowe'),
       ('N', 'ZDOBYWANIE KART', 'ze stołu, z licytacji, z draftu'), ('O', 'POJEDYNKI', 'głównie we dwoje: blef, większość, moce kart'), ('L', 'PASJANSE', 'solo, we dwoje, koop')]
# plik, tytul, gracze, talia, czas, tryby, mechaniki, rodzina, okazje, parts (sekcje pliku), names (pozycje do indeksow: nazwa albo (nazwa, {nadpisania}))
G = []
def g(f, t, os, k, cz, tr, me, kat, ok, parts=None, names=None, parts5=None, cd=None):
    G.append(dict(f=f, t=t, os=os, k=k, cz=cz, tr=tr.split(), me=me.split(), kat=kat, ok=''.join(c for c in 'Ż8NKDS' if c in ok), parts=parts, parts5=parts5, cd=cd,
                  names=[n if isinstance(n, tuple) else (n, {}) for n in (names or [t])]))

g('tt-polbrydz', 'Półbrydż: kompetytywny', '2-4', '32', 2, 'K', 'LEW LIC DZI', 'P', '8NKD', (1,))
g('tt-polbrydz', 'Półbrydż: solo i koop', '1-3', '32-40', 2, 'S C', 'LEW LIC DZI', 'P', 'Ż8S', (2,))
g('tt-polbrydz', 'Półbrydż: talia znaczona', '1-3', '32-52', 2, 'S C', 'LEW LIC', 'P', 'ŻS', (3,))
g('tt-polbrydz-ext', 'Półbrydż: rozszerzenia', '1-4', '32', 2, 'K S* C*', 'LEW LIC CIE', 'P', '8KD', (1, 2, 3),
  [('Drabina', dict(sec=1, tr='K S* C*'.split(), me='LEW LIC'.split())), ('Przetarg', dict(sec=2, os='2-4', tr=['K'], me='LEW CIE'.split())), ('Dwie tajemnice', dict(sec=2, os='2', tr=['K'], me='LEW ZAP CIE BLF'.split())), ('Drabina w ciemno', dict(sec=3, os='2', tr=['K'], me='LEW CIE'.split()))],
  parts5=[(1,), (2, 3)])
g('tt-polbrydz-ext', 'Półbrydż: rozszerzenia (2)', '2-3', '32', 2, 'K', 'LEW ODK', 'P', '8D', (4, 5, 6, 7),
  [('Połówki', dict(sec=4, me=['LEW'])), ('Draft 16', dict(sec=5, os='2', me='LEW DRA ODK'.split())), ('Fotorewanż', dict(sec=6, os='1-4', tr='K S C'.split(), me=['LEW']))])

g('tt-minibridge', 'MiniBridge', '1-4', '52', 1, 'K S* C*', 'LEW DZI', 'B', 'Ż8KDS')
g('tt-honeymoon-bridge', 'Brydż na dwoje', '2', '52', 2, 'K', 'LEW LIC DZI DOB', 'B', 'D', names=['Brydż na dwoje (Honeymoon Bridge)'])

g('tt-500', '500', '2-5', '43', 2, 'K', 'LEW LIC DZI', 'C', 'KD')
g('tt-skat', 'Skat', '3', '32', 2, 'K S*', 'LEW LIC DZI OCZ', 'C', 'KS')
g('tt-slim-tricks', 'Slim Tricks', '2', '32', 2, 'K', 'LEW LIC DOB BLF', 'C', 'D')

g('tt-ninety-nine', 'Ninety-Nine', '1-4', '36', 2, 'K S* C*', 'LEW ZAP', 'D', 'NKS')
g('tt-oh-hell', 'Oh Hell', '3-7', '52', 2, 'K', 'LEW ZAP', 'D', '8NK')
g('tt-spades', 'Spades', '1-4', '52', 2, 'K S* C*', 'LEW ZAP', 'D', 'ŻKS')
g('tt-solo-lewowe', 'Gongor Whist', '1', '32', 1, 'S', 'LEW ZAP DZI', 'D', 'S')

g('tt-crew', 'The Crew', '1-5', '2×52', 1, 'C S*', 'LEW CEL', 'E', 'Ż8NK', cd='\nTryby')  # A4: dwie strony
g('tt-kierki', 'Kierki', '2-4', '52', 3, 'K', 'LEW CEL OCZ', 'E', 'NKD')
g('tt-358', '358', '3', '52', 2, 'K', 'LEW CEL DZI', 'E', 'K')
g('tt-lonely-hearts', 'Lonely Hearts', '1-2', '52', 2, 'S C* K*', 'LEW CEL SIA', 'E', 'Ż8DS')

g('tt-tysiac', 'Tysiąc', '2-4', '24', 3, 'K', 'LEW LIC MEL DZI OCZ', 'F', 'NKD')
g('tt-schnapsen', 'Schnapsen i 66', '2', '20', 1, 'K', 'LEW MEL DOB OCZ', 'F', 'D', names=[('Schnapsen', {}), ('66 (Sześćdziesiąt sześć)', dict(k='24'))])
g('mix-pikieta', 'Pikieta', '2', '32', 3, 'K', 'LEW MEL DOB', 'F', 'D')
g('mix-bezik-pinochle', 'Bezik i Pinochle', '2', '64', 2, 'K', 'LEW MEL DOB OCZ', 'F', 'D', names=[('Bezik', {}), ('Pinochle', dict(k='48'))])

g('tt-german-whist', 'German Whist', '1-2', '52', 1, 'K S*', 'LEW DOB', 'G', '8DS')
g('tt-open-whist', 'Open Whist', '1-4', '52', 2, 'K S* C*', 'LEW ODK DZI', 'G', 'Ż8DS', names=['Open Whist', ('Open Bridge', dict(tr=['K'], me='LEW LIC ODK'.split()))])
g('tt-turnover-bridge', 'Turnover Bridge', '1-2', '52', 1, 'K S*', 'LEW ODK', 'G', '8DS')
g('tt-skat-oficerski', 'Skat oficerski', '1-2', '32', 1, 'K S*', 'LEW ODK OCZ', 'G', '8DS')
g('tt-cross-purposes', 'Cross Purposes', '2, 4', '52', 1, 'K', 'LEW', 'G', 'KD')
g('tt-optrita', 'Optrita: Lines', '1-2', '54', 2, 'S C* K*', 'LEW SIA', 'G', 'ŻDS')

g('uk-machiavelli', 'Machiavelli', '1-5', '52-104', 2, 'K S* C*', 'UKŁ PRZ DOB', 'H', 'Ż8NKS')
g('uk-remik-rynek', 'Remik z rynkiem', '2-5', '52-104', 2, 'K', 'UKŁ RYN', 'H', '8NKD')
g('uk-gin', 'Gin', '2', '52', 2, 'K', 'UKŁ DOB', 'H', 'D')
g('uk-conquian', 'Conquian', '2-3', '40', 1, 'K', 'UKŁ DOB', 'H', 'D')
g('uk-kanasta', 'Kanasta', '2-4', '108', 2, 'K', 'UKŁ DOB RYN', 'H', 'NK')
g('uk-mahjong', 'Mahjong karciany', '1-4', '2×52', 2, 'K S C', 'UKŁ DOB', 'H', 'NKDS')

g('mix-machiavelli-lewy', 'Machiavelli + lewy', '2-4', '52-104', 2, 'K', 'LEW UKŁ PRZ', 'I', 'ND')

g('wsp-big-two', 'Big Two', '2-4', '52', 1, 'K', 'WSP POK', 'J', 'NK')
g('wsp-haggis', 'Haggis', '2-3', '52', 2, 'K', 'WSP', 'J', 'KD')
g('wsp-tichu', 'Tichu', '3-4', '56', 3, 'K', 'WSP POK MOC', 'J', 'NK')
g('mix-skitgubbe', 'Skitgubbe', '2-4', '52', 1, 'K', 'LEW WSP', 'J', '8NK')

g('tt-zamki', '8 Zamków', '1-3', '52', 3, 'S* C*', 'LEW CEL DZI MOC KAM', 'K', 'Ż8S')
g('tt-the-emissary', 'The Emissary', '1-2', '54', 2, 'C* S*', 'LEW CEL MOC KAM', 'K', 'ŻS')
g('tt-regicide', 'Regicide', '1-4', '54', 2, 'S C', 'MOC', 'K', 'ŻNS')
g('inne-mgla', 'Mgła', '2', '2×13', 1, 'K', 'BIT MAP CIE BLF', 'K', '8ND')
g('inne-rozkaz', 'Rozkaz', '2, 4', '2×13', 2, 'K', 'BIT MAP MOC', 'K', 'ND')
g('inne-duel-52', 'Duel 52', '1-4', '52', 2, 'K S', 'BIT MOC BLF', 'K', 'ND')
g('inne-zaciag', 'Zaciąg', '1-3', '2×52', 2, 'K S* C*', 'TAL RYN MOC', 'K', 'ŻND')
g('inne-pogranicze', 'Pogranicze', '2', '2×52', 2, 'K', 'TAL RYN MAP MOC', 'K', 'ND')
g('inne-front', 'Front', '1-2', '52', 2, 'K S C', 'POK BIT', 'M', '8NDS')
g('solo-card-capture', 'Card Capture', '1', '54', 2, 'S', 'TAL RYN', 'K', 'NS')
g('solo-peasants-revolt', "Peasant's Revolt", '1', '52', 3, 'S', 'TAL SIL TAB', 'K', 'S')
g('solo-gridcannon', 'Gridcannon', '1', '54', 1, 'S', 'SIA', 'K', 'S')
g('solo-area-52', 'Area 52', '1', '52', 1, 'S', 'BIT', 'K', 'S')
g('solo-scoundrel', 'Scoundrel', '1', '44', 1, 'S', 'MOC', 'K', 'Ż8S')

g('solo-pasjanse-otwarte', 'Pasjanse otwarte', '1', '52', 2, 'S', 'PAS ODK', 'L', '8S', names=['FreeCell', 'Bisley', 'Beleaguered Castle', 'Black Hole'])
g('solo-cztery-stosy', 'Cztery stosy', '1-4', '52', 1, 'C S', 'PAS', 'L', 'Ż8NKS')
g('solo-russian-bank', 'Russian Bank', '2', '2×52', 2, 'K', 'PAS ODK', 'L', 'D', names=['Russian Bank (Crapette)'])
g('solo-mahjong-pasjans', 'Mahjong pasjans', '1', '52', 1, 'S', 'PAS ODK', 'L', '8S')

g('mix-kasyno-scopa', 'Kasyno i Scopa', '2-4', '40-52', 1, 'K', 'ZBI', 'N', '8KD', names=[('Kasyno', dict(k='52')), ('Scopa', dict(os='2-3', k='40')), ('Scopone', dict(os='4', k='40', tr=['K']))])
g('inne-kamienice', 'Kamienice', '2-5', '52', 2, 'K', 'AUK CIE', 'N', '8NKD')
g('inne-patroni', 'Patroni', '2', '52', 1, 'K', 'WIĘ CIE', 'O', 'D')
g('inne-trzy-rzedy', 'Trzy rzędy', '2-4', '52', 1, 'K', 'POK ODK RYN', 'M', 'NKD')
g('inne-poker-rownolegly', 'Poker równoległy', '2', '2×32', 1, 'K', 'POK CIE', 'M', 'ND')
g('inne-lampart', 'Lampart', '2', '2×52', 2, 'K', 'TAB DOB MOC', 'O', '8ND')
g('inne-gops', 'GOPS', '2-3', '52', 1, 'K', 'CIE BLF', 'O', '8D')
g('inne-cuttle', 'Cuttle', '2, 4', '52', 1, 'K', 'MOC TAB', 'O', 'ND')
g('inne-sasiedzi', 'Sąsiedzi', '2-4', '52', 2, 'K', 'DRA SIL TAB', 'N', 'NK')
g('inne-lancuch', 'Łańcuch', '2-4', '80', 2, 'K', 'DRA SIL TAB', 'N', 'NK')

# miary 1-5: los (ile wynik zalezy od rozdania), zasady (ile do zapamietania), strategia (ile decyzji i jak glebokich).
# miod = 2 x strategia - los - zasady (od -8 do 8). Szacunek wg symulacji (przewaga mocnego) i dlugosci zasad.
MIARY = {'Półbrydż: kompetytywny': (2, 3, 5), 'Półbrydż: solo i koop': (2, 3, 4), 'Półbrydż: talia znaczona': (1, 3, 4), 'Drabina': (2, 3, 4), 'Przetarg': (2, 3, 4),
         'Dwie tajemnice': (2, 3, 4), 'Drabina w ciemno': (3, 3, 4), 'Połówki': (2, 3, 4), 'Draft 16': (1, 3, 5), 'Fotorewanż': (1, 3, 4),
         'MiniBridge': (3, 3, 3), 'Brydż na dwoje (Honeymoon Bridge)': (3, 3, 4), 
         '500': (3, 4, 4), 'Skat': (3, 5, 5), 'Slim Tricks': (1, 3, 5),
         'Ninety-Nine': (2, 3, 5), 'Oh Hell': (3, 2, 3), 'Spades': (3, 3, 3), 'Gongor Whist': (3, 3, 3),
         'The Crew': (2, 2, 4), 'Kierki': (3, 2, 3), '358': (3, 3, 3), 'Lonely Hearts': (2, 3, 4),
         'Tysiąc': (2, 5, 4), 'Schnapsen': (2, 3, 4), '66 (Sześćdziesiąt sześć)': (2, 3, 4), 'Pikieta': (3, 5, 4), 'Bezik': (3, 4, 3), 'Pinochle': (2, 4, 3),
         'German Whist': (2, 1, 4), 'Open Whist': (1, 2, 4), 'Open Bridge': (1, 3, 4), 'Turnover Bridge': (2, 2, 3), 'Skat oficerski': (3, 3, 3), 'Cross Purposes': (1, 2, 4), 'Optrita: Lines': (1, 3, 4),
         'Machiavelli': (2, 1, 5), 'Remik z rynkiem': (2, 2, 3), 'Gin': (2, 2, 3), 'Conquian': (3, 2, 3), 'Kanasta': (3, 4, 3), 'Mahjong karciany': (3, 3, 3),
         'Machiavelli + lewy': (2, 2, 4), 'Big Two': (3, 2, 3), 'Haggis': (2, 3, 4), 'Tichu': (3, 4, 4), 'Skitgubbe': (3, 2, 3),
         '8 Zamków': (2, 3, 4), 'The Emissary': (2, 3, 4), 'Regicide': (3, 2, 4), 'Mgła': (2, 2, 3), 'Rozkaz': (1, 3, 5), 'Duel 52': (3, 4, 3),
         'Zaciąg': (2, 2, 3), 'Pogranicze': (2, 3, 4), 'Front': (2, 2, 4), 'Card Capture': (3, 2, 3), "Peasant's Revolt": (3, 3, 3), 'Gridcannon': (4, 3, 2), 'Area 52': (3, 2, 3), 'Scoundrel': (3, 1, 3),
         'FreeCell': (1, 1, 4), 'Bisley': (2, 1, 3), 'Beleaguered Castle': (1, 1, 4), 'Black Hole': (1, 1, 3), 'Cztery stosy': (3, 1, 3), 'Russian Bank (Crapette)': (3, 2, 3), 'Kamienice': (2, 2, 4), 'Patroni': (2, 2, 4), 'Trzy rzędy': (3, 2, 3), 'Poker równoległy': (1, 2, 3), 'Lampart': (2, 2, 3), 'Mahjong pasjans': (2, 1, 3),
         'Kasyno': (3, 3, 3), 'Scopa': (3, 2, 3), 'Scopone': (2, 2, 4), 'GOPS': (1, 1, 3), 'Cuttle': (3, 3, 3), 'Sąsiedzi': (2, 3, 4), 'Łańcuch': (1, 3, 4)}
def miod(n): l, z, st = MIARY[n]; return 2 * st - l - z
def miara(n, krotko=False):
    l, z, st = MIARY[n]; m = miod(n)
    return ('%d·%d·%d %+d' % (l, z, st, m)) if krotko else 'los %d · zasady %d · strategia %d · miód %+d' % (l, z, st, m)

# Podobne liczy podobne_auto (wspolne mechaniki); ta lista tylko dla gier bez wspolnej mechaniki poza rozdzialem. Zrzut: info/_podobne.txt
POD = {'tt-ninety-nine': ['tt-polbrydz-ext'],
       'tt-oh-hell': ['tt-polbrydz', 'tt-358'],
       'tt-spades': ['tt-500'],
       'tt-cross-purposes': ['tt-polbrydz-ext'],
       'wsp-haggis': ['uk-machiavelli', 'inne-trzy-rzedy'],
       'tt-regicide': ['solo-cztery-stosy', 'tt-crew'],
       'inne-rozkaz': ['inne-cuttle'],
       'solo-area-52': ['mix-kasyno-scopa'],
       'solo-scoundrel': ['solo-pasjanse-otwarte'],
       'solo-cztery-stosy': ['tt-crew'],
       'mix-kasyno-scopa': ['solo-card-capture', 'solo-area-52'],
       'inne-kamienice': ['inne-gops'],
       'inne-patroni': ['inne-front']}
# nazwy w tekscie -> plik (odnosnik do strony)
ALIAS = [(r'[Pp]ółbrydż(?:a|u|em)?', 'tt-polbrydz'), (r'MiniBridge', 'tt-minibridge'), (r'Open (?:Whist|Bridge)', 'tt-open-whist'), (r'German Whist', 'tt-german-whist'),
         (r'The Crew', 'tt-crew'), (r'The Emissary', 'tt-the-emissary'), (r'8 Zamków', 'tt-zamki'), (r'Machiavelli(?! \+)', 'uk-machiavelli'),
         (r'Kierk(?:i|ach|ów)', 'tt-kierki'), (r'Spades', 'tt-spades'), (r'Tichu', 'wsp-tichu'), (r'Haggis', 'wsp-haggis'), (r'Tysiąc\w*', 'tt-tysiac'), (r'Lonely Hearts', 'tt-lonely-hearts'),
         (r'Remik(?:u)? z rynkiem', 'uk-remik-rynek'), (r'Gongor', 'tt-solo-lewowe'), (r'Ninety-Nine', 'tt-ninety-nine'), (r'Regicide', 'tt-regicide'),
         (r'Skat oficerski', 'tt-skat-oficerski'), (r'Drabin(?:a|ie|ą|y)', 'Drabina'), (r'Przetarg(?:u)?', 'Przetarg'),
         (r'Dwie tajemnice|Dwóch tajemnicach', 'Dwie tajemnice'), (r'Połówki', 'Połówki'), (r'Fotorewanż\w*', 'Fotorewanż'), (r'Draft 16', 'Draft 16'), (r'Turnover Bridge', 'tt-turnover-bridge')]

order = [k for k, _, _ in KAT]
G.sort(key=lambda x: order.index(x['kat']))
NSPIS, NIDX = 2, 4
FIRST = 1 + NSPIS + NIDX
_s = FIRST
for x in G: x['s'] = _s; _s += 2 if x.get('cd') else 1  # cd: gra na dwie strony A4, druga od tego naglowka
NP = _s


def items():
    """pojedyncze gry do spisow i indeksow: (nazwa, atrybuty, wpis)"""
    out = []
    for x in G:
        for n, ov in x['names']:
            a = dict((k, x[k]) for k in ('os', 'k', 'cz', 'tr', 'me', 'kat', 'ok', 's'))
            a.update(ov); a['n'] = n; a.pop('sec', None)
            out.append(a)
    return out


def page_of(key):
    for x in G:
        if x['f'] == key: return x['s']
    for x in G:
        if any(n == key for n, _ in x['names']): return x['s']
    return None


def kod(x):
    ns = [n for n, _ in x['names']]
    mi = miara(ns[0]) if len(ns) == 1 else ' | '.join('%s: %s' % (n.split(' (')[0], miara(n, True)) for n in ns)
    return '<b>%s</b> os · %sk · %s · %s · %s · okazje <b>%s</b><br>%s' % (x['os'], x['k'], CZAS[x['cz']], ' '.join(x['tr']), ' '.join(x['me']), x['ok'] or '-', mi)


def rng(o):
    r = set()
    for p in o.replace(' ', '').split(','):
        a, _, b = p.partition('-'); r |= set(range(int(a), int(b or a) + 1))
    return r


def sections(f):
    s = '\n' + read(f).strip('\n')
    q = re.split(r'\n=+\n(\d+)\. ([^\n]+)\n=+\n', s)
    return {int(q[i]): (q[i + 1], q[i + 2]) for i in range(1, len(q), 3)}


def body_of(x, parts=None):
    parts = parts or x['parts']
    if parts:
        d = sections(x['f'])
        if x['f'] == 'tt-polbrydz':
            meta = 'Gra na poły poważna. Figura = J Q K A; K = liczba lew w kontrakcie; "strona" = gracz, para, drużyna lub automa.' if parts == (1,) else 'Punktacja i reguły bazowe: s. %d.' % G[0]['s']
            if parts == (3,): meta = 'Punktacja: s. %d. Automa z kolumnami: s. %d.' % (G[0]['s'], G[1]['s'])
        elif 1 in parts:
            meta = 'Wszystko, o czym tu nie mowa, jak w półbrydżu (s. %d). Resztki: talia do gry ma 32 karty (7-A), więc 2-6 leżą odłogiem. Tu się przydają: na szczeble i zapowiedzi.' % G[0]['s']
        else:
            meta = 'Wszystko, o czym tu nie mowa, jak w półbrydżu (s. %d).' % G[0]['s']
        if len(parts) == 1: b = d[parts[0]][1].strip('\n')
        else: b = '\n\n'.join('====\n%s\n====\n\n%s' % (d[k][0].capitalize(), d[k][1].strip('\n')) for k in parts)
        if x['f'] == 'tt-polbrydz-ext' and 1 in parts:
            b = 'W skrócie: ' + re.search(r'W skrócie: (.*)', read(x['f']))[1] + '\n\n' + b
        return meta, b
    L = read(x['f']).strip('\n').split('\n')
    rest = L[1:]
    meta = []
    while rest and rest[0].strip(): meta.append(rest.pop(0))
    return ' '.join(meta), '\n'.join(rest)


def links(t, x):
    """odnosniki do plikow i nazw gier -> numery stron"""
    own = x['f']
    def pg_sec(m):
        k = int(m[1]); y = next(y for y in G if y['f'] == 'tt-polbrydz' and y['parts'] == (k,)); return 's. %d' % y['s']
    t = re.sub(r'\[?tt-polbrydz\.txt\]?(?:, sekcja | \(sekcja |, sekcji )(\d)\)?', pg_sec, t)
    t = re.sub(r'półbrydża \(sekcja (\d)\)', lambda m: 'półbrydża (%s)' % pg_sec(m), t)
    t = re.sub(r'z sekcji (\d) półbrydża', lambda m: 'z półbrydża (%s)' % pg_sec(m), t)
    t = re.sub(r'\[?([a-z]+-[A-Za-z0-9-]+)\.txt\]?', lambda m: 's. %d' % page_of(m[1]) if page_of(m[1]) else m[0], t)
    t = re.sub(r'\b(?:osobny plik|w|we|plik) s\. (\d+)', r's. \1', t)
    t = re.sub(r'(\w) s\. (\d+)(?![\d)])', r'\1 (s. \2)', t)
    t = re.sub(r'\(\(s\. (\d+)\)\)', r'(s. \1)', t)
    for pat, key in ALIAS:
        p = page_of(key)
        if p is None or p == x['s'] or key == own: continue
        if key in [n for n, _ in x['names']]: continue
        t = re.sub(r'(?<![\w(])(%s)(?![\w-])(?! \(s\.)(?!,? s\.)' % pat, lambda m: '%s (s. %d)' % (m[1], p), t, count=1)
    return t


def spec_map():
    """info/_spec.txt: plik gry -> [(nazwa gry z kolekcji, wersja tematyczna, talia)]"""
    m = {}
    for l in io.open(ROOT / 'info' / '_spec.txt', encoding='utf8'):
        r = re.match(r'\s*\* ([a-z][\w +-]*?) \(([^)]*)\) -> (.+?) \[coop-klimat-(muminki|allin)-', l)
        if not r or r[1].startswith('brak'): continue
        for f in r[1].split(' + '):
            m.setdefault(f, []).append((r[2].split(',')[0].split(' (')[0], r[3], 'Muminki' if r[4] == 'muminki' else 'All In'))
    return m
SPEC = spec_map()


def _core():
    """mechanika wyznaczajaca rozdzial (najczestsza w rodzinie): poza rozdzialem nic nie mowi"""
    from collections import Counter
    c = {}
    for x in G: c.setdefault(x['kat'], Counter()).update(x['me'])
    return {k: v.most_common(1)[0][0] for k, v in c.items()}


def podobne_auto(x, n=3):
    """strony z innych rozdzialow: wspolne mechaniki (bez kodu rozdzialu, Jaccard) + tryb + liczba graczy.
    Tylko gdy jest choc jedna wspolna mechanika; bierze do n najlepszych, nie wiecej niz 0.3 ponizej najlepszego.
    Pusto: decyduje reczna lista POD (uzasadnienia: info/_podobne.txt)."""
    core = _core()
    me = lambda y: set(y['me']) - {core[y['kat']]}
    tr = lambda y: set(t.rstrip('*') for t in y['tr'])
    A = me(x); out = []
    for y in G:
        if y['kat'] == x['kat'] or y['t'] == x['t']: continue
        B = me(y); j = len(A & B) / max(1, len(A | B))
        if not j: continue
        sc = j + 0.3 * len(tr(x) & tr(y)) / len(tr(x) | tr(y)) + 0.2 * bool(rng(x['os']) & rng(y['os']))
        out.append((sc, -y['s'], y))
    out.sort(key=lambda t: t[:2], reverse=True)
    return [y for sc, _, y in out[:n] if sc >= out[0][0] - 0.3]


def podobne(x):
    """linijka pod opisem: podobne spoza rozdzialu + (mniejsza czcionka) wersja tematyczna"""
    ys = podobne_auto(x)
    if not ys:
        ps = POD.get(x['t'], POD.get(x['f']) if x['t'] in ('Półbrydż: kompetytywny', 'Półbrydż: rozszerzenia') or not x['f'].startswith('tt-polbrydz') else None) or []
        ys = [next(y for y in G if y['s'] == page_of(f)) for f in ps if page_of(f) != x['s']]
    out = []
    if ys: out.append('Podobne spoza rozdziału: %s.' % ', '.join('%s s. %d' % (y['t'], y['s']) for y in ys))
    sp = SPEC.get(x['f']) if not x['parts'] else None
    if sp:
        t = '; '.join(('%s: ' % n if not x['t'].startswith(n) else '') + '%s (%s)' % (v, d) for n, v, d in sp)
        out.append('Wersja tematyczna (zbiór spec): %s.' % t)
    return '<span class="pod">%s</span>' % esc(' '.join(out)) if out else ''


def page_parts(x, parts=None, cls='', half=None):
    meta, b = body_of(x, parts)
    b, st = split_stats(b)
    if half is not None: i = b.index(x['cd']); b = b[i:] if half else b[:i]
    meta = re.sub(r'\s*Wersja tematyczna[^\n]*?coop-klimat-[\w-]+\.txt\.?', '', meta)
    b = re.sub(r'\n*Wersja tematyczna[^\n]*?coop-klimat-[\w-]+\.txt\.?\n', '\n', b)  # dopisek w tresci: jest w linijce pod opisem
    b = links(b, x); meta = links(meta, x)
    pod = podobne(x)
    kn = [k for k in KAT if k[0] == x['kat']][0]
    return x['t'], kn[1], kod(x), meta, pod, to_html(b)


def page_game(x):
    if x.get('cd'):
        t, kat, k, meta, pod, h = page_parts(x, half=1)
        nxt = '''<section class="page" id="p%d"><header><div class="t">%s (cd.)</div><div class="kat">%s</div><div class="k">%s</div><div class="nr">%d</div></header>
<div class="fit" data-max="12.3" data-min="6.5" data-name="%s (cd.)">%s</div></section>''' % (x['s'] + 1, esc(t), kat, k, x['s'] + 1, esc(t), h)
        t, kat, k, meta, pod, h = page_parts(x, half=0)
    else:
        nxt = ''; t, kat, k, meta, pod, h = page_parts(x)
    return '''<section class="page" id="p%d"><header><div class="t">%s</div><div class="kat">%s</div><div class="k">%s</div><div class="nr">%d</div></header>
<div class="meta">%s%s</div><div class="fit" data-max="12.3" data-min="6.5" data-name="%s">%s</div></section>''' % (x['s'], esc(t), kat, k, x['s'], esc(meta), ('<br>' + pod) if pod else '', esc(t), h) + nxt


COLS = '<colgroup><col style="width:25%"><col style="width:6%"><col style="width:7%"><col style="width:3%"><col style="width:8%"><col style="width:26%"><col style="width:9%"><col style="width:10%"><col style="width:6%"></colgroup>'
def toc_fam(k, n, o, cols=COLS):
    h = ['<div class="ct"><h2>%s <span>%s</span></h2><table>%s' % (n, o, cols)]
    for a in items():
        if a['kat'] == k:
            h.append('<tr><td class="n"><a href="#p%d">%s</a></td><td>%s</td><td>%sk</td><td>%s</td><td>%s</td><td class="m">%s</td><td class="ok">%s</td><td class="mi">%s</td><td class="s">%d</td></tr>' % (
                a['s'], esc(a['n']), a['os'], a['k'], CZAS[a['cz']], ' '.join(a['tr']), ' '.join(a['me']), a['ok'], miara(a['n'], True), a['s']))
    h.append('</table></div>')
    return ''.join(h)


def legend():
    return '''<b>Symbole.</b> Osoby, talia (k = kart), czas: ◔ do 15 min, ◑ 15-40, ● dłużej. <b>K</b> kompetytywnie, <b>S</b> solo, <b>C</b> koop; * tryb dopisany i symulowany, bez znaku: z oryginału. Okazje: ''' + ', '.join('<b>%s</b> %s' % (a, b) for a, b in OKA.items()) + '.<br><b>Mechaniki.</b> ' + ', '.join('<b>%s</b> %s' % (a, b) for a, b in MECH.items()) + '.<br><b>Miary</b> (1-5): los · zasady · strategia, potem miód = 2 × strategia - los - zasady (od -8 do +8; im wyżej, tym bliżej założeń zbioru). Szacunek wg symulacji i długości zasad.'


SPLIT = 'H'  # od tej rodziny druga strona spisu
def toc():
    out = ''
    fams = [KAT[:order.index(SPLIT)], KAT[order.index(SPLIT):]]
    for i, fs in enumerate(fams):
        leg = '<div class="leg"><b>Tradycyjne, adaptacje i pomysły własne. Minimum reguł i losu, maksimum kombinowania i strategii. Bez liczenia oczek i premii za szczęśliwy traf.</b><br>%s</div>' % legend() if i == 0 else ''
        out += '<section class="page" id="spis%d"><header><div class="t">GRY NA ZWYKŁE KARTY%s</div><div class="kat">spis wg rodzin</div><div class="k">Indeksy: s. %d-%d, alfabetyczny na końcu (s. %d). Każda gra osobno, także te opisane razem.</div><div class="nr">%d</div></header>%s<div class="fit toc" data-max="9.5" data-name="spis%d">%s</div></section>' % (
            i + 1, '' if i == 0 else ', cd.', 1 + NSPIS, NSPIS + NIDX, NP, i + 1, leg, i, ''.join(toc_fam(*f) for f in fs))
    return out


def ref(xs):
    return ', '.join('<a href="#p%d">%s</a>&nbsp;%d' % (x['s'], esc(x['n']).replace(' ', '&nbsp;') if len(x['n']) < 22 else esc(x['n']), x['s']) for x in xs) or '-'


def idx(kompakt=False):
    A, B = [], []
    I = items()
    def sec(L, t, rows): L.append('<h2>%s</h2>' % t + ''.join('<p><b>%s</b> %s</p>' % (a, ref(b)) for a, b in rows if b))
    sec(A, 'OKAZJE', [(o + ' ' + OKA[o], [x for x in I if o in x['ok']]) for o in OKA])
    sec(A, 'LICZBA GRACZY', [('1 sam', [x for x in I if 1 in rng(x['os'])]), ('2', [x for x in I if 2 in rng(x['os'])]), ('3', [x for x in I if 3 in rng(x['os'])]), ('4', [x for x in I if 4 in rng(x['os'])]), ('5 i więcej', [x for x in I if max(rng(x['os'])) >= 5])])
    tr = lambda c: [x for x in I if any(t[0] == c for t in x['tr'])]
    sec(A, 'TRYB', [('C koop', tr('C')), ('S solo (poza grami tylko solo)', [x for x in tr('S') if x['os'] != '1']), ('tylko solo', [x for x in I if x['os'] == '1']), ('tylko K', [x for x in I if x['tr'] == ['K']])])
    sec(B, 'MECHANIKI', [('%s %s' % (m, n), [x for x in I if m in x['me']]) for m, n in MECH.items()])
    sec(B, 'CZAS', [('◔ do 15 min', [x for x in I if x['cz'] == 1]), ('● długie', [x for x in I if x['cz'] == 3])])
    sec(B, 'TALIA', [('20-32 karty', [x for x in I if x['k'] in ('20', '22', '24', '30', '32', '26', '32-40', '2×13', '20-32')]), ('36-48', [x for x in I if x['k'] in ('36', '40', '43', '44', '40-52', '48', '36-60')]),
                     ('z jokerami', [x for x in I if x['k'] in ('54', '56', '108', '52-60', '36-60')]), ('dwie talie', [x for x in I if x['k'] in ('2×52', '2×13', '52-104', '108', '80', '64', '48')])])
    C = []
    by = lambda f: sorted([x for x in I if f(x)], key=lambda x: (-miod(x['n']), plkey(x['n'])))
    sec(C, 'MIÓD (2 × strategia - los - zasady)', [('%+d' % m, by(lambda x, m=m: miod(x['n']) == m)) for m in range(8, -9, -1)])
    D = []
    LAB = {0: {1: 'prawie bez losu', 2: 'mało', 3: 'średnio', 4: 'dużo', 5: 'sam los'}, 1: {1: 'kilka zdań', 2: 'krótkie', 3: 'średnie', 4: 'dużo', 5: 'bardzo dużo'}, 2: {5: 'najgłębsze', 4: 'głębokie', 3: 'średnie', 2: 'mało decyzji', 1: 'prawie żadnych'}}
    sec(C, 'LOS', [('%d %s' % (v, LAB[0][v]), by(lambda x, v=v: MIARY[x['n']][0] == v)) for v in range(1, 6)])
    sec(D, 'ZASADY', [('%d %s' % (v, LAB[1][v]), by(lambda x, v=v: MIARY[x['n']][1] == v)) for v in range(1, 6)])
    sec(D, 'STRATEGIA', [('%d %s' % (v, LAB[2][v]), by(lambda x, v=v: MIARY[x['n']][2] == v)) for v in range(5, 0, -1)])
    if kompakt:
        # ksiazeczka: wszystkie miary na jednej stronie, wartosci ciagiem
        def run(t, rows): return '<p class="run"><b>%s</b> ' % t + ' '.join('<i>%s</i> %s' % (a, ref(b)) for a, b in rows if b) + '</p>'
        M = [run('MIÓD', [('%+d:' % m, by(lambda x, m=m: miod(x['n']) == m)) for m in range(8, -9, -1)])]
        for k, t, rg in ((0, 'LOS', range(1, 6)), (1, 'ZASADY', range(1, 6)), (2, 'STRATEGIA', range(5, 0, -1))):
            M.append(run(t, [('%d&nbsp;%s:' % (v, LAB[k][v].replace(' ', '&nbsp;')), by(lambda x, v=v, k=k: MIARY[x['n']][k] == v)) for v in rg]))
        C, D = ['<h2>MIARY</h2><p>Miód = 2 × strategia - los - zasady.</p>'] + M, None
    out = ''
    for n, L, t in ((1 + NSPIS, A, 'INDEKS: OKAZJE, GRACZE, TRYB'), (2 + NSPIS, B, 'INDEKS: MECHANIKI, CZAS, TALIA'), (3 + NSPIS, C, 'INDEKS: MIÓD I LOS'), (4 + NSPIS, D, 'INDEKS: ZASADY I STRATEGIA')):
        if L is None: continue
        if kompakt and L is C: t = 'INDEKS: MIARY'
        out += '<section class="page"><header><div class="t">%s</div><div class="kat"></div><div class="k">Liczba przy nazwie to strona.</div><div class="nr">%d</div></header><div class="fit idx" data-max="10" data-name="indeks%d">%s</div></section>' % (t, n, n, ''.join(L))
    return out


PL = 'aąbcćdeęfghijklłmnńoóprsśtuvwxyzźż'
def plkey(t):
    return [PL.index(c) if c in PL else ord(c) for c in t.lower()]


def alpha():
    xs = sorted(items(), key=lambda x: plkey(x['n']))
    rows, last = [], ''
    for x in xs:
        l = x['n'][0].upper()
        if not l.isalpha(): l = '#'
        if l != last: rows.append('<h2>%s</h2>' % l); last = l
        rows.append('<p><a href="#p%d"><b>%s</b></a> <span class="ok">%s os · %s · %s</span> <span class="pg">%d</span></p>' % (x['s'], esc(x['n']), x['os'], CZAS[x['cz']], ' '.join(x['tr']), x['s']))
    return '<section class="page" id="alfa"><header><div class="t">INDEKS ALFABETYCZNY</div><div class="kat"></div><div class="k">Liczba po prawej to strona.</div><div class="nr">%d</div></header><div class="fit idx alfa" data-max="10.5" data-name="alfa">%s</div></section>' % (NP, ''.join(rows))


CSS = '''@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Segoe UI",Calibri,Arial,sans-serif;color:#000;line-height:1.28}
.page{width:210mm;height:296.8mm;padding:9mm 10mm 8mm 13mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden}
header{display:grid;grid-template-columns:1fr auto;border-bottom:1.2pt solid #000;padding-bottom:1mm;margin-bottom:1.5mm;align-items:end}
header .t{font-size:16pt;font-weight:700;line-height:1.1}header .kat{font-size:8.5pt;text-align:right;letter-spacing:.04em}header .k{font-size:9.5pt}header .nr{font-size:14pt;font-weight:700;text-align:right}
.ok{color:#555}.meta{font-size:8.5pt;color:#333;margin-bottom:1.5mm}.meta:empty{display:none}.pod{color:#000}
.fit{flex:1;min-height:0;column-count:2;column-gap:6mm;overflow:hidden}
h2{font-size:1.08em;margin:.5em 0 .25em;border-bottom:.5pt solid #999}h2:first-child,h3:first-child{margin-top:0}h2 span{font-weight:400;font-size:.85em}
h3{font-size:1em;margin:.65em 0 .15em;break-after:avoid}h3 span{font-weight:400}p{margin:.2em 0}ul{margin:.1em 0;padding-left:1.25em}li{margin:.12em 0}li.n{list-style:none;margin-left:-1.1em}.sub{margin-left:.6em;color:#111}
i{font-style:normal}.skrot{font-style:italic;margin-bottom:.45em}a{color:inherit;text-decoration:none}
.toc{column-count:1;line-height:1.14}.ct{break-inside:avoid}.toc table{border-collapse:collapse;width:100%;table-layout:fixed}.toc td{padding:.03em .22em;vertical-align:top;white-space:nowrap;border-bottom:.3pt dotted #bbb}.toc td.n{font-weight:600;white-space:normal}.toc td.m{white-space:normal;font-size:.9em}.toc td.s{text-align:right;font-weight:700}.toc td.mi{font-size:.85em}
.leg{font-size:7.6pt;line-height:1.25;margin-bottom:1.5mm;border-bottom:.5pt solid #999;padding-bottom:1mm}
.idx p{margin:.25em 0 .35em}.idx p.run{margin:.2em 0 .5em;text-align:justify}.idx p.run i{font-weight:700;font-style:normal;color:#555}.idx p b:first-child{display:inline-block;margin-right:.3em}.alfa h2{margin:.4em 0 .1em;break-after:avoid}.alfa p{margin:.08em 0;display:flex;gap:.4em}.alfa .ok{flex:1;font-size:.8em;align-self:center}.alfa .pg{font-weight:700}'''


def html_all():
    pages = [page_game(x) for x in G]
    return '<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Gry na zwykłe karty</title><style>%s</style></head><body>%s%s%s%s%s</body></html>' % (CSS, toc(), idx(), ''.join(pages), alpha(), FIT_JS)


if __name__ == '__main__':
    render(html_all(), 'gry-zwykle-karty')
