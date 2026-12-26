// Mancarda Rummy (John Burton, 2022), 2 os: remik na dwunastu odkrytych stosach, karty wędrują po nich jak w mankali. Zasady: gry/wybrane/uk-mancarda.txt, pomiary: sim/mancarda.mjs.
// s.p: 12 stosów w kole (rząd gracza g: 6g..6g+5, naprzeciw stosu i leży 11-i), ostatnia karta na wierzchu. d = 1: w prawo, patrząc od siebie.
// Pełny ruch (bot, dziennik): { h: karta z ręki, i: stos } | { s: stos, d } | { m: stos, d, o: [karty w kolejności kładzenia] } | { j: stos z jokerem, q: stos }; f: 1 figura działa, 0 nie działa, choć by mogła.
// Gracz 0 składa ten sam ruch etapami: { a: 'k', k }, { a: 'p', i }, { a: 'm', n, d }, { a: 'c', k }, { a: 'f', f }; s.wyb: etapy już wybrane, 'wroc' je czyści.
import { DRUGA, K, R, S, karta, karty, kart, sortuj, talia, usun, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { klucz, kopia } from '../wspolne/bot.js';
const T1 = [...talia(1, 13), K(4, 1), K(4, 2)], TALIA = [...T1, ...T1.map(k => k + DRUGA)], N = ['Ty', 'Bot'], jok = k => S(k) === 4, fig = k => !jok(k) && R(k) > 11, jest = (k, r) => !jok(k) && R(k) === r;
export const KROK = [3, 4, 2, 1], CISZA = 20, REKA = 6; const mod = x => (x % 12 + 12) % 12, moj = (g, i) => Math.floor(i / 6) === g;
/** Trzy karty tworzą meldunek: ta sama wartość albo trzy kolejne w kolorze (as niski albo wysoki); joker jeden albo trzy. */
export function meld(a, b, c) {
  const t = [a, b, c].filter(k => !jok(k)), j = 3 - t.length; if (j) return j === 3 || (j === 1 && (R(t[0]) === R(t[1]) || (S(t[0]) === S(t[1]) && bliskie(t.map(R))))); if (R(a) === R(b) && R(b) === R(c)) return true; return S(a) === S(b) && S(b) === S(c) && bliskie(t.map(R));
}
const kolejne = r => { r.sort((x, y) => x - y); for (let i = 1; i < r.length; i++) if (r[i] === r[i - 1]) return false; return r.at(-1) - r[0] <= 2; }, bliskie = r => kolejne(r.slice()) || (r.includes(1) && kolejne(r.map(x => x === 1 ? 14 : x)));
/** Miejsca trzech kart meldunku w stosie albo null. Damy i króle leżące między nimi albo na nich można pominąć. */
export function zbior(p) {
  const n = p.length; if (n < 3) return null; if (meld(p[n - 1], p[n - 2], p[n - 3])) return [n - 3, n - 2, n - 1]; const I = []; let z = 0; for (let i = n - 1; i >= 0 && I.length < 7 && z < 3; i--) { I.push(i); if (!fig(p[i])) z++; }
  for (let a = 0; a < I.length; a++) for (let b = a + 1; b < I.length; b++) for (let c = b + 1; c < I.length; c++) { let ok = true; for (let x = 0; x < c && ok; x++) if (x !== a && x !== b && !fig(p[I[x]])) ok = false; if (ok && meld(p[I[a]], p[I[b]], p[I[c]])) return [I[c], I[b], I[a]]; } return null;
}
const krol = p => p.some(k => jest(k, 13)), cel = r => r.h !== undefined ? r.i : r.s !== undefined ? mod(r.s + r.d * KROK[S(r.w)]) : mod(r.m + r.d * r.o.length);
function poloz(P, r) { // sam ruch na stosach, bez zbierania i dobierania
  let g, k; if (r.j !== undefined) { const a = P[r.j].pop(), b = P[r.q].pop(); P[r.j].push(b); P[r.q].push(a); return; }
  if (r.h !== undefined) { k = r.h; g = r.i; P[g].push(k); } else if (r.s !== undefined) { k = P[r.s].pop(); g = mod(r.s + r.d * KROK[S(k)]); P[g].push(k); } else { P[r.m].splice(-r.o.length); r.o.forEach((x, i) => { g = mod(r.m + r.d * (i + 1)); P[g].push(x); k = x; }); }
  if (r.f) { const n = 11 - g; if (R(k) === 11) P[n].push(P[g].pop()); else P[g].push(P[n].pop()); }
}
function zbierz(P, g) { const t = []; for (let i = g * 6; i < g * 6 + 6; i++) for (let I; (I = zbior(P[i]));) { t.push(I.map(x => P[i][x])); for (const x of I.reverse()) P[i].splice(x, 1); } return t; }
const perm = t => t.length < 2 ? [t] : t.flatMap((x, i) => t.findIndex(y => (y & 127) === (x & 127)) < i ? [] : perm([...t.slice(0, i), ...t.slice(i + 1)]).map(y => [x, ...y])); // bliźniacze karty raz
/** Wszystkie pełne ruchy gracza, którego jest tura. */
export function pelne(s) {
  const L = [], g = s.tura, P = s.p, dod = (r, k, c, src, o) => { // czy figura k położona na c może zadziałać: walet zawsze, dama, gdy naprzeciw (już po ruchu) coś leży i nie ma króla
    let moze = jest(k, 11); if (jest(k, 12)) { let x = P[11 - c]; if (src === 11 - c) x = x.slice(0, -o.length); else if (o.length > 1) { const i = o.findIndex((_, y) => mod(src + r.d * (y + 1)) === 11 - c); if (i >= 0) x = [...x, o[i]]; } moze = x.length > 0 && !krol(x); }
    if (moze) L.push({ ...r, f: 1 }, { ...r, f: 0 }); else L.push(r); };
  for (const h of s.rece[g]) for (let i = g * 6; i < g * 6 + 6; i++) dod({ h, i }, h, i, -1, [h]);
  for (let i = g * 6; i < g * 6 + 6; i++) {
    const p = P[i], w = p.at(-1); if (w === undefined) continue; if (jok(w)) { for (let q = 0; q < 12; q++) if (q !== i && P[q].length) L.push({ j: i, q }); } else for (const d of [1, -1]) { const c = mod(i + d * KROK[S(w)]); if (!(s.cof && s.cof[0] === w && s.cof[1] === c)) dod({ s: i, d }, w, c, i, [w]); }
    for (let n = 2; n <= Math.min(4, p.length); n++) for (const o of perm(p.slice(-n))) for (const d of [1, -1]) dod({ m: i, d, o }, o.at(-1), mod(i + d * n), i, o);
  } return L;
}
// --- etapy, w których gracz składa pełny ruch ---
function etapy(s, r) {
  const e = r.h !== undefined ? [{ a: 'k', k: r.h }, { a: 'p', i: r.i }] : r.s !== undefined ? [{ a: 'p', i: r.s }, { a: 'p', i: mod(r.s + r.d * KROK[S(s.p[r.s].at(-1))]) }] : r.j !== undefined ? [{ a: 'p', i: r.j }, { a: 'p', i: r.q }] : [{ a: 'p', i: r.m }, { a: 'm', n: r.o.length, d: r.d }, ...r.o.slice(0, -1).map(k => ({ a: 'c', k }))];
  if (r.f !== undefined) e.push({ a: 'f', f: r.f }); return e;
}
const zgodne = (s, dod) => { const w = (dod ? [...s.wyb, dod] : s.wyb).map(klucz); return pelne(s).filter(r => { const e = etapy(s, r); return w.every((x, i) => e[i] && klucz(e[i]) === x); }); };
const domkniety = (s, r) => { if (!r.a) return r; const L = zgodne(s, r); return L.length === 1 && etapy(s, L[0]).length === s.wyb.length + 1 ? L[0] : null; }; // etap r kończy ruch: zwraca pełny ruch
// --- bot ---
const para = p => { const n = p.length, a = p[n - 1], b = p[n - 2]; return n > 1 && (jok(a) || jok(b) || R(a) === R(b) || (S(a) === S(b) && Math.abs(R(a) - R(b)) < 3)); }, pary = (P, g) => { let n = 0; for (let i = g * 6; i < g * 6 + 6; i++) if (para(P[i])) n++; return n; };
/** Czy gracz g może w jednym ruchu zebrać meldunek: 3 albo 0. reka: jego karty, o których wiadomo; nie: czego nie robi (pomiary). */
function zysk(P, reka, g, nie) {
  const o = g * 6; for (let x = o; x < o + 6; x++) {
    const p = P[x], q = P[11 - x], T = q.length && nie !== 'figury' && !krol(q) ? q.at(-1) : -1, da = (k, ost) => zbior([...p, k]) || (ost && T >= 0 && jest(k, 12) && zbior([...p, k, T])); if (nie !== 'reka') for (const k of reka) if (da(k, true)) return 3;
    for (let i = o; i < o + 6; i++) {
      const z = P[i], w = z.at(-1), a = nie === 'mankala' ? 0 : Math.min(4, z.length); if (w === undefined) continue; if (i === x) { for (let n = 1; n <= Math.max(1, a); n++) if (zbior(z.slice(0, -n))) return 3; continue; }
      if (nie !== 'jedna' && !jok(w)) for (const d of [1, -1]) { const c = mod(i + d * KROK[S(w)]); if ((c === x && da(w, true)) || (c === 11 - x && jest(w, 11) && nie !== 'figury' && zbior([...p, w]))) return 3; }
      if (a > 1) { const e = Math.abs(i - x); if (e <= a) for (let h = 1; h <= a; h++) if (da(z[z.length - h], e > 1 && h <= e)) return 3; if (nie !== 'figury') for (const d of [1, -1]) { const n = mod(d * (11 - x - i)); if (n > 1 && n <= a) for (let h = 1; h <= n; h++) { const k = z[z.length - h]; if (jest(k, 11) && zbior([...p, k])) return 3; } } }
    } } return 0;
}
/** Ocena pełnego ruchu: zebrane teraz, najlepsza odpowiedź rywala z tego, co leży, własny następny ruch, pary czekające na trzecią kartę. */
export function wart(s, r, nie) { const g = s.tura, P = s.p.map(p => p.slice(-7)); poloz(P, r); const n = zbierz(P, g).length * 3; return n - .4 * zysk(P, [], 1 - g) + .4 * zysk(P, s.rece[g].filter(k => k !== r.h), g, nie) + .5 * (pary(P, g) - pary(P, 1 - g)) - (r.h === undefined && P.every(p => p.length) ? .3 * s.cisza : 0); }
function szybko(s, L, l) { let b = null, bv = -1e9; for (let i = Math.min(25, L.length); i--;) { const r = L.length > 25 ? L[Math.floor(l() * L.length)] : L[i], P = s.p.map(p => p.slice(-5)), g = s.tura; poloz(P, r); const v = zbierz(P, g).length * 9 + pary(P, g) - 1.5 * pary(P, 1 - g) + l(); if (v > bv) { bv = v; b = r; } } return b; }
export const zwyciezca = s => s.zeb[0].length === s.zeb[1].length ? s.ost : s.zeb[0].length > s.zeb[1].length ? 0 : 1;

const kol = i => i < 6 ? i + 1 : 12 - i, gdzie = i => `${i < 6 ? 'u ciebie' : 'u bota'} ${kol(i)}`, strona = (g, d) => (g ? -d : d) > 0 ? 'w prawo' : 'w lewo'; // strony tak, jak widzi je gracz 0 (rząd bota leży odwrotnie)
const G = {
  id: 'mancarda', nazwa: 'Mancarda Rummy', krotko: 'Remik na dwunastu odkrytych stosach: karty wędrują po nich jak w mankali, trójki zbierasz ze swojego rzędu', plik: 'wybrane/uk-mancarda.txt',
  wersja: 'we dwoje z botem, bez wymiany ręki. Stolik liczy pola, sam zbiera meldunki i dobiera karty.',
  opcje: [{ id: 'cel', nazwa: 'Koniec', lista: [['talia', 'gdy skończy się talia'], ['7', 'pierwszy z 7 meldunkami (krócej)']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), nazwy: () => N,
  rozdaj(m, l) { const t = tasuj(TALIA.slice(), l), st = (m.start + m.nr) % 2; return { n: 2, cel: +m.o?.cel || 0, p: Array.from({ length: 12 }, () => t.splice(-1)), rece: [t.splice(-REKA), t.splice(-REKA)], t, zeb: [[], []], cof: null, wyb: [], zm: [], zd: [], cisza: 0, ost: 1 - st, tura: st, tur: 0, pauza: 0, koniec: false }; },
  talia: TALIA, karty: s => [...s.p.flat(), ...s.rece.flat(), ...s.t, ...s.zeb.flat()],
  ruchy(s) { if (s.koniec) return []; if (s.tura) return zgodne(s); const e = s.wyb.length, w = new Map(); for (const r of zgodne(s)) { const x = etapy(s, r)[e]; w.set(klucz(x), x); } return e ? [...w.values(), 'wroc'] : [...w.values()]; },
  graj(s, r) {
    if (r === 'wroc') { s.wyb = []; return; } if (r.a) { const c = domkniety(s, r); if (!c) { s.wyb.push(r); return; } r = c; }
    const g = s.tura, przed = s.p.map(p => p.length), P = s.p; s.wyb = []; s.zd = []; if (r.h !== undefined) usun(s.rece[g], r.h); const w = r.s !== undefined ? P[r.s].at(-1) : -1; s.cof = w >= 0 ? [w, r.s] : null; poloz(P, r); s.zm = r.j !== undefined ? [r.j, r.q] : [];
    const Z = zbierz(P, g); for (const t of Z) { s.zeb[g].push(...t); s.zd.push(`meldunek ${karty(t)}`); }
    const pelen = s.cel && s.zeb[g].length >= 3 * s.cel; s.cisza++; const dob = () => { if (!s.t.length) return -1; s.cisza = 0; s.ost = g; const k = s.t.pop(); if (!s.t.length) s.koniec = true; return k; }; // ostatnia karta z talii: koniec od razu
    if (pelen) s.koniec = true; else { const nowe = []; for (let i = 0; i < 12; i++) if (!P[i].length) { const k = dob(); if (k >= 0) { P[i].push(k); nowe.push(`${karta(k)} (${gdzie(i)})`); s.zm.push(i); } } if (nowe.length) s.zd.push(`z talii na puste pola: ${nowe.join(', ')}`);
      if (s.rece[g].length < REKA) { const k = dob(); if (k >= 0) { s.rece[g].push(k); if (!g) s.zd.push(`dobierasz ${karta(k)}`); } } }
    for (let i = 0; i < 12; i++) if (P[i].length !== przed[i] && !s.zm.includes(i)) s.zm.push(i); s.tur++; s.tura = 1 - g; if (s.cisza >= CISZA) s.koniec = true; if (Z.length) s.pauza++;
  },
  cichy: (s, r) => r === 'wroc' || !domkniety(s, r), zdarzenia: (s, r) => s.wyb.length || r === 'wroc' ? [] : s.zd, etap: s => 'e' + s.wyb.length, jawny: () => true,
  wynik(s) { const w = zwyciezca(s), a = s.zeb[0].length, b = s.zeb[1].length; return { punkty: [a, b], kto: w, opis: `<strong>${w ? 'Wygrywa bot' : 'Wygrywasz'} ${a} : ${b}</strong><br>zebrane karty${a === b ? '; przy remisie wygrywa ten, kto ostatni dobrał kartę' : ''}${s.cisza >= CISZA ? `<br>${CISZA} ruchów bez dobierania` : ''}` }; },
  zamknij(m, s, w) { m.kto = w.kto; }, koniecMeczu: m => m.nr ? { wygrana: m.kto === 0, tekst: `${m.kto ? 'Przegrana' : 'Wygrana'} ${m.punkty.join(' : ')}` } : null,
  losuj(s, ja, l) { const d = kopia(s), q = 1 - ja, x = tasuj([...s.t, ...s.rece[q]], l); d.rece[q] = x.splice(0, s.rece[q].length); d.t = x; return d; }, // ukryte: ręka rywala i kolejność talii
  ocena(s) { const v = s.zeb[0].length - s.zeb[1].length + (s.koniec ? (zwyciezca(s) ? -3 : 3) : .5 * (pary(s.p, 0) - pary(s.p, 1))); return [v, -v]; }, horyzont: 4,
  kandydaci: (s, L) => L.length <= 8 || L[0].a ? L : L.map(r => [wart(s, r), r]).sort((a, b) => b[0] - a[0]).slice(0, 8).map(x => x[1]),
  szybki(s, L, l) { if (!L[0].a) return szybko(s, L, l); const r = szybko(s, zgodne(s), l); return etapy(s, r)[s.wyb.length]; },
  tokeny(s, r) { if (typeof r === 'string') return null; const e = r.a ? r : etapy(s, r)[s.wyb.length]; return e.a === 'k' ? ['k' + e.k] : e.a === 'p' ? ['p' + e.i] : null; }, bezOcen: true,
  opis(s, r) {
    if (r === 'wroc') return ''; r = domkniety(s, r); if (!r) return ''; const g = s.tura; if (r.j !== undefined) return `${karta(s.p[r.j].at(-1))} (${gdzie(r.j)}) zamienia się z ${karta(s.p[r.q].at(-1))} (${gdzie(r.q)})`;
    const k = r.h ?? (r.s !== undefined ? s.p[r.s].at(-1) : r.o.at(-1)), c = cel({ ...r, w: k }), P = s.p.map(p => p.slice()); poloz(P, r);
    const moc = !r.f ? '' : R(k) === 11 ? `, ${karta(k)} przeskakuje: ${gdzie(11 - c)}` : `, ${karta(k)} bierze ${karta(P[c].at(-1))}`;
    return (r.h !== undefined ? `z ręki ${karta(k)} → ${gdzie(c)}` : r.s !== undefined ? `${karta(k)} (${gdzie(r.s)}) → ${gdzie(c)}` : `ze stosu ${kol(r.m)} ${strona(g, r.d)}: ${karty(r.o)}`) + moc;
  },
  etykieta(s, r) { if (r === 'wroc') return 'Od nowa'; if (r.a === 'k') return karta(r.k); if (r.a === 'c') return karta(r.k); if (r.a === 'p') return gdzie(r.i); if (r.a === 'm') return `${kart(r.n)} ${strona(s.tura, r.d)}`; if (r.a === 'f') { const w = zgodne(s).find(x => x.f === r.f), k = w.h ?? (w.s !== undefined ? s.p[w.s].at(-1) : w.o.at(-1)); return R(k) === 11 ? (r.f ? 'Przeskocz naprzeciw' : 'Zostań') : r.f ? 'Weź kartę z naprzeciwka' : 'Nie bierz'; } return G.opis(s, r); },
  jednostka: 'zebrane karty', testM: 4, bezPunktow: true, tytul: (m, s) => s.koniec ? 'koniec' : s.cel ? `do ${s.cel} meldunków` : `w talii ${s.t.length}`,
  uklady: () => [['Trójka', '7♥ 7♣ 7♦', 'ta sama wartość'], ['Ciąg', '5♥ 6♥ 7♥', 'trzy kolejne w kolorze, kolejność w stosie dowolna']],
  wyjasnij: s => ['W turze jeden ruch: karta z ręki na swój stos, wierzchnia karta stosu o tyle pól, ile mówi jej kolor, albo 2-4 karty z wierzchu po jednej na kolejne stosy. Ruszasz tylko karty ze swojego (dolnego) rzędu.',
    `Kolor wierzchniej karty mówi, o ile pól idzie sama: ${[3, 2, 0, 1].map(c => `<span class="k${c}">${ZNAK[c]}</span> ${KROK[c]}`).join(', ')}. Pola idą w koło: za końcem twojego rzędu jest rząd bota.`,
    'Przy kilku kartach sam wybierasz, w jakiej kolejności je kładziesz. Żadnego stosu po drodze nie wolno pominąć.', 'Meldunek to trzy karty na wierzchu stosu w twoim rzędzie: ta sama wartość albo trzy kolejne w kolorze. As jest niski albo wysoki. Meldunki zbierają się same po twoim ruchu.',
    'Figury działają, gdy idą same, z ręki albo jako ostatnia z kilku kart. Walet może przeskoczyć na stos naprzeciw. Dama może wziąć wierzchnią kartę stosu naprzeciw. Król broni swojego stosu przed damą.', 'Damy i króle nie przeszkadzają: jeśli leżą na kartach meldunku albo między nimi, zostają w stosie, a meldunek i tak zbierasz.',
    '★ zastępuje dowolną kartę, jeden na meldunek (albo trzy ★ razem). Leżąc na wierzchu, nie idzie sam: zamieniasz go z wierzchnią kartą dowolnego stosu albo ruszasz w kilku kartach.', 'Karty przesuniętej do ciebie pojedynczym ruchem nie możesz w następnym ruchu odesłać tam, skąd przyszła.',
    `Koniec: ${s.cel ? `kto pierwszy zbierze ${s.cel} meldunków, albo ` : ''}gdy z talii zejdzie ostatnia karta. Wygrywa, kto zebrał więcej kart. Po ${CISZA} ruchach z rzędu bez dobierania partia też się kończy.`, 'W stosie największa jest karta wierzchnia, dalej leżą kolejne, od góry. Gruba ramka: stos zmieniony ostatnim ruchem.'],
  widok(s, ja, U) {
    const q = 1 - ja, kon = s.koniec, w = s.wyb, legal = new Set(U.gram ? G.ruchy(s).filter(r => r.a === 'p').map(r => r.i) : []), zrodlo = w.length && w[0].a === 'p' ? w[0].i : -1, zajete = new Set(w.filter(x => x.a === 'c').map(x => x.k));
    const stos = i => { const p = s.p[i], h = `<small class="nr">${kol(i)}</small><b>${p.length ? karta(p.at(-1)) : '·'}</b><span class="pod">${p.slice(0, -1).reverse().map(karta).join(' ')}</span>`, kl = `stosik${s.zm.includes(i) ? ' zmiana' : ''}${i === zrodlo ? ' zrodlo' : ''}`; return legal.has(i) ? U.cel('p' + i, h, kl) : `<span class="${kl}">${h}</span>`; };
    const rzad = g => `<div class="mankala">${[0, 1, 2, 3, 4, 5].map(x => stos((ja ? 1 - g : g) === 0 ? (g ? 6 + x : x) : (g ? 11 - x : 5 - x))).join('')}</div>`, info = p => `zebrane ${s.zeb[p].length}${s.cel ? ` z ${3 * s.cel}` : ''}`;
    const e = w.at(-1), m = w.find(x => x.a === 'm'), py = !U.gram ? '' : !e ? 'Dotknij karty z ręki albo swojego stosu.' : e.a === 'k' ? `${karta(e.k)}: na który stos?` : G.ruchy(s).some(r => r.a === 'f') ? 'Czy figura działa?' : m ? `Karta na ${zajete.size + 1}. stos ${strona(s.tura, m.d)}, ${gdzie(mod(zrodlo + m.d * (zajete.size + 1)))}:` : jok(s.p[zrodlo].at(-1)) ? '★: wskaż stos do zamiany albo przesuń kilka kart.' : `${karta(s.p[zrodlo].at(-1))}: wskaż pole albo przesuń kilka kart.`;
    const H = sortuj(s.rece[ja]), wKart = w[0]?.a === 'k' ? w[0].k : -1; return { info: s.cel ? [`w talii ${s.t.length}`] : [], gracze: { [q]: { info: info(q) + (kon ? `, ręka ${karty(sortuj(s.rece[q]))}` : '') }, [ja]: { info: info(ja) } },
      srodek: `${rzad(q)}${rzad(ja)}<div class="wynik">${[3, 2, 0, 1].map(c => `<span class="k${c}">${ZNAK[c]}</span> ${KROK[c]}`).join(' &nbsp; ')}</div>`, reka: `<div class="karty">${H.map(k => w.length && k !== wKart ? `<span class="karta pole">${karta(k)}</span>` : w.length ? `<span class="karta pole zrodlo">${karta(k)}</span>` : U.kz(k)).join('')}</div>`, pytanie: py };
  },
};
G.bot = { ...G, ruchy: s => s.koniec ? [] : zgodne(s) };
export default G;
