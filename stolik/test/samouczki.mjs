// Samouczki (samouczki/<id>.js): każdy ruch legalny, każda ramka na ekranie, karty i liczby z tekstu widoczne dla gracza. node test/samouczki.mjs [id...] (SPEC=mumin|allin). W Chrome: test/samouczki-ekran.mjs
import assert from 'node:assert/strict'; import { existsSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { LISTA } from './lista.mjs'; import { KARTA, scena, tekst, wszystkie } from '../wspolne/samouczek.js'; import { klucz, kto } from '../wspolne/bot.js'; import { los } from '../wspolne/los.js';
import { domyslne, nazwy, nowyMecz, obraz, podziel, przedRuchem, reka, wpis } from '../wspolne/stol.js';
export const bezHTML = h => String(h).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(), ciasno = h => String(h).replace(/<[^>]*>/g, '').replace(/\s+/g, '');
export function krok(G, S, i) { const c = scena(S, i), m = nowyMecz(G, { ...domyslne(G), ...c.o }, c.zm), s = G.rozdaj(m, los(c.z)), N = nazwy(G, m), log = []; if (c.uklad) c.uklad(s, m);
  const wolno = (r, gdzie) => assert.ok(!s.koniec && G.ruchy(s).some(x => klucz(x) === klucz(r)), `${G.id} krok ${i + 1}${gdzie}: nielegalny ruch ${JSON.stringify(r)}`);
  for (const r of c.przed) { wolno(r, ' (wcześniej)'); G.graj(s, r); }
  for (const r of c.ruchy) { wolno(r, ''); const p = s.tura, moj = kto(G, s) === 0, o = G.opis && G.opis(s, r), przed = s.ost, pre = moj ? null : przedRuchem(G, s, r), r0 = reka(s, 0); G.graj(s, r); const t = wpis(G, s, m, r, p, przed, o, moj, pre, 0, r0); if (t) log.push(...t.map(x => x.replace(/^@/, N[p] + ': '))); }
  return { m, s, log }; }
export function ekranKroku(G, S, i) { const { m, s, log } = krok(G, S, i), k = wszystkie(S)[i], zazn = k.wybrane || [], o = obraz(G, s, m, 0, { zazn }), d = o.gram ? podziel(G, s, G.ruchy(s), zazn) : { przyciski: [], gotowy: null }, L = k.log === false ? [] : log.slice(-5);
  const h = o.gora + Object.values(o.gracze).join(' ') + o.srodek + o.reka + (s.koniec ? G.wynik(s).opis || '' : ''), dol = (o.gram && o.w.pytanie ? o.w.pytanie : '') + L.join(' ') + d.przyciski.map(r => G.etykieta ? G.etykieta(s, r) : r).join(' '); return { h, caly: h + dol, tekst: bezHTML(h + dol), log: L.map(bezHTML).join(' · '), info: o.w.info || [], przyciski: d.przyciski, mozna: d.mozna, gotowy: d.gotowy, s }; }
function sprawdz(G, S) {
  const W = wszystkie(S); assert.ok(S.kroki.length >= 3 && S.kroki.length <= 12, `${G.id}: kroków ${S.kroki.length}`); assert.ok(W[0].z !== undefined, `${G.id}: krok 1 bez ziarna`); for (const [k, v] of Object.entries({ ...S.o, ...S.start })) assert.ok(G.opcje.find(o => o.id === k)?.lista.some(x => x[0] === v), `${G.id}: opcja ${k}=${v}`);
  for (const [i, k] of W.entries()) { const gdzie = `${G.id} krok ${i + 1}`, e = ekranKroku(G, S, i); for (const [a, v] of Object.entries(k.o || {})) assert.ok(G.opcje.find(o => o.id === a)?.lista.some(x => x[0] === v), `${gdzie}: opcja ${a}=${v}`);
    const goly = bezHTML(k.t); assert.ok(goly.length >= 30 && goly.length <= 330, `${gdzie}: tekst ma ${goly.length} znaków (30-330)`); assert.ok(!/[–—]|undefined/.test(goly), `${gdzie}: myślnik albo undefined`);
    for (const p of k.pokaz || []) { const jest = /^r:/.test(p) ? e.przyciski.some(r => String(klucz(r)) === p.slice(2)) : /^info:\d+$/.test(p) ? +p.slice(5) < e.info.length : /^[a-zA-Z]+-?\d*$/.test(p) ? e.h.includes(`data-t="${p}"`) : /^[.#]/.test(p); assert.ok(jest, `${gdzie}: nie ma na ekranie ${p}`); }
    if (k.wybrane) assert.ok(e.gotowy || k.wybrane.every(t => e.h.includes(`data-t="${t}"`)), `${gdzie}: nie da się zaznaczyć ${k.wybrane}`);
    if (k.wybrane) for (const p of k.pokaz || []) assert.ok(!/^k\d+$/.test(p) || k.wybrane.includes(p), `${gdzie}: ramka na niezaznaczonej karcie ${p} wygląda jak zaznaczenie`);
    const widac = ciasno(e.caly), ogol = new Set(k.ogolnie || []); for (const [x, r, z] of goly.matchAll(KARTA)) assert.ok(ogol.has(x) || widac.includes(ciasno(tekst(x))) || e.h.includes(`data-t="k${'♣♦♥♠'.indexOf(z) * 16 + ({ J: 11, Q: 12, K: 13 }[r] || +r)}"`), `${gdzie}: karty ${x} nie widać na stole (ogolnie: ['${x}'], gdy to zdanie o regule)`);
    for (const [, x] of k.t.matchAll(/<b>([^<]*\d[^<]*)<\/b>/g)) assert.ok(widac.includes(ciasno(tekst(x))), `${gdzie}: nie widać na stole „${x}”`); }
  return W.length; }
if (process.argv[1] === fileURLToPath(import.meta.url)) { const tylko = process.argv.slice(2), bez = []; let n = 0, kr = 0;
  for (const { id, sciezka } of LISTA) { if (tylko.length && !tylko.includes(id)) continue; if (!existsSync(`samouczki/${id}.js`)) { bez.push(id); continue; } const G = (await import(sciezka)).default, S = (await import(`../samouczki/${id}.js`)).default; kr += sprawdz(G, S); n++; }
  console.log(`samouczki OK: gier ${n}, kroków ${kr}; bez samouczka ${bez.length}${tylko.length ? '' : ': ' + bez.join(' ')}`); }
