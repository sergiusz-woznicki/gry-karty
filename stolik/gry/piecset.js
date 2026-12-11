// 500: licytacja lew i atu, talon, joker i dwa walety jako najwyższe atuty, misera. Zasady: gry/wybrane/tt-500.txt.
import { S, R, K, talia, kolor, karta, karty, lew as lewT, ile, usun } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js';
import { nowaGraLewowa, poloz, doKoloru, losujRece, szybkaKarta, srodekLewy } from '../wspolne/lewy.js'; import { nowaLicytacja, licytuj, zOdz, odz, punktyPB, opisKontraktu, zgodnyUklad, slowa, wycena, rozsadne, szybkaOdzywka } from '../wspolne/licytacja.js';
export const JOKER = K(4, 15); const MIANA = 'CDHSN', KOL = 'SCDHN', BAZA = { S: 40, C: 60, D: 80, H: 100, N: 120 }, BRAT = c => 3 - c; // drugi kolor tej samej barwy
export const wart = o => o === 'M' ? 250 : o === 'O' ? 490 : BAZA[o.at(-1)] + (parseInt(o) - 6) * 100; // otwarta misera: 500 punktów, ale w licytacji pod 10♥
const ODZ = [6, 7, 8, 9, 10].flatMap(w => [...KOL].map(m => w + m)).concat('M', 'O').sort((a, b) => wart(a) - wart(b)), T43 = [...talia(5, 14, [0, 3]), ...talia(4, 14, [1, 2]), JOKER], T33 = [...talia(7), JOKER];
const para = (s, p) => s.n === 4 ? [p, (p + 2) % 4] : [p], zNim = (s, p) => p === s.gracz || (s.n === 4 && p === (s.gracz + 2) % 4), lewR = s => s.lewy.reduce((a, x, p) => a + (zNim(s, p) ? x : 0), 0), misera = s => s.kontrakt === 'M' || s.kontrakt === 'O';
const nazwaK = o => o === 'M' ? 'Misera' : o === 'O' ? 'Otwarta misera' : odz(o), pauzuje = (s, p) => s.kontrakt !== null && misera(s) && s.n === 4 && p === (s.gracz + 2) % 4;
const WAGI = { 3: [[1.16, .54, .1, .61, .16, .07], [1.12, 0, 0, 1.12, .54, .26]], 4: [[3.83, .34, .08, .37, .11, 0], [3.98, 0, 0, .71, .39, .21]] };
// ręka oczami wybranego atu: joker i walety przeliczone na wysokie atuty
export const jakAtu = (r, m) => r.map(k => k === JOKER ? (m < 4 ? K(m, 15) : K(0, 14)) : m < 4 && R(k) === 11 && (S(k) === m || S(k) === BRAT(m)) ? K(m, 15) : k);
function wyceniacz(s, p = s.tura) { const x = s.n === 4 && slowa(s.lic, p, 4).find(y => y.p === (p + 2) % 4); return m => wycena(jakAtu(s.rece[p], m), m, WAGI[s.n]) + (x && x.m !== null ? (x.m === m ? 1.4 : .4) : 0); }
const boczne = (s, L) => { const t = s.nazwane, f = L.filter(k => k !== JOKER && S(k) !== t && !(R(k) === 11 && S(k) === BRAT(t))); return f.length >= 3 - s.odl.length ? f : L; };
const niska = r => ile(r, k => k === JOKER || R(k) > 11) * 2 + ile(r, k => R(k) > 8 && R(k) < 12) <= 6;
const G = {
  id: 'piecset', nazwa: '500', krotko: 'Licytacja, talon, joker i dwa walety na czele atutów', plik: 'wybrane/tt-500.txt',
  wersja: '4 osoby w parach (43 karty) albo 3 osoby, każdy sobie (33 karty). Punktacja do 500 z miserą albo lżejsza, do 60. Jokera w BA przypisujesz do koloru dopiero, gdy nim wychodzisz.',
  opcje: [{ id: 'sklad', nazwa: 'Gracze', lista: [['4', '4 osoby, pary'], ['3', '3 osoby']] }, { id: 'punkty', nazwa: 'Punktacja', lista: [['lekka', 'lżejsza, jak półbrydż, do 60'], ['500', 'klasyczna, do 500, z miserą']] }],
  mecz: (o, l) => { const n = parseInt(o.sklad); return { n, start: Math.floor(l() * n), kontrakt: null }; }, nazwy: m => m.n === 4 ? ['Ty', 'Lewy', 'Partner', 'Prawy'] : ['Ty', 'Lewy', 'Prawy'],
  kolorKarty: (s, k) => k === JOKER ? (s.atu === 4 && s.jk !== null ? s.jk : s.atu ?? 4) : s.atu < 4 && s.atu !== null && R(k) === 11 && S(k) === BRAT(s.atu) ? s.atu : S(k),
  silaKarty: (s, k) => k === JOKER ? 30 : s.atu < 4 && s.atu !== null && R(k) === 11 && (S(k) === s.atu || S(k) === BRAT(s.atu)) ? (S(k) === s.atu ? 21 : 20) : R(k),
  wLewie: s => misera(s) && s.n === 4 ? 3 : s.n, nastepny: (s, p) => { do p = (p + 1) % s.n; while (pauzuje(s, p)); return p; },
  rozdaj(m, los) {
    const n = m.n, t = tasuj((n === 4 ? T43 : T33).slice(), los), s = nowaGraLewowa(Array.from({ length: n }, (_, p) => t.slice(p * 10, p * 10 + 10)), null, (m.start + m.nr) % n);
    return Object.assign(s, { n, lekka: m.o.punkty === 'lekka', talon: t.slice(n * 10), odl: [], lic: nowaLicytacja(), gracz: null, kontrakt: null, K: 0, jk: null, byly: [0, 0, 0, 0], zagrane: s.rece.map(() => []), faza: 'licytacja' });
  },
  ruchy(s) {
    if (s.faza === 'licytacja') { const o = s.lic.ost, siedem = s.lic.odz.some(x => parseInt(x.o) >= 7); return ['pas', ...ODZ.filter(x => (!o || wart(x) > wart(o.o)) && (x === 'M' ? !s.lekka && siedem : x === 'O' ? !s.lekka : true))]; }
    if (s.faza === 'odklada') return s.rece[s.tura].slice(); const L = doKoloru(G, s); if (s.lewa.length || s.atu !== 4 || !L.includes(JOKER)) return L;
    const c = [0, 1, 2, 3].filter(x => !s.byly[x]); return [...L.filter(k => k !== JOKER), ...(c.length ? c : [0, 1, 2, 3]).map(x => 'J' + MIANA[x])];
  },
  graj(s, r) {
    const p = s.tura; if (s.faza === 'licytacja') { const w = licytuj(s, r, s.n, true); if (w === 'pasy') s.koniec = s.pasy = true; if (w === 'kontrakt') { const { p: q, o } = s.lic.ost, mi = o === 'M' || o === 'O'; Object.assign(s, { faza: 'odklada', gracz: q, kontrakt: o, K: mi ? 0 : zOdz(o).w, nazwane: mi ? 4 : zOdz(o).m, tura: q }); s.rece[q].push(...s.talon); s.talon = []; } return; }
    if (s.faza === 'odklada') { s.odl.push(usun(s.rece[p], r)); if (s.odl.length === 3) { s.faza = 'gra'; s.atu = s.nazwane; } return; }
    if (typeof r === 'string') { s.jk = MIANA.indexOf(r[1]); r = JOKER; } if (!s.lewa.length && G.kolorKarty(s, r) < 4) s.byly[G.kolorKarty(s, r)] = 1;
    s.zagrane[p].push(r); const w = poloz(G, s, r); if (w >= 0 && (!s.rece[w].length || (misera(s) && w === s.gracz))) s.koniec = true;
  },
  wynik(s) {
    const n = s.n, punkty = Array(n).fill(0); if (s.pasy) return { punkty, opis: '<strong>Same pasy</strong><br>rozdaje się jeszcze raz' }; const lw = lewR(s), mi = misera(s), ok = mi ? !lw : lw >= s.K; let w;
    if (s.lekka) { const [a, b] = punktyPB(s.K, lw); for (let p = 0; p < n; p++) punkty[p] = zNim(s, p) ? a : b; }
    else { w = mi ? (s.kontrakt === 'O' ? 500 : 250) : wart(s.kontrakt); const wy = ok && lw === 10 ? Math.max(w, 250) : ok ? w : -w; for (let p = 0; p < n; p++) punkty[p] = zNim(s, p) ? wy : mi ? 0 : 10 * para(s, p).reduce((a, q) => a + s.lewy[q], 0); }
    const kto = s.gracz === 0 ? 'ty' : G.nazwy(s)[s.gracz].toLowerCase(); return { punkty, opis: `<strong>${nazwaK(s.kontrakt)}, ${kto}: ${mi ? (ok ? 'udana' : 'wzięta lewa') : opisKontraktu(s.K, lw)}</strong><br>${lewT(lw)}; punkty ${n === 4 ? `wy ${punkty[0]}, oni ${punkty[1]}` : punkty.join(' : ')}` };
  },
  zamknij(m, s) { if (s.pasy) { m.historia.pop(); m.nr--; m.start = (m.start + 1) % m.n; } else m.udany = s.lekka ? null : G.wynik(s).punkty[s.gracz] > 0 ? s.gracz : -1; },
  koniecMeczu(m) { // klasycznie: 500 trzeba dociągnąć własnym kontraktem; -500 przegrywa
    const p = m.punkty, n = m.n, naj = Math.max(...p); let w; if (m.o.punkty === 'lekka') { if (naj < 60) return null; w = p.map((x, i) => x === naj ? i : -1).filter(i => i >= 0); } else if (m.udany >= 0 && p[m.udany] >= 500) w = n === 4 ? [m.udany, (m.udany + 2) % 4] : [m.udany]; else if (Math.min(...p) <= -500) w = p.map((x, i) => x === naj ? i : -1).filter(i => i >= 0); else return null;
    const ja = w.includes(0), remis = ja && w.length > (n === 4 ? 2 : 1), my = n === 4; return { wygrana: remis ? null : ja, tekst: `${remis ? 'Remis' : ja ? (my ? 'Wygraliście' : 'Wygrałeś') : my ? 'Przegraliście' : 'Przegrałeś'} ${my ? `${p[0]} : ${p[1]}` : p.join(' : ')}` };
  },
  losuj: (s, kto, los) => zgodnyUklad(() => losujRece(G, s, kto, los, { widoczne: s.kontrakt === 'O' && s.lewy.some(x => x) ? [s.gracz] : [], dodatkowe: [...(s.talon.length ? [{ karty: s.talon, daj: (d, t) => { d.talon = t; } }] : []), ...(s.odl.length && kto !== s.gracz ? [{ karty: s.odl, daj: (d, t) => { d.odl = t; } }] : [])] }), slowa(s.lic, kto, s.n), (d, p) => { const x = slowa(s.lic, -1, s.n).find(y => y.p === p); return x && x.m !== null ? jakAtu(d.rece[p], x.m) : d.rece[p]; }),
  szybki(s, L, los) {
    const p = s.tura; if (s.faza === 'licytacja') { if (s.lic.ost && s.n === 4 && s.lic.ost.p === (p + 2) % 4) return 'pas'; if (L.includes('O') && niska(s.rece[p])) { if (L.includes('M') && los() < .5) return 'M'; } return szybkaOdzywka(L, wyceniacz(s), los, .4); }
    if (s.faza === 'odklada') { const r = s.rece[p], t = s.nazwane, dl = c => ile(r, k => S(k) === c), v = k => misera(s) ? -R(k) - dl(S(k)) : (k === JOKER || (t < 4 && (S(k) === t || (R(k) === 11 && S(k) === BRAT(t)))) ? 60 : R(k) === 14 ? 25 : R(k) + dl(S(k)) * 2) + los() * 3; return L.reduce((a, b) => v(b) < v(a) ? b : a); }
    const k = L.filter(x => typeof x === 'number'), j = L.length - k.length; if (j && (!k.length || los() < .3)) return L[k.length + Math.floor(los() * j)]; const razem = (a, b) => zNim(s, a) === zNim(s, b); return szybkaKarta(G, s, k, los, { razem, chce: !misera(s) });
  },
  kandydaci: (s, L) => s.faza === 'licytacja' ? rozsadne(L, wyceniacz(s), 1.2, () => niska(s.rece[s.tura])) : s.faza === 'odklada' && s.nazwane < 4 ? boczne(s, L) : L,
  kolumny: s => s.faza === 'licytacja' ? 5 : 0, kolejnoscMian: KOL, etap: s => s.faza, jednostka: 'punkty', testM: 80, punktyNazwa: (m, i) => m.n === 4 ? (i > 1 ? '' : `${i ? 'oni' : 'wy'} <b>${m.punkty[i]}</b>`) : `${['Ty', 'Lewy', 'Prawy'][i]} <b>${m.punkty[i]}</b>`,
  etykieta: (s, r) => r[0] === 'J' ? `${karta(JOKER)} jako ${kolor(MIANA.indexOf(r[1]))}` : nazwaK(r), opis: (s, r) => s.faza === 'licytacja' ? nazwaK(r) : typeof r === 'string' ? `joker jako ${kolor(MIANA.indexOf(r[1]))}` : null,
  widok(s, ja, U) {
    const lic = s.faza === 'licytacja', gra = s.faza === 'gra', g = {}, a = gra && s.atu < 4 ? s.atu : null, pokaz = a === null ? { sila: k => G.silaKarty(s, k) } : { grupa: k => G.kolorKarty(s, k), sila: k => G.silaKarty(s, k), kolejnosc: [a, ...[3, 2, 0, 1].filter(c => c !== a)] }, mow = p => s.lic.odz.filter(x => x.p === p).map(x => nazwaK(x.o)).join(', ');
    for (let p = 0; p < s.n; p++) g[p] = { rola: s.gracz === p ? 'rozgrywa' : pauzuje(s, p) ? 'pauzuje' : '', info: lic || s.pasy ? mow(p) : gra && !pauzuje(s, p) ? lewT(s.lewy[p]) : '', karty: p === ja ? '' : s.koniec ? U.tekst(s.rece[p].concat(s.zagrane[p]), pokaz) : s.kontrakt === 'O' && p === s.gracz && s.lewy.some(x => x) ? U.tekst(s.rece[p], pokaz) : '' };
    const odl = s.odl.length && ja === s.gracz ? `<div class="opis">odłożone: ${karty(s.odl)}</div>` : ''; return { info: lic || s.pasy ? ['licytacja'] : [`kontrakt <b>${nazwaK(s.kontrakt)}</b>`, ...(gra && !misera(s) ? [`lewy rozgrywającego <b>${lewR(s)}</b> z ${s.K}`] : [])], gracze: g, srodek: (gra ? srodekLewy(s, U, s.n, ja) : '') + odl,
      reka: s.koniec ? U.tekst(s.rece[ja].concat(s.zagrane[ja]), pokaz) : U.reka(s.rece[ja], pokaz), pytanie: lic ? `Ile lew weźmie${s.n === 4 ? 'cie' : 'sz'} i w jakim atu? Pas jest ostateczny.` : s.faza === 'odklada' ? `Masz już talon. Odłóż jeszcze ${3 - s.odl.length}.` : misera(s) ? (zNim(s, ja) ? 'Nie weź żadnej lewy.' : 'Rozgrywający ma wziąć lewę.') : '' };
  },
  wyjasnij: s => ['Licytujesz liczbę lew (6-10) i atu. Pas jest ostateczny. Rozgrywający bierze talon i odkłada 3 karty.', 'Atu od góry: joker, walet atu, walet drugiego koloru tej samej barwy (przy ♥ walet ♦), potem A K Q 10…', ...(s.lekka ? [] : ['Misera: nie weźmiesz żadnej lewy, grasz sam (partner pauzuje). Otwarta misera: to samo z kartami na stole po pierwszej lewie.']), 'Joker w BA: najwyższa karta; wychodząc nim, nazywasz kolor.'],
  karty: s => [...s.rece.flat(), ...s.zeszlo, ...s.talon, ...s.odl], talia: s => s.n === 4 ? T43 : T33,
};
export default G;
