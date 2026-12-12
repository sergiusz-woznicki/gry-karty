// Półbrydż: 2-4 osoby, także z dziadkiem; punktacja zwykła, porównawcza i Drabina; zamiast licytacji Przetarg, Dwie tajemnice, Połówki. Zasady: gry/wybrane/tt-polbrydz.txt, sekcja 1, i tt-polbrydz-ext.txt.
import { S, R, BA, talia, kolor, karty, lew as lewT, ile } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js';
import { kopia } from '../wspolne/bot.js'; import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaKarta, srodekLewy } from '../wspolne/lewy.js'; import { nowaLicytacja, licytuj, wyzsze, zOdz, odz, punktyPB, opisKontraktu, ostatnieOdzywki, zgodnyUklad, slowa, wycena, rozsadne, szybkaOdzywka } from '../wspolne/licytacja.js';
const PH = r => r.reduce((a, k) => a + Math.max(0, R(k) - 10), 0), T32 = talia(7);
const DZIADEK = 2, MI = 'CDHSN', SZ = { 2: [4, 5, 6], '2d': [6, 7, 8], 3: [4, 5, 6], 4: [5, 6, 7] };
const DLA_DWOJGA = ['tajemnice', 'polowki', 'ciemno', 'draft'], odm = (s, o) => DLA_DWOJGA.includes(o) ? (s.sklad === '2' ? o : 'zwykla') : o, REWANZ = 6;
const szczeble = (s, p) => Object.keys(s.dr[p]).map(Number).filter(x => s.dr[p][x] < 2); // Drabina w ciemno: licytujesz tylko własnymi brakującymi szczeblami
const wybiera = (s, i) => i && !(Math.floor((i - 1) / 2) % 2) ? 1 - s.pierwszy : s.pierwszy; // Draft 16 wężem: 1, 2, 2, ... 2, 1
// wybór w drafcie: figury, długość własnego koloru i odbieranie przeciwnikowi
const wartDraft = (s, p, k) => Math.max(0, R(k) - 10) + 1.2 * ile(s.rece[p], x => S(x) === S(k)) + .6 * ile(s.rece[1 - p], x => S(x) === S(k)) + R(k) / 30;
const draftBota = s => s.pula.reduce((a, b) => wartDraft(s, s.tura, b) > wartDraft(s, s.tura, a) ? b : a);
const najAtu = (s, p) => { const w = wyceniacz({ ...s, tura: p }); let b = 0; for (let m = 1; m < 5; m++) if (w(m) > w(b)) b = m; return b; };
const oferta = (s, p) => { const w = wyceniacz({ ...s, tura: p }), v = Math.max(...[0, 1, 2, 3, 4].map(w)), x = Math.max(s.od, Math.min(8, Math.round(v))); return s.odm === 'ciemno' ? szczeble(s, p).reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a) : x; };
const zapowiedz = (s, p) => Math.max(2, Math.min(6, Math.round(wyceniacz({ ...s, tura: p })(s.atu)))); // bot zgaduje z własnej ręki
// Drabina: m.dr[strona] = { szczebel: połówki 0-2 }
const stronaD = (m, p) => m.n === 4 ? p % 2 : p;
const drabinaTekst = d => Object.entries(d).map(([x, v]) => `${x}${v === 2 ? '✓' : v === 1 ? '½' : '·'}`).join(' ');
// tajne liczby innych (oferty, zapowiedzi) zastąpione zgadywaniem z ich wylosowanej ręki
function ukryj(s, kto, d) { if (s.faza === 'oferta') for (let p = 0; p < d.n; p++) if (p !== kto && d.of[p] !== null) d.of[p] = oferta(d, p);
  if (s.odm === 'tajemnice' && !s.koniec) for (const p of [0, 1]) if (p !== kto && d.zap[p] !== null) d.zap[p] = zapowiedz(d, p); return d; }
