// Brydz z automa: analizy na bazie rozdan z brydz-dane.js (pliki jsonl).
// node brydz-analiza.js bilans  pliki...   wysokosc kontraktu: same PH vs PH + krotkosci (dubel 1, singiel 2, renons 3, nie w atu, nie w BA)
// node brydz-analiza.js podbicie pliki...  podbicie wlasnego kontraktu i przebicie ich kontraktu (bez kontry / z kontra)
// node brydz-analiza.js ktogra pliki...   kto gra: same PH czy punkty z krotkosciami kazdej strony w jej mianie (kazdy tryb liczy sie tez z env KTO=ph|pkt|pktph|kontrakt)
// node brydz-analiza.js norma pliki...     tabela normy lew (punkty -> srednio lew) i zapis porownawczy: ile w wyniku jest losu, a ile gry
const fs = require('fs'); const D = require('./dd4.js'); const { pc } = D; const { strainOf } = require('./brydz-dane.js');
const HCP = r => r >= 9 ? r - 8 : 0;
const hcp = h => { let n = 0; for (let s = 0; s < 4; s++) for (let r = 9; r < 13; r++) if (h[s] >> r & 1) n += HCP(r); return n; };
const dots = h => { let n = 0; for (let s = 0; s < 4; s++) for (let r = 7; r < 13; r++) if (h[s] >> r & 1) n++; return n; };
const len = (h, s) => pc(h[s]);
const mode = process.argv[2]; const files = process.argv.slice(3);
const recs = []; for (const f of files) for (const l of fs.readFileSync(f, 'utf8').split('\n')) if (l.trim()) recs.push(JSON.parse(l));
recs.sort((a, b) => a.i - b.i);
const nEstOf = dn => Math.round(dn * 5 / 3);
// krotkosci jednej reki: dubel 1, singiel 2, renons 3; nie w atu; w BA nic
const SHORT = [3, 2, 1];
const shortPts = (h, st, tab = SHORT) => st === 4 ? 0 : [0, 1, 2, 3].reduce((a, s) => a + (s === st ? 0 : (len(h, s) <= 2 ? tab[len(h, s)] : 0)), 0);
const isGame = (lv, st) => st === 4 ? lv >= 3 : st >= 2 ? lv >= 4 : lv >= 5;
// tabele wysokosci: [prog 2. poziomu (1BA), 3. poziomu (2BA), dogranej] ; szlemik 33, szlem 37
const TABS = {
  stara: { BA: [20, 23, 25], M: [20, 23, 25], m: [20, 23, 29] },
  ksiazka: { BA: [20, 23, 25], M: [20, 23, 26], m: [20, 23, 29] },
};
function levelOf(P, st, tab) {
  if (P >= 37) return 7; if (P >= 33) return 6;
  const t = st === 4 ? tab.BA : st >= 2 ? tab.M : tab.m;
  if (st === 4) return P >= t[2] ? 3 : P >= t[1] ? 2 : 1;
  if (st >= 2) return P >= t[2] ? 4 : P >= t[1] ? 3 : 2;
  return P >= t[2] ? 5 : P >= t[1] ? 3 : 2;
}
// zapis jednego rozdania (jak chicago): kontrakt (lv, st), lewy rozgrywajacych, zalozenia, kontra
function score(lv, st, tricks, vul, dbl) {
  const need = lv + 6;
  if (tricks < need) {
    const k = need - tricks;
    if (!dbl) return -k * (vul ? 100 : 50);
    let v = 0; for (let j = 1; j <= k; j++) v += vul ? (j === 1 ? 200 : 300) : (j === 1 ? 100 : j <= 3 ? 200 : 300);
    return -v;
  }
  const per = st === 4 || st >= 2 ? 30 : 20, first = st === 4 ? 40 : per;
  let cp = first + per * (lv - 1); if (dbl) cp *= 2;
  let sc = cp + (dbl ? (tricks - need) * (vul ? 200 : 100) + 50 : per * (tricks - need));
  sc += cp >= 100 ? (vul ? 500 : 300) : 50;
  if (lv === 6) sc += vul ? 750 : 500; if (lv === 7) sc += vul ? 1500 : 1000;
  return sc;
}
// rozdanie: miano kazdej strony z koszulek, punkty kazdej strony, kto gra (env KTO):
//   ph: same PH, 20 = nowe rozdanie (wersja do 2026-12-09); pkt: punkty w swoim mianie (z krotkosciami), remis: starsze miano;
//   pktph: jak pkt, remis: wiecej PH, potem starsze miano; kontrakt: wyzszy kontrakt z bilansu (jak w licytacji). Dalszy remis: nowe rozdanie.
const KTO = process.env.KTO || 'pkt';
function strony(r, tab, shortTab) {
  const H = r.H, ph = hcp(H[2]) + nEstOf(dots(H[0])), phT = hcp(H[2]) + hcp(H[0]);
  return [0, 1].map(side => {
    const a = H[side ? 3 : 2], b = H[side ? 1 : 0], st = strainOf(a, b);
    const k = shortTab ? shortPts(a, st, shortTab) + shortPts(b, st, shortTab) : 0, P0 = side ? 40 - ph : ph, P1 = P0 + k;
    return { side, st, P0, P1, Pt: (side ? 40 - phT : phT) + k, lv: P1 >= 20 ? levelOf(P1, st, tab) : 0 };
  });
}
function ktoGra(z, kto = KTO) { // 0 wy, 1 oni, -1 nowe rozdanie
  const [a, b] = z, por = (...d) => { for (const x of d) if (x) return x > 0 ? 0 : 1; return -1; };
  if (kto === 'ph') return por(a.P0 - b.P0);
  if (kto === 'pkt') return por(a.P1 - b.P1, a.st - b.st);
  if (kto === 'pktph') return por(a.P1 - b.P1, a.P0 - b.P0, a.st - b.st);
  return por(a.lv - b.lv, a.st - b.st);
}
function setup(r, tab, shortTab) {
  const z = strony(r, tab, shortTab), side = ktoGra(z); if (side < 0) return null;
  const vul = [[0, 0], [1, 0], [0, 1], [1, 1]][r.i % 4];
  return { ...z[side], t: side ? r.ew.t : r.ns[z[0].st], vul: vul[side], H: r.H, r };
}
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) ** 2))); };
const pct = x => (100 * x).toFixed(0) + '%';
const cls = st => st === 4 ? 'BA' : process.env.MERGE ? 'kolor' : st >= 2 ? 'starszy' : 'mlodszy';

