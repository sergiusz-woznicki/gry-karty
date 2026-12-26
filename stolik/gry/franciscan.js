// The Franciscan Diamond (Ken Shogren), 2-4 os: tajna rola na całą partię, trzy podania przed lewami, bierze najniższa karta. Zasady: gry/wybrane/tt-franciscan-diamond.txt, sim/franciscan.mjs.
import { S, R, K, karta, karty, kolor, sortuj } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { nowaGraLewowa, losujRece, srodekLewy } from '../wspolne/lewy.js'; import { NAZWY } from '../wspolne/stol.js';
// kolory: 0 trefl, 1 karo, 2 kier, 3 pik; rola = jej kolor; WROG[c]: kolor, który bije c i odbiera punkty roli c
export const T18 = [[1, 3], [3, 4], [2, 5], [0, 6]].flatMap(([c, n]) => Array.from({ length: n }, (_, i) => K(c, i + 1))), WROG = [1, 3, 0, 2], ROLE = [1, 3, 2, 0], RN = ['Policja', 'Złodziejka', 'Femme fatale', 'Detektyw'], PLUS = [2, 4, 6, 5], MINUS = [4, 3, 5, 4];
// mnożniki ról: z oryginału; wyrównane na 3 i 4 osoby (we dwoje oryginalne są w porządku)
export const MNOZ = { o: [5, 5, 2, 3], w3: [5, 4, 2, 3], w4: [5, 4, 2, 4] }, mnozniki = (o, n) => o !== 'o' && MNOZ['w' + n] || MNOZ.o, ROZDAN = { 2: 4, 3: 6, 4: 8 }; const RECE = { 2: 7, 3: 5, 4: 4 };
// podania: [ile kart, o ile miejsc dalej]; we trzech środkowe to po jednej do każdego
const PODANIA = { 2: [[3, 1], [2, 1], [1, 1]], 3: [[3, 1], [1, 1], [1, 2], [1, 2]], 4: [[3, 1], [2, 2], [1, 3]] }, KOMU = (n, d) => n === 2 ? 'botowi' : d === 1 ? 'lewemu' : d === n - 1 ? 'prawemu' : 'graczowi naprzeciw';
export const wartosc = (mn, r, z) => (z[r] * PLUS[r] - z[WROG[r]] * MINUS[r]) * mn[r];
export function bierze(L) { const c = S(L[0].k), w = L.some(x => S(x.k) === WROG[c]) ? WROG[c] : c; return L.filter(x => S(x.k) === w).reduce((a, b) => R(b.k) < R(a.k) ? b : a); }
// role innych bot zgaduje ze zdobytych kart: ile każdego koloru ponad równy podział; dużo własnego koloru za rolą, dużo wrogiego przeciw (wagi z regresji, sim/franciscan.mjs, tryb role; takie same na 2, 3 i 4 osoby)
export const cechy = (z, n, r) => [6, 3, 5, 4].map((m, c) => (z[c] - m * r * (RECE[n] * n / 18) / n) / Math.sqrt(m * r));
export function szanse(s, p) { const n = s.rece.length, r = s.nr + s.nrLewy / RECE[n]; if (!r) return [1, 1, 1, 1]; const f = cechy(s.przed[p].map((x, c) => x + s.zd[p][c]), n, r); return f.map((x, c) => Math.exp(2 * x - 2.1 * f[WROG[c]])); }
const podanie = s => PODANIA[s.rece.length][s.etapP];
function podaj(s) { const n = s.rece.length, [, d] = podanie(s); if (n > 2) s.wie = s.rece.map(() => []); s.dost = s.rece.map(() => []);
  s.wym.forEach((t, p) => { const q = (p + d) % n; s.dost[q] = t; s.rece[p] = s.rece[p].filter(k => !t.includes(k)); }); s.dost.forEach((t, q) => { const p = (q + n - d) % n; s.rece[q].push(...t); s.wie[q] = s.wie[q].filter(x => !t.includes(x.k)); for (const k of t) s.wie[p].push({ p: q, k }); });
  s.komu = d; s.wym = s.rece.map(() => []); s.pauza++; if (++s.etapP === PODANIA[n].length) s.faza = 'gra'; }
