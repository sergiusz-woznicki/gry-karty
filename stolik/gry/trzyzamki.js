// Trzy zamki: pogłębiony Card Crawler (J.-B. Vincent, 2016), solo: trzy zamki 5x5, a karta to zarazem krok, cios, tarcza albo okup. Zasady: gry/wybrane/solo-trzy-zamki.txt, pomiary: sim/trzyzamki.mjs.
// s.P: 25 pól (karta albo null), s.st: 0 zakryte, 1 odkryte, 2 puste (załatwione); s.poz: gdzie stoisz, -1 przed zamkiem; s.wej: pole wejścia; s.zab: potwór z twojego pola pokonany; s.obr: jego rany z bloku.
// s.dama: towarzyszka; s.kosz: karty poza grą do końca tego zamku (jawne); s.resz: karty, które nie weszły do zamku (nieznane). Kierów A-10 w grze nie ma.
// Fazy: tura, blok (s.wrog atakuje, s.po: co potem), walet (♠: rana albo karta). Ruchy: { m, k } krok, { m, u } ucieczka, { a: [karty] } cios, { o: [karty] } okup, { l: karta } łup, { h: karta } leczenie, { b: [karty] } blok, { u: karta } walet, 'koniec', 'wez', 'rana'.
import { K, R, S, karta, karty, ranga, sortuj, talia, usun, ZNAK, pkt } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js';
export const WLADCA = K(4, 1), USTAW = { prob: 18, bez: '', styl: -1, obr: 1.5, rana: 2, W: 15 }, ZYCIE = 10, REKA = 5;
const TALIA = [...talia(1, 13, [0, 1, 3]), ...talia(11, 13, [2]), WLADCA], QH = K(2, 12), NAZ = k => k === WLADCA ? '★' : ranga(R(k)) + ZNAK[S(k)], bez = x => USTAW.bez.includes(x);
/** Wartość karty: as i dwójka 2, dalej oczka; figury 0 (tylko na krok). */
export const val = c => S(c) < 4 && R(c) < 11 ? Math.max(2, R(c)) : 0;
const jej = (s, c) => s.dama !== null && S(s.dama) === S(c);
export const cios = (s, c, w) => !val(c) ? 0 : S(c) === 0 || jej(s, c) || (w === WLADCA && S(c) === 1) ? val(c) : 2, tarcza = (s, c) => !val(c) ? 0 : S(c) === 3 || jej(s, c) ? val(c) : 2, zloto = (s, c) => S(c) === 1 || jej(s, c) ? val(c) : 0;
export const potwor = c => c !== null && (c === WLADCA || R(c) === 13 || (S(c) === 3 && R(c) < 11));
export const sila = (s, c) => c === WLADCA ? USTAW.W + (s.zamek - 1) * s.wzrost : R(c) === 13 ? 10 : R(c), czujny = c => c !== WLADCA && (R(c) === 13 ? S(c) === 0 : R(c) % 2 === 0), obrona = (s, c) => czujny(c) ? sila(s, c) : Math.ceil(USTAW.obr * sila(s, c)), cena = (s, c) => c === K(1, 13) ? 5 : sila(s, c);
export const SAS = [...Array(25).keys()].map(i => [i > 4 ? i - 5 : -1, i % 5 < 4 ? i + 1 : -1, i < 20 ? i + 5 : -1, i % 5 ? i - 1 : -1].filter(x => x >= 0)), BRZEG = [...Array(25).keys()].filter(i => i < 5 || i > 19 || i % 5 === 0 || i % 5 === 4);
export const zywy = s => s.poz >= 0 && s.st[s.poz] === 1 && !s.zab && potwor(s.P[s.poz]), brakuje = s => Math.max(1, obrona(s, s.P[s.poz]) - s.obr);
const masz = s => [...s.reka, ...s.t, ...s.go], suma = (t, f) => { let n = 0; for (const c of t) n += f(c); return n; };
export const punkty = s => s.zyc + suma(masz(s), c => R(c) === 13 ? 10 : S(c) === 1 ? (R(c) < 11 ? R(c) : 0) : 0);
const licz = s => l => { s.los = (Math.imul(s.los, 1103515245) + 12345) & 0x7fffffff; return tasuj(l, los(s.los)); };
function rana(s, n, czemu) { if (n <= 0 || s.koniec) return; s.zyc -= n; s.zd.push(`${czemu}: −${n} życia`); if (s.zyc <= 0) { s.zyc = 0; s.koniec = true; s.czemu = czemu; } }
function dobierz(s) { while (s.reka.length < REKA && !s.koniec) { if (!s.t.length) { if (!s.go.length) break; s.t = licz(s)(s.go); s.go = []; rana(s, USTAW.rana, 'tasowanie talii'); if (s.koniec) break; } s.reka.push(s.t.pop()); } if (!s.reka.length && !s.koniec) { s.koniec = true; s.czemu = 'brak kart'; } }
function zamek(s) { // z kart, których nie masz: Władca i 24 losowe
  const M = new Set([...masz(s), s.dama]), T = licz(s)(TALIA.filter(c => c !== WLADCA && !M.has(c))), w = T.splice(0, 24); s.P = licz(s)([WLADCA, ...w]); while (s.P.length < 25) s.P.push(null); s.resz = T; s.kosz = []; s.st = s.P.map(c => c === null ? 2 : 0); Object.assign(s, { poz: -1, wej: -1, zab: false, atak: false, obr: 0, gratis: false, faza: 'tura', wrog: null }); }
