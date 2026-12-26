// Kamienice: jawna licytacja (kto pierwszy pasuje, bierze ruderę), potem sprzedaż naraz. Zasady: gry/wybrane/inne-kamienice.txt, symulator sim/kamienice.js.
import { S, R, talia, usun, ZNAK, ranga, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const RUND = { 2: 10, 3: 9, 4: 8, 5: 7 }, wart = k => R(k) * 4 + S(k), nazwa = k => ranga(R(k)) + ZNAK[S(k)];
const aktywni = s => s.w.reduce((a, x, i) => x ? a.concat(i) : a, []), zwrot = (s, p) => s.pas === '0' ? s.stawka[p] : s.pas === 'x' ? 0 : Math.max(0, s.stawka[p] - 1), ka = k => `<span class="k${S(k)}">${nazwa(k)}</span>`, nast = (s, p) => { let q = (p + 1) % s.n; while (!s.w[q]) q = (q + 1) % s.n; return q; };
function nowaRunda(s, p0) { s.odkryte = s.talia.splice(0, s.n).sort((a, b) => wart(a) - wart(b)); s.stawka = Array(s.n).fill(0); s.w = Array(s.n).fill(true); s.tura = p0; s.runda++; }
function sprzedaj(s) { const t = s.wybor.map((k, p) => [k, p]).sort((a, b) => wart(b[0]) - wart(a[0])); s.ostSprz = t.map(([k, p], i) => ({ p, k, z: s.n - 1 - i })); for (const x of s.ostSprz) { s.zap[x.p] += x.z; usun(s.domy[x.p], x.k); } s.wybor = Array(s.n).fill(null); s.runda++; s.pauza++; s.ost = { sprz: s.ostSprz, nr: s.runda }; if (!s.domy[0].length) s.koniec = true; s.tura = 0; }
const G = {
  id: 'kamienice', nazwa: 'Kamienice', krotko: 'Licytacja jawna, potem sprzedaż naraz: najładniejsza kamienica bierze najwięcej (w stronę For Sale)', plik: 'wybrane/inne-kamienice.txt',
  wersja: 'z botami, 2-5 osób. Zapałki liczy aplikacja. Remis rozstrzyga wyższa kamienica w ostatniej sprzedaży.',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['4', '4 osoby'], ['3', '3 osoby'], ['5', '5 osób'], ['2', '2 osoby']] }, { id: 'pas', nazwa: 'Przy pasie', lista: [['1', 'stawka wraca bez jednej zapałki'], ['0', 'łagodniej: wraca cała'], ['x', 'ostrzej: przepada']] }, { id: 'limit', nazwa: 'Po kupnie zostaje', lista: [['6', 'najwyżej 6 zapałek, nadwyżka do banku'], ['0', 'wszystko, bez limitu']] }],
  mecz: (o, l) => ({ n: +o.osob, start: Math.floor(l() * +o.osob) }),
  rozdaj(m, l) { const n = m.n, s = { n, pas: m.o.pas, limit: +m.o.limit || 0, talia: tasuj(talia(2, 14), l).slice(0, n * RUND[n]), zap: Array(n).fill(n === 5 ? 10 : 12), domy: Array.from({ length: n }, () => []), faza: 'kupno', runda: 0, rund: RUND[n], odkryte: [], stawka: [], w: [], wybor: Array(n).fill(null), ost: null, ostSprz: null, pauza: 0, koniec: false, tura: 0 }; nowaRunda(s, m.start); return s; },
  ruchy(s) { const p = s.tura; if (s.faza === 'sprzedaz') return s.domy[p].slice(); const mx = Math.max(...s.stawka), L = ['pas']; for (let x = mx + 1; x <= s.zap[p] + s.stawka[p]; x++) L.push('b' + x); return L; },
  graj(s, r) {
    const p = s.tura;
    if (s.faza === 'sprzedaz') { s.wybor[p] = r; if (p < s.n - 1) { s.tura = p + 1; return; } return sprzedaj(s); }
    if (r === 'pas') { s.zap[p] += zwrot(s, p); s.stawka[p] = 0; s.w[p] = false; const k = s.odkryte.shift(); s.domy[p].push(k); s.ost = { p, pas: true, k };
      const a = aktywni(s); if (a.length === 1) { const w = a[0], k2 = s.odkryte.shift(); s.domy[w].push(k2); s.ost.wygr = { p: w, k: k2, za: s.stawka[w], nr: s.runda }; s.stawka[w] = 0; s.pauza++; if (s.runda >= s.rund) { s.faza = 'sprzedaz'; if (s.limit) s.ost.oddane = s.zap.map((z, q) => { const x = Math.max(0, z - s.limit); s.zap[q] -= x; return x; }); s.runda = 0; s.tura = 0; s.odkryte = []; return; } return nowaRunda(s, w); } s.tura = nast(s, p); return; }
    const x = +r.slice(1); s.zap[p] -= x - s.stawka[p]; s.stawka[p] = x; s.ost = { p, x }; s.tura = nast(s, p);
  },
  zamknij(m, s) { m.ostatnia = s.ostSprz ? s.ostSprz.map(x => [x.p, wart(x.k)]) : []; },
  wynik(s) { const N = G.nazwy(s); return { punkty: s.zap.slice(), opis: `<strong>Zapałki: ${s.zap.map((z, p) => `${N[p]} ${z}`).join(', ')}</strong>` }; },
  koniecMeczu(m) { if (!m.nr) return null; const p = m.punkty, naj = Math.max(...p), kto = p.map((x, i) => x === naj ? i : -1).filter(i => i >= 0); let w = kto[0]; if (kto.length > 1) { const v = Object.fromEntries(m.ostatnia || []); w = kto.reduce((a, b) => (v[b] || 0) > (v[a] || 0) ? b : a); } return { wygrana: w === 0, tekst: `${w === 0 ? 'Wygrałeś' : 'Przegrałeś'}: ${p.join(' : ')}${kto.length > 1 ? ' (remis rozstrzyga ostatnia sprzedaż)' : ''}` }; },
  nazwy: m => ({ 2: ['Ty', 'Bot'], 3: ['Ty', 'Lewy', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'], 5: ['Ty', 'Lewy', 'Górny 1', 'Górny 2', 'Prawy'] })[m.n],
  losuj(s, kto, l) { const d = kopia(s); if (s.faza === 'kupno') { const zuzyte = new Set([...s.odkryte, ...s.domy.flat()]); d.talia = tasuj(talia(2, 14).filter(k => !zuzyte.has(k)), l).slice(0, s.talia.length); } else for (let p = 0; p < s.n; p++) if (p !== kto && s.wybor[p] !== null) d.wybor[p] = G.szybki({ ...d, tura: p }, d.domy[p], l); return d; },
  sam: s => s.faza === 'sprzedaz' && s.domy[s.tura].length === 1,
  naraz: s => s.faza === 'sprzedaz', miesza: s => s.faza === 'sprzedaz',
  szybki(s, L, l) { // jak mocny gracz z symulatora: licytuje do różnicy wartości kamienic, sprzedaje wg szans na miejsce i kosztu zużycia karty
    const p = s.tura, n = s.n, ev = k => (n - 1) * (wart(k) - 8) / 51;
    if (s.faza === 'sprzedaz') { const h = s.domy[p], zost = h.length; let b = L[0], bv = -1e9; for (const c of L) { let rank = 0; for (let q = 0; q < n; q++) if (q !== p && s.domy[q].length) rank += s.domy[q].filter(x => wart(x) > wart(c)).length / s.domy[q].length; const fut = zost > 1 ? (n - 1) * h.filter(x => wart(x) < wart(c)).length / Math.max(1, zost - 1) * .5 : 0, v = (n - 1 - rank) - .6 * fut + l() * .3; if (v > bv) { bv = v; b = c; } } return b; }
    const mx = Math.max(...s.stawka), nb = mx + 1, diff = ev(s.odkryte.at(-1)) - ev(s.odkryte[0]), akt = s.w.filter(x => x).length, marg = .5 + (l() - .5) * .6 + (s.limit ? .5 * Math.max(0, s.zap[p] + s.stawka[p] - s.limit) / (s.rund - s.runda + 1) : 0); // nadwyżka ponad limit przepadnie, więc bot ją wydaje
    return L.includes('b' + nb) && nb - (s.stawka[p] ? 1 : 0) <= diff + marg && (akt > 2 || nb <= diff + marg) ? 'b' + nb : 'pas';
  },
  rada: s => s.faza === 'kupno' ? G.szybki(s, G.ruchy(s), () => .5) : null, // licytacja: drzewo przegrywa z prostą regułą (horyzont 8 rund), więc reguła z symulatora
  kandydaci: (s, L) => s.faza === 'kupno' ? L.slice(0, 6) : L,
  tokeny: () => null, etap: s => s.faza, bezDziennika: true, jednostka: 'zapałki', testM: 60, bezPunktow: true,
  etykieta: (s, r) => typeof r === 'number' ? nazwa(r) : r === 'pas' ? `Pas (biorę ${nazwa(s.odkryte[0])}${s.stawka[s.tura] ? `, wraca ${zwrot(s, s.tura)} z ${s.stawka[s.tura]}` : ''})` : `Podbijam do ${r.slice(1)}${s.stawka[s.tura] ? ` (dokładam ${r.slice(1) - s.stawka[s.tura]})` : ''}`,
  opis(s, r) { const p = s.tura, st = s.stawka[p]; return typeof r === 'number' ? '' : r === 'pas' ? `pas, kamienica ${ka(s.odkryte[0])}${st ? ` (ze stawki ${st} wraca ${zwrot(s, p)})` : ''}` : `podbicie do ${r.slice(1)}`; },
  // koniec rundy kupna (kto wziął najwyższą, za ile, kto zaczyna następną) i wynik sprzedaży: tylko tu, nie w środku stołu
  zdarzenia(s, r, przed) {
    const o = s.ost, N = G.nazwy(s); if (!o || o === przed) return [];
    if (o.wygr) { const { p, k, za, nr } = o.wygr, odd = (o.oddane || []).map((x, q) => x ? `${N[q]} ${x}` : '').filter(Boolean).join(', '); return [`<b>Rundę ${nr} ${p ? `wygrywa ${N[p]}` : 'wygrywasz ty'}</b>: najwyższa ${ka(k)} ${za ? `za ${za}` : 'za darmo'}${s.faza === 'kupno' ? ` i ${p ? 'zaczyna' : 'zaczynasz'} rundę ${s.runda}` : `. Koniec kupna${odd ? `, nadwyżka ponad ${s.limit} do banku: ${odd}` : ''}. Teraz sprzedaż`}`]; }
    return o.sprz ? [`<b>Sprzedaż ${o.nr}</b>: ${o.sprz.map(x => `${N[x.p]} ${ka(x.k)} +${x.z}`).join(', ')}`] : [];
  },
  potwierdz: (s, r) => `Wystaw ${nazwa(r)}`,
  wyjasnij: s => ['Starszeństwo: ranga (2 najniższa, A najwyższa), przy tej samej randze ♣ < ♦ < ♥ < ♠.', 'Kupno: podbijasz (stawka wyższa od najwyższej na stole, dokładasz różnicę) albo pasujesz: bierzesz najniższą odkrytą kamienicę i wycofujesz się. ' + (s.pas === '0' ? 'Stawka wraca cała.' : s.pas === 'x' ? 'Stawka przepada.' : 'Stawka wraca bez jednej zapałki.') + ' Kto zostanie ostatni, wygrywa rundę: bierze najwyższą, płaci całą stawkę i zaczyna następną rundę.', ...(s.limit ? [`Po ostatniej rundzie kupna zostaje ci najwyżej ${s.limit} zapałek, nadwyżka idzie do banku.`] : []), `Sprzedaż: każdy kładzie zakrytą kamienicę, odkrywacie naraz. Najwyższa dostaje ${s.n - 1} zapałek, następna o jedną mniej, najniższa nic.`, 'Wygrywa, kto ma najwięcej zapałek.'],
  widok(s, ja, U, m) {
    const g = {}; for (let p = 0; p < s.n; p++) g[p] = { info: `zapałki ${s.zap[p]}${s.faza === 'kupno' ? (s.w[p] ? (s.stawka[p] ? ` · stawka <b>${s.stawka[p]}</b>` : '') : ' · pas') : (s.wybor[p] !== null ? ' · wystawił' : '')}<br>${s.domy[p].slice().sort((a, b) => wart(a) - wart(b)).map(ka).join(' ') || '—'}` };
    const sr = s.faza === 'kupno' ? `<div class="wynik">runda ${s.runda}/${s.rund}: <b>${s.odkryte.map(ka).join(' ')}</b></div>` : `<div class="wynik">sprzedaż ${Math.min(s.runda + 1, s.rund)}/${s.rund}</div>`;
    const reka = s.faza === 'sprzedaz' && !s.koniec ? `<div class="karty">${s.domy[ja].slice().sort((a, b) => wart(a) - wart(b)).map(k => U.cel('k' + k, nazwa(k), `karta k${S(k)}`)).join('')}</div>` : '';
    const pyt = s.koniec || s.tura !== ja ? '' : s.faza === 'kupno' ? `Najwyższa stawka ${Math.max(...s.stawka)}${s.stawka[ja] ? `, twoja ${s.stawka[ja]}` : ''}. Podbijasz czy pasujesz?` : 'Wybierz kamienicę na sprzedaż.';
    return { info: [`twoje zapałki ${s.zap[ja]}`], gracze: g, srodek: sr, reka, pytanie: pyt };
  },
};
export default G;
