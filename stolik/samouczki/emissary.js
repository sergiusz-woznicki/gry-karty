// The Emissary. Karty: kolor * 16 + ranga (♣ 0, ♦ 1, ♥ 2, ♠ 3); R1: drugie królestwo z rzędu. Ruchy z rady bota (ziarna 7, 1 i 8).
export default {
  kroki: [
    { z: 7, t: 'Jesteś posłem i odwiedzasz osiem królestw. W każdym masz wygrać dokładnie tyle debat, ile pokazuje jego liczba, ani mniej, ani więcej. Sześć zdobytych królestw z ośmiu to wygrana gra.', pokaz: ['#srodek > .opis:last-child'] },
    { t: 'Przed wizytą widzisz swoją rękę i trzy pierwsze karty władcy. Wybierasz królestwo: liczba to cel, a kolor to atu. Masz trzy mocne dziesiątki, w tym pikową, i sporo kart do przegrywania, więc 3♠ pasuje najlepiej.', pokaz: ['.kolejka', 'r:R1'] },
    { ruchy: ['R1'], wybrane: ['k42'], t: 'Debata: pierwsza karta z kolejki to głos władcy, a ty odpowiadasz do koloru. Wygrywasz, gdy bijesz ją wyższą kartą tego koloru. 10♥ wygra z 5♥ na pewno. Kartą 3♥ byś przegrał, i czasem właśnie o to chodzi.', pokaz: ['.kolejka .biez', 'k42'] },
    { ruchy: [42, 19], t: 'Wygrana i przegrana: na 8♦ miałeś tylko 3♦. Z kolejki zawsze widać trzy karty naprzód, więc licz naprzód. Brakuje dwóch debat. Jedną da 10♠, bo na 7♠ musisz dołożyć swojego jedynego pika.', pokaz: ['info:1', '.kolejka'] },
    { ruchy: ['Q', 58], t: 'Pomaga doradca: dama, szpieg, odkryła całą kolejkę. Teraz wszystko widać: 4♥ pobijesz kartą 6♥ i to będzie trzecia debata. Resztę trzeba przegrać, więc na 6♠ oddaj 10♣, żeby później nie wygrała przypadkiem.', pokaz: ['.kolejka'] },
    { ruchy: [10, 38, 2, 6, 40, 35], log: false, t: 'Trzy debaty z trzech: królestwo zdobyte. Połowa sztuki to przegrywać na zawołanie. Wysokich kart pozbywaj się wtedy, gdy i tak nie mogą wygrać: gdy nie masz koloru władcy, a karta nie jest atu.', pokaz: ['info:1'] },
    { z: 1, ruchy: ['R4', 54, 51, 22, 35, 25, 56], log: false, wybrane: ['k42'], t: 'Inna wizyta, cel <b>6</b>, atu ♥. Nie masz trefla, a władca gra 6♣. Atu bije każdy inny kolor, więc dowolny kier wygra tę debatę. Gdy masz dużo atu, wybieraj królestwo z dużą liczbą.', pokaz: ['.kolejka .biez', 'k42'] },
    { z: 8, ruchy: ['R0', 'A'], t: 'As, błazen: ta debata liczy się na odwrót, więc słabe 8♦ przeciw 10♦ da wygraną. Król, kupiec, wymienia kartę z kolejką, a walet, przemytnik, z sakwą w ciemno. Każdy pomaga raz, a niewykorzystany zostaje na później.', pokaz: ['.kolejka', 'r:K'] },
    { t: 'Nieudane królestwo przepada, ale dwa jokery pozwalają je powtórzyć. Typowy błąd: wybierać liczbę, a nie patrzeć na atu i rękę. Dziewiątka jest solo najtrudniejsza. Zacznij z całą kolejką odkrytą.', pokaz: ['#srodek > .opis:last-child'] },
  ],
  start: { osob: '1', kolejka: '9' },
  warianty: [
    { z: 3, o: { osob: '2' }, ruchy: ['wyżej'], t: 'We dwoje na głos władcy odpowiada każdy i wystarczy, że wygra jedna karta. Królestwo wybieracie na zmianę, a drugi może tylko podpowiedzieć: wyżej albo niżej. Łatwo teraz o dużo debat, trudno o mało, więc dwójkę i trójkę zostaw na później.', pokaz: ['#srodek > .opis:last-child'] },
  ],
};
