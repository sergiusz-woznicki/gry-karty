// Dibble (Bryce Carter, 2026): wspinaczka we dwoje o pięć zakrytych kart punktowych, po jednej na rodzaj układu; kto kończy karty, może zgadywać swój rząd za podwójne punkty. Zasady: gry/wybrane/wsp-dibble.txt.
// Rodzaj układu = tor 0-4: jedna, para, trójka, ciąg 2, ciąg 3. s.pkt[i]: wartość karty w torze, s.poz[i]: -1 środek albo gracz, w którego rzędzie leży, s.wie[p][i]: gracz p tę kartę podejrzał (wędruje z kartą przy zamianie), s.odw[i]: odkryta dla wszystkich.
// Ruchy z ręki: { t, hi } (same wartości, bo kolory nie mają znaczenia; k: konkretne karty, gdy zaznaczył je gracz), joker: { j: 'd' dołóż | 'o' odejmij, x: wartość, t, hi, c: konkretna karta }.
// Fazy: gra | pas (kto spasował, podgląda albo zamienia) | czy (zgadywać?) | zgad (co to za karta).
import { S, R, K, karta, karty, ranga, usun, talia, kart } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const N = ['Ty', 'Bot'], TALIA = [...talia(1, 13, [0, 2, 3]), ...talia(1, 5, [1])], TORY = ['jedna', 'para', 'trójka', 'ciąg 2', 'ciąg 3'], TOR = [0, 1, 2, 3, 4], CZEGO = ['jednej', 'pary', 'trójki', 'ciągu 2', 'ciągu 3'], ILE = [1, 2, 3, 2, 3], mow = (s, f) => { if (s.op) s.op.push(f()); };
export const JOKER = K(4, 1);
const posort = t => t.slice().sort((a, b) => R(a) - R(b) || S(a) - S(b)), rangi = (t, hi) => t === 0 ? [hi] : t === 1 ? [hi, hi] : t === 2 ? [hi, hi, hi] : t === 3 ? [hi - 1, hi] : [hi - 2, hi - 1, hi];
/** Rodzaj i wysokość z samych wartości (posortowanych) albo null. */
export function rodzaj(r) { const n = r.length, hi = r[n - 1], t = n === 1 ? 0 : n > 3 || !n ? -1 : r[0] === hi ? n - 1 : r.every((x, i) => x === r[0] + i) ? n + 1 : -1; return t < 0 ? null : { t, hi }; }
const zKart = k => rodzaj(k.map(R).sort((a, b) => a - b)), bije = (m, top) => !top || (m.t === top.t && m.hi > top.hi), licz = H => { const c = new Array(16).fill(0); for (const k of H) c[R(k)]++; return c; };
export function kombinacje(H) { const c = licz(H), o = []; for (let r = 1; r <= 13; r++) { if (!c[r]) continue; o.push({ t: 0, hi: r }); if (c[r] > 1) o.push({ t: 1, hi: r }); if (c[r] > 2) o.push({ t: 2, hi: r }); if (r > 1 && c[r - 1]) { o.push({ t: 3, hi: r }); if (r > 2 && c[r - 2]) o.push({ t: 4, hi: r }); } } return o; }
// zmiany jokerem: dołożenie karty z ręki albo zdjęcie jednej, zawsze powstaje inny rodzaj
export function jokerem(H, top) {
  const b = rangi(top.t, top.hi), o = []; if (b.length < 3) { const c = licz(H); for (let x = Math.max(1, b[0] - 1); x <= Math.min(13, top.hi + 1); x++) if (c[x]) { const m = rodzaj([...b, x].sort((p, q) => p - q)); if (m) o.push({ j: 'd', x, ...m }); } }
  if (b.length > 1) for (const x of new Set(b)) { const a = b.slice(); a.splice(a.indexOf(x), 1); const m = rodzaj(a); if (m) o.push({ j: 'o', x, ...m }); } return o;
}
const zRangi = (H, r) => { const o = []; for (const x of r) o.push(H.find(k => R(k) === x && !o.includes(k))); return o; };
const kartyRuchu = (s, m) => m.j ? [m.c ?? (m.j === 'd' ? s.rece[s.tura] : s.top.k).find(k => R(k) === m.x)] : m.k || zRangi(posort(s.rece[s.tura]), rangi(m.t, m.hi));
// co gracz p wie o kartach punktowych: podejrzane, odkryte i ostatnia z pięciu przez wykluczenie
export function znane(s, p) { const z = TOR.map(i => s.odw[i] || s.wie[p][i]); let n = 0; for (const x of z) if (x) n++; return n > 3 ? z.map(() => true) : z; }
const rzad = (s, p) => TOR.filter(i => s.poz[i] === p), nieznane = (s, p) => { const z = znane(s, p), o = []; for (let v = 1; v <= 5; v++) if (!z[s.pkt.indexOf(v)]) o.push(v); return o; };
// na oko, ile zagrań do pozbycia się ręki: od dołu trójki, ciągi 3, pary, ciągi 2
function zagran(c0) { const c = c0.slice(); let n = 0; for (let r = 1; r <= 13; r++) while (c[r]) { n++; if (c[r] > 2) c[r] -= 3; else if (c[r] === 1 && c[r + 1] && c[r + 2]) { c[r]--; c[r + 1]--; c[r + 2]--; } else if (c[r] === 2) c[r] = 0; else if (c[r + 1]) { c[r]--; c[r + 1]--; } else c[r]--; } return n; }

