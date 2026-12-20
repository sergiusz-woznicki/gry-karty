// Łagodna punktacja w grach z dokładną zapowiedzią (Ninety-Nine, Oh Hell): o jedną lewę obok = połowa premii.
// Silnik i boty Stolika. Mocny (ISMCTS, PROB prób) przeciw słabym (SLABY prób); mierzy: wygrane mocnego w partii, trafienia, „blisko”, rozrzut zapowiedzi.
// node sim/lagodna.mjs ninety [partii na wariant]   (z katalogu głównego; równolegle). Oh Hell mierzony 2026-12-20 z opcją lag w gry/ohhell.js, potem opcję wycofano (wyniki w tt-oh-hell.txt)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os';
const PROB = 300, SLABY = 20;
if (isMainThread) {
  const gra = process.argv[2] || 'ninety', N = +(process.argv[3] || 120), W = os.cpus().length, warianty = [['nie'], ['pm'], ['plus']];
  for (const [lag] of warianty) {
    const wyn = await Promise.all(Array.from({ length: W }, (_, i) => new Promise((ok, zle) => { const w = new Worker(new URL(import.meta.url), { workerData: { gra, lag, od: i * 1000 + 1, ile: Math.ceil(N / W) } }); w.on('message', ok); w.on('error', zle); })));
    const S = wyn.reduce((a, x) => { for (const k in x) a[k] = (a[k] || 0) + x[k]; return a; }, {});
    const pr = (a, b) => (100 * a / b).toFixed(0) + '%';
    console.log(`${gra} ${lag.padEnd(4)} partii ${S.partii}: mocny wygrywa ${pr(S.wygr, S.partii)} (remisy ${S.remis}); równi mocni, miejsce 0: ${pr(S.wygrR, S.partiiR)}; zapowiedzi: mocny trafia ${pr(S.trafM, S.zapM)}, blisko ${pr(S.blM, S.zapM)}; słabi trafiają ${pr(S.trafS, S.zapS)}, blisko ${pr(S.blS, S.zapS)}; pkt mocnego minus słabego na rozdanie ${(S.roznica / S.rozdanM).toFixed(1)}; średnia zapowiedź ${(S.sumZap / (S.zapM + S.zapS)).toFixed(2)}`);
  }
} else {
  const { gra, lag, od, ile } = workerData;
  const G = (await import(`../stolik/gry/${gra}.js`)).default, { mysl } = await import('../stolik/wspolne/bot.js'), { nowyMecz, zamknij, domyslne } = await import('../stolik/wspolne/stol.js'), { los } = await import('../stolik/wspolne/los.js');
  const zap = (s, p) => gra === 'ninety' ? (s.odl[p].reduce((a, k) => a + [3, 0, 2, 1][k >> 4], 0)) : s.zap[p];
  const S = { partii: 0, wygr: 0, remis: 0, partiiR: 0, wygrR: 0, trafM: 0, blM: 0, zapM: 0, trafS: 0, blS: 0, zapS: 0, roznica: 0, rozdanM: 0, sumZap: 0 };
  for (let i = 0; i < ile; i++) for (const rowni of [false, true]) {
    const z = od + i, rnd = los(z * 7 + 3), o = { ...domyslne(G), lag }, m = nowyMecz(G, o, z), sila = p => rowni || p === 0 ? PROB : SLABY;
    while (!(G.koniecMeczu(m))) {
      const s = G.rozdaj(m, los(z * 101 + m.nr));
      while (!s.koniec) { const L = G.ruchy(s); G.graj(s, L.length === 1 ? L[0] : mysl(G, s, { prob: sila(s.tura), ms: 1e9, los: rnd }).r); }
      if (!rowni) for (let p = 0; p < m.n; p++) { const x = zap(s, p), l = s.lewy[p], k = p === 0 ? 'M' : 'S'; S['zap' + k]++; S.sumZap += x; if (x === l) S['traf' + k]++; else if (Math.abs(x - l) === 1) S['bl' + k]++; }
      const w = zamknij(G, m, s); if (!rowni) { S.roznica += w.punkty[0] - w.punkty.slice(1).reduce((a, b) => a + b, 0) / (m.n - 1); S.rozdanM++; }
    }
    const naj = Math.max(...m.punkty), r = m.punkty.filter(x => x === naj).length > 1;
    if (rowni) { S.partiiR++; if (m.punkty[0] === naj && !r) S.wygrR++; } else { S.partii++; if (m.punkty[0] === naj) { if (r) S.remis++; else S.wygr++; } }
  }
  parentPort.postMessage(S);
}
