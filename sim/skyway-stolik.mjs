// Skyway: jak często wygrywa podpowiedź Stolika: node sim/skyway-stolik.mjs partii prób ziarno cel (ograniczenie czasu: env MS)
import G, { ciagi, rada } from '../stolik/gry/skyway.js'; import { nowyMecz } from '../stolik/wspolne/stol.js'; import { los } from '../stolik/wspolne/los.js';
const [N = 50, PR = 30, Z = 1, cel = 5] = process.argv.slice(2).map(Number), KON = Date.now() + (+process.env.MS || 55000); let w = 0, n = 0, t = 0, sw = 0;
for (; n < N && Date.now() < KON; n++) { const s = G.rozdaj(nowyMecz(G, { cel }, Z * 1000 + n), los(Z * 1000 + n)); while (!s.koniec) { G.graj(s, rada(s, PR)); t++; } if (s.wygrana) { w++; sw += ciagi(s.g).reduce((a, b) => a + b, 0); } }
console.log(`wygrane ${w}/${n}, tur ${(t / n).toFixed(1)}, średni wynik wygranej ${(sw / Math.max(1, w)).toFixed(1)}`);
