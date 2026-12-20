// German Whist: 13 lew o odkrytą kartę talonu, potem 13 lew na serio. Zasady: gry/wybrane/tt-german-whist.txt.
import { S, talia, karta, kolor, lew as lewT } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaKarta, srodekLewy, dowiedz } from '../wspolne/lewy.js'; import { R } from '../wspolne/karty.js';
const G = {
  id: 'german', nazwa: 'German Whist', krotko: 'We dwoje: najpierw zbierasz rękę lewami, potem grasz nią finał', plik: 'wybrane/tt-german-whist.txt', wersja: 'zasady podstawowe (52 karty) albo szybka na 32 kartach; do 3 wygranych rozdań.', jednostka: 'lewy drugiej fazy',
  opcje: [{ id: 'talia', nazwa: 'Talia', lista: [[52, '52 karty, po 13'], [32, '32 karty, po 8']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }),
  rozdaj(m, los) { const t = tasuj(talia(m.o.talia === 52 ? 2 : 7), los), n = m.o.talia / 4, s = nowaGraLewowa([t.splice(0, n), t.splice(0, n)], null, (m.start + m.nr) & 1); return Object.assign(s, { talon: t, atu: S(t[0]), ile: n, w2: [0, 0], wie: [[], []], od: m.o.talia === 52 ? 2 : 7 }); }, // talon[0]: odkryta
  ruchy: s => doKoloru(G, s),
  graj(s, k) {
    const w = poloz(G, s, k); if (w < 0) return;
    if (s.talon.length) { const o = s.talon.shift(), z = s.talon.shift(); s.rece[w].push(o); s.rece[1 - w].push(z); dowiedz(s, 1 - w, w, o); for (const b of s.braki) b.fill(0); s.wziete = { w, k: o, z }; if (!s.talon.length) s.lewy = [0, 0]; } else { s.wziete = null; if (!s.rece[0].length) s.koniec = true; }
  },
  wynik(s) { const [a, b] = s.lewy; return { punkty: [a > b ? 1 : 0, b > a ? 1 : 0], opis: `<strong>${a > b ? 'Wygrane rozdanie' : a < b ? 'Przegrane rozdanie' : 'Po równo: nikt'}</strong><br>lewy ${a} : ${b}` }; },
  ocena: s => { const d = s.lewy[0] - s.lewy[1], x = d / 2 + Math.sign(d) * 2; return [x, -x]; },
  koniecMeczu: m => Math.max(...m.punkty) < 3 ? null : { wygrana: m.punkty[0] > m.punkty[1], tekst: `${m.punkty[0] > m.punkty[1] ? 'Wygrałeś' : 'Przegrałeś'} ${m.punkty.join(' : ')}` },
  losuj: (s, kto, los) => losujRece(G, s, kto, los, { dodatkowe: s.talon.length ? [{ karty: s.talon.slice(1), daj: (d, t) => { d.talon = [s.talon[0], ...t]; } }] : [] }),
  szybki(s, L, los) { let chce = true; if (s.talon.length) { const o = s.talon[0]; chce = S(o) === s.atu || R(o) >= 11 || (R(o) >= 9 && los() < .5); } return szybkaKarta(G, s, L, los, { chce }); },
  // dobranie po lewie fazy 1 (ekran i przebieg rozdania): co wziął wygrany, a przegranemu jego własna karta z talonu (cudza zakryta, do końca rozdania)
  poLewie(s, ja, kon) { if (!s.wziete) return ''; const { w, k, z } = s.wziete, ty = w === ja; return ty ? `wziąłeś odkrytą ${karta(k)}, Bot dostał ${kon ? karta(z) : 'zakrytą'}` : `Bot wziął odkrytą ${karta(k)}, dostałeś ${karta(z)}`; },
  bezDziennika: true, etap: s => s.talon.length ? 'f1' : 'f2',
  widok(s, ja, U) {
    const b = 1 - ja, f1 = !!s.talon.length, zn = s.wie[ja].filter(x => x.p === b).map(x => x.k);
    return { info: [`atu ${kolor(s.atu)}`, f1 ? `faza 1: zbieranie, w talonie ${s.talon.length}` : `faza 2: <b>${s.lewy[ja]}</b> : <b>${s.lewy[b]}</b>, trzeba ${Math.floor(s.ile / 2) + 1}`], gracze: { [b]: { info: zn.length ? `wiadomo, że ma: ${zn.sort((x, y) => y - x).map(karta).join(' ')}` : `${s.rece[b].length} kart` } },
      srodek: srodekLewy(s, U, 2, ja) + (s.wziete ? `<div class="wynik">Po lewie: ${G.poLewie(s, ja, s.koniec)}</div>` : '') + (f1 ? `<div class="wynik">Do wzięcia: <strong>${karta(s.talon[0])}</strong>, przegrany bierze zakrytą</div>` : ''), reka: U.reka(s.rece[ja]), pytanie: f1 ? 'Wygrany bierze odkrytą kartę.' : 'Teraz liczą się lewy.' };
  },
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.talon], talia: s => talia(s.od),
};
export default G;
