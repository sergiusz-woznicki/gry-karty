// Peasant's Revolt (solo): sekwens z ręki, poparcie daje dobieranie, na koniec szturm na Tower. Zasady: gry/wybrane/solo-peasants-revolt.txt
// (oryginał ze zdjęciami: _ref/tt+solo/PeasantsRevolt.pdf).
import { S, R, talia, karta, kart, usun } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';

const FIG = k => R(k) >= 11, PREMIA = k => Math.max(0, R(k) - 11); // J 0, Q +1, K +2; as = 1
const PELNA = talia(1, 13);
const losS = s => () => { s.ziarno = (s.ziarno * 1103515245 + 12345) % 2147483648; return s.ziarno / 2147483648; };
const pasuje = (s, k) => !s.seq.length || Math.abs(R(k) - R(s.seq.at(-1).k)) <= 1;
export const zagrane = s => s.seq.reduce((a, x) => a + (x.w ? 0 : 1), 0);
const gotowe = s => !s.chl.length && zagrane(s) >= s.cel;
const ilePoparcia = (s, r) => s.tab.reduce((a, t) => a + t.reduce((b, k) => b + (R(k) === r ? 1 : 0), 0), 0);

function dobierz(s, n) { while (n-- > 0) { if (!s.talia.length) { if (!s.odrz.length) return; s.talia = tasuj(s.odrz, losS(s)); s.odrz = []; } s.reka.push(s.talia.pop()); } }
function przegrana(s, czemu) { s.koniec = true; s.wygrana = false; s.czemu = czemu; }
function start(s) { s.cel = s.fig.length ? Math.max(...s.chl.map(R)) + s.fig.reduce((a, k) => a + PREMIA(k), 0) : R(s.chl[0]); s.ile = 0; s.faza = s.reka.length ? 'wymiana' : 'gra'; }
function szturm(s) {
  s.szturm = true; s.fig.push(...s.tower.filter(FIG)); s.chl.push(...s.tower.filter(k => !FIG(k))); s.tower = [];
  if (!s.fig.length && !s.chl.length) { s.koniec = true; s.wygrana = true; return; }
  if (s.chl.length < s.fig.length) return przegrana(s, `na szturm za mało kart liczbowych (${s.chl.length} na ${s.fig.length} figur)`);
  start(s);
}
// następne wyzwanie: karty liczbowe aż po jednej na każdą figurę; talia kończy się wcześniej: odkryte idą do szturmu
function wyzwanie(s) {
  s.seq = []; s.fig = []; s.chl = [];
  while (s.wyz.length) { const k = s.wyz.pop(); (FIG(k) ? s.fig : s.chl).push(k); if (s.chl.length && s.chl.length >= s.fig.length) return start(s); }
  szturm(s);
}

