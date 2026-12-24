// Jeden bot do wszystkich gier: losuje ukryte karty zgodnie z tym, co widać z jego miejsca, i rozgrywa z nich drzewo (ISMCTS z UCB).
// Gra dostarcza zasady (opis pól: stol.js). Bot nie zagląda w cudze karty: każda próba zaczyna się od G.losuj(s, kto, los).
export const klucz = r => typeof r === 'object' ? JSON.stringify(r) : r;
export const kopia = x => { if (typeof x !== 'object' || x === null) return x; if (Array.isArray(x)) { const n = x.length, w = new Array(n); for (let i = 0; i < n; i++) { const y = x[i]; w[i] = typeof y === 'object' && y !== null ? kopia(y) : y; } return w; } const w = {}; for (const k in x) { const y = x[k]; w[k] = typeof y === 'object' && y !== null ? kopia(y) : y; } return w; };
export const kto = (G, s) => G.steruje ? G.steruje(s, s.tura) : s.tura;
// użyteczność końca: własny wynik minus średnia pozostałych
export function ocena(G, s) { if (G.ocena) return G.ocena(s); const p = G.wynik(s).punkty, suma = p.reduce((a, b) => a + b, 0), n = p.length; return p.map(x => n > 1 ? x - (suma - x) / (n - 1) : x); }
const losowy = (L, los) => L[Math.floor(los() * L.length)];
function dograj(G, d, los) { let h = G.horyzont || 1e5; while (!d.koniec && h-- > 0) { const r = G.automat && G.automat(d, los); if (r !== undefined && r !== null && r !== false) { G.graj(d, r); continue; } const L = G.ruchy(d); G.graj(d, L.length === 1 ? L[0] : G.szybki ? G.szybki(d, L, los) : losowy(L, los)); } }

// „Słabszy przeciwnik” (ustawienie na stronie głównej): z tą szansą bot bierze drugi albo trzeci ruch ze swojej listy; bot z radą (reguły) zamiast niej najlepszy inny ruch z kilkunastu prób.
// Tylko przeciwnik: kto w każdej próbie kończy z tym samym wynikiem co gracz 0 (partner, kooperacja), gra jak zwykle. Pomiar: sim/slabszy.mjs.
export const POMYLKI = .35, PROB_RADY = 12;

/** Wybór ruchu w stanie s: { r, n: ile prób, oceny: [{ r, n, sr }] od najlepszej }. */
export function mysl(G, s, { ms = 800, prob = Infinity, los = Math.random, slabszy = 0 } = {}) { // slabszy: szansa gorszego ruchu (0: gra najlepiej, jak umie)
  const myli = slabszy > 0 && los() < slabszy; let razem = true;
  if (G.bot) G = G.bot; // gra z ogromną listą ruchów (np. dowolne zestawy kart) podaje botowi krótszą, z tych samych ruchów
  const rada = G.rada && G.rada(s, los); const jestRada = rada !== undefined && rada !== null; if (jestRada && (!myli || G.bezSlabszego)) return { r: rada, n: 0, oceny: [] }; if (jestRada) prob = Math.min(prob, PROB_RADY); // gra z gotową radą (np. Machiavelli: najwięcej kart na stół)
  const ja = kto(G, s), wszystkie = G.ruchy(s), L0 = G.kandydaci ? G.kandydaci(s, wszystkie) : wszystkie; if (wszystkie.length === 1 || L0.length === 1) return { r: L0[0], n: 0, oceny: [] };
  const korzen = { dzieci: new Map(), n: 0 }, dozw = new Set(L0.map(klucz)), start = performance.now(); let n = 0, min = Infinity, max = -Infinity;
  while (n < prob && !(jestRada && razem && n > 3) && (n < (jestRada ? 4 : 8) || performance.now() - start < ms)) {
    const d = G.losuj(s, ja, los), sciezka = []; let w = korzen, glebia = 0;
    while (!d.koniec && glebia++ < (G.horyzont || 1e5)) {
      if (w !== korzen && G.automat) { const r = G.automat(d, los); if (r !== undefined && r !== null && r !== false) { G.graj(d, r); continue; } }
      if (w !== korzen && G.naraz && G.naraz(d) && kto(G, d) !== ja) { const L = G.ruchy(d); G.graj(d, G.szybki(d, L, los)); continue; } // ruchy naraz: inni gracze nie widzą wyborów z tej kolejki, więc nie rozwija dla nich drzewa
      let L = G.ruchy(d); if (w === korzen) L = L.filter(r => dozw.has(klucz(r))); else if (G.kandydaci && L.length > 1) L = G.kandydaci(d, L);
      if (!L.length) throw new Error('bot: brak ruchów w wylosowanym stanie');
      const p = kto(G, d);
      if (L.length === 1 && w !== korzen) { G.graj(d, L[0]); continue; }
      const nowe = [], znane = []; for (const r of L) { const x = w.dzieci.get(klucz(r)); if (x) { x.dost++; znane.push(x); } else nowe.push(r); }
      if (nowe.length) { const r = G.szybki && w !== korzen && nowe.length === L.length ? G.szybki(d, L, los) : losowy(nowe, los), x = { r, p, n: 0, suma: 0, dost: 1, dzieci: new Map() }; w.dzieci.set(klucz(r), x); sciezka.push(x); G.graj(d, r); break; }
      const skala = max > min ? (max - min) * .5 : 1; let naj = null, nw = -Infinity;
      for (const x of znane) { const v = x.suma / x.n + skala * Math.sqrt(Math.log(x.dost) / x.n); if (v > nw) { nw = v; naj = x; } }
      sciezka.push(naj); G.graj(d, naj.r); w = naj;
    }
    dograj(G, d, los); const u = ocena(G, d); n++; if (u[ja] !== u[0]) razem = false; if (u[ja] < min) min = u[ja]; if (u[ja] > max) max = u[ja];
    for (const x of sciezka) { x.n++; x.suma += u[x.p]; }
  }
  const oceny = [...korzen.dzieci.values()].map(x => ({ r: x.r, n: x.n, sr: x.suma / x.n })).sort((a, b) => b.n - a.n || b.sr - a.sr);
  if (jestRada) return { r: (razem ? null : oceny.find(x => klucz(x.r) !== klucz(rada))?.r) ?? rada, n: 0, oceny: [] };
  if (myli && !razem && oceny.length > 1) return { r: oceny[oceny.length > 2 && los() < .4 ? 2 : 1].r, n, oceny };
  // gry na przechytrzenie (naraz i w ciemno): losuje wśród dobrych ruchów, inaczej byłby do przewidzenia
  if (G.miesza && G.miesza(s)) { const dobre = oceny.filter(x => x.n >= oceny[0].n * .4); let t = los() * dobre.reduce((a, x) => a + x.n, 0); for (const x of dobre) if ((t -= x.n) <= 0) return { r: x.r, n, oceny }; }
  return { r: oceny[0].r, n, oceny };
}
