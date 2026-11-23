// shape with best lead; then regression of automa tricks on visible features
const E = require('./engine.js'), So = require('./solo.js'), X1 = require('./exp1.js'); const { S, R } = E;
const mode = process.argv[2];
if (mode === 'shape') for (const [w, n] of [[4, 8], [4, 16], [4, 24], [5, 24], [6, 24], [7, 24], [5, 10], [6, 12]]) for (const peek of [0, 1]) console.log(w + 'col', n + 'cards', 'peek', peek, X1.run({ w, n }, 600, { ...So.P, lead: 'L5', peek }, 'X'));
if (mode === 'lead') for (const [lead, leadD] of [['L5', 'L5'], ['L0', 'L5'], ['L3', 'L5'], ['L9', 'L5'], ['L10', 'L5'], ['L6', 'L6'], ['L0n', 'L5']]) console.log(lead, leadD, X1.run({ w: 5, n: 24 }, 1500, { ...So.P, lead, leadD }, 'X'));
if (mode === 'feat') { // automa declares each suit; features of tops
  const D = 500; E.setSeed(5); const tab = {}, tabNT = {};
  for (let i = 0; i < D; i++) {
    const d = E.shuffle(E.deck(7)), hand = d.slice(0, 8), ac = d.slice(8); const w = i % 2 ? 5 : 4; const tops = ac.slice(0, w);
    for (let s = 0; s < 5; s++) {
      const cols = So.build(tops, ac.slice(w));
      const st = So.mk({ seats: ['H', 'A'], hands: [hand], cols, trump: s, K: 6, declTeam: 1, lead: 1, P: { ...So.P, lead: 'L5' } });
      while (st.done < 8) { const q = st.turn; E.applyCard(st, q, q === 1 ? So.autoF(st, 1) : E.mcPlay(st, 0, 16, X1.util)); }
      const t = st.tricks[1];
      const len = tops.filter(c => S(c) === s).length, fig = tops.filter(c => S(c) === s && R(c) >= 11).length, AKo = tops.filter(c => S(c) !== s && R(c) >= 13).length, F = tops.filter(c => R(c) >= 11).length, AK = tops.filter(c => R(c) >= 13).length;
      const keys = s < 4 ? ['w' + w + ' len' + len, 'fig' + fig, 'AKoutside' + AKo, 'len+AKo ' + (len + AKo), 'F_all' + F, 'len' + len + ' F' + F, 'len+F ' + (len + F), 'fig+AKo ' + (fig + AKo), 'fig+F ' + (fig + F)] : ['NT AK' + AK, 'NT F' + F, 'NT w' + w];
      for (const k of keys) { const o = tab[k] = tab[k] || []; o.push(t); }
    }
  }
  for (const k of Object.keys(tab).sort()) { const a = tab[k], m = a.reduce((x, y) => x + y, 0) / a.length; if (a.length > 8) console.log(k.padEnd(16), 'n', String(a.length).padStart(5), 'mean', m.toFixed(2), '>=4', (a.filter(x => x >= 4).length / a.length).toFixed(2), '>=5', (a.filter(x => x >= 5).length / a.length).toFixed(2), '>=6', (a.filter(x => x >= 6).length / a.length).toFixed(2), '>=7', (a.filter(x => x >= 7).length / a.length).toFixed(2)); }
}
