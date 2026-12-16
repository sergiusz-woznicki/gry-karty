// Lampart: wersja pierwotna i poprawiona, ile znaczy dobra gra, które karty i ruchy żyją. node sim/lampart.mjs [par] [prób bota]
import G, { W, wartosc } from '../stolik/gry/lampart.js'; import { los } from '../stolik/wspolne/los.js'; import { mysl } from '../stolik/wspolne/bot.js'; import { nowyMecz } from '../stolik/wspolne/stol.js'; import { R } from '../stolik/wspolne/karty.js';
const N = +process.argv[2] || 400, PROB = +process.argv[3] || 800, l = los(9), szybki = (s, L) => G.szybki(s, L, l), mocny = s => mysl(G, s, { prob: PROB, ms: 1e9, los: l }).r;
// poczatkujacy: buduje tylko swój kwadrat, nie przeszkadza, kończy od razu, gdy wolno
const prosty = (s, L) => { if (L[0] === 'koniec') return 'koniec'; const w = L.filter(x => x.q === s.tura || (x.o && L.every(y => y.o || y.q !== s.tura))); return G.szybki(s, w.length ? w : L, l); };
function pary(nazwa, A, B, n, wersja) { // te same karty, zamienione miejsca
  let w = 0, r = 0, d = 0, k2 = 0, ruchow = 0, konc = 0, konw = 0, zacz = 0; const typ = {}, wart = [];
  for (let i = 0; i < 2 * n; i++) { const m = nowyMecz(G, { wersja, partia: '4' }, i >> 1); m.start = i >> 1 & 1; const s = G.rozdaj(m, los(i >> 1)), a = i & 1, pierwszy = s.tura;
    while (!s.koniec) { const x = (s.tura === a ? A : B)(s, G.ruchy(s)), t = x === 'koniec' ? 'koniec' : x.o ? `zrzut ${R(x.k) > 10 ? 'figury' : 'liczby'}` : `${R(x.k) > 10 && R(x.k) < 14 ? 'WDK'[R(x.k) - 11] : R(x.k) === 10 ? '10' : 'A-9'} ${x.q === s.tura ? 'u siebie' : 'u przeciwnika'}`; typ[t] = (typ[t] || 0) + 1; G.graj(s, x); }
    const q = G.wynik(s).punkty, x = q[a] - q[1 - a]; w += x > 0; r += x === 0; d += x; k2 += x * x; ruchow += s.ruch; zacz += q[pierwszy] > q[1 - pierwszy]; if (s.konczy !== null) { konc++; konw += q[s.konczy] > q[1 - s.konczy]; wart.push(wartosc(s.kw[s.konczy], s.kol)); } }
  const T = 2 * n, sr = d / T; console.log(`${wersja} ${nazwa}: wygrywa ${(100 * w / T).toFixed(0)}%, remis ${(100 * r / T).toFixed(0)}%, różnica ${sr.toFixed(1)} ± ${Math.sqrt((k2 / T - sr * sr) / T).toFixed(1)}; ruchów ${(ruchow / T).toFixed(0)}, ktoś kończy ${(100 * konc / T).toFixed(0)}% (kończący wygrywa ${(100 * konw / konc).toFixed(0)}%, kwadrat śr. ${(wart.reduce((x, y) => x + y, 0) / wart.length).toFixed(1)}), zaczynający wygrywa ${(100 * zacz / T).toFixed(0)}%`);
  return Object.entries(typ).map(([k, v]) => `${k} ${(v / T).toFixed(1)}`).sort().join(', ');
}
for (const v of ['nowa', 'stara']) { console.log('   na rozdanie:', pary('szybki : szybki', szybki, szybki, N, v)); pary('szybki : prosty (nie przeszkadza)', szybki, prosty, N, v); }
for (const v of ['nowa', 'stara']) pary(`mocny (${PROB}) : szybki`, mocny, szybki, Math.ceil(N / 10), v);
pary(`mocny (${PROB}) : prosty`, mocny, prosty, Math.ceil(N / 20), 'nowa');
