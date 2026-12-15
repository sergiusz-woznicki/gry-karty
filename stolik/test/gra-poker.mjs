// Poker: układy, Omaha 2+3, pule poboczne, kolejność blindów, podbicia, wymiana, stud, widok bota, siła i styl bota. node test/gra-poker.mjs (też z npm test)
import assert from 'node:assert/strict'; import G, { ocen, nazwa, sila, decyzja } from '../gry/poker.js'; import { K, talia, karta } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz, obraz, zamknij } from '../wspolne/stol.js'; import { klucz } from '../wspolne/bot.js';
const [C, D, H, P] = [0, 1, 2, 3], k = (s, r) => K(s, r), ocenY = (...t) => ocen(t);
const A = 14;
const nowy = (w, n, zet, dealer = 0, ziarno = 7) => { const m = nowyMecz(G, { wariant: w, gracze: String(n), dlugosc: '20', nauka: 'nie' }, 1); if (zet) m.zet = zet; m.dealer = dealer; return { m, s: G.rozdaj(m, los(ziarno)) }; };
const daj = (s, rece, stol = []) => { const uzyte = new Set([...rece.flat(), ...stol]); s.talia = talia().filter(x => !uzyte.has(x)); s.rece = rece.map(r => r.slice()); for (const c of stol.slice().reverse()) s.talia.push(c); };

