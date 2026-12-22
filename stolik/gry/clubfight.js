// Club♣Fight (D. Teuber, 2023), solo: trzynaście trefli przeciw reszcie talii w siatce 3x3. Zasady: gry/wybrane/solo-club-fight.txt, sim/trefl.mjs.
import { S, R, K, talia, karta, ranga, sortuj, ile_, kart } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const TREFLE = talia(1, 13, [0]), JOKERY = [K(4, 1), K(4, 2)], ile = s => s.o.jokery === '2' ? 2 : 1, LINIE = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8]], POLA = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const jok = k => S(k) === 4, bity = m => { let n = 0; for (; m; m &= m - 1) n++; return n; }, NAZ = { rowne: 'równe', suma: 'suma', jedna: 'jedna', rzad: 'rząd', nizsze: 'niższe', wyzsze: 'wyższe', ciag: 'ciąg' };
/** Zablokowane kolory: [trefl, karo, kier, pik, joker], trzy karty lub więcej w siatce (pole puste = 0). */
export const blokady = g => { const n = [0, 0, 0, 0, 0]; for (const k of g) if (k) n[S(k)]++; return n.map((x, c) => c > 0 && c < 4 && x > 2); };
/** Co można zabrać treflem o wartości v: maska pól -> akcja (pierwsza pasująca). */
export function zabrania(g, v, B = blokady(g)) {
  const M = new Map(), d = (m, n) => { if (m && !M.has(m)) M.set(m, n); }, licz = i => g[i] && !jok(g[i]); let r = 0; for (const i of POLA) if (licz(i) && R(g[i]) === v) r |= 1 << i; d(r, 'rowne');
  if (!B[1]) for (const L of LINIE) if (L.some(i => r >> i & 1)) d(L.reduce((m, i) => g[i] ? m | 1 << i : m, 0), 'rzad');
  if (!B[3]) { let a = 0, b = 0; for (const i of POLA) if (licz(i)) { if (R(g[i]) < v) a |= 1 << i; if (R(g[i]) > v) b |= 1 << i; } if (v > 1 && v < 8) d(a, 'nizsze'); if (v > 6 && v < 13) d(b, 'wyzsze'); }
  if (!B[2]) { const P = w => POLA.filter(i => licz(i) && R(g[i]) === w), dodaj = (T, p) => T.flatMap(m => p.map(i => m | 1 << i)); let dol = [0]; for (let a = v; a >= 1; a--) { if (a < v) { const p = P(a); if (!p.length) break; dol = dodaj(dol, p); } let T = dol; for (let b = v; b <= 13; b++) { if (b > v) { const p = P(b); if (!p.length) break; T = dodaj(T, p); } for (const m of T) d(m, 'ciag'); } } }
  const poz = POLA.filter(i => licz(i) && R(g[i]) < v), su = (i, m, s) => { if (s === v) return d(m, 'suma'); for (; i < poz.length; i++) if (s + R(g[poz[i]]) <= v) su(i + 1, m | 1 << poz[i], s + R(g[poz[i]])); }; su(0, 0, 0);
  for (const i of POLA) if (g[i]) d(1 << i, 'jedna'); return M; }
const ruchy = s => { const B = blokady(s.g), L = []; for (const k of s.reka) for (const m of zabrania(s.g, R(k), B).keys()) L.push({ k, m }); return L; };
const zostalo = s => s.talia.length + s.g.filter(k => k).length, pola = m => POLA.filter(i => m >> i & 1);
function graj(s, a) { s.reka.splice(s.reka.indexOf(a.k), 1); s.zagr.push(a.k); for (const i of pola(a.m)) { s.odl.push(s.g[i]); s.g[i] = 0; } for (const i of POLA) if (!s.g[i] && s.talia.length) s.g[i] = s.talia.pop(); if (s.trefle.length) s.reka.push(s.trefle.pop()); if (!zostalo(s)) s.koniec = s.wygrana = true; else if (!s.reka.length) s.koniec = true; }
// podpowiedź: ruch na oko (dużo kart, kolory do odblokowania, wysokie trefle na później), najlepsze sprawdzone dogrywkami z potasowanymi taliami
function oko(s, a) { const n = [0, 0, 0, 0, 0]; for (const i of pola(a.m)) n[S(s.g[i])]++; const w = s.talia.length ? 1 : .2; return bity(a.m) + .8 * n[4] - w * .35 * (Math.max(0, n[1] - 1) + Math.max(0, n[2] - 1) + 1.5 * Math.max(0, n[3] - 1)) - (R(a.k) > 5 ? .5 : 0) * w; }
const naj = (s, l) => { let b, v = -99; for (const a of ruchy(s)) { const x = oko(s, a) + l() * .01; if (x > v) { v = x; b = a; } } return b; }, lekki = s => ({ g: s.g.slice(), talia: s.talia.slice(), trefle: s.trefle.slice(), reka: s.reka.slice(), zagr: [], odl: [], koniec: false, wygrana: false });
export function rada(s, PR = 60) { const l = los(s.talia.reduce((a, k) => a + k, 7) + s.g.reduce((a, k, i) => a + k * (i + 3), 0)), L = ruchy(s).map(a => ({ a, o: oko(s, a), v: 0 })).sort((a, b) => b.o - a.o).slice(0, 24); if (L.length < 2) return L[0]?.a ?? null;
  for (let i = 0; i < PR; i++) { const d = lekki(s); d.talia.sort((a, b) => a - b); d.trefle.sort((a, b) => a - b); tasuj(d.talia, l); tasuj(d.trefle, l); for (const x of L) { const e = lekki(d); graj(e, x.a); while (!e.koniec) graj(e, naj(e, l)); x.v += (e.wygrana ? 10 : 0) - zostalo(e); } }
  return L.reduce((a, b) => b.v > a.v ? b : a).a; }
