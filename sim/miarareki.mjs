// Miara ręki pod wyrównanie (jak PH w Półbrydżu): na ile proste, policzalne przy stole cechy rąk przewidują wynik rozdania?
// Równe boty grają rozdanie raz; zapisujemy cechy rąk (różnica: moja strona minus przeciwna) i wynik. Raport: korelacja każdej cechy z wynikiem,
// r² najlepszej i wszystkich razem (regresja liniowa). Sufit: udział kart z sim/losrozdania.mjs (Haggis ok. 0,47, Tichu ok. 0,30).
// node sim/miarareki.mjs haggis|tichu|bigtwo|skat [rozdań]   (OPC='{"wersja":"pelny"}' opcje gry; bigtwo 4 os i skat 3 os: cecha i wynik = gracz 0 minus średnia pozostałych)   (z katalogu głównego; PROB=prób bota, domyślnie 60)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os';
const PROB = +process.env.PROB || 60;
if (isMainThread) {
  const gra = process.argv[2] || 'haggis', N = +(process.argv[3] || 400), W = Math.min(os.cpus().length, N), t0 = Date.now();
  const wyn = await Promise.all(Array.from({ length: W }, (_, i) => new Promise((ok, zle) => { const w = new Worker(new URL(import.meta.url), { workerData: { gra, od: i * 1000 + 1, ile: Math.ceil(N / W) } }); w.on('message', ok); w.on('error', zle); })));
  const D = wyn.flat(), n = D.length, nazwy = Object.keys(D[0].c), y = D.map(d => d.y), sr = a => a.reduce((x, z) => x + z, 0) / a.length;
  const kor = (a, b) => { const ma = sr(a), mb = sr(b); let xy = 0, xx = 0, yy = 0; for (let i = 0; i < a.length; i++) { xy += (a[i] - ma) * (b[i] - mb); xx += (a[i] - ma) ** 2; yy += (b[i] - mb) ** 2; } return xy / Math.sqrt(xx * yy); };
  console.log(`${gra}: rozdań ${n}, ${((Date.now() - t0) / 1000).toFixed(0)} s; wynik: odch. std. ${Math.sqrt(sr(y.map(v => (v - sr(y)) ** 2))).toFixed(1)}`);
  for (const k of nazwy) { const x = D.map(d => d.c[k]), r = kor(x, y); console.log(`  ${k.padEnd(28)} korelacja ${r.toFixed(2)}  r² ${(r * r).toFixed(2)}`); }
  // regresja liniowa na wszystkich cechach (równania normalne, eliminacja Gaussa)
  const X = D.map(d => [1, ...nazwy.map(k => d.c[k])]), p = nazwy.length + 1, A = Array.from({ length: p }, (_, i) => Array.from({ length: p + 1 }, (_, j) => j < p ? X.reduce((s, r) => s + r[i] * r[j], 0) : X.reduce((s, r, t) => s + r[i] * y[t], 0)));
  for (let i = 0; i < p; i++) { let m = i; for (let j = i + 1; j < p; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j; [A[i], A[m]] = [A[m], A[i]]; for (let j = 0; j < p; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let k = i; k <= p; k++) A[j][k] -= f * A[i][k]; } }
  const b = A.map((r, i) => r[p] / r[i]), yh = X.map(r => r.reduce((s, v, i) => s + v * b[i], 0)), R = kor(yh, y);
  console.log(`  wszystkie razem: r² ${(R * R).toFixed(2)}; współczynniki: ${nazwy.map((k, i) => `${k} ${b[i + 1].toFixed(1)}`).join(', ')}`);
} else {
  const { gra, od, ile } = workerData;
  const G = (await import(`../stolik/gry/${gra}.js`)).default, { mysl } = await import('../stolik/wspolne/bot.js'), { nowyMecz, domyslne } = await import('../stolik/wspolne/stol.js'), { los } = await import('../stolik/wspolne/los.js'), { S, R } = await import('../stolik/wspolne/karty.js');
  const policz = (t, f) => { const c = {}; for (const k of t) if (f(k)) c[R(k)] = (c[R(k)] || 0) + 1; return c; };
  // cechy jednej ręki: tylko to, co da się policzyć okiem
  const cechyH = r => { const N = r.filter(k => S(k) < 4), c = policz(N, () => true), rangi = Object.keys(c).length, kol = s => new Set(N.filter(k => S(k) === s).map(R));
    const bomby = [0, 1, 2, 3].filter(s => [3, 5, 7, 9].every(x => kol(s).has(x))).length + ([3, 5, 7, 9].every(x => c[x]) ? 1 : 0);
    let ciag = 0; for (let s = 0; s < 4; s++) { let d = 0; for (let x = 2; x <= 10; x++) { d = kol(s).has(x) ? d + 1 : 0; ciag = Math.max(ciag, d); } }
    return { 'różnych rang (mniej=lepiej)': rangi, 'dziewiątki i dziesiątki': (c[9] || 0) + (c[10] || 0), 'rangi po 3+': Object.values(c).filter(v => v >= 3).length, 'bomby 3-5-7-9': bomby, 'najdłuższy ciąg w kolorze': ciag }; };
  const cechyT = r => { const nat = r.filter(k => S(k) < 4), c = policz(nat, () => true), ma = x => r.includes(x);
    const specR = r.filter(k => S(k) === 4).map(R); // 0 Pies, 1 Mahjong, 3 Feniks, 4 Smok
    let pok = 0; for (let s = 0; s < 4; s++) { let d = 0; for (let x = 2; x <= 14; x++) { d = nat.some(k => S(k) === s && R(k) === x) ? d + 1 : 0; if (d >= 5) pok = 1; } }
    let strit = 0, d = 0; for (let x = 2; x <= 14; x++) { d = c[x] ? d + 1 : 0; strit = Math.max(strit, d); }
    return { 'asy': c[14] || 0, 'Smok': specR.includes(4) ? 1 : 0, 'Feniks': specR.includes(3) ? 1 : 0, 'Pies': specR.includes(0) ? 1 : 0, 'bomby': Object.values(c).filter(v => v === 4).length + pok, 'różnych rang (mniej=lepiej)': Object.keys(c).length, 'najdłuższy strit': strit >= 5 ? strit : 0, 'pojedyncze niskie (2-9)': Object.entries(c).filter(([x, v]) => v === 1 && +x <= 9).length }; };
  const cechyB = r => { const c = policz(r, () => true), kol = [0, 1, 2, 3].map(x => r.filter(k => S(k) === x).length);
    return { 'dwójki': c[2] || 0, 'asy': c[14] || 0, 'dwójki i asy': (c[2] || 0) + (c[14] || 0), '2♠': r.some(k => S(k) === 3 && R(k) === 2) ? 1 : 0, 'pary i więcej (rangi)': Object.values(c).filter(v => v >= 2).length, 'trójki i więcej': Object.values(c).filter(v => v >= 3).length, 'kolor 5+': kol.filter(x => x >= 5).length, 'pojedyncze niskie (3-9)': Object.entries(c).filter(([x, v]) => v === 1 && +x >= 3 && +x <= 9).length }; };
  // Skat: walety W♣ W♠ W♥ W♦ = R 11, kolory 0-3 jak w karty.js (3 = ♣); oczka A 11, 10 10, K 4, D 3, W 2
  const cechyS = r => { const ok = { 14: 11, 10: 10, 13: 4, 12: 3, 11: 2 }, W = r.filter(k => R(k) === 11), kol = [0, 1, 2, 3].map(x => r.filter(k => S(k) === x && R(k) !== 11).length), A = r.filter(k => R(k) === 14).length, X = r.filter(k => R(k) === 10).length;
    return { 'walety': W.length, 'W♣ i W♠': W.filter(k => S(k) >= 2).length, 'asy': A, 'dziesiątki': X, 'asy i dziesiątki': A + X, 'walety + asy': W.length + A, 'oczka w ręce': r.reduce((s, k) => s + (ok[R(k)] || 0), 0), 'najdłuższy kolor': Math.max(...kol), 'walety + najdłuższy': W.length + Math.max(...kol), 'PH (A4 K3 D2 W1)': r.reduce((s, k) => s + ({ 14: 4, 13: 3, 12: 2, 11: 1 }[R(k)] || 0), 0), 'skatowe (W2 A1 10 1/2)': 2 * W.length + A + X / 2 }; };
  const o = { ...domyslne(G), ...JSON.parse(process.env.OPC || '{}') }, out = [];
  for (let i = 0; i < ile; i++) {
    const z = od + i, m = nowyMecz(G, gra === 'tichu' ? { ...o, liczenie: 'pelne' } : o, z), s = G.rozdaj(m, los(z * 101)), rnd = los(z * 7 + 1);
    const rece = gra === 'tichu' ? s.rece.map((r, p) => [...r, ...s.reszta[p]]) : s.rece.map(r => r.slice());
    let c; if (gra === 'bigtwo') { const h = rece.map(cechyB); c = Object.fromEntries(Object.keys(h[0]).map(k => [k, h[0][k] - (h[1][k] + h[2][k] + h[3][k]) / 3])); c['zaczynam (3♦)'] = s.tura === 0 ? 1 : 0; }
    else if (gra === 'tichu') { const h = rece.map(cechyT); c = Object.fromEntries(Object.keys(h[0]).map(k => [k, h[0][k] + h[2][k] - h[1][k] - h[3][k]])); }
    else if (gra === 'skat') { const h = rece.map(cechyS); c = Object.fromEntries(Object.keys(h[0]).map(k => [k, h[0][k] - (h[1][k] + h[2][k]) / 2])); c['przodek'] = s.przodek === 0 ? 1 : 0; }
    else { const h = rece.map(cechyH); c = { ...Object.fromEntries(Object.keys(h[0]).map(k => [k, h[0][k] - h[1][k]])), 'zaczynam (1/-1)': s.tura === 0 ? 1 : -1 }; }
    while (!s.koniec) { const L = G.ruchy(s); G.graj(s, L.length === 1 ? L[0] : mysl(G, s, { prob: PROB, ms: 1e9, los: rnd }).r); }
    const p = G.wynik(s).punkty; out.push({ c, y: gra === 'bigtwo' || gra === 'skat' ? p[0] - (p.slice(1).reduce((x, y) => x + y, 0)) / (p.length - 1) : false ? p[0] - (p[1] + p[2] + p[3]) / 3 : p[0] - p[1] });
  }
  parentPort.postMessage(out);
}
