// Ninety-Nine, premie (odkryta zapowiedź +30, odkryta ręka +60): czy boty Stolika je zgłaszają i jak często trafiają; mocny przeciw słabym z premiami.
// node sim/premie99.mjs [partii]   (z katalogu głównego; równolegle)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os';
const PROB = 300, SLABY = 20;
if (isMainThread) {
  const N = +(process.argv[2] || 80), W = os.cpus().length;
  const wyn = await Promise.all(Array.from({ length: W }, (_, i) => new Promise((ok, zle) => { const w = new Worker(new URL(import.meta.url), { workerData: { od: i * 1000 + 1, ile: Math.ceil(N / W) } }); w.on('message', ok); w.on('error', zle); })));
  const S = wyn.reduce((a, x) => { for (const k in x) a[k] = (a[k] || 0) + x[k]; return a; }, {}), pr = (a, b) => b ? (100 * a / b).toFixed(0) + '%' : '-';
  console.log(`równi mocni, rozdań ${S.rozdan}: odkryta zapowiedź ${pr(S.odkr, S.rozdan)} rozdań (udana ${pr(S.odkrOk, S.odkr)}), odkryta ręka ${pr(S.reka, S.rozdan)} (udana ${pr(S.rekaOk, S.reka)}); trafienia ogółem ${pr(S.traf, 3 * S.rozdan)}`);
  console.log(`mocny przeciw dwóm słabym z premiami, partii ${S.partii}: mocny wygrywa ${pr(S.wygr, S.partii)}; premie mocnego ${S.premM} (udane ${pr(S.premMok, S.premM)}), słabych ${S.premS} (udane ${pr(S.premSok, S.premS)})`);
} else {
  const { od, ile } = workerData;
  const G = (await import('../stolik/gry/ninety.js')).default, { zapowiedz } = await import('../stolik/gry/ninety.js'), { mysl } = await import('../stolik/wspolne/bot.js'), { nowyMecz, zamknij } = await import('../stolik/wspolne/stol.js'), { los } = await import('../stolik/wspolne/los.js');
  const S = { rozdan: 0, odkr: 0, odkrOk: 0, reka: 0, rekaOk: 0, traf: 0, partii: 0, wygr: 0, premM: 0, premMok: 0, premS: 0, premSok: 0 };
  for (let i = 0; i < ile; i++) for (const rowni of [true, false]) {
    const z = od + i, rnd = los(z * 7 + 3), m = nowyMecz(G, { lag: 'nie', premie: 'tak' }, z), sila = p => rowni || p === 0 ? PROB : SLABY;
    while (!G.koniecMeczu(m)) {
      const s = G.rozdaj(m, los(z * 101 + m.nr));
      while (!s.koniec) { const L = G.ruchy(s); G.graj(s, L.length === 1 ? L[0] : mysl(G, s, { prob: sila(s.tura), ms: 1e9, los: rnd }).r); }
      const ok = p => zapowiedz(s.odl[p]) === s.lewy[p];
      if (rowni) { S.rozdan++; for (let p = 0; p < 3; p++) if (ok(p)) S.traf++; if (s.prem) { S[s.prem.typ]++; if (ok(s.prem.p)) S[s.prem.typ + 'Ok']++; } }
      else if (s.prem) { const k = s.prem.p === 0 ? 'premM' : 'premS'; S[k]++; if (ok(s.prem.p)) S[k + 'ok']++; }
      zamknij(G, m, s);
    }
    if (!rowni) { S.partii++; if (m.punkty[0] === Math.max(...m.punkty)) S.wygr++; }
  }
  parentPort.postMessage(S);
}
