// Listopad: stosy i cofka, dni (ręka, sygnał, trzy karty, bez cofki, przyjaciele), moce wspomnień, przyjaciele gdy utkniecie, kampania;
// bot nie zna cudzej ręki ani talii; wygrane bota na dniach blisko symulatora (sim/listopad.js: 76 73 78 76 69 67)
import assert from 'node:assert/strict'; import G, { rada } from '../spec/mumin/listopad.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz, zamknij } from '../wspolne/stol.js';
const [T, D, H, P] = [0, 1, 2, 3], J = JSON.stringify, mecz = (d = 1, x = {}) => nowyMecz(G, { start: String(d), zakres: 'kampania', ...x }, 1);
const nowa = (d = 1, z = 1) => G.rozdaj(mecz(d), los(z)), ma = (s, r) => G.ruchy(s).some(x => J(x) === J(r));
const uloz = (d, rece, x = {}) => { const s = nowa(d), poza = rece.flat(); s.talia = s.talia.concat(s.rece.flat()).filter(k => !poza.includes(k)); return Object.assign(s, { rece: rece.map(h => h.slice()) }, x); };
const V = k => ((k & 15) - 2) * 4 + (k >> 4);
// dni: ręka 5 5 4 4 4 4, przyjaciele, trzy karty, bez sygnału, bez cofki
for (const [d, h, jb, jh, min, syg, cof] of [[1, 5, 0, 0, 2, 1, 1], [2, 5, 0, 0, 2, 0, 1], [3, 4, 1, 0, 2, 1, 1], [4, 4, 0, 1, 2, 1, 1], [5, 4, 1, 1, 3, 1, 1], [6, 4, 1, 1, 2, 1, 0]]) {
  const s = nowa(d); assert.deepEqual(s.rece.map(r => r.length), [h, h]); assert.equal(s.talia.length, 52 - 2 * h); assert.deepEqual([!!s.J.b, !!s.J.h, s.min, +s.syg, +s.cof], [!!jb, !!jh, min, syg, cof], 'dzień ' + d);
  assert.equal(G.ruchy(s).some(x => x.sig !== undefined), !!syg); }
