// Kierki: podawanie 3 kart przed rozdaniami na minus (opcja pas). Silnik i boty Stolika, 4 os.
// Mocny (PROB prób) na miejscu 0 przeciw trzem słabym (SLABY): wygrane partii (przypadek 25%), przewaga na rozdanie w odchyleniach; bez podawania i z nim.
// node sim/kierki-pas.mjs [partii na wariant] [osob]   (z katalogu głównego; równolegle)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os';
const PROB = +process.env.PROB || 300, SLABY = +process.env.SLABY || 20;
if (isMainThread) {
  const N = +(process.argv[2] || 80), osob = +(process.argv[3] || 4), W = os.cpus().length, t0 = Date.now();
  for (const pas of ['nie', 'tak']) {
    const S = (await Promise.all(Array.from({ length: W }, (_, i) => new Promise((ok, zle) => { const w = new Worker(new URL(import.meta.url), { workerData: { pas, osob, od: i * 1000 + 1, ile: Math.ceil(N / W) } }); w.on('message', ok); w.on('error', zle); })))).flat();
    const wyg = S.filter(x => x.w).length, d = S.flatMap(x => x.r), sr = d.reduce((a, b) => a + b, 0) / d.length, sd = Math.sqrt(d.reduce((a, b) => a + (b - sr) ** 2, 0) / d.length);
    const rk = S.flatMap(x => x.rk), sk = rk.reduce((a, b) => a + b, 0) / rk.length;
    console.log(`${osob} os, podawanie ${pas}: partii ${S.length}, mocny wygrywa ${(100 * wyg / S.length).toFixed(0)}%; przewaga na rozdanie ${sr.toFixed(2)} pkt = ${(sr / sd).toFixed(2)} odch.; w rozdaniach na minus ${sk.toFixed(2)}; ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
} else {
  const { pas, osob, od, ile } = workerData;
  const G = (await import('../stolik/gry/kierki.js')).default, { mysl } = await import('../stolik/wspolne/bot.js'), { nowyMecz, zamknij, domyslne } = await import('../stolik/wspolne/stol.js'), { los } = await import('../stolik/wspolne/los.js');
  const P = [];
  for (let i = 0; i < ile; i++) {
    const z = od + i, rnd = los(z * 7 + 3), m = nowyMecz(G, { ...domyslne(G), osob, pas }, z), r = [], rk = [];
    while (!G.koniecMeczu(m)) {
      const s = G.rozdaj(m, los(z * 101 + m.nr));
      while (!s.koniec) { const L = G.ruchy(s); G.graj(s, L.length === 1 ? L[0] : mysl(G, s, { prob: s.tura === 0 ? PROB : SLABY, ms: 1e9, los: rnd }).r); }
      const w = zamknij(G, m, s), x = w.punkty[0] - w.punkty.slice(1).reduce((a, b) => a + b, 0) / (osob - 1); r.push(x); if (s.rozd < 7) rk.push(x);
    }
    const naj = Math.max(...m.punkty); P.push({ w: m.punkty[0] === naj && m.punkty.filter(x => x === naj).length === 1, r, rk });
  }
  parentPort.postMessage(P);
}
