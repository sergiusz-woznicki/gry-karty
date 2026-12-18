// Pamiętniki Tatusia: rozdanie, cel z tabeli i słuchacz, opowieść (±1 albo kolor), notes daje dobieranie, udana (końce do notesu albo na strony) i nieudana (słuchacz zasypia,
// karta wydarzenia odpada), moce słuchaczy, przyjaciele, koniec rozdziału, kampania z powtórką; bot nie zna cudzej ręki; wygrane blisko symulatora (75 63 75 59)
import assert from 'node:assert/strict'; import G, { rada } from '../spec/mumin/pamietnik.js'; import { K } from '../wspolne/karty.js'; import { los } from '../wspolne/los.js'; import { nowyMecz, zamknij } from '../wspolne/stol.js';
const [T, D, H, P] = [0, 1, 2, 3], J = JSON.stringify, mecz = (r = 1, z = 'jeden') => nowyMecz(G, { start: String(r), zakres: z }, 1);
const nowa = (r = 1, z = 1) => G.rozdaj(mecz(r), los(z)), ma = (s, x) => G.ruchy(s).some(y => J(y) === J(x));
// ustawia wydarzenie: karta c (i słuchacz), ręce, notes; reszta liczb w talii opowieści, słuchacze poza wydarzeniem w talii wydarzeń
const uloz = (r, x) => { const s = nowa(r); const wsz = G.karty(s), uz = new Set([x.c, ...(x.fig ? [x.fig] : []), ...x.rece.flat(), ...(x.notes || []), ...(x.sluch || [])]);
  const wolne = wsz.filter(k => !uz.has(k)); s.rece = x.rece.map(h => h.slice()); s.notes = (x.notes || []).slice(); s.sluch = (x.sluch || []).slice(); s.odrz = []; s.strony = []; s.spia = []; s.poza = [];
  s.wyd = wolne.filter(k => (k & 15) > 10 || x.wyd?.includes(k)); s.talia = wolne.filter(k => !s.wyd.includes(k));
  const fb = s.fb, T0 = Math.ceil((x.c & 15) / 3) + (x.fig ? fb : 0); s.zd2 = { c: x.c, fig: x.fig || null, T: T0, lan: [x.c], moje: [], pas: 0, tat: s.sluch.some(k => (k & 15) === 11), mum: s.sluch.some(k => (k & 15) === 13), miN: 0, miOk: s.sluch.some(k => (k & 15) === 14), konce: null };
  Object.assign(s, { tura: 0, start: 0, faza: 'opowiesc', ...(x.s || {}) }); return s; };
// rozdanie: notes 6, ręce 4, talia opowieści 2, wydarzenia 20 + 4 słuchacze (bez pierwszego wydarzenia); cele i strony z rozdziału
for (const [r, fb, bal, sm, jk] of [[1, 1, 12, 3, ''], [2, 2, 14, 3, 'r'], [3, 3, 14, 3, 'w'], [4, 2, 14, 2, 'rw']]) { const s = nowa(r); assert.equal(s.notes.length, 6); assert.deepEqual(s.rece.map(h => h.length), [4, 4]); assert.equal(s.talia.length, 2);
  assert.deepEqual([s.fb, s.bal, s.sm, Object.keys(s.J).join('')], [fb, bal, sm, jk]); assert.equal(new Set(G.karty(s)).size, 40); assert.equal(G.karty(s).length, 40); }
