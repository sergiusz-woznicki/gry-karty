// Olm (Ákos Plesznivy, deck.unlessgames.com/olm): pojedynek na sześć trafień; runy (A-10) na polu, na nich duchy (figury, jokery), atak = układ z pola i ręki. Zasady: gry/wybrane/inne-olm.txt.
// s.pole[p]: do 6 miejsc { k: runa, st: 0 aktywna | 1 uśpiona | 2 ślepa, d: duch albo -1 }; miejsca są równoważne, więc runa wchodzi na pierwsze wolne. s.rany[p]: [{ k, z: zakryta }], s.kr: kraina [{ k, st }].
// s.czyja = czyja tura, s.tura = kto teraz decyduje. s.kol: kolejka skutków do rozpatrzenia (ciosy, efekty kolorów, kroki pierwszej rundy), s.akt: skutek, który czeka na decyzję.
// Fazy: start (naraz), tura, zaplac, moc (Walet, joker), runaz (która runa na odrzucone), obrona (Dama), rana, zrzuc, tap (♠), wymiana (♥), tapS (pierwsza runda). s.krok: 0 przed runą, 1 przywołania, 2 atak.
// Znaczniki źródeł: 0-5 miejsce na polu, 10-14 rana, 20 totem ♦.
import { S, R, K, karta, ranga, usun, talia, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const N = ['Ty', 'Bot'], MAXT = 60, JOK = [K(4, 1), K(4, 2)], EF = ['przeciwnik odrzuca runę z ręki', 'dobierasz 2 runy, odrzucasz 1', 'usypiasz 2 karty', 'wymieniasz jedną ranę'];
const joker = d => S(d) === 4, nazwa = k => joker(k) ? '★' : ranga(R(k)) + ZNAK[S(k)], losS = s => () => { s.ziarno = (s.ziarno * 1103515245 + 12345) % 2147483648; return s.ziarno / 2147483648; };
const mow = (s, f) => { if (s.op) s.op.push(f()); }, kolD = m => joker(m.d) ? S(m.k) : S(m.d), jest = (m, r) => m && m.d >= 0 && (joker(m.d) || R(m.d) === r);
const straz = k => R(k) === 1 || R(k) === 10, duchy = (s, p) => s.pole[p].filter(m => m && m.d >= 0);
function dobierz(s, p, n = 1) { let i = 0; for (; i < n; i++) { if (!s.talia.length) { if (!s.stos.length) break; s.talia = tasuj(s.stos, losS(s)); s.stos = []; mow(s, () => 'talia run przetasowana'); } s.rece[p].push(s.talia.pop()); } return i; }
const zReki = (s, p, k) => { usun(s.rece[p], k); const i = s.jawne[p].indexOf(k); if (i >= 0) s.jawne[p].splice(i, 1); return k; };
const duchPrecz = (s, m) => { s.stosD.push(m.d); m.d = -1; };
// runa na odrzucone; as i dziesiątka (strażnicy) działają: na wszystkie odkryte karty koloru i efektem koloru dla właściciela
function odrzuc(s, p, k) { s.stos.push(k); if (!s.pelna || !straz(k)) return; const c = S(k), as = R(k) === 1; let n = 0; const f = (st, kol) => { if (kol !== c || st > 1) return st; if (as) { n++; return st + 1; } if (st) n++; return 0; };
  for (const pole of s.pole) for (const m of pole) if (m) m.st = f(m.st, m.d >= 0 ? kolD(m) : S(m.k)); for (const x of s.kr) if (!joker(x.k)) x.st = f(x.st, S(x.k)); mow(s, () => `strażnik ${karta(k)}: ${as ? 'usypia' : 'budzi'} karty ${ZNAK[c]} (${n}), ${N[p]}: efekt ${ZNAK[c]}`); s.kol.unshift({ e: 'efekt', p, c }); }
// ---- źródła: czym można płacić i co może być częścią układu
const kartaZ = (s, p, x) => x === 20 ? s.totem.k : x >= 10 ? s.rany[p][x - 10].k : s.pole[p][x].k, pikT = (s, st, c) => st === 1 && s.totem && s.totem.c === 3 && S(s.totem.k) === c;
const uzywalne = (s, p) => { const L = []; s.pole[p].forEach((m, i) => { if (m && m.d < 0 && m.st < 2) L.push(i); }); s.rany[p].forEach((w, i) => { if (!w.z) L.push(10 + i); }); if (s.totem && s.totem.c === 1 && !s.totem.zuz) L.push(20); return L; };
const placi = (s, p, x) => x >= 10 || s.pole[p][x].st === 0 || pikT(s, s.pole[p][x].st, S(s.pole[p][x].k)), gotowyD = (s, p, i) => { const m = s.pole[p][i]; return m && m.d >= 0 && (m.st === 0 || pikT(s, m.st, kolD(m))); };
const zuzyj = (s, p, x) => { if (x === 20) s.totem.zuz = true; else if (x >= 10) s.rany[p][x - 10].z = true; else s.pole[p][x].st++; };
export function uklad(t) { const r = t.map(R).sort((a, b) => a - b); if (t.length === 2) return r[0] === r[1] ? 'para' : null; const kol = t.every(k => S(k) === S(t[0])), ciag = r[1] === r[0] + 1 && r[2] === r[1] + 1; return ciag && kol ? 'poker' : kol ? 'kolor' : ciag ? 'strit' : r[0] === r[2] ? 'trójka' : null; }
// czym zapłacić za ducha i, który ma stanąć na y: jedna z dwóch run (płacąca, druga) musi mieć jego kolor
function placaZa(s, p, d, y, U) { const pas = x => joker(d) || S(kartaZ(s, p, x)) === S(d); return U.filter(x => placi(s, p, x) && (x === y ? pas(x) || U.some(pas) : pas(x) || pas(y))); }

function laduj(s) { const p = s.czyja, nowe = []; while (s.kr.length < 3) { if (!s.taliaD.length) { if (!s.stosD.length) break; s.taliaD = tasuj(s.stosD, losS(s)); s.stosD = []; } const k = s.taliaD.pop(); s.kr.push({ k, st: 0 }); nowe.push(k); }
  for (const x of s.kr) if (x.st) x.st--; for (const m of s.pole[p]) if (m && m.st) m.st--; dobierz(s, p); s.krok = 0; mow(s, () => `koniec tury${nowe.length ? `, do krainy ${nowe.map(karta).join(' ')}` : ''}`); }
const tura = s => { s.faza = 'tura'; s.tura = s.czyja; s.akt = null; };
function czekaj(s, x, faza, p) { s.akt = x; s.faza = faza; s.tura = p; return true; }
const damy = (s, p, bez = -1) => s.pole[p].flatMap((m, i) => i !== bez && m && m.st === 0 && jest(m, 12) ? [i] : []), wolneRuny = (s, p) => s.pole[p].flatMap((m, i) => m && m.d < 0 && m.st === 0 ? [i] : []);
export const celeTap = (s, p) => { const L = [], byly = s.akt.byly; s.kr.forEach((x, i) => { if (x.st < 2 && S(x.k) !== 2 && !byly.includes('r' + i)) L.push('r' + i); }); s.pole[1 - p].forEach((m, i) => { if (m && m.st < 2 && !byly.includes('e' + i) && (m.d < 0 ? S(m.k) !== 2 : kolD(m) !== 2 && s.akt.n === 2)) L.push('e' + i); }); return L; };
// rozpatruje kolejkę do pierwszej decyzji
function dalej(s) {
  while (!s.koniec && s.kol.length) { const x = s.kol.shift(), p = x.p, q = 1 - p;
    if (x.e === 'efekt') { if (x.c === 0) { if (s.rece[q].length) return czekaj(s, x, 'zrzuc', q); mow(s, () => `${N[q]}: nie ma run do odrzucenia`); } else if (x.c === 1) { const n = dobierz(s, p, 2); mow(s, () => `${N[p]}: dobrane ${n}`); if (s.rece[p].length) return czekaj(s, x, 'zrzuc', p); }
      else if (x.c === 3) { s.akt = x; x.n = 2; x.byly = []; if (celeTap(s, p).length) return czekaj(s, x, 'tap', p); } else if (s.rany[p].length) return czekaj(s, x, 'wymiana', p); }
    else if (x.e === 'cios' || x.e === 'duch') { if (!x.spr && damy(s, p, x.e === 'duch' ? x.i : -1).length) return czekaj(s, x, 'obrona', p);
      if (x.e === 'duch') { const m = s.pole[p][x.i], pas = m.st > 0; mow(s, () => `${karta(m.d)} na odrzucone${pas ? ` razem z ${karta(m.k)}` : ''}`); duchPrecz(s, m); if (pas) { s.pole[p][x.i] = null; odrzuc(s, p, m.k); } }
      else if (s.rany[p].length >= 5) { s.koniec = true; s.win = q; mow(s, () => `szóste trafienie: ${N[p]}`); } else if (s.rece[p].length) return czekaj(s, x, 'rana', p); }
    else if (x.e === 'runaz') { if (wolneRuny(s, p).length) return czekaj(s, x, 'runaz', p); } else if (x.e === 'zrzutS') return czekaj(s, x, 'zrzuc', p); else if (x.e === 'tapS') return czekaj(s, x, 'tapS', p); }
  if (!s.koniec) tura(s);
}
function atakuj(s, r, x) {
  const p = s.czyja, q = 1 - p, t = [r.h, ...r.c.map(y => kartaZ(s, p, y))], u = uklad(t), M = r.d.map(i => s.pole[p][i]), co = r.t < 0 ? N[q] : karta(s.pole[q][r.t].d); mow(s, () => `${M.map(m => karta(m.d)).join(' ')} atakuje (${co}): ${u} ${t.map(karta).join(' ')}, płaci ${karta(kartaZ(s, p, x))}, oddana ${karta(r.h)}`);
  zuzyj(s, p, x); for (const m of M) m.st++; zReki(s, p, r.h); s.rece[q].push(r.h); s.jawne[q].push(r.h); s.krok = 2;
  if (r.t >= 0) s.kol.push({ e: 'duch', p: q, i: r.t }); else { if (r.d.length > 1) { const n = dobierz(s, q, r.d.length - 1); mow(s, () => `${N[q]} dobiera ${n}`); } for (let i = 0; i < r.d.length; i++) s.kol.push({ e: 'cios', p: q }); }
  if (s.pelna) { const c = S(r.h), pasD = (u === 'kolor' || u === 'poker') && kolD(M[0]) === c, n = (u === 'poker' ? 1 : 0) + (pasD ? 1 : 0); for (let i = 0; i < n; i++) s.kol.push({ e: 'efekt', p, c }); if (n) mow(s, () => `premia: efekt ${ZNAK[c]}${n > 1 ? ' dwa razy' : ''}`); }
}
function przywolaj(s, r, x) { const p = s.czyja, d = s.kr[r.i].k, m = s.pole[p][r.y]; mow(s, () => `przywołany ${karta(d)} na ${karta(m.k)}, płaci ${karta(kartaZ(s, p, x))}`); zuzyj(s, p, x); s.kr.splice(r.i, 1); m.d = d; mow(s, () => ['aktywny', 'uśpiony', 'ślepy'][m.st]); s.krok = 1; }
const mocy = (s, d) => { const p = s.czyja, L = [], j = joker(d); if (j || R(d) === 11) { if (s.stos.length && s.pole[p].includes(null)) L.push('gora'); if (wolneRuny(s, p).length) L.push('wlasna'); if (wolneRuny(s, 1 - p).length) L.push('jego'); } if ((j || R(d) === 13) && s.rany[1 - p].length < 5) L.push('cios'); return L; };
function moc(s, m) { const p = s.czyja, q = 1 - p; if (m === 'gora') { const k = s.stos.pop(); s.pole[p][s.pole[p].indexOf(null)] = { k, st: 0, d: -1 }; mow(s, () => `z odrzuconych na pole ${karta(k)}`); } else if (m === 'cios') { dobierz(s, q); mow(s, () => `cios w: ${N[q]} (dobiera 1)`); s.kol.push({ e: 'cios', p: q }); } else { s.kol.push({ e: 'runaz', p: m === 'jego' ? q : p }); mow(s, () => m === 'jego' ? `${N[q]} ma odrzucić aktywną runę` : 'odrzuca własną runę'); } }
function koniecTury(s) {
  const T = s.totem; s.totem = null; if (T) { const p = s.czyja; if (T.c === 1) { s.rece[p].push(T.k); s.jawne[p].push(T.k); mow(s, () => `totem ${karta(T.k)} wraca na rękę`); } else { if (T.c === 2) { const i = leczy(s, p, T.k); if (i >= 0) { const w = s.rany[p].splice(i, 1)[0]; mow(s, () => `wyleczona rana ${karta(w.k)}`); odrzuc(s, p, w.k); } } mow(s, () => `totem ${karta(T.k)} na odrzucone`); odrzuc(s, p, T.k); } }
  s.kol.push({ e: 'nowa' });
}
const leczy = (s, p, k) => { let b = -1; s.rany[p].forEach((w, i) => { if (!w.z && (S(w.k) === S(k) || R(w.k) === R(k)) && b < 0) b = i; }); return b; };
function zmiana(s) { s.nr++; if (s.nr >= 2 * MAXT) { s.koniec = true; s.win = -2; return; } if (s.czyja) s.pauza++; s.czyja = 1 - s.czyja; laduj(s); }
// koniec tury czeka, aż rozpatrzą się efekty odrzuconego totemu
const dalejT = s => { const i = s.kol.findIndex(x => x.e === 'nowa'); if (i < 0) return dalej(s); const n = s.kol.splice(i, 1); dalej(s); if (s.koniec) return; if (s.faza === 'tura') { zmiana(s); if (!s.koniec) tura(s); } else s.kol.push(...n); };

function waga(s, r) {
  const p = s.tura, q = 1 - p; if (typeof r === 'number') { const w = 12 - s.rece[p].filter(k => k !== r && (R(k) === R(r) || S(k) === S(r))).length * 2; return Math.max(1, s.faza === 'start' ? R(r) : w); }
  if (typeof r === 'string') return { koniec: .4, dosc: .3, przyjmij: s.rany[p].length >= 5 ? .001 : 1.5, gora: 3, wlasna: .3, jego: 3, cios: 6, wez: 6 }[r] ?? 1;
  if (r.a === 'runa') return 9 - .3 * s.rece[p].filter(k => R(k) === R(r.k)).length; if (r.a === 'atak') return r.t < 0 ? (s.rany[q].length + r.d.length > 5 ? 200 : 8 + 4 * (r.d.length - 1)) : 5; if (r.a === 'duch') return s.pole[p][r.y].st ? 3 : 6;
  if (r.a === 'efekt') return s.krok < 2 && s.nr > 1 ? .7 : [2.5, 2, 1.5, s.rany[p].some(w => w.z) ? 2 : .2][kolD(s.pole[p][r.i])]; if (r.a === 'ofiara') { const d = s.pole[p][r.i].d; return R(d) === 13 || joker(d) ? 3 : 1; } if (r.a === 'totem') return 4; if (r.a === 'dama') return s.rany[p].length >= 5 ? 200 : 2;
  if (r.a === 'tap') return r.x[0] === 'e' ? (s.pole[q][r.x[1]].d >= 0 ? 6 : 3) : .3; if (r.a === 'wymiana') return s.rany[p][r.i].z ? 4 : .5; return 1;
}
const G = {
  id: 'olm', nazwa: 'Olm', krotko: 'Pojedynek na sześć trafień: na runy wchodzą duchy, atak to układ z pola i ręki, a kartę z ręki oddajesz przeciwnikowi', plik: 'wybrane/inne-olm.txt',
  wersja: 'we dwoje z botem. Runy pod duchami są widoczne (autor woli grać z pamięci). ♠ usypia tylko karty przeciwnika i duchy w krainie. Totem ♥ leczy pierwszą pasującą ranę. Po 60 turach na gracza remis.',
  opcje: [{ id: 'zasady', nazwa: 'Zasady', lista: [['p', 'pełne (strażnicy, premie za układy, totemy)'], ['w', 'prostsze na pierwszą partię (bez tych trzech)']] }],
  mecz: () => ({ n: 2 }), nazwy: () => N,
  rozdaj(m, l) { const t = tasuj(talia(1, 10), l), d = tasuj([...talia(11, 13), ...JOK], l); return { n: 2, pelna: m.o.zasady !== 'w', rece: [t.splice(0, 6), t.splice(0, 6)], jawne: [[], []], pole: [0, 1].map(() => Array(6).fill(null)), rany: [[], []], kr: [], talia: t, stos: [], taliaD: d, stosD: [], totem: null, czyja: 0, tura: 0, faza: 'start', krok: 0, wyb: [null, null], kol: [], akt: null, plac: null, ost: null, nr: 0, win: -1, pauza: 0, koniec: false, op: null, ziarno: Math.floor(l() * 1e9) }; },
  talia: () => [...talia(1, 13), ...JOK], karty: s => [...s.talia, ...s.stos, ...s.rece.flat(), ...s.taliaD, ...s.stosD, ...s.kr.map(x => x.k), ...s.rany.flat().map(w => w.k), ...s.pole.flat().flatMap(m => m ? [m.k, ...(m.d >= 0 ? [m.d] : [])] : []), ...(s.totem ? [s.totem.k] : [])],
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura, q = 1 - p, H = s.rece[p];
    if (s.faza === 'start' || s.faza === 'zrzuc' || s.faza === 'rana') return H.slice(); if (s.faza === 'zaplac') return s.plac.op.map(x => ({ a: 'plac', x })); if (s.faza === 'moc') return s.plac.op.slice(); if (s.faza === 'runaz') return wolneRuny(s, p).map(i => ({ a: 'runaz', i }));
    if (s.faza === 'obrona') return [...damy(s, p, s.akt.e === 'duch' ? s.akt.i : -1).map(i => ({ a: 'dama', i })), 'przyjmij']; if (s.faza === 'wymiana') return [...s.rany[p].map((_, i) => ({ a: 'wymiana', i })), 'dosc'];
    if (s.faza === 'tapS') return s.kr.map((_, i) => ({ a: 'tap', x: 'r' + i })); if (s.faza === 'tap') return [...celeTap(s, p).map(x => ({ a: 'tap', x })), 'dosc'];
    const L = [], U = uzywalne(s, p), P = s.pole[p];
    if (s.krok === 0 && P.includes(null)) { for (const k of H) L.push({ a: 'runa', k }); if (s.pelna && !s.totem) for (let c = 0; c < 4; c++) if (duchy(s, p).filter(m => m.st < 2 && kolD(m) === c).length >= 3) for (const k of H) L.push({ a: 'totem', k, c }); }
    if (s.krok < 2) s.kr.forEach((d, i) => { if (!d.st) P.forEach((m, y) => { if (m && m.d < 0 && m.st < 2 && placaZa(s, p, d.k, y, U).length) L.push({ a: 'duch', i, y }); }); });
    const G1 = P.flatMap((_, i) => gotowyD(s, p, i) ? [i] : []);
    if (s.nr > 1 && G1.length) { const cele = [-1, ...s.pole[q].flatMap((m, i) => m && m.d >= 0 && m.st < 2 ? [i] : [])], kombi = [], trojki = [];
      for (const h of H) for (let a = 0; a < U.length; a++) { const x = U[a], kx = kartaZ(s, p, x), px = placi(s, p, x); if (px && R(kx) === R(h)) kombi.push([h, [x]]); for (let b = a + 1; b < U.length; b++) { const y = U[b]; if (!px && !placi(s, p, y)) continue; const u = uklad([h, kx, kartaZ(s, p, y)]); if (u === 'trójka') trojki.push([h, [x, y]]); else if (u) kombi.push([h, [x, y]]); } }
      for (const [h, c] of kombi) for (const d of G1) for (const t of cele) L.push({ a: 'atak', d: [d], t, h, c });
      if (s.pelna && trojki.length) for (const r of [11, 12, 13, 0]) { const D = G1.filter(i => r ? !joker(P[i].d) && R(P[i].d) === r : joker(P[i].d)); for (let m = 3; m < 1 << D.length; m++) { const d = D.filter((_, i) => m >> i & 1); if (d.length > 1) for (const [h, c] of trojki) L.push({ a: 'atak', d, t: -1, h, c }); } } }
    for (const i of G1) L.push({ a: 'efekt', i }); if (s.nr > 1) P.forEach((m, i) => { if (m && m.d >= 0 && m.st === 0 && mocy(s, m.d).length) L.push({ a: 'ofiara', i }); });
    if (s.totem && s.totem.c === 0 && s.stos.length) L.push('wez'); L.push('koniec'); return L;
  },
  graj(s, r) {
    const p = s.tura, q = 1 - p, x = s.akt;
    if (s.faza === 'start') { s.wyb[p] = r; if (!p) { s.tura = 1; return; } const [a, b] = s.wyb; s.wyb = [null, null]; for (const [g, k] of [[0, a], [1, b]]) { zReki(s, g, k); s.pole[g][s.pole[g].indexOf(null)] = { k, st: 0, d: -1 }; } s.ost = { a, b, kto: R(a) === R(b) ? -1 : R(a) > R(b) ? 0 : 1 }; s.pauza++; s.tura = 0; if (s.ost.kto < 0) return; s.czyja = s.ost.kto; laduj(s); s.kol.push({ e: 'zrzutS', p: s.czyja }, { e: 'tapS', p: 1 - s.czyja }); return dalej(s); }
    if (s.faza === 'zrzuc') { zReki(s, p, r); mow(s, () => `odrzucone ${karta(r)}`); odrzuc(s, p, r); }
    else if (s.faza === 'rana') { zReki(s, p, r); s.rany[p].push({ k: r, z: false }); mow(s, () => `rana ${karta(r)} (${s.rany[p].length}/6)`); }
    else if (s.faza === 'zaplac') { const z = s.plac.r; s.plac = null; if (z.a === 'atak') atakuj(s, z, r.x); else przywolaj(s, z, r.x); }
    else if (s.faza === 'moc') { s.plac = null; moc(s, r); }
    else if (s.faza === 'runaz') { const m = s.pole[p][r.i]; s.pole[p][r.i] = null; mow(s, () => `odrzucona runa ${karta(m.k)}`); odrzuc(s, p, m.k); }
    else if (s.faza === 'obrona') { if (r === 'przyjmij') { s.kol.unshift({ ...x, spr: true }); mow(s, () => 'nie broni się'); } else { const m = s.pole[p][r.i]; mow(s, () => `poświęcona ${karta(m.d)}, atak odparty`); duchPrecz(s, m); } }
    else if (s.faza === 'wymiana') { if (r === 'dosc') mow(s, () => 'bez wymiany rany'); else { const w = s.rany[p][r.i], reka = s.rece[p].length; if (dobierz(s, p)) { const k = s.rece[p].splice(reka, 1)[0]; s.rany[p][r.i] = { k, z: false }; mow(s, () => `rana ${karta(w.k)} wymieniona na ${karta(k)}`); odrzuc(s, p, w.k); } } }
    else if (s.faza === 'tapS') { const d = s.kr[r.x[1]]; d.st = 1; mow(s, () => `usypia ducha ${karta(d.k)} w krainie`); }
    else if (s.faza === 'tap') { if (r === 'dosc') mow(s, () => 'nie usypia więcej'); else { const i = +r.x.slice(1), o = r.x[0] === 'r' ? s.kr[i] : s.pole[q][i], duch = r.x[0] === 'e' && o.d >= 0; o.st++; mow(s, () => `${karta(duch ? o.d : o.k)} ${o.st > 1 ? 'ślepnie' : 'zasypia'}`); x.n -= duch ? 2 : 1; x.byly.push(r.x); if (x.n > 0 && celeTap(s, p).length) return; } }
    else if (r === 'koniec') koniecTury(s); else if (r === 'wez') { const k = s.stos.pop(), T = s.totem.k; s.rece[p].push(k); s.jawne[p].push(k); s.totem = null; mow(s, () => `z odrzuconych na rękę ${karta(k)}, totem ${karta(T)} odrzucony`); odrzuc(s, p, T); }
    else if (r.a === 'runa') { zReki(s, p, r.k); s.pole[p][s.pole[p].indexOf(null)] = { k: r.k, st: 0, d: -1 }; s.krok = 1; mow(s, () => `runa ${karta(r.k)}`); } else if (r.a === 'totem') { zReki(s, p, r.k); s.totem = { k: r.k, c: r.c, zuz: false }; s.krok = 1; mow(s, () => `totem ${ZNAK[r.c]} z ${karta(r.k)}`); }
    else if (r.a === 'efekt') { const m = s.pole[p][r.i], c = kolD(m); m.st++; mow(s, () => `${karta(m.d)}: efekt ${ZNAK[c]}`); s.kol.push({ e: 'efekt', p, c }); }
    else if (r.a === 'ofiara') { const m = s.pole[p][r.i], d = m.d; duchPrecz(s, m); s.krok = 2; mow(s, () => `poświęcony ${karta(d)}`); const op = mocy(s, d); if (op.length > 1) { s.plac = { op }; s.faza = 'moc'; return; } moc(s, op[0]); }
    else { const op = r.a === 'atak' ? r.c.filter(y => placi(s, p, y)) : placaZa(s, p, s.kr[r.i].k, r.y, uzywalne(s, p)); if (op.length > 1) { s.plac = { r, op }; s.faza = 'zaplac'; mow(s, () => r.a === 'atak' ? 'atak' : `przywołuje ${karta(s.kr[r.i].k)}`); return; } if (r.a === 'atak') atakuj(s, r, op[0]); else przywolaj(s, r, op[0]); }
    dalejT(s);
  },
  sam: s => s.faza !== 'tura' && s.faza !== 'start' && G.ruchy(s).length === 1, naraz: s => s.faza === 'start', jawny: s => s.faza !== 'start',
  wynik(s) { const w = s.win; return { punkty: w < 0 ? [0, 0] : w ? [-1, 1] : [1, -1], opis: `<strong>${w < 0 ? 'Remis: 60 tur bez rozstrzygnięcia' : w ? 'Bot trafił szósty raz' : 'Szóste trafienie: wygrywasz'}</strong>` }; },
  koniecMeczu: m => { if (!m.nr) return null; const x = m.punkty[0]; return { wygrana: x > 0 ? true : x < 0 ? false : null, tekst: x > 0 ? 'Wygrana' : x < 0 ? 'Przegrana' : 'Remis' }; },
  // ukryte: ręka rywala poza kartami, które dostał jawnie, i kolejność obu talii
  losuj(s, ja, l) { const d = kopia(s), q = 1 - ja, zn = s.jawne[q], u = tasuj([...s.rece[q].filter(k => !zn.includes(k)), ...s.talia], l), n = s.rece[q].length - zn.length; d.rece[q] = [...u.splice(0, n), ...zn]; d.talia = u; tasuj(d.taliaD, l); d.ziarno = Math.floor(l() * 1e9); if (d.wyb[q] !== null) d.wyb[q] = d.rece[q][Math.floor(l() * d.rece[q].length)]; return d; },
  horyzont: 24, ocena(s) { let v; if (s.koniec) v = s.win < 0 ? 0 : s.win ? -1 : 1; else { const f = p => 1.2 * s.rany[1 - p].length + .08 * s.rany[1 - p].length ** 2 + s.pole[p].reduce((a, m) => a + (!m ? 0 : (m.d >= 0 ? .75 : .25) - .08 * m.st), 0) + .14 * Math.min(9, s.rece[p].length); v = Math.tanh((f(0) - f(1)) / 4) * .95; } return [v, -v]; },
  // bot: z ataków o tym samym celu i premii zostawia kilka, runy z powtórzoną wartością i kolorem bez zmian
  kandydaci(s, L) { if (s.faza !== 'tura' || L.length < 14) return L; const p = s.tura, ile = new Map(), out = []; for (const r of L) { if (r.a !== 'atak') { out.push(r); continue; } const kc = r.c.map(x => kartaZ(s, p, x)), u = uklad([r.h, ...kc]), pr = u === 'kolor' || u === 'poker' ? (u === 'poker' ? 1 : 0) + (kolD(s.pole[p][r.d[0]]) === S(r.h) ? 1 : 0) : 0, k = `${r.t}|${pr}|${r.d.length}`, n = ile.get(k) || 0; if (n < 3) { ile.set(k, n + 1); out.push(r); } } return out; },
  szybki(s, L, l) { let suma = 0; const W = L.map(r => { const v = waga(s, r); suma += v; return v; }); let x = l() * suma; for (let i = 0; i < L.length; i++) if ((x -= W[i]) <= 0) return L[i]; return L[L.length - 1]; },
  tokeny(s, r) { const z = x => x === 20 ? 't' : x >= 10 ? 'd' + (x - 10) : 'f' + x; return r.a === 'runa' ? ['k' + r.k, 'runa'] : r.a === 'totem' ? ['k' + r.k, 'totem' + r.c] : r.a === 'duch' ? ['r' + r.i, 'f' + r.y] : r.a === 'atak' ? [...r.d.map(i => 'f' + i), ...r.c.map(z), 'k' + r.h, r.t < 0 ? 'cel' : 'e' + r.t] : r.a === 'efekt' || r.a === 'ofiara' ? ['f' + r.i, r.a] : r.a === 'plac' ? [z(r.x)] : r.a === 'tap' ? [r.x] : r.a === 'wymiana' ? ['d' + r.i] : ['f' + r.i]; },
  etap: s => s.faza, jednostka: 'wygrana 1, przegrana -1', testM: 32, bezPunktow: true, tytul: (m, s) => `tura ${Math.floor(s.nr / 2) + 1}`,
  opis(s, r) { if (s.faza === 'start') return ''; const d = kopia(s); d.op = []; G.graj(d, r); return d.op.join(', '); },
  zdarzenia(s, r, przed) { const o = s.ost; return !o || o === przed ? [] : [`na start ${N[0]} ${karta(o.a)}, ${N[1]} ${karta(o.b)}: ${o.kto < 0 ? 'remis, jeszcze raz' : o.kto ? 'zaczyna Bot' : 'zaczynasz'}`]; },
  etykieta(s, r) {
    const p = s.tura; if (typeof r === 'number') return `${{ start: 'Połóż', zrzuc: 'Odrzuć', rana: 'Rana:' }[s.faza]} ${nazwa(r)}`; if (typeof r === 'string') return { koniec: 'Koniec tury', dosc: s.faza === 'tap' ? 'Wystarczy' : 'Nie wymieniam', przyjmij: s.akt && s.akt.e === 'duch' ? 'Oddaję ducha' : 'Przyjmuję cios', gora: `Połóż ${s.stos.length ? nazwa(s.stos.at(-1)) : ''} z odrzuconych`, wlasna: 'Odrzuć swoją runę', jego: 'Przeciwnik odrzuca runę', cios: 'Cios w przeciwnika', wez: `Totem: weź ${s.stos.length ? nazwa(s.stos.at(-1)) : ''}` }[r];
    const m = i => nazwa(s.pole[p][i].d); return r.a === 'runa' ? `Połóż runę ${nazwa(r.k)}` : r.a === 'totem' ? `Totem ${ZNAK[r.c]} z ${nazwa(r.k)}` : r.a === 'duch' ? `Przywołaj ${nazwa(s.kr[r.i].k)} na ${nazwa(s.pole[p][r.y].k)}` : r.a === 'atak' ? `${r.d.map(m).join(' ')} atakuje ${r.t < 0 ? 'przeciwnika' : nazwa(s.pole[1 - p][r.t].d)}: ${uklad([r.h, ...r.c.map(x => kartaZ(s, p, x))])}, oddaję ${nazwa(r.h)}` : r.a === 'efekt' ? `${m(r.i)}: ${EF[kolD(s.pole[p][r.i])]}` : r.a === 'ofiara' ? `Poświęć ${m(r.i)}` : r.a === 'plac' ? `Płacę ${nazwa(kartaZ(s, p, r.x))}` : r.a === 'dama' ? `Poświęć ${m(r.i)}: odparcie` : r.a === 'wymiana' ? `Wymień ranę ${nazwa(s.rany[p][r.i].k)}` : r.a === 'runaz' ? `Odrzuć runę ${nazwa(s.pole[p][r.i].k)}` : (o => `Uśpij ${nazwa(o.d >= 0 ? o.d : o.k)}`)(r.x[0] === 'r' ? s.kr[r.x[1]] : s.pole[1 - p][r.x[1]]);
  },
  potwierdz: (s, r) => G.etykieta(s, r),
  uklady: s => [['Para', '5♣ 5♥', 'jedna z pola, druga z ręki'], ['Strit', '6♦ 7♣ 8♦', 'as jest przed dwójką'], ['Kolor', '3♥ 6♥ 9♥', s.pelna ? 'atakuje duch tego koloru: dodatkowo efekt koloru' : ''], ...(s.pelna ? [['Poker', '4♣ 5♣ 6♣', 'efekt koloru; z duchem tego koloru dwa razy'], ['Trójka', '2♣ 2♥ 2♦', 'tylko z 2-4 duchami tej samej figury naraz: tyle ciosów, ilu duchów']] : [])],
  wyjasnij: s => ['Cel: sześć razy trafić bota. Tura: połóż najwyżej jedną runę, potem przywołuj duchy, potem atakuj. Przywołanie zamyka kładzenie runy, atak i ofiara zamykają przywołania.', 'Stany: zwykła karta jest aktywna; „śpi” (bokiem) może być tylko dodatkiem do układu; „ślepa” nie działa wcale. Na początku twojej tury każda twoja karta budzi się o jeden stopień.',
    'Przywołanie: duch z krainy, potem twoja runa bez ducha, na której ma stanąć. Płacisz, usypiając aktywną runę (albo zakrywając ranę); jedna z tych dwóch run musi mieć kolor ducha. Joker (★) wchodzi za każdy kolor i ma kolor runy pod sobą.', 'Atak: aktywny duch, karty układu z pola lub ran, karta z ręki, na końcu cel (bot albo jego duch). Duch zasypia, jedna aktywna karta układu też, a kartę z ręki oddajesz botowi.', 'Trafiony gracz kładzie kartę z ręki jako ranę; ranami też można płacić, ale wtedy zostają zakryte (w nawiasie). Trafiony duch znika, a jeśli spał, znika też runa pod nim.',
    `Moc (zamiast ataku, usypia ducha): ♣ ${EF[0]}, ♦ ${EF[1]}, ♠ ${EF[2]} (nie ♥; duch na runie liczy się za dwie), ♥ ${EF[3]}.`, 'Poświęcenie aktywnego ducha: W runa z odrzuconych na twoje pole, odrzucenie swojej albo cudzej aktywnej runy; K cios w przeciwnika (nie szósty); D odpiera atak na ciebie albo innego ducha; ★ jako dowolny.',
    ...(s.pelna ? ['Strażnicy: odrzucony as usypia, a dziesiątka budzi wszystkie odkryte karty swojego koloru na polach i w krainie; właściciel dostaje efekt tego koloru.', 'Totem: mając trzy odkryte duchy jednego koloru, możesz zamiast runy położyć kartę z ręki jako totem na tę turę. ♣ wierzchnia odrzucona na rękę, ♦ totem płaci jak rana i wraca, ♠ śpiące karty w kolorze totemu też płacą, ♥ na koniec tury leczy ranę zgodną z totemem kolorem albo liczbą.'] : [])],
  widok(s, ja, U) {
    const q = 1 - ja, gra = U.gram && s.faza === 'tura', st = x => x === 1 ? '<small>śpi</small>' : x === 2 ? '<small>ślepa</small>' : '', kl = (k, x) => `karta k${joker(k) ? 3 : S(k)}${x ? ' st' + x : ''}`;
    const miejsce = (m, t) => !m ? '<span class="pusto"></span>' : U.cel(t, m.d >= 0 ? `${nazwa(m.d)}<small>na ${nazwa(m.k)}</small>${st(m.st)}${U.moc(m.d)}` : `${nazwa(m.k)}${st(m.st)}`, kl(m.d >= 0 ? (joker(m.d) ? K(S(m.k), 11) : m.d) : m.k, m.st) + (m.d >= 0 ? ' duch' : ''));
    const pole = (p, t) => `<div class="olm">${s.pole[p].map((m, i) => miejsce(m, t + i)).join('')}</div>`, rany = p => `<div class="rany"><span>rany ${s.rany[p].length}/6</span>${s.rany[p].map((w, i) => p === ja ? U.cel('d' + i, w.z ? `(${nazwa(w.k)})` : nazwa(w.k), 'mala' + (w.z ? '' : ' k' + S(w.k))) : `<span>${w.z ? `(${nazwa(w.k)})` : karta(w.k)}</span>`).join('')}${p === ja && s.totem && s.czyja === ja ? U.cel('t', `totem ${nazwa(s.totem.k)}`, 'mala') : ''}${p === q ? (s.totem && s.czyja === q ? `<span>totem ${karta(s.totem.k)}</span>` : '') + U.cel('cel', 'Bot', 'mala') : ''}</div>`;
    const kraina = `<div class="olm kraina">${s.kr.map((x, i) => U.cel('r' + i, nazwa(x.k) + st(x.st) + U.moc(x.k), kl(x.k, x.st))).join('')}</div>`, H = s.rece[ja].slice().sort((a, b) => R(a) - R(b) || S(a) - S(b)), T = gra && s.krok === 0 ? [0, 1, 2, 3].filter(c => G.ruchy(s).some(r => r.a === 'totem' && r.c === c)) : [];
    const reka = `<div class="karty">${H.map(k => U.cel('k' + k, nazwa(k), `karta k${S(k)}`)).join('')}${gra ? (s.krok === 0 && s.pole[ja].includes(null) ? U.cel('runa', 'Połóż runę') : '') + T.map(c => U.cel('totem' + c, `Totem ${ZNAK[c]}`)).join('') + (duchy(s, ja).length ? U.cel('efekt', 'Moc') + (s.nr > 1 ? U.cel('ofiara', 'Poświęć') : '') : '') : ''}</div>`;
    const a = s.akt, pyt = !U.gram ? '' : { start: 'Wybierz runę na pole; kto pokaże wyższą, zaczyna (as najniższy).', zaplac: 'Czym płacisz?', moc: 'Poświęcony duch: co robi?', runaz: 'Którą aktywną runę odrzucasz?', rana: 'Trafienie: która karta z ręki zostaje raną?', wymiana: '♥: którą ranę wymieniasz na wierzchnią kartę talii?', tapS: 'Pierwsza runda: uśpij jednego ducha w krainie, zanim bot zacznie przywoływać.', tap: `♠: kogo usypiasz? Zostało ${a ? a.n : 0} (duch na runie liczy się za 2).`, zrzuc: a && a.e === 'zrzutS' ? 'Zaczynasz, więc odrzuć jedną kartę.' : a && a.c === 1 ? '♦: odrzuć jedną kartę.' : '♣ bota: odrzuć jedną kartę.', obrona: a ? `Bot atakuje ${a.e === 'duch' ? `ducha ${karta(s.pole[ja][a.i].d)}` : 'ciebie'}: poświęcasz damę?` : '',
      tura: `${s.krok === 0 ? 'Połóż runę, przywołaj' : s.krok === 1 ? 'Przywołaj' : 'Atakuj'}${s.krok < 2 ? (s.nr > 1 ? ' ducha albo atakuj' : ' ducha (w pierwszej rundzie bez ataków)') : ''}, albo zakończ turę.` }[s.faza];
    const zn = s.jawne[q]; return { info: [`talia ${s.talia.length}`, `odrzucone ${s.stos.length ? `${s.stos.length}, wierzch ${karta(s.stos.at(-1))}` : 0}`], gracze: { [q]: { info: `ręka ${s.rece[q].length}${zn.length ? `, w tym ${zn.map(karta).join(' ')}` : ''}` }, [ja]: { info: '' } }, srodek: `${pole(q, 'e')}${rany(q)}${kraina}${rany(ja)}${pole(ja, 'f')}`, reka, pytanie: pyt };
  },
};
export default G;
