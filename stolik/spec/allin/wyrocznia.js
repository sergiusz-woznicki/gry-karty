// Miasto Wyroczni (All In: Predictions, koop 1-2 os): kampania siedmiu sezonów wykopalisk. Wykop = karta z ręki w linię zakrytej siatki 6x6 (wzór: gry/optrita.js), jedna karta rodu zatrzymuje wykop.
// Zasady: gry/spec-coop-klimat/coop-klimat-allin-wyrocznia.txt; reguły wykopu, monet i sezonów oraz bot: sim/wyrocznia.js (chal, est, capture, moves). Teksty fabularne: wyrocznia-teksty.js (z pliku zasad).
// Rozdanie = tydzień (sześć wykopów), mecz = kampania (albo jeden sezon). Stan między tygodniami w m: siatka, talia, znaleziska, piasek, monety, pamiątki, ekipa, wyniki sezonów.
import { S, R, K, ZNAK, ranga, karta, kolor, usun, ile_, maxPo } from '../../wspolne/karty.js'; import { tasuj, los as ziarno } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js'; import { SYMBOLE, ikony } from '../talie.js'; import { SEZONY, EPILOG } from './wyrocznia-teksty.js';
const TALIA = [0, 1, 2, 3].flatMap(c => [2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14].map(r => K(c, r))), KLAN = ['drzewo', 'skarabeusz', 'maska', 'zegar'];
const CFG = { 1: { TP: 26, TG: 10, mon: 0 }, 2: { TP: 26, TG: 10, nodiag: 1, mon: 2 }, 3: { TP: 24, TG: 12, W: 5, mon: 2 }, 4: { TP: 24, TG: 17, dunes: 1, mon: 2 }, 5: { TP: 38, TG: 9, tree: 1, mon: 2 }, 6: { TP: 31, TG: 9, mask: 1, mon: 2 }, 7: { TP: 36, TG: 8, proph: 1, mon: 2 } };
const OSOBY = { K: ['Halicka', 'kartografka'], B: ['Hamid', 'brygadzista'], E: ['Lang', 'epigraficzka'], F: ['Brandt', 'fotograf'] }, PAM = ['pieczec', 'lapis', 'zegar', 'kompas', 'nasiona', 'maska'];
const IM = { 1: ['Ty'], 2: ['Ty', 'Bot'] }, OPIS_ROLI = { K: 'podgląd dwóch kart na początku tygodnia', B: 'podkop: jeden wykop w linii z dziurą', E: 'przekład: wykop przegrany o jedną rangę staje się znaleziskiem', F: 'klisza: zawalone mury zamiast przegranej dają znalezisko' };
const LEGENDA = `Karta w siatce: ród i ranga; ${ikony('M')} moneta (po znalezieniu żeton), ${ikony('O')} oko (po znalezieniu odkryj trzy zakryte karty), ${ikony('S')} wydma (tylko sezon 4). Ramka kreskowana: znasz kartę, ale leży zakryta.`;
const LN = []; for (let i = 0; i < 6; i++) { const r = [], c = []; for (let j = 0; j < 6; j++) { r.push(i * 6 + j); c.push(j * 6 + i); } LN.push(r, r.slice().reverse(), c, c.slice().reverse()); }
const LNAZWA = l => `${l % 4 < 2 ? 'rząd' : 'kolumna'} ${(l >> 2) + 1} ${['od lewej', 'od prawej', 'od góry', 'od dołu'][l % 4]}`, POZ = q => `rząd ${Math.floor(q / 6) + 1}, kolumna ${q % 6 + 1}`;
const has = (c, y) => (SYMBOLE[S(c)][R(c)] || '').includes(y), L = (s, t) => { s.zd.push(t); };
const znane = g => g.up || g.kn, ukryta = g => g && !g.up && !g.kn, pelna = (s, l) => LN[l].every(p => s.g[p]), jakas = (s, l) => LN[l].some(p => s.g[p]);
const maUm = (s, r, p) => !!(s.ab[r] && s.ekipa.includes(r) && (s.n === 1 || s.wl[r] === p)), podkop = (s, p) => maUm(s, 'B', p) || s.pam.kompas === 1, ratRang = (s, p) => maUm(s, 'E', p) ? 1 : 0;
const nieznane = s => [...s.deck, ...s.g.filter(ukryta).map(x => x.c)], ukrytych = s => s.g.filter(ukryta).length;
const imie = (s, p) => s.imiona[p], J = (s, p, ty, on) => p === 0 ? ty : `${imie(s, p)} ${on}`;

// szansa na znalezisko kartą c w linii li (jak sim/wyrocznia.js est): po linii, ukryte z puli nieznanych; p: kopiący (przekład, klisza)
function est(s, c, li, unk, p) {
  const l = LN[li], su = S(c), n = unk.length || 1, rd = ratRang(s, p), us = unk.filter(x => S(x) === su), lo = us.filter(x => R(x) < R(c) || (rd && R(x) > R(c) && R(x) - R(c) <= rd)).length;
  const ud = s.cfg.dunes ? unk.filter(x => S(x) !== su && has(x, 'S')).length : 0, ut = unk.filter(x => S(x) === s.dzK && S(x) !== su).length; let pr = 1, win = 0, seenT = 0, hid = 0;
  for (const q of l) { const g = s.g[q]; if (!g) continue;
    if (znane(g)) { if (S(g.c) === su) return win + pr * (R(c) > R(g.c) || (rd && R(g.c) > R(c) && R(g.c) - R(c) <= rd) ? 1 : 0); if (s.cfg.dunes && has(g.c, 'S')) return win; if (S(g.c) === s.dzK) seenT++; }
    else { const a = us.length / n, d = ud / n; win += pr * a * (us.length ? lo / us.length : 0); pr *= Math.max(0, 1 - a - d); hid++; } }
  if (su === s.dzK) return win + pr;
  const rest = Math.max(1, n - us.length - ud), clear = seenT ? 0 : Math.pow(Math.max(0, 1 - ut / rest), hid); return win + pr * (clear + (1 - clear) * (maUm(s, 'F', p) ? 1 : 0));
}
const sumaSzans = (s, h, p) => { const u = nieznane(s); return h.reduce((a, x) => a + Math.max(0, ...LN.map((_, li) => pelna(s, li) ? est(s, x, li, u, p) : 0)), 0); };

