// Wiatrak (Lech Pijanowski, solo): dwie talie, dwanaście stosów i osiem baz (na kolor jedna od asa, jedna od króla), trzy rozłożenia. Zasady: gry/wybrane/solo-wiatrak.txt.
// s.k: 12 stosów (numer w książce minus 1), wierzch na końcu; s.up / s.dn: wierzchy baz koloru (0 i 14: baza jeszcze nie założona); s.kol: w której kolumnie leżą bazy koloru (wg kolejności pojawiania się);
// s.tal: karty do rozłożenia, następna na końcu; s.r: które rozłożenie. Ruchy: { k, d: 'c' + stos | 'u' + kolor | 'd' + kolor }, { k: null, d, t: kolor } między bazami, 'dalej' (następne dwanaście), 'zbierz'
import { S, R, K, DRUGA, karta, kart, kolor, talia } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const T104 = [...talia(1, 13), ...talia(1, 13).map(k => k + DRUGA)], BEZ = 200, gora = c => c[c.length - 1];
// kolumna budynku: stosy 1 i 10, 2 i 9, 3 i 8, 4 i 7; -1: skrzydło (5, 6, 11, 12)
export const KOLUMNA = [0, 1, 2, 3, -1, -1, 3, 2, 1, 0, -1, -1];
export const obok = (a, b) => { if (S(a) !== S(b)) return false; const d = Math.abs(R(a) - R(b)); return d === 1 || d === 12; };
/** Ile wierzchnich kart stosu leży po kolei. */
export const ciag = c => { let n = c.length ? 1 : 0; while (n && n < c.length && obok(c[c.length - n], c[c.length - n - 1])) n++; return n; };
const naBazy = (s, k) => { const c = S(k), r = R(k), L = []; if (s.up[c] && r === s.up[c] + 1) L.push('u' + c); if (s.dn[c] < 14 && r === s.dn[c] - 1) L.push('d' + c); return L; };
export function ruchyW(s, solver) {
  const L = [], C = s.k;
  if (s.tal.length) { for (let i = 0; i < 12; i++) if (C[i].length) { const k = gora(C[i]); if (KOLUMNA[i] < 0 || KOLUMNA[i] === s.kol.indexOf(S(k))) for (const d of naBazy(s, k)) L.push({ k, d }); } L.push('dalej'); return L; }
  let pusty = -1; const puste = []; for (let i = 0; i < 12; i++) if (!C[i].length) puste.push(i); if (solver && puste.length) { pusty = puste[0]; puste.length = 0; puste.push(pusty); }
  for (let i = 0; i < 12; i++) { const c = C[i]; if (!c.length) continue; const k = gora(c), n = ciag(c); for (const d of naBazy(s, k)) L.push({ k, d });
    for (let j = 0; j < 12; j++) if (j !== i && C[j].length && obok(k, gora(C[j]))) for (let a = 1; a <= n; a++) L.push({ k: c[c.length - a], d: 'c' + j });
    if (R(k) === 1 || R(k) === 13) for (let a = 1; a <= n; a++) if (a < c.length) for (const j of puste) L.push({ k: c[c.length - a], d: 'c' + j }); }
  for (let c = 0; c < 4; c++) if (s.up[c] && s.dn[c] < 14 && s.dn[c] === s.up[c] + 1) { if (s.up[c] > 1) L.push({ k: null, d: 'd' + c, t: c }); if (s.dn[c] < 13) L.push({ k: null, d: 'u' + c, t: c }); }
  if (s.r < s.mr) L.push('zbierz'); return L; }
export const naBazach = s => { let n = 0; for (let c = 0; c < 4; c++) n += s.up[c] + 14 - s.dn[c]; return n; };
/** Nowy stan po ruchu (stosy bez zmian są wspólne). */
export function po(s, m) {
  if (m === 'dalej') return cykl({ ...s, k: s.k.map(c => c.slice()), up: s.up.slice(), dn: s.dn.slice(), kol: s.kol.slice(), tal: s.tal.slice() });
  if (m === 'zbierz') return cykl({ ...s, up: s.up.slice(), dn: s.dn.slice(), kol: s.kol.slice(), tal: s.k.flat().reverse(), k: Array.from({ length: 12 }, () => []), r: s.r + 1 });
  const c = +m.d.slice(1), z = m.d[0], d = { ...s }; if (m.k === null) { d.up = s.up.slice(); d.dn = s.dn.slice(); if (z === 'd') { d.up[c]--; d.dn[c]--; } else { d.up[c]++; d.dn[c]++; } return d; }
  const i = s.k.findIndex(x => x.includes(m.k)); d.k = s.k.slice(); d.k[i] = s.k[i].slice(); const t = d.k[i].splice(d.k[i].indexOf(m.k)).reverse();
  if (z === 'c') d.k[c] = [...s.k[c], ...t]; else if (z === 'u') { d.up = s.up.slice(); d.up[c]++; } else { d.dn = s.dn.slice(); d.dn[c]--; }
  return d; }
