// cztery boty: node test/sam.mjs licytacja N ziarno
import * as G from '../src/gra.js'; import { SYSTEMY, licytuj as bot } from './tmp/licytacja.mjs'; const L = SYSTEMY.sayc;
const N = +process.argv[2] || 30, z0 = +process.argv[3] || 1; const M = 'NESW'; const t = [], tz = []; let nul = 0, wsz = 0, niep = 0; const opis = [];
const ZN = (a) => a[0] && a[1] ? 'Both' : a[0] ? 'N-S' : a[1] ? 'E-W' : 'None';
for (let i = 1; i <= N; i++) {
  const r = G.rozdaj(z0 * 1000 + i), d = G.rozdajacy(i), zal = ZN(G.zalozenia(i)), c = []; let st, b = '';
  while (!(st = G.stanLicytacji(c, d)).koniec) { const q = performance.now(); let o = L.odzywka(G.zapisReki(r[st.tura], [0, 1, 2, 3]), c, M[d], zal); t.push(performance.now() - q); wsz++; if (o === null) { nul++; o = 'P'; b += ' !' + c.length; } if (!G.wolno(c, d, o)) throw new Error('nielegalna ' + o + ' po ' + c); c.push(o); }
  const q = performance.now(); const z = L.zakresy(c, M[d], zal); tz.push(performance.now() - q); if (!z.pelne) niep++;
  opis.push([i, M[d], c.join(' '), st.pas ? 'pasy' : M[st.rozgrywajacy], 'PH NS ' + (G.PH(r[0]) + G.PH(r[2])), b].join(' | '));
}
if (N <= 40) console.log(opis.join('\n')); const s = a => { a.sort((x, y) => x - y); return 'mediana ' + a[a.length >> 1].toFixed(0) + ' 90% ' + a[a.length * .9 | 0].toFixed(0) + ' max ' + a.at(-1).toFixed(0) + ' ms'; };
console.log('odzywka', s(t), '| zakresy', s(tz), '| bez odpowiedzi', nul, 'z', wsz, '| niepełne zakresy', niep, 'z', N);
