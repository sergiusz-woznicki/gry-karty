// Alpine Solitaire, solo: coraz wyższe trasy z ręki, trzy razy ją opróżnij. Zasady: gry/wybrane/solo-alpine.txt, sim/alpy.mjs.
import { S, R, talia, karta, kolor, ranga, ile_, kart } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const TALIA = talia(1, 13), KARO = 1, KIER = 2, PIK = 3, ROD = ['zejście', 'trawers', 'wejście']; // t: 0 zejście, 1 trawers, 2 wejście; a: kotwica (ostatnia karta trasy)
// wyprawy: cel (ile kamieni milowych) i zmiana zasad
export const WYP = {
  zwykla: { n: 'bez wyprawy', cel: 3, o: '' },
  cho: { n: 'Cho Oyu', cel: 2, o: 'Kamieniem milowym zostaje tylko trasa z co najmniej 6 kart.' },
  shisha: { n: 'Shishapangma', cel: 3, o: 'Po trasie zakończonej ♦ albo ♠ dobierasz o kartę więcej, po ♥ albo ♣ o kartę mniej (dalej najwyżej tyle, ile zagrałeś).' },
  manaslu: { n: 'Manaslu', cel: 4, o: 'Zmęczenie to zawsze najwyżej jedna karta: obóz nic nie dokłada, odpoczynek dokłada jedną.' },
  broad: { n: 'Broad Peak', cel: 3, o: 'Trasa musi kończyć się innym kolorem niż poprzednia, a kamień milowy innym niż wszystkie wcześniejsze kamienie.' },
  g2: { n: 'Gasherbrum II', cel: 4, o: 'Dobierasz o kartę mniej, niż wychodzi. Ale gdy nie wychodziła żadna, dobierasz tyle, ile zagrałeś.' },
  everest: { n: 'Mount Everest', cel: 5, reka: 7, o: 'Na początku i w obozie dobierasz 7 kart zamiast 10.' },
  dhaula: { n: 'Dhaulagiri', cel: 3, o: 'Kamień milowy zostaje tylko wtedy, gdy na stole leży trawers z co najmniej dwóch kart (może to być ta sama trasa).' },
  g1: { n: 'Gasherbrum I', cel: 3, o: 'Trasa nie może kończyć się kartą nieparzystą (też as, walet, król).' },
  kang: { n: 'Kangczendzonga', cel: 4, o: 'Ostatnią kartą trasy może być dowolna z jej kart.' },
  lhotse: { n: 'Lhotse', cel: 3, o: 'Każda trasa ma co najmniej dwie karty.' },
  makalu: { n: 'Makalu', cel: 4, o: 'Po zagraniu trasy możesz odrzucić jedną dowolną kartę z ręki.' },
  nanga: { n: 'Nanga Parbat', cel: 3, o: 'Tylko wejścia. Karty nie muszą być kolejne, ale odstępy między nimi mają być równe (2 5 8 11).' },
  k2: { n: 'K2', cel: 3, o: 'Możesz dobrać więcej kart, niż zagrałeś.' },
  anna: { n: 'Annapurna', cel: 4, o: 'Gdy dobierzesz kartę w kolorze, którym skończyłeś trasę, cała trasa wraca na rękę (nie w obozie). 18 kart na ręce to przegrana.' } };
const wyp = s => s.o.wyprawa, wys = r => 1000 * r.c.length + 100 * r.t + R(r.a), ost = t => t[t.length - 1], rosn = (a, b) => R(a) - R(b) || a - b;
/** Wszystkie trasy z podanych kart (dokładnie tych): [{ t, c, a }] z kotwicami dozwolonymi w wyprawie. */
export function rozpoznaj(k, w = 'zwykla') { const c = k.slice().sort(rosn), n = c.length, L = [], d = (t, A) => { for (const a of w === 'kang' ? c : A) if (w !== 'g1' || !(R(a) & 1)) L.push({ t, c, a }); }; if (!n || (w === 'lhotse' && n < 2)) return L;
  const kr = n > 1 ? R(c[1]) - R(c[0]) : 0; if (n > 1 && kr > 0 && (kr === 1 || w === 'nanga') && c.every((x, i) => !i || R(x) - R(c[i - 1]) === kr)) d(2, [c[n - 1]]);
  if (w !== 'nanga') { if (R(c[0]) === R(c[n - 1])) d(1, c); if (n > 1 && c.every(x => S(x) === S(c[0]))) d(0, [c[0]]); } return L; }
