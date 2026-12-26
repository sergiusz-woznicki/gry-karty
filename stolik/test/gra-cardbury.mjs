// Cardbury: przykłady z instrukcji (smog, ludność), dokładanie, zaczynanie wieżowca, burzenie, wszystkie końce
import assert from 'node:assert/strict'; import G, { przyrost } from '../gry/cardbury.js'; import { K, S } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const nowa = (z, o = {}) => G.rozdaj(nowyMecz(G, { miasto: 'o', ...o }, z), los(z)), uloz = (reka, wieze, x = {}) => Object.assign(nowa(1), { reka, wieze, talia: Array.from({ length: 20 }, (_, i) => K(i % 4, 7)) }, x);
for (let z = 1; z < 200; z++) { const s = nowa(z); assert.equal(s.talia.length, 45); assert.ok(new Set(s.reka.map(S)).size > 1); }
// ludność z instrukcji: komplet i dwie pary = 2, z trzecią parą 3, po dwie w każdym kolorze 5
assert.equal(przyrost([K(0, 1), K(0, 2), K(1, 3), K(2, 4), K(2, 5), K(3, 6)]), 2); assert.equal(przyrost([K(0, 1), K(0, 2), K(1, 3), K(1, 9), K(2, 4), K(2, 5), K(3, 6)]), 3); assert.equal(przyrost([0, 1, 2, 3].flatMap(c => [K(c, 1), K(c, 2)])), 5); assert.equal(przyrost([K(0, 1), K(0, 2)]), 0);
// nowy wieżowiec: karta spod niego na rękę, bez dobierania z talii; dołożenie: dwie karty
{ const s = uloz([K(0, 3), K(1, 9)], [[], [], [], []], { pod: [K(2, 2), K(2, 3), K(2, 4), K(2, 5)] }); assert.equal(G.ruchy(s).length, 8); G.graj(s, { k: K(0, 3), j: 1 }); assert.deepEqual(s.reka, [K(1, 9), K(2, 3)]); assert.equal(s.pod[1], 0); assert.equal(s.talia.length, 20); }
{ const s = uloz([K(0, 5), K(0, 2), K(1, 9)], [[K(0, 3)], [], [], []], { pod: [0, K(2, 3), K(2, 4), K(2, 5)] }); assert.ok(!G.ruchy(s).some(r => r.k === K(0, 2)), 'niższa nie wejdzie'); assert.deepEqual(G.ruchy(s).filter(r => r.k === K(0, 5)), [{ k: K(0, 5), j: 0 }]); G.graj(s, { k: K(0, 5), j: 0 }); assert.equal(s.talia.length, 17); assert.equal(s.lud.length, 1); assert.equal(s.reka.length, 4); }
// smog zabiera cały kolor; szósty stos kończy; pusta ręka też kończy
{ const w = () => [[K(0, 3)], [], [], []], r = [K(0, 5), K(3, 2), K(3, 9), K(3, 10), K(1, 1)], T = [K(1, 7), K(2, 8), K(2, 7), K(2, 9)], b = n => Array.from({ length: n }, () => []);
  const s = uloz(r.slice(), w(), { talia: T.slice(), smog: b(4) }); G.graj(s, { k: K(0, 5), j: 0 }); assert.equal(s.smog.length, 5); assert.ok(!s.koniec && !s.reka.some(k => S(k) === 3)); const t = uloz(r.slice(), w(), { talia: T.slice(), smog: b(5) }); G.graj(t, { k: K(0, 5), j: 0 }); assert.equal(t.czemu, 'smog');
  const v = uloz([K(0, 5), K(3, 2)], w(), { talia: [K(1, 1), K(3, 4), K(3, 5)] }); G.graj(v, { k: K(0, 5), j: 0 }); assert.equal(v.czemu, 'reka'); }
// ludność ponad szczyt; burzenie obniża szczyt; burzy się tylko, gdy nic nie pasuje
{ const s = uloz([K(0, 2), K(1, 1)], [[K(0, 3), K(0, 9)], [K(1, 4)], [], []], { lud: [1, 2, 3].map(i => K(3, i)) }); assert.deepEqual(G.ruchy(s), [{ b: 0 }, { b: 1 }]); const t = structuredClone(s); G.graj(s, { b: 0 }); assert.deepEqual(s.wieze[0], []); assert.deepEqual(s.co.gruz, [K(0, 9), K(0, 3)]); assert.ok(!s.koniec); t.lud.push(K(3, 4), K(3, 5)); G.graj(t, { b: 0 }); assert.equal(t.czemu, 'ludnosc'); }
{ const s = uloz([K(0, 9), K(1, 1)], [[K(0, 3)], [], [], []], { talia: [K(2, 1), K(2, 2)] }); G.graj(s, { k: K(0, 9), j: 0 }); assert.equal(s.czemu, 'talia'); }
{ const s = uloz([K(3, 9)], [[1, 2, 3, 4, 5].map(i => K(0, i)), [1, 2, 3, 4].map(i => K(1, i)), [1, 2, 3].map(i => K(2, i)), [K(3, 1)]]); G.graj(s, { k: K(3, 9), j: 3 }); assert.ok(s.koniec && s.wygrana); assert.deepEqual(G.wynik(s).punkty, [0]); }
{ const s = uloz([K(3, 9)], [[1, 2, 3, 4].map(i => K(0, i)), [1, 2, 3].map(i => K(1, i)), [1, 2].map(i => K(2, i)), []], { o: { miasto: 'm' } }); G.graj(s, { k: K(3, 9), j: 3 }); assert.ok(s.wygrana, 'małe miasto 4, 3, 2, 1'); }
console.log('cardbury: zasady OK');
