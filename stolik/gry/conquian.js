// Conquian: remik we dwoje na 40 kartach bez brania na rękę; środkowa karta od razu w układ albo odpada. Zasady: gry/wybrane/uk-conquian.txt.
// Kolejność w kolorze A 2 3 4 5 6 7 W D K (7 sąsiaduje z W): wewnętrznie W D K to 8 9 10. Stos skończony: wygrywa, kto wyłożył więcej (wariant z zasad).
import { S, R, K, karta } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js'; import { uklady, pasuje, podzial } from '../wspolne/remik.js';
import { REMIK, AS_NISKO } from '../wspolne/uklady.js';

const TALIA = [0, 1, 2, 3].flatMap(s => [1, 2, 3, 4, 5, 6, 7, 11, 12, 13].map(r => K(s, r)));
// do układów: W D K jako 8 9 10, żeby 7-W było sąsiedztwem
const wew = k => K(S(k), R(k) > 10 ? R(k) - 3 : R(k)), zew = k => K(S(k), R(k) > 7 ? R(k) + 3 : R(k));
const ukl = t => uklady(t.map(wew)).map(u => u.map(zew)), pas = (u, k) => pasuje(u.map(wew), wew(k)), luzne = t => podzial(t.map(wew)).luzne.length;
const wylozone = (s, p) => s.stol[p].reduce((a, u) => a + u.length, 0), CEL = 10;
function martwa(s) { s.odrz.push(s.srodek); s.srodek = null; s.oferta = null; if (!s.stos.length) { s.koniec = true; return; } s.tura = s.odkrywa; odkryj(s); }
function odkryj(s) { s.srodek = s.stos.shift(); s.zStosu = true; s.oferta = [s.tura, 1 - s.tura]; s.odkrywa = 1 - s.tura; s.faza = 'oferta'; s.pauza++; }
const G = {
  id: 'conquian', nazwa: 'Conquian', krotko: 'Remik we dwoje bez trzymania kart: odkryta karta od razu w układ albo odpada; wolno ją wcisnąć przeciwnikowi', plik: 'wybrane/uk-conquian.txt',
  wersja: 'we dwoje, talia 40, po 9 kart, cel 10 wyłożonych. Bez przekładania kart między własnymi układami. Stos się skończył: wygrywa, kto wyłożył więcej.',
  mecz: () => ({ n: 2 }), nazwy: () => ['Ty', 'Bot'],
  rozdaj(m, l) { const t = tasuj(TALIA.slice(), l), d = m.nr % 2; return { rece: [t.slice(0, 9), t.slice(9, 18)], stos: t.slice(18), stol: [[], []], odrz: [], srodek: null, oferta: null, odkrywa: 1 - d, zStosu: false, oddane: [null, null], zn: [[], []], faza: 'oddaj', tura: 0, ost: '', pauza: 0, koniec: false, wygral: -1 }; },
  naraz: s => s.faza === 'oddaj',
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura, h = s.rece[p];
    if (s.faza === 'oddaj' || s.faza === 'odrzuc') return h.map(k => ({ d: k }));
    if (s.faza === 'wcisniety') { const L = []; s.stol[p].forEach((u, j) => { if (pas(u, s.srodek)) L.push({ u: j }); }); return L; }
    const c = s.srodek, L = ['pas'];
    for (const u of ukl([...h, c])) if (u.includes(c)) L.push({ m: u.filter(k => k !== c) });
    s.stol[p].forEach((u, j) => { if (pas(u, c)) L.push({ u: j }); });
    if (s.stol[1 - p].some(u => pas(u, c))) L.push('wcisnij');
    return L;
  },
  graj(s, x) {
    s.zam = null;
    const p = s.tura, h = s.rece[p], wez = k => h.splice(h.indexOf(k), 1), N = p ? 'Bot' : 'Ty';
    if (s.faza === 'oddaj') { wez(x.d); s.oddane[p] = x.d; if (p === 0) { s.tura = 1; return; } s.rece[0].push(s.oddane[1]); s.rece[1].push(s.oddane[0]); s.zn[0].push(s.oddane[0]); s.zn[1].push(s.oddane[1]); s.zam = s.oddane.slice(); s.tura = s.odkrywa; odkryj(s); return; }
    if (s.faza === 'odrzuc') { wez(x.d); s.srodek = x.d; s.zStosu = false; s.ost = `${N}: odrzuca ${karta(x.d)}`; s.zn[1 - p] = s.zn[1 - p].filter(k => k !== x.d); s.oferta = [1 - p]; s.odkrywa = 1 - p; s.tura = 1 - p; s.faza = 'oferta'; s.pauza++; return; }
    if (x === 'pas') { s.oferta.shift(); if (!s.oferta.length) return martwa(s); s.tura = s.oferta[0]; return; }
    if (x === 'wcisnij') { s.ost = `${N}: wciska ${karta(s.srodek)}`; s.tura = 1 - p; s.faza = 'wcisniety'; return; }
    const c = s.srodek; if (x.m) { x.m.forEach(wez); s.stol[p].push([...x.m, c]); s.ost = `${N}: wykłada ${[...x.m, c].map(karta).join(' ')}`; } else { s.stol[p][x.u].push(c); s.ost = `${N}: dokłada ${karta(c)}`; }
    s.zn[1 - p] = s.zn[1 - p].filter(k => !(x.m || []).includes(k)); s.srodek = null;
    if (wylozone(s, p) >= CEL) { s.koniec = true; s.wygral = p; return; }
    if (!h.length) { martwa1(s, p); return; }
    s.faza = 'odrzuc'; s.tura = p;
  },
  wynik(s) { let w = s.wygral, a = wylozone(s, 0), b = wylozone(s, 1); if (w < 0 && a !== b) w = a > b ? 0 : 1; return { punkty: w < 0 ? [0, 0] : [w ? -1 : 1, w ? 1 : -1], opis: `<strong>${w < 0 ? 'Remis' : w ? 'Wygrywa bot' : 'Wygrywasz'}</strong>${s.wygral < 0 ? ` (stos się skończył; wyłożone ${a} : ${b})` : ''}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] === 0 ? null : m.punkty[0] > 0, tekst: m.punkty[0] > 0 ? 'Wygrana' : m.punkty[0] < 0 ? 'Przegrana' : 'Remis' } : null,
  losuj(s, kto, l) { const d = kopia(s), q = 1 - kto, zn = s.zn[kto].filter(k => s.rece[q].includes(k)), nie = d.rece[q].filter(k => !zn.includes(k)); let pula = [...nie, ...d.stos]; if (s.faza === 'oddaj' && kto === 1 && s.oddane[0] !== null) pula.push(s.oddane[0]);
    tasuj(pula, l); if (s.faza === 'oddaj' && kto === 1 && s.oddane[0] !== null) d.oddane[0] = pula.pop(); d.rece[q] = [...zn, ...pula.slice(0, nie.length)]; d.stos = pula.slice(nie.length); return d; },
  ocena(s) { if (s.koniec) return G.wynik(s).punkty; const v = Math.tanh((wylozone(s, 0) - wylozone(s, 1)) * .3 - (luzne(s.rece[0]) - luzne(s.rece[1])) * .1); return [v, -v]; },
  horyzont: 30,
  szybki(s, L, l) {
    if (s.faza === 'oddaj' || s.faza === 'odrzuc') { const h = s.rece[s.tura]; let b = L[0], bv = Infinity; for (const x of L) { const v = luzne(h.filter(k => k !== x.d)) + (s.stol[1 - s.tura].some(u => pas(u, x.d)) ? 2 : 0) + l() * .5; if (v < bv) { bv = v; b = x; } } return b; }
    if (s.faza === 'wcisniety') return L[0];
    const m = L.filter(x => typeof x === 'object').sort((a, b) => (b.m ? b.m.length : 0) - (a.m ? a.m.length : 0)); if (m.length && l() < .9) return m[0];
    return L.includes('wcisnij') && l() < .3 ? 'wcisnij' : 'pas';
  },
  tokeny: (s, x) => typeof x === 'string' ? null : x.d !== undefined ? ['k' + x.d] : x.m ? ['srodek', ...x.m.map(k => 'k' + k)] : ['srodek', 'u' + x.u],
  opis: (s, x) => s.faza === 'oddaj' ? '' : x === 'pas' ? `pas na ${karta(s.srodek)}` : x === 'wcisnij' ? `wciśnięta ${karta(s.srodek)}` : x.d !== undefined ? `odrzucona ${karta(x.d)}` : x.m ? `wyłożone ${[...x.m, s.srodek].map(karta).join(' ')}` : `dołożona ${karta(s.srodek)}`, jawny: s => s.faza !== 'oddaj',
  zdarzenia: s => s.zam ? [`wymiana: od ciebie ${karta(s.zam[0])}, od bota ${karta(s.zam[1])}`] : [],
  etykieta: (s, x) => x === 'pas' ? 'Nie biorę' : x === 'wcisnij' ? `Wciśnij ${karta(s.srodek)} botowi` : x.d !== undefined ? (s.faza === 'oddaj' ? `Oddaj ${karta(x.d)}` : `Odrzuć ${karta(x.d)}`) : x.m ? `Wyłóż ${[...x.m, s.srodek].map(karta).join(' ')}` : `Dołóż ${karta(s.srodek)}`,
  potwierdz: (s, x) => G.etykieta(s, x), bezDziennika: true, etap: s => s.faza,
  widok(s, ja, U) {
    const moj = U.gram, op = 1 - ja, uk = (p) => s.stol[p].length ? s.stol[p].map((u, j) => `<div class="kolor uklad">${u.map(k => `<span class="karta mala">${karta(k)}</span>`).join('')}${moj && p === ja && s.srodek !== null ? U.cel('u' + j, '+', 'mala') : ''}</div>`).join('') : '<span class="opis">nic</span>';
    const sr = `<div class="karty">${s.srodek !== null ? (moj && s.faza === 'oferta' ? U.cel('srodek', karta(s.srodek), 'karta') : `<span class="duza">${karta(s.srodek)}</span>`) : ''}<span class="opis">stos ${s.stos.length}</span></div>`;
    const znane = s.zn[ja].filter(k => s.rece[op].includes(k));
    return { info: [`wyłożone <b>${wylozone(s, ja)}</b> z ${CEL}`, `bot ${wylozone(s, op)}`], gracze: { [op]: { info: `${s.rece[op].length} kart${znane.length ? ' · ma ' + znane.map(karta).join(' ') : ''}`, karty: `<div class="karty">${uk(op)}</div>${s.koniec ? U.tekst(s.rece[op]) : ''}` } },
      srodek: sr, reka: `<div class="opis">twoje układy</div><div class="karty">${uk(ja)}</div>${s.koniec ? U.tekst(s.rece[ja]) : U.reka(s.rece[ja])}`,
      pytanie: !moj ? '' : s.faza === 'oddaj' ? 'Oddaj botowi jedną zbędną kartę.' : s.faza === 'odrzuc' ? 'Odrzuć kartę (bot może ją wziąć).' : s.faza === 'wcisniety' ? `Bot wcisnął ci ${karta(s.srodek)}: dołóż do układu (+).` : `Środkowa ${karta(s.srodek)}: kliknij ją i karty z ręki do układu albo + przy swoim układzie; albo nie bierz.` };
  },
  uklady: () => [...REMIK(AS_NISKO), ['Talia 40', '6♥ 7♥ J♥', 'bez 8, 9, 10: po 7 od razu walet']],
  wyjasnij: () => ['Talia 40: A 2 3 4 5 6 7 W D K w kolorze, 7 sąsiaduje z W.', 'Środkowej karty nie bierze się na rękę: od razu wykładasz z nią układ (albo dokładasz do swojego) i odrzucasz kartę z ręki. Odrzuconą może wziąć przeciwnik. Nikt nie chce: odpada, następny odkrywa nową.', 'Wciśnięcie: jeśli środkowa pasuje do wyłożonego układu przeciwnika, możesz mu ją narzucić: dokłada i odrzuca.', 'Wygrywa, kto wyłoży 10 kart. Stos się skończył: wygrywa, kto wyłożył więcej.'],
  karty: s => [...s.rece.flat(), ...s.stos, ...s.stol.flat(2), ...s.odrz, ...(s.srodek !== null ? [s.srodek] : []), ...s.oddane.filter((x, p) => x !== null && s.faza === 'oddaj')], talia: TALIA,
};
function martwa1(s, p) { s.ost += ' (bez kart na ręce)'; s.odkrywa = 1 - p; s.tura = 1 - p; if (!s.stos.length) { s.koniec = true; return; } odkryj(s); }
export default G;
