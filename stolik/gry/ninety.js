// Ninety-Nine: zapowiedź ile lew z 9, składana z trzech odłożonych kart. Zasady: gry/wybrane/tt-ninety-nine.txt, baza 3 os.
import { S, BA, talia, kolor, karta, karty, lew as lewT, usun } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaKarta, srodekLewy } from '../wspolne/lewy.js';
const T36 = talia(6), WART = [3, 0, 2, 1], ATU = [1, 3, 2, 0]; // kolor odłożonej karty -> lewy; trafień w poprzednim rozdaniu -> atu
export const zapowiedz = t => t.reduce((a, k) => a + WART[S(k)], 0);
const G = {
  id: 'ninety', nazwa: 'Ninety-Nine', krotko: 'Trzy osoby: zapowiedź, ile lew weźmiesz, składasz z własnych kart', plik: 'wybrane/tt-ninety-nine.txt',
  wersja: 'baza dla 3 osób, 9 rozdań; premie za odkrytą zapowiedź i rękę do wyboru (odkryta zapowiedź = odkryte trzy odłożone karty). Punktacja łagodna (o jedną lewę obok: połowa premii za trafienie) do wyboru. Boty nie grają o premie (gracz tak).',
  opcje: [{ id: 'lag', nazwa: 'Punktacja', lista: [['nie', 'dokładna: pudło bez premii'], ['pm', 'łagodna: o 1 obok, połowa premii']] }, { id: 'premie', nazwa: 'Premie', lista: [['nie', 'bez'], ['tak', 'odkryta zapowiedź +30, odkryta ręka +60']] }],
  mecz: (o, l) => ({ n: 3, start: Math.floor(l() * 3), trafilo: null }),
  rozdaj(m, los) { const t = tasuj(T36.slice(), los), rece = [0, 1, 2].map(p => t.slice(p * 12, p * 12 + 12)); return Object.assign(nowaGraLewowa(rece, m.trafilo === null ? BA : ATU[m.trafilo], (m.start + m.nr + 1) % 3), { faza: 'zapowiedz', odl: [[], [], []], pierwszy: (m.start + m.nr + 1) % 3, premie: m.o.premie === 'tak', prem: null, mowil: 0, lag: m.o.lag === 'pm' ? 1 : m.o.lag === 'plus' ? 2 : 0, rozdane: // lag 2 (tylko +1) wyłącznie do sim/lagodna.mjs
      rece.map(r => r.slice()) }); },
  ruchy: s => s.faza === 'zapowiedz' ? s.rece[s.tura].slice() : s.faza === 'premia' ? ['nic', ...(s.prem ? [] : ['odkr']), ...(!s.prem || s.prem.typ === 'odkr' ? ['reka'] : [])] : doKoloru(G, s),
  graj(s, r) {
    const p = s.tura; if (s.faza === 'zapowiedz') { usun(s.rece[p], r); s.odl[p].push(r); if (s.odl[p].length === 3) { s.tura = (p + 1) % 3; if (s.odl[s.tura].length === 3) { s.faza = s.premie ? 'premia' : 'gra'; s.tura = s.pierwszy; } } return; }
    if (s.faza === 'premia') { if (r !== 'nic') s.prem = { p, typ: r }; s.tura = (p + 1) % 3; if (++s.mowil === 3) { s.faza = 'gra'; s.tura = s.pierwszy; } return; } // każdy raz, od wychodzącego; odkryta ręka bije odkrytą zapowiedź
    if (poloz(G, s, r) >= 0 && !s.rece[s.tura].length) s.koniec = true;
  },
  wynik(s) { const z = s.odl.map(zapowiedz), tr = z.map((x, p) => x === s.lewy[p]), n = tr.filter(Boolean).length, bl = z.map((x, p) => !tr[p] && (s.lag === 1 ? Math.abs(x - s.lewy[p]) === 1 : s.lag === 2 && s.lewy[p] === x + 1)); // blisko: połowa premii, jaką dostałby, gdyby trafił
    const punkty = s.lewy.map((l, p) => l + (tr[p] ? 10 * (4 - n) : bl[p] ? 5 * (3 - n) : 0)), P = s.prem, v = P ? (P.typ === 'reka' ? 60 : 30) : 0, N = ['Ty', 'Lewy', 'Prawy']; // premia: udana dla grającego, nieudana dla każdego przeciwnika
    if (P) for (let p = 0; p < 3; p++) if (tr[P.p] || bl[P.p] ? p === P.p : p !== P.p) punkty[p] += tr[P.p] ? v : bl[P.p] ? v / 2 : v; // łagodna: o jedną obok połowa premii dla grającego, przeciwnicy nic
    return { punkty, trafilo: n, opis: `<strong>${tr[0] ? 'Trafione' : bl[0] ? 'Blisko: połowa premii' : 'Pudło'}</strong>: zapowiedź ${z[0]}, ${lewT(s.lewy[0])}<br>${N.map((x, p) => `${x} ${s.lewy[p]}/${z[p]}${tr[p] ? ' ✓' : bl[p] ? ' ½' : ''}`).join(', ')}${P ? `<br>${P.typ === 'reka' ? 'Odkryta ręka' : 'Odkryta zapowiedź'} (${N[P.p]}): ${tr[P.p] ? `udana, +${v}` : bl[P.p] ? `o jedną obok, +${v / 2}` : `nieudana, każdy przeciwnik +${v}`}` : ''}` }; },
  zamknij(m, s, w) { m.trafilo = w.trafilo; },
  koniecMeczu(m) { if (m.nr < 9) return null; const naj = Math.max(...m.punkty), ja = m.punkty[0] === naj, remis = ja && m.punkty.filter(x => x === naj).length > 1; return { wygrana: remis ? null : ja, tekst: `${remis ? 'Remis' : ja ? 'Wygrałeś' : 'Przegrałeś'} ${m.punkty.join(' : ')}` }; },
  losuj: (s, kto, los) => losujRece(G, s, kto, los, { widoczne: s.prem && s.prem.typ === 'reka' ? [s.prem.p] : [], dodatkowe: [0, 1, 2].filter(p => p !== kto && s.odl[p].length && !(s.prem && s.prem.p === p)).map(p => ({ karty: s.odl[p], daj: (d, t) => { d.odl[p] = t; } })) }),
  szybki: (s, L, los) => s.faza === 'zapowiedz' ? L[Math.floor(los() * L.length)] : s.faza === 'premia' ? 'nic' : szybkaKarta(G, s, L, los, { chce: s.lewy[s.tura] < zapowiedz(s.odl[s.tura]) }),
  etykieta: (s, r) => typeof r === 'number' ? karta(r) : { nic: 'Bez premii', odkr: 'Odkryta zapowiedź (+30)', reka: 'Odkryta ręka (+60)' }[r],
  // boty nie grają o premie: w próbach drzewa przeciwnicy nie przeszkadzają zgłaszającemu, więc bot je przecenia (sim/premie99.mjs: odkryta ręka w 61% rozdań, udana 17%)
  kandydaci: (s, L) => s.faza === 'premia' ? ['nic'] : L,
  etap: s => s.faza,
  widok(s, ja, U) {
    const z = s.faza === 'zapowiedz', P = s.prem, odk = p => P && P.p === p, pr = p => odk(p) ? ` · <b>${P.typ === 'reka' ? 'odkryta ręka' : 'odkryta zapowiedź'} ${zapowiedz(s.odl[p])}</b> (${karty(s.odl[p])})` : '';
    const g = p => ({ info: (z ? (s.odl[p].length === 3 ? 'zapowiedź gotowa' : '') : lewT(s.lewy[p]) + (s.koniec ? `, zapowiedź ${zapowiedz(s.odl[p])}` : '')) + (s.koniec ? '' : pr(p)), karty: s.koniec ? U.tekst(s.rozdane[p]) : odk(p) && P.typ === 'reka' ? U.tekst(s.rece[p]) : '' });
    return { info: [`atu <b>${kolor(s.atu)}</b>`, ...(z ? [] : [`lewa ${Math.min(9, s.lewy.reduce((a, b) => a + b, 0) + 1)} z 9`])], gracze: { 0: g(0), 1: g(1), 2: g(2), [ja]: { info: z ? '' : `${lewT(s.lewy[ja])}, zapowiedź <b>${zapowiedz(s.odl[ja])}</b>${odk(ja) ? ` · ${P.typ === 'reka' ? 'odkryta ręka' : 'odkryta zapowiedź'}` : ''}` } },
      srodek: z ? `<div class="wynik">Odłóż trzy karty: ich kolory to liczba lew z 9.<br>${kolor(1)} 0 &nbsp; ${kolor(3)} 1 &nbsp; ${kolor(2)} 2 &nbsp; ${kolor(0)} 3<br>Teraz: <b>${zapowiedz(s.odl[ja])}</b> ${s.odl[ja].length ? `(${karty(s.odl[ja])})` : ''}</div>` : s.faza === 'premia' ? `<div class="wynik">Twoja zapowiedź: <b>${zapowiedz(s.odl[ja])}</b>. Premia (każdy raz, jeden gracz): odkryta zapowiedź +30, odkryta zapowiedź i ręka +60; pudło: tyle dostaje każdy przeciwnik.${P ? `<br>Już: ${['Ty', 'Lewy', 'Prawy'][(P.p - ja + 3) % 3]}, ${P.typ === 'reka' ? 'odkryta ręka' : 'odkryta zapowiedź'}.` : ''}</div>` : srodekLewy(s, U, 3, ja), reka: s.koniec ? U.tekst(s.rozdane[ja]) : U.reka(s.rece[ja]), pytanie: z ? `Odłóż jeszcze ${3 - s.odl[ja].length}.` : s.faza === 'premia' && s.tura === ja ? 'Grasz o premię?' : '' };
  },
  testM: 80, karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.odl.flat()], talia: T36,
};
export default G;
