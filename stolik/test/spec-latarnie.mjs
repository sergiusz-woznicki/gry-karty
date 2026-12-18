// Latarnie: przykłady z zasad (siła koloru, spiżarnia, latarnia, mgła, postacie, przyjaciele, Buka), kampania, bot nie zna kolejności talii; wygrane bota blisko symulatora
import assert from 'node:assert/strict'; import G, { rada, sila } from '../spec/mumin/latarnie.js'; import { K, DRUGA } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz, zamknij } from '../wspolne/stol.js';
const [T, D, H, P] = [0, 1, 2, 3], J = JSON.stringify, mecz = (x = {}) => nowyMecz(G, { gracze: '2', kampania: '7', ...x }, 1);
const nowa = (x = {}, z = 1) => G.rozdaj(mecz(x), los(z));
const reka = (s, h, x = {}) => { const g = s.g[s.tura]; g.talia.push(...s.reka); s.reka = []; for (const k of h) { const i = g.talia.indexOf(k); if (i >= 0) g.talia.splice(i, 1); else { const j = s.mtalia.indexOf(k); if (j >= 0) s.mtalia.splice(j, 1); else { const r = s.rynek.indexOf(k); if (r >= 0) s.rynek.splice(r, 1); } } s.reka.push(k); } Object.assign(s, { faza: 'zloto', dzialy: [...h.filter(k => (k & 15) > 10)], ...x }); };
// przygotowanie: talie po 8 kart, wyspa 5, talia Buki 88 - 5, chłód wg liczby osób i nocy, ręka 5 + premie
{ const s = nowa(); assert.equal(s.rynek.length, 5); assert.equal(s.mtalia.length, 83); assert.equal(s.chlod, 60); assert.equal(s.cieplo, 30); assert.ok(s.rynek.every(k => (k & 15) >= 3 && (k & 15) <= 6), 'na wierzchu 3-6');
  assert.equal(new Set(G.karty(s)).size, 88 + 16); assert.ok(s.reka.length >= 5); }
{ const m = mecz({ gracze: 'solo' }); m.i = 6; const s = G.rozdaj(m, los(2)); assert.equal(s.chlod, 75 + 24); assert.deepEqual(Object.keys(s.J), ['w', 'r', 'h', 'b']); }
{ const s = nowa(); assert.deepEqual(s.J, {}); const m = mecz(); m.i = 2; assert.deepEqual(Object.keys(G.rozdaj(m, los(3)).J), ['w', 'r']); }
// siła: ♥ 1, 2, D, K = (2 + 1) * 2 = 6; same figury 1
assert.deepEqual(sila([K(H, 1), K(H, 2), K(H, 12), K(H, 13)]), [0, 0, 6, 0]); assert.equal(sila([K(P, 12)])[3], 1);
// spiżarnia: ♦ + zamienione kolory po 1 za kartę; latarnia: najwyższa ♣ 3+, wyższa od stojącej
{ const s = nowa(); reka(s, [K(D, 2), K(T, 5), K(T, 1), K(H, 1), K(H, 2)]); s.cieplo = 25; G.graj(s, 'z4'); assert.equal(s.zloto, 4); assert.equal(s.g[0].pal, K(T, 5)); assert.equal(s.cieplo, 25); assert.equal(s.faza, 'kupno'); }
{ const s = nowa(); s.g[0].pal = K(T, 6); reka(s, [K(T, 5), K(H, 1)]); G.graj(s, 'z0'); assert.equal(s.g[0].pal, K(T, 6), 'niższa nie zastępuje'); }
// ciepło do 30; światło i mgła: silniejsze rozwiewa (nadwyżka), słabsze nic; Mała Mi przez mgłę, mgła zostaje
{ const s = nowa(); s.cieplo = 28; reka(s, [K(H, 5)]); G.graj(s, 'z0'); assert.equal(s.cieplo, 30); }
{ const s = nowa(); s.mgla = 4; reka(s, [K(P, 6), K(P, 1)]); G.graj(s, 'z0'); assert.equal(s.chlod, 60 - 3); assert.equal(s.mgla, 0); }
{ const s = nowa(); s.mgla = 7; reka(s, [K(P, 6), K(P, 1)]); G.graj(s, 'z0'); assert.equal(s.chlod, 60); assert.equal(s.mgla, 7, 'słabsze: nic'); }
{ const s = nowa(); s.mgla = 7; reka(s, [K(P, 6), K(D, 11)], { mi: true }); G.graj(s, 'z0'); assert.equal(s.chlod, 60 - 6); assert.equal(s.mgla, 7, 'Mała Mi: mgła zostaje'); }
{ const s = nowa(); s.chlod = 5; reka(s, [K(P, 5)]); G.graj(s, 'z0'); assert.ok(s.koniec && s.wygrana, 'chłód 0: Buka tańczy'); }
// postacie po dobraniu: Muminek dobiera, Mała Mi, Migotka (pod spód), Tatuś (roślinna, karta ze zużytych)
{ const s = nowa({ gracze: 'solo' }), g = s.g[0]; g.talia = [K(D, 1), K(H, 13), K(P, 12), K(T, 11), K(H, 2), K(H, 1)]; g.zuz = []; s.mtalia.push(K(P, 10), K(H, 9));
  Object.assign(s, { faza: 'wyrzuc', zostaje: [], kupione: [], reka: [] }); s.J.w = 1; G.graj(s, 'wloczykij'); G.graj(s, 'nie');
  assert.equal(s.mtalia.at(-1), K(H, 9), 'Włóczykij: Buka nie odkrywa'); assert.equal(s.reka.length, 6, '5 + Muminek'); assert.ok(s.mi); assert.equal(s.mig, 1); assert.equal(s.faza, 'zloto');
  G.graj(s, 'z0'); G.graj(s, 'koniec'); G.graj(s, 'nie'); assert.equal(s.faza, 'migotka', 'Migotka patrzy przed Buką'); assert.deepEqual(G.ruchy(s), ['zostaw', 'spod']); const c = s.chlod;
  G.graj(s, 'spod'); assert.equal(s.mtalia[0], K(H, 9)); assert.equal(s.chlod, c, 'Buka odkryła ♠ 10 zamiast ♥ 9'); assert.ok(s.out.includes(K(P, 10))); }
{ const s = nowa(); s.tura = 1; const g = s.g[1]; g.talia = [K(T, 3) + DRUGA, K(T, 4) + DRUGA, K(T, 5) + DRUGA, K(T, 6) + DRUGA, K(D, 1) + DRUGA, K(H, 2) + DRUGA, K(P, 1) + DRUGA, K(T, 11) + DRUGA, K(H, 1) + DRUGA]; g.zuz = [K(P, 9), K(T, 2) + DRUGA]; s.reka = []; s.zd = [];
  s.g[0].talia.push(...s.reka); s.T = 0; s.tura = 0; Object.assign(s, { faza: 'wyrzuc', zostaje: [], kupione: [] }); s.mtalia.push(K(D, 3)); G.graj(s, 'nie');
  assert.equal(s.tura, 1); assert.equal(s.faza, 'tatus'); assert.ok(G.ruchy(s).includes(K(P, 9))); G.graj(s, K(P, 9)); assert.ok(s.reka.includes(K(P, 9))); assert.equal(s.faza, 'zloto'); }
