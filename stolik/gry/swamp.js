// Swamp (Playlines Games, 2025), solo: mokradło 4x3, każdy ruch to zjedzona karta. Zasady: gry/wybrane/solo-swamp.txt, sim/bagno.mjs.
import { S, talia, kolor, ile_, kart } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
// pola 0-11 rzędami po 4; z[i]: 0 trefl niedźwiedź, 2 kier dzik, 3 pik aligator, 1 kaczka (karo albo karta odwrócona na starcie), -1 puste
const NIE = 0, KA = 1, DZ = 2, AL = 3, POLA = Array.from({ length: 12 }, (_, i) => i), POZ = POLA.map(i => [i % 4 ? i - 1 : -1, i % 4 < 3 ? i + 1 : -1].filter(j => j >= 0)), PION = POLA.map(i => [i - 4, i + 4].filter(j => j >= 0 && j < 12)), OB = POLA.map(i => [...POZ[i], ...PION[i]]);
const RZEDY = POLA.filter(i => i % 4 < 2).map(i => [i, i + 1, i + 2]), KOLUMNY = [0, 1, 2, 3].map(i => [i, i + 4, i + 8]), linia = (z, T, c) => T.some(t => t.every(i => z[i] === c));
export const zapasc = z => linia(z, RZEDY, NIE) ? NIE : linia(z, KOLUMNY, AL) ? AL : -1;
export function ruchyZ(z) { const L = []; for (const i of POLA) { const c = z[i]; if (c < 0 || c === KA) continue; const stado = c === DZ && OB[i].some(j => z[j] === DZ); for (const j of c === AL ? POZ[i] : c === NIE ? PION[i] : OB[i]) { const e = z[j]; if (e === KA || (c === AL && e === DZ) || (c === NIE && e === AL) || (stado && e === NIE)) L.push({ z: i, d: j }); } } return L; }
const runda = s => (s.nrTury >> 2) + 1, koniec = (s, w, p) => { s.koniec = true; s.wygrana = w; s.czemu = p; };
function graj(s, { z, d }) { s.odl.push(s.g[d]); s.g[d] = s.g[z]; s.z[d] = s.z[z]; s.g[z] = 0; s.z[z] = -1; s.ruch++; const kr = zapasc(s.z); if (kr >= 0) return koniec(s, false, kr);
  if (s.ruch === runda(s)) { s.ruch = 0; s.nrTury++; for (const i of POLA) if (s.z[i] < 0 && s.talia.length) { s.g[i] = s.talia.pop(); s.z[i] = S(s.g[i]); } if (!s.talia.length) return koniec(s, true, null); const q = zapasc(s.z); if (q >= 0) return koniec(s, false, q); }
  if (!ruchyZ(s.z).length) koniec(s, false, 'ruch'); }
// podpowiedź: dogrywki z potasowaną talią; na oko: dużo ruchów w zapasie, bez dwójek czekających na trzecią, kaczki na później
function oko(s, m) { const z = s.z.slice(), c = z[m.d]; z[m.d] = z[m.z]; z[m.z] = -1; if (zapasc(z) >= 0) return -99; let g = 0; for (const [T, k] of [[RZEDY, NIE], [KOLUMNY, AL]]) for (const t of T) { let n = 0, p = 0; for (const i of t) { if (z[i] === k) n++; if (z[i] < 0) p++; } if (n === 2 && p) g++; } return ruchyZ(z).length * .3 - g - (c === KA ? .8 : 0); }
const naj = (s, l) => { let b, v = -1e9; for (const m of ruchyZ(s.z)) { const x = oko(s, m) + l() * .01; if (x > v) { v = x; b = m; } } return b; }, lekki = s => ({ g: s.g.slice(), z: s.z.slice(), talia: s.talia.slice(), odl: [], nrTury: s.nrTury, ruch: s.ruch, koniec: false, wygrana: false });
export function rada(s, PR = 40) { const l = los(s.g.reduce((a, k, i) => a + k * (i + 3), s.talia.length)), L = ruchyZ(s.z).map(m => ({ m, v: 0 })); if (L.length < 2) return L[0]?.m ?? null;
  for (let q = 0; q < PR; q++) { const d = lekki(s); d.talia.sort((a, b) => a - b); tasuj(d.talia, l); for (const x of L) { const e = lekki(d); graj(e, x.m); while (!e.koniec) graj(e, naj(e, l)); x.v += (e.wygrana ? 40 : 0) - e.talia.length; } } return L.reduce((a, b) => b.v > a.v ? b : a).m; }
