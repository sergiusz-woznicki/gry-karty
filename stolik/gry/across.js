// Across the Night (Gus Riva, 2022), 2 os: zbieg krąży w ukryciu po mapie z 26 kart i podkłada bomby, detektyw pyta o odległość i przeszukuje. Zasady: gry/wybrane/inne-across.txt, pomiary: sim/across.mjs.
// s.zb: który gracz jest zbiegiem. s.mapa: karty pól, s.bliz: drugie pole z tą samą liczbą. s.tr: wszystkie miejsca zbiega po kolei; na stole leży ostatnie 8 (kolumna = numer modulo 4). s.odk: które z nich odkryto.
// s.bomby: [{ i: na którym miejscu trasy, k: karta, zyje, jawna }]. s.rece[zb]: bomby zbiega, s.rece[det]: karty detektywa. s.zegar (dobiera się z końca; s.wierzch: tę kartę zbieg sam odłożył), s.tb: talia bomb, s.td, s.kd: talia i odrzucone detektywa.
// Wiedza jawna: s.mz[t] = maska pól, na których zbieg mógł stać w chwili t (odpowiedzi, puste i trafione przeszukania), s.alt: „tak” o bombę, gdy tykały dwie: [{ t: [chwile], m: maska }].
// Fazy: wymiana, detstart, zstart, ruch, zegar, bomba, det, rozbroj, ucieczka, pogon, odrzut. Ruchy: { w: [karty] } wymiana, { p: pole } start i ruch zbiega, { t: karta } z zegara, { b: karta } bomba, { d: pole } przejście, { k, p } skok kartą, { q: 'z'|'b', x, k: karta zapłaty } pytanie, { s: pole } szukanie, { z: [karty] } rozbrojenie i pogoń, { u: karta } obrona, { o: karta } odrzucenie; teksty: bez, dobierz, koniec, zostaw.
import { K, R, ile_, karta, karty, kart, sortuj } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const MAPY = { miasto: ['..xxx...', 'xxxxxxx.', 'xx.xx.xx', '.xxxxxxx', '...xxx..'], park: ['..xxx..', '..xxx..', 'xxx.xxx', 'xxx.xxx', '.xxxxx.', '..xxx..'], centrum: ['.xxxx.', 'xxxxxx', 'xxxxxx', 'xxxxxx', '.xxxx.'] };
const n26 = [...Array(26).keys()], PELNA = (1 << 26) - 1, bit = i => 1 << i, OK = 8, MAXR = 5, los1 = (T, l) => T[Math.floor(l() * T.length)], usunK = (t, k) => { t.splice(t.indexOf(k), 1); };
const UKL = Object.fromEntries(Object.entries(MAPY).map(([id, M]) => { const pola = M.flatMap((w, y) => [...w].flatMap((c, x) => c === 'x' ? [[x, y]] : [])), nb = pola.map(([x, y]) => n26.filter(j => Math.abs(pola[j][0] - x) + Math.abs(pola[j][1] - y) === 1)), dist = n26.map(a => { const d = Array(26).fill(99), q = [a]; d[a] = 0; for (const u of q) for (const v of nb[u]) if (d[v] === 99) { d[v] = d[u] + 1; q.push(v); } return d; }); return [id, { pola, nb, dist, max: Math.max(...dist.flat()), sz: M[0].length }]; }));
export const uklad = s => UKL[s.uk], wZasiegu = (s, a, x) => n26.reduce((m, j) => uklad(s).dist[a][j] <= x ? m | bit(j) : m, 0);
const det = s => 1 - s.zb, zywe = s => s.bomby.filter(b => b.zyje), wokol = (s, x) => { const n = uklad(s).nb[x]; return n.includes(s.bliz[x]) ? n : [...n, s.bliz[x]]; }, suma = t => t.reduce((a, k) => a + R(k), 0);
export const dokad = (s, tr = s.tr) => { const t = tr.slice(-OK); return wokol(s, tr[tr.length - 1]).filter(x => !t.includes(x)); };
const mozeBomba = (s, i, x) => (!s.bomby.length || i - s.bomby[s.bomby.length - 1].i >= 3) && s.rece[s.zb].some(k => R(k) === R(s.mapa[x]));
/** Zestawy kart o sumie co najmniej r, bez zbędnych kart. */
export function zestawy(h, r) { const L = []; for (let m = 1; m < 1 << h.length; m++) { let v = 0, mn = 99; for (let i = 0; i < h.length; i++) if (m >> i & 1) { const x = R(h[i]); v += x; if (x < mn) mn = x; } if (v >= r && v - mn < r) L.push(h.filter((_, i) => m >> i & 1)); } return L; }
const zbedna = h => h.reduce((a, k) => (R(k) === 1 ? 6 : R(k)) < (R(a) === 1 ? 6 : R(a)) ? k : a); // as wart tyle co szóstka: skacze wszędzie
const tani = (h, r) => { let b = null, bv = 1e9; for (const z of zestawy(h, r)) { const v = suma(z) + 2 * z.length; if (v < bv) { bv = v; b = z; } } return b; };
function koniec(s, p, jak) { s.koniec = true; s.wyg = p; s.jak = jak; }
const zuzyj = (s, t) => { for (const k of t) { usunK(s.rece[det(s)], k); s.kd.push(k); s.ostd.push(k); } };
const potasuj = (s, t) => { const l = los(s.zn); tasuj(t, l); s.zn = Math.floor(l() * 2147483648); return t; };
// Talia detektywa się wyczerpała: odrzucone tasuje się ziarnem z rozdania, żeby zapis dało się odtworzyć.
function dobierzD(s) { if (!s.td.length) { s.td = potasuj(s, s.kd); s.kd = []; } if (s.td.length) s.rece[det(s)].push(s.td.pop()); }
const doDet = s => { s.faza = 'det'; s.tura = det(s); s.akc = { m: 0, q: 0, s: 0 }; s.ostd = []; }, doZbiega = s => { s.faza = 'ruch'; s.tura = s.zb; s.nt++; s.pauza++; if (!dokad(s).length) koniec(s, det(s), 'brak ruchu'); };
const doBomby = s => { const i = s.tr.length - 1; if (mozeBomba(s, i, s.tr[i])) { s.faza = 'bomba'; return; } poRuchu(s); }, poRuchu = s => { if (s.tr.length === 1) { s.faza = 'ruch'; s.tura = s.zb; s.nt++; if (!dokad(s).length) koniec(s, det(s), 'brak ruchu'); } else doDet(s); };
const koniecDet = s => { if (s.rece[det(s)].length > MAXR) { s.faza = 'odrzut'; s.tura = det(s); } else doZbiega(s); }, dalejDet = s => { s.faza = 'det'; s.tura = det(s); const a = s.akc; if (a.m && a.q && a.s) koniecDet(s); };
const jest = (s, i) => { const x = s.tr[i]; s.odk[i] = 1; for (let t = Math.max(0, i - OK); t < s.mz.length && t <= i + OK; t++) if (t !== i) s.mz[t] &= ~bit(x); s.mz[i] = bit(x); };
const poznaj = (s, m) => { const Z = zywe(s).map(b => b.i); if (Z.length === 1) s.mz[Z[0]] &= m; else s.alt.push({ t: Z, m }); };
const gonitwa = s => { if (!s.rece[s.zb].length) koniec(s, det(s), 'złapany'); else { s.faza = 'ucieczka'; s.tura = s.zb; } };
// --- co wiadomo o trasie ---
/** Maski z uwzględnieniem bomb: bomba nie mogła paść na liczbie, której obie czerwone karty już widać. */
function maski(s) { const mz = s.mz.slice(), jaw = Array(14).fill(0); for (const k of s.widB) jaw[R(k)]++; for (const b of s.bomby) if (b.zyje && !b.jawna) mz[b.i] &= n26.reduce((m, j) => jaw[R(s.mapa[j])] < 2 ? m | bit(j) : m, 0); return { mz, jaw }; }
function wstecz(s, mz) { const T = mz.length, W = n26.map(x => wokol(s, x)), B = Array(T); for (let t = T - 1; t >= 0; t--) { const b = new Float64Array(26); for (let x = 0; x < 26; x++) { if (!(mz[t] >> x & 1)) continue; if (t === T - 1) b[x] = 1; else { let v = 0; for (const y of W[x]) v += B[t + 1][y]; b[x] = v / W[x].length; } } B[t] = b; } return { B, W }; }
/** Pola, na których zbieg mógł stać w każdej chwili (nie za mało, czasem o jedno za dużo). */
export function mozliwe(s) { const { mz } = maski(s), T = mz.length; if (!T) return []; const { B, W } = wstecz(s, mz), F = []; let a = n26.filter(x => B[0][x] > 0); F.push(a); for (let t = 1; t < T; t++) { const z = new Set(); for (const x of a) for (const y of W[x]) if (B[t][y] > 0) z.add(y); a = [...z].sort((x, y) => x - y); F.push(a); } return F; }
const PAM = new WeakMap(); // próbka tras tego samego stanu wiedzy (detektyw pyta, idzie i szuka w jednej turze)
/** n tras zgodnych ze wszystkim, co jawne; zbieg wybiera w nich ruchy na oślep. Bez pelne: sama końcówka, potrzebna do decyzji (starsze miejsca puste). */
export function slady(s, n, l, pelne = false) {
  const klu = `${n}|${pelne}|${s.widB.length}|${s.alt.length}|${s.mz.join()}|${s.bomby.length}`, pam = PAM.get(s); if (pam && pam.klu === klu) return pam.out; const out = slady_(s, n, l, pelne); PAM.set(s, { klu, out }); return out;
}
function slady_(s, n, l, pelne) {
  const { mz, jaw } = maski(s), T = mz.length; if (!T) return []; const { B, W } = wstecz(s, mz), out = [], wagi = [], ukr = s.bomby.filter(b => b.zyje && !b.jawna), t0 = pelne ? 0 : Math.max(0, Math.min(T - 1 - OK, ...ukr.map(b => b.i))), alt = s.alt.filter(a => a.t.every(t => t >= t0));
  const dobra = tr => { for (const a of alt) if (!a.t.some(t => a.m >> tr[t] & 1)) return false; if (ukr.length) { const c = jaw.slice(); for (const b of ukr) if (++c[R(s.mapa[tr[b.i]])] > 2) return false; } return true; };
  let A = Float64Array.from({ length: 26 }, (_, x) => mz[0] >> x & 1); for (let t = 1; t <= t0; t++) { const N = new Float64Array(26); for (let x = 0; x < 26; x++) if (A[x]) { const v = A[x] / W[x].length; for (const y of W[x]) if (mz[t] >> y & 1) N[y] += v; } A = N; }
  let sp = 0; for (let x = 0; x < 26; x++) sp += A[x] *= B[t0][x]; const L = new Int32Array(5);
  for (let pr = 0; pr < n * 3 && out.length < n; pr++) {
    let r = l() * sp, x = -1, w = 1; for (let y = 0; y < 26; y++) if (A[y]) { x = y; if ((r -= A[y]) < 0) break; } const tr = new Array(T).fill(-1); tr[t0] = x; let zaj = bit(x);
    for (let t = t0 + 1; t < T; t++) { let all = 0, ok = 0, c = 0; const b = B[t], Wx = W[x]; if (t - OK - 1 >= t0) zaj &= ~bit(tr[t - OK - 1]); for (let q = 0; q < Wx.length; q++) { const y = Wx[q], v = b[y]; if (!v) continue; all += v; if (!(zaj >> y & 1)) { ok += v; L[c++] = y; } } if (!c) { w = 0; break; } w *= ok / all; r = l() * ok; for (let q = 0; q < c; q++) { x = L[q]; if ((r -= b[x]) < 0) break; } tr[t] = x; zaj |= bit(x); }
    if (w && dobra(tr)) { out.push(tr); wagi.push(w); }
  }
  if (!out.length) { // rzadkie: pełne przeszukanie z nawrotami, prawdziwa trasa zawsze pasuje
    let kroki = 0; const szuk = tr => { const t = tr.length; if (t === T) return s.alt.every(a => a.t.some(q => a.m >> tr[q] & 1)) && dobra(tr); if (++kroki > 2e5) return false; for (const y of tasuj((t ? W[tr[t - 1]] : n26).filter(y => B[t][y] > 0 && !tr.slice(-OK).includes(y)), l)) { tr.push(y); if (szuk(tr)) return true; tr.pop(); } return false; }, tr = []; if (!szuk(tr)) return []; return Array.from({ length: n }, () => tr); }
  const c = []; let a = 0; for (const w of wagi) c.push(a += w); const wyn = []; let j = 0; const kr = a / n, st = l() * kr; for (let i = 0; i < n; i++) { while (j < c.length - 1 && c[j] < st + i * kr) j++; wyn.push(out[j]); } return wyn;
}
// --- detektyw: pyta tak, by odpowiedź dzieliła możliwości na pół, potem idzie tam, gdzie szukanie najwięcej da ---
export const SILA = { pyta: 1, skacze: 1, prob: 300, pew: .3, min: 3 };
function radaDet(s, l, n, C = SILA) {
  const D = uklad(s).dist, h = s.rece[det(s)], Z = zywe(s), f = s.faza;
  if (f === 'wymiana') { const w = h.filter(k => R(k) < 6 && R(k) > 1); return w.length ? { w } : 'bez'; } if (f === 'detstart') return { p: n26.reduce((a, x) => { const v = n26.reduce((c, y) => c + D[x][y], 0) + l(); return v < a.v ? { v, x } : a; }, { v: 1e9 }).x };
  if (f === 'odrzut') return { o: zbedna(h) };
  if (f === 'rozbroj') return { z: tani(h, R(s.bomby.find(b => b.i === s.cel).k)) };
  if (f === 'pogon') { const m = R(s.obrona), z = tani(h, m), zost = s.rece[s.zb].length; return !zost || suma(h) - suma(z) >= 6 * zost || suma(z) < 5 ? { z } : 'zostaw'; }
  const a = s.akc, P = slady(s, n, l), N = P.length || 1, Pz = Array(26).fill(0), Pb = Array(26).fill(0), T = s.tr.length; for (const tr of P) { Pz[tr[T - 1]] += 1 / N; for (const b of Z) Pb[tr[b.i]] += (T - b.i >= 4 ? 1.4 : 1) / N; }
  const najsz = () => { let v = 0; for (let x = 0; x < 26; x++) if (D[s.pion][x] <= 3) v = Math.max(v, Pb[x], Pz[x]); return v; }; if (!a.q && C.pyta && (s.wz === 'oryg' || h.length > C.min || (h.length === C.min && najsz() < C.pew))) { let naj = null, nv = .47; for (const co of Z.length ? ['b', 'z'] : ['z']) for (let x = 1; x < uklad(s).max; x++) { let c = 0; for (const tr of P) if (co === 'z' ? D[s.pion][tr[T - 1]] <= x : Z.some(b => D[s.pion][tr[b.i]] <= x)) c++; const v = Math.abs(c / N - .5) - (co === 'b' ? .12 : 0); if (c && c < N && v < nv) { nv = v; naj = s.wz === 'karta' ? { q: co, x, k: zbedna(h) } : { q: co, x }; } } if (naj) return naj; }
  const zb = 6 * s.rece[s.zb].length + 1, war = (x, h, sh) => { const p = Pb[x]; return (p ? p * (sh >= R(s.mapa[x]) ? 1 : .05) : 0) + Pz[x] * Math.min(1, sh / zb) * 1.3 + (Pz[x] + p) * .05; }, NB = uklad(s).nb;
  if (a.s) { if (a.m) return 'koniec'; return h.length < MAXR ? 'dobierz' : { d: n26.filter(x => x !== s.pion && D[s.pion][x] <= 2).reduce((b, x) => { const v = n26.reduce((c, y) => c + Pz[y] * D[x][y], 0); return v < b.v ? { v, x } : b; }, { v: 1e9 }).x }; }
  let naj = null, nv = -9; const ocen = (p, hh, c, r) => { const sh = suma(hh); for (const x of [p, ...NB[p]]) { const v = war(x, hh, sh) - c + l() * .004; if (v > nv) { nv = v; naj = { r, x }; } } };
  if (a.m) ocen(s.pion, h, 0, null); else { for (const p of n26) { if (p === s.pion) continue; if (D[s.pion][p] <= 2) ocen(p, h, 0, { d: p }); if (C.skacze) for (const k of h) if (R(k) === 1 || R(s.mapa[p]) === R(k)) ocen(p, h.filter(x => x !== k), .02 + R(k) * .008, { k, p }); } ocen(s.pion, [...h, 6], h.length < MAXR ? -.12 + .02 * h.length : 0, 'dobierz'); }
  return naj.r || { s: naj.x };
}
// --- zbieg: prosta ocena ruchu (ryzyko, bomba teraz, co dalej), a w radzie dogrywki najlepszych ---
export const PROBZ = { ile: 24, kand: 6, slad: 40 };
function ocenyZbiega(s, l, glab, n) {
  const T = s.tr.length, h0 = s.rece[s.zb].map(R), L = T ? dokad(s) : n26, D = uklad(s).dist, P = T ? slady(s, n, l) : [], Pn = Array(26).fill(T ? 0 : .04); for (const tr of P) { const K = dokad(s, tr); for (const x of K) Pn[x] += 1 / K.length / P.length; } const mx = Math.max(...Pn, .01), ryz = (x, g) => (D[s.pion][x] <= 3 + 2 * g ? 1 : .25) * Pn[x] / mx * (g ? .3 : 1), ost0 = s.bomby.length ? s.bomby[s.bomby.length - 1].i : -9;
  const dalej = (tr, h, ost, g) => { const K = dokad(s, tr), i = tr.length; if (!K.length) return -5; if (g >= glab) return Math.min(2, K.length) * .1; let b = -9; for (const x of K) { const r = R(s.mapa[x]), t = [...tr, x], v0 = -ryz(x, g) * .5 / (1 + h.length * .3); let v = v0 + dalej(t, h, ost, g + 1); if (i - ost >= 3 && h.includes(r)) { const j = h.indexOf(r), w = v0 + (.9 + r * .03) * .93 ** g - ryz(x, g) * .4 + dalej(t, h.filter((_, q) => q !== j), i, g + 1); if (w > v) v = w; } if (v > b) b = v; } return b; };
  return L.map(x => { const r = R(s.mapa[x]), t = [...s.tr, x], v0 = -ryz(x, 0) * .5 / (1 + h0.length * .3); let v = v0 + dalej(t, h0, ost0, 1); if (T - ost0 >= 3 && h0.includes(r)) { const j = h0.indexOf(r); v = Math.max(v, v0 + .9 + r * .03 - ryz(x, 0) * .4 + dalej(t, h0.filter((_, q) => q !== j), T, 1)); } return { x, v: v + l() * .1 }; }).sort((a, b) => b.v - a.v);
}
const mozeDobrac = s => s.rece[s.zb].length <= 3 && s.tb.length > 0 && !s.odk[s.tr.length - 1];
function prostyZbieg(s, l, glab = 2, n = 30) {
  const h = s.rece[s.zb], f = s.faza; if (f === 'wymiana') { const w = []; for (const k of h) if (R(k) < 4) w.push(k); return w.length ? { w } : 'bez'; } if (f === 'zstart') return { p: ocenyZbiega(s, l, glab, n)[0].x };
  if (f === 'zegar') return { t: s.dob.reduce((a, k) => (h.some(x => R(x) === R(a)) ? -9 : 0) + R(a) >= (h.some(x => R(x) === R(k)) ? -9 : 0) + R(k) ? a : k) }; if (f === 'bomba') return { b: h.find(k => R(k) === R(s.mapa[s.tr[s.tr.length - 1]])) }; if (f === 'ucieczka') return { u: h.reduce((a, k) => R(k) > R(a) ? k : a) };
  if (h.length <= 2 && mozeDobrac(s) && l() < .6 && !dokad(s).some(x => mozeBomba(s, s.tr.length, x))) return 'dobierz'; return { p: ocenyZbiega(s, l, glab, n)[0].x };
}
const wartosc = s => s.wyg === s.zb ? 1 : .1 * s.boom - .04 * s.rozbr;
function radaZbiega(s, l, C = PROBZ) {
  const f = s.faza; if (f === 'wymiana') return prostyZbieg(s, l); let L; if (f === 'ruch' || f === 'zstart') { L = ocenyZbiega(s, l, 4, 200).slice(0, C.kand).map(o => ({ p: o.x })); if (f === 'ruch' && mozeDobrac(s)) L.push('dobierz'); } else L = G.ruchy(s); const V = new Map(); L = L.filter(r => { const k = typeof r === 'string' ? r : Object.keys(r)[0] === 'p' ? 'p' + r.p : R(Object.values(r)[0]); if (V.has(k)) return false; V.set(k, 1); return true; }); if (L.length === 1) return L[0];
  const X = L.map(r => ({ r, v: 0, n: 0 })), runda = (Y, n) => { for (let i = 0; i < n; i++) { const d0 = G.losuj(s, s.zb, l); for (const x of Y) { const d = kopia(d0); G.graj(d, x.r); let g = 0; while (!d.koniec && g++ < 400) G.graj(d, d.tura === d.zb ? prostyZbieg(d, l) : radaDet(d, l, C.slad)); x.v += wartosc(d); x.n++; } } return Y.sort((a, b) => b.v - a.v); };
  return runda(runda(X, C.ile / 3 | 0).slice(0, 3), C.ile - (C.ile / 3 | 0))[0].r; // najpierw wszystkie po trochu, potem trzy najlepsze
}
const f_ = (s, x) => karta(s.mapa[x]);
const JAK = { 'brak ruchu': 'Zbieg nie ma dokąd pójść', czas: 'Zbiegowi skończył się czas', złapany: 'Zbieg złapany', rozbrojenie: 'Trzy bomby rozbrojone', wybuchy: 'Wybuchły trzy bomby, zbieg ucieka' };
const G = {
  id: 'across', nazwa: 'Across the Night', krotko: 'Zbieg krąży w ukryciu po mapie z kart i podkłada bomby, detektyw pyta, jak blisko, i przeszukuje', plik: 'wybrane/inne-across.txt',
  wersja: 'we dwoje z botem, obie role.',
  opcje: [{ id: 'rola', nazwa: 'Grasz', lista: [['zmiana', 'dwie partie, raz zbiegiem, raz detektywem'], ['detektyw', 'detektywem, jedna partia'], ['zbieg', 'zbiegiem, jedna partia']] }, { id: 'pytania', nazwa: 'Pytania detektywa', lista: [['karta', 'kosztują kartę, zaczyna z pięcioma'], ['oryg', 'za darmo, zaczyna z trzema (jak w oryginale)']] }, { id: 'mapa', nazwa: 'Mapa', lista: [['miasto', 'podstawowa'], ['park', 'park'], ['centrum', 'centrum']] }, { id: 'notatki', nazwa: 'Gdzie może być zbieg', lista: [['tak', 'Stolik zaznacza'], ['nie', 'pamiętasz sam']] }],
  mecz: (o, l) => ({ n: 2, start: o.rola === 'zbieg' ? 0 : o.rola === 'detektyw' ? 1 : Math.floor(l() * 2), wyg: -1 }), nazwy: () => ['Ty', 'Bot'],
  rozdaj(m, l) {
    const czer = d => tasuj([1, 2].flatMap(c => n26.slice(1, 14).map(r => K(c, r) + d)), l), mapa = tasuj([0, 3].flatMap(c => n26.slice(1, 14).map(r => K(c, r))), l), tb = czer(128), td = czer(0), zb = (m.start + m.nr) % 2, zegar = tb.splice(0, 6), rece = [[], []]; rece[zb] = tb.splice(0, 6); rece[1 - zb] = td.splice(0, m.o.pytania === 'oryg' ? 3 : 5);
    return { n: 2, zb, wz: m.o.pytania || 'karta', uk: m.o.mapa || 'miasto', not: m.o.notatki !== 'nie', mapa, bliz: mapa.map((k, i) => mapa.findIndex((x, j) => j !== i && R(x) === R(k))), rece, zegar, wierzch: false, tb, td, kd: [], zn: Math.floor(l() * 2147483648), tr: [], mz: [], alt: [], odk: [], bomby: [], widB: [], dob: [], pion: -1, faza: 'wymiana', tura: 1 - zb, akc: { m: 0, q: 0, s: 0 }, cel: -1, obrona: -1, boom: 0, rozbr: 0, nt: 0, ostd: [], zd: [], pauza: 0, koniec: false, wyg: -1, jak: '' };
  },
  karty: s => [...s.mapa, ...s.rece.flat(), ...s.zegar, ...s.dob, ...s.tb, ...s.td, ...s.kd, ...s.widB, ...s.bomby.filter(b => b.zyje && !b.jawna).map(b => b.k)], talia: [0, 1, 2, 3].flatMap(c => n26.slice(1, 14).map(r => K(c, r))).concat([1, 2].flatMap(c => n26.slice(1, 14).map(r => K(c, r) + 128))),
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura, h = s.rece[p], f = s.faza, D = uklad(s).dist, a = s.akc;
    if (f === 'wymiana') { const L = ['bez']; for (let m = 1; m < 1 << h.length; m++) L.push({ w: h.filter((_, i) => m >> i & 1) }); return L; } if (f === 'detstart' || f === 'zstart') return n26.map(p => ({ p })); if (f === 'ruch') return [...dokad(s).map(p => ({ p })), ...(mozeDobrac(s) ? ['dobierz'] : [])]; if (f === 'zegar') return s.dob.map(t => ({ t }));
    if (f === 'bomba') return [...h.filter(k => R(k) === R(s.mapa[s.tr[s.tr.length - 1]])).map(b => ({ b })), 'bez']; if (f === 'ucieczka') return h.map(u => ({ u })); if (f === 'odrzut') return h.map(o => ({ o })); if (f === 'rozbroj' || f === 'pogon') return [...zestawy(h, R(f === 'pogon' ? s.obrona : s.bomby.find(b => b.i === s.cel).k)).map(z => ({ z })), 'zostaw'];
    const L = []; if (!a.m) { for (const x of n26) if (x !== s.pion) { if (D[s.pion][x] <= 2) L.push({ d: x }); for (const k of h) if (R(k) === 1 || R(k) === R(s.mapa[x])) L.push({ k, p: x }); } L.push('dobierz'); } if (!a.q) for (const q of zywe(s).length ? ['z', 'b'] : ['z']) for (let x = 1; x < uklad(s).max; x++) if (s.wz === 'karta') for (const k of h) L.push({ q, x, k }); else L.push({ q, x }); if (!a.s) for (const x of [s.pion, ...uklad(s).nb[s.pion]]) L.push({ s: x }); L.push('koniec'); return L;
  },
  graj(s, r) {
    const p = s.tura, h = s.rece[p], f = s.faza, q = 1 - p; s.zd = [];
    if (f === 'wymiana') { if (r !== 'bez') { const t = p === s.zb ? s.tb : s.td; for (const k of r.w) usunK(h, k); h.push(...t.splice(0, r.w.length)); /* odłożone wracają do talii i tasuje się ją ziarnem rozdania */ t.push(...r.w); potasuj(s, t); } if (p === s.zb) { s.faza = 'detstart'; s.tura = det(s); } else s.tura = s.zb; return; }
    if (f === 'detstart') { s.pion = r.p; s.faza = 'zstart'; s.tura = s.zb; return; }
    if (f === 'zstart' || (f === 'ruch' && r !== 'dobierz')) {
      s.tr.push(r.p); let m = PELNA; const T = s.tr.length; for (let t = Math.max(0, T - 1 - OK); t < T - 1; t++) if (s.odk[t]) m &= ~bit(s.tr[t]); s.mz.push(m); s.odk.push(0);
      const w = s.bomby.find(b => b.zyje && b.i === T - 5); if (w) { w.zyje = false; if (!w.jawna) s.widB.push(w.k); w.jawna = true; s.boom++; s.pauza++; jest(s, w.i); s.zd.push(`<b>Wybucha bomba</b> ${karta(w.k)} na ${f_(s, s.tr[w.i])}, to ${s.boom}. z trzech`); if (s.boom === 3) return koniec(s, s.zb, 'wybuchy'); }
      if (T % 4 === 0) { if (!s.zegar.length) return koniec(s, det(s), 'czas'); s.dob = s.zegar.splice(-2).reverse(); s.wierzch = false; if (s.dob.length === 2) { s.faza = 'zegar'; return; } h.push(...s.dob); s.dob = []; } return doBomby(s);
    }
    if (f === 'zegar') { h.push(r.t); s.zegar.push(s.dob.find(k => k !== r.t)); s.dob = []; s.wierzch = true; return doBomby(s); }
    if (f === 'bomba') { if (r !== 'bez') { usunK(h, r.b); s.bomby.push({ i: s.tr.length - 1, k: r.b, zyje: true, jawna: false }); } return poRuchu(s); }
    if (f === 'ruch') { h.push(...s.tb.splice(-2)); return doDet(s); }
    if (f === 'odrzut') { zuzyj(s, [r.o]); return koniecDet(s); }
    if (f === 'rozbroj') { const b = s.bomby.find(b => b.i === s.cel); if (r === 'zostaw') return koniecDet(s); zuzyj(s, r.z); b.zyje = false; s.rozbr++; s.zd.push(`Rozbrojona bomba ${karta(b.k)}, to ${s.rozbr}. z trzech`); if (s.rozbr === 3) return koniec(s, p, 'rozbrojenie'); if (s.cel === s.tr.length - 1) return gonitwa(s); return dalejDet(s); }
    if (f === 'ucieczka') { usunK(h, r.u); s.widB.push(r.u); s.obrona = r.u; if (zestawy(s.rece[q], R(r.u)).length) { s.faza = 'pogon'; s.tura = q; } else { s.zd.push('Zbieg się wymyka, koniec tury detektywa'); koniecDet(s); } return; }
    if (f === 'pogon') { if (r === 'zostaw') { s.zd.push('Zbieg się wymyka, koniec tury detektywa'); return koniecDet(s); } zuzyj(s, r.z); return gonitwa(s); }
    if (r === 'koniec') return koniecDet(s); const a = s.akc;
    if (r === 'dobierz') { a.m = 1; dobierzD(s); return dalejDet(s); } if (r.d !== undefined) { a.m = 1; s.pion = r.d; return dalejDet(s); } if (r.k !== undefined && !r.q) { a.m = 1; zuzyj(s, [r.k]); s.pion = r.p; dobierzD(s); return dalejDet(s); }
    if (r.q) { a.q = 1; if (r.k !== undefined) zuzyj(s, [r.k]); const m = wZasiegu(s, s.pion, r.x), T = s.tr.length - 1, Z = zywe(s), tak = r.q === 'z' ? m >> s.tr[T] & 1 : Z.some(b => m >> s.tr[b.i] & 1); if (r.q === 'z') s.mz[T] &= tak ? m : ~m; else if (tak) poznaj(s, m); else for (const b of Z) s.mz[b.i] &= ~m; s.zd.push(`Odpowiedź: <b>${tak ? 'tak' : 'nie'}</b>`); return dalejDet(s); }
    a.s = 1; const x = r.s, T = s.tr.length, i = s.tr.lastIndexOf(x); if (i < 0 || i < T - OK) { for (let t = Math.max(0, T - OK); t < T; t++) s.mz[t] &= ~bit(x); s.zd.push('Nic tam nie ma'); return dalejDet(s); }
    const tu = i === T - 1, b = s.bomby.find(b => b.zyje && b.i === i); jest(s, i); s.zd.push(`Ślad: zbieg ${tu ? '<b>jest tutaj</b>' : `był tu ${T - 1 - i} ${T - 1 - i === 1 ? 'ruch' : T - 1 - i < 5 ? 'ruchy' : 'ruchów'} temu`}${b ? `, <b>bomba</b> ${karta(b.k)}` : ''}`);
    if (b) { if (!b.jawna) { b.jawna = true; s.widB.push(b.k); } s.cel = i; if (zestawy(h, R(b.k)).length) { s.faza = 'rozbroj'; return; } s.zd.push('Za słabe karty, żeby ją rozbroić, koniec tury detektywa'); return koniecDet(s); } if (tu) return gonitwa(s); return dalejDet(s);
  },
  wynik(s) { const w = s.wyg === s.zb, p = [0, 0]; p[s.zb] = s.boom; return { punkty: p, opis: `<strong>${s.wyg ? 'Wygrywa bot' : 'Wygrywasz'}: ${JAK[s.jak]}</strong><br>Wybuchło ${s.boom}, rozbrojono ${s.rozbr}. ${w ? '' : `Zbieg stał na ${f_(s, s.tr[s.tr.length - 1])}.`}` }; },
  zamknij(m, s) { m.wyg = s.wyg; }, koniecMeczu(m) { if (m.o.rola !== 'zmiana') return m.nr ? { wygrana: m.wyg === 0, tekst: m.wyg ? 'Przegrana' : 'Wygrana' } : null; if (m.nr < 2) return null; const [a, b] = m.punkty; return { wygrana: a === b ? null : a > b, tekst: `${a === b ? 'Remis' : a > b ? 'Wygrana' : 'Przegrana'}, bomby ${a} : ${b}` }; },
  losuj(s, ja, l) {
    const d = kopia(s), z = s.zb; if (ja === z) { const u = tasuj([...s.rece[1 - z], ...s.td], l); d.rece[1 - z] = u.splice(0, s.rece[1 - z].length); d.td = u; const w = s.wierzch ? [s.zegar[s.zegar.length - 1]] : [], v = tasuj([...s.zegar.slice(0, s.zegar.length - w.length), ...s.tb], l); d.zegar = [...v.splice(0, s.zegar.length - w.length), ...w]; d.tb = v; }
    else { if (s.tr.length) { const tr = slady(s, 1, l, true)[0]; if (tr) d.tr = tr.slice(); } const u = tasuj([...s.rece[z], ...s.zegar, ...s.dob, ...s.tb, ...s.bomby.filter(b => b.zyje && !b.jawna).map(b => b.k)], l); for (const b of d.bomby) if (b.zyje && !b.jawna) { const j = u.findIndex(k => R(k) === R(d.mapa[d.tr[b.i]])); b.k = u.splice(j, 1)[0]; } d.rece[z] = u.splice(0, s.rece[z].length); d.zegar = u.splice(0, s.zegar.length); d.dob = u.splice(0, s.dob.length); d.tb = u; d.td = tasuj(d.td, l); }
    d.zn = Math.floor(l() * 2147483648); return d;
  },
  ocena(s) { const v = s.koniec ? (s.wyg === s.zb ? 1 : -1) : (s.boom - s.rozbr) * .2; return s.zb ? [-v, v] : [v, -v]; },
  rada: (s, l) => s.tura === s.zb ? radaZbiega(s, l) : radaDet(s, l, SILA.prob),
  szybki(s, L, l) { if (L.length === 1 || l() < .1) return los1(L, l); return s.tura === s.zb ? prostyZbieg(s, l) : radaDet(s, l, 40); },
  horyzont: 400, testM: 48, bezPunktow: true, jednostka: 'przewaga', etap: s => s.faza, potwierdz: (s, r) => G.etykieta(s, r),
  tokeny(s, r) { if (typeof r === 'string') return null; if (r.w) return r.w.map(k => 'k' + k); if (r.z) return r.z.map(k => 'k' + k); if (r.q) return [...(r.k !== undefined ? ['k' + r.k] : []), r.q + r.x]; if (r.k !== undefined) return ['k' + r.k, 'p' + r.p]; if (r.d !== undefined) return ['p' + r.d, 'idz']; if (r.s !== undefined) return ['p' + r.s, 'szukaj']; if (r.p !== undefined) return ['p' + r.p]; return ['k' + (r.t ?? r.b ?? r.u ?? r.o)]; },
  jawny: (s, r) => typeof r === 'string' ? s.faza !== 'bomba' : !(s.tura === s.zb && r.u === undefined) && r.w === undefined,
  etykieta(s, r) {
    const f = s.faza, z = t => t.map(karta).join(' '); if (r === 'bez') return f === 'bomba' ? 'Bez bomby' : 'Bez wymiany'; if (r === 'dobierz') return s.tura === s.zb ? 'Zostań i dobierz 2 bomby' : 'Zostań i dobierz kartę'; if (r === 'koniec') return 'Koniec tury'; if (r === 'zostaw') return f === 'pogon' ? 'Odpuść' : 'Nie rozbrajaj, koniec tury';
    if (r.w) return `Wymień ${z(r.w)}`; if (r.t) return `Weź ${karta(r.t)}`; if (r.b) return `Podłóż ${karta(r.b)}`; if (r.u) return `Broń się ${karta(r.u)}`; if (r.o) return `Odrzuć ${karta(r.o)}`; if (r.z) return `${f === 'pogon' ? 'Łap' : 'Rozbrój'}: ${z(r.z)}`; if (r.q) return `${r.k !== undefined ? `Za ${karta(r.k)}: czy` : 'Czy'} ${r.q === 'z' ? 'zbieg' : 'bomba'} jest do ${r.x} ${r.x === 1 ? 'pola' : 'pól'} od ciebie?`;
    if (r.k !== undefined) return `Przeskocz na ${f_(s, r.p)} za ${karta(r.k)}`; if (r.d !== undefined) return `Idź na ${f_(s, r.d)}`; if (r.s !== undefined) return `Szukaj na ${f_(s, r.s)}`; return `${f === 'ruch' ? 'Idź na' : 'Zacznij na'} ${f_(s, r.p)}`;
  },
  opis(s, r) {
    const f = s.faza, zb = s.tura === s.zb, z = t => t.map(karta).join(' '), ja = !s.tura; if (r === 'bez') return f === 'bomba' ? '' : 'nic nie wymienia'; if (r === 'dobierz') return zb ? 'zostaje na miejscu i dobiera bomby' : 'zostaje na miejscu i dobiera kartę'; if (r === 'koniec') return 'kończy turę'; if (r === 'zostaw') return f === 'pogon' ? 'odpuszcza' : 'nie rozbraja bomby, koniec tury';
    if (r.w) return `wymienia ${ile_(r.w.length, 'kartę', 'karty', 'kart')}`; if (r.t) return ja ? `bierze z zegara ${karta(r.t)}` : 'bierze bombę z zegara'; if (r.b) return `<b>podkłada bombę</b>${ja ? ` ${karta(r.b)}` : ''}`; if (r.u) return `broni się kartą ${karta(r.u)}`; if (r.o) return `odrzuca ${karta(r.o)}`; if (r.z) return `${f === 'pogon' ? 'łapie' : 'rozbraja'} za ${z(r.z)}`;
    if (r.q) return `pyta${r.k !== undefined ? ` za ${karta(r.k)}` : ''}: czy ${r.q === 'z' ? 'zbieg' : 'bomba'} jest do ${r.x} ${r.x === 1 ? 'pola' : 'pól'} od ${f_(s, s.pion)}?`; if (r.k !== undefined) return `przeskakuje na ${f_(s, r.p)} za ${karta(r.k)}, dobiera kartę`; if (r.d !== undefined) return `idzie na ${f_(s, r.d)}`; if (r.s !== undefined) return `szuka na ${f_(s, r.s)}`;
    if (f === 'detstart') return `staje na ${f_(s, r.p)}`; return f === 'zstart' ? `zaczyna ${ja ? `na ${f_(s, r.p)}` : 'w ukryciu'}` : ja ? `idzie na ${f_(s, r.p)}` : 'idzie dalej w ukryciu';
  },
  zdarzenia: s => s.zd,
  wyjasnij(s, ja = 0) {
    const zb = s.zb === ja; return [zb ? 'Jesteś zbiegiem. Wygrywasz, gdy wybuchną trzy bomby. Przegrywasz, gdy detektyw rozbroi trzy, złapie cię, skończy się zegar albo nie masz dokąd pójść.' : 'Jesteś detektywem. Wygrywasz, gdy rozbroisz trzy bomby, złapiesz zbiega, skończy mu się zegar albo nie ma dokąd pójść. Trzy wybuchy i ucieka.',
      'Na mapie: ♟ detektyw, <b>Z</b> zbieg. −3: zbieg był tu 3 ruchy temu. ●2: bomba, wybuchnie za 2 jego ruchy.' + (s.not ? ' ?: tu może teraz być zbieg, ○: tu może leżeć nieodkryta bomba; liczone z tego, co wie detektyw.' : ''), 'Zbieg idzie na sąsiednie pole (nie po skosie) albo na drugie pole z tą samą liczbą. Nie wraca na pola, które leżą na jego śladzie.', 'Ślad ma cztery kolumny. Bomba wybucha, gdy zbieg kładzie następną kartę pod nią, czyli po czterech ruchach. Najstarsze karty schodzą.', 'Bombę podkłada się tylko na polu z tą samą liczbą i najwcześniej trzy ruchy po poprzedniej. Na końcu każdego rzędu śladu zbieg bierze jedną z dwóch kart zegara.',
      `Detektyw w turze, w dowolnej kolejności, po razie: ruch (do dwóch pól, skok za kartę z liczbą pola, as skacze wszędzie, albo zostaje i dobiera), pytanie${s.wz === 'karta' ? ' za jedną kartę' : ''} i szukanie na swoim albo sąsiednim polu.`, 'Rozbrojenie: karty o sumie co najmniej takiej jak bomba. Łapanie: zbieg zagrywa bomby z ręki po jednej, detektyw każdą przebija sumą swoich kart. Zbieg bez kart jest złapany.', ...(s.not && !zb ? ['Pod przyciskiem pytania: ile możliwych miejsc leży tak blisko, z ilu wszystkich. Najwięcej daje pytanie, które dzieli je na pół.'] : [])];
  },
  widok(s, ja, U) {
    const zb = s.zb === ja, q = 1 - ja, wid = zb || s.koniec, f = s.faza, T = s.tr.length, od = Math.max(0, T - OK), Z = zywe(s), U_ = uklad(s), znaki = n26.map(() => []), M = s.not && T && !s.koniec ? mozliwe(s) : null, a = s.akc, moja = U.gram && !s.koniec;
    if (s.pion >= 0) znaki[s.pion].push('<b class="ktod">♟</b>'); for (let t = od; t < T; t++) if (wid || s.odk[t]) { const b = Z.find(y => y.i === t); znaki[s.tr[t]].push(t === T - 1 ? '<b class="ktoz">Z</b>' : `−${T - 1 - t}`); if (b) znaki[s.tr[t]].push(`<b>●${t + 5 - T}</b>`); }
    const teraz = M ? M[T - 1] : [], miny = M ? [...new Set(Z.filter(b => !s.odk[b.i]).flatMap(b => M[b.i]))] : []; if (M && !s.odk[T - 1]) for (const x of teraz) znaki[x].push('?'); for (const x of miny) znaki[x].push('○');
    const pole = i => { const [x, y] = U_.pola[i], h = `${karta(s.mapa[i])}<i>${znaki[i].join(' ')}</i>`, kl = `pole${s.pion === i ? ' det' : ''}`, st = `<div style="grid-area:${y + 1}/${x + 1}">`; return st + (moja ? U.cel('p' + i, h, kl) : `<span class="${kl}">${h}</span>`) + '</div>'; };
    const r0 = Math.floor(od / 4) * 4, slad = T ? `<div class="slad4">${Array.from({ length: Math.ceil(Math.max(T + (s.koniec ? 0 : 1), 1) / 4) * 4 - r0 }, (_, j) => { const t = r0 + j; if (t < od) return '<span class="pusto"></span>'; if (t >= T) return `<span class="pusto">${t === T ? '·' : ''}</span>`; const b = s.bomby.find(y => y.i === t); return `<span class="${s.odk[t] ? 'odk' : ''}">${wid || s.odk[t] ? karta(s.mapa[s.tr[t]]) : '▒'}${b ? (b.zyje ? '<b> ●</b>' : ' ✕') : ''}</span>`; }).join('')}</div>` : '';
    const pyt = moja && f === 'det' && !a.q, D = U_.dist, ile = (co, x) => { if (!M) return ''; const P = co === 'z' ? teraz : [...new Set(Z.flatMap(b => M[b.i]))]; return `<small>${P.filter(y => D[s.pion][y] <= x).length}/${P.length}</small>`; }, rzad = (co, n) => `<div class="pytania"><span>${n} do</span>${Array.from({ length: U_.max - 1 }, (_, j) => U.cel(co + (j + 1), `${j + 1}${ile(co, j + 1)}`, 'pyt')).join('')}</div>`;
    const akcje = moja && f === 'det' ? `<div class="akcje">${a.m ? '' : U.cel('idz', 'idź', 'dokl')}${a.s ? '' : U.cel('szukaj', 'szukaj', 'dokl')}</div>${pyt ? rzad('z', 'zbieg') + (Z.length ? rzad('b', 'bomba') : '') : ''}` : '';
    const rola = p => p === s.zb ? 'zbieg' : 'detektyw', b0 = s.bomby.find(b => b.i === s.cel), zost = [a.m ? '' : 'ruch (idź, skok za kartę albo dobierz)', a.q ? '' : `pytanie${s.wz === 'karta' ? ' (dotknij karty, którą płacisz, i liczby)' : ''}`, a.s ? '' : 'szukanie'].filter(x => x).join(', ');
    return {
      info: [`wybuchy <b>${s.boom}</b>/3`, `rozbrojone <b>${s.rozbr}</b>/3`, `zegar ${s.zegar.length + s.dob.length}`], gracze: { [q]: { info: `${rola(q)}, ${kart(s.rece[q].length)}${s.koniec ? `: ${karty(sortuj(s.rece[q]))}` : ''}` }, [ja]: { info: rola(ja) } },
      srodek: `<div class="noc" style="grid-template-columns:repeat(${U_.sz},minmax(0,1fr))">${n26.map(pole).join('')}</div>${akcje}${T ? `<div class="opis">ślad zbiega</div>${slad}` : ''}${s.widB.length ? `<div class="opis">bomby, które już widać: ${karty(sortuj(s.widB))}</div>` : ''}${s.ostd.length ? `<div class="opis">detektyw odłożył w tej turze: ${karty(s.ostd)}</div>` : ''}`,
      reka: `${s.dob.length && zb ? `<div class="opis">z zegara, weź jedną:</div>${U.rzad(s.dob)}` : ''}${s.rece[ja].length ? U.rzad(sortuj(s.rece[ja])) : ''}`,
      pytanie: !moja ? '' : f === 'wymiana' ? 'Możesz raz wymienić dowolne karty.' : f === 'detstart' ? 'Wybierz pole, na którym zaczynasz.' : f === 'zstart' ? 'Wybierz pole, na którym zaczynasz. Detektyw go nie widzi.' : f === 'ruch' ? 'Dokąd idziesz?' : f === 'zegar' ? 'Koniec rzędu: weź jedną z dwóch kart, druga wraca na wierzch zegara.' : f === 'bomba' ? 'Możesz tu podłożyć bombę.' : f === 'det' ? `Zostało ci: ${zost}.` : f === 'rozbroj' ? `Bomba ${karta(b0.k)}: rozbroisz ją kartami o sumie co najmniej ${R(b0.k)}.` : f === 'ucieczka' ? 'Detektyw cię dopadł. Którą kartą się bronisz?' : f === 'pogon' ? `Zbieg broni się kartą ${karta(s.obrona)}. Łapiesz sumą co najmniej ${R(s.obrona)}. Zostaje mu na ręce: ${s.rece[s.zb].length}.` : `Najwyżej ${MAXR} kart na koniec tury. Odrzuć jedną.`,
    };
  },
};
export { radaDet, radaZbiega, prostyZbieg };
export default G;
