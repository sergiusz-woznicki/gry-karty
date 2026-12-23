// A Matter of Honor (Edin Mujadžević, 2023), 2 os: silnik i pomiar. node sim/honor.mjs [partii] [prób] [ziarno]
// Pytania: czy da się tylko atakować (rush), czy zły draft przegrywa, czy zaczynający ma przewagę, ile trwa partia, czy rynek żyje.
import { S, R, K, usun } from '../stolik/wspolne/karty.js'; import { los, tasuj } from '../stolik/wspolne/los.js'; import { kopia, mysl } from '../stolik/wspolne/bot.js';
// FIX=pik: ♠ użyty do obrony wypada z gry; FIX=przebicie: zablokowany cios i tak zabiera co najmniej 1 życie
const FIX = process.env.FIX || ''; const fig = k => R(k) > 10 && R(k) < 14, prem = (s, p, c) => { const f = s.fig[p][c]; return f ? R(f) - 10 : 0; }, sila = (s, p, k) => R(k) + prem(s, p, S(k));
const liczba = (s, c) => s.licz[c][0], cena = (s, k) => fig(k) || R(k) === 14 ? (liczba(s, S(k)) === undefined ? 11 : R(liczba(s, S(k))) + 1) : R(k);
const oferta = s => { const o = []; for (let c = 0; c < 4; c++) { if (s.licz[c].length) o.push(s.licz[c][0]); if (s.figs[c].length) o.push(s.figs[c][0]); if (s.asy.includes(K(c, 14))) o.push(K(c, 14)); } return o; };
const rnd = s => () => { s.z = (s.z * 1103515245 + 12345) % 2147483648; return s.z / 2147483648; };
function dobierz(s, p) { while (s.rece[p].length < 4) { if (!s.tal[p].length) { if (!s.odrz[p].length) break; s.tal[p] = tasuj(s.odrz[p], rnd(s)); s.odrz[p] = []; } s.rece[p].push(s.tal[p].pop()); } }
const dalej = s => { s.czyja = 1 - s.czyja; s.tura = s.czyja; s.nr++; s.faza = 'gra'; if (s.nr >= 240) { s.koniec = true; s.win = -1; } };
export const G = {
  rozdaj(l, start = 0, draft = true) { const t = tasuj([0, 1, 2, 3].flatMap(c => [2, 3, 4, 5].map(r => K(c, r))), l), s = { n: 2, rece: [t.slice(0, 8), t.slice(8)], tal: [[], []], odrz: [[], []], fig: [[0, 0, 0, 0], [0, 0, 0, 0]], zyc: [10, 10], licz: [0, 1, 2, 3].map(c => [6, 7, 8, 9, 10].map(r => K(c, r))), figs: [0, 1, 2, 3].map(c => [11, 12, 13].map(r => K(c, r))), asy: [0, 1, 2, 3].map(c => K(c, 14)), wyb: [0, 0], dr: [[], []], faza: 'draft', czyja: start, tura: 0, nr: 0, atak: 0, koniec: false, win: -1, z: Math.floor(l() * 1e9) };
    if (!draft) { s.dr = s.rece; s.rece = [[], []]; startuj(s); } return s; },
  ruchy(s) { const p = s.tura, h = s.rece[p]; if (s.koniec) return []; if (s.faza === 'draft') return h.slice(); if (s.faza === 'obrona') return ['przyjmij', ...h.filter(k => S(k) === 3 && !fig(k) && R(k) < 14)];
    const L = []; for (const k of h) { if (fig(k)) L.push({ a: 'fig', k }); else if (R(k) === 14) L.push({ a: 'as', k }); else if (S(k) === 0) L.push({ a: 'cios', k }); else if (S(k) === 2) L.push({ a: 'lecz', k }); else if (S(k) === 1) for (const x of oferta(s)) if (cena(s, x) - sila(s, p, k) < s.zyc[p]) L.push({ a: 'kup', k, x }); L.push({ a: 'precz', k }); } return L.length ? L : ['nic']; },
  graj(s, r) { const p = s.tura, q = 1 - p, h = s.rece[p];
    if (s.faza === 'draft') { s.wyb[p] = r; if (!p) { s.tura = 1; return; } for (const x of [0, 1]) { usun(s.rece[x], s.wyb[x]); s.dr[x].push(s.wyb[x]); } s.rece.reverse(); s.tura = 0; if (!s.rece[0].length) startuj(s); return; }
    if (s.faza === 'obrona') { let d = s.atak; if (r !== 'przyjmij') { d -= sila(s, p, r); usun(h, r); if (FIX !== 'pik') s.odrz[p].push(r); dobierz(s, p); if (FIX === 'przebicie') d = Math.max(1, d); } if (d > 0) s.zyc[p] -= d; if (s.zyc[p] <= 0) { s.koniec = true; s.win = q; return; } return dalej(s); }
    if (r === 'nic') { return dalej(s); } usun(h, r.k); const c = S(r.k);
    if (r.a === 'fig') { if (s.fig[p][c]) s.odrz[p].push(s.fig[p][c]); s.fig[p][c] = r.k; } else if (r.a !== 'precz') s.odrz[p].push(r.k);
    if (r.a === 'as' && s.fig[q][c]) { s.odrz[q].push(s.fig[q][c]); s.fig[q][c] = 0; } if (r.a === 'lecz') s.zyc[p] = Math.min(10, s.zyc[p] + sila(s, p, r.k));
    if (r.a === 'kup') { s.zyc[p] -= Math.max(0, cena(s, r.x) - sila(s, p, r.k)); const x = r.x, e = S(x); if (fig(x)) s.figs[e].shift(); else if (R(x) === 14) usun(s.asy, x); else s.licz[e].shift(); s.odrz[p].push(x); }
    dobierz(s, p); if (r.a === 'cios') { s.atak = sila(s, p, r.k); s.faza = 'obrona'; s.tura = q; return; } dalej(s); },
  losuj(s, ja, l) { const d = kopia(s), q = 1 - ja; d.z = Math.floor(l() * 1e9); if (s.faza === 'draft') return d; tasuj(d.tal[ja], l); const u = tasuj([...s.rece[q], ...s.tal[q]], l); d.rece[q] = u.splice(0, s.rece[q].length); d.tal[q] = u; return d; },
  horyzont: 60, ocena(s) { if (s.koniec) return s.win < 0 ? [0, 0] : s.win ? [-1, 1] : [1, -1]; const v = Math.tanh((s.zyc[0] - s.zyc[1]) * .15 + (moc(s, 0) - moc(s, 1)) * .08) * .9; return [v, -v]; },
  szybki: (s, L, l) => { let t = 0; const W = L.map(r => { const w = waga(s, r); t += w; return w; }); let x = l() * t; for (let i = 0; i < L.length; i++) if ((x -= W[i]) <= 0) return L[i]; return L[L.length - 1]; },
};
const wszystkie = (s, p) => [...s.rece[p], ...s.tal[p], ...s.odrz[p]], moc = (s, p) => { const t = wszystkie(s, p); return t.reduce((a, k) => a + (fig(k) ? 5 : R(k) === 14 ? 3 : R(k)), 0) / Math.max(4, t.length) * 2 + s.fig[p].reduce((a, k) => a + (k ? R(k) - 9 : 0), 0); };
function startuj(s) { for (const p of [0, 1]) { s.tal[p] = tasuj(s.dr[p].slice(), rnd(s)); s.rece[p] = []; dobierz(s, p); } s.faza = 'gra'; s.tura = s.czyja; }
function waga(s, r) { const p = s.tura; if (s.faza === 'draft') return [3, 5, 2, 2][S(r)] * R(r); if (r === 'przyjmij') return s.atak >= s.zyc[p] ? .01 : 2; if (r === 'nic') return 1; if (typeof r === 'number') return Math.min(s.atak, sila(s, p, r)) * 1.5; const v = sila(s, p, r.k);
  return { cios: v >= s.zyc[1 - p] ? 60 : v * 1.2, lecz: Math.min(v, 10 - s.zyc[p]) + .1, kup: Math.max(.2, 7 - 2.5 * Math.max(0, cena(s, r.x || 0) - v)) / 6 * (S(r.x ?? 0) === 0 ? 2 : 1), precz: R(r.k) < 4 ? 1 : .1, fig: 9, as: s.fig[1 - p][S(r.k)] ? 8 : .1 }[r.a]; }
