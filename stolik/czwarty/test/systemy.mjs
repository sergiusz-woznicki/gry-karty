// System B kontra A (domyślnie 2/1 kontra SAYC; A=sayc B=wj node test/systemy.mjs 300): te same rozdania, cztery boty, kontrakt wyceniony lewami z otwartych kart (IMP dla NS, B minus A). POKAZ=n: pierwsze n różnych licytacji, DUZE=n: różnice od n IMP, AW=1: odzywki awaryjne systemu B
globalThis.self ??= {};
import * as G from '../src/gra.js'; import * as B from '../src/bot.js'; import { imp } from '../src/zapis.js'; import { licytuj as bot } from './tmp/licytacja.mjs'; import { loadDds, Dds } from '../vendor/bridge-dds/dist/api.js';
const dds = new Dds(await loadDds()), M = 'NESW', ZN = a => a[0] && a[1] ? 'Both' : a[0] ? 'N-S' : a[1] ? 'E-W' : 'None', cd = r => G.zapisReki(r, [0, 1, 2, 3]);
const N = +process.argv[2] || 200; let suma = 0, rozne = 0, SA = process.env.A || 'sayc', SB = process.env.B || '2/1', aw = { [SA]: 0, [SB]: 0 }, gf = 0, wyn = []; const t0 = performance.now();
for (let i = 1; i <= N; i++) {
  const r = G.rozdaj(9000 + i), d = G.rozdajacy(i), zal = ZN(G.zalozenia(i)), T = B.tabela(dds, r), w = {};
  for (const s of [SA, SB]) { const c = []; let st; while (!(st = G.stanLicytacji(c, d)).koniec) { const x = bot(s, cd(r[st.tura]), c, M[d], zal); if (x.awaryjna) { aw[s]++; if (process.env.AW && s === SB) console.log("awaryjna", i, M[st.tura], cd(r[st.tura]), c.join(" "), "->", x.o); } c.push(x.o); }
    if (s === SB && c.some((o, k) => /^2[CDH]$/.test(o) && k >= 2 && /^1[HS]$/.test(c[k - 2]) && c[k - 1] === 'P')) gf++;
    const pkt = st.pas ? 0 : G.zapis(st, T[st.rozgrywajacy][st.miano], G.zalozenia(i)[G.strona(st.rozgrywajacy)]) * (G.strona(st.rozgrywajacy) ? -1 : 1); w[s] = { c: c.join(' '), pkt, k: st.pas ? 'pas' : st.kontrakt + M[st.rozgrywajacy] }; }
  if (w[SA].c !== w[SB].c) { rozne++; const q = imp(w[SB].pkt - w[SA].pkt); suma += q; wyn.push(q); if (process.env.DUZE ? Math.abs(q) >= +process.env.DUZE : rozne <= (+process.env.POKAZ || 12)) console.log(i, SA, w[SA].c, w[SA].k, w[SA].pkt, '|', SB, w[SB].c, w[SB].k, w[SB].pkt, '|', q); }
}
console.log(`rozdań ${N}, różna licytacja ${rozne}, ${SB} minus ${SA} ${suma} IMP (${(suma / N).toFixed(2)} na rozdanie), wygrane/przegrane ${wyn.filter(x => x > 0).length}/${wyn.filter(x => x < 0).length}; awaryjne ${SA} ${aw[SA]} ${SB} ${aw[SB]}; sekwencji 2/1 ${gf}; ${((performance.now() - t0) / 1000).toFixed(0)} s`);
