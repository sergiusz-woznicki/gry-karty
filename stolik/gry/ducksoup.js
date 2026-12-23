// Duck Soup (David Parlett): 13 lew z dobieraniem, w których bije najniższa, potem 13, w których bije najwyższa; wynik to iloczyn punktów z obu części. Zasady: gry/wybrane/tt-duck-soup.txt.
// s.stos[0]: odkryta karta, s.pkt[część][p]: punkty, s.lewa: 1-3 karty na stole (druga w parze z pierwszą: kwak, trzecia: kwak-kwak), s.zn[p]: karty z ręki p, które widzieli obaj. s.ost.w: wartości lew (jedna albo dwie).
import { S, R, karta, ranga, usun, talia, ZNAK, bez, sortuj, pkt, kart } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const nazwa = k => ranga(R(k)) + ZNAK[S(k)], IM = ['Ty', 'Bot'];
export const kaczka = s => s.czesc === 0, sila = (s, k) => kaczka(s) ? (R(k) === 14 ? 14 : 15 - R(k)) : R(k); // w pierwszej części: as najmocniejszy (najniższy), król najsłabszy
export const iloczyn = s => [0, 1].map(p => s.pkt[0][p] * s.pkt[1][p]);
// druga karta b na a, bez pary: czy bije
export const bije = (s, a, b) => S(a) === S(b) && sila(s, b) > sila(s, a);
// ile szkoda wydać kartę k z ręki h: w części 1 asów i wysokich (na później) i najniższych, najtańsze są 5-10; w części 2 im wyższa, tym bardziej; do tego pary
function szkoda(s, h, k) { const r = R(k); let v = kaczka(s) ? (r === 14 ? 1.1 : r > 10 ? (r - 9) * .2 : r < 5 ? .35 : 0) : (r - 2) * .07; for (const x of h) if (x !== k && R(x) === r) { v += .25; break; } return v; }
function koniecLewy(s, w, war) { const t = s.lewa; s.lewa = []; for (const x of war) s.pkt[s.czesc][w] += x; s.lewy[w] += war.length; s.ost = { lewa: t, bierze: w, w: war, dob: [] }; s.tura = w; s.pauza++;
  if (s.stos.length) { const ile = Math.min(t.length / 2, s.stos.length / 2); for (let i = 0; i < ile; i++) for (const p of [w, 1 - w]) { const k = s.stos.shift(), jawna = !i && p === w; s.rece[p].push(k); if (jawna) s.zn[p].push(k); s.ost.dob.push({ p, k, jawna }); } if (!s.stos.length) { s.czesc = 1; s.lewy = [0, 0]; } } else if (!s.rece[0].length) s.koniec = true; }

