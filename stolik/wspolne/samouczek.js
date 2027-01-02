// Samouczek „pierwsza gra”: kroki na prawdziwym stole. Treść: samouczki/<id>.js, rysowanie: stol.js (rysujSamouczek), test: test/samouczki.mjs, pisanie: test/krok.mjs.
//
// export default { o, start, kroki: [krok], warianty: [krok] }
//   o: opcje inne niż domyślne, w których gra się kroki; start: opcje polecane na pierwszą partię (ustawia je „Zacznij grę”)
//   krok: { t, ruchy, z, zm, o, uklad, pokaz, wybrane, ogolnie, log }
//     t: 2-3 krótkie zdania; karty zwykłym tekstem (8♠, Q♥, 10♦): kolor i litery figur wstawia ekran. Liczba w <b> musi być widoczna na stole (pilnuje test).
//     ruchy: zagrane od poprzedniego kroku (takie same jak w G.ruchy)
//     z: ziarno rozdania, zaczyna nową scenę (zm: ziarno meczu, domyślnie z; o: opcje tej sceny; uklad(s, m): ustawia karty w świeżym rozdaniu, gdy mechanika trafia się rzadko)
//     pokaz: co obwieść ramką: token ('k37', 'm7'), 'r:ruch' (przycisk), 'info:0' (pozycja w pasku u góry) albo selektor CSS ('.miasto')
//     wybrane: tokeny już zaznaczone przez gracza (chwila przed potwierdzeniem)
//     ogolnie: karty z tekstu, których nie ma na stole, bo zdanie mówi o regule; log: false: bez dziennika tego, co się stało od poprzedniego kroku
import { K, kolor, karta } from './karty.js';
export const wszystkie = S => [...S.kroki, ...(S.warianty || [])];
/** scena kroku i: { o, z, zm, uklad, przed: ruchy do poprzedniego kroku, ruchy: ruchy tego kroku } */
export function scena(S, i) {
  const W = wszystkie(S); let p = i; while (p > 0 && W[p].z === undefined) p--; const a = W[p], przed = []; for (let j = p; j < i; j++) przed.push(...(W[j].ruchy || []));
  return { o: { ...S.o, ...a.o }, z: a.z ?? 1, zm: a.zm ?? a.z ?? 1, uklad: a.uklad, przed, ruchy: W[i].ruchy || [], p };
}
const RANGI = { A: 14, J: 11, Q: 12, K: 13 };
export const KARTA = /(10|[2-9AJQK])([♣♦♥♠])/g;
/** tekst kroku jako HTML: karty i znaki kolorów jak na stole */
export const tekst = t => t.replace(/(10|[2-9AJQK])?([♣♦♥♠])/g, (_, r, z) => { const c = '♣♦♥♠'.indexOf(z); return r ? karta(K(c, RANGI[r] || +r)) : kolor(c); });
/** selektor elementu do obwiedzenia */
export const selektor = p => /^r:/.test(p) ? `#panel [data-r="${p.slice(2).replace(/["\\]/g, '\\$&')}"]` : /^info:\d+$/.test(p) ? `#gora > span:nth-of-type(${+p.slice(5) + 1})` : /^[a-zA-Z]+-?\d*(_\d+)?$/.test(p) ? `[data-t="${p}"]` : p;
