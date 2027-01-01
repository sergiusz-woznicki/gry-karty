// Card Crawler (J.-B. Vincent, 2016), prototyp do pomiarów. Zasady: _ref/zasady/card-crawler.txt
// node sim/crawler.mjs [partii] [bot: losowy|prosty|plan] [symulacji na ruch] [ziarno] [wątków]
// env: CEL=wyg|pkt (o co gra plan); ZYCIE=10 RANY=2 (za przetasowanie) OBR=2 (obrona potwora = OBR x siła); ROWNO=1: wystarczy obrażeń tyle, ile obrony
//   BEZ=litery, czego bot nie robi: L łup, K królowie, D damy, H leczenie kartą, U ucieczka; S: do Władcy od razu, gdy go widać; P: prosty nie ceni punktów
// wariant pogłębiony, DOD=litery: W widok (wejście odkrywa sąsiednie pola), K kolory (trefl bije, pik blokuje, karo idzie dwa pola; karta w cudzej roli = POZA), Z kilka zamków z kart, których nie masz (ZAMKI=3, Władca +WZROST co zamek, między zamkami leczysz ODP)
//   D dama kier leczy raz 3 i odchodzi z gry (w oryginale z damą karo daje leczenie bez końca)
//   J najwyżej jedna towarzyszka (trefl, karo, pik; nowa zastępuje starą); O okup: kara o sumie >= siła potwora i przepada bez łupu, przy Władcy karo bije w całości
//   N (z T) towarzyszka inaczej: karty jej koloru liczą się w całości (+WZM) w każdej roli: atak, blok, okup
//   R rany potwora zostają, dopóki z nim walczysz: można bić na raty
//   T towarzyszka wzmacnia swój kolor: każda jego karta liczy się o WZM (2) więcej w swojej roli (trefl atak, pik blok, karo okup), zamiast dawnych mocy
//   M rodzaje potworów: piki parzyste czujne (atakują przy wejściu, obrona CZUJ x siła), nieparzyste pancerne (OBR); króle: trefl czujny, karo okup za połowę, kier bez ran z bloku, pik bez ucieczki
//   LECZ=n: leczenie kartą tylko kartą o wartości >= n, LECZI=ile leczy; BEZ=1|2|3: bez damy trefl|karo|pik; BEZ=O: bez okupu
// STYL=T|P|K|: prosty zbiera do talii głównie trefle, piki albo kara (sprawdzian, czy jest jedna droga)
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'; import { fileURLToPath } from 'node:url';
import { los, tasuj } from '../stolik/wspolne/los.js';
const E = (k, d) => process.env[k] !== undefined ? +process.env[k] : d;
const U = { zycie: E('ZYCIE', 10), rany: E('RANY', 2), obr: E('OBR', 2), rowno: E('ROWNO', 0), cel: process.env.CEL || 'wyg', bez: process.env.BEZ || '', dod: process.env.DOD || '', poza: E('POZA', 2), zamki: E('ZAMKI', 3), wzrost: E('WZROST', 3), odp: E('ODP', 4), styl: process.env.STYL || '', lecz: E('LECZ', 0), leczi: E('LECZI', 1), czuj: E('CZUJ', 1.5), wk: E('WK', .55), wzm: E('WZM', 2) };
const dod = x => U.dod.includes(x), ZAMKI = U.dod.includes('Z') ? U.zamki : 1;
const bez = x => U.bez.includes(x);
// kolor: 0 trefl, 1 karo, 2 kier, 3 pik; karta = kolor*13 + wartość-1; 52 = Władca (joker)
const LORD = 52, kol = c => c / 13 | 0, ran = c => c === LORD ? 0 : c % 13 + 1, K = (k, r) => k * 13 + r - 1;
const QT = K(0, 12), QK = K(1, 12), QH = K(2, 12), QP = K(3, 12);
const potwor = c => c === LORD || ran(c) === 13 || (kol(c) === 3 && ran(c) < 11), sila = c => c === LORD ? 15 : ran(c) === 13 ? 10 : ran(c);
const walka = c => ran(c) < 11 && c !== LORD ? ran(c) : 0;                                   // punkty w walce
const atk = (c, wl) => !walka(c) ? 0 : !dod('K') || kol(c) === 0 || (wl && dod('O') && kol(c) === 1) ? Math.max(walka(c), dod('K') ? U.poza : 0) : U.poza, blok = c => !walka(c) ? 0 : !dod('K') || kol(c) === 3 ? Math.max(walka(c), dod('K') ? U.poza : 0) : U.poza;
const pkt = c => c === LORD ? 30 : ran(c) === 13 ? 20 : ran(c) === 12 ? 5 : kol(c) === 1 && ran(c) < 11 ? ran(c) : 0;
const SAS = [...Array(25).keys()].map(i => [i > 4 ? i - 5 : -1, i % 5 < 4 ? i + 1 : -1, i < 20 ? i + 5 : -1, i % 5 ? i - 1 : -1].filter(x => x >= 0));
const BRZEG = [...Array(25).keys()].filter(i => i < 5 || i > 19 || i % 5 === 0 || i % 5 === 4);

