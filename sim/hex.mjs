// Hex: czy jakaś klasa albo karta życia rozstrzyga. MS=45000 node sim/hex.mjs [próby] [ziarno]; równi gracze, z partii: skład na starcie i życie zwycięzcy, kto zadaje ciosy, zaczynający, odwrócenia.
import G from '../stolik/gry/hex.js'; import { mysl } from '../stolik/wspolne/bot.js'; import { nowyMecz } from '../stolik/wspolne/stol.js'; import { los } from '../stolik/wspolne/los.js'; import { S, R } from '../stolik/wspolne/karty.js';
const P = +process.argv[2] || 100, Z = +process.argv[3] || 1, MS = +process.env.MS || 45000, t0 = Date.now(), kl = f => S(f) === 4 ? 0 : R(f), W = { n: 0, zacz: 0, remis: 0, tur: 0, odwr: 0, prow: 0, ma: {}, zyc: {}, cios: {}, zab: {} }, plus = (o, k, w) => { o[k] ||= [0, 0]; o[k][0] += w; o[k][1]++; };
for (let i = 0; Date.now() - t0 < MS; i++) {
  const z = Z * 1000 + i, m = nowyMecz(G, { cel: 3 }, z), s = G.rozdaj(m, los(z * 7 + 1)), l = los(z * 13 + 5), sk = [[], []]; let p1 = -1;
  while (!s.koniec) { const L = G.ruchy(s), p = s.tura, r = L.length === 1 ? L[0] : mysl(G, s, { prob: P, ms: Infinity, los: l }).r; if (r.a === 'wystaw' && s.faza === 'start') sk[p].push([kl(r.f), R(r.k)]); if (['strzal', 'pusc', 'uderz', 'tnij', 'noz'].includes(r.a)) W.cios[r.a] = (W.cios[r.a] || 0) + 1; G.graj(s, r); if (p1 < 0 && s.lup.some(x => x.length)) p1 = s.lup[0].length ? 0 : 1; }
  W.n++; W.tur += s.nr / 2; if (s.win < 0) { W.remis++; continue; } W.zacz += s.win === s.start; W.prow++; W.odwr += p1 !== s.win;
  for (const p of [0, 1]) { const w = p === s.win ? 1 : 0; for (const c of [0, 11, 12, 13]) plus(W.ma, c + 'x' + sk[p].filter(x => x[0] === c).length, w); for (const [, v] of sk[p]) plus(W.zyc, v < 4 ? 'a1-3' : v < 7 ? 'b4-6' : v < 9 ? 'c7-8' : 'd9-10', w); }
}
console.log(JSON.stringify(W));
