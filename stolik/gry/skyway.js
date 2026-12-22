// Skyway (Wil Wu), solo: siatka 3x3 ze stosów do trzech kart, w każdym kolorze rosnący ciąg po sąsiednich polach. Zasady: gry/wybrane/solo-skyway.txt, sim/skyway.mjs.
import { S, R, talia, karta, kolor, ranga } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
// pola 0-8 rzędami po 3; g[i]: stos od spodu do wierzchu; rynek: trzy stosiki od spodu (2, 2, 1 karta)
const TALIA = talia(1, 10), POLA = [0, 1, 2, 3, 4, 5, 6, 7, 8], SAS = POLA.map(i => POLA.map(j => Math.abs(i % 3 - j % 3) + Math.abs((i / 3 | 0) - (j / 3 | 0)) === 1)), poz = new Int8Array(64), dl = new Int8Array(64), po = new Int8Array(64);
/** Długości najdłuższych ciągów w kolorach 0-3: karty rosną, każda następna na polu obok poprzedniej. */
export function ciagi(g) { poz.fill(-1); for (const i of POLA) for (const k of g[i]) poz[k] = i; const w = [0, 0, 0, 0]; for (let c = 0; c < 4; c++) for (let r = 1; r < 11; r++) { const k = c * 16 + r, p = poz[k]; dl[k] = 0; po[k] = 0; if (p < 0) continue; for (let q = c * 16 + 1; q < k; q++) if (dl[q] > dl[k] && SAS[p][poz[q]]) { dl[k] = dl[q]; po[k] = q; } if (++dl[k] > w[c]) w[c] = dl[k]; } return w; }
/** Karty jednego z najdłuższych ciągów w każdym kolorze, od najniższej. */
export function drogi(g) { const w = ciagi(g); return w.map((n, c) => { const L = []; if (n) for (let k = TALIA.find(x => S(x) === c && dl[x] === n); k; k = po[k]) L.unshift(k); return L; }); }
export const poloz = (g, st, i) => { const h = g.slice(); h[i] = [...g[i], ...st].slice(-3); return h; };
const cel = s => s.o.cel || 5, ostatni = s => s.r > 3 || (s.r === 3 && !s.talia.length), RUCHY = [0, 1, 2].flatMap(a => POLA.map(i => ({ a, i })));
// tasowanie odrzuconych idzie z ziarna rozdania, żeby cofanie i historia dawały to samo
function rynek(s) { const m = []; while (m.length < 5) { if (!s.talia.length) { s.r++; s.talia = tasuj(s.odl.sort((a, b) => a - b), los(s.zi + s.r)); s.odl = []; } m.push(s.talia.pop()); } s.m = [[m[0], m[3]], [m[1], m[4]], [m[2]]]; }
function graj(s, { a, i }) { s.odl.push(...[...s.g[i], ...s.m[a]].slice(0, -3)); s.m.forEach((x, j) => { if (j !== a) s.odl.push(...x); }); s.g = poloz(s.g, s.m[a], i); s.m = []; if (ostatni(s)) { s.koniec = true; s.wygrana = ciagi(s.g).every(x => x >= cel(s)); } else rynek(s); }
const brak = s => ciagi(s.g).reduce((a, x) => a + Math.max(0, cel(s) - x), 0), suma = g => ciagi(g).reduce((a, x) => a + x, 0);
// podpowiedź: dziesięć najlepszych na oko ustawień sprawdzonych dogrywkami z potasowaną talią
const oko = (g, C) => { const w = ciagi(g); let v = .5 * Math.min(...w); for (const x of w) v += Math.min(x, C) + .15 * Math.max(0, x - C); return v; };
const naj = (s, l) => { let b, v = -1; for (const m of RUCHY) { const x = oko(poloz(s.g, s.m[m.a], m.i), cel(s)) + l() * .1; if (x > v) { v = x; b = m; } } return b; }, lekki = s => ({ o: s.o, g: s.g, m: s.m, talia: s.talia.slice(), odl: s.odl.slice(), r: s.r, zi: s.zi, koniec: false, wygrana: false });
export function rada(s, PR = 30) { const l = los([...s.g, ...s.m].flat().reduce((a, k) => a * 31 + k | 0, s.talia.length)), L = RUCHY.map(m => ({ m, o: oko(poloz(s.g, s.m[m.a], m.i), cel(s)), v: 0 })).sort((a, b) => b.o - a.o).slice(0, 10); if (ostatni(s)) return L[0].m;
  for (let q = 0; q < PR; q++) { const d = lekki(s); tasuj(d.talia.sort((a, b) => a - b), l); d.zi = l() * 1e9 | 0; for (const x of L) { const e = lekki(d); graj(e, x.m); while (!e.koniec) graj(e, naj(e, l)); x.v += (e.wygrana ? 5 : 0) + oko(e.g, cel(e)) * .2; } } return L.reduce((a, b) => b.v > a.v ? b : a).m; }
