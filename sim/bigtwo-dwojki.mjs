// Big Two, 4 os: wyrównanie wg dwójek (kto dostał dwójki, dopisuje sobie k karnych za każdą). Liczone po fakcie: stała w rozdaniu, gry nie zmienia.
// A) równe boty: ile karnych warta dwójka (regresja). B) mocny (miejsce 0) przeciw trzem słabym, mecz 4 rozdań: wygrane mocnego i rozdania z ręką o 2+ dwójki słabszą.
// node sim/bigtwo-dwojki.mjs [rozdań]   (z katalogu głównego; równolegle)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os';
const ROWNY = 60, MOCNY = 300, SLABY = 15;
if (isMainThread) {
  const N = +(process.argv[2] || 800), W = os.cpus().length, t0 = Date.now();
  const zbierz = async czesc => (await Promise.all(Array.from({ length: W }, (_, i) => new Promise((ok, zle) => { const w = new Worker(new URL(import.meta.url), { workerData: { czesc, od: i * 1000 + 1, ile: Math.ceil(N / W) } }); w.on('message', ok); w.on('error', zle); })))).flat();
  const sr = a => a.reduce((x, y) => x + y, 0) / a.length, wz = (r, k) => r.pk.map((x, p) => x - k * r.d[p]), wzgl = a => a[0] - (a[1] + a[2] + a[3]) / 3;
  const A = await zbierz('A'), xs = A.map(r => wzgl(r.d)), ys = A.map(r => wzgl(r.pk)), mx = sr(xs), my = sr(ys), b = sr(xs.map((x, i) => (x - mx) * (ys[i] - my))) / sr(xs.map(x => (x - mx) ** 2));
  console.log(`A) równe boty, ${A.length} rozdań: dwójka warta ${(-b).toFixed(1)} karnych (wynik = punkty, ujemne karne)`);
  const B = await zbierz('B');
  for (const k of [0, 1, 2, 3, 4]) {
    const vA = A.map(r => wzgl(wz(r, k))), m0 = sr(vA), sd = Math.sqrt(sr(vA.map(v => (v - m0) ** 2)));
    let mw = 0, m = 0; for (let i = 0; i + 4 <= B.length; i += 4) { const s = [0, 0, 0, 0]; for (const r of B.slice(i, i + 4)) wz(r, k).forEach((x, p) => { s[p] += x; }); m++; if (s[0] > Math.max(s[1], s[2], s[3])) mw++; }
    const sl = B.filter(r => r.d[0] <= 0 && r.d.slice(1).some(x => x >= 2)), sw = sl.filter(r => { const w = wz(r, k); return w[0] >= Math.max(...w.slice(1)); }).length;
    const dB = B.map(r => wzgl(wz(r, k))), mB = sr(dB), sB = Math.sqrt(sr(dB.map(v => (v - mB) ** 2)));
    console.log(`k ${k}: równi: rozrzut wyniku ${sd.toFixed(2)}; mocny wygrywa mecz ${(100 * mw / m).toFixed(0)}% z ${m} (przypadek 25%); przewaga na rozdanie ${(mB / sB).toFixed(2)} odch.; mocny bez dwójek przeciw komuś z 2+ najlepszy w rozdaniu ${(100 * sw / sl.length).toFixed(0)}% (n ${sl.length})`);
  }
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`);
} else {
  const { czesc, od, ile } = workerData;
  const G = (await import('../stolik/gry/bigtwo.js')).default, { mysl } = await import('../stolik/wspolne/bot.js'), { nowyMecz, domyslne } = await import('../stolik/wspolne/stol.js'), { los } = await import('../stolik/wspolne/los.js'), { R } = await import('../stolik/wspolne/karty.js');
  const o = { ...domyslne(G), osob: '4' }, P = [];
  for (let i = 0; i < ile; i++) {
    const z = od + i, m = nowyMecz(G, o, z), s = G.rozdaj(m, los(z * 101 + 7)), rnd = los(z * 7 + 3), d = s.rece.map(r => r.filter(k => R(k) === 2).length);
    while (!s.koniec) { const L = G.ruchy(s); G.graj(s, L.length === 1 ? L[0] : mysl(G, s, { prob: czesc === 'A' ? ROWNY : s.tura === 0 ? MOCNY : SLABY, ms: 1e9, los: rnd }).r); }
    P.push({ d, pk: G.wynik(s).punkty });
  }
  parentPort.postMessage(P);
}
