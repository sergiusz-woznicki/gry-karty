// Papieżyca Joanna (Pope Joan; Hoyle 1814, wg Parletta): ile jest decyzji i ile znaczy umiejętność.
// node sim/joanna.mjs [partii na porównanie] [prób bota myślącego]
// Karta = kolor * 13 + wysokość - 1 (as niski, król 12); bez ósemki karo; papież = dziewiątka karo. Jedyna decyzja: od którego koloru zacząć (zawsze najniższą kartą); dokładanie jest przymusowe.
import { los, tasuj } from '../stolik/wspolne/los.js';
const N = +process.argv[2] || 200, PROB = +process.argv[3] || 60, l = los(3), KARO = 1, OSEM = KARO * 13 + 7, PAPIEZ = KARO * 13 + 8, T = [...Array(52).keys()].filter(k => k !== OSEM), R = a => a[Math.floor(l() * a.length)];
// pola planszy: as, walet, dama, król atu, papież, małżeństwo (K+D), intryga (D+W), gra
const UBIOR = [1, 1, 1, 1, 6, 2, 2, 1], POLE = { 0: 0, 10: 1, 11: 2, 12: 3 };
const kop = s => ({ ...s, rece: s.rece.map(h => h.slice()), pula: s.pula.slice(), zysk: s.zysk.slice(), gral: { ...s.gral } });
const bierz = (s, p, i) => { s.zysk[p] += s.pula[i]; s.pula[i] = 0; }, starty = h => [0, 1, 2, 3].map(c => h.filter(k => Math.floor(k / 13) === c)).filter(x => x.length).map(x => Math.min(...x));
/** Zagranie k i cały ciąg aż do stopu; potem s.t zaczyna od nowa. Zwraca true na koniec rozdania. */
function ciag(s, k, st) {
  let p = s.t; for (;;) { const h = s.rece[p]; h.splice(h.indexOf(k), 1); s.zagrane.add(k); s.t = p; const r = k % 13;
    if (k === PAPIEZ) { bierz(s, p, 4); if (st) st.papiez++; } if (Math.floor(k / 13) === s.atu && POLE[r] !== undefined) { bierz(s, p, POLE[r]); s.gral[r] = p; if (r === 12 && s.gral[11] === p) { if (st) st.malz++; bierz(s, p, 5); } if (r === 11 && s.gral[10] === p) { if (st) st.intr++; bierz(s, p, 6); } }
    if (!h.length) { bierz(s, p, 7); s.rece.forEach((x, q) => { if (q !== p && !x.includes(PAPIEZ)) { s.zysk[q] -= x.length; s.zysk[p] += x.length; } }); s.koniec = p; return true; }
    if (r === 12) return false; const n = k + 1, q = s.rece.findIndex(x => x.includes(n)); if (q < 0) { s.martwe.add(n); return false; } k = n; p = q; }
}
const BOT = { losowy: s => R(starty(s.rece[s.t])), najdluzszy: s => { const h = s.rece[s.t], ile = k => h.filter(x => Math.floor(x / 13) === Math.floor(k / 13)).length; return starty(h).sort((a, b) => ile(b) - ile(a))[0]; },
  // próby: cudze ręce i martwa ręka losowane zgodnie z tym, co widać (stopy, karta atutowa), potem gra do końca kolorem najdłuższym
  myslacy(s) { const p = s.t, L = starty(s.rece[p]); if (L.length < 2) return L[0]; const u = T.filter(k => !s.zagrane.has(k) && !s.rece[p].includes(k) && !s.martwe.has(k)), v = L.map(() => 0);
    for (let i = 0; i < PROB; i++) { const t = tasuj(u.slice(), l), rece = s.rece.map((h, q) => q === p ? h : t.splice(0, h.length)); L.forEach((k, j) => { const d = kop({ ...s, rece }); d.zagrane = new Set(s.zagrane); d.martwe = new Set(); if (!ciag(d, k)) while (!ciag(d, BOT.najdluzszy(d))); v[j] += d.zysk[p]; }); } return L[v.indexOf(Math.max(...v))]; } };
function rozdanie(n, roz, pula, boty, st) {
  const t = tasuj(T.slice(), l), rece = Array.from({ length: n }, () => []); const na = Math.floor(51 / (n + 1)); for (const h of rece) h.push(...t.splice(0, na)); // równe ręce, reszta do martwej
  const s = { rece, pula, zysk: Array(n).fill(0), gral: {}, zagrane: new Set(), martwe: new Set([t.at(-1)]), atu: Math.floor(t.at(-1) / 13), t: (roz + 1) % n }, x = t.at(-1); UBIOR.forEach((u, i) => { s.pula[i] += u; s.zysk[roz] -= u; });
  if (x === PAPIEZ) bierz(s, roz, 4); else if (POLE[x % 13] !== undefined) bierz(s, roz, POLE[x % 13]);
  for (;;) { const L = starty(s.rece[s.t]); st.wyjsc++; if (L.length > 1) { st.decyzji++; st.opcji += L.length; st.moje[s.t]++; } if (ciag(s, BOT[boty[s.t]](s), st)) break; } st.rozdan++; st.koniec += s.zysk[s.koniec]; return s.zysk;
}
for (const n of [3, 4, 6]) for (const [a, b] of [['najdluzszy', 'losowy'], ['myslacy', 'losowy'], ['myslacy', 'najdluzszy']]) {
  const st = { papiez: 0, malz: 0, intr: 0, wyjsc: 0, decyzji: 0, opcji: 0, rozdan: 0, koniec: 0, moje: Array(n).fill(0) }, M = a === 'myslacy' ? N : N * 10, d = []; let wyg = 0;
  for (let i = 0; i < M; i++) { const ja = i % n, suma = Array(n).fill(0), pula = Array(8).fill(0), boty = suma.map((_, q) => q === ja ? a : b); for (let g = 0; g < 2 * n; g++) rozdanie(n, g % n, pula, boty, st).forEach((z, q) => suma[q] += z); const mx = Math.max(...suma); if (suma[ja] === mx) wyg += 1 / suma.filter(x => x === mx).length; d.push(suma[ja] - (suma.reduce((x, y) => x + y) - suma[ja]) / (n - 1)); }
  const sr = d.reduce((x, y) => x + y) / M, sd = Math.sqrt(d.reduce((x, y) => x + (y - sr) ** 2, 0) / M), pr = (x, y) => (100 * x / y).toFixed(0) + '%';
  console.log(`${n} os, ${a} z resztą ${b}: wygrywa partię (${2 * n} rozdań) ${pr(wyg, M)} (równy los ${pr(1, n)}), przewaga ${sr.toFixed(1)} żetonu (odchylenie ${sd.toFixed(0)}, błąd ${(sd / Math.sqrt(M)).toFixed(1)}); na rozdanie: wyjść ${(st.wyjsc / st.rozdan).toFixed(1)}, z wyborem ${(st.decyzji / st.rozdan).toFixed(1)}, na gracza ${(st.decyzji / st.rozdan / n).toFixed(1)}, opcji ${(st.opcji / st.decyzji).toFixed(1)}; papież zagrany ${pr(st.papiez, st.rozdan)}, małżeństwo ${pr(st.malz, st.rozdan)}, intryga ${pr(st.intr, st.rozdan)}`);
}
