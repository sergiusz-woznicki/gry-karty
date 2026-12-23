// Stary samotnik (Lech Pijanowski, solo): dziesięć rzędów po pięć kart i dwie pomocnicze, wszystko odkryte. Zbierasz całe kolory, 13 kart po kolei, od dowolnej. Zasady: gry/wybrane/solo-stary-samotnik.txt.
// s.k: 12 rzędów (0-9 rzędy, 10-11 pomocnicze, na puste pomocnicze nic nie kładziesz), wierzch na końcu; s.baza: usunięte kolory; ruch: { k, d: 'c' + rząd }
import { S, R, karta, kart, talia } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const RZ = 10, BEZ = 200, gora = c => c[c.length - 1];
/** Sąsiednie w kolorze, na okrągło: dwójka obok asa, as obok króla. */
export const obok = (a, b) => { if (S(a) !== S(b)) return false; const d = Math.abs(R(a) - R(b)); return d === 1 || d === 12; };
/** Ile wierzchnich kart rzędu leży po kolei. */
export const ciag = c => { let n = c.length ? 1 : 0; while (n && n < c.length && obok(c[c.length - n], c[c.length - n - 1])) n++; return n; };
/** Ruchy: { k, d } przenosi po jednej wszystkie karty od wierzchu do k włącznie (muszą leżeć po kolei), więc ciąg się odwraca. */
export function ruchyO(s, solver) { const L = [], C = s.k, puste = []; for (let i = 0; i < RZ; i++) if (!C[i].length) puste.push(i); const P = solver ? puste.slice(0, 1) : puste;
  for (let i = 0; i < C.length; i++) { const c = C[i], n = ciag(c); if (!n) continue; const k = gora(c); for (let j = 0; j < C.length; j++) if (j !== i && C[j].length && obok(k, gora(C[j]))) for (let a = 1; a <= n; a++) L.push({ k: c[c.length - a], d: 'c' + j }); for (let a = 1; a <= n; a++) if (a > 1 || c.length > 1 || i >= RZ) for (const j of P) L.push({ k: c[c.length - a], d: 'c' + j }); }
  return L; }
/** Ruch na kopii (rzędy bez zmian są wspólne); pełny kolor schodzi od razu. */
export function po(s, m) { const j = +m.d.slice(1), i = s.k.findIndex(c => c.includes(m.k)), k = s.k.slice(), z = k[i].slice(), t = z.splice(z.indexOf(m.k)).reverse(); let c = [...k[j], ...t], baza = s.baza; const n = ciag(c); if (n >= 13) { const x = c.length - n, zdj = c.splice(x, 13); baza = [...baza, ...zdj]; } k[i] = z; k[j] = c; return { k, baza }; }
const klucz = s => { const f = t => t.map(c => String.fromCharCode(...c.map(k => k + 33))).sort().join('|'); return f(s.k.slice(0, RZ)) + '/' + f(s.k.slice(RZ)); };
// mniej = bliżej końca: ile kart nie leży jeszcze przy sąsiedniej, minus wolne miejsca
export const W = { luz: 4, puste: 5, krok: 3, lepkie: 1 };
function ocen(s) { let v = 0; const C = s.k; for (let i = 0; i < C.length; i++) { const c = C[i]; if (!c.length) { if (i < RZ) v -= W.puste; continue; } for (let j = 1; j < c.length; j++) if (!obok(c[j], c[j - 1])) v += W.luz + W.lepkie * (c.length - j > 1 ? 1 : 0); v += 1; } return v * 1; }
/** Szukanie od najlepszych stanów: droga do wygranej, false: na pewno się nie da, null: nie zdążyło. */
export function droga(s0, LIM = 60000) {
  const seen = new Set([klucz(s0)]), Q = []; let ile = 0; const wloz = (x, f) => { const i = Math.max(0, Math.round((f + 60) * 2)); (Q[i] || (Q[i] = [])).push(x); ile++; }; wloz({ s: s0, m: null, p: null, g: 0 }, ocen(s0)); let n = 0, a = 0;
  while (ile) { a = 0; while (!Q[a] || !Q[a].length) a++; const x = Q[a].pop(); ile--; if (++n > LIM) return null;
    for (const m of ruchyO(x.s, true)) { const d = po(x.s, m), y = { s: d, m, p: x, g: x.g + 1 }; if (d.baza.length === 52) { const w = []; for (let z = y; z.m; z = z.p) w.push(z.m); return w.reverse(); } const q = klucz(d); if (seen.has(q)) continue; seen.add(q); wloz(y, ocen(d) + W.krok * y.g); } }
  return false; }
