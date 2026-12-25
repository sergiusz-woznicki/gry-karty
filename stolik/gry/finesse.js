// Finesse (Miles Edward Allen, 1990): lewy w parach bez licytacji; wychodzi się z ręki albo jedną z trzech odkrytych kart przed partnerem. Zasady: gry/wybrane/tt-finesse.txt.
// s.st[p]: odkryte karty przed p (wychodzi nimi partner p); s.pusty: miejsce do uzupełnienia po lewie (-1: żadne); faza 'uzup': s.tura dokłada tam kartę z ręki. Ruch: karta (z ręki albo ze stołu partnera), 'ba<karta>': pierwsze wyjście asem bez atu.
// Drugi walet, dama i król w kolorze: + DRUGA. Z dwóch równych wygrywa zagrana wcześniej (bije() wymaga wyższej).
import { DRUGA, S, R, K, kolor, ile, karta, lew as lewT, usun } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js';
import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaKarta, srodekLewy } from '../wspolne/lewy.js';
export const T64 = [0, 1, 2, 3].flatMap(c => [...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(r => K(c, r)), ...[11, 12, 13].map(r => K(c, r) + DRUGA)]);
export const TAB = [0, 0, 0, 0, 0, 0, 0, 2, 5, 10, 20, 10, 5, 2], partner = p => (p + 2) % 4;
const zBA = r => typeof r === 'string', kartaR = r => zBA(r) ? +r.slice(2) : r, naStol = (s, k) => s.atu < 4 ? S(k) === s.atu : R(k) > 10; // karta, za którą po rozdaniu jest minus
const lewyPar = s => [s.lewy[0] + s.lewy[2], s.lewy[1] + s.lewy[3]], ileMinus = (s, t) => ile([...s.st[t], ...s.st[t + 2]], k => naStol(s, k));
/** Punkty par po 13 lewach: { w: [my, oni], t: para z większością, tab, ost: para z ostatnią lewą, minus: ile kart karnych na stołach pary t } */
export function zapis(s) { const L = lewyPar(s), t = L[0] > 6 ? 0 : 1, ost = s.ost.bierze % 2, minus = ileMinus(s, t), w = [0, 0]; w[ost] += 4; w[t] = Math.max(0, w[t] + TAB[L[t]] - 3 * minus); return { w, t, tab: TAB[L[t]], ost, minus }; }
const G = {
  id: 'finesse', nazwa: 'Finesse', krotko: 'Lewy w parach bez licytacji: wychodzisz z ręki albo jedną z trzech kart leżących przed partnerem; najlepiej wziąć równo 10', plik: 'wybrane/tt-finesse.txt',
  wersja: '4 osoby w parach, partnerem i przeciwnikami są boty. Mecz do 42 z przewagą 5 (najdalej do 60) albo krótszy, do 25.',
  opcje: [{ id: 'do', nazwa: 'Mecz', lista: [['42', 'do 42'], ['25', 'krótszy, do 25']] }],
  mecz: (o, l) => ({ n: 4, start: Math.floor(l() * 4) }), nazwy: () => ['Ty', 'Lewy', 'Partner', 'Prawy'],
  rozdaj(m, l) { const t = tasuj(T64.slice(), l), s = nowaGraLewowa([0, 1, 2, 3].map(() => t.splice(0, 13)), -1, (m.start + m.nr) % 4); return Object.assign(s, { st: [0, 1, 2, 3].map(() => t.splice(0, 3)), pusty: -1, faza: 'gra' }); },
  ruchy(s) { const p = s.tura; if (s.faza === 'uzup') return s.rece[p].slice(); if (s.lewa.length) return doKoloru(G, s).slice(); const L = [...s.rece[p], ...s.st[partner(p)]]; return s.atu < 0 ? [...L, ...L.filter(k => R(k) === 14).map(k => 'ba' + k)] : L; },
  graj(s, r) {
    const p = s.tura, k = kartaR(r), c = partner(p);
    if (s.faza === 'uzup') { usun(s.rece[p], k); s.st[p].push(k); s.faza = 'gra'; s.tura = s.ost.bierze; if (!s.rece[s.tura].length) s.koniec = true; return; }
    if (s.atu < 0) s.atu = zBA(r) ? 4 : S(k);
    if (!s.lewa.length && s.st[c].includes(k)) { usun(s.st[c], k); s.zeszlo.push(k); s.ost = null; s.pusty = c; s.lewa.push({ p: c, k }); s.tura = (c + 1) % 4; return; }
    const w = poloz(G, s, k); if (w < 0) return; if (s.pusty >= 0) { s.faza = 'uzup'; s.tura = s.pusty; s.pusty = -1; } else if (!s.rece[w].length) s.koniec = true;
  },
  wynik(s) {
    const { w, t, tab, ost, minus } = zapis(s), L = lewyPar(s), kto = ['wy', 'oni'];
    return { punkty: [w[0], w[1], w[0], w[1]], opis: `<strong>Lewy ${L[0]} : ${L[1]}, zapis ${w[0]} : ${w[1]}</strong><br>${kto[t]}: ${tab} za ${lewT(L[t])}${minus ? `, minus ${3 * minus} za ${s.atu < 4 ? 'atuty' : 'asy i figury'} na stole` : ''}<br>${kto[ost]}: 4 za ostatnią lewę` };
  },
  koniecMeczu(m) { const [a, b] = m.punkty, prog = +m.o.do, x = Math.max(a, b); if (x < prog || a === b || (x < prog + 18 && Math.abs(a - b) < 5)) return null; return { wygrana: a > b, tekst: `${a > b ? 'Wygra' : 'Przegra'}liście ${a} : ${b}` }; },
  losuj: (s, kto, l) => losujRece(G, s, kto, l), ocena(s) { const { w } = zapis(s), d = w[0] - w[1]; return [d, -d, d, -d]; },
  szybki(s, L, l) {
    const p = s.tura;
    if (s.faza === 'uzup') { const zost = s.rece[p].length; let b = L[0], bv = 99; for (const k of L) { const x = (naStol(s, k) ? (zost < 5 ? 20 : 4) : R(k) > 12 ? -2 : R(k) * .1) + l() * 3; if (x < bv) { bv = x; b = k; } } return b; }
    if (s.lewa.length) return szybkaKarta(G, s, L, l, { razem: (a, b) => (a + b) % 2 === 0 });
    if (s.atu < 0) { const T = [...s.rece[p], ...s.st[partner(p)]], w = [0, 1, 2, 3].map(c => T.reduce((a, k) => a + (S(k) === c ? 2 + Math.max(0, R(k) - 10) * .5 : 0), l() * 3)), c = w.indexOf(Math.max(...w)), M = L.filter(r => !zBA(r) && S(r) === c); return M[Math.floor(l() * M.length)]; }
    const st = s.st[partner(p)]; return szybkaKarta(G, s, l() < .4 ? st : s.rece[p], l);
  },
  // z sąsiednich kart jednego koloru z tego samego miejsca wystarczy najwyższa, z dwóch równych pierwsza
  kandydaci(s, L) { if (L.length < 3) return L; const reka = s.rece[s.tura]; return L.filter(r => zBA(r) || !L.some(x => !zBA(x) && x !== r && S(x) === S(r) && reka.includes(x) === reka.includes(r) && (R(x) === R(r) + 1 || (R(x) === R(r) && x < r)))); },
  etap: s => s.faza, jednostka: 'punkty', testM: 80,
  punktyNazwa: (m, i) => i > 1 ? '' : `${i ? 'oni' : 'wy'} <b>${m.punkty[i]}</b>`,
  etykieta: (s, r) => zBA(r) ? `${karta(kartaR(r))}, bez atu` : karta(r),
  opis(s, r) { const k = kartaR(r); if (s.faza === 'uzup') return `na stół ${karta(k)}`; if (s.lewa.length) return null; const x = [s.st[partner(s.tura)].includes(k) ? 'ze stołu' : '', s.atu >= 0 ? '' : zBA(r) ? 'bez atu' : `atu ${kolor(S(k))}`].filter(Boolean).join(', '); return zBA(r) ? `${karta(k)}, ${x}` : x || null; },
  widok(s, ja, U) {
    const L = lewyPar(s), my = ja % 2, c = partner(ja), g = {}, wych = U.gram && s.faza === 'gra' && !s.lewa.length, por = t => t.slice().sort((a, b) => S(b) - S(a) || R(b) - R(a));
    for (let p = 0; p < 4; p++) { const t = por(s.st[p]); g[p] = p === ja ? { info: `${lewT(s.lewy[p])}, przed tobą ${U.karty(t)}` } : { info: lewT(s.lewy[p]), karty: p === c ? U.rzad(t) : `<div class="karty">${U.karty(t)}</div>` }; }
    return { info: [s.atu < 0 ? 'atu ustali pierwsza karta' : s.atu === 4 ? '<b>bez atu</b>' : `atu <b>${kolor(s.atu)}</b>`, `lewy: wy <b>${L[my]}</b>, oni <b>${L[1 - my]}</b>`], gracze: g, srodek: srodekLewy(s, U, 4, ja), reka: U.reka(s.rece[ja]),
      pytanie: s.faza === 'uzup' ? 'Partner wyszedł twoją kartą ze stołu. Połóż w to miejsce kartę z ręki.' : wych ? `Wychodzisz: kartą z ręki albo leżącą przed partnerem.${s.atu < 0 ? ' Jej kolor będzie atu.' : ''}` : '' };
  },
  wyjasnij: s => ['Wychodzisz kartą z ręki albo jedną z trzech leżących przed partnerem. Kartami przed sobą nie zagrasz: to karty partnera.', 'Po wyjściu ze stołu partner nie gra w tej lewie, a ty dokładasz jeszcze kartę z ręki. Po lewie partner uzupełnia puste miejsce kartą z ręki.', 'Kolor pierwszej karty w rozdaniu to atu. Wychodząc asem, można zapowiedzieć grę bez atu.', 'Do koloru; bez koloru dowolna karta. W, D i K są po dwa w kolorze, z równych wygrywa zagrana wcześniej. Lewę wziętą kartą ze stołu dostaje osoba, przed którą leżała, i ona wychodzi.', 'Punkty pary z większością lew: 7 lew 2, 8 lew 5, 9 lew 10, 10 lew 20, 11 lew 10, 12 lew 5, 13 lew 2. Ostatnia lewa: 4 punkty dla tych, którzy ją wzięli.', `Para z większością traci po 3 za ${s.atu === 4 ? 'każdego asa i figurę' : 'każdy atut'}, które po ostatniej lewie leżą przed nią na stole.`],
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.st.flat()], talia: T64,
};
export default G;
