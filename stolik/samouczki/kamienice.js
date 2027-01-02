// Kamienice. Ziarno 1 na 4 osoby (16 zapałek); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: ['b1', 'b2'], t: 'W stronę For Sale. Najpierw kupujesz kamienice, potem je sprzedajesz, a wygrywa ten, kto skończy z większą liczbą zapałek. Masz 12. Co rundę jest tyle kamienic, ilu graczy, i każdy dostaje jedną.', pokaz: ['info:0'] },
    { t: 'Podbijasz najwyższą stawkę albo pasujesz. Pas daje najniższą z odkrytych, tu 7♠. Nic nie postawiłeś, więc nic nie płacisz. Słaba kamienica za darmo bywa lepsza niż dobra za cztery zapałki.', pokaz: ['r:pas', 'r:b3'] },
    { ruchy: ['pas', 'pas', 'pas', 'b1', 'b2', 'b3', 'pas', 'pas'], log: false, t: 'Postawiłeś 2, a ktoś przebił. Gdy teraz spasujesz, tracisz jedną zapałkę, a reszta wraca. Bierzesz za to 7♥, bo najniższe już rozeszły się między pasującymi.', pokaz: ['r:pas'] },
    { ruchy: ['pas', 'b1', 'b2', 'pas', 'pas', 'pas', 'b1', 'b2', 'b3', 'pas', 'pas', 'pas'], log: false, t: 'Kto zostanie ostatni, bierze najwyższą kamienicę i płaci całą stawkę: K♣ za 3. Zaczyna też następną rundę. Starszeństwo to wartość, a przy równych kolor: ♣, ♦, ♥, ♠ od najsłabszego.' },
    { ruchy: ['b1', 'b2', 'pas', 'pas', 'pas', 'b1', 'b2', 'b3', 'pas', 'pas', 'pas', 'b1', 'pas', 'pas', 'pas', 'b1', 'b2', 'b3', 'pas', 'pas', 'pas'], log: false, wybrane: ['k35'], t: 'Kamienice kupione, pora na sprzedaż. Wszyscy naraz wystawiają po jednej zakrytej. Najwyższa bierze 3 zapałki, następna 2, potem 1, najniższa nic. 3♥ może trafić na jeszcze gorsze od siebie.', pokaz: ['k35'] },
    { ruchy: [35, 51, 3, 46, 21, 14, 5, 54, 8, 61, 52, 37, 45, 38, 9, 29, 13, 6, 19, 41, 55, 60, 56, 26, 10, 12, 43, 44, 39, 27, 28, 42], log: false, t: 'Koniec: 16 zapałek, wygrywa 19. Typowy błąd to przepłacać na początku. Po zakupach wolno zachować najwyżej 6 zapałek, więc samo pasowanie też nie wystarczy. Kamienice wszystkich są jawne, patrz, co im zostało.' },
  ],
};
