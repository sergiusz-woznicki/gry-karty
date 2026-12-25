// Hi MiLo! (John Burton, 2022): ile się wygrywa i czy decyzje coś dają. node sim/himilo.mjs [tryb: solo|solo4|3|4|5] [partii] [prób] [ziarno] [bez: podaj|-]
// solo: dwie ręce dziadków, 6 odkrytych na 6 zakrytych (solo4: 4 stosy po 3); 3-5: każdy widzi tylko swoje karty, zapowiedzi z rozmowy „ile mniej więcej wezmę”.
import { los, tasuj } from '../stolik/wspolne/los.js';
const [, , TRYB = 'solo', N_ = 100, PR_ = 60, Z_ = 1, BEZ = '-'] = process.argv, N = +N_, PR = +PR_, solo = TRYB[0] === 's', n = solo ? 3 : +TRYB, S = k => k >> 4, V = k => k & 15;
const LEWY = []; for (let c = 0; c < 4; c++) LEWY.push([c, 'H'], [c, 'L'], ...(n === 3 ? [[c, 'M']] : [])); if (n === 4) LEWY.push([-1, 'H'], [-1, 'L']); // przy 4 graczach dwie lewy bez koloru: H i L [P]
const TAL = []; for (let c = 0; c < 4; c++) for (let v = n === 3 ? 2 : 1; v < 11; v++) TAL.push(c << 4 | v);
const moc = (k, i, w) => (S(k) === w[0] ? 1000 : 0) + V(k) * 10 + (9 - i); // przy równych wcześniejsza wyższa
const bierze = (t, w) => { const o = t.map((k, i) => [moc(k, i, w), i]).sort((a, b) => a[0] - b[0]); return o[w[1] === 'H' ? o.length - 1 : w[1] === 'L' ? 0 : o.length >> 1][1]; };
const wolno = (r, w) => { const a = r.filter(k => S(k) === w[0]); return a.length ? a : r; };
const kop = s => ({ ...s, r: s.r.map(a => a.slice()), d: s.d.map(a => a.map(x => x.slice())), t: s.t.slice(), wz: s.wz.slice() });
const reka = (s, p) => solo && p ? s.d[p].filter(x => x.length).map(x => x.at(-1)) : s.r[p];
function zagraj(s, k) { const p = (s.kto + s.t.length) % n; if (solo && p) { s.d[p].find(x => x.at(-1) === k).pop(); } else s.r[p].splice(s.r[p].indexOf(k), 1); s.t.push(k); if (s.t.length === n) { const q = (s.kto + bierze(s.t, s.W[s.nr])) % n; s.wz[q]++; s.kto = q; s.t = []; s.nr++; } }
// cel [kto wysoki, kto niski]: jedyne maksimum i jedyne minimum
const udane = s => s.wz.every((x, p) => (p === s.hi || x < s.wz[s.hi]) && (p === s.lo || x > s.wz[s.lo]));
const chce = (s, p) => p === s.hi ? 1 : p === s.lo ? -1 : s.wz[p] <= s.wz[s.lo] + 1 ? 1 : s.wz[p] >= s.wz[s.hi] - 1 ? -1 : 0;
function odruch(s, l) { const p = (s.kto + s.t.length) % n, L = wolno(reka(s, p), s.W[s.nr]), c = chce(s, p); if (L.length < 2 || l() < .15) return L[Math.floor(l() * L.length)]; const w = s.W[s.nr]; if (s.t.length === n - 1) { const q = s.t.map((_, i) => chce(s, (s.kto + i) % n)).concat(c); let b = L[0], bv = -9; for (const k of L) { const v = q[bierze([...s.t, k], w)] + l() * .5; if (v > bv) { bv = v; b = k; } } return b; } if (!c || w[1] === 'M') return L[Math.floor(l() * L.length)]; const wys = (c > 0) === (w[1] === 'H'), o = L.slice().sort((a, b) => moc(a, 0, w) - moc(b, 0, w)); return wys ? o.at(-1) : o[0]; }
const doKonca = (s, l) => { while (s.nr < s.W.length) zagraj(s, odruch(s, l)); return udane(s); };
// losowanie niewiadomych z punktu widzenia p (braki w kolorze pominięte: odrzut nie po kolorze jest rzadki i tylko lekko osłabia gracza)
function losuj(s, p, l) { const d = kop(s); if (solo) { const u = []; for (const q of [1, 2]) for (const x of d.d[q]) u.push(...x.slice(0, -1)); tasuj(u, l); for (const q of [1, 2]) for (const x of d.d[q]) for (let i = 0; i < x.length - 1; i++) x[i] = u.pop(); } else { const u = []; d.r.forEach((a, q) => q !== p && u.push(...a)); tasuj(u, l); d.r = d.r.map((a, q) => q === p ? a : u.splice(0, a.length)); } return d; }
const oceniaj = (s, p, R, l, m) => { const v = R.map(() => 0); for (let i = 0; i < m; i++) { const d = losuj(s, p, l); R.forEach((f, j) => { const e = kop(d); f(e); v[j] += doKonca(e, l); }); } return v; };
const naj = v => v.indexOf(Math.max(...v)), ruch = (s, l, g) => { const p = (s.kto + s.t.length) % n, L = wolno(reka(s, p), s.W[s.nr]); if (g === 'los') return L[Math.floor(l() * L.length)]; if (g === 'odruch') return odruch(s, l); return L.length < 2 ? L[0] : L[naj(oceniaj(s, p, L.map(k => e => zagraj(e, k)), l, PR))]; };
function partia(z, g) { const l = los(z), T = tasuj(TAL.slice(), l), ile = TAL.length / n, s = { W: tasuj(LEWY.slice(), l), r: Array.from({ length: n }, () => []), d: [[], [], []], t: [], wz: Array(n).fill(0), nr: 0, kto: Math.floor(l() * n), hi: 0, lo: 1 }; const st = solo ? +TRYB[4] || 6 : 0; if (n === 5) s.W.length = 8;
  for (let p = 0; p < n; p++) { const c = T.splice(0, ile); if (solo && p) { s.d[p] = Array.from({ length: st }, (_, i) => c.filter((_, j) => j % st === i)); } else s.r[p] = c; }
  const l2 = los(z + 1e6), pary = []; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) pary.push([a, b]);
  if (g === 'los') [s.hi, s.lo] = pary[Math.floor(l2() * pary.length)]; else if (solo) [s.hi, s.lo] = pary[naj(oceniaj(s, 0, pary.map(([a, b]) => e => { e.hi = a; e.lo = b; }), l2, 80))];
  else { const e = s.r.map(r => r.reduce((a, k) => a + s.W.reduce((x, w) => x + (w[1] === 'H' ? (S(k) === w[0] ? V(k) - 5 : 0) : w[1] === 'L' ? (S(k) === w[0] ? 5 - V(k) : .3) : 0), 0), 0) + (l2() - .5) * 6); s.hi = naj(e); s.lo = e.indexOf(Math.min(...e)); } // rozmowa: szacunek z szumem
  if (BEZ !== 'podaj' && !solo && g !== 'los') for (let i = 0; i < n; i++) { const p = (s.hi + i) % n, K = Array.from({ length: 10 }, () => tasuj(s.r[p].slice(), l2).slice(0, 3)), daj = c => e => { for (const k of c) { e.r[p].splice(e.r[p].indexOf(k), 1); e.r[(p + 1) % n].push(k); } }; const v = g === 'mysli' ? naj(oceniajPodanie(s, p, K.map(daj), l2)) : 0; daj(K[v])(s); }
  while (s.nr < s.W.length) zagraj(s, ruch(s, l2, g)); return udane(s); }
function oceniajPodanie(s, p, R, l) { return oceniaj(s, p, R, l, 40); }
const O = {}; const t0 = Date.now(); for (const g of ['los', 'odruch', 'mysli']) { const m = g === 'mysli' ? N : 3000; let w = 0; for (let z = 0; z < m; z++) w += partia(+Z_ * 100000 + z, g); O[g] = `${(100 * w / m).toFixed(0)}%`; } console.log(`${TRYB}${BEZ === '-' ? '' : ' bez ' + BEZ}: wygrane: los ${O.los}, odruch ${O.odruch}, myśli ${O.mysli} (${N} partii, ${PR} prób), ${((Date.now() - t0) / 1000).toFixed(0)} s`);
