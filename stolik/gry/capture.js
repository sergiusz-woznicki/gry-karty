// Card Capture (solo): budowanie talii, zdobywasz karty wroga z rzędu czterech. Zasady: gry/wybrane/solo-card-capture.txt.
import { S, R, K, talia, karta, usun } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const J1 = K(4, 1), J2 = K(4, 2), JOK = k => S(k) === 4, FIG = k => !JOK(k) && R(k) >= 11;
const MOJA = [...talia(2, 4), J1, J2], WROGA = talia(5, 14);
const losS = s => () => { s.ziarno = (s.ziarno * 1103515245 + 12345) % 2147483648; return s.ziarno / 2147483648; };
// wartość karty w zapłacie za cel c: joker udaje najwyższą inną kartę z ręki w kolorze celu
const kopiaJ = (s, c) => Math.max(0, ...s.reka.filter(k => !JOK(k) && S(k) === S(c)).map(R));
function zaplaty(s, c) { const h = s.reka.filter(k => JOK(k) || S(k) === S(c)), jv = kopiaJ(s, c), w = k => JOK(k) ? jv : R(k), L = [];
  for (let m = 1; m < 1 << h.length; m++) { const p = h.filter((_, i) => m >> i & 1), sum = p.reduce((a, k) => a + w(k), 0); if (sum >= R(c) && p.every(k => sum - w(k) < R(c))) L.push(p); } return L; }
function ruchyWalki(s) { const L = [];
  for (const c of s.rzad) for (const p of zaplaty(s, c)) L.push({ t: 'z', c, p });
  const lz = s.reka.filter(k => !FIG(k)); for (let i = 0; i < lz.length; i++) for (let j = i + 1; j < lz.length; j++) for (const c of s.rzad) L.push({ t: 'p', c, a: lz[i], b: lz[j] });
  if (s.rzad.length) for (const k of s.reka) L.push({ t: 'l', k }); return L; }
function dobierz(s) { while (s.reka.length < 4) { if (!s.talia.length) { if (!s.odrz.length) break; s.talia = tasuj(s.odrz, losS(s)); s.odrz = []; } s.reka.push(s.talia.shift()); } }
function runda(s) { // krok 1 i 2: wróg uzupełnia rząd (karty przesunięte ku pozycji 1, nowe na końcu), potem odrzucanie
  if (!s.wrog.length && !s.rzad.length) { s.koniec = true; s.wygrana = true; return; }
  while (s.rzad.length < s.ile && s.wrog.length) { s.rzad.push(s.wrog.shift()); s.dol = Math.min(s.dol, s.wrog.length); }
  s.runda++; s.pauza++; s.faza = 'odrzuc'; if (!s.reka.length) walka(s); }
