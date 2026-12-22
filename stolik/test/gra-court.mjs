import assert from 'node:assert/strict'; import G from '../gry/court.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3], nowe = (cel = '1', talia = '6', z = 1) => { const m = nowyMecz(G, { cel, talia }, z); m.start = 0; return G.rozdaj(m, los(z + 5)); }, op = (s, r) => G.opis(s, r).replace(/<[^>]*>/g, ''), zd = (s, prz) => G.zdarzenia(s, null, prz).join('').replace(/<[^>]*>/g, '');
// ręka z podanych kart: reszta talii startowej na talii, karty się zgadzają
const reka = (s, p, t) => { const u = [...s.rece[p], ...s.talie[p], ...s.stosy[p], ...s.ul[p]], ile = s.ul[p]; s.rece[p] = t; s.ul[p] = ile.filter(k => !t.includes(k)); s.talie[p] = u.filter(k => !t.includes(k) && !s.ul[p].includes(k)); s.stosy[p] = []; return s; };
const postaw = (s, k, i) => { const p = k >> 4 === C || k >> 4 === P ? 0 : 1; s.rez[p].splice(s.rez[p].indexOf(k), 1); s.pl[i] = k; };
// przygotowanie: twierdze w 2. i 5. rzędzie, 2. i 5. kolumnie; talia 2-6 obu kolorów, ręka 5
let s = nowe(); assert.deepEqual([7, 10, 25, 28].map(i => s.pl[i] & 15), [14, 14, 14, 14]); assert.equal(s.pl.filter(k => k >= 0).length, 4); for (const p of [0, 1]) { assert.equal(s.rece[p].length, 5); assert.equal(s.talie[p].length, 5); assert.equal(s.ul[p].length, 8); assert.equal(s.rez[p].length, 6); } assert.equal(nowe('1', '7').ul[0].length, 6);
// wystaw: najniższa figura koloru wyrzuconej karty, obok dowolnej własnej twierdzy, nie po skosie; na zajęte nie
reka(s, 0, [K(P, 2), K(P, 3), K(C, 4), K(C, 5), K(C, 6)]); const w = G.ruchy(s).filter(r => r.a === 'wystaw' && r.k === K(P, 2)).map(r => r.z).sort((a, b) => a - b); assert.deepEqual(w, [19, 22, 24, 26, 27, 29, 31, 34]);
assert.equal(op(s, { a: 'wystaw', k: K(P, 2), z: 19 }), 'odrzucone 2♠: J♠ wchodzi na B4'); G.graj(s, { a: 'wystaw', k: K(P, 2), z: 19 }); assert.equal(s.pl[19], K(P, 11)); assert.equal(s.akcji, 1); assert.deepEqual(s.stosy[0], [K(P, 2)]); assert.ok(!G.ruchy(s).some(r => r.a === 'wystaw' && r.z === 19));
// rusz tylko figurę koloru karty, o jedno pole, nie na swoje; ta sama figura może ruszyć się dwa razy
assert.ok(G.ruchy(s).some(r => r.a === 'rusz' && r.k === K(P, 3) && r.x === 19 && r.z === 13)); assert.ok(!G.ruchy(s).some(r => r.a === 'rusz' && (r.k === K(C, 4) || r.z === 25))); G.graj(s, { a: 'rusz', k: K(P, 3), x: 19, z: 13 }); assert.equal(s.pl[13], K(P, 11)); assert.equal(s.pl[19], -1);
// koniec tury: dobranie do 5, tura bota
assert.equal(s.rece[0].length, 5); assert.deepEqual([s.czyja, s.tura, s.akcji], [1, 1, 2]);
// ulepsz: najniższa odłożona karta koloru na własne odrzucone; wymień: jedna albo dwie
s = nowe(); reka(s, 0, [K(P, 2), K(P, 3), K(C, 4), K(C, 5), K(C, 6)]); G.graj(s, { a: 'ulepsz', k: K(C, 4) }); assert.deepEqual(s.stosy[0], [K(C, 4), K(C, 7)]); assert.ok(!s.ul[0].includes(K(C, 7))); assert.equal(G.ruchy(s).filter(r => r.a === 'wymien').length, 4 + 6); G.graj(s, { a: 'wymien', k: K(P, 2), d: K(P, 3) }); assert.equal(s.rece[0].length, 5); assert.equal(s.tura, 1);
s.ul[1] = s.ul[1].filter(k => k >> 4 !== H); assert.ok(!G.ruchy(s).some(r => r.a === 'ulepsz' && r.k >> 4 === H), 'bez odłożonych kart nie ma ulepszania');
// walka: a figura ♣/♠ gracza, b figura bota; ka, kb karty
const walka = (a, b, ka, kb, cel = '1', gdzie = 13, celPole = 7) => { const s = nowe(cel); reka(s, 0, ka ? [K(P, 2), K(C, 2), ka] : [K(P, 2)]); reka(s, 1, kb ? [K(H, 3), kb] : []); postaw(s, a, gdzie); if (b) postaw(s, b, celPole); G.graj(s, { a: 'rusz', k: K(a >> 4, 2), x: gdzie, z: celPole }); assert.equal(s.faza, 'walka'); assert.equal(s.tura, 0); G.graj(s, ka || 'bezkarty'); assert.equal(s.tura, 1); assert.equal(s.ost, null, 'przed wyborem obu nic nie jest odkryte'); assert.equal(G.ruchy(s).length, kb ? 2 : 1); G.graj(s, kb || 'bezkarty'); return s; };
s = walka(K(P, 11), K(H, 13), K(C, 6), K(D, 5), '1', 14, 8); assert.equal(s.pl[8], K(P, 11)); assert.equal(s.pl[14], -1); assert.ok(s.rez[1].includes(K(H, 13)), 'pokonany wraca do rezerwy'); assert.ok(s.stosy[0].includes(K(C, 6)) && s.stosy[1].includes(K(D, 5)), 'karty z walki odrzucone'); assert.equal(s.rece[1].length, 1, 'obrońca nie dobiera'); assert.match(zd(s, null), /^walka na C2: J♠ z kartą 6♣, K♥ z kartą 5♦\. K♥ wraca do rezerwy, J♠ zajmuje pole$/); assert.deepEqual([s.tura, s.akcji], [0, 1]);
s = walka(K(P, 11), K(H, 13), K(C, 4), K(D, 5), '1', 14, 8); assert.equal(s.pl[8], K(H, 13)); assert.ok(s.rez[0].includes(K(P, 11)));
s = walka(K(C, 12), K(H, 11), K(P, 6), K(D, 6), '1', 14, 8); assert.equal(s.pl[8], K(C, 12)); assert.match(zd(s, null), /Równe karty, wyższa figura/); // przykład z zasad: równe karty, dama bije waleta
s = walka(K(C, 12), K(H, 12), K(P, 6), K(D, 6), '1', 14, 8); assert.deepEqual([s.pl[14], s.pl[8]], [K(C, 12), K(H, 12)]); assert.match(zd(s, null), /Pełny remis/);
// twierdza: przy równych kartach się broni; zdobyta znika, pole zajmuje zwycięzca; do jednej albo do dwóch
s = walka(K(P, 13), null, K(C, 6), K(D, 6)); assert.ok(!s.koniec); assert.equal(s.pl[7] & 15, 14); assert.match(zd(s, null), /twierdza się broni/); s = walka(K(P, 13), null, K(C, 6), K(D, 5)); assert.ok(s.koniec); assert.deepEqual(G.wynik(s).punkty, [1, -1]); assert.equal(s.zdob[0].length, 1);
s = walka(K(P, 13), null, K(C, 6), K(D, 5), '2'); assert.ok(!s.koniec); assert.equal(s.pl[7], K(P, 13)); s.czyja = s.tura = 1; reka(s, 1, [K(H, 2)]); assert.ok(G.ruchy(s).filter(r => r.a === 'wystaw').every(r => [4, 9, 11, 16].includes(r.z)), 'po stracie twierdzy wystawia się tylko przy drugiej');
s = walka(K(P, 11), null, K(C, 3), null); assert.ok(s.koniec, 'bez karty: wartość 0');
// talia pusta: przetasowane odrzucone
s = nowe(); reka(s, 0, [K(P, 2), K(P, 3), K(C, 4)]); s.stosy[0] = s.talie[0]; s.talie[0] = []; s.akcji = 1; G.graj(s, { a: 'wymien', k: K(P, 2) }); assert.equal(s.rece[0].length, 5); assert.equal(s.stosy[0].length, 0);
console.log('court: zasady OK');
