// Saint Poker (R. Rix): osiem rund pokera z jednej ręki. Na stół po karcie od gracza, potem naraz dwie z ręki; najlepszy układ bierze tyle punktów, która to runda, a karty ze stołu wracają na ręce, najpierw do przegranych. Zasady: gry/wybrane/inne-saint-poker.txt.
// s.stol: [{ k, p }] wspólne karty (p: kto dołożył, -1 z talii), s.przysz: odkryte na następną rundę, s.pok[p]: pokazana para, s.faza: stol | para | bierz, s.wyb[p]: wybór w tej kolejce, s.kol: kolejka do brania, s.zn[p]: karty z ręki p, które wszyscy widzieli, s.ukl[p]: wartość układu
import { S, R, bez, karta, karty, kart, pkt, ranga, sortuj, talia, usun, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js'; import { POKER5 } from '../wspolne/uklady.js'; import { nazwa as uklad, ocen } from './poker.js';
const TALIA = talia(2, 14), RUND = 8, N = { 2: ['Ty', 'Bot'], 3: ['Ty', 'Lewy', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'], 5: ['Ty', 'Lewy', 'Górny 1', 'Górny 2', 'Prawy'] }, nazwa = k => ranga(R(k)) + ZNAK[S(k)], ILE = { 2: 3, 3: 2, 4: 1, 5: 0 };
/** Podział punktów: wszyscy z najlepszym układem po równo, w górę. */
export const podzial = (ukl, runda) => { const naj = Math.max(...ukl), ilu = ukl.filter(x => x === naj).length; return ukl.map(x => x === naj ? Math.ceil(runda / ilu) : 0); };
/** Kolejność brania: od najsłabszego układu, potem mniej punktów, potem od wylosowanego gracza. */
export const kolejka = (ukl, pk, start) => ukl.map((_, p) => p).sort((a, b) => ukl[a] - ukl[b] || pk[a] - pk[b] || (a - start + ukl.length) % ukl.length - (b - start + ukl.length) % ukl.length);
// --- ocena na oko (dla prób bota) ---
export const WAGI = { ranga: .17, para: .5, kolor: .15, blisko: .05, reka: .5, srodek: { 2: 4, 3: 4.6, 4: 5, 5: 5.2 }, ostro: 1.1 };
const syn = (a, b) => { const ra = R(a), rb = R(b), d = Math.abs(ra - rb); let v = S(a) === S(b) ? WAGI.kolor : 0; if (!d) v += WAGI.para; else if (d < 5 || (ra === 14 && rb < 6) || (rb === 14 && ra < 6)) v += WAGI.blisko; return v; };
// ile karta c daje reszcie ręki H i znanym kartom następnej rundy F
const wklad = (c, H, F) => { let v = (R(c) - 2) * WAGI.ranga; for (const x of H) if (x !== c) v += syn(c, x); for (const x of F) v += syn(c, x); return v; };
const szansa = (v, n) => 1 / (1 + Math.exp(-WAGI.ostro * ((v >> 20) + (v >> 16 & 15) / 16 - WAGI.srodek[n])));
const B = []; const zeStolem = (stol, ...k) => { B.length = 0; for (const x of stol) B.push(x.k); for (const x of k) B.push(x); return ocen(B); };
const zostaje = s => WAGI.reka * (RUND - s.runda) / RUND * (s.runda + 1) / 2;
const oceny = (s, h) => { const w = zostaje(s), a = h.map(k => w * wklad(k, h, s.przysz)); return { w, a }; };
const G = {
  id: 'saint', nazwa: 'Saint Poker', krotko: 'Osiem rund pokera z jednej ręki, każda warta więcej. Zagrane karty wracają, ale najpierw bierze ten, kto przegrał', plik: 'wybrane/inne-saint-poker.txt',
  wersja: 'z botami, 2-5 osób. Układy porównuje aplikacja.', jednostka: 'punkty',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['2', '2 osoby'], ['3', '3 osoby'], ['4', '4 osoby'], ['5', '5 osób']] }],
  mecz: (o, l) => ({ n: +o.osob, start: Math.floor(l() * +o.osob) }), nazwy: m => N[m.n],
  rozdaj(m, l) { const n = m.n, t = tasuj(TALIA.slice(), l), i = ILE[n]; return { n, rece: Array.from({ length: n }, () => t.splice(0, 10)), stol: t.splice(0, i).map(k => ({ k, p: -1 })), przysz: t.splice(0, i), stos: t, odl: [], pok: Array(n).fill(null), ukl: null, zdob: null, wyb: Array(n).fill(null), zn: Array.from({ length: n }, () => []), pkt: Array(n).fill(0), start: (m.start + m.nr) % n, runda: 1, faza: 'stol', kol: [], ost: null, tura: 0, pauza: 0, koniec: false }; },
  talia: () => TALIA.slice(), karty: s => [...s.rece.flat(), ...s.stol.map(x => x.k), ...s.przysz, ...s.stos, ...s.odl, ...s.pok.flatMap(x => x || [])],
  ruchy(s) { if (s.koniec) return []; if (s.faza === 'bierz') return [...s.stol.map(x => x.k), ...s.pok.flat()]; const h = s.rece[s.tura]; if (s.faza === 'stol') return h.slice(); const t = h.slice().sort((a, b) => a - b), o = []; for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) o.push({ k: [t[i], t[j]] }); return o; },
  graj(s, r) {
    const p = s.tura, zReki = (q, k) => { usun(s.rece[q], k); const i = s.zn[q].indexOf(k); if (i >= 0) s.zn[q].splice(i, 1); };
    if (s.faza !== 'bierz') {
      s.wyb[p] = r; if (p < s.n - 1) { s.tura++; return; } const w = s.wyb; s.wyb = Array(s.n).fill(null); s.tura = 0;
      if (s.faza === 'stol') { w.forEach((k, q) => { zReki(q, k); s.stol.push({ k, p: q }); }); s.ost = { typ: 'stol', w }; s.pauza++; s.faza = 'para'; return; }
      w.forEach((x, q) => { for (const k of x.k) zReki(q, k); s.pok[q] = x.k.slice(); }); s.ukl = s.pok.map(x => zeStolem(s.stol, ...x)); s.zdob = podzial(s.ukl, s.runda); s.zdob.forEach((x, q) => { s.pkt[q] += x; });
      s.ost = { typ: 'para', runda: s.runda, pok: s.pok.map(x => x.slice()), ukl: s.ukl, zdob: s.zdob }; s.pauza++; if (s.runda === RUND) { s.koniec = true; return; }
      const k = kolejka(s.ukl, s.pkt, s.start); s.kol = [...k, ...k]; s.faza = 'bierz'; s.tura = s.kol[0]; return;
    }
    const i = s.stol.findIndex(x => x.k === r); if (i >= 0) s.stol.splice(i, 1); else usun(s.pok.find(x => x.includes(r)), r); s.rece[p].push(r); s.zn[p].push(r); s.ost = { typ: 'bierz' }; s.kol.shift(); if (s.kol.length) { s.tura = s.kol[0]; return; }
    s.odl.push(...s.stol.map(x => x.k), ...s.pok.flat()); s.pok = Array(s.n).fill(null); s.ukl = s.zdob = null; s.runda++; s.stol = s.przysz.map(k => ({ k, p: -1 })); s.przysz = s.runda < RUND ? s.stos.splice(0, ILE[s.n]) : []; s.faza = 'stol'; s.tura = 0;
  },
  wynik(s) { const w = s.pkt.slice(), naj = Math.max(...w), kto = w.flatMap((x, p) => x === naj ? [p] : []); return { punkty: w, kto, opis: `<strong>${kto.length > 1 ? 'Remis' : kto[0] === 0 ? 'Wygrana' : `Wygrywa ${N[s.n][kto[0]]}`} ${w.join(' : ')}</strong>` }; },
  zamknij(m, s, w) { m.kto = w.kto; }, koniecMeczu(m) { if (!m.nr) return null; const ja = m.kto.includes(0); return { wygrana: m.kto.length > 1 && ja ? null : ja, tekst: `${ja ? (m.kto.length > 1 ? 'Remis' : 'Wygrana') : 'Przegrana'} ${m.punkty.join(' : ')}` }; },
  // ukryte: cudze ręce poza kartami wziętymi ze stołu, stos i cudzy wybór w tej kolejce
  losuj(s, ja, l) { const d = kopia(s), u = tasuj([...s.stos, ...s.rece.flatMap((h, p) => p === ja ? [] : bez(h, s.zn[p]))], l); for (let p = 0; p < s.n; p++) if (p !== ja) d.rece[p] = [...s.zn[p], ...u.splice(0, s.rece[p].length - s.zn[p].length)]; d.stos = u; for (let p = 0; p < s.n; p++) if (p !== ja && s.wyb[p] !== null) { const x = { ...d, tura: p }; d.wyb[p] = G.szybki(x, G.ruchy(x), l); } return d; },
  naraz: s => s.faza !== 'bierz', ocena(s) { const w = s.pkt, sm = w.reduce((a, b) => a + b, 0), naj = Math.max(...w), ilu = w.filter(x => x === naj).length; return w.map(x => x - (sm - x) / (s.n - 1) + (x === naj ? 12 / ilu : 0)); },
  szybki(s, L, l) {
    if (L.length === 1) return L[0]; const h = s.rece[s.tura]; let b = L[0], bv = -1e9;
    if (s.faza === 'bierz') { for (const k of L) { const v = wklad(k, h, s.przysz) + l() * .15; if (v > bv) { bv = v; b = k; } } return b; }
    const { w, a } = oceny(s, h), n = h.length;
    if (s.faza === 'para') { let bi = 0, bj = 1; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const v = s.runda * szansa(zeStolem(s.stol, h[i], h[j]), s.n) - a[i] - a[j] + w * syn(h[i], h[j]) + l() * .2; if (v > bv) { bv = v; bi = i; bj = j; } } const x = [h[bi], h[bj]].sort((c, d) => c - d); return { k: x }; }
    let t = null; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let m = j + 1; m < n; m++) { const v = s.runda * szansa(zeStolem(s.stol, h[i], h[j], h[m]), s.n) - a[i] - a[j] - a[m] + l() * .2; if (v > bv) { bv = v; t = [h[i], h[j], h[m]]; } }
    bv = 1e9; for (const k of t) { let v = R(k) * .03 + l() * .1; for (const x of s.stol) v += syn(k, x.k); if (v < bv) { bv = v; b = k; } } return b; // z trójki na stół idzie ta, która najmniej pomaga innym
  },
  kandydaci(s, L) { if (s.faza !== 'para' || L.length < 12) return L; const h = s.rece[s.tura], { w, a } = oceny(s, h), A = new Map(h.map((k, i) => [k, a[i]])); return L.map(r => [r, s.runda * szansa(zeStolem(s.stol, ...r.k), s.n) - A.get(r.k[0]) - A.get(r.k[1]) + w * syn(...r.k)]).sort((x, y) => y[1] - x[1]).slice(0, 10).map(x => x[0]); },
  tokeny: (s, r) => r.k.map(k => 'k' + k), etap: s => s.faza, sam: s => G.ruchy(s).length === 1, bezPunktow: true, testM: 40, tytul: (m, s) => `Runda ${s.runda} z ${RUND}, za ${pkt(s.runda)}`,
  etykieta: (s, r) => typeof r === 'number' ? (s.faza === 'bierz' ? `Biorę ${nazwa(r)}` : `Na stół ${nazwa(r)}`) : `Pokazuję ${r.k.map(nazwa).join(' ')}`,
  potwierdz: (s, r) => typeof r === 'number' ? G.etykieta(s, r) : `${G.etykieta(s, r)}: ${uklad(zeStolem(s.stol, ...r.k))}`,
  opis: (s, r) => s.faza === 'bierz' ? `bierze ${karta(r)}` : null, jawny: s => s.faza === 'bierz',
  zdarzenia(s, r, przed) { const o = s.ost; if (!o || o === przed) return []; if (o.typ === 'stol') return o.w.map((k, p) => `${N[s.n][p]}: na stół ${karta(k)}`); if (o.typ === 'para') return o.pok.map((x, p) => `${N[s.n][p]}: ${karty(x)}, ${uklad(o.ukl[p])}${o.zdob[p] ? `, <b>+${o.zdob[p]}</b>` : ''}`); return []; },
  uklady: () => POKER5,
  wyjasnij: s => ['Osiem rund. Najlepszy układ pokerowy bierze tyle punktów, która to runda: 1 w pierwszej, 8 w ostatniej. Przy równych układach dzielicie się, w górę.', `Najpierw każdy naraz dokłada na stół jedną kartę z ręki${s && s.n === 5 ? '' : ', do kart odkrytych z talii'}. Na stole jest wtedy pięć kart, wspólnych dla wszystkich.`, 'Potem każdy naraz pokazuje dwie karty z ręki. Układ to najlepsze pięć z siedmiu: pięciu ze stołu i twoich dwóch.', 'Na koniec bierzecie na rękę po jednej karcie z wszystkich leżących, dwa razy. Pierwszy bierze najsłabszy układ, ostatni najlepszy. Reszta wypada z gry.', ...(s && s.n === 5 ? [] : ['Karty na następną rundę widać z góry.']), 'Ręka maleje co rundę o jedną kartę: w ostatniej masz trzy i grasz wszystkie.'],
  widok(s, ja, U) {
    const g = {}, b = s.faza === 'bierz' && !s.koniec, dwie = p => (b ? s.pok[p].map(k => U.cel('k' + k, nazwa(k), `karta k${S(k)}`)).join('') : (s.pok[p] || []).map(k => karta(k)).join(' '));
    for (let p = 0; p < s.n; p++) { const zn = p !== ja && !s.koniec ? sortuj(s.zn[p]) : []; g[p] = { info: `<b>${s.pkt[p]}</b>${p === ja || s.koniec ? '' : ` · na ręce ${kart(s.rece[p].length)}`}${zn.length ? `<br><small>w tym ${karty(zn)}</small>` : ''}${s.ukl ? `<br>${uklad(s.ukl[p])}${s.zdob[p] ? ` <b>+${s.zdob[p]}</b>` : ''}${s.pok[p].length ? `<div class="karty">${dwie(p)}</div>` : ''}` : ''}` }; }
    const st = s.stol.map(x => b ? U.cel('k' + x.k, nazwa(x.k), `karta k${S(x.k)}`) : karta(x.k)), srodek = `${s.stol.length ? `<div class="wynik">na stole</div><div class="karty">${st.join(b ? '' : ' ')}</div>` : ''}${s.przysz.length ? `<div><small>następna runda: ${karty(s.przysz)}</small></div>` : ''}`;
    return { info: [], gracze: g, srodek, reka: s.koniec ? '' : U.reka(s.rece[ja]), pytanie: !U.gram ? '' : b ? 'Weź jedną z leżących kart.' : s.faza === 'stol' ? 'Dołóż na stół jedną kartę. Będzie wspólna.' : 'Zaznacz dwie karty do układu.' };
  },
};
export default G;
