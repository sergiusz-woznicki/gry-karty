// Zasady: node test/testy.mjs (po node build.mjs test)
import assert from 'node:assert/strict'; import * as G from '../src/gra.js'; import * as B from '../src/bot.js'; import { SYSTEMY, licytuj } from './tmp/licytacja.mjs'; import { loadDds, Dds } from '../vendor/bridge-dds/dist/api.js';
const z = (o, lew, po = false, kontra = 0) => G.zapis({ wysokosc: +o[0], miano: 'CDHSN'.indexOf(o[1]), kontra }, lew, po);
// zapis: wartości z tabel turniejowych
for (const [a, w] of [[['1N', 7], 90], [['1N', 9], 150], [['2S', 8], 110], [['3N', 9], 400], [['3N', 9, true], 600], [['4H', 10], 420], [['4S', 11, true], 650], [['5C', 11], 400], [['5D', 11, true], 600], [['3C', 9], 110], [['6S', 12], 980], [['6S', 12, true], 1430], [['6N', 12], 990], [['7N', 13, true], 2220], [['7C', 13], 1440],
  [['4H', 8], -100], [['4H', 8, true], -200], [['4H', 9, false, 1], -100], [['4H', 8, false, 1], -300], [['4H', 7, false, 1], -500], [['4H', 6, false, 1], -800], [['4H', 9, true, 1], -200], [['4H', 8, true, 1], -500], [['4H', 7, true, 1], -800], [['4H', 8, true, 2], -1000],
  [['2S', 8, false, 1], 470], [['2S', 9, true, 1], 870], [['1N', 7, false, 1], 180], [['1N', 7, false, 2], 560], [['2C', 8, false, 1], 180], [['2D', 8, true, 1], 180], [['4S', 10, false, 1], 590], [['4S', 10, true, 1], 790], [['4S', 10, true, 2], 1080], [['3N', 10, false, 2], 1000]]) assert.equal(z(...a), w, JSON.stringify(a));
