// Wątki: kod osadzony w stronie (spakowany), uruchamiany przy pierwszym użyciu. watek(id) -> funkcja (f, ...argumenty) => Promise<{ w, ms }>.
const kody = {};
async function rozpakuj(id) {
  const b = Uint8Array.from(atob(document.getElementById(id).textContent), c => c.charCodeAt(0));
  return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
}
export function watek(id) {
  let nr = 0, w = null; const czeka = new Map();
  const start = () => w ||= (kody[id] ||= rozpakuj(id)).then(kod => {
    const w = new Worker(URL.createObjectURL(new Blob([kod], { type: 'text/javascript' })));
    w.onmessage = e => { const c = czeka.get(e.data.id); czeka.delete(e.data.id); e.data.blad ? c[1](new Error(e.data.blad)) : c[0](e.data); };
    w.onerror = e => { for (const c of czeka.values()) c[1](new Error(e.message || 'wątek nie wystartował')); czeka.clear(); };
    return w;
  });
  return (f, ...a) => new Promise((ok, zle) => { const i = ++nr; czeka.set(i, [ok, zle]); start().then(x => x.postMessage({ id: i, f, a }), zle); });
}
