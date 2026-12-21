// Kasyno: zbieranie ze stołu kartą równą albo sumą, z budowaniem. Zasady: gry/wybrane/mix-kasyno-scopa.txt (wg pagat.com).
import { S, R, talia, usun, ZNAK, ranga, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
// Royal Casino (opcja): W 11, D 12, K 13 liczą się jak liczby (biorą sumy, budują do 13); ROY ustawiane z s.royal przy każdym wejściu
let ROY = false; const ustaw = s => { ROY = !!s.royal; };
const W = k => R(k) === 14 ? 1 : R(k) <= 10 || ROY ? R(k) : 0, fig = k => !ROY && R(k) >= 11 && R(k) <= 13, nazwa = k => ranga(R(k)) + ZNAK[S(k)];
// stół: karty (liczby) i budowle { bud: [karty], v, p }
const wart = x => typeof x === 'number' ? W(x) : x.v, id = x => typeof x === 'number' ? 'k' + x : 'b' + x.bud[0], karty = x => typeof x === 'number' ? [x] : x.bud;
function podzial(t, w) { if (!t.length) return true; const [a, ...r] = t; if (wart(a) > w) return false; if (wart(a) === w) return podzial(r, w); if (typeof a !== 'number') return false; // budowla tylko w całości
  const idz = (i, suma, wz) => { if (suma === w) return podzial(r.filter((_, j) => !wz.includes(j)), w); for (let j = i; j < r.length; j++) if (typeof r[j] === 'number' && suma + W(r[j]) <= w) { if (idz(j + 1, suma + W(r[j]), [...wz, j])) return true; } return false; }; return idz(0, W(a), []); }
function zbicia(stol, k) { const o = []; if (fig(k)) { for (const x of stol) if (typeof x === 'number' && R(x) === R(k)) o.push([x]); return o; }
  const w = W(k), kand = stol.filter(x => wart(x) <= w && (typeof x === 'number' ? !fig(x) : true)); if (kand.length > 12) kand.length = 12;
  for (let m = 1; m < 1 << kand.length; m++) { const t = kand.filter((_, i) => m >> i & 1); if (t.reduce((a, x) => a + wart(x), 0) % w === 0 && podzial(t.slice().sort((a, b) => wart(b) - wart(a)), w)) o.push(t); } return o; }
function budowy(stol, reka, k) { if (fig(k)) return []; const o = [], liczby = stol.filter(x => typeof x === 'number' && !fig(x)).slice(0, 10);
  for (let m = 1; m < 1 << liczby.length; m++) { const t = liczby.filter((_, i) => m >> i & 1), v = W(k) + t.reduce((a, x) => a + W(x), 0); if (v <= (ROY ? 13 : 10) && reka.some(x => x !== k && W(x) === v && !fig(x))) o.push({ t, v }); } return o; }
function rozdajRece(s) { for (let i = 0; i < 4; i++) for (let p = 0; p < s.n; p++) if (s.talia.length) s.rece[(s.tura + p) % s.n].push(s.talia.pop()); }
export function liczenie(s) { const n = s.n, z = s.zebrane, pk = Array(n).fill(0), op = Array.from({ length: n }, () => []), naj = (f, ile, co) => { const v = z.map(f), m = Math.max(...v); if (v.filter(x => x === m).length === 1) { const p = v.indexOf(m); pk[p] += ile; op[p].push(co); } };
  naj(t => t.length, 3, 'najwięcej kart 3'); naj(t => t.filter(k => S(k) === 3).length, 1, 'najwięcej pik 1');
  z.forEach((t, p) => { if (t.includes(26)) { pk[p] += 2; op[p].push('10♦ 2'); } if (t.includes(50)) { pk[p]++; op[p].push('2♠ 1'); } const a = t.filter(k => R(k) === 14).length; if (a) { pk[p] += a; op[p].push(`asy ${a}`); } }); return { pk, op }; }
const G = {
  id: 'kasyno', nazwa: 'Kasyno', krotko: 'Zbieranie ze stołu kartą równą albo sumą; budowanie sum na następną kolejkę', plik: 'wybrane/mix-kasyno-scopa.txt',
  wersja: 'z botami, 2-4 osoby, każdy sobie. Budowla: dokładasz kartę do kart ze stołu, gdy masz na ręce kartę o tej sumie; zabiera ją tylko karta o tej wartości, w całości. Kto ma budowlę na stole, nie może tylko położyć karty. Resztę stołu bierze ostatni zbierający.',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['2', '2 osoby'], ['3', '3 osoby'], ['4', '4 osoby']] }, { id: 'do', nazwa: 'Gra', lista: [['21', 'do 21'], ['11', 'krótko, do 11']] }, { id: 'royal', nazwa: 'Figury', lista: [['nie', 'figura bierze tylko figurę'], ['tak', 'Royal: W 11, D 12, K 13, biorą sumy i budują do 13']] }],
  mecz: (o, l) => ({ n: +o.osob, start: Math.floor(l() * +o.osob) }), nazwy: m => m.n === 2 ? ['Ty', 'Bot'] : m.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : ['Ty', 'Lewy', 'Górny', 'Prawy'],
  rozdaj(m, l) { const t = tasuj(talia(), l), s = { n: m.n, talia: t, stol: t.splice(0, 4), rece: Array.from({ length: m.n }, () => []), zebrane: Array.from({ length: m.n }, () => []), ostatni: -1, royal: m.o.royal === 'tak', tura: (m.start + m.nr) % m.n, ost: null, pauza: 0, koniec: false }; rozdajRece(s); return s; },
  ruchy(s) { ustaw(s); if (s.koniec) return []; const p = s.tura, h = s.rece[p], L = [], mam = s.stol.some(x => typeof x === 'object' && x.p === p);
    for (const k of h) { for (const z of zbicia(s.stol, k)) L.push({ k, z: z.map(id) }); for (const b of budowy(s.stol, h, k)) L.push({ k, b: b.t, v: b.v }); if (!mam) L.push({ k }); }
    if (!L.length) for (const k of h) L.push({ k }); return L; },
  graj(s, r) {
    ustaw(s); const p = s.tura; usun(s.rece[p], r.k); s.ost = { p, ...r };
    if (r.z) { const wz = s.stol.filter(x => r.z.includes(id(x))); s.stol = s.stol.filter(x => !r.z.includes(id(x))); s.zebrane[p].push(r.k, ...wz.flatMap(karty)); s.ostatni = p; s.ost.wzial = wz.flatMap(karty); }
    else if (r.b) { s.stol = s.stol.filter(x => !(typeof x === 'number' && r.b.includes(x))); s.stol.push({ bud: [r.k, ...r.b], v: r.v, p }); }
    else s.stol.push(r.k);
    s.tura = (p + 1) % s.n;
    if (s.rece.every(h => !h.length)) { if (s.talia.length) { rozdajRece(s); s.pauza++; } else { if (s.ostatni >= 0) s.zebrane[s.ostatni].push(...(s.reszta = s.stol.flatMap(karty))); s.stol = []; s.koniec = true; } }
  },
  wynik(s) { const { pk, op } = liczenie(s), N = G.nazwy(s); return { punkty: pk, opis: N.map((x, p) => `<b>${x} ${pk[p]}</b>${op[p].length ? ` (${op[p].join(', ')})` : ''}`).join('<br>') }; },
  koniecMeczu(m) { const cel = +m.o.do, p = m.punkty, naj = Math.max(...p); if (naj < cel || p.filter(x => x === naj).length > 1) return null; return { wygrana: p[0] === naj, tekst: `${p[0] === naj ? 'Wygrałeś' : 'Przegrałeś'} ${p.join(' : ')}` }; },
  losuj(s, kto, l) { const d = kopia(s), pula = tasuj([...s.talia, ...s.rece.flatMap((h, p) => p === kto ? [] : h)], l); for (let p = 0; p < s.n; p++) if (p !== kto) d.rece[p] = pula.splice(0, s.rece[p].length); d.talia = pula; return d; },
  szybki(s, L, l) { ustaw(s); const cena = k => 1 + (S(k) === 3 ? .5 : 0) + (k === 26 ? 3 : 0) + (k === 50 ? 1.5 : 0) + (R(k) === 14 ? 1.5 : 0); let b = L[0], bv = -1e9;
    for (const r of L) { let v = r.z ? cena(r.k) + s.stol.filter(x => r.z.includes(id(x))).flatMap(karty).reduce((a, k) => a + cena(k), 0) : r.b ? 1.5 + r.b.length : -cena(r.k) * .5 - W(r.k) * .05; v += l() * .4; if (v > bv) { bv = v; b = r; } } return b; },
  kandydaci(s, L) { if (L.length <= 16) return L; const ile = r => r.z ? r.z.length + 1 : r.b ? .5 : 0; return L.slice().sort((a, b) => ile(b) - ile(a)).slice(0, 16); },
  tokeny: (s, r) => ['k' + r.k, ...(r.z ? r.z : r.b ? [...r.b.map(k => 'k' + k), 'bud'] : ['stol'])], etap: () => 'gra', bezDziennika: true, jednostka: 'punkty', testM: 40,
  opis: (s, r) => r.z ? `${kol(r.k)} zabiera ${s.stol.filter(x => r.z.includes(id(x))).flatMap(karty).map(kol).join(' ')}` : r.b ? `${[r.k, ...r.b].map(kol).join(' ')}: budowla ${r.v}` : `${kol(r.k)} na stół`, jawny: () => true,
  zdarzenia: s => s.koniec && s.reszta && s.reszta.length ? [`resztę ze stołu (${s.reszta.map(kol).join(' ')}) bierze ${G.nazwy(s)[s.ostatni]}`] : [],
  etykieta: (s, r) => opisR(s, r), potwierdz: (s, r) => opisR(s, r),
  wyjasnij: s => ['Zagrywasz kartę: zabierasz nią ze stołu karty równe albo grupy kart o jej sumie (kilka grup naraz wolno). ' + (s && s.royal ? 'Royal: W 11, D 12, K 13 liczą się jak liczby. A = 1.' : 'Figura zabiera tylko figurę tej samej rangi. A = 1.'), `Budowla: dokładasz kartę do kart ze stołu i zapowiadasz sumę (do ${s && s.royal ? 13 : 10}), jeśli masz na ręce kartę o tej wartości. Budowlę bierze tylko karta o jej wartości, w całości. Kto ma budowlę, nie może tylko położyć karty.`, 'Bez zbicia: kartę kładziesz na stół. Na koniec resztę stołu bierze ostatni zbierający.', 'Punkty: najwięcej kart 3, najwięcej pik 1, 10♦ 2, 2♠ 1, każdy as 1.', 'Klikanie: karta z ręki, potem karty ze stołu (albo „Na stół”, albo „Buduj”).'],
  widok(s, ja, U, m) {
    ustaw(s);
    const N = G.nazwy(m || s), ka = k => `<span class="k${S(k)}">${nazwa(k)}</span>`, moja = s.tura === ja && !s.koniec;
    const stol = s.stol.map(x => typeof x === 'number' ? U.cel('k' + x, nazwa(x), `karta k${S(x)}`) : U.cel(id(x), `${x.v}<small>${x.bud.map(nazwa).join(' ')} · ${x.p === ja ? 'twoja' : N[x.p]}</small>`, 'karta')).join('');
    const g = {}; for (let p = 0; p < s.n; p++) if (p !== ja) g[p] = { info: `ręka ${s.rece[p].length} · zebrane ${s.zebrane[p].length}` };
    g[ja] = { info: `zebrane ${s.zebrane[ja].length}` };
    const przy = moja ? `<div class="rzad">${U.cel('stol', 'Na stół')}${U.cel('bud', 'Buduj')}</div>` : '';
    return { info: [`talia ${s.talia.length}`], gracze: g, srodek: `<div class="karty">${stol || '<span class="opis">stół pusty</span>'}</div>`, reka: s.koniec ? '' : `${przy}<div class="karty">${s.rece[ja].slice().sort((a, b) => W(a) - W(b) || R(a) - R(b)).map(k => U.cel('k' + k, nazwa(k), `karta k${S(k)}`)).join('')}</div>`, pytanie: moja ? 'Karta z ręki, potem karty ze stołu.' : '' };
  },
};
const kol = k => `<span class="k${S(k)}">${nazwa(k)}</span>`;
function opisR(s, r) { return r.z ? `${nazwa(r.k)} zabiera ${r.z.length === 1 ? 'kartę' : r.z.length + ' pozycje'}` : r.b ? `${nazwa(r.k)} buduje ${r.v}` : `${nazwa(r.k)} na stół`; }
export default G;
