// Earthlings! (konkurs BGG 2026), solo albo przeciw botowi: obcy przebierają się za mieszkańców miasta 4x4 i porywają innych z ich rzędu albo kolumny, a porwani wchodzą do talii. Zasady: gry/wybrane/solo-earthlings.txt, pomiary: sim/earthlings.mjs.
// s.m[16]: miasto (0: puste), s.l[16]: nieprzytomni, s.pol: posterunek, s.pkt[kolor]: za figurę (karty s.kp), s.ma[1|2]: maszyny ♦ ♥ (karty s.km), s.rez: czarne poza grą, s.go: usunięci z miasta, s.cel: karta, która ucieknie (solo).
// s.g[p]: { t talia, o odrzucone, r ręka, st statek matka, wid: obcy pokazani rywalowi, jo: karty w odrzuconych, o których rywal wie }. Fazy: 'tura', 'porwanie' (s.kto: pole przebrania, s.czym: karta), 'usun' (solo: wybór, kto jeszcze ucieka).
// Ruchy: { i } za kogo się przebrać, { j } kogo porwać, { w: karta } walet odstawia na statek matkę, { d: karta } dama dobiera dwie, { u: pole } usunięcie, 'pas'. Króle i maszyny liczą się same.
import { K, R, S, ZNAK, karta, karty, ile_, kolor, pkt, ranga, sortuj, talia } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const T52 = [...talia(1, 10), ...talia(11, 13)], USTAW = { bez: '' }, PREMIA = 3, LIN = Array.from({ length: 16 }, (_, i) => Array.from({ length: 16 }, (_, j) => j).filter(j => j !== i && (j >> 2 === i >> 2 || (j & 3) === (i & 3))));
const fig = k => R(k) > 10, czer = k => S(k) === 1 || S(k) === 2, mieszk = k => k > 0 && !fig(k), MAKS_PUSTYCH = 4;
/** Solo: od ilu punktów dobry wynik (o 10 więcej: świetny). Układy autora wg niego, losowy: 40 + 2 razy suma punktów czterech kart (przez jego trzy progi). */
export const cel = s => ({ zwykly: 90, bogaty: 100, biedny: 55 })[s.o.uklad] || 40 + 2 * s.pkt.reduce((a, b) => a + b, 0);
/** Układy autora: [punkty za ♣ ♦ ♥ ♠, maszyny ♦ ♥]. */
export const UKLADY = { zwykly: [[1, 7, 10, 4], [1, 4]], bogaty: [[5, 10, 10, 6], [6, 6]], biedny: [[1, 3, 3, 2], [2, 2]] };
export const war = (s, k) => fig(k) ? s.pkt[S(k)] : czer(k) ? R(k) : 0, wszystkie = g => [...g.t, ...g.o, ...g.r, ...g.st], punkty = (s, p) => wszystkie(s.g[p]).reduce((a, k) => a + war(s, k), s.n > 1 && p !== s.zacz ? PREMIA : 0);
const rnd = s => { s.z = (s.z * 1103515245 + 12345) % 2147483648; return s.z / 2147483648; }, wTalii = s => s.o.talia === 'cala'; // tasowanie z ziarna rozdania: cofanie i historia dają to samo
const dobierz = (s, g, n) => { while (n-- > 0) { if (!g.t.length) { if (!g.o.length) return; g.t = tasuj(g.o.splice(0).sort((a, b) => a - b), () => rnd(s)); g.jo = []; } const k = g.t.pop(); g.r.push(k); g.dob.push(k); } };
/** Kogo może udawać karta k z ręki gracza g: [od, do]. Król z ręki ±1, maszyna tylko powiększa czerwone. */
export const zakres = (s, g, k) => { const kr = USTAW.bez === 'K' ? 0 : g.r.filter(x => R(x) === 13).length; return [R(k) - kr, R(k) + kr + (czer(k) ? s.ma[S(k)] : 0)]; };
/** Najbliższa wartością karta z ręki, która może udawać mieszkańca z pola i; 0: żadna. */
export function kim(s, g, i) { const x = s.m[i]; if (!mieszk(x) || s.l[i]) return 0; let b = 0, bd = 99; for (const k of g.r) { if (fig(k)) continue; const [a, c] = zakres(s, g, k), d = Math.abs(R(k) - R(x)); if (R(x) >= a && R(x) <= c && d < bd) { bd = d; b = k; } } return b; }
const cele = (s, i) => LIN[i].filter(j => s.m[j]), przebrania = s => { const g = s.g[s.tura], L = []; for (let i = 0; i < 16; i++) if (s.m[i] && cele(s, i).length && kim(s, g, i)) L.push(i); return L; };
const daSie = s => s.m.some((k, i) => mieszk(k) && LIN[i].some(j => s.m[j]));
const luka = (s, i) => { s.l[i] = 0; s.m[i] = 0; if (s.pol.length) { s.m[i] = s.pol.pop(); s.zd.push(`do miasta przychodzi ${karta(s.m[i])}`); } }, obudz = s => { s.l.fill(0); s.zd.push('wszyscy w mieście się budzą'); };
function wezReke(s, g) { if (wTalii(s)) { g.t = tasuj([...g.t, ...g.o.splice(0)].sort((a, b) => a - b), () => rnd(s)); g.jo = []; } dobierz(s, g, 4); }
function start(s) { const g = s.g[s.tura]; if (wTalii(s)) wezReke(s, g); g.dob = []; s.uz = []; s.faza = 'tura'; if (s.n === 1) { let b = -1; for (let i = 0; i < 16; i++) if (mieszk(s.m[i]) && (b < 0 || R(s.m[i]) > R(s.m[b]))) b = i; s.cel = b < 0 ? 0 : s.m[b]; } if (!daSie(s)) s.koniec = true; }
function koniecTury(s) {
  const g = s.g[s.tura]; if (s.m.some(mieszk) && !s.m.some((k, i) => mieszk(k) && !s.l[i])) obudz(s);
  g.o.push(...g.r.splice(0)); g.dob = []; if (!wTalii(s)) wezReke(s, g); s.nr++; s.kto = -1; s.czym = 0; if (s.n > 1 && s.tura === 1) s.pauza++;
  if (s.n > 1 && s.pas >= s.n) { if (!s.pol.length || s.pas >= MAKS_PUSTYCH * s.n) { s.koniec = true; return; } if (s.pas % s.n === 0 && s.l.some(Boolean)) obudz(s); }
  s.tura = (s.tura + 1) % s.n; start(s);
}
function poPorwaniu(s) { // solo: ucieka zaznaczony, a gdy go już nie ma, wybrana karta (najpierw figury)
  if (s.n > 1) return koniecTury(s); const c = s.m.indexOf(s.cel); if (c >= 0) { s.go.push(s.cel); s.zd.push(`ucieka ${karta(s.cel)}`); luka(s, c); return koniecTury(s); }
  if (!s.m.some(Boolean)) { s.koniec = true; return; } s.faza = 'usun'; }
