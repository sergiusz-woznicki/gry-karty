// Talie kolekcji Muminki i All In: karty wyglądają jak w głównym Stoliku (zwykłe znaki i kolory, preferencja Talia działa); skóra tylko dokleja oznaczenie.
// Gra podaje talię w G.talia ('fiolet' | 'rosliny' | 'allin'), a wejście strony robi ustawSkore(SKORY[G.talia]). Opis kart: gry/spec-coop-klimat/coop-klimat-karty.txt.
// Bez grafik z talii (prawa autorskie): tylko znaki i litery.
import { S, R, ranga, DRUGA } from '../wspolne/karty.js';
// rośliny z talii roślinnej: po jednej na liczbę 2-9, na wskazanym kolorze (0 ♣, 1 ♦, 2 ♥, 3 ♠)
export const ROSLINY = { [0 * 16 + 2]: 'kwiaty wodne', [3 * 16 + 3]: 'krzew z jagodami', [1 * 16 + 4]: 'słonecznik', [2 * 16 + 5]: 'piwonia', [3 * 16 + 6]: 'gwiazdki', [2 * 16 + 7]: 'tulipany', [1 * 16 + 8]: 'pierzaste liście', [0 * 16 + 9]: 'długie liście' };
const dokoncz = (h, dod, tytul) => h.replace(/<\/span>$/, `${dod}</span>`).replace('<span ', `<span title="${tytul}" `);
const rosliny = (k, k0) => { const h = k0(k), p = ROSLINY[k]; return p ? dokoncz(h, '❀', `roślina: ${p}`) : h; };
// All In: symbole efektów od góry: F fioletowa karta, B biała, W biała ze strzałkami, n ręka z liczbą, M moneta, S spirala, O oko. Kolory: ♠ zegar, ♥ maska, ♦ skarabeusz, ♣ drzewo.
export const NAZWY_ALLIN = ['drzewo', 'skarabeusz', 'maska', 'zegar'];
export const OPIS_SYMBOLI = 'F fioletowa karta, B biała, W biała ze strzałkami, cyfra: ręka z liczbą, M moneta, S spirala, O oko';
export const SYMBOLE = { // kolor 0 ♣ drzewo, 1 ♦ skarabeusz, 2 ♥ maska, 3 ♠ zegar: rangi 2..14 (A = 14)
  3: { 2: 'FFF', 3: 'FFB', 4: '4M', 5: 'FBM', 6: '5S', 7: 'BM', 8: '4', 9: 'BFS', 10: 'FF', 11: 'BS', 12: '3', 13: 'BS', 14: 'F' },
  2: { 2: 'FFM', 3: 'FFB', 4: '4M', 5: 'FBM', 6: '5S', 7: 'BM', 8: 'FM', 9: 'BFS', 10: 'FF', 11: 'BF', 12: 'FS', 13: 'BS', 14: 'F' },
  1: { 2: 'BMO', 3: '4M', 4: 'FFB', 5: 'FBO', 6: 'BM', 7: 'FFS', 8: 'BWS', 9: 'FF', 10: 'BFS', 11: '3', 12: 'BS', 13: 'FS', 14: 'B' },
  0: { 2: 'BWW', 3: '4M', 4: 'BWM', 5: '5S', 6: 'BM', 7: 'FFS', 8: 'BWS', 9: 'FF', 10: 'BW', 11: 'FS', 12: 'BF', 13: 'FS', 14: 'B' } };
export const RUN = 'MMBO'; // obie karty run: MM, B, O (sim/gabinet.js: RRWE)
export const symbole = k => S(k) === 4 ? RUN : SYMBOLE[S(k)][R(k) === 1 ? 14 : R(k)] || '';
const allin = (k, k0) => { const h = k0(k); if (S(k) === 4) return dokoncz(h.replace('★', '↯'), `<sub>${symbole(k)}</sub>`, `karta run, symbole: ${symbole(k)}`); return dokoncz(h, `<sub>${symbole(k)}</sub>`, `${NAZWY_ALLIN[S(k)]} ${ranga(R(k))}, symbole: ${symbole(k)} (${OPIS_SYMBOLI})`); };
// dwie talie (Powódź, Goście): fioletowa bez oznaczeń, roślinna (+ DRUGA) z roślinami i dopiskiem w title
const dwie = (k, k0) => { if (k < DRUGA) return k0(k); const h = k0(k), p = ROSLINY[k - DRUGA]; return p ? dokoncz(h, '❀', `talia roślinna, roślina: ${p}`) : h.replace('<span ', '<span title="talia roślinna" '); };
export const SKORY = { fiolet: null, rosliny, allin, dwie };
