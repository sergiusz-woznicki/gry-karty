// Chapel. Pola: rząd * 7 + kolumna, rząd 0 na dole; przejścia w kolumnach 0, 3, 6; 21, 24, 27 to przód. Ruchy z rady bota (ziarno 25), herezja w kroku 4 celowo.
const R = (...p) => p.map(x => ({ p: x }));
export default {
  start: { cel: '15' },
  kroki: [
    { z: 25, t: 'Wpuszczasz gości do kaplicy, po jednej karcie z talii. Posadź ich na ławkach, a potem zbierz z ławek jak najwięcej kart. Masz uzbierać <b>20</b> punktów, zanim skończy się talia. Trzecia herezja kończy grę przegraną.', pokaz: ['info:1', 'info:4'] },
    { ruchy: R(3), t: 'Każdy wchodzi na dole jednego z trzech przejść, a między nimi są pary ławek. ♦ i ♥ to wierni, ♠ prorocy, ♣ łotrzy, a figury to dobroczyńcy. Na pustym polu gość po prostu staje i twoja tura się kończy.', pokaz: ['p0', 'p3', 'p6'] },
    { ruchy: R(0), t: 'Gdy ktoś już stoi, nowy musi go ruszyć. Wierny rusza proroka, prorok łotra, a łotr wiernego. Swojego rusza tylko wyższy. 3♥ ruszy więc 4♠, ale nie 6♥. Zły wybór jest podpisany słowem „herezja”.', pokaz: ['p0', 'p3'] },
    { z: 25, ruchy: R(3, 3), t: 'Tak wygląda herezja: 4♠ weszło na 6♥ i nie mogło go ruszyć. Tracisz obie karty, a do kaplicy wchodzi heretyk ★. Jeśli go kiedyś wypchniesz na przód, przegrywasz od razu. Schowaj go na ławce.', pokaz: ['info:3', 'info:4', '#S .karta'] },
    { z: 25, ruchy: R(3, 0, 0), t: 'A tak wygląda dobry ruch: 3♥ wypycha 4♠. Wypchnięty idzie o jedno pole, w górę albo na ławkę obok. Jeśli i tam ktoś stoi, wypycha go dalej. Przy tym dalszym przepychaniu kolor i wartość już się nie liczą.', pokaz: ['p7', 'p1'] },
    { ruchy: R(7, 3, 4, 3, 10, 3, 10, 17, 0, 1, 0, 7, 8, 6, 0, 7, 8, 3, 4, 3, 10, 17), log: false, t: 'Kilka tur później. Dwie pary ławek mają podwójną ramkę: suma kart to co najmniej 10, więc są gotowe. Łącz niską kartę z wysoką. Przód jest tuż przed J♥, a dobroczyńca na przodzie zbiera wszystkie gotowe pary.', pokaz: ['p24'] },
    { ruchy: R(24), t: 'Zebrane: cztery karty to 4 punkty, a dobroczyńca kosztuje 1. Ławki znów są wolne. Im więcej par zbierzesz naraz, tym lepiej, więc nie wysyłaj dobroczyńcy za wcześnie. Dobrze zebrać 4-6 kart.', pokaz: ['info:1', 'info:2'] },
    { t: 'Inni nie mają czego szukać na przodzie: wierny przepada, a prorok albo łotr robi tam herezję. Spychaj ich na ławki, zanim dojdą na górę. Każda odrzucona karta to 1 punkt mniej.', pokaz: ['.przodek', 'info:3'] },
    { t: 'Typowy błąd: na dole przejścia zostawiać wysokie karty, których mało kto ruszy. Najlepiej stoją tam figury, bo każdy je rusza, i niskie karty. Zanim wpuścisz gościa, sprawdź wszystkie trzy przejścia. Zacznij od celu 15 punktów.', pokaz: ['p0', 'p3', 'p6'] },
  ],
  warianty: [
    { z: 25, o: { wariant: 'schizma' }, ruchy: R(3, 0, 0, 7, 3, 4, 3, 10, 3, 10, 17, 0, 1, 0, 7, 8, 6, 0, 7, 8, 3, 4, 3, 10, 17), log: false, t: 'Schizma: dobroczyńca zbiera wszystkie gotowe pary tylko ze środkowego przodu. Z bocznego zbiera jedynie ławki po swojej stronie. Dobroczyńców prowadź więc środkiem. Gorliwość zmienia tylko liczby: dobroczyńca i heretyk kosztują po 2.', pokaz: ['p24'] },
  ],
};
