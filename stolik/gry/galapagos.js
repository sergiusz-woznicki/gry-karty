// Galapagos (David Parlett, 1995): licytacja o karty, meldunki, 13 lew z własnym atutem, na koniec zrzucanie kart, którymi się licytowało. Zasady: gry/wybrane/inne-galapagos.txt.
// Fazy: licytacja (naraz), wybor (kto wygrał: biorę odkrytą albo oddaję i biorę zakrytą), atut (obaj po kolei, od razu meldunki), lewy, zrzut. s.stos[0]: odkryta karta. s.lic[p]: karty zagrane w licytacji = ręka do zrzutu.
// s.zn[p]: karty z ręki p, które rywal na pewno zna (wzięte odkryte, zameldowane). s.pkt: punkty rozdania, s.pr: kto dostał premię za setkę.
import { S, R, K, karta, karty, ranga, usun, talia, ZNAK, sortuj, bez } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const N = ['Ty', 'Bot'], nazwa = k => ranga(R(k)) + ZNAK[S(k)], mow = (s, f) => { if (s.op) s.op.push(f()); }, czer = c => c === 1 || c === 2, star = c => c > 1;
// remis w licytacji: kolor odkrytej karty, potem barwa, potem „starszeństwo” (♠♥ albo ♣♦)
export function lepsza(a, b, t) { if (R(a) !== R(b)) return R(a) > R(b) ? 0 : 1; for (const f of [x => S(x) === S(t), x => czer(S(x)) === czer(S(t)), x => star(S(x)) === star(S(t))]) if (f(a) !== f(b)) return f(a) ? 0 : 1; return 0; }
export function meldunki(h, atu) {
  const W = [], po = [0, 1, 2, 3].map(c => { const t = Array(15).fill(-1); for (const k of h) if (S(k) === c) t[R(k)] = k; t[1] = t[14]; return t; });
  for (const t of po) { let od = 1; while (od < 15) { if (t[od] < 0) { od++; continue; } let d = od; while (d < 15 && t[d] >= 0) d++; const n = Math.min(13, d - od); if (n > 2) W.push({ k: t.slice(od, od + n), n: n === 3 ? 10 : n === 4 ? 20 : n * 10 }); od = d; } }
  for (let r = 2; r < 15; r++) { const g = po.filter(t => t[r] >= 0).map(t => t[r]); if (g.length === 4) W.push({ k: g, n: r === 2 ? 80 : r === 3 ? 60 : 40 }); else if (g.length === 3) W.push({ k: g, n: po[atu] && po[atu][r] < 0 ? 30 : 15 }); } return W;
}
const suma = W => W.reduce((a, x) => a + x.n, 0);
// druga karta b na pierwszą a: czy bije (atu każdy ma własny)
export function bije(a, b, atuA, atuB) { if (S(a) === S(b)) return R(b) > R(a); return S(b) === atuB && (S(a) !== atuA || R(b) > R(a)); }
// układy do zrzutu: jedna, 2-4 tej samej wartości, 3 i więcej po kolei; { t: 'x' | 's', n, r: wartość najwyższej, k }
export function uklady(h, pod = null) {
  const po = Array.from({ length: 15 }, () => []); for (const k of h) { po[R(k)].push(k); if (R(k) === 14) po[1].push(k); } const W = [];
  if (!pod || pod.t === 'x') for (let r = 2; r < 15; r++) { const g = po[r]; for (let m = 1; m < 1 << g.length; m++) { const k = g.filter((_, i) => m >> i & 1); if (!pod || (k.length === pod.n && r > pod.r)) W.push({ t: 'x', n: k.length, r, k }); } }
  if (!pod || pod.t === 's') for (let od = 1; od < 13; od++) { let T = [[]]; for (let r = od; r < 15 && po[r].length && r - od < 13; r++) { T = T.flatMap(t => po[r].map(k => [...t, k])); const n = r - od + 1; if (n > 2 && (!pod || (n === pod.n && r > pod.r))) for (const k of T) W.push({ t: 's', n, r, k }); if (T.length > 300 || (pod && n >= pod.n)) break; } }
  return W;
}
const jeden = L => { const w = new Map(); for (const r of L) { const x = typeof r === 'string' ? r : r.t + r.n + '_' + r.r; if (!w.has(x)) w.set(x, r); } return [...w.values()]; };
function premia(s, ile) { if (s.pr >= 0 || s.pr === -2) return; const a = s.pkt[0] >= 100, b = s.pkt[1] >= 100; if (a && b) { s.pr = -2; return; } if (!a && !b) return; const p = a ? 0 : 1; s.pr = p; s.pkt[p] += ile; mow(s, () => `premia za setkę ${N[p]} +${ile}`); }
// ile karta k jest warta na ręce h na oko (meldunki, lewy)
function wart(k, h) { const r = R(k), c = S(k); let v = r > 10 ? (r - 9) * .9 : r * .05, wys = 0, nis = 0, kol = 0, ta = 0; const ma = x => { for (const y of h) if (S(y) === c && (R(y) === x || (x === 1 && R(y) === 14))) return true; return false; }; for (const y of h) if (y !== k) { if (S(y) === c) kol++; if (R(y) === r) ta++; } while (ma(r + wys + 1)) wys++; const r0 = r === 14 && !wys && ma(2) ? 1 : r; while (r0 - nis - 1 > 0 && ma(r0 - nis - 1)) nis++; const n = wys + nis + 1; v += n > 4 ? 9 : n > 3 ? 6 : n > 2 ? 4 : n > 1 ? 1.4 : ma(r + 2) || ma(r - 2) ? .5 : 0; return v + [0, 1.2, 4.5, 7][ta] + kol * .35; }
const doKol = (s, p) => { const h = s.rece[p]; if (!s.lewa.length) return h.slice(); const f = h.filter(k => S(k) === S(s.lewa[0].k)); return f.length ? f : h.slice(); };
function koniecLicytacji(s) { s.faza = 'atut'; s.tura = s.ostatni; }

