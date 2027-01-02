// Oh Hell. Ziarno 1, pierwsze rozdanie (pudło 2 z 3); ruchy z rady bota.
export default {
  start: { ciag: '5' },
  kroki: [
    { z: 1, ruchy: ['3'], t: 'Przed każdym rozdaniem mówisz, ile dokładnie lew weźmiesz. Atu to ♦. K♦ i Q♦ to prawie pewne lewy, K♠ możliwa, więc 3. Ostatni nie może wyrównać sumy, dlatego ktoś zawsze spudłuje.', pokaz: ['r:3'] },
    { ruchy: ['3', '2', '1', 30], log: false, wybrane: ['k28'], t: 'Dokładasz do koloru, bierze najwyższa karta albo atu. Na A♦ dajesz Q♦ i zostawiasz K♦, bo po asie będzie już najwyższy. Gdy zapowiedzi jest mniej niż lew, inni będą ci wciskać nadmiar.', pokaz: ['k28'] },
    { ruchy: [28, 27, 26, 44, 39, 43, 46, 21, 20, 29, 19], log: false, t: 'K♦ wziął, masz 1 z 3. Od tej chwili licz, ile brakuje tobie i ile innym. Kto już ma swoje, pozbywa się wysokich kart, a kto nie ma, walczy.' },
    { ruchy: [37, 42, 38, 45, 58, 61, 51, 56, 55, 60, 14, 50, 41, 35, 22, 8, 4, 12, 13, 9, 5, 3, 7, 52, 11, 54, 10, 6], log: false, t: 'Dwie lewy z trzech, czyli zero. Trafienie daje 10 punktów i liczbę lew. Typowy błąd to liczyć „może”: przy wielu graczach niską zapowiedź łatwiej upilnować. Na początek wybierz krótką grę od 1 do 5 kart.' },
  ],
};
