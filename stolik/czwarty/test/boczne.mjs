// Boczne stoły: node test/boczne.mjs [rozdań] [losowań na kartę]. Siła gry i czas; bez argumentów krótki test do npm test.
import assert from 'node:assert/strict'; import * as G from '../src/gra.js'; import * as Q from '../src/boczne.js'; import * as Z from '../src/zapis.js'; import * as T from '../src/tutor.js'; import * as B from '../src/bot.js'; import { dds, gra, licyt } from '../narzedzia/silnik.mjs';
for (const [a, b] of [[0, 0], [10, 0], [20, 1], [40, 1], [50, 2], [-420, -9], [430, 10], [490, 10], [500, 11], [1430, 16], [3990, 23], [-4000, -24]]) assert.equal(Z.imp(a), b, a);
assert.deepEqual(Z.porownaj(420, { stoly: [{ w: 170 }, { w: 170 }, { w: 420 }] }), { srednia: 250, imp: 5 }); assert.deepEqual(Z.porownaj(-50, { stoly: [{ w: -50 }, { w: -50 }, { w: -50 }] }), { srednia: -50, imp: 0 });
{ // zapis meczu
  const r = (imp, pas) => ({ ...(pas ? { pas } : { wysokosc: 4, miano: 2, kontra: 0, strona: 0, lew: 10 }), ...(imp === undefined ? {} : { imp }) }), s = Z.stanZapisu('porownawczy', [r(5), r(-3), r(0), r(2, true), r()]);
  assert.deepEqual([s.suma, s.rozdan, s.czeka, s.koniec, s.dealer, s.zal], [[7, 3], 5, 1, false, 1, [false, true]]); assert.equal(Z.stanZapisu('porownawczy', Array(8).fill(r(1))).koniec, true);
}
const N = +process.argv[2] || 2, ile = +process.argv[3] || Q.LOSOWAN, czas = [], roz = []; let rozne = 0, gr = 0, sumaImp = 0;
for (let i = 1; i <= N; i++) {
  const r = { ziarno: 8000 + i, dealer: G.rozdajacy(i), zal: G.zalozenia(i), system: 'sayc' }, t = performance.now(), q = await Q.grajStoly(r, { licyt, gra }, { ile }); czas.push(performance.now() - t);
  const l = G.stanLicytacji(q.o, r.dealer); assert.ok(l.koniec); assert.equal(q.stoly.length, Q.STOLOW); if (l.pas) continue; gr++;
  if (N < 5) assert.deepEqual(await Q.grajStoly(r, { licyt, gra }, { ile }), q, 'to samo ziarno, inny wynik');
  const rece = G.rozdaj(r.ziarno), dd = 13 - Math.max(...B.ocenKarty(dds, rece, [], (l.rozgrywajacy + 1) & 3, l.miano).map(x => x.lewy));
  for (const x of q.stoly) { const z = T.karty(x.z), s = G.stanGry(rece, l.rozgrywajacy, l.miano, z); assert.equal(new Set(z.map(T.kod)).size, 52); for (let k = 0; k < 52; k++) { const e = G.stanGry(rece, l.rozgrywajacy, l.miano, z.slice(0, k)); assert.ok(G.dozwolone(e.zostalo[e.tura], e.lewa).some(y => G.taSama(y, z[k]))); } assert.equal(s.lewy[l.rozgrywajacy & 1], x.lew); roz.push(x.lew - dd); }
  if (new Set(q.stoly.map(x => x.lew)).size > 1) rozne++; sumaImp += Math.abs(Z.porownaj(q.stoly[0].w, { stoly: q.stoly.slice(1) }).imp);
}
const sr = a => a.reduce((x, y) => x + y, 0) / a.length; czas.sort((a, b) => a - b);
console.log(`boczne OK: rozdań ${N}, losowań ${ile}, czas rozdania mediana ${czas[N >> 1].toFixed(0)} ms, najdłużej ${czas.at(-1).toFixed(0)} ms | lewy rozgrywającego minus otwarte karty ${sr(roz).toFixed(2)}, średni moduł ${sr(roz.map(Math.abs)).toFixed(2)} | różne wyniki stołów ${rozne} z ${gr}, średnio |IMP| między botami ${(sumaImp / gr).toFixed(1)}`);
