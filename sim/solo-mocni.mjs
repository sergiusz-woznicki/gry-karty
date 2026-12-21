// Gry solo ze Stolika: mocny bot (PROB prób) i słaby (SLABY) na tych samych rozdaniach, warianty opcji. Wynik: % wygranych obu i różnica.
// node sim/solo-mocni.mjs gra [gier] '[{opcje}, {opcje}]'   (z katalogu głównego; równolegle; wygrana = s.wygrana, a bez niej punkty > 0)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os';
const PROB = +process.env.PROB || 200, SLABY = +process.env.SLABY || 15;
if (isMainThread) {
  const gra = process.argv[2], N = +(process.argv[3] || 200), WAR = JSON.parse(process.argv[4] || '[{}]'), W = os.cpus().length, t0 = Date.now();
  for (const O of WAR) {
    const S = (await Promise.all(Array.from({ length: W }, (_, i) => new Promise((ok, zle) => { const w = new Worker(new URL(import.meta.url), { workerData: { gra, O, od: i * 1000 + 1, ile: Math.ceil(N / W) } }); w.on('message', ok); w.on('error', zle); })))).flat();
    const m = S.filter(x => x[0]).length, s = S.filter(x => x[1]).length, n = S.length, pr = x => (100 * x / n).toFixed(0);
    console.log(`${gra} ${JSON.stringify(O)}: gier ${n}: mocny ${pr(m)}%, słaby ${pr(s)}%, różnica ${pr(m - s)} pkt (±${(100 * Math.sqrt(2 * .25 / n)).toFixed(0)}); ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
} else {
  const { gra, O, od, ile } = workerData;
  const G = (await import(`../stolik/gry/${gra}.js`)).default, { mysl } = await import('../stolik/wspolne/bot.js'), { nowyMecz, domyslne } = await import('../stolik/wspolne/stol.js'), { los } = await import('../stolik/wspolne/los.js');
  const o = { ...domyslne(G), ...O }, P = [];
  for (let i = 0; i < ile; i++) {
    const z = od + i, x = [];
    for (const prob of [PROB, SLABY]) {
      const m = nowyMecz(G, o, z), s = G.rozdaj(m, los(z * 101)), rnd = los(z * 7 + 3);
      while (!s.koniec) { const L = G.ruchy(s); G.graj(s, L.length === 1 ? L[0] : mysl(G, s, { prob, ms: 1e9, los: rnd }).r); }
      x.push(s.wygrana !== undefined ? !!s.wygrana : G.wynik(s).punkty[0] > 0);
    }
    P.push(x);
  }
  parentPort.postMessage(P);
}
