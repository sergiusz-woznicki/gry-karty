// Deck of Spies (James Newman), solo: budowanie talii, werbujesz albo zbijasz szpiegów z odkrytego stosu. Zasady: gry/wybrane/solo-deck-of-spies.txt, sim/szpiedzy.mjs.
import { S, R, K, talia, karta, kolor, ranga, usun, ile, ile_, sortuj } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const MOJA = talia(1, 4), WARSTWY = [[5, 7], [8, 10], [11, 13]].map(([a, b]) => talia(a, b)), AS = k => R(k) === 1, FIG = k => R(k) > 10, suma = t => t.reduce((a, k) => a + R(k), 0);
const losS = s => () => { s.ziarno = (s.ziarno * 1103515245 + 12345) % 2147483648; return s.ziarno / 2147483648; };
const cel = s => s.sz[s.sz.length - 1], figury = s => ile(s.talia, FIG) + ile(s.reka, FIG) + ile(s.odrz, FIG), stracone = s => ile(s.stos, FIG);
// zestaw w kolorze szpiega: same karty tego koloru albo as tego koloru, który przemalowuje resztę
const wKolorze = (g, c) => g.every(k => S(k) === c) || g.some(k => AS(k) && S(k) === c);
const podzbiory = h => { const L = []; for (let m = 1; m < 1 << h.length; m++) L.push(h.filter((_, i) => m >> i & 1)); return L; };
// zapłaty bez zbędnych kart: pobicie (sama suma) i werbunek (suma i kolor)
function akcje(s) { const c = cel(s), v = R(c), L = [], P = podzbiory(s.reka);
  for (const t of ['w', 'p']) { const ok = g => suma(g) >= v && (t === 'p' || wKolorze(g, S(c))); for (const g of P) if (ok(g) && !g.some(k => ok(g.filter(x => x !== k)))) L.push({ t, k: g }); } return L; }
const asy = s => [...s.reka, ...s.odrz, ...s.talia].filter(AS).sort((a, b) => a - b), skad = (s, a) => s.reka.includes(a) ? 'z ręki' : s.odrz.includes(a) ? 'z odrzuconych' : 'z talii';
const doEmerytury = s => { const m = {}; for (const k of s.reka) (m[R(k)] ||= []).push(k); return Object.values(m).filter(g => g.length > 1).flatMap(g => podzbiory(g).filter(x => x.length > 1).map(k => ({ t: 'e', k }))); };
function dobierz(s) { while (s.reka.length < 5) { if (!s.talia.length) { if (!s.odrz.length) break; s.talia = tasuj(s.odrz, losS(s)); s.odrz = []; } s.reka.push(s.talia.pop()); } }
const koniec = (s, w, czemu = '') => { s.koniec = true; s.wygrana = w; s.czemu = czemu; };
function tura(s) { dobierz(s); s.faza = 'szpieg'; s.nr++; if (!s.sz.length) return koniec(s, figury(s) > stracone(s), 'za mało figur w talii'); if (stracone(s) > 5) return koniec(s, false, 'stracone sześć figur, większości już nie będzie');
  if (!akcje(s).length) { if (asy(s).length) s.faza = 'zabij'; else koniec(s, false, `nie masz czym pokonać ${karta(cel(s))} i nie masz już asów`); } }
