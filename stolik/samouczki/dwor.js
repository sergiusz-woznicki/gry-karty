// Court. Ziarno 1 we dwoje, jedna runda (12:20); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, wybrane: ['k62'], t: 'Jak Sushi Go: wybierasz jedną kartę, resztę ręki oddajesz i dostajesz rękę sąsiada. Pierwszy as daje 5 punktów, ale z dwoma masz tylko 3, a z trzema 1. Jednego bierz, dalsze zostaw.', pokaz: ['k62'] },
    { ruchy: [62, 9], log: false, wybrane: ['k39'], t: 'W każdym kolorze 5 punktów bierze najwyższa suma liczb. Bot ma na razie ♣, a ty zaczynasz ♥ siódemką. Nie walcz o wszystkie: dwa pewne kolory są lepsze niż cztery przegrane o włos.', pokaz: ['k39'] },
    { ruchy: [39, 51, 56, 42], log: false, wybrane: ['k29'], t: 'Figury liczą się parami: król z damą 5, król z waletem 4, dama z waletem 3. Figura bez pary to zero, więc K♦ weź wcześnie, a pod koniec już nie zaczynaj.', pokaz: ['k29'] },
    { ruchy: [29, 40, 54, 44, 27, 13, 43, 5, 30, 12], log: false, wybrane: ['k65'], t: 'Joker sam nic nie daje, ale później możesz dzięki niemu wyłożyć dwie karty naraz. Potem wraca na rękę, którą oddajesz. Dlatego bierz go wcześnie: w ostatniej turze jest już bezużyteczny.', pokaz: ['k65'] },
    { ruchy: [65, 14], log: false, t: 'Bot wziął ♥, ♣ i jednego asa: 20 do 12. Ciebie kosztował drugi as i samotny J♥. Gracie trzy rundy. We dwoje od drugiej tury znasz obie ręce, więc patrz, co oddajesz.' },
  ],
};