function rozdaj(l) {
  const tal = [], P = [LORD];
  for (const k of [0, 1, 3]) for (let r = 1; r < 11; r++) (r < 7 ? tal : P).push(K(k, r));
  for (let k = 0; k < 4; k++) P.push(K(k, 11), K(k, 12), K(k, 13));
  const s = { P: tasuj(P, l), st: Array(25).fill(0), poz: -1, pierw: -1, martwy: false, atak: false, zyc: U.zycie, reka: [], tal: tasuj(tal, l), odrz: [], damy: [], usun: 0, zamek: 1, obr: 0, gratis: false, koniec: false, wyg: false, prz: '', los: l() * 2 ** 31 | 0, n: 0, stat: {} };
  dobierz(s); return s;
}
const kopia = s => ({ ...s, P: s.P.slice(), st: s.st.slice(), reka: s.reka.slice(), tal: s.tal.slice(), odrz: s.odrz.slice(), damy: s.damy.slice(), stat: null });
const licz = (s, k, n = 1) => { if (s.stat) s.stat[k] = (s.stat[k] || 0) + n; };
const rana = (s, n, prz) => { if (n <= 0) return; s.zyc -= n; licz(s, 'rany:' + prz, n); if (s.zyc <= 0 && !s.koniec) { s.koniec = true; s.prz = prz; } };
const wz = (s, k) => dod('T') && s.damy.includes(K(k, 12)) ? U.wzm : 0;
const maxReka = s => !dod('T') && s.damy.includes(QT) ? 6 : 5;
function dobierz(s) {
  while (s.reka.length < maxReka(s) && !s.koniec) {
    if (!s.tal.length) { if (!s.odrz.length) break; s.los = (Math.imul(s.los, 1103515245) + 12345) & 0x7fffffff; s.tal = tasuj(s.odrz, los(s.los)); s.odrz = []; licz(s, 'tasowania'); rana(s, !dod('T') && s.damy.includes(QK) ? U.rany - 1 : U.rany, 'zmęczenie'); }
    s.reka.push(s.tal.pop());
  }
  if (!s.reka.length && !s.koniec) { s.koniec = true; s.prz = 'brak kart'; }
}
const zywy = s => s.poz >= 0 && s.st[s.poz] === 1 && !s.martwy && potwor(s.P[s.poz]);
const wez = (s, c) => s.reka.splice(s.reka.indexOf(c), 1);
const odrzuc = (s, c) => { wez(s, c); s.odrz.push(c); }, usun = (s, c) => { wez(s, c); s.usun++; licz(s, 'usunięte'); };
const punkty = s => [...s.reka, ...s.tal, ...s.odrz, ...s.damy].reduce((a, c) => a + pkt(c), 0) + s.zyc + (s.usun ? 0 : 5);
const czujny = c => dod('M') && c !== LORD && (ran(c) === 13 ? kol(c) === 0 : ran(c) % 2 === 0), cenaOkupu = c => dod('M') && c === K(1, 13) ? 5 : sila(c), mnoz = c => czujny(c) ? U.czuj : U.obr;
const mocP = (s, c) => sila(c) + (c === LORD ? (s.zamek - 1) * U.wzrost : 0), prog = (s, c) => Math.max(1, Math.ceil(mnoz(c) * mocP(s, c)) + (U.rowno ? 0 : 1) - s.obr);

