// Ile wynik rozdania zależy od samych kart? To samo rozdanie (ten sam los rozdania) grają dwa razy równe boty, z innym losem myślenia.
// Korelacja wyników gracza 0 (jego punkty minus średnia reszty) między powtórkami ≈ część rozrzutu, którą rozstrzygają karty.
// Wysoka: los rozdania waży dużo, Fotorewanż ma sens. Niska: wynik robi gra (albo szum botów), rewanż niewiele zmieni.
// node sim/losrozdania.mjs gra [rozdań] [opcje JSON]   (z katalogu głównego; PROB=prób bota, domyślnie 60; NR=numer rozdania w meczu, np. dla liczby kart w Oh Hell)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os';
const PROB = +process.env.PROB || 60;
if (isMainThread) {
  const gra = process.argv[2], N = +(process.argv[3] || 64), O = JSON.parse(process.argv[4] || '{}'), W = Math.min(os.cpus().length, N), t0 = Date.now();
  const wyn = await Promise.all(Array.from({ length: W }, (_, i) => new Promise((ok, zle) => { const w = new Worker(new URL(import.meta.url), { workerData: { gra, O, od: i * 1000 + 1, ile: Math.ceil(N / W) } }); w.on('message', ok); w.on('error', zle); })));
  const P = wyn.flat(), n = P.length, sr = a => a.reduce((x, y) => x + y, 0) / n, mx = sr(P.map(p => p[0])), my = sr(P.map(p => p[1]));
  const kxy = sr(P.map(([x, y]) => (x - mx) * (y - my))), kx = sr(P.map(([x]) => (x - mx) ** 2)), ky = sr(P.map(([, y]) => (y - my) ** 2));
  console.log(`${gra} ${JSON.stringify(O)} rozdań ${n}: korelacja powtórek ${(kxy / Math.sqrt(kx * ky)).toFixed(2)}; odch. std. wyniku ${Math.sqrt(kx).toFixed(1)}; ${((Date.now() - t0) / 1000).toFixed(0)} s`);
} else {
  const { gra, O, od, ile } = workerData;
  const G = (await import(`../stolik/gry/${gra}.js`)).default, { mysl } = await import('../stolik/wspolne/bot.js'), { nowyMecz, domyslne } = await import('../stolik/wspolne/stol.js'), { los } = await import('../stolik/wspolne/los.js');
  const o = { ...domyslne(G), ...O }, P = [];
  for (let i = 0; i < ile; i++) {
    const z = od + i, x = [];
    for (const proba of [1, 2]) {
      const m = nowyMecz(G, o, z); m.nr = +process.env.NR || 0; const s = G.rozdaj(m, los(z * 101)), rnd = los(z * 7 + proba * 1e6);
      while (!s.koniec) { const L = G.ruchy(s); G.graj(s, L.length === 1 ? L[0] : mysl(G, s, { prob: PROB, ms: 1e9, los: rnd }).r); }
      const p = G.wynik(s).punkty, ja = p[0], inni = p.length > 1 ? p.slice(1).reduce((a, b) => a + b, 0) / (p.length - 1) : 0; x.push(ja - inni);
    }
    P.push(x);
  }
  parentPort.postMessage(P);
}
