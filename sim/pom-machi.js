// Machiavelli we dwoje (jedna talia): node pom-machi.js base|rynek N  ;  node pom-machi.js lewy N
// mocny = solver (pelna przebudowa stolu, wyklada maks. kart); slaby = tylko uklady z samej reki, bez przebudowy i dokladania
const E = require('./engine.js');
const path = require('path'); const src = require('fs').readFileSync(path.join(__dirname, 'machi.js'), 'utf8');
const solve = new Function('E', src.slice(src.indexOf('function solve'), src.indexOf('function game')) + '; return solve;')(E);
const pct = (k, n) => (100 * k / n).toFixed(0) + '%', ci = (k, n) => '±' + (196 * Math.sqrt((k / n) * (1 - k / n) / n)).toFixed(0);
const S = c => (c / 13) | 0, Rk = c => c % 13 + 1; // 1..13
function layOut(must, hand, strong) {
  const may = new Uint8Array(52); for (const c of hand) may[c] = 1;
  if (strong) return solve(must, may);
  const r = solve(new Uint8Array(52), may); return r; // slaby: tylko z reki
}
function base(N, rynek) {
  let w = 0, len = 0;
  for (let g = 0; g < N; g++) {
    const X = g % 2; const d = []; for (let i = 0; i < 52; i++) d.push(i); E.shuffle(d); const H = [d.splice(0, 13), d.splice(0, 13)]; const mk = rynek ? d.splice(0, 5) : [];
    const must = new Uint8Array(52); let turn = 0, stuck = 0, t = 0;
    for (; t < 400; t++) {
      const h = H[turn], strong = turn === X; const r = layOut(must, h, strong || !!process.env.MID);
      if (r && r.n) { for (const c of r.used) { must[c] = 1; h.splice(h.indexOf(c), 1); } stuck = 0; if (!h.length) break; }
      else { // dobierz
        if (rynek && mk.length) { // wybierz karte z rynku: mocny - ta, z ktora wylozy najwiecej w nastepnej turze; slaby - pierwsza, ktora tworzy pare/sasiada z reka
          let bi = 0; if (strong) { let bv = -1; mk.forEach((c, i) => { const rr = layOut(must, h.concat([c]), true); const v = rr ? rr.n : 0; if (v > bv) { bv = v; bi = i; } }); }
          else { const i2 = mk.findIndex(c => h.some(x => Rk(x) === Rk(c) || (S(x) === S(c) && Math.abs(Rk(x) - Rk(c)) <= 2))); bi = i2 >= 0 ? i2 : 0; }
          h.push(mk.splice(bi, 1)[0]); if (d.length) mk.push(d.pop());
        } else if (d.length) h.push(d.pop()); else stuck++;
        if (stuck > 2) break;
      }
      turn = 1 - turn;
    }
    len += t; const win = !H[0].length ? 0 : !H[1].length ? 1 : (H[0].length < H[1].length ? 0 : H[1].length < H[0].length ? 1 : -1);
    if (win === X) w++; else if (win < 0) w += .5;
  }
  console.log('machiavelli 2 os', rynek ? 'rynek' : 'stos', 'mocny (przebudowa) wygrywa', pct(w, N), ci(w, N), 'tur na partie', (len / N).toFixed(0));
}
// ===== Machiavelli + lewy =====
function lewy(N, mode) {
  let w = 0, len = 0, stall = 0;
  for (let g = 0; g < N; g++) {
    const X = g % 2; const d = []; for (let i = 0; i < 52; i++) d.push(i); E.shuffle(d); const H = [d.splice(0, 8), d.splice(0, 8)]; const trump = process.env.NOTR ? -1 : S(d[d.length - 1]);
    const must = new Uint8Array(52); let lead = g % 2, t = 0;
    const beats = (a, b) => S(a) === S(b) ? (Rk(a) === 1 ? 14 : Rk(a)) > (Rk(b) === 1 ? 14 : Rk(b)) : S(a) === trump;
    const value = (h, pool, strong) => { const may = new Uint8Array(52); for (const c of h) may[c] = 1; for (const c of pool) may[c] = 1; const r = strong ? solve(must, may) : solve(new Uint8Array(52), may); return r ? r.used.filter(c => h.includes(c)).length : 0; };
    const choose = (p, led) => { const h = H[p]; let L = led === null ? h : h.filter(c => S(c) === S(led)); if (!L.length) L = h; if (L.length === 1) return L[0];
      if (p !== X) return L.reduce((a, b) => (Rk(b) === 1 ? 14 : Rk(b)) < (Rk(a) === 1 ? 14 : Rk(a)) ? b : a); // slaby: najnizsza
      // mocny: karta, ktorej najmniej zal (najmniej zmniejsza mozliwe wylozenie), a gdy moze wziac lewe z korzyscia - bierze
      let best = L[0], bv = -1e9; for (const c of L) { const h2 = h.filter(x => x !== c); let v = value(h2, [], true) - value(h, [], true) * 0;
        if (led !== null) { if (beats(c, led)) v += value(h2, [c, led], true) * 1.0 + .5; } else v += (Rk(c) === 1 || Rk(c) >= 12 || S(c) === trump ? .6 : 0) * .5;
        if (v > bv) { bv = v; best = c; } } return best; };
    for (; t < 200; t++) {
      const a = choose(lead, null); H[lead].splice(H[lead].indexOf(a), 1); const f = 1 - lead; const b = choose(f, a); H[f].splice(H[f].indexOf(b), 1);
      const win = beats(b, a) ? f : lead, los = 1 - win;
      if (d.length > 1) H[win].push(d.shift());
      // zwyciezca: pelna tura (mocny z przebudowa) z kartami lewy
      { const strong = win === X; const may = new Uint8Array(52); for (const c of H[win]) may[c] = 1; may[a] = may[b] = 1;
        const r = (strong || process.env.MID) ? solve(must, may) : solve(new Uint8Array(52), may); if (r && r.n) for (const c of r.used) { must[c] = 1; const i = H[win].indexOf(c); if (i >= 0) H[win].splice(i, 1); } }
      // przegrany: tylko dokladanie pojedynczych kart do stolu (bez wlasnych nowych ukladow); nic - dobiera
      { const h = H[los]; let added = 0; for (const c of h.slice()) { const may = new Uint8Array(52); may[c] = 1; const r = solve(must, may); if (r && r.n === 1) { must[c] = 1; h.splice(h.indexOf(c), 1); added++; } }
        if (!added && d.length > 1) h.push(d.shift()); }
      if (!H[0].length || !H[1].length) break;
      if (!d.length || d.length <= 1) { if (!H[0].length || !H[1].length) break; }
      lead = win;
    }
    len += t + 1; let wn = !H[0].length ? 0 : !H[1].length ? 1 : -1; if (wn < 0) { stall++; wn = H[0].length < H[1].length ? 0 : H[1].length < H[0].length ? 1 : -1; }
    if (wn === X) w++; else if (wn < 0) w += .5;
  }
  console.log('machiavelli + lewy 2 os: mocny wygrywa', pct(w, N), ci(w, N), 'lew na partie', (len / N).toFixed(0), 'bez zamkniecia (limit/talia)', pct(stall, N));
}
const [, , m, n] = process.argv; E.setSeed(41);
if (m === 'base') base(+n, false); if (m === 'rynek') base(+n, true); if (m === 'lewy') lewy(+n);
