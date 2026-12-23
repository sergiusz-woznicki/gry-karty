// Feast Regale (Ákos Plesznivy), solo: sadzasz dwanaście figur przy stole i przebierasz potrawy, aż każda będzie zadowolona. Zasady: gry/wybrane/solo-feast-regale.txt, sim/uczta.mjs.
import { S, R, K, talia, karta, kolor, ranga, ile_ } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
// krzesła 0-11 zgodnie z zegarem: 0 lewy szczyt, 1-5 góra, 6 prawy szczyt, 7-11 dół od prawej; potrawy 0-4 od lewej
export const naprzeciw = i => i === 0 ? 6 : i === 6 ? 0 : 12 - i, SASIEDZI = Array.from({ length: 12 }, (_, i) => [(i + 11) % 12, (i + 1) % 12, naprzeciw(i)]), potrawa = i => i === 0 ? 0 : i === 6 ? 4 : i < 6 ? i - 1 : 11 - i;
const POTRAWY = [0, 1, 2, 3].flatMap(x => [1, 3, 5, 7, 9, 10].map(r => K(x, r))), GOSCIE = talia(11, 13), figura = k => R(k) > 10, wierzch = c => c[c.length - 1];
// skrót stanu do liczenia: m wierzchy krzeseł, w ile kart na krześle, p potrawy, g goście (0 = wolne), F i Q kolejki, o wariant, l ostatnio położona [karta, krzesło albo -1]
const skrot = s => ({ m: s.m.map(wierzch), w: s.m.map(c => c.length), p: s.p.map(wierzch), g: s.g.slice(), F: s.kf, Q: s.kg, v: s.o.wariant });
/** Czego brakuje gościowi na krześle i (pusta lista = zadowolony). */
export function braki(x, i) {
  const k = x.g[i], r = R(k), c = S(k), B = [], N = SASIEDZI[i], dama = j => x.g[j] && R(x.g[j]) === 12;
  if (r === 13) { if (N.some(j => R(x.m[j]) > R(x.m[i]))) B.push('niski tron'); if (x.v === 'trony' && x.w[i] < 2) B.push('1 karta'); }
  else if (r === 12) { let n = (S(x.m[i]) === c) + (S(x.p[potrawa(i)]) === c); for (const j of N) n += (S(x.m[j]) === c) + (x.g[j] && S(x.g[j]) === c ? 1 : 0); if (n < 3) B.push(kolor(c) + n + '/3'); if (N.some(dama)) B.push(`przy ${ranga(12)}`); }
  else { if (R(x.m[i]) > 5) B.push('wysoko'); if (!N.some(dama)) B.push(`bez ${ranga(12)}`); if (x.v === 'paczka') { const W = x.g.flatMap((q, j) => q && R(q) === 11 ? [j] : []), z = new Set([i]), st = [i]; while (st.length) for (const j of SASIEDZI[st.pop()]) if (W.includes(j) && !z.has(j)) { z.add(j); st.push(j); } if (z.size < W.length) B.push('osobno'); } }
  return B; }
const zadowoleni = x => { let n = 0; for (let i = 0; i < 12; i++) if (x.g[i] && !braki(x, i).length) n++; return n; };
// ocena w połowie drogi: każdy brak odejmuje część gościa
const postep = x => { let v = 0; for (let i = 0; i < 12; i++) if (x.g[i]) v += 1 - CZESC * Math.min(2, braki(x, i).length); return v; }, CZESC = .4;
const doPolozenia = x => { const a = x.F.length, b = x.Q.length; return a && a === b ? (x.v === 'cierpliwosc' ? [x.F[0], x.Q[0]] : [x.F[0]]) : a > b ? [x.F[0]] : b ? [x.Q[0]] : []; };
const polozenia = x => doPolozenia(x).flatMap(k => [...x.g.flatMap((g, i) => g ? [] : [{ k, d: 'm' + i }]), ...(figura(k) ? [] : x.p.map((_, i) => ({ k, d: 'p' + i })))]);
function przesiadki(x, k, gdzie) { const L = [], w = i => x.g[i] && x.g[i] !== k && (S(x.g[i]) === S(k) || (x.v === 'zwinni' && figura(k) && SASIEDZI[gdzie].includes(i)));
  for (let i = 0; i < 12; i++) if (w(i)) for (let j = 0; j < 12; j++) if (!x.g[j] && (x.v !== 'ciasno' || SASIEDZI[i].includes(j))) L.push({ g: x.g[i], d: 'm' + j }); return L; }
