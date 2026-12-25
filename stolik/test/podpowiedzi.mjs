// Podpowiedź z uzasadnieniem: pewność i plan (bot.js: pewnosc, dalszyCiag; stol.js: uzasadnienie, pelnaNazwa)
import assert from 'node:assert/strict'; import { klucz, kto, mysl, pewnosc } from '../wspolne/bot.js'; import { domyslne, nowyMecz, pelnaNazwa, uzasadnienie } from '../wspolne/stol.js'; import { los } from '../wspolne/los.js';
const o = (r, sr, od = 10, n = 1000) => ({ r, n, sr, od }), typ = (...a) => pewnosc(a, a[0].r).typ, zdanie = (...a) => uzasadnienie({ r: a[0].r, oceny: a }, String);
assert.equal(typ(o(1, 5)), 'jeden'); assert.equal(typ(o(1, 5), o(2, 1)), 'wyrazny'); assert.equal(typ(o(1, 5), o(2, 3.5)), 'lekko'); assert.equal(typ(o(1, 5), o(2, 4.9), o(3, 0)), 'prawie'); assert.equal(typ(o(1, 5), o(2, 4.9), o(3, 5.1)), 'jedno');
assert.equal(typ(o(1, 500, 1000), o(2, 100, 1000)), typ(o(1, .5, 1), o(2, .1, 1)), 'próg nie zależy od jednostki'); assert.equal(typ(o(1, 24, 0), o(2, 24, 0)), 'jedno'); assert.equal(typ(o(1, 24, 0), o(2, 23, 0)), 'wyrazny'); assert.equal(typ(o(1, 5, 10, 20), o(2, 2, 10, 20)), 'jedno', 'za mało prób, żeby widzieć różnicę');
assert.match(zdanie(o(1, 5), o(2, 4.9), o(3, 4.9), o(4, 4.9), o(5, 0)), /prawie to samo: 2, 3 i inne \(1\)/); assert.equal(uzasadnienie({ r: 1, oceny: [o(1, 5), o(2, 0)], plan: ['a', 'a', 'b'] }, String), ', wyraźnie. Potem zwykle: a, b.');
// prawdziwe gry: plan nie zmienia wyboru, nie zdradza zakrytych kart układem stanu (te same losowania = ten sam plan) i ma najwyżej trzy ruchy
let planow = 0;
for (const g of ['quarters', 'dwoje', 'regicide', 'gops', 'mgla', 'kierki']) {
  const G = (await import(`../gry/${g}.js`)).default, s = G.rozdaj(nowyMecz(G, domyslne(G), 3), los(3)), l = los(4), nazwa = (x, r) => pelnaNazwa(G, x, r);
  for (let i = 0; !s.koniec && i < 12; i++) {
    const a = G.automat && G.automat(s, l); if (a !== null && a !== undefined && a !== false) { G.graj(s, a); continue; } const L = G.ruchy(s); if (L.length === 1) { G.graj(s, L[0]); continue; }
    const p = { prob: 400, ms: 1e9 }, ja = kto(G, s), przed = JSON.stringify(s), bez = mysl(G, s, { ...p, los: los(i) }), z = mysl(G, s, { ...p, los: los(i), plan: nazwa }), inny = mysl(G, G.losuj(s, ja, los(99)), { ...p, los: los(i), plan: nazwa });
    assert.equal(klucz(bez.r), klucz(z.r), `${g}: plan zmienił ruch`); assert.equal(JSON.stringify(s), przed, `${g}: plan zmienił stan`); assert.equal(bez.plan, undefined);
    if (z.oceny.length) { assert.ok(z.plan.length <= 3 && z.plan.every(x => typeof x === 'string' && x)); if (z.plan.length) planow++; assert.doesNotMatch(uzasadnienie(z, r => nazwa(s, r)), /undefined|NaN|\[object/); } assert.ok(inny.oceny.length === z.oceny.length, `${g}: inne ruchy po przelosowaniu zakrytych kart`);
    G.graj(s, z.r); }
}
assert.ok(planow > 5, `planów tylko ${planow}`); console.log(`podpowiedzi OK, planów ${planow}`);
