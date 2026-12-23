// Shadow Market: wartości, wymiana figur, moce, licytacja (stawkę traci tylko zwycięzca), remisy, koniec talii
import assert from 'node:assert/strict'; import G, { wart, zwyciezca } from '../gry/shadow.js'; import { K, R, S } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const nowe = (osob = '3', z = 3) => { const m = nowyMecz(G, { osob }, 1), s = G.rozdaj(m, los(z)); s.pierw = s.tura = 0; return s; };
assert.deepEqual([K(0, 14), K(1, 2), K(2, 10), K(3, 11), K(0, 12), K(1, 13)].map(wart), [0, 2, 10, 11, 12, 13]);
for (let z = 0; z < 60; z++) { const s = nowe(z & 1 ? '3' : '4', z); for (const h of s.rece) { assert.equal(h.length, 6); assert.ok(h.filter(k => R(k) > 10 && R(k) < 14).length < 2, 'najwyżej jedna figura'); } assert.equal(s.rynek.length, 2); assert.equal(G.karty(s).length, 52); }
// karta z talii albo cudzej ręki trafia na wskazane miejsce (zamiana, żeby talia się zgadzała)
const daj = (s, p, t) => { const zb = [s.talia, s.rynek, ...s.rece]; t.forEach((k, i) => { const a = zb.find(x => x.includes(k)), j = a.indexOf(k), b = s.rece[p]; [a[j], b[i]] = [b[i], a[j]]; }); };
// pas: karta, następny dostaje dochód; w pierwszej rundzie dochodu nie było
{ const s = nowe(), t = s.talia.length; G.graj(s, 'pas'); assert.equal(s.rece[0].length, 7); assert.equal(s.pierw, 1); assert.equal(s.rece[1].length, 7); assert.equal(s.talia.length, t - 2); }
// moce: bilans kart na ręce i na odrzuconych
for (const [kol, reka, odrz] of [[2, 7, 1], [0, 7, 3], [3, 6, 2]]) { const s = nowe(), k = K(kol, 7); daj(s, 0, [k]); G.graj(s, { a: 'moc', k }); const spod = kol === 3; while (s.faza === 'wybor') G.graj(s, G.ruchy(s)[0]); assert.equal(s.rece[0].length, reka, `kolor ${kol}`); assert.equal(s.odrz.length, odrz); if (spod) assert.ok(s.talia.length === 52 - 2 - 18 - 3 + 1 - 1); }
{ const s = nowe(), k = K(1, 7); daj(s, 0, [k]); G.graj(s, { a: 'moc', k, q: 2 }); assert.equal(s.rece[0].length, 6); assert.equal(s.rece[2].length, 5); }
{ const s = nowe(); daj(s, 0, [K(2, 5), K(2, 6), K(2, 10), K(2, 11), K(1, 14), K(1, 4)]); assert.deepEqual(G.ruchy(s).filter(r => r.a === 'moc').map(r => R(r.k)).sort(), [10, 6], 'moc tylko 6-10'); }
// przykład z zasad: 9 (7 2) kontra 9 (5 4) i as
{ const s = nowe(), lic = s.rynek[0]; daj(s, 0, [K(3, 5), K(0, 4)]); daj(s, 1, [K(0, 7), K(1, 2)]); daj(s, 2, [K(0, 14)]); const cel = s.rynek[0]; G.graj(s, { a: 'lic', k: cel });
  for (const t of [[K(3, 5), K(0, 4)], [K(0, 7), K(1, 2)], [K(0, 14)]]) { for (const k of t) G.graj(s, { z: k }); if (s.tura === 2) assert.equal(zwyciezca(s), 1); G.graj(s, 'gotowe'); }
  assert.deepEqual(s.wz[1], [cel]); assert.ok(s.odrz.includes(K(0, 7)) && s.odrz.includes(K(1, 2))); assert.ok(s.rece[0].includes(K(3, 5)) && s.znane[0].includes(K(0, 4)) && s.rece[2].includes(K(0, 14))); assert.equal(s.rynek.length, 2); assert.equal(s.pierw, 1); assert.match(s.zd[0], /Bierze Lewy/); }
// pełny remis: bliżej zaczynającego; as bije pustą stawkę; nikt nic: karta zostaje
{ const s = nowe(); s.pierw = 2; s.st = [[K(0, 9)], [K(1, 9)], []]; assert.equal(zwyciezca(s), 0); s.pierw = 1; assert.equal(zwyciezca(s), 1); s.st = [[], [], [K(0, 14)]]; assert.equal(zwyciezca(s), 2); }
{ const s = nowe(), k = s.rynek[0]; G.graj(s, { a: 'lic', k }); for (let i = 0; i < 3; i++) G.graj(s, 'gotowe'); assert.ok(s.rynek.includes(k)); assert.equal(s.pierw, 1); }
// koniec talii: jedna ostatnia licytacja o cały rynek
{ const s = nowe(); s.odrz.push(...s.talia.splice(1)); G.graj(s, 'pas'); assert.ok(s.final); assert.equal(s.lic.length, 2); G.graj(s, { z: s.rece[0][0] }); for (let i = 0; i < 3; i++) G.graj(s, 'gotowe'); assert.ok(s.koniec); assert.equal(s.wz[0].length, 2); }
console.log('shadow: zasady OK');
