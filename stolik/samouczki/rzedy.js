// Trzy rzędy. Ziarno 1 we dwoje, jedno rozdanie (2:1); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: [{ k: 12, r: 2 }], wybrane: ['k28', 'r1'], t: 'Układasz trzy rzędy pokerowe: tył i środek po pięć kart, przód trzy. Co turę bierzesz jedną kartę z rynku i od razu ją kładziesz, na stałe. Wszystko jest odkryte, także u bota.', pokaz: ['k28', 'r1'] },
    { ruchy: [{ k: 28, r: 1 }, { k: 55, r: 2 }, { k: 39, r: 1 }, { k: 29, r: 1 }, { k: 34, r: 2 }, { k: 18, r: 1 }], log: false, t: 'Warunek: tył musi być co najmniej tak mocny jak środek, a środek jak przód. Inaczej ręka jest spalona i przegrywa wszystko. Przód zostaw więc na koniec, bo najłatwiej go zepsuć.' },
    { ruchy: [{ k: 59, r: 0 }, { k: 2, r: 0 }, { k: 23, r: 0 }, { k: 40, r: 1 }, { k: 62, r: 2 }, { k: 57, r: 2 }, { k: 25, r: 1 }, { k: 54, r: 1 }, { k: 24, r: 0 }, { k: 20, r: 0 }, { k: 7, r: 1 }, { k: 22, r: 1 }, { k: 11, r: 1 }, { k: 30, r: 0 }, { k: 50, r: 2 }, { k: 44, r: 2 }], log: false, wybrane: ['k4', 'r2'], t: 'W środku masz parę siódemek, więc tył musi dać co najmniej tyle. Leżą tam dwie dwójki i as. 4♣ nic nie psuje, a ostatnia karta ma dołożyć drugą parę.', pokaz: ['k4', 'r2'] },
    { ruchy: [{ k: 4, r: 2 }, { k: 36, r: 2 }, { k: 14, r: 2 }], log: false, t: 'Porównujecie rząd z rzędem, każdy to punkt: 2 do 1. Przód liczy tylko pary i trójki. Typowy błąd to wysoka para w przodzie, zanim środek ma coś mocniejszego. Spalenie kosztuje więcej niż słaby rząd.' },
  ],
};
