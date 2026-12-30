// Gridcannon (Tom Francis): siatka 3×3, dwanaście figur dookoła, strzelają dwie karty pomiędzy. Zasady: gry/wybrane/solo-gridcannon.txt.
import { S, R, K, talia, karta, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';

const JOKERY = [K(4, 1), K(4, 2)], PELNA = [...talia(1, 13), ...JOKERY];
const joker = k => S(k) === 4, as_ = k => !joker(k) && R(k) === 1, figura = k => !joker(k) && R(k) >= 11, barwa = k => (S(k) === 1 || S(k) === 2 ? 1 : 0);
// miejsca figur dookoła: [komórka przy figurze, środkowa, daleka (tu kładziona karta strzela)]; 0-2 góra, 3-5 dół, 6-8 lewo, 9-11 prawo
export const MIEJSCA = [...[0, 1, 2].map(c => [c, 3 + c, 6 + c]), ...[0, 1, 2].map(c => [6 + c, 3 + c, c]), ...[0, 1, 2].map(r => [3 * r, 3 * r + 1, 3 * r + 2]), ...[0, 1, 2].map(r => [3 * r + 2, 3 * r + 1, 3 * r])];
const gora = (s, c) => s.siatka[c].at(-1);
const prog = k => R(k) === 13 ? 19 : 20;
export const zycie = f => R(f.k) + f.pancerz.reduce((a, k) => a + R(k), 0);
const zywe = s => s.figury.filter(f => f && !f.martwa).length, martwe = s => s.figury.filter(f => f && f.martwa).length;
/** Siła strzału: W liczy obie karty, D tylko w swojej barwie, K tylko w swoim kolorze. */
export function sila(f, karty) { return karty.filter(k => k !== undefined).reduce((a, k) => a + (R(f) === 11 || (R(f) === 12 && barwa(k) === barwa(f)) || (R(f) === 13 && S(k) === S(f)) ? R(k) : 0), 0); }
/** Wolne miejsca przy karcie najbardziej podobnej do figury (najwyższa w kolorze, potem w barwie, potem w ogóle). */
export function miejscaFigury(s, k) {
  let naj = -Infinity, L = [];
  for (let m = 0; m < 12; m++) { if (s.figury[m]) continue; const t = gora(s, MIEJSCA[m][0]), v = t === undefined ? -1 : (S(t) === S(k) ? 200 : barwa(t) === barwa(k) ? 100 : 0) + R(t); if (v > naj) { naj = v; L = [m]; } else if (v === naj) L.push(m); }
  return L;
}
const moze = (s, k, c) => { const t = gora(s, c); return t === undefined || R(t) <= R(k); };
const wolne = (s, k) => s.siatka.map((_, c) => c).filter(c => moze(s, k, c));
function strzel(s, c) { for (let m = 0; m < 12; m++) { const f = s.figury[m]; if (!f || f.martwa || MIEJSCA[m][2] !== c) continue; const [bliska, srodek] = MIEJSCA[m]; if (sila(f.k, [gora(s, bliska), gora(s, srodek)]) >= zycie(f)) { f.martwa = true; s.ost = `${karta(f.k)} pada`; } } }
function pancerz(s, k) {
  const cele = s.figury.filter(f => f && !f.martwa).sort((a, b) => (S(a.k) === S(k) ? 0 : barwa(a.k) === barwa(k) ? 100 : 200) + R(a.k) - ((S(b.k) === S(k) ? 0 : barwa(b.k) === barwa(k) ? 100 : 200) + R(b.k)));
  if (!cele.length) { s.talia.push(k); return; }
  const f = cele[0]; f.pancerz.push(k); s.ost = `${karta(k)} to pancerz dla ${karta(f.k)}`;
  if (zycie(f) >= prog(f.k)) { if (s.zapas.length) { s.zuzyte.push(s.zapas.pop(), ...f.pancerz); f.pancerz = []; s.ost += ': zapas zdejmuje pancerz'; } else koniec(s, false, `${karta(f.k)} ma życie ${zycie(f)} i nie masz zapasu`); }
}
function koniec(s, wygrana, powod) { s.koniec = true; s.wygrana = wygrana; s.powod = powod; }
// ustawia następną kartę do decyzji: figury z kolejki, potem karta z talii (asy i jokery same idą do zapasu)
function dalej(s) {
  for (;;) {
    if (s.koniec) return; if (martwe(s) === 12) return koniec(s, true, 'wszystkie figury padły');
    if (s.karta !== null) return;
    if (s.kolejka.length) { s.karta = s.kolejka.shift(); return; }
    if (!s.talia.length) return koniec(s, false, 'talia się skończyła');
    const k = s.talia.shift();
    if (joker(k) || as_(k)) { s.zapas.push(k); continue; }
    if (figura(k)) { s.karta = k; return; }
    if (!zywe(s) && s.figury.some(f => f)) { s.pod.push(k); continue; } // bez żywych figur dociąga się do figury
    s.talia.push(...s.pod.splice(0)); s.karta = k; return;
  }
}
function zagrane(s) { s.karta = null; s.tryb = null; dalej(s); }
const G = {
  dwaKolory: () => true, id: 'gridcannon', nazwa: 'Gridcannon', krotko: 'Pasjans: kładziesz karty na siatce 3×3 i ostrzałem z dwóch pól zabijasz dwanaście figur', plik: 'wybrane/solo-gridcannon.txt',
  wersja: 'pełne zasady, solo. Gdy figura z pancerzem przekroczy próg, a masz asa albo jokera w zapasie, aplikacja zużywa jedną kartę zapasu i zdejmuje pancerz.',
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) {
    const t = tasuj(PELNA.slice(), l), siatka = [], kolejka = [], zapas = [];
    while (siatka.length < 9) { const k = t.shift(); if (figura(k)) kolejka.push(k); else if (joker(k) || as_(k)) zapas.push(k); else siatka.push([k]); }
    const s = { siatka, figury: Array(12).fill(null), kolejka, zapas, zuzyte: [], talia: t, pod: [], karta: null, tryb: null, wymiana: true, joker: null, ost: '', tura: 0, pauza: 0, koniec: false, wygrana: false, powod: '' };
    dalej(s); return s;
  },
  ruchy(s) {
    if (s.koniec) return []; const k = s.karta;
    if (s.tryb === 'as') return [...s.siatka.map((x, c) => x.length ? { as: c } : null).filter(x => x), 'anuluj'];
    if (s.tryb === 'joker') { const L = []; if (s.joker === null) s.siatka.forEach((x, c) => { if (x.length && s.siatka.some((_, d) => d !== c && moze(s, x.at(-1), d))) L.push({ jz: c }); }); else s.siatka.forEach((_, d) => { if (d !== s.joker && moze(s, gora(s, s.joker), d)) L.push({ jn: d }); }); return [...L, 'anuluj']; }
    if (figura(k)) return miejscaFigury(s, k).map(f => ({ f }));
    const L = wolne(s, k).map(c => ({ c })); if (!L.length) L.push('pancerz');
    if (s.zapas.some(as_) && s.siatka.some(x => x.length)) L.push('as'); if (s.zapas.some(joker) && s.siatka.some(x => x.length)) L.push('joker');
    if (s.wymiana) s.siatka.forEach((x, c) => { if (x.length) L.push({ w: c }); });
    return L;
  },
  graj(s, x) {
    s.ost = '';
    if (x === 'as' || x === 'joker') { s.tryb = x; s.joker = null; return; }
    if (x === 'anuluj') { s.tryb = null; s.joker = null; return; }
    if (x === 'pancerz') { s.wymiana = false; pancerz(s, s.karta); if (!s.koniec) zagrane(s); return; }
    const zZapasu = f => s.zuzyte.push(...s.zapas.splice(s.zapas.findIndex(f), 1));
    if (x.as !== undefined) { zZapasu(as_); s.talia.push(...s.siatka[x.as]); s.siatka[x.as] = []; s.tryb = null; return; }
    if (x.jz !== undefined) { s.joker = x.jz; return; }
    if (x.jn !== undefined) { zZapasu(joker); s.siatka[x.jn].push(s.siatka[s.joker].pop()); s.tryb = null; s.joker = null; strzel(s, x.jn); dalej(s); return; }
    if (x.w !== undefined) { s.wymiana = false; const i = s.talia.findIndex(k => !figura(k) && !joker(k) && !as_(k)); if (i < 0) return; const [k] = s.talia.splice(i, 1); s.talia.push(...s.siatka[x.w]); s.siatka[x.w] = [k]; return; }
    if (x.f !== undefined) { s.figury[x.f] = { k: s.karta, pancerz: [], martwa: false }; zagrane(s); return; }
    s.wymiana = false; s.siatka[x.c].push(s.karta); strzel(s, x.c); zagrane(s);
  },
  wynik(s) { return { punkty: [s.wygrana ? 1 : 0], opis: `<strong>${s.wygrana ? `Wygrana! Zostało w zapasie: ${s.zapas.length}` : 'Przegrana'}</strong><br>${s.powod}; figur zabitych ${martwe(s)} z 12` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] > 0 ? 'Wygrana' : 'Przegrana' } : null,
  losuj(s, kto, l) { const d = kopia(s); tasuj(d.talia, l); return d; },
  ocena(s) { let v = martwe(s) * 4 + (s.wygrana ? 30 : 0) + s.zapas.length + (s.koniec && !s.wygrana ? -8 : 0); if (!s.koniec) for (const f of s.figury) if (f && !f.martwa) v -= Math.max(0, zycie(f) - 11) * .3; return [v]; },
  szybki(s, L, l) {
    if (L.length === 1) return L[0];
    const waga = x => {
      if (x === 'pancerz') return 0; if (x === 'as' || x === 'joker') return -50; if (x === 'anuluj' || x.w !== undefined) return -40; if (x.f !== undefined) return l();
      if (x.as !== undefined) return s.siatka[x.as].length ? R(gora(s, x.as)) : -1; if (x.jz !== undefined || x.jn !== undefined) return l();
      const d = kopia(s); d.siatka[x.c].push(s.karta); strzel(d, x.c); const zab = martwe(d) - martwe(s), t = gora(s, x.c); return zab * 100 - (R(s.karta) - (t === undefined ? 0 : R(t))) * 2 - (x.c === 4 ? 0 : 1) + l() * 2;
    };
    return l() < .1 ? L[Math.floor(l() * L.length)] : L.reduce((a, b) => waga(b) > waga(a) ? b : a);
  },
  horyzont: 30, testM: 12, bezOcen: true,
  tokeny: (s, x) => x.c !== undefined ? ['c' + x.c] : x.f !== undefined ? ['f' + x.f] : x.as !== undefined ? ['c' + x.as] : x.jz !== undefined ? ['c' + x.jz] : x.jn !== undefined ? ['c' + x.jn] : ['w' + x.w],
  etykieta: (s, x) => x === 'pancerz' ? 'Nie ma gdzie: pancerz' : x === 'as' ? 'Użyj asa (zdejmij stosik)' : x === 'joker' ? 'Użyj jokera (przenieś kartę)' : x === 'anuluj' ? 'Anuluj' : x.w !== undefined ? 'Wymień' : 'Kładę',
  potwierdz: (s, x) => G.etykieta(s, x), bezDziennika: true, etap: s => s.tryb || (s.karta !== null && figura(s.karta) ? 'figura' : 'karta'), jednostka: 'figury', bezPunktow: true,
  widok(s, ja, U) {
    const gram = U.gram, k = s.karta, fig = k !== null && figura(k) && !s.tryb, odW = gram && s.wymiana && !s.tryb && !fig && !s.koniec;
    const spot = m => { const f = s.figury[m]; if (!f) return fig && gram && miejscaFigury(s, k).includes(m) ? U.cel('f' + m, '+', 'pole') : '<span class="pole pusty"></span>';
      return `<span class="pole fig${f.martwa ? ' martwa' : ''}">${f.martwa ? '✝' : karta(f.k) + U.moc(f.k)}${!f.martwa && f.pancerz.length ? `<small>♥${zycie(f)}</small>` : ''}</span>`; };
    const pole = c => { const t = gora(s, c), tresc = t === undefined ? '·' : karta(t); return gram && !fig && !s.koniec ? U.cel('c' + c, tresc, 'pole srodek') : `<span class="pole srodek">${tresc}</span>`; };
    const P = '<span></span>', w = [P, spot(0), spot(1), spot(2), P];
    for (let r = 0; r < 3; r++) w.push(spot(6 + r), pole(3 * r), pole(3 * r + 1), pole(3 * r + 2), spot(9 + r)); w.push(P, spot(3), spot(4), spot(5), P);
    const wymien = odW ? `<div class="rzad">${[0, 1, 2, 3, 4, 5, 6, 7, 8].filter(c => s.siatka[c].length).map(c => U.cel('w' + c, `wymień ${karta(gora(s, c))}`, 'mala')).join('')}</div>` : '';
    return { info: [`figury <b>${martwe(s)}</b> : 12`, `talia ${s.talia.length + s.pod.length}`, `zapas ${s.zapas.map(karta).join(' ') || '—'}`], gracze: {},
      srodek: `<div class="gc">${w.join('')}</div>${s.ost ? `<div class="opis">${s.ost}</div>` : ''}`, reka: `<div class="karty">${k !== null && !s.koniec ? `<span class="duza">${karta(k)}</span>${U.moc(k)}` : ''}</div>${wymien}`,
      pytanie: !gram ? '' : s.tryb === 'as' ? 'As: wskaż stosik do zabrania na spód talii.' : s.tryb === 'joker' ? (s.joker === null ? 'Joker: wskaż stosik, z którego przenosisz wierzch.' : 'Wskaż, dokąd przenieść.') : fig ? 'Ustaw figurę (+).' : 'Połóż kartę na równej lub niższej. Na brzegu strzela w figurę naprzeciw.' };
  },
  wyjasnij: () => ['Karty 2-10 kładziesz na siatce, na równej albo niższej. Karta położona na brzegu strzela dwiema kartami z tego rzędu lub kolumny w figurę po drugiej stronie.', 'Życie: W 11, D 12, K 13. Przy W liczą się obie karty, przy D tylko tej samej barwy co dama, przy K tylko koloru króla.', 'Gdy nie ma gdzie położyć, karta staje się pancerzem najbardziej podobnej figury. As zdejmuje stosik na spód talii, joker przenosi wierzch stosiku.', 'Wygrana: 12 figur. Raz na początku można wymienić kartę siatki.'],
  karty: s => [...s.siatka.flat(), ...s.figury.filter(f => f).flatMap(f => [f.k, ...f.pancerz]), ...s.kolejka, ...s.zapas, ...s.zuzyte, ...s.talia, ...s.pod, ...(s.karta !== null ? [s.karta] : [])], talia: PELNA,
};
export default G;