// --- układy: kolejność, remisy, kickery ---
const lancuch = [
  ['wysoka karta', ocenY(k(C, A), k(D, 10), k(H, 8), k(P, 6), k(C, 3))],
  ['para', ocenY(k(C, 2), k(D, 2), k(H, 8), k(P, 6), k(C, 3))],
  ['dwie pary', ocenY(k(C, 3), k(D, 3), k(H, 2), k(P, 2), k(C, 9))],
  ['trójka', ocenY(k(C, 2), k(D, 2), k(H, 2), k(P, 6), k(C, 3))],
  ['wheel', ocenY(k(C, A), k(D, 2), k(H, 3), k(P, 4), k(C, 5))],
  ['strit 6', ocenY(k(C, 2), k(D, 3), k(H, 4), k(P, 5), k(C, 6))],
  ['strit A', ocenY(k(C, 10), k(D, 11), k(H, 12), k(P, 13), k(C, A))],
  ['kolor', ocenY(k(C, 2), k(C, 5), k(C, 7), k(C, 9), k(C, 11))],
  ['full', ocenY(k(C, 2), k(D, 2), k(H, 2), k(P, 3), k(C, 3))],
  ['kareta', ocenY(k(C, 2), k(D, 2), k(H, 2), k(P, 2), k(C, 3))],
  ['poker', ocenY(k(C, A), k(C, 2), k(C, 3), k(C, 4), k(C, 5))],
  ['poker 6', ocenY(k(D, 2), k(D, 3), k(D, 4), k(D, 5), k(D, 6))],
  ['królewski', ocenY(k(H, 10), k(H, 11), k(H, 12), k(H, 13), k(H, A))],
];
for (let i = 1; i < lancuch.length; i++) assert.ok(lancuch[i][1] > lancuch[i - 1][1], `${lancuch[i][0]} powinno bić ${lancuch[i - 1][0]}`);
assert.deepEqual(lancuch.map(x => x[1] >> 20), [0, 1, 2, 3, 4, 4, 4, 5, 6, 7, 8, 8, 8]);
assert.equal(ocenY(k(C, A), k(D, 2), k(H, 3), k(P, 4), k(C, 5)) >> 16 & 15, 5, 'wheel: najwyższa karta to piątka');
assert.equal(ocenY(k(C, 12), k(D, 13), k(H, A), k(P, 2), k(C, 3)) >> 20, 0, 'Q K A 2 3 nie jest stritem');
// remis: te same rangi w innych kolorach
assert.equal(ocenY(k(C, 9), k(D, 9), k(H, A), k(P, 5), k(C, 3)), ocenY(k(H, 9), k(P, 9), k(D, A), k(C, 5), k(D, 3)));
// kickery
assert.ok(ocenY(k(C, 13), k(D, 13), k(H, A), k(P, 5), k(C, 3)) > ocenY(k(H, 13), k(P, 13), k(D, 12), k(C, 5), k(D, 3)), 'para króli: as bije damę');
assert.ok(ocenY(k(C, 13), k(D, 13), k(H, 9), k(P, 8), k(C, 3)) > ocenY(k(H, 13), k(P, 13), k(D, 9), k(C, 8), k(D, 2)), 'ostatni kicker');
assert.ok(ocenY(k(C, 9), k(D, 9), k(H, 5), k(P, 5), k(C, A)) > ocenY(k(H, 9), k(P, 9), k(D, 5), k(C, 5), k(D, 13)), 'dwie pary: kicker');
assert.ok(ocenY(k(C, 9), k(D, 9), k(H, 6), k(P, 6), k(C, 2)) > ocenY(k(H, 8), k(P, 8), k(D, 7), k(C, 7), k(D, A)), 'dwie pary: wyższa para ważniejsza od kickera');
assert.ok(ocenY(k(C, 7), k(D, 7), k(H, 7), k(P, 2), k(C, 2)) < ocenY(k(H, 8), k(P, 8), k(D, 8), k(C, 3), k(D, 3)), 'full: wyższa trójka');
assert.ok(ocenY(k(C, 5), k(C, A), k(C, 9), k(C, 3), k(C, 2)) < ocenY(k(D, 6), k(D, A), k(D, 9), k(D, 3), k(D, 2)), 'kolor: kolejne karty');
// siedem kart: trzy pary biorą dwie najwyższe i najlepszą z reszty; kareta z trójką obok; kolor wygrywa ze stritem; poker ze stritu w kolorze wśród siedmiu
assert.equal(nazwa(ocenY(k(C, 13), k(D, 13), k(C, 9), k(D, 9), k(H, 5), k(P, 5), k(C, 7))), 'dwie pary: króle i dziewiątki');
assert.equal(ocenY(k(C, 13), k(D, 13), k(C, 9), k(D, 9), k(H, 5), k(P, 5), k(C, 7)), ocenY(k(C, 13), k(D, 13), k(C, 9), k(D, 9), k(H, 7)), 'siódemka jest kickerem, nie piątka');
assert.equal(ocenY(k(C, 8), k(D, 8), k(H, 8), k(P, 8), k(C, 5), k(D, 5), k(H, 5)), ocenY(k(C, 8), k(D, 8), k(H, 8), k(P, 8), k(C, 5)));
assert.equal(ocenY(k(C, 2), k(C, 3), k(C, 4), k(D, 5), k(D, 6), k(C, 9), k(H, 7)) >> 20, 4, 'strit do siódemki wśród siedmiu, bez koloru');
assert.equal(ocenY(k(C, 2), k(C, 5), k(C, 7), k(C, 9), k(C, 11), k(D, 8), k(D, 10)) >> 20, 5, 'kolor, bo strit to tylko 7 8 9 10 J bez koloru, a kolor jest wyższy');
assert.equal(ocenY(k(D, 6), k(D, 7), k(D, 8), k(D, 9), k(D, 10), k(D, 11), k(H, 2)) >> 16 & 15, 11, 'poker do waleta z sześciu w kolorze');
assert.equal(nazwa(ocenY(k(H, 10), k(H, 11), k(H, 12), k(H, 13), k(H, A))), 'poker królewski');
assert.equal(nazwa(ocenY(k(C, A), k(D, 2), k(H, 3), k(P, 4), k(C, 5))), 'strit do piątki');
assert.equal(nazwa(ocenY(k(C, 7), k(D, 7), k(H, 7), k(P, 2), k(C, 2))), 'full: siódemki i dwójki');
// --- Omaha: dokładnie 2 z ręki i 3 ze stołu ---
{ const reka = [k(P, A), k(P, 13), k(P, 12), k(P, 11)], stol = [k(P, 2), k(D, 7), k(C, 9), k(H, 3), k(D, 4)];
  assert.notEqual(sila('omaha', reka, stol) >> 20, 5, '4 piki w ręce i 1 pik na stole to nie kolor'); assert.equal(sila('omaha', reka, stol) >> 20, 0);
  assert.equal(sila('omaha', [k(P, A), k(P, 13), k(D, 2), k(D, 3)], [k(P, 2), k(P, 7), k(P, 9), k(H, 4), k(D, 6)]) >> 20, 5, '2 piki w ręce i 3 na stole to kolor');
  assert.notEqual(sila('omaha', [k(P, A), k(D, 13), k(D, 8), k(D, 10)], [k(P, 2), k(P, 7), k(P, 9), k(P, 4), k(P, 5)]) >> 20, 5, 'jeden pik w ręce i cztery na stole to nie kolor');
  assert.equal(sila('omaha', [k(C, 9), k(D, 2), k(H, 3), k(P, 4)], [k(H, 9), k(D, 9), k(C, 13), k(H, 5), k(D, 6)]) >> 20, 3, 'jedna dziewiątka w ręce i dwie na stole: trójka');
  assert.equal(sila('omaha', [k(C, A), k(D, 13), k(H, 3), k(P, 4)], [k(H, 9), k(D, 9), k(C, 9), k(P, 9), k(D, 6)]) >> 20, 3, 'kareta leży na stole, ale do układu wchodzą tylko 3 karty ze stołu: trójka');
  assert.equal(sila('omaha', [k(C, 3), k(D, 4), k(H, 13), k(P, 12)], [k(H, 5), k(D, 6), k(C, 7), k(H, 9), k(D, 10)]) >> 20, 4, 'strit 3 4 5 6 7: 2 z ręki i 3 ze stołu');
  assert.equal(sila('omaha', [k(C, 3), k(D, 8), k(H, 13), k(P, 12)], [k(H, 4), k(D, 5), k(C, 6), k(H, 9), k(D, 10)]) >> 20, 0, 'tylko jedna karta ręki pasuje do stritu: 3 4 5 6 bez siódemki ani dwójki, nie ma stritu'); }