// najtańszy podzbiór ręki o sumie >= cel; zost: ile kart ma zostać
function zbior(R, cel, zost, atk) {
  const n = R.length; let naj = null, kn = 1e9;
  for (let m = 1; m < 1 << n; m++) { let w = 0, k = 0, koszt = 0; for (let i = 0; i < n; i++) if (m >> i & 1) { const x = atk(R[i]); if (!x) { k = 99; break; } w += x; k++; koszt += atk(R[i]) + blok(R[i]) * .5 + .5; } if (k > n - zost || w < cel || koszt >= kn) continue; kn = koszt; naj = m; }
  return naj === null ? null : R.filter((_, i) => naj >> i & 1);
}
const blokS = s => c => dod('N') && walka(c) && s.damy.includes(K(kol(c), 12)) ? walka(c) + U.wzm : blok(c) + (kol(c) === 3 && walka(c) ? wz(s, 3) : 0);
function obrona(s, p, ile) { // ile: 'cala' | 'zadna' | 'dobra' (rana warta ok. 4 punktów walki)
  if (ile === 'zadna') return []; const R = s.reka, n = R.length, blok = blokS(s); let naj = [], kn = 1e9;
  for (let m = 0; m < 1 << n; m++) { let w = 0, k2 = 0, zle = false; for (let i = 0; i < n; i++) if (m >> i & 1) { const x = blok(R[i]); if (!x) { zle = true; break; } w += x; k2 += dod('K') ? atk(R[i]) + .5 * x : x; } if (zle) continue; const r = Math.max(0, p - w), koszt = (ile === 'cala' ? 50 : r >= s.zyc ? 50 : 4) * r + k2; if (koszt < kn) { kn = koszt; naj = m; } }
  return R.filter((_, i) => naj >> i & 1);
}
const oporne = (s, p, ile) => { const O = obrona(s, p, ile), w = O.reduce((a, c) => a + blokS(s)(c), 0); O.forEach(c => odrzuc(s, c)); rana(s, p - w, 'potwory'); return w >= p ? O.reduce((a, c) => a + (kol(c) === 3 ? walka(c) + wz(s, 3) : 0), 0) : -1; };

function wejdz(s, i) {
  s.poz = i; s.martwy = false; s.atak = false; s.obr = 0; if (s.pierw < 0) s.pierw = i;
  if (s.st[i] === 0) { s.st[i] = 1; licz(s, 'odkryte'); }
  if (dod('W')) for (const j of SAS[i]) if (!s.st[j]) s.st[j] = 1;
  if (s.st[i] === 1 && czujny(s.P[i]) && potwor(s.P[i])) { licz(s, 'zryw'); s.atak = true; const b = oporne(s, mocP(s, s.P[i]), 'dobra'); if (b > 0) s.obr += b; }
  const c = s.P[i]; if (s.st[i] !== 1 || ran(c) !== 11) return;
  s.st[i] = 2; licz(s, 'walet'); const k = kol(c);
  if (k === 2) s.zyc = Math.min(U.zycie, s.zyc + 1);
  else if (k === 3) { const t = s.reka.filter(x => walka(x) && walka(x) < 3)[0]; if (t !== undefined && s.zyc < 5) usun(s, t); else rana(s, 1, 'walet'); }
  else { let strzal = k === 0; for (const j of SAS[i]) if (s.st[j] === 0) { s.st[j] = 1; if (strzal && potwor(s.P[j])) { strzal = false; oporne(s, mocP(s, s.P[j]), 'dobra'); } } }
}
// dwie kandydatki do oddania na zawsze: najsłabsza w walce i najmniej warta punktów
function oddawane(R) { const a = R.slice().sort((x, y) => walka(x) - walka(y) || pkt(x) - pkt(y)), b = R.slice().sort((x, y) => pkt(x) * 3 + walka(x) - pkt(y) * 3 - walka(y)); return [...new Set([b[0], a[0], b[1]])].filter(x => x !== undefined); }
const ruchowe = R => R.slice().sort((x, y) => atk(x) + blok(x) - atk(y) - blok(y) || walka(x) - walka(y));