// dwanaście kart na stosy 1-12, potem asy i króle, których bazy jeszcze nie ma, na środek; po ruchach z baz nic się nie odsłania na nowo
function cykl(d) { for (let i = 0; i < 12 && d.tal.length; i++) d.k[i].push(d.tal.pop());
  for (let zm = true; zm;) { zm = false; for (const c of d.k) { if (!c.length) continue; const k = gora(c), x = S(k); if (R(k) === 1 && !d.up[x]) d.up[x] = 1; else if (R(k) === 13 && d.dn[x] === 14) d.dn[x] = 13; else continue; c.pop(); if (!d.kol.includes(x)) d.kol.push(x); zm = true; } }
  return d; }
export const nowe = (l, mr = 3) => cykl({ mr, k: Array.from({ length: 12 }, () => []), up: [0, 0, 0, 0], dn: [14, 14, 14, 14], kol: [], tal: tasuj(T104.slice(), l), r: 1 });
const klucz = s => { const g = k => String.fromCharCode((k & 127) + 33); let t = s.k.map(c => c.map(g).join('')); return t.sort().join('|') + '/' + s.up.join('.') + '/' + s.dn.join('.'); };
export const W = { baza: 10, para: 2, pusty: 4, pod: 1, krok: .15 };
/** Im więcej, tym lepiej: karty na bazach, karty leżące przy sąsiednich, wolne miejsca; minus to, co leży na kartach potrzebnych na bazy. */
export function wart(s) { let v = W.baza * naBazach(s); for (const c of s.k) { if (!c.length) { v += W.pusty; continue; } for (let j = 1; j < c.length; j++) if (obok(c[j], c[j - 1])) v += W.para; for (let j = 0; j < c.length - 1; j++) { const x = S(c[j]), r = R(c[j]); if (r === s.up[x] + 1 || r === s.dn[x] - 1) { let z = 0; for (let q = j + 1; q < c.length; q++) if (!obok(c[q], c[q - 1])) z++; v -= W.pod * z; } } } return v; }
/** Szukanie od najlepszych w jednym rozłożeniu: { naj: [stany końcowe od najlepszego], wygr } z drogą w p / m. */
export function szukaj(s0, LIM = 4000, ILE = 1) {
  const seen = new Set([klucz(s0)]), Q = []; let mx = 0, ile = 0; const wloz = x => { const f = x.w - W.krok * x.g, i = Math.max(0, Math.round(f + 100)); (Q[i] || (Q[i] = [])).push(x); if (i > mx) mx = i; ile++; };
  const st = { s: s0, w: wart(s0), g: 0, p: null, m: null }, naj = [st]; wloz(st); let n = 0;
  while (ile && n++ < LIM) { while (!Q[mx] || !Q[mx].length) mx--; const x = Q[mx].pop(); ile--;
    for (const m of ruchyW(x.s, true)) { if (m === 'zbierz') continue; const s = po(x.s, m), q = klucz(s); if (seen.has(q)) continue; seen.add(q); const y = { s, w: wart(s), g: x.g + 1, p: x, m }; if (naBazach(s) === 104) return { naj: [y], wygr: true };
      if (naj.length < ILE || y.w > naj[naj.length - 1].w) { naj.push(y); naj.sort((a, b) => b.w - a.w); if (naj.length > ILE) naj.pop(); } wloz(y); } }
  return { naj, wygr: false, dno: !ile }; }
export const drogaDo = x => { const L = []; for (let z = x; z.m; z = z.p) L.push(z.m); return L.reverse(); };
/** Rozkładanie do końca: wszystko, co pasuje, od razu na bazy. */
export function rozloz(s) { while (s.tal.length) { const L = ruchyW(s); s = po(s, L[0]); } return s; }
// podpowiedź: cała droga do końca rozłożenia zapamiętana (dokładny układ), żeby kolejne nie skakały między planami; przed zebraniem kart kilka najlepszych końcówek sprawdzonych w następnym rozłożeniu (kolejność kart jest już znana)
const DROGA = new Map(), dokl = s => s.k.map(c => c.join('.')).join('|') + '/' + s.up + '/' + s.dn + '/' + s.r + s.mr;
export function plan(s, LIM = 2500, ILE = 12) {
  if (s.tal.length) return ruchyW(s)[0]; const k = dokl(s); if (DROGA.has(k)) return DROGA.get(k); if (DROGA.size > 5000) DROGA.clear();
  const o = s.r < s.mr, x = szukaj(s, LIM, o ? ILE : 1); let y = x.naj[0]; if (!x.wygr && o) { let b = -1e9; for (const c of x.naj) { const z = szukaj(rozloz(po(c.s, 'zbierz')), LIM / 4, 1), v = z.wygr ? 1e9 : z.naj[0].w; if (v > b) { b = v; y = c; } } }
  let c = s; for (const m of drogaDo(y)) { DROGA.set(dokl(c), m); c = po(c, m); } if (!x.wygr) DROGA.set(dokl(c), o ? 'zbierz' : ruchyW(c)[0] || null); return DROGA.get(k); }