// przyjaciele: Hatifnatowie +5, Bobek zdejmuje mgłę, Ryjek za darmo
{ const s = nowa(); s.J = { h: 1, b: 1, r: 1 }; s.mgla = 9; reka(s, [K(P, 4), K(D, 2)]); G.graj(s, 'hatif'); G.graj(s, 'bobek'); assert.equal(s.mgla, 0); G.graj(s, 'z0'); assert.equal(s.chlod, 60 - 9);
  const x = s.rynek[0]; G.graj(s, 'ryjek'); assert.deepEqual(G.ruchy(s), s.rynek); G.graj(s, x); assert.ok(s.kupione.includes(x)); assert.equal(s.zloto, 2); assert.ok(!G.ruchy(s).includes('ryjek')); }
// kupno: koszt = liczba, figura 6; wyspa uzupełniana; odesłanie na zawsze
{ const s = nowa(); reka(s, [K(D, 7), K(D, 1)]); s.rynek = [K(P, 13), K(H, 3), K(T, 4)]; G.graj(s, 'z0'); assert.equal(s.zloto, 8); G.graj(s, K(P, 13)); assert.equal(s.zloto, 2); assert.equal(s.rynek.length, 5);
  assert.ok(!G.ruchy(s).includes(K(T, 4))); G.graj(s, 'koniec'); assert.ok(G.ruchy(s).includes(K(D, 1))); s.mtalia.push(K(H, 4)); G.graj(s, K(D, 1)); assert.ok(s.out.includes(K(D, 1))); assert.equal(s.chlod, 64, 'Buka marznie'); }
