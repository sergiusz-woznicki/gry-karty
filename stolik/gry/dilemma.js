// Dilemma (David Parlett): 13 lew po cztery karty, po jednej z każdego koloru, po dwie od gracza. Drugi albo przebija i gra trzecią, albo nie i gra czwartą; lewa jest warta tyle, ile czwarta karta. Zasady: gry/wybrane/tt-dilemma.txt.
// s.lewa: 0-4 karty, s.faza: gra | daj (przeciwnik daje kartę koloru s.pros) | chce (wybiera kolor w zamian) | zwrot (proszący oddaje kartę koloru s.pros), s.nie: kolory, których przeciwnik proszącego nie ma, s.zn[p]: karty z ręki p, które widzieli obaj, s.braki[p][kolor]
import { S, R, bez, kart, karta, kolor, pkt, ranga, sortuj, talia, usun, wynikPartii, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js'; import { rozdziel } from '../wspolne/lewy.js';
const nazwa = k => ranga(R(k)) + ZNAK[S(k)], IM = ['Ty', 'Bot'], KOL = [3, 2, 1, 0], TALIA = talia(2, 14);
export const wolne = L => KOL.filter(c => !L.some(x => S(x.k) === c));
/** Kto bierze lewę z czterech kart: suma, potem iloczyn, potem kto pierwszy zagrał najwyższą. */
export function bierze(L) { const a = L[0].p, x = L.filter(y => y.p === a).map(y => R(y.k)), z = L.filter(y => y.p !== a).map(y => R(y.k)), d = x[0] + x[1] - z[0] - z[1] || x[0] * x[1] - z[0] * z[1]; if (d) return d > 0 ? a : 1 - a; const m = Math.max(...x); return L.find(y => R(y.k) === m).p; }
// kto gra następny w lewie po n kartach
const nast = L => L.length === 1 ? 1 - L[0].p : L.length === 2 ? (R(L[1].k) > R(L[0].k) ? L[1].p : L[0].p) : 1 - L[2].p;
const KOSZT = .4;
// najniższa i najwyższa wartość w każdym kolorze (0: nie ma); w lewie kolor pada raz, więc wystarczy policzyć je na początku
const skraj = h => { const t = [0, 0, 0, 0, 0, 0, 0, 0]; for (const k of h) { const c = S(k) * 2, r = R(k); if (!t[c] || r < t[c]) t[c] = r; if (r > t[c + 1]) t[c + 1] = r; } return t; };
// wartość lewy dla gracza p przy najlepszej grze obu do jej końca, z kosztem zużytych kart. T: skraj obu rąk, W: wartości, Q: czyje, n: ile kart, uz: maska kolorów. Bez alokacji: liczy się tysiące razy na ruch
function dalej(T, W, Q, n, uz, p) {
  if (n === 4) { const a = Q[0]; let x = 0, xi = 1, y = 0, yi = 1, v = 0, m = 0, kto = 0; for (let i = 0; i < 4; i++) { const r = W[i]; if (Q[i] === a) { x += r; xi *= r; } else { y += r; yi *= r; } if (r > m) { m = r; kto = Q[i]; } v += Q[i] === p ? -r * KOSZT : r * KOSZT; } const w = x !== y ? (x > y ? a : 1 - a) : xi !== yi ? (xi > yi ? a : 1 - a) : kto; return v + (w === p ? W[3] : -W[3]); }
  const g = n === 1 ? 1 - Q[0] : n === 2 ? (W[1] > W[0] ? Q[1] : Q[0]) : 1 - Q[2], t = T[g]; let b = g === p ? -99 : 99, jest = false; Q[n] = g;
  for (let c = 0; c < 4; c++) if (!(uz >> c & 1) && t[c * 2]) for (let i = 0; i < 2; i++) { const r = t[c * 2 + i]; if (i && r === t[c * 2]) break; W[n] = r; const v = dalej(T, W, Q, n + 1, uz | 1 << c, p); jest = true; if (g === p ? v > b : v < b) b = v; }
  return jest ? b : 0;
}
const G = {
  id: 'dilemma', nazwa: 'Dilemma', krotko: 'Lewy we dwoje z czterech kart w czterech kolorach: przebić i zagrać trzecią czy odpuścić i zagrać ostatnią, która ustala wartość?', plik: 'wybrane/tt-dilemma.txt',
  wersja: 'we dwoje z botem. Punkty liczy aplikacja.', jednostka: 'punkty',
  opcje: [{ id: 'do', nazwa: 'Partia', lista: [['100', 'do 100 (u autora)'], ['1', 'jedno rozdanie']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), nazwy: () => IM,
  rozdaj(m, l) { const t = tasuj(TALIA.slice(), l); return { n: 2, rece: [t.splice(0, 12), t.splice(0, 12)], stos: t, zn: [[], []], braki: [[0, 0, 0, 0], [0, 0, 0, 0]], faza: 'gra', pros: -1, nie: [], lewa: [], ost: null, pkt: [0, 0], lewy: [0, 0], zeszlo: [], tura: (m.start + m.nr) & 1, pauza: 0, koniec: false }; },
  talia: () => TALIA.slice(), karty: s => [...s.rece.flat(), ...s.stos, ...s.zeszlo],
  ruchy(s) {
    if (s.koniec) return []; const h = s.rece[s.tura];
    if (s.faza === 'daj' || s.faza === 'zwrot') return h.filter(k => S(k) === s.pros); if (s.faza === 'chce') return KOL.filter(c => c !== s.pros && !s.braki[1 - s.tura][c]).map(c => 'c' + c);
    if (!s.lewa.length) return h.slice(); const W = wolne(s.lewa), t = h.filter(k => W.includes(S(k))); if (t.length) return t; const P = W.filter(c => !s.nie.includes(c)); return P.length ? P.map(c => 'p' + c) : h.slice();
  },
  graj(s, r) {
    const p = s.tura, q = 1 - p, daj = (a, k) => { usun(s.rece[a], k); const i = s.zn[a].indexOf(k); if (i >= 0) s.zn[a].splice(i, 1); s.rece[1 - a].push(k); s.zn[1 - a].push(k); s.braki[1 - a][S(k)] = 0; };
    if (typeof r === 'string') { const c = +r[1]; if (r[0] === 'p') { for (const x of wolne(s.lewa)) s.braki[p][x] = 1; if (s.rece[q].some(k => S(k) === c)) { s.pros = c; s.faza = 'daj'; s.tura = q; } else { s.nie.push(c); s.braki[q][c] = 1; } } else if (s.rece[q].some(k => S(k) === c)) { s.pros = c; s.faza = 'zwrot'; s.tura = q; } else s.braki[q][c] = 1; return; }
    if (s.faza === 'daj') { daj(p, r); s.faza = 'chce'; return; } if (s.faza === 'zwrot') { daj(p, r); s.faza = 'gra'; s.pros = -1; return; }
    usun(s.rece[p], r); s.zeszlo.push(r); const j = s.zn[p].indexOf(r); if (j >= 0) s.zn[p].splice(j, 1); if (!s.lewa.length) s.ost = null; s.nie = []; s.lewa.push({ p, k: r }); if (s.lewa.length < 4) { s.tura = nast(s.lewa); return; }
    const w = bierze(s.lewa); s.pkt[w] += R(r); s.lewy[w]++; s.ost = { lewa: s.lewa, bierze: w, ile: R(r) }; s.lewa = []; s.tura = w; s.pauza++;
    if (s.stos.length) { s.rece[w].push(...s.stos.splice(0, 2)); s.rece[1 - w].push(...s.stos.splice(0, 2)); s.braki = [[0, 0, 0, 0], [0, 0, 0, 0]]; } else if (!s.rece[0].length) s.koniec = true;
  },
  wynik(s) { const [a, b] = s.pkt; return { punkty: [a, b], opis: `<strong>${a === b ? 'Po równo' : a > b ? 'Rozdanie dla ciebie' : 'Rozdanie dla bota'} ${a} : ${b}</strong><br>lewy ${s.lewy[0]} : ${s.lewy[1]}` }; },
  koniecMeczu(m) { if (!m.nr || (+m.o.do === 100 && (Math.max(...m.punkty) < 100 || m.punkty[0] === m.punkty[1]))) return null; return wynikPartii(m); },
  ocena(s) { const d = (s.pkt[0] - s.pkt[1]) / 3; return [d, -d]; },
  losuj(s, ja, l) { const d = kopia(s), q = 1 - ja, zn = d.zn[q], br = s.braki[q]; rozdziel([...bez(d.rece[q], zn), ...d.stos], [{ ile: d.rece[q].length - zn.length, moze: br.some(x => x) ? k => !br[S(k)] : null, daj: t => { d.rece[q] = [...zn, ...t]; } }, { ile: d.stos.length, daj: t => { d.stos = t; } }], l);
    // przeciwnik ma kolor, o który sam zapytałeś i który obiecał
    if (s.faza === 'zwrot' && s.tura === q && !d.rece[q].some(k => S(k) === s.pros) || s.faza === 'daj' && s.tura === q && !d.rece[q].some(k => S(k) === s.pros)) { const i = d.stos.findIndex(k => S(k) === s.pros), j = d.rece[q].findIndex(k => !zn.includes(k)); if (i >= 0 && j >= 0) [d.stos[i], d.rece[q][j]] = [d.rece[q][j], d.stos[i]]; } return d; },
  szybki(s, L, l) {
    if (L.length === 1) return L[0]; const p = s.tura; if (typeof L[0] === 'string') return L[Math.floor(l() * L.length)]; let f;
    if (s.faza !== 'gra') f = k => -R(k) + l(); else if (!s.lewa.length) f = k => -Math.abs(R(k) - 9) * .3 + l() * 3; else { const T = s.rece.map(skraj), W = [0, 0, 0, 0], Q = [0, 0, 0, 0], n = s.lewa.length; f = k => { let uz = 0; for (let i = 0; i < n; i++) { const x = s.lewa[i]; W[i] = R(x.k); Q[i] = x.p; uz |= 1 << S(x.k); } W[n] = R(k); Q[n] = p; return dalej(T, W, Q, n + 1, uz | 1 << S(k), p) + l() * 1.5; }; }
    let b = L[0], bv = -999; for (const k of L) { const v = f(k); if (v > bv) { bv = v; b = k; } } return b;
  },
  etap: s => s.faza === 'gra' ? 'karta' + (s.lewa.length + 1) : s.faza, tytul: (m, s) => `lewa ${Math.min(13, s.lewy[0] + s.lewy[1] + (s.ost && !s.lewa.length ? 0 : 1))} z 13`,
  etykieta: (s, r) => typeof r === 'number' ? nazwa(r) : r[0] === 'p' ? `Proszę o ${ZNAK[r[1]]}` : `Chcę w zamian ${ZNAK[r[1]]}`,
  opis: (s, r) => typeof r !== 'number' ? null : s.faza === 'daj' ? `daje ${karta(r)}` : s.faza === 'zwrot' ? `oddaje w zamian ${karta(r)}` : null, jawny: () => true,
  zdarzenia(s, r) { if (typeof r !== 'string') return []; const c = +r[1]; return r[0] === 'p' && s.faza === 'gra' ? [`${IM[1 - s.tura]}: nie ma ${kolor(c)}`] : r[0] === 'c' && s.faza === 'chce' ? [`${IM[1 - s.tura]}: nie ma ${kolor(c)}`] : []; },
  poLewie(s) { const o = s.ost; return o && o.ile ? `${pkt(o.ile)} za ostatnią kartę` : ''; },
  wyjasnij: () => ['Lewa to cztery karty, po jednej z każdego koloru, po dwie od gracza.', 'Drugi gracz dokłada inny kolor. Karta <b>wyższa</b> od wyjścia: gra od razu także trzecią, a wychodzący czwartą. <b>Niższa albo równa</b>: trzecią gra wychodzący, a on czwartą.', 'Lewę bierze wyższa suma dwóch swoich kart (W 11, D 12, K 13, A 14). Przy równej wyższy iloczyn, czyli karty bliższe sobie.', 'Punkty daje tylko <b>czwarta</b> karta: tyle, ile jest warta.', 'Nie masz potrzebnego koloru: prosisz o niego przeciwnika. Daje wybraną przez siebie kartę, a ty oddajesz mu jedną w kolorze, którego zażąda.', 'Po lewie dobieracie po dwie karty, dopóki jest stos.'],
  widok(s, ja, U) {
    const q = 1 - ja, o = !s.lewa.length && s.ost, t = o ? o.lewa : s.lewa, sum = p => { const x = t.filter(y => y.p === p); return x.length ? ` <small>= ${x.reduce((a, y) => a + R(y.k), 0)}</small>` : ''; };
    const rz = (p, g) => `<span class="${o && o.bierze === p ? 'bierze' : ''}" style="grid-area:${g}">${t.filter(x => x.p === p).map(x => karta(x.k)).join(' ')}${!o && !s.koniec && s.faza === 'gra' && s.tura === p ? ' ?' : ''}${sum(p)}</span>`;
    const n = s.lewa.length, W = wolne(s.lewa).map(kolor).join(' '), a = n && s.lewa[0], pyt = !U.gram ? '' : s.faza === 'daj' ? `Bot nie ma ${kolor(s.pros)}. Daj mu jedną kartę w tym kolorze.` : s.faza === 'chce' ? 'Jakiego koloru chcesz w zamian?' : s.faza === 'zwrot' ? `Oddaj botowi kartę w kolorze ${kolor(s.pros)}.` : typeof G.ruchy(s)[0] === 'string' ? `Nie masz ${W}. Poproś bota.` : !n ? 'Wychodzisz.' : n === 1 ? `Wyższa niż ${nazwa(a.k)}: zagrasz też trzecią. Inna: zagrasz ostatnią.` : n === 2 ? `Trzecia karta: ${W}.` : `Ostatnia karta, ${W}: jej wartość to punkty za lewę.`;
    return { info: [`w stosie ${s.stos.length}`], gracze: { [q]: { info: `<b>${s.pkt[q]}</b> · na ręce ${kart(s.rece[q].length)}${s.zn[q].length ? `<br>wiadomo, że ma ${sortuj(s.zn[q]).map(karta).join(' ')}` : ''}` }, [ja]: { info: `<b>${s.pkt[ja]}</b>` } }, srodek: `<div class="lewa dwie">${rz(q, 'n')}${rz(ja, 's')}</div>`, reka: U.reka(s.rece[ja]), pytanie: pyt };
  },
};
export default G;
