// Samouczek brydża: kroki na prawdziwym stole (rozdanie z ziarna, licytacja i zagrania botów, system SAYC). Rysuje app.js (funkcja samouczek), sprawdza test/samouczek.mjs i test/samouczek-ekran.mjs.
// krok: { r rozdanie z ROZDANIA, o ile odzywek (bez: wszystkie), n ile zagranych kart, t tekst (karty jak A♠, J♦: litery figur wstawia ekran), pokaz: selektory do obwiedzenia }
import { karta, kolor } from './napisy.js';
const A = { ziarno: 135, dealer: 2, zal: [false, false], o: '1S P 3S P 4S P P P'.split(' '), z: 'DJD3D4DQSAS3S2STC3C2CAC4CTC5CQC8C7C9S7C6S5H3SQS4SKS6H2H7CKCJD6D5H5HAH4H8H6HKH9D2D8DAD7DTD9S8SJDKHQHTHJS9' };
const B = { ziarno: 216, dealer: 2, zal: [false, false], o: '1N 2H P 2S P P P'.split(' '), z: 'D3D2DAD7D4DQD5D6' };
export const ROZDANIA = { A, B };
export const KROKI = [
  { r: 'A', o: 0, t: 'Grasz na S, partner na N naprzeciwko, E i W to przeciwnicy. Najpierw licytacja: ile lew weźmie wasza para i w jakim atu. Potem rozgrywka, lewy jak w Półbrydżu. Partnerem i rywalami są boty.' },
  { r: 'A', o: 0, pokaz: ['[data-b="1S"]'], t: 'Licz punkty: as 4, król 3, dama 2, walet 1. Masz 16, a zwykle otwiera się od 12. 1 ♠ mówi partnerowi: mam siłę i co najmniej pięć pików. Liczba to lewy ponad sześć, więc 1 oznacza siedem.' },
  { r: 'A', o: 4, pokaz: ['[data-b="4S"]'], t: 'Partner dał 3 ♠: pasują mi piki i mam około 10 punktów. Razem jest więc 26, a od 25 opłaca się dograna, bo ma dużą premię: 4 ♥ albo 4 ♠, 3BA, 5 ♣ albo 5 ♦. Dajesz 4 ♠.' },
  { r: 'A', n: 1, t: 'Trzy pasy kończą licytację. Kontrakt 4 ♠ to dziesięć lew. W wyszedł J♦, a partner wykłada karty jako dziadek. Od teraz grasz z obu rąk, z N i ze swojej. Obwiedziona jest karta, którą zagrasz.' },
  { r: 'A', n: 4, t: 'Q♦ wzięła. Zanim zagrasz dalej, policz pewne lewy i pomyśl, skąd resztę. Zwykle zaczyna się od atutów: gdy rywale ich nie mają, nie przebiją twoich wysokich kart. Dlatego A♠.' },
  { r: 'A', n: 18, t: 'Zostawiłeś jednak atuty u dziadka, bo nie ma on już trefli. 7♠ przebija i robi dodatkową lewę. Przebitki w krótszej ręce to najprostsze źródło lew.' },
  { r: 'A', n: 52, t: 'Dziesięć lew, czyli swoje. Za 4 ♠ jest 120 i premia za dograną, razem 420. Nadróbki nie szkodzą, inaczej niż w Półbrydżu. Za każdą brakującą lewę przeciwnicy dostaliby 50 albo 100.' },
  { r: 'B', n: 0, t: 'Tu grają oni: 2 ♠, a rozgrywa E. Wychodzisz ty, bo siedzisz po jego lewej. W obronie grasz tylko swoją ręką, a partner sam. Bez lepszego pomysłu wyjdź niską kartą z długiego koloru, na przykład 3♦.' },
  { r: 'B', n: 4, t: 'Typowy błąd to licytować tylko własną rękę. Przycisk Podpowiedź mówi, co zrobiłby bot, a dotknięta odzywka w tabeli pokazuje znaczenie. Po rozdaniu jest Analiza. Zacznij od rozdań pojedynczych.' },
];
const R = { A: 14, K: 13, Q: 12, J: 11 };
export const KARTA = /(10|[2-9AKQJ])([♣♦♥♠])/g;
export const tekst = t => t.replace(/(10|[2-9AKQJ])?([♣♦♥♠])/g, (_, r, z) => { const s = '♣♦♥♠'.indexOf(z); return r ? karta({ s, r: R[r] || +r }) : kolor(s); });
