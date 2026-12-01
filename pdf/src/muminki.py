# a) gry na talie muminkowe i All In, kolorowo, jako ksiazeczki A5 (jedno zgiecie): spec-muminki-ksiazka.pdf, spec-allin-ksiazka.pdf; karty pomocy A4: spec-pomoce.pdf. python muminki.py
import re
from common import *
from sceny import scene, ico, cover_scene

# klucz, plik, tytul, podtytul, talia (f fioletowa, r rosliny, o obie, a All In), osoby, czas, rodzaj, 1-3 (ile myslenia), kolor
GRY_ = [
    ('kapelusz', 'kapelusz', 'Kapelusz Czarodzieja', 'co wpadnie, wypada odmienione', 'f', '2-4', "15'", 'wymiana', 1, '#5d8f58'),
    ('randki', 'randki', 'Randki w Dolinie', 'Muminek, Panna Migotka i ktoś mały, kto przeszkadza', 'f', '1-4', "25'", 'lewy', 2, '#a14a78'),
    ('zima', 'zima', 'Słońce wraca', 'cztery ogniska przeciw zimie', 'f', '1-3', "30'", 'ogniska', 2, '#2f6690'),
    ('kometa', 'kometa', 'Kometa', 'kto żyw, do jaskini', 'r', '1-4', "20'", 'wyścig', 2, '#b8502c'),
    ('bukiety', 'bukiety', 'Bukiety Mamusi', 'osiem rabat i wolno wszystko przesadzić', 'r', '1-3', "30'", 'układanie', 2, '#6b8e23'),
    ('teatr', 'teatr', 'Teatr', 'rekwizyty we właściwym akcie', 'r', '2-5', "15'", 'lewy', 3, '#8c2f3b'),
    ('zielnik', 'zielnik', 'Zielnik Paszczaka', 'osiem wycieczek, dokładnie tyle lew', 'r', '1-2', "40'", 'lewy', 3, '#8a6d2f'),
    ('list', 'list', 'List w butelce', 'przygoda w sześćdziesięciu ośmiu kawałkach', 'r', '1-4', "60'", 'przygoda', 1, '#2f7a8a'),
    ('wyspy', 'wyspy', 'Wyspy Tatusia', 'wielka wyprawa na cały wieczór', 'o', '1-3', "90'", 'lewy', 3, '#1f7396'),
    ('latarnie', 'latarnie', 'Latarnie', 'siedem nocy z Buką na wyspie', 'o', '1-2', "7 × 30'", 'budowanie talii', 3, '#3b4f6b'),
    ('melodia', 'melodia', 'Melodia Włóczykija', 'sześć wypraw w góry', 'o', '1-4', "6 × 30'", 'taktyka', 3, '#4a4d7a'),
    ('powodz', 'powodz', 'Powódź', 'Muminek i Mamusia szukają Tatusia', 'o', '2', "6 × 30'", 'pasjans', 2, '#3d6f8f'),
    ('park', 'park', 'Noc świętojańska', 'siedem tabliczek w parku Strażnika', 'r', '2', "5 × 20'", 'układy', 2, '#8a5a2a'),
    ('pamietnik', 'pamietnik', 'Pamiętniki Tatusia', 'historia opowiadana kartami', 'r', '2', "4 × 30'", 'opowieść', 2, '#8a4f2f'),
    ('wyprawa', 'wyprawa', 'Wyprawa do obserwatorium', 'Ryjek i Włóczykij w Samotnych Górach', 'r', '2', "6 × 15'", 'przygoda', 2, '#9a4b2b'),
    ('przyjecie', 'przyjecie', 'Przyjęcie w ogrodzie', 'dziewięć rabat i dwunastu gości', 'r', '2', "15'", 'ogród', 2, '#6f8f2f'),
    ('listopad', 'listopad', 'Listopad', 'goście w pustym domu', 'f', '2', "6 × 15'", 'stosy', 3, '#5f5f70'),
    ('perly', 'perly', 'Korale Mamusi', 'sznur korali po burzy', 'f', '2', "10'", 'pasjans otwarty', 3, '#a0526e'),
    ('pary', 'pary', 'Pary do tańca', 'bal na koniec lata', 'f', '2', "10'", 'pasjans otwarty', 2, '#8a5a8a'),
    ('buka', 'buka', 'Buka', 'płomyki i lampa dla Buki', 'f', '2', "5 × 20'", 'lewy', 3, '#33465e'),
    ('goscie', 'goscie', 'Zimowi goście', 'głodne stworzenia po trzy naraz', 'o', '2', "5 × 20'", 'pary', 2, '#4b6b9b'),
    ('rok', 'rok', 'Rok w Dolinie', 'wszystko razem, od roztopów do słońca', 'o', '1-3', '9 wieczorów', 'kampania', 2, '#8a7a3a'),
    ('gabinet', 'A:gabinet', 'Gabinet snów', 'dwunastu pacjentów i jeden dzwonek', 'a', '1-4', "35'", 'wspomnienia', 3, '#6d5a9c'),
    ('maszyna', 'A:maszyna', 'Maszyna czasu', 'siedem części na zamówienie', 'a', '1-4', "25'", 'układy', 2, '#3a6b70'),
    ('sen', 'A:sen', 'Wspólny sen', 'dziesięć lew na jednej poduszce', 'a', '1-4', "15'", 'lewy', 2, '#3f4580'),
    ('przepowiednie', 'A:przepowiednie', 'Przepowiednie', 'trzy wróżki, dziewięć wieczorów', 'a', '2-3', "40'", 'lewy', 3, '#7a4a6a'),
    ('wyrocznia', 'A:wyrocznia', 'Miasto Wyroczni', 'siedem sezonów wykopalisk', 'a', '1-2', "7 × 30'", 'wykopaliska', 3, '#9a6a2a'),
]
TAL = {'f': 'talia fioletowa', 'r': 'talia z roślinami', 'o': 'obie talie Muminków', 'a': 'All In: Predictions'}


def fn(f):
    return 'coop-klimat-allin-' + f[2:] if f.startswith('A:') else 'coop-klimat-muminki-' + f


def typo(t): return re.sub('(^|\n)- ', lambda m: m[1] + '– ', t).replace(' - ', ' – ')


