// Ściąga układów do okna „?” (G.uklady(s) -> [[nazwa, przykład, uwaga], ...]); przykład to karty oddzielone spacjami, np. '7♥ 7♣ 8♥ 8♣'.
// Figury pisz J Q K A: zamieniają się na litery z ustawień (W D K A albo J Q K A).
import { ranga } from './karty.js';
const ZN = { '♣': 0, '♦': 1, '♥': 2, '♠': 3 }, FIGI = { J: 11, Q: 12, K: 13, A: 14 };
const karta = t => { const z = [...t].find(c => c in ZN), r = /^[JQKA](?=[♣♦♥♠]|$)/.test(t) ? ranga(FIGI[t[0]]) + t.slice(1) : t; return z === undefined ? r : `<span class="k${ZN[z]}">${r}</span>`; };
export const przyklad = p => p.split(' ').map(karta).join(' ');
export const tabelaUkladow = W => `<table class="uklady">${W.map(([n, p, u]) => `<tr><td><b>${n}</b>${u ? `<br><small>${u}</small>` : ''}</td><td style="white-space:nowrap">${p ? przyklad(p) : ''}</td></tr>`).join('')}</table>`;
// pięć kart jak w pokerze, od najsilniejszego
export const POKER5 = [
  ['Poker', '5♠ 6♠ 7♠ 8♠ 9♠', 'strit w jednym kolorze'],
  ['Kareta', '9♣ 9♦ 9♥ 9♠ 4♣', 'cztery tej samej rangi'],
  ['Full', 'Q♣ Q♦ Q♥ 7♠ 7♥', 'trójka + para'],
  ['Kolor', '2♥ 6♥ 9♥ J♥ K♥', 'pięć w jednym kolorze'],
  ['Strit', '5♣ 6♦ 7♥ 8♠ 9♣', 'pięć kolejnych'],
  ['Trójka', '8♣ 8♦ 8♥ K♠ 3♦', ''],
  ['Dwie pary', 'A♣ A♦ 6♥ 6♠ 2♣', ''],
  ['Para', '10♣ 10♥ A♠ 7♦ 4♣', ''],
  ['Wysoka karta', 'A♠ Q♦ 9♥ 6♣ 3♠', 'nic z powyższych: liczy się najwyższa'],
];
// remiki: grupa i ciąg; as: [przykład, uwaga] albo nic
export const REMIK = (as, { grupa = 'Grupa', ciag = 'Ciąg' } = {}) => [
  [grupa, '7♣ 7♦ 7♥', '3-4 tej samej rangi, różne kolory'],
  [ciag, '5♥ 6♥ 7♥ 8♥', '3 i więcej kolejnych w jednym kolorze'],
  ...(as ? [['As', ...as]] : []),
];
export const AS_OBA = ['A♠ 2♠ 3♠ · Q♠ K♠ A♠', 'nisko albo wysoko, nie w środku (K-A-2 nie)'], AS_NISKO = ['A♠ 2♠ 3♠', 'tylko nisko (Q-K-A nie)'];
