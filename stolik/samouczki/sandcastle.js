// Sandcastle Solitaire. c0, c1...: kolumny od lewej. Ruchy z rady bota (ziarno 1).
export default {
  start: { wariant: 'zwykly' },
  kroki: [
    { z: 1, t: 'Budujesz zamek z piasku, a przypływ go podmywa. Gra kończy się razem z talią. Wygrywasz, gdy odkrytych kart w zamku jest wtedy więcej niż odrzuconych. Co turę sam decydujesz, ile kart dobrać: od jednej do siedmiu.', pokaz: ['info:1', 'info:2', 'r:2'] },
    { ruchy: ['2'], t: 'Dobrałeś dwie i stoją dwie kolumny. Potem przyszedł przypływ: zabiera z talii połowę tylu kart, ile kolumn stoi, zaokrągloną w górę. Każda nowa kolumna kosztuje więc co turę, aż do końca gry.', pokaz: ['.plaza', 'info:2', 'info:3'] },
    { ruchy: ['3'], t: 'Następne trzy trzeba położyć wszystkie, po kolei: pierwszą na wybraną kolumnę, każdą następną na sąsiednią, w jedną stronę. Kolumna stoi, gdy nowa karta jest wyższa albo w tym samym kolorze.', pokaz: ['.wynik', 'c1'] },
    { ruchy: [{ c: 1 }, 'lewo'], t: '10♠ weszła na asa, 8♠ na siódemkę, a A♦ zaczął nową kolumnę z lewej. Nic się nie zawaliło. Znak ×2 mówi, ile odkrytych kart leży w kolumnie, i właśnie one liczą się na koniec.', pokaz: ['.plaza', 'info:1'] },
    { ruchy: ['3', { c: 0 }], t: 'Zostały 4♠ i 7♦. W prawo siódemka trafi na 10♠: jest niższa i w innym kolorze, więc zawali kolumnę. Nowe kolumny z lewej zachowałyby karty, ale każda kosztuje przy przypływie. Oba skutki widać na przyciskach.', pokaz: ['r:lewo', 'r:prawo'] },
    { ruchy: ['prawo'], t: 'Zawalona kolumna ▨: jej karty są zakryte i już się nie liczą. Nie płacisz jednak za nią przy przypływie, a położysz na nią każdą kartę. Zawalenie małej kolumny na początku gry to niewielka strata.', pokaz: ['.plaza .ruina', 'info:3'] },
    { ruchy: ['5'], t: 'Przed położeniem pierwszej karty możesz odwrócić całą kolejność. Tu warto: 5♦ pasuje na 6♦, A♠ na 4♠, a 10♣ wejdzie na zawaloną kolumnę. Zawsze sprawdź obie kolejności i każdą kolumnę na start.', pokaz: ['.wynik', 'r:odwroc'] },
    { ruchy: ['odwroc', { c: 0 }, 'prawo'], t: 'Pięć kart i nic się nie zawaliło. Niska karta na wierzchu, jak A♠, przyjmie potem prawie wszystko, a król już tylko swój kolor. Kończ więc kolumny nisko, gdy masz wybór.', pokaz: ['.plaza', 'info:1'] },
    { ruchy: ['6', 'odwroc', { c: 4 }, 'lewo', '7', 'odwroc', { c: 5 }, 'prawo', '4', { c: 6 }, 'prawo'], log: false, t: 'Koniec: 27 odkrytych, 22 odrzucone, więc zamek przetrwał. Typowy błąd: dobierać po jednej karcie. Każda tura to przypływ, więc zwykle lepiej mniej tur i po kilka kart naraz.', pokaz: ['info:1', 'info:2'] },
  ],
  warianty: [
    { z: 2, o: { wariant: 'ozdoby' }, ruchy: ['3', 'bez', '3', { c: 0 }, 'prawo', 'bez', '3', { c: 0 }, 'prawo', 'bez', '4', { c: 2 }, 'lewo'], log: false, t: 'Z ozdobami, trudniej: przed przypływem możesz położyć ozdobę na pasującą kolumnę. Kolumna jest wtedy gotowa i nic już na nią nie dołożysz. Do wygranej trzeba położyć wszystkie cztery, na kolumny, które razem mają co najmniej 16 odkrytych kart.', pokaz: ['k7', 'info:4'] },
  ],
};