def body(f):
    s = read(fn(f)).strip('\n').split('\n')[2:]
    b, _ = split_stats('\n'.join(s))
    b = re.sub(r' Dokładniej: tt-polbrydz\.txt, sekcja 2\.', '', b)
    b = b.replace(' (karta do wydruku w pdf/muminki.pdf)', ' (następna strona)').replace(' (zob. tt-zamki.txt)', '')
    return b


PAGES = []  # (html)
def chips(x):
    return '<div class="chips"><b>%s os</b><b>%s</b><b>%s</b><b>%s</b><b>%s</b></div>' % (x[5], x[6], TAL[x[4]], x[7], '● ' * x[8] + '○ ' * (3 - x[8]))


# gry przerobione z gier na zwykle karty: dopisek na dole strony
SRC = {'bukiety': 'Na podstawie: Machiavelli (włoski remik z przebudową stołu); dodany ogród i limit ręki.',
       'teatr': 'Na podstawie: The Crew (Thomas Sing, 2019); zamiast zadań rekwizyty w aktach.',
       'wyspy': 'Na podstawie: 8 Zamków (lewowa z celem przeciw automie z kolumn); dodane rośliny i jedna pomoc zamiast czterech mocy.',
       'zielnik': 'Na podstawie: The Emissary i For Northwood! (Wil Su, 2021); zmienione: ścieżka, towarzysze, dwie ręce.',
       'latarnie': 'Na podstawie: Zaciąg (budowanie talii z tego zbioru); wróg to Buka, której się nie bije, tylko grzeje; postacie na figurach mają moce.',
       'powodz': 'Na podstawie: Russian Bank (pasjans dwuosobowy); tu koop, ręka zakryta przed partnerem i woda, która rośnie.',
       'park': 'Na podstawie: Front (z tego zbioru): trzykartowe układy o tabliczki; koop przeciw talii, nasiona i moce postaci.',
       'pamietnik': "Na podstawie: Peasant's Revolt (pasjans): ciąg z ręki, poparcie i dobieranie; tu słuchacze zamiast wojska.",
       'listopad': 'Na podstawie: Cztery stosy (z tego zbioru): dwa stosy w górę, dwa w dół, cisza o kartach; moce wspomnień.',
       'wyprawa': 'Na podstawie: Scoundrel (Zach Gage, Kurt Bieg), z plecakiem; tu dwie osoby na zmianę i przyjaciele na figurach.',
       'goscie': 'Na podstawie: Area 52 (pasjans), z kolejnością do wyboru; tu dwie spiżarnie, pary z obu i postacie z mocami.',
       'przyjecie': 'Na podstawie: Gridcannon (Tom Francis, 2019); tu dwie ręce po dwie karty, rośliny podwójnie, zadowolony gość pomaga.',
       'perly': 'Na podstawie: Black Hole (David Parlett); tu we dwoje, na zmianę, każde ze swojej strony, w ciszy.',
       'pary': 'Na podstawie: Mahjong pasjans na zwykłe karty; tu we dwoje, na zmianę, każde ze swojej strony.',
       'buka': 'Na podstawie: Lonely Hearts (Patrick Rael, 2022): Kierki przeciw botowi z piramidy; tu we dwoje, w ciszy, z mocami.',
       'wyrocznia': 'Na podstawie: Optrita: Lines (Haymire): lewa w linii zakrytej siatki; dodane: ekipa, monety, sezony z własnymi zasadami, pamiątki.',
       'przepowiednie': 'Na podstawie: Ninety-Nine (David Parlett, 1967): zapowiedź z odłożonych kart; tu koop i monety.',
       'zima': 'Luźno na podstawie: Regicide (Abrahams, Badger, Richdale, 2020): figury po kolei, ale bez bicia i sumowania.'}


def page(key, title, sub, col, deck, inner, chip='', name='', maxf=14, cols=2, extra='', cls=''):
    n = len(PAGES) + 1
    src = '<div class="src">%s</div>' % esc(SRC[key]) if key in SRC and not cls else ''
    PAGES.append('''<section class="page %s d%s" id="p%d" style="--c:%s"><header>%s<div class="tt"><h1>%s</h1><em>%s</em></div></header>%s<div class="fit" style="column-count:%d" data-max="%s" data-min="6" data-name="%s">%s</div>%s%s<footer><span>%s</span><span>%d</span></footer></section>''' % (cls, deck, n, col, scene(key), esc(title), esc(sub), chip, cols, maxf * .8, esc(name or title), inner, extra, src, esc(title), n))
    return n


NR = {}
# plan stron: 1 okladka, 2 karty
PAGES.append('OKLADKA')
karty = read('coop-klimat-karty').split('2. MUMINKI, FIOLETOWA')[-1]
kk = read('coop-klimat-karty')
def sec(n):
    m = re.split(r'\n=+\n\d\. [^\n]+\n=+\n', kk); return m[n]
def allin():
    h = to_html(sec(4).replace('Symbole od góry:\nF', 'Symbole od góry: F'), True)
    def sym(c): return ''.join((ico('n') + '<sub>' + x + '</sub>') if x.isdigit() else ico(x) for x in c)
    h = re.sub(r'(?<![\w>])([2-9]|10|[JQKA]) ([FBWMSO0-9]{1,3})(?=[,.]|</li>)', lambda m: '<span style="white-space:nowrap"><b>' + m[1] + '</b>' + '&thinsp;' + sym(m[2]) + '</span>', h)
    h = re.sub(r'MM, B, O\.', lambda m: sym('MM') + ', ' + sym('B') + ', ' + sym('O') + '.', h)
    h = re.sub(r'Symbole od góry:.*?oko\.', 'Symbole na kartach, od góry: ' + ', '.join(ico(k) + ' ' + n for k, n in [('F', 'fioletowa karta'), ('B', 'biała'), ('W', 'biała ze strzałkami'), ('n', 'ręka z liczbą'), ('M', 'moneta'), ('S', 'spirala'), ('O', 'oko')]) + '.', h, flags=re.S)
    return h
inner = '<div class="deck df"><h3>Muminki, talia fioletowa</h3>%s</div><div class="deck dr"><h3>Muminki, talia z roślinami</h3>%s</div>' % (to_html(sec(2), True), to_html(sec(3), True))
page('okladka', 'Co jest na kartach', 'i jak je odróżnić po ciemku', '#6b5a3a', 'x', inner, name='karty', cols=2)


