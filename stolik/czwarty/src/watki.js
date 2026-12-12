// Wątki: kod w plikach obok strony (licytacja.js z Z3 ok. 4 MB, gra.js), pobierany w tle od razu po otwarciu, uruchamiany przy pierwszym użyciu.
// watek(id) -> funkcja (f, ...argumenty) => Promise<{ w, ms }>. Bez sieci pliki daje sw.js (zapisuje je bezInternetu w app.js).
const kody = {};
export const PLIKI_WATKOW = ['licytacja.js', 'gra.js'];
const pobierz = id => fetch(`${id}.js?v=${encodeURIComponent(window.WERSJA)}`).then(o => { if (!o.ok) throw new Error(`${id}.js: ${o.status}`); return o.text(); });
export function watek(id) {
  let nr = 0, w = null; const czeka = new Map();
  (kody[id] ||= pobierz(id)).catch(() => { delete kody[id]; }); // w tle od razu; po błędzie następna próba przy pierwszym użyciu
  const start = () => w ||= (kody[id] ||= pobierz(id)).then(kod => {
    const w = new Worker(URL.createObjectURL(new Blob([kod], { type: 'text/javascript' })));
    w.onmessage = e => { const c = czeka.get(e.data.id); czeka.delete(e.data.id); e.data.blad ? c[1](new Error(e.data.blad)) : c[0](e.data); };
    w.onerror = e => { for (const c of czeka.values()) c[1](new Error(e.message || 'wątek nie wystartował')); czeka.clear(); };
    return w;
  });
  return (f, ...a) => new Promise((ok, zle) => { const i = ++nr; czeka.set(i, [ok, zle]); start().then(x => x.postMessage({ id: i, f, a }), zle); });
}