// --- pule poboczne: trzech graczy, dwóch all-in z różnymi stosami ---
{ // Ty (0) 30, Lewy (1) 100, Prawy (2) 200; rozdający 0, blindy 1 i 2, pierwszy mówi 0
  const { m, s } = nowy('holdem', 3, [30, 100, 200]); assert.deepEqual([s.dealer, s.sb, s.bb, s.tura], [0, 1, 2, 0]);
  daj(s, [[k(P, A), k(H, A)], [k(P, 13), k(H, 13)], [k(C, 7), k(D, 2)]], [k(C, 4), k(D, 9), k(H, 10), k(C, 12), k(D, 6)]);
  G.graj(s, 'ai'); assert.ok(s.ai[0]); G.graj(s, 'ai'); G.graj(s, 'sprawdzam'); assert.ok(s.koniec, 'wszyscy poza jednym all-in: stół rozdany do końca');
  assert.deepEqual(s.res.pule.map(x => x.kw), [90, 140], 'pula główna 30x3, poboczna 70x2'); assert.deepEqual(s.res.pule.map(x => x.kto), [[0, 1, 2], [1, 2]]);
  assert.deepEqual(s.stos, [90, 140, 100], 'asy biorą główną, króle poboczną, trzeci traci 100'); assert.equal(s.stos.reduce((a, b) => a + b), 330); assert.deepEqual(G.wynik(s).punkty, [60, 40, -100]); }
{ // nadwyżka bez sprawdzenia wraca: Prawy all-in 200, tamci 30 i 100
  const { s } = nowy('holdem', 3, [30, 100, 200]); daj(s, [[k(C, 7), k(D, 2)], [k(P, 13), k(H, 13)], [k(P, A), k(H, A)]], [k(C, 4), k(D, 9), k(H, 10), k(C, 12), k(D, 6)]);
  G.graj(s, 'ai'); G.graj(s, 'ai'); G.graj(s, 'ai'); assert.ok(s.koniec); assert.deepEqual(s.res.pule.map(x => x.kw), [90, 140, 100]); assert.deepEqual(s.res.pule.map(x => x.wygr), [[2], [2], [2]]); assert.deepEqual(s.stos, [0, 0, 330]); }
{ // spasowany zostawia żetony w puli, ale się o nią nie bije; remis dzieli pulę, nieparzysty żeton dla pierwszego po lewej od rozdającego
  const stol = [k(C, 4), k(D, 9), k(H, 10), k(C, 12), k(D, 6)], AK1 = [k(P, A), k(H, 13)], AK2 = [k(D, A), k(C, 13)], slaba = [k(C, 2), k(D, 3)];
  for (const [dealer, rece, ruchy, cele, grajacy] of [[0, [AK1, slaba, AK2], ['sprawdzam', 'pas', 'czekam'], [200, 199, 201], [0, 2]], [1, [AK1, AK2, slaba], ['sprawdzam', 'pas', 'czekam'], [201, 200, 199], [0, 1]]]) {
    const { s } = nowy('holdem', 3, [200, 200, 200], dealer); daj(s, rece, stol); for (const r of ruchy) G.graj(s, r); while (!s.koniec) G.graj(s, G.ruchy(s).includes('czekam') ? 'czekam' : 'sprawdzam');
    assert.deepEqual(s.res.pokaz, grajacy, 'spasowany nie pokazuje'); assert.equal(s.res.pule[0].kw, 5); assert.deepEqual(s.stos, cele, 'pula 5 dzieli się 3 i 2, nieparzysty dla pierwszego po lewej od rozdającego'); } }