// na oko: werbunek, mało kart, tanio; na emeryturę niskie karty, nigdy figury i raczej nie asy
const oko = (s, m) => m === 'bez' ? 0 : m.t === 'e' ? m.k.reduce((a, k) => a + (AS(k) ? -3 : R(k) < 5 ? 1 : R(k) < 8 ? -1 : -6), 0) : m.t === 'z' ? (s.reka.includes(m.a) ? 1 : 0) : (m.t === 'w' ? 5 : 0) - m.k.length * .3 - suma(m.k) * .05;
const G = {
  id: 'spies', nazwa: 'Deck of Spies', krotko: 'Solo: z asów i blotek budujesz talię, werbując szpiegów; na końcu masz mieć większość figur', plik: 'wybrane/solo-deck-of-spies.txt',
  wersja: 'solo, pełne zasady. Aplikacja liczy sumy i daje tylko zapłaty bez zbędnych kart. Szósta stracona figura kończy grę od razu, bo wygrać się już nie da.',
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const s = { n: 1, sz: WARSTWY.map(w => tasuj(w.slice(), l)).reverse().flat(), talia: tasuj(MOJA.slice(), l), reka: [], odrz: [], stos: [], zabite: [], nr: 0, ost: null, ziarno: Math.floor(l() * 1e9), tura: 0, pauza: 0, koniec: false, wygrana: false, czemu: '', faza: 'szpieg' }; tura(s); return s; },
  ruchy: s => s.koniec ? [] : s.faza === 'szpieg' ? akcje(s) : s.faza === 'zabij' ? asy(s).map(a => ({ t: 'z', a })) : [...doEmerytury(s), 'bez'],
  graj(s, m) {
    if (s.faza === 'emerytura') { if (m !== 'bez') for (const k of m.k) s.stos.push(usun(s.reka, k)); return tura(s); }
    const c = s.sz.pop(); s.ost = { t: m.t, c };
    if (m.t === 'z') { const p = ['reka', 'odrz', 'talia'].find(x => s[x].includes(m.a)); s.zabite.push(usun(s[p], m.a)); if (p === 'talia') tasuj(s.talia, losS(s)); s.stos.push(c); s.odrz.push(...s.reka.splice(0)); return tura(s); }
    for (const k of m.k) s.odrz.push(usun(s.reka, k)); (m.t === 'w' ? s.odrz : s.stos).push(c); if (doEmerytury(s).length) s.faza = 'emerytura'; else tura(s); },
  wynik: s => ({ punkty: [s.wygrana ? 1 : 0], opis: `${s.wygrana ? '<strong>Wygrana</strong>' : `<strong>Przegrana</strong>: ${s.czemu}`}. Figury w twojej talii: ${figury(s)} z 12${s.sz.length ? `, na stosie zostało szpiegów: ${s.sz.length}` : ''}.` }),
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] > 0 ? 'Wygrana' : 'Przegrana' } : null,
  losuj(s, kto, l) { const d = kopia(s); tasuj(d.talia, l); const c = d.sz.pop(); if (c !== undefined) d.sz = [...WARSTWY.map(w => tasuj(d.sz.filter(k => w.includes(k)), l)).reverse().flat(), c]; d.ziarno = Math.floor(l() * 1e9); return d; },
  ocena: s => [(s.wygrana ? 100 : 0) + 2 * figury(s)],
  szybki(s, L, l) { let b = L[0], v = -1e9; for (const m of L) { const x = oko(s, m) + l() * .5; if (x > v) { v = x; b = m; } } return b; },
  kandydaci: (s, L) => L.length <= 14 ? L : L.map(m => [oko(s, m), m]).sort((a, b) => b[0] - a[0]).slice(0, 14).map(x => x[1]),
  tokeny: (s, m) => m === 'bez' || m.t === 'z' ? null : [...m.k.map(k => 'k' + k), { w: 'wer', p: 'pob', e: 'eme' }[m.t]],
  etykieta: (s, m) => m === 'bez' ? 'Nikt nie odchodzi' : m.t === 'z' ? `Zabij ${karta(cel(s))} kosztem ${karta(m.a)} ${skad(s, m.a)}` : m.t === 'e' ? `na emeryturę ${m.k.map(karta).join(' ')}` : `${m.t === 'w' ? 'zwerbuj' : 'pobij'} ${karta(cel(s))} za ${m.k.map(karta).join(' ')}`,
  opis: (s, m) => G.etykieta(s, m), potwierdz: (s, m) => m.t === 'w' ? `Zwerbuj ${karta(cel(s))}` : m.t === 'p' ? `Pobij ${karta(cel(s))}` : 'Na emeryturę',
  etap: s => s.faza, bezPunktow: true, bezDziennika: true, jednostka: 'szansa wygranej w % i dwa za każdą figurę', testM: 6, tytul: (m, s) => `szpieg ${Math.min(36, s.nr)} z 36`,
  widok(s, ja, U) {
    const c = cel(s), z = U.zazn.filter(t => t[0] === 'k').map(t => +t.slice(1)), o = s.ost, L = U.gram ? G.ruchy(s) : [], jest = t => L.some(m => m.t === t), reka = sortuj(s.reka);
    const op = o ? `${karta(o.c)} ${{ w: 'zwerbowany', p: 'pobity', z: 'zabity' }[o.t]}. ` : '', warstwa = [['5-7', 5, 7], ['8-10', 8, 10], [`${ranga(11)} ${ranga(12)} ${ranga(13)}`, 11, 13]].map(([n, a, b]) => `${n}: ${ile(s.sz, k => R(k) >= a && R(k) <= b)}`).join(', ');
    return { info: [`figury <b>${figury(s)}</b> z 7 potrzebnych`, `stracone <b>${stracone(s)}</b>`, `asy <b>${asy(s).length}</b>`, `talia <b>${s.talia.length}</b>`],
      srodek: `<div class="opis">${s.faza === 'emerytura' ? 'następny szpieg' : 'szpieg'}</div><div class="karty">${c === undefined ? '—' : `<span class="odk">${karta(c)}</span>`}</div><div class="opis">na stosie ${warstwa}</div><div class="opis">odrzucone: ${sortuj(s.odrz).map(karta).join(' ') || '—'}</div>`,
      reka: `<div class="karty">${reka.map(k => jest('w') || jest('p') || jest('e') ? U.kz(k) : `<span class="odk">${karta(k)}</span>`).join('')}</div><div class="karty">${jest('w') ? U.cel('wer', 'Werbuj', 'kosz') : ''}${jest('p') ? U.cel('pob', 'Pobij', 'kosz') : ''}${jest('e') ? U.cel('eme', 'Emerytura', 'kosz') : ''}</div>`,
      pytanie: s.koniec ? '' : s.faza === 'zabij' ? `${op}Za mało na ${karta(c)}: musisz poświęcić asa. Reszta ręki pójdzie do odrzuconych.` : s.faza === 'emerytura' ? `${op}Możesz raz usunąć z talii 2-4 karty jednej wartości.` : z.length ? `Zaznaczone razem <b>${suma(z)}</b>, potrzeba ${R(c)}${wKolorze(z, S(c)) ? ', kolor się zgadza' : ''}.` : `${op}${karta(c)}: zaznacz karty o sumie co najmniej ${R(c)}, potem Pobij albo (w kolorze ${kolor(S(c))}) Werbuj.` }; },
  wyjasnij: () => [`Każdego szpiega ze stosu trzeba pokonać kartami z ręki o sumie co najmniej jego wartości (${ranga(11)} 11, ${ranga(12)} 12, ${ranga(13)} 13, as 1).`, '<b>Pobij</b>: karty dowolnego koloru. Szpieg wypada z gry, twoje karty idą do odrzuconych i wrócą.', '<b>Werbuj</b>: wszystkie karty w kolorze szpiega. As tego koloru przemalowuje resztę na swój kolor, także gdy jego jedynka nie jest potrzebna do sumy. Szpieg idzie do twoich odrzuconych: jest twój.', '<b>Emerytura</b>: po pobiciu albo werbunku możesz raz usunąć na stałe 2, 3 albo 4 karty tej samej wartości z ręki. Talia robi się chudsza i mocniejsza. Usunięta figura liczy się jako stracona.', '<b>Zabij</b>: tylko gdy cała ręka nie wystarcza. As (z ręki, odrzuconych albo talii) i szpieg wypadają z gry, reszta ręki idzie do odrzuconych. Bez asa przegrywasz.', 'Niezagrane karty zostają na ręce, dobierasz do pięciu. Po ostatnim szpiegu wygrywasz, gdy masz w talii co najmniej 7 z 12 figur.'],
  karty: s => [...s.talia, ...s.reka, ...s.odrz, ...s.sz, ...s.stos, ...s.zabite], talia: [...MOJA, ...WARSTWY.flat()],
};
export default G;
