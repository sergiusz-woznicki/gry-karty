// Less Than Three (rulespal.com): zrzucanie układów we dwoje, 40 kart, as niski. Pukanie z mniej niż 3 kartami, dwie miotły na całą partię. Zasady: gry/wybrane/wsp-less-than-three.txt.
// s.miotly[p]: ile mioteł zostało na partię, s.uzyta: kto użył miotły w tym rozdaniu (-1 nikt), s.faza: gra | puk (zagrał i zostały mu 1-2 karty), s.pukal, s.wyszedl, s.bok: 10 kart poza rozdaniem, s.zost: ile rozdań jeszcze po tym, s.prow: przewaga gracza 0 sprzed rozdania
import { S, R, K, karty, ranga, usun, talia, kart, ile_, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const N = ['Ty', 'Bot'], TALIA = talia(1, 10), ROZDAN = 6, MIOTLA = 2.5, miotel = n => ile_(n, 'miotła', 'miotły', 'mioteł'), posort = t => t.slice().sort((a, b) => R(a) - R(b) || S(a) - S(b));
// układ { t: 's' jedna | 'g' grupa (ta sama wartość) | 'c' ciąg w kolorze, n, hi, k }
export function rozpoznaj(t) { const n = t.length; if (!n) return null; const k = posort(t), hi = R(k[n - 1]), w = x => ({ t: x, n, hi, k }); if (n === 1) return w('s'); if (R(k[0]) === hi) return n <= 4 ? w('g') : null; return k.every((x, i) => S(x) === S(k[0]) && R(x) === R(k[0]) + i) ? w('c') : null; }
export const bije = (m, top) => !top || (m.t === top.t && m.n === top.n && m.hi > top.hi);
/** Wszystkie układy z ręki (grupy we wszystkich zestawach kolorów, bo kolor liczy się w ciągach); top: tylko te, które go biją. */
export function uklady(H, top = null) {
  const o = [], ma = new Set(H), chce = (t, n, hi) => !top || (top.t === t && top.n === n && hi > top.hi);
  for (const k of H) { const r = R(k), c = S(k); if (chce('s', 1, r)) o.push({ t: 's', n: 1, hi: r, k: [k] }); if (!top || top.t === 'c') { const x = [k]; for (let i = r + 1; ma.has(K(c, i)); i++) { x.push(K(c, i)); if (chce('c', x.length, i)) o.push({ t: 'c', n: x.length, hi: i, k: x.slice() }); } } }
  if (!top || top.t === 'g') for (let r = 1; r <= 10; r++) { const g = [0, 1, 2, 3].map(c => K(c, r)).filter(k => ma.has(k)); if (g.length > 1) for (let b = 3; b < 1 << g.length; b++) { const x = g.filter((_, i) => b >> i & 1); if (x.length > 1 && chce('g', x.length, r)) o.push({ t: 'g', n: x.length, hi: r, k: x }); } }
  return o;
}
// ile zagrań potrzeba na pozbycie się ręki (na oko): zachłannie najdłuższy układ, raz z pierwszeństwem ciągów, raz grup
function zachl(H, ciagi) { const m = [0, 0, 0, 0]; for (const k of H) m[S(k)] |= 1 << R(k); let zost = H.length, n = 0; while (zost) { let bn = 1, bc = -1, br = 0; for (let c = 0; c < 4; c++) for (let r = 1; r <= 10; r++) { let d = 0; while (m[c] >> (r + d) & 1) d++; if (d > bn) { bn = d; bc = c; br = r; } r += d; } for (let r = 1; r <= 10; r++) { const d = (m[0] >> r & 1) + (m[1] >> r & 1) + (m[2] >> r & 1) + (m[3] >> r & 1); if (d > bn || (d === bn && d > 1 && !ciagi)) { bn = d; bc = 4; br = r; } } if (bn < 2) return n + zost; if (bc === 4) for (let c = 0; c < 4; c++) m[c] &= ~(1 << br); else for (let i = 0; i < bn; i++) m[bc] &= ~(1 << (br + i)); zost -= bn; n++; } return n; }
export const zagran = H => Math.min(zachl(H, true), zachl(H, false));
const bezK = (H, k) => H.filter(x => !k.includes(x)), nazwaU = m => m.t === 's' ? 'jedna' : m.t === 'c' ? `ciąg ${m.n}` : ['para', 'trójka', 'czwórka'][m.n - 2];
/** Punkty rozdania: [0, 1]. */
export function punkty(s) { const a = s.rece[0].length, b = s.rece[1].length; if (s.wyszedl >= 0) return s.wyszedl ? [0, a + 5] : [b + 5, 0]; return [Math.max(0, b - a), Math.max(0, a - b)]; }
const G = {
  id: 'less3', nazwa: 'Less Than Three', krotko: 'Zrzucanie układów we dwoje: z dwiema kartami możesz zapukać albo iść po wszystko, a dwie miotły muszą starczyć na sześć rozdań', plik: 'wybrane/wsp-less-than-three.txt',
  wersja: 'we dwoje z botem, sześć rozdań. Zaznaczasz karty, a aplikacja rozpoznaje układ.', jednostka: 'punkty',
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2), zacz: -1, miotly: [2, 2] }), nazwy: () => N,
  rozdaj(m, l) { const t = tasuj(TALIA.slice(), l), P = m.punkty, z = !m.nr ? m.start : P[0] !== P[1] ? (P[0] < P[1] ? 0 : 1) : 1 - m.zacz; return { n: 2, rece: [t.splice(0, 15), t.splice(0, 15)], bok: t, lewa: [], kto: null, top: null, zagr: [], miotly: m.miotly.slice(), uzyta: -1, zacz: z, tura: z, faza: 'gra', ost: null, pukal: -1, wyszedl: -1, zost: ROZDAN - 1 - m.nr, prow: P[0] - P[1], pauza: 0, koniec: false }; },
  talia: () => TALIA.slice(), karty: s => [...s.rece.flat(), ...s.bok, ...s.zagr, ...s.lewa.flatMap(x => x.k)],
  ruchy(s) { if (s.koniec) return []; if (s.faza === 'puk') return ['pukam', 'dalej']; const L = uklady(s.rece[s.tura], s.top); if (s.top) { L.push('pas'); if (s.uzyta < 0 && s.miotly[s.tura]) L.push('miotla'); } return L; },
  zaznacz(s, t) { if (s.faza !== 'gra' || !t.every(k => s.rece[s.tura].includes(k))) return null; const m = rozpoznaj(t); return m && bije(m, s.top) ? m : null; },
  graj(s, r) {
    const p = s.tura, q = 1 - p, zbierz = () => { for (const x of s.lewa) s.zagr.push(...x.k); s.lewa = []; s.top = null; s.pauza++; };
    if (r === 'pukam') { s.pukal = p; s.koniec = true; return; } if (r === 'dalej') { s.faza = 'gra'; s.tura = q; return; }
    if (r === 'pas') { zbierz(); s.tura = s.kto; return; } if (r === 'miotla') { s.miotly[p]--; s.uzyta = p; zbierz(); return; }
    for (const k of r.k) usun(s.rece[p], k); s.lewa.push({ p, k: r.k }); s.top = { t: r.t, n: r.n, hi: r.hi, k: r.k }; s.kto = p;
    const n = s.rece[p].length; if (!n) { s.koniec = true; s.wyszedl = p; } else if (n < 3) s.faza = 'puk'; else s.tura = q;
  },
  wynik(s) { const w = punkty(s), a = s.rece[0].length, b = s.rece[1].length, x = s.wyszedl, t = x >= 0 ? `${x ? 'Bot pozbył się' : 'Pozbyłeś się'} wszystkich kart: ${x ? a : b} + 5` : `${s.pukal ? 'Bot zapukał' : 'Zapukałeś'}: ty ${kart(a)}, bot ${kart(b)}`; return { punkty: w, opis: `<strong>${w[0] ? `Punkty dla ciebie: ${w[0]}` : w[1] ? `Punkty dla bota: ${w[1]}` : 'Nikt nie dostaje punktów'}</strong><br>${t}${b ? `<br>Botowi zostało: ${karty(posort(s.rece[1]))}` : ''}${a ? `<br>Tobie zostało: ${karty(posort(s.rece[0]))}` : ''}` }; },
  zamknij(m, s) { m.zacz = s.zacz; m.miotly = s.miotly.slice(); },
  koniecMeczu(m) { if (m.nr < ROZDAN) return null; const [a, b] = m.punkty; return { wygrana: a === b ? null : a > b, tekst: `${a === b ? 'Remis' : a > b ? 'Wygrana' : 'Przegrana'} ${a} : ${b}` }; },
  // ukryte: ręka przeciwnika i dziesięć kart poza rozdaniem
  losuj(s, ja, l) { const d = kopia(s), q = 1 - ja, u = tasuj([...s.rece[q], ...s.bok], l); d.rece[q] = u.splice(0, s.rece[q].length); d.bok = u; return d; },
  // przewaga w całej partii: punkty i niezużyte miotły (warte coś tylko, gdy są jeszcze rozdania), im bliżej końca, tym ważniejsze, kto prowadzi
  ocena(s) { const w = punkty(s), m = p => Math.min(s.miotly[p], s.zost) * MIOTLA, d = s.prow + w[0] - w[1] + m(0) - m(1), v = Math.tanh(d / (3 + 7 * Math.sqrt(s.zost))); return [v, -v]; },
  // z układów tego samego rodzaju, długości i wysokości zostaje ten, który najmniej psuje rękę
  kandydaci(s, L) { if (L.length < 4) return L; const H = s.rece[s.tura], g = new Map(), o = []; for (const m of L) { if (typeof m === 'string') { o.push(m); continue; } const x = m.t + m.n + '_' + m.hi; g.has(x) ? g.get(x).push(m) : g.set(x, [m]); } const w = []; for (const t of g.values()) { let b = t[0]; if (t.length > 1) { let bv = 99; for (const m of t) { const v = zagran(bezK(H, m.k)); if (v < bv) { bv = v; b = m; } } } w.push(b); } return [...w, ...o]; },
  szybki(s, L, l) {
    const p = s.tura, H = s.rece[p], o = s.rece[1 - p].length;
    if (s.faza === 'puk') { const d = o - H.length; return l() < (d > 0 ? (zagran(H) > 1 ? .8 : .4) : d ? .02 : o < 3 ? .4 : .1) ? 'pukam' : 'dalej'; }
    if (l() < .08) return L[Math.floor(l() * L.length)]; const z0 = zagran(H); let b = 'pas', bv = s.top ? -.9 - (o < 4 ? .8 : 0) : -99;
    for (const m of L) { if (typeof m === 'string') continue; if (m.n === H.length) return m; const v = z0 - zagran(bezK(H, m.k)) + (s.top ? 0 : m.n * .15) - m.hi * .05 + l() * .3; if (v > bv) { bv = v; b = m; } }
    return b === 'pas' && L.includes('miotla') && l() < (o < 5 ? .5 : z0 < 4 ? .3 : .08) ? 'miotla' : b;
  },
  tokeny: (s, m) => m.k.map(k => 'k' + k), etap: s => s.faza, jawny: () => true, tytul: (m, s) => `Rozdanie ${ROZDAN - s.zost} z ${ROZDAN}`,
  opis(s, r) { return typeof r === 'string' ? { pas: 'pas', miotla: 'miotła, stół pusty', pukam: `puka, zostało: ${kart(s.rece[s.tura].length)}`, dalej: 'nie puka' }[r] : `${nazwaU(r)}: ${karty(r.k)}`; },
  etykieta(s, r) { return typeof r === 'string' ? { pas: 'Pas', miotla: 'Miotła', pukam: 'Pukam', dalej: 'Gram dalej' }[r] : `${nazwaU(r)}: ${r.k.map(k => ranga(R(k)) + ZNAK[S(k)]).join(' ')}`; },
  potwierdz: (s, r) => G.etykieta(s, r),
  uklady: () => [['Jedna', '7♥', ''], ['Grupa', '7♥ 7♣', 'dwie, trzy albo cztery tej samej wartości'], ['Ciąg', '4♥ 5♥ 6♥', 'dwie albo więcej kolejnych w jednym kolorze, as jest przed dwójką']],
  wyjasnij: s => ['Pozbywasz się kart. As jest najniższy, dziesiątka najwyższa.', 'Dokładasz ten sam układ i tyle samo kart, ale wyższy. Albo pas: wtedy przeciwnik wychodzi, czym chce.', 'Pukanie: po swoim zagraniu, gdy zostały ci jedna albo dwie karty. Kto ma mniej kart, dostaje różnicę. Przy równej liczbie nikt nic nie dostaje.', 'Pozbycie się wszystkich kart: tyle punktów, ile kart ma przeciwnik, i 5 premii.', `Miotła: zamiast przebijać, zmiatasz stół i wychodzisz, czym chcesz. Masz dwie na całą partię, a w rozdaniu może paść tylko jedna, twoja albo bota.${s && s.uzyta >= 0 ? ' W tym rozdaniu już padła.' : ''}`, 'Nikt nie dobiera. Dziesięć kart jest poza rozdaniem.', 'Następne rozdanie zaczyna ten, kto ma mniej punktów.'],
  widok(s, ja, U) {
    const q = 1 - ja, z = posort(s.zagr), info = p => `${kart(s.rece[p].length)} · ${miotel(s.miotly[p])}`, n = s.rece[ja].length, d = s.rece[q].length - n;
    const poszlo = [3, 2, 0, 1].map(c => z.filter(k => S(k) === c)).filter(t => t.length).map(t => `<span class="k${S(t[0])}">${ZNAK[S(t[0])]}</span> ${t.map(k => ranga(R(k))).join(' ')}`).join(' · ');
    const srodek = `${s.top ? `<div class="wynik">${nazwaU(s.top)}: <span class="duza">${karty(s.top.k)}</span></div>` : ''}${s.uzyta >= 0 ? '<div class="wynik">miotła w tym rozdaniu już padła</div>' : ''}${poszlo ? `<div class="wynik"><small>zagrane: ${poszlo}</small></div>` : ''}`;
    const pyt = !U.gram ? '' : s.faza === 'puk' ? `Zostało ci: ${kart(n)}, botowi ${s.rece[q].length}. Pukasz (${d > 0 ? `${d} dla ciebie` : d ? `${-d} dla bota` : 'nikt nic nie dostaje'}) czy grasz dalej?` : s.top ? `Przebij: ${nazwaU(s.top)}, wyżej niż ${ranga(s.top.hi)}. Albo pas${s.uzyta < 0 && s.miotly[ja] ? ' lub miotła' : ''}.` : 'Wychodzisz: zaznacz karty.';
    return { info: [], gracze: { [q]: { info: info(q) }, [ja]: { info: info(ja) } }, srodek, reka: s.koniec ? '' : U.reka(s.rece[ja]), pytanie: pyt };
  },
};
export default G;
