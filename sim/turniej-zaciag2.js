// Turniej losowych strategii Zaciągu 2: czy jest umiejętność (najlepsze vs losowy) i czy wiele dróg (różne najlepsze).
const { gra, DEF, E } = require('./zaciag2.js'); E.setSeed(11);
const o = { ...DEF, ...(process.argv[2] ? JSON.parse(process.argv[2]) : {}) }, NS = +(process.argv[3] || 30), NG = +(process.argv[4] || 60);
const S = []; for (let i = 0; i < NS; i++) S.push({ w: [0, 1, 2, 3].map(() => Math.floor(E.rnd() * 4)), hb: [.3, .6, 1][Math.floor(E.rnd() * 3)], bmin: [1, 3, 5][Math.floor(E.rnd() * 3)], ab: [-1, 0, 2][Math.floor(E.rnd() * 3)] });
const pkt = S.map(() => 0), st = { buy: [0, 0, 0, 0], fig: 0, bud: 0, burz: 0, heal: 0, dmg: 0, prod: 0, zl: 0, trash: 0 }; let T = 0, G = 0, kon = {};
for (let a = 0; a < NS; a++) for (let b = a + 1; b < NS; b++) for (let n = 0; n < NG; n++) { const z = n & 1, r = gra(z ? [S[b], S[a]] : [S[a], S[b]], o, st); G++; T += r.t; kon[r.koniec] = (kon[r.koniec] || 0) + 1; if (r.w >= 0) { const wi = (r.w === 0) !== !!z ? a : b; pkt[wi]++; } else { pkt[a] += .5; pkt[b] += .5; } }
const ord = S.map((s, i) => [pkt[i] / (NG * (NS - 1)), s]).sort((x, y) => y[0] - x[0]);
const opis = s => `w ${s.w.join('')} hb ${s.hb} bmin ${s.bmin} ab ${s.ab}`;
console.log(JSON.stringify(o), `tur/gracza ${(T / G / 2).toFixed(1)}`, Object.entries(kon).map(([k, v]) => k + ' ' + (100 * v / G).toFixed(0) + '%').join(', '));
for (const [p, s] of ord.slice(0, 6)) console.log((100 * p).toFixed(0) + '%', opis(s)); console.log('...'); for (const [p, s] of ord.slice(-3)) console.log((100 * p).toFixed(0) + '%', opis(s));
// najlepszy vs losowy
let wr = 0; for (let n = 0; n < 1000; n++) { const z = n & 1, r = gra(z ? ['r', ord[0][1]] : [ord[0][1], 'r'], o, st); if (r.w === (z ? 1 : 0)) wr++; } console.log('najlepszy vs losowy', (wr / 10).toFixed(0) + '%');
if (st.tury) console.log('rynek: tur bez ♠', (100 * (st.bezPik || 0) / st.tury).toFixed(0) + '%, bez figury i liczby 7+', (100 * (st.blotki || 0) / st.tury).toFixed(0) + '%, bez zakupu', (100 * (st.bezKupna || 0) / st.tury).toFixed(0) + '%, kolorów', (st.kolory / st.tury).toFixed(1));
{ const t1 = ord[0][1]; let r1 = 0; for (let n = 0; n < 1000; n++) if (gra([t1, t1], o, st).w < 0) r1++; console.log('lustro: remisy', (r1 / 10).toFixed(0) + '%'); }
