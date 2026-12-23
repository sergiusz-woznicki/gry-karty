// Słońce wraca (Muminki, talia fioletowa): koop, nie lewowa. Cztery ogniska budzą śpiących (Mała Mi, Panna Migotka, Muminek), zima co turę próbuje coś zgasić.
// Zasady: gry/spec-coop-klimat/coop-klimat-muminki-zima.txt, sim/zima.js (silnik ten sam). Regicide tylko jako wzór ekranu koop.
import { S, R, K, karta, karty, kolor, usun, ile_ } from '../../wspolne/karty.js'; import { tasuj, los as ziarno } from '../../wspolne/los.js'; import { kopia } from '../../wspolne/bot.js';
const BOBEK = K(4, 1), HATI = K(4, 2), JOKERY = [BOBEK, HATI], ASY = [0, 1, 2, 3].map(c => K(c, 14)), TALIA = [0, 1, 2, 3].flatMap(c => [...Array.from({ length: 8 }, (_, i) => K(c, i + 3)), K(c, 14)]), SPALI = ['Mała Mi', 'Panna Migotka', 'Muminek'], WAKE = [2, 3, 4], MIESIECY = 3;
const joker = k => S(k) === 4, nazwaJ = k => k === BOBEK ? 'Bobek' : 'Hatifnatowie', ozn = k => joker(k) ? `<span class="k3">${nazwaJ(k)}</span>` : karta(k), kolory = [0, 1, 2, 3];
const gotowy = (s, c) => s.lvl[c] >= 3, wierzch = (s, c) => s.ogn[c].length ? R(s.ogn[c].at(-1)) : 0, brakuje = (s, c) => WAKE[s.lvl[c]] - s.ogn[c].length;
const nieJokery = t => t.filter(k => !joker(k)), martwa = (s, k) => !joker(k) && R(k) < 14 && (gotowy(s, S(k)) || R(k) <= wierzch(s, S(k)));
const drewno = (s, k) => !joker(k) && R(k) < 14 && !gotowy(s, S(k)) && R(k) > wierzch(s, S(k)), asyDo = s => kolory.filter(c => !gotowy(s, c) && s.ogn[c].length && !s.as[c]);
const POZ = { 8: 'łatwy', 6: 'normalny', 5: 'trudny' };
function tasujStan(s, t) { return tasuj(t, ziarno(s.sd = (s.sd * 1103515245 + 12345) >>> 0)); } // przetasowanie z ziarna w stanie (rozdaj losuje, losuj() zmienia: bot nie przewidzi kolejności)
function dobierz(s) { // karta z talii; pusta talia: przetasuj odrzucone (trzy razy), za czwartym zima została na zawsze
  if (!s.talia.length) { s.shuf++; if (s.shuf > MIESIECY) { koniec(s, false, 'zima została na zawsze (talia skończyła się czwarty raz)'); return null; } s.talia = tasujStan(s, s.odrz); s.odrz = []; s.zd.push(`przetasowanie ${s.shuf} z ${MIESIECY}`); if (!s.talia.length) { koniec(s, false, 'nie ma czym grać'); return null; } }
  return s.talia.pop();
}
function koniec(s, ok, powod) { s.koniec = true; s.wygrana = ok; s.powod = powod; }
function budzenie(s) { // od razu po każdej karcie: tyle kart z wierzchu na odrzucone; kolor skończony: reszta ogniska i as też
  for (const c of kolory) while (!gotowy(s, c) && s.ogn[c].length >= WAKE[s.lvl[c]]) {
    for (let i = 0; i < WAKE[s.lvl[c]]; i++) s.odrz.push(s.ogn[c].pop()); const l = s.lvl[c]++; s.zd.push(`${SPALI[l]} wstaje (${kolor(c)})`); if (l === 0) s.mi++; if (l === 1) s.kw++;
    if (gotowy(s, c)) { s.odrz.push(...s.ogn[c]); s.ogn[c] = []; if (s.as[c]) { s.odrz.push(s.as[c]); s.as[c] = 0; } s.zd.push(`${kolor(c)}: wiosna, kolor skończony`); } }
  if (kolory.every(c => gotowy(s, c))) koniec(s, true, 'wszystkie cztery słońca wstały');
}
function jokerEfekt(s, k, p) { // wylosowany joker (przy dobieraniu albo przez zimę): efekt, potem na odrzucone
  s.odrz.push(k);
  if (k === BOBEK) { const h = s.rece[p]; if (h.length) { const w = h.reduce((a, b) => R(b) > R(a) ? b : a); usun(h, w); s.odrz.push(w); s.zd.push(`Bobek zabiera graczowi „${s.imiona[p]}” najwyższą kartę: ${karta(w)}`); } else s.zd.push('Bobek: nie ma czego zabrać'); }
  else { s.zd.push('Hatifnatowie niosą burzę'); for (const c of kolory) if (!gotowy(s, c)) { if (s.as[c]) { s.zd.push(`zgasł as obok ${kolor(c)}`); s.odrz.push(s.as[c]); s.as[c] = 0; } else if (s.ogn[c].length) { const x = s.ogn[c].pop(); s.zd.push(`zgasło drewno ${karta(x)}`); s.odrz.push(x); } } }
}
// efekt zimy po odkryciu karty c (nie jokera); warcz: Mała Mi pomija
function zimaEfekt(s, c, warcz) {
  s.odrz.push(c); const q = S(c), r = R(c);
  if (warcz) { s.mi--; s.zd.push(`Mała Mi warczy: ${karta(c)} nic nie robi`); return; }
  if (r === 14) { s.zd.push(`Zima odkrywa ${karta(c)}: as, nic`); return; } if (gotowy(s, q)) { s.zd.push(`Zima odkrywa ${karta(c)}: ${kolor(q)} już ma wiosnę, nic`); return; }
  if (wierzch(s, q) > r) { s.zd.push(`Zima odkrywa ${karta(c)}: ognisko ma wyżej (${wierzch(s, q)}), nic`); return; }
  if (s.as[q]) { s.zd.push(`Zima odkrywa ${karta(c)}: zgasł as obok ${kolor(q)}`); s.odrz.push(s.as[q]); s.as[q] = 0; return; }
  if (s.ogn[q].length) { const x = s.ogn[q].pop(); s.zd.push(`Zima odkrywa ${karta(c)}: zgasło drewno ${karta(x)}`); s.odrz.push(x); return; }
  s.snieg++; s.zd.push(`Zima odkrywa ${karta(c)}: przybywa zaspa (${s.snieg} z ${s.lim})`); if (s.snieg >= s.lim) koniec(s, false, `zasp ${s.snieg}: Dolina zasypana`);
}
const szkodzi = (s, c) => { const q = S(c); return R(c) < 14 && !gotowy(s, q) && wierzch(s, q) <= R(c); }; // karta zimy by zaszkodziła (as lub drewno albo zaspa)
function zima(s) {
  const c = dobierz(s); if (c === null) return; if (joker(c)) { jokerEfekt(s, c, s.tura); s.zd.push(`(zimę zastępuje ${nazwaJ(c)})`); return nastepna(s); }
  if (s.mi > 0 && szkodzi(s, c)) { s.zc = c; s.faza = 'warcz'; return; } zimaEfekt(s, c, false); nastepna(s);
}
function nastepna(s) { if (s.koniec) return; s.pauza++; s.tura = (s.tura + 1) % s.n; s.zag = 0; s.faza = 'kwiat'; normalizuj(s); }
function koniecTury(s) { // dobierz do pełnej ręki (jokery od razu, dobierz następną), potem zima
  const p = s.tura; while (s.rece[p].length < s.reka && !s.koniec) { const c = dobierz(s); if (c === null) return; if (joker(c)) { jokerEfekt(s, c, p); continue; } s.rece[p].push(c); }
  if (!s.koniec) zima(s);
}
function normalizuj(s) { // puste fazy pomijamy bez klikania
  for (;;) { if (s.koniec) return; const p = s.tura;
    if (s.faza === 'kwiat') { if (s.kw > 0 && nieJokery(s.odrz).length) return; s.faza = 'zagraj'; continue; }
    if (s.faza === 'zagraj') { if (s.zag < 2 && ruchyZagraj(s).length > 1) return; s.faza = 'odrzuc'; continue; }
    if (s.faza === 'odrzuc') { if (s.rece[p].some(k => martwa(s, k))) return; s.faza = 'dobierz'; }
    if (s.faza === 'dobierz') { koniecTury(s); return; } return; }
}
const ruchyZagraj = s => { const h = s.rece[s.tura], L = ['dość']; for (const k of [...new Set(h)]) { if (R(k) === 14) for (const o of asyDo(s)) L.push({ a: 'as', k, o }); else if (drewno(s, k)) L.push(k); } return L; };
const G = {
  id: 'zima', nazwa: 'Słońce wraca', krotko: 'Koop: cztery ogniska budzą śpiących, zima co turę próbuje coś zgasić (w stronę Regicide)', plik: 'spec-coop-klimat/coop-klimat-muminki-zima.txt', talia: 'fiolet',
  wersja: 'Mała Mi warczy na zimę: decyduję ja (wspólna decyzja), także gdy zima odkryta w turze bota; kwiat Panny Migotki bierze ten, czyja tura (bierze kartę do własnej ręki). Jokera odkrytego przez zimę nie da się pominąć warczeniem. Kwiat nie bierze jokerów z odrzuconych. Odrzucone są jawne. Wolno rozmawiać o kolorach i planach, nie o liczbach.',
  opcje: [{ id: 'osob', nazwa: 'Gracze', lista: [['2', '2 osoby'], ['3', '3 osoby'], ['1', 'solo']] }, { id: 'poziom', nazwa: 'Poziom', lista: [['6', 'normalny (6 zasp)'], ['8', 'łatwy (8 zasp)'], ['5', 'trudny (5 zasp)']] }],
  mecz: o => ({ n: +o.osob, lim: +o.poziom, ok: null }), nazwy: m => ({ 1: ['Ty'], 2: ['Ty', 'Partner'], 3: ['Ty', 'Lewy', 'Prawy'] })[m.n], steruje: (s, p) => s.faza === 'warcz' ? 0 : p,
  rozdaj(m, los) {
    const t = tasuj(TALIA.slice(), los), reka = m.n === 1 ? 6 : 5, rece = Array.from({ length: m.n }, () => t.splice(0, reka)), talia = tasuj([...t, ...JOKERY], los);
    const s = { n: m.n, imiona: G.nazwy(m), reka, rece, talia, odrz: [], ogn: kolory.map(c => [K(c, 2)]), as: [0, 0, 0, 0], lvl: [0, 0, 0, 0], mi: 0, kw: 0, snieg: 0, lim: m.lim, shuf: 0, tura: 0, zag: 0, faza: 'kwiat', zc: 0, pauza: 0, koniec: false, wygrana: null, powod: '', zd: [], ostatnia: [], sd: Math.floor(los() * 2 ** 31) + 1, ruch: 0 };
    normalizuj(s); return s;
  },
  ruchy(s) {
    if (s.koniec) return []; const p = s.tura;
    if (s.faza === 'kwiat') return ['bez kwiatu', ...[...new Set(nieJokery(s.odrz))].sort((a, b) => a - b)];
    if (s.faza === 'zagraj') return ruchyZagraj(s); if (s.faza === 'odrzuc') return ['bez odrzucania', ...[...new Set(s.rece[p].filter(k => martwa(s, k)))]];
    return ['warcz', 'nie warcz'];
  },
  graj(s, r) {
    s.zd = []; s.ruch++; const p = s.tura;
    if (s.faza === 'kwiat') { if (r !== 'bez kwiatu') { usun(s.odrz, r); s.rece[p].push(r); s.kw--; s.zd.push(`Panna Migotka przynosi kwiat: ${karta(r)} wraca na rękę`); } s.faza = 'zagraj'; }
    else if (s.faza === 'zagraj') { if (r !== 'dość') { const k = typeof r === 'number' ? r : r.k; usun(s.rece[p], k); if (typeof r === 'number') s.ogn[S(k)].push(k); else s.as[r.o] = k; s.zag++; budzenie(s); } else s.zag = 2; }
    else if (s.faza === 'odrzuc') { if (r !== 'bez odrzucania') { usun(s.rece[p], r); s.odrz.push(r); } s.faza = 'dobierz'; }
    else if (s.faza === 'warcz') { const c = s.zc; s.zc = 0; zimaEfekt(s, c, r === 'warcz'); if (!s.koniec) nastepna(s); s.ostatnia = s.zd.slice(); return; }
    if (!s.koniec) normalizuj(s); if (s.zd.length) s.ostatnia = s.zd.slice();
  },
  zdarzenia: s => s.zd.slice(),
  wynik(s) { return { punkty: Array(s.n).fill(s.wygrana ? 1 : 0), opis: `<strong>${s.wygrana ? 'Słońce wróciło do Doliny' : 'Zima została'}</strong><br>${s.powod}; zasp ${s.snieg} z ${s.lim}, obudzonych ${s.lvl.reduce((a, b) => a + b, 0)} z 12` }; },
  zamknij(m, s) { m.ok = s.wygrana; m.snieg = s.snieg; },
  koniecMeczu: m => m.nr < 1 ? null : { wygrana: !!m.ok, tekst: m.ok ? `Wygrana (zasp ${m.snieg} z ${m.lim})` : `Przegrana (zasp ${m.snieg} z ${m.lim})` },
  tytul: m => `Poziom: ${POZ[m.lim]}`, bezPunktow: true, jednostka: 'szansa na wygraną, w punktach procentowych', testM: 40,
  ocena: s => Array(s.n).fill(s.wygrana ? 100 : 6 * s.lvl.reduce((a, b) => a + b, 0)),
  // losowanie: nieznane są ręce innych i talia (kolejność); odrzucone, ogniska i własna ręka są jawne
  losuj(s, kto, los) {
    const d = kopia(s), pula = [...s.talia]; s.rece.forEach((r, p) => { if (p !== kto) pula.push(...r); }); tasuj(pula, los); let q = 0;
    s.rece.forEach((r, p) => { if (p !== kto) { d.rece[p] = pula.slice(q, q + r.length); q += r.length; } }); d.talia = pula.slice(q); d.sd = Math.floor(los() * 2 ** 31) + 1; return d;
  },
  // bot gra jak „gracz rozsądny” z sim/zima.js (wyszukiwanie z samym wynikiem na końcu było dużo słabsze: 5% zamiast 56% przy 30 próbach)
  rada: s => s.koniec ? null : G.szybki(s, G.ruchy(s)),
  // szybki: gracz rozsądny z sim/zima.js
  szybki(s, L, los) {
    const p = s.tura, h = s.rece[p];
    if (s.faza === 'warcz') { const q = S(s.zc), pusty = !s.ogn[q].length; return !s.as[q] && (s.ogn[q].length >= 2 || (pusty && s.snieg >= s.lim - 1)) ? 'warcz' : 'nie warcz'; }
    if (s.faza === 'kwiat') { let b = null, bv = 99; for (const c of new Set(nieJokery(s.odrz))) if (drewno(s, c)) { const v = R(c) - wierzch(s, S(c)) - s.ogn[S(c)].length * 2; if (v < bv) { bv = v; b = c; } } return b !== null && bv < 0 ? b : 'bez kwiatu'; }
    if (s.faza === 'odrzuc') return L.find(x => typeof x === 'number') ?? 'bez odrzucania';
    let best = 'dość', bv = -1;
    for (const x of L) { if (x === 'dość') continue; let v;
      if (typeof x === 'object') { const q = x.o; v = s.ogn[q].length * 1.1 - (wierzch(s, q) >= 9 ? 2 : 0) - 1.2; }
      else { const c = S(x), r = R(x), luka = r - wierzch(s, c) - 1, potrzeba = WAKE[s.lvl[c]] - s.ogn[c].length - 1, miejsce = h.filter(y => S(y) === c && y !== x && R(y) > r && R(y) < 14).length, wyzej = 10 - r;
        v = potrzeba <= 0 ? 6 - r * .15 + s.lvl[c] : 3 + s.ogn[c].length - luka * .25 + miejsce * .4 - (wyzej < potrzeba ? 6 : 0); }
      if (v > bv) { bv = v; best = x; } }
    return best;
  },
  etap: s => s.faza,
  etykieta: (s, r) => typeof r === 'number' ? ozn(r) : typeof r === 'object' ? `As ${karta(r.k)} obok ${kolor(r.o)}` : r === 'dość' ? 'Dość' : r === 'bez kwiatu' ? 'Bez kwiatu' : r === 'bez odrzucania' ? 'Bez odrzucania' : r === 'warcz' ? 'Mała Mi warczy' : 'Niech zima działa',
  tokeny: (s, r) => ['k' + r.k, 'o' + r.o],
  opis(s, r) {
    if (s.faza === 'kwiat') return r === 'bez kwiatu' ? 'bez kwiatu' : `kwiat: bierze z odrzuconych ${karta(r)}`; if (s.faza === 'warcz') return r === 'warcz' ? 'Mała Mi warczy na zimę' : 'zima działa';
    if (s.faza === 'odrzuc') return r === 'bez odrzucania' ? 'nic nie odrzuca' : `odrzuca ${karta(r)}`; if (r === 'dość') return 'kończy zagrywanie';
    return typeof r === 'object' ? `kładzie asa ${karta(r.k)} obok ogniska ${kolor(r.o)}` : `kładzie ${karta(r)} na ognisku ${kolor(S(r))}`;
  },
  jawny: () => true,
  widok(s, ja, U, m) {
    const ma = s.faza === 'zagraj' && U.gram, L = U.gram ? G.ruchy(s) : [], cele = new Set(L.filter(r => typeof r === 'object').map(r => 'o' + r.o)), N = s.imiona;
    const ogniska = kolory.map(c => { const g = gotowy(s, c), spi = g ? `${U.zk('sl')} wiosna` : `${U.zk('spi')} śpi ${U.zk(['mi', 'mg', 'mu'][s.lvl[c]])} ${SPALI[s.lvl[c]]}: potrzeba ${WAKE[s.lvl[c]]} kart, jest ${s.ogn[c].length}`, t = `${kolor(c)} ${spi}<br>${U.zk('og')} ognisko: ${g ? 'skończone' : s.ogn[c].length ? karty(s.ogn[c]) : 'puste'}${s.as[c] ? `<br>obok as ${karta(s.as[c])}` : ''}`;
      return cele.has('o' + c) ? U.cel('o' + c, t, 'stos') : `<div class="opis${g ? ' ok' : ''}">${t}</div>`; }).join('');
    const odrz = nieJokery(s.odrz), jok = s.odrz.filter(joker).map(nazwaJ), kwiat = s.faza === 'kwiat' && U.gram, g = {};
    for (let p = 0; p < s.n; p++) if (p !== ja) g[p] = { info: ile_(s.rece[p].length, 'karta', 'karty', 'kart') };
    return { info: [`${U.zk('sl')} słońca <b>${s.lvl.filter(x => x >= 3).length}</b> z 4`, `${U.zk('za')} zaspy <b>${s.snieg}</b> z ${s.lim}`, `talia ${s.talia.length}, przetasowań ${Math.min(s.shuf, MIESIECY)} z ${MIESIECY}`, `${U.zk('mi')} warknięcia Małej Mi: ${s.mi}, ${U.zk('kw')} kwiaty: ${s.kw}`], gracze: g,
      srodek: `<div class="stosy-zima">${ogniska}</div>` + (s.zc ? `<div class="wynik">Zima odkryła ${karta(s.zc)}</div>` : '') + `<div class="opis">odrzucone (${odrz.length}): ${kwiat ? U.reka(odrz, { klik: true }) : odrz.length ? karty(odrz.slice().sort((a, b) => S(a) - S(b) || R(a) - R(b))) : 'nic'}${jok.length ? ` · jokery: ${jok.join(', ')}` : ''}</div>`,
      reka: U.reka(s.rece[ja]),
      pytanie: s.faza === 'kwiat' ? (s.tura === ja ? 'Panna Migotka przynosi kwiat: dotknij karty z odrzuconych albo „Bez kwiatu”.' : `${N[s.tura]} decyduje o kwiecie.`) : s.faza === 'zagraj' ? (ma ? `Zagraj do dwóch kart (zagrane: ${s.zag}): drewno na swoje ognisko, as dotknij i wskaż ognisko. Gdy dość: „Dość”.` : '') : s.faza === 'odrzuc' ? 'Wolno odrzucić jedną kartę, której nie da się już dołożyć: dotknij jej albo „Bez odrzucania”.' : s.faza === 'warcz' ? `Zima odkryła ${karta(s.zc)} i by zaszkodziła. Mała Mi ma warknąć (pominie tę kartę)?` : '' };
  },
  wyjasnij: s => ['Każdy kolor ma ognisko (zaczyna od dwójki, żaru) i śpiącego: najpierw Mała Mi (budzi ją 2 karty w ognisku), potem Panna Migotka (3), na końcu Muminek (4). Obudzenie zdejmuje te karty z wierzchu na odrzucone.', 'Drewno: liczba wyższa niż wierzchnia na ognisku swojego koloru (puste przyjmie każdą). As: obok palącego się ogniska, jeden na ognisko; ogrzeje je raz (zima zgasi najpierw jego).', 'Zima co turę odkrywa kartę: liczba niższa niż wierzch ogniska albo as albo kolor skończony: nic. Inaczej gaśnie as obok, potem wierzchnie drewno, a bez nich przybywa zaspa.', 'Mała Mi (po obudzeniu, raz każda) warczy na zimę: pomija odkrytą kartę. Panna Migotka (raz każda) przynosi kwiat: na początku tury bierzesz dowolną kartę z odrzuconych. Muminek: kolor skończony.', 'Wygrana: cztery słońca. Przegrana: tyle zasp, ile na poziomie, albo czwarte przetasowanie talii.'],
  karty: s => [...s.rece.flat(), ...s.talia, ...s.odrz, ...s.ogn.flat(), ...s.as.filter(Boolean), ...(s.zc ? [s.zc] : [])], zbior: [...TALIA, ...kolory.map(c => K(c, 2)), ...JOKERY],
};
export default G;
