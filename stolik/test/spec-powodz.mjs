// Powódź: rozdanie (zapas, kolumny, ręka, talie dwie), bazy i kolumny, odrzucanie do dwóch, dobieranie i tasowanie odrzuconych, woda po turach obojga,
// moce figur (z ręki i z zapasu, nie z kolumny), przyjaciele, kampania; bot nie zna cudzej ręki ani talii; wygrane blisko symulatora (65 62 58 59 55 59)
import assert from 'node:assert/strict'; import G, { rada } from '../spec/mumin/powodz.js'; import { K, DRUGA } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz, zamknij } from '../wspolne/stol.js';
const [T, D, H, P] = [0, 1, 2, 3], J = JSON.stringify, mecz = (r = 1, z = 'jeden') => nowyMecz(G, { start: String(r), zakres: z }, 1);
const nowa = (r = 1, z = 1) => G.rozdaj(mecz(r), los(z)), ma = (s, x) => G.ruchy(s).some(y => J(y) === J(x));
// pusty stół: zapasy, kolumny, ręce podane, reszta kart w taliach
const uloz = (r, x) => { const s = nowa(r); const wsz = s.g.map(g => [...g.zapas, ...g.talia, ...g.reka, ...g.odrz]); s.k.flat().forEach(k => wsz[k >= DRUGA ? 1 : 0].push(k));
  const g = x.g || [{}, {}]; s.k = (x.k || Array(8).fill([])).map(c => c.slice()); const uz = new Set([...s.k.flat(), ...g.flatMap(y => [...(y.zapas || []), ...(y.reka || []), ...(y.odrz || [])])]);
  s.g = [0, 1].map(p => ({ zapas: (g[p].zapas || []).slice(), reka: (g[p].reka || []).slice(), odrz: (g[p].odrz || []).slice(), talia: wsz[p].filter(k => !uz.has(k)) })); if (x.b) s.b = x.b.slice(); return s; };
// rozdanie: zapas 12 (rozdział 4: 14), ręka 5 (rozdział 3: 6), 8 kolumn po jednej, karty obu talii, zaczyna fioletowa
for (const [r, zap, h, W] of [[1, 12, 5, 30], [3, 12, 6, 25], [4, 14, 5, 29], [6, 12, 5, 24]]) { const s = nowa(r); assert.deepEqual(s.g.map(g => [g.zapas.length, g.reka.length, g.talia.length]), [[zap, h, 52 - zap - h - 4], [zap, h, 52 - zap - h - 4]]);
  assert.ok(s.k.every(c => c.length === 1)); assert.equal(s.W, W); assert.equal(s.tura, 0); assert.ok(s.g[1].zapas.every(k => k >= DRUGA) && s.g[0].zapas.every(k => k < DRUGA)); }
// baza: as zaczyna, potem w kolorze w górę (obie talie razem, dwie bazy na kolor); kolumna: o jeden niżej, przeciwna barwa; pusta: dowolna
{ const s = uloz(1, { g: [{ zapas: [K(T, 9), K(H, 2)], reka: [K(H, 1), K(P, 6), K(D, 8)] }, { zapas: [K(H, 3) + DRUGA] }], k: [[K(P, 9)], [K(T, 7)], [], [], [], [], [], []] });
  assert.ok(!ma(s, { k: K(H, 2), z: 'z', d: 'b' })); G.graj(s, { k: K(H, 1), z: 'r', d: 'b' }); G.graj(s, { k: K(H, 2), z: 'z', d: 'b' }); assert.equal(s.b[4], 2);
  assert.ok(ma(s, { k: K(D, 8), z: 'r', d: 'c0' }) && !ma(s, { k: K(D, 8), z: 'r', d: 'c1' })); assert.ok(ma(s, { k: K(P, 6), z: 'r', d: 'c2' }) && !ma(s, { k: K(P, 6), z: 'r', d: 'c3' }), 'jedna pusta kolumna w wyborze'); assert.ok(!ma(s, { k: K(H, 3) + DRUGA, z: 'z', d: 'b' }), 'cudzego zapasu nie ruszasz'); }
