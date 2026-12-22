// Wspólny stół: przebieg, ekran, zapis, cofanie, bot w tle. Gra dostarcza same zasady.
//
// Gra (domyślny eksport pliku gry/<id>.js), wszystko na zwykłych danych (JSON), bez dostępu do ekranu:
//   id, nazwa, krotko, plik (zasady z katalogu gry/), wersja (co z tego jest w aplikacji)
//   opcje: [{ id, nazwa, lista: [[wartość, 'opis'], ...], dom }]   domyślna: dom albo pierwsza; testOpcje(o) -> czy test/gry.mjs ma grać to połączenie opcji (pomija bezsensowne)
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
//   automatWTle: automat liczy się w wątku bota (ciężki, np. przebudowa stołu), a ekran pokazuje, że bot myśli
//   wyjasnij(s, ja) -> ['html', ...]                          okno „?”: co znaczy to, co teraz na ekranie (zadania, przyciski, pojęcia)
//   uklady(s) -> [[nazwa, przykład, uwaga], ...]             okno „?”: ściąga układów na górze (wspolne/uklady.js; przykład np. '7♥ 7♣', figury J Q K A)
//   zaznacz(s, karty) -> ruch | null                            zamiast tokenów: gracz zaznacza dowolne karty z ręki, gra składa z nich ruch (null: nie da się)
//   sam(s): ruch gracza jest wymuszony i oczywisty (jedyny), gra go aplikacja
//   naraz(s): ruchy w tej kolejce są jednoczesne (GOPS): bot nie rozwija drzewa dla innych graczy, gra za nich szybki()
//   widok(s, ja, U, m) -> { info: [], gracze: { p: { nazwa, rola, info, karty } }, srodek, reka, pytanie }
//   zdarzenia(s, r, przed) -> ['html', ...]                    dodatkowe wpisy do dziennika po ruchu r (s już po ruchu, przed = s.ost sprzed ruchu)
//   etykieta(s, r), tokeny(s, r) -> ['k37', ...], kolumny(s), opis(s, r) -> tekst do dziennika, zapisHTML(m)
//   opis '' = ruch bez wpisu (całość podają zdarzenia), null = wpis domyślny; w grach „naraz” wybory po odkryciu muszą być w zdarzenia
//   cichy(s, r) -> ruch gracza, który nie czyści dziennika (samo zaznaczenie karty); tak samo działa ruch wymuszony (sam)
//   jawny(s, r, p) -> czy cudzy ruch wolno opisać etykietą (domyślnie: tekst tak, karta i obiekt, gdy ich karty widać na ekranie; naraz: nigdy)
//   poLewie(s, ja, kon) -> html: dopisek do „lewę bierze” w dzienniku i do lewy w przebiegu (np. dobranie z talonu); s po lewie, kon = koniec rozdania (wolno pokazać wszystko)
// Dziennik: każdy ruch bota (opis, etykieta albo „ruch zakryty”) i „lewę bierze”, do twojego następnego ruchu. Gdy s.pauza wzrosła od twojego ruchu,
// stół staje (Dalej / Cofnij), także gdy teraz twoja kolej: nic, co zrobił bot, nie znika bez obejrzenia.
import { tabelaUkladow } from './uklady.js';
import { $, bezInternetu, doSpisu, dopasuj, wejscie, dwaKolory, esc, figury, naglowek, okno, pilnujRozmiaru, poWstecz, pref, prefHTML, prz, stempel, ustawPref, zamknijOkno, zmienMotyw, znaczniki, pokrewne } from './ekran.js';
import { synchro } from './synchro.js';
import { los, noweZiarno } from './los.js'; import { klucz, kopia, kto, mysl } from './bot.js'; import * as C from './karty.js';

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
  if (G.zaznacz) { // gry, w których zaznacza się dowolne karty z ręki (wspinaczkowe): ruch składa G.zaznacz z zaznaczonych kart
    const przyciski = L.filter(r => typeof r === 'string'), m = zazn.length ? G.zaznacz(s, zazn.map(t => +t.slice(1))) : null; return { przyciski, pasuje: [], mozna: new Set(L.some(r => typeof r !== 'string') ? s.rece[s.tura].map(k => 'k' + k) : []), gotowy: m ? { r: m } : null }; }
  const zTokenem = [], przyciski = []; for (const r of L) { const t = tokeny(G, s, r); t ? zTokenem.push({ r, t }) : przyciski.push(r); }
  const zawiera = t => { const a = t.slice(); for (const z of zazn) { const i = a.indexOf(z); if (i < 0) return null; a.splice(i, 1); } return a; };
  const pasuje = zTokenem.map(x => ({ ...x, reszta: zawiera(x.t) })).filter(x => x.reszta), mozna = new Set(pasuje.flatMap(x => x.reszta)), gotowy = pasuje.find(x => !x.reszta.length);
  return { przyciski, pasuje, mozna, gotowy };
}
export function pomoce({ mozna = new Set(), zazn = [], podp = null, gram = false, imiona = null } = {}) {
  const cel = (t, h, kl = '') => { const z = zazn.includes(t), moze = gram && (mozna.has(t) || z), q = podp && podp.get(t); return `<button class="cel ${kl}${z ? ' zazn' : ''}${gram && !moze && mozna.size ? ' nie' : ''}${q && q.naj ? ' naj' : ''}" data-t="${t}" ${moze ? '' : 'aria-disabled="true"'}>${h}${q ? `<small>${q.tekst}</small>` : ''}</button>`; };
  const k = (x, kl = '') => cel('k' + x, C.S(x) === 4 ? '★' : C.ranga(C.R(x)), `karta k${C.S(x) === 4 ? 3 : C.S(x)} ${kl}`), kz = (x, kl = '') => cel('k' + x, C.S(x) === 4 ? '★' : C.ranga(C.R(x)) + C.ZNAK[C.S(x)], `karta k${C.S(x) === 4 ? 3 : C.S(x)} ${kl}`);
  const KOL = [3, 2, 0, 1, 4];
  // ręka: karty w kolorach; grupa(k) przenosi kartę do innego koloru (walety jako atu), klik: karty do dotykania
  const reka = (t, { klik = true, grupa = C.S, sila = C.R, kolejnosc = KOL } = {}) => '<div class="karty">' + kolejnosc.map(c => { const g = t.filter(x => grupa(x) === c).sort((a, b) => sila(b) - sila(a)); if (!g.length) return ''; return `<div class="kolor">${c < 4 ? `<b class="k${c}">${C.ZNAK[c]}</b>` : ''}${g.map(x => klik ? (C.S(x) === c || C.S(x) === 4 ? k(x) : kz(x)) : `<span class="k${C.S(x) === 4 ? 3 : C.S(x)}">${C.S(x) === 4 ? '★' : C.ranga(C.R(x)) + (C.S(x) === c ? '' : C.ZNAK[C.S(x)])}</span>`).join('')}</div>`; }).join('') + '</div>';
  // karty w rzędzie, każda ze znakiem koloru
  const rzad = (t, kl = '') => `<div class="karty">${t.map(x => kz(x, kl)).join('')}</div>`;
  const lewa = (n, t, { bierze = -1, tura = -1, miejsca = null } = {}) => { const M = miejsca || ({ 2: 'sn', 3: 'swe', 4: 'swne' }[n] || ''); if (!M) return `<div class="lewa lista">${Array.from({ length: n }, (_, p) => { const x = t.find(y => y.p === p); return `<span class="${bierze === p ? 'bierze' : ''}"><small>${imiona?.[p] ?? NAZWY[n][p]}</small><br>${x ? C.karta(x.k) : tura === p ? '?' : '·'}</span>`; }).join('')}</div>`; return `<div class="lewa${n === 2 ? ' dwie' : ''}">${[...M].map((g, p) => { const x = t.find(y => y.p === p); return `<span class="${bierze === p ? 'bierze' : ''}" style="grid-area:${g}">${x ? C.karta(x.k) : tura === p ? '?' : ''}</span>`; }).join('')}</div>`; };
  // ręka odkryta po rozdaniu, jako tekst
  const tekst = (t, o = {}) => reka(t, { ...o, klik: false });
  return { cel, k, kz, reka, rzad, lewa, tekst, karta: C.karta, karty: C.karty, kolor: C.kolor };
}
// --- przebieg bieżącego rozdania jako tekst (pytanie do Claude'a i Gemini), z punktu widzenia gracza ja ---
// W trakcie rozdania: własne ruchy, cudze tylko jawne: karta z pełnej lewy, ruch z G.opis (ten i tak idzie do dziennika) albo G.jawny(s, r, p).
// Niepełnej lewy nie ma (jest na ekranie). Po końcu rozdania: wszystkie ruchy i ręce z początku (s.rozdane).
const tekstHTML = h => String(h).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
export function przebieg(G, m, ziarno, ruchy, ja = 0) {
  const f = odtworz(G, m, ziarno, ruchy), kon = !!f.koniec, s = G.rozdaj(m, los(ziarno)), karty = x => Array.isArray(x) && x.length && x.every(k => typeof k === 'number'), start = Array.isArray(s.rece) ? s.rece.map(x => karty(x) ? x.slice() : null) : [], N = nazwy(G, m), imie = p => N[p] || (s.dz ? 'dziadek' : 'gracz ' + p), w = []; let nr = 0, zakryte = 0;
  const domknij = () => { if (zakryte) w.push(`(${zakryte === 1 ? 'ruch niejawny' : zakryte + ' ruchy niejawne'})`); zakryte = 0; };
  for (const r of ruchy) {
    const p = s.tura, moj = (G.steruje ? G.steruje(s, p) : p) === ja, przed = s.ost, naraz = !!(G.naraz && G.naraz(s)), o = G.opis && (kon || moj || !naraz) ? G.opis(s, r) : '', e = typeof r === 'number' ? C.karta(r) : etykieta(G, s, r);
    const r0 = reka(s, ja); G.graj(s, r); const dr = doReki(r0, s, ja);
    const ma = l => Array.isArray(l) && l.some(x => x && x.k === r), lewa = typeof r !== 'number' ? '' : s.ost && s.ost !== przed && Array.isArray(s.lewa) && !s.lewa.length && ma(s.ost.lewa) ? 'koniec' : ma(s.lewa) ? 'w' : ''; // rdzeń gier lewowych (lewy.js)
    if (lewa === 'koniec') { domknij(); w.push(`Lewa ${++nr}: ${s.ost.lewa.map(x => `${imie(x.p)} ${tekstHTML(C.karta(x.k))}`).join(', ')}; bierze ${imie(s.ost.bierze)}${G.poLewie ? (d => d ? '; ' + tekstHTML(d) : '')(G.poLewie(s, ja, kon)) : ''}`); if (dr && !w.at(-1).includes(tekstHTML(dr).slice(8))) w.push(`${imie(ja)}: ${tekstHTML(dr)}`); continue; }
    if (lewa === 'w') continue;
    if (kon || moj || o || (!naraz && G.jawny && G.jawny(s, r, p))) { domknij(); w.push(`${imie(p)}: ${tekstHTML(o || e)}`); } else zakryte++;
    if (dr) { domknij(); w.push(`${imie(ja)}: ${tekstHTML(dr)}`); }
  }
  domknij();
  if (kon && s.lewa && s.lewa.length) w.push(`Niepełna lewa: ${s.lewa.map(x => `${imie(x.p)} ${tekstHTML(C.karta(x.k))}`).join(', ')}`);
  if (!w.length) return '';
  const R = Array.isArray(f.rozdane) && f.rozdane.some(karty) ? f.rozdane : start, rece = kon && R.some(karty) ? `Ręce na początku:\n${R.map((x, p) => karty(x) ? `${imie(p)}: ${tekstHTML(C.karty(C.sortuj(x)))}` : '').filter(Boolean).join('\n')}\n` : '';
  if (kon) { const o = G.wynik(f).opis; if (o) w.push(`Wynik: ${tekstHTML(String(o).replace(/<br>/g, '; '))}`); }
  return `${rece}Przebieg rozdania${kon ? '' : ' dotąd (cudze ruchy tylko jawne)'}:\n${w.join('\n')}`;
}
// wpis do dziennika po ruchu r gracza p (s już po ruchu): karta w lewie, koniec lewy, opis gry; ruch bota opisany etykietą tylko wtedy,
// gdy nie zdradza kart: tekst (przycisk) albo karty z ruchu widać teraz na ekranie gracza ja; inaczej „ruch zakryty”. '@' na początku = imię gracza.
// pre: etykieta i znaczniki ruchu policzone przed ruchem (przedRuchem), bo po nim faza gry może być inna
export const przedRuchem = (G, s, r) => { const naraz = !!(G.naraz && G.naraz(s)); try { return { e: typeof r === 'number' ? C.karta(r) : etykieta(G, s, r), t: tokeny(G, s, r) || [], naraz }; } catch { return { e: 'ruch', t: [], naraz }; } };
function wpisR(G, s, m, r, p, przed, o, moj, pre, ja = 0) {
  const N = nazwy(G, m), ma = l => Array.isArray(l) && l.some(x => x && x.k === r), w = [];
  if (typeof r === 'number' && s.ost && s.ost !== przed && Array.isArray(s.lewa) && !s.lewa.length && ma(s.ost.lewa)) { if (!moj || o) w.push('@' + C.karta(r) + (o ? ', ' + o : '')); w.push(`lewę bierze ${N[s.ost.bierze] || 'gracz ' + s.ost.bierze}${G.poLewie ? (d => d ? '; ' + d : '')(G.poLewie(s, ja, !!s.koniec)) : ''}`); return w; }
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
export function obraz(G, s, m, ja, st = {}) {
  const kon = s.koniec, gram = !kon && !st.mysli && kto(G, s) === ja, L = gram ? G.ruchy(s) : [], d = podziel(G, s, L, st.zazn || []), U = { ...pomoce({ ...d, zazn: st.zazn || [], podp: st.podp, gram, imiona: nazwy(G, m)?.map((_, p, t) => t[(p + ja) % t.length]) }), gram, zazn: st.zazn || [] }, w = G.widok(s, ja, U, m), N = nazwy(G, m);
  const M = G.miejsca ? G.miejsca(m) : MIEJSCA[m.n], gracze = {}; for (let i = 1; i < m.n; i++) { const p = (ja + i) % m.n, x = (w.gracze && w.gracze[p]) || {}; gracze[M[i - 1]] = `<div class="kto${!kon && s.tura === p ? ' tura' : ''}">${x.nazwa || (ja ? 'gracz ' + p : N[p])}${x.rola ? ' · ' + x.rola : ''}</div>${x.info ? `<div class="opis">${x.info}</div>` : ''}${x.karty || ''}`; }
  const ty = (w.gracze && w.gracze[ja]) || {};
  return { w, d, L, gram, gora: (w.info || []).map(x => `<span>${x}</span>`).join(''), gracze, srodek: w.srodek || '', reka: `<div class="kto${!kon && s.tura === ja ? ' tura' : ''}">${ty.nazwa || 'Ty'}${ty.rola ? ' · ' + ty.rola : ''}${ty.info ? ` · ${ty.info}` : ''}</div>${w.reka || ''}` };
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
// --- wątek bota: ten sam skrypt, uruchomiony bez strony ---
function watek(G) { self.onmessage = e => { const { id, m, ziarno, ruchy, ms, auto } = e.data; try { const d = odtworz(G, m, ziarno, ruchy); self.postMessage({ id, w: auto !== undefined ? { r: G.automat(d, los(auto)) } : mysl(G, d, { ms }) }); } catch (x) { self.postMessage({ id, blad: x.message }); } }; }

export function stolik(G) {
  if (typeof document === 'undefined') return watek(G);
  C.ustawFigury(figury()); const PAM = 'stolik-' + G.id, WYN = PAM + '-wyniki', czytaj = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } }, pisz = (k, x) => { try { localStorage.setItem(k, JSON.stringify(x)); } catch { /* bez pamięci też da się grać */ } };
  let T = null, s = null, gen = 0, poziom = null, zazn = [], podp = null, info = '', mysli = false, blad = '', pauza = 0, log = [], numer = 0, wynik = null;
  let W = null; const czeka = new Map();
  const bot = (ms, auto) => new Promise((ok, zle) => {
    if (!W) { W = new Worker(URL.createObjectURL(new Blob([$('kod').textContent], { type: 'text/javascript' }))); W.onmessage = e => { const c = czeka.get(e.data.id); czeka.delete(e.data.id); if (c) e.data.blad ? c[1](new Error(e.data.blad)) : c[0](e.data.w); }; W.onerror = e => { for (const c of czeka.values()) c[1](new Error(e.message || 'wątek nie wystartował')); czeka.clear(); W = null; }; }
    const id = ++numer; czeka.set(id, [ok, zle]); W.postMessage({ id, m: T.m, ziarno: T.ziarno, ruchy: T.ruchy, ms, auto });
  });
  const zapamietaj = () => pisz(PAM, T);
  function nowa(o) { const m = kolejnyMecz(G, o, T && T.m, !!(T && T.m) && (T.gotowe || szkoda())); T = { v: G.v || 1, o, m, ziarno: noweZiarno(), ruchy: [], ms: T ? T.ms : 800, gotowe: false, d: T && T.m ? Date.now() : 0 }; start(); } // d: ostatni ruch gracza (0 = świeży stół), dla kopii
  function start() { czysc(); log = []; wynik = null; s = odtworz(G, T.m, T.ziarno, T.ruchy); pauza = s.pauza || 0; if (T.gotowe) wynik = G.wynik(s); }
  function czysc() { poziom = null; zazn = []; podp = null; info = ''; blad = ''; mysli = false; }
  let czekaNowa = null, zMenu = false; const trwa = () => !!(T.ruchy.length || T.m.nr) && !(T.gotowe && koniecMeczu()); // rozpoczęta gra (może być tylko z ruchami botów za oknem opcji)
  const szkoda = () => trwa() && (T.m.nr > 0 || moznaCofnac()); // jest co stracić: mój ruch albo skończone rozdanie
  const mecz = () => T.gotowe ? T.m2 : T.m, koniecMeczu = () => T.gotowe ? G.koniecMeczu(T.m2) : null;

  async function dalej() {
    const g = ++gen; czysc();
    try {
      for (;;) {
        if (s.koniec) { if (!T.gotowe) { T.m2 = kopia(T.m); wynik = zamknij(G, T.m2, s); T.gotowe = true; const k = koniecMeczu(); if (k) zapiszWynik(k); zapamietaj(); doKopii(); } zapamietaj(); rysuj(); return; }
        zapamietaj(); rysuj(); if (stoje()) return; // np. lewa albo tura bota czeka na obejrzenie
        if (kto(G, s) === 0) { if (G.sam && G.sam(s)) { zagraj(G.ruchy(s)[0], true); continue; } return; }
        const z = (T.ziarno + T.ruchy.length * 7919) >>> 0; let r = null; if (G.automat && G.automatWTle) { mysli = true; rysuj(); const w = await bot(T.ms, z); if (g !== gen) return; mysli = false; r = w.r; } else if (G.automat) r = G.automat(s, los(z));
        if (r === null || r === undefined || r === false) { mysli = true; rysuj(); const w = await bot(T.ms); if (g !== gen) return; mysli = false; r = w.r; }
        zagraj(r);
      }
    } catch (x) { if (g === gen) { mysli = false; blad = x.message; console.warn(x.stack || x.message); rysuj(); } }
  }
  // dziennik: co zrobiły boty od twojego ostatniego ruchu (i kto wziął lewę); zostaje na ekranie do twojego ruchu
  function zagraj(r, sam = false) { const p = s.tura, moj = kto(G, s) === 0; if (moj && !sam && !(G.cichy && G.cichy(s, r))) log = []; const N = nazwy(G, T.m), o = G.opis && G.opis(s, r), przed = s.ost, pre = moj ? null : przedRuchem(G, s, r), r0 = reka(s, 0); T.ruchy.push(r); if (moj && !sam) T.d = Date.now(); G.graj(s, r); if (moj && !sam) pauza = s.pauza || 0;
    const t = wpis(G, s, T.m, r, p, przed, o, moj, pre, 0, r0); if (t) log.push(...t.map(x => x.replace(/^@/, (N[p] || (s.dz ? 'dziadek' : 'gracz ' + p)) + ': '))); if (log.length > 24) log.splice(0, log.length - 24); }
  function mojRuch(r) { const przed = s.pauza || 0; zagraj(r); pauza = przed; if (G.bezPauzy) pauza = s.pauza || 0; zazn = []; podp = null; dalej(); }
  function cofnij() {
    T.d = Date.now();
    if (T.gotowe) { const k = koniecMeczu(); if (k) { const a = czytaj(WYN, []), i = T.zapis ? a.findLastIndex(x => x.d === T.zapis) : a.length - 1; if (i >= 0) skresl(a.splice(i, 1)); pisz(WYN, a); } delete T.zapis; T.gotowe = false; delete T.m2; wynik = null; }
    let n = T.ruchy.length - 1; const t = G.rozdaj(T.m, los(T.ziarno)), moje = []; for (let i = 0; i <= n; i++) { if (kto(G, t) === 0 && G.ruchy(t).length > 1) moje.push(i); G.graj(t, T.ruchy[i]); }
    if (!moje.length) n = -1; else n = moje.at(-1); if (n < 0) return dalej(); T.ruchy.length = n; start(); pauza = s.pauza || 0; dalej();
  }
  const moznaCofnac = () => { const t = G.rozdaj(T.m, los(T.ziarno)); for (const r of T.ruchy) { if (kto(G, t) === 0 && G.ruchy(t).length > 1) return true; G.graj(t, r); } return false; };
  function nastepne() { if (!T.gotowe) return; if (koniecMeczu()) return okna.menu(); T.m = T.m2; delete T.m2; T.gotowe = false; T.ziarno = noweZiarno(); T.ruchy = []; T.d = Date.now(); start(); dalej(); }
  // kopia na GitHubie (synchro.js): po wejściu, po rozdaniu, przy wyjściu i powrocie na stronę; nowszy stan z innego urządzenia wchodzi na stół
  async function doKopii() { const w = await synchro([G.id, 'oceny']); if (!w || !w.pobrane.length) return; const n = czytaj(PAM, null), st = T; if (n && n.v === (G.v || 1) && JSON.stringify(n) !== JSON.stringify(T)) { T = n; try { start(); } catch { T = st; start(); } dalej(); } if ($('okno').dataset.co === 'menu') okna.menu(true); }
  const USU = PAM + '-usuniete', skresl = a => pisz(USU, [...czytaj(USU, []), ...a.map(x => x.d)]); // usunięte wyniki: żeby nie wróciły z kopii
  function zapiszWynik(k) { const a = czytaj(WYN, []); T.zapis = stempel(); if (czytaj(USU, []).includes(T.zapis)) pisz(USU, czytaj(USU, []).filter(x => x !== T.zapis)); a.push({ d: T.zapis, o: T.o, w: k.wygrana, t: k.tekst, p: T.m2.punkty }); pisz(WYN, a.slice(-300)); }

  async function podpowiedz() {
    const g = gen; info = 'Liczę…'; rysuj(); let w; try { w = await bot(Math.max(1500, T.ms * 2)); } catch (x) { if (g === gen) { info = 'Nie udało się policzyć: ' + esc(x.message); rysuj(); } return; } if (g !== gen) return;
    podp = new Map(); const naj = w.r, t = tokeny(G, s, naj); if (t) for (const x of t) podp.set(x, { naj: true, tekst: '' }); else podp.set('r' + klucz(naj), { naj: true, tekst: '' });
    const f = typeof G.jednostka === 'function' ? G.jednostka(s) : G.jednostka || 'punkty', wart = w.oceny.filter(x => x.n > 3); if (!G.bezOcen) for (const x of wart) { const t = tokeny(G, s, x.r), k = t ? (t.length === 1 ? t[0] : null) : 'r' + klucz(x.r); if (k) podp.set(k, { naj: klucz(x.r) === klucz(naj), tekst: wart.some(y => Math.abs(y.sr) >= 30) ? String(Math.round(x.sr)) : x.sr.toFixed(1).replace('.', ',').replace('-0,0', '0,0') }); }
    info = `Najlepiej: <b>${nazwaRuchu(naj)}</b>.${w.n && !G.bezOcen && wart.length > 1 ? ` Liczby: przewaga na koniec rozdania (${f}), średnio z ${w.n} prób bez podglądania.` : ''}`; rysuj();
  }
  const nazwaRuchu = r => typeof r === 'number' ? C.karta(r) : etykieta(G, s, r);

  const tytul = () => `${G.nazwa} · ${G.tytul ? G.tytul(mecz(), s) : `Rozdanie ${T.m.nr + 1}`}`;
  // postój: od twojego ostatniego ruchu stało się coś wartego obejrzenia (koniec lewy, koniec tury bota...): czeka na Dalej, także gdy teraz twój ruch
  const stoje = () => !s.koniec && (s.pauza || 0) !== pauza && !mysli;
  function rysuj() {
    dwaKolory(G.dwaKolory && G.dwaKolory(T.o) ? true : undefined); const o = obraz(G, s, T.m, 0, { zazn, podp, mysli: mysli || stoje() }), b = document.body; b.className = `gra-${G.id} graczy-${T.m.n}${s.koniec ? ' koniec' : ''}`;
    $('gora').innerHTML = naglowek(tytul(), o.gora, '<button class="menu" data-a="wyjasnij" aria-label="Wyjaśnij">?</button>');
    for (const id of ['N', 'N2', 'W', 'E']) { $(id).innerHTML = o.gracze[id] || ''; $(id).hidden = o.gracze[id] === undefined; }
    $('S').innerHTML = o.reka; $('srodek').innerHTML = (s.koniec ? koncowka() : '') + o.srodek; $('srodek').hidden = !$('srodek').innerHTML;
    let h = blad ? `<div class="info"><b>Coś poszło nie tak:</b> ${esc(blad)} <button data-a="ponow">Spróbuj jeszcze raz</button></div>` : ''; const stoi = stoje();
    if (log.length) h += `<div class="info log">${log.join(' · ')}</div>`;
    h += `<div class="info">${info || (mysli ? `${nazwy(G, T.m)[s.tura]} myśli…` : o.gram ? o.w.pytanie || 'Twój ruch.' : stoi && o.w.stop ? o.w.stop : '')}</div>`;
    if (o.gram && o.d.przyciski.length) { const kol = G.kolumny ? G.kolumny(s) : 0, M = G.kolejnoscMian || 'CDHSN', lic = r => kol && /^\d+[CDHSN]$/.test(r);
      const guzik = r => { const q = podp && podp.get('r' + klucz(r)); return `<button data-r="${esc(klucz(r))}" class="${q && q.naj ? 'naj' : ''}" ${lic(r) ? `style="grid-column:${M.indexOf(r.at(-1)) + 1}"` : ''}>${etykieta(G, s, r)}${q && q.tekst ? `<small>${q.tekst}</small>` : ''}</button>`; }, P = o.d.przyciski, sa = P.some(lic), poza = sa ? P.filter(r => !lic(r)) : [], siatka = sa ? P.filter(lic) : P;
      if (poza.length) h += `<div class="rzad">${poza.map(guzik).join('')}</div>`;
      if (sa && pref('licytacja') === 'kompakt') { const wys = [...new Set(siatka.map(r => r.slice(0, -1)))]; if (!wys.includes(poziom)) poziom = null; const naj = podp && siatka.find(r => (podp.get('r' + klucz(r)) || {}).naj);
        h += `<div class="kompakt"><div>${wys.map(w => `<button data-poziom="${w}" class="${poziom === w ? 'glowny' : ''}${naj && naj.slice(0, -1) === w ? ' naj' : ''}">${w}</button>`).join('')}</div><div>${[...M].slice(0, kol).map(c => { const r = poziom && siatka.find(x => x === poziom + c); return `<button ${r ? `data-r="${esc(klucz(r))}"` : 'disabled'} class="${r && naj === r ? 'naj' : ''}">${c === 'N' ? 'BA' : C.kolor('CDHS'.indexOf(c))}</button>`; }).join('')}</div></div>`; }
      else h += `<div class="${kol ? 'odzywki' : 'rzad'}" ${kol ? `style="grid-template-columns:repeat(${kol},1fr);margin-top:calc(6px * var(--u))"` : ''}>${siatka.map(guzik).join('')}</div>`; }
    const potw = zazn.length && o.d.gotowy; h += '<div class="rzad">' + (s.koniec ? prz(koniecMeczu() ? 'nowa' : 'nastepne', koniecMeczu() ? 'Nowa gra' : 'Dalej', 1) + prz('zapis', 'Zapis') : '') + (potw ? prz('potwierdz', G.potwierdz ? G.potwierdz(s, o.d.gotowy.r) : 'Zagraj', 1) : '') + (zazn.length ? prz('odznacz', 'Odznacz') : '') + (stoi ? prz('dalej', 'Dalej', 1) : '') + (o.gram && o.L.length > 1 ? prz('podpowiedz', 'Podpowiedź') : '') + (moznaCofnac() && !mysli ? prz('cofnij', 'Cofnij') : '') + '</div>';
    $('panel').innerHTML = h; dopasuj((s.koniec ? 'k' : G.etap ? G.etap(s) : 'g') + T.ziarno);
  }
  function koncowka() { const k = koniecMeczu(), N = nazwy(G, T.m); return `<div class="wynik">${wynik.opis || ''}${k ? `<br><strong>${k.tekst}</strong>` : ''}${G.bezPunktow ? '' : `<br>${N.map((x, i) => G.punktyNazwa ? G.punktyNazwa(T.m2, i) : `${x} <b>${T.m2.punkty[i]}</b>`).filter(Boolean).join(', ')}`}</div>`; }

  const wartosci = () => (G.opcje || []).map(o => { const x = o.lista.find(y => String(y[0]) === String(T.o[o.id])); return x ? x[1] : ''; }).filter(Boolean).join(', ');
  const dodatki = () => [...document.querySelectorAll('script.dodatek')].map(e => [e.dataset.plik, e.textContent]), zasadyTekst = () => [$('zasady') ? $('zasady').textContent : '', ...dodatki().map(([f, t]) => `DODATEK ${f}\n${t}`)].join('\n\n');
  const linkuj = t => { const L = (window.DANE && window.DANE.linki) || {}, pl = location.protocol === 'file:'; return esc(t).replace(/[\w-]+\.txt/g, f => { const h = L[f]; if (!h) return f; if (h[0] === '#') return `<a href="${h}" data-skok="${esc(f)}">${f}</a>`; const [u, x] = h.split('#'); return `<a href="${esc((pl ? u + 'index.html' : u) + '#' + x)}">${f}</a>`; }); };
  const skocz = f => { const e = document.getElementById('dod-' + f); if (e) e.scrollIntoView(); };
  document.addEventListener('click', e => { const a = e.target.closest('a[data-skok]'); if (!a) return; e.preventDefault(); skocz(a.dataset.skok); }); // w obrębie okna zasad, bez wpisu w historii
  const okna = {
    // Menu = strona główna gry: tu się wchodzi ze spisu, tu wracają podstrony (przebieg, zapis, wyniki, zasady); opcje i Nowa gra tutaj
    menu(x) { zMenu = true; okno('menu', `<h2>${G.nazwa}</h2><p>${G.krotko}${wartosci() ? `<br>Teraz: ${wartosci()}.` : ''}</p>${znaczniki()}${pokrewne()}${trwa() ? `<div class="rzad lewo">${prz('wznow', 'Wznów aktualną grę', 1)}</div>` : ''}${(G.opcje || []).map(o => `<label>${o.nazwa}: <select data-op="${o.id}">${o.lista.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(T.o[o.id]) ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`).join('')}<div class="rzad lewo">${prz('graj', 'Nowa gra', !trwa())}</div><div class="rzad lewo">${prz('przebieg', 'Przebieg rozdania')}${prz('zapis', 'Zapis gry')}${prz('wyniki', 'Wyniki')}${prz('zasady', 'Zasady')}</div>${prefHTML()}<label>Namysł bota: <select id="ms">${[[300, 'krótki (0,3 s)'], [800, 'zwykły (0,8 s)'], [2500, 'długi (2,5 s)']].map(([v, t]) => `<option value="${v}" ${v === T.ms ? 'selected' : ''}>${t}</option>`).join('')}</select></label><p><small>Wersja ${window.WERSJA}.</small></p>`, { wpis: x === true ? 0 : 1 }); }, // x === true: bez wpisu w historii (wejście, powrót z podstrony)
    nowa() { okna.menu(); }, // „Nowa gra” po końcu meczu: Menu z opcjami
    zapis() { const m = mecz(), N = nazwy(G, m); okno('zapis', `<h2>Zapis</h2>${G.zapisHTML ? G.zapisHTML(m) : `<table><tr><th></th>${N.map(x => `<th>${x}</th>`).join('')}</tr>${m.historia.map((p, i) => `<tr><td>${i + 1}.</td>${p.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}<tr><th>razem</th>${m.punkty.map(x => `<th>${x}</th>`).join('')}</tr></table>`}`); },
    // przebieg bieżącego rozdania: ten sam tekst, który idzie do Claude'a i Gemini (w trakcie cudze ruchy tylko jawne)
    przebieg() { const x = przebieg(G, T.m, T.ziarno, T.ruchy, 0); okno('przebieg', `<h2>Przebieg rozdania</h2>${x ? `<div class="rzad lewo">${prz('kopiujPrzebieg', 'Kopiuj')}</div><p id="kopia"></p><div class="zasady">${esc(x)}</div>` : '<p>Jeszcze nic się nie wydarzyło.</p>'}`); },
    // zasady z linkami: nazwy plików zasad innych gier i dodatków (window.DANE.linki); dodatki (np. rozszerzenia) pod spodem; cel: plik dodatku, do którego przewinąć
    zasady(cel) { okno('zasady', `<h2>Zasady</h2><p><b>W aplikacji:</b> ${G.wersja}</p><div class="zasady">${linkuj($('zasady').textContent)}</div>${dodatki().map(([f, t]) => `<h3 id="dod-${esc(f)}">Dodatek: ${esc(f)}</h3><div class="zasady">${linkuj(t)}</div>`).join('')}`); if (typeof cel === 'string') skocz(cel); },
    // „?”: objaśnienie bieżącej sytuacji, a gdy to nie wystarczy, pytanie do Claude'a (Claude Code z tym repozytorium: czyta zasady i kod gry)
    wyjasnij() { zMenu = false; const o = obraz(G, s, T.m, 0, { mysli }), lista = G.wyjasnij ? G.wyjasnij(s, 0, T.m) : [], przyc = o.gram ? o.d.przyciski.map(r => etykieta(G, s, r)) : [];
      okno('wyjasnij', `${G.uklady ? `<h2>Układy</h2>${tabelaUkladow(G.uklady(s))}` : ''}<h2>Co tu się dzieje</h2>${o.w.pytanie ? `<p>${o.w.pytanie}</p>` : ''}${lista.length ? `<ul>${lista.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${przyc.length ? `<p>Możesz teraz: ${przyc.join(', ')}.</p>` : ''}<p><b>W aplikacji:</b> ${G.wersja}</p><div class="rzad lewo">${prz('zasady', 'Pełne zasady')}</div>
        <h2>Zapytaj Claude'a lub Gemini</h2><p>Claude Code otworzy się z tym repozytorium: przeczyta zasady gry i zobaczy ekran oraz przebieg tego rozdania (cudze ruchy tylko te, które widać; po końcu rozdania wszystko). Bardzo długi przebieg nie zmieści się w linku: wtedy Kopiuj i wklej.</p><textarea id="pytanie" rows="3" placeholder="np. co znaczy to zadanie?"></textarea><div class="rzad lewo"><a id="doClaude" class="przycisk" target="_blank" rel="noopener" href="${esc(linkClaude(''))}">Zapytaj Claude'a</a>${prz('doGemini', 'Zapytaj Gemini')}${prz('kopiujPytanie', 'Kopiuj')}</div><p id="kopia"></p><p class="drobne">Gemini nie przyjmuje pytania z linku: przycisk kopiuje je ze stanem gry i pełnymi zasadami, a potem otwiera Gemini. Wklej tam (Ctrl+V).</p>`); },
    wyniki() { const a = czytaj(WYN, []), w = a.filter(x => x.w === true).length, r = a.filter(x => x.w === null).length; okno('wyniki', `<h2>Wyniki</h2>${a.length ? `<p>Skończonych gier ${a.length}, wygranych <b>${w}</b>${r ? `, remisów ${r}` : ''}.</p><table>${a.slice().reverse().slice(0, 60).map((x, i) => `<tr><td>${+x.d.slice(6, 8)}.${x.d.slice(4, 6)} ${x.d.slice(9, 11)}:${x.d.slice(11, 13)}</td><td>${x.t}</td><td style="width:1%"><button data-a="usunWynik" data-i="${a.length - 1 - i}" aria-label="Usuń ten wynik">Usuń</button></td></tr>`).join('')}</table><div class="rzad lewo">${prz('usunWyniki', 'Usuń wszystkie')}</div>` : '<p>Jeszcze nic: skończone gry zapisują się same.</p>'}`); },
  };
  const opisSytuacji = (zPrzebiegiem = true) => { const t = x => ($(x) ? $(x).innerText : '').replace(/\s*\n\s*/g, ' ').trim(); return [`Gra: ${G.nazwa}. Ustawienia: ${wartosci() || 'domyślne'}.`, `Ekran:\n${t('gora')}\n${[...['N', 'N2', 'W', 'E']].map(t).filter(Boolean).join('\n')}\n${t('srodek')}\n${t('S')}\n${t('panel')}`, zPrzebiegiem ? przebieg(G, T.m, T.ziarno, T.ruchy, 0) : '(Przebieg rozdania jest za długi na link: wkleję go w rozmowie.)'].filter(Boolean).join('\n\n'); };
  const promptClaude = (q, zPrzebiegiem = true) => `Gram w aplikacji Stolik. ${opisSytuacji(zPrzebiegiem)}\n\nPytanie: ${q || '(wpiszę w rozmowie)'}\n\n${CEL} Zasady: gry/${G.plik} (sekcje o symulacji pomiń), a co aplikacja upraszcza: ${G.wersja} Niczego nie zmieniaj w repozytorium.`;
  // cel pytania: zrozumieć grę i grać lepiej (nie szukać błędów aplikacji); zasady bez sekcji o symulacji i poprawkach
  const CEL = 'Odpowiedz krótko po polsku, prostym językiem: wyjaśnij, co się tu dzieje i dlaczego, a jeśli to pasuje, podpowiedz, jak grać lepiej.';
  const promptGemini = q => `Gram w aplikacji Stolik (${location.href.split('?')[0]}). ${opisSytuacji()}\n\nPytanie: ${q || '(dopiszę poniżej)'}\n\n${CEL} Opieraj się na zasadach poniżej.\n\nW aplikacji: ${G.wersja}\n\nZASADY:\n${dlaGracza(zasadyTekst())}`;
  const LINK_MAX = 7000, linkClaude = q => { const u = x => `https://claude.ai/code?prompt=${encodeURIComponent(x)}&repositories=${encodeURIComponent('sergiusz-woznicki/gry-karty')}`, l = u(promptClaude(q)); return l.length <= LINK_MAX ? l : u(promptClaude(q, false)); }; // długi przebieg nie mieści się w linku: wtedy tylko ekran, całość przez Kopiuj
  document.addEventListener('input', e => { if (e.target.id === 'pytanie' && $('doClaude')) $('doClaude').href = linkClaude(e.target.value); });
  const A = { ...okna, usunWynik(b) { const a = czytaj(WYN, []); skresl(a.splice(+b.dataset.i, 1)); pisz(WYN, a); okna.wyniki(); doKopii(); }, usunWyniki() { okno('usun', `<h2>Usunąć wszystkie wyniki?</h2><p>${G.nazwa}: ${czytaj(WYN, []).length}. Nie da się ich przywrócić.</p><div class="rzad lewo">${prz('usunTak', 'Tak, usuń', 1)}${prz('wyniki', 'Nie, wróć')}</div>`); }, usunTak() { skresl(czytaj(WYN, [])); pisz(WYN, []); okna.wyniki(); doKopii(); }, kopiujPrzebieg() { const t = przebieg(G, T.m, T.ziarno, T.ruchy, 0) || ''; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { $('kopia').textContent = 'Skopiowane do schowka.'; }, () => { $('kopia').textContent = 'Nie udało się skopiować.'; }); }, kopiujPytanie() { const t = promptClaude($('pytanie') ? $('pytanie').value : ''); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { $('kopia').textContent = 'Skopiowane: wklej w rozmowie z Claude’em.'; }, () => { $('kopia').textContent = 'Nie udało się skopiować.'; }); }, doGemini() { const t = promptGemini($('pytanie') ? $('pytanie').value : ''), k = navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject(), w = window.open('https://gemini.google.com/app', '_blank', 'noopener'); k.then(() => { $('kopia').textContent = 'Skopiowane: wklej w Gemini (Ctrl+V).'; }, () => { $('kopia').textContent = 'Nie udało się skopiować: użyj „Kopiuj”.'; }); return w; }, zamknij() { if (zMenu && $('okno').dataset.co !== 'menu') return okna.menu(true); if (doSpisu()) return; zMenu = false; zamknijOkno(); rysuj(); }, wznow() { zMenu = false; zamknijOkno(); rysuj(); }, motyw() { zmienMotyw(); rysuj(); }, podpowiedz, cofnij, nastepne, ponow: () => dalej(), dalej() { pauza = s.pauza || 0; dalej(); }, odznacz() { zazn = []; rysuj(); },
    potwierdz() { const d = podziel(G, s, G.ruchy(s), zazn); if (d.gotowy) mojRuch(d.gotowy.r); },
    graj() { const o = { ...T.o }; for (const e of document.querySelectorAll('[data-op]')) { const l = G.opcje.find(x => x.id === e.dataset.op).lista; o[e.dataset.op] = l[e.selectedIndex][0]; } if (szkoda()) { czekaNowa = o; return okno('pewno', `<h2>Zacząć nową grę?</h2><p>Trwająca gra przepadnie, nie da się jej przywrócić.</p><div class="rzad lewo">${prz('grajTak', 'Tak, nowa gra', 1)}${prz('menu', 'Nie, wróć do menu')}</div>`); } zMenu = false; zamknijOkno(); nowa(o); dalej(); },
    grajTak() { const o = czekaNowa || { ...T.o }; czekaNowa = null; zMenu = false; zamknijOkno(); nowa(o); dalej(); } };
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.a) { if ($('okno').hidden) zMenu = false; return A[b.dataset.a] && A[b.dataset.a](b); } if (s.koniec || mysli || stoje() || kto(G, s) !== 0) return;
    if (b.dataset.poziom !== undefined) { poziom = poziom === b.dataset.poziom ? null : b.dataset.poziom; return rysuj(); }
    if (b.dataset.r !== undefined) { const r = G.ruchy(s).find(x => String(klucz(x)) === b.dataset.r); if (r !== undefined) mojRuch(r); return; }
    const t = b.dataset.t; if (!t) return; const L = G.ruchy(s), i = zazn.indexOf(t); if (i >= 0) zazn.splice(i, 1); else if (podziel(G, s, L, zazn).mozna.has(t)) zazn.push(t); else return; // drugi raz to samo: odznacza
    const d = podziel(G, s, L, zazn);
    if (i < 0 && d.gotowy && d.pasuje.length === 1) return mojRuch(d.gotowy.r); info = ''; rysuj();
  });
  document.addEventListener('change', e => { if (e.target.id === 'ms') { T.ms = +e.target.value; zapamietaj(); } if (e.target.dataset.pref) { ustawPref(e.target.dataset.pref, e.target.value); poziom = null; C.ustawFigury(figury()); } });
  poWstecz((co, doMenu) => { if (doMenu) okna.menu(true); else { zMenu = false; rysuj(); } }); // wstecz z podstrony Menu: z powrotem do Menu
  pilnujRozmiaru(); T = czytaj(PAM, null);
  try { if (!T || T.v !== (G.v || 1)) throw 0; start(); } catch { T = { ms: (T && T.ms) || 800 }; nowa(domyslne(G)); }
  if (G.opcje && G.opcje.length) { const brak = G.opcje.filter(o => !(o.id in T.o)); for (const o of brak) T.o[o.id] = domyslne({ opcje: [o] })[o.id]; }
  window.gra = { G, stan: () => T, s: () => s, ziarno(z, o) { if (o) T = { ...T, o, m: nowyMecz(G, o, z) }; delete T.m2; T.gotowe = false; T.ziarno = z; T.ruchy = []; zamknijOkno(); start(); dalej(); }, spokoj: () => !mysli }; // do testów
  dalej(); wejscie(); okna.menu(true); { const h = decodeURIComponent(location.hash); if (h.startsWith('#zasady')) { try { history.replaceState(history.state, '', location.pathname + location.search); } catch { /* bez historii */ } okna.zasady(h.split(':')[1]); } } document.addEventListener('visibilitychange', doKopii); document.addEventListener('ocena', doKopii); doKopii(); bezInternetu(G.id); // #zasady[:dodatek]: wejście z linku w cudzych zasadach // wejście zawsze przez Menu
}
