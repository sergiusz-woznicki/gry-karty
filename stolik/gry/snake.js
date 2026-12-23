// Black Snake (Scott Huntington, Femtitvå): dobierasz dwie karty albo kładziesz ciąg na wspólny tor, w górę albo w dół; figury zastępują liczby. Zasady: gry/wybrane/inne-black-snake.txt.
// s.tor[i]: { k: wierzch (zawsze liczba), pod: karty pod spodem }, s.rynek: trzy odkryte, s.dob: ile kart już dobrał w tej turze, s.zn[p]: karty z ręki p, które wszyscy widzieli, s.zi, s.nrT: ziarno i licznik tasowań
import { S, R, K, karta, karty, kart, pkt, ranga, usun, talia, ZNAK } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const TALIA = [...talia(1, 13)], fig = k => R(k) > 10, PKT = [0, 1, 3, 5, 7], N = { 2: ['Ty', 'Bot'], 3: ['Ty', 'Lewy', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'] }, nazwa = k => ranga(R(k)) + ZNAK[S(k)], krok = (r, d) => (r - 1 + d + 10) % 10 + 1;
export const zaIle = n => PKT[Math.min(4, n)];
/** Ciągi z ręki H na wierzch top: [{ k: karty po kolei }]. pelne: wszystkie zamienniki (te same liczby, figury), inaczej po jednym na kierunek, długość i liczbę figur najmniejszą z możliwych. */
export function ciagi(H, top, pelne) {
  const g = Array.from({ length: 11 }, () => []), F = H.filter(fig), o = [], byly = new Set(); for (const k of H) if (!fig(k)) g[R(k)].push(k);
  for (const d of [1, -1]) {
    if (!pelne) { let r = R(top), f = 0; const t = [], uz = Array(11).fill(0); while (t.length < H.length) { r = krok(r, d); if (uz[r] < g[r].length) { t.push(g[r][uz[r]++]); o.push({ k: t.slice() }); } else if (f < F.length) t.push(F[f++]); else break; } continue; }
    const t = []; const idz = r => { r = krok(r, d); if (t.length >= 7) return; for (const k of g[r]) if (!t.includes(k)) { t.push(k); const z = t.slice().sort((a, b) => a - b).join(); if (!byly.has(z)) { byly.add(z); o.push({ k: t.slice() }); } idz(r); t.pop(); } for (const k of F) if (!t.includes(k)) { t.push(k); idz(r); t.pop(); } }; idz(R(top));
  }
  return o;
}
function dopelnij(s) { if (s.talia.length) return true; const t = s.tor.flatMap(x => x.pod.splice(0)); if (!t.length) return false; s.talia = tasuj(t.sort((a, b) => a - b), los(s.zi + 7919 * ++s.nrT)); return true; }
const mozeDobrac = s => s.rynek.length > 0 || s.talia.length > 0 || s.tor.some(x => x.pod.length), nast = s => { s.dob = 0; s.tura = (s.tura + 1) % s.n; if (s.pkt.some(x => x >= s.cel) && (!s.kolejka || s.tura === s.zacz)) s.koniec = true; }, lista = (s, pelne) => { const p = s.tura, L = []; if (!s.dob) s.tor.forEach((x, t) => { for (const c of ciagi(s.rece[p], x.k, pelne)) L.push({ t, k: c.k }); }); if (mozeDobrac(s)) { for (const k of s.rynek) L.push({ r: k }); if (s.talia.length || s.tor.some(x => x.pod.length)) L.push('talia'); } if (!L.length) L.push('pas'); return L; };
// najlepszy ciąg z ręki na oko: punkty, a do trzech kart to, czego brakuje, żeby było cztery
const zapas = (s, H) => { let b = 0; for (const x of s.tor) for (const c of ciagi(H, x.k, false)) { const v = zaIle(c.k.length); if (v > b) b = v; } return b + H.filter(fig).length * .9 + H.length * .45; };
const G = {
  id: 'snake', nazwa: 'Black Snake', krotko: 'Tory z kart: dobierasz albo kładziesz ciąg na wspólny tor, a dłuższy daje dużo więcej. Czekać czy kłaść teraz? (w stronę Wsiąść do pociągu)', plik: 'wybrane/inne-black-snake.txt',
  wersja: 'z botami, 2-4 osoby. Kolejność kart w ciągu układa aplikacja.', jednostka: 'punkty',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['2', '2 osoby'], ['3', '3 osoby'], ['4', '4 osoby']] }, { id: 'do', nazwa: 'Do ilu', lista: [[30, 'do 30 (krótsza)'], [40, 'do 40']] }, { id: 'koniec', nazwa: 'Koniec', lista: [['kolejka', 'po równej liczbie tur'], ['od razu', 'od razu, gdy ktoś dojdzie (oryginał)']] }],
  mecz: (o, l) => ({ n: +o.osob, start: Math.floor(l() * +o.osob) }), nazwy: m => N[m.n],
  rozdaj(m, l) { const n = m.n, t = tasuj(TALIA.slice(), l), tor = []; while (tor.length < n) { const i = t.findIndex(k => !fig(k)); tor.push({ k: t.splice(i, 1)[0], pod: [] }); } return { n, cel: +m.o.do, tor, rece: Array.from({ length: n }, () => t.splice(0, 3)), rynek: t.splice(0, 3), talia: t, zn: Array.from({ length: n }, () => []), dob: 0, pas: 0, pkt: Array(n).fill(0), op: null, tura: (m.start + m.nr) % n, zacz: (m.start + m.nr) % n, kolejka: m.o.koniec !== 'od razu', zi: l() * 1e9 | 0, nrT: 0, pauza: 0, koniec: false }; },
  talia: () => TALIA.slice(), karty: s => [...s.rece.flat(), ...s.rynek, ...s.talia, ...s.tor.flatMap(x => [x.k, ...x.pod])],
  ruchy: s => s.koniec ? [] : lista(s, true),
  graj(s, r) {
    const p = s.tura; if (r === 'pas') { s.pas++; if (s.pas >= s.n) { s.koniec = true; return; } nast(s); return; } s.pas = 0;
    if (r === 'talia' || r.r !== undefined) { if (r === 'talia') { dopelnij(s); s.rece[p].push(s.talia.pop()); } else { usun(s.rynek, r.r); s.rece[p].push(r.r); s.zn[p].push(r.r); } while (s.rynek.length < 3 && dopelnij(s)) s.rynek.push(s.talia.pop()); if (++s.dob === 2 || !mozeDobrac(s)) nast(s); return; }
    const x = s.tor[r.t]; x.pod.push(x.k, ...r.k.slice(0, -1)); x.k = r.k[r.k.length - 1]; for (const k of r.k) { usun(s.rece[p], k); const i = s.zn[p].indexOf(k); if (i >= 0) s.zn[p].splice(i, 1); } s.pkt[p] += zaIle(r.k.length); while (s.rynek.length < 3 && dopelnij(s)) s.rynek.push(s.talia.pop()); nast(s);
  },
  wynik(s) { const w = s.pkt, naj = Math.max(...w); return { punkty: w.slice(), opis: `<strong>${w[0] === naj ? (w.filter(x => x === naj).length > 1 ? 'Remis' : 'Wygrana') : `Wygrywa ${N[s.n][w.indexOf(naj)]}`} ${w.join(' : ')}</strong>` }; },
  koniecMeczu(m) { if (!m.nr) return null; const p = m.punkty, naj = Math.max(...p), ja = p[0] === naj, remis = ja && p.filter(x => x === naj).length > 1; return { wygrana: remis ? null : ja, tekst: `${remis ? 'Remis' : ja ? 'Wygrana' : 'Przegrana'} ${p.join(' : ')}` }; },
  // ukryte: cudze ręce poza kartami wziętymi z odkrytych i kolejność talii
  losuj(s, ja, l) { const d = kopia(s), u = tasuj([...s.talia, ...s.rece.flatMap((h, p) => p === ja ? [] : h.filter(k => !s.zn[p].includes(k)))], l); for (let p = 0; p < s.n; p++) if (p !== ja) d.rece[p] = [...s.zn[p], ...u.splice(0, s.rece[p].length - s.zn[p].length)]; d.talia = u; d.zi = l() * 1e9 | 0; return d; },
  horyzont: 26, ocena(s) { const w = s.pkt.map((x, p) => x + (s.koniec ? 0 : zapas(s, s.rece[p]) * .55) + (s.koniec && x >= s.cel ? 8 : 0)), sm = w.reduce((a, b) => a + b, 0); return w.map(x => Math.tanh((x - (sm - x) / (s.n - 1)) / 16)); },
  szybki(s, L, l) { const p = s.tura, H = s.rece[p]; let b = null, bv = -99; for (const r of L) if (r.k) { const n = r.k.length, v = zaIle(n) - (n < 4 ? 0 : (n - 4) * .8) - r.k.filter(fig).length * .4 + (s.pkt[p] + zaIle(n) >= s.cel ? 50 : 0) + l() * .3; if (v > bv) { bv = v; b = r; } } if (b && (bv > 6 || l() < (bv > 4 ? .75 : bv > 2 ? .3 : .06) + (H.length > 8 ? .3 : 0))) return b;
    let d = null, dv = -99; const z0 = zapas(s, H); for (const r of L) { const v = r === 'talia' ? 1.6 + l() * .5 : r.r !== undefined ? zapas(s, [...H, r.r]) - z0 + l() * .5 : -98; if (v > dv) { dv = v; d = r; } } return d || b || L[0]; },
  kandydaci(s, L) { const o = L.filter(r => !r.k), c = L.filter(r => r.k).map(r => [r, zaIle(r.k.length) - (r.k.length > 4 ? (r.k.length - 4) * .8 : 0) - r.k.filter(fig).length * .4]).sort((a, b) => b[1] - a[1]).slice(0, 7).map(x => x[0]); return [...c, ...o]; },
  tokeny: (s, r) => typeof r === 'string' ? null : r.r !== undefined ? ['r' + r.r] : [...r.k.map(k => 'k' + k), 't' + r.t], etap: s => s.dob ? 'dob' : 'tura', bezPunktow: true, testM: 20,
  jawny: () => true, tytul: (m, s) => `do ${s.cel}`,
  etykieta: (s, r) => r === 'pas' ? 'Pas' : r === 'talia' ? 'Biorę z talii' : r.r !== undefined ? `Biorę ${nazwa(r.r)}` : `${r.k.map(nazwa).join(' ')} na ${nazwa(s.tor[r.t].k)}: ${zaIle(r.k.length)}`,
  opis: (s, r) => r === 'pas' ? 'pas' : r === 'talia' ? 'bierze z talii' : r.r !== undefined ? `bierze ${karta(r.r)}` : `${karty(r.k)} na ${karta(s.tor[r.t].k)}, ${pkt(zaIle(r.k.length))}`,
  potwierdz: (s, r) => G.etykieta(s, r),
  wyjasnij: s => ['W turze albo dobierasz dwie karty (odkryte, z talii albo po jednej), albo kładziesz ciąg na jeden z torów.', 'Ciąg zaczyna się o jeden wyżej albo niżej od wierzchu toru i idzie dalej w tę samą stronę. Kolor nie ma znaczenia. Po 10 jest as, przed asem 10.', 'Punkty: 1 karta 1, 2 karty 3, 3 karty 5, 4 i więcej 7.', 'Figury zastępują dowolną liczbę, ale nie mogą być ostatnią kartą ciągu.', 'Zaznacz karty i tor. Kolejność ułoży aplikacja.', s && s.kolejka ? `Gdy ktoś ma ${s.cel}, dokańczacie kolejkę, żeby każdy miał tyle samo tur. Wygrywa więcej punktów.` : `Kto pierwszy ma ${s ? s.cel : 30}, wygrywa od razu.`],
  widok(s, ja, U) {
    const g = {}; for (let p = 0; p < s.n; p++) g[p] = { info: `<b>${s.pkt[p]}</b> · ${kart(s.rece[p].length)}${p !== ja && s.zn[p].length && !s.koniec ? `<br><small>w tym ${karty(s.zn[p].slice().sort((a, b) => R(a) - R(b)))}</small>` : ''}` };
    const cel = (t, k) => U.cel(t, nazwa(k), `karta k${S(k)}`), H = s.rece[ja].slice().sort((a, b) => R(a) - R(b) || S(a) - S(b));
    return { info: [`talia ${s.talia.length}`], gracze: g, srodek: `<div class="wynik">tory</div><div class="karty">${s.tor.map((x, i) => cel('t' + i, x.k)).join('')}</div>${s.rynek.length ? `<div class="wynik">do wzięcia</div><div class="karty">${s.rynek.map(k => cel('r' + k, k)).join('')}</div>` : ''}`, reka: s.koniec ? '' : `<div class="karty">${H.map(k => cel('k' + k, k)).join('')}</div>`, pytanie: !U.gram ? '' : s.dob ? 'Weź drugą kartę.' : 'Dobierz dwie karty albo zaznacz ciąg i tor.' };
  },
};
G.bot = { ...G, bot: undefined, ruchy: s => s.koniec ? [] : lista(s, false) };
export default G;