if (mode === 'bilans') {
  const variants = [['same PH, stara tabela', TABS.stara, null], ['PH+krotkosci 1/2/3, stara', TABS.stara, SHORT], ['PH+krotkosci 1/2/3, ksiazka (4 w starszy od 26)', TABS.ksiazka, SHORT], ['PH+krotkosci 1/3/5, ksiazka', TABS.ksiazka, [5, 3, 1]]];
  for (const side of [0, 1]) {
    console.log(side ? '\n== grają oni (automa rozgrywa; wynik dla nich) ==' : '== gracie wy (wynik dla was) ==');
    for (const [nm, tab, stab] of variants) {
      const out = [0, 1].map(() => ({ sc: [], hit: 0, n: 0, game: 0, gameMade: 0, made: 0 }));
      for (const r of recs) {
        const u = setup(r, tab, stab); if (!u || u.side !== side) continue;
        for (const k of [0, 1]) {
          const t = u.t[k], lv = levelOf(u.P1, u.st, tab), o = out[k];
          o.n++; o.sc.push(score(lv, u.st, t, u.vul)); if (t >= lv + 6) o.made++;
          if (isGame(lv, u.st)) { o.game++; if (t >= lv + 6) o.gameMade++; }
          // najlepsza wysokosc po fakcie (te same lewy, to samo miano)
          let bl = 1, bs = -1e9; for (let l = 1; l <= 7; l++) { const v = score(l, u.st, t, u.vul); if (v > bs) { bs = v; bl = l; } }
          if (score(lv, u.st, t, u.vul) === bs) o.hit++;
        }
      }
      const f = o => `sr. zapis ${mean(o.sc).toFixed(0).padStart(4)}  trafiona wysokosc ${pct(o.hit / o.n)}  wykonane ${pct(o.made / o.n)}  dograne ${pct(o.game / o.n)} (wykonane ${pct(o.gameMade / o.game)})`;
      console.log(nm.padEnd(46), side ? 'obrona mocna:' : 'mocny:', f(out[0]));
      console.log(''.padEnd(46), side ? 'obrona prosta:' : 'prosty:', f(out[1]));
    }
  }
}