function ruchy(s) {
  const L = [], R = s.reka;
  if (R.length) {
    if (s.poz < 0) { const c = ruchowe(R)[0]; let B = BRZEG.filter(i => !(s.st[i] && potwor(s.P[i]))); if (s.st.every(x => !x)) B = [0, 1, 2]; for (const i of B) L.push({ a: 'wejdz', i, c }); }
    else {
      const c = s.P[s.poz], z = zywy(s);
      if (z) { const at = x => dod('N') && walka(x) && s.damy.includes(K(kol(x), 12)) ? walka(x) + U.wzm : atk(x, c === LORD) + (walka(x) && (kol(x) === 0 || (c === LORD && kol(x) === 1)) ? wz(s, kol(x)) : 0); if (dod('O') && c !== LORD && !bez('O')) { const A = zbior(R, cenaOkupu(c), 0, x => walka(x) && (kol(x) === 1 || (dod('N') && s.damy.includes(K(kol(x), 12)))) ? walka(x) + wz(s, kol(x)) : 0); if (A) L.push({ a: 'okup', A }); }
        const A = zbior(R, prog(s, c), 1, at) || (c === LORD ? null : zbior(R, prog(s, c), 0, at)); if (A) L.push({ a: 'bij', A }); else if (dod('R')) { const B = R.filter(x => at(x) > blok(x)); if (B.length && B.length < R.length) L.push({ a: 'ran', A: B, w: B.reduce((a, x) => a + at(x), 0) }); if (B.length > 1) { const m = B.reduce((a, x) => at(x) > at(a) ? x : a); L.push({ a: 'ran', A: [m], w: at(m) }); } }
        if (!dod('T') && s.damy.includes(QP)) { const B = zbior(R, Math.ceil(prog(s, c) / 2), 1, at); if (B) L.push({ a: 'bij', A: B, q: 1 }); }
        if (s.atak && !bez('U') && !(dod('M') && c === K(3, 13))) { const x = oddawane(R)[0]; for (const i of SAS[s.poz]) if (s.st[i] === 2 || (s.st[i] === 1 && !potwor(s.P[i]))) L.push({ a: 'uciekaj', i, c: x }); if (s.poz === s.pierw) L.push({ a: 'uciekaj', i: -1, c: x }); }
      } else {
        if (s.st[s.poz] === 1 && (c === LORD || (!bez('L') && !(bez('K') && ran(c) === 13) && !(bez('D') && ran(c) === 12) && !([QT, QK, QP].includes(c) && bez(String([QT, QK, 0, QP].indexOf(c) === 3 ? 3 : [QT, QK].indexOf(c) + 1)))))) for (const x of oddawane(R)) L.push({ a: 'lup', c: x });
        const r = ruchowe(R), k = dod('K') && R.find(x => kol(x) === 1 && walka(x)), n = r.find(x => !(kol(x) === 1 && walka(x))); for (const i of SAS[s.poz]) { if (s.gratis) { L.push({ a: 'idz', i, c: -1 }); continue; } if (!dod('K')) { L.push({ a: 'idz', i, c: r[0] }); continue; } if (k) L.push({ a: 'idz', i, c: k }); if (n !== undefined) L.push({ a: 'idz', i, c: n }); }
      }
      if (s.zyc < U.zycie) { if (R.includes(QH)) L.push({ a: 'dama' }); if (!bez('H')) { const H = R.filter(x => !U.lecz || walka(x) >= U.lecz); if (H.length) L.push({ a: 'lecz', c: oddawane(H)[0] }); } }
    }
  }
  if (zywy(s)) for (const o of ['dobra', 'cala', 'zadna']) L.push({ a: 'koniec', o }); else if (R.length < maxReka(s) && s.tal.length + s.odrz.length) L.push({ a: 'koniec', o: 'zadna' });
  return L;
}
function nowy(s) { // następny zamek: wszystko, czego nie masz
  const M = new Set([...s.reka, ...s.tal, ...s.odrz, ...s.damy].filter(c => c !== LORD)), l = (s.los = (Math.imul(s.los, 1103515245) + 12345) & 0x7fffffff, los(s.los)), R = []; for (let c = 0; c < 52; c++) if (!M.has(c) && !(kol(c) === 2 && ran(c) < 11)) R.push(c);
  const t = [...M].filter(c => !s.damy.includes(c)); s.P = tasuj([LORD, ...tasuj(R, l).slice(0, 24)], l); while (s.P.length < 25) s.P.push(-1); s.st = s.P.map(c => c < 0 ? 2 : 0); Object.assign(s, { zamek: s.zamek + 1, poz: -1, pierw: -1, martwy: false, atak: false, obr: 0, gratis: false, reka: [], tal: tasuj(t, l), odrz: [], zyc: Math.min(U.zycie, s.zyc + U.odp) }); dobierz(s); }
