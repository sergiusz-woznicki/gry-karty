import assert from 'node:assert/strict'; import G, { kroki, rada } from '../gry/loot.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const T = 0, C = 1, H = 2, P = 3, J = K(4, 1), nowa = z => G.rozdaj(nowyMecz(G, {}, z), los(z)), L = s => G.ruchy(s).map(r => typeof r === 'string' ? r : 'm' + r.v).sort().join(' ');
// układ: karty od wierzchu, 0 = zakryta (z reszty talii); reszta talii zakryta na końcu
const uloz = (u, not = [], lup = []) => { const s = nowa(1), J0 = new Set([...u, ...not, ...lup]), t = G.talia.filter(k => !J0.has(k)); s.d = u.map(k => k || t.pop()); s.z = u.map(k => !k); s.d.push(...t); s.z.push(...t.map(() => true)); s.not = not.slice(); s.lup = lup.slice(); return s; };
// start: tylko rozejrzenie się, odkrywa dwie karty
{ const s = nowa(3); assert.equal(L(s), 'patrz'); G.graj(s, 'patrz'); assert.deepEqual(s.z.slice(0, 3), [false, false, true]); }
// przykład z oryginału: 4♦ 6♦ 10♥ zakryta K♠ zakryta W♥, notatki pełne: 4 i 6 to pułapki, 7♣ z notatek ratuje marsz o 4
{ const u = [K(C, 4), K(C, 6), K(H, 10), 0, K(P, 13), 0, K(H, 11), 0, 0, 0, 0, 0], n = [K(T, 7), K(H, 5), K(P, 2)]; let s = uloz(u, n); assert.deepEqual(kroki(s), [4, 6]); assert.ok(!G.ruchy(s).includes('odloz'), 'notatki pełne'); G.graj(s, { v: 4 }); assert.ok(s.koniec && s.czemu === 'pulapka'); s = uloz(u, n); G.graj(s, { v: 6 }); assert.ok(s.koniec);
  s = uloz(u, n); G.graj(s, 'w' + K(T, 7)); assert.equal(s.d[0], K(T, 7)); assert.deepEqual(kroki(s), [7, 4]); G.graj(s, { v: 4 }); assert.ok(!s.koniec); assert.ok(s.z[0]); assert.equal(s.lup.length, 0); assert.equal(s.d.at(-1), K(H, 10)); G.graj(s, 'patrz'); assert.ok(!s.z[0]); }
// lądowanie: odkryta liczba i as do łupu, zakryty as nie; rozejrzenie się nie zdobywa
{ const s = uloz([K(H, 2), 0, K(T, 1), 0]); G.graj(s, { v: 2 }); assert.deepEqual(s.lup, [K(T, 1)]); assert.ok(s.z[0]); const q = uloz([0, K(H, 9), 0]); G.graj(q, 'patrz'); assert.equal(q.lup.length, 0); assert.equal(q.z[1], false); }
// odłożenie i przywrócenie
{ const s = uloz([K(H, 2), K(P, 5), 0]); G.graj(s, 'odloz'); assert.deepEqual(s.not, [K(H, 2)]); assert.equal(s.d[0], K(P, 5)); G.graj(s, 'w' + K(H, 2)); assert.equal(s.d[0], K(H, 2)); assert.equal(s.not.length, 0); }
// wyjście: tylko z czterema asami; brak ruchu: przegrana
{ const A = [T, C, H, P].map(c => K(c, 1)); let s = uloz([K(H, 2), 0, J, 0], [], A); assert.deepEqual(rada(s), { v: 2 }); G.graj(s, { v: 2 }); assert.ok(s.wygrana); assert.equal(G.wynik(s).punkty[0], 4); s = uloz([K(H, 2), 0, J, 0], [K(P, 9)], A.slice(1)); G.graj(s, { v: 2 }); assert.ok(!s.koniec); assert.equal(s.d[0], J); s = uloz([K(H, 2), 0, J, 0], [], A.slice(1)); G.graj(s, { v: 2 }); assert.ok(s.koniec && s.czemu === 'ruch', 'na wyjściu bez notatek nie ma ruchu'); }
{ const s = uloz([0, 0]); s.d = [K(H, 13), K(P, 12), ...s.d.filter(k => k !== K(H, 13) && k !== K(P, 12))]; G.graj(s, 'patrz'); assert.ok(s.koniec && s.czemu === 'ruch'); }
// podpowiedź nie zna zakrytych kart, nie krąży i często wygrywa
{ const s = nowa(8); G.graj(s, 'patrz'); const t = G.losuj(s, 0, los(5)); assert.deepEqual(rada(s), rada(t)); }
{ let w = 0; for (let z = 1; z <= 30; z++) { const s = nowa(z); let n = 0; while (!s.koniec) { G.graj(s, rada(s, 2)); assert.ok(++n < 1500, 'krąży ' + z); } w += s.wygrana; } assert.ok(w >= 3, `wygrane ${w} z 30`); }
