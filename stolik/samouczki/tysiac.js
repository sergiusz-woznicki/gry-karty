// Tysiąc bez oczek. Ziarno 3 na 3 osoby, jedno rozdanie; ruchy z rady bota.
export default {
  kroki: [
    { z: 3, t: 'Kto zalicytuje najwięcej, bierze trzy karty ze środka, czyli musik, i musi tyle zebrać. Liczą się asy i dziesiątki w lewach, po punkcie, razem osiem, oraz meldunki, czyli król z damą jednego koloru.' },
    { ruchy: ['pas'], t: 'Meldunek ♠ daje 3, ♣ 4, ♦ 5, ♥ 7. Masz K♠ i Q♠, więc meldunek już jest. Ponad 8 wolno licytować tylko z meldunkiem na ręce. Musik zwykle daje mniej, niż się wydaje.' },
    { ruchy: ['pas', 13, 9, 'gram', 46, 41, 43, 'MDQ', 30, 26], log: false, wybrane: ['k12'], t: 'Wziąłeś lewę, więc możesz zameldować: od rozgrywającego dostałeś K♣ do swojej Q♣. Wychodzisz jedną z nich, dostajesz 4 punkty, a ♣ staje się atu aż do następnego meldunku.', pokaz: ['k12'] },
    { ruchy: ['MCQ'], t: 'Meldować wolno tylko przy wyjściu i mając już lewę. Dokładać trzeba do koloru i wyżej, jeśli możesz, a bez koloru trzeba dać atu. Dlatego wychodząc, zmuszasz innych do wydania wysokich kart.' },
    { ruchy: [14, 11, 57, 62, 58, 10, 13, 9, 29, 25, 59, 27, 60, 45, 44, 61, 42], log: false, t: 'Rozgrywający dostaje albo traci swój kontrakt, obrońcy zapisują to, co zebrali: tu 6. Typowy błąd to oddać króla albo damę z pary, zanim zameldujesz. Najpierw asy, dziesiątki dopiero po swoim asie.' },
  ],
};
