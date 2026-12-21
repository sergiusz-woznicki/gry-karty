// Skat: mechanizmy anty-los bez ruszania gry (prototyp na silniku Stolika). Mocny na miejscu 0 przeciw dwóm słabym, mecz z K rozdań.
// Warianty: wyr (wyrównanie: za każdą jednostkę cechy ręki mniej niż najlepszy, albo niż norma, gdy podana; cecha: walety i asy, 'sk' = 2W + A + 10/2; ujemne: powyżej normy oddajesz), seeger (wygrana +50, przegrana -50 i obrońcom po 40, jak w turniejach), rot (co trzy rozdania ta sama talia z rękami obróconymi o miejsce).
// node sim/skat-los.mjs [meczów] [K] '[{"wersja":"pelny","seeger":1,"rot":1}, ...]'   (PROB, SLABY: próby botów)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os';
const PROB = +process.env.PROB || 200, SLABY = +process.env.SLABY || 15;
if (isMainThread) {
  const N = +(process.argv[2] || 96), K = +(process.argv[3] || 9), WAR = JSON.parse(process.argv[4] || '[{}]'), W = os.cpus().length, t0 = Date.now();
  for (const O of WAR) {
    const S = (await Promise.all(Array.from({ length: W }, (_, i) => new Promise((ok, zle) => { const w = new Worker(new URL(import.meta.url), { workerData: { O, K, od: i * 1000 + 1, ile: Math.ceil(N / W) } }); w.on('message', ok); w.on('error', zle); })))).flat();
    const d = S.flatMap(x => x.d), sr = d.reduce((a, b) => a + b, 0) / d.length, sd = Math.sqrt(d.reduce((a, b) => a + (b - sr) ** 2, 0) / d.length), sam = S.reduce((a, x) => a + x.sam, 0) / S.length;
    console.log(`skat ${JSON.stringify(O)}: meczów ${S.length} po ${K}: mocny wygrywa ${(100 * S.filter(x => x.w > 0).length / S.length).toFixed(0)}% (remis ${S.filter(x => !x.w).length}); przewaga na rozdanie ${(sr / sd).toFixed(2)} odch.; mocny samotny ${sam.toFixed(1)} razy na mecz; ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
} else {
  const { O, K, od, ile } = workerData;
  const G = (await import('../stolik/gry/skat.js')).default, { mysl, kto } = await import('../stolik/wspolne/bot.js'), { nowyMecz, domyslne } = await import('../stolik/wspolne/stol.js'), { los, tasuj } = await import('../stolik/wspolne/los.js'), { R } = await import('../stolik/wspolne/karty.js');
  const o = { ...domyslne(G), ...O }, P = [];
  for (let i = 0; i < ile; i++) {
    const z = od + i, m = nowyMecz(G, o, z), rnd = los(z * 7 + 3), x = [], suma = [0, 0, 0]; let sam = 0;
    for (let nr = 0; nr < K; nr++) {
      m.nr = nr; let s;
      if (O.rot) { // ta sama talia trzy razy; ręka gracza p trafia do p+obrót, skat ten sam; przodek też ten sam względem rąk
        const b = Math.floor(nr / 3), r = nr % 3; m.nr = b; s = G.rozdaj(m, los(z * 101 + b)); m.nr = nr;
        const rece = s.rece.map(h => h.slice()), p0 = s.przodek; s.rece = [0, 1, 2].map(p => rece[(p + 3 - r) % 3]);
        const przodek = (p0 + r) % 3; s.przodek = przodek; s.tura = przodek; if (!s.lekki) { Object.assign(s.lic, { pod: (przodek + 1) % 3, odp: przodek }); s.tura = s.lic.pod; }
      } else s = G.rozdaj(m, los(z * 101 + nr));
      s.rozdane = s.rece.map(h => h.slice());
      while (!s.koniec) { const L = G.ruchy(s); G.graj(s, L.length === 1 ? L[0] : mysl(G, s, { prob: kto(G, s) === 0 ? PROB : SLABY, ms: 1e9, los: rnd }).r); }
      let p = G.wynik(s).punkty.slice();
      if (O.seeger && !s.pasy) { const g = s.gracz; if (p[g] > 0) p[g] += 50; else { p[g] -= 50; for (const q of [0, 1, 2]) if (q !== g) p[q] += 40; } }
      if (O.wyr) { const ile = (h, f) => h.filter(f).length, x = s.rozdane.map(h => O.cecha === 'sk' ? 2 * ile(h, k => R(k) === 11) + ile(h, k => R(k) === 14) + ile(h, k => R(k) === 10) / 2 : ile(h, k => R(k) === 11 || R(k) === 14)); // ręce z rozdania, przed skatem
        for (const q of [0, 1, 2]) p[q] += O.wyr * (O.norma === undefined ? Math.max(...x) - x[q] : O.ujemne ? O.norma - x[q] : Math.max(0, O.norma - x[q])); }
      if (s.gracz === 0) sam++;
      x.push(p[0] - (p[1] + p[2]) / 2); for (let q = 0; q < 3; q++) suma[q] += p[q];
    }
    P.push({ d: x, sam, w: suma[0] > Math.max(suma[1], suma[2]) ? 1 : suma[0] === Math.max(suma[1], suma[2]) ? 0 : -1 });
  }
  parentPort.postMessage(P);
}