function koniecZgad(s, p, ok) { s.mn[p] = ok ? 2 : 0; s.koniec = true; }
function odkryjZnane(s, p) { const z = znane(s, p), R = rzad(s, p); for (const i of R) if (z[i]) s.odw[i] = true; return R.every(i => s.odw[i]); }
// p może zgadywać; wiadomy rząd (u kończącego także pusty) zgaduje się sam
function pytaj(s, p) { const R = rzad(s, p), z = znane(s, p); s.tura = p; if (R.every(i => z[i]) && (R.length || p === s.out)) { s.zgaduje = p; mow(s, () => R.length ? `${p ? 'bot zna cały swój rząd' : 'znasz cały swój rząd'}, liczy się podwójnie` : `${p ? 'rząd bota' : 'twój rząd'} pusty, nikt nie zgaduje`); odkryjZnane(s, p); koniecZgad(s, p, true); } else if (!R.length) s.koniec = true; else s.faza = 'czy'; }
const gdzie = (s, i) => s.poz[i] < 0 ? 'na środku' : s.poz[i] ? 'u bota' : 'u ciebie';

const G = {
  id: 'dibble', nazwa: 'Dibble', krotko: 'Wspinaczka we dwoje o pięć zakrytych kart: każdy rodzaj układu ciągnie inną, a na koniec zgadujesz, co masz, za podwójne punkty', plik: 'wybrane/wsp-dibble.txt',
  wersja: 'we dwoje z botem. Stolik pamięta, które karty punktowe podejrzałeś ty, a które bot. Znane karty przy zgadywaniu odkrywa sam.',
  opcje: [{ id: 'dl', nazwa: 'Gra', lista: [['4', '4 rozdania'], ['2', '2 rozdania']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), nazwy: () => N,
  rozdaj(m, l) { const t = tasuj(talia(1, 13, [0, 2, 3]), l), z = (m.start + m.nr) % 2; return { n: 2, rece: [t.splice(0, 16), t.splice(0, 16)], bok: t, zagr: [], top: null, kto: null, pkt: tasuj([1, 2, 3, 4, 5], l), poz: [-1, -1, -1, -1, -1], wie: [0, 1].map(() => TOR.map(() => false)), odw: TOR.map(() => false), jok: [true, true], out: -1, zgaduje: -1, mn: [1, 1], przew: m.punkty[0] - m.punkty[1], ostatnie: m.nr + 1 >= +m.o.dl, tura: z, faza: 'gra', ost: null, pauza: 0, koniec: false, op: null }; },
  talia: () => TALIA.slice(), karty: s => [...s.rece.flat(), ...s.bok, ...s.zagr, ...(s.top ? s.top.k : []), ...s.pkt.map(v => K(1, v))],
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura; if (s.faza === 'czy') return ['zgaduj', 'bez']; if (s.faza === 'zgad') return nieznane(s, p).map(v => 'z' + v);
    if (s.faza === 'pas') { const z = znane(s, p), L = []; for (const i of TOR) if (!z[i]) L.push({ a: 'pod', i }); for (const i of TOR) for (let j = i + 1; j < 5; j++) L.push({ a: 'zam', i, j }); if (z.every(x => x)) L.push('nic'); return L; }
    const L = kombinacje(s.rece[p]); if (!s.top) return L; return [...L.filter(m => bije(m, s.top)), ...(s.jok[p] ? jokerem(s.rece[p], s.top) : []), 'pas'];
  },
  // gracz zaznacza karty z ręki; z jokerem: joker i jedna karta z ręki (dołóż) albo ze stołu (zdejmij)
  zaznacz(s, t) {
    if (s.faza !== 'gra') return null; const H = s.rece[s.tura]; if (t.includes(JOKER)) { if (t.length !== 2 || !s.top || !s.jok[s.tura]) return null; const c = t.find(k => k !== JOKER), j = H.includes(c) ? 'd' : 'o', m = jokerem(H, s.top).find(x => x.j === j && x.x === R(c)); return m ? { ...m, c } : null; }
    if (!t.every(k => H.includes(k))) return null; const m = zKart(t); return m && bije(m, s.top) ? { ...m, k: posort(t) } : null;
  },
  zaznaczalne: s => [...s.rece[s.tura], ...(s.top && s.jok[s.tura] ? [JOKER, ...s.top.k] : [])], pola: s => s.faza !== 'gra',
  graj(s, r) {
    const p = s.tura, q = 1 - p;
    if (s.faza === 'czy') { if (r === 'bez') { mow(s, () => 'nie zgaduje'); if (p === s.out) pytaj(s, q); else s.koniec = true; return; } mow(s, () => 'zgaduje swój rząd'); s.zgaduje = p; s.faza = 'zgad'; odkryjZnane(s, p); return; }
    if (s.faza === 'zgad') { const v = +r[1], i = rzad(s, p).find(i => !s.odw[i]); s.odw[i] = true; mow(s, () => `${TORY[i]}: mówi ${v}, jest ${s.pkt[i]}`); if (s.pkt[i] !== v) koniecZgad(s, p, false); else if (odkryjZnane(s, p)) koniecZgad(s, p, true); return; }
    if (s.faza === 'pas') {
      if (r === 'nic') mow(s, () => 'zna wszystkie karty, nic nie zmienia'); else if (r.a === 'pod') { s.wie[p][r.i] = true; mow(s, () => `podgląda kartę ${CZEGO[r.i]} (${gdzie(s, r.i)})`); }
      else { const { i, j } = r; for (const t of [s.pkt, ...s.wie]) [t[i], t[j]] = [t[j], t[i]]; mow(s, () => `zamienia karty ${CZEGO[i]} (${gdzie(s, i)}) i ${CZEGO[j]} (${gdzie(s, j)})`); }
      s.faza = 'gra'; s.tura = s.kto; s.pauza++; return;
    }
    if (r === 'pas') { const t = s.top.t, w = s.kto; s.zagr.push(...s.top.k); s.top = null; const byla = s.poz[t]; s.poz[t] = byla === w ? w : byla < 0 ? w : -1; mow(s, () => `pas, karta ${CZEGO[t]} ${byla === w ? `zostaje ${gdzie(s, t)}` : `idzie ${s.poz[t] < 0 ? 'na środek' : w ? 'do bota' : 'do ciebie'}`}`); s.faza = 'pas'; return; }
    const kr = kartyRuchu(s, r); let k;
    if (r.j) { s.jok[p] = false; if (r.j === 'd') { usun(s.rece[p], kr[0]); k = [...s.top.k, kr[0]]; } else { k = s.top.k.filter(x => x !== kr[0]); s.zagr.push(kr[0]); } mow(s, () => `joker ${r.j === 'd' ? 'dokłada' : 'zdejmuje'} ${karta(kr[0])}, jest ${TORY[r.t]}: ${karty(posort(k))}`); }
    else { for (const x of kr) usun(s.rece[p], x); if (s.top) s.zagr.push(...s.top.k); k = kr; mow(s, () => `${TORY[r.t]}: ${karty(k)}`); }
    s.top = { t: r.t, hi: r.hi, k: posort(k) }; s.kto = p; if (!s.rece[p].length) { s.out = p; s.pauza++; mow(s, () => 'koniec kart'); pytaj(s, p); return; } s.tura = q;
  },
  wynik(s) {
    const suma = p => rzad(s, p).reduce((a, i) => a + s.pkt[i], 0), punkty = [0, 1].map(p => suma(p) * s.mn[p]), op = p => { const R = rzad(s, p); return R.length ? `${R.map(i => karta(K(1, s.pkt[i]))).join(' ')}${s.zgaduje === p ? (s.mn[p] ? ', zgadnięte: podwójnie' : ', pomyłka: zero') : ''}` : 'nic'; };
    return { punkty, opis: `<strong>${s.out ? 'Bot skończył karty' : 'Skończyłeś karty'}, ${punkty[0]} : ${punkty[1]}</strong><br>twój rząd: ${op(0)}<br>rząd bota: ${op(1)}` };
  },
  koniecMeczu(m) { if (m.nr < +m.o.dl) return null; const [a, b] = m.punkty; return { wygrana: a === b ? null : a > b, tekst: `${a === b ? 'Remis' : a > b ? 'Wygrana' : 'Przegrana'} ${a} : ${b}` }; },
  // ukryte: ręka przeciwnika, siedem odłożonych i karty punktowe, których gracz nie zna; kto co podejrzał, widać
  losuj(s, ja, l) { const d = kopia(s), q = 1 - ja, u = tasuj([...s.rece[q], ...s.bok], l), z = znane(s, ja), n = TOR.filter(i => !z[i]), v = tasuj(n.map(i => s.pkt[i]), l); d.rece[q] = u.splice(0, s.rece[q].length); d.bok = u; n.forEach((i, x) => { d.pkt[i] = v[x]; }); return d; },
  // w ostatnim rozdaniu liczy się, kto wygra mecz, wcześniej przewaga w punktach
  ocena(s) { const [a, b] = [0, 1].map(p => rzad(s, p).reduce((x, i) => x + s.pkt[i], 0) * s.mn[p]), d = a - b, v = s.ostatnie ? Math.sign(s.przew + d) * 8 + d * .1 : d; return [v, -v]; },
  kandydaci(s, L) { if (s.faza !== 'pas') return L; const z = znane(s, s.tura); return L.filter(r => r.a !== 'zam' || s.poz[r.i] !== s.poz[r.j] || (z[r.i] && z[r.j] && s.pkt[r.i] !== s.pkt[r.j] && s.poz[r.i] < 0)); },
  szybki(s, L, l) {
    const p = s.tura, q = 1 - p; if (s.faza === 'zgad' || L.length < 2) return L[Math.floor(l() * L.length)]; const z = znane(s, p), nz = nieznane(s, p), sr = nz.reduce((a, b) => a + b, 0) / (nz.length || 1), E = i => z[i] ? s.pkt[i] : sr;
    const szansa = g => { const y = znane(s, g), zn = y.filter(x => x).length; let u = 5 - zn, w = 1; for (const i of rzad(s, g)) if (!y[i]) w /= Math.max(1, u--); return w; }, wart = g => rzad(s, g).reduce((a, i) => a + E(i), 0);
    if (s.faza === 'czy') { const M = wart(p), w = szansa(p), O = p === s.out ? wart(q) * Math.max(0, 2 * szansa(q) - 1) : 0; return 2 * w * M + O + l() * .4 - .2 > M ? 'zgaduj' : 'bez'; }
    let b = L[0], bv = -99; const we = (r, v) => { v += l() * .5; if (v > bv) { bv = v; b = r; } };
    if (s.faza === 'pas') { const w = i => s.poz[i] === p ? 1 : s.poz[i] === q ? -1 : 0, yq = znane(s, q), pewny = rzad(s, q).length > 0 && rzad(s, q).every(i => yq[i]); for (const r of L) if (r === 'nic') we(r, 0); else if (r.a === 'pod') we(r, s.poz[r.i] === p ? 1.5 : .7); else we(r, (w(r.i) - w(r.j)) * (E(r.j) - E(r.i)) * (s.rece[q].length < 5 ? 1 : .6) + (pewny && (s.poz[r.i] === q) !== (s.poz[r.j] === q) && !yq[s.poz[r.i] === q ? r.j : r.i] ? 1.5 : 0) - (w(r.i) === 1 && z[r.i] && !z[r.j] || w(r.j) === 1 && z[r.j] && !z[r.i] ? .8 : 0)); return b; }
    const H = s.rece[p], c = licz(H), z0 = zagran(c), malo = s.rece[q].length < 4 ? .5 : 0;
    for (const r of L) { if (r === 'pas') { const t = s.top.t; we(r, (s.poz[t] === q ? .35 : -.1 - E(t) * .12) - malo); continue; }
      const x = r.j ? (r.j === 'd' ? [r.x] : []) : rangi(r.t, r.hi); if (x.length === H.length) return r; for (const y of x) c[y]--; const ub = z0 - zagran(c); for (const y of x) c[y]++; we(r, ub * .7 + (s.top ? 0 : ILE[r.t] * .12) - r.hi * .035 + (s.poz[r.t] === p ? 0 : E(r.t) * .08) - (r.j ? .35 : 0)); } return b;
  },
  tokeny: (s, r) => typeof r === 'string' ? null : r.a === 'pod' ? ['r' + r.i] : r.a === 'zam' ? ['r' + r.i, 'r' + r.j] : [...(r.j ? ['k' + JOKER] : []), ...kartyRuchu(s, r).map(k => 'k' + k)],
  etap: s => s.faza, jednostka: 'rozdania', testM: 60, jawny: () => true,
  opis(s, r) { const d = kopia(s); d.op = []; G.graj(d, r); return d.op.join(', '); },
  etykieta(s, r) {
    if (typeof r === 'string') return { pas: 'Pas', nic: 'Dalej, bez zmian', zgaduj: 'Zgaduję', bez: 'Nie zgaduję' }[r] || r[1]; if (r.a === 'pod') return `Podglądam kartę ${CZEGO[r.i]}`; if (r.a === 'zam') return `Zamieniam karty ${CZEGO[r.i]} i ${CZEGO[r.j]}`;
    return r.j ? `Joker: ${r.j === 'd' ? 'dokładam' : 'zdejmuję'} ${ranga(r.x)}, będzie ${TORY[r.t]}` : `${TORY[r.t]}: ${rangi(r.t, r.hi).map(ranga).join(' ')}`;
  },
  potwierdz: (s, r) => G.etykieta(s, r),
  uklady: () => [['Jedna', '7♥', ''], ['Para', '7♥ 7♣', ''], ['Trójka', '7♥ 7♣ 7♠', ''], ['Ciąg 2', '4♣ 5♥', 'dwie kolejne, kolory dowolne'], ['Ciąg 3', '4♣ 5♥ 6♥', 'trzy kolejne; A 2 3 tak, K A nie']],
  wyjasnij: s => ['Cel: mieć w swoim rzędzie dużo punktów, gdy rozdanie się skończy. Pięć zakrytych kart ma wartości 1, 2, 3, 4 i 5. Każda leży w torze jednego rodzaju układu.', 'Przebijasz tym samym rodzajem, wyżej (as jest najniższy). Kto spasuje, przysuwa rywalowi kartę z toru ostatniego układu o krok: ze środka do jego rzędu albo z twojego rzędu na środek.', 'Spasowałeś: podejrzyj jedną kartę punktową albo zamień miejscami dwie w ciemno. Znane karty Stolik pokazuje ci do końca, „bot wie” znaczy, że podejrzał ją bot.', 'Joker, raz na rozdanie: zamiast przebijać zaznacz ★ i jedną kartę. Karta z ręki dołącza do układu rywala, karta ze stołu z niego odpada. Powstaje inny rodzaj, liczy się jako twój.', 'Kto pozbędzie się kart, kończy rozdanie i może zgadywać karty w swoim rzędzie: wszystkie trafione liczą się podwójnie, jedna pomyłka daje zero. Gdy nie chce, może zgadywać drugi.'],
  widok(s, ja, U) {
    const q = 1 - ja, z = s.koniec ? TOR.map(() => true) : znane(s, ja), yq = s.wie[q], poszlo = licz([...s.zagr, ...(s.top ? s.top.k : [])]), pole = i => { const h = `${z[i] ? karta(K(1, s.pkt[i])) : '?'}${s.odw[i] && !s.koniec ? "<small>odkryta</small>" : yq[i] ? "<small>bot wie</small>" : ""}`; return U.gram && s.faza === 'pas' ? U.cel('r' + i, h, 'tk') : `<span class="tk">${h}</span>`; };
    const wiersz = (g, n) => `<b>${n}</b>${TOR.map(i => s.poz[i] === g ? pole(i) : '<span class="puste"></span>').join('')}`, jok = !s.koniec && s.faza === 'gra' && s.jok[ja], bierz = U.gram && jok && s.top;
    const reszta = [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].filter(r => poszlo[r]).map(r => `${ranga(r)}${poszlo[r] > 1 ? `×${poszlo[r]}` : ''}`).join(' ');
    const srodek = `<div class="dibble"><span></span>${TORY.map(t => `<small>${t}</small>`).join('')}${wiersz(q, 'Bot')}${wiersz(-1, 'środek')}${wiersz(ja, 'Ty')}</div>${s.top ? `<div class="wynik">${s.kto === ja ? 'twoje' : 'bota'}, ${TORY[s.top.t]}: ${bierz ? s.top.k.map(k => U.kz(k)).join(' ') : `<span class="duza">${karty(s.top.k)}</span>`}</div>` : ''}${reszta ? `<div class="wynik"><small>zagrane: ${reszta}</small></div>` : ''}`;
    const cel = s.top ? rzadCel(s, ja) : ''; return { info: s.ostatnie ? ['ostatnie rozdanie'] : [], gracze: { [q]: { info: `${kart(s.rece[q].length)}, joker ${s.jok[q] ? 'jest' : 'zużyty'}` }, [ja]: { info: `${kart(s.rece[ja].length)}${s.jok[ja] ? '' : ', joker zużyty'}` } }, srodek,
      reka: s.koniec ? '' : `<div class="karty">${posort(s.rece[ja]).map(k => U.kz(k)).join('')}${jok ? U.kz(JOKER) : ''}</div>`,
      pytanie: !U.gram ? '' : s.faza === 'czy' ? `${s.out === ja ? 'Skończyłeś karty.' : 'Bot nie zgaduje.'} Zgadujesz swój rząd? Trafione podwójnie, jedna pomyłka daje zero.` : s.faza === 'zgad' ? `Jaka wartość leży w twoim rzędzie, tor: ${TORY[rzad(s, ja).find(i => !s.odw[i])]}?` : s.faza === 'pas' ? 'Spasowałeś. Dotknij jednej karty punktowej, żeby ją podejrzeć, albo dwóch, żeby je zamienić.' : s.top ? `Przebij: ${TORY[s.top.t]} wyżej niż ${ranga(s.top.hi)}${jok ? ', joker (★ i jedna karta)' : ''} albo pas${cel}.` : 'Wychodzisz: zaznacz karty.' };
  },
};
// co da pas: dokąd pójdzie karta punktowa
const rzadCel = (s, ja) => { const x = s.poz[s.top.t]; return s.kto === ja ? '' : x === s.kto ? ' (karta i tak jest u bota)' : x === ja ? ' (twoja karta wróci na środek)' : ' (karta pójdzie do bota)'; };
export default G;
