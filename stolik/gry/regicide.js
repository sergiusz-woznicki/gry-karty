// Regicide (koop 1-4): wspólne bicie dwunastu figur kartami z ręki; moce kolorów. Zasady: gry/wybrane/tt-regicide.txt (oficjalne).
import { S, R, K, talia, karta, kart, usun } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const JOK = k => S(k) === 4, FIG = k => !JOK(k) && R(k) >= 11, MAX = { 1: 8, 2: 7, 3: 6, 4: 5 }, ZYC = { 11: 20, 12: 30, 13: 40 }, ATK = { 11: 10, 12: 15, 13: 20 }, NAZ = ['♣ trefl', '♦ karo', '♥ kier', '♠ pik'];
const war = k => JOK(k) ? 0 : FIG(k) ? ATK[R(k)] : R(k);
const losS = s => () => { s.ziarno = (s.ziarno * 1103515245 + 12345) % 2147483648; return s.ziarno / 2147483648; };
const suma = g => g.reduce((a, k) => a + war(k), 0), sumaReki = h => h.reduce((a, k) => a + (JOK(k) ? 0 : war(k)), 0);
// zestawy: pojedyncza karta; ta sama wartość (2-4 karty, suma do 10); as z jedną dowolną kartą (nie jokerem); joker sam (3-4 os)
function zestawy(h) { const L = [], nj = h.filter(k => !JOK(k));
  for (const k of h) L.push([k]);
  for (let v = 2; v <= 5; v++) { const t = nj.filter(k => !FIG(k) && R(k) === v); for (let m = 3; m < 1 << t.length; m++) { const g = t.filter((_, i) => m >> i & 1); if (g.length >= 2 && suma(g) <= 10) L.push(g); } }
  const asy = nj.filter(k => R(k) === 1); for (const a of asy) for (const k of nj) if (k !== a && !(R(k) === 1 && k < a)) L.push([a, k]);
  return L.filter(g => g.length === 1 || !g.some(JOK)); }
function wrog(s) { s.wr = s.zamek.shift() ?? null; s.obr = 0; s.tarcza = 0; s.pikUkryty = 0; s.jokerAkt = false; s.przeciw = []; if (s.wr === null) { s.koniec = true; s.wygrana = true; } }
const atak = s => Math.max(0, ATK[R(s.wr)] - s.tarcza), zycie = s => ZYC[R(s.wr)];
const odporny = (s, c) => !s.jokerAkt && S(s.wr) === c;
function dobierz(s, p, ile) { for (let i = 0; i < ile && s.karczma.length && s.rece[p].length < s.max; i++) s.rece[p].push(s.karczma.shift()); if (s.znaneGora) s.znaneGora--; }
function zagraj(s, g) { const p = s.tura, X = suma(g), kol = new Set(g.filter(k => !JOK(k)).map(S)); for (const k of g) usun(s.rece[p], k); s.przeciw.push(...g); s.pasy[p] = false; s.ost = { p, g };
  if (g.length === 1 && JOK(g[0])) { s.jokerAkt = true; s.tarcza += s.pikUkryty; s.pikUkryty = 0; s.faza = 'kto'; return; }
  if (kol.has(2) && !odporny(s, 2)) { const o = tasuj(s.odrz, losS(s)); s.karczma.push(...o.splice(0, X)); s.odrz = o; }
  if (kol.has(1) && !odporny(s, 1)) { let ile = X, q = p, puste = 0; while (ile > 0 && s.karczma.length && puste < s.n) { if (s.rece[q].length < s.max) { s.rece[q].push(s.karczma.shift()); if (s.znaneGora) s.znaneGora--; ile--; puste = 0; } else puste++; q = (q + 1) % s.n; } }
  if (kol.has(3)) { if (odporny(s, 3)) s.pikUkryty += X; else s.tarcza += X; }
  s.obr += X * (kol.has(0) && !odporny(s, 0) ? 2 : 1);
  if (s.obr >= zycie(s)) { const w = s.wr; s.odrz.push(...s.przeciw); if (s.obr === zycie(s)) { s.karczma.unshift(w); s.znaneGora++; } else s.odrz.push(w); s.zabite.push(w); s.pauza++; wrog(s); if (!s.koniec) { s.faza = 'atak'; sprawdz(s); } return; }
  s.faza = 'oddaj'; s.oddane = 0; s.pauza++; if (!atak(s)) return dalej(s); if (sumaReki(s.rece[p]) < atak(s)) { s.koniec = true; s.czemu = `${s.n > 1 ? 'gracz nie mógł' : 'nie mogłeś'} zapłacić za cios (${atak(s)})`; } }