// ---- przebieg tygodnia ----
function pierwszaZakryta(s, l) { return LN[l].find(q => s.g[q] && !s.g[q].up); }
function ruchyKopu(s) { const p = s.tura, pod = podkop(s, p), Lr = []; for (let l = 0; l < 24; l++) if (pelna(s, l) || (pod && jakas(s, l))) for (const k of s.reka) Lr.push({ a: 'k', k, l }); return Lr; }
function capture(s, c) { if (has(c, 'M') && s.mon < 6) { s.mon++; L(s, `moneta: w kasie ${s.mon}`); } else if (has(c, 'M')) L(s, 'moneta: kasa pełna (najwyżej 6)'); if (has(c, 'O')) s.oko++; }
function znalezisko(s, q, k, tekst) { // karta g[q] trafia do znalezisk razem z kartą k
  const c = s.g[q].c, ile = s.cfg.tree && S(k) === 0 ? 2 : 1; s.out.push(c, k); s.g[q] = null; s.znal += ile; s.won++; L(s, `${tekst}: znalezisko ${karta(c)}${ile > 1 ? ' liczy się podwójnie (Drzewo)' : ''}`); capture(s, c); skutek(s); }
function strata(s, usuwaj, k, tekst) { for (const q of usuwaj) { s.out.push(s.g[q].c); s.g[q] = null; } s.out.push(k); s.piasek++; L(s, `${tekst}: piasek ${s.piasek} z ${s.cfg.TG}`); skutek(s); }
function wolny(s, linia, k, tekst) { // brak rodu w linii i brak zawalenia: znalezisko, sam wybierasz kartę (jedna: sama)
  const ps = LN[linia].filter(q => s.g[q]); if (ps.length === 1) return znalezisko(s, ps[0], k, tekst); s.wyb = { k, l: linia, tekst }; s.faza = 'zabierz'; }
function kop(s, k, l) {
  const p = s.tura, line = LN[l], my = S(k), pod = !pelna(s, l); usun(s.reka, k);
  if (pod) { if (maUm(s, 'B', p)) { s.ab.B = 0; L(s, 'podkop Hamida: linia z dziurą'); } else { s.pam.kompas = 2; L(s, 'kompas: linia z dziurą'); } }
  for (const q of line) { const g = s.g[q]; if (!g) continue; g.up = true;
    if (S(g.c) === my) { if (R(k) > R(g.c)) return znalezisko(s, q, k, `${karta(k)} trafia ${karta(g.c)}`); L(s, `${karta(k)} trafia ${karta(g.c)}: rozsypało się w rękach`); s.wyk = { k, l, q, rodz: 'ranga', diff: R(g.c) - R(k) }; return ratunek(s); }
    if (s.cfg.dunes && has(g.c, 'S')) { L(s, `${karta(g.c)}: wydma osypała wykop`); s.out.push(k); s.piasek++; L(s, `piasek ${s.piasek} z ${s.cfg.TG}`); return skutek(s); } }
  const tr = line.filter(q => s.g[q] && S(s.g[q].c) === s.dzK && my !== s.dzK);
  if (tr.length) { L(s, `w linii nie ma rodu ${karta(k)}, mury dzielnicy się zawaliły`); s.wyk = { k, l, rodz: 'mury', tr }; return ratunek(s); }
  L(s, `w linii nie ma rodu ${karta(k)}`); wolny(s, l, k, 'brak rodu w linii');
}
function ratunek(s) { // ratunki dostępne dla kopiącego: przekład (Lang), skarabeusz z lapis-lazuli, klisza (Brandt)
  const p = s.tura, w = s.wyk, o = [];
  if (w.rodz === 'ranga') { if (ratRang(s, p) && w.diff <= 1) o.push('przekład'); if (s.pam.lapis === 1) o.push('lapis'); } else if (maUm(s, 'F', p)) o.push('klisza');
  if (!o.length) return przegrana(s); s.opcje = o; s.faza = 'ratunek';
}
function przegrana(s) { const w = s.wyk; s.wyk = null; s.faza = 'wykop';
  if (w.rodz === 'ranga') strata(s, [w.q], w.k, 'przegrany wykop'); else { const q = w.tr.reduce((a, b) => R(s.g[a].c) <= R(s.g[b].c) ? a : b); strata(s, [q], w.k, `najniższa karta dzielnicy ${karta(s.g[q].c)} idzie na bok`); } }
