// Słabszy przeciwnik (bot.js, slabszy): rywal czasem gra gorszy, zawsze legalny ruch; partner i kooperacja jak zwykle; bez ustawienia nic się nie zmienia
import assert from 'node:assert/strict'; import { klucz, kto, mysl } from '../wspolne/bot.js'; import { domyslne, nowyMecz } from '../wspolne/stol.js'; import { los } from '../wspolne/los.js';
async function sprawdz(g, opcje, prob, wrog) { // wrog(p): czy miejsce p gra przeciw graczowi 0
  const G = (await import(`../${g.includes('/') ? 'spec' : 'gry'}/${g}.js`)).default, m = nowyMecz(G, { ...domyslne(G), ...opcje }, 5), s = G.rozdaj(m, los(5)), l = los(6), ile = { wrog: 0, inne: 0, swoj: 0 };
  for (let n = 0; !s.koniec && n < 60; n++) {
    const a = G.automat && G.automat(s, l), L = G.ruchy(s); if (a !== null && a !== undefined && a !== false) { G.graj(s, a); continue; } if (L.length === 1) { G.graj(s, L[0]); continue; }
    const p = kto(G, s), zwykly = mysl(G, s, { prob, ms: 1e9, los: los(n) }), zero = mysl(G, s, { prob, ms: 1e9, los: los(n), slabszy: 0 }), l2 = los(n), po = (l2(), mysl(G, s, { prob, ms: 1e9, los: l2 })) /* zwykły ruch przy tym samym losie, co po losowaniu pomyłki */, slaby = mysl(G, s, { prob, ms: 1e9, los: los(n), slabszy: 1 });
    assert.equal(klucz(zwykly.r), klucz(zero.r), `${g}: bez ustawienia inny ruch`); assert.ok(L.some(r => klucz(r) === klucz(slaby.r)), `${g}: ruch spoza listy`);
    if (wrog(p)) { ile.wrog++; if (slaby.oceny.length ? klucz(slaby.r) !== klucz(slaby.oceny[0].r) : klucz(slaby.r) !== klucz(po.r)) ile.inne++; }
    else if (p) { ile.swoj++; assert.ok(slaby.oceny.length ? klucz(slaby.r) === klucz(slaby.oceny[0].r) : klucz(slaby.r) === klucz(po.r), `${g}: partner się myli`); }
    G.graj(s, zwykly.r);
  }
  return ile;
}
for (const [g, o, prob, wrog, prog] of [['schnapsen', {}, 40, p => p === 1, .7], ['gin', {}, 40, p => p === 1, .7], ['spades', {}, 40, p => p & 1, .5], ['concerto', {}, 40, p => p & 1, .5], ['crew', {}, 40, () => false], ['mumin/kometa', {}, 40, () => false], ['kanasta', {}, 40, () => false]]) {
  const x = await sprawdz(g, o, prob, wrog); if (prog) assert.ok(x.wrog > 3 && x.inne >= x.wrog * prog, `${g}: ${JSON.stringify(x)}`); else assert.ok(x.swoj > 3, `${g}: ${JSON.stringify(x)}`); console.log(g, JSON.stringify(x));
}
console.log('OK');
