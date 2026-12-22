// Feast Regale (Á. Plesznivy), solo. node sim/uczta.mjs [rozdań] [szerokość]
// Miejsca 0-11 zgodnie z zegarem: 0 lewy szczyt, 1-5 góra, 6 prawy szczyt, 7-11 dół (od prawej). Potrawy 0-4 od lewej.
const N = +process.argv[2] || 100, W = +process.argv[3] || 300;
const rnd = z => () => { z = (z + 0x6D2B79F5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const S = k => k >> 4, R = k => k & 15, naprz = i => i === 0 ? 6 : i === 6 ? 0 : 12 - i, SAS = Array.from({ length: 12 }, (_, i) => [(i + 11) % 12, (i + 1) % 12, naprz(i)]), POT = i => i === 0 ? 0 : i === 6 ? 4 : i < 6 ? i - 1 : 11 - i;
export function rozdaj(l) { const tas = t => { for (let i = t.length - 1; i; i--) { const j = Math.floor(l() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; }; const f = [], g = []; for (let s = 0; s < 4; s++) { for (const r of [1, 3, 5, 7, 9, 10]) f.push(s << 4 | r); for (const r of [11, 12, 13]) g.push(s << 4 | r); } tas(f); tas(g);
  const s = { m: f.splice(0, 12), p: f.splice(0, 5), g: Array(12).fill(0), t: 0 }; for (const i of [0, 2, 4, 6, 9]) s.g[i] = g.shift(); s.q = f.flatMap((x, i) => [x, g[i]]); return s; }
export const zadowolony = (s, i) => { const k = s.g[i], r = R(k), c = S(k); if (r === 13) return SAS[i].every(j => R(s.m[j]) <= R(s.m[i])); if (r === 11) return R(s.m[i]) <= 5 && SAS[i].some(j => R(s.g[j]) === 12); if (SAS[i].some(j => R(s.g[j]) === 12)) return false; let n = (S(s.m[i]) === c) + (S(s.p[POT(i)]) === c); for (const j of SAS[i]) n += (S(s.m[j]) === c) + (s.g[j] && S(s.g[j]) === c ? 1 : 0); return n >= 3; };
const ile = s => { let n = 0; for (let i = 0; i < 12; i++) if (s.g[i] && zadowolony(s, i)) n++; return n; };
export function nast(s) { const k = s.q[s.t], W = [], wst = []; const kop = () => ({ m: [...s.m], p: [...s.p], g: [...s.g], t: s.t + 1, q: s.q });
  if (R(k) > 10) { for (let i = 0; i < 12; i++) if (!s.g[i]) { const d = kop(); d.g[i] = k; wst.push(d); } } else { for (let i = 0; i < 12; i++) if (!s.g[i]) { const d = kop(); d.m[i] = k; wst.push(d); } for (let i = 0; i < 5; i++) { const d = kop(); d.p[i] = k; wst.push(d); } }
  for (const d of wst) { W.push(d); for (let i = 0; i < 12; i++) if (s.g[i] && S(s.g[i]) === S(k)) for (let j = 0; j < 12; j++) if (!d.g[j] ) { const e = { ...d, g: [...d.g] }; e.g[j] = e.g[i]; e.g[i] = 0; W.push(e); } } return W; }
const klucz = s => s.m.join() + '|' + s.p.join() + '|' + s.g.join();
export function wiazka(s, W, l) { let B = [s]; while (B[0].t < 14) { const m = new Map(); for (const x of B) for (const y of nast(x)) { const k = klucz(y); if (!m.has(k)) { y.v = ile(y) + l() * .9; m.set(k, y); } } B = [...m.values()].sort((a, b) => b.v - a.v).slice(0, W); } return Math.max(...B.map(ile)); }
if (process.argv[1]?.endsWith('uczta.mjs')) { const w = {}, sr = {}, h = {}; let roz = 0, c = 0;
  for (let z = 1; z <= N; z++) { const l = rnd(z * 7919), s = rozdaj(l); for (const [n, sz] of [['los', 0], ['zachlanny', 1], ['w10', 10], ['w' + W, W]]) { let v; if (!sz) { let x = s; while (x.t < 14) { const L = nast(x); roz += L.length; c++; x = L[Math.floor(l() * L.length)]; } v = ile(x); } else v = wiazka(s, sz, l); w[n] = (w[n] || 0) + (v === 12); sr[n] = (sr[n] || 0) + v / N; } }
  console.log({ rozdan: N, wygrane: w, zadowoleni: sr, ruchow_na_karte: (roz / c).toFixed(0) }); }
