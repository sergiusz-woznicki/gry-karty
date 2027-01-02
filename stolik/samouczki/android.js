// Android Whist. Ziarno 1, jedno rozdanie (10:3); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: ['w2'], wybrane: [], t: 'Wist w parach, ale twoim partnerem jest android. Jego kart nie widzisz, wydajesz mu tylko polecenia. Widzisz za to karty androida bota. Para dostaje punkt za każdą lewę ponad sześć.', pokaz: ['r:nisko', 'r:bij', 'r:wysoko'] },
    { t: 'Leży A♥, więc nic w kierach tego nie pobije. Mówisz „nisko” i android daje najniższego kiera. „Przebij” da najniższą kartę, która bierze lewę, a „wysoko” najwyższą. Gdy nie ma koloru, oba sięgają po atu.' },
    { ruchy: ['nisko', 40, 39, 'n2', 'bij', 34, 37], log: false, t: 'Android wziął lewę, więc wychodzi. Wskazujesz kolor albo mówisz „najkrótszy” czy „najdłuższy”, a strzałka to najniższa albo najwyższa karta. Atu to ♦ i sam masz trzy figury, więc najdłuższy jest niezły.', pokaz: ['r:nd'] },
    { ruchy: ['nd', 18, 27, 'wysoko', 12, 'nisko', 'nisko', 7], log: false, wybrane: ['k28'], t: 'Swoimi kartami grasz zwyczajnie: do koloru, a bez niego cokolwiek. Android bota nie ma już ♦, a to widzisz, zanim wyjdziesz. Zawsze najpierw spójrz na jego karty.', pokaz: ['k28'] },
    { ruchy: [28, 'bij', 'n3', 'nisko', 23, 8, 'nisko', 'nisko', 2, 51, 'nisko'], log: false, t: 'Q♠ bije twoje 3♠, a ty masz króla. Android może mieć asa, ale zagra najniższą, która wystarczy. Lista jego możliwych kart u góry skraca się po każdym poleceniu.', pokaz: ['r:bij'] },
    { ruchy: ['bij', 53, 'nk', 'w3', 'w2', 'n3', 36, 43, 52, 'nk', 'wysoko', 59, 'wk', 25, 29, 'wysoko', 55, 'n0', 'nd', 57, 'wd', 'w1', 24, 61, 'w2', 'jedyna', 62, 54, 'jedyna'], log: false, t: '10 : 3, czyli 4 punkty. Android, który nie może wykonać polecenia, zgłasza błąd i słyszą to obaj. Nic to nie kosztuje oprócz wiadomości. Typowy błąd to zapomnieć, że po twoim androidzie grasz jeszcze ty.' },
  ],
};
