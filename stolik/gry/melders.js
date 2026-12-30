// Melders High (Ákos Plesznivy): cztery rundy, w każdej naraz odkładasz jedną z czterech grup (4, 3, 2, 1 karta), potem bierzesz kartę z wymiany, najpierw ten, kto odłożył mniej. Zasady: gry/wybrane/inne-melders-high.txt.
// s.kl[p][n]: grupa z n kart albo null, s.nau[p]: nauczyciel, s.wym: wymiana, s.osiol: kto ma osła, s.faza: wybor | wymiana, s.kol: kolejka do brania, s.wyb[p]: wybór w tej rundzie, s.zn[p]: karty z ręki p, które wszyscy widzieli
import { S, R, karta, karty, kart, kolor, ranga, usun, talia, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const GRUPY = { 4: 'Sportowcy', 3: 'Kujony', 2: 'Elita', 1: 'Samotnik' };
const UCZ = talia(1, 10), NAU = talia(11, 13), TALIA = [...UCZ, ...NAU], TYPY = [4, 3, 2, 1], N = { 2: ['Ty', 'Bot'], 3: ['Ty', 'Lewy', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'] }, nazwa = k => ranga(R(k)) + ZNAK[S(k)], poR = t => t.slice().sort((a, b) => R(b) - R(a) || S(a) - S(b));
export const prawy = (n, p) => (p + n - 1) % n, sasiedzi = (n, p) => n === 2 ? [1 - p] : [(p + 1) % n, (p + n - 1) % n], klasa = (s, p) => [s.nau[p], ...TYPY.flatMap(t => s.kl[p][t] || [])];
/** Najliczniejszy kolor wśród sportowców: { n, suma }; przy równej liczbie wyższa suma. */
export function druzyna(t) { const n = [0, 0, 0, 0], m = [0, 0, 0, 0]; for (const k of t) { n[S(k)]++; m[S(k)] += R(k); } let b = 0; for (let c = 1; c < 4; c++) if (n[c] > n[b] || (n[c] === n[b] && m[c] > m[b])) b = c; return { n: n[b], suma: m[b] }; }
const kolory = t => new Set(t.map(S)).size;
export const kujony = t => t.reduce((a, k) => a + R(k), 0) === 13 ? 3 * kolory(t) : 0;
export const elita = (t, kl) => t.reduce((a, k) => a + kl.filter(x => S(x) === S(k)).length, 0);
export function samotnik(k, kl) { const n = kl.filter(x => x !== k && (S(x) === S(k) || R(x) === R(k))).length; return n ? -n : 4; }
export const nauczyciel = (nk, kl) => { const c = S(nk), r = R(nk); if (r === 11) return kl[4] ? kl[4].filter(k => S(k) === c).length : 0; if (r === 12) return kl[3] && kolory([...kl[3], nk]) === 4 ? 4 : 0; return kl[2] ? 2 * kl[2].filter(k => S(k) === c).length : 0; };
/** Punkty z tego, co leży: [{ 4, 3, 2, 1, nau, razem }]. */
export function punkty(s) { return s.kl.map((kl, p) => { const o = { 4: 0, 3: 0, 2: 0, 1: 0, nau: nauczyciel(s.nau[p], kl), razem: 0 }; if (kl[4]) { const d = druzyna(kl[4]); for (const q of sasiedzi(s.n, p)) if (s.kl[q][4] && d.suma >= druzyna(s.kl[q][4]).suma) o[4] += d.n; } if (kl[3]) o[3] = kujony(kl[3]); if (kl[2]) o[2] = elita(kl[2], klasa(s, prawy(s.n, p))); if (kl[1]) o[1] = samotnik(kl[1][0], klasa(s, p)); o.razem = o[4] + o[3] + o[2] + o[1] + o.nau; return o; }); }
const ruchyZ = (H, wolne) => { const o = [], t = []; if (wolne.length === 1) return H.length === wolne[0] ? [{ k: H.slice().sort((a, b) => a - b) }] : []; const h = H.slice().sort((a, b) => a - b), f = (i, n) => { if (!n) { o.push({ k: t.slice() }); return; } for (let j = i; j <= h.length - n; j++) { t.push(h[j]); f(j + 1, n - 1); t.pop(); } }; for (const n of wolne) f(0, n); return o; };
const wolne = (s, p) => TYPY.filter(t => !s.kl[p][t]);
// ile warta będzie grupa na oko; to, czego jeszcze nie widać, liczone średnio
const BAZA = { 4: 2, 3: 5.5, 2: 6, 1: -1.5 };
function oko(s, p, t) {
  const n = t.length, nk = s.nau[p], c = S(nk), r = R(nk);
  if (n === 4) { const d = druzyna(t); let v = 0; for (const q of sasiedzi(s.n, p)) { const x = s.kl[q][4]; v += d.n * (x ? (d.suma >= druzyna(x).suma ? 1 : 0) : 1 / (1 + Math.exp(-(d.suma - 17) / 3.5))); } return v + (r === 11 ? t.filter(k => S(k) === c).length : 0) - (s.n > 2 ? 2 : 0); }
  if (n === 3) return kujony(t) + (r === 12 && kolory([...t, nk]) === 4 ? 4 : 0);
  if (n === 2) { const kl = klasa(s, prawy(s.n, p)); return elita(t, kl) + 2 * (11 - kl.length) * .25 + (r === 13 ? 2 * t.filter(k => S(k) === c).length : 0); }
  const kl = klasa(s, p), m = kl.filter(x => S(x) === S(t[0]) || R(x) === R(t[0])).length, zost = 10 - kl.length; return m ? -m - zost * .28 : 4 * Math.pow(.72, zost) - (1 - Math.pow(.72, zost)) * (1 + zost * .25);
}
// najlepsze grupy, jakie da się jeszcze złożyć z ręki H (każda osobno)
const zapas = (s, p, H, W) => { let v = 0; for (const n of W) { let b = -9; if (H.length >= n) for (const x of ruchyZ(H, [n, 0].slice(0, 2)).filter(y => y.k.length === n)) { const e = oko(s, p, x.k); if (e > b) b = e; } v += b === -9 ? BAZA[n] : b - BAZA[n]; } return v; };
function odkryj(s) { s.ost = { typ: 'grupy', w: s.wyb.map((w, p) => ({ p, k: w.k })) }; s.wyb.forEach((w, p) => { for (const k of w.k) { usun(s.rece[p], k); const i = s.zn[p].indexOf(k); if (i >= 0) s.zn[p].splice(i, 1); } s.kl[p][w.k.length] = w.k; }); const il = s.wyb.map(w => w.k.length); s.wyb = Array(s.n).fill(null); s.pauza++; if (s.runda === 4) { s.koniec = true; return; }
  s.kol = Array.from({ length: s.n }, (_, p) => p).sort((a, b) => il[a] - il[b] || (a - s.osiol + s.n) % s.n - (b - s.osiol + s.n) % s.n); s.faza = 'wymiana'; s.tura = s.kol[0]; }
const G = {
  id: 'melders', nazwa: 'Melders High', krotko: 'Cztery rundy, cztery grupy: sportowcy, kujony, elita i samotnik. Którą odłożyć teraz, a której kart jeszcze szukać? (w stronę Indian Chief)', plik: 'wybrane/inne-melders-high.txt',
  wersja: 'z botami, 2-4 osoby. Punkty liczy aplikacja na bieżąco. Odmiany solo na Stoliku nie ma.', jednostka: 'punkty',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['2', '2 osoby'], ['3', '3 osoby'], ['4', '4 osoby']] }],
  mecz: (o, l) => ({ n: +o.osob, start: Math.floor(l() * +o.osob) }), nazwy: m => N[m.n],
  rozdaj(m, l) { const n = m.n, u = tasuj(UCZ.slice(), l), t = tasuj(NAU.slice(), l); return { n, nau: t.splice(0, n), reszta: t, rece: Array.from({ length: n }, () => u.splice(0, 7)), wym: u.splice(0, 4), talia: u, odl: [], kl: Array.from({ length: n }, () => ({ 4: null, 3: null, 2: null, 1: null })), zn: Array.from({ length: n }, () => []), wyb: Array(n).fill(null), osiol: (m.start + m.nr) % n, runda: 1, faza: 'wybor', kol: [], ost: null, tura: 0, pauza: 0, koniec: false }; },
  talia: () => TALIA.slice(), karty: s => [...s.nau, ...s.reszta, ...s.rece.flat(), ...s.wym, ...s.talia, ...s.odl, ...s.kl.flatMap(k => TYPY.flatMap(t => k[t] || []))],
  ruchy(s) { if (s.koniec) return []; return s.faza === 'wymiana' ? s.wym.slice() : ruchyZ(s.rece[s.tura], wolne(s, s.tura)); },
  graj(s, r) {
    const p = s.tura; if (s.faza === 'wybor') { s.wyb[p] = r; if (p < s.n - 1) s.tura++; else odkryj(s); return; }
    usun(s.wym, r); s.rece[p].push(r); s.zn[p].push(r); s.ost = { typ: 'wymiana' }; s.kol.shift(); if (s.kol.length) { s.tura = s.kol[0]; return; }
    s.osiol = p; s.odl.push(...s.wym); s.wym = []; s.runda++; if (s.runda < 4) s.wym = s.talia.splice(0, 4); s.faza = 'wybor'; s.tura = 0;
  },
  wynik(s) { const P = punkty(s), w = P.map(x => x.razem), naj = Math.max(...w), rem = w.flatMap((x, p) => x === naj ? [p] : []), kto = rem.length === 1 ? rem[0] : rem.includes(s.osiol) ? s.osiol : -1; return { punkty: w, kto: kto < 0 ? rem : [kto], opis: `<strong>${kto === 0 ? 'Wygrana' : kto < 0 ? 'Remis' : `Wygrywa ${N[s.n][kto]}`} ${w.join(' : ')}</strong>${rem.length > 1 && kto >= 0 ? '<br>remis, decyduje osioł' : ''}<br>${P.map((x, p) => `${N[s.n][p]}: ${TYPY.map(t => `${GRUPY[t].toLowerCase()} ${x[t]}`).join(', ')}, nauczyciel ${x.nau}`).join('<br>')}` }; },
  zamknij(m, s, w) { m.kto = w.kto; }, koniecMeczu(m) { if (!m.nr) return null; const ja = m.kto.includes(0); return { wygrana: m.kto.length > 1 && ja ? null : ja, tekst: `${ja ? (m.kto.length > 1 ? 'Remis' : 'Wygrana') : 'Przegrana'} ${m.punkty.join(' : ')}` }; },
  // ukryte: cudze ręce poza kartami z wymiany, talia, odłożeni nauczyciele i cudzy wybór w tej rundzie
  losuj(s, ja, l) { const d = kopia(s), u = tasuj([...s.talia, ...s.rece.flatMap((h, p) => p === ja ? [] : h.filter(k => !s.zn[p].includes(k)))], l); for (let p = 0; p < s.n; p++) if (p !== ja) d.rece[p] = [...s.zn[p], ...u.splice(0, s.rece[p].length - s.zn[p].length)]; d.talia = u; for (let p = 0; p < s.n; p++) if (p !== ja && s.wyb[p]) { const x = { ...d, tura: p }; d.wyb[p] = G.szybki(x, G.ruchy(x), l); } return d; },
  naraz: s => s.faza === 'wybor', ocena(s) { const w = punkty(s).map(x => x.razem), sm = w.reduce((a, b) => a + b, 0), naj = Math.max(...w); return w.map((x, p) => x - (sm - x) / (s.n - 1) + (x === naj ? 3 : 0)); },
  szybki(s, L, l) { const p = s.tura; let b = L[0], bv = -99; if (L.length < 2) return b; if (s.faza === 'wymiana') { const W = wolne(s, p); for (const k of L) { const v = zapas(s, p, [...s.rece[p], k], W) + l() * .6; if (v > bv) { bv = v; b = k; } } return b; } for (const r of L) { const v = oko(s, p, r.k) - BAZA[r.k.length] + l() * 1.2; if (v > bv) { bv = v; b = r; } } return b; },
  kandydaci(s, L) { if (s.faza === 'wymiana' || L.length < 16) return L; const p = s.tura, W = wolne(s, p), O = L.map(r => [r, oko(s, p, r.k) - BAZA[r.k.length]]), o = []; for (const n of W) o.push(...O.filter(x => x[0].k.length === n).sort((a, b) => b[1] - a[1]).slice(0, 5)); return o.map(x => x[0]); },
  tokeny: (s, r) => r.k.map(k => 'k' + k), etap: s => s.faza, sam: s => G.ruchy(s).length === 1, bezPunktow: true, testM: 40, tytul: (m, s) => `Runda ${s.runda} z 4`,
  etykieta: (s, r) => typeof r === 'number' ? `Biorę ${nazwa(r)}` : `${GRUPY[r.k.length]}: ${poR(r.k).map(nazwa).join(' ')}`, potwierdz: (s, r) => G.etykieta(s, r),
  opis: (s, r) => typeof r === 'number' ? `bierze ${karta(r)}` : null, jawny: (s, r) => typeof r === 'number',
  zdarzenia: (s, r, przed) => !s.ost || s.ost === przed || s.ost.typ !== 'grupy' ? [] : s.ost.w.map(x => `${N[s.n][x.p]}: ${GRUPY[x.k.length].toLowerCase()} ${karty(poR(x.k))}`),
  wyjasnij: s => ['W każdej rundzie odkładasz jedną grupę, każdą raz w grze. Liczba kart mówi, która to: 4, 3, 2 albo 1.', '<b>Sportowcy</b> (4): suma najliczniejszego koloru, porównana z sąsiadami. Wygrana albo remis: tyle punktów, ile kart ma ten kolor.', '<b>Kujony</b> (3): muszą dać razem dokładnie 13. Wtedy 3 punkty za każdy różny kolor.', `<b>Elita</b> (2): za każdą z dwóch kart 1 punkt za każdą kartę jej koloru w klasie ${s && s.n === 2 ? 'przeciwnika' : 'gracza po prawej'}, z nauczycielem.`, '<b>Samotnik</b> (1): −1 za każdą twoją kartę w tym samym kolorze albo tej samej wartości. Gdy nie ma żadnej, +4.', '<b>Nauczyciel</b>: walet +1 za każdego sportowca w swoim kolorze, dama +4, gdy kujony mają trzy różne kolory, a ona czwarty (nawet bez trzynastki), król +2 za każdą kartę elity w swoim kolorze.', 'Po rundzie każdy bierze kartę z wymiany, najpierw ten, kto odłożył mniej kart. Kto bierze ostatni, dostaje osła: przy równych grupach bierze pierwszy i wygrywa remis na końcu.', 'Punkty przy graczach są liczone z tego, co już leży.'],
  widok(s, ja, U) {
    const P = punkty(s), g = {}; for (let p = 0; p < s.n; p++) { const kl = s.kl[p], zn = p !== ja && !s.koniec ? s.zn[p] : []; g[p] = { info: `teraz <b>${P[p].razem}</b> · nauczyciel ${karta(s.nau[p])}${U.moc(s.nau[p])}${!s.koniec && s.osiol === p ? ' · osioł' : ''}${TYPY.filter(t => kl[t]).map(t => `<br><small>${GRUPY[t].toLowerCase()} ${P[p][t]}:</small> ${karty(poR(kl[t]))}`).join('')}${zn.length ? `<br><small>na ręce ma ${karty(zn)}</small>` : ''}` }; }
    const wym = s.wym.length ? `<div class="wynik">wymiana</div><div class="karty">${s.wym.map(k => U.cel('k' + k, nazwa(k), `karta k${S(k)}`)).join('')}</div>` : '';
    return { info: [], gracze: g, srodek: wym, reka: s.koniec ? '' : U.reka(s.rece[ja]), pytanie: !U.gram ? '' : s.faza === 'wymiana' ? 'Weź jedną kartę z wymiany.' : `Zaznacz grupę: ${wolne(s, ja).map(t => `${GRUPY[t].toLowerCase()} (${t})`).join(', ')}.` };
  },
};
export default G;