function graj(s, m) {
  s.n++; licz(s, m.a);
  if (m.a === 'wejdz' || m.a === 'idz') { if (m.c < 0) s.gratis = false; else { odrzuc(s, m.c); if (dod('K') && kol(m.c) === 1 && walka(m.c)) s.gratis = true; } wejdz(s, m.i); }
  else if (m.a === 'uciekaj') { usun(s, m.c); rana(s, 1, 'ucieczka'); if (m.i < 0) { s.poz = -1; s.pierw = -1; } else wejdz(s, m.i); }
  else if (m.a === 'bij') { if (m.q) { s.damy.splice(s.damy.indexOf(QP), 1); s.usun++; licz(s, 'podwojenie'); } m.A.forEach(c => odrzuc(s, c)); s.martwy = true; }
  else if (m.a === 'ran') { m.A.forEach(c => odrzuc(s, c)); s.obr += m.w; }
  else if (m.a === 'okup') { m.A.forEach(c => odrzuc(s, c)); s.st[s.poz] = 2; }
  else if (m.a === 'lup') { const c = s.P[s.poz]; wez(s, m.c); s.P[s.poz] = m.c; s.st[s.poz] = 2; s.martwy = false; licz(s, 'łup:' + (c === LORD ? 'Władca' : ran(c) === 13 ? 'król' : ran(c) === 12 ? 'dama' : ['trefl', 'karo', '', 'pik'][kol(c)]));
    if ([QT, QK, QP].includes(c)) { if (dod('J') || dod('T')) s.damy = [c]; else s.damy.push(c); } else s.odrz.push(c); if (c === LORD) { if (s.zamek >= ZAMKI) s.koniec = s.wyg = true; else nowy(s); } }
  else if (m.a === 'lecz') { usun(s, m.c); s.zyc = Math.min(U.zycie, s.zyc + U.leczi); } else if (m.a === 'dama') { if (dod('D')) { usun(s, QH); s.zyc = Math.min(U.zycie, s.zyc + 3); } else { odrzuc(s, QH); s.zyc++; } }
  else { if (zywy(s)) { const b = oporne(s, mocP(s, s.P[s.poz]), m.o); s.obr = dod('K') && b >= 0 && !(dod('M') && s.P[s.poz] === K(2, 13)) ? s.obr + b : dod('R') ? s.obr : 0; if (b > 0 && dod('K')) licz(s, 'kontra'); s.atak = true; if (!s.koniec && prog(s, s.P[s.poz]) <= 1 && dod('K')) s.martwy = true; } else if (s.martwy && s.P[s.poz] === LORD) { s.martwy = false; s.atak = true; s.obr = 0; } s.gratis = false; if (!s.koniec) dobierz(s); }
  if (!s.koniec && !ruchy(s).length) { s.koniec = true; s.prz = 'brak kart'; }
  if (s.n > 600 * ZAMKI && !s.koniec) { s.koniec = true; s.prz = 'bez końca'; }
}
// prosta reguła: zabij, zabierz, dobierz, idź do najbliższego nieznanego; do Władcy na końcu
function najblizsze(s, cel) { // pierwszy krok najkrótszej drogi omijającej żywe potwory
  const S = Array(25).fill(-1), Q = []; for (const i of SAS[s.poz]) { S[i] = i; Q.push(i); } for (let q = 0; q < Q.length; q++) { const i = Q[q]; if (cel(i)) return S[i]; if (s.st[i] === 1 && potwor(s.P[i])) continue; if (s.st[i] === 0) continue; for (const j of SAS[i]) if (S[j] < 0 && j !== s.poz) { S[j] = S[i]; Q.push(j); } } return -1; }
