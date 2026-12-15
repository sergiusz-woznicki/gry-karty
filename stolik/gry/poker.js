// Poker o żetony: Texas Hold'em (no-limit), Omaha (pot-limit), pięciokartowy dobierany i siedmiokartowy stud (limit 2/4). Zasady: gry/wybrane/inne-poker.txt.
// Bot nie używa drzewa (bot.js): G.rada(s) daje ruch od razu. Decyzja liczona z widoku gracza (pub), nigdy z cudzych kart: równość Monte Carlo + kursy puli.
import { S, R, talia, karta, karty } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';

// ---------- układy ----------
const CNT = new Int8Array(16), SM = new Int32Array(4), SC = new Int8Array(4);
const strit = m => { if (m & 16384) m |= 2; for (let t = 14; t >= 5; t--) if (((m >> (t - 4)) & 31) === 31) return t; return 0; };
const top = (mask, n, sh) => { let v = 0; for (let r = 14; r >= 2 && n > 0; r--) if (mask >> r & 1) { v |= r << sh; sh -= 4; n--; } return v; };
/** Wartość najlepszych pięciu kart z t (1-7 kart): kategoria * 2^20 + rangi po 4 bity. 0 wysoka, 1 para, 2 dwie pary, 3 trójka, 4 strit, 5 kolor, 6 full, 7 kareta, 8 poker. */
export function ocen(t) {
  CNT.fill(0); SM.fill(0); SC.fill(0); let all = 0;
  for (let i = 0; i < t.length; i++) { const k = t[i], r = k & 15, c = k >> 4 & 7; CNT[r]++; SM[c] |= 1 << r; SC[c]++; all |= 1 << r; }
  for (let c = 0; c < 4; c++) if (SC[c] >= 5) { const sf = strit(SM[c]); return sf ? 8 << 20 | sf << 16 : 5 << 20 | top(SM[c], 5, 16); }
  let q = 0, t3 = 0, t3b = 0, p1 = 0, p2 = 0, p3 = 0;
  for (let r = 14; r >= 2; r--) { const c = CNT[r]; if (c === 4) q = r; else if (c === 3) { if (!t3) t3 = r; else if (!t3b) t3b = r; } else if (c === 2) { if (!p1) p1 = r; else if (!p2) p2 = r; else if (!p3) p3 = r; } }
  if (q) return 7 << 20 | q << 16 | top(all & ~(1 << q), 1, 12);
  if (t3 && (t3b || p1)) return 6 << 20 | t3 << 16 | Math.max(t3b, p1) << 12;
  const st = strit(all); if (st) return 4 << 20 | st << 16;
  if (t3) return 3 << 20 | t3 << 16 | top(all & ~(1 << t3), 2, 12);
  if (p2) return 2 << 20 | p1 << 16 | p2 << 12 | top(all & ~(1 << p1) & ~(1 << p2), 1, 8);
  if (p1) return 1 << 20 | p1 << 16 | top(all & ~(1 << p1), 3, 12);
  return top(all, 5, 16);
}
const PARY = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], T5 = [0, 0, 0, 0, 0];
const trojki = n => { const o = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) o.push([a, b, c]); return o; }, TROJKI = [0, 1, 2, 3, 4, 5].map(trojki);
/** Najlepsza wartość: Omaha dokładnie 2 z ręki i 3 ze stołu (-1: za mało kart na stole), reszta: najlepsze pięć ze wszystkich. */
export function sila(w, reka, stol) {
  if (w !== 'omaha') return ocen(stol.length ? reka.concat(stol) : reka); if (stol.length < 3) return -1;
  let b = -1; const T = TROJKI[stol.length];
  for (const [i, j] of PARY) for (const [x, y, z] of T) { T5[0] = reka[i]; T5[1] = reka[j]; T5[2] = stol[x]; T5[3] = stol[y]; T5[4] = stol[z]; const v = ocen(T5); if (v > b) b = v; }
  return b;
}
/** Pięć kart tworzących najlepszy układ (do pokazania). */
export function piatka(w, reka, stol) {
  let b = -1, naj = null; const probuj = c => { const v = ocen(c); if (v > b) { b = v; naj = c.slice(); } };
  if (w === 'omaha') { for (const [i, j] of PARY) for (const [x, y, z] of trojki(stol.length)) probuj([reka[i], reka[j], stol[x], stol[y], stol[z]]); }
  else { const t = stol.length ? reka.concat(stol) : reka, n = t.length; if (n <= 5) probuj(t); else { const rek = (od, c) => { if (c.length === 5) return probuj(c); for (let i = od; i < n; i++) { c.push(t[i]); rek(i + 1, c); c.pop(); } }; rek(0, []); } }
  return uloz(naj, b);
}
// kolejność do pokazania: grupy od największej, w stricie od najwyższej (wheel: 5 4 3 2 A)
function uloz(t, v) { const cat = v >> 20, c = {}; for (const k of t) c[R(k)] = (c[R(k)] || 0) + 1; const w = t.slice().sort((a, b) => (cat >= 4 && cat !== 6 && cat !== 7 ? 0 : c[R(b)] - c[R(a)]) || R(b) - R(a)); if ((cat === 4 || cat === 8) && ((v >> 16) & 15) === 5) { const a = w.find(k => R(k) === 14); return [...w.filter(k => k !== a), a]; } return w; }
const R1 = { 14: 'as', 13: 'król', 12: 'dama', 11: 'walet', 10: 'dziesiątka', 9: 'dziewiątka', 8: 'ósemka', 7: 'siódemka', 6: 'szóstka', 5: 'piątka', 4: 'czwórka', 3: 'trójka', 2: 'dwójka' };
const RM = { 14: 'asy', 13: 'króle', 12: 'damy', 11: 'walety', 10: 'dziesiątki', 9: 'dziewiątki', 8: 'ósemki', 7: 'siódemki', 6: 'szóstki', 5: 'piątki', 4: 'czwórki', 3: 'trójki', 2: 'dwójki' };
const RD = { 14: 'asów', 13: 'króli', 12: 'dam', 11: 'waletów', 10: 'dziesiątek', 9: 'dziewiątek', 8: 'ósemek', 7: 'siódemek', 6: 'szóstek', 5: 'piątek', 4: 'czwórek', 3: 'trójek', 2: 'dwójek' };
const RDO = { 14: 'asa', 13: 'króla', 12: 'damy', 11: 'waleta', 10: 'dziesiątki', 9: 'dziewiątki', 8: 'ósemki', 7: 'siódemki', 6: 'szóstki', 5: 'piątki', 4: 'czwórki', 3: 'trójki', 2: 'dwójki' };
export const KAT = ['wysoka karta', 'para', 'dwie pary', 'trójka', 'strit', 'kolor', 'full', 'kareta', 'poker'];
/** Nazwa układu po polsku z wartości ocen(). */
export function nazwa(v) {
  const c = v >> 20, a = v >> 16 & 15, b = v >> 12 & 15;
  return [`wysoka karta: ${R1[a]}`, `para ${RD[a]}`, `dwie pary: ${RM[a]} i ${RM[b]}`, `trójka ${RD[a]}`, `strit do ${RDO[a]}`, `kolor do ${RDO[a]}`, `full: ${RM[a]} i ${RM[b]}`, `kareta ${RD[a]}`, a === 14 ? 'poker królewski' : `poker do ${RDO[a]}`][c];
}

