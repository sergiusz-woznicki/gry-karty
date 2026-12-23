// FreeCell (solo). Zasady: gry/wybrane/solo-freecell.txt. Silnik, solver i ekran: wspolne/otwarte.js.
import { pasjans } from '../wspolne/otwarte.js';
export default pasjans('freecell', {
  id: 'freecell', nazwa: 'FreeCell', krotko: 'Solo: wszystko odkryte, cztery wolne pola jako schowek; prawie każde rozdanie da się ułożyć', plik: 'wybrane/solo-freecell.txt',
  wersja: 'pełne zasady. Podpowiedź szuka rozwiązania do końca (gdy zdąży). 120 ruchów bez nowej karty na bazie kończy rozdanie.',
  opcje: [{ id: 'pola', nazwa: 'Wolne pola', lista: [['4', '4'], ['6', '6 (z dzieckiem)'], ['3', '3 (trudniej)']] }],
});
