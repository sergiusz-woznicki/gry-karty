// Teutons (Marek J. Kolcun, 2023), 2-4 os: dobierasz i odkładasz po karcie, figury działają, punkty to suma liczb razy liczba figur w kolorze. Zasady: gry/wybrane/inne-teutons.txt, pomiary: sim/teutons.mjs.
// Fazy: bierz ('talia' albo karta z puli), oddaj (karta z ręki), walet (karta z puli pod talię), dama (każdy wybiera kartę, naraz), krol ('g' + kto), kladz ('obok', 'na' + stos, 'pod' + stos), ofiara (karta z puli albo 'talia').
// s.pula: stosy od spodu. s.wie[ja]: karty cudzych rąk, które ja widział ({ p, k }). s.dno: ile kart od spodu talii wszyscy widzieli (walet). s.bez: ile tur z rzędu bez dobrania z talii (po s.zegar okrążeniach karta z talii idzie do puli), s.jeszcze: as w tej turze, s.dod: to już tura z asa.
import { R, S, ZNAK, karta, kart, pkt, ranga, talia, usun } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const FIG = k => R(k) > 10, W = 11, D = 12, KR = 13, AS = 14, TAL = talia(7, 14); export const KONIEC = 6;
const IM = { 2: ['Ty', 'Bot'], 3: ['Ty', 'Lewy', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'] }, KOGO = { Bot: 'Bota', Lewy: 'Lewego', Górny: 'Górnego', Prawy: 'Prawego' }, nazwa = k => ranga(R(k)) + ZNAK[S(k)];
/** Punkty za rękę: w każdym kolorze suma liczb razy liczba figur (z asem). */
export const licz = h => { let v = 0; for (let c = 0; c < 4; c++) { let a = 0, f = 0; for (const k of h) if (S(k) === c) FIG(k) ? f++ : a += R(k); v += a * f; } return v; };
export const ileP = s => s.pula.reduce((a, x) => a + x.length, 0);
const losS = s => { s.zi = (s.zi * 1103515245 + 12345) % 2147483648; return s.zi / 2147483648; }, mow = (s, f) => { if (s.op) s.op.push(f()); }, wierzchy = s => s.pula.map(x => x.at(-1));
const zPuli = (s, k) => { const i = s.pula.findIndex(x => x.includes(k)); usun(s.pula[i], k); if (!s.pula[i].length) s.pula.splice(i, 1); }, zTalii = s => { const k = s.t.pop(); s.dno = Math.min(s.dno, s.t.length); return k; };
const daj = (s, p, k, widzieli) => { s.rece[p].push(k); for (const q of widzieli) if (q !== p) s.wie[q].push({ p, k }); }, zabierz = (s, p, k) => { usun(s.rece[p], k); s.wie = s.wie.map(w => w.filter(x => x.k !== k)); }, wszyscy = s => s.rece.map((_, p) => p);
function efekt(s, k, po) { // po: faza po efekcie, 'oddaj' albo 'koniec'
  s.po = po; const r = R(k); s.faza = ''; if (FIG(k)) s.ef[r]++;
  if (r === AS) { if (!s.dod && !s.jeszcze) mow(s, () => 'as: potem jeszcze jedna tura'); s.jeszcze = true; }
  if (r === W && ileP(s)) { s.faza = 'walet'; return; } if (r === D) { s.faza = 'dama'; s.wyb = Array(s.n).fill(null); return; } if (r === KR) { s.faza = 'krol'; return; } dalej(s);
}
function dalej(s) {
  s.tura = s.akt; if (s.po === 'oddaj') { s.faza = 'oddaj'; return; } s.tur++; s.wzieta = null;
  if (s.bez >= s.zegar * s.n && s.t.length && ileP(s) < KONIEC) { const k = zTalii(s); s.pula.push([k]); s.bez = 0; s.zd.push(`nikt nie dobierał z talii, do puli dochodzi ${karta(k)}`); }
  if (ileP(s) >= KONIEC || !s.t.length) { s.faza = 'koniec'; s.koniec = true; s.pauza++; s.zd.push(ileP(s) >= KONIEC ? `<b>${ileP(s)} kart w puli</b>, koniec rozdania` : '<b>talia się skończyła</b>, koniec rozdania'); return; }
  if (s.jeszcze && !s.dod) s.dod = true; else { s.akt = (s.akt + 1) % s.n; s.dod = false; } s.jeszcze = false; s.tura = s.akt; s.faza = 'bierz';
}
// ile warta jest ręka w trakcie, na oko: niedokończone kolory też coś znaczą
const war = h => { let v = 0; for (let c = 0; c < 4; c++) { let a = 0, f = 0; for (const k of h) if (S(k) === c) FIG(k) ? f++ : a += R(k); v += (a + 3) * (f + .4); } return v; };
const naj = s => { const v = s.rece.map(licz), m = Math.max(...v); return v.flatMap((x, p) => x === m ? [p] : []); };
const G = {
  id: 'teutons', nazwa: 'Teutons', krotko: 'Dobierasz i odkładasz po jednej karcie, a każda figura działa. Punkty to suma liczb razy liczba figur w kolorze', plik: 'wybrane/inne-teutons.txt',
  wersja: '2, 3 albo 4 osoby, z botami. Punkty za rękę liczy aplikacja.', horyzont: 400,
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['2', 'we dwoje'], ['3', '3 osoby'], ['4', '4 osoby']] }, { id: 'do', nazwa: 'Gra do', lista: [['3', '3 wygranych rozdań'], ['1', 'jedno rozdanie']] }],
  mecz: (o, l) => ({ n: +o.osob, start: Math.floor(l() * +o.osob) }), nazwy: m => IM[m.n],
  rozdaj(m, l) { const n = m.n, t = tasuj(TAL.slice(), l), rece = Array.from({ length: n }, () => t.splice(-6)); return { n, rece, wie: rece.map(() => []), pula: [[t.pop()]], t, dno: 0, akt: m.start, tura: m.start, faza: 'bierz', po: '', wyb: [], jeszcze: false, dod: false, wzieta: null, ofiara: 0, wyrw: null, bez: 0, zegar: 1, tur: 0, ef: Array(15).fill(0), zi: Math.floor(l() * 2147483647), zd: [], op: null, pauza: 0, koniec: false }; },
  talia: TAL, karty: s => [...s.t, ...s.rece.flat(), ...s.pula.flat(), ...(s.faza === 'kladz' ? [s.wyrw] : [])],
  ruchy(s) {
    if (s.koniec) return []; switch (s.faza) {
      case 'bierz': return ['talia', ...wierzchy(s)]; case 'oddaj': return s.rece[s.akt].filter(k => k !== s.wzieta); case 'walet': return s.pula.flat(); case 'dama': return s.rece[s.tura].slice();
      case 'krol': return wszyscy(s).filter(p => p !== s.akt).map(p => 'g' + p); case 'kladz': return ['obok', ...s.pula.flatMap((_, i) => ['na' + i, 'pod' + i])];
      default: { const L = s.pula.flatMap(x => x.includes(s.wyrw) ? [] : [x.at(-1)]); return L.length ? L : ['talia']; } } },
  graj(s, r) {
    s.zd = []; const p = s.tura; switch (s.faza) {
      case 'bierz': { let k = r; if (r === 'talia') { k = zTalii(s); s.bez = 0; } else { zPuli(s, r); s.wzieta = r; s.bez++; } daj(s, p, k, r !== 'talia' || FIG(k) ? wszyscy(s) : []); mow(s, () => r !== 'talia' ? `bierze ${karta(k)} z puli` : FIG(k) ? `dobiera z talii ${karta(k)}` : 'dobiera z talii'); return efekt(s, k, 'oddaj'); }
      case 'oddaj': zabierz(s, p, r); s.pula.push([r]); mow(s, () => `odkłada ${karta(r)}`); return efekt(s, r, 'koniec');
      case 'walet': { zPuli(s, r); s.t.unshift(r); s.dno++; const k = zTalii(s); s.pula.push([k]); mow(s, () => `walet: ${karta(r)} pod talię, do puli ${karta(k)}`); return dalej(s); }
      case 'dama': { s.wyb[p] = r; mow(s, () => `podaje ${karta(r)}`); s.tura = (p + 1) % s.n; if (s.tura !== s.akt) return; const X = s.wyb; s.wyb = []; X.forEach((k, q) => zabierz(s, q, k)); X.forEach((k, q) => daj(s, (q + 1) % s.n, k, [q])); if (X[s.akt] === s.wzieta) s.wzieta = null; s.zd.push(s.n === 2 ? 'dama: zamieniacie się po jednej karcie' : 'dama: każdy podał kartę w lewo'); return dalej(s); }
      case 'krol': { const q = s.ofiara = +r[1], h = s.rece[q], k = h.slice().sort((a, b) => a - b)[Math.floor(losS(s) * h.length)]; zabierz(s, q, k); s.wyrw = k; s.faza = 'kladz'; mow(s, () => `król: ${q ? `losowa karta ${KOGO[IM[s.n][q]]}` : 'twoja losowa karta'} to ${karta(k)}`); return; }
      case 'kladz': { if (r === 'obok') { s.pula.push([s.wyrw]); mow(s, () => `kładzie ${karta(s.wyrw)} obok`); } else { const x = s.pula[+r.replace(/\D/g, '')], g = x.at(-1); r[0] === 'n' ? x.push(s.wyrw) : x.splice(-1, 0, s.wyrw); mow(s, () => `kładzie ${karta(s.wyrw)} ${r[0] === 'n' ? 'na' : 'pod'} ${karta(g)}`); } s.faza = 'ofiara'; s.tura = s.ofiara; return; }
      default: if (r === 'talia') { mow(s, () => s.t.length ? 'w zamian dobiera z talii' : 'nie ma czego wziąć w zamian'); if (s.t.length) daj(s, p, zTalii(s), []); } else { zPuli(s, r); daj(s, p, r, wszyscy(s)); mow(s, () => `w zamian bierze ${karta(r)} z puli`); } s.wyrw = null; return dalej(s); }
  },
  naraz: s => s.faza === 'dama', sam: s => ['krol', 'ofiara'].includes(s.faza) && G.ruchy(s).length === 1, jawny: s => s.faza !== 'dama', zdarzenia: s => s.zd,
  opis(s, r) { const d = kopia(s); d.op = []; G.graj(d, r); return d.op.join(', '); },
  wynik(s) { const v = s.rece.map(licz), w = naj(s), im = IM[s.n]; return { punkty: v.map((_, p) => w.length === 1 && w[0] === p ? 1 : 0), opis: `<strong>${w.length > 1 ? 'Remis, nikt nie dostaje punktu' : w[0] ? `Rozdanie dla: ${im[w[0]]}` : 'Rozdanie dla ciebie'}</strong>${v.map((x, p) => `<br>${im[p]}: ${pkt(x)}`).join('')}` }; },
  zamknij(m, s) { const w = naj(s); if (w.length === 1) m.start = w[0]; },
  koniecMeczu(m) { const x = Math.max(...m.punkty); return x < +m.o.do ? null : { wygrana: m.punkty[0] === x, tekst: `${m.punkty[0] === x ? 'Wygrana' : 'Przegrana'} ${m.punkty.join(' : ')}` }; },
  // ukryte: cudze ręce poza kartami, które ja widział, i talia bez znanego spodu
  losuj(s, ja, l) {
    const d = kopia(s), wie = s.wie[ja], U = tasuj([...s.t.slice(s.dno), ...s.rece.flatMap((h, p) => p === ja ? [] : h.filter(k => !wie.some(x => x.k === k)))], l);
    d.rece = s.rece.map((h, p) => { if (p === ja) return h.slice(); const z = wie.filter(x => x.p === p).map(x => x.k); return [...z, ...U.splice(0, h.length - z.length)]; }); d.t = [...s.t.slice(0, s.dno), ...U]; d.zi = Math.floor(l() * 2147483647);
    if (s.faza === 'dama') d.wyb = s.wyb.map((k, p) => k === null || p === ja ? k : d.rece[p][Math.floor(l() * d.rece[p].length)]); return d; },
  ocena(s) { const v = s.rece.map(licz); return v.map((x, p) => { const m = Math.max(...v.filter((_, q) => q !== p)); return Math.sign(x - m) + (x - m) * .004; }); },
  szybki(s, L, l) {
    const h = s.rece[s.tura]; if (s.faza === 'oddaj' || s.faza === 'dama') { let b = L[0], bv = -1e9; for (const k of L) { const v = war(h.filter(x => x !== k)) + l() * 3; if (v > bv) { bv = v; b = k; } } return b; }
    if (s.faza === 'bierz' || s.faza === 'ofiara') { const v0 = war(h); let b = null, bv = 0; for (const k of L) if (k !== 'talia') { const v = war([...h, k]) - v0 - 7 + l() * 3; if (v > bv) { bv = v; b = k; } } return b ?? (L.includes('talia') ? 'talia' : L[Math.floor(l() * L.length)]); }
    return L[Math.floor(l() * L.length)]; },
  etap: s => s.faza, jednostka: 'szansa: 1 wygrane rozdanie, −1 przegrane', testM: 60,
  etykieta(s, r) { if (typeof r === 'number') return nazwa(r); if (r === 'talia') return 'Dobierz z talii'; if (r === 'obok') return 'Obok, osobno'; if (r[0] === 'g') return `Karta ${KOGO[IM[s.n][+r[1]]]}`; const na = r[0] === 'n'; return `${na ? 'Na' : 'Pod'} ${nazwa(s.pula[+r.replace(/\D/g, '')].at(-1))}`; },
  wyjasnij: s => ['W turze najpierw bierzesz kartę z talii albo z wierzchu puli, potem odkładasz jedną z ręki do puli. Tej samej, którą wziąłeś z puli, odłożyć nie wolno.', `Gdy na koniec tury w puli jest ${KONIEC} kart, rozdanie się kończy. Teraz jest ${ileP(s)}. Kończy się też, gdy zabraknie talii (zostało ${s.t.length}).`, 'Punkty: w każdym kolorze suma liczb razy liczba figur, as to też figura. Kolor bez figury albo bez liczb nic nie daje. „Twoja ręka” pokazuje wynik na teraz.', 'Figura działa, gdy ją bierzesz i gdy ją odkładasz, ale tylko w turze tego, kto to robi.', 'Kartę zakrytą inną kartą z puli można ruszyć tylko waletem.', 'Kto wygra rozdanie, dostaje punkt i zaczyna następne.'],
  widok(s, ja, U) {
    const kon = s.koniec, im = IM[s.n], g = {}, v = s.rece.map(licz), n = ileP(s); s.rece.forEach((h, p) => { const z = s.wie[ja].filter(x => x.p === p).map(x => x.k); g[p] = { rola: '', info: kon ? pkt(v[p]) : p === ja ? '' : `${kart(h.length)}${z.length ? `, w tym ${z.map(karta).join(' ')}` : ''}`, karty: kon && p !== ja ? U.tekst(h) : '' }; });
    const W2 = U.gram && s.faza === 'walet', stos = x => `<div class="stosik">${x.slice().reverse().map((k, i) => !i || W2 ? U.kz(k) : `<small>pod nią ${karta(k)}</small>`).join('')}</div>`;
    const kogo = KOGO[im[s.ofiara]] || '', pyt = !U.gram ? '' : { bierz: `${s.dod ? 'Dodatkowa tura za asa. ' : ''}Weź kartę z puli albo z talii.`, oddaj: 'Odłóż kartę z ręki do puli.', walet: 'Walet: wskaż kartę z puli, która pójdzie pod talię. W jej miejsce przyjdzie nowa.', dama: `Dama: wybierz kartę, którą ${s.n === 2 ? 'oddasz Botowi. On też ci jedną odda' : 'podasz w lewo'}.`, krol: 'Król: czyja losowa karta trafi do puli?', kladz: `Król: gdzie położyć ${karta(s.wyrw ?? 7)} ${kogo}?`, ofiara: `Król zabrał ci ${karta(s.wyrw ?? 7)}. Weź w zamian inną kartę z puli.` }[s.faza] || '';
    return { info: [`pula <b>${n}</b> z ${KONIEC}`, `talia ${s.t.length}`, `twoja ręka <b>${v[ja]}</b>`], gracze: g, srodek: `<div class="opis">pula</div><div class="pula-t">${s.pula.map(stos).join('')}</div>${s.faza === 'kladz' && !U.gram ? `<div class="opis">wylosowana: ${karta(s.wyrw)}</div>` : ''}`, reka: kon ? U.tekst(s.rece[ja]) : U.reka(s.rece[ja]), pytanie: pyt };
  },
};
export default G;
