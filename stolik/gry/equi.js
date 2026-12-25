// Equilibriscola: licytacja o rodzaj gry (kolor atu, bez atu, wszystkie atu) i punkty z lew; w atu kolejność odwrócona. Zasady: gry/wybrane/tt-equilibriscola.txt.
import { S, R, K, kolor, ranga, lew as lewT, pkt, karta } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaNaOczka, srodekLewy } from '../wspolne/lewy.js'; import { nowaLicytacja, licytuj } from '../wspolne/licytacja.js';
export const T48 = [0, 1, 2, 3].flatMap(c => [2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14].map(r => K(c, r)));
export const BA = 4, WA = 5, M = 'CDHSNA', wart = k => [4, 3, 2][13 - R(k)] || 1, szczebel = m => m < 4 ? 0 : m - 3; // rodzaje: 0-3 kolor atu, 4 bez atu, 5 wszystkie atu
const zO = o => ({ w: parseInt(o), m: M.indexOf(o.at(-1)) }), miano = m => m === BA ? 'BA' : m === WA ? 'WA' : kolor(m), nazwaO = o => o === 'pas' ? 'pas' : `${zO(o).w} ${miano(zO(o).m)}`;
const ATU = [0, 0, 13, 12, 11, 10, 9, 8, 7, 6, 0, 5, 4, 3, 14], ZWYKLA = [0, 0, 2, 3, 4, 5, 6, 7, 8, 9, 0, 13, 12, 14, 1]; // A 2 3 ... 9 W D K; K W D 9 ... 2 A (indeks: ranga, as 14)
const odwr = (atu, k) => atu === WA || S(k) === atu, sila = (atu, k) => (odwr(atu, k) ? ATU : ZWYKLA)[R(k)];
const razem = (s, a, b) => s.n === 4 ? (a + b) % 2 === 0 : a === b, strona = (s, p) => s.pkt.reduce((a, x, q) => a + (razem(s, p, q) ? x : 0), 0);
// punkty z lew, jakie zbierze strona licytującego: stała + waga każdej karty (kolor: karta atu, karta z boku; BA; WA), indeks jak T48: 2-9 W D K A; regresja: sim/equi.mjs wagi
export const WAGI = {
  4: [[0, [8.3,7.3,6.9,6.6,6.3,6,5.9,5.7,6.3,5.8,6,9.5], [3.2,3.2,3.2,3.2,3.2,3.3,3.3,3.7,5,4.1,7.2,3]], [0, [3.4,3.5,3.5,3.6,3.7,3.9,3.9,4.5,6.3,5.3,9.2,3.4], [3.4,3.5,3.5,3.6,3.7,3.9,3.9,4.5,6.3,5.3,9.2,3.4]], [0, [7.2,5.4,4.5,4.3,3.8,3.8,3.5,3.6,3.3,3.5,3,8.6], [7.2,5.4,4.5,4.3,3.8,3.8,3.5,3.6,3.3,3.5,3,8.6]]],
  2: [[0, [4.8,4.7,4.3,4.3,3.8,3.6,3.5,3.8,3.4,3.5,3.2,5.9], [.6,.7,.9,.8,1,1.4,1.5,1.8,2.9,3.3,5,.2]], [0, [1,1.3,1.4,1.4,1.5,1.6,1.7,2.4,3.7,4,6,1.1], [1,1.3,1.4,1.4,1.5,1.6,1.7,2.4,3.7,4,6,1.1]], [0, [3.8,3.7,3.1,2.6,2.3,2.2,1.8,1.7,1.4,.6,-.5,4.4], [3.8,3.7,3.1,2.6,2.3,2.2,1.8,1.7,1.4,.6,-.5,4.4]]] };