function zdobyty(s) { s.zd.push('<b>Władca pokonany</b>'); if (s.zamek >= s.zamki) { s.koniec = s.wygrana = true; return; } const t = licz(s)(masz(s)); s.zamek++; s.reka = []; s.go = []; s.t = t; zamek(s); s.zyc = Math.min(ZYCIE, s.zyc + 4); dobierz(s); s.zd.push(`zamek ${s.zamek}: +4 życia, talia przetasowana`); }
function pokonany(s) { s.zab = true; if (s.P[s.poz] === WLADCA) zdobyty(s); }
const atakuje = (s, c, po) => { s.faza = 'blok'; s.wrog = c; s.po = po; };
function wejdz(s, i) {
  if (s.zab) { s.kosz.push(s.P[s.poz]); s.P[s.poz] = null; s.st[s.poz] = 2; } // zostawiony łup przepada
  Object.assign(s, { poz: i, zab: false, atak: false, obr: 0 }); if (s.wej < 0) s.wej = i; if (!s.st[i]) s.st[i] = 1; for (const j of SAS[i]) if (!s.st[j]) s.st[j] = 1;
  const c = s.P[i]; if (s.st[i] !== 1) return; if (potwor(c) && czujny(c)) { s.zd.push(`${karta(c)} czuwa i atakuje od razu`); return atakuje(s, c, 'wejscie'); } if (R(c) !== 11) return;
  s.st[i] = 2; if (S(c) === 2) { s.zyc = Math.min(ZYCIE, s.zyc + 1); s.zd.push(`${karta(c)} leczy 1`); } else if (S(c) === 1) { for (let j = 0; j < 25; j++) if (!s.st[j] && (j % 5 === i % 5 || (j / 5 | 0) === (i / 5 | 0))) s.st[j] = 1; s.zd.push(`${karta(c)} odkrywa swój rząd i kolumnę`); }
  else if (S(c) === 3) s.faza = 'walet'; else { let n = null; for (const j of SAS[i]) if (s.st[j] === 1 && potwor(s.P[j]) && (n === null || sila(s, s.P[j]) > sila(s, n))) n = s.P[j]; if (n !== null) { s.zd.push(`${karta(c)} podnosi alarm: atakuje ${karta(n)}`); atakuje(s, n, 'alarm'); } else s.zd.push(`${karta(c)}: alarm, ale obok nie ma potwora`); }
}
function poBloku(s, B) {
  const w = s.wrog, x = suma(B, c => tarcza(s, c)), si = sila(s, w), po = s.po; for (const c of B) s.go.push(usun(s.reka, c)); s.faza = 'tura'; s.wrog = null; rana(s, si - x, `atak ${karta(w)}`); if (s.koniec) return;
  if (po !== 'alarm') { s.atak = true; if (x < si) s.obr = 0; else { const r = w === K(2, 13) ? 0 : suma(B, c => S(c) === 3 ? val(c) : 0); if (r) { s.obr += r; s.zd.push(`pełny blok: ${karta(w)} ma rany ${s.obr} z ${obrona(s, w)}`); } if (s.obr >= obrona(s, w)) { pokonany(s); if (s.koniec || s.poz < 0) return; } } }
  if (po === 'koniec') koniecTury(s);
}
const koniecTury = s => { s.gratis = false; dobierz(s); };
const podzbiory = R => { const L = []; for (let m = 1; m < 1 << R.length; m++) L.push(R.filter((_, i) => m >> i & 1)); return L; };
const uciekaDo = s => s.atak && s.P[s.poz] !== K(3, 13) ? [...SAS[s.poz].filter(i => s.st[i] === 2 || (s.st[i] === 1 && !potwor(s.P[i]))), ...(s.poz === s.wej ? [-1] : [])] : [];
const doWziecia = s => s.poz >= 0 && s.st[s.poz] === 1 && (s.zab || !potwor(s.P[s.poz]));
function ruchy(s) {
  if (s.koniec) return []; const H = s.reka, L = []; if (s.faza === 'walet') return ['rana', ...H.map(u => ({ u }))]; if (s.faza === 'blok') return ['wez', ...podzbiory(H.filter(c => val(c))).map(b => ({ b }))];
  if (s.poz < 0) { for (const k of H) for (const m of BRZEG) if (!(s.st[m] === 1 && potwor(s.P[m]))) L.push({ m, k }); }
  else if (zywy(s)) { const c = s.P[s.poz], n = brakuje(s); for (const a of podzbiory(H.filter(val))) { if (suma(a, x => cios(s, x, c)) >= n) L.push({ a }); if (c !== WLADCA && a.every(x => zloto(s, x)) && suma(a, x => zloto(s, x)) >= cena(s, c)) L.push({ o: a }); } for (const m of uciekaDo(s)) for (const u of H) L.push({ m, u }); }
  else { if (doWziecia(s)) for (const l of H) L.push({ l }); for (const m of SAS[s.poz]) if (s.gratis) L.push({ m }); else for (const k of H) L.push({ m, k }); }
  if (s.zyc < ZYCIE) for (const h of H) L.push({ h }); if (zywy(s) || (H.length < REKA && s.t.length + s.go.length) || !L.length) L.push('koniec'); return L;
}
function graj(s, r) {
  s.zd = []; s.n++; const wyrzuc = c => s.kosz.push(usun(s.reka, c));
  if (r === 'koniec') { if (zywy(s)) atakuje(s, s.P[s.poz], 'koniec'); else koniecTury(s); } else if (r === 'wez') poBloku(s, []); else if (r === 'rana') { s.faza = 'tura'; rana(s, 1, `zasadzka ${karta(K(3, 11))}`); }
  else if (r.b) poBloku(s, r.b); else if (r.a) { for (const c of r.a) s.go.push(usun(s.reka, c)); pokonany(s); } else if (r.o) { for (const c of r.o) s.go.push(usun(s.reka, c)); s.kosz.push(s.P[s.poz]); s.P[s.poz] = null; s.st[s.poz] = 2; }
  else if (r.l !== undefined) { const c = s.P[s.poz]; usun(s.reka, r.l); s.P[s.poz] = r.l; s.st[s.poz] = 2; s.zab = false; if (R(c) === 12 && c !== QH) { if (s.dama !== null) s.kosz.push(s.dama); s.dama = c; } else s.go.push(c); }
  else if (r.h !== undefined) { wyrzuc(r.h); s.zyc = Math.min(ZYCIE, s.zyc + (r.h === QH ? 3 : 1)); }
  else if (r.m !== undefined) { if (r.u !== undefined) { wyrzuc(r.u); rana(s, 1, 'ucieczka'); if (s.koniec) return; if (r.m < 0) { s.poz = s.wej = -1; s.atak = false; s.obr = 0; return sprawdz(s); } } else if (r.k === undefined) s.gratis = false; else { s.go.push(usun(s.reka, r.k)); if (S(r.k) === 1 && val(r.k)) s.gratis = true; } wejdz(s, r.m); }
  else if (r.u !== undefined) { wyrzuc(r.u); s.faza = 'tura'; }
  sprawdz(s);
}
function sprawdz(s) { if (!s.koniec && !s.reka.length && !s.t.length && !s.go.length) { s.koniec = true; s.czemu = 'brak kart'; } }

