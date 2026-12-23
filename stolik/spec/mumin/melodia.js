// Melodia Włóczykija (Muminki, obie talie): koop taktyczny na planszy z kart. Ręce z talii roślinnej, plansza i zagrożenia z fioletowej.
// Zasady: gry/spec-coop-klimat/coop-klimat-muminki-melodia.txt, silnik i bot według sim/melodia.js (decyzje gracza są prawdziwymi ruchami, nie automatem).
import { S, R, K, karta, usun, ZNAK } from '../../wspolne/karty.js'; import { tasuj, los as ziarno } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js';
const IMIE = ['Mała Mi', 'Muminek', 'Panna Migotka', 'Tatuś'], SKR = ['Mi', 'Mu', 'Mg', 'Ta'], KOLEJ = [1, 0, 2, 3], FAV = [3, 2, 1, 0], FIGR = [14, 13, 12, 11], ZAG = ['gąszcz', 'iskra', 'smutek', 'chłód'], ZAGB = ['gąszcz', 'iskrę', 'smutek', 'chłód'], W = 3;
const IDX = r => [4, 6, 8, 10].includes(r) ? 0 : [2, 7].includes(r) ? 1 : [3, 9].includes(r) ? 2 : 3;
const reka0 = (c, ile) => { const h = []; for (let r = 2; r <= 10; r++) h.push(K(FAV[(c + IDX(r)) % 4], r)); for (let i = 0; i < ile; i++) h.push(K(FAV[(c + i) % 4], FIGR[c])); return h; };
const fig = k => R(k) >= 11, nv = k => fig(k) ? 15 : R(k), krokNr = k => fig(k) ? 1 : R(k);
const TEKST_WSTEP = 'Włóczykij wrócił wiosną, jak zawsze, ale bez piosenki. Miał ją jeszcze w górach, mówił, w kapeluszu. Potem wiał wiatr. „Nic nie szkodzi”, powiedział i przez trzy dni nie grał na niczym. Czwartego dnia Muminek spakował plecak.';
const TEKST_KONIEC = 'Włóczykij słuchał, jak mu ją nucicie, każdy swój kawałek i każdy trochę fałszywie. „To nie ta”, powiedział w końcu. „Ta jest lepsza”. Zagrał ją tego samego wieczoru, całą. Przy ostatnich taktach zrobiło się chłodno, za krzakiem bzu ktoś stał. Włóczykij udał, że nie widzi, i zagrał koniec dwa razy.';
// rzędy zakryte, liczby lo-hi, kolory, znaleziska (2 / 3 / 4 osoby), zmierzch, figury na ręce, cel ('gora': wszyscy w ostatnim rzędzie, 'start': wszyscy w rzędzie startu), Buka
const SC = [null,
  { n: 'Las', r: 3, lo: 2, hi: 6, kol: [0, 1, 2, 3], zn: [2, 3, 3], zm: 5, fig: 1, cel: 'gora', buka: 0, opis: 'Zbierzcie wszystkie znaleziska i stańcie razem w ostatnim rzędzie.', tekst: 'Pierwsze nuty leżały na mchu i wyglądały jak żuczki. Mała Mi schowała jedną do kieszeni. Przez całą drogę w kieszeni coś gwizdało.' },
  { n: 'Dom, w którym nikt nie mieszka', r: 3, lo: 2, hi: 9, kol: [2, 3], zn: [2, 3, 3], zm: 8, fig: 1, cel: 'start', buka: 0, opis: 'Zbierzcie znaleziska i wróćcie na start.', tekst: 'W pustym domu jest zawsze za dużo rzeczy, o których nikt nie myśli. Kiedy się o nich pomyśli, przestają chodzić za człowiekiem. Nuty leżały w szufladzie na łyżki.' },
  { n: 'Wydmy Hatifnatów', r: 3, lo: 2, hi: 9, kol: [0, 1], zn: [2, 3, 3], zm: 7, fig: 2, cel: 'start', buka: 0, opis: 'Zbierzcie znaleziska i wróćcie na start.', tekst: 'Nikt nie wie, czego chcą Hatifnatowie, ale na pewno nie chcieli tych nut. Oddawali je po jednej, z trzaskiem.' },
  { n: 'Grań', r: 4, lo: 2, hi: 8, kol: [0, 1, 2, 3], zn: [2, 3, 4], zm: 10, fig: 2, cel: 'start', buka: 0, opis: 'Zbierzcie znaleziska i wróćcie na start.', tekst: 'Na górze mieszkał Paszczak, który kolekcjonował cisze. Miał ich osiemdziesiąt dwie. Wasze nuty trzymał osobno, bo psuły zbiór.' },
  { n: 'Zamarznięte jezioro', r: 4, lo: 2, hi: 9, kol: [0, 1, 2, 3], zn: [3, 3, 4], zm: 7, fig: 3, cel: 'gora', buka: 1, opis: 'Zbierzcie znaleziska i stańcie razem w ostatnim rzędzie. Jest Buka.', tekst: 'Najwyższe dźwięki zamarzły w lodzie. Trzeba było na nie chuchać, każde z innej strony.' },
  { n: 'Kamień pod gwiazdami', r: 4, lo: 2, hi: 10, kol: [0, 1, 2, 3], zn: [2, 3, 4], zm: 9, fig: 4, cel: 'start', buka: 1, opis: 'Zbierzcie znaleziska i wróćcie na start. Jest Buka.', tekst: 'Brakowało już tylko końca piosenki. Miała go Buka. Nie ukradła go, po prostu usiadła obok i zapamiętała, bo nikt nigdy nie grał tak blisko.' }];