if (mode === 'podbicie') {
  const tab = TABS.ksiazka;
  // 1) wlasny kontrakt: podbicie do dogranej, gdy punkty (z krotkosciami) >= prog dogranej - k
  console.log('== podbicie wlasnego kontraktu do dogranej (zysk na rozdanie, w ktorym podbijasz) ==');
  for (const k of [1, 2, 3, 4]) {
    for (const who of [0, 1]) {
      const gain = []; const byVul = [[], []];
      for (const r of recs) {
        const u = setup(r, tab, SHORT); if (!u || u.side) continue; const lv = levelOf(u.P1, u.st, tab);
        if (isGame(lv, u.st) || u.P1 >= 33) continue; const gl = u.st === 4 ? 3 : u.st >= 2 ? 4 : 5;
        const thr = (u.st === 4 ? tab.BA : u.st >= 2 ? tab.M : tab.m)[2];
        if (u.P1 < thr - k) continue;
        const g = score(gl, u.st, u.t[who], u.vul) - score(lv, u.st, u.t[who], u.vul); gain.push(g); byVul[u.vul].push(g);
      }
      console.log(`punkty ${k} ponizej progu dogranej`, who ? 'prosty' : 'mocny ', 'rozdan', gain.length, ' zysk sr.', mean(gain).toFixed(0), ' przed partia', mean(byVul[0]).toFixed(0), ' po partii', mean(byVul[1]).toFixed(0), ' zysk >0 w', pct(gain.filter(x => x > 0).length / gain.length));
    }
  }
  // 2) przebicie ich kontraktu najdluzszym wspolnym kolorem (najnizej, jak sie da)
  console.log('\n== przebicie ich kontraktu: ty rozgrywasz najdluzszy wspolny kolor S+N, najnizsza wysokosc ponad ich kontrakt ==');
  console.log('   zysk = twoj zapis - zapis, gdy bronisz ich kontraktu; na rozdanie, w ktorym przebijasz');
  const rows = {};
  for (const r of recs) {
    const u = setup(r, tab, SHORT); if (!u || !u.side) continue;
    const H = r.H; const lf = [0, 1, 2, 3].map(s => len(H[2], s) + len(H[0], s)); let ms = 3; for (const s of [2, 1, 0]) if (lf[s] > lf[ms]) ms = s;
    const fit = lf[ms]; if (fit < 8 || ms === u.st) continue;
    const lv = levelOf(u.P1, u.st, tab); const myLv = ms > u.st ? lv : lv + 1; if (myLv > 7) continue;
    const vulNS = [0, 1, 0, 1][r.i % 4], vulEW = u.vul;
    const ourPts = u.P0 === undefined ? 0 : 40 - u.P0; // nasze PH (z szacunkiem N)
    const kind = isGame(lv, u.st) ? 'ich dograna' : lv >= 6 ? 'ich szlem' : 'ich czesciowka';
    for (const who of [0, 1]) {
      const def = -score(lv, u.st, u.t[who], vulEW); const t = r.ns[ms][who];
      const key = `${kind.padEnd(14)} fit ${fit >= 10 ? '10+' : fit} ${who ? 'prosty' : 'mocny '}`;
      rows[key] = rows[key] || { n: 0, g0: [], g1: [], made: 0, pts: [] };
      const R = rows[key]; R.n++; R.g0.push(score(myLv, ms, t, vulNS, false) - def); R.g1.push(score(myLv, ms, t, vulNS, true) - def); if (t >= myLv + 6) R.made++; R.pts.push(ourPts);
    }
  }
  for (const k of Object.keys(rows).sort()) { const R = rows[k]; console.log(k, 'rozdan', String(R.n).padStart(4), ' wasze PH sr.', mean(R.pts).toFixed(1), ' wykonane', pct(R.made / R.n), ' zysk bez kontry', mean(R.g0).toFixed(0).padStart(5), ' (>0 w', pct(R.g0.filter(x => x > 0).length / R.n) + ')', ' z kontra', mean(R.g1).toFixed(0).padStart(5), ' (>0 w', pct(R.g1.filter(x => x > 0).length / R.n) + ')'); }
}

if (mode === 'norma') {
  const tab = TABS.ksiazka;
  // norma lew wg punktow (z krotkosciami) i klasy miana, osobno: wy rozgrywacie (mocny/prosty), oni (automa) rozgrywaja (obrona mocna/prosta)
  const T = {};
  for (const r of recs) {
    const u = setup(r, tab, SHORT); if (!u) continue;
    const k = (u.side ? 'oni ' : 'wy  ') + cls(u.st).padEnd(8); T[k] = T[k] || {};
    const P = Math.min(u.P1, 36); (T[k][P] = T[k][P] || [[], []]); T[k][P][0].push(u.t[0]); T[k][P][1].push(u.t[1]);
  }
  for (const k of Object.keys(T).sort()) {
    const ps = Object.keys(T[k]).map(Number).sort((a, b) => a - b);
    console.log(k, ps.map(P => `${P}:${mean(T[k][P][0]).toFixed(1)}/${mean(T[k][P][1]).toFixed(1)}(${T[k][P][0].length})`).join(' '));
  }
}
module.exports = { hcp, dots, score, levelOf, TABS, shortPts, SHORT, setup, isGame };

