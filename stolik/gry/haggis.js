// Haggis: wspinaczka we dwoje; grupy, ciągi, schody i bomby; figury jawne i dzikie. Zasady: gry/wybrane/wsp-haggis.txt.
import { S, R, K, talia, kolor, usun, bez, ile, ile_, DRUGA } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js'; import { rozdziel } from '../wspolne/lewy.js'; import { ranga } from '../wspolne/karty.js';
const FIG = p => [11, 12, 13].map(r => K(4, r) + (p ? DRUGA : 0)), fig = k => S(k) === 4, pkt = k => fig(k) ? [0, 2, 3, 5][R(k) - 10] : [3, 5, 7, 9].includes(R(k)) ? 1 : 0;
const BOMBY = ['3-5-7-9 w różnych kolorach', 'W-D', 'W-K', 'D-K', 'W-D-K', '3-5-7-9 w jednym kolorze'], ZN = ['♣', '♦', '♥', '♠'];
export const nazwa = k => fig(k) ? ranga(R(k)) : R(k) + ZN[S(k)];
// kombinacja: { t: 's' pojedyncza | 'g' grupa | 'c' ciąg | 'x' schody | 'b' bomba, n, hi, w (szerokość schodów), b (siła bomby), k: karty }
const kombi = (t, k, hi, o = {}) => ({ t, n: k.length, hi, k, ...o });
export function bije(m, top) { if (!top) return true; if (m.t === 'b') return top.t !== 'b' || m.b > top.b; return top.t !== 'b' && m.t === top.t && m.n === top.n && (m.w || 0) === (top.w || 0) && m.hi > top.hi; }
/** Wszystkie rozpoznania zestawu kart jako kombinacji (dzikie figury zastępują niższe karty). */
export function rozpoznaj(t) {
  const N = t.filter(k => !fig(k)), W = t.filter(fig), w = W.length, o = [];
  if (!N.length) { if (w === 1) o.push(kombi('s', t, R(W[0]))); else { const r = W.map(R).sort().join(''); const b = { '1112': 1, '1113': 2, '1213': 3, '111213': 4 }[r]; if (b) o.push(kombi('b', t, 0, { b })); } return o; }
  if (!w && N.length === 4 && N.map(R).sort((a, b) => a - b).join() === '3,5,7,9') { const s = new Set(N.map(S)); if (s.size === 4) o.push(kombi('b', t, 0, { b: 0 })); if (s.size === 1) o.push(kombi('b', t, 0, { b: 5 })); }
  if (t.length === 1) o.push(kombi('s', t, R(t[0])));
  const rangi = [...new Set(N.map(R))].sort((a, b) => a - b);
  if (rangi.length === 1 && t.length >= 2) o.push(kombi('g', t, rangi[0]));
  if (new Set(N.map(S)).size === 1 && rangi.length === N.length && t.length >= 3) { const L = t.length, lo0 = rangi[0], hi = Math.min(10, lo0 + L - 1); if (hi >= rangi.at(-1) && hi - L + 1 >= 2) o.push(kombi('c', t, hi)); }
  const m = rangi.length; if (m >= 2 && rangi.at(-1) - rangi[0] === m - 1 && t.length % m === 0) { const sz = t.length / m, kol = new Set(N.map(S)); if (sz >= 2 && kol.size <= sz && rangi.every(r => { const x = N.filter(k => R(k) === r); return new Set(x.map(S)).size === x.length; })) o.push(kombi('x', t, rangi.at(-1), { w: sz })); }
  return o;
}
/** Kandydaci na ruchy z ręki: po jednym przedstawicielu każdego rodzaju i wysokości. */
export function kombinacje(reka) {
  const N = reka.filter(k => !fig(k)), W = reka.filter(fig).sort((a, b) => R(a) - R(b)), o = [], dod = t => { for (const x of rozpoznaj(t)) o.push(x); };
  for (const k of W) dod([k]); for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length; j++) dod([W[i], W[j]]); if (W.length === 3) dod(W);
  const wg = r => N.filter(k => R(k) === r); for (let r = 2; r <= 10; r++) { const a = wg(r); if (!a.length) continue; dod([a[0]]); for (let n = 2; n <= a.length + W.length; n++) { const na = Math.min(a.length, n); dod([...a.slice(0, na), ...W.slice(0, n - na)]); } }
  for (let c = 0; c < 4; c++) for (let lo = 2; lo <= 8; lo++) for (let hi = lo + 2; hi <= 10; hi++) { const t = [], braki = []; for (let r = lo; r <= hi; r++) { const k = N.find(x => S(x) === c && R(x) === r); if (k !== undefined) t.push(k); else braki.push(r); } if (!t.length || braki.length > W.length) continue; const x = [...t, ...W.slice(0, braki.length)]; if (rozpoznaj(x).some(y => y.t === 'c' && y.hi === hi)) o.push(kombi('c', x, hi)); }
  for (let sz = 2; sz <= 4; sz++) for (let mask = 0; mask < 16; mask++) { const ks = [0, 1, 2, 3].filter(c => mask >> c & 1); if (ks.length !== sz) continue; for (let lo = 2; lo <= 9; lo++) for (let hi = lo + 1; hi <= 10; hi++) { const t = []; let br = 0, ok = true; for (let r = lo; r <= hi; r++) { let jest = 0; for (const c of ks) { const k = N.find(x => S(x) === c && R(x) === r); if (k !== undefined) { t.push(k); jest++; } else br++; } if (!jest) ok = false; } if (!ok || br > W.length) continue; o.push(kombi('x', [...t, ...W.slice(0, br)], hi, { w: sz })); } }
  for (const s of [[0, 1, 2, 3]]) { const x = [3, 5, 7, 9].map(r => N.filter(k => R(k) === r)); if (x.every(a => a.length)) { const t = [], uz = new Set(); for (const a of x) { const k = a.find(y => !uz.has(S(y))); if (k !== undefined) { t.push(k); uz.add(S(k)); } } if (t.length === 4) o.push(kombi('b', t, 0, { b: 0 })); } }
  for (let c = 0; c < 4; c++) { const t = [3, 5, 7, 9].map(r => N.find(k => S(k) === c && R(k) === r)); if (t.every(k => k !== undefined)) o.push(kombi('b', t, 0, { b: 5 })); }
  const widz = new Set(); return o.filter(x => { const k = `${x.t}${x.n}-${x.hi}-${x.w || 0}-${x.b ?? ''}-${x.k.filter(fig).length}`; if (widz.has(k)) return false; widz.add(k); return true; });
}
const opis = m => m.t === 'b' ? `bomba ${BOMBY[m.b]}` : m.t === 's' ? 'pojedyncza' : m.t === 'g' ? `grupa ${m.n}` : m.t === 'c' ? `ciąg ${m.n}` : `schody ${m.n / m.w}×${m.w}`;
function koniecLewy(s, w) { const bomba = s.top && s.top.t === 'b'; s.wziete[bomba ? 1 - w : w].push(...s.lewa); s.lewa = []; s.top = null; s.kto = null; s.tura = w; }
const G = {
  id: 'haggis', nazwa: 'Haggis', krotko: 'Wspinaczka we dwoje: grupy, ciągi, schody, bomby; figury dzikie', plik: 'wybrane/wsp-haggis.txt',
  wersja: 'we dwoje. Zaznaczasz karty, a aplikacja rozpoznaje kombinację (figury jako dzikie zastępują dowolne karty 2-10). Zakład (że pierwszy pozbędziesz się kart) przed pierwszą zagraną kartą. Do 250 albo krócej, do 100.',
  opcje: [{ id: 'do', nazwa: 'Gra', lista: [['250', 'do 250'], ['100', 'krótko, do 100']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), nazwy: () => ['Ty', 'Bot'],
  rozdaj(m, los) { const t = tasuj(talia(2, 10), los), p0 = m.nr ? (m.punkty[0] < m.punkty[1] ? 0 : m.punkty[1] < m.punkty[0] ? 1 : (m.start + m.nr) & 1) : m.start; return { n: 2, rece: [0, 1].map(p => [...t.splice(0, 14), ...FIG(p)]), haggis: t, wziete: [[], []], lewa: [], top: null, kto: null, zaklad: [null, null], gral: [false, false], ost: null, tura: p0, braki: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], pauza: 0, koniec: false, wyszedl: null }; },
  ruchy(s) { const p = s.tura, L = kombinacje(s.rece[p]).filter(m => bije(m, s.top)); if (s.top) L.push('pas'); if (!s.gral[p] && s.zaklad[p] === null) L.push('z5', 'z15', 'z30'); return L; },
  zaznacz(s, t) { if (!t.every(k => s.rece[s.tura].includes(k))) return null; const o = rozpoznaj(t).filter(m => bije(m, s.top)); return o.length ? o.sort((a, b) => (s.top ? 0 : 'bxcgs'.indexOf(a.t) - 'bxcgs'.indexOf(b.t)) || b.hi - a.hi)[0] : null; },
  graj(s, r) {
    const p = s.tura; if (typeof r === 'string' && r[0] === 'z') { s.zaklad[p] = +r.slice(1); s.ost = { p, z: s.zaklad[p] }; return; }
    if (r === 'pas') { s.ost = { p, pas: true }; s.pauza++; return koniecLewy(s, s.kto); }
    for (const k of r.k) usun(s.rece[p], k); s.gral[p] = true; s.lewa.push(...r.k); s.top = r; s.kto = p; s.ost = { p, m: r };
    if (!s.rece[p].length) { s.wyszedl = p; const q = 1 - p; s.reszta = s.rece[q].slice(); s.wziete[p].push(...s.lewa, ...s.rece[q], ...s.haggis); s.lewa = []; s.koniec = true; return; } s.tura = 1 - p;
  },
  wynik(s) { const w = s.wyszedl, q = 1 - w, kar = 5 * s.reszta.length, kart = s.wziete.map(t => t.reduce((a, k) => a + pkt(k), 0)), z = [0, 0]; for (const p of [0, 1]) if (s.zaklad[p]) z[p === w ? p : 1 - p] += s.zaklad[p]; const punkty = [0, 1].map(p => kart[p] + z[p] + (p === w ? kar : 0));
    return { punkty, opis: `<strong>${w ? 'Bot pierwszy pozbył się kart' : 'Pierwszy pozbyłeś się kart'}</strong><br>za karty przeciwnika ${kar}; z lew ${kart.join(' : ')}${z.some(x => x) ? `; zakłady ${z.join(' : ')}` : ''}<br>razem ${punkty.join(' : ')}` }; },
  koniecMeczu(m) { const cel = +m.o.do, p = m.punkty; if (Math.max(...p) < cel || p[0] === p[1]) return null; const ja = p[0] > p[1]; return { wygrana: ja, tekst: `${ja ? 'Wygrałeś' : 'Przegrałeś'} ${p.join(' : ')}` }; },
  losuj(s, kto, los) { const d = kopia(s), q = 1 - kto, nat = s.rece[q].filter(k => !fig(k)), pula = [...nat, ...s.haggis]; rozdziel(pula, [{ ile: nat.length, daj: t => { d.rece[q] = [...t, ...s.rece[q].filter(fig)]; } }, { ile: s.haggis.length, daj: t => { d.haggis = t; } }], los); return d; },
  szybki(s, L, los) { const k = L.filter(x => typeof x === 'object'); if (L.includes('z5') && los() < .9) return k.length ? k[0] : L[0]; if (!k.length) return 'pas'; if (los() < .1) return L[Math.floor(los() * L.length)]; const v = m => (m.t === 'b' ? 40 + m.b : m.hi + m.k.filter(fig).length * 6) - (s.top ? 0 : m.n * 1.5); if (s.top && k.every(m => m.t === 'b' || m.k.some(fig)) && los() < .7) return 'pas'; return k.reduce((a, b) => v(b) < v(a) ? b : a); },
  kandydaci(s, L) { const k = L.filter(x => typeof x === 'object'); if (k.length <= 18) return L; const v = m => (m.t === 'b' ? 30 : m.hi) - m.n * 2 + m.k.filter(fig).length * 5; return [...k.sort((a, b) => v(a) - v(b)).slice(0, 18), ...L.filter(x => typeof x !== 'object')]; },
  tokeny: (s, r) => typeof r === 'object' ? r.k.map(k => 'k' + k) : null, etap: () => 'gra', bezDziennika: true, jednostka: 'punkty', testM: 60,
  opis: (s, r) => r === 'pas' ? 'pas' : typeof r === 'string' ? `zakład ${r.slice(1)}` : `${opis(r)}: ${r.k.map(k => `<span class="k${fig(k) ? 3 : S(k)}">${nazwa(k)}</span>`).join(' ')}`, jawny: () => true,
  etykieta: (s, r) => r === 'pas' ? 'Pas' : r[0] === 'z' ? `Zakład ${r.slice(1)}` : `${opis(r)}: ${r.k.map(nazwa).join(' ')}`, potwierdz: (s, r) => `Zagraj: ${opis(r)}`,
  uklady: () => { const [J, Q, KR] = [11, 12, 13].map(ranga); return [['Pojedyncza', '7♣', `figury: ${J} 11, ${Q} 12, ${KR} 13`], ['Grupa', '7♣ 7♥ 7♠', '2 i więcej tej samej rangi'], ['Ciąg', '4♥ 5♥ 6♥', '3 i więcej kolejnych w jednym kolorze'], ['Schody', '4♥ 4♣ 5♥ 5♣', '2 i więcej kolejnych grup w tych samych kolorach'], ['Dzika figura', '7♣ 7♥ J', `${J}, ${Q}, ${KR} zastępują dowolną kartę 2-10, obok choć jednej zwykłej`],
    ['Bomby, od najsłabszej:', '', 'bije je tylko silniejsza bomba'], ['3-5-7-9 w różnych kolorach', '3♣ 5♦ 7♥ 9♠', ''], ['Figury', 'J Q', `potem ${J} ${KR}, ${Q} ${KR}, ${J} ${Q} ${KR}`], ['3-5-7-9 w jednym kolorze', '3♥ 5♥ 7♥ 9♥', 'najsilniejsza']]; },
  wyjasnij: () => ['Zagrywasz kombinację; przeciwnik bije taką samą (rodzaj i liczba kart), tylko wyższą, albo bombą, albo pasuje. Pas kończy lewę.', 'W, D, K (jawne, każdy ma swoje): pojedynczo (11, 12, 13) albo jako dzika karta zamiast dowolnej karty 2-10, obok choć jednej zwykłej. Same figury razem: bomba.', 'Lewę wziętą bombą dostaje przeciwnik, a wychodzi bombiący.', 'Kto pierwszy pozbędzie się kart: 5 za każdą kartę przeciwnika. Punkty z lew: 3 5 7 9 po 1, W 2, D 3, K 5.', 'Zakład 5 / 15 / 30 (przed twoją pierwszą zagraną kartą): że w tym rozdaniu pierwszy pozbędziesz się wszystkich kart. Rozstrzyga się na końcu rozdania: udany, punkty dla ciebie; nieudany, dla przeciwnika. Z wyjściem do lewy nie ma nic wspólnego.'],
  widok(s, ja, U) {
    const q = 1 - ja, ka = k => `<span class="k${fig(k) ? 3 : S(k)}">${nazwa(k)}</span>`, g = { [q]: { info: `${ile_(s.rece[q].length, 'karta', 'karty', 'kart')}, figury: ${s.rece[q].filter(fig).map(ka).join(' ') || 'brak'}${s.zaklad[q] ? `, zakład ${s.zaklad[q]}` : ''}${s.koniec ? `<br>${s.reszta.map(ka).join(' ')}` : ''}` }, [ja]: { info: s.zaklad[ja] ? `zakład ${s.zaklad[ja]}` : '' } };
    const reka = s.rece[ja].slice().sort((a, b) => (fig(a) - fig(b)) || R(a) - R(b) || S(a) - S(b)).map(k => U.cel('k' + k, nazwa(k).replace(/[♣♦♥♠]/, x => x), `karta k${fig(k) ? 3 : S(k)}`)).join('');
    return { info: [`punkty z lew ${s.wziete.map(t => t.reduce((a, k) => a + pkt(k), 0)).join(' : ')}`], gracze: g, srodek: `<div class="wynik">${s.top ? `na stole: ${opis(s.top)} <span class="duza">${s.top.k.map(ka).join(' ')}</span>` : 'nowa lewa'}</div>`, reka: s.koniec ? '' : `<div class="karty">${reka}</div>`, pytanie: s.koniec ? '' : s.top ? 'Zaznacz karty, które biją, albo pas.' : 'Wychodzisz: zaznacz kombinację.' };
  },
};
export default G;
