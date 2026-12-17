// Kamienice: koszt podbicia i pasa, kto zaczyna, dziennik (jedyne miejsce z wynikiem rundy i sprzedaży)
import assert from 'node:assert/strict'; import G from '../gry/kamienice.js'; import { R, S } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz, obraz, wpis, przedRuchem } from '../wspolne/stol.js';
const nowe = (osob, pas = '1') => { const m = nowyMecz(G, { osob, pas }, 1), s = G.rozdaj(m, los(3)); s.tura = 0; return [s, m]; };
const tekst = h => h.replace(/<[^>]*>/g, ''), wart = k => R(k) * 4 + S(k);
const ruch = (s, m, r) => { const p = s.tura, przed = s.ost, o = G.opis(s, r), pre = przedRuchem(G, s, r); G.graj(s, r); return (wpis(G, s, m, r, p, przed, o, p === 0, pre) || []).map(tekst); };
// przykład z zasad: najwyższa stawka 3, moja 1: podbicie od 4, dokładam 3; pas przy stawce 4 oddaje 3
for (const [pas, wraca] of [['1', 3], ['0', 4], ['x', 0]]) {
  const [s, m] = nowe('3', pas); ruch(s, m, 'b1'); ruch(s, m, 'b2'); ruch(s, m, 'b3'); assert.deepEqual(s.zap, [11, 10, 9]);
  const L = G.ruchy(s); assert.ok(!L.includes('b3') && L.includes('b4') && L.includes('b12') && !L.includes('b13')); assert.match(G.etykieta(s, 'b4'), /dokładam 3/);
  ruch(s, m, 'b4'); assert.equal(s.zap[0], 8); ruch(s, m, 'b5'); ruch(s, m, 'b6'); const naj = s.odkryte[0]; assert.match(G.etykieta(s, 'pas'), new RegExp(`wraca ${wraca} z 4`));
  assert.match(ruch(s, m, 'pas')[0], new RegExp(`ze stawki 4 wraca ${wraca}`)); assert.equal(s.zap[0], 8 + wraca); assert.ok(s.domy[0].includes(naj)); assert.equal(s.tura, 1);
  const wys = s.odkryte.at(-1), w = ruch(s, m, 'pas'); assert.match(w[1], /^Rundę 1 wygrywa Prawy: najwyższa .+ za 6 i zaczyna rundę 2$/); assert.ok(s.domy[2].includes(wys)); assert.equal(s.zap[2], 6); assert.equal(s.tura, 2); assert.equal(s.runda, 2); assert.ok(s.w.every(x => x));
}
// pas bez stawki nic nie kosztuje; ostatni bierze najwyższą za darmo i zaczyna
{ const [s, m] = nowe('4'); ruch(s, m, 'pas'); ruch(s, m, 'pas'); const w = ruch(s, m, 'pas'); assert.deepEqual(s.zap, [12, 12, 12, 12]); assert.match(w[1], /wygrywa Prawy: najwyższa .+ za darmo/); assert.equal(s.tura, 3); }
// całe partie: każda runda i każda sprzedaż ma w dzienniku dokładnie jeden wpis, a środek stołu go nie powtarza; wybór w ciemno nie wycieka
for (const osob of ['2', '3', '4', '5']) { const [s, m] = nowe(osob), l = los(+osob), log = []; let n = 0;
  while (!s.koniec && n++ < 3000) { const ciemno = s.faza === 'sprzedaz' && s.tura > 0, w = ruch(s, m, G.szybki(s, G.ruchy(s), l)); log.push(...w); if (ciemno) assert.equal(w[0], '@wybiera w ciemno'); assert.doesNotMatch(obraz(G, s, m, 0, {}).srodek, /poprzednio|\+\d/); }
  assert.ok(s.koniec); for (const x of [/^Rundę \d+ wygrywa(sz ty)?/, /^Sprzedaż \d+:/]) assert.equal(log.filter(y => x.test(y)).length, s.rund); assert.equal(log.filter(x => /Koniec kupna/.test(x)).length, 1);
  assert.deepEqual(s.ostSprz.map(x => wart(x.k)), s.ostSprz.map(x => wart(x.k)).sort((a, b) => b - a)); }
console.log('kamienice: zasady OK');
