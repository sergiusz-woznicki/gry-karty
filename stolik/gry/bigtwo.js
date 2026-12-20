// Big Two: wspinaczka 2-4 os; pojedyncza, para, trójka, piątka pokerowa; dwójka najstarsza. Zasady: gry/wybrane/wsp-big-two.txt.
import { S, R, K, talia, karta } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
import { POKER5 } from '../wspolne/uklady.js';

const KOL = [1, 0, 2, 3], v = k => R(k) === 2 ? 15 : R(k), sila = k => v(k) * 4 + KOL[S(k)], D3 = K(1, 3); // karo < trefl < kier < pik
const PIATKI = ['strit', 'kolor', 'full', 'kareta', 'poker'], NAZ = { 1: 'pojedyncza', 2: 'para', 3: 'trójka' };
/** Kombinacja z kart t (null: niepoprawna): { k, n, typ, klucz } */
export function rozpoznaj(t) {
  const n = t.length, k = t.slice().sort((a, b) => sila(a) - sila(b)), hi = sila(k[n - 1]);
  if (n === 1) return { k, n, typ: 0, klucz: hi }; if (n === 2 || n === 3) return k.every(x => R(x) === R(k[0])) ? { k, n, typ: 0, klucz: hi } : null; if (n !== 5) return null;
  const rs = k.map(R), kolor = k.every(x => S(x) === S(k[0])), ile = new Map(); for (const r of rs) ile.set(r, (ile.get(r) || 0) + 1); const c = [...ile.values()].sort((a, b) => b - a);
  const sr = rs.slice().sort((a, b) => a - b), strit = c[0] === 1 && sr[4] - sr[0] === 4; // 2 nisko w stricie (ranga 2), as wysoko (14)
  const stritHi = strit ? sila(k.slice().sort((a, b) => R(a) - R(b))[4]) : 0, rangaZ = m => [...ile.entries()].find(e => e[1] === m)[0];
  if (strit && kolor) return { k, n, typ: 4, klucz: stritHi }; if (c[0] === 4) return { k, n, typ: 3, klucz: v(K(0, rangaZ(4))) }; if (c[0] === 3 && c[1] === 2) return { k, n, typ: 2, klucz: v(K(0, rangaZ(3))) };
  if (kolor) return { k, n, typ: 1, klucz: hi }; if (strit) return { k, n, typ: 0, klucz: stritHi }; return null;
}
const bije = (m, top) => !top || (m.n === top.n && (m.typ > top.typ || (m.typ === top.typ && m.klucz > top.klucz)));
function kombinacje(h, top) {
  const out = [], n = top ? top.n : 0, dodaj = t => { const m = rozpoznaj(t); if (m && bije(m, top)) out.push(m); };
  if (!n || n === 1) for (const a of h) dodaj([a]);
  if (!n || n === 2 || n === 3) for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) { if (R(h[i]) !== R(h[j])) continue; if (!n || n === 2) dodaj([h[i], h[j]]); if (!n || n === 3) for (let l = j + 1; l < h.length; l++) if (R(h[l]) === R(h[i])) dodaj([h[i], h[j], h[l]]); }
  if (!n || n === 5) { const pR = new Map(), widz = new Set(), d5 = t => { const k = t.slice().sort((x, y) => x - y).join(); if (!widz.has(k)) { widz.add(k); dodaj(t); } };
    for (const k of h) { if (!pR.has(R(k))) pR.set(R(k), []); pR.get(R(k)).push(k); }
    const komb = (t, r, od = 0, acc = [], out = []) => { if (acc.length === r) { out.push(acc.slice()); return out; } for (let i = od; i < t.length; i++) { acc.push(t[i]); komb(t, r, i + 1, acc, out); acc.pop(); } return out; };
    for (let c = 0; c < 4; c++) { const f = h.filter(k => S(k) === c); if (f.length >= 5) for (const t of komb(f, 5)) d5(t); }
    for (let a = 2; a <= 10; a++) { const g = [0, 1, 2, 3, 4].map(i => pR.get(a + i) || []); if (g.some(x => !x.length)) continue; const rek = (i, acc) => { if (i === 5) return d5(acc.slice()); for (const k of g[i]) { acc.push(k); rek(i + 1, acc); acc.pop(); } }; rek(0, []); }
    for (const [r3, t3] of pR) if (t3.length >= 3) for (const tr of komb(t3, 3)) for (const [r2, t2] of pR) if (r2 !== r3 && t2.length >= 2) for (const pa of komb(t2, 2)) d5([...tr, ...pa]);
    for (const [r4, t4] of pR) if (t4.length === 4) for (const k of h) if (R(k) !== r4) d5([...t4, k]); }
  return out;
}
// podawanie przed rozdaniem (opcja): każdy wybiera karty i podaje lewemu (we dwoje: przeciwnikowi), potem zaczyna ten, kto ma 3♦ (we dwoje: najniższą)
function zacznij(s) { const naj = s.n === 2 ? s.rece.flat().reduce((a, b) => sila(b) < sila(a) ? b : a) : D3; s.musi = naj; s.tura = s.ostatni = s.rece.findIndex(r => r.includes(naj)); s.faza = 'gra'; }
function podaj(s) { s.dal = s.wym; s.dost = s.rece.map(() => []); s.wym.forEach((t, p) => { const q = (p + 1) % s.n; for (const k of t) { s.rece[p].splice(s.rece[p].indexOf(k), 1); s.rece[q].push(k); s.dost[q].push(k); } }); s.wym = s.rece.map(() => []); s.pauza++; zacznij(s); }
const opis = m => m.n === 5 ? PIATKI[m.typ] : NAZ[m.n], kara = n => n >= 13 ? 3 * n : n >= 10 ? 2 * n : n;
const G = {
  id: 'bigtwo', nazwa: 'Big Two', krotko: 'Wspinaczka: bijesz tą samą kombinacją, wyższą; dwójka najstarsza, pierwszy bez kart wygrywa', plik: 'wybrane/wsp-big-two.txt',
  wersja: 'pełne zasady, 2-4 os (2 i 3 os po 17 kart; we troje ostatnia karta dla tego, kto ma 3♦); cztery rozdania, suma karnych.',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['4', '4'], ['3', '3'], ['2', '2']] }, { id: 'pas', nazwa: 'Podawanie', lista: [['3', '3 karty lewemu (we dwoje: przeciwnikowi)'], ['1', '1 karta lewemu'], ['0', 'bez']] }],
  mecz: o => ({ n: +o.osob }),
  rozdaj(m, l) {
    const n = m.n, t = tasuj(talia(), l), ile = n === 4 ? 13 : 17, rece = Array.from({ length: n }, (_, p) => t.slice(p * ile, p * ile + ile)), reszta = t.slice(n * ile);
    if (n === 3) rece[rece.findIndex(r => r.includes(D3)) >= 0 ? rece.findIndex(r => r.includes(D3)) : 0].push(...reszta);
    const ile3 = +(m.o.pas || 0), s = { n, rece, odpad: n === 2 ? reszta : [], top: null, ostatni: 0, pasy: 0, tura: 0, musi: null, log: [], zeszlo: [], pauza: 0, koniec: false, wygral: -1, ile3, faza: 'gra', wym: rece.map(() => []), dal: null, dost: null };
    if (ile3) { s.faza = 'pas'; return s; } zacznij(s); return s;
  },
  ruchy(s) { if (s.koniec) return []; const p = s.tura; if (s.faza === 'pas') return s.rece[p].filter(k => !s.wym[p].includes(k)); let L = kombinacje(s.rece[p], s.top); if (s.musi !== null) L = L.filter(m => m.k.includes(s.musi)); if (s.top) L.push('pas'); return L; },
  zaznacz(s, t) { if (s.faza === 'pas') return t.length === 1 && s.rece[s.tura].includes(t[0]) && !s.wym[s.tura].includes(t[0]) ? t[0] : null; const m = rozpoznaj(t); if (!m || !t.every(k => s.rece[s.tura].includes(k)) || !bije(m, s.top) || (s.musi !== null && !t.includes(s.musi))) return null; return m; },
  graj(s, r) {
    const p = s.tura, N = G.nazwy({ n: s.n });
    if (s.faza === 'pas') { s.wym[p].push(r); if (s.wym[p].length < s.ile3) return; if (p < s.n - 1) { s.tura = p + 1; return; } return podaj(s); }
    if (r === 'pas') { s.pasy++; s.log.push(`${N[p]}: pas`); if (s.pasy >= s.n - 1) { s.top = null; s.pasy = 0; s.tura = s.ostatni; s.pauza++; s.log = []; return; } s.tura = (p + 1) % s.n; return; }
    for (const k of r.k) { s.rece[p].splice(s.rece[p].indexOf(k), 1); s.zeszlo.push(k); } s.top = r; s.ostatni = p; s.pasy = 0; s.musi = null; s.log.push(`${N[p]}: ${r.k.map(karta).join(' ')}`); if (s.log.length > 8) s.log.shift();
    if (!s.rece[p].length) { s.koniec = true; s.wygral = p; return; } s.tura = (p + 1) % s.n;
  },
  wynik(s) { const pk = s.rece.map(r => -kara(r.length)); return { punkty: pk, opis: `<strong>${s.wygral ? G.nazwy({ n: s.n })[s.wygral] + ' wygrywa' : 'Wygrywasz'}</strong>. Karne: ${pk.map(x => -x).join(' : ')}` }; },
  koniecMeczu(m) { if (m.nr < 4) return null; const naj = Math.max(...m.punkty), ja = m.punkty[0] === naj, rem = ja && m.punkty.filter(x => x === naj).length > 1; return { wygrana: rem ? null : ja, tekst: `${rem ? 'Remis' : ja ? 'Wygrana' : 'Przegrana'}: karne ${m.punkty.map(x => -x).join(' : ')}` }; },
  nazwy: m => m.n === 2 ? ['Ty', 'Bot'] : m.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : ['Ty', 'Lewy', 'Górny', 'Prawy'],
  losuj(s, kto, l) { const d = kopia(s), q0 = (kto + 1) % s.n, zn = s.dal ? s.dal[kto].filter(k => s.rece[q0].includes(k)) : [], pula = [...d.odpad]; d.rece.forEach((r, p) => { if (p !== kto) pula.push(...r.filter(k => !zn.includes(k))); }); tasuj(pula, l); let i = 0; d.rece.forEach((r, p) => { if (p !== kto) { const z = p === q0 ? zn : []; d.rece[p] = [...z, ...pula.slice(i, i + r.length - z.length)]; i += r.length - z.length; } }); d.odpad = pula.slice(i); if (s.faza === 'pas') d.wym = d.wym.map((t, p) => p === kto ? t : d.rece[p].slice(0, t.length)); if (d.dal) d.dal = d.dal.map((t, p) => p === kto ? t : null); return d; }, // podane lewemu karty zna; cudzych wyborów nie
  naraz: s => s.faza === 'pas',
  ocena(s) { const p = s.koniec ? G.wynik(s).punkty : s.rece.map(r => -r.length), sr = p.reduce((a, b) => a + b, 0) / p.length; return p.map(x => x - sr); },
  kandydaci(s, L) { const k = L.filter(x => typeof x === 'object'); if (k.length <= 14) return L; const w = m => m.n === 5 ? m.typ * 20 + m.klucz / 4 : m.klucz / 4 - m.n * 3; return [...k.sort((a, b) => w(a) - w(b)).slice(0, 14), ...L.filter(x => typeof x !== 'object')]; },
  szybki(s, L, l) { if (s.faza === 'pas') { const h = s.rece[s.tura], para = k => h.filter(x => R(x) === R(k)).length > 1, poj = L.filter(k => !para(k)); return (poj.length ? poj : L).reduce((a, b) => sila(b) < sila(a) ? b : a); } const k = L.filter(x => typeof x === 'object'); if (!k.length) return 'pas'; if (l() < .1) return L[Math.floor(l() * L.length)];
    if (!s.top) { const w = m => -m.n * 8 + m.klucz / 4; return k.reduce((a, b) => w(b) < w(a) ? b : a); }
    const b = k.reduce((a, c) => c.typ * 100 + c.klucz < a.typ * 100 + a.klucz ? c : a); return b.klucz / 4 >= 14 && s.rece.every((r, q) => q === s.tura || r.length > 4) && l() < .5 ? 'pas' : b; },
  tokeny: (s, r) => typeof r === 'object' ? r.k.map(k => 'k' + k) : null,
  etykieta: (s, r) => typeof r === 'number' ? `Podaj: ${karta(r)}` : r === 'pas' ? 'Pas' : `${opis(r)}: ${r.k.map(karta).join(' ')}`, potwierdz: (s, r) => typeof r === 'number' ? `Podaj ${s.n === 2 ? 'przeciwnikowi' : 'lewemu'}: ${karta(r)}` : `Zagraj: ${opis(r)}`,
  bezDziennika: true, etap: s => s.faza, jednostka: 'karne',
  widok(s, ja, U) {
    const N = G.nazwy({ n: s.n }), gr = {}; for (let p = 0; p < s.n; p++) if (p !== ja) gr[p] = { info: s.faza === 'pas' ? `wybrał ${s.wym[p].length}/${s.ile3}` : `${s.rece[p].length} kart${p === s.ostatni && s.top ? ' · leży' : ''}`, karty: s.koniec ? U.tekst(s.rece[p]) : '' };
    const pas = s.faza === 'pas', h = s.rece[ja].filter(k => !pas || !s.wym[ja].includes(k)).sort((a, b) => sila(a) - sila(b)), dost = s.dost && s.dost[ja].length && !s.zeszlo.length ? `dostałeś: ${s.dost[ja].map(karta).join(' ')}` : '';
    return { info: [pas ? '' : s.top ? `leży: ${opis(s.top)}` : 'wyjście', dost].filter(Boolean), gracze: gr,
      srodek: pas ? `<div class="wynik">Podawanie: każdy wybiera ${s.ile3 === 1 ? 'kartę' : s.ile3 + ' karty'} dla ${s.n === 2 ? 'przeciwnika' : 'lewego'}.${s.wym[ja].length ? ` Podajesz: ${s.wym[ja].map(karta).join(' ')}` : ''}</div>` : `<div class="karty">${s.top ? s.top.k.map(k => `<span class="duza">${karta(k)}</span>`).join('') : '<span class="opis">nic nie leży</span>'}</div>`,
      reka: s.koniec ? U.tekst(h) : `<div class="karty">${h.map(k => U.kz(k)).join('')}</div>`,
      pytanie: !U.gram ? '' : pas ? `Zaznacz kartę do podania (${s.wym[ja].length + 1} z ${s.ile3}).` : s.musi !== null ? `Zaczynasz: zagraj ${karta(s.musi)} (sama albo w kombinacji).` : s.top ? `Przebij: ${opis(s.top)} wyższa, albo pas.` : 'Wychodzisz: dowolna kombinacja.' };
  },
  uklady: () => [['Pojedyncza', '2♠', 'najwyższa 2, potem A, K...; remis rangi: ♠ > ♥ > ♣ > ♦'], ['Para', '9♣ 9♥', ''], ['Trójka', '9♣ 9♦ 9♥', ''], ['Piątki, od najsłabszej:', '', 'piątkę bije tylko wyższa piątka'], ['Strit', '2♦ 3♣ 4♥ 5♠ 6♣', 'pięć kolejnych; 2 nisko, najwyższy A K Q J 10'], ['Kolor', '3♥ 7♥ 9♥ J♥ K♥', ''], ['Full', '8♣ 8♦ 8♥ 4♠ 4♥', ''], ['Kareta + karta', '9♣ 9♦ 9♥ 9♠ 3♦', ''], ['Poker', '5♠ 6♠ 7♠ 8♠ 9♠', 'strit w kolorze']],
  wyjasnij: s => [...(s && s.ile3 ? [`Podawanie: przed rozdaniem każdy wybiera ${s.ile3 === 1 ? 'kartę' : s.ile3 + ' karty'} i podaje ${s.n === 2 ? 'przeciwnikowi' : 'lewemu'}; zwykle słabe pojedyncze (pary i dwójki zatrzymaj). Potem zaczyna 3♦.`] : []), 'Starszeństwo: 3 4 ... K A 2; przy remisie kolor: ♠ > ♥ > ♣ > ♦.', 'Bijesz tym samym rodzajem i liczbą kart, wyżej; piątkę bije tylko wyższa piątka. Pas nie zamyka drogi. Wszyscy inni spasowali: wychodzi ten, kto zagrał ostatni.', 'Kto pierwszy bez kart, wygrywa. Karne: 1 za kartę na ręce; 2 za kartę przy 10-12; 3 za kartę przy 13+. Zaznacz karty i Zagraj.'],
  karty: s => [...s.rece.flat(), ...s.odpad, ...s.zeszlo], talia: talia(),
};
export default G;
