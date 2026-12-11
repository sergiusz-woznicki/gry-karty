import assert from 'node:assert/strict'; import G from '../gry/kasyno.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3], stan = (reka, stol) => Object.assign(G.rozdaj(nowyMecz(G, { osob: '2', do: '21' }, 1), los(1)), { stol, tura: 0, rece: [reka, [K(C, 13)]] });
let s = stan([K(C, 8)], [K(D, 3), K(H, 5), K(P, 2), K(C, 6)]); assert.ok(G.ruchy(s).some(r => r.z && r.z.length === 4)); // dwie grupy naraz: 3+5 i 2+6
s = stan([K(C, 3), K(D, 8)], [K(H, 5)]); const b = G.ruchy(s).find(r => r.b && r.v === 8); assert.ok(b); G.graj(s, b); assert.ok(!G.ruchy({ ...s, tura: 0, rece: [[K(D, 8), K(C, 4)], s.rece[1]] }).some(r => !r.z && !r.b)); // z budowlą nie wolno tylko położyć
s = stan([K(C, 12)], [K(D, 12), K(H, 2)]); assert.deepEqual(G.ruchy(s).filter(r => r.z).map(r => r.z), [['k' + K(D, 12)]]); // figura bierze figurę
