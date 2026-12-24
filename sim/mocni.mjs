// Mocna para (miejsca 0 i 2) przeciw słabej w grze w parach, warianty opcji: wygrane meczu z K rozdań, przewaga na rozdanie w odchyleniach, % wygranych rozdań.
// Silnik i boty Stolika. Do sprawdzania mechanizmów anty-los (np. większa wymiana w Tichu); losrozdania.mjs dopełnia: ile wyniku rozdania siedzi w kartach.
// node sim/mocni.mjs gra [meczów] [K] '[{opcje}, {opcje}]'   (z katalogu głównego; równolegle; PROB, SLABY: próby botów; ZAMKNIJ=1: rozdania zamykane jak na Stoliku (G.zamknij: wymiana w 358, powtórka po pasach); SOLO=1: każdy na każdego, mocny na miejscu 0, wynik = jego punkty minus średnia reszty, mecz wygrany = najwięcej)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os';
const PROB = +process.env.PROB || 200, SLABY = +process.env.SLABY || 15, SOLO = !!process.env.SOLO, ZAMKNIJ = !!process.env.ZAMKNIJ;
if (isMainThread) {
  const gra = process.argv[2], N = +(process.argv[3] || 64), K = +(process.argv[4] || 8), WAR = JSON.parse(process.argv[5] || '[{}]'), W = os.cpus().length, t0 = Date.now(); if ((await import(`../stolik/gry/${gra}.js`)).default.rada) console.log('UWAGA: gra ma radę (gotową regułę); gdzie rada odpowiada, obie strony grają tak samo bez względu na liczbę prób. Wzór pomiaru z innym graczem: sim/gin-stolik.mjs');
  for (const O of WAR) {
    const S = (await Promise.all(Array.from({ length: W }, (_, i) => new Promise((ok, zle) => { const w = new Worker(new URL(import.meta.url), { workerData: { gra, O, K, od: i * 1000 + 1, ile: Math.ceil(N / W) } }); w.on('message', ok); w.on('error', zle); })))).flat();
    const d = S.flatMap(x => SOLO ? x.d : x), sr = d.reduce((a, b) => a + b, 0) / d.length, sd = Math.sqrt(d.reduce((a, b) => a + (b - sr) ** 2, 0) / d.length), mecz = S.map(x => SOLO ? x.w : x.reduce((a, b) => a + b, 0));
    console.log(`${gra} ${JSON.stringify(O)}: meczów ${S.length} po ${K}: mocni wygrywają ${(100 * mecz.filter(x => x > 0).length / S.length).toFixed(0)}% (remis ${mecz.filter(x => !x).length}); rozdania wygrane ${(100 * d.filter(x => x > 0).length / d.length).toFixed(0)}%; przewaga na rozdanie ${sr.toFixed(1)} = ${(sr / sd).toFixed(2)} odch.; ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
} else {
  const { gra, O, K, od, ile } = workerData;
  const G = (await import(`../stolik/gry/${gra}.js`)).default, { mysl, kto } = await import('../stolik/wspolne/bot.js'), { nowyMecz, domyslne, zamknij } = await import('../stolik/wspolne/stol.js'), { los } = await import('../stolik/wspolne/los.js');
  const o = { ...domyslne(G), ...O }, P = [];
  for (let i = 0; i < ile; i++) {
    const z = od + i, m = nowyMecz(G, o, z), rnd = los(z * 7 + 3), x = [];
    for (let nr = 0, proba = 0; nr < K; nr++, proba++) {
      if (ZAMKNIJ) { if (proba > 3 * K) break; nr = m.nr; } else m.nr = nr; const s = G.rozdaj(m, los(z * 101 + proba));
      while (!s.koniec) { const L = G.ruchy(s); G.graj(s, L.length === 1 ? L[0] : mysl(G, s, { prob: (SOLO ? kto(G, s) === 0 : (kto(G, s) & 1) === 0) ? PROB : SLABY, ms: 1e9, los: rnd }).r); }
      const p = G.wynik(s).punkty; if (ZAMKNIJ) { zamknij(G, m, s); if (m.nr <= nr) { nr--; continue; } } x.push(SOLO ? p[0] - p.slice(1).reduce((a, b) => a + b, 0) / (p.length - 1) : p[0] - p[1]); for (let q = 0; q < p.length; q++) (x.suma ||= [])[q] = (x.suma[q] || 0) + p[q];
    }
    P.push(SOLO ? { d: x, w: x.suma[0] > Math.max(...x.suma.slice(1)) ? 1 : x.suma[0] === Math.max(...x.suma.slice(1)) ? 0 : -1 } : x);
  }
  parentPort.postMessage(P);
}
