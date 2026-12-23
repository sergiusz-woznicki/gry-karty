// 8 Zamków: koop 1-3 os, kampania ośmiu szturmów przeciw automie z kolumn (półbrydż, sekcja 2). Zasady: gry/wybrane/tt-zamki.txt.
// Miejsca w lewie: solo G1 A; koop 2 G1 A1 G2 A2; koop 3 G1 A1 G2 A2 G3. Gracze na miejscach parzystych (0 to ty), automa na nieparzystych, z jednego zestawu kolumn.
import { S, R, talia, karta, kolor, lew as lewT, ZNAK } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
import { srodekLewy } from '../wspolne/lewy.js';

const MOC = ['Taran', 'Przekupstwo', 'Posłaniec', 'Szpieg'], MOCopis = ['zmień cel zamku o 1', 'ta lewa liczy się na odwrót', 'wymiana 2 kart', 'karta z ręki za wierzch kolumny'];
const ile = o => o.tryb === 'solo' ? 2 : o.tryb === '2' ? 4 : 5, gracze = n => n === 2 ? [0] : n === 4 ? [0, 2] : [0, 2, 4], automa = p => p & 1;
const NAZ = { 2: ['Ty', 'Automa'], 4: ['Ty', 'Automa 1', 'Partner', 'Automa 2'], 5: ['Ty', 'Automa 1', 'Gracz 2', 'Automa 2', 'Gracz 3'] };
const celZamku = (m, k) => R(k) + (m.n === 5 ? 2 : 0), progi = n => n === 5 ? [6, 7, 8, 9] : [5, 6, 7, 8];
const wierzchy = s => s.kol.map((c, i) => c.length ? { k: c[c.length - 1], i } : null).filter(Boolean);
const wart = (s, k) => R(k) + (S(k) === s.atu ? 20 : 0);
const bije = (s, a, b) => S(a) === S(b) ? R(a) > R(b) : S(a) === s.atu; // a bije b (b prowadzi albo wygrywa)
const lewaBierze = s => { let w = s.lewa[0]; for (const x of s.lewa) if (x !== w && bije(s, x.k, w.k)) w = x; return w; };
const nasze = s => s.lewy.reduce((a, x, p) => a + (automa(p) ? 0 : x), 0);
function nastepny(s, p) { return (p + 1) % s.n; }
// --- automa z kolumn ---
function wybierz(s, cand, chce, leadSuit) { // cand: [{ k, i }] legalne; reguły z karty pomocy
  const vis = wierzchy(s).map(x => x.k), dl = c => vis.filter(k => S(k) === c).length, rem = (a, b) => dl(S(a.k)) - dl(S(b.k)) || a.i - b.i;
  const min = t => t.slice().sort((a, b) => wart(s, a.k) - wart(s, b.k) || rem(a, b))[0], max = t => t.slice().sort((a, b) => wart(s, b.k) - wart(s, a.k) || rem(a, b))[0];
  if (!s.lewa.length) { if (chce) { const a = cand.filter(x => S(x.k) === s.atu); return max(a.length ? a : cand); } const n = cand.filter(x => S(x.k) !== s.atu); return min(n.length ? n : cand); }
  const w = lewaBierze(s), bij = cand.filter(x => bije(s, x.k, w.k)), naszaLewa = automa(w.p);
  if (chce) { if (naszaLewa) return min(cand); if (leadSuit !== null && cand.some(x => S(x.k) === leadSuit)) return bij.length ? min(bij) : min(cand); const a = bij.filter(x => S(x.k) === s.atu); if (a.length) return min(a); const n = cand.filter(x => S(x.k) !== s.atu); return min(n.length ? n : cand); }
  const nie = cand.filter(x => !bije(s, x.k, w.k)); return max(nie.length ? nie : cand);
}
export function ruchAutomy(s) {
  const top = wierzchy(s), c = s.lewa.length ? S(s.lewa[0].k) : null, wKol = c === null ? [] : top.filter(x => S(x.k) === c), cand = wKol.length ? wKol : top, chce = nasze(s) < s.cel;
  const x = wybierz(s, cand, chce, c), kol = s.kol[x.i]; if (kol.length < 2) return x.k;
  const pod = kol[kol.length - 2]; if (wKol.length && S(pod) !== c) return x.k; // podmianka: spodnia też musi być legalna
  const y = wybierz(s, [x, { k: pod, i: x.i }], chce, c); return y.k; // spodnia lepsza: gra spodnią, wierzch zostaje
}
function zKolumny(s, k) { for (const c of s.kol) { const i = c.lastIndexOf(k); if (i >= 0) { c.splice(i, 1); return; } } throw new Error('automa nie ma ' + k); }