function dalej(s, q = (s.tura + 1) % s.n) { s.tura = q; s.faza = 'atak'; sprawdz(s); }
const mozePas = s => s.n > 1 && !s.pasy.every((x, q) => q === s.tura || x);
function sprawdz(s) { if (!s.rece[s.tura].length && !mozePas(s) && !(s.n === 1 && s.jokery)) { s.koniec = true; s.czemu = 'pusta ręka i nie wolno spasować'; } }
const G = {
  id: 'regicide', nazwa: 'Regicide', krotko: 'Koop albo solo: wspólnie bijecie dwanaście figur kartami z ręki, kolory dają moce', plik: 'wybrane/tt-regicide.txt',
  wersja: 'pełne zasady. Partnerzy to boty: znają tylko swoje karty. Solo z dwoma jokerami obok i medalem za wygraną.',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['1', 'solo (ręka 8)'], ['2', 'ty i bot (ręka 7)'], ['3', 'ty i dwa boty (ręka 6, 1 joker)'], ['4', 'ty i trzy boty (ręka 5, 2 jokery)']] }],
  mecz: o => ({ n: +o.osob }), nazwy: m => m.n === 1 ? ['Ty'] : m.n === 2 ? ['Ty', 'Bot'] : ['Ty', ...Array.from({ length: m.n - 1 }, (_, i) => 'Bot ' + (i + 1))],
  rozdaj(m, l) { const n = m.n, zamek = [11, 12, 13].flatMap(r => tasuj([0, 1, 2, 3].map(c => K(c, r)), l)), jok = n === 3 ? [K(4, 1)] : n === 4 ? [K(4, 1), K(4, 2)] : [];
    const s = { n, max: MAX[n], zamek, karczma: tasuj([...talia(1, 10), ...jok], l), odrz: [], rece: Array.from({ length: n }, () => []), pasy: Array(n).fill(false), jokery: n === 1 ? 2 : 0, wr: null, zabite: [], znaneGora: 0, przeciw: [], faza: 'atak', ost: null, czemu: '', ziarno: Math.floor(l() * 1e9), tura: 0, pauza: 0, koniec: false, wygrana: false };
    for (let p = 0; p < n; p++) dobierz(s, p, s.max); wrog(s); return s; },
  ruchy(s) { if (s.koniec) return []; const h = s.rece[s.tura];
    if (s.faza === 'kto') return Array.from({ length: s.n }, (_, q) => 'n' + q);
    if (s.faza === 'oddaj') return [...(s.n === 1 && s.jokery && !s.oddane ? ['joker'] : []), ...h.filter(k => !JOK(k) || s.oddane < atak(s))];
    return [...zestawy(h).filter(g => !(JOK(g[0]) && g.length === 1 && s.n < 3)).map(g => ({ g })), ...(mozePas(s) ? ['pas'] : []), ...(s.n === 1 && s.jokery ? ['joker'] : [])]; },
  graj(s, x) {
    if (x === 'joker') { s.jokery--; s.odrz.push(...s.rece[0]); s.rece[0] = []; dobierz(s, 0, 8); s.ost = { joker: 1 }; if (s.faza === 'oddaj' && sumaReki(s.rece[0]) < atak(s)) { s.koniec = true; s.czemu = `nie mogłeś zapłacić za cios (${atak(s)})`; } if (s.faza === 'atak') sprawdz(s); return; }
    if (s.faza === 'kto') { s.pauza++; return dalej(s, +x.slice(1)); }
    if (x === 'pas') { s.pasy[s.tura] = true; s.ost = { p: s.tura, pas: 1 }; s.faza = 'oddaj'; s.oddane = 0; s.pauza++; if (!atak(s)) return dalej(s); if (sumaReki(s.rece[s.tura]) < atak(s)) { s.koniec = true; s.czemu = 'gracz nie mógł zapłacić za cios'; } return; }
    if (s.faza === 'oddaj') { s.odrz.push(usun(s.rece[s.tura], x)); s.oddane += JOK(x) ? 0 : war(x); if (s.oddane >= atak(s)) dalej(s); return; }
    const ile = s.zabite.length; zagraj(s, x.g); if (s.zabite.length > ile) s.ost.pada = s.zabite.at(-1); },
  zdarzenia: (s, r, przed) => s.ost && s.ost !== przed && s.ost.pada !== undefined ? [`<b>${karta(s.ost.pada)} pokonany</b>`] : [], jawny: () => true,
  medal: s => s.n === 1 ? s.jokery + 1 : 1,
  wynik(s) { const md = s.wygrana ? (s.n === 1 ? ['brąz', 'srebro', 'złoto'][s.jokery] : '') : ''; return { punkty: Array(s.n).fill(s.wygrana ? G.medal(s) : 0), opis: s.wygrana ? `<strong>Wygrana${md ? ': ' + md : ''}</strong>` : `<strong>Przegrana</strong>: ${s.czemu}; pokonanych figur ${s.zabite.length} z 12` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] > 0 ? 'Wygrana' : 'Przegrana' } : null,
  losuj(s, kto, l) { const d = kopia(s), g = d.znaneGora, pula = tasuj([...d.karczma.slice(g), ...d.rece.flatMap((h, p) => p === kto ? [] : h)], l); for (let p = 0; p < d.n; p++) if (p !== kto) d.rece[p] = pula.splice(0, d.rece[p].length); d.karczma = [...d.karczma.slice(0, g), ...pula]; d.ziarno = Math.floor(l() * 1e9); return d; },
  ocena: s => Array(s.n).fill(s.wygrana ? 100 + 10 * G.medal(s) : s.zabite.length * 6 + (s.wr ? Math.min(1, s.obr / zycie(s)) * 5 : 0) - (s.koniec ? 0 : 0)),
  szybki(s, L, l) { if (l() < .1) return L[Math.floor(l() * L.length)]; let b = L[0], bv = -1e9; for (const x of L) { const v = oko(s, x) + l(); if (v > bv) { bv = v; b = x; } } return b; },
  kandydaci: (s, L) => L.length <= 12 ? L : L.map(x => [oko(s, x), x]).sort((a, b) => b[0] - a[0]).slice(0, 12).map(x => x[1]),
  tokeny: (s, x) => typeof x === 'object' ? x.g.map(k => 'k' + k) : null,
  etykieta: (s, x) => x === 'pas' ? 'Pas' : x === 'joker' ? `Joker: nowa ręka (zostało ${s.jokery})` : typeof x === 'number' ? `odrzuć ${karta(x)}` : /^n\d$/.test(x) ? `Następny: ${G.nazwy({ n: s.n })[+x[1]]}` : `${x.g.map(karta).join(' ')}`,
  potwierdz: (s, x) => typeof x === 'number' ? 'Odrzuć' : `Zagraj (${suma(x.g)})`,
  opis: (s, x) => typeof x === 'object' ? `${x.g.map(karta).join(' ')} (${suma(x.g)})` : x === 'pas' ? 'pas' : x === 'joker' ? 'joker, nowa ręka' : typeof x === 'number' ? `odrzucona ${karta(x)}` : `następny: ${G.nazwy({ n: s.n })[+x[1]]}`,
  kolumny: s => s.faza === 'kto' ? 4 : 0,
  etap: s => s.faza, bezPunktow: true, bezDziennika: true, jednostka: 'wygrana (solo: medal 1-3)', tytul: () => 'Regicide', testM: 6,
  widok(s, ja, U, m) {
    const N = G.nazwy(m || { n: s.n }), gr = {}; for (let p = 1; p < s.n; p++) gr[p] = { info: `${kart(s.rece[p].length)}${s.pasy[p] ? ', spasował' : ''}` };
    const w = s.wr;
    const wr = w === null ? '' : `<div class="wynik"><span class="karta pole">${karta(w)}</span> życie <b>${zycie(s) - s.obr}</b>/${zycie(s)}, atak <b>${atak(s)}</b>${s.tarcza ? ` (tarcza ${s.tarcza})` : ''}<br><small class="nagl">odporny na ${NAZ[S(w)]}${U.mocKol(S(w))}${s.jokerAkt ? ' — zniesione jokerem' : ''}</small></div>`;
    return { info: [`zamek <b>${s.zamek.length}</b>`, `karczma ${s.karczma.length}`, `odrzucone ${s.odrz.length}`, ...(s.n === 1 ? [`jokery ${s.jokery}`] : [])], gracze: gr,
      srodek: `${wr}`, reka: U.reka(s.rece[ja]),
      pytanie: s.koniec || s.tura !== ja ? '' : s.faza === 'oddaj' ? `Wróg oddaje: odrzuć karty warte razem co najmniej ${atak(s)} (już ${s.oddane}).` : s.faza === 'kto' ? 'Joker: kto gra następny?' : 'Zagraj kartę albo zestaw (zaznacz karty).' };
  },
  wyjasnij: s => ['Bijecie figury z zamku: walet (atak 10, życie 20), dama (15, 30), król (20, 40). Obrażenia sumują się między graczami. Dobity dokładnie trafia na wierzch karczmy jako wasza karta.', 'Zagrywasz kartę albo zestaw: ta sama wartość o sumie do 10 (np. 3 3 3), albo as (1) z jedną dowolną kartą. Moce kolorów w wysokości sumy: ♥ leczenie (z odrzuconych pod spód karczmy), ♦ dobieranie (po kolei, po jednej), ♣ podwójne obrażenia, ♠ tarcza (atak wroga mniejszy). Wróg jest odporny na swój kolor.', 'Wróg przeżył: oddaje cios. Odrzucasz karty warte razem co najmniej jego atak. Nie masz tyle: przegrana.', ...(s && s.n === 1 ? ['Solo: dwa jokery obok. Każdy raz: odrzuć rękę i dobierz 8 (na początku tury albo przed płaceniem). Medal: złoto bez jokerów, srebro z jednym, brąz z dwoma.'] : ['Joker (3-4 os): sam, znosi odporność, wskazujesz następnego. Pas wolno, chyba że wszyscy pozostali spasowali ostatnio.'])],
  karty: s => [...s.zamek, ...(s.wr === null ? [] : [s.wr]), ...s.karczma, ...s.odrz, ...s.rece.flat(), ...s.przeciw], talia: s => [...talia(1, 13), ...(s.n === 3 ? [K(4, 1)] : s.n === 4 ? [K(4, 1), K(4, 2)] : [])],
};
// ocena ruchu na oko: dobicie dokładne najlepsze, potem obrażenia i moce; płacenie najtańszymi kartami
function oko(s, x) { if (x === 'pas') return -3; if (x === 'joker') return -8 + (sumaReki(s.rece[0]) < 15 ? 6 : 0); if (/^n\d$/.test(x)) return s.rece[+x[1]].length;
  if (typeof x === 'number') { const zost = atak(s) - s.oddane, v = JOK(x) ? 0 : war(x); return (v >= zost ? 20 - (v - zost) : v) - (FIG(x) ? 4 : 0); }
  const g = x.g, X = suma(g), kol = new Set(g.filter(k => !JOK(k)).map(S)), dmg = X * (kol.has(0) && !odporny(s, 0) ? 2 : 1), zost = zycie(s) - s.obr;
  if (JOK(g[0])) return -2; let v = dmg >= zost ? (dmg === zost ? 40 : 25 - (dmg - zost) * .5) : dmg * .8;
  if (kol.has(1) && !odporny(s, 1)) v += Math.min(X, s.max * s.n - s.rece.reduce((a, h) => a + h.length, 0)) * .6; if (kol.has(3) && !odporny(s, 3)) v += Math.min(X, atak(s)) * .7; if (kol.has(2) && !odporny(s, 2)) v += Math.min(X, s.odrz.length) * .3;
  const resz = sumaReki(s.rece[s.tura]) - X; if (dmg < zost && resz < atak(s) - (kol.has(3) && !odporny(s, 3) ? X : 0)) v -= 30; return v; }
export default G;
