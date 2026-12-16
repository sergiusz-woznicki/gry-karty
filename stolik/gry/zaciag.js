// Zaciąg: budowanie talii; liczba to siła, kolor to rodzaj: ♦ złoto, ♠ atak, ♥ leczenie, ♣ zaplecze (mury, które dają złoto). Zasady: gry/wybrane/inne-zaciag.txt, symulator sim/zaciag2.js.
// Rynek: losowy rząd s.ile odkrytych kart (s.rynek, najstarsza z lewej) uzupełniany z zakrytej talii s.tal. Tura: faza 'zagraj' (które karty idą w złoto, reszta działa), 'kupno', 'odplyw' (we dwoje, gdy nic nie kupiono: jedna wybrana karta wypada z rynku), 'wyrzuc'.
// s.rece[tura] = karty, które gracz może teraz kliknąć (stół.js: zaznacz): w 'zagraj' ręka bez ♦, w 'kupno' karty rynku, na które stać, w 'odplyw' cały rynek, w 'wyrzuc' zagrane karty.
import { S, R, K, usun, ZNAK, ranga, ile_, DRUGA } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const koszt = k => R(k) > 10 ? 6 : R(k), wm = k => Math.min(R(k), 10), nazwa = k => ranga(R(k)) + ZNAK[S(k)], RODZ = ['zaplecze', 'złoto', 'leczenie', 'atak'], ZYCIE = { k1: 130, k2: 100, k3: 60, k1t: 220, k2t: 180, k3t: 100 };
const losS = s => () => { s.ziarno = (s.ziarno * 1103515245 + 12345) % 2147483648; return s.ziarno / 2147483648; };
// siła koloru z jego działających kart: najwyższa liczba + 1 za każdą inną liczbę; figury podwajają raz; same figury 1
export function sila(t) { const n = t.filter(k => R(k) <= 10).map(R), f = t.some(k => R(k) > 10); return n.length ? (Math.max(...n) + n.length - 1) * (f ? 2 : 1) : f ? 1 : 0; }
const najwyzszy = t => t.reduce((a, k) => a === undefined || wm(k) > wm(a) ? k : a, undefined), najnizszy = t => t.reduce((a, k) => a === undefined || wm(k) < wm(a) ? k : a, undefined);
const sorted = t => t.slice().sort((a, b) => a - b), nazwy = t => t.map(nazwa).join(' ');
function dobierz(s, p, n) { const g = s.g[p]; for (let i = 0; i < n; i++) { if (!g.talia.length) { if (!g.zuz.length) return; g.talia = tasuj(g.zuz, losS(s)); g.zuz = []; } s.reka.push(g.talia.pop()); } }
// uzupełnij rynek z talii (nowe karty z prawej)
function uzupelnij(s) { while (s.rynek.length < s.ile && s.tal.length) s.rynek.push(s.tal.pop()); }
// ręka, karty do kupna albo karty do wyrzucenia: to, co gracz może teraz kliknąć
function klik(s) { s.rece = s.g.map(() => []); s.rece[s.tura] = s.faza === 'zagraj' ? s.reka.filter(k => S(k) !== 1) : s.faza === 'kupno' ? s.rynek.filter(k => koszt(k) <= s.zloto) : s.faza === 'odplyw' ? s.rynek.slice() : s.zostaje.slice(); }
function poczatek(s) { const p = s.tura; s.reka = []; dobierz(s, p, s.pierwsza ? 4 : 5); s.pierwsza = false; const uz = [0, 0, 0, 0]; for (;;) { const c = [0, 1, 2, 3].find(c => !uz[c] && s.reka.filter(k => S(k) === c).length >= 2); if (c === undefined) break; uz[c] = 1; const przed = s.reka.length; dobierz(s, p, 1); if (s.reka.length === przed) break; } s.faza = 'zagraj'; s.kupione = []; s.zostaje = []; klik(s); }
// cios w mur o wartości v (0: bez muru): atak nie mniejszy burzy mur, reszta rani; mniejszy: mur stoi, nic nie przechodzi
const cios = (a, v) => !v ? { rana: a } : a >= v ? { burz: true, rana: a - v } : { stoi: true, rana: 0 };
// zaplecze po zbudowaniu kart (rosnąco): do trzech murów, czwarty zastępuje najniższy (ten na zużyte), jeśli jest od niego wyższy; inaczej daje 1 złoto
function zbuduj(mury, karty) { const w = mury.slice(), zuz = [], odrz = []; for (const k of karty.slice().sort((a, b) => wm(a) - wm(b) || a - b)) { if (w.length < 3) w.push(k); else { const n = najnizszy(w); if (wm(k) <= wm(n)) { odrz.push(k); continue; } zuz.push(n); w[w.indexOf(n)] = k; } } return { mury: w, zuz, odrz }; }
// co da ruch: Z = karty z ręki (bez ♦) oddane w złoto; reszta działa. Nic nie zmienia w s.
export function plan(s, Z) {
  const p = s.tura, g = s.g[p], rk = s.reka, zl = rk.filter(k => Z.includes(k) && S(k) !== 1), dz = c => rk.filter(k => S(k) === c && !zl.includes(k)), sil = [0, sila(dz(1)), sila(dz(2)), sila(dz(3))];
  const { mury, zuz, odrz } = zbuduj(g.mury, dz(0)), bud = dz(0).filter(k => !odrz.includes(k)), zycie = s.koop ? s.zycie : g.zycie, leczenie = Math.min(s.zycieMax - zycie, sil[2]);
  let atak = null; if (sil[3]) { const q = s.koop ? null : s.g[1 - p], k = q ? najwyzszy(q.mury) : undefined, v = s.koop ? s.mur : k === undefined ? 0 : wm(k); atak = { a: sil[3], v, karta: k, ...cios(sil[3], v) }; }
  return { z: zl, sil, zloto: g.mury.length + sil[1] + zl.length + odrz.length, odrz, bud, mury, zuz, leczenie, atak };
}
function tekstTury(s, P) { // jasno, co zrobiła tura: żeby „mur stoi” nie wyglądał jak „mur spadł”
  const w = [P.z.length ? `W złoto: ${nazwy(P.z)}` : 'nic w złoto'], A = P.atak;
  if (A) w.push(!A.v ? `atak ${A.a}: rani ${A.rana}${s.koop ? '' : ' (bez muru)'}` : A.burz ? `atak ${A.a}: mur ${s.koop ? A.v : nazwa(A.karta)} zburzony, rani ${A.rana}` : `atak ${A.a}: mur ${s.koop ? A.v : nazwa(A.karta)} stoi, nic nie przechodzi`);
  if (P.sil[2]) w.push(`leczenie ${P.leczenie}${P.leczenie < P.sil[2] ? ` (z ${P.sil[2]}, życie pełne)` : ''}`);
  if (P.bud.length) w.push(`mury +${nazwy(P.bud)}${P.zuz.length ? ` (zużyte ${nazwy(P.zuz)})` : ''}`); if (P.odrz.length) w.push(`${nazwy(P.odrz)} za niskie na mur: złoto`);
  w.push(`złoto ${P.zloto}`); return w.join(', ');
}
function dzialaj(s, Z) {
  const p = s.tura, g = s.g[p], P = plan(s, Z), A = P.atak; s.dzial = { p, tekst: tekstTury(s, P), z: P.z.slice() };
  g.mury = P.mury; g.zuz.push(...P.zuz); s.zostaje = s.reka.filter(k => !P.bud.includes(k)); s.reka = [];
  if (s.koop) { s.zycie += P.leczenie; if (A) { if (A.burz) s.mur = 0; s.wrog -= A.rana; if (s.wrog <= 0) { s.koniec = true; s.wygrana = true; return; } } }
  else { g.zycie += P.leczenie; if (A) { const q = s.g[1 - p]; if (A.burz) { q.mury.splice(q.mury.indexOf(A.karta), 1); q.zuz.push(A.karta); } q.zycie -= A.rana; if (q.zycie <= 0) { s.koniec = true; return; } } }
  s.zloto = P.zloto; s.faza = 'kupno'; klik(s);
}
function wrog(s) { // koop: po turze gracza wróg bierze z rynku dwie karty leżące najdłużej (z lewej)
  const g = s.g[s.tura]; s.wrogOst = []; s.wrogOpis = [];
  for (let e = 0; e < 2; e++) {
    if (!s.rynek.length) { s.koniec = true; s.wygrana = false; s.wrogOpis.push('rynek pusty'); return; }
    const k = s.rynek.shift(), c = S(k), v = wm(k); s.wrogOst.push(k); uzupelnij(s);
    if (c === 3) { const t = najwyzszy(g.mury), r = cios(v, t === undefined ? 0 : wm(t)); if (r.burz) { g.mury.splice(g.mury.indexOf(t), 1); g.zuz.push(t); } s.zycie -= r.rana; s.wrogOpis.push(`${nazwa(k)} atak ${v}: ${r.stoi ? `mur ${nazwa(t)} stoi, nic nie przechodzi` : r.burz ? `mur ${nazwa(t)} zburzony, rani ${r.rana}` : `rani ${r.rana}`}`); }
    else if (c === 2) { const przed = s.wrog; s.wrog = Math.min(s.wrogMax, s.wrog + v); s.wrogOpis.push(`${nazwa(k)} leczy wroga o ${s.wrog - przed}`); }
    else if (c === 0) { s.mur = Math.max(s.mur, v); s.wrogOpis.push(`${nazwa(k)} mur wroga ${s.mur}`); } else s.wrogOpis.push(`${nazwa(k)} znika z rynku`);
    if (s.zycie <= 0) { s.koniec = true; s.wygrana = false; return; }
  }
}
function koniecTury(s) {
  const p = s.tura, g = s.g[p]; g.zuz.push(...s.zostaje, ...s.kupione); s.reka = []; s.zostaje = []; s.pauza++;
  if (s.koop) { wrog(s); if (s.koniec) return; } else if (!s.tal.length && p !== s.start) { s.koniec = true; return; } // talia rynku pusta: dokończcie kolejkę
  s.tura = (p + 1) % s.n; s.tur++; if (s.tur > 400) { s.koniec = true; s.wygrana = false; return; } poczatek(s);
}
// kandydaci na ruch z ręki: zbiory kart do złota. ♥ i ♠: wszystko działa / wszystko w złoto / najwyższa liczba z figurami / liczby bez figur / sama najwyższa liczba; ♣: buduj k najwyższych
function warianty(C) {
  if (!C.length) return [[]]; const N = C.filter(k => R(k) <= 10).sort((a, b) => R(b) - R(a) || a - b), F = C.filter(k => R(k) > 10), w = [C, [], [N[0], ...F], N, [N[0]]].filter(x => !x.includes(undefined)), g = new Map();
  for (const x of w) { const z = sorted(C.filter(k => !x.includes(k))); g.set(z.join(), z); } return [...g.values()];
}
function wariantyMury(s, C) {
  const rev = C.slice().sort((a, b) => wm(b) - wm(a) || a - b), mury = s.g[s.tura].mury, suma = t => t.reduce((a, k) => a + wm(k), 0), o = []; let naj = suma(mury);
  for (let k = 0; k <= rev.length; k++) { if (k) { const v = suma(zbuduj(mury, rev.slice(0, k)).mury); if (v <= naj) continue; naj = v; } o.push(sorted(rev.slice(k))); } return o;
}
function kandydaci(s) {
  const C = c => s.reka.filter(k => S(k) === c), zycie = s.koop ? s.zycie : s.g[s.tura].zycie, A = [wariantyMury(s, C(0)), s.zycieMax > zycie ? warianty(C(2)) : [sorted(C(2))], warianty(C(3))], o = [];
  for (const a of A[0]) for (const b of A[1]) for (const c of A[2]) { const z = sorted([...a, ...b, ...c]); o.push(z.length ? { z } : 'wszystko'); } return o;
}
const G = {
  id: 'zaciag', v: 3, nazwa: 'Zaciąg', krotko: 'Budowanie talii: ♦ złoto, ♠ atak, ♥ leczenie, ♣ zaplecze (mury)', plik: 'wybrane/inne-zaciag.txt',
  wersja: 'we dwoje z botem albo koop przeciw wrogowi (sam albo z botami). Siłę kolorów liczy aplikacja; ty zaznaczasz, które karty dają złoto zamiast działać, co kupujesz i co wyrzucasz.',
  opcje: [{ id: 'tryb', nazwa: 'Tryb', lista: [['2', 'we dwoje, życie 25'], ['k1', 'koop solo, wróg 130'], ['k2', 'koop z botem, wróg 100'], ['k3', 'koop z dwoma botami, wróg 60'], ['k1t', 'koop solo trudniej, wróg 220'], ['k2t', 'koop z botem trudniej, wróg 180'], ['k3t', 'koop z dwoma botami trudniej, wróg 100']] }, { id: 'rynek', nazwa: 'Rynek', lista: [['5', '5 kart'], ...['6', '7', '8', '9', '10', '15', '20', '25', '30'].map(x => [x, `${x} kart`])] }],
  mecz: (o, l) => ({ n: o.tryb[0] === 'k' ? +o.tryb[1] : 2, start: o.tryb[0] === 'k' ? 0 : Math.floor(l() * 2) }), nazwy: m => m.n === 1 ? ['Ty'] : m.n === 2 ? ['Ty', 'Bot'] : ['Ty', 'Bot 1', 'Bot 2'],
  rozdaj(m, l) {
    const n = m.n, koop = m.o.tryb[0] === 'k', tal = []; for (let c = 0; c < 4; c++) for (const d of [0, DRUGA]) for (let r = 3; r <= 13; r++) tal.push(K(c, r) + d); tasuj(tal, l); const wr = ZYCIE[m.o.tryb] || 0, start = [0, 1, 2, 3].flatMap(c => [K(c, 1), K(c, 2)]);
    const s = { n, koop, zycieMax: koop ? 30 : 25, g: Array.from({ length: n }, (_, p) => ({ talia: tasuj(start.map(k => k + p * DRUGA), l), zuz: [], mury: [], zycie: 0 })), ile: +(m.o.rynek || 5), rynek: [], tal, rece: [], reka: [], zostaje: [], kupione: [], zloto: 0, dzial: null, faza: 'zagraj', zycie: 30, wrog: wr, wrogMax: wr, mur: 0, wrogOst: null, wrogOpis: null, ziarno: Math.floor(l() * 1e9), tura: m.start, start: m.start, pierwsza: !koop, tur: 0, pauza: 0, koniec: false, wygrana: null };
    for (const g of s.g) g.zycie = s.zycieMax; uzupelnij(s); poczatek(s); return s;
  },
  ruchy(s) {
    if (s.koniec) return [];
    if (s.faza === 'zagraj') { const L = kandydaci(s); return L.includes('wszystko') ? L : ['wszystko', ...L]; } // „Wszystko działa” zawsze do wyboru; bot sam pomija zbędne ♣ (G.kandydaci)
    if (s.faza === 'kupno') return [...s.rynek.filter(x => koszt(x) <= s.zloto), 'koniec'];
    if (s.faza === 'odplyw') return s.rynek.slice();
    return [...s.zostaje, 'nie'];
  },
  // zaznaczone karty: w 'zagraj' idą w złoto (dowolny podzbiór ręki bez ♦), w pozostałych fazach jedna karta
  zaznacz(s, t) {
    if (s.faza === 'zagraj') return t.length && t.every(k => s.rece[s.tura].includes(k)) ? { z: sorted(t) } : null;
    return t.length === 1 && s.rece[s.tura].includes(t[0]) ? t[0] : null;
  },
  graj(s, r) {
    if (s.faza === 'zagraj') return dzialaj(s, r === 'wszystko' ? [] : r.z);
    if (s.faza === 'kupno') { if (r === 'koniec') { s.faza = !s.koop && !s.kupione.length && s.rynek.length ? 'odplyw' : 'wyrzuc'; klik(s); return; } s.zloto -= koszt(r); usun(s.rynek, r); s.kupione.push(r); uzupelnij(s); klik(s); return; }
    if (s.faza === 'odplyw') { usun(s.rynek, r); uzupelnij(s); s.faza = 'wyrzuc'; klik(s); return; }
    if (r !== 'nie') { usun(s.zostaje, r); s.wyrzucone = r; } koniecTury(s);
  },
  wynik(s) {
    if (s.koop) return { punkty: Array(s.n).fill(s.wygrana ? 1 : -1), opis: `<strong>${s.wygrana ? 'Wróg pokonany' : s.zycie <= 0 ? 'Wasze życie się skończyło' : s.wrogOpis && s.wrogOpis.includes('rynek pusty') ? 'Skończył się rynek' : 'Za długo'}</strong>` };
    const [a, b] = s.g.map(g => g.zycie), [ma, mb] = s.g.map(g => g.mury.length), r = a !== b ? Math.sign(a - b) : Math.sign(ma - mb);
    return { punkty: [r, 0 - r || 0], opis: `<strong>Życie: ty ${Math.max(0, a)}, bot ${Math.max(0, b)}${a === b ? `; mury ${ma} : ${mb}` : ''}</strong>` };
  },
  koniecMeczu: m => { if (!m.nr) return null; const p = m.punkty[0]; return { wygrana: p > 0 ? true : p < 0 ? false : null, tekst: p > 0 ? 'Wygrana' : p < 0 ? 'Przegrana' : 'Remis' }; },
  losuj(s, kto, l) { const d = kopia(s); for (const g of d.g) tasuj(g.talia, l); tasuj(d.tal, l); d.ziarno = Math.floor(l() * 1e9); return d; }, // ukryta jest tylko kolejność talii graczy i talii rynku
  jawny: () => true, // ręka gracza w turze jest odkryta: każdy ruch widać
  opis(s, r) { // co ruch zrobił: dla zagrania cały skutek tury, dla końca tury także ruch wroga
    if (s.faza === 'zagraj') { const d = kopia(s); G.graj(d, r); return d.dzial.tekst; }
    if (s.faza === 'wyrzuc' && s.koop) { const d = kopia(s); G.graj(d, r); return `${G.etykieta(s, r)}; wróg: ${(d.wrogOpis || []).join(', ')}`; }
    return G.etykieta(s, r);
  },
  horyzont: 24,
  ocena(s) {
    const n = s.n, wm_ = g => g.mury.reduce((a, k) => a + wm(k), 0), tal = (g, p) => [...g.talia, ...g.zuz, ...(s.tura === p ? [...s.reka, ...s.zostaje, ...s.kupione] : [])].reduce((a, k) => a + koszt(k), 0) / 10;
    if (s.koop) { const v = s.koniec ? (s.wygrana ? 1 : -1) : Math.tanh((s.zycie / s.zycieMax - s.wrog / s.wrogMax) * 2 + .02 * s.g.reduce((a, g, p) => a + tal(g, p), 0) / n) * .8; return Array(n).fill(v); }
    if (s.koniec) return G.wynik(s).punkty;
    const [a, b] = s.g, v = Math.tanh((a.zycie - b.zycie) / 10 + (tal(a, 0) - tal(b, 1)) * .15 + (wm_(a) - wm_(b)) * .03) * .9; return [v, -v];
  },
  kandydaci: (s, L) => s.faza === 'zagraj' ? kandydaci(s) : L,
  szybki(s, L, l) {
    const p = s.tura, g = s.g[p];
    if (s.faza === 'zagraj') { // ♣ buduj od asa wzwyż (najwyższe najpierw), ♥ gdy brakuje >= 0,3 siły, ♠ gdy atak >= najwyższy mur wroga i atak > liczba kart albo dobija
      const C = c => s.reka.filter(k => S(k) === c), Z = []; let w = g.mury.slice();
      for (const k of C(0).sort((a, b) => wm(b) - wm(a) || a - b)) { const mn = najnizszy(w); if (w.length < 3 || wm(k) > wm(mn)) w = zbuduj(w, [k]).mury; else Z.push(k); }
      const zycie = s.koop ? s.zycie : g.zycie, H = C(2), hs = sila(H); if (!(H.length && s.zycieMax - zycie >= hs * .3)) Z.push(...H);
      const A = C(3), as = sila(A), q = s.koop ? null : s.g[1 - p], mq = s.koop ? s.mur : q.mury.length ? wm(najwyzszy(q.mury)) : 0, zw = s.koop ? s.wrog : q.zycie, rana = mq ? as - mq : as;
      if (!(A.length && (!mq || as >= mq) && (as > A.length || zw <= rana + 3))) Z.push(...A);
      const r = Z.length ? { z: sorted(Z) } : 'wszystko', naj = L.find(x => JSON.stringify(x) === JSON.stringify(r)); return naj !== undefined ? naj : L[0];
    }
    if (s.faza === 'kupno') { const W = [2, 1, 1, 2]; let b = 'koniec', bv = 3.25; for (const x of L) if (x !== 'koniec') { const v = W[S(x)] * (R(x) > 10 ? 7.5 : R(x)) + l() * .5; if (v > bv) { bv = v; b = x; } } return b; }
    if (s.faza === 'odplyw') { const W = [2, 1, 1, 2], v = x => W[S(x)] * (R(x) > 10 ? 7.5 : R(x)) + l() * 2; return L.map(x => [v(x), x]).sort((a, b) => a[0] - b[0])[0][1]; }
    const k = L.filter(x => x !== 'nie' && R(x) <= 2 && !(S(x) === 1 && s.tur < 7 * s.n)).sort((a, b) => R(a) - R(b))[0]; return k !== undefined && g.talia.length + g.zuz.length + s.zostaje.length + s.kupione.length + g.mury.length > 8 ? k : 'nie';
  },
  tokeny: (s, r) => r.z.map(k => 'k' + k), etap: s => s.faza, jednostka: 'punkty', testM: 24, bezPunktow: true,
  etykieta(s, r) { if (typeof r === 'number') return s.faza === 'kupno' ? `Kup ${nazwa(r)} (${koszt(r)})` : s.faza === 'odplyw' ? `Z rynku wypada ${nazwa(r)}` : `Wyrzuć ${nazwa(r)} na zawsze`; if (r === 'koniec') return 'Koniec zakupów'; if (r === 'nie') return 'Nic nie wyrzucam'; if (r === 'wszystko') return 'Wszystko działa'; return `W złoto: ${nazwy(r.z)}`; },
  potwierdz: (s, r) => G.etykieta(s, r),
  wyjasnij: s => ['Tura: dobierasz 5 kart (+1 za każdy kolor, którego masz co najmniej dwie). Zaplecze daje 1 złoto za każdy mur. Zagrywasz całą rękę: każda karta ♣ ♥ ♠ działa w swoim kolorze albo daje 1 złoto (zaznacz te, które mają dać złoto, i zatwierdź; „Wszystko działa” bez zaznaczania). ♦ zawsze działa jako złoto.', 'Siła koloru: najwyższa liczba działających kart + 1 za każdą inną liczbę; figury podwajają raz (same figury: 1). ♦ złoto na rynek, ♠ atak, ♥ leczenie (do 25, w koopie do 30).', '♣ zaplecze: każda działająca ♣ staje przed tobą jako mur (liczba karty, figura 10, as 1), siła koloru się nie liczy. Najwyżej trzy mury: nowy zastępuje najniższy (ten idzie na zużyte), jeśli jest od niego wyższy; inaczej daje 1 złoto. Każdy mur daje złoto na początku twojej tury.', 'Atak trafia w najwyższy mur przeciwnika. Atak nie mniejszy od muru burzy go, a reszta rani. Atak mniejszy: mur stoi i nic nie przechodzi (mury nie spadają, karty ♠ poszły na nic: lepiej dać je w złoto).', `Rynek: ${s.ile} losowych kart (bez asów i dwójek), kupiona od razu zastępowana nową. Karta kosztuje swoją liczbę, figura 6.${s.koop ? '' : ' Nie kupiłeś nic w turze: wyrzuć z rynku jedną wybraną kartę (blotkę, która blokuje, albo tę, której chce przeciwnik).'} Kupione idą na zużyte. Po zakupach możesz jedną zagraną kartę wyrzucić na zawsze (np. słaby as).`, s.koop ? 'Koop: wspólne życie 30. Po każdej turze gracza wróg bierze z rynku dwie karty z lewej (leżą najdłużej; figura 10). Widać je wcześniej: groźną możesz kupić sam. ♠ atakuje grającego (jego najwyższy mur jak wyżej), ♥ leczy wroga, ♣ mur wroga (zostaje wyższy; atak nie mniejszy burzy go, reszta rani), ♦ znika z rynku. Przegrana: życie 0 albo pusty rynek.' : 'Koniec: życie 0, albo pusta talia rynku: dokończcie kolejkę, wygrywa więcej życia, przy równym więcej murów.'],
  widok(s, ja, U, m) {
    const ka = k => `<span class="k${S(k)}">${nazwa(k)}</span>`, N = G.nazwy({ n: s.n }), moja = s.tura === ja && !s.koniec, mnie = s.tura === ja ? 'twoja' : N[s.tura];
    const murTxt = g => { const t = najwyzszy(g.mury); return t === undefined ? 'mury —' : `mury ${g.mury.slice().sort((a, b) => wm(b) - wm(a)).map(ka).join(' ')} (blokuje ${wm(t)})`; };
    const gr = {}; for (let p = 0; p < s.n; p++) { const x = s.g[p]; gr[p] = { info: `${s.koop ? '' : `życie <b>${Math.max(0, x.zycie)}</b> · `}${murTxt(x)} · talia ${x.talia.length}, zużyte ${x.zuz.length}` }; }
    const jedna = (k, i) => { const akt = moja && (s.faza === 'kupno' || s.faza === 'odplyw') && s.rece[ja].includes(k), h = U.cel('k' + k, `${nazwa(k)}<small>${koszt(k)}</small>`, `karta k${S(k)}`); return `<div>${akt ? h.replace('data-t=', `data-r="${k}" data-t=`) : h}${s.koop && i < 2 ? '<div class="opis"><small><b>▸ wróg</b></small></div>' : ''}</div>`; };
    const ryn = `<div class="stosy" style="grid-template-columns:repeat(5,auto)">${s.rynek.map(jedna).join('')}</div>`;
    const wr = s.koop ? `<div class="wynik">wasze życie <b>${Math.max(0, s.zycie)}</b> · wróg <b>${Math.max(0, s.wrog)}</b>${s.mur ? ` · mur wroga <b>${s.mur}</b>` : ''}</div>${s.wrogOpis ? `<div class="opis">wróg wziął: ${s.wrogOst.map(ka).join(' ')}${s.wrogOpis.length ? ` (${s.wrogOpis.join('; ')})` : ''}</div>` : ''}` : '';
    const ost = s.dzial ? `<div class="opis">${s.dzial.p === ja ? 'ty' : N[s.dzial.p]} zagrał${s.dzial.p === ja ? 'eś' : ''}: ${s.dzial.tekst}</div>` : '';
    const Z = (U.zazn || []).map(t => +t.slice(1)), sk = moja && s.faza === 'zagraj' ? `<div class="opis">Wyjdzie: ${tekstTury(s, plan(s, Z))}</div>` : '';
    const grupy = k => [1, 0, 2, 3].map(c => { const t = k.filter(x => S(x) === c).sort((a, b) => R(b) - R(a)); return t.length ? `<div class="kolor"><b class="k${c}">${ZNAK[c]}</b>${t.map(x => !moja || (s.faza === 'zagraj' && c === 1) ? `<span class="karta k${c}">${nazwa(x)}</span>` : U.cel('k' + x, nazwa(x), `karta k${c}`)).join('')}</div>` : ''; }).join('');
    let reka = ''; if (!s.koniec) { if (s.tura === ja) reka = s.faza === 'zagraj' ? `<div class="karty">${grupy(s.reka)}</div>` : s.faza === 'wyrzuc' ? `<div class="karty">${s.zostaje.slice().sort((a, b) => S(a) - S(b) || R(a) - R(b)).map(k => { const h = U.cel('k' + k, nazwa(k), `karta k${S(k)}`); return s.rece[ja].includes(k) ? h.replace('data-t=', `data-r="${k}" data-t=`) : h; }).join('')}</div>` : ''; else if (s.reka.length) reka = `<div class="opis">ręka: ${s.reka.map(ka).join(' ')}</div>`; }
    const pyt = !moja ? '' : s.faza === 'zagraj' ? 'Kliknij karty, które mają dać złoto zamiast działać (♦ działa zawsze). Potem zatwierdź albo: Wszystko działa.' : s.faza === 'kupno' ? `Masz ${s.zloto} złota: kliknij kartę z rynku albo koniec zakupów.` : s.faza === 'odplyw' ? 'Nic nie kupiłeś: wybierz kartę, która wypada z rynku.' : 'Wyrzucić na zawsze jedną zagraną kartę?';
    return { info: [`talia rynku: ${s.tal.length}`], gracze: gr, srodek: `${wr}${ryn}${ost}${sk}${s.kupione.length ? `<div class="opis">kupione: ${s.kupione.map(ka).join(' ')}</div>` : ''}`, reka, pytanie: pyt };
  },
};
export default G;
