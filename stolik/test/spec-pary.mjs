// Pary do tańca: wolne karty, strony, schowek, moce postaci, pas i koniec; solver, wygrane wobec zasad i czy każda reguła zachodzi
import assert from 'node:assert/strict'; import G, { rozwiaz } from '../spec/mumin/pary.js'; import { K, R } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const nowa = (poziom = 'normalnie', z = 1) => G.rozdaj(nowyMecz(G, { poziom }, z), los(z)), J = JSON.stringify;
// stół z podanych kolejek { nr: [karty od spodu] }; reszta pusta
const stol = (kol, o = {}, poziom) => { const s = nowa(poziom); s.k = Array.from({ length: 13 }, (_, c) => kol[c] || []); s.h = s.k.map(x => x.length); return Object.assign(s, o); };
const pary = s => G.ruchy(s).filter(r => r.t === 'p' || r.t === 'c').map(r => [r.a, r.b].sort((a, b) => a - b).join()).sort(), para = (...x) => x.sort((a, b) => a - b).join(), chowane = s => G.ruchy(s).filter(r => r.t === 's').map(r => r.a);
const graj = (s, a, b) => { const r = G.ruchy(s).find(x => b === undefined ? x.t === 's' && x.a === a : x.b !== undefined && para(x.a, x.b) === para(a, b)); assert.ok(r, `brak ruchu ${a} ${b}`); G.graj(s, r); };
const [c5, d5, h5, p5] = [0, 1, 2, 3].map(c => K(c, 5)), x = r => K(0, r);
{ const s = nowa(); assert.deepEqual([s.k.length, s.k.flat().length, s.tura, s.C, nowa('latwo').C, nowa('trudno').C], [13, 52, 0, 1, 2, 0]); assert.equal(chowane(s).length, 7, 'równe kolejki: wszystkie wolne, moje to 0-6'); }
// wolna: skrajna zawsze; wewnątrz, gdy choć jedna sąsiednia nie jest wyższa; para musi zahaczać o moją stronę
{ const s = stol({ 0: [x(2), x(3), c5], 1: [d5], 2: [x(7), x(8)], 7: [h5], 12: [p5] }); // kolejka 1 (1 karta) między 3 i 2: niewolna
  assert.deepEqual(pary(s), [para(c5, h5), para(c5, p5)].sort()); assert.ok(!chowane(s).includes(d5)); assert.deepEqual(chowane(s).sort(), [c5, x(8)].sort()); s.tura = 1; assert.deepEqual(pary(s), [para(c5, h5), para(c5, p5), para(h5, p5)].sort(), 'bot: co najmniej jedna z jego strony'); assert.deepEqual(chowane(s).sort(), [h5, p5].sort()); }
// wspólna kolejka jest obojga
{ const s = stol({ 6: [c5], 9: [d5] }); assert.deepEqual(pary(s), [para(c5, d5)]); s.tura = 1; assert.deepEqual(pary(s), [para(c5, d5)]); assert.deepEqual(chowane(s).sort(), [c5, d5].sort()); }
// schowek: pojemność, zejście w parze z kartą skądkolwiek, cudzy niedostępny, dwie karty ze schowka to nie para
{ const s = stol({ 0: [x(9), c5], 9: [x(2), d5], 3: [x(7)] }); graj(s, c5); assert.deepEqual([s.sch, s.tura], [[[c5], []], 1]); assert.deepEqual(pary(s), [], 'bot nie sięga do mojego schowka'); graj(s, d5); assert.deepEqual([pary(s), chowane(s)], [[], []], 'pełny'); assert.deepEqual(G.ruchy(s), ['pas']);
  const t = stol({ 9: [x(2), d5] }, { sch: [[c5], []] }); assert.deepEqual(pary(t), [para(c5, d5)]); graj(t, c5, d5); assert.deepEqual([t.sch[0], t.h[9], t.zdj.length], [[], 1, 2]); const u = stol({ 9: [x(2)] }, { sch: [[c5, d5], []] }, 'latwo'); assert.deepEqual(G.ruchy(u), ['pas']); assert.equal(chowane(nowa('trudno')).length, 0); }
