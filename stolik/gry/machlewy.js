// Machiavelli z lewami: kto weźmie lewę, ten kartami z lewy i z ręki przebudowuje stół; pozostali tylko dokładają. Zasady: gry/wybrane/mix-machiavelli-lewy.txt (przebudowa: uk-machiavelli.txt).
import { S, R, K, karta, karty, usun, bez, ZNAK, kolor, ile_, DRUGA } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js'; import { uloz, najwiecej } from './machiavelli.js';
const T52 = [0, 1, 2, 3].flatMap(c => Array.from({ length: 13 }, (_, i) => K(c, i + 2))), kart = n => ile_(n, 'karta', 'karty', 'kart');
// układ z aplikacji: grupa (ta sama ranga) albo ciąg w kolorze; czy karta k go przedłuża bez przebudowy
function pasuje(m, k) {
  if (m.every(x => R(x) === R(m[0])) && m.length >= 3 && !(m.length === 3 && new Set(m.map(S)).size === 1)) return m.length < 4 && R(k) === R(m[0]) && !m.some(x => S(x) === S(k));
  if (S(k) !== S(m[0])) return false; const niski = m.some(x => R(x) === 2), v = x => R(x) === 14 && niski ? 1 : R(x), w = m.map(v), lo = Math.min(...w), hi = Math.max(...w), r = R(k);
  return r === hi + 1 || r === lo - 1 || (r === 14 && lo === 2 && !m.some(x => R(x) === 14));
}
export function dokladka(uk, t) { const u = uk.map(x => x.slice()), reszta = t.slice(); let zm = true; while (zm && reszta.length) { zm = false; for (const k of reszta.slice()) for (const m of u) if (pasuje(m, k)) { m.push(k); usun(reszta, k); zm = true; break; } } return reszta.length ? null : u; }
const silna = (s, k) => (S(k) === s.atu ? 20 : 0) + R(k);
function bierze(s, lewa) { let w = lewa[0]; for (const x of lewa.slice(1)) { const a = S(x.k) === s.atu, b = S(w.k) === s.atu; if (a && !b || (S(x.k) === S(w.k) && R(x.k) > R(w.k))) w = x; } return w; }
function wygrana(s, p) { if (!s.rece[p].length) { s.koniec = true; s.kto = p; return true; } return false; }
function poLewie(s) { const w = bierze(s, s.lewa).p; s.ostLewa = { lewa: s.lewa, w }; s.lewaKarty = s.lewa.map(x => x.k); s.lewa = []; s.pauza++; if (s.talia.length) s.rece[w].push(s.talia.pop()); s.faza = 'mach'; s.tura = w; s.prowadzi = w; s.zazn = []; }
function dalejDok(s) { if (!s.kolejka.length) { s.faza = 'lewa'; s.tura = s.prowadzi; s.zazn = []; return; } s.tura = s.kolejka.shift(); s.faza = 'dok'; s.dolozyl = false; s.zazn = []; }
const G = {
  id: 'machlewy', nazwa: 'Machiavelli z lewami', krotko: 'Lewa daje turę z przebudową stołu; pozostali tylko dokładają', plik: 'wybrane/mix-machiavelli-lewy.txt',
  wersja: 'z botami, 2-4 osoby (2 osoby: jedna talia, 3-4: dwie). Przebudowę liczy aplikacja: zaznaczasz karty (z ręki i z lewy), a ona sprawdza, czy stół da się ułożyć. Atu (wierzch stosu) leży obok i nie wraca do gry.',
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['2', '2 osoby'], ['3', '3 osoby'], ['4', '4 osoby']] }, { id: 'atu', nazwa: 'Atu', lista: [['tak', 'losowe atu'], ['nie', 'bez atu']] }],
  mecz: (o, l) => ({ n: +o.osob, start: Math.floor(l() * +o.osob) }), nazwy: m => m.n === 2 ? ['Ty', 'Bot'] : m.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : ['Ty', 'Lewy', 'Górny', 'Prawy'],
  rozdaj(m, l) { const t = tasuj(m.n === 2 ? T52.slice() : [...T52, ...T52.map(k => k + DRUGA)], l), rece = Array.from({ length: m.n }, () => t.splice(0, 8)), atuK = m.o.atu === 'tak' ? t.pop() : null;
    return { n: m.n, rece, talia: t, atuK, atu: atuK === null ? -1 : S(atuK), stol: [], uklady: [], lewa: [], lewaKarty: [], ostLewa: null, faza: 'lewa', kolejka: [], zazn: [], dolozyl: false, odrz: 0, ost: null, prowadzi: (m.start + m.nr) % m.n, tura: (m.start + m.nr) % m.n, pauza: 0, koniec: false, kto: null }; },
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura, r = s.rece[p];
    if (s.faza === 'lewa') { if (!s.lewa.length) return r.slice(); const c = S(s.lewa[0].k), f = r.filter(k => S(k) === c); return f.length ? f : r.slice(); }
    const moje = s.faza === 'mach' ? [...r, ...s.lewaKarty] : r, L = [...moje.filter(k => !s.zazn.includes(k)), ...s.zazn].filter((k, i, a) => a.indexOf(k) === i).map(k => ({ t: k }));
    if (s.zazn.length) { if (s.faza === 'mach' ? uloz([...s.stol, ...s.zazn]) : dokladka(s.uklady, s.zazn)) L.push(s.faza === 'mach' ? 'wyłóż' : 'dołóż'); L.push('odznacz'); }
    L.push('koniec'); return L;
  },
  // wszystkie boty: proste reguły (drzewo z przebudową w każdej próbie byłoby za wolne)
  automat(s) {
    if (s.koniec) return null; const p = s.tura, r = s.rece[p];
    if (s.faza === 'lewa') { const L = G.ruchy(s), nisko = t => t.reduce((a, b) => silna(s, b) < silna(s, a) ? b : a); if (!s.lewa.length) { const bez = L.filter(k => S(k) !== s.atu); return nisko(bez.length ? bez : L); }
      const ost = s.lewa.length === s.n - 1, bije = L.filter(k => bierze(s, [...s.lewa, { p, k }]).p === p); return bije.length && (ost || s.lewa.length * 2 >= s.n) ? nisko(bije) : nisko(L); }
    if (s.zazn.length) return 'odznacz';
    if (s.faza === 'mach') { const w = najwiecej(s.stol, [...s.lewaKarty, ...r]); return w.length && w.some(k => r.includes(k)) ? { lay: w } : 'koniec'; }
    const t = []; let u = s.uklady; for (let zm = true; zm;) { zm = false; for (const k of bez(r, t)) { const x = dokladka(u, [k]); if (x) { t.push(k); u = x; zm = true; break; } } } return t.length ? { dok: t } : 'koniec';
  },
  rada(s) { if (s.faza === 'lewa') return G.automat(s); const z = s.zazn; s.zazn = []; const a = G.automat(s); s.zazn = z; if (!z.length) return a; const w = typeof a === 'object' ? a.lay || a.dok : [], brak = bez(w, z);
    if (bez(z, w).length) return 'odznacz'; if (!brak.length) return s.faza === 'mach' ? 'wyłóż' : 'dołóż'; return { t: brak[0] }; },
  graj(s, r) {
    const p = s.tura;
    if (s.faza === 'lewa') { usun(s.rece[p], r); s.lewa.push({ p, k: r }); s.ost = null; if (wygrana(s, p)) return; if (s.lewa.length === s.n) return poLewie(s); s.tura = (p + 1) % s.n; return; }
    if (typeof r === 'object' && r.t !== undefined) { const i = s.zazn.indexOf(r.t); if (i >= 0) s.zazn.splice(i, 1); else s.zazn.push(r.t); return; }
    if (r === 'odznacz') { s.zazn = []; return; }
    if (r === 'wyłóż' || r.lay) { const t = r.lay || s.zazn; for (const k of t) usun(s.rece[p].includes(k) ? s.rece[p] : s.lewaKarty, k); s.stol.push(...t); s.uklady = uloz(s.stol); s.ost = { p, k: t.slice() }; s.zazn = []; wygrana(s, p); return; }
    if (r === 'dołóż' || r.dok) { const t = r.dok || s.zazn; s.uklady = dokladka(s.uklady, t); for (const k of t) usun(s.rece[p], k); s.stol.push(...t); s.ost = { p, k: t.slice(), dok: true }; s.zazn = []; s.dolozyl = true; wygrana(s, p); return; }
    // koniec
    if (s.faza === 'mach') { s.odrz += s.lewaKarty.length; s.lewaKarty = []; s.kolejka = Array.from({ length: s.n - 1 }, (_, i) => (p + 1 + i) % s.n); return dalejDok(s); }
    if (!s.dolozyl && s.talia.length) { s.rece[p].push(s.talia.pop()); s.ost = { p, dobral: true }; } dalejDok(s);
  },
  wynik(s) { const N = G.nazwy(s); return { punkty: s.rece.map((_, p) => p === s.kto ? 1 : 0), opis: `<strong>${N[s.kto]}: pusta ręka</strong><br>na rękach ${N.map((x, p) => `${x} ${s.rece[p].length}`).join(', ')}` }; },
  koniecMeczu(m) { if (!m.nr) return null; const w = m.punkty[0] > 0; return { wygrana: w, tekst: w ? 'Wygrana' : 'Przegrana' }; },
  losuj(s, kto, l) { const d = kopia(s), pula = tasuj([...s.talia, ...s.rece.flatMap((r, p) => p === kto ? [] : r)], l); for (let p = 0; p < s.n; p++) if (p !== kto) d.rece[p] = pula.splice(0, s.rece[p].length); d.talia = pula; d.zazn = s.tura === kto ? s.zazn.slice() : []; return d; },
  tokeny: (s, r) => typeof r === 'number' ? ['k' + r] : r.t !== undefined ? ['k' + r.t] : r.lay ? r.lay.map(k => 'k' + k) : r.dok ? r.dok.map(k => 'k' + k) : null,
  bezTestuSily: true, bezPunktow: true, bezOcen: true, bezDziennika: true, etap: s => s.faza + (s.zazn.length ? '-zazn' : ''),
  opis: (s, r) => typeof r === 'number' ? null : r === 'wyłóż' || r.lay ? `wyłożone ${karty(r.lay || s.zazn)}` : r === 'dołóż' || r.dok ? `dołożone ${karty(r.dok || s.zazn)}` : r === 'koniec' && s.faza === 'dok' && !s.dolozyl && s.talia.length ? 'dobrana karta' : '', cichy: (s, r) => r === 'odznacz' || r.t !== undefined, jawny: (s, r) => typeof r === 'number',
  zdarzenia: (s, r) => typeof r === 'number' && !s.lewa.length && s.ostLewa ? [`lewę bierze ${G.nazwy(s)[s.ostLewa.w]}`] : [],
  etykieta: (s, r) => typeof r === 'number' ? karta(r) : r === 'wyłóż' ? `Wyłóż zaznaczone (${s.zazn.length})` : r === 'dołóż' ? `Dołóż zaznaczone (${s.zazn.length})` : r === 'koniec' ? (s.faza === 'dok' && !s.dolozyl && s.talia.length ? 'Dobierz i koniec' : 'Koniec') : r === 'odznacz' ? 'Odznacz wszystkie' : r.lay ? `wyłóż ${karty(r.lay)}` : r.dok ? `dołóż ${karty(r.dok)}` : karta(r.t),
  wyjasnij: s => ['Lewa: każdy po karcie, do koloru wyjścia (bez niego dowolna). Bierze najwyższe atu, bez atu najwyższa w kolorze wyjścia.', 'Kto weźmie lewę: dobiera kartę i ma pełną turę Machiavelli: kartami z lewy i z ręki może przebudować cały stół. Karty lewy, których nie użyje, odpadają.', 'Pozostali po kolei tylko dokładają z ręki do istniejących układów (bez przebudowy); kto nic nie dołoży, dobiera kartę.', 'Układy: 3-4 karty tej samej rangi w różnych kolorach albo co najmniej 3 kolejne w jednym kolorze (as nisko albo wysoko). Wygrywa pusta ręka.'],
  widok(s, ja, U, m) {
    const N = G.nazwy(m || s), g = {}; for (let p = 0; p < s.n; p++) if (p !== ja) g[p] = { info: kart(s.rece[p].length) + (s.koniec && s.rece[p].length ? `: ${karty(s.rece[p])}` : '') };
    const uk = s.uklady.map(u => `<span class="uklad">${u.map(k => karta(k)).join('')}</span>`).join('');
    const lewa = s.lewa.length ? `<div class="wynik">lewa: ${s.lewa.map(x => `${x.p === ja ? 'Ty' : N[x.p]} ${karta(x.k)}`).join(', ')}</div>` : s.lewaKarty.length && !(s.faza === 'mach' && s.tura === ja) ? `<div class="wynik">karty lewy: ${karty(s.lewaKarty)}</div>` : '';
    const zLewy = s.faza === 'mach' && s.tura === ja && s.lewaKarty.length ? `<div class="karty">${s.lewaKarty.map(k => U.kz(k, s.zazn.includes(k) ? 'zazn wyb' : '')).join('')}</div>` : '';
    const reka = s.rece[ja].slice().sort((a, b) => S(a) - S(b) || R(a) - R(b)).map(k => U.kz(k, s.zazn.includes(k) ? 'zazn wyb' : '')).join('');
    const pyt = s.koniec || s.tura !== ja ? '' : s.faza === 'lewa' ? (s.lewa.length ? 'Dołóż kartę do lewy.' : 'Wychodzisz.') : s.faza === 'mach' ? 'Wziąłeś lewę: zaznacz karty (z lewy i z ręki) i przebuduj stół, potem Koniec.' : 'Dokładasz do układów (bez przebudowy) albo dobierasz.';
    return { info: [`talia ${s.talia.length}`, s.atu >= 0 ? `atu ${kolor(s.atu)} (${karta(s.atuK)})` : 'bez atu'], gracze: g, srodek: `${lewa}${zLewy}<div class="stolik">${uk || '<span class="opis">stół pusty</span>'}</div>`, reka: `<div class="karty">${reka}</div>`, pytanie: pyt };
  },
};
export default G;
