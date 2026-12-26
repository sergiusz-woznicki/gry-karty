// Sandcastle Solitaire (Austin Palmer, 2023), solo: dobierasz 1-7 kart i kładziesz je po kolei na sąsiednie kolumny, przypływ zabiera karty. Zasady: gry/wybrane/solo-sandcastle.txt, pomiary: sim/sandcastle.mjs.
// s.kol: [{ o: odkryte karty od góry, z: zakryte po zawaleniu, d: ozdoba albo null }]; ozdobiona kolumna jest gotowa: kładąc karty, przeskakuje się ją. s.rece w kolejności kładzenia, s.poz: kolumna z ostatnio położoną kartą.
// Fazy: dobierz ('1'-'7'), gra ('odwroc', { c: 3 } pierwsza karta na kolumnę 3), strona ('lewo', 'prawo'), ozdoba ({ k, m: 'c3' }, 'bez').
import { R, S, karta, karty, kart, ranga, talia, usun, ZNAK, ile_ } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const OZDOB = 4, WYSOKO = 16; const nazwa = k => ranga(R(k)) + ZNAK[S(k)], sumO = (t, f = () => true) => t.reduce((a, x) => a + (f(x) ? x.o.length : 0), 0), nowa = () => ({ o: [], z: [], d: null }), kolumn = n => ile_(n, 'kolumna', 'kolumny', 'kolumn');
export const stoi = s => s.kol.filter(x => x.o.length).length, fala = s => Math.ceil(stoi(s) / 2), odkryte = s => sumO(s.kol) + (s.koniec ? s.kol.filter(x => x.d !== null).length : 0), pasuje = (gora, k) => R(k) > R(gora) || S(k) === S(gora);
export const ozdobione = s => ({ ile: s.kol.filter(x => x.d !== null).length, kart: sumO(s.kol, x => x.d !== null) });
export const wygrana = s => { const x = ozdobione(s); return odkryte(s) > s.kosz.length && (!s.ozd || (x.ile === OZDOB && x.kart >= WYSOKO)); };
function poloz(s, i, k) { const x = s.kol[i]; x.o.push(k); const n = x.o.length; s.poz = i; if (n > 1 && !pasuje(x.o[n - 2], k)) { s.zaw.push(n); x.z.push(...x.o); x.o = []; } }
function obok(s, d) { let i = s.poz + d; while (s.kol[i]?.d != null) i += d; if (i < 0) { s.kol.unshift(nowa()); i = 0; } else if (i >= s.kol.length) s.kol.push(nowa()); return i; }
const starty = s => { const L = s.kol.flatMap((x, i) => x.d === null ? [i] : []); return L.length ? L : [-1, s.kol.length]; };
function pierwsza(s, i) { if (i < 0) { s.kol.unshift(nowa()); i = 0; } else if (i >= s.kol.length) s.kol.push(nowa()); poloz(s, i, s.rece.shift()); }
const reszta = (s, d) => { while (s.rece.length) poloz(s, obok(s, d), s.rece.shift()); };
const ozdoby = s => s.dek.flatMap(k => s.kol.flatMap((x, i) => x.d === null && x.o.length && pasuje(x.o.at(-1), k) ? [{ k, m: 'c' + i }] : []));
function poKartach(s) { if (s.zaw.length) s.zd.push(`zawala się ${kolumn(s.zaw.length)}, zakrywasz ${kart(s.zaw.reduce((a, b) => a + b, 0)).replace('karta', 'kartę')}`); s.zaw = []; if (ozdoby(s).length) { s.faza = 'ozdoba'; return; } przyplyw(s); }
function przyplyw(s) {
  let m = fala(s); const z = s.t.splice(Math.max(0, s.t.length - m)).reverse(), zam = []; s.kosz.push(...z); m -= z.length;
  while (m > 0) { const x = s.kol.filter(y => y.o.length).sort((a, b) => (a.d !== null) - (b.d !== null) || b.o.length - a.o.length)[0]; if (!x) break; const k = x.o.pop(); zam.push(k); m--; } s.kosz.push(...zam);
  s.zd.push(`<b>Przypływ</b> zabiera ${z.length ? `z talii ${karty(z)}` : ''}${z.length && zam.length ? ', ' : ''}${zam.length ? `z zamku ${karty(zam)}` : ''}`); s.faza = 'dobierz'; s.poz = null; s.odwr = false; if (!s.t.length) s.koniec = true;
}
// Rada: dogrywki na lekkim stanie. Kolumna { r, c: wierzch, n: ile odkrytych, d: gotowa }; każdą możliwość sprawdza na tych samych tasowaniach.
export const USTAW = { prob: 100, bez: '' }, lekkie = s => ({ k: s.kol.map(x => ({ r: x.o.length ? R(x.o.at(-1)) : 0, c: x.o.length ? S(x.o.at(-1)) : 0, n: x.o.length, d: x.d !== null })), o: s.kosz.length, z: s.dek.slice(), ozd: s.ozd });
const WAGA_OZD = .02, PROG_OZD = 5, KOL_OZD = 4; // dostrojone: bez premii za wysokie kolumny (KOL_OZD) bot nie wygrywał wcale, z 1 wygrywał 46%, z 4 61%
const PUSTA = { r: 0, c: 0, n: 0, d: false }, naK = (q, x) => !q.n || R(x) > q.r || S(x) === q.c ? { r: R(x), c: S(x), n: q.n + 1, d: false } : PUSTA;
function uloz(k0, h, st, d) { const k = k0.slice(); let i = st; for (const x of h) { while (k[i]?.d) i += d; if (i < 0) { k.unshift(PUSTA); i = 0; } else if (i >= k.length) k.push(PUSTA); k[i] = naK(k[i], x); i += d; } return k; }
const jakosc = (k, ozd) => { let v = 0, st = 0; for (const x of k) if (x.n) { st++; if (x.d) { v += x.n; continue; } const p = (4 * (13 - x.r) + x.r - 1) / 52; v += x.n * (.75 + .25 * p) + p * .6; if (ozd) v += KOL_OZD * Math.max(0, Math.min(x.n, 5) - 1); } return v - st * .25; };
const klK = k => k.map(q => q.n ? `${q.r}.${q.c}.${q.n}${q.d ? 'd' : ''}` : '-').join(' ');
function ulozenia(k, h, odwr = true) { const L = [], w = new Set(), st = k.flatMap((x, i) => x.d ? [] : [i]); for (const o of odwr && h.length > 1 ? [false, true] : [false]) { const g = o ? h.slice().reverse() : h; for (const i of st.length ? st : [-1, k.length]) for (const d of h.length > 1 ? [1, -1] : [1]) { const y = uloz(k, g, i, d), z = klK(y); if (!w.has(z)) { w.add(z); L.push({ k: y, o, i, d }); } } } return L; }
const doOzd = x => { const L = []; for (const c of x.z) x.k.forEach((q, i) => { if (q.n && !q.d && (R(c) > q.r || S(c) === q.c)) L.push([c, i]); }); return L; };
const ozdob = (x, [c, i]) => { x.k = x.k.slice(); x.k[i] = { ...x.k[i], d: true }; x.z = x.z.filter(y => y !== c); };
function samOzdob(x, t) { if (!x.z.length) return; let g = 0; for (const q of x.k) if (q.d) g += q.n; const prog = Math.min(PROG_OZD, (WYSOKO - g) / x.z.length), L = doOzd(x); let b = null, bn = t.length < 12 ? Math.min(prog, 3) - .01 : prog - .01; for (const r of L) if (x.k[r[1]].n > bn) { bn = x.k[r[1]].n; b = r; } if (b) ozdob(x, b); }
function falaL(x, t) { let m = 0; for (const q of x.k) if (q.n) m++; m = Math.ceil(m / 2); const z = Math.min(m, t.length); t.length -= z; x.o += m; x.zabr = m - z; }
function dograj(x, t, l) {
  while (t.length) { const h = t.splice(-Math.min(t.length, 3 + Math.floor(l() * 4))); let b = null, bv = -99; for (const y of ulozenia(x.k, h)) { const v = jakosc(y.k, x.ozd) + l() * .2; if (v > bv) { bv = v; b = y.k; } } x.k = b; samOzdob(x, t); falaL(x, t); }
  let n = -x.zabr || 0, g = 0, kg = 0; for (const q of x.k) { n += q.n; if (q.d) { g++; kg += q.n; } } const r = n + g - x.o; return x.ozd ? (r > 0 && g === OZDOB && kg >= WYSOKO ? 1 : 0) + r * .005 + Math.min(kg, WYSOKO) * WAGA_OZD - (g < OZDOB ? .02 : 0) : (r > 0 ? 1 : 0) + r * .01;
}
function najlepszy(M, t0, l, zagraj) { const v = M.map(() => 0); for (let j = 0; j < USTAW.prob; j++) { const t = tasuj(t0.slice(), l), z = Math.floor(l() * 1e9); M.forEach((r, i) => { const l2 = los(z), t2 = t.slice(), x = zagraj(r, t2, l2); v[i] += dograj(x, t2, l2); }); } return M[v.indexOf(Math.max(...v))]; }
function rada(s, l) {
  const x0 = lekkie(s), f = s.faza; if (s.koniec) return null; const po = (k, t) => { const x = { ...x0, k }; samOzdob(x, t); falaL(x, t); return x; }, odwr = USTAW.bez !== 'odwraca';
  if (f === 'dobierz') return USTAW.bez === 'ile' ? String(Math.min(4, s.t.length)) : najlepszy(G.ruchy(s), s.t, l, (r, t, l2) => { const h = t.splice(-r); let b = null, bv = -99; for (const y of ulozenia(x0.k, h, odwr)) { const v = jakosc(y.k, x0.ozd) + l2() * .2; if (v > bv) { bv = v; b = y.k; } } return po(b, t); });
  if (f === 'gra') { const L = ulozenia(x0.k, s.rece, !s.odwr && odwr), b = USTAW.bez === 'kolumna' ? L[Math.floor(l() * L.length)] : najlepszy(L, s.t, l, (y, t) => po(y.k, t)); return b.o ? 'odwroc' : { c: b.i }; }
  if (f === 'strona') return najlepszy(['lewo', 'prawo'], s.t, l, (r, t) => { const d = r === 'lewo' ? -1 : 1; return po(uloz(x0.k, s.rece, s.poz + d, d), t); });
  return najlepszy(G.ruchy(s), s.t, l, (r, t) => { const x = { ...x0 }; if (r !== 'bez') ozdob(x, [r.k, +r.m.slice(1)]); falaL(x, t); return x; });
}
const skutek = (s, d) => { const t = kopia(s); reszta(t, d); const n = t.zaw.length; return `${n ? `zawali ${n}` : 'nic nie zawali'}, odkrytych ${sumO(t.kol)}, przypływ ${fala(t)}`; };
const G = {
  id: 'sandcastle', nazwa: 'Sandcastle Solitaire', krotko: 'Zamek z piasku: sam wybierasz, ile kart dobrać, i kładziesz je po kolei na sąsiednie kolumny, zanim zabierze je przypływ', plik: 'wybrane/solo-sandcastle.txt',
  wersja: 'gra podstawowa i trudniejsza z ozdobami, bez jokerów. Stolik pokazuje skutek położenia kart w lewo i w prawo.',
  opcje: [{ id: 'wariant', nazwa: 'Wariant', lista: [['zwykly', 'zwykły'], ['ozdoby', 'trudniej: z ozdobami']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const t = tasuj(talia(1, 13), l), ozd = m.o.wariant === 'ozdoby'; return { ozd, dek: ozd ? t.splice(0, OZDOB) : [], t, rece: [], kol: [], kosz: [], poz: null, odwr: false, faza: 'dobierz', zaw: [], zd: [], nt: 0, tura: 0, pauza: 0, koniec: false }; },
  talia: () => talia(1, 13), karty: s => [...s.t, ...s.dek, ...s.rece, ...s.kosz, ...s.kol.flatMap(x => [...x.o, ...x.z, ...(x.d !== null ? [x.d] : [])])],
  ruchy(s) { if (s.koniec) return []; if (s.faza === 'dobierz') return [1, 2, 3, 4, 5, 6, 7].filter(x => x <= s.t.length).map(String); if (s.faza === 'strona') return ['lewo', 'prawo']; if (s.faza === 'ozdoba') return [...ozdoby(s), 'bez']; return [...(s.rece.length > 1 && !s.odwr ? ['odwroc'] : []), ...starty(s).map(c => ({ c }))]; },
  graj(s, r) {
    s.zd = [];
    if (s.faza === 'dobierz') { s.nt++; s.rece = s.t.splice(-r).reverse(); if (s.kol.length) { s.faza = 'gra'; return; } s.zd.push(`pierwsze kolumny: ${karty(s.rece)}`); pierwsza(s, 0); reszta(s, 1); return poKartach(s); } // pusta plaża: każde ułożenie to to samo albo odbicie w lustrze
    if (s.faza === 'ozdoba') { if (r !== 'bez') { usun(s.dek, r.k); s.kol[+r.m.slice(1)].d = r.k; s.zd.push(`ozdoba ${karta(r.k)}: kolumna gotowa`); } return przyplyw(s); }
    if (r === 'odwroc') { s.rece.reverse(); s.odwr = true; return; } if (s.faza === 'strona') { reszta(s, r === 'lewo' ? -1 : 1); return poKartach(s); }
    pierwsza(s, r.c); if (s.rece.length) s.faza = 'strona'; else poKartach(s);
  },
  zdarzenia: s => s.zd, opis: () => '',
  wynik(s) { const w = wygrana(s), x = ozdobione(s), o = odkryte(s); return { punkty: [o - s.kosz.length], opis: `<strong>${w ? 'Zamek przetrwał' : 'Morze zabrało zamek'}: odkryte ${o}, odrzucone ${s.kosz.length}</strong>${s.ozd ? `<br>ozdoby ${x.ile} z ${OZDOB}, w ozdobionych kolumnach ${x.kart} kart (trzeba ${WYSOKO})` : ''}` }; },
  zamknij(m, s) { m.wyg = wygrana(s); }, koniecMeczu: m => m.nr ? { wygrana: m.wyg, tekst: m.wyg ? 'Wygrana' : 'Przegrana' } : null,
  losuj(s, ja, l) { const d = kopia(s); tasuj(d.t, l); return d; }, ocena: s => [odkryte(s) - s.kosz.length + 5 * wygrana(s)], horyzont: 100, testM: 12, rada,
  szybki(s, L, l) { if (s.faza === 'ozdoba') return l() < .7 ? L[Math.floor(l() * (L.length - 1))] : 'bez'; return L[Math.floor(l() * L.length)]; },
  tokeny: (s, r) => typeof r === 'string' ? null : r.m ? ['k' + r.k, r.m] : ['c' + r.c], etap: s => s.faza, jednostka: 'karty', bezPunktow: true, bezDziennika: true,
  etykieta: (s, r) => r.c !== undefined ? `Zacznij od kolumny ${r.c < 0 ? 'nowej z lewej' : r.c >= s.kol.length ? 'nowej z prawej' : r.c + 1}` : r.m ? `Ozdoba ${nazwa(r.k)} na ${nazwa(s.kol[+r.m.slice(1)].o.at(-1))}` : r === 'bez' ? 'Bez ozdoby' : r === 'odwroc' ? 'Odwróć kolejność' : r === 'lewo' ? `← W lewo: ${skutek(s, -1)}` : r === 'prawo' ? `W prawo →: ${skutek(s, 1)}` : r,
  widok(s, ja, U) {
    const n = s.kol.length, moge = new Set(U.gram ? G.ruchy(s).flatMap(r => G.tokeny(s, r) || []) : []), oz = ozdobione(s);
    const kol = (x, i) => { const g = x.o.at(-1), h = g === undefined ? '<b>▨</b><i>&nbsp;</i>' : `<b class="k${S(g)}">${ranga(R(g))}<br>${ZNAK[S(g)]}</b><i>${x.o.length > 1 ? '×' + x.o.length : '&nbsp;'}</i>`, kl = `wieza${g === undefined ? ' ruina' : ''}${x.d !== null ? ' gotowa' : ''}${s.faza === 'strona' && i === s.poz ? ' tu' : ''}`; return moge.has('c' + i) ? U.cel('c' + i, h, kl) : `<span class="${kl}">${h}</span>`; };
    const brzeg = i => moge.has('c' + i) && (i < 0 || i >= n) ? U.cel('c' + i, '<b>+</b>', 'wieza') : '', zamek = n ? `<div class="plaza${n > 15 ? ' gesto' : ''}">${brzeg(-1)}${s.kol.map(kol).join('')}${brzeg(n)}</div>` : '';
    const dek = s.ozd && s.dek.length ? `<div class="opis">ozdoby do położenia:</div><div class="karty">${s.dek.map(k => s.faza === 'ozdoba' && U.gram ? U.kz(k) : `<span class="karta k${S(k)}">${nazwa(k)}</span>`).join('')}</div>` : '';
    const reka = s.rece.length ? `<div class="wynik">${s.faza === 'strona' ? 'zostało' : 'po kolei'}: <b>${karty(s.rece)}</b></div>` : '';
    return { info: [`talia <b>${s.t.length}</b>`, `odkryte <b>${odkryte(s)}</b>`, `odrzucone <b>${s.kosz.length}</b>`, ...(s.koniec ? [] : [`przypływ <b>${fala(s)}</b>`]), ...(s.ozd ? [`ozdobione <b>${oz.ile}/${OZDOB}</b>, kart <b>${oz.kart}/${WYSOKO}</b>`] : [])], gracze: {}, srodek: zamek, reka: reka + dek,
      pytanie: !U.gram ? '' : s.faza === 'dobierz' ? 'Ile kart dobierasz?' : s.faza === 'gra' ? 'Dotknij kolumny dla pierwszej karty. Następne pójdą na sąsiednie, w jedną stronę.' : s.faza === 'strona' ? 'W którą stronę kładziesz resztę?' : 'Możesz ozdobić jedną kolumnę: wybierz ozdobę i kolumnę.' };
  },
  wyjasnij: s => ['Każda karta leży na wierzchu swojej kolumny. Pod nią widać, ile kart jest w kolumnie odkrytych (×3). ▨ to kolumna zawalona: przyjmie każdą kartę.', 'Kolumna stoi, gdy nowa karta jest wyższa od poprzedniej albo w tym samym kolorze. Inaczej cała się zawala i jej karty się zakrywa. As jest najniższy.', 'Pierwszą kartę kładziesz na dowolną kolumnę, każdą następną na sąsiednią, cały czas w tę samą stronę. Za ostatnią kolumną powstają nowe.', 'Po każdej turze przypływ zabiera połowę tylu kart, ile kolumn stoi (w górę). Bierze z talii, a gdy jej zabraknie, z odkrytych kart zamku.', 'Gdy talia się skończy, wygrywasz, jeśli odkrytych kart jest więcej niż odrzuconych.', ...(s.ozd ? [`Ozdoby: przed przypływem możesz położyć jedną na pasującą stojącą kolumnę. Kolumna jest wtedy gotowa: nie dołożysz do niej kart, przeskakujesz ją, ale do przypływu się liczy. Na koniec trzeba mieć ${OZDOB} ozdobione kolumny i w nich razem co najmniej ${WYSOKO} kart.`] : [])],
};
export default G;