// --- heads-up: rozdający jest małym blindem, mówi pierwszy przed flopem i ostatni po ---
{ const { s } = nowy('holdem', 2, null, 1); assert.deepEqual([s.dealer, s.sb, s.bb, s.tura], [1, 1, 0, 1], 'rozdający = SB mówi pierwszy'); assert.deepEqual(s.wl, [2, 1]); assert.deepEqual(G.ruchy(s).slice(0, 2), ['pas', 'sprawdzam']);
  G.graj(s, 'sprawdzam'); assert.equal(s.tura, 0, 'duży blind ma opcję'); assert.ok(G.ruchy(s).includes('czekam')); G.graj(s, 'czekam'); assert.equal(s.stol.length, 3); assert.equal(s.tura, 0, 'po flopie pierwszy mówi duży blind, rozdający ostatni'); G.graj(s, 'czekam'); assert.equal(s.tura, 1); }
{ const { s } = nowy('holdem', 4, null, 2); assert.deepEqual([s.dealer, s.sb, s.bb, s.tura], [2, 3, 0, 1], 'przy czterech: po dużym blindzie'); }
{ const { s } = nowy('holdem', 4, [200, 0, 200, 200], 0); assert.ok(!s.zyje[1] && s.pas[1] && !s.rece[1].length, 'odpadły gracz nie dostaje kart'); assert.deepEqual([s.dealer, s.sb, s.bb, s.tura], [0, 2, 3, 0]); }
// --- minimalne podbicie i pot-limit ---
{ const { s } = nowy('holdem', 4, null, 0); const L = G.ruchy(s); assert.ok(L.includes('p4') && !L.includes('p3') && L.includes('ai'), L.join()); G.graj(s, 'p10'); // do 10 (podbicie o 8)
  const L2 = G.ruchy(s); assert.ok(L2.includes('p18') && !L2.includes('p17'), `min-raise do ${s.maks}+${s.ostPod}: ${L2.join()}`); assert.equal(G.etykieta(s, 'p18'), 'Podbij do 18 (min)'); }
{ const { s } = nowy('omaha', 4, null, 0); const L = G.ruchy(s); assert.ok(L.includes('p7') && !L.some(r => r === 'p8' || r === 'ai'), 'pot-limit: pula 3 + dopłata 2 + 2 = do 7: ' + L.join()); assert.deepEqual(L.filter(r => r[0] === 'p' && r !== 'pas'), ['p4', 'p5', 'p7'].filter(r => L.includes(r)), L.join());
  G.graj(s, 'p7'); const L2 = G.ruchy(s); const max = Math.max(...L2.filter(r => r[0] === 'p' && r !== 'pas').map(r => +r.slice(1))); assert.equal(max, 7 + 10 + 7, 'pula 10, do sprawdzenia 7: podbicie do 24'); }