const GDZIE = ['lewy górny róg', 'góra, środek', 'prawy górny róg', 'środek, lewa strona', 'sam środek', 'środek, prawa strona', 'lewy dolny róg', 'dół, środek', 'prawy dolny róg'];
// co zmieni w ciągach stosik a na polu i
const zmiana = (s, a, i) => { const x = ciagi(s.g), y = ciagi(poloz(s.g, s.m[a], i)); return [3, 2, 1, 0].filter(c => x[c] !== y[c]).map(c => `${kolor(c)}${y[c] > x[c] ? '+' : '−'}${Math.abs(y[c] - x[c])}`).join(' ') || 'bez zmian'; };
const G = {
  id: 'skyway', nazwa: 'Skyway', krotko: 'Węzeł drogowy na dziewięciu polach: w każdym kolorze zbuduj drogę z rosnących kart', plik: 'wybrane/solo-skyway.txt',
  wersja: 'pełne zasady. Aplikacja sama znajduje najdłuższe ciągi, a po wybraniu stosika pokazuje na każdym polu, jak się zmienią.',
  opcje: [{ id: 'cel', nazwa: 'Cel', lista: [[5, 'drogi po 5 kart'], [6, 'drogi po 6 kart (trudne)']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const s = { n: 1, o: m.o, talia: tasuj(TALIA.slice(), l), zi: l() * 1e9 | 0, odl: [], g: POLA.map(() => []), m: [], r: 1, tura: 0, pauza: 0, koniec: false, wygrana: false }; rynek(s); return s; },
  ruchy: s => s.koniec ? [] : RUCHY.map(m => ({ ...m })), graj,
  wynik(s) { const b = brak(s), n = suma(s.g); return { punkty: [s.wygrana ? n - 4 * cel(s) : -b], opis: s.wygrana ? '<strong>Wygrana</strong>: wszystkie cztery drogi gotowe' : '<strong>Koniec</strong>: nie wszystkie drogi są gotowe' }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] >= 0, tekst: m.punkty[0] >= 0 ? `Wynik: ${m.punkty[0] + 4 * (m.o.cel || 5)}` : `Zabrakło kart: ${-m.punkty[0]}` } : null,
  losuj(s, kto, l) { const d = kopia(s); tasuj(d.talia, l); d.zi = l() * 1e9 | 0; return d; }, rada: s => rada(s), ocena: s => [s.wygrana ? 10 + suma(s.g) : -brak(s)], szybki: (s, L, l) => { const b = naj(s, l); return L.find(m => m.a === b.a && m.i === b.i); },
  tokeny: (s, m) => ['m' + m.a, 'c' + m.i], etykieta: (s, m) => `${s.m[m.a].map(karta).join(' ')} na pole: ${GDZIE[m.i]}`, opis: (s, m) => G.etykieta(s, m),
  bezPunktow: true, bezDziennika: true, jednostka: 'karty ponad plan albo brakujące (minus)', testM: 6,
  widok(s, ja, U) {
    const D = drogi(s.g), w = new Set(D.flat()), zm = U.zazn.find(t => t[0] === 'm'), zc = U.zazn.find(t => t[0] === 'c'), stos = (T, n) => Array.from({ length: n }, (_, j) => T[n - 1 - j]).map(k => k ? `<span class="${w.has(k) ? 'droga' : 'luz'}">${karta(k)}</span>` : '<span>&nbsp;</span>').join('');
    return { info: [`przejście <b>${Math.min(s.r, 3)}</b> z 3`, `w talii <b>${s.talia.length}</b>`, ...(!s.koniec && ostatni(s) ? ['<b>ostatni ruch</b>'] : [])],
      srodek: `<div class="sky">${POLA.map(i => U.cel('c' + i, `${stos(s.g[i], 3)}<em>${zm && !s.koniec ? zmiana(s, +zm[1], i) : '&nbsp;'}</em>`, 'pole')).join('')}</div><div class="skyd">${[3, 2, 1, 0].map(c => `<div>${kolor(c)} <b>${D[c].length}</b>${D[c].length >= cel(s) ? ' ✓' : ''}: ${D[c].map(k => ranga(R(k))).join(' ') || '–'}</div>`).join('')}</div>${s.koniec ? '' : `<div class="sky rynek">${s.m.map((T, a) => U.cel('m' + a, `${stos(T, 2)}<em>${zc ? zmiana(s, a, +zc[1]) : '&nbsp;'}</em>`, 'pole')).join('')}</div>`}`, reka: '',
      pytanie: s.koniec ? '' : zm ? 'Na które pole?' : zc ? 'Który stosik tu położyć?' : 'Wybierz jeden z trzech stosików na dole.' }; },
  wyjasnij(s) { const L = s && !s.koniec ? [3, 2, 1, 0].map(c => `${kolor(c)} ${s.talia.filter(k => S(k) === c).map(R).sort((a, b) => a - b).map(ranga).join(' ') || '–'}`).join(', &nbsp;') : ''; return [`Cel: w każdym z czterech kolorów droga z co najmniej ${s && cel(s) === 6 ? 'sześciu' : 'pięciu'} kart, które rosną. Mogą być dziury (2 4 5 9 10). As to 1.`, 'Następna karta drogi musi leżeć na polu obok poprzedniej: w bok albo w pionie, nie po skosie i nie na tym samym polu. Droga może wracać na pola, na których już była. Wysokość karty w stosie nic nie znaczy.', 'Na polu mieszczą się trzy karty. Wierzch jest u góry; gdy dokładasz, nadmiar wypada od spodu.', 'Karty w ramce tworzą najdłuższe teraz drogi, wypisane pod planszą. Po wybraniu stosika na każdym polu widać, o ile drogi się wydłużą albo skrócą.', 'Niewybrane stosiki i karty, które wypadły, wracają po przetasowaniu. Talię przechodzisz trzy razy.', ...(L ? [`Zostało w talii: ${L}.`] : [])]; },
  karty: s => [...s.talia, ...s.odl, ...s.g.flat(), ...s.m.flat()], talia: TALIA,
};
export default G;
