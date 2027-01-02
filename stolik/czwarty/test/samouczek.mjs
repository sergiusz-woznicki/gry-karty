// node test/samouczek.mjs (w npm test): kroki samouczka: odzywki i zagrania legalne, karty z tekstu widać na stole albo właśnie zagrano, długość tekstu
import assert from 'node:assert/strict'; import * as G from '../src/gra.js'; import * as U from '../src/tutor.js'; import { KROKI, ROZDANIA, KARTA } from '../src/samouczek.js';
const RANGI = { A: 14, K: 13, Q: 12, J: 11 };
for (const [n, r] of Object.entries(ROZDANIA)) { const c = []; for (const o of r.o) { assert.ok(G.wolno(c, r.dealer, o), `${n}: odzywka ${o} po ${c}`); c.push(o); } const l = G.stanLicytacji(c, r.dealer), z = []; assert.ok(l.koniec && !l.pas);
  for (const k of U.karty(r.z)) { const s = G.stanGry(G.rozdaj(r.ziarno), l.rozgrywajacy, l.miano, z); assert.ok(G.dozwolone(s.zostalo[s.tura], s.lewa).some(x => G.taSama(x, k)), `${n}: karta ${z.length + 1}`); z.push(k); } }
for (const [i, k] of KROKI.entries()) { const r = ROZDANIA[k.r], g = `krok ${i + 1}`, t = k.t; assert.ok(t.length >= 60 && t.length <= 330, `${g}: tekst ma ${t.length} znaków`); assert.ok(!/[–—]/.test(t), `${g}: myślnik`);
  const l = G.stanLicytacji(r.o.slice(0, k.o ?? r.o.length), r.dealer); if (k.pokaz) assert.ok(!l.koniec && l.tura === 2, `${g}: nie twoja odzywka`); if (k.o === undefined) assert.ok(l.koniec, g);
  const s = l.koniec ? G.stanGry(G.rozdaj(r.ziarno), l.rozgrywajacy, l.miano, U.karty(r.z).slice(0, k.n || 0)) : null, widac = s ? [...s.zostalo[2], ...(s.dziadekWidoczny ? s.zostalo[s.dziadek] : []), ...s.lewa.map(x => x.k), ...(s.lewa.length ? [] : (s.historia.at(-1)?.lewa || []).map(x => x.k))] : G.rozdaj(r.ziarno)[2];
  for (const [, a, b] of t.matchAll(KARTA)) assert.ok(widac.some(x => x.s === '♣♦♥♠'.indexOf(b) && x.r === (RANGI[a] || +a)), `${g}: karty ${a}${b} nie widać`); }
console.log(`samouczek OK, kroków ${KROKI.length}`);
