// Wspólne dla remików: układy (te same rangi, ciągi w kolorze) i najlepszy podział ręki na układy i luźne karty.
import { S, R } from './karty.js';
/** Wszystkie układy z kart t: komplety 3-4 tej samej rangi (różne kolory) i ciągi 3+ w kolorze. asWysoki: as (ranga 1) także po królu. */
export function uklady(t, { asWysoki = false } = {}) {
  const out = [], poR = new Map(); for (const k of t) { const r = R(k); if (!poR.has(r)) poR.set(r, []); poR.get(r).push(k); }
  for (const g of poR.values()) { const u = [...new Map(g.map(k => [S(k), k])).values()]; if (u.length >= 3) { if (u.length === 4) out.push(u.slice()); for (let i = 0; i < u.length; i++) if (u.length === 4) out.push(u.filter((_, j) => j !== i)); else out.push(u.slice()); } }
  for (let c = 0; c < 4; c++) {
    const m = new Map(); for (const k of t) if (S(k) === c) { m.set(R(k), k); if (asWysoki && R(k) === 1) m.set(14, k); }
    for (let a = 1; a <= 12; a++) { if (!m.has(a)) continue; const ciag = [m.get(a)]; for (let b = a + 1; b <= 14 && m.has(b); b++) { if (ciag.includes(m.get(b))) break; ciag.push(m.get(b)); if (ciag.length >= 3) out.push(ciag.slice()); } }
  }
  return out;
}
/** Podział ręki: { uklady, luzne } z najmniejszą karą luźnych (kara(k), domyślnie 1 za kartę). */
export function podzial(t, { kara = () => 1, asWysoki = false } = {}) {
  const U = uklady(t, { asWysoki }); let naj = null, nk = Infinity;
  const rek = (i, uzyte, wybrane, k) => {
    if (k >= nk) return; while (i < t.length && uzyte.has(t[i])) i++;
    if (i >= t.length) { nk = k; naj = wybrane.slice(); return; }
    const x = t[i]; for (const u of U) if (u.includes(x) && u.every(y => !uzyte.has(y))) { u.forEach(y => uzyte.add(y)); wybrane.push(u); rek(i + 1, uzyte, wybrane, k); wybrane.pop(); u.forEach(y => uzyte.delete(y)); }
    uzyte.add(x); rek(i + 1, uzyte, wybrane, k + kara(x)); uzyte.delete(x);
  };
  rek(0, new Set(), [], 0); const w = new Set(naj.flat()); return { uklady: naj, luzne: t.filter(k => !w.has(k)), kara: nk };
}
/** Czy karta k pasuje do układu u (dołożenie na koniec ciągu albo do kompletu). */
export function pasuje(u, k, { asWysoki = false } = {}) {
  if (u.every(x => R(x) === R(u[0])) && u.length < 4 && R(k) === R(u[0]) && !u.some(x => S(x) === S(k))) return true;
  if (u.some(x => S(x) !== S(k)) || u.every(x => R(x) === R(u[0]))) return false;
  const r = u.map(R).sort((a, b) => a - b), lo = r[0], hi = r.at(-1); return R(k) === lo - 1 || R(k) === hi + 1 || (asWysoki && R(k) === 1 && hi === 13);
}