const trwale = c => dod('K') ? (walka(c) ? [1, U.wk, 0, .8][kol(c)] * walka(c) + (U.styl && kol(c) === { T: 0, K: 1, P: 3 }[U.styl] ? 8 : 0) : ran(c) === 13 ? (dod('Z') ? 3 : 2) : 6) : (bez('P') ? 0 : .5 * pkt(c)) + walka(c);
function prosty(s, L, l) {
  const A = a => L.find(m => m.a === a), c = s.poz >= 0 ? s.P[s.poz] : -1;
  if (zywy(s)) { const b = L.filter(m => m.a === 'bij'); const ok = A('okup'); if (ok && (U.styl === 'K' || !b.length || (ran(c) === 13 ? bez('K') : trwale(c) < 5))) return ok; if (b.length) return b[0]; const rn = L.filter(m => m.a === 'ran'); if (rn.length && (c === LORD || s.obr || s.zyc > 4)) return rn[0]; if (s.atak && c !== LORD && s.zyc > 3 && A('uciekaj') && l() < .4) return A('uciekaj'); if (s.atak && c === LORD && s.zyc > 4 && s.st.some(x => !x) && A('uciekaj') && !bez('S')) return A('uciekaj'); return A('koniec'); }
  if (s.martwy && c === LORD && A('lup')) return A('lup');
  const lup = L.filter(m => m.a === 'lup'); if (lup.length) { const n = lup.reduce((a, b) => trwale(b.c) < trwale(a.c) ? b : a); const ZN = U.styl === 'P' ? { [QP]: 3, [QT]: 2, [QK]: 1 } : U.styl === 'K' ? { [QK]: 3, [QT]: 2, [QP]: 1 } : { [QT]: 3, [QP]: 2, [QK]: 1 }; if ((dod('J') || dod('T')) && ZN[c] ? !s.damy.length || ZN[c] > ZN[s.damy[0]] : ran(c) === 12 || trwale(c) > trwale(n.c)) return n; }
  if (A('dama') && (!dod('D') || s.zyc <= U.zycie - 3)) return A('dama'); if (s.zyc <= 3 && A('lecz') && walka(A('lecz').c) < 5) return A('lecz');
  if (A('koniec')) return A('koniec'); if (s.poz < 0) return L[l() * L.length | 0];
  const slaba = Math.min(...[...s.reka, ...s.tal, ...s.odrz].map(trwale)), wl = s.P.findIndex((x, i) => x === LORD && s.st[i] === 1), T = [i => s.st[i] === 0, i => s.st[i] === 1 && i !== s.poz && !potwor(s.P[i]) && (ran(s.P[i]) === 11 ? kol(s.P[i]) === 2 && s.zyc < U.zycie : !bez('L') && !(bez('K') && ran(s.P[i]) === 13) && !(bez('D') && ran(s.P[i]) === 12) && trwale(s.P[i]) > slaba + .9), i => s.st[i] === 1 && potwor(s.P[i]) && i !== wl, i => i === wl];
  if (wl >= 0 && (bez('S') || s.zyc <= 3)) T.unshift(T.pop());
  for (const t of T) { const k = najblizsze(s, t); if (k >= 0) { const m = L.filter(m => m.a === 'idz' && m.i === k); if (m.length) return m[0]; } }
  return L[l() * L.length | 0];
}
function losuj(s, l) { const d = kopia(s); tasuj(d.tal, l); const I = []; d.st.forEach((x, i) => { if (!x) I.push(i); }); const C = tasuj(I.map(i => d.P[i]), l); I.forEach((i, j) => { d.P[i] = C[j]; }); d.los = l() * 2 ** 31 | 0; return d; }
const wartosc = s => U.cel === 'pkt' ? (s.wyg ? punkty(s) : 0) : s.wyg ? 100 + .05 * punkty(s) : 10 * (s.zamek - 1) + .02 * s.n / ZAMKI;
function plan(s, L, l, N, info) { // te same tasowania dla wszystkich ruchów; od prostej reguły odchodzi, gdy różnica przekracza błąd
  if (L.length === 1) return L[0]; const baza = L.indexOf(prosty(s, L, l)), W = L.map(() => []); let zywe = L.map((_, i) => i);
  const roz = i => { const D = W[i].map((x, k) => x - W[baza][k]), m = D.reduce((a, b) => a + b, 0) / D.length, v = D.reduce((a, b) => a + (b - m) ** 2, 0) / D.length; return [m, Math.sqrt(v / D.length)]; };
  for (let runda = 0; runda < 3; runda++) {
    for (let k = 0; k < Math.ceil(N / 3); k++) { const d0 = losuj(s, l), z = l() * 2 ** 31 | 0; for (const i of zywe) { const d = kopia(d0), r = los(z); graj(d, L[i]); while (!d.koniec) graj(d, prosty(d, ruchy(d), r)); W[i].push(wartosc(d)); } }
    const R = new Map(zywe.map(i => [i, roz(i)[0]])); zywe.sort((a, b) => R.get(b) - R.get(a)); if (runda < 2) { zywe = zywe.slice(0, Math.max(2, Math.ceil(zywe.length / 2))); if (!zywe.includes(baza)) zywe.push(baza); } }
  const [m, e] = roz(zywe[0]), pewny = zywe[0] !== baza && m > e * 1.2; if (info) info.push([L.length, pewny ? m : 0]); return pewny ? L[zywe[0]] : L[baza]; }