def games(sel):
  for x in GRY_:
    if not sel(x): continue
    key, f, t, sub, deck, os_, cz, rodz, lev, col = x
    NR[key] = len(PAGES) + 1
    b = body(f)
    if key == 'list':
        rules, rest = b.split('\nHistoria\n')
        story, tail = rest.split('\nIle wyszło')
        page(key, t, sub, col, deck, to_html(rules, True) + to_html('Ile wyszło' + tail, True), chips(x), name='List: zasady', maxf=12.4)
        ps = []
        for q in re.split(r'\n(?=\d+\. )', story):
            q = q.strip()
            if not q: continue
            m = re.match(r'(\d+)\. ([A-ZĄĆĘŁŃÓŚŹŻ0-9 ]{3,}\n)?(.*)', q, re.S)
            tx = m[3].strip()
            tx = esc(typo(tx))
            tx = re.sub(r'(Zgaś światło\.)', r'<span class="dark">◐ \1</span>', tx)
            tx = re.sub(r'(Zapisz: [A-ZĄĆĘŁŃÓŚŹŻ]+\.)', r'<span class="zap">\1</span>', tx)
            tx = re.sub(r'((?:Dalej|Nikt|Jeden|Dwoje): )(\d+)', r'\1<b>\2</b>', tx)
            tx = re.sub(r'(\)|Rano|wielkim kołem|Po drugiej|Cztery|do trzech|Żadnego|BUKĘ|nie ma BUKI): (\d+)', r'\1: <b>\2</b>', tx)
            tx = re.sub(r'(^|\n)(Wybór:|Próba:|Próba ostatnia:)', r'\1<b class="kw">\2</b>', tx)
            ps.append((len(tx), '<div class="par"><b class="pn">%s</b>%s<p>%s</p></div>' % (m[1], '<b class="ph">%s</b>' % esc(m[2].strip()) if m[2] else '', tx.replace('\n', '</p><p>'))))
        chunk, size, k = [], 0, 1
        tot = sum(a for a, _ in ps); lim = tot / 7 + 250
        for a, h in ps:
            if size + a > lim and chunk:
                page('list2', 'List w butelce', 'historia, część %d' % k, col, deck, ''.join(chunk), name='List: historia %d' % k, maxf=12.5, cls='story'); chunk, size, k = [], 0, k + 1
            chunk.append(h); size += a
        page('list2', 'List w butelce', 'historia, część %d' % k, col, deck, ''.join(chunk), name='List: historia %d' % k, maxf=12.5, cls='story')
        continue
    if key == 'melodia':
        i = b.index('\nScenariusze'); j = b.index('\nPodpowiedzi')
        def viol(h): return re.sub(r'(<h3>Zagrożenia.*?)(?=<h3>)', r'<div class="df">\1</div>', h, flags=re.S)
        page(key, t, sub, col, deck, viol(to_html(b[:i], True)), chips(x), name='Melodia: zasady')
        page(key, t, 'scenariusze', col, deck, '<div class="df"><h3>Scenariusze</h3><p>Podane: zakryte rzędy; liczby; znaleziska w 2 / 3 / 4 os; zmierzch; figury na ręce.</p>' + to_html(b[i:j].split(chr(10), 2)[2], True) + '</div>' + to_html(b[j:], True), name='Melodia: scenariusze', maxf=14)
        continue
    if key == 'wyrocznia':
        cuts = [b.index(m) for m in ('\nWykop', '\nEkspedycja', '\nSezon 1', '\nSezon 3', '\nSezon 5', '\nSezon 7')] + [len(b)]
        page(key, t, sub, col, deck, to_html(b[:cuts[0]], True), chips(x), name=t + ': zasady')
        for (a, z), st in zip(zip(cuts, cuts[1:]), ('wykop i niedziela', 'ekipa i kampania', 'sezony 1-2', 'sezony 3-4', 'sezony 5-6', 'sezon 7 i epilog')):
            page(key, t, st, col, deck, to_html(b[a:z], True), name='%s: %s' % (t, st), cls='kamp')
        continue
    if key in ('latarnie', 'powodz', 'pamietnik', 'wyprawa', 'goscie', 'park', 'listopad') and '\nKampania' in b:
        i = b.index('\nKampania')
        page(key, t, sub, col, deck, to_html(b[:i], True), chips(x), name=t + ': zasady')
        page(key, t, 'kampania', col, deck, to_html(b[i:], True), name=t + ': kampania', cls='kamp')
        continue
    page(key, t, sub, col, deck, to_html(b, True), chips(x))
    if key == 'rok':
        rows = ['Kapelusz Czarodzieja|CYLINDER', 'Bukiety Mamusi|KONEWKA', 'Randki w Dolinie|WIANEK', 'Teatr|PROGRAM', 'Kometa|LUNETA', 'Wyspy Tatusia|LATARNIA', 'Zielnik Paszczaka|ZIELNIK', 'List w butelce|KAGANEK', 'Słońce wraca|SŁOŃCE']
        tb = ''.join('<div class="row"><div class="rk"><b>%d. %s</b><span>data ................ graliśmy ................................</span></div><div class="rp">☐ %s &nbsp; ☐ słoik</div><div class="rl"></div><div class="rl"></div></div>' % (i + 1, r.split('|')[0], r.split('|')[1]) for i, r in enumerate(rows))
        tb += '<div class="row"><div class="rk"><b>Epilog: Melodia Włóczykija</b><span>scenariusze &nbsp; ☐ 1 &nbsp; ☐ 2 &nbsp; ☐ 3 &nbsp; ☐ 4 &nbsp; ☐ 5 &nbsp; ☐ 6</span></div><div class="rp">pamiątek razem: ......</div><div class="rl"></div></div>'
        page('rok', 'Pamiętnik', 'rok ............ w Dolinie', col, deck, tb, name='pamietnik', cols=1, maxf=11, cls='story pam')


games(lambda x: x[4] != 'a')
MUM = PAGES

