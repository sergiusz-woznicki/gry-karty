// Skitgubbe: faza 1 lewami dwukartowymi zbierasz rękę, faza 2 się jej pozbywasz (bijesz ostatnią kartę albo ją bierzesz). Zasady: gry/wybrane/mix-skitgubbe.txt (wg pagat.com).
import { S, R, karta, talia, usun, bez, ZNAK, ranga, kolor, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const nazwa = k => ranga(R(k)) + ZNAK[S(k)], kart = n => ile_(n, 'karta', 'karty', 'kart');
const maKarty = (s, p) => s.faza === 1 ? s.rece[p].length > 0 : s.rece[p].length > 0;
const nast = (s, p, f = q => maKarty(s, q)) => { for (let i = 1; i <= s.n; i++) { const q = (p + i) % s.n; if (f(q)) return q; } return -1; };
function dobierz(s, p) { while (s.rece[p].length < 3 && s.talon.length) { const k = s.talon.pop(); s.rece[p].push(k); if (!s.talon.length) { s.atu = S(k); s.atuK = k; s.atuP = p; } } }
function bije(s, a, b) { return S(a) === S(b) ? R(a) > R(b) : S(a) === s.atu; }
function doFazy2(s) {
  s.faza = 2; for (let p = 0; p < s.n; p++) { s.ukryte[p] = s.rece[p].slice(); s.rece[p].push(...s.kupki[p]); s.kupki[p] = []; } s.lewa = [];
  if (s.atu < 0) { s.atu = S(s.ostatnia); } // talon się nie skończył dobieraniem (nie powinno się zdarzyć)
  const w = s.rece.findIndex(h => h.includes(s.atuK)); s.tura = w >= 0 && s.rece[w].length ? w : nast(s, 0, q => s.rece[q].length > 0) ; s.stos = []; s.startN = 0; s.pauza++; sprawdzKoniec(s);
}
function sprawdzKoniec(s) { const a = [...Array(s.n).keys()].filter(q => s.rece[q].length); if (a.length <= 1) { s.koniec = true; s.przegral = a.length ? a[0] : -1; return true; } return false; }
const z1 = (s, p, k) => { usun(s.rece[p], k); };
function graj1(s, p, k, zTalonu) {
  if (zTalonu) { k = s.talon.pop(); if (!s.talon.length) { s.atu = S(k); s.atuK = k; s.atuP = p; } } else z1(s, p, k);
  s.lewa.push({ p, k }); s.ost = { p, k, zTalonu };
  if (p === s.wych) { dobierz(s, p); s.tura = s.odp; return; }
  dobierz(s, p); const a = s.lewa.at(-2).k, b = k; // para: wychodzący, odpowiadający
  if (R(a) === R(b)) { s.remis = true; s.tura = s.wych; if (!maKarty(s, s.wych) || !maKarty(s, s.odp)) return koniecLewy1(s, s.wych); return; }
  koniecLewy1(s, R(a) > R(b) ? s.wych : s.odp);
}
function koniecLewy1(s, w) {
  s.kupki[w].push(...s.lewa.map(x => x.k)); s.ostLewa = { w, lewa: s.lewa }; s.ost.w = w; s.lewa = []; s.remis = false; s.pauza++;
  const zKartami = [...Array(s.n).keys()].filter(q => maKarty(s, q)); if (!s.talon.length && zKartami.length < 2) return doFazy2(s);
  s.wych = maKarty(s, w) ? w : nast(s, w); s.odp = nast(s, s.wych); s.tura = s.wych;
}
function graj2(s, p, r) {
  if (r === 'bierz') { const x = s.stos.pop(); s.rece[p].push(x.k); s.ost = { p, bierze: x.k }; if (!s.stos.length) { s.tura = nast(s, p); s.startN = 0; return; } s.tura = nast(s, p); return; }
  usun(s.rece[p], r); const u = s.ukryte[p].indexOf(r); if (u >= 0) s.ukryte[p].splice(u, 1); if (!s.stos.length) s.startN = [...Array(s.n).keys()].filter(q => s.rece[q].length || q === p).length;
  s.stos.push({ p, k: r }); s.ost = { p, k: r }; if (sprawdzKoniec(s)) return;
  if (s.stos.length >= s.startN) { s.odrzucone += s.stos.length; s.stos = []; s.pauza++; s.tura = s.rece[p].length ? p : nast(s, p); return; }
  s.tura = nast(s, p);
}
const G = {
  id: 'skitgubbe', nazwa: 'Skitgubbe', krotko: 'Najpierw lewami zbierasz rękę, potem się jej pozbywasz; ostatni z kartami przegrywa', plik: 'wybrane/mix-skitgubbe.txt',
  wersja: 'z botami, 2-4 osoby. Ostatnia karta talonu wyznacza atu: kto ją dociągnie, pokazuje ją i trzyma. W fazie 2 karty z lew wszyscy widzieli; nieznane są tylko te, które zostały na ręce z fazy 1.',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['3', '3 osoby'], ['2', '2 osoby'], ['4', '4 osoby']] }],
  mecz: (o, l) => ({ n: +o.osob, start: Math.floor(l() * +o.osob) }), nazwy: m => m.n === 2 ? ['Ty', 'Bot'] : m.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : ['Ty', 'Lewy', 'Górny', 'Prawy'],
  rozdaj(m, l) { const n = m.n, t = tasuj(talia(), l), rece = Array.from({ length: n }, () => t.splice(0, 3)), w = (m.start + m.nr) % n;
    return { n, faza: 1, rece, talon: t, ostatnia: t[0], atu: -1, atuK: null, atuP: -1, kupki: Array.from({ length: n }, () => []), ukryte: Array.from({ length: n }, () => []), lewa: [], remis: false, wych: w, odp: (w + 1) % n, stos: [], startN: 0, odrzucone: 0, ost: null, ostLewa: null, tura: w, przegral: null, pauza: 0, koniec: false }; },
  ruchy(s) { if (s.koniec) return []; const p = s.tura, h = s.rece[p];
    if (s.faza === 1) return [...h, ...(s.talon.length ? ['talon'] : [])];
    if (!s.stos.length) return h.slice(); const top = s.stos.at(-1).k; return [...h.filter(k => bije(s, k, top)), 'bierz']; },
  graj(s, r) { const p = s.tura; if (s.faza === 1) return graj1(s, p, r === 'talon' ? null : r, r === 'talon'); graj2(s, p, r); },
  wynik(s) { const N = G.nazwy(s); return { punkty: N.map((_, p) => p === s.przegral ? -1 : 0), opis: `<strong>${s.przegral < 0 ? 'Nikt nie został z kartami' : `Skitgubbe: ${s.przegral === 0 ? 'ty' : N[s.przegral]}`}</strong>` }; },
  koniecMeczu: m => { if (!m.nr) return null; const w = m.punkty[0] >= 0; return { wygrana: w, tekst: w ? 'Pozbyłeś się kart' : 'Zostałeś z kartami' }; },
  ocena(s) { if (s.koniec) return G.wynik(s).punkty.map(x => x ? -1 : 1 / (s.n - 1)); const il = s.rece.map(h => h.length); return il.map(x => -x * .02); },
  losuj(s, kto, l) {
    const d = kopia(s);
    if (s.faza === 1) { const pula = tasuj([...s.talon, ...s.rece.flatMap((h, p) => p === kto ? [] : h.filter(k => k !== s.atuK))], l); for (let p = 0; p < s.n; p++) if (p !== kto) { const zn = s.rece[p].filter(k => k === s.atuK); d.rece[p] = [...zn, ...pula.splice(0, s.rece[p].length - zn.length)]; } d.talon = pula; d.ostatnia = d.talon[0]; return d; }
    const pula = tasuj(s.ukryte.flatMap((u, p) => p === kto ? [] : u), l); for (let p = 0; p < s.n; p++) if (p !== kto) { const nowe = pula.splice(0, s.ukryte[p].length); d.rece[p] = [...bez(s.rece[p], s.ukryte[p]), ...nowe]; d.ukryte[p] = nowe; } return d;
  },
  szybki(s, L, l) {
    const p = s.tura, cena = k => R(k) + (S(k) === s.atu ? 8 : 0);
    if (s.faza === 1) { const h = L.filter(x => x !== 'talon'); if (!h.length || l() < .08) return L[Math.floor(l() * L.length)]; if (p === s.wych || !s.lewa.length) return h.reduce((a, b) => R(b) < R(a) ? b : a);
      const a = s.lewa.at(-1).k, wyzsze = h.filter(k => R(k) > R(a)); return R(a) >= 9 && wyzsze.length ? wyzsze.reduce((x, y) => R(y) < R(x) ? y : x) : h.reduce((x, y) => R(y) < R(x) ? y : x); }
    const h = L.filter(x => x !== 'bierz'); if (!h.length) return 'bierz'; if (!s.stos.length) return h.reduce((a, b) => cena(b) < cena(a) ? b : a);
    const naj = h.reduce((a, b) => cena(b) < cena(a) ? b : a); return S(naj) === s.atu && R(s.stos.at(-1).k) < 7 && l() < .6 ? 'bierz' : naj;
  },
  jawna: true, // faza 2 prawie cała jawna (karty z lew wszyscy widzieli), więc losowanie mało zmienia
  tokeny: () => null, etap: s => 'faza' + s.faza, bezDziennika: true, jednostka: 'punkty', testM: 40, bezPunktow: true,
  opis: (s, r) => r === 'talon' ? `wierzch talonu ${karta(s.talon.at(-1))}` : r === 'bierz' ? `na rękę ${karta(s.stos.at(-1).k)}` : karta(r), jawny: () => true,
  zdarzenia: (s, r, przed) => s.ost && s.ost !== przed && s.ost.w !== undefined ? [`lewę bierze ${G.nazwy(s)[s.ost.w]}`, ...(s.faza === 2 ? [`<b>faza 2</b>, wychodzi ${G.nazwy(s)[s.tura]}`] : [])] : [],
  etykieta: (s, r) => r === 'talon' ? 'Zagraj wierzch talonu' : r === 'bierz' ? 'Biorę kartę' : nazwa(r),
  wyjasnij: s => ['Faza 1: lewa we dwoje (wychodzący i następny po lewej); wyższa ranga bierze obie karty na swoją kupkę (to jego ręka na fazę 2). Kolory bez znaczenia. Remis: karty zostają, ten sam znowu wychodzi; zwycięzca bierze wszystko. Zamiast karty z ręki wolno zagrać wierzch talonu.', 'Ostatnia karta talonu wyznacza atu.', 'Faza 2: wychodzi ten, kto ma kartę atu. Kolejny bije ostatnią kartę (wyższa w kolorze albo atu) albo ją bierze; wtedy następny bije kartę pod spodem. Gdy lewa ma tyle kart, ilu graczy ją zaczęło, odpada; wychodzi ostatni zagrywający.', 'Bez kart: wypadasz (dobrze). Ostatni z kartami przegrywa.'],
  widok(s, ja, U, m) {
    const N = G.nazwy(m || s), ka = k => `<span class="k${S(k)}">${nazwa(k)}</span>`, kto = p => p === ja ? 'Ty' : N[p];
    const g = {}; for (let p = 0; p < s.n; p++) if (p !== ja) g[p] = { info: s.faza === 1 ? `ręka ${s.rece[p].length} · kupka ${s.kupki[p].length}${p === s.atuP ? ` · ma ${ka(s.atuK)}` : ''}` : s.rece[p].length ? kart(s.rece[p].length) : 'wyszedł' };
    g[ja] = { info: s.faza === 1 ? `kupka ${s.kupki[ja].length}: ${s.kupki[ja].slice().sort((a, b) => R(a) - R(b)).map(ka).join(' ')}` : '' };
    const sr = s.faza === 1 ? `${s.lewa.length ? `<div class="wynik">${s.lewa.map(x => `${kto(x.p)} ${ka(x.k)}`).join(', ')}${s.remis ? ' · remis, gra dalej' : ''}</div>` : s.ostLewa ? `<div class="wynik">${s.ostLewa.lewa.map(x => `${kto(x.p)} ${ka(x.k)}`).join(', ')}</div>` : ''}<div class="opis">talon ${s.talon.length}${s.talon.length ? '' : ''}</div>`
      : `<div class="wynik">${s.stos.length ? `<span class="duza">${ka(s.stos.at(-1).k)}</span> <small>(${kto(s.stos.at(-1).p)}; pod spodem ${s.stos.slice(0, -1).map(x => ka(x.k)).join(' ') || '—'})</small>` : 'nowa lewa'}</div>`;
    const L = s.tura === ja && !s.koniec ? G.ruchy(s) : [], reka = `<div class="karty">${s.rece[ja].slice().sort((a, b) => (S(a) === s.atu) - (S(b) === s.atu) || S(a) - S(b) || R(a) - R(b)).map(k => U.cel('k' + k, nazwa(k), `karta k${S(k)}`)).join('')}</div>`;
    const pyt = s.koniec || s.tura !== ja ? '' : s.faza === 1 ? (p0 => p0 ? 'Wychodzisz: zagraj kartę (albo wierzch talonu).' : 'Odpowiadasz: wyższa ranga bierze lewę.')(s.wych === ja && !(s.lewa.length % 2)) : s.stos.length ? 'Pobij ostatnią kartę albo ją weź.' : 'Wychodzisz: dowolna karta.';
    return { info: [s.atu >= 0 ? `atu ${kolor(s.atu)}` : 'atu: ostatnia karta talonu', `faza ${s.faza}`], gracze: g, srodek: sr, reka, pytanie: pyt };
  },
};
export default G;