const ZRODLA = { cios: 'po ciosie', strata: 'po stracie karty', buka: 'po spotkaniu z Buką', smutek: 'po smutku', odpoczynek: 'po odpoczynku' };
const POZ = { n: '', l: 'łatwiej: zmierzch +2', o: 'łatwiej: ręce odkryte', t: 'trudniej: zmierzch -1' };
// --- plansza ---
const X = (s, i) => i % W, Y = (s, i) => Math.floor(i / W), dist = (s, a, b) => Math.abs(X(s, a) - X(s, b)) + Math.abs(Y(s, a) - Y(s, b)), lin = (s, a, b) => X(s, a) === X(s, b) || Y(s, a) === Y(s, b);
const nb = (s, i) => { const r = [], x = X(s, i), y = Y(s, i); if (x) r.push(i - 1); if (x < W - 1) r.push(i + 1); if (y) r.push(i - W); if (y < s.L - 1) r.push(i + W); return r; };
const polenazwa = (s, i) => `${'ABC'[X(s, i)]}${Y(s, i)}`, zk = (su, n) => `<span class="k${su}">${n}${ZNAK[su]}</span>`, zn = t => `${ZAG[t.s]} ${zk(t.s, t.n)}`;
const Z = (s, f) => { if (!s.sim) s.zd.push((s.etap === 'liczba' && s.sn > 0 ? `(${s.sn}) ` : '') + f()); }, im = (s, p) => IMIE[s.P[p].c];
const zywi = s => s.P.filter(p => !p.out), nazwaP = (s, i) => `${im(s, i)} (${SKR[s.P[i].c]})`;
function reveal(s, i, p) { // stajesz na polu: odkryj je i cztery sąsiednie; Panna Migotka także pola o dwa dalej w linii prostej
  const L = [i, ...nb(s, i)]; if (p && p.c === 2) for (let j = 0; j < W * s.L; j++) if (dist(s, i, j) === 2 && lin(s, i, j)) L.push(j);
  for (const j of L) { const h = s.hid[j]; if (h && !h.seen && !h.u) { if (h.t !== undefined) { s.hid[j] = null; const t = { id: ++s.tid, s: S(h.t), n: R(h.t), pos: j, hit: 0 }; s.thr.push(t); Z(s, () => `odkryte pole ${polenazwa(s, j)}: ${zn(t)}`); } else { s.hid[j] = { item: 1, seen: 1 }; Z(s, () => `odkryte pole ${polenazwa(s, j)}: znalezisko`); } } }
}
const zablok = (s, p, i) => p.c !== 0 && s.thr.some(t => t.s === 0 && t.pos === i);
function dojscia(s, p, k, od) { const s0 = od === undefined ? p.pos : od, D = { [s0]: 0 }; let fr = [s0]; for (let d = 1; d <= k; d++) { const nx = []; for (const i of fr) for (const j of nb(s, i)) if (D[j] === undefined && !zablok(s, p, j)) { D[j] = d; nx.push(j); } fr = nx; } return Object.keys(D).map(Number); }
const najgorsza = L => { let b = 0; for (let i = 1; i < L.length; i++) if (R(L[i]) < R(L[b])) b = i; return L.splice(b, 1)[0]; };
const platne = (p, n) => p.hand.length >= 2 ? p.hand.filter(k => !fig(k) && R(k) >= n) : []; // karty, którymi da się zapłacić cios (figury nie płacą)
function won(s) { const Pl = zywi(s); if (!Pl.length || s.items < s.need) return false; return s.o.cel === 'gora' ? Pl.every(p => Y(s, p.pos) === s.L - 1) : Pl.every(p => Y(s, p.pos) === 0); }
function koniec(s, ok, powod) { s.koniec = true; s.wygrana = ok; s.powod = powod; }
function uderz(s, t, n) { if (n >= t.n || t.hit) { s.thr.splice(s.thr.indexOf(t), 1); s.kills++; s.zab.push(K(t.s, t.n)); return true; } t.hit = 1; return false; } // znika (true) albo obrócone (false)
function pick(ts, n) { let b = null, bv = -1; for (const t of ts) { const v = (t.hit || n >= t.n ? 10 : 3) + t.n + (t.s === 0 ? -4 : t.s === 2 ? -2 : 0); if (v > bv) { bv = v; b = t; } } return b; }
const celeCzynu = (s, p, c) => { const su = S(c), a = p.pos; if (su === 3) return s.thr.filter(t => dist(s, t.pos, a) <= 1); if (su === 1) return s.thr.filter(t => lin(s, t.pos, a) && (dist(s, t.pos, a) === 2 || (fig(c) && dist(s, t.pos, a) === 1))); return []; };
const celeSerca = (s, i, c) => s.P.filter(q => !q.out && dist(s, q.pos, s.P[i].pos) <= 1).flatMap(q => q.disc.filter(k => fig(c) || R(k) < R(c)));
// --- silnik: run() przesuwa grę, aż trzeba coś zdecydować; decyzja gracza albo bota to s.faza + ruchy(s) + zrob(s, ruch) ---
function nowaRunda(s) { s.P.forEach(p => { p.plan = null; p.mowa = ''; p.stol = []; }); s.ord = [...s.P.keys()].filter(i => !s.hum[i]).concat([...s.P.keys()].filter(i => s.hum[i])); s.oi = 0; s.etap = 'plany'; }
function run(s) {
  for (let g = 0; g < 20000; g++) {
    if (s.koniec || s.etap === 'fin') return;
    if (s.faza) { if (s.auto) { zrob0(s, decyzja(s)); continue; } const L = ruchyS(s); if (L.length === 1 && !['start', 'plan', 'plan1', 'plan2'].includes(s.faza)) { const o = opisD0(s, L[0]); if (o) Z(s, () => `${im(s, s.tura)}: ${o}`); zrob0(s, L[0]); continue; } return; }
    if (s.pend.length) { zadanie(s); continue; }
    const e = s.etap;
    if (e === 'start') { const p = s.P.findIndex(q => q.pos < 0); if (p < 0) { nowaRunda(s); continue; } s.faza = 'start'; s.tura = p; continue; }
    if (e === 'plany') { while (s.oi < s.ord.length && s.P[s.ord[s.oi]].plan) s.oi++; if (s.oi < s.ord.length) { const p = s.ord[s.oi]; s.tura = p; s.faza = s.hum[p] ? 'plan1' : 'plan'; continue; } odkryj(s); continue; }
    if (e === 'liczba') { liczba(s); continue; }
    if (e === 'koniecR') { koniecRundy(s); continue; }
    throw new Error('etap ' + e);
  }
  throw new Error('run: pętla');
}
function odkryj(s) { // wszystkie plany wybrane: odkryte karty na stół, odpoczynki, potem odliczanie 1-10
  const L = []; s.P.forEach((p, i) => { const pl = p.plan; if (!pl || pl.idle) return; if (pl.rest) { if (!s.sim) L.push(`${im(s, i)}: odpoczynek`); s.pend.push({ t: 'odp', p: i }); return; } usun(p.hand, pl.k); usun(p.hand, pl.c); p.stol = [pl.k, pl.c]; if (!s.sim) L.push(`${im(s, i)}: krok ${karta(pl.k)}${fig(pl.k) ? ' (liczy się jako 1)' : ''}, czyn ${karta(pl.c)}`); });
  if (!s.sim) { s.zd.push(`Odkryte karty, runda ${s.rd}: ${L.join(' · ')}`); s.pauza++; }
  s.etap = 'liczba'; s.sn = 0; s.st = 'start'; s.ai = 0; s.tact = 0;
}
function liczba(s) {
  if (s.st === 'start') { s.sn = 1; s.st = 'g'; s.ai = 0; return; }
  if (s.st === 'g') {
    if (s.ai < s.n) { const p = s.P[s.ai], pl = p.plan; if (!p.out && pl && !pl.rest && !pl.idle && !pl.zr && krokNr(pl.k) === s.sn) { s.faza = 'krok'; s.tura = s.ai; s.ctx = {}; return; } s.ai++; return; }
    s.ai = 0; if (won(s)) { Z(s, () => `Znaleziska zebrane, cel osiągnięty`); return koniec(s, true, 'cel osiągnięty'); }
    s.st = 'z'; s.snap = s.thr.filter(t => t.n === s.sn).map(t => t.id); s.ti = 0; s.tz = null; return;
  }
  if (s.ti < s.snap.length) return zagrozenie(s);
  if (s.tact && !s.sim) { s.pauza++; } s.tact = 0; s.sn++; if (s.sn > 10) { s.etap = 'koniecR'; s.kr = 0; return; } s.st = 'g'; s.ai = 0;
}
function zagrozenie(s) { // zagrożenie o bieżącej liczbie działa; remis (kilku najbliższych albo dwa równe pola) rozstrzyga gracz 0
  const t = s.thr.find(x => x.id === s.snap[s.ti]), Pl = zywi(s); if (!t || !Pl.length || t.s === 0) { s.ti++; return; }
  if (t.s === 1) { s.ti++; s.tact = 1; const cele = s.P.map((p, i) => i).filter(i => !s.P[i].out && dist(s, s.P[i].pos, t.pos) <= 2 && lin(s, s.P[i].pos, t.pos)); Z(s, () => `${zn(t)} na polu ${polenazwa(s, t.pos)} uderza${cele.length ? ': ' + cele.map(i => im(s, i)).join(', ') : ' w nikogo'}`); for (const i of cele) s.pend.push({ t: 'cios', p: i, n: t.n }); return; }
  const tz = s.tz || (s.tz = { id: t.id }); let naj = 99; for (const p of Pl) naj = Math.min(naj, dist(s, p.pos, t.pos)); const Q = s.P.map((p, i) => i).filter(i => !s.P[i].out && dist(s, s.P[i].pos, t.pos) === naj);
  if (tz.q === undefined) { if (Q.length > 1) { s.faza = 'remis'; s.tura = 0; s.ctx = { opc: Q, t: t.id }; return; } tz.q = Q[0]; }
  const q = s.P[tz.q]; if (dist(s, q.pos, t.pos) > 1 && tz.cel === undefined) { const d = dist(s, q.pos, t.pos), C = nb(s, t.pos).filter(j => dist(s, q.pos, j) < d); if (C.length > 1) { s.faza = 'remisp'; s.tura = 0; s.ctx = { opc: C, t: t.id }; return; } tz.cel = C[0]; }
  if (tz.cel !== undefined) { Z(s, () => `${zn(t)} idzie z ${polenazwa(s, t.pos)} na ${polenazwa(s, tz.cel)} do ${im(s, tz.q)}`); t.pos = tz.cel; }
  s.tact = 1; s.ti++; s.tz = null;
  if (dist(s, q.pos, t.pos) <= 1) { if (t.s === 3) { Z(s, () => `${zn(t)} uderza: ${im(s, tz.q)}`); s.pend.push({ t: 'cios', p: tz.q, n: t.n }); } else { Z(s, () => `${zn(t)} dopada ${im(s, tz.q)}: odkłada kartę z ręki`); s.pend.push({ t: 'smutek', p: tz.q }); } }
  else Z(s, () => `${zn(t)} jeszcze nie dosięga`);
}
function zadanie(s) { // zadania z kolejki s.pend: cios (zasłonięcie, zapłata albo strata), strata, smutek, odpoczynek, Tatuś
  const z = s.pend[0], p = s.P[z.p];
  if (z.t === 'cios') { if (!z.z) { z.z = 1; const m = s.P.findIndex((q, i) => q.c === 1 && i !== z.p && !q.out && dist(s, q.pos, p.pos) <= 1); if (m >= 0) { s.faza = 'zaslon'; s.tura = m; s.ctx = { v: z.p, n: z.n }; return; } } if (!platne(p, z.n).length) { z.t = 'strata'; z.zr = 'cios'; return; } s.faza = 'cios'; s.tura = z.p; s.ctx = { n: z.n }; return; }
  if (z.t === 'strata') { if (!p.hand.length && !p.disc.length) { p.out = 1; s.pend.shift(); return; } s.faza = 'strata'; s.tura = z.p; s.ctx = { zr: z.zr }; return; }
  if (z.t === 'smutek') { if (!p.hand.length) { s.pend.shift(); return; } s.faza = 'smutek'; s.tura = z.p; s.ctx = {}; return; }
  if (z.t === 'odp') { if (!z.s) { z.s = 1; p.hand.push(...p.disc); p.disc = []; } if (!p.hand.length) { s.pend.shift(); return; } s.faza = 'odp'; s.tura = z.p; s.ctx = {}; return; }
  if (z.t === 'tatus') { if (!p.disc.length) { s.pend.shift(); return; } s.faza = 'tatus'; s.tura = z.p; s.ctx = {}; return; }
  throw new Error('zadanie ' + z.t);
}
function koniecRundy(s) {
  if (s.kr === 0) { // karty z tej rundy na zużyte, figury poza grą; nowe zagrożenie ze zmierzchu
    for (const p of s.P) { for (const k of p.stol) { if (fig(k)) p.lost.push(k); else p.disc.push(k); } p.stol = []; }
    if (!s.sim && s.pool.length) { const c = s.pool.pop(), t = { id: ++s.tid, s: S(c), n: R(c), pos: W * (s.L - 1), hit: 0 }; s.thr.push(t); Z(s, () => `Zmierzch: nowe zagrożenie ${zn(t)} na polu ${polenazwa(s, t.pos)}`); }
    s.kr = 1; return;
  }
  if (s.kr === 1) { // Buka idzie do najbliższego, kto jest z nią na polu, traci kartę
    const Pl = zywi(s); if (s.buka < 0 || !Pl.length) { s.kr = 2; return; } const b = s.bk || (s.bk = {}); let naj = 99; for (const p of Pl) naj = Math.min(naj, dist(s, p.pos, s.buka)); const Q = s.P.map((p, i) => i).filter(i => !s.P[i].out && dist(s, s.P[i].pos, s.buka) === naj);
    if (b.q === undefined) { if (Q.length > 1) { s.faza = 'remis'; s.tura = 0; s.ctx = { opc: Q, buka: 1 }; return; } b.q = Q[0]; }
    const q = s.P[b.q]; if (dist(s, q.pos, s.buka) > 0 && b.cel === undefined) { const d = dist(s, q.pos, s.buka), C = nb(s, s.buka).filter(j => dist(s, q.pos, j) < d); if (C.length > 1) { s.faza = 'remisp'; s.tura = 0; s.ctx = { opc: C, buka: 1 }; return; } b.cel = C[0]; }
    if (b.cel !== undefined) { Z(s, () => `Buka idzie z ${polenazwa(s, s.buka)} na ${polenazwa(s, b.cel)} do ${im(s, b.q)}`); s.buka = b.cel; } else Z(s, () => `Buka stoi na polu ${polenazwa(s, s.buka)}`);
    s.bk = null; s.kr = 2; for (let i = 0; i < s.n; i++) if (!s.P[i].out && s.P[i].pos === s.buka) { Z(s, () => `Buka jest z ${im(s, i)}: traci kartę na zawsze`); s.pend.push({ t: 'strata', p: i, zr: 'buka' }); } return;
  }
  for (const p of s.P) if (!p.out && p.hand.length + p.disc.length < 2) p.out = 1;
  if (s.sim) { s.etap = 'fin'; return; }
  const sp = s.P.findIndex(p => p.out); if (sp >= 0) return koniec(s, false, `${im(s, sp)} zasypia w śniegu (${ZRODLA[s.P[sp].zr] || 'ma mniej niż dwie karty'}): ma mniej niż dwie karty, wszyscy ją niosą do domu`);
  if (s.rd >= s.zm) return koniec(s, false, 'zmierzch się skończył, a celu nie ma');
  s.rd++; s.pauza++; nowaRunda(s);
}
const ruchyCzynu = (s, i) => {
  const p = s.P[i], c = p.plan.c, su = S(c), L = [], h = s.hid[p.pos]; if (h && h.item) L.push('Podnieś znalezisko');
  if (su === 3 || su === 1) { const ts = celeCzynu(s, p, c); if (fig(c)) { if (ts.length) L.push('Przegoń wszystkie'); } else for (const t of ts) L.push({ a: 'cel', z: t.id }); }
  else if (su === 2) { if (s.ctx.ser > 0) L.push('Dość'); for (const k of new Set(celeSerca(s, i, c))) L.push({ a: 'serce', k }); }
  else for (const j of dojscia(s, p, fig(c) ? 3 : 2)) if (j !== p.pos) L.push({ a: 'droga', i: j });
  if (!(s.ctx.ser > 0)) L.push('Nic'); return L;
};
function ruchyS(s) {
  const i = s.tura, p = s.P[i], f = s.faza;
  switch (f) {
    case 'start': return [...Array(W).keys()].map(c => ({ a: 'start', i: c }));
    case 'plan': { const L = []; for (const k of p.hand) for (const c of p.hand) if (k !== c) L.push({ a: 'plan', k, c }); if (p.disc.length) L.push({ a: 'odpoczynek' }); return L; }
    case 'plan1': return [...(p.hand.length >= 2 ? p.hand : []), ...(p.disc.length ? ['Odpoczynek'] : [])];
    case 'plan2': return p.hand.filter(k => k !== p.plan.k);
    case 'krok': return ['Stój', ...dojscia(s, p, 1).filter(j => j !== p.pos).map(j => ({ a: 'idz', i: j }))];
    case 'czyn': return ruchyCzynu(s, i);
    case 'zaslon': return ['Zasłaniam', 'Nie zasłaniam'];
    case 'cios': return [...platne(p, s.ctx.n), 'Strać kartę na zawsze'];
    case 'strata': return [...p.hand, ...p.disc].map(k => ({ a: 'strata', k }));
    case 'smutek': case 'odp': return p.hand.slice();
    case 'tatus': return p.disc.slice();
    case 'remis': return s.ctx.opc.map(q => ({ a: 'remis', q }));
    case 'remisp': return s.ctx.opc.map(c => ({ a: 'remisp', i: c }));
  }
  return [];
}
function przesun(s, i, c) { const p = s.P[i]; p.pos = c; reveal(s, c, p); }
function mowaTekst(s, i, a) { // co wolno powiedzieć: szybkość i zamiar, nigdy liczby
  const p = s.P[i]; if (a.rest) return 'odpoczywam'; const sz = krokNr(a.k) <= 3 ? 'szybko' : krokNr(a.k) <= 7 ? 'średnio' : 'późno', pos = a.mv !== undefined ? a.mv : p.pos, su = S(a.c), q = kopia(p), zam = []; q.pos = pos;
  const it = j => s.hid[j] && s.hid[j].item && s.hid[j].seen;
  if (it(pos)) zam.push(pos === p.pos ? 'podniosę znalezisko' : 'idę po znalezisko');
  else if (su === 3 || su === 1) { const ts = celeCzynu(s, q, a.c); if (fig(a.c)) { if (ts.length) zam.push('przegonię wszystko wokół'); } else { const t = pick(ts, R(a.c)); if (t) zam.push(`przegonię ${ZAGB[t.s]}`); } }
  else if (su === 2) { if (celeSerca(s, i, a.c).length || s.P.some((x, j) => j !== i && dist(s, x.pos, pos) <= 1 && x.disc.some(k => fig(a.c) || R(k) < R(a.c)))) zam.push('oddam komuś kartę'); }
  else if (a.tg !== undefined && a.tg !== pos) zam.push(it(a.tg) ? 'idę po znalezisko' : Y(s, a.tg) > Y(s, pos) ? 'idę naprzód' : Y(s, a.tg) < Y(s, pos) ? 'wracam' : 'idę bokiem');
  if (!zam.length && a.mv !== undefined && a.mv !== p.pos) zam.push(it(a.mv) ? 'idę po znalezisko' : Y(s, a.mv) > Y(s, p.pos) ? 'idę naprzód' : Y(s, a.mv) < Y(s, p.pos) ? 'wracam' : 'idę bokiem');
  return [sz, ...zam].join(', ');
}
function zrob(s, r) { zrob0(s, r); run(s); }
function zrob0(s, r) { // zastosuj decyzję r w bieżącej fazie (opis decyzji: opisD, skutki uboczne do s.zd)
  const i = s.tura, p = s.P[i], f = s.faza; s.faza = null;
  if (f === 'start') przesun(s, i, r.i);
  else if (f === 'plan') { p.plan = r.a === 'plan' ? { k: r.k, c: r.c, mv: r.mv, tg: r.tg } : { rest: 1 }; p.mowa = mowaTekst(s, i, r.a === 'plan' ? r : { rest: 1 }); }
  else if (f === 'plan1') { if (r === 'Odpoczynek') p.plan = { rest: 1 }; else { p.plan = { k: r, c: null }; s.faza = 'plan2'; } }
  else if (f === 'plan2') p.plan.c = r;
  else if (f === 'krok') { if (r !== 'Stój') przesun(s, i, r.i); s.faza = 'czyn'; s.ctx = {}; }
  else if (f === 'czyn') czyn(s, i, r);
  else if (f === 'zaslon') { if (r === 'Zasłaniam') s.pend[0].p = i; }
  else if (f === 'cios') { const z = s.pend[0]; if (typeof r === 'number') { usun(p.hand, r); p.disc.push(r); p.zr = 'cios'; s.pend.shift(); } else { z.t = 'strata'; z.zr = 'cios'; } }
  else if (f === 'strata') { const k = r.k; if (p.hand.includes(k)) usun(p.hand, k); else usun(p.disc, k); p.lost.push(k); p.zr = s.pend[0].zr || 'strata'; s.pend.shift(); }
  else if (f === 'smutek') { usun(p.hand, r); p.disc.push(r); p.zr = 'smutek'; s.pend.shift(); }
  else if (f === 'odp') { usun(p.hand, r); p.lost.push(r); p.zr = 'odpoczynek'; s.pend.shift(); if (p.c === 3) { const L = []; s.P.forEach((q, j) => { if (j !== i && !q.out && q.pos === p.pos && q.disc.length) L.push({ t: 'tatus', p: j }); }); s.pend.unshift(...L); } }
  else if (f === 'tatus') { usun(p.disc, r); p.hand.push(r); s.pend.shift(); }
  else if (f === 'remis') { if (s.ctx.buka) s.bk = { q: r.q }; else s.tz.q = r.q; }
  else if (f === 'remisp') { if (s.ctx.buka) s.bk.cel = r.i; else s.tz.cel = r.i; }
}
function czyn(s, i, r) {
  const p = s.P[i], c = p.plan.c, n = nv(c), gotowe = () => { p.plan.zr = 1; s.faza = null; };
  if (r === 'Nic' || r === 'Dość') return gotowe();
  if (r === 'Podnieś znalezisko') { s.hid[p.pos] = null; s.items++; return gotowe(); }
  if (r === 'Przegoń wszystkie') { for (const t of celeCzynu(s, p, c)) uderz(s, t, 99); return gotowe(); }
  if (r.a === 'cel') { uderz(s, s.thr.find(x => x.id === r.z), n); return gotowe(); }
  if (r.a === 'droga') { przesun(s, i, r.i); return gotowe(); }
  if (r.a === 'serce') { const q = s.P.find(x => x.disc.includes(r.k)); usun(q.disc, r.k); q.hand.push(r.k); s.ctx.ser = (s.ctx.ser === undefined ? (fig(c) ? 3 : 1) : s.ctx.ser) - 1; if (s.ctx.ser > 0 && celeSerca(s, i, c).length) { s.faza = 'czyn'; return; } return gotowe(); }
  throw new Error('czyn ' + JSON.stringify(r));
}
function opisD(s, r) { const o = opisD0(s, r); return o && s.etap === 'liczba' && s.sn > 0 && ['krok', 'czyn', 'zaslon', 'cios', 'strata', 'smutek', 'remis', 'remisp'].includes(s.faza) ? `(${s.sn}) ${o}` : o; }
function opisD0(s, r) { // jedno zdanie o decyzji r w bieżącej fazie (przed jej zastosowaniem), bez ukrytych kart
  const f = s.faza, i = s.tura, p = s.P[i];
  switch (f) {
    case 'start': return `staje na starcie (${polenazwa(s, r.i)})`;
    case 'plan': return r.a === 'plan' ? mowaTekst(s, i, r) : 'odpoczywam';
    case 'krok': return r === 'Stój' ? 'stoi w miejscu' : `idzie na ${polenazwa(s, r.i)}`;
    case 'czyn': { const c = p.plan.c; if (r === 'Nic') return `czyn ${karta(c)}: nic nie robi`; if (r === 'Dość') return 'kończy branie kart'; if (r === 'Podnieś znalezisko') return `podnosi znalezisko (${s.items + 1} z ${s.need})`; if (r === 'Przegoń wszystkie') return `figura ${karta(c)} przegania: ${celeCzynu(s, p, c).map(zn).join(', ')}`;
      if (r.a === 'cel') { const t = s.thr.find(x => x.id === r.z); return `${karta(c)} ${t.hit || nv(c) >= t.n ? 'przegania' : 'obraca bokiem'}: ${zn(t)}`; } if (r.a === 'droga') return `droga ${karta(c)}: idzie na ${polenazwa(s, r.i)}`; if (r.a === 'serce') { const q = s.P.find(x => x.disc.includes(r.k)); return `serce ${karta(c)}: ${im(s, s.P.indexOf(q))} bierze z powrotem ${karta(r.k)}`; } return ''; }
    case 'zaslon': return r === 'Zasłaniam' ? `zasłania: ${im(s, s.ctx.v)} nie dostaje ciosu ${s.ctx.n}` : 'nie zasłania';
    case 'cios': return typeof r === 'number' ? `odrzuca ${karta(r)} na cios ${s.ctx.n}` : `płaci za cios ${s.ctx.n} kartą na zawsze`;
    case 'strata': return `traci ${karta(r.k)} na zawsze`;
    case 'smutek': return `odkłada ${karta(r)} na zużyte`;
    case 'odp': return `odpoczywa: zużyte wracają, ${karta(r)} odpada na zawsze`;
    case 'tatus': return `bierze z powrotem ${karta(r)} (Tatuś opowiada)`;
    case 'remis': return `wspólna decyzja: ${im(s, r.q)}`;
    case 'remisp': return `wspólna decyzja: pole ${polenazwa(s, r.i)}`;
  }
  return '';
}
// --- bot: polityka decyzji z sim/melodia.js (act, hit, loseCard), plany z oceną evalS na kopii planszy bez odkrytych kart ---
function decyzja(s) {
  const i = s.tura, p = s.P[i], f = s.faza, L = () => ruchyS(s);
  switch (f) {
    case 'start': { const ile = Array(W).fill(0); for (const q of s.P) if (q.pos >= 0) ile[X(s, q.pos)]++; let b = 0; for (let c = 1; c < W; c++) if (ile[c] < ile[b]) b = c; return { a: 'start', i: b }; }
    case 'plan': case 'plan1': case 'plan2': return planDecyzja(s);
    case 'krok': { const mv = p.plan.mv !== undefined ? p.plan.mv : najlepszePole(s, i, dojscia(s, p, 1)); return mv !== p.pos && dojscia(s, p, 1).includes(mv) ? { a: 'idz', i: mv } : 'Stój'; }
    case 'czyn': return czynBota(s, i);
    case 'zaslon': { const v = s.P[s.ctx.v], n = s.ctx.n, okV = platne(v, n).length > 0, okM = platne(p, n).length > 0; return !okV && okM ? 'Zasłaniam' : 'Nie zasłaniam'; }
    case 'cios': { const ok = platne(p, s.ctx.n).sort((a, b) => R(a) - R(b)); return ok.length ? ok[0] : 'Strać kartę na zawsze'; }
    case 'strata': { const l = p.disc.length ? p.disc : p.hand; let b = l[0]; for (const k of l) if (R(k) < R(b)) b = k; return { a: 'strata', k: b }; }
    case 'smutek': case 'odp': { let b = p.hand[0]; for (const k of p.hand) if (nv(k) < nv(b)) b = k; return b; }
    case 'tatus': { let b = p.disc[0]; for (const k of p.disc) if (R(k) > R(b)) b = k; return b; }
    case 'remis': { const o = s.ctx.opc; return { a: 'remis', q: o[0] }; }
    case 'remisp': return { a: 'remisp', i: s.ctx.opc[0] };
  }
  return L()[0];
}
function czynBota(s, i) {
  const p = s.P[i], pl = p.plan, c = pl.c, su = S(c), n = nv(c), L = ruchyCzynu(s, i), h = s.hid[p.pos];
  if (h && h.item) return 'Podnieś znalezisko';
  if (su === 3 || su === 1) { if (fig(c)) return L.includes('Przegoń wszystkie') ? 'Przegoń wszystkie' : 'Nic'; const t = pick(celeCzynu(s, p, c), n); return t ? { a: 'cel', z: t.id } : 'Nic'; }
  if (su === 2) { let b = null, bv = -1; for (const q of s.P) { if (q.out || dist(s, q.pos, p.pos) > 1) continue; for (const k of q.disc) if (fig(c) || R(k) < R(c)) { const v = R(k) + (q.hand.length < 3 ? 3 : 0); if (v > bv) { bv = v; b = k; } } } return b !== null ? { a: 'serce', k: b } : s.ctx.ser > 0 ? 'Dość' : 'Nic'; }
  const tg = pl.mv !== undefined ? pl.tg : najlepszePole(s, i, dojscia(s, p, fig(c) ? 3 : 2)); return tg !== undefined && tg !== p.pos && L.some(x => x.a === 'droga' && x.i === tg) ? { a: 'droga', i: tg } : 'Nic';
}
function najlepszePole(s, i, cele) { // gracz bez zamiaru z planu (człowiek, podpowiedź): pole z najlepszą oceną planszy po przesunięciu
  const base = klon(s); let b = s.P[i].pos, bv = -1e9; for (const c of cele) { const d = kopia(base); przesun(d, i, c); const v = evalS(d) + (c === s.P[i].pos ? .01 : 0); if (v > bv) { bv = v; b = c; } } return b;
}
function klon(s) { const d = kopia({ ...s, pool: [], rest: [], zd: [], hid: s.hid.map(h => h && !h.seen ? { u: 1 } : h) }); d.sim = 1; d.auto = 1; d.zd = []; return d; }
function runda(d, plany) { // jedna runda z gotowymi planami (symulator oceny)
  d.faza = null; d.pend = []; d.tz = null; d.bk = null; d.P.forEach((p, i) => { p.plan = plany[i] ? { ...plany[i] } : { idle: 1 }; p.stol = []; }); d.etap = 'plany'; d.ord = []; d.oi = 0; odkryj(d); run(d); return d;
}
function fld(s, src) { const D = Array(W * s.L).fill(99), Q = []; for (const [i, w] of src) { D[i] = Math.min(D[i], w); Q.push(i); } while (Q.length) { const i = Q.shift(); for (const j of nb(s, i)) { const c = 1 + (s.thr.some(t => t.s === 0 && t.pos === i) ? 2 : 0); if (D[i] + c < D[j]) { D[j] = D[i] + c; Q.push(j); } } } return D; }
function evalS(s) {
  if (won(s)) return 1000 - s.rd; let v = 0;
  for (const p of s.P) { if (p.out) { v -= 60; continue; } v += (p.hand.length + p.disc.length) * 4 + p.hand.length * .4 + p.hand.filter(fig).length * 5; }
  v += s.items * 120 + s.kills * 2; const alive = zywi(s); if (!alive.length) return -1000; const seek = s.items < s.need, tgt = [];
  if (seek) s.hid.forEach((h, i) => { if (h) tgt.push([i, h.seen ? 1.5 : 0]); });
  const ends = []; if (!seek) for (let x = 0; x < W; x++) ends.push([s.o.cel === 'start' ? x : W * (s.L - 1) + x, 0]); const F = fld(s, seek ? tgt.map(([i, w]) => [i, 1.5 - w]) : ends);
  for (const p of alive) { if (seek) { const d = F[p.pos]; if (d < 90) v -= d * 5; } else v -= F[p.pos] * 7; }
  if (s.buka >= 0) for (const p of alive) if (dist(s, p.pos, s.buka) <= 1) v -= 3;
  for (const t of s.thr) { const d = Math.min(...alive.map(p => dist(s, p.pos, t.pos))); if (t.s === 3 || t.s === 1) v -= (d <= 2 ? t.n * .25 : 0); v += t.hit * .5; }
  return v;
}
function opcje(s, i, rnd) { // możliwe plany gracza i (jak options w sim/melodia.js): krok, czyn, pole kroku, cel drogi
  const p = s.P[i], A = []; if (p.hand.length >= 2) { const mv1 = dojscia(s, p, 1); for (const k of p.hand) { if (fig(k) && p.hand.length > 3) continue; for (const c of p.hand) { if (c === k) continue; for (const mv of mv1) { if (S(c) === 0) { for (const tg of dojscia(s, p, fig(c) ? 3 : 2, mv)) A.push({ k, c, mv, tg }); } else A.push({ k, c, mv }); } } } }
  if (A.length > 120) { tasuj(A, rnd); A.length = 120; } if (p.disc.length >= 2) A.push({ rest: 1 }); return A;
}
const PLANY_CACHE = { k: '', v: null }; // plany botów liczone raz na rundę (kolejne boty biorą swoje z tego samego wyniku)
function planyDla(s, miejsca, jawne) { // wspólne plany botów jak w sim/melodia.js: dwa przebiegi, każdy widzi plany pozostałych z poprzedniego; gracz bez planu stoi w miejscu
  const base = klon(s), seed = (s.rd * 7919 + s.P.reduce((a, p) => a * 31 + p.pos + p.hand.length * 7 + p.disc.length, 17)) >>> 0, rnd = ziarno(seed), plany = s.P.map((p, i) => jawne && jawne[i] ? jawne[i] : null);
  const ocen = (i, a) => { const pl = plany.map((x, j) => j === i ? a : x), d = kopia(base); runda(d, pl); return evalS(d) + rnd() * .01; };
  for (let pass = 0; pass < (miejsca.length > 1 || s.P.length > 1 ? 2 : 1); pass++) for (const i of miejsca) { const A = opcje(base, i, rnd); if (!A.length) { plany[i] = base.P[i].disc.length ? { rest: 1 } : null; continue; } if (pass && plany[i]) A.push(plany[i]); let b = A[0], bv = -1e9; for (const a of A) { const v = ocen(i, a); if (v > bv) { bv = v; b = a; } } plany[i] = b; }
  return plany;
}
function planDecyzja(s) {
  const i = s.tura, p = s.P[i], bot = !s.hum[i], miejsca = bot ? s.ord.filter(j => !s.hum[j]) : [i], klucz = s.rd + '|' + s.P.map(q => `${q.pos},${q.hand.join('.')},${q.disc.join('.')}`).join('|') + '|' + s.thr.map(t => `${t.s}${t.n}${t.pos}${t.hit}`).join('.') + '|' + s.items + '|' + miejsca.join();
  if (PLANY_CACHE.k !== klucz) { PLANY_CACHE.k = klucz; PLANY_CACHE.v = planyDla(s, miejsca, null); }
  const a = PLANY_CACHE.v[i] || (p.disc.length ? { rest: 1 } : null);
  if (s.faza === 'plan') return a && !a.rest ? { a: 'plan', k: a.k, c: a.c, mv: a.mv, tg: a.tg } : { a: 'odpoczynek' };
  if (s.faza === 'plan1') return a && !a.rest ? a.k : 'Odpoczynek';
  return a && !a.rest && a.k === p.plan.k ? a.c : (() => { const L = p.hand.filter(k => k !== p.plan.k); return L.sort((x, y) => R(y) - R(x))[0]; })();
}
// --- ekran ---
const STYL = '<style>.mp-pl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:calc(4px*var(--u));max-width:calc(440px*var(--u));margin:calc(3px*var(--u)) auto}'
  + '.mp-pl .pole{position:relative;min-height:calc(54px*var(--u));padding:calc(11px*var(--u)) 2px 2px;border:2px solid var(--tusz);border-radius:8px;display:flex;flex-wrap:wrap;gap:2px;align-content:center;justify-content:center;font-size:calc(16px*var(--u));background:var(--tlo);color:var(--tusz);min-width:0;text-align:center}'
  + '.mp-pl .pole.zak{border-style:dashed;border-color:var(--linia);background:repeating-linear-gradient(135deg,var(--tlo) 0 5px,var(--linia) 5px 7px)}.mp-pl .pole.start{border-style:double;border-width:4px}'
  + '.mp-pl button.pole{padding-top:calc(11px*var(--u));min-height:calc(54px*var(--u))}.mp-pl button.pole.cel:not([aria-disabled]){box-shadow:inset 0 0 0 3px var(--tusz)}.mp-pl button.zag.cel:not([aria-disabled]){outline:3px solid var(--tusz);outline-offset:1px}'
  + '.mp-pl .wsp{position:absolute;left:4px;top:0;font-size:calc(10px*var(--u));font-style:normal;color:var(--tusz);line-height:1.2}'
  + '.mp-pl .zag{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;min-width:calc(34px*var(--u));min-height:calc(34px*var(--u));padding:0 3px;border-radius:5px;border:1.5px solid currentColor;font-weight:700;line-height:1.05}'
  + '.mp-pl .zag small{font-size:calc(15px*var(--u));font-weight:400;line-height:1}.mp-pl button.zag{min-height:calc(40px*var(--u));padding:0 4px}.mp-pl .zag.obr{border-style:dashed;transform:rotate(-12deg)}'
  + '.mp-pl .pion{display:inline-flex;align-items:center;justify-content:center;min-width:calc(26px*var(--u));height:calc(26px*var(--u));border-radius:50%;border:2px solid var(--tusz);background:var(--tlo);color:var(--tusz);font-size:calc(12px*var(--u));font-weight:700}'
  + '.mp-pl .pion .zk{font-size:calc(18px*var(--u));padding:0;background:none}.mp-odl small .zk{font-size:calc(15px*var(--u));padding:0}.mp-pl .pion.tura{outline:3px solid var(--tusz);outline-offset:1px}.mp-pl .buka{border:2px solid var(--tusz);border-radius:4px;padding:0 3px;font-weight:700;font-size:calc(12px*var(--u));background:var(--linia);color:var(--tusz)}'
  + '.mp-pl .zna{font-size:calc(20px*var(--u));font-weight:700}.mp-pl .rew{font-size:calc(20px*var(--u))}'
  + '.mp-odl{display:flex;gap:2px;justify-content:center;margin:calc(3px*var(--u)) 0}.mp-odl span{flex:1;max-width:calc(44px*var(--u));text-align:center;border:1px solid var(--linia);border-radius:4px;font-size:calc(14px*var(--u));font-weight:600;line-height:1.1}.mp-odl small{display:block;font-size:calc(10px*var(--u));font-weight:400;min-height:1.1em}.mp-odl .biez{border:3px solid var(--tusz);background:var(--tusz);color:var(--tlo)}'
  + '.mp-cel{text-align:center;margin-top:calc(2px*var(--u))}.mp-leg{text-align:center;font-size:calc(13px*var(--u))}.mp-opow summary{cursor:pointer;font-size:calc(14px*var(--u))}.mp-opow p{margin:2px 0;font-size:calc(15px*var(--u));text-align:left}.mp-roz{margin-top:calc(3px*var(--u));font-size:calc(15px*var(--u))}'
  + '.mp-gr .karta,.mp-gr .zk{font-size:calc(17px*var(--u))}.mp-gr button.karta.cel{min-height:calc(34px*var(--u));min-width:calc(34px*var(--u));font-size:calc(17px*var(--u))}'
  + 'body.gra-melodia #stol{grid-template-columns:minmax(0,1fr);grid-template-areas:"C" "N" "N2" "W" "E" "S"}body.gra-melodia #N,body.gra-melodia #N2,body.gra-melodia #W,body.gra-melodia #E,body.gra-melodia #S{text-align:left}'
  + 'body.gra-melodia .karty{justify-content:flex-start}body.gra-melodia .bok .karty{display:flex}body.gra-melodia .kto{font-size:calc(17px*var(--u))}</style>';