// odrzucanie: do dwóch, potem bez ruchów na stole; koniec tury: dobierz do pięciu; woda po turach obojga; talia pusta: odrzucone przetasowane
{ const s = uloz(1, { g: [{ zapas: [K(T, 9)], reka: [K(H, 5), K(P, 6), K(D, 8)] }, { zapas: [K(T, 10) + DRUGA], reka: [K(T, 4) + DRUGA] }] });
  G.graj(s, { k: K(H, 5), z: 'r', d: 'o' }); assert.ok(!G.ruchy(s).some(x => x.d && x.d !== 'o'), 'po odrzuceniu tylko odrzucanie'); G.graj(s, { k: K(P, 6), z: 'r', d: 'o' }); assert.ok(!G.ruchy(s).some(x => x.d === 'o'));
  G.graj(s, 'koniec'); assert.equal(s.g[0].reka.length, 5); assert.equal(s.woda, 0); assert.equal(s.tura, 1); s.g[1].odrz = s.g[1].talia.splice(0); G.graj(s, 'koniec'); assert.equal(s.woda, 1); assert.equal(s.g[1].reka.length, 5);
  assert.ok(G.zdarzenia(s).some(t => /tasuje/.test(t))); }
{ const s = uloz(1, { g: [{ zapas: [K(T, 9)] }, { zapas: [K(T, 10) + DRUGA] }] }); s.woda = 29; G.graj(s, 'koniec'); G.graj(s, 'koniec'); assert.ok(s.koniec && !s.wygrana); assert.ok(G.zdarzenia(s).some(t => /Woda was zatrzymuje/.test(t))); }
// wygrana: oba zapasy puste
{ const s = uloz(1, { g: [{ zapas: [K(T, 2)] }, {}], b: [1, 0, 0, 0, 0, 0, 0, 0] }); G.graj(s, { k: K(T, 2), z: 'z', d: 'b' }); assert.ok(s.koniec && s.wygrana); }
// moce: Muminek dobierz; Migotka trzy z talii, jedna na rękę, reszta pod spód; Mała Mi spod kolumny na bazę; Tatuś z odrzuconych; z kolumny nic
{ const s = uloz(1, { g: [{ zapas: [K(T, 9)], reka: [K(P, 13), K(H, 12), K(T, 11)] }, { zapas: [K(T, 10) + DRUGA] }], k: [[], [], [], [], [], [], [], []], b: [0, 0, 0, 0, 0, 0, 12, 0] });
  G.graj(s, { k: K(P, 13), z: 'r', d: 'b' }); assert.equal(s.g[0].reka.length, 3, 'Muminek: dobierz'); const t3 = s.g[0].talia.slice(-3);
  G.graj(s, { k: K(H, 12), z: 'r', d: 'c0' }); assert.deepEqual([...s.mig].sort(), [...t3].sort()); assert.ok(G.ruchy(s).every(x => x.mig !== undefined)); G.graj(s, { mig: t3[0] }); assert.ok(s.g[0].reka.includes(t3[0])); assert.ok(s.g[0].talia.slice(0, 2).every(k => t3.includes(k)), 'reszta pod spód');
  G.graj(s, { k: K(T, 11), z: 'r', d: 'c1' }); assert.ok(s.mi); }
{ const s = uloz(1, { g: [{ zapas: [K(T, 9)], reka: [K(T, 11)] }, { zapas: [K(T, 10) + DRUGA] }], k: [[K(D, 9), K(H, 1) + DRUGA, K(P, 8)], [K(D, 12)], [], [], [], [], [], []] });
  assert.ok(!ma(s, { k: K(H, 1) + DRUGA, z: 'm0', d: 'b' })); G.graj(s, { k: K(T, 11), z: 'r', d: 'c1' }); assert.ok(ma(s, { k: K(H, 1) + DRUGA, z: 'm0', d: 'b' })); G.graj(s, { k: K(H, 1) + DRUGA, z: 'm0', d: 'b' }); assert.deepEqual(s.k[0], [K(D, 9), K(P, 8)]); assert.ok(!s.mi); }
{ const s = uloz(1, { g: [{ zapas: [K(T, 9)] }, { zapas: [K(T, 10) + DRUGA], reka: [K(T, 11) + DRUGA], odrz: [K(H, 4) + DRUGA] }], k: [[K(D, 12)], [K(P, 12)], [], [], [], [], [], []] }); s.tura = 1;
  G.graj(s, { k: K(T, 11) + DRUGA, z: 'r', d: 'c0' }); assert.ok(s.g[1].reka.includes(K(H, 4) + DRUGA), 'Tatuś: z odrzuconych'); assert.ok(!s.mi);
  G.graj(s, { k: K(T, 11) + DRUGA, z: 'c0', d: 'c1' }); assert.equal(s.g[1].reka.length, 1, 'z kolumny bez mocy'); }
