// Przykłady z zasad i z karty pomocy.
import assert from 'node:assert/strict'; import { bilans, miano, wysokosc, norma, ruchAutomy, krotkosci, PH } from '../gry/automa.js'; import G from '../gry/automa.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const reka = t => t.split('.').flatMap((x, i) => [...x.replace('-', '')].map(c => K(3 - i, '..23456789TJQKA'.indexOf(c)))); // piki.kiery.kara.trefle
assert.deepEqual([miano(reka('AK42.K53.Q32.J54'), reka('QJT3.A42.K54.Q32')), miano(reka('K2.K953.Q32.J543'), reka('QJ3.A42.K54.Q762')), miano(reka('K.K953.Q32.J9543'), reka('QJ32.A42.K54.Q76'))], [3, 4, 0]);
assert.deepEqual([[4, 25], [4, 22], [3, 26], [2, 25], [1, 28], [0, 29], [3, 33], [4, 37]].map(([m, p]) => wysokosc(m, p)), [3, 1, 4, 3, 3, 5, 6, 7]);
assert.deepEqual([norma(true, 3, 24), norma(true, 3, 25), norma(true, 1, 35), norma(true, 4, 23), norma(true, 4, 36), norma(false, 2, 24), norma(false, 2, 39), norma(false, 4, 22), norma(false, 4, 36)], [9, 10, 12, 8, 12, 8, 12, 7, 12]);
assert.equal(krotkosci(reka('A.K9532.Q32.J543'), reka('QJ32.A4.K54.Q762'), 2), 2); // singiel 2, dubel w atu nic
for (let z = 0, b; z < 3000; z++) { const s = G.rozdaj(nowyMecz(G, { zapis: 'rober', ile: 8 }, z), los(z)); b = s.b; assert.equal(b.wy + b.oni, 40); if (b.wy >= 23) assert.ok(b.my); if (b.wy <= 17) assert.ok(!b.my); assert.equal(b.ph, PH(s.rece[0])); assert.ok(!(s.b.bliskie && b.strony[0].pkt === b.strony[1].pkt && b.strony[0].m === b.strony[1].m)); }
const st = (o) => ({ rece: [[], [], [], []], lewa: [], ost: null, tura: 1, lewy: [0, 0, 0, 0], braki: [0, 1, 2, 3].map(() => [0, 0, 0, 0, 0]), zeszlo: [1], pauza: 0, faza: 'gra', wyszedl: [null, null, null, null], strona: 0, rozgrywa: 0, dziadek: 2, atu: 4, ...o }), R = los(1), zbior = s => new Set(Array.from({ length: 60 }, () => ruchAutomy(s, R)));
// trzecia w lewie, nierozstrzygnięta: kropka; as na stole: bez kropki; druga: bez kropki
const r3 = [reka('2'), reka('K93'), reka('A5'), reka('QJ')]; assert.deepEqual([...zbior(st({ rece: r3, tura: 1, lewa: [{ p: 3, k: K(3, 4) }, { p: 0, k: K(3, 10) }] }))].sort(), [K(3, 9), K(3, 13)]);
assert.deepEqual([...zbior(st({ rece: r3, tura: 1, lewa: [{ p: 3, k: K(3, 4) }, { p: 0, k: K(3, 14) }] }))], [K(3, 3)]); assert.deepEqual([...zbior(st({ rece: r3, tura: 1, lewa: [{ p: 0, k: K(3, 4) }] }))], [K(3, 3)]);
// czwarta, bierze partner: bez kropki
assert.deepEqual([...zbior(st({ rece: r3, tura: 1, lewa: [{ p: 2, k: K(3, 4) }, { p: 3, k: K(3, 12) }, { p: 0, k: K(3, 10) }] }))], [K(3, 3)]);
// bez koloru: atu bez kropki; partner bierze pewnie: zrzutka z najdłuższego nieatutowego
const r4 = [reka('3'), reka('-.K4.7542'), reka('4'), reka('5')]; assert.deepEqual([...zbior(st({ rece: r4, atu: 2, tura: 1, lewa: [{ p: 0, k: K(3, 12) }] }))], [K(2, 4)]);
assert.ok([...zbior(st({ rece: r4, atu: 2, tura: 1, lewa: [{ p: 3, k: K(3, 14) }, { p: 0, k: K(3, 12) }] }))].every(k => k >> 4 === 1));
// obrońca wychodzi kolorem partnera; 2 kropki: kropka
assert.deepEqual([...zbior(st({ rece: [reka('2'), reka('KQ3.2.5432'), reka('3'), reka('4')], tura: 1, wyszedl: [null, null, null, 3] }))].sort(), [K(3, 12), K(3, 13)]);
// dziadek W odkryty: najniższa bijąca
assert.deepEqual([...zbior(st({ rece: [reka('2'), reka('AQ3'), reka('K'), reka('4')], strona: 1, rozgrywa: 3, dziadek: 1, tura: 1, lewa: [{ p: 3, k: K(3, 5) }, { p: 0, k: K(3, 10) }] }))], [K(3, 12)]);
// przebicie dogranej: kontra, częściówki: bez
for (let z = 0; z < 400; z++) { const s = G.rozdaj(nowyMecz(G, { zapis: 'rober', ile: 8 }, z), los(z)); if (s.b.my || s.b.w > 6) continue; G.graj(s, '7N'); const dogr = [5, 5, 4, 4, 3][s.b.m] <= s.b.w; assert.equal(s.kontra, dogr); assert.equal(s.tura, 1); }
