// Base of Spades (Gregg Jewell), solo: przesuwasz bohaterów w rzędzie dziewięciu, aż kolory zgodzą się z królestwami nad nimi; ile par daje razem 7, taka obrona pada. Zasady: gry/wybrane/solo-base-of-spades.txt.
// s.kr: 9 królestw, s.bo: 9 bohaterów, s.ob: sześć obron w piramidzie, s.zb: zburzone (wartości), s.akt: rozkaz, s.talia, s.odl: odrzucone rozkazy, s.us: rozkazy usunięte z gry (zakryte), s.zi, s.nrT: ziarno i licznik tasowań
import { S, R, K, karta, kolor, ranga, ZNAK } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
const [T, C, H, P] = [0, 1, 2, 3], KOL = [H, T, C], trzy = r => KOL.flatMap(c => r.map(x => K(c, x))), KROL = trzy([2, 4, 6]), BOH = trzy([1, 3, 5]), OBR = [2, 3, 4, 5, 6, 7].map(r => K(P, r)), ROZ = trzy([11, 13]), TALIA = [...KROL, ...BOH, ...OBR, ...ROZ];
// rozkaz: o ile pól rusza się bohater danego koloru; zmiany po pierwszej i po drugiej zburzonej obronie: [wartość bohatera, zmiana]
export const TAB = { [K(H, 13)]: { ruch: { [H]: 3, [T]: 1, [C]: 2 }, zm: [[5, -1], [3, 1]] }, [K(T, 13)]: { ruch: { [H]: 2, [T]: 3, [C]: 1 }, zm: [[3, -1], [1, 1]] }, [K(C, 13)]: { ruch: { [H]: 1, [T]: 2, [C]: 3 }, zm: [[1, 1], [3, -1]] }, [K(H, 11)]: { ruch: { [H]: 3, [T]: 2, [C]: 1 }, zm: [[1, -1], [5, 1]] }, [K(T, 11)]: { ruch: { [H]: 1, [T]: 3, [C]: 2 }, zm: [[5, 1], [1, -1]] }, [K(C, 11)]: { ruch: { [H]: 2, [T]: 1, [C]: 3 }, zm: [[3, 1], [5, -1]] } };
const cel12 = s => s.cel === '12', zostalo = s => { let n = s.talia.length, d = s.odl.length + s.talia.length + 1; while (d > 1) { d--; n += d; } return n; };
/** Rozkazy, które jeszcze przyjdą po aktywnym: reszta talii, potem coraz mniejsze talie. */
export const przyszlo = zostalo;
export const zgodne = s => s.bo.every((k, i) => S(k) === S(s.kr[i])), gotowi = s => s.bo.reduce((a, k, i) => a + (R(k) + R(s.kr[i]) === 7 ? 1 : 0), 0);
const suma3 = z => z.slice().sort((a, b) => b - a).slice(0, 3).reduce((a, b) => a + b, 0), wygrana = s => s.zb.length >= 3 && (!cel12(s) || suma3(s.zb) >= 12);
export const przesun = (bo, a, b) => { const t = bo.slice(), [k] = t.splice(a, 1); t.splice(b, 0, k); return t; };
/** Długości ruchu bohatera k przy aktywnym rozkazie, ze zmianami, z których wolno skorzystać. */
export function dlugosci(s, k) { const t = TAB[s.akt], d = t.ruch[S(k)], o = [d]; for (let i = 0; i < Math.min(2, s.zb.length); i++) if (t.zm[i][0] === R(k)) o.push(d + t.zm[i][1]); return o; }
const losS = s => los(s.zi + 7919 * ++s.nrT);
function nowyRozkaz(s) { s.odl.push(s.akt); s.akt = null; if (!s.talia.length) { s.talia = tasuj(s.odl.sort((a, b) => a - b), losS(s)); s.odl = []; s.us.push(s.talia.pop()); } if (s.talia.length) s.akt = s.talia.pop(); else s.koniec = true; }
// ile brakuje do najbliższego ataku, który coś zburzy: najmniej zamian sąsiadów do układu, w którym kolory się zgadzają, a liczba gotowych trafia w stojącą obronę
const PERM = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], poz = new Int8Array(9);
export function odleglosc(s, zb = s.zb) {
  const mk = [[], [], [], []], mb = [[], [], [], []]; for (let i = 0; i < 9; i++) { mk[S(s.kr[i])].push(i); mb[S(s.bo[i])].push(i); } let naj = 99;
  for (const a of PERM) for (const b of PERM) for (const c of PERM) { let g = 0; for (let j = 0; j < 3; j++) { const q = [a, b, c][j], k = KOL[j]; for (let i = 0; i < 3; i++) { const x = mb[k][i], y = mk[k][q[i]]; poz[x] = y; if (R(s.bo[x]) + R(s.kr[y]) === 7) g++; } } if (g < 2 || g > 7 || zb.includes(g)) continue; const w = cel12(s) && zb.length === 2 && suma3([...zb, g]) < 12 ? 8 : cel12(s) ? (7 - g) * .5 : 0; let v = w; for (let i = 0; i < 8 && v < naj; i++) for (let j = i + 1; j < 9; j++) if (poz[i] > poz[j]) v++; if (v < naj) naj = v; }
  return naj;
}
// podpowiedź: sześć najbliższych ataku ustawień, każde sprawdzone z każdym rozkazem, który może przyjść następny (kolejności nikt nie zna, a które zostały, wiadomo)
const wart = (s, bo) => { const d = { ...s, bo }; if (zgodne(d)) { const g = gotowi(d); return g > 1 && g < 8 && !s.zb.includes(g) && wygranaPo(s, g) ? -6 : 14; } return odleglosc(d); }, wygranaPo = (s, g) => !cel12(s) || s.zb.length !== 2 || suma3([...s.zb, g]) >= 12;
export function rada(s) { const L = G.ruchy(s).map(r => { const bo = przesun(s.bo, r.a, r.b); return { r, bo, v: wart(s, bo) }; }).sort((a, b) => a.v - b.v); if (L[0].v < 0) return L[0].r; const u = [...s.talia, ...s.us], nast = s.talia.length ? u : [...s.odl, s.akt]; let naj = L[0].r, nv = 1e9;
  for (const x of L.slice(0, 6)) { let v = 0; for (const akt of nast) { const d = { ...s, bo: x.bo, akt }; let m = 99; for (const r of G.ruchy(d)) { const w = wart(d, przesun(d.bo, r.a, r.b)); if (w < m) m = w; } v += m; } v = v / nast.length + x.v * .3; if (v < nv) { nv = v; naj = x.r; } } return naj; }
