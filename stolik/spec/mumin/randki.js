// Randki w Dolinie (Muminki, talia fioletowa): koop lewowa bez atu; K i Q jednego koloru mają się spotkać w jednej lewie. Zasady: gry/spec-coop-klimat/coop-klimat-muminki-randki.txt, sim/randki.js.
// Zawsze cztery ręce po 8 kart (7-A); brakujące ręce leżą odkryte i prowadzi je ktoś z graczy. Mecz = 4 rozdania (wiosna, lato, jesień, zima).
import { S, R, K, talia, karta, kolor, usun, ile_, maxPo, minPo } from '../../wspolne/karty.js'; import { tasuj } from '../../wspolne/los.js';
import { nowaGraLewowa, poloz, doKoloru, losujRece, srodekLewy, dowiedz as dowiedz0 } from '../../wspolne/lewy.js';
const TALIA = talia(7, 14), POR = ['Wiosna', 'Lato', 'Jesień', 'Zima'], PROGI = [[8, 'nieśmiali'], [12, 'zakochani'], [16, 'zaręczyny'], [20, 'ślub'], [24, 'bajka']];
const STE = { 1: [0, 0, 0, 0], 2: [0, 1, 0, 1], 3: [0, 1, 0, 3], 4: [0, 1, 2, 3] }, OTW = { 1: [1, 1, 1, 1], 2: [0, 0, 1, 1], 3: [0, 0, 1, 0], 4: [0, 0, 0, 0] }, PARY = { 1: [[0, 2], [1, 3]], 2: [[0, 2], [1, 3]], 3: [[0, 2]], 4: [] };
const NAZWY = { 1: ['Ręka dolna', 'Ręka lewa', 'Ręka górna', 'Ręka prawa'], 2: ['Ty', 'Bot', 'Jawna (twoja)', 'Jawna (bota)'], 3: ['Ty', 'Lewy', 'Jawna (twoja)', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'] };
const dowiedz = (s, c, p, k) => { if (!(s.wie[c] || []).some(x => x.p === p && x.k === k)) dowiedz0(s, c, p, k); }; // bez powtórzeń (losowanie rąk zdublowałoby kartę)
const vis = (s, c, p) => s.wsz || s.otw[p] || s.ste[p] === c, znak = c => kolor(c), imie = (s, p) => NAZWY[s.osob][p];
const para = h => { for (let c = 0; c < 4; c++) if (h.includes(K(c, 13)) && h.includes(K(c, 12))) return c; return -1; }; // kolor, w którym ręka ma K i Q (-1: brak)
const figury = h => h.filter(k => R(k) === 13 || R(k) === 12), niska = h => { const lo = h.filter(k => R(k) < 11); return minPo(lo.length ? lo : h, R); };
const znane = (s, c, p) => vis(s, c, p) ? s.rece[p] : (s.wie[c] || []).filter(x => x.p === p).map(x => x.k); // karty ręki p, które widzi gracz c
const doPodania = h => { const c = para(h); return c >= 0 ? K(c, 12) : niska(h); }; // z parą K-Q oddaje damę, inaczej najniższą blotkę
const bobekMozliwy = s => !s.bobUz && PARY[s.osob].length > 0, pomocMozliwa = s => !s.hatUz || bobekMozliwy(s);
// serca w lewie: dla każdego koloru osobno K i Q = 1, z A = 2, z J = 0 (także z asem); wrzutki się liczą
export function lewaSerca(l) {
  let v = 0; const ev = []; for (let c = 0; c < 4; c++) { const r = new Set(l.filter(x => S(x.k) === c).map(x => R(x.k))); if (!r.has(13) || !r.has(12)) continue;
    if (r.has(11)) ev.push(`Mała Mi ich nakryła ${znak(c)}`); else if (r.has(14)) { v += 2; ev.push(`pocałunek ${znak(c)}: dwa serca`); } else { v++; ev.push(`randka ${znak(c)}: serce`); } }
  return { v, ev };
}
// pomoc warta użycia, według tego, co widzi gracz c: pary K-Q w dwóch rękach (w ostatnim rozdaniu w jednej)
const pary = (s, c) => [0, 1, 2, 3].filter(p => para(znane(s, c, p)) >= 0).length, chceNiby = s => pary(s, 0) >= (s.nr === 3 ? 1 : 2);
function idz(s, e) {
  if (e === 'bilecik') { if (s.latwo) { Object.assign(s, { faza: 'bilecik', q: 0, wyb: [], tura: 0 }); return; } e = 'pomoc'; }
  if (e === 'pomoc') { if (pomocMozliwa(s)) { Object.assign(s, { faza: 'pomoc', tura: 0, nast: 'liscik' }); return; } e = 'liscik'; }
  if (e === 'liscik') { s.kol = [0, 1, 2, 3].filter(p => !s.wsz && !s.otw[p]).filter(p => { const f = figury(s.rece[p]); if (f.length === 1) pokaz(s, p, f[0]); return f.length > 1; }); if (s.kol.length) { s.faza = 'liscik'; s.tura = s.kol[0]; return; } }
  s.faza = 'gra'; s.tura = s.pow = s.lead;
}
function pokaz(s, p, k, ev = true) { s.poka[p] = k; for (const c of new Set(s.ste)) if (c !== s.ste[p]) dowiedz(s, c, p, k); if (ev) s.zd.push(`${imie(s, p)} pokazuje ${karta(k)}`); }
function porzadek(s) { s.wie = s.wie.map(w => w.filter(x => s.rece[x.p].includes(x.k))); s.braki = s.rece.map(() => [0, 0, 0, 0, 0]); s.pauza++; for (const p of [0, 1, 2, 3]) if (s.poka[p] !== null && !s.rece[p].includes(s.poka[p])) s.poka[p] = null; } // po zmianie rąk: nieaktualna wiedza i braki
function przekaz(s, wyb, nazwa) { // wszystkie ręce naraz podają wybraną kartę w lewo (p -> p+1)
  wyb.forEach((k, p) => usun(s.rece[p], k)); wyb.forEach((k, p) => s.rece[(p + 1) % 4].push(k)); porzadek(s);
  wyb.forEach((k, p) => { const d = (p + 1) % 4; if (!vis(s, s.ste[p], d)) dowiedz(s, s.ste[p], d, k); }); s.pomInfo = `${nazwa}: ręce podały po karcie w lewo, dostajesz ${karta(wyb[3])}`; s.zd.push(s.pomInfo);
}
function koniecPomocy(s) { if (s.nast === 'liscik') idz(s, 'liscik'); else { s.faza = 'gra'; s.tura = s.pow; } }
// Bobek: ręka a (jej prowadzący) zamienia kartę x z kartą y z ręki b (jawnej)
function bobek(s, a, b, x, y) { usun(s.rece[a], x); usun(s.rece[b], y); s.rece[a].push(y); s.rece[b].push(x); porzadek(s); for (const c of new Set(s.ste)) if (c !== s.ste[a] && !vis(s, c, a)) dowiedz(s, c, a, y); s.pomInfo = `Bobek: ręka „${imie(s, a)}” dostaje ${karta(y)}, ręka „${imie(s, b)}” dostaje ${karta(x)}`; s.zd.push(s.pomInfo); }
const G = {
  id: 'randki', nazwa: 'Randki w Dolinie', krotko: 'Muminek i Panna Migotka mają się spotkać: K i Q jednego koloru w jednej lewie, cztery rozdania', plik: 'spec-coop-klimat/coop-klimat-muminki-randki.txt', talia: 'fiolet',
  wersja: 'Rozdający zmienia się co rozdanie, wychodzi gracz po jego lewej. Pomoc (Hatifnatowie, Bobek, raz na mecz) wybieram ja, boty się zgadzają: przed pierwszą lewą albo przed dowolną późniejszą (w swoim ruchu „Pomoc po tej lewie”, a gdy wychodzę: „Pomoc teraz”). Wybory kart do podania są zakryte do końca. We dwoje: ręka naprzeciw mnie jest odkryta i jest moja, ręka naprzeciw bota prowadzi bot. Wynik: serca z czterech rozdań.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['2', '2 osoby'], ['3', '3 osoby'], ['4', '4 osoby'], ['1', 'solo']] }, { id: 'latwo', nazwa: 'Poziom', lista: [['nie', 'normalnie'], ['tak', 'łatwiej: bilecik, progi o 6 wyżej']] }, { id: 'rece', nazwa: 'Ręce', lista: [['zakryte', 'jak w zasadach'], ['odkryte', 'wszystkie odkryte (wolno radzić)']] }],
  mecz: o => ({ n: 4, osob: +o.osob, latwo: o.latwo === 'tak', rece: o.rece === 'odkryte', hat: 0, bob: 0, serca: 0, lista: [] }), nazwy: m => NAZWY[m.osob], steruje: (s, p) => s.ste[p],
  rozdaj(m, los) {
    const d = tasuj(TALIA.slice(), los), rece = [0, 1, 2, 3].map(i => d.slice(i * 8, i * 8 + 8)), lead = (m.nr + 1) % 4, s = nowaGraLewowa(rece, 4, lead);
    Object.assign(s, { osob: m.osob, nr: m.nr, ste: STE[m.osob].slice(), otw: OTW[m.osob].map(Boolean), wsz: m.rece, latwo: m.latwo, hatUz: m.hat, bobUz: m.bob, wie: [[], [], [], []], poka: [null, null, null, null], faza: 'gra', serca: 0, wt: 0, wyb: [], q: 0, zapP: 0, zapKto: 0, nast: 'liscik', pow: lead, lead, kol: [], zd: [], ev: [], bp: [0, 0], bx: 0, hatTeraz: 0, pomInfo: '' });
    idz(s, 'bilecik'); return s;
  },
  ruchy(s) {
    const p = s.tura; if (s.koniec) return [];
    if (s.faza === 'bilecik' || s.faza === 'hat' || s.faza === 'bobek1' || s.faza === 'bobek2') return s.rece[p].slice(); if (s.faza === 'liscik') return figury(s.rece[p]);
    if (s.faza === 'pomoc') { const L = ['bez pomocy']; if (!s.hatUz) L.push('hat'); if (!s.bobUz) for (const [a, b] of PARY[s.osob]) L.push(`bobek ${a}-${b}`); return L; }
    const L = doKoloru(G, s).slice(); if (s.ste[p] === 0 && s.wt < 7 && pomocMozliwa(s)) { if (!s.lewa.length) L.push('pomoc'); else if (!s.zapP) L.push('pomoc po lewie'); } return L;
  },
  graj(s, r) {
    s.zd = []; const p = s.tura;
    if (s.faza === 'bilecik' || s.faza === 'hat') { s.wyb[p] = r; s.q++; if (s.q < 4) { s.tura = s.q; return; } przekaz(s, s.wyb, s.faza === 'hat' ? 'Hatifnatowie' : 'Bilecik'); s.wyb = []; if (s.faza === 'hat') koniecPomocy(s); else idz(s, 'pomoc'); return; }
    if (s.faza === 'pomoc') { if (r === 'bez pomocy') koniecPomocy(s); else if (r === 'hat') { Object.assign(s, { hatUz: 1, hatTeraz: 1, faza: 'hat', q: 0, wyb: [], tura: 0 }); } else { const [a, b] = r.slice(6).split('-').map(Number); s.bobUz = 1; s.bp = [a, b]; s.faza = 'bobek1'; s.tura = a; } return; }
    if (s.faza === 'bobek1') { s.bx = r; s.faza = 'bobek2'; s.tura = s.bp[1]; return; }
    if (s.faza === 'bobek2') { bobek(s, s.bp[0], s.bp[1], s.bx, r); koniecPomocy(s); return; }
    if (s.faza === 'liscik') { pokaz(s, p, r, false); s.kol.shift(); if (s.kol.length) s.tura = s.kol[0]; else idz(s, 'gra'); return; }
    if (r === 'pomoc') { s.nast = 'gra'; s.pow = p; s.faza = 'pomoc'; return; } if (r === 'pomoc po lewie') { s.zapP = 1; s.zapKto = p; return; }
    if (s.poka[p] === r) s.poka[p] = null; const w = poloz(G, s, r); if (w < 0) return;
    const x = lewaSerca(s.ost.lewa); s.serca += x.v; s.wt++; s.zd.push(...x.ev); s.ev = x.ev; s.pomInfo = ''; if (s.wt === 8) { s.koniec = true; return; }
    if (s.zapP) { s.zapP = 0; if (s.wt < 7 && pomocMozliwa(s)) { s.nast = 'gra'; s.pow = w; s.faza = 'pomoc'; s.tura = s.zapKto; } }
  },
  zdarzenia: s => s.zd.slice(),
  wynik(s) { return { punkty: [s.serca, 0, 0, 0], opis: `<strong>${POR[s.nr]}: ${ile_(s.serca, 'serce', 'serca', 'serc')}</strong>` }; },
  zamknij(m, s) { m.serca += s.serca; m.lista.push(s.serca); m.hat = s.hatUz; m.bob = s.bobUz; },
  koniecMeczu(m) {
    if (m.nr < 4) return null; const o = m.latwo ? 6 : 0, ok = PROGI.filter(([n]) => m.serca >= n + o).at(-1), t = ok ? ok[1][0].toUpperCase() + ok[1].slice(1) : 'rozminęli się';
    return { wygrana: m.serca >= 16 + o, tekst: `${ile_(m.serca, 'serce', 'serca', 'serc')} z 32: ${t} (próg: ${PROGI.map(([n]) => n + o).join(', ')})` };
  },
  tytul: (m, s) => `${POR[Math.min(m.nr, 3)]}, razem ${m.serca}`, bezPunktow: true, jednostka: 'serca w rozdaniu', testM: 40,
  ocena: s => Array(4).fill(s.serca),
  losuj: (s, kto, los) => { const c = s.ste[kto]; return losujRece(G, s, c, los, { widoczne: [0, 1, 2, 3].filter(p => vis(s, c, p)) }); },
  sam: s => !s.koniec && G.ruchy(s).length === 1,
  // bot: pomoc według sim/randki.js (tylko gdy w dwóch rękach siedzą pary K-Q), wybory kart do podania i pokazania bez wyszukiwania
  rada(s, los) {
    if (s.koniec) return null; const p = s.tura, c = s.ste[p], L = G.ruchy(s), ma = x => (L.includes(x) ? x : null);
    if (s.faza === 'bilecik' || s.faza === 'hat') return doPodania(s.rece[p]);
    if (s.faza === 'bobek1' || s.faza === 'bobek2') { const [a, b] = s.bp, ha = s.rece[a], hb = s.rece[b], x = s.faza === 'bobek1' ? (para(ha) >= 0 ? K(para(ha), 12) : niska(ha)) : (para(hb) >= 0 ? K(para(hb), 12) : niska(hb)); return x; }
    if (s.faza === 'liscik') { const h = s.rece[p], f = figury(h), bez = f.filter(k => para(h) !== S(k)); return (bez.length ? bez : f)[0]; }
    if (s.faza === 'pomoc') { const ok = pary(s, 0) >= (s.nr === 3 ? 1 : 2); if (ok && !s.hatUz) return 'hat'; if (ok && !s.bobUz) { const b = PARY[s.osob].find(([a, d]) => para(znane(s, 0, a)) >= 0 || para(znane(s, 0, d)) >= 0); if (b) return `bobek ${b[0]}-${b[1]}`; } return 'bez pomocy'; }
    if (L.includes('pomoc') || L.includes('pomoc po lewie')) { const ok = chceNiby(s) && (!s.hatUz || PARY[s.osob].some(([a, d]) => !s.bobUz && (para(znane(s, 0, a)) >= 0 || para(znane(s, 0, d)) >= 0))); if (ok) return ma('pomoc') || ma('pomoc po lewie'); }
    return null;
  },
  kandydaci: (s, L) => s.faza === 'gra' ? L.filter(r => typeof r === 'number') : L,
  szybki(s, L, los) {
    const h = G.rada(s, los); if (h !== null && h !== undefined) return h; L = L.filter(r => typeof r === 'number'); if (L.length === 1) return L[0];
    let best = L[0], bv = -99; const lewa = s.lewa, mam = (c, x) => lewa.some(t => t.k === K(c, x)), poszlo = (c, x) => s.zeszlo.includes(K(c, x)) && !mam(c, x);
    for (const k of L) { const c = S(k), r = R(k); let v = los() * .8;
      if (r === 13) { if (mam(c, 12)) v += mam(c, 11) ? 1 : 6; else if (poszlo(c, 12)) v += 1; else v -= lewa.length === 0 ? 1 : 2.5; }
      else if (r === 12) { if (mam(c, 13)) v += mam(c, 11) ? 1 : 6; else if (poszlo(c, 13)) v += 1; else v -= lewa.length === 0 ? 1 : 2.5; }
      else if (r === 11) { if (mam(c, 12) && mam(c, 13)) v -= 6; else if (mam(c, 12) || mam(c, 13)) v -= 2; else v += poszlo(c, 12) || poszlo(c, 13) ? .5 : 1.2; }
      else if (r === 14) { if (mam(c, 12) && mam(c, 13)) v += 2; else v -= .5; }
      if (!lewa.length) v += s.rece[s.tura].filter(x => S(x) === c).length * .1; if (v > bv) { bv = v; best = k; } }
    return best;
  },
  etap: s => s.faza,
  etykieta: (s, r) => typeof r === 'number' ? karta(r) : r === 'bez pomocy' ? (s.nast === 'gra' ? 'Jednak nie' : 'Bez pomocy') : r === 'hat' ? 'Hatifnatowie' : r === 'pomoc' ? 'Pomoc teraz' : r === 'pomoc po lewie' ? 'Pomoc po tej lewie' : `Bobek: ${imie(s, +r[6])} i ${imie(s, +r[8])}`,
  opis(s, r) {
    if (typeof r === 'number') return s.faza === 'bilecik' ? 'podaje w lewo zakrytą kartę' : s.faza === 'hat' ? 'Hatifnatowie: podaje w lewo zakrytą kartę' : s.faza === 'bobek1' || s.faza === 'bobek2' ? 'Bobek: wybiera kartę do zamiany' : s.faza === 'liscik' ? `pokazuje ${karta(r)}` : null;
    return r === 'bez pomocy' ? (s.nast === 'gra' ? 'jednak bez pomocy' : 'bez pomocy') : r === 'hat' ? 'Hatifnatowie: ręce podają karty w lewo' : r === 'pomoc' ? 'zapowiada pomoc przed tą lewą' : r === 'pomoc po lewie' ? 'zapowiada pomoc po tej lewie' : `Bobek: ${imie(s, +r[6])} i ${imie(s, +r[8])}`;
  },
  zapisHTML: m => `<p>Serca: <b>${m.serca}</b> z 32. Użyte: Hatifnatowie ${m.hat ? 'tak' : 'nie'}, Bobek ${m.bob ? 'tak' : 'nie'}.</p><table>${m.lista.map((x, i) => `<tr><td>${POR[i]}</td><td>${x}</td></tr>`).join('')}</table>`,
  widok(s, ja, U, m) {
    const c = s.ste[ja], N = NAZWY[s.osob], gra = s.faza === 'gra' || s.koniec, g = {};
    const reka = (p, jaTo) => { const klik = U.gram && s.tura === p && !s.koniec; return s.koniec ? U.tekst(s.rece[p]) : U.reka(s.rece[p], { klik }); };
    for (let p = 0; p < 4; p++) { const wid = vis(s, c, p), poka = s.poka[p] !== null && s.rece[p].includes(s.poka[p]) ? s.poka[p] : null, mam = (s.wyb[p] !== undefined && wid && (s.faza === 'bilecik' || s.faza === 'hat') ? `<br>wybrana do podania: ${karta(s.wyb[p])}` : '');
      g[p] = { nazwa: N[p], rola: s.otw[p] || s.wsz ? 'odkryta' : '', info: `${ile_(s.lewy[p], 'lewa', 'lewy', 'lew')} · ${ile_(s.rece[p].length, 'karta', 'karty', 'kart')}${poka ? `<br>pokazana: ${karta(poka)}` : ''}${p === ja ? '' : mam}`, karty: p !== ja && wid ? reka(p) : '' }; }
    const dawny = s.ev.length && !s.lewa.length && s.ost ? `<div class="opis">${s.ev.join(' · ')}</div>` : '';
    return { info: [`serca w rozdaniu <b>${s.serca}</b>, razem <b>${m.serca + s.serca}</b>`, gra ? `lewa ${Math.min(s.wt + 1, 8)} z 8` : POR[s.nr], `Hatifnatowie ${s.hatUz ? 'użyci' : 'są'}, Bobek ${s.bobUz ? 'użyty' : PARY[s.osob].length ? 'jest' : 'nie ma'}`], gracze: g,
      srodek: (gra ? srodekLewy(s, U, 4, ja) + (s.lewa.length || !s.ost ? '' : dawny) : '') + (s.pomInfo ? `<div class="opis">${s.pomInfo}</div>` : '') + (s.zapP ? '<div class="opis">pomoc po tej lewie (zapowiedziana)</div>' : ''),
      reka: s.koniec ? U.tekst(s.rece[ja]) : U.reka(s.rece[ja]),
      pytanie: s.faza === 'gra' && s.tura !== ja && s.ste[s.tura] === c && !s.koniec ? `Twój ruch: zagraj z ręki „${imie(s, s.tura)}”.` : s.faza === 'bilecik' ? `Bilecik: którą kartę ręki „${imie(s, s.tura)}” podajesz w lewo? Wybór zakryty.` : s.faza === 'hat' ? `Hatifnatowie: którą kartę ręki „${imie(s, s.tura)}” podajesz w lewo? Wybór zakryty.` : s.faza === 'pomoc' ? (s.nast === 'gra' ? 'Pomoc przed następną lewą: Hatifnatowie, Bobek albo „Jednak nie”.' : 'Użyć pomocy przed pierwszą lewą? (każda raz na mecz; można też później)') : s.faza === 'bobek1' ? `Bobek: którą kartę ręki „${imie(s, s.bp[0])}” oddajesz?` : s.faza === 'bobek2' ? `Bobek: którą kartę ręki „${imie(s, s.bp[1])}” zabierasz?` : s.faza === 'liscik' ? `Liścik: którego króla albo damę z ręki „${imie(s, s.tura)}” pokazujesz wszystkim?` : '' };
  },
  wyjasnij: () => ['Lewa daje serca: K i Q tego samego koloru razem = 1 serce, z asem tego koloru 2 serca; z waletem tego koloru 0 (Mała Mi ich nakryła, nawet z asem). Wrzutki się liczą.', 'Bez atu, obowiązek koloru, najwyższa karta w kolorze bierze (as najwyższy). K i Q w jednej ręce nigdy się nie spotkają.', 'Liścik: ręka zakryta pokazuje jednego K albo jedną Q, jeśli ma; ta karta leży odkryta, aż zostanie zagrana.', 'Hatifnatowie (raz na mecz): wszystkie ręce naraz podają jedną zakrytą kartę w lewo. Bobek (raz na mecz, nie w grze we czworo): prowadzący jawną rękę zamienia jej kartę z jedną swoją.', 'Bilecik (poziom łatwiejszy): przed lewami każda ręka podaje w lewo jedną kartę. Cztery rozdania; próg zwycięstwa 16 serc (łatwiej 22).'],
  karty: s => [...s.rece.flat(), ...s.zeszlo], zbior: TALIA,
};
export default G;