// --- dobierany: wymiana ---
{ const { s } = nowy('draw', 2, null, 0); assert.equal(s.rece[0].length, 5); assert.deepEqual(G.ruchy(s).filter(r => r[0] === 'p' && r !== 'pas'), ['p4'], 'limit: podbicie o 2 (do 4)'); G.graj(s, 'sprawdzam'); G.graj(s, 'czekam');
  assert.equal(s.faza, 'wym'); assert.equal(s.tura, 1, 'wymianę zaczyna gracz po lewej od rozdającego'); const h = s.rece[1].slice(), talia0 = s.talia.length, L = G.ruchy(s); assert.equal(L.length, 32);
  assert.equal(G.zaznacz(s, [h[0], h[1], h[2], h[3], h[4], 99]), null); assert.equal(G.zaznacz(s, []), null); const r = G.zaznacz(s, [h[2], h[0]]); assert.ok(L.some(x => klucz(x) === klucz(r)), 'zaznaczenie składa dozwolony ruch'); G.graj(s, r);
  assert.equal(s.rece[1].length, 5); assert.equal(s.talia.length, talia0 - 2); assert.deepEqual(s.odrz.slice().sort(), [h[0], h[2]].sort()); assert.ok(s.rece[1].includes(h[1]) && !s.rece[1].includes(h[0]));
  assert.equal(s.tura, 0); G.graj(s, 'zostaw'); assert.equal(s.faza, 'lic'); assert.equal(s.tura, 1, 'po wymianie pierwszy mówi duży blind'); assert.deepEqual(G.ruchy(s).filter(r => r[0] === 'p' && r !== 'pas'), ['p4'], 'po wymianie zakład 4'); assert.deepEqual(s.wym, [0, 2]);
  G.graj(s, 'p4'); G.graj(s, 'p8'); G.graj(s, 'p12'); G.graj(s, 'p16'); assert.deepEqual(G.ruchy(s), ['pas', 'sprawdzam'], 'cztery podbicia na rundę to koniec'); }
// --- stud: odkryte i zakryte, bring-in, kto zaczyna ---
{ const { m, s } = nowy('stud', 3, null, 0); assert.ok(s.rece.every(r => r.length === 3)); assert.deepEqual(s.wl, s.wl.map((x, p) => p === s.bring ? 2 : 1), 'ante 1, bring-in 1');
  const niz = [0, 1, 2].sort((a, b) => ((s.rece[a][2] & 15) - (s.rece[b][2] & 15)) || ((s.rece[a][2] >> 4) - (s.rece[b][2] >> 4)))[0]; assert.equal(s.bring, niz, 'bring-in: najniższa odkryta karta'); assert.equal(s.tura, (s.bring + 1) % 3);
  const o = obraz(G, s, m, 0); for (const [p, id] of [[1, 'W'], [2, 'E']]) { const html = o.gracze[id]; assert.equal((html.match(/rewers/g) || []).length, 2, 'dwie zakryte'); assert.ok(html.includes(karta(s.rece[p][2])), 'trzecia karta odkryta'); for (const x of [s.rece[p][0], s.rece[p][1]]) assert.ok(!html.includes(karta(x)), 'zakryta nie widać'); }
  assert.equal((o.reka.match(/data-t=/g) || []).length, 3, 'moje karty: 2 zakryte i 1 odkryta'); assert.deepEqual(G.ruchy(s).filter(r => r[0] === 'p' && r !== 'pas'), ['p2'], 'dopełnienie bring-in do 2');
  G.graj(s, 'sprawdzam'); G.graj(s, 'sprawdzam'); assert.equal(s.ulica, 1); assert.ok(s.rece.every(r => r.length === 4)); const v = p => ocen(s.rece[p].slice(2)), naj = Math.max(...[0, 1, 2].map(v)); assert.equal(v(s.tura), naj, 'zaczyna najlepsza odkryta ręka');
  assert.deepEqual(G.ruchy(s).filter(r => r[0] === 'p' && r !== 'pas'), ['p2'], 'czwarta karta: zakład 2'); }
