import * as G from './gra.js'; import * as B from './baza.js'; import * as U from './tutor.js'; import { regulaPL } from './reguly-pl.js'; import { ROZDAN, RODZAJE, porownaj, stanZapisu } from './zapis.js'; import { STOLOW, grajStoly } from './boczne.js';
import { PLIKI_WATKOW, watek } from './watki.js'; import { KTO, OPIS, ZNAK, karta, kolor, odz, ranga, poPolsku, regula, brak, ustawFigury } from './napisy.js';
import { $, bezInternetu, doSpisu, dopasuj, wejscie, dwaKolory, esc, figury, liczba, naglowek, odmiana, okno, pilnujRozmiaru, poWstecz, pref, prefHTML, prz, stanOkien, stempel, ustawPref, znaczniki, pokrewne, zamknijOkno, zmienMotyw, zZnakiem } from '../../wspolne/ekran.js'; import { noweZiarno as nowe } from '../../wspolne/los.js';
ustawFigury(figury()); // preferencja Figury (W D K A albo J Q K A)

const licyt = watek('licytacja'), gra = watek('gra'), tlo = watek('gra'); // tlo: analiza po rozdaniu i boczne stoły, równolegle z grą

// --- stan ---
// T.gra: trwająca gra (rober...), T.rozdania: jej skończone rozdania w skrócie; dalej bieżące rozdanie: ziarno + odzywki + zagrania, reszta jest z tego liczona
const PAMIEC = 'czwarty-2';
let T = null, gen = 0, wybrana = -1, info = '', podp = null, zakresy = null, pauza = false, sam = false, optimum = null, blad = '', mysli = false;
let P = null; // przegląd: { r: rozdanie z historii, n: ile zagrań pokazać, z: zagrania, skad }
const pomiar = { odzywka: [], zagranie: [], losowan: [] };
const zapamietaj = () => { try { localStorage.setItem(PAMIEC, JSON.stringify(T)); } catch { /* bez pamięci też da się grać */ } };

function nowaGra(rodzaj) { T.gra = { id: stempel(), rodzaj, dealer0: 0 }; T.rozdania = []; T.cw = null; T.odlozone = null; }
const zapis = () => stanZapisu(T.gra.rodzaj, T.rozdania, T.gra.dealer0);
function wczytaj() { // true: pierwsze uruchomienie
  try { T = JSON.parse(localStorage.getItem(PAMIEC)); } catch { T = null; }
  if (T && T.gra && T.ust && Array.isArray(T.odzywki) && T.zal) return false;
  T = { ust: { ms: 1200, system: 'sayc' }, gra: null, rozdania: [], cw: null, odlozone: null }; nowaGra('rober');
  try { // poprzednia wersja: przenieś wyniki do historii
    const s = JSON.parse(localStorage.getItem('czwarty-1') || 'null');
    if (s && Array.isArray(s.wyniki) && s.wyniki.length) B.zapisz(...s.wyniki.map((x, i) => ({ v: 1, id: `${T.gra.id}-s${String(i).padStart(3, '0')}`, gra: T.gra.id + '-s', rodzaj: 'pojedyncze', data: new Date().toISOString(), nr: i + 1, ziarno: x.ziarno, dealer: G.rozdajacy(x.nr), zal: G.zalozenia(x.nr), system: 'sayc', o: x.o, z: x.z, samOd: null, wynik: { lew: x.lew, w: x.w }, analiza: null }))).then(() => localStorage.removeItem('czwarty-1'));
  } catch { /* stary zapis nieczytelny */ }
  poczatek(); return true;
}
function poczatek(ziarno = nowe()) { const z = zapis(); Object.assign(T, { nr: T.rozdania.length + 1, ziarno, dealer: z.dealer, zal: z.zal, odzywki: [], zagrania: [], samOd: null, rec: null }); }
function czysc() { zakresy = optimum = null; wybrana = -1; info = ''; podp = null; pauza = sam = false; P = null; }

// rozdanie na ekranie: bieżące albo przeglądane
// systemy w src/systemy/index.ts (tam silnik; tu tylko nazwy do menu)
const SYSTEMY_LISTA = [['sayc', 'SAYC (Standard American)'], ['2/1', '2/1: nowy kolor na poziomie dwóch forsuje do dogranej'], ['wj', 'Wspólny Język (WJ 2005)'], ['naturalny', 'Naturalny (Jassem, tom 1)']];
const X = () => P ? P.x : T;
let receZ = null, receW = null; const rece = () => { const z = X().ziarno; if (receZ !== z) { receZ = z; receW = G.rozdaj(z); } return receW; };
const zal = () => U.zalTekst(X().zal), C = reka => G.zapisReki(reka, [0, 1, 2, 3]);
const L = () => G.stanLicytacji(X().odzywki, X().dealer);
const S = () => { const l = L(); return G.stanGry(rece(), l.rozgrywajacy, l.miano, X().zagrania); };
const moj = (p, l) => U.mojaReka(p, l.rozgrywajacy);
const dane = (l, z) => ({ rece: rece(), zagrania: X().zagrania, kontrakt: { wysokosc: l.wysokosc, miano: l.miano, kontra: l.kontra, rozgrywajacy: l.rozgrywajacy }, poPartii: X().zal[G.strona(l.rozgrywajacy)], zakresy: z });

// --- przebieg ---
async function dalej() {
  const g = ++gen; podp = null; blad = ''; mysli = false; if (P) return rysuj();
  const sys = T.ust.system;
  try {
    for (;;) {
      const l = L(); zapamietaj(); rysuj();
      if (!l.koniec) {
        if (l.tura === 2) return;
        mysli = true; rysuj();
        const { w, ms } = await licyt('licytuj', sys, C(rece()[l.tura]), T.odzywki, KTO[T.dealer], zal()); if (g !== gen) return;
        mysli = false; pomiar.odzywka.push(ms); T.odzywki.push(w.o); continue;
      }
      if (l.pas) { koniec(l, 0); return; }
      if (!zakresy) { const { w } = await licyt('zakresy', sys, T.odzywki, KTO[T.dealer], zal()); if (g !== gen) return; zakresy = w.zakresy; }
      const s = S();
      if (s.koniec) { koniec(l, s.lewy[G.strona(l.rozgrywajacy)]); if (optimum === null) { const { w } = await gra('optimum', dane(l, zakresy)); if (g !== gen) return; optimum = w; rysuj(); } return; }
      if (moj(s.tura, l) && !sam) return;
      if (!s.lewa.length && s.historia.length && !sam && pauza) return; // lewa czeka na obejrzenie
      mysli = true; rysuj();
      let k;
      if (!T.zagrania.length) {
        const { w } = await licyt('wist', sys, G.zapisReki(rece()[s.tura], [3, 2, 1, 0]), T.odzywki, KTO[T.dealer], zal(), KTO[s.tura], l.kontrakt[1]);
        k = U.zKodu(w.karta);
      } else { const { w } = await gra('zagraj', dane(l, zakresy), { ms: T.ust.ms }); k = w.k; if (w.n) { pomiar.zagranie.push(w.ms); pomiar.losowan.push(w.n); } }
      if (g !== gen) return; mysli = false; dodaj(k);
    }
  } catch (x) { if (g === gen) { mysli = false; blad = x.message; rysuj(); } }
}
function dodaj(k) { T.zagrania.push(k); podp = null; info = ''; pauza = T.zagrania.length % 4 === 0 && T.zagrania.length < 52; }
const wynikNS = (l, lew, zal) => l.pas ? 0 : G.zapis(l, lew, zal[G.strona(l.rozgrywajacy)]) * (G.strona(l.rozgrywajacy) ? -1 : 1);
function koniec(l, lew) {
  if (T.rec) return;
  const cw = T.cw, r = { v: 1, id: `${stempel()}-${cw ? 'c' : 'r'}${String(T.nr).padStart(2, '0')}`, gra: cw ? null : T.gra.id, rodzaj: cw ? 'cwiczenie' : T.gra.rodzaj, data: new Date().toISOString(), nr: T.nr, ziarno: T.ziarno, dealer: T.dealer, zal: T.zal, system: T.ust.system, o: T.odzywki.slice(), z: T.zagrania.map(U.kod).join(''), samOd: T.samOd, wynik: { lew, w: wynikNS(l, lew, T.zal) }, analiza: null, ...(cw ? { zrodlo: cw.id } : {}), ...(naIMP() && !cw ? { boczne: gotoweBoczne(T) } : {}) };
  T.rec = r.id; if (!cw) T.rozdania.push({ ...(l.pas ? { id: r.id, pas: true } : { id: r.id, wysokosc: l.wysokosc, miano: l.miano, kontra: l.kontra, strona: G.strona(l.rozgrywajacy), lew }), ...(r.boczne ? { imp: porownaj(r.wynik.w, r.boczne).imp } : {}) });
  zapamietaj(); rysuj();
  B.zapisz(r).then(() => { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); analizujKolejke(); grajBoczne(); }).catch(e => { blad = 'nie udało się zapisać historii: ' + e.message; rysuj(); });
}
function cofnijKoniec() { if (!T.rec) return; B.usun(T.rec).catch(() => {}); if (!T.cw) T.rozdania.pop(); T.rec = null; }
function nastepne() { if (T.cw) return wrocDoGry(); if (!T.rec) return; if (zapis().koniec) return okna.menu(); poczatek(); czysc(); dalej(); grajBoczne(); }
function cofnij() { // do ostatniej własnej decyzji (po "Dograj za mnie": do miejsca, w którym zaczął bot)
  const odtad = T.samOd; cofnijKoniec(); czysc(); T.samOd = null; const l = L();
  if (T.zagrania.length) {
    const czyj = i => G.stanGry(rece(), l.rozgrywajacy, l.miano, T.zagrania.slice(0, i)).tura;
    let n = odtad !== null && odtad < T.zagrania.length ? odtad : T.zagrania.length - 1; while (n >= 0 && !moj(czyj(n), l)) n--;
    if (n >= 0) { T.zagrania.length = n; return dalej(); }
    T.zagrania = [];
  }
  let n = T.odzywki.length - 1; while (n >= 0 && ((T.dealer + n) & 3) !== 2) n--;
  if (n >= 0) T.odzywki.length = n; dalej();
}
const moznaCofnac = () => T.odzywki.some((_, i) => ((T.dealer + i) & 3) === 2);

