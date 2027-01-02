// Gongor Whist (P.D. Magnus): solo przeciw zakrytej ręce, która gra kartą z wierzchu; zapowiedź 0-7, asy zmieniają atu. Zasady: gry/wybrane/tt-solo-lewowe.txt.
import { S, R, talia, karta, kolor, usun, ile_, lew as lewT } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';

const KARTY = talia(7, 13), ASY = talia(14, 14);
const atu = s => s.ai < 4 ? S(s.asy[s.ai]) : 4;
/** Czy karta b (gracza) bije wyjście a przy atu t. */
export const bije = (a, b, t) => S(b) === S(a) ? R(b) > R(a) : S(b) === t;
const doKoloru = (h, a) => { const f = h.filter(k => S(k) === S(a)); return f.length ? f : h.slice(); };
function rozstrzygnij(s) { const moja = bije(s.wyj, s.moja, atu(s)); if (moja) s.lewy++; s.ost = { a: s.wyj, b: s.moja, moja }; s.zeszlo.push(s.wyj, s.moja); s.wyj = s.moja = null; s.faza = 'gra'; s.pauza++; if (!s.rece.length) s.koniec = true; else s.wyj = s.automa.shift(); }
const G = {
  id: 'gongor', nazwa: 'Gongor Whist', krotko: 'Lewowa solo: zapowiadasz lewy przeciw zakrytej ręce, asy zmieniają atu', plik: 'wybrane/tt-solo-lewowe.txt',
  wersja: 'na talii 32 kart: osiem rozdań (cztery pary), każda zapowiedź 0-7 raz; liczą się trafienia.',
  opcje: [{ id: 'cel', nazwa: 'Cel', lista: [['5', '5 trafień z 8'], ['4', 'łatwiej: 4'], ['6', 'trudniej: 6']] }],
  mecz: () => ({ n: 1, uzyte: [], para: null }), nazwy: () => ['Ty', 'Zakryta ręka'],
  rozdaj(m, l) {
    const druga = m.nr % 2 === 1 && m.para, t = druga ? m.para.reszta.slice() : tasuj(KARTY.slice(), l), asy = druga ? m.para.asy.slice() : tasuj(ASY.slice(), l);
    return { rece: t.slice(0, 7), automa: t.slice(7, 14), reszta: t.slice(14), asy, ai: druga ? m.para.ai : 0, uzyte: m.uzyte.slice(), zap: null, lewy: 0, wyj: null, moja: null, zeszlo: druga ? m.para.zeszlo.slice() : [], ost: null, faza: 'zapowiedz', tura: 0, pauza: 0, koniec: false };
  },
  ruchy: s => s.koniec ? [] : s.faza === 'zapowiedz' ? [0, 1, 2, 3, 4, 5, 6, 7].filter(x => !s.uzyte.includes(x)).map(x => 'z' + x) : s.faza === 'krec' ? ['nie', 'krec'] : doKoloru(s.rece, s.wyj),
  graj(s, x) {
    if (s.faza === 'zapowiedz') { s.zap = +x.slice(1); s.faza = 'gra'; s.wyj = s.automa.shift(); return; }
    if (s.faza === 'krec') { if (x === 'krec') s.ai++; return rozstrzygnij(s); }
    usun(s.rece, x); s.moja = x; if (s.ai < 4) s.faza = 'krec'; else rozstrzygnij(s);
  },
  wynik: s => ({ punkty: [s.lewy === s.zap ? 1 : 0], opis: `<strong>${s.lewy === s.zap ? 'Trafione' : 'Pudło'}</strong>: zapowiedź ${s.zap}, ${lewT(s.lewy)}` }),
  zamknij(m, s) { m.uzyte.push(s.zap); m.para = m.nr % 2 === 0 ? { reszta: s.reszta, asy: s.asy, ai: s.ai, zeszlo: s.zeszlo } : null; },
  koniecMeczu(m) { if (m.nr < 8) return null; const t = m.punkty[0], w = t >= +m.o.cel; return { wygrana: w, tekst: `${w ? 'Wygrana' : 'Przegrana'}: trafień ${t} z 8 (cel ${m.o.cel})` }; },
  losuj(s, kto, l) {
    const d = kopia(s), widac = new Set([...s.rece, ...s.zeszlo, s.wyj, s.moja]), pula = tasuj(KARTY.filter(k => !widac.has(k)), l);
    d.automa = pula.splice(0, d.automa.length); d.reszta = pula; const asy = tasuj(d.asy.slice(s.ai + 1), l); d.asy = [...d.asy.slice(0, s.ai + 1), ...asy]; return d;
  },
  ocena: s => [s.lewy === s.zap ? 10 : -Math.abs(s.lewy - s.zap)],
  szybki(s, L, l) {
    if (s.faza === 'zapowiedz') { const t = S(s.asy[s.ai] ?? 64), sila = s.rece.reduce((a, k) => a + (R(k) >= 12 ? .7 : R(k) >= 10 ? .35 : .1) + (S(k) === t ? .4 : 0), 0); return L.reduce((a, b) => Math.abs(+b.slice(1) - sila) < Math.abs(+a.slice(1) - sila) ? b : a); }
    const chce = s.lewy < s.zap;
    if (s.faza === 'krec') { const teraz = bije(s.wyj, s.moja, atu(s)), po = bije(s.wyj, s.moja, s.ai + 1 < 4 ? S(s.asy[s.ai + 1]) : 4); return teraz === chce ? 'nie' : po === chce ? 'krec' : 'nie'; }
    if (l() < .12) return L[Math.floor(l() * L.length)]; const wyg = L.filter(k => bije(s.wyj, k, atu(s))), przeg = L.filter(k => !bije(s.wyj, k, atu(s))), z = chce ? (wyg.length ? wyg : przeg) : (przeg.length ? przeg : wyg);
    return z.reduce((a, b) => (chce === wyg.includes(z[0]) ? R(b) < R(a) : R(b) > R(a)) ? b : a);
  },
  horyzont: 40, testM: 24,
  etykieta: (s, x) => typeof x === 'number' ? karta(x) : x === 'krec' ? 'Twiddle: następny as' : x === 'nie' ? 'Zostaw atu' : x.slice(1), bezDziennika: true, etap: s => s.faza, jednostka: 'trafienie 10', bezPunktow: true,
  tytul: m => `Rozdanie ${m.nr + 1} z 8`,
  widok(s, ja, U, m) {
    const at = atu(s), t = s.wyj !== null ? `<div class="wynik">Zakryta ręka: <strong>${karta(s.wyj)}</strong>${s.moja !== null ? ` · ty <strong>${karta(s.moja)}</strong> → ${bije(s.wyj, s.moja, at) ? 'twoja' : 'jej'}` : ''}</div>` : s.ost ? `<div class="wynik">${karta(s.ost.a)} · ${karta(s.ost.b)} → ${s.ost.moja ? 'twoja' : 'jej'}</div>` : '';
    return { info: [`atu ${at < 4 ? kolor(at) : 'brak'}`, s.zap === null ? '' : `zapowiedź <b>${s.zap}</b>, masz <b>${s.lewy}</b>`].filter(Boolean), gracze: {},
      srodek: `<div class="opis">trafienia ${m ? m.punkty[0] : 0} · asy: ${s.asy.slice(0, s.ai + 1).map(karta).join(' ')}${s.ai < 3 ? ` (w stosie ${3 - s.ai})` : ''} · u zakrytej ręki ${ile_(s.automa.length, 'karta', 'karty', 'kart')}</div>${t}`,
      reka: U.reka(s.rece), pytanie: !U.gram ? '' : s.faza === 'zapowiedz' ? 'Ile lew weźmiesz (każda liczba raz na grę)?' : s.faza === 'krec' ? 'Zmienić atu przed rozstrzygnięciem?' : 'Dołóż do koloru.' };
  },
  wyjasnij: () => ['Zakryta ręka zawsze wychodzi kartą z wierzchu. Ty dokładasz do koloru, jeśli możesz (bić nie musisz).', 'Po swojej karcie możesz „twiddle”: odkryć następnego asa, nowe atu działa od razu. Po czwartym asie: bez atu.', 'Zapowiadasz 0-7 lew, każda liczba raz na grę. Rozdania idą parami: drugie z reszty tej samej talii.'],
  karty: s => [...s.rece, ...s.automa, ...s.reszta, ...s.zeszlo, ...(s.wyj !== null ? [s.wyj] : []), ...(s.moja !== null ? [s.moja] : [])], talia: KARTY,
};
export default G;