export const wolno = (s, r) => (!s.stol.length || (wys(r) > wys(ost(s.stol)) && (wyp(s) !== 'broad' || S(r.a) !== S(ost(s.stol).a))));
/** Ile kart trzeba dobrać po trasie r, gdy na ręce zostaje h. */
export function dobor(h, r, w = 'zwykla') { const c = S(r.a), n = c === KIER ? h.filter(k => R(k) > R(r.a)).length : c === 0 ? h.filter(k => R(k) < R(r.a)).length : c === KARO ? h.filter(k => S(k) === KARO).length : new Set(r.c.map(S).filter(x => x !== PIK)).size, m = r.c.length;
  if (w === 'g2') return n < 1 ? m : Math.min(n - 1, m); if (w === 'shisha') return Math.max(0, Math.min(n + (c === KARO || c === PIK ? 1 : -1), m)); return w === 'k2' ? n : Math.min(n, m); }
/** Czy trasa zostaje kamieniem milowym (po opróżnieniu ręki). */
export function kamien(s, r) { const w = wyp(s), p = ost(s.szl); if (w === 'cho' && r.c.length < 6) return false; if (w === 'broad' && s.szl.some(x => S(x.a) === S(r.a))) return false; if (w === 'dhaula' && ![...s.stol, r].some(x => x.t === 1 && x.c.length > 1)) return false;
  return !p || s.o.poziom === 'lagodny' || (s.o.poziom === 'ostry' ? r.c.length > p.c.length : wys(r) > wys(p)); }
// trasy z ręki; przy wielkiej ręce lista jest ucięta (na zagranie ręcznie to nie wpływa); l: losowe ucięcie dla podpowiedzi
function trasy(s, l) { const h = s.rece[0], w = wyp(s), L = [], min = s.stol.length ? wys(ost(s.stol)) : 0, W = Array.from({ length: 14 }, () => []), K = [[], [], [], []], d = c => { if (c.length * 1000 + 1000 > min) for (const r of rozpoznaj(c, w)) if (wolno(s, r)) L.push(r); }; for (const k of h) { W[R(k)].push(k); K[S(k)].push(k); }
  for (let kr = 1; kr <= (w === 'nanga' ? 12 : 1); kr++) for (let a = 1; a + kr < 14; a++) { let T = W[a].map(k => [k]); for (let b = a + kr; b < 14 && T.length; b += kr) { T = T.flatMap(x => W[b].map(k => [...x, k])); if (T.length > 60) T = (l ? tasuj(T, l) : T).slice(0, 60); T.forEach(d); } }
  if (w !== 'nanga') { for (const g of W) for (let m = 1; m < 1 << g.length; m++) d(g.filter((_, i) => m >> i & 1)); for (const g0 of K) { const g = (l ? tasuj(g0, l) : g0).slice(0, 8), rowne = new Set(); for (let m = 3; m < 1 << g.length; m++) if (m & m - 1) { const c = g.filter((_, i) => m >> i & 1).sort(rosn); if (!(c.every((x, i) => !i || R(x) === R(c[i - 1]) + 1))) d(c); else rowne.add(c); } } }
  return L; }
