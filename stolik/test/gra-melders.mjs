import assert from 'node:assert/strict'; import G, { druzyna, elita, kujony, nauczyciel, punkty, samotnik } from '../gry/melders.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const Z = { T: 0, C: 1, H: 2, P: 3 }, k = t => K(Z[t[0]], +t.slice(1)), t = a => a.split(' ').map(k), kl = (a = '', b = '', c = '', d = '') => ({ 4: a ? t(a) : null, 3: b ? t(b) : null, 2: c ? t(c) : null, 1: d ? t(d) : null }), nowa = (osob = '2', z = 1) => G.rozdaj(nowyMecz(G, { osob }, z), los(z));
// kujony: 9, 6 i 0 jak w przykładach autora; drużyna: najliczniejszy kolor, przy równych wyższa suma
assert.deepEqual([kujony(t('P6 T4 C3')), kujony(t('H6 H4 T3')), kujony(t('H6 P5 T4')), kujony(t('H6 H4 H3'))], [9, 6, 0, 3]); assert.deepEqual(druzyna(t('P9 P2 P3 H10')), { n: 3, suma: 14 }); assert.deepEqual(druzyna(t('P9 P2 H10 H5')), { n: 2, suma: 15 });
// sportowcy trzech graczy: sumy 19 (3 karty), 18 (4 karty), 14: 6, 4 i 0 punktów; we dwoje raz, remis liczy się obu
{ const n = t('T11 C12 H13'), s = { n: 3, nau: t('H13 H13 H13'), kl: [kl('P10 P6 P3 T2'), kl('T8 T5 T4 T1'), kl('C7 C4 C3 P9')] }; assert.deepEqual(punkty(s).map(x => x[4]), [6, 4, 0]); assert.ok(n); const d = { n: 2, nau: t('H13 C13'), kl: [kl('P10 P6 P3 T2'), kl('T10 T9 C1 H1')] }; assert.deepEqual(punkty(d).map(x => x[4]), [3, 2]); }
// elita: 4 kara i 2 kiery u sąsiada to 6; dwie w jednym kolorze liczą się obie
assert.equal(elita(t('C5 H9'), t('C1 C2 C3 C13 H4 H8 P1 T1')), 6); assert.equal(elita(t('C5 C9'), t('C1 C2 H4')), 4);
// samotnik 6 trefl: 7 trefl i 6 karo to -2, bez podobnych +4, nauczyciel liczy się kolorem
assert.equal(samotnik(k('T6'), t('H13 T7 C6 P9 T6')), -2); assert.equal(samotnik(k('T6'), t('H13 P9 T6')), 4); assert.equal(samotnik(k('T6'), t('T13 P9 T6')), -1);
// nauczyciele
assert.equal(nauczyciel(k('P11'), kl('P10 P6 H3 T2')), 2); assert.equal(nauczyciel(k('P12'), kl('', 'H9 T9 C9')), 4); assert.equal(nauczyciel(k('P12'), kl('', 'P9 T9 C9')), 0); assert.equal(nauczyciel(k('P13'), kl('', '', 'P9 P2')), 4); assert.equal(nauczyciel(k('P13'), kl()), 0);
// elita patrzy na gracza po prawej (poprzedni w kolejce)
{ const s = { n: 3, nau: t('H13 T11 C11'), kl: [kl('', '', 'C2 P3'), kl(), kl('', 'C4 C5 C6')] }; assert.equal(punkty(s)[0][2], 4); }
for (const o of ['2', '3', '4']) { const s = nowa(o); assert.ok(s.rece.every(h => h.length === 7) && s.wym.length === 4); assert.equal(G.karty(s).length, 52); assert.equal(G.ruchy(s).length, 35 + 35 + 21 + 7); }
// kolejność brania: mniejsza grupa, przy równych najbliżej osła zgodnie z ruchem; ostatni dostaje osła; nadmiar odpada
{ const s = nowa('4'); s.osiol = 2; const g = n => ({ k: s.rece[s.tura].slice(0, n) }); G.graj(s, g(2)); G.graj(s, g(1)); G.graj(s, g(4)); G.graj(s, g(2)); assert.deepEqual([s.faza, s.kol], ['wymiana', [1, 3, 0, 2]]); for (let i = 0; i < 4; i++) G.graj(s, s.wym[0]); assert.deepEqual([s.osiol, s.runda, s.faza, s.tura, s.wym.length, s.rece.map(h => h.length)], [2, 2, 'wybor', 0, 4, [6, 7, 4, 6]]); assert.ok(G.ruchy(s).every(r => r.k.length !== 2));
  const d = nowa('2'); d.osiol = 1; G.graj(d, { k: d.rece[0].slice(0, 3) }); G.graj(d, { k: d.rece[1].slice(0, 3) }); assert.deepEqual(d.kol, [1, 0]); G.graj(d, d.wym[0]); G.graj(d, d.wym[0]); assert.deepEqual([d.odl.length, d.osiol], [2, 0]); }
// remis: wygrywa osioł
{ const s = nowa('2'); s.kl = [kl(), kl()]; s.osiol = 1; s.koniec = true; assert.deepEqual(G.wynik(s).kto, [1]); const f = nowa('3'); f.kl = [kl('', 'P6 T4 C3'), kl('', 'P6 T4 C3'), kl()]; f.nau = t('H13 H13 H13'); f.osiol = 2; assert.deepEqual(G.wynik(f).kto, [0, 1]); }
for (const o of ['2', '3', '4']) for (let z = 0; z < 12; z++) { const s = nowa(o, z), l = los(z); while (!s.koniec) { const L = G.ruchy(s), Q = G.kandydaci(s, L); assert.ok(Q.length && Q.every(r => L.includes(r))); G.graj(s, z & 1 ? G.szybki(s, L, l) : L[Math.floor(l() * L.length)]); } assert.ok(s.kl.every(x => [4, 3, 2, 1].every(n => x[n].length === n)) && s.rece.every(h => !h.length)); assert.equal(G.karty(s).length, 52); }
console.log('melders: zasady OK');
