// Beleaguered Castle (solo). Zasady: gry/wybrane/solo-beleaguered-castle.txt. Silnik, solver i ekran: wspolne/otwarte.js.
import { pasjans } from '../wspolne/otwarte.js';
export default pasjans('zamek', {
  id: 'castle', nazwa: 'Beleaguered Castle', krotko: 'Solo: osiem kolumn wokół czterech asów, po jednej karcie, bez schowka', plik: 'wybrane/solo-beleaguered-castle.txt',
  wersja: 'pełne zasady. Podpowiedź szuka rozwiązania do końca (gdy zdąży). Rozdanie bez żadnego ruchu na start tasuje się od nowa. 120 ruchów bez nowej karty na bazie kończy rozdanie.',
});
