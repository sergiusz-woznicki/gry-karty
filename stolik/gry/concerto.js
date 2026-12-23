// Concerto (David Parlett): pary układają na zmianę po cztery układy pokerowe, kartę po karcie, porozumiewając się samymi zagraniami. Zasady: gry/wybrane/inne-concerto.txt. Myślenie bota: concerto-bot.js.
// Miejsca: 0 ty, 1 Lewy, 2 Partner, 3 Prawy; para p & 1. s.stol: układ w budowie [{ p, k }], s.pasy: pasy pod rząd, s.sam: kto kończy układ sam (-1 nikt), s.gotowe: [{ kto, k, t, pkt }], s.zag[p]: karty p w tym układzie z tym, co leżało przed nimi, s.licznik: który układ (0-7)
import { S, R, karta, karty, ranga, usun, talia, kart, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
import { NAZWY_U, mysl, ocen5, pot, resztka } from './concerto-bot.js';
const N = ['Ty', 'Lewy', 'Partner', 'Prawy'], part = p => (p + 2) & 3, TALIA = talia(2, 14), nazwa = k => ranga(R(k)) + ZNAK[S(k)], poUkladzie = t => { const c = {}; for (const { k } of t) c[R(k)] = (c[R(k)] || 0) + 1; return t.slice().sort((a, b) => c[R(b.k)] - c[R(a.k)] || R(b.k) - R(a.k) || S(a.k) - S(b.k)); };
const mozePas = s => s.stol.length > 0 && s.sam < 0 && s.pasy < 2 && s.rece[part(s.tura)].length > 0;
const poRozdaniu = s => [0, 1].map(d => [d, d + 2].flatMap(p => s.rece[p].map(k => ({ p: p >> 1, k }))));
/** Kto wygrał układy i ile dostaje za resztki przeciwników (przy remisie para, która zaczynała rozdanie). */
export function premia(s) { const w = s.pkt[0] === s.pkt[1] ? s.zacz & 1 : s.pkt[0] > s.pkt[1] ? 0 : 1, r = resztka(poRozdaniu(s)[1 - w]); return { w, t: r.t, pkt: 10 * r.pkt }; }
const G = {
  id: 'concerto', nazwa: 'Concerto', krotko: 'W parach: kartę po karcie budujecie z partnerem układy pokerowe, a co masz na ręce, mówisz mu samymi zagraniami', plik: 'wybrane/inne-concerto.txt',
  wersja: 'we czworo, partner naprzeciw (boty). Punkty i resztki liczy aplikacja.', jednostka: 'punkty', bezOcen: true,
  opcje: [{ id: 'do', nazwa: 'Partia', lista: [['4', 'cztery rozdania albo do 100'], ['1', 'jedno rozdanie']] }],
  mecz: (o, l) => ({ n: 4, start: Math.floor(l() * 4) }), nazwy: () => N,
  rozdaj(m, l) { const t = tasuj(TALIA.slice(), l), z = (m.start + m.nr) & 3; return { n: 4, rece: [0, 1, 2, 3].map(() => t.splice(0, 13)), stol: [], prow: z, zacz: z, licznik: 0, pasy: 0, sam: -1, zag: [[], [], [], []], gotowe: [], pkt: [0, 0], tura: z, ost: null, pauza: 0, koniec: false }; },
  talia: () => TALIA.slice(), karty: s => [...s.rece.flat(), ...s.stol.map(x => x.k), ...s.gotowe.flatMap(g => g.k.map(x => x.k))],
  ruchy(s) { if (s.koniec) return []; const L = s.rece[s.tura].slice(); if (mozePas(s)) L.push('pas', 'graj'); return L; },
  graj(s, r) {
    const p = s.tura, q = part(p); if (r === 'pas') { s.pasy++; s.tura = q; return; } if (r === 'graj') { s.sam = q; s.pasy = 0; s.tura = q; return; }
    usun(s.rece[p], r); s.zag[p].push({ T: s.stol.map(x => x.k), k: r }); s.stol.push({ p, k: r }); s.pasy = 0;
    if (s.stol.length < 5) { if (s.sam === p && !s.rece[p].length) s.sam = -1; s.tura = s.sam === p ? p : s.rece[q].length ? q : p; return; }
    const u = ocen5(s.stol.map(x => ({ p: x.p >> 1, k: x.k }))); s.pkt[p & 1] += u.pkt; s.gotowe.push({ kto: s.prow, k: poUkladzie(s.stol), t: u.t, pkt: u.pkt }); s.stol = []; s.zag = [[], [], [], []]; s.sam = -1; s.licznik++; s.pauza++;
    if (s.licznik === 8) { s.koniec = true; return; } s.prow = (s.zacz + s.licznik) & 3; if (!s.rece[s.prow].length) s.prow = part(s.prow); s.tura = s.prow;
  },
  wynik(s) { const b = premia(s), x = s.pkt.slice(); x[b.w] += b.pkt; const c = t => karty(t.map(y => y.k).sort((a, d) => R(d) - R(a) || S(a) - S(d))), P = poRozdaniu(s); return { punkty: [x[0], x[1], x[0], x[1]], opis: `<strong>${x[0] === x[1] ? 'Po równo' : x[0] > x[1] ? 'Rozdanie dla was' : 'Rozdanie dla nich'} ${x[0]} : ${x[1]}</strong><br>układy ${s.pkt[0]} : ${s.pkt[1]}, resztki ${b.w ? 'wasze' : 'ich'}: ${NAZWY_U[b.t]}, ${b.w ? 'oni' : 'wy'} +${b.pkt}<br>${b.w ? 'Wam' : 'Im'} zostało: ${c(P[1 - b.w])}` }; },
  koniecMeczu(m) { if (!m.nr) return null; const [a, b] = m.punkty, jedno = m.o.do === '1'; if (!jedno && m.nr < 4 && Math.max(a, b) < 100) return null; let x = a, y = b, d = ''; if (!jedno && (a >= 100) !== (b >= 100)) { const pr = 100 + 100 * (4 - m.nr); if (a > b) x += pr; else y += pr; d = ` (z premią ${pr})`; } return { wygrana: x === y ? null : x > y, tekst: `${x === y ? 'Remis' : x > y ? 'Wygrana' : 'Przegrana'} ${x} : ${y}${d}` }; },
  // ukryte: trzy cudze ręce
  losuj(s, ja, l) { const d = kopia(s), u = tasuj(s.rece.flatMap((t, p) => p === ja ? [] : t), l); for (let p = 0; p < 4; p++) if (p !== ja) d.rece[p] = u.splice(0, s.rece[p].length); return d; },
  oceny(s, l, o = {}) { // co widzi gracz s.tura: swoja ręka, stół, gotowe układy; partner losowany z niewidzianych
    const p = s.tura, q = part(p), d = p & 1, wid = s.rece.flatMap((t, i) => i === p ? [] : t), moich = s.gotowe.filter(g => (g.kto & 1) === d).length, ichZost = 4 - s.gotowe.length + moich, dawniej = s.pkt[d] - s.pkt[1 - d];
    const szansa = x => { const r = dawniej + x; return ichZost ? 1 / (1 + Math.exp(-(r - 7 * ichZost) / 3)) : r > 0 ? 1 : r < 0 ? 0 : (s.zacz & 1) === d ? 1 : 0; };
    return mysl({ T: s.stol.map(x => ({ ja: x.p === p, k: x.k })), H: s.rece[p], npart: s.rece[q].length, wid, zag: s.zag[q], ile: 3 - moich, szansa }, l, o.jawne ? { ...o, jawne: s.rece[q] } : o).o; },
  decyzja(s, l, o) { const L = G.ruchy(s); if (L.length === 1) return L[0]; const m = G.oceny(s, l, o); let b = null, v = -1e9; for (const r of L) { if (r === 'graj') continue; const x = m.get(r); if (x > v) { v = x; b = r; } } return b; },
  rada: (s, l) => s.koniec ? null : G.decyzja(s, l || Math.random, { prob: 160, ms: 1500 }),
  szybki(s, L, l) { if (L.includes('pas') && !s.pasy && l() < .3) return 'pas'; const T = s.stol.map(x => x.k), H = s.rece[s.tura]; let b = L[0], v = -99; for (const k of H) { const x = pot([...T, k], H.filter(y => y !== k)) + l(); if (x > v) { v = x; b = k; } } return b; },
  etap: s => s.stol.length ? 'uklad' : 'wyjscie', tytul: (m, s) => `Układ ${Math.min(8, s.licznik + 1)} z 8`, jawny: () => true,
  tokeny: (s, r) => typeof r === 'number' ? ['k' + r] : null,
  etykieta: (s, r) => typeof r === 'number' ? nazwa(r) : r === 'pas' ? 'Pas' : s.tura ? 'Kończ sam' : 'Partner kończy sam',
  opis: (s, r) => typeof r === 'number' ? karta(r) : r === 'pas' ? 'pas' : `każe partnerowi dokończyć układ${part(s.tura) ? '' : ': kończysz sam'}`,
  zdarzenia(s, r) { const g = s.gotowe[s.gotowe.length - 1]; return typeof r === 'number' && !s.stol.length ? [`<b>${NAZWY_U[g.t]}</b>, ${g.kto & 1 ? 'oni' : 'wy'} +${g.pkt}`] : []; },
  uklady: () => [['Poker', '5♠ 6♠ 7♠ 8♠ 9♠', '10, z podziałem 4+1: 15, 3+2: 20'], ['Kareta', '9♣ 9♦ 9♥ 9♠ 4♣', '8, z podziałem 3+1: 12, 2+2: 16'], ['Full', 'Q♣ Q♦ Q♥ 7♠ 7♥', '8'], ['Kolor', '2♥ 6♥ 9♥ J♥ K♥', '6'], ['Strit', 'A♣ 2♦ 3♥ 4♠ 5♣', '5; as nisko albo wysoko'], ['Trójka', '8♣ 8♦ 8♥ K♠ 3♦', '3'], ['Dwie pary', 'A♣ A♦ 6♥ 6♠ 2♣', '2'], ['Para', '10♣ 10♥ A♠ 7♦ 4♣', '1']],
  wyjasnij: s => ['Ty i partner układacie razem układ z pięciu kart, na zmianę. Potem to samo robią przeciwnicy. Każda para układa po cztery.', 'Kto wychodzi, musi położyć pierwszą kartę. Potem w swojej kolejce kładziesz kartę albo pasujesz.', 'Po dwóch pasach pod rząd ten, kto spasował pierwszy, musi położyć kartę.', '„Partner kończy sam”: partner dokłada wszystkie brakujące karty, ty już nic.', 'Poker i kareta są warte więcej, gdy złożyliście się na nie obaj.', 'Po ośmiu układach para z mniejszą liczbą punktów odkrywa sześć kart, które jej zostały. Za najlepszy układ z nich wygrani dostają 10 razy tyle. Przy remisie dostaje ta para, która zaczynała rozdanie.', 'Partner czyta twoje karty: połóż to, z czego masz najwięcej. Druga karta tej samej wartości zapowiada karetę albo fulla, sąsiednia w tym samym kolorze pokera, daleka w tym samym kolorze kolor.'],
  widok(s, ja, U) {
    const d = ja & 1, wiersz = g => `<div class="wynik" title="${NAZWY_U[g.t]}"><small><b>${g.pkt}</b> ${karty(g.k.map(x => x.k))}</small></div>`, czyje = q => s.gotowe.filter(g => (g.kto & 1) === q), my = s.koniec || (s.tura & 1) === d;
    const stol = s.koniec ? '' : `<div class="wynik">${my ? 'Wasz układ' : 'Ich układ'}: ${s.stol.length ? s.stol.map(x => `<span class="duza">${karta(x.k)}</span><small>${N[x.p]}</small>`).join(' ') : 'jeszcze nic'}</div>`;
    const lista = [d, 1 - d].map(q => czyje(q).length ? `<div class="wynik"><b>${q === d ? 'Wy' : 'Oni'}: ${s.pkt[q]}</b></div>${czyje(q).map(wiersz).join('')}` : '').join('');
    const gr = {}; for (let p = 0; p < 4; p++) gr[p] = { info: `${kart(s.rece[p].length)}${!s.koniec && s.prow === p ? ', wychodzi' : ''}` };
    const pyt = !U.gram ? '' : !s.stol.length ? 'Wychodzisz: pierwsza karta mówi partnerowi, z czego masz najwięcej.' : s.sam === ja ? `Kończysz układ sam, brakuje: ${kart(5 - s.stol.length)}.` : mozePas(s) ? `Dołóż kartę albo spasuj${s.pasy ? ' (partner spasował)' : ''}. Brakuje: ${kart(5 - s.stol.length)}.` : `Musisz dołożyć kartę${s.pasy > 1 ? ': były dwa pasy' : ''}. Brakuje: ${kart(5 - s.stol.length)}.`;
    return { info: [], gracze: gr, srodek: stol + lista, reka: s.koniec ? '' : U.reka(s.rece[ja]), pytanie: pyt };
  },
};
export default G;
