import assert from 'node:assert/strict'; import G from '../gry/freecell.js'; import C from '../gry/castle.js'; import B from '../gry/bisley.js'; import D from '../gry/blackhole.js'; import { rozwiaz } from '../wspolne/otwarte.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { domyslne, nowyMecz } from '../wspolne/stol.js';
// cztery pasjanse otwarte razem: wspólny silnik wspolne/otwarte.js
const nowa = (G, z, o = domyslne(G)) => G.rozdaj(nowyMecz(G, o, z), los(z)), jest = (G, s, k, d) => G.ruchy(s).some(m => m.k === k && m.d === d), puste = n => Array.from({ length: n }, () => []);
// FreeCell, przykład z zasad: 2 wolne pola i pusta kolumna: 6 kart na kolumnę, 3 na pustą
{ const s = nowa(G, 1); assert.deepEqual(s.k.map(c => c.length), [7, 7, 7, 7, 6, 6, 6, 6]); assert.equal(s.f.length, 4);
  const ciag = [10, 9, 8, 7, 6, 5, 4].map((r, i) => K(i % 2 ? 1 : 0, r)); s.k = puste(8); s.k[0] = [K(3, 13), ...ciag]; s.k[1] = [K(3, 10)]; s.k[2] = [K(1, 11)]; for (const i of [3, 4, 5, 6]) s.k[i] = [K(3, i)]; s.f = [K(2, 13), K(2, 12), null, null];
  assert.ok(jest(G, s, ciag[1], 'c1'), '6 kart na kolumnę'); assert.ok(!jest(G, s, ciag[0], 'c2'), '7 kart to za dużo'); assert.ok(jest(G, s, ciag[4], 'c7') && !jest(G, s, ciag[3], 'c7'), 'na pustą 3');
  assert.ok(!jest(G, s, ciag[6], 'c4'), 'ta sama barwa'); }
for (const n of ['3', '6']) assert.equal(nowa(G, 1, { pola: n }).f.length, +n);
// Oblężony zamek: kolor obojętny, tylko w dół, po jednej, pusta kolumna przyjmuje wszystko
{ const s = nowa(C, 1); assert.ok(s.k.length === 8 && s.k.every(c => c.length === 6)); s.k = puste(8); s.k[0] = [K(0, 9), K(1, 6)]; s.k[1] = [K(2, 7)]; s.k[2] = [K(1, 5)]; s.k[3] = [K(3, 2)]; assert.ok(jest(C, s, K(1, 6), 'c1') && !jest(C, s, K(1, 6), 'c2') && jest(C, s, K(1, 6), 'c4') && jest(C, s, K(3, 2), 'b3') && !jest(C, s, K(0, 9), 'c4')); }
// Bisley: kolor ten sam, w obie strony; pusta zostaje pusta; król zakłada drugą bazę
{ const s = nowa(B, 1); assert.deepEqual(s.k.map(c => c.length), [3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4]); s.k = puste(13); s.k[0] = [K(3, 7)]; s.k[1] = [K(3, 6)]; s.k[2] = [K(3, 8)]; s.k[3] = [K(0, 8)]; s.k[4] = [K(2, 12), K(2, 13)];
  assert.ok(jest(B, s, K(3, 7), 'c1') && jest(B, s, K(3, 7), 'c2') && !jest(B, s, K(3, 7), 'c3') && !jest(B, s, K(3, 7), 'c5')); assert.ok(jest(B, s, K(2, 13), 'd2')); B.graj(s, { k: K(2, 13), d: 'd2' }); assert.ok(jest(B, s, K(2, 12), 'd2')); }
// Czarna dziura: na asa dwójka albo król
{ const s = nowa(D, 1); assert.ok(s.k.length === 17 && s.k.every(c => c.length === 3)); s.k = [[K(0, 2)], [K(1, 13)], [K(2, 3)], [K(2, 1)]]; assert.deepEqual(D.ruchy(s).map(m => m.k), [K(0, 2), K(1, 13)]); }
// podpowiedź prowadzi do wygranej legalnymi ruchami; na tym samym rozdaniu z inną liczbą pól nie myli zapamiętanych dróg
for (const [X, O] of [[G, [{ pola: '6' }, { pola: '3' }, { pola: '4' }]], [C, [{}]], [B, [{}]], [D, [{}]]]) { let w = 0; for (let z = 1; z <= 8; z++) for (const o of O) { const s = nowa(X, z, o); if (!rozwiaz(s)) continue; while (!s.koniec) { const r = rozwiaz(s); assert.ok(r && jest(X, s, r.k, r.d), `podpowiedź ${X.id} ${z}`); X.graj(s, r); } if (s.wygrana) w++; } assert.ok(w, `${X.id}: podpowiedź ani razu nie wygrała`); }
