// Naturalny (Jassem): odzywki według zasad tomu 1 podręcznika (lekcje 12, 13, 21-23); po node build.mjs test: node test/naturalny.mjs
import { SYSTEMY } from './tmp/licytacja.mjs'; import { existsSync } from 'node:fs';
const N = SYSTEMY.naturalny;
// ręka jak w książce: piki kiery kara trefle, D = Q, W = J
const reka = s => { const [S, H, D, C] = s.split(' ').map(x => x === '-' ? '' : x.replace(/10/g, 'T').replace(/D/g, 'Q').replace(/W/g, 'J')); return [C, D, H, S].join('.'); };
// Własne ręce (zasady jak w podręczniku, ręce nie z książki); zadania z podręcznika, jeśli są: _ref/brydz (prywatne, poza gitem)
const P = [
  // otwarcia: 1 w kolor 12-19 z czwórki, najdłuższy, równe starszy; BA zrównoważone bez piątki; 20+ dwójka
  ['K84 AW5 9862 K73', [], 'P'], ['K84 AW5 D862 K73', [], '1D'], ['AD72 K863 W4 K92', [], '1S'], ['K9 AD4 KW1083 D52', [], '1D'],
  ['KD3 A95 KW74 A82', [], '1N'], ['AK5 KD2 AW84 KD3', [], '2N'], ['AKDW82 K5 A3 AK4', [], '2S'], ['A6 AKD95 AK74 K2', [], '2H'],
  // odpowiedzi na 1♥: poparcie z czwórką 7-10, kolor na jedynce, 1BA; 11-13 kolor najniżej; 14+ skok albo 2BA
  ...[['D9832 74 K852 A6', '1S'], ['K74 D962 W853 K4', '2H'], ['D85 K3 W962 K874', '1N'], ['K52 84 AD3 KW1065', '2C'],
    ['AKW74 D5 K83 A62', '2S'], ['KD4 A5 KW83 AW62', '2N'], ['953 8 D874 W9632', 'P']].map(([r, o]) => [r, ['1H', 'P'], o]),
  // po dwójce nie wolno pasować: poparcie z trójki (starszy przed własnym kolorem), swój kolor z piątki, inaczej BA
  ['954 863 97432 85', ['2H', 'P'], '3H'], ['DW862 7 9643 852', ['2C', 'P'], '2S'], ['983 W74 8652 943', ['2S', 'P'], '3S'], ['W83 W742 8652 94', ['2C', 'P'], '2N'],
  // otwierający z minimum: pas po 1BA, po podniesieniu i po dograniej; po nowym kolorze partnera nie wolno
  ...[['1N', 'P'], ['2H', 'P'], ['4H', 'P'], ['1S', '1N']].map(([o, w]) => ['K84 AD95 K73 W82', ['1H', 'P', o, 'P'], w]),
  // pytanie o asy 4♣
  ['AD7532 A4 K3 A82', ['1S', 'P', '4C', 'P'], '4N'], ['KW8642 A3 D82 K5', ['1S', 'P', '4C', 'P'], '4H'],
];
const KS = new URL('../../../_ref/brydz/Jassem - Brydz dla samoukow - przyklady.mjs', import.meta.url);
if (existsSync(KS)) P.push(...(await import(KS.href)).P);
let zle = 0;
for (const [r, c, o] of P) { const w = N.odzywka(reka(r), c, 'N', 'None'); if (w !== o) { zle++; console.log(`ŹLE ${r} po ${c.join(' ') || '-'}: ${w}, oczekiwane ${o}`); } }
// znaczenia z lekcji 22 (przedziały drugiej odzywki otwierającego po 1♥ 1♠)
for (const [o, a, b] of [['1N', 12, 15], ['2H', 12, 15], ['2N', 16, 19], ['3C', 16, 19], ['3H', 16, 19], ['2D', 12, 19]]) {
  const z = N.zakresy(['1H', 'P', '1S', 'P', o], 'N', 'None').zakresy[0].ph; if (z[0] !== a || z[1] !== b) { zle++; console.log(`ŹLE 1♥ 1♠ ${o}: ${z.join('-')}, oczekiwane ${a}-${b}`); }
}
console.log(zle ? `błędów ${zle} z ${P.length + 6}` : `naturalny OK (${P.length + 6})`); process.exit(zle ? 1 : 0);
