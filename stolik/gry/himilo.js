// Hi MiLo! (John Burton, 2022): razem, każda lewa ma własną regułę, a jedna osoba ma wziąć najwięcej lew, jedna najmniej, reszta pośrodku. Zasady: gry/wybrane/tt-hi-milo.txt.
import { S, R, talia, kolor, karty, lew as lewT, ile_ } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { rozdziel, srodekLewy } from '../wspolne/lewy.js'; import { kopia } from '../wspolne/bot.js';
// reguła lewy: [kolor (-1: bez koloru), 'H' | 'L' | 'M']; bez koloru przy 4 os: jedna H i jedna L [P]
export const REGULY = n => [0, 1, 2, 3].flatMap(c => [[c, 'H'], [c, 'L'], ...(n === 3 ? [[c, 'M']] : [])]).concat(n === 4 ? [[-1, 'H'], [-1, 'L']] : []);
const TAL = n => talia(n === 3 ? 2 : 1, 10), ZN = { H: '▲', L: '▼', M: '◆' }, SLOWO = { H: 'najwyższa', L: 'najniższa', M: 'środkowa' };
/** Kto (które miejsce w lewie) bierze: kolor lewy zawsze nad innymi, w innych liczy się wartość, z równych wyższa jest zagrana wcześniej. */
const moc = (k, i, w) => (S(k) === w[0] ? 1000 : 0) + R(k) * 10 + 9 - i;
export function bierzeM(t, w) { let a = 0; if (w[1] === 'M') return t.map((k, i) => [moc(k, i, w), i]).sort((x, y) => x[0] - y[0])[t.length >> 1][1]; for (let i = 1; i < t.length; i++) if ((moc(t[i], i, w) > moc(t[a], a, w)) === (w[1] === 'H')) a = i; return a; }
// ile lew trzeba jeszcze rozdać, żeby zapowiedzi się zgadzały (najtaniej: najmniejszy już nic nie bierze, nadwyżka idzie do największego)
export function brakuje(l, hi, lo) { let b = 0, naj = l[lo]; for (let p = 0; p < l.length; p++) if (p !== hi && p !== lo) { const x = Math.max(l[p], l[lo] + 1); b += x - l[p]; naj = Math.max(naj, x); } return b + Math.max(0, naj + 1 - l[hi]); }
export const pewne = (l, hi, lo, r) => l.every((x, p) => p === hi || (x + r < l[hi] && (p === lo || l[lo] + r < x)));
// ile lew obiecuje ręka: cechy ręki przy każdej regule, wagi z dogrywek (sim/himilo-stolik.mjs wagi)
export function cechy(r, W) {
  const f = Array(15).fill(0), A = W.length < 12 ? 1 : 2, kol = [0, 1, 2, 3].map(c => r.filter(k => S(k) === c).map(R).sort((a, b) => a - b)), w = r.map(R); f[0] = 1;
  W.forEach(([c, t], i) => { if (c < 0) { if (t === 'H') f[13] += Math.max(...w) === 10; else f[14] += Math.min(...w) === 1; return; } const g = kol[c], n = g.length, x = t === 'H' ? 10 - g[n - 1] : g[0] - A;
    if (t === 'M') { f[11] += !n; f[12] += g.filter(y => y > 3 && y < 9).length; return; } const o = t === 'H' ? 0 : 5; if (!n) { f[o + 1]++; return; } if (x < 3) f[o + 2 + x]++; f[o + 5] += t === 'H' ? n : n * (1 - i / W.length); });
  return f;
}
export const WAGI = { 5: [.008, .189, .441, .173, .047, .067, .189, .229, .08, .011, .046, 0, 0, 0, 0], 4: [.012, .158, .376, .185, .069, .123, .158, .252, .095, .011, .052, 0, 0, .035, .014], 3: [.02, .019, .079, .058, .026, .243, .019, .089, .07, .024, .073, .019, .032, 0, 0] }, PROGI = { 5: [1.2, 1.45, 1.71, 2], 4: [2.14, 2.38, 2.61, 2.86], 3: [3.86, 3.95, 4.04, 4.14] };
export const szacunek = (r, W, n) => { const w = WAGI[n]; return cechy(r, W).reduce((a, x, i) => a + x * w[i], 0); };
export const poziom = (r, W, n) => { const x = szacunek(r, W, n); return PROGI[n].filter(p => x > p).length; }; // 0 mało ... 4 dużo
const MOWI = ['mało', 'raczej mało', 'średnio', 'raczej dużo', 'dużo'];
const N = { 3: ['Ty', 'Lewy', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'], 5: ['Ty', 'Lewy', 'Górny 1', 'Górny 2', 'Prawy'] }, imie = (s, p) => N[s.n][p];
const reguly = s => s.W[s.nr], rola = (s, p) => s.hi === null ? '' : p === s.hi ? 'najwięcej' : s.lo === null ? '' : p === s.lo ? 'najmniej' : 'pośrodku';
// czy gracz chce tej lewy: 1 tak, -1 nie, 0 wszystko jedno
const chce = (s, p) => p === s.hi ? 1 : p === s.lo ? -1 : s.lewy[p] <= s.lewy[s.lo] + 1 ? 1 : s.lewy[p] >= s.lewy[s.hi] - 1 ? -1 : 0;
const wolno = (s, p) => { const c = reguly(s)[0], a = s.rece[p].filter(k => S(k) === c); return a.length ? a : s.rece[p]; };
function wezZReki(s, p, k) { const r = s.rece[p]; r.splice(r.indexOf(k), 1); if (s.st && p) { const x = s.st[p].find(y => y.at(-1) === k); x.pop(); if (x.length) r.push(x.at(-1)); } }
const losowy = (t, los) => t[Math.floor(los() * t.length)];
const G = {
  id: 'himilo', nazwa: 'Hi MiLo!', krotko: 'Razem z botami: jeden ma wziąć najwięcej lew, jeden najmniej, a każda lewa ma własną regułę', plik: 'wybrane/tt-hi-milo.txt',
  wersja: '5, 4 albo 3 osoby (ty i boty) i solo z dwoma dziadkami, oba układy; we dwoje z dziadkiem nie. Solo jest zawsze bez podawania. Boty mówią, ile mniej więcej wezmą, a role rozdajesz ty. Rozdanie kończy się od razu, gdy wynik jest już pewny.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['5', '5 osób (trudne)'], ['4', '4 osoby'], ['3', '3 osoby (łatwe)'], ['s6', 'solo, dziadkowie po 6 stosów'], ['s4', 'solo, dziadkowie po 4 stosy (trudniej)']] }, { id: 'trud', nazwa: 'Trudność', lista: [['n', 'jak w oryginale'], ['b', 'trudniej: bez podawania kart'], ['l', 'najtrudniej: bez podawania, role losowane']] }, { id: 'dl', nazwa: 'Długość', lista: [['5', 'do 3 wygranych albo 3 przegranych rozdań'], ['1', 'jedno rozdanie']] }], testOpcje: o => !(o.trud === 'b' && o.osob[0] === 's'), // solo i tak bez podawania
  mecz: (o, l) => { const n = o.osob[0] === 's' ? 3 : +o.osob; return { n, start: Math.floor(l() * n), wyg: 0, prz: 0 }; },
  nazwy: m => m.o.osob[0] === 's' ? ['Ty', 'Lewy dziadek', 'Prawy dziadek'] : N[m.n],
  rozdaj(m, los) {
    const n = m.n, solo = m.o.osob[0] === 's', t = tasuj(TAL(n), los), W = tasuj(REGULY(n), los), il = t.length / n, rece = Array.from({ length: n }, () => t.splice(0, il)); let st = null;
    if (solo) { const x = +m.o.osob[1]; st = [null, 1, 2].map(p => p && Array.from({ length: x }, (_, i) => rece[p].filter((_, j) => j % x === i))); for (const p of [1, 2]) rece[p] = st[p].map(y => y.at(-1)); }
    const hi = m.o.trud === 'l' ? Math.floor(los() * n) : null, lo = hi === null ? null : (hi + 1 + Math.floor(los() * (n - 1))) % n, wych = (m.start + m.nr) % n;
    return { n, W, rece, st, nr: 0, lewa: [], ost: null, tura: hi === null ? 0 : wych, wychodzi: wych, podaje: !solo && m.o.trud === 'n', lewy: Array(n).fill(0), braki: rece.map(() => [0, 0, 0, 0]), zeszlo: [], pauza: 0, koniec: false, ok: null, hi, lo, faza: hi === null ? 'hi' : 'gra', mowi: solo || hi !== null ? null : rece.map(r => poziom(r, W, n)), odl: [], podali: 0, dane: rece.map(() => []), dost: rece.map(() => []) };
  },
  steruje: (s, p) => s.st ? 0 : p,
  ruchy(s) { if (s.koniec) return []; if (s.faza === 'hi') return s.rece.map((_, p) => 'h' + p); if (s.faza === 'lo') return s.rece.map((_, p) => 'l' + p).filter(x => +x[1] !== s.hi); if (s.faza === 'podaj') return s.rece[s.tura].filter(k => !s.odl.includes(k)); return wolno(s, s.tura).slice(); },
  graj(s, r) {
    const p = s.tura, n = s.n;
    if (s.faza === 'hi') { s.hi = +r[1]; s.faza = 'lo'; return; }
    if (s.faza === 'lo') { s.lo = +r[1]; s.faza = s.podaje ? 'podaj' : 'gra'; s.tura = s.podaje ? s.hi : s.wychodzi; return; }
    if (s.faza === 'podaj') { s.odl.push(r); if (s.odl.length < 3) return; const q = (p + 1) % n; for (const k of s.odl) { wezZReki(s, p, k); s.rece[q].push(k); } s.dane[p] = s.odl; s.dost[q] = s.odl.slice(); s.odl = []; if (++s.podali === n) { s.faza = 'gra'; s.tura = s.wychodzi; s.pauza++; } else s.tura = q; return; }
    const w = reguly(s); wezZReki(s, p, r); s.zeszlo.push(r); if (w[0] >= 0 && S(r) !== w[0] && !(s.st && p)) s.braki[p][w[0]] = 1; if (!s.lewa.length) s.ost = null; s.lewa.push({ p, k: r });
    if (s.lewa.length < n) { s.tura = (p + 1) % n; return; }
    const q = s.lewa[bierzeM(s.lewa.map(x => x.k), w)].p; s.ost = { lewa: s.lewa, bierze: q, w }; s.lewa = []; s.lewy[q]++; s.tura = q; s.nr++; s.pauza++;
    const zost = s.W.length - s.nr; if (brakuje(s.lewy, s.hi, s.lo) > zost) { s.koniec = true; s.ok = false; } else if (pewne(s.lewy, s.hi, s.lo, zost)) { s.koniec = true; s.ok = true; }
  },
  wynik: s => ({ punkty: Array(s.n).fill(s.ok ? 1 : 0), opis: `<strong>${s.ok ? 'Wygrana' : 'Przegrana'}</strong>${s.nr < s.W.length ? (s.ok ? ' (reszta lew nic już nie zmieni)' : ' (zapowiedzi już nie da się spełnić)') : ''}<br>${s.lewy.map((x, p) => `${imie(s, p)} ${x} (${rola(s, p)})`).join(', ')}` }),
  ocena: s => Array(s.n).fill(s.ok ? 100 : 10 * s.nr / s.W.length),
  zamknij(m, s) { if (s.ok) m.wyg++; else m.prz++; }, koniecMeczu: m => { const d = m.o.dl === '1' ? 1 : 3; return m.wyg >= d || m.prz >= d ? { wygrana: m.wyg >= d, tekst: `${m.wyg >= d ? 'Wygrana' : 'Przegrana'} ${m.wyg} : ${m.prz}` } : null; },
  tytul: m => m.o.dl === '1' ? 'jedno rozdanie' : `rozdanie ${m.nr + 1}, wygrane ${m.wyg} : ${m.prz}`, bezPunktow: true, jednostka: 'szansa na wygraną, w procentach',
  zapisHTML: m => `<p>Wygrane <b>${m.wyg}</b>, przegrane <b>${m.prz}</b>.</p>`,
  losuj(s, kto, los) {
    const d = kopia(s);
    if (s.st) { const pula = [1, 2].flatMap(p => s.st[p].flatMap(x => x.slice(0, -1))); tasuj(pula, los); for (const p of [1, 2]) for (const x of d.st[p]) for (let i = 0; i < x.length - 1; i++) x[i] = pula.pop(); return d; }
    // karty podane sąsiadowi: ma je na pewno, póki sam nie podał dalej; potem raczej ma
    const q = (kto + 1) % s.n, podal = q !== s.hi && (s.podali - 1) >= (q - s.hi + s.n) % s.n, inne = s.rece.flatMap((r, p) => p === kto ? [] : r), wie = s.dane[kto].filter(k => inne.includes(k) && !s.braki[q][S(k)] && (!podal || los() < .65)).slice(0, s.rece[q].length);
    const daj = x => { const pula = inne.filter(k => !wie.includes(k)); rozdziel(pula, s.rece.map((r, p) => ({ p, r })).filter(y => y.p !== kto).map(({ p, r }) => { const zn = p === q ? wie : []; return { ile: r.length - zn.length, moze: s.braki[p].some(y => y) ? k => !s.braki[p][S(k)] : null, daj: t => { x.rece[p] = zn.concat(t); } }; }), los); return x; };
    if (s.podali || s.faza === 'gra') daj(d); else { let naj = null, nb = Infinity; for (let i = 0; i < 6 && nb > 1; i++) { const x = daj({ rece: s.rece.map(r => r) }).rece; let b = 0; for (let p = 0; p < s.n; p++) if (p !== kto) b += Math.abs(poziom(x[p], s.W, s.n) - s.mowi[p]); if (b < nb) { nb = b; naj = x; } } d.rece = naj.map(r => r.slice()); }
    if (s.odl.length && s.tura !== kto) d.odl = d.rece[s.tura].slice(0, s.odl.length); return d; // cudzego wyboru w trakcie nie widać
  },
  szybki(s, L, los) {
    if (s.faza === 'hi' || s.faza === 'lo') { if (!s.mowi || los() < .3) return losowy(L, los); const v = p => (p ? s.mowi[p] : poziom(s.rece[0], s.W, s.n)) + los() * .9; return L.map(x => [v(+x[1]), x]).reduce((a, b) => (s.faza === 'hi' ? b[0] > a[0] : b[0] < a[0]) ? b : a)[1]; }
    const p = s.tura, ch = q => q === s.hi ? 1 : q === s.lo ? -1 : 0;
    if (s.faza === 'podaj') { const d = ch((p + 1) % s.n) - ch(p); return L.reduce((a, k) => { const v = Math.abs(R(k) - 5.5 - (s.n === 3 ? .5 : 0)) * d + los() * 3; return v > a[0] ? [v, k] : a; }, [-1e9, L[0]])[1]; } // skrajne karty biorą lewy, średnie nie
    const w = reguly(s), c = chce(s, p); if (L.length < 2 || los() < .15) return losowy(L, los);
    if (s.lewa.length === s.n - 1) { const t = s.lewa.map(x => x.k), q = [...s.lewa.map(x => chce(s, x.p)), c]; let b = L[0], bv = -9; for (const k of L) { const v = q[bierzeM([...t, k], w)] + los() * .5; if (v > bv) { bv = v; b = k; } } return b; }
    if (!c || w[1] === 'M') return losowy(L, los); const wys = (c > 0) === (w[1] === 'H'); return L.reduce((a, b) => (moc(b, 0, w) > moc(a, 0, w)) === wys ? b : a);
  },
  kandydaci: (s, L) => { if (s.mowi && (s.faza === 'hi' || s.faza === 'lo')) { const v = L.map(x => s.mowi[+x[1]]), g = s.faza === 'hi' ? Math.max(...v) : Math.min(...v); return L.filter((_, i) => v[i] === g); } if (s.faza !== 'podaj' || !s.odl.length) return L; const o = s.rece[s.tura].slice().sort((a, b) => a - b), od = Math.max(...s.odl.map(k => o.indexOf(k))), x = L.filter(k => o.indexOf(k) > od); return x.length >= 3 - s.odl.length ? x : L; }, // trójka bez kolejności
  etykieta: (s, r) => typeof r === 'string' ? (r[1] === '0' ? 'Ty' : s.st ? imie(s, +r[1]) + ' dziadek' : imie(s, +r[1])) : '',
  opis: (s, r) => s.faza === 'hi' ? `najwięcej lew: ${r[1] === '0' ? 'ty' : imie(s, +r[1])}` : s.faza === 'lo' ? `najmniej lew: ${r[1] === '0' ? 'ty' : imie(s, +r[1])}` : s.faza === 'podaj' ? (s.tura === 0 ? `podaje ${karty([r])}` : s.odl.length < 2 ? '' : `podaje 3 karty, dostaje je ${imie(s, (s.tura + 1) % s.n)}`) : null,
  etap: s => s.faza, testM: 60,
  widok(s, ja, U) {
    const g = {}, gra = s.faza === 'gra', reg = w => `${w[0] < 0 ? 'bez koloru' : kolor(w[0])} ${ZN[w[1]]}`, solo = !!s.st;
    const stosy = p => `<div class="karty">${s.st[p].filter(x => x.length).map(x => `<span class="znk">${U.kz(x.at(-1))}<br><small>${x.length > 1 ? `+${x.length - 1}` : '·'}</small></span>`).join('')}</div>`;
    for (let p = 0; p < s.n; p++) g[p] = { rola: rola(s, p), info: gra ? `<b>${lewT(s.lewy[p])}</b>` : s.mowi && p !== ja && !s.podali ? `mówi: ${MOWI[s.mowi[p]]}` : '', karty: p === ja ? '' : s.koniec ? U.tekst(s.rece[p]) : solo && p ? stosy(p) : '' };
    const w = s.koniec ? null : reguly(s), pas = `<div>${s.W.map((x, i) => i < s.nr ? '' : `<span class="znk${i === s.nr && gra ? ' teraz' : ''}">${reg(x)}</span>`).join('')}</div>`, dane = s.dane[ja].length && !s.nr ? `podałeś: ${karty(s.dane[ja])}` : '', dost = s.dost[ja].length && !s.nr ? `dostałeś: ${karty(s.dost[ja])}` : '';
    const zdanie = x => `${x[0] < 0 ? 'dowolny kolor' : kolor(x[0])}, bierze <b>${SLOWO[x[1]]}</b>`, byla = s.ost && !s.lewa.length ? `<div class="opis">Ta lewa: ${zdanie(s.ost.w)}.</div>` : ''; // karty ostatniej lewy stoją pod swoją regułą, nie pod następną
    const sr = s.koniec ? byla + srodekLewy(s, U, s.n, ja) : (gra ? `<div class="opis">${byla ? 'Następna' : 'Teraz'}: ${zdanie(w)}.</div>` : '') + pas + (gra ? byla + srodekLewy(s, U, s.n, ja) : '');
    const kogo = s.tura === ja ? '' : ` za: ${imie(s, s.tura)} dziadek`;
    return { info: [`lewa ${Math.min(s.nr + (s.koniec ? 0 : 1), s.W.length)} z ${s.W.length}`, dane, dost].filter(Boolean), gracze: g, srodek: sr, reka: s.koniec ? U.tekst(s.rece[ja]) : U.reka(s.faza === 'podaj' && s.tura === ja ? s.rece[ja].filter(k => !s.odl.includes(k)) : s.rece[ja]),
      pytanie: s.koniec ? '' : s.faza === 'hi' ? 'Kto weźmie najwięcej lew?' : s.faza === 'lo' ? 'Kto weźmie najmniej lew?' : s.faza === 'podaj' ? (s.tura === ja ? `Wybierz trzy karty, dostanie je ${imie(s, (ja + 1) % s.n)} (${s.odl.length + 1} z 3).${s.odl.length ? ` Już: ${karty(s.odl)}` : ''}` : '') : solo ? `Zagraj${kogo || ' z ręki'}.` : '' };
  },
  wyjasnij: (s, ja) => [`Wygrywacie razem, gdy na koniec ${s.hi === null ? 'jedna wybrana osoba' : `<b>${imie(s, s.hi)}</b>`} ma najwięcej lew, ${s.lo === null ? 'inna wybrana' : `<b>${imie(s, s.lo)}</b>`} najmniej, a każdy inny wyraźnie pomiędzy. Remis o najwięcej albo o najmniej to przegrana. Osoby pośrodku mogą mieć tyle samo.`,
    'Pasek pośrodku: reguły kolejnych lew, po kolei od lewej. Znak koloru: ten kolor trzeba dokładać. ▲ bierze najwyższa karta, ▼ najniższa' + (s.n === 3 ? ', ◆ środkowa' : '') + '.', 'Karta w kolorze lewy jest wyższa od każdej innej. Gdy bierze najniższa, a nie masz koloru, twoja karta jest więc niżej niż wszystkie w kolorze i łatwo weźmiesz lewę.', 'Karty nie w kolorze lewy liczą się samą wartością. Z dwóch równych wyższa jest ta zagrana wcześniej. As jest najniższy.',
    ...(s.st ? ['Dziadkowie: grasz za nich odkrytymi kartami. „+1” to liczba zakrytych pod spodem; po zagraniu odkrywa się następna.'] : ['„Mówi: dużo, raczej mało...”: ile lew ta osoba spodziewa się wziąć z ręki, zanim ktokolwiek poda karty. Role rozdajesz ty.'.slice(0, s.mowi ? undefined : 0), !s.podaje ? '' : 'Podawanie: zaczyna ten, kto ma wziąć najwięcej. Każdy podaje 3 karty osobie po lewej, po obejrzeniu tych, które sam dostał.'].filter(Boolean))],
  karty: s => [...s.rece.flat(), ...(s.st ? [1, 2].flatMap(p => s.st[p].flatMap(x => x.slice(0, -1))) : []), ...s.zeszlo], talia: s => TAL(s.n),
};
export default G;