// Muminek (K) i Muminek z Migotką (A): jeszcze raz, też w parze ze schowka
for (const r of [13, 1]) { const s = stol({ 0: [K(0, r)], 3: [K(1, r)], 5: [x(7)] }); graj(s, K(0, r), K(1, r)); assert.equal(s.tura, 0); const t = stol({ 3: [K(1, r)], 5: [x(7)] }, { sch: [[K(0, r)], []] }); graj(t, K(0, r), K(1, r)); assert.equal(t.tura, 0); }
// Panna Migotka (Q): następny ruch drugiej osoby z całej sali (para i schowek), tylko jeden
{ const mk = () => { const s = stol({ 0: [x(12)], 2: [K(1, 12)], 3: [x(8), c5], 5: [d5], 9: [x(7)] }); graj(s, x(12), K(1, 12)); return s; }; let s = mk(); assert.deepEqual([s.tura, s.sala], [1, 1]); assert.deepEqual(pary(s), [para(c5, d5)]); assert.deepEqual(chowane(s).sort(), [c5, d5, x(7)].sort()); graj(s, c5); assert.deepEqual([s.sala, s.sch[1]], [0, [c5]]); s = mk(); s.sala = 0; assert.deepEqual(pary(s), []); }
// Mała Mi (J): jedna niewolna, nie dwie; czeka na parę przez schowek i pas; para ją zużywa
{ const kol = { 0: [x(2), x(3), x(4)], 1: [c5], 2: [x(6), x(7), x(8)], 3: [d5], 4: [x(9), x(10)], 8: [h5] }, s = stol(kol, { mi: 1 }); assert.deepEqual(pary(s), [para(c5, h5), para(d5, h5)].sort(), 'dwie niewolne nie'); assert.ok(!chowane(s).includes(c5), 'schowek tylko z wolnych'); assert.match(G.opis(s, G.ruchy(s).find(r => r.t === 'p')), /nie było wolne/);
  graj(s, x(4)); assert.equal(s.mi, 1, 'schowek nie zużywa'); graj(s, c5, h5); assert.equal(s.mi, 0); const t = stol({ 0: [x(2)], 9: [x(3)] }, { mi: 1 }, 'trudno'); G.graj(t, 'pas'); assert.equal(t.mi, 1); const u = stol(kol, { mi: 1, sch: [[p5], []] }); assert.ok(pary(u).includes(para(c5, p5)), 'ze schowka z niewolną');
  const v = stol({ 0: [x(11)], 2: [K(1, 11)], 9: [x(7)] }); graj(v, x(11), K(1, 11)); assert.deepEqual([v.mi, v.tura], [1, 1]); }
// pas tylko bez ruchu, dwa po kolei kończą, ruch zeruje; wygrana przy pustej sali i schowkach
{ const s = stol({ 0: [x(2)], 9: [x(3)] }, {}, 'trudno'); assert.deepEqual(G.ruchy(s), ['pas']); G.graj(s, 'pas'); assert.deepEqual([s.koniec, s.pasy, s.tura], [false, 1, 1]); G.graj(s, 'pas'); assert.deepEqual([s.koniec, s.wygrana], [true, false]);
  const t = stol({ 0: [c5], 9: [d5] }, { pasy: 1 }); graj(t, c5, d5); assert.deepEqual([t.koniec, t.wygrana, t.pasy], [true, true, 0]); const u = stol({ 0: [c5], 9: [d5] }, { sch: [[], [x(4)]] }); graj(u, c5, d5); assert.equal(u.koniec, false, 'karta w schowku'); }
// rozsądni gracze i solver wobec zasad; liczniki reguł; rada zawsze legalna, także po kolei w wielu rozdaniach
const GIER = +process.env.PARTII || 100, CEL = { latwo: [88, 100], normalnie: [81, 100], trudno: [21, 67] };
for (const [poziom, [cr, cs]] of Object.entries(CEL)) { const x = { K: 0, A: 0, Q: 0, J: 0, sala: 0, mi: 0, schowek: 0, zeSchowka: 0, pas: 0 }; let w = 0, rozw = 0, mx = 0;
  for (let z = 1; z <= GIER; z++) { const s = nowa(poziom, z), l = los(z + 99); let n = 0;
    while (!s.koniec) { const L = G.ruchy(s), r = L.length > 1 ? G.szybki(s, L, l) : L[0], p = s.tura, strona = k => { const c = s.h.findIndex((h, i) => h && s.k[i][h - 1] === k); return c === 6 || (c < 6 ? 0 : 1) === p; }; assert.equal(new Set(G.karty(s)).size, 52);
      if (r === 'pas') x.pas++; else if (r.t === 's') { x.schowek++; if (!strona(r.a)) x.sala++; } else { const q = { 13: 'K', 1: 'A', 12: 'Q', 11: 'J' }[R(r.a)]; if (q) x[q]++; if (r.t === 'c') x.zeSchowka++; else if (!strona(r.a) && !strona(r.b)) x.sala++; if (/nie było wolne/.test(G.opis(s, r))) x.mi++; } G.graj(s, r); assert.ok(++n < 200); }
    w += s.wygrana;
    const t = nowa(poziom, z), t0 = Date.now(), r0 = rozwiaz(t); mx = Math.max(mx, Date.now() - t0); if (r0) { rozw++; while (!t.koniec) { const r = G.rada(t); assert.ok(G.ruchy(t).some(y => J(y) === J(r)), `rada ${poziom} ${z}`); G.graj(t, r); } assert.ok(t.wygrana, `droga solvera nie wygrywa: ${poziom} ${z}`); } }
  const a = 100 * w / GIER, b = 100 * rozw / GIER; console.log(`   pary ${poziom}: rozsądni ${a.toFixed(0)}% (cel ${cr}), rozwiązywalne ${b.toFixed(0)}% (cel ${cs}), solver maks. ${mx} ms, ${J(x)}`);
  assert.ok(Math.abs(a - cr) < 15 && Math.abs(b - cs) < 15, poziom); for (const [k, n] of Object.entries(x)) if (poziom !== 'trudno' || !/chow/.test(k)) assert.ok(n, `${poziom}: reguła nie zachodzi: ${k}`); }
