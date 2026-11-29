// Zaklady o kolor: jak czesto dwa sposoby rozegrania koloru roznia sie wynikiem (na tym samym rozkladzie) i ktory wtedy wygrywa.
// Brakujace karty koloru rozdawane jak w brydzu (E i W po 13 z 26 kart spoza NS).
const N = 100000; let rnd = (() => { let x = 99; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; })();
function split(missing) { // ile z brakujacych ma W: kazda z 26 pozycji, 13 u W
  const pos = [...Array(26).keys()]; for (let i = 25; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pos[i], pos[j]] = [pos[j], pos[i]]; }
  const W = [], E = []; missing.forEach((c, i) => (pos[i] < 13 ? W : E).push(c)); return { W, E };
}
// przyklady: N A D 10 5 naprzeciw S 7 4 3 (brak K W 9 8 6 2): cel 2 lewy. Sposob A: impas dama (od S do D), potem as. Sposob B: podwojny impas (najpierw 10, potem D).
const ex = [
  { nm: 'A D 10 5 / 7 4 3, cel 2 lewy: impas dama vs podwojny impas', miss: ['K', 'W', 9, 8, 6, 2],
    A: ({ W }) => W.includes('K') || (W.length === 0) ? 1 : 0 || 0, B: ({ W }) => W.includes('K') || W.includes('W') ? 1 : 0 },
  { nm: 'A K W 10 2 / 5 4 3, cel 5 lew: z gory (spadnie dama) vs impas', miss: ['D', 9, 8, 7, 6, 'x'].slice(0, 5).concat([]).length ? ['D', 9, 8, 7, 6] : [],
    A: ({ W, E }) => (W.includes('D') && W.length <= 2) || (E.includes('D') && E.length <= 2) ? 1 : 0, B: ({ W, E }) => W.includes('D') && W.length <= 3 ? 1 : 0 },
];
for (const e of ex) { let a = 0, b = 0, aOnly = 0, bOnly = 0; for (let i = 0; i < N; i++) { const L = split(e.miss); const x = e.A(L), y = e.B(L); a += x; b += y; if (x && !y) aOnly++; if (y && !x) bOnly++; }
  console.log(e.nm); console.log('  A', (100 * a / N).toFixed(0) + '%', ' B', (100 * b / N).toFixed(0) + '%', ' rozne wyniki w', (100 * (aOnly + bOnly) / N).toFixed(0) + '% rozkladow; wtedy wygrywa A', (100 * aOnly / (aOnly + bOnly)).toFixed(0) + '%'); }