function walka(s) { dobierz(s); s.faza = 'walka'; if (!ruchyWalki(s).length) { s.koniec = true; s.wygrana = false; s.czemu = 'brak kart do walki'; } }
const G = {
  id: 'capture', nazwa: 'Card Capture', krotko: 'Solo: budujesz talię, zdobywając karty wroga z rzędu czterech', plik: 'wybrane/solo-card-capture.txt',
  wersja: 'solo, pełne zasady. Joker liczy się jak najwyższa inna karta z ręki w kolorze celu. Nadpłata niepotrzebna: aplikacja daje tylko zapłaty bez zbędnych kart (resztę i tak można odrzucić).',
  opcje: [{ id: 'rzad', nazwa: 'Rząd wroga', lista: [['4', '4 karty (oryginał, trudno)'], ['6', '6 kart (więcej wyboru, dużo łatwiej)'], ['8', '8 kart (najłatwiej)']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const w = tasuj(WROGA.slice(), l), rzad = [], dolem = [], ile = +(m.o.rzad || 4); for (let i = 0; i < ile; i++) { const k = w.shift(); (R(k) >= 11 ? dolem : rzad).push(k); }
    const s = { n: 1, ile, talia: tasuj(MOJA.slice(), l), reka: [], odrz: [], wrog: [...w, ...dolem], dol: dolem.length, rzad, stos: [], runda: 1, ost: null, ziarno: Math.floor(l() * 1e9), tura: 0, pauza: 0, koniec: false, wygrana: false, czemu: '', faza: 'walka' }; walka(s); return s; },
  ruchy(s) { if (s.koniec) return []; if (s.faza === 'odrzuc') return [...s.reka, 'dosc']; return ruchyWalki(s); },
  graj(s, x) {
    if (s.faza === 'odrzuc') { if (x === 'dosc') return walka(s); s.odrz.push(usun(s.reka, x)); if (!s.reka.length) walka(s); return; }
    s.ost = x;
    if (x.t === 'z') { usun(s.rzad, x.c); for (const k of x.p) usun(s.reka, k); s.odrz.push(...x.p, x.c); }
    else if (x.t === 'p') { usun(s.rzad, x.c); s.wrog.push(x.c); s.dol++; s.stos.push(usun(s.reka, x.a), usun(s.reka, x.b)); }
    else { s.stos.push(s.rzad.shift(), usun(s.reka, x.k)); if (FIG(x.k)) { s.koniec = true; s.wygrana = false; s.czemu = `złapana twoja ${karta(x.k)}`; return; } }
    runda(s); },
  wynik(s) { return { punkty: [s.wygrana ? 1 : 0], opis: s.wygrana ? `<strong>Wygrana</strong> w ${s.runda - 1} rundach` : `<strong>Przegrana</strong>: ${s.czemu}; wrogowi zostało ${s.wrog.length + s.rzad.length} kart` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] > 0 ? 'Wygrana' : 'Przegrana' } : null,
  losuj(s, kto, l) { const d = kopia(s), k = d.wrog.length - d.dol; d.wrog = [...tasuj(d.wrog.slice(0, k), l), ...d.wrog.slice(k)]; tasuj(d.talia, l); d.ziarno = Math.floor(l() * 1e9); return d; },
  ocena: s => [s.koniec ? (s.wygrana ? 100 : 40 - s.wrog.length - s.rzad.length) : 40 - s.wrog.length - s.rzad.length + sila(s) * .2],
  horyzont: 60,
  szybki(s, L, l) { if (l() < .1) return L[Math.floor(l() * L.length)]; let b = L[0], v = -1e9; for (const x of L) { const w = oko(s, x); if (w > v) { v = w; b = x; } } return b; },
  kandydaci: (s, L) => L.length <= 14 ? L : L.map(x => [oko(s, x), x]).sort((a, b) => b[0] - a[0]).slice(0, 14).map(x => x[1]),
  tokeny: (s, x) => x.t === 'z' ? ['k' + x.c, ...x.p.map(k => 'k' + k)] : x.t === 'p' ? ['k' + x.c, 'k' + x.a, 'k' + x.b, 'spod'] : ['zlap', 'k' + x.k],
  etykieta: (s, x) => typeof x === 'number' ? `odrzuć ${karta(x)}` : x === 'dosc' ? 'Dość odrzucania' : x.t === 'z' ? `zdobądź ${karta(x.c)} za ${x.p.map(karta).join(' ')}` : x.t === 'p' ? `${karta(x.c)} pod spód za ${karta(x.a)} ${karta(x.b)}` : `daj się złapać: ${karta(s.rzad[0])} i ${karta(x.k)}`,
  opis: (s, x) => G.etykieta(s, x),
  potwierdz: (s, x) => x.t === 'z' ? `Zdobądź ${karta(x.c)}` : x.t === 'p' ? 'Pod spód' : 'Daj się złapać',
  etap: s => s.faza, bezPunktow: true, bezDziennika: true, jednostka: 'wygrana', tytul: () => 'Card Capture', testM: 6,
  widok(s, ja, U) {
    const w = s.faza === 'walka' && U.gram, rz = s.rzad.map((c, i) => `<span class="pozc"><small>${i + 1}</small>${w ? U.kz(c) : `<span class="odk">${karta(c)}</span>`}</span>`).reverse().join(' '), o = s.ost;
    const op = o && typeof o === 'object' ? `ostatnio ${o.t === 'z' ? `zdobyta ${karta(o.c)}` : o.t === 'p' ? `${karta(o.c)} pod spód` : 'złapani'}; ` : '';
    return { info: [`runda <b>${s.runda}</b>`, `wróg <b>${s.wrog.length}</b> w talii`, `twoja talia <b>${s.talia.length}</b>`, `odrzucone <b>${s.odrz.length}</b>`],
      srodek: `<div class="opis">rząd wroga (1 z prawej)</div><div class="karty">${rz || '—'}</div><div class="opis">${op}złapane: ${s.stos.map(karta).join(' ') || '—'}</div>`,
      reka: `<div class="karty">${s.reka.map(k => U.kz(k)).join('')}${w ? U.cel('spod', 'Pod spód', 'kosz') + (s.rzad.length ? U.cel('zlap', 'Daj się złapać', 'kosz') : '') : ''}</div>`,
      pytanie: s.koniec ? '' : s.faza === 'odrzuc' ? 'Odrzuć karty z ręki (klik) albo Dość.' : 'Zdobądź: kartę z rzędu i karty jej koloru o sumie co najmniej jej wartości. Albo kartę z rzędu, dwie swoje (bez figur i asów) i Pod spód. Albo Daj się złapać i jedna swoja karta.' };
  },
  wyjasnij: () => ['Runda: wróg uzupełnia rząd (karty przesuwają się ku pozycji 1, z prawej). Odrzucasz z ręki ile chcesz, dobierasz do czterech (pusta talia: tasujesz odrzucone). Potem jedna walka.', '<b>Zdobądź</b>: karta z rzędu za karty z ręki w jej kolorze o sumie co najmniej jej wartości (W 11, D 12, K 13, A 14). Joker udaje inną kartę z ręki. Wszystkie idą do twoich odrzuconych: zdobyta jest teraz twoja.', '<b>Pod spód</b>: dwie twoje karty (nie figury, nie asy) wypadają z gry, wybrana karta z rzędu idzie na spód talii wroga.', '<b>Daj się złapać</b>: karta z pozycji 1 i jedna twoja wypadają z gry. Twoja figura albo as wśród złapanych = przegrana.', 'Wygrywasz, gdy wróg nie ma już kart.'],
  karty: s => [...s.talia, ...s.reka, ...s.odrz, ...s.wrog, ...s.rzad, ...s.stos], talia: [...MOJA, ...WROGA],
};
// siła talii: suma wartości kart (jokery jak 8)
const sila = s => [...s.talia, ...s.reka, ...s.odrz].reduce((a, k) => a + (JOK(k) ? 8 : R(k)), 0) / 10;
function oko(s, x) { if (typeof x === 'number') { const c = s.rzad.some(r => S(r) === S(x)); return JOK(x) || FIG(x) ? -50 : c ? -10 : 1 - R(x) * .1; } if (x === 'dosc') return 0;
  if (x.t === 'z') return 50 + R(x.c) * 2 - x.p.length - x.p.filter(JOK).length * 3; if (x.t === 'p') return 10 + R(x.c) - R(x.a) - R(x.b) - (JOK(x.a) || JOK(x.b) ? 20 : 0); return FIG(x.k) ? -1000 : 20 - (JOK(x.k) ? 20 : R(x.k)) - R(s.rzad[0]) * .5; }
export default G;