const G = {
  id: 'baza', nazwa: 'Base of Spades', krotko: 'Przestawiasz bohaterów pod królestwa ich koloru, a liczba par dających siedem mówi, która obrona pada', plik: 'wybrane/solo-base-of-spades.txt',
  wersja: 'pełne zasady. Aplikacja zna tabelę rozkazów i pokazuje, dokąd bohater może pójść.', jednostka: 'zburzone obrony',
  opcje: [{ id: 'cel', nazwa: 'Cel', lista: [['3', 'trzy dowolne obrony'], ['12', 'trzy obrony, razem co najmniej 12 (trudniej)']] }],
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const s = { n: 1, cel: m.o.cel, ob: tasuj(OBR.slice(), l), kr: tasuj(KROL.slice(), l), bo: tasuj(BOH.slice(), l), talia: tasuj(ROZ.slice(), l), akt: null, odl: [], us: [], zb: [], zi: l() * 1e9 | 0, nrT: 0, atak: null, tura: 0, pauza: 0, koniec: false }; s.akt = s.talia.pop(); return s; },
  talia: () => TALIA.slice(), karty: s => [...s.ob, ...s.kr, ...s.bo, ...s.talia, ...s.odl, ...s.us, ...(s.akt === null ? [] : [s.akt])],
  ruchy(s) { if (s.koniec) return []; const L = []; for (let a = 0; a < 9; a++) { const c = new Set(); for (const d of dlugosci(s, s.bo[a])) for (const b of [a - d, a + d]) if (b >= 0 && b < 9) c.add(b); for (const b of c) L.push({ a, b }); } return L; },
  graj(s, { a, b }) { s.bo = przesun(s.bo, a, b); s.atak = null; if (zgodne(s)) { const g = gotowi(s), ok = g > 1 && g < 8 && !s.zb.includes(g); s.atak = { g, ok, bo: s.bo }; if (ok) s.zb.push(g); s.pauza++; if (wygrana(s)) { s.koniec = true; return; } s.bo = tasuj(BOH.slice(), losS(s)); } nowyRozkaz(s); },
  wynik(s) { const w = wygrana(s); return { punkty: [w ? 1 : 0], opis: `<strong>${w ? 'Baza zdobyta' : 'Koniec rozkazów'}</strong><br>zburzone: ${s.zb.length ? s.zb.map(r => karta(K(P, r))).join(' ') : 'nic'}` }; },
  koniecMeczu: m => m.nr ? { wygrana: m.punkty[0] > 0, tekst: m.punkty[0] > 0 ? 'Wygrana' : 'Przegrana' } : null,
  // nieznane: kolejność rozkazów, które usunięto, i przyszłe tasowania
  losuj(s, ja, l) { const d = kopia(s), u = tasuj([...s.talia, ...s.us], l); d.us = u.splice(0, s.us.length); d.talia = u; d.zi = l() * 1e9 | 0; return d; },
  horyzont: 6, ocena: s => [wygrana(s) ? 60 + (s.akt === null ? 0 : zostalo(s)) : s.koniec ? s.zb.length * 3 : s.zb.length * 14 - odleglosc(s) + Math.min(0, zostalo(s) - 4 * (3 - s.zb.length)) * 2],
  szybki(s, L, l) { let b = L[0], bv = 99; const d = { ...s }; for (const r of L) { d.bo = przesun(s.bo, r.a, r.b); let v = odleglosc(d) + l() * .5; if (zgodne(d)) { const g = gotowi(d); v = g > 1 && g < 8 && !s.zb.includes(g) ? -5 : v + 6; } if (v < bv) { bv = v; b = r; } } return b; },
  kandydaci(s, L) { if (L.length < 9) return L; const d = { ...s }; return L.map(r => { d.bo = przesun(s.bo, r.a, r.b); return [r, odleglosc(d)]; }).sort((a, b) => a[1] - b[1]).slice(0, 8).map(x => x[0]); },
  rada: s => s.koniec ? null : rada(s),
  tokeny: (s, r) => ['b' + r.a, 'c' + r.b], etap: () => 'gra', bezPunktow: true, testM: 12,
  etykieta: (s, r) => r.a === r.b ? `${ranga(R(s.bo[r.a]))}${ZNAK[S(s.bo[r.a])]} zostaje na miejscu` : `${ranga(R(s.bo[r.a]))}${ZNAK[S(s.bo[r.a])]} o ${Math.abs(r.a - r.b)} w ${r.b < r.a ? 'lewo' : 'prawo'}`,
  opis: (s, r) => `${karta(s.akt)}: ${karta(s.bo[r.a])} ${r.a === r.b ? 'zostaje' : `o ${Math.abs(r.a - r.b)} w ${r.b < r.a ? 'lewo' : 'prawo'}`}`, potwierdz: (s, r) => G.etykieta(s, r),
  zdarzenia: s => s.atak ? [`<b>atak ${s.atak.g}</b>: ${s.atak.ok ? `pada ${karta(K(P, s.atak.g))}` : 'takiej obrony nie ma, nic się nie dzieje'}${s.koniec && wygrana(s) ? '' : '; bohaterowie przetasowani'}`] : [],
  wyjasnij: s => ['Górny rząd to królestwa, dolny to bohaterowie. Gdy pod każdym królestwem stoi bohater w jego kolorze, następuje atak.', 'Siła ataku = ile par (królestwo i bohater pod nim) daje razem 7: 6 i as, 4 i 3, 2 i 5. Pada obrona o tej wartości. Gdy jej nie ma albo już leży, atak przepada.', 'Po ataku bohaterowie są tasowani, królestwa zostają.', 'Rozkaz mówi, o ile pól rusza się bohater danego koloru, w lewo albo w prawo, dokładnie tyle. Ci, których minął, przesuwają się o jedno miejsce.', 'Po pierwszej zburzonej obronie dochodzi zmiana dla jednej wartości bohaterów, po drugiej jeszcze jedna. Korzystać nie trzeba. Ruch o 0 też jest dozwolony.', 'Gdy talia rozkazów się skończy, tasujesz odrzucone i jeden, zakryty, wypada z gry. Rozkazów jest razem 21.', '✓ pod królestwem: kolor się zgadza. 7: razem dają siedem.', `Najpierw dotknij bohatera, potem pola, na które ma pójść.${s && !s.koniec ? ` Zostało rozkazów: ${zostalo(s) + 1}.` : ''}`],
  widok(s, ja, U) {
    const od = U.zazn.find(t => t[0] === 'b'), rz = t => `<div class="rzad9">${t.join('')}</div>`, bo = s.koniec && s.atak && wygrana(s) ? s.atak.bo : s.bo;
    const ob = k => s.zb.includes(R(k)) ? '<span class="duza" style="opacity:.35">✕</span>' : `<span class="duza">${karta(k)}</span>`, pir = [[0], [1, 2], [3, 4, 5]].map(w => `<div class="wynik">${w.map(i => ob(s.ob[i])).join(' ')}</div>`).join('');
    const kr = s.kr.map((k, i) => { const b = bo[i], zg = S(b) === S(k), g = R(b) + R(k) === 7; return U.cel('c' + i, `${ranga(R(k))}<br>${ZNAK[S(k)]}<small>${zg ? '✓' : ''}${g ? '7' : ''}&nbsp;</small>`, `karta k${S(k)}`); }), bh = bo.map((k, i) => U.cel('b' + i, `${ranga(R(k))}<br>${ZNAK[S(k)]}`, `karta k${S(k)}`));
    const t = s.akt === null ? null : TAB[s.akt], zm = t ? t.zm.slice(0, Math.min(2, s.zb.length)).map(([r, d]) => `${ranga(r)}: ${d > 0 ? '+1' : '−1'}`) : [];
    const roz = t ? `<div class="wynik">Rozkaz ${karta(s.akt)}: ${KOL.map(c => `${kolor(c)} <b>${t.ruch[c]}</b>`).join(' &nbsp;')}${zm.length ? ` · do wyboru ${zm.join(', ')}` : ''}</div>` : '';
    const ile = bo.filter((k, i) => S(k) === S(s.kr[i])).length;
    return { info: s.koniec ? [] : [`rozkazów <b>${zostalo(s) + 1}</b>`, `zburzone <b>${s.zb.length}</b> z 3`], srodek: `${pir}${rz(kr)}${rz(bh)}<div class="wynik">na miejscu ${ile} z 9, siła ataku ${gotowi({ ...s, bo })}</div>${roz}`, reka: '',
      pytanie: s.koniec ? '' : od ? 'Pod które królestwo? Podświetlone są pola w zasięgu.' : 'Wybierz bohatera.' };
  },
};
export default G;
