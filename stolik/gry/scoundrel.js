// Scoundrel (solo): loch pokojami po cztery karty; broń, mikstury, potwory; plecak (zmiana). Zasady: gry/wybrane/solo-scoundrel.txt, sim/ratunek.js (scoundrel).
import { S, R, talia, karta, kart, usun } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const TALIA = [...talia(2, 14, [0, 3]), ...talia(2, 10, [1, 2])], POT = k => S(k) === 0 || S(k) === 3, BRON = k => S(k) === 1, MIKS = k => S(k) === 2;
const doWziecia = s => s.talia.length ? 3 : 4; // ostatni pokój: wszystkie karty
const moznaBron = (s, k) => s.w !== null && (s.last === 0 || R(k) <= s.last);
function wypij(s, k) { if (!s.miksUzyta) { s.zycie = Math.min(20, s.zycie + R(k)); s.miksUzyta = true; } s.ostM = k; }
function zaloz(s, k) { if (s.w !== null) s.odrz.push(s.w, ...s.naBroni); s.w = k; s.last = 0; s.naBroni = []; }
function pokoj(s) { while (s.pokoj.length < 4 && s.talia.length) { s.pokoj.push(s.talia.shift()); s.dol = Math.min(s.dol, s.talia.length); } s.wziete = 0; s.miksUzyta = false; s.plecakUzyty = false; s.pauza++;
  if (!s.pokoj.length) { s.koniec = true; s.wygrana = true; } }
