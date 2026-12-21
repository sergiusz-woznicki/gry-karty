// Wyrównanie wg siły ręki (porównanie do spodziewanego, jak PH w Półbrydżu) dla dowolnej gry Stolika, jedną metodą.
// 1) Kalibracja: równe boty grają N rozdań; dla prostych, policzalnych przy stole cech ręki z rozdania (przed skatem, musikiem, talonem, podawaniem)
//    liczymy r² względem wyniku rozdania i stawkę b = ile punktów wyniku daje jednostka cechy (regresja). Wybrana: cecha o najwyższym r².
// 2) Test: mocny (miejsce 0; w grach w parach para 0 i 2) przeciw słabym, M meczów po K rozdań. Wyrównanie nie zmienia gry (zależy tylko od rąk z rozdania),
//    więc każdy mecz gramy raz i liczymy dwa razy: bez i z wyrównaniem (stawka 0,5b, b, 1,5b). Wyrównanie: każdy dopisuje b za każdą jednostkę cechy mniej niż najsilniejszy (w parach: suma pary).
// Kalibracja: co najmniej 128 rozdań (przy 32 fałszywe r² do 0,33). Wolne gry (skitgubbe, haggis): ROWNY=15 PROB=40 SLABY=8.
// node sim/wyrownanie.mjs gra '[opcje JSON]' [N kalibracja] [M meczów] [K rozdań]   (z katalogu głównego; PROB, SLABY: próby mocnego i słabych; CECHA=nazwa: wymuś cechę)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os';
// gry w parach przy 4 osobach (mocni na miejscach 0 i 2)
const PARY = new Set(['spades', 'minibridge', 'tichu', 'kanasta', 'piecset', 'dwoje', 'cross', 'polbrydz']);
const PROB = +process.env.PROB || 200, SLABY = +process.env.SLABY || 15, ROWNY = +process.env.ROWNY || 60;
// cechy jednej ręki (karty: S kolor 0-3, 4 specjalne; R ranga 2-14, W 11, D 12, K 13, A 14)
const CECHY = {
  'asy': (h, S, R) => h.filter(k => R(k) === 14).length,
  'asy i króle': (h, S, R) => h.filter(k => R(k) >= 13).length,
  'figury i asy (W+)': (h, S, R) => h.filter(k => R(k) >= 11 && S(k) < 4).length,
  'wysokie (10+)': (h, S, R) => h.filter(k => R(k) >= 10 && S(k) < 4).length,
  'PH (A4 K3 D2 W1)': (h, S, R) => h.reduce((a, k) => a + (S(k) < 4 ? ({ 14: 4, 13: 3, 12: 2, 11: 1 }[R(k)] || 0) : 0), 0),
  'asy i dziesiątki': (h, S, R) => h.filter(k => R(k) === 14 || R(k) === 10).length,
  'oczka (A11 10 10 K4 D3 W2)': (h, S, R) => h.reduce((a, k) => a + (S(k) < 4 ? ({ 14: 11, 10: 10, 13: 4, 12: 3, 11: 2 }[R(k)] || 0) : 0), 0),
  'walety': (h, S, R) => h.filter(k => R(k) === 11).length,
  'walety i asy': (h, S, R) => h.filter(k => R(k) === 11 || R(k) === 14).length,
  '2W + A + 10/2': (h, S, R) => h.reduce((a, k) => a + ({ 11: 2, 14: 1, 10: .5 }[R(k)] || 0), 0),
  '2W + A': (h, S, R) => h.reduce((a, k) => a + ({ 11: 2, 14: 1 }[R(k)] || 0), 0),
  'pary K+D': (h, S, R) => [0, 1, 2, 3].filter(c => h.some(k => S(k) === c && R(k) === 13) && h.some(k => S(k) === c && R(k) === 12)).length,
  'najdłuższy kolor': (h, S) => Math.max(...[0, 1, 2, 3].map(c => h.filter(k => S(k) === c).length)),
  'braki i singletony': (h, S) => [0, 1, 2, 3].filter(c => h.filter(k => S(k) === c).length <= 1).length,
  'dwójki': (h, S, R) => h.filter(k => R(k) === 2).length,
  'suma rang': (h, S, R) => h.reduce((a, k) => a + (S(k) < 4 ? R(k) : 0), 0),
  'niskie (2-8)': (h, S, R) => h.filter(k => R(k) <= 8 && S(k) < 4).length,
  'kiery': (h, S) => h.filter(k => S(k) === 2).length,
  'specjalne': (h, S) => h.filter(k => S(k) === 4).length,
  'kart w ręce': h => h.length,
};
async function zaladuj(gra) {
  return { G: (await import(`../stolik/gry/${gra}.js`)).default, ...(await import('../stolik/wspolne/bot.js')), ...(await import('../stolik/wspolne/stol.js')), ...(await import('../stolik/wspolne/los.js')), ...(await import('../stolik/wspolne/karty.js')) };
}
if (isMainThread) {
  const gra = process.argv[2], O = JSON.parse(process.argv[3] || '{}'), N = +(process.argv[4] || 1600), M = +(process.argv[5] || 400), K = +(process.argv[6] || 8), W = os.cpus().length, t0 = Date.now();
  const praca = (tryb, ile) => Promise.all(Array.from({ length: W }, (_, i) => new Promise((ok, zle) => { const w = new Worker(new URL(import.meta.url), { workerData: { gra, O, K, tryb, od: (tryb === 'kal' ? 500000 : 1) + i * 10000, ile: Math.ceil(ile / W) } }); w.on('message', ok); w.on('error', zle); }))).then(x => x.flat());
  const D = await praca('kal', N), pary = D.every(d => d.pary), sr = a => a.reduce((x, y) => x + y, 0) / a.length;
  const nazwy = Object.keys(CECHY), y = D.map(d => d.y), my = sr(y), sy = Math.sqrt(sr(y.map(v => (v - my) ** 2)));
  const wyn = nazwy.map(k => { const x = D.map(d => d.x[k]), mx = sr(x), vx = sr(x.map(v => (v - mx) ** 2)); if (!vx) return { k, r: 0, r2: 0, b: 0 }; const c = sr(x.map((v, i) => (v - mx) * (y[i] - my))); return { k, r: c / Math.sqrt(vx) / sy, r2: (c / Math.sqrt(vx) / sy) ** 2, b: c / vx }; }).sort((a, b) => b.r2 - a.r2);
  console.log(`${gra} ${JSON.stringify(O)}${pary ? ' (pary)' : ''}: kalibracja ${D.length} rozdań, wynik rozdania odch. std. ${sy.toFixed(1)}; ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  for (const w of wyn.slice(0, 6)) console.log(`  ${w.k.padEnd(28)} r² ${w.r2.toFixed(2)}  (korelacja ${w.r.toFixed(2)}, stawka ${w.b.toFixed(2)} za jednostkę)`);
  const best = process.env.CECHA ? wyn.find(w => w.k === process.env.CECHA) : wyn[0];
  if (best.r2 < .02 && !process.env.CECHA) { console.log('  żadna cecha nie przewiduje wyniku; testu nie ma'); process.exit(0); }
  const T = await praca('test', M), st = process.env.STAWKI ? JSON.parse(process.env.STAWKI) : [0, .5, 1, 1.5];
  // wynik meczu dla mocnego przy stawce f·b: suma punktów + wyrównanie; w parach para 0+2 przeciw 1+3
  // pary: wynik i wyrównanie na parę (suma miejsc 0+2 przeciw 1+3), raz na parę
  const mecz = (t, f) => { const p = pary ? [t.p[0] + t.p[2], t.p[1] + t.p[3]] : t.p.slice(); for (const xs of t.r) { const x = xs.map(h => h[best.k]), sila = pary ? [x[0] + x[2], x[1] + x[3]] : x, mx = Math.max(...sila); sila.forEach((v, q) => { p[q] += f * best.b * (mx - v); }); }
    return Math.sign(p[0] - Math.max(...p.slice(1))); };
  const linia = st.map(f => { const w = T.map(t => mecz(t, f)); return `${f ? `wyr ×${f}` : 'bez'}: ${(100 * w.filter(v => v > 0).length / w.length).toFixed(0)}%`; });
  // ile meczów zmienia wynik między bez i ×1 (para do testu znaków)
  const zys = T.filter(t => mecz(t, 1) > mecz(t, 0)).length, str = T.filter(t => mecz(t, 1) < mecz(t, 0)).length;
  console.log(`  test (${best.k}, stawka ${best.b.toFixed(2)}): ${T.length} meczów po ${K}, ${pary ? 'mocna para' : 'mocny'} wygrywa: ${linia.join(', ')}; wyrównanie zmienia ${zys} meczów na lepsze dla mocnego, ${str} na gorsze; razem ${((Date.now() - t0) / 1000).toFixed(0)} s`);
} else {
  const { gra, O, K, tryb, od, ile } = workerData, Z = await zaladuj(gra), { G, mysl, kto, nowyMecz, domyslne, zamknij, los, S, R } = Z, o = { ...domyslne(G), ...O }, out = [];
  const cechy = h => Object.fromEntries(Object.entries(CECHY).map(([k, f]) => [k, f(h, S, R)]));
  const graj = (s, rnd, prob) => { let n = 0; while (!s.koniec && n++ < 20000) { const L = G.ruchy(s); G.graj(s, L.length === 1 ? L[0] : mysl(G, s, { prob: prob(kto(G, s)), ms: 1e9, los: rnd }).r); } return G.wynik(s).punkty; };
  for (let i = 0; i < ile; i++) {
    const z = od + i, m = nowyMecz(G, o, z);
    if (tryb === 'kal') {
      m.nr = z % 8; const s = G.rozdaj(m, los(z * 101)), x = s.rece.map(h => cechy(h.slice())), p = graj(s, los(z * 7 + 1), () => ROWNY), n = p.length, pary = PARY.has(gra) && m.n === 4; // punkty par bywają na miejscach 0 i 1 albo powtórzone u partnerów: zawsze suma miejsc 0+2 przeciw 1+3
      const r = (a, q) => pary ? a[q] + a[q + 2] : a[q], y = pary ? r(p, 0) - r(p, 1) : p[0] - p.slice(1).reduce((a, b) => a + b, 0) / (n - 1);
      out.push({ pary, y, x: Object.fromEntries(Object.keys(CECHY).map(k => { const v = x.map(c => c[k]); return [k, pary ? v[0] + v[2] - v[1] - v[3] : v[0] - v.slice(1).reduce((a, b) => a + b, 0) / (v.length - 1)]; })) });
    } else {
      const rnd = los(z * 7 + 3), pary = PARY.has(gra) && m.n === 4, suma = Array(m.n).fill(0), xs = [];
      // rozdania zamykane jak na Stoliku (G.zamknij: powtórka po samych pasach, wymiana w 358 itd.); powtórzone rozdanie się nie liczy
      for (let proba = 0; m.nr < K && proba < 3 * K; proba++) { const nr = m.nr, s = G.rozdaj(m, los(z * 101 + proba)), x = s.rece.map(h => cechy(h.slice())), p = graj(s, rnd, q => (pary ? q % 2 === 0 : q === 0) ? PROB : SLABY); zamknij(G, m, s); if (m.nr <= nr) continue; p.forEach((v, q) => { suma[q] += v; }); xs.push(x); }
      out.push({ p: suma, r: xs });
    }
  }
  parentPort.postMessage(out);
}