// plan: wiązka najlepszych ustawień aż do końca uczty; ruchy planu zostają w pamięci
const kl = s => [s.faza, s.o.wariant, s.m.map(c => c.join('.')), s.p.map(c => c.join('.')), s.g, s.kf.length, s.kg.length, s.l].join('|'), PLAN = new Map();
export function plan(s0, W = 250) {
  const k0 = kl(s0); if (PLAN.has(k0)) return PLAN.get(k0); const l = los(7);
  const po = (x, r) => { const i = +r.d.slice(1), y = { ...x, m: x.m, w: x.w, p: x.p, g: x.g }; if (figura(r.k)) { y.g = x.g.slice(); y.g[i] = r.k; y.Q = x.Q.slice(1); } else { if (r.d[0] === 'm') { y.m = x.m.slice(); y.m[i] = r.k; y.w = x.w.slice(); y.w[i]++; } else { y.p = x.p.slice(); y.p[i] = r.k; } y.F = x.F.slice(1); } return y; };
  const siad = (y, r) => { const g = y.g.slice(); g[g.indexOf(r.g)] = 0; g[+r.d.slice(1)] = r.g; return { ...y, g }; };
  const zPrzes = (y, k, gdzie, od, r1, D) => { const P = przesiadki(y, k, gdzie); D.push([y, { od, r: [...r1, ...(P.length ? ['bez'] : [])] }]); for (const r of P) D.push([siad(y, r), { od, r: [...r1, r] }]); };
  const wybierz = D => { const M = new Map(); for (const [y, sl] of D) { const k = y.m.join() + y.p + '|' + y.g + (y.v === 'trony' ? '|' + y.w : '') + y.F.length; if (!M.has(k)) M.set(k, { y, sl, v: postep(y) + l() * .9 }); } return [...M.values()].sort((a, b) => b.v - a.v).slice(0, W); };
  let B; const x0 = skrot(s0); if (s0.faza === 'przesiadka') { const D = []; zPrzes(x0, s0.l[0], s0.l[1], null, [], D); B = wybierz(D); } else B = [{ y: x0, sl: null }];
  while (B[0].y.F.length || B[0].y.Q.length) { const D = []; for (const b of B) for (const r of polozenia(b.y)) zPrzes(po(b.y, r), r.k, +r.d.slice(1), b.sl, [r], D); B = wybierz(D); }
  let naj = B[0], v = -1; for (const b of B) { const q = zadowoleni(b.y); if (q > v) { v = q; naj = b; } }
  const dr = []; for (let q = naj.sl; q; q = q.od) dr.unshift(...q.r); if (PLAN.size > 3000) PLAN.clear(); const t = kopia(s0); for (const r of dr) { PLAN.set(kl(t), { r, v }); G.graj(t, r); } return PLAN.get(k0) || null; }
