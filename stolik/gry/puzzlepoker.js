// Puzzle Poker (Vincent Bugica, 2024), 2 os: siatka 5x3 ze wspólnym środkowym rzędem, linie po trzy i łańcuchy dodatkowych kart. Zasady: gry/wybrane/inne-puzzle-poker.txt.
import { S, R, K, talia, usun, karta, kolor, ranga, sortuj, pkt } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
// pola 0-14 rzędami po 3; rząd 2 (6-8) wspólny, twoja połowa rzędy 2-4, bota 0-2. g: karta na polu (0 puste), w: jej wartość (joker 0, dopóki nie wejdzie do układu)
const N = ['Ty', 'Bot'], T40 = talia(1, 10), JOK = [K(4, 1), K(4, 2)], jok = k => S(k) === 4, POLA = Array.from({ length: 15 }, (_, i) => i), swoje = (p, i) => p ? i < 9 : i > 5, przod = (p, i) => p ? i > 2 && i < 9 : i > 5 && i < 12, wsp = i => i > 5 && i < 9;
const LINIE = [...[0, 1, 2].map(c => [0, 3, 6, 9, 12].map(r => r + c)), ...[0, 3, 6, 9, 12].map(r => [r, r + 1, r + 2]), ...[0, 3, 6].flatMap(r => [[r, r + 4, r + 8], [r + 2, r + 4, r + 6]])], PRZEZ = POLA.map(i => LINIE.filter(l => l.includes(i))), NAZ = { t: 'trójka', k: 'kolor', s: 'strit', x: 'strit nie po kolei' };
// wartości w rzędzie (as łączy się z 2 i z 10): układy na odcinku [a, b)
const trojka = (v, a, b) => { for (let i = a + 1; i < b; i++) if (R(v[i]) !== R(v[a])) return false; return true; }, jeden = (v, a, b) => { for (let i = a + 1; i < b; i++) if (S(v[i]) !== S(v[a])) return false; return true; };
const poKolei = (v, a, b) => { const d = (R(v[a + 1]) - R(v[a]) + 10) % 10; if (d !== 1 && d !== 9) return false; for (let i = a + 2; i < b; i++) if ((R(v[i]) - R(v[i - 1]) + 10) % 10 !== d) return false; return true; };
const zbior = (v, a, b) => { let m = 0; for (let i = a; i < b; i++) { const x = 1 << R(v[i]) - 1; if (m & x) return false; m |= x; } const n = b - a; for (let r = 0; r < 10; r++) { let q = 0; for (let j = 0; j < n; j++) q |= 1 << (r + j) % 10; if (q === m) return true; } return false; };
/** Układy w siatce: najdłuższe z każdego rodzaju, [{ t, p: pola }]; tylko: linie do sprawdzenia. */
export function uklady(w, tylko = LINIE) { const U = [];
  for (const L of tylko) for (let a = 0; a + 3 <= L.length; a++) { let e = a; while (e < L.length && w[L[e]]) e++; if (e - a >= 3) { const l = L.slice(a, e), v = l.map(i => w[i]), n = l.length;
      for (const [t, f] of [['t', trojka], ['k', jeden], ['s', poKolei], ['x', zbior]]) { const jest = []; for (let d = n; d >= 3; d--) for (let o = 0; o + d <= n; o++) if (!jest.some(([p, q]) => o >= p && o + d <= q) && f(v, o, o + d)) { jest.push([o, o + d]); if (t !== 'x' || !poKolei(v, o, o + d)) U.push({ t, p: l.slice(o, o + d) }); } } } a = e; }
  return U; }
