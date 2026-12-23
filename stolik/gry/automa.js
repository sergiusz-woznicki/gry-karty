// Brydż z automą: kontrakt z bilansu punktów i kropek, rozgrywka przeciw automie grającej według karty pomocy. Zasady: gry/wybrane/solo-brydz-z-automa.txt.
// Miejsca: 0 S (ty), 1 W, 2 N, 3 E. Automa nie losuje kart z głowy, tylko z widocznych grup (kolor, kropka od 9), jak przy stole.
import { K, S, R, BA, NAZWY, ile, maxPo, minPo, talia, sortuj, kolor, karta, lew as lewT } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
import { poloz, bierze, doKoloru, szybkaKarta, srodekLewy } from '../wspolne/lewy.js'; import { stanZapisu, punkty as zapisRozdania } from '../czwarty/src/zapis.js';

const KROPKA = 9, M = ['S', 'W', 'N', 'E'], PHN = [0, 2, 3, 5, 7, 8, 10, 12, 13, 15, 17, 18, 20], para = p => p & 1, kropka = k => R(k) >= KROPKA;
export const PH = r => r.reduce((a, k) => a + Math.max(0, R(k) - 10), 0), dl = (r, c) => ile(r, k => S(k) === c), kropek = r => ile(r, kropka);
/** Miano dwóch rąk z koszulek: 4 BA. */
export function miano(a, b) {
  const n = [0, 1, 2, 3].map(c => dl(a, c) + dl(b, c)), naj = (x, y) => Math.max(n[x], n[y]) < 8 ? -1 : n[y] >= n[x] ? y : x, st = naj(2, 3); if (st >= 0) return st;
  if ([a, b].every(r => [0, 1, 2, 3].every(c => dl(r, c) >= 2))) return BA; const ml = naj(0, 1); return ml >= 0 ? ml : BA;
}
export const krotkosci = (a, b, m) => m === BA ? 0 : [a, b].reduce((s, r) => s + [0, 1, 2, 3].reduce((t, c) => t + (c === m ? 0 : Math.max(0, 3 - dl(r, c))), 0), 0);
export function wysokosc(m, p) { if (p >= 37) return 7; if (p >= 33) return 6; return m === BA ? (p >= 25 ? 3 : p >= 23 ? 2 : 1) : m >= 2 ? (p >= 26 ? 4 : p >= 23 ? 3 : 2) : p >= 29 ? 5 : p >= 23 ? 3 : 2; }
const PROGI = { wyK: [24, 29, 34, 99], wyBA: [23, 27, 31, 35, 99], oniK: [24, 28, 33, 38, 99], oniBA: [22, 26, 29, 32, 35, 99] };
export const norma = (my, m, p) => my ? (m === BA ? 8 + PROGI.wyBA.findIndex(x => p <= x) : 9 + PROGI.wyK.findIndex(x => p <= x)) : m === BA ? 7 + PROGI.oniBA.findIndex(x => p <= x) : 8 + PROGI.oniK.findIndex(x => p <= x);
/** Kto gra i co: null, gdy trzeba rozdać jeszcze raz. */
export function bilans(rece) {
  const ph = PH(rece[0]), n = PHN[kropek(rece[2])], wy = ph + n, oni = 40 - wy, strony = [[0, 2, wy], [3, 1, oni]].map(([r, d, p]) => { const m = miano(rece[r], rece[d]), kr = krotkosci(rece[r], rece[d], m); return { r, m, ph: p, kr, pkt: p + kr }; }); let my;
  if (wy >= 23) my = true; else if (wy <= 17) my = false; else { const [a, b] = strony; if (a.pkt !== b.pkt) my = a.pkt > b.pkt; else if (a.m !== b.m) my = a.m > b.m; else if (a.m === BA) return null; else my = true; } // to samo miano w kolorze po obu stronach nie zdarza się (8 + 8 > 13)
  const x = strony[my ? 0 : 1]; return { ph, n, wy, oni, my, strony, m: x.m, w: wysokosc(x.m, x.pkt), pkt: x.pkt, bliskie: wy > 17 && wy < 23 };
}
const st = s => s.strona; // 0 my, 1 oni (strona rozgrywająca)
const zywe = (s, c) => { let m = 0; for (const r of s.rece) for (const k of r) if (S(k) === c && R(k) > m) m = R(k); return m; };
const rozstrzygnieta = s => { const w = bierze(G, s), c = S(s.lewa[0].k); return S(w.k) !== c || R(w.k) === 14 || R(w.k) > zywe(s, c); };
const razem = (s, p, c) => dl(s.rece[p], c) + dl(s.rece[(p + 2) & 3], c);
/** Ruch automy z karty pomocy. Zakryta ręka: losowa karta z grupy (kropka / bez), odkryty dziadek W: dokładnie. */
export function ruchAutomy(s, los) {
  const p = s.tura, r = s.rece[p], L = doKoloru(G, s), pa = (p + 2) & 3, dziadek = p === s.dziadek, atu = s.atu, los1 = t => t[Math.floor(los() * t.length)], grupa = (t, kr) => { const a = t.filter(k => kropka(k) === kr); return los1(a.length ? a : t); }, niska = t => minPo(t, R), bezK = t => dziadek ? niska(t) : grupa(t, false);
  const zrzutka = () => { const b = L.filter(k => S(k) !== atu), t = b.length ? b : L, c = maxPo([...new Set(t.map(S))], c => dl(r, c) * 10 + c); return bezK(t.filter(k => S(k) === c)); };
  const najdluzszy = () => { const b = [3, 2, 1, 0].filter(c => dl(r, c) && (c !== atu || r.every(k => S(k) === atu))); return maxPo(b, c => razem(s, p, c) * 10 + c); };
  if (!s.lewa.length) {
    const t = c => r.filter(k => S(k) === c), wyjdz = c => { const a = t(c); return dziadek ? niska(a) : grupa(a, kropek(a) >= 2); };
    if (para(p) !== st(s)) { const o = s.wyszedl[pa]; return wyjdz(o !== null && dl(r, o) ? o : najdluzszy()); }
    const on = [(p + 1) & 3, (p + 3) & 3], ich = c => on.reduce((a, q) => a + dl(s.rece[q], c), 0), wysoka = c => dziadek ? maxPo(t(c), R) : wyjdz(c);
    if (atu !== BA && dl(r, atu) && ich(atu) && razem(s, p, atu) > ich(atu)) return wysoka(atu);
    const w = s.rece[s.dziadek]; for (const c of [3, 2, 1, 0]) if (dl(r, c) && w.some(k => S(k) === c && R(k) === zywe(s, c)) && (atu === BA || c === atu || on.every(q => dl(s.rece[q], c) || !dl(s.rece[q], atu)))) return wysoka(c);
    return wyjdz(najdluzszy());
  }
  const c = S(s.lewa[0].k), w = bierze(G, s), poz = s.lewa.length, partner = para(w.p) === para(p);
  if (dl(r, c)) {
    const kropk = poz >= 2 && !rozstrzygnieta(s) && !(poz === 3 && partner); if (!dziadek) return grupa(L, kropk);
    if (!kropk) return niska(L); const b = L.filter(k => S(w.k) === c && R(k) > R(w.k)); return niska(b.length ? b : L);
  }
  if (partner && (poz === 3 || rozstrzygnieta(s))) return zrzutka();
  return atu !== BA && dl(r, atu) ? bezK(L.filter(k => S(k) === atu)) : zrzutka();
}
const KOD = 'CDHSN', opisK = s => `${s.w}${kolor(s.atu)}${s.kontra ? ' ktr' : ''}`;
const zal = (m, strona) => m.o.zapis === 'porownawczy' ? false : stanZapisu(m.o.zapis, m.rozdania).zal[strona];
const G = {
  dane: '1 os, 52k, średnia, S. LEW DZI. Miary: 3·4·4 +1. Autor/źródło: pomysł własny.', id: 'automa', nazwa: 'Brydż z automą', krotko: 'Sama rozgrywka i obrona: kontrakt z bilansu, reszta rąk gra według reguł', plik: 'wybrane/solo-brydz-z-automa.txt', jednostka: s => s.porown ? 'lewy' : 'punkty jak na turnieju',
  wersja: 'wszystko poniżej; aplikacja tasuje, liczy punkty strony, gra za automę i prowadzi zapis. Koszulki: kolor i kropka (●) od 9. Rozdanie 20:20 w BA tasuje się samo od nowa.',
  opcje: [{ id: 'zapis', nazwa: 'Zapis', lista: [['rober', 'rober'], ['chicago', 'chicago (4 rozdania)'], ['porownawczy', 'porównawczy']] }, { id: 'ile', nazwa: 'Rozdań w porównawczym', lista: [[8, '8'], [4, '4']] }],
  nazwy: () => ['Ty (S)', 'W', 'N (partner)', 'E'],
  mecz: () => ({ n: 4, rozdania: [] }),
  rozdaj(m, los) {
    let rece, b; do { const t = tasuj(talia(), los); rece = [0, 1, 2, 3].map(p => t.slice(p * 13, p * 13 + 13)); b = bilans(rece); } while (!b);
    const s = { rece, lewa: [], ost: null, tura: 0, lewy: [0, 0, 0, 0], braki: rece.map(() => [0, 0, 0, 0, 0]), zeszlo: [], pauza: 0, koniec: false, faza: 'bilans', b, wyszedl: [null, null, null, null], podbijanie: m.o.zapis !== 'porownawczy', porown: m.o.zapis === 'porownawczy', po: [zal(m, 0), zal(m, 1)], auto: 1 };
    ustaw(s, b.my, b.w, b.m, false); return s;
  },
  steruje: (s, p) => p === 2 && st(s) === 0 && s.faza === 'gra' ? 0 : p,
  ruchy(s) {
    if (s.faza === 'gra') return doKoloru(G, s);
    const L = ['gram']; if (s.podbijanie) for (let w = s.b.w; w <= 7; w++) for (let m = 0; m < 5; m++) if (w > s.b.w || m > s.b.m) L.push(w + KOD[m]); return L;
  },
  graj(s, r) {
    if (s.faza === 'bilans') { if (r !== 'gram') { const m = KOD.indexOf(r[1]), dograna = !s.b.my && zapisRozdania({ wysokosc: s.b.w, miano: s.b.m, kontra: 0, lew: 13 }, false).pod >= 100; ustaw(s, true, +r[0], m, dograna); } s.faza = 'gra'; s.tura = st(s) ? 0 : 1; return; }
    const p = s.tura; if (!s.lewa.length) s.wyszedl[p] = S(r); if (poloz(G, s, r) >= 0 && !s.rece[s.tura].length) s.koniec = true;
  },
  automat: (s, los) => s.faza === 'gra' && G.steruje(s, s.tura) !== 0 ? ruchAutomy(s, los) : null,
  wynik(s) {
    const str = st(s), lw = s.lewy[str] + s.lewy[str + 2], cel = s.w + 6, n = norma(str === 0, s.atu, s.b.pkt), por = (str ? -1 : 1) * (lw - n);
    const opis = `<strong>${opisK(s)} ${str ? 'oni' : 'wy'}: ${lw === cel ? 'swoje' : lw > cel ? '+' + (lw - cel) : 'bez ' + (cel - lw)}</strong><br>${lewT(lw)}` + (s.porown ? `, norma ${n}: <b>${por > 0 ? '+' : ''}${por}</b>` : '');
    return { punkty: [por, 0, 0, 0], lew: lw, opis };
  },
  zamknij(m, s, w) { m.rozdania.push({ wysokosc: s.w, miano: s.atu, kontra: s.kontra ? 1 : 0, strona: st(s), lew: w.lew }); },
  koniecMeczu(m) {
    if (m.o.zapis === 'porownawczy') { const x = m.punkty[0], [d, c] = m.o.ile === 4 ? [2, 4] : [3, 6]; return m.nr < m.o.ile ? null : { wygrana: x === 0 ? null : x > 0, tekst: `Koniec serii: ${x > 0 ? '+' : ''}${x}, ${x >= c ? 'świetnie' : x >= d ? 'dobrze' : x >= 0 ? 'przeciętnie' : 'poniżej przeciętnej'}` }; }
    const z = stanZapisu(m.o.zapis, m.rozdania); if (!z.koniec) return null; const r = z.suma[0] - z.suma[1]; return { wygrana: r === 0 ? null : r > 0, tekst: `Koniec: wy ${z.suma[0]}, oni ${z.suma[1]} (${r > 0 ? '+' : ''}${r})` };
  },
  punktyNazwa(m, i) { if (i) return ''; if (m.o.zapis === 'porownawczy') return `seria po ${m.nr} z ${m.o.ile}: <b>${m.punkty[0] > 0 ? '+' : ''}${m.punkty[0]}</b>`; const z = stanZapisu(m.o.zapis, m.rozdania); return `wy <b>${z.suma[0]}</b>, oni <b>${z.suma[1]}</b>${z.pod[0] || z.pod[1] ? ` · do partii wy ${z.pod[0]}, oni ${z.pod[1]}` : ''}`; },
  zapisHTML(m) {
    if (m.o.zapis === 'porownawczy') return `<table><tr><th></th><th>kontrakt</th><th>lewy minus norma</th></tr>${m.rozdania.map((r, i) => `<tr><td>${i + 1}.</td><td>${r.wysokosc}${kolor(r.miano)} ${r.strona ? 'oni' : 'wy'}, ${lewT(r.lew)}</td><td>${m.historia[i][0]}</td></tr>`).join('')}<tr><th></th><th>razem</th><th>${m.punkty[0]}</th></tr></table>`;
    const z = stanZapisu(m.o.zapis, m.rozdania), op = x => x.replace(/(\d)([CDHSN])$/, (_, a, b) => a + kolor(KOD.indexOf(b))), pole = (s, pod) => z.wiersze.filter(x => pod ? x.kreska || (x.pod && x.strona === s) : !x.kreska && !x.pod && x.strona === s).map(x => x.kreska ? '<hr>' : `<div>${x.ile} <small>${op(x.opis)} (${x.nr})</small></div>`).join('');
    return `<table class="zapis"><tr><th>My</th><th>Oni</th></tr><tr class="nad"><td>${pole(0)}</td><td>${pole(1)}</td></tr><tr class="pod"><td>${pole(0, 1)}</td><td>${pole(1, 1)}</td></tr><tr><th>${z.suma[0]}</th><th>${z.suma[1]}</th></tr></table>`;
  },
  losuj(s, kto, los) { // koszulki znane: losują się tylko karty w grupie (kolor, kropka) między zakrytymi rękami a sobą
    const d = kopia(s), ukryte = [1, 2, 3].filter(p => !(s.faza === 'gra' && p === s.dziadek && s.zeszlo.length)), grupy = new Map();
    for (const p of ukryte) d.rece[p].forEach((k, i) => { const g = S(k) * 2 + kropka(k); if (!grupy.has(g)) grupy.set(g, []); grupy.get(g).push([p, i, k]); });
    for (const g of grupy.values()) { const t = tasuj(g.map(x => x[2]), los); g.forEach(([p, i], j) => { d.rece[p][i] = t[j]; }); } return d;
  },
  szybki: (s, L, los) => s.faza === 'bilans' ? (los() < .6 ? L[0] : L[Math.floor(los() * Math.min(L.length, 8))]) : szybkaKarta(G, s, L, los, { razem: (a, b) => para(a) === para(b) }),
  kandydaci: (s, L) => s.faza === 'bilans' ? L.slice(0, 12) : L,
  ocena(s) { const str = st(s), y = s.porown ? G.wynik(s).punkty[0] : (str ? -1 : 1) * wartosc(s, s.lewy[str] + s.lewy[str + 2]); return [y, -y, y, -y]; },
  kolumny: s => s.faza === 'bilans' ? 5 : 0, etap: s => s.faza,
  etykieta: (s, r) => r === 'gram' ? (s.podbijanie ? `${opisK(s)} ${st(s) ? 'oni' : 'wy'}` : 'gramy') : r[0] + kolor(KOD.indexOf(r[1])) + (!s.b.my ? zapisRozdania({ wysokosc: s.b.w, miano: s.b.m, kontra: 0, lew: 13 }, false).pod >= 100 ? ' ktr' : '' : ''),
  bezDziennika: true, tylkoMoje: true,
  widok(s, ja, U) {
    const gra = s.faza === 'gra', str = st(s), odkr = p => gra && s.zeszlo.length && p === s.dziadek, cele = `${opisK(s)} ${str ? 'oni' : 'wy'}`;
    const zakryta = p => `<div class="karty">${[3, 2, 0, 1].map(c => { const t = s.rece[p].filter(k => S(k) === c), k = kropek(t); return t.length ? `<div class="kolor"><b class="k${c}">${['♣', '♦', '♥', '♠'][c]}</b>${'<span class="rewers kropka"></span>'.repeat(k)}${'<span class="rewers">&nbsp;</span>'.repeat(t.length - k)}</div>` : ''; }).join('')}</div>`;
    const gracz = p => ({ nazwa: M[p] + (p === 2 ? ' (partner)' : ''), rola: gra ? (p === s.rozgrywa ? 'rozgrywa' : p === s.dziadek ? 'dziadek' : '') : '', info: gra ? '' : `${kropek(s.rece[p])} ●`, karty: s.koniec ? U.tekst(s.rozdane[p]) : odkr(p) ? U.reka(s.rece[p], { klik: p === 2 }) : zakryta(p) });
    const b = s.b, opisS = (x, i) => `${i ? 'oni' : 'wy'}: ${kolor(x.m)}, ${x.ph} PH${b.bliskie || x.r === s.b.strony[b.my ? 0 : 1].r ? ` + krótkości ${x.kr} = <b>${x.pkt}</b>` : ''}`;
    const sr = gra ? srodekLewy(s, U, 4, ja) : `<div class="wynik">Twoje PH <b>${b.ph}</b>, partner ${kropek(s.rece[2])} ● to ok. <b>${b.n}</b>. Wy ${b.wy}, oni ${b.oni}.<br>${b.strony.map(opisS).join('<br>')}<br>${b.bliskie ? 'Blisko: decydują punkty strony.' : ''} Z bilansu: <strong>${b.w}${kolor(b.m)} ${b.my ? 'wy' : 'oni'}</strong>${s.porown ? `, norma ${lewT(norma(b.my, b.m, b.pkt))}` : ''}</div>`;
    const po = s.po[0] && s.po[1] ? 'wszyscy' : s.po[0] ? 'wy' : s.po[1] ? 'oni' : 'nikt';
    return { info: [...(s.porown ? [`norma <b>${norma(str === 0, s.atu, b.pkt)}</b>`] : [`po partii: ${po}`]), ...(gra ? [`<b>${cele}</b>`, `lewy wy <b>${s.lewy[0] + s.lewy[2]}</b>, oni <b>${s.lewy[1] + s.lewy[3]}</b>`] : [])], gracze: { 0: { nazwa: 'S (ty)', rola: gra && s.rozgrywa === 0 ? 'rozgrywa' : '', info: `${PH(s.rozdane[0])} PH` }, 1: gracz(1), 2: gracz(2), 3: gracz(3) }, srodek: sr, reka: s.koniec ? U.tekst(s.rozdane[0]) : U.reka(s.rece[ja]), pytanie: !gra ? (s.podbijanie ? (b.my ? 'Zagraj kontrakt z bilansu albo podbij go.' : 'Zostaw im kontrakt i broń albo przebij.') : 'Porównawczy: bez podbijania.') : s.tura === 2 ? 'Grasz z ręki N.' : 'Grasz z ręki S.' };
  },
  karty: s => [...s.rece.flat(), ...s.zeszlo], talia: talia(),
};
function ustaw(s, my, w, m, kontra) { Object.assign(s, { strona: my ? 0 : 1, rozgrywa: my ? 0 : 3, dziadek: my ? 2 : 1, w, atu: m, kontra }); s.rozdane ||= s.rece.map(r => r.slice()); }
// wartość rozdania dla grających: zapis turniejowy (w robrze dobre przybliżenie)
function wartosc(s, lw) { const z = zapisRozdania({ wysokosc: s.w, miano: s.atu, kontra: s.kontra ? 1 : 0, lew: lw }, s.po[s.strona]); if (z.wpadka) return -z.wpadka; const nad = z.nad.reduce((a, x) => a + x[0], 0); return (z.pod + nad + (z.pod >= 100 ? (s.po[s.strona] ? 500 : 300) : 50)); }
export default G;
