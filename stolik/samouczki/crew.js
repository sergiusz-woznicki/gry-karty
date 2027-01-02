// The Crew. Prosta drabina, ziarno 2 (misja wykonana); wariant za punkty: ziarno 1. Ruchy z rady bota.
export default {
  start: { misje: 'm' },
  kroki: [
    { z: 2, o: { misje: 'm' }, t: 'Lewowa, w której gracie razem. Każda misja ma zadania, a ktoś musi wziąć lewę ze wskazaną kartą. Tu trzeba wziąć 7♥. Jedno zadanie przepadło i cała drużyna zaczyna od nowa.' },
    { t: 'Jesteś dowódcą, bo masz J♠, więc wybierasz pierwszy. Masz 9♥ i samą 7♥, zatem bierzesz to zadanie. Walety to rakiety, czyli atu. Zwykłe karty są od asa, najniższego, do 9.', pokaz: ['r:Z0'] },
    { ruchy: ['Z0', 'melduj'], log: false, wybrane: ['k41'], t: 'O kartach nie wolno rozmawiać. Raz na misję możesz za to pokazać jedną kartę jako najwyższą, najniższą albo jedyną w kolorze. Pokazując 9♥, mówisz: kiery biorę ja.', pokaz: ['k41'] },
    { ruchy: [41, 'melduj', 8, 'melduj', 25, 'melduj', 57], log: false, wybrane: ['k39'], t: 'Partnerzy pokazali swoje karty i wiedzą, czego chcesz. Wychodzisz 7♥. Nikt nie ma jej czym pobić oprócz ósemki albo rakiety, a partnerzy dołożą nisko, jeśli mogą.', pokaz: ['k39'] },
    { ruchy: [39, 38, 37, 33], log: false, t: 'Misja wykonana. Następne mają więcej zadań i kolejność. Typowy błąd to grać, jakbyś był sam: patrz, kto czego potrzebuje, i oddawaj mu lewy. Zadania z dziewiątką bierz sam, z asem zostaw silniejszemu.' },
  ],
  warianty: [
    { z: 1, o: { misje: 'c5' }, t: 'Misje za punkty: zamiast drabiny jest cel, na przykład 2, a zadania są różne. Dokładnie jedna lewa, żadnej karty koloru, więcej lew niż inni. Tekst na ekranie mówi wszystko, nie trzeba się ich uczyć.' },
  ],
};
