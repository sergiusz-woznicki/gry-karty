// Paparazzi (Scott Huntington, Femtitvå 1.2, s. 17; z Samurai Knizii): 12 figur w siatce 3 x 4, karty w szparach działają na jedną albo dwie figury. Zasady: gry/wybrane/inne-paparazzi.txt.
// s.fig[0-11]: figury wierszami; s.pl[0-30]: { k, p } albo null; miejsca 0-14 w wierszach figur (5 na wiersz), 15-30 nad i pod figurami (4 rzędy po 4). s.rece, s.talie: karty własnego koloru.
import { S, R, karta, ranga, usun, talia, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const KOL = [3, 2, 0, 1], WART = { 11: 3, 12: 4, 13: 5 }, PREMIA = [0, 0, 2, 3], OD = { 2: 1, 3: 2, 4: 3 }, nazwa = k => ranga(R(k)) + ZNAK[S(k)];
export const PRZY = Array.from({ length: 31 }, (_, i) => { if (i < 15) { const w = Math.floor(i / 5), c = i % 5; return [c > 0 ? w * 4 + c - 1 : -1, c < 4 ? w * 4 + c : -1].filter(x => x >= 0); } const w = Math.floor((i - 15) / 4), c = (i - 15) % 4; return [w > 0 ? (w - 1) * 4 + c : -1, w < 3 ? w * 4 + c : -1].filter(x => x >= 0); });
export const OBOK = Array.from({ length: 12 }, (_, f) => PRZY.flatMap((t, i) => t.includes(f) ? [i] : []));
export const sumy = (s, f) => { const w = Array(s.n).fill(0); for (const i of OBOK[f]) { const x = s.pl[i]; if (x) w[x.p] += R(x.k); } return w; };
const wolne = (s, f) => { let n = 0; for (const i of OBOK[f]) if (!s.pl[i]) n++; return n; };
export const czyja = w => { const m = Math.max(...w); return m > 0 && w.filter(x => x === m).length === 1 ? w.indexOf(m) : -1; };
export function punkty(s) { const w = Array(s.n).fill(0), kol = Array.from({ length: s.n }, () => [0, 0, 0, 0]); s.fig.forEach((k, f) => { const p = czyja(sumy(s, f)); if (p >= 0) { w[p] += WART[R(k)]; kol[p][S(k)]++; } }); return w.map((x, p) => x + kol[p].reduce((a, n) => a + PREMIA[n], 0)); }
// zwycięzca: najwięcej punktów; we dwoje remis dla zaczynającego (drugi ma ostatnie słowo), przy 3-4 osobach -1
export const zwyciezca = (s, w = punkty(s)) => { const m = Math.max(...w), t = w.flatMap((x, p) => x === m ? [p] : []); return t.length === 1 ? t[0] : s.n === 2 ? s.start : -1; };
const szansa = (w, p, o) => { let r = 0; for (let q = 0; q < w.length; q++) if (q !== p && w[q] > r) r = w[q]; const d = w[p] - r; return o ? Math.tanh(d / (2 + 2.2 * o)) : Math.sign(d); };
// zysk z położenia karty na oko: zmiana szansy na każdą z figur obok razy jej wartość; wysokich kart szkoda na pewniaki i na skraj
function zysk(s, r) { const p = s.tura; let v = 0; for (const f of PRZY[r.i]) { const w = sumy(s, f), o = wolne(s, f), a = szansa(w, p, o); w[p] += R(r.k); v += (szansa(w, p, o - 1) - a) * (WART[R(s.fig[f])] + 1.2); } return v - R(r.k) * .12; }
const gdzie = (s, i) => PRZY[i].length > 1 ? `między ${karta(s.fig[PRZY[i][0]])} i ${karta(s.fig[PRZY[i][1]])}` : `${i < 15 ? 'z boku' : i < 19 ? 'nad' : 'pod'} ${karta(s.fig[PRZY[i][0]])}`;

const G = {
  id: 'paparazzi', nazwa: 'Paparazzi', krotko: 'Dwanaście gwiazd na siatce: karta położona między dwiema działa na obie, gwiazdę bierze wyższa suma dookoła (w stronę Samurai)', plik: 'wybrane/inne-paparazzi.txt',
  wersja: 'na 2-4 osoby, resztę grają boty. Sumy przy gwiazdach liczy aplikacja.',
  opcje: [{ id: 'osob', nazwa: 'Osób', lista: [[2, '2'], [3, '3'], [4, '4']] }],
  mecz: (o, l) => ({ n: +o.osob || 2, start: Math.floor(l() * (+o.osob || 2)) }),
  rozdaj(m, l) { const s = { n: m.n, fig: tasuj(talia(11, 13), l), pl: Array(31).fill(null), rece: [], talie: [], start: m.start, tura: m.start, pauza: 0, koniec: false, op: null }; for (let p = 0; p < m.n; p++) { const t = tasuj(talia(OD[m.n], 10, [KOL[p]]), l); s.rece.push(t.splice(0, 3)); s.talie.push(t); } return s; },
  talia: s => { const t = talia(11, 13); for (let p = 0; p < s.n; p++) t.push(...talia(OD[s.n], 10, [KOL[p]])); return t; }, karty: s => [...s.fig, ...s.rece.flat(), ...s.talie.flat(), ...s.pl.filter(Boolean).map(x => x.k)],
  ruchy(s) { if (s.koniec) return []; const L = []; for (const k of s.rece[s.tura]) for (let i = 0; i < 31; i++) if (!s.pl[i]) L.push({ k, i }); return L; },
  graj(s, r) { const p = s.tura; if (s.op) s.op.push(`${karta(r.k)} ${gdzie(s, r.i)}`); usun(s.rece[p], r.k); s.pl[r.i] = { k: r.k, p }; s.ost = r.i; if (s.talie[p].length) s.rece[p].push(s.talie[p].pop()); s.tura = (p + 1) % s.n; if (s.rece.every(h => !h.length) || s.pl.every(Boolean)) { /* we czworo 32 karty na 31 miejsc */ s.koniec = true; s.pauza++; } },
  jawny: () => true,
  wynik(s) { const w = punkty(s), k = zwyciezca(s, w); return { punkty: w, kto: k, opis: `<strong>${k < 0 ? 'Remis na czele' : k ? 'Przegrywasz' : 'Wygrywasz'} ${w.join(' : ')}</strong>${s.n === 2 && w[0] === w[1] ? '<br>remis wygrywa zaczynający' : ''}` }; },
  zamknij(m, s, w) { m.kto = w.kto; m.remis = w.punkty[0] === Math.max(...w.punkty); }, koniecMeczu: m => { if (!m.nr) return null; const re = m.kto < 0 && m.remis; return { wygrana: re ? null : m.kto === 0, tekst: `${re ? 'Remis' : m.kto === 0 ? 'Wygrana' : 'Przegrana'} ${m.punkty.join(' : ')}` }; },
  // ukryte: ręce rywali (jakie karty im zostały, wiadomo) i kolejność talii
  losuj(s, ja, l) { const d = kopia(s); for (let p = 0; p < s.n; p++) { if (p === ja) { tasuj(d.talie[p], l); continue; } const u = tasuj([...d.rece[p], ...d.talie[p]], l); d.rece[p] = u.splice(0, d.rece[p].length); d.talie[p] = u; } return d; },
  ocena(s) { const w = punkty(s), k = zwyciezca(s, w); return w.map((x, p) => x - Math.max(...w.filter((_, q) => q !== p)) + (k < 0 ? 0 : k === p ? 5 : -5)); },
  kandydaci(s, L) { if (L.length < 14) return L; return L.map(r => [r, zysk(s, r)]).sort((a, b) => b[1] - a[1]).slice(0, 14).map(x => x[0]); },
  szybki(s, L, l) { let b = L[0], bv = -99; for (let j = 0; j < 12; j++) { const r = L[Math.floor(l() * L.length)], v = zysk(s, r) + l() * .4; if (v > bv) { bv = v; b = r; } } return b; },
  tokeny: (s, r) => ['k' + r.k, 'm' + r.i], jednostka: 'punkty', bezPunktow: true, tytul: (m, s) => `kart do zagrania ${s.rece.flat().length + s.talie.flat().length}`,
  opis(s, r) { const d = kopia(s); d.op = []; G.graj(d, r); return d.op.join(', '); },
  etykieta: (s, r) => `${nazwa(r.k)} ${gdzie(s, r.i).replace(/<[^>]*>/g, '')}`, potwierdz: (s, r) => G.etykieta(s, r),
  wyjasnij: s => ['W turze kładziesz jedną kartę na wolne miejsce obok gwiazdy i dobierasz następną. Karta między dwiema gwiazdami liczy się przy obu.', `Pod gwiazdą stoją sumy (ty : ${s.n > 2 ? 'najlepszy z botów' : 'bot'}). Na koniec bierze ją najwyższa suma, przy remisie nikt.`, `Punkty: K 5, D 4, W 3. Dwie zdobyte gwiazdy tego samego koloru +2, trzy +3.${s.n === 2 ? ` Remis w punktach wygrywa zaczynający (${s.start ? 'bot' : 'ty'}).` : ''}`, 'Każdy ma karty jednego koloru i te same liczby: wiadomo, co przeciwnikowi zostało, nie wiadomo, co ma teraz na ręce.'],
  widok(s, ja, U) {
    const pole = i => { const x = s.pl[i], sp = i >= 15 ? 'pion' : ''; return x ? `<span class="${sp} lezy${x.p === ja ? ' moja' : ''}${s.ost === i ? ' ostatnia' : ''}">${karta(x.k)}</span>` : U.gram ? U.cel('m' + i, '', sp + ' wolne') : `<span class="${sp} wolne"></span>`; };
    const gw = f => { const w = sumy(s, f), c = czyja(w); return `<span class="gwiazda${c === ja ? ' moja' : ''}">${karta(s.fig[f])}<small>${w[ja]}:${Math.max(...w.filter((_, p) => p !== ja))}</small></span>`; };
    let h = ''; for (let w = 0; w < 4; w++) { for (let c = 0; c < 4; c++) h += '<i></i>' + pole(15 + w * 4 + c); h += '<i></i>'; if (w < 3) for (let c = 0; c < 5; c++) h += pole(w * 5 + c) + (c < 4 ? gw(w * 4 + c) : ''); }
    const T = punkty(s), zost = p => [...s.rece[p], ...s.talie[p]].sort((a, b) => R(a) - R(b)).map(karta).join(' ') || '—';
    return { info: [], gracze: Object.fromEntries(Array.from({ length: s.n }, (_, p) => [p, { info: `teraz <b>${T[p]}</b> pkt<br>${p === ja ? `w talii ${s.talie[p].slice().sort((a, b) => R(a) - R(b)).map(karta).join(' ') || '—'}` : `zostało ${zost(p)}`}` }])), srodek: `<div class="papa">${h}</div>`, reka: `<div class="karty">${s.rece[ja].slice().sort((a, b) => R(a) - R(b)).map(k => U.kz(k)).join('')}</div>`, pytanie: U.gram ? 'Wskaż kartę i wolne miejsce obok gwiazdy.' : '' };
  },
};
export default G;
