// Wspólny stół: przebieg, ekran, zapis, cofanie, bot w tle. Gra dostarcza same zasady.
//
// Gra (domyślny eksport pliku gry/<id>.js), wszystko na zwykłych danych (JSON), bez dostępu do ekranu:
//   id, nazwa, krotko, plik (zasady z katalogu gry/), wersja (co z tego jest w aplikacji)
//   opcje: [{ id, nazwa, lista: [[wartość, 'opis'], ...], dom }]   domyślna: dom albo pierwsza; testOpcje(o) -> czy test/gry.mjs ma grać to połączenie opcji (pomija bezsensowne)
//     wartość może mieć opis: [wartość, 'nazwa', 'opis' albo o => 'opis']: pokazuje się pod wybraną; gdy: o => bool: opcja ma sens tylko przy innych wybranych; sekcja: 'Dodatki': dwie wartości jako pole do zaznaczenia (druga = zaznaczone); cicho: 'przedrostek': w opisie ustawień pomijana, gdy pierwsza z listy
//   scenariusze: [{ nazwa, opis, o }]                           gotowe zestawy opcji (reszta domyślna): w Menu przełącznik Scenariusze / Własne opcje; przewodnik: nagłówek w zasadach, do którego prowadzi przycisk
//   mecz(o, los) -> m                                           stan całej gry; pola wspólne: n (graczy), nr (rozdanie od 0), punkty[], historia[]
//   rozdaj(m, los) -> s                                         stan rozdania; pola wspólne: tura, koniec, pauza (rośnie, gdy warto się zatrzymać, np. po lewie)
//   ruchy(s) -> [ruch]                                          ruch: liczba (karta), tekst (przycisk) albo obiekt z tokenami
//   graj(s, ruch)                                               zmienia s
//   wynik(s) -> { punkty: [], opis }                            po końcu rozdania
//   zamknij(m, s)                                               dopisuje rozdanie do meczu (domyślnie: suma punktów)
//   koniecMeczu(m) -> null | { wygrana: true|false|null, tekst } null = remis
//   losuj(s, kto, los) -> s'                                    kopia s z ukrytymi kartami wylosowanymi z punktu widzenia gracza
//   steruje(s, p) -> gracz decydujący za miejsce p              (dziadek); domyślnie p
//   szybki(s, L, los), kandydaci(s, L), ocena(s), horyzont, miesza(s), automat(s, los)   dla bota (bot.js); automat: ruch miejsca, które gra według reguł
//   bot: ta sama gra z krótszą listą ruchów dla bota i podpowiedzi (Seven Waters)
//   bezSlabszego: true                                         „słabszy przeciwnik” nie zmienia rady tej gry (pomyłki nic nie dają albo gra ma własny wybór siły)
//   automatWTle: automat liczy się w wątku bota (ciężki, np. przebudowa stołu), a ekran pokazuje, że bot myśli
//   sciaga(s) -> 'html'                                       okno „?”: tabelka na samej górze; tytulOpcje: true: w pasku tytułu nazwa scenariusza albo opcje
//   wyjasnij(s, ja) -> ['html', ...]                          okno „?”: co znaczy to, co teraz na ekranie (zadania, przyciski, pojęcia)
//   uklady(s) -> [[nazwa, przykład, uwaga], ...]             okno „?”: ściąga układów na górze (wspolne/uklady.js; przykład np. '7♥ 7♣', figury J Q K A)
//   zaznacz(s, karty) -> ruch | null                            zamiast tokenów: gracz zaznacza dowolne karty z ręki, gra składa z nich ruch (null: nie da się)
//   zaznaczalne(s) -> [karta], pola(s) -> bool                 do zaznacz: co wolno zaznaczyć, gdy nie tylko rękę (Dibble: joker i karty stołu); pola: w tej fazie jednak tokeny (dotyka się pól)
//   kolejno: true                                         tokeny ruchu dotyka się po kolei (skąd, dokąd: te same dwa pola w odwrotnej kolejności to inny ruch)
//   bezTy: true                                             solo: bez nagłówka „Ty” nad ręką; widok().pytanie === false: bez zdania nad przyciskami
//   dlaczego(s, ruch) -> 'html'                               do rady (G.rada): uzasadnienie podpowiedzi, pełne zdania
//   martwe(s) -> 'html' | null                                 zamiast podpowiedzi, gdy na pewno nie da się już wygrać (solver, szybko); tekst zaczyna się od „Najlepiej”
//   sam(s): ruch gracza jest wymuszony i oczywisty (jedyny), gra go aplikacja
//   naraz(s): ruchy w tej kolejce są jednoczesne (GOPS): bot nie rozwija drzewa dla innych graczy, gra za nich szybki()
//   widok(s, ja, U, m) -> { info: [], gracze: { p: { nazwa, rola, info, karty } }, srodek, reka, pytanie }
//   zdarzenia(s, r, przed) -> ['html', ...]                    dodatkowe wpisy do dziennika po ruchu r (s już po ruchu, przed = s.ost sprzed ruchu)
//   etykieta(s, r), tokeny(s, r) -> ['k37', ...], kolumny(s), opis(s, r) -> tekst do dziennika, zapisHTML(m)
//   opis '' = ruch bez wpisu (całość podają zdarzenia), null = wpis domyślny; w grach „naraz” wybory po odkryciu muszą być w zdarzenia
//   cichy(s, r) -> ruch gracza, który nie czyści dziennika (samo zaznaczenie karty); tak samo działa ruch wymuszony (sam)
//   jawny(s, r, p) -> czy cudzy ruch wolno opisać etykietą (domyślnie: tekst tak, karta i obiekt, gdy ich karty widać na ekranie; naraz: nigdy)
//   wraca: true                                                zagrane karty wracają do ręki (budowa talii): test nie uznaje ich nazw w przebiegu za zdradę
//   s.ost.bierze -1: remis, lewa dla obu
//   poLewie(s, ja, kon) -> html: dopisek do „lewę bierze” w dzienniku i do lewy w przebiegu (np. dobranie z talonu); s po lewie, kon = koniec rozdania (wolno pokazać wszystko)
// Dziennik: każdy ruch bota (opis, etykieta albo „ruch zakryty”) i „lewę bierze”, do twojego następnego ruchu. Gdy s.pauza wzrosła od twojego ruchu,
// stół staje (Dalej / Cofnij), także gdy teraz twoja kolej: nic, co zrobił bot, nie znika bez obejrzenia.
// Moce kart: wspolne/znaki.js (znak pod kartą, opis po dotknięciu, legenda w „?”); na stole: U.moc(karta), przy nazwie koloru: U.mocKol(kolor) w elemencie .nagl albo .zad
import { tabelaUkladow } from './uklady.js'; import { legenda, moc, mocHTML } from './znaki.js'; import { klimatHTML, opisKlimatu, legendaKlimatu } from './klimat.js';
import { $, bezInternetu, doSpisu, dopasuj, wejscie, dwaKolory, esc, figury, naglowek, okno, pilnujRozmiaru, poWstecz, pref, namysl, prefHTML, prz, slabszy, stempel, ustawPref, naPoprzednia, zamknijOkno, zmienMotyw, znaczniki, pokrewne } from './ekran.js';
import * as SAM from './samouczek.js'; import { polaczenie, synchro } from './synchro.js'; import * as H from './historia.js';
import { los, noweZiarno } from './los.js'; import { POMYLKI, klucz, kopia, kto, mysl, pewnosc } from './bot.js'; import * as C from './karty.js';

export const MIEJSCA = { 1: [], 2: ['N'], 3: ['W', 'E'], 4: ['W', 'N', 'E'], 5: ['W', 'N', 'N2', 'E'] };
export const NAZWY = { 1: ['Ty'], 2: ['Ty', 'Bot'], 3: ['Ty', 'Lewy', 'Prawy'], 4: ['Ty', 'Lewy', 'Górny', 'Prawy'], 5: ['Ty', 'Lewy', 'Górny 1', 'Górny 2', 'Prawy'] };
export const nazwy = (G, m) => G.nazwy ? G.nazwy(m) : NAZWY[m.n];
export const domyslne = G => Object.fromEntries((G.opcje || []).map(o => [o.id, o.dom !== undefined ? o.dom : o.lista[0][0]])); // o.dom: domyślna, gdy nie pierwsza na liście
export function nowyMecz(G, o, ziarno) { const l = los(ziarno), m = G.mecz ? G.mecz(o, l) : { n: 2 }; return { nr: 0, punkty: Array(m.n).fill(0), historia: [], o, ...m }; }
// kolejna gra: zaczyna następny gracz (m.start), nie znowu losowy; zmien = false: poprzednia gra nie była grana, zaczyna ten sam. Gra, która sama ustala start (koop: ty), zostaje przy swoim
export function kolejnyMecz(G, o, poprz, zmien, ziarno = noweZiarno) { let m = nowyMecz(G, o, ziarno()); if (!poprz || typeof poprz.start !== 'number' || poprz.n !== m.n) return m; const chce = (poprz.start + (zmien ? 1 : 0)) % m.n; for (let i = 0; i < 100 && typeof m.start === 'number' && m.start !== chce; i++) m = nowyMecz(G, o, ziarno()); return m; }
export function zamknij(G, m, s) { const w = G.wynik(s); m.historia.push(w.punkty); w.punkty.forEach((x, i) => { m.punkty[i] += x; }); if (G.zamknij) G.zamknij(m, s, w); m.nr++; return w; }
export function odtworz(G, m, ziarno, ruchy) { const s = G.rozdaj(m, los(ziarno)); for (const r of ruchy) G.graj(s, r); return s; }
export const tokeny = (G, s, r) => typeof r === 'number' ? ['k' + r] : typeof r === 'string' ? null : G.tokeny(s, r);
export const etykieta = (G, s, r) => G.etykieta ? G.etykieta(s, r) : String(r);