const naPas = 'pas', udaje = (s, i) => { const g = s.g[s.tura], k = kim(s, g, i), a = R(k), b = R(s.m[i]), m = czer(k) ? s.ma[S(k)] : 0; return { k, jak: a === b ? '' : b > a && b <= a + m ? 'z maszyną' : b > a && m ? 'z maszyną i królem' : 'z królem' }; };
const G = {
  id: 'earthlings', nazwa: 'Earthlings!', krotko: 'Obcy w przebraniu porywają ludzi z miasteczka, a porwani pomagają porywać następnych (w stronę Dominion)', plik: 'wybrane/solo-earthlings.txt', wraca: true,
  wersja: 'solo albo przeciw botowi, z budową talii. Króle i maszyny liczą się same, dama dobiera od razu dwie karty.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['1', 'solo'], ['2', 'przeciw botowi']] },
    { id: 'uklad', nazwa: 'Punkty i maszyny', gdy: o => o.osob === '1', lista: [['los', 'losowe punkty i maszyny'], ['zwykly', 'układ zwykły', 'Figury 1, 4, 7, 10, maszyny 1 i 4. Autor: 90 dobrze, 100 świetnie.'], ['bogaty', 'układ bogaty', 'Figury 5, 6, 10, 10, maszyny 6 i 6. Autor: 100 dobrze, 110 świetnie.'], ['biedny', 'układ biedny', 'Figury 1, 2, 3, 3, maszyny 2 i 2. Autor: 55 dobrze, 65 świetnie.']] },
    { id: 'talia', nazwa: 'Twoja talia', lista: [['odrzucone', 'talia z odrzuconymi', 'Zużyte karty wracają dopiero, gdy talia się skończy.'], ['cala', 'talia tasowana co turę', 'Wersja podstawowa z instrukcji: co turę cztery losowe karty z całej talii.']] }],
  testOpcje: o => o.uklad === 'los' || o.osob === '1' && o.talia === 'odrzucone',
  mecz: (o, l) => ({ n: +o.osob, ...(o.osob === '2' ? { start: Math.floor(l() * 2) } : {}) }), nazwy: m => m.n === 1 ? ['Ty'] : ['Ty', 'Bot'],
  rozdaj(m, l) {
    const n = m.n, u = n === 1 && UKLADY[m.o.uklad], c = [0, 1, 2, 3].map(x => tasuj(talia(1, 10, [x]), l)), kp = [], km = [0, 0, 0, 0];
    for (let x = 0; x < 4; x++) { const w = u ? [u[0][x], ...(x === 1 || x === 2 ? [u[1][x - 1]] : [])].map(r => K(x, r)) : c[x].slice(0, x === 1 || x === 2 ? 2 : 1).sort((a, b) => R(b) - R(a)); kp[x] = w[0]; if (w[1]) km[x] = w[1]; c[x] = c[x].filter(k => !w.includes(k)); }
    const cz = tasuj([...c[0], ...c[3]], l), s = { n, o: { talia: m.o.talia, uklad: n === 1 ? m.o.uklad : 'los' }, m: tasuj([...c[1], ...c[2]], l), l: Array(16).fill(0), pol: tasuj(talia(11, 13), l), kp, km, pkt: kp.map(R), ma: km.map(k => k ? R(k) : 0), g: Array.from({ length: n }, () => ({ t: cz.splice(0, 4), o: [], r: [], st: [], wid: [], jo: [], dob: [] })), rez: cz, go: [], uz: [], cel: 0, kto: -1, czym: 0, faza: 'tura', pas: 0, nr: 0, zd: [], z: Math.floor(l() * 1e9), tura: m.start || 0, zacz: m.start || 0, pauza: 0, koniec: false };
    if (!wTalii(s)) for (const g of s.g) wezReke(s, g); start(s); return s; },
  ruchy(s) {
    if (s.koniec) return []; if (s.faza === 'porwanie') return cele(s, s.kto).map(j => ({ j })); if (s.faza === 'usun') { const p = s.m.some(k => k && fig(k)); return s.m.flatMap((k, i) => k && (!p || fig(k)) ? [{ u: i }] : []); }
    const g = s.g[s.tura], P = przebrania(s), L = P.map(i => ({ i })); if (USTAW.bez !== 'W' && g.r.some(k => R(k) === 11)) for (const k of g.r) L.push({ w: k }); if (USTAW.bez !== 'D' && g.t.length + g.o.length) for (const k of g.r) if (R(k) === 12 && !s.uz.includes(k)) L.push({ d: k });
    if (!P.length) L.push(naPas); return L; },
  graj(s, r) {
    const g = s.g[s.tura]; s.zd = []; const poznaj = k => { if (!czer(k) && !fig(k) && !g.wid.includes(k)) g.wid.push(k); };
    if (r === naPas) { s.pas++; return poPorwaniu(s); }
    if (r.w) { g.r.splice(g.r.indexOf(r.w), 1); g.st.push(r.w); poznaj(r.w); return; }
    if (r.d) { s.uz.push(r.d); g.dob = []; return dobierz(s, g, 2); }
    if (r.u !== undefined) { s.go.push(s.m[r.u]); s.zd.push(`ucieka ${karta(s.m[r.u])}`); luka(s, r.u); return koniecTury(s); }
    if (r.i !== undefined) { s.czym = kim(s, g, r.i); s.kto = r.i; s.l[r.i] = 1; poznaj(s.czym); s.faza = 'porwanie'; return; }
    g.o.push(s.m[r.j]); g.jo.push(s.m[r.j], s.czym); g.o.push(s.czym); g.r.splice(g.r.indexOf(s.czym), 1); s.pas = 0; luka(s, r.j); poPorwaniu(s);
  },
  wynik(s) { const p = s.g.map((_, i) => punkty(s, i)), g = s.g[0], W = wszystkie(g), l = W.filter(mieszk).filter(czer).length, f = W.filter(fig).length; return { punkty: p, opis: `Porwani: ${l} mieszkańców i ${f} z policji` }; },
  zamknij(m, s) { m.cel = cel(s); },
  koniecMeczu(m) { if (!m.nr) return null; const [a, b] = m.punkty; if (m.n > 1) return { wygrana: a === b ? null : a > b, tekst: `${a === b ? 'Remis' : a > b ? 'Wygrałeś' : 'Przegrałeś'} ${a} : ${b}` }; return { wygrana: a >= m.cel, tekst: `${pkt(a)}, ${a >= m.cel + 10 ? 'świetnie' : a >= m.cel ? 'dobrze' : `do dobrego wyniku brakło ${m.cel - a}`} (dobrze od ${m.cel}, świetnie od ${m.cel + 10})` }; },
  losuj(s, p, l) {
    const d = kopia(s); d.z = Math.floor(l() * 1e9); tasuj(d.pol.sort((a, b) => a - b), l); tasuj(d.g[p].t.sort((a, b) => a - b), l);
    d.g.forEach((g, q) => { if (q === p) return; const U = [...g.t, ...g.r, ...g.o.filter(k => !g.jo.includes(k))], obcy = U.filter(k => !czer(k) && !fig(k) && !g.wid.includes(k)); // obcy, których rywal jeszcze nie pokazał: dowolne czarne spoza stołu
      const P = tasuj([...obcy, ...d.rez].sort((a, b) => a - b), l), X = tasuj([...U.filter(k => !obcy.includes(k)), ...P.splice(0, obcy.length)].sort((a, b) => a - b), l); d.rez = P; g.r = X.splice(0, g.r.length); g.t = X.splice(0, g.t.length); g.o = [...g.o.filter(k => g.jo.includes(k)), ...X]; });
    return d; },
  horyzont: 400, szybki: (s, L, l) => gracz(s, L, l),
  tokeny: (s, r) => r === naPas ? null : r.w ? ['mat', 'k' + r.w] : r.d ? ['k' + r.d] : ['m' + (r.i ?? r.j ?? r.u)],
  etykieta(s, r) { if (r === naPas) return 'Nikogo nie porywam'; if (r.w) return `na statek matkę ${karta(r.w)}`; if (r.d) return `${karta(r.d)}: dobiera dwie karty`; if (r.u !== undefined) return `ucieka ${karta(s.m[r.u])}`; if (r.j !== undefined) return `porywa ${karta(s.m[r.j])}`; const x = udaje(s, r.i); return `${karta(x.k)} udaje ${karta(s.m[r.i])}${x.jak ? ` (${x.jak})` : ''}`; },
  opis: (s, r) => r === naPas ? 'nikogo nie porywa' : r.u !== undefined ? '' : G.etykieta(s, r),
  zdarzenia: s => s.zd, jednostka: 'punkty', bezPunktow: true, testM: 12, etap: s => s.faza,
  widok(s, ja, U) {
    const g = s.g[ja], P = s.faza === 'porwanie', W = s.koniec ? [] : s.m, info = [...(s.n === 1 ? [`punkty <b>${punkty(s, 0)}</b>, dobrze od ${cel(s)}`] : []), `posterunek <b>${s.pol.length}</b>`, `figury ${[0, 1, 2, 3].map(c => `${kolor(c)} <b>${s.pkt[c]}</b>`).join(' ')}`, `maszyny ${kolor(1)} <b>+${s.ma[1]}</b> ${kolor(2)} <b>+${s.ma[2]}</b>`], gr = {};
    const lista = t => t.length ? karty(sortuj(t)) : '', zdob = x => wszystkie(x).filter(k => (czer(k) || fig(k)) && !x.st.includes(k));
    for (let p = 0; p < s.n; p++) if (p !== ja) { const x = s.g[p], wid = x.wid.filter(k => !x.st.includes(k)), nz = 4 - x.wid.length; gr[p] = { info: `punkty <b>${punkty(s, p)}</b>`, karty: `<div class="opis">talia: ${lista([...zdob(x), ...wid])}${nz ? ` i ${ile_(nz, 'nieznana', 'nieznane', 'nieznanych')}` : ''}${x.st.length ? `; statek matka: ${lista(x.st)}` : ''}</div>` }; }
    const pole = (k, i) => { const spi = s.l[i], cel = s.n === 1 && k === s.cel && s.faza !== 'usun'; return !k ? '<div class="pole puste">·</div>' : U.cel('m' + i, `<b>${karta(k)}</b><i>${spi ? '<span>💤</span>' : ''}${fig(k) ? `<span>${s.pkt[S(k)]} pkt</span>` : ''}${cel ? '<span class="ucieka">ucieka</span>' : ''}</i>`, 'pole' + (spi ? ' spi' : '') + (P && i === s.kto ? ' tu' : '')); };
    const moj = s.tura === ja && !s.koniec, wal = moj && s.faza === 'tura' && g.r.some(k => R(k) === 11), stos = [[wTalii(s) ? '' : 'w talii', g.t], ['odrzucone', g.o], ['statek matka', g.st]].filter(([n, t]) => n && t.length).map(([n, t]) => `${n}: ${lista(t)}`).join('<br>');
    return { info, gracze: gr, srodek: s.koniec ? '' : `<div class="miasto4">${W.map(pole).join('')}</div>`,
      reka: `${s.koniec ? '' : `<div class="karty">${sortuj(g.r).map(k => U.kz(k)).join('')}</div>${wal && U.gram ? `<div class="karty">${U.cel('mat', '🛸 na statek matkę', 'kosz')}</div>` : ''}`}<div class="opis">${wTalii(s) && !s.koniec ? `reszta talii: ${lista(g.t)}${g.st.length ? `<br>statek matka: ${lista(g.st)}` : ''}` : s.koniec ? lista(wszystkie(g)) : stos}</div>`,
      pytanie: !moj ? '' : U.zazn.includes('mat') ? 'Która karta z ręki ma lecieć na statek matkę?' : P ? `${karta(s.czym)} udaje ${karta(s.m[s.kto])}. Kogo porwać z tego rzędu albo kolumny?` : s.faza === 'usun' ? 'Zaznaczony już porwany, więc ucieka ktoś inny. Kto?' : przebrania(s).length ? 'Za kogo się przebrać?' : 'Nikogo z miasta nie możesz teraz udawać.' };
  },
  wyjasnij: s => ['Tura: wybierz mieszkańca, za którego się przebierasz (<b>Stolik sam dobiera kartę z ręki</b>), a potem kogoś z jego rzędu albo kolumny. Porwany wchodzi do twojej talii i na końcu daje punkty.', '<b>💤</b>: ogłuszony. Nie można się za niego przebrać, ale można go porwać. Gdy śpią wszyscy, wszyscy się budzą.',
    '<b>Obcy</b> (czarne A-10) udają tylko kogoś o tej samej wartości. <b>Mieszkańcy</b> (czerwone A-10) także kogoś większego, najwyżej o tyle, ile daje maszyna ich koloru.', 'Pod kartą na ręce 🎭 i liczby: kogo może teraz udawać.', '<b>Figury</b> na początku tury: walet odsyła karty na statek matkę (punkty zostają, karta już nie wraca do ręki), dama dobiera dwie, król zmienia wartość karty o 1.', 'Na górze: ile punktów daje na końcu figura każdego koloru i ile dodają maszyny. Mieszkaniec daje tyle, ile na karcie, obcy nic.',
    ...(s && s.n > 1 ? [`Kto gra jako drugi, ma od początku ${PREMIA} punkty, bo zaczynać jest lepiej.`, 'Koniec: gdy posterunek jest pusty i obaj po kolei nikogo nie porwali. Gdy posterunek nie jest pusty, wszyscy się wtedy budzą.'] : ['<b>Ucieka</b>: najwyższy mieszkaniec. Po twojej turze znika. Jeśli go porwiesz, wybierasz, kto ucieknie zamiast niego, najpierw spośród figur.', 'Koniec: gdy żaden mieszkaniec nie ma już nikogo w swoim rzędzie ani kolumnie.'])],
  karty: s => [...s.m.filter(Boolean), ...s.pol, ...s.kp, ...s.km.filter(Boolean), ...s.g.flatMap(wszystkie), ...s.rez, ...s.go], talia: T52,
};
// Szybki gracz. WAGI: czego warta jest przydatność karty w talii na turę do końca, zaznaczony do ucieczki, figura dodatkowo, ile tur liczyć naprzód, próg odstawiania, ogłuszanie małych.
export const WAGI = [1.8, 4, 7.5, 20, .03, 3.6];
const przyd = (s, k) => { if (fig(k)) return 0; let n = 0, a = 0; const g = R(k) + (czer(k) ? s.ma[S(k)] : 0); for (const x of s.m) if (mieszk(x)) { n++; if (R(x) >= R(k) && R(x) <= g) a++; } return n ? 1 - (1 - a / n) ** 2 : 0; };
const zysk = (s, k, zost) => war(s, k) + (k === s.cel && s.n === 1 ? WAGI[1] : 0) + (fig(k) ? WAGI[2] : WAGI[0] * przyd(s, k) * Math.min(WAGI[3], zost) / 2);
function gracz(s, L, l) {
  const W = WAGI, zost = (s.m.filter(Boolean).length + s.pol.length) / 2, Z = s.m.map(k => k ? zysk(s, k, zost) : 0); let naj = L[0], nv = -1e9; const wal = s.g[s.tura].r.filter(k => R(k) === 11).length;
  for (const r of L) { let v = l() * .8; if (r === naPas) v += .9; else if (r.d) v += 60; else if (r.w) { const k = r.w; v += R(k) === 11 ? (wal > 1 ? 50 : -50) : fig(k) ? (R(k) === 13 ? -50 : 50) : przyd(s, k) < W[4] && s.g[s.tura].r.filter(x => !fig(x)).length > 1 ? 50 : -50; }
    else if (r.u !== undefined) v -= war(s, s.m[r.u]); else if (r.j !== undefined) v += Z[r.j]; else { let b = 0; for (const j of LIN[r.i]) if (Z[j] > b) b = Z[j]; v += 1 + b - W[5] * (10 - R(s.m[r.i])) * .3; } if (v > nv) { nv = v; naj = r; } }
  return naj;
}
export default G;