# karty pomocy
def card(deck, col, t, h): return '<div class="card d%s" style="--c:%s"><h4>%s</h4><div class="fit" style="column-count:1" data-bal="0" data-max="12.5" data-min="6" data-name="karta %s">%s</div></div>' % (deck, col, esc(t), esc(t), h)
def ul(*xs): return '<ul>' + ''.join('<li>%s</li>' % re.sub(r'^([^:<]{1,34}):', r'<b>\1:</b>', esc(x)) for x in xs) + '</ul>'
I = ico
C = []
C.append(card('r', '#8f3a2a', 'Mała Mi', ul('♠ 4 6 8 10', '♥ 2 7', '♦ 3 9', '♣ 5', 'Figury po kolei: A♠ A♥ A♦ A♣', 'Wszędzie się wciśnie: gąszcz jej nie zatrzymuje.')))
C.append(card('r', '#2f6690', 'Muminek', ul('♥ 4 6 8 10', '♦ 2 7', '♣ 3 9', '♠ 5', 'Figury po kolei: K♥ K♦ K♣ K♠', 'Dobry przyjaciel: cios w kogoś na swoim albo sąsiednim polu może wziąć na siebie.')))
C.append(card('r', '#a14a78', 'Panna Migotka', ul('♦ 4 6 8 10', '♣ 2 7', '♠ 3 9', '♥ 5', 'Figury po kolei: Q♦ Q♣ Q♠ Q♥', 'Lusterko: odkrywa też pola o dwa dalej w linii prostej.')))
C.append(card('r', '#4b4453', 'Tatuś', ul('♣ 4 6 8 10', '♠ 2 7', '♥ 3 9', '♦ 5', 'Figury po kolei: J♣ J♠ J♥ J♦', 'Opowiada: gdy odpoczywa, każdy na jego polu bierze jedną swoją zużytą kartę.')))
C.append(card('r', '#4a4d7a', 'Melodia: runda i czyny', ul('Krok (szybkość, pole albo nic) i czyn. Na liczbie najpierw gracz, potem zagrożenia. Figura jako krok: 1.', '♠ zagrożenie u mnie albo obok: wyższa lub równa usuwa, niższa obraca', '♦ tak samo, dokładnie dwa pola dalej w linii', '♥ ja albo ktoś obok: wraca zużyta, niższa od tej', '♣ idź do dwóch pól', 'Dowolna: podnieś znalezisko', 'Figura: ♠ wszystkie u mnie i obok, ♦ wszystkie w linii do 2, ♥ trzy karty, ♣ trzy pola', 'Odpoczynek: bierz zużyte, jedna wypada')))
C.append(card('f', '#4a4d7a', 'Melodia: zagrożenia', ul('♣ gąszcz: stoi, nie wejdziesz', '♦ iskra: stoi, cios każdemu w linii do 2 pól', '♥ smutek: pole do najbliższego; gdy obok lub u niego, karta z ręki na zużyte', '♠ chłód: pole do najbliższego; gdy obok lub u niego, cios', 'Cios: odrzuć z ręki nie niższą (masz co najmniej dwie) albo strać jedną na zawsze', 'Buka: na końcu rundy pole; na jej polu tracisz kartę', 'Koniec rundy: nowa karta zmierzchu w lewym górnym rogu')))
C.append(card('f', '#a14a78', 'Randki: serca', ul('K i Q tego samego koloru w lewie: ♥ jedno serce', 'K, Q i A: dwa serca', 'K, Q i J (Mała Mi): nic, nawet z asem', 'Hatifnatowie, raz: każda ręka podaje kartę w lewo', 'Bobek, raz: zamiana karty z ręką, którą prowadzisz (nie w 4 os)', 'Progi: 8 nieśmiali, 12 zakochani, 16 zaręczyny, 20 ślub, 24 bajka')))
C.append(card('f', '#2f6690', 'Słońce wraca: tura', ul('Zagraj 0-2 karty: wyżej w kolorze; as obok palącego się ogniska', 'Budzenie: Mi 2, Panna Migotka 3, Muminek 4 karty', 'Odrzuć jedną niezagrywalną, dobierz do 5 (solo 6)', 'Zima: wyższy wierzch chroni. Niższy: przepada as, bez niego drewno, bez drewna zaspa', 'Hatifnatowie: każde ognisko traci asa albo drewno. Bobek: twoja najwyższa', 'Mi: pomiń kartę zimy. Panna Migotka: weź dowolną odrzuconą. Muminek: kolor bezpieczny', 'Zaspy: łatwo 8, normalnie 6, trudno 5')))
C.append(card('f', '#5d8f58', 'Kapelusz: tura', ul('1. Mogę powiedzieć, co zbieram', '2. Mogę wrzucić jedną', '3. Mogę wyjąć inną; zostają najwyżej trzy', '4. Cztery takie same: odczarowane', 'Po rundzie karta zegara (9 / 8 / 7 / 6 rund)', 'Bobek, raz: karta z ręki do ręki')))
C.append(card('r', '#b8502c', 'Kometa: tura', ul('1. Drogi: ile chcesz, wyżej i inny kolor niż poprzednia', '2. Kometa: jedna karta równa albo niższa', '3. Dobierz do 5 (solo 6)', 'Roślina na drodze: kometa czeka', 'As na kometę: następna dowolna', 'Rośliny: 2♣ 3♠ 4♦ 5♥ 6♠ 7♥ 8♦ 9♣', 'Długość dróg: Muminek i Włóczykij 5, Panna Migotka i Ryjek 4')))
C.append(card('r', '#8a6d2f', 'Zielnik: towarzysze', ul('Wycieczka: dwaj towarzysze, 9 kart na rękę, ścieżka 9, jedna do kapelusza; wybór rośliny, dziewięć lew', 'A, Mała Mi: lewa liczy się na odwrót', 'K, Muminek: wymiana z następną zakrytą na ścieżce', 'Q, Panna Migotka: cała ścieżka odkryta', 'J, Tatuś: wymiana z kapeluszem, w ciemno', 'Włóczykij, Ryjek: po nieudanej, roślina nie przepada', '4 bukiecik, 5 zielnik, 6 wystawa, 7 wzruszenie, 8 gatunek')))
C.append(card('r', '#8c2f3b', 'Teatr: akty', ul('Akty, 4 os: lewy 1-3, 4-7, 8-10', '2 i 3 os: 1-4, 5-9, 10-13', '5 os: 1-3, 4-5, 6-8', 'Tatuś bije wszystko: J♣ < J♦ < J♥ < J♠', 'Szept: raz, odkryj jedną swoją (nie Tatusia)', 'Włóczykij: po akcie minuta rozmowy. Ryjek: zamiana dwóch rekwizytów', 'Rośliny: 2♣ 3♠ 4♦ 5♥ 6♠ 7♥ 8♦ 9♣', 'Wieczór: 2 os 5, 3 os 4, 4 os 3, 5 os 2 rekwizyty')))
C.append(card('r', '#1f7396', 'Wyspy: jak gra Morze', ul('Chce, póki nie macie celu; potem się cofa', 'Wychodzi, chce: najwyższe atu, bez atu najwyższa. Cofa się: najniższa nie-atu', 'Dokłada, chce: najniższą bijącą, inaczej najniższą. Cofa się: najwyższą niebijącą, inaczej najwyższą', 'Bez koloru, chce: najniższe bijące atu, inaczej najniższa nie-atu', 'Fala: spodnia lepsza i dozwolona? Gra spodnią', 'Remis: kolor krótszy, potem kolumna z lewej', 'Muszla: cel o 1 w dół lub w górę')))
C.append(card('o', '#3b4f6b', 'Latarnie: tura', ul('Dobierz 5, +1 za każdy kolor, z którego masz dwie', 'Siła: najwyższa + 1 za każdą inną; figury podwajają raz', '♦ spiżarnia, ♠ światło, ♥ ciepło do 30, ♣ latarnia 3+', 'Kolor poza ♦ zamiast działania: każda karta 1 spiżarni', 'Muminek K: dobierz 1. Migotka Q: wierzch Buki, może pod spód', 'Mała Mi J fiolet.: światło mija mgłę. Tatuś J roś.: karta ze zużytych', 'Buka: ♠ siada, ♥ marznie, ♣ mgła, ♦ szron na wyspie')))
C.append(card('r', '#6b8e23', 'Bukiety: pamiętaj', ul('Dobierz 1, wyłóż, ile chcesz, przebuduj wszystko', 'Bukiet 3-4 tej samej rangi, ścieżka od 3 w kolorze', 'Rośliny: 2♣ 3♠ 4♦ 5♥ 6♠ 7♥ 8♦ 9♣, każda w innym układzie', 'Limit ręki: 2 os 14 / 13 / 12, 3 os 13 / 12 / 11, solo 17 / 15 / 13', 'Z Włóczykijem limit o 2 niżej', 'Ryjek, raz: karta z ręki pod talię')))
C.append(card('a', '#6d5a9c', 'Gabinet snów: symbole', '<ul class="ic"><li>%s nowa myśl: dobierz z talii</li><li>%s powrót: wierzch odrzuconych</li><li>%s konsultacja: wymiana w ciemno</li><li>%s odkryj tyle, weź jedną, resztę odrzuć</li><li>%s olśnienie (dwa: niższe albo inny klan)</li><li>%s pacjent zasypia, dzwonek go nie liczy</li><li>%s rozmowa do końca twojej następnej tury</li></ul><p>Walet 2, dama 3, król 4. As kończy waleta lub damę. Na ręce do 7.</p>' % tuple(I(k) for k in 'FBWnMSO')))
C.append(card('a', '#3a6b70', 'Maszyna czasu: symbole', '<ul class="ic"><li>%s z talii &nbsp; %s z ekspozycji &nbsp; %s wymień z nią</li><li>%s odkryj tyle, weź jedną &nbsp; %s runa</li><li>%s partner mówi najwyższy układ</li><li>%s partner pokazuje cztery karty</li></ul><p>Dwie runy: zdejmij ostatnią z ekspozycji. Pełny pierwszy rząd: zapowiedź okiem. Dwa rzędy: koniec skoku.</p><p>1 para, 2 dwie pary, 3 trójka, 4 ful, 5 kolor, 6 strit, 7 kareta.</p>' % tuple(I(k) for k in 'FBWnMSO')))
C.append(card('a', '#3f4580', 'Wspólny sen', '<ul><li><b>Scena:</b> lewę bierze jej klan, kart klanu w lewie: walet 1, dama 2, król 3</li></ul><ul class="ic"><li>%s runa; dwie: o kartę mniej</li><li>%s scena na spód</li><li>%s obejrzyj tyle scen i ułóż</li><li>%s do następnej lewy otwarcie</li></ul><p>6 drzemka, 7 spokojna noc, 8 piękny sen, 9 świadomy, 10 nie chce się wstawać.</p>' % tuple(I(k) for k in 'MSnO')))
C.append(card('r', '#2f7a8a', 'List: próba', ul('Do koloru, jeśli masz. Pobija tylko wyższa w kolorze. As najwyższy', 'Nikt / jeden / dwoje: czytaj numer', '3-4 os: próba o 1 wyższa', 'Zgaś światło: odłóż monetę (na początku cztery)', 'Włóczykij, raz: wynik jeden. Ryjek, raz: po wyniku nikt zagrajcie inne', '♥ rozmowa, ♦ spryt, ♣ las i ręce, ♠ odwaga')))
C.append(card('o', '#3d6f8f', 'Powódź: tura', ul('Ruchy: wierzch zapasu, ręka, wierzch kolumny', 'Baza: od asa w górę w kolorze (obie talie razem)', 'Kolumna: o jeden niżej, przeciwna barwa; pustą zajmuje dowolna', 'Odłóż do 2 z ręki, dobierz do 5. Po turach obojga woda +1', 'K dobierz 1. Q 3 z talii, 1 na rękę. Mi J: karta spod kolumny na bazę. Tatuś J: wierzch odrzuconych', 'Ryjek: wierzch zapasu partnera. Hatifnatowie: kolumna pod talię. Bobek: wierzch zapasu pod spód. Włóczykij: woda -2', 'O ręce ani słowa')))
C.append(card('r', '#8a5a2a', 'Noc świętojańska: tura', ul('Połóż 1 kartę przy tabliczce (najwyżej 3), dobierz 1', 'Strażnik: do tabliczki z tym samym kolorem albo rangą, inaczej następna wolna', 'Nasiona 2♣ 3♠ 4♦ 5♥ 6♠ 7♥ 8♦ 9♣: Strażnik omija niepełną stronę', 'Układy: poker, trójka, kolor, strit, para, nic', 'Mi A: karta Strażnika pod talię. K: ręka +1. Q: 2 z talii w swojej kolejności. Tatuś J: dobierz 1, 1 pod talię', 'Włóczykij: Strażnik pauzuje. Hatifnatowie: karta Strażnika pod talię')))
C.append(card('r', '#8a4f2f', 'Pamiętniki: wydarzenie', ul('Cel: 2-3 jedna, 4-6 dwie, 7-9 trzy, 10 cztery; słuchacz: następna +2', 'Na zmianę: różnica najwyżej 1 albo ten sam kolor; oboje pas: koniec', 'Notes: dobierz tyle, ile kart tej rangi w notesie (najwyżej 2)', 'Udana: pierwsza i ostatnia do notesu albo na strony', 'Mi A♣: wymiana ręki. K♣: karta bez warunku. Q♣: wydarzenie pod spód. Tatuś J♣: różnica 2', 'Ryjek: karta z odrzuconych. Włóczykij: słuchacz zostaje mimo braku 2', 'Trzech śpi: przegrana. Strony 14 (rozdz. 1: 12)')))
C.append(card('f', '#5f5f70', 'Listopad: tura', ul('Co najmniej 2 karty (talia pusta: 1); dobierz do pełnej', 'Noc w górę, dzień w dół; ♣ < ♦ < ♥ < ♠ przy tej samej randze', 'Cofka: ta sama ranga w drugą stronę', 'K: następny kładzie tylko 1. Q: dobierz 1. Mi J: pod prąd o 4 stopnie. A: karta pod talię', 'Hatifnatowie: najdalszy stos od nowa. Bobek: karta na dowolny stos', 'Wolno: „tej nocy nie ruszajcie”, „na ten dzień uważajcie”')))
C.append(card('r', '#9a4b2b', 'Wyprawa: miejsce', ul('Dołóż do 4 kart; rozpatrz 3, czwarta zostaje', 'Ominięcie: 4 pod talię, nie 2 razy z rzędu (Włóczykij raz: tak)', '♦ sposób: zastępuje stary. ♥ konfitura: + siły, jedna na miejsce', '♣♠ zagrożenie: gołymi rękami cała wartość, sposobem różnica; potem tylko równe albo niższe', 'Plecak Ryjka: 1 sposób albo konfitura', 'K: zagrożenie bez strat. Q: konfitura dla obojga. Tatuś J: sposób zapomina. Mi A: połowa')))
C.append(card('o', '#4b6b9b', 'Zimowi goście: tura', ul('Uzupełnij rzędy, odkryj 3 gości, kolejność dowolna', 'Para: suma równa gościowi, jedna karta może być z rzędu partnera', 'Pojedynczo: wyższa przeciwnej barwy; gość zostaje w rzędzie', 'Odesłanie: karta na odrzucone, gość pod spód', 'K: pojedynczo bez barwy. Q: karta z talii do rzędu. Mi J: odesłanie za darmo. Tatuś J: karta z odrzuconych', 'Hatifnatowie i Włóczykij: gość bez kosztu. Ryjek: karta od partnera')))
C.append(card('r', '#6f8f2f', 'Przyjęcie: tura', ul('Kwiat na pole z równym albo niższym', 'Pole brzegowe naprzeciw gościa: suma dwóch kwiatów, które lubi', 'Tatuś J 11 wszystkie. Q 12 swoja barwa. K 13 swój kolor. Rośliny podwójnie', 'Mi A: rabata pod talię. Włóczykij, Ryjek: przesadź wierzch', 'Zachwycony gość pomaga raz', 'Brak ruchu: karta jako humor do gościa')))
C.append(card('f', '#a0526e', 'Korale Mamusi', ul('Z wierzchu swojej kępki albo wspólnej: o 1 wyżej albo niżej (K i A sąsiadują)', 'Musisz, jeśli możesz; inaczej pas. Dwa pasy: koniec', 'K: jeszcze raz. Q: następny może z twoich kępek. Mi J: następny koral o 2', 'Łatwo: kieszeń (Hatifnatowie, Bobek) na jedną kartę', 'Wolno tylko: „tę kępkę zostawiam”')))
C.append(card('f', '#8a5a8a', 'Pary do tańca', ul('Wolna: kolejka skrajna albo sąsiad nie wyższy', 'Para tej samej rangi, jedna z twojej strony, środka albo schowka', 'Albo schowek na jokerze: wolna karta ze swojej strony', 'K, A: zagraj jeszcze raz. Q: druga osoba z całej sali. Mi J: jedna karta z dowolnego wierzchu', 'Łatwo 2 w schowku, normalnie 1, trudno 0', 'Wolno tylko: „tę kolejkę zostawiam”')))
C.append(card('f', '#33465e', 'Buka: lewa', ul('Wychodzący, druga osoba, Buka 2 karty', 'Buka: kolor i bije: najwyższa. Kolor, nie bije: najniższa. Bez koloru: lampa, najwyższy kier, najniższa', 'Czysta lewa 3, kier -1, lampa (♠Q) -13', 'Mi J: odkryj kartę Buki. Q: wymiana po 1. K: Buka tylko 1 karta. A: wychodzisz ty', 'Joker raz: twoja lewa idzie do Buki', 'Noce: 0, 3, 5, 8, 10')))
C.append(card('a', '#7a4a6a', 'Przepowiednie', '<ul><li><b>Zapowiedź:</b> skarabeusz 0, zegar 1, maska 2, drzewo 3</li><li><b>Atu:</b> najpierw bez, potem wg trafień: 0 skarabeusz, 1 zegar, 2 maska, 3 drzewo</li><li>%s na karcie, która wzięła lewę: żeton</li><li><b>Dwa żetony:</b> pudło o 1 się spełnia</li><li><b>3 os:</b> 14 / 16 / 18. <b>2 os + automa:</b> 9 / 11 / 13</li></ul>' % ico('M')))
C.append(card('a', '#9a6a2a', 'Miasto Wyroczni: wykop', '<ul><li><b>Tydzień:</b> dobierz 7, jedna to dzielnica, sześć wykopów, niedziela</li><li><b>Wykop:</b> karta + pełna linia od brzegu. Pierwszy twój ród: wyższa znalezisko, niższa piasek</li><li><b>Bez twojego rodu:</b> dzielnica w linii zawala (piasek); nie ma jej: znalezisko, wybierasz kartę</li><li>%s znalezisko: moneta. Sondaż za 2: zajrzyj pod pierwszą zakrytą</li><li>%s znalezisko: odkryj trzy zakryte</li><li><b>Raz na tydzień:</b> Halicka zajrzyj pod 2 · Hamid linia z dziurą · Lang przegrana o 1 rangę = znalezisko · Brandt zawał = znalezisko</li><li><b>Niedziela:</b> linie bez zakrytych zbieracie, tasujecie, dziury zakryte</li></ul>' % (ico('M'), ico('O'))))
C.append(card('o', '#7a6a3a', 'Rok w Dolinie: pamiątki', ul('Każda raz, w podanej grze', 'Cylinder: Słońce, zaspa później', 'Konewka: Zielnik, trzech towarzyszy na start', 'Wianek: List, jeszcze raz Ryjek', 'Program: Wyspy, Włóczykij dwa razy', 'Luneta: Zielnik, cała ścieżka przez dwie wycieczki', 'Latarnia: List, jedno światło więcej', 'Zielnik: Słońce, zaspa później', 'Kaganek: Słońce, zaspa później; z Buką Hatifnatowie nic nie gaszą', 'Słoik co wieczór; zjedzony (jeden na wieczór): cofnij ostatnią kartę. Zimą cztery = zaspa później', 'Przegraną raz powtórz', 'Epilog, Melodia: co dwie pamiątki karta zmierzchu więcej')))
for t_ in ('Melodia: runda i czyny', 'Melodia: zagrożenia', 'Gabinet snów: symbole', 'Słońce wraca: tura', 'Zielnik: towarzysze'):  # drugie egzemplarze
    C.append(next(c for c in C if '<h4>%s</h4>' % t_ in c))
