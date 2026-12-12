// Kolejka wątku: zadania w tle (fn.tlo) ustępują pilnym, które przyszły w międzyczasie; po jednym naraz. Sztuczny wątek, bez przeglądarki: node test/watki.mjs
import assert from 'node:assert/strict';
const log = []; let biezacy = null;
globalThis.window = { WERSJA: 't' }; globalThis.fetch = async () => ({ ok: true, text: async () => '' }); globalThis.URL.createObjectURL = () => 'blob:x'; globalThis.Blob = class {};
globalThis.Worker = class { postMessage(m) { assert.equal(biezacy, null, 'dwa zadania naraz w wątku'); biezacy = m; log.push(m.f); setTimeout(() => { biezacy = null; this.onmessage({ data: { id: m.id, w: m.f } }); }, 5); } };
const { watek } = await import('../src/watki.js'), w = watek('licytacja');
const tlo = [1, 2, 3, 4].map(i => w.tlo('analiza' + i)); await new Promise(r => setTimeout(r, 2)); // analiza zajęła wątek
const pilne = await Promise.all(['znaczenie1', 'znaczenie2', 'znaczenie3'].map(f => w(f))); await Promise.all(tlo);
assert.deepEqual(pilne.map(x => x.w), ['znaczenie1', 'znaczenie2', 'znaczenie3']);
assert.deepEqual(log, ['analiza1', 'znaczenie1', 'znaczenie2', 'znaczenie3', 'analiza2', 'analiza3', 'analiza4']);
console.log('watki OK');
