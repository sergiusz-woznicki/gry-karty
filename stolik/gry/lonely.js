// Lonely Hearts (Patrick Rael): kierki solo przeciw botowi, który gra trzema kartami z piramidy. Zasady: gry/wybrane/tt-lonely-hearts.txt.
import { S, R, K, talia, karta, usun, ile, lew as lewT } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';

const DAMA = K(3, 12), kier = k => S(k) === 2, karna = k => kier(k) || k === DAMA;
export const RZEDY = [7, 6, 7, 6, 7, 6];
const PROGI = { 1: { latwy: 0, normalny: 4, trudny: 8, mistrz: 12 }, 3: { latwy: 0, normalny: 10, trudny: 20, mistrz: 30 } };
/** Miejsca, które zakrywają kartę (r, j): dwie z rzędu bliżej gracza. */
export const zakrywa = (r, j) => r === 5 ? [] : (RZEDY[r] === 7 ? [j - 1, j] : [j, j + 1]).filter(x => x >= 0 && x < RZEDY[r + 1]).map(x => [r + 1, x]);
export const odkryta = (p, r, j) => p[r][j] !== null && zakrywa(r, j).every(([a, b]) => p[a][b] === null);
function widoczne(s) { const L = []; s.pir.forEach((rz, r) => rz.forEach((k, j) => { if (k !== null && odkryta(s.pir, r, j)) L.push({ k, r, j }); })); return L; }
// ile kart leży pod daną (bezpośrednio i dalej od gracza)
function pod(p, r, j) { const S_ = new Set(), idz = (a, b) => { if (a === 0) return; (RZEDY[a - 1] === 7 ? [b, b + 1] : [b - 1, b]).forEach(x => { if (x >= 0 && x < RZEDY[a - 1] && p[a - 1][x] !== null) { S_.add((a - 1) * 10 + x); idz(a - 1, x); } }); }; idz(r, j); return S_.size; }
/** Karta bota według reguł. lewa: karty już leżące (pierwsza wyjście). */
export function ruchBota(s) {
  const L = widoczne(s), c = S(s.lewa[0]), naj = Math.max(...s.lewa.filter(k => S(k) === c).map(R)), kolor = L.filter(x => S(x.k) === c);
  const wybierz = (t, v) => t.slice().sort((a, b) => v(b.k) - v(a.k) || pod(s.pir, b.r, b.j) - pod(s.pir, a.r, a.j) || b.r - a.r || a.j - b.j)[0];
  if (kolor.length) return kolor.some(x => R(x.k) > naj) ? wybierz(kolor, R) : wybierz(kolor, k => -R(k));
  const d = L.find(x => x.k === DAMA); if (d) return d; const h = L.filter(x => kier(x.k)); return h.length ? wybierz(h, R) : wybierz(L, k => -R(k));
}
export function punkty(wziete) { const k = wziete.flat(), moon = ile(k, karna) === 14; if (moon) return 4 * wziete.length + 13; return wziete.reduce((a, l) => a + (l.some(karna) ? 0 : 4), 0) - ile(k, kier) - (k.includes(DAMA) ? 13 : 0); }
function piramida(s) { const t = s.talia; s.pir = RZEDY.map(n => t.splice(0, n)); s.faza = 'gra'; }
const G = {
  id: 'lonely', nazwa: 'Lonely Hearts', krotko: 'Kierki w pojedynkę przeciw botowi, który gra trzema kartami z piramidy', plik: 'wybrane/tt-lonely-hearts.txt',
  wersja: 'pełne zasady solo: wymiana do dwóch kart, piramida, progi wygranej na jedno rozdanie albo serię trzech.',
  opcje: [{ id: 'seria', nazwa: 'Gra', lista: [['3', 'seria trzech rozdań'], ['1', 'jedno rozdanie']] }, { id: 'poziom', nazwa: 'Cel', lista: [['normalny', 'normalnie: 4 (seria 10)'], ['latwy', 'łatwo: 0'], ['trudny', 'trudno: 8 (seria 20)'], ['mistrz', 'mistrz: 12 (seria 30)']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty', 'Bot'],
  rozdaj(m, l) { const t = tasuj(talia(), l); return { rece: t.splice(0, 13), talia: t, wt: [l(), l()], pir: null, lewa: [], zrod: [], ost: null, wziete: [], stracone: [], zlamane: false, faza: 'wymiana', tura: 0, pauza: 0, koniec: false }; },
  ruchy(s) {
    if (s.koniec) return []; const h = s.rece;
    if (s.faza === 'wymiana') return ['bez', ...h.map(k => ({ x: [k] })), ...h.flatMap((a, i) => h.slice(i + 1).map(b => ({ x: [a, b] })))];
    if (s.tura === 1) return [ruchBota(s).k];
    const czyste = h.filter(k => !karna(k)); return s.zlamane || !czyste.length ? h.slice() : czyste;
  },
  automat: s => s.tura === 1 && !s.koniec ? ruchBota(s).k : null,
  graj(s, x) {
    if (s.faza === 'wymiana') { if (x !== 'bez') { for (const k of x.x) usun(s.rece, k); s.rece.push(...s.talia.splice(0, x.x.length)); x.x.forEach((k, i) => s.talia.splice(Math.floor(s.wt[i] * (s.talia.length + 1)), 0, k)); } return piramida(s); }
    if (s.tura === 0) { s.ost = null; usun(s.rece, x); s.lewa = [x]; if (kier(x)) s.zlamane = true; s.tura = 1; return; }
    const poz = widoczne(s).find(y => y.k === x); s.pir[poz.r][poz.j] = null; s.lewa.push(x); if (kier(x)) s.zlamane = true;
    if (s.lewa.length < 4) return;
    const c = S(s.lewa[0]), moja = s.lewa.every(k => k === s.lewa[0] || S(k) !== c || R(k) < R(s.lewa[0]));
    (moja ? s.wziete : s.stracone).push(s.lewa); s.ost = { lewa: s.lewa, moja }; s.lewa = []; s.tura = 0; s.pauza++; if (!s.rece.length) s.koniec = true;
  },
  wynik(s) { const p = punkty(s.wziete); return { punkty: [p], opis: `<strong>${p} pkt</strong>${ile(s.wziete.flat(), karna) === 14 ? ': strzał w księżyc!' : ''}<br>czystych lew ${s.wziete.filter(l => !l.some(karna)).length}, kierów ${ile(s.wziete.flat(), kier)}${s.wziete.flat().includes(DAMA) ? ', dama pik' : ''}` }; },
  koniecMeczu(m) { const n = +m.o.seria; if (m.nr < n) return null; const c = PROGI[n][m.o.poziom], w = m.punkty[0] >= c; return { wygrana: w, tekst: `${w ? 'Wygrana' : 'Przegrana'}: ${m.punkty[0]} pkt (cel ${c})` }; },
  losuj(s, kto, l) { const d = kopia(s); if (s.faza === 'wymiana') { tasuj(d.talia, l); d.wt = [l(), l()]; return d; } const zakryte = []; d.pir.forEach((rz, r) => rz.forEach((k, j) => { if (k !== null && !odkryta(d.pir, r, j)) zakryte.push([r, j]); })); const pula = tasuj(zakryte.map(([r, j]) => d.pir[r][j]), l); zakryte.forEach(([r, j], i) => { d.pir[r][j] = pula[i]; }); return d; },
  ocena: s => [punkty(s.wziete)],
  szybki(s, L, l) {
    if (s.faza === 'wymiana') { const zle = s.rece.slice().sort((a, b) => (b === DAMA) - (a === DAMA) || (kier(b) - kier(a)) || R(b) - R(a)).filter(k => k === DAMA || R(k) >= 12).slice(0, 2); return L.find(x => x !== 'bez' && x.x.length === zle.length && x.x.every(k => zle.includes(k))) || 'bez'; }
    if (l() < .15) return L[Math.floor(l() * L.length)];
    const w = widoczne(s), koszt = k => { const bot = w.filter(x => S(x.k) === S(k)); const przegra = bot.some(x => R(x.k) > R(k)); return przegra ? -R(k) : (bot.length >= 3 && !karna(k) ? -20 + R(k) * .1 : R(k)); };
    return L.reduce((a, b) => koszt(b) < koszt(a) ? b : a);
  },
  horyzont: 100, testM: 24,
  tokeny: (s, x) => x.x.map(k => 'k' + k), etykieta: (s, x) => typeof x === 'number' ? karta(x) : x === 'bez' ? 'Bez wymiany' : `Wymieniam ${x.x.map(karta).join(' ')}`,
  potwierdz: (s, x) => G.etykieta(s, x), bezDziennika: true, etap: s => s.faza, jednostka: 'punkty', bezPunktow: true,
  zdarzenia: (s, r, przed) => s.ost && s.ost !== przed ? [`lewę bierze ${s.ost.moja ? 'Ty' : 'Bot'}`] : [], jawny: () => true,
  widok(s, ja, U) {
    const pir = s.pir ? `<div class="pir">${s.pir.map((rz, r) => rz.map((k, j) => `<span class="${k === null ? 'brak' : odkryta(s.pir, r, j) ? 'jawna' : 'tyl'}" style="grid-column:${2 * j + (RZEDY[r] === 7 ? 1 : 2)} / span 2;grid-row:${r + 1}">${k !== null && odkryta(s.pir, r, j) ? karta(k) : ''}</span>`).join('')).join('')}</div>` : '';
    const o = !s.lewa.length && s.ost, t = o ? s.ost.lewa : s.lewa, lewa = t.length ? `<div class="wynik">${t.map((k, i) => i ? karta(k) : `ty <strong>${karta(k)}</strong> ·`).join(' ')}</div>` : '';
    return { info: [`lewy <b>${s.wziete.length}</b>`, `punkty <b>${punkty(s.wziete)}</b>`, s.zlamane ? 'kiery otwarte' : ''].filter(Boolean), gracze: {},
      srodek: pir + lewa, reka: U.reka(s.rece), pytanie: !U.gram ? '' : s.faza === 'wymiana' ? 'Możesz wymienić do dwóch kart (zaznacz je i potwierdź).' : 'Wyjdź kartą: bot dołoży trzy.' };
  },
  wyjasnij: () => ['Ty wychodzisz, bot dokłada trzy karty z odkrytych w piramidzie, każdą tak samo: może pobić kolor wyjścia: najwyższą; nie może: najniższą; nie ma koloru: dama pik, potem najwyższy kier, potem najniższa.', 'Atu nie ma. Kierem i damą pik wyjdziesz dopiero, gdy kiery są otwarte albo nie masz nic innego.', 'Lewa czysta (bez kierów i damy pik) 4 pkt, każdy kier −1, dama pik −13. Wszystkie kary naraz: strzał w księżyc, 4 za lewę + 13.'],
  karty: s => [...s.rece, ...s.talia, ...(s.pir ? s.pir.flat().filter(k => k !== null) : []), ...s.lewa, ...s.wziete.flat(), ...s.stracone.flat()], talia: talia(),
};
export default G;
