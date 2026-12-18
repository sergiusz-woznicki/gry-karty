// Zimowi goście: rozdanie, para (też z cudzym słoikiem), pojedynczo (gość zostaje), odesłanie, druga fala (odpada barwa gościa), moce figur, przyjaciele, przegrana i wygrana,
// kampania; bot nie zna talii; wygrane bota na nocach blisko symulatora (gracz na oko: 96 76 68 65 41)
import assert from 'node:assert/strict'; import G, { rada } from '../spec/mumin/goscie.js'; import { K, DRUGA } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz, zamknij } from '../wspolne/stol.js';
const [T, D, H, P] = [0, 1, 2, 3], J = JSON.stringify, mecz = (n = 1, z = 'jeden') => nowyMecz(G, { start: String(n), zakres: z }, 1);
const nowa = (n = 1, z = 1) => G.rozdaj(mecz(n), los(z)), ma = (s, x) => G.ruchy(s).some(y => J(y) === J(x));
const uloz = (n, x) => { const s = nowa(n); for (const g of s.g) { g.talia.push(...g.rzad, ...g.odrz); g.rzad = []; g.odrz = []; } s.goscie.push(...s.pend); s.pend = [];
  const zdejmij = k => { for (const t of [s.g[0].talia, s.g[1].talia, s.goscie]) { const i = t.indexOf(k); if (i >= 0) { t.splice(i, 1); return; } } throw new Error('brak ' + k); };
  for (const p of [0, 1]) for (const k of x.rz[p]) { zdejmij(k); s.g[p].rzad.push(k); } for (const k of x.pend) { zdejmij(k); s.pend.push(k); } return Object.assign(s, x.s || {}); };
// rozdanie: rzędy 4 (noc 1) albo 3, trzech gości (noc 5: czterech), przyjaciele
for (const [n, t, g, jk] of [[1, 4, 3, ''], [2, 3, 3, 'hwr'], [3, 3, 3, 'w'], [4, 3, 3, ''], [5, 3, 4, 'hwr']]) { const s = nowa(n); assert.deepEqual(s.g.map(x => x.rzad.length), [t, t]); assert.equal(s.pend.length, g); assert.equal(Object.keys(s.J).join(''), jk);
  assert.ok(s.pend.every(k => (k >> 4 & 7) === 1 || (k >> 4 & 7) === 2)); assert.equal(new Set(G.karty(s)).size, 88); }
// para: suma dokładnie, karty zostają, jedna może być z rzędu drugiej osoby; pojedynczo: wyższa przeciwnej barwy, gość zostaje w rzędzie
{ const s = uloz(4, { rz: [[K(T, 3), K(P, 4), K(T, 9)], [K(P, 5) + DRUGA, K(T, 2) + DRUGA]], pend: [K(H, 7), K(D, 8), K(H, 10)] });
  assert.ok(ma(s, { a: K(H, 7), t: 'd', i: K(T, 3), j: K(P, 4) })); assert.ok(ma(s, { a: K(H, 7), t: 'D', i: K(T, 3), j: K(P, 4) + DRUGA }) === false); assert.ok(ma(s, { a: K(D, 8), t: 'D', i: K(T, 3), j: K(P, 5) + DRUGA }));
  assert.ok(ma(s, { a: K(D, 8), t: 's', i: K(T, 9) }) && !ma(s, { a: K(H, 10), t: 's', i: K(T, 9) }));
  G.graj(s, { a: K(H, 7), t: 'd', i: K(T, 3), j: K(P, 4) }); assert.equal(s.g[0].rzad.length, 3); assert.deepEqual(s.odg, [K(H, 7)]);
  G.graj(s, { a: K(D, 8), t: 's', i: K(T, 9) }); assert.ok(s.g[0].rzad.includes(K(D, 8)) && s.g[0].odrz.includes(K(T, 9)));
  G.graj(s, { a: K(H, 10), t: 'x', i: K(T, 3) }); assert.equal(s.goscie.at(-1), K(H, 10)); assert.ok(s.g[0].odrz.includes(K(T, 3))); assert.equal(s.tura, 1, 'trzech gości: kolej drugiej osoby'); assert.equal(s.g[0].rzad.length, 3, 'rząd uzupełniony'); }
