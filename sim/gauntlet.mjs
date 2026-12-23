// The Gauntlet (Lee Stemkoski, 2025), solo: pomiar na silniku Stolika. node sim/gauntlet.mjs [partii] [prób]
// Pytania: ile daje dobra gra (losowy, prosty, mocny) przy każdym zestawie figur, w obu trybach.
import G, { rada, wartosc } from '../stolik/gry/gauntlet.js'; import { los } from '../stolik/wspolne/los.js';
const N = +process.argv[2] || 200, M = +process.argv[3] || 30;
for (const tryb of ['smialek', 'mistrz']) for (const trud of ['prosty', 'latwy', 'zwykly', 'trudny']) { const w = [];
  for (const kto of ['los', 'prosty', 'mocny']) { let wy = 0, zb = 0, zo = 0, dec = 0, ile = kto === 'mocny' ? N : N * 5; const t = Date.now(); for (let z = 0; z < ile; z++) { const l = los(z + 1), s = G.rozdaj({ o: { tryb, trud } }, l); while (!s.koniec) { const L = G.ruchy(s); if (L.length > 1) dec++; const R = L.filter(x => x !== 'mikstura'); G.graj(s, kto === 'los' ? (R.length ? R : L)[Math.floor(l() * (R.length || L.length))] : kto === 'prosty' ? G.szybki(s, L) : rada(s, M)); } wy += s.wygrana; zb += s.zbite; zo += s.wygrana ? s.reka.length + s.A.length : 0; }
    w.push(`${kto} ${(100 * wy / ile).toFixed(0)}% (prób ${(zb / ile).toFixed(1)}, zapas ${wy ? (zo / wy).toFixed(1) : '-'}, decyzji ${(dec / ile).toFixed(0)}, ${((Date.now() - t) / ile).toFixed(0)} ms)`); }
  console.log(tryb.padEnd(8), trud.padEnd(7), w.join(' | ')); }
