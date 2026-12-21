// Scopa i Scopone: zagraną kartą zabierasz ze stołu równą albo kilka o tej sumie. Zasady: gry/wybrane/mix-kasyno-scopa.txt.
import { S, R, K, talia, kolor, karta, karty, ile, usun, bez, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { losujRece } from '../wspolne/lewy.js';
export const T40 = [1, 2, 3, 4, 5, 6, 7, 11, 12, 13].flatMap(r => [0, 1, 2, 3].map(c => K(c, r))), W = k => R(k) <= 7 ? R(k) : R(k) - 3, SD = K(1, 7), PRIM = [0, 16, 12, 13, 14, 15, 18, 21, 0, 0, 0, 10, 10, 10];
const druz = s => s.n === 4 ? p => p & 1 : p => p, kart = n => ile_(n, 'karta', 'karty', 'kart');
/** Zbicia kartą k ze stołu t: pojedyncza równa ma pierwszeństwo; inaczej każdy zestaw o tej sumie. */
export function zbicia(t, k) { const w = W(k), r = t.filter(x => W(x) === w); if (r.length) return r.map(x => [x]); const o = []; const idz = (i, suma, z) => { if (suma === w) { o.push(z); return; } for (let j = i; j < t.length; j++) if (suma + W(t[j]) <= w) idz(j + 1, suma + W(t[j]), [...z, t[j]]); }; idz(0, 0, []); return o.filter(z => z.length > 1); }
function dobierz(s) { if (s.rece.every(r => !r.length) && s.talia.length) for (let p = 0; p < s.n; p++) s.rece[(s.pierwszy + p) % s.n].push(...s.talia.splice(0, 3)); }
export function liczenie(s) { const d = druz(s), ile_d = s.n === 4 ? 2 : s.n, x = Array.from({ length: ile_d }, () => ({ k: [], sc: 0 })); s.zebrane.forEach((t, p) => x[d(p)].k.push(...t)); s.scopy.forEach((n, p) => { x[d(p)].sc += n; });
  const naj = f => { const v = x.map(f), m = Math.max(...v); return v.filter(y => y === m).length === 1 ? v.indexOf(m) : -1; }, pk = x.map(y => y.sc), za = [];
  const dodaj = (i, co) => { if (i >= 0) { pk[i]++; za.push(`${co}: ${NAZ(s, i)}`); } }; dodaj(naj(y => y.k.length), 'najwięcej kart'); dodaj(naj(y => ile(y.k, k => S(k) === 1)), 'najwięcej karo'); dodaj(x.findIndex(y => y.k.includes(SD)), '7♦'); if (s.prim) dodaj(naj(y => [0, 1, 2, 3].reduce((a, c) => a + Math.max(0, ...y.k.filter(k => S(k) === c).map(k => PRIM[R(k)])), 0)), 'primiera');
  return { pk, za, x }; }
const NAZ = (s, i) => s.n === 4 ? (i ? 'oni' : 'wy') : ['ty', 'lewy', 'prawy'].slice(0, s.n)[i].replace('lewy', s.n === 2 ? 'bot' : 'lewy');
const G = {
  id: 'scopa', nazwa: 'Scopa i Scopone', krotko: 'Zbieranie ze stołu: karta równa albo suma kilku, punkt za wyczyszczenie stołu', plik: 'wybrane/mix-kasyno-scopa.txt',
  wersja: 'Scopa we dwoje i we troje (cała talia od razu, 4 na stole; klasycznie po 3 karty z dobieraniem) i Scopone we czworo (pary, po 9 kart i 4 na stole). Do 11 punktów. Primiera do wyboru. Kasyno osobno.',
  opcje: [{ id: 'osob', nazwa: 'Gra', lista: [['2', 'Scopa, 2 osoby'], ['3', 'Scopa, 3 osoby'], ['4', 'Scopone, 4 osoby w parach']] }, { id: 'prim', nazwa: 'Primiera', lista: [['nie', 'bez primiery (bez liczenia)'], ['tak', 'z primierą']] }, { id: 'cala', nazwa: 'Rozdanie', lista: [['tak', 'cała talia od razu (jak w Scopone)'], ['nie', 'klasycznie: po 3 karty, dobieranie']] }],
  mecz: (o, l) => { const n = +o.osob; return { n, start: Math.floor(l() * n), druzyny: n === 4 ? [0, 0] : null }; }, nazwy: m => m.n === 4 ? ['Ty', 'Lewy', 'Partner', 'Prawy'] : m.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : ['Ty', 'Bot'],
  rozdaj(m, los) {
    const n = m.n, t = tasuj(T40.slice(), los), pierwszy = (m.start + m.nr + 1) % n, ile1 = n === 4 ? 9 : m.o.cala === 'tak' ? 36 / n : 3, rece = Array.from({ length: n }, () => []); for (let p = 0; p < n; p++) rece[(pierwszy + p) % n] = t.splice(0, ile1);
    return { n, rece, stol: t.splice(0, 4), talia: t, zebrane: rece.map(() => []), scopy: rece.map(() => 0), ostatni: null, ost: null, prim: m.o.prim === 'tak', pierwszy, tura: pierwszy, braki: rece.map(() => [0, 0, 0, 0, 0]), pauza: 0, koniec: false };
  },
  ruchy(s) { const L = []; for (const k of s.rece[s.tura]) { const z = zbicia(s.stol, k); if (z.length) for (const x of z) L.push({ k, z: x }); else L.push({ k, z: [] }); } return L; },
  graj(s, r) {
    const p = s.tura; usun(s.rece[p], r.k); s.ost = { p, k: r.k, z: r.z, sc: false };
    if (r.z.length) { s.stol = bez(s.stol, r.z); s.zebrane[p].push(r.k, ...r.z); s.ostatni = p; const ostatnia = !s.talia.length && s.rece.every(x => !x.length); if (!s.stol.length && !ostatnia) { s.scopy[p]++; s.ost.sc = true; } } else s.stol.push(r.k);
    s.tura = (p + 1) % s.n; s.pauza++; dobierz(s); if (s.rece.every(x => !x.length)) { if (s.ostatni !== null) { s.zebrane[s.ostatni].push(...s.stol); s.reszta = s.stol; s.stol = []; } s.koniec = true; }
  },
  wynik(s) { const l = liczenie(s), punkty = Array.from({ length: s.n }, (_, p) => l.pk[druz(s)(p)]); return { punkty, opis: `<strong>${s.n === 4 ? `wy ${l.pk[0]}, oni ${l.pk[1]}` : l.pk.join(' : ')}</strong><br>${l.za.join(', ') || 'nikt nic'}${l.x.some(y => y.sc) ? `; scopy ${l.x.map(y => y.sc).join(' : ')}` : ''}` }; },
  koniecMeczu(m) { const p = m.n === 4 ? m.punkty.slice(0, 2) : m.punkty, naj = Math.max(...p); if (naj < 11 || p.filter(x => x === naj).length > 1) return null; const ja = p[0] === naj; return { wygrana: ja, tekst: `${ja ? (m.n === 4 ? 'Wygraliście' : 'Wygrałeś') : m.n === 4 ? 'Przegraliście' : 'Przegrałeś'} ${p.join(' : ')}` }; },
  punktyNazwa: (m, i) => m.n === 4 ? (i > 1 ? '' : `${i ? 'oni' : 'wy'} <b>${m.punkty[i]}</b>`) : `${G.nazwy(m)[i]} <b>${m.punkty[i]}</b>`,
  losuj: (s, kto, los) => losujRece(G, s, kto, los, { dodatkowe: s.talia.length ? [{ karty: s.talia, daj: (d, t) => { d.talia = t; } }] : [] }),
  // szybka gra: bierz najwięcej (7♦, karo, scopa), a gdy nic nie bierzesz, nie zostawiaj na stole sumy do 10
  szybki(s, L, los) { if (los() < .15) return L[Math.floor(los() * L.length)]; const sum = t => t.reduce((a, k) => a + W(k), 0), v = r => r.z.length ? 10 + r.z.length * 2 + ile(r.z.concat(r.k), k => S(k) === 1) * 2 + (r.z.concat(r.k).includes(SD) ? 12 : 0) + (r.z.length === s.stol.length ? 25 : 0) + (W(r.k) === 7 ? 3 : 0) : -(sum(s.stol) + W(r.k) <= 10 ? 15 : 0) - (r.k === SD ? 12 : 0) - (S(r.k) === 1 ? 3 : 0) - W(r.k) * .3; return L.reduce((a, b) => v(b) > v(a) ? b : a); },
  opis: (s, r) => G.etykieta(s, r) + (r.z.length && r.z.length === s.stol.length && (s.talia.length || s.rece.some((x, p) => x.length > (p === s.tura ? 1 : 0))) ? ', <b>scopa!</b>' : ''), jawny: () => true,
  zdarzenia: s => s.koniec && s.reszta && s.reszta.length ? [`resztę ze stołu (${karty(s.reszta)}) bierze ${G.nazwy(s)[s.ostatni]}`] : [],
  tokeny: (s, r) => ['k' + r.k, ...r.z.map(k => 's' + k)], jednostka: 'punkty', etap: () => 'gra', bezDziennika: true, testM: 60,
  etykieta: (s, r) => typeof r === 'object' ? `${karta(r.k)}${r.z.length ? ` bierze ${karty(r.z)}` : ' na stół'}` : String(r), potwierdz: (s, r) => r.z.length ? 'Bierz' : 'Połóż na stół',
  widok(s, ja, U) {
    const g = {}; for (let p = 0; p < s.n; p++) g[p] = { info: `${s.koniec ? '' : `${kart(s.rece[p].length)} na ręce · `}zebrane ${s.zebrane[p].length}${ile(s.zebrane[p], k => S(k) === 1) ? `, karo ${ile(s.zebrane[p], k => S(k) === 1)}` : ''}${s.zebrane[p].includes(SD) ? ', 7♦' : ''}${s.scopy[p] ? `, scopy ${s.scopy[p]}` : ''}` };
    const stol = s.stol.length ? `<div class="karty">${s.stol.map(k => U.cel('s' + k, karta(k).replace(/<[^>]+>/g, ''), `karta k${S(k)}`)).join('')}</div>` : '<div class="opis">stół pusty</div>';
    return { info: [`talia ${s.talia.length}`, `stół: suma ${s.stol.reduce((a, k) => a + W(k), 0)}`], gracze: g, srodek: stol,
      reka: s.koniec ? '' : `<div class="karty">${s.rece[ja].slice().sort((a, b) => W(a) - W(b) || S(a) - S(b)).map(k => U.kz(k)).join('')}</div>`, pytanie: s.koniec ? '' : 'Zagraj kartę; jeśli bierzesz, zaznacz też karty ze stołu. Figury: W 8, D 9, K 10.' };
  },
  wyjasnij: () => ['Zagraną kartą bierzesz ze stołu kartę równą albo kilka o tej sumie (pojedyncza równa ma pierwszeństwo). Figury: W 8, D 9, K 10.', 'Scopa: wyczyszczony stół, 1 punkt. Na koniec po punkcie za najwięcej kart, najwięcej karo, 7♦ (i primierę, jeśli włączona).'],
  karty: s => [...s.rece.flat(), ...s.stol, ...s.talia, ...s.zebrane.flat()], talia: T40,
};
export default G;