const G = {
  id: 'revolt', nazwa: 'Peasant’s Revolt', krotko: 'Solo: chłopi Wata Tylera zbierają poparcie i szturmują Tower sekwensami kart', plik: 'wybrane/solo-peasants-revolt.txt',
  wersja: 'zasady autora, także stałe przygotowanie. Bez wariantów z jokerami.',
  opcje: [
    { id: 'poparcie', nazwa: 'Poparcie na start', lista: [['7', '7 kart (zwykle)'], ['10', '10 kart (dużo łatwiej)'], ['5', '5 kart (bardzo trudno)']] },
    { id: 'przyg', nazwa: 'Przygotowanie', lista: [['zwykle', 'zwykłe'], ['stale', 'stałe: 6 figur w Tower, najpierw 5 wyzwań chłopskich']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) {
    const n = +(m.o.poparcie || 7), tab = [[], [], [], []], tal = [], tower = []; let wyz;
    if (m.o.przyg === 'stale') {
      const li = tasuj(PELNA.filter(k => !FIG(k)), l), fi = tasuj(PELNA.filter(FIG), l);
      for (const k of li.splice(0, n)) tab[S(k)].push(k);
      tal.push(...li.splice(0, 10)); const gora = li.splice(0, 5); tower.push(...fi.splice(0, 6)); wyz = [...tasuj([...li, ...fi], l), ...gora]; // wierzch talii = koniec tablicy
    } else {
      wyz = tasuj(PELNA.slice(), l); const liczbowa = () => { let k = wyz.pop(); while (FIG(k)) { tower.push(k); k = wyz.pop(); } return k; };
      for (let i = 0; i < n; i++) { const k = liczbowa(); tab[S(k)].push(k); }
      for (let i = 0; i < 10; i++) tal.push(liczbowa());
    }
    const s = { tab, talia: tasuj(tal, l), reka: [], odrz: [], wyz, tower, zbite: [], fig: [], chl: [], seq: [], cel: 0, ile: 0, faza: 'gra', ost: '', pokonane: 0, szturm: false, ziarno: Math.floor(l() * 1e9), tura: 0, pauza: 0, koniec: false, wygrana: false, czemu: '' };
    dobierz(s, 5); wyzwanie(s); return s;
  },
  ruchy(s) {
    if (s.koniec) return [];
    const bierz = s.tab.filter(t => t.length).map(t => ({ t: 'bierz', k: t.at(-1) }));
    if (s.faza === 'sprzataj') return ['poparcie', 'tower', ...bierz];
    if (s.faza === 'wymiana') return [...s.reka.map(k => ({ t: 'wymien', k })), 'dosc', ...bierz];
    const L = [...s.chl.filter(k => pasuje(s, k)).map(k => ({ t: 'wyzwanie', k })), ...(s.seq.length ? s.reka.filter(k => pasuje(s, k)).map(k => ({ t: 'graj', k })) : [])];
    const utknal = !L.length;
    if (gotowe(s)) L.push('koniec'); else if (!s.fig.length) L.push('pas'); else if (utknal) L.push('poddaj');
    return [...L, ...bierz];
  },
  graj(s, x) {
    if (x.t === 'bierz') { const t = s.tab[S(x.k)]; if (t.at(-1) !== x.k) throw new Error('nie ta karta poparcia'); s.reka.push(t.pop()); return; }
    if (x.t === 'wymien') { s.odrz.push(usun(s.reka, x.k)); s.ile++; return; }
    if (x === 'dosc') { s.faza = 'gra'; dobierz(s, s.ile); if (s.ile) s.ost = `wymienione ${kart(s.ile)}`; s.ile = 0; return; }
    if (x.t === 'wyzwanie') { s.seq.push({ k: usun(s.chl, x.k), w: 1 }); return; }
    if (x.t === 'graj') { const n = ilePoparcia(s, R(x.k)), przed = s.reka.length - 1; s.seq.push({ k: usun(s.reka, x.k), w: 0 }); dobierz(s, n); s.ost = n ? `za ${karta(x.k)} dobrane ${kart(s.reka.length - przed)}` : ''; return; }
    if (x === 'pas') { s.odrz.push(...s.seq.map(e => e.k), ...s.chl); s.ost = 'chłopi porzuceni'; return wyzwanie(s); }
    if (x === 'poddaj') return przegrana(s, s.szturm ? `szturm odparty (${zagrane(s)} z ${s.cel} kart)` : `wojsko króla nie do przejścia (${zagrane(s)} z ${s.cel} kart)`);
    if (x === 'koniec') {
      s.pokonane++; if (s.szturm) { s.koniec = true; s.wygrana = true; return; }
      s.zbite.push(...s.fig); s.fig = []; s.odrz.push(...s.seq.slice(1, -1).map(e => e.k)); s.seq = [s.seq[0], s.seq.at(-1)]; s.faza = 'sprzataj'; s.ost = ''; return;
    }
    const k = s.seq.shift().k; if (x === 'tower') s.tower.push(k); else s.tab[S(k)].push(k);
    if (!s.seq.length) wyzwanie(s);
  },
  wynik(s) { return { punkty: [s.wygrana ? 1 : 0], opis: s.wygrana ? '<strong>Wygrana</strong>: Tower zdobyta, król Ryszard w niewoli' : `<strong>Przegrana</strong>: ${s.czemu}. Pokonane wyzwania: ${s.pokonane}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] > 0 ? 'Wygrana' : 'Przegrana' } : null,
  // ukryta jest tylko kolejność obu talii (skład widać: talia chłopów dostaje karty odkryte)
  losuj(s, kto, l) { const d = kopia(s); tasuj(d.wyz, l); tasuj(d.talia, l); d.ziarno = Math.floor(l() * 1e9); return d; },
  ocena: s => [(s.wygrana ? 200 : 0) + (s.szturm ? 40 : 0) - s.wyz.length + s.pokonane + Math.min(s.tower.filter(k => !FIG(k)).length, 6)],
  szybki: (s, L) => L.length === 1 ? L[0] : wybor(s, L, 6),
  rada: s => s.koniec ? null : wybor(s, G.ruchy(s), 30), // dogrywki na każdy ruch sprawdzone: grają gorzej (szum), zostaje sam plan
  tokeny: (s, x) => ['k' + x.k],
  etykieta(s, x) {
    if (x === 'dosc') return s.ile ? `Dobierz ${kart(s.ile)}` : 'Bez wymiany';
    if (x === 'pas') return 'Porzuć chłopów';
    if (x === 'koniec') return s.szturm ? 'Zdobądź Tower' : 'Pokonane';
    if (x === 'poddaj') return 'Poddaj się';
    if (x === 'poparcie' || x === 'tower') return `${karta(s.seq[0].k)} ${x === 'tower' ? 'na szturm' : 'do poparcia'}`;
    return x.t === 'bierz' ? `weź z poparcia ${karta(x.k)}` : x.t === 'wymien' ? `odrzuć ${karta(x.k)}` : x.t === 'wyzwanie' ? `dołóż ${karta(x.k)} z wyzwania` : karta(x.k);
  },
  opis: (s, x) => G.etykieta(s, x),
  etap: s => s.szturm ? 'szturm' : 'gra', bezPunktow: true, bezDziennika: true, jednostka: 'postęp', bezOcen: true, tytul: (m, s) => s.szturm ? 'szturm na Tower' : 'marsz na Londyn', testM: 12,
  widok(s, ja, U) {
    const faza = s.koniec ? '' : s.faza, odk = k => `<span class="odk">${karta(k)}</span>`;
    // poparcie: kolumny kolorów w kolejności kładzenia, wziąć można tylko ostatnią (dolną)
    const tab = [3, 2, 0, 1].filter(c => s.tab[c].length).map(c => `<span class="pozc">${s.tab[c].map((k, i) => i === s.tab[c].length - 1 && U.gram ? U.kz(k) : odk(k)).join(' ')}</span>`).join(' ');
    const chl = s.chl.map(k => faza === 'gra' && U.gram ? U.kz(k) : odk(k)).join(' ');
    const seq = s.seq.map(e => e.w ? `<u>${karta(e.k)}</u>` : karta(e.k)).join(' ');
    const wT = s.tower.filter(FIG), lT = s.tower.filter(k => !FIG(k));
    const naglowek = s.szturm ? 'Szturm na Tower' : s.fig.length ? `Wojsko króla ${s.fig.map(karta).join(' ')}` : 'Chłopi';
    const srodek = (s.koniec && s.wygrana ? '' : faza === 'sprzataj' ? `<div class="opis">pokonane! gdzie ${karta(s.seq[0].k)}${s.seq.length > 1 ? `, potem ${karta(s.seq[1].k)}` : ''}?</div>`
      : `<div class="opis">${naglowek}${s.szturm ? ` przeciw ${s.fig.map(karta).join(' ')}` : ''}: <b>${zagrane(s)}</b> z <b>${s.cel}</b> twoich kart</div>${chl ? `<div class="karty">${chl}</div>` : ''}<div class="opis">sekwens: ${seq ? seq + ' (podkreślone: z wyzwania)' : '—'}</div>`)
      + `<div class="opis">${s.ost && !s.koniec ? s.ost + '<br>' : ''}Tower: figury ${wT.length ? wT.map(karta).join(' ') : '—'} · na szturm <b>${lT.length}</b>${lT.length ? ': ' + lT.map(karta).join(' ') : ''}</div><div class="opis">poparcie (wziąć można ostatnią z kolumny)</div><div class="karty">${tab || '—'}</div>`;
    return { info: [`wyzwania <b>${s.wyz.length}</b> kart`, `twoja talia <b>${s.talia.length}</b>`, `odrzucone <b>${s.odrz.length}</b>`, `pokonane <b>${s.pokonane}</b>`], srodek,
      reka: `<div class="karty">${s.reka.slice().sort((a, b) => R(a) - R(b) || S(a) - S(b)).map(k => U.kz(k)).join('') || '—'}</div>`,
      pytanie: s.koniec ? '' : faza === 'sprzataj' ? 'Pierwsza i ostatnia karta sekwensu: do poparcia (da dobieranie) albo na szturm?'
        : faza === 'wymiana' ? 'Wymiana (raz): kliknij karty do odrzucenia, potem dobierz tyle samo.'
          : !s.seq.length ? 'Zacznij sekwens kartą wyzwania.' : gotowe(s) ? 'Cel osiągnięty. Możesz dokładać dalej albo skończyć.' : `Dokładaj karty różniące się o najwyżej 1${s.chl.length ? '; karty wyzwania też muszą wejść' : ''}.` };
  },
  wyjasnij: () => ['<b>Cel</b>: przejść całą talię wyzwań i zdobyć Tower. As = 1.', '<b>Chłopi</b> (karta liczbowa): możesz ich pobić sekwensem albo porzucić. <b>Wojsko króla</b> (figury i tyle samo kart liczbowych): musisz pobić, inaczej przegrana.', '<b>Sekwens</b>: zaczyna karta wyzwania, każda następna różni się od poprzedniej najwyżej o 1 (także równa). Twoich kart ma być co najmniej tyle, ile wynosi najwyższa karta wyzwania, plus Q +1, K +2.', '<b>Poparcie</b>: zagrywając kartę z ręki, dobierasz tyle kart, ile w poparciu leży kart tej rangi. Dolną kartę kolumny możesz w każdej chwili wziąć na rękę. Poza tym ręka się nie uzupełnia.', 'Po zwycięstwie pierwsza i ostatnia karta sekwensu idą do poparcia albo na szturm; reszta na odrzucone (stamtąd wrócą do twojej talii).', '<b>Szturm</b>: figury i karty z Tower jako jedno wojsko. Kart liczbowych musi być co najmniej tyle, ile figur. Cel liczy najwyższa z nich, więc odkładaj niskie.'],
  karty: s => [...s.talia, ...s.reka, ...s.odrz, ...s.wyz, ...s.tower, ...s.zbite, ...s.fig, ...s.chl, ...s.seq.map(e => e.k), ...s.tab.flat()], talia: PELNA,
};

// --- gracz: wiązka po sekwensach z tego, co widać; dobrane karty liczą się jako nieznane, po każdym ruchu plan od nowa ---
// ocena pozycji po wyzwaniu: wielkość ręki, poparcie (pary tej samej rangi dają rękę), karty na szturm
export const W = { reka: 3, p1: 3.2, p2: 7.8, p3: 9, p4: 12, obok: .7, szt: 3.2, niska: .53, pozno: 4.4, zapas: .7, sukces: 0 }; // strojone na rozdaniach bota (test/gra-revolt.mjs mierzy wygrane)
const ileNaSzturm = s => { const f = s.tower.filter(FIG).length; return f + (s.wyz.some(FIG) ? W.zapas * .5 : 0); };
function wartPop(pop) { let v = 0; for (let r = 1; r <= 10; r++) { const n = pop[r]; if (n) { v += n === 1 ? W.p1 : n === 2 ? W.p2 : n === 3 ? W.p3 : W.p4; if (pop[r + 1]) v += W.obok * Math.min(n, pop[r + 1]); } } return v; }
const zmiana = (pop, r) => { const a = wartPop(pop); pop[r]++; const b = wartPop(pop); pop[r]--; return b - a; };
function wartSzturm(s, r, juz) { const brak = ileNaSzturm(s) - s.tower.filter(k => !FIG(k)).length - juz; return brak <= 0 ? -5 : W.szt + W.pozno * (1 - s.wyz.length / 30) - W.niska * r; }
function plan(s, B) {
  const licz = t => { const c = Array(12).fill(0); for (const k of t) c[R(k)]++; return c; }, zasob = s.talia.length + s.odrz.length, chlopi = !s.fig.length, N = s.chl.length;
  const skladowa = (h, c, last) => { if (last < 0) return 0; let n = h[last]; for (let r = last + 1; r <= 10 && (h[r] || c[r]); r++) n += h[r]; for (let r = last - 1; r >= 1 && (h[r] || c[r]); r--) n += h[r]; return n; };
  const pierwsza = s.seq.length ? R(s.seq[0].k) : -1;
  let L = [{ h: licz(s.reka), c: licz(s.chl), pop: licz(s.tab.flat()), kol: s.tab.map(t => t.length), last: s.seq.length ? R(s.seq.at(-1).k) : -1, pierwsza, moje: zagrane(s), zost: N, d: 0, wzi: 0, ruch: null }], naj = null, wart = -1e9;
  const ocen = x => {
    const ok = !x.zost && x.moje >= s.cel, reka = x.h.reduce((a, b) => a + b, 0) + x.d;
    if (s.szturm || (!chlopi && !ok)) { if (ok) return 1e4 - x.wzi; const braki = Math.max(0, s.cel - x.moje) + x.zost; return -1000 - 10 * braki + 7 * x.d + 2 * Math.min(braki, skladowa(x.h, x.c, x.last)); }
    let v = W.reka * reka + wartPop(x.pop);
    if (ok) { v += W.sukces + (chlopi ? 0 : 500); const a = Math.max(zmiana(x.pop, x.pierwsza), wartSzturm(s, x.pierwsza, 0)); v += a + Math.max(zmiana(x.pop, x.last), wartSzturm(s, x.last, 1)); }
    return v;
  };
  for (let g = 0; g < 45 && L.length; g++) {
    const nast = new Map();
    for (const x of L) {
      const v = ocen(x) - g * .01; if (v > wart) { wart = v; naj = x; }
      if (s.szturm && v > 5000) return { ruch: x.ruch, wart: v };
      const dodaj = (y, ruch) => { y.ruch = x.ruch || ruch; const key = y.last + '|' + y.h.join('') + '|' + y.c.join('') + '|' + y.kol.join(''), q = nast.get(key); y.pr = Math.min(s.cel + 2, y.moje + skladowa(y.h, y.c, y.last)) + 1.5 * y.d + .5 * (N - y.zost) - .8 * y.wzi; if (!q || q.pr < y.pr) nast.set(key, y); };
      for (let r = x.last < 0 ? 1 : Math.max(1, x.last - 1); r <= (x.last < 0 ? 10 : Math.min(10, x.last + 1)); r++) {
        if (x.c[r]) { const c = x.c.slice(); c[r]--; dodaj({ ...x, c, last: r, pierwsza: x.last < 0 ? r : x.pierwsza, zost: x.zost - 1 }, ['wyzwanie', r]); }
        if (x.last < 0) continue;
        if (x.h[r]) { const h = x.h.slice(); h[r]--; dodaj({ ...x, h, last: r, moje: x.moje + 1, d: Math.min(zasob, x.d + x.pop[r]) }, ['graj', r]); }
        if (!chlopi || x.moje + 2 >= s.cel) for (let k = 0; k < 4; k++) { // z poparcia na rękę i od razu do sekwensu (najwyżej dwie karty nad nią biorę też)
          for (let g2 = x.kol[k] - 1; g2 >= Math.max(0, x.kol[k] - 2); g2--) { if (R(s.tab[k][g2]) !== r) continue; const pop = x.pop.slice(), kol = x.kol.slice(), h = x.h.slice(); for (let i = x.kol[k] - 1; i >= g2; i--) { const q = R(s.tab[k][i]); pop[q]--; h[q]++; } h[r]--; const ile = x.kol[k] - g2; kol[k] = g2; dodaj({ ...x, h, pop, kol, last: r, moje: x.moje + 1, d: Math.min(zasob, x.d + pop[r]), wzi: x.wzi + ile }, ['bierz', k]); break; } }
      }
    }
    L = [...nast.values()].sort((a, b) => b.pr - a.pr).slice(0, B);
  }
  return { ruch: naj.ruch, wart };
}
function wybor(s, L, B) {
  if (s.faza === 'sprzataj') { const r = R(s.seq[0].k), pop = Array(12).fill(0); for (const t of s.tab) for (const k of t) pop[R(k)]++; return wartSzturm(s, r, 0) > zmiana(pop, r) ? 'tower' : 'poparcie'; }
  if (s.faza === 'wymiana') { // wymiana nic nie kosztuje: oddaj karty, które nie łączą się z wyzwaniem ani nie dają dwóch dobranych
    if (!s.ile && s.fig.length && plan(s, B).wart > 0) return 'dosc';
    const jest = new Set([...s.reka, ...s.chl].map(R)), l = new Set(s.chl.map(R)); for (let zm = true; zm;) { zm = false; for (const r of jest) if (!l.has(r) && (l.has(r - 1) || l.has(r + 1))) { l.add(r); zm = true; } }
    const zle = s.reka.find(k => !l.has(R(k)) && ilePoparcia(s, R(k)) < 2); return zle !== undefined && s.talia.length + s.odrz.length > 0 ? { t: 'wymien', k: zle } : 'dosc';
  }
  const p = plan(s, B).ruch;
  if (p) return p[0] === 'bierz' ? { t: 'bierz', k: s.tab[p[1]].at(-1) } : { t: p[0], k: (p[0] === 'graj' ? s.reka : s.chl).find(k => R(k) === p[1]) };
  if (L.includes('koniec')) return 'koniec'; if (!s.fig.length) return 'pas';
  return L.find(x => x.t === 'graj') || L.find(x => x.t === 'wyzwanie') || L.find(x => x.t === 'bierz') || 'poddaj';
}
export default G;