function widokMel(s, ja, U) {
  const PO = ['mi', 'mu', 'mg', 'ta'], gram = U.gram, f = s.faza, kon = s.koniec, L = gram ? ruchyS(s) : [], T = new Set(L.flatMap(r => typeof r === 'number' ? ['k' + r] : (G.tokeny(s, r) || []))), sc = SC[s.sc], nasz = i => G.steruje(s, i) === G.steruje(s, ja), ik = k => T.has('k' + k) ? U.kz(k) : karta(k);
  const chip = t => { const tk = 'z' + t.id, kl = `zag k${t.s}${t.hit ? ' obr' : ''}`, w = `${t.n}${ZNAK[t.s]}<small>${U.zk('z' + t.s)}${t.hit ? ' ↷' : ''}</small>`; return T.has(tk) ? U.cel(tk, w, kl) : `<span class="${kl}">${w}</span>`; };
  const pole = i => {
    const h = s.hid[i], zak = h && !h.seen, wew = `<i class="wsp">${polenazwa(s, i)}</i>` + (zak ? '<span class="rew">?</span>' : h && h.item ? '<span class="zna" title="znalezisko">' + U.zk('nuta') + '</span>' : '') + s.thr.filter(t => t.pos === i).map(chip).join('')
      + (s.buka === i ? `<span class="buka">${U.zk('bu')}Buka</span>` : '') + s.P.map((p, j) => p.pos === i ? `<span class="pion${j === s.tura && !kon ? ' tura' : ''}" title="${IMIE[p.c]}">${U.zk(PO[p.c])}</span>` : '').join(''), kl = `pole${zak ? ' zak' : ''}${Y(s, i) === 0 ? ' start' : ''}`;
    return T.has('p' + i) ? U.cel('p' + i, wew, kl) : `<div class="${kl}">${wew}</div>`;
  };
  const rzedy = []; for (let y = s.L - 1; y >= 0; y--) for (let x = 0; x < W; x++) rzedy.push(pole(y * W + x));
  const odl = s.etap === 'liczba' || s.etap === 'koniecR' ? `<div class="mp-odl">${Array.from({ length: 10 }, (_, a) => { const n = a + 1, k = s.P.map((p, j) => p.plan && !p.plan.rest && !p.plan.idle && krokNr(p.plan.k) === n ? U.zk(PO[p.c]) : '').filter(Boolean); return `<span class="${s.etap === 'liczba' && n === s.sn ? 'biez' : ''}">${n}<small>${k.join(' ')}</small></span>`; }).join('')}</div>` : '';
  const gracz = (p, wlasny) => {
    const P = s.P[p], poz = P.pos >= 0 ? `pole ${polenazwa(s, P.pos)}` : 'jeszcze nie stoi', pl = P.plan, otw = s.open || wlasny;
    let plan = ''; if (s.etap === 'plany') plan = pl ? (wlasny && pl.k !== undefined ? `wybrany krok ${karta(pl.k)}${pl.c ? `, czyn ${karta(pl.c)}` : ''}` : pl.rest ? 'odpoczynek' : 'plan wybrany') : 'jeszcze wybiera'; else if (P.stol.length) plan = `krok ${karta(P.stol[0])}, czyn ${karta(P.stol[1])}${pl && pl.zr ? ' (zrobione)' : ''}`; else if (pl && pl.rest) plan = 'odpoczywa';
    const zuz = P.disc.length ? P.disc.slice().sort((a, b) => R(a) - R(b)).map(ik).join(' ') : '—', lost = P.lost.length ? ` · poza grą: ${P.lost.map(ik).join(' ')}` : '', ile = P.hand.length;
    return { poz, plan, html: `<span class="mp-gr">${poz}${P.out ? ' · zasypia' : ''} · ręka ${ile}${P.stol.length ? ' + 2 na stole' : ''}${otw && !wlasny ? ': ' + P.hand.slice().sort((a, b) => R(a) - R(b)).map(ik).join(' ') : ''} · zużyte: ${zuz}${lost}${plan ? `<br>${s.etap === 'plany' && !wlasny && P.mowa ? `mówi: <b>${P.mowa}</b>` : plan}` : ''}</span>` };
  };
  const g = {}; for (let p = 0; p < s.n; p++) if (p !== ja) { const x = gracz(p, nasz(p)); g[p] = { nazwa: `${U.zk(PO[s.P[p].c])} ${IMIE[s.P[p].c]} (${SKR[s.P[p].c]})`, info: x.html, karty: nasz(p) ? `<div class="mp-gr">${U.reka(s.P[p].hand)}</div>` : '' }; }
  const x0 = gracz(ja, true); g[ja] = { nazwa: `Ty: ${U.zk(PO[s.P[ja].c])} ${IMIE[s.P[ja].c]} (${SKR[s.P[ja].c]})` };
  const op = s.rd === 1 && s.etap !== 'liczba' && !kon || kon ? `<details class="mp-opow"${kon ? ' open' : ''}><summary>Opowieść: ${sc.n}</summary>${s.sc === 1 ? `<p>${TEKST_WSTEP}</p>` : ''}<p>${sc.tekst}</p></details>` : '';
  const sam = s.P[s.tura], im_ = sam ? IMIE[sam.c] : '', cz = sam && sam.plan && sam.plan.c ? karta(sam.plan.c) : '', kr = sam && sam.plan && sam.plan.k ? karta(sam.plan.k) : '';
  const czynTxt = () => { const c = sam.plan.c, su = S(c), fg = fig(c), x = [], h = s.hid[sam.pos]; if (su === 3) x.push(fg ? 'Figura ♠: Przegoń wszystkie zagrożenia u ciebie i obok.' : 'Odwaga ♠: dotknij zagrożenia u ciebie lub obok (równa lub wyższa karta je przegania, niższa obraca bokiem).'); else if (su === 1) x.push(fg ? 'Figura ♦: Przegoń wszystkie zagrożenia w linii do dwóch pól.' : 'Pomysł ♦: dotknij zagrożenia dokładnie dwa pola dalej w linii prostej (równa lub wyższa karta je przegania, niższa obraca bokiem).'); else if (su === 2) x.push(s.ctx.ser > 0 ? `Serce ♥: weź jeszcze zużytą kartę (zostało ${s.ctx.ser}) albo Dość.` : fg ? 'Figura ♥: dotknij zużytej karty swojej lub kogoś obok (do trzech).' : 'Serce ♥: dotknij zużytej karty, niższej od tej, swojej lub kogoś obok: wraca na rękę.'); else x.push(fg ? 'Figura ♣: dotknij pola, na które idziesz (do trzech pól).' : 'Droga ♣: dotknij pola, na które idziesz (do dwóch pól).'); if (h && h.item) x.push('Stoisz na znalezisku: możesz je podnieść zamiast czynu.'); return `Czyn ${cz} (${im_}). ${x.join(' ')} Albo Nic.`; };
  const pq = ({
    start: () => `Ustaw postać ${im_}: dotknij pola w dolnym rzędzie (start). Odkryje się to pole i sąsiednie.`,
    plan1: () => `Runda ${s.rd} z ${s.zm}, ${im_}. Wybierz KROK: kartę, która mówi, kiedy ruszysz w odliczaniu 1-10 (liczba na karcie, figura = 1). Niski krok wyprzedza zagrożenia, wysoki je ogląda. Albo Odpoczynek.`,
    plan2: () => `Teraz CZYN: druga karta, co zrobisz po kroku (kolor mówi co: ♠ odwaga, ♦ pomysł, ♥ serce, ♣ droga). Twój krok: ${kr}.`,
    krok: () => `Liczba ${s.sn}: rusza ${im_} (krok ${kr}). Dotknij sąsiedniego pola albo Stój.`,
    czyn: () => czynTxt(),
    zaslon: () => `${IMIE[s.P[s.ctx.v].c]} dostaje cios ${s.ctx.n}. Muminku, zasłonić go i wziąć cios na siebie?`,
    cios: () => `Cios ${s.ctx.n} w ${im_}: dotknij karty z ręki nie niższej (idzie na zużyte) albo Strać kartę na zawsze.`,
    strata: () => `${im_} traci kartę na zawsze: dotknij karty z ręki albo ze zużytych.`,
    smutek: () => `Smutek dopadł ${im_}: dotknij karty z ręki, która idzie na zużyte.`,
    odp: () => `Odpoczynek ${im_}: zużyte wróciły na rękę. Dotknij karty, którą odrzucasz na zawsze.`,
    tatus: () => `Tatuś opowiada: ${im_} dotyka jednej swojej zużytej karty, która wraca na rękę.`,
    remis: () => `Remis: kto jest najbliżej? Wybierzcie, kogo dotyczy (decydujesz za wszystkich).`,
    remisp: () => `Remis: na które pole idzie? Dotknij pola (decydujesz za wszystkich).`,
  })[f];
  const pyt = !gram || !pq ? '' : pq();
  return { info: [`${U.zk('zm')} runda <b>${Math.min(s.rd, s.zm)}</b>/${s.zm}`, `${U.zk('nuta')} nuty <b>${s.items}</b>/${s.need}`], stop: 'Obejrzyj, co się stało (dziennik wyżej), i dotknij Dalej.',
    gracze: g, srodek: STYL + `<div class="mp-cel"><b>${sc.n}.</b> ${sc.opis}${POZ[s.poz] ? ` <small>(${POZ[s.poz]})</small>` : ''}</div><div class="mp">${`<div class="mp-pl">${rzedy.join('')}</div>`}</div>${odl}<div class="mp-leg">${[0, 1, 2, 3].map(c => `${U.kolor(c)}${U.zk('z' + c)} ${ZAG[c]}`).join(' · ')} · ↷ obrócone · ${U.zk('nuta')} znalezisko (nuta)</div>${op}`,
    reka: `<div class="opis">${x0.html}</div><div class="mp-gr">${U.reka(s.P[ja].hand)}</div>`, pytanie: pyt };
}
export { planyDla, run, ruchyS, zrob, decyzja, mowaTekst, SC, won, evalS, klon };
// ---
const G = {
  id: 'melodia', nazwa: 'Melodia Włóczykija', krotko: 'Koop taktyczny: plansza z kart, co rundę krok i czyn, zbieracie nuty Włóczykija', plik: 'spec-coop-klimat/coop-klimat-muminki-melodia.txt', talia: 'rosliny', v: 1,
  wersja: 'pełne zasady: sześć scenariuszy i kampania (przegrany się powtarza, wynik = ile za pierwszym razem), solo z dwiema postaciami, moce czterech postaci, Buka. Boty wybierają plan pierwsze i mówią tylko szybkość i zamiar (nigdy liczb); plany botów są uzgodnione między nimi, ale nie znają planu gracza 0. Wspólne decyzje (remis: kto najbliżej i które pole) podejmuje gracz 0. Na jednej liczbie najpierw działają gracze według miejsc, potem zagrożenia w kolejności pojawienia się. Karty zagrane w rundzie leżą na stole i trafiają na zużyte dopiero po odliczaniu (nie płacą ciosu i nie wracają sercem w tej samej rundzie). Figury nie płacą ciosu. Czyn ♦ figurą nie sięga własnego pola. Serce figurą: do trzech zużytych kart, wybierasz po jednej. Karta traci się na zawsze z ręki albo zużytych (też od Buki). Odpoczynek wymaga co najmniej jednej zużytej karty. Zasypianie sprawdzane na końcu rundy, ale wygrana w trakcie odliczania ma pierwszeństwo. Zmierzch ma dokładnie tyle kart, ile w scenariuszu (4 osoby o jedną mniej; poziomy łatwiej +2 albo ręce odkryte, trudniej -1); gdy w scenariuszu zabraknie kart, jest krótszy.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['2', '2 osoby (ty i bot)'], ['3', '3 osoby (ty i dwa boty)'], ['4', '4 osoby (zmierzch o jedną kartę krótszy)'], ['1', 'solo: dwie postacie, obie twoje']] },
    { id: 'postac', nazwa: 'Twoja postać', lista: [['1', 'Muminek'], ['0', 'Mała Mi'], ['2', 'Panna Migotka'], ['3', 'Tatuś']], dom: '1' }, { id: 'czesc', nazwa: 'Część', lista: [...[1, 2, 3, 4, 5, 6].map(i => [String(i), `Scenariusz ${i}: ${SC[i].n}`]), ['k', 'Cała kampania (po kolei, przegrany wolno powtórzyć)']] },
    { id: 'poziom', nazwa: 'Poziom', lista: [['n', 'normalny'], ['l', 'łatwiej: zmierzch o dwie karty dłuższy'], ['o', 'łatwiej: ręce odkryte'], ['t', 'trudniej: zmierzch o jedną kartę krótszy']], dom: 'n' }],
  mecz(o) { const solo = o.osob === '1', n = solo ? 2 : +o.osob, ch = [+o.postac, ...KOLEJ.filter(c => c !== +o.postac)].slice(0, n), kamp = o.czesc === 'k'; return { n, solo, ch, kamp, sc: kamp ? 1 : +o.czesc, poziom: o.poziom || 'n', proby: [0, 0, 0, 0, 0, 0, 0], pierwszym: 0, gotowe: [], ok: null }; },
  nazwy: m => m.ch.map(c => IMIE[c]), steruje: (s, p) => s.hum[p] ? 0 : p,
  rozdaj(m, los) {
    const sc = SC[m.sc], oi = Math.min(2, Math.max(0, m.n - 2)), pul = []; for (const su of sc.kol) for (let r = sc.lo; r <= sc.hi; r++) pul.push(K(su, r)); tasuj(pul, los);
    const kom = sc.r * W, zn_ = sc.zn[oi], tN = kom - zn_, karty = [...pul.slice(0, tN).map(t => ({ t })), ...Array.from({ length: zn_ }, () => ({ item: 1 }))]; tasuj(karty, los);
    const hid = Array(W * (sc.r + 1)).fill(null); karty.forEach((c, i) => { hid[W + i] = c; }); const reszta = pul.slice(tN);
    const zm = Math.max(1, Math.min(reszta.length, sc.zm + (m.poziom === 'l' ? 2 : 0) - (m.poziom === 't' || m.n === 4 ? 1 : 0))), pool = reszta.splice(0, zm);
    const s = { n: m.n, hum: Array.from({ length: m.n }, (_, i) => i === 0 || m.solo), imiona: m.ch.map(c => IMIE[c]), sc: m.sc, sc1: m.kamp, poz: m.poziom, L: sc.r + 1, hid, thr: [], tid: 0, zab: [], items: 0, need: zn_, o: { cel: sc.cel }, kills: 0, pool, rest: reszta, zm, rd: 1, buka: sc.buka ? W * sc.r + 1 : -1,
      P: m.ch.map(c => ({ c, pos: -1, hand: reka0(c, sc.fig), disc: [], lost: [], out: 0, plan: null, mowa: '', stol: [] })), etap: 'start', faza: null, tura: 0, ctx: {}, pend: [], ord: [], oi: 0, pauza: 0, koniec: false, wygrana: null, powod: '', zd: [], ruch: 0, open: m.poziom === 'o', kamp: m.kamp, ost: m.kamp && m.sc === 6 };
    run(s); s.zd = []; return s;
  },
  ruchy: s => s.koniec ? [] : ruchyS(s),
  graj(s, r) { s.zd = []; s.ruch++; zrob(s, r); },
  zdarzenia: s => s.zd.slice(),
  ocena: s => Array(s.n).fill((s.wygrana ? 100 : 0) + 20 * s.items + s.P.reduce((a, p) => a + p.hand.length + p.disc.length, 0) / s.n),
  automat(s) { if (s.koniec || s.hum[s.tura] || ['plan', 'plan1', 'plan2'].includes(s.faza)) return null; return decyzja(s); },
  rada(s) { if (s.koniec) return null; return decyzja(s); },
  szybki(s, L) { if (['plan', 'plan1', 'plan2'].includes(s.faza)) return L[Math.floor(((s.ruch * 7919 + s.rd * 31) % 1000) / 1000 * L.length)]; return decyzja(s); },
  jawny: (s, r) => !(r && r.a === 'plan'),
  sam: s => !s.koniec && ruchyS(s).length === 1,
  etap: s => s.faza || s.etap,
  tokeny: (s, r) => r.a === 'start' || r.a === 'idz' || r.a === 'droga' || r.a === 'remisp' ? ['p' + r.i] : r.a === 'cel' ? ['z' + r.z] : r.a === 'serce' || r.a === 'strata' ? ['k' + r.k] : null,
  etykieta(s, r) {
    if (typeof r === 'string') return r === 'Zasłaniam' ? `Zasłaniam (${s.ctx.v !== undefined ? im(s, s.ctx.v) : ''})` : r;
    switch (r.a) { case 'idz': return `Idź na ${polenazwa(s, r.i)}`; case 'start': return `Start ${polenazwa(s, r.i)}`; case 'droga': return `Droga na ${polenazwa(s, r.i)}`; case 'remis': return im(s, r.q); case 'remisp': return `Pole ${polenazwa(s, r.i)}`; case 'plan': return 'Plan'; case 'odpoczynek': return 'Odpoczynek'; case 'cel': { const t = s.thr.find(x => x.id === r.z); return `Przegoń ${t ? zn(t) : ''}`; } case 'serce': return `Weź ${karta(r.k)}`; case 'strata': return `Strać ${karta(r.k)}`; }
    return String(r.a);
  },
  opis: (s, r) => opisD(s, r),
  wynik(s) {
    const sc = SC[s.sc], ok = s.wygrana, ile = s.items, ost = ok && s.ost ? `<br><i>${TEKST_KONIEC}</i>` : '';
    return { punkty: Array(s.n).fill(ok ? 1 : 0), opis: `<strong>${ok ? `Scenariusz ${s.sc} (${sc.n}) wygrany` : `Scenariusz ${s.sc} (${sc.n}) przegrany`}</strong><br>${s.powod}; runda ${s.rd} z ${s.zm}, znalezisk ${ile} z ${s.need}${ost}` };
  },
  zamknij(m, s) {
    const ok = s.wygrana, sc = m.sc; m.ok = ok; m.ost = sc; m.rd = s.rd;
    if (!m.kamp) return; if (ok) { if (!m.proby[sc]) m.pierwszym++; m.gotowe.push(sc); m.sc = sc + 1; } else m.proby[sc]++;
  },
  koniecMeczu(m) {
    if (!m.kamp) return m.nr < 1 ? null : { wygrana: !!m.ok, tekst: m.ok ? `Wygrana: scenariusz ${m.ost}` : `Przegrana: scenariusz ${m.ost}` };
    if (m.sc <= 6) return null; const p = m.pierwszym; return { wygrana: true, tekst: `Kampania skończona. Za pierwszym razem ${p} z 6: ${p === 6 ? 'cała piosenka' : p >= 4 ? 'bez jednej zwrotki' : 'refren'}` };
  },
  tytul: (m, s) => `${SC[s ? s.sc : m.sc].n}${m.kamp ? ` (${m.sc} z 6)` : ''}`, bezPunktow: true, bezKonca: true, jednostka: 'szansa na wygraną', testM: 12,
  zapisHTML: m => m.kamp ? `<p>Kampania: scenariusze wygrane ${m.gotowe.join(', ') || 'jeszcze żaden'}. Za pierwszym razem ${m.pierwszym}.<br>Próby nieudane: ${m.proby.map((x, i) => x ? `scenariusz ${i}: ${x}` : '').filter(Boolean).join(', ') || 'brak'}.</p>` : `<p>Scenariusz ${m.sc}: ${SC[m.sc].n}${m.nr ? (m.ok ? ', wygrany' : ', przegrany') : ''}.</p>`,
  widok(s, ja, U, m) { return widokMel(s, ja, U, m); },
  wyjasnij: s => {
    const w = ['Co rundę każdy kładzie zakryte dwie karty: KROK (kiedy ruszysz w odliczaniu 1-10: liczba na karcie, figura liczy się jako 1) i CZYN (co zrobisz po kroku; liczy się kolor i liczba). Albo Odpoczynek: bierzesz wszystkie zużyte, jedną kartę z ręki odrzucasz na zawsze.',
      'Potem odliczanie od 1 do 10. Na każdej liczbie najpierw działają gracze, których krok to ta liczba (idziesz o pole albo stoisz, potem czyn), potem zagrożenia o tej liczbie. Cel sprawdza się po graczach, przed zagrożeniami.',
      'Czyny: ♠ odwaga (zagrożenie u ciebie lub obok: karta równa lub wyższa przegania, niższa obraca bokiem, a następny czyn ♠ lub ♦ je przegoni), ♦ pomysł (tak samo, ale dokładnie dwa pola dalej w linii), ♥ serce (ty albo ktoś obok bierze z powrotem zużytą kartę niższą od tej), ♣ droga (idź do dwóch pól). Zamiast czynu możesz podnieść znalezisko ze swojego pola. Figura: ♠ wszystko u ciebie i obok, ♦ wszystko w linii do dwóch pól, ♥ trzy zużyte karty, ♣ trzy pola.',
      'Zagrożenia: ♣ gąszcz stoi i blokuje pole (Mała Mi się przeciśnie), ♦ iskra stoi i uderza każdego na swoim polu i w linii do dwóch pól, ♥ smutek idzie o pole do najbliższego, a gdy jest u niego albo obok, ten odkłada kartę z ręki na zużyte, ♠ chłód idzie tak samo i uderza. Cios: odrzuć z ręki kartę nie niższą niż zagrożenie (gdy masz co najmniej dwie) albo strać na zawsze jedną dowolną, z ręki lub zużytych. Remis (kto najbliżej, które pole): wybierasz za wszystkich.',
      'Na końcu rundy karty trafiają na zużyte (figury odpadają), wierzch zmierzchu staje jako nowe zagrożenie w lewym polu ostatniego rzędu, a Buka (scenariusze 5 i 6) idzie o pole do najbliższego i zabiera kartę temu, kto jest z nią na polu. Przegrana: ktoś ma razem mniej niż dwie karty (zasypia) albo skończył się zmierzch. Moce: Mała Mi wchodzi w gąszcz, Muminek może wziąć cudzy cios na siebie, Panna Migotka odkrywa też pola o dwa dalej w linii, Tatuś przy odpoczynku daje każdemu na swoim polu jedną zużytą kartę.'];
    if (s.faza === 'plan1' || s.faza === 'plan2') w.unshift('Teraz plan: boty już wybrały i powiedziały, co wolno (szybko, średnio, późno i zamiar, nigdy liczby). Ty mówisz tylko słowami przy stole.');
    return w;
  },
  losuj(s, ja, los) {
    const d = kopia(s), niez = [], miej = []; s.hid.forEach((h, i) => { if (h && !h.seen) { niez.push(h); miej.push(i); } }); const lt = [...niez.filter(h => h.t !== undefined).map(h => h.t), ...s.pool, ...s.rest], ic = niez.filter(h => h.item).length; tasuj(lt, los);
    const kom = tasuj([...niez.filter(h => h.t !== undefined).map(() => 't'), ...Array.from({ length: ic }, () => 'i')], los); let q = 0; miej.forEach((j, a) => { d.hid[j] = kom[a] === 't' ? { t: lt[q++] } : { item: 1 }; }); d.pool = lt.slice(q, q + s.pool.length); d.rest = lt.slice(q + s.pool.length);
    if (s.etap === 'plany') s.P.forEach((p, i) => { if (G.steruje(s, i) !== G.steruje(s, ja) && p.plan && !p.plan.rest) { const h = p.hand, k = h[Math.floor(los() * h.length)], c = h.filter(x => x !== k)[Math.floor(los() * (h.length - 1))]; d.P[i].plan = { k, c }; d.P[i].mowa = p.mowa; } });
    else s.P.forEach((p, i) => { if (G.steruje(s, i) !== G.steruje(s, ja) && p.plan) d.P[i].plan = { ...p.plan, mv: undefined, tg: undefined }; }); return d;
  },
};
export default G;