const cel = s => WYP[wyp(s)].cel, moznaOdp = s => s.stol.length > 0 || s.zm.length > 0 || s.talia.length > 0;
const wez = s => s.talia.length ? s.talia.pop() : s.zm.length ? s.zm.pop() : 0, przegrana = (s, p) => { s.koniec = true; s.czemu = p; };
function dobierz(s, n) { const D = []; while (n-- > 0) { const k = wez(s); if (!k) { przegrana(s, 'talia'); break; } s.rece[0].push(k); D.push(k); } return D; }
const zeStolu = s => { for (const r of s.stol) s.odl.push(...r.c.filter(k => !r.wrocila)); s.stol = []; };
function zagraj(s, r) { const h = s.rece[0] = s.rece[0].filter(k => !r.c.includes(k)); s.nr++; s.ile = null; if (wyp(s) === 'makalu' && h.length) { s.faza = 'odrzut'; s.trasa = r; return; } dokoncz(s, r); }
function dokoncz(s, r) { s.faza = 'gra'; s.trasa = null; const h = s.rece[0], w = wyp(s);
  if (!h.length) { const ok = kamien(s, r); s.ile = { oboz: ok ? 'kamien' : 'nic' }; if (ok) { s.szl.push(r); if (s.szl.length >= cel(s)) { zeStolu(s); s.koniec = s.wygrana = true; return; } } else s.odl.push(...r.c); zeStolu(s); dobierz(s, WYP[w].reka || 10); if (!s.koniec && w !== 'manaslu' && s.talia.length) s.zm.push(s.talia.pop()); }
  else { const n = dobor(h, r, w), D = dobierz(s, n), wr = w === 'anna' && D.some(k => S(k) === S(r.a)); s.ile = { n: D.length, wraca: wr }; s.stol.push(wr ? { ...r, wrocila: true } : r); if (wr) s.rece[0].push(...r.c); if (w === 'anna' && s.rece[0].length >= 18) przegrana(s, 'reka'); }
  if (!s.koniec && !moznaOdp(s) && !trasy(s).length) przegrana(s, 'ruch'); }
function odpocznij(s) { s.nr++; const x = wyp(s) === 'manaslu' ? 1 : s.zm.length + 1; zeStolu(s); s.rece[0].push(...s.zm); s.zm = []; for (let i = 0; i < x && s.talia.length; i++) s.zm.push(s.talia.pop()); s.ile = { odp: true }; if (wyp(s) === 'anna' && s.rece[0].length >= 18) przegrana(s, 'reka'); else if (!moznaOdp(s) && !trasy(s).length) przegrana(s, 'ruch'); }
const opcje = s => rozpoznaj(s.wyb, wyp(s)).filter(r => wolno(s, r)), zn = r => 'r' + r.t + '-' + r.a;
// --- podpowiedź: najlepiej wyglądające trasy sprawdzone dogrywkami z potasowanymi zakrytymi kartami ---
const lekki = s => ({ o: s.o, rece: [s.rece[0].slice()], talia: s.talia.slice(), zm: s.zm.slice(), stol: s.stol.slice(), szl: s.szl.slice(), odl: [], faza: s.faza, trasa: s.trasa, wyb: null, nr: s.nr, koniec: false, wygrana: false });
function oko(s, r, l) { const h = s.rece[0].filter(k => !r.c.includes(k)); if (!h.length) return kamien(s, r) ? 100 - wys(r) / 1000 : -5; const n = dobor(h, r, wyp(s)); let q = -(h.length + n) - .35 * r.c.length - .02 * R(r.a); const d = { ...s, rece: [h], stol: [r] }, D = trasy(d, l); if (n === 0 && D.some(x => x.c.length === h.length && kamien(s, x))) q += 12; if (!D.length) q -= 2; return q; }
function naOko(s, l) { let L = trasy(s, l), b = null, v = -1e9; if (L.length > 24) L = tasuj(L, l).slice(0, 24); for (const r of L) { const x = oko(s, r, l) + l() * .1; if (x > v) { v = x; b = r; } } return b && v < -s.rece[0].length - .5 && s.stol.length ? null : b; }
// Makalu: odrzuca kartę, która pasuje do najmniejszej liczby innych
const samotna = h => { let b = h[0], v = 99; for (const k of h) { const x = h.filter(q => q !== k && (R(q) === R(k) || Math.abs(R(q) - R(k)) === 1 || S(q) === S(k))).length; if (x < v) { v = x; b = k; } } return b; };
function odrzuc(s, k) { if (k) { s.rece[0].splice(s.rece[0].indexOf(k), 1); s.odl.push(k); } dokoncz(s, s.trasa); }
function dograj(e, l) { while (!e.koniec && e.nr < 150) { if (e.faza === 'odrzut') { odrzuc(e, samotna(e.rece[0])); continue; } const r = naOko(e, l); if (r) zagraj(e, r); else if (moznaOdp(e)) odpocznij(e); else { const L = trasy(e, l); if (!L.length) return 0; zagraj(e, L[0]); } } return (e.wygrana ? 3 : 0) + e.szl.length; }
export function rada(s, PR = 10) { const l = los(s.rece[0].reduce((a, k) => a * 31 + k | 0, s.talia.length)); let L;
  if (s.faza === 'odrzut') L = [...s.rece[0].map(k => ({ r: k, f: e => odrzuc(e, k) })), { r: 'nic', f: e => odrzuc(e, 0) }];
  else if (s.wyb) L = opcje(s).map(r => ({ r: zn(r), f: e => { e.faza = 'gra'; zagraj(e, r); } }));
  else { L = trasy(s, l).map(r => ({ r: { c: r.c }, w: oko(s, r, l), f: e => zagraj(e, r) })).sort((a, b) => b.w - a.w).slice(0, 16); if (moznaOdp(s)) L.push({ r: 'odpocznij', f: odpocznij }); }
  if (L.length < 2) return L[0]?.r ?? null; for (const x of L) x.v = 0;
  for (let i = 0; i < PR; i++) { const d = lekki(s), t = tasuj([...d.talia, ...d.zm].sort((a, b) => a - b), l); d.zm = t.splice(0, d.zm.length); d.talia = t; for (const x of L) { const e = lekki(d); x.f(e); x.v += dograj(e, l); } }
  return L.reduce((a, b) => b.v > a.v ? b : a).r; }