// ćwiczenie: kopia rozdania obok gry, nie wchodzi do zapisu; odłożone rozdanie wraca po wyjściu
const POLA = ['nr', 'ziarno', 'dealer', 'zal', 'odzywki', 'zagrania', 'samOd', 'rec'];
function cwicz(r, odzywki, zagrania) {
  if (!T.cw) T.odlozone = Object.fromEntries(POLA.map(p => [p, T[p]]));
  Object.assign(T, { cw: { id: r.id }, nr: r.nr, ziarno: r.ziarno, dealer: r.dealer, zal: r.zal, odzywki: odzywki.slice(), zagrania: zagrania.slice(), samOd: null, rec: null }); zamknijOkno(); czysc(); dalej();
}
function wrocDoGry() { if (!T.cw) return; Object.assign(T, T.odlozone); T.cw = T.odlozone = null; zamknijOkno(); czysc(); if (T.rec && !zapis().koniec) return nastepne(); sam = T.samOd !== null && !T.rec; dalej(); grajBoczne(); }

// --- porównawczy: boczne stoły grają w tle bieżące rozdanie, zanim je skończysz; wynik widać dopiero po nim ---
const naIMP = () => T.gra.rodzaj === 'porownawczy', kluczB = r => [r.ziarno, r.dealer, r.zal].join();
const gotoweBoczne = r => T.boczne && T.boczne.klucz === kluczB(r) ? { o: T.boczne.o, stoly: T.boczne.stoly } : null;
let graBoczne = false; const bledneB = new Set();
async function grajBoczne() {
  if (graBoczne) return; graBoczne = true;
  try {
    for (;;) {
      const r = (await B.wszystkie()).find(x => x.rodzaj === 'porownawczy' && !x.boczne && !bledneB.has(x.id)) || (naIMP() && !T.cw && !T.rec && !gotoweBoczne(T) && !bledneB.has(kluczB(T)) ? { ziarno: T.ziarno, dealer: T.dealer, zal: T.zal, system: T.ust.system } : null); if (!r) break;
      let b = gotoweBoczne(r);
      try { b ||= await grajStoly(r, { licyt: licyt.tlo, gra: tlo }); } catch (e) { bledneB.add(r.id || kluczB(r)); console.warn('boczne stoły', r.id, e.message); continue; }
      if (!r.id) { T.boczne = { klucz: kluczB(r), ...b }; zapamietaj(); continue; }
      await B.zmien(r.id, { boczne: b }); const x = T.rozdania.find(x => x.id === r.id); if (x) { x.imp = porownaj(r.wynik.w, b).imp; zapamietaj(); if (!P && T.rec === r.id) rysuj(); }
      const o = $('okno').dataset; if (o.co === 'zapis') okna.zapis(); else if (o.co === 'analiza' && o.id === r.id) await okna.analiza(r.id);
    }
  } finally { graBoczne = false; }
  if (T.ust.repo) synchro(true);
}

// --- analiza w tle: po kolei wszystko, co jeszcze jej nie ma ---
let pracuje = false; const bledne = new Set();
async function analizujKolejke() {
  if (pracuje) return; pracuje = true;
  try {
    for (;;) {
      const r = (await B.wszystkie()).reverse().find(x => !x.analiza && !bledne.has(x.id)); if (!r) break;
      try { const a = await U.analizuj(r, { licyt: licyt.tlo, gra: tlo }, { ms: 1500 }); await B.zmien(r.id, { analiza: a }); } catch (e) { bledne.add(r.id); console.warn('analiza', r.id, e.message); }
      const o = $('okno').dataset; if (o.co === 'analiza' && o.id === r.id) await okna.analiza(r.id);
    }
  } finally { pracuje = false; }
  if (T.ust.repo) synchro(true);
}
let synchroInfo = '', synchroTrwa = false;
async function synchro(cicho) {
  if (synchroTrwa || !T.ust.repo) return; synchroTrwa = true; synchroInfo = 'Wysyłam…';
  try { const w = await B.synchronizuj(T.ust.repo); synchroInfo = `Zgodne z GitHubem (${new Date().toLocaleTimeString('pl').slice(0, 5)}), wysłane ${w.wyslane}, pobrane ${w.pobrane}.`; if (w.pobrane) analizujKolejke(); }
  catch (e) { synchroInfo = `Nie udało się: ${e.message}. Historia na tym urządzeniu jest bezpieczna, następna próba po kolejnym rozdaniu.`; } finally { synchroTrwa = false; }
  if (!cicho || $('okno').dataset.co === 'github') okna.github();
}

