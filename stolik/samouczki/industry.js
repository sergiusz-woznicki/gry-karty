// Industry. Ziarno 5 na dużej (wygrana 33:31); ruchy z rady bota.
export default {
  start: { v: 'duza', dl: 18 },
  kroki: [
    { z: 5, t: 'Dwa miasta rosną obok siebie. Gdy ktoś ma w swoim 18 kart, gra się kończy i liczą się punkty. Każda karta to budynek albo pieniądze na inny budynek. Zaczynasz z trzema budynkami.' },
    { ruchy: ['koniec'], wybrane: ['k57'], t: 'W turze najpierw budujesz. Wskazujesz kartę, która ma stanąć w mieście, tu 9♠. Liczba na budynku nie ma znaczenia, liczy się kolor. ♠ to biuro: na koniec tury dobierasz o kartę więcej.', pokaz: ['k57'] },
    { ruchy: [57], wybrane: ['k58'], t: 'Budynek kosztuje 10 i płacisz innymi kartami z ręki. Liczba jest warta tyle, ile pokazuje, as 1, figura 10. Dlatego buduj z niskich kart, a płać wysokimi.', pokaz: ['k58'] },
    { ruchy: [58], log: false, t: 'Koniec tury: dobierasz 3 karty i po jednej za każde biuro, ale najwyżej 5. Masz już dwa biura, więc to komplet, a trzecie na razie nic by nie dało. Limitu ręki nie ma.', pokaz: ['r:koniec'] },
    { ruchy: ['koniec', 56, 26, 'koniec', 'koniec', 'koniec', 'koniec', 'koniec'], log: false, wybrane: ['k21'], t: '♦ to fabryka: każda pozwala postawić w turze jeden budynek. Nowa działa od razu, więc po 5♦ możesz w tej samej turze zbudować jeszcze coś. Bez fabryk karty tylko zbierają się na ręce.', pokaz: ['k21'] },
    { ruchy: [21, 60], wybrane: ['k11'], t: '♣ to bank: wszystko kosztuje o 1 mniej. Figura w mieście działa jak dwa budynki, więc J♣ obniża ceny od razu o 2. Wczesny król, dama albo walet ♣ lub ♦ dobrze się zwraca.', pokaz: ['k11'] },
    { ruchy: [11, 61, 'koniec', 35, 59, 'koniec', 22, 24, 12, 8, 23, 5, 62, 2, 54, 'koniec', 28, 59, 53, 60, 55, 58, 43, 38, 20, 'koniec'], log: false, wybrane: ['k36'], t: 'Kilka tur później budujesz cztery budynki na turę po 5, a bot dalej płaci po 10. Teraz pora na domy. ♥ nic nie robi, ale daje 3 punkty, a każdy inny budynek tylko 1.', pokaz: ['k36'] },
    { ruchy: [62, 52, 34, 36, 4, 54, 5, 39, 7, 'koniec', 27, 61, 37, 60, 38, 58, 29, 59, 20, 13, 40, 9, 14, 44, 10, 45, 26, 3, 25, 6, 'koniec', 34, 5, 52, 4, 7, 41, 42, 8, 'koniec'], log: false, t: 'Koniec i wygrana. W każdym kolorze 5 dodatkowych punktów ma ten, kto postawił w nim więcej kart. Typowy błąd to stawiać domy od początku: najpierw dwa biura, potem fabryki i banki. Nadpłata przechodzi na następny budynek w tej turze.' },
  ],
};
