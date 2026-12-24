// „Słabszy przeciwnik” (stolik/wspolne/bot.js, POMYLKI): zwykły bot na miejscu 0 przeciw słabszym (partner gra jak zwykle), każda gra z domyślnymi opcjami.
// Obok to samo z rywalami zwykłymi, z tych samych rozdań: o ile słabszy oddaje. Rozdanie wygrane: więcej punktów od najlepszego rywala, remis pół.
// node sim/slabszy.mjs [rozdań] [gra...]   (z katalogu głównego; PROB; LIMIT: sekund; Q: szansa pomyłki, OPC='{"tryb":"2"}')
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os'; import { SPIS } from '../stolik/gry/spis.js';
const PROB = +process.env.PROB || 200, OPC = JSON.parse(process.env.OPC || '{}');
if (isMainThread) {
  const N = +(process.argv[2] || 60), W = Math.max(1, os.cpus().length - 1), gry = process.argv.length > 3 ? process.argv.slice(3) : SPIS.flatMap(x => x.gry).filter(g => typeof g === 'string');
  const Z = Array.from({ length: Math.ceil(N / 2) }, (_, i) => gry.map(g => ({ g, od: i * 2 + 1 }))).flat(), w = {}, t0 = Date.now(), LIMIT = 1000 * (+process.env.LIMIT || 60); // po 2 rozdania, gry na zmianę: po LIMIT sekund kończy z tym, co jest
  await Promise.all(Array.from({ length: W }, () => new Promise((ok, zle) => { const x = new Worker(new URL(import.meta.url), { workerData: 1 }), dalej = () => Z.length && Date.now() - t0 < LIMIT ? x.postMessage(Z.shift()) : (x.terminate(), ok()); x.on('message', o => { const a = w[o.g] ||= { ile: 0, sl: 0, zw: 0, rs: 0, kw: 0, ms: 0, blad: '' }; for (const k of ['ile', 'sl', 'zw', 'rs', 'kw', 'ms']) a[k] += o[k]; a.blad ||= o.blad; dalej(); }); x.on('error', zle); dalej(); })));
  for (const [g, a] of Object.entries(w)) console.log(a.blad ? `${g_(g)} ${a.blad}` : `${g_(g)} wygrane ze słabszym ${pc(a.sl, a.ile)}, ze zwykłym ${pc(a.zw, a.ile)} (${a.ile} rozdań), zysk ${(a.rs / a.ile).toFixed(1)} ± ${(Math.sqrt(Math.max(0, a.kw / a.ile - (a.rs / a.ile) ** 2) / a.ile)).toFixed(1)} pkt na rozdanie; ${(a.ms / 1000).toFixed(0)} s rdzenia`);
} else {
  const { mysl, kto, POMYLKI } = await import('../stolik/wspolne/bot.js'), { nowyMecz, domyslne } = await import('../stolik/wspolne/stol.js'), { los } = await import('../stolik/wspolne/los.js'), Q = +process.env.Q || POMYLKI;
  parentPort.on('message', async ({ g, od }) => {
    const x = { g, ile: 0, sl: 0, zw: 0, rs: 0, kw: 0, ms: 0, blad: '' }, t0 = performance.now();
    try {
      const G = (await import(`../stolik/gry/${g}.js`)).default, o = { ...domyslne(G), ...OPC };
      for (let z = od; z < od + 2; z++) { let ro = 0; for (const slabszy of [Q, 0]) {
        const m = nowyMecz(G, o, z), s = G.rozdaj(m, los(z * 101)), rnd = los(z * 7 + 3); if (m.n < 2) { x.blad = 'bez rywala'; break; }
        while (!s.koniec) { const a = G.automat && G.automat(s, rnd); if (a !== null && a !== undefined && a !== false) { G.graj(s, a); continue; } const L = G.ruchy(s), p = kto(G, s); if (L.length === 1) { G.graj(s, L[0]); continue; } const w = mysl(G, s, { prob: PROB, ms: 1e9, los: rnd, slabszy: p ? slabszy : 0 }); G.graj(s, w.r); }
        const u = G.wynik(s).punkty, r = u.slice(1).filter((_, i) => !partner(G, s, i + 1)), v = u[0] > Math.max(...r) ? 1 : u[0] === Math.max(...r) ? .5 : 0; if (!r.length) { x.blad = 'kooperacja'; break; } const d = u[0] - r.reduce((a, b) => a + b, 0) / r.length; if (slabszy) { x.ile++; x.sl += v; ro = d; } else { x.zw += v; x.rs += ro - d; x.kw += (ro - d) ** 2; }
      } if (x.blad) break; }
    } catch (e) { x.blad = 'BŁĄD ' + e.stack.split('\n').slice(0, 5).join(' '); }
    x.ms = performance.now() - t0; parentPort.postMessage(x);
  });
}
function partner(G, s, p) { const n = s.n || s.rece?.length || 2; return n === 4 && ['automa', 'minibridge', 'openwhist', 'spades', 'piecset', 'kanasta', 'tichu', 'concerto'].includes(G.id) && p === 2; }
function pc(a, b) { return `${(100 * a / Math.max(1, b)).toFixed(0)}%`; } function g_(x) { return x.padEnd(12); }
