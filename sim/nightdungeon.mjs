// Night Dungeon (Qu1rr3l, 2024), prototyp do pomiarów: oryginał i wersja na lekko. Zasady: _ref/zasady/night-dungeon.txt, pomysł: info/szkice/_crawler.txt, punkt 5
// node sim/nightdungeon.mjs [partii] [bot: losowy|prosty|plan] [symulacji na ruch] [ziarno] [wątków]
// env: PLANSZA=3x3|3x4; LEKKO=litery: W walet zamienia przejścia twojego pola z sąsiednim (zakryte odkrywa), D dama wypuszcza tylko z sąsiedztwa, O odpycha nikt, a królowi można się oprzeć za pęknięcie, K król pęka sąsiednie pole
//   KOLEJKA=3 (z ilu pierwszych krążących wybierasz), START=0 (pęknięć na starcie)
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'; import { fileURLToPath } from 'node:url';
import { los, tasuj } from '../stolik/wspolne/los.js';
const E = (k, d) => process.env[k] !== undefined ? process.env[k] : d;
const DUZA = E('PLANSZA', '3x3') === '3x4', LEK = E('LEKKO', ''), KOL = +E('KOLEJKA', 3), START = +E('START', 0), lek = x => LEK.includes(x);
const W = 3, H = DUZA ? 4 : 3, N = W * H; // kolumny x wiersze dla 3x4: 4 kolumny, 3 wiersze
const KOLUMN = DUZA ? 4 : 3, WIERSZY = 3;
// kierunek: 0 góra, 1 prawo, 2 dół, 3 lewo; plansza zawija się
const obok = (i, d) => { const y = i / KOLUMN | 0, x = i % KOLUMN; return ((y + [-1, 0, 1, 0][d] + WIERSZY) % WIERSZY) * KOLUMN + (x + [0, 1, 0, -1][d] + KOLUMN) % KOLUMN; };
const SAS = [...Array(N).keys()].map(i => [...new Set([0, 1, 2, 3].map(d => obok(i, d)))]);
// pole: [kolor, liczba]; przejście: [kolor, liczba], liczba 10 = wszystkie pola koloru
function rozdaj(l) {
  const pola = Array(N), P = [], KL = DUZA ? [0, 1, 2, 3] : [0, 1, 2], lic = DUZA ? [2, 3, 4, 5, 6, 7, 8, 9] : [2, 3, 4, 5, 6, 7];
  const asy = DUZA ? [0, 2, 9, 11] : [0, 5, 7]; asy.forEach((m, i) => { pola[m] = [KL[i], 1]; });
  const reszta = []; lic.forEach((n, i) => { const g = i >> 1; reszta.push([KL[g], n]); P.push([KL[(g + 1) % KL.length], n]); }); KL.forEach(k => P.push([k, 10]));
  tasuj(reszta, l); for (let i = 0; i < N; i++) if (!pola[i]) pola[i] = reszta.pop();
  let F = KL.flatMap(() => ['J', 'Q', 'K']); const kr = DUZA ? ['K', 'K', 'Q', 'J'] : ['K', 'Q', 'J']; for (const x of kr) F.splice(F.indexOf(x), 1); tasuj(F, l);
  const s = { pola, prz: tasuj(P, l), odk: Array(N).fill(false), kos: pola.map(p => p[1] === 1 ? '' : F.pop()), kr: tasuj(kr, l), pek: Array(N).fill(false), poz: -1, faza: 'start', nowy: false, koniec: false, wyg: false, tura: 0, stat: {}, prze: '' };
  for (let i = 0; i < START; i++) s.pek[l() * N | 0] = true; return s;
}
const kopia = s => ({ ...s, prz: s.prz.slice(), odk: s.odk.slice(), kos: s.kos.slice(), kr: s.kr.slice(), pek: s.pek.slice(), stat: null });
const licz = (s, k) => { if (s.stat) s.stat[k] = (s.stat[k] || 0) + 1; };
const polaczone = s => { const [k, n] = s.prz[s.poz], A = n === 10 ? s.pola.flatMap((p, i) => p[0] === k ? [i] : []) : [s.pola.findIndex(p => p[1] === n), obok(s.poz, k)]; return [...new Set(A)].filter(i => i !== s.poz); };
const sila = (s, i) => s.kos[i] === 'K' ? 1 : s.kos[i] === 'J' && !lek('O') ? -1 : 0;
function ruchy(s) {
  const L = [], f = s.faza;
  if (f === 'start') return s.pola.flatMap((p, i) => p[1] === 1 ? [{ a: 'start', i }] : []);
  if (f === 'ruch') { const A = polaczone(s), m = Math.max(...A.map(i => sila(s, i))); for (const i of A) if (sila(s, i) === m) L.push({ a: 'idz', i }); else if (lek('O')) L.push({ a: 'opor', i }); return L; }
  if (f === 'wstaw') return [...new Set(s.kr.slice(0, KOL))].map(x => ({ a: 'wstaw', k: s.kr.indexOf(x) }));
  if (f === 'J') { if (lek('W')) return SAS[s.poz].map(i => ({ a: 'zamien', i: s.poz, j: i })); for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (i !== s.poz && j !== s.poz) L.push({ a: 'zamien', i, j }); return L; }
  if (f === 'Q') return (lek('D') ? SAS[s.poz] : [...Array(N).keys()]).filter(i => i !== s.poz && s.kos[i]).map(i => ({ a: 'wypusc', i }));
  if (f === 'K' || f === 'pek') { let A = f === 'K' && lek('K') ? SAS[s.poz].filter(i => !s.pek[i]) : []; if (!A.length) A = [...Array(N).keys()].filter(i => !s.pek[i]); return A.map(i => ({ a: 'pek', i })); }
  if (f === 'zostaw') return [{ a: 'zostaw' }, { a: 'puszcza' }];
}
function peknij(s, i) { s.pek[i] = true; if (s.pek.every(x => x)) { s.koniec = true; s.wyg = !s.kr.length && s.odk.every(x => x); s.prze = s.wyg ? '' : s.kr.length ? 'krążą' : 'nieodkryte'; } }
function krzyk(s) { s.faza = s.kos[s.poz]; licz(s, 'krzyk ' + s.faza); if (!ruchy(s).length) poKrzyku(s); }
function poKrzyku(s) { if (s.koniec) return; if (!s.nowy) { s.faza = 'zostaw'; return; } koniecTury(s); }
function koniecTury(s) { if (s.pek[s.poz]) { s.faza = 'pek'; s.pekT = true; } else nast(s); }
function nast(s) { s.tura++; s.faza = 'ruch'; if (!polaczone(s).length) { s.koniec = true; s.prze = 'uwięziony'; } if (s.tura > 200) { s.koniec = true; s.prze = 'bez końca'; } }
function wejdz(s, i) { s.poz = i; s.odk[i] = true; if (s.kos[i]) { s.nowy = false; krzyk(s); } else if (s.kr.length) { s.nowy = true; s.faza = 'wstaw'; } else koniecTury(s); }
function graj(s, m) {
  if (m.a === 'start' || m.a === 'idz') wejdz(s, m.i);
  else if (m.a === 'opor') { licz(s, 'opór'); const w = s.pek.findIndex(x => !x); peknij(s, s.pek[m.i] ? w : m.i); if (!s.koniec) wejdz(s, m.i); }
  else if (m.a === 'wstaw') { s.kos[s.poz] = s.kr.splice(m.k, 1)[0]; krzyk(s); }
  else if (m.a === 'zamien') { [s.prz[m.i], s.prz[m.j]] = [s.prz[m.j], s.prz[m.i]]; [s.odk[m.i], s.odk[m.j]] = [s.odk[m.j], s.odk[m.i]]; s.odk[s.poz] = true; poKrzyku(s); }
  else if (m.a === 'wypusc') { s.kr.push(s.kos[m.i]); s.kos[m.i] = ''; poKrzyku(s); }
  else if (m.a === 'pek') { const k = s.faza === 'pek'; peknij(s, m.i); if (!s.koniec) { if (k) nast(s); else poKrzyku(s); } }
  else { if (m.a === 'puszcza') { s.kr.push(s.kos[s.poz]); s.kos[s.poz] = ''; licz(s, 'wypuszcza sam'); } koniecTury(s); }
}
// prosta reguła: ocena stanu po ruchu (nieodkryte, krążące, pęknięcia ponad potrzebę, liczba wyjść)
function ocena(s) { if (s.koniec) return s.wyg ? 1000 : -1000; const nie = s.odk.filter(x => !x).length, zost = s.pek.filter(x => !x).length, kr = s.kr.length, brak = nie + kr; return -4 * nie - 3 * kr - (zost <= brak ? 3 * (brak - zost + 1) : 0) + (brak === 0 ? 5 * (N - zost) : 0); }
function prosty(s, L, l) { if (L.length === 1) return L[0]; let n = -1e9, B = []; for (const m of L) { const d = kopia(s); graj(d, m); let o = ocena(d); if (m.a === 'idz' || m.a === 'opor') o += s.odk[m.i] ? 0 : 1; if (o > n + 1e-9) { n = o; B = [m]; } else if (o > n - 1e-9) B.push(m); } return B[l() * B.length | 0]; }
function losuj(s, l) { const d = kopia(s), I = [...Array(N).keys()].filter(i => !d.odk[i]), C = tasuj(I.map(i => d.prz[i]), l); I.forEach((i, j) => { d.prz[i] = C[j]; }); return d; }
function plan(s, L, l, ile, info) {
  if (L.length === 1) return L[0]; const S = L.map(() => 0); let Z = L.map((_, i) => i), n = 0;
  for (let r = 0; r < 3; r++) { for (let k = 0; k < ile / 3; k++) { const d0 = losuj(s, l), z = l() * 2 ** 31 | 0; n++; for (const i of Z) { const d = kopia(d0), q = los(z); graj(d, L[i]); while (!d.koniec) { const M = ruchy(d); graj(d, q() < .1 ? M[q() * M.length | 0] : prosty(d, M, q)); } S[i] += d.wyg ? 12 : -d.kr.length - d.odk.filter(x => !x).length; } } Z.sort((a, b) => S[b] - S[a]); if (r < 2) Z = Z.slice(0, Math.max(2, Math.ceil(Z.length / 2))); }
  return L[Z[0]];
}
function partia(z, bot, ile) {
  const s = rozdaj(los(z * 7919 + 13)), l = los(z * 104729 + 7); let dec = 0, op = 0, wym = 0, ruchow = 0, opr = 0;
  while (!s.koniec) { const L = ruchy(s); if (s.faza === 'ruch') { ruchow++; opr += L.length; if (L.length === 1) wym++; } if (L.length > 1) { dec++; op += L.length; } graj(s, bot === 'losowy' ? L[l() * L.length | 0] : bot === 'prosty' ? prosty(s, L, l) : plan(s, L, l, ile)); }
  return { z, wyg: s.wyg, prze: s.wyg ? 'wygrana' : s.prze, tura: s.tura, dec, op, wym, ruchow, opr, stat: s.stat };
}
if (!isMainThread && workerData?.noc) { const { Z, bot, ile } = workerData; parentPort.postMessage(Z.map(z => partia(z, bot, ile))); }
else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , n = 200, bot = 'prosty', ile = 30, ziarno = 1, WAT = 2] = process.argv, t0 = Date.now(), Z = [...Array(+n).keys()].map(i => i + +ziarno);
  const G = (await Promise.all([...Array(+WAT).keys()].map(w => new Promise((ok, zle) => { const x = new Worker(fileURLToPath(import.meta.url), { workerData: { noc: 1, Z: Z.filter((_, i) => i % WAT === w), bot, ile: +ile } }); x.on('message', ok); x.on('error', zle); })))).flat();
  const sr = f => G.reduce((a, g) => a + f(g), 0) / G.length, w = sr(g => +g.wyg), K = {}, S = {}; G.forEach(g => { K[g.prze] = (K[g.prze] || 0) + 1; Object.entries(g.stat).forEach(([k, v]) => S[k] = (S[k] || 0) + v / G.length); });
  console.log(`${E('PLANSZA', '3x3')} LEKKO=${LEK} START=${START} KOL=${KOL} ${bot}: wygrane ${(100 * w).toFixed(1)}% ±${(196 * Math.sqrt(w * (1 - w) / G.length)).toFixed(1)}; tur ${sr(g => g.tura).toFixed(0)}, decyzji ${sr(g => g.dec).toFixed(0)}, opcji ${(sr(g => g.op) / sr(g => g.dec)).toFixed(1)}; dokąd iść: opcji ${(sr(g => g.opr) / sr(g => g.ruchow)).toFixed(2)}, wymuszone ${(100 * sr(g => g.wym) / sr(g => g.ruchow)).toFixed(0)}%; ${((Date.now() - t0) / 1000).toFixed(0)} s\n   ${JSON.stringify(K)} ${Object.entries(S).map(([k, v]) => k + ' ' + v.toFixed(1)).join(', ')}`);
}
