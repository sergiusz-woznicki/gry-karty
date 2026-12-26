// Realms & Royals (Marek J. Kolcun, 2021), 2-4 os: płacisz kartami z ręki za nowe karty i za figury, wydane wracają dopiero za całą turę; punkty za figury i za przewagę w kolorach. Zasady: gry/wybrane/inne-realms.txt, pomiary: sim/realms.mjs.
// Ruchy: 'wez' (zbierz wydane), { a: 'kup' | 'fig', k: cel, m: zapłata }, { a: 'tal', m }. m rosnąco, tylko zapłaty bez zbędnej karty (nadpłata nic nie daje); bot dostaje po ILE najtańszych na cel (G.bot).
// We dwoje zaczynający bierze na start najtańszą kartę z rynku [Z].
// s.odrz[p]: wydane, s.fig[p]: zdobyte figury, s.tajne[p]: karty z talii, których rywale jeszcze nie widzieli, s.stosy: figury J, Q, K (wierzch na końcu, reszta stosu nieznana), s.ostatnia: ktoś ma 40 punktów figur.
import { R, S, K, ZNAK, karta, karty, kart, kolor, pkt, ranga, sortuj, usun } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const jok = k => S(k) === 4, wart = k => jok(k) ? 1 : R(k), suma = t => t.reduce((a, k) => a + wart(k), 0), ILE = 3, NAZWY = { 2: ['Ty', 'Bot'], 3: ['Ty', 'Lewy', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'] };
export const CEL = 40, FIGP = [10, 15, 20], PKOL = [15, 20, 25, 10]; // punkty: figura J, Q, K; przewaga w ♣ ♦ ♥ ♠
export const CZYM = [[1, 3], [0, 2], [3], [0, 1, 2]]; // kolory, którymi płaci się za kartę ♣ ♦ ♥ ♠; za ♠ co najmniej jedna czerwona
const TAL = [...[0, 1, 2, 3].flatMap(c => Array.from({ length: 13 }, (_, i) => K(c, i + 1))), K(4, 0), K(4, 1)], KOLEJ = [2, 1, 0, 3], nazwa = k => jok(k) ? '★' : ranga(R(k)) + ZNAK[S(k)];
export const koszt = (s, p, f) => FIGP[R(f) - 11] - s.fig[p].filter(x => R(x) === R(f)).length, punktyF = t => t.reduce((a, f) => a + FIGP[R(f) - 11], 0);
/** Ile warta jest zapłata m: suma kart i +1 za każdą własną figurę w kolorze którejś z nich. Joker to as dowolnego z kolorów kol; czer: musi być czerwona. -1: tak nie wolno. */
export function moc(s, p, m, kol, czer) {
  const il = [0, 0, 0, 0], jest = [false, false, false, false]; for (const f of s.fig[p]) il[S(f)]++; let v = 0, j = 0, b = 0; for (const k of m) { v += wart(k); if (jok(k)) j++; else jest[S(k)] = true; }
  for (let c = 0; c < 4; c++) if (jest[c]) b += il[c]; if (!j) return czer && !jest[1] && !jest[2] ? -1 : v + b;
  const idz = (n, x) => { if (!n) return czer && !jest[1] && !jest[2] ? -1 : x; let naj = -1; for (const c of kol) { const byl = jest[c]; jest[c] = true; naj = Math.max(naj, idz(n - 1, x + (byl ? 0 : il[c]))); jest[c] = byl; } return naj; }; return idz(j, v + b);
}
function zaplaty(s, p, kol, cel, czer, ile) {
  const t = s.rece[p].filter(k => jok(k) || kol.includes(S(k))).sort((a, b) => wart(b) - wart(a) || a - b), W = [], ok = m => m.length > 0 && moc(s, p, m, kol, czer) >= cel;
  const m = [], idz = i => { if (ok(m)) { if (m.every((_, j) => !ok(m.filter((_, x) => x !== j)))) W.push(m.slice()); return; } for (let j = i; j < t.length; j++) { m.push(t[j]); idz(j + 1); m.pop(); } }; idz(0);
  return (ile < W.length ? W.sort((a, b) => suma(a) - suma(b) || a.length - b.length).slice(0, ile) : W).map(x => x.sort((a, b) => a - b));
}
function ruchy(s, ile) {
  if (s.koniec) return []; const p = s.tura, L = s.odrz[p].length ? ['wez'] : [];
  for (const k of s.rynek) { const c = S(k); if (jok(k)) { for (let x = 0; x < 4; x++) for (const m of zaplaty(s, p, [x], 5, false, ile)) if (m.some(y => !jok(y))) L.push({ a: 'kup', k, m }); } else for (const m of zaplaty(s, p, CZYM[c], R(k), c === 3, ile)) L.push({ a: 'kup', k, m }); }
  for (const x of s.stosy) if (x.length) { const f = x.at(-1); for (const m of zaplaty(s, p, [S(f)], koszt(s, p, f), false, ile)) L.push({ a: 'fig', k: f, m }); }
  for (const m of zaplaty(s, p, [0, 1, 2, 3], 5, false, ile)) L.push({ a: 'tal', m });
  return L.length ? L : ['wez'];
}
/** Stan punktów: { pkt, sm: sumy kolorów z jokerami, lid: kto prowadzi w kolorze albo -1 }. Jokery (+5) każdy przydziela najlepiej dla siebie, po kolei; zaczynający ostatni. */
export function wyniki(s) {
  const n = s.n, w = s.rece.map((h, p) => [...h, ...s.odrz[p]]), sm = w.map(t => [0, 1, 2, 3].map(c => t.reduce((a, k) => a + (S(k) === c ? R(k) : 0), 0))), nis = w.map(t => [0, 1, 2, 3].map(c => t.reduce((a, k) => S(k) === c && R(k) < a ? R(k) : a, 99))), fig = s.fig.map(punktyF);
  const lider = c => { let b = 0; for (let p = 1; p < n; p++) if (sm[p][c] > sm[b][c] || (sm[p][c] === sm[b][c] && nis[p][c] < nis[b][c])) b = p; return sm[b][c] ? b : -1; }, licz = () => { const v = fig.slice(); for (let c = 0; c < 4; c++) { const b = lider(c); if (b >= 0) v[b] += PKOL[c]; } return v; };
  for (let i = 1; i <= n; i++) { const p = (s.start + (s.jokOd ? i - 1 : n - i)) % n, j = w[p].filter(jok).length; if (!j) continue; let naj = null, nv = -1e9;
    for (const a of KOLEJ) for (const b of j > 1 ? KOLEJ : [-1]) { sm[p][a] += 5; if (b >= 0) sm[p][b] += 5; const v = licz(), x = v[p] - Math.max(...v.filter((_, q) => q !== p)); sm[p][a] -= 5; if (b >= 0) sm[p][b] -= 5; if (x > nv) { nv = x; naj = [a, b]; } } sm[p][naj[0]] += 5; if (naj[1] >= 0) sm[p][naj[1]] += 5; }
  return { pkt: licz(), sm, lid: [0, 1, 2, 3].map(lider) };
}
/** Kto wygrywa: najwięcej punktów, przy remisie więcej kart ♥, potem ♦, ♣, ♠, jokerów. */
export function zwyciezcy(s, v = wyniki(s).pkt) { const mx = Math.max(...v); let L = v.flatMap((x, p) => x === mx ? [p] : []); for (const c of [...KOLEJ, 4]) { if (L.length < 2) break; const il = p => [...s.rece[p], ...s.odrz[p]].filter(k => S(k) === c).length, m = Math.max(...L.map(il)); L = L.filter(p => il(p) === m); } return L; }
const widoczne = (s, ja) => s.koniec ? s : { ...s, rece: s.rece.map((h, p) => p === ja ? h : h.filter(k => !s.tajne[p].includes(k))) };
const G = {
  id: 'realms', nazwa: 'Realms & Royals', krotko: 'Płacisz kartami za mocniejsze i za figury. Wydane wracają na rękę dopiero za całą turę, a liczą się też przewagi w kolorach', plik: 'wybrane/inne-realms.txt',
  wersja: '2, 3 albo 4 osoby, z botami. Sumy, zniżki i przewagi liczy aplikacja; przy płaceniu podświetla tylko karty, które coś zmieniają.', horyzont: 300,
  opcje: [{ id: 'osob', nazwa: 'Graczy', lista: [['2', 'we dwoje'], ['3', '3 osoby'], ['4', '4 osoby']] }],
  mecz: o => ({ n: +o.osob }),
  rozdaj(m, l) {
    const n = m.n, stosy = [11, 12, 13].map(r => tasuj([0, 1, 2, 3].map(c => K(c, r)), l)), t = tasuj(TAL.filter(k => !jok(k) && R(k) < 11), l), rece = Array.from({ length: n }, () => t.splice(-2)); for (const h of rece) while (suma(h) < 15) h.push(t.pop());
    const rynek = t.splice(-3), cenna = k => R(k) * 100 + PKOL[S(k)], naj = h => Math.min(...h.map(cenna)); let st = 0; for (let p = 1; p < n; p++) if ((suma(rece[p]) - suma(rece[st]) || naj(rece[p]) - naj(rece[st])) < 0) st = p;
    if (n === 2) { const k = rynek.reduce((a, b) => cenna(b) < cenna(a) ? b : a); rynek[rynek.indexOf(k)] = t.pop(); rece[st].push(k); } // [Z] słabsza ręka, która zaczyna, wygrywała 38%
    return { n, rece, odrz: rece.map(() => []), fig: rece.map(() => []), tajne: rece.map(() => []), rynek, stosy, t: tasuj([...t, K(4, 0), K(4, 1)], l), tura: st, start: st, ostatnia: false, tur: 0, akc: [0, 0, 0, 0], zd: [], pauza: 0, koniec: false };
  },
  talia: TAL, karty: s => [...s.t, ...s.rynek, ...s.stosy.flat(), ...s.rece.flat(), ...s.odrz.flat(), ...s.fig.flat()],
  ruchy: s => ruchy(s, Infinity),
  graj(s, r) {
    const p = s.tura; s.zd = []; if (r === 'wez') { s.rece[p].push(...s.odrz[p].splice(0)); s.akc[0]++; } else {
      for (const k of r.m) { usun(s.rece[p], k); s.odrz[p].push(k); } s.tajne[p] = s.tajne[p].filter(k => !r.m.includes(k));
      if (r.a === 'kup') { const i = s.rynek.indexOf(r.k); if (s.t.length) s.rynek[i] = s.t.pop(); else s.rynek.splice(i, 1); s.rece[p].push(r.k); s.akc[1]++; } else if (r.a === 'tal') { const k = s.t.pop(); s.rece[p].push(k); s.tajne[p].push(k); s.akc[2]++; } else { s.stosy.find(x => x.at(-1) === r.k).pop(); s.fig[p].push(r.k); s.akc[3]++; }
    }
    s.tur++; s.tura = (p + 1) % s.n; if (!s.t.length) { s.koniec = true; s.zd.push('<b>talia się skończyła</b>, koniec gry'); } else if (!s.ostatnia && punktyF(s.fig[p]) >= CEL) { s.ostatnia = true; if (s.tura !== s.start) { s.pauza++; s.zd.push(`<b>${punktyF(s.fig[p])} punktów za figury</b>: gracie do końca tej kolejki`); } }
    if (s.ostatnia && s.tura === s.start && !s.koniec) { s.koniec = true; s.zd.push(`<b>ktoś ma ${CEL} punktów za figury</b>, koniec gry`); } if (s.koniec) s.pauza++;
  },
  sam: s => ruchy(s, 1).length === 1, zdarzenia: s => s.zd,
  opis(s, r) { return r === 'wez' ? `zbiera wydane: ${karty(sortuj(s.odrz[s.tura]))}` : r.a === 'tal' ? `dobiera z talii za ${karty(r.m)}` : `${r.a === 'fig' ? 'zdobywa' : 'bierze z rynku'} ${karta(r.k)} za ${karty(r.m)}`; },
  wynik(s) {
    const { pkt: v, lid } = wyniki(s), w = zwyciezcy(s, v), im = NAZWY[s.n];
    return { punkty: v, opis: `<strong>${w.length > 1 ? `Remis: ${w.map(p => im[p]).join(', ')}` : w[0] ? `Wygrywa ${im[w[0]]}` : 'Wygrywasz'}${v.filter(x => x === v[w[0]]).length > w.length ? ' (remis w punktach, decydują karty)' : ''}</strong>${v.map((x, p) => `<br>${im[p]}: <b>${x}</b> = figury ${punktyF(s.fig[p])}${KOLEJ.filter(c => lid[c] === p).map(c => ` + ${kolor(c)} ${PKOL[c]}`).join('')}`).join('')}` };
  },
  zamknij(m, s) { m.wyg = zwyciezcy(s); },
  koniecMeczu: m => { if (!m.nr) return null; const ja = m.wyg.includes(0), rem = ja && m.wyg.length > 1; return { wygrana: rem ? null : ja, tekst: `${rem ? 'Remis' : ja ? 'Wygrana' : 'Przegrana'} ${m.punkty.join(' : ')}` }; },
  // ukryte: talia, karty dobrane z niej przez rywali i kolejność figur pod wierzchem stosów
  losuj(s, ja, l) { const d = kopia(s), U = tasuj([...s.t, ...s.tajne.flatMap((x, p) => p === ja ? [] : x)], l); s.tajne.forEach((x, p) => { if (p === ja) return; d.tajne[p] = U.splice(0, x.length); d.rece[p] = s.rece[p].map(k => { const i = x.indexOf(k); return i < 0 ? k : d.tajne[p][i]; }); }); d.t = U; d.stosy = s.stosy.map(x => x.length > 2 ? [...tasuj(x.slice(0, -1), l), x.at(-1)] : x.slice()); return d; },
  ocena(s) { const v = wyniki(s).pkt, w = s.koniec ? zwyciezcy(s, v) : []; return v.map((x, p) => { const m = Math.max(...v.filter((_, q) => q !== p)); return (x === m ? (w.includes(p) ? (w.length > 1 ? 0 : 1) : -1) : Math.sign(x - m)) + (x - m) * .005; }); },
  szybki(s, L, l) { const p = s.tura; let b = L[0], bv = -1e9; for (const r of L) { const v = (r === 'wez' ? suma(s.odrz[p]) * .35 - s.rece[p].length * .3 : r.a === 'fig' ? 9 + FIGP[R(r.k) - 11] * .5 : r.a === 'kup' ? 3 + (jok(r.k) ? 5 : R(r.k)) * .7 - (suma(r.m) - R(r.k)) * .3 : 3.5) + l() * 3; if (v > bv) { bv = v; b = r; } } return b; },
  tokeny: (s, r) => r === 'wez' ? null : [r.a === 'tal' ? 'talia' : 'k' + r.k, ...r.m.map(k => 'k' + k)],
  etykieta: (s, r) => r === 'wez' ? (s.odrz[s.tura].length ? `Zbierz wydane (${kart(s.odrz[s.tura].length)})` : 'Pas') : `${r.a === 'tal' ? 'Dobierz z talii' : r.a === 'fig' ? `Zdobądź ${nazwa(r.k)}` : `Weź ${nazwa(r.k)}`} za ${r.m.map(nazwa).join(' ')}`,
  potwierdz: (s, r) => G.etykieta(s, r), jednostka: 'szansa: 1 wygrana, −1 przegrana', testM: 45, bezPunktow: true, tytul: (m, s) => s.koniec ? 'koniec' : `kolejka ${Math.floor(s.tur / s.n) + 1}`,
  wyjasnij: (s, ja = 0) => ['W turze robisz jedno: bierzesz kartę z rynku, zdobywasz figurę, dobierasz z talii albo zbierasz swoje wydane karty na rękę. Dotknij celu i kart, którymi płacisz.', 'Karta z rynku kosztuje tyle, ile jest warta (as 1), a płaci się tylko kolorami podanymi pod nią. Za ♠ trzeba dać choć jedną czerwoną. Joker z rynku: 5 w jednym kolorze. Karta z talii: 5 czymkolwiek.', 'Figura kosztuje 10, 15 albo 20 w swoim kolorze. Każda twoja figura tej samej rangi obniża cenę następnych o 1, a każda figura w kolorze, którym płacisz, dodaje 1 do zapłaty. Podana cena ma już zniżkę.', 'Joker w ręce to as dowolnego koloru.', `Tabela: sumy kart w kolorach, z ręki i wydanych razem, pogrubiona prowadzi i na końcu daje punkty z nagłówka. Jokery (po 5) są już dopisane tam, gdzie dają najwięcej. Kart, których nie widziałeś, tabela nie liczy.`, `Koniec: ktoś ma ${CEL} punktów za figury i kończycie kolejkę, albo skończyła się talia. Zaczynał: ${NAZWY[s.n][s.start]}${s.n === 2 ? ' (dostał za to na start najtańszą kartę z rynku)' : ''}.`, `Pozostałe figury w stosach: ${['J', 'Q', 'K'].map((_, i) => karty(sortuj(s.stosy[i])) || 'brak').join(' · ')}.`],
  widok(s, ja, U) {
    const kon = s.koniec, im = NAZWY[s.n], W = widoczne(s, ja), y = wyniki(W), g = {}, ta = [...U.zazn], ob = p => ja ? 'gracz ' + p : im[p];
    s.rece.forEach((h, p) => { const f = s.fig[p].length ? `figury ${karty(s.fig[p])}` : '', x = kon ? 0 : s.tajne[p].length, zn = W.rece[p]; g[p] = p === ja ? { info: f } : { info: f, karty: `<div class="opis">ręka: ${h.length ? karty(sortuj(zn)) : 'pusta'}${x ? `${zn.length ? ' +' : ''}${x} z talii` : ''}</div>${s.odrz[p].length ? `<div class="opis">wydane: ${karty(sortuj(s.odrz[p]))}</div>` : ''}` }; });
    const tab = `<table class="punkty"><tr><th></th>${KOLEJ.map(c => `<th>${kolor(c)} ${PKOL[c]}</th>`).join('')}<th>figury</th><th>razem</th></tr>${im.map((_, i) => { const p = (ja + i) % s.n; return `<tr><td>${ob(p)}</td>${KOLEJ.map(c => `<td>${y.lid[c] === p ? `<b>${y.sm[p][c]}</b>` : y.sm[p][c]}</td>`).join('')}<td>${punktyF(s.fig[p])}</td><td>${y.pkt[p]}</td></tr>`; }).join('')}</table>`;
    const cel = ta.find(t => t === 'talia' || (/^k/.test(t) && !s.rece[ja].includes(+t.slice(1)))), dal = ta.filter(t => t !== cel).map(t => +t.slice(1)); let pyt = '';
    if (U.gram) { if (!cel) pyt = `${s.ostatnia ? 'Ostatnia kolejka. ' : ''}Co bierzesz i czym płacisz?`; else { const k = cel === 'talia' ? 0 : +cel.slice(1), f = k && !jok(k) && R(k) > 10, ile = !k || jok(k) ? 5 : f ? koszt(s, ja, k) : R(k), kol = !k || jok(k) ? [0, 1, 2, 3] : f ? [S(k)] : CZYM[S(k)], m = dal.length ? moc(s, ja, dal, kol, false) : 0; pyt = `${k ? karta(k) : 'Karta z talii'}: zapłacone <b>${m}</b> z ${ile}${k && !jok(k) && S(k) === 3 && !f && m >= ile ? ', brakuje czerwonej karty' : ''}`; } }
    return { info: [`talia <b>${s.t.length}</b>`, ...(s.ostatnia && !kon ? ['<b>ostatnia kolejka</b>'] : [])], gracze: g, pytanie: pyt,
      srodek: `${kon ? '' : `<div class="krolestwo"><div><div class="opis">figury</div><div class="karty">${s.stosy.map(x => x.length ? U.kz(x.at(-1)) : '').join('')}</div></div><div><div class="opis">rynek</div><div class="karty">${s.rynek.map(k => U.kz(k)).join('')}${U.cel('talia', 'talia', 'karta')}</div></div></div>`}${s.n > 2 && !kon ? '' : tab}`, // na 3-4 osoby środek jest wąski, więc tabela idzie pod rękę
      reka: `${kon ? `<div class="karty">${karty(sortuj(s.rece[ja]))}</div>` : U.reka(s.rece[ja])}${s.odrz[ja].length ? `<div class="opis">wydane: ${karty(sortuj(s.odrz[ja]))}</div>` : ''}${s.n > 2 && !kon ? tab : ''}` };
  },
};
G.bot = { ...G, ruchy: s => ruchy(s, ILE), bot: undefined };
export default G;