export function licz(U) { if (!U.length) return 0; let n = 0; for (const u of U) n += u.t === 't' ? 2 : u.t === 'x' ? 0 : 1; return n + (U.some(u => u.p.some(wsp)) ? 1 : 0) + (U.some(u => u.p.length === 5) ? 1 : 0); }
const rodzaj = t => t === 'x' ? 's' : t;
// dodatkowa karta: nowy układ musi być innego rodzaju niż ten, za który była poprzednia; ost = rodzaje, które mogły ją dać
const premia = (ost, U) => { const n = new Set(U.map(u => rodzaj(u.t))); return [...n].filter(b => !ost || [...ost].some(a => a !== b)).join(''); };
/** Położenie karty k na polu i: { g, w, U: układy przez to pole, pr: rodzaje dające dodatkową kartę }. Joker przyjmuje najlepszą wartość. */
export function poloz(s, k, i) { const g = s.g.slice(), w = s.w.slice(); g[i] = k; w[i] = jok(k) ? 0 : k; const L = PRZEZ[i], dz = [...new Set(L.flatMap(l => ciagle(g, l, i)))].filter(j => jok(g[j]) && !w[j]);
  if (!dz.length) { const U = uklady(w, L).filter(u => u.p.includes(i)); return { g, w, U, pr: premia(s.prem, U) }; }
  let b = null, bv = -1; const probuj = (n, v) => { if (n < dz.length) { for (const x of kandydaci(v, dz[n], g)) { v[dz[n]] = x; probuj(n + 1, v); } v[dz[n]] = 0; probuj(n + 1, v); return; }
    const U = uklady(v, L).filter(u => u.p.includes(i)); if (!U.length || dz.some(j => v[j] && !U.some(u => u.p.includes(j)))) return; const pr = premia(s.prem, U), q = (pr ? 100 : 0) + 4 * licz(uklady(v)) + pr.length; if (q > bv) { bv = q; b = { g, w: v.slice(), U, pr }; } }; probuj(0, w.slice());
  return b || { g, w, U: uklady(w, L).filter(u => u.p.includes(i)), pr: premia(s.prem, uklady(w, L).filter(u => u.p.includes(i))) }; }
function ciagle(g, l, i) { let a = l.indexOf(i), b = a; while (a > 0 && g[l[a - 1]]) a--; while (b < l.length - 1 && g[l[b + 1]]) b++; return b - a >= 2 ? l.slice(a, b + 1) : []; }
// sensowne wartości jokera: rangi i kolory z sąsiedztwa na jego liniach
function kandydaci(w, j, g) { const r = new Set(), c = new Set(); for (const l of PRZEZ[j]) for (const q of ciagle(g, l, j)) if (w[q]) { c.add(S(w[q])); for (const d of [-2, -1, 0, 1, 2, -3, 3, -4, 4]) r.add((R(w[q]) - 1 + d + 10) % 10 + 1); } if (!c.size) return []; return [...c].flatMap(x => [...r].map(y => K(x, y))); }
const reka = (s, p) => s.jok[p] ? [...s.rece[p], s.jok[p]] : s.rece[p];
function miejsca(s, p) { const W = POLA.filter(i => !s.g[i]), sw = POLA.filter(i => swoje(p, i)), wolne = sw.filter(i => !s.g[i]); return wolne.length === 9 ? wolne.filter(i => przod(p, i)) : wolne.length ? wolne : W; }
const nazwij = U => U.map(u => NAZ[u.t] + (u.p.length > 3 ? ` z ${u.p.length}` : '')).join(', '), mow = (s, t) => s.op && s.op.push(t);
const gdzie = (p, i) => `${wsp(i) ? 'wspólny rząd' : `${(i < 6) === (p === 1) ? '' : 'cudza połowa, '}${i > 2 && i < 12 ? 'bliżej środka' : 'z brzegu'}`}, ${['lewa', 'środek', 'prawa'][i % 3]}`;
function koniecTury(s) { const p = s.tura, U = uklady(s.w), x = licz(U); if (U.length) { for (const i of new Set(U.flatMap(u => u.p))) { s.odl.push(s.g[i]); s.g[i] = s.w[i] = 0; } s.pkt[p] += x; mow(s, `<b>+${x}</b>: ${nazwij(U)}${U.some(u => u.p.some(wsp)) ? ', wspólny rząd' : ''}${U.some(u => u.p.length === 5) ? ', pięć kart' : ''}`); }
  s.prem = ''; s.lan = 0; s.nr++; s.pauza++; while (s.rece[p].length < 5 && s.talia.length) s.rece[p].push(s.talia.pop()); if (s.rece[p].length < 5 || s.g.every(x => x)) { s.koniec = true; return; } s.tura = 1 - p; }
