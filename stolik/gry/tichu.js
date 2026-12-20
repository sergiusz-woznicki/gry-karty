// Tichu: wspinaczka w parach; Pies, Mahjong, Feniks, Smok; Wielkie Tichu, wymiana, Tichu, życzenie. Zasady: gry/wybrane/wsp-tichu.txt.
import { S, R, K, talia, usun, ile_, ZNAK, ranga } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js'; import { POKER5 } from '../wspolne/uklady.js';
export const PIES = K(4, 0), MJ = K(4, 1), FEN = K(4, 3), SMOK = K(4, 4);
const nat = k => S(k) < 4, ZESP = p => p & 1, part = p => (p + 2) & 3, NAZ = ['Ty', 'Lewy', 'Partner', 'Prawy'], kim = ['Lewemu', 'Partnerowi', 'Prawemu'];
export const pkt = k => k === SMOK ? 25 : k === FEN ? -25 : !nat(k) ? 0 : R(k) === 5 ? 5 : R(k) === 10 || R(k) === 13 ? 10 : 0;
const suma = t => t.reduce((a, k) => a + pkt(k), 0);
export const nazwa = k => k === PIES ? 'Pies' : k === MJ ? 'Mahjong' : k === FEN ? 'Feniks' : k === SMOK ? 'Smok' : ranga(R(k)) + ZNAK[S(k)];
const krotka = k => k === PIES ? 'Pies' : k === MJ ? '1' : k === FEN ? 'Fen' : k === SMOK ? 'Smok' : ranga(R(k)) + ZNAK[S(k)];
const kl = k => nat(k) ? S(k) : 3, wart = k => nat(k) ? R(k) + S(k) / 10 : [0, 1, 0, 15, 16][R(k)];
const RODZ = { s: 'pojedyncza', p: 'para', t: 'trójka', f: 'full', pp: 'pary po kolei', c: 'strit', b: 'bomba', pies: 'Pies' };
// kombinacja: { t: rodzaj, n: kart, hi: wysokość (Mahjong 1, Smok 20, Feniks pojedynczo o pół wyżej), k: karty rosnąco, b: siła bomby }
const kombi = (t, k, hi, o) => ({ t, n: k.length, hi, k: k.slice().sort((a, b) => a - b), ...o });
export const opis = m => m.t === 'b' ? (m.n === 4 ? 'bomba: czwórka' : `bomba: poker ${m.n}`) : m.t === 'c' || m.t === 'pp' ? `${RODZ[m.t]} (${m.t === 'c' ? m.n : m.n / 2})` : RODZ[m.t];
/** Wszystkie rozpoznania zaznaczonych kart (top: to, co leży, bo od tego zależy pojedynczy Feniks). */
export function rozpoznaj(t, top) {
  const n = t.length, f = t.includes(FEN), N = t.filter(k => k !== FEN), o = [];
  if (n === 1) { const k = t[0]; if (k === PIES) o.push(kombi('pies', t, 0)); else if (k === FEN) { if (!top || top.t === 's' && top.hi < 20) o.push(kombi('s', t, top ? top.hi + .5 : 1.5)); } else o.push(kombi('s', t, k === SMOK ? 20 : k === MJ ? 1 : R(k))); return o; }
  if (t.includes(PIES) || t.includes(SMOK)) return o;
  const mj = N.includes(MJ), cnt = {}; for (const k of N) { const r = k === MJ ? 1 : R(k); cnt[r] = (cnt[r] || 0) + 1; }
  const rangi = Object.keys(cnt).map(Number).sort((a, b) => a - b), il = rangi.map(r => cnt[r]);
  if (!f && !mj) {
    if (n === 4 && rangi.length === 1) o.push(kombi('b', t, rangi[0], { b: rangi[0] }));
    if (n >= 5 && rangi.length === n && rangi.at(-1) - rangi[0] === n - 1 && new Set(N.map(S)).size === 1) { o.push(kombi('b', t, rangi.at(-1), { b: 100 * n + rangi.at(-1) })); return o; }
  }
  if (n >= 5 && rangi.length === N.length) { const lo = rangi[0], hiN = rangi.at(-1); if (!f && hiN - lo === n - 1) o.push(kombi('c', t, hiN)); else if (f && hiN - lo <= n - 1) { const hi = Math.min(14, lo + n - 1); if (hi - n + 1 >= 2 || hi - n + 1 === lo) o.push(kombi('c', t, hi)); } }
  if (mj) return o;
  if ((n === 2 || n === 3) && rangi.length === 1) o.push(kombi(n === 2 ? 'p' : 't', t, rangi[0]));
  if (n === 5 && rangi.length === 2) { const [a, b] = rangi, [x, y] = il; if (x === 3 || y === 3) { if (f || x + y === 5) o.push(kombi('f', t, x === 3 ? a : b)); } else if (f && x === 2 && y === 2) o.push(kombi('f', t, b), kombi('f', t, a)); }
  if (n >= 4 && n % 2 === 0 && rangi.length === n / 2 && rangi.at(-1) - rangi[0] === n / 2 - 1 && il.every(c => c <= 2) && il.filter(c => c === 1).length === (f ? 1 : 0)) o.push(kombi('pp', t, rangi.at(-1)));
  return o;
}
export function bije(m, top) { if (!top) return true; if (m.t === 'pies') return false; if (m.t === 'b') return top.t !== 'b' || m.b > top.b; return top.t !== 'b' && m.t === top.t && m.n === top.n && m.hi > top.hi; }
// strit z samych kart jednego koloru to bomba: jako zwykły strit bierze inną kartę tej rangi, jeśli jest
const bezPokera = (t, wg) => { if (t.some(k => !nat(k)) || new Set(t.map(S)).size > 1) return t; for (let i = 0; i < t.length; i++) { const z = wg[R(t[i])].find(k => S(k) !== S(t[i])); if (z !== undefined) { const x = t.slice(); x[i] = z; return x; } } return null; };
/** Kandydaci z ręki: po jednym przedstawicielu każdego rodzaju, długości i wysokości (karty naturalne przed Feniksem). */
export function kombinacje(reka, top) {
  const o = [], f = reka.includes(FEN), mj = reka.includes(MJ), wg = Array.from({ length: 15 }, () => []), dod = (t, x, hi, b) => o.push(kombi(x, t, hi, b)); for (const k of reka) if (nat(k)) wg[R(k)].push(k);
  for (const k of reka) if (!nat(k)) o.push(...rozpoznaj([k], top));
  for (let r = 2; r <= 14; r++) { const a = wg[r]; if (!a.length) continue; dod([a[0]], 's', r); if (a.length >= 2) dod(a.slice(0, 2), 'p', r); else if (f) dod([a[0], FEN], 'p', r); if (a.length >= 3) dod(a.slice(0, 3), 't', r); else if (a.length === 2 && f) dod([...a, FEN], 't', r); if (a.length === 4) dod(a, 'b', r, { b: r }); }
  for (let a = 2; a <= 14; a++) { const A = wg[a], tf = A.length >= 3 ? 0 : A.length === 2 && f ? 1 : -1; if (tf < 0) continue; for (let b = 2; b <= 14; b++) { if (b === a) continue; const B = wg[b], pf = B.length >= 2 ? 0 : B.length === 1 && f ? 1 : -1; if (pf < 0 || tf + pf > 1) continue; dod([...A.slice(0, 3 - tf), ...B.slice(0, 2 - pf), ...(tf + pf ? [FEN] : [])], 'f', a); } }
  for (let lo = 2; lo <= 13; lo++) { let fu = f; const t = []; for (let r = lo; r <= 14; r++) { const a = wg[r]; if (a.length >= 2) t.push(a[0], a[1]); else if (a.length === 1 && fu) { fu = false; t.push(a[0], FEN); } else break; if (r > lo) dod(t, 'pp', r); } }
  for (let lo = mj ? 1 : 2; lo <= 10; lo++) { let fu = f; const t = []; for (let r = lo; r <= 14; r++) { if (r === 1) t.push(MJ); else if (wg[r].length) t.push(wg[r][0]); else if (fu) { fu = false; t.push(FEN); } else break; if (t.length >= 5) { const x = bezPokera(t, wg); if (x) dod(x, 'c', r); } } }
  for (let c = 0; c < 4; c++) for (let lo = 2; lo <= 10; lo++) { const t = []; for (let r = lo; r <= 14; r++) { if (!reka.includes(K(c, r))) break; t.push(K(c, r)); if (t.length >= 5) dod(t, 'b', r, { b: 100 * t.length + r }); } }
  const w = new Set(); return o.filter(x => { const k = x.t + x.hi + ':' + x.k.join(); if (w.has(k)) return false; w.add(k); return true; });
}
const nast = (s, p) => { let q = (p + 1) & 3; while (s.wyszli.includes(q)) q = (q + 1) & 3; return q; };
const prowadz = (s, w) => { s.top = null; s.kto = -1; s.pasy = 0; s.tura = s.wyszli.includes(w) ? nast(s, w) : w; };
function koniecLewy(s) { const w = s.kto; s.pauza++; s.ostLewa = { w, m: s.top }; s.akcje = [null, null, null, null]; if (s.top.t === 's' && s.top.k[0] === SMOK) { s.faza = 'smok'; s.tura = w; return; } s.wziete[w].push(...s.lewa); s.lewa = []; prowadz(s, w); }
const zyczy = (s, p) => s.zyczenie && s.rece[p].some(k => nat(k) && R(k) === s.zyczenie), maZycz = (s, m) => m.k.some(k => nat(k) && R(k) === s.zyczenie);
function wymien(s) { s.dal = s.wym.map(t => t.slice()); s.dost = [[], [], [], []]; for (let p = 0; p < 4; p++) s.wym[p].forEach((k, i) => { const q = (p + 1 + i) & 3; usun(s.rece[p], k); s.rece[q].push(k); s.dost[q].push({ od: p, k }); }); s.wym = [[], [], [], []]; s.mj = s.rece.findIndex(t => t.includes(MJ)); s.faza = 'gra'; s.tura = s.mj; s.pauza++; }
const silaReki = t => t.filter(k => k === SMOK || nat(k) && R(k) === 14).length + (t.includes(FEN) ? .8 : 0) + Object.values(t.filter(nat).reduce((a, k) => { a[R(k)] = (a[R(k)] || 0) + 1; return a; }, {})).filter(x => x === 4).length * 1.5;
const wartosc = (s, m) => (m.t === 'b' ? 40 + m.n : m.t === 'pies' ? 6 : m.hi >= 20 ? 30 : m.k.includes(FEN) ? m.hi + 7 : m.hi) - (s.top ? 0 : m.n * 1.3);
const G = {
  id: 'tichu', nazwa: 'Tichu', krotko: 'Wspinaczka w parach: Smok, Feniks, Pies, Mahjong; zakład, że pierwszy pozbędziesz się kart', plik: 'wybrane/wsp-tichu.txt',
  wersja: 'we czworo, partner naprzeciw (boty). Wymiana: wybierasz kartę dla Lewego, Partnera i Prawego. Tichu zgłaszasz w swojej kolejce, zanim zagrasz pierwszą kartę. Bomby tylko we własnej kolejce. Liczenie bez dużych liczb (do 15) albo klasyczne (do 1000). Bez wersji na 3 osoby.',
  opcje: [{ id: 'liczenie', nazwa: 'Liczenie', lista: [['proste', 'bez dużych liczb, do 15'], ['pelne', 'klasycznie, do 1000']] }],
  mecz: (o, l) => ({ n: 4, start: Math.floor(l() * 4) }), nazwy: () => NAZ,
  rozdaj(m, los) { const t = tasuj([...talia(2, 14), PIES, MJ, FEN, SMOK], los), p0 = (m.start + m.nr) & 3; return { n: 4, liczenie: m.o.liczenie, faza: 'wielkie', rece: [0, 1, 2, 3].map(() => t.splice(0, 8)), reszta: [0, 1, 2, 3].map(() => t.splice(0, 6)), wielkie: [null, null, null, null], tichu: [false, false, false, false], wym: [[], [], [], []], dal: null, dost: null, mj: -1, wziete: [[], [], [], []], lewa: [], top: null, kto: -1, pasy: 0, zyczenie: 0, wyszli: [], gral: [false, false, false, false], akcje: [null, null, null, null], ostLewa: null, tura: p0, decyzje: 0, pauza: 0, koniec: false }; },
  ruchy(s) {
    const p = s.tura;
    if (s.faza === 'wielkie') return ['nie', 'wielkie']; if (s.faza === 'wymiana') return s.rece[p].filter(k => !s.wym[p].includes(k));
    if (s.faza === 'zyczenie') return ['z0', ...Array.from({ length: 13 }, (_, i) => 'z' + (i + 2))]; if (s.faza === 'smok') return ['smok1', 'smok3'];
    let L = kombinacje(s.rece[p], s.top).filter(m => bije(m, s.top)), musi = false; if (zyczy(s, p)) { const W = L.filter(m => maZycz(s, m)); if (W.length) { L = W; musi = true; } }
    if (s.top && !musi) L.push('pas'); if (!s.gral[p] && !s.tichu[p] && !s.wielkie[p]) L.push('tichu'); return L;
  },
  zaznacz(s, t) {
    const p = s.tura; if (!t.every(k => s.rece[p].includes(k))) return null;
    if (s.faza === 'wymiana') return t.length === 1 && !s.wym[p].includes(t[0]) ? t[0] : null; if (s.faza !== 'gra') return null;
    let o = rozpoznaj(t, s.top).filter(m => bije(m, s.top)); if (zyczy(s, p) && kombinacje(s.rece[p], s.top).some(m => bije(m, s.top) && maZycz(s, m))) o = o.filter(m => maZycz(s, m));
    return o.length ? o.sort((a, b) => b.hi - a.hi)[0] : null;
  },
  graj(s, r) {
    const p = s.tura;
    if (s.faza === 'wielkie') { s.wielkie[p] = r === 'wielkie'; if (++s.decyzje < 4) { s.tura = (p + 1) & 3; return; } for (let q = 0; q < 4; q++) s.rece[q].push(...s.reszta[q]); s.reszta = [[], [], [], []]; s.faza = 'wymiana'; s.tura = 0; return; }
    if (s.faza === 'wymiana') { s.wym[p].push(r); if (s.wym[p].length < 3) return; if (p < 3) { s.tura = p + 1; return; } return wymien(s); }
    if (s.faza === 'zyczenie') { s.zyczenie = +r.slice(1); s.faza = 'gra'; s.tura = nast(s, p); return; }
    if (s.faza === 'smok') { const q = (p + +r.slice(4)) & 3; s.wziete[q].push(...s.lewa); s.lewa = []; s.ostLewa.dla = q; s.faza = 'gra'; return prowadz(s, p); }
    if (r === 'tichu') { s.tichu[p] = true; return; }
    if (r === 'pas') { s.pasy++; s.akcje[p] = 'pas'; let ile = 0; for (let q = 0; q < 4; q++) if (q !== s.kto && !s.wyszli.includes(q)) ile++; if (s.pasy >= ile) return koniecLewy(s); s.tura = nast(s, p); return; }
    for (const k of r.k) usun(s.rece[p], k); s.lewa.push(...r.k); s.top = r; s.kto = p; s.pasy = 0; s.gral[p] = true; s.akcje[p] = r; s.ostLewa = null;
    if (s.zyczenie && maZycz(s, r)) s.zyczenie = 0;
    if (!s.rece[p].length) { s.wyszli.push(p); if (s.wyszli.length === 3 || s.wyszli.length === 2 && ZESP(s.wyszli[0]) === ZESP(s.wyszli[1])) { s.wziete[p].push(...s.lewa); s.lewa = []; s.koniec = true; return; } }
    if (r.t === 'pies') { s.wziete[p].push(...s.lewa); s.lewa = []; s.pauza++; s.akcje = [null, null, null, null]; s.ostLewa = { w: p, pies: true }; return prowadz(s, s.wyszli.includes(part(p)) ? nast(s, part(p)) : part(p)); }
    if (r.k.includes(MJ)) { s.faza = 'zyczenie'; return; }
    s.tura = nast(s, p);
  },
  wynik(s) {
    const W = s.wyszli, prosto = s.liczenie === 'proste', z = [0, 0], karty = [0, 0], dwa = W.length === 2; let opisK = '';
    if (dwa) { z[ZESP(W[0])] += prosto ? 3 : 200; opisK = `para ${ZESP(W[0]) ? 'Lewego i Prawego' : 'twoja'} wyszła pierwsza i druga: ${prosto ? 3 : 200}`; }
    else { const ost = [0, 1, 2, 3].find(q => !W.includes(q));
      if (prosto) { const x = W.indexOf(part(W[0])) === 2 ? 2 : 1; z[ZESP(W[0])] += x; opisK = `${x === 2 ? 'pierwszy i trzeci' : 'pierwszy i ostatni'} w parze: ${x}`; }
      else { const wz = s.wziete.map(t => t.slice()); wz[W[0]].push(...wz[ost]); wz[ost] = []; karty[1 - ZESP(ost)] += suma(s.rece[ost]); for (let q = 0; q < 4; q++) karty[ZESP(q)] += suma(wz[q]); z[0] += karty[0]; z[1] += karty[1]; opisK = `karty: wy ${karty[0]}, oni ${karty[1]}`; } }
    const zak = [0, 0], zO = []; for (let q = 0; q < 4; q++) for (const [x, ile, n] of [[s.wielkie[q], prosto ? 2 : 200, 'Wielkie Tichu'], [s.tichu[q], prosto ? 1 : 100, 'Tichu']]) if (x) { const ok = W[0] === q; zak[ZESP(q)] += ok ? ile : -ile; zO.push(`${n} (${NAZ[q]}) ${ok ? 'udane' : 'nieudane'} ${ok ? '+' : '−'}${ile}`); }
    const punkty = [0, 1, 2, 3].map(q => z[ZESP(q)] + zak[ZESP(q)]);
    return { punkty, opis: `<strong>Kolejność wyjścia: ${W.map(q => NAZ[q]).join(', ')}</strong><br>${opisK}${zO.length ? '<br>' + zO.join('; ') : ''}<br>razem: wy ${punkty[0]}, oni ${punkty[1]}` };
  },
  koniecMeczu(m) { const cel = m.o.liczenie === 'proste' ? 15 : 1000, [a, b] = m.punkty; if (Math.max(a, b) < cel || a === b) return null; return { wygrana: a > b, tekst: `${a > b ? 'Wygraliście' : 'Przegraliście'} ${a} : ${b}` }; },
  losuj(s, kto, los) {
    const d = kopia(s), stale = [[], [], [], []], pula = [];
    if (s.dal) s.dal[kto].forEach((k, i) => { const q = (kto + 1 + i) & 3; if (s.rece[q].includes(k)) stale[q].push(k); });
    if (s.mj >= 0 && s.mj !== kto && s.rece[s.mj].includes(MJ) && !stale[s.mj].includes(MJ)) stale[s.mj].push(MJ); // Mahjong mógł też przyjść ode mnie
    for (let q = 0; q < 4; q++) { if (q !== kto) for (const k of s.rece[q]) if (!stale[q].includes(k)) pula.push(k); if (s.faza === 'wielkie') pula.push(...s.reszta[q]); }
    tasuj(pula, los); for (let q = 0; q < 4; q++) { if (q !== kto) d.rece[q] = [...stale[q], ...pula.splice(0, s.rece[q].length - stale[q].length)]; if (s.faza === 'wielkie') d.reszta[q] = pula.splice(0, 6); }
    if (s.faza === 'wymiana') for (let q = 0; q < 4; q++) if (q !== kto) d.wym[q] = d.rece[q].slice(0, s.wym[q].length);
    if (d.dal) for (let q = 0; q < 4; q++) if (q !== kto) d.dal[q] = null;
    return d;
  },
  naraz: s => s.faza === 'wymiana',
  szybki(s, L, los) {
    const p = s.tura, reka = s.rece[p];
    if (s.faza === 'wielkie') return silaReki(reka) >= 3.5 ? 'wielkie' : 'nie';
    if (s.faza === 'wymiana') { const c = L.filter(nat).sort((a, b) => R(a) - R(b)); return !c.length ? L[0] : s.wym[p].length === 1 ? c.at(-1) : c[0]; }
    if (s.faza === 'zyczenie') return 'z0';
    if (s.faza === 'smok') return s.rece[(p + 1) & 3].length >= s.rece[(p + 3) & 3].length ? 'smok1' : 'smok3';
    const k = L.filter(x => typeof x === 'object'); if (!k.length) return 'pas';
    if (L.includes('pas')) { if (s.kto === part(p) && los() < .85) return 'pas'; if (k.every(m => wartosc(s, m) >= 20) && los() < .7) return 'pas'; }
    if (los() < .08) return k[Math.floor(los() * k.length)];
    return k.reduce((a, b) => wartosc(s, b) < wartosc(s, a) ? b : a);
  },
  kandydaci(s, L) {
    if (s.faza === 'zyczenie') return ['z0', 'z14', 'z13', 'z12', 'z11', 'z10'].filter(z => !s.rece[s.tura].some(k => nat(k) && R(k) === +z.slice(1)) || z === 'z0');
    const k = L.filter(x => typeof x === 'object'); if (s.faza !== 'gra' || k.length <= 14) return L; return [...k.sort((a, b) => wartosc(s, a) - wartosc(s, b)).slice(0, 14), ...L.filter(x => typeof x !== 'object')];
  },
  tokeny: (s, r) => typeof r === 'object' ? r.k.map(k => 'k' + k) : null, etap: s => s.faza, bezDziennika: true, jednostka: 'punkty', testM: 40,
  zdarzenia: (s, r) => s.ostLewa && r === 'pas' ? [`lewę bierze ${NAZ[s.ostLewa.w]}`] : s.ostLewa && r.t === 'pies' ? [`wychodzi ${NAZ[s.tura]}`] : [], jawny: (s, r) => typeof r !== 'number',
  etykieta(s, r) {
    const p = s.tura; if (typeof r === 'number') return `${kim[s.wym[p].length]}: ${nazwa(r)}`;
    if (typeof r === 'object') return `${opis(r)}: ${r.k.map(nazwa).join(' ')}`;
    if (r[0] === 'z') return r === 'z0' ? 'Bez życzenia' : `Życzę: ${ranga(+r.slice(1))}`; if (r.startsWith('smok')) return `Smok dla: ${NAZ[(p + +r.slice(4)) & 3]}`;
    return { nie: 'Bez Wielkiego Tichu', wielkie: 'Wielkie Tichu!', tichu: 'Tichu!', pas: 'Pas' }[r];
  },
  potwierdz(s, r) { return typeof r === 'number' ? `Daj ${kim[s.wym[s.tura].length]}: ${nazwa(r)}` : `Zagraj: ${opis(r)}`; },
  uklady: () => [['Pojedyncza', '7♣', 'Smok najwyższy, Mahjong to 1'], ['Para', '7♣ 7♥', ''], ['Trójka', '7♣ 7♦ 7♥', ''], ['Full', '7♣ 7♦ 7♥ 4♠ 4♥', 'trójka + para; liczy się trójka'], ['Pary po kolei', '7♣ 7♥ 8♦ 8♠', '2 i więcej par kolejnych rang'], ['Strit', '3♣ 4♦ 5♥ 6♠ 7♣', '5 i więcej kolejnych, kolory dowolne; może zacząć Mahjong (1)'],
    ['Bomba: czwórka', '9♣ 9♦ 9♥ 9♠', 'bije każdą kombinację i słabszą bombę'], ['Bomba: poker', POKER5[0][1], '5 i więcej kolejnych w jednym kolorze; bije czwórkę, dłuższy krótszego'], ['Feniks', '7♣ Feniks', 'w kombinacji zastępuje dowolną kartę (nie w bombie); pojedynczo o pół wyżej od bitej']],
  wyjasnij(s, ja) {
    const o = ['Zagrywasz kombinację; następni biją taką samą (rodzaj i liczba kart), tylko wyższą, albo bombą, albo pasują. Gdy wszyscy po kolei spasują, lewę bierze ostatni zagrywający i wychodzi.',
      'Tichu (przed twoją pierwszą zagraną kartą) i Wielkie Tichu (po 8 kartach): zakład, że w tym rozdaniu pierwszy pozbędziesz się wszystkich kart. Rozstrzyga się dopiero na końcu rozdania; „wychodzi” przy lewie znaczy co innego: zagrywa pierwszy.',
      'Mahjong (1): kto go ma, wychodzi do pierwszej lewy. Kto go zagra (pojedynczo albo w stricie), może zażyczyć rangę: każdy, kto może ją legalnie zagrać, musi to zrobić, aż padnie.',
      'Pies: tylko na wyjście; wyjście przechodzi na partnera. Feniks: pojedynczo o pół wyżej niż poprzednia karta (nie bije Smoka), w kombinacji zastępuje dowolną kartę; −25 pkt. Smok: najwyższa pojedyncza, 25 pkt, ale wziętą nim lewę oddajesz przeciwnikowi.',
      s.liczenie === 'proste' ? 'Liczenie: wasza para wychodzi 1. i 2.: 3 pkt; 1. i 3.: 2; 1. i ostatni: 1. Tichu ±1, Wielkie Tichu ±2 (udane, gdy zgłaszający pierwszy pozbędzie się wszystkich kart). Do 15.' : 'Liczenie: K i 10 po 10, 5 po 5, Smok 25, Feniks −25. Ostatni oddaje rękę przeciwnikom, a wzięte lewy pierwszemu. Para wychodzi 1. i 2.: 200 bez liczenia kart. Tichu ±100, Wielkie Tichu ±200. Do 1000.'];
    if (s.faza === 'wielkie') o.unshift('Wielkie Tichu: zakład po obejrzeniu 8 kart, że w tym rozdaniu pierwszy pozbędziesz się wszystkich kart.');
    if (s.faza === 'wymiana') o.unshift('Wymiana: dajesz po karcie każdemu: Lewemu, Partnerowi, Prawemu (zwykle partnerowi dobrą, przeciwnikom słabe).');
    if (s.zyczenie) o.unshift(`Teraz życzenie: ${ranga(s.zyczenie)}. Kto ma tę rangę i może nią zagrać zgodnie z zasadami, musi (Feniks się nie liczy).`);
    return o;
  },
  widok(s, ja, U) {
    const rel = q => NAZ[(q - ja + 4) & 3], ka = k => `<span class="k${kl(k)}">${nazwa(k)}</span>`, kar = t => t.slice().sort((a, b) => wart(a) - wart(b)).map(ka).join(' ');
    const zak = q => s.wielkie[q] ? ' · <b>Wielkie Tichu</b>' : s.tichu[q] ? ' · <b>Tichu</b>' : '', wy = q => s.wyszli.includes(q) ? ` · wyszedł ${s.wyszli.indexOf(q) + 1}.` : '';
    const g = {}; for (let q = 0; q < 4; q++) if (q !== ja) g[q] = { nazwa: rel(q), info: `${s.faza === 'wielkie' || !s.rece[q].length ? '' : ile_(s.rece[q].length, 'karta', 'karty', 'kart')}${zak(q)}${wy(q)}${s.faza === 'wymiana' ? ` · wybrał ${s.wym[q].length}/3` : ''}${s.koniec && s.rece[q].length ? `<br>${kar(s.rece[q])}` : ''}` };
    g[ja] = { info: `${zak(ja).slice(3)}${wy(ja).slice(3)}` };
    const sr = s.top ? `<div class="wynik">${rel(s.kto)}: ${opis(s.top)} <span class="duza">${kar(s.top.k)}</span></div>` : `<div class="wynik">${s.faza === 'gra' ? 'nowa lewa' : ''}</div>`;
    const info = [s.zyczenie ? `życzenie: ${ranga(s.zyczenie)}` : '', s.dost && s.dost[ja] && !s.gral[ja] ? `dostałeś: ${s.dost[ja].map(x => `${rel(x.od)} ${ka(x.k)}`).join(', ')}` : ''].filter(x => x);
    const reka = s.rece[ja].filter(k => s.faza !== 'wymiana' || !s.wym[ja].includes(k)).sort((a, b) => wart(a) - wart(b)).map(k => U.cel('k' + k, krotka(k), `karta k${kl(k)}`)).join('');
    const pyt = s.koniec ? '' : s.tura !== ja ? '' : { wielkie: 'Widzisz 8 kart. Wielkie Tichu?', wymiana: `Zaznacz kartę dla: ${['Lewego', 'Partnera', 'Prawego'][s.wym[ja].length]}.${s.wym[ja].length ? ` Już dajesz: ${s.wym[ja].map((k, i) => `${kim[i]} ${ka(k)}`).join(', ')}` : ''}`, zyczenie: 'Zażycz rangę (albo bez życzenia).', smok: 'Lewę ze Smokiem oddajesz przeciwnikowi: któremu?', gra: s.top ? 'Zaznacz karty, które biją, albo pas.' : 'Wychodzisz: zaznacz kombinację.' }[s.faza];
    return { info, gracze: g, srodek: sr + (s.koniec ? '' : `<div class="opis">${s.faza === 'wielkie' ? 'zapowiedzi po 8 kartach' : s.faza === 'wymiana' ? 'wymiana kart' : ''}</div>`), reka: s.koniec ? (s.rece[ja].length ? `<div class="opis">zostało: ${kar(s.rece[ja])}</div>` : '') : `<div class="karty">${reka}</div>`, pytanie: pyt };
  },
};
export default G;
