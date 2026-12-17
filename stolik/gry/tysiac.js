// Tysiąc: licytacja, musik, meldunki zmieniające atu; także bez oczek i we dwoje. Zasady: gry/wybrane/tt-tysiac.txt.
import { S, R, K, talia, kolor, karta, karty, lew as lewT, oczka, silaSkat, ile, usun, koniecPartii, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js';
import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaNaOczka, srodekLewy, dowiedz, bije, bierze } from '../wspolne/lewy.js'; import { nowaLicytacja, licytuj } from '../wspolne/licytacja.js';
const T24 = talia(9), N3 = ['Ty', 'Lewy', 'Prawy'], MIANA = 'CDHS', MELD = [60, 80, 100, 40], MELDB = [4, 5, 7, 3];
const meld = (s, c) => (s.bez ? MELDB : MELD)[c], wart = s => s.bez ? k => oczka(k) >= 10 ? 1 : 0 : oczka, pary = r => [0, 1, 2, 3].filter(c => r.includes(K(c, 12)) && r.includes(K(c, 13)));
const krok = s => s.bez ? 1 : 10, bezMeldunku = s => s.bez ? 8 : 120, zebral = (s, p) => s.oczka[p] + s.meld[p] + (p === s.gracz ? s.odl.reduce((a, k) => a + wart(s)(k), 0) : 0);
// wycena przed musikiem (regresja z symulacji): stała, as, dziesiątka, karta najdłuższego koloru, meldunek
const WAGI = { 3: [[-50, 26, 8, 10, .95], [-3, 2, .5, .67, .95]], 2: [[28, 18, 7, 2, .7], [2.2, 1.4, .55, .15, .7]] };
export function wycena(s, r) { const w = WAGI[s.n][s.bez ? 1 : 0]; return w[0] + w[1] * ile(r, k => R(k) === 14) + w[2] * ile(r, k => R(k) === 10) + w[3] * Math.max(...[0, 1, 2, 3].map(c => ile(r, k => S(k) === c))) + w[4] * pary(r).reduce((a, c) => a + meld(s, c), 0); }
const jedn = s => s.bez ? n => ile_(n, 'pełna', 'pełne', 'pełnych') : n => ile_(n, 'oczko', 'oczka', 'oczek');
const G = {
  id: 'tysiac', nazwa: 'Tysiąc', krotko: 'Licytacja, musik i meldunki: król z damą zmienia atu', plik: 'wybrane/tt-tysiac.txt',
  wersja: '3 osoby albo 2 (dwa musiki), na oczka do 1000 albo bez oczek do 60 (liczą się asy i dziesiątki). Pierwsze 100 pada samo. Powyżej 120 (bez oczek: 8) wolno licytować tylko z meldunkiem na ręce: pilnuje tego aplikacja. Bez gry we czworo.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['3', '3 osoby'], ['2', '2 osoby, dwa musiki']] }, { id: 'punkty', nazwa: 'Punktacja', lista: [['bez', 'bez oczek, do 60'], ['oczka', 'na oczka, do 1000']] }],
  mecz: (o, l) => { const n = +o.osob; return { n, start: Math.floor(l() * n) }; }, silaKarty: (s, k) => silaSkat(k), jednostka: 'punkty',
  rozdaj(m, los) {
    const n = m.n, t = tasuj(T24.slice(), los), ile1 = n === 3 ? 7 : 10, p = (m.start + m.nr) % n, bez = m.o.punkty === 'bez', s = nowaGraLewowa(Array.from({ length: n }, () => t.splice(0, ile1)), null, (p + 1) % n);
    Object.assign(s, { n, bez, musik: n === 3 ? [t] : [t.slice(0, 2), t.slice(2)], pokazane: [], odl: [], lic: nowaLicytacja(), gracz: null, kontrakt: 0, oczka: Array(n).fill(0), meld: Array(n).fill(0), ogl: null, zagrane: s.rece.map(() => []), wie: s.rece.map(() => []), faza: 'licytacja' }); s.lic.odz.push({ p, o: bez ? '7' : '100' }); s.lic.ost = { p, o: bez ? '7' : '100' }; return s;
  },
  ruchy(s) {
    const p = s.tura, r = s.rece[p];
    if (s.faza === 'licytacja') { const d = +s.lic.ost.o + krok(s); return (d > bezMeldunku(s) && !pary(r).length) || d > (s.bez ? 27 : 400) ? ['pas'] : [String(d), 'pas']; }
    if (s.faza === 'musik') return ['lewy', 'prawy']; if (s.faza === 'oddaje') return r.slice(); if (s.faza === 'podwyzka') return ['gram', ...Array.from({ length: s.bez ? 5 : 10 }, (_, i) => String(s.kontrakt + (i + 1) * krok(s)))];
    if (!s.lewa.length) return s.lewy[p] ? [...r, ...pary(r).flatMap(c => ['M' + MIANA[c] + 'K', 'M' + MIANA[c] + 'Q'])] : r.slice();
    const d = doKoloru(G, s), c = S(s.lewa[0].k), w = bierze(G, s), wyzej = t => { const f = t.filter(k => bije(G, s, k, w.k)); return f.length ? f : t; }; if (S(d[0]) === c) return S(w.k) === c ? wyzej(d) : d; const a = r.filter(k => S(k) === s.atu); return a.length ? wyzej(a) : r.slice();
  },
  graj(s, r) {
    const p = s.tura, n = s.n;
    if (s.faza === 'licytacja') { if (licytuj(s, r, n, true) === 'kontrakt') { const q = s.lic.ost.p; s.gracz = s.tura = q; s.kontrakt = +s.lic.ost.o; if (n === 3) wez(s, 0); else s.faza = 'musik'; } return; }
    if (s.faza === 'musik') return wez(s, r === 'lewy' ? 0 : 1);
    if (s.faza === 'oddaje') { // kto widział musik, wie już tylko tyle, że był; oddaną kartę zna oddający
      if (!s.oddane) { s.wie = s.rece.map(() => []); s.oddane = 0; } usun(s.rece[p], r); if (n === 3) { const q = (p + 1 + s.oddane) % 3; s.rece[q].push(r); dowiedz(s, p, q, r); } else s.odl.push(r); if (++s.oddane === 2) s.faza = 'podwyzka'; return; }
    if (s.faza === 'podwyzka') { if (r !== 'gram') s.kontrakt = +r; s.faza = 'gra'; return; }
    s.ogl = null; if (typeof r === 'string') { const c = MIANA.indexOf(r[1]), druga = K(c, r[2] === 'K' ? 12 : 13); s.atu = c; s.meld[p] += meld(s, c); s.ogl = { p, c }; s.braki.forEach(b => { b[4] = 0; }); for (let q = 0; q < n; q++) if (q !== p && !s.wie[q].some(x => x.k === druga)) dowiedz(s, q, p, druga); r = K(c, r[2] === 'K' ? 13 : 12); }
    if (s.lewa.length && S(r) !== S(s.lewa[0].k) && s.atu !== null && S(r) !== s.atu) s.braki[p][s.atu] = 1;
    s.zagrane[p].push(r); const w = poloz(G, s, r); if (w < 0) return; for (const x of s.ost.lewa) s.oczka[w] += wart(s)(x.k); if (!s.rece[w].length) s.koniec = true;
  },
  wynik(s) {
    const z = s.rece.map((_, p) => zebral(s, p)), ok = z[s.gracz] >= s.kontrakt, punkty = z.map((x, p) => p === s.gracz ? (ok ? s.kontrakt : -s.kontrakt) : s.bez ? x : Math.round(x / 10) * 10), N = s.n === 3 ? N3 : ['Ty', 'Bot'];
    return { punkty, opis: `<strong>Kontrakt ${s.kontrakt}, ${N[s.gracz].toLowerCase()}: ${ok ? 'wykonany' : 'wpadka'}</strong><br>${N.map((x, p) => `${x} ${z[p]}${s.meld[p] ? ` (w tym meldunki ${s.meld[p]})` : ''}`).join(', ')}${s.odl.length ? `<br>odłożone ${karty(s.odl)}` : ''}` };
  },
  koniecMeczu: m => koniecPartii(m, m.o.punkty === 'bez' ? 60 : 1000),
  losuj(s, kto, los) {
    const jeden = () => losujRece(G, s, kto, los, { dodatkowe: [...s.musik.map((x, i) => ({ karty: x, daj: (d, t) => { d.musik[i] = t; } })).filter(x => x.karty.length), ...(s.odl.length && kto !== s.gracz ? [{ karty: s.odl, daj: (d, t) => { d.odl = t; } }] : [])] });
    if (s.gracz === kto || s.faza === 'musik') return jeden(); // karty z musiku zwykle zostają u rozgrywającego, a kto licytował wyżej, ma asy albo meldunek
    const pod = s.lic.odz.filter(x => x.p !== kto && x.o !== 'pas' && +x.o > (s.bez ? 7 : 100)).map(x => x.p), chce = s.gracz === null ? [] : s.pokazane.filter(() => los() < .78); if (!pod.length && !chce.length) return jeden(); let naj = null, nw = -1; for (let i = 0; i < 4; i++) { const d = jeden(); let v = 0; for (const k of chce) if (d.rece[s.gracz].includes(k)) v += 2; for (const p of new Set(pod)) v += (ile(d.rece[p], k => R(k) === 14) + pary(d.rece[p]).length * 1.5) * .7; if (v > nw) { nw = v; naj = d; } } return naj;
  },
  szybki(s, L, los) {
    const p = s.tura, r = s.rece[p]; if (s.faza === 'licytacja') return L.length > 1 && wycena(s, r) * (.85 + los() * .2) >= +L[0] + krok(s) * .5 ? L[0] : 'pas'; if (s.faza === 'musik') return L[0];
    if (s.faza === 'oddaje') { const P = pary(r), v = k => (R(k) === 14 ? 30 : 0) + (P.includes(S(k)) && (R(k) === 12 || R(k) === 13) ? 40 : 0) + (R(k) === 10 ? 9 : R(k) - 9) + 2 * ile(r, x => S(x) === S(k)) + los() * 3; return L.reduce((a, b) => v(b) < v(a) ? b : a); } if (s.faza === 'podwyzka') return 'gram';
    const k = L.filter(x => typeof x === 'number'); if (k.length < L.length && los() < .85) { const m = L.filter(x => typeof x === 'string').sort((a, b) => meld(s, MIANA.indexOf(b[1])) - meld(s, MIANA.indexOf(a[1]))); return m[los() < .5 ? 0 : 1]; }
    const P = s.lewa.length ? [] : pary(r), bezPar = k.filter(x => !(P.includes(S(x)) && (R(x) === 12 || R(x) === 13))); return szybkaNaOczka(G, s, bezPar.length ? bezPar : k, los, { wart: wart(s), razem: (a, b) => (a === s.gracz) === (b === s.gracz) });
  },
  kandydaci(s, L) { if (s.faza === 'musik') return [L[0]]; if (s.faza !== 'oddaje') return L; const P = pary(s.rece[s.tura]), f = L.filter(k => R(k) !== 14 && !(P.includes(S(k)) && (R(k) === 12 || R(k) === 13))); return f.length >= 2 ? f : L; },
  etykieta: (s, r) => r === 'gram' ? `Zostaje ${s.kontrakt}` : r === 'lewy' || r === 'prawy' ? `${r} musik` : r[0] === 'M' ? `Meldunek ${karta(K(MIANA.indexOf(r[1]), r[2] === 'K' ? 13 : 12))} (${meld(s, MIANA.indexOf(r[1]))})` : r,
  opis: (s, r) => s.faza === 'licytacja' ? r : s.faza === 'musik' ? `bierze ${r} musik` : s.faza === 'oddaje' ? (s.tura ? 'oddaje zakrytą kartę' : null) : s.faza === 'podwyzka' ? (r === 'gram' ? null : `podwyższa na ${r}`) : typeof r === 'string' ? `meldunek ${kolor(MIANA.indexOf(r[1]))}, ${meld(s, MIANA.indexOf(r[1]))}` : null, etap: s => s.faza,
  widok(s, ja, U) {
    const lic = s.faza === 'licytacja', gra = s.faza === 'gra', g = {}, n = s.n, j = jedn(s), sila = { sila: silaSkat };
    for (let p = 0; p < n; p++) { const zn = p === ja ? [] : s.wie[ja].filter(x => x.p === p).map(x => x.k); g[p] = { rola: s.gracz === p ? 'rozgrywa' : '', info: lic ? s.lic.odz.filter(x => x.p === p).map(x => x.o).join(', ') : `${gra ? `${lewT(s.lewy[p])}, <b>${j(s.oczka[p])}</b>${s.meld[p] ? ` + meldunki ${s.meld[p]}` : ''}` : ''}${zn.length && gra && !s.koniec ? `<br>wiadomo, że ma: ${karty(zn)}` : ''}`, karty: s.koniec && p !== ja ? U.tekst(s.zagrane[p], sila) : '' }; }
    const mus = s.pokazane.length ? `<div class="opis">musik: ${karty(s.pokazane)}${s.odl.length && ja === s.gracz ? `; odłożone: ${karty(s.odl)}` : ''}</div>` : '', dla = n === 3 ? N3[(s.gracz + 1 + (s.oddane || 0)) % 3] : '';
    return { info: [lic ? `licytacja <b>${s.lic.ost.o}</b>` : `kontrakt <b>${s.kontrakt}</b>`, ...(gra ? [s.atu === null ? 'bez atu' : `atu <b>${kolor(s.atu)}</b>`, ...(s.koniec ? [] : [`rozgrywający ma <b>${ja === s.gracz ? zebral(s, ja) : s.oczka[s.gracz] + s.meld[s.gracz]}</b>`])] : [])], gracze: g, srodek: (gra ? srodekLewy(s, U, n, ja) : '') + (s.koniec ? '' : mus), reka: s.koniec ? U.tekst(s.zagrane[ja], sila) : U.reka(s.rece[ja], sila),
      pytanie: lic ? `${s.lic.ost.p === ja ? 'Masz' : 'Leży'} ${s.lic.ost.o}. Podbijasz?${G.ruchy(s).length < 2 && s.tura === ja ? ' Wyżej wolno tylko z meldunkiem.' : ''}` : s.faza === 'musik' ? 'Który musik bierzesz (w ciemno)?' : s.faza === 'oddaje' ? (n === 3 ? `Wybierz kartę, którą dostanie ${dla}.` : `Odłóż jeszcze ${2 - s.odl.length} (liczą się tobie).`) : s.faza === 'podwyzka' ? 'Zostajesz przy kontrakcie czy podwyższasz?' : s.lewa.length ? 'Do koloru i wyżej, jeśli możesz; bez koloru atu.' : '' };
  },
  wyjasnij: s => [s.bez ? 'Bez oczek: liczą się asy i dziesiątki w twoich lewach (po 1), meldunki ♠ 3, ♣ 4, ♦ 5, ♥ 7.' : 'Oczka: A 11, 10 10, K 4, Q 3, J 2, 9 0. Meldunki ♠ 40, ♣ 60, ♦ 80, ♥ 100.', 'Meldunek: król i dama jednego koloru. Wychodząc jedną z nich (po wziętej już lewie) meldujesz: dostajesz punkty, a ten kolor staje się atu.', 'Obowiązek: do koloru i wyżej, jeśli możesz; bez koloru atu (wyżej, jeśli możesz).', 'Rozgrywający musi zebrać tyle, ile zalicytował; inaczej traci tyle punktów.'],
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.musik.flat(), ...s.odl], talia: T24, testM: 80,
};
function wez(s, i) { const t = s.musik[i], p = s.gracz; s.musik[i] = []; s.pokazane = t.slice(); s.rece[p].push(...t); for (let q = 0; q < s.n; q++) if (q !== p) for (const k of t) dowiedz(s, q, p, k); s.faza = 'oddaje'; }
export default G;
