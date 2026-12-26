// Skyline 54 (Nick Shaw, 2018), 2-4 os: draft z trzech rosnących stosów i budowa wieżowców, sąsiednie karty różnią się o jeden. Zasady: gry/wybrane/inne-skyline-54.txt, pomiary: sim/skyline54.mjs.
// s.g[p]: { kol: [kolumny od lewej, karty od dołu; [] = ulica], ul: [{ k: karta pod ulicą, mog: znane rywalom karty, które mogły tam trafić, zakr: ile nieznanych, nt }], bl: [lewa, prawa] zamknięte jokerem, dach: kolumny z jokerem, jok, pas }.
// Stosy: s.st[0] najdalszy od talii (na starcie 1 karta), [1], [2] najbliższy. s.zn[p]: karty wzięte z odkrytych stosów, które p ma nadal na ręce albo pod ulicą. s.hid: ktoś dobrał w ciemno z obecnej talii (bez tego jej skład jest jawny: przetasowane odrzucone). s.wid[k]: tura, w której kartę ostatnio widzieli wszyscy.
// Fazy: start (naraz), tura (s.gral: ile kart dołożył w tej turze), odrzuc. Ruch: { k, m } m = 'c3' na kolumnę, 'b0' 'b1' obok podstawy, 'u0' 'u1' ulica; { b: 0-2 stos, 3 talia }; 'w3' 'p0' 'p1' premia; karta = start albo odrzucenie; 'dosc', { a: 'pas' }.
import { R, S, bez, karta, karty, kart, ranga, talia, usun, ZNAK, ile_ } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const PROG = { 2: 7, 3: 6, 4: 5 }, STOP = 10; const IM = { 2: ['Ty', 'Bot'], 3: ['Ty', 'Lewy', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'] }, STOSY = ['daleki', 'środkowy', 'bliski'], STRONA = ['z lewej', 'z prawej'];
export const obok = (a, b) => { const d = Math.abs(R(a) - R(b)); return d === 1 || d === 12; }; const rowna = t => t.every(k => R(k) === R(t[0])), wys = g => g.kol.map(t => t.length).sort((a, b) => b - a), nazwa = k => ranga(R(k)) + ZNAK[S(k)];
/** Czy kartę k wolno położyć na kolumnie i. */
export const pasuje = (g, i, k) => {
  const t = g.kol[i], h = t.length; if (!h || g.dach.includes(i)) return false; const d = t[h - 1]; if (!(R(d) === R(k) ? rowna(t) : obok(d, k) && (h < 2 || !rowna(t)))) return false;
  for (const j of [i - 1, i + 1]) { const x = g.kol[j]?.[h]; if (x !== undefined ? !obok(x, k) : g.dach.includes(j) && g.kol[j].length === h) return false; } return true;
};
export const brzeg = (g, b, k) => { if (g.bl[b]) return false; const t = b ? g.kol.at(-1) : g.kol[0]; return !t.length || obok(t[0], k); };
export const podstawa = g => { let n = 0, naj = 0; for (const t of g.kol) { n = t.length ? n + 1 : 0; if (n > naj) naj = n; } return naj; }; // najdłuższa bez ulicy w środku
export const skladniki = (g, reka) => { const w = wys(g); return { wieze: (w[0] || 0) + (w[1] || 0), pod: w.filter(x => x).length, ile: w.filter(x => x > 1).length, jok: g.jok, reka: reka.length, ul: g.ul.length }; };
export const punkty = (g, reka) => { const x = skladniki(g, reka); return x.wieze + x.pod + 2 * x.ile + 5 * x.jok - x.reka - x.ul; };
export const zapas = s => s.talia.length + (s.krotka ? 0 : s.kosz.length);
export const zwyciezca = s => { const v = s.g.map((g, p) => { const x = skladniki(g, s.rece[p]); return [punkty(g, s.rece[p]), x.ile, x.pod, wys(g)[0], (p - s.start + s.n) % s.n]; }); let w = 0; for (let p = 1; p < s.n; p++) { const i = v[p].findIndex((x, j) => x !== v[w][j]); if (v[p][i] > v[w][i]) w = p; } return w; };
function wez(s) { if (!s.talia.length) { if (s.krotka || !s.kosz.length) return null; s.talia = tasuj(s.kosz, los(s.ziarno++)); s.kosz = []; s.hid = false; s.tas++; s.zd.push('talia pusta: odrzucone przetasowane'); } return s.talia.pop(); }
const dodaj = (s, i) => { const k = wez(s); if (k !== null) { s.st[i].push(k); s.wid[k] = s.nt; } };
function dalej(s) {
  const p = s.tura; if (s.gral) s.puste = 0; else if (!s.g[p].pas) s.puste++; s.gral = 0; s.nt++; if (p) s.pauza++; const akt = s.g.filter(g => !g.pas).length;
  if (!akt) { s.koniec = true; return; } if (s.puste >= STOP * akt) { s.koniec = true; s.zastoj = true; s.zd.push(`<b>${ile_(STOP, 'kolejka', 'kolejki', 'kolejek')} bez budowania</b>: koniec gry`); return; }
  do s.tura = (s.tura + 1) % s.n; while (s.g[s.tura].pas); for (const i of [0, 1, 2]) if (!s.st[i].length) dodaj(s, i);
}
const kier = (s, r) => r.m[0] === 'c' ? s.g[s.tura].kol[+r.m.slice(1)] : null, premia = r => /^[wp]\d/.test(r), pozno = s => zapas(s) <= 10 || s.puste >= (STOP - 1) * s.g.filter(g => !g.pas).length;
const G = {
  id: 'skyline', nazwa: 'Skyline 54', krotko: 'Budujesz panoramę miasta: bierzesz karty z trzech rosnących stosów, a sąsiednie karty muszą się różnić o jeden', plik: 'wybrane/inne-skyline-54.txt',
  wersja: 'Ty i od jednego do trzech botów. Stolik podświetla miejsca, w których wybrana karta pasuje, i sam liczy punkty.',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['2', '2 osoby'], ['3', '3 osoby'], ['4', '4 osoby']] }, { id: 'dlug', nazwa: 'Długość', lista: [['pelna', 'pełna'], ['krotka', 'krótsza, bez tasowania odrzuconych']] }],
  mecz: (o, l) => ({ n: +o.osob, start: Math.floor(l() * +o.osob) }), nazwy: m => IM[m.n],
  rozdaj(m, l) {
    const n = m.n, t = tasuj(talia(), l), s = { n, start: m.start, krotka: m.o.dlug === 'krotka', prog: PROG[n] - (m.o.dlug === 'krotka' ? 1 : 0), rece: Array.from({ length: n }, (_, p) => t.splice(0, 5 + (p - m.start + n) % n)), g: Array.from({ length: n }, () => ({ kol: [], ul: [], bl: [false, false], dach: [], jok: 0, pas: false })), st: [1, 2, 3].map(x => t.splice(0, x)), kosz: [], wolne: [true, true], zn: Array.from({ length: n }, () => []), wid: Array(64).fill(-1), hid: true, wyb: Array(n).fill(null), faza: 'start', tura: 0, gral: 0, puste: 0, nt: 0, tas: 0, zd: [], pauza: 0, ziarno: Math.floor(l() * 1e9), koniec: false };
    s.talia = t; for (const k of s.st.flat()) s.wid[k] = 0; return s;
  },
  talia: () => talia(), karty: s => [...s.talia, ...s.kosz, ...s.st.flat(), ...s.rece.flat(), ...s.g.flatMap(g => [...g.kol.flat(), ...g.ul.map(x => x.k)])],
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura, h = s.rece[p], g = s.g[p], L = []; if (s.faza !== 'tura') return h.slice();
    if (s.wolne[0]) g.kol.forEach((t, i) => { if (t.length >= s.prog) L.push('w' + i); }); if (s.wolne[1] && podstawa(g) >= s.prog) L.push('p0', 'p1');
    for (const k of h) { g.kol.forEach((_, i) => { if (pasuje(g, i, k)) L.push({ k, m: 'c' + i }); }); for (const b of [0, 1]) { if (brzeg(g, b, k)) L.push({ k, m: 'b' + b }); if (!s.gral && !g.bl[b] && (b ? g.kol.at(-1) : g.kol[0]).length) L.push({ k, m: 'u' + b }); } }
    if (s.gral) return [...L, 'dosc']; for (const i of [0, 1, 2]) if (s.st[i].length) L.push({ b: i }); if (zapas(s)) L.push({ b: 3 }); return [...L, { a: 'pas' }];
  },
  graj(s, r) {
    const p = s.tura, h = s.rece[p], g = s.g[p], zn = s.zn[p], z = k => { usun(h, k); const i = zn.indexOf(k); if (i >= 0) zn.splice(i, 1); for (const x of g.ul) x.mog = x.mog.filter(y => y !== k); s.wid[k] = s.nt; return k; }; s.zd = [];
    if (s.faza === 'start') { s.wyb[p] = r; if (p < s.n - 1) { s.tura++; return; } s.wyb.forEach((k, q) => { usun(s.rece[q], k); s.g[q].kol = [[k]]; s.wid[k] = 0; }); s.zd.push(`pierwsze karty: ${s.wyb.map((k, q) => `${IM[s.n][q]} ${karta(k)}`).join(', ')}`); s.wyb = Array(s.n).fill(null); s.faza = 'tura'; s.tura = s.start; s.pauza++; return; }
    if (s.faza === 'odrzuc') { s.kosz.push(z(r)); if (h.length <= 5) { s.faza = 'tura'; dalej(s); } return; }
    if (r === 'dosc') return dalej(s); if (r.a) { g.pas = true; return dalej(s); }
    if (typeof r === 'string') { g.jok++; if (r[0] === 'w') { g.dach.push(+r.slice(1)); s.wolne[0] = false; } else { g.bl[+r[1]] = true; s.wolne[1] = false; } return; }
    if (r.b !== undefined) {
      if (r.b === 3) { for (let i = 0; i < 2; i++) { const k = wez(s); if (k !== null) { h.push(k); s.hid = true; } } for (const i of [0, 1, 2]) dodaj(s, i); } else { const i = r.b; h.push(...s.st[i]); zn.push(...s.st[i]); s.st[i] = []; dodaj(s, i); for (let j = 0; j < i; j++) dodaj(s, j); }
      if (h.length > 5) s.faza = 'odrzuc'; else dalej(s); return;
    }
    const i = +r.m.slice(1); if (r.m[0] === 'c') g.kol[i].push(z(r.k)); else {
      const u = r.m[0] === 'u'; if (u) { g.ul.push({ k: r.k, mog: zn.slice(), zakr: h.length + g.ul.length - zn.length, nt: s.nt }); usun(h, r.k); } const t = u ? [] : [z(r.k)]; if (i) g.kol.push(t); else { g.kol.unshift(t); g.dach = g.dach.map(x => x + 1); } if (u) { s.gral = 1; return dalej(s); } } s.gral++;
  },
  naraz: s => s.faza === 'start', horyzont: 24, sam: s => G.ruchy(s).length === 1, jawny: (s, r) => typeof r === 'object' && r.m?.[0] !== 'u', zdarzenia: s => s.zd,
  wynik(s) {
    const w = zwyciezca(s), p = s.g.map((g, q) => punkty(g, s.rece[q])), remis = p.filter(x => x === p[w]).length > 1;
    return { punkty: p, opis: `<strong>${w ? `Wygrywa ${IM[s.n][w]}` : 'Wygrywasz'} ${p.join(' : ')}${remis ? ' (po remisie na punkty)' : ''}</strong>${s.g.map((g, q) => { const x = skladniki(g, s.rece[q]); return `<br>${IM[s.n][q]}: dwie wieże ${x.wieze}, podstawa ${x.pod}, ${ile_(x.ile, 'wieża', 'wieże', 'wież')} po 2: ${2 * x.ile}${x.jok ? `, premie ${5 * x.jok}` : ''}${x.reka ? `, na ręce −${x.reka}` : ''}${x.ul ? `, ulice −${x.ul}` : ''}`; }).join('')}` };
  },
  zamknij(m, s) { m.wyg = zwyciezca(s); }, koniecMeczu: m => m.nr ? { wygrana: !m.wyg, tekst: `${m.wyg ? 'Przegrana' : 'Wygrana'} ${m.punkty.join(' : ')}` } : null,
  // Rywal pamięta karty wzięte z odkrytych stosów; pod ulicą mogła wylądować każda, którą właściciel miał wtedy na ręce.
  losuj(s, ja, l) {
    const d = kopia(s), u = s.hid ? d.talia.slice() : [], R_ = s.g.map(() => null); for (let q = 0; q < s.n; q++) if (q !== ja) u.push(...bez([...s.rece[q], ...s.g[q].ul.map(x => x.k)], s.zn[q])); tasuj(u, l);
    for (let q = 0; q < s.n; q++) { if (q === ja) continue; const ul = s.g[q].ul, h = s.rece[q].length; let wyn = null;
      for (let i = 0; i < 30 && !wyn; i++) { const zost = s.zn[q].slice(), w = []; let nz = 0; for (const x of ul) { const C = x.mog.filter(k => zost.includes(k)), n = Math.max(0, x.zakr - nz), j = Math.floor(l() * (C.length + n)); if (j < C.length) { zost.splice(zost.indexOf(C[j]), 1); w.push(C[j]); } else { w.push(-1); nz++; } } if (zost.length <= h) wyn = { zost, w }; }
      if (!wyn) { const zost = s.zn[q].slice(), w = ul.map(x => { const i = zost.length > h ? zost.findIndex(k => x.mog.includes(k)) : -1; return i < 0 ? -1 : zost.splice(i, 1)[0]; }); wyn = { zost: zost.slice(0, h), w }; }
      R_[q] = wyn; }
    for (let q = 0; q < s.n; q++) if (q !== ja) { d.g[q].ul.forEach((x, i) => { const k = R_[q].w[i]; if (k >= 0) { x.k = k; return; } const j = u.findIndex(y => s.wid[y] <= x.nt); x.k = u.splice(j < 0 ? 0 : j, 1)[0]; }); d.rece[q] = [...R_[q].zost, ...u.splice(0, s.rece[q].length - R_[q].zost.length)]; }
    d.talia = s.hid ? u : tasuj(d.talia, l); d.ziarno = Math.floor(l() * 1e9); if (s.faza === 'start') d.wyb.forEach((k, q) => { if (k !== null && q !== ja) d.wyb[q] = G.szybki({ ...d, tura: q }, d.rece[q], l); }); return d;
  },
  ocena(s) { const v = s.g.map((g, p) => punkty(g, s.rece[p]) + (s.koniec || g.pas ? 0 : s.rece[p].length * .9)); return v.map((x, p) => { const r = Math.max(...v.filter((_, q) => q !== p)); return x - r + (s.koniec ? 4 * Math.sign(x - r) : 0); }); },
  // ulica tylko pod koniec talii i gdy nie ma czego dołożyć: taki bot wygrał 70% ze 160 partii z botem, który kładł ulice przez całą grę
  kandydaci(s, L) { if (s.faza !== 'tura' || (pozno(s) && !L.some(r => r.k && r.m[0] !== 'u'))) return L; return L.filter(r => !r.k || r.m[0] !== 'u'); },
  szybki(s, L, l) {
    const los1 = T => T[Math.floor(l() * T.length)], p = s.tura, g = s.g[p], h = s.rece[p]; if (L.length === 1) return L[0]; if (l() < .1) { const T = L.filter(r => !r.a); return los1(T.length ? T : L); }
    const gdzie = k => g.kol.some((_, i) => pasuje(g, i, k)) || brzeg(g, 0, k) || brzeg(g, 1, k); let b = 'dosc', bv = s.gral ? .2 : 0;
    if (s.faza !== 'tura') { bv = -99; for (const k of L) { let sas = 0; for (const x of h) if (x !== k && obok(x, k)) sas++; const v = (s.faza === 'start' ? sas : -(sas + 2 * gdzie(k))) + l(); if (v > bv) { bv = v; b = k; } } return b; }
    const w = wys(g); for (const r of L) { let v; if (r === 'dosc' || r.a) continue;
      if (typeof r === 'string') v = 6; else if (r.k) { if (r.m[0] === 'u') v = pozno(s) && h.length > 1 ? .3 : -1.5; else if (r.m[0] === 'b') v = 1.6; else { const n = kier(s, r).length; v = n === 1 ? 3 : n >= (w[1] || 0) ? 1.4 : .3; } if (h.length > 3) v += .5; }
      else { const t = s.st[r.b], wolne = 5 - h.length; v = t ? Math.min(t.length, wolne + 1) * .35 + t.filter(gdzie).length * .5 : .7 + wolne * .1; if (zapas(s) < 3) v -= .6; if (s.puste > s.n) v -= .5; }
      v += l() * .8; if (v > bv) { bv = v; b = r; } }
    return b === 'dosc' && !s.gral ? { a: 'pas' } : b;
  },
  tokeny: (s, r) => typeof r === 'string' ? null : r.a ? ['pas'] : r.b !== undefined ? ['s' + r.b] : ['k' + r.k, r.m],
  potwierdz: (s, r) => typeof r === 'number' ? s.faza === 'start' ? `Zacznij od ${nazwa(r)}` : `Odrzuć ${nazwa(r)}` : G.etykieta(s, r),
  etykieta(s, r) {
    if (typeof r === 'number') return karta(r); if (r === 'dosc') return 'Koniec tury'; if (r.a) return 'Pas do końca gry'; if (typeof r === 'string') return r[0] === 'w' ? `Weź premię za wieżę ${nazwa(s.g[s.tura].kol[+r.slice(1)].at(-1))}` : `Weź premię za podstawę, ★ ${STRONA[+r[1]]}`;
    if (r.b !== undefined) return r.b === 3 ? 'Weź 2 z talii' : `Weź stos ${STOSY[r.b]}: ${s.st[r.b].map(nazwa).join(' ')}`; const t = kier(s, r), i = +r.m[1]; return r.m[0] === 'u' ? `Ulica ${STRONA[i]} (${nazwa(r.k)})` : t ? `Połóż ${nazwa(r.k)} na ${nazwa(t.at(-1))}` : `Połóż ${nazwa(r.k)} ${STRONA[i]}`;
  },
  opis(s, r) {
    if (typeof r === 'number') return s.faza === 'start' ? '' : `odrzuca ${karta(r)}`; if (r === 'dosc') return 'kończy turę'; if (r.a) return 'pasuje do końca gry'; if (typeof r === 'string') return r[0] === 'w' ? `bierze <b>premię za wieżę</b> z ${kart(s.g[s.tura].kol[+r.slice(1)].length).replace('karta', 'karty')}, ★ na ${karta(s.g[s.tura].kol[+r.slice(1)].at(-1))}` : `bierze <b>premię za podstawę</b>, ★ ${STRONA[+r[1]]}`;
    if (r.b !== undefined) return r.b === 3 ? 'dobiera z talii' : `bierze stos ${STOSY[r.b]}: ${karty(s.st[r.b])}`; const t = kier(s, r), i = +r.m[1]; return r.m[0] === 'u' ? `kładzie ulicę ${STRONA[i]}` : t ? `${karta(r.k)} na ${karta(t.at(-1))}, wieża ma ${t.length + 1}` : `${karta(r.k)} ${STRONA[i]}`;
  },
  etap: s => s.faza, jednostka: 'punkty', testM: 30, bezPunktow: true,
  widok(s, ja, U) {
    const n = s.n, im = IM[n], g = {}, inni = [...Array(n - 1).keys()].map(i => (ja + i + 1) % n), moja = U.gram && s.faza === 'tura', prem = [...(s.wolne[0] ? [`wieża ${s.prog}`] : []), ...(s.wolne[1] ? [`podstawa ${s.prog}`] : [])];
    for (let p = 0; p < n; p++) { const pew = p === ja ? [] : s.zn[p].filter(k => !s.g[p].ul.some(x => x.mog.includes(k))); g[p] = { info: `<b>${punkty(s.g[p], s.rece[p])}</b> pkt${p === ja ? '' : `, ${kart(s.rece[p].length)}${pew.length && !s.koniec ? ` (w tym ${karty(pew.sort((a, b) => R(a) - R(b)))})` : ''}`}${s.g[p].pas ? ', pas' : ''}` }; }
    const miasto = p => {
      const x = s.g[p], my = p === ja; if (!x.kol.length) return ''; const bok = b => x.bl[b] ? '<span class="pole jok">★</span>' : my && !s.koniec ? (x.pas ? '' : `${U.cel('b' + b, '+', 'pole')}${U.cel('u' + b, 'ul.', 'pole ulm')}`) : '';
      const kol = x.kol.map((t, i) => `<div>${t.length ? `${x.dach.includes(i) ? '<span class="pole jok">★</span>' : ''}${t.map((k, j) => my && moja && j === t.length - 1 && !x.dach.includes(i) ? U.cel('c' + i, ranga(R(k)), `pole k${S(k)}`) : `<span class="pole k${S(k)}">${ranga(R(k))}</span>`).reverse().join('')}` : '<span class="pole ulica">ul.</span>'}</div>`);
      return `<div class="miasto${my ? '' : ' obce'}"><div>${bok(0)}</div>${kol.join('')}<div>${bok(1)}</div></div>`; };
    const stos = i => { const t = i === 3 ? null : s.st[i], h = i === 3 ? `<small>talia</small><b>${s.talia.length}</b>` : `<small>${STOSY[i]}</small>${t.length ? karty(t) : '—'}`; return moja && !s.gral ? U.cel('s' + i, h, 'stosik') : `<span class="stosik">${h}</span>`; };
    const srodek = `<div class="miasta54">${inni.map(p => `<div>${n > 2 ? `<small>${im[p]}</small>` : ''}${miasto(p)}</div>`).join('')}</div>${s.koniec ? '' : `<div class="stosiki">${[0, 1, 2, 3].map(stos).join('')}${moja && !s.gral ? U.cel('pas', 'Pas', 'stosik') : ''}</div>`}${s.kosz.length && !s.koniec ? `<div class="opis">odrzucone: ${karty(s.kosz)}</div>` : ''}`;
    const h = s.rece[ja].slice().sort((a, b) => R(a) - R(b) || S(a) - S(b)), pyt = !U.gram ? '' : s.faza === 'start' ? 'Wybierz pierwszą kartę swojego miasta. Wszyscy odkrywają naraz.' : s.faza === 'odrzuc' ? `Na ręce może zostać 5 kart. Odrzuć jeszcze ${h.length - 5}.` : s.gral ? 'Możesz dokładać dalej albo skończyć turę.' : 'Weź jeden ze stosów albo dwie karty z talii, albo buduj: karta z ręki i miejsce. Pas jest do końca gry.';
    return { info: prem.length && !s.koniec ? [`premie po 5: ${prem.join(', ')}`] : [], gracze: g, srodek, reka: `${miasto(ja)}${h.length ? `<div class="karty">${h.map(k => U.kz(k)).join('')}</div>` : ''}${s.g[ja].ul.length ? `<div class="opis">pod ulicami: ${karty(s.g[ja].ul.map(x => x.k))}</div>` : ''}`, pytanie: pyt };
  },
  wyjasnij: s => ['W turze albo bierzesz karty, albo budujesz (ile chcesz kart, po kolei), albo kładziesz jedną ulicę, albo pasujesz do końca gry.', 'Karta musi różnić się o jeden od każdej, z którą styka się bokiem, górą albo dołem. Po królu jest as, po asie dwójka. Kolory nie mają znaczenia.', 'Wyjątek: wieża z samych równych kart. Musi być taka od samego dołu i do końca.', 'Bierzesz stos bliski: po karcie przybywa na środkowym i dalekim. Środkowy: na dalekim. Talia: na wszystkich trzech.', `Premia 5 punktów dla pierwszego, kto ma wieżę z ${s.prog} kart, i druga za podstawę z ${s.prog} kart bez ulicy w środku. Można z nią poczekać: joker zamyka wieżę albo jeden bok podstawy.`, 'Ulica (ul.) to zakryta karta w podstawie. Za nią możesz zacząć od dowolnej karty, ale na ulicy nic nie stanie. Kosztuje punkt.', 'Punkty: karty w dwóch najwyższych wieżach, każda odkryta karta podstawy, po 2 za każdą wieżę wyższą niż jedna karta, premie. Minus karty na ręce i ulice.', `Koniec, gdy wszyscy spasują albo przez ${STOP} pełne kolejki nikt nic nie zbuduje.${s.krotka ? ' Odrzuconych się nie tasuje.' : ''}`],
};
export default G;
