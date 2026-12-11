import { loadDds, Dds } from '../vendor/bridge-dds/dist/api.js';
import { ocenKarty, srednie, zagraj } from './bot.js'; import { los, stanGry, zapisPBN } from './gra.js';
let dds; const start = loadDds().then(m => { dds = new Dds(m); });
const F = {
  gotowy: () => true,
  zagraj: (d, o) => zagraj(dds, d, o),
  podpowiedz(d, o) { // średnia z losowań + wartość w otwarte karty
    const w = srednie(dds, d, o && o.ziarno !== undefined ? { ...o, rnd: los(o.ziarno) } : o), st = stanGry(d.rece, d.kontrakt.rozgrywajacy, d.kontrakt.miano, d.zagrania), otw = ocenKarty(dds, st.zostalo, st.lewa, st.tura, st.atu), moje = st.lewy[st.tura & 1];
    for (const x of w.karty) x.otwarte = moje + otw.find(y => y.k.s === x.k.s && y.k.r === x.k.r).lewy; return w;
  },
  tabela(rece) { const t = dds.CalcDDTablePBN({ cards: zapisPBN(rece) }).resTable; return [0, 1, 2, 3].map(p => [3, 2, 1, 0, 4].map(m => t[m][p])); }, // [gracz][trefl karo kier pik BA]
  optimum(d) { const w = (d.kontrakt.rozgrywajacy + 1) & 3; return 13 - Math.max(...ocenKarty(dds, d.rece, [], w, d.kontrakt.miano).map(x => x.lewy)); },
};
self.onmessage = async e => {
  const { id, f, a } = e.data;
  try { await start; const t = performance.now(), w = F[f](...a); self.postMessage({ id, w, ms: performance.now() - t }); } catch (x) { self.postMessage({ id, blad: String(x && x.message || x) }); }
};
