import assert from 'node:assert/strict'; import G, { oddzialy } from '../gry/cardello.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js';
const [T, C, H, P] = [0, 1, 2, 3], op = (s, r) => G.opis(s, r).replace(/<[^>]*>/g, ''), nowa = (z = 1) => { const m = nowyMecz(G, {}, z); m.start = 0; return G.rozdaj(m, los(z + 5)); };
// stan: linie z podanych kart ([karty, zakryta]), ręce; reszta kart odłożona na bok
const stan = (l0, l1, r0 = [], r1 = []) => { const s = nowa(), u = [l0, l1].flat().flatMap(x => x[0]).concat(r0, r1), w = [...s.bok, ...s.rece.flat(), ...s.talie.flat()].filter(k => !u.includes(k)); s.rece = [r0.slice(), r1.slice()]; s.talie = [w.splice(0, 5), w.splice(0, 5)]; s.bok = w; s.lin = [l0, l1].map(l => l.map(([k, z]) => ({ id: ++s.ids, k: k.slice(), z: !!z, t: true }))); return s; };
const atak = (s, i = 0) => G.graj(s, { a: 'atak', i: s.lin[s.tura][i].id }), bron = (s, i = 0) => G.graj(s, { a: 'bron', i: s.lin[s.tura][i].id });
// rozdanie: po 3 wodzów, 15 kart z A-10, z tego 5 na ręce, 10 odłożonych
{ const s = nowa(); assert.deepEqual([s.rece[0].length, s.talie[0].length, s.bok.length, s.zywi[0].length, s.bokF.length], [5, 10, 10, 3, 6]); assert.ok(!G.ruchy(s).includes('dobierz'), 'z pełną ręką się nie dobiera'); }
// oddziały: różne kolory, suma do 10
assert.deepEqual(oddzialy([K(T, 3), K(C, 7), K(H, 1), K(T, 2)]).map(g => g.length).sort(), [2, 2, 2, 2, 2, 3]); assert.ok(!oddzialy([K(T, 3), K(T, 2)]).length); assert.ok(!oddzialy([K(T, 4), K(C, 7)]).length); assert.equal(oddzialy([K(T, 3), K(C, 7)]).length, 1);
// brak obrony: wódz, atakująca na odrzucone; trzeci wódz kończy
{ const s = stan([[[K(T, 5)]]], [[[K(H, 9)]]]); atak(s); assert.equal(s.tura, 1); G.graj(s, 'pas'); assert.equal(s.zywi[1].length, 2); assert.equal(s.padli[1].length, 1); assert.deepEqual(s.stosy[0], [K(T, 5)]); assert.equal(s.lin[0].length, 0); assert.equal(s.czyja, 1); }
{ const s = stan([[[K(C, 5)]]], []); s.padli[1].push(s.zywi[1].pop(), s.zywi[1].pop()); atak(s); assert.deepEqual(G.ruchy(s), ['pas']); G.graj(s, 'pas'); assert.ok(s.koniec); assert.deepEqual(G.wynik(s).punkty, [1, -1]); }
// walka: wyższa wygrywa i zostaje, przy równych giną obie
{ const s = stan([[[K(C, 8)]]], [[[K(H, 6)]]]); atak(s); bron(s); assert.equal(s.lin[0].length, 1); assert.deepEqual(s.stosy[1], [K(H, 6)]); } { const s = stan([[[K(C, 6)]]], [[[K(H, 6)]]]); atak(s); bron(s); assert.equal(s.lin.flat().length, 0); }
// ♦ tarcza: raz, tylko w obronie; przy równych ginie sam atakujący
{ const s = stan([[[K(H, 8)]]], [[[K(C, 6)]], [[K(H, 2)]]]); atak(s); bron(s); assert.equal(s.lin[1][0].t, false); assert.equal(s.lin[1].length, 2); s.czyja = s.tura = 0; atak(s); bron(s); assert.deepEqual(s.stosy[1], [K(C, 6)]); } { const s = stan([[[K(H, 6)]]], [[[K(C, 6)]]]); atak(s); bron(s); assert.equal(s.lin[0].length, 0); assert.equal(s.lin[1].length, 1); }
{ const s = stan([[[K(C, 5)]]], [[[K(P, 9)]]]); atak(s); bron(s); assert.equal(s.lin[0].length, 0, 'tarcza nie działa w ataku'); }
// ♥: broni tylko ♥ (także w oddziale) albo zakryta; ♠: atakujący wskazuje obrońcę
{ const s = stan([[[K(H, 5)]]], [[[K(P, 9)]], [[K(H, 2), K(T, 1)]], [[K(T, 4)], true]]); atak(s); assert.deepEqual(G.ruchy(s).slice(1).map(r => r.i), s.lin[1].slice(1).map(x => x.id)); }
{ const s = stan([[[K(P, 5)]]], [[[K(H, 9)]], [[K(T, 2)]]]); atak(s); assert.deepEqual(G.ruchy(s), ['pas', 'bron']); G.graj(s, 'bron'); assert.deepEqual([s.faza, s.tura], ['cel', 0]); G.graj(s, { a: 'cel', i: s.lin[1][1].id }); assert.deepEqual(s.stosy[1], [K(T, 2)]); assert.equal(s.czyja, 1); }
// ♣: po wygranej drugi atak, potem na odrzucone; po rezygnacji zostaje
{ const f = () => { const s = stan([[[K(T, 9)]]], [[[K(H, 6)]], [[K(H, 3)]]]); atak(s); bron(s); assert.deepEqual(G.ruchy(s), ['drugi', 'dosc']); return s; }; let s = f(); G.graj(s, 'dosc'); assert.equal(s.lin[0].length, 1); s = f(); G.graj(s, 'drugi'); bron(s); assert.equal(s.lin[0].length, 0); assert.equal(s.lin[1].length, 0); assert.equal(s.czyja, 1); }
// zakryta: podwójna siła, bez zdolności (♠ nie wybiera, ♣ nie bije drugi raz, ♦ bez tarczy), potem odkryta
{ const s = stan([[[K(T, 5)], true]], [[[K(H, 9)]]]); atak(s); bron(s); assert.equal(s.lin[0][0].z, false); assert.deepEqual(s.stosy[1], [K(H, 9)]); assert.equal(s.czyja, 1); } { const s = stan([[[K(H, 9)]]], [[[K(C, 4)], true]]); atak(s); bron(s); assert.deepEqual(s.stosy[1], [K(C, 4)]); } { const s = stan([[[K(P, 5)], true]], [[[K(H, 9)]]]); atak(s); assert.equal(G.ruchy(s)[1].a, 'bron'); }
// podkradanie: dopiero po stracie wodza, tylko zagranie z poprzedniej tury, z oddziału jedna karta; podkradzionej się nie odbija; zakryta zostaje zakryta
{ const s = stan([], [], [K(H, 7), K(T, 3), K(P, 2)], [K(C, 2), K(C, 5)]); G.graj(s, { a: 'graj', k: [K(H, 7), K(T, 3)] }); assert.ok(!G.ruchy(s).some(r => r.a === 'podkradnij')); s.padli[1].push(s.zywi[1].pop()); s.padli[0].push(s.zywi[0].pop()); assert.equal(G.ruchy(s).filter(r => r.a === 'podkradnij').length, 2); G.graj(s, { a: 'podkradnij', j: 0 }); assert.deepEqual(s.lin[1][0].k, [K(H, 7)]); assert.deepEqual(s.lin[0][0].k, [K(T, 3)]); assert.equal(s.padli[1].length, 0); assert.ok(!G.ruchy(s).some(r => r.a === 'podkradnij'));
  G.graj(s, { a: 'zakryta', k: K(P, 2) }); s.padli[1].push(s.zywi[1].pop()); assert.equal(op(s, { a: 'podkradnij', j: 0 }), 'podkrada zakrytą kartę'); G.graj(s, { a: 'podkradnij', j: 0 }); assert.equal(s.lin[1][1].z, true); }
// dobieranie: do 5, pusta talia od razu przetasowana, wierzchnia wypada z gry
{ const s = stan([], [], [K(H, 7)], []); s.stosy[0] = s.talie[0].splice(0, 2); assert.equal(s.talie[0].length, 3); G.graj(s, 'dobierz'); assert.equal(s.rece[0].length, 5); assert.equal(s.znisz.length, 1); assert.equal(s.stosy[0].length + s.talie[0].length, 0); }
console.log('cardello: zasady OK');