const wolnySzczebel = (d) => { const k = Object.keys(d).map(Number).filter(x => d[x] < 2); return k.find(x => d[x] === 1) ?? k[0]; }; // numer ręki dziadka (gdy gra we dwoje z dziadkiem)
// strona: 0 rozgrywający (i jego partner / dziadek), 1 obrona
const strona = (s, p) => s.rozgrywa === p || (s.dz ? p === DZIADEK : s.n === 4 && ((p - s.rozgrywa) & 1) === 0) ? 0 : 1;
const strona2 = (s, a, b) => s.n === 4 && a === (b + 2) % 4;
const lewR = s => s.lewy.reduce((a, x, p) => a + (strona(s, p) === 0 ? x : 0), 0);
const WAGI = { 2: [[1.14, .79, .08, .58, .47, .34], [2.27, 0, 0, .73, .56, .42]], '2d': [[1.52, .52, .1, .5, .27, .13], [2.29, 0, 0, .75, .48, .3]], 3: [[-.04, .68, .15, .67, .35, .18], [.69, 0, 0, .99, .63, .35]], 4: [[2.36, .41, .12, .47, .13, .04], [2.7, 0, 0, .79, .37, .14]] };
// wycena ręki gracza na ruchu; w parach kolor partnera jest wart więcej
function wyceniacz(s) { const p = s.tura, r = s.dz ? s.rece[p].concat(s.rece[DZIADEK]) : s.rece[p], W = WAGI[s.dz ? '2d' : s.n], x = s.n === 4 && slowa(s.lic, p, 4).find(y => y.p === (p + 2) % 4); return m => wycena(r, m, W) + (x && x.m !== null ? (x.m === m ? 1.3 : .3) : 0); }
const G = {
  id: 'polbrydz', nazwa: 'Półbrydż', krotko: 'Licytacja i lewy na małej talii: trafić dokładnie w kontrakt', plik: 'wybrane/tt-polbrydz.txt',
  wersja: 'sekcja 1 (kompetytywny): 2 osoby z półotwartą pulą, 2 osoby z dziadkiem, 3 osoby (1 na 2), 4 osoby w parach; punktacja zwykła do 50, porównawczy albo Drabina. Z rozszerzeń: Drabina, Przetarg, Dwie tajemnice, Drabina w ciemno, Połówki, Draft 16 (te cztery we dwoje; połówki szczebli rozkłada aplikacja) i Fotorewanż (6 rozdań i te same z zamienionymi rękami). Automa z sekcji 2 i 3 jest do grania kartami: tutaj zastępują ją boty.',
  opcje: [{ id: 'sklad', nazwa: 'Gracze', lista: [['2', '2 osoby'], ['2d', '2 osoby z dziadkiem'], ['3', '3 osoby, 1 na 2'], ['4', '4 osoby, pary']] }, { id: 'punkty', nazwa: 'Punktacja', lista: [['zwykla', 'zwykła, do 50'], ['por', 'porównawczy'], ['drabina', 'Drabina: kto pierwszy zdobędzie trzy szczeble']] },
    { id: 'odmiana', nazwa: 'Kontrakt', lista: [['licytacja', 'licytacja'], ['przetarg', 'Przetarg: tajne oferty, wyższa rozgrywa'], ['tajemnice', 'Dwie tajemnice (2 osoby): każdy własny tajny kontrakt'], ['polowki', 'Połówki (2 osoby): drugie rozdanie z reszty tej samej talii'], ['ciemno', 'Drabina w ciemno (2 osoby): licytujesz własnymi szczeblami'], ['draft', 'Draft 16 (2 osoby): drugie rozdanie wybieracie z odkrytych kart'], ['rewanz', 'Fotorewanż: 6 rozdań, potem te same z zamienionymi rękami']] }],
  mecz: (o, l) => { const n = parseInt(o.sklad), ciemno = o.odmiana === 'ciemno' && o.sklad === '2', sz = ciemno ? [4, 5, 6] : SZ[o.sklad], st = Array.from({ length: n === 4 ? 2 : n }, () => Object.fromEntries(sz.map(x => [x, 0]))); const rew = o.odmiana === 'rewanz', drab = ciemno || o.punkty === 'drabina' && !rew && (o.odmiana !== 'tajemnice' || o.sklad !== '2'); return { n, start: Math.floor(l() * n), ...(drab ? { dr: st } : {}), ...(rew ? { zapis: [], kol: tasuj(Array.from({ length: REWANZ }, (_, i) => i), l) } : {}) }; }, nazwy: m => m.n === 4 ? ['Ty', 'Lewy', 'Partner', 'Prawy'] : m.n === 3 ? ['Ty', 'Lewy', 'Prawy'] : ['Ty', 'Bot'],
  rozdaj(m, los) {
    const o = odm({ sklad: m.o.sklad }, m.o.odmiana || 'licytacja'), n = m.n, dz = m.o.sklad === '2d', druga = (o === 'polowki' || o === 'draft') && m.nr % 2 === 1, draft = druga && o === 'draft', rew = o === 'rewanz' && m.nr >= REWANZ ? m.zapis[m.kol[m.nr - REWANZ]] : null;
    const t = druga ? m.pula.slice() : rew ? rew.t.slice() : tasuj(T32.slice(), los), rece = Array.from({ length: n }, (_, p) => draft ? [] : t.slice((rew ? (p + n - 1) % n : p) * 8, (rew ? (p + n - 1) % n : p) * 8 + 8)); // rewanż: te same ręce przesunięte o jedno miejsce
    let start = rew ? (rew.start + 1) % n : (m.start + m.nr) % n; if (druga) { const h = m.historia.at(-1); start = h[0] < h[1] ? 0 : h[1] < h[0] ? 1 : 1 - m.otw; } // drugie rozdanie Połówek otwiera słabszy z pierwszego
    const s = nowaGraLewowa(rece, null, start);
    Object.assign(s, { n, dz, sklad: m.o.sklad, odm: o, por: m.o.punkty === 'por', drab: !!m.dr, faza: o === 'przetarg' || o === 'ciemno' ? 'oferta' : o === 'tajemnice' ? 'atu' : 'licytacja', lic: nowaLicytacja(), odkryte: o === 'polowki' || o === 'draft' ? [] : t.slice(n * 8, n * 8 + 8), zakryte: o === 'polowki' || o === 'draft' ? (druga ? [] : t.slice(16)) : t.slice(n * 8 + 8), ph: rece.map(PH), od: dz ? 6 : n === 4 ? 5 : 4, rozgrywa: null, K: 0, rozdane: rece.map(r => r.slice()), start, of: Array(n).fill(null), zap: [null, null], znane: druga ? m.znane : null, ...(o === 'ciemno' ? { dr: m.dr.map(d => ({ ...d })) } : {}), ...(rew ? { rew: m.nr - REWANZ + 1 } : {}), ...(o === 'rewanz' && !rew ? { ukl: t.slice() } : {}) });
    if (draft) Object.assign(s, { faza: 'draft', jawne: true, pierwszy: start, pula: t, tura: start });
    if (o === 'tajemnice') s.nazywa = start;
    if (dz) { s.rece.push(s.odkryte.slice()); s.lewy.push(0); s.braki.push([0, 0, 0, 0, 0]); } return s;
  },
  automat: s => s.tura === 0 || s.koniec ? null : s.faza === 'draft' ? draftBota(s) : s.faza === 'oferta' ? 'o' + oferta(s, s.tura) : s.faza === 'atu' ? 'a' + MI[najAtu(s, s.tura)] : s.faza === 'zap' ? 'z' + zapowiedz(s, s.tura) : null,
  steruje: (s, p) => s.dz && p === DZIADEK ? s.rozgrywa : p, wLewie: s => s.rece.length, nastepny: (s, p) => s.dz ? (p === s.rozgrywa ? 1 - s.rozgrywa : p === DZIADEK ? s.rozgrywa : DZIADEK) : (p + 1) % s.n,
  ruchy: s => s.faza === 'licytacja' ? ['pas', ...wyzsze(s.lic, s.od, 8)] : s.faza === 'draft' ? s.pula.slice() : s.faza === 'oferta' ? (s.odm === 'ciemno' ? szczeble(s, s.tura) : [4, 5, 6, 7, 8].filter(x => x >= s.od)).map(x => 'o' + x) : s.faza === 'atu' ? [...MI].map(x => 'a' + x) : s.faza === 'zap' ? [2, 3, 4, 5, 6].map(x => 'z' + x) : doKoloru(G, s),
  graj(s, r) {
    if (s.faza === 'draft') { s.pula.splice(s.pula.indexOf(r), 1); s.rece[s.tura].push(r); const i = 16 - s.pula.length; if (i < 16) s.tura = wybiera(s, i); else { Object.assign(s, { faza: 'licytacja', tura: 1 - s.pierwszy, start: 1 - s.pierwszy, ph: s.rece.map(PH), rozdane: s.rece.map(x => x.slice()) }); s.pauza++; } return; }
    if (s.faza === 'oferta') { s.of[s.tura] = +r.slice(1); s.tura = (s.tura + 1) % s.n; if (s.of.every(x => x !== null)) { const naj = Math.max(...s.of); let p = s.start; while (s.of[p] !== naj) p = (p + 1) % s.n; Object.assign(s, { faza: 'atu', rozgrywa: p, K: naj, tura: p }); } return; }
    if (s.faza === 'atu') { s.atu = MI.indexOf(r[1]); if (s.odm === 'tajemnice') { s.faza = 'zap'; s.tura = s.nazywa; } else { s.faza = 'gra'; s.tura = s.rozgrywa; } return; }
    if (s.faza === 'zap') { s.zap[s.tura] = +r.slice(1); s.tura = 1 - s.tura; if (s.zap.every(x => x !== null)) { s.faza = 'gra'; s.tura = 1 - s.nazywa; } return; }
    if (s.faza === 'licytacja') { const w = licytuj(s, r, s.n); if (w === 'pasy') s.koniec = s.pasy = true; if (w === 'kontrakt') { const { p, o } = s.lic.ost, z = zOdz(o); Object.assign(s, { faza: 'gra', rozgrywa: p, K: z.w, atu: z.m, tura: p }); } return; }
    if (poloz(G, s, r) >= 0 && !s.rece[s.tura].length) s.koniec = true;
  },
  wynik(s) {
    if (s.odm === 'tajemnice') { const pk = [0, 0]; for (const p of [0, 1]) { const z = s.zap[p], l = s.lewy[p]; if (l === z) pk[p] += 10; else if (l > z) { pk[p] += 5; pk[1 - p] += 2 * (l - z); } else pk[1 - p] += 4 * (z - l); }
      return { punkty: pk, opis: `<strong>Zapowiedzi: ty ${s.zap[0]}, bot ${s.zap[1]}</strong><br>lewy ${s.lewy[0]} : ${s.lewy[1]}, punkty ${pk.join(' : ')}` }; }
    if (s.pasy) return { punkty: Array(s.n).fill(0), opis: '<strong>Same pasy</strong><br>rozdaje się jeszcze raz' };
    const lw = lewR(s), [r, o] = punktyPB(s.K, lw, s.por), punkty = Array.from({ length: s.n }, (_, p) => strona(s, p) ? o : r); let wyr = '';
    if (s.por) { const ph = s.n === 4 ? [0, 1, 2, 3].map(p => s.ph[p] + s.ph[(p + 2) & 3]) : s.ph, naj = Math.max(...ph); ph.forEach((x, p) => { punkty[p] += naj - x; }); wyr = `<br>PH ${ph.slice(0, s.n === 4 ? 2 : s.n).join(' : ')}, wyrównanie ${ph.slice(0, s.n === 4 ? 2 : s.n).map(x => '+' + (naj - x)).join(' ')}`; }
    return { punkty, opis: `<strong>${s.K}${kolor(s.atu)} ${s.rozgrywa === 0 ? 'ty' : ['', s.n === 2 ? 'bot' : 'lewy', s.n === 4 ? 'partner' : 'prawy', 'prawy'][s.rozgrywa]}: ${opisKontraktu(s.K, lw)}</strong><br>${lewT(lw)}${s.drab ? '' : `, punkty ${s.n === 4 ? `wy ${punkty[0]}, oni ${punkty[1]}` : punkty.join(' : ')}`}${wyr}` };
  },
  zamknij(m, s) { if (s.pasy && !s.rew) { m.historia.pop(); m.nr--; m.start = (m.start + 1) % m.n; return; } // w rewanżu pasy się liczą: rozdanie jest to samo
    if (s.ukl) m.zapis.push({ t: s.ukl, start: s.start });
    if ((s.odm === 'polowki' || s.odm === 'draft') && m.nr % 2 === 0) { m.pula = s.zakryte.slice().sort((a, b) => b - a); m.znane = s.zeszlo.slice().sort((a, b) => b - a); m.otw = s.start; }
    if (m.dr) { const lw = lewR(s), K = s.K, d = stronaD(m, s.rozgrywa);
      const dodaj = (st, x, ile) => { if (x === undefined) return; m.dr[st][x] = Math.min(2, m.dr[st][x] + ile); };
      if (lw >= K) { const x = K in m.dr[d] ? K : wolnySzczebel(m.dr[d]); dodaj(d, x, lw === K ? 2 : 1); }
      else { const obr = [...new Set(Array.from({ length: m.n }, (_, p) => p).filter(p => strona(s, p) === 1).map(p => stronaD(m, p)))]; for (const st of obr) for (let i = 0; i < K - lw; i++) dodaj(st, wolnySzczebel(m.dr[st]), 1); } } },
  koniecMeczu(m) {
    if (m.dr) { const w = m.dr.findIndex(d => Object.values(d).every(x => x === 2)); if (w < 0) return null; return { wygrana: w === 0, tekst: `${w === 0 ? (m.n === 4 ? 'Wygraliście' : 'Wygrałeś') : (m.n === 4 ? 'Przegraliście' : 'Przegrałeś')}: trzy szczeble w ${m.nr} rozdaniach` }; }
    const p = m.punkty, naj = Math.max(...p); if (m.zapis) { if (m.nr < 2 * REWANZ) return null; } else if (m.o.punkty === 'por' ? m.nr < (m.n === 3 ? 9 : 8) : naj < 50 || m.nr % m.n) return null;
    const kto = p.map((x, i) => x === naj ? i : -1).filter(i => i >= 0), remis = m.n === 4 ? kto.length === 4 : kto.length > 1; if (remis && m.o.punkty !== 'por' && !m.zapis) return null;
    return { wygrana: remis && kto.includes(0) ? null : kto.includes(0), tekst: `${remis && kto.includes(0) ? 'Remis' : kto.includes(0) ? (m.n === 4 ? 'Wygraliście' : 'Wygrałeś') : m.n === 4 ? 'Przegraliście' : 'Przegrałeś'} ${m.n === 4 ? `${p[0]} : ${p[1]}` : p.join(' : ')}` };
  },
  losuj: (s, kto, los) => s.jawne ? kopia(s) : ukryj(s, kto, zgodnyUklad(() => losujRece(G, s, kto, los, { widoczne: s.dz ? [DZIADEK] : [], dodatkowe: s.zakryte.length ? [{ karty: s.zakryte, daj: (d, t) => { d.zakryte = t; } }] : [] }), slowa(s.lic, kto, s.n), (d, p) => d.rece[p])),
  szybki(s, L, los) {
    if (s.faza === 'draft') return los() < .15 ? L[Math.floor(los() * L.length)] : draftBota(s);
    if (s.faza === 'oferta') return 'o' + oferta(s, s.tura); if (s.faza === 'atu') return 'a' + MI[najAtu(s, s.tura)]; if (s.faza === 'zap') return 'z' + zapowiedz(s, s.tura);
    if (s.odm === 'tajemnice') return szybkaKarta(G, s, L, los, { chce: s.lewy[s.tura] < s.zap[s.tura], razem: (a, b) => a === b });
    if (s.faza === 'licytacja') { return s.lic.ost && strona2(s, s.lic.ost.p, s.tura) ? 'pas' : szybkaOdzywka(L, wyceniacz(s), los); }
    return szybkaKarta(G, s, L, los, { chce: s.por || lewR(s) < s.K, razem: (a, b) => strona(s, a) === strona(s, b) });
  },
  kandydaci: (s, L) => s.faza === 'licytacja' ? rozsadne(L, wyceniacz(s)) : L,
  kolumny: s => s.faza === 'licytacja' || s.faza === 'oferta' || s.faza === 'zap' || s.faza === 'atu' ? 5 : 0, etap: s => s.faza, etykieta: (s, r) => /^[oz]\d$/.test(r) ? r.slice(1) : /^a[CDHSN]$/.test(r) ? (r[1] === 'N' ? 'BA' : kolor(MI.indexOf(r[1]))) : odz(r),
  opis: (s, r) => s.faza === 'licytacja' ? odz(r) : s.faza === 'atu' ? 'atu ' + G.etykieta(s, r) : s.faza === 'oferta' || s.faza === 'zap' ? null : null, bezDziennika: true,
  punktyNazwa: (m, i) => m.dr ? (i >= m.dr.length ? '' : `${m.n === 4 ? (i ? 'oni' : 'wy') : (m.n === 2 ? ['Ty', 'Bot'] : ['Ty', 'Lewy', 'Prawy'])[i]} ${drabinaTekst(m.dr[i])}`) : m.n === 4 ? (i > 1 ? '' : `${i ? 'oni' : 'wy'} <b>${m.punkty[i]}</b>`) : `${['Ty', 'Lewy', 'Prawy'][i] && m.n === 2 && i ? 'Bot' : ['Ty', 'Lewy', 'Prawy'][i]} <b>${m.punkty[i]}</b>`,
  widok(s, ja, U) {
    const lic = s.faza !== 'gra', draft = s.faza === 'draft', taj = s.odm === 'tajemnice', ofi = p => s.faza === 'oferta' ? (s.of[p] === null ? '' : 'oferta położona') : `oferta ${s.of[p]}`, gracze = {}; for (let p = 0; p < s.n; p++) if (p !== ja) gracze[p] = { rola: lic || s.koniec && s.pasy ? '' : s.rozgrywa === p ? 'rozgrywa' : '', info: lic ? (s.odm === 'przetarg' ? ofi(p) : taj ? (s.zap[p] === null ? (s.nazywa === p ? 'nazywa atu' : '') : 'zapowiedź położona') : ostatnieOdzywki(s, p)) || (s.rece[p].length + ' kart') : `${lewT(s.lewy[p])}${s.odm === 'przetarg' ? `, oferta ${s.of[p]}` : ''}${taj && s.koniec ? `, zapowiedź ${s.zap[p]}` : ''}`, karty: s.koniec ? U.tekst(s.rozdane[p]) : s.jawne ? `<div class="opis">${karty(s.rece[p].slice().sort((a, b) => b - a))}</div>` : '' };
    gracze[ja] = { rola: !lic && s.rozgrywa === ja ? 'rozgrywa' : '', info: lic ? (s.odm === 'przetarg' ? ofi(ja) : taj ? (s.zap[ja] === null ? '' : `zapowiedź ${s.zap[ja]}`) : ostatnieOdzywki(s, ja)) : `${lewT(s.lewy[ja])}${taj ? `, zapowiedź ${s.zap[ja]}` : ''}` };
    const stol = s.odkryte.length ? (s.dz ? `<div class="opis">${lic ? 'dziadek dla rozgrywającego' : `dziadek (${strona(s, ja) === 0 ? 'twój' : 'przeciwnika'}), ${lewT(s.lewy[DZIADEK])}`}</div><div class="${strona(s, ja) === 0 && !lic ? '' : 'male'}">${U.reka(s.rece[DZIADEK], { klik: !lic && !s.koniec && s.rozgrywa === ja })}</div>` : `<div class="opis">odkryte, nie grają: ${karty(s.odkryte.slice().sort((a, b) => b - a))}${s.zakryte.length ? `; ${s.zakryte.length} zakrytych` : ''}</div>`) : s.znane ? `<div class="opis">z pierwszego rozdania (nie grają): ${karty(s.znane)}</div>` : '';
    const n = s.rece.length, lewa = lic || (s.koniec && s.pasy) ? '' : s.dz ? (() => { const o = !s.lewa.length && s.ost, t = (o ? o.lewa : s.lewa).map(x => ({ ...x, p: x.p === DZIADEK ? 2 : x.p === ja ? 0 : 1 })), g = x => x === DZIADEK ? 2 : x === ja ? 0 : 1; return U.lewa(3, t, { bierze: o ? g(o.bierze) : -1, tura: o || s.koniec ? -1 : g(s.tura), miejsca: 'sne' }); })() : srodekLewy(s, U, n, ja);
    const faza = { draft: 'draft: wybieracie po kolei', licytacja: 'licytacja', oferta: 'przetarg', atu: 'wybór atu', zap: `atu ${kolor(s.atu)}, zapowiedzi` }[s.faza];
    return { info: [...(lic || s.pasy ? [faza] : taj ? [`atu <b>${kolor(s.atu)}</b>`, `lewy <b>${s.lewy[ja]}</b> : <b>${s.lewy[1 - ja]}</b>`] : [`kontrakt <b>${s.K}${kolor(s.atu)}</b>`, `lewy rozgrywającego <b>${lewR(s)}</b> z ${s.K}`]), ...(s.por ? [`twoje PH ${s.ph[ja]}`] : [])], gracze, srodek: draft ? `<div class="karty">${s.pula.map(k => U.gram ? U.kz(k) : `<span class="karta">${U.karta(k)}</span>`).join('')}</div>` : lewa + stol + (s.odm === 'ciemno' ? `<div class="opis">szczeble: ty ${drabinaTekst(s.dr[ja])} · bot ${drabinaTekst(s.dr[1 - ja])}</div>` : '') + (s.rew ? `<div class="opis">rewanż ${s.rew} z ${REWANZ}: rozdanie już grane, ręce zamienione</div>` : ''), reka: s.koniec ? U.tekst(s.rozdane[ja]) : U.reka(s.rece[ja]), pytanie: draft ? 'Weź jedną z odkrytych kart.' : s.faza === 'oferta' ? (s.odm === 'ciemno' ? 'Połóż jeden ze swoich szczebli (zakryty). Wyższy rozgrywa.' : `Twoja tajna oferta: ile lew weźmiesz${s.n === 4 ? 'cie' : ''}? Wyższa rozgrywa i wybiera atu.`) : s.faza === 'atu' ? (taj ? 'Nazwij atu; przeciwnik wychodzi.' : `Wygrałeś przetarg (${s.K}): nazwij atu.`) : s.faza === 'zap' ? 'Twoja tajna zapowiedź: ile lew weźmiesz dokładnie?' : lic ? `Ile lew weźmiesz${s.n === 4 ? 'cie' : ''} i w jakim atu?` : s.tura === DZIADEK && s.dz ? 'Grasz z dziadka.' : '' };
  },
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...(s.dz ? [] : s.odkryte), ...s.zakryte, ...(s.faza === 'draft' ? s.pula : [])], talia: T32,
};
export default G;
