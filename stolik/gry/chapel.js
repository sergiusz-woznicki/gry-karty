// Chapel (Playlines Games, 2024), solo: goście wchodzą w przejścia kaplicy i przepychają stojących na ławki i do przodu. Zasady: gry/wybrane/solo-chapel.txt, pomiary: sim/chapel.mjs.
// Kaplica s.b: pole = rząd * 7 + kolumna, rząd 0 na dole (wejście); kolumny 0, 3, 6 to przejścia, 1-2 i 4-5 pary ławek. Rząd 3 (pola 21, 24, 27) to przód: tam gość znika i działa.
// Fazy: wejscie (s.g wchodzi w jedno z trzech przejść: nowy gość albo heretyk), ruch (s.g wypchnięty z pola s.z). Ruch: { p: pole }. Przesunięcia bez wyboru robią się same.
// Kaskada nigdy nie utyka: w rzędzie idzie cały czas w jedną stronę, bo wrócić na pole z tej kaskady nie wolno, a z przejścia zawsze można w górę.
import { K, R, S, karta, karty, ranga, talia, ZNAK, ile_ } from '../wspolne/karty.js'; import { los, tasuj } from '../wspolne/los.js'; import { kopia } from '../wspolne/bot.js';
export const HER = [K(4, 1), K(4, 2)], PARY = [0, 1, 2].flatMap(r => [r * 7 + 1, r * 7 + 4]), przejscie = i => i % 7 % 3 === 0;
/** 0 wierny, 1 prorok, 2 łotr, 3 dobroczyńca, 4 heretyk. */
export const typ = k => S(k) === 4 ? 4 : R(k) > 10 ? 3 : S(k) === 3 ? 1 : S(k) === 0 ? 2 : 0;
export const TYP = ['wierny', 'prorok', 'łotr', 'dobroczyńca', 'heretyk'], waga = k => typ(k) < 3 ? R(k) : 0;
/** Czy wchodzący n ruszy stojącego s. Swój rusza niższego swojego; wierny nie rusza łotra, łotr proroka, prorok wiernego. */
export const rusza = (n, s) => { const a = typ(n), b = typ(s); return a > 2 || b > 2 ? true : a === b ? R(n) > R(s) : b !== (a + 2) % 3; };
const ZLY = -60, NAZ = k => S(k) === 4 ? '★' : ranga(R(k)) + ZNAK[S(k)], pkt = n => ile_(n, 'punkt', 'punkty', 'punktów');
const gotowa = (b, i) => b[i] !== null && b[i + 1] !== null && waga(b[i]) + waga(b[i + 1]) >= 10, liczySie = (kol, i, sch) => !sch || !(kol === 0 && i % 7 === 4 || kol === 6 && i % 7 === 1);
/** Pary ławek, które zapunktuje dobroczyńca na przodzie przejścia kol. */
export const doPunktow = (b, kol, sch) => PARY.filter(i => liczySie(kol, i, sch) && gotowa(b, i));
export const dokad = (i, byl) => (przejscie(i) ? [i + 7, i - 1, i + 1] : [i - 1, i + 1]).filter(j => j === i + 7 || Math.floor(j / 7) === Math.floor(i / 7) && !byl.includes(j));
const heretycy = s => s.b.filter(k => k !== null && typ(k) === 4).length, koszt = s => s.zeal ? 2 : 1;
export const wynikS = s => s.zdj.length - s.dob.length * koszt(s) - s.kosz.length - heretycy(s) * koszt(s), wygrana = s => !s.lost && wynikS(s) >= s.cel;