// --- objaśnienia ---
// znaczenie odzywki z wątku licytacji (ok. 0,5 s na laptopie, na tablecie kilka razy dłużej), zapamiętane: te same pytania zadają tabela, podpowiedź, „?” i Claude
const znacz = new Map();
function znaczenie(sys, calls, dealer, z) {
  const k = [sys, dealer, z, ...calls].join(' ');
  if (!znacz.has(k)) znacz.set(k, licyt('znaczenie', sys, calls, dealer, z).then(r => r.w, () => { znacz.delete(k); return null; }));
  return znacz.get(k);
}
async function objasnij(i) {
  const x = X(), o = x.odzywki[i]; if (!o) return;
  wybrana = i; const g = gen; info = `${odz(o)}: …`; rysuj();
  const w = await znaczenie(T.ust.system, x.odzywki.slice(0, i + 1), KTO[x.dealer], zal()); if (g !== gen || wybrana !== i) return;
  info = `${odz(o)}: ` + (w ? `${poPolsku(w.wiedza)}.${regula(w.regula)}` : 'system nie zna tej odzywki w tym miejscu'); rysuj();
}
async function podpowiedz() {
  const l = L(), g = gen; info = 'Liczę…'; rysuj();
  try {
    if (!l.koniec) {
      const { w } = await licyt('licytuj', T.ust.system, C(rece()[2]), T.odzywki, KTO[T.dealer], zal()); if (g !== gen) return;
      const z = w.awaryjna ? null : await znaczenie(T.ust.system, [...T.odzywki, w.o], KTO[T.dealer], zal()); if (g !== gen) return;
      podp = { o: w.o }; info = `System: ${odz(w.o)}` + (w.awaryjna ? ' (z bilansu, system nie ma tu reguły)' : z ? `: ${poPolsku(z.wiedza)}.${regula(z.regula)}` : '');
    } else {
      const z = P ? (P.zakresy ||= (await licyt('zakresy', P.r.system, P.r.o, KTO[P.r.dealer], zal())).w.zakresy) : zakresy; if (g !== gen) return;
      const { w } = await gra('podpowiedz', dane(l, z), P ? { ms: 1500, ziarno: P.r.ziarno + P.n } : { ms: T.ust.ms * 2 }); if (g !== gen) return;
      podp = { karty: w.karty }; info = (P ? uwaga() + '<br>' : '') + `Pod kartą: ile lew weźmie średnio twoja strona, gdy nie znasz rąk (losowań: ${w.n}); w nawiasie: w otwarte karty.`;
    }
  } catch (x) { if (g !== gen) return; info = 'Nie udało się policzyć: ' + esc(x.message); }
  rysuj();
}

// --- przegląd skończonego rozdania ---
function przeglad(r, n, skad) { const z = U.karty(r.z); P = { r, n, z, skad, x: null }; zamknijOkno(); przejdz(n); }
function przejdz(n) { if (!P) return; P.n = Math.max(0, Math.min(P.z.length, n)); P.x = { ...P.r, odzywki: P.r.o, zagrania: P.z.slice(0, P.n) }; gen++; podp = null; wybrana = -1; mysli = false; blad = ''; info = uwaga(); rysuj(); }
function uwaga() {
  if (P.n >= P.z.length) return 'Koniec rozdania.';
  const a = P.r.analiza, x = a && a.karty.find(k => k.i === P.n);
  return `${KTO[S().tura]} zagrywa ${karta(P.z[P.n])}.` + (x ? ` <b>Lepiej ${karta(U.zKodu(x.lepsza))}</b>: średnio o ${liczba(x.sr)} lewy, w otwarte karty ${x.otw ? `o ${x.otw}` : 'bez różnicy'}.` : '');
}
function wyjdzZPrzegladu() { if (!P) return; const { r } = P; czysc(); sam = T.samOd !== null && !T.rec; dalej(); okna.analiza(r.id); }

