// Cardbury (Iffix Y Santaph), solo: cztery wieżowce w czterech kolorach, a ręka grozi zanieczyszczeniem i przeludnieniem. Zasady: gry/wybrane/solo-cardbury.txt, sim/cardbury.mjs.
import { S, R, talia, karta, kolor, ranga, sortuj, kart, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const T52 = talia(1, 13); const PLANY = { o: [5, 4, 3, 2], m: [4, 3, 2, 1] }, plan = s => PLANY[s.o.miasto] || PLANY.o, LIMIT = 6;
const ile = r => { const n = [0, 0, 0, 0]; for (const k of r) n[S(k)]++; return n; }, szczyt = s => Math.max(0, ...s.wieze.map(w => w.length ? R(w.at(-1)) : 0)), przegr = (s, czemu) => { s.koniec = true; s.czemu = czemu; };
/** Ile kart ludności dochodzi przy takiej ręce: komplety czterech kolorów i każdy kolor ponad pierwszy z co najmniej dwiema kartami. */
export const przyrost = r => { const n = ile(r); return Math.min(...n) + Math.max(0, n.filter(x => x > 1).length - 1); };
function tura(s) { // kroki 1 i 2: zanieczyszczenie, ludność
  const n = ile(s.reka); for (let c = 0; c < 4; c++) if (n[c] > 2) { const t = s.reka.filter(k => S(k) === c); s.reka = s.reka.filter(k => S(k) !== c); s.smog.push(t); s.co.smog.push(t); }
  if (s.smog.length >= LIMIT) return przegr(s, 'smog'); if (!s.reka.length) return przegr(s, 'reka');
  const l = przyrost(s.reka); s.co.lud = l; for (let i = 0; i < l && s.talia.length; i++) s.lud.push(s.talia.pop()); if (s.lud.length > szczyt(s)) return przegr(s, 'ludnosc'); if (!s.talia.length) przegr(s, 'talia'); }
function pola(s, k) { const j = s.wieze.findIndex(w => w.length && S(w[0]) === S(k)); if (j >= 0) return s.wieze[j].length < plan(s)[j] && R(k) > R(s.wieze[j].at(-1)) ? [j] : []; return [0, 1, 2, 3].filter(i => !s.wieze[i].length); }
const budowy = s => s.reka.flatMap(k => pola(s, k).map(j => ({ k, j })));
const skok = (s, { k, j }) => { const w = s.wieze[j], P = plan(s)[j], brak = P - w.length - 1, r = ile(s.reka.filter(x => x !== k)), miejsce = 13 - R(k); return (w.length ? R(k) - R(w.at(-1)) - 1 : Math.max(0, R(k) - [3, 4, 7, 10][j])) + (brak > miejsce ? 30 : brak ? 3 * Math.max(0, 2.5 - miejsce / brak) : 0) + 6 * r.filter(x => x === 2).length + 12 * r.filter(x => x > 2).length; };
const G = {
  id: 'cardbury', nazwa: 'Cardbury', krotko: 'Budujesz cztery wieżowce, a w ręce rosną ci smog i tłok', plik: 'wybrane/solo-cardbury.txt',
  wersja: 'pełne zasady. Smog i ludność liczy aplikacja.',
  opcje: [{ id: 'miasto', nazwa: 'Miasto', lista: [['m', 'małe: 4, 3, 2 i 1 karta'], ['o', 'duże, z oryginału: 5, 4, 3 i 2 karty (trudne)']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { let t; do t = tasuj(T52.slice(), l); while (new Set(t.slice(4, 7).map(S)).size < 2); return { n: 1, o: m.o, pod: t.slice(0, 4), reka: t.slice(4, 7), talia: t.slice(7), wieze: [[], [], [], []], smog: [], lud: [], gruz: [], co: { smog: [], lud: 0, dob: [] }, nr: 0, tura: 0, pauza: 0, koniec: false, wygrana: false, czemu: null, ost: null }; },
  ruchy(s) { if (s.koniec) return []; const L = budowy(s); return L.length ? L : [0, 1, 2, 3].filter(i => s.wieze[i].length).map(b => ({ b })); }, // {b}: burzysz wieżowiec od góry, aż da się coś dołożyć
  graj(s, { k, j, b }) {
    s.co = { smog: [], lud: 0, dob: [], gruz: [] }; if (b !== undefined) { const w = s.wieze[b]; do s.co.gruz.push(w.pop()); while (w.length && !budowy(s).length); s.gruz.push(...s.co.gruz); if (s.lud.length > szczyt(s)) przegr(s, 'ludnosc'); return; }
    s.nr++; s.reka.splice(s.reka.indexOf(k), 1); s.wieze[j].push(k); if (s.wieze.every((w, i) => w.length === plan(s)[i])) { s.koniec = s.wygrana = true; return; }
    if (s.wieze[j].length === 1 && s.pod[j]) { s.co.dob.push(s.pod[j]); s.pod[j] = 0; } else { while (s.co.dob.length < 2 && s.talia.length) s.co.dob.push(s.talia.pop()); }
    s.reka.push(...s.co.dob); if (!s.talia.length) return przegr(s, 'talia'); tura(s);
  },
  wynik(s) { const n = plan(s).reduce((a, b) => a + b) - s.wieze.flat().length; return { punkty: [s.wygrana ? 0 : -n], opis: s.wygrana ? '<strong>Wygrana</strong>: miasto stoi' : `<strong>Koniec</strong>: ${{ smog: 'za dużo smogu', reka: 'smog zabrał całą rękę', ludnosc: `ludność ${s.lud.length} ponad najwyższą kartę na szczycie (${szczyt(s)})`, talia: 'skończyła się talia' }[s.czemu]}. Brakło ${ile_(n, 'karty', 'kart', 'kart')}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] === 0, tekst: m.punkty[0] === 0 ? 'Wygrana' : `Brakło kart: ${-m.punkty[0]}` } : null,
  losuj(s, _, l) { const d = kopia(s), t = tasuj([...s.talia, ...s.lud, ...s.pod.filter(Boolean)].sort((a, b) => a - b), l); d.lud = t.splice(0, s.lud.length); d.pod = s.pod.map(k => k ? t.pop() : 0); d.talia = t; return d; },
  ocena: s => [s.wygrana ? 1 : s.wieze.flat().length / 40],
  szybki(s, L, l) { if (l() < .2) return L[Math.floor(l() * L.length)]; const v = r => r.b !== undefined ? s.wieze[r.b].length : skok(s, r); let m = L[0], x = v(m); for (const r of L) { const y = v(r); if (y < x) { x = y; m = r; } } return m; },
  tokeny: (s, r) => r.b !== undefined ? ['c' + r.b] : s.wieze[r.j].length || pola(s, r.k).length === 1 ? ['k' + r.k] : ['k' + r.k, 'c' + r.j],
  etykieta: (s, r) => r.b !== undefined ? `burzysz ${kolor(S(s.wieze[r.b][0]))}` : `${karta(r.k)} ${s.wieze[r.j].length ? 'na wieżowiec' : `zaczyna wieżowiec ${plan(s)[r.j]}`}`, opis: (s, r) => G.etykieta(s, r),
  zdarzenia(s) { const c = s.co, L = []; if (c.gruz?.length) L.push(`gruz: ${c.gruz.map(karta).join(' ')}`); for (const t of c.smog) L.push(`smog: ${t.map(karta).join(' ')}`); if (c.lud) L.push(`ludność +${c.lud}`); return L; },
  bezPunktow: true, bezDziennika: true, jednostka: 'brakujące karty (minus)', testM: 6,
  widok(s, ja, U) {
    const P = plan(s), sz = szczyt(s), n = ile(s.reka), g = przyrost(s.reka), c = s.co, r = sortuj(s.reka);
    const wieza = i => { const w = s.wieze[i], h = Math.max(...P); return Array.from({ length: h }, (_, y) => h - 1 - y).map(y => w[y] ? `<span>${karta(w[y])}</span>` : `<span class="brak">${y < P[i] ? '□' : '&nbsp;'}</span>`).join('') + `<em>${s.pod[i] ? 'karta pod spodem' : w.length === P[i] ? 'gotowy ✓' : '&nbsp;'}</em>`; };
    const co = [c.gruz?.length ? `gruz ${c.gruz.map(karta).join(' ')}` : '', c.dob.length ? `dobrane ${c.dob.map(karta).join(' ')}` : '', ...c.smog.map(t => `smog zabrał ${t.map(karta).join(' ')}`), c.lud ? `ludność +${c.lud}` : ''].filter(Boolean).join('; ');
    return { info: [`smog <b>${s.smog.length}</b> z ${LIMIT}`, `ludność <b>${s.lud.length}</b>, szczyt ${ranga(sz) === 'A' ? 1 : sz}`, `w talii <b>${s.talia.length}</b>`],
      srodek: `<div class="cardb">${[0, 1, 2, 3].map(i => U.cel('c' + i, wieza(i), 'pole')).join('')}</div>${co ? `<div class="opis">${co}</div>` : ''}`, reka: s.koniec ? U.karty(r) : `<div class="karty">${r.map(k => U.kz(k)).join('')}</div>`,
      pytanie: s.koniec ? '' : !budowy(s).length ? 'Nic nie pasuje. Wybierz wieżowiec do burzenia: zdejmiesz karty od góry, aż coś da się dołożyć.' : U.zazn.length ? 'Na którym miejscu zacząć wieżowiec?' : 'Dołóż kartę na wieżowiec w jej kolorze albo zacznij nowy.' }; },
  wyjasnij(s) { const P = s ? plan(s) : PLANY.o; return [`Cel: cztery wieżowce o wysokości ${P.join(', ')}, każdy w innym kolorze, wartości rosną ku górze (mogą być dziury). As to 1, ${ranga(13)} to 13.`, 'Dołożona karta: dobierasz dwie. Zaczęty nowy wieżowiec: bierzesz tylko kartę, która leżała pod nim.', `<b>Smog</b>: trzy karty jednego koloru na ręce od razu znikają. Przegrywasz przy szóstym takim stosie albo gdy smog zabierze ci całą rękę.`, '<b>Ludność</b>: rośnie o 1 za każdy komplet czterech kolorów na ręce i o 1 za każdy kolor ponad pierwszy, w którym masz parę. Karty idą z talii. Przegrywasz, gdy ludność przekroczy najwyższą kartę na szczycie któregoś wieżowca.', 'Nic nie pasuje: zdejmujesz karty z wybranego wieżowca, aż coś da się dołożyć. Pusta talia to przegrana.']; },
  karty: s => [...s.pod.filter(Boolean), ...s.reka, ...s.talia, ...s.wieze.flat(), ...s.smog.flat(), ...s.lud, ...s.gruz], talia: T52,
};
export default G;
