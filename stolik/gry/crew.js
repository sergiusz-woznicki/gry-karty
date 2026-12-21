// The Crew na zwykłej talii: razem, każdy ma swoje zadania; misje za punkty (CEL) i prosta drabina. Zasady: gry/wybrane/tt-crew.txt.
import { S, R, K, talia, kolor, karta, karty, lew as lewT, ile, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { nowaGraLewowa, poloz, doKoloru, losujRece, srodekLewy, dowiedz, bije, bierze } from '../wspolne/lewy.js';
export const RAK = [0, 1, 2, 3].map(c => K(c, 11)), JP = K(3, 11); const T40 = [...talia(1, 9), ...RAK], N = { 3: ['Ty', 'Lewy', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'], 5: ['Ty', 'Lewy', 'Górny 1', 'Górny 2', 'Prawy'] };
const kol = k => R(k) === 11 ? 4 : S(k), wszystkich = c => c === 4 ? 4 : 9, BARWA = c => 3 - c;
// zadanie: { t: typ, c: kolor } ; punkty przy 3 / 4 / 5 osobach
const PKT = { A: [1, 1, 1], 5: [1, 1, 1], 9: [1, 1, 1], 10: [1, 1, 1], 2: [2, 3, 4], 4: [2, 4, 6], 6: [1, 3, 4], 7: [1, 2, 4], 8: [3, 1, 1], Q: [2, 3, 4], X: [3, 3, 3], '3C': [1, 1, 1], '3D': [1, 2, 2], '3H': [1, 3, 4], '3S': [1, 2, 4], JC: [1, 1, 1], JD: [2, 1, 1], JH: [2, 3, 3], JS: [2, 3, 3], KC: [4, 1, 1], KD: [2, 1, 2], KH: [2, 1, 2], KS: [1, 2, 4] };
export const pkt = (z, n) => (PKT[z.t] || PKT[z.t + 'CDHS'[z.c]])[n - 3];
const TALIA = [...['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'].flatMap(t => [0, 1, 2, 3].map(c => ({ t, c }))), { t: 'X', c: 0 }, { t: 'X', c: 1 }];
const bierzeKarte = z => z.t === 'A' ? K(z.c, 1) : z.t === '5' || z.t === '9' ? K(z.c, +z.t) : z.t === 'k' ? z.k : null;
const sasiad = (s, p) => N[s.n][(p + 1) % s.n];
function krotko(s, z) { const c = kolor(z.c); switch (z.t) { case 'A': case '5': case '9': case 'k': return `weź ${karta(bierzeKarte(z))}`; case '7': return `weź lewę swoją ${karta(K(z.c, 7))}`; case '4': return `weź lewę swoją ${c} do 4`; case '2': return `dokładnie 2 ${c}`; case '6': return `co najmniej 6 ${c}`; case '10': return `ani jednej ${c}`; case '8': return `ani jednej ${kolor(z.c)}${kolor(BARWA(z.c))}`; case '3': return ['pierwsza lewa', 'ostatnia lewa', 'dwie pierwsze lewy', 'dwie ostatnie lewy'][z.c]; case 'J': return z.c ? `dokładnie ${ile_(z.c, 'rakieta', 'rakiety', 'rakiet')} (walety)` : 'żadnej rakiety (waleta)'; case 'Q': return `tyle ${c} co ${kolor((z.c + 1) % 4)}, nie zero`; case 'K': return ['dokładnie 1 lewa', 'dokładnie 2 lewy', 'mniej lew niż każdy inny', 'więcej lew niż każdy inny'][z.c]; case 'X': return z.p === undefined ? 'tyle lew co gracz po lewej' : `tyle lew co ${sasiad(s, z.p)}`; case 'zero': return 'ani jednej lewy'; case 'rak': return 'każda rakieta bierze lewę (wszyscy razem)'; } }
// licznik przy zadaniu liczącym (w trakcie gry): ile już jest w lewach gracza, żeby nie liczyć w pamięci
export function licznik(s, z) { const p = z.p, L = c => s.lz[p][c], resz = c => wszystkich(c) - s.lz.reduce((a, x) => a + x[c], 0), Nn = N[s.n], kto = q => q === p && p === 0 ? 'ty' : Nn[q];
  switch (z.t) { case '2': case '10': return `masz ${L(z.c)}`; case '6': return `masz ${L(z.c)}, w grze jeszcze ${resz(z.c)}`; case '8': return `masz ${L(z.c) + L(BARWA(z.c))}`; case 'J': return `masz ${L(4)}`;
    case 'Q': { const d = (z.c + 1) % 4; return `${kolor(z.c)} ${L(z.c)} : ${kolor(d)} ${L(d)}`; } case 'X': { const q = (p + 1) % s.n; return `${kto(p)} ${s.lewy[p]} : ${Nn[q]} ${s.lewy[q]}`; }
    case 'K': return z.c < 2 ? `masz ${s.lewy[p]}` : `lewy: ${s.lewy.map((x, q) => `${kto(q)} ${x}`).join(', ')}`; }
  return ''; }
// pełny opis zadania: co dokładnie trzeba
function dlugo(s, z) { const c = kolor(z.c); switch (z.t) {
  case 'A': case '5': case '9': case 'k': return `Weź lewę, w której padnie ${karta(bierzeKarte(z))} (obojętnie, kto ją zagra).`; case '7': return `Weź lewę kartą ${karta(K(z.c, 7))}, zagraną przez siebie (ona musi wygrać lewę).`;
  case '4': return `Weź lewę własną kartą ${c} od asa do czwórki (taka karta musi wygrać lewę).`; case '2': return `Na koniec masz w swoich lewach dokładnie dwie karty ${c}.`; case '6': return `Na koniec masz w swoich lewach co najmniej sześć kart ${c}.`; case '10': return `W twoich lewach nie może być żadnej karty ${c}.`;
  case '8': return `W twoich lewach nie może być żadnej karty ${kolor(z.c)} ani ${kolor(BARWA(z.c))} (cała barwa: ${z.c === 0 || z.c === 3 ? 'czarne' : 'czerwone'}). Rakiety się nie liczą.`; case '3': return ['Weź pierwszą lewę.', 'Weź ostatnią lewę.', 'Weź dwie pierwsze lewy.', 'Weź dwie ostatnie lewy.'][z.c] + ' Inne lewy też wolno brać.';
  case 'J': return z.c ? `W twoich lewach na koniec dokładnie ${ile_(z.c, 'rakieta', 'rakiety', 'rakiet')}. Rakiety to walety, atu: W♣ < W♦ < W♥ < W♠.` : 'W twoich lewach nie może być żadnej rakiety, czyli żadnego waleta (walety to atu tej gry). Nie bierz lewy, w której ktoś zagrał waleta.';
  case 'Q': return `Na koniec w twoich lewach tyle samo kart ${c}, co ${kolor((z.c + 1) % 4)}, i co najmniej po jednej.`; case 'K': return ['Weź dokładnie jedną lewę w całej misji.', 'Weź dokładnie dwie lewy w całej misji.', 'Weź mniej lew niż każdy z pozostałych graczy.', 'Weź więcej lew niż każdy z pozostałych graczy.'][z.c];
  case 'X': return `Weź tyle samo lew, co ${z.p === undefined ? 'gracz po twojej lewej' : sasiad(s, z.p)}.`; case 'zero': return 'Ten gracz nie może wziąć żadnej lewy.'; case 'rak': return 'Każda z czterech rakiet (waletów) musi wygrać jakąś lewę; obojętnie czyją.'; } }
/** Stan zadania z po tylu lewach, ile rozegrano: 1 spełnione na pewno, -1 przepadło, 0 jeszcze nie wiadomo. */
export function stan(s, z) {
  const p = z.p, kon = s.wt.length === s.ileLew, zost = s.ileLew - s.wt.length, L = c => s.lz[p][c], resz = c => wszystkich(c) - s.lz.reduce((a, x) => a + x[c], 0), dokl = (c, x) => L(c) > x || L(c) + (kon ? 0 : resz(c)) < x ? -1 : kon || !resz(c) ? (L(c) === x ? 1 : -1) : 0, k = bierzeKarte(z), w = s.lewy[p];
  if (k !== null) return s.tk[k] === undefined ? (kon ? -1 : 0) : s.tk[k] === p ? 1 : -1;
  switch (z.t) {
    case '7': { const q = K(z.c, 7); return s.wt.some((x, i) => x === p && s.wc[i] === q) ? 1 : s.tk[q] !== undefined || kon ? -1 : 0; }
    case '4': return s.wt.some((x, i) => x === p && kol(s.wc[i]) === z.c && R(s.wc[i]) <= 4) ? 1 : kon || [1, 2, 3, 4].every(r => s.tk[K(z.c, r)] !== undefined) ? -1 : 0;
    case '2': return dokl(z.c, 2); case 'J': return dokl(4, z.c); case '10': return dokl(z.c, 0); case '8': return Math.min(dokl(z.c, 0), dokl(BARWA(z.c), 0));
    case '6': return L(z.c) >= 6 ? 1 : kon || L(z.c) + resz(z.c) < 6 ? -1 : 0;
    case 'Q': { const a = L(z.c), d = (z.c + 1) % 4, b = L(d); return kon || (!resz(z.c) && !resz(d)) ? (a === b && a ? 1 : -1) : a + resz(z.c) < Math.max(b, 1) || b + resz(d) < Math.max(a, 1) ? -1 : 0; }
    case '3': { const t = s.wt, n = s.ileLew, ma = i => t.length <= i ? 0 : t[i] === p ? 1 : -1; return z.c === 0 ? ma(0) : z.c === 1 ? ma(n - 1) : z.c === 2 ? Math.min(ma(0), ma(1)) : Math.min(ma(n - 2), ma(n - 1)); }
    case 'K': if (z.c < 2) { const x = z.c + 1; return w > x || w + zost < x ? -1 : kon ? 1 : 0; } { const in_ = s.lewy.filter((_, q) => q !== p); if (z.c === 2) return kon ? (in_.every(x => x > w) ? 1 : -1) : 0; return kon ? (in_.every(x => x < w) ? 1 : -1) : w + zost <= Math.max(...in_) ? -1 : 0; }
    case 'X': return kon ? (w === s.lewy[(p + 1) % s.n] ? 1 : -1) : 0;
    case 'zero': return w ? -1 : kon ? 1 : 0;
    case 'rak': { const zla = RAK.some(r => s.tk[r] !== undefined && !s.wc.includes(r)); return zla ? -1 : RAK.every(r => s.wc.includes(r)) ? 1 : kon ? -1 : 0; }
  }
}
// drabina: [ile kart, warunek]; warunki: ab (a przed b), pierwsze, ostatnie, zero, rak, cisza
export const MISJE = [null, [1], [2], [2, 'ab'], [3], [3, 'pierwsze'], [3, 'ostatnie'], [4], [4, 'ab'], [0, 'zero'], [4, 'cisza'], [5], [5, 'ab'], [3, 'rak'], [6]];
/** Warunek kolejności: 1, -1 albo 0. Kolejność liczy się lewami: ta sama lewa nie jest „wcześniej”. */
export function stanKolejnosci(s) { if (!['ab', 'pierwsze', 'ostatnie'].includes(s.war)) return 1; const kiedy = z => s.kiedy[bierzeKarte(z)], Z = s.zad, i = s.war === 'ostatnie' ? Z.length - 1 : 0; if (s.war === 'ab') { const a = kiedy(Z[0]), b = kiedy(Z[1]); return a !== undefined ? (b === undefined || b > a ? 1 : -1) : b !== undefined ? -1 : 0; } const x = kiedy(Z[i]), in_ = Z.filter((_, j) => j !== i).map(kiedy); if (s.war === 'pierwsze') return x !== undefined ? (in_.every(y => y === undefined || y > x) ? 1 : -1) : in_.some(y => y !== undefined) ? -1 : 0; return in_.every(y => y !== undefined) ? (x === undefined || x > Math.max(...in_) ? 1 : -1) : x !== undefined ? -1 : 0; }
const stany = s => s.zad.map(z => z.p === null ? 0 : stan(s, z));
function sprawdz(s) { const a = [...stany(s), stanKolejnosci(s)]; if (a.some(x => x < 0)) { s.koniec = true; s.ok = false; } else if (a.every(x => x > 0)) { s.koniec = true; s.ok = true; } }
function losujZadania(cel, n, los) { for (;;) { const t = tasuj(TALIA.slice(), los), w = []; let suma = 0; for (const z of t) { const v = pkt(z, n); if (suma + v > cel || (z.t === 'X' && w.some(x => x.t === 'X')) || (z.t === 'J' && z.c > 1 && w.some(x => x.t === 'J' && x.c > 1))) continue; w.push({ ...z, p: null }); if ((suma += v) === cel) return w; } } }
// meldunek: najwyższa, jedyna, najniższa
export function rodzaj(r, k) { const t = r.filter(x => kol(x) === kol(k)); return kol(k) === 4 ? null : t.length === 1 ? 'jedyna' : t.every(x => R(x) <= R(k)) ? 'najwyższa' : t.every(x => R(x) >= R(k)) ? 'najniższa' : null; }
const moznaMeld = s => s.war !== 'cisza' && !s.mel.some(x => x.p === s.tura) && s.rece[s.tura].some(k => rodzaj(s.rece[s.tura], k)), chetny = (s, k) => s.zad.find(z => z.p !== null && bierzeKarte(z) === k);
// co powie bot: cudzą kartę zadania, potem swoją pewną dziewiątkę, potem jedyną
function coMeldowac(s) { const p = s.tura, r = s.rece[p], v = k => { const z = chetny(s, k), t = rodzaj(r, k); return (z && z.p !== p ? 12 : z ? 3 : 0) + (t === 'jedyna' ? 4 : 2) + (R(k) === 9 ? 4 : R(k) === 8 ? 2 : 0) + (s.zad.some(z2 => z2.c === kol(k) && !'JKX3'.includes(z2.t) && z2.p !== p) ? 2 : 0); }; return r.filter(k => rodzaj(r, k)).reduce((a, b) => v(b) > v(a) ? b : a); }
function start(s) { s.faza = 'gra'; s.tura = s.dow; if (s.war !== 'cisza') { s.faza = 'meldunki'; s.pyt = 0; pomin(s); } }
function pomin(s) { while (s.pyt < s.n) { s.tura = (s.dow + s.pyt) % s.n; if (moznaMeld(s)) return; s.pyt++; } s.faza = 'gra'; s.tura = s.dow; }
const G = {
  id: 'crew', nazwa: 'The Crew', krotko: 'Razem z botami: każdy ma swoje zadania, prawie bez rozmów', plik: 'wybrane/tt-crew.txt',
  wersja: '3-5 osób, z pasem, bez pomocy (podawania kart) i bez wersji solo. Meldunek: przed pierwszą lewą pyta o niego każdego, później możesz go zrobić, gdy wychodzisz. Boty meldują od razu. Przegrana misja: nowe rozdanie i nowe zadania o tym samym celu.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['4', '4 osoby'], ['3', '3 osoby'], ['5', '5 osób']] }, { id: 'misje', nazwa: 'Misje', lista: [['c5', 'za punkty: cele od 2 do 5'], ['c9', 'za punkty: cele od 2 do 9'], ['c1', 'jedna misja za punkty, cel 5'], ['m', 'prosta drabina 1-14']] }],
  mecz: o => ({ n: +o.osob, poziom: o.misje === 'c1' ? 5 : o.misje === 'm' ? 1 : 2, do: { c1: 5, c5: 5, c9: 9, m: 14 }[o.misje], proby: 0, lista: [] }), kolorKarty: (s, k) => kol(k), silaKarty: (s, k) => R(k) === 11 ? 10 + S(k) : R(k),
  rozdaj(m, los) {
    const n = m.n, t = tasuj(T40.slice(), los), rece = Array.from({ length: n }, () => []); t.forEach((k, i) => rece[i % n].push(k)); const dow = rece.findIndex(r => r.includes(JP)), s = nowaGraLewowa(rece, 4, dow);
    Object.assign(s, { n, dow, ileLew: Math.floor(40 / n), war: null, tk: {}, kiedy: {}, wt: [], wc: [], lz: rece.map(() => [0, 0, 0, 0, 0]), mel: [], wybor: false, ok: null, pas: 0, kolejka: 0, zagrane: rece.map(() => []), wie: rece.map((_, p) => p === dow ? [] : [{ p: dow, k: JP }]), faza: 'zadania' });
    if (m.o.misje === 'm') { const [x, w] = MISJE[m.poziom]; s.war = w || null; s.zad = tasuj(talia(1, 9), los).slice(0, x).map(k => ({ t: 'k', k, c: S(k), p: null })); if (w === 'zero') s.zad = [{ t: 'zero', c: 0, p: Math.floor(los() * n) }]; if (w === 'rak') s.zad.push({ t: 'rak', c: 0, p: dow }); if (!x) start(s); } else s.zad = losujZadania(m.poziom, n, los);
    s.pasWolno = s.zad.filter(z => z.p === null).length < n; return s;
  },
  wLewie: s => s.n,
  ruchy(s) {
    if (s.faza === 'zadania') { const L = s.zad.map((z, i) => z.p === null ? 'Z' + i : null).filter(Boolean); if (s.pasWolno && s.n - 1 - s.kolejka >= L.length) L.push('pas'); return L; }
    const r = s.rece[s.tura]; if (s.wybor) return r.filter(k => rodzaj(r, k)); if (s.faza === 'meldunki') return ['melduj', 'później']; const L = doKoloru(G, s).slice(); if (!s.lewa.length && moznaMeld(s)) L.push('melduj'); return L;
  },
  graj(s, r) {
    const p = s.tura;
    if (s.faza === 'zadania') { if (r !== 'pas') s.zad[+r.slice(1)].p = p; s.kolejka++; if (s.zad.every(z => z.p !== null)) start(s); else s.tura = (p + 1) % s.n; return; }
    if (r === 'melduj') { s.wybor = true; return; }
    if (s.wybor) { s.mel.push({ p, k: r, r: rodzaj(s.rece[p], r) }); for (let q = 0; q < s.n; q++) if (q !== p) dowiedz(s, q, p, r); s.wybor = false; if (s.faza === 'gra') return; }
    if (s.faza === 'meldunki') { s.pyt++; pomin(s); return; }
    s.zagrane[p].push(r); const w = poloz(G, s, r); if (w < 0) return; const t = s.ost.lewa; s.wc.push(bierze(G, s, t).k); s.wt.push(w); for (const x of t) { s.tk[x.k] = w; s.kiedy[x.k] = s.wt.length; s.lz[w][kol(x.k)]++; } sprawdz(s);
  },
  wynik(s) { const a = stany(s); return { punkty: Array(s.n).fill(s.ok ? 1 : 0), opis: `<strong>Misja ${s.ok ? 'wykonana' : 'nieudana'}</strong>${s.ok ? '' : `<br>przepadło: ${[...s.zad.filter((_, i) => a[i] < 0).map(z => `${z.t === 'rak' ? '' : N[s.n][z.p] + ': '}${krotko(s, z)}`), ...(stanKolejnosci(s) < 0 ? ['kolejność zadań'] : [])].join('; ')}`}` }; },
  ocena(s) { const a = [...stany(s), stanKolejnosci(s)], x = s.ok ? 100 : 12 * ile(a, y => y > 0) / a.length; return Array(s.n).fill(x); },
  zamknij(m, s) { m.lista.push({ c: m.poziom, ok: s.ok }); m.proby++; if (s.ok) m.poziom++; }, koniecMeczu: m => m.poziom > m.do ? { wygrana: true, tekst: `${m.o.misje === 'm' ? 'Drabina 1-14' : `Cel ${m.do}`}: ${ile_(m.proby, 'próba', 'próby', 'prób')}` } : null,
  tytul: m => `${m.o.misje === 'm' ? 'Misja' : 'Cel'} ${Math.min(m.poziom, m.do)} z ${m.do}`, bezPunktow: true, bezKonca: true, jednostka: 'szansa na misję, w procentach',
  zapisHTML: m => `<p>Prób: <b>${m.proby}</b>.</p><table><tr><th>próba</th><th>${m.o.misje === 'm' ? 'misja' : 'cel'}</th><th></th></tr>${m.lista.map((x, i) => `<tr><td>${i + 1}</td><td>${x.c}</td><td>${x.ok ? 'wykonana' : 'nie'}</td></tr>`).join('')}</table>`,
  losuj: (s, kto, los) => losujRece(G, s, kto, los, { moze: p => { const x = s.mel.find(y => y.p === p); if (!x) return null; const c = kol(x.k), r = R(x.k); return x.r === 'jedyna' ? k => kol(k) !== c : x.r === 'najwyższa' ? k => kol(k) !== c || R(k) < r : k => kol(k) !== c || R(k) > r; } }),
  szybki(s, L, los) {
    if (s.faza === 'zadania') return L[Math.floor(los() * L.length)]; if (s.wybor) return coMeldowac(s); if (s.faza === 'meldunki') return 'później'; const k = L.filter(x => typeof x === 'number'), los_ = t => t[Math.floor(los() * t.length)]; if (k.length === 1) return k[0]; if (los() < .25) return los_(k);
    const p = s.tura, v = x => G.silaKarty(s, x) + (kol(x) === 4 ? 20 : 0), cudze = x => { const z = chetny(s, x); return z && z.p !== p && s.tk[x] === undefined; }, spok = k.filter(x => !cudze(x)), B = spok.length ? spok : k, min = t => t.reduce((a, b) => v(b) < v(a) ? b : a), max = t => t.reduce((a, b) => v(b) > v(a) ? b : a), zero = s.zad.some(z => z.p === p && (z.t === 'zero' || (z.t === 'K' && z.c === 2) || z.t === '8' || z.t === '10'));
    if (!s.lewa.length) { if (zero) return min(B); const m = k.filter(x => { const z = chetny(s, x); return z && z.p === p && R(x) >= 7; }); if (m.length && los() < .5) return m[0]; return los_(B); }
    const w = bierze(G, s), chce = s.lewa.map(x => chetny(s, x.k)).find(Boolean), b = k.filter(x => bije(G, s, x, w.k)), nie = k.filter(x => !bije(G, s, x, w.k)), ostatni = s.lewa.length === s.n - 1;
    if (chce && chce.p === p && b.length) return ostatni ? min(b) : max(b); const dar = nie.filter(x => { const z = chetny(s, x); return z && z.p === w.p; }); if (dar.length && (ostatni || los() < .6)) return dar[0]; const moje = k.filter(x => { const z = chetny(s, x); return z && z.p === p && b.includes(x); }); if (moje.length && (ostatni || los() < .4)) return moje[0];
    if (chce || zero) { const t = nie.filter(x => !cudze(x)); return t.length ? max(t) : nie.length ? min(nie) : min(b); } return los_(B);
  },
  kandydaci: (s, L) => s.wybor ? [coMeldowac(s)] : s.faza === 'meldunki' ? ['melduj'] : s.faza === 'gra' ? L.filter(x => x !== 'melduj') : L,
  etykieta: (s, r) => r[0] === 'Z' ? `${krotko(s, s.zad[+r.slice(1)])}${s.zad[+r.slice(1)].t === 'k' ? numer(s, +r.slice(1)) : ` (${pkt(s.zad[+r.slice(1)], s.n)})`}` : r === 'melduj' ? 'Meldunek' : r === 'później' ? 'Nie teraz' : 'Pas',
  opis: (s, r) => s.faza === 'zadania' ? (r === 'pas' ? 'pas' : `bierze: ${krotko(s, s.zad[+r.slice(1)])}`) : s.wybor ? `meldunek ${karta(r)} ${rodzaj(s.rece[s.tura], r)}` : null, etap: s => s.wybor ? 'wybor' : s.faza, testM: 60,
  widok(s, ja, U) {
    const a = stany(s), moje = p => s.zad.map((z, i) => z.p !== p || z.t === 'rak' ? null : `<span class="zad${a[i] > 0 ? ' ok' : a[i] < 0 ? ' zle' : ''}">${a[i] > 0 ? '✓ ' : a[i] < 0 ? '✗ ' : ''}${krotko(s, z)}${z.t === 'k' ? numer(s, i) : ''}${s.faza !== 'zadania' && licznik(s, z) ? ` <small class="licz">(${licznik(s, z)})</small>` : ''}</span>`).filter(Boolean).join(' '), g = {};
    for (let p = 0; p < s.n; p++) { const x = s.mel.find(y => y.p === p); g[p] = { rola: p === s.dow ? 'dowódca' : '', info: `${s.faza === 'zadania' ? '' : lewT(s.lewy[p])}${x ? ` · ${s.tk[x.k] === undefined && !s.lewa.some(y => y.k === x.k) ? `ma ${karta(x.k)} (${x.r})` : `<s>${karta(x.k)}</s> ${x.r}`}` : ''}<br>${moje(p)}`, karty: p !== ja && s.koniec ? U.tekst(s.rece[p], POKAZ) : '' }; }
    const wolne = s.zad.filter(z => z.p === null), war = { ab: s.zad.length > 2 ? 'Zadanie 1 przed zadaniem 2, reszta w dowolnej kolejności.' : 'Zadanie 1 przed zadaniem 2.', pierwsze: 'Zadanie 1 przed wszystkimi pozostałymi (te w dowolnej kolejności).', ostatnie: `Zadanie ${s.zad.length} po wszystkich pozostałych (te w dowolnej kolejności).`, cisza: 'Bez meldunków.', rak: 'Każda rakieta (walet) ma wziąć lewę.', zero: 'Jeden gracz nie może wziąć żadnej lewy.' }[s.war] || '';
    return { info: [`lewa ${Math.min(s.wt.length + (s.koniec ? 0 : 1), s.ileLew)} z ${s.ileLew}`], gracze: g, srodek: (war ? `<div class="opis">${war}</div>` : '') + (s.faza === 'zadania' ? `<div class="wynik">Do rozdania: ${wolne.map(z => krotko(s, z) + (z.t === 'k' ? numer(s, s.zad.indexOf(z)) : '')).join('; ')}</div>` : s.faza === 'gra' ? srodekLewy(s, U, s.n, ja) : ''), reka: s.koniec ? U.tekst(s.rece[ja], POKAZ) : U.reka(s.rece[ja], POKAZ),
      pytanie: s.faza === 'zadania' ? 'Które zadanie bierzesz?' + (s.zad[0].t === 'k' ? '' : ' (w nawiasie trudność)') : s.wybor ? 'Dotknij karty, którą ogłaszasz: najwyższą, jedyną albo najniższą w kolorze.' : s.faza === 'meldunki' ? 'Chcesz ogłosić jedną kartę? Raz na misję.' : '' };
  },
  wyjasnij(s, ja) { const N0 = N[s.n], a = stany(s), wl = s.zad.map((z, i) => `${z.p === null ? 'do wzięcia' : z.t === 'rak' ? 'wszyscy' : N0[z.p]}: <b>${krotko(s, z)}</b>${numer(s, i)}. ${dlugo(s, z)}${a[i] > 0 ? ' Spełnione.' : a[i] < 0 ? ' Już przepadło.' : ''}${z.p === null && z.t !== 'k' ? ` Trudność ${pkt(z, s.n)}.` : ''}`);
    return [...wl, 'Gracie razem: misja udana, gdy wszystkie zadania spełnione. Rakiety (walety) to atu; trzeba dokładać do koloru wyjścia.', ...(s.war === 'cisza' ? [] : ['Meldunek: raz na misję pokazujesz jedną kartę (nie rakietę) i mówisz, czy jest twoja najwyższa, jedyna czy najniższa w tym kolorze.']), ...(s.faza === 'zadania' && s.pasWolno ? ['Pas: zadań jest mniej niż graczy, więc wolno nie brać; po jednej kolejce wszystkie muszą być rozdane.'] : [])]; },
  karty: s => [...s.rece.flat(), ...s.zeszlo], talia: T40,
};
const POKAZ = { grupa: kol, sila: k => R(k) === 11 ? 10 + S(k) : R(k), kolejnosc: [4, 3, 2, 0, 1] };
const numer = (s, i) => (s.war === 'ab' && i < 2) || (s.war === 'pierwsze' && !i) || (s.war === 'ostatnie' && i === s.zad.length - 1) ? ` [${i + 1}]` : '';
export default G;