const G = {
  id: 'franciscan', nazwa: 'The Franciscan Diamond', krotko: 'Czarny kryminał: masz tajną rolę, zbierasz jej kolor i zgadujesz, kim są inni', plik: 'wybrane/tt-franciscan-diamond.txt',
  wersja: 'cała partia: 4, 6 albo 8 rozdań na 2, 3 albo 4 osoby. Role i punkty wychodzą na jaw po ostatnim.',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [[2, '2 osoby'], [3, '3 osoby'], [4, '4 osoby']] }, { id: 'mn', nazwa: 'Mnożniki ról (3-4 osoby)', lista: [['w', 'wyrównane'], ['o', 'z oryginału']] }],
  testOpcje: o => +o.osob > 2 || o.mn === 'w',
  mecz: (o, l) => ({ n: +o.osob, start: Math.floor(l() * +o.osob), role: tasuj(ROLE.slice(), l).slice(0, +o.osob), zd: Array.from({ length: +o.osob }, () => [0, 0, 0, 0]) }), tytul: m => `${Math.min(m.nr + 1, ROZDAN[m.n])} z ${ROZDAN[m.n]}`,
  rozdaj(m, l) { const n = m.n, t = tasuj(T18.slice(), l), st = (m.start + m.nr) % n; return Object.assign(nowaGraLewowa(m.role.map(() => t.splice(0, RECE[n])), 4, st), { nr: m.nr, role: m.role.slice(), mn: mnozniki(m.o.mn, n), przed: m.zd.map(x => x.slice()), zd: m.role.map(() => [0, 0, 0, 0]), reszta: t, faza: 'pas', etapP: 0, wychodzi: st, wym: m.role.map(() => []), dost: null, komu: 0, wie: m.role.map(() => []), nrLewy: 0, ostatnie: m.nr + 1 === ROZDAN[n] }); },
  ruchy(s) { if (s.koniec) return []; const r = s.rece[s.tura]; if (s.faza === 'pas') return r.filter(k => !s.wym[s.tura].includes(k)); if (!s.lewa.length) return r.slice(); const c = S(s.lewa[0].k); return r.some(k => S(k) === c) ? r.filter(k => S(k) === c || S(k) === WROG[c]) : r.slice(); },
  graj(s, k) {
    const p = s.tura, n = s.rece.length; if (s.faza === 'pas') { s.wym[p].push(k); if (s.wym[p].length < podanie(s)[0]) return; s.tura = (p + 1) % n; if (s.tura === s.wychodzi) podaj(s); return; }
    if (!s.lewa.length) { s.ost = null; s.dost = null; } else { const c = S(s.lewa[0].k); if (S(k) !== c && S(k) !== WROG[c]) s.braki[p][c] = 1; }
    s.rece[p].splice(s.rece[p].indexOf(k), 1); s.zeszlo.push(k); s.wie = s.wie.map(w => w.filter(x => x.k !== k)); s.lewa.push({ p, k }); s.tura = (p + 1) % n; if (s.lewa.length < n) return;
    const w = bierze(s.lewa).p; for (const x of s.lewa) s.zd[w][S(x.k)]++; s.ost = { lewa: s.lewa, bierze: w }; s.lewa = []; s.lewy[w]++; s.nrLewy++; s.tura = w; s.pauza++; if (!s.rece[w].length) s.koniec = true;
  },
  wynik(s) { const n = s.rece.length, N = NAZWY[n], z = s.przed.map((x, p) => x.map((y, c) => y + s.zd[p][c])), w = z.map((x, p) => wartosc(s.mn, s.role[p], x));
    if (!s.ostatnie) return { punkty: w.map(() => 0), zd: z, opis: `<strong>Rozdanie ${s.nr + 1} z ${ROZDAN[n]}</strong><br>zdobyte razem: ${z.map((x, p) => `${N[p]} ${zdHTML(x)}`).join('; ')}` };
    return { punkty: w, zd: z, opis: `<strong>Role odkryte</strong><br>${w.map((x, p) => { const r = s.role[p]; return `${N[p]}: ${RN[r]}, ${z[p][r]}${kolor(r)} i ${z[p][WROG[r]]}${kolor(WROG[r])}, <b>${x}</b>`; }).join('<br>')}` }; },
  zamknij(m, s, w) { m.zd = w.zd; (m.lista ||= []).push(w.zd); },
  zapisHTML(m) { const N = NAZWY[m.n], kon = m.nr >= ROZDAN[m.n]; return `<div class="opis">Zdobyte karty, narastająco${kon ? '' : '. Punkty i role po ostatnim rozdaniu'}</div><table><tr><th></th>${N.map(x => `<th>${x}</th>`).join('')}</tr>${(m.lista || []).map((z, i) => `<tr><td>${i + 1}.</td>${z.map(x => `<td>${zdHTML(x)}</td>`).join('')}</tr>`).join('')}${kon ? `<tr><th>razem</th>${m.punkty.map((x, p) => `<th>${RN[m.role[p]]} ${x}</th>`).join('')}</tr>` : ''}</table>`; },
  koniecMeczu(m) { if (m.nr < ROZDAN[m.n]) return null; const sila = p => m.punkty[p] + ROLE.length / 100 - ROLE.indexOf(m.role[p]) / 100, naj = m.punkty.map((_, p) => p).reduce((a, b) => sila(b) > sila(a) ? b : a); return { wygrana: naj === 0, tekst: `${naj === 0 ? 'Wygrałeś' : 'Przegrałeś'} ${m.punkty.join(' : ')}` }; }, // remis: starszeństwo ról ♦ ♠ ♥ ♣
  losuj(s, ja, l) { const d = losujRece(G, s, ja, l, { dodatkowe: s.reszta.length ? [{ karty: s.reszta, daj: (x, t) => { x.reszta = t; } }] : [] }); d.wym = d.wym.map((t, p) => p === ja ? t : tasuj(d.rece[p].slice(), l).slice(0, t.length));
    const in_ = s.role.map((_, p) => p).filter(p => p !== ja), sz = in_.map(p => szanse(s, p)), wolne = ROLE.filter(r => r !== s.role[ja]), U = []; (function daj(i, u, w) { if (i === in_.length) U.push([w, u]); else for (const r of wolne) if (!u.includes(r)) daj(i + 1, [...u, r], w * sz[i][r]); })(0, [], 1); // role innych: układy z szansą według zdobytych kart
    let x = l() * U.reduce((a, u) => a + u[0], 0), i = 0; while (i < U.length - 1 && (x -= U[i][0]) > 0) i++; in_.forEach((p, j) => { d.role[p] = U[i][1][j]; }); return d; },
  ocena(s) { const v = s.role.map((r, p) => wartosc(s.mn, r, s.zd[p])), a = v.reduce((x, y) => x + y, 0); return v.map(x => x - (a - x) / (v.length - 1)); },
  naraz: s => s.faza === 'pas', szybki: (s, L, l) => L[Math.floor(l() * L.length)],
  etap: s => s.faza, testM: 60, bezPunktow: true, jednostka: 'punkty roli',
  opis: (s, k) => s.faza === 'pas' ? `podaje ${KOMU(s.rece.length, podanie(s)[1])}: ${karty([k])}` : null,
  widok(s, ja, U) {
    const n = s.rece.length, r = s.role[ja], pas = s.faza === 'pas', razem = p => s.przed[p].map((x, c) => x + s.zd[p][c]), g = {}, konc = s.koniec && s.ostatnie; for (let p = 0; p < n; p++) g[p] = { rola: konc ? RN[s.role[p]] : p === s.wychodzi ? 'rozdaje' : '', info: `zdobyte ${zdHTML(razem(p))}` };
    g[ja] = { rola: RN[r], info: `zdobyte ${zdHTML(razem(ja))}` }; const [ile, d] = pas ? podanie(s) : [], w = s.wym[ja], dost = s.dost && s.dost[ja].length ? `Dostałeś: ${karty(s.dost[ja])}` : '';
    return { info: [`zbierasz <b>${kolor(r)}</b> +${PLUS[r] * s.mn[r]}`, `unikasz <b>${kolor(WROG[r])}</b> −${MINUS[r] * s.mn[r]}`, `masz <b>${wartosc(s.mn, r, razem(ja))}</b>`, ...(pas ? [`podanie ${s.etapP + 1} z ${PODANIA[n].length}`] : [`lewa ${Math.min(RECE[n], s.nrLewy + 1)} z ${RECE[n]}`])], gracze: g,
      srodek: (pas ? `<div class="wynik">Każdy podaje ${ile === 1 ? 'jedną kartę' : `${ile} karty`} ${n === 2 ? 'drugiemu' : d === 1 ? 'w lewo' : d === n - 1 ? 'w prawo' : 'naprzeciw'}.${w.length ? `<br>Podajesz: ${karty(w)}` : ''}</div>` : srodekLewy(s, U, n, ja)) + (dost && !s.lewa.length ? `<div class="wynik">${dost}</div>` : ''), reka: U.reka(sortuj(pas ? s.rece[ja].filter(k => !w.includes(k)) : s.rece[ja])),
      pytanie: !U.gram ? '' : pas ? `Wybierz kartę dla ${n === 2 ? 'bota' : { lewemu: 'lewego', prawemu: 'prawego' }[KOMU(n, d)] || 'gracza naprzeciw'}${ile > 1 ? ` (${w.length + 1} z ${ile})` : ''}.` : s.lewa.length ? (c => `${kolor(c)} albo bijący ${kolor(WROG[c])}. Bierze najniższa.`)(S(s.lewa[0].k)) : 'Wyjdź dowolną kartą.' };
  },
  wyjasnij: s => ['Rola jest tajna i zostaje na całą partię. Zbierasz karty jej koloru, a karty koloru wrogiego odbierają punkty. Reszta kolorów nic ci nie daje.', `Role: ${ROLE.map(r => `${RN[r]} zbiera ${kolor(r)}, wróg ${kolor(WROG[r])}`).join('; ')}.`, `W lewie bierze najniższa karta koloru wyjścia. Bije ją kolor wrogi: ${ROLE.map(c => `${kolor(WROG[c])} bije ${kolor(c)}`).join(', ')}. Wtedy bierze najniższa bijąca.`, 'Masz kolor wyjścia? Dołóż go albo zagraj kolor wrogi. Nie masz: wolno wszystko.', 'Zdobyte karty wszystkich są jawne, więc podpowiadają, kto jest kim. W talii jest 3 ♦, 4 ♠, 5 ♥ i 6 ♣; as to 1.'],
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.reszta], talia: T18,
};
const zdHTML = z => ROLE.map(c => `${kolor(c)}${z[c]}`).join(' ');
export default G;
