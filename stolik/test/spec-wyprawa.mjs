// Wyprawa do obserwatorium: przykłady z zasad (sposób i różnica, tępienie, konfitura raz na miejsce i do początkowych sił, plecak, przyjaciele, ominięcie i skrót, czwarta karta dla drugiej osoby),
// kampania (powtórka raz), wszystkie rodzaje ruchów zachodzą, wygrane bota na etapach blisko tabeli w zasadach (100, 96, 90, 87, 72, 59)
import assert from 'node:assert/strict'; import G, { rada } from '../spec/mumin/wyprawa.js'; import { K, R } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz, zamknij } from '../wspolne/stol.js';
const [T, D, H, P] = [0, 1, 2, 3], mecz = (x = {}) => nowyMecz(G, { gracze: '2', start: '1', ...x }, 1), klucz = JSON.stringify;
const uloz = (miejsce, x = {}, etap = 1) => { const s = G.rozdaj(mecz({ start: String(etap) }), los(1)); const reszta = s.talia.concat(s.miejsce).filter(k => !miejsce.includes(k)); Object.assign(s, { miejsce: miejsce.slice(), talia: reszta, ...x }); return s; };
const ma = (s, r) => G.ruchy(s).some(x => klucz(x) === klucz(r));
// talia: 40 kart (etap 5: 36, bez przyjaciół), siły wg etapu, zaczyna Ryjek, cztery karty w miejscu
for (const [e, n, L] of [[1, 40, 5], [2, 40, 4], [3, 40, 2], [4, 40, 3], [5, 36, 4], [6, 40, 2]]) { const s = G.rozdaj(mecz({ start: String(e) }), los(e)); assert.equal(s.talia.length + s.miejsce.length, n); assert.equal(s.miejsce.length, 4); assert.deepEqual(s.P.map(p => p.z), [L, L]); assert.equal(s.tura, 0); assert.equal(s.cap, e === 3 ? 4 : L); }
// sposób: tracisz różnicę, zagrożenie zostaje na sposobie, następne tylko równe albo niższe
{ const s = uloz([K(D, 5), K(T, 7), K(P, 8), K(T, 2)]); G.graj(s, { k: K(D, 5), a: 'u' }); G.graj(s, { k: K(T, 7), a: 'b' }); assert.equal(s.P[0].z, 3); assert.equal(s.P[0].last, 7);
  assert.ok(!ma(s, { k: K(P, 8), a: 'b' }), '8 nie na sposobie po 7'); assert.ok(ma(s, { k: K(T, 2), a: 'b' })); G.graj(s, { k: K(T, 2), a: 'b' }); assert.equal(s.P[0].z, 3, '2 sposobem 5: bez strat');
  assert.equal(s.tura, 1, 'trzy karty: kolej drugiej osoby'); assert.ok(s.miejsce.includes(K(P, 8)), 'czwarta zostaje dla drugiej osoby'); assert.equal(s.miejsce.length, 4); }
// gołymi rękami: cała wartość; siły do zera: przegrana
{ const s = uloz([K(T, 6), K(P, 3), K(H, 2), K(D, 2)]); G.graj(s, { k: K(T, 6), a: 'r' }); assert.ok(s.koniec && !s.wygrana); }
// konfitura: tobie albo drugiej osobie, nie ponad początkowe; druga w tym samym miejscu przepada; etap 3: konfitury do 4 przy sile 2
{ const s = uloz([K(H, 4), K(H, 6), K(T, 3), K(D, 2)]); s.P[1].z = 2; G.graj(s, { k: K(H, 4), a: 'u', q: 1 }); assert.equal(s.P[1].z, 5); assert.ok(!ma(s, { k: K(H, 6), a: 'u', q: 0 }) && ma(s, { k: K(H, 6), a: 'x' }), 'druga konfitura przepada'); }
{ const s = uloz([K(H, 9), K(T, 3), K(D, 2), K(D, 3)], {}, 3); G.graj(s, { k: K(H, 9), a: 'u', q: 0 }); assert.equal(s.P[0].z, 4); }
// plecak: schowanie to jedna z trzech; wyjąć raz na miejsce, poza trzema, każde z was; konfitura z plecaka drugiej osobie
{ const s = uloz([K(H, 5), K(T, 2), K(T, 3), K(D, 4)]); G.graj(s, { k: K(H, 5), a: 'p' }); assert.equal(s.plecak, K(H, 5)); assert.equal(s.wziete, 1); assert.ok(!ma(s, { k: K(D, 4), a: 'p' }), 'w plecaku najwyżej jedna');
  s.P[1].z = 1; G.graj(s, 'zp1'); assert.equal(s.P[1].z, 5); assert.equal(s.wziete, 1, 'wyjęcie poza trzema'); assert.ok(!G.ruchy(s).includes('zp0'), 'raz na miejsce'); }
