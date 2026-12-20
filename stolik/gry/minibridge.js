// MiniBridge: brydż bez licytacji. Punkty honorowe wyznaczają rozgrywającego, ten ogląda dziadka i sam wybiera kontrakt. Zasady: gry/wybrane/tt-minibridge.txt.
// Miejsca: 0 S (ty), 1 W, 2 N, 3 E. Gdy rozgrywa wasza para, prowadzisz obie ręce. Solo: zawsze mocniejsza para, obrona to automa z reguł.
import { S, R, BA, talia, kolor, lew as lewT, maxPo, minPo, ile } from '../wspolne/karty.js'; import { tasuj } from '../wspolne/los.js';
import { poloz, bierze, doKoloru, szybkaKarta, srodekLewy, losujRece } from '../wspolne/lewy.js';

const M = ['S', 'W', 'N', 'E'], KOD = 'CDHSN', para = p => p & 1, PH = r => r.reduce((a, k) => a + Math.max(0, R(k) - 10), 0), dl = (r, c) => ile(r, k => S(k) === c);
const DOGRANA = [5, 5, 4, 4, 3], ZA_LEWE = m => m < 2 ? 20 : 30, PROGI = { solo: [1200, 1800, 2300] };
const nazwaPoz = (w, m) => w === 1 ? 'częściówka' : w === 6 ? 'szlem' : w === 7 ? 'szlem wielki' : w === DOGRANA[m] ? 'dograna' : '';
// kontrakty: częściówka (1), dograna (3BA, 4♥♠, 5♣♦), szlem (6), wielki (7)
const KONTRAKTY = [1, 3, 4, 5, 6, 7].flatMap(w => [0, 1, 2, 3, 4].filter(m => w === 1 || w >= 6 || DOGRANA[m] === w).map(m => w + KOD[m]));
/** Punkty rozgrywających (ujemne: dla obrońców) wg punktacji minibrydża albo półbrydża. */
export function punkty(w, m, lw, pb) {
  const cel = w + 6; if (pb) return lw >= cel ? 2 * cel + (lw - cel) : -4 * (cel - lw); // obrońcy: po 2 za nadróbkę dopisuje wynik
  if (lw < cel) return -50 * (cel - lw);
  const zaLewy = m === BA ? 40 + 30 * (lw - 7) : ZA_LEWE(m) * (lw - 6); return zaLewy + (w === 1 ? 50 : 300) + (w === 6 ? 500 : w === 7 ? 1000 : 0);
}
/** Prosta pomoc z zasad: 8+ w starszym - atu, inaczej BA; 25+ dograna, 33+ szlem, 37+ wielki. */
export function pomoc(a, b) {
  const p = PH(a) + PH(b), n = [0, 1, 2, 3].map(c => dl(a, c) + dl(b, c)), st = n[3] >= 8 || n[2] >= 8 ? (n[3] >= n[2] ? 3 : 2) : -1;
  const ml = n[0] >= n[1] ? 0 : 1, m = st >= 0 ? st : [0, 1, 2, 3].every(c => dl(a, c) + dl(b, c) >= 6) || n[ml] < 9 ? BA : ml;
  const w = p >= 37 ? 7 : p >= 33 ? 6 : p >= (m < 2 ? 29 : 25) ? DOGRANA[m] : 1; return w + KOD[m];
}
const G = {
  id: 'minibridge', nazwa: 'MiniBridge', krotko: 'Brydż bez licytacji: punkty wskazują rozgrywającego, kontrakt wybiera po obejrzeniu dziadka', plik: 'wybrane/tt-minibridge.txt',
  wersja: 'baza na 4 osoby w parach (ty i partner N przeciw botom; gdy rozgrywa wasza para, prowadzisz obie ręce) i solo z automą: zawsze grasz mocniejszą parą, 8 rozdań, medale. Punktacja minibrydża albo półbrydża (bez tabeli).',
  opcje: [{ id: 'tryb', nazwa: 'Tryb', lista: [['solo', 'solo: mocniejsza para, obrona automa (8 rozdań, medale)'], ['4', '4 osoby w parach, 8 rozdań']] }, { id: 'pkt', nazwa: 'Punktacja', lista: [['mini', 'minibrydż (za lewy i premie)'], ['pb', 'półbrydż: 2 × kontrakt, bez tabeli']] }, { id: 'wyr', nazwa: 'Wyrównanie PH (4 os)', lista: [['nie', 'bez wyrównania'], ['tak', 'słabsza para dopisuje za każdy PH brakujący do 20: 40 (minibrydż) albo 3 (półbrydż)']] }],
  nazwy: () => ['Ty (S)', 'W', 'N (partner)', 'E'],
  mecz: () => ({ n: 4 }),
  rozdaj(m, los) {
    let rece; for (;;) { const t = tasuj(talia(), los); rece = [0, 1, 2, 3].map(p => t.slice(p * 13, p * 13 + 13)); const my = PH(rece[0]) + PH(rece[2]); if (my === 20) continue; if (m.o.tryb === 'solo' && my < 20) rece = [1, 2, 3, 0].map(p => rece[p]); break; }
    const ph = rece.map(PH), strona = ph[0] + ph[2] > 20 ? 0 : 1, [a, b] = strona ? [1, 3] : [0, 2], rozgrywa = ph[a] >= ph[b] ? a : b;
    return { rece, rozdane: rece.map(r => r.slice()), ph, lewa: [], ost: null, tura: rozgrywa, lewy: [0, 0, 0, 0], braki: rece.map(() => [0, 0, 0, 0, 0]), zeszlo: [], pauza: 0, koniec: false, faza: 'kontrakt', strona, rozgrywa, dziadek: (rozgrywa + 2) & 3, w: 0, atu: BA, o: m.o };
  },
  // wasza para: obie ręce prowadzisz ty
  steruje: (s, p) => s.strona === 0 && para(p) === 0 ? 0 : s.faza === 'gra' && p === s.dziadek ? s.rozgrywa : p,
  ruchy: s => s.faza === 'kontrakt' ? KONTRAKTY : doKoloru(G, s),
  graj(s, r) {
    if (s.faza === 'kontrakt') { s.w = +r[0]; s.atu = KOD.indexOf(r[1]); s.faza = 'gra'; s.tura = (s.rozgrywa + 1) & 3; s.pauza++; return; }
    if (poloz(G, s, r) >= 0 && !s.rece[s.tura].length) s.koniec = true;
  },
  // solo: obrona gra automą z zasad; bot rozgrywający wybiera kontrakt prostą pomocą
  automat(s, los) {
    if (s.faza === 'kontrakt') return G.steruje(s, s.tura) !== 0 ? pomoc(s.rece[s.rozgrywa], s.rece[s.dziadek]) : null;
    if (s.o.tryb !== 'solo' || para(s.tura) === s.strona) return null;
    const L = doKoloru(G, s), v = k => R(k) + (S(k) === s.atu ? 20 : 0); if (L.length === 1) return L[0];
    if (!s.lewa.length) { const atu = L.filter(k => S(k) === s.atu); return maxPo(atu.length ? atu : L, v); }
    const w = bierze(G, s); if (para(w.p) === para(s.tura)) return minPo(L, v); const bij = L.filter(k => S(k) === S(w.k) ? R(k) > R(w.k) && (S(w.k) === S(s.lewa[0].k) || S(k) === s.atu) : S(k) === s.atu && S(w.k) !== s.atu); return minPo(bij.length ? bij : L, v);
  },
  wynik(s) {
    const lw = s.lewy[s.strona] + s.lewy[s.strona + 2], cel = s.w + 6, pb = s.o.pkt === 'pb', x = punkty(s.w, s.atu, lw, pb), obr = pb && lw > cel ? 2 * (lw - cel) : 0;
    const my = s.strona === 0 ? x : -x, pk = [0, 0, 0, 0]; if (x >= 0) { pk[s.strona] = x; pk[1 - s.strona] = obr; } else pk[1 - s.strona] = -x;
    const wyr = s.o.wyr === 'tak' && s.o.tryb !== 'solo' ? (pb ? 3 : 40) * (20 - Math.min(s.ph[0] + s.ph[2], s.ph[1] + s.ph[3])) : 0; pk[1 - s.strona] += wyr; // wyrównanie: słabsza para to zawsze obrońcy
    return { punkty: pk, opis: `<strong>${s.w}${kolor(s.atu)} ${nazwaPoz(s.w, s.atu)} ${s.strona ? 'W-E' : 'wy'}: ${lw >= cel ? (lw > cel ? 'swoje +' + (lw - cel) : 'swoje') : 'bez ' + (cel - lw)}</strong><br>${lewT(lw)}, ${my >= 0 ? 'wy' : 'oni'} ${Math.abs(x)}${obr ? `, obrońcy ${obr}` : ''}${wyr ? `; wyrównanie PH: ${s.strona ? 'wy' : 'oni'} +${wyr}` : ''}` };
  },
  koniecMeczu(m) {
    if (m.nr < 8) return null; const a = m.punkty[0], b = m.punkty[1];
    if (m.o.tryb === 'solo') { const p = m.o.pkt === 'pb' ? null : PROGI.solo, med = p ? (a >= p[2] ? 'złoto' : a >= p[1] ? 'srebro' : a >= p[0] ? 'brąz' : '') : ''; return { wygrana: p ? a >= p[0] : a > b, tekst: `8 rozdań: ${a} pkt${p ? (med ? `, ${med}` : ', bez medalu') : `, obrońcy ${b}`}` }; }
    return { wygrana: a === b ? null : a > b, tekst: `8 rozdań: wy ${a}, oni ${b}` };
  },
  punktyNazwa: (m, i) => i > 1 ? '' : `${i ? 'oni' : 'wy'} <b>${m.punkty[i]}</b>`,
  zamknij(m) { m.punkty[2] = m.punkty[3] = 0; },
  tytul: (m) => `Rozdanie ${Math.min(8, m.nr + 1)} z 8`,
  losuj: (s, kto, los) => losujRece(G, s, kto, los, { widoczne: [s.dziadek, ...(s.strona === 0 && para(kto) === 0 ? [kto ^ 2] : [])] }),
  szybki: (s, L, los) => s.faza === 'kontrakt' ? (los() < .5 ? pomoc(s.rece[s.rozgrywa], s.rece[s.dziadek]) : L[Math.floor(los() * L.length)]) : szybkaKarta(G, s, L, los, { razem: (a, b) => para(a) === para(b) }),
  kandydaci(s, L) { if (s.faza !== 'kontrakt') return L; const p = pomoc(s.rece[s.rozgrywa], s.rece[s.dziadek]), w = +p[0], m = p[1]; return L.filter(r => r === p || r[1] === m || (r[0] === p[0] && 'HSN'.includes(r[1])) || (w >= 6 && +r[0] >= 6) || (w === 1 && +r[0] <= 5 && +r[0] === DOGRANA[KOD.indexOf(r[1])])); },
  ocena(s) { const w = G.wynik(s).punkty, y = (w[0] - w[1]) / 50; return [y, -y, y, -y]; },
  kolumny: s => s.faza === 'kontrakt' ? 5 : 0, etap: s => s.faza, bezDziennika: true,
  etykieta: (s, r) => r[0] + kolor(KOD.indexOf(r[1])),
  opis: (s, r) => s.faza === 'kontrakt' ? `${r[0]}${KOD.indexOf(r[1]) === 4 ? 'BA' : '♣♦♥♠'[KOD.indexOf(r[1])]}` : '',
  widok(s, ja, U) {
    const gra = s.faza === 'gra', odkr = p => p === ja || p === s.dziadek || (s.strona === 0 && para(p) === 0 && para(ja) === 0), my = s.strona === 0;
    const gracz = p => ({ nazwa: M[p] + (p === 2 ? ' (partner)' : ''), rola: p === s.rozgrywa ? 'rozgrywa' : p === s.dziadek ? 'dziadek' : '', info: `${s.ph[p]} PH`, karty: s.koniec ? U.tekst(s.rozdane[p]) : odkr(p) ? U.reka(s.rece[p], { klik: G.steruje(s, p) === 0 && gra }) : '' });
    const ph = s.ph[0] + s.ph[2], sr = gra ? srodekLewy(s, U, 4, ja) : `<div class="wynik">Punkty: wy ${ph}, oni ${40 - ph}. Rozgrywa <b>${M[s.rozgrywa]}</b>${my ? ' (prowadzisz obie ręce)' : ''}, dziadek ${M[s.dziadek]}.${my ? `<br>Pomoc: ${s.ph[s.rozgrywa] + s.ph[s.dziadek]} PH na obu rękach.` : ''}</div>`;
    const lw = s.lewy[s.strona] + s.lewy[s.strona + 2];
    return { info: gra ? [`<b>${s.w}${kolor(s.atu)}</b> ${my ? 'wy' : 'oni'} (${lewT(s.w + 6)})`, `lewy wy <b>${s.lewy[0] + s.lewy[2]}</b>, oni <b>${s.lewy[1] + s.lewy[3]}</b>`] : [`rozgrywa ${M[s.rozgrywa]}`], gracze: { 0: ja ? gracz(0) : { nazwa: 'S (ty)', rola: s.rozgrywa === 0 ? 'rozgrywa' : s.dziadek === 0 ? 'dziadek' : '', info: `${s.ph[0]} PH` }, 1: gracz(1), 2: gracz(2), 3: gracz(3) },
      srodek: sr, reka: s.koniec ? U.tekst(s.rozdane[ja]) : U.reka(s.rece[ja], { klik: gra }),
      pytanie: s.koniec ? '' : !gra ? 'Wybierz kontrakt: 1 częściówka (7 lew), 3BA / 4♥♠ / 5♣♦ dograna, 6 szlem, 7 wielki.' : s.tura === 2 ? 'Grasz z ręki N.' : s.tura === 0 ? 'Twoja karta.' : '', stop: gra ? `Lewy rozgrywających: ${lw}.` : '' };
  },
  wyjasnij: s => ['Brydż bez licytacji. Punkty honorowe: A 4, K 3, D 2, W 1. Rozgrywa para, która ma więcej; z niej ten, kto ma więcej. Dziadek leży odkryty od początku.', 'Kontrakt: atu albo BA i wysokość. 1 = częściówka (7 lew), dograna: 3BA (9), 4♥ 4♠ (10), 5♣ 5♦ (11); 6 szlem (12), 7 wielki (13).', s && s.o.pkt === 'pb' ? 'Punktacja półbrydża: ugrany kontrakt K lew = 2 × K, każda nadróbka +1 dla rozgrywających i +2 dla obrońców; wpadka 4 za lewę dla obrońców.' : 'Za lewę ponad 6: ♣♦ 20, ♥♠ 30, BA 40 za pierwszą i 30 za kolejne. Premia: częściówka 50, dograna 300, szlem +500, wielki +1000. Wpadka: obrońcy 50 za lewę.', ...(s && s.o.wyr === 'tak' && s.o.tryb !== 'solo' ? [`Wyrównanie PH: słabsza para (obrońcy) dopisuje za każdy PH brakujący do 20 ${s.o.pkt === 'pb' ? '3 punkty' : '40 punktów'}, niezależnie od wyniku rozdania. Liczy się, co zrobiliście ze swoją kartą.`] : []), 'Pomoc: 25+ PH razem - dograna (w młodszym 29+), 33+ szlem. 8+ kart w ♥ albo ♠ razem - ten kolor atu, inaczej zwykle BA.', ...(s && s.o.tryb === 'solo' ? ['Solo: zawsze grasz mocniejszą parą. Obrona to automa: wychodzi najwyższym atu (bez atu: najwyższą), bije najniższą, która bije; na lewę partnera najniższą. Medale za 8 rozdań: brąz 1200, srebro 1800, złoto 2300.'] : [])],
  karty: s => [...s.rece.flat(), ...s.zeszlo], talia: talia(),
};
export default G;
