// Packs Kingdoms (B. Hazard): trzy kolory po trzy karty w rzędzie; rynek 2 x 6, pieniądze kładzie się na pominiętych kartach. Zasady: gry/wybrane/inne-packs-kingdoms.txt, symulator sim/packs.mjs (ten sam silnik).
// Rynek: s.ryn[0-5] górny rząd, [6-11] dolny, i % 6 = cena (0 z lewej, talia z prawej), -1 puste; s.mon[i] pieniądze na karcie; s.dot: maska kart, na które położono pieniądz w tej turze.
// s.czyja = czyja tura, s.tura = kto teraz decyduje (napadnięty też). Fazy: akcja, dochod (♦: skąd brać), oddaj (napadnięty płaci), nadmiar (napastnik ma za dużo kart), automa (cała tura automy jednym ruchem).
// Pieniądze to zakryte karty odłożone na początku (s.zak): liczy się tylko ich liczba. Ręce są jawne, bo każda karta przychodzi z odkrytego rynku.
import { S, R, K, karta, ranga, usun, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const TAL = { 2: [5, 13], 3: [3, 12], 4: [2, 11] }; // talia 32, 44, 52: najniższa liczba, najniższa figura
const KASA = { p2: [2, 3], p3: [2, 2, 3], p4: [1, 2, 3, 4], o2: [2, 3], o3: [2, 3, 3], o4: [1, 2, 3, 4] }, MAXT = 60;
const nazwa = k => ranga(R(k)) + ZNAK[S(k)], losS = s => () => { s.ziarno = (s.ziarno * 1103515245 + 12345) % 2147483648; return s.ziarno / 2147483648; };
const mow = (s, f) => { if (s.op) s.op.push(f()); }, pien = n => `${n} ${n === 1 ? 'pieniądz' : n % 10 > 1 && n % 10 < 5 && (n < 10 || n > 20) ? 'pieniądze' : 'pieniędzy'}`;
const imiona = s => s.auto ? ['Ty', 'Automa'] : s.n === 2 ? ['Ty', 'Bot'] : s.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : ['Ty', 'Lewy', 'Górny', 'Prawy'];
// czy karta wejdzie do koloru: liczby razem z jokerami (figury i asy) muszą dać ciąg
export function pasuje(st, k) { const t = st[S(k)], v = R(k); if (t.length >= 3) return false; if (v > 10) return true; let mi = v, ma = v; for (const x of t) { const w = R(x); if (w <= 10) { if (w < mi) mi = w; if (w > ma) ma = w; } } return ma - mi <= t.length; }
export const pelne = st => st.reduce((a, t) => a + (t.length === 3 ? 1 : 0), 0);
export const limit = (s, p) => s.popr ? 2 : 1 + s.st[p][2].length;
// na których kartach lądują pieniądze za kupno z miejsca i (null: nie ma gdzie położyć)
export function droga(s, i) { const w = i < 6 ? 0 : 6, D = []; for (let c = i % 6 - 1; c >= 0; c--) { const a = s.ryn[w + c] >= 0 ? w + c : s.ryn[6 - w + c] >= 0 ? 6 - w + c : -1; if (a < 0) return null; D.push(a); } return D; }
const dostepne = (s, p) => { const L = []; for (let i = 0; i < 12; i++) if (s.ryn[i] >= 0 && !(s.dot >> i & 1) && i % 6 <= s.m[p] && droga(s, i)) L.push(i); return L; };

function kup(s, p, i) { const D = droga(s, i), k = s.ryn[i], z = s.mon[i]; for (const a of D) { s.mon[a]++; s.dot |= 1 << a; } s.m[p] += z - D.length; s.mon[i] = 0; s.ryn[i] = -1; s.dot &= ~(1 << i);
  mow(s, () => `kupno ${karta(k)} ${D.length ? `za ${D.length} (na ${D.map(a => karta(s.ryn[a])).join(' ')})` : 'za darmo'}${z ? `, zebrane z niej ${pien(z)}` : ''}`); return k; }
// karta wchodzi do królestwa: koniec gry, napad (♠) albo dochód (♦)
function wyloz(s, p, k) {
  const st = s.st[p], c = S(k), N = imiona(s); st[c].push(k); mow(s, () => `wyłożone ${karta(k)}`); if (pelne(st) >= 3) { s.win = p; s.koniec = true; return; }
  if (c === 3) { const sila = st[3].length, kogo = []; s.kol = []; s.prz = []; s.bije = p; for (let j = 1; j < s.n; j++) { const q = (p + j) % s.n, mur = s.st[q][0].length, x = sila - mur, ma = s.m[q] + s.rece[q].length; if (x > 0 && ma) s.kol.push([q, x]); kogo.push(`${N[q]}: ${x <= 0 ? 'obrona ♣' : !ma ? 'nie ma czego oddać' : `oddaje ${Math.min(x, ma)}${mur ? ` (♣ broni ${mur})` : ''}`}`); } mow(s, () => `napad ${sila}, ${kogo.join(', ')}`); if (s.kol.length) napad(s); }
  if (c === 1) { const suma = s.mon.reduce((a, b) => a + b, 0), chce = (s.popr ? 1 : 2) * st[1].length, ile = Math.min(chce, suma);
    if (ile === suma || (s.auto && p === 1)) { s.m[p] += ile; if (ile === suma) s.mon.fill(0); else { let n = ile; for (let kol = 0; kol < 6; kol++) for (const w of [0, 6]) while (n && s.mon[w + kol]) { s.mon[w + kol]--; n--; } } mow(s, () => ile ? `dochód z rynku ${ile}` : 'dochód 0, na rynku nie ma pieniędzy'); }
    else { s.faza = 'dochod'; s.dl = ile; s.od = 0; mow(s, () => `dochód ${ile}`); } }
}
// następny napadnięty decyduje, czym płaci; automa płaci sama (nie ma ręki); potem wraca tura napastnika
function napad(s) {
  while (s.kol.length) { const [q, x] = s.kol[0]; if (s.auto && q === 1) { const k = Math.min(x, s.m[1]); s.m[1] -= k; s.m[s.bije] += k; s.kol.shift(); continue; } if (x > 0 && s.m[q] + s.rece[q].length) { s.faza = 'oddaj'; s.tura = q; return; } s.kol.shift(); }
  const p = s.bije; s.tura = p; s.faza = 'akcja'; if (!(s.auto && p === 1) && s.rece[p].length > limit(s, p) && s.prz.length) s.faza = 'nadmiar';
}
// po turze: karty zsuwają się w lewo (razem z pieniędzmi), z prawej dochodzą nowe
function porzadek(s) { s.dot = 0; for (const w of [0, 6]) { let k = 0; for (let c = 0; c < 6; c++) if (s.ryn[w + c] >= 0) { const v = s.ryn[w + c], m = s.mon[w + c]; s.ryn[w + c] = -1; s.mon[w + c] = 0; s.ryn[w + k] = v; s.mon[w + k] = m; k++; }
  for (; k < 6; k++) { if (!s.talia.length && s.stos.length) { s.talia = tasuj(s.stos, losS(s)); s.stos = []; s.przet = true; mow(s, () => 'talia wyczerpana, przetasowane odrzucone'); } if (!s.talia.length) break; s.ryn[w + k] = s.talia.pop(); } } }
function nastepny(s) { porzadek(s); if (s.czyja) s.pauza++; s.czyja = (s.czyja + 1) % s.n; s.tura = s.czyja; s.nr++; s.akcji = 2; s.faza = s.auto && s.tura === 1 ? 'automa' : 'akcja'; if (s.nr >= MAXT * s.n) { s.koniec = true; s.win = -2; } }
// ---- automa: którą kartę kupi (1. wygrywa, 2. blokuje wygraną gracza, 3. wg karty z jej talii: D najtańsza przydatna, W najtańsza przydatna graczowi, liczba: przydatna w tym kolorze)
export function wyborAutomy(s, kt) {
  const L = dostepne(s, 1); if (!L.length) return null; const A = s.st[1], C = s.st[0], hel = i => pasuje(A, s.ryn[i]), zlo = i => pasuje(C, s.ryn[i]), wygra = (st, i) => pasuje(st, s.ryn[i]) && st[S(s.ryn[i])].length === 2 && pelne(st) === 2;
  const naj = (T, f = i => i % 6) => T.length ? T.slice().sort((a, b) => f(a) - f(b) || hel(b) - hel(a) || zlo(b) - zlo(a) || s.mon[b] - s.mon[a] || a - b)[0] : -1, v = R(kt); let x;
  if ((x = naj(L.filter(i => wygra(A, i)))) >= 0) return { i: x, po: 'daje jej wygraną' }; if ((x = naj(L.filter(i => wygra(C, i)))) >= 0) return { i: x, po: 'blokuje twoją wygraną' };
  if (v === 12) x = naj(L.filter(hel)); else if (v === 11) x = naj(L.filter(zlo)); else x = naj(L.filter(i => hel(i) && S(s.ryn[i]) === S(kt)));
  if (x >= 0) return { i: x, po: '' }; if ((x = naj(L.filter(hel))) >= 0) return { i: x, po: '' }; if ((x = naj(L.filter(zlo))) >= 0) return { i: x, po: '' }; return { i: naj(L, i => i % 6 - s.mon[i]), po: '' };
}
function kupAutomy(s, kt) { const w = wyborAutomy(s, kt); if (!w) { mow(s, () => 'nie ma czego kupić'); return -1; } const k = kup(s, 1, w.i); if (w.po) mow(s, () => w.po); if (!pasuje(s.st[1], k)) { s.stos.push(k); mow(s, () => 'nie pasuje, odrzucone'); return -1; } wyloz(s, 1, k); return k; }
function turaAutomy(s) { if (!s.ait.length) s.ait = tasuj(s.ais.splice(0), losS(s)); const kt = s.ait.pop(), v = R(kt); s.ais.push(kt); mow(s, () => `odkryta ${karta(kt)} (${v === 12 ? 'najtańsza przydatna jej' : v === 11 ? 'najtańsza przydatna tobie' : `najtańsza przydatna ${ZNAK[S(kt)]}`})`);
  s.faza = 'akcja'; const k = kupAutomy(s, kt); if (k >= 0 && S(k) === 2 && !s.koniec) { mow(s, () => 'za ♥ druga karta'); kupAutomy(s, K(2, 12)); } dalejAutoma(s); }
// karty zabrane graczowi automa od razu wykłada (♠ i ♦ działają) albo odrzuca; potem koniec jej tury
function dalejAutoma(s) { while (!s.koniec && s.faza === 'akcja' && s.prz.length) { const k = s.prz.shift(), reszta = s.prz; usun(s.rece[1], k); if (pasuje(s.st[1], k)) { mow(s, () => 'Automa'); wyloz(s, 1, k); s.prz = reszta.concat(s.prz === reszta ? [] : s.prz); } else { s.stos.push(k); mow(s, () => `Automa odrzuca ${karta(k)}`); } } if (!s.koniec && s.faza === 'akcja') nastepny(s); }

// ocena jednego ruchu na oko (szybki gracz do dogrywania prób), jak w sim/packs.mjs
function waga(s, r) {
  if (typeof r === 'string') return r === 'pieniadz' ? 2 : 1; const p = s.tura, st = s.st[p], pl = pelne(st);
  if (r.a === 'wez') return 1 + s.mon[r.i]; if (r.a === 'nadmiar') return pasuje(st, r.k) ? 1 : 4; if (r.a === 'oddaj') return pasuje(st, r.k) ? 1 : 6;
  const gra = k => { const c = S(k), t = st[c].length; if (t === 2 && pl === 2) return 1000; let d = 0; for (const x of st) if (x !== st[c] && x.length > t) d++; let w = 4 + 2 * (d < 3 ? 1 + t : .3);
    if (c === 3) for (let q = 0; q < s.n; q++) if (q !== p) w += 1.5 * Math.min(s.m[q] + s.rece[q].length, Math.max(0, t + 1 - s.st[q][0].length)); if (c === 1) { let m = 0; for (const x of s.mon) m += x; w += Math.min(m, (s.popr ? 1 : 2) * (t + 1)); } return w; };
  if (r.a === 'odrzuc') return pasuje(st, r.k) ? .1 : 3; if (r.a === 'wyloz') return gra(r.k);
  const k = s.ryn[r.i], g = pasuje(st, k) ? gra(k) : .5; let w = (g >= 1000 && s.akcji < 2 ? g / 2 : g) + 1.2 * s.mon[r.i] - .9 * (r.i % 6); if (R(k) > 10) w += 1.5;
  for (let q = 0; q < s.n; q++) if (q !== p && pasuje(s.st[q], k) && s.st[q][S(k)].length === 2 && pelne(s.st[q]) === 2) w += 25; return Math.max(.05, w);
}

const G = {
  id: 'packs', nazwa: 'Packs Kingdoms', krotko: 'Trzy kolory po trzy karty w rzędzie; płacisz, kładąc pieniądze na kartach, które pominąłeś (w stronę Pax Pamir)', plik: 'wybrane/inne-packs-kingdoms.txt',
  wersja: 'na 2-4 osoby z botami albo solo przeciw automie. Ręce są odkryte: każda karta przychodzi z odkrytego rynku, więc i tak je znacie. Po 60 turach na gracza remis.',
  opcje: [{ id: 'tryb', nazwa: 'Tryb', lista: [['2', 'we dwoje'], ['3', 'na trzy osoby'], ['4', 'na cztery osoby'], ['a0', 'solo z automą, łatwo'], ['a1', 'solo z automą, normalnie'], ['a2', 'solo z automą, trudno'], ['a3', 'solo z automą, bardzo trudno']] }, { id: 'zasady', nazwa: 'Zasady', lista: [['p', 'poprawione (ręka 2, ♥ daje akcję, ♦ po 1)'], ['o', 'oryginał (ręka 1 + ♥, ♦ po 2)']] }],
  mecz: (o, l) => ({ n: o.tryb[0] === 'a' ? 2 : +o.tryb, start: o.tryb[0] === 'a' ? 0 : Math.floor(l() * +o.tryb) }), nazwy: m => imiona({ n: m.n, auto: m.o ? m.o.tryb[0] === 'a' : false }),
  rozdaj(m, l) {
    const n = m.n, auto = m.o.tryb[0] === 'a', popr = m.o.zasady !== 'o', [lo, hi] = TAL[!auto && popr && n === 2 ? 3 : n], kasa = KASA[(popr ? 'p' : 'o') + n], a = [], b = []; for (let c = 0; c < 4; c++) { for (let v = lo; v <= 10; v++) a.push(K(c, v)); for (let v = hi; v <= 14; v++) b.push(K(c, v)); }
    tasuj(a, l); const zak = a.splice(0, kasa.reduce((x, y) => x + y, 0)), ryn = a.splice(0, 12);
    const s = { n, auto, popr, rece: Array.from({ length: n }, () => []), m: kasa.map((_, p) => kasa[(p - m.start + n) % n]), st: Array.from({ length: n }, () => [[], [], [], []]), zak, talia: tasuj(a.concat(b), l), stos: [], ryn, mon: Array(12).fill(0), dot: 0, przet: false, ait: [], ais: [],
      czyja: m.start, tura: m.start, faza: 'akcja', akcji: popr && !auto ? 1 : 2, dl: 0, od: 0, kol: [], prz: [], bije: -1, nr: 0, win: -1, pauza: 0, koniec: false, op: null, ziarno: Math.floor(l() * 1e9) };
    if (auto) { for (let c = 0; c < 4; c++) for (const v of [2, 3, 4, 11, 12]) s.ait.push(K(c, v)); tasuj(s.ait, l); for (let i = +m.o.tryb[1]; i > 0; i--) { const j = s.talia.findIndex(k => pasuje(s.st[1], k)), k = s.talia.splice(j, 1)[0]; s.st[1][S(k)].push(k); } }
    return s;
  },
  karty: s => [...s.zak, ...s.talia, ...s.stos, ...s.ryn.filter(k => k >= 0), ...s.rece.flat(), ...s.st.flat(2), ...s.ait.map(k => k + 128), ...s.ais.map(k => k + 128)],
  talia: s => { const [lo, hi] = TAL[!s.auto && s.popr && s.n === 2 ? 3 : s.n], t = []; for (let c = 0; c < 4; c++) for (let v = 2; v <= 14; v++) { if (v <= 10 ? v >= lo : v >= hi) t.push(K(c, v)); if (s.auto && [2, 3, 4, 11, 12].includes(v)) t.push(K(c, v) + 128); } return t; },
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura, H = s.rece[p]; if (s.faza === 'automa') return ['automa'];
    if (s.faza === 'dochod') return s.mon.flatMap((x, i) => x ? [{ a: 'wez', i }] : []);
    if (s.faza === 'oddaj') return [...(s.m[p] ? ['pieniadz'] : []), ...H.map(k => ({ a: 'oddaj', k }))]; if (s.faza === 'nadmiar') return s.prz.map(k => ({ a: 'nadmiar', k }));
    const L = [...H.filter(k => pasuje(s.st[p], k)).map(k => ({ a: 'wyloz', k })), ...(H.length < limit(s, p) ? dostepne(s, p).map(i => ({ a: 'kup', i })) : []), ...H.map(k => ({ a: 'odrzuc', k }))]; return L.length ? L : ['nic'];
  },
  graj(s, r) {
    const p = s.tura, czyja = s.czyja, nr = s.nr; if (r === 'automa') return turaAutomy(s);
    if (s.faza === 'akcja') { s.akcji--;
      if (r === 'nic') mow(s, () => 'nic do zrobienia'); else if (r.a === 'kup') s.rece[p].push(kup(s, p, r.i)); else { usun(s.rece[p], r.k); if (r.a === 'odrzuc') { s.stos.push(r.k); mow(s, () => `odrzucone ${karta(r.k)}`); } else { wyloz(s, p, r.k); if (s.popr && S(r.k) === 2 && !s.koniec) { s.akcji++; mow(s, () => 'dodatkowa akcja'); } } } }
    else if (s.faza === 'dochod') { s.mon[r.i]--; s.m[p]++; s.od = r.i; mow(s, () => `pieniądz z ${karta(s.ryn[r.i])}`); if (!--s.dl) s.faza = 'akcja'; }
    else if (s.faza === 'oddaj') { const b = s.bije; if (r === 'pieniadz') { s.m[p]--; s.m[b]++; mow(s, () => 'oddany pieniądz'); } else { usun(s.rece[p], r.k); s.rece[b].push(r.k); s.prz.push(r.k); mow(s, () => `oddana karta ${karta(r.k)}`); } if (!--s.kol[0][1] || !(s.m[p] + s.rece[p].length)) s.kol.shift(); napad(s); if (s.auto && b === 1) { if (s.faza === 'akcja') dalejAutoma(s); return; } }
    else { usun(s.rece[p], r.k); usun(s.prz, r.k); s.stos.push(r.k); mow(s, () => `odrzucone z nadmiaru ${karta(r.k)}`); if (s.rece[p].length <= limit(s, p) || !s.prz.length) s.faza = 'akcja'; }
    if (!s.koniec && s.faza === 'akcja' && s.akcji <= 0 && s.czyja === czyja && s.nr === nr) nastepny(s);
  },
  sam: s => s.faza === 'akcja' && G.ruchy(s)[0] === 'nic',
  automat: s => s.faza === 'automa' ? 'automa' : null,
  wynik(s) { const w = s.win, N = imiona(s); return { punkty: s.st.map((_, p) => w < 0 ? 0 : p === w ? 1 : -1), opis: `<strong>${w < 0 ? 'Remis: nikt nie ułożył trzech kolorów' : w ? `${N[w]} ma trzy pełne kolory` : 'Masz trzy pełne kolory'}</strong>` }; },
  koniecMeczu: m => { if (!m.nr) return null; const x = m.punkty[0]; return { wygrana: x > 0 ? true : x < 0 ? false : null, tekst: x > 0 ? 'Wygrana' : x < 0 ? 'Przegrana' : 'Remis' }; },
  // ukryte: kolejność talii (i talii automy); przed pierwszym przetasowaniem także to, które karty są pieniędzmi
  losuj(s, kto, l) { const d = kopia(s); if (s.przet) tasuj(d.talia, l); else { const u = tasuj([...d.talia, ...d.zak], l); d.zak = u.splice(0, s.zak.length); d.talia = u; } tasuj(d.ait, l); d.ziarno = Math.floor(l() * 1e9); return d; },
  jawny: () => true,
  // cały skutek ruchu, policzony na kopii: co kupione, na czym leżą pieniądze, kto ile oddaje, co zrobiła automa
  opis(s, r) { const d = kopia(s); d.op = []; G.graj(d, r); return d.op.join(', ').replace(/Automa, wyłożone/g, 'Automa wykłada'); },
  ocena: s => { const w = s.win; return s.st.map((_, p) => w < 0 ? 0 : p === w ? 1 : -1); },
  kandydaci(s, L) { if (s.faza !== 'dochod') return L; const T = L.filter(r => { if (r.i < s.od) return false; let n = 0; for (let j = r.i; j < 12; j++) n += s.mon[j]; return n >= s.dl; }); return T.length ? T : L; }, // brane po kolei: ta sama suma w innej kolejności to ten sam wybór
  szybki(s, L, l) { let suma = 0; const W = L.map(r => { const w = waga(s, r); suma += w * w; return w * w; }); let x = l() * suma; for (let i = 0; i < L.length; i++) if ((x -= W[i]) <= 0) return L[i]; return L[L.length - 1]; },
  tokeny: (s, r) => r.a === 'kup' || r.a === 'wez' ? ['r' + r.i] : r.a === 'wyloz' || r.a === 'odrzuc' ? ['k' + r.k, r.a] : ['k' + r.k],
  etap: s => s.faza, jednostka: 'wygrana 1, przegrana -1', testM: 24, bezPunktow: true, tytul: (m, s) => `tura ${Math.floor(s.nr / s.n) + 1}`,
  etykieta(s, r) { if (typeof r === 'string') return { pieniadz: 'Oddaj pieniądz', nic: 'Nic nie mogę zrobić', automa: 'Tura automy' }[r]; return r.a === 'kup' ? `Kup ${nazwa(s.ryn[r.i])} ${r.i % 6 ? `za ${r.i % 6}` : 'za darmo'}` : r.a === 'wez' ? `Weź pieniądz z ${nazwa(s.ryn[r.i])}` : `${{ wyloz: 'Wyłóż', odrzuc: 'Odrzuć', oddaj: 'Oddaj', nadmiar: 'Odrzuć' }[r.a]} ${nazwa(r.k)}`; },
  potwierdz: (s, r) => G.etykieta(s, r),
  wyjasnij: s => ['Cel: trzy pełne kolory przed sobą, w każdym trzy karty po kolei (np. 5 6 7). Dokładasz tylko liczbę o 1 wyższą albo niższą od tych, które już leżą. Figury i asy zastępują dowolną liczbę swojego koloru (4 i W: wejdzie 2, 3, 5 albo 6).', `W turze dwie akcje (${s.popr && !s.auto ? 'zaczynający w pierwszej turze jedna; ' : ''}wolno dwa razy tę samą): kup kartę z rynku na rękę, wyłóż kartę z ręki, odrzuć kartę z ręki.`, 'Rynek: kolumna od lewej kosztuje 0, 1, 2, 3, 4, 5. Płacisz, kładąc po jednym pieniądzu (●) na każdej karcie po lewej w tym samym rzędzie; gdzie jest dziura, na karcie z drugiego rzędu. Kto kupi kartę z pieniędzmi, bierze je. Karty, na którą położyłeś pieniądz w tej turze, w tej turze nie kupisz.',
    `♦ dochód: po wyłożeniu bierzesz z rynku ${s.popr ? 'po 1 pieniądzu' : 'po 2 pieniądze'} za każde swoje ♦.`, s.popr ? '♥: po wyłożeniu masz dodatkową akcję. Na ręce najwyżej 2 karty.' : '♥: na ręce trzymasz 1 kartę i po jednej więcej za każde wyłożone ♥.', '♠ napad: każdy przeciwnik oddaje ci tyle, ile masz ♠, minus tyle, ile sam ma ♣. Oddaje pieniądze albo karty z ręki, sam wybiera.', '♣ obrona: każde ♣ zmniejsza każdy napad na ciebie o 1.',
    ...(s.auto ? ['Automa co turę odkrywa kartę ze swojej talii i kupuje jedną kartę z rynku, od razu ją wykładając: przy damie najtańszą, która jej pasuje, przy walecie najtańszą, która pasuje tobie, przy liczbie najtańszą pasującą jej w tym kolorze. Zawsze najpierw bierze kartę, która daje jej wygraną, potem tę, która dałaby wygraną tobie. Po ♥ kupuje drugą kartę. Karty, która jej nie pasuje, nie wykłada: odrzuca.'] : [])],
  widok(s, ja, U) {
    const N = imiona(s), akt = U.gram ? s.faza : '', kr = p => `<div class="krol">${s.st[p].map((t, c) => `<span class="zad${t.length === 3 ? ' ok' : ''}"><b class="k${c}">${ZNAK[c]}</b>${U.mocKol(c)} ${t.slice().sort((a, b) => R(a) - R(b)).map(k => ranga(R(k))).join(' ')}${t.length < 3 ? ' ·'.repeat(3 - t.length) : ' ✓'}</span>`).join('')}</div>`;
    const g = {}; for (let p = 0; p < s.n; p++) if (p !== ja) g[p] = { info: `● ${s.m[p]}${s.auto && p === 1 ? ` · jej talia ${s.ait.length}` : ` · ręka ${s.rece[p].map(karta).join(' ') || '—'}`}`, karty: kr(p) };
    g[ja] = { info: `● ${s.m[ja]} · na ręce do ${limit(s, ja)}` };
    const mon = i => s.mon[i] > 3 ? `${s.mon[i]} ●` : '●'.repeat(s.mon[i]) || '&nbsp;', pole = i => s.ryn[i] < 0 ? '<span class="pusto"></span>' : U.cel('r' + i, `${nazwa(s.ryn[i])}<small>${mon(i)}</small>${U.moc(s.ryn[i])}`, `karta k${S(s.ryn[i])}`);
    const rynek = `<div class="packs">${[0, 1, 2, 3, 4, 5].map(c => `<small>${c ? `za ${c}` : 'darmo'}</small>`).join('')}${s.ryn.map((_, i) => pole(i)).join('')}</div>`;
    const H = s.rece[ja].slice().sort((a, b) => S(a) - S(b) || R(a) - R(b)), cele = akt === 'akcja' && H.length ? U.cel('wyloz', 'Wyłóż') + U.cel('odrzuc', 'Odrzuć') : '';
    const reka = `${kr(ja)}<div class="karty">${H.length ? H.map(k => U.cel('k' + k, nazwa(k), `karta k${S(k)}`)).join('') + cele : s.koniec ? '' : 'ręka pusta'}</div>`;
    const pyt = !U.gram ? '' : akt === 'dochod' ? `Dochód: wskaż na rynku, skąd bierzesz pieniądz (jeszcze ${s.dl}).` : akt === 'oddaj' ? `Napada ${N[s.bije]}: oddaj pieniądz albo kartę (jeszcze ${Math.min(s.kol[0][1], s.m[ja] + H.length)}).` : akt === 'nadmiar' ? 'Za dużo kart na ręce: odrzuć jedną z zabranych.' : `${s.akcji === 1 ? 'Została 1 akcja' : `Masz ${s.akcji} akcje`}: ${H.length < limit(s, ja) ? 'kup z rynku' : 'ręka pełna'}${H.length ? ', wyłóż albo odrzuć kartę z ręki' : ''}.`;
    return { info: [`talia ${s.talia.length}`, `odrzucone ${s.stos.length}`], gracze: g, srodek: rynek, reka, pytanie: pyt };
  },
};
export default G;
