import assert from 'node:assert/strict'; import G, { TAB, dlugosci, gotowi, odleglosc, przesun, przyszlo, rada, zgodne } from '../gry/baza.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const Z = { T: 0, C: 1, H: 2, P: 3 }, k = t => K(Z[t[0]], +t.slice(1)), t = a => a.split(' ').map(k), nowa = (z = 1, cel = '3') => G.rozdaj(nowyMecz(G, { cel }, z), los(z));
{ const s = nowa(); assert.deepEqual([s.kr.length, s.bo.length, s.ob.length, s.talia.length, G.karty(s).length], [9, 9, 6, 5, 30]); assert.equal(przyszlo(s) + 1, 21); }
// każdy rozkaz ma ruchy 1, 2 i 3 i dwie różne zmiany
for (const r of Object.values(TAB)) { assert.deepEqual(Object.values(r.ruch).sort(), [1, 2, 3]); assert.notEqual(r.zm[0][0], r.zm[1][0]); }
// ruch: minięci przesuwają się o jedno miejsce; dokładnie tyle pól, nie za brzeg
assert.deepEqual(przesun([1, 2, 3, 4, 5], 0, 3), [2, 3, 4, 1, 5]); assert.deepEqual(przesun([1, 2, 3, 4, 5], 4, 2), [1, 2, 5, 3, 4]);
const KR = t('H6 H4 H2 T6 T4 T2 C6 C4 C2'), PELNY = t('H1 H3 H5 T1 T3 T5 C1 C3 C5');
{ const s = nowa(); s.kr = KR; s.bo = PELNY; s.akt = k('H13'); assert.deepEqual(G.ruchy(s).filter(r => r.a === 0), [{ a: 0, b: 3 }]); assert.deepEqual(G.ruchy(s).filter(r => r.a === 4), [{ a: 4, b: 3 }, { a: 4, b: 5 }]); assert.equal(gotowi(s), 9); assert.ok(zgodne(s));
  // zmiany dopiero po zburzeniu, do wyboru; ruch o 0
  assert.deepEqual(dlugosci(s, k('H5')), [3]); s.zb = [2]; assert.deepEqual(dlugosci(s, k('H5')), [3, 2]); assert.deepEqual(dlugosci(s, k('H3')), [3]); s.zb = [2, 3]; assert.deepEqual(dlugosci(s, k('H3')), [3, 4]); assert.deepEqual(dlugosci(s, k('T5')), [1, 0]); assert.ok(G.ruchy(s).some(r => r.a === 5 && r.b === 5)); }
// atak: jeden ruch od zgody, siła 6 (dwa kolory po 3, trzeci 0); bohaterowie tasowani, rozkaz idzie dalej; druga 6 przepada
{ const s = nowa(3), celu = t('H1 H3 H5 T1 T3 T5 C5 C1 C3'); s.kr = KR.slice(); s.bo = przesun(celu, 2, 3); s.akt = k('C13'); assert.equal(odleglosc(s), 1); { const x = structuredClone(s); G.graj(x, rada(x)); assert.equal(x.zb.length, 1, 'podpowiedź burzy, gdy można'); } const d = structuredClone(s), ob = s.kr.slice(); G.graj(s, { a: 3, b: 2 }); assert.deepEqual([s.zb, s.atak.g, s.atak.ok, s.pauza], [[6], 6, true, 1]); assert.deepEqual(s.kr, ob); assert.deepEqual(s.odl, [k('C13')]); assert.equal(G.karty(s).length, 30);
  d.zb = [6]; G.graj(d, { a: 3, b: 2 }); assert.deepEqual([d.zb, d.atak.ok, d.koniec], [[6], false, false]); d.zb = [2, 3]; d.bo = przesun(celu, 2, 3); d.akt = k('C13'); d.koniec = false; const e = structuredClone(d); G.graj(d, { a: 3, b: 2 }); assert.ok(d.koniec); assert.equal(G.wynik(d).punkty[0], 1); e.cel = '12'; e.zb = [2, 3]; G.graj(e, { a: 3, b: 2 }); assert.ok(!e.koniec, '2 + 3 + 6 = 11 to za mało'); }
// 21 rozkazów, potem koniec; dalszy ciąg nie zależy od prawdziwej kolejności
{ for (let z = 1; z < 30; z++) { const s = nowa(z), l = los(z); let n = 0; while (!s.koniec) { assert.equal(przyszlo(s) + 1 + n, 21); const L = G.ruchy(s); G.graj(s, L[Math.floor(l() * L.length)]); n++; } if (!G.wynik(s).punkty[0]) { assert.equal(n, 21); assert.equal(s.us.length, 6); } } }
{ const s = nowa(5); assert.deepEqual(rada(G.losuj(s, 0, los(8))), rada(s)); let w = 0; for (let z = 0; z < 8; z++) { const x = nowa(z); while (!x.koniec) G.graj(x, rada(x)); w += G.wynik(x).punkty[0]; } assert.ok(w >= 6, 'podpowiedź wygrywa ' + w); }
console.log('baza: zasady OK');
