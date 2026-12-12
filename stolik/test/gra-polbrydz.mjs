import assert from 'node:assert/strict'; import G from '../gry/polbrydz.js'; import { punktyPB } from '../wspolne/licytacja.js'; import { los } from '../wspolne/los.js'; import { nowyMecz, zamknij } from '../wspolne/stol.js';
assert.deepEqual([5, 6, 7, 4, 3].map(l => punktyPB(5, l)), [[10, 0], [5, 2], [5, 4], [0, 4], [0, 8]]); // przykład z zasad
assert.deepEqual([[5, 5], [5, 6], [5, 4], [6, 6], [6, 7]].map(([k, l]) => punktyPB(k, l, true)), [[10, 0], [11, 0], [0, 4], [17, 0], [18, 0]]);
const nowe = (sklad, punkty, z = 1) => { const m = nowyMecz(G, { sklad, punkty }, z), s = G.rozdaj(m, los(z)); return [m, s]; };
{ // wyrównanie: 6 PH przeciw 13 PH, gra 5: bierze 6 -> 11 : 7; bierze 4 -> 0 : 11
  const [, s] = nowe('2', 'por'); Object.assign(s, { ph: [6, 13], rozgrywa: 1, K: 5, atu: 2, faza: 'gra', koniec: true, lewy: [2, 6] }); assert.deepEqual(G.wynik(s).punkty, [7, 11]); s.lewy = [4, 4]; assert.deepEqual(G.wynik(s).punkty, [11, 0]);
}
{ // licytacja: starszeństwo, pas nie jest ostateczny, koniec gdy reszta spasuje, wychodzi rozgrywający
  const [, s] = nowe('3', 'zwykla'); const a = s.tura; G.graj(s, '4H'); assert.ok(!G.ruchy(s).includes('4D') && G.ruchy(s).includes('4S') && G.ruchy(s).includes('4N')); G.graj(s, 'pas'); G.graj(s, '4S'); G.graj(s, '5C'); G.graj(s, 'pas'); assert.equal(s.faza, 'licytacja'); G.graj(s, 'pas'); assert.deepEqual([s.faza, s.rozgrywa, s.tura, s.K, s.atu], ['gra', a, a, 5, 0]);
}
{ const [m, s] = nowe('4', 'zwykla'); assert.ok(!G.ruchy(s).includes('4N')); for (let i = 0; i < 4; i++) G.graj(s, 'pas'); assert.ok(s.koniec); zamknij(G, m, s); assert.deepEqual([m.nr, m.historia.length, m.punkty], [0, 0, [0, 0, 0, 0]]); }
{ // dziadek: kolejność rozgrywający - obrońca - dziadek, dziadka prowadzi rozgrywający
  const [, s] = nowe('2d', 'zwykla'); const r = s.tura; G.graj(s, '6N'); G.graj(s, 'pas'); const k = []; for (let i = 0; i < 3; i++) { k.push([s.tura, G.steruje(s, s.tura)]); G.graj(s, G.ruchy(s)[0]); } assert.deepEqual(k, [[r, r], [1 - r, 1 - r], [2, r]]);
}
{ const m = { o: { punkty: 'zwykla' }, n: 2, nr: 3, punkty: [52, 10] }; assert.equal(G.koniecMeczu(m), null); m.nr = 4; assert.equal(G.koniecMeczu(m).wygrana, true); m.punkty = [50, 50]; assert.equal(G.koniecMeczu(m), null); }
// --- rozszerzenia ---
const graj = (s, L) => { for (const r of L) G.graj(s, r); };
const doKonca = s => { while (!s.koniec) G.graj(s, G.szybki(s, G.ruchy(s), () => .5)); };
{ // Dwie tajemnice: przykłady z zasad (zapowiedzi 5 i 4)
  const m = nowyMecz(G, { sklad: '2', punkty: 'zwykla', odmiana: 'tajemnice' }, 3), s = G.rozdaj(m, los(3)); s.zap = [5, 4];
  s.lewy = [5, 3]; s.koniec = true; assert.deepEqual(G.wynik(s).punkty, [14, 0]); s.lewy = [4, 4]; assert.deepEqual(G.wynik(s).punkty, [0, 14]); s.zap = [5, 3]; s.lewy = [5, 3]; assert.deepEqual(G.wynik(s).punkty, [10, 10]); }
{ // Przetarg: remis rozgrywa otwierający, wyższa oferta wygrywa
  const m = nowyMecz(G, { sklad: '3', punkty: 'zwykla', odmiana: 'przetarg' }, 4), s = G.rozdaj(m, los(4)); const st = s.start; s.tura = st; graj(s, ['o5', 'o6', 'o6']); assert.equal(s.faza, 'atu'); assert.equal(s.rozgrywa, (st + 1) % 3); assert.equal(s.K, 6);
  const s2 = G.rozdaj(m, los(4)); s2.tura = s2.start; graj(s2, ['o5', 'o5', 'o5']); assert.equal(s2.rozgrywa, s2.start); }
{ // Drabina: dokładnie = szczebel, nadróbki = pół, wpadka = połówki dla obrońcy
  const m = nowyMecz(G, { sklad: '2', punkty: 'drabina', odmiana: 'licytacja' }, 5); const s = G.rozdaj(m, los(5)); Object.assign(s, { koniec: true, faza: 'gra', rozgrywa: 0, K: 5, atu: 4, lewy: [5, 3] }); zamknij(G, m, s); assert.deepEqual(m.dr[0], { 4: 0, 5: 2, 6: 0 });
  const s2 = G.rozdaj(m, los(6)); Object.assign(s2, { koniec: true, faza: 'gra', rozgrywa: 0, K: 6, atu: 4, lewy: [7, 1] }); zamknij(G, m, s2); assert.deepEqual(m.dr[0], { 4: 0, 5: 2, 6: 1 });
  const s3 = G.rozdaj(m, los(7)); Object.assign(s3, { koniec: true, faza: 'gra', rozgrywa: 0, K: 6, atu: 4, lewy: [4, 4] }); zamknij(G, m, s3); assert.deepEqual(m.dr[1], { 4: 2, 5: 0, 6: 0 }); // 2 brakujące = dwa pół = 4 cały
  const s4 = G.rozdaj(m, los(8)); Object.assign(s4, { koniec: true, faza: 'gra', rozgrywa: 0, K: 4, atu: 4, lewy: [4, 4] }); zamknij(G, m, s4); assert.deepEqual(m.dr[0], { 4: 2, 5: 2, 6: 1 }); assert.equal(G.koniecMeczu(m), null);
  const s5 = G.rozdaj(m, los(9)); Object.assign(s5, { koniec: true, faza: 'gra', rozgrywa: 0, K: 8, atu: 4, lewy: [8, 0] }); zamknij(G, m, s5); assert.equal(G.koniecMeczu(m).wygrana, true); } // 8: dowolny szczebel, tu brakujące pół 6
{ // Połówki: drugie rozdanie z reszty pierwszego tasowania, bez kart pierwszego
  const m = nowyMecz(G, { sklad: '2', punkty: 'zwykla', odmiana: 'polowki' }, 11), s = G.rozdaj(m, los(11)); doKonca(s); const pierwsze = [...s.rozdane.flat()]; zamknij(G, m, s);
  if (!s.pasy) { const s2 = G.rozdaj(m, los(12)); const drugie = s2.rozdane.flat(); assert.equal(drugie.length, 16); assert.ok(drugie.every(k => !pierwsze.includes(k))); assert.deepEqual(s2.zakryte, []); } }
{ // Drabina w ciemno: oferta tylko z brakujących szczebli, wpadka daje obrońcy połówki
  const m = nowyMecz(G, { sklad: '2', punkty: 'zwykla', odmiana: 'ciemno' }, 3); m.dr[0][4] = 2; const s = G.rozdaj(m, los(3)); s.tura = 0; assert.deepEqual(G.ruchy(s), ['o5', 'o6']);
  Object.assign(s, { koniec: true, faza: 'gra', rozgrywa: 0, K: 5, atu: 4, lewy: [3, 5] }); zamknij(G, m, s); assert.deepEqual(m.dr[1], { 4: 2, 5: 0, 6: 0 }); }
{ // Draft 16: po pierwszym rozdaniu 16 pozostałych kart, wężem 1-2-2-...-1, licytację otwiera drugi
  const m = nowyMecz(G, { sklad: '2', punkty: 'zwykla', odmiana: 'draft' }, 21), s = G.rozdaj(m, los(21)); Object.assign(s, { koniec: true, faza: 'gra', rozgrywa: 0, K: 5, atu: 4, lewy: [5, 3] }); zamknij(G, m, s);
  const d = G.rozdaj(m, los(22)), pierwszy = d.tura, kto = []; assert.equal(pierwszy, 1); assert.equal(d.pula.length, 16); while (d.faza === 'draft') { kto.push(d.tura); G.graj(d, d.pula[0]); }
  assert.deepEqual(kto, [1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1]); assert.deepEqual([d.tura, d.rece[0].length, d.rece[1].length], [0, 8, 8]); }
{ // Fotorewanż: po sześciu rozdaniach te same ręce, zamienione
  const m = nowyMecz(G, { sklad: '2', punkty: 'zwykla', odmiana: 'rewanz' }, 31), rozdane = [];
  for (let i = 0; i < 6; i++) { const s = G.rozdaj(m, los(40 + i)); rozdane.push(s.rece.map(r => r.slice())); Object.assign(s, { koniec: true, faza: 'gra', rozgrywa: 0, K: 5, atu: 4, lewy: [5, 3] }); zamknij(G, m, s); }
  assert.equal(G.koniecMeczu(m), null); const r = G.rozdaj(m, los(99)), o = rozdane[m.kol[0]]; assert.deepEqual([r.rece[0], r.rece[1]], [o[1], o[0]]);
  Object.assign(r, { koniec: true, pasy: true }); zamknij(G, m, r); assert.equal(m.nr, 7); }
console.log('gra-polbrydz: rozszerzenia OK');