PAGES = []
for i in range(0, len(C), 8):
    n = len(PAGES) + 1
    PAGES.append('<section class="page cards" id="p%d"><div class="grid">%s</div><footer><span>Karty pomocy: wyciąć, można zalaminować. Komplet postaci do Melodii i po karcie do każdej gry; na ostatniej stronie drugie egzemplarze najpotrzebniejszych. Zasady: książeczki Gry z Doliny i All In: Predictions.</span><span>%d</span></footer></section>' % (n, ''.join(C[i:i + 8]), n))

POM = PAGES
# All In: strona o kartach ze spisem, potem gry
PAGES = ['ALLIN']
games(lambda x: x[4] == 'a')
AL = PAGES
lst = ''.join('<tr><td><a href="#p%d" style="color:%s">%s</a><small>%s</small></td><td>%s os</td><td>%s</td><td>%s</td><td>%s</td><td class="n">%d</td></tr>' % (NR[x[0]], x[9], esc(x[2]), esc(x[3]), x[5], x[6], x[7], '●' * x[8] + '○' * (3 - x[8]), NR[x[0]]) for x in GRY_ if x[4] == 'a')
PAGES = []
page('gabinet', 'All In: Predictions', 'pięć gier wspólnych na talię z symbolami', '#6d5a9c', 'a', '<div class="cover"><table>%s</table></div><div class="deck da"><h3>Co jest na kartach</h3>%s</div>' % (lst, allin()), name='allin', cols=1, maxf=12.5)
AL[0] = PAGES[0]
PAGES = MUM

