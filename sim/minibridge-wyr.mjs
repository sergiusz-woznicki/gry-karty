// MiniBridge: wyrównanie PH jak w Półbrydżu („Porównawczy”): słabsza para dopisuje k × (różnica PH par). Silnik i boty Stolika, tryb 4 os.
// Zbiera rozdania: różnica PH (para 0 minus para 1), punkty obu par; wyrównanie liczone potem (nie zmienia gry: stała w rozdaniu).
//  A) równe boty: średni wynik rozgrywających wg różnicy PH (skąd k), r².
//  B) mocny (para 0) przeciw słabemu: wygrane mocnego w 8 rozdaniach i szansa słabszej ręki w pojedynczym rozdaniu, bez wyrównania i z nim.
// node sim/minibridge-wyr.mjs [rozdań na część] [mini|pb]   (z katalogu głównego; równolegle)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os';
const ROWNY = 60, MOCNY = 300, SLABY = 15;
if (isMainThread) {
  const N = +(process.argv[2] || 400), pkt = process.argv[3] || 'mini', W = os.cpus().length, t0 = Date.now();
  const zbierz = async czesc => (await Promise.all(Array.from({ length: W }, (_, i) => new Promise((ok, zle) => { const w = new Worker(new URL(import.meta.url), { workerData: { czesc, pkt, od: i * 1000 + 1, ile: Math.ceil(N / W) } }); w.on('message', ok); w.on('error', zle); })))).flat();
  // A: wynik netto rozgrywających (ich punkty minus obrońców) wg różnicy PH d = PH rozgrywających minus obrońców
  const A = await zbierz('A'), netto = r => r.d0 > 0 ? r.p0 - r.p1 : r.p1 - r.p0, dd = r => Math.abs(r.d0);
  const grupy = {}; for (const r of A) { const g = Math.min(20, dd(r) >> 1 << 1); (grupy[g] ||= []).push(netto(r)); }
  console.log(`${pkt}: A) równe boty, ${A.length} rozdań. Różnica PH -> średni wynik netto rozgrywających (n):`);
  console.log(Object.keys(grupy).map(Number).sort((a, b) => a - b).map(g => `${g}-${g + 1}: ${(grupy[g].reduce((a, b) => a + b, 0) / grupy[g].length).toFixed(0)} (${grupy[g].length})`).join('; '));
  const sr = a => a.reduce((x, y) => x + y, 0) / a.length, xs = A.map(dd), ys = A.map(netto), mx = sr(xs), my = sr(ys);
  const b = sr(xs.map((x, i) => (x - mx) * (ys[i] - my))) / sr(xs.map(x => (x - mx) ** 2)), a = my - b * mx, k0 = sr(xs.map((x, i) => x * ys[i])) / sr(xs.map(x => x * x));
  const r2 = 1 - sr(ys.map((y, i) => (y - a - b * xs[i]) ** 2)) / sr(ys.map(y => (y - my) ** 2));
  console.log(`prosta: wynik = ${a.toFixed(0)} + ${b.toFixed(1)} × d (r² ${r2.toFixed(2)}); przez zero: ${k0.toFixed(1)} × d`);
  // B
  const B = await zbierz('B'), ks = pkt === 'pb' ? [[0, 0], [1.5, 0], [1, 6], [1, 4], [1, 0], [0, 12]] : [[0, 0], [20, 0], [22, 0], [15, 70], [10, 100], [0, 200]];
  for (const [k, c] of ks) {
    const wyr = r => { const x = c + k * Math.abs(r.d0); return r.d0 > 0 ? [r.p0, r.p1 + x] : [r.p0 + x, r.p1]; };
    let mw = 0, rem = 0, m = 0, sl = 0, slN = 0, slR = 0, rd = 0, rdN = 0;
    for (let i = 0; i + 8 <= B.length; i += 8) { let s0 = 0, s1 = 0; for (const r of B.slice(i, i + 8)) { const [x, y] = wyr(r); s0 += x; s1 += y; } m++; if (s0 > s1) mw++; else if (s0 === s1) rem++; }
    for (const r of B) { const [x, y] = wyr(r); if (r.d0 <= -4) { slN++; if (x > y) sl++; else if (x === y) slR++; } if (r.d0 >= 4) { rdN++; if (y > x) rd++; } }
    let ra = 0, raN = 0; for (const r of A) { const [x, y] = wyr(r); if (Math.abs(r.d0) >= 4) { raN++; if ((r.d0 > 0 ? y > x : x > y)) ra++; else if (x === y) ra += .5; } }
    console.log(`k ${k} + ${c}: równe boty, słabsza ręka (4+ PH mniej) wygrywa rozdanie ${(100 * ra / raN).toFixed(0)}%`);
    console.log(`B) k ${k} + ${c}: mocny wygrywa ${(100 * mw / m).toFixed(0)}% z ${m} meczów (remisy ${rem}); mocny z ręką słabszą o 4+ PH lepszy w rozdaniu ${(100 * sl / slN).toFixed(0)}% (remis ${(100 * slR / slN).toFixed(0)}%, n ${slN}); słaby z ręką mocniejszą o 4+ PH przegrywa rozdanie ${(100 * rd / rdN).toFixed(0)}%`);
  }
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`);
} else {
  const { czesc, pkt, od, ile } = workerData;
  const G = (await import('../stolik/gry/minibridge.js')).default, { mysl } = await import('../stolik/wspolne/bot.js'), { nowyMecz, domyslne } = await import('../stolik/wspolne/stol.js'), { los } = await import('../stolik/wspolne/los.js');
  const o = { ...domyslne(G), tryb: '4', pkt }, P = [];
  for (let i = 0; i < ile; i++) {
    const z = od + i, m = nowyMecz(G, o, z), s = G.rozdaj(m, los(z * 101 + 7)), rnd = los(z * 7 + 3);
    const sila = () => czesc === 'A' ? ROWNY : (G.steruje(s, s.tura) & 1) === 0 ? MOCNY : SLABY;
    while (!s.koniec) { const L = G.ruchy(s); G.graj(s, L.length === 1 ? L[0] : mysl(G, s, { prob: sila(), ms: 1e9, los: rnd }).r); }
    const p = G.wynik(s).punkty; P.push({ d0: s.ph[0] + s.ph[2] - s.ph[1] - s.ph[3], p0: p[0], p1: p[1] });
  }
  parentPort.postMessage(P);
}
