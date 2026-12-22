// Crisps! (Shreesh Bhat, 2025): lekka wspinaczka we dwoje, talia A-low: 2-10 i asy (as = Crisp, najwyższy). Równe też bije, pas daje obu po karcie. Zasady: gry/wybrane/wsp-crisps.txt.
// s.odkr: odkryta karta obok talii (null, gdy talii brak), s.bok: 4 karty poza rozdaniem, s.zagr: zagrane i odłożone, s.faza: gra | dobor (kto nie spasował, wybiera kartę)
import { S, R, K, karta, karty, ranga, usun, talia, kart, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const N = ['Ty', 'Bot'], AS = 14, TALIA = [...talia(2, 10), ...talia(14, 14)], mow = (s, f) => { if (s.op) s.op.push(f()); };
// kombinacja { t: 's' jedna | 'p' para | 'c' ciąg | 'x' schody | 'z' trójka i czwórka, n, hi, k }
export function rozpoznaj(t) {
  const n = t.length, r = t.map(R).sort((a, b) => a - b), hi = r[n - 1], w = x => ({ t: x, n, hi, k: t }); if (!n) return null; if (r[0] === hi) return n === 1 ? w('s') : n === 2 ? w('p') : n <= 4 ? w('z') : null; if (hi === AS) return null;
  if (n >= 3 && r.every((x, i) => x === r[0] + i)) return w('c'); if (n >= 4 && n % 2 === 0 && r.every((x, i) => x === r[0] + (i >> 1))) return w('x'); return null;
}
// następna: ten sam rodzaj i liczba kart, wartość równa albo wyższa; trójka i czwórka: tylko na asa, parę asów albo na słabszą trójkę lub czwórkę
export const bije = (m, top) => !top || (m.t === 'z' ? (top.t === 'z' ? m.n > top.n || (m.n === top.n && m.hi > top.hi) : top.hi === AS) : m.t === top.t && m.n === top.n && m.hi >= top.hi);
/** Wszystkie kombinacje z ręki, po jednej na rodzaj, długość i wysokość. */
export function kombinacje(H) {
  const g = Array.from({ length: 15 }, () => []), o = []; for (const k of H) g[R(k)].push(k); const dod = (t, k, hi) => o.push({ t, n: k.length, hi, k });
  for (let r = 2; r <= AS; r++) { const a = g[r]; if (a.length) dod('s', [a[0]], r); if (a.length > 1) dod('p', a.slice(0, 2), r); if (a.length > 2) dod('z', a.slice(0, 3), r); if (a.length > 3) dod('z', a.slice(), r); }
  for (let lo = 2; lo <= 10; lo++) { const c = [], x = []; for (let r = lo; r <= 10 && g[r].length; r++) { c.push(g[r][0]); if (c.length > 2) dod('c', c.slice(), r); } for (let r = lo; r <= 10 && g[r].length > 1; r++) { x.push(g[r][0], g[r][1]); if (x.length > 3) dod('x', x.slice(), r); } }
  return o;
}
const opis = m => m.t === 's' ? 'jedna' : m.t === 'p' ? 'para' : m.t === 'z' ? (m.n === 3 ? 'trójka' : 'czwórka') : m.t === 'c' ? `ciąg ${m.n}` : `schody ${m.n / 2} pary`, posort = t => t.slice().sort((a, b) => R(a) - R(b) || S(a) - S(b));
// ile zagrań potrzeba, żeby pozbyć się ręki (na oko, zachłannie): najdłuższe schody i ciągi, potem grupy
export function zagran(H) { const c = new Array(15).fill(0); for (const k of H) c[R(k)]++; const licz = c => { let n = 0; for (let r = 2; r <= 14; r++) if (c[r]) n++; return n; }; let naj = licz(c); for (let lo = 2; lo <= 8; lo++) { if (!c[lo]) continue; const d = c.slice(); let r = lo; while (r <= 10 && d[r]) { d[r]--; r++; if (r - lo >= 3) { const v = 1 + licz(d); if (v < naj) naj = v; } } } for (let lo = 2; lo <= 9; lo++) { if (c[lo] < 2) continue; const d = c.slice(); let r = lo; while (r <= 10 && d[r] >= 2) { d[r] -= 2; r++; if (r - lo >= 2) { const v = 1 + licz(d); if (v < naj) naj = v; } } } return naj; }
const G = {
  id: 'crisps', nazwa: 'Crisps!', krotko: 'Lekka wspinaczka we dwoje: równe też bije, po pasie obaj dobieracie kartę, a pierwszy wybiera ten, kto nie spasował', plik: 'wybrane/wsp-crisps.txt',
  wersja: 'we dwoje z botem, do trzech wygranych rozdań. Zaznaczasz karty, a aplikacja rozpoznaje kombinację.',
  opcje: [{ id: 'do', nazwa: 'Gra', lista: [['3', 'do 3 wygranych rozdań'], ['1', 'jedno rozdanie']] }, { id: 'dobor', nazwa: 'Dobieranie po pasie', lista: [['wybor', 'jedna karta odkryta, wybiera ten, kto nie spasował'], ['slepo', 'obie w ciemno (wariant)']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2), zacz: -1 }), nazwy: () => N,
  rozdaj(m, l) { const t = tasuj(TALIA.slice(), l), z = !m.nr ? m.start : m.punkty[0] !== m.punkty[1] ? (m.punkty[0] < m.punkty[1] ? 0 : 1) : 1 - m.zacz, slepo = m.o.dobor === 'slepo'; const s = { n: 2, rece: [t.splice(0, 12), t.splice(0, 12)], bok: t.splice(0, 4), talia: t, odkr: null, slepo, jawne: [[], []], lewa: [], kto: null, top: null, zagr: [], zacz: z, tura: z, faza: 'gra', ost: null, wyszedl: -1, tur: 0, pauza: 0, koniec: false, op: null }; if (!slepo) s.odkr = s.talia.pop(); return s; },
  talia: () => TALIA.slice(), karty: s => [...s.rece.flat(), ...s.bok, ...s.talia, ...s.zagr, ...s.lewa.flatMap(x => x.k), ...(s.odkr === null ? [] : [s.odkr])],
  ruchy(s) { if (s.koniec) return []; if (s.faza === 'dobor') return s.talia.length ? ['odkryta', 'talia'] : ['odkryta']; const L = kombinacje(s.rece[s.tura]).filter(m => bije(m, s.top)); if (s.top) L.push('pas'); return L; },
  zaznacz(s, t) { if (s.faza !== 'gra' || !t.every(k => s.rece[s.tura].includes(k))) return null; const m = rozpoznaj(t); return m && bije(m, s.top) ? m : null; },
  graj(s, r) {
    const p = s.tura, q = 1 - p, wez = (g, k, jawna) => { s.rece[g].push(k); if (jawna) s.jawne[g].push(k); };
    if (s.faza === 'dobor') { const o = s.odkr; s.odkr = null; if (r === 'odkryta') { wez(p, o, true); if (s.talia.length) wez(q, s.talia.pop()); mow(s, () => `bierze odkrytą ${karta(o)}, ${N[q]} z talii`); } else { wez(p, s.talia.pop()); wez(q, o, true); mow(s, () => `bierze z talii, ${N[q]} odkrytą ${karta(o)}`); } s.faza = 'gra'; if (s.talia.length) s.odkr = s.talia.pop(); return; }
    if (r === 'pas') { mow(s, () => 'pas'); s.zagr.push(...s.lewa.flatMap(x => x.k)); s.lewa = []; s.top = null; s.tura = s.kto; s.tur++; s.pauza++; if (s.slepo) { for (const g of [s.kto, 1 - s.kto]) if (s.talia.length) wez(g, s.talia.pop()); mow(s, () => 'obaj dobierają'); } else if (s.odkr !== null) s.faza = 'dobor'; return; }
    for (const k of r.k) { usun(s.rece[p], k); const i = s.jawne[p].indexOf(k); if (i >= 0) s.jawne[p].splice(i, 1); } const m = { t: r.t, n: r.n, hi: r.hi, k: r.k }; s.lewa.push({ p, k: r.k }); s.top = m; s.kto = p; mow(s, () => `${opis(m)}: ${karty(posort(r.k))}`); if (!s.rece[p].length) { s.koniec = true; s.wyszedl = p; return; } s.tura = q;
  },
  wynik(s) { const w = s.wyszedl; return { punkty: w ? [0, 1] : [1, 0], opis: `<strong>${w ? 'Bot pozbył się kart' : 'Pozbyłeś się kart'}</strong><br>${w ? 'Tobie' : 'Botowi'} zostało: ${karty(posort(s.rece[1 - w]))}` }; },
  zamknij(m, s) { m.zacz = s.zacz; }, koniecMeczu(m) { const p = m.punkty; if (Math.max(...p) < +m.o.do) return null; const ja = p[0] > p[1]; return { wygrana: ja, tekst: `${ja ? 'Wygrana' : 'Przegrana'} ${p.join(' : ')}` }; },
  // ukryte: ręka przeciwnika poza kartami, które wziął odkryte, talia i cztery karty na boku
  losuj(s, ja, l) { const d = kopia(s), q = 1 - ja, zn = s.jawne[q], n = s.rece[q].length - zn.length, u = tasuj([...s.rece[q].filter(k => !zn.includes(k)), ...s.talia, ...s.bok], l); d.rece[q] = [...u.splice(0, n), ...zn]; d.bok = u.splice(0, 4); d.talia = u; return d; },
  horyzont: 40, ocena(s) { if (s.koniec) return s.wyszedl ? [-1, 1] : [1, -1]; const v = Math.tanh((zagran(s.rece[1]) - zagran(s.rece[0])) * .3 + (s.rece[1].length - s.rece[0].length) * .06) * .8; return [v, -v]; },
  szybki(s, L, l) {
    if (s.faza === 'dobor') return L.length < 2 ? L[0] : R(s.odkr) >= 9 || zagran([...s.rece[s.tura], s.odkr]) <= zagran(s.rece[s.tura]) ? 'odkryta' : 'talia'; if (l() < .1) return L[Math.floor(l() * L.length)];
    const H = s.rece[s.tura], z0 = zagran(H); let b = 'pas', bv = s.top ? -.9 - (s.rece[1 - s.tura].length < 4 ? .8 : 0) : -99; for (const m of L) { if (m === 'pas') continue; if (m.n === H.length) return m; const v = z0 - zagran(H.filter(k => !m.k.includes(k))) + (s.top ? 0 : m.n * .12) - (m.hi === AS ? .5 * m.n : m.hi * .05) + l() * .3; if (v > bv) { bv = v; b = m; } } return b;
  },
  tokeny: (s, m) => m.k.map(k => 'k' + k),
  etap: s => s.faza, jednostka: 'rozdania', testM: 60, jawny: () => true,
  opis(s, r) { const d = kopia(s); d.op = []; G.graj(d, r); return d.op.join(', '); },
  etykieta(s, r) { return typeof r === 'string' ? { pas: 'Pas', odkryta: `Biorę odkrytą ${s.odkr === null ? '' : ranga(R(s.odkr)) + ZNAK[S(s.odkr)]}`, talia: 'Biorę z talii' }[r] : `${opis(r)}: ${posort(r.k).map(k => ranga(R(k))).join(' ')}`; },
  potwierdz: (s, r) => G.etykieta(s, r),
  uklady: () => [['Jedna', '7♥', ''], ['Para', '7♥ 7♣', ''], ['Ciąg', '4♣ 5♥ 6♥', 'trzy albo więcej, bez asów'], ['Schody', '4♣ 4♥ 5♦ 5♠', 'dwie albo więcej kolejnych par, bez asów'], ['Trójka, czwórka', '6♣ 6♦ 6♥', 'na wyjście, na asa, na parę asów albo na słabszą trójkę lub czwórkę']],
  wyjasnij: s => ['Cel: pozbyć się kart jako pierwszy. Kolory nie mają znaczenia, as jest najwyższy.', 'Dokładasz ten sam rodzaj i tyle samo kart, wartością równe albo wyższe. Albo pas.', 'Trójka i czwórka biją asa i parę asów; bije je tylko wyższa trójka albo czwórka (czwórka bije każdą trójkę).', s.slepo ? 'Pas kończy kolejkę: obaj dobieracie po karcie z talii. Wychodzi ten, kto nie spasował.' : 'Pas kończy kolejkę: ten, kto nie spasował, bierze kartę odkrytą albo z talii, a drugi dostaje tę pozostałą. Wychodzi ten, kto nie spasował.', 'Gdy talia się skończy, nikt już nie dobiera. Cztery karty są poza rozdaniem.'],
  widok(s, ja, U) {
    const q = 1 - ja, zn = s.jawne[q], ile = r => TALIA.filter(k => R(k) === r).length, poszlo = Array.from({ length: 15 }, () => 0); for (const k of [...s.zagr, ...s.lewa.flatMap(x => x.k)]) poszlo[R(k)]++;
    const reszta = [14, 10, 9, 8, 7, 6, 5, 4, 3, 2].filter(r => poszlo[r]).map(r => `${ranga(r)}${poszlo[r] > 1 ? `×${poszlo[r]}` : ''}`).join(' ');
    const srodek = `<div class="wynik">${s.odkr === null ? (s.slepo ? '' : 'talia pusta, bez dobierania') : `do wzięcia <span class="duza">${karta(s.odkr)}</span>`}</div>${s.top ? `<div class="wynik">${opis(s.top)}: <span class="duza">${karty(posort(s.top.k))}</span></div>` : ''}${reszta ? `<div class="wynik"><small>zagrane: ${reszta}</small></div>` : ''}`;
    return { info: [`talia ${s.talia.length}`], gracze: { [q]: { info: `${kart(s.rece[q].length)}${zn.length ? `, w tym ${karty(posort(zn))}` : ''}` }, [ja]: { info: kart(s.rece[ja].length) } }, srodek, reka: s.koniec ? '' : `<div class="karty">${posort(s.rece[ja]).map(k => U.cel('k' + k, ranga(R(k)) + ZNAK[S(k)], `karta k${S(k)}`)).join('')}</div>`, pytanie: !U.gram ? '' : s.faza === 'dobor' ? 'Bot spasował. Którą kartę bierzesz? Drugą dostanie bot.' : s.top ? `Przebij: ${s.top.t === 'z' ? (s.top.n === 4 ? 'wyższa czwórka' : `trójka wyższa niż ${ranga(s.top.hi)} albo czwórka`) : `${opis(s.top)}, ${ranga(s.top.hi)}${s.top.hi === AS ? ', trójka albo czwórka' : ' albo wyżej'}`}. Albo pas.` : 'Wychodzisz: zaznacz karty.' };
  },
};
export default G;
