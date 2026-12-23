// Industry (Scott Huntington, Femtitvå 1.2, s. 4-5; z Race for the Galaxy): karta to budynek albo pieniądze, kolor mówi, co budynek daje. Zasady: gry/wybrane/inne-industry.txt, symulacja dróg: sim/industry.mjs.
// s.m[p]: karty w mieście. Fazy: buduj (karta z ręki staje w mieście, s.dlug rośnie), plac (karty z ręki, aż dług zniknie; nadpłata zostaje w s.kasa do końca tury). s.ile: budynki w tej turze.
import { S, R, karta, ranga, usun, talia, ZNAK, kart } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const BANK = 0, FAB = 1, DOM = 2, BIURO = 3, KOLEJ = [BIURO, FAB, BANK, DOM]; const NAZ = ['bank', 'fabryka', 'dom', 'biuro'], WIELE = ['banki', 'fabryki', 'domy', 'biura'];
export const pien = k => R(k) === 14 ? 1 : Math.min(10, R(k)), suma = t => t.reduce((a, k) => a + pien(k), 0), ma = (s, p, c) => { let n = 0; for (const k of s.m[p]) if (S(k) === c) n++; return n; };
export const koszt = (s, p) => Math.max(0, 10 - ma(s, p, BANK)), dobiera = (s, p) => Math.min(s.stos.length, s.v === 'szersza' ? 4 : 99, ma(s, p, BIURO));
// punkty: [za budynki, za przewagi]
export function punkty(s) { const w = [[0, 0], [0, 0]]; for (let c = 0; c < 4; c++) { const a = ma(s, 0, c), b = ma(s, 1, c), x = c === DOM ? (s.v === 'szersza' ? 3 : 2) : 1; w[0][0] += a * x; w[1][0] += b * x; if (a !== b) w[a > b ? 0 : 1][1] += 5; } return w; }
const razem = s => punkty(s).map(x => x[0] + x[1]), nazwa = k => ranga(R(k)) + ZNAK[S(k)], mow = (s, f) => { if (s.op) s.op.push(f()); };
// ile wart jest budynek koloru c na oko: na początku i pod koniec stosu (wagi z sim/industry.mjs)
const WAGI = { org: [[.4, 1.6, .7, 6.4], [2.2, 3.5, 3.1, 2.6]], szersza: [[2.1, 1.6, 2, 4.9], [1.1, 3, 2.7, .7]] };
function wart(s, p, c) { const f = Math.min(1, s.stos.length / 42), W = WAGI[s.v]; let v = W[0][c] * f + W[1][c] * (1 - f); if (s.stos.length <= 6) { const a = ma(s, p, c), b = ma(s, 1 - p, c); v = (c === DOM ? (s.v === 'szersza' ? 3 : 2) : 1) + (a === b || a + 1 === b ? 5 : 0); } else if (c === BIURO && s.v === 'szersza' && ma(s, p, BIURO) >= 4) v *= .4; return v; }
function koniecTury(s) { const p = s.tura, n = dobiera(s, p); s.kasa = 0; s.ile = 0; if (n) { s.rece[p].push(...s.stos.splice(0, n)); mow(s, () => `dobiera ${n}${s.stos.length ? '' : ', stos się skończył'}`); } else mow(s, () => 'kończy turę'); if (!s.stos.length) { s.koniec = true; s.pauza++; return; } s.tura = 1 - p; }

