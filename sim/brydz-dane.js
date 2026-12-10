// Brydz z automa: baza rozdan do analiz (podbicie kontraktu, bilans z krotkosciami, zapis porownawczy).
// node brydz-dane.js od do > plik.jsonl     (rozdanie i = D.deal(D.rng(1000 + i)); rownolegle: kilka zakresow naraz)
// Dla kazdego rozdania: rece (maski), lewy NS gdy rozgrywa S (dziadek N) w mianach: miano z koszulek S+N, BA, najdluzszy wspolny kolor,
//   mocny (4 lewy heurystyka, potem w otwarte karty) i prosty (heurystyka); obroncy E, W: automa 'nowa'.
// Lewy EW, gdy rozgrywa E (dziadek W, automa rozgrywajaca 'auto') w mianie z koszulek E+W; bronisz ty (S): mocny 'klub' / prosty 'custom', N automa 'nowa'.
const D = require('./dd4.js'), B = require('./brydz-nauka.js'); const { rot, len } = B;
const DOT = 7;
// AUTOMA=2: automa z automa2.js (wersja z karty pomocy); inaczej stara ('nowa' / 'auto')
const A2 = process.env.AUTOMA === '2' ? require('./automa2.js') : null;
const DEF2 = A2 && A2.defA(A2.flags(A2.DEF_FLAGS)), DECL2 = A2 && A2.declA(A2.flags(A2.DECL_FLAGS));
const DEFN = A2 ? DEF2 : 'nowa', DECLN = A2 ? DECL2 : 'auto';
const balanced = h => [0, 1, 2, 3].every(s => len(h, s) >= 2);
function strainOf(a, b) {
  const fit = [0, 1, 2, 3].map(s => len(a, s) + len(b, s));
  if (fit[3] >= 8 || fit[2] >= 8) return fit[3] >= fit[2] ? 3 : 2;
  if (balanced(a) && balanced(b)) return 4;
  if (fit[1] >= 8 || fit[0] >= 8) return fit[1] >= fit[0] ? 1 : 0;
  return 4;
}
function longFit(a, b) { const fit = [0, 1, 2, 3].map(s => len(a, s) + len(b, s)); let best = 3; for (const s of [2, 1, 0]) if (fit[s] > fit[best]) best = s; return best; }
module.exports = { strainOf, longFit };
if (require.main === module) {
  const from = +process.argv[2] || 0, to = +process.argv[3] || 10;
  for (let i = from; i < to; i++) {
    const H = D.deal(D.rng(1000 + i));
    const rec = { i, H };
    const ss = [...new Set([strainOf(H[2], H[0]), 4, longFit(H[2], H[0])])];
    rec.ns = {};
    for (const st of ss) {
      const m = B.playDeal(H, st, DEFN, { rnd: D.rng(7 * i + st), dotT: DOT, ddFrom: 4 });
      const p = B.playDeal(H, st, DEFN, { rnd: D.rng(7 * i + st), dotT: DOT, ddFrom: 99, decl: 'heur' });
      rec.ns[st] = [m, p];
    }
    const G = rot(H, 3); const se = strainOf(G[2], G[0]);
    const em = B.playDeal(G, se, { 1: DEFN, 3: 'klub' }, { rnd: D.rng(7 * i + 5), dotT: DOT, ddFrom: 99, decl: DECLN });
    const ep = B.playDeal(G, se, { 1: DEFN, 3: 'custom' }, { rnd: D.rng(7 * i + 5), dotT: DOT, ddFrom: 99, decl: DECLN });
    // s: te same rece EW rozgrywane tak jak NS (mocny / prosty, obrona automa): do pytania, czyj kontrakt jest lepszy (kto gra)
    const sm = B.playDeal(G, se, DEFN, { rnd: D.rng(7 * i + 6), dotT: DOT, ddFrom: 4 }), sp = B.playDeal(G, se, DEFN, { rnd: D.rng(7 * i + 6), dotT: DOT, ddFrom: 99, decl: 'heur' });
    rec.ew = { st: se, t: [em, ep], s: [sm, sp] };
    process.stdout.write(JSON.stringify(rec) + '\n');
  }
}
