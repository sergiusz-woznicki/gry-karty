// Latarnie (Muminki): Zaciag koop, wrog = Buka. node latarnie.js N nP [opcje]
// kolory: 0 c latarnia (palisada), 1 d spizarnia (zloto), 2 h cieplo (leczenie), 3 s swiatlo (ogrzewa Buke = obrazenia)
// postacie: K Muminek (dobierz 1), Q Migotka (podejrzyj Buke: wierzch na spod, jesli grozny), J Mala Mi (swiatlo mija mgle), J Tatus (karta z zuzytych do reki)
// jokery (raz na gre, wspolne): Wloczykij (Buka pomija ruch), Ryjek (darmowa karta z rynku), Hatifnatowie (+5 swiatla), Bobek (zdejmij mgle)
// opcje: clife (wspolne cieplo), elife (chlod Buki), ev (ile kart Buki po turze), pw 1 (moce postaci), jk 1 (jokery), noc (numer nocy kampanii: +5 chlodu za noc)
const E = require('./engine.js'); const { S, R } = E;
const DEF = { hand: 5, clife: 30, elife: 0, ev: 1, pw: 1, jk: 1, noc: 1, fig: 6, mk: 5, smart: 1 };
const cost = (c, o) => R(c) > 10 ? o.fig : R(c);
function power(cards) { const P = [0, 0, 0, 0]; for (let s = 0; s < 4; s++) { const n = cards.filter(c => S(c) === s && R(c) <= 10).map(R), f = cards.filter(c => S(c) === s && R(c) > 10).length; if (!n.length && !f) continue; let v = n.length ? Math.max(...n) + (n.length - 1) : 0; if (f) v = n.length ? v * 2 : 1; P[s] = v; } return P; }
function game(nP, o, st) {
  // karta: s*16+r, deck bit 64 = talia z roslinami (J = Tatus), bez = fioletowa (J = Mala Mi)
  const mk = []; for (let k = 0; k < 2; k++) for (let s = 0; s < 4; s++) for (let r = 3; r <= 13; r++) mk.push(k * 64 + s * 16 + r);
  const RR = c => c & 15, SS = c => (c >> 4) & 3, PL = c => c >= 64;
  const lo = E.shuffle(mk.filter(c => RR(c) <= 6)), hi = E.shuffle(mk.filter(c => RR(c) > 6)); let deck = hi.concat(lo);
  const row = []; const fill = () => { while (row.length < o.mk && deck.length) row.push(deck.pop()); }; fill();
  const P = []; for (let p = 0; p < nP; p++) { const d = []; for (let s = 0; s < 4; s++) d.push((p & 1) * 64 + s * 16 + 1, (p & 1) * 64 + s * 16 + 2); for (let b = 0; b < (o.bon || 0); b++) d.push((p & 1) * 64 + ((b + p) % 4) * 16 + 8); P.push({ d: E.shuffle(d), x: [], pal: 0, palc: null }); }
  let life = o.clife, en = o.elife || ({ 1: 75, 2: 60, 3: 45 })[nP] + (o.noc - 1) * (o.step || 5), wall = 0; const J = {}; if (o.jk) ['w', 'r', 'h', 'b'].slice(0, o.jn === undefined ? 4 : o.jn).forEach(k => J[k] = 1);
  const draw = (p, n) => { const r = []; for (let i = 0; i < n; i++) { if (!p.d.length) { if (!p.x.length) break; p.d = E.shuffle(p.x); p.x = []; } r.push(p.d.pop()); } return r; };
  for (let t = 0; t < 400; t++) { const p = P[t % nP]; let h = draw(p, o.hand); const used = [0, 0, 0, 0];
    for (let k = 0; k < 6; k++) { const s = [0, 1, 2, 3].find(s => !used[s] && h.filter(c => SS(c) === s).length >= 2); if (s === undefined) break; used[s] = 1; h.push(...draw(p, 1)); }
    let skipWall = false, peek = false;
    if (o.pw) { if (h.some(c => RR(c) === 13)) h.push(...draw(p, 1)); if (h.some(c => RR(c) === 11 && PL(c)) && p.x.length) { p.x.sort((a, b) => RR(b) - RR(a)); h.push(p.x.shift()); } if (h.some(c => RR(c) === 11 && !PL(c))) skipWall = true; if (h.some(c => RR(c) === 12)) peek = true; }
    const hs = h.map(c => SS(c) * 16 + RR(c)); const pw = power(hs); let bonus = 0;
    for (const s of [0, 2, 3]) { const n = hs.filter(c => S(c) === s).length; if (!n) continue; const use = s === 0 ? pw[0] >= 3 && p.pal < pw[0] : s === 2 ? o.clife - life >= pw[2] * .7 && pw[2] > n : (pw[3] > (skipWall ? 0 : wall) && (pw[3] > n + 1 || en <= pw[3])); if (!use) { bonus += n; pw[s] = 0; } }
    let left = h.slice(); if (pw[0]) { const c = left.filter(x => SS(x) === 0 && RR(x) <= 10).sort((a, b) => RR(b) - RR(a))[0]; if (c !== undefined && RR(c) >= 3 && p.pal < RR(c)) { if (p.palc !== null) p.x.push(p.palc); p.pal = RR(c); p.palc = c; left.splice(left.indexOf(c), 1); } }
    life = Math.min(o.clife, life + pw[2]); let light = pw[3]; if (J.h && en - light <= 5 && en - light > 0) { light += 5; J.h = 0; } if (J.b && wall >= 6 && light) { wall = 0; J.b = 0; }
    if (light) { en -= Math.max(0, light - (skipWall ? 0 : wall)); if (!skipWall) wall = 0; } if (en <= 0) return [1, t, deck.length];
    let g = pw[1] + bonus; if (J.r && row.some(c => RR(c) >= 9) && t > 3 * nP) { const c = row.sort((a, b) => cost(b, o) - cost(a, o))[0]; row.shift(); p.x.push(c); fill(); J.r = 0; }
    for (; ;) { const c = row.filter(c => cost(c, o) <= g); if (!c.length) break; let b = null, bv = -1; for (const x of c) { const v = [2, 3, 2, 3][SS(x)] * (RR(x) > 10 ? 7 : RR(x)) + E.rnd(); if (v > bv) { bv = v; b = x; } } if (bv < 2) break; g -= cost(b, o); row.splice(row.indexOf(b), 1); p.x.push(b); fill(); }
    const k = left.filter(c => RR(c) <= 2 && !(SS(c) === 1 && t < 7 * nP)).sort((a, b) => RR(a) - RR(b))[0]; if (k !== undefined && p.d.length + p.x.length + left.length > 7) left.splice(left.indexOf(k), 1); p.x.push(...left);
    // Buka
    for (let e = 0; e < o.ev; e++) { if (!deck.length) return [0, t, 0]; if (J.w && life <= 12) { J.w = 0; break; }
      let c = deck.pop(); if (peek && e === 0 && (SS(c) === 3 || SS(c) === 2) && RR(c) >= 8 && deck.length) { deck.unshift(c); c = deck.pop(); peek = false; }
      const v = Math.min(10, RR(c)), s = SS(c);
      if (s === 3) { let d = v; if (p.pal) { d = Math.max(0, d - p.pal); p.x.push(p.palc); p.pal = 0; p.palc = null; } life -= d; } else if (s === 2) en = Math.min(en + v, 999); else if (s === 0) wall = Math.max(wall, v); else { if (row.length) { row.sort((a, b) => cost(b, o) - cost(a, o)); row.shift(); fill(); } }
      if (life <= 0) return [0, t, deck.length]; } }
  return [0, 400, 0];
}
const a = process.argv; E.setSeed(21); const N = +a[2], nP = +a[3], o = { ...DEF, ...(a[4] ? JSON.parse(a[4]) : {}) };
let win = 0, t = 0; for (let i = 0; i < N; i++) { const r = game(nP, o); win += r[0]; t += r[1]; }
console.log('latarnie', nP, 'os', a[4] || '', 'wygrane', (100 * win / N).toFixed(0) + '%', 'tur', (t / N).toFixed(0));
