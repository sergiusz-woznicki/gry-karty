// Karty, odzywki i objaśnienia systemu jako tekst na ekran.
import { KOLORY } from './gra.js'; import { regulaPL } from './reguly-pl.js'; import { esc } from '../../wspolne/ekran.js';
export const ZNAK = ['♣', '♦', '♥', '♠', 'BA'], KTO = ['N', 'E', 'S', 'W'], OPIS = ['N (partner)', 'E', 'S (ty)', 'W'];
let FIG = 'WDKA'; export const ustawFigury = f => { FIG = f; }; // z preferencji Figury (ekran.js figury)
export const ranga = r => r <= 10 ? String(r) : FIG[r - 11];
export const kolor = s => s === 4 ? 'BA' : `<span class="k${s}">${ZNAK[s]}</span>`;
export const karta = k => `<span class="k${k.s}">${ranga(k.r)}${ZNAK[k.s]}</span>`;
export const odz = o => o === 'P' ? 'pas' : o === 'X' ? 'ktr' : o === 'XX' ? 'rktr' : o[0] + kolor(KOLORY.indexOf(o[1]));
// "12-21 hcp, 5+H Forcing" -> "12-21 PH, 5+♥ (forsuje)"
export const poPolsku = w => esc(w || '').replace(/(\d|\+|\?)([CDHS])(?=\s|$|,)/g, (_, a, b) => `${a}${kolor(KOLORY.indexOf(b))}`)
  .replace('support pts', 'PH z układem').replaceAll('hcp', 'PH').replace('NotrumpSystemsOn', '').replace('Artificial', '(sztuczna)').replace('Forcing', '(forsuje)').replace(/^\? PH,? ?/, '').replace(/^\?$/, '').replace(/ ,/g, ',').trim() || 'nic pewnego';
export const regula = n => n ? ` <small>[${esc(regulaPL(n))}]</small>` : '';
const zakres = (a, b, max) => a <= 0 && b >= max ? 'dowolnie' : b >= max ? `${a}+` : a === b ? `${a}` : a <= 0 ? `najwyżej ${b}` : `${a}-${b}`;
const NAZWY = { C: 'trefle', D: 'kara', H: 'kiery', S: 'piki' };
export const brak = m => m.kind === 'points' ? `Masz ${m.actual} PH, potrzeba ${zakres(m.min, m.max, 30)}${m.with_shape ? ' przy tym układzie' : ''}` : m.kind === 'length' ? `${NAZWY[m.suit][0].toUpperCase()}${NAZWY[m.suit].slice(1)}: masz ${m.actual}, potrzeba ${zakres(m.min, m.max, 8)}` : m.kind === 'balanced' ? 'Ręka nie jest zrównoważona' : m.kind === 'shape' ? 'Nie ten układ ręki' : `Za słabe honory${m.suit ? ` w kolorze ${kolor(KOLORY.indexOf(m.suit))}` : ''}`;