// --- ekran ---
function rysujReke(p, l, s) {
  const wKoncu = l.koniec && (l.pas || s.koniec), widac = P || p === 2 || wKoncu || (s && ((s.dziadekWidoczny && p === s.dziadek) || (p === 0 && moj(0, l) && (l.rozgrywajacy === 0 || s.dziadekWidoczny))));
  const reka = wKoncu ? rece()[p] : s ? s.zostalo[p] : rece()[p], tura = !wKoncu && (s ? s.tura : l.tura) === p, rola = s && !wKoncu ? (p === l.rozgrywajacy ? ' · rozgrywa' : p === s.dziadek ? ' · dziadek' : '') : '';
  let h = `<div class="kto${tura ? ' tura' : ''}">${OPIS[p]}${rola}${wKoncu || P || p === 2 ? ` · ${G.PH(rece()[p])} PH` : ''}</div>`;
  const tekstem = p === 1 || p === 3 || wKoncu;
  if (widac) {
    const gram = !P && s && tura && moj(p, l) && !mysli && !sam, ok = gram || (P && tura && s) ? G.dozwolone(reka, s.lewa) : [], teraz = P && tura ? P.z[P.n] : null;
    h += '<div class="karty">' + [3, 2, 0, 1].map(c => {
      const k = reka.filter(x => x.s === c); if (!k.length && !tekstem) return '';
      return `<div class="kolor"><b class="k${c}">${ZNAK[c]}</b>` + (k.length ? k.map(x => {
        const to = teraz && G.taSama(x, teraz);
        if (tekstem) return `<span class="k${c}${to ? ' to' : ''}">${ranga(x.r)}</span>`;
        const moze = ok.some(y => G.taSama(x, y)), q = podp && podp.karty && moze && podp.karty.find(y => G.taSama(y.k, x));
        return `<button class="karta k${c}${gram && !moze ? ' nie' : ''}${to ? ' to' : ''}${q && podp.karty[0].zapis - q.zapis < 0.01 ? ' naj' : ''}" ${P ? '' : `data-k="${c},${x.r}"`} ${moze && !P ? '' : 'aria-disabled="true"'}>${ranga(x.r)}${q ? `<small>${liczba(q.lewy)}<br>(${q.otwarte})</small>` : ''}</button>`;
      }).join('') : '–') + '</div>';
    }).join('') + '</div>';
  } else if (p !== 0 || s) h += `<div>${reka.length} ${odmiana(reka.length, 'karta', 'karty', 'kart')}</div>`;
  $(KTO[p]).innerHTML = h; $(KTO[p]).classList.toggle('odkryte', wKoncu);
}
function tabelaLicytacji() {
  const x = X(), kol = [3, 0, 1, 2], pola = [...Array(kol.indexOf(x.dealer)).fill(null), ...x.odzywki.map((o, i) => [o, i])]; if (!L().koniec) pola.push('?');
  let h = `<table class="licyt"><tr>${kol.map(p => `<th>${KTO[p]}</th>`).join('')}</tr>`;
  for (let i = 0; i < pola.length; i += 4) h += '<tr>' + [0, 1, 2, 3].map(j => { const x = pola[i + j]; return `<td>${!x ? '' : x === '?' ? '?' : `<button data-o="${x[1]}" class="${x[1] === wybrana ? 'wybrana' : ''}">${odz(x[0])}</button>`}</td>`; }).join('') + '</tr>';
  return h + '</table>';
}
function tytul() { return 'Brydż · ' + podtytul(); }
function podtytul() {
  if (P) return P.stol ? `Boczny stół ${P.stol}` : 'Przegląd'; if (T.cw) return 'Ćwiczenie'; if (T.gra.rodzaj === 'pojedyncze') return `Rozdanie ${T.nr}`;
  if (T.gra.rodzaj === 'rober') return `Rober, rozdanie ${T.nr}`; if (naIMP()) return `Rozdanie ${T.nr} z ${ROZDAN}`;
  const n = zapis().rozdan, skonczone = T.rec && !T.rozdania.at(-1).pas; return `Chicago, rozdanie ${skonczone ? n : n + 1} z 4`;
}
pilnujRozmiaru();
function rysuj() {
  const l = L(), kon = l.koniec && (l.pas || S().koniec), k = document.body.classList; k.toggle('licytuje', !l.koniec && !P); k.toggle('koniec', !!kon); rysujStol(); dopasuj((P ? 'p' : !l.koniec ? 'l' : kon ? 'k' : 'g') + X().ziarno);
}
function rysujStol() {
  const x = X(), l = L(), s = l.koniec && !l.pas ? S() : null, kon = l.koniec && (l.pas || s.koniec), [a, b] = x.zal;
  $('gora').innerHTML = naglowek(tytul(), `<span>rozdaje ${KTO[x.dealer]}</span><span>po partii: ${a && b ? 'wszyscy' : a ? 'wy' : b ? 'oni' : 'nikt'}</span>`
    + (s ? `<span>kontrakt <b>${odz(l.kontrakt)}${[' ', ' ktr ', ' rktr '][l.kontra]}${KTO[l.rozgrywajacy]}</b></span><span>lewy wy <b>${s.lewy[0]}</b>, oni <b>${s.lewy[1]}</b></span>` : ''), P ? '' : '<button class="menu" data-a="pomoc" aria-label="Wyjaśnij">?</button>');
  for (const p of [0, 1, 2, 3]) rysujReke(p, l, s);
  let c = '';
  if (kon) c = wynik(l, s);
  else if (!s) c = tabelaLicytacji();
  else {
    const ost = !s.lewa.length && s.historia.length ? s.historia.at(-1) : null, pokaz = ost ? ost.lewa : s.lewa;
    c = '<div class="lewa">' + [0, 1, 2, 3].map(p => { const x = pokaz.find(y => y.p === p); return `<span class="${ost && ost.bierze === p ? 'bierze' : ''}" style="grid-area:${'nesw'[p]}">${x ? karta(x.k) : s.tura === p && !ost ? '?' : ''}</span>`; }).join('') + '</div>';
    if (ost) c += `<div class="info">Lewę ${s.historia.length} bierze ${KTO[ost.bierze]}.</div>`;
  }
  $('srodek').innerHTML = c;
  // panel
  let h = blad ? `<div class="info"><b>Coś poszło nie tak:</b> ${esc(blad)} <button data-a="ponow">Spróbuj jeszcze raz</button></div>` : '';
  if (P) {
    h += `<div class="info">${info}</div><div class="rzad">${prz('p-lewa', '‹ Lewa')}${prz('p-1', '‹ Karta')}${prz('p+1', 'Karta ›')}${prz('p+lewa', 'Lewa ›')}</div><div class="rzad">`
      + (P.r.analiza && P.r.analiza.karty.some(k => k.i > P.n) ? prz('p-blad', 'Następna uwaga', 1) : '') + (!kon && moj(s.tura, l) ? prz('podpowiedz', 'Podpowiedź') : '') + (kon ? '' : prz('zagraj-stad', 'Zagraj stąd')) + prz('licytacja', 'Licytacja') + prz('wyjdz', 'Wyjdź') + '</div>';
    $('panel').innerHTML = h; return;
  }
  h += `<div class="info">${info || (mysli ? (pomiar.odzywka.length || l.koniec ? `${KTO[s ? s.tura : l.tura]} myśli…` : `Wczytuję, pierwszy raz trwa to kilka sekund. ${KTO[l.tura]} myśli…`) : !l.koniec && l.tura === 2 ? 'Twoja odzywka. Dotknij odzywki w tabeli, żeby zobaczyć jej znaczenie.' : s && !kon && moj(s.tura, l) ? `Grasz z ręki ${KTO[s.tura]}.` : '')}</div>`;
  if (!l.koniec) {
    const moja = l.tura === 2 && !mysli, p = (o, t) => `<button data-b="${o}" ${moja && G.wolno(T.odzywki, T.dealer, o) ? '' : 'disabled'} class="${o.length === 2 && o !== 'XX' ? `k${G.KOLORY.indexOf(o[1])}` : ''}${podp && podp.o === o ? ' naj' : ''}">${t}</button>`, od = l.kontrakt ? l.wysokosc + (l.miano === 4 ? 1 : 0) : 1;
    if (pref('licytacja') === 'kompakt') { const wys = [1, 2, 3, 4, 5, 6, 7].filter(w => w >= od && [0, 1, 2, 3, 4].some(m => G.wolno(T.odzywki, T.dealer, w + G.KOLORY[m]))); if (!wys.includes(poziom)) poziom = null; const pn = podp && /^\d/.test(podp.o) ? +podp.o[0] : 0;
      h += `<div class="kompakt"><div>${wys.map(w => `<button data-poziom="${w}" ${moja ? '' : 'disabled'} class="${poziom === w ? 'glowny' : ''}${pn === w ? ' naj' : ''}">${w}</button>`).join('')}</div><div>${[0, 1, 2, 3, 4].map(m => poziom ? p(poziom + G.KOLORY[m], m === 4 ? 'BA' : kolor(m)) : `<button disabled>${m === 4 ? 'BA' : kolor(m)}</button>`).join('')}</div></div><div class="odzywki dol">`; }
    else h += '<div class="odzywki">' + [1, 2, 3, 4, 5, 6, 7].filter(w => w >= od).map(w => [0, 1, 2, 3, 4].map(m => p(w + G.KOLORY[m], odz(w + G.KOLORY[m]))).join('')).join('') + '</div><div class="odzywki dol">';
    h += p('P', 'pas') + p('X', 'kontra') + p('XX', 'rekontra') + '</div>';
  }
  const moja = !mysli && !kon && (l.koniec ? moj(s.tura, l) : l.tura === 2);
  h += '<div class="rzad">' + (kon ? (T.cw ? prz('wroc', 'Wróć do gry', 1) : zapis().koniec ? prz('nowa', 'Nowa gra', 1) : prz('nastepne', 'Następne rozdanie', 1)) + prz('analiza', 'Analiza') + (T.cw ? '' : prz('zapis', 'Zapis')) + prz('powtorz', 'To samo jeszcze raz') : '')
    + (s && !kon && pauza && !moj(s.tura, l) && !sam ? prz('dalej', 'Dalej', 1) : '') + (moja ? prz('podpowiedz', 'Podpowiedź') : '') + (moznaCofnac() && !mysli ? prz('cofnij', 'Cofnij') : '')
    + (s && !kon && moja ? prz('licytacja', 'Licytacja') + prz('sam', 'Dograj za mnie') : '') + (T.cw && !kon ? prz('wroc', 'Wróć do gry') : '') + '</div>';
  $('panel').innerHTML = h;
}
const opisWyniku = (l, lew) => { const r = lew - l.wysokosc - 6; return `${odz(l.kontrakt)}${['', ' ktr', ' rktr'][l.kontra]} ${KTO[l.rozgrywajacy]}: ${r === 0 ? 'swoje' : r > 0 ? `+${r}` : `bez ${-r}`}`; };
function skrotZapisu() {
  const z = zapis(), [a, b] = z.suma; if (T.gra.rodzaj === 'pojedyncze') return `razem po ${T.rozdania.length}: <b>${zZnakiem(a - b)}</b>`;
  if (naIMP()) {
    const x = T.rozdania.at(-1); return (x && x.id === T.rec ? x.imp === undefined ? (bledneB.has(x.id) ? 'bocznych stołów nie udało się policzyć<br>' : 'boczne stoły jeszcze grają…<br>') : `ze średnią ${STOLOW} stołów: <b>${zZnakiem(x.imp)} IMP</b><br>` : '')
      + (z.koniec && !z.czeka ? `<b>Koniec meczu: ${a > b ? 'wygraliście' : a < b ? 'przegraliście' : 'remis'} ${a} : ${b}</b>` : `mecz: wy <b>${a}</b>, oni <b>${b}</b> IMP`);
  }
  if (z.koniec) return `<b>Koniec: ${a > b ? 'wygraliście' : a < b ? 'przegraliście' : 'remis'} ${a} : ${b}</b>`;
  return `wy <b>${a}</b>, oni <b>${b}</b>` + (z.pod[0] || z.pod[1] ? ` · do partii wy ${z.pod[0]}, oni ${z.pod[1]}` : '') + (T.gra.rodzaj === 'rober' && (z.partie[0] || z.partie[1]) ? ` · partie ${z.partie[0]} : ${z.partie[1]}` : '');
}
function wynik(l, s) {
  const lew = l.pas ? 0 : s.lewy[G.strona(l.rozgrywajacy)]; let h = '<div class="wynik">';
  if (l.pas) h += `<strong>Cztery pasy</strong>${!P && !T.cw && T.gra.rodzaj === 'chicago' ? '<br>rozdaje się jeszcze raz' : ''}`; else h += `<strong>${opisWyniku(l, lew)}</strong><br>${lew} ${odmiana(lew, 'lewa', 'lewy', 'lew')}${P || optimum === null ? '' : `, w otwarte karty ${optimum}`}`;
  h += P || T.cw ? `<br>wartość dla was: <b>${zZnakiem(wynikNS(l, lew, X().zal))}</b>${P ? '' : ' (ćwiczenie, poza zapisem)'}` : `<br>${skrotZapisu()}`;
  return h + '</div>' + tabelaLicytacji();
}

