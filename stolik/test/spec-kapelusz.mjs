// Kapelusz Czarodzieja: rozdanie, tura (zapowiedź, wrzuć, wyjmij inną, najwyżej trzy zostają), czwórki, Bobek, zegar; bot nie zagląda w cudze ręce; wygrane bota blisko symulatora
import assert from 'node:assert/strict'; import G, { rada } from '../spec/mumin/kapelusz.js'; import { K, R } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const nowa = (osob = '2', rund = '8', z = 1) => G.rozdaj(nowyMecz(G, { osob, rund, rece: 'zakryte' }, z), los(z)), J = JSON.stringify;
const uloz = (rece, hat, x = {}) => { const s = nowa(String(rece.length)); return Object.assign(s, { rece: rece.map(h => h.slice()), hat: hat.slice(), czw: [] }, x); };
// rozdanie: dwie w Kapeluszu, reszta po równo (4 os: 8 8 7 7), czwórki z rozdania już leżą
for (const [n, d] of [['2', [15, 15]], ['3', [10, 10, 10]], ['4', [8, 8, 7, 7]]]) for (let z = 1; z <= 40; z++) { const s = nowa(n, '8', z), w = s.czw.length * 4;
  assert.equal(s.hat.length, 2); assert.equal(s.rece.flat().length + w, 30); if (!w) assert.deepEqual(s.rece.map(h => h.length), d); assert.ok(s.rece.every(h => [7, 8, 9, 10, 11, 12, 13, 14].every(r => h.filter(k => R(k) === r).length < 4))); }
// tura: zapowiedź (tylko ranga w ręce, jedna na turę, cudzej nie), wrzuć, wyjmij inną niż wrzucona
{ const s = uloz([[K(0, 7), K(1, 7), K(0, 9)], [K(0, 8), K(1, 8)]], [K(2, 7), K(2, 8)]);
  assert.deepEqual(G.ruchy(s).filter(r => typeof r === 'string' && r[0] === 'z'), ['z7', 'z9']); G.graj(s, 'z7'); assert.equal(s.claim[7], 0); assert.ok(!G.ruchy(s).some(r => typeof r === 'string' && r[0] === 'z'), 'jedna zapowiedź na turę');
  G.graj(s, K(0, 9)); assert.deepEqual(s.hat, [K(2, 7), K(2, 8), K(0, 9)]); assert.ok(!G.ruchy(s).includes(K(0, 9)), 'nie ta właśnie wrzucona'); assert.ok(G.ruchy(s).includes('nie wyjmuję'));
  G.graj(s, K(2, 7)); assert.deepEqual([s.tura, s.rece[0].length, s.hat.length], [1, 3, 2]); assert.ok(!G.ruchy(s).includes('z7'), 'zapowiedziana jest moja');
  assert.ok(G.ruchy(s).includes('z8')); }
// cztery w Kapeluszu: wyjąć trzeba
{ const s = uloz([[K(0, 7), K(0, 9)], [K(0, 8)]], [K(2, 7), K(2, 8), K(3, 10)]); G.graj(s, K(0, 9)); assert.ok(!G.ruchy(s).includes('nie wyjmuję')); assert.equal(G.ruchy(s).length, 3); }
// czwórka: wyjęta czwarta kładzie się od razu; osiem czwórek = wygrana
{ const s = uloz([[K(0, 7), K(1, 7), K(2, 7)], [K(0, 8)]], [K(3, 7)]); G.graj(s, 'nie wrzucam'); G.graj(s, K(3, 7)); assert.deepEqual(s.rece[0], []); assert.deepEqual(J(s.czw), J([{ r: 7, p: 0 }]));
  assert.ok(G.zdarzenia(s).some(t => /cztery siódemki/.test(t))); }
{ const s = uloz([[K(0, 14), K(1, 14), K(2, 14)], []], [K(3, 14)], { czw: [7, 8, 9, 10, 11, 12, 13].map(r => ({ r, p: 1 })) }); G.graj(s, 'nie wrzucam'); G.graj(s, K(3, 14)); assert.ok(s.koniec && s.wygrana); }
// Bobek: raz na grę, karta prosto do ręki (biorący z czwórką kładzie ją od razu), zamiast wrzucania i wyjmowania
{ const s = uloz([[K(3, 9), K(0, 7)], [K(0, 9), K(1, 9), K(2, 9)], [K(0, 8)]], [K(2, 7)]); G.graj(s, 'bobek'); assert.ok(G.ruchy(s).some(r => J(r) === J({ k: K(3, 9), q: 2 })));
  G.graj(s, { k: K(3, 9), q: 1 }); assert.deepEqual([s.tura, s.bob, s.czw.length, s.hat.length], [1, true, 1, 1]); assert.ok(!G.ruchy(s).includes('bobek')); }
// zegar: po każdej rundzie; koniec rund bez ośmiu czwórek = przegrana
{ const s = nowa('2', '6', 3), tura = () => { G.graj(s, 'nie wrzucam'); G.graj(s, 'nie wyjmuję'); }; for (let i = 0; i < 10; i++) tura(); assert.ok(!s.koniec); assert.ok(G.zdarzenia(s).some(t => /koniec rundy 5/.test(t)));
  tura(); assert.ok(!s.koniec); tura(); assert.ok(s.koniec && !s.wygrana); assert.ok(G.zdarzenia(s).some(t => /Zegar się skończył/.test(t))); }
// bot zna tylko swoją rękę: ta sama rada, gdy cudze ręce przetasowane
for (const n of ['2', '3', '4']) for (let z = 1; z <= 30; z++) { const s = nowa(n, '8', z); for (let i = 0; i < 5 + z % 9 && !s.koniec; i++) G.graj(s, rada(s)); if (s.koniec) continue; const p = s.tura;
  for (let j = 0; j < 3; j++) assert.equal(J(rada(G.losuj(s, p, los(z * 31 + j)))), J(rada(s)), 'rada zależy od cudzych kart'); }
// bot za wszystkich: wygrane blisko symulatora (bez Bobka 2 os 44 / 79 / 98; z Bobkiem w ostatniej rundzie 46 / 90 / 100), rodzaje ruchów zachodzą
const N = +process.env.NW || 150, rodz = new Set(), rodzaj = r => typeof r === 'number' ? 'karta' : typeof r === 'object' ? 'daj' : r[0] === 'z' ? 'zapowiedź' : r;
for (const [n, cel] of [['2', [46, 90, 100]], ['3', [27, 74, 97]], ['4', [37, 81, 98]]]) { const wyn = [];
  for (const [i, rund] of ['6', '7', '8'].entries()) { let w = 0; for (let z = 0; z < N; z++) { const s = nowa(n, rund, 5000 + z); let k = 0; while (!s.koniec) { const r = rada(s); rodz.add(rodzaj(r)); G.graj(s, r); assert.ok(k++ < 2000); } if (s.wygrana) w++; }
    const pr = 100 * w / N; wyn.push(pr.toFixed(0)); assert.ok(Math.abs(pr - cel[i]) < 15, `${n} os, ${rund} rund: ${pr}% zamiast ok. ${cel[i]}%`); }
  if (!process.env.TEST) console.log(`  kapelusz ${n} os, 6 / 7 / 8 rund: ${wyn.join(' / ')}% (cel ${cel.join(' / ')})`); }
for (const x of ['karta', 'daj', 'zapowiedź', 'bobek', 'nie wrzucam', 'nie wyjmuję']) assert.ok(rodz.has(x), 'nigdy: ' + x);