function skutek(s) { s.faza = 'wykop'; if (s.oko > 0) { s.oko--; const n = ukrytych(s); if (n <= 3) { if (n) { s.g.filter(ukryta).forEach(x => { x.up = true; }); L(s, 'oko: odkryte wszystkie zakryte karty'); } return skutek(s); } s.wsk = { a: 'oko', ile: 3, wyb: [], back: 'skutek' }; s.faza = 'wskaz'; L(s, 'oko: odkryj trzy zakryte karty'); return; } nast(s); }
function nast(s) { // po wykopie: następny kopiący, koniec tygodnia
  const kop0 = s.tura; s.wyk = null; s.sonda = 0; s.wk++; s.tura = s.n === 2 ? s.wk % 2 : 0; if (s.n === 2 && kop0 !== 0) s.pauza++;
  if (s.reka.length && !ruchyKopu(s).length) { L(s, `wszystkie linie mają dziury: ${ile_(s.reka.length, 'karta', 'karty', 'kart')} dla piasku`); s.piasek += s.reka.length; s.out.push(...s.reka); s.reka = []; }
  if (!s.reka.length) return koniecTygodnia(s); s.faza = 'wykop';
}
function koniecTygodnia(s) {
  const c = s.cfg; if (c.proph) { const roz = s.won - s.prop; if (roz === 0) { s.znal += 2; L(s, `przepowiednia (${s.prop}) trafiona: dwa znaleziska więcej`); } else if (Math.abs(roz) === 1 && s.pam.maska === 1) { s.pam.maska = 2; s.znal += 2; L(s, `przepowiednia (${s.prop}) chybiona o jeden, ale Maska Wyroczni liczy ją jak trafioną: dwa znaleziska więcej`); } else L(s, `przepowiednia (${s.prop}) chybiona: było ${s.won}`); }
  s.koniec = true; s.faza = 'koniec'; s.sezonKoniec = s.piasek >= c.TG ? 'p' : s.znal >= c.TP ? 'w' : c.W && s.tydz >= c.W ? 'p' : null;
  s.powod = s.piasek >= c.TG ? 'piasek doszedł do progu' : s.znal >= c.TP ? 'cel znalezisk osiągnięty' : c.W && s.tydz >= c.W ? `minęło ${c.W} tygodni bez celu` : '';
}
function opcjePocz(s) { const o = []; if (s.ab.K && (s.n === 1 || s.wl.K === 0) && ukrytych(s)) o.push({ a: 'hal' }); if (s.pam.pieczec === 1 && ukrytych(s)) o.push({ a: 'pam', p: 'pieczec' }); if (s.pam.zegar === 1 && s.piasek > 0) o.push({ a: 'pam', p: 'zegar' }); if (s.pam.nasiona === 1 && !s.nasiona) o.push({ a: 'pam', p: 'nasiona' }); return o; }
function poczatek(s) { s.ab = {}; for (const r of s.ekipa) s.ab[r] = 1; s.faza = 'poczatek';
  if (s.ab.K && s.n === 2 && s.wl.K === 1) { s.ab.K = 0; const h = tasuj(s.g.filter(ukryta), ziarno(s.sd = (s.sd * 1103515245 + 12345) >>> 0)).slice(0, 2); h.forEach(x => { x.kn = true; }); L(s, `Halicka (${imie(s, 1)}) zagląda pod ${h.length} karty: znacie je, ale leżą zakryte`); }
  if (!opcjePocz(s).length) reka(s); }
function reka(s) { s.reka = s.deck.splice(0, s.nasiona ? 8 : 7); s.faza = 'dzielnica'; }
function poDzielnicy(s) { if (s.cfg.proph) { s.faza = 'przepowiednia'; return; } start(s); }
function start(s) { s.wk = 0; s.won = 0; s.tura = 0; s.faza = 'wykop'; if (!ruchyKopu(s).length) { s.piasek += s.reka.length; s.out.push(...s.reka); s.reka = []; L(s, 'wszystkie linie mają dziury: karty dla piasku'); koniecTygodnia(s); } }
function wskazMozliwe(s) { const w = s.wsk, h = s.g.map((g, q) => ukryta(g) ? q : -1).filter(q => q >= 0); if (w.a !== 'pieczec' || !w.wyb.length) return h; const w0 = w.wyb.map(q => [Math.floor(q / 6), q % 6]); return h.filter(q => !w.wyb.includes(q) && (w0.every(([r]) => r === Math.floor(q / 6)) || w0.every(([, c]) => c === q % 6))); }
function skonczWsk(s) { const b = s.wsk.back; s.wsk = null; if (b === 'skutek') skutek(s); else { s.faza = 'poczatek'; if (!opcjePocz(s).length) reka(s); } }