// noc w górę, dzień w dół; cofka ta sama ranga w drugą stronę; co najmniej dwie, potem koniec tury
{ const s = uloz(1, [[K(H, 7), K(T, 7), K(D, 5), K(P, 9), K(T, 3)], [K(T, 2)]]); assert.ok(ma(s, { k: K(D, 5), p: 0 }) && ma(s, { k: K(D, 5), p: 2 }));
  G.graj(s, { k: K(H, 7), p: 0 }); assert.ok(!ma(s, { k: K(D, 5), p: 0 }), 'niżej na noc'); assert.ok(ma(s, { k: K(T, 7), p: 0 }), 'cofka'); assert.ok(!G.ruchy(s).includes('dosc'));
  G.graj(s, { k: K(T, 7), p: 0 }); assert.equal(s.stosy[0], V(K(T, 7))); assert.ok(G.ruchy(s).includes('dosc')); G.graj(s, 'dosc'); assert.equal(s.tura, 1); assert.equal(s.rece[0].length, 5); }
{ const s = uloz(6, [[K(H, 7), K(T, 7), K(D, 5), K(P, 9)], [K(T, 2)]]); G.graj(s, { k: K(H, 7), p: 0 }); assert.ok(!ma(s, { k: K(T, 7), p: 0 }), 'dzień 6 bez cofki'); }
// dzień 5: trzy karty
{ const s = uloz(5, [[K(T, 3), K(T, 4), K(T, 5), K(T, 6)], [K(T, 2)]]); G.graj(s, { k: K(T, 3), p: 0 }); G.graj(s, { k: K(T, 4), p: 0 }); assert.ok(!G.ruchy(s).includes('dosc')); G.graj(s, { k: K(T, 5), p: 0 }); assert.ok(G.ruchy(s).includes('dosc')); }
// Muminek: następna osoba tylko jedną; Migotka: dobierz od razu; Mała Mi: jedna pod prąd do 4 stopni; As: karta pod talię
{ const s = uloz(1, [[K(T, 13), K(D, 3), K(D, 4), K(D, 6), K(D, 8)], [K(T, 5), K(T, 6), K(T, 7), K(T, 8), K(T, 9)]]); G.graj(s, { k: K(T, 13), p: 2 }); assert.ok(G.zdarzenia(s).some(t => /Muminek/.test(t))); G.graj(s, { k: K(D, 3), p: 0 }); G.graj(s, 'dosc');
  assert.equal(s.tura, 1); G.graj(s, { k: K(T, 5), p: 0 }); assert.ok(G.ruchy(s).includes('dosc'), 'po Muminku jedna'); G.graj(s, 'dosc'); G.graj(s, { k: K(D, 4), p: 1 }); assert.ok(!G.ruchy(s).includes('dosc'), 'potem znów dwie'); }
{ const s = uloz(1, [[K(T, 12), K(D, 3), K(D, 4), K(D, 6), K(D, 8)], [K(T, 2)]]); const n = s.talia.length; G.graj(s, { k: K(T, 12), p: 0 }); assert.equal(s.rece[0].length, 5); assert.equal(s.talia.length, n - 1); }
{ const s = uloz(1, [[K(T, 11), K(P, 8), K(P, 9), K(T, 10), K(D, 2)], [K(T, 2)]]); G.graj(s, { k: K(D, 2), p: 0 }); G.graj(s, { k: K(P, 9), p: 0 }); // noc 9♠; W♣ na dzień
  assert.ok(!ma(s, { k: K(P, 8), p: 0, mi: 1 })); G.graj(s, { k: K(T, 11), p: 2 }); assert.ok(ma(s, { k: K(P, 8), p: 0, mi: 1 }), '8♠ pod prąd o 4'); assert.ok(!ma(s, { k: K(T, 10), p: 0, mi: 1 }), '10♣ zwyczajnie');
  G.graj(s, { k: K(P, 8), p: 0, mi: 1 }); assert.equal(s.stosy[0], V(K(P, 8))); assert.ok(!G.ruchy(s).some(x => x.mi), 'tylko jedna'); }
{ const s = uloz(1, [[K(T, 14), K(D, 3), K(D, 4), K(D, 6), K(D, 8)], [K(T, 2)]]); G.graj(s, { k: K(T, 14), p: 3 }); assert.ok(G.ruchy(s).every(x => x.as !== undefined)); G.graj(s, { as: K(D, 8) }); assert.equal(s.talia[0], K(D, 8)); assert.equal(s.rece[0].length, 3); }
// przyjaciele tylko, gdy utkniecie; Bobek wbrew kierunkowi i liczy się; Hatifnatowie: najdalszy stos od nowa; bez nich przegrana
{ const s = uloz(6, [[K(T, 2), K(D, 2), K(H, 2), K(P, 2)], [K(T, 3)]]); s.stosy = [V(K(P, 10)), 51, 0, 0];
  const L = G.ruchy(s); assert.ok(L.some(x => x.bob) && L.includes('hat2') && L.includes('hat3') && !L.includes('hat0'), J(L)); G.graj(s, { k: K(T, 2), p: 0, bob: 1 }); assert.equal(s.polozone, 1); assert.ok(!s.J.b);
  G.graj(s, 'hat2'); assert.equal(s.stosy[2], 52); assert.ok(!s.koniec); G.graj(s, { k: K(P, 2), p: 2 }); G.graj(s, { k: K(H, 2), p: 2 }); assert.ok(G.ruchy(s).includes('dosc')); }
{ const s = uloz(1, [[K(T, 3), K(T, 4), K(T, 5), K(T, 6), K(T, 7)], [K(T, 2)]]); G.graj(s, { sig: 0 }); assert.equal(s.sig[0], 0); assert.ok(!G.ruchy(s).some(x => x.sig !== undefined)); }
{ const s = uloz(1, [[K(H, 5), K(P, 3)], [K(T, 2)]]); s.stosy = [10, 50, 0, 1]; G.graj(s, { k: K(H, 5), p: 0 }); assert.ok(s.koniec && !s.wygrana, 'utknięci bez przyjaciół'); assert.ok(G.zdarzenia(s).some(t => /pokonał/.test(t))); }
// kampania: dni po kolei, przegrany nie kończy; jeden dzień
{ const m = mecz(), wyn = ok => { const s = G.rozdaj(m, los(m.nr + 3)); Object.assign(s, { koniec: true, wygrana: ok }); zamknij(G, m, s); };
  for (const ok of [true, false, true, true, true]) wyn(ok); assert.equal(G.koniecMeczu(m), null); wyn(true); const k = G.koniecMeczu(m); assert.ok(k.wygrana && /5 z 6.*ktoś śpiewa/.test(k.tekst), k.tekst); }
{ const m = mecz(4, { zakres: 'jeden' }); const s = G.rozdaj(m, los(2)); Object.assign(s, { koniec: true, wygrana: true }); zamknij(G, m, s); assert.ok(G.koniecMeczu(m).wygrana); }
// bot zna tylko swoją rękę
for (let z = 1; z <= 30; z++) { const s = nowa(1 + z % 6, z); for (let i = 0; i < 3 + z % 11 && !s.koniec; i++) G.graj(s, rada(s)); if (s.koniec) continue;
  for (let j = 0; j < 3; j++) assert.equal(J(rada(G.losuj(s, s.tura, los(z * 31 + j)))), J(rada(s)), 'rada zależy od cudzych kart'); }
// bot za oboje: wygrane blisko symulatora, wszystkie rodzaje ruchów zachodzą
const N = +process.env.NW || 300, CEL = [76, 73, 78, 76, 69, 67], rodz = new Set(), rodzaj = (s, r) => typeof r === 'string' ? r.slice(0, 3) : r.as !== undefined ? 'as' : r.bob ? 'bob' : r.mi ? 'mi' : 'k' + Math.max(10, r.k & 15);
for (let d = 1; d <= 6; d++) { let w = 0; for (let z = 0; z < N; z++) { const s = nowa(d, 5000 + z); let n = 0; while (!s.koniec) { const r = rada(s); rodz.add(rodzaj(s, r)); G.graj(s, r); assert.ok(n++ < 400); }
    assert.equal(new Set(G.karty(s)).size, 52); if (s.wygrana) w++; }
  const pr = 100 * w / N; assert.ok(Math.abs(pr - CEL[d - 1]) < 10, `dzień ${d}: ${pr}% zamiast ok. ${CEL[d - 1]}%`); if (!process.env.TEST) console.log(`  listopad dzień ${d}: ${pr.toFixed(0)}% (symulator ${CEL[d - 1]}%)`); }
for (const x of ['k10', 'k11', 'k12', 'k13', 'k14', 'dos', 'as', 'mi', 'bob', 'hat']) assert.ok(rodz.has(x), 'nigdy: ' + x); if (!process.env.TEST) console.log('  rodzaje:', [...rodz].sort().join(' '));