// --- gracz: prosta reguła (szybki) i planowanie jej powtórkami (rada) ---
const cenna = (s, c) => { if (!val(c)) return R(c) === 13 ? 3 : 6; const st = USTAW.styl >= 0 ? USTAW.styl : -1; return [1, .6, 0, .8][S(c)] * val(c) + (S(c) === st ? 8 : 0) + (jej(s, c) ? .5 * val(c) : 0); };
const oddaj = (s, H) => H.reduce((a, b) => cenna(s, b) < cenna(s, a) ? b : a), naKrok = (s, H) => H.slice().sort((a, b) => cios(s, a) + tarcza(s, a) - cios(s, b) - tarcza(s, b) || val(a) - val(b));
function zbior(H, cel, f, s) { let naj = null, kn = 1e9; const n = H.length; for (let m = 1; m < 1 << n; m++) { let w = 0, k = 0; for (let i = 0; i < n; i++) if (m >> i & 1) { w += f(H[i]); k += cios(s, H[i]) + tarcza(s, H[i]) * .5 + .5; } if (w >= cel && k < kn) { kn = k; naj = m; } } return naj === null ? null : H.filter((_, i) => naj >> i & 1); }
function blok(s, ile) { const H = s.reka.filter(c => val(c)), p = sila(s, s.wrog), n = H.length; let naj = 0, kn = 1e9; for (let m = 0; m < 1 << n; m++) { let w = 0, k = 0; for (let i = 0; i < n; i++) if (m >> i & 1) { w += tarcza(s, H[i]); k += cios(s, H[i]) + .5 * tarcza(s, H[i]); } const r = Math.max(0, p - w), x = (ile === 'cala' || r >= s.zyc ? 50 : 4) * r + k; if (x < kn) { kn = x; naj = m; } } return naj ? { b: H.filter((_, i) => naj >> i & 1) } : 'wez'; }
/** Sensowne ruchy: tylko najtańsze zestawy kart. */
export function kandydaci(s) {
  const H = s.reka, L = []; if (s.faza === 'walet') return ['rana', { u: oddaj(s, H.length ? H : [0]) }].slice(0, H.length ? 2 : 1); if (s.faza === 'blok') { const a = blok(s, 'dobra'), b = blok(s, 'cala'), W = [a]; if (JSON.stringify(a) !== JSON.stringify(b)) W.push(b); if (!W.includes('wez')) W.push('wez'); return W; }
  const r = naKrok(s, H), karo = r.find(c => S(c) === 1 && val(c)), inna = r.find(c => c !== karo);
  if (s.poz < 0) { const k = r[0]; if (k !== undefined) for (const m of s.st.every(x => x !== 1) ? [0, 1, 2] : BRZEG) if (!(s.st[m] === 1 && potwor(s.P[m]))) L.push({ m, k }); }
  else if (zywy(s)) { const c = s.P[s.poz], V = H.filter(val), a = zbior(V, brakuje(s), x => cios(s, x, c), s); if (a) L.push({ a }); if (c !== WLADCA && !bez('O')) { const o = zbior(V.filter(x => zloto(s, x)), cena(s, c), x => zloto(s, x), s); if (o) L.push({ o }); } if (H.length && !bez('U')) for (const m of uciekaDo(s)) L.push({ m, u: oddaj(s, H) }); }
  else { if (doWziecia(s) && H.length && wolno(s.P[s.poz])) L.push({ l: oddaj(s, H) }); for (const m of SAS[s.poz]) if (s.gratis) L.push({ m }); else { if (karo !== undefined) L.push({ m, k: karo }); if (inna !== undefined) L.push({ m, k: inna }); } }
  if (s.zyc < ZYCIE && H.length) { if (H.includes(QH)) L.push({ h: QH }); const h = oddaj(s, H); if (h !== QH && !bez('H')) L.push({ h }); } if (zywy(s) || (H.length < REKA && s.t.length + s.go.length) || !L.length) L.push('koniec'); return L;
}
const wolno = c => !(bez('L') || (bez('K') && R(c) === 13) || (R(c) === 12 && (bez('D') || bez('' + S(c)))));
function krokDo(s, cel) { const D = Array(25).fill(-1), Q = []; for (const i of SAS[s.poz]) { D[i] = i; Q.push(i); } for (let q = 0; q < Q.length; q++) { const i = Q[q]; if (cel(i)) return D[i]; if (s.st[i] !== 2 && (!s.st[i] || potwor(s.P[i]))) continue; for (const j of SAS[i]) if (D[j] < 0 && j !== s.poz) { D[j] = D[i]; Q.push(j); } } return -1; }
function prosty(s, L, l) {
  const H = s.reka, c = s.poz >= 0 ? s.P[s.poz] : null; if (s.faza === 'blok') return L[0]; if (s.faza === 'walet') return L.length > 1 && s.zyc < 5 && val(L[1].u) && val(L[1].u) < 4 ? L[1] : 'rana';
  if (zywy(s)) { const a = L.find(r => r.a), o = L.find(r => r.o); if (o && (!a || (c !== WLADCA && (R(c) === 13 || cenna(s, c) < 5)))) return o; if (a) return a; const u = L.find(r => r.u !== undefined); if (u && s.zyc > 3 && (c === WLADCA ? s.st.some(x => !x) : l() < .4)) return u; return 'koniec'; }
  const lu = L.find(r => r.l !== undefined); if (lu) { const st = USTAW.styl, W = x => S(x) === st ? 9 : [3, 2, 0, 1][S(x)]; if (R(c) === 12 && c !== QH ? s.dama === null || W(c) > W(s.dama) : R(c) === 12 || cenna(s, c) > cenna(s, lu.l)) return lu; }
  if (s.zyc <= ZYCIE - 3 && H.includes(QH)) return { h: QH }; const h = L.find(r => r.h !== undefined && r.h !== QH); if (h && s.zyc <= 3 && val(h.h) < 5) return h; if (L.at(-1) === 'koniec') return 'koniec'; if (s.poz < 0) return L[l() * L.length | 0];
  const slaba = Math.min(...masz(s).map(x => cenna(s, x))), w = s.P.indexOf(WLADCA), wl = s.st[w] === 1 ? w : -1, T = [i => s.st[i] === 0, i => s.st[i] === 1 && i !== s.poz && !potwor(s.P[i]) && (R(s.P[i]) === 11 ? S(s.P[i]) === 2 && s.zyc < ZYCIE : wolno(s.P[i]) && (R(s.P[i]) === 12 && s.P[i] !== QH ? s.dama === null : cenna(s, s.P[i]) > slaba + .9)), i => s.st[i] === 1 && potwor(s.P[i]) && i !== wl, i => i === wl];
  if (wl >= 0 && s.zyc <= 3) T.unshift(T.pop()); for (const t of T) { const k = krokDo(s, t); if (k >= 0) { const r = L.filter(x => x.m === k && x.u === undefined); if (r.length) return r.reduce((a, b) => b.k !== undefined && cios(s, b.k) + tarcza(s, b.k) < cios(s, a.k) + tarcza(s, a.k) ? b : a); } } return L[l() * L.length | 0];
}
const kopiuj = s => ({ ...s, P: s.P.slice(), st: s.st.slice(), reka: s.reka.slice(), t: s.t.slice(), go: s.go.slice(), kosz: s.kosz.slice(), resz: s.resz.slice(), zd: [] });
function losuj(s, _, l) { const d = kopiuj(s), I = []; d.zd = s.zd.slice(); tasuj(d.t, l); for (let i = 0; i < 25; i++) if (!d.st[i]) I.push(i); const X = tasuj([...I.map(i => d.P[i]), ...d.resz], l), w = X.indexOf(WLADCA); if (w >= I.length) { const j = l() * I.length | 0; [X[w], X[j]] = [X[j], X[w]]; } I.forEach((i, j) => { d.P[i] = X[j]; }); d.resz = X.slice(I.length); d.los = l() * 2 ** 31 | 0; return d; }
const ocena = s => s.wygrana ? 100 + .1 * punkty(s) : 12 * (s.zamek - 1) + .01 * Math.min(s.n, 300);
function rada(s, l) { // te same tasowania dla wszystkich ruchów; od prostej reguły odchodzi, gdy różnica przekracza błąd
  if (s.koniec) return null; const L = kandydaci(s); if (L.length === 1) return L[0]; const p = JSON.stringify(prosty(s, L, l)), baza = Math.max(0, L.findIndex(r => JSON.stringify(r) === p)), W = L.map(() => []); let Z = L.map((_, i) => i); if (USTAW.prob < 1) return L[baza];
  const roz = i => { const D = W[i].map((x, k) => x - W[baza][k]), m = suma(D, x => x) / D.length; return [m, Math.sqrt(suma(D, x => (x - m) ** 2)) / D.length]; };
  for (let runda = 0; runda < 3; runda++) { for (let k = 0; k < USTAW.prob / 3; k++) { const d0 = losuj(s, 0, l), z = l() * 2 ** 31 | 0; for (const i of Z) { const d = kopiuj(d0), q = los(z); graj(d, L[i]); while (!d.koniec) graj(d, prosty(d, kandydaci(d), q)); W[i].push(ocena(d)); } } const X = new Map(Z.map(i => [i, roz(i)[0]])); Z.sort((a, b) => X.get(b) - X.get(a)); if (runda < 2) { Z = Z.slice(0, Math.max(2, Math.ceil(Z.length / 2))); if (!Z.includes(baza)) Z.push(baza); } }
  const [m, e] = roz(Z[0]); return Z[0] !== baza && m > e * 1.2 ? L[Z[0]] : L[baza];
}
const G = {
  id: 'trzyzamki', nazwa: 'Trzy zamki', krotko: 'Trzy zamki z kart, coraz silniejszy Władca i talia, którą budujesz po drodze: trefl bije, pik osłania, karo przekupuje (w stronę Card Crawler)', plik: 'wybrane/solo-trzy-zamki.txt', wersja: 'pełne zasady. Siłę, obronę i okup liczy Stolik.',
  opcje: [{ id: 'zamki', nazwa: 'Długość', lista: [['3', 'trzy zamki'], ['2', 'dwa zamki', 'Krócej i łatwiej.'], ['1', 'jeden zamek', 'Na próbę.']] }, { id: 'wladca', nazwa: 'Władca', lista: [['2', 'zwykły', 'Siła 15, w każdym następnym zamku o 2 więcej.'], ['4', 'silniejszy', 'Siła 15, w każdym następnym zamku o 4 więcej.']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const s = { zamki: +m.o.zamki, wzrost: +m.o.wladca, zamek: 1, zyc: ZYCIE, reka: [], t: tasuj(talia(1, 6, [0, 1, 3]), l), go: [], dama: null, kosz: [], resz: [], los: l() * 2 ** 31 | 0, n: 0, zd: [], tura: 0, pauza: 0, koniec: false, wygrana: false, czemu: '' }; zamek(s); dobierz(s); return s; },
  ruchy, graj, losuj, rada, kandydaci: s => kandydaci(s), szybki: (s, L, l) => prosty(s, kandydaci(s), l), talia: TALIA, karty: s => [...s.reka, ...s.t, ...s.go, ...s.kosz, ...s.resz, ...s.P.filter(c => c !== null), ...(s.dama === null ? [] : [s.dama])],
  wynik: s => ({ punkty: [s.wygrana ? punkty(s) : 0], opis: s.wygrana ? `<strong>Wygrana</strong>: ${s.zamki > 1 ? 'wszystkie zamki zdobyte' : 'zamek zdobyty'}, ${pkt(punkty(s))} (życie ${s.zyc}, reszta z kar i królów w talii)` : `<strong>Przegrana</strong> w zamku ${s.zamek} z ${s.zamki}: ${s.czemu}` }),
  zamknij(m, s) { m.wyg = s.wygrana; }, koniecMeczu: m => m.nr ? { wygrana: m.wyg, tekst: m.wyg ? `Wygrana, ${pkt(m.punkty[0])}` : 'Przegrana' } : null,
  ocena: s => [ocena(s)], zdarzenia: s => s.zd, bezPunktow: true, bezDziennika: true, bezTy: true, jednostka: 'wygrana 100, inaczej 12 za zamek', testM: 8, etap: s => s.faza,
  tokeny: (s, r) => r.a ? [...r.a.map(k => 'k' + k), 'bij'] : r.o ? [...r.o.map(k => 'k' + k), 'okup'] : r.b ? [...r.b.map(k => 'k' + k), 'blok'] : r.l !== undefined ? ['k' + r.l, 'lup'] : r.h !== undefined ? ['k' + r.h, 'lecz'] : r.m === undefined ? ['k' + r.u, 'usun'] : [...(r.k ?? r.u) === undefined ? [] : ['k' + (r.k ?? r.u)], r.m < 0 ? 'wyjscie' : 'm' + r.m],
  etykieta(s, r) { const c = s.poz >= 0 ? s.P[s.poz] : null; if (r === 'koniec') return zywy(s) ? 'Koniec tury: potwór atakuje' : 'Koniec tury: dobierz'; if (r === 'wez') return `Bez bloku: −${sila(s, s.wrog)} życia`; if (r === 'rana') return 'Zasadzka: −1 życia';
    if (r.b) { const x = suma(r.b, k => tarcza(s, k)), z = sila(s, s.wrog) - x; return `blok ${karty(r.b)}: ${x} z ${sila(s, s.wrog)}${z > 0 ? `, −${z} życia` : ''}`; } if (r.a) return `cios ${karty(r.a)} w ${karta(c)}`; if (r.o) return `okup ${karty(r.o)} dla ${karta(c)}`;
    if (r.l !== undefined) return `łup ${karta(c)} za ${karta(r.l)}`; if (r.h !== undefined) return `leczenie +${r.h === QH ? 3 : 1}: ${karta(r.h)} znika z talii`; if (r.m === undefined) return `zasadzka: ${karta(r.u)} znika z talii`; if (r.u !== undefined) return `ucieczka, ${karta(r.u)} znika z talii`; return `${r.k === undefined ? 'darmowy krok' : `krok za ${karta(r.k)}`}: ${s.st[r.m] === 0 ? 'zakryte pole' : s.st[r.m] === 2 ? 'puste pole' : karta(s.P[r.m])}`; },
  opis: (s, r) => G.etykieta(s, r), potwierdz: (s, r) => String(G.etykieta(s, r)).replace(/<[^>]*>/g, ''),
  widok(s, ja, U) {
    const z = s.faza === 'tura' && zywy(s), c = s.poz >= 0 ? s.P[s.poz] : null, w = s.faza === 'blok' ? s.wrog : z ? c : null, zk = U.zazn.filter(x => /^k\d/.test(x)).map(x => +x.slice(1));
    const pole = i => { const k = s.P[i], st = s.st[i], tu = i === s.poz, p = st === 1 && potwor(k), kl = `miejsce${tu ? ' tu' : ''}${p ? ' wrog' : ''}${st ? '' : ' zakryte'}`, h = `<b${st === 1 && k !== WLADCA ? ` class="k${S(k)}"` : ''}>${st === 0 ? '?' : st === 2 ? tu ? '🧍' : '·' : k === WLADCA ? '★' : NAZ(k)}</b><i>${st !== 1 ? '' : p ? tu && s.zab ? 'pokonany' : `${czujny(k) ? '❗' : ''}${sila(s, k)}/${obrona(s, k)}` : ''}${tu && st === 1 ? ' 🧍' : ''}</i>`; return U.cel('m' + i, h, kl); };
    const guz = !U.gram ? '' : s.faza === 'blok' ? U.cel('blok', '🛡 Blok', 'kosz') : s.faza === 'walet' ? U.cel('usun', 'Oddaj kartę', 'kosz') : (z ? U.cel('bij', '⚔ Cios', 'kosz') + (c === WLADCA ? '' : U.cel('okup', '💰 Okup', 'kosz')) + (uciekaDo(s).includes(-1) ? U.cel('wyjscie', 'Uciekaj z zamku', 'kosz') : '') : doWziecia(s) ? U.cel('lup', `Weź ${NAZ(c)}`, 'kosz') : '') + (s.zyc < ZYCIE ? U.cel('lecz', '❤ Lecz', 'kosz') : '');
    const ile = w === null || !zk.length ? '' : s.faza === 'blok' ? ` Zaznaczone: blok <b>${suma(zk, k => tarcza(s, k))}</b>.` : ` Zaznaczone: cios <b>${suma(zk, k => cios(s, k, w))}</b>${w === WLADCA ? '' : `, okup <b>${suma(zk, k => zloto(s, k))}</b>`}.`;
    const pyt = !U.gram ? '' : s.faza === 'walet' ? 'Zasadzka: trać 1 życia albo oddaj kartę na zawsze.' : s.faza === 'blok' ? `Atakuje ${karta(w)} z siłą <b>${sila(s, w)}</b>. Czym się osłaniasz?${ile}` : z ? `${karta(c)}: cios za <b>${brakuje(s)}</b>${s.obr ? ` (rany ${s.obr})` : ''}${c === WLADCA ? '' : `, okup za <b>${cena(s, c)}</b>`}.${ile}` : s.poz < 0 ? 'Karta i pole na brzegu: wchodzisz do zamku.' : s.gratis ? 'Następny krok masz za darmo.' : doWziecia(s) ? 'Karta i „Weź”: wymieniasz ją na łup. Karta i pole obok: idziesz.' : 'Karta i pole obok: idziesz.';
    return { info: [`zamek <b>${s.zamek}/${s.zamki}</b>`, `życie <b>${s.zyc}/${ZYCIE}</b>`, `talia <b>${s.t.length}</b>, odrzucone <b>${s.go.length}</b>`, `towarzyszka ${s.dama === null ? '<b>brak</b>' : karta(s.dama)}`], gracze: {}, srodek: `<div class="zamek5">${s.P.map((_, i) => pole(i)).join('')}</div>`, reka: s.reka.length ? `<div class="karty">${sortuj(s.reka).map(k => U.kz(k)).join('')}</div>${guz ? `<div class="karty">${guz}</div>` : ''}` : '', pytanie: pyt };
  },
  wyjasnij: s => ['Pole z grubym spodem: tam możesz teraz wejść. Podwójna ramka: potwór.', 'Pod potworem stoi <b>siła/obrona</b>. Siłą atakuje na koniec twojej tury. Cios o sumie co najmniej równej obronie go zabija.', '❗ <b>Czujny</b> (parzyste piki i K♣) atakuje też od razu, gdy wejdziesz. Obronę ma równą sile. Pozostali mają obronę półtora raza większą.', '<b>♣</b> bije, <b>♠</b> osłania, <b>♦</b> przekupuje. Każda w swojej roli liczy się w całości (as jako 2), w cudzej roli jako 2; okup płaci tylko ♦. Władcy okupić się nie da, ale ♦ bije go w całości.', '<b>Towarzyszka</b> (dama ♣, ♦ albo ♠) sprawia, że karty jej koloru liczą się w całości w każdej roli. Można mieć jedną.', 'Pełny blok: użyte w nim ♠ ranią potwora. Rany zostają, dopóki blokujesz w całości. K♥ jest na nie odporny.', '<b>♦ na krok</b>: następny krok w tej turze jest za darmo.', 'Łup bierzesz w zamian za kartę z ręki, która odchodzi z talii. Zostawiony potwór przepada.', 'K♦ bierze okup 5, przed K♠ nie ma ucieczki. Uciec można dopiero po ataku potwora: karta znika z talii i tracisz 1 życia.', '<b>Walety</b> działają raz, gdy wejdziesz: J♥ leczy 1, J♦ odkrywa swój rząd i kolumnę, J♣ podnosi alarm (atakuje najsilniejszy odkryty potwór obok), J♠ to zasadzka (1 życia albo karta na zawsze).', 'Q♥ usunięta z talii leczy 3, każda inna karta 1. Króle w talii dają 10 punktów, ale bić nimi się nie da.', `Każde tasowanie odrzuconych kosztuje 2 życia. ${s && s.zamki > 1 ? 'Następny zamek powstaje z kart, których nie masz.' : ''}`],
};
export default G;