// druga fala: przy parze odpada karta tej samej barwy co gość
{ const s = uloz(4, { rz: [[K(T, 3), K(H, 4)], [K(P, 5) + DRUGA]], pend: [K(P, 7), K(H, 9)], s: { fala2: true } }); G.graj(s, { a: K(P, 7), t: 'd', i: K(T, 3), j: K(H, 4) }); assert.deepEqual(s.g[0].rzad, [K(H, 4)]); assert.ok(s.g[0].odrz.includes(K(T, 3))); }
// moce: Muminek bez barwy, Migotka z talii do rzędu, Mała Mi odsyła bez straty raz w turze, Tatuś z odrzuconych (także siebie)
{ const s = uloz(4, { rz: [[K(T, 13), K(P, 12), K(T, 11), K(T, 2)], [K(P, 5) + DRUGA]], pend: [K(P, 9), K(H, 2), K(D, 5)], s: { fala2: true } });
  assert.ok(ma(s, { a: K(P, 9), t: 's', i: K(T, 13) }), 'Muminek bez względu na barwę'); 
  G.graj(s, { a: K(H, 2), t: 'x', i: K(T, 11) }); assert.ok(s.g[0].rzad.includes(K(T, 11)) && s.mi, 'Mała Mi zostaje');
  G.graj(s, { a: K(D, 5), t: 'x', i: K(T, 11) }); assert.ok(!s.g[0].rzad.includes(K(T, 11)), 'drugi raz w turze kosztuje'); const top = s.g[0].talia[0]; G.graj(s, { a: K(P, 9), t: 'x', i: K(P, 12) }); assert.ok(s.g[0].rzad.includes(top), 'Migotka: karta z talii do rzędu'); }
{ const s = uloz(4, { rz: [[K(T, 2)], [K(P, 11) + DRUGA, K(T, 4) + DRUGA]], pend: [K(H, 3), K(D, 6), K(H, 8)], s: { tura: 1 } }); s.g[1].odrz = [K(T, 9) + DRUGA];
  G.graj(s, { a: K(H, 3), t: 's', i: K(T, 4) + DRUGA }); G.graj(s, { a: K(D, 6), t: 'x', i: K(P, 11) + DRUGA }); assert.ok(s.g[1].rzad.includes(K(P, 11) + DRUGA), 'Tatuś wraca sam (najwyższy)'); assert.ok(G.zdarzenia(s).some(t => /Tatuś/.test(t))); }
{ const s = uloz(1, { rz: [[K(T, 11)], [K(P, 4) + DRUGA]], pend: [K(H, 9)] }); s.goscie = []; G.graj(s, { a: K(H, 9), t: 'x', i: K(T, 11) }); assert.ok(s.g[0].odrz.includes(K(T, 11)) && !s.g[0].rzad.includes(K(T, 11)), 'pusta talia gości: Mała Mi kosztuje'); }
// przyjaciele
{ const s = uloz(2, { rz: [[K(T, 2)], [K(P, 4) + DRUGA, K(P, 6) + DRUGA]], pend: [K(H, 9), K(D, 10), K(H, 5)] });
  G.graj(s, { a: K(H, 9), t: 'H' }); assert.ok(s.odg.includes(K(H, 9))); G.graj(s, { a: K(D, 10), t: 'W' }); assert.equal(s.goscie.at(-1), K(D, 10)); G.graj(s, { t: 'R', j: K(P, 4) + DRUGA }); assert.ok(s.g[0].rzad.includes(K(P, 4) + DRUGA));
  assert.ok(!G.ruchy(s).some(x => ['H', 'W', 'R'].includes(x.t))); }
// przegrana: pusty rząd, gość czeka; wygrana: druga talia gości pusta
{ const s = uloz(4, { rz: [[K(T, 2)], [K(P, 4) + DRUGA]], pend: [K(H, 9), K(D, 10)] }); G.graj(s, { a: K(H, 9), t: 'x', i: K(T, 2) }); assert.ok(s.koniec && !s.wygrana); assert.ok(G.zdarzenia(s).some(t => /przegrana/.test(t))); }
{ const s = uloz(4, { rz: [[K(T, 2), K(T, 3)], [K(P, 4) + DRUGA]], pend: [K(H, 5)], s: { fala2: true } }); s.goscie = []; G.graj(s, { a: K(H, 5), t: 'd', i: K(T, 2), j: K(T, 3) }); assert.ok(s.koniec && s.wygrana); }
// kampania
{ const m = mecz(1, 'kampania'), wyn = ok => { const s = G.rozdaj(m, los(m.nr + 3)); Object.assign(s, { koniec: true, wygrana: ok }); zamknij(G, m, s); };
  for (const ok of [true, false, true, true]) wyn(ok); assert.equal(G.koniecMeczu(m), null); wyn(true); const k = G.koniecMeczu(m); assert.ok(k.wygrana && /4 z 5.*Lodowa Pani/.test(k.tekst), k.tekst); }
// bot nie zna talii gości ani spiżarni
for (let z = 1; z <= 20; z++) { const s = nowa(1 + z % 5, z); for (let i = 0; i < 3 + z && !s.koniec; i++) G.graj(s, rada(s)); if (s.koniec) continue;
  for (let j = 0; j < 3; j++) assert.equal(J(rada(G.losuj(s, s.tura, los(z * 31 + j)))), J(rada(s)), 'rada zależy od talii'); }
// bot za oboje: wygrane blisko symulatora, rodzaje ruchów zachodzą
const N = +process.env.NW || 300, CEL = [96, 76, 68, 65, 41], rodz = new Set();
for (let n = 1; n <= 5; n++) { let w = 0; for (let z = 0; z < N; z++) { const s = nowa(n, 8000 + z); let k = 0; while (!s.koniec) { const x = rada(s); rodz.add(x.t); G.graj(s, x); assert.ok(k++ < 2000); } assert.equal(new Set(G.karty(s)).size, 88); if (s.wygrana) w++; }
  const pr = 100 * w / N; assert.ok(Math.abs(pr - CEL[n - 1]) < 10, `noc ${n}: ${pr}% zamiast ok. ${CEL[n - 1]}%`); if (!process.env.TEST) console.log(`  goście noc ${n}: ${pr.toFixed(0)}% (symulator ${CEL[n - 1]}%)`); }
for (const x of ['d', 'D', 's', 'x', 'H', 'W', 'R']) assert.ok(rodz.has(x), 'nigdy: ' + x);
