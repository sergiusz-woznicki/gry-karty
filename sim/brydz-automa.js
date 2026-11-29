// Brydz z automa (gry/brydz-nauka/brydz-z-automa.txt): cala gra, kontrakt z bilansu, rozgrywka/obrona przeciw automie, zapis.
// node brydz-automa.js N [seed]      env: EST=prosty|warunek (szacunek N), LV=tabela poziomow
const D = require('./dd4.js'), B = require('./brydz-nauka.js'); const { pc } = D; const { hcp, len, rot, playDeal } = B;
const DOT = 7; // kropka od 9
const dots = h => { let n = 0; for (let s = 0; s < 4; s++) for (let r = DOT; r < 13; r++) if (h[s] >> r & 1) n++; return n; };
const balanced = h => [0, 1, 2, 3].every(s => len(h, s) >= 2);
// miano z koszulek (dlugosci znane dokladnie)
function strainOf(a, b) {
  const fit = [0, 1, 2, 3].map(s => len(a, s) + len(b, s));
  if (fit[3] >= 8 || fit[2] >= 8) return fit[3] >= fit[2] ? 3 : 2;
  if (balanced(a) && balanced(b)) return 4;
  if (fit[1] >= 8 || fit[0] >= 8) return fit[1] >= fit[0] ? 1 : 0;
  return 4;
}
function levelOf(pts, st) {
  if (pts >= 37) return 7; if (pts >= 33) return 6;
  if (st === 4) return pts >= 25 ? 3 : pts >= 23 ? 2 : 1;
  if (st >= 2) return pts >= 25 ? 4 : pts >= 23 ? 3 : 2;
  return pts >= 29 ? 5 : pts >= 23 ? 3 : 2;
}
function score(level, st, tricks, vul) {
  const need = level + 6;
  if (tricks < need) return -(need - tricks) * (vul ? 100 : 50);
  const per = st >= 2 && st < 4 ? 30 : st === 4 ? 30 : 20; const first = st === 4 ? 40 : per;
  const cp = first + per * (level - 1); let sc = cp + per * (tricks - need);
  sc += cp >= 100 ? (vul ? 500 : 300) : 50;
  if (level === 6) sc += vul ? 750 : 500; if (level === 7) sc += vul ? 1500 : 1000;
  return sc;
}
const N = +process.argv[2] || 100, seed = +process.argv[3] || 3; const R = D.rng(seed);
const est = process.env.EST || 'prosty';
const acc = { my: 0, oni: 0, redeal: 0 }; const cat = {}; const tot = { mocny: [], prosty: [] }; let series = { mocny: 0, prosty: 0 };
const addCat = (k, made) => { cat[k] = cat[k] || [0, 0]; cat[k][0]++; cat[k][1] += made; };
let board = 0;
for (let i = 0; i < N; i++) {
  const H = D.deal(R);
  const s = hcp(H[2]), dn = dots(H[0]);
  const nEst = est === 'prosty' ? Math.round(dn * 5 / 3) : Math.round(dn * (40 - s) / Math.max(1, 24 - dots(H[2])));
  const ours = s + nEst;
  if (ours === 20) { acc.redeal++; continue; }
  const vulNS = [0, 1, 0, 1][board % 4], vulEW = [0, 0, 1, 1][board % 4]; board++;
  const res = {};
  if (ours > 20) {
    acc.my++; const st = strainOf(H[2], H[0]), lv = levelOf(ours, st);
    for (const who of ['mocny', 'prosty']) {
      const t = playDeal(H, st, 'nowa', { rnd: D.rng(seed * 7 + i), dotT: DOT, ddFrom: who === 'mocny' ? 4 : 99, decl: who === 'mocny' ? undefined : 'heur' });
      res[who] = score(lv, st, t, vulNS); addCat((who === 'mocny' ? 'M ' : 'P ') + ['', '', '', '', '', ''][0] + (lv >= 6 ? 'szlem' : (st === 4 ? lv >= 3 : st >= 2 ? lv >= 4 : lv >= 5) ? 'dograna' : 'czesciowka') + (st === 4 ? ' BA' : st >= 2 ? ' starszy' : ' mlodszy'), t >= lv + 6 ? 1 : 0);
    }
  } else {
    acc.oni++; const G = rot(H, 3); // E rozgrywa (miejsce 2), W dziadek (0), ty wistujesz (3), N automa (1)
    const theirs = 40 - ours; const st = strainOf(G[2], G[0]), lv = levelOf(theirs, st);
    for (const who of ['mocny', 'prosty']) {
      const t = playDeal(G, st, { 1: 'nowa', 3: who === 'mocny' ? 'klub' : 'custom' }, { rnd: D.rng(seed * 7 + i), dotT: DOT, ddFrom: 99, decl: 'auto' });
      res[who] = -score(lv, st, t, vulEW); addCat((who === 'mocny' ? 'M ' : 'P ') + 'obrona ' + (lv >= 6 ? 'szlem' : (st === 4 ? lv >= 3 : st >= 2 ? lv >= 4 : lv >= 5) ? 'dograna' : 'czesciowka'), t < lv + 6 ? 1 : 0);
    }
  }
  for (const w of ['mocny', 'prosty']) { series[w] += res[w]; }
  if (board % 4 === 0) { for (const w of ['mocny', 'prosty']) { tot[w].push(series[w]); series[w] = 0; } }
}
console.log('szacunek N:', est, '| gracie wy', acc.my, ' oni', acc.oni, ' nowe rozdanie', acc.redeal);
for (const k of Object.keys(cat).sort()) console.log(k.padEnd(26), 'rozdan', String(cat[k][0]).padStart(4), ' sukces', (100 * cat[k][1] / cat[k][0]).toFixed(0) + '%');
for (const w of ['mocny', 'prosty']) { const a = tot[w].slice().sort((x, y) => x - y); const m = a.reduce((x, y) => x + y, 0) / a.length; console.log(w, 'serii', a.length, 'srednio', m.toFixed(0), ' kwartyle', a[Math.floor(a.length / 4)], a[Math.floor(a.length / 2)], a[Math.floor(3 * a.length / 4)], ' >0:', (100 * a.filter(x => x > 0).length / a.length).toFixed(0) + '%', ' >=300:', (100 * a.filter(x => x >= 300).length / a.length).toFixed(0) + '%', ' >=700:', (100 * a.filter(x => x >= 700).length / a.length).toFixed(0) + '%'); }
