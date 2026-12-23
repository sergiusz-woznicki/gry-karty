// Bisley (solo). Zasady: gry/wybrane/solo-bisley.txt. Silnik, solver i ekran: wspolne/otwarte.js.
import { pasjans } from '../wspolne/otwarte.js';
export default pasjans('bisley', {
  id: 'bisley', nazwa: 'Bisley', krotko: 'Solo: bazy od asa w górę i od króla w dół, spotykają się w dowolnym miejscu', plik: 'wybrane/solo-bisley.txt',
  wersja: 'pełne zasady. Podpowiedź szuka rozwiązania do końca (gdy zdąży). 120 ruchów bez nowej karty na bazie kończy rozdanie.',
});
