// Maszyna czasu (All In: Predictions, koop 1-4 os): siedem części maszyny = siedem układów pokerowych, każdy do przywiezienia raz; tury jak w pudełku (zagraj kartę, symbole, nadmiar, ekspozycja).
// Zasady: gry/spec-coop-klimat/coop-klimat-allin-maszyna.txt; silnik i bot: sim/maszyna.js (dist, soft, trim, playCard, best). Skok = rozdanie, mecz = wszystkie skoki; części i runy przechodzą między skokami (m).
import { S, R, K, karta, karty, usun, ile_, maxPo, minPo } from '../../wspolne/karty.js'; import { tasuj, los as ziarno } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js'; import { symbole, ikona, ikony } from '../talie.js'; import { rekaSym } from './pomoc.js';
const R1 = K(4, 1), R2 = K(4, 2), TALIA = [...[0, 1, 2, 3].flatMap(c => Array.from({ length: 13 }, (_, i) => K(c, i + 2))), R1, R2], WIERSZ = { 1: 4, 2: 4, 3: 5, 4: 6 }, SKOKI = { 1: 8, 2: 4, 3: 3, 4: 2 };
const CZ = ['para', 'dwie pary', 'trójka', 'ful', 'kolor', 'strit', 'kareta'], BASE = { 1: 0, 2: .1, 3: .25, 4: .3, 5: .3, 6: .2, 7: .45 }, IM = { 1: ['Ty'], 2: ['Ty', 'Partner'], 3: ['Ty', 'Lewy', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'] };
const LEGENDA = `${ikony('F')} dobierz z talii · ${ikony('B')} weź kartę z ekspozycji · ${ikony('W')} wymień kartę z ekspozycją · ✋ z liczbą: odkryj tyle kart z talii i weź jedną · ${ikony('M')} żeton runy · ${ikony('S')} partner mówi najwyższy układ (solo: podejrzyj dwie z wierzchu talii) · ${ikony('O')} partner pokazuje cztery karty (solo: jak ${ikony('S')})`;
const rn = k => S(k) === 4, imie = (s, p) => s.imiona[p], J = (s, p, ty, on) => p === 0 ? ty : `${imie(s, p)} ${on}`, L = (s, f) => { if (!s.cichy) s.zd.push(f()); };
const cnt = h => { const a = new Uint8Array(16); for (const c of h) if (!rn(c)) a[R(c)]++; return a; };
// ile kart brakuje do układu T (jak w symulatorze): dowolna liczba kart w ręce, układ ma się zmieścić w pięciu
function dist(h, T) {
  const a = cnt(h); let m = 0; for (let r = 2; r <= 14; r++) m = Math.max(m, a[r]); if (T === 1) return Math.max(0, 2 - m); if (T === 3) return Math.max(0, 3 - m); if (T === 7) return Math.max(0, 4 - m);
  if (T === 2 || T === 4) { let b = 9; const A = T === 4 ? 3 : 2; for (let r = 2; r <= 14; r++) for (let q = 2; q <= 14; q++) if (r !== q) b = Math.min(b, Math.max(0, A - a[r]) + Math.max(0, 2 - a[q])); return b; }
  if (T === 5) { const s = [0, 0, 0, 0]; for (const c of h) if (!rn(c)) s[S(c)]++; return Math.max(0, 5 - Math.max(...s)); }
  let b = 0; for (let lo = 1; lo <= 10; lo++) { let k = 0; for (let x = lo; x < lo + 5; x++) if (a[x === 1 ? 14 : x]) k++; b = Math.max(b, k); } return 5 - b;
}
const zawiera = (h, T) => dist(h, T) === 0, najlepszy = h => { for (let T = 7; T >= 1; T--) if (zawiera(h, T)) return T; return 0; };
function soft(h, T) { let d = dist(h, T); const a = cnt(h); if (T === 2 || T === 4) { let p = 0; for (let r = 2; r <= 14; r++) if (a[r] >= 2) p++; d -= .1 * p; } if (T === 3 || T === 7) { let p = 0; for (let r = 2; r <= 14; r++) if (a[r] >= 2) p += a[r] - 1; d -= .08 * p; } if (T === 6) { let k = 0; for (const c of h) if (!rn(c) && R(c) > 4 && R(c) < 12) k++; d -= .03 * k; } return d; }
const trimWybor = (h, T) => { let bi = 0, bv = 1e9; for (let i = 0; i < h.length; i++) { const v = soft(h.filter((_, j) => j !== i), T) + (rn(h[i]) ? -.5 : 0); if (v < bv) { bv = v; bi = i; } } return h[bi]; };
const pop = s => { if (!s.deck.length && s.disc.length) { s.sd = (s.sd * 1103515245 + 12345) >>> 0; s.deck = tasuj(s.disc, ziarno(s.sd)); s.disc = []; s.podgl = []; L(s, () => 'Talia pusta: odrzucone tasowane od nowa'); } const x = s.deck.length ? s.deck.pop() : -1; if (x >= 0 && s.podgl.includes(x)) s.podgl = s.podgl.filter(y => y !== x); return x; };
const pelna = s => s.disp.every(Boolean), pierwszyRzad = s => s.disp.slice(0, s.w).every(Boolean), ileEksp = s => s.disp.filter(Boolean).length;
const poloz = (s, k) => { const i = s.disp.indexOf(null); s.disp[i] = k; s.ost.push(i); }, zdejmij = (s, i) => { const c = s.disp[i]; s.disp[i] = null; s.ost = s.ost.filter(x => x !== i); return c; };
const dost = s => s.disp.map((c, i) => c !== null && (i >= s.w || s.disp[i + s.w] === null) ? i : -1).filter(i => i >= 0); // karta z pierwszego rzędu jest zakryta, gdy pod nią leży karta z drugiego
const wyjmij = (s, p, k) => { usun(s.rece[p], k); for (const w of s.wie) { const i = w.findIndex(x => x.p === p && x.k === k); if (i >= 0) w.splice(i, 1); } };
const dowiedz = (s, kto, p, ks) => { for (const k of ks) if (!s.wie[kto].some(x => x.p === p && x.k === k)) s.wie[kto].push({ p, k }); }, wolneCele = s => s.wolne.filter(t => !s.cel.includes(t)), niespelnione = s => s.cel.some((t, p) => t && !zawiera(s.rece[p], t));
// cel bota: najlepsza jeszcze niezdobyta część bez już zapowiedzianych (jak solo z symulatora); przed zapowiedzią własna ręka decyduje
const celBota = (s, p) => { if (s.cel[p]) return s.cel[p]; let b = 0, bv = 1e9; for (const t of s.wolne) if (!s.cel.includes(t)) { const v = dist(s.rece[p], t) - BASE[t]; if (v < bv) { bv = v; b = t; } } return b || s.wolne[0] || 1; };
function mozna(s, p, y) { if (y === 'F' || /\d/.test(y)) return s.deck.length + s.disc.length > 0; if (y === 'B') return dost(s).length > 0; if (y === 'W') return dost(s).length > 0 && s.rece[p].length > 0; if (y === 'S' || y === 'O') return s.n === 1 ? s.deck.length > 0 : s.rece.some((h, q) => q !== p && h.length); return true; }
// decyzja bota o symbolu (jak w sim/maszyna.js playCard): wykonuje, gdy to poprawia rękę (pierwszy symbol obowiązkowy); zwraca ruch albo null = pomiń
function decyz(s, p, y) {
  const h = s.rece[p], T = celBota(s, p), base = soft(h, T);
  if (y === 'B') { let bi = -1, bv = 1e9; for (const i of dost(s)) { const v = soft(h.concat(s.disp[i]), T); if (v < bv) { bv = v; bi = i; } } return s.obow || bv < base - .02 ? { a: 'e', i: bi } : null; }
  if (y === 'W') { let b = null, bv = s.obow ? 1e9 : base - .02; for (const i of dost(s)) for (const k of h) { const x = h.map(c => c === k ? s.disp[i] : c), v = soft(x, T); if (v < bv) { bv = v; b = { a: 'x', k, i }; } } return b; }
  if (y === 'S' || y === 'O') { if (s.n === 1) return 1; const z = [1, 2, 3].map(d => (p + d) % s.n).find(q => s.rece[q].length); return z === undefined ? null : { a: 'z', z }; }
  return 1;
}
function ukryta(s, z) { const h = s.rece[z], T = celBota(s, z); return h.length > 4 ? trimWybor(h, T) : null; } // którą kartę partner zatrzymuje, pokazując cztery
function wyk(s, p, y, arg) { // jeden symbol (zdjęty z kolejki); część wymaga decyzji człowieka: s.czeka
  const h = s.rece[p];
  if (y === 'F') { const x = pop(s); if (x >= 0) { h.push(x); if (p === 0) L(s, () => `Dostajesz ${karta(x)}`); } }
  else if (y === 'M') { s.runy++; L(s, () => `Żeton runy: razem ${s.runy}`); }
  else if (y === 'B') { const c = zdejmij(s, arg.i); h.push(c); L(s, () => `${J(s, p, 'Bierzesz', 'bierze')} z ekspozycji ${karta(c)}`); }
  else if (y === 'W') { const c = s.disp[arg.i]; s.disp[arg.i] = arg.k; s.ost = s.ost.filter(x => x !== arg.i); s.ost.push(arg.i); wyjmij(s, p, arg.k); h.push(c); L(s, () => `${J(s, p, 'Wymieniasz', 'wymienia')} ${karta(arg.k)} z ekspozycji na ${karta(c)}`); }
  else if (y === 'S' || y === 'O') {
    if (s.n === 1) { s.podgl = s.deck.slice(-2); L(s, () => `Podglądasz dwie karty z wierzchu talii: ${karty(s.podgl.slice().reverse())}`); return; }
    const z = arg.z;
    if (y === 'S') { const t = najlepszy(s.rece[z]); s.info.push({ p: z, t, nr: s.nrt }); L(s, () => `${imie(s, z)} mówi: najwyższy układ w ręce to ${t ? CZ[t - 1] : 'nic'}`); }
    else if (z === 0 && !s.auto) { Object.assign(s, { czeka: 1, faza: 'pokaz', wx: [p, z] }); }
    else { const u = ukryta(s, z); const pok = s.rece[z].filter(k => k !== u); dowiedz(s, p, z, pok); L(s, () => p === 0 ? `${imie(s, z)} pokazuje ci cztery karty: ${karty(pok)}` : `${imie(s, p)} ogląda cztery karty gracza ${imie(s, z)}`); } }
  else { const n = +y, xs = []; for (let i = 0; i < n; i++) { const x = pop(s); if (x >= 0) xs.push(x); } if (!xs.length) return; const T = celBota(s, p);
    if (!s.auto && p === 0) { s.pokaz = xs; Object.assign(s, { czeka: 1, faza: 'wybor' }); L(s, () => `Odkrywasz ${xs.length} kart: weź jedną`); return; }
    const b = minPo(xs, c => soft(h.concat(c), T)); usun(xs, b); h.push(b); s.disc.push(...xs); L(s, () => `${J(s, p, 'Odkrywasz', 'odkrywa')} ${xs.length + 1} kart, ${J(s, p, 'bierzesz jedną', 'bierze jedną')}, reszta na odrzucone`); }
}
function koniecSkoku(s) {
  s.trafione = []; s.cel.forEach((t, p) => { if (t && s.wolne.includes(t) && zawiera(s.rece[p], t)) { s.trafione.push(t); s.wolne = s.wolne.filter(x => x !== t); L(s, () => `Część „${CZ[t - 1]}” zdobyta (${imie(s, p)})`); } });
  s.koniec = true; s.faza = 'koniec'; s.sym = [];
}
function nastTura(s) { // po turze: koniec skoku, cofnięcie czasu za runy albo następna osoba
  if (pelna(s)) { if (!s.auto && s.runy >= 2 && niespelnione(s)) { s.faza = 'czas'; return; } return koniecSkoku(s); }
  if (s.nrt >= 80) { L(s, () => 'Skok przerwany po 80 turach (zabezpieczenie aplikacji)'); return koniecSkoku(s); }
  const p = s.tura; s.tura = (s.p0 + 1) % s.n; if (p !== 0) s.pauza++; s.p0 = s.tura; s.faza = 'tura';
}
function deklaracje(s) { for (; s.dek.i < s.dek.kol.length; s.dek.i++) { const p = s.dek.kol[s.dek.i]; if (!wolneCele(s).length) continue; s.tura = p; s.faza = 'zapowiedz'; return; } s.tura = s.dek.p0; s.p0 = s.dek.p0; s.dek = null; nastTura(s); }
function koniecTury(s) { // po położeniu karty na ekspozycji
  s.nrt++; if (s.n === 1) { const x = pop(s); if (x >= 0 && !pelna(s)) poloz(s, x); }
  if (!s.zapow && pierwszyRzad(s)) { s.zapow = 1; const p0 = s.tura; s.p0 = p0; s.dek = { kol: [0, 1, 2, 3].slice(0, s.n).map((_, i) => (p0 + i) % s.n), i: 0, p0 }; L(s, () => 'Pierwszy rząd pełny: zapowiedzi, każdy na innej, jeszcze niezdobytej części'); return deklaracje(s); }
  s.p0 = s.tura; nastTura(s);
}
function po(s) {
  for (let g = 0; g < 200; g++) { if (s.koniec || s.czeka) return; const p = s.tura;
    if (s.sym.length) { const y = s.sym[0]; if (!mozna(s, p, y)) { s.sym.shift(); s.obow = false; continue; } if (s.auto) { s.sym.shift(); const a = decyz(s, p, y); if (a !== null) wyk(s, p, y, a); s.obow = false; continue; } s.faza = 'symbol'; return; }
    if (s.wtoku !== null) { if (s.rece[p].length > 5) { if (s.auto) { while (s.rece[p].length > 5) { const x = trimWybor(s.rece[p], celBota(s, p)); wyjmij(s, p, x); s.disc.push(x); } } else { s.faza = 'odrzuc'; return; } } poloz(s, s.wtoku); s.wtoku = null; koniecTury(s); }
    return; }
}
const G = {
  id: 'maszyna', nazwa: 'Maszyna czasu', krotko: 'Koop: siedem części maszyny to siedem układów pokerowych, tury jak w pudełku All In', plik: 'spec-coop-klimat/coop-klimat-allin-maszyna.txt', talia: 'allin',
  wersja: 'Obie karty run mają symbole ◎◎ ▯ 👁 (tak w tabeli kart; symulator maszyny dawał im tylko ▯ i 👁, więc wyniki bota mogą być o kilka punktów wyższe). Ekspozycja ma dwa rzędy po 4/5/6 miejsc; karta z pierwszego rzędu jest zakryta, gdy pod nią leży karta z drugiego (nie wolno jej wziąć). Nowa karta trafia na pierwsze wolne miejsce. Pierwszy symbol jest obowiązkowy, o ile da się go wykonać. Spirala: partner mówi najwyższy układ, który ma (wszyscy słyszą). Oko: partner pokazuje cztery karty (zostawia jedną; gdy partnerem jestem ja, wybieram, którą ukrywam). Cofnięcie za 2 runy: w swojej turze albo gdy ekspozycja się zapełniła (wtedy pyta gracz 0, wspólna decyzja); zdjęta karta idzie na odrzucone. Zapowiedź zaczyna osoba, której kładzenie zapełniło pierwszy rząd. Bot zapowiada i gra sam według swojej ręki (symulator znał cudze ręce). Zabezpieczenie: skok przerywa się po 80 turach.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['2', '2 osoby (ty i bot)'], ['1', 'solo'], ['3', '3 osoby'], ['4', '4 osoby']] }, { id: 'poziom', nazwa: 'Poziom', lista: [['normalny', 'normalnie: skoki 8 / 4 / 3 / 2'], ['latwiej', 'łatwiej: o jeden skok więcej']] }],
  mecz: o => ({ n: +o.osob, skoki: SKOKI[+o.osob] + (o.poziom === 'latwiej' ? 1 : 0), wolne: [1, 2, 3, 4, 5, 6, 7], runy: 0, lista: [] }), nazwy: m => IM[m.n], steruje: (s, p) => s.faza === 'czas' || s.faza === 'pokaz' ? 0 : p,
  rozdaj(m, los) {
    const t = tasuj(TALIA.slice(), los), w = WIERSZ[m.n], rece = Array.from({ length: m.n }, () => t.splice(0, 5)), disp = Array(2 * w).fill(null); disp[0] = t.pop(); disp[1] = t.pop();
    return Object.assign({ n: m.n, imiona: IM[m.n], w, rece, deck: t, disc: [], disp, ost: [0, 1], runy: m.runy, cel: Array(m.n).fill(0), zapow: 0, dek: null, wolne: m.wolne.slice(), tura: m.nr % m.n, p0: m.nr % m.n, faza: 'tura', sym: [], obow: false, wtoku: null, zrodlo: '', pokaz: [], czeka: 0, wx: [0, 0], info: [], wie: Array.from({ length: m.n }, () => []), podgl: [], nrt: 0, pauza: 0, koniec: false, trafione: [], zd: [], skok: m.nr + 1, skoki: m.skoki, sd: Math.floor(los() * 2 ** 31) + 1 }, {});
  },
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura, h = s.rece[p], f = s.faza;
    if (f === 'zapowiedz') return wolneCele(s).map(t => ({ a: 't', t })); if (f === 'czas') return ['cofnij czas', 'koniec skoku']; if (f === 'odrzuc') return [...new Set(h)];
    if (f === 'wybor') return s.pokaz.slice(); if (f === 'pokaz') return [...new Set(s.rece[s.wx[1]])];
    if (f === 'symbol') { const y = s.sym[0], op = s.obow ? [] : ['pomiń'];
      if (y === 'B') return [...dost(s).map(i => ({ a: 'e', i })), ...op]; if (y === 'W') return [...dost(s).flatMap(i => [...new Set(h)].map(k => ({ a: 'x', k, i }))), ...op];
      if ((y === 'S' || y === 'O') && s.n > 1) return [...[...Array(s.n).keys()].filter(q => q !== p && s.rece[q].length).map(z => ({ a: 'z', z })), ...op]; return ['wykonaj', ...op]; }
    const Lr = [...new Set(h)].map(k => ({ a: 'g', k })); Lr.push('pas'); if (s.runy >= 2 && s.ost.length) Lr.push({ a: 'cofnij' }); return Lr;
  },
  graj(s, r) {
    s.zd = []; const f = s.faza, p = s.tura, h = s.rece[p];
    if (f === 'zapowiedz') { s.cel[p] = r.t; L(s, () => `${J(s, p, 'Zapowiadasz', 'zapowiada')}: ${CZ[r.t - 1]}`); s.dek.i++; deklaracje(s); return; }
    if (f === 'czas') { if (r === 'cofnij czas') { const i = s.ost.at(-1), c = zdejmij(s, i); s.disc.push(c); s.runy -= 2; L(s, () => `Cofnięcie czasu za dwie runy: ${karta(c)} schodzi z ekspozycji (runy: ${s.runy})`); s.faza = 'tura'; s.tura = (s.p0 + 1) % s.n; s.p0 = s.tura; s.pauza++; } else koniecSkoku(s); return; }
    if (f === 'odrzuc') { wyjmij(s, p, r); s.disc.push(r); }
    else if (f === 'wybor') { usun(s.pokaz, r); h.push(r); s.disc.push(...s.pokaz); s.pokaz = []; s.czeka = 0; s.obow = false; }
    else if (f === 'pokaz') { const [a, z] = s.wx, pok = s.rece[z].filter(k => k !== r); dowiedz(s, a, z, pok); L(s, () => `${imie(s, a)} ogląda cztery twoje karty (ukrywasz ${karta(r)})`); s.czeka = 0; s.obow = false; }
    else if (f === 'symbol') { const y = s.sym.shift(); s.obow = false; if (r === 'wykonaj') wyk(s, p, y, 1); else if (r !== 'pomiń') wyk(s, p, y, r); }
    else if (r === 'pas') { const x = pop(s); if (x >= 0 && !pelna(s)) poloz(s, x); L(s, () => `${J(s, p, 'Pasujesz', 'pasuje')}: na ekspozycję ${x >= 0 ? karta(x) : '-'} z talii`); koniecTury(s); if (s.zd.length) s.ostatnia = s.zd.slice(); return; }
    else if (r.a === 'cofnij') { const i = s.ost.at(-1), c = zdejmij(s, i); s.disc.push(c); s.runy -= 2; L(s, () => `Cofnięcie czasu za dwie runy: ${karta(c)} schodzi z ekspozycji (runy: ${s.runy})`); return; }
    else { wyjmij(s, p, r.k); s.wtoku = r.k; s.sym = symbole(r.k).split(''); s.zrodlo = `zagrana ${karta(r.k)}`; s.obow = true; }
    po(s); if (s.zd.length) s.ostatnia = s.zd.slice();
  },
  zdarzenia: s => s.zd.slice(),
  wynik(s) { const lista = s.cel.map((t, p) => t ? `${imie(s, p)}: ${CZ[t - 1]} ${s.trafione.includes(t) ? '✓' : '✗'}` : null).filter(Boolean); return { punkty: Array(s.n).fill(s.trafione.length), opis: `<strong>${s.trafione.length ? `Zdobyte części: ${s.trafione.map(t => CZ[t - 1]).join(', ')}` : 'Żadnej części w tym skoku'}</strong><br>${lista.join(', ') || 'nikt nie zapowiedział części'}<br>razem części ${7 - s.wolne.length} z 7, runy ${s.runy}` }; },
  zamknij(m, s) { m.wolne = s.wolne.slice(); m.runy = s.runy; m.lista.push(s.trafione.length); },
  koniecMeczu(m) { if (m.nr < m.skoki && m.wolne.length) return null; const c = 7 - m.wolne.length; return { wygrana: c >= 6, tekst: `Części ${c} z 7: ${c >= 7 ? 'maszyna dojeżdża tam, gdzie chciała' : c === 6 ? 'maszyna rusza' : 'utknęliście w zeszłym wtorku'}` }; },
  tytul: (m, s) => `Skok ${Math.min(m.nr + 1, m.skoki)} z ${m.skoki}`, bezPunktow: true, jednostka: 'części w skoku', testM: 30,
  ocena: s => Array(s.n).fill(s.trafione.length * 10 + s.cel.reduce((a, t, p) => a + (t ? 3 - Math.min(3, dist(s.rece[p], t)) : 0), 0) * .3),
  losuj(s, kto, los) { // nieznane: talia (kolejność) i cudze ręce poza kartami pokazanymi okiem
    const d = kopia(s), pula = [...s.deck], inni = s.rece.map((_, p) => p).filter(p => p !== kto), zn = p => s.wie[kto].filter(x => x.p === p).map(x => x.k); for (const p of inni) pula.push(...s.rece[p].filter(k => !zn(p).includes(k))); tasuj(pula, los); let q = 0;
    for (const p of inni) { const ile = s.rece[p].length - zn(p).length; d.rece[p] = [...zn(p), ...pula.slice(q, q + ile)]; q += ile; } d.deck = pula.slice(q); d.podgl = kto === s.tura || s.n === 1 ? s.podgl.slice() : []; d.sd = Math.floor(los() * 2 ** 31) + 1; return d;
  },
  rada(s, los) {
    if (s.koniec) return null; const p = s.tura, Lr = G.ruchy(s), f = s.faza, zn = x => Lr.find(r => JSON.stringify(r) === JSON.stringify(x)) ?? Lr[0];
    if (f === 'zapowiedz') { let b = Lr[0], bv = 1e9; for (const r of Lr) { const v = dist(s.rece[p], r.t) - BASE[r.t]; if (v < bv) { bv = v; b = r; } } return b; }
    if (f === 'czas') return 'cofnij czas'; if (f === 'odrzuc') return trimWybor(s.rece[p], celBota(s, p)); if (f === 'wybor') { const T = celBota(s, p); return minPo(s.pokaz, c => soft(s.rece[p].concat(c), T)); }
    if (f === 'pokaz') return trimWybor(s.rece[s.wx[1]], celBota(s, s.wx[1]));
    if (f === 'symbol') { const y = s.sym[0], a = decyz(s, p, y); if (a === null) return 'pomiń'; return typeof a === 'object' ? zn(a) : 'wykonaj'; }
    const T = celBota(s, p); if (s.cel[p] && zawiera(s.rece[p], T)) return 'pas'; // gotowe: pas zbliża koniec skoku
    const ks = [...new Set(s.rece[p])]; if (ks.length === 1) return zn({ a: 'g', k: ks[0] }); const tot = ks.map(() => 0), N = 6;
    for (let m = 0; m < N; m++) { const d = G.losuj(s, p, los); d.auto = d.cichy = 1; ks.forEach((c, i) => { const x = kopia(d), ile0 = ileEksp(x), r0 = x.runy; G.graj(x, { a: 'g', k: c }); tot[i] += soft(x.rece[p], T) - (x.runy - r0) * .05 - (ile0 + 1 - ileEksp(x)) * .12; }); }
    let b = 0; tot.forEach((t, i) => { if (t < tot[b]) b = i; }); return zn({ a: 'g', k: ks[b] });
  },
  szybki(s, Lr, los) { if (s.faza === 'tura') { const T = celBota(s, s.tura); if (s.cel[s.tura] && zawiera(s.rece[s.tura], T)) return 'pas'; return Lr.find(r => r.a === 'g' && r.k === minPo([...new Set(s.rece[s.tura])], c => soft(s.rece[s.tura].filter(x => x !== c), T))) ?? Lr[0]; } return G.rada(s, los) ?? Lr[0]; },
  etap: s => s.faza + (s.faza === 'symbol' ? s.sym[0] : ''),
  etykieta(s, r) {
    if (typeof r === 'number') return karta(r); if (r === 'wykonaj') return ({ F: 'Dobierz kartę', M: 'Żeton runy', S: 'Podejrzyj dwie karty z talii', O: 'Podejrzyj dwie karty z talii' })[s.sym[0]] || `Odkryj ${s.sym[0]} karty, weź jedną`; if (r === 'pomiń') return 'Pomiń'; if (r === 'pas') return 'Pas: karta z talii na ekspozycję'; if (r === 'cofnij czas') return 'Cofnij czas (2 runy)'; if (r === 'koniec skoku') return 'Koniec skoku';
    if (r.a === 'g') return `Zagraj ${karta(r.k)}`; if (r.a === 'e') return `Weź ${karta(s.disp[r.i])}`; if (r.a === 'x') return `Wymień ${karta(r.k)} na ${karta(s.disp[r.i])}`; if (r.a === 'z') return `Partner: ${imie(s, r.z)}`; if (r.a === 't') return `Zapowiedź: ${CZ[r.t - 1]}`; return 'Cofnij czas (2 runy, w tej turze)';
  },
  tokeny: (s, r) => typeof r === 'object' && r.a === 'g' ? ['k' + r.k] : r.a === 'e' ? ['e' + r.i] : r.a === 'x' ? ['k' + r.k, 'e' + r.i] : null,
  opis(s, r) {
    const p = s.tura, v = (a, b) => p === 0 ? a : b, f = s.faza; if (f === 'odrzuc') return `${v('odrzucasz', 'odrzuca')} ${karta(r)} (ręka najwyżej 5)`; if (f === 'wybor') return `${v('bierzesz', 'bierze')} ${karta(r)}`; if (f === 'pokaz') return '';
    if (f === 'zapowiedz') return ''; if (f === 'czas') return r === 'cofnij czas' ? 'cofa czas za dwie runy' : 'kończy skok'; if (f === 'symbol') return r === 'pomiń' ? `${v('pomijasz', 'pomija')} symbol ${ikona(s.sym[0])}` : r === 'wykonaj' ? `symbol ${ikona(s.sym[0])}` : r.a === 'e' ? `symbol ${ikona('B')}: ${v('bierzesz', 'bierze')} ${karta(s.disp[r.i])} z ekspozycji` : r.a === 'x' ? `symbol ${ikona('W')}: ${v('wymieniasz', 'wymienia')} ${karta(r.k)} na ${karta(s.disp[r.i])} z ekspozycji` : `symbol ${ikona(s.sym[0])}: partner ${imie(s, r.z)}`;
    if (r === 'pas') return v('pasujesz', 'pasuje'); if (r.a === 'cofnij') return `${v('cofasz', 'cofa')} czas za dwie runy`; return `${v('grasz', 'gra')} ${karta(r.k)}`;
  },
  jawny: () => true,
  zapisHTML: m => `<p>Części zdobyte: <b>${7 - m.wolne.length}</b> z 7 (${[1, 2, 3, 4, 5, 6, 7].filter(t => !m.wolne.includes(t)).map(t => CZ[t - 1]).join(', ') || 'jeszcze żadnej'}); skoki: ${m.lista.join(', ') || '-'}; runy ${m.runy}.</p>`,
  widok(s, ja, U, m) {
    const gram = U.gram, Lr = gram ? G.ruchy(s) : [], f = s.faza, N = s.imiona, cele = new Set(Lr.filter(r => r.i !== undefined).map(r => 'e' + r.i)), ko = s.koniec;
    const czesci = [1, 2, 3, 4, 5, 6, 7].map(t => `<span class="zad${s.wolne.includes(t) ? '' : ' ok'}${s.cel.includes(t) ? ' zle' : ''}" title="${s.wolne.includes(t) ? 'jeszcze do zdobycia' : 'zdobyta'}">${U.zk(t)} ${CZ[t - 1]}${s.wolne.includes(t) ? '' : ' ✓'}</span>`).join(' ');
    const slot = i => { const c = s.disp[i]; if (c === null) return '<span class="karta pole" style="opacity:.4">·</span>'; const zak = i < s.w && s.disp[i + s.w] !== null, t = karta(c); return cele.has('e' + i) ? U.cel('e' + i, t, 'karta') : `<span class="karta"${zak ? ' style="opacity:.55" title="zakryta kartą z drugiego rzędu"' : ''}>${t}</span>`; };
    const ekspo = `<div class="karty">${s.disp.slice(0, s.w).map((_, i) => slot(i)).join('')}</div><div class="karty">${s.disp.slice(s.w).map((_, i) => slot(i + s.w)).join('')}</div>`;
    const g = {}; for (let p = 0; p < s.n; p++) if (p !== ja) { const zn = s.wie[ja].filter(x => x.p === p).map(x => x.k), inf = s.info.filter(x => x.p === p).at(-1); g[p] = { info: `${ile_(s.rece[p].length, 'karta', 'karty', 'kart')}${s.cel[p] ? ` · ${U.zk('zap')} zapowiedź: ${U.zk(s.cel[p])} <b>${CZ[s.cel[p] - 1]}</b>` : ''}${inf ? `<br>mówił: najwyższy układ ${inf.t ? CZ[inf.t - 1] : 'nic'} (tura ${inf.nr})` : ''}${zn.length ? `<br>znasz: ${karty(zn)}` : ''}`, karty: ko ? `<div class="karty">${s.rece[p].map(k => karta(k)).join(' ')}</div>` : '' }; }
    const wi = s.wtoku !== null || s.sym.length ? `<div class="opis"><b>${s.zrodlo}</b>${s.sym.length ? `<br>symbole: ${s.sym.map((y, i) => i ? ikony(y) : `<b>[${ikony(y)}]</b>${s.obow ? ' (obowiązkowy)' : ''}`).join(' ')}` : ''}</div>` : '';
    const pok = s.pokaz.length ? `<div class="opis">odkryte: ${gram && f === 'wybor' ? `<div class="karty">${s.pokaz.map(x => U.cel('k' + x, karta(x), 'karta')).join('')}</div>` : karty(s.pokaz)}</div>` : '';
    const pod = s.n === 1 && s.podgl.length ? `<div class="opis">podglądasz z wierzchu talii: ${karty(s.podgl.slice().reverse())}</div>` : '';
        return { info: [`${U.zk('skok')} skok <b>${Math.min(s.skok, s.skoki)}</b> z ${s.skoki}`, `${U.zk('cz')} części <b>${7 - s.wolne.length}</b> z 7`, `${U.zk('runa')} runy <b>${s.runy}</b>`, `talia ${s.deck.length}`], gracze: { ...g, ...(s.cel[ja] ? { [ja]: { info: `${U.zk('zap')} zapowiedź: ${U.zk(s.cel[ja])} <b>${CZ[s.cel[ja] - 1]}</b>${s.wie[ja].length ? ` · znasz cudze karty` : ''}` } } : {}) },
      srodek: `<div class="opis">${czesci}</div>${ekspo}${wi}${pok}${pod}${s.zapow || ko ? '' : '<div class="opis"><small>Pierwszy rząd pełny: zapowiedzi.</small></div>'}<div class="opis"><small>${LEGENDA}.</small></div>`,
      reka: ko ? `<div class="karty">${s.rece[ja].map(k => karta(k)).join(' ')}</div>` : rekaSym(U, s.rece[ja], gram && ['tura', 'odrzuc', 'symbol', 'pokaz'].includes(f)),
      pytanie: pytanie(s, ja) };
  },
  uklady: () => [['Części maszyny:', '', 'każda raz, kolejność dowolna'], ['Para', '10♣ 10♥', ''], ['Dwie pary', 'A♣ A♦ 6♥ 6♠', ''], ['Trójka', '8♣ 8♦ 8♥', ''], ['Ful', 'Q♣ Q♦ Q♥ 7♠ 7♥', 'trójka + para'], ['Kolor', '2♥ 6♥ 9♥ J♥ K♥', 'pięć w jednym kolorze'], ['Strit', '5♣ 6♦ 7♥ 8♠ 9♣', 'pięć kolejnych'], ['Kareta', '9♣ 9♦ 9♥ 9♠', 'cztery tej samej rangi']],
  wyjasnij: () => ['Maszyna potrzebuje siedmiu części: para, dwie pary, trójka, ful, kolor, strit, kareta. Skok (rozdanie): po 5 kart, dwie karty z talii na ekspozycji. Każda część raz; zdobyta część zostaje do końca gry.', 'Tura: zagraj kartę z ręki: zrób jej symbole od góry (pierwszy obowiązkowy, resztę wolno pominąć), potem odrzuć nadmiar do 5 kart, a zagraną dołóż na ekspozycję. Albo pas: na ekspozycję idzie wierzch talii. Karta z pierwszego rzędu ekspozycji jest zakryta, gdy pod nią leży karta z drugiego.', 'Symbole: ▮ dobierz z talii, ▯ weź z ekspozycji, ⇄ wymień z ekspozycją, ✋ z liczbą: odkryj tyle kart z talii i weź jedną, ◎ żeton runy, 🌀 partner mówi najwyższy układ (solo: podejrzyj dwie z wierzchu talii), 👁 partner pokazuje cztery karty (solo jak 🌀).', 'Gdy zapełni się pierwszy rząd ekspozycji, po kolei zapowiadacie części, które przywieziecie: każdy inną, jeszcze niezdobytą. Dwa rzędy pełne: koniec skoku. Zdobywa część ten, w czyjej ręce jest zapowiedziany układ (może być lepszy, byle go zawierał).', 'Runy są wspólne: dwie runy cofają czas (zdejmij z ekspozycji ostatnio dołożoną kartę). Koniec: 6 części: maszyna rusza, 7: dojeżdża, 5: utknęliście. Skoki: 2 os 4, 3 os 3, 4 os 2, solo 8 (łatwiej o jeden więcej); solo: po każdej turze dodatkowa karta z talii na ekspozycję.'],
  karty: s => [...s.rece.flat(), ...s.deck, ...s.disc, ...s.disp.filter(Boolean), ...s.pokaz, ...(s.wtoku !== null ? [s.wtoku] : [])], zbior: TALIA,
};
function pytanie(s, ja) {
  const f = s.faza, p = s.tura, N = s.imiona; if (s.koniec) return '';
  if (f === 'zapowiedz') return `Pierwszy rząd pełny. Zapowiedz część, którą przywieziesz (inną niż pozostali, niezdobytą).`;
  if (f === 'czas') return `Ekspozycja pełna, ${s.runy} runy. Cofnąć czas (dwie runy: schodzi ostatnio dołożona karta, skok trwa) czy kończyć skok?`;
  if (f === 'odrzuc') return 'Na ręce najwyżej 5 kart: dotknij karty do odrzucenia.'; if (f === 'wybor') return 'Dotknij jednej z odkrytych kart: ją bierzesz, reszta na odrzucone.';
  if (f === 'pokaz') return `${N[s.wx[0]]} prosi o pokazanie czterech kart: dotknij karty, którą ukrywasz.`;
  if (f === 'symbol') { const y = s.sym[0], op = s.obow ? ' (symbol obowiązkowy)' : ' albo pomiń'; return `Symbol ${ikony(y)} (${s.zrodlo})${op}: ${y === 'B' ? 'dotknij karty z ekspozycji do wzięcia' : y === 'W' ? 'dotknij swojej karty i karty z ekspozycji do wymiany' : y === 'F' ? 'dobierz kartę z talii' : y === 'M' ? 'weź żeton runy' : (y === 'S' || y === 'O') && s.n > 1 ? `wybierz partnera (${y === 'S' ? 'powie najwyższy układ' : 'pokaże cztery karty'})` : (y === 'S' || y === 'O') ? 'podejrzyj dwie karty z wierzchu talii' : `odkryj ${y} karty z talii i weź jedną`}.`; }
  return p === ja ? `Twoja tura: dotknij karty do zagrania (jej symbole od góry) albo „Pas”.${s.runy >= 2 ? ' Dwie runy: możesz też cofnąć czas.' : ''}` : '';
}
export { dist, zawiera, najlepszy, CZ };
export default G;
