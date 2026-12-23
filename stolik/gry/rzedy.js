// Trzy rzędy: układy pokerowe w trzech rzędach (przód 3, środek 5, tył 5), karty z odkrytego rynku. Zasady: gry/wybrane/inne-trzy-rzedy.txt, symulator sim/rzedy.js.
import { S, R, talia, usun, ZNAK, ranga } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
import { POKER5 } from '../wspolne/uklady.js';
const MIEJSC = [3, 5, 5], RZ = ['przód', 'środek', 'tył'], NAZ = ['wysoka karta', 'para', 'dwie pary', 'trójka', 'strit', 'kolor', 'full', 'kareta', 'poker'], nazwa = k => ranga(R(k)) + ZNAK[S(k)];
/** Siła układu jako liczba (większa = mocniejszy); przód (3 karty) na tej samej skali. */
export function sila(t) {
  const r = t.map(R), il = {}; for (const x of r) il[x] = (il[x] || 0) + 1; const gr = Object.entries(il).map(([x, n]) => [n, +x]).sort((a, b) => b[0] - a[0] || b[1] - a[1]), ks = gr.map(x => x[1]);
  let kat = gr[0][0] === 4 ? 7 : gr[0][0] === 3 && gr[1] && gr[1][0] === 2 ? 6 : gr[0][0] === 3 ? 3 : gr[0][0] === 2 && gr[1] && gr[1][0] === 2 ? 2 : gr[0][0] === 2 ? 1 : 0;
  if (t.length === 5 && gr.length === 5) { const u = r.slice().sort((a, b) => a - b), kolor = new Set(t.map(S)).size === 1; let st = u[4] - u[0] === 4 ? u[4] : u.join() === '2,3,4,5,14' ? 5 : 0; if (st) { kat = kolor ? 8 : 4; ks.length = 0; ks.push(st); } else if (kolor) kat = 5; }
  let v = kat; for (let i = 0; i < 5; i++) v = v * 15 + (ks[i] || 0); return v;
}
export const kategoria = t => Math.floor(sila(t) / 15 ** 5);
const spalona = rz => !(sila(rz[2]) >= sila(rz[1]) && sila(rz[1]) >= sila(rz[0]));
function porownaj(s) { // punkty z porównań każdy z każdym
  const n = s.n, pk = Array(n).fill(0), tyly = Array(n).fill(0), sp = s.rzedy.map(spalona);
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const w = [0, 0]; for (let i = 0; i < 3; i++) { const x = sp[a] ? (sp[b] ? 0 : -1) : sp[b] ? 1 : Math.sign(sila(s.rzedy[a][i]) - sila(s.rzedy[b][i])); if (x > 0) { w[0]++; if (i === 2) tyly[a]++; } if (x < 0) { w[1]++; if (i === 2) tyly[b]++; } }
    pk[a] += w[0] + (s.premia && w[0] === 3 ? 3 : 0); pk[b] += w[1] + (s.premia && w[1] === 3 ? 3 : 0); }
  return { pk, tyly, sp };
}
const G = {
  id: 'rzedy', nazwa: 'Trzy rzędy', krotko: 'Układy pokerowe w trzech rzędach, karty z odkrytego rynku (na podstawie Open-Face Chinese Poker)', plik: 'wybrane/inne-trzy-rzedy.txt',
  wersja: 'z botami, 2-4 osoby, partia 4 rozdania; z rynkiem 6 kart (4 w opcji; bez wariantów w ciemno i Pineapple). Układy porównuje aplikacja.',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['2', '2 osoby'], ['3', '3 osoby'], ['4', '4 osoby']] }, { id: 'premia', nazwa: 'Premia', lista: [['nie', 'bez premii'], ['tak', '+3 za wszystkie trzy rzędy']] }, { id: 'rynek', nazwa: 'Rynek', lista: [['6', '6 kart'], ['4', '4 karty']] }],
  mecz: (o, l) => ({ n: +o.osob, start: Math.floor(l() * +o.osob), tyly: Array(+o.osob).fill(0) }), nazwy: m => m.n === 2 ? ['Ty', 'Bot'] : m.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : ['Ty', 'Lewy', 'Górny', 'Prawy'],
  rozdaj(m, l) { const t = tasuj(talia(), l); return { n: m.n, premia: m.o.premia === 'tak', talia: t, rynek: t.splice(0, +(m.o.rynek || 6)), rzedy: Array.from({ length: m.n }, () => [[], [], []]), tura: (m.start + m.nr) % m.n, ruch: 0, ost: null, pauza: 0, koniec: false, nr: m.nr }; },
  ruchy(s) { if (s.koniec) return []; const p = s.tura, L = []; for (const k of s.rynek) for (let i = 0; i < 3; i++) if (s.rzedy[p][i].length < MIEJSC[i]) L.push({ k, r: i }); return L; },
  graj(s, x) { const p = s.tura; usun(s.rynek, x.k); s.rzedy[p][x.r].push(x.k); if (s.talia.length) s.rynek.push(s.talia.pop()); s.ost = { p, ...x }; s.ruch++; if (s.ruch >= 13 * s.n) { s.koniec = true; return; } s.tura = (p + 1) % s.n; },
  wynik(s) { const { pk, tyly, sp } = porownaj(s), N = G.nazwy(s); s.tylyR = tyly; return { punkty: pk, opis: `<strong>${pk.map((x, p) => `${N[p]} ${x}`).join(', ')}</strong>${sp.some(x => x) ? `<br>spalone: ${N.filter((_, p) => sp[p]).join(', ')}` : ''}` }; },
  zamknij(m, s) { const { tyly } = porownaj(s); tyly.forEach((x, p) => { m.tyly[p] += x; }); },
  koniecMeczu(m) { if (m.nr < 4) return null; const p = m.punkty, w = p.map((x, i) => [x, m.tyly[i], i]).sort((a, b) => b[0] - a[0] || b[1] - a[1]), remis = w[1] && w[0][0] === w[1][0] && w[0][1] === w[1][1]; return { wygrana: remis && (w[0][2] === 0 || w[1][2] === 0) ? null : w[0][2] === 0, tekst: `${remis ? 'Remis' : w[0][2] === 0 ? 'Wygrałeś' : 'Przegrałeś'} ${p.join(' : ')}` }; },
  losuj(s, kto, l) { const d = kopia(s); tasuj(d.talia, l); return d; },
  szybki(s, L, l) { const p = s.tura, rz = s.rzedy[p]; let b = L[0], bv = -1e9; for (const x of L) { const t = rz[x.r], r = R(x.k), para = t.some(k => R(k) === r), kol = t.filter(k => S(k) === S(x.k)).length; let v = (para ? 3 + x.r : 0) + (x.r && kol === t.length && t.length >= 1 ? 1 : 0) + x.r * r / 14 * .6 + l() * .5;
      if (x.r === 0 && para) { const mid = rz[1].map(R), maxPara = Math.max(0, ...mid.filter((y, i) => mid.indexOf(y) !== i)); if (r > maxPara) v -= 4; } if (x.r < 2 && rz[x.r].length + 1 === MIEJSC[x.r] && rz[x.r + 1].length === MIEJSC[x.r + 1] && sila([...t, x.k]) > sila(rz[x.r + 1])) v -= 10; if (v > bv) { bv = v; b = x; } } return b; },
  tokeny: (s, x) => ['k' + x.k, 'r' + x.r], etap: () => 'gra', bezDziennika: true, jednostka: 'punkty', testM: 40, bezPunktow: true,
  etykieta: (s, x) => `${nazwa(x.k)} → ${RZ[x.r]}`, potwierdz: (s, x) => `${nazwa(x.k)} → ${RZ[x.r]}`,
  uklady: () => [...POKER5.map(([n, p, u]) => [n, p, n === 'Strit' ? 'pięć kolejnych; as także jako 1' : u]), ['Przód: 3 karty', '', 'tylko trójka, para, wysoka karta']],
  wyjasnij: () => ['Bierzesz kartę z rynku i kładziesz w jednym ze swoich rzędów: przód 3, środek 5, tył 5. Raz położona zostaje.', 'Tył musi być co najmniej tak mocny jak środek, a środek jak przód; inaczej ręka spalona (przegrywa wszystkie rzędy z niespalonymi).', 'W przodzie (3 karty) liczą się tylko trójka, para i wysoka karta.', 'Z każdym przeciwnikiem osobno: rząd z rzędem, wygrany rząd = punkt. Partia: 4 rozdania.', 'Klikanie: karta z rynku, potem rząd.'],
  widok(s, ja, U, m) {
    const ka = k => `<span class="k${S(k)}">${nazwa(k)}</span>`, opisR = (t, i) => t.length === MIEJSC[i] ? ` <small>${NAZ[kategoria(t)]}</small>` : '';
    const g = {}; for (let p = 0; p < s.n; p++) if (p !== ja) g[p] = { info: [2, 1, 0].map(i => `${s.rzedy[p][i].map(ka).join(' ') || '·'}${opisR(s.rzedy[p][i], i)}`).join('<br>') };
    const moja = s.tura === ja && !s.koniec, moje = [2, 1, 0].map(i => { const t = s.rzedy[ja][i]; return `<div class="kolor">${moja && t.length < MIEJSC[i] ? U.cel('r' + i, `${RZ[i]} ${t.length}/${MIEJSC[i]}`) : `<b>${RZ[i]}</b>`} ${t.slice().sort((a, b) => R(b) - R(a)).map(ka).join(' ')}${opisR(t, i)}</div>`; }).join('');
    return { info: [`z 4 rozdań, talia ${s.talia.length}`], gracze: g, srodek: `<div class="opis">rynek</div><div class="karty">${s.rynek.map(k => U.cel('k' + k, nazwa(k), `karta k${S(k)}`)).join('')}</div>`, reka: `<div class="plan">${moje}</div>${s.koniec && spalona(s.rzedy[ja]) ? '<div class="opis"><b>spalona</b></div>' : ''}`, pytanie: moja ? 'Weź kartę z rynku i wskaż rząd.' : '' };
  },
};
export default G;
