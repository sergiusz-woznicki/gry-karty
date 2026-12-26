import assert from 'node:assert/strict'; import G, { daje, kop, licznik, oslona, turDzis, zabierze } from '../gry/kni54ts.js'; import { K, R, S } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js';
const Z = { T: 0, C: 1, H: 2, P: 3 }, k = x => x === '*' ? K(4, 1) : x === '**' ? K(4, 2) : K(Z[x[0]], +x.slice(1)), t = a => a ? a.split(' ').map(k) : [], o = { trud: 'zwykly', miasto: 'zwykle', swiat: 'staly' };
// rycerz na (0,0), wrogowie na wskazanych polach
const stan = (reka, pola = {}, x = {}) => { const s = G.rozdaj({ o: x.o || o }, los(3)); delete x.o; s.pola = { '0_0': { k: [], m: false } }; for (const p in pola) s.pola[p] = { k: t(pola[p]), m: pola[p].includes(' ') }; return Object.assign(s, { reka: t(reka), T: [], D: [], W: t('* H1 H2 P1 P2'), wo: [], gr: [], zm: false, log: [], cel: null }, x); };
const gra = (s, ...r) => { for (const x of r) { const m = typeof x === 'string' && /^[TCHP]\d+[a-z]$/.test(x) ? { k: k(x.slice(0, -1)), j: x.at(-1) } : x; assert.ok(G.ruchy(s).some(y => JSON.stringify(y) === JSON.stringify(m)), `nie wolno: ${JSON.stringify(m)}`); G.graj(s, m); } return s; }, stoi = (s, p) => { s.poz = p; s.cel = s.pola[p].k[0]; return s; }, maRuch = (s, m) => G.ruchy(s).some(y => JSON.stringify(y) === JSON.stringify(m));
// układ początkowy: 10 ran, 8 kart gracza, w świecie dwaj królowie w siedmiu ostatnich
for (let z = 0; z < 50; z++) { const s = G.rozdaj({ o }, los(z)); assert.deepEqual([s.L.length, s.W.length + s.wo.length, s.T.length, s.reka.length], [30, 10, 4, 4]); assert.equal(s.L.slice(0, 7).filter(x => R(x) === 13).length, 2); assert.equal(s.L.filter(x => R(x) === 13).length, 2); assert.ok(Object.values(s.pola).flatMap(c => c.k).filter(x => R(x) > 9).length < 2); }
// ruch: 5♥ (10) i 6♦ (6) to 16 na J♠ (15), zostaje 1
{ const s = gra(stan('H5 C6', { '1_0': 'P11' }), 'H5r', 'C6r', { p: '1_0' }); assert.equal(s.r, 1); assert.ok(s.pola['0_1'] && s.pola['2_1']); assert.equal(s.pola['1_0'].k[0], k('P11')); }
// atak: 6♠ i 3♥ bokiem jako 1♣ biją 7♣; samą 6♠ i 4♠ nie wolno, 4♠ bokiem już tak
{ const s = stoi(stan('P6 H3', { '1_0': 'T7' }), '1_0'); gra(s, 'H3a', 'P6a'); assert.deepEqual([s.zd, s.pola['1_0'].k], [[k('T7')], []]); }
{ const s = stoi(stan('P6 P4', { '1_0': 'T7' }), '1_0'); gra(s, 'P6a', 'P4a'); assert.equal(s.zd.length, 0); gra(s, 'P4m'); assert.equal(s.zd.length, 1); }
// ♠ dopiero w następnej turze; obrona 4♥ i 3♦ bokiem wystarcza na 7♠ (zbroja 5), obie karty wracają na rękę
{ const s = gra(stan('P10 H4 C3', { '1_0': 'P7' }), 'P10r', 'P10r'); s.r = 7; gra(s, { p: '1_0' }); assert.ok(!G.ruchy(s).some(x => x.j === 'a')); gra(s, 'H4o', 'C3o'); G.graj(s, 'koniec'); assert.deepEqual(s.reka, t('H4 C3')); assert.equal(s.faza, 'odrzuc'); }
// rany: 10 na zbroję 5 to dwie, 15 to trzy, 9 jedna
for (const [w, n] of [['P5', 0], ['T9', 1], ['T10', 2], ['T11', 3]]) { const s = stoi(stan('H4', { '1_0': w }), '1_0'); G.graj(s, 'koniec'); assert.equal(s.reka.length, 1 + n, w); }
// ♥ po pobiciu zrzuca wierzch talii; ♦ bije ♦ pełną wartością
{ const s = stoi(stan('T5', { '1_0': 'H5' }, { T: t('T3 T4') }), '1_0'); gra(s, 'T5a'); assert.deepEqual([s.T, s.D], [t('T3'), t('T4')]); } assert.equal(daje(stoi(stan('C8', { '1_0': 'C9' }), '1_0'), k('C8'), 'a'), 8); assert.equal(daje(stoi(stan('C8', { '1_0': 'H9' }), '1_0'), k('C8'), 'a'), 1);
// usuwanie: 5♥ wyrzuca zagraną 3♣; joker każdą kartą; karta, którą płacisz, nie usuwa siebie; rana wraca do talii ran
{ const s = gra(stan('H5 T3', { '1_0': 'T9' }), 'T3r', 'H5h'); assert.ok(maRuch(s, { h: k('T3') }) && !maRuch(s, { h: k('H5') })); G.graj(s, { h: k('T3') }); assert.ok(s.pud.includes(k('T3')) && !s.gr.some(g => g.k === k('T3'))); }
{ const s = gra(stan('* P1 H2 C3'), 'P1h', { h: k('*') }, 'H2h', { h: k('P1') }); assert.deepEqual(s.wo, t('* P1')); assert.ok(!G.ruchy(s).some(x => x.k === k('*'))); }
// zdobycie: 7♦ dwa razy i karta bokiem to 15, bierze W♣ na wierzch talii; na pierwszym poziomie drugi raz tylko jedna karta
{ const s = gra(stan('C7 T3', {}, { zd: t('T11') }), 'C7u', 'C7u', 'T3u'); assert.ok(!G.ruchy(s).some(x => x.j)); gra(s, { u: k('T11') }); assert.equal(s.T.at(-1), k('T11')); assert.equal(s.u, 0); }
{ const s = gra(stan('C7', {}, { zd: t('P7') }), 'C7u', { u: k('P7'), d: 'zbroja2' }); assert.deepEqual([s.arm, s.T], [k('P7'), t('P5')]); }
// puste pole: 1 ruchu i rana; bez ran w talii ostatnia tura dnia i już bez rany
{ const s = gra(stan('H4', { '1_0': 'T3' }), 'H4r'); s.pola['1_0'].k = []; gra(s, { p: '1_0' }); assert.deepEqual([s.r, s.reka.length], [7, 1]); s.W = []; gra(s, { p: '0_0' }); assert.ok(s.zm && s.reka.length === 1); }
// miasto: wejście za 25 zabiera resztę ruchu; nadwyżka ataku przechodzi na drugiego; obaj biją naraz
{ const s = gra(stan('H11 T12 P10', { '1_0': 'C13 H9' }, { miast: 2, wm: t('H9') }), 'H11r', { p: '1_0' }); assert.equal(s.r, 0); gra(s, 'T12a', 'P10a'); assert.equal(s.zd.length, 1); assert.equal(s.a, 5); gra(s, 'P10a'); assert.ok(s.koniec && s.wygrana); }
// król: pierwsze miasto dostaje najniższą kartę wroga innego koloru, drugie najwyższą, epickie jeszcze najniższą
for (const [miasto, chce] of [['zwykle', 'P13 H12'], ['epickie', 'P13 H12 H9']]) { const s = stan('H4 T4', { '1_0': 'T3', '0_1': 'T5', '1_1': 'T6' }, { o: { ...o, miasto }, wr: t('P9 H10 H9 P12 H12'), L: t('P13 H13 H5'), wo: [], T: t('T3') }); s.pola['2_1'] = { k: [k('T7')], m: false }; s.pola['2_0'] = { k: [k('T8')], m: false }; s.L = t('T9 P13 H13'); s.poz = '1_1'; s.r = 9; G.graj(s, { p: '2_1' }); const M = Object.values(s.pola).filter(c => c.m).map(c => c.k); assert.deepEqual(M, [t('H13 P9'), t(chce)]); assert.equal(licznik(s), miasto === 'epickie' ? 2 : 3); }
// awans: wróg za wrogiem, aż będzie 20; szósta karta wroga kończy grę
{ const s = stan('T4', {}, { zd: t('T9 C9 H5') }); G.graj(s, 'koniec'); assert.equal(s.faza, 'awans'); gra(s, { l: k('T9') }, { l: k('C9') }); assert.equal(s.poziom, 1); gra(s, { l: k('H5') }); assert.deepEqual([s.poziom, s.faza], [2, 'odrzuc']); }
{ const s = stan('T4', { '1_0': 'T9', '0_1': 'P12' }, { wr: t('T5 T6 T7 T8 T10') }); G.graj(s, 'koniec'); G.graj(s, 'dzien'); assert.ok(s.koniec && !s.wygrana && s.wr.includes(k('P12'))); }
// noc: zabiera najwyższą, przy remisie najbliższą talii świata; bez odkrytych kart bierze wierzch świata, nie króla
{ const s = stan('T4', { '1_0': 'T9', '1_1': 'P12', '0_1': 'H12' }); G.graj(s, 'koniec'); G.graj(s, 'dzien'); assert.deepEqual(s.wr, t('H12')); assert.equal(s.dzien, 2); }
{ const s = stan('T4', {}, { L: t('T9 H13') }); G.graj(s, 'koniec'); G.graj(s, 'dzien'); assert.deepEqual([s.wr, s.L], [t('T9'), t('H13')]); }
// zwarty świat: luki znikają, najpierw w dół, potem w lewo, rycerz jedzie ze swoim polem
{ const s = stan('T4', { '0_1': 'T5', '1_0': 'T6', '1_1': 'T12', '2_1': 'T8', '2_2': 'T9' }, { o: { ...o, swiat: 'zwarty' }, L: [] }); s.poz = '2_2'; G.graj(s, 'koniec'); G.graj(s, 'dzien'); assert.deepEqual(Object.entries(s.pola).map(([p, c]) => p + c.k).sort(), ['0_0', '0_1' + k('T5'), '1_0' + k('T6'), '1_1' + k('T9'), '2_0' + k('T8')].sort()); assert.equal(s.poz, '1_1'); }
// poprawki: zbroja bije raz dziennie i do nocy nie chroni, na ♣ dalej trzeba ♣; stary zapis bez opcji i oryginał tego nie mają
const nw = { ...o, reguly: 'nowe' };
{ const s = stoi(stan('P4 T3', { '1_0': 'T9' }, { o: nw }), '1_0'); assert.equal(oslona(s), 5); gra(s, { z: 1 }, 'P4a'); assert.deepEqual([s.a, s.zd.length, oslona(s)], [9, 0, 0]); assert.ok(!maRuch(s, { z: 1 })); G.graj(s, 'koniec'); assert.equal(s.reka.length, 1 + 3, 'bez zbroi trzy rany'); G.graj(s, 'dzien'); assert.ok(!s.zu && s.pauza === 1); }
for (const x of [o, { ...o, reguly: 'oryginal' }]) { const s = stoi(stan('P4 C8', { '1_0': 'T9' }, { o: x, T: t('T3 T4'), zd: t('P11') }), '1_0'); assert.ok(!maRuch(s, { z: 1 }) && !maRuch(s, 'wymien')); gra(s, 'C8u'); assert.ok(!G.ruchy(s).some(y => y.u)); }
// nowa zbroja za połowę wartości (W♠ za 8, nie za 7), na talię dalej za całość; od razu gotowa do uderzenia
{ const s = stoi(stan('C8 C7', { '1_0': 'T9' }, { o: nw, zd: t('P11'), zu: true }), '1_0'); s.u = 7; assert.ok(!G.ruchy(s).some(y => y.u)); s.u = 8; assert.ok(!maRuch(s, { u: k('P11'), d: 'talia' })); gra(s, { u: k('P11'), d: 'zbroja' }, { z: 1 }); assert.deepEqual([s.arm, s.zd], [k('P11'), []]); }
// przegrupowanie: reszta ręki odrzucona, tyle samo z talii i rana; raz na turę, nie przy pustej talii ani pustej talii ran
{ const s = gra(stan('P4 P3 T3', {}, { o: nw, T: t('H3 H4 C3 C4') }), 'P4r', 'wymien'); assert.deepEqual([s.reka, s.D, s.T.length], [t('C4 C3 P2'), t('P3 T3'), 2]); assert.ok(!maRuch(s, 'wymien')); }
for (const x of [{ T: [] }, { T: t('T3'), W: [] }]) assert.ok(!maRuch(stan('P4', {}, { o: nw, ...x }), 'wymien'));
// zegary: przy siedmiu ranach jeszcze 2-3 tury, zapowiedź nocy zgadza się z tym, co wróg zabierze
{ const s = stan('T4', { '1_0': 'T9', '1_1': 'P12' }, { W: t('* H1 H2 P1 P2 T1 T2') }); assert.deepEqual(turDzis(s), [2, 3]); s.W = t('H1 H2'); assert.deepEqual(turDzis(s), [1, 1]); const x = s.pola[zabierze(s)].k[0]; G.graj(s, 'koniec'); G.graj(s, 'dzien'); assert.deepEqual(s.wr, [x]); }
// ciosy na koniec tury też opróżniają talię ran; zapowiedź „po tej turze noc” sprawdza się w losowych partiach
{ const s = stoi(stan('T4', { '1_0': 'P10' }, { W: t('H1') }), '1_0'); assert.deepEqual(turDzis(s), [0, 0]); s.W = t('H1 H2'); assert.deepEqual(turDzis(s), [1, 1]); }
{ let noce = 0, dalej = 0; for (let z = 0; z < 120; z++) { const l = los(z + 900), s = G.rozdaj({ o: { ...nw, trud: 'latwy' } }, l); let n = 0; while (!s.koniec && n++ < 2000) { const L = G.ruchy(s), x = L[Math.floor(l() * L.length)]; if (x === 'koniec') { const [a, b] = turDzis(s), d = s.dzien; assert.ok(a <= b); G.graj(s, x); if (s.faza === 'awans') G.graj(s, 'bez'); if (b === 0) { noce++; assert.ok(s.dzien > d || s.koniec, 'zapowiedziana noc nie zapadła'); } else { dalej++; assert.ok(s.dzien === d, 'noc bez zapowiedzi'); } } else G.graj(s, x); } } assert.ok(noce > 50 && dalej > 50); }
// całe losowe partie: karty się zgadzają, losowanie zostawia znane karty na wierzchu talii i królów na dole świata
for (let z = 0; z < 200; z++) { const l = los(z), s = G.rozdaj({ o: { trud: ['zwykly', 'latwy', 'zaaw', 'szybki'][z % 4], miasto: z % 2 ? 'epickie' : 'zwykle', swiat: z % 3 ? 'zwarty' : 'staly', reguly: z % 5 ? 'nowe' : 'oryginal' } }, l); let n = 0; while (!s.koniec) { assert.ok(n++ < 3000); const L = G.ruchy(s); assert.ok(L.length); if (n % 9 === 0) { const d = G.losuj(s, 0, l); assert.equal(new Set(G.karty(d)).size, 54); assert.deepEqual(d.zn ? d.T.slice(-d.zn) : [], s.zn ? s.T.slice(-s.zn) : []); assert.ok(d.L.slice(7).every(x => R(x) !== 13)); assert.deepEqual(kop(s), JSON.parse(JSON.stringify(s))); } G.graj(s, L[Math.floor(l() * L.length)]); assert.equal(new Set(G.karty(s)).size, 54); } }
assert.equal(S(k('P7')), 3); console.log('kni54ts: zasady OK');
