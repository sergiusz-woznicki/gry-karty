// Hex (Ákos Plesznivy, deck.unlessgames.com/hex): trzy postacie naprzeciw trzech, cztery klasy; tura = akcja duża i mała. Zasady: gry/wybrane/inne-hex.txt.
// s.pole[p][i]: null albo { f: figura, hp: 3-1, z: karta życia albo -1, c: karta przygotowana albo -1, j: czar rywalowi znany, u: null | { k, i: miejsce wiedźmy rywala, nr: tura rzucenia }, bil: zadał już cios w tej turze, lecz: wiedźma już leczyła }.
// s.pula[p]: figury jeszcze niewystawione, s.lup[p]: pokonane figury przeciwnika, s.odl[p]: [{ k, nr }] odłożone akcje, s.du / s.ma: ile zostało akcji dużych i małych. Dużą można wydać jako małą.
// Fazy: start (wystawianie 1-2-2-1), wejscie (wystawienie na puste miejsce, akcja mała), tura. Czerwone (♥♦) zaczynają: s.start.
import { S, R, K, karta, ranga, usun, talia, ZNAK, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const N = ['Ty', 'Bot'], MAXT = 60, JOK = [K(4, 1), K(4, 2)], KTO = { 11: 'łucznik', 12: 'wiedźma', 13: 'wojownik', 0: 'złodziej' }, CO = { 11: 'strzała', 12: 'czar', 13: 'broń' };
const klasa = f => S(f) === 4 ? 0 : R(f), nazwa = k => S(k) === 4 ? '★' : ranga(R(k)) + ZNAK[S(k)], mow = (s, f) => { if (s.op) s.op.push(f()); }, T3 = [0, 1, 2];
const losS = s => () => { s.ziarno = (s.ziarno * 1103515245 + 12345) % 2147483648; return s.ziarno / 2147483648; };
export const cios = k => R(k) === 1 ? 11 : R(k), zycie = z => z < 0 ? 0 : R(z);
// czy karta wystarczy: siła co najmniej jak obie karty życia, przy drugim kolorze o 1 więcej; wiedźma nie patrzy na swoją, złodziej ma kolor karty
export function trafia(a, k, b, plus = -1) {
  const c = klasa(a.f), x = cios(k) + (plus >= 0 ? cios(plus) : 0); if (c === 12) return x >= zycie(b.z); const inny = c && (S(k) !== S(a.f) || (plus >= 0 && S(plus) !== S(a.f))) ? 1 : 0; return x >= Math.max(zycie(a.z), zycie(b.z)) + inny; }
export const zdejmie = (k, u) => R(u) === 10 || (R(u) === 1 ? R(k) === 1 || R(k) === 10 : R(k) <= R(u));
export const skradnie = (k, c) => cios(k) >= R(c); // przygotowany as jak as życia: najsłabszy
const spal = (s, p, k) => { if (k >= 0) s.stos[p].push(k); };
function dobierz(s, p, n) { let i = 0; for (; i < n; i++) { if (!s.talie[p].length) { if (!s.stos[p].length) break; s.talie[p] = tasuj(s.stos[p], losS(s)); s.stos[p] = []; mow(s, () => 'spalone przetasowane'); } s.rece[p].push(s.talie[p].pop()); } return i; }
const opisz = (s, p, i) => `${KTO[klasa(s.pole[p][i].f)]} ${karta(s.pole[p][i].f)}`;
function zdejmij(s, p, i) { const m = s.pole[p][i]; spal(s, 1 - p, m.u.k); m.u = null; } // urok z postaci gracza p wraca na spalone rywala
function zUroku(s, p, w) { T3.forEach(i => { const m = s.pole[p][i]; if (m && m.u && m.u.i === w) { zdejmij(s, p, i); mow(s, () => `urok z: ${opisz(s, p, i)} znika`); } }); } // urok wiedźmy z miejsca w na polu gracza p
function trafienie(s, p, i, j) { // postać i gracza p trafia postać j rywala
  const q = 1 - p, m = s.pole[q][j]; s.pole[p][i].bil = true; m.hp--; if (m.hp === 2) { mow(s, () => 'zostają 2 życia'); return; }
  if (m.hp === 1) { spal(s, q, m.z); mow(s, () => `zostaje 1 życie, karta życia ${karta(m.z)} spalona`); m.z = -1; return; }
  mow(s, () => 'postać ginie'); spal(s, q, m.z); spal(s, q, m.c); if (m.u) spal(s, p, m.u.k); if (klasa(m.f) === 12) zUroku(s, p, j); s.lup[p].push(m.f); s.pole[q][j] = null;
  const w = s.pole[p][j]; if (w && klasa(w.f) === 13 && w.c >= 0) { mow(s, () => `broń ${karta(w.c)} pęka`); spal(s, p, w.c); w.c = -1; }
  if (s.lup[p].length >= s.cel) { s.koniec = true; s.win = p; s.pauza++; }
}
const dziury = (s, p) => s.pula[p].length > 0 && s.pole[p].includes(null);
function nowaTura(s, p) { s.czyja = s.tura = p; s.du = 1; s.ma = 1; s.faza = dziury(s, p) ? 'wejscie' : 'tura'; for (const m of s.pole[p]) if (m) m.bil = false; }
function koniecTury(s) { const p = s.czyja, n = dobierz(s, p, 6 - s.rece[p].length - s.odl[p].length); if (n) mow(s, () => `dobiera ${ile_(n, 'kartę', 'karty', 'kart')}`); s.pauza++; if (++s.nr >= 2 * MAXT) { s.koniec = true; return; } nowaTura(s, 1 - p); }
const stare = (s, p) => s.odl[p].filter(x => x.nr < s.nr);
const malą = s => { if (s.ma) s.ma--; else s.du--; };

function ruchyT(s) {
  const p = s.tura, q = 1 - p, H = s.rece[p], L = [], P = s.pole[p], E = s.pole[q], mala = s.ma + s.du > 0, duza = s.du > 0;
  P.forEach((m, i) => { if (!m || m.u) return; const c = klasa(m.f), bije = !m.bil;
    if (c === 11) { if (mala) for (const k of H) L.push({ a: 'napnij', i, k }); if (bije) E.forEach((e, j) => { if (!e) return; if (mala && m.c >= 0 && trafia(m, m.c, e)) L.push({ a: 'pusc', i, j }); if (duza) for (const k of H) if (trafia(m, k, e)) L.push({ a: 'strzal', i, k, j }); else if (m.c >= 0 && trafia(m, k, e, m.c)) L.push({ a: 'strzal', i, k, j, d: 1 }); }); }
    else if (c === 12) { if (!mala) return; for (const k of H) if (S(k) === S(m.f)) L.push({ a: 'czar', i, k }); if (m.c < 0) return; if (bije && E[i] && trafia(m, m.c, E[i])) L.push({ a: 'uderz', i }); if (!m.lecz) P.forEach((x, j) => { if (x) L.push({ a: 'lecz', i, j }); }); E.forEach((e, j) => { if (e && (!e.u || e.u.i === i)) L.push({ a: 'urok', i, j }); }); }
    else if (c === 13) { if (duza) for (const k of H) L.push({ a: 'bron', i, k }); if (mala && bije && m.c >= 0 && E[i] && trafia(m, m.c, E[i])) L.push({ a: 'tnij', i }); }
    else E.forEach((e, j) => { if (!e || j === i) return; for (const k of H) { if (mala && e.c >= 0 && ((klasa(e.f) === 12 && !e.j) || skradnie(k, e.c))) L.push({ a: 'kradnij', i, k, j }); if (duza && bije && trafia(m, k, e)) L.push({ a: 'noz', i, k, j }); } }); });
  if (mala) { P.forEach((m, j) => { if (m && m.u && s.nr >= m.u.nr + 3) for (const k of H) if (zdejmie(k, m.u.k)) L.push({ a: 'zdejmij', k, j }); }); for (const k of H) { L.push({ a: 'wymien', k }); L.push({ a: 'odloz', k }); } }
  const O = stare(s, p); for (const x of O) L.push({ a: 'wez', k: x.k }); if (O.length > 2) L.push('duza'); return L;
}
// waga ruchu na oko (szybki gracz i dogrywki)
function waga(s, r) {
  const p = s.tura, q = 1 - p, P = s.pole[p], E = s.pole[q], gdy = (e, k) => 7 + (e.hp === 1 ? 8 : 0) - (k === undefined ? 0 : cios(k) * .15); if (r === 'koniec') return .15; if (r === 'duza') return 3; const m = r.i === undefined ? null : P[r.i], e = r.j === undefined ? null : E[r.j];
  switch (r.a) {
    case 'wystaw': { const v = R(r.k); return klasa(r.f) === 12 ? 1 + v * .1 : 1 + (v > 3 && v < 9 ? .6 : 0); }
    case 'strzal': case 'noz': return gdy(e, r.k) - (r.d ? .5 : 0); case 'pusc': return gdy(e) + 1; case 'uderz': case 'tnij': return gdy(E[r.i]) + 1.5;
    case 'napnij': return m.c >= 0 && cios(m.c) >= cios(r.k) ? .05 : S(r.k) === S(m.f) ? 1.2 + cios(r.k) * .12 : .6;
    case 'bron': { const x = E[r.i], stara = m.c >= 0 && x && trafia(m, m.c, x); return stara ? .05 : x && trafia(m, r.k, x) ? 5 : .15; }
    case 'czar': return m.c >= 0 && cios(m.c) >= cios(r.k) ? .05 : 1.5 + cios(r.k) * .15; case 'lecz': { const x = P[r.j]; return x.hp === 3 ? .02 : (3 - x.hp) * (1 + zycie(m.c) * .2); } case 'urok': return e.u ? .1 : 1.2 + (e.c >= 0 ? 1 : 0) + e.hp * .3;
    case 'kradnij': return S(r.k) === 4 ? 0 : 1 + (E[r.j].j || klasa(e.f) !== 12 ? 1 : cios(r.k) * .1); case 'zdejmij': return 3; case 'wymien': return R(r.k) > 1 && R(r.k) < 5 ? .7 : .1; case 'odloz': return .35; case 'wez': return 1.2;
  } return .1;
}
const strona = (s, p) => s.lup[p].length * 3.2 + s.pole[p].reduce((a, m) => a + (m ? m.hp + (m.z >= 0 ? .035 * R(m.z) : 0) + (m.c >= 0 ? .35 : 0) - (m.u ? .8 : 0) + (klasa(m.f) === 12 && !m.lecz ? .3 : 0) : 2.6), 0) + s.odl[p].length * .15 + s.rece[p].reduce((a, k) => a + (cios(k) > 7 ? .1 : 0), 0);

const G = {
  id: 'hex', nazwa: 'Hex', krotko: 'Trzy postacie naprzeciw trzech: łucznik, wiedźma, wojownik i złodziej; karta z ręki to życie, cios, czar albo odłożona akcja (w stronę War Chest)', plik: 'wybrane/inne-hex.txt',
  wersja: 'pojedynek z botem. Czerwone zaczynają, kolory zmieniają się co partię; pierwsza tura jest skrócona do jednej akcji (moja poprawka). Karty, której zmiana jest zbędna, nie trzeba osobno spalać: nowa sama zastępuje starą. Po 60 turach na gracza remis.',
  opcje: [{ id: 'cel', nazwa: 'Gra do', lista: [[3, '3 pokonanych'], [4, '4 pokonanych'], [5, '5 pokonanych (długa)']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), nazwy: () => N,
  rozdaj(m, l) {
    const kol = p => p === m.start ? [1, 2] : [0, 3], s = { n: 2, cel: +m.o.cel || 3, start: m.start, rece: [[], []], talie: [0, 1].map(p => tasuj(talia(1, 10, kol(p)), l)), stos: [[], []], odl: [[], []], pula: [0, 1].map(p => [...talia(11, 13, kol(p)), JOK[p]]), lup: [[], []], pole: [[null, null, null], [null, null, null]], du: 0, ma: 0, czyja: m.start, tura: m.start, faza: 'start', nr: 0, win: -1, pauza: 0, koniec: false, ziarno: Math.floor(l() * 1e9), op: null };
    for (const p of [0, 1]) s.rece[p] = s.talie[p].splice(0, 6); return s;
  },
  talia: () => [...talia(1, 13), ...JOK], karty: s => [...[s.rece, s.talie, s.stos, s.pula, s.lup].flat(2), ...s.odl.flat().map(x => x.k), ...s.pole.flat().flatMap(m => m ? [m.f, m.z, m.c, m.u ? m.u.k : -1].filter(k => k >= 0) : [])],
  ruchy(s) { if (s.koniec) return []; const p = s.tura; if (s.faza !== 'tura' && !s.rece[p].length) { const O = stare(s, p); return O.length ? O.map(x => ({ a: 'wez', k: x.k })) : ['koniec']; } /* wszystko odłożone: najpierw trzeba wziąć kartę */ if (s.faza !== 'tura') return s.pula[p].flatMap(f => s.rece[p].flatMap(k => T3.filter(i => !s.pole[p][i]).map(i => ({ a: 'wystaw', f, k, i })))); return [...ruchyT(s), 'koniec']; },
  graj(s, r) {
    const p = s.tura, q = 1 - p, P = s.pole[p], E = s.pole[q], m = r.i === undefined ? null : P[r.i], zReki = () => usun(s.rece[p], r.k), kto = i => opisz(s, p, i), cel = j => opisz(s, q, j);
    if (r.a === 'wystaw') {
      usun(s.pula[p], r.f); zReki(); P[r.i] = { f: r.f, hp: 3, z: r.k, c: -1, j: false, u: null, bil: false, lecz: false }; mow(s, () => `wystawia: ${kto(r.i)} z życiem ${karta(r.k)}`);
      if (s.faza === 'start') { dobierz(s, p, 1); const n = s.pole.flat().filter(Boolean).length; if (n === 6) { nowaTura(s, s.start); s.ma = 0; /* pierwsza tura tylko z akcją dużą: bez tego zaczynający wygrywa 69% */ } else s.tura = s.czyja = n === 1 || n === 2 || n === 5 ? 1 - s.start : s.start; return; }
      malą(s); if (dziury(s, p) && s.ma + s.du > 0) return; s.faza = 'tura'; if (s.ma + s.du === 0 && !stare(s, p).length) koniecTury(s); return;
    }
    if (r === 'koniec') { mow(s, () => 'koniec tury'); return koniecTury(s); }
    if (r === 'duza') { const O = stare(s, p).slice(0, 3); for (const x of O) { s.odl[p].splice(s.odl[p].indexOf(x), 1); s.rece[p].push(x.k); } s.du++; mow(s, () => 'bierze trzy odłożone karty: dodatkowa akcja duża'); return; }
    if (r.a === 'wez') { const x = s.odl[p].find(y => y.k === r.k); s.odl[p].splice(s.odl[p].indexOf(x), 1); s.rece[p].push(r.k); s.ma++; mow(s, () => 'bierze odłożoną kartę: dodatkowa akcja mała'); return; }
    if (r.a === 'strzal' || r.a === 'noz' || r.a === 'bron') s.du--; else malą(s);
    if (r.a === 'napnij' || r.a === 'bron' || r.a === 'czar') { const st = m.c; zReki(); mow(s, () => `${kto(r.i)}: ${r.a === 'napnij' ? 'strzała ' + karta(r.k) : r.a === 'bron' ? 'broń ' + karta(r.k) : 'zakryty czar' + (p ? '' : ' ' + karta(r.k))}${st >= 0 ? `, ${karta(st)} spalona` : ''}`); spal(s, p, st); m.c = r.k; m.j = r.a !== 'czar'; }
    else if (r.a === 'strzal') { zReki(); spal(s, p, r.k); const c = m.c; if (r.d) { spal(s, p, c); m.c = -1; } mow(s, () => `${kto(r.i)} strzela ${karta(r.k)}${r.d ? ` i strzałą ${karta(c)}` : ''} w: ${cel(r.j)}`); trafienie(s, p, r.i, r.j); }
    else if (r.a === 'pusc' || r.a === 'uderz' || r.a === 'tnij') { const c = m.c, j = r.a === 'pusc' ? r.j : r.i; if (r.a !== 'tnij') { spal(s, p, c); m.c = -1; } mow(s, () => `${kto(r.i)} ${r.a === 'pusc' ? 'puszcza strzałę' : r.a === 'uderz' ? 'uderza czarem' : 'tnie bronią'} ${karta(c)} w: ${cel(j)}`); trafienie(s, p, r.i, j); }
    else if (r.a === 'noz') { zReki(); spal(s, p, r.k); mow(s, () => `${kto(r.i)} dźga ${karta(r.k)} w: ${cel(r.j)}`); trafienie(s, p, r.i, r.j); }
    else if (r.a === 'lecz') { const x = P[r.j], c = m.c; spal(s, p, x.z); mow(s, () => `${kto(r.i)} leczy: ${kto(r.j)} ma 3 życia, karta ${karta(c)}${x.z >= 0 ? ` zamiast ${karta(x.z)}` : ''}`); x.z = c; x.hp = 3; m.c = -1; m.lecz = true; }
    else if (r.a === 'urok') { const c = m.c; m.c = -1; mow(s, () => `${kto(r.i)} rzuca urok ${karta(c)} na: ${cel(r.j)}`); zUroku(s, q, r.i); E[r.j].u = { k: c, i: r.i, nr: s.nr }; }
    else if (r.a === 'kradnij') { const e = E[r.j], c = e.c; zReki(); spal(s, p, r.k); if (skradnie(r.k, c)) { mow(s, () => `${kto(r.i)} kartą ${karta(r.k)} kradnie ${CO[klasa(e.f)]} ${karta(c)}: ${cel(r.j)}`); spal(s, q, c); e.c = -1; } else { mow(s, () => `${kto(r.i)} kartą ${karta(r.k)} próbuje ukraść czar ${karta(c)}: za słaba, ${cel(r.j)} go zachowuje`); e.j = true; } }
    else if (r.a === 'zdejmij') { zReki(); spal(s, p, r.k); mow(s, () => `kartą ${karta(r.k)} zdejmuje urok ${karta(P[r.j].u.k)} z: ${kto(r.j)}`); zdejmij(s, p, r.j); }
    else if (r.a === 'wymien') { zReki(); spal(s, p, r.k); mow(s, () => `wymienia ${karta(r.k)} na nową`); dobierz(s, p, 1); }
    else if (r.a === 'odloz') { zReki(); s.odl[p].push({ k: r.k, nr: s.nr }); mow(s, () => `odkłada zakrytą kartę${p ? '' : ' ' + karta(r.k)}: mała akcja na później`); }
    if (!s.koniec && s.ma + s.du === 0 && !stare(s, p).length) koniecTury(s);
  },
  jawny: () => true,
  wynik(s) { const w = s.win; return { punkty: w < 0 ? [0, 0] : w ? [-1, 1] : [1, -1], opis: `<strong>${w < 0 ? `Remis: ${MAXT} tur bez rozstrzygnięcia` : w ? 'Bot wygrywa' : 'Wygrywasz'}</strong><br>pokonani ${s.lup[0].length} : ${s.lup[1].length}` }; },
  koniecMeczu: m => { if (!m.nr) return null; const x = m.punkty[0]; return { wygrana: x > 0 ? true : x < 0 ? false : null, tekst: x > 0 ? 'Wygrana' : x < 0 ? 'Przegrana' : 'Remis' }; },
  // ukryte: ręka, talia, odłożone i zakryty czar rywala (jego kolor znany: kolor wiedźmy); własna talia: kolejność
  losuj(s, ja, l) {
    const d = kopia(s), q = 1 - ja, cz = d.pole[q].filter(m => m && m.c >= 0 && klasa(m.f) === 12 && !m.j), u = tasuj([...d.rece[q], ...d.talie[q], ...d.odl[q].map(x => x.k), ...cz.map(m => m.c)], l);
    for (const m of cz) { const i = u.findIndex(k => S(k) === S(m.f)); m.c = u.splice(i, 1)[0]; } d.odl[q].forEach(x => { x.k = u.pop(); }); d.rece[q] = u.splice(0, d.rece[q].length); d.talie[q] = u; tasuj(d.talie[ja], l); d.ziarno = Math.floor(l() * 1e9); return d;
  },
  horyzont: 18, ocena(s) { const v = s.koniec ? (s.win < 0 ? 0 : s.win ? -1 : 1) : Math.tanh((strona(s, 0) - strona(s, 1)) * .17) * .95; return [v, -v]; },
  // bot: wystawianie i zbędne przygotowania skrócone do najlepszych na oko, ciosy wszystkie
  kandydaci(s, L) { if (L.length < 12) return L; const v = L.map(r => [r, waga(s, r)]).sort((a, b) => b[1] - a[1]), ile = {}, out = []; for (const [r, x] of v) { const g = typeof r === 'string' ? r : r.a === 'wystaw' ? 'w' + r.f : `${r.a}${r.i ?? ''}${r.j ?? ''}`; ile[g] = (ile[g] || 0) + 1; if (ile[g] <= (r.a === 'wystaw' ? 3 : 2) && (x > .06 || typeof r === 'string')) out.push(r); } return out; },
  szybki(s, L, l) { let t = 0; const W = L.map(r => { const w = Math.max(.001, waga(s, r)); t += w * w; return w * w; }); let x = l() * t; for (let i = 0; i < L.length; i++) if ((x -= W[i]) <= 0) return L[i]; return L[L.length - 1]; },
  tokeny: (s, r) => { const f = 'f' + r.i, k = 'k' + r.k, c = 'c' + r.i, e = 'e' + (r.j ?? r.i); return { wystaw: ['p' + r.f, k, f], strzal: [f, k, e], noz: [f, k, e], napnij: [f, k, 'lad'], pusc: [c, e], tnij: [c, e], uderz: [c, 'uderz'], lecz: [c, 'f' + r.j], urok: [c, e], czar: [f, k], bron: [f, k], kradnij: [f, k, 'x' + r.j], zdejmij: [k, 'f' + r.j], wymien: [k, 'wym'], odloz: [k, 'odl'], wez: ['o' + r.k] }[r.a]; },
  etap: s => s.faza, jednostka: 'wygrana 1, przegrana -1', testM: 32, bezPunktow: true, tytul: (m, s) => s.faza === 'start' ? 'wystawianie' : `tura ${Math.floor(s.nr / 2) + 1}`,
  opis(s, r) { const d = kopia(s); d.op = []; G.graj(d, r); return d.op.join(', '); },
  etykieta(s, r) {
    const p = s.tura, f = i => nazwa(s.pole[p][i].f), e = j => nazwa(s.pole[1 - p][j].f), k = r.k === undefined ? '' : nazwa(r.k); if (typeof r === 'string') return r === 'koniec' ? 'Koniec tury' : 'Trzy odłożone: akcja duża'; const c = r.i !== undefined && s.pole[p][r.i] && s.pole[p][r.i].c >= 0 ? nazwa(s.pole[p][r.i].c) : '';
    return { wystaw: () => `Wystaw ${nazwa(r.f)} z życiem ${k}`, strzal: () => `${f(r.i)} strzela ${k}${r.d ? ` + ${c}` : ''} w ${e(r.j)}`, noz: () => `${f(r.i)} dźga ${k} w ${e(r.j)}`, napnij: () => `${f(r.i)}: strzała ${k} na później`, pusc: () => `${f(r.i)} puszcza ${c} w ${e(r.j)}`, tnij: () => `${f(r.i)} tnie ${c} w ${e(r.i)}`, uderz: () => `${f(r.i)} uderza ${c} w ${e(r.i)}`, lecz: () => `${f(r.i)} leczy ${f(r.j)} kartą ${c}`, urok: () => `${f(r.i)} rzuca urok ${c} na ${e(r.j)}`, czar: () => `${f(r.i)}: czar ${k}`, bron: () => `${f(r.i)}: broń ${k}`, kradnij: () => `${f(r.i)} okrada ${e(r.j)} kartą ${k}`, zdejmij: () => `Zdejmij urok z ${f(r.j)} kartą ${k}`, wymien: () => `Wymień ${k}`, odloz: () => `Odłóż ${k} na później`, wez: () => `Weź ${k}: akcja mała` }[r.a]();
  },
  potwierdz: (s, r) => G.etykieta(s, r),
  wyjasnij: s => [`Cel: pokonać ${s.cel} postacie bota. Tura: jedna akcja duża i jedna mała albo dwie małe (w pierwszej turze partii tylko jedna). Potem dobierasz do 6 kart.`, 'Życie: postać zaczyna z trzema. Po drugim trafieniu traci kartę życia i wtedy trafia ją każda karta. Każda postać zadaje najwyżej jeden cios na turę.',
    'Trafienie: karta ciosu musi być co najmniej tak wysoka, jak obie karty życia, twojej postaci i celu. Musi być o 1 wyższa, gdy ma inny kolor niż twoja postać. As w ataku bije wszystko (11), jako życie jest najsłabszy (1).',
    '<b>W łucznik</b>, dowolny cel. Duża: strzał kartą z ręki. Mała: strzała na później albo wypuszczenie jej. Gdy karta z ręki nie wystarcza, strzała się do niej dodaje.', '<b>D wiedźma</b>, tylko karty jej koloru. Mała: zakryty czar. Mała: rzucenie go, czyli cios w postać naprzeciwko (swojego życia nie liczy), leczenie do 3 żyć z nową kartą życia (raz na wiedźmę) albo urok.',
    'Urok: postać nic nie robi. Można go zdjąć najwcześniej po jednej straconej turze: mała akcja i karta równa albo niższa od uroku. Asa zdejmuje as albo 10, dziesiątkę każda karta. Znika też ze śmiercią wiedźmy i gdy rzuci ona następny.', '<b>K wojownik</b>, tylko naprzeciwko. Duża: broń z ręki. Mała: cios bronią, broń zostaje. Pęka, gdy postać naprzeciwko zginie.', '<b>★ złodziej</b>, tylko dwie postacie nie naprzeciwko. Duża: cios kartą z ręki. Mała: kradzież strzały, broni albo czaru kartą co najmniej równą (przygotowany as liczy się wtedy jako 1); oba wypadają.',
    'Małe akcje każdego: wymiana karty z ręki, zdjęcie uroku, odłożenie zakrytej karty. Odłożoną bierzesz w późniejszej turze i masz dodatkową małą akcję; trzy naraz dają dużą.', 'Po śmierci swojej postaci zaczynasz turę od wystawienia nowej: to mała akcja.'],
  widok(s, ja, U) {
    const q = 1 - ja, gra = U.gram && s.faza === 'tura', wyst = U.gram && s.faza !== 'tura', zyc = m => `<small>${'●'.repeat(m.hp)}${'○'.repeat(3 - m.hp)} ${m.z >= 0 ? karta(m.z) : 'bez karty'}</small>`;
    const postac = (p, m, i) => { const t = (p === ja ? 'f' : 'e') + i; if (!m) return p === ja && wyst ? U.cel(t, 'wolne', 'pole') : '<span class="pole pusto"></span>'; return U.cel(t, `<b>${karta(m.f)}</b><small>${KTO[klasa(m.f)]}</small>${U.moc(m.f)}${zyc(m)}${m.u ? `<small>urok ${karta(m.u.k)}</small>` : ''}`, `pole${m.u ? ' urok' : ''}`); };
    const przyg = (p, m, i) => { if (!m || m.c < 0) return '<span></span>'; const h = `<small>${CO[klasa(m.f)]}</small> ${p === ja || m.j ? karta(m.c) : '?'}`; return U.cel((p === ja ? 'c' : 'x') + i, h, 'pole niskie'); };
    const rzad = (f, p) => s.pole[p].map((m, i) => f(p, m, i)).join(''), H = s.rece[ja].slice().sort((a, b) => S(a) - S(b) || R(a) - R(b)), L = gra ? G.ruchy(s) : [], jest = a => L.some(r => r.a === a);
    const lista = t => t.length ? t.slice().sort((a, b) => S(a) - S(b) || R(a) - R(b)).map(karta).join(' ') : '—', inf = p => `pokonani <b>${s.lup[p].length}/${s.cel}</b>${s.lup[p].length ? ' ' + s.lup[p].map(karta).join(' ') : ''}${p === q ? ` · ręka ${s.rece[q].length}${s.odl[q].length ? ` · odłożone ${s.odl[q].length}` : ''}` : ''} · talia ${s.talie[p].length}<br>w odwodzie ${lista(s.pula[p])}<br>spalone ${lista(s.stos[p])}`;
    const przy = gra ? [jest('napnij') && U.cel('lad', 'Strzała na później'), jest('uderz') && U.cel('uderz', 'Uderz czarem'), jest('wymien') && U.cel('wym', 'Wymień kartę'), jest('odloz') && U.cel('odl', 'Odłóż na później')].filter(Boolean).join('') : '';
    const odl = s.odl[ja].length ? `<div class="karty"><small>odłożone</small>${s.odl[ja].map(x => gra ? U.cel('o' + x.k, nazwa(x.k), `karta mala k${S(x.k)}`) : karta(x.k)).join(' ')}</div>` : '', pula = wyst ? `<div class="karty">${s.pula[ja].map(f => U.cel('p' + f, nazwa(f) + U.moc(f), `karta k${S(f) === 4 ? 3 : S(f)}`)).join('')}</div>` : '';
    const akcje = [s.du ? ile_(s.du, 'duża', 'duże', 'dużych') : '', s.ma ? ile_(s.ma, 'mała', 'małe', 'małych') : ''].filter(Boolean).join(' i ');
    const pyt = !U.gram ? '' : s.faza === 'start' ? 'Wystaw postać: figura, karta życia z ręki, miejsce.' : s.faza === 'wejscie' ? 'Na puste miejsce wystaw nową postać (akcja mała): figura, karta życia, miejsce.' : `Akcje: ${akcje || 'już żadnej, możesz wziąć odłożoną kartę'}. Wskaż postać i kartę z ręki, potem cel; przygotowaną kartę i cel; albo kartę i przycisk.`;
    return { info: [], gracze: { [q]: { info: inf(q) }, [ja]: { info: inf(ja) } }, srodek: `<div class="hex">${rzad(postac, q)}${rzad(przyg, q)}${rzad(przyg, ja)}${rzad(postac, ja)}</div>${odl}`, reka: `${pula}<div class="karty">${H.map(k => U.kz(k)).join('')}</div>${przy ? `<div class="karty">${przy}</div>` : ''}`, pytanie: pyt };
  },
};
export default G;