function partia(z, bot, N) {
  const s = rozdaj(los(z * 7919 + 13)), l = los(z * 104729 + 7), info = []; let zgodne = 0, dec = 0, op = 0;
  while (!s.koniec) { const L = ruchy(s), p = prosty(s, L, l), m = bot === 'losowy' ? L[l() * L.length | 0] : bot === 'prosty' ? p : plan(s, L, l, N, info); if (L.length > 1) { dec++; op += L.length; if (m === p) zgodne++; } graj(s, m); }
  const T = [...s.reka, ...s.tal, ...s.odrz];
  return { z, wyg: s.wyg, pkt: s.wyg ? punkty(s) : 0, prz: s.wyg ? 'wygrana' : s.prz, n: s.n, dec, op, zgodne, wyrazne: info.filter(x => x[1] > (U.cel === 'pkt' ? 8 : 5)).length, stat: s.stat, talia: T.length, sred: T.reduce((a, c) => a + walka(c), 0) / (T.length || 1), krol: T.filter(c => ran(c) === 13).length, karo: T.filter(c => kol(c) === 1 && ran(c) < 11).length, odkr: s.st.filter(x => x).length, zamek: s.zamek, T: [0, 1, 3].map(k => T.filter(c => kol(c) === k && walka(c) > 6).length) };
}
if (!isMainThread && workerData?.crawler) { const { Z, bot, N } = workerData; parentPort.postMessage(Z.map(z => partia(z, bot, N))); }
else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , n = 200, bot = 'prosty', N = 60, ziarno = 1, W = 6] = process.argv, t0 = Date.now(), Z = [...Array(+n).keys()].map(i => i + +ziarno);
  const G = (await Promise.all([...Array(+W).keys()].map(w => new Promise((ok, zle) => { const x = new Worker(fileURLToPath(import.meta.url), { workerData: { crawler: 1, Z: Z.filter((_, i) => i % W === w), bot, N: +N } }); x.on('message', ok); x.on('error', zle); })))).flat().sort((a, b) => a.z - b.z);
  const sr = f => G.reduce((a, g) => a + f(g), 0) / G.length, w = sr(g => +g.wyg), V = G.filter(g => g.wyg), P = V.map(g => g.pkt).sort((a, b) => a - b), q = x => P[P.length * x | 0];
  const opis = Object.entries(process.env).filter(([k]) => ['CEL', 'BEZ', 'ZYCIE', 'RANY', 'OBR', 'ROWNO', 'DOD', 'POZA', 'ZAMKI', 'WZROST', 'ODP', 'STYL', 'LECZ', 'LECZI', 'CZUJ', 'WK', 'WZM'].includes(k)).map(x => x.join('=')).join(' ');
  console.log(`${bot}${bot === 'plan' ? ' ' + N : ''} ${opis}: wygrane ${(100 * w).toFixed(1)}% ±${(196 * Math.sqrt(w * (1 - w) / G.length)).toFixed(1)}, punkty w wygranych śr. ${(P.reduce((a, b) => a + b, 0) / P.length || 0).toFixed(0)} (10/50/90%: ${q(.1)}/${q(.5)}/${q(.9)}), średnio z przegranymi ${sr(g => g.pkt).toFixed(0)}; ${G.length} partii, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  if (process.env.WIECEJ) { const prz = {}; G.forEach(g => prz[g.prz] = (prz[g.prz] || 0) + 1); console.log('  koniec:', prz); const S = {}; G.forEach(g => Object.entries(g.stat).forEach(([k, v]) => S[k] = (S[k] || 0) + v / G.length)); console.log('  na partię:', Object.fromEntries(Object.entries(S).map(([k, v]) => [k, +v.toFixed(2)])));
    console.log(`  kroków ${sr(g => g.n).toFixed(0)}, decyzji ${sr(g => g.dec).toFixed(0)}, opcji ${(sr(g => g.op) / sr(g => g.dec)).toFixed(1)}, zgodnych z prostą regułą ${(100 * sr(g => g.zgodne) / sr(g => g.dec)).toFixed(0)}%, wyraźnych ${sr(g => g.wyrazne).toFixed(1)}; odkrytych ${sr(g => g.odkr).toFixed(1)}/25; talia na końcu ${sr(g => g.talia).toFixed(1)} kart, śr. siła ${sr(g => g.sred).toFixed(2)}`);
    const roz = f => { const H = {}; V.forEach(g => H[f(g)] = (H[f(g)] || 0) + 1); return H; }; console.log('  w wygranych: królów w talii', roz(g => g.krol), 'kar', roz(g => g.karo)); }
  if (process.env.PLIK) (await import('node:fs')).writeFileSync(process.env.PLIK, JSON.stringify(G));
}