const nowe = l => { const t = tasuj(talia(1, 13), l); return Array.from({ length: 12 }, (_, i) => t.splice(0, i < RZ ? 5 : 1)); };
export { nowe, BEZ };
// podpowiedź: cała droga zapamiętana, żeby kolejne nie skakały między różnymi rozwiązaniami
const DROGA = new Map(); function rozwiaz(s) { const k = klucz(s); if (DROGA.has(k)) return DROGA.get(k); const p = droga(s); if (DROGA.size > 5000) DROGA.clear(); if (!p) { DROGA.set(k, p); return p; } let x = s; for (const m of p) { DROGA.set(klucz(x), m); x = po(x, m); } return p[0]; }
// ten sam układ, ale rzędy w innej kolejności: ruch z pamięci wskazuje inny rząd, więc szukamy ruchu tej samej karty z tym samym skutkiem
const rada = s => { const m = rozwiaz(s); if (!m) return null; const L = ruchyO(s); if (L.some(x => x.k === m.k && x.d === m.d)) { const d = droga(po(s, m)); if (d) return m; } const p = droga(s); return p && p.length ? p[0] : null; };
const nazwaD = (s, m) => { const c = s.k[+m.d.slice(1)]; return c.length ? `na ${karta(gora(c))}` : 'na wolne miejsce'; };
const G = {
  id: 'samotnik', nazwa: 'Stary samotnik', krotko: 'Solo: wszystko odkryte, zbierasz całe kolory w górę albo w dół, na okrągło. Wszystko zależy od pierwszego wolnego miejsca', plik: 'wybrane/solo-stary-samotnik.txt',
  wersja: 'pełne zasady. Pełny kolor schodzi sam. Podpowiedź zna rozwiązanie do końca i mówi, gdy pasjans już nie wyjdzie. 200 ruchów bez zebranego koloru kończy rozdanie.',
  opcje: [{ id: 'roz', nazwa: 'Rozdania', lista: [['tak', 'tylko takie, które wychodzą'], ['nie', 'dowolne (wychodzi 27 na 100)']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { for (;;) { const s = { n: 1, k: nowe(l), baza: [], tura: 0, pauza: 0, koniec: false, wygrana: false, ost: null, bez: 0 }; if (m.o.roz === 'nie' ? ruchyO(s).length : droga(s)) return s; } },
  ruchy: s => s.koniec ? [] : ruchyO(s),
  graj(s, m) { const b = s.baza.length, x = po(s, m); s.k = x.k; s.baza = x.baza; s.ost = m; s.bez = s.baza.length > b ? 0 : s.bez + 1; if (s.baza.length === 52) s.koniec = s.wygrana = true; else if (s.bez >= BEZ || !ruchyO(s).length) s.koniec = true; },
  wynik(s) { const z = 52 - s.baza.length; return { punkty: [-z], opis: s.wygrana ? '<strong>Wygrana</strong>' : `<strong>Koniec</strong>: ${s.bez >= BEZ ? `${BEZ} ruchów bez zebranego koloru` : 'brak ruchów'}, zostało ${kart(z)}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] === 0, tekst: m.punkty[0] === 0 ? 'Wygrana' : `Zostało ${kart(-m.punkty[0])}` } : null,
  losuj: s => kopia(s), jawna: true, rada, ocena: s => [s.wygrana ? 100 : s.baza.length - ocen(s) / 10], horyzont: 60,
  szybki(s, L, l) { let b = L[0], bv = 1e9; for (const m of L) { const v = ocen(po(s, m)) + l() * 6; if (v < bv) { bv = v; b = m; } } return b; },
  martwe: s => rozwiaz(s) === false ? 'Najlepiej <b>cofnij</b>: z tego miejsca pasjans już nie wyjdzie.' : null,
  tokeny: (s, m) => ['k' + m.k, m.d], etykieta: (s, m) => { const c = s.k.find(x => x.includes(m.k)), t = c.slice(c.indexOf(m.k)).reverse(); return `${t.map(karta).join(' ')} ${nazwaD(s, m)}`; }, opis: (s, m) => G.etykieta(s, m),
  etap: () => 'gra', bezPunktow: true, bezDziennika: true, jednostka: 'karty, które zostały (minus)', testM: 6,
  widok(s, ja, U) {
    const L = U.gram ? ruchyO(s) : [], src = new Set(L.map(m => m.k)), dst = new Set(L.map(m => m.d));
    const rz = (c, i) => `<div class="otk">${c.map((k, j) => j >= c.length - ciag(c) && src.has(k) ? U.kz(k) : `<span class="karta odk">${karta(k)}</span>`).join('')}${dst.has('c' + i) ? U.cel('c' + i, '<small>' + (c.length ? '◀' : 'wolne') + '</small>', 'dol') : c.length || i >= RZ ? '' : '<span class="karta pusta">·</span>'}</div>`;
    const pom = s.k.slice(RZ).map((c, i) => c.length ? rz(c, RZ + i) : '').join('');
    return { info: [`zebrane <b>${s.baza.length}</b>`, `zostało <b>${52 - s.baza.length}</b>`, ...(s.bez >= 120 ? [`bez zebranego koloru <b>${s.bez}</b>/${BEZ}`] : [])], srodek: `<div class="otr">${s.k.slice(0, RZ).map(rz).join('')}${pom ? `<div class="opis">pomocnicze</div>${pom}` : ''}</div>`,
      pytanie: s.koniec ? '' : 'Kliknij kartę z prawego końca (albo pierwszą z ciągu), potem miejsce: ◀ albo wolny rząd.' };
  },
  wyjasnij(s) { const w = ['Przekładasz karty z prawego końca rzędów, po jednej, na kartę <b>tego samego koloru</b> o jeden wyższą albo niższą. As leży między królem a dwójką.', 'Na wolny rząd kładziesz dowolną kartę. Miejsca po kartach pomocniczych zostają puste.', 'Karty leżące po kolei przeniesiesz jednym ruchem: kliknij najgłębszą z nich. To to samo, co przekładanie po jednej, więc ciąg się odwraca.', 'Trzynaście kart koloru po kolei, od dowolnej, schodzi ze stołu. Wygrywasz, gdy zejdą wszystkie cztery kolory.']; if (s && !s.koniec) { const d = droga(s); w.push(d ? 'Z tego miejsca pasjans <b>jeszcze wychodzi</b>.' : d === false ? 'Z tego miejsca pasjans <b>już nie wyjdzie</b>. Cofnij parę ruchów.' : 'Nie wiadomo, czy z tego miejsca pasjans wychodzi.'); } return w; },
  karty: s => [...s.k.flat(), ...s.baza], talia: () => talia(1, 13),
};
export default G;
