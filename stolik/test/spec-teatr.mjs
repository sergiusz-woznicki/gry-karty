// Teatr: przykłady z zasad (akty, rekwizyt w lewie właściciela w jego akcie, klapa, trzecia ręka we dwoje, karta poza grą, dyrektor, Ryjek, szept, Włóczykij)
import assert from 'node:assert/strict'; import G from '../spec/mumin/teatr.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz } from '../wspolne/stol.js'; import { ROSLINY } from '../spec/talie.js';
const nowa = (osob, poziom = 2, z = 1, pomoc = 'tak', tryb = 'drabina') => { const m = nowyMecz(G, { osob: String(osob), tryb, pomoc }, 1); m.poziom = poziom; return G.rozdaj(m, los(z)); };
for (const [o, per, n, wyp] of [[2, 13, 3, 1], [3, 13, 3, 1], [4, 10, 4, 0], [5, 8, 5, 0]]) for (let z = 0; z < 20; z++) { const s = nowa(o, 3, z); assert.equal(s.n, n); assert.equal(s.ileLew, per); assert.equal(s.wyp.length, wyp); assert.ok(s.rece.every(r => r.length === per)); const dyr = s.rece.findIndex(r => r.includes(K(3, 11))); assert.equal(s.dow, dyr >= 0 ? dyr : 1); assert.equal(s.tura, s.dow); assert.equal(s.rek.length, Math.min(3, 8 - s.wyp.filter(k => ROSLINY[k]).length)); assert.ok(s.rek.every(x => ROSLINY[x.k] && !s.wyp.includes(x.k))); }
// rekwizyty po kolei w aktach I, II, III; dwa: II i III
assert.deepEqual(nowa(4, 5).rek.map(x => x.akt), [0, 1, 2, 0, 1]); assert.deepEqual(nowa(4, 2).rek.map(x => x.akt), [1, 2]);
// we dwoje trzecia ręka jest jawna, prowadzi ją gracz 0
let s = nowa(2); assert.equal(G.steruje(s, 2), 0); assert.equal(G.steruje(s, 1), 1); assert.ok(s.wie[0].filter(x => x.p === 2).length === 13 && s.wie[1].filter(x => x.p === 2).length === 13);
// rozdawanie: nikt nie bierze drugiego, póki ktoś nie ma żadnego
s = nowa(4, 5); const p0 = s.tura; G.graj(s, 'R0'); assert.equal(s.liczba[p0], 1); assert.equal(s.tura, (p0 + 1) % 4); G.graj(s, 'R1'); G.graj(s, 'R2'); G.graj(s, 'R3'); assert.equal(s.tura, p0, 'po rundzie znów dyrektor'); assert.equal(s.faza, 'rek'); G.graj(s, 'R4'); assert.notEqual(s.faza, 'rek');
// gotowe układy: rekwizyt w lewie właściciela w jego akcie = brawa; w cudzej = klapa; zły akt = klapa
const uloz = (rek, reki, osob = 4) => { s = nowa(osob, 2); s.rek = rek; s.rece = reki; s.n = reki.length; s.wie = reki.map(() => []); s.lewy = reki.map(() => 0); s.braki = reki.map(() => [0, 0, 0, 0, 0]); s.faza = 'gra'; s.tura = 0; s.dow = 0; s.liczba = reki.map(() => 0); s.ileLew = 10; s.lewa = []; s.wt = []; s.wc = []; s.zeszlo = []; return s; };
const lewa = (s, ...k) => k.forEach(x => G.graj(s, x));
uloz([{ k: K(1, 4), akt: 0, p: 0, st: 0 }, { k: K(2, 5), akt: 1, p: 1, st: 0 }], [[K(1, 4), K(2, 9), K(0, 2)], [K(1, 3), K(2, 5), K(0, 3)], [K(1, 2), K(2, 2), K(0, 4)], [K(1, 1), K(2, 3), K(0, 5)]]);
lewa(s, K(1, 4), K(1, 3), K(1, 2), K(1, 1)); assert.equal(s.wt[0], 0); assert.equal(s.rek[0].st, 1); assert.ok(!s.koniec); // 4♦ wzięte przez właściciela w akcie I
lewa(s, K(2, 9), K(2, 5), K(2, 2), K(2, 3)); assert.equal(s.wt[1], 0); assert.equal(s.rek[1].st, 2); assert.ok(s.koniec && !s.ok, 'piwonia padła w lewie nie swojego właściciela');
uloz([{ k: K(1, 4), akt: 1, p: 0, st: 0 }], [[K(1, 4), K(0, 2)], [K(1, 3), K(0, 3)], [K(1, 2), K(0, 4)], [K(1, 1), K(0, 5)]]); lewa(s, K(1, 4), K(1, 3), K(1, 2), K(1, 1)); assert.ok(s.koniec && !s.ok, 'zły akt');
uloz([{ k: K(1, 4), akt: 0, p: 0, st: 0 }], [[K(1, 4), K(0, 2)], [K(1, 3), K(0, 3)], [K(1, 2), K(0, 4)], [K(1, 1), K(0, 5)]]); lewa(s, K(1, 4), K(1, 3), K(1, 2), K(1, 1)); assert.ok(s.koniec && s.ok, 'brawa');
// Tatuś (walet) to atu: bierze lewę; J♠ najwyższy
uloz([{ k: K(1, 4), akt: 0, p: 2, st: 0 }], [[K(1, 4), K(0, 2)], [K(1, 3), K(0, 3)], [K(1, 11), K(0, 4)], [K(3, 11), K(0, 5)]]); lewa(s, K(1, 4), K(1, 3), K(1, 11), K(3, 11)); assert.equal(s.wt[0], 3); assert.ok(s.koniec && !s.ok);
// Ryjek: zamiana właścicieli albo aktów, raz na wieczór; szept: karta odkryta dla wszystkich
s = nowa(4, 3, 3); for (let i = 0; i < 3; i++) G.graj(s, G.ruchy(s)[0]); assert.equal(s.faza, 'ryjek'); const ry = G.ruchy(s).find(r => r.a === 'ryjek' && r.c === 'a'), a0 = s.rek[ry.i].akt, a1 = s.rek[ry.j].akt; G.graj(s, ry); assert.equal(s.rek[ry.i].akt, a1); assert.equal(s.rek[ry.j].akt, a0); assert.equal(s.ry, 1); assert.equal(s.faza, 'szept');
const pp = s.tura, kk = G.ruchy(s).find(x => typeof x === 'number'); G.graj(s, kk); assert.ok(s.wie.every((w, q) => q === pp || w.some(x => x.p === pp && x.k === kk))); assert.notEqual(s.tura, pp);
for (let i = 0; i < 3; i++) G.graj(s, 'bez szeptu'); assert.equal(s.faza, 'gra'); assert.equal(s.tura, s.dow);
const m2 = nowyMecz(G, { osob: '4', tryb: 'drabina', pomoc: 'tak' }, 1); m2.ry = 1; assert.equal(G.rozdaj(m2, los(3)).ryUz, 1); m2.poziom = 3; let q = G.rozdaj(m2, los(3)); for (let i = 0; i < 3; i++) G.graj(q, G.ruchy(q)[0]); assert.equal(q.faza, 'szept', 'Ryjek zużyty: bez fazy');
// Włóczykij: na początku II albo III aktu, raz na wieczór, odkrywa ręce
s = nowa(4, 2, 5); while (s.faza !== 'gra') G.graj(s, G.ruchy(s)[0]); assert.ok(!G.ruchy(s).includes('rozmowa')); let n = 0; while (s.wt.length < 3 && !s.koniec) { const L = G.ruchy(s).filter(x => typeof x === 'number'); G.graj(s, L[0]); n++; }
if (!s.koniec) { assert.ok(G.ruchy(s).includes('rozmowa')); G.graj(s, 'rozmowa'); assert.equal(s.wl, 1); assert.ok(s.wie[0].filter(x => x.p === 1).length === s.rece[1].length); assert.ok(!G.ruchy(s).includes('rozmowa')); }
// bez pomocy: ani szeptu, ani Ryjka, ani rozmowy
s = nowa(4, 3, 3, 'nie'); while (s.faza === 'rek') G.graj(s, G.ruchy(s)[0]); assert.equal(s.faza, 'gra');
// liczniki w partiach botów: szept, Ryjek, Włóczykij, klapa i brawa zachodzą
const lic = { szept: 0, szeptPoLewie: 0, szeptTeraz: 0, zapowiedz: 0, jednakNie: 0, ryjek: 0, rozmowa: 0, brawa: 0, klapa: 0, wypRoslina: 0 }; for (let z = 0; z < 120; z++) { const t = nowa([2, 3, 4, 5][z % 4], 2 + z % 3, z), r = los(z + 9); if (t.wyp.some(k => ROSLINY[k])) lic.wypRoslina++; while (!t.koniec) { const L = G.ruchy(t), x = G.szybki(t, L, r); if (t.faza === 'szept' && typeof x === 'number') lic.szept++; if (typeof x === 'object') lic.ryjek++; if (x === 'szept') lic.szeptTeraz++; if (x === 'szept po lewie') lic.zapowiedz++; if (x === 'rozmowa') lic.rozmowa++; G.graj(t, x); } lic.szeptPoLewie += t.szPo1; lic[t.ok ? 'brawa' : 'klapa']++; }
{ const c = nowa(4, 3, 8); while (c.faza === 'rek') G.graj(c, G.ruchy(c)[0]); if (c.faza === 'ryjek') G.graj(c, 'bez Ryjka'); while (c.faza === 'szept') G.graj(c, 'bez szeptu'); G.graj(c, 'szept'); assert.equal(c.faza, 'szept'); const t0 = c.tura; G.graj(c, 'bez szeptu'); assert.equal(c.faza, 'gra'); assert.equal(c.tura, t0); assert.ok(!c.szUz[t0], 'Jednak nie nie zużywa szeptu'); lic.jednakNie++; }
for (const [k, v] of Object.entries(lic)) assert.ok(v > 0, 'reguła nie zachodzi: ' + k); console.log('   teatr: liczniki', JSON.stringify(lic));
// szept między lewami: „Później” zostawia szept, zapowiedź w cudzym ruchu, „Szept teraz” przy wychodzeniu, raz na gracza, ręka jawna nie szepcze
{ let a = nowa(4, 3, 3); while (a.faza === 'rek') G.graj(a, G.ruchy(a)[0]); if (a.faza === 'ryjek') G.graj(a, 'bez Ryjka'); assert.equal(a.faza, 'szept'); assert.ok(G.etykieta(a, 'bez szeptu') === 'Później');
  for (let i = 0; i < 4; i++) G.graj(a, 'bez szeptu'); assert.equal(a.faza, 'gra'); assert.ok(a.szUz.every(x => !x));
  assert.ok(G.ruchy(a).includes('szept') && !G.ruchy(a).includes('szept po lewie'), 'wychodzący ma Szept teraz');
  const wyj = a.tura; G.graj(a, G.ruchy(a).find(x => typeof x === 'number')); const dr = a.tura; assert.ok(G.ruchy(a).includes('szept po lewie')); G.graj(a, 'szept po lewie'); assert.equal(a.zap[dr], 1); assert.equal(a.tura, dr); assert.ok(!G.ruchy(a).includes('szept po lewie'));
  while (!a.wt.length) G.graj(a, G.ruchy(a).find(x => typeof x === 'number')); assert.equal(a.faza, 'szept', 'po lewie wybór szeptu'); assert.equal(a.tura, dr); assert.ok(a.zap.every(x => !x)); assert.equal(G.etykieta(a, 'bez szeptu'), 'Jednak nie');
  const k = G.ruchy(a).find(x => typeof x === 'number'); G.graj(a, k); assert.equal(a.szUz[dr], 1); assert.equal(a.szPo1, 1); assert.equal(a.faza, 'gra'); assert.ok(a.wie.every((w, q) => q === dr || w.some(x => x.p === dr && x.k === k)));
  assert.ok(!G.ruchy(a).includes('szept') || a.tura !== dr, 'szept tylko raz');
  const b = nowa(2, 3, 4); while (b.faza === 'rek') G.graj(b, G.ruchy(b)[0]); if (b.faza === 'ryjek') G.graj(b, 'bez Ryjka'); while (b.faza === 'szept') { assert.notEqual(b.tura, 2, 'ręka jawna nie szepcze'); G.graj(b, 'bez szeptu'); } for (const r of G.ruchy(b)) assert.ok(r !== 'szept' || b.tura !== 2); }
