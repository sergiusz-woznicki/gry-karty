// Zaciąg: budowanie talii; liczba to siła, kolor to rodzaj: ♦ złoto, ♠ obrażenia, ♥ leczenie, ♣ palisada. Zasady: gry/wybrane/inne-zaciag.txt, symulator sim/zaciag.js.
import { S, R, K, usun, ZNAK, ranga, ile_, DRUGA } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const koszt = k => R(k) > 10 ? 6 : R(k), nazwa = k => ranga(R(k)) + ZNAK[S(k)], RODZ = ['palisada', 'złoto', 'leczenie', 'obrażenia'];
const losS = s => () => { s.ziarno = (s.ziarno * 1103515245 + 12345) % 2147483648; return s.ziarno / 2147483648; };
export function sila(t) { const P = [0, 0, 0, 0]; for (let c = 0; c < 4; c++) { const n = t.filter(k => S(k) === c && R(k) <= 10).map(R), f = t.some(k => S(k) === c && R(k) > 10); if (!n.length && !f) continue; P[c] = n.length ? (Math.max(...n) + n.length - 1) * (f ? 2 : 1) : 1; } return P; }
function dobierz(s, p, n) { const g = s.g[p]; for (let i = 0; i < n; i++) { if (!g.talia.length) { if (!g.zuz.length) return; g.talia = tasuj(g.zuz, losS(s)); g.zuz = []; } s.reka.push(g.talia.pop()); } }
function uzupelnij(s) { while (s.rynek.length < 5 && s.mtalia.length) s.rynek.push(s.mtalia.pop()); }
function poczatek(s) { const p = s.tura; s.reka = []; dobierz(s, p, s.pierwsza ? 4 : 5); s.pierwsza = false; const uz = [0, 0, 0, 0]; for (;;) { const c = [0, 1, 2, 3].find(c => !uz[c] && s.reka.filter(k => S(k) === c).length >= 2); if (c === undefined) break; uz[c] = 1; const przed = s.reka.length; dobierz(s, p, 1); if (s.reka.length === przed) break; } s.faza = 'zloto'; s.kupione = []; }
// palisada z ręki: najwyższa ♣ 3-10, i czy zastąpi obecną (tekst na ekran)
const palisada = s => { const k = (s.faza === 'zloto' ? s.reka : s.reka).filter(x => S(x) === 0 && R(x) <= 10 && R(x) >= 3).sort((a, b) => R(b) - R(a))[0], g = s.g[s.tura]; return k === undefined ? '— (brak ♣ 3-10)' : g.pal !== null && R(g.pal) >= R(k) && g.pal !== k ? `${nazwa(k)}, nie zastąpi ${nazwa(g.pal)}` : nazwa(k); };
const kolory = s => [0, 2, 3].filter(c => s.reka.some(k => S(k) === c));
function dzialaj(s, mask) {
  const p = s.tura, g = s.g[p], P = sila(s.reka); let zl = P[1]; s.dzial = { P: P.slice(), zloto: [] };
  for (const c of [0, 2, 3]) if (mask >> c & 1) { zl += s.reka.filter(k => S(k) === c).length; P[c] = 0; s.dzial.zloto.push(c); }
  s.zostaje = s.reka.slice();
  if (P[0]) { const k = s.reka.filter(x => S(x) === 0 && R(x) <= 10 && R(x) >= 3).sort((a, b) => R(b) - R(a))[0]; if (k !== undefined && (g.pal === null || R(g.pal) < R(k))) { if (g.pal !== null) g.zuz.push(g.pal); g.pal = k; usun(s.zostaje, k); } }
  if (s.koop) { s.zycie = Math.min(s.zycieMax, s.zycie + P[2]); if (P[3]) { s.wrog -= Math.max(0, P[3] - s.mur); s.mur = 0; } if (s.wrog <= 0) { s.koniec = true; s.wygrana = true; return; } }
  else { g.zycie = Math.min(s.zycieMax, g.zycie + P[2]); const q = s.g[1 - p]; let d = P[3]; if (q.pal !== null && d > 0) { d = Math.max(0, d - R(q.pal)); q.zuz.push(q.pal); q.pal = null; } q.zycie -= d; s.dzial.rana = d; if (q.zycie <= 0) { s.koniec = true; return; } }
  s.zloto = zl; s.faza = 'kupno';
}
function wrog(s) { // koop: po turze gracza wróg odkrywa kartę z talii rynku
  const p = s.tura, g = s.g[p]; s.wrogOst = [];
  for (let e = 0; e < 1; e++) { if (!s.mtalia.length) { s.koniec = true; s.wygrana = false; return; } const k = s.mtalia.pop(), v = Math.min(10, R(k)), c = S(k); s.wrogOst.push(k);
    if (c === 3) { let d = v; if (g.pal !== null) { d = Math.max(0, d - R(g.pal)); g.zuz.push(g.pal); g.pal = null; } s.zycie -= d; } else if (c === 2) s.wrog = Math.min(s.wrogMax, s.wrog + v); else if (c === 0) s.mur = Math.max(s.mur, v); else if (s.rynek.length) { s.rynek.sort((a, b) => koszt(b) - koszt(a)); s.rynek.shift(); uzupelnij(s); }
    if (s.zycie <= 0) { s.koniec = true; s.wygrana = false; return; } }
}
function koniecTury(s) {
  const p = s.tura, g = s.g[p]; g.zuz.push(...s.zostaje, ...s.kupione); s.reka = []; s.zostaje = []; s.pauza++;
  if (s.koop) { wrog(s); if (s.koniec) return; }
  else if (!s.mtalia.length && s.rynek.length < 5 && p !== s.start) { s.koniec = true; return; }
  s.tura = (p + 1) % s.n; s.tur++; if (s.tur > 400) { s.koniec = true; return; } poczatek(s);
}
const G = {
  id: 'zaciag', nazwa: 'Zaciąg', krotko: 'Budowanie talii: ♦ złoto, ♠ obrażenia, ♥ leczenie, ♣ palisada', plik: 'wybrane/inne-zaciag.txt',
  wersja: 'we dwoje z botem albo koop przeciw wrogowi (sam albo z botami). Siłę kolorów liczy aplikacja; ty decydujesz, które kolory idą w złoto, co kupujesz i co wyrzucasz.',
  opcje: [{ id: 'tryb', nazwa: 'Tryb', lista: [['2', 'we dwoje, życie 25'], ['2k', 'we dwoje krócej, życie 20'], ['k1', 'koop solo, wróg 80'], ['k2', 'koop z botem, wróg 60'], ['k3', 'koop z dwoma botami, wróg 40'], ['k1t', 'koop solo trudniej, wróg 100']] }],
  mecz: (o, l) => ({ n: o.tryb[0] === 'k' ? +o.tryb[1] : 2, start: o.tryb[0] === 'k' ? 0 : Math.floor(l() * 2) }), nazwy: m => m.n === 1 ? ['Ty'] : m.n === 2 ? ['Ty', 'Bot'] : ['Ty', 'Bot 1', 'Bot 2'],
  rozdaj(m, l) {
    const n = m.n, koop = m.o.tryb[0] === 'k', mk = []; for (const d of [0, DRUGA]) for (let c = 0; c < 4; c++) for (let r = 3; r <= 13; r++) mk.push(K(c, r) + d);
    const mt = [...tasuj(mk.filter(k => R(k) > 6), l), ...tasuj(mk.filter(k => R(k) <= 6), l)], wr = { k1: 80, k2: 60, k3: 40, k1t: 100 }[m.o.tryb] || 0, start = [K(0, 1), K(0, 2), K(1, 1), K(1, 2), K(2, 1), K(2, 2), K(3, 1), K(3, 2)];
    const s = { n, koop, zycieMax: koop ? 30 : m.o.tryb === '2k' ? 20 : 25, g: Array.from({ length: n }, (_, p) => ({ talia: tasuj(start.map(k => k + p * DRUGA), l), zuz: [], pal: null, zycie: 0 })), mtalia: mt, rynek: [], reka: [], zostaje: [], kupione: [], zloto: 0, dzial: null, faza: 'zloto', zycie: 30, wrog: wr, wrogMax: wr, mur: 0, wrogOst: null, ziarno: Math.floor(l() * 1e9), tura: m.start, start: m.start, pierwsza: !koop, tur: 0, pauza: 0, koniec: false, wygrana: null };
    for (const g of s.g) g.zycie = s.zycieMax; uzupelnij(s); poczatek(s); return s;
  },
  ruchy(s) {
    if (s.koniec) return []; const k = kolory(s);
    if (s.faza === 'zloto') { const L = []; for (let m = 0; m < 16; m++) if (!(m & 2) && [0, 2, 3].every(c => !(m >> c & 1) || k.includes(c))) L.push('z' + m); return L; }
    if (s.faza === 'kupno') return [...s.rynek.filter(x => koszt(x) <= s.zloto), 'koniec'];
    return [...s.zostaje.filter((x, i, a) => a.indexOf(x) === i), 'nie'];
  },
  graj(s, r) {
    if (s.faza === 'zloto') return dzialaj(s, +r.slice(1));
    if (s.faza === 'kupno') { if (r === 'koniec') { s.faza = 'wyrzuc'; return; } s.zloto -= koszt(r); usun(s.rynek, r); s.kupione.push(r); uzupelnij(s); return; }
    if (r !== 'nie') { usun(s.zostaje, r); s.wyrzucone = r; } koniecTury(s);
  },
  wynik(s) { if (s.koop) return { punkty: Array(s.n).fill(s.wygrana ? 1 : -1), opis: `<strong>${s.wygrana ? 'Wróg pokonany' : s.zycie <= 0 ? 'Wasze życie się skończyło' : 'Skończyła się talia rynku'}</strong>` }; const [a, b] = s.g.map(g => g.zycie); return { punkty: [a > b ? 1 : a < b ? -1 : 0, a < b ? 1 : a > b ? -1 : 0], opis: `<strong>Życie: ty ${a}, bot ${b}</strong>` }; },
  koniecMeczu: m => { if (!m.nr) return null; const p = m.punkty[0]; return { wygrana: p > 0 ? true : p < 0 ? false : null, tekst: p > 0 ? 'Wygrana' : p < 0 ? 'Przegrana' : 'Remis' }; },
  losuj(s, kto, l) { const d = kopia(s); for (const g of d.g) tasuj(g.talia, l); const a = d.mtalia.filter(k => R(k) > 6), b = d.mtalia.filter(k => R(k) <= 6); d.mtalia = [...tasuj(a, l), ...tasuj(b, l)]; d.ziarno = Math.floor(l() * 1e9); return d; },
  jawny: () => true, // ręka gracza w turze jest odkryta: każdy ruch widać
  opis(s, r) { // co ruch zrobił: dla złota cały skutek tury (obrażenia, leczenie, palisada)
    if (typeof r === 'number' || r === 'koniec' || r === 'nie') return G.etykieta(s, r);
    const d = kopia(s), p = s.tura; G.graj(d, r); const P = d.dzial.P, z = d.dzial.zloto, w = [G.etykieta(s, r).replace('Wszystko działa', 'nic w złoto')];
    if (P[3] && !z.includes(3)) w.push(s.koop ? `atak ${P[3]}${s.mur ? ` na mur ${s.mur}` : ''}` : `obrażenia ${d.dzial.rana}${d.dzial.rana < P[3] ? ` (palisada zatrzymała ${P[3] - d.dzial.rana})` : ''}`);
    if (P[2] && !z.includes(2)) w.push(`leczenie ${P[2]}`);
    if (d.g[p].pal !== s.g[p].pal) w.push(`palisada ${nazwa(d.g[p].pal)}`); w.push(`złoto ${d.zloto}`); return w.join(', ');
  },
  horyzont: 24,
  ocena(s) { const n = s.n; if (s.koop) { const v = s.koniec ? (s.wygrana ? 1 : -1) : Math.tanh((s.zycie / s.zycieMax - s.wrog / s.wrogMax) * 2 + .01 * s.mtalia.length) * .8; return Array(n).fill(v); } if (s.koniec) return G.wynik(s).punkty; const tal = g => [...g.talia, ...g.zuz].reduce((a, k) => a + Math.min(koszt(k), 6), 0) / 10, v = Math.tanh((s.g[0].zycie - s.g[1].zycie) / 10 + (tal(s.g[0]) - tal(s.g[1])) * .15) * .9; return [v, -v]; },
  szybki(s, L, l) {
    const p = s.tura, g = s.g[p];
    if (s.faza === 'zloto') { const P = sila(s.reka); let m = 0; for (const c of kolory(s)) { const n = s.reka.filter(k => S(k) === c).length, q = s.koop ? null : s.g[1 - p]; const uzyj = c === 0 ? P[0] >= 3 && (g.pal === null || R(g.pal) < P[0]) : c === 2 ? (s.koop ? s.zycieMax - s.zycie : s.zycieMax - g.zycie) >= P[2] * .7 && P[2] > n : s.koop ? P[3] > n || s.wrog <= P[3] : (q.pal === null || P[3] > R(q.pal)) && (P[3] > n + 1 || s.tur > 40 || q.zycie <= P[3]); if (!uzyj) m |= 1 << c; } return L.includes('z' + m) ? 'z' + m : L[0]; }
    if (s.faza === 'kupno') { const W = [2, 3, 2, 3]; let b = 'koniec', bv = 2; for (const x of L) if (x !== 'koniec') { const v = W[S(x)] * (R(x) > 10 ? 7 : R(x)) * (S(x) === 1 && s.tur > 48 ? .3 : 1) + l(); if (v > bv) { bv = v; b = x; } } return b; }
    const k = L.filter(x => x !== 'nie' && R(x) <= 2 && !(S(x) === 1 && s.tur < 28)).sort((a, b) => R(a) - R(b))[0]; return k !== undefined && g.talia.length + g.zuz.length + s.zostaje.length > 7 ? k : 'nie';
  },
  tokeny: (s, r) => typeof r === 'number' ? ['k' + r] : null, etap: s => s.faza, bezDziennika: true, jednostka: 'punkty', testM: 24, bezPunktow: true,
  etykieta(s, r) { if (typeof r === 'number') return s.faza === 'kupno' ? `Kup ${nazwa(r)} (${koszt(r)})` : `Wyrzuć ${nazwa(r)} na zawsze`; if (r === 'koniec') return 'Koniec zakupów'; if (r === 'nie') return 'Nic nie wyrzucam'; const m = +r.slice(1), z = [0, 2, 3].filter(c => m >> c & 1); return z.length ? `W złoto: ${z.map(c => ZNAK[c]).join(' ')}` : 'Wszystko działa'; },
  potwierdz: (s, r) => G.etykieta(s, r),
  wyjasnij: s => ['Ręka: 5 kart (+1 za każdy kolor, którego masz co najmniej dwie). Siła koloru: najwyższa liczba + 1 za każdą inną jego liczbę; figury podwajają raz; same figury: 1.', '♦ złoto na rynek (karta kosztuje swoją liczbę, figura 6). ♠ obrażenia. ♥ leczenie do początkowego życia.', '♣ palisada działa inaczej: nie liczy się siła koloru, tylko jedna karta. Twoja najwyższa ♣ (od 3 do 10) staje przed tobą jako palisada. Palisada jest jedna: nowa wchodzi tylko, gdy jest wyższa od tej, którą masz (stara idzie na zużyte). Zostaje między turami, aż ktoś cię zaatakuje: obrażenia maleją o jej liczbę, a ona idzie na zużyte.', 'Każdy kolor poza ♦ możesz w tej turze zamienić w złoto: każda jego karta to 1 złoto.', 'Po turze możesz jedną zagraną kartę wyrzucić na zawsze (np. słabe asy i dwójki).', s.koop ? 'Koop: po każdej turze wróg odkrywa kartę z talii rynku (figura 10): ♠ rani was (minus palisada), ♥ leczy wroga, ♣ mur (wyższy zostaje; atak burzy go, rani nadwyżka), ♦ zabiera najdroższą kartę z rynku. Przegrana: życie 0 albo koniec talii rynku.' : 'Koniec: życie 0 albo koniec talii rynku (dokończcie kolejkę; więcej życia wygrywa).'],
  widok(s, ja, U, m) {
    const ka = k => `<span class="k${S(k)}">${nazwa(k)}</span>`, gr = p => s.g[p], N = G.nazwy({ n: s.n }), P = sila(s.reka), moja = s.tura === ja && !s.koniec;
    const g = {}; for (let p = 0; p < s.n; p++) { const x = gr(p); g[p] = { info: `${s.koop ? '' : `życie <b>${x.zycie}</b> · `}palisada ${x.pal !== null ? ka(x.pal) : '—'} · talia ${x.talia.length}, zużyte ${x.zuz.length}` }; }
    const ryn = `<div class="karty">${s.rynek.map(k => U.cel('k' + k, `${nazwa(k)}<small>${koszt(k)}</small>`, `karta k${S(k)}`)).join('')}</div>`;
    const sil = s.reka.length ? `<div class="opis">${s.tura === ja ? 'twoja' : N[s.tura]} ręka: ${[3, 1, 2, 0].filter(c => s.reka.some(k => S(k) === c)).map(c => `${ZNAK[c]} ${RODZ[c]} ${c === 0 ? palisada(s) : P[c]}${s.dzial && s.dzial.zloto.includes(c) ? ' (w złoto)' : ''}`).join(', ')}${s.faza !== 'zloto' ? ` · złoto ${s.zloto}` : ''}</div>` : '';
    const reka = s.tura === ja ? `<div class="karty">${(s.faza === 'wyrzuc' ? s.zostaje : s.reka).slice().sort((a, b) => S(a) - S(b) || R(a) - R(b)).map(k => U.cel('k' + k, nazwa(k), `karta k${S(k)}`)).join('')}</div>` : `<div class="opis">${s.reka.map(ka).join(' ')}</div>`;
    const wr = s.koop ? `<div class="wynik">wasze życie <b>${s.zycie}</b> · wróg <b>${s.wrog}</b>${s.mur ? `, mur ${s.mur}` : ''}${s.wrogOst ? ` · wróg odkrył ${s.wrogOst.map(ka).join(' ')}` : ''}</div>` : '';
    const pyt = !moja ? '' : s.faza === 'zloto' ? 'Które kolory w złoto?' : s.faza === 'kupno' ? `Masz ${s.zloto} złota: kliknij kartę na rynku albo koniec.` : 'Wyrzucić na zawsze jedną zagraną kartę?';
    return { info: [`rynek: talia ${s.mtalia.length}`], gracze: g, srodek: `${wr}${ryn}${sil}${s.kupione.length ? `<div class="opis">kupione: ${s.kupione.map(ka).join(' ')}</div>` : ''}`, reka: s.koniec ? '' : reka, pytanie: pyt };
  },
};
export default G;