const G = {
  id: 'zamki', nazwa: '8 Zamków', krotko: 'Koop 1-3: kampania ośmiu szturmów lewowych przeciw automie, zamki z celem i atu, moce', plik: 'wybrane/tt-zamki.txt',
  wersja: 'pełne zasady: solo, koop 2 i 3 os (partnerzy to boty), automa z kolumn z PODMIANKĄ, cztery moce. Przekupstwo ogłaszasz, gdy gracz wychodzi do lewy. Posłaniec w koop: wymieniasz się z partnerem obok siebie (wódz i następny gracz).',
  opcje: [{ id: 'tryb', nazwa: 'Tryb', lista: [['solo', 'solo'], ['2', 'koop 2 os (z botem)'], ['3', 'koop 3 os (z botami), talia 40']] }],
  mecz(o, l) { const n = ile(o), r = n === 5 ? [2, 3, 4] : [3, 4, 5, 6], z = tasuj(talia(r[0], r.at(-1)), l).slice(0, 8); return { n, zamki: z.map(k => ({ k, st: null })), moce: [0, 1, 2, 3] }; },
  nazwy: m => NAZ[m.n],
  rozdaj(m, l) {
    const n = m.n, t = tasuj(talia(n === 5 ? 5 : 7), l), P = gracze(n), rece = Array.from({ length: n }, () => []); for (const p of P) rece[p] = t.splice(0, 8);
    const a = t.splice(0, 16), kol = [0, 1, 2, 3].map(i => [a[4 + i], a[8 + i], a[12 + i], a[i]]); // wierzch: ostatni
    return { n, o: m.o, rece, kol, martwe: t, zamki: m.zamki.map(x => ({ ...x })), moce: m.moce.slice(), wodz: P[m.nr % P.length], faza: 'zamek', tura: P[m.nr % P.length], lewa: [], ost: null, lewy: Array(n).fill(0), odwr: [], przekup: false, zeszlo: [], braki: Array.from({ length: n }, () => [0, 0, 0, 0]), oddane: {}, atu: null, cel: 0, zamek: -1, pauza: 0, koniec: false, nrL: 0 };
  },
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura;
    if (s.faza === 'zamek') return s.zamki.map((z, i) => z.st === null ? 'z' + i : null).filter(Boolean);
    if (s.faza === 'taran') return ['cel-1', 'cel+1', 'bez'];
    if (s.faza === 'poslaniec') return ['posl', 'bez'];
    if (s.faza === 'daj' || s.faza === 'odloz') return s.rece[p].map(k => ({ k, a: s.faza }));
    if (s.faza === 'szpieg') { const L = ['bez']; for (const k of s.rece[p]) for (const x of wierzchy(s)) L.push({ k, c: x.i }); return L; }
    if (automa(p)) return [ruchAutomy(s)];
    const r = s.rece[p], c = s.lewa.length ? S(s.lewa[0].k) : null, f = c === null ? r : r.filter(k => S(k) === c), L = (f.length ? f : r).slice();
    if (!s.lewa.length && !s.przekup && s.moce.includes(1)) L.push('przekup'); return L;
  },
  automat: (s) => !s.koniec && s.faza === 'gra' && automa(s.tura) ? ruchAutomy(s) : null,
  graj(s, r) {
    const p = s.tura, P = gracze(s.n), usunMoc = m => s.moce.splice(s.moce.indexOf(m), 1);
    if (s.faza === 'zamek') { s.zamek = +r.slice(1); const k = s.zamki[s.zamek].k; s.atu = S(k); s.cel = celZamku(s, k); s.pauza++; return dalejPrzed(s, 'zamek'); }
    if (s.faza === 'taran') { if (r !== 'bez') { usunMoc(0); s.cel += r === 'cel-1' ? -1 : 1; } return dalejPrzed(s, 'taran'); }
    if (s.faza === 'poslaniec') { if (r === 'bez') return dalejPrzed(s, 'poslaniec'); usunMoc(2); if (s.n === 2) { s.rece[p].push(...s.martwe.splice(0, 2)); s.faza = 'odloz'; s.zostalo = 2; } else { s.faza = 'daj'; s.wym = [s.wodz, P[(P.indexOf(s.wodz) + 1) % P.length]]; s.zostalo = 2; } return; }
    if (s.faza === 'odloz') { s.rece[p].splice(s.rece[p].indexOf(r.k), 1); s.martwe.push(r.k); if (--s.zostalo === 0) dalejPrzed(s, 'poslaniec'); return; }
    if (s.faza === 'daj') { s.rece[p].splice(s.rece[p].indexOf(r.k), 1); (s.oddane[p] ||= []).push(r.k); if (--s.zostalo > 0) return; if (p === s.wym[0]) { s.tura = s.wym[1]; s.zostalo = 2; return; }
      const [a, b] = s.wym; s.rece[a].push(...s.oddane[b]); s.rece[b].push(...s.oddane[a]); s.oddane = {}; s.tura = s.wodz; return dalejPrzed(s, 'poslaniec'); }
    if (s.faza === 'szpieg') { if (r !== 'bez') { usunMoc(3); const c = s.kol[r.c], w = c.pop(); s.rece[p].splice(s.rece[p].indexOf(r.k), 1); s.rece[p].push(w); c.push(r.k); s.szpieg = r.k; } return dalejPrzed(s, 'szpieg'); }
    if (r === 'przekup') { usunMoc(1); s.przekup = true; return; }
    if (automa(p)) zKolumny(s, r); else s.rece[p].splice(s.rece[p].indexOf(r), 1);
    s.zeszlo.push(r); if (s.lewa.length) { const c = S(s.lewa[0].k); if (S(r) !== c && !automa(p)) s.braki[p][c] = 1; } else s.ost = null; s.lewa.push({ p, k: r });
    if (s.lewa.length < s.n) { s.tura = nastepny(s, p); return; }
    const w = lewaBierze(s).p, odw = s.przekup; let kto = w; if (odw) kto = automa(w) ? P[0] : 1; s.lewy[kto]++; s.odwr.push(odw); s.przekup = false; s.ost = { lewa: s.lewa, bierze: w, odw }; s.lewa = []; s.tura = w; s.pauza++; s.nrL++;
    if (s.nrL === 8) s.koniec = true;
  },
  wynik(s) { const lw = nasze(s), z = lw >= s.cel, moc = lw === s.cel, k = s.zamki[s.zamek].k; return { punkty: Array(s.n).fill(z ? 1 : 0), lw, opis: `<strong>${karta(k)} ${z ? (moc ? 'zdobyty na styk: moc ' + MOC[S(k)] : 'zdobyty, bez mocy') : 'przepadł'}</strong><br>${lewT(lw)}, cel ${s.cel}` }; },
  zamknij(m, s, w) { const z = m.zamki[s.zamek]; z.st = w.lw >= s.cel ? (w.lw === s.cel ? 'moc' : 'tak') : 'nie'; m.moce = s.moce.slice(); if (z.st === 'moc') m.moce.push(S(z.k)); m.punkty = Array(m.n).fill(m.zamki.filter(x => x.st === 'moc' || x.st === 'tak').length); },
  koniecMeczu(m) { if (m.zamki.some(z => z.st === null)) return null; const n = m.zamki.filter(x => x.st === 'moc' || x.st === 'tak').length, pr = progi(m.n), t = n >= pr[3] ? 'król' : n >= pr[2] ? 'hetman' : n >= pr[1] ? 'rycerz' : n >= pr[0] ? 'giermek' : ''; return { wygrana: n >= pr[1], tekst: `Zdobyte zamki: ${n} z 8${t ? ` - ${t}` : ''}` }; },
  punktyNazwa: (m, i) => i ? '' : `zamki <b>${m.zamki.filter(x => x.st === 'moc' || x.st === 'tak').length}</b> z ${m.zamki.filter(x => x.st !== null).length}`,
  tytul: m => `Szturm ${Math.min(8, m.nr + 1)} z 8`,
  steruje: (s, p) => p,
  losuj(s, kto, los) {
    const d = kopia(s), pula = [], miejsca = [];
    s.rece.forEach((r, p) => { if (p !== kto) r.forEach((k, i) => { pula.push(k); miejsca.push(['r', p, i]); }); });
    s.kol.forEach((c, i) => c.forEach((k, j) => { if (j < c.length - 1 && k !== s.szpieg) { pula.push(k); miejsca.push(['k', i, j]); } }));
    s.martwe.forEach((k, i) => { pula.push(k); miejsca.push(['m', i]); });
    for (const p in s.oddane) if (+p !== kto) s.oddane[p].forEach((k, i) => { pula.push(k); miejsca.push(['o', p, i]); });
    const ok = t => miejsca.every((x, i) => x[0] !== 'r' || !s.braki[x[1]][S(t[i])]); let t = pula; for (let i = 0; i < 30; i++) { t = tasuj(pula.slice(), los); if (ok(t)) break; }
    miejsca.forEach((x, j) => { if (x[0] === 'r') d.rece[x[1]][x[2]] = t[j]; else if (x[0] === 'k') d.kol[x[1]][x[2]] = t[j]; else if (x[0] === 'm') d.martwe[x[1]] = t[j]; else d.oddane[x[1]][x[2]] = t[j]; }); return d;
  },
  ocena(s) { if (!s.koniec) return Array(s.n).fill(0); const lw = nasze(s), v = lw >= s.cel ? 1 + (lw === s.cel ? .6 : 0) : -(s.cel - lw) * .3; return Array.from({ length: s.n }, (_, p) => automa(p) ? -v : v); },
  szybki(s, L, los) {
    if (s.faza === 'zamek' || s.faza === 'taran' || s.faza === 'poslaniec' || s.faza === 'szpieg') return L[Math.floor(los() * L.length)];
    if (s.faza === 'daj' || s.faza === 'odloz') return L.reduce((a, b) => wart(s, b.k) < wart(s, a.k) ? b : a);
    const K = L.filter(x => typeof x === 'number'); if (los() < .1) return K[Math.floor(los() * K.length)]; const chce = nasze(s) < s.cel;
    if (!s.lewa.length) return chce ? K.reduce((a, b) => wart(s, b) > wart(s, a) ? b : a) : K.reduce((a, b) => wart(s, b) < wart(s, a) ? b : a);
    const w = lewaBierze(s), bij = K.filter(k => bije(s, k, w.k)); if (!automa(w.p) || !chce) { const n = K.filter(k => !bije(s, k, w.k)); if (!chce) return (n.length ? n : K).reduce((a, b) => wart(s, b) > wart(s, a) ? b : a); return K.reduce((a, b) => wart(s, b) < wart(s, a) ? b : a); }
    return (bij.length ? bij : K).reduce((a, b) => wart(s, b) < wart(s, a) ? b : a);
  },
  kandydaci: (s, L) => s.faza === 'szpieg' ? L.filter(x => x === 'bez' || S(x.k) !== s.atu) : L,
  tokeny: (s, r) => typeof r === 'string' ? (r[0] === 'z' && s.faza === 'zamek' ? ['z' + r.slice(1)] : null) : r.c !== undefined ? ['k' + r.k, 'c' + r.c] : ['k' + r.k],
  etykieta: (s, r) => typeof r === 'number' ? karta(r) : r === 'przekup' ? 'Przekupstwo (♦): ta lewa na odwrót' : r === 'cel-1' ? `Taran: cel ${s.cel - 1}` : r === 'cel+1' ? `Taran: cel ${s.cel + 1} (po moc)` : r === 'posl' ? `Posłaniec: ${s.n === 2 ? 'dobierz 2, odłóż 2' : 'wymiana 2 kart z partnerem'}` : r === 'bez' ? 'Bez mocy' : r[0] === 'z' ? `Zamek ${karta(s.zamki[+r.slice(1)].k)}` : r.c !== undefined ? `Szpieg: ${karta(r.k)} za ${karta(s.kol[r.c].at(-1))}` : `${r.a === 'daj' ? 'Oddaj' : 'Odłóż'} ${karta(r.k)}`,
  potwierdz: (s, r) => G.etykieta(s, r),
  kolumny: () => 0, etap: s => s.faza, bezDziennika: true, jednostka: 'zamek', testM: 30,
  widok(s, ja, U) {
    const N = NAZ[s.n], zam = s.zamki.map((z, i) => { const t = `${karta(z.k)}${s.n === 5 ? `<small>cel ${celZamku(s, z.k)}</small>` : ''}${U.moc(z.k)}`; return s.faza === 'zamek' && z.st === null && U.gram ? U.cel('z' + i, t, 'karta') : `<span class="zad${z.st === 'moc' || z.st === 'tak' ? ' ok' : z.st === 'nie' ? ' zle' : ''}${i === s.zamek ? ' to' : ''}">${karta(z.k)}${z.st === 'moc' ? '★' : z.st === 'tak' ? '✓' : z.st === 'nie' ? '✗' : U.moc(z.k)}</span>`; }).join(' ');
    const moce = s.moce.length ? s.moce.slice().sort().map(m => `${kolor(m)} ${MOC[m]}`).join(', ') : 'brak';
    const kol = `<div class="karty">${s.kol.map((c, i) => `<div class="kolor">${c.length ? (s.faza === 'szpieg' && U.gram ? U.cel('c' + i, karta(c.at(-1)), 'karta') : `<span class="duza">${karta(c.at(-1))}</span>`) : '·'}<small>${c.length > 1 ? `+${c.length - 1}` : ''}</small></div>`).join('')}</div>`;
    const gr = {}; for (let p = 0; p < s.n; p++) if (p !== ja) gr[p] = { nazwa: N[p], info: `${lewT(s.lewy[p])}${p === s.wodz ? ' · wódz' : ''}${!automa(p) && s.rece[p] ? ` · ${s.rece[p].length} kart` : ''}` };
    const lewa = s.faza === 'gra' || s.koniec ? srodekLewy(s, U, s.n, ja) + (s.ost && s.ost.odw && !s.lewa.length ? '<div class="opis">ta lewa na odwrót (Przekupstwo)</div>' : s.przekup ? '<div class="opis">Przekupstwo: ta lewa liczy się na odwrót</div>' : '') : '';
    const pyt = s.koniec || !U.gram ? '' : s.faza === 'zamek' ? 'Wybierz zamek do szturmu: karta = cel (co najmniej tyle lew) i atu.' : s.faza === 'taran' ? 'Taran (♣): zmienić cel?' : s.faza === 'poslaniec' ? 'Posłaniec (♥): użyć?' : s.faza === 'szpieg' ? 'Szpieg (♠): kliknij swoją kartę i wierzch kolumny automy, albo bez mocy.' : s.faza === 'daj' ? `Wybierz kartę dla partnera (${s.zostalo} jeszcze).` : s.faza === 'odloz' ? `Odłóż kartę (${s.zostalo} jeszcze).` : 'Twoja karta.';
    return { info: [s.zamek >= 0 ? `szturm ${karta(s.zamki[s.zamek].k)}: atu ${kolor(s.atu)}, cel <b>${s.cel}</b>, macie <b>${nasze(s)}</b>` : 'wybór zamku', `moce: ${moce}`], gracze: gr,
      srodek: `<div class="opis">zamki: ${zam}</div><div class="opis">automa (wierzchy kolumn):</div>${kol}${lewa}`, reka: s.rece[ja] ? (s.koniec ? U.tekst(s.rece[ja]) : U.reka(s.rece[ja])) : '', pytanie: pyt };
  },
  wyjasnij: s => ['Osiem zamków: karta zamku to cel (co najmniej tyle lew z ośmiu) i atu (jej kolor). Każdy szturmujecie raz, wódz wybiera który.', 'Lew równo tyle co cel: zamek zdobyty i daje moc swojego koloru. Więcej: zdobyty bez mocy. Mniej: przepada.', 'Automa gra z czterech kolumn, widać wierzchy. Chce lewę, póki nie macie celu, potem wciska nadróbki. PODMIANKA: zagląda pod wybraną kartę i gra spodnią, jeśli lepsza.', 'Moce (każda raz): ♣ Taran - cel ±1; ♠ Szpieg - przed pierwszą lewą karta z ręki za wierzch kolumny; ♥ Posłaniec - wymiana 2 kart (solo: dobierz 2 odłożone, odłóż 2); ♦ Przekupstwo - lewa liczy się na odwrót.', `Wygrana: ${s && s.n === 5 ? '7' : '6'} zamków (rycerz); ${s && s.n === 5 ? '6 giermek, 8 hetman, 9' : '5 giermek, 7 hetman, 8 król'}.`],
  karty: s => [...s.rece.flat(), ...s.kol.flat(), ...s.martwe, ...s.zeszlo, ...Object.values(s.oddane).flat()], talia: s => talia(s.n === 5 ? 5 : 7),
};
// po wyborze zamku: kolejne moce do decyzji (wódz), potem gra
function dalejPrzed(s, po) {
  const kol = ['zamek', 'taran', 'poslaniec', 'szpieg'], m = { taran: 0, poslaniec: 2, szpieg: 3 };
  for (let i = kol.indexOf(po) + 1; i < kol.length; i++) { const f = kol[i]; if (s.moce.includes(m[f])) { s.faza = f; s.tura = s.wodz; return; } }
  s.faza = 'gra'; s.tura = s.wodz; s.pauza++;
}
export default G;
