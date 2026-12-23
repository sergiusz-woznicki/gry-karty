// Pokrewne gry do Menu (pod znacznikami gry, nad przyciskami), dla build.mjs, spec/build.mjs i czwarty/build.mjs. Tylko gry, które są na Stoliku; linki względne od strony gry.
//  * Podobne: z innych grup strony głównej, jak dawniej w spisie papierowym (zbior.py, podobne_auto): wspólne mechaniki bez tej, która wyznacza grupę (Jaccard),
//    plus 0,3 za wspólny tryb i 0,2 za wspólną liczbę graczy; tylko przy choć jednej wspólnej mechanice, do 3, nie więcej niż 0,3 poniżej najlepszej.
//  * Wersja tematyczna: linia „Wersja tematyczna [gra] (...): Nazwa, coop-klimat-....txt” w nagłówku zasad; w drugą stronę (w kolekcji) „W stronę”.
import { readFileSync, readdirSync } from 'node:fs'; import { SPIS } from '../gry/spis.js'; import { KOLEKCJE } from '../spec/kolekcje.js'; import { dane, OSOBA, wpisGry } from './dane.mjs';
const norm = x => x.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const zakres = t => { const z = new Set(); for (const c of t.split(/,\s*/)) { const [a, b] = c.split('-').map(Number); for (let i = a; i <= (b || a); i++) z.add(i); } return z; };
const GLOWNE = [], KOL = [];
for (const [i, { gry }] of SPIS.entries()) for (const g of gry) {
  if (g.gotowa) { GLOWNE.push({ id: g.id, nazwa: g.nazwa, plik: null, grupa: 'brydz', d: dane(g.dane) }); continue; }
  const G = (await import(`../gry/${g}.js`)).default, w = wpisGry(G); GLOWNE.push({ id: G.id, nazwa: G.nazwa, plik: G.plik, grupa: i === 0 ? 'brydz' : w ? (w.sek === 'B' ? 'D' : w.sek) : 'inne', d: dane(w ? w.dane : G.dane) });
}
for (const K of KOLEKCJE) for (const { gry } of K.SPIS) for (const id of gry) { const G = (await import(`../spec/${K.id}/${id}.js`)).default; KOL.push({ id, kol: K.id, nazwa: G.nazwa, plik: G.plik }); }
// mechanika wyznaczająca grupę: najczęstsza w niej (poza grupą nic nie mówi)
const RDZEN = {}; { const c = {}; for (const x of GLOWNE) if (x.d) for (const m of x.d.mech.split(' ').filter(Boolean)) { const t = c[x.grupa] ||= {}; t[m] = (t[m] || 0) + 1; } for (const [k, t] of Object.entries(c)) RDZEN[k] = Object.entries(t).sort((a, b) => b[1] - a[1])[0][0]; }
const mech = x => new Set(x.d.mech.split(' ').filter(m => m && m !== RDZEN[x.grupa])), tryby = x => new Set(x.d.tryby.replace(/\*/g, '').split(/\s+/).filter(Boolean)), czesc = (A, B) => [...A].filter(y => B.has(y)).length, suma = (A, B) => new Set([...A, ...B]).size;
function podobne(x) {
  if (!x.d) return []; const A = mech(x), T = tryby(x), O = zakres(x.d.os), out = [];
  for (const y of GLOWNE) { if (y === x || !y.d || y.grupa === x.grupa || norm(y.nazwa) === norm(x.nazwa)) continue; const B = mech(y), j = czesc(A, B) / Math.max(1, suma(A, B)); if (!j) continue; out.push([j + .3 * czesc(T, tryby(y)) / suma(T, tryby(y)) + .2 * (czesc(O, zakres(y.d.os)) > 0), y]); }
  out.sort((a, b) => b[0] - a[0] || GLOWNE.indexOf(a[1]) - GLOWNE.indexOf(b[1])); if (out.length) return out.slice(0, 3).filter(t => t[0] >= out[0][0] - .3).map(t => t[1]);
  const f = x.plik && x.plik.split('/').pop().replace('.txt', ''); return (RECZNIE[f] || []).flatMap(p => GLOWNE.filter(y => y !== x && y.plik && y.plik.endsWith('/' + p + '.txt')));
}
// bez wspólnej mechaniki z inną grupą: ręcznie, jak POD w pdf/src/zbior.py (plik zasad -> pliki podobnych)
const RECZNIE = { 'tt-oh-hell': ['tt-polbrydz', 'tt-358'], 'tt-spades': ['tt-500'], 'wsp-haggis': ['uk-machiavelli', 'inne-trzy-rzedy'], 'tt-regicide': ['solo-cztery-stosy', 'tt-crew'], 'inne-rozkaz': ['inne-cuttle'], 'solo-area-52': ['mix-kasyno-scopa'], 'solo-scoundrel': ['solo-black-hole', 'solo-freecell'],
  'solo-cztery-stosy': ['tt-crew'], 'mix-kasyno-scopa': ['solo-card-capture', 'solo-area-52'], 'inne-kamienice': ['inne-gops'], 'inne-patroni': ['inne-front'] };