const G = {
  id: 'industry', nazwa: 'Industry', krotko: 'Budujesz miasto: każda karta to budynek albo pieniądze na inny budynek, a kolor mówi, co budynek ci daje (w stronę Race for the Galaxy)', plik: 'wybrane/inne-industry.txt',
  wersja: 'we dwoje z botem. Koszt, dobieranie i punkty liczy aplikacja.',
  opcje: [{ id: 'v', nazwa: 'Wersja', lista: [['org', 'oryginał'], ['szersza', 'wyrównana: 2 biura na start, dobierasz do 4, dom za 3, drugi gracz zaczyna z 4 kartami']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }),
  rozdaj(m, l) { const v = m.o.v || 'org', b = v === 'szersza' ? 2 : 1, piki = tasuj(talia(2, 14, [BIURO]), l), kara = tasuj(talia(2, 14, [FAB]), l), M = [0, 1].map(() => [...piki.splice(0, b), kara.pop()]), t = tasuj(talia(2, 14).filter(k => !M.flat().includes(k)), l); return { n: 2, v, m: M, rece: [0, 1].map(p => t.splice(0, v === 'szersza' && p !== m.start ? 4 : 3)), stos: t, odrz: [], faza: 'buduj', kasa: 0, dlug: 0, ile: 0, start: m.start, tura: m.start, pauza: 0, koniec: false, op: null }; },
  talia: () => talia(2, 14), karty: s => [...s.m.flat(), ...s.rece.flat(), ...s.stos, ...s.odrz],
  ruchy(s) { if (s.koniec) return []; const p = s.tura, h = s.rece[p]; if (s.faza === 'plac') return h.slice(); const c = koszt(s, p), mam = s.kasa + suma(h); return [...(s.ile < ma(s, p, FAB) ? h.filter(k => mam - pien(k) >= c) : []), 'koniec']; },
  graj(s, r) { const p = s.tura; if (r === 'koniec') { koniecTury(s); return; } usun(s.rece[p], r);
    if (s.faza === 'buduj') { const c = koszt(s, p); s.m[p].push(r); s.ile++; mow(s, () => `buduje ${karta(r)} (${NAZ[S(r)]}) za ${c}`); const z = Math.min(c, s.kasa); s.kasa -= z; s.dlug = c - z; if (s.dlug) s.faza = 'plac'; return; }
    s.odrz.push(r); mow(s, () => `płaci ${karta(r)}`); const x = pien(r); if (x >= s.dlug) { s.kasa = x - s.dlug; s.dlug = 0; s.faza = 'buduj'; } else s.dlug -= x; },
  jawny: () => true, sam: s => s.faza === 'buduj' && s.ile > 0 && G.ruchy(s).length === 1,
  wynik(s) { const P = punkty(s), w = razem(s); return { punkty: w, opis: `<strong>${w[0] === w[1] ? 'Remis' : w[0] > w[1] ? 'Wygrywasz' : 'Przegrywasz'} ${w[0]} : ${w[1]}</strong><br>budynki ${P[0][0]} : ${P[1][0]}<br>przewagi w kolorach ${P[0][1]} : ${P[1][1]}` }; },
  koniecMeczu: m => { if (!m.nr) return null; const [a, b] = m.punkty; return { wygrana: a === b ? null : a > b, tekst: `${a === b ? 'Remis' : a > b ? 'Wygrana' : 'Przegrana'} ${a} : ${b}` }; },
  losuj(s, ja, l) { const d = kopia(s), q = 1 - ja, u = tasuj([...d.rece[q], ...d.stos], l); d.rece[q] = u.splice(0, d.rece[q].length); d.stos = u; return d; },
  ocena(s) { const w = razem(s), d = w[0] - w[1], v = d + Math.sign(d) * 6; return [v, -v]; },
  // w kolorze buduje się najniższą kartą (wysokie to pieniądze); płaci się najmniejszą, która wystarczy, albo mniejszymi
  kandydaci(s, L) { const M = new Map(); if (s.faza === 'buduj') { for (const k of L) if (typeof k === 'number') { const x = M.get(S(k)); if (x === undefined || pien(k) < pien(x)) M.set(S(k), k); } return [...M.values(), 'koniec']; } const p = s.tura; let dosc = null; const W = []; for (const k of L) { const x = pien(k); if (x >= s.dlug) { if (dosc === null || x < pien(dosc) || (x === pien(dosc) && wart(s, p, S(k)) < wart(s, p, S(dosc)))) dosc = k; } else { const y = M.get(x); if (y === undefined || wart(s, p, S(k)) < wart(s, p, S(y))) M.set(x, k); } } const T = [...M.values()].sort((a, b) => pien(b) - pien(a)); return dosc === null ? T.slice(0, 5) : [dosc, ...T.slice(0, 3)]; },
  szybki(s, L, l) { const p = s.tura; if (L.length === 1) return L[0];
    if (s.faza === 'buduj') { const kon = s.stos.length <= dobiera(s, p) + 3, c = koszt(s, p); let b = 'koniec', bv = kon ? 0 : c * .16 + .3; for (const k of L) if (k !== 'koniec') { const v = wart(s, p, S(k)) - (kon ? .02 : .16) * pien(k) + l() * 1.2; if (v > bv) { bv = v; b = k; } } return b; }
    let b = L[0], bv = 99; for (const k of L) { const x = pien(k), v = (x >= s.dlug ? x - s.dlug : 6 + s.dlug - x) + wart(s, p, S(k)) * .35 + l() * .5; if (v < bv) { bv = v; b = k; } } return b; },
  etap: s => s.faza, jednostka: 'punkty', bezPunktow: true, tytul: (m, s) => s.koniec ? 'koniec' : `w stosie ${kart(s.stos.length)}`,
  opis(s, r) { const d = kopia(s); d.op = []; G.graj(d, r); return d.op.join(', '); },
  etykieta(s, r) { const p = s.tura; if (r === 'koniec') { const n = dobiera(s, p); return n ? `Koniec tury (dobierasz ${n})` : 'Koniec tury'; } return s.faza === 'plac' ? `Zapłać ${nazwa(r)} (${pien(r)})` : `Zbuduj ${nazwa(r)} (${NAZ[S(r)]}) za ${koszt(s, p)}`; }, potwierdz: (s, r) => G.etykieta(s, r),
  wyjasnij: s => ['Karta z ręki to budynek albo pieniądze. Najpierw wybierasz, co budujesz, potem karty, którymi płacisz. As jest wart 1, figury po 10. Nadpłata przechodzi na następny budynek w tej samej turze, potem przepada.', '♠ biuro: na koniec tury dobierasz kartę za każde biuro' + (s && s.v === 'szersza' ? ', najwyżej 4.' : '.') + ' ♦ fabryka: za każdą możesz postawić w turze jeden budynek, nowa działa od razu.', `♣ bank: budynki kosztują o 1 mniej, zaczynasz od 10. ♥ dom: nic nie robi, ale daje ${s && s.v === 'szersza' ? 3 : 2} punkty, inne budynki po 1.`, 'Na końcu +5 w każdym kolorze dla tego, kto ma go więcej w mieście. Liczby na kartach w mieście nic nie znaczą.', 'Gra kończy się, gdy ktoś weźmie ostatnią kartę stosu. Drugi nie ma już tury.'],
  widok(s, ja, U) {
    const q = 1 - ja, w = razem(s), p = s.tura, daje = (c, x) => c === BANK ? `koszt ${koszt(s, x)}` : c === FAB ? `buduje do ${ma(s, x, FAB)}` : c === DOM ? `po ${s.v === 'szersza' ? 3 : 2} pkt` : `${kart(s.v === 'szersza' ? Math.min(4, ma(s, x, BIURO)) : ma(s, x, BIURO))} co turę`;
    const pole = (c, x) => { const n = ma(s, x, c), o = ma(s, 1 - x, c); return `<span class="pole${n > o ? ' wiecej' : ''}"><b>${n}</b><small>${daje(c, x)}</small></span>`; };
    const tab = `<div class="miasta"><i></i>${KOLEJ.map(c => `<span class="nagl"><span class="k${c}">${ZNAK[c]}</span>${U.mocKol(c)}<br>${WIELE[c]}</span>`).join('')}<i>bot</i>${KOLEJ.map(c => pole(c, q)).join('')}<i>ty</i>${KOLEJ.map(c => pole(c, ja)).join('')}</div>`;
    const pyt = !U.gram ? '' : s.faza === 'plac' ? `Do zapłaty jeszcze <b>${s.dlug}</b>. Wskaż kartę, którą płacisz (as 1, figura 10).` : G.ruchy(s).length === 1 ? (s.ile < ma(s, p, FAB) ? `Nie stać cię na budynek (koszt ${koszt(s, p)}).` : 'Więcej budynków w tej turze nie postawisz.') : `Wskaż kartę, którą budujesz za <b>${koszt(s, p)}</b>${s.kasa ? ` (zostało ci ${s.kasa} z poprzedniej zapłaty)` : ''}, albo skończ turę. Budynki w tej turze: ${s.ile} z ${ma(s, p, FAB)}.`;
    return { info: [], gracze: { [q]: { info: `teraz <b>${w[q]}</b> pkt · na ręce ${kart(s.rece[q].length)}` }, [ja]: { info: `teraz <b>${w[ja]}</b> pkt` } }, srodek: tab, reka: U.reka(s.rece[ja]), pytanie: pyt };
  },
};
export default G;
