// Skat: jeden przeciw dwóm, walety jako najwyższe atuty; wersja odchudzona (na lewy) i pełna (na oczka, licytacja w rozmowach). Zasady: gry/wybrane/tt-skat.txt.
import { S, R, talia, kolor, karty, lew as lewT, ile, usun, oczka, sumaOczek, silaSkat, wynikPartii } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js';
import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaKarta, szybkaNaOczka, srodekLewy } from '../wspolne/lewy.js'; import { nowaLicytacja, licytuj, zOdz, odz, punktyPB, opisKontraktu, zgodnyUklad, slowa, wycena, rozsadne, szybkaOdzywka } from '../wspolne/licytacja.js';
const T32 = talia(7), N3 = ['Ty', 'Lewy', 'Prawy'], WALET = [3, 0, 1, 2]; // ♣ > ♠ > ♥ > ♦
export const BAZA = [12, 9, 10, 11, 24], LICZBY = [...new Set([23, 35, 46, 59, ...BAZA.flatMap((b, i) => Array.from({ length: i < 4 ? 17 : 10 }, (_, j) => b * (j + 2)))])].sort((a, b) => a - b);
const MIANA = 'CDHSN', ODZ = [6, 7, 8, 9, 10].flatMap(w => [...(w === 9 ? ['Null'] : []), ...[...MIANA].map(m => w + m)]), NULL = -1; // atu: 0-3, 4 Grand, -1 Null
const nazwaGry = s => s.atu === NULL ? 'Null' + (s.odkryty ? ' odkryty' : '') : s.atu === 4 ? 'Grand' : kolor(s.atu);
const moje12 = s => [...s.rece[s.gracz], ...s.zagrane[s.gracz], ...s.skat];
/** Szczyty: ile kolejnych najwyższych atutów od ♣W jest w kartach (albo ilu brak). */
export function szczyty(t, atu) { const A = [0, 3, 2, 1].map(c => c * 16 + 11).concat(atu < 4 ? [14, 10, 13, 12, 9, 8, 7].map(r => atu * 16 + r) : []), ma = t.includes(A[0]); let n = 0; while (n < A.length && t.includes(A[n]) === ma) n++; return n; }
const punktySam = s => sumaOczek(s.lewyKart[s.gracz]) + sumaOczek(s.skat);
export function wartosc(s, koniec = true) { if (s.atu === NULL) return s.odkryty ? (s.reka ? 59 : 46) : s.reka ? 35 : 23; const p = koniec ? punktySam(s) : 0; return BAZA[s.atu] * (1 + szczyty(moje12(s), s.atu) + (s.reka ? 1 : 0) + (p >= 90 ? 1 : 0) + (koniec && s.lewy[s.gracz] === 10 ? 1 : 0)); }
function start(s, p) { s.gracz = p; s.tura = p; if (s.lekki) { s.faza = 'odklada'; s.rece[p].push(...s.skat); s.skat = []; } else s.faza = 'skat'; }
function graj1(s, atu) { s.atu = atu; s.faza = 'gra'; s.tura = s.przodek; }
// rozmowy: pod podaje liczby, odp trzyma albo pasuje; po pierwszej rozmowie zostaje jeden i rozmawia z nim tył
function zostaje(s, x) { const l = s.lic, tyl = (s.przodek + 2) % 3; l.czeka = false; if (l.etap === 1) { Object.assign(l, { etap: 2, pod: tyl, odp: x }); s.tura = tyl; } else if (l.ile) start(s, x); else { l.etap = 3; l.pod = x; s.tura = x; } }
const WAGI = [[.55, .51, .17, .63, .16, .07], [.34, .14, .42, .76, .3, .11]], wyceniacz = r => m => wycena(r, m, WAGI, true) + .3, nadajeNull = r => ile(r, k => R(k) > 11) + ile(r, k => R(k) > 9) <= 5;
// wnioski z licytacji: kto podawał liczby, ma walety; po nazwaniu gry samotny ma jej kolor; Null: same niskie
const slowa2 = (s, kto) => { const w = s.lekki ? slowa(s.lic, kto, 3) : [0, 1, 2].filter(p => p !== kto && s.lic.odz.some(x => x.p === p)).map(p => ({ p, m: s.lic.odz.some(x => x.p === p && x.o !== 'pas') ? 4 : null })); return s.atu === null ? w : w.map(x => x.p === s.gracz ? { p: x.p, m: s.atu === NULL ? null : s.atu } : x); };
const G = {
  id: 'skat', nazwa: 'Skat', krotko: 'Jeden przeciw dwóm: licytacja, dwie karty ze środka, walety najwyższe', plik: 'wybrane/tt-skat.txt',
  wersja: '3 osoby, 9 rozdań. Odchudzony: na lewy, punktacja półbrydża, obaj obrońcy dostają punkty obrońcy. Pełny: na oczka, licytacja w dwóch rozmowach, gra z ręki, szczyty, punktacja turniejowa (Seeger, do wyłączenia); wartość gry liczy aplikacja. Samotny po skacie odkłada dwie karty, a potem (w pełnym) nazywa grę.',
  opcje: [{ id: 'wersja', nazwa: 'Wersja', lista: [['lekki', 'odchudzony, na lewy'], ['pelny', 'pełny, na oczka']] }, { id: 'liczenie', nazwa: 'Punktacja pełnego', lista: [['seeger', 'turniejowa (Seeger): wygrana +50, przegrana -50 i obrońcom po 40'], ['zwykla', 'sama wartość gry']] }],
  mecz: (o, l) => ({ n: 3, start: Math.floor(l() * 3) }),
  kolorKarty: (s, k) => s.atu !== NULL && R(k) === 11 && s.atu !== null ? s.atu : S(k), silaKarty: (s, k) => s.atu === NULL ? R(k) : R(k) === 11 ? 20 + WALET[S(k)] : silaSkat(k),
  rozdaj(m, los) {
    const t = tasuj(T32.slice(), los), przodek = (m.start + m.nr) % 3, s = Object.assign(nowaGraLewowa([t.slice(0, 10), t.slice(10, 20), t.slice(20, 30)], null, przodek), { przodek, lekki: m.o.wersja === 'lekki', seeger: m.o.liczenie !== 'zwykla', skat: t.slice(30), gracz: null, reka: false, odkryty: false, K: 0, zagrane: [[], [], []], lewyKart: [[], [], []], faza: 'licytacja' });
    if (s.lekki) s.lic = nowaLicytacja(); else { s.lic = { odz: [], ile: 0, etap: 1, pod: (przodek + 1) % 3, odp: przodek, czeka: false }; s.tura = s.lic.pod; } return s;
  },
  ruchy(s) {
    if (s.faza === 'licytacja') { const l = s.lic; if (s.lekki) return ['pas', ...ODZ.slice(l.ost ? ODZ.indexOf(l.ost.o) + 1 : 0)]; if (l.czeka) return ['tak', 'pas']; const d = LICZBY.find(x => x > l.ile); return d ? [String(d), 'pas'] : ['pas']; }
    if (s.faza === 'skat') return ['skat', 'ręka']; if (s.faza === 'odklada') return s.rece[s.tura].slice();
    if (s.faza === 'nazwa') return [...MIANA, 'null', 'null odkryty']; return doKoloru(G, s);
  },
  graj(s, r) {
    const p = s.tura, l = s.lic;
    if (s.faza === 'licytacja') {
      if (s.lekki) { const w = licytuj(s, r, 3); if (w === 'pasy') s.koniec = s.pasy = true; if (w === 'kontrakt') { const o = l.ost.o; s.K = o === 'Null' ? 0 : zOdz(o).w; s.nazwana = o === 'Null' ? NULL : zOdz(o).m; start(s, l.ost.p); } return; }
      l.odz.push({ p, o: r }); if (l.czeka) { if (r === 'tak') { l.czeka = false; s.tura = l.pod; } else zostaje(s, l.pod); return; }
      if (r === 'pas') { if (l.etap === 3) s.koniec = s.pasy = true; else zostaje(s, l.odp); return; }
      l.ile = +r; if (l.etap === 3) return start(s, p); l.czeka = true; s.tura = l.odp; return;
    }
    if (s.faza === 'skat') { if (r === 'ręka') { s.reka = true; s.faza = 'nazwa'; } else { s.faza = 'odklada'; s.rece[p].push(...s.skat); s.skat = []; } return; }
    if (s.faza === 'odklada') { s.skat.push(usun(s.rece[p], r)); if (s.skat.length === 2) { if (s.lekki) graj1(s, s.nazwana); else s.faza = 'nazwa'; } return; }
    if (s.faza === 'nazwa') { s.odkryty = r === 'null odkryty'; return graj1(s, r.startsWith('null') ? NULL : MIANA.indexOf(r)); }
    s.zagrane[p].push(r); const w = poloz(G, s, r); if (w < 0) return; s.lewyKart[w].push(...s.ost.lewa.map(x => x.k)); if (!s.rece[w].length || (s.atu === NULL && w === s.gracz)) s.koniec = true;
  },
  wynik(s) {
    if (s.pasy) return { punkty: [0, 0, 0], opis: '<strong>Same pasy</strong><br>rozdaje się jeszcze raz' }; const g = s.gracz, kto = g ? N3[g] : 'Ty', lw = s.lewy[g], punkty = [0, 0, 0];
    if (s.lekki) { const [r, o] = s.atu === NULL ? (lw ? [0, 10] : [15, 0]) : punktyPB(s.K, lw); return { punkty: punkty.map((_, p) => p === g ? r : o), opis: `<strong>${kto}, ${s.atu === NULL ? `Null: ${lw ? 'wziął lewę' : 'udany'}` : `${s.K} ${nazwaGry(s)}: ${opisKontraktu(s.K, lw)}`}</strong><br>samotny ${r}, obrońcy po ${o}` }; }
    const l = s.lic.ile, o = punktySam(s), w = wartosc(s), ok = s.atu === NULL ? !lw : o >= 61, za = w < l, min = za ? (s.atu === NULL ? w : Math.ceil(l / BAZA[s.atu]) * BAZA[s.atu]) : w, sz = s.atu === NULL ? 0 : szczyty(moje12(s), s.atu);
    const wyg = ok && !za; punkty[g] = wyg ? w : -2 * min; if (s.seeger) { punkty[g] += wyg ? 50 : -50; if (!wyg) for (const q of [0, 1, 2]) if (q !== g) punkty[q] = 40; }
    return { punkty, opis: `<strong>${kto}, ${nazwaGry(s)}${s.reka ? ' z ręki' : ''}: ${punkty[g] > 0 ? '+' : ''}${punkty[g]}</strong><br>${s.seeger ? `${wyg ? `wartość ${w} + 50 za wygraną` : `-2 × ${min} - 50 za przegraną, obrońcy po 40`}<br>` : ''}${s.atu === NULL ? (lw ? 'wzięta lewa' : 'bez lewy') : `${o} oczek ze 120; wartość ${BAZA[s.atu]} × ${w / BAZA[s.atu]} (gra 1, szczyty ${sz}${s.reka ? ', ręka 1' : ''}${o >= 90 ? ', 90 oczek 1' : ''}${lw === 10 ? ', wszystkie lewy 1' : ''})`}; licytacja ${l}${za ? '<br>przelicytowane: wartość gry niższa od licytacji' : ''}<br>w skacie ${karty(s.skat)}` };
  },
  zamknij(m, s) { if (s.pasy) { m.historia.pop(); m.nr--; m.start = (m.start + 1) % 3; } }, koniecMeczu: m => m.nr < 9 ? null : wynikPartii(m),
  losuj: (s, kto, los) => zgodnyUklad(() => losujRece(G, s, kto, los, { widoczne: s.odkryty && s.faza === 'gra' ? [s.gracz] : [], dodatkowe: s.skat.length && !(kto === s.gracz && !s.reka && s.faza !== 'skat') ? [{ karty: s.skat, daj: (d, t) => { d.skat = t; } }] : [] }), slowa2(s, kto), (d, p) => d.rece[p], true),
  szybki(s, L, los) {
    const p = s.tura, r = s.rece[p], J = ile(r, k => R(k) === 11), dl = c => ile(r, k => S(k) === c && R(k) !== 11), naj = [0, 1, 2, 3].reduce((a, b) => dl(b) > dl(a) ? b : a), asy = ile(r, k => R(k) === 14);
    if (s.faza === 'licytacja') { const sila = J + dl(naj) + asy + (p === s.przodek ? .5 : 0) + los() * 1.5; if (s.lekki) return L.includes('Null') && nadajeNull(r) && los() < .5 ? 'Null' : szybkaOdzywka(L, wyceniacz(r), los); if (sila < 7.5) return 'pas'; const gr = BAZA[naj] * (1 + szczyty(r, naj)), l = s.lic.czeka ? s.lic.ile : +L[0]; return gr >= l ? L[0] : 'pas'; }
    if (s.faza === 'skat') return los() < .95 ? 'skat' : 'ręka'; if (s.faza === 'nazwa') return J >= 3 && asy >= 2 && los() < .6 ? 'N' : MIANA[naj];
    if (s.faza === 'odklada') { const t = s.lekki ? s.nazwana : naj, v = k => t === NULL ? -R(k) : (R(k) === 11 ? 60 : S(k) === t ? 40 : 0) + (R(k) === 14 ? 20 : 0) + dl(S(k)) * 3 + (s.lekki ? silaSkat(k) / 3 : 0) + los() * 4; return L.reduce((a, b) => v(b) < v(a) ? b : a); }
    const razem = (a, b) => (a === s.gracz) === (b === s.gracz); if (s.atu === NULL) return szybkaKarta(G, s, L, los, { chce: false }); return s.lekki ? szybkaKarta(G, s, L, los, { razem }) : szybkaNaOczka(G, s, L, los, { razem, wart: oczka });
  },
  kandydaci(s, L) {
    const r = s.rece[s.tura], dl = m => ile(r, k => S(k) === m || R(k) === 11);
    if (s.faza === 'licytacja' && s.lekki) return rozsadne(L, wyceniacz(r), 1, () => nadajeNull(r));
    if (s.faza === 'odklada') { const f = L.filter(k => R(k) !== 11); return f.length && (!s.lekki || s.nazwana !== NULL) ? f : L; }
    if (s.faza === 'nazwa') { const f = L.filter(o => o === 'N' ? ile(r, k => R(k) === 11) >= 2 : o.startsWith('null') ? (o === 'null' ? (s.reka ? 35 : 23) : s.reka ? 59 : 46) >= s.lic.ile && ile(r, k => R(k) > 11) <= 4 : dl(MIANA.indexOf(o)) >= 4); return f.length ? f : L; } return L;
  },
  kolumny: s => s.faza === 'licytacja' && s.lekki ? 5 : 0, etap: s => s.faza, jednostka: 'punkty', punktyNazwa: (m, i) => `${N3[i]} <b>${m.punkty[i]}</b>`,
  etykieta: (s, r) => s.faza === 'nazwa' ? (r === 'N' ? 'Grand' : r === 'null' ? 'Null' : r === 'null odkryty' ? 'Null odkryty' : kolor(MIANA.indexOf(r))) : r === 'skat' ? 'Biorę skat' : r === 'ręka' ? 'Gram z ręki' : s.lic.czeka && s.faza === 'licytacja' ? (r === 'tak' ? `Trzymam ${s.lic.ile}` : 'pas') : odz(r, ' Grand'),
  opis: (s, r) => s.faza === 'licytacja' ? odz(r, ' Grand') : s.faza === 'skat' ? (r === 'ręka' ? 'gra z ręki' : 'bierze skat') : s.faza === 'nazwa' ? G.etykieta(s, r) : null,
  widok(s, ja, U) {
    const lic = s.faza === 'licytacja', gra = s.faza === 'gra', g = {}, pokaz = s.atu === NULL ? { grupa: S, sila: R } : { grupa: k => R(k) === 11 ? (gra && s.atu < 4 ? s.atu : 4) : S(k), sila: k => R(k) === 11 ? 20 + WALET[S(k)] : silaSkat(k), kolejnosc: gra && s.atu < 4 ? [s.atu, ...[3, 2, 0, 1].filter(c => c !== s.atu)] : [4, 3, 2, 0, 1] };
    const powiedzial = p => s.lic.odz.filter(x => x.p === p).map(x => odz(x.o, ' Grand')).join(', ');
    for (const p of [0, 1, 2]) g[p] = { rola: s.gracz === p ? 'samotny' : lic ? ['przodek', 'środek', 'tył'][(p - s.przodek + 3) % 3] : '', info: lic ? powiedzial(p) : gra ? `${lewT(s.lewy[p])}${s.lekki || s.atu === NULL ? '' : `, ${sumaOczek(s.lewyKart[p])} oczek`}` : '', karty: p === ja ? '' : s.koniec ? U.tekst(s.rece[p].concat(s.zagrane[p]), pokaz) : s.odkryty && p === s.gracz ? U.tekst(s.rece[p], pokaz) : '' };
    const znam = ja === s.gracz && !s.reka && s.faza !== 'skat' && s.skat.length === 2, info = [lic || s.pasy ? (s.lekki ? 'licytacja' : `licytacja${s.lic.ile ? ` <b>${s.lic.ile}</b>` : ''}`) : s.atu === null ? (s.lekki ? `kontrakt <b>${s.nazwana === NULL ? 'Null' : odz(s.K + MIANA[s.nazwana], ' Grand')}</b>` : `licytacja <b>${s.lic.ile}</b>`) : `gra <b>${s.lekki && s.atu !== NULL ? s.K + ' ' : ''}${nazwaGry(s)}</b>${s.reka ? ' z ręki' : ''}`];
    if (gra && !s.lekki) { info.push(`licytacja ${s.lic.ile}`); if (znam && s.atu !== NULL) info.push(`wartość ${wartosc(s, false)}`); } if (gra && s.lekki && s.atu !== NULL) info.push(`samotny <b>${s.lewy[s.gracz]}</b> z ${s.K}`);
    const l = s.lic, pyt = lic ? (s.lekki ? 'Ile lew weźmiesz i w jakim atu? (w skacie czekają 2 karty)' : l.czeka ? `${N3[l.pod]} pyta: trzymasz ${l.ile}?` : l.etap === 3 ? 'Obaj spasowali. Grasz za 18?' : `Podajesz liczbę, odpowiada ${N3[l.odp]}. Podajesz czy pas?`) : s.faza === 'skat' ? 'Bierzesz dwie karty ze skatu czy grasz z ręki (wyższa wartość)?' : s.faza === 'odklada' ? `Odłóż ${2 - s.skat.length === 2 ? 'dwie karty' : 'jeszcze jedną'}${s.lekki ? '' : ' (ich oczka są twoje)'}.` : s.faza === 'nazwa' ? 'W co grasz?' : s.atu === NULL ? (ja === s.gracz ? 'Nie weź żadnej lewy.' : 'Samotny ma wziąć lewę.') : '';
    return { info, gracze: g, srodek: gra ? srodekLewy(s, U, 3, ja) + (znam && !s.koniec ? `<div class="opis">odłożone: ${karty(s.skat)}</div>` : '') : lic || s.pasy ? `<div class="wynik">na środku leżą 2 zakryte karty (skat)</div>` : s.skat.length && ja === s.gracz && !s.reka && s.faza !== 'skat' ? `<div class="wynik">odłożone: ${karty(s.skat)}</div>` : '', reka: s.koniec ? U.tekst(s.rece[ja].concat(s.zagrane[ja]), pokaz) : U.reka(s.rece[ja], pokaz), pytanie: pyt };
  },
  wyjasnij: s => [s.lekki ? 'Odchudzony: licytujesz lewy (6-10 z 10) i atu jak w półbrydżu; Grand = atu tylko walety; Null = samotny nie może wziąć żadnej lewy.' : 'Licytacja w rozmowach: jeden podaje kolejne liczby (18, 20, 22…), drugi mówi „trzymam” albo pas. Liczba to obietnica: wartość gry nie może być niższa.',
    'Samotny gra przeciw dwóm. Walety to najwyższe atuty: W♣ > W♠ > W♥ > W♦, potem atu A 10 K D 9 8 7.', ...(s.lekki ? [] : [...(s.seeger ? ['Punktacja turniejowa (Seeger): wygrana = wartość + 50; przegrana = -2 × wartość - 50, a obrońcy dostają po 40.'] : []), 'Wartość gry = baza koloru (♦ 9, ♥ 10, ♠ 11, ♣ 12, Grand 24) × (1 + szczyty + ręka + 90 oczek + wszystkie lewy). Szczyty: ile kolejnych najwyższych atutów od W♣ masz (albo ilu ci brakuje).', 'Z ręki: nie bierzesz skatu; gra warta o 1 więcej. Wygrywa 61 oczek ze 120 (A 11, 10 10, K 4, D 3, W 2).'])],
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.skat], talia: T32,  testM: 120,
};
export default G;