// ---------- stół ----------
const START = 200, DB = 2, MB = 1, LIMIT = 4, TALIA = talia(), NAZ = { 2: ['Ty', 'Bot'], 3: ['Ty', 'Lewy', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'], 5: ['Ty', 'Lewy', 'Górny 1', 'Górny 2', 'Prawy'] };
const WAR = { holdem: { nazwa: "Texas Hold'em", krotko: "Hold'em, no-limit", ost: 3, ile: 2 }, omaha: { nazwa: 'Omaha', krotko: 'Omaha, pot-limit', ost: 3, ile: 4 }, draw: { nazwa: 'Poker dobierany', krotko: 'dobierany, limit 2/4', ost: 1, ile: 5 }, stud: { nazwa: 'Siedmiokartowy stud', krotko: 'stud, limit 2/4', ost: 4, ile: 7 } };
const limitowy = w => w === 'draw' || w === 'stud', stol5 = w => w === 'holdem' || w === 'omaha';
const suma = t => t.reduce((a, b) => a + b, 0), pula = s => suma(s.wl);
const nast = (s, p, f) => { for (let i = 1; i <= s.n; i++) { const q = (p + i) % s.n; if (f(q)) return q; } return -1; };
const wGrze = s => Array.from({ length: s.n }, (_, p) => p).filter(p => !s.pas[p]), moga = s => wGrze(s).filter(p => !s.ai[p]);
const maly = s => limitowy(s.w) && (s.w === 'draw' ? s.ulica === 0 : s.ulica < 2) ? 2 : 4; // zakład limitowy w tej rundzie
const widoczne = (s, p) => s.w === 'stud' ? s.rece[p].filter((_, i) => i >= 2 && i <= 5) : [];
function wloz(s, p, kw) { kw = Math.min(kw, s.stos[p]); s.stos[p] -= kw; s.run[p] += kw; s.wl[p] += kw; if (!s.stos[p]) s.ai[p] = true; }
const rdz = (s, p, jawna) => { const k = s.talia.pop(); s.rece[p].push(k); return k; };

const G = {
  id: 'poker', nazwa: 'Poker', krotko: 'Poker o żetony: Hold\'em, Omaha, dobierany i stud, z podpowiedziami dla początkującego', plik: 'wybrane/inne-poker.txt', v: 1,
  dane: '2-5 os, 52k, długa, K. POK BLF.',
  wersja: 'Hold\'em no-limit, Omaha pot-limit, pięciokartowy dobierany i siedmiokartowy stud (limit 2/4, bring-in 1 uproszczony); pule poboczne; do 5 osób z botami; żetony przechodzą między rozdaniami (start 100 dużych blindów, blindy 1/2).',
  opcje: [
    { id: 'wariant', nazwa: 'Odmiana', lista: [['holdem', 'Texas Hold\'em (no-limit)'], ['omaha', 'Omaha (pot-limit)'], ['draw', 'pięciokartowy dobierany (limit)'], ['stud', 'siedmiokartowy stud (limit)']] },
    { id: 'gracze', nazwa: 'Graczy', dom: '4', lista: [['2', '2 (jeden na jednego)'], ['3', '3'], ['4', '4'], ['5', '5']] },
    { id: 'dlugosc', nazwa: 'Mecz', dom: '20', lista: [['odpadniecie', 'do odpadnięcia (najwyżej 100 rozdań)'], ['20', '20 rozdań']] },
    { id: 'nauka', nazwa: 'Nauka', dom: 'tak', lista: [['tak', 'podpowiedzi włączone'], ['nie', 'wyłączone']] },
  ],
  mecz: (o, l) => ({ n: +o.gracze, zet: Array(+o.gracze).fill(START), dealer: +o.gracze >= 4 ? +o.gracze - 3 : 0 }), // w pierwszym rozdaniu pierwszy mówisz ty (potem dealer wędruje)
  nazwy: m => NAZ[m.n],
  tytul: (m, s) => `Rozdanie ${s.nr + 1}${s.dlug === '20' ? ' z 20' : ''}`,
  rozdaj(m, l) {
    const w = m.o.wariant, n = m.n, zyje = m.zet.map(x => x > 0), t = tasuj(talia(), l), Z = v => Array(n).fill(v);
    const s = { n, w, nr: m.nr, dlug: m.o.dlugosc, nauka: m.o.nauka !== 'nie', zyje, stos: m.zet.slice(), start: m.zet.slice(), wl: Z(0), run: Z(0), pas: zyje.map(z => !z), ai: Z(false), dz: Z(false), akcja: Z(''), agr: Z(0), wym: Z(null), rece: Array.from({ length: n }, () => []), stol: [], talia: t, odrz: [], dealer: -1, sb: -1, bb: -1, bring: -1, ulica: 0, faza: 'lic', maks: 0, ostPod: DB, ile: 0, tura: 0, pauza: 0, koniec: false, res: null };
    let d = m.dealer; if (!zyje[d]) d = nast(s, d, q => zyje[q]); s.dealer = d; const zywi = zyje.map((z, p) => z ? p : -1).filter(p => p >= 0), ile = WAR[w].ile;
    if (w === 'stud') { for (const p of zywi) wloz(s, p, 1); for (const p of zywi) { rdz(s, p); rdz(s, p); } for (const p of zywi) rdz(s, p); const wy = zywi.reduce((a, b) => { const x = s.rece[a][2], y = s.rece[b][2]; return R(y) < R(x) || (R(y) === R(x) && S(y) < S(x)) ? b : a; }); s.bring = wy; s.run.fill(0); s.maks = 0; // ante liczy się do puli, nie do rundy
      s.maks = 1; wloz(s, wy, 1); s.dz[wy] = true; s.akcja[wy] = 'bring-in'; s.tura = nast(s, wy, q => !s.pas[q] && !s.ai[q]); s.ostPod = 2; }
    else { for (let i = 0; i < ile; i++) for (const p of zywi) rdz(s, p); const si = zywi.indexOf(d), sb = zywi.length === 2 ? d : zywi[(si + 1) % zywi.length], bb = zywi[(zywi.indexOf(sb) + 1) % zywi.length]; s.sb = sb; s.bb = bb; wloz(s, sb, MB); wloz(s, bb, DB); s.maks = Math.max(s.run[sb], s.run[bb]); s.tura = nast(s, bb, q => !s.pas[q] && !s.ai[q]); if (limitowy(w)) s.ostPod = 2; }
    if (!czyLicytacja(s)) koniecRundy(s); return s;
  },
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura;
    if (s.faza === 'wym') { const L = ['zostaw'], h = s.rece[p].slice().sort((a, b) => a - b); for (let m = 1; m < 32; m++) L.push({ t: 'wymien', k: h.filter((_, i) => m >> i & 1) }); return L; }
    const dosp = s.maks - s.run[p], st = s.stos[p], L = []; if (dosp > 0) L.push('pas'); L.push(dosp > 0 ? 'sprawdzam' : 'czekam');
    if (st > dosp) for (const r of podbicia(s, p)) L.push(r); return L;
  },
  graj(s, r) {
    if (s.faza === 'wym') return wymiana(s, r);
    const p = s.tura, dosp = s.maks - s.run[p]; s.dz[p] = true;
    if (r === 'pas') { s.pas[p] = true; s.akcja[p] = 'pas'; } else if (r === 'czekam') s.akcja[p] = 'czeka'; else if (r === 'sprawdzam') { wloz(s, p, dosp); s.akcja[p] = s.ai[p] ? 'all-in' : `sprawdza ${s.run[p]}`; }
    else { const do_ = r === 'ai' ? s.run[p] + s.stos[p] : +r.slice(1), inc = do_ - s.maks, otwarcie = s.maks === 0; wloz(s, p, do_ - s.run[p]);
      if (inc > 0) { if (!limitowy(s.w) && inc > s.ostPod) s.ostPod = inc; s.maks = s.run[p]; s.ile++; s.agr[p]++; for (let q = 0; q < s.n; q++) if (q !== p) s.dz[q] = false; }
      s.akcja[p] = s.ai[p] ? `all-in ${s.run[p]}` : otwarcie ? `stawia ${s.run[p]}` : `podbija do ${s.run[p]}`; }
    po(s, p);
  },
  wynik(s) {
    const N = NAZ[s.n], punkty = s.stos.map((x, p) => x - s.start[p]); if (!s.res) return { punkty, opis: '' };
    const l = [], pk = s.res.pokaz;
    if (!pk.length) l.push(`<strong>${N[s.res.pule[0].wygr[0]]} bierze pulę ${s.res.pule[0].kw}</strong>, reszta spasowała.`);
    else { for (const p of pk) { const q = s.res.reka[p]; l.push(`${N[p]}: <b>${nazwa(q.v)}</b> ${karty(q.k)}`); }
      for (const [i, x] of s.res.pule.entries()) l.push(`${i && x.kto.length === 1 ? 'Zwrot' : i ? `Pula poboczna ${i}` : 'Pula'} ${x.kw}: ${x.wygr.length > 1 ? 'dzielą ' + x.wygr.map(p => N[p]).join(' i ') : N[x.wygr[0]] + ' bierze'}`); }
    const sp = s.pas.map((z, p) => z && s.zyje[p] ? N[p] : '').filter(Boolean); if (pk.length && sp.length) l.push(`Pas: ${sp.join(', ')}`);
    l.push(`Zysk: ${punkty.map((x, p) => s.zyje[p] ? `${N[p]} ${x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(x)}` : '').filter(Boolean).join(', ')}`);
    return { punkty, opis: l.join('<br>') };
  },
  zamknij(m, s) { m.zet = s.stos.slice(); m.dealer = nast(s, s.dealer, q => m.zet[q] > 0); if (m.dealer < 0) m.dealer = 0; },
  koniecMeczu(m) {
    const inni = m.zet.slice(1).some(x => x > 0), ja = m.zet[0], N = m.n;
    if (ja <= 0) return { wygrana: false, tekst: `Odpadłeś po ${m.nr} rozdaniach` };
    if (!inni) return { wygrana: true, tekst: `Wygrałeś: wszyscy odpadli po ${m.nr} rozdaniach, masz ${ja} żetonów` };
    if (m.nr < (m.o.dlugosc === '20' ? 20 : 100)) return null;
    const naj = Math.max(...m.zet), remis = ja === naj && m.zet.filter(x => x === naj).length > 1;
    return { wygrana: remis ? null : ja === naj, tekst: `Po ${m.nr} rozdaniach: ${m.zet.join(' : ')} żetonów (start ${START})` };
  },
  losuj(s, kto, l) {
    const d = kopia(s), pula_ = d.talia.concat(d.odrz), miejsca = [];
    for (let p = 0; p < d.n; p++) if (p !== kto) d.rece[p].forEach((k, i) => { if (d.w !== 'stud' || i < 2 || i > 5) { pula_.push(k); miejsca.push([p, i]); } });
    tasuj(pula_, l); for (const [p, i] of miejsca) d.rece[p][i] = pula_.pop(); const no = d.odrz.length; d.odrz = pula_.splice(0, no); d.talia = pula_; return d;
  },
  rada: (s, l) => s.koniec ? null : decyzja(s, G.ruchy(s), l || Math.random, { sims: 0, podp: s.tura === 0 }),
  szybki: (s, L, l) => decyzja(s, L, l, { sims: 40, podp: false }),
  // ruchy: pas, czekam, sprawdzam, 'p<do ile>' (podbicie do tylu żetonów w tej rundzie), 'ai'; w dobieranym 'zostaw' i { t: 'wymien', k: karty }
  zaznacz(s, t) { if (s.faza !== 'wym' || !t.length || t.length > 5 || !t.every(k => s.rece[s.tura].includes(k))) return null; return { t: 'wymien', k: t.slice().sort((a, b) => a - b) }; },
  tokeny: (s, r) => r.t === 'wymien' ? r.k.map(k => 'k' + k) : null,
  potwierdz: (s, r) => `Wymień ${r.k.length}`,
  etykieta(s, r) {
    if (typeof r === 'object') return `Wymień ${r.k.length}`; if (r === 'zostaw') return 'Zostaw wszystkie'; if (r === 'pas') return 'Pas'; if (r === 'czekam') return 'Czekam';
    const p = s.tura, dosp = s.maks - s.run[p]; if (r === 'sprawdzam') return `Sprawdzam ${Math.min(dosp, s.stos[p])}${dosp >= s.stos[p] ? ' (all-in)' : ''}`;
    if (r === 'ai') return `All-in ${s.run[p] + s.stos[p]}`; const do_ = +r.slice(1), opis = rozmiary(s, p).get(do_);
    return `${s.maks === 0 ? 'Zakład' : 'Podbij do'} ${do_}${opis ? ` (${opis})` : ''}`;
  },
  opis(s, r) {
    if (typeof r === 'object') return `wymienia ${r.k.length}`; if (r === 'zostaw') return 'nie wymienia'; if (r === 'pas') return 'pas'; if (r === 'czekam') return 'czeka';
    const p = s.tura, dosp = s.maks - s.run[p]; if (r === 'sprawdzam') return `sprawdza ${Math.min(dosp, s.stos[p])}${dosp >= s.stos[p] ? ' (all-in)' : ''}`;
    if (r === 'ai') return `all-in ${s.run[p] + s.stos[p]}`; return `${s.maks === 0 ? 'stawia' : 'podbija do'} ${+r.slice(1)}`;
  },
  etap: s => `${s.w}${s.ulica}${s.faza}`, bezPunktow: true, jednostka: 'żetony', bezTestuSily: true, // wariancja jednej ręki jest ogromna (all-in o 200 żetonów): siłę bota sprawdza test/gra-poker.mjs na tysiącach rozdań
  karty: s => [...s.rece.flat(), ...s.stol, ...s.talia, ...s.odrz], talia: talia(),
  widok, wyjasnij,
};

// ---------- licytacja ----------
/** Opcje podbicia gracza p: lista ruchów 'p<do ile>' i 'ai' (limit: jedno, no-limit: min, ½ puli, pula, all-in; pot-limit do puli). */
function podbicia(s, p) {
  const dosp = s.maks - s.run[p], st = s.stos[p], maxDo = s.run[p] + st; if (st <= dosp) return [];
  if (limitowy(s.w)) { if (s.ile >= LIMIT) return []; const B = maly(s), cel = s.w === 'stud' && s.ulica === 0 && s.maks === 1 ? 2 : s.maks + B; return cel > maxDo ? [] : ['p' + cel]; }
  const o = rozmiary(s, p), L = [...o.keys()].filter(x => x < maxDo).sort((a, b) => a - b).map(x => 'p' + x); if (!(s.w === 'omaha' && maxDo > maxPL(s, p))) L.push('ai'); return L;
}
const maxPL = (s, p) => s.maks + pula(s) + (s.maks - s.run[p]);
/** Mapa: podbicie do ile -> opis (min, ½ puli, pula). */
function rozmiary(s, p) {
  const dosp = s.maks - s.run[p], maxDo = s.run[p] + s.stos[p], P = pula(s) + dosp, M = new Map(); let hi = maxDo; if (s.w === 'omaha') hi = Math.min(hi, maxPL(s, p));
  if (limitowy(s.w)) { const cel = s.w === 'stud' && s.ulica === 0 && s.maks === 1 ? 2 : s.maks + maly(s); M.set(cel, ''); return M; }
  const lo = Math.min(s.maks + s.ostPod, hi), c = x => Math.max(lo, Math.min(hi, x)); M.set(lo, 'min'); const pol = c(s.maks + Math.floor(P / 2)), caly = c(s.maks + P); if (!M.has(pol)) M.set(pol, '½ puli'); if (!M.has(caly)) M.set(caly, 'pula'); return M;
}
const czyLicytacja = s => { const m = moga(s); return m.length >= 2 || (m.length === 1 && s.run[m[0]] < s.maks); };
function po(s, p) {
  const zyw = wGrze(s); if (zyw.length === 1) return koniecPas(s, zyw[0]);
  const m = moga(s), gotowa = m.length === 0 || (m.length === 1 && s.run[m[0]] >= s.maks) || m.every(q => s.dz[q] && s.run[q] === s.maks);
  if (gotowa) return koniecRundy(s); s.tura = nast(s, p, q => !s.pas[q] && !s.ai[q] && !(s.dz[q] && s.run[q] === s.maks));
}
function nowaRunda(s) { s.run.fill(0); s.maks = 0; s.ile = 0; s.dz.fill(false); s.akcja.fill(''); s.ostPod = limitowy(s.w) ? 2 : DB; }
function pierwszy(s) {
  const gr = wGrze(s); if (s.w !== 'stud') return nast(s, s.dealer, q => !s.pas[q] && !s.ai[q]);
  const v = p => ocen(widoczne(s, p)), naj = Math.max(...gr.map(v)); return gr.map(p => [p, (p - s.dealer - 1 + s.n * 2) % s.n]).filter(([p]) => v(p) === naj).sort((a, b) => a[1] - b[1])[0][0]; // najlepsze odkryte karty zaczynają, remis: najbliżej lewej od rozdającego
}
function koniecRundy(s) {
  if (wGrze(s).length === 1) return koniecPas(s, wGrze(s)[0]);
  if (s.ulica >= WAR[s.w].ost) return pokaz(s);
  s.ulica++; if (!s.pas[0]) s.pauza++; s.run.fill(0); s.akcja.fill('');
  if (s.w === 'holdem' || s.w === 'omaha') for (let i = s.ulica === 1 ? 3 : 1; i > 0; i--) s.stol.push(s.talia.pop());
  else if (s.w === 'stud') for (const p of wGrze(s)) rdz(s, p);
  else { s.faza = 'wym'; s.tura = nast(s, s.dealer, q => !s.pas[q]); s.maks = 0; s.dz.fill(false); s.ile = 0; return; }
  nowaRunda(s); if (!czyLicytacja(s)) return koniecRundy(s); s.tura = pierwszy(s); if (s.ai[s.tura]) s.tura = nast(s, s.tura, q => !s.pas[q] && !s.ai[q]);
}
function wymiana(s, r) {
  const p = s.tura, k = r === 'zostaw' ? [] : r.k; s.wym[p] = k.length; s.akcja[p] = k.length ? `wymienił ${k.length}` : 'zostawił'; for (const x of k) { s.rece[p].splice(s.rece[p].indexOf(x), 1); s.odrz.push(x); } for (let i = 0; i < k.length; i++) s.rece[p].push(s.talia.pop());
  const q = nast(s, p, x => !s.pas[x] && s.wym[x] === null); if (q >= 0) { s.tura = q; return; }
  s.faza = 'lic'; s.ulica = 1; if (!s.pas[0]) s.pauza++; nowaRunda(s); s.akcja.fill(''); if (!czyLicytacja(s)) return koniecRundy(s); s.tura = nast(s, s.dealer, x => !s.pas[x] && !s.ai[x]);
}

// ---------- koniec rozdania ----------
function koniecPas(s, w) { const kw = pula(s); s.stos[w] += kw; s.res = { pule: [{ kw, kto: [w], wygr: [w] }], pokaz: [], reka: {} }; s.koniec = true; s.pauza++; }
function pokaz(s) {
  const gr = wGrze(s), reka = {}; for (const p of gr) { const v = sila(s.w, s.rece[p], s.stol); reka[p] = { v, k: piatka(s.w, s.rece[p], s.stol) }; }
  const poziomy = [...new Set(gr.map(p => s.wl[p]).filter(x => x > 0))].sort((a, b) => a - b), pule = []; let pop = 0;
  for (const lv of poziomy) { let kw = 0; for (let p = 0; p < s.n; p++) kw += Math.min(s.wl[p], lv) - Math.min(s.wl[p], pop); const kto = gr.filter(p => s.wl[p] >= lv); pule.push({ kw, kto, wygr: [] }); pop = lv; }
  if (pule.length) for (let p = 0; p < s.n; p++) if (s.pas[p] && s.wl[p] > pop) pule[pule.length - 1].kw += s.wl[p] - pop;
  for (const x of pule) { const naj = Math.max(...x.kto.map(p => reka[p].v)); x.wygr = x.kto.filter(p => reka[p].v === naj).sort((a, b) => ((a - s.dealer - 1 + s.n) % s.n) - ((b - s.dealer - 1 + s.n) % s.n)); const u = Math.floor(x.kw / x.wygr.length); let r = x.kw - u * x.wygr.length; for (const p of x.wygr) { s.stos[p] += u + (r > 0 ? 1 : 0); if (r > 0) r--; } }
  s.res = { pule: pule.filter(x => x.kw > 0), pokaz: gr, reka }; s.koniec = true; s.pauza++;
}

// ---------- widok gracza: wszystko, co bot i panel wolno wiedzieć ----------
function pub(s, ja) {
  const wid = s.rece.map((r, p) => p === ja ? r.slice() : widoczne(s, p)), ukr = s.rece.map((r, p) => p === ja ? 0 : r.length - wid[p].length);
  return { w: s.w, ja, n: s.n, moje: s.rece[ja].slice(), stol: s.stol.slice(), wid, ukr, pas: s.pas.slice(), ai: s.ai.slice(), stos: s.stos.slice(), wl: s.wl.slice(), run: s.run.slice(), maks: s.maks, ulica: s.ulica, faza: s.faza, dealer: s.dealer, sb: s.sb, bb: s.bb, agr: s.agr.slice(), wym: s.wym.slice(), ile: s.ile, ostPod: s.ostPod, pula: pula(s), zyje: s.zyje.slice() };
}
const chen = (a, b) => { let h = R(a), l = R(b); if (l > h) [h, l] = [l, h]; const pk = r => r === 14 ? 10 : r === 13 ? 8 : r === 12 ? 7 : r === 11 ? 6 : r / 2; let v = pk(h); if (h === l) return Math.max(5, v * 2); if (S(a) === S(b)) v += 2; const g = h - l - 1; v -= g === 0 ? 0 : g === 1 ? 1 : g === 2 ? 2 : g === 3 ? 4 : 5; if (g <= 1 && h < 12) v += 1; return Math.ceil(v); };
const omahaStart = h => { const r = h.map(R).sort((a, b) => b - a); let v = r[0] + r[1] + r[2] / 2 + r[3] / 4; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { if (R(h[i]) === R(h[j])) v += 8; if (S(h[i]) === S(h[j])) v += 2; } return v; };
/** Co odrzucić w dobieranym: para i lepsze zostają, cztery do koloru albo otwartego strita, inaczej najwyższa karta (lub as z królem). */
export function doWymiany(h) {
  const c = ocen(h) >> 20; if (c >= 4) return [];
  const gr = new Map(); for (const k of h) gr.set(R(k), (gr.get(R(k)) || 0) + 1);
  if (c >= 1) return h.filter(k => gr.get(R(k)) === 1);
  for (let sk = 0; sk < 4; sk++) if (h.filter(k => S(k) === sk).length === 4) return h.filter(k => S(k) !== sk);
  const mask = h.reduce((m, k) => m | 1 << R(k), 0); for (let od = 2; od <= 10; od++) if ((mask >> od & 15) === 15) return h.filter(k => R(k) < od || R(k) > od + 3);
  const w = h.slice().sort((a, b) => R(b) - R(a)), zost = R(w[0]) >= 13 && R(w[1]) >= 13 ? [w[0], w[1]] : [w[0]]; return h.filter(k => !zost.includes(k));
}
const keyOf = P => JSON.stringify([P.w, P.moje, P.stol, P.wid, P.ukr, P.pas, P.agr, P.wym, P.ulica, P.faza]);
/** Szansa wygrania (0-1) przeciw losowym rękom nie spasowanych rywali; zaw: rywale z podbiciami mają ręce zawężone do mocniejszych. */
export function szansa(P, sims, rng, zaw) {
  const w = P.w, rywale = []; for (let p = 0; p < P.n; p++) if (p !== P.ja && !P.pas[p]) rywale.push(p); if (!rywale.length) return 1;
  const znane = new Set([...P.moje, ...P.stol, ...P.wid.flat()]), deck = TALIA.filter(k => !znane.has(k)), nd = deck.length; let wygr = 0, ile = 0;
  for (let it = 0; it < sims; it++) {
    let idx = 0; const dr = () => { const j = idx + Math.floor(rng() * (nd - idx)); const x = deck[j]; deck[j] = deck[idx]; deck[idx] = x; idx++; return x; }, ma = () => nd - idx;
    let mine, vs = []; // wartości rywali
    if (stol5(w)) {
      const stol = P.stol.slice(); while (stol.length < 5) stol.push(dr()); const hs = WAR[w].ile; mine = sila(w, P.moje, stol);
      for (const p of rywale) { let h = []; for (let i = 0; i < hs; i++) h.push(dr()); const kk = zaw ? Math.min(P.agr[p], 1) : 0;
        for (let t = 0; t < kk && ma() >= hs; t++) { const c = []; for (let i = 0; i < hs; i++) c.push(dr()); const f = x => P.stol.length >= 3 ? sila(w, x, P.stol) : w === 'holdem' ? chen(x[0], x[1]) : omahaStart(x); if (f(c) > f(h)) h = c; }
        vs.push(sila(w, h, stol)); }
    } else if (w === 'draw') {
      let mh = P.moje.slice(); if (P.wym[P.ja] === null) { const z = doWymiany(mh); mh = mh.filter(k => !z.includes(k)); for (let i = 0; i < z.length; i++) mh.push(dr()); } mine = ocen(mh);
      for (const p of rywale) { const gen = () => { let h = []; for (let i = 0; i < 5; i++) h.push(dr()); const z = doWymiany(h); h = h.filter(k => !z.includes(k)); for (let i = 0; i < z.length; i++) h.push(dr()); return h; }; let h = gen(); const kk = zaw ? Math.min(P.agr[p] + (P.wym[p] === 0 ? 1 : 0), 2) : 0; for (let t = 0; t < kk && ma() >= 10; t++) { const c = gen(); if (ocen(c) > ocen(h)) h = c; } vs.push(ocen(h)); }
    } else {
      const m = P.moje.slice(); while (m.length < 7) m.push(dr()); mine = ocen(m);
      for (const p of rywale) { const h = P.wid[p].slice(); for (let i = 0; i < P.ukr[p]; i++) h.push(dr()); while (h.length < 7) h.push(dr()); vs.push(ocen(h)); }
    }
    let naj = -1, rem = 0; for (const v of vs) { if (v > naj) { naj = v; rem = 1; } else if (v === naj) rem++; }
    if (mine > naj) wygr++; else if (mine === naj) wygr += 1 / (rem + 1); ile++;
  }
  return wygr / ile;
}
const pamiec = new Map();
function szansaPanel(P) { const k = keyOf(P); if (pamiec.has(k)) return pamiec.get(k); const x = szansa(P, P.w === 'omaha' ? 160 : 260, ziarno(k), false); if (pamiec.size > 60) pamiec.clear(); pamiec.set(k, x); return x; }
function ziarno(t) { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); let a = h >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
/** Outy do koloru i strita na flopie i turnie (hold'em, Omaha): ile kart z talii poprawia układ i z jakim prawdopodobieństwem do końca. */
export function outy(P) {
  if (!stol5(P.w) || P.stol.length < 3 || P.stol.length > 4 || P.pas[P.ja]) return null;
  const znane = new Set([...P.moje, ...P.stol]), nie = TALIA.filter(k => !znane.has(k)), teraz = sila(P.w, P.moje, P.stol) >> 20; let kolor = 0, st = 0, inne = 0;
  for (const c of nie) { const k = sila(P.w, P.moje, P.stol.concat([c])) >> 20; if (k <= teraz) continue; if (k === 5 || k === 8) kolor++; else if (k === 4) st++; else if (k >= 6 && teraz < 6) inne++; }
  const o = kolor + st + inne, U = nie.length, ch = P.stol.length === 3 ? 1 - (U - o) * (U - o - 1) / (U * (U - 1)) : o / U; return { kolor, strit: st, inne, razem: o, szansa: ch };
}

// ---------- bot ----------
const TU = { mf: .22, sf: .08, mr: .005 }; // progi: mocna ręka, średnia, margines ponad kursem puli
/** Ruch bota z L: z widoku gracza (pub), bez cudzych kart. opcje: sims (0: domyślnie), podp (podpowiedź: bez blefów i losowości). */
export function decyzja(s, L, rng, opcje = {}) {
  const r = wybor(s, L, rng, opcje), ok = L.some(x => typeof x === 'object' ? JSON.stringify(x) === JSON.stringify(r) : x === r); if (ok) return r;
  return L.includes('czekam') ? 'czekam' : L.includes('sprawdzam') ? 'sprawdzam' : L[0];
}
function wybor(s, L, rng, opcje) {
  const p = s.tura, P = pub(s, p), podp = !!opcje.podp, wyb = r => L.includes(r) ? r : null;
  if (s.faza === 'wym') { const z = doWymiany(P.moje); if (!z.length) return 'zostaw'; const k = z.slice().sort((a, b) => a - b); return L.find(r => typeof r === 'object' && r.k.length === k.length && r.k.every((x, i) => x === k[i])) || 'zostaw'; }
  const dosp = s.maks - s.run[p], st = s.stos[p], pul = pula(s), aktywni = wGrze(s).length, m = aktywni - 1, potrzeba = dosp / (pul + dosp);
  const sims = opcje.sims || (s.w === 'omaha' ? 130 : 260), podb = L.filter(r => r === 'ai' || (typeof r === 'string' && r[0] === 'p' && r !== 'pas')), kw = r => r === 'ai' ? s.run[p] + st : +r.slice(1), posort = podb.slice().sort((a, b) => kw(a) - kw(b));
  const bezWyboru = () => wyb('czekam') || wyb('sprawdzam') || 'pas', dBB = st / DB;
  const wybierzRozmiar = (wagi) => { if (!posort.length) return null; const lim = posort.filter(r => r !== 'ai'), ai = posort.includes('ai') ? 'ai' : null; if (podp || !lim.length) return lim.length ? lim[Math.min(1, lim.length - 1)] : ai; const x = rng(); if (x < wagi[0]) return lim[0]; if (x < wagi[0] + wagi[1]) return lim[Math.min(1, lim.length - 1)]; return lim[lim.length - 1]; };
  const pozycja = () => { const gr = Array.from({ length: s.n }, (_, q) => q).filter(q => s.zyje[q]), k = gr.length; if (s.w === 'stud') return .5; const i = (gr.indexOf(p) - gr.indexOf(s.dealer) + k) % k; if (k === 2) return p === s.dealer ? .8 : .5; if (p === s.sb) return .25; if (p === s.bb) return .45; return i === 0 ? 1 : Math.max(0, (i - 2) / Math.max(1, k - 3)) * .9; };
  const q = pozycja(), krotko = dBB < 12;
  // holdem przed flopem: tabela startowa (Chen) z poprawką na pozycję i liczbę rywali
  if (s.w === 'holdem' && s.ulica === 0 && dosp <= 5 * DB) {
    const v = chen(P.moje[0], P.moje[1]), otw = 9 - 3.5 * q - (aktywni <= 3 ? 1.5 : 0), wzrost = dosp > DB ? 1 : 0, bylo = s.ile;
    if (krotko && v >= 8 + (aktywni > 2 ? 1 : 0) - (dBB < 7 ? 2 : 0) && posort.includes('ai')) return 'ai';
    if (v >= 11 + bylo * .8 && podb.length) { if (v >= 16 && posort.includes('ai') && !podp && rng() < .35 + bylo * .2) return 'ai'; return wybierzRozmiar([.2, .35]); }
    if (!wzrost && !bylo) { if (v >= otw && podb.length && (podp || rng() < .88)) return wybierzRozmiar([.55, .3]); if (v >= otw - 2.5 && dosp <= DB) return wyb('sprawdzam') || wyb('czekam') || 'pas'; if (dosp === 0) return wyb('czekam') || 'pas'; if (!podp && rng() < .05 && podb.length && v >= 4) return posort[0]; if (!podp && rng() < .06 && dosp <= DB) return wyb('sprawdzam'); return 'pas'; }
    const cena = dosp / DB, wymog = 8 + Math.min(4, (cena - 2) * .5) - q * 1.5 - (potrzeba < .2 ? 1 : 0); if (v >= wymog) return wyb('sprawdzam') || 'pas';
    if (!podp && v >= 6 && S(P.moje[0]) === S(P.moje[1]) && potrzeba < .2 && rng() < .3) return wyb('sprawdzam') || 'pas'; if (!podp && rng() < .03 && podb.length && v >= 6 && S(P.moje[0]) === S(P.moje[1])) return posort[0]; return dosp ? 'pas' : bezWyboru();
  }
  // reszta: równość z losowania Monte Carlo przeciw rękom rywali (zawężonym po ich podbiciach)
  const eq = szansa(P, sims, rng, true), b0 = 1 / (m + 1), mocna = b0 + (1 - b0) * TU.mf, srednia = b0 + (1 - b0) * TU.sf, outs = stol5(s.w) ? outy(P) : null, drawy = outs && (outs.kolor + outs.strit) >= 8;
  if (krotko && posort.includes('ai') && eq > Math.max(b0 * 1.5, .5)) return 'ai'; // krótki stos: all-in z dobrą ręką
  const miejscaNaPodbicie = podb.length > 0, margines = TU.mr + (dosp > pul * .6 ? .03 : 0) - (drawy ? .05 : 0);
  if (dosp === 0) { // można czekać
    if (eq >= mocna && miejscaNaPodbicie) { if (!podp && eq > .85 && rng() < .12) return 'czekam'; if (!podp && eq > .8 && posort.includes('ai') && st <= pul * 2.5 && rng() < .5) return 'ai'; return wybierzRozmiar([.25, .5]); }
    if (eq >= srednia && miejscaNaPodbicie && (podp ? false : rng() < .3)) return wybierzRozmiar([.55, .45]);
    if (!podp && miejscaNaPodbicie && m <= 2 && rng() < (drawy ? .25 : .09)) return wybierzRozmiar([.2, .6]);
    return 'czekam';
  }
  if (!podb.length || dosp >= st) return eq > potrzeba + margines || (potrzeba < .08 && eq > potrzeba) ? 'sprawdzam' : 'pas';
  if (eq >= (limitowy(s.w) ? mocna + .06 : Math.max(mocna + .12, .66)) && (podp || rng() < .6)) { if (posort.includes('ai') && !podp && (eq > .85 && rng() < .35 || st <= pul * 1.5)) return 'ai'; return wybierzRozmiar([.2, .5]); }
  if (eq > potrzeba + margines) return 'sprawdzam';
  if (!podp && rng() < .035 && m <= 2 && dosp < pul) return wybierzRozmiar([.2, .6]);
  if (!podp && potrzeba < .12 && eq > potrzeba * .8) return 'sprawdzam'; return 'pas';
}

// ---------- ekran ----------
const OPIS_RUNDY = { holdem: ['przed flopem', 'po flopie', 'po turnie', 'po river'], omaha: ['przed flopem', 'po flopie', 'po turnie', 'po river'], draw: ['przed wymianą', 'po wymianie'], stud: ['trzecia karta', 'czwarta', 'piąta', 'szósta', 'siódma'] };
const rewers = n => Array.from({ length: n }, () => '<span class="rewers kropka" style="min-width:calc(24px * var(--u));line-height:calc(32px * var(--u))"></span>').join(' ');
function widok(s, ja, U, m) {
  const N = NAZ[s.n], W = WAR[s.w], dosp = s.maks - s.run[ja], kon = s.koniec, rola = p => [p === s.dealer ? 'D' : '', p === s.sb ? 'SB' : '', p === s.bb ? 'BB' : ''].filter(Boolean).join('/');
  const status = p => !s.zyje[p] ? 'odpadł' : s.pas[p] ? 'pas' : s.ai[p] ? 'all-in' : kon ? '' : s.akcja[p] || '';
  const info = p => [`${s.stos[p]} żet.`, s.run[p] && !kon ? `zakład ${s.run[p]}` : '', status(p)].filter(Boolean).join(' · ');
  const reka = (p) => s.rece[p].slice().sort((a, b) => R(b) - R(a) || S(b) - S(a));
  const gracze = {}; for (let p = 0; p < s.n; p++) { if (p === ja) { gracze[p] = { nazwa: 'Ty', rola: rola(p), info: info(p) }; continue; }
    let k = ''; if (s.zyje[p] && !s.pas[p] && !kon) { const w = s.w === 'stud' ? widoczne(s, p) : []; k = `<div class="karty">${w.map(x => karta(x)).join(' ')}${w.length ? ' ' : ''}${rewers(s.rece[p].length - w.length)}</div>`; }
    if (kon && s.res.pokaz.includes(p)) k = `<div class="karty">${karty(s.w === 'stud' ? s.rece[p] : reka(p))}</div><div class="opis">${nazwa(s.res.reka[p].v)}</div>`;
    gracze[p] = { nazwa: N[p], rola: rola(p), info: info(p), karty: k }; }
  const SK = 'min-width:calc(34px * var(--u));min-height:calc(42px * var(--u));font-size:calc(19px * var(--u));padding:0', sl = i => s.stol[i] ? `<span class="duza" style="${SK}">${karta(s.stol[i])}</span>` : `<span class="duza" style="${SK};opacity:.3;border-style:dashed">·</span>`;
  const pul = pula(s); let srodek = kon ? '' : `<div class="opis" style="text-align:center"><b>Pula ${pul}</b>${U.gram && dosp > 0 ? ` · do sprawdzenia <b>${Math.min(dosp, s.stos[ja])}</b>` : ''}</div>`;
  if (stol5(s.w)) srodek += `<div class="karty" style="flex-wrap:nowrap;gap:calc(3px * var(--u))">${[0, 1, 2, 3, 4].map(sl).join('')}</div>`;
  if (s.w === 'draw' && !kon && s.ulica === 1) srodek += `<div class="opis" style="text-align:center">${s.faza === 'wym' ? 'Wymiana kart' : 'Po wymianie'}: ${[...Array(s.n).keys()].filter(p => !s.pas[p] && s.wym[p] !== null).map(p => `${N[p]} ${s.wym[p]}`).join(', ') || 'jeszcze nikt'}</div>`;
  const moje = s.rece[ja]; let rh = ''; const wl = s.w === 'stud' ? moje.filter((_, i) => i < 2 || i > 5) : moje.slice().sort((a, b) => R(b) - R(a) || S(b) - S(a)), wo = widoczne(s, ja);
  rh = s.w === 'stud' ? `<div class="karty">${wl.map(k => U.kz(k)).join('')}${wo.length ? '<span class="przerwa"></span>' : ''}${wo.map(k => U.kz(k)).join('')}</div>${wo.length ? '<div class="opis maly">po lewej zakryte, po prawej odkryte</div>' : ''}` : `<div class="karty">${wl.map(k => U.kz(k)).join('')}</div>`;
  if (!s.zyje[ja]) rh = '';
  rh += nauka(s, ja, U);
  const gora = [W.krotko, s.w === 'draw' || s.w === 'stud' ? 'zakłady 2/4' : 'blindy 1/2', s.faza === 'wym' ? 'wymiana kart' : OPIS_RUNDY[s.w][s.ulica]];
  const pytanie = !U.gram ? '' : s.faza === 'wym' ? 'Zaznacz karty do wymiany (do 5) i potwierdź albo zostaw wszystkie.' : dosp > 0 ? `Do sprawdzenia ${Math.min(dosp, s.stos[ja])}, w puli ${pul}.` : 'Nic do sprawdzenia: czekasz albo stawiasz.';
  if (s.n === 5) srodek += '<style>@media (orientation: portrait) and (max-width: 560px) { body.gra-poker.koniec #stol { grid-template-areas: "C C" "N M" "W E" "S S"; } }</style>';
  return { info: gora, gracze, srodek, reka: rh, pytanie, stop: kon ? '' : `${OPIS_RUNDY[s.w][s.ulica]}: nowa runda licytacji.` };
}
function nauka(s, ja, U) {
  if (!s.nauka || s.koniec || s.pas[ja] || !s.zyje[ja]) return ''; const P = pub(s, ja), l = [], dosp = s.maks - s.run[ja], pul = pula(s);
  const v = sila(s.w, P.moje, P.stol); if (v >= 0) l.push(`Twój układ teraz: <b>${nazwa(v)}</b>`);
  const eq = szansaPanel(P), pr = Math.round(eq * 100), rywali = wGrze(s).length - 1; l.push(`Szansa wygranej: <b>${pr}%</b> <small>(przeciw ${rywali === 1 ? 'losowej ręce' : rywali + ' losowym rękom'}, szacunek)</small>`);
  const koszt = Math.min(dosp, s.stos[ja]); if (koszt > 0) { const nd = Math.ceil(koszt / (pul + koszt) * 100); l.push(`Do sprawdzenia ${koszt}, w puli ${pul}: opłaca się przy ≥ <b>${nd}%</b>. ${pr >= nd ? 'Masz więcej, sprawdzenie ma sens.' : 'Masz mniej: bez dobrego dojścia lepiej spasować.'}`); } else l.push('Nic do sprawdzenia: czekanie jest za darmo.');
  const o = outy(P); if (o && o.razem) l.push(`Outy: ${[o.kolor ? `do koloru ${o.kolor}` : '', o.strit ? `do stritu ${o.strit}` : '', o.inne ? `do fulla lub karety ${o.inne}` : ''].filter(Boolean).join(', ')} (razem ${o.razem}, ok. ${Math.round(o.szansa * 100)}% do końca rozdania)`);
  return `<div class="opis" style="text-align:left;border:1.5px solid var(--linia);border-radius:6px;padding:calc(4px * var(--u)) calc(8px * var(--u));margin-top:calc(5px * var(--u))">${l.join('<br>')}</div>`;
}
function wyjasnij(s, ja) {
  const l = ['Poker o żetony, bez pieniędzy. Celem jest wziąć pulę: ostatnim niespasowanym albo najlepszym układem na końcu.', 'Układy od najsilniejszego: poker (strit w kolorze), kareta, full, kolor, strit, trójka, dwie pary, para, wysoka karta.',
    'Blindy (SB, BB) to wymuszone zakłady przed rozdaniem; D to rozdający. Pas (fold) oddaje rozdanie, czekanie (check) nic nie kosztuje, sprawdzenie (call) wyrównuje zakład, podbicie (raise) podnosi go. All-in to wszystkie żetony.'];
  if (s.w === 'omaha') l.push('Omaha: cztery karty w ręce, układ musi mieć dokładnie 2 z ręki i 3 ze stołu. Podbicie najwyżej do wielkości puli (pot-limit).');
  if (s.w === 'draw') l.push('Dobierany: pięć kart w ręce, po pierwszej licytacji wymieniasz do pięciu kart (zaznacz i potwierdź). Zakłady: 2 przed wymianą, 4 po, najwyżej 4 podbicia na rundę.');
  if (s.w === 'stud') l.push('Stud: siedem kart, trzy zakryte i cztery odkryte, bez kart wspólnych. Zaczyna ten, kto ma najlepsze odkryte karty; na początku wymuszony zakład 1 (bring-in) stawia gracz z najniższą odkrytą kartą. Zakłady 2 na trzech pierwszych kartach, potem 4.');
  if (s.w === 'holdem') l.push('Hold\'em: dwie karty w ręce i pięć wspólnych na stole (flop 3, turn 1, river 1); układ to najlepsze pięć z siedmiu. Podbić można dowolnie (no-limit), co najmniej o ostatnie podbicie.');
  l.push('Szansa wygranej to szacunek (losowanie kart rywali). Pot odds: ile musisz dołożyć do puli po dołożeniu; sprawdzenie opłaca się, gdy twoja szansa jest wyższa. Outy to karty, które poprawią twój układ.');
  return l;
}
export default G;