// ---- zapis porownawczy: norma lew i ile wynik sesji mowi o grze (mocny vs prosty), a ile o kartach ----
const IMP = [20, 50, 90, 130, 170, 220, 270, 320, 370, 430, 500, 600, 750, 900, 1100, 1300, 1500, 1750, 2000, 2250, 2500, 3000, 3500, 4000];
const imp = d => { const a = Math.abs(d); let k = 0; while (k < IMP.length && a >= IMP[k]) k++; return Math.sign(d) * k; };
function fitLines(tab) { // srednia (mocny+prosty)/2 ~ a + b*P, osobno strona i klasa
  const acc = {};
  for (const r of recs) { const u = setup(r, tab, SHORT); if (!u) continue; const k = u.side + cls(u.st); const y = (u.t[0] + u.t[1]) / 2; const x = process.env.TRUE ? u.Pt : u.P1; const a = acc[k] = acc[k] || { n: 0, x: 0, y: 0, xx: 0, xy: 0 }; a.n++; a.x += x; a.y += y; a.xx += x * x; a.xy += x * y; }
  const L = {}; for (const k in acc) { const a = acc[k]; const b = (a.n * a.xy - a.x * a.y) / (a.n * a.xx - a.x * a.x); L[k] = { a: (a.y - b * a.x) / a.n, b, n: a.n }; } return L;
}
if (mode === 'sesje') {
  const tab = TABS.ksiazka; const L = fitLines(tab);
  for (const k in L) console.log('norma', k.padEnd(9), 'lewy =', L[k].a.toFixed(2), '+', L[k].b.toFixed(3), '* P', ' (rozdan', L[k].n + ')');
  const BANDS = [22, 24, 27, 30, 32, 36, 40]; const band = P => { const i = BANDS.findIndex(b => P <= b); return i < 0 ? BANDS.length - 1 : i; };
  let NT = null;
  if (process.env.PASMA) { // norma = zaokraglona srednia z linii w srodku pasma
    NT = {}; for (const k in L) NT[k] = BANDS.map((b, i) => { const lo = i ? BANDS[i - 1] + 1 : 20; return Math.round(L[k].a + L[k].b * (lo + Math.min(b, 38)) / 2); });
    for (const k in NT) console.log('pasma', k.padEnd(9), BANDS.map((b, i) => (i ? BANDS[i - 1] + 1 : '..') + '-' + b + ':' + NT[k][i]).join(' '));
  }
  const normOf = u => { if (NT) return NT[u.side + cls(u.st)][band(u.P1)]; const l = L[u.side + cls(u.st)]; return Math.round(l.a + l.b * (process.env.TRUE ? u.Pt : u.P1)); };
  if (process.env.NORMA_ZAKR) for (const k in L) { const z = {}; for (let p = 18; p <= 40; p++) { const v = Math.round(L[k].a + L[k].b * p); (z[v] = z[v] || []).push(p); } console.log(k.padEnd(9), Object.keys(z).map(v => v + ': ' + z[v][0] + '-' + z[v][z[v].length - 1]).join(', ')); }
  if (process.env.NORMA_TAB) { const P = [20, 22, 24, 26, 28, 30, 32, 34, 36]; for (const k in L) console.log(k.padEnd(9), P.map(p => p + ':' + (L[k].a + L[k].b * p).toFixed(1)).join(' ')); }
  const deals = recs.map(r => setup(r, tab, SHORT)).filter(Boolean);
  const SES = +(process.env.SES || 7);
  for (const who of [0, 1]) deals.forEach(u => {
    const t = u.t[who], lv = levelOf(u.P1, u.st, tab), nm = normOf(u);
    const sgn = u.side ? -1 : 1;
    (u.A = u.A || [])[who] = sgn * (t - nm);
    const my = score(lv, u.st, t, u.vul), dat = score(lv, u.st, nm, u.vul);
    (u.B = u.B || [])[who] = imp(sgn * (my - dat));
    (u.C = u.C || [])[who] = sgn * my;
  });
  const report = (nm, f) => {
    const s = [[], []]; for (let i = 0; i + SES <= deals.length; i += SES) for (const w of [0, 1]) s[w].push(deals.slice(i, i + SES).reduce((a, u) => a + f(u, w), 0));
    const eff = mean(s[0]) - mean(s[1]), sdv = (sd(s[0]) + sd(s[1])) / 2;
    // jak czesto w jednej sesji mocny ma lepszy wynik niz prosty na INNYCH kartach (losowe pary sesji)
    let win = 0, n = 0; for (let i = 0; i < s[0].length; i++) for (let j = 0; j < s[1].length; j += 7) if (i !== j) { n++; win += s[0][i] > s[1][j] ? 1 : s[0][i] === s[1][j] ? .5 : 0; }
    console.log(nm.padEnd(34), 'sesji', s[0].length, ' mocny sr.', mean(s[0]).toFixed(1), ' prosty sr.', mean(s[1]).toFixed(1), ' odch.', sdv.toFixed(1), ' roznica/odch.', (eff / sdv).toFixed(2), ' mocny lepszy na innych kartach', pct(win / n));
  };
  const bk = {}; const key = u => [u.side, cls(u.st), Math.min(u.P1, 34), u.vul].join('|');
  for (const u of deals) { const lv = levelOf(u.P1, u.st, tab); for (const w of [0, 1]) (bk[key(u)] = bk[key(u)] || []).push(score(lv, u.st, u.t[w], u.vul)); }
  for (const u of deals) { const dat = mean(bk[key(u)]); const lv = levelOf(u.P1, u.st, tab); u.E = [0, 1].map(w => imp((u.side ? -1 : 1) * (score(lv, u.st, u.t[w], u.vul) - dat))); }
  report(`IMP wzgl. sredniego zapisu (${SES})`, (u, w) => u.E[w]);
  report(`lewy wzgl. normy (${SES} rozdan)`, (u, w) => u.A[w]);
  report(`IMP wzgl. normy (${SES} rozdan)`, (u, w) => u.B[w]);
  report(`zapis rozdan, suma (${SES} rozdan)`, (u, w) => u.C[w]);
  // rober
  const rob = [[], []];
  for (const w of [0, 1]) { let rb = { g: [0, 0], dn: [0, 0], up: [0, 0], tot: [0, 0] }; for (const u of deals) { const lv = levelOf(u.P1, u.st, tab); if (rubber(rb, u.side, lv, u.st, u.t[w])) { rob[w].push(rb.up[0] + rb.tot[0] - rb.up[1] - rb.tot[1]); rb = { g: [0, 0], dn: [0, 0], up: [0, 0], tot: [0, 0] }; } } }
  const eff = mean(rob[0]) - mean(rob[1]), sdv = (sd(rob[0]) + sd(rob[1])) / 2;
  let win = 0, n = 0; for (let i = 0; i < rob[0].length; i++) for (let j = 0; j < rob[1].length; j += 7) if (i !== j) { n++; win += rob[0][i] > rob[1][j] ? 1 : rob[0][i] === rob[1][j] ? .5 : 0; }
  console.log('rober'.padEnd(34), 'robrow', rob[0].length, ' mocny sr.', mean(rob[0]).toFixed(0), ' prosty sr.', mean(rob[1]).toFixed(0), ' odch.', sdv.toFixed(0), ' roznica/odch.', (eff / sdv).toFixed(2), ' mocny lepszy na innych kartach', pct(win / n));
}
function rubber(rb, side, level, st, tricks) {
  const need = level + 6, vul = rb.g[side] >= 1, opp = 1 - side;
  if (tricks < need) { rb.up[opp] += (need - tricks) * (vul ? 100 : 50); return false; }
  const per = st === 4 || st >= 2 ? 30 : 20, first = st === 4 ? 40 : per;
  rb.dn[side] += first + per * (level - 1); rb.up[side] += per * (tricks - need);
  if (level === 6) rb.up[side] += vul ? 750 : 500; if (level === 7) rb.up[side] += vul ? 1500 : 1000;
  if (rb.dn[side] >= 100) { rb.g[side]++; rb.tot[side] += rb.dn[side]; rb.tot[opp] += rb.dn[opp]; rb.dn = [0, 0]; if (rb.g[side] === 2) { rb.up[side] += rb.g[opp] ? 500 : 700; return true; } }
  return false;
}

