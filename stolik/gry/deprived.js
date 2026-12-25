// Deprived! (Giang Hoang, Quan Tran, 2020): cztery rzędy kart (książki, medale, serca, miecze), dwie akcje w turze, wygrywa prestiż albo ostatni żywy. Zasady: gry/wybrane/inne-deprived.txt, pomiary: sim/deprived.mjs.
// s.g[p]: { b: bohater, hp, max, pkt, rz: [♣, ♦, ♥, ♠] (od spodu), uz: rzędy użyte w tej turze }. s.akcje: ile akcji zostało, s.dob: ile razy już dobierał w turze, s.znane[p]: karty ręki wzięte waletem, które wszyscy widzieli.
// Fazy: wymiana (początek), tura, placi (s.plac kart), bierze (walet: s.plac kart z odrzuconych), dama (s.czeka: { p, c, q, kto: [kto jeszcze ma damę i może zablokować] }).
// O damę pytany jest tylko ten, kto ją ma; „nie” nie zostawia śladu w dzienniku, a rada liczy odpowiedź od razu, więc bot nie zdradza, że miał wybór.
import { S, R, K, talia, karta, karty, kart, usun, ranga, ZNAK, sortuj, NAZWY } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const KSIAZKI = 0, MEDALE = 1, SERCA = 2, MIECZE = 3, UCZONY = 0, SPRYCIARZ = 1, ZWINNY = 2, POCZCIWY = 3; const RZEDY = ['książki', 'medale', 'serca', 'miecze'], BOH = ['Uczony', 'Spryciarz', 'Zwinny', 'Poczciwy'], MOCB = ['zaczyna i ma na start 2 karty więcej', 'zaczyna z 3 punktami prestiżu', 'na początku wymienia dowolne karty i może uruchamiać rzędy już w pierwszej turze', 'ma 20 życia i leczy się do 30'];
const IM = { 2: ['Ty', 'Bot'], 3: ['Ty', 'Lewy', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'] }, KOGO = { Ty: 'ciebie', Bot: 'bota', Lewy: 'Lewego', Górny: 'Górnego', Prawy: 'Prawego' };
const JOKERY = [K(4, 0), K(4, 1)], T54 = [...talia(2, 14), ...JOKERY], T35 = [...[0, 1, 2, 3].flatMap(c => [2, 3, 4, 5, 6, 14].map(r => K(c, r))), ...[11, 12, 13].flatMap(r => [0, 1, 2].map(c => K(c, r))), ...JOKERY], T50 = T54.filter(k => S(k) === 4 || R(k) !== 10);
const jok = k => S(k) === 4, ran = k => jok(k) ? 15 : R(k), liczba = k => !jok(k) && R(k) < 11, nazwa = k => jok(k) ? '★' : ranga(R(k)) + ZNAK[S(k)], mow = (s, f) => { if (s.op) s.op.push(f()); };
/** Siła rzędu: najwyższa karta, as to o 1 więcej niż to, co pod nim. */
export const sila = rz => { let a = 0; for (const k of rz) a = R(k) === 14 ? a + 1 : R(k); return a; };
/** Ile kart kosztuje wyłożenie r na rząd o sile a. */
export const koszt = (a, r) => a ? (r === a + 1 ? 0 : r - a) : r === 2 ? 0 : r - 1;
export const zyje = (s, p) => s.g[p].hp > 0; const zywi = s => s.g.flatMap((g, p) => g.hp > 0 ? [p] : []), losS = s => () => { s.ziarno = (s.ziarno * 1103515245 + 12345) % 2147483648; return s.ziarno / 2147483648; };
const zReki = (s, p, k) => { usun(s.rece[p], k); const i = s.znane[p].indexOf(k); if (i >= 0) s.znane[p].splice(i, 1); return k; };
const PUSTA = '<b>talia się skończyła</b>, ta runda jest ostatnia';
function dobierz(s, p, n) { const b = s.talia.length; if (b && n) s.brano = true; while (n-- > 0 && s.talia.length) s.rece[p].push(s.talia.pop()); if (b && !s.talia.length) s.zd.push(PUSTA); }
/** Zwycięzcy: ostatni żywy albo najwięcej prestiżu, przy równym życie; puste, gdy ty odpadasz, a gra jeszcze by trwała. */
export function zwyciezcy(s) { const z = zywi(s); if (z.length === 1) return z; if (!s.koniecTalii && !zyje(s, 0)) return []; const w = p => s.g[p].pkt * 1000 + s.g[p].hp, m = Math.max(...z.map(w)); return z.filter(p => w(p) === m); }
function dzialaj(s, p, c, q) {
  const g = s.g[p], v = sila(g.rz[c]); if (c === KSIAZKI) return dobierz(s, p, v); if (c === MEDALE) { g.pkt += v; return; } if (c === SERCA) { g.hp = Math.min(g.max, g.hp + v); return; }
  for (let i = 1; i < s.n; i++) { const x = (p + i) % s.n, w = s.g[x]; if (!zyje(s, x) || (q !== undefined && q !== x)) continue; w.hp -= v; if (w.hp > 0) continue; w.hp = 0; s.kosz.push(...s.rece[x].splice(0), ...w.rz.flat()); w.rz = [[], [], [], []]; s.znane[x] = []; s.zd.push(`<b>${x ? `${IM[s.n][x]} odpada` : 'odpadasz'}</b>`); }
  if (zywi(s).length < 2 || (!zyje(s, 0) && !s.proba)) { s.koniec = true; s.pauza++; }
}
function koniecTury(s) { const p = s.tura; s.akcje = 2; s.dob = 0; s.g[p].uz = [0, 0, 0, 0]; let q = p, dookola = false; do { q = (q + 1) % s.n; if (q === s.start) dookola = true; } while (!zyje(s, q)); if (dookola) { s.runda++; if (!s.talia.length) { s.koniec = s.koniecTalii = true; s.pauza++; return; } if (s.zegar && !s.brano) { const k = s.talia.pop(); s.kosz.push(k); s.zd.push(`w tej rundzie nikt nie wziął karty z talii, odpada ${karta(k)}`); if (!s.talia.length) s.zd.push(PUSTA); } s.brano = false; } s.tura = q; }
// --- ocena kart i ruchów na oko (dogrywki bota, wybór kart do zapłaty) ---
const WK = [1.15, 1, .55, 1.1]; // ile wart jest punkt siły rzędu
function trzymaj(s, p, k) { if (!liczba(k)) return { 14: 3.2, 11: 2.6, 12: 3, 13: 3.2, 15: .8 }[ran(k)]; const c = S(k), a = sila(s.g[p].rz[c]), r = R(k); if (r <= a) return .1 + r * .01; const x = koszt(a, r); return WK[c] * (4.5 - x * .55 + (r - a) * .2); }
function zaplaty(s) { const p = s.tura, n = s.plac, t = s.rece[p].map(k => [k, trzymaj(s, p, k)]).sort((a, b) => a[1] - b[1] || a[0] - b[0]).map(x => x[0]), b = t.slice(0, n), L = [b]; for (let i = n - 1; i >= 0; i--) for (const k of t.slice(n, n + 3)) L.push([...b.filter((_, j) => j !== i), k]); return L.map(m => ({ a: 'placi', m: m.sort((a, b) => a - b) })); }
const podzbiory = (t, n) => n ? t.flatMap((k, i) => podzbiory(t.slice(i + 1), n - 1).map(x => [k, ...x])) : [[]];
// odpowiedź damą: blokuje cios śmiertelny i duże rzędy, im więcej dam na ręce, tym chętniej
export function blokuje(s, d = 0) { const { p, c, q } = s.czeka, ja = s.tura, v = sila(s.g[p].rz[c]), dam = s.rece[ja].filter(k => ran(k) === 12).length, zostalo = s.talia.length + (s.kosz.length > 6 ? 3 : 0); if (c === MIECZE && q !== undefined && q !== ja) return false; if (c === MIECZE && v >= s.g[ja].hp) return true; const x = c === KSIAZKI ? Math.min(v, s.talia.length) * 1.1 : c === SERCA ? Math.min(v, s.g[p].max - s.g[p].hp) * .5 : v; return x >= (s.n > 2 && c !== MIECZE ? 6 : 4) + d - (dam > 1 ? 1 : 0) - (zostalo < 6 ? 1.5 : 0); }
function ocen(s, r) {
  const p = s.tura, g = s.g[p]; if (r === 'd') return s.dob ? 2.3 : s.akcje > 1 ? 1.7 : 1.1; if (r === 'koniec') return 0;
  if (r.a === 'uruchom') { const v = sila(g.rz[r.c]); return r.c === KSIAZKI ? Math.min(v, s.talia.length) * 1.1 : r.c === MEDALE ? v * (s.talia.length < 8 ? 1.3 : 1) : r.c === SERCA ? Math.min(v, g.max - g.hp) * (g.hp < 9 ? .9 : .45) : r.q === undefined ? s.g.reduce((a, w, q) => a + (q === p || w.hp <= 0 ? 0 : v >= w.hp ? 12 : v * .7), 0) : v >= s.g[r.q].hp ? 99 : v * (s.g[r.q].hp < 10 ? 1.3 : 1); }
  if (r.a === 'wyloz') { const a = sila(g.rz[S(r.k)]), x = R(r.k); return WK[S(r.k)] * (x - a) * 1.5 - koszt(a, x) * .75 + (a ? 0 : .8); } if (r.a === 'as') return WK[r.c] * 1.6 + sila(g.rz[r.c]) * .1;
  if (r.a === 'krol') { const w = s.g[r.q].rz[r.c]; return WK[r.c] * (sila(w) - sila(w.slice(0, -1))) * 1.3 - .8; } if (r.a === 'walet') return 2.4; return s.talia.length < 5 ? s.kosz.length * .1 : -1;
}
const G = {
  id: 'deprived', nazwa: 'Deprived!', krotko: 'Cztery rzędy kart: dobieranie, prestiż, leczenie i atak. Większy skok kosztuje więcej kart, a wygrywa prestiż albo nokaut', plik: 'wybrane/inne-deprived.txt',
  wersja: '2, 3 albo 4 osoby, z botami. Bohaterów losuje aplikacja. O damę pyta tylko wtedy, gdy ją masz; bot nie zdradza, że mógł jej użyć. Gdy odpadniesz, gra się kończy.',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['2', 'we dwoje, 35 kart'], ['3', '3 osoby'], ['4', '4 osoby']] }, { id: 'miecze', nazwa: 'Miecze (3-4 osoby)', lista: [['wszyscy', 'biją wszystkich rywali naraz'], ['jeden', 'oryginał: jednego wybranego']] }], testOpcje: o => o.osob !== '2' || o.miecze === 'wszyscy',
  mecz: (o, l) => ({ n: +o.osob, start: Math.floor(l() * +o.osob) }), nazwy: m => IM[m.n],
  rozdaj(m, l) {
    const n = m.n, boh = tasuj([0, 1, 2, 3], l).slice(0, n), u = boh.indexOf(UCZONY), t = tasuj((n === 2 ? T35 : T50).slice(), l), start = u < 0 ? m.start : u;
    return { n, talia: t, rece: boh.map(() => t.splice(0, 5)), znane: boh.map(() => []), kosz: [], g: boh.map(b => ({ b, hp: b === POCZCIWY ? 20 : 15, max: b === POCZCIWY ? 30 : 20, pkt: b === SPRYCIARZ ? 3 : 0, rz: [[], [], [], []], uz: [0, 0, 0, 0] })), poza: [], zegar: true, brano: false, wszyscy: n > 2 && m.o.miecze !== 'jeden', start, tura: start, faza: 'wymiana', akcje: 2, dob: 0, plac: 0, runda: 0, czeka: null, zd: [], op: null, ziarno: Math.floor(l() * 2 ** 31), koniecTalii: false, proba: false, pauza: 0, koniec: false };
  },
  talia: s => s ? s.n === 2 ? T35 : T50 : T54, karty: s => [...s.talia, ...s.rece.flat(), ...s.kosz, ...s.poza, ...s.g.flatMap(g => g.rz.flat())],
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura, h = s.rece[p], g = s.g[p];
    if (s.faza === 'wymiana') return g.b === ZWINNY ? ['zostaw', ...[1, 2, 3, 4, 5].flatMap(n => podzbiory(h.slice().sort((a, b) => a - b), n)).map(m => ({ a: 'wymiana', m }))] : ['zostaw', 'wymien'];
    if (s.faza === 'dama') return h.some(k => ran(k) === 12) ? ['dama', 'nie'] : ['nie']; if (s.faza === 'placi') return zaplaty(s); if (s.faza === 'bierze') return podzbiory(s.kosz.filter(liczba).sort((a, b) => a - b), s.plac).map(m => ({ a: 'bierze', m }));
    const L = [], wrog = []; for (let q = 0; q < s.n; q++) if (q !== p && zyje(s, q)) wrog.push(q); let akcja = false;
    for (const k of h) { const r = ran(k); if (r === 11 && s.kosz.some(liczba)) L.push({ a: 'walet', k }); if (r === 13) for (const q of wrog) s.g[q].rz.forEach((x, c) => { if (x.length) L.push({ a: 'krol', k, q, c }); }); if (r === 15 && s.kosz.length) L.push({ a: 'joker', k });
      if (!s.akcje) continue; if (r === 14) g.rz.forEach((x, c) => { if (x.length) { L.push({ a: 'as', k, c }); akcja = true; } }); if (r < 11) { const a = sila(g.rz[S(k)]); if (r > a && h.length > koszt(a, r)) { L.push({ a: 'wyloz', k }); akcja = true; } } }
    if (s.akcje) { if (s.talia.length) { L.push('d'); akcja = true; } if (s.runda || g.b === ZWINNY) g.rz.forEach((x, c) => { if (!x.length || g.uz[c] || (c === KSIAZKI && !s.talia.length)) return; akcja = true; if (c === MIECZE && !s.wszyscy) for (const q of wrog) L.push({ a: 'uruchom', c, q }); else L.push({ a: 'uruchom', c }); }); }
    if (!akcja) L.push('koniec'); return L;
  },
  zaznacz(s, t) { if (s.faza === 'wymiana') return s.g[s.tura].b === ZWINNY ? { a: 'wymiana', m: t.slice().sort((a, b) => a - b) } : null; return t.length === s.plac ? { a: s.faza, m: t.slice().sort((a, b) => a - b) } : null; },
  zaznaczalne: s => s.faza === 'bierze' ? s.kosz.filter(liczba) : s.rece[s.tura], pola: s => !['wymiana', 'placi', 'bierze'].includes(s.faza),
  graj(s, r) {
    const p = s.tura, g = s.g[p], im = IM[s.n]; s.zd = [];
    if (s.faza === 'wymiana') { const m = r === 'zostaw' ? [] : r === 'wymien' ? s.rece[p].slice() : r.m; mow(s, () => m.length ? `wymienia ${m.length === 5 ? 'całą rękę' : kart(m.length).replace('karta', 'kartę')}` : 'zostawia rękę'); for (const k of m) usun(s.rece[p], k); s.rece[p].push(...s.talia.splice(-m.length || s.talia.length, m.length)); s.talia.unshift(...m); const q = (p + 1) % s.n; s.tura = q; if (q === s.start) { s.faza = 'tura'; s.talia = tasuj(s.talia, losS(s)); const u = s.g.findIndex(x => x.b === UCZONY); if (u >= 0) dobierz(s, u, 2); } return; }
    if (s.faza === 'dama') { const x = s.czeka; if (r === 'dama') { const k = s.rece[p].find(k => ran(k) === 12); s.kosz.push(zReki(s, p, k)); mow(s, () => `${karta(k)} blokuje ${RZEDY[x.c]}`); s.czeka = null; s.faza = 'tura'; s.tura = x.p; return; } x.kto.shift(); if (x.kto.length) { s.tura = x.kto[0]; return; } s.czeka = null; s.faza = 'tura'; s.tura = x.p; return dzialaj(s, x.p, x.c, x.q); }
    if (s.faza === 'placi') { for (const k of r.m) s.kosz.push(zReki(s, p, k)); s.plac = 0; s.faza = 'tura'; mow(s, () => `płaci ${karty(r.m)}`); return; }
    if (s.faza === 'bierze') { for (const k of r.m) { usun(s.kosz, k); s.rece[p].push(k); s.znane[p].push(k); } s.plac = 0; s.faza = 'tura'; mow(s, () => `bierze ${karty(r.m)}`); return; }
    if (r === 'koniec') { mow(s, () => 'kończy turę'); return koniecTury(s); }
    if (r === 'd') { const n = Math.min(s.talia.length, s.dob ? 2 : 1); s.akcje--; s.dob++; mow(s, () => `dobiera ${n}`); return dobierz(s, p, n); }
    if (r.a === 'uruchom') { const { c, q } = r, v = sila(g.rz[c]); s.akcje--; g.uz[c] = 1; mow(s, () => c === KSIAZKI ? `uruchamia książki, dobiera ${Math.min(v, s.talia.length)}` : c === MEDALE ? `uruchamia medale, +${v} prestiżu` : c === SERCA ? `uruchamia serca, leczy ${Math.min(v, g.max - g.hp)}` : `uderza mieczami za ${v}${q === undefined ? ' we wszystkich' : s.n > 2 || p ? ` w ${KOGO[im[q]]}` : ''}`);
      const kto = []; for (let i = 1; i < s.n; i++) { const x = (p + i) % s.n; if (zyje(s, x) && s.rece[x].some(k => ran(k) === 12)) kto.push(x); } if (!kto.length) return dzialaj(s, p, c, q); s.czeka = { p, c, q, kto }; s.faza = 'dama'; s.tura = kto[0]; return; }
    zReki(s, p, r.k);
    if (r.a === 'wyloz') { const c = S(r.k), a = sila(g.rz[c]), n = koszt(a, R(r.k)); s.akcje--; g.rz[c].push(r.k); mow(s, () => `wykłada ${karta(r.k)} (${RZEDY[c]})${n ? '' : ' za darmo'}`); if (n) { s.plac = n; s.faza = 'placi'; } return; }
    if (r.a === 'as') { s.akcje--; g.rz[r.c].push(r.k); mow(s, () => `kładzie ${karta(r.k)} na ${RZEDY[r.c]}, siła ${sila(g.rz[r.c])}`); return; }
    if (r.a === 'krol') { const x = s.g[r.q].rz[r.c].pop(); s.kosz.push(r.k, x); mow(s, () => `${karta(r.k)} zdejmuje ${karta(x)} (${r.q ? `${RZEDY[r.c]} ${KOGO[im[r.q]]}` : `twoje ${RZEDY[r.c]}`})`); return; }
    if (r.a === 'walet') { s.plac = Math.min(2, s.kosz.filter(liczba).length); s.kosz.push(r.k); s.faza = 'bierze'; mow(s, () => `zagrywa ${karta(r.k)}`); return; }
    s.poza.push(r.k); const n = s.kosz.length; s.talia = tasuj([...s.talia, ...s.kosz.splice(0)], losS(s)); mow(s, () => `joker: ${n} odrzuconych wraca do talii`);
  },
  sam: s => (s.faza === 'tura' || s.faza === 'bierze' || s.faza === 'placi') && G.ruchy(s).length === 1 && (s.faza !== 'placi' || s.rece[s.tura].length === s.plac), jawny: () => true,
  zdarzenia: s => s.zd,
  wynik(s) { const w = zwyciezcy(s), im = IM[s.n]; return { punkty: s.g.map(g => g.hp > 0 ? g.pkt : 0), opis: `<strong>${!w.length ? 'Odpadasz' : w.length > 1 ? 'Remis' : w[0] ? `Wygrywa ${im[w[0]]}` : 'Wygrywasz'}${s.koniecTalii ? '' : ', nokaut'}</strong>${s.g.map((g, p) => `<br>${im[p]}: ${g.hp > 0 ? `prestiż ${g.pkt}, życie ${g.hp}` : `odpada, prestiż ${g.pkt}`}`).join('')}` }; },
  zamknij(m, s) { m.wyg = zwyciezcy(s); m.nokaut = !s.koniecTalii; },
  koniecMeczu(m) { if (!m.nr) return null; const w = m.wyg, ja = w.includes(0); return { wygrana: ja ? w.length > 1 ? null : true : false, tekst: `${ja ? w.length > 1 ? 'Remis' : 'Wygrana' : 'Przegrana'}${m.nokaut ? ' przez nokaut' : ` na prestiż ${m.punkty.join(' : ')}`}` }; },
  // ukryte: talia i cudze ręce, poza kartami wziętymi waletem
  losuj(s, ja, l) { const d = kopia(s), u = tasuj([...s.talia, ...s.rece.flatMap((h, q) => q === ja ? [] : h.filter(k => !s.znane[q].includes(k)))], l); for (let q = 0; q < s.n; q++) if (q !== ja) { const z = s.znane[q]; d.rece[q] = [...z, ...u.splice(0, s.rece[q].length - z.length)]; } d.talia = u; d.ziarno = Math.floor(l() * 2 ** 31); d.proba = true; return d; },
  ocena(s) { const w = zwyciezcy(s), n = s.n; return s.g.map((g, p) => { let naj = 0; s.g.forEach((x, q) => { if (q !== p) naj = Math.max(naj, x.pkt); }); return (w.length > 1 ? (w.includes(p) ? 0 : -1) : w[0] === p ? 1 : -1 / (n - 1)) + Math.max(-1, Math.min(1, (g.pkt - naj) / 40)) * .3; }); },
  rada: s => s.faza === 'dama' ? (blokuje(s) ? 'dama' : 'nie') : null,
  kandydaci(s, L) {
    const p = s.tura; if (s.faza === 'wymiana' && s.g[p].b === ZWINNY) { const t = s.rece[p].slice().sort((a, b) => trzymaj(s, p, a) - trzymaj(s, p, b)); return ['zostaw', ...[1, 2, 3, 4, 5].map(n => ({ a: 'wymiana', m: t.slice(0, n).sort((a, b) => a - b) }))]; }
    if (s.faza === 'bierze' && L.length > 10) { const t = s.kosz.filter(liczba).sort((a, b) => trzymaj(s, p, b) - trzymaj(s, p, a)).slice(0, 5); return L.filter(r => r.m.every(k => t.includes(k))); } if (s.faza !== 'tura') return L;
    const byl = new Set(), g = s.g[p], w = L.filter(r => { if (typeof r === 'string') return true; if (r.a === 'uruchom') return r.c !== SERCA || g.hp < g.max; if (r.a === 'wyloz') return true; const x = r.a + (r.q ?? '') + (r.c ?? ''); if (byl.has(x)) return false; byl.add(x); return true; }); return w.length ? w : L;
  },
  szybki(s, L, l) {
    if (L.length === 1) return L[0]; if (s.faza === 'dama') return blokuje(s) !== l() < .1 ? 'dama' : 'nie'; const p = s.tura; if (s.faza === 'placi') return L[l() < .8 ? 0 : Math.floor(l() * L.length)];
    if (s.faza === 'wymiana') { const t = s.rece[p], v = t.reduce((a, k) => a + trzymaj(s, p, k), 0); if (s.g[p].b === ZWINNY) { const m = t.filter(k => trzymaj(s, p, k) < 2.8).sort((a, b) => a - b); return m.length ? { a: 'wymiana', m } : 'zostaw'; } return v < 13 + l() * 2 ? 'wymien' : 'zostaw'; }
    if (s.faza === 'bierze') { let b = L[0], bv = -1; for (const r of L) { let v = l(); for (const k of r.m) v += trzymaj(s, p, k); if (v > bv) { bv = v; b = r; } } return b; }
    let b = L[0], bv = -99; for (const r of L) { const v = ocen(s, r) + l() * 2.5; if (v > bv) { bv = v; b = r; } } return b;
  },
  tokeny: (s, r) => typeof r === 'string' ? null : r.m ? r.m.map(k => 'k' + k) : r.a === 'uruchom' ? ['r' + s.tura + r.c, ...(r.c === MIECZE && s.n > 2 && r.q !== undefined ? ['g' + r.q] : [])] : r.a === 'as' ? ['k' + r.k, 'r' + s.tura + r.c] : r.a === 'krol' ? ['k' + r.k, 'r' + r.q + r.c] : ['k' + r.k],
  etap: s => s.faza, jednostka: 'szansa: 1 wygrana, −1 przegrana', testM: 40, bezPunktow: true, tytul: (m, s) => s.koniec ? 'koniec' : s.talia.length ? `runda ${s.runda + 1}` : 'ostatnia runda',
  opis(s, r) { if (r === 'nie') return ''; const d = kopia(s); d.op = []; G.graj(d, r); return d.op.join(', '); },
  etykieta(s, r) {
    const p = s.tura, g = s.g[p], im = IM[s.n]; if (typeof r === 'string') return { d: s.dob ? 'Dobierz 2 karty' : 'Dobierz kartę', koniec: 'Koniec tury', zostaw: 'Zostaw rękę', wymien: 'Wymień całą rękę', dama: 'Zablokuj damą', nie: 'Nie blokuj' }[r];
    if (r.a === 'wymiana') return `Wymień ${r.m.map(nazwa).join(' ')}`; if (r.a === 'placi') return `Zapłać ${r.m.map(nazwa).join(' ')}`; if (r.a === 'bierze') return `Weź ${r.m.map(nazwa).join(' ')}`;
    if (r.a === 'uruchom') { const v = sila(g.rz[r.c]); return r.c === KSIAZKI ? `Książki: dobierz ${Math.min(v, s.talia.length)}` : r.c === MEDALE ? `Medale: +${v} prestiżu` : r.c === SERCA ? `Serca: ulecz ${Math.min(v, g.max - g.hp)}` : `Miecze: uderz ${r.q === undefined ? 'wszystkich ' : s.n > 2 ? KOGO[im[r.q]] + ' ' : ''}za ${v}`; }
    if (r.a === 'wyloz') { const n = koszt(sila(g.rz[S(r.k)]), R(r.k)); return `Wyłóż ${nazwa(r.k)} ${n ? `(płacisz ${kart(n).replace('karta', 'kartę')})` : 'za darmo'}`; } if (r.a === 'as') return `${nazwa(r.k)} na ${RZEDY[r.c]}, siła ${sila(g.rz[r.c]) + 1}`;
    if (r.a === 'krol') return `${nazwa(r.k)} zdejmuje ${nazwa(s.g[r.q].rz[r.c].at(-1))} ${KOGO[im[r.q]]}`; return r.a === 'walet' ? `${nazwa(r.k)}: weź 2 liczbowe z odrzuconych` : 'Joker: wtasuj odrzucone do talii';
  },
  potwierdz: (s, r) => G.etykieta(s, r),
  wyjasnij: s => ['W turze masz dokładnie dwie akcje: dobierz kartę (dwa razy w turze: razem 3 karty), wyłóż kartę do swojego rzędu albo uruchom rząd. Każdy rząd raz na turę, w pierwszej turze jeszcze żadnego (Zwinny może).', 'Siła rzędu to jego najwyższa karta. ♣ książki: dobierasz tyle kart. ♦ medale: tyle prestiżu. ♥ serca: tyle życia. ♠ miecze: tyle życia zabierasz ' + (s.wszyscy ? 'każdemu rywalowi naraz.' : 'rywalowi.'), 'Wyłożenie karty kosztuje tyle kart z ręki, o ile jest wyższa od rzędu; o 1 wyższa jest za darmo. Nowy rząd: liczba minus 1, dwójka za darmo.', 'Figury i joker nie kosztują akcji: zagrywasz ich, ile chcesz, także po dwóch akcjach. As kosztuje akcję i podnosi rząd o 1.', 'Dama działa w cudzej turze: gdy ktoś uruchamia rząd, zapyta cię o nią. Zablokowana akcja przepada.', `Gra kończy się, gdy zostanie jedna żywa osoba albo gdy na koniec rundy nie ma już talii (zostało ${s.talia.length}): wtedy wygrywa prestiż, przy równym życie. Gdy przez całą rundę nikt nie weźmie z niej karty, wierzchnia odpada.`, ...s.g.map(g => `${BOH[g.b]}: ${MOCB[g.b]}.`)],
  widok(s, ja, U) {
    const im = IM[s.n], g = {}, L = U.gram ? G.ruchy(s) : [], tok = new Set(s.faza === 'tura' ? L.flatMap(r => G.tokeny(s, r) || []) : []), wrow = [...Array(s.n - 1).keys()].map(i => (ja + i + 1) % s.n), ile = n => `${n}`;
    for (let p = 0; p < s.n; p++) { const x = s.g[p]; g[p] = { rola: BOH[x.b], info: !zyje(s, p) ? 'odpada' : `życie <b>${ile(x.hp)}</b> z ${x.max}, prestiż <b>${x.pkt}</b>${p === ja ? '' : `, ${kart(s.rece[p].length)}${s.znane[p].length ? ` (w tym ${karty(sortuj(s.znane[p]))})` : ''}`}` }; }
    const pole = (p, c) => { const rz = s.g[p].rz[c], t = 'r' + p + c, h = rz.length ? `<b>${sila(rz)}</b><small>${rz.length > 1 ? rz.map(k => ranga(R(k))).join(' ') : ''}${s.g[p].uz[c] ? ' użyte' : ''}</small>` : ''; return tok.has(t) ? U.cel(t, h, 'pole') : `<span class="pole${rz.length ? '' : ' puste'}">${h}</span>`; }, kto = p => { const n = s.n === 2 && p !== ja ? 'bot' : p === ja ? 'ty' : im[p]; return tok.has('g' + p) ? U.cel('g' + p, n) : `<i>${n}</i>`; };
    const tab = `<div class="deprived"><i></i>${[0, 1, 2, 3].map(c => `<span class="nagl"><span class="k${c}">${ZNAK[c]}</span>${U.mocKol(c)}<br>${RZEDY[c]}</span>`).join('')}${[...wrow, ja].map(p => kto(p) + [0, 1, 2, 3].map(c => pole(p, c)).join('')).join('')}</div>`;
    const K = s.kosz.slice().sort((a, b) => (liczba(b) ? 1 : 0) - (liczba(a) ? 1 : 0) || S(a) - S(b) || R(a) - R(b)), bierz = U.gram && s.faza === 'bierze', kosz = !K.length || s.koniec ? '' : bierz ? `<div class="opis">odrzucone</div><div class="karty">${K.filter(liczba).map(k => U.kz(k)).join('')}</div>` : `<div class="opis">odrzucone: ${karty(K)}</div>`;
    const x = s.czeka, n = s.plac, pyt = !U.gram ? '' : s.faza === 'wymiana' ? (s.g[ja].b === ZWINNY ? 'Zaznacz karty, które chcesz wymienić, albo zostaw rękę.' : 'Zostawiasz rękę czy wymieniasz całą?') : s.faza === 'dama' ? `${im[x.p]} uruchamia ${RZEDY[x.c]} za ${sila(s.g[x.p].rz[x.c])}${x.c === MIECZE && s.n > 2 ? x.q === undefined ? ' we wszystkich' : ` w ${KOGO[im[x.q]]}` : ''}. Blokujesz damą?` : s.faza === 'placi' ? `Zaznacz ${kart(n).replace('karta', 'kartę')} do zapłaty.` : bierz ? `Zaznacz ${kart(n).replace('karta', 'kartę')} z odrzuconych.` : s.akcje ? `${s.akcje === 2 ? 'Masz dwie akcje' : 'Została jedna akcja'}: wyłóż kartę, uruchom swój rząd albo dobierz.${L.some(r => r.a === 'uruchom' && r.c === MIECZE && s.n > 2 && r.q !== undefined) ? ' Miecze: dotknij rzędu i rywala.' : ''}` : 'Akcje zużyte. Możesz jeszcze zagrać figurę albo skończyć turę.';
    return { info: [s.talia.length ? `talia ${s.talia.length}` : 'talia pusta', ...(U.gram && s.faza === 'tura' && s.akcje ? [`akcje ${s.akcje}`] : [])], gracze: g, srodek: tab + kosz, reka: s.koniec || !s.rece[ja].length ? '' : `<div class="karty">${s.rece[ja].slice().sort((a, b) => (jok(a) ? 9 : liczba(a) ? S(a) : 5) - (jok(b) ? 9 : liczba(b) ? S(b) : 5) || R(a) - R(b)).map(k => U.kz(k)).join('')}</div>`, pytanie: pyt };
  },
};
export default G;
