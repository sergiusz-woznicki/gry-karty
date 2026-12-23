import assert from 'node:assert/strict'; import G, { bije, iloczyn } from '../gry/ducksoup.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz, zamknij } from '../wspolne/stol.js';
const [T, C, H, P] = [0, 1, 2, 3], nowa = (z = 1) => { const m = nowyMecz(G, { do: 250 }, z); m.start = 0; return G.rozdaj(m, los(z + 5)); };
// część 1: najniższa, as najniższy; część 2: najwyższa; inny kolor nie bije
{ const s = nowa(); assert.deepEqual([bije(s, K(H, 5), K(H, 4)), bije(s, K(H, 5), K(H, 6)), bije(s, K(H, 2), K(H, 14)), bije(s, K(H, 13), K(P, 2))], [true, false, true, false]); s.czesc = 1; assert.deepEqual([bije(s, K(H, 5), K(H, 6)), bije(s, K(H, 13), K(H, 14)), bije(s, K(H, 2), K(P, 14))], [true, true, false]); }
// gra ustawione karty; r0: ręka wychodzącego, r1: drugiego
const graj = (r0, r1, ruchy, stos = [K(C, 9), K(C, 10), K(C, 11), K(C, 12)]) => { const s = nowa(); s.rece = [r0.slice(), r1.slice()]; s.stos = stos.slice(); s.zn = [[], []]; for (const r of ruchy) { assert.ok(G.ruchy(s).includes(r), 'ruch ' + r); G.graj(s, r); } return s; };
// jeden kolor 1 punkt, różne 2; zwycięzca bierze odkrytą, drugi zakrytą
{ let s = graj([K(H, 7), K(P, 13)], [K(H, 6), K(T, 2)], [K(H, 7), K(H, 6)]); assert.deepEqual([s.pkt[0], s.tura], [[0, 1], 1]); assert.ok(s.rece[1].includes(K(C, 9)) && s.rece[0].includes(K(C, 10))); assert.deepEqual(s.zn, [[], [K(C, 9)]]); s = graj([K(H, 7), K(P, 13)], [K(H, 6), K(T, 2)], [K(H, 7), K(T, 2)]); assert.deepEqual([s.pkt[0], s.tura], [[2, 0], 0]); }
// kwak: drugi bierze za 2, gdy wychodzący nie dołoży; może oddać, nawet gdy ma trzecią
{ const A = [K(T, 7), K(P, 7), K(H, 13)], B = [K(H, 7), K(P, 3), K(H, 3), K(C, 7)]; let s = graj([K(T, 7), K(H, 13)], B, [K(T, 7), K(H, 7)]); assert.deepEqual(G.ruchy(s), ['duck']); G.graj(s, 'duck'); assert.deepEqual([s.pkt[0], s.tura, s.stos.length], [[0, 2], 1, 2]); s = graj(A, B, [K(T, 7), K(H, 7), 'duck']); assert.deepEqual(s.pkt[0], [0, 2]);
  // przykład z zasad: po kwak-kwak pik 2 + 1, kier 2 + 2, czwarta siódemka: obie dla drugiego; dobranie po dwie
  s = graj(A, B, [K(T, 7), K(H, 7), K(P, 7), K(P, 3)]); assert.deepEqual([s.pkt[0], s.tura, s.czesc], [[3, 0], 0, 1]); assert.ok([9, 11].every(r => s.rece[0].includes(K(C, r))) && [10, 12].every(r => s.rece[1].includes(K(C, r)))); assert.deepEqual(s.zn, [[K(C, 9)], []]);
  s = graj(A, B, [K(T, 7), K(H, 7), K(P, 7), K(H, 3)]); assert.deepEqual(s.pkt[0], [4, 0]); s = graj(A, B, [K(T, 7), K(H, 7), K(P, 7), K(C, 7)]); assert.deepEqual([s.pkt[0], s.tura, s.lewy], [[0, 4], 1, [0, 0]]);
  // dwie karty w stosie: po jednej
  s = graj(A, B, [K(T, 7), K(H, 7), K(P, 7), K(P, 3)], [K(C, 9), K(C, 10)]); assert.deepEqual([s.rece[0].length, s.rece[1].length, s.czesc], [2, 3, 1]); }
// wynik: iloczyn; partia: 250, poniżej 125 podwójna, 125 w rozdaniu od razu
{ const s = nowa(); s.pkt = [[7, 14], [8, 1]]; assert.deepEqual(iloczyn(s), [56, 14]); const t = (punkty, staw = -1) => G.koniecMeczu({ o: { do: 250 }, nr: 3, punkty, staw }); assert.equal(t([249, 100]), null); assert.equal(t([260, 260]), null); assert.match(t([260, 130]).tekst, /^Wygrana 260/); assert.match(t([260, 120]).tekst, /podwójna/); assert.equal(t([90, 126], 1).wygrana, false);
  const m = nowyMecz(G, { do: 250 }, 1); s.pkt = [[14, 12], [9, 11]]; zamknij(G, m, s); assert.equal(m.staw, 1); assert.equal(G.koniecMeczu(m).wygrana, false); const n = nowyMecz(G, { do: 250 }, 1); s.pkt = [[10, 9], [9, 9]]; zamknij(G, n, s); assert.equal(G.koniecMeczu(n), null); }
// całe rozdania: 26 lew (parzyste liczone po kartach), suma kart 52; kandydaci to legalne ruchy
for (let z = 1; z < 60; z++) { const s = nowa(z), l = los(z); while (!s.koniec) { const L = G.ruchy(s), Q = G.kandydaci(s, L); assert.ok(Q.length && Q.every(k => L.includes(k))); G.graj(s, z % 2 ? G.szybki(s, L, l) : L[Math.floor(l() * L.length)]); } assert.equal(s.zeszlo.length, 52); }
console.log('ducksoup: zasady OK');
