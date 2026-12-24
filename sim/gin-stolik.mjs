// Gin na Stoliku: bot z rady kontra inni gracze, całe mecze (do 15 albo do 100), miejsca na zmianę. mocni.mjs się tu nie nadaje: rada nie zależy od liczby prób, więc obie strony grają tak samo.
// node sim/gin-stolik.mjs [meczów] [bez|oczka] [A] [B]   gracze: rada, prosty (słaby z sim/pom-inne.js: najmniej luźnych, puka od razu), drzewo (bot.js bez rady, PROB prób), lustro = rada kontra rada
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os';
const PROB = +process.env.PROB || 200;
if (isMainThread) {
  const [N, punkty, A, B] = [+(process.argv[2] || 400), process.argv[3] || 'bez', process.argv[4] || 'rada', process.argv[5] || 'prosty'], W = os.cpus().length, t0 = Date.now();
  const S = (await Promise.all(Array.from({ length: W }, (_, i) => new Promise((ok, zle) => { const w = new Worker(new URL(import.meta.url), { workerData: { punkty, A, B, od: i * 100000 + 1, ile: Math.ceil(N / W) } }); w.on('message', ok); w.on('error', zle); })))).flat();
  const n = S.length, w = S.filter(x => x.w).length / n, sum = f => S.reduce((a, x) => a + f(x), 0), r = sum(x => x.r);
  console.log(`gin ${punkty}: ${A} kontra ${B}: ${(100 * w).toFixed(1)}% z ${n} meczów (±${(196 * Math.sqrt(w * (1 - w) / n)).toFixed(1)}), rozdań na mecz ${(r / n).toFixed(1)}, nieważne ${(100 * sum(x => x.nw) / r).toFixed(1)}%, giny A ${(100 * sum(x => x.gin[0]) / r).toFixed(0)}% B ${(100 * sum(x => x.gin[1]) / r).toFixed(0)}%, puka A ${(100 * sum(x => x.puk[0]) / r).toFixed(0)}% B ${(100 * sum(x => x.puk[1]) / r).toFixed(0)}%; ${((Date.now() - t0) / 1000).toFixed(0)} s`);
} else {
  const { punkty, A, B, od, ile } = workerData;
  const G = (await import('../stolik/gry/gin.js')).default, { mysl } = await import('../stolik/wspolne/bot.js'), { nowyMecz, domyslne } = await import('../stolik/wspolne/stol.js'), { los } = await import('../stolik/wspolne/los.js'), { podzial } = await import('../stolik/wspolne/remik.js'), { R } = await import('../stolik/wspolne/karty.js');
  const bezRady = { ...G, rada: null }, oc = punkty === 'oczka', W = oc ? k => Math.min(10, R(k)) : () => 1, d = t => podzial(t, { kara: W }).kara;
  const odrzuc = (t, w) => { let b = null, bv = 1e9; for (const c of t) { if (c === w) continue; const v = d(t.filter(x => x !== c)) - W(c) * .01; if (v < bv) { bv = v; b = c; } } return b; };
  const prosty = s => { const h = s.rece[s.tura], L = G.ruchy(s); if (L.length === 1) return L[0]; if (s.faza !== 'odrzuc') { const t = [...h, s.odrz.at(-1)], c = odrzuc(t, s.odrz.at(-1)); return d(t.filter(x => x !== c)) < d(h) - (oc ? 1 : 0) ? 'odrzut' : s.faza === 'oferta' ? 'pas' : 'stos'; } const c = odrzuc(h, s.wzial); return L.find(x => x.puk && x.k === c) || c; };
  const P = [];
  for (let i = 0; i < ile; i++) {
    const z = od + i, rnd = los(z * 7 + 3), m = nowyMecz(G, { ...domyslne(G), punkty }, z), a = i % 2, x = { r: 0, nw: 0, gin: [0, 0], puk: [0, 0] }, G2 = { rada: s => G.rada(s, rnd), prosty, drzewo: s => mysl(bezRady, s, { prob: PROB, ms: 1e9, los: rnd }).r }; m.punkty = [0, 0];
    for (let nr = 0; nr < 200 && !G.koniecMeczu(m); nr++) { m.nr = nr; const s = G.rozdaj(m, los(z * 101 + nr)); while (!s.koniec) G.graj(s, G2[s.tura === a ? A : B](s)); const p = G.wynik(s).punkty; m.punkty[0] += p[0]; m.punkty[1] += p[1]; x.r++; if (s.niewazne) x.nw++; else { const q = s.puka === a ? 0 : 1; x.puk[q]++; if (s.rozl.gin) x.gin[q]++; } }
    x.w = m.punkty[a] > m.punkty[1 - a]; P.push(x);
  }
  parentPort.postMessage(P);
}
