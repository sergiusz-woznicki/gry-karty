// Skat oficerski. Ziarno 1, na lewy (bot gra 11 kier); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, t: 'Nie masz ręki, tylko osiem odkrytych kart, a pod każdą leży zakryta. Widzisz też osiem kart bota. Licytujecie, ile z 16 lew ktoś weźmie i w jakim atu, zanim odsłoni się druga połowa.', pokaz: ['r:8D'] },
    { ruchy: ['pas', '10H', '11D', '11H'], log: false, t: 'Bot ma cztery kiery, K♥ i A♣, więc 11 ♥ jest realne. Wyżej nie warto: lepiej spasować i bronić. Liczy się dokładność, a za każdą brakującą lewę dostaniesz cztery punkty.', pokaz: ['r:pas'] },
    { ruchy: ['pas', 57], log: false, wybrane: ['k56'], t: 'Do koloru dokładasz tylko z kart, które widać. 8♠ to twoja jedyna ♠, więc musi iść. Po lewie odsłania się karta pod nią i od razu możesz nią grać.', pokaz: ['k56'] },
    { ruchy: [56, 42, 39, 14, 8, 59, 62], log: false, t: 'Przed każdym ruchem sprawdź, co odsłonisz i komu. Gdy bot nie ma jakiegoś koloru na wierzchu, może przebić atutem, choć pod spodem ten kolor leży.' },
    { ruchy: [24, 30, 58, 55, 41, 27, 60, 13, 9, 10, 23, 44, 7, 12, 28, 11, 29, 43, 45, 40, 25, 26, 61, 46], log: false, t: 'Bot trafił dokładnie 11 lew: 22 punkty. Typowy błąd to trzymać asa z boku: zagraj go, zanim rywal odsłoni atu. W wersji na oczka zbiera się 61 ze 120, a walety są najwyższymi atutami, jak w Skacie.' },
  ],
};
