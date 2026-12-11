// Optrita: Lines: lewy przeciw zakrytej siatce 6x6. Zasady: gry/wybrane/tt-optrita.txt.
import { S, R, talia, kolor, karta, karty, usun, ile } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const T48 = talia(2, 14).filter(k => R(k) !== 10), POZ = { normalny: [21, 21], sredni: [31, 14], trudny: [31, 11] };
// linie: 4 na rząd/kolumnę i: rząd od lewej, od prawej, kolumna od góry, od dołu
export const LN = []; for (let i = 0; i < 6; i++) { const r = [], c = []; for (let j = 0; j < 6; j++) { r.push(i * 6 + j); c.push(j * 6 + i); } LN.push(r, r.slice().reverse(), c, c.slice().reverse()); }
const pelna = (s, l) => LN[l].every(p => s.g[p]);
/** Atak kartą k w linię l: { gdzie, wygrana, wybor } — wybor: brak koloru i atu, zabierasz sam. Odkrywa karty po drodze. */
export function atak(s, k, l) { for (const p of LN[l]) { const x = s.g[p]; x.o = true; if (S(x.k) === S(k)) return { p, w: R(k) > R(x.k) }; } const t = LN[l].filter(p => S(s.g[p].k) === s.atu); if (t.length) return { p: t.reduce((a, b) => R(s.g[a].k) < R(s.g[b].k) ? a : b), w: false }; return { p: -1, w: true }; }
function rozlicz(s, k, p, w) { const x = s.g[p].k; s.g[p] = null; s.out.push(k, x); s.ost = { k, x, w }; if (w) s.ja++; else s.siatka++; if (!s.reka.length) koniec(s); }
function koniec(s) { if (!s.reka.length || !s.reka.length) { s.koniec = true; return; } }
function ruchyGry(s) { const L = []; for (let l = 0; l < 24; l++) if (pelna(s, l)) for (const k of s.reka) L.push({ k, l }); return L; }
// szybka ocena szansy jak w symulatorze: po linii, zakryte z puli nieznanych
function szansa(s, k, l, nz) { let pr = 1, w = 0, tr = 0, hid = 0; const us = nz.filter(x => S(x) === S(k)), lo = ile(us, x => R(x) < R(k)), n = nz.length || 1; for (const p of LN[l]) { const g = s.g[p]; if (g.o) { if (S(g.k) === S(k)) return w + pr * (R(k) > R(g.k) ? 1 : 0); if (S(g.k) === s.atu) tr++; } else { const a = us.length / n; w += pr * a * (us.length ? lo / us.length : 0); pr *= 1 - a; hid++; } } const pt = S(k) === s.atu ? 0 : ile(nz, x => S(x) === s.atu) / n; return w + pr * (S(k) !== s.atu && tr ? 0 : (1 - pt) ** hid); }
const nieznane = s => s.talia.concat(s.g.filter(x => x && !x.o).map(x => x.k));
const G = {
  id: 'optrita', nazwa: 'Optrita', krotko: 'Solo: lewy przeciw zakrytej siatce 6×6, strzał kartą w linię', plik: 'wybrane/tt-optrita.txt',
  wersja: 'solo, punkty liczy aplikacja. Gdy w linii nie ma ani twojego koloru, ani atu, sam wybierasz kartę do zabrania.',
  opcje: [{ id: 'poziom', nazwa: 'Poziom', lista: [['normalny', 'normalny: ty 21, zanim siatka 21'], ['sredni', 'średni: ty 31, siatka 14'], ['trudny', 'trudny: ty 31, siatka 11']] }],
  mecz: () => ({ n: 1, g: null, talia: null, zwrot: [], ja: 0, siatka: 0 }), nazwy: () => ['Ty'],
  rozdaj(m, los) {
    let g, t; if (!m.g) { t = tasuj(T48.slice(), los); g = t.splice(0, 36).map((k, i) => ({ k, o: Math.floor(i / 6) + i % 6 === 5 })); }
    else { g = kopia(m.g); const pula = m.talia.concat(m.zwrot); for (let i = 0; i < 24; i += 2) if (LN[i].every(p => !g[p] || g[p].o)) for (const p of LN[i]) if (g[p]) { pula.push(g[p].k); g[p] = null; } t = tasuj(pula, los); for (let p = 0; p < 36; p++) if (!g[p]) g[p] = { k: t.pop(), o: false }; }
    return { n: 1, g, reka: t.splice(0, 7), talia: t, atu: null, atuK: null, out: [], ost: null, ja: m.ja, siatka: m.siatka, wz: 0, wyb: null, tura: 0, pauza: 0, koniec: false, faza: 'atu', start: [m.ja, m.siatka] };
  },
  ruchy(s) { if (s.faza === 'atu') return s.reka.slice(); if (s.faza === 'zabierz') return LN[s.wyb.l].map(p => ({ z: p })); return ruchyGry(s); },
  graj(s, r) {
    if (s.faza === 'atu') { s.atuK = usun(s.reka, r); s.atu = S(r); s.faza = 'gra'; if (!ruchyGry(s).length) oddaj(s); return; }
    if (s.faza === 'zabierz') { const k = s.wyb.k; s.wyb = null; s.faza = 'gra'; rozlicz(s, k, r.z, true); if (!s.koniec && !ruchyGry(s).length) oddaj(s); return; }
    usun(s.reka, r.k); const a = atak(s, r.k, r.l); if (a.p < 0) { s.wyb = r; s.faza = 'zabierz'; return; } rozlicz(s, r.k, a.p, a.w); s.pauza++; if (!s.koniec && !ruchyGry(s).length) oddaj(s);
  },
  wynik(s) { const ja = s.ja - s.start[0], sg = s.siatka - s.start[1]; return { punkty: [ja - sg], opis: `<strong>Runda: ty ${ja}, siatka ${sg}</strong><br>razem ty <b>${s.ja}</b>, siatka <b>${s.siatka}</b>` }; },
  zamknij(m, s) { m.g = s.g; m.talia = s.talia; m.zwrot = [s.atuK, ...s.out]; m.ja = s.ja; m.siatka = s.siatka; },
  koniecMeczu(m) { const [ty, sg] = POZ[m.o.poziom]; return m.siatka >= sg ? { wygrana: false, tekst: `Przegrana ${m.ja} : ${m.siatka}` } : m.ja >= ty ? { wygrana: true, tekst: `Wygrana ${m.ja} : ${m.siatka}` } : null; },
  losuj(s, kto, los) { const d = kopia(s), h = d.g.filter(x => x && !x.o), pula = tasuj(h.map(x => x.k).concat(d.talia), los); h.forEach(x => { x.k = pula.pop(); }); d.talia = pula; return d; },
  ocena: s => [s.ja - s.start[0] - (s.siatka - s.start[1]) * POZ_W(s)],
  szybki(s, L, los) { if (s.faza === 'atu') return L[Math.floor(los() * L.length)]; if (s.faza === 'zabierz') return L[Math.floor(los() * L.length)]; if (los() < .3) return L[Math.floor(los() * L.length)]; const nz = nieznane(s); let b = L[0], v = -1; for (const r of L) { const x = szansa(s, r.k, r.l, nz) - R(r.k) * .004; if (x > v) { v = x; b = r; } } return b; },
  kandydaci(s, L) { if (s.faza !== 'gra' || L.length < 30) return L; const nz = nieznane(s); return L.map(r => [szansa(s, r.k, r.l, nz) - R(r.k) * .004, r]).sort((a, b) => b[0] - a[0]).slice(0, 24).map(x => x[1]); },
  etykieta: (s, r) => typeof r !== 'object' ? String(r) : r.z !== undefined ? `zabierz ${karta(s.g[r.z].k)}` : `${karta(r.k)} w ${['rząd', 'rząd', 'kolumnę', 'kolumnę'][r.l % 4]} ${(r.l >> 2) + 1} ${['od lewej', 'od prawej', 'od góry', 'od dołu'][r.l % 4]}`,
  tokeny: (s, r) => r.z !== undefined ? ['p' + r.z] : ['k' + r.k, 'l' + r.l], etap: s => s.faza, bezPunktow: true, bezDziennika: true, jednostka: 'lewy twoje minus lewy siatki', tytul: (m, s) => `Runda ${m.nr + 1}`, jawna: false,
  widok(s, ja, U) {
    const mozna = s.faza === 'gra' ? new Set(ruchyGry(s).map(r => r.l)) : new Set(), str = (l, z) => U.gram && mozna.has(l) ? U.cel('l' + l, z, 'strz') : `<span class="strz"></span>`, kom = p => { const x = s.g[p]; if (!x) return '<span class="dziura"></span>'; if (s.faza === 'zabierz' && LN[s.wyb.l].includes(p)) return U.cel('p' + p, karta(x.k), 'karta'); return x.o ? `<span class="odk">${karta(x.k)}</span>` : '<span class="zak">?</span>'; };
    let h = '<div class="siatka"><span></span>'; for (let c = 0; c < 6; c++) h += str(c * 4 + 2, '↓'); h += '<span></span>'; for (let r = 0; r < 6; r++) { h += str(r * 4, '→'); for (let c = 0; c < 6; c++) h += kom(r * 6 + c); h += str(r * 4 + 1, '←'); } h += '<span></span>'; for (let c = 0; c < 6; c++) h += str(c * 4 + 3, '↑'); h += '<span></span></div>';
    const o = s.ost; return { info: [s.atu === null ? 'wybór atu' : `atu <b>${kolor(s.atu)}</b> (dla siatki)`, `ty <b>${s.ja}</b>`, `siatka <b>${s.siatka}</b>`], gracze: {}, srodek: h + `<div class="opis">${o ? `ostatnio ${karta(o.k)} na ${karta(o.x)}: <b>${o.w ? 'twoja' : 'siatki'}</b>; ` : ''}w talii ${s.talia.length}</div>`,
      reka: U.reka(s.reka), pytanie: s.faza === 'atu' ? 'Którą kartę odkładasz? Jej kolor będzie atu siatki.' : s.faza === 'zabierz' ? 'W linii nie ma twojego koloru ani atu: wybierz kartę, którą zabierasz.' : s.koniec ? '' : 'Wybierz kartę i strzałkę (linię).' };
  },
  wyjasnij: () => ['Wybierz kartę i strzałkę: atakujesz linię od tego brzegu. Odkrywasz karty po kolei; pierwsza w twoim kolorze zatrzymuje atak, wyższa bierze.', 'Brak twojego koloru w linii: jeśli jest atu siatki, przegrywasz z najniższym atu; jeśli nie, wygrywasz i sam wybierasz kartę.', 'Atakować można tylko pełną linię (bez dziur).'],
  karty: s => [...s.reka, ...s.talia, ...s.out, ...s.g.filter(Boolean).map(x => x.k), ...(s.atuK === null ? [] : [s.atuK]), ...(s.wyb ? [s.wyb.k] : [])], talia: T48,
};
const POZ_W = () => 1;
function oddaj(s) { s.siatka += s.reka.length; s.out.push(...s.reka); s.reka = []; s.koniec = true; }
export default G;
