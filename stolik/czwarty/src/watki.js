// Wątki: kod w plikach obok strony (licytacja.js z Z3 ok. 4 MB, gra.js), pobierany w tle od razu po otwarciu, uruchamiany przy pierwszym użyciu.
// watek(id) -> funkcja (f, ...argumenty) => Promise<{ w, ms }>. Bez sieci pliki daje sw.js (zapisuje je bezInternetu w app.js).
const kody = {};
export const PLIKI_WATKOW = ['licytacja.js', 'gra.js'];
const pobierz = id => fetch(`${id}.js?v=${encodeURIComponent(window.WERSJA)}`).then(o => { if (!o.ok) throw new Error(`${id}.js: ${o.status}`); return o.text(); });
// Zadania w tle (fn.tlo: analiza po rozdaniu, boczne stoły) idą do wątku dopiero, gdy nic pilnego nie czeka:
// boty, „?”, podpowiedź czekają najwyżej na jedno bieżące obliczenie, nie na całą kolejkę analizy.
export function watek(id) {
  let nr = 0, w = null, zajety = false; const czeka = new Map(), pilne = [], tlo = [];
  (kody[id] ||= pobierz(id)).catch(() => { delete kody[id]; }); // w tle od razu; po błędzie następna próba przy pierwszym użyciu
  const start = () => w ||= (kody[id] ||= pobierz(id)).then(kod => {
    const w = new Worker(URL.createObjectURL(new Blob([kod], { type: 'text/javascript' })));
    w.onmessage = e => { const c = czeka.get(e.data.id); czeka.delete(e.data.id); zajety = false; e.data.blad ? c[1](new Error(e.data.blad)) : c[0](e.data); dalej(); };
    w.onerror = e => { for (const c of czeka.values()) c[1](new Error(e.message || 'wątek nie wystartował')); czeka.clear(); pilne.length = tlo.length = 0; zajety = false; };
    return w;
  });
  const dalej = () => { if (zajety) return; const z = pilne.shift() || tlo.shift(); if (!z) return; zajety = true; start().then(x => x.postMessage(z), e => { zajety = false; const c = czeka.get(z.id); czeka.delete(z.id); c[1](e); dalej(); }); };
  const zlec = kolejka => (f, ...a) => new Promise((ok, zle) => { const i = ++nr; czeka.set(i, [ok, zle]); kolejka.push({ id: i, f, a }); dalej(); });
  const fn = zlec(pilne); fn.tlo = zlec(tlo); return fn;
}
