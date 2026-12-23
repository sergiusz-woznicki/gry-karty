// Industry, strojenie wersji wyrównanej (2026-12-24): node sim/industry2.mjs WARIANT [mnożnik]. Szybki gracz zachłanny z wagami kolorów, wagi szukane w turnieju.
// WARIANT, słowa po przecinku: t2 dwie talie | w1 odrzucone wtasowane raz | r równa liczba tur | b2 biura na start | d2+1 dobierasz 2 i 1 za biuro | c5 najwyżej 5 | m3 dom za 3 | s0 biuro 0 pkt i bez przewagi | s1 biuro bez punktu, z przewagą
//   f2 figura w mieście działa jak dwa budynki (i liczy się za dwa) | a różne miasta na start: każdy bierze inny as (♣ ♦ ♥), zaczynający ma 4 karty | p3 przewaga za 3 | e12 koniec, gdy ktoś ma 12 kart w mieście, stos tasowany bez końca | k2 karta za każde 2 biura | fe figura działa podwójnie, ale liczy się raz | h4 drugi gracz ma na start 4 karty
const V = (process.argv[2] || '').split(','), MN = +(process.argv[3] || 1), jest = x => V.includes(x), num = (re, d) => { const m = V.map(x => x.match(re)).find(Boolean); return m ? +m[1] : d; };
const BAZA = num(/^d(\d)\+1$/, 0), CAP = num(/^c(\d+)$/, 99), DOMP = num(/^m(\d)$/, 2), PRZ = num(/^p(\d)$/, 5), BS = num(/^b(\d)$/, 1), H2 = num(/^h(\d)$/, 3), PIKP = jest('s0') || jest('s1') ? 0 : 1, F2 = jest('f2') || jest('fe'), FE = jest('fe'), END = num(/^e(\d+)$/, 0), KB = num(/^k(\d)$/, 1), T2 = jest('t2'), W1 = END ? 9 : num(/^w(\d)$/, 0), RO = jest('r'), AS = jest('a');
let z = 777; const R = () => { z = (z + 0x6D2B79F5) | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const tas = a => { for (let i = a.length; i > 1;) { const j = R() * i-- | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
// karta: kolor*16 + ranga 1..13; kolory 0 kier 1 pik 2 trefl 3 karo
const K = c => c >> 4, W = c => Math.min(10, c & 15), J = c => F2 && (c & 15) > 10 ? 2 : 1, PK = [DOMP, PIKP, 1, 1];
const pkt = (m, r) => { let s = 0; const o = FE ? 4 : 0; for (let i = 0; i < 4; i++) { s += PK[i] * m[i + o]; if (m[i + o] > r[i + o] && !(i === 1 && jest('s0'))) s += PRZ; } return s; };
const dob = m => Math.min(CAP, BAZA + Math.floor(m[1] / KB));
function partia(w, st) {
  const t = []; for (let d = 0; d < (T2 ? 2 : 1); d++) for (let k = 0; k < 4; k++) for (let r = 1; r < 14; r++) t.push(k * 16 + r); tas(t);
  const m = [0, 1].map(() => [0, 0, 0, 0, 0, 0, 0, 0]), wez = (p, k) => { t.splice(t.findIndex(c => K(c) === k && (c & 15) < 11), 1); m[p][k]++; m[p][k + 4]++; }, kart = m => m[4] + m[5] + m[6] + m[7];
  for (const p of [0, 1]) { for (let i = 0; i < BS; i++) wez(p, 1); wez(p, 3); } if (AS) { const x = tas([0, 2, 3]); wez(0, x[0]); wez(1, x[1]); }
  const h = [t.splice(0, AS ? 4 : 3), t.splice(0, H2)], od = []; let zost = W1, g = 0, tur = 0, kon = false; const pojemn = t.length * (1 + W1 * .55);
  for (;;) {
    const a = m[g], b = m[1 - g], H = h[g], q = w[g]; let ile = 0, kasa = 0; const zapas = t.length + zost * 24, f = END ? Math.max(0, 1 - (Math.max(kart(a), kart(b)) - 3) / (END - 3)) : Math.min(1, zapas / pojemn), ost = END ? kon || kart(a) + a[3] >= END : !zost && t.length <= dob(a) + (kon ? 99 : dob(b)) || kon;
    while (ile < a[3]) { const c = Math.max(0, 10 - a[2]), suma = H.reduce((s, x) => s + W(x), kasa); let bi = -1, bv = 0;
      for (let i = 0; i < H.length; i++) { const x = H[i], k = K(x), j = J(x); if (suma - W(x) < c) continue; let v;
        if (ost) { const n = a.slice(); n[k] += j; n[k + 4]++; v = pkt(n, b) - pkt(b, n) - pkt(a, b) + pkt(b, a) + (k === 3 && ile + 1 >= a[3] ? .5 : 0) - .01 * W(x); }
        else { v = (q[k] * f + q[k + 4] * (1 - f)) * j; if (k === 1 && dob(a) >= CAP) v *= .3; v -= q[8] * (W(x) + c) / 10; }
        if (v > bv) { bv = v; bi = i; } }
      if (bi < 0) break; const x = H.splice(bi, 1)[0]; a[K(x)] += J(x); a[K(x) + 4]++; ile++; let d = c - kasa; kasa = 0;
      while (d > 0) { let n = -1; for (let i = 0; i < H.length; i++) if (W(H[i]) >= d && (n < 0 || W(H[i]) < W(H[n]))) n = i; if (n < 0) for (let i = 0; i < H.length; i++) if (n < 0 || W(H[i]) > W(H[n])) n = i; const y = H.splice(n, 1)[0]; od.push(y); d -= W(y); } kasa = -d; }
    if (st) { st.t++; st.pas += !ile; st.bud += ile; } tur++;
    let n = dob(a); while (n-- > 0) { if (!t.length && zost && od.length) { zost--; t.push(...tas(od.splice(0))); } if (!t.length) break; H.push(t.pop()); }
    if (st && tur === 6) { st.bi = m[0][1] - m[1][1]; st.pr = pkt(m[0], m[1]) - pkt(m[1], m[0]); }
    if (!t.length && !(zost && od.length)) kon = true; if (END && kart(a) >= END) kon = true; if (kon && (!RO || g === 1)) break; g = 1 - g; if (tur > 120) break; }
  return [pkt(m[0], m[1]), pkt(m[1], m[0]), m, tur]; }
const mecz = (a, b, n) => { let w = 0; for (let i = 0; i < n; i++) { const o = i & 1, [x, y] = partia(o ? [b, a] : [a, b]); w += x === y ? .5 : (x > y) !== !!o ? 1 : 0; } return w / n; };
const mut = w => w.map((x, i) => i === 8 ? Math.max(0, Math.min(4, x + (R() < .3 ? R() - .5 : 0))) : Math.max(-1, Math.min(12, x + (R() < .4 ? (R() - .5) * 4 : 0))));
const szuk = (w, ok, ref, ile, n) => { for (let i = 0; i < ile; i++) { const q = mut(w); if (!ok(q)) continue; if (ref ? mecz(q, ref, n) > mecz(w, ref, n) + .01 : mecz(q, w, n) > .52) w = q; } return w; };
const S = [[3, 5, 2, 3, 3, 1, 2, 2, 1], [5, 3, 3, 3, 4, 1, 1, 2, 1], [2, 5, 4, 3, 4, 1, 1, 1, 1]].map(w => szuk(w, () => true, null, 130 * MN, 1200)); let B = S[0]; for (const x of S.slice(1)) if (mecz(x, B, 6000) > .5) B = x; B = szuk(B, () => true, null, 100 * MN, 2500);
const n1 = 'HSCD', dr = [], bez = []; for (let k = 0; k < 4; k++) { const w = B.slice(); w[k] = Math.max(w[k], ...[0, 1, 2, 3].filter(j => j !== k).map(j => w[j] + 2)); dr.push(n1[k] + ' ' + Math.round(100 * mecz(szuk(w, x => [0, 1, 2, 3].every(j => j === k || x[j] <= x[k] - 2), B, 50 * MN, 1500), B, 8000))); const u = B.slice(); u[k] = -1; const o = B.map((x, i) => i === k ? -1 : x); bez.push(n1[k] + ' ' + Math.round(100 * mecz(szuk(o, x => x[k] <= 0, B, 40 * MN, 1500), B, 8000))); }
const N = 12000, st = { t: 0, pas: 0, bud: 0 }; let a = 0, an = 0, c = 0, cn = 0, r = 0, p0 = 0, pk = 0, tu = 0, od = 0, bl = 0; const sw = [0, 0, 0, 0], sp = [0, 0, 0, 0];
for (let i = 0; i < N; i++) { st.bi = st.pr = 0; const [x, y, m, t] = partia([B, B], st); if (st.bi && x !== y) { an++; a += (st.bi > 0) === (x > y); } if (st.pr && x !== y) { cn++; c += (st.pr > 0) === (x > y); } r += Math.abs(x - y); p0 += x > y ? 1 : x === y ? .5 : 0; pk += x + y; tu += t; bl += Math.abs(x - y) <= 5; for (let k = 0; k < 4; k++) { od += Math.abs(m[0][k] - m[1][k]); sw[k] += m[x >= y ? 0 : 1][k]; sp[k] += m[x >= y ? 1 : 0][k]; } }
const pc = x => Math.round(100 * x); console.log(`${V.join(',').padEnd(28)} drogi ${dr.join(' ')} | bez ${bez.join(' ')} | po 3 turach biura ${pc(a / an)} punkty ${pc(c / cn)} | zacz. ${pc(p0 / N)} tur ${(tu / N / 2).toFixed(1)} pkt ${(pk / N / 2).toFixed(0)} różn. ${(r / N).toFixed(1)} blisko ${pc(bl / N)} pas ${pc(st.pas / st.t)} odmienność ${(od / N).toFixed(1)} | wygr. ${sw.map(v => (v / N).toFixed(1)).join(' ')} przegr. ${sp.map(v => (v / N).toFixed(1)).join(' ')} | ${B.map(x => x.toFixed(1)).join(' ')}`);
