// Korale Mamusi: przykłady z zasad (K i A sąsiadują, Muminek, Panna Migotka, Mała Mi, kieszeń, pas, koniec) i liczniki w partiach
import assert from 'node:assert/strict'; import G from '../spec/mumin/perly.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const nowa = (poziom = 'latwo', z = 1) => G.rozdaj(nowyMecz(G, { poziom }, 1), los(z));
const ustaw = (s, f, o = {}) => { s.f = f; s.h = f.map(x => x.length); Object.assign(s, o); return s; }, puste = () => Array.from({ length: 17 }, () => []);
let s = nowa(); assert.equal(s.sz.length, 1); assert.equal(s.top, K(3, 1)); assert.equal(s.f.length, 17); assert.ok(s.f.every(x => x.length === 3)); assert.equal(s.tura, 0);
// as pik: sąsiedzi to 2 i K (jedna karta różnicy lub dwanaście)
let f = puste(); f[0] = [K(0, 5), K(0, 2)]; f[1] = [K(1, 13)]; f[2] = [K(2, 3)]; f[8] = [K(0, 4)]; ustaw(s, f);
assert.deepEqual(G.ruchy(s).filter(r => typeof r === 'number').sort(), [K(0, 2), K(1, 13)].sort()); assert.ok(!G.ruchy(s).includes('pas'));
// kieszeń: wierzch własnej kępki z co najmniej dwiema kartami (tylko na łatwym)
assert.deepEqual(G.ruchy(s).filter(r => typeof r === 'object'), [{ a: 'kie', k: K(0, 2) }]); assert.ok(!G.ruchy(nowa('normalnie')).some(r => typeof r === 'object'));
// Muminek: zagrywasz jeszcze raz; Migotka: druga osoba bierze też z twoich kępek; Mała Mi: różnica dwa
f = puste(); f[0] = [K(0, 12), K(0, 13)]; f[1] = [K(1, 2)]; f[8] = [K(2, 5)]; ustaw(s = nowa(), f); G.graj(s, K(0, 13)); assert.equal(s.tura, 0); assert.equal(s.top, K(0, 13));
assert.deepEqual(G.ruchy(s), [K(0, 12)]); G.graj(s, K(0, 12)); assert.equal(s.tura, 1); assert.equal(s.mig, 1);
f = puste(); f[0] = [K(1, 11)]; f[1] = [K(1, 10), K(2, 9)]; f[8] = [K(2, 7)]; ustaw(s = nowa(), f, { top: K(2, 12), tura: 1, mig: 1 }); // bot (1) po Migotce: może brać z kępek 0
assert.deepEqual(G.ruchy(s), [K(1, 11)]); G.graj(s, K(1, 11)); assert.equal(s.mi, 1); assert.equal(s.tura, 0); assert.ok(G.ruchy(s).includes(K(2, 9)), 'Mała Mi: różnica dwa (J → 9)'); G.graj(s, K(2, 9)); assert.equal(s.mi, 0);
// bez mocy (trudno) K nie daje drugiego ruchu
f = puste(); f[0] = [K(0, 13)]; ustaw(s = nowa('trudno'), f, { top: K(1, 12) }); G.graj(s, K(0, 13)); assert.equal(s.tura, 1);
// pas: nie masz ruchu; dwa pasy po kolei kończą; ruch zeruje licznik
f = puste(); f[0] = [K(0, 9)]; ustaw(s = nowa(), f); assert.deepEqual(G.ruchy(s), ['pas'], 'kępka z jedną kartą nie idzie do kieszeni');
f = puste(); f[0] = [K(0, 9)]; f[8] = [K(0, 8)]; ustaw(s = nowa('normalnie'), f); assert.deepEqual(G.ruchy(s), ['pas']); G.graj(s, 'pas'); assert.equal(s.tura, 1); assert.deepEqual(G.ruchy(s), ['pas']); G.graj(s, 'pas'); assert.ok(s.koniec && !s.wygrana);
// kieszeń: wsunięta karta gra się jak z kępki; tylko raz w grze
f = puste(); f[0] = [K(0, 9), K(0, 2)]; ustaw(s = nowa(), f, { top: K(0, 5) }); G.graj(s, { a: 'kie', k: K(0, 2) }); assert.equal(s.kie[0], K(0, 2)); assert.equal(s.tura, 1); assert.equal(s.ku[0], 1);
G.graj(s, 'pas'); G.graj(s, K(0, 2)); assert.equal(s.kie[0], null); assert.equal(s.top, K(0, 2));
// wspólna kępka: dostępna dla obojga
f = puste(); f[16] = [K(0, 4), K(0, 6)]; ustaw(s = nowa('normalnie'), f, { top: K(0, 5) }); assert.deepEqual(G.ruchy(s), [K(0, 6)]); s.tura = 1; assert.deepEqual(G.ruchy(s), [K(0, 6)]);
// wygrana: 52 korale
s = nowa(); f = puste(); f[0] = [K(0, 2)]; ustaw(s, f, { sz: Array(51).fill(0).map((_, i) => 1000 + i), top: K(3, 1) }); G.graj(s, K(0, 2)); assert.ok(s.koniec && s.wygrana);
// rada po kolei w wielu rozdaniach: pamięć solvera nie może mieszać rozdań
for (let z = 1; z <= 15; z++) { const t = nowa('normalnie', z), r = G.rada(t); if (r !== null) assert.ok(G.ruchy(t).some(x => JSON.stringify(x) === JSON.stringify(r)), `rada z innego rozdania: ${z}`); }
// liczniki w partiach (tak grają boty szybko): K, Q, J, pas, kieszeń zachodzą
const lic = { K: 0, Q: 0, J: 0, pas: 0, kie: 0, wsp: 0 }; for (let z = 0; z < 60; z++) { const t = nowa('latwo', z), r = los(z + 5); while (!t.koniec) { const L = G.ruchy(t), x = G.szybki(t, L, r); if (x === 'pas') lic.pas++; else if (typeof x === 'object') lic.kie++; else { if (/wspólnej/.test(G.opis(t, x))) lic.wsp++; const q = x & 15; if (q === 13) lic.K++; if (q === 12) lic.Q++; if (q === 11) lic.J++; } G.graj(t, x); } }
for (const [k, n] of Object.entries(lic)) assert.ok(n > 0, 'reguła nie zachodzi: ' + k);
console.log('   perly: liczniki', JSON.stringify(lic));
