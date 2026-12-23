// Vidrasso (Sean Ross): 17 lew we dwoje, jedynka najmocniejsza, a karta jest warta tyle, ile na niej napisane; atu to kolor i wartość. Zasady: gry/wybrane/tt-vidrasso.txt.
// s.gora[p][i] = { j: odkryta | null, z: zakryta pod nią | null }, s.faza: atu | oddaj | gra, s.atuK (kolor) i s.atuR (wartość), -1 = jeszcze nie, s.odd[p]: karta oddawana, s.dane: obie po odkryciu, s.braki[p][kolor]: nie ma go na ręce
import { S, R, kart, karta, karty, kolor, pkt, ranga, sortuj, talia, usun, wynikPartii, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js'; import { rozdziel } from '../wspolne/lewy.js';
const nazwa = k => ranga(R(k)) + ZNAK[S(k)], IM = ['Ty', 'Bot'], TALIA = talia(1, 9);
export const dostepne = (s, p) => [...s.rece[p], ...s.gora[p].flatMap(x => x.j === null ? [] : [x.j])], atut = (s, k) => R(k) === s.atuR || S(k) === s.atuK;
/** Czy druga karta b bierze lewę z wyjściem a. */
export const bije = (s, a, b) => R(b) === s.atuR || (R(a) !== s.atuR && (S(a) === S(b) ? R(b) < R(a) : S(b) === s.atuK));
/** Co wolno dołożyć do wyjścia a: kolor albo dowolny atut; bez koloru wszystko. */
export const wolno = (s, t, a) => t.some(k => S(k) === S(a)) ? t.filter(k => S(k) === S(a) || atut(s, k)) : t;
const szkoda = (s, k) => R(k) === s.atuR ? 11 : S(k) === s.atuK ? 9.5 - R(k) * .6 : (9 - R(k)) * .45;
// ile dla dokładającego warta jest karta b na wyjście a
const zysk = (s, a, b) => (bije(s, a, b) ? 1 : -1) * (R(a) + R(b)) - szkoda(s, b);
// atu na oko: moje karty minus odkryte przeciwnika
const okoAtu = (s, p, r) => { const c = r[0] === 'k', x = +r.slice(1), w = k => c ? (S(k) === x ? 1.6 + (9 - R(k)) * .1 : 0) : R(k) === x ? 2.6 + x * .08 : 0; let v = 0; for (const k of dostepne(s, p)) v += w(k); for (const g of s.gora[1 - p]) v -= w(g.j); return v; };
const G = {
  id: 'vidrasso', nazwa: 'Vidrasso', krotko: 'Lewy we dwoje: dziewiątka to łup, jedynka to broń. Atutem jest kolor i jeszcze jedna wartość, a część kart leży na stole (w stronę Schnapsena)', plik: 'wybrane/tt-vidrasso.txt',
  wersja: 'we dwoje z botem. Punkty liczy aplikacja.', jednostka: 'punkty',
  opcje: [{ id: 'ile', nazwa: 'Partia', lista: [['4', '4 rozdania'], ['2', '2 rozdania'], ['300', 'do 300 punktów']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), nazwy: () => IM,
  rozdaj(m, l) { const t = tasuj(TALIA.slice(), l), w = (m.start + m.nr) & 1, [a, b] = m.punkty; return { n: 2, rece: [t.splice(0, 8), t.splice(0, 8)], gora: [0, 1].map(() => Array.from({ length: 5 }, () => ({ j: t.pop(), z: t.pop() }))), faza: 'atu', atuK: -1, atuR: -1, wych: w, odd: [null, null], dane: null, lewa: [], ost: null, pkt: [0, 0], lewy: [0, 0], zeszlo: [], braki: [[0, 0, 0, 0], [0, 0, 0, 0]], tura: a === b ? w : a < b ? 0 : 1, pauza: 0, koniec: false }; },
  talia: () => TALIA.slice(), karty: s => [...s.rece.flat(), ...s.gora.flat().flatMap(x => [x.j, x.z].filter(k => k !== null)), ...s.zeszlo],
  ruchy(s) { if (s.koniec) return []; if (s.faza === 'atu') return [...(s.atuK < 0 ? [3, 2, 1, 0].map(c => 'k' + c) : []), ...(s.atuR < 0 ? [1, 2, 3, 4, 5, 6, 7, 8, 9].map(r => 'w' + r) : [])]; if (s.faza === 'oddaj') return s.rece[s.tura].slice(); const t = dostepne(s, s.tura); return s.lewa.length ? wolno(s, t, s.lewa[0].k) : t; },
  graj(s, r) {
    const p = s.tura, q = 1 - p;
    if (s.faza === 'atu') { if (r[0] === 'k') s.atuK = +r.slice(1); else s.atuR = +r.slice(1); if (s.atuK >= 0 && s.atuR >= 0) { s.faza = 'oddaj'; s.tura = 0; } else s.tura = q; return; }
    if (s.faza === 'oddaj') { s.odd[p] = r; if (!p) { s.tura = 1; return; } s.dane = s.odd; s.odd = [null, null]; for (const i of [0, 1]) { const k = s.dane[i]; usun(s.rece[i], k); s.zeszlo.push(k); s.pkt[1 - i] += R(k); } s.faza = 'gra'; s.tura = s.wych; s.pauza++; return; }
    const g = s.gora[p].find(x => x.j === r); if (g) g.j = null; else usun(s.rece[p], r); s.zeszlo.push(r);
    if (!s.lewa.length) { s.ost = null; s.lewa.push({ p, k: r }); s.tura = q; return; }
    const a = s.lewa[0].k; if (S(r) !== S(a) && !atut(s, r)) s.braki[p][S(a)] = 1;
    s.lewa.push({ p, k: r }); const w = bije(s, a, r) ? p : q, odk = []; for (const i of [0, 1]) for (const x of s.gora[i]) if (x.j === null && x.z !== null) { x.j = x.z; x.z = null; odk.push({ p: i, k: x.j }); }
    s.pkt[w] += R(a) + R(r); s.lewy[w]++; s.ost = { lewa: s.lewa, bierze: w, odk }; s.lewa = []; s.tura = w; s.pauza++; if (!dostepne(s, 0).length) s.koniec = true;
  },
  wynik(s) { const [a, b] = s.pkt; return { punkty: [a, b], opis: `<strong>${a === b ? 'Po równo' : a > b ? 'Rozdanie dla ciebie' : 'Rozdanie dla bota'} ${a} : ${b}</strong><br>lewy ${s.lewy[0]} : ${s.lewy[1]}` }; },
  koniecMeczu(m) { const i = +m.o.ile; if (i < 100 ? m.nr < i : Math.max(...m.punkty) < i) return null; return wynikPartii(m); },
  ocena(s) { const d = (s.pkt[0] - s.pkt[1]) / 4; return [d, -d]; },
  // ukryte: ręka przeciwnika, wszystkie zakryte (swoich też nie znasz) i karta oddawana w tej chwili
  losuj(s, ja, l) { const d = kopia(s), q = 1 - ja, z = d.gora.flat().filter(x => x.z !== null), br = s.braki[q]; rozdziel([...d.rece[q], ...z.map(x => x.z)], [{ ile: d.rece[q].length, moze: br.some(x => x) ? k => !br[S(k)] : null, daj: t => { d.rece[q] = t; } }, { ile: z.length, daj: t => z.forEach((x, i) => { x.z = t[i]; }) }], l); if (d.odd[q] !== null) d.odd[q] = G.szybki({ ...d, tura: q }, d.rece[q].slice(), l); return d; },
  naraz: s => s.faza === 'oddaj',
  szybki(s, L, l) {
    if (L.length === 1) return L[0]; const p = s.tura, q = 1 - p; let f;
    if (s.faza === 'atu') f = r => okoAtu(s, p, r) + l() * .8; else if (s.faza === 'oddaj') f = k => -R(k) - szkoda(s, k) + l(); else if (s.lewa.length) f = k => zysk(s, s.lewa[0].k, k) + l() * 1.5;
    else { const o = dostepne(s, q); f = k => { let b = -99, bb = null; for (const x of wolno(s, o, k)) { const v = zysk(s, k, x); if (v > b) { b = v; bb = x; } } return (bije(s, k, bb) ? -1 : 1) * (R(k) + R(bb)) - szkoda(s, k) + szkoda(s, bb) * .7 + l() * 1.5; }; }
    let b = L[0], bv = -999; for (const r of L) { const v = f(r); if (v > bv) { bv = v; b = r; } } return b;
  },
  etap: s => s.faza === 'gra' && s.lewa.length ? 'dokladasz' : s.faza, tytul: (m, s) => s.faza === 'gra' ? `lewa ${Math.min(17, s.lewy[0] + s.lewy[1] + (s.ost && !s.lewa.length ? 0 : 1))} z 17` : 'przed grą',
  etykieta: (s, r) => typeof r === 'number' ? nazwa(r) : r[0] === 'k' ? `Atu ${ZNAK[r[1]]}` : `Atu ${ranga(+r[1])}`,
  poLewie(s) { const o = s.ost; return o && o.lewa ? `${pkt(R(o.lewa[0].k) + R(o.lewa[1].k))}${o.odk.length ? `; odkryte: ${o.odk.map(x => `${x.p ? 'bot' : 'ty'} ${karta(x.k)}`).join(', ')}` : ''}` : ''; },
  zdarzenia: (s, r) => s.faza === 'gra' && s.dane && !s.ost && !s.lewa.length ? [`oddajesz ${karta(s.dane[0])}, bot oddaje ci ${karta(s.dane[1])}`] : [],
  wyjasnij: s => ['Karta jest warta tyle punktów, ile na niej napisane, ale bije odwrotnie: as (1) najmocniejszy, dziewiątka najsłabsza.', `Atutem jest cały kolor i wszystkie cztery karty jednej wartości.${s && s.faza === 'gra' ? ` Teraz ${kolor(s.atuK)} i ${ranga(s.atuR)}.` : ''} Karta wartości atutowej bije wszystko, a z dwóch takich bierze druga.`, 'Dokładasz do koloru albo przebijasz atutem, nawet gdy masz kolor. Bez koloru: cokolwiek. Karta wartości atutowej należy też do swojego koloru.', 'Grasz z ręki albo z odkrytych na stole. Zagrana ze stołu odsłania po lewie kartę pod spodem. Zakrytych nie zna nikt.', 'Przed grą każdy oddaje przeciwnikowi jedną kartę z ręki: jej punkty są jego.'],
  widok(s, ja, U) {
    const q = 1 - ja, o = !s.lewa.length && s.ost, t = o ? o.lewa : s.lewa, rz = (p, g) => `<span class="${o && o.bierze === p ? 'bierze' : ''}" style="grid-area:${g}">${t.filter(x => x.p === p).map(x => karta(x.k)).join(' ') || (!o && !s.koniec && s.faza === 'gra' && s.tura === p ? '?' : '')}</span>`;
    const gr = (p, z) => sortuj(s.gora[p].filter(x => x.j !== null && (x.z !== null) === z).map(x => x.j)), wiersz = (p, f) => [[true, 'na zakrytych'], [false, 'ostatnie']].map(([z, n]) => { const g = gr(p, z); return g.length ? f(n, g) : ''; }).join('');
    const pyt = !U.gram ? '' : s.faza === 'atu' ? (s.atuK < 0 && s.atuR < 0 ? 'Wybierz kolor atutowy albo wartość atutową. Bot wybierze to drugie.' : s.atuK < 0 ? 'Wybierz kolor atutowy.' : 'Wybierz wartość atutową.') : s.faza === 'oddaj' ? 'Oddaj botowi jedną kartę z ręki. Dostanie jej punkty.' : s.lewa.length ? 'Dokładasz.' : 'Wychodzisz.';
    return { info: s.atuK >= 0 || s.atuR >= 0 ? [`atu ${[s.atuK >= 0 ? kolor(s.atuK) : '', s.atuR >= 0 ? `<b>${ranga(s.atuR)}</b>` : ''].filter(Boolean).join(' i ')}`] : [], gracze: { [q]: { info: `<b>${s.pkt[q]}</b> · na ręce ${kart(s.rece[q].length)}${wiersz(q, (n, g) => `<br><small>${n}:</small> ${karty(g)}`)}` }, [ja]: { info: `<b>${s.pkt[ja]}</b>` } },
      srodek: s.faza === 'gra' ? `<div class="lewa dwie">${rz(q, 'n')}${rz(ja, 's')}</div>` : '', reka: wiersz(ja, (n, g) => `<div class="wynik"><small>${n}</small></div>${U.rzad(g)}`) + (s.rece[ja].length ? `<div class="wynik"><small>ręka</small></div>${U.reka(s.rece[ja], { sila: k => -R(k) })}` : ''), pytanie: pyt };
  },
};
export default G;
