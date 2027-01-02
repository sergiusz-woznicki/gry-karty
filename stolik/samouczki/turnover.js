// Turnover Bridge. Ziarno 1, jedno rozdanie (14:9); ruchy z rady bota.
export default {
  kroki: [
    { z: 1, t: 'Lewowa we dwoje bez licytacji. Przed tobą leży dwanaście odkrytych kart, a pod każdą jedna zakryta. Dwie tajne masz na ręce. Atu to zawsze ♠, a wygrywa ten, kto weźmie 14 z 26 lew.', pokaz: ['k55'] },
    { ruchy: [55, 57, 58, 59], log: false, wybrane: ['k52'], t: 'Zagrywasz odkrytą kartę albo tajną z ręki. Po lewie odsłania się to, co leżało pod spodem: pod 7♠ czekał K♦. Dlatego na początku zagrywaj karty, których ci nie żal, żeby szybko odkrywać.', ogolnie: ['7♠'], pokaz: ['k52'] },
    { ruchy: [52, 2, 46, 36, 34, 40, 62], log: false, wybrane: ['k56'], t: 'Do koloru trzeba dokładać, także z ręki. Na A♠ dajesz 8♠, a K♠ zostawiasz: po asie jest już najwyższym atutem. Bot nie ma już tajnych kart, więc wszystko, co ma, widać.', pokaz: ['k56'] },
    { ruchy: [56, 45, 35, 7, 12, 37, 44, 9, 8, 11, 6, 22, 29, 5, 3, 61, 50, 42, 38, 41, 23, 60, 53, 39, 21, 51, 18, 28, 30, 14, 13, 4, 54, 27, 20], log: false, t: 'Czternaście lew, gra idzie do pięciu wygranych rozdań. Typowy błąd to trzymać średnie karty na koniec: wystaw je, zanim bot odsłoni wyższe. Tajne zostaw na chwilę, gdy skończy ci się kolor.' },
  ],
};
