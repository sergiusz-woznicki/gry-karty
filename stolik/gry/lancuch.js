// Łańcuch: draft i silnik, każdy kolor żywi następny (♣ las, ♦ złoto, ♥ ludzie, ♠ miecze). Zasady: gry/wybrane/inne-lancuch.txt.
import { S, R, K, kolor, karta, karty, usun, ile, ile_, DRUGA } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js'; import { rozdziel } from '../wspolne/lewy.js';
const T80 = [0, DRUGA].flatMap(d => [1, 2, 3, 4, 5, 6, 7, 11, 12, 13].flatMap(r => [0, 1, 2, 3].map(c => d + K(c, r)))), REKA = { 2: 7, 3: 6, 4: 5 }, PLACI = [0, 0, 1, 2]; // ♣ i ♦ płaci się ♣, ♥ ♦, ♠ ♥
export const koszt = k => R(k) <= 7 ? R(k) : 4, figura = k => R(k) > 7;
/** Moneta koloru c: ♠ to punkt; inna na budowę, która jej potrzebuje (najbliższą końca, potem najstarszą), inaczej przepada. */
export function moneta(g, c) { if (c === 3) { g.pik++; return; } let b = null; for (const x of g.bud) if (PLACI[S(x.k)] === c && (!b || koszt(x.k) - x.ma < koszt(b.k) - b.ma)) b = x; if (!b) return; b.ma++; if (b.ma >= koszt(b.k)) { g.bud.splice(g.bud.indexOf(b), 1); g.gotowe.push(b.k); } }
export function punkty(g) { return g.pik + g.gotowe.reduce((a, k) => a + (figura(k) ? ile(g.gotowe, x => S(x) === S(k)) : R(k)), 0); }
function produkcja(s) { for (let c = 0; c < 4; c++) for (const g of s.g) { let n = ile(g.gotowe, k => S(k) === c) + (c === 0 ? 3 : 0); while (n-- > 0) moneta(g, c); } }
function rozdajRunde(s) { const n = s.n, h = REKA[n]; s.rece = Array.from({ length: n }, () => s.talia.splice(0, h)); s.wyb = Array(n).fill(null); s.tura = 0; }
const SYM = ['🌲', '💰', '👤', '⚔'];
const G = {
  id: 'lancuch', nazwa: 'Łańcuch', krotko: 'Draft i silnik: każdy kolor żywi następny (w stronę Nowego Wspaniałego Świata)', plik: 'wybrane/inne-lancuch.txt',
  wersja: '2-4 osoby, 4 rundy, trzy darmowe ♣. Monety rozkłada aplikacja: na budowę, która ich potrzebuje, najpierw najbliższą końca. Wybieracie naraz: boty nie widzą twojego wyboru.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['3', '3 osoby'], ['2', '2 osoby'], ['4', '4 osoby']] }],
  mecz: o => ({ n: +o.osob }), nazwy: m => m.n === 4 ? ['Ty', 'Lewy', 'Górny', 'Prawy'] : m.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : ['Ty', 'Bot'],
  rozdaj(m, los) { const s = { n: m.n, talia: tasuj(T80.slice(), los), runda: 1, g: Array.from({ length: m.n }, () => ({ bud: [], gotowe: [], pik: 0 })), ost: null, pauza: 0, koniec: false }; rozdajRunde(s); return s; },
  ruchy: s => s.rece[s.tura].flatMap(k => [{ k, b: 1 }, { k, b: 0 }]), naraz: () => true, miesza: () => false,
  graj(s, r) {
    s.prod = null; s.wyb[s.tura] = r; if (s.tura < s.n - 1) { s.tura++; return; }
    s.ost = s.wyb.slice(); s.wyb.forEach((x, p) => { usun(s.rece[p], x.k); const g = s.g[p]; if (x.b) g.bud.push({ k: x.k, ma: 0 }); else moneta(g, S(x.k)); }); s.wyb = Array(s.n).fill(null); s.tura = 0; s.pauza++;
    if (s.rece[0].length) { const lewo = s.runda % 2 === 1; s.rece = s.rece.map((_, p) => s.rece[lewo ? (p + s.n - 1) % s.n : (p + 1) % s.n]); return; }
    const got = s.g.map(x => x.gotowe.length); produkcja(s); s.prod = s.g.map((x, p) => x.gotowe.slice(got[p])); if (s.runda === 4) { s.koniec = true; return; } s.runda++; rozdajRunde(s);
  },
  wynik(s) { const p = s.g.map(punkty), N = G.nazwy(s); return { punkty: p, opis: N.map((x, i) => `${x} <b>${p[i]}</b>`).join(', ') }; },
  koniecMeczu(m) { if (!m.nr) return null; const p = m.punkty, naj = Math.max(...p), ja = p[0] === naj, remis = ja && ile(p, x => x === naj) > 1; return { wygrana: remis ? null : ja, tekst: `${remis ? 'Remis' : ja ? 'Wygrałeś' : 'Przegrałeś'} ${p.join(' : ')}` }; },
  losuj(s, kto, los) { const d = kopia(s), pula = [...s.talia], M = []; s.rece.forEach((r, p) => { if (p !== kto) { pula.push(...r); M.push({ ile: r.length, daj: t => { d.rece[p] = t; } }); } }); d.wyb = d.wyb.map((x, p) => p === kto ? x : null); M.push({ ile: s.talia.length, daj: t => { d.talia = t; } }); rozdziel(pula, M, los);
    // cudzy wybór z tej kolejki: nieznany, zgadnięty szybką grą
    for (let p = 0; p < s.n; p++) if (p !== kto && s.wyb[p] !== null) { const t = d.tura; d.tura = p; d.wyb[p] = G.szybki(d, G.ruchy(d), los); d.tura = t; } return d; },
  szybki(s, L, los) { if (los() < .15) return L[Math.floor(los() * L.length)]; const g = s.g[s.tura], zostalo = 4 - s.runda + s.rece[s.tura].length / REKA[s.n], v = r => { const k = r.k, c = S(k); if (!r.b) return (c === 3 ? 1.2 : .4) + (g.bud.some(x => PLACI[S(x.k)] === c) ? 1 : 0); const prod = ile(g.gotowe, x => S(x) === PLACI[c]) + (PLACI[c] === 0 ? 3 : 0), czas = koszt(k) / Math.max(.5, prod); return czas > zostalo * 1.3 + .5 ? -1 : (figura(k) ? 1 + ile(g.gotowe.concat(g.bud.map(x => x.k)), x => S(x) === c) : R(k) * .6) + (c < 3 ? (4 - s.runda) * .8 : 0) - czas * .3; }; return L.reduce((a, b) => v(b) > v(a) ? b : a); },
  tokeny: (s, r) => ['k' + r.k, r.b ? 'xb' : 'xp'], etykieta: (s, r) => typeof r === 'object' ? `${karta(r.k)}: ${r.b ? 'buduj' : 'przerób'}` : r, potwierdz: (s, r) => r.b ? 'Buduj' : 'Przerób', etap: () => 'draft', bezDziennika: true, bezPunktow: true, jednostka: 'punkty', tytul: (m, s) => `Runda ${s.runda} z 4`, testM: 40,
  zdarzenia(s, r, przed) { const N = G.nazwy(s); return !s.ost || s.ost === przed ? [] : [...s.ost.map((x, p) => `${N[p]}: ${x.b ? 'budowa' : 'na monetę'} ${karta(x.k)}`), ...(s.prod ? [`<b>produkcja</b>, ukończone: ${s.prod.map((t, p) => t.length ? `${N[p]} ${t.map(karta).join(' ')}` : '').filter(Boolean).join(', ') || 'nic'}`] : [])]; },
  widok(s, ja, U) {
    const plan = (p, pelny) => { const g = s.g[p]; return `<div class="plan">${[0, 1, 2, 3].map(c => { const gt = g.gotowe.filter(k => S(k) === c), b = g.bud.filter(x => S(x.k) === c); return gt.length || b.length ? `<div>${kolor(c)}${SYM[c]} ${gt.map(k => `<b>${karta(k).replace(/<[^>]+>/g, '')}</b>`).join(' ')}${b.map(x => ` <span class="bud">${karta(x.k).replace(/<[^>]+>/g, '')} ${x.ma}/${koszt(x.k)}</span>`).join('')}</div>` : ''; }).join('')}${g.pik ? `<div>${kolor(3)}${SYM[3]} zebrane: ${g.pik}</div>` : ''}</div>`; }, g = {};
    for (let p = 0; p < s.n; p++) g[p] = { info: `<b>${punkty(s.g[p])}</b> pkt${p !== ja && s.wyb[p] !== null ? ' · już wybrał' : ''}${p !== ja ? plan(p) : ''}` };
    return { info: [`w talii ${s.talia.length}`], gracze: g, srodek: `${plan(ja)}`, reka: s.koniec ? '' : `<div class="karty">${s.rece[ja].slice().sort((a, b) => S(a) - S(b) || R(a) - R(b)).map(k => U.kz(k)).join('')}</div><div class="rzad">${U.cel('xb', 'Buduj')}${U.cel('xp', 'Przerób na monetę')}</div>`, pytanie: s.koniec ? '' : `Weź kartę: buduj albo przerób na monetę jej koloru. Kosztuje tyle, ile na karcie, figura 4. Pod kartą: czym płacisz → co daje.` };
  },
  wyjasnij: () => ['Każdy kolor żywi następny: 🌲 las (♣), 💰 złoto (♦), 👤 ludzie (♥), ⚔ miecze (♠).', 'Bierzesz jedną kartę z ręki, resztę dostaje sąsiad. Kartę budujesz albo przerabiasz na monetę jej koloru.', 'Budowa: karta n kosztuje n monet poprzedniego koloru (♦ i ♣ płaci się ♣, ♥ ♦, ♠ ♥), as 1, figura 4. Monety same trafiają na budowę.', 'Po każdej rundzie produkcja ♣ ♦ ♥ ♠: każda ukończona karta daje monetę swojego koloru, plus 3 darmowe ♣.', 'Punkty: liczba na ukończonej karcie; figura: tyle, ile masz ukończonych kart jej koloru; każda moneta ♠ 1.'],
  karty: s => [...s.talia, ...s.rece.flat(), ...s.g.flatMap(g => [...g.gotowe, ...g.bud.map(x => x.k)])], talia: null,
};
delete G.talia; export default G;