export function wycena(r, m, n) { const [c, a, b] = WAGI[n][szczebel(m)]; let e = c; for (const k of r) e += (S(k) === m ? a : b)[R(k) > 9 ? R(k) - 3 : R(k) - 2]; return e; }
const ostatnia = (s, p) => { const x = s.lic.odz.filter(y => y.p === p); const o = x.filter(y => y.o !== 'pas').at(-1); return o ? zO(o.o).m : x.length ? -1 : null; }; // rodzaj, -1: same pasy, null: nic nie mówił
function wyceny(s, p = s.tura) { const v = [0, 1, 2, 3, 4, 5].map(m => wycena(s.rece[p], m, s.n)); if (s.n === 4) { const x = ostatnia(s, (p + 2) % 4); if (x !== null && x >= 0) v[x] += 3; for (const q of [(p + 1) % 4, (p + 3) % 4]) { const y = ostatnia(s, q); if (y !== null && y >= 0) v[y] -= 3; } } return v; }
const punktyZa = (K, x) => x < K ? null : x === 72 ? (K === 72 ? 250 : 200) : (x < 55 ? 36 : K >= 55 ? 108 : 72) + x;
const G = {
  id: 'equi', nazwa: 'Equilibriscola', krotko: 'Licytujesz rodzaj gry i punkty; w atu as i dwójka biją króla', plik: 'wybrane/tt-equilibriscola.txt',
  wersja: '4 osoby w parach (licytacja po ośmiu kartach z dwunastu) albo we dwoje (po 16 kart, przez osiem lew dobieranie). Do 500 albo krócej, do 250. Do wyboru w licytacji są trzy najbliższe stawki oraz 55 i 72.',
  opcje: [{ id: 'sklad', nazwa: 'Gracze', lista: [['4', '4 osoby, pary'], ['2', 'we dwoje']] }, { id: 'lic', nazwa: 'Licytacja', lista: [['rowna', 'jak w brydżu: stawka tylko rośnie'], ['oryg', 'oryginalna: wyższy rodzaj zaczyna znowu od 37']] }, { id: 'do', nazwa: 'Mecz', lista: [['500', 'do 500'], ['250', 'krótszy, do 250']] }],
  mecz: (o, l) => { const n = +o.sklad; return { n, start: Math.floor(l() * n), atak: null, komplet: null }; }, nazwy: m => m.n === 4 ? ['Ty', 'Lewy', 'Partner', 'Prawy'] : ['Ty', 'Bot'],
  silaKarty: (s, k) => sila(s.atu, k),
  rozdaj(m, los) {
    const n = m.n, ile = n === 4 ? 8 : 16, t = tasuj(T48.slice(), los), s = nowaGraLewowa(Array.from({ length: n }, () => t.splice(0, ile)), null, (m.start + m.nr) % n);
    return Object.assign(s, { n, rowna: m.o.lic !== 'oryg', pierwszy: s.tura, talon: t, lic: nowaLicytacja(), gracz: null, K: 0, pkt: Array(n).fill(0), zagrane: s.rece.map(() => []), mx: s.rece.map(() => [99, 99, 99, 99]), wziete: null, faza: 'licytacja' }); // mx: ile najwyżej kart koloru może mieć gracz (bez koloru, potem dobrane)
  },
  ruchy(s) {
    if (s.faza === 'licytacja') { const o = s.lic.ost && zO(s.lic.ost.o), L = []; for (let m = 0; m < 6; m++) { const wyzej = o && szczebel(m) > szczebel(o.m), min = !o ? 37 : s.rowna ? o.w + (wyzej ? 0 : 1) : wyzej ? 37 : szczebel(m) === szczebel(o.m) ? o.w + 1 : 99; for (const w of new Set([min, min + 1, min + 2, 55, 72])) if (w >= min && w <= 72) L.push([w, m]); } return ['pas', ...L.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([w, m]) => w + M[m])]; }
    const L = doKoloru(G, s); if (!s.lewa.length || s.atu > 3 || S(L[0]) === S(s.lewa[0].k)) return L.slice(); const a = L.filter(k => S(k) === s.atu); return a.length ? a : L.slice();
  },
  graj(s, r) {
    const p = s.tura, n = s.n;
    if (s.faza === 'licytacja') { const w = licytuj(s, r, n); if (w === 'pasy') s.koniec = s.pasy = true; if (w === 'kontrakt') { const x = zO(s.lic.ost.o); Object.assign(s, { faza: 'gra', gracz: s.lic.ost.p, K: x.w, atu: x.m, tura: s.pierwszy }); if (n === 4) for (let q = 0; q < 4; q++) s.rece[q].push(...s.talon.splice(0, 4)); } return; }
    const x = s.mx[p]; if (s.lewa.length) { const c = S(s.lewa[0].k); if (S(r) !== c) { x[c] = 0; s.braki[p][c] = 1; if (s.atu < 4 && S(r) !== s.atu) { x[s.atu] = 0; s.braki[p][s.atu] = 1; } } } if (x[S(r)] < 90) x[S(r)]--;
    s.zagrane[p].push(r); const w = poloz(G, s, r); if (w < 0) return; const zebr = s.ost.lewa.reduce((a, y) => a + wart(y.k), 0); s.pkt[w] += zebr; s.wziete = { w, zebr, k: null };
    if (s.talon.length) { const a = s.talon.shift(), b = s.talon.shift(); s.rece[w].push(a); s.rece[1 - w].push(b); s.wziete.k = w ? [b, a] : [a, b]; for (const y of s.mx) for (let c = 0; c < 4; c++) if (y[c] < 90) y[c]++; for (const y of s.braki) y.fill(0); } else if (!s.rece[w].length) s.koniec = true;
  },
  wynik(s) {
    const n = s.n; if (s.pasy) return { punkty: Array(n).fill(0), opis: '<strong>Same pasy</strong><br>rozdaje się jeszcze raz' }; const x = strona(s, s.gracz), y = 72 - x, a = punktyZa(s.K, x), obr = a === null && y >= 55 ? 3 * y : y, my = razem(s, 0, s.gracz);
    const punkty = s.rece.map((_, p) => razem(s, p, s.gracz) ? a ?? 0 : obr), kto = s.gracz ? G.nazwy(s)[s.gracz].toLowerCase() : 'ty', prem = a === null ? (y === 72 ? '; komplet obrońców wygrywa mecz' : y >= 55 ? '; obrońcy 55 lub więcej: potrójnie' : '') : x === 72 ? '; komplet' : x >= 55 ? `; 55 lub więcej: premia ${s.K >= 55 ? 108 : 72}` : '';
    return { punkty, opis: `<strong>${nazwaO(s.K + M[s.atu])}, ${kto}: ${a === null ? 'bez ' + (s.K - x) : 'wykonany'}</strong><br>z lew ${my ? x : y} : ${my ? y : x}${prem}<br>zapis ${n === 4 ? `wy ${punkty[0]}, oni ${punkty[1]}` : `${punkty[0]} : ${punkty[1]}`}` };
  },
  zamknij(m, s) { if (s.pasy) { m.historia.pop(); m.nr--; m.start = (m.start + 1) % m.n; return; } m.atak = s.gracz % 2; m.komplet = strona(s, s.gracz) === 0 ? 1 - m.atak : null; },
  koniecMeczu(m) {
    const [a, b] = m.punkty, prog = +m.o.do, my = m.n === 4; let w = m.komplet; if (w === null) { if (Math.max(a, b) < prog) return null; w = Math.min(a, b) >= prog ? m.atak : a >= prog ? 0 : 1; }
    return { wygrana: w === 0, tekst: `${w ? 'Przegra' : 'Wygra'}${my ? 'liście' : 'łeś'} ${a} : ${b}${m.komplet !== null ? ' (komplet w obronie)' : Math.min(a, b) >= prog ? ' (oba wyniki za progiem: wygrywa atakujący)' : ''}` };
  },
  losuj(s, kto, los) {
    const jeden = () => {
      if (s.n === 4 || !s.talon.length || s.faza === 'licytacja') return losujRece(G, s, kto, los, { dodatkowe: s.talon.length ? [{ karty: s.talon, daj: (d, t) => { d.talon = t; } }] : [] });
      const d = kopia(s), q = 1 - kto, pula = tasuj([...s.rece[q], ...s.talon], los), ile = s.rece[q].length, zost = s.mx[q].slice(), r = [], nie = []; for (const k of pula) if (r.length < ile && zost[S(k)] > 0) { zost[S(k)]--; r.push(k); } else nie.push(k); while (r.length < ile) r.push(nie.pop()); d.rece[q] = r; d.talon = nie; return d;
    };
    const mow = []; for (let p = 0; p < s.n; p++) if (p !== kto) { const m = ostatnia(s, p); if (m !== null) mow.push([p, m]); } if (!mow.length || s.zeszlo.length > 24) return jeden();
    let naj = null, nw = -1e9; for (let i = 0; i < 5; i++) { const d = jeden(); let v = 0; for (const [p, m] of mow) { const r = d.rece[p].concat(s.zagrane[p]); v += m >= 0 ? wycena(r, m, s.n) : -.4 * Math.max(...[0, 1, 2, 3, 4, 5].map(x => wycena(r, x, s.n))); } if (v > nw) { nw = v; naj = d; } } return naj;
  },
  szybki(s, L, los) {
    if (s.faza !== 'licytacja') return szybkaNaOczka(G, s, L, los, { wart, razem: (a, b) => razem(s, a, b) });
    if (s.lic.ost && s.n === 4 && s.lic.ost.p === (s.tura + 2) % 4 && los() < .8) return 'pas'; const v = wyceny(s); let b = 'pas', nv = 0; const byl = new Set(); for (const o of L) { if (o === 'pas') continue; const { w, m } = zO(o); if (byl.has(m)) continue; byl.add(m); const x = v[m] + los() * 3 - 1.5 - w; if (x >= nv) { nv = x; b = o; } } return b;
  },
  kandydaci(s, L) {
    if (s.faza === 'licytacja') { const v = wyceny(s); return L.filter(o => o === 'pas' || zO(o).w <= v[zO(o).m] + 1.5); }
    if (L.length < 3) return L; return L.filter(k => !L.some(x => S(x) === S(k) && sila(s.atu, x) === sila(s.atu, k) + 1 && wart(x) === wart(k))); // z sąsiednich kart tej samej wartości wystarczy najsilniejsza
  },
  kolumny: s => s.faza === 'licytacja' ? 6 : 0, kolejnoscMian: M, etap: s => s.faza, jednostka: 'punkty', testM: 80,
  punktyNazwa: (m, i) => m.n === 4 ? (i > 1 ? '' : `${i ? 'oni' : 'wy'} <b>${m.punkty[i]}</b>`) : `${['Ty', 'Bot'][i]} <b>${m.punkty[i]}</b>`,
  etykieta: (s, r) => nazwaO(r), opis: (s, r) => s.faza === 'licytacja' ? nazwaO(r) : null,
  poLewie(s, ja, kon) { const x = s.wziete; return !x ? '' : pkt(x.zebr) + (x.k ? `; dobierasz ${karta(x.k[ja])}, Bot ${kon ? karta(x.k[1 - ja]) : 'zakrytą'}` : ''); },
  widok(s, ja, U) {
    const lic = s.faza === 'licytacja' || s.pasy, n = s.n, g = {}, a = lic ? BA : s.atu, pokaz = { sila: k => sila(a, k), ...(a < 4 ? { kolejnosc: [a, ...[3, 2, 0, 1].filter(c => c !== a)], grupa: S } : {}) }, my = !lic && razem(s, ja, s.gracz), x = lic ? 0 : strona(s, s.gracz);
    for (let p = 0; p < n; p++) g[p] = { rola: s.gracz === p ? 'rozgrywa' : '', info: lic ? s.lic.odz.filter(y => y.p === p).map(y => nazwaO(y.o)).join(', ') : `${lewT(s.lewy[p])}, ${pkt(s.pkt[p])}`, karty: s.koniec && p !== ja ? U.tekst(s.rece[p].concat(s.zagrane[p]), pokaz) : '' };
    const At = 'A 2 3 … 9 ' + [11, 12, 13].map(ranga).join(' '), Zw = [13, 11, 12].map(ranga).join(' ') + ' 9 … 3 2 A';
    return { info: lic ? ['licytacja'] : [`kontrakt <b>${nazwaO(s.K + M[s.atu])}</b>`, `${my ? (n === 4 ? 'macie' : 'masz') : n === 4 ? 'oni mają' : 'Bot ma'} <b>${x}</b> z ${s.K}`, ...(s.talon.length ? [`w talonie ${s.talon.length}`] : [])], gracze: g, srodek: lic ? '' : srodekLewy(s, U, n, ja) + (n === 2 && s.wziete && !s.lewa.length ? `<div class="wynik">${G.poLewie(s, ja, s.koniec)}</div>` : ''),
      reka: s.koniec ? U.tekst(s.rece[ja].concat(s.zagrane[ja]), pokaz) : U.reka(s.rece[ja], pokaz), pytanie: lic ? `Rodzaj gry i ile punktów z 72 zbierze${n === 4 ? 'cie' : 'sz'}. ${n === 4 ? 'Po licytacji każdy dostanie jeszcze 4 karty.' : 'Potem dobierzesz jeszcze 8 kart.'}` : a === BA ? `Od najsilniejszej: ${Zw}.` : a === WA ? `Od najsilniejszej: ${At}.` : `Atu ${kolor(a)}: ${At}. Reszta: ${Zw}.` };
  },
  wyjasnij: s => ['Licytujesz rodzaj gry i punkty z lew: K 4, D 3, W 2, każda inna 1, razem 72. Najmniej 37. Pas nie jest ostateczny.', 'Rodzaje od najniższego: kolor atu, BA (bez atu), WA (wszystkie kolory to atu). ' + (s.rowna ? 'Przebijasz większą liczbą punktów albo tą samą w wyższym rodzaju.' : 'Wyższy rodzaj przebija każdą stawkę niższego i zaczyna znowu od 37; w tym samym rodzaju trzeba dać więcej punktów.'), 'W atu siła jest odwrócona: A 2 3 … 9 W D K, as najsilniejszy, król najsłabszy. Poza atu: K W D 9 … 2 A (walet bije damę).', 'Do koloru; nie masz go: musisz dać atu, ale nie musisz bić.', 'Wykonany kontrakt: 36 i punkty z lew (od 55: 72, a gdy było zapowiedziane, 108). Obrońcy zapisują swoje punkty z lew, przy wpadce od 55 potrójnie.'],
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.talon], talia: T48,
};
export default G;