// ---- rober z podbijaniem: polityki gracza; ile rozdan rozgrywasz, wynik robra ----
function rubberX(rb, side, level, st, tricks, dbl) {
  const need = level + 6, vul = rb.g[side] >= 1, opp = 1 - side;
  if (tricks < need) { rb.up[opp] += -score(level, st, tricks, vul, dbl); return false; }
  const per = st === 4 || st >= 2 ? 30 : 20, first = st === 4 ? 40 : per;
  let cp = first + per * (level - 1); if (dbl) cp *= 2;
  rb.dn[side] += cp; rb.up[side] += dbl ? 50 + (tricks - need) * (vul ? 200 : 100) : per * (tricks - need);
  if (level === 6) rb.up[side] += vul ? 750 : 500; if (level === 7) rb.up[side] += vul ? 1500 : 1000;
  if (rb.dn[side] >= 100) { rb.g[side]++; rb.tot[side] += rb.dn[side]; rb.tot[opp] += rb.dn[opp]; rb.dn = [0, 0]; if (rb.g[side] === 2) { rb.up[side] += rb.g[opp] ? 500 : 700; return true; } }
  return false;
}
if (mode === 'rober') {
  const tab = TABS.ksiazka;
  const POL = { 'bez podbijania': {}, 'podbicie do dogranej od progu -2': { raise: 2 }, '+ przebicie ich czesciowki przy fit 9+': { raise: 2, comp: 9 }, '+ przebicie ich dogranej przy fit 10+ (z kontra)': { raise: 2, comp: 9, sac: 10 }, 'zawsze przebijasz (dograna z kontra)': { comp: 1, sac: 1 }, 'zawsze przebijasz, bez kontry': { comp: 1, sac: 1, nodbl: 1 }, 'przebijasz czesciowki zawsze': { comp: 1 }, 'przebijasz czesciowki przy waszych 20+ pkt': { comp: 1, minP: 20 }, 'podbicie -2, przebicie czesciowki 20+, dogranej fit 10+': { raise: 2, comp: 1, minP: 20, sac: 10 } };
  for (const nm in POL) for (const w of [0, 1]) {
    const pol = POL[nm]; const res = [], lens = []; let decl = 0, n = 0; let rb = { g: [0, 0], dn: [0, 0], up: [0, 0], tot: [0, 0] }, k = 0;
    for (const r of recs) {
      const u = setup(r, tab, SHORT); if (!u) continue; n++; k++;
      let side = u.side, lv = levelOf(u.P1, u.st, tab), st = u.st, t = u.t[w], dbl = false;
      const KON = process.env.KONTRA || 'gra';
      if (!side && pol.raise && !isGame(lv, st) && lv < 6) { const thr = (st === 4 ? tab.BA : st >= 2 ? tab.M : tab.m)[2]; if (u.P1 >= thr - pol.raise) { lv = st === 4 ? 3 : st >= 2 ? 4 : 5; dbl = KON === 'bilans'; } }
      if (side && pol.comp) {
        const H = r.H; const lf = [0, 1, 2, 3].map(s => len(H[2], s) + len(H[0], s)); let ms = 3; for (const s of [2, 1, 0]) if (lf[s] > lf[ms]) ms = s;
        const game = isGame(lv, st) || lv >= 6; const myLv = ms > st ? lv : lv + 1;
        const myP0 = 40 - u.P0 + shortPts(H[2], ms) + shortPts(H[0], ms);
        if (ms !== st && myLv <= 7 && ((!game && lf[ms] >= pol.comp && (!pol.minP || myP0 >= pol.minP)) || (game && pol.sac && lf[ms] >= pol.sac))) { side = 0; dbl = game && !pol.nodbl;
          if (KON !== 'gra') { const myP = 40 - u.P0 + shortPts(H[2], ms) + shortPts(H[0], ms); const bl = myP >= 20 ? levelOf(myP, ms, tab) : 0; dbl = KON === 'zawsze' ? true : myLv > bl; } lv = myLv; st = ms; t = r.ns[ms][w]; }
      }
      if (!side) decl++;
      if (rubberX(rb, side, lv, st, side ? 13 - (13 - t) : t, dbl)) { res.push(rb.up[0] + rb.tot[0] - rb.up[1] - rb.tot[1]); lens.push(k); k = 0; rb = { g: [0, 0], dn: [0, 0], up: [0, 0], tot: [0, 0] }; }
    }
    console.log(nm.padEnd(48), w ? 'prosty' : 'mocny ', 'rozgrywasz', pct(decl / n), ' robrow', res.length, ' sr.', mean(res).toFixed(0).padStart(5), ' wygrany', pct(res.filter(x => x > 0).length / res.length), ' 1000+', pct(res.filter(x => x >= 1000).length / res.length), ' rozdan/rober', mean(lens).toFixed(1));
  }
}
if (mode === 'seria') { // zapis porownawczy na lewy: rozklad wyniku serii 8 rozdan
  const tab = TABS.ksiazka; const L = fitLines(tab); const BANDS = [22, 24, 27, 30, 32, 36, 40];
  const band = P => { const i = BANDS.findIndex(b => P <= b); return i < 0 ? BANDS.length - 1 : i; };
  const NT = {}; for (const k in L) NT[k] = BANDS.map((b, i) => { const lo = i ? BANDS[i - 1] + 1 : 20; return Math.round(L[k].a + L[k].b * (lo + Math.min(b, 38)) / 2); });
  for (const k in NT) console.log('norma', k.padEnd(9), BANDS.map((b, i) => (i ? BANDS[i - 1] + 1 : '..') + '-' + b + ':' + NT[k][i]).join(' '));
  const deals = recs.map(r => setup(r, tab, SHORT)).filter(Boolean); const S = +(process.env.SES || 8);
  for (const w of [0, 1]) {
    const v = []; for (let i = 0; i + S <= deals.length; i += S) v.push(deals.slice(i, i + S).reduce((a, u) => a + (u.side ? -1 : 1) * (u.t[w] - NT[u.side + cls(u.st)][band(u.P1)]), 0));
    const q = v.slice().sort((a, b) => a - b); const per = d => d.side;
    console.log(w ? 'prosty' : 'mocny ', 'serii', v.length, ' sr.', mean(v).toFixed(1), ' kwartyle', q[q.length >> 2], q[q.length >> 1], q[3 * q.length >> 2], ' >=0', pct(v.filter(x => x >= 0).length / v.length), ' >=+3', pct(v.filter(x => x >= 3).length / v.length), ' >=+6', pct(v.filter(x => x >= 6).length / v.length));
    const byS = [[], []]; deals.forEach(u => byS[u.side].push((u.side ? -1 : 1) * (u.t[w] - NT[u.side + cls(u.st)][band(u.P1)]))); console.log('   na rozdanie: rozgrywasz', mean(byS[0]).toFixed(2), ' bronisz', mean(byS[1]).toFixed(2));
  }
}
if (mode === 'przebicie') { // przebicie ich czesciowki: zysk na rozdanie (zapis rozdania) wg waszych punktow strony, kontra wg bilansu
  const tab = TABS.ksiazka; const rows = {};
  for (const r of recs) {
    const u = setup(r, tab, SHORT); if (!u || !u.side) continue; const lv = levelOf(u.P1, u.st, tab); if (isGame(lv, u.st) || lv >= 6) continue;
    const H = r.H; const lf = [0, 1, 2, 3].map(s => len(H[2], s) + len(H[0], s)); let ms = 3; for (const s of [2, 1, 0]) if (lf[s] > lf[ms]) ms = s;
    if (ms === u.st) continue; const myLv = ms > u.st ? lv : lv + 1;
    const myP = 40 - u.P0 + shortPts(H[2], ms) + shortPts(H[0], ms); const bl = myP >= 20 ? levelOf(myP, ms, tab) : 0;
    const dbl = process.env.KONTRA === 'nie' ? false : myLv > bl; const vulNS = [0, 1, 0, 1][r.i % 4];
    const key = 'P ' + (myP < 17 ? '<17' : myP < 20 ? '17-19' : myP < 23 ? '20-22' : '23+') + (dbl ? ' z kontra' : ' bez kontry');
    for (const w of [0, 1]) { const g = score(myLv, ms, r.ns[ms][w], vulNS, dbl) - (-score(lv, u.st, u.t[w], u.vul)); const k = key + (w ? ' prosty' : ' mocny'); (rows[k] = rows[k] || []).push(g); }
  }
  for (const k of Object.keys(rows).sort()) console.log(k.padEnd(32), 'rozdan', String(rows[k].length).padStart(4), ' zysk sr.', mean(rows[k]).toFixed(0).padStart(5), ' >0', pct(rows[k].filter(x => x > 0).length / rows[k].length));
}
if (mode === 'szacunek') { // kontrakt z kropek N vs przy odkrytym N (te same zasady bilansu)
  const tab = TABS.ksiazka; let side = 0, n = 0, same = 0, m = 0, red = 0; const cl = (P, st) => { const lv = levelOf(P, st, tab); return lv >= 6 ? 2 : isGame(lv, st) ? 1 : 0; };
  for (const r of recs) {
    const z = strony(r, tab, SHORT), g = ktoGra(z); if (g < 0) { red++; continue; } n++;
    const o = strony(r, tab, SHORT).map(x => ({ ...x, P0: x.P0 + (x.Pt - x.P1), P1: x.Pt, lv: x.Pt >= 20 ? levelOf(x.Pt, x.st, tab) : 0 })), go = ktoGra(o);
    if (go === g) side++; if (g === 0 && go === 0) { m++; if (cl(z[0].P1, z[0].st) === cl(z[0].Pt, z[0].st)) same++; }
  }
  console.log('rozdan', recs.length, ' nowe rozdanie', pct(red / recs.length), ' kto gra zgodny z odkrytym N', pct(side / n), ' wasz kontrakt: czesciowka/dograna/szlem zgodne', pct(same / m));
}
// ---- chicago: 4 rozdania, zalozenia: nikt, EW, NS, obie (rozdaje N, E, S, W); czesciowki przechodza, 100 = dograna (300 / 500 wg zalozen
// tego rozdania), czesciowka niedokonczona na koncu rundy +100. Porownanie z porownawczym na lewy przy 4 i 8 rozdaniach.
function chicagoRound(deals, w, tab) {
  const VUL = [[0, 0], [0, 1], [1, 0], [1, 1]]; let tot = [0, 0], part = [0, 0];
  deals.forEach((u, k) => {
    const v = VUL[k % 4], side = u.side, opp = 1 - side, vul = v[side], lv = levelOf(u.P1, u.st, tab), t = u.t[w], need = lv + 6;
    if (t < need) { tot[opp] += (need - t) * (vul ? 100 : 50); return; }
    const per = u.st === 4 || u.st >= 2 ? 30 : 20, first = u.st === 4 ? 40 : per, cp = first + per * (lv - 1);
    tot[side] += cp + per * (t - need); if (lv === 6) tot[side] += vul ? 750 : 500; if (lv === 7) tot[side] += vul ? 1500 : 1000;
    part[side] += cp; if (part[side] >= 100) { tot[side] += vul ? 500 : 300; part = [0, 0]; }
    if (k % 4 === 3) { for (const s of [0, 1]) if (part[s]) tot[s] += 100; part = [0, 0]; }
  });
  return tot[0] - tot[1];
}
if (mode === 'chicago') {
  const tab = TABS.ksiazka; const L = fitLines(tab); const deals = recs.map(r => setup(r, tab, SHORT)).filter(Boolean);
  const normOf = u => { const l = L[u.side + cls(u.st)]; return Math.round(l.a + l.b * u.P1); };
  for (const S of [4, 8]) {
    const rep = (nm, f) => { const s = [[], []]; for (let i = 0; i + S <= deals.length; i += S) for (const w of [0, 1]) s[w].push(f(deals.slice(i, i + S), w));
      let win = 0, n = 0; for (let i = 0; i < s[0].length; i++) for (let j = 0; j < s[1].length; j += 7) if (i !== j) { n++; win += s[0][i] > s[1][j] ? 1 : s[0][i] === s[1][j] ? .5 : 0; }
      console.log(String(S).padEnd(3), nm.padEnd(12), 'mocny sr.', mean(s[0]).toFixed(1), ' prosty sr.', mean(s[1]).toFixed(1), ' mocny lepszy na innych kartach', pct(win / n), ' mocny wynik >0', pct(s[0].filter(x => x > 0).length / s[0].length), ' prosty >0', pct(s[1].filter(x => x > 0).length / s[1].length)); };
    rep('chicago', (d, w) => chicagoRound(d, w, tab));
    rep('porownawczy', (d, w) => d.reduce((a, u) => a + (u.side ? -1 : 1) * (u.t[w] - normOf(u)), 0));
  }
}