// --- okna ---
const sred = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;
const dataPL = r => `${+r.id.slice(6, 8)}.${r.id.slice(4, 6)} ${r.id.slice(9, 11)}:${r.id.slice(11, 13)}`;
const krotko = r => { const l = G.stanLicytacji(r.o, r.dealer); return l.pas ? 'cztery pasy' : opisWyniku(l, r.wynik.lew); };
function tabelaZapisu(z) {
  const opis = x => x.replace(/(\d)([CDHSN])$/, (_, a, b) => a + (b === 'N' ? 'BA' : kolor(G.KOLORY.indexOf(b)))), w = x => x.kreska ? '<hr>' : `<div>${x.ile} <small>${opis(x.opis)} (${x.nr})</small></div>`;
  const pole = (s, pod) => z.wiersze.filter(x => pod ? x.kreska || (x.pod && x.strona === s) : !x.kreska && !x.pod && x.strona === s).map(w).join('');
  return `<table class="zapis"><tr><th>My</th><th>Oni</th></tr><tr class="nad"><td>${pole(0)}</td><td>${pole(1)}</td></tr>${z.rodzaj === 'pojedyncze' ? '' : `<tr class="pod"><td>${pole(0, 1)}</td><td>${pole(1, 1)}</td></tr>`}<tr><th>${z.suma[0]}</th><th>${z.suma[1]}</th></tr></table>`;
}
async function zapisIMP(z) {
  const nr = ++stanOkien.nr, a = await Promise.all(T.rozdania.map(x => B.wez(x.id))); if (nr !== stanOkien.nr) return;
  okno('zapis', `<h2>Zapis: porównawczy</h2>${a.length ? '' : '<p>Jeszcze nic.</p>'}${a.map((r, i) => { if (!r) return ''; const p = r.boczne && porownaj(r.wynik.w, r.boczne); return `<button class="wpis" data-a="analiza-z" data-id="${esc(r.id)}"><span>${i + 1}.</span><span>${krotko(r)}: ${zZnakiem(r.wynik.w)}</span><span>${p ? `${zZnakiem(p.imp)} IMP` : '…'}</span><small>${p ? `średnia ${zZnakiem(p.srednia)}` : 'boczne stoły grają'}</small></button>`; }).join('')}
<table class="zapis"><tr><th>My</th><th>Oni</th></tr><tr><th>${z.suma[0]}</th><th>${z.suma[1]}</th></tr></table><p><small>Dotknij rozdania, żeby zobaczyć boczne stoły. IMP: różnica punktów przeliczona na małe liczby (20 pkt to 1, 100 to 3, 420 to 9), więc jedno rozdanie nie rozstrzyga meczu.</small></p>`);
}
function opisBocznych(r, d) {
  if (r.rodzaj !== 'porownawczy') return ''; if (!r.boczne) return `<h3>Boczne stoły</h3><p>${bledneB.has(r.id) ? 'Nie udało się policzyć.' : 'Jeszcze grają…'}</p>`;
  const b = r.boczne, l = G.stanLicytacji(b.o, r.dealer), p = porownaj(r.wynik.w, b);
  return `<h3>Boczne stoły</h3><p>Ty ${zZnakiem(r.wynik.w)}, średnia botów ${zZnakiem(p.srednia)}: <b>${zZnakiem(p.imp)} IMP</b>. ${b.o.join() === r.o.join() ? `Licytowały tak samo jak ty${p.imp ? ', różnica jest w grze' : ''}.` : `Licytowały inaczej: ${b.o.map(odz).join(' ')}.`}</p>` + (l.pas ? '<p>Cztery pasy.</p>' : b.stoly.map((x, i) => `<button class="wpis" data-a="stol" ${d} data-s="${i}"><span>stół ${i + 1}</span><span>${opisWyniku(l, x.lew)}</span><span>${zZnakiem(x.w)}</span><small>pokaż grę</small></button>`).join(''));
}
// Gemini nie czyta repozytorium: w prompcie wskazówki tutora (wkompilowane z .claude/skills/brydz-tutor), opis systemu i linki do reszty
const REPO = 'https://github.com/sergiusz-woznicki/gry-karty', RAW = 'https://raw.githubusercontent.com/sergiusz-woznicki/gry-karty/main/';
const promptGemini = opis => `Jesteś tutorem brydża. Gram w aplikacji Brydż (${location.href.split(/[?#]/)[0]}; kod i opisy: ${REPO}): ja S i trzy boty. System licytacyjny przy stole: ${SYSTEMY_LISTA.find(x => x[0] === T.ust.system)[1]}; partner (N) licytuje tym systemem. Odpowiedz według wskazówek poniżej; nie zgaduj kart, których nie widać. Nie masz narzędzi aplikacji: czego nie policzysz pewnie, oznacz „moim zdaniem”, a polecenia node w tekście pomiń. Jeśli umiesz pobierać strony: przegląd systemów ${RAW}.claude/skills/brydz-tutor/systemy.md${T.ust.system === 'wj' ? `, reguły WJ w aplikacji ${RAW}stolik/czwarty/vendor/yarborough/src/engine/z3b/wj.ts` : ''}.\n\nWSKAZÓWKI TUTORA:\n${__TUTOR}\n\nSYTUACJA PRZY STOLE:\n${opis}\n\nPytanie: `;
const okna = {
  // „?”: co się teraz dzieje i pytanie do Claude'a (skill brydz-tutor) albo Gemini; w opisie tylko to, co widać przy stole
  async pomoc() { // okno od razu; znaczenia odzywek (kontekst dla Claude'a i Gemini) dolicza w tle, bo wątek licytacji bywa zajęty botem
    const x = X(), l = L(), s = l.koniec && !l.pas ? S() : null, R = rece(), kon = l.koniec && (l.pas || s.koniec), zal0 = zal(), sys = T.ust.system;
    const widac = p => p === 2 || kon || (s && ((s.dziadekWidoczny && p === s.dziadek) || (p === 0 && moj(0, l) && (l.rozgrywajacy === 0 || s.dziadekWidoczny))));
    const reka = p => G.zapisReki(kon ? R[p] : s ? s.zostalo[p] : R[p], [3, 2, 1, 0]);
    const co = kon ? 'Rozdanie skończone.' : !l.koniec ? (l.tura === 2 ? 'Licytacja: twoja odzywka.' : `Licytacja: mówi ${OPIS[l.tura]}.`) : `Rozgrywka: kontrakt ${odz(l.kontrakt)}${['', ' z kontrą', ' z rekontrą'][l.kontra]}, rozgrywa ${OPIS[l.rozgrywajacy]}, dziadek ${OPIS[s.dziadek]}. ${moj(s.tura, l) ? `Twój ruch${s.tura === 0 ? ' (za dziadka N)' : ''}.` : `Gra ${OPIS[s.tura]}.`}`;
    const opis = zn => {
      const w = [`System ${sys.toUpperCase()}. Ja = S, partner N (bot), przeciwnicy E i W (boty). Rozdaje ${KTO[x.dealer]}, po partii: ${{ None: 'nikt', 'N-S': 'my', 'E-W': 'oni', Both: 'wszyscy' }[zal0]}.`, co];
      w.push('Widoczne rece (S.H.D.C): ' + [0, 1, 2, 3].filter(widac).map(p => `${KTO[p]} ${reka(p)}`).join('; '));
      w.push('Licytacja: ' + (x.odzywki.map((o, i) => `${KTO[(x.dealer + i) & 3]} ${o}${zn[i] ? ` [${zn[i]}]` : ''}`).join(', ') || 'jeszcze nikt nie mowil'));
      if (s && s.historia.length + s.lewa.length) w.push('Gra: ' + [...s.historia.map(h => h.lewa), ...(s.lewa.length ? [s.lewa] : [])].map((lw, i) => `${i + 1}. ${lw.map(y => KTO[y.p] + ':' + U.kod(y.k)).join(' ')}`).join(' | '));
      const t = w.join('\n'); pomocTekst = { claude: U.prosba(t) + '\n\nPytanie: ', gemini: promptGemini(t) };
    };
    const ile = x.odzywki.filter(o => o !== 'P').length; opis([]);
    okno('pomoc', `<h2>Co tu się dzieje</h2><p>${esc(co)}</p><p>Podpowiedź (przycisk przy stole) mówi, co zrobiłby bot. Znaczenie odzywki: dotknij jej w tabeli licytacji. Po rozdaniu: Analiza.</p>
<h2>Zapytaj Claude'a lub Gemini</h2><p>W pytaniu idzie opis stołu: twoja ręka, dziadek, licytacja ze znaczeniami i zagrane karty. Ręce, których nie widzisz, zostają ukryte.</p><textarea id="pytanie" rows="3" placeholder="np. czemu partner nie podniósł mojego koloru?"></textarea>
<div class="rzad lewo">${prz('pomoc-claude', 'Zapytaj Claude\'a')}${prz('pomoc-gemini', 'Zapytaj Gemini')}</div><p id="kopia"></p>${ile ? '<p id="pomoc-stan">Dopisuję do opisu znaczenia odzywek…</p>' : ''}<p><small>Gemini nie przyjmuje pytania z linku: przycisk kopiuje je i otwiera Gemini; wklej tam (Ctrl+V).</small></p>`);
    if (!ile) return;
    const nr = stanOkien.nr, zn = await Promise.all(x.odzywki.map((o, i) => o === 'P' ? null : znaczenie(sys, x.odzywki.slice(0, i + 1), KTO[x.dealer], zal0).then(w => w && w.wiedza))); // naraz: w kolejce pilnych przed analizą w tle
    if (nr !== stanOkien.nr) return; opis(zn); const p = $('pomoc-stan'); if (p) p.textContent = 'Opis gotowy, ze znaczeniami odzywek.';
  },
  // Menu = strona główna gry: tu się wchodzi ze spisu, tu wracają podstrony (zapis, historia, kopia); wybór nowej gry tutaj
  menu(x) { // x === true: bez wpisu w historii (wejście, powrót z podstrony)
    zMenu = true; const m = [sred(pomiar.odzywka), sred(pomiar.zagranie), sred(pomiar.losowan)], n = T.rozdania.length, trwa = (n || T.odzywki.length) && !zapis().koniec;
    okno('menu', `<h2>Brydż</h2>${znaczniki()}${pokrewne()}${trwa ? `<div class="rzad lewo">${prz('wznow', 'Wznów aktualną grę', 1)}</div>` : ''}<h3>Nowa gra</h3>${trwa && n ? `<p>Trwa ${RODZAJE[T.gra.rodzaj].toLowerCase()} (${n} ${odmiana(n, 'rozdanie', 'rozdania', 'rozdań')}). Nowa gra kończy ją w tym miejscu; rozegrane rozdania zostają w historii.</p>` : ''}
<div class="wybor"><button data-a="graj" data-r="rober"><b>Rober</b><br>do dwóch partii, zwykle 4-8 rozdań</button><button data-a="graj" data-r="chicago"><b>Chicago</b><br>zawsze 4 rozdania, założenia z góry</button><button data-a="graj" data-r="porownawczy"><b>Porównawczy</b><br>${ROZDAN} rozdań; te same karty grają ${STOLOW} stoły samych botów, liczy się różnica (IMP)</button><button data-a="graj" data-r="pojedyncze"><b>Rozdania pojedyncze</b><br>bez końca, każde liczone osobno (zapis turniejowy)</button></div>
<div class="rzad lewo">${prz('zapis', 'Zapis')}${prz('historia', 'Historia')}${prz('github', 'Kopia na GitHubie')}</div>
${prefHTML()}<label>System licytacji (wszyscy przy stole): <select id="system">${SYSTEMY_LISTA.map(([v, t]) => `<option value="${v}" ${v === T.ust.system ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>Namysł bota w rozgrywce: <select id="ms">${[[500, 'krótki (0,5 s)'], [1200, 'zwykły (1,2 s)'], [3000, 'długi (3 s)']].map(([v, t]) => `<option value="${v}" ${v === T.ust.ms ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
<p>Ty grasz na S, partner na N. Gdy rozgrywacie wy, prowadzisz obie ręce. A as, K król, D dama, W walet, BA bez atu, PH punkty honorowe.</p>
<p><small>Na tym urządzeniu: ${m[0] === null ? 'jeszcze bez pomiaru' : `odzywka ${m[0]} ms${m[1] === null ? '' : `, zagranie ${m[1]} ms, losowań ${m[2]}`}`}. Wersja ${window.WERSJA}.</small></p>`, { wpis: x === true ? 0 : 1 });
  },
  nowa() { okna.menu(); }, // „Nowa gra” po końcu meczu: Menu z wyborem
  zapis() {
    const z = zapis(); if (naIMP()) return zapisIMP(z); okno('zapis', `<h2>Zapis: ${RODZAJE[T.gra.rodzaj].toLowerCase()}</h2>${tabelaZapisu(z)}<p><small>${T.gra.rodzaj === 'pojedyncze' ? '' : 'Nad grubą kreską premie, nadróbki i wpadki, pod nią wygrane kontrakty; cienka kreska kończy partię. '}W nawiasie numer rozdania.</small></p>`);
  },
  licytacja() { okno('licytacja', `<h2>Licytacja</h2>${tabelaLicytacji()}<div class="info">${info}</div>`); },
  async historia() {
    const nr = ++stanOkien.nr, a = (await B.wszystkie()).reverse(), trwala = await B.trwala(); if (nr !== stanOkien.nr) return;
    const st = U.statystyka(a), grupy = [], ile = T.ileGrup || 12; for (const r of a) { const k = r.gra || 'c', g = grupy.at(-1); if (g && g.k === k) g.r.push(r); else grupy.push({ k, r: [r] }); }
    const sr = x => x[0] ? `${liczba(x[1] / x[0])} lewy na rozdanie (rozdań ${x[0]})` : 'jeszcze nic';
    okno('historia', `<h2>Historia</h2>${a.length ? '' : '<p>Jeszcze pusto: rozdania zapisują się same po skończeniu.</p>'}${trwala ? '' : '<p><b>Ta przeglądarka nie pozwala zapisać historii na stałe. Zapisuj ją do pliku.</b></p>'}
${st.rozdan ? `<p>Strata względem najlepszej gry, bez podglądania kart:<br>rozgrywka <b>${sr(st.rozgrywka)}</b><br>obrona <b>${sr(st.obrona)}</b><br>${st.imp[0] ? `porównawczy: <b>${zZnakiem(st.imp[1])} IMP</b> wobec botów (rozdań ${st.imp[0]})<br>` : ''}odzywki inne niż system: <b>${st.inne} z ${st.odzywek}</b>${st.reguly.length ? `, najczęściej pominięte: ${st.reguly.slice(0, 3).map(x => `${esc(regulaPL(x.regula))} (${x.ile})`).join('; ')}` : ''}</p>` : ''}
${(n => n ? `<p>Czeka na analizę: ${n} ${odmiana(n, 'rozdanie', 'rozdania', 'rozdań')} (liczy się w tle).</p>` : '')(a.filter(r => !r.analiza && !bledne.has(r.id)).length)}<div class="rzad lewo">${a.length ? prz('omow-historie', 'Omów z Claude’em') + prz('do-pliku', 'Zapisz do pliku') : ''}<label class="przycisk">Wczytaj z pliku<input type="file" id="plik" accept=".json,application/json" hidden></label>${a.length ? prz('usun-wszystko', 'Usuń całą historię') : ''}</div><p id="kopia"></p>
${grupy.slice(0, ile).map(g => { const x = g.r[0]; return `<h3>${x.rodzaj === 'cwiczenie' ? 'Ćwiczenia' : `${RODZAJE[x.rodzaj]} <small>${dataPL(g.r.at(-1))}</small>`}</h3>` + g.r.map(r => `<button class="wpis" data-a="analiza-z" data-id="${esc(r.id)}"><span>${dataPL(r)}</span><span>${krotko(r)}</span><span>${r.boczne ? `${zZnakiem(porownaj(r.wynik.w, r.boczne).imp)} IMP` : zZnakiem(r.wynik.w)}</span><small>${r.analiza ? (n => n ? `${n} ${odmiana(n, 'uwaga', 'uwagi', 'uwag')}` : 'bez uwag')(r.analiza.karty.length + r.analiza.licytacja.length) : bledne.has(r.id) ? '' : 'liczę…'}</small></button>`).join(''); }).join('')}${grupy.length > ile ? `<div class="rzad">${prz('wiecej', 'Starsze')}</div>` : ''}`);
  },
  async analiza(id = T.rec) {
    const nr = ++stanOkien.nr, r = await B.wez(id); if (!r || nr !== stanOkien.nr) return; const a = r.analiza, l = G.stanLicytacji(r.o, r.dealer), d = `data-id="${esc(id)}"`;
    let h = `<h2>Analiza: ${krotko(r)}</h2>${opisBocznych(r, d)}`;
    if (!a) h += bledne.has(id) ? '<p>Tego rozdania nie udało się policzyć.</p>' : '<p>Liczę… Zwykle kilkanaście sekund. Możesz grać dalej, analiza będzie w historii.</p>';
    else {
      h += '<h3>Licytacja</h3>' + (a.licytacja.length ? a.licytacja.map(x => `<p>${x.i ? `Po „${r.o.slice(0, x.i).map(odz).join(' ')}” dałeś` : 'Otworzyłeś:'} <b>${odz(x.moja)}</b>. System: <b>${odz(x.sys)}</b> (${poPolsku(x.sysZnaczy)}).${regula(x.sysRegula)}<br>${x.ocena === 'possible' ? `${odz(x.moja)} też pasuje do ręki, ale system woli ${odz(x.sys)}.` : x.ocena === 'planned' ? `${odz(x.moja)} to w systemie pytanie, dobre tylko z planem na dalszą licytację.` : x.ocena === 'unfit' ? `${odz(x.moja)} znaczy: ${poPolsku(x.znaczy)}. ${x.braki.map(brak).join('; ') || 'Ręka nie pasuje'}.` : `${odz(x.moja)} nic tu w systemie nie znaczy, partner może nie zrozumieć.`}</p>`).join('') : `<p>${a.odzywek ? 'Wszystkie odzywki zgodne z systemem.' : 'Nie było twojej odzywki.'}</p>`);
      if (!l.pas) h += `<h3>${G.strona(l.rozgrywajacy) ? 'Obrona' : 'Rozgrywka'}</h3><p>${a.decyzji} ${odmiana(a.decyzji, 'decyzja', 'decyzje', 'decyzji')}, łączna strata ${liczba(a.strata)} lewy (bez podglądania cudzych rąk).${r.samOd !== null ? ' Końcówkę dogrywał bot, tu pominięta.' : ''}</p>` + (a.karty.length ? a.karty.map(x => `<button class="wpis" data-a="pokaz" ${d} data-n="${x.i}"><span>lewa ${(x.i >> 2) + 1}</span><span>${karta(U.zKodu(x.k))}, lepiej ${karta(U.zKodu(x.lepsza))}</span><span>−${liczba(x.sr)}</span><small>pokaż</small></button>`).join('') : '<p>Bez wyraźnych błędów.</p>');
      const b = [0, 1].map(s => U.najlepszy(a.tabela, s, r.zal[s]));
      h += `<h3>Ile lew w otwarte karty</h3><table class="lewy"><tr><th></th>${[0, 1, 2, 3, 4].map(m => `<th>${m === 4 ? 'BA' : kolor(m)}</th>`).join('')}</tr>${[0, 2, 1, 3].map(p => `<tr><th>${KTO[p]}</th>${a.tabela[p].map(t => `<td>${t}</td>`).join('')}</tr>`).join('')}</table><p>Najlepszy kontrakt: ${b.map((x, s) => `${s ? 'oni' : 'wy'} ${x ? `<b>${odz(x.w + G.KOLORY[x.m])} ${KTO[x.p]}</b> (${x.z})` : 'żaden'}`).join(', ')}.</p>`;
    }
    h += `<div class="rzad">${a ? prz('omow', 'Omów z Claude’em', 0, d) + prz('kopiuj', 'Kopiuj opis', 0, d) : ''}${l.pas ? '' : prz('pokaz', 'Przejrzyj grę', 0, d + ' data-n="0"')}${prz('od-nowa', 'Zagraj jeszcze raz', 0, d)}${prz('historia', 'Historia')}${prz('usun', 'Usuń z historii', 0, d)}</div><p id="kopia"></p>`;
    okno('analiza', h, { id });
  },
  github() {
    const u = T.ust.repo; okno('github', `<h2>Kopia na GitHubie</h2><p>Nieobowiązkowe. Rozdania trafiają do twojego prywatnego repo: kopia, ta sama historia na kilku urządzeniach i materiał dla Claude’a do analizy wielu gier.</p>
${u ? `<p>Repo: <b>${esc(u.repo)}</b>. ${esc(synchroInfo)}</p><div class="rzad lewo">${prz('gh-teraz', 'Wyślij teraz')}${prz('gh-odlacz', 'Odłącz')}</div>` : `<ol><li>Załóż na GitHubie prywatne repo, np. <b>brydz-historia</b>.</li><li>Na GitHubie: Settings, Developer settings, Fine-grained tokens. Dostęp tylko do tego repo, uprawnienie Contents: Read and write.</li><li>Wpisz repo i token tutaj. Token zostaje w tej przeglądarce.</li></ol>
<label>Repo (właściciel/nazwa): <input id="gh-repo" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="nazwa/brydz-historia"></label><label>Token: <input id="gh-token" type="password" autocomplete="off"></label><div class="rzad lewo">${prz('gh-polacz', 'Połącz')}</div><p id="gh-info"></p>`}`);
  },
};

// --- Claude ---
async function tresc(id) {
  const r = await B.wez(id), zn = await Promise.all(r.o.map((o, i) => o === 'P' ? null : znaczenie(r.system, r.o.slice(0, i + 1), KTO[r.dealer], U.zalTekst(r.zal)).then(w => w && w.wiedza)));
  return U.prosba(U.opisRozdania(r, { odzywki: zn }));
}
const repa = () => [U.REPO, ...(T.ust.repo ? [T.ust.repo.repo] : [])];
function otworz(dajTekst) { // karta otwarta od razu przy dotknięciu, adres po policzeniu: inaczej przeglądarka by ją zablokowała
  const k = window.open('about:blank', '_blank'), p = $('kopia');
  dajTekst().then(t => { const u = U.link(t, repa()); if (k) { k.opener = null; k.location.href = u; } else if (p) p.innerHTML = `<a href="${esc(u)}" target="_blank" rel="noopener">Otwórz Claude’a</a>`; }).catch(e => { if (k) k.close(); if (p) p.textContent = 'Nie udało się: ' + e.message; });
}
async function historiaDlaClaude() {
  const a = await B.wszystkie(), zle = a.filter(r => r.analiza && r.rodzaj !== 'cwiczenie').flatMap(r => r.analiza.licytacja.map(x => `${r.o.slice(0, x.i).join(' ') || '-'}: ja ${x.moja}, system ${x.sys}`)).slice(-15);
  return `Uzyj skilla brydz-tutor i powiedz, co powtarza sie w moich bledach i co cwiczyc najpierw.\n\n${U.opisStatystyki(U.statystyka(a))}${zle.length ? `\nOstatnie odzywki inne niz system (licytacja przede mna: moja odzywka):\n${zle.join('\n')}` : ''}${T.ust.repo ? `\n\nPelna historia: repo ${T.ust.repo.repo}, katalog rozdania/.` : ''}`;
}
async function kopiuj(t) { try { await navigator.clipboard.writeText(t); return true; } catch { const p = document.createElement('textarea'); p.value = t; document.body.append(p); p.select(); const ok = document.execCommand('copy'); p.remove(); return ok; } }

let pomocTekst = null; const pytanie = () => ($('pytanie') ? $('pytanie').value.trim() : '') || '(dopisze w rozmowie)';
const zBazy = f => d => B.wez(d.id).then(r => r && f(r, d));
const A = {
  ...okna, analiza: () => okna.analiza(), 'analiza-z': d => okna.analiza(d.id), wiecej() { T.ileGrup = (T.ileGrup || 12) + 20; okna.historia(); }, zamknij() { if (zMenu && $('okno').dataset.co !== 'menu') return okna.menu(true); if (doSpisu()) return; zMenu = false; zamknijOkno(); rysuj(); }, wznow() { zMenu = false; zamknijOkno(); rysuj(); },
  motyw() { zmienMotyw(); rysuj(); },
  'pomoc-claude'() { if (!pomocTekst) return; const u = U.link(pomocTekst.claude + pytanie(), repa()); window.open(u, '_blank', 'noopener'); },
  'pomoc-gemini'() { if (!pomocTekst) return; const t = pomocTekst.gemini + pytanie(), k = navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject(); window.open('https://gemini.google.com/app', '_blank', 'noopener'); k.then(() => { $('kopia').textContent = 'Skopiowane: wklej w Gemini (Ctrl+V).'; }, () => kopiuj(t).then(ok => { $('kopia').textContent = ok ? 'Skopiowane: wklej w Gemini (Ctrl+V).' : 'Nie udało się skopiować.'; })); },
  podpowiedz, cofnij, nastepne, wroc: wrocDoGry, ponow: dalej, dalej() { pauza = false; dalej(); },
  powtorz() { B.wez(T.rec).then(r => r && cwicz(r, [], [])); }, 'od-nowa': zBazy(r => cwicz(r, [], [])),
  sam() { T.samOd = T.zagrania.length; sam = true; pauza = false; dalej(); },
  graj(d) { nowaGra(d.r); poczatek(); zMenu = false; zamknijOkno(); czysc(); dalej(); grajBoczne(); },
  stol: zBazy((r, d) => { const b = r.boczne; przeglad({ ...r, o: b.o, z: b.stoly[+d.s].z, samOd: null, analiza: null }, 0); P.stol = +d.s + 1; rysuj(); }),
  pokaz: zBazy((r, d) => przeglad(r, +d.n)), 'p-1': () => przejdz(P.n - 1), 'p+1': () => przejdz(P.n + 1), 'p-lewa': () => przejdz(P.n % 4 ? P.n - P.n % 4 : P.n - 4), 'p+lewa': () => przejdz(P.n - P.n % 4 + 4),
  'p-blad': () => { const k = P.r.analiza.karty.find(k => k.i > P.n); if (k) przejdz(k.i); }, wyjdz: wyjdzZPrzegladu, 'zagraj-stad': () => cwicz(P.r, P.r.o, P.z.slice(0, P.n)),
  omow: d => otworz(() => tresc(d.id)), 'omow-historie': () => otworz(historiaDlaClaude),
  kopiuj: d => tresc(d.id).then(kopiuj).then(ok => { if ($('kopia')) $('kopia').textContent = ok ? 'Skopiowane. Wklej w rozmowie z Claude’em.' : 'Nie udało się skopiować.'; }),
  async 'do-pliku'() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([await B.doPliku()], { type: 'application/json' })); a.download = `czwarty-${stempel().slice(0, 8)}.json`; a.click(); },
  async 'gh-polacz'() {
    const u = { repo: $('gh-repo').value.trim().replace(/^https:\/\/github\.com\//, '').replace(/(\.git)?\/?$/, ''), token: $('gh-token').value.trim() }; $('gh-info').textContent = 'Sprawdzam…';
    try { if (!/^[\w.-]+\/[\w.-]+$/.test(u.repo) || !u.token) throw new Error('podaj repo jako właściciel/nazwa oraz token'); u.repo = await B.sprawdzRepo(u); T.ust.repo = u; zapamietaj(); await synchro(); } catch (e) { if ($('gh-info')) $('gh-info').textContent = `Nie udało się: ${e.message}.`; }
  },
  usun: zBazy(r => okno('usun', `<h2>Usunąć z historii?</h2><p>${dataPL(r)}: ${krotko(r)}. Na pewno? Tego nie da się cofnąć${T.ust.repo ? ' (zniknie też z kopii na GitHubie)' : ''}.</p><div class="rzad lewo">${prz('usun-tak', 'Tak, usuń', 0, `data-id="${esc(r.id)}"`)}${prz('analiza-z', 'Nie', 0, `data-id="${esc(r.id)}"`)}</div>`)),
  async 'usun-tak'(d) { await B.wyrzuc(d.id); synchro(true); okna.historia(); },
  async 'usun-wszystko'() { const n = (await B.wszystkie()).length; okno('usun', `<h2>Usunąć całą historię?</h2><p>Rozdań: ${n}. Na pewno? Tego nie da się cofnąć${T.ust.repo ? ' (znikną też z kopii na GitHubie)' : ''}. Bieżąca gra i jej zapis zostają.</p><div class="rzad lewo">${prz('usun-wszystko-tak', 'Tak, usuń wszystko')}${prz('historia', 'Nie')}</div>`); },
  async 'usun-wszystko-tak'() { await B.wyrzuc(...(await B.wszystkie()).map(r => r.id)); synchro(true); okna.historia(); },
  'gh-teraz': () => synchro(), 'gh-odlacz'() { delete T.ust.repo; synchroInfo = ''; zapamietaj(); okna.github(); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.a) { if ($('okno').hidden) zMenu = false; return A[d.a](d); }
  if (d.o !== undefined) { objasnij(+d.o).then(() => { if ($('okno').dataset.co === 'licytacja') okna.licytacja(); }); return; }
  if (P) return;
  if (d.poziom) { poziom = poziom === +d.poziom ? null : +d.poziom; return rysuj(); }
  if (d.b) { poziom = null; const l = L(); if (l.koniec || l.tura !== 2 || mysli || !G.wolno(T.odzywki, T.dealer, d.b)) return; T.odzywki.push(d.b); info = ''; wybrana = -1; return dalej(); }
  if (d.k) { const l = L(); if (!l.koniec || l.pas || mysli || sam) return; const s = S(), [c, r] = d.k.split(',').map(Number), k = { s: c, r }, p = KTO.indexOf(b.closest('section').id); if (s.koniec || p !== s.tura || !moj(p, l) || !G.dozwolone(s.zostalo[p], s.lewa).some(x => G.taSama(x, k))) return; dodaj(k); dalej(); }
});
document.addEventListener('change', async e => {
  if (e.target.id === 'ms') { T.ust.ms = +e.target.value; zapamietaj(); }
  if (e.target.id === 'system') { T.ust.system = e.target.value; zapamietaj(); }
  if (e.target.dataset.pref) { ustawPref(e.target.dataset.pref, e.target.value); dwaKolory(); poziom = null; ustawFigury(figury()); }
  if (e.target.id === 'plik' && e.target.files[0]) { let t; try { t = `Nowych rozdań: ${await B.zPliku(await e.target.files[0].text())}.`; analizujKolejke(); } catch (x) { t = `Nie udało się wczytać: ${x.message}.`; } await okna.historia(); if ($('kopia')) $('kopia').textContent = t; }
});

let zMenu = false; poWstecz((co, doMenu) => { if (doMenu) okna.menu(true); else { zMenu = false; rysuj(); } }); let poziom = null; // wstecz z podstrony Menu: z powrotem do Menu
wczytaj(); sam = T.samOd !== null && !T.rec;
window.czwarty = { stan: () => T, przeglad: () => P && { n: P.n, id: P.r.id }, baza: B, ziarno(z) { if (T.cw) wrocDoGry(); if (T.rec) poczatek(z); else Object.assign(T, { ziarno: z, odzywki: [], zagrania: [], samOd: null }); zamknijOkno(); czysc(); dalej(); grajBoczne(); }, spokoj: () => !pracuje && !graBoczne && !synchroTrwa }; // do testów
dalej(); wejscie(); okna.menu(true); setTimeout(() => { analizujKolejke(); grajBoczne(); }, 3000);

bezInternetu(location.pathname.includes('/czwarty/') ? 'czwarty' : 'brydz', PLIKI_WATKOW);
