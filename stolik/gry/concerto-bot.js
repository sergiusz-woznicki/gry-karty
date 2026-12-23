// Concerto: układy, punkty i myślenie bota. Bot losuje rękę partnera z niewidzianych kart, waży ją tym, co partner położył (pot: do czego pasuje ta karta w jego ręce), i dla każdej wylosowanej szuka najlepszych dokończeń układu.
import { S, R, K } from '../wspolne/karty.js';
export const NAZWY_U = { sf: 'poker', k4: 'kareta', fh: 'full', fl: 'kolor', st: 'strit', k3: 'trójka', p2: 'dwie pary', p1: 'para', p3: 'trzy pary', x: 'nic' }, WART = { fh: 8, fl: 6, st: 5, k3: 3, p2: 2, p1: 1, x: 0 };
const OKNA = Array.from({ length: 10 }, (_, i) => i ? [i + 1, i + 2, i + 3, i + 4, i + 5] : [14, 2, 3, 4, 5]), bit = r => 1 << r, OM = OKNA.map(o => o.reduce((a, r) => a | bit(r), 0));
const pc = x => { let n = 0; while (x) { x &= x - 1; n++; } return n; };
/** Układ z pięciu kart [{ p, k }]: { t, pkt }. Poker i kareta są warte więcej, gdy złożyli się na nie obaj. */
export function ocen5(t) {
  let m = 0; const c = {}, s0 = S(t[0].k); let kol = true; for (const { k } of t) { m |= bit(R(k)); c[R(k)] = (c[R(k)] || 0) + 1; if (S(k) !== s0) kol = false; } const st = OM.includes(m), w = Object.values(c).sort((a, b) => b - a), ilu = f => { const a = t.filter(x => f(x) && x.p === t[0].p).length, n = t.filter(f).length; return Math.min(a, n - a); };
  if (st && kol) return { t: 'sf', pkt: 10 + 5 * ilu(() => true) }; if (w[0] === 4) { const r = +Object.keys(c).find(x => c[x] === 4); return { t: 'k4', pkt: 8 + 4 * ilu(x => R(x.k) === r) }; }
  const x = w[0] === 3 && w[1] === 2 ? 'fh' : kol ? 'fl' : st ? 'st' : w[0] === 3 ? 'k3' : w[0] === 2 && w[1] === 2 ? 'p2' : w[0] === 2 ? 'p1' : 'x'; return { t: x, pkt: WART[x] };
}
/** Najlepszy układ z sześciu kart, które zostały; trzy pary liczą się jako 6. */
export function resztka(t) { let b = { t: 'x', pkt: 0 }; for (let i = 0; i < t.length; i++) { const x = ocen5(t.filter((_, j) => j !== i)); if (x.pkt > b.pkt) b = x; } const c = {}; for (const { k } of t) c[R(k)] = (c[R(k)] || 0) + 1; if (t.length === 6 && Object.values(c).filter(n => n === 2).length === 3 && b.pkt < 6) b = { t: 'p3', pkt: 6 }; return b; }
// jak dobrze karty T (na stole) i ręka H zapowiadają układ, do którego należy całe T
const vS = [0, 0, 3, 9, 11, 12], v4 = [0, 0, 4, 8, 10], vF = [0, 0, 0, 2, 4, 6], vC = [0, 0, 0, 1.5, 3, 5];
export function pot(T, H) {
  let v = 0; const cs = [0, 0, 0, 0], ct = new Array(15).fill(0), c = new Array(15).fill(0); let tm = 0, am = 0, dubel = false; for (const k of T) { cs[S(k)] |= bit(R(k)); ct[R(k)]++; c[R(k)]++; if (tm & bit(R(k))) dubel = true; tm |= bit(R(k)); } am = tm; for (const k of H) { cs[S(k)] |= bit(R(k)); c[R(k)]++; am |= bit(R(k)); }
  const s0 = S(T[0]), jeden = T.every(k => S(k) === s0); if (jeden) v = Math.max(v, vF[Math.min(5, pc(cs[s0]))]); if (!dubel) for (const o of OM) if ((tm & o) === tm) { v = Math.max(v, vC[pc(am & o)]); if (jeden) v = Math.max(v, vS[pc(cs[s0] & o)]); }
  for (let r = 2; r < 15; r++) if (ct[r] && T.length - ct[r] <= 1) v = Math.max(v, v4[c[r]]); const rt = []; for (let r = 2; r < 15; r++) if (ct[r]) rt.push(r);
  if (rt.length <= 2) { const a = rt[0], A = Math.min(3, c[a]); if (rt.length === 2) { const B = Math.min(3, c[rt[1]]); if (ct[a] <= 3 && ct[rt[1]] <= 3) v = Math.max(v, A + B >= 5 ? 8 : A + B === 4 ? 3.5 : A + B === 3 ? 1.5 : 0); } else for (let r = 2; r < 15; r++) if (r !== a && c[r] > 1) v = Math.max(v, A + Math.min(3, c[r]) >= 5 ? 8 : A > 1 ? 3.5 : 0); }
  return v;
}
// dokończenia układu: T na stole [{ p, k }], J: karty obu partnerów [{ p, k }]; { d: dokładane, pkt }
function dokoncz(T, J, use, tylkoDuze) {
  const o = [], n = 5 - T.length, wg = Array.from({ length: 15 }, () => []), ws = [[], [], [], []], ct = new Array(15).fill(0); for (const x of J) { wg[R(x.k)].push(x); ws[S(x.k)].push(x); } for (const x of T) ct[R(x.k)]++;
  const tani = (a, b) => use.get(a.k) - use.get(b.k), JT = J.slice().sort(tani), dod = d => { if (d.length === n) o.push({ d, pkt: ocen5([...T, ...d]).pkt }); }, dopelnij = (d, zle) => { for (const x of JT) { if (d.length >= n) break; if (!d.includes(x) && !zle.includes(R(x.k))) d.push(x); } return d; };
  for (const t of wg) t.sort(tani); const s0 = T.length ? S(T[0].k) : -1, jeden = T.every(x => S(x.k) === s0), dubel = ct.some(x => x > 1);
  for (let s = 0; s < 4; s++) { if (T.length && (!jeden || s !== s0)) continue; const M = new Map(ws[s].map(x => [R(x.k), x])); if (!dubel) for (const O of OKNA) { if (T.some(x => !O.includes(R(x.k)))) continue; const d = []; let ok = true; for (const r of O) { if (ct[r]) continue; const x = M.get(r); if (!x) { ok = false; break; } d.push(x); } if (ok) dod(d); } if (ws[s].length >= n) dod(ws[s].slice().sort(tani).slice(0, n)); }
  if (!dubel) for (const O of OKNA) { if (T.some(x => !O.includes(R(x.k)))) continue; const d = []; let ok = true; for (const r of O) { if (ct[r]) continue; if (!wg[r].length) { ok = false; break; } d.push(wg[r][0]); } if (ok) dod(d); }
  const inne = r => T.length - ct[r]; for (let r = 2; r < 15; r++) if (ct[r] + wg[r].length === 4 && inne(r) <= 1) { if (wg[r].length === n) dod(wg[r].slice()); else for (const p of [0, 1]) { const f = JT.find(x => (x.p < 2 ? 0 : 1) === p && R(x.k) !== r); if (f) dod([...wg[r], f]); } }
  for (let a = 2; a < 15; a++) { if (ct[a] > 3 || ct[a] + wg[a].length < 3) continue; for (let b = 2; b < 15; b++) { if (a === b || ct[b] > 2 || ct[b] + wg[b].length < 2 || T.length !== ct[a] + ct[b]) continue; dod([...wg[a].slice(0, 3 - ct[a]), ...wg[b].slice(0, 2 - ct[b])]); } }
  if (tylkoDuze) return o;
  for (let a = 2; a < 15; a++) { if (ct[a] <= 3 && ct[a] + wg[a].length >= 3 && 3 - ct[a] <= n) dod(dopelnij(wg[a].slice(0, 3 - ct[a]), [a])); if (ct[a] <= 2 && ct[a] + wg[a].length >= 2 && 2 - ct[a] <= n) dod(dopelnij(wg[a].slice(0, 2 - ct[a]), [a])); }
  for (let a = 2; a < 15; a++) { if (ct[a] > 2 || ct[a] + wg[a].length < 2) continue; for (let b = a + 1; b < 15; b++) { if (ct[b] > 2 || ct[b] + wg[b].length < 2) continue; const d = [...wg[a].slice(0, Math.max(0, 2 - ct[a])), ...wg[b].slice(0, Math.max(0, 2 - ct[b]))]; if (d.length <= n) dod(dopelnij(d, [a, b])); } } dod(dopelnij([], [])); return o;
}
// do czego jeszcze może się przydać karta (żeby na dopełnienie szły bezużyteczne)
function przydatnosc(J) { const cs = [0, 0, 0, 0], c = new Array(15).fill(0), u = new Map(); for (const { k } of J) { cs[S(k)] |= bit(R(k)); c[R(k)]++; } for (const { k } of J) { let v = [0, 0, .7, 3, 9][c[R(k)]]; for (const o of OM) if (o & bit(R(k)) && (cs[S(k)] & o) === o) { v += 10; break; } u.set(k, v + (pc(cs[S(k)]) >= 5 ? .5 : 0)); } return u; }
function dalej(J, ile) { let v = 0; for (let i = 0; i < ile && J.length >= 5; i++) { const u = przydatnosc(J), L = dokoncz([], J, u, true); if (!L.length) return v + (ile - i) * 1.5; let b = null, bv = -99; for (const x of L) { const w = x.pkt - x.d.reduce((a, y) => a + u.get(y.k), 0) * .05; if (w > bv) { bv = w; b = x; } } v += b.pkt; J = J.filter(x => !b.d.includes(x)); } return v; }
const piatki = (J, n) => { const o = [], t = []; const f = i => { if (t.length === n) { o.push(t.slice()); return; } for (let j = i; j <= J.length - (n - t.length); j++) { t.push(J[j]); f(j + 1); t.pop(); } }; f(0); return o; };
/** Oceny ruchów gracza p: Map karta|'pas' -> średnia. st: { T, H: moja ręka, npart: ile kart ma partner, wid: niewidziane, zag: karty partnera w tym układzie z tym, co leżało przed nimi, ile: układów pary po tym, szansa(pkt): czy para wygra rozdanie, gdy ten układ da pkt } */
export function mysl(st, los, { prob = 150, ms = 1e9, wnioski = 1, karaPasu = 2, sygnal = 0, jawne = null } = {}) {
  const { T, H, npart, wid, zag, ile, szansa } = st, t0 = Date.now(), sumy = new Map(), pas = 'pas'; let W = 0; const moje = H.map(k => ({ p: 0, k })), stol = T.map(x => ({ p: x.ja ? 0 : 2, k: x.k })), n = 5 - T.length;
  for (let i = 0; i < prob && (i < 20 || Date.now() - t0 < ms); i++) {
    let P = null, w = 1; const u = wid.slice(); for (let proba = 0; proba < (wnioski && zag.length ? 12 : 1); proba++) { for (let j = 0; j < npart; j++) { const q = j + Math.floor(los() * (u.length - j)); [u[j], u[q]] = [u[q], u[j]]; } P = jawne || u.slice(0, npart); if (jawne || !wnioski || !zag.length) break;
      // prawdopodobieństwo, że z taką ręką położyłby właśnie te karty
      w = 1; let reka = [...P, ...zag.map(z => z.k)]; for (const z of zag) { let naj = 0; const ma = pot([...z.T, z.k], reka.filter(x => x !== z.k)); for (const k of reka) { const v = k === z.k ? ma : pot([...z.T, k], reka.filter(x => x !== k)); if (v > naj) naj = v; } w *= Math.exp(-wnioski * .5 * (naj - ma)); reka = reka.filter(x => x !== z.k); } if (los() < w) break; }
    const J = [...moje, ...P.map(k => ({ p: 2, k }))], use = przydatnosc(J), ost = !ile; let L = ost && J.length <= 11 ? piatki(J, n).map(d => ({ d, pkt: ocen5([...stol, ...d]).pkt })) : dokoncz(stol, J, use, false); if (!L.length) continue;
    if (ost) { L.sort((a, b) => b.pkt - a.pkt); let naj = -99; for (const x of L) { const q = szansa(x.pkt), gora = x.pkt + q * 15; x.v = gora < naj ? gora - 5 : gora - (1 - q) * 10 * resztka(J.filter(y => !x.d.includes(y))).pkt; if (x.v > naj) naj = x.v; } } else { L.sort((a, b) => b.pkt - a.pkt); const baza = dalej(J, ile); L.forEach((x, j) => { x.v = x.pkt + .7 * (j < 7 ? dalej(J.filter(y => !x.d.includes(y)), ile) : baza - Math.min(8, x.d.reduce((a, y) => a + use.get(y.k), 0) * .5) - 1); }); }
    const b = new Map(); let min = 99; for (const x of L) { if (x.v < min) min = x.v; for (const y of x.d) { const g = y.p ? pas : y.k; if (!b.has(g) || b.get(g) < x.v) b.set(g, x.v); } } W++; for (const g of [...H, pas]) sumy.set(g, (sumy.get(g) || 0) + (b.has(g) ? b.get(g) : min - 1));
  }
  const o = new Map(); for (const [g, v] of sumy) o.set(g, v / Math.max(1, W) - (g === pas ? karaPasu : sygnal && T.length < 2 ? -sygnal * pot([...T.map(x => x.k), g], H.filter(x => x !== g)) : 0)); return { o, n: W };
}
