// Kierki: siedem rozdań na minus, cztery z atu na plus. Zasady: gry/wybrane/tt-kierki.txt.
import { S, R, K, BA, talia, kolor, karty, lew as lewT, ile, kart, wynikPartii } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaKarta, srodekLewy, rozdziel, bierze, bije } from '../wspolne/lewy.js'; import { kopia } from '../wspolne/bot.js'; import { NAZWY } from '../wspolne/stol.js';
const ROZD = ['bez lew', 'bez kierów', 'bez dam', 'bez panów', 'bez króla kier', 'bez siódmej i ostatniej', 'rozbójnik', 'z atu', 'z atu', 'z atu', 'z atu'], KK = K(2, 13);
const CENY = { oczka: { lewa: 20, kier: 20, dama: 60, pan: 30, krol: 150, lewa7: 75, plus: 25 }, bez: { lewa: 1, kier: 1, dama: 3, pan: 2, krol: 8, lewa7: 4, plus: 1 } };
const kara = (s, k) => { const c = s.c, r = s.rozd, w = (n, x) => r === n || r === 6 ? x : 0; return (S(k) === 2 ? w(1, c.kier) : 0) + (R(k) === 12 ? w(2, c.dama) : 0) + (R(k) === 13 || R(k) === 11 ? w(3, c.pan) : 0) + (k === KK ? w(4, c.krol) : 0); };
const G = {
  id: 'kierki', nazwa: 'Kierki', krotko: 'Siedem rozdań, w których unikasz kar, potem cztery z atu', plik: 'wybrane/tt-kierki.txt', wersja: 'całe 11 rozdań. W rozdaniach 2-5 gra kończy się, gdy nie ma już karnych kart.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [[4, '4 osoby'], [3, '3 osoby'], [2, '2 osoby']] }, { id: 'punkty', nazwa: 'Punkty', lista: [['bez', 'małe liczby (bez oczek)'], ['oczka', 'zwykłe (20, 60, 150...)']] }],
  mecz: (o, l) => ({ n: o.osob, start: Math.floor(l() * o.osob) }), tytul: (m, s) => `${s.rozd + 1} z 11: ${ROZD[s.rozd]}`,
  rozdaj(m, los) {
    const n = m.n, t = tasuj(talia().filter(k => n !== 3 || k !== K(0, 2)), los), il = n === 3 ? 17 : 13, rece = Array.from({ length: n }, () => t.splice(0, il)), dealer = (m.start + m.nr) % n, atut = m.nr >= 7;
    return Object.assign(nowaGraLewowa(rece, atut ? null : BA, atut ? dealer : (dealer + 1) % n), { rozd: m.nr, faza: atut ? 'atu' : 'gra', dealer, reszta: t, widac: n === 3 ? 6 : 5, c: CENY[m.o.punkty], pkt: Array(n).fill(0), wziete: rece.map(() => []), nrLewy: 0, lew: il });
  },
  ruchy(s) { if (s.faza === 'atu') return ['C', 'D', 'H', 'S']; const L = doKoloru(G, s); if (!s.lewa.length && [1, 4, 6].includes(s.rozd)) { const b = L.filter(k => S(k) !== 2); return b.length ? b : L; } return L; },
  graj(s, r) {
    if (s.faza === 'atu') { s.atu = 'CDHS'.indexOf(r); s.faza = 'gra'; return; } const w = poloz(G, s, r); if (w < 0) return; s.nrLewy++; const c = s.c, ost = s.nrLewy === s.lew;
    if (s.rozd >= 7) s.pkt[w] += c.plus; else { const t = s.ost.lewa.map(x => x.k); for (const k of t) { const x = kara(s, k); if (x) { s.pkt[w] -= x; s.wziete[w].push(k); } } if (s.rozd === 0 || s.rozd === 6) s.pkt[w] -= c.lewa; if (s.rozd === 5 || s.rozd === 6) { if (s.nrLewy === 7) s.pkt[w] -= c.lewa7; if (ost) s.pkt[w] -= c.lewa7; } }
    if (ost || (s.rozd >= 1 && s.rozd <= 4 && !s.rece.some(x => x.some(k => kara(s, k))))) s.koniec = true;
  },
  wynik: s => ({ punkty: s.pkt.slice(), opis: `<strong>${ROZD[s.rozd]}: ${s.pkt[0] > 0 ? '+' : ''}${s.pkt[0]}</strong><br>${s.pkt.map((x, p) => `${NAZWY[s.pkt.length][p]} ${x}`).join(', ')}` }),
  koniecMeczu: m => m.nr < 11 ? null : wynikPartii(m),
  losuj(s, kto, los) {
    const res = s.reszta.length ? [{ karty: s.reszta, daj: (d, t) => { d.reszta = t; } }] : []; if (s.faza !== 'atu' || kto !== s.dealer) return losujRece(G, s, kto, los, { dodatkowe: res });
    const d = kopia(s), moje = s.rece[kto].slice(0, s.widac), pula = [...s.rece.flatMap((r, p) => p === kto ? r.slice(s.widac) : r), ...s.reszta]; // przed atu rozdający widzi tylko pierwsze karty
    rozdziel(pula, [...s.rece.map((r, p) => ({ ile: r.length - (p === kto ? s.widac : 0), daj: t => { d.rece[p] = p === kto ? [...moje, ...t] : t; } })), { ile: s.reszta.length, daj: t => { d.reszta = t; } }], los); return d;
  },
  szybki(s, L, los) {
    if (s.faza === 'atu') { const r = s.rece[s.tura].slice(0, s.widac), v = c => r.reduce((a, k) => a + (S(k) === c ? 10 + R(k) : 0), 0); return 'CDHS'[[0, 1, 2, 3].reduce((a, b) => v(b) > v(a) ? b : a)]; } if (s.rozd >= 7) return szybkaKarta(G, s, L, los);
    if (los() < .1) return L[Math.floor(los() * L.length)]; const zla = k => kara(s, k) * 100 / s.c.krol + R(k) / 2;
    if (s.lewa.length && S(L[0]) !== S(s.lewa[0].k)) return L.reduce((a, b) => zla(b) > zla(a) ? b : a); // nie ma koloru: zrzuca najgroźniejszą
    if (s.lewa.length) { const w = bierze(G, s), n = L.filter(k => !bije(G, s, k, w.k)); if (n.length) return n.reduce((a, b) => zla(b) > zla(a) ? b : a); } return szybkaKarta(G, s, L, los, { chce: s.rozd === 5 && s.nrLewy !== 6 && s.nrLewy !== s.lew - 1 && los() < .5 });
  },
  etykieta: (s, r) => kolor('CDHS'.indexOf(r)), etap: s => s.faza, opis: (s, r) => s.faza === 'atu' ? `atu ${kolor('CDHS'.indexOf(r))}` : null,
  widok(s, ja, U) {
    const n = s.rece.length, atu = s.faza === 'atu', g = {}; for (let p = 0; p < n; p++) g[p] = { rola: p === s.dealer ? 'rozdaje' : '', info: atu ? '' : `${s.rozd === 5 || s.rozd === 0 || s.rozd >= 7 ? lewT(s.lewy[p]) + ', ' : ''}<b>${s.pkt[p]}</b>${s.wziete[p].length && s.rozd !== 6 ? ' ' + karty(s.wziete[p]) : ''}` };
    const c = s.c, opis = ['każda lewa ' + c.lewa, 'każdy kier ' + c.kier, 'dama ' + c.dama, 'król albo walet ' + c.pan, 'K♥ ' + c.krol, `siódma i ostatnia lewa po ${c.lewa7}`, `lewa ${c.lewa}, kier ${c.kier}, dama ${c.dama}, pan ${c.pan}, K♥ ${c.krol}, siódma i ostatnia ${c.lewa7}`][s.rozd];
    return { info: [s.rozd < 7 ? `kary: ${opis}` : atu ? '' : `atu <b>${kolor(s.atu)}</b>, lewa +${c.plus}`, atu ? '' : `lewa ${Math.min(s.lew, s.nrLewy + 1)} z ${s.lew}`].filter(Boolean), gracze: g, srodek: atu ? '<div class="wynik">Widzisz pierwsze karty. Wybierz atu, reszta przyjdzie potem.</div>' : srodekLewy(s, U, n, ja), reka: U.reka(atu ? s.rece[ja].slice(0, s.widac) : s.rece[ja]), pytanie: atu ? 'Jakie atu?' : s.rozd < 7 ? 'Nie bierz tego, co boli.' : 'Bierz lewy.' };
  },
  wyjasnij: s => ['Rozdania 1-7 na minus: bez lew, bez kierów, bez dam, bez panów (K i J), bez króla kier, bez siódmej i ostatniej lewy, rozbójnik (wszystko naraz). Rozdania 8-11: z atu, każda lewa na plus.', 'W rozdaniach bez kierów, bez króla kier i rozbójniku nie wolno wychodzić w kiery, dopóki masz inny kolor.'],
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.reszta], talia: s => talia().filter(k => s.rece.length !== 3 || k !== K(0, 2)),
};
export default G;