# okladka
def toc_row(x): return '<tr><td><a href="#p%d" style="color:%s">%s</a><small>%s</small></td><td>%s os</td><td>%s</td><td>%s</td><td>%s</td><td class="n">%d</td></tr>' % (NR[x[0]], x[9], esc(x[2]), esc(x[3]), x[5], x[6], x[7], '●' * x[8] + '○' * (3 - x[8]), NR[x[0]])
grp = [('f', 'Talia fioletowa'), ('r', 'Talia z roślinami'), ('o', 'Obie talie'), ('a', 'All In: Predictions')]
t = ''.join('<tr class="g"><th colspan="6">%s</th></tr>%s' % (n, ''.join(toc_row(x) for x in GRY_ if x[4] == d)) for d, n in grp if d != 'a')
PAGES[0] = '''<section class="page cover" id="p1" style="--c:#5d8f58"><div class="big">%s<div class="tt"><h1>Gry z Doliny</h1><em>we dwoje, po tej samej stronie stołu</em></div></div>
<table>%s<tr class="g"><th colspan="6">Dodatki</th></tr><tr><td><a href="#p2">Co jest na kartach</a></td><td></td><td></td><td></td><td></td><td class="n">2</td></tr></table>
<p class="od">Od czego zacząć: Randki w Dolinie. Na lekko: Kapelusz Czarodzieja. Na zimowy wieczór: Słońce wraca. Na długi: List w butelce. Gdy chce się kombinować: Melodia Włóczykija. Kółka mówią, ile trzeba myśleć. Wszystkie gry są wspólne: wygrywa się albo przegrywa razem.</p></section>''' % (cover_scene(), t)