// --- chipy się zgadzają i karty też: wszystkie odmiany, 2-5 graczy, losowe rozdania ---
{ const rnd = los(99); let rozdan = 0, remisy = 0, poboczne = 0;
  for (const w of ['holdem', 'omaha', 'draw', 'stud']) for (const n of [2, 3, 4, 5]) for (let i = 0; i < 40; i++) { const zet = Array.from({ length: n }, () => [10, 30, 77, 200][Math.floor(rnd() * 4)]), { s } = nowy(w, n, zet, Math.floor(rnd() * n)); const suma = s.stos.reduce((a, b) => a + b, 0) + s.wl.reduce((a, b) => a + b, 0); let c = 0;
    while (!s.koniec) { const L = G.ruchy(s); G.graj(s, L[Math.floor(rnd() * L.length)]); assert.ok(c++ < 400); const w1 = s.stos.reduce((a, b) => a + b, 0) + s.wl.reduce((a, b) => a + b, 0); if (!s.koniec) assert.equal(w1, suma, 'żetony przed końcem rozdania'); }
    assert.equal(s.stos.reduce((a, b) => a + b, 0), zet.reduce((a, b) => a + b, 0), `${w} ${n}: żetony się zgubiły`); assert.ok(s.stos.every(x => x >= 0)); assert.deepEqual(s.res.pule.reduce((a, x) => a + x.kw, 0), s.wl.reduce((a, b) => a + b, 0), 'pule = wpłaty'); assert.ok(s.res.pule.every(x => x.wygr.length && x.wygr.every(p => x.kto.includes(p) && !s.pas[p])));
    rozdan++; if (s.res.pule.length > 1) poboczne++; if (s.res.pule.some(x => x.wygr.length > 1)) remisy++; }
  assert.ok(poboczne > 5 && remisy >= 0, `pul pobocznych ${poboczne}`); console.log(`  poker: ${rozdan} losowych rozdań, żetony zgodne, pul pobocznych ${poboczne}, remisów ${remisy}`); }
// --- mecz: rotacja rozdającego, odpadanie, koniec ---
{ const m = nowyMecz(G, { wariant: 'holdem', gracze: '3', dlugosc: '20', nauka: 'tak' }, 5); assert.deepEqual(m.zet, [200, 200, 200]); const d0 = m.dealer; const s = G.rozdaj(m, los(1)); G.graj(s, 'pas'); G.graj(s, 'pas'); assert.ok(s.koniec); zamknij(G, m, s); assert.equal(m.dealer, (d0 + 1) % 3); assert.equal(m.zet.reduce((a, b) => a + b), 600); assert.equal(m.nr, 1); assert.equal(G.koniecMeczu(m), null);
  m.zet = [0, 300, 300]; assert.equal(G.koniecMeczu(m).wygrana, false); m.zet = [600, 0, 0]; assert.equal(G.koniecMeczu(m).wygrana, true); m.zet = [150, 250, 200]; m.nr = 20; const k20 = G.koniecMeczu(m); assert.equal(k20.wygrana, false); m.zet = [250, 150, 200]; assert.equal(G.koniecMeczu(m).wygrana, true);
  m.zet = [100, 0, 500]; m.dealer = 1; m.nr = 3; const t = G.rozdaj(m, los(2)); assert.ok(t.zyje[t.dealer], 'rozdającym nie zostaje odpadły'); }