/** Ostatnie rozłożenie przeszukane do dna i nic: na pewno już nie wyjdzie. */
const martwe = s => { if (s.tal.length || s.r < s.mr || s.koniec) return false; const x = szukaj(s, 3000, 1); return !x.wygr && x.dno; };
const nrW = (s, k) => s.k.findIndex(c => c.includes(k)) + 1, naCo = (s, m) => { const c = s.k[+m.d.slice(1)]; return c.length ? `na ${karta(gora(c))} (stos ${+m.d.slice(1) + 1})` : `na wolne miejsce (stos ${+m.d.slice(1) + 1})`; };
const G = {
  dwaKolory: () => true, id: 'wiatrak', nazwa: 'Wiatrak', krotko: 'Solo na dwie talie: osiem baz, od asów w górę i od króli w dół, trzy rozłożenia tych samych kart', plik: 'wybrane/solo-wiatrak.txt',
  wersja: 'pełne zasady. Asy i króle zakładają bazy same, resztę ruchów robisz ty. Kilka kart leżących po kolei przenosisz jednym ruchem. 200 ruchów bez nowej karty na bazie kończy grę.',
  opcje: [{ id: 'roz', nazwa: 'Rozłożenia', lista: [['3', '3'], ['2', '2 (trudniej)']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj: (m, l) => ({ ...nowe(l, +m.o.roz), n: 1, tura: 0, pauza: 0, koniec: false, wygrana: false, ost: null, bez: 0 }),
  ruchy: s => s.koniec ? [] : ruchyW(s),
  graj(s, m) { const b = naBazach(s), x = po(s, m); Object.assign(s, x); s.ost = m; s.bez = typeof m === 'string' || naBazach(s) > b ? 0 : s.bez + 1; if (naBazach(s) === 104) s.koniec = s.wygrana = true; else if (s.bez >= BEZ || !ruchyW(s).length) s.koniec = true; },
  wynik(s) { const z = 104 - naBazach(s); return { punkty: [-z], opis: s.wygrana ? `<strong>Wygrana</strong> w ${s.r}. rozłożeniu` : `<strong>Koniec</strong>: ${s.bez >= BEZ ? `${BEZ} ruchów bez nowej karty na bazie` : 'brak ruchów'}, zostało ${kart(z)}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] === 0, tekst: m.punkty[0] === 0 ? 'Wygrana' : `Zostało ${kart(-m.punkty[0])}` } : null,
  losuj: (s, kto, l) => { const d = kopia(s); if (d.r === 1) d.tal = tasuj(d.tal, l); return d; }, rada: s => plan(s), ocena: s => [s.wygrana ? 104 : wart(s) / W.baza], horyzont: 60,
  szybki(s, L, l) { let b = L[0], bv = -1e9; for (const m of L) { const v = m === 'dalej' ? -1e6 : m === 'zbierz' ? wart(s) + 3 : wart(po(s, m)) + l() * 3; if (v > bv) { bv = v; b = m; } } return b; },
  martwe: s => martwe(s) ? 'Najlepiej <b>cofnij</b>: z tego miejsca pasjans już nie wyjdzie.' : null,
  tokeny: (s, m) => typeof m === 'string' || m.k === null ? null : ['k' + m.k, m.d],
  etykieta: (s, m) => m === 'dalej' ? `Rozłóż następne ${Math.min(12, s.tal.length)}` : m === 'zbierz' ? 'Zbierz stosy i rozłóż od nowa' : m.k === null ? `${karta(K(m.t, m.d[0] === 'd' ? s.up[m.t] : s.dn[m.t]))} z bazy na bazę ${m.d[0] === 'd' ? 'od króla' : 'od asa'}`
    : m.d[0] === 'c' ? (() => { const c = s.k[nrW(s, m.k) - 1]; return `${c.slice(c.indexOf(m.k)).reverse().map(karta).join(' ')} ${naCo(s, m)}`; })() : `${karta(m.k)} na bazę ${m.d[0] === 'u' ? 'od asa' : 'od króla'}`,
  opis: (s, m) => G.etykieta(s, m),
  etap: s => s.tal.length ? 'rozkładanie' : 'gra', bezPunktow: true, bezDziennika: true, jednostka: 'karty, które zostały (minus)', testM: 3,
  widok(s, ja, U) {
    const L = U.gram ? ruchyW(s).filter(m => m.k) : [], src = new Set(L.map(m => m.k)), dst = new Set(L.map(m => m.d)), rozk = s.tal.length > 0;
    const baza = (t, c, r, puste) => { const h = r ? karta(K(c, r)) : `<small>${puste}</small>`; return dst.has(t + c) ? U.cel(t + c, h, 'stos mala') : `<span class="karta pole mala">${h}</span>`; }, kol = [0, 1, 2, 3].map(i => s.kol[i]);
    const wiersz = (t, naz) => `<small>${naz}</small>${kol.map(c => c === undefined ? '<span class="karta pole mala"><small>·</small></span>' : baza(t, c, t === 'u' ? s.up[c] : s.dn[c] % 14, t === 'u' ? 'A' : 'K')).join('')}`;
    const rz = (c, i) => { const q = KOLUMNA[i], kto = !rozk ? '' : q < 0 ? '✶' : s.kol[q] === undefined ? '·' : kolor(s.kol[q]); return `<div class="wiat"><small>${i + 1}${kto ? ` ${kto}` : ''}</small><div class="otk">${c.map((k, j) => j >= c.length - ciag(c) && src.has(k) ? U.kz(k) : `<span class="karta odk">${karta(k)}</span>`).join('')}${dst.has('c' + i) ? U.cel('c' + i, '<small>' + (c.length ? '◀' : 'wolne') + '</small>', 'dol') : c.length ? '' : '<span class="karta pusta">·</span>'}</div></div>`; };
    return { info: [`rozłożenie <b>${s.r}</b>/${s.mr}`, `na bazach <b>${naBazach(s)}</b>/104`, ...(rozk ? [`do rozłożenia <b>${s.tal.length}</b>`] : []), ...(s.bez >= 120 ? [`bez nowej karty na bazie <b>${s.bez}</b>/${BEZ}`] : [])],
      srodek: `<div class="wiatb">${wiersz('u', 'od asa ↑')}${wiersz('d', 'od króla ↓')}</div><div class="otr">${s.k.map(rz).join('')}</div>`,
      pytanie: s.koniec ? '' : rozk ? 'Połóż na bazy, co pasuje: ze stosu ze znakiem koloru tylko ten kolor, ze skrzydła ✶ każdy. Potem rozłóż dalej.' : 'Kliknij kartę z prawego końca (albo pierwszą z ciągu), potem bazę, ◀ albo wolne miejsce.' };
  },
  wyjasnij(s) { const w = ['Każdy kolor ma dwie bazy: od asa w górę i od króla w dół. Wygrywasz, gdy leżą na nich wszystkie 104 karty.'];
    if (s && s.tal.length) w.push('Trwa <b>rozkładanie</b>, po dwanaście kart. Ze skrzydeł (stosy 5, 6, 11, 12, znak ✶) wolno kłaść na każdą bazę, z budynku tylko na bazy tego koloru, który stoi przy numerze stosu. Między stosami jeszcze nic nie przekładasz.');
    else w.push('Kartę z prawego końca stosu kładziesz na bazę albo na inny stos: ten sam kolor, o jeden wyżej albo niżej, as sąsiaduje z królem. Na wolne miejsce tylko as albo król.', 'Karty leżące po kolei przeniesiesz jednym ruchem: kliknij najgłębszą z nich. Ciąg się wtedy odwraca.', 'Gdy bazy jednego koloru się spotkają (np. 7 i 8), wolno przekładać karty z jednej na drugą.', s && s.r < s.mr ? `<b>Zbierz stosy</b>, gdy nic już nie pomaga: te same karty, w tej samej kolejności, rozłożysz od nowa. Zostało: ${s.mr - s.r}.` : 'To <b>ostatnie rozłożenie</b>.');
    return w; },
  karty: s => { const z = []; for (let c = 0; c < 4; c++) { for (let r = 1; r <= s.up[c]; r++) z.push(K(c, r)); for (let r = 13; r >= s.dn[c]; r--) z.push(K(c, r)); } return [...s.k.flat(), ...s.tal, ...z].map(k => k & 127); }, talia: T104.map(k => k & 127), // dwa egzemplarze karty są nie do odróżnienia
  jawna: true, // zakryta jest tylko talia w pierwszym rozkładaniu (losuj ją tasuje)
};
export { BEZ, T104, klucz };
export default G;
