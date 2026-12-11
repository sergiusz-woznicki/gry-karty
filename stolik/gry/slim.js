// Slim Tricks (Slam!): licytacja w trakcie rozdawania, 10 lew, trzy karty odłożone na koniec. Zasady: gry/wybrane/tt-slim-tricks.txt.
import { S, R, BA, talia, kolor, karty, lew as lewT, ile, usun } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js';
import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaKarta, srodekLewy, rozdziel } from '../wspolne/lewy.js'; import { kopia } from '../wspolne/bot.js'; import { punktyPB, opisKontraktu } from '../wspolne/licytacja.js';
const T32 = talia(7), MI = ['C', 'D', 'H', 'S', 'N', 'misera'], opisAtu = s => s.misera ? 'misera' : kolor(s.atu);
// czyje lewy liczą się do kontraktu: rozgrywającego, w miserze przeciwnika
const lw = s => s.lewy[s.misera ? 1 - s.rozgrywa : s.rozgrywa];
function dobierz(s, n) { for (const p of [0, 1]) s.rece[p].push(...s.pula.splice(0, n)); }
const G = {
  id: 'slim', nazwa: 'Slim Tricks', krotko: 'We dwoje: licytacja, zanim dostaniesz wszystkie karty, potem znasz rękę przeciwnika', plik: 'wybrane/tt-slim-tricks.txt',
  wersja: 'zasady podstawowe, 4 rozdania. Lewy po 4 karty: kładziecie na zmianę, obowiązek koloru w każdej.',
  opcje: [{ id: 'punkty', nazwa: 'Punktacja', lista: [['pb', 'półbrydża (dokładnie: 2 x zapowiedź)'], ['slam', 'oryginalna (10 x zapowiedź + nadróbki - 50)']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }),
  rozdaj(m, los) { const t = tasuj(T32.slice(), los), s = nowaGraLewowa([t.splice(0, 10), t.splice(0, 10)], null, (m.start + m.nr) & 1); return Object.assign(s, { pula: t, faza: 'licytacja', max: 5, kto: null, odz: [], pb: m.o.punkty === 'pb', rozgrywa: null, misera: false, odl: [[], []], K: 0, rozdane: null }); },
  wLewie: s => s.lewy[0] + s.lewy[1] < 6 ? 4 : 2,
  ruchy(s) {
    if (s.faza === 'licytacja') { const L = ['pas']; for (let i = s.max + 1; i <= 10; i++) L.push(String(i)); return L; }
    if (s.faza === 'atu') return MI; if (s.faza === 'odkladanie') return s.rece[s.tura].slice(); return doKoloru(G, s);
  },
  graj(s, r) {
    const p = s.tura;
    if (s.faza === 'licytacja') {
      s.odz.push({ p, o: r });
      if (r === 'pas') { if (s.kto === null) { if (s.odz.length === 2) s.koniec = s.pasy = true; else s.tura = 1 - p; return; } s.faza = 'atu'; s.rozgrywa = s.kto; s.K = s.max; s.tura = s.kto; return; }
      s.max = +r; s.kto = p; s.tura = 1 - p; if (s.max === 10 || s.odz.some(x => x.o === 'pas')) { s.faza = 'atu'; s.rozgrywa = p; s.K = s.max; s.tura = p; return; }
      if (s.odz.length % 2 === 0 && s.rece[0].length < 14) dobierz(s, 2); return;
    }
    if (s.faza === 'atu') { s.misera = r === 'misera'; s.atu = s.misera ? BA : MI.indexOf(r); while (s.pula.length) dobierz(s, 1); s.faza = 'odkladanie'; s.tura = 1 - s.rozgrywa; s.rozdane = s.rece.map(x => x.slice()); return; }
    if (s.faza === 'odkladanie') { usun(s.rece[p], r); s.odl[p].push(r); if (s.odl[p].length === 3) { if (s.odl[1 - p].length === 3) { s.faza = 'gra'; s.tura = 1 - s.rozgrywa; } else s.tura = 1 - p; } return; }
    const w = poloz(G, s, r); if (w < 0) return; const n = s.lewy[0] + s.lewy[1]; if (n === 7) for (const q of [0, 1]) { s.rece[q].push(...s.odl[q]); s.odl[q] = []; s.braki[q] = [0, 0, 0, 0, 0]; } if (n === 10) s.koniec = true;
  },
  wynik(s) {
    if (s.pasy) return { punkty: [0, 0], opis: '<strong>Dwa pasy</strong><br>rozdaje się jeszcze raz' };
    const l = lw(s), [a, b] = s.pb ? punktyPB(s.K, l) : l >= s.K ? [10 * s.K + l - s.K - 50, 0] : [0, 5 * (s.K - l)], punkty = [0, 0]; punkty[s.rozgrywa] = a; punkty[1 - s.rozgrywa] = b;
    return { punkty, opis: `<strong>${s.K} ${opisAtu(s)} ${s.rozgrywa ? 'bot' : 'ty'}: ${opisKontraktu(s.K, l)}</strong><br>lewy ty ${s.lewy[0]}, bot ${s.lewy[1]}; punkty ${punkty.join(' : ')}` };
  },
  zamknij(m, s) { if (s.pasy) { m.historia.pop(); m.nr--; m.start++; } },
  koniecMeczu: m => m.nr < 4 ? null : { wygrana: m.punkty[0] === m.punkty[1] ? null : m.punkty[0] > m.punkty[1], tekst: `${m.punkty[0] > m.punkty[1] ? 'Wygrałeś' : m.punkty[0] < m.punkty[1] ? 'Przegrałeś' : 'Remis'} ${m.punkty.join(' : ')}` },
  losuj(s, kto, los) { // cudza ręka, odłożone karty i pula; gdy wszystko rozdane, nieznany jest tylko podział na rękę i odłożone
    const d = kopia(s), q = 1 - kto, pula = [...s.rece[q], ...s.odl[q], ...s.pula], br = s.braki[q], moze = br.some(x => x) ? k => !br[S(k)] : null;
    rozdziel(pula, [{ ile: s.rece[q].length, moze, daj: t => { d.rece[q] = t; } }, { ile: s.odl[q].length, daj: t => { d.odl[q] = t; } }, { ile: s.pula.length, daj: t => { d.pula = t; } }], los); return d;
  },
  szybki(s, L, los) {
    if (s.faza === 'licytacja') return los() < .65 || L.length < 2 ? 'pas' : L[1]; const r = s.rece[s.tura], dl = c => ile(r, k => S(k) === c);
    if (s.faza === 'atu') { if (los() < .1) return 'misera'; return MI[[0, 1, 2, 3].reduce((a, b) => dl(b) > dl(a) ? b : a)]; } if (s.faza === 'odkladanie') return L[Math.floor(los() * L.length)];
    const brak = lw(s) < s.K, chce = s.misera ? (s.tura === s.rozgrywa ? !brak : s.pb && !brak) : !s.pb || brak;
    return szybkaKarta(G, s, L, los, { chce });
  },
  kandydaci: (s, L) => s.faza === 'licytacja' ? L.slice(0, 4) : L,
  kolumny: s => s.faza === 'licytacja' || s.faza === 'atu' ? (s.faza === 'atu' ? 3 : 6) : 0, etap: s => s.faza, bezDziennika: true,
  etykieta: (s, r) => s.faza === 'atu' ? (r === 'misera' ? 'misera' : kolor(MI.indexOf(r))) : r,
  widok(s, ja, U) {
    const b = 1 - ja, lic = s.faza === 'licytacja', odz = p => s.odz.filter(x => x.p === p).map(x => x.o).join(', '), zn = s.rozdane && !s.koniec && (s.faza !== 'atu') ? s.rece[b].concat(s.odl[b]) : null;
    const gra = s.faza === 'gra' || s.koniec && !s.pasy, rola = p => s.rozgrywa === p ? 'rozgrywa' : s.rozgrywa === null ? '' : 'broni';
    return { info: [...(s.rozgrywa === null ? ['licytacja'] : [`kontrakt <b>${s.K} ${s.faza === 'atu' ? '' : opisAtu(s)}</b>${s.misera ? ' (lewy przeciwnika)' : ''}`]), ...(gra ? [`lewa ${Math.min(10, s.lewy[0] + s.lewy[1] + 1)} z 10`] : [])],
      gracze: { [b]: { rola: rola(b), info: [lic ? odz(b) || kart(s.rece[b].length) : gra ? lewT(s.lewy[b]) : "", zn && s.odl[b].length ? "3 z tych odłożone" : ""].filter(Boolean).join(", "), karty: s.koniec && s.rozdane ? U.tekst(s.rozdane[b]) : zn ? U.tekst(zn) : '' }, [ja]: { rola: rola(ja), info: (lic ? odz(ja) : gra ? lewT(s.lewy[ja]) : '') } },
      srodek: gra ? (() => { const o = !s.lewa.length && s.ost, t = o ? o.lewa : s.lewa; return `<div class="rzedy">${[b, ja].map(p => `<div class="${o && o.bierze === p ? 'bierze' : ''}">${t.filter(x => x.p === p).map(x => U.karta(x.k)).join(' ') || '·'}</div>`).join('')}</div>`; })() : '',
      reka: (s.koniec && s.rozdane ? U.tekst(s.rozdane[ja]) : U.reka(s.rece[ja])) + (s.odl[ja].length ? `<div class="opis">odłożone na koniec: ${karty(s.odl[ja])}</div>` : ''),
      pytanie: lic ? 'Ile z 10 lew weźmiesz? Reszta kart przyjdzie później.' : s.faza === 'atu' ? `Masz kontrakt na ${s.K}. W jakim atu? (misera: tyle lew musi wziąć przeciwnik)` : s.faza === 'odkladanie' ? `Odłóż ${3 - s.odl[ja].length} na ostatnie trzy lewy.` : '' };
  },
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.pula, ...s.odl.flat()], talia: T32,
};
const kart = n => `${n} kart`;
export default G;