function herezja(s, kol, kto) { // kto: gość, przez którego doszło do herezji
  const z = [kto]; for (let i = kol; i < 21; i += 7) if (s.b[i] !== null) { z.push(s.b[i]); s.b[i] = null; } s.kosz.push(...z); s.zd.push(`<b>Herezja</b>, odrzucasz: ${karty(z)}`);
  if (++s.her > 2) { s.lost = 'trzeci heretyk'; return koniec(s); } s.g = HER[s.her - 1]; s.z = null; s.byl = []; s.faza = 'wejscie';
}
const koniec = s => { s.g = null; s.z = null; s.faza = 'wejscie'; s.koniec = true; };
function nastepny(s) { s.g = null; s.z = null; s.byl = []; s.faza = 'wejscie'; if (!s.t.length) return koniec(s); s.g = s.t.pop(); }
function wypchnij(s, i, kto) { const st = s.b[i]; s.b[i] = kto; s.byl.push(i); if (st === null) return nastepny(s); s.g = st; s.z = i; s.faza = 'ruch'; }
function przod(s, kol) {
  const g = s.g, t = typ(g); if (t === 4) { s.kosz.push(g); s.lost = 'heretyk doszedł na przód'; s.zd.push(`${karta(g)} heretyk na przodzie`); return koniec(s); }
  if (t === 0) { s.kosz.push(g); s.zd.push(`${karta(g)} wierny na przodzie: odrzucony`); return nastepny(s); } if (t < 3) { s.zd.push(`${karta(g)} ${TYP[t]} na przodzie`); return herezja(s, kol, g); }
  const L = doPunktow(s.b, kol, s.sch), z = L.flatMap(i => [s.b[i], s.b[i + 1]]); for (const i of L) s.b[i] = s.b[i + 1] = null; s.zdj.push(...z); s.dob.push(g); s.zd.push(`${karta(g)} <b>dobroczyńca na przodzie</b>: ${L.length ? `${karty(z)}, +${z.length}` : 'żadna para nie jest gotowa'}, −${koszt(s)}`); nastepny(s);
}
function krok(s, p) { if (s.faza === 'wejscie') { const st = s.b[p]; if (st !== null && !rusza(s.g, st)) { s.zd.push(`${karta(s.g)} nie rusza ${karta(st)}`); return herezja(s, p, s.g); } return wypchnij(s, p, s.g); } if (p > 20) return przod(s, p - 21); s.zd.push(`${karta(s.g)} → ${gdzie(p)}`); wypchnij(s, p, s.g); }
const KOL = ['lewe przejście', 'ławka', 'ławka', 'środkowe przejście', 'ławka', 'ławka', 'prawe przejście'], gdzie = p => p > 20 ? 'przód' : `${KOL[p % 7]}, rząd ${Math.floor(p / 7) + 1}`;