// ---- kto gra: ktora metoda wybiera strone z lepszym kontraktem. Obie strony rozgrywane tak samo (r.ns / r.ew.s, obrona automa).
if (mode === 'ktogra') {
  const tab = TABS.ksiazka, V = r => [[0, 0], [1, 0], [0, 1], [1, 1]][r.i % 4];
  const naj = (st, t) => t < 7 ? 0 : (t - 6) * 5 + st; // najwyzszy wykonalny kontrakt w swoim mianie (kolejnosc licytacji)
  for (const kto of ['ph', 'pkt', 'pktph', 'kontrakt']) for (const w of [0, 1]) {
    let red = 0, n = 0, ok = 0, my = 0, zal = 0, nasze = 0, zalO = 0, ich = 0, made = 0, game = 0; const z = [], zmin = [];
    for (const r of recs) {
      const s = strony(r, tab, SHORT), g = ktoGra(s, kto); if (g < 0) { red++; continue; } n++; if (!g) my++;
      const T = [r.ns[s[0].st][w], r.ew.s[w]], N = [naj(s[0].st, T[0]), naj(s[1].st, T[1])], lep = N[0] === N[1] ? -1 : N[0] > N[1] ? 0 : 1;
      if (lep < 0 || lep === g) ok++;
      if (lep === 0) { nasze++; if (g) zal++; } if (lep === 1) { ich++; if (!g) zalO++; }
      const q = [0, 1].map(k => score(Math.max(1, levelOf(s[k].P1, s[k].st, tab)), s[k].st, T[k], V(r)[k]));
      z.push(q[g]); if (T[g] >= s[g].lv + 6) made++; if (isGame(s[g].lv, s[g].st)) game++;
    }
    console.log(kto.padEnd(9), w ? 'prosty' : 'mocny ', 'nowe rozd.', pct(red / recs.length), ' gracie wy', pct(my / n), ' gra strona z lepszym kontraktem', pct(ok / n), ' lepszy wasz, a graja oni', pct(zal / nasze), ' lepszy ich, a gracie wy', pct(zalO / ich), ' wykonane', pct(made / n), ' dograne', pct(game / n), ' zapis grajacej strony', mean(z).toFixed(0));
  }
  // kiedy krotkosci zmieniaja strone (wzgledem PH) i kto ma wtedy racje
  const R = {}; let zm = 0, tot = 0;
  for (const r of recs) { const s = strony(r, tab, SHORT), a = ktoGra(s, 'ph'), b = ktoGra(s, 'pkt'); tot++; const d = Math.abs(s[0].P0 - 20); const x = R[d] = R[d] || [0, 0, 0, 0]; x[0]++; if (a !== b) { zm++; x[1]++; if (b >= 0) { const N = [naj(s[0].st, r.ns[s[0].st][0]), naj(s[1].st, r.ew.s[0])]; if (N[b] > N[1 - b]) x[2]++; if (N[b] < N[1 - b]) x[3]++; } } }
  console.log('zmiana strony', pct(zm / tot)); for (const d in R) console.log('  PH odlegle od 20 o', d.padStart(2), ' rozdan', R[d][0], ' zmiana', pct(R[d][1] / R[d][0]), ' nowa strona lepsza/gorsza', R[d][2] + '/' + R[d][3]);
}
