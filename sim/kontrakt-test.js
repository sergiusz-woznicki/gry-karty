// Wybor kontraktu z koszulek partnera (rozklad + liczba kropek) vs przy odkrytym partnerze.
// node kontrakt-test.js N
const D = require('./dd4.js'), B = require('./brydz-nauka.js'); const { pc } = D;
const R = D.rng(5); const N = +process.argv[2] || 20000;
const lvl = (pts, st) => pts >= 37 ? 'W' : pts >= 33 ? 'S' : pts >= (st >= 2 && st < 4 ? 25 : st === 4 ? 25 : 28) ? 'G' : 'C';
const dots = (h, t) => { let n = 0; for (let s = 0; s < 4; s++) for (let r = t; r < 13; r++) if (h[s] >> r & 1) n++; return n; };
for (const [nm, t, per] of [['kropka od 9', 7, 40 / 24], ['kropka od 10', 8, 40 / 20], ['kropka od J', 9, 2.5], ['kropka od Q', 10, 3]]) {
  let same = 0, sameL = 0, err = 0, side = 0, n = 0, big = 0;
  const R2 = D.rng(5);
  for (let i = 0; i < N; i++) {
    const H = D.deal(R2); const s = B.hcp(H[2]), nn = B.hcp(H[0]); const est = s + dots(H[0], t) * per;
    const real = s + nn; if (real === 20) continue; n++;
    if ((real > 20) === (est > 20)) side++;
    if (real < 20) continue;
    const st = B.strain(H[2], H[0]);
    if (lvl(real, st) === lvl(Math.round(est), st)) sameL++;
    err += Math.abs(est - real); if (Math.abs(est - real) >= 4) big++;
  }
  console.log(nm.padEnd(14), 'czyja strona gra: ', (100 * side / n).toFixed(0) + '%', ' poziom (czesciowka/dograna/szlem) zgodny:', (100 * sameL / (n / 2)).toFixed(0) + '%', ' blad punktow N sr.', (err / (n / 2)).toFixed(1), ' blad 4+:', (100 * big / (n / 2)).toFixed(0) + '%');
}