// --- bot nie zna cudzych kart: ta sama decyzja przy wymienionych ukrytych kartach rywali ---
{ const rnd = los(3); let spr = 0;
  for (const w of ['holdem', 'omaha', 'draw', 'stud']) for (let i = 0; i < 40; i++) { const { s } = nowy(w, 2 + i % 4, null, i % 2); let c = 0;
    while (!s.koniec && c++ < 80) { const L = G.ruchy(s); if (c % 3 === 0 && L.length > 1) { const d = G.losuj(s, s.tura, los(i * 7 + c)), a = decyzja(s, L, los(c * 13 + i)), b = decyzja(d, G.ruchy(d), los(c * 13 + i)); assert.equal(klucz(a), klucz(b), `${w}: decyzja zależy od cudzych kart`); spr++; }
      G.graj(s, G.szybki(s, L, rnd)); } }
  assert.ok(spr > 200); }
// --- siła i styl bota: przeciw losowym, potem bot z botami ---
const grajRozdanie = (w, n, z, kto, l, zbiera) => { const { s } = nowy(w, n, null, z % n, z * 31 + 5); while (!s.koniec) { const L = G.ruchy(s), p = s.tura; let r; if (kto(p)) { r = decyzja(s, L, l, { sims: 60, podp: false }); if (zbiera) zbiera(s, p, r); } else r = L[Math.floor(l() * L.length)]; G.graj(s, r); } return G.wynik(s).punkty; };
{ const t0 = Date.now(); const ILE = { holdem: 1500, omaha: 900, draw: 600, stud: 500 }, wynik = [];
  for (const w of Object.keys(ILE)) { let sr = 0, kw = 0; const l = los(11); for (let i = 0; i < ILE[w]; i++) { const x = grajRozdanie(w, 4, i, p => p === 0, l)[0]; sr += x; kw += x * x; } sr /= ILE[w]; const se = Math.sqrt(kw / ILE[w] - sr * sr) / Math.sqrt(ILE[w]); wynik.push(`${w} ${sr.toFixed(1)} ± ${se.toFixed(1)}`); assert.ok(sr > 1.5 * se, `${w}: bot przeciw trzem losowym ${sr.toFixed(1)} ± ${se.toFixed(1)} żetonów na rozdanie`); }
  console.log(`  poker: bot przeciw trzem losowym (żetony na rozdanie): ${wynik.join('; ')}; ${((Date.now() - t0) / 1000).toFixed(0)} s`); }
{ const rodzaje = { pas: 0, czekam: 0, sprawdzam: 0, podbij: 0, 'all-in': 0 }; let wszystkie = 0;
  for (const w of ['holdem', 'omaha', 'draw', 'stud']) { const l = los(5), N = w === 'omaha' ? 60 : 250; let vpip = 0, rozdan = 0, dec = 0;
    for (let i = 0; i < N; i++) { const wolne = new Set(); grajRozdanie(w, 4, i, () => true, l, (s, p, r) => { const t = typeof r === 'object' || r === 'zostaw' ? null : r === 'ai' ? 'all-in' : r[0] === 'p' && r !== 'pas' ? 'podbij' : r; if (t) { rodzaje[t]++; wszystkie++; dec++; } if (s.ulica === 0 && s.faza === 'lic' && (t === 'podbij' || t === 'all-in' || (t === 'sprawdzam' && p !== s.bb))) wolne.add(p); }); vpip += wolne.size; rozdan++; }
    const v = vpip / rozdan / 4; assert.ok(v > .15 && v < .85, `${w}: VPIP ${(v * 100).toFixed(0)}%`); console.log(`  poker ${w}: VPIP ${(v * 100).toFixed(0)}% (graczy 4, ${rozdan} rozdań)`); }
  for (const [x, n] of Object.entries(rodzaje)) assert.ok(n > 0, `bot nigdy nie wybiera: ${x}`); assert.ok(rodzaje.pas / wszystkie < .6 && rodzaje.pas / wszystkie > .05, 'bot albo zawsze pasuje, albo nigdy'); assert.ok(rodzaje['all-in'] / wszystkie < .2, 'bot za często wchodzi all-in');
  console.log('  poker: ruchy botów ' + Object.entries(rodzaje).map(([x, n]) => `${x} ${(n / wszystkie * 100).toFixed(1)}%`).join(', ')); }
console.log('poker: zasady OK');
