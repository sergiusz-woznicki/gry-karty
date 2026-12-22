// Jacks' Dream (Á. Plesznivy): pasjans otwarty, 32 karty 1-8 i cztery walety. node sim/jacks.mjs [rozdań] [limit węzłów]
// Kolumna: lista [ranga, ile] | 'P' (poduszka) | 'J'. Czy da się ułożyć (przeszukanie z pamięcią) i ile wygrywa gracz bez planu.
const N = +process.argv[2] || 200, LIM = +process.argv[3] || 300000;
const rnd = z => () => { z = (z + 0x6D2B79F5) | 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const wierzch = c => c[c.length - 1], doloz = (c, x) => { const t = wierzch(c); if (Array.isArray(x) && Array.isArray(t) && t[0] === x[0]) { t[1] += x[1]; if (t[1] === 4) c[c.length - 1] = 'P'; } else c.push(Array.isArray(x) ? [...x] : x); };
export function rozdaj(l) { const t = []; for (let r = 1; r <= 8; r++) for (let i = 0; i < 4; i++) t.push(r); for (let i = 31; i; i--) { const j = Math.floor(l() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
  const k = Array.from({ length: 5 }, () => []); for (let i = 0; i < 30; i++) doloz(k[i % 5], [t[i], 1]); doloz(k[0], [t[30], 1]); doloz(k[4], [t[31], 1]); return { k, r: 4 }; }
export function ruchy(s, trudniej, solver) { const L = [], pusta = s.k.findIndex(c => !c.length), jOk = (c, j) => !c.includes('J') || (!trudniej && wierzch(c) === 'P');
  if (s.r) s.k.forEach((c, j) => { if ((c.length || j === pusta) && jOk(c)) L.push([-1, j]); });
  s.k.forEach((c, i) => { const x = wierzch(c); if (!x) return; s.k.forEach((d, j) => { if (i === j) return; const t = wierzch(d); if (!t) { if (j === pusta && !(solver && c.length === 1)) L.push([i, j]); return; }
    if (x === 'J' ? jOk(d) : t === 'J' || (Array.isArray(x) && Array.isArray(t) && t[0] === x[0])) L.push([i, j]); }); }); return L; }
export function graj(s, [i, j]) { const d = { k: s.k.map(c => c.map(x => Array.isArray(x) ? [...x] : x)), r: s.r }; if (i < 0) { d.r--; d.k[j].push('J'); } else doloz(d.k[j], d.k[i].pop()); return d; }
export const wygrana = s => !s.r && s.k.filter(c => c.length).length === 4 && s.k.every(c => !c.length || c.join() === 'P,J,P');
const klucz = s => s.k.map(c => c.map(x => Array.isArray(x) ? x.join('') : x).join('.')).sort().join('|');
const ile = s => s.k.reduce((a, c) => a + c.filter(x => x === 'P').length, 0);
const oc = s => { let w = 3 * ile(s) + 1.5 * s.r; for (const c of s.k) { if (!c.length) w += 2; let g = 0; for (const x of c) { if (Array.isArray(x)) w += (x[1] - 1) * .7; else if (x === 'J') w -= .3 * g; g++; } if (c.join().startsWith('P,J')) w += 1; if (c.join() === 'P,J,P') w += 2; } return w; };
export function rozwiaz(s, tr, LIMIT = LIM) { // najlepszy najpierw (kubełki)
  const kub = new Map(), seen = new Set([klucz(s)]); let n = 0, max = -99; const wstaw = (x, g) => { const v = Math.round(4 * (oc(x) - g * .02)); if (!kub.has(v)) kub.set(v, []); kub.get(v).push([x, g]); if (v > max) max = v; }; wstaw(s, 0);
  for (;;) { while (max > -400 && !kub.get(max)?.length) max--; if (max <= -400) return { w: 0, n }; const [x, g] = kub.get(max).pop(); if (++n > LIMIT) return { w: null, n };
    for (const m of ruchy(x, tr, true)) { const y = graj(x, m), k = klucz(y); if (seen.has(k)) continue; seen.add(k); if (wygrana(y)) return { w: 1, n, g: g + 1 }; wstaw(y, g + 1); } } }
if (process.argv[1]?.endsWith('jacks.mjs')) for (const tr of [false, true]) { let w = 0, nie = 0, tk = 0, g = 0, b = [0, 0], nn = [], rr = 0, rc = 0;
  for (let z = 1; z <= N; z++) { const l = rnd(z * 7919), s0 = rozdaj(l), r = rozwiaz(s0, tr); nn.push(r.n); if (r.w) { w++; g += r.g; } else if (r.w === null) tk++; else nie++;
    // gracze bez planu: 0 = na oślep z preferencją par, 1 = najlepszy stan po jednym ruchu; bez powtarzania stanów
    for (const typ of [0, 1]) { let s = s0; const byl = new Set([klucz(s)]); for (let i = 0; i < 300 && !wygrana(s); i++) { const L = ruchy(s, tr).map(m => graj(s, m)).filter(x => !byl.has(klucz(x))); if (!L.length) break; if (typ) { rr += L.length; rc++; } s = typ ? L.map(x => [oc(x) + l() * .3, x]).sort((a, c) => c[0] - a[0])[0][1] : L[Math.floor(l() * L.length)]; byl.add(klucz(s)); } if (wygrana(s)) b[typ]++; } }
  nn.sort((a, c) => a - c); console.log(tr ? 'TRUDNIEJ' : 'ZWYKŁY', { rozdan: N, da_sie: w, nie_da: nie, nie_wiadomo: tk, dlugosc: (g / w).toFixed(1), na_oslep: b[0], zachlanny: b[1], ruchow_do_wyboru: (rr / rc).toFixed(1), wezly_mediana: nn[N >> 1] }); }
