// Ninety-Nine: zapowiedź ile lew z 9, składana z trzech odłożonych kart. Zasady: gry/wybrane/tt-ninety-nine.txt, baza 3 os.
import { S, BA, talia, kolor, karty, lew as lewT, usun } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaKarta, srodekLewy } from '../wspolne/lewy.js';
const T36 = talia(6), WART = [3, 0, 2, 1], ATU = [1, 3, 2, 0]; // kolor odłożonej karty -> lewy; trafień w poprzednim rozdaniu -> atu
export const zapowiedz = t => t.reduce((a, k) => a + WART[S(k)], 0);
const G = {
  id: 'ninety', nazwa: 'Ninety-Nine', krotko: 'Trzy osoby: zapowiedź, ile lew weźmiesz, składasz z własnych kart', plik: 'wybrane/tt-ninety-nine.txt',
  wersja: 'baza dla 3 osób, 9 rozdań, bez dodatkowych premii.',
  mecz: (o, l) => ({ n: 3, start: Math.floor(l() * 3), trafilo: null }),
  rozdaj(m, los) { const t = tasuj(T36.slice(), los), rece = [0, 1, 2].map(p => t.slice(p * 12, p * 12 + 12)); return Object.assign(nowaGraLewowa(rece, m.trafilo === null ? BA : ATU[m.trafilo], (m.start + m.nr + 1) % 3), { faza: 'zapowiedz', odl: [[], [], []], pierwszy: (m.start + m.nr + 1) % 3, rozdane: rece.map(r => r.slice()) }); },
  ruchy: s => s.faza === 'zapowiedz' ? s.rece[s.tura].slice() : doKoloru(G, s),
  graj(s, r) {
    const p = s.tura; if (s.faza === 'zapowiedz') { usun(s.rece[p], r); s.odl[p].push(r); if (s.odl[p].length === 3) { s.tura = (p + 1) % 3; if (s.odl[s.tura].length === 3) { s.faza = 'gra'; s.tura = s.pierwszy; } } return; }
    if (poloz(G, s, r) >= 0 && !s.rece[s.tura].length) s.koniec = true;
  },
  wynik(s) { const z = s.odl.map(zapowiedz), tr = z.map((x, p) => x === s.lewy[p]), n = tr.filter(Boolean).length; return { punkty: s.lewy.map((l, p) => l + (tr[p] ? 10 * (4 - n) : 0)), trafilo: n, opis: `<strong>${tr[0] ? 'Trafione' : 'Pudło'}</strong>: zapowiedź ${z[0]}, ${lewT(s.lewy[0])}<br>${['Ty', 'Lewy', 'Prawy'].map((x, p) => `${x} ${s.lewy[p]}/${z[p]}${tr[p] ? ' ✓' : ''}`).join(', ')}` }; },
  zamknij(m, s, w) { m.trafilo = w.trafilo; },
  koniecMeczu(m) { if (m.nr < 9) return null; const naj = Math.max(...m.punkty), ja = m.punkty[0] === naj, remis = ja && m.punkty.filter(x => x === naj).length > 1; return { wygrana: remis ? null : ja, tekst: `${remis ? 'Remis' : ja ? 'Wygrałeś' : 'Przegrałeś'} ${m.punkty.join(' : ')}` }; },
  losuj: (s, kto, los) => losujRece(G, s, kto, los, { dodatkowe: [0, 1, 2].filter(p => p !== kto && s.odl[p].length).map(p => ({ karty: s.odl[p], daj: (d, t) => { d.odl[p] = t; } })) }),
  szybki: (s, L, los) => s.faza === 'zapowiedz' ? L[Math.floor(los() * L.length)] : szybkaKarta(G, s, L, los, { chce: s.lewy[s.tura] < zapowiedz(s.odl[s.tura]) }),
  etap: s => s.faza, bezDziennika: true,
  widok(s, ja, U) {
    const z = s.faza === 'zapowiedz', g = p => ({ info: z ? (s.odl[p].length === 3 ? 'zapowiedź gotowa' : '') : lewT(s.lewy[p]) + (s.koniec ? `, zapowiedź ${zapowiedz(s.odl[p])}` : ''), karty: s.koniec ? U.tekst(s.rozdane[p]) : '' });
    return { info: [`atu <b>${kolor(s.atu)}</b>`, ...(z ? [] : [`lewa ${Math.min(9, s.lewy.reduce((a, b) => a + b, 0) + 1)} z 9`])], gracze: { 0: g(0), 1: g(1), 2: g(2), [ja]: { info: z ? '' : `${lewT(s.lewy[ja])}, zapowiedź <b>${zapowiedz(s.odl[ja])}</b>` } },
      srodek: z ? `<div class="wynik">Odłóż trzy karty: ich kolory to liczba lew z 9.<br>${kolor(1)} 0 &nbsp; ${kolor(3)} 1 &nbsp; ${kolor(2)} 2 &nbsp; ${kolor(0)} 3<br>Teraz: <b>${zapowiedz(s.odl[ja])}</b> ${s.odl[ja].length ? `(${karty(s.odl[ja])})` : ''}</div>` : srodekLewy(s, U, 3, ja), reka: s.koniec ? U.tekst(s.rozdane[ja]) : U.reka(s.rece[ja]), pytanie: z ? `Odłóż jeszcze ${3 - s.odl[ja].length}.` : '' };
  },
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.odl.flat()], talia: T36,
};
export default G;
