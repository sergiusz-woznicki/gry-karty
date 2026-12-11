import { loadDds, Dds } from '../vendor/bridge-dds/dist/api.js';
import { ocenKarty, podpowiedz, tabela, zagraj } from './bot.js';
let dds; const start = loadDds().then(m => { dds = new Dds(m); });
const F = {
  gotowy: () => true,
  zagraj: (d, o) => zagraj(dds, d, o),
  podpowiedz: (d, o) => podpowiedz(dds, d, o),
  tabela: rece => tabela(dds, rece),
  optimum(d) { const w = (d.kontrakt.rozgrywajacy + 1) & 3; return 13 - Math.max(...ocenKarty(dds, d.rece, [], w, d.kontrakt.miano).map(x => x.lewy)); },
};
self.onmessage = async e => {
  const { id, f, a } = e.data;
  try { await start; const t = performance.now(), w = F[f](...a); self.postMessage({ id, w, ms: performance.now() - t }); } catch (x) { self.postMessage({ id, blad: String(x && x.message || x) }); }
};