// style: rush = zawsze najmocniejszy cios, inaczej kupuje najdroższy ♣ bez dopłaty większej niż 2; mistrz = drzewo
export const STYL = {
  mistrz: pr => (s, l) => { const L = G.ruchy(s); return L.length < 2 ? L[0] : mysl(G, s, { prob: pr, ms: 1e9, los: l }).r; }, slaby: () => (s, l) => G.szybki(s, G.ruchy(s), l),
  rush: () => (s, l) => { const p = s.tura, L = G.ruchy(s); if (s.faza === 'draft') return L.slice().sort((a, b) => (S(b) === 0) * 20 + (S(b) === 1) * 10 + R(b) - (S(a) === 0) * 20 - (S(a) === 1) * 10 - R(a))[0]; if (s.faza === 'obrona') return L.at(-1); const f = L.find(r => r.a === 'fig' && S(r.k) === 0); if (f) return f; const c = L.filter(r => r.a === 'cios').sort((a, b) => R(b.k) - R(a.k))[0]; if (c) return c; const k = L.filter(r => r.a === 'kup' && S(r.x) === 0 && cena(s, r.x) - sila(s, p, r.k) <= 2).sort((a, b) => R(b.x) - R(a.x))[0]; return k || L.filter(r => r.a === 'precz').sort((a, b) => R(a.k) - R(b.k))[0] || L[0]; },
};
if (process.argv[1].endsWith('honor.mjs')) {
  const N = +process.argv[2] || 40, PR = +process.argv[3] || 300, Z = +process.argv[4] || 0, tryb = process.argv[5] || 'rowni';
  const w = { start: 0, a: 0, rem: 0, tur: 0, zyc: 0, akc: {}, kup: {}, dop: 0, kupna: 0, blokad: 0, karo: 0, karoG: 0, las: 0, zost: 0 };
  for (let i = 0; i < N; i++) { const l = los(Z + i * 7 + 1), s = G.rozdaj(los(Z + (i >> 1) * 13 + 5), i & 1, tryb !== 'bezdraftu'), A = STYL.mistrz(PR), B = tryb === 'rush' ? STYL.rush() : tryb === 'slaby' ? STYL.slaby() : A; let dr = 0;
    while (!s.koniec) { const f = s.faza, p = s.tura, r = (p ? B : A)(s, l); if (f === 'gra' && !dr) { dr = 1; const d = x => s.dr[x].filter(k => S(k) === 1).reduce((a, k) => a + R(k), 0); w._d = d(0) - d(1); }
      if (f === 'gra' && typeof r === 'object') { w.akc[r.a] = (w.akc[r.a] || 0) + 1; if (r.a === 'kup') { w.kupna++; w.dop += Math.max(0, cena(s, r.x) - sila(s, p, r.k)); const x = (fig(r.x) ? 'fig' : R(r.x) === 14 ? 'as' : 'licz') + '♣♦♥♠'[S(r.x)]; w.kup[x] = (w.kup[x] || 0) + 1; } } if (f === 'obrona' && r !== 'przyjmij') w.blokad++; G.graj(s, r); }
    if (s.win < 0) w.rem++; else { if (s.win === (i & 1)) w.start++; if (!s.win) w.a++; if (w._d) { w.karoG++; if ((w._d > 0) === (s.win === 0)) w.karo++; } } w.tur += s.nr; w.zost += oferta(s).length; }
  const T = Object.values(w.akc).reduce((a, b) => a + b, 0), pc = (x, y = N) => (100 * x / y).toFixed(0) + '%';
  console.log(`${tryb} N=${N} prób=${PR}: zaczynający ${pc(w.start)}, gracz A ${pc(w.a)}, remis ${pc(w.rem)}, tur ${(w.tur / N).toFixed(1)}, lepsze ♦ po drafcie wygrywa ${pc(w.karo, w.karoG)} | ${Object.entries(w.akc).map(([k, v]) => `${k} ${pc(v, T)}`).join(' ')} obron/partię ${(w.blokad / N).toFixed(1)} | kupna ${(w.kupna / N).toFixed(1)}, dopłata śr. ${(w.dop / w.kupna).toFixed(1)}: ${Object.entries(w.kup).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / N).toFixed(1)}`).join(' ')}`);
}