const kto = s => { if (s.pkt[0] !== s.pkt[1]) return [s.pkt[0] > s.pkt[1] ? 0 : 1, '']; if (!s.jok[0] !== !s.jok[1]) return [s.jok[0] ? 0 : 1, 'remis, decyduje zachowany joker']; const n = [0, 1].map(p => POLA.filter(i => s.g[i] && swoje(p, i)).length); if (n[0] !== n[1]) return [n[0] < n[1] ? 0 : 1, 'remis, decyduje mniej kart na swojej połowie']; return [1 - s.start, 'remis, wygrywa ten, kto nie zaczynał']; };
const zysk = (s, r) => { const d = poloz(s, r.k, r.i); return d.U.length ? licz(uklady(d.w)) + (d.pr ? .8 : 0) - (jok(r.k) ? 1.2 : 0) : jok(r.k) ? -3 : 0; };
const G = {
  id: 'puzzlepoker', nazwa: 'Puzzle Poker', krotko: 'Pojedynek na linie: trójka, kolor albo strit daje następną kartę, a środkowy rząd jest wspólny', plik: 'wybrane/inne-puzzle-poker.txt',
  wersja: 'dla dwóch osób, z botem. Joker sam przyjmuje wartość, która daje najwięcej. Odmiany solo na Stoliku nie ma.',
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), nazwy: () => N,
  rozdaj(m, l) { const t = tasuj(T40.slice(), l), a = (m.start + m.nr) % 2; return { rece: [t.splice(0, 5), t.splice(0, 5)], jok: JOK.slice(), talia: t, g: Array(15).fill(0), w: Array(15).fill(0), odl: [], pkt: [0, 0], prem: '', lan: 0, start: a, tura: a, nr: 0, pauza: 0, koniec: false, ost: null }; },
  ruchy(s) { if (s.koniec) return []; const M = miejsca(s, s.tura); return reka(s, s.tura).flatMap(k => M.map(i => ({ k, i }))); },
  graj(s, { k, i }) { const p = s.tura, d = poloz(s, k, i); if (jok(k)) s.jok[p] = 0; else usun(s.rece[p], k); s.g = d.g; s.w = d.w; s.ost = { p, i }; mow(s, `${karta(k)}${jok(k) && d.w[i] ? ` jako ${karta(d.w[i])}` : ''} (${gdzie(p, i)})`);
    if (d.pr) { s.prem = d.pr; s.lan++; if (reka(s, p).length && s.g.some(x => !x)) { mow(s, `${nazwij(d.U)}: gra dalej`); return; } } koniecTury(s); },
  wynik(s) { const [w, cz] = kto(s); return { punkty: s.pkt.slice(), kto: w, opis: `<strong>${w ? 'Bot wygrywa' : 'Wygrywasz'} ${s.pkt[0]} : ${s.pkt[1]}</strong>${cz ? `<br>${cz}` : ''}` }; },
  zamknij(m, s, w) { m.kto = w.kto; }, koniecMeczu: m => m.nr ? { wygrana: m.kto === 0, tekst: `${m.kto ? 'Przegrana' : 'Wygrana'} ${m.punkty.join(' : ')}` } : null,
  losuj(s, p, l) { const d = kopia(s), q = 1 - p, t = tasuj([...d.talia, ...d.rece[q]], l); d.rece[q] = t.splice(0, d.rece[q].length); d.talia = t; return d; }, jawny: () => true,
  szybki(s, L, l) { let b = null, v = -99; for (let j = 0; j < 14; j++) { const r = L[Math.floor(l() * L.length)], x = zysk(s, r) + l() * .5; if (x > v) { v = x; b = r; } } return b; },
  kandydaci(s, L) { if (L.length < 16) return L; const O = L.map(r => ({ r, v: zysk(s, r) })), D = O.filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 14).map(x => x.r); const R0 = O.filter(x => x.v === 0).map(x => x.r); return D.length ? [...D, ...R0.filter((_, j) => j % Math.max(1, Math.ceil(R0.length / 6)) === 0)] : R0.length ? R0 : L; },
  horyzont: 10, ocena(s) { const w = s.koniec ? (kto(s)[0] ? -4 : 4) : 0, v = s.pkt[0] - s.pkt[1] + w + ((s.jok[0] ? 1.5 : 0) - (s.jok[1] ? 1.5 : 0)) * (s.koniec ? 0 : 1); return [v, -v]; },
  tokeny: (s, r) => ['k' + r.k, 'p' + r.i], etykieta: (s, r) => `${karta(r.k)} (${gdzie(s.tura, r.i)})`, opis(s, r) { const d = kopia(s); d.op = []; G.graj(d, r); return d.op.join(', '); }, potwierdz: () => 'Połóż',
  jednostka: 'punkty', testM: 24, bezPunktow: true, tytul: (m, s) => `tura ${Math.floor(s.nr / 2) + 1}`,
  uklady: () => [['Trójka', '5♣ 5♦ 5♠', '2 pkt'], ['Kolor', '2♦ 8♦ 4♦', '1 pkt'], ['Strit po kolei', 'A♦ 2♥ 3♣', '1 pkt'], ['Strit nie po kolei', '8♣ 6♦ 7♠', '0 pkt, ale daje dodatkową kartę']],
  widok(s, ja, U) { const q = 1 - ja, L = U.gram ? new Set(miejsca(s, ja)) : new Set(), pole = i => s.g[i] ? `<span class="lezy${s.ost?.i === i ? ' ostatnia' : ''}${wsp(i) ? ' wsp' : ''}">${jok(s.g[i]) && s.w[i] ? `★<small>${karta(s.w[i])}</small>` : karta(s.g[i])}</span>` : L.has(i) ? U.cel('p' + i, '', wsp(i) ? 'pole wsp' : 'pole') : `<span class="pole${wsp(i) ? ' wsp' : ''}"></span>`;
    return { info: [`w talii <b>${s.talia.length}</b>`], gracze: { [q]: { info: `<b>${s.pkt[q]}</b> pkt · kart ${s.rece[q].length}${s.jok[q] ? ' i ★' : ''}` }, [ja]: { info: `<b>${s.pkt[ja]}</b> pkt` } }, srodek: `<div class="ppok">${POLA.map(pole).join('')}</div>`, reka: `<div class="karty">${[...sortuj(s.rece[ja]), ...(s.jok[ja] ? [s.jok[ja]] : [])].map(k => U.kz(k)).join('')}</div>`,
      pytanie: s.koniec || s.tura !== ja ? '' : s.lan ? `Układ! Musisz dołożyć następną kartę. Dalej grasz tylko za inny rodzaj niż ${[...s.prem].map(t => NAZ[t]).join(' albo ')}.` : 'Karta z ręki, potem wolne pole.' }; },
  wyjasnij: () => ['Kładziesz na swoją połowę: trzy dolne rzędy. Środkowy rząd jest wspólny, bot ma trzy górne. Gdy twoja połowa jest pusta, zaczynasz w jednym z dwóch rzędów bliżej środka, a gdy pełna, kładziesz u bota.', 'Trzy karty w linii (w poziomie, w pionie, po skosie), jego i twoje, mogą dać układ. Wtedy <b>musisz</b> dołożyć następną kartę. Jeśli i ona zrobi układ, ale innego rodzaju niż poprzedni, grasz dalej.', 'Na końcu tury układy znikają i dają punkty: trójka 2, kolor 1, strit po kolei 1, strit nie po kolei 0. Do tego 1, gdy w układach była karta ze wspólnego rzędu, i 1 za układ z pięciu kart.', `${ranga(1)} łączy się i z 2, i z 10. Joker (★) to dowolna karta; wartość dostaje, gdy wejdzie do układu.`, 'Koniec, gdy ktoś nie może dobrać do 5 kart (albo cała siatka jest pełna).'],
  karty: s => [...s.rece.flat(), ...s.talia, ...s.g.filter(k => k), ...s.odl, ...s.jok.filter(k => k)], talia: [...T40, ...JOK],
};
export default G;