// plecak: ile miejsc; przy jednym ruch „zplecaka” jak dawniej (zapisane partie), przy dwóch wskazuje kartę
const POJ = s => s.o.plecak === '2' ? 2 : s.o.plecak === 'tak' ? 1 : 0, zPl = (pl, k) => pl > 1 ? { k, a: 'z' } : 'zplecaka';
const G = {
  dwaKolory: () => true, id: 'scoundrel', nazwa: 'Scoundrel', krotko: 'Solo: loch pokojami po cztery karty, broń się tępi, życie 20', plik: 'wybrane/solo-scoundrel.txt',
  wersja: 'pełne zasady; domyślnie z plecakiem (zmiana).',
  opcje: [{ id: 'plecak', nazwa: 'Plecak', lista: [['tak', 'z plecakiem (zmiana: mniej losu)'], ['2', 'plecak na 2 karty (więcej planowania)'], ['nie', 'bez plecaka (oryginał, dużo losu)']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const s = { n: 1, o: m.o, talia: tasuj(TALIA.slice(), l), pokoj: [], odrz: [], zycie: 20, w: null, last: 0, naBroni: [], plecak: [], pominiety: false, dol: 0, ostM: null, ost: null, tura: 0, pauza: 0, koniec: false, wygrana: false }; pokoj(s); return s; },
  ruchy(s) { if (s.koniec) return []; const L = [], pl = POJ(s);
    if (!s.wziete && !s.pominiety && s.talia.length) L.push('pomin');
    if (!s.plecakUzyty) for (const k of s.plecak) L.push(zPl(pl, k));
    for (const k of s.pokoj) { if (POT(k)) { L.push({ k, a: 'r' }); if (moznaBron(s, k)) L.push({ k, a: 'b' }); } else { L.push({ k, a: 'u' }); if (s.plecak.length < pl) L.push({ k, a: 'p' }); } }
    return L; },
  graj(s, x) {
    if (x === 'pomin') { s.talia.push(...s.pokoj); s.dol = s.pokoj.length; s.pokoj = []; s.pominiety = true; s.ost = 'pominięty pokój'; pokoj(s); return; }
    if (x === 'zplecaka' || x.a === 'z') { const k = x === 'zplecaka' ? s.plecak[0] : x.k; usun(s.plecak, k); s.plecakUzyty = true; if (BRON(k)) zaloz(s, k); else { wypij(s, k); s.odrz.push(k); } s.ost = `z plecaka ${karta(k)}`; return; }
    const k = x.k; usun(s.pokoj, k); s.wziete++; s.ost = G.etykieta(s, x);
    if (x.a === 'p') s.plecak.push(k); else if (x.a === 'u') { if (BRON(k)) zaloz(s, k); else { wypij(s, k); s.odrz.push(k); } }
    else if (x.a === 'r') { s.zycie -= R(k); s.odrz.push(k); } else { s.zycie -= Math.max(0, R(k) - R(s.w)); s.last = R(k); s.naBroni.push(k); }
    if (!(x.a === 'u' && MIKS(k))) s.ostM = null; // wypita mikstura jako ostatnia karta liczy się do wyniku przy 20
    if (s.zycie <= 0) { s.koniec = true; return; }
    if (s.wziete >= doWziecia(s) || !s.pokoj.length) { s.pominiety = false; pokoj(s); } },
  punkty: s => s.wygrana ? s.zycie + (s.zycie === 20 && s.ostM !== null ? R(s.ostM) : 0) : 0,
  wynik(s) { return { punkty: [G.punkty(s)], opis: s.wygrana ? `<strong>Wygrana: ${G.punkty(s)} pkt</strong>` : `<strong>Przegrana</strong>: w lochu zostało ${kart(s.talia.length + s.pokoj.length)}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] > 0 ? `Wygrana, ${m.punkty[0]} pkt` : 'Przegrana' } : null,
  losuj(s, kto, l) { const d = kopia(s), k = d.talia.length - d.dol; d.talia = [...tasuj(d.talia.slice(0, k), l), ...d.talia.slice(k)]; return d; },
  ocena: s => [s.wygrana ? 50 + G.punkty(s) : s.koniec ? -(s.talia.length + s.pokoj.length) : 0],
  // jak prosty gracz z symulatora: każdy ruch oceniony najlepszym zakończeniem pokoju; pokój pomija, gdy grozi dużo obrażeń
  szybki(s, L, l) { const v0 = wart(s); let b = null, bv = -1e9; for (const x of L) { if (x === 'pomin') continue; const v = poKoniec(s, x) + l() * .5; if (v > bv) { bv = v; b = x; } }
    if (L.includes('pomin') && bv < v0 - 12 && s.pokoj.filter(POT).reduce((a, k) => a + R(k), 0) > 18) return 'pomin'; return b || L[0]; },
  kandydaci: (s, L) => L.length <= 6 ? L : L.map(x => [x === 'pomin' ? 1e9 : poKoniec(s, x), x]).sort((a, b) => b[0] - a[0]).slice(0, 6).map(x => x[1]),
  tokeny: (s, x) => typeof x === 'string' || x.a === 'z' ? null : x.a === 'b' || x.a === 'p' ? ['k' + x.k, x.a === 'b' ? 'bron' : 'plecak'] : ['k' + x.k],
  etykieta: (s, x) => x === 'pomin' ? 'Pomiń pokój' : x === 'zplecaka' || x.a === 'z' ? `Użyj z plecaka: ${karta(x === 'zplecaka' ? s.plecak[0] : x.k)}` : x.a === 'p' ? `${karta(x.k)} do plecaka` : x.a === 'b' ? `${karta(x.k)} bronią` : x.a === 'r' ? `${karta(x.k)} gołymi rękami` : BRON(x.k) ? `weź broń ${karta(x.k)}` : `wypij ${karta(x.k)}`,
  potwierdz: (s, x) => G.etykieta(s, x).replace(/^./, c => c.toUpperCase()), opis: (s, x) => G.etykieta(s, x),
  etap: s => s.talia.length ? 'loch' : 'ostatni pokój', bezPunktow: true, bezDziennika: true, jednostka: 'punkty (życie na koniec)', tytul: () => 'Scoundrel', testM: 8,
  widok(s, ja, U) {
    const br = s.w === null ? 'brak' : `${karta(s.w)}${s.naBroni.length ? ` (zabite: ${s.naBroni.map(karta).join(' ')}; następny najwyżej ${s.last})` : ''}`;
    return { info: [`życie <b>${s.zycie}</b>`, `w lochu <b>${s.talia.length}</b>`, `wzięte ${s.wziete}/${doWziecia(s)}`],
      srodek: `<div class="opis">pokój</div><div class="karty">${s.pokoj.map(k => U.kz(k)).join('')}</div><div class="opis">${s.ost ? 'ostatnio: ' + s.ost : ''}</div>`,
      reka: `<div class="opis">broń: ${br}</div>${POJ(s) ? `<div class="opis">plecak${POJ(s) > 1 ? ` (${POJ(s)} miejsca)` : ''}: ${s.plecak.length ? s.plecak.map(karta).join(' ') : 'pusty'}</div>` : ''}<div class="karty">${U.gram ? (s.w !== null ? U.cel('bron', 'Bronią', 'kosz') : '') + (s.plecak.length < POJ(s) ? U.cel('plecak', 'Do plecaka', 'kosz') : '') : ''}</div>`,
      pytanie: s.koniec ? '' : `Weź kartę z pokoju (${doWziecia(s) - s.wziete} jeszcze). Potwór: klik = gołymi rękami, z „Bronią” = bronią.` };
  },
  wyjasnij: s => ['Trefle i piki to potwory (A = 14), karo 2-10 broń, kier 2-10 mikstury. Życie 20.', 'Pokój: cztery karty; bierzesz trzy po kolei, czwarta zostaje. Pokój wolno pominąć (na spód lochu), ale nie dwa razy z rzędu.', 'Broń: zakładasz, stara odpada. Mikstura: + wartość do 20, tylko jedna działa w pokoju.', 'Potwór gołymi rękami: tracisz jego wartość. Bronią: tracisz różnicę, a następny potwór na tej broni musi być równy albo niższy od ostatniego.', ...(s && POJ(s) ? [`<b>Plecak</b>${POJ(s) > 1 ? ` na ${POJ(s)} karty` : ''}: broń albo miksturę możesz schować zamiast użyć (liczy się do trzech). Wyjmujesz jedną raz na pokój, nie liczy się do trzech.`] : []), 'Przejdziesz loch: wynik = życie (przy 20 plus ostatnia mikstura).'],
  karty: s => [...s.talia, ...s.pokoj, ...s.odrz, ...(s.w === null ? [] : [s.w]), ...s.naBroni, ...s.plecak], talia: TALIA,
};
const wart = s => s.zycie <= 0 ? -1000 : s.zycie + .9 * (s.w === null ? 0 : Math.min(R(s.w), s.last ? s.last - 1 : 14)) + s.plecak.reduce((a, k) => a + (BRON(k) ? .5 : .6) * R(k), 0);
function poKoniec(s, x) { const d = kopia(s), pz = d.pauza; G.graj(d, x); if (d.koniec || d.pauza !== pz) return d.koniec && d.wygrana ? 1000 + d.zycie : wart(d); let b = -1e9; for (const y of G.ruchy(d)) if (y !== 'pomin') b = Math.max(b, poKoniec(d, y)); return b; }
// mocny gracz (jak sim/ratunek.js): każde zakończenie pokoju (i pominięcie) sprawdza M rozgrywkami chciwego gracza do końca lochu
const ZYC = 20;
function konce(st, take, pl, out, pierwszy) { // st: {z,w,last,room,bag,mu,bu,done}
  if (st.z <= 0 || st.done >= take || !st.room.length) { out.push([st, pierwszy]); return; }
  const dalej = (t, x) => konce(t, take, pl, out, pierwszy || x);
  if (!st.bu) for (const k of st.bag) { const t = { ...st, bag: st.bag.filter(c => c !== k), bu: true }; if (BRON(k)) { t.w = R(k); t.last = 0; } else if (!t.mu) { t.z = Math.min(ZYC, t.z + R(k)); t.mu = true; } dalej(t, zPl(pl, k)); }
  for (const k of st.room) { const room = st.room.filter(c => c !== k), b = { ...st, room, done: st.done + 1 };
    if (POT(k)) { dalej({ ...b, z: b.z - R(k) }, { k, a: 'r' }); if (st.w && (!st.last || R(k) <= st.last)) dalej({ ...b, z: b.z - Math.max(0, R(k) - st.w), last: R(k) }, { k, a: 'b' }); }
    else { dalej(BRON(k) ? { ...b, w: R(k), last: 0 } : b.mu ? b : { ...b, z: Math.min(ZYC, b.z + R(k)), mu: true }, { k, a: 'u' }); if (st.bag.length < pl) dalej({ ...b, bag: [...st.bag, k] }, { k, a: 'p' }); } } }
const ocen = e => e.z <= 0 ? -1000 : e.z + .9 * (e.w ? Math.min(e.w, e.last ? e.last - 1 : 14) : 0) + e.bag.reduce((a, k) => a + (BRON(k) ? .5 : .6) * R(k), 0);
const nowyPokoj = e => { while (e.room.length < 4 && e.t.length) e.room.push(e.t.shift()); e.done = 0; e.mu = false; e.bu = false; };
function chciwy(e, pl) { // jedna decyzja pokoju; zwraca nowy stan z nowym pokojem
  const out = []; konce(e, e.t.length ? 3 : e.room.length, pl, out, null); let b = out[0][0], bv = -1e9; for (const [x] of out) { const v = ocen(x); if (v > bv) { bv = v; b = x; } }
  if (!e.skip && e.t.length && bv < ocen(e) - 12 && e.room.filter(POT).reduce((a, k) => a + R(k), 0) > 18) { const t = { ...e, t: [...e.t, ...e.room], room: [], skip: true }; nowyPokoj(t); return t; }
  b = { ...b, t: b.t.slice(), room: b.room.slice(), skip: false }; nowyPokoj(b); return b; }
function graj1(e, pl) { for (let i = 0; i < 80; i++) { if (e.z <= 0) return -(e.t.length + e.room.length); if (!e.room.length && !e.t.length) return 50 + e.z; e = chciwy(e, pl); } return 0; }
function rada(s, M = 8, K = 6) {
  const L = G.ruchy(s); if (L.length <= 1) return L[0]; const pl = POJ(s), take = doWziecia(s);
  const st = { z: s.zycie, w: s.w === null ? 0 : R(s.w), last: s.last, room: s.pokoj.slice(), bag: s.plecak.slice(), mu: s.miksUzyta, bu: s.plecakUzyty, done: s.wziete, skip: s.pominiety, t: s.talia.slice(), dol: s.dol };
  const out = []; konce(st, take, pl, out, null); const zn = new Map();
  for (const [e, x] of out) { const kl = [e.z, e.w, e.last, e.bag.slice().sort().join(), e.room.slice().sort().join()].join('|'), v = ocen(e); if (!zn.has(kl) || zn.get(kl)[2] < v) zn.set(kl, [e, x, v]); }
  let kand = [...zn.values()].sort((a, b) => b[2] - a[2]).slice(0, K); if (L.includes('pomin')) kand.push([{ ...st, t: [...st.t, ...st.room], room: [], dol: st.room.length, skip: true }, 'pomin', 0]);
  if (kand.length === 1) return kand[0][1];
  let ziarno = (s.talia.length * 131 + s.zycie * 17 + s.wziete * 7 + s.pokoj.reduce((a, k) => a * 31 + k, 1)) >>> 0; const los = () => (ziarno = (ziarno * 1664525 + 1013904223) >>> 0) / 4294967296;
  let best = kand[0][1], bv = -1e9;
  for (const [e, x] of kand) { let sum = 0;
    for (let m = 0; m < M; m++) { const n = e.t.length - Math.min(e.dol, e.t.length), t = { ...e, t: [...tasuj(e.t.slice(0, n), los), ...e.t.slice(n)], room: e.room.slice() };
      if (t.z > 0) { t.skip = x === 'pomin'; nowyPokoj(t); } sum += graj1(t, pl); }
    if (sum > bv) { bv = sum; best = x; } }
  return best; }
G.rada = s => rada(s, 40, 5);
export default G;
