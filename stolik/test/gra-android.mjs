// Android Whist: miejsca i kolejność, polecenia i błędy z oryginału, wnioski o ręce androida, punkty i mecz
import assert from 'node:assert/strict'; import G, { wykonaj, mozliwe } from '../gry/android.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [C, D, H, P] = [0, 1, 2, 3], nowe = (start = 0, z = 1) => { const m = nowyMecz(G, { do: '5' }, 1); m.start = start; return G.rozdaj(m, los(z)); }, tekst = s => s.zd.join(' ').replace(/<[^>]*>/g, '');
// lewa w toku: wyszedł kolega na lewo, teraz gra android 2 z ręką h
const uloz = (h, lewa, atu = P) => Object.assign(nowe(), { rece: [[K(C, 2)], [K(C, 3)], h, [K(C, 4)]], lewa: lewa.map(([p, k]) => ({ p, k })), tura: 2, atu, blad: [], nie: [[], [], [], []] });
const daje = (h, lewa, r) => wykonaj(uloz(h, lewa), r).k;
// wychodzi android rywala rozdającego, potem android rozdającego, nierozdający i rozdający; człowiek steruje swoim androidem
for (const start of [0, 1]) { const s = nowe(start), roz = s.roz, kol = [s.tura]; for (let i = 0; i < 3; i++) kol.push(G.nastepny(s, kol[i])); assert.deepEqual(kol, roz === 0 ? [1, 2, 3, 0] : [2, 1, 0, 3]); assert.equal(s.atu, Math.floor(TALkolor(s.odkryta))); assert.ok(s.rece[roz].includes(s.odkryta)); }
function TALkolor(k) { return [C, D, H, P].find(c => Array.from({ length: 13 }, (_, i) => K(c, i + 2)).includes(k)); }
assert.deepEqual([0, 1, 2, 3].map(p => G.steruje(null, p)), [0, 3, 0, 3]); assert.notEqual(nowe(0).roz, nowe(1).roz);
// nisko, przebij, wysoko
{ const h = [K(H, 3), K(H, 9), K(H, 13), K(P, 2), K(P, 10)], L = [[1, K(H, 8)]]; assert.deepEqual(['nisko', 'bij', 'wysoko'].map(r => daje(h, L, r)), [K(H, 3), K(H, 9), K(H, 13)]);
  assert.deepEqual(['bij', 'wysoko'].map(r => daje(h, [[1, K(H, 14)]], r)), [K(H, 3), K(H, 3)]); // nie może przebić: najniższa do koloru
  assert.deepEqual(['bij', 'wysoko'].map(r => daje(h, [[1, K(H, 8)], [0, K(P, 5)]], r)), [K(H, 3), K(H, 3)]); // lewa przebita atutem, a kolor jest
  assert.deepEqual(['nisko', 'bij', 'wysoko'].map(r => daje(h, [[1, K(D, 8)]], r)), [null, K(P, 2), K(P, 10)]); assert.equal(daje(h, [[1, K(D, 8)], [0, K(P, 5)]], 'bij'), K(P, 10)); assert.equal(daje(h, [[1, K(D, 8)], [0, K(P, 11)]], 'bij'), null); }
// kolor, najkrótszy (bez atu), najdłuższy (także atu); równe długości i brak koloru to błąd
{ const h = [K(H, 3), K(H, 9), K(D, 5), K(D, 7), K(D, 9), K(P, 2)]; assert.deepEqual(['n2', 'w2', 'n0', 'nk', 'wk', 'nd', 'wd'].map(r => daje(h, [], r)), [K(H, 3), K(H, 9), null, K(H, 3), K(H, 9), K(D, 5), K(D, 9)]);
  assert.equal(daje([K(H, 3), K(D, 5), K(P, 2), K(P, 4)], [], 'nk'), null); assert.equal(daje([K(H, 3), K(D, 5), K(P, 2), K(P, 4)], [], 'nd'), K(P, 2)); assert.equal(daje([K(H, 3), K(H, 4), K(P, 2), K(P, 4)], [], 'wd'), null); }
// wnioski z poleceń nigdy nie wykluczają karty, którą android ma, a błąd nie zabiera tury
{ const s = uloz([K(H, 3), K(P, 10)], [[1, K(D, 8)]]); G.graj(s, 'nisko'); assert.equal(s.tura, 2); assert.equal(s.lewa.length, 1); assert.equal(s.bledy, 1); assert.match(tekst(s), /błąd: nie ma/); assert.ok(s.braki[2][D]); const L = G.ruchy(s); assert.ok(!L.includes('nisko') && !L.includes('n1') && !L.includes('bij') && L.includes('n2')); G.graj(s, 'n2'); assert.equal(s.lewa.length, 2); assert.equal(s.lewa[1].k, K(H, 3)); assert.deepEqual(s.blad, []); }
{ const s = uloz([K(H, 3), K(H, 11), K(C, 9)], [[1, K(H, 8)]]); G.graj(s, 'bij'); assert.ok([K(H, 9), K(H, 10)].every(k => s.nie[2].includes(k))); assert.ok(!s.nie[2].includes(K(H, 3)) && !s.nie[2].includes(K(H, 12))); }
{ let bledow = 0; for (let z = 0; z < 60; z++) { const l = los(z), s = nowe(z % 2, z); while (!s.koniec) { for (const p of [1, 2]) assert.ok(s.rece[p].every(k => !s.nie[p].includes(k) && mozliwe(s, p === 2 ? 0 : 3).includes(k))); const L = G.ruchy(s); assert.ok(L.length); G.graj(s, L[Math.floor(l() * L.length)]); assert.ok(s.blad.length < 14); } bledow += s.bledy; assert.equal(s.lewy.reduce((a, b) => a + b, 0), 13); } assert.ok(bledow > 60); }
// po 1 za lewę ponad 6; mecz do 5
{ const s = nowe(); s.koniec = true; s.lewy = [3, 2, 6, 2]; assert.deepEqual(G.wynik(s).punkty.slice(0, 2), [3, 0]); s.lewy = [2, 4, 4, 3]; assert.deepEqual(G.wynik(s).punkty.slice(0, 2), [0, 1]); const m = (a, b) => G.koniecMeczu({ o: { do: '5' }, punkty: [a, b, 0, 0] })?.wygrana; assert.deepEqual([m(4, 4), m(5, 0), m(2, 6)], [undefined, true, false]); }
console.log('android: zasady OK');