// wersje tematyczne z nagłówka zasad (przed „W skrócie”): [plik kolekcji, nazwa]; linia z nazwą gry („Wersja tematyczna Black Hole”) tylko dla tej gry
const naglowek = plik => readFileSync(new URL(`../../gry/${plik}`, import.meta.url), 'utf8').split(/\nW skrócie/)[0];
const tematyczne = x => !x.plik ? [] : [...naglowek(x.plik).matchAll(/^Wersja tematyczna(?: ([^(:\n]+?))? \([^)\n]*\): (.+?), (coop-klimat-[\w-]+\.txt)/gm)].map(m => [m[3], m[2], (m[1] && !norm(x.nazwa).startsWith(norm(m[1])) && !norm(m[1]).startsWith(norm(x.nazwa)) ? ` (z ${m[1]})` : '')]);
const adres = (z, y) => (z.kol ? '../../' : '../') + (y.kol ? `${y.kol}/` : '') + `${y.id}/`;
/** [[nagłówek, [[nazwa, href|null], ...]], ...] dla strony gry (kol: id kolekcji albo brak). */
export function pokrewne(id, kol = null) {
  const out = [];
  if (!kol) { const x = GLOWNE.find(g => g.id === id); if (!x) return out; const p = podobne(x); if (p.length) out.push(['Podobne z innych grup', p.map(y => [y.nazwa, adres(x, y)])]);
    for (const a of (x.d?.autor || []).filter(OSOBA)) { const y = GLOWNE.filter(g => g !== x && g.d?.autor.includes(a)); if (y.length) out.push([a, y.map(g => [g.nazwa, adres(x, g)])]); }
    const t = tematyczne(x).map(([f, n, z]) => { const y = KOL.find(k => k.plik.endsWith('/' + f)); return y ? [y.nazwa + z, adres(x, y)] : [`${n}${z} (jeszcze nie na Stoliku)`, null]; }); if (t.length) out.push(['Wersja tematyczna', t]); return out; }
  const x = KOL.find(k => k.id === id && k.kol === kol); if (!x) return out; const f = x.plik.split('/').pop(), baza = GLOWNE.filter(g => tematyczne(g).some(t => t[0] === f));
  if (baza.length) out.push(['W stronę', baza.map(y => [y.nazwa, adres(x, y)])]); return out;
}
// Linki w zasadach: nazwa pliku zasad w tekście (xxx.txt) -> strona tej gry z otwartymi zasadami (#zasady). Dodatek = plik <plik gry>-coś.txt, który sam nie jest grą
// (tt-polbrydz-ext.txt): wklejony pod zasadami swojej gry, link do niego #zasady:plik. Tekst .txt zostaje źródłem; powiązania czyta się z nazw plików.
const GRY_DIR = new URL('../../gry/', import.meta.url), WSZYSTKIE = [...GLOWNE, ...KOL].filter(x => x.plik), nazwa = p => p.split('/').pop(), baza = p => nazwa(p).replace(/\.txt$/, '');
const DODATKI = new Map(); for (const d of ['wybrane', 'spec-coop-klimat']) for (const f of readdirSync(new URL(d + '/', GRY_DIR))) { if (!f.endsWith('.txt') || WSZYSTKIE.some(x => nazwa(x.plik) === f)) continue; const w = WSZYSTKIE.filter(x => f.startsWith(baza(x.plik) + '-')).sort((a, b) => b.plik.length - a.plik.length)[0]; if (w) DODATKI.set(f, { plik: `${d}/${f}`, gra: w }); }
// każde zasady mówią w nagłówku, jaką talią się gra (linia „Talia: 52k, bez jokerów.”): bez tego budowa staje
for (const d of ['wybrane', 'spec-coop-klimat']) for (const f of readdirSync(new URL(d + '/', GRY_DIR))) if (f.endsWith('.txt') && f !== 'coop-klimat-karty.txt' && !/^Talia: \S/m.test(naglowek(`${d}/${f}`))) throw new Error(`gry/${d}/${f}: brak linii „Talia: ...” w nagłówku zasad`);
/** { linki: { 'plik.txt': href }, dodatki: [[plik, tekst]] } dla zasad gry id (kol: id kolekcji albo brak) */
export function zasadyGry(id, kol = null) {
  const x = kol ? KOL.find(k => k.id === id && k.kol === kol) : GLOWNE.find(g => g.id === id), out = { linki: {}, dodatki: [] }; if (!x || !x.plik) return out;
  for (const [f, d] of DODATKI) if (d.gra === x) out.dodatki.push([f, readFileSync(new URL(d.plik, GRY_DIR), 'utf8')]);
  const teksty = [readFileSync(new URL(x.plik, GRY_DIR), 'utf8'), ...out.dodatki.map(d => d[1])];
  for (const f of new Set(teksty.flatMap(t => t.match(/[\w-]+\.txt/g) || []))) { if (f === nazwa(x.plik)) continue; const y = WSZYSTKIE.find(g => nazwa(g.plik) === f), d = DODATKI.get(f);
    if (y) out.linki[f] = adres(x, y) + '#zasady'; else if (d) out.linki[f] = d.gra === x ? '#zasady:' + f : adres(x, d.gra) + '#zasady:' + f; }
  return out;
}
export const _dlaTestow = { GLOWNE, KOL, RDZEN, DODATKI };