const ZW = ['niedźwiedź', 'kaczka', 'dzik', 'aligator'], BIERNIK = ['niedźwiedzia', 'kaczkę', 'dzika', 'aligatora'], STRZ = ['↑↓', '', '←↑↓→', '←→'], znak = c => c === KA ? 'kaczka' : kolor(c);
const G = {
  id: 'swamp', nazwa: 'Swamp', krotko: 'Głodne mokradło: aligatory, niedźwiedzie i dziki zjadają się nawzajem, a ty pilnujesz równowagi', plik: 'wybrane/solo-swamp.txt',
  wersja: 'pełne zasady. Aplikacja pokazuje, ile czego zostało w talii.',
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { for (;;) { const t = tasuj(talia(1, 13), l), s = { n: 1, o: m.o, g: Array(12).fill(0), z: Array(12).fill(-1), talia: t, odl: [], nrTury: 0, ruch: 0, tura: 0, pauza: 0, koniec: false, wygrana: false, czemu: null, ost: null };
    for (const i of POLA) { s.g[i] = t.pop(); const c = s.z[i] = S(s.g[i]); if (c !== KA && (linia(s.z, RZEDY, c) || linia(s.z, KOLUMNY, c))) s.z[i] = KA; } if (ruchyZ(s.z).length) return s; } },
  ruchy: s => s.koniec ? [] : ruchyZ(s.z),
  graj(s, m) { graj(s, m); s.ost = m; },
  wynik(s) { const n = s.talia.length; return { punkty: [s.wygrana ? 0 : -n], opis: s.wygrana ? '<strong>Wygrana</strong>: ostatnia karta położona' : `<strong>Koniec</strong>: ${s.czemu === 'ruch' ? 'nikt nie ma co zjeść' : s.czemu === NIE ? `trzy ${kolor(NIE)} obok siebie w rzędzie` : `trzy ${kolor(AL)} jeden nad drugim`}, w talii ${ile_(n, 'została', 'zostały', 'zostało')} ${kart(n)}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] === 0, tekst: m.punkty[0] === 0 ? 'Wygrana' : `Zostało w talii: ${-m.punkty[0]}` } : null,
  losuj(s, kto, l) { const d = kopia(s); tasuj(d.talia, l); return d; }, rada: s => rada(s), ocena: s => [s.wygrana ? 20 : -s.talia.length],
  szybki: (s, L, l) => naj(s, l),
  tokeny: (s, m) => ['c' + m.z, 'c' + m.d], // dwa zwierzęta nigdy nie zjadają się w obie strony, więc kolejność kliknięć nie ma znaczenia
  etykieta: (s, m) => `${ZW[s.z[m.z]]} ${kolor(s.z[m.z])} zjada ${BIERNIK[s.z[m.d]]}`, opis: (s, m) => G.etykieta(s, m),
  bezPunktow: true, bezDziennika: true, jednostka: 'karty, które zostały w talii (minus)', testM: 6,
  widok(s, ja, U) {
    const n = c => s.talia.filter(k => S(k) === c).length, r = Math.min(4, runda(s)), zost = r - s.ruch;
    return { info: [`runda <b>${r}</b> z 4`, `tura <b>${Math.min(s.nrTury % 4 + 1, 4)}</b> z 4`, `w talii <b>${s.talia.length}</b>: ${[AL, DZ, NIE, KA].map(c => kolor(c) + n(c)).join(' ')}`],
      srodek: `<div class="mokr">${POLA.map(i => s.z[i] < 0 ? '<span class="karta pusta">·</span>' : U.cel('c' + i, `<b>${znak(s.z[i])}</b>${s.z[i] === KA ? '' : `<i>${STRZ[s.z[i]]}</i>`}${U.mocKol(s.z[i])}`, `karta${s.z[i] === KA ? ' kaczka' : ''}`)).join('')}</div>`, reka: '',
      pytanie: s.koniec ? '' : `Do końca tury ${ile_(zost, 'ruch', 'ruchy', 'ruchów')}. Kliknij zwierzę, potem to, co zjada.` }; },
  wyjasnij: () => [`${kolor(AL)} aligator: chodzi w lewo i w prawo, zjada dziki ${kolor(DZ)} i kaczki.`, `${kolor(NIE)} niedźwiedź: chodzi w górę i w dół, zjada aligatory ${kolor(AL)} i kaczki.`, `${kolor(DZ)} dzik: chodzi w każdą stronę i zjada kaczki. Niedźwiedzia ${kolor(NIE)} zje tylko wtedy, gdy przed ruchem stoi obok innego dzika.`, 'Ruch to zawsze zjedzenie karty na sąsiednim polu (nie po skosie). Wartości kart nic nie znaczą.', 'Runda to cztery tury. W pierwszej rundzie robisz w turze jeden ruch, w drugiej dwa, w trzeciej trzy, w czwartej cztery. Puste pola uzupełniasz dopiero po turze.', `Przegrywasz od razu, gdy trzy ${kolor(NIE)} staną obok siebie w rzędzie, trzy ${kolor(AL)} jeden nad drugim albo nikt nie ma co zjeść. Wygrywasz, gdy położysz ostatnią kartę z talii.`],
  karty: s => [...s.g.filter(k => k), ...s.talia, ...s.odl], talia: talia(1, 13),
};
export default G;