const G = {
  id: 'ducksoup', nazwa: 'Duck Soup', krotko: 'Lewy we dwoje: najpierw bije najniższa, potem najwyższa, a punkty z obu części mnożysz. Parą przebijesz każdą kartę', plik: 'wybrane/tt-duck-soup.txt',
  wersja: 'we dwoje z botem. Odkryta karta stosu i punkty w obu częściach są na ekranie.', jednostka: 'punkty',
  opcje: [{ id: 'do', nazwa: 'Partia', lista: [[250, 'do 250 (u autora)'], [1, 'jedno rozdanie']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), nazwy: () => IM,
  rozdaj(m, l) { const t = tasuj(talia(2, 14), l); return { n: 2, rece: [t.splice(0, 13), t.splice(0, 13)], stos: t, zn: [[], []], lewa: [], ost: null, czesc: 0, pkt: [[0, 0], [0, 0]], lewy: [0, 0], zeszlo: [], tura: (m.start + m.nr) & 1, pauza: 0, koniec: false }; },
  talia: () => talia(2, 14), karty: s => [...s.rece.flat(), ...s.stos, ...s.zeszlo],
  ruchy(s) { if (s.koniec) return []; const h = s.rece[s.tura]; return s.lewa.length === 2 ? [...h.filter(k => R(k) === R(s.lewa[0].k)), 'duck'] : h.slice(); },
  graj(s, r) { const p = s.tura, q = 1 - p, L = s.lewa; if (r === 'duck') { koniecLewy(s, q, [2]); return; }
    usun(s.rece[p], r); s.zeszlo.push(r); const j = s.zn[p].indexOf(r); if (j >= 0) s.zn[p].splice(j, 1); if (!L.length) s.ost = null; L.push({ p, k: r });
    if (L.length === 1 || L.length === 3) { s.tura = q; return; }
    const a = L[0].k; if (L.length === 4) { const c = L[2].k; if (R(r) === R(a)) koniecLewy(s, p, [2, 2]); else koniecLewy(s, q, [2, S(r) === S(c) ? 1 : 2]); return; }
    if (R(r) === R(a)) { s.tura = q; return; }
    koniecLewy(s, bije(s, a, r) ? p : q, [S(r) === S(a) ? 1 : 2]); },
  wynik(s) { const w = iloczyn(s), c = s.pkt; return { punkty: w, opis: `<strong>${w[0] === w[1] ? 'Po równo' : w[0] > w[1] ? 'Rozdanie dla ciebie' : 'Rozdanie dla bota'} ${w[0]} : ${w[1]}</strong><br>ty ${c[0][0]} × ${c[1][0]}, bot ${c[0][1]} × ${c[1][1]}` }; },
  // do 250; kto w jednym rozdaniu zbierze 125, wygrywa od razu podwójnie; przegrany poniżej 125: też podwójnie
  zamknij(m, s, w) { const x = w.punkty; m.staw = x[0] !== x[1] && Math.max(...x) >= 125 ? (x[0] > x[1] ? 0 : 1) : -1; },
  koniecMeczu(m) { if (!m.nr) return null; const [a, b] = m.punkty, t = `${a} : ${b}`; if (+m.o.do === 1) return { wygrana: a === b ? null : a > b, tekst: `${a === b ? 'Remis' : a > b ? 'Wygrana' : 'Przegrana'} ${t}` }; const st = m.staw ?? -1; if (st >= 0) return { wygrana: st === 0, tekst: `${st ? 'Przegrana' : 'Wygrana'} podwójna ${t} (125 w jednym rozdaniu)` }; if (Math.max(a, b) < 250 || a === b) return null; return { wygrana: a > b, tekst: `${a > b ? 'Wygrana' : 'Przegrana'}${Math.min(a, b) < 125 ? ' podwójna' : ''} ${t}` }; },
  losuj(s, ja, l) { const d = kopia(s), q = 1 - ja, zn = d.zn[q], u = tasuj([...bez(d.rece[q], zn), ...d.stos.slice(1)], l), n = d.rece[q].length - zn.length; d.rece[q] = [...zn, ...u.splice(0, n)]; d.stos = [...d.stos.slice(0, 1), ...u]; return d; },
  ocena(s) { const [a, b] = iloczyn(s); return [a - b, b - a]; },
  // dokładanie: para, po dwie najtańsze bijące i niebijące w kolorze, jedna najtańsza w innym (oddaje 2 punkty zamiast 1); wyjścia wszystkie
  kandydaci(s, L) { const n = s.lewa.length; if (n !== 1 && n !== 3 || L.length < 5) return L; const h = s.rece[s.tura], a = s.lewa[0].k, c = S(s.lewa[n - 1].k), g = [[], [], [], []]; for (const k of L) g[R(k) === R(a) ? 0 : S(k) !== c ? 3 : n === 1 && bije(s, a, k) ? 1 : 2].push(k); const po = t => t.map(k => [k, szkoda(s, h, k)]).sort((x, y) => x[1] - y[1]).map(x => x[0]); return [...g[0], ...po(g[1]).slice(0, 2), ...po(g[2]).slice(0, 2), ...po(g[3]).slice(0, g[2].length ? 1 : 3)]; },
  // na oko: ile zysku z karty minus szkoda (rękę przeciwnika zna tylko z losowania)
  szybki(s, L, l) { if (L.length === 1) return L[0]; const p = s.tura, h = s.rece[p], o = s.rece[1 - p]; let b = L[0], bv = -99;
    if (s.lewa.length === 2) { const ma4 = o.some(k => R(k) === R(s.lewa[0].k)); return L.length > 1 && l() < (ma4 ? .3 : .95) ? L[0] : 'duck'; }
    for (const k of L) { let v = l() * .5 - szkoda(s, h, k);
      if (s.lewa.length === 3) v += R(k) === R(s.lewa[0].k) ? 20 : S(k) === S(s.lewa[2].k) ? 1 : 0;
      else if (s.lewa.length === 1) { const a = s.lewa[0].k; v += R(k) === R(a) ? (o.some(x => R(x) === R(a)) ? 0 : 2.2) : bije(s, a, k) ? 1.1 : S(k) === S(a) ? -1 : -2; }
      else { let kon = -2; for (const x of o) { const y = R(x) === R(k) ? (h.some(z => z !== k && R(z) === R(k)) ? 0 : 2) : bije(s, k, x) ? 1 : S(x) === S(k) ? -1 : -2; if (y > kon) kon = y; } v -= kon; }
      if (v > bv) { bv = v; b = k; } } return b; },
  etap: s => s.lewa.length > 1 ? 'kwak' : s.czesc ? 'soup' : 'duck', sam: s => s.lewa.length === 2 && G.ruchy(s).length === 1, tytul: (m, s) => s.czesc ? `część 2: bije najwyższa` : 'część 1: bije najniższa',
  poLewie(s, ja, kon) { const o = s.ost; if (!o || !o.w) return ''; const D = o.dob, kto = p => p === ja ? 'ty' : 'bot', wp = o.w.length > 1 ? `dwie lewy, ${o.w.join(' + ')} punkty` : pkt(o.w[0]); return wp + (D.length ? `; dobranie: ${D.map(x => `${kto(x.p)} ${x.jawna || x.p === ja || kon ? karta(x.k) : 'zakrytą'}`).join(', ')}` : ''); },
  zdarzenia(s, r, przed) { return r === 'duck' && s.ost && s.ost !== przed ? [`lewę bierze ${IM[s.ost.bierze]}; ${G.poLewie(s, 0, s.koniec)}`] : []; },
  etykieta: (s, r) => r === 'duck' ? (G.ruchy(s).length > 1 ? 'Duck: oddaję lewę' : 'Duck') : nazwa(r),
  wyjasnij: s => ['Wychodzisz dowolną kartą, drugi dokłada dowolną. Do koloru dokładać nie trzeba, ale bije tylko karta w kolorze wyjścia.', `Teraz bije ${s && s.czesc ? 'najwyższa (as najwyższy)' : 'najniższa (as najniższy)'}.`, 'Lewa z dwóch kart jednego koloru: 1 punkt. Z różnych kolorów: 2 punkty.', 'Kwak: para do karty wyjścia bierze lewę za 2. Wychodzący może dołożyć trzecią taką samą (kwak-kwak): wtedy drugi gra czwartą kartę. Czwarta taka sama zabiera obie lewy, każda inna oddaje obie wychodzącemu.', 'W pierwszej części zwycięzca bierze odkrytą kartę stosu, drugi następną, zakrytą.', 'Wynik rozdania to punkty z pierwszej części razy punkty z drugiej. Zero w jednej części to zero w całości.'],
  widok(s, ja, U) {
    const q = 1 - ja, o = !s.lewa.length && s.ost, t = o ? o.lewa : s.lewa, rz = (p, g) => `<span class="${o && o.bierze === p ? 'bierze' : ''}" style="grid-area:${g}">${t.filter(x => x.p === p).map(x => karta(x.k)).join(' ') || (!o && !s.koniec && s.tura === p ? '?' : '')}</span>`;
    const c = p => `część 1: <b>${s.pkt[0][p]}</b>${s.czesc ? ` · część 2: <b>${s.pkt[1][p]}</b> · razem ${s.pkt[0][p] * s.pkt[1][p]}` : ''}`, zn = s.zn[q], n = s.lewa.length;
    const pyt = !U.gram ? '' : n === 2 ? `Kwak! Dołóż trzecią ${ranga(R(s.lewa[0].k))} albo oddaj lewę.` : n === 3 ? `Kwak-kwak! Tylko czwarta ${ranga(R(s.lewa[0].k))} ratuje obie lewy. Inna karta: w kolorze ${ZNAK[S(s.lewa[2].k)]} oddajesz 1 punkt mniej.` : n ? `Bije ${s.czesc ? 'wyższa' : 'niższa'} ${ZNAK[S(s.lewa[0].k)]} albo para.` : 'Wychodzisz.';
    return { info: [], gracze: { [q]: { info: `${c(q)}<br>${zn.length ? `wiadomo, że ma ${sortuj(zn).map(karta).join(' ')}` : `na ręce ${kart(s.rece[q].length)}`}` }, [ja]: { info: c(ja) } }, srodek: `<div class="lewa dwie">${rz(q, 'n')}${rz(ja, 's')}</div>${s.stos.length ? `<div class="wynik">do wzięcia <span class="duza">${karta(s.stos[0])}</span> · w stosie ${s.stos.length}</div>` : ''}`, reka: U.reka(s.rece[ja]), pytanie: pyt };
  },
};
export default G;