// Buka: siada (minus latarnia, latarnia gaśnie), mgła wyższa, szron: najdroższa na wyspie
{ const s = nowa(); s.g[0].pal = K(T, 6); Object.assign(s, { faza: 'wyrzuc', zostaje: [], kupione: [] }); s.mtalia.push(K(P, 12)); G.graj(s, 'nie'); assert.equal(s.cieplo, 26); assert.equal(s.g[0].pal, null); assert.ok(s.g[0].zuz.includes(K(T, 6))); }
{ const s = nowa(); s.g[0].pal = K(T, 6); s.mgla = 5; Object.assign(s, { faza: 'wyrzuc', zostaje: [], kupione: [] }); s.mtalia.push(K(T, 3)); G.graj(s, 'nie'); assert.equal(s.mgla, 5); assert.equal(s.g[0].pal, K(T, 6), 'latarnia stoi, gdy Buka nie siada'); }
{ const s = nowa(); s.rynek = [K(H, 3), K(P, 11), K(T, 5), K(D, 4), K(H, 6)]; Object.assign(s, { faza: 'wyrzuc', zostaje: [], kupione: [] }); s.mtalia.push(K(D, 9)); G.graj(s, 'nie'); assert.ok(!s.rynek.includes(K(P, 11)) && s.out.includes(K(P, 11))); assert.equal(s.rynek.length, 5); }
{ const s = nowa(); s.cieplo = 3; Object.assign(s, { faza: 'wyrzuc', zostaje: [], kupione: [] }); s.mtalia.push(K(P, 9)); G.graj(s, 'nie'); assert.ok(s.koniec && !s.wygrana); }
{ const s = nowa(); s.mtalia = []; Object.assign(s, { faza: 'wyrzuc', zostaje: [], kupione: [] }); G.graj(s, 'nie'); assert.ok(s.koniec && !s.wygrana, 'koniec talii Buki'); }
// „wszystko działa” zawsze do wyboru
{ const s = nowa(); reka(s, [K(T, 2), K(H, 1), K(P, 1)]); assert.ok(G.ruchy(s).includes('z0')); }
// kampania: siedem nocy, przegrana nie kończy, wynik = ile razy zatańczyła; krócej: 1, 4, 7
{ const m = mecz(); for (const ok of [1, 0, 1, 1, 0, 1]) { const s = G.rozdaj(m, los(m.i + 9)); Object.assign(s, { koniec: true, wygrana: !!ok }); zamknij(G, m, s); } assert.equal(G.koniecMeczu(m), null);
  const s = G.rozdaj(m, los(40)); assert.equal(s.noc, 7); Object.assign(s, { koniec: true, wygrana: true }); zamknij(G, m, s); const k = G.koniecMeczu(m); assert.ok(/5 razy na 7: trawa/.test(k.tekst), k.tekst); }
{ const m = mecz({ kampania: '3' }); assert.deepEqual(m.noce, [1, 4, 7]); m.i = 1; assert.equal(G.rozdaj(m, los(1)).chlod, 72); }
// bot nie zna kolejności talii (poza tym, co pokazała Migotka)
for (let z = 1; z <= 30; z++) { const s = nowa({}, z); for (let i = 0; i < z * 3 && !s.koniec; i++) G.graj(s, rada(s)); if (s.koniec) continue; for (let j = 0; j < 3; j++) assert.equal(J(rada(G.losuj(s, s.tura, los(z * 7 + j)))), J(rada(s))); }
// bot za wszystkich: wygrane blisko symulatora; każdy rodzaj ruchu zachodzi
const N = +process.env.NW || 120, rodz = new Set();
for (const [gr, kamp, cel] of [['solo', '1', [68]], ['2', '1', [67]], ['2', '3', [67, 63, 60]]]) { const m0 = mecz({ gracze: gr, kampania: kamp }), w = m0.noce.map(() => 0);
  for (let i = 0; i < N; i++) { const m = nowyMecz(G, { gracze: gr, kampania: kamp }, i + 1); for (let j = 0; j < m.noce.length; j++) { const s = G.rozdaj(m, los(i * 100 + j + 5)); let k = 0;
      while (!s.koniec) { const r = rada(s); rodz.add(typeof r === 'number' ? s.faza : r[0] === 'z' && r !== 'zostaw' ? 'z' : r); G.graj(s, r); assert.ok(k++ < 5000); } assert.equal(new Set(G.karty(s)).size, G.zbior(s).length); if (s.wygrana) w[j]++; zamknij(G, m, s); } }
  const pr = w.map(x => 100 * x / N); pr.forEach((x, j) => assert.ok(Math.abs(x - cel[j]) < 15, `${gr} ${kamp} noc ${m0.noce[j]}: ${x}% zamiast ok. ${cel[j]}%`));
  if (!process.env.TEST) console.log(`  latarnie ${gr} noce ${m0.noce.join(',')}: ${pr.map(x => x.toFixed(0)).join(' / ')}% (symulator ${cel.join(' / ')})`); }
for (const x of ['z', 'kupno', 'koniec', 'wyrzuc', 'nie', 'tatus', 'spod', 'zostaw', 'ryjek', 'hatif', 'bobek']) assert.ok(rodz.has(x), 'nigdy: ' + x);