const NAZ = { zwykla: 'zwykła', cierpliwosc: 'łatwiej: cierpliwość', zwinni: 'łatwiej: zwinni goście', ciasno: 'trudniej: ciasno', trony: 'trudniej: wysokie trony', paczka: 'trudniej: paczka waletów' };
const G = {
  id: 'feast', nazwa: 'Feast Regale', krotko: 'Uczta: sadzasz figury przy stole, każda ma swoje wymagania co do krzesła, potraw i sąsiadów', plik: 'wybrane/solo-feast-regale.txt',
  wersja: 'gra solo z oryginału, ułatwienia i utrudnienia po jednym naraz (bez matriarchatu: prawie nigdy się nie układa). Aplikacja pilnuje, komu czego brakuje. Odmiany dla 2-4 osób na Stoliku nie ma.',
  opcje: [{ id: 'wariant', nazwa: 'Trudność', lista: Object.entries(NAZ) }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const f = tasuj(POTRAWY.slice(), l), q = tasuj(GOSCIE.slice(), l), s = { n: 1, o: m.o, m: f.splice(0, 12).map(k => [k]), p: f.splice(0, 5).map(k => [k]), g: Array(12).fill(0), kf: f, kg: q, faza: 'karta', l: null, ost: null, tura: 0, pauza: 0, koniec: false, wygrana: false };
    for (const i of [0, 2, 4, 6, 9]) s.g[i] = q.shift(); return s; },
  ruchy: s => s.koniec ? [] : s.faza === 'karta' ? polozenia(skrot(s)) : [...przesiadki(skrot(s), ...s.l), 'bez'],
  graj(s, r) { s.ost = r;
    if (s.faza === 'karta') { const i = +r.d.slice(1); if (figura(r.k)) { s.kg.shift(); s.g[i] = r.k; } else { s.kf.shift(); s[r.d[0]][i].push(r.k); } s.l = [r.k, r.d[0] === 'm' ? i : -1]; if (przesiadki(skrot(s), ...s.l).length) { s.faza = 'przesiadka'; return; } }
    else if (r !== 'bez') { s.g[s.g.indexOf(r.g)] = 0; s.g[+r.d.slice(1)] = r.g; }
    s.faza = 'karta'; s.l = null; if (!s.kf.length && !s.kg.length) { s.koniec = true; s.wygrana = zadowoleni(skrot(s)) === 12; } },
  wynik(s) { const z = zadowoleni(skrot(s)); return { punkty: [z - 12], opis: s.wygrana ? '<strong>Wygrana</strong>: wszyscy goście zadowoleni' : `<strong>Koniec</strong>: ${ile_(12 - z, 'gość niezadowolony', 'gości niezadowolonych', 'gości niezadowolonych')}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] === 0, tekst: m.punkty[0] === 0 ? 'Wygrana' : `Niezadowolonych: ${-m.punkty[0]}` } : null,
  losuj: s => kopia(s), jawna: true, rada: s => plan(s)?.r ?? null, ocena: s => [zadowoleni(skrot(s))],
  szybki: (s, L, l) => L[Math.floor(l() * L.length)],
  tokeny: (s, r) => r === 'bez' ? null : r.g ? ['k' + r.g, r.d] : [...(doPolozenia(skrot(s)).length > 1 ? ['k' + r.k] : []), r.d],
  etykieta: (s, r) => r === 'bez' ? 'Nikt się nie przesiada' : r.g ? `${karta(r.g)} przesiada się na ${karta(wierzch(s.m[+r.d.slice(1)]))}` : r.d[0] === 'm' ? `${karta(r.k)} ${figura(r.k) ? 'siada na' : 'na krzesło'} ${karta(wierzch(s.m[+r.d.slice(1)]))}` : `${karta(r.k)} na potrawę ${karta(wierzch(s.p[+r.d.slice(1)]))}`, opis: (s, r) => G.etykieta(s, r),
  etap: s => s.faza, bezPunktow: true, bezDziennika: true, jednostka: 'niezadowoleni goście (minus)', testM: 4,
  widok(s, ja, U) {
    const x = skrot(s), L = U.gram ? G.ruchy(s) : [], dok = new Set(L.filter(r => r.d).map(r => r.d)), wst = new Set(L.filter(r => r.g).map(r => r.g)), wyb = doPolozenia(x);
    const krz = i => { const g = x.g[i], b = g ? braki(x, i) : [], c = karta(x.m[i]); return `<div class="krz${g ? b.length ? ' zly' : ' ok' : ''}">${g ? `${wst.has(g) ? U.kz(g) : `<span class="karta gosc">${karta(g)}</span>`}<small>${b.length ? b.join('<br>') : '✓'}</small><span class="pod">${c}</span>` : dok.has('m' + i) ? U.cel('m' + i, c, 'wolne') : `<span class="karta wolne">${c}</span>`}</div>`; };
    const pot = i => dok.has('p' + i) ? U.cel('p' + i, karta(x.p[i]), 'potr') : `<span class="karta potr">${karta(x.p[i])}</span>`, P = '<span></span>';
    const siatka = [P, ...[1, 2, 3, 4, 5].map(krz), P, krz(0), ...[0, 1, 2, 3, 4].map(pot), krz(6), P, ...[11, 10, 9, 8, 7].map(krz), P].join('');
    const kolejka = (T, n) => T.length ? `<div class="opis">${n}: ${T.map((k, i) => U.gram && wyb.length > 1 && i === 0 && s.faza === 'karta' ? U.cel('k' + k, karta(k) + U.moc(k), 'karta') : figura(k) ? `<span class="znk${s.faza === 'karta' && wyb.includes(k) && i === 0 ? ' teraz' : ''}">${karta(k)}${U.moc(k)}</span>` : s.faza === 'karta' && wyb.includes(k) && i === 0 ? `<b class="teraz">${karta(k)}</b>` : karta(k)).join(' ')}</div>` : '';
    return { info: [`zadowoleni <b>${zadowoleni(x)}</b> z ${x.g.filter(g => g).length}`, `do położenia ${s.kf.length + s.kg.length}`], srodek: `<div class="uczta">${siatka}</div>`, reka: kolejka(s.kf, 'potrawy') + kolejka(s.kg, 'goście'),
      pytanie: s.koniec ? '' : s.faza === 'przesiadka' ? `Położona ${karta(s.l[0])}: możesz przesadzić gościa. Kliknij go, potem wolne krzesło.` : wyb.length > 1 ? 'Wybierz potrawę albo gościa, potem miejsce.' : figura(wyb[0]) ? `Posadź ${karta(wyb[0])} na wolnym krześle.` : `Połóż ${karta(wyb[0])} na wolnym krześle albo na potrawie.` }; },
  wyjasnij: s => ['W środku stół z pięcioma potrawami, dookoła dwanaście krzeseł. Mała karta pod gościem to jego krzesło. Każdy ma trzech sąsiadów: z obu boków i naprzeciwko; dwa szczyty stołu też są naprzeciwko siebie.', `${ranga(13)}: krzesło nie niższe niż u sąsiadów („niski tron”, gdy tak nie jest). As jest najniższy.`, `${ranga(12)}: żadnej innej damy obok i co najmniej 3 karty jej koloru z ośmiu: jej krzesło, jej potrawa, trzy krzesła sąsiadów i trzej sąsiedzi.`, `${ranga(11)}: krzesło najwyżej 5 i dama obok.`, 'Potrawy i goście przychodzą na zmianę, w widocznej kolejności. Po każdej karcie możesz przesadzić jednego gościa w jej kolorze na dowolne wolne krzesło. Liczy się tylko stan na końcu.',
    ...({ cierpliwosc: ['Cierpliwość: gdy obie kolejki są równe, wybierasz, z której kładziesz.'], zwinni: ['Zwinni goście: po posadzeniu gościa możesz zamiast tego przesadzić jednego z jego sąsiadów, kolor dowolny.'], ciasno: ['Ciasno: gość przesiada się tylko na krzesło sąsiednie (z boku albo naprzeciwko).'], trony: [`Wysokie trony: ${ranga(13)} musi siedzieć na krześle z co najmniej dwóch kart.`], paczka: [`Paczka: wszystkie ${ranga(11)} tworzą jedną grupę połączoną sąsiedztwem.`] }[s?.o.wariant] || [])],
  karty: s => [...s.m.flat(), ...s.p.flat(), ...s.g.filter(k => k), ...s.kf, ...s.kg], talia: [...POTRAWY, ...GOSCIE],
};
export default G;