CSS = '''@import url("https://fonts.googleapis.com/css2?family=Amatic+SC:wght@700&family=Alegreya:ital,wght@0,400;0,700;1,400&display=swap");
@page{size:A4;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:Alegreya,Georgia,serif;color:#2b2622;line-height:1.24}
.page{width:210mm;height:296.8mm;padding:8mm 10mm 6mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden;position:relative}
header,.big{position:relative;border-radius:5mm;overflow:hidden;height:36mm;flex:none}.sc{position:absolute;inset:0;width:100%;height:100%}
.tt{position:absolute;left:6mm;top:4mm;background:rgba(255,255,255,.82);border-radius:4mm;padding:0 5mm 1.4mm}
h1{font-family:"Amatic SC",cursive;font-size:32pt;line-height:1.1;margin:0;color:var(--c)}.tt em{font-size:11.5pt;color:#4a423a}
.chips{display:flex;gap:2mm;margin:2mm 0 1mm;flex-wrap:wrap}.chips b{background:var(--c);color:#fff;border-radius:3mm;padding:.3mm 3mm;font-size:10pt;font-weight:700;letter-spacing:.02em}
.fit{flex:1;min-height:0;column-gap:7mm;overflow:hidden;margin-top:1.5mm;column-rule:.4pt solid #ddd3c4}
h2,h3{font-family:"Amatic SC",cursive;color:var(--c);font-size:1.75em;line-height:1.05;margin:.35em 0 .1em;break-after:avoid}h3:first-child{margin-top:0}h3 span{font-family:Alegreya,serif;font-size:.5em;color:#5c544a;font-weight:400}h3 span.long{display:block;line-height:1.15;margin:.1em 0 .2em}h3{break-inside:avoid}
p{margin:.22em 0}ul{margin:.1em 0;padding-left:1.05em}li{margin:.14em 0;break-inside:avoid}li::marker{color:var(--c)}li.n{list-style:none;margin-left:-.95em}.nr{color:var(--c)}.sub{margin-left:.5em}li b{color:#3a322a}
.skrot{font-style:italic;font-size:1.08em;background:color-mix(in srgb,var(--c) 12%,white);border-radius:2.5mm;padding:.5em .8em;margin:0 0 .5em;break-inside:avoid}
footer{display:flex;justify-content:space-between;font-size:8.5pt;color:#8a8075;margin-top:1.5mm;flex:none}
i{font-style:normal;font-family:"Segoe UI Symbol","DejaVu Sans",sans-serif}
.df i.s0{color:#2f8f4e}.df i.s1{color:#d39a00}.df i.s2{color:#1f8f93}.df i.s3{color:#8e2f4f}
.dr i.s0,.do i.s0{color:#cf9b00}.dr i.s1,.do i.s1{color:#74841c}.dr i.s2,.do i.s2{color:#d8487f}.dr i.s3,.do i.s3{color:#2c6fb3}
.do .df i.s0{color:#2f8f4e}.do .df i.s1{color:#d39a00}.do .df i.s2{color:#1f8f93}.do .df i.s3{color:#8e2f4f}
.par{margin:0 0 .55em}.pn{font-family:"Amatic SC",cursive;color:#fff;background:var(--c);border-radius:2mm;padding:0 .45em;font-size:1.25em;margin-right:.4em}.ph{font-family:"Amatic SC",cursive;font-size:1.45em;color:var(--c)}.par p{margin:.12em 0}.par b.pn+p{display:inline}.par b.pn+p+p{margin-top:.12em}.par{break-inside:avoid-column}.story header{height:22mm}.story h1{font-size:24pt}.story .tt{top:2mm}.kw{color:var(--c)}.dark{color:#8e2f4f;font-style:italic}.zap{font-weight:700;color:#74841c}
.deck{break-inside:avoid;margin-bottom:1em}
.cover .big{height:74mm}.cover .sc{height:100%}.cover h1{font-size:58pt}.cover .tt{left:10mm;top:9mm;padding:0 9mm 3mm}.cover .tt em{font-size:15pt}
.cover table{width:100%;border-collapse:collapse;margin-top:3mm;font-size:11.5pt}.cover td{padding:.75mm 1.5mm;border-bottom:.4pt dotted #cbbfae;white-space:nowrap}.cover td:first-child a{font-family:"Amatic SC",cursive;font-size:18pt;text-decoration:none;color:#5d5245;line-height:1}.cover td small{margin-left:3mm;color:#7a7065;font-style:italic;font-size:10pt}.cover .n{text-align:right;font-weight:700}.cover tr.g th{text-align:left;font-size:9.5pt;letter-spacing:.08em;text-transform:uppercase;color:#8a8075;padding:2mm 1.5mm 0}
.cover td:first-child{width:62%}.od{font-size:11pt;margin-top:3mm;color:#4a423a}
.row{break-inside:avoid;margin:0 0 2mm;padding:.7mm 2.5mm 1.2mm;border:.6pt solid color-mix(in srgb,var(--c) 45%,white);border-radius:2.5mm}.rk{display:flex;gap:4mm;align-items:baseline}.rk b{font-family:"Amatic SC",cursive;font-size:17pt;color:var(--c);min-width:58mm;line-height:1}.rk span{color:#6b6259}.rp{font-size:9.5pt;color:#4a423a}.rl{border-bottom:.5pt solid #b9ad9c;height:5mm}
.cards{padding:6mm 8mm 4mm}.grid{flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(4,1fr);min-height:0}
.card{border:.5pt dashed #999;padding:3mm 4mm 2mm;display:flex;flex-direction:column;min-height:0;overflow:hidden}.card h4{font-family:"Amatic SC",cursive;font-size:19pt;line-height:1;margin:0 0 1mm;color:#fff;background:var(--c);border-radius:2mm;padding:.5mm 3mm .8mm}.card .fit{margin:0;column-rule:none}
.ico{width:1.35em;height:1.35em;vertical-align:-.3em}.ic{list-style:none;padding-left:.2em}.lines div{border-bottom:.5pt solid #bbb;height:6mm}'''
CSS += '.src{font-size:7.5pt;font-style:italic;color:#6b6259;margin-top:1mm;flex:none}'
# ksiazeczka: strony A5, ten sam uklad pomniejszony
CSS5 = CSS.replace('@page{size:A4;margin:0}', '@page{size:A5;margin:0}') + '''
.page{width:148.5mm;height:209.8mm;padding:6mm 7mm 4.5mm}header,.big{height:25mm;border-radius:3.5mm}.tt{left:4mm;top:3mm;padding:0 3.5mm 1mm;border-radius:3mm}
h1{font-size:22pt}.tt em{font-size:8.5pt}.chips{gap:1.4mm;margin:1.4mm 0 .7mm}.chips b{font-size:7.2pt;padding:.2mm 2mm;border-radius:2mm}.fit{column-gap:5mm}
footer{font-size:6.5pt;margin-top:1mm}.src{font-size:6pt}.story header{height:16mm}.story h1{font-size:17pt}.story .tt{top:1.4mm}
.cover .big{height:40mm}.cover h1{font-size:36pt}.cover .tt{left:6mm;top:4mm;padding:0 6mm 2mm}.cover .tt em{font-size:10.5pt}
.cover table{font-size:8pt;margin-top:2mm}.cover td{padding:.3mm 1mm}.cover td:first-child a{font-size:12.5pt}.cover td small{font-size:7pt;margin-left:2mm}.cover tr.g th{font-size:6.8pt}.od{font-size:7.8pt;margin-top:2mm}
.rk b{font-size:12pt;min-width:40mm}.rp{font-size:7pt}.rl{height:3.6mm}.row{margin:0 0 1.4mm}.pam .rl{height:2.4mm}.pam .row{margin:0 0 .7mm;padding:.4mm 2mm .6mm}'''
def doc(title, P, css=CSS): return '<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>%s</title><style>%s</style></head><body>%s%s</body></html>' % (title, css, chr(10).join(P), FIT_JS)
def ksiazka(title, P, name):
    render(doc(title, P, CSS5), name + '-a5')
    n, L = impose_a5(OUT / (name + '-a5.pdf'), OUT / (name + '-ksiazka.pdf'))
    os.remove(OUT / (name + '-a5.pdf'))
    print(name + '-ksiazka: stron A5', n, '->', L, 'arkuszy', L // 4)
if __name__ == '__main__':
    ksiazka('Gry z Doliny', MUM, 'spec-muminki')
    ksiazka('All In: Predictions', AL, 'spec-allin')
    render(doc('Karty pomocy', POM), 'spec-pomoce')