// przyjaciele: Muminek bez strat, Mała Mi połowa w dół, Migotka konfitura dla obojga, Tatuś: sposób zapomina ostatnie
{ const s = uloz([K(T, 10), K(P, 9), K(H, 4), K(D, 2)]); s.P[0].pr = [K(P, 13), K(P, 14), K(P, 12)]; s.P[0].z = 3; s.P[1].z = 1;
  G.graj(s, { k: K(T, 10), a: 'K' }); assert.equal(s.P[0].z, 3); G.graj(s, { k: K(H, 4), a: 'm' }); assert.deepEqual(s.P.map(p => p.z), [5, 5]); G.graj(s, { k: K(P, 9), a: 'A' }); assert.equal(s.P[0].z, 1); assert.deepEqual(s.P[0].pr, []); }
{ const s = uloz([K(T, 9), K(D, 3), K(H, 2), K(T, 4)]); s.P[0].sp = K(D, 6); s.P[0].last = 5; s.P[0].pr = [K(P, 11)]; assert.ok(!ma(s, { k: K(T, 9), a: 'b' })); G.graj(s, 'tatus'); assert.equal(s.P[0].last, 0); G.graj(s, { k: K(T, 9), a: 'b' }); assert.equal(s.P[0].z, 2); }
// przyjaciel: bierzesz go (jedna z trzech)
{ const s = uloz([K(P, 13), K(T, 2), K(D, 3), K(H, 4)]); G.graj(s, { k: K(P, 13), a: 'u' }); assert.deepEqual(s.P[0].pr, [K(P, 13)]); assert.equal(s.wziete, 1); }
// ominięcie: pod spód, kolej drugiej osoby, nie dwa razy z rzędu; skrót Włóczykija raz w etapie
{ const s = uloz([K(T, 10), K(P, 10), K(T, 9), K(P, 9)]); G.graj(s, 'omin'); assert.equal(s.tura, 1); assert.deepEqual(s.talia.slice(-4), [K(T, 10), K(P, 10), K(T, 9), K(P, 9)]); assert.ok(!G.ruchy(s).includes('omin') && G.ruchy(s).includes('skrot'));
  G.graj(s, 'skrot'); assert.equal(s.tura, 0); assert.ok(!s.wl); assert.ok(!G.ruchy(s).includes('skrot') && !G.ruchy(s).includes('omin')); }
// talia pusta: rozpatrujesz wszystkie, wygrana po ostatniej
{ const s = uloz([K(H, 2), K(D, 2), K(T, 2), K(D, 3)], { talia: [] }); s.ile = 4; for (const r of [{ k: K(H, 2), a: 'u', q: 0 }, { k: K(D, 2), a: 'u' }, { k: K(T, 2), a: 'b' }]) G.graj(s, r); assert.ok(!s.koniec); G.graj(s, { k: K(D, 3), a: 'u' }); assert.ok(s.koniec && s.wygrana); }
// kampania: przegrany etap raz powtórzony, potem dalej; koniec po szóstym
{ const m = mecz(), wyn = ok => { const s = G.rozdaj(m, los(m.nr + 3)); Object.assign(s, { koniec: true, wygrana: ok }); zamknij(G, m, s); };
  wyn(false); assert.deepEqual([m.etap, m.proba], [1, 1]); wyn(false); assert.deepEqual([m.etap, m.proba], [2, 0]); wyn(true); assert.equal(m.etap, 3); for (const ok of [true, false, true, true]) wyn(ok); assert.equal(G.koniecMeczu(m), null); wyn(true);
  const k = G.koniecMeczu(m); assert.ok(k.wygrana && /5 z 6/.test(k.tekst), k.tekst); assert.equal(m.punkty[0], 5); }
// bot nie zna kolejności talii: ta sama rada po przetasowaniu nieznanej części
{ for (let z = 1; z <= 6; z++) { const s = G.rozdaj(mecz(), los(z)), d = G.losuj(s, 0, los(z + 50)); assert.equal(klucz(G.rada(s)), klucz(G.rada(d)), 'rada zależy od kolejności talii'); } }
// etapy z myślącym botem za oboje: wszystkie rodzaje ruchów zachodzą, wygrane blisko tabeli (24 gry na etap: 100 92 100 88 79 58)
const N = +process.env.NW || 12, CEL = [100, 96, 90, 87, 72, 59], rodz = new Set(), rodzaj = r => typeof r === 'string' ? (r.startsWith('zp') ? r.slice(0, 3) : r) : r.a + (r.a === 'u' ? (r.k >> 4) : '');
for (let e = 1; e <= 6; e++) { let w = 0; for (let i = 0; i < N; i++) { const m = mecz({ start: String(e) }), s = G.rozdaj(m, los(e * 1000 + i)); let n = 0;
    while (!s.koniec) { const r = G.rada(s); rodz.add(rodzaj(r)); G.graj(s, r); assert.ok(n++ < 300); } if (s.wygrana) w++; }
  const pr = 100 * w / N; assert.ok(Math.abs(pr - CEL[e - 1]) < 25, `etap ${e}: ${pr}% zamiast ok. ${CEL[e - 1]}%`); if (!process.env.TEST) console.log(`  wyprawa etap ${e}: ${pr.toFixed(0)}% (zasady ${CEL[e - 1]}%)`); }
for (const x of ['omin', 'u1', 'u2', 'u3', 'p', 'r', 'b', 'K', 'A', 'm', 'tatus', 'zp']) assert.ok(rodz.has(x), 'nigdy: ' + x); if (!process.env.TEST) console.log('  rodzaje ruchów:', [...rodz].sort().join(' '));