const G = {
  id: 'galapagos', nazwa: 'Galapagos', krotko: 'Licytujesz kartami o karty, meldujesz układy, grasz lewy z własnym atutem, a karty z licytacji zrzucasz na końcu (rozwinięcie GOPS)', plik: 'wybrane/inne-galapagos.txt',
  wersja: 'we dwoje z botem, bez jokerów. Meldunki i punkty liczy aplikacja. Karty z licytacji leżą odkryte (u autora zakryte, trzeba by je pamiętać).',
  opcje: [{ id: 'do', nazwa: 'Partia', lista: [[1, 'jedno rozdanie'], [500, 'do 500'], [1000, 'do 1000 (u autora)']] }],
  mecz: () => ({ n: 2 }), nazwy: () => N,
  rozdaj(m, l) { const t = tasuj(talia(2, 14), l); return { n: 2, rece: [t.splice(0, 13), t.splice(0, 13)], stos: t, lic: [[], []], zn: [[], []], braki: [[0, 0, 0, 0], [0, 0, 0, 0]], wyb: [null, null], atu: [-1, -1], mel: [null, null], lewa: [], lewy: [0, 0], zesz: [[], []], pod: null, pkt: [0, 0], cz: [[0, 0], [0, 0], [0, 0]], pr: -1, ost: null, ostatni: 0, tura: 0, faza: 'licytacja', pauza: 0, koniec: false, op: null }; },
  talia: () => talia(2, 14), karty: s => [...s.rece.flat(), ...s.stos, ...s.lic.flat(), ...s.lewa.map(x => x.k), ...s.zesz.flat()],
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura; if (s.faza === 'licytacja') return s.rece[p].slice(); if (s.faza === 'wybor') return ['biore', 'oddaje']; if (s.faza === 'atut') return ['atu3', 'atu2', 'atu1', 'atu0']; if (s.faza === 'lewy') return doKol(s, p);
    return [...uklady(s.lic[p], s.pod), ...(s.pod ? ['pas'] : [])];
  },
  graj(s, r) {
    const p = s.tura, q = 1 - p;
    if (s.faza === 'licytacja') { s.wyb[p] = r; if (!p) { s.tura = 1; return; } const w = s.wyb; s.wyb = [null, null]; const zw = lepsza(w[0], w[1], s.stos[0]); w.forEach((k, i) => { usun(s.rece[i], k); s.lic[i].push(k); const j = s.zn[i].indexOf(k); if (j >= 0) s.zn[i].splice(j, 1); }); s.ost = { w, zw, t: s.stos[0] }; s.pauza++; s.faza = 'wybor'; s.tura = zw; return; }
    if (s.faza === 'wybor') { const [a, b] = s.stos.splice(0, 2), g = r === 'biore' ? p : q; s.rece[g].push(a); s.zn[g].push(a); s.rece[1 - g].push(b); s.ostatni = 1 - g; mow(s, () => r === 'biore' ? `bierze ${karta(a)}, zakryta dla: ${N[q]}` : `oddaje ${karta(a)}, sam bierze zakrytą`); s.tura = 0; s.faza = 'licytacja'; if (!s.stos.length) koniecLicytacji(s); return; }
    if (s.faza === 'atut') { const c = +r[3], W = meldunki(s.rece[p], c); s.atu[p] = c; s.mel[p] = W; for (const x of W) for (const k of x.k) if (!s.zn[p].includes(k)) s.zn[p].push(k); s.pkt[p] += suma(W); s.cz[0][p] = suma(W); mow(s, () => `atut ${ZNAK[c]}, ${W.length ? `meldunki ${W.map(x => `${karty(x.k)} (${x.n})`).join(', ')}: razem ${suma(W)}` : 'bez meldunków'}`);
      if (s.atu[q] < 0) { s.tura = q; return; } premia(s, 100); s.tura = s.ostatni; s.faza = 'lewy'; s.pauza++; return; }
    if (s.faza === 'lewy') { usun(s.rece[p], r); const j = s.zn[p].indexOf(r); if (j >= 0) s.zn[p].splice(j, 1); if (s.lewa.length && S(r) !== S(s.lewa[0].k)) s.braki[p][S(s.lewa[0].k)] = 1; if (!s.lewa.length) { s.ost = null; s.lewa.push({ p, k: r }); s.tura = q; return; }
      const a = s.lewa[0], w = bije(a.k, r, s.atu[q], s.atu[p]) ? p : q; s.lewy[w]++; s.zesz[w].push(a.k, r); s.ost = { lewa: [a, { p, k: r }], bierze: w }; s.lewa = []; s.tura = w; s.pauza++; if (s.rece[p].length) return;
      for (const i of [0, 1]) { const n = s.lewy[i] * (s.lewy[i] % 2 ? 10 : 5); s.pkt[i] += n; s.cz[1][i] = n; } premia(s, 50); s.faza = 'zrzut'; return; }
    s.ost = null; if (r === 'pas') { mow(s, () => 'pas'); s.pod = null; s.tura = q; return; }
    for (const k of r.k) { usun(s.lic[p], k); s.zesz[p].push(k); } s.pod = { t: r.t, n: r.n, r: r.r, k: r.k }; mow(s, () => `zrzuca ${karty(r.k)}`);
    if (!s.lic[p].length) { const n = s.lic[q].length * 10; s.pkt[p] += n; s.cz[2][p] = n; premia(s, 30); s.koniec = true; s.pauza++; return; } s.tura = q;
  },
  naraz: s => s.faza === 'licytacja', miesza: s => s.faza === 'licytacja', jawny: s => s.faza !== 'licytacja', sam: s => s.faza === 'zrzut' && s.pod && G.ruchy(s).length === 1,
  wynik(s) { const c = s.cz, pr = [0, 1].map(p => s.pkt[p] - c[0][p] - c[1][p] - c[2][p]), w = (n, x) => `<br>${n} ${x[0]} : ${x[1]}`; return { punkty: s.pkt.slice(), opis: `<strong>${s.pkt[0] === s.pkt[1] ? 'Remis' : s.pkt[0] > s.pkt[1] ? 'Rozdanie dla ciebie' : 'Rozdanie dla bota'} ${s.pkt[0]} : ${s.pkt[1]}</strong>${w('meldunki', c[0])}${w('lewy', c[1])}${w('zrzut', c[2])}${pr[0] + pr[1] ? w('premia', pr) : ''}` }; },
  koniecMeczu(m) { if (!m.nr) return null; const [a, b] = m.punkty, prog = +m.o.do || 1; if (prog > 1 && Math.max(a, b) < prog) return null; const t = a === b ? 'Remis' : a > b ? 'Wygrana' : 'Przegrana', x = Math.min(a, b), k = prog < 1000 || a === b || x >= 1000 ? '' : x < 500 ? ', poczwórna' : x < 750 ? ', potrójna' : ', podwójna'; return { wygrana: a === b ? null : a > b, tekst: `${t} ${a} : ${b}${k}` }; },
  losuj(s, ja, l) { const d = kopia(s), q = 1 - ja, H = d.rece[q], zn = d.zn[q], u = tasuj([...bez(H, zn), ...d.stos.slice(1)], l), odk = d.stos.slice(0, 1), n = H.length - zn.length; if (s.faza === 'licytacja' || s.faza === 'wybor') { d.rece[q] = [...zn, ...u.splice(0, n)]; d.stos = [...odk, ...u]; } if (d.wyb[q] !== null) { d.tura = q; d.wyb[q] = G.szybki(d, d.rece[q], l); d.tura = s.tura; } return d; },
  ocena(s) { const v = s.pkt[0] - s.pkt[1]; return [v, -v]; },
  kandydaci(s, L) { if (s.faza === 'zrzut') return jeden(L); if (s.faza !== 'licytacja') return L; const p = s.tura, h = s.rece[p]; return L.map(k => [k, wart(k, h)]).sort((a, b) => a[1] - b[1]).slice(0, 8).map(x => x[0]); },
  szybki(s, L, l) {
    const p = s.tura, q = 1 - p, h = s.rece[p]; if (L.length === 1) return L[0];
    if (s.faza === 'licytacja') { const t = s.stos[0], chce = Math.abs(wart(t, [...h, t]) - 2.6) * .9; let b = L[0], bv = -99; for (const k of L) { const v = chce * (R(k) - 2) / 12 - wart(k, h) + l() * .8; if (v > bv) { bv = v; b = k; } } return b; }
    if (s.faza === 'wybor') return wart(s.stos[0], [...h, s.stos[0]]) + .5 * wart(s.stos[0], [...s.zn[q], s.stos[0]]) * .5 > 2.7 ? 'biore' : 'oddaje';
    if (s.faza === 'atut') { let b = L[0], bv = -1; for (const r of L) { const c = +r[3]; let v = suma(meldunki(h, c)) * .8 + l(); for (const k of h) if (S(k) === c) v += 8 + R(k) * .5; if (v > bv) { bv = v; b = r; } } return b; }
    if (s.faza === 'lewy') { if (l() < .1) return L[Math.floor(l() * L.length)]; const c = k => R(k) + (S(k) === s.atu[p] ? 14 : 0); let b = L[0], bv = 99; if (s.lewa.length) { const a = s.lewa[0].k; for (const k of L) { const v = c(k) + (bije(a, k, s.atu[q], s.atu[p]) ? 0 : 40); if (v < bv) { bv = v; b = k; } } if (bv >= 40) for (const k of L) if (c(k) < c(b)) b = k; return b; }
      for (const k of L) { let pada = 0, kol = false; for (const x of s.rece[q]) if (S(x) === S(k)) { kol = true; if (R(x) > R(k)) pada = 1; } if (!kol) for (const x of s.rece[q]) if (bije(k, x, s.atu[p], s.atu[q])) pada = 1; const v = (pada ? 30 : 0) + (pada ? R(k) : -R(k)) + (S(k) === s.atu[p] ? 8 : 0) + l() * 3; if (v < bv) { bv = v; b = k; } } return b; }
    const J = jeden(L); let b = J[0], bv = -99; for (const r of J) { const v = r === 'pas' ? .2 + l() * .5 : r.k.length === s.lic[p].length ? 99 : r.n * 1.6 - r.r * .22 + l() * 1.5 - (r.t === 's' ? r.k.filter(k => s.lic[p].filter(x => R(x) === R(k)).length > 1).length * .5 : 0) + (s.pod ? 1 : 0); if (v > bv) { bv = v; b = r; } } return b;
  },
  tokeny: (s, r) => r.k.map(k => 'k' + k), etap: s => s.faza, jednostka: 'punkty', tytul: (m, s) => ({ licytacja: `licytacja ${14 - s.stos.length / 2}/13`, wybor: `licytacja ${14 - s.stos.length / 2}/13`, atut: 'atuty i meldunki', lewy: `lewa ${Math.min(13, s.lewy[0] + s.lewy[1] + 1)}/13`, zrzut: 'zrzut' })[s.faza],
  opis(s, r) { if (s.faza === 'licytacja') return ''; if (s.faza === 'lewy') return null; const d = kopia(s); d.op = []; G.graj(d, r); return d.op.join(', '); },
  zdarzenia(s, r, przed) { const o = s.ost; if (!o || o === przed || !o.w) return []; return [`${N[0]} ${karta(o.w[0])}, ${N[1]} ${karta(o.w[1])} o ${karta(o.t)}: ${o.zw ? 'wygrywa bot' : 'wygrywasz'}${R(o.w[0]) === R(o.w[1]) ? ' (równe: bliższa kolorem)' : ''}`]; },
  etykieta(s, r) { return typeof r === 'number' ? nazwa(r) : typeof r === 'object' ? `Zrzuć ${r.k.map(nazwa).join(' ')}` : r === 'pas' ? 'Pas' : r === 'biore' ? `Biorę ${nazwa(s.stos[0])}` : r === 'oddaje' ? `Oddaję ${nazwa(s.stos[0])}, biorę zakrytą` : `Atut ${ZNAK[+r[3]]} (meldunki ${suma(meldunki(s.rece[s.tura], +r[3]))})`; },
  potwierdz: (s, r) => G.etykieta(s, r),
  wyjasnij: s => ['Licytacja: obaj kładziecie po karcie. Wyższa wygrywa i wybiera: odkryta karta dla siebie, a następna, zakryta, dla drugiego, albo odwrotnie. Przy równych wygrywa kolor odkrytej karty, potem barwa, potem ♠♥ przeciw ♣♦ tak jak odkryta.', 'Karty z licytacji odkładasz. To twoja ręka do ostatniej części, więc za wysokie i pasujące do siebie nie są stracone.', 'Meldunki po licytacji. Po kolei w jednym kolorze: 3 karty 10, 4 karty 20, 5 kart 50, dalej po 10 za kartę. Trzy tej samej wartości 15 (30, gdy brakuje karty w twoim atucie), cztery 40, cztery trójki 60, cztery dwójki 80. As stoi przed dwójką i za królem.',
    'Lewy: każdy ma własny atut. Do koloru trzeba dołożyć. Atut bije inne kolory, ale atut przeciwnika tylko wtedy, gdy jest od niego wyższy.', 'Kto ma nieparzystą liczbę lew, dostaje po 10 za lewę, drugi po 5.', 'Zrzut: pojedyncza karta, karty tej samej wartości albo co najmniej trzy po kolei (kolory bez znaczenia). Przebijasz tyloma samymi kartami tego samego rodzaju, wyższymi, albo pasujesz i drugi zaczyna od nowa. Kto pierwszy bez kart, dostaje 10 za każdą kartę przeciwnika.', 'Setka: kto sam pierwszy ma 100 punktów w rozdaniu, dostaje premię: po meldunkach 100, po lewach 50, po zrzucie 30.'],
  widok(s, ja, U) {
    const q = 1 - ja, po = t => t.slice().sort((a, b) => R(a) - R(b) || S(a) - S(b)), lista = t => t.length ? po(t).map(karta).join(' ') : '—', f = s.faza, zr = f === 'zrzut', H = s.rece[ja];
    const inf = p => `<b>${s.pkt[p]}</b> pkt${s.atu[p] >= 0 ? ` · atut ${`<span class="k${s.atu[p]}">${ZNAK[s.atu[p]]}</span>`}` : ''}${f === 'lewy' || zr ? ` · lewy ${s.lewy[p]}` : ''}<br>${zr ? (p === q ? `do zrzucenia ${lista(s.lic[p])}` : '') : `z licytacji ${lista(s.lic[p])}`}${p === q && !zr && s.zn[q].length ? `<br>na pewno ma ${sortuj(s.zn[q]).map(karta).join(' ')}` : ''}`;
    const o = s.ost && s.ost.lewa && !s.lewa.length ? s.ost : null, srodek = f === 'licytacja' || f === 'wybor' ? `<div class="wynik">do wzięcia <span class="duza">${karta(s.stos[0])}</span></div>` : f === 'lewy' || (o && zr) ? U.lewa(2, (o ? o.lewa : s.lewa).map(x => ({ ...x, p: x.p === ja ? 0 : 1 })), { bierze: o ? (o.bierze === ja ? 0 : 1) : -1, tura: o ? -1 : s.tura === ja ? 0 : 1 }) + (zr ? `<div class="wynik">za lewy: ty ${s.cz[1][ja]}, bot ${s.cz[1][q]}${s.pr >= 0 && s.pkt[s.pr] - s.cz[0][s.pr] - s.cz[1][s.pr] === 50 ? `, premia za setkę ${s.pr === ja ? 'ty' : 'bot'} 50` : ''}</div>` : '') : zr && !s.koniec ? `<div class="wynik">${s.pod ? `leży ${karty(s.pod.k)}` : 'nowe zrzucanie'}</div>` : '';
    const pyt = !U.gram ? '' : { licytacja: `Którą kartą licytujesz o ${karta(s.stos[0])}? Ta karta wróci do ciebie dopiero na zrzut.`, wybor: `Wygrywasz licytację: bierzesz ${karta(s.stos[0])} czy zakrytą?`, atut: 'Wybierz swój atut.', lewy: s.lewa.length ? 'Dołóż do koloru, jeśli możesz.' : 'Wychodzisz.', zrzut: s.pod ? 'Przebij takim samym, wyższym układem albo pasuj.' : 'Zacznij: jedna karta, kilka tej samej wartości albo co najmniej trzy po kolei.' }[f];
    return { info: [], gracze: { [q]: { info: inf(q) }, [ja]: { info: inf(ja) } }, srodek, reka: zr ? `<div class="karty">${po(s.lic[ja]).map(k => U.kz(k)).join('')}</div>` : U.reka(H), pytanie: pyt };
  },
};
export default G;
