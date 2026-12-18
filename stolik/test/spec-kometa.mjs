// Kometa: rozdanie, drogi (wyżej i inny kolor, gotowej się nie przedłuża, as nie), kometa (równa albo niższa, as: dowolna), roślina i harmonijka (kometa czeka), wygrana, uderzenie;
// bot nie zagląda w cudze ręce ani w talię; wygrane bota blisko symulatora
import assert from 'node:assert/strict'; import G, { rada } from '../spec/mumin/kometa.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const nowa = (osob = '2', poziom = 'n', z = 1) => G.rozdaj(nowyMecz(G, { osob, poziom, rece: 'zakryte' }, z), los(z)), J = JSON.stringify;
const uloz = (rece, x = {}) => Object.assign(nowa(String(rece.length)), { rece: rece.map(h => h.slice()) }, x);
const ma = (s, r) => G.ruchy(s).some(x => J(x) === J(r));
// rozdanie: ręka 5, solo 6
for (const [n, r] of [['1', 6], ['2', 5], ['3', 5], ['4', 5]]) { const s = nowa(n); assert.ok(s.rece.every(h => h.length === r)); assert.equal(s.talia.length, 40 - r * +n); assert.equal(new Set(G.karty(s)).size, 40); }
// drogi: pierwsza dowolna (nie as), dalej wyżej i innego koloru; kometa: pierwsza dowolna
{ const s = uloz([[K(0, 5), K(0, 7), K(1, 7), K(1, 4), K(2, 14)], [K(3, 9)]]);
  assert.ok(ma(s, { k: K(1, 4), q: 0 })); assert.ok(!ma(s, { k: K(2, 14), q: 0 }), 'as nie na drogę'); assert.ok(ma(s, { k: K(2, 14), q: 'K' })); assert.ok(ma(s, { k: K(0, 7), q: 'K' }), 'pierwsza na kometę dowolna');
  G.graj(s, { k: K(0, 5), q: 0 }); assert.ok(!ma(s, { k: K(0, 7), q: 0 }), 'ten sam kolor'); assert.ok(!ma(s, { k: K(1, 4), q: 0 }), 'niższa'); assert.ok(ma(s, { k: K(1, 7), q: 0 }));
  G.graj(s, { k: K(0, 7), q: 'K' }); assert.equal(s.tura, 1); assert.equal(s.lim, 7); assert.equal(s.rece[0].length, 5, 'dobiera do pełnej');
  assert.ok(G.zdarzenia(s).some(t => /dobierasz/.test(t))); }
// kometa: równa albo niższa; as: następna dowolna; nie masz jak: kometa uderza
{ const s = uloz([[K(0, 8), K(1, 6), K(3, 14)], [K(2, 9)]], { lim: 6 });
  assert.ok(!ma(s, { k: K(0, 8), q: 'K' })); assert.ok(ma(s, { k: K(1, 6), q: 'K' })); G.graj(s, { k: K(3, 14), q: 'K' }); assert.equal(s.lim, 10); assert.ok(G.zdarzenia(s).some(t => /Mała Mi/.test(t))); }
{ const s = uloz([[K(2, 3)], [K(0, 9)]], { lim: 4, harm: false, talia: [] }); s.drogi = [[K(1, 10)], [K(2, 10)], [K(3, 10)], [K(1, 9)]]; G.graj(s, { k: K(2, 3), q: 'K' }); assert.ok(s.koniec && !s.wygrana, 'Bot: 9 na kometę 3 i drogi zamknięte'); assert.ok(G.zdarzenia(s).some(t => /Kometa uderza/.test(t))); }
// roślina na drodze: kometa czeka (tylko „Koniec tury”); harmonijka raz na grę
{ const s = uloz([[K(2, 5), K(0, 3), K(1, 10)], [K(3, 9)]], { lim: 2 }); G.graj(s, { k: K(2, 5), q: 1 }); assert.ok(G.zdarzenia(s).some(t => /roślina \(piwonia\).*Włóczykij odpoczywa/.test(t)));
  assert.ok(G.ruchy(s).includes('koniec')); assert.ok(!G.ruchy(s).some(r => r.q === 'K')); assert.ok(!G.ruchy(s).includes('harmonijka')); G.graj(s, { k: K(1, 10), q: 1 }); G.graj(s, 'koniec'); assert.deepEqual([s.tura, s.lim, s.kom.length], [1, 2, 0]); }
{ const s = uloz([[K(0, 8)], [K(1, 9)]], { lim: 5 }); assert.deepEqual(G.ruchy(s).filter(r => typeof r === 'string'), ['harmonijka']); G.graj(s, 'harmonijka'); assert.equal(s.harm, false); assert.ok(!s.koniec);
  assert.ok(!G.ruchy(s).includes('harmonijka')); }