const opisT = r => `${ROD[r.t]}, ${kart(r.c.length)}`, uloz = r => r.t === 0 ? r.c.slice().reverse() : [...r.c.filter(k => k !== r.a), r.a], ladnie = r => uloz(r.t === 2 ? { ...r, a: ost(r.c) } : r).map(karta).join(' ');
const ileDob = (s, r) => { const h = s.rece[0].filter(k => !r.c.includes(k)); return !h.length ? (kamien(s, r) ? 'obóz, kamień milowy' : 'obóz, ale bez kamienia') : `dobierasz ${dobor(h, r, wyp(s))}`; };
const G = {
  id: 'alpine', nazwa: 'Alpine Solitaire', krotko: 'Wspinaczka: zagrywasz coraz wyższe trasy, a kolor ostatniej karty mówi, ile dobierzesz. Trzy razy opróżnij rękę', plik: 'wybrane/solo-alpine.txt',
  wersja: 'pełne zasady bez jokerów, trzy poziomy i 14 wypraw na ośmiotysięczniki. Zaznaczasz dowolne karty, aplikacja mówi, jaka to trasa i ile dobierzesz.',
  opcje: [{ id: 'poziom', nazwa: 'Poziom', lista: [['zwykly', 'zwykły'], ['lagodny', 'łagodny: każdy obóz się liczy'], ['ostry', 'ostry: kamień musi mieć więcej kart niż poprzedni']] }, { id: 'wyprawa', nazwa: 'Wyprawa', lista: Object.entries(WYP).map(([k, w], i) => [k, i ? `${i}. ${w.n}` : w.n]) }], testOpcje: o => o.wyprawa === 'zwykla' || o.poziom === 'zwykly',
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const t = tasuj(TALIA.slice(), l), s = { n: 1, o: m.o, rece: [t.splice(0, WYP[m.o.wyprawa].reka || 10)], zm: [t.pop()], talia: t, stol: [], szl: [], odl: [], faza: 'gra', wyb: null, trasa: null, ile: null, nr: 0, tura: 0, pauza: 0, koniec: false, wygrana: false, czemu: null }; return s; },
  ruchy(s) { if (s.koniec) return []; if (s.faza === 'odrzut') return [...s.rece[0], 'nic']; if (s.wyb) return opcje(s).map(zn); const M = new Map(); for (const r of trasy(s)) M.set(r.c.join(), { c: r.c }); return [...M.values(), ...(moznaOdp(s) ? ['odpocznij'] : [])]; },
  graj(s, r) { if (s.faza === 'odrzut') return odrzuc(s, r === 'nic' ? 0 : r); if (r === 'odpocznij') return odpocznij(s); if (s.wyb) { const x = opcje(s).find(y => zn(y) === r); s.wyb = null; s.faza = 'gra'; return zagraj(s, x); }
    s.wyb = r.c.slice().sort(rosn); const L = opcje(s); if (L.length > 1) { s.faza = 'kotwica'; return; } s.wyb = null; zagraj(s, L[0]); },
  zaznacz(s, t) { if (s.faza === 'odrzut') return t.length === 1 && s.rece[0].includes(t[0]) ? t[0] : null; const c = t.slice().sort(rosn); return s.faza === 'gra' && c.every(k => s.rece[0].includes(k)) && rozpoznaj(c, wyp(s)).some(r => wolno(s, r)) ? { c } : null; },
  wynik(s) { const z = cel(s) - s.szl.length; return { punkty: [s.wygrana ? 0 : -z], opis: s.wygrana ? '<strong>Szczyt zdobyty</strong>' : `<strong>Odwrót</strong>: ${s.czemu === 'reka' ? '18 kart na ręce' : s.czemu === 'ruch' ? 'nie ma czego zagrać ani dobrać' : 'zabrakło kart do dobrania'}, ${ile_(s.szl.length, 'kamień milowy', 'kamienie milowe', 'kamieni milowych')} z ${cel(s)}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] === 0, tekst: m.punkty[0] === 0 ? 'Szczyt zdobyty' : `Zabrakło kamieni: ${-m.punkty[0]}` } : null,
  losuj(s, p, l) { const d = kopia(s), t = tasuj([...d.talia, ...d.zm], l); d.zm = t.splice(0, d.zm.length); d.talia = t; return d; }, rada: s => rada(s), ocena: s => [s.szl.length + (s.wygrana ? 3 : 0)],
  szybki(s, L, l) { if (s.faza === 'odrzut') return samotna(s.rece[0]); if (s.wyb) return L[0]; const r = naOko(s, l), q = r && L.find(x => x.c && x.c.join() === r.c.join()); return q || (L.includes('odpocznij') ? 'odpocznij' : L[0]); },
  tokeny: (s, r) => typeof r === 'number' ? ['k' + r] : typeof r === 'string' ? null : r.c.map(k => 'k' + k),
  etykieta(s, r) { if (r === 'odpocznij') return 'Odpocznij'; if (r === 'nic') return 'Nic nie odrzucaj'; if (typeof r === 'number') return `odrzut ${karta(r)}`; if (typeof r === 'string') { const x = opcje(s).find(y => zn(y) === r); return x ? `${ROD[x.t]}, na końcu ${karta(x.a)}: ${ileDob(s, x)}` : r; } const x = rozpoznaj(r.c, wyp(s)).find(y => wolno(s, y)); return x ? `${ROD[x.t]} ${ladnie(x)}` : r.c.map(karta).join(' '); }, opis: (s, r) => G.etykieta(s, r),
  potwierdz(s, r) { if (typeof r === 'number') return 'Odrzuć'; const L = rozpoznaj(r.c, wyp(s)).filter(x => wolno(s, x)); return L.length > 1 ? 'Zagraj, dalej wybór ostatniej karty' : `Zagraj: ${opisT(L[0])}, ${ileDob(s, L[0])}`; },
  etap: s => s.faza, bezPunktow: true, bezDziennika: true, jednostka: 'brakujące kamienie milowe (minus)', testM: 6,
  widok(s, ja, U) {
    const w = WYP[wyp(s)], h = s.rece[0].slice().sort(rosn), top = ost(s.stol), z = U.zazn.map(t => +t.slice(1)), R0 = z.length ? rozpoznaj(z, wyp(s)) : [], nie = z.length && s.faza === 'gra' && !R0.some(r => wolno(s, r));
    const tr = r => `<div class="trasa"><small>${opisT(r)}</small> ${ladnie(r)}${r.wrocila ? ' <small>(wróciła na rękę)</small>' : ''}</div>`;
    return { info: [`w talii <b>${s.talia.length}</b>`, `zmęczenie <b>${s.zm.length}</b>`, `kamienie <b>${s.szl.length}</b> z ${cel(s)}`, ...(wyp(s) === 'zwykla' ? [] : [w.n])],
      srodek: `<div class="alpy">${s.szl.length ? `<div class="opis">kamienie milowe</div>${s.szl.map(tr).join('')}` : ''}<div class="opis">${s.stol.length ? `na stole ${ile_(s.stol.length, 'trasa', 'trasy', 'tras')}, przebij ostatnią` : 'stół pusty: dowolna trasa'}</div>${top ? tr(top) : ''}${wyp(s) === 'dhaula' && s.stol.some(r => r.t === 1 && r.c.length > 1) ? '<div class="opis">trawers z dwóch kart leży ✓</div>' : ''}${s.trasa ? `<div class="opis">właśnie zagrana</div>${tr(s.trasa)}` : ''}</div>`,
      reka: s.koniec ? U.karty(h) : `<div class="karty">${h.map(k => U.kz(k)).join('')}</div>`,
      pytanie: s.koniec ? '' : s.faza === 'odrzut' ? 'Możesz odrzucić jedną kartę.' : s.wyb ? `${s.wyb.map(karta).join(' ')}: co na końcu?` : nie ? (R0.length ? (wyp(s) === 'broad' && top && R0.every(r => S(r.a) === S(top.a)) ? 'Trasa musi kończyć się innym kolorem niż poprzednia.' : 'Trasa za niska: więcej kart albo mocniejszy rodzaj.') : 'To jeszcze nie jest trasa.') : z.length ? '' : `${s.ile?.n !== undefined ? `Dobrane: ${s.ile.n}. ` : s.ile?.oboz === 'kamien' ? 'Obóz! Nowy kamień milowy. ' : s.ile?.oboz ? 'Obóz, ale trasa za słaba na kamień milowy. ' : ''}Zaznacz karty na trasę${moznaOdp(s) ? ' albo odpocznij' : ''}.` }; },
  wyjasnij(s) { const w = s ? WYP[wyp(s)] : null; return [...(w && w.o ? [`<b>${w.n}</b>, kamieni ${w.cel}: ${w.o}`] : []), `<b>Wejście</b>: co najmniej dwie kolejne karty w górę, dowolne kolory. <b>Trawers</b>: karty tej samej wartości, może być jedna. <b>Zejście</b>: co najmniej dwie karty jednego koloru w dół, mogą być dziury. As to 1, ${ranga(13)} nie łączy się z asem.`, 'Każda trasa musi być wyższa od poprzedniej: najpierw liczba kart, potem rodzaj (wejście, trawers, zejście), potem ostatnia karta.', `Potem dobierasz, zależnie od koloru ostatniej karty: ${kolor(KIER)} za każdą wyższą od niej kartę na ręce, ${kolor(0)} za każdą niższą, ${kolor(KARO)} za każde karo na ręce, ${kolor(PIK)} za każdy kolor trasy oprócz pików. Najwyżej tyle, ile zagrałeś.`, 'Pusta ręka to <b>obóz</b>: trasa zostaje kamieniem milowym, jeśli jest wyższa od poprzedniego kamienia. Stół znika, bierzesz nowe karty, do zmęczenia dochodzi jedna.', '<b>Odpoczynek</b>: stół znika, bierzesz na rękę karty zmęczenia, a z talii odkładasz nowe, o jedną więcej.', 'Wygrywasz przy ostatnim kamieniu. Przegrywasz, gdy musisz dobrać, a nie ma już ani talii, ani zmęczenia.']; },
  karty: s => [...s.rece[0], ...s.zm, ...s.talia, ...s.odl, ...s.szl.flatMap(r => r.c), ...s.stol.filter(r => !r.wrocila).flatMap(r => r.c), ...(s.trasa ? s.trasa.c : [])], talia: TALIA,
};
export default G;
