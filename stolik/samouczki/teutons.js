// Teutons. Ziarno 1 we dwoje, jedno rozdanie (47:38); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, ruchy: ['talia', 25], wybrane: ['k9'], t: 'Zbierasz na ręce liczby i figury w tym samym kolorze. W każdym kolorze suma liczb mnoży się przez liczbę figur. W turze bierzesz kartę i jedną odkładasz. 9♣ pasuje do twoich A♣ i 7♣.', pokaz: ['k9'] },
    { ruchy: [9], wybrane: ['k43'], t: 'Każda figura działa, gdy ją bierzesz i gdy ją odkładasz. Walet wymienia jedną kartę w puli na nową z talii. J♥ nie ma u ciebie ani jednej liczby w kolorze, więc może odejść.', pokaz: ['k43'] },
    { ruchy: [43, 25, 43, 11, 60, 57, 7], log: false, wybrane: ['k60'], t: 'Dama każe każdemu oddać jedną kartę, więc bierz ją, gdy masz coś zbędnego. Q♠ to druga figura do 10♠ i 9♠: z 19 punktów razy 1 robi się 19 razy 2.', pokaz: ['k60'] },
    { ruchy: [60, 30, 7], log: false, wybrane: ['k14'], t: 'As daje jeszcze jedną turę, a jest też figurą. Możesz go odłożyć, a w dodatkowej turze wziąć co innego. Drugi as w tej samej turze nic już nie dodaje.', pokaz: ['k14'] },
    { ruchy: [14, 55, 7, 42, 45, 'g0', 'pod0', 45, 14, 45, 'g1'], log: false, wybrane: [], t: 'Król zabiera rywalowi losową kartę, tu Q♥, i kładzie ją w puli. Połóż ją na innej albo pod inną. Rywal bierze w zamian inną wolną kartę. Przykrytych nikt nie weźmie.', pokaz: ['r:na3'] },
    { ruchy: ['na3', 55, 'talia'], log: false, wybrane: ['k24'], t: 'Szósta karta w puli kończy rozdanie. Pula rośnie, gdy dobierasz z talii, a nie rośnie, gdy bierzesz z puli. Prowadzisz, więc dobrałeś z talii i odkładasz 8♦ na koniec.', pokaz: ['k24'] },
    { ruchy: [24], log: false, t: '47 : 38. Gra toczy się do trzech wygranych rozdań. Typowy błąd to zbierać trzy albo cztery kolory. Dwie figury i dwie wysokie liczby jednego koloru zwykle wystarczą, a kolor bez figury to zero.' },
  ],
};
