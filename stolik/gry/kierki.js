// Kierki: siedem rozdań na minus, cztery z atu na plus. Zasady: gry/wybrane/tt-kierki.txt.
import { S, R, K, BA, talia, kolor, karty, lew as lewT, ile, kart, wynikPartii } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaKarta, srodekLewy, rozdziel, bierze, bije, dowiedz } from '../wspolne/lewy.js'; import { kopia } from '../wspolne/bot.js'; import { NAZWY } from '../wspolne/stol.js';
const ROZD = ['bez lew', 'bez kierów', 'bez dam', 'bez panów', 'bez króla kier', 'bez siódmej i ostatniej', 'rozbójnik', 'z atu', 'z atu', 'z atu', 'z atu'], KK = K(2, 13);
const CENY = { oczka: { lewa: 20, kier: 20, dama: 60, pan: 30, krol: 150, lewa7: 75, plus: 25 }, bez: { lewa: 1, kier: 1, dama: 3, pan: 2, krol: 8, lewa7: 4, plus: 1 } };
// podawanie 3 kart przed rozdaniem na minus: przesunięcie (1 lewemu, n-1 prawemu, 2 naprzeciw, 0 bez podawania) wg numeru rozdania
const KIER = { 4: [1, 3, 2, 0], 3: [1, 2, 0], 2: [1, 0] }, kierunek = (n, nr) => KIER[n][nr % KIER[n].length], KOMU = (n, d) => n === 2 ? 'przeciwnikowi' : d === 1 ? 'lewemu' : d === 2 && n === 4 ? 'naprzeciw' : 'prawemu';
function podaj(s) { const n = s.rece.length; s.dost = s.rece.map(() => []); s.wym.forEach((t, p) => { const q = (p + s.kier) % n; for (const k of t) { s.rece[p].splice(s.rece[p].indexOf(k), 1); s.rece[q].push(k); s.dost[q].push(k); dowiedz(s, p, q, k); } }); s.wym = s.rece.map(() => []); s.faza = 'gra'; s.tura = s.wychodzi; s.pauza = (s.pauza || 0) + 1; }
const kara = (s, k) => { const c = s.c, r = s.rozd, w = (n, x) => r === n || r === 6 ? x : 0; return (S(k) === 2 ? w(1, c.kier) : 0) + (R(k) === 12 ? w(2, c.dama) : 0) + (R(k) === 13 || R(k) === 11 ? w(3, c.pan) : 0) + (k === KK ? w(4, c.krol) : 0); };
const G = {
  id: 'kierki', nazwa: 'Kierki', krotko: 'Siedem rozdań, w których unikasz kar, potem cztery z atu', plik: 'wybrane/tt-kierki.txt', wersja: 'całe 11 rozdań. W rozdaniach 2-5 gra kończy się, gdy nie ma już karnych kart.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [[4, '4 osoby'], [3, '3 osoby'], [2, '2 osoby']] }, { id: 'punkty', nazwa: 'Punkty', lista: [['bez', 'małe liczby (bez oczek)'], ['oczka', 'zwykłe (20, 60, 150...)']] }, { id: 'pas', nazwa: 'Podawanie', lista: [['tak', 'przed rozdaniem na minus każdy podaje 3 karty (lewemu, prawemu, naprzeciw, bez)'], ['nie', 'bez podawania']] }],
  mecz: (o, l) => ({ n: o.osob, start: Math.floor(l() * o.osob) }), tytul: (m, s) => `${s.rozd + 1} z 11: ${ROZD[s.rozd]}`,
  rozdaj(m, los) {
    const n = m.n, t = tasuj(talia().filter(k => n !== 3 || k !== K(0, 2)), los), il = n === 3 ? 17 : 13, rece = Array.from({ length: n }, () => t.splice(0, il)), dealer = (m.start + m.nr) % n, atut = m.nr >= 7;
    const kier = !atut && m.o.pas === 'tak' ? kierunek(n, m.nr) : 0, wych = atut ? dealer : (dealer + 1) % n;
    return Object.assign(nowaGraLewowa(rece, atut ? null : BA, wych), { rozd: m.nr, faza: atut ? 'atu' : kier ? 'pas' : 'gra', kier, wychodzi: wych, wym: rece.map(() => []), dost: null, pasy: 0, pasOpc: m.o.pas === 'tak', dealer, reszta: t, widac: n === 3 ? 6 : 5, c: CENY[m.o.punkty], pkt: Array(n).fill(0), wziete: rece.map(() => []), nrLewy: 0, lew: il });
  },
  ruchy(s) { if (s.faza === 'atu') return ['C', 'D', 'H', 'S']; if (s.faza === 'pas') return s.rece[s.tura].filter(k => !s.wym[s.tura].includes(k)); const L = doKoloru(G, s); if (!s.lewa.length && [1, 4, 6].includes(s.rozd)) { const b = L.filter(k => S(k) !== 2); return b.length ? b : L; } return L; },
  graj(s, r) {
    if (s.faza === 'atu') { s.atu = 'CDHS'.indexOf(r); s.faza = 'gra'; return; }
    if (s.faza === 'pas') { const p = s.tura; s.wym[p].push(r); if (s.wym[p].length < 3) return; if (++s.pasy < s.rece.length) { s.tura = (p + 1) % s.rece.length; return; } return podaj(s); }
    const w = poloz(G, s, r); if (w < 0) return; s.nrLewy++; const c = s.c, ost = s.nrLewy === s.lew;
    if (s.rozd >= 7) s.pkt[w] += c.plus; else { const t = s.ost.lewa.map(x => x.k); for (const k of t) { const x = kara(s, k); if (x) { s.pkt[w] -= x; s.wziete[w].push(k); } } if (s.rozd === 0 || s.rozd === 6) s.pkt[w] -= c.lewa; if (s.rozd === 5 || s.rozd === 6) { if (s.nrLewy === 7) s.pkt[w] -= c.lewa7; if (ost) s.pkt[w] -= c.lewa7; } }
    if (ost || (s.rozd >= 1 && s.rozd <= 4 && !s.rece.some(x => x.some(k => kara(s, k))))) s.koniec = true;
  },
  wynik: s => ({ punkty: s.pkt.slice(), opis: `<strong>${ROZD[s.rozd]}: ${s.pkt[0] > 0 ? '+' : ''}${s.pkt[0]}</strong><br>${s.pkt.map((x, p) => `${NAZWY[s.pkt.length][p]} ${x}`).join(', ')}` }),
  koniecMeczu: m => m.nr < 11 ? null : wynikPartii(m),
  losuj(s, kto, los) {
    const res = s.reszta.length ? [{ karty: s.reszta, daj: (d, t) => { d.reszta = t; } }] : [];
    if (s.faza === 'pas') { const d = losujRece(G, s, kto, los, { dodatkowe: res }); d.wym = d.wym.map((t, p) => p === kto ? t : d.rece[p].slice(0, t.length)); return d; } // cudzych wyborów nie widać
    if (s.faza !== 'atu' || kto !== s.dealer) return losujRece(G, s, kto, los, { dodatkowe: res });
    const d = kopia(s), moje = s.rece[kto].slice(0, s.widac), pula = [...s.rece.flatMap((r, p) => p === kto ? r.slice(s.widac) : r), ...s.reszta]; // przed atu rozdający widzi tylko pierwsze karty
    rozdziel(pula, [...s.rece.map((r, p) => ({ ile: r.length - (p === kto ? s.widac : 0), daj: t => { d.rece[p] = p === kto ? [...moje, ...t] : t; } })), { ile: s.reszta.length, daj: t => { d.reszta = t; } }], los); return d;
  },
  naraz: s => s.faza === 'pas',
  szybki(s, L, los) {
    if (s.faza === 'pas') { const r = s.rece[s.tura], dl = c => ile(r, k => S(k) === c), zla = k => kara(s, k) * 100 / s.c.krol + R(k) / 2 - dl(S(k)) / 2; return L.reduce((a, b) => zla(b) > zla(a) ? b : a); } // podaje najgroźniejszą, z krótkiego koloru
    if (s.faza === 'atu') { const r = s.rece[s.tura].slice(0, s.widac), v = c => r.reduce((a, k) => a + (S(k) === c ? 10 + R(k) : 0), 0); return 'CDHS'[[0, 1, 2, 3].reduce((a, b) => v(b) > v(a) ? b : a)]; } if (s.rozd >= 7) return szybkaKarta(G, s, L, los);
    if (los() < .1) return L[Math.floor(los() * L.length)]; const zla = k => kara(s, k) * 100 / s.c.krol + R(k) / 2;
    if (s.lewa.length && S(L[0]) !== S(s.lewa[0].k)) return L.reduce((a, b) => zla(b) > zla(a) ? b : a); // nie ma koloru: zrzuca najgroźniejszą
    if (s.lewa.length) { const w = bierze(G, s), n = L.filter(k => !bije(G, s, k, w.k)); if (n.length) return n.reduce((a, b) => zla(b) > zla(a) ? b : a); } return szybkaKarta(G, s, L, los, { chce: s.rozd === 5 && s.nrLewy !== 6 && s.nrLewy !== s.lew - 1 && los() < .5 });
  },
  etykieta: (s, r) => kolor('CDHS'.indexOf(r)), etap: s => s.faza, opis: (s, r) => s.faza === 'atu' ? `atu ${kolor('CDHS'.indexOf(r))}` : s.faza === 'pas' ? `podaje ${KOMU(s.rece.length, s.kier)}: ${karty([r])}` : null,
  widok(s, ja, U) {
    const n = s.rece.length, atu = s.faza === 'atu', pas = s.faza === 'pas', g = {}; for (let p = 0; p < n; p++) g[p] = { rola: p === s.dealer ? 'rozdaje' : '', info: atu ? '' : pas ? (p === ja ? '' : `wybrał ${s.wym[p].length}/3`) : `${s.rozd === 5 || s.rozd === 0 || s.rozd >= 7 ? lewT(s.lewy[p]) + ', ' : ''}<b>${s.pkt[p]}</b>${s.wziete[p].length && s.rozd !== 6 ? ' ' + karty(s.wziete[p]) : ''}` };
    const c = s.c, opis = ['każda lewa ' + c.lewa, 'każdy kier ' + c.kier, 'dama ' + c.dama, 'król albo walet ' + c.pan, 'K♥ ' + c.krol, `siódma i ostatnia lewa po ${c.lewa7}`, `lewa ${c.lewa}, kier ${c.kier}, dama ${c.dama}, pan ${c.pan}, K♥ ${c.krol}, siódma i ostatnia ${c.lewa7}`][s.rozd];
    const komu = KOMU(n, s.kier), dost = s.dost && s.dost[ja].length && !s.nrLewy ? `dostałeś: ${karty(s.dost[ja])}` : '';
    return { info: [s.rozd < 7 ? `kary: ${opis}` : atu ? '' : `atu <b>${kolor(s.atu)}</b>, lewa +${c.plus}`, atu || pas ? '' : `lewa ${Math.min(s.lew, s.nrLewy + 1)} z ${s.lew}`, dost].filter(Boolean), gracze: g, srodek: atu ? '<div class="wynik">Widzisz pierwsze karty. Wybierz atu, reszta przyjdzie potem.</div>' : pas ? `<div class="wynik">Podawanie: każdy wybiera 3 karty i podaje ${komu}.${s.wym[ja].length ? ` Podajesz: ${karty(s.wym[ja])}` : ''}</div>` : srodekLewy(s, U, n, ja), reka: U.reka(atu ? s.rece[ja].slice(0, s.widac) : pas ? s.rece[ja].filter(k => !s.wym[ja].includes(k)) : s.rece[ja]), pytanie: atu ? 'Jakie atu?' : pas ? (s.tura === ja ? `Wybierz kartę do podania ${komu} (${s.wym[ja].length + 1} z 3).` : '') : s.rozd < 7 ? 'Nie bierz tego, co boli.' : 'Bierz lewy.' };
  },
  wyjasnij: s => ['Rozdania 1-7 na minus: bez lew, bez kierów, bez dam, bez panów (K i W), bez króla kier, bez siódmej i ostatniej lewy, rozbójnik (wszystko naraz). Rozdania 8-11: z atu, każda lewa na plus.', 'W rozdaniach bez kierów, bez króla kier i rozbójniku nie wolno wychodzić w kiery, dopóki masz inny kolor.', ...(s && s.pasOpc ? ['Podawanie: przed rozdaniem na minus każdy wybiera 3 karty i podaje je po kolei lewemu, prawemu, naprzeciw (3 os: lewemu, prawemu; 2 os: przeciwnikowi), co któreś rozdanie bez podawania. Wszyscy wybierają, zanim zobaczą, co dostali.'] : [])],
  testM: 80, karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.reszta], talia: s => talia().filter(k => s.rece.length !== 3 || k !== K(0, 2)),
};
export default G;