const G = {
  id: 'clubfight', nazwa: 'Club♣Fight', krotko: 'Trzynaście trefli przeciw reszcie talii: każdym zabierasz karty z siatki 3x3 na jeden z siedmiu sposobów', plik: 'wybrane/solo-club-fight.txt',
  wersja: 'pełne zasady, łatwiej (1 joker) albo trudniej (2). Aplikacja przepuszcza tylko to, co da się zabrać, i pokazuje blokady.',
  opcje: [{ id: 'jokery', nazwa: 'Trudność', lista: [['1', 'łatwiej: jeden joker'], ['2', 'trudniej: dwa jokery']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const t = tasuj([...talia(1, 13, [1, 2, 3]), ...JOKERY.slice(0, ile(m))], l), c = tasuj(TREFLE.slice(), l); return { n: 1, o: m.o, g: t.splice(0, 9), talia: t, reka: c.splice(0, 4), trefle: c, zagr: [], odl: [], tura: 0, pauza: 0, koniec: false, wygrana: false, ost: null }; },
  ruchy: s => s.koniec ? [] : ruchy(s),
  graj(s, a) { const n = NAZ[zabrania(s.g, R(a.k)).get(a.m)], t = pola(a.m).map(i => s.g[i]); graj(s, a); s.ost = { k: a.k, n, t }; },
  wynik(s) { const z = zostalo(s); return { punkty: [-z], opis: s.wygrana ? '<strong>Wygrana</strong>: siatka i talia puste' : `<strong>Koniec</strong>: trefle się skończyły, ${ile_(z, 'została', 'zostały', 'zostało')} ${kart(z)}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] === 0, tekst: m.punkty[0] === 0 ? 'Wygrana' : `Zostało kart: ${-m.punkty[0]}` } : null,
  losuj(s, kto, l) { const d = kopia(s); tasuj(d.talia, l); tasuj(d.trefle, l); return d; }, rada: s => rada(s), ocena: s => [s.wygrana ? 10 : -zostalo(s)],
  szybki: (s, L, l) => naj(s, l),
  tokeny: (s, a) => ['k' + a.k, ...pola(a.m).map(i => 'c' + i)],
  etykieta: (s, a) => `${karta(a.k)} ${NAZ[zabrania(s.g, R(a.k)).get(a.m)]}: ${pola(a.m).map(i => karta(s.g[i])).join(' ')}`, opis: (s, a) => G.etykieta(s, a),
  potwierdz: (s, a) => `Zabierz ${kart(bity(a.m))} (${NAZ[zabrania(s.g, R(a.k)).get(a.m)]})`,
  bezPunktow: true, bezDziennika: true, jednostka: 'karty, które zostały (minus)', testM: 8,
  widok(s, ja, U) {
    const B = blokady(s.g), n = c => s.g.filter(k => k && S(k) === c).length, sp = (c, t) => `<span class="${B[c] ? 'zabl' : ''}">${U.kolor(c)}${n(c)} ${t}</span>`, z = U.zazn.find(t => t[0] === 'k');
    return { info: [`w talii <b>${s.talia.length}</b>`, `trefle <b>${s.reka.length + s.trefle.length}</b>`],
      srodek: `<div class="klub">${s.g.map((k, i) => !k ? '<span class="karta pusta">·</span>' : U.cel('c' + i, karta(k), 'karta')).join('')}</div><div class="blok">${sp(1, 'rząd')}${sp(2, 'ciąg')}${sp(3, 'niższe, wyższe')}</div>`,
      reka: `<div class="karty">${sortuj(s.reka).map(k => U.kz(k)).join('')}</div>${s.zagr.length ? `<div class="opis">zagrane: ${s.zagr.slice().sort((a, b) => a - b).map(k => ranga(R(k))).join(' ')}</div>` : ''}`,
      pytanie: s.koniec ? '' : z ? 'Wskaż karty w siatce, które zabierasz.' : 'Wybierz trefla, potem karty w siatce.' }; },
  wyjasnij: () => ['Każdym treflem robisz jedną rzecz. Zawsze wolno: <b>równe</b> (wszystkie karty tej samej wartości), <b>suma</b> (dowolne karty, które razem dają wartość trefla) albo <b>jedna</b> dowolna karta, także joker.', `<b>Rząd</b>: cały rząd albo kolumna, w której leży karta równa treflowi, razem z jokerem. Nie działa, gdy w siatce są co najmniej trzy ♦.`, '<b>Ciąg</b>: karty, które razem z treflem tworzą kolejne wartości, po jednej z każdej. Nie działa przy trzech ♥.', `<b>Niższe</b>: treflem 2-7 wszystkie niższe karty. <b>Wyższe</b>: treflem od 7 do ${ranga(12)} wszystkie wyższe. Nie działa przy trzech ♠.`, 'Przekreślone pod siatką = teraz zablokowane; liczba to karty tego koloru w siatce.', `As to 1, ${ranga(11)} 11, ${ranga(12)} 12, ${ranga(13)} 13. Masz 13 tur: siatka i talia muszą być puste.`],
  karty: s => [...s.g.filter(k => k), ...s.talia, ...s.reka, ...s.trefle, ...s.zagr, ...s.odl], talia: s => s ? [...talia(1, 13), ...JOKERY.slice(0, ile(s))] : [],
};
export default G;
