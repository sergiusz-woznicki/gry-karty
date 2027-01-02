// Pikieta: wymiana z talonu, deklaracje z ręki (kolor, sekwens, grupa), 12 lew bez atu; pik, repik, rubikon. Zasady: gry/wybrane/mix-pikieta.txt.
import { S, R, BA, talia, karta, karty, kart, lew as lewT, usun, bez, ranga, wynikPartii } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js'; import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaKarta, srodekLewy, dowiedz } from '../wspolne/lewy.js';
const KAT = ['kolor', 'sekwens', 'grupa'], wartosc = k => R(k) === 14 ? 11 : Math.min(10, R(k)), N2 = ja => p => p === ja ? 'ty' : 'bot';
export const lepszy = (a, b) => (a ? a.ile : 0) - (b ? b.ile : 0) || (a ? a.w : 0) - (b ? b.w : 0);
/** Układy ręki w trzech kategoriach, od najlepszego: { ile kart, w: rozstrzyga remis, karty }. */
export function uklady(h) {
  const kol = [[], [], [], []], rangi = {}; for (const k of h) { kol[S(k)].push(k); (rangi[R(k)] ||= []).push(k); } let naj = null; const sek = [], gr = [];
  for (const t of kol) { if (!t.length) continue; const u = { ile: t.length, w: t.reduce((a, k) => a + wartosc(k), 0), karty: t }; if (lepszy(u, naj) > 0) naj = u; t.sort((a, b) => a - b); for (let i = 0, j; i < t.length; i = j) { j = i + 1; while (j < t.length && t[j] === t[j - 1] + 1) j++; if (j - i >= 3) sek.push({ ile: j - i, w: R(t[j - 1]), karty: t.slice(i, j) }); } }
  for (let r = 10; r <= 14; r++) if (rangi[r]?.length >= 3) gr.push({ ile: rangi[r].length, w: r, karty: rangi[r] }); const f = (a, b) => lepszy(b, a); return [naj ? [naj] : [], sek.sort(f), gr.sort(f)];
}
export const punktyKat = (c, u) => c === 0 ? u[0].ile : u.reduce((a, x) => a + (c === 1 ? (x.ile <= 4 ? x.ile : 10 + x.ile) : x.ile === 4 ? 14 : 3), 0);
const mlodszy = s => 1 - s.starszy, suma = (s, p) => s.dek[p] + s.gra[p] + s.prem[p], reka0 = (s, p) => [...s.rece[p], ...s.zagrane[p]];
const limit = s => s.tura === s.starszy ? 5 : s.talon.length;
function pokaz(s, p, U) { for (const u of U) for (const k of u.karty) if (s.rece[p].includes(k) && !s.wie[1 - p].some(x => x.k === k)) dowiedz(s, 1 - p, p, k); }
// po wymianie: starszy ogłasza, młodszy odpowiada „dobre”, „niedobre”, „równe”; swoje punkty młodszy liczy dopiero po pierwszej karcie starszego
function deklaruj(s) {
  const a = s.starszy, A = uklady(s.rece[a]), B = uklady(s.rece[1 - a]);
  s.dekl = KAT.map((_, c) => { const x = A[c][0], d = lepszy(x, B[c][0]), kto = d > 0 ? a : d < 0 ? 1 - a : -1, e = { kto, ile: x ? x.ile : 0, w: x && B[c][0]?.ile === x.ile ? x.w : 0, pkt: 0 }; if (kto === a) { e.pkt = punktyKat(c, A[c]); s.dek[a] += e.pkt; pokaz(s, a, A[c]); } return e; });
}
function odslon(s) {
  const b = mlodszy(s), B = uklady(reka0(s, b)), acc = s.biala.map(x => x ? 10 : 0); s.pokazane = true;
  s.dekl.forEach((e, c) => { if (e.kto === b) { e.pkt = B[c].length ? punktyKat(c, B[c]) : 0; s.dek[b] += e.pkt; pokaz(s, b, B[c]); } if (e.kto >= 0) { acc[e.kto] += e.pkt; if (s.klas && s.repik < 0 && acc[e.kto] >= 30 && !acc[1 - e.kto]) { s.repik = e.kto; s.prem[e.kto] += 60; } } });
}
// ocena kart zostawionych przy wymianie: długi kolor, kawałki sekwensów i grup, figury
function zostaje(h) { const c = [0, 0, 0, 0], r = {}; let v = 0; for (const k of h) { c[S(k)]++; r[R(k)] = (r[R(k)] || 0) + 1; v += [0, 0, 0, .4, 1.4, 3][Math.max(0, R(k) - 9)]; if (h.includes(k + 1)) v += .9; if (h.includes(k + 1) && h.includes(k + 2)) v += 1; } for (const n of c) v += n * n * .35; for (let x = 10; x <= 14; x++) v += [0, 0, 1, 3.5, 13][r[x] || 0]; return v; }
function odrzucaj(h, n) { const z = h.slice(), o = []; while (n--) { let naj = 0, nv = -1e9; for (let i = 0; i < z.length; i++) { const v = zostaje(z.filter((_, j) => j !== i)); if (v > nv) { nv = v; naj = i; } } o.push(z.splice(naj, 1)[0]); } return o; }
const ruch = t => ({ o: t.slice().sort((a, b) => a - b) });
function propozycje(h, lim) { // najlepszy odrzut, jego zamiany o jedną kartę i mniejsze wymiany
  const o = odrzucaj(h, lim), z = bez(h, o), L = []; for (const a of o) for (const b of z) { const t = o.filter(k => k !== a).concat(b); L.push([zostaje(bez(h, t)), t]); } L.sort((a, b) => b[0] - a[0]);
  const W = [o, ...L.slice(0, 9).map(x => x[1])]; for (let n = lim - 1; n >= Math.max(1, lim - 2); n--) W.push(o.slice(0, n)); return W.map(ruch);
}
function podzbiory(h, lim) { const t = h.slice().sort((a, b) => a - b), L = [], w = []; (function f(i) { if (w.length) L.push({ o: w.slice() }); if (w.length === lim) return; for (let j = i; j < t.length; j++) { w.push(t[j]); f(j + 1); w.pop(); } })(0); return L; }
let pam = null; const G = {
  id: 'pikieta', nazwa: 'Pikieta', krotko: 'Klasyk we dwoje: wymiana kart, deklaracje z ręki i 12 lew bez atu', plik: 'wybrane/mix-pikieta.txt',
  wersja: 'partia 6 rozdań (remis: jeszcze 2). Deklaracje liczy aplikacja i zawsze ogłasza najlepsze układy (nie da się ich zataić); ręka bez figur ogłasza się sama. Gdy młodszy wymieni mniej, niż może, reszta talonu zostaje zakryta.',
  opcje: [{ id: 'wersja', nazwa: 'Punktacja', lista: [['klas', 'klasyczna: pik, repik, rubikon'], ['prosta', 'prosta: sama suma punktów']] }],
  mecz: (o, l) => ({ n: 2, start: Math.floor(l() * 2) }), tytul: m => `${m.nr + 1} z ${m.nr < 6 ? 6 : 8}`,
  rozdaj(m, los) {
    const t = tasuj(talia(7), los), s = nowaGraLewowa([t.splice(0, 12), t.splice(0, 12)], BA, (m.start + m.nr) & 1), biala = s.rece.map(r => !r.some(k => R(k) >= 11 && R(k) <= 13));
    return Object.assign(s, { faza: 'wymiana', klas: m.o.wersja !== 'prosta', starszy: s.tura, talon: t, widzi: [], odrzut: [[], []], ileWym: [0, 0], zagrane: [[], []], biala, dek: biala.map(x => x ? 10 : 0), gra: [0, 0], prem: [0, 0], dekl: null, pokazane: false, repik: -1, pik: false, wyszedl: -1, wie: [[], []] });
  },
  ruchy(s) { if (s.faza === 'gra') return doKoloru(G, s).slice(); const h = s.rece[s.tura], kl = h.join() + '/' + limit(s); if (pam?.kl !== kl) pam = { kl, L: podzbiory(h, limit(s)) }; return pam.L.slice(); },
  graj(s, r) {
    const p = s.tura, a = s.starszy, b = 1 - a;
    if (s.faza === 'wymiana') {
      for (const k of r.o) usun(s.rece[p], k); const n = r.o.length, w = s.talon.splice(0, n); s.odrzut[p] = r.o.slice(); s.ileWym[p] = n; s.rece[p].push(...w);
      if (p === a) { s.widzi = s.talon.slice(0, 5 - n); s.tura = b; return; } // starszy ogląda te z pięciu, których nie wziął
      for (const k of w) if (s.widzi.includes(k)) dowiedz(s, a, b, k); s.widzi = s.widzi.filter(k => s.talon.includes(k)); deklaruj(s); s.faza = 'gra'; s.tura = a; s.pauza++; return;
    }
    const wyjscie = !s.lewa.length; if (wyjscie) { s.wyszedl = p; s.gra[p]++; } s.zagrane[p].push(r); const w = poloz(G, s, r); if (!s.pokazane) odslon(s);
    if (w >= 0) { if (w !== s.wyszedl) s.gra[w]++; if (!s.rece[0].length) s.gra[w]++; }
    if (s.klas && !s.pik && s.repik < 0 && !s.dek[b] && !s.gra[b] && s.dek[a] + s.gra[a] >= 30) { s.pik = true; s.prem[a] += 30; }
    if (w >= 0 && !s.rece[0].length) { const x = s.lewy[0] > 6 ? 0 : s.lewy[1] > 6 ? 1 : -1; s.karty = [0, 0]; if (x >= 0) s.karty[x] = s.lewy[x] === 12 ? 40 : 10; s.koniec = true; }
  },
  wynik(s) {
    const punkty = [0, 1].map(p => suma(s, p) + s.karty[p]), w = (n, t) => t[0] || t[1] ? `<br>${n}: ${t[0]} : ${t[1]}` : '';
    return { punkty, opis: `<strong>Ty ${punkty[0]}, bot ${punkty[1]}</strong>${w('deklaracje', s.dek)}${w('wyjścia i wzięcia', s.gra)}${w(s.repik >= 0 ? 'repik' : 'pik', s.prem)}${w(s.karty.includes(40) ? 'wszystkie lewy' : 'więcej lew', s.karty)}<br>lewy ${s.lewy[0]} : ${s.lewy[1]}` };
  },
  koniecMeczu(m) {
    if (m.nr < 6 || m.nr === 7 || (m.nr === 6 && m.punkty[0] === m.punkty[1])) return null; const w = wynikPartii(m); if (m.o.wersja === 'prosta' || w.wygrana === null) return w;
    const [x, y] = [Math.max(...m.punkty), Math.min(...m.punkty)], rub = y < 100; return { ...w, tekst: `${w.tekst}. Partia warta ${(rub ? x + y : x - y) + 100} (${rub ? 'rubikon: suma' : 'różnica'} + 100)` };
  },
  losuj(s, kto, los) {
    const q = 1 - kto, a = s.starszy, gra = s.faza === 'gra', znane = kto === a ? s.widzi : [], dod = [{ karty: bez(s.talon, znane), daj: (d, t) => { d.talon = [...znane, ...t]; if (kto !== a) d.widzi = d.talon.slice(0, s.widzi.length); } }, { karty: s.odrzut[q], daj: (d, t) => { d.odrzut[q] = t; } }];
    let d; for (let i = 0; i < 16; i++) { // ręce zgodne z tym, co padło w deklaracjach
      d = losujRece(G, s, kto, los, { dodatkowe: dod }); if (!gra) return d; const A = uklady(reka0(d, a)), B = uklady(reka0(d, 1 - a)); let ok = true;
      d.dekl.forEach((e, c) => { const x = lepszy(A[c][0], B[c][0]), w = x > 0 ? a : x < 0 ? 1 - a : -1; if (!s.pokazane && kto === a && !e.ile) e.kto = w; else if (w !== e.kto || (kto !== a && (A[c][0]?.ile || 0) !== e.ile)) ok = false; }); if (ok) return d;
    }
    return d;
  },
  kandydaci: (s, L) => s.faza === 'wymiana' ? propozycje(s.rece[s.tura], limit(s)) : L,
  szybki(s, L, los) { if (s.faza !== 'wymiana') return szybkaKarta(G, s, L, los); const l = limit(s); return ruch(odrzucaj(s.rece[s.tura], los() < .9 ? l : 1 + Math.floor(los() * l))); },
  tokeny: (s, r) => r.o.map(k => 'k' + k), etykieta: (s, r) => typeof r === 'number' ? karta(r) : `Wymieniam ${r.o.length}: ${karty(r.o)}`, potwierdz: (s, r) => typeof r === 'number' ? 'Zagraj' : `Wymień ${kart(r.o.length)}`,
  opis: (s, r) => typeof r === 'number' ? null : `wymienia ${r.o.length} ${r.o.length === 1 ? 'kartę' : r.o.length < 5 ? 'karty' : 'kart'}`, etap: s => s.faza,
  zdarzenia(s) { if (s.faza !== 'gra') return []; if (!s.zeszlo.length) return [`deklaracje starszego: ${s.dek[s.starszy]}`]; if (s.zeszlo.length === 1) return [`deklaracje młodszego: ${s.dek[mlodszy(s)]}`, ...(s.repik >= 0 ? ['repik, +60'] : [])]; return []; },
  widok(s, ja, U) {
    const b = 1 - ja, n = N2(ja), a = s.starszy, gr = {}; for (const p of [0, 1]) { const zn = s.wie[1 - p].map(x => x.k); gr[p] = { rola: p === a ? 'starszy (wychodzi)' : 'młodszy (rozdaje)', info: `<b>${suma(s, p)}</b>, ${lewT(s.lewy[p])}${s.biala[p] ? ', ręka bez figur +10' : ''}${s.ileWym[p] ? `, wymiana ${s.ileWym[p]}` : ''}${zn.length && p !== ja ? `<br>wiadomo, że ma: ${karty(zn)}` : ''}` }; }
    const linia = (e, c) => { const co = c === 2 ? (e.ile === 4 ? 'czwórka' : 'trójka') : kart(e.ile), rem = e.w ? (c === 0 ? ` za ${e.w}` : ` do ${ranga(e.w)}`) : '', og = e.ile ? `${n(a)} ${co}${rem}` : `${n(a)} nic`; let w; if (!s.pokazane) w = !e.ile ? '' : e.kto === a ? `dobre, +${e.pkt}` : e.kto < 0 ? 'równe, nikt' : 'niedobre'; else w = e.kto < 0 ? (e.ile ? 'równe, nikt' : '') : `${n(e.kto)} <b>+${e.pkt}</b>`; return `${KAT[c]}: ${og}${w ? ', ' + w : ''}`; };
    const srodek = s.faza === 'wymiana' ? `<div class="wynik">talon ${s.talon.length}${ja === a && s.widzi.length ? `, widzisz w nim ${karty(s.widzi)}` : ''}</div>` : srodekLewy(s, U, 2, ja) + `<div class="opis">${s.dekl.map(linia).join('<br>')}${s.repik >= 0 ? `<br><b>repik: ${n(s.repik)} +60</b>` : ''}${s.pik ? `<br><b>pik: ${n(a)} +30</b>` : ''}</div>`;
    const moje = s.odrzut[ja].length ? `odrzucone: ${karty(s.odrzut[ja])}` : ''; return { info: [s.faza === 'wymiana' ? 'wymiana' : 'bez atu', moje, s.faza === 'gra' && ja === a && s.widzi.length ? `w talonie ${karty(s.widzi)}` : ''].filter(Boolean), gracze: gr, srodek, reka: U.reka(s.rece[ja]),
      pytanie: s.faza === 'wymiana' ? `Zaznacz od 1 do ${limit(s)} kart do wymiany.` : 'Do koloru. Punkt za wyjście i za lewę z wyjścia przeciwnika.' };
  },
  wyjasnij: s => ['Starszy wymienia 1-5 kart i wychodzi, młodszy wymienia do tylu, ile zostało w talonie. Odrzucone swoje widzisz przez całe rozdanie.', 'Kolor: najwięcej kart w jednym kolorze, punkt za kartę (remis: A 11, figury i 10 po 10, reszta wg wartości). Sekwens w kolorze: 3 karty 3, 4 karty 4, 5 kart 15, 6 kart 16 itd. Grupa z dziesiątek i wyżej: trójka 3, czwórka 14.', 'Punktuje tylko ten, kto ma najlepszy układ w kategorii, ale za to za wszystkie swoje sekwensy albo grupy. Równo: nikt.', 'Lewy: 1 za każde wyjście, 1 za lewę z wyjścia przeciwnika, 1 za ostatnią. Więcej lew 10, wszystkie 12: 40.', ...(s && !s.klas ? [] : ['Repik: 30 z samych deklaracji, zanim przeciwnik coś w nich zdobył: +60. Pik (tylko starszy): 30 z deklaracji i gry, zanim młodszy cokolwiek zdobył: +30.', 'Rubikon: przegrany partię poniżej 100 punktów oddaje sumę obu wyników + 100, inaczej różnicę + 100.'])],
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.talon, ...s.odrzut.flat()], talia: talia(7),
};
export default G;
