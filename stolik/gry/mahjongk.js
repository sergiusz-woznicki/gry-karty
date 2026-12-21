// Mahjong karciany: 2-4 os i solo z dwoma wiatrami; dwie talie, barwy czerwona i czarna, smoki 10-K. Cztery układy i para. Zasady: gry/wybrane/uk-mahjong.txt.
// Typ karty: barwa (0 czarne, 1 czerwone) * 16 + ranga (A = 1). Bot: mocny gracz z symulatora (odległość od wygranej i liczba kart, które ją skracają).
import { S, R, talia, karta, ranga, DRUGA } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';

const TALIA = [...talia(1, 13), ...talia(1, 13).map(k => k + DRUGA)], typ = k => (S(k) === 1 || S(k) === 2 ? 16 : 0) + R(k), smok = t => (t & 15) >= 10;
const nazwaT = t => `${ranga(t & 15)}${t & 16 ? '<span class="k2">♥♦</span>' : '♠♣'}`;
const liczniki = t => { const c = new Array(32).fill(0); for (const k of t) c[typ(k)]++; return c; };
// odległość od wygranej: 2*potrzebne - 2*układy - zaczątki - para (-1 = wygrana)
function odleglosc(c, potrz) {
  let naj = 99; const rek = (i, m, z, p) => {
    while (i < 32 && !c[i]) i++; if (i >= 32) { const v = 2 * potrz - 2 * m - Math.min(z, potrz - m) - p; if (v < naj) naj = v; return; } const wolne = m + z < potrz;
    if (m < potrz && c[i] >= 3) { c[i] -= 3; rek(i, m + 1, z, p); c[i] += 3; }
    if (m < potrz && !smok(i) && (i & 15) <= 7 && c[i + 1] && c[i + 2]) { c[i]--; c[i + 1]--; c[i + 2]--; rek(i, m + 1, z, p); c[i]++; c[i + 1]++; c[i + 2]++; }
    if (c[i] >= 2) { c[i] -= 2; if (!p) rek(i, m, z, 1); if (wolne) rek(i, m, z + 1, p); c[i] += 2; }
    if (wolne && !smok(i) && c[i + 1]) { c[i]--; c[i + 1]--; rek(i, m, z + 1, p); c[i]++; c[i + 1]++; }
    if (wolne && !smok(i) && (i & 15) <= 7 && c[i + 2]) { c[i]--; c[i + 2]--; rek(i, m, z + 1, p); c[i]++; c[i + 2]++; }
    c[i]--; rek(i, m, z, p); c[i]++;
  }; rek(1, 0, 0, 0); return naj;
}
const dl = (s, p, extra = []) => odleglosc(liczniki([...s.rece[p], ...extra]), 4 - s.wyl[p].length);
const wygrana = (s, p, extra = []) => dl(s, p, extra) === -1;
const solo = s => s.o.tryb === 'solo', wiatr = (s, p) => solo(s) && p > 0;
function nowaTura(s, p) { // p dobiera
  if (!s.stos.length) { s.koniec = true; return; } s.tura = p; s.faza = 'ruch'; s.porwanie = null;
  if (wiatr(s, p)) { s.faza = 'wiatr'; return; } s.rece[p].push(s.stos.shift());
}
function poOdrzucie(s, p, k) { // kto może porwać kartę k odrzuconą przez p; kolejka pytań wg pierwszeństwa
  const n = s.n, kol = [], t = typ(k);
  for (let d = 1; d < n; d++) { const q = (p + d) % n; if (wiatr(s, q)) continue; const c = s.rece[q].filter(x => typ(x) === t).length, nast = d === 1 || (solo(s) && p === n - 1);
    const w = wygrana(s, q, [k]), tr = c >= 2, sk = nast && !smok(t) && sekwensy(s, q, k).length; if (w || tr || sk) kol.push({ q, pr: w ? 0 : tr ? 1 : 2, d }); }
  kol.sort((a, b) => a.pr - b.pr || a.d - b.d); s.pytania = kol.map(x => x.q); s.porwanie = { k, od: p };
  if (s.pytania.length) { s.faza = 'porwanie'; s.tura = s.pytania[0]; return; } s.porwanie = null; nowaTura(s, (p + 1) % n);
}
function sekwensy(s, q, k) { const t = typ(k), h = s.rece[q], ma = x => h.find(y => typ(y) === x), out = []; if (smok(t)) return out;
  for (const [a, b] of [[t - 2, t - 1], [t - 1, t + 1], [t + 1, t + 2]]) { if ((a & 15) < 1 || (b & 15) > 9 || (a >> 4) !== (t >> 4) || (b >> 4) !== (t >> 4)) continue; const x = ma(a), y = ma(b); if (x !== undefined && y !== undefined) out.push([x, y]); } return out; }
