import assert from 'node:assert/strict'; import G, { uklad, planOtwarcia, sterta, prog, pkt, dzika } from '../gry/kanasta.js'; import { K, DRUGA } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3], J = K(4, 1), dwa = K(C, 2);
const nowe = (wersja, osob = '4') => G.rozdaj(nowyMecz(G, { wersja, osob, cel: '5000' }, 1), los(3));
// odchudzona: dwójki zwykłe, trzy takie same to układ, z dzikimi nie
let s = nowe('odchudzona'); assert.ok(!dzika(s, dwa)); assert.equal(uklad(s, 0, [K(C, 7), K(D, 7), K(C, 7) + DRUGA]), 7); assert.equal(uklad(s, 0, [K(C, 7), K(D, 7), K(C, 2)]), null); assert.equal(uklad(s, 0, [K(C, 2), K(D, 2), K(H, 2)]), 2);
assert.deepEqual([s.rece[0].length, s.rynek.length, G.karty(s).length], [11, 5, 104]);
// klasyczna: co najmniej 2 naturalne, najwyżej 3 dzikie
s = nowe('klasyczna'); assert.equal(G.karty(s).length, 108); assert.equal(uklad(s, 0, [K(C, 7), K(D, 7), dwa]), 7); assert.equal(uklad(s, 0, [K(C, 7), J, dwa]), null); assert.equal(uklad(s, 0, [K(C, 7), K(D, 7), J, dwa, J + DRUGA, dwa + DRUGA]), null); assert.equal(uklad(s, 0, [K(C, 3), K(P, 3), K(C, 3) + DRUGA]), null);
assert.deepEqual([pkt(J), pkt(dwa), pkt(K(C, 14)), pkt(K(C, 13)), pkt(K(C, 7)), prog(-5), prog(0), prog(1500), prog(3000)], [50, 20, 20, 10, 5, 15, 50, 90, 120]);
// pierwsze wyłożenie: próg 50, sam komplet siódemek (15) nie wystarcza
s.tura = 0; s.faza = 'wyklad'; s.rece[0] = [K(C, 7), K(D, 7), K(H, 7), K(C, 9), K(D, 10), K(H, 11)]; assert.equal(G.zaznacz(s, s.rece[0].slice(0, 3)), null); assert.ok(!G.ruchy(s).some(r => r.o));
s.rece[0] = [K(C, 14), K(D, 14), K(H, 14), K(C, 9), K(D, 10), K(H, 11)]; const r = G.zaznacz(s, s.rece[0].slice(0, 3)); assert.ok(r.o); G.graj(s, r); assert.equal(s.meld[0][14].length, 3);
// sterta: zamrożona bez otwarcia wymaga pary; czarna trójka blokuje
s = nowe('klasyczna'); s.tura = 0; s.sterta = [K(C, 14)]; s.rece[0] = [K(D, 14), K(H, 14), K(C, 9), K(C, 10), K(C, 11)]; assert.ok(sterta(s, 0)); s.rece[0][1] = dwa; assert.equal(sterta(s, 0), null); s.sterta = [K(C, 3)]; assert.equal(sterta(s, 0), null);
// wynik: czysta kanasta 500, czerwone trójki bez układów na minus
s = nowe('klasyczna'); s.meld = [{ 7: [K(C, 7), K(D, 7), K(H, 7), K(P, 7), K(C, 7) + DRUGA, K(D, 7) + DRUGA, K(H, 7) + DRUGA] }, {}]; s.czerw = [[], [K(D, 3)]]; s.rece = [[], [], [], []]; s.zamknal = 0; assert.deepEqual(G.wynik(s).punkty.slice(0, 2), [35 + 500 + 100, -100]);