// --- obraz stanu jako tekst: bez dostępu do ekranu, żeby test mógł sprawdzić, czy nie widać cudzych kart ---
// ruchy podzielone na klikane w karty i pola (tokeny) oraz na przyciski; zaznaczone: dotknięte dotąd tokeny
export function podziel(G, s, L, zazn) {
  if (G.zaznacz && !(G.pola && G.pola(s))) { // gry, w których zaznacza się dowolne karty z ręki (wspinaczkowe): ruch składa G.zaznacz z zaznaczonych kart
    const przyciski = L.filter(r => typeof r === 'string'), m = zazn.length ? G.zaznacz(s, zazn.map(t => +t.slice(1))) : null; return { przyciski, pasuje: [], mozna: new Set(L.some(r => typeof r !== 'string') ? (G.zaznaczalne ? G.zaznaczalne(s) : s.rece[s.tura]).map(k => 'k' + k) : []), gotowy: m ? { r: m } : null }; }
  const zTokenem = [], przyciski = []; for (const r of L) { const t = tokeny(G, s, r); t ? zTokenem.push({ r, t }) : przyciski.push(r); }
  const zawiera = G.kolejno ? t => zazn.every((x, i) => t[i] === x) ? t.slice(zazn.length) : null : t => { const a = t.slice(); for (const z of zazn) { const i = a.indexOf(z); if (i < 0) return null; a.splice(i, 1); } return a; };
  const pasuje = zTokenem.map(x => ({ ...x, reszta: zawiera(x.t) })).filter(x => x.reszta), mozna = new Set(pasuje.flatMap(x => G.kolejno ? x.reszta.slice(0, 1) : x.reszta)), gotowy = pasuje.find(x => !x.reszta.length);
  return { przyciski, pasuje, mozna, gotowy };
}
export function pomoce({ mozna = new Set(), zazn = [], podp = null, gram = false, imiona = null, moc: zn = null, zk = () => '' } = {}) {
  const cel = (t, h, kl = '') => { const z = zazn.includes(t), moze = gram && (mozna.has(t) || z), q = podp && podp.get(t); return `<button class="cel ${kl}${z ? ' zazn' : ''}${gram && !moze && mozna.size ? ' nie' : ''}${q && q.naj ? ' naj' : ''}" data-t="${t}" ${moze ? '' : 'aria-disabled="true"'}>${h}${zn && /^k\d+$/.test(t) ? zn(+t.slice(1), false) : ''}${q ? `<small>${q.tekst}</small>` : ''}</button>`; };
  const k = (x, kl = '') => cel('k' + x, C.S(x) === 4 ? '★' : C.ranga(C.R(x)), `karta k${C.S(x) === 4 ? 3 : C.S(x)} ${kl}`), kz = (x, kl = '') => cel('k' + x, C.S(x) === 4 ? '★' : C.ranga(C.R(x)) + C.ZNAK[C.S(x)], `karta k${C.S(x) === 4 ? 3 : C.S(x)} ${kl}`);
  const KOL = [3, 2, 0, 1, 4];
  // ręka: karty w kolorach; grupa(k) przenosi kartę do innego koloru (walety jako atu), klik: karty do dotykania
  const reka = (t, { klik = true, grupa = C.S, sila = C.R, kolejnosc = KOL } = {}) => '<div class="karty">' + kolejnosc.map(c => { const g = t.filter(x => grupa(x) === c).sort((a, b) => sila(b) - sila(a)); if (!g.length) return ''; return `<div class="kolor">${c < 4 ? `<b class="k${c}">${C.ZNAK[c]}</b>` : ''}${g.map(x => klik ? (C.S(x) === c || C.S(x) === 4 ? k(x) : kz(x)) : `<span class="k${C.S(x) === 4 ? 3 : C.S(x)}">${C.S(x) === 4 ? '★' : C.ranga(C.R(x)) + (C.S(x) === c ? '' : C.ZNAK[C.S(x)])}</span>`).join('')}</div>`; }).join('') + '</div>';
  // karty w rzędzie, każda ze znakiem koloru
  const rzad = (t, kl = '') => `<div class="karty">${t.map(x => kz(x, kl)).join('')}</div>`;
  const lewa = (n, t, { bierze = -1, tura = -1, miejsca = null } = {}) => { const M = miejsca || ({ 2: 'sn', 3: 'swe', 4: 'swne' }[n] || ''); if (!M) return `<div class="lewa lista">${Array.from({ length: n }, (_, p) => { const x = t.find(y => y.p === p); return `<span class="${bierze === p ? 'bierze' : ''}"><small>${imiona?.[p] ?? NAZWY[n][p]}</small><br>${x ? C.karta(x.k) : tura === p ? '?' : '·'}</span>`; }).join('')}</div>`; return `<div class="lewa${n === 2 ? ' dwie' : ''}">${[...M].map((g, p) => { const x = t.find(y => y.p === p); return `<span class="${bierze === p ? 'bierze' : ''}" style="grid-area:${g}">${x ? C.karta(x.k) : tura === p ? '?' : ''}</span>`; }).join('')}</div>`; };
  // ręka odkryta po rozdaniu, jako tekst
  const tekst = (t, o = {}) => reka(t, { ...o, klik: false });
  return { cel, zk, moc: k => zn ? zn(k, true) : '', mocKol: c => zn ? zn(c * 16 + 5, true).replace(' data-k', ' data-kol="1" data-k') : '', zazn, k, kz, reka, rzad, lewa, tekst, karta: C.karta, karty: C.karty, kolor: C.kolor };
}
// --- przebieg bieżącego rozdania jako tekst (pytanie do Claude'a i Gemini), z punktu widzenia gracza ja ---
// W trakcie rozdania: własne ruchy, cudze tylko jawne: karta z pełnej lewy, ruch z G.opis (ten i tak idzie do dziennika) albo G.jawny(s, r, p).
// Niepełnej lewy nie ma (jest na ekranie). Po końcu rozdania: wszystkie ruchy i ręce z początku (s.rozdane).
const tekstHTML = h => String(h).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
export function przebieg(G, m, ziarno, ruchy, ja = 0) { const x = przebiegW(G, m, ziarno, ruchy, ja); return x ? x.gora + x.w.map(caly).join('\n') : ''; }
// to samo w częściach: { gora, w: [wpis] }, wpis = [tekst albo [tekst, numer ruchu]]; numer (gdy klik) mają własne ruchy, przy których był wybór
const caly = l => l.map(x => Array.isArray(x) ? x[0] : x).join('');
export function przebiegW(G, m, ziarno, ruchy, ja = 0, klik = false) {
  const nry = new Map(), wLewie = [], lewaW = t => t.flatMap((x, j) => { const e = `${imie(x.p)} ${tekstHTML(C.karta(x.k))}`, i = nry.get(x.p + '|' + x.k); return [...(j ? [', '] : []), i === undefined ? e : [e, i]]; });
  const f = odtworz(G, m, ziarno, ruchy), kon = !!f.koniec, s = G.rozdaj(m, los(ziarno)), karty = x => Array.isArray(x) && x.length && x.every(k => typeof k === 'number'), start = Array.isArray(s.rece) ? s.rece.map(x => karty(x) ? x.slice() : null) : [], N = nazwy(G, m), imie = p => N[p] || (s.dz ? 'dziadek' : 'gracz ' + p), w = []; let nr = 0, zakryte = 0;
  const domknij = () => { if (zakryte) w.push([`(${zakryte === 1 ? 'ruch niejawny' : zakryte + ' ruchy niejawne'})`]); zakryte = 0; };
  for (const [i, r] of ruchy.entries()) {
    const p = s.tura, moj = (G.steruje ? G.steruje(s, p) : p) === ja, przed = s.ost, naraz = !!(G.naraz && G.naraz(s)), o = G.opis && (kon || moj || !naraz) ? G.opis(s, r) : '', e = typeof r === 'number' ? C.karta(r) : etykieta(G, s, r);
    const nrR = klik && moj && G.ruchy(s).length > 1 ? i : undefined; if (typeof r === 'number') { if (nrR === undefined) nry.delete(p + '|' + r); else nry.set(p + '|' + r, nrR); }
    const r0 = reka(s, ja); G.graj(s, r); const dr = doReki(r0, s, ja);
    const ma = l => Array.isArray(l) && l.some(x => x && x.k === r), lewa = typeof r !== 'number' ? '' : s.ost && s.ost !== przed && Array.isArray(s.lewa) && !s.lewa.length && ma(s.ost.lewa) ? 'koniec' : ma(s.lewa) ? 'w' : ''; // rdzeń gier lewowych (lewy.js)
    if (lewa === 'koniec') { domknij(); w.push([`Lewa ${++nr}: `, ...lewaW(s.ost.lewa), `; ${s.ost.bierze < 0 ? 'remis, lewa dla obu' : `bierze ${imie(s.ost.bierze)}`}${G.poLewie ? (d => d ? '; ' + tekstHTML(d) : '')(G.poLewie(s, ja, kon)) : ''}`]); if (dr && !caly(w.at(-1)).includes(tekstHTML(dr).slice(8))) w.push([`${imie(ja)}: ${tekstHTML(dr)}`]); continue; }
    if (lewa === 'w') { if (nrR !== undefined) wLewie.push([w.length, [`${imie(p)}: `, [tekstHTML(e), nrR]]]); continue; }
    if (kon || moj || o || (!naraz && G.jawny && G.jawny(s, r, p))) { domknij(); const x = tekstHTML(o || e); w.push([`${imie(p)}: `, nrR === undefined ? x : [x, nrR]]); } else zakryte++;
    if (dr) { domknij(); w.push([`${imie(ja)}: ${tekstHTML(dr)}`]); }
  }
  domknij();
  if (kon && s.lewa && s.lewa.length) w.push(['Niepełna lewa: ', ...lewaW(s.lewa)]);
  if (klik) { const sa = new Set(w.flat().filter(Array.isArray).map(x => x[1])); for (const [gdzie, l] of wLewie.reverse()) if (!sa.has(l[1][1])) w.splice(gdzie, 0, l); } // karty z lew, które nie skończyły się zwykłym wzięciem: osobny wpis, żeby każdy ruch dał się kliknąć
  if (!w.length) return null;
  const R = Array.isArray(f.rozdane) && f.rozdane.some(karty) ? f.rozdane : start, rece = kon && R.some(karty) ? `Ręce na początku:\n${R.map((x, p) => karty(x) ? `${imie(p)}: ${tekstHTML(C.karty(C.sortuj(x)))}` : '').filter(Boolean).join('\n')}\n` : '';
  if (kon) { const o = G.wynik(f).opis; if (o) w.push([`Wynik: ${tekstHTML(String(o).replace(/<br>/g, '; '))}`]); }
  return { gora: `${rece}Przebieg rozdania${kon ? '' : ' dotąd (cudze ruchy tylko jawne)'}:\n`, w };
}
// wpis do dziennika po ruchu r gracza p (s już po ruchu): karta w lewie, koniec lewy, opis gry; ruch bota opisany etykietą tylko wtedy,
// gdy nie zdradza kart: tekst (przycisk) albo karty z ruchu widać teraz na ekranie gracza ja; inaczej „ruch zakryty”. '@' na początku = imię gracza.
// pre: etykieta i znaczniki ruchu policzone przed ruchem (przedRuchem), bo po nim faza gry może być inna
export const przedRuchem = (G, s, r) => { const naraz = !!(G.naraz && G.naraz(s)); try { return { e: typeof r === 'number' ? C.karta(r) : etykieta(G, s, r), t: tokeny(G, s, r) || [], naraz }; } catch { return { e: 'ruch', t: [], naraz }; } };
function wpisR(G, s, m, r, p, przed, o, moj, pre, ja = 0) {
  const N = nazwy(G, m), ma = l => Array.isArray(l) && l.some(x => x && x.k === r), w = [];
  if (typeof r === 'number' && s.ost && s.ost !== przed && Array.isArray(s.lewa) && !s.lewa.length && ma(s.ost.lewa)) { if (!moj || o) w.push('@' + C.karta(r) + (o ? ', ' + o : '')); w.push(`${s.ost.bierze < 0 ? 'remis, lewa dla obu' : `lewę bierze ${N[s.ost.bierze] || 'gracz ' + s.ost.bierze}`}${G.poLewie ? (d => d ? '; ' + d : '')(G.poLewie(s, ja, !!s.koniec)) : ''}`); return w; }
  if (typeof r === 'number' && ma(s.lewa)) return moj && !o ? null : ['@' + C.karta(r) + (o ? ', ' + o : '')];
  if (moj) return o ? ['@' + o] : null;
  if (pre.naraz || o === '') return null; // naraz (GOPS, Łańcuch): wybory wszystkich podaje G.zdarzenia po odkryciu; '' = ruch bez własnego wpisu
  if (o) return ['@' + o];
  if (G.jawny) return ['@' + (G.jawny(s, r, p) ? pre.e : 'ruch zakryty')]; if (typeof r === 'string') return ['@' + pre.e];
  const karty = pre.t.filter(x => /^k\d+$/.test(x)).map(x => +x.slice(1)); if (!karty.length) return ['@' + pre.e];
  let ekran = ''; try { const b = obraz(G, s, m, ja); ekran = tekstHTML(Object.values(b.gracze).join(' ') + ' ' + b.srodek); } catch { /* bez ekranu: zakryty */ }
  return ['@' + (karty.every(k => ekran.includes(tekstHTML(C.karta(k)))) ? pre.e : 'ruch zakryty')];
}
// zasady dla gracza: bez „Skąd te liczby” (symulator) i punktów „Poprawione…”, które nic nie mówią o tym, jak grać
export const dlaGracza = z => { const w = [], L = String(z).split(/\r?\n/); let pomin = false; for (const l of L) { if (/^Skąd te liczby|^Symulacja|^Sprawdzone/.test(l)) { pomin = true; continue; } if (pomin && /^\S/.test(l)) pomin = false; if (!pomin && !/^\s*\* Poprawione/.test(l)) w.push(l); } return w.join('\n').replace(/\n{3,}/g, '\n\n').trim(); };
// tabele w zasadach (co najmniej dwa wiersze pod rząd z kolumnami odsuniętymi spacjami): równa czcionka, żeby kolumny się zgadzały
export function tabelki(h) { const w = [], tab = l => /\S {3,}\S/.test(l) || /^ {10,}\S+.* {2,}\S/.test(l), L = h.split('\n'); for (let i = 0; i < L.length;) { let j = i; while (j < L.length && tab(L[j])) j++; if (j - i > 1) { w.push(`<span class="tab">${L.slice(i, j).join('\n')}</span>`); i = j; } else w.push(L[i++]); } return w.join('\n').replaceAll('</span>\n', '</span>'); }
export function obraz(G, s, m, ja, st = {}) {
  const kon = s.koniec, gram = !kon && !st.mysli && kto(G, s) === ja, L = gram ? G.ruchy(s) : [], d = podziel(G, s, L, st.zazn || []), U = { ...pomoce({ ...d, zazn: st.zazn || [], podp: st.podp, gram, moc: (k, stol) => mocHTML(G, s, k, ja, stol), zk: x => klimatHTML(G.id, x), imiona: nazwy(G, m)?.map((_, p, t) => t[(p + ja) % t.length]) }), gram, zazn: st.zazn || [] }, w = G.widok(s, ja, U, m), N = nazwy(G, m);
  const M = G.miejsca ? G.miejsca(m) : MIEJSCA[m.n], gracze = {}; for (let i = 1; i < m.n; i++) { const p = (ja + i) % m.n, x = (w.gracze && w.gracze[p]) || {}; gracze[M[i - 1]] = `<div class="kto${!kon && s.tura === p ? ' tura' : ''}">${x.nazwa || (ja ? 'gracz ' + p : N[p])}${x.rola ? ' · ' + x.rola : ''}</div>${x.info ? `<div class="opis">${x.info}</div>` : ''}${x.karty || ''}`; }
  const ty = (w.gracze && w.gracze[ja]) || {};
  return { w, d, L, gram, gora: (w.info || []).map(x => `<span>${x}</span>`).join(''), gracze, srodek: w.srodek || '', reka: `${G.bezTy ? '' : `<div class="kto${!kon && s.tura === ja ? ' tura' : ''}">${ty.nazwa || 'Ty'}${ty.rola ? ' · ' + ty.rola : ''}${ty.info ? ` · ${ty.info}` : ''}</div>`}${w.reka || ''}` };
}