// gotowej drogi się nie przedłuża; cztery gotowe: wygrana od razu (bez karty na kometę)
{ const s = uloz([[K(1, 9), K(3, 10)], [K(0, 9)]], { dl: [4, 4, 4, 4], lim: 2, harm: false }); s.drogi = [[K(0, 2), K(1, 3), K(0, 4), K(1, 5)], [K(0, 3), K(1, 4), K(0, 5), K(1, 6)], [K(2, 2), K(3, 3), K(2, 4), K(3, 6)], [K(2, 6), K(3, 7), K(2, 8)]];
  assert.ok(!G.ruchy(s).some(r => r.q === 0)); assert.ok(ma(s, { k: K(1, 9), q: 3 })); G.graj(s, { k: K(1, 9), q: 3 }); assert.ok(s.koniec && s.wygrana); assert.ok(G.zdarzenia(s).some(t => /jaskini/.test(t))); }
// bot zna tylko swoją rękę: ta sama rada, gdy cudze ręce i talia przetasowane
for (const n of ['1', '2', '4']) for (let z = 1; z <= 25; z++) { const s = nowa(n, 'n', z); for (let i = 0; i < 4 + z % 9 && !s.koniec; i++) G.graj(s, rada(s)); if (s.koniec) continue;
  for (let j = 0; j < 3; j++) assert.equal(J(rada(G.losuj(s, s.tura, los(z * 31 + j)))), J(rada(s)), 'rada zależy od cudzych kart'); }
// bot za wszystkich: wygrane blisko symulatora (400 gier, dziś), rodzaje ruchów zachodzą
const N = +process.env.NW || 150, rodz = new Set(), rodzaj = (s, r) => typeof r === 'string' ? r : r.q === 'K' ? (r.k % 16 === 14 ? 'as' : 'kometa') : G.zdarzenia(s).some(t => /roślina/.test(t)) ? 'roślina' : 'droga';
for (const [n, cel] of [['1', [82, 52, 38]], ['2', [82, 58, 42]], ['3', [89, 70, 58]], ['4', [92, 77, 66]]]) { const wyn = [];
  for (const [i, poz] of ['l', 'n', 't'].entries()) { let w = 0; for (let z = 0; z < N; z++) { const s = nowa(n, poz, 7000 + z); let k = 0; while (!s.koniec) { const r = rada(s); G.graj(s, r); rodz.add(rodzaj(s, r)); assert.ok(k++ < 500); }
      assert.equal(new Set(G.karty(s)).size, 40); if (s.wygrana) w++; }
    const pr = 100 * w / N; wyn.push(pr.toFixed(0)); assert.ok(Math.abs(pr - cel[i]) < 13, `${n} os, ${poz}: ${pr}% zamiast ok. ${cel[i]}%`); }
  if (!process.env.TEST) console.log(`  kometa ${n} os, łatwo / normalnie / trudno: ${wyn.join(' / ')}% (symulator ${cel.join(' / ')})`); }
for (const x of ['droga', 'roślina', 'kometa', 'as', 'harmonijka', 'koniec']) assert.ok(rodz.has(x), 'nigdy: ' + x);
