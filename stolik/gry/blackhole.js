// Black Hole (solo). Zasady: gry/wybrane/solo-black-hole.txt. Silnik, solver i ekran: wspolne/otwarte.js.
import { pasjans } from '../wspolne/otwarte.js';
export default pasjans('dziura', {
  id: 'blackhole', nazwa: 'Black Hole', krotko: 'Solo: 51 kart po jednej do dziury, zawsze o jeden wyższa albo niższa', plik: 'wybrane/solo-black-hole.txt',
  wersja: 'pełne zasady. Podpowiedź szuka rozwiązania do końca (gdy zdąży). Rozdanie bez żadnego ruchu na start tasuje się od nowa.',
});
