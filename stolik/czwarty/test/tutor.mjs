// Analiza na rozdaniach, w których S gra losowo: node test/tutor.mjs [N]. Sprawdza spójność analizy i pokazuje opis dla Claude'a.
import assert from 'node:assert/strict'; import * as G from '../src/gra.js'; import * as B from '../src/bot.js'; import * as T from '../src/tutor.js'; import { SYSTEMY, licytuj } from './tmp/licytacja.mjs'; import { loadDds, Dds } from '../vendor/bridge-dds/dist/api.js';
globalThis.self = {}; const N = +process.argv[2] || 4, dds = new Dds(await loadDds()), rnd = G.los(5);
const licyt = async (f, ...a) => ({ w: f === 'licytuj' ? licytuj(...a) : SYSTEMY[a[0]][f](...a.slice(1)) });
export const gra = async (f, ...a) => {
  if (f === 'tabela') { const t = dds.CalcDDTablePBN({ cards: G.zapisPBN(a[0]) }).resTable; return { w: [0, 1, 2, 3].map(p => [3, 2, 1, 0, 4].map(m => t[m][p])) }; }
  const [d, o] = a, w = B.srednie(dds, d, { ...o, rnd: G.los(o.ziarno) }), st = G.stanGry(d.rece, d.kontrakt.rozgrywajacy, d.kontrakt.miano, d.zagrania), otw = B.ocenKarty(dds, st.zostalo, st.lewa, st.tura, st.atu); for (const x of w.karty) x.otwarte = st.lewy[st.tura & 1] + otw.find(y => G.taSama(y.k, x.k)).lewy; return { w };
};
const stat = [];
for (let i = 1; i <= N; i++) {
  const ziarno = 600 + i, dealer = i & 3, zal = [false, i % 2 > 0], rece = G.rozdaj(ziarno), o = []; let l;
  while (!(l = G.stanLicytacji(o, dealer)).koniec) { const x = licytuj('sayc', G.zapisReki(rece[l.tura], [0, 1, 2, 3]), o, 'NESW'[dealer], T.zalTekst(zal)).o; o.push(l.tura === 2 && rnd() < .3 && G.wolno(o, dealer, '2S') ? '2S' : x); }
  const z = []; if (!l.pas) { const zak = SYSTEMY.sayc.zakresy(o, 'NESW'[dealer], T.zalTekst(zal)).zakresy; while (z.length < 52) { const s = G.stanGry(rece, l.rozgrywajacy, l.miano, z), leg = G.dozwolone(s.zostalo[s.tura], s.lewa); z.push(T.mojaReka(s.tura, l.rozgrywajacy) && rnd() < .4 ? leg[Math.floor(rnd() * leg.length)] : B.zagraj(dds, { rece, zagrania: z, kontrakt: l, poPartii: zal[l.rozgrywajacy & 1], zakresy: zak }, { ms: 150, rnd }).k); } }
  const lew = l.pas ? 0 : G.stanGry(rece, l.rozgrywajacy, l.miano, z).lewy[l.rozgrywajacy & 1];
  const r = { id: `20261211-00000${i}`, rodzaj: 'rober', system: 'sayc', ziarno, dealer, zal, o, z: z.map(T.kod).join(''), samOd: null, wynik: { lew, w: l.pas ? 0 : G.zapis(l, lew, zal[l.rozgrywajacy & 1]) * (l.rozgrywajacy & 1 ? -1 : 1) } };
  r.analiza = await T.analizuj(r, { licyt, gra }, { ms: 400 }); const a = r.analiza; stat.push(r);
  assert.deepEqual(T.karty(r.z).map(T.kod).join(''), r.z); assert.ok(a.strata >= 0 && a.karty.length <= a.decyzji); for (const x of a.licytacja) assert.notEqual(x.moja, x.sys);
  if (!l.pas) { const p = T.najlepszy(a.tabela, 0, zal[0]); assert.ok(!p || p.t >= p.w + 6); assert.equal(a.tabela[l.rozgrywajacy][l.miano], 13 - Math.max(...B.ocenKarty(dds, rece, [], (l.rozgrywajacy + 1) & 3, l.miano).map(x => x.lewy))); }
  const t = T.opisRozdania(r); if (i <= 2) console.log(t + '\n'); console.log(i, 'długość linku', T.link(T.prosba(t)).length, '| decyzji', a.decyzji, 'strata', a.strata, 'błędy', a.karty.length, 'odzywki', a.licytacja.map(x => x.moja + '/' + x.sys + ' ' + x.ocena).join(', '));
}
console.log(T.opisStatystyki(T.statystyka(stat)));
