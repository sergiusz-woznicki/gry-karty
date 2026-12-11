import { loadZ3 } from '../vendor/yarborough/src/z3/load.ts';
const start = loadZ3().then(z => { globalThis.__z3 = z; return require('./systemy/index.ts'); }); // require: silnik rusza dopiero, gdy jest Z3 (build.mjs)
self.onmessage = async e => {
  const { id, f, a } = e.data;
  try {
    const { SYSTEMY, licytuj } = await start, t = performance.now();
    const w = f === 'licytuj' ? licytuj(...a) : SYSTEMY[a[0]][f](...a.slice(1));
    self.postMessage({ id, w, ms: performance.now() - t });
  } catch (x) { self.postMessage({ id, blad: String(x && x.message || x) }); }
};
