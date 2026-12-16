// Poker równoległy: ile daje dobra gra i jak mocno da się ją przechytrzyć. node sim/rownolegly.mjs [rozdań]
import { silnik, strategia, WAGA } from '../stolik/gry/rownolegly.js'; import { kategoria } from '../stolik/gry/rzedy.js'; import { R, S, talia } from '../stolik/wspolne/karty.js'; import { los, tasuj } from '../stolik/wspolne/los.js';
const N = +process.argv[2] || 40, r = los(1), cel = process.argv[3] || 'punkty';
const pary = (a, b) => a.reduce((d, x, i) => d + WAGA[i] * Math.sign(x - b[i]), 0);
// zachłanny: po kolei najmocniejszy możliwy pakiet z tego, co zostało; kolejność: najmocniejszy na końcu albo na początku
const zachlanny = (E, rosnaco = true) => { const v = E.PULA[0].v.slice().sort((a, b) => a - b); return rosnaco ? v : v.reverse(); };
const losuj = m => { let x = r(); for (const y of m) if ((x -= y.p) <= 0) return y; return m[0]; };
const st = {}, dod = (k, d) => { const x = st[k] ??= [0, 0, 0, 0]; x[0]++; x[1] += d; if (d > 0) x[2]++; if (d === 0) x[3]++; }; const kat = [0, 1, 2, 3, 4].map(() => Array(9).fill(0)); let wsp = 0, remisy = 0, pokazow = 0, ms = 0, podatnosc = 0, najw = 0;
for (let q = 0; q < N; q++) {
  const t = tasuj(talia(7), r).slice(7), t0 = performance.now(), m = strategia(t, { cel }); ms += performance.now() - t0; const E = silnik(t, r, cel);
  wsp += m.length; najw += m[0].p; podatnosc += E.odpowiedz(m, 12).w; for (const x of m) x.v.forEach((v, i) => { kat[i][Math.floor(v / 15 ** 5)] += x.p; });
  const z1 = zachlanny(E), z2 = zachlanny(E, false), pros = tasuj(zachlanny(E), r); // zachłanny w losowej kolejności
  const l = tasuj(t.slice(), r), lo = [0, 1, 2, 3, 4].map(i => E.moc(l.slice(i * 5, i * 5 + 5)));
  for (let i = 0; i < 20; i++) { const a = losuj(m), b = losuj(m); dod('mieszanka : zachłanny, mocne na końcu', pary(a.v, z1)); dod('mieszanka : zachłanny, mocne na początku', pary(a.v, z2)); dod('mieszanka : zachłanny, kolejność losowa', pary(a.v, pros)); dod('mieszanka : losowe pakiety', pary(a.v, lo)); dod('mieszanka : mieszanka', pary(a.v, b.v)); dod('losowa kolejność : mocne na końcu', pary(pros, z1)); a.v.forEach((v, k) => { pokazow++; if (v === b.v[k]) remisy++; }); }
}
for (const [k, [n, s, w, x]] of Object.entries(st)) console.log(k.padEnd(42), `wygrywa ${(100 * w / n).toFixed(0)}%, remis ${(100 * x / n).toFixed(0)}%, punkty ${(s / n).toFixed(1)}`);
console.log(`układów w mieszance ${(wsp / N).toFixed(1)}, najczęstszy ${(100 * najw / N).toFixed(0)}%, najlepsza odpowiedź zyskuje ${(podatnosc / N * (cel === 'punkty' ? 25 : 1)).toFixed(2)}, remis pokazu ${(100 * remisy / pokazow).toFixed(1)}%, liczenie ${(ms / N).toFixed(0)} ms`);
const NAZ = ['nic', 'para', '2 pary', 'trójka', 'strit', 'kolor', 'ful', 'czwórka', 'poker']; kat.forEach((x, i) => console.log(`pokaz ${i + 1} (${WAGA[i]} pkt):`, x.map((v, j) => [NAZ[j], Math.round(100 * v / N)]).filter(y => y[1]).map(y => y.join(' ') + '%').join(', ')));