// cel: 2-3 jedna, 4-6 dwie, 7-9 trzy, 10 cztery; słuchacz +2
for (const [r, t] of [[2, 1], [3, 1], [4, 2], [6, 2], [7, 3], [9, 3], [10, 4]]) assert.equal(uloz(2, { c: K(D, r), rece: [[], []] }).zd2.T, t);
assert.equal(uloz(2, { c: K(D, 5), fig: K(T, 13), rece: [[], []] }).zd2.T, 4);
// opowieść: ±1 albo ten sam kolor, na zmianę; oboje pasują: koniec; notes: dobierz tyle, ile kart tej rangi w notesie (najwyżej dwie)
{ const s = uloz(2, { c: K(D, 5), rece: [[K(H, 6), K(D, 9), K(P, 8)], [K(T, 7), K(H, 2)]], notes: [K(T, 6), K(P, 6), K(D, 6)] });
  assert.ok(ma(s, { k: K(H, 6) }) && ma(s, { k: K(D, 9) }) && !ma(s, { k: K(P, 8) })); G.graj(s, { k: K(H, 6) }); assert.equal(s.rece[0].length, 4, 'notes: dwie szóstki (najwyżej dwie)'); assert.equal(s.tura, 1);
  assert.ok(ma(s, { k: K(T, 7) }) && ma(s, { k: K(H, 2) }), 'kier jak ostatnia'); G.graj(s, { k: K(T, 7) }); G.graj(s, 'pas'); assert.ok(!s.koniec && s.faza === 'opowiesc'); G.graj(s, 'pas');
  assert.equal(s.faza, 'konce'); assert.deepEqual(s.zd2.konce, [K(H, 6), K(T, 7)]); G.graj(s, { k: K(H, 6), gdzie: 's' }); G.graj(s, { k: K(T, 7), gdzie: 'n' }); assert.ok(s.strony.includes(K(H, 6)) && s.notes.includes(K(T, 7)));
  assert.ok(s.odrz.includes(K(D, 5)), 'karta wydarzenia na odrzucone'); assert.equal(s.start, 1, 'następne zaczyna druga osoba'); }
// nieudana ze słuchaczem: zasypia, karta wydarzenia odpada; trzech śpiących: przegrana
{ const s = uloz(2, { c: K(D, 5), fig: K(T, 12), rece: [[K(H, 6)], [K(T, 2)]] }); s.spia = [K(T, 11), K(T, 14)]; s.wyd = s.wyd.filter(k => !s.spia.includes(k)); G.graj(s, { k: K(H, 6) }); G.graj(s, 'pas'); G.graj(s, 'pas');
  assert.ok(s.koniec && !s.wygrana); assert.ok(s.poza.includes(K(D, 5))); assert.equal(s.spia.length, 3); }
// udana ze słuchaczem: zostaje; Tatuś o 2, Muminek bez warunku, Mała Mi wymiana, Panna Migotka pod spód
{ const s = uloz(2, { c: K(D, 5), rece: [[K(H, 8), K(P, 10)], [K(T, 2)]], sluch: [K(T, 11), K(T, 13)] }); s.zd2.T = 2;
  assert.ok(!ma(s, { k: K(H, 8) }) && !ma(s, { k: K(H, 8), tat: 1 }) && ma(s, { k: K(H, 8), mum: 1 }));
  G.graj(s, 'pas'); G.graj(s, { k: K(T, 2), mum: 1 }); assert.ok(!s.zd2.mum); }
{ const s = uloz(2, { c: K(D, 5), rece: [[K(H, 7), K(P, 10)], [K(T, 2)]], sluch: [K(T, 11)] }); assert.ok(ma(s, { k: K(H, 7), tat: 1 })); G.graj(s, { k: K(H, 7), tat: 1 }); assert.ok(!s.zd2.tat); }
{ const s = uloz(2, { c: K(D, 5), rece: [[K(H, 10), K(P, 10), K(H, 5)], [K(T, 2)]], sluch: [K(T, 14)] }); G.graj(s, { k: K(H, 10), mi: 1 }); G.graj(s, { k: K(P, 10), mi: 1 }); assert.equal(s.rece[0].length, 1);
  G.graj(s, { k: K(H, 5) }); assert.equal(s.rece[0].length, 2, 'Mała Mi: dobrane tyle, ile odrzucone'); }
{ const s = uloz(2, { c: K(D, 9), fig: K(T, 13), rece: [[K(H, 8)], [K(T, 2)]], sluch: [K(T, 12)], wyd: [K(H, 3)] }); assert.ok(G.ruchy(s).includes('migotka')); G.graj(s, 'migotka');
  assert.ok(s.wyd.includes(K(D, 9)) && G.zdarzenia(s).some(t => /Panna Migotka/.test(t))); assert.ok(!G.ruchy(s).includes('migotka'), 'nie dwa razy z rzędu'); }