// G.zdarzenia(s, r, przed) -> ['html', ...]: zdarzenia po ruchu (np. serca z lewy, ruch zimy), dopisane do dziennika po wpisie o samym ruchu (s po ruchu)
// r0: ręka gracza ja przed ruchem (reka(s, ja)); karty, które do niej przyszły, a których wpis nie nazwał: w nawiasie przy własnym dobraniu, inaczej osobny wpis „do ręki”
export function wpis(G, s, m, r, p, przed, o, moj, pre, ja = 0, r0 = null) { const w = wpisR(G, s, m, r, p, przed, o, moj, pre, ja), e = G.zdarzenia ? G.zdarzenia(s, r, przed) : null, x = e && e.length ? [...(w || []), ...e] : w, d = doReki(r0, s, ja, (x || []).join(' ')); if (!d) return x; if (moj && p === ja && x && x.length && x.at(-1).startsWith('@') && /dobr|ze stosu|z talii/.test(x.at(-1))) return [...x.slice(0, -1), `${x.at(-1)} (${d.slice(8)})`]; return [...(x || []), `${nazwy(G, m)[ja] || 'Ty'}: ${d}`]; }
// karty, które przyszły do ręki gracza ja w czasie ruchu (dobrane, wzięte, oddane przez innych): wpis „do ręki”, gdy nie nazwał ich już opis ruchu
export const reka = (s, ja) => { const r = Array.isArray(s.rece) ? s.rece[ja] : Array.isArray(s.reka) && Array.isArray(s.reka[ja]) ? s.reka[ja] : Array.isArray(s.reka) && ja === 0 ? s.reka : null; return Array.isArray(r) && r.every(k => typeof k === 'number') ? r.slice() : null; };
export function doReki(przed, s, ja, juz = '') {
  const po = reka(s, ja); if (!przed || !po) return null; const zost = przed.slice(), nowe = po.filter(k => { const i = zost.indexOf(k); if (i < 0) return true; zost.splice(i, 1); return false; });
  if (!nowe.length || nowe.every(k => tekstHTML(juz).includes(tekstHTML(C.karta(k))))) return null;
  return 'do ręki ' + (nowe.length > 8 ? `${nowe.length} kart` : C.karty(C.sortuj(nowe)));
}
// podpowiedź: jak pewny jest polecany ruch i co po nim (bot.js: pewnosc, plan)
// nazwa ruchu zrozumiała bez patrzenia na podświetlenie: do samego „Ruch” albo „Atakuję” dochodzą karty z tokenów; '' = nadal nie wiadomo, o który ruch chodzi
export function pelnaNazwa(G, s, r) { if (typeof r === 'number') return C.karta(r); const e = etykieta(G, s, r), t = tokeny(G, s, r); if (!t || /[♣♦♥♠★\d]/.test(tekstHTML(e))) return e; const k = t.filter(x => /^k\d+$/.test(x)).map(x => +x.slice(1)); return k.length ? `${e} ${C.karty(k)}` : ''; }
export function uzasadnienie(w, nazwa) {
  const { typ, inne } = pewnosc(w.oceny, w.r), n = inne.length, moj = nazwa(w.r), znane = [...new Set(inne.map(nazwa))].filter(x => x && x !== moj).slice(0, 2), reszta = n - znane.length, plan = (w.plan || []).filter((x, i, a) => x !== a[i - 1]);
  const p = { jeden: '', wyrazny: ', wyraźnie', lekko: ', trochę lepsze od reszty', jedno: ', ale wszystko jedno', prawie: `; prawie to samo: ${znane.join(', ')}${znane.length && reszta ? ' i ' : ''}${reszta ? `inne (${reszta})` : ''}` }[typ];
  return `${p}.${plan.length ? ` Potem zwykle: ${plan.join(', ')}.` : ''}`;
}
// --- wątek bota: ten sam skrypt, uruchomiony bez strony ---
function watek(G) { self.onmessage = e => { const { id, m, ziarno, ruchy, ms, auto, sl, plan } = e.data; try { if (plan) C.ustawFigury(plan); const d = odtworz(G, m, ziarno, ruchy); self.postMessage({ id, w: auto !== undefined ? { r: G.automat(d, los(auto)) } : mysl(G, d, { ms, slabszy: sl, plan: plan ? (x, r) => pelnaNazwa(G, x, r) : null }) }); } catch (x) { self.postMessage({ id, blad: x.message }); } }; }