// --- rada: lekki stan { b, t: stos, o: odrzuconych, p: zdjętych, d: dobroczyńców, h: heretyków, x: przegrana }, karty jak wszędzie, puste pole -1 ---
export const USTAW = { prob: 20, bez: '' }; const HOR = 6, SZER = 8, TY = Array.from({ length: 80 }, (_, k) => typ(k)), WA = Array.from({ length: 80 }, (_, k) => waga(k)), RU = Array.from({ length: 80 }, (_, n) => Array.from({ length: 80 }, (_, s) => rusza(n, s)));
const lekki = s => ({ b: s.b.map(k => k === null ? -1 : k), o: s.kosz.length, p: s.zdj.length, d: s.dob.length, h: s.her, x: 0 }), kopL = s => ({ b: s.b.slice(), o: s.o, p: s.p, d: s.d, h: s.h, x: s.x });
const kon = (W, s, r) => { const k = String.fromCharCode(...s.b.map(x => x + 1), s.o, s.p, s.d, s.h, s.x); if (!W.has(k)) W.set(k, { s, r }); };
function wejdzL(W, s, g, i, r, sch) { const t = kopL(s), st = t.b[i]; if (st < 0) { t.b[i] = g; kon(W, t, r); } else if (RU[g][st]) { t.b[i] = g; dalejL(W, t, st, i, 1 << i, r, sch); } else herL(W, t, i, r, sch); }
function herL(W, s, kol, r, sch) { s.o++; for (let i = kol; i < 21; i += 7) if (s.b[i] >= 0) { s.o++; s.b[i] = -1; } if (++s.h > 2) { s.x = 1; kon(W, s, r); } else for (const i of [0, 3, 6]) wejdzL(W, s, HER[s.h - 1], i, r, sch); }
function polozL(W, s, g, j, byl, r, sch) { if (j > 20) return przodL(W, kopL(s), g, j - 21, r, sch); const t = kopL(s), x = t.b[j]; t.b[j] = g; if (x < 0) kon(W, t, r); else dalejL(W, t, x, j, byl | 1 << j, r, sch); }
function dalejL(W, s, g, i, byl, r, sch) { const c = i % 7; if (c % 3 === 0) polozL(W, s, g, i + 7, byl, r, sch); if (c > 0 && !(byl >> i - 1 & 1)) polozL(W, s, g, i - 1, byl, r, sch); if (c < 6 && !(byl >> i + 1 & 1)) polozL(W, s, g, i + 1, byl, r, sch); }
function przodL(W, s, g, kol, r, sch) { const t = TY[g]; if (t === 4) { s.x = 1; s.o++; return kon(W, s, r); } if (t === 0) { s.o++; return kon(W, s, r); } if (t < 3) return herL(W, s, kol, r, sch); s.d++; for (const i of PARY) if (s.b[i] >= 0 && s.b[i + 1] >= 0 && WA[s.b[i]] + WA[s.b[i + 1]] >= 10 && liczySie(kol, i, sch)) { s.p += 2; s.b[i] = s.b[i + 1] = -1; } kon(W, s, r); }
/** Wszystkie stany po dokończeniu tury, każdy z pierwszym ruchem, który do niego prowadzi. */
export function wyniki(s) { const W = new Map(), x = lekki(s), byl = s.byl.reduce((a, i) => a | 1 << i, 0); for (const r of G.ruchy(s)) if (s.faza === 'wejscie') wejdzL(W, x, s.g, r.p, r, s.sch); else polozL(W, x, s.g, r.p, byl, r, s.sch); return [...W.values()]; }
const nowyL = (s, g, sch) => { const W = new Map(); for (const i of [0, 3, 6]) wejdzL(W, s, g, i, null, sch); return [...W.values()]; };
const wynikL = (s, k) => { if (s.x) return ZLY; let v = s.p - s.d * k - s.o; for (const x of s.b) if (x > 0 && TY[x] === 4) v -= k; return v; };
function jakosc(s, zost, k) { // stan w trakcie: punkty i to, co z niego jeszcze wyniknie; f maleje pod koniec talii
  if (s.x) return ZLY; const f = Math.min(1, zost / 10); let v = s.p - s.d * k - s.o - (s.h === 2 ? 5 * f : s.h * f);
  for (let i = 0; i < 21; i++) { const c = s.b[i]; if (c < 0) continue; const t = TY[c], r = i / 7 | 0; if (przejscie(i)) v += t === 3 ? f * (.3 + .35 * r) : t === 4 ? -k - f * r * 1.5 : t === 0 ? -f * r * .25 : -f * (.2 + r * .7); else if (t > 2) v -= t === 3 ? .7 * f : k; }
  for (const i of PARY) { const x = s.b[i], y = s.b[i + 1]; if (x < 0 && y < 0) continue; if (x < 0 || y < 0) v += f * WA[x < 0 ? y : x] * .08; else v += WA[x] + WA[y] >= 10 ? 1.5 * f : -.3 * f; } return v;
}
const najl = (L, z, k, l) => { let b, bv = -1e9; for (const o of L) { const v = jakosc(o.s, z, k) + l() * .3; if (v > bv) { bv = v; b = o; } } return b; };
function rada(s, l) {
  if (s.koniec) return null; const RL = G.ruchy(s); if (RL.length === 1) return RL[0]; const k = koszt(s), z = s.t.length; let L = wyniki(s); if (USTAW.bez === 'prosto' && s.faza === 'ruch') return RL.at(0); if (USTAW.bez === 'mysli') return najl(L, z, k, l).r;
  if (!z) { let b = L[0]; for (const o of L) if (wynikL(o.s, k) > wynikL(b.s, k)) b = o; return b.r; }
  L = L.map(o => ({ ...o, v: jakosc(o.s, z, k) })).sort((a, b) => b.v - a.v).slice(0, SZER); if (L.every(o => o.r === L[0].r)) return L[0].r; for (const o of L) o.v = 0;
  for (let i = 0; i < USTAW.prob; i++) { const h = tasuj(s.t.slice(), l).slice(0, HOR), zi = Math.floor(l() * 1e9); for (const o of L) { const l2 = los(zi); let d = o.s, zo = z; for (const q of h) { if (d.x) break; d = najl(nowyL(d, q, s.sch), --zo, k, l2).s; } o.v += zo ? jakosc(d, zo, k) : wynikL(d, k); } }
  return L.reduce((a, b) => b.v > a.v ? b : a).r;
}
const G = {
  id: 'chapel', nazwa: 'Chapel', krotko: 'Goście wchodzą do kaplicy i przepychają się w przejściach: zapełniaj ławki, prowadź dobroczyńców na przód i nie dopuść do herezji', plik: 'wybrane/solo-chapel.txt',
  wersja: 'pełne zasady z oboma trudniejszymi wariantami. Kto wchodzi, kogo rusza, sprawdza Stolik i ostrzega przed herezją. Do wygranej trzeba 20 punktów, oryginalny cel jest w opcji.',
  opcje: [{ id: 'cel', nazwa: 'Do wygranej', lista: [['20', '20 punktów (gorliwość: 15)'], ['25', 'trudniej: 25 (gorliwość: 20)'], ['15', 'łatwiej: 15 (gorliwość: 10)'], ['1', 'oryginał: więcej niż 0']] }, { id: 'wariant', nazwa: 'Wariant', lista: [['zwykly', 'zwykły'], ['zeal', 'gorliwość: dobroczyńca i heretyk kosztują 2'], ['schizma', 'schizma: z boku punktuje tylko swoja strona'], ['oba', 'gorliwość i schizma']] }], testOpcje: o => o.cel === '20' || o.wariant === 'zwykly',
  mecz: () => ({ n: 1 }), nazwy: () => ['Ty'],
  rozdaj(m, l) { const w = m.o.wariant, zeal = w === 'zeal' || w === 'oba', s = { cel: +m.o.cel - (zeal && m.o.cel !== '1' ? 5 : 0), zeal, sch: w === 'schizma' || w === 'oba', t: tasuj(talia(1, 13), l), b: Array(21).fill(null), g: null, z: null, byl: [], her: 0, kosz: [], zdj: [], dob: [], lost: '', faza: 'wejscie', zd: [], tura: 0, pauza: 0, koniec: false }; nastepny(s); return s; },
  talia: () => [...talia(1, 13), ...HER], karty: s => [...s.t, ...(s.g === null ? [] : [s.g]), ...s.b.filter(k => k !== null), ...s.kosz, ...s.zdj, ...s.dob, ...HER.slice(Math.min(2, s.her))],
  ruchy: s => s.koniec ? [] : s.faza === 'wejscie' ? [0, 3, 6].map(p => ({ p })) : dokad(s.z, s.byl).map(p => ({ p })),
  graj(s, r) { s.zd = []; krok(s, r.p); while (!s.koniec && s.faza === 'ruch') { const L = dokad(s.z, s.byl); if (L.length > 1) break; krok(s, L[0]); } },
  zdarzenia: s => s.zd, opis: () => '',
  wynik(s) { const w = wygrana(s), h = heretycy(s); return { punkty: [s.lost ? 0 : wynikS(s)], opis: `<strong>${s.lost ? `Przegrana: ${s.lost}` : `${w ? 'Wygrana' : 'Przegrana'}: ${pkt(wynikS(s))}, trzeba ${s.cel}`}</strong>${s.lost ? '' : `<br>z ławek ${s.zdj.length}, dobroczyńcy −${s.dob.length * koszt(s)}, odrzucone −${s.kosz.length}, heretycy w kaplicy −${h * koszt(s)}`}` }; },
  zamknij(m, s) { m.wyg = wygrana(s); }, koniecMeczu: m => m.nr ? { wygrana: m.wyg, tekst: m.wyg ? 'Wygrana' : 'Przegrana' } : null,
  losuj(s, ja, l) { const d = kopia(s); tasuj(d.t, l); return d; }, ocena: s => [s.lost ? ZLY : wynikS(s) + 10 * wygrana(s)], horyzont: 100, testM: 12, rada,
  szybki: (s, L, l) => najl(wyniki(s), s.t.length, koszt(s), l).r, tokeny: (s, r) => ['p' + r.p], etap: s => s.faza, jednostka: 'punkty', bezPunktow: true, bezDziennika: true,
  etykieta: (s, r) => { const st = r.p < 21 ? s.b[r.p] : null; return `${NAZ(s.g)}: ${gdzie(r.p)}${r.p > 20 ? ` (${skutek(s, r.p - 21)})` : st === null ? '' : s.faza === 'wejscie' && !rusza(s.g, st) ? ' (herezja)' : `, wypycha ${NAZ(st)}`}`; },
  widok(s, ja, U) {
    const moge = new Set(U.gram ? G.ruchy(s).map(r => r.p) : []), kon = s.koniec, g = s.g, zle = p => s.faza === 'wejscie' && g !== null && s.b[p] !== null && !rusza(g, s.b[p]);
    const pole = p => { const k = s.b[p], para = !przejscie(p) && gotowa(s.b, p - p % 7 % 3 + 1), kl = `miejsce${przejscie(p) ? ' alejka' : ''}${para ? ' gotowa' : ''}${p === s.z ? ' tu' : ''}`, op = moge.has(p) ? zle(p) ? 'herezja' : s.faza === 'wejscie' ? '▲' : p === s.z + 7 ? '▲' : p < s.z ? '◀' : '▶' : '&nbsp;'; const h = `<b${k === null ? '' : ` class="k${S(k) === 4 ? 3 : S(k)}"`}>${k === null ? '·' : NAZ(k)}</b>${k === null ? '' : U.moc(k)}<i>${op}</i>`; return moge.has(p) ? U.cel('p' + p, h, kl) : `<span class="${kl}">${h}</span>`; };
    const przodP = c => c % 3 ? '<span></span>' : moge.has(21 + c) ? U.cel('p' + (21 + c), `<b>▲</b><i>${skutek(s, c)}</i>`, 'miejsce przodek') : '<span class="miejsce przodek"><i>przód</i></span>';
    const plan = `<div class="kaplica">${[0, 1, 2, 3, 4, 5, 6].map(przodP).join('')}${[2, 1, 0].flatMap(r => [0, 1, 2, 3, 4, 5, 6].map(c => pole(r * 7 + c))).join('')}</div>`;
    return { info: [`w talii <b>${s.t.length}</b>`, `punkty <b>${wynikS(s)}/${s.cel}</b>`, `z ławek <b>${s.zdj.length}</b>`, `odrzucone <b>${s.kosz.length}</b>`, `herezje <b>${s.her}/3</b>`], gracze: {}, srodek: plan,
      reka: g === null || kon ? '' : `<div class="karty"><span class="karta k${S(g) === 4 ? 3 : S(g)}">${NAZ(g)}${U.moc(g)}</span></div>`,
      pytanie: !U.gram || g === null ? '' : s.faza === 'wejscie' ? `${typ(g) === 4 ? 'Wchodzi heretyk' : `Wchodzi ${TYP[typ(g)]}`}. Którym przejściem?` : `${TYP[typ(g)][0].toUpperCase() + TYP[typ(g)].slice(1)} wypchnięty. Dokąd idzie?` };
  },
  wyjasnij: s => [`♦ ♥ od asa do 10 to wierni, ♠ prorocy, ♣ łotrzy. ${ranga(11)}, ${ranga(12)} i ${ranga(13)} to dobroczyńcy, ★ to heretyk. As to 1.`, 'Nowy gość wchodzi na dole jednego z trzech przejść. Jeśli ktoś tam stoi, musi go ruszyć, inaczej jest herezja. Nie rusza: wierny łotra, łotr proroka, prorok wiernego. Swojego rusza tylko niższego. Dobroczyńca i heretyk ruszają każdego i każdy rusza ich.', 'Wypchnięty z przejścia idzie w górę albo na ławkę obok, wypchnięty z ławki dalej w bok. Gdy tam ktoś jest, wypycha go bez względu na kolor. Na pole z tej samej kaskady się nie wraca.', `Dobroczyńca na przodzie zdejmuje pary ławek z sumą co najmniej 10 (podwójna ramka)${s.sch ? '. Z bocznego przejścia tylko po swojej stronie' : ''}. Każda karta to 1 punkt, dobroczyńca kosztuje ${koszt(s)}. Dobroczyńca i heretyk na ławce liczą się jako 0.`, 'Wierny na przodzie przepada. Prorok albo łotr na przodzie to herezja. Heretyk na przodzie to przegrana.', 'Herezja: odrzucasz tego gościa i wszystkich z tego przejścia (nie z ławek), a do kaplicy wchodzi heretyk. Trzecia herezja to przegrana.', `Na koniec: karty z ławek, minus odrzucone, minus ${koszt(s)} za dobroczyńcę na przodzie, minus ${koszt(s)} za heretyka w kaplicy. Trzeba ${s.cel}.`],
};
const skutek = (s, kol) => { const t = typ(s.g); return t === 4 ? 'przegrana' : t === 0 ? 'odrzucony' : t < 3 ? 'herezja' : `+${2 * doPunktow(s.b, kol, s.sch).length} −${koszt(s)}`; };
export default G;