// Ryjek: przy słuchaczu pasująca karta z odrzuconych; Włóczykij: słuchaczowi zabrakło najwyżej dwóch
{ const s = uloz(4, { c: K(D, 2), fig: K(T, 13), rece: [[K(P, 10)], [K(T, 9)]] }); s.odrz = [K(D, 8)]; assert.ok(!ma(s, { ryj: K(H, 4) })); G.graj(s, { ryj: K(D, 8) }); assert.ok(s.rece[0].includes(K(D, 8))); assert.ok(!s.J.r);
  G.graj(s, { k: K(D, 8) }); G.graj(s, 'pas'); G.graj(s, 'pas'); assert.equal(s.faza, 'konce', 'Włóczykij: 1 z 3 wystarczy'); assert.ok(!s.J.w); }
// koniec talii wydarzeń: strony decydują
{ const s = uloz(1, { c: K(D, 3), rece: [[K(D, 4)], [K(T, 9)]] }); s.wyd = s.wyd.filter(k => (k & 15) > 10); s.strony = Array.from({ length: 11 }, (_, i) => s.talia[i]); s.talia = s.talia.slice(11);
  G.graj(s, { k: K(D, 4) }); G.graj(s, 'pas'); G.graj(s, 'pas'); G.graj(s, { k: K(D, 4), gdzie: 's' }); assert.ok(s.koniec && s.wygrana, '12 stron'); }
// kampania: przegrany raz powtórzony
{ const m = mecz(1, 'kampania'), wyn = ok => { const s = G.rozdaj(m, los(m.nr + 3)); Object.assign(s, { koniec: true, wygrana: ok }); zamknij(G, m, s); };
  wyn(false); assert.deepEqual([m.roz, m.proba], [1, 1]); wyn(false); assert.equal(m.roz, 2); wyn(true); wyn(true); assert.equal(G.koniecMeczu(m), null); wyn(true); const k = G.koniecMeczu(m); assert.ok(k.wygrana && /3 z 4.*Muminek chce/.test(k.tekst), k.tekst); }
// bot zna tylko swoją rękę
for (let z = 1; z <= 20; z++) { const s = nowa(1 + z % 4, z); for (let i = 0; i < 4 + z && !s.koniec; i++) G.graj(s, rada(s)); if (s.koniec) continue;
  for (let j = 0; j < 3; j++) assert.equal(J(rada(G.losuj(s, s.tura, los(z * 31 + j)))), J(rada(s)), 'rada zależy od cudzych kart'); }
// bot za oboje: wygrane blisko symulatora, rodzaje ruchów zachodzą
const N = +process.env.NW || 300, CEL = [75, 63, 75, 59], rodz = new Set(), rodzaj = x => typeof x === 'string' ? x : x.gdzie ? 'k' + x.gdzie : x.mi ? 'mi' : x.tat ? 'tat' : x.mum ? 'mum' : x.ryj !== undefined ? 'ryj' : 'k';
for (let r = 1; r <= 4; r++) { let w = 0; for (let z = 0; z < N; z++) { const s = nowa(r, 6000 + z); let n = 0; while (!s.koniec) { const x = rada(s); rodz.add(rodzaj(x)); G.graj(s, x); assert.ok(n++ < 3000); } assert.equal(G.karty(s).length, 40); if (s.wygrana) w++; }
  const pr = 100 * w / N; assert.ok(Math.abs(pr - CEL[r - 1]) < 11, `rozdział ${r}: ${pr}% zamiast ok. ${CEL[r - 1]}%`); if (!process.env.TEST) console.log(`  pamiętnik rozdział ${r}: ${pr.toFixed(0)}% (symulator ${CEL[r - 1]}%)`); }
for (const x of ['k', 'pas', 'ks', 'kn', 'mi', 'tat', 'mum', 'migotka', 'ryj']) assert.ok(rodz.has(x), 'nigdy: ' + x);
