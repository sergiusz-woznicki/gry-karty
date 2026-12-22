// Soluna (J.-B. Lévêque, 2025): node soluna.mjs partii prób tryb(latwy|normalny|trudny) ziarno
const [N = 200, PR = 200, TRYB = 'normalny', Z = 1] = process.argv.slice(2).map((x, i) => i === 2 ? x : +x);
let z = Z >>> 0; const l = () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const tasuj = a => { for (let i = a.length - 1; i > 0; i--) { const j = l() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// karta = kolor*2 + (parzysta?1:0); kolory 0,1 czarne, 2,3 czerwone; wartości nic więcej nie znaczą
const cz = k => k > 3, par = k => k & 1, kol = k => k >> 1;
const W = [[0, cz], [1, k => cz(k) && !par(k)], [1, k => !cz(k) && par(k)], [2, par], [3, k => kol(k) === 2], [3, k => kol(k) === 3], [4, k => kol(k) === 0], [4, k => kol(k) === 1], [5, k => !par(k)], [6, k => !cz(k) && !par(k)], [6, k => cz(k) && par(k)], [7, k => !cz(k)]].map(([p, f]) => ({ p, ok: Array.from({ length: 8 }, (_, k) => !!f(k)) }));
const SAS = Array.from({ length: 8 }, (_, a) => Array.from({ length: 8 }, (_, b) => b).filter(b => { const dx = Math.abs(a % 4 - b % 4), dy = Math.abs((a >> 2) - (b >> 2)); return a !== b && (TRYB === 'latwy' ? dx < 2 && dy < 2 : dx + dy === 1); }));
// talia: koniec tablicy to wierzch; dno = indeks znanej karty (zawsze 0 na starcie, zwroty idą pod nią)
const nowa = () => ({ t: tasuj(Array.from({ length: 24 }, (_, i) => i / 3 | 0)), dno: 0, st: Array.from({ length: 8 }, () => []), ok: Array(8).fill(false), uw: [], k: null });
const kopia = s => ({ t: s.t.slice(), dno: s.dno, st: s.st.map(x => x.slice()), ok: s.ok.slice(), uw: s.uw.slice(), k: null });
const zrob = s => s.ok.every((o, i) => o && !s.st[i].length), ile = s => s.ok.filter((o, i) => o && !s.st[i].length).length;
const ruchy = s => { const L = []; for (const w of W) if (s.st[w.p].length < 3) L.push(w); return L; };
const sprawdz = s => { s.k = zrob(s) ? 1 : !s.t.length || !ruchy(s).length ? 0 : null; };
function wez(s) { const k = s.t.pop(); if (s.dno >= s.t.length) s.dno = -1; return k; }
// oddaj: true = kamienie pod talię, false = odkryte na stół
function graj(s, w, oddaj, log) { const k = wez(s);
  if (w.ok[k]) { s.uw.push(...s.st[w.p]); s.st[w.p] = []; if (log && s.ok[w.p]) log.powt++; s.ok[w.p] = true; let S = SAS[w.p].filter(i => s.st[i].length); if (TRYB === 'trudny' && S.length) S = [S.reduce((a, b) => s.st[b].length > s.st[a].length ? b : a)];
    const z = S.map(i => s.st[i].pop()); if (log) { log.traf++; log.zdj += z.length; if (z.length && oddaj) log.odd++; } if (oddaj && z.length) { s.t.unshift(...z); if (s.dno >= 0) s.dno += z.length; } }
  else { if (log) log.pud++; if (s.t.length) s.st[w.p].push(wez(s)); }
  sprawdz(s); }
// nieznane: talia bez znanej karty, kamienie, uwięzione
const licz = s => { const c = Array(8).fill(0); s.t.forEach((k, i) => i !== s.dno && c[k]++); for (const x of s.st) for (const k of x) c[k]++; for (const k of s.uw) c[k]++; return c; };
function szansa(c, w) { let a = 0, b = 0; for (let k = 0; k < 8; k++) { b += c[k]; if (w.ok[k]) a += c[k]; } return b ? a / b : 0; }
const P = (s, c, w) => s.t.length === 1 && s.dno === 0 ? +w.ok[s.t[0]] : szansa(c, w);
// na oko: otwarte pola, szansa, zdejmowanie kamieni; trudne pola, gdy szansa niezła
const oko = (s, c, w) => { const got = s.ok[w.p] && !s.st[w.p].length, p = P(s, c, w); let kam = 0; for (const i of SAS[w.p]) if (s.st[i].length) kam += s.ok[i] ? 1.5 : s.st[i].length === 3 ? .8 : .3; return p * ((got ? 0 : 1) + (W.filter(x => x.p === w.p).length > 1 && !got ? .5 : 0) + kam * .5) - (1 - p) * (got ? 1 : .15 * (1 + s.st[w.p].length)); };
const najl = s => { const c = licz(s); let b, v = -9; for (const w of ruchy(s)) { const x = oko(s, c, w) + l() * .05; if (x > v) { v = x; b = w; } } return b; };
function losuj(s) { const d = kopia(s), g = []; d.t.forEach((k, i) => i !== d.dno && g.push(k)); d.st.forEach(x => g.push(...x)); g.push(...d.uw); tasuj(g); d.t = d.t.map((k, i) => i === d.dno ? k : g.pop()); d.st = d.st.map(x => x.map(() => g.pop())); d.uw = d.uw.map(() => g.pop()); return d; }
function mocny(s) { const L = ruchy(s), A = []; const kam = s.st.some(x => x.length); for (const w of L) for (const o of kam && SAS[w.p].some(i => s.st[i].length) ? [true, false] : [true]) A.push({ w, o, v: 0 });
  for (let i = 0; i < PR; i++) { const d = losuj(s); for (const a of A) { const e = kopia(d); graj(e, a.w, a.o); while (e.k === null) graj(e, najl(e), true); a.v += e.k + ile(e) * .01; } } A.sort((a, b) => b.v - a.v); return [A[0].w, A[0].o, A]; }
const boty = { oslep: s => { const L = ruchy(s); return [L[l() * L.length | 0], l() < .5]; }, najszansa: s => { const c = licz(s), L = ruchy(s).filter(w => !s.ok[w.p] || s.st[w.p].length); const M = L.length ? L : ruchy(s); return [M.map(w => [P(s, c, w) + l() * .001, w]).sort((a, b) => b[0] - a[0])[0][1], true]; }, oko: s => [najl(s), true], mocny };
for (const [n, f] of Object.entries(boty)) { const G = n === 'mocny' ? N : N * 20; let w = 0, tur = 0, sum = 0, roz = 0, nr = 0; const log = { traf: 0, pud: 0, zdj: 0, odd: 0, powt: 0 }, h = Array(9).fill(0);
  for (let i = 0; i < G; i++) { const s = nowa(); while (s.k === null) { const [a, o, A] = f(s); if (A) { nr++; roz += (A[0].v - A[A.length >> 1].v) / PR; } graj(s, a, o, log); tur++; } w += s.k; h[ile(s)]++; }
  const p = w / G; console.log(n.padEnd(10), `wygrane ${(100 * p).toFixed(1)}% ±${(100 * Math.sqrt(p * (1 - p) / G)).toFixed(1)}`, `tur ${(tur / G).toFixed(1)}`, Object.entries(log).map(([k, v]) => `${k} ${(v / G).toFixed(1)}`).join(' '), 'pola', h.join(','), nr ? `przewaga nad medianą ${(100 * roz / nr).toFixed(1)}` : ''); }
