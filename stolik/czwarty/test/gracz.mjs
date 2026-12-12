// node test/gracz.mjs dziwny N    S licytuje losowo w 30% tur: ile razy boty nie znają odpowiedzi
// node test/gracz.mjs gra N ms    cztery boty do końca: lewy względem otwartych kart; wist: podręcznik / losowania
import * as G from '../src/gra.js'; import * as B from '../src/bot.js'; import { SYSTEMY, licytuj as bot } from './tmp/licytacja.mjs'; const L = SYSTEMY[process.env.SYSTEM || 'sayc']; import { loadDds, Dds } from '../vendor/bridge-dds/dist/api.js';
const M = 'NESW', ZN = a => a[0] && a[1] ? 'Both' : a[0] ? 'N-S' : a[1] ? 'E-W' : 'None', cd = r => G.zapisReki(r, [0, 1, 2, 3]);
const [tryb, N, ms] = [process.argv[2], +process.argv[3] || 50, +process.argv[4] || 300], rnd = G.los(77);
const pol = (a) => { a = a.slice().sort((x, y) => x - y); return a.length ? `mediana ${a[a.length >> 1].toFixed(0)} 90% ${a[a.length * .9 | 0].toFixed(0)} max ${a.at(-1).toFixed(0)}` : '-'; };
function licytuj(i, dziwny) {
  const r = G.rozdaj(5000 + i), d = G.rozdajacy(i), zal = ZN(G.zalozenia(i)), c = []; let st, nul = 0, dz = 0, po = 0;
  while (!(st = G.stanLicytacji(c, d)).koniec) {
    let o; if (dziwny && st.tura === 2 && rnd() < .3) { const w = ['P', 'X', ...[1, 2, 3].flatMap(a => [...'CDHSN'].map(b => a + b))].filter(x => G.wolno(c, d, x)).slice(0, 8); o = w[Math.floor(rnd() * w.length)]; dz = 1; }
    else { o = L.odzywka(cd(r[st.tura]), c, M[d], zal); if (dz) po++; if (o === null) { nul++; o = 'P'; } } c.push(o);
  }
  return { r, d, zal, c, st, nul, po };
}
if (tryb === 'dziwny') { let nul = 0, po = 0, ni = 0; for (let i = 1; i <= N; i++) { const x = licytuj(i, true); nul += x.nul; po += x.po; const z = L.zakresy(x.c, M[x.d], x.zal); if (!z.pelne) ni++; } console.log('odzywek po dziwnej', po, 'bez odpowiedzi', nul, '| zakresy niepełne', ni, 'z', N); }
else {
  const dds = new Dds(await loadDds()); const czas = [], n = [], rozn = [], wp = [], wl = [], pr = [];
  for (let i = 1; i <= N; i++) {
    const x = licytuj(i); if (x.st.pas) continue; const { r, st } = x, zak = L.zakresy(x.c, M[x.d], x.zal).zakresy, vul = G.zalozenia(i)[G.strona(st.rozgrywajacy)];
    const w0 = (st.rozgrywajacy + 1) & 3, dane = { rece: r, zagrania: [], kontrakt: st, poPartii: vul, zakresy: zak };
    const oc = B.ocenKarty(dds, r, [], w0, st.miano), dd = 13 - Math.max(...oc.map(o => o.lewy)); const lew = k => 13 - oc.find(o => G.taSama(o.k, k)).lewy;
    const q = performance.now(); const lp = L.wist(G.zapisReki(r[w0], [3, 2, 1, 0]), x.c, M[x.d], x.zal, M[w0], st.kontrakt[1]); const kp = { s: 'CDHS'.indexOf(lp.karta[0]), r: '..23456789TJQKA'.indexOf(lp.karta[1]) };
    const kl = B.zagraj(dds, dane, { ms: ms * 3, rnd }).k; wp.push(lew(kp) - dd); wl.push(lew(kl) - dd);
    if (process.env.WIST) continue;
    const zg = [kp]; while (zg.length < 52) { const a = B.zagraj(dds, { ...dane, zagrania: zg }, { ms, rnd }); if (a.n) { czas.push(a.ms); n.push(a.n); } zg.push(a.k); }
    const l = G.stanGry(r, st.rozgrywajacy, st.miano, zg).lewy[G.strona(st.rozgrywajacy)]; rozn.push(l - lew(kp));
    if (i <= 8) console.log(i, st.kontrakt, M[st.rozgrywajacy], 'lew', l, 'otwarte karty', dd, 'po wiście', lew(kp), lp.karta, lp.powod);
  }
  const sr = a => (a.reduce((p, q) => p + q, 0) / a.length).toFixed(2);
  console.log('strata na wiście (lewy dla rozgrywającego): podręcznik', sr(wp), 'losowania', sr(wl), '| rozdań', wp.length);
  if (czas.length) console.log('ms na kartę', pol(czas), '| losowań', pol(n), '| lewy rozgrywającego minus otwarte karty', sr(rozn));
}