// przyjaciele: Ryjek, Hatifnatowie, Bobek, Włóczykij, każdy raz
{ const s = uloz(6, { g: [{ zapas: [K(T, 9), K(T, 8)] }, { zapas: [K(T, 10) + DRUGA, K(D, 3) + DRUGA] }], k: [[K(D, 9), K(P, 8)], [], [], [], [], [], [], []] }); s.woda = 5;
  G.graj(s, 'ryjek'); assert.ok(s.g[0].reka.includes(K(D, 3) + DRUGA)); assert.ok(!G.ruchy(s).includes('ryjek'));
  const n = s.g[0].talia.length; G.graj(s, 'hat0'); assert.deepEqual(s.k[0], []); assert.equal(s.g[0].talia.length, n + 2); assert.deepEqual(s.g[0].talia.slice(0, 2).sort(), [K(D, 9), K(P, 8)].sort());
  G.graj(s, 'bobek'); assert.deepEqual(s.g[0].zapas, [K(T, 8), K(T, 9)]); G.graj(s, 'wloczykij'); assert.equal(s.woda, 3); assert.ok(!G.ruchy(s).some(x => typeof x === 'string' && x !== 'koniec')); }
// kampania: wszystkie rozdziały, krócej 1 3 6
{ const m = mecz(1, 'kampania'), wyn = ok => { const s = G.rozdaj(m, los(m.nr + 3)); Object.assign(s, { koniec: true, wygrana: ok }); zamknij(G, m, s); };
  for (const ok of [true, false, true, true, true]) wyn(ok); assert.equal(G.koniecMeczu(m), null); wyn(true); const k = G.koniecMeczu(m); assert.ok(k.wygrana && /5 z 6.*dom już na was czeka/.test(k.tekst), k.tekst); }
{ const m = mecz(1, 'krocej'); assert.deepEqual(m.kol, [1, 3, 6]); }
// bot zna tylko swoją rękę i wierzchy zapasów
for (let z = 1; z <= 20; z++) { const s = nowa(1 + z % 6, z); for (let i = 0; i < 5 + z * 3 && !s.koniec; i++) G.graj(s, rada(s)); if (s.koniec) continue;
  for (let j = 0; j < 3; j++) assert.equal(J(rada(G.losuj(s, s.tura, los(z * 31 + j)))), J(rada(s)), 'rada zależy od cudzych kart'); }
// bot za oboje: wygrane blisko symulatora, wszystkie rodzaje ruchów zachodzą
const N = +process.env.NW || 120, CEL = [65, 62, 58, 59, 55, 59], rodz = new Set(), rodzaj = x => typeof x === 'string' ? x.replace(/\d/, '') : x.mig !== undefined ? 'mig' : x.z[0] + x.d[0];
for (let r = 1; r <= 6; r++) { let w = 0; for (let z = 0; z < N; z++) { const s = nowa(r, 7000 + z); let n = 0; while (!s.koniec) { const x = rada(s); rodz.add(rodzaj(x)); G.graj(s, x); assert.ok(n++ < 5000); }
    assert.equal(new Set(G.karty(s)).size, 104); if (s.wygrana) w++; }
  const pr = 100 * w / N; assert.ok(Math.abs(pr - CEL[r - 1]) < 13, `rozdział ${r}: ${pr}% zamiast ok. ${CEL[r - 1]}%`); if (!process.env.TEST) console.log(`  powódź rozdział ${r}: ${pr.toFixed(0)}% (symulator ${CEL[r - 1]}%)`); }
for (const x of ['zb', 'zc', 'rb', 'rc', 'ro', 'cb', 'cc', 'mb', 'mig', 'ryjek', 'hat', 'bobek', 'wloczykij', 'koniec']) assert.ok(rodz.has(x), 'nigdy: ' + x);