const G = {
  id: 'wyrocznia', nazwa: 'Miasto Wyroczni', krotko: 'Koop: kampania siedmiu sezonów wykopalisk, wykop to lewa w linii zakrytej siatki 6×6 (w stronę Optrity)', plik: 'spec-coop-klimat/coop-klimat-allin-wyrocznia.txt', talia: 'allin',
  wersja: 'Dzielnicę, przepowiednię, ekipę, podglądy i oko wybieram ja (wspólna decyzja). We dwoje: ręka jest wspólna i odkryta, wykopy na zmianę (ja pierwszy), każde ma jednego specjalistę i używa jego umiejętności tylko we własnym wykopie (Halicka bota zagląda sama). Sondaż zagląda pod pierwszą zakrytą kartę linii (nie pod już podejrzaną). Pieczęć z planem: trzy zakryte karty w jednej linii, które wskazuję. Skarabeusz z lapis-lazuli ratuje tylko wykop przegrany rangą (nie mury ani wydmę). Maska Wyroczni użyje się sama, gdy przepowiednia chybi o jeden. Gdy kopiący ma kilka kart w linii bez swojego rodu, wybiera sam; kompas i podkop Hamida w linii z dziurą liczą się osobno (najpierw Hamid). Pamiątki działają tylko w kampanii; w jednym sezonie monety na start 2 (sezon 1: 0). Kasa: po wygranym sezonie do 3 monet, w kasie najwyżej 6. Bot gra jak „gracz liczący szanse” z symulatora (bez rolloutów), więc człowiek i bot mogą grać różnie.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['1', 'solo (ty z dwoma specjalistami)'], ['2', '2 osoby (ty i bot)']] }, { id: 'czesc', nazwa: 'Część', lista: [['0', 'cała kampania (7 sezonów)'], ...[1, 2, 3, 4, 5, 6, 7].map(n => [String(n), `tylko sezon ${n}: ${SEZONY[n].nazwa}`])] }],
  mecz: o => { const cz = +o.czesc; return { n: +o.osob, czesc: cz, sezon: cz || 1, tydz: 0, znal: 0, piasek: 0, mon: cz > 1 ? 2 : 0, pam: Object.fromEntries(PAM.map(x => [x, 0])), ekipa: null, wl: null, g: null, deck: null, wyniki: [], fin: false }; },
  nazwy: m => IM[m.n], steruje: (s, p) => ['ekipa', 'poczatek', 'wskaz', 'dzielnica', 'przepowiednia'].includes(s.faza) ? 0 : p,
  rozdaj(m, los) {
    let g, deck; if (!m.g) { const t = tasuj(TALIA.slice(), los); g = t.splice(0, 36).map((c, i) => ({ c, up: !CFG[m.sezon].nodiag && Math.floor(i / 6) + i % 6 === 5, kn: false })); deck = t; } else { g = kopia(m.g); deck = m.deck.slice(); }
    const cfg = CFG[m.sezon], s = { n: m.n, imiona: IM[m.n], sezon: m.sezon, kampania: !m.czesc, cfg, tydz: m.tydz + 1, g, deck, reka: [], dz: null, dzK: cfg.mask ? 2 : null, aside: null, out: [], znal: m.znal, piasek: m.piasek, zn0: m.znal, pi0: m.piasek, mon: m.mon, pam: { ...m.pam }, ekipa: m.ekipa, wl: m.wl, ab: {}, oko: 0, sonda: 0, nasiona: 0, won: 0, wk: 0, prop: 0, wsk: null, wyb: null, wyk: null, opcje: [], ekSel: [], wyniki: m.wyniki.map(x => x.ok), tura: 0, faza: 'ekipa', pauza: 0, koniec: false, sezonKoniec: null, propUst: 0, powod: '', zd: [], ostatnia: [], sd: Math.floor(los() * 2 ** 31) + 1 };
    if (!s.ekipa && m.sezon <= 2) { s.ekipa = ['K', 'B']; s.wl = { K: 0, B: m.n === 2 ? 1 : 0 }; } if (s.ekipa) poczatek(s); return s;
  },
  ruchy(s) {
    if (s.koniec) return []; const f = s.faza, p = s.tura;
    if (f === 'ekipa') return (s.sezon <= 4 ? ['K', 'B', 'E'] : ['K', 'B', 'E', 'F']).filter(r => !s.ekSel.includes(r)).map(r => ({ a: 'e', r }));
    if (f === 'poczatek') return [...opcjePocz(s), 'dalej'];
    if (f === 'wskaz') return wskazMozliwe(s).map(q => ({ a: 'w', q }));
    if (f === 'dzielnica') return [...s.reka]; if (f === 'przepowiednia') return Array.from({ length: s.reka.length + 1 }, (_, n) => ({ a: 'prop', n }));
    if (f === 'zabierz') return LN[s.wyb.l].filter(q => s.g[q]).map(q => ({ a: 'z', q })); if (f === 'ratunek') return [...s.opcje, 'bez ratunku'];
    const Lr = ruchyKopu(s); if (s.mon >= 2 && !s.sonda) for (let l = 0; l < 24; l++) { const q = pierwszaZakryta(s, l); if (q !== undefined && !s.g[q].kn) Lr.push({ a: 'sonda', l }); } return Lr;
  },
  graj(s, r) {
    s.zd = []; const f = s.faza;
    if (f === 'ekipa') { s.ekSel.push(r.r); if (s.ekSel.length === 2) { s.ekipa = s.ekSel.slice(); s.wl = {}; s.ekipa.forEach((x, i) => { s.wl[x] = s.n === 2 ? i : 0; }); L(s, `ekipa sezonu: ${s.ekipa.map(x => OSOBY[x][0]).join(' i ')}`); poczatek(s); } }
    else if (f === 'poczatek') { if (r === 'dalej') reka(s); else if (r.a === 'hal') { s.ab.K = 0; s.wsk = { a: 'hal', ile: Math.min(2, ukrytych(s)), wyb: [], back: 'poczatek' }; s.faza = 'wskaz'; }
      else if (r.p === 'pieczec') { s.pam.pieczec = 2; s.wsk = { a: 'pieczec', ile: Math.min(3, ukrytych(s)), wyb: [], back: 'poczatek' }; s.faza = 'wskaz'; L(s, 'pieczęć z planem miasta'); }
      else if (r.p === 'zegar') { s.pam.zegar = 2; s.piasek = Math.max(0, s.piasek - 2); L(s, `zegar wodny: piasek ${s.piasek} z ${s.cfg.TG}`); if (!opcjePocz(s).length) reka(s); }
      else { s.pam.nasiona = 2; s.nasiona = 1; L(s, 'nasiona z grobu ogrodnika: w tym tygodniu osiem kart i siedem wykopów'); if (!opcjePocz(s).length) reka(s); } }
    else if (f === 'wskaz') { const w = s.wsk, x = s.g[r.q]; w.wyb.push(r.q); w.ile--; if (w.a === 'hal') { x.kn = true; L(s, `Halicka zagląda pod kartę (${POZ(r.q)}): ${karta(x.c)}`); } else { x.up = true; L(s, `odkryta karta (${POZ(r.q)}): ${karta(x.c)}`); } if (w.ile <= 0 || !wskazMozliwe(s).length) skonczWsk(s); }
    else if (f === 'dzielnica') { usun(s.reka, r); if (s.cfg.mask) { s.aside = r; L(s, 'jedna karta zakryta do talii; dzielnica: maska'); } else { s.dz = r; s.dzK = S(r); L(s, `dzielnica: ${kolor(S(r))} ${KLAN[S(r)]} (${karta(r)})`); } poDzielnicy(s); }
    else if (f === 'przepowiednia') { s.prop = r.n; s.propUst = 1; L(s, `przepowiednia: ${r.n} znalezisk w tym tygodniu`); start(s); }
    else if (f === 'zabierz') { const w = s.wyb; s.wyb = null; s.faza = 'wykop'; znalezisko(s, r.q, w.k, w.tekst); }
    else if (f === 'ratunek') { const w = s.wyk, p = s.tura; if (r === 'bez ratunku') przegrana(s); else { s.wyk = null; s.faza = 'wykop';
      if (r === 'przekład') { s.ab.E = 0; znalezisko(s, w.q, w.k, 'przekład Lang'); } else if (r === 'lapis') { s.pam.lapis = 2; znalezisko(s, w.q, w.k, 'skarabeusz z lapis-lazuli'); } else { s.ab.F = 0; wolny(s, w.l, w.k, 'klisza Brandta: zdjęcie pokazuje, co było pod gruzem'); } } }
    else if (r.a === 'sonda') { const q = pierwszaZakryta(s, r.l); s.g[q].kn = true; s.mon -= 2; s.sonda = 1; L(s, `sondaż (2 monety): pod pierwszą zakrytą kartą (${POZ(q)}) jest ${karta(s.g[q].c)}`); }
    else kop(s, r.k, r.l);
    if (s.zd.length) s.ostatnia = s.zd.slice();
  },
  zdarzenia: s => s.zd.slice(),
  wynik(s) {
    const c = s.cfg, z = SEZONY[s.sezon], dz = s.znal - s.zn0, dp = s.piasek - s.pi0; let t = `<strong>${s.sezonKoniec ? (s.sezonKoniec === 'w' ? `Sezon ${s.sezon} wygrany` : `Sezon ${s.sezon} przegrany`) : `Tydzień ${s.tydz} za nami`}</strong><br>w tym tygodniu znaleziska +${dz}, piasek +${dp}; razem znaleziska ${s.znal} z ${c.TP}, piasek ${s.piasek} z ${c.TG}${s.powod ? `<br>${s.powod}` : ''}`;
    if (s.sezonKoniec) { const ok = s.sezonKoniec === 'w'; t += `<details open><summary>Z dziennika: ${z.nazwa}</summary><p>${ok ? z.wygrana || '' : z.przegrana || ''}</p>${ok && z.pamiatka && s.kampania ? `<p><b>Pamiątka: ${z.pamiatka}</b> (${z.pamiatkaOpis})</p>` : ''}</details>`;
      if (s.sezon === 7 && s.kampania) { const e = epilog(s, ok); if (e) t += `<details open><summary>Epilog: ${e[0]}</summary><p>${e[1].tekst}</p></details>`; } }
    return { punkty: Array(s.n).fill(dz), opis: t };
  },
  zamknij(m, s) {
    Object.assign(m, { tydz: s.tydz, znal: s.znal, piasek: s.piasek, mon: s.mon, pam: s.pam, ekipa: s.ekipa, wl: s.wl });
    if (!s.sezonKoniec) { const rm = new Set(); for (let i = 0; i < 24; i += 2) if (LN[i].every(q => !s.g[q] || s.g[q].up)) LN[i].forEach(q => { if (s.g[q]) rm.add(q); });
      const pula = tasuj([...s.deck, ...(s.dz !== null ? [s.dz] : []), ...(s.aside !== null ? [s.aside] : []), ...s.out, ...[...rm].map(q => s.g[q].c)], ziarno(s.sd ^ 0x5bd1e995)), g = kopia(s.g); rm.forEach(q => { g[q] = null; }); for (let q = 0; q < 36; q++) if (!g[q]) g[q] = { c: pula.pop(), up: false, kn: false }; m.g = g; m.deck = pula; return; }
    const ok = s.sezonKoniec === 'w'; m.wyniki.push({ sezon: s.sezon, ok, znal: s.znal, piasek: s.piasek, tydz: s.tydz });
    if (ok && s.kampania && s.sezon <= 6) m.pam[PAM[s.sezon - 1]] = 1;
    if (s.kampania && s.sezon < 7) { Object.assign(m, { sezon: s.sezon + 1, tydz: 0, znal: 0, piasek: 0, mon: ok ? Math.min(3, s.mon) : 0, ekipa: null, wl: null, g: null, deck: null }); } else m.fin = true;
  },
  koniecMeczu(m) {
    if (!m.fin) return null; const w = m.wyniki.filter(x => x.ok).length, ost = m.wyniki.at(-1);
    if (m.czesc) return { wygrana: ost.ok, tekst: `Sezon ${ost.sezon}: ${ost.ok ? 'wygrany' : 'przegrany'} (znaleziska ${ost.znal}, piasek ${ost.piasek}, tygodni ${ost.tydz})` };
    const e = epilog({ wyniki: m.wyniki.map(x => x.ok) }, ost.ok); return { wygrana: ost.ok, tekst: `Kampania: wygranych sezonów ${w} z 7${e ? `, epilog: ${e[0]}` : ''}` };
  },
  tytul: (m, s) => `Sezon ${s ? s.sezon : m.sezon} (${SEZONY[s ? s.sezon : m.sezon].rok}), tydzień ${s ? s.tydz : m.tydz + 1}`, bezPunktow: true, jednostka: 'znaleziska w tygodniu', testM: 16,
  ocena: s => Array(s.n).fill(s.znal - s.zn0 - (s.piasek - s.pi0) * .6 + (s.sezonKoniec === 'w' ? 30 : 0)),
  // nieznane: talia i zakryte, niepodejrzane karty siatki (ich kolejność); podejrzane (kn), odkryte, ręka, dzielnica i odłożona karta są znane
  losuj(s, kto, los) { const d = kopia(s), h = d.g.filter(ukryta), pula = tasuj([...h.map(x => x.c), ...d.deck], los); h.forEach(x => { x.c = pula.pop(); }); d.deck = pula; d.sd = Math.floor(los() * 2 ** 31) + 1; return d; },
  rada(s, los) {
    if (s.koniec) return null; const Lr = G.ruchy(s), f = s.faza, p = s.tura, ruch = (a) => Lr.find(r => JSON.stringify(r) === JSON.stringify(a)) ?? Lr[0];
    if (f === 'ekipa') { const pref = s.sezon <= 4 ? ['K', 'E', 'B'] : ['E', 'F', 'K', 'B']; return Lr.find(r => r.r === pref.find(x => !s.ekSel.includes(x))); }
    if (f === 'poczatek') { const o = opcjePocz(s); const h = o.find(r => r.a === 'hal'); if (h) return h; const pe = o.find(r => r.p === 'pieczec'); if (pe && s.sezon >= 5) return pe; const ze = o.find(r => r.p === 'zegar'); if (ze && s.piasek >= s.cfg.TG - 5) return ze; const na = o.find(r => r.p === 'nasiona'); if (na && s.sezon >= 6) return na; return 'dalej'; }
    if (f === 'wskaz') { const k = Lr; return k[Math.floor(los() * k.length)]; }
    if (f === 'dzielnica') { let b = s.reka[0], bv = s.cfg.mask ? 1e9 : -1e9; const sv = [s.dzK, s.reka]; for (const c of s.reka) { s.dzK = s.cfg.mask ? 2 : S(c); s.reka = sv[1].filter(x => x !== c); const v = s.cfg.mask ? sumaSzans(s, [c], 0) : sumaSzans(s, s.reka, 0); if (s.cfg.mask ? v < bv : v > bv) { bv = v; b = c; } } s.dzK = sv[0]; s.reka = sv[1]; return b; }
    if (f === 'przepowiednia') return ruch({ a: 'prop', n: Math.max(0, Math.min(s.reka.length, Math.round(sumaSzans(s, s.reka, 0) * .92))) });
    if (f === 'zabierz') return maxPo(Lr, r => (has(s.g[r.q].c, 'O') ? 100 : 0) + (has(s.g[r.q].c, 'M') ? 20 : 0) + R(s.g[r.q].c));
    if (f === 'ratunek') return Lr.includes('przekład') ? 'przekład' : Lr.includes('klisza') ? 'klisza' : Lr.includes('lapis') ? 'lapis' : 'bez ratunku';
    const u = nieznane(s), ks = Lr.filter(r => r.a === 'k'); if (!ks.length) return Lr[0]; let b = null, bv = -9;
    for (const r of ks) { const v = est(s, r.k, r.l, u, p) - (pelna(s, r.l) ? 0 : .05) - R(r.k) * .002; if (v > bv) { bv = v; b = r; } }
    if (bv < .7) { const q = pierwszaZakryta(s, b.l), so = Lr.find(r => r.a === 'sonda' && r.l === b.l); if (so && q !== undefined) return so; } return b;
  },
  szybki(s, Lr, los) { const r = G.rada(s, los); return r ?? Lr[0]; },
  etap: s => s.faza + (s.faza === 'wskaz' ? s.wsk.a : ''),
  etykieta(s, r) {
    if (typeof r === 'number') return karta(r); if (r === 'dalej') return 'Zaczynamy tydzień'; if (r === 'bez ratunku') return 'Bez ratunku'; if (r === 'przekład') return 'Przekład (Lang)'; if (r === 'klisza') return 'Klisza (Brandt)'; if (r === 'lapis') return 'Skarabeusz z lapis-lazuli';
    if (r.a === 'e') return `${OSOBY[r.r][0]} (${OSOBY[r.r][1]})`; if (r.a === 'hal') return 'Halicka: podgląd dwóch kart'; if (r.a === 'pam') return ({ pieczec: 'Pieczęć z planem miasta', zegar: 'Zegar wodny (piasek −2)', nasiona: 'Nasiona z grobu ogrodnika' })[r.p];
    if (r.a === 'prop') return `Przepowiednia: ${r.n}`; if (r.a === 'w') return `Pole: ${POZ(r.q)}`; if (r.a === 'z') return `Zabierz ${karta(s.g[r.q].c)} (${POZ(r.q)})`; if (r.a === 'sonda') return `Sondaż: ${LNAZWA(r.l)}`; return `${karta(r.k)}: ${LNAZWA(r.l)}${pelna(s, r.l) ? '' : ' (podkop)'}`;
  },
  tokeny: (s, r) => r.a === 'k' ? ['k' + r.k, 'l' + r.l] : r.a === 'sonda' ? ['sonda', 'l' + r.l] : r.a === 'w' || r.a === 'z' ? ['p' + r.q] : null,
  opis(s, r) {
    const p = s.tura, v = (a, b) => p === 0 ? a : b, f = s.faza;
    if (f === 'zabierz') return `${v('zabierasz', 'zabiera')} ${karta(s.g[r.q].c)}`; if (f === 'ratunek') return r === 'bez ratunku' ? `${v('rezygnujesz', 'rezygnuje')} z ratunku` : `ratunek: ${G.etykieta(s, r)}`;
    if (f !== 'wykop') return ''; if (r.a === 'sonda') return `${v('robisz', 'robi')} sondaż: ${LNAZWA(r.l)}`; return `${v('kopiesz', 'kopie')} ${karta(r.k)} w ${LNAZWA(r.l)}${pelna(s, r.l) ? '' : ' (podkop)'}`;
  },
  jawny: () => true,
  zapisHTML: m => `<p>Sezon ${m.sezon}${m.fin ? ' (koniec)' : `, tydzień ${m.tydz}`}.</p><table>${m.wyniki.map(x => `<tr><td>Sezon ${x.sezon}</td><td>${x.ok ? 'wygrany' : 'przegrany'}</td><td>znaleziska ${x.znal}, piasek ${x.piasek}, tygodni ${x.tydz}</td></tr>`).join('')}</table>${PAM.filter(x => m.pam[x]).length ? `<p>Pamiątki: ${PAM.map((x, i) => m.pam[x] ? `${SEZONY[i + 1].pamiatka}${m.pam[x] === 2 ? ' (użyta)' : ''}` : '').filter(Boolean).join(', ')}.</p>` : ''}`,
  widok(s, ja, U, m) {
    const gram = U.gram, Lr = gram ? G.ruchy(s) : [], f = s.faza, c = s.cfg, N = s.imiona, moznaL = new Set(Lr.filter(r => r.l !== undefined).map(r => r.l)), moznaP = new Set(Lr.filter(r => r.q !== undefined).map(r => r.q));
    const kart = x => { const sy = ['M', 'O', ...(c.dunes ? ['S'] : [])].filter(y => has(x, y)).join(''); return `<span class="k${S(x)}">${ranga(R(x))}${ZNAK[S(x)]}${sy ? ikony(sy) : ''}</span>`; };
    const kom = q => { const x = s.g[q]; if (!x) return '<span class="dziura"></span>'; const sel = gram && moznaP.has(q);
      if (sel) return U.cel('p' + q, znane(x) ? kart(x.c) : '?', 'karta'); return x.up ? `<span class="odk">${kart(x.c)}</span>` : x.kn ? `<span class="zak" style="border-style:dashed" title="znasz tę kartę, ale leży zakryta">${kart(x.c)}</span>` : '<span class="zak">?</span>'; };
    const str = (l, z) => gram && moznaL.has(l) ? U.cel('l' + l, z, 'strz') : '<span class="strz"></span>';
    let h = '<div class="siatka"><span></span>'; for (let q = 0; q < 6; q++) h += str(q * 4 + 2, '↓'); h += '<span></span>'; for (let r = 0; r < 6; r++) { h += str(r * 4, '→'); for (let q = 0; q < 6; q++) h += kom(r * 6 + q); h += str(r * 4 + 1, '←'); } h += '<span></span>'; for (let q = 0; q < 6; q++) h += str(q * 4 + 3, '↑'); h += '<span></span></div>';
    const dz = s.cfg.mask ? `${U.zk('dz')} dzielnica przez cały sezon: ${U.zk('k2')} maska` : s.dz !== null ? `${U.zk('dz')} dzielnica: ${kolor(s.dzK)}${U.zk('k' + s.dzK)} ${KLAN[s.dzK]}` : `${U.zk('dz')} dzielnica: jeszcze nie wybrana`;
    const eki = s.ekipa ? s.ekipa.map(x => `${U.zk(x)} ${OSOBY[x][0]}${s.n === 2 ? ` (${N[s.wl[x]]})` : ''}${s.ab[x] === 0 ? ' (użyty)' : ''}`).join(', ') : 'ekipa: wybór';
    const pam = PAM.map((x, i) => s.pam[x] ? `${SEZONY[i + 1].pamiatka}${s.pam[x] === 2 ? ' (użyta)' : ''}` : '').filter(Boolean).join(', ');
    const intro = s.tydz === 1 && !s.koniec ? `<details><summary>Z dziennika: sezon ${s.sezon} (${SEZONY[s.sezon].rok}), ${SEZONY[s.sezon].nazwa}</summary><p>${SEZONY[s.sezon].dziennik}</p><p><small>${SEZONY[s.sezon].zasady}</small></p></details>` : '';
    const g = {}; if (s.n === 2) g[1] = { rola: 'bot', info: s.ekipa ? s.ekipa.filter(x => s.wl[x] === 1).map(x => OSOBY[x][0]).join(', ') : '' }; const ty = s.n === 2 ? { rola: s.ekipa ? s.ekipa.filter(x => s.wl[x] === 0).map(x => OSOBY[x][0]).join(', ') : '' } : null; if (ty) g[0] = ty;
    const wyb = f === 'ratunek' ? `<div class="opis">${s.wyk.rodz === 'ranga' ? 'Wykop przegrany rangą.' : 'Mury dzielnicy się zawaliły.'}</div>` : '';
    return { info: [`${U.zk('sez')} sezon <b>${s.sezon}</b>/7`, `${U.zk('tyg')} tydzień <b>${s.tydz}</b>${c.W ? ` z ${c.W}` : ''}`, `${U.zk('znal')} znaleziska <b>${s.znal}</b> z ${c.TP}`, `${U.zk('pias')} piasek <b>${s.piasek}</b> z ${c.TG}`, `${U.zk('mon')} monety <b>${s.mon}</b>`, `talia ${s.deck.length}`], gracze: g,
      srodek: `${intro}${h}${Lr.some(r => r.a === 'sonda') ? `<div class="rzad">${U.cel('sonda', 'Sondaż (2 monety): potem dotknij strzałki', 'przycisk')}</div>` : ''}<div class="opis">${dz} · ${eki}${pam ? ` · ${U.zk('pam')} pamiątki: ${pam}` : ''}${s.propUst ? ` · przepowiednia: ${s.prop} (znalezisk w tym tygodniu: ${s.won})` : ''}</div>${wyb}<div class="opis"><small>${LEGENDA}</small></div>`,
      reka: s.reka.length ? U.reka(s.reka) : '', pytanie: pytanie(s, ja, N) };
  },
  wyjasnij: () => ['Siatka 6×6 to zakryte stanowisko. Wybierasz kartę z ręki (to twoja wiedza o rodzie) i strzałkę: linię od tego brzegu. Odkrywasz karty po kolei; pierwsza karta twojego rodu zatrzymuje wykop. Twoja wyższa: znalezisko. Niższa: rozsypało się w rękach, kreska dla piasku.', 'Brak twojego rodu w linii: jest tam karta dzielnicy (rodu odłożonej karty): mury się zawaliły, najniższa karta dzielnicy idzie na bok, kreska dla piasku; nie ma jej: znalezisko, sam wybierasz kartę z linii. Kopiąc kartą rodu dzielnicy, mury się nie zawalą.', 'Linii z dziurą nie wolno kopać (podkop Hamida albo kompas to umożliwia). Znaleziona karta z ◎ daje monetę, z 👁 oko (odkryj trzy zakryte karty). Sondaż za 2 monety: zajrzyj pod pierwszą zakrytą kartę linii przed wykopem.', 'Specjaliści (raz na tydzień): Halicka zagląda pod dwie karty, Hamid kopie linię z dziurą, Lang zamienia wykop przegrany o jedną rangę w znalezisko, Brandt ratuje wykop z zawalonymi murami. Pamiątki (kampania) działają raz.', 'Niedziela: talia, dzielnica, karty z boku i karty z linii bez zakrytych kart wracają do talii, dziury zapełniają się zakrytymi. Sezon: cel znalezisk przed progiem piasku; przegrana ma pierwszeństwo.'],
  karty: s => [...s.deck, ...s.reka, ...s.out, ...s.g.filter(Boolean).map(x => x.c), ...(s.dz !== null ? [s.dz] : []), ...(s.aside !== null ? [s.aside] : []), ...(s.wyb ? [s.wyb.k] : []), ...(s.wyk ? [s.wyk.k] : [])], zbior: TALIA,
};
function pytanie(s, ja, N) {
  const f = s.faza, p = s.tura; if (s.koniec) return '';
  if (f === 'ekipa') return s.ekSel.length === 0 ? `Sezon ${s.sezon}: wybierz ${s.n === 2 ? 'swojego specjalistę (potem wybierzesz bota)' : 'pierwszego z dwojga specjalistów'}.` : `Wybierz ${s.n === 2 ? 'specjalistę dla bota' : 'drugiego specjalistę'}.`;
  if (f === 'poczatek') return 'Początek tygodnia: użyj umiejętności albo pamiątki, a potem „Zaczynamy tydzień”.';
  if (f === 'wskaz') { const w = s.wsk; return w.a === 'hal' ? `Halicka: dotknij zakrytej karty, pod którą zaglądasz (zostało ${w.ile}).` : w.a === 'pieczec' ? `Pieczęć z planem: dotknij zakrytych kart w jednej linii (zostało ${w.ile}).` : `Oko: dotknij zakrytej karty do odkrycia (zostało ${w.ile}).`; }
  if (f === 'dzielnica') return s.cfg.mask ? 'Dzielnica to maska. Dotknij karty, którą odkładasz zakrytą do talii.' : 'Dotknij karty na dzielnicę: jej ród to dzielnica tygodnia (jej mury sypią się tylko przeciw tobie). Karta wychodzi z ręki.';
  if (f === 'przepowiednia') return 'Przepowiednia: ile z wykopów tego tygodnia będzie znaleziskami? Trafione dokładnie: 2 znaleziska więcej.';
  if (f === 'zabierz') return 'Wybierz kartę z linii, którą zabierasz do znalezisk.'; if (f === 'ratunek') return s.wyk.rodz === 'ranga' ? 'Wykop przegrany. Ratujesz go (przekład, pamiątka), czy rezygnujesz?' : 'Mury się zawaliły. Użyć klisza Brandta?';
  return `${s.n === 2 ? (p === ja ? 'Twój wykop: ' : `Wykop: ${N[p]}. `) : ''}Wybierz kartę z ręki i strzałkę przy siatce (linia z jednego brzegu)${s.mon >= 2 && !s.sonda ? '; albo „Sondaż”: dotknij strzałki, żeby zajrzeć pod pierwszą zakrytą kartę' : ''}.`;
}
function epilog(s, ok) { const w = s.wyniki.filter(Boolean).length + (ok && s.wyniki.length < 7 ? 1 : 0), siodmy = ok; const k = siodmy ? (w >= 6 ? 'IMARRA MÓWI' : 'KALENDARZ') : w >= 4 ? 'CISZA' : 'PIASEK'; return [k, EPILOG[k]]; }
export default G;
