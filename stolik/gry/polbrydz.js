// Półbrydż: 2-4 osoby, także z dziadkiem; punktacja zwykła i porównawcza. Zasady: gry/wybrane/tt-polbrydz.txt, sekcja 1.
import { S, R, BA, talia, kolor, karty, lew as lewT, ile } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js';
import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaKarta, srodekLewy } from '../wspolne/lewy.js'; import { nowaLicytacja, licytuj, wyzsze, zOdz, odz, punktyPB, opisKontraktu, ostatnieOdzywki, zgodnyUklad, slowa, wycena, rozsadne, szybkaOdzywka } from '../wspolne/licytacja.js';
const PH = r => r.reduce((a, k) => a + Math.max(0, R(k) - 10), 0), T32 = talia(7);
const DZIADEK = 2; // numer ręki dziadka (gdy gra we dwoje z dziadkiem)
// strona: 0 rozgrywający (i jego partner / dziadek), 1 obrona
const strona = (s, p) => s.rozgrywa === p || (s.dz ? p === DZIADEK : s.n === 4 && ((p - s.rozgrywa) & 1) === 0) ? 0 : 1;
const strona2 = (s, a, b) => s.n === 4 && a === (b + 2) % 4;
const lewR = s => s.lewy.reduce((a, x, p) => a + (strona(s, p) === 0 ? x : 0), 0);
const WAGI = { 2: [[1.14, .79, .08, .58, .47, .34], [2.27, 0, 0, .73, .56, .42]], '2d': [[1.52, .52, .1, .5, .27, .13], [2.29, 0, 0, .75, .48, .3]], 3: [[-.04, .68, .15, .67, .35, .18], [.69, 0, 0, .99, .63, .35]], 4: [[2.36, .41, .12, .47, .13, .04], [2.7, 0, 0, .79, .37, .14]] };
// wycena ręki gracza na ruchu; w parach kolor partnera jest wart więcej
function wyceniacz(s) { const p = s.tura, r = s.dz ? s.rece[p].concat(s.rece[DZIADEK]) : s.rece[p], W = WAGI[s.dz ? '2d' : s.n], x = s.n === 4 && slowa(s.lic, p, 4).find(y => y.p === (p + 2) % 4); return m => wycena(r, m, W) + (x && x.m !== null ? (x.m === m ? 1.3 : .3) : 0); }
const G = {
  id: 'polbrydz', nazwa: 'Półbrydż', krotko: 'Licytacja i lewy na małej talii: trafić dokładnie w kontrakt', plik: 'wybrane/tt-polbrydz.txt',
  wersja: 'sekcja 1 (kompetytywny): 2 osoby z półotwartą pulą, 2 osoby z dziadkiem, 3 osoby (1 na 2), 4 osoby w parach; punktacja zwykła do 50 albo porównawczy. Automa z sekcji 2 i 3 jest do grania kartami: tutaj zastępują ją boty.',
  opcje: [{ id: 'sklad', nazwa: 'Gracze', lista: [['2', '2 osoby'], ['2d', '2 osoby z dziadkiem'], ['3', '3 osoby, 1 na 2'], ['4', '4 osoby, pary']] }, { id: 'punkty', nazwa: 'Punktacja', lista: [['zwykla', 'zwykła, do 50'], ['por', 'porównawczy']] }],
  mecz: (o, l) => { const n = parseInt(o.sklad); return { n, start: Math.floor(l() * n) }; }, nazwy: m => m.n === 4 ? ['Ty', 'Lewy', 'Partner', 'Prawy'] : m.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : ['Ty', 'Bot'],
  rozdaj(m, los) {
    const t = tasuj(T32.slice(), los), n = m.n, dz = m.o.sklad === '2d', rece = Array.from({ length: n }, (_, p) => t.slice(p * 8, p * 8 + 8)), s = nowaGraLewowa(rece, null, (m.start + m.nr) % n);
    Object.assign(s, { n, dz, por: m.o.punkty === 'por', faza: 'licytacja', lic: nowaLicytacja(), odkryte: t.slice(n * 8, n * 8 + 8), zakryte: t.slice(n * 8 + 8), ph: rece.map(PH), od: dz ? 6 : n === 4 ? 5 : 4, rozgrywa: null, K: 0, rozdane: rece.map(r => r.slice()) });
    if (dz) { s.rece.push(s.odkryte.slice()); s.lewy.push(0); s.braki.push([0, 0, 0, 0, 0]); } return s;
  },
  steruje: (s, p) => s.dz && p === DZIADEK ? s.rozgrywa : p, wLewie: s => s.rece.length, nastepny: (s, p) => s.dz ? (p === s.rozgrywa ? 1 - s.rozgrywa : p === DZIADEK ? s.rozgrywa : DZIADEK) : (p + 1) % s.n,
  ruchy: s => s.faza === 'licytacja' ? ['pas', ...wyzsze(s.lic, s.od, 8)] : doKoloru(G, s),
  graj(s, r) {
    if (s.faza === 'licytacja') { const w = licytuj(s, r, s.n); if (w === 'pasy') s.koniec = s.pasy = true; if (w === 'kontrakt') { const { p, o } = s.lic.ost, z = zOdz(o); Object.assign(s, { faza: 'gra', rozgrywa: p, K: z.w, atu: z.m, tura: p }); } return; }
    if (poloz(G, s, r) >= 0 && !s.rece[s.tura].length) s.koniec = true;
  },
  wynik(s) {
    if (s.pasy) return { punkty: Array(s.n).fill(0), opis: '<strong>Same pasy</strong><br>rozdaje się jeszcze raz' };
    const lw = lewR(s), [r, o] = punktyPB(s.K, lw, s.por), punkty = Array.from({ length: s.n }, (_, p) => strona(s, p) ? o : r); let wyr = '';
    if (s.por) { const ph = s.n === 4 ? [0, 1, 2, 3].map(p => s.ph[p] + s.ph[(p + 2) & 3]) : s.ph, naj = Math.max(...ph); ph.forEach((x, p) => { punkty[p] += naj - x; }); wyr = `<br>PH ${ph.slice(0, s.n === 4 ? 2 : s.n).join(' : ')}, wyrównanie ${ph.slice(0, s.n === 4 ? 2 : s.n).map(x => '+' + (naj - x)).join(' ')}`; }
    return { punkty, opis: `<strong>${s.K}${kolor(s.atu)} ${s.rozgrywa === 0 ? 'ty' : ['', s.n === 2 ? 'bot' : 'lewy', s.n === 4 ? 'partner' : 'prawy', 'prawy'][s.rozgrywa]}: ${opisKontraktu(s.K, lw)}</strong><br>${lewT(lw)}, punkty ${s.n === 4 ? `wy ${punkty[0]}, oni ${punkty[1]}` : punkty.join(' : ')}${wyr}` };
  },
  zamknij(m, s) { if (s.pasy) { m.historia.pop(); m.nr--; m.start = (m.start + 1) % m.n; } },
  koniecMeczu(m) {
    const p = m.punkty, naj = Math.max(...p); if (m.o.punkty === 'por' ? m.nr < (m.n === 3 ? 9 : 8) : naj < 50 || m.nr % m.n) return null;
    const kto = p.map((x, i) => x === naj ? i : -1).filter(i => i >= 0), remis = m.n === 4 ? kto.length === 4 : kto.length > 1; if (remis && m.o.punkty !== 'por') return null;
    return { wygrana: remis && kto.includes(0) ? null : kto.includes(0), tekst: `${remis && kto.includes(0) ? 'Remis' : kto.includes(0) ? (m.n === 4 ? 'Wygraliście' : 'Wygrałeś') : m.n === 4 ? 'Przegraliście' : 'Przegrałeś'} ${m.n === 4 ? `${p[0]} : ${p[1]}` : p.join(' : ')}` };
  },
  losuj: (s, kto, los) => zgodnyUklad(() => losujRece(G, s, kto, los, { widoczne: s.dz ? [DZIADEK] : [], dodatkowe: s.zakryte.length ? [{ karty: s.zakryte, daj: (d, t) => { d.zakryte = t; } }] : [] }), slowa(s.lic, kto, s.n), (d, p) => d.rece[p]),
  szybki(s, L, los) {
    if (s.faza === 'licytacja') { return s.lic.ost && strona2(s, s.lic.ost.p, s.tura) ? 'pas' : szybkaOdzywka(L, wyceniacz(s), los); }
    return szybkaKarta(G, s, L, los, { chce: s.por || lewR(s) < s.K, razem: (a, b) => strona(s, a) === strona(s, b) });
  },
  kandydaci: (s, L) => s.faza === 'licytacja' ? rozsadne(L, wyceniacz(s)) : L,
  kolumny: s => s.faza === 'licytacja' ? 5 : 0, etap: s => s.faza, etykieta: (s, r) => odz(r),
  opis: (s, r) => s.faza === 'licytacja' ? odz(r) : null, bezDziennika: true,
  punktyNazwa: (m, i) => m.n === 4 ? (i > 1 ? '' : `${i ? 'oni' : 'wy'} <b>${m.punkty[i]}</b>`) : `${['Ty', 'Lewy', 'Prawy'][i] && m.n === 2 && i ? 'Bot' : ['Ty', 'Lewy', 'Prawy'][i]} <b>${m.punkty[i]}</b>`,
  widok(s, ja, U) {
    const lic = s.faza === 'licytacja', gracze = {}; for (let p = 0; p < s.n; p++) if (p !== ja) gracze[p] = { rola: lic || s.koniec && s.pasy ? '' : s.rozgrywa === p ? 'rozgrywa' : '', info: lic ? ostatnieOdzywki(s, p) || (s.rece[p].length + ' kart') : lewT(s.lewy[p]), karty: s.koniec ? U.tekst(s.rozdane[p]) : '' };
    gracze[ja] = { rola: !lic && s.rozgrywa === ja ? 'rozgrywa' : '', info: lic ? ostatnieOdzywki(s, ja) : lewT(s.lewy[ja]) };
    const stol = s.odkryte.length ? (s.dz ? `<div class="opis">${lic ? 'dziadek dla rozgrywającego' : `dziadek (${strona(s, ja) === 0 ? 'twój' : 'przeciwnika'}), ${lewT(s.lewy[DZIADEK])}`}</div><div class="${strona(s, ja) === 0 && !lic ? '' : 'male'}">${U.reka(s.rece[DZIADEK], { klik: !lic && !s.koniec && s.rozgrywa === ja })}</div>` : `<div class="opis">odkryte, nie grają: ${karty(s.odkryte.slice().sort((a, b) => b - a))}${s.zakryte.length ? `; ${s.zakryte.length} zakrytych` : ''}</div>`) : '';
    const n = s.rece.length, lewa = lic || (s.koniec && s.pasy) ? '' : s.dz ? (() => { const o = !s.lewa.length && s.ost, t = (o ? o.lewa : s.lewa).map(x => ({ ...x, p: x.p === DZIADEK ? 2 : x.p === ja ? 0 : 1 })), g = x => x === DZIADEK ? 2 : x === ja ? 0 : 1; return U.lewa(3, t, { bierze: o ? g(o.bierze) : -1, tura: o || s.koniec ? -1 : g(s.tura), miejsca: 'sne' }); })() : srodekLewy(s, U, n, ja);
    return { info: [...(lic || s.pasy ? ['licytacja'] : [`kontrakt <b>${s.K}${kolor(s.atu)}</b>`, `lewy rozgrywającego <b>${lewR(s)}</b> z ${s.K}`]), ...(s.por ? [`twoje PH ${s.ph[ja]}`] : [])], gracze, srodek: lewa + stol, reka: s.koniec ? U.tekst(s.rozdane[ja]) : U.reka(s.rece[ja]), pytanie: lic ? `Ile lew weźmiesz${s.n === 4 ? 'cie' : ''} i w jakim atu?` : s.tura === DZIADEK && s.dz ? 'Grasz z dziadka.' : '' };
  },
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...(s.dz ? [] : s.odkryte), ...s.zakryte], talia: T32,
};
export default G;