export function stolik(G, SAMO = null) {
  if (typeof document === 'undefined') return watek(G);
  C.ustawFigury(figury()); const PAM = 'stolik-' + G.id, KOP = 'kopia-' + PAM, WYN = PAM + '-wyniki', czytaj = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } }, pisz = (k, x) => { try { localStorage.setItem(k, JSON.stringify(x)); } catch { /* bez pamięci też da się grać */ } };
  let T = null, s = null, gen = 0, poziom = null, zazn = [], podp = null, info = '', dotk = '', mysli = false, blad = '', pauza = 0, log = [], numer = 0, wynik = null;
  let W = null; const czeka = new Map();
  const bot = (ms, auto, sl = 0, plan = null) => /* plan: figury, gdy to podpowiedź i ma oddać dalszy ciąg z nazwami ruchów */ new Promise((ok, zle) => {
    if (!W) { W = new Worker(URL.createObjectURL(new Blob([$('kod').textContent], { type: 'text/javascript' }))); W.onmessage = e => { const c = czeka.get(e.data.id); czeka.delete(e.data.id); if (c) e.data.blad ? c[1](new Error(e.data.blad)) : c[0](e.data.w); }; W.onerror = e => { for (const c of czeka.values()) c[1](new Error(e.message || 'wątek nie wystartował')); czeka.clear(); W = null; }; }
    const id = ++numer; czeka.set(id, [ok, zle]); W.postMessage({ id, m: T.m, ziarno: T.ziarno, ruchy: T.ruchy, ms, auto, sl, plan });
  });
  const przerwij = () => { if (!W || !czeka.size) return; W.terminate(); W = null; czeka.clear(); }; // Cofnij w trakcie myślenia: stare liczenie nie blokuje następnego
  // Kopia do ćwiczenia (z historii, od wybranego ruchu, albo Cofnij na skończonym rozdaniu): T.kopia = { d: data meczu, nr: rozdanie albo 0 }; gra właściwa czeka w odl. Kopia jest jedna, tylko na tym urządzeniu, poza historią i wynikami.
  let odl = null; const glowna = () => odl || T, zapamietaj = () => pisz(T.kopia ? KOP : PAM, T), odlozKopie = () => { if (!odl) return; T = odl; odl = null; try { localStorage.removeItem(KOP); } catch { /* bez pamięci */ } };
  const zapisStolu = t => { const k = koniecMeczu(t); return H.zeStolu(G.id, t, k ? { d: t.zapis || stempel(), w: k.wygrana, t: k.tekst, p: t.m2.punkty } : null); };
  const zapiszMecz = () => H.zapisz(zapisStolu(glowna())).catch(x => console.warn('historia: ' + (x && x.message)));
  function nowa(o) { wybor = null; odlozKopie(); if (T && T.m && szkoda()) zapiszMecz(); const m = kolejnyMecz(G, o, T && T.m, !!(T && T.m) && (T.gotowe || szkoda())); T = { v: G.v || 1, id: H.noweId(), o, m, ziarno: noweZiarno(), ruchy: [], gotowe: false, d: T && T.m ? Date.now() : 0 }; start(); } // d: ostatni ruch gracza (0 = świeży stół), dla kopii
  function start() { czysc(); log = []; wynik = null; s = odtworz(G, T.m, T.ziarno, T.ruchy); pauza = s.pauza || 0; if (T.gotowe) wynik = G.wynik(s); }
  function czysc() { poziom = null; zazn = []; podp = null; info = ''; dotk = ''; blad = ''; mysli = false; }
  let czekaNowa = null, zMenu = false; const trwa = (t = glowna()) => !!(t.ruchy.length || t.m.nr) && !koniecMeczu(t); // rozpoczęta gra (może być tylko z ruchami botów za oknem opcji)
  const szkoda = (t = glowna()) => trwa(t) && (t.m.nr > 0 || moznaCofnac(t)); // jest co stracić: mój ruch albo skończone rozdanie
  const mecz = () => T.gotowe ? T.m2 : T.m, koniecMeczu = (t = T) => t.gotowe ? G.koniecMeczu(t.m2) : null, maMecz = t => t.m.nr > 0 || (t.gotowe && !koniecMeczu(t)); // maMecz: strona meczu ma sens, gdy jest w nim więcej niż jedno rozdanie

  async function dalej() {
    const g = ++gen; czysc();
    try {
      for (;;) {
        if (s.koniec) { if (!T.gotowe) { T.m2 = kopia(T.m); wynik = zamknij(G, T.m2, s); T.gotowe = true; const k = koniecMeczu(); if (!T.kopia) { if (k) zapiszWynik(k); zapamietaj(); zapiszMecz().then(doKopii); } } zapamietaj(); rysuj(); return; }
        zapamietaj(); rysuj(); if (stoje()) return; // np. lewa albo tura bota czeka na obejrzenie
        if (kto(G, s) === 0) { if (G.sam && G.sam(s)) { zagraj(G.ruchy(s)[0], true); continue; } return; }
        const z = (T.ziarno + T.ruchy.length * 7919) >>> 0; let r = null; if (G.automat && G.automatWTle) { mysli = true; rysuj(); const w = await bot(namysl(), z); if (g !== gen) return; mysli = false; r = w.r; } else if (G.automat) r = G.automat(s, los(z));
        if (r === null || r === undefined || r === false) { mysli = true; rysuj(); const w = await bot(namysl(), undefined, slabszy() ? POMYLKI : 0); if (g !== gen) return; mysli = false; r = w.r; }
        zagraj(r);
      }
    } catch (x) { if (g === gen) { mysli = false; blad = x.message; console.warn(x.stack || x.message); rysuj(); } }
  }
  // dziennik: co zrobiły boty od twojego ostatniego ruchu (i kto wziął lewę); zostaje na ekranie do twojego ruchu
  function zagraj(r, sam = false) { const p = s.tura, moj = kto(G, s) === 0; if (moj && !sam && !(G.cichy && G.cichy(s, r))) log = []; const N = nazwy(G, T.m), o = G.opis && G.opis(s, r), przed = s.ost, pre = moj ? null : przedRuchem(G, s, r), r0 = reka(s, 0); T.ruchy.push(r); if (moj && !sam) T.d = Date.now(); G.graj(s, r); if (moj && !sam) pauza = s.pauza || 0;
    const t = wpis(G, s, T.m, r, p, przed, o, moj, pre, 0, r0); if (t) log.push(...t.map(x => x.replace(/^@/, (N[p] || (s.dz ? 'dziadek' : 'gracz ' + p)) + ': '))); if (log.length > 24) log.splice(0, log.length - 24); }
  function mojRuch(r) { const przed = s.pauza || 0; zagraj(r); pauza = przed; if (G.bezPauzy) pauza = s.pauza || 0; zazn = []; podp = null; dalej(); }
  function cofnij() {
    przerwij(); let n = T.ruchy.length - 1; const t = G.rozdaj(T.m, los(T.ziarno)), moje = []; for (let i = 0; i <= n; i++) { if (kto(G, t) === 0 && G.ruchy(t).length > 1) moje.push(i); G.graj(t, T.ruchy[i]); }
    if (!moje.length) return dalej(); n = moje.at(-1);
    if (T.gotowe && !T.kopia) { const x = zapisStolu(T); odl = T; T = kopia({ v: T.v, o: T.o, m: T.m, ziarno: T.ziarno, ruchy: T.ruchy, kopia: { d: dzien(x), nr: jednoRozdanie(x) ? 0 : T.m.nr + 1 } }); } // skończone zostaje w historii i wynikach, cofa się kopia
    T.gotowe = false; delete T.m2; T.d = Date.now(); T.ruchy.length = n; start(); pauza = s.pauza || 0; dalej();
  }
  const moznaCofnac = (x = T) => { const t = G.rozdaj(x.m, los(x.ziarno)); for (const r of x.ruchy) { if (kto(G, t) === 0 && G.ruchy(t).length > 1) return true; G.graj(t, r); } return false; };
  function nastepne() { if (!T.gotowe) return; if (koniecMeczu()) return okna.menu(); T.m = T.m2; delete T.m2; T.gotowe = false; T.ziarno = noweZiarno(); T.ruchy = []; T.d = Date.now(); start(); dalej(); }
  // kopia na GitHubie (synchro.js): po wejściu, po rozdaniu, przy wyjściu i powrocie na stronę; nowszy stan z innego urządzenia wchodzi na stół
  async function doKopii() { const w = await synchro([G.id, 'oceny']); if (!w) return; const co = $('okno').hidden ? '' : $('okno').dataset.co; if (co === 'historia' && w.historia.length) okna.historia(); if (!w.pobrane.length) return; const n = czytaj(PAM, null), st = T; if (n && !n.id) n.id = H.idStarego(n); if (n && n.v === (G.v || 1) && JSON.stringify(n) !== JSON.stringify(glowna())) if (odl) odl = n; else { T = n; try { start(); } catch { T = st; start(); } dalej(); } if (co === 'menu') okna.menu(true); }
  const USU = PAM + '-usuniete', skresl = a => pisz(USU, [...czytaj(USU, []), ...a.map(x => x.d)]); // usunięte wyniki: żeby nie wróciły z kopii
  function zapiszWynik(k) { const a = czytaj(WYN, []); T.zapis = stempel(); if (czytaj(USU, []).includes(T.zapis)) pisz(USU, czytaj(USU, []).filter(x => x !== T.zapis)); a.push({ d: T.zapis, o: T.o, w: k.wygrana, t: k.tekst, p: T.m2.punkty, m: T.id }); pisz(WYN, a.slice(-300)); }

  async function podpowiedz() {
    const zle = G.martwe && G.martwe(s); if (zle) { podp = null; info = zle; rysuj(); return; }
    const g = gen; info = 'Liczę…'; rysuj(); let w; try { w = await bot(Math.max(gra.msPodp, namysl() * 2), undefined, 0, G.bezOcen && !G.dlaczego ? null : figury()); } catch (x) { if (g === gen) { info = 'Nie udało się policzyć: ' + esc(x.message); rysuj(); } return; } if (g !== gen) return;
    podp = new Map(); const naj = w.r, t = tokeny(G, s, naj); if (t) for (const x of t) podp.set(x, { naj: true, tekst: '' }); else podp.set('r' + klucz(naj), { naj: true, tekst: '' });
    const wart = w.oceny.filter(x => x.n > 3); if (!G.bezOcen) for (const x of wart) { const t = tokeny(G, s, x.r), k = t ? (t.length === 1 ? t[0] : null) : 'r' + klucz(x.r); if (k && (klucz(x.r) === klucz(naj) || !podp.get(k)?.naj)) /* karta polecanego układu zostaje podświetlona, choć da się ją zagrać i samą */ podp.set(k, { naj: klucz(x.r) === klucz(naj), tekst: wart.some(y => Math.abs(y.sr) >= 30) ? String(Math.round(x.sr)) : x.sr.toFixed(1).replace('.', ',').replace('-0,0', '0,0') }); }
    info = `Najlepiej: <b>${nazwaRuchu(naj)}</b>${w.n && !G.bezOcen && wart.length > 1 ? ` (${w.n} ${w.n % 10 > 1 && w.n % 10 < 5 && (w.n % 100 < 12 || w.n % 100 > 14) ? 'próby' : 'prób'})${uzasadnienie(w, r => pelnaNazwa(G, s, r))}` : ''}${w.dlaczego ? `. ${w.dlaczego}` : ''}`; rysuj(); // co znaczą liczby: Menu, pod namysłem bota
  }
  const nazwaRuchu = r => typeof r === 'number' ? C.karta(r) : etykieta(G, s, r);

  const tytul = () => [G.nazwa, G.tytulOpcje ? nazwaOpcji(T.o) : G.tytul ? G.tytul(mecz(), s) : `Rozdanie ${T.m.nr + 1}`].filter(Boolean).join(' · ');
  // postój: od twojego ostatniego ruchu stało się coś wartego obejrzenia (koniec lewy, koniec tury bota...): czeka na Dalej, także gdy teraz twój ruch
  const stoje = () => !s.koniec && (s.pauza || 0) !== pauza && !mysli;
  function rysuj() {
    if (samo) return rysujSamouczek();
    dwaKolory(G.dwaKolory && G.dwaKolory(T.o) ? true : undefined); const o = obraz(G, s, T.m, 0, { zazn, podp, mysli: mysli || stoje() }), b = document.body; b.className = `gra-${G.id} graczy-${T.m.n}${s.koniec ? ' koniec' : ''}`;
    $('gora').innerHTML = naglowek(tytul(), o.gora, '<button class="menu" data-a="wyjasnij" aria-label="Wyjaśnij">?</button>');
    for (const id of ['N', 'N2', 'W', 'E']) { $(id).innerHTML = o.gracze[id] || ''; $(id).hidden = o.gracze[id] === undefined; }
    $('S').innerHTML = o.reka; $('srodek').innerHTML = (s.koniec ? koncowka() : '') + o.srodek; $('srodek').hidden = !$('srodek').innerHTML;
    let h = blad ? `<div class="info"><b>Coś poszło nie tak:</b> ${esc(blad)} <button data-a="ponow">Spróbuj jeszcze raz</button></div>` : ''; const stoi = stoje();
    if (T.kopia) h = `<div class="info kopia">${opisKopii()} <button data-a="wrocDoGry">Wróć do gry</button></div>` + h;
    if (log.length) h += `<div class="info log">${log.join(' · ')}</div>`;
    h += `<div class="info">${dotk ? `${dotk}<br>` : ''}${info || (mysli ? `${nazwy(G, T.m)[s.tura]} myśli…` : o.gram ? o.w.pytanie === false ? '' : o.w.pytanie || 'Twój ruch.' : stoi && o.w.stop ? o.w.stop : '')}</div>`;
    h += przyciskiRuchow(o, s);
    const potw = zazn.length && o.d.gotowy; h += '<div class="rzad">' + (s.koniec ? (!koniecMeczu() ? prz('nastepne', 'Dalej', 1) : T.kopia ? '' : prz('nowa', 'Nowa gra', 1)) + (maMecz(T) ? prz('mecz', 'Mecz') : '') : '') + (potw ? prz('potwierdz', G.potwierdz ? G.potwierdz(s, o.d.gotowy.r) : 'Zagraj', 1) : '') + (zazn.length ? prz('odznacz', 'Odznacz') : '') + (stoi ? prz('dalej', 'Dalej', 1) : '') + (o.gram && o.L.length > 1 ? prz('podpowiedz', 'Podpowiedź') : '') + (moznaCofnac() ? prz('cofnij', 'Cofnij') : '') + '</div>';
    $('panel').innerHTML = h; dopasuj((s.koniec ? 'k' : G.etap ? G.etap(s) : 'g') + T.ziarno); przewin();
  }
  // mapa w przewijanym oknie (.przewija, data-klucz: gdzie stoi gracz): na środku pole gracza (.ja); dopóki gracz stoi, zostaje przewinięta tak, jak ją ustawił
  let widokMapy = null;
  function przewin() { const e = document.querySelector('.przewija'), ja = e && e.querySelector('.ja'); if (!ja) return; const k = T.ziarno + e.dataset.klucz; if (widokMapy && widokMapy.k === k) { e.scrollTop = widokMapy.y; e.scrollLeft = widokMapy.x; } else { const a = e.getBoundingClientRect(), b = ja.getBoundingClientRect(); e.scrollTop += b.top - a.top - (a.height - b.height) / 2; e.scrollLeft += b.left - a.left - (a.width - b.width) / 2; } const zap = () => { widokMapy = { k, y: e.scrollTop, x: e.scrollLeft }; }; zap(); e.onscroll = zap; }
  function przyciskiRuchow(o, s) { // ruchy, których nie dotyka się na kartach
    let h = ''; if (o.gram && o.d.przyciski.length) { const kol = G.kolumny ? G.kolumny(s) : 0, M = G.kolejnoscMian || 'CDHSN', lic = r => kol && /^\d+[CDHSNA]$/.test(r);
      const guzik = r => { const q = podp && podp.get('r' + klucz(r)); return `<button data-r="${esc(klucz(r))}" class="${q && q.naj ? 'naj' : ''}" ${lic(r) ? `style="grid-column:${M.indexOf(r.at(-1)) + 1}"` : ''}>${etykieta(G, s, r)}${q && q.tekst ? `<small>${q.tekst}</small>` : ''}</button>`; }, P = o.d.przyciski, sa = P.some(lic), poza = sa ? P.filter(r => !lic(r)) : [], siatka = sa ? P.filter(lic) : P;
      if (poza.length) h += `<div class="rzad">${poza.map(guzik).join('')}</div>`;
      if (sa && pref('licytacja') === 'kompakt') { const wys = [...new Set(siatka.map(r => r.slice(0, -1)))]; if (!wys.includes(poziom)) poziom = null; const naj = podp && siatka.find(r => (podp.get('r' + klucz(r)) || {}).naj);
        h += `<div class="kompakt"><div>${wys.map(w => `<button data-poziom="${w}" class="${poziom === w ? 'glowny' : ''}${naj && naj.slice(0, -1) === w ? ' naj' : ''}">${w}</button>`).join('')}</div><div>${[...M].slice(0, kol).map(c => { const r = poziom && siatka.find(x => x === poziom + c); return `<button ${r ? `data-r="${esc(klucz(r))}"` : 'disabled'} class="${r && naj === r ? 'naj' : ''}">${c === 'N' ? 'BA' : c === 'A' ? 'WA' : C.kolor('CDHS'.indexOf(c))}</button>`; }).join('')}</div></div>`; }
      else h += `<div class="${kol ? 'odzywki' : 'rzad'}" ${kol ? `style="grid-template-columns:repeat(${kol},1fr);margin-top:calc(6px * var(--u))"` : ''}>${siatka.map(guzik).join('')}</div>`; }
    return h;
  }
  function koncowka() { const k = koniecMeczu(), N = nazwy(G, T.m); return `<div class="wynik">${wynik.opis || ''}${k ? `<br><strong>${k.tekst}</strong>` : ''}${G.bezPunktow ? '' : `<br>${N.map((x, i) => G.punktyNazwa ? G.punktyNazwa(T.m2, i) : `${x} <b>${T.m2.punkty[i]}</b>`).filter(Boolean).join(', ')}`}</div>`; }

  // --- samouczek (samouczek.js): prawdziwy stół z ziarna i ruchów, tylko do oglądania; w historii przeglądarki podstrona Menu (puste okno 'samouczek') ---
  let samo = null; const WID = PAM + '-samouczek';
  function stolKroku(i) { const c = SAM.scena(SAMO, i), o = { ...domyslne(G), ...c.o }, m = nowyMecz(G, o, c.zm), s = G.rozdaj(m, los(c.z)), N = nazwy(G, m), log = []; if (c.uklad) c.uklad(s, m); for (const r of c.przed) G.graj(s, r);
    for (const r of c.ruchy) { const p = s.tura, moj = kto(G, s) === 0, op = G.opis && G.opis(s, r), przed = s.ost, pre = moj ? null : przedRuchem(G, s, r), r0 = reka(s, 0); G.graj(s, r); const t = wpis(G, s, m, r, p, przed, op, moj, pre, 0, r0); if (t) log.push(...t.map(x => x.replace(/^@/, (N[p] || 'gracz ' + p) + ': '))); }
    return { m, s, log, scena: c.p }; }
  function rysujSamouczek() {
    const W = SAM.wszystkie(SAMO), n = SAMO.kroki.length, i = samo.i, k = W[i], x = stolKroku(i), zaz = k.wybrane || [], o = obraz(G, x.s, x.m, 0, { zazn: zaz }), ost = i === n - 1 || i === W.length - 1, wariant = i >= n;
    dwaKolory(G.dwaKolory && G.dwaKolory(x.m.o) ? true : undefined); document.body.className = `gra-${G.id} graczy-${x.m.n}${x.s.koniec ? ' koniec' : ''} samouczek`;
    $('gora').innerHTML = naglowek('Samouczek', o.gora, '', '<button class="menu" data-a="zamknij" aria-label="Zamknij samouczek">×</button>');
    for (const id of ['N', 'N2', 'W', 'E']) { $(id).innerHTML = o.gracze[id] || ''; $(id).hidden = o.gracze[id] === undefined; }
    $('S').innerHTML = o.reka; $('srodek').innerHTML = (x.s.koniec ? `<div class="wynik">${G.wynik(x.s).opis || ''}</div>` : '') + o.srodek; $('srodek').hidden = !$('srodek').innerHTML;
    const pyt = o.gram && o.w.pytanie !== false ? o.w.pytanie || '' : '', gotowe = zaz.length && o.d.gotowy ? `<div class="rzad">${prz('potwierdz', G.potwierdz ? G.potwierdz(x.s, o.d.gotowy.r) : 'Zagraj', 1)}</div>` : '';
    $('panel').innerHTML = `<div class="atrapa">${x.log.length && k.log !== false ? `<div class="info log">${x.log.slice(-5).join(' · ')}</div>` : ''}${pyt ? `<div class="info">${pyt}</div>` : ''}${przyciskiRuchow(o, x.s)}${gotowe}</div><div class="krok"><p>${SAM.tekst(k.t)}</p></div><div class="nawig">${prz('samWstecz', 'Wstecz', 0, i ? '' : 'disabled')}<span>${wariant ? `wariant ${i - n + 1} z ${W.length - n}` : `${i + 1} z ${n}`}</span>${ost ? prz('samGraj', 'Zacznij grę', 1) : prz('samDalej', 'Dalej', 1)}${i === n - 1 && W.length > n ? prz('samDalej', 'Warianty') : ''}</div>`;
    for (const p of k.pokaz || []) for (const e of document.querySelectorAll(SAM.selektor(p))) e.classList.add('wskaz');
    poziom = null; dopasuj('samouczek' + x.scena); widokMapy = null; przewin();
  }
  const krokSam = d => { if (!samo) return; const i = samo.i + d; if (i < 0 || i >= SAM.wszystkie(SAMO).length) return; samo.i = i; rysuj(); };
  document.addEventListener('keydown', e => { if (samo && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); krokSam(e.key === 'ArrowRight' ? 1 : -1); } });

  const opisKopii = () => `Kopia: ${T.kopia.nr ? `mecz z ${T.kopia.d}, rozdanie ${T.kopia.nr}` : `gra z ${T.kopia.d}`}.`;
  const zeScenariusza = sc => ({ ...domyslne(G), ...sc.o }), ktoryScenariusz = u => (G.scenariusze || []).findIndex(sc => Object.entries(zeScenariusza(sc)).every(([k, v]) => String(u[k]) === String(v)));
  const maSens = (o, u) => !o.gdy || o.gdy(u), opisWartosci = (x, u) => x && x[2] ? typeof x[2] === 'function' ? x[2](u) : x[2] : '';
  // opcje w Menu: wybor = to, co zaznaczone, ale jeszcze nie grane; wlasne = widać wszystkie opcje zamiast scenariuszy
  let wybor = null, wlasne = null;
  function opcjeHTML() { if (!(G.opcje || []).length) return ''; const u = wybor, w = o => o.lista.find(y => String(y[0]) === String(u[o.id])) || o.lista[0], widac = G.opcje.filter(o => maSens(o, u)), i = ktoryScenariusz(u);
    const lista = o => `<label class="op"><span>${o.nazwa}</span><select data-op="${o.id}">${o.lista.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(w(o)[0]) ? 'selected' : ''}>${t}</option>`).join('')}</select>${(d => d ? `<small>${d}</small>` : '')(opisWartosci(w(o), u))}</label>`;
    const pole = o => `<label class="dod"><input type="checkbox" data-op="${o.id}" ${w(o) === o.lista[1] ? 'checked' : ''}><span><b>${o.nazwa}</b>${(d => d ? `: ${d}` : '')(opisWartosci(o.lista[1], u))}</span></label>`;
    const sekcje = [...new Set(widac.map(o => o.sekcja).filter(Boolean))], prze = G.przewodnik ? `<div class="rzad lewo">${prz('przewodnik', G.przewodnik)}</div>` : '';
    const moje = widac.filter(o => !o.sekcja).map(lista).join('') + sekcje.map(x => `<h4>${x}</h4>${widac.filter(o => o.sekcja === x).map(pole).join('')}`).join('') + prze;
    if (!G.scenariusze) return moje; const sc = G.scenariusze[i];
    return `<div class="zakladki">${prz('scenariusze', 'Scenariusze', !wlasne)}${prz('wlasne', 'Własne opcje', wlasne)}</div>${wlasne ? moje : `<div class="scen">${G.scenariusze.map((x, j) => `<button data-a="scenariusz" data-i="${j}" class="${j === i ? 'glowny' : ''}" aria-pressed="${j === i}">${x.nazwa}</button>`).join('')}</div><div class="oscen">${sc ? `<p>${sc.opis}</p><p><small>${wartosciO(zeScenariusza(sc))}.${sc.wygr ? ` Prosty gracz komputerowy wygrywa ${sc.wygr} na 100.` : ''}</small></p>` : '<p>Masz własny zestaw opcji. Wskaż scenariusz albo graj swoim.</p>'}</div>`}`; }
  const odswiezOpcje = () => { const e = $('opcje'), a = document.activeElement, id = a && e.contains(a) && a.dataset.op; if (!e) return; e.innerHTML = opcjeHTML(); if (id) e.querySelector(`[data-op="${id}"]`)?.focus(); };
  const wartosci = (u = T.o) => { const i = ktoryScenariusz(u); return i < 0 ? wartosciO(u) : `„${G.scenariusze[i].nazwa}”: ${wartosciO(u)}`; };
  const wartosciO = u => (G.opcje || []).filter(o => maSens(o, u) && !((o.sekcja || o.cicho !== undefined) && String(u[o.id]) === String(o.lista[0][0]))).map(o => { const x = o.lista.find(y => String(y[0]) === String(u[o.id])); return x ? (o.cicho || '') + x[1] : ''; }).filter(Boolean).join(', ');
  const nazwaOpcji = u => { const i = ktoryScenariusz(u); return i < 0 ? wartosciO(u) : G.scenariusze[i].nazwa; }; // w pasku tytułu (G.tytulOpcje)
  const dodatki = () => [...document.querySelectorAll('script.dodatek')].map(e => [e.dataset.plik, e.textContent]), zasadyTekst = () => [$('zasady') ? $('zasady').textContent : '', ...dodatki().map(([f, t]) => `DODATEK ${f}\n${t}`)].join('\n\n');
  const zasadyHTML = t => { const h = tabelki(linkuj(t)); return G.przewodnik ? h.replace('\n' + G.przewodnik + '\n', () => `\n<b id="przewodnik">${G.przewodnik}</b>\n`) : h; };
  const linkuj = t => { const L = (window.DANE && window.DANE.linki) || {}, pl = location.protocol === 'file:'; return esc(t).replace(/[\w-]+\.txt/g, f => { const h = L[f]; if (!h) return f; if (h[0] === '#') return `<a href="${h}" data-skok="${esc(f)}">${f}</a>`; const [u, x] = h.split('#'); return `<a href="${esc((pl ? u + 'index.html' : u) + '#' + x)}">${f}</a>`; }); };
  const skocz = f => { const e = document.getElementById('dod-' + f); if (e) e.scrollIntoView(); };
  document.addEventListener('click', e => { const a = e.target.closest('a[data-skok]'); if (!a) return; e.preventDefault(); skocz(a.dataset.skok); }); // w obrębie okna zasad, bez wpisu w historii
  // --- historia (historia.js): mecz x = { id, d, roz: [{ m, z, r, p }], k }; niedokończoną grę gra się dalej, ze skończonego rozdania robi się kopię ---
  let pokazane = [], ileH = 60, otwarte = null; const widac = () => $('okno').hidden ? '' : $('okno').dataset.co, naStole = x => x.id === glowna().id, dzien = x => { const d = H.kiedy(x); return `${+d.slice(6, 8)}.${d.slice(4, 6)}`; };
  const otwieralny = x => x.roz.length > 0 && x.v === (G.v || 1), jednoRozdanie = x => x.roz.length === 1 && !x.roz[0].m.nr && (x.k || !x.roz[0].p);
  const punktyTekst = (m, p) => G.bezPunktow ? '' : nazwy(G, m).map((n, i) => `${n} ${p[i]}`).join(', '), opisTrwa = x => { const r = x.roz.at(-1), p = r.p || r.m.punkty, pk = jednoRozdanie(x) ? '' : punktyTekst(r.m, p); return `${naStole(x) ? 'Na stole' : 'Niedokończona'}${jednoRozdanie(x) ? '' : `, rozdanie ${r.m.nr + 1}`}${pk ? ': ' + pk : ''}`; };
  const biezacy = async () => { const a = await H.lista(G.id).catch(() => []); return H.dopisz(a.find(naStole), zapisStolu(glowna())); };
  async function mecze() { // niedokończone, w których nic nie zagrałeś, pomija
    const wyn = czytaj(WYN, []); if (!polaczenie()) await H.przenies(G.id, wyn); const a = await H.lista(G.id, wyn, czytaj(USU, [])), t = glowna(), i = a.findIndex(naStole), teraz = szkoda(t) ? H.dopisz(a[i], zapisStolu(t)) : null;
    if (teraz) { if (i >= 0) a.splice(i, 1); a.unshift(teraz); }
    return a.filter(x => { if (x.k || x === teraz || !otwieralny(x) || !jednoRozdanie(x)) return true; const r = x.roz[0]; try { return moznaCofnac({ m: r.m, ziarno: r.z, ruchy: r.r }); } catch { return true; } });
  }
  // stan meczu po rozdaniu; błąd = nowsza wersja gry nie odtwarza dawnego zapisu (inne punkty niż wtedy)
  function poRozdaniu(r) { const m = kopia(r.m); if (!r.p) return m; const s = odtworz(G, m, r.z, r.r); if (!s.koniec) throw new Error('niezgodne'); zamknij(G, m, s); if (JSON.stringify(m.punkty) !== JSON.stringify(r.p)) throw new Error('niezgodne'); return m; }
  const tabela = m => { const N = nazwy(G, m); return G.zapisHTML ? G.zapisHTML(m) : `<table><tr><th></th>${N.map(x => `<th>${x}</th>`).join('')}</tr>${m.historia.map((p, i) => `<tr><td>${i + 1}.</td>${p.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}<tr><th>razem</th>${m.punkty.map(x => `<th>${x}</th>`).join('')}</tr></table>`; };
  function stronaMeczu(x, poprzednia) {
    let gora; try { gora = tabela(poRozdaniu(x.roz.at(-1))); } catch { gora = '<p>Pełnego zapisu nie da się odtworzyć: gra zmieniła się od tego czasu.</p>'; } if (!x.kopia) otwarte = { x, i: 0 };
    const roznica = r => { const p = punktyTekst(r.m, r.p.map((v, i) => { const d = Math.round((v - r.m.punkty[i]) * 100) / 100; return (d > 0 ? '+' : '') + d; })); return p || 'skończone'; };
    okno('mecz', `<h2>${x.kopia ? 'Mecz (kopia)' : `Mecz z ${dzien(x)}`}</h2><p>${x.k ? `<b>${x.k.t}</b><br>` : ''}${wartosci(x.o)}</p>${gora}${x.kopia ? '' : `<h3>Rozdania</h3>${x.roz.map((r, i) => `<button class="wpis dwie" data-a="otworzRozdanie" data-i="${i}"><span>Rozdanie ${r.m.nr + 1}</span><span>${r.p ? roznica(r) : 'w trakcie'}</span></button>`).join('')}`}`, { poprzednia });
  }
  // rozdanie: ten sam tekst idzie do Claude'a i Gemini (w trakcie cudze ruchy tylko jawne); w skończonym własne ruchy z wyborem to przyciski: kopia od tego miejsca
  function stronaRozdania(x, i, { poprzednia, biez = false } = {}) {
    const r = x.roz[i], ost = i === x.roz.length - 1, tyt = jednoRozdanie(x) || biez ? 'Rozdanie' : `Rozdanie ${r.m.nr + 1}`; otwarte = { x, i, zKopii: biez && T.kopia }; let w = null, zle = false; try { poRozdaniu(r); w = przebiegW(G, r.m, r.z, r.r, 0, !!r.p); } catch { zle = true; }
    const html = w && esc(w.gora) + w.w.map(l => l.map(y => Array.isArray(y) ? `<button class="ruch" data-a="kopiaOd" data-i="${y[1]}">${esc(y[0]) || 'ruch'}</button>` : esc(y)).join('')).join('\n'), klik = w && w.w.some(l => l.some(Array.isArray));
    okno('rozdanie', `<h2>${tyt}${biez ? '' : ` <small>${dzien(x)}</small>`}</h2>${x.k && jednoRozdanie(x) ? `<p><b>${x.k.t}</b><br>${wartosci(x.o)}</p>` : ''}${zle ? '<p>Tego rozdania nie da się odtworzyć: gra zmieniła się od tego czasu.</p>' : `<div class="rzad lewo">${!biez && !x.k && ost ? prz('grajDalej', 'Graj dalej', 1) : ''}${w ? prz('kopiujPrzebieg', 'Kopiuj') : ''}</div><p id="kopia"></p>${klik ? '<p>Dotknij swojego ruchu, żeby zagrać od tego miejsca. To będzie kopia: ta gra i wyniki się nie zmienią.</p>' : ''}${w ? `<div class="zasady">${html}</div>` : '<p>Jeszcze nic się nie wydarzyło.</p>'}`}`, { poprzednia });
  }
  const naStol = t => { wybor = null; T = { v: G.v || 1, ...t }; start(); pauza = s.pauza || 0; zapamietaj(); zMenu = false; zamknijOkno(); dalej(); };
  const usunZHistorii = async a => { const d = a.filter(x => x.k).map(x => x.k.d); if (d.length) { skresl(a.filter(x => x.k).map(x => x.k)); pisz(WYN, czytaj(WYN, []).filter(x => !d.includes(x.d))); } if (a.some(naStole)) { glowna().id = H.noweId(); pisz(PAM, glowna()); } await H.skasuj(a).catch(() => {}); if (!naPoprzednia()) okna.historia(); doKopii(); };
  // usuwanie zawsze pyta; Nie, ×, Esc i wstecz wracają do listy w to samo miejsce
  let doUsuniecia = []; const zapytajUsun = (a, tyt, co, dop = '') => { doUsuniecia = a; okno('usun', `<h2>${tyt}</h2><p>${co} Tego nie da się cofnąć${polaczenie() ? ' (zniknie też z kopii na GitHubie)' : ''}.${dop}</p><div class="rzad lewo">${prz('usunTak', 'Tak, usuń')}${prz('zamknij', 'Nie, wróć')}</div>`, { poprzednia: () => okna.historia() }); };
  const akcjeHistorii = {
    starsze() { ileH += 60; okna.historia(); }, usunMecz(b) { const x = pokazane[+b.dataset.i]; zapytajUsun([x], 'Usunąć tę grę z historii?', `${G.nazwa}, ${dzien(x)}: ${x.k ? x.k.t : opisTrwa(x)}.`); }, usunTak() { return usunZHistorii(doUsuniecia); },
    usunHistorie() { const a = pokazane.filter(x => x.k || !naStole(x)); zapytajUsun(a, 'Usunąć całą historię?', `${G.nazwa}, gier: ${a.length}.`, a.length < pokazane.length ? ' Gra na stole zostanie.' : ''); },
    otworzMecz(b) { const x = pokazane[+b.dataset.i], poprzednia = () => okna.historia(); if (jednoRozdanie(x)) stronaRozdania(x, 0, { poprzednia }); else stronaMeczu(x, poprzednia); },
    otworzRozdanie(b) { const { x } = otwarte; stronaRozdania(x, +b.dataset.i, { poprzednia: () => stronaMeczu(x) }); },
    grajDalej() { const { x, i } = otwarte, r = x.roz[i]; if (naStole(x)) { if (odl) return A.wrocDoGry(); zMenu = false; zamknijOkno(); return rysuj(); } const m2 = r.p && poRozdaniu(r); odlozKopie(); if (szkoda()) zapiszMecz(); naStol(kopia({ id: x.id, o: { ...domyslne(G), ...x.o }, m: r.m, ziarno: r.z, ruchy: r.r, gotowe: !!r.p, ...(r.p ? { m2 } : {}), d: Date.now() })); },
    kopiaOd(b) { const { x, i, zKopii } = otwarte, r = x.roz[i], op = { d: zKopii ? zKopii.d : dzien(x), nr: jednoRozdanie(x) ? 0 : r.m.nr + 1 }; if (!odl) odl = T; naStol(kopia({ o: { ...domyslne(G), ...x.o }, m: r.m, ziarno: r.z, ruchy: r.r.slice(0, +b.dataset.i), gotowe: false, d: Date.now(), kopia: op })); },
    wrocDoGry() { odlozKopie(); gen++; try { start(); } catch { T = {}; nowa(domyslne(G)); } zMenu = false; zamknijOkno(); dalej(); },
    kopiujPrzebieg() { const { x, i } = otwarte, r = x.roz[i], t = przebieg(G, r.m, r.z, r.r, 0); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { $('kopia').textContent = 'Skopiowane do schowka.'; }, () => { $('kopia').textContent = 'Nie udało się skopiować.'; }); },
  };
  const okna = {
    // Menu = strona główna gry: tu się wchodzi ze spisu, tu wracają podstrony (rozdanie, mecz, historia, zasady); opcje i Nowa gra tutaj
    menu(x) { if (samo) { samo = null; rysuj(); } const O = glowna().o; if (!wybor) { wybor = { ...domyslne(G), ...O }; wlasne = !G.scenariusze || ktoryScenariusz(wybor) < 0; } zMenu = true; okno('menu', `<h2>${G.nazwa}</h2><p>${G.krotko}${wartosci(O) ? `<br>Teraz: ${wartosci(O)}.` : ''}</p>${znaczniki()}${pokrewne()}${T.kopia ? `<p>Na stole ${opisKopii().replace('K', 'k')}</p><div class="rzad lewo">${prz('wznow', 'Wznów kopię', 1)}${prz('wrocDoGry', 'Wróć do gry')}</div>` : trwa() ? `<div class="rzad lewo">${prz('wznow', 'Wznów aktualną grę', 1)}</div>` : ''}<div class="rzad lewo">${SAMO && nowaDlaMnie() ? prz('samouczek', 'Samouczek: jak w to grać', 1) : ''}${prz('graj', 'Nowa gra', !trwa() && !T.kopia)}</div><div class="rzad lewo">${SAMO && !nowaDlaMnie() ? prz('samouczek', 'Samouczek') : ''}${prz('rozdanie', 'Rozdanie')}${maMecz(T) ? prz('mecz', 'Mecz') : ''}${prz('historia', 'Historia')}${prz('zasady', 'Zasady')}</div>${(G.opcje || []).length ? `<div class="ramka" id="opcje">${opcjeHTML()}</div>` : ''}<div class="ramka"><h3>Ustawienia wspólne dla wszystkich gier</h3>${prefHTML(k => (k !== 'licytacja' || G.kolumny) && (k !== 'przeciwnik' || (T.m.n > 1 && !G.bezSlabszego)) && (k !== 'opisy' || G.opisyWrogow))}</div>${G.bezOcen ? '' : `<p><small>Podpowiedź: bot rozgrywa z tego miejsca wiele prób, bez podglądania zakrytych kart. Liczba przy ruchu to średnia przewaga na koniec rozdania (${typeof G.jednostka === 'function' ? G.jednostka(s) : G.jednostka || 'punkty'}). „Prawie to samo” i „wszystko jedno”: próby nie widzą różnicy, która by coś znaczyła. „Potem zwykle”: twoje następne ruchy, które w większości prób wychodzą najlepiej; to kierunek, a nie zobowiązanie. Dłuższy namysł daje więcej prób.</small></p>`}<p><small>Wersja ${window.WERSJA}.</small></p>`, { wpis: x === true ? 0 : 1 }); }, // x === true: bez wpisu w historii (wejście, powrót z podstrony)
    samouczek() { pisz(WID, 1); okno('samouczek', ''); samo = { i: 0 }; rysuj(); },
    nowa() { okna.menu(); }, // „Nowa gra” po końcu meczu: Menu z opcjami
    // Historia (mecze) -> Mecz (zapis i rozdania) -> Rozdanie (przebieg). Oglądanie nie zmienia gry na stole.
    async historia() { const co = widac(), a = await mecze().catch(() => null); if (widac() !== co) return; pokazane = a || []; const S = pokazane.filter(x => x.k), w = S.filter(x => x.k.w === true).length, r = S.filter(x => x.k.w === null).length;
      okno('historia', `<h2>Historia</h2>${!a ? '<p>Nie udało się odczytać historii.</p>' : a.length ? `<p>Skończonych gier ${S.length}, wygranych <b>${w}</b>${r ? `, remisów ${r}` : ''}.</p>${a.slice(0, ileH).map((x, i) => { const h = `<span>${dzien(x)} ${H.kiedy(x).slice(9, 11)}:${H.kiedy(x).slice(11, 13)}</span><span>${x.k ? x.k.t : opisTrwa(x)}</span>`; return `<div class="hist">${otwieralny(x) ? `<button class="wpis" data-a="otworzMecz" data-i="${i}">${h}</button>` : `<div class="wpis">${h}</div>`}${naStole(x) && !x.k ? '' : `<button data-a="usunMecz" data-i="${i}" aria-label="Usuń tę grę z historii">Usuń</button>`}</div>`; }).join('')}<div class="rzad lewo">${a.length > ileH ? prz('starsze', 'Pokaż starsze') : ''}${prz('usunHistorie', 'Usuń wszystkie')}</div>` : '<p>Jeszcze nic: gry zapisują się same.</p>'}`); },
    async mecz() { if (T.kopia) return stronaMeczu({ ...zapisStolu(T), kopia: 1 }); const co = widac(), x = await biezacy(); if (widac() === co) stronaMeczu(x); },
    rozdanie() { stronaRozdania(zapisStolu(T), 0, { biez: true }); },
    // zasady z linkami: nazwy plików zasad innych gier i dodatków (window.DANE.linki); dodatki (np. rozszerzenia) pod spodem; cel: plik dodatku, do którego przewinąć
    zasady(cel) { okno('zasady', `<h2>Zasady</h2><p><b>W aplikacji:</b> ${G.wersja}</p><div class="zasady">${zasadyHTML($('zasady').textContent)}</div>${dodatki().map(([f, t]) => `<h3 id="dod-${esc(f)}">Dodatek: ${esc(f)}</h3><div class="zasady">${tabelki(linkuj(t))}</div>`).join('')}`); if (typeof cel === 'string') skocz(cel); },
    // „?”: objaśnienie bieżącej sytuacji, a gdy to nie wystarczy, pytanie do Claude'a (Claude Code z tym repozytorium: czyta zasady i kod gry)
    wyjasnij() { zMenu = false; const o = obraz(G, s, T.m, 0, { mysli }), lista = G.wyjasnij ? G.wyjasnij(s, 0, T.m) : [], przyc = o.gram ? o.d.przyciski.map(r => etykieta(G, s, r)) : [];
      okno('wyjasnij', `${G.uklady ? `<h2>Układy</h2>${tabelaUkladow(G.uklady(s))}` : ''}${G.sciaga ? G.sciaga(s) : ''}<h2>Co tu się dzieje</h2>${o.w.pytanie ? `<p>${o.w.pytanie}</p>` : ''}${lista.length ? `<ul>${lista.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${(z => z.length ? `<h2>Znaki na kartach</h2><p>Dotknij karty, żeby zobaczyć opis jej mocy. Przekreślony znak: teraz nie zadziała.</p><ul>${z.map(x => `<li>${x}</li>`).join('')}</ul>` : '')(legenda(G, s))}${(z => z.length ? `<h2>Znaki na stole</h2><p>Dotknij znaku, żeby zobaczyć opis.</p><ul>${z.map(x => `<li>${x}</li>`).join('')}</ul>` : '')(legendaKlimatu(G.id))}${wartosci() ? `<p>Ta gra: ${wartosci()}.</p>` : ''}${przyc.length ? `<p>Możesz teraz: ${przyc.join(', ')}.</p>` : ''}<p><b>W aplikacji:</b> ${G.wersja}</p><div class="rzad lewo">${prz('zasady', 'Pełne zasady')}</div>
        <h2>Zapytaj Claude'a lub Gemini</h2><p>Claude Code otworzy się z tym repozytorium: przeczyta zasady gry i zobaczy ekran oraz przebieg tego rozdania (cudze ruchy tylko te, które widać; po końcu rozdania wszystko). Bardzo długi przebieg nie zmieści się w linku: wtedy Kopiuj i wklej.</p><textarea id="pytanie" rows="3" placeholder="np. co znaczy to zadanie?"></textarea><div class="rzad lewo"><a id="doClaude" class="przycisk" target="_blank" rel="noopener" href="${esc(linkClaude(''))}">Zapytaj Claude'a</a>${prz('doGemini', 'Zapytaj Gemini')}${prz('kopiujPytanie', 'Kopiuj')}</div><p id="kopia"></p><p class="drobne">Gemini nie przyjmuje pytania z linku: przycisk kopiuje je ze stanem gry i pełnymi zasadami, a potem otwiera Gemini. Wklej tam (Ctrl+V).</p>`); },
  };
  const opisSytuacji = (zPrzebiegiem = true) => { const t = x => ($(x) ? $(x).innerText : '').replace(/\s*\n\s*/g, ' ').trim(); return [`Gra: ${G.nazwa}. Ustawienia: ${wartosci() || 'domyślne'}.`, `Ekran:\n${t('gora')}\n${[...['N', 'N2', 'W', 'E']].map(t).filter(Boolean).join('\n')}\n${t('srodek')}\n${t('S')}\n${t('panel')}`, zPrzebiegiem ? przebieg(G, T.m, T.ziarno, T.ruchy, 0) : '(Przebieg rozdania jest za długi na link: wkleję go w rozmowie.)'].filter(Boolean).join('\n\n'); };
  const promptClaude = (q, zPrzebiegiem = true) => `Gram w aplikacji Stolik. ${opisSytuacji(zPrzebiegiem)}\n\nPytanie: ${q || '(wpiszę w rozmowie)'}\n\n${CEL} Zasady: gry/${G.plik} (sekcje o symulacji pomiń), a co aplikacja upraszcza: ${G.wersja} Niczego nie zmieniaj w repozytorium.`;
  // cel pytania: zrozumieć grę i grać lepiej (nie szukać błędów aplikacji); zasady bez sekcji o symulacji i poprawkach
  const CEL = 'Odpowiedz krótko po polsku, prostym językiem: wyjaśnij, co się tu dzieje i dlaczego, a jeśli to pasuje, podpowiedz, jak grać lepiej.';
  const promptGemini = q => `Gram w aplikacji Stolik (${location.href.split('?')[0]}). ${opisSytuacji()}\n\nPytanie: ${q || '(dopiszę poniżej)'}\n\n${CEL} Opieraj się na zasadach poniżej.\n\nW aplikacji: ${G.wersja}\n\nZASADY:\n${dlaGracza(zasadyTekst())}`;
  const LINK_MAX = 7000, linkClaude = q => { const u = x => `https://claude.ai/code?prompt=${encodeURIComponent(x)}&repositories=${encodeURIComponent('sergiusz-woznicki/gry-karty')}`, l = u(promptClaude(q)); return l.length <= LINK_MAX ? l : u(promptClaude(q, false)); }; // długi przebieg nie mieści się w linku: wtedy tylko ekran, całość przez Kopiuj
  document.addEventListener('input', e => { if (e.target.id === 'pytanie' && $('doClaude')) $('doClaude').href = linkClaude(e.target.value); });
  const nowaDlaMnie = () => !czytaj(WYN, []).length && !szkoda() && !czytaj(WID, 0); // jeszcze nie grana: samouczek na pierwszym miejscu
  const A = { ...okna, ...akcjeHistorii, samDalej: () => krokSam(1), samWstecz: () => krokSam(-1), samGraj() { okna.menu(true); wybor = { ...wybor, ...SAMO.start }; A.graj(); }, scenariusze() { wlasne = false; odswiezOpcje(); }, wlasne() { wlasne = true; odswiezOpcje(); }, scenariusz(b) { wybor = { ...wybor, ...zeScenariusza(G.scenariusze[+b.dataset.i]) }; odswiezOpcje(); }, przewodnik() { okna.zasady(); document.getElementById('przewodnik')?.scrollIntoView(); }, kopiujPytanie() { const t = promptClaude($('pytanie') ? $('pytanie').value : ''); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { $('kopia').textContent = 'Skopiowane: wklej w rozmowie z Claude’em.'; }, () => { $('kopia').textContent = 'Nie udało się skopiować.'; }); }, doGemini() { const t = promptGemini($('pytanie') ? $('pytanie').value : ''), k = navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject(), w = window.open('https://gemini.google.com/app', '_blank', 'noopener'); k.then(() => { $('kopia').textContent = 'Skopiowane: wklej w Gemini (Ctrl+V).'; }, () => { $('kopia').textContent = 'Nie udało się skopiować: użyj „Kopiuj”.'; }); return w; }, zamknij() { if (naPoprzednia()) return; if (zMenu && $('okno').dataset.co !== 'menu') return okna.menu(true); if (doSpisu()) return; wybor = null; zMenu = false; zamknijOkno(); rysuj(); }, wznow() { wybor = null; zMenu = false; zamknijOkno(); rysuj(); }, motyw() { zmienMotyw(); rysuj(); }, podpowiedz, cofnij, nastepne, ponow: () => dalej(), dalej() { pauza = s.pauza || 0; dalej(); }, odznacz() { zazn = []; dotk = ''; rysuj(); },
    potwierdz() { const d = podziel(G, s, G.ruchy(s), zazn); if (d.gotowy) mojRuch(d.gotowy.r); },
    graj() { const o = { ...glowna().o, ...wybor }, d = domyslne(G); for (const x of G.opcje || []) if (!maSens(x, o)) o[x.id] = d[x.id]; if (szkoda()) { czekaNowa = o; return okno('pewno', `<h2>Zacząć nową grę?</h2><p>Trwająca gra zostanie w Historii jako niedokończona: można do niej wrócić.</p><div class="rzad lewo">${prz('grajTak', 'Tak, nowa gra', 1)}${prz('menu', 'Nie, wróć do menu')}</div>`); } zMenu = false; zamknijOkno(); nowa(o); dalej(); },
    grajTak() { const o = czekaNowa || { ...glowna().o }; czekaNowa = null; zMenu = false; zamknijOkno(); nowa(o); dalej(); } };
  // moc karty: dotknięcie karty, której nie da się teraz zagrać, tylko pokazuje opis; przy zagrywaniu opis stoi, póki karta jest zaznaczona
  const opisMocy = el => { const z = el && el.closest('#stol') && el.querySelector('.moc'), k = z && +z.dataset.k, m = z && moc(G, s, k, 0, !!z.dataset.stol); return m ? `<b>${m[3] || (z.dataset.kol ? C.kolor(C.S(k)) : C.karta(k))}</b> ${m[1].replace(/^[♣♦♥♠]:? /, "")}${m[2] === false ? ' (teraz nie zadziała)' : ''}` : ''; };
  document.addEventListener('click', e => {
    if (samo) { const b = e.target.closest('button'); if (b && !b.disabled && ['samDalej', 'samWstecz', 'samGraj', 'zamknij', 'motyw'].includes(b.dataset.a)) A[b.dataset.a](b); return; } // stół samouczka tylko do oglądania
    { const z = e.target.closest('.zk'), b = z && z.closest('button'); if (z && !z.closest('#okno') && (!b || b.getAttribute('aria-disabled'))) { dotk = opisKlimatu(G.id, z.dataset.z); return rysuj(); } }
    { const el = e.target.closest('.cel, .karta, .tk, .zad, .pp, .znk, .nagl'), o = opisMocy(el); if (o && (el.tagName !== 'BUTTON' || el.getAttribute('aria-disabled') || s.koniec || mysli || stoje())) { dotk = o; return rysuj(); } }
    const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.a) { if ($('okno').hidden) zMenu = false; return A[b.dataset.a] && A[b.dataset.a](b); } if (s.koniec || mysli || stoje() || kto(G, s) !== 0) return;
    if (b.dataset.poziom !== undefined) { poziom = poziom === b.dataset.poziom ? null : b.dataset.poziom; return rysuj(); }
    if (b.dataset.r !== undefined) { const r = G.ruchy(s).find(x => String(klucz(x)) === b.dataset.r); if (r !== undefined) mojRuch(r); return; }
    const t = b.dataset.t; if (!t) return; const L = G.ruchy(s), i = zazn.indexOf(t), om = opisMocy(b); if (i >= 0) { zazn.splice(i, 1); dotk = ''; } else if (podziel(G, s, L, zazn).mozna.has(t)) zazn.push(t); else return; // drugi raz to samo: odznacza
    const d = podziel(G, s, L, zazn);
    if (i < 0 && d.gotowy && d.pasuje.length === 1) return mojRuch(d.gotowy.r); info = ''; if (i < 0 && om) dotk = om; rysuj();
  });
  document.addEventListener('change', e => { const id = e.target.dataset.op; if (!id) return; const l = G.opcje.find(x => x.id === id).lista; wybor[id] = l[e.target.type === 'checkbox' ? +e.target.checked : e.target.selectedIndex][0]; odswiezOpcje(); });
  document.addEventListener('change', e => { if (e.target.dataset.pref) { ustawPref(e.target.dataset.pref, e.target.value); poziom = null; C.ustawFigury(figury()); } });
  poWstecz((co, doMenu) => { if (doMenu) okna.menu(true); else { zMenu = false; rysuj(); } }); // wstecz z podstrony Menu: z powrotem do Menu
  pilnujRozmiaru(); T = czytaj(PAM, null);
  try { if (!T || T.v !== (G.v || 1)) throw 0; if (!T.id) T.id = H.idStarego(T); start(); } catch { T = {}; nowa(domyslne(G)); }
  if (G.opcje && G.opcje.length) { const brak = G.opcje.filter(o => !(o.id in T.o)); for (const o of brak) T.o[o.id] = domyslne({ opcje: [o] })[o.id]; }
  { const k = czytaj(KOP, null); if (k && k.v === (G.v || 1)) { odl = T; T = k; try { start(); } catch { odlozKopie(); start(); } } } // kopia do ćwiczenia zostaje na stole po odświeżeniu
  window.gra = { G, samouczek: i => { if (!samo) okna.samouczek(); samo.i = i; rysuj(); }, krokow: SAMO ? SAM.wszystkie(SAMO).length : 0, stan: () => T, s: () => s, ziarno(z, o) { odlozKopie(); if (o) T = { ...T, id: H.noweId(), o, m: nowyMecz(G, o, z) }; delete T.m2; T.gotowe = false; T.ziarno = z; T.ruchy = []; zamknijOkno(); start(); dalej(); }, spokoj: () => !mysli, msPodp: 1500 }; // do testów
  dalej(); wejscie(); okna.menu(true); { const h = decodeURIComponent(location.hash); if (h.startsWith('#zasady')) { try { history.replaceState(history.state, '', location.pathname + location.search); } catch { /* bez historii */ } okna.zasady(h.split(':')[1]); } } document.addEventListener('visibilitychange', doKopii); document.addEventListener('ocena', doKopii); doKopii(); bezInternetu(G.id); // #zasady[:dodatek]: wejście z linku w cudzych zasadach // wejście zawsze przez Menu
}
