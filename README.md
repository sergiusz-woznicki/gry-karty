# Gry karciane

Zbiór gier na zwykłą talię: własne pomysły, adaptacje i krótkie zasady gier wartych grania. Wszystko po polsku, w zwykłych plikach `.txt`, czytelnych na czytniku i w druku.

Główna gra to **[Półbrydż](tt-polbrydz.txt)** (*Wciskany, Na styk*): licytacja i lewy jak w brydżu, ale na małej talii i bez systemów licytacyjnych. Liczy się trafienie dokładnie w kontrakt, a słaba ręka może wcisnąć przeciwnikowi nadróbki.

## Założenia

- **Minimum reguł, minimum losu, maksimum kombinowania.** Bez liczenia oczek i bez premii za szczęśliwe rozdanie.
- **Zwykłe karty:** 52 lub mniej, czasem dwie talie.
- **Dla różnych graczy:** z ośmiolatkiem, we dwoje kooperacyjnie i z klimatem, samemu, z kolegami.
- **Tryby:** kompetytywnie, solo i koop, tam gdzie mają sens. Przeciwnikiem bywa *automa*, czyli karty grające według prostych reguł.
- **Sprawdzanie na symulatorze:** punktacja, automa i poziomy trudności Półbrydża oraz tryby dopisane do gier rekomendowanych. Liczby są orientacyjne, a przy stole większość jeszcze czeka na próbę.

## Od czego zacząć

| Z kim | W co |
|---|---|
| Ośmiolatek | [Półbrydż](tt-polbrydz.txt), [German Whist](tt-german-whist.txt), [Open Whist](tt-open-whist.txt) |
| Koop i klimat | [Muminki i All In: spis](coop-klimat-karty.txt), [Regicide](tt-regicide.txt), [8 Zamków](tt-zamki.txt), [The Emissary](tt-the-emissary.txt) |
| Solo | [The Emissary](tt-the-emissary.txt), [Półbrydż z automą](tt-polbrydz.txt), [For Northwood!](tt-for-northwood.txt) |
| Cztery osoby | [Spades](tt-spades.txt), Półbrydż w parach, [MiniBridge](tt-minibridge.txt) |
| Trzy osoby | [Ninety-Nine](tt-ninety-nine.txt) |
| 14-latek, komplet | [Rozkaz](inne-rozkaz.txt), [Łańcuch](inne-lancuch.txt), [Sąsiedzi](inne-sasiedzi.txt), [Zaciąg](inne-zaciag.txt) |
| Rodzinnie | [Machiavelli](uk-machiavelli.txt) |

Pełna lista z liczbą graczy, talią, czasem i trybami: **[_spis.txt](_spis.txt)**.

## Zawartość

### Przeglądowe

- [_spis.txt](_spis.txt): wszystkie gry pogrupowane według mechanik i okazji
- [_teoria.txt](_teoria.txt): strategia i taktyka, wpływ mechanik na los i decyzje
- [_notes.txt](_notes.txt): notatki, rekomendacje, pomysły na dalej
- [_session.txt](_session.txt): historia wyjaśnień z pracy nad grami
- [_links.txt](_links.txt): źródła do przejrzenia
- [_todo.txt](_todo.txt): do zrobienia

### Gry

Przedrostek mówi, co to za gra:

| Przedrostek | Rodzaj | Przykłady |
|---|---|---|
| `tt-` | lewowe (i Regicide) | Półbrydż, 8 Zamków, Spades, The Crew, Skat |
| `coop-klimat-` | koop z klimatem na talie muminkowe i All In: Predictions | Randki w Dolinie, Słońce wraca, Gabinet snów |
| `mix-` | lewy z układami, zbieranie | Remik lewowy, pikieta, Scopa |
| `uk-` | układowe | Machiavelli, Remik z rynkiem, Gin |
| `wsp-` | wspinaczkowe | Haggis, Tichu, Big Two |
| `solo-` | solo nielewowe | Card Capture, Gridcannon, pasjanse otwarte |
| `inne-` | pojedynki, licytacja w ciemno | Cuttle, Duel 52, GOPS |

Własne gry i rozwinięcia:

- [Półbrydż](tt-polbrydz.txt): 2–4 osoby, solo i koop, także na talii znaczonej
- [Rozszerzenia](tt-polbrydz-ext.txt): Drabina, Tajny kontrakt, Połówki, Draft 16, Fotorewanż
- [8 Zamków](tt-zamki.txt): kampania koop na jeden wieczór
- [Koop z klimatem](coop-klimat-karty.txt): sześć gier muminkowych i trzy na talii All In
- [Rozkaz](inne-rozkaz.txt) i [Mgła](inne-mgla.txt) (bitewniaki), [Sąsiedzi](inne-sasiedzi.txt) i [Łańcuch](inne-lancuch.txt) (draft i silnik), [Zaciąg](inne-zaciag.txt) (budowanie talii, też koop)
- [Brydż solo na talii znaczonej](tt-solo-bridge-CUSTOM.txt)
- [Remik lewowy](mix-remik-lewowy.txt), [Machiavelli + lewy](mix-machiavelli-lewy.txt), [Remik z rynkiem](uk-remik-rynek.txt)

### Reszta

- [sim/](sim/README.txt): symulator (Node.js), z którego pochodzą liczby w plikach
- `_ref/`: cudze materiały, tylko lokalnie, poza repozytorium
- `*-OLD*`: starsze wersje, zachowane dla historii

## Oznaczenia w plikach

- **J Q K A**: figury; **BA**: bez atu; **K** przy liczbach w Półbrydżu: liczba lew w kontrakcie
- **pomysł** lub **[P]**: nie z oryginalnych zasad
- **sprawdzone**: przepuszczone przez symulator; **niesprawdzone**: ani symulator, ani stół
- w `_spis.txt`: **K** kompetytywnie, **S** solo, **C** koop; `*` tryb dopisany i symulowany, `+` dopisany i niesprawdzony

Zasady cudzych gier są streszczone własnymi słowami. Przy sporze rozstrzyga źródło podane w pliku.
