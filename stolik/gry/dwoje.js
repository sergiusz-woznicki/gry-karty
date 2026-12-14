// Brydż na dwoje (Honeymoon Bridge): pięć odmian; licytacja jak w półbrydżu (lewy 7-13 i miano), punktacja półbrydża, do 50. Zasady: gry/wybrane/tt-honeymoon-bridge.txt.
// Miejsca: 0 S (ty), 1 W (bot); w odmianach z dziadkami 2 N (twój dziadek), 3 E (dziadek bota). Odmiany: dwa, jeden, pol (z dziadkami), dob, odrz (bez).
import { S, R, BA, talia, kolor, karta, lew as lewT, ile } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
import { poloz, bierze, szybkaKarta, srodekLewy } from '../wspolne/lewy.js'; import { nowaLicytacja, licytuj, wyzsze, zOdz, odz, punktyPB, opisKontraktu, szybkaOdzywka } from '../wspolne/licytacja.js';

const DZ = o => o.odmiana === 'dwa' || o.odmiana === 'jeden' || o.odmiana === 'pol', M4 = ['S', 'W', 'N', 'E'];
const strona = (s, p) => s.n === 4 ? p & 1 : p, wlasciciel = p => p & 1;
// pół-odkryty dziadek: pary [wierzch, spód]; spód zakryty, póki wierzch w ręce
const zakryta = (s, p, k) => !!s.pod && !!s.pod[p] && s.pod[p].some(([u, h]) => h === k && s.rece[p].includes(u));
const dostepne = (s, p) => s.pod && s.pod[p] ? s.rece[p].filter(k => !zakryta(s, p, k)) : s.rece[p];
/** Czy gracz kto widzi kartę k w ręce p. */
function widzi(s, kto, p, k) { kto &= 1;
  if (p === kto || (s.zn && s.zn[kto].includes(k))) return true; if (p < 2) return false;
  const o = s.o.odmiana, poWiscie = s.faza === 'gra' && s.zeszlo.length > 0;
  if (o === 'dwa') return poWiscie || (s.faza !== 'licytacja' && wlasciciel(p) === kto);
  if (o === 'jeden') return poWiscie || p === s.jawny || (s.faza === 'gra' && wlasciciel(p) === kto); // swojego zakrytego dziadka widzisz od rozgrywki (wist może wyjść z niego)
  return !zakryta(s, p, k); // pol
}
function nowaRozgrywka(s) { s.faza = 'licytacja'; s.lic = nowaLicytacja(); s.tura = s.rozd; s.lewa = []; s.ost = null; s.lewy = s.rece.map(() => 0); s.braki = s.rece.map(() => [0, 0, 0, 0, 0]); s.atu = BA; s.pauza++; }
// przewidywane lewy pary w mianie m z kart znanych graczowi p (reszta: średnio)
function ocenaMiana(s, p, m) {
  const moje = s.n === 4 ? [p, p + 2] : [p], znane = moje.flatMap(q => s.rece[q].filter(k => widzi(s, p, q, k))), ile_ = moje.reduce((a, q) => a + s.rece[q].length, 0), nieZn = ile_ - znane.length;
  const ph = znane.reduce((a, k) => a + Math.max(0, R(k) - 10), 0) + nieZn * 10 / 13, fit = m === BA ? 0 : ile(znane, k => S(k) === m) + nieZn / 4, n = s.n === 4 ? 1 : 2;
  return (ph * n) / 3 + (m === BA ? 0 : (fit * n >= 8 ? fit * n - 6.5 : -1.5));
}
const G = {
  id: 'dwoje', nazwa: 'Brydż we dwoje', krotko: 'Honeymoon Bridge: brydż na dwie osoby, z dziadkami albo z dobieraniem', plik: 'wybrane/tt-honeymoon-bridge.txt',
  wersja: 'pięć odmian; licytacja i punktacja jak w półbrydżu (lewy 7-13 i miano; ugrane dokładnie 2 × K, nadróbki K i po 2 dla obrońców, wpadka 4 za lewę), do 50. Dobierany z odkrytym wierzchem talonu.',
  opcje: [{ id: 'odmiana', nazwa: 'Odmiana', lista: [['pol', 'półodkryte dziadki (do kombinowania)'], ['dwa', 'dwa dziadki (do nauki brydża)'], ['jeden', 'jeden dziadek jawny'], ['dob', 'dobierany (na szybko)'], ['odrz', 'z odrzucaniem']] }],
  mecz: o => ({ n: DZ(o) ? 4 : 2 }),
  nazwy: m => m.n === 4 ? ['Ty (S)', 'Bot (W)', 'Twój dziadek (N)', 'Dziadek bota (E)'] : ['Ty', 'Bot'],
  miejsca: m => m.n === 4 ? ['W', 'N', 'E'] : ['N'],
  rozdaj(m, los) {
    const o = m.o, t = tasuj(talia(), los), rozd = m.nr % 2, n = DZ(o) ? 4 : 2;
    const s = { n, o, rozd, rece: [], talon: [], odrz: [], zeszlo: [], zn: [[], []], lewa: [], ost: null, lewy: [0, 0], braki: [], atu: BA, tura: rozd, pauza: 0, koniec: false };
    if (n === 4) { s.rece = [0, 1, 2, 3].map(p => t.slice(p * 13, p * 13 + 13)); if (o.odmiana === 'pol') s.pod = { 2: [], 3: [] }; for (const p of [2, 3]) if (s.pod) for (let i = 0; i < 6; i++) s.pod[p].push([s.rece[p][2 * i], s.rece[p][2 * i + 1]]); if (o.odmiana === 'jeden') s.jawny = 2; nowaRozgrywka(s); s.pauza = 0; return s; }
    if (o.odmiana === 'dob') { s.rece = [t.slice(0, 13), t.slice(13, 26)]; s.talon = t.slice(26); s.faza = 'dobieranie'; s.tura = 1 - rozd; }
    else { s.rece = [[], []]; s.talon = t; s.faza = 'wybor'; s.tura = 1 - rozd; }
    s.braki = s.rece.map(() => [0, 0, 0, 0, 0]); return s;
  },
  steruje: (s, p) => p & 1,
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura;
    if (s.faza === 'wybor') return ['bierz', 'odrzuc'];
    if (s.faza === 'dobieranie') return s.rece[p].slice();
    if (s.faza === 'licytacja') return ['pas', ...wyzsze(s.lic, 7, 13)];
    if (s.faza === 'partner') return ['jawny', 'zakryty'];
    const t = dostepne(s, p); if (!s.lewa.length) return t; const c = S(s.lewa[0].k), f = t.filter(k => S(k) === c); return f.length ? f : t;
  },
  wLewie: s => s.n,
  graj(s, r) {
    const p = s.tura;
    if (s.faza === 'wybor') { const a = s.talon.shift(), b = s.talon.shift(); if (r === 'bierz') { s.rece[p].push(a); s.odrz.push(b); s.zn[p].push(b); } else { s.odrz.push(a); s.zn[p].push(a); s.rece[p].push(b); } s.tura = 1 - p; if (!s.talon.length) nowaRozgrywka(s); return; }
    if (s.faza === 'dobieranie') {
      s.rece[p].splice(s.rece[p].indexOf(r), 1); s.zeszlo.push(r); if (!s.lewa.length) s.ost = null; s.lewa.push({ p, k: r }); if (s.lewa.length < 2) { s.tura = 1 - p; return; }
      const [a, b] = s.lewa, w = S(b.k) === S(a.k) && R(b.k) > R(a.k) ? b.p : a.p, gora = s.talon.shift(), dol = s.talon.shift(); s.rece[w].push(gora); s.zn[1 - w].push(gora); s.rece[1 - w].push(dol);
      s.ost = { lewa: s.lewa, bierze: w, gora }; s.lewa = []; s.tura = w; s.pauza++; if (!s.talon.length) { s.zn = [[], []].map((_, q) => s.zn[q].filter(k => s.rece[1 - q].includes(k))); nowaRozgrywka(s); } return;
    }
    if (s.faza === 'licytacja') {
      const w = licytuj(s, r, 2); if (w === 'pasy') { s.koniec = true; s.pasy = true; return; } if (w !== 'kontrakt') return;
      const { w: K, m } = zOdz(s.lic.ost.o); Object.assign(s, { K, atu: m, rozgrywa: s.lic.ost.p }); s.pauza++;
      if (s.o.odmiana === 'jeden') { s.faza = 'partner'; s.tura = s.rozgrywa; return; } s.faza = 'gra'; s.tura = s.n === 4 ? (s.rozgrywa + 1) % 4 : 1 - s.rozgrywa; return;
    }
    if (s.faza === 'partner') { const cel = s.rozgrywa + 2; if ((s.jawny === cel) !== (r === 'jawny')) { [s.rece[2], s.rece[3]] = [s.rece[3], s.rece[2]]; s.jawny = 5 - s.jawny; } s.faza = 'gra'; s.tura = (s.rozgrywa + 1) % 4; return; }
    if (poloz(G, s, r) >= 0 && !s.rece.some(x => x.length)) s.koniec = true;
  },
  wynik(s) {
    if (s.pasy) return { punkty: Array(s.n).fill(0), opis: 'Obaj spasowali: rozdanie bez gry.' };
    const st = strona(s, s.rozgrywa), lw = s.lewy.reduce((a, x, p) => a + (strona(s, p) === st ? x : 0), 0), [r, o] = punktyPB(s.K, lw), pk = st ? [o, r] : [r, o];
    return { punkty: s.n === 4 ? [pk[0], pk[1], 0, 0] : pk, opis: `<strong>${odz(s.K + 'CDHSN'[s.atu])} ${st ? 'bot' : 'ty'}: ${opisKontraktu(s.K, lw)}</strong> (${lewT(lw)}); punkty ${pk[0]} : ${pk[1]}` };
  },
  koniecMeczu(m) { const [a, b] = m.punkty; if (Math.max(a, b) < 50) return null; return { wygrana: a === b ? null : a > b, tekst: `${a === b ? 'Remis' : a > b ? 'Wygrana' : 'Przegrana'} ${a} : ${b}` }; },
  punktyNazwa: (m, i) => i > 1 ? '' : `${i ? 'Bot' : 'Ty'} <b>${m.punkty[i]}</b>`,
  losuj(s, kto, los) {
    const d = kopia(s), miejsca = [], pula = [];
    d.rece.forEach((r, p) => r.forEach((k, i) => { if (!widzi(s, kto, p, k)) { miejsca.push([p, i]); pula.push(k); } }));
    d.talon.forEach((k, i) => { if (!(s.faza === 'dobieranie' && i === 0) && !(s.faza === 'wybor' && i === 0 && s.tura === kto)) { miejsca.push(['t', i]); pula.push(k); } });
    d.odrz.forEach((k, i) => { if (!s.zn[kto & 1].includes(k)) { miejsca.push(['o', i]); pula.push(k); } });
    const ok = t => miejsca.every(([p], i) => typeof p !== 'number' || !s.braki[p] || !s.braki[p][S(t[i])]);
    let t = pula; for (let i = 0; i < 40; i++) { t = tasuj(pula.slice(), los); if (ok(t)) break; }
    miejsca.forEach(([p, i], j) => { if (p === 't') d.talon[i] = t[j]; else if (p === 'o') d.odrz[i] = t[j]; else d.rece[p][i] = t[j]; });
    if (d.pod) for (const q of [2, 3]) for (const x of d.pod[q]) for (const j of [0, 1]) { const i = s.rece[q].indexOf(x[j]); if (i >= 0) x[j] = d.rece[q][i]; }
    return d;
  },
  szybki(s, L, los) {
    if (s.faza === 'licytacja') return szybkaOdzywka(L, m => ocenaMiana(s, s.tura, m), los);
    if (s.faza === 'wybor') { const k = s.talon[0]; return R(k) >= 11 || los() < .3 ? 'bierz' : 'odrzuc'; }
    if (s.faza === 'partner') return los() < .5 ? 'jawny' : 'zakryty';
    if (s.faza === 'dobieranie') { const g = s.talon[0], chce = R(g) >= 11; return chce ? L.reduce((a, b) => R(b) > R(a) ? b : a) : L.reduce((a, b) => R(b) < R(a) ? b : a); }
    return szybkaKarta(G, s, L, los, { razem: (a, b) => strona(s, a) === strona(s, b) });
  },
  kandydaci: (s, L) => s.faza !== 'licytacja' ? L : L.filter(o => o === 'pas' || Math.abs(zOdz(o).w - ocenaMiana(s, s.tura, zOdz(o).m)) <= 1.5),
  ocena(s) { const w = G.wynik(s).punkty, v = w[0] - w[1]; return s.n === 4 ? [v, -v, v, -v] : [v, -v]; },
  kolumny: s => s.faza === 'licytacja' ? 5 : 0, etap: s => s.faza, bezDziennika: true,
  etykieta: (s, r) => r === 'bierz' ? 'Biorę' : r === 'odrzuc' ? 'Odrzucam' : r === 'jawny' ? 'Partner: jawny dziadek' : r === 'zakryty' ? 'Partner: zakryty dziadek' : odz(r),
  widok(s, ja, U) {
    const gra = s.faza === 'gra' || s.faza === 'dobieranie', moja = p => U.gram && G.steruje(s, s.tura) === ja && s.tura === p;
    const reka = p => { const r = s.rece[p], wid = r.filter(k => widzi(s, ja, p, k)), zak = r.length - wid.length;
      if (s.koniec) return U.tekst(r); return (wid.length ? (p === ja || G.steruje(s, p) === ja ? U.reka(s.pod && s.pod[p] ? wid.filter(k => !zakryta(s, p, k)) : wid, { klik: G.steruje(s, p) === (ja & 1) })  : U.tekst(wid)) : '') + (zak ? `<div class="opis">${'<span class="rewers">&nbsp;</span>'.repeat(Math.min(zak, 13))}${zak > 0 && wid.length ? ` (${zak} zakrytych)` : ''}</div>` : ''); };
    const lic = s.lic ? p => s.lic.odz.filter(x => x.p === p).map(x => odz(x.o)).join(', ') : () => '', N = s.n === 4 ? M4 : ['Ty', 'Bot'];
    const rola = p => s.rozgrywa === undefined || s.faza === 'licytacja' ? '' : p === s.rozgrywa ? 'rozgrywa' : '';
    const gracze = {}; for (let p = 0; p < s.n; p++) gracze[p] = { nazwa: G.nazwy({ n: s.n })[p], rola: rola(p), info: [s.faza === 'gra' || s.koniec ? lewT(s.lewy[p]) : '', lic(p)].filter(Boolean).join(' · '), karty: p === ja ? '' : reka(p) };
    let sr = '';
    if (s.faza === 'wybor') sr = `<div class="wynik">Talia: ${s.talon.length}. ${s.tura === ja ? `Wierzch: <b>${karta(s.talon[0])}</b>. Weź go (następną odrzucisz) albo odrzuć (następną weźmiesz w ciemno).` : 'Bot wybiera.'}</div>`;
    else if (s.faza === 'dobieranie') sr = `<div class="wynik">Do wzięcia: <b>${karta(s.talon[0])}</b> (talon ${s.talon.length}). Lewy się nie liczą, wolno nie dokładać do koloru.</div>` + srodekLewy(s, U, 2, ja);
    else if (s.faza === 'licytacja' || s.faza === 'partner' || s.pasy) sr = `<div class="wynik">${s.lic.odz.length ? s.lic.odz.map(x => `${N[x.p]}: ${odz(x.o)}`).join(' · ') : 'Licytacja: liczba lew 7-13 i miano.'}${s.faza === 'partner' ? `<br>Kontrakt <b>${odz(s.lic.ost.o)}</b>: rozgrywający wybiera partnera.` : ''}</div>`;
    else sr = srodekLewy(s, U, s.n, ja);
    const kontrakt = s.K && s.faza !== 'licytacja' ? `<b>${odz(s.K + 'CDHSN'[s.atu])}</b> ${s.rozgrywa === ja ? 'ty' : 'bot'}` : '';
    const pyt = s.koniec ? '' : !U.gram ? '' : s.faza === 'wybor' ? 'Bierzesz czy odrzucasz?' : s.faza === 'dobieranie' ? 'Zagraj dowolną kartę: wygrany bierze odkryty wierzch, przegrany następną.' : s.faza === 'licytacja' ? 'Licytuj: ile lew weźmiesz (7-13) i w jakim mianie.' : s.faza === 'partner' ? 'Wybierz dziadka za partnera: jawnego czy zakrytego.' : s.tura === ja ? 'Twoja karta.' : `Grasz z ręki ${N[s.tura]}.`;
    return { info: [kontrakt, s.faza === 'gra' ? `lewy ty <b>${s.lewy.reduce((a, x, p) => a + (strona(s, p) === 0 ? x : 0), 0)}</b>, bot <b>${s.lewy.reduce((a, x, p) => a + (strona(s, p) === 1 ? x : 0), 0)}</b>` : ''].filter(Boolean), gracze, srodek: sr, reka: reka(ja), pytanie: pyt };
  },
  wyjasnij: s => [
    'Licytacja jak w półbrydżu: liczba lew 7-13 i miano (♣ ♦ ♥ ♠ BA). Kontrakt K ugrany dokładnie: 2 × K; z nadróbkami K, a obrońca po 2 za każdą; wpadka: obrońca 4 za lewę. Gra do 50.',
    ...(!s ? [] : s.o.odmiana === 'pol' ? ['Dziadek: 6 par (zakryta pod odkrytą) i jedna odkryta. Grasz tylko odkrytymi; zagrana odsłania kartę spod niej. Do koloru dokładasz, jeśli masz go wśród odkrytych.']
      : s.o.odmiana === 'dwa' ? ['Licytujesz tylko z własnej ręki. Po licytacji oglądasz swojego dziadka (N), po wiście oba dziadki leżą odkryte. Grasz z ręki i ze swojego dziadka.']
      : s.o.odmiana === 'jeden' ? ['Jeden dziadek leży odkryty od początku, drugi zakryty. Po licytacji rozgrywający wybiera, którego bierze za partnera; drugi idzie do przeciwnika. Swojego dziadka widzisz od początku rozgrywki (wist może wyjść z niego), po wiście oba odkryte dla wszystkich.']
      : s.o.odmiana === 'dob' ? ['Najpierw 13 lew bez obowiązku koloru i bez atu, nieliczonych: wygrany bierze odkryty wierzch talonu, przegrany następną (zakrytą). Potem licytacja i zwykła gra.']
      : ['Na zmianę: wierzch bierzesz (następną odrzucasz, widzisz ją) albo odrzucasz (następną bierzesz w ciemno). Po 13 kart, potem licytacja i gra.']),
  ],
  karty: s => [...s.rece.flat(), ...s.talon, ...s.odrz, ...s.zeszlo], talia: talia(),
};
export default G;