// licytacja
const st = (s, d = 0) => G.stanLicytacji(s.split(' '), d);
assert.equal(st('P P P P').pas, true); assert.equal(st('P P P').koniec, false); assert.equal(st('1S P P').koniec, false);
assert.equal(st('1H P 2H P 4H P P P').rozgrywajacy, 0); assert.equal(st('P 1N P 2H P 2S P 4S P P P').rozgrywajacy, 1); assert.equal(st('1S 2H P 4H P P P').rozgrywajacy, 1); assert.equal(st('1H X P 2H P P P').rozgrywajacy, 3); assert.equal(st('1S X XX P P P').kontra, 2); assert.equal(st('1S X 2S P P P').kontra, 0);
assert.equal(G.wolno(['1S'], 0, 'X'), true); assert.equal(G.wolno(['1S', 'P'], 0, 'X'), false); assert.equal(G.wolno(['1S', 'X'], 0, 'XX'), true); assert.equal(G.wolno(['1S', 'X', 'P'], 0, 'XX'), false); assert.equal(G.wolno(['1S'], 0, '1H'), false); assert.equal(G.wolno(['1S'], 0, '1N'), true); assert.equal(G.wolno(['P'], 0, 'X'), false); assert.equal(G.wolno(['1S', 'X'], 0, 'X'), false);
assert.deepEqual([1, 2, 3, 4, 5, 8, 10, 13, 16].map(n => G.zalozenia(n).map(Number).join('')), ['00', '10', '01', '11', '10', '00', '11', '11', '01']);
// lewy i obowiązek koloru; mistrzem rozdania jest solver: gra w otwarte karty obu stron daje jego wynik
const dds = new Dds(await loadDds());
for (let i = 1; i <= 25; i++) {
  const r = G.rozdaj(i * 31); assert.equal(new Set(r.flat().map(k => k.s * 20 + k.r)).size, 52); assert.ok(r.every(h => h.length === 13));
  const atu = i % 5, d = i & 3, zg = [], w0 = (d + 1) & 3, cel = 13 - Math.max(...B.ocenKarty(dds, r, [], w0, atu).map(x => x.lewy));
  for (let n = 0; n < 52; n++) {
    const s = G.stanGry(r, d, atu, zg), leg = G.dozwolone(s.zostalo[s.tura], s.lewa), o = B.ocenKarty(dds, s.zostalo, s.lewa, s.tura, atu);
    assert.equal(o.length, leg.length); assert.ok(leg.every(k => o.some(x => G.taSama(x.k, k)))); zg.push(o.reduce((a, b) => b.lewy > a.lewy ? b : a).k);
  }
  const s = G.stanGry(r, d, atu, zg); assert.equal(s.lewy[0] + s.lewy[1], 13); assert.equal(s.lewy[d & 1], cel, 'rozdanie ' + i);
}
// bot nie podgląda: zmiana ukrytych kart nie zmienia zagrania (to samo ziarno losowań, bez limitu czasu)
{
  let n = 0; const wolne = [0, 1, 2, 3].map(() => ({ ph: [0, 37], dl: [[0, 13], [0, 13], [0, 13], [0, 13]] }));
  for (let i = 1; i <= 30; i++) {
    const r = G.rozdaj(i * 77), d = 2, atu = i % 5, zg = [], rnd = G.los(i); while (zg.length < 16 + (i % 9)) { const s = G.stanGry(r, d, atu, zg), l = G.dozwolone(s.zostalo[s.tura], s.lewa); zg.push(l[Math.floor(rnd() * l.length)]); }
    const s = G.stanGry(r, d, atu, zg), p = s.tura, w = B.widok(r, s, zg, p); assert.ok(w.ukryte.every(q => !(q in w.znane))); assert.equal(w.ukryte.length, 2);
    const pula = G.tasuj(w.pula.slice(), G.los(i + 500)), r2 = r.map(h => h.slice()); let brak = false; // przetasuj ukryte karty z zachowaniem braków
    const pr = B.probki({ ...w, pula }, wolne, 1, G.los(i + 9), Infinity)[0]; if (!pr) brak = true; else for (const q of w.ukryte) r2[q] = w.zagrane[q].concat(pr[q]); if (brak) continue;
    const dane = x => ({ rece: x, zagrania: zg, kontrakt: { wysokosc: 3, miano: atu, kontra: 0, rozgrywajacy: d }, poPartii: false, zakresy: wolne });
    const pulaA = B.widok(r, s, zg, p).pula.length, a = B.srednie(dds, dane(r), { ms: 1e9, ile: 400, rnd: G.los(5) }), b = B.srednie(dds, dane(r2), { ms: 1e9, ile: 400, rnd: G.los(5) }); assert.ok(pulaA > 0);
    for (const x of a.karty) { const y = b.karty.find(q => G.taSama(q.k, x.k)); assert.ok(Math.abs(x.lewy - y.lewy) < 0.45, `podgląd? rozdanie ${i}: ${x.lewy} ${y.lewy}`); } n++;
  }
  assert.ok(n > 20); console.log('bez podglądania: sprawdzone pozycje', n);
}
// próbki: każda ręka ma właściwą liczbę kart, trzyma się braków i licytacji
for (let i = 1; i <= 40; i++) {
  const r = G.rozdaj(900 + i), d = G.rozdajacy(i), c = []; let l; while (!(l = G.stanLicytacji(c, d)).koniec) c.push(licytuj('sayc', G.zapisReki(r[l.tura], [0, 1, 2, 3]), c, 'NESW'[d], 'None').o); if (l.pas) continue;
  const zak = SYSTEMY.sayc.zakresy(c, 'NESW'[d], 'None').zakresy; let zg = 0, n = 0;
  for (let p = 0; p < 4; p++) { const q = zak[p], dl = [0, 1, 2, 3].map(s => r[p].filter(k => k.s === s).length); n++; if (G.PH(r[p]) >= q.ph[0] - 1 && G.PH(r[p]) <= q.ph[1] + 1 && dl.every((x, s) => x >= q.dl[s][0] && x <= q.dl[s][1])) zg++; }
  (globalThis.zgodne ??= []).push(zg / n);
  const s = G.stanGry(r, l.rozgrywajacy, l.miano, [r[(l.rozgrywajacy + 1) & 3][0]]), w = B.widok(r, s, [r[(l.rozgrywajacy + 1) & 3][0]], s.tura), t = performance.now(), pr = B.probki(w, zak, 40, G.los(i), t + 2000); (globalThis.tp ??= []).push([pr.length, performance.now() - t]);
  for (const x of pr) { assert.deepEqual(x.map(h => h.length), w.ile); assert.equal(new Set(x.flat().map(k => k.s * 20 + k.r)).size, 51); }
}
console.log('prawdziwe ręce zgodne z zakresami z licytacji:', (100 * zgodne.reduce((a, b) => a + b, 0) / zgodne.length).toFixed(0) + '%', '| próbki: najmniej', Math.min(...tp.map(x => x[0])), 'najdłużej', Math.max(...tp.map(x => x[1])).toFixed(0), 'ms');
console.log('OK');
// zapis robra i chicago
{
  const { stanZapisu } = await import('../src/zapis.js'), { REGULY } = await import('../src/reguly-pl.js');
  const r = (o, strona, lew, kontra = 0) => ({ wysokosc: +o[0], miano: 'CDHSN'.indexOf(o[1]), kontra, strona, lew }), P = { pas: true };
  let s = stanZapisu('rober', [r('2S', 0, 9), r('3N', 1, 9), r('2H', 0, 8), P, r('4S', 0, 9), r('4H', 0, 10)]); // 60+30 | oni 100 partia | 60 (od zera) | pas | wpadka bez 1 przed partią 50 | 120 partia
  assert.deepEqual([s.suma, s.partie, s.koniec, s.pod, s.dealer, s.zal], [[60 + 30 + 60 + 120, 100 + 50], [1, 1], false, [0, 0], 2, [true, true]]);
  s = stanZapisu('rober', [...[r('2S', 0, 9), r('3N', 1, 9), r('2H', 0, 8), P, r('4S', 0, 9), r('4H', 0, 10)], r('6S', 0, 12)]); assert.deepEqual([s.suma, s.koniec], [[270 + 180 + 750 + 500, 150], true]);
  s = stanZapisu('rober', [r('4S', 0, 10), r('1N', 0, 7, 1), r('1C', 0, 7), r('1C', 0, 7)]); assert.deepEqual([s.suma, s.koniec], [[120 + 80 + 50 + 20 + 700, 0], true]); // 80 + 20 = druga partia
  s = stanZapisu('rober', [r('4S', 0, 10), r('3H', 0, 7, 1)]); assert.deepEqual(s.suma, [120, 500]); // po partii, z kontrą, bez 2
  s = stanZapisu('chicago', [r('2S', 0, 8), P, r('2S', 0, 8), r('3N', 1, 10), r('1N', 0, 7)]); // 60, (pasy: to samo rozdający), 60 -> 120 dograna 300; oni przed partią w 3.: 100+30+300; 40 + 100 częściówka
  assert.deepEqual([s.suma, s.koniec, s.rozdan], [[60 + 60 + 300 + 40 + 100, 430], true, 4]);
  assert.deepEqual([1, 2, 3].map(n => stanZapisu('chicago', Array(n).fill(r('1C', 0, 7))).zal), [[false, true], [true, false], [true, true]]); assert.equal(stanZapisu('chicago', [P]).dealer, 0); assert.equal(stanZapisu('rober', [P]).dealer, 1);
  s = stanZapisu('pojedyncze', [r('4S', 0, 10), r('3N', 1, 8), P]); assert.deepEqual([s.suma, s.koniec, s.rozdan], [[420 + 50, 0], false, 3]);
  assert.equal(G.zalozenia(4).join(), stanZapisu('pojedyncze', [P, P, P]).zal.join());
  const src = [...new Set(Object.values(SYSTEMY).flatMap(x => x.reguly()))]; assert.deepEqual(src.filter(n => !REGULY.has(n)), [], 'reguły bez tłumaczenia'); assert.deepEqual([...REGULY.keys()].filter(n => !src.includes(n)), []); console.log('zapis robra i chicago, tłumaczenia reguł:', src.length);
}
console.log('WSZYSTKO OK');