const G = {
  dwaKolory: () => true, id: 'mahjongk', nazwa: 'Mahjong karciany', krotko: 'Cztery układy i para z dwóch talii; cudzą odrzuconą kartę wolno porwać poza kolejką', plik: 'wybrane/uk-mahjong.txt',
  wersja: 'kompetytywnie 2-4 os i solo z dwoma wiatrami (talia 40, cel 6 z 8 rozdań). Koop nie.',
  opcje: [{ id: 'tryb', nazwa: 'Tryb', lista: [['4', '4 osoby'], ['3', '3 osoby'], ['2', '2 osoby'], ['solo', 'solo z dwoma wiatrami']] }],
  mecz: o => ({ n: o.tryb === 'solo' ? 3 : +o.tryb }),
  nazwy: m => m.o && m.o.tryb === 'solo' ? ['Ty', 'Wiatr 1', 'Wiatr 2'] : m.n === 2 ? ['Ty', 'Bot'] : m.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : ['Ty', 'Lewy', 'Górny', 'Prawy'],
  rozdaj(m, l) {
    const n = m.n, t = tasuj(TALIA.slice(), l), so = m.o.tryb === 'solo', rece = Array.from({ length: n }, (_, p) => so && p ? [] : t.splice(0, 13));
    const stos = so ? t.splice(0, 40) : t, s = { n, o: m.o, rece, stos, odpad: so ? t : [], wyl: rece.map(() => []), odrz: rece.map(() => []), tura: 0, faza: 'ruch', pytania: [], porwanie: null, log: [], pauza: 0, koniec: false, wygral: -1 };
    nowaTura(s, so ? 0 : m.nr % n); return s;
  },
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura;
    if (s.faza === 'wiatr') return ['odkryj'];
    if (s.faza === 'porwanie') { const k = s.porwanie.k, L = ['nie']; if (wygrana(s, p, [k])) L.push('wygrana'); if (s.rece[p].filter(x => typ(x) === typ(k)).length >= 2) L.push('trojka'); const nast = (s.porwanie.od + 1) % s.n === p || (solo(s) && s.porwanie.od === s.n - 1); if (nast) for (const q of sekwensy(s, p, k)) L.push({ sek: q }); return L; }
    const L = s.rece[p].map(k => ({ d: k })); if (s.faza === 'ruch' && wygrana(s, p)) L.unshift('wygrana'); return L;
  },
  automat: (s) => s.faza === 'wiatr' && !s.koniec ? 'odkryj' : null,
  graj(s, x) {
    const p = s.tura, N = G.nazwy({ n: s.n, o: s.o }), wez = k => s.rece[p].splice(s.rece[p].indexOf(k), 1);
    if (x === 'odkryj') { const k = s.stos.shift(); s.odrz[p].push(k); s.log = [`${N[p]}: ${karta(k)}`]; s.pauza++; return poOdrzucie(s, p, k); }
    if (s.faza === 'porwanie') {
      const { k, od } = s.porwanie;
      if (x === 'nie') { s.pytania.shift(); if (s.pytania.length) { s.tura = s.pytania[0]; return; } s.porwanie = null; return nowaTura(s, (od + 1) % s.n); }
      s.odrz[od].pop(); if (x === 'wygrana') { s.rece[p].push(k); s.koniec = true; s.wygral = p; s.log = [`${N[p]}: wygrana na ${karta(k)}`]; return; }
      const uk = x === 'trojka' ? [...s.rece[p].filter(y => typ(y) === typ(k)).slice(0, 2), k] : [...x.sek, k]; uk.filter(y => y !== k).forEach(wez); s.wyl[p].push(uk); s.log = [`${N[p]}: porywa ${karta(k)} (${uk.map(karta).join(' ')})`]; s.porwanie = null; s.pytania = []; s.faza = 'odrzuc'; s.pauza++; return;
    }
    if (x === 'wygrana') { s.koniec = true; s.wygral = p; s.log = [`${N[p]}: wygrana`]; return; }
    wez(x.d); s.odrz[p].push(x.d); if (s.log.length > 3) s.log.shift(); s.log.push(`${N[p]}: odrzuca ${karta(x.d)}`); poOdrzucie(s, p, x.d);
  },
  wynik(s) { const pk = Array(s.n).fill(0); if (s.wygral >= 0) pk[s.wygral] = 1; if (solo(s)) pk.fill(0, 1); return { punkty: pk, opis: s.wygral >= 0 ? `<strong>${s.wygral ? G.nazwy({ n: s.n, o: s.o })[s.wygral] + ' wygrywa' : 'Wygrywasz'}</strong>` : '<strong>Talia pusta: bez zwycięzcy</strong>' }; },
  koniecMeczu(m) { const ile = m.o.tryb === 'solo' ? 8 : m.n === 3 ? 9 : 8; if (m.nr < ile) return null; if (m.o.tryb === 'solo') { const w = m.punkty[0]; return { wygrana: w >= 6, tekst: `Wygranych rozdań: ${w} z 8${w >= 7 ? ' (trudny próg)' : w >= 6 ? ' (normalny próg)' : w >= 5 ? ' (łatwy próg)' : ''}` }; }
    const naj = Math.max(...m.punkty), ja = m.punkty[0] === naj, rem = ja && m.punkty.filter(x => x === naj).length > 1; return { wygrana: rem ? null : ja, tekst: `${rem ? 'Remis' : ja ? 'Wygrana' : 'Przegrana'}: ${m.punkty.join(' : ')}` }; },
  losuj(s, kto, l) { const d = kopia(s), pula = [...d.stos, ...d.odpad]; d.rece.forEach((r, p) => { if (p !== kto) pula.push(...r); }); tasuj(pula, l); let i = 0; d.rece.forEach((r, p) => { if (p !== kto) { d.rece[p] = pula.slice(i, i + r.length); i += r.length; } }); d.stos = pula.slice(i, i + d.stos.length); d.odpad = pula.slice(i + d.stos.length); return d; },
  rada: s => s.koniec || s.faza === 'wiatr' ? null : rada(s),
  ocena(s) { return Array.from({ length: s.n }, (_, p) => p === s.wygral ? 1 : 0); },
  szybki: (s, L) => rada(s) ?? L[0],
  tokeny: (s, x) => typeof x === 'string' ? null : x.d !== undefined ? ['k' + x.d] : ['srodek', ...x.sek.map(k => 'k' + k)],
  opis(s, x) { const q = s.porwanie, od = q ? `${karta(q.k)} (od: ${G.nazwy({ n: s.n, o: s.o })[q.od]})` : ''; return x === 'nie' ? '' : x === 'wygrana' ? `<b>wygrana</b>${q ? ` na ${od}` : ''}` : x === 'trojka' ? `porwana ${od} do trójki` : x === 'odkryj' ? `odkryta ${karta(s.stos[0])}` : x.d !== undefined ? `odrzucona ${karta(x.d)}` : `porwana ${od} do ${x.sek.map(karta).join(' ')}`; }, jawny: (s, x) => x !== 'nie',
  etykieta: (s, x) => x === 'nie' ? 'Nie porywam' : x === 'wygrana' ? 'Wygrana!' : x === 'trojka' ? `Porwij do trójki` : x === 'odkryj' ? 'Odkryj' : x.d !== undefined ? `Odrzuć ${karta(x.d)}` : `Porwij do sekwensu ${[...x.sek, s.porwanie.k].map(karta).join(' ')}`,
  potwierdz: (s, x) => G.etykieta(s, x), bezDziennika: true, etap: s => s.faza, jednostka: 'wygrane',
  widok(s, ja, U) {
    const N = G.nazwy({ n: s.n, o: s.o }), wyl = p => s.wyl[p].map(u => `<span class="zad">${u.map(karta).join(' ')}</span>`).join(' '), odr = p => s.odrz[p].slice(-8).map(karta).join(' ');
    const gr = {}; for (let p = 0; p < s.n; p++) if (p !== ja) gr[p] = { info: `${wiatr(s, p) ? 'wiatr' : s.rece[p].length + ' kart'}`, karty: `<div class="opis">${wyl(p)}</div><div class="opis">odrzucone: ${odr(p) || '—'}</div>${s.koniec && !wiatr(s, p) ? U.tekst(s.rece[p]) : ''}` };
    const h = s.rece[ja].slice().sort((a, b) => typ(a) - typ(b) || a - b), k = s.porwanie && s.porwanie.k;
    return { info: [`do wygranej <b>${Math.max(0, dl(s, ja) + (s.rece[ja].length % 3 === 2 ? 0 : 0))}</b>`, `talia ${s.stos.length}`], gracze: gr,
      srodek: `${k !== null && k !== undefined ? `<div class="karty">${U.gram ? U.cel('srodek', karta(k), 'karta') : `<span class="duza">${karta(k)}</span>`}</div>` : ''}`,
      reka: `<div class="opis">${wyl(ja)}${s.odrz[ja].length ? ' · odrzucone: ' + odr(ja) : ''}</div>${s.koniec ? U.tekst(h) : `<div class="karty">${h.map(x => U.kz(x)).join('')}</div>`}`,
      pytanie: !U.gram ? '' : s.faza === 'porwanie' ? `${N[s.porwanie.od]} odrzuca ${karta(k)}. Porwać?` : s.faza === 'odrzuc' ? 'Odrzuć kartę.' : 'Odrzuć kartę (kliknij).' };
  },
  uklady: () => [['Trójka', '7♥ 7♦ 7♥', 'trzy takie same; kolor w barwie bez znaczenia'], ['Sekwens', '4♠ 5♣ 6♠', 'trzy kolejne liczby jednej barwy, od A-2-3 do 7-8-9'], ['Smoki', 'K♥ K♦ K♥', '10 J Q K: tylko w trójkach'], ['Para', '9♣ 9♠', 'wygrana: 14 kart, cztery układy i para']],
  wyjasnij: s => ['Barwy: czerwone (♥♦) i czarne (♠♣); kolor w barwie nie gra roli. A-9 to liczby, 10 W D K smoki (tylko w trójkach).', 'Tura: dobierasz (aplikacja robi to za ciebie), odrzucasz jedną. Cudzą odrzuconą wolno porwać: do wygranej i do trójki każdy, do sekwensu tylko następny. Porwany układ leży odkryty, potem odrzucasz.', ...(s && solo(s) ? ['Solo: po twojej turze każdy wiatr odkrywa wierzch talii (40 kart) jako swoją odrzuconą. Sekwens tylko z karty wiatru tuż przed tobą. Wygrywasz rozdanie, jeśli skończysz rękę przed końcem talii. Cel: 6 z 8.'] : ['Wygrane rozdanie: 1 punkt. Partia: 8 rozdań (we troje 9).'])],
  karty: s => [...s.rece.flat(), ...s.stos, ...s.odpad, ...s.wyl.flat(2), ...s.odrz.flat()], talia: TALIA,
};
// mocny gracz: najmniejsza odległość, potem najwięcej nieznanych kart, które ją skracają
function rada(s) {
  const p = s.tura, L = G.ruchy(s); if (L.includes('wygrana')) return 'wygrana';
  const widac = liczniki([...s.rece[p], ...s.wyl.flat(2), ...s.odrz.flat()]), potrz = 4 - s.wyl[p].length;
  const ocen = (reka, pot) => { const c = liczniki(reka), d = odleglosc(c, pot); let u = 0; for (let t = 1; t < 30; t++) { if ((t & 15) === 0 || (t & 15) > 13) continue; const zost = 4 - widac[t]; if (zost <= 0) continue; c[t]++; if (odleglosc(c, pot) < d) u += zost; c[t]--; } return d * 1000 - u; };
  if (s.faza === 'porwanie') { const k = s.porwanie.k, teraz = odleglosc(liczniki(s.rece[p]), potrz); let b = 'nie', bv = teraz * 1000;
    for (const x of L) { if (x === 'nie') continue; const uzyte = x === 'trojka' ? s.rece[p].filter(y => typ(y) === typ(k)).slice(0, 2) : x.sek, r = s.rece[p].filter(y => !uzyte.includes(y)); let v = Infinity; for (const d of r) v = Math.min(v, ocen(r.filter(y => y !== d), potrz - 1)); if (Math.floor(v / 1000 + .5) < teraz && v < bv) { bv = v; b = x; } } return b; }
  let b = L[0], bv = Infinity; for (const x of L) { if (typeof x === 'string') continue; const v = ocen(s.rece[p].filter(y => y !== x.d), potrz) + (smok(typ(x.d)) ? -1 : 0); if (v < bv) { bv = v; b = x; } } return b;
}
export default G;
