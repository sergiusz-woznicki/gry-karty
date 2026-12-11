// SAYC (Standard American Yellow Card): nakładka na silnik vendor/yarborough.
// Ręce: "C.D.H.S" (trefl.karo.kier.pik), odzywki 'P', 'X', 'XX', '1C'...'7N', dealer 'N'..'W', zal: 'None' | 'N-S' | 'E-W' | 'Both'.
import { getCallInterpretations, getHandAnalysis, _hand, _callHistory } from "../../vendor/yarborough/src/engine/adapter";
import { Bidder, Interpreter, setBidderLog } from "../../vendor/yarborough/src/engine/z3b/bidder";
import { annotations } from "../../vendor/yarborough/src/engine/z3b/preconditions";
import { SUITS } from "../../vendor/yarborough/src/engine/core/suit";
import { StandardAmericanYellowCard } from "../../vendor/yarborough/src/engine/z3b/sayc";
import { formatRuleName } from "../../vendor/yarborough/src/engine/categories";
import { bidSuits, choose } from "../../vendor/yarborough/src/engine/leads";

setBidderLog(() => {});
const bidder = new Bidder();
const MIEJSCA = "NESW";

/** Odzywka bota. null = system nie zna odpowiedzi na tę licytację (decyduje licyt-awaryjna). */
export function odzywka(reka: string, calls: string[], dealer: string, zal: string) {
  try {
    const s = bidder.callSelectionFor(_hand(reka), _callHistory(calls.join(" "), dealer, zal));
    return s && s.call ? s.call.name : null;
  } catch { return null; }
}

/** Znaczenie ostatniej odzywki: { regula, opis, wiedza } albo null. */
export function znaczenie(calls: string[], dealer: string, zal: string) {
  try {
    const o = calls[calls.length - 1];
    const x = getCallInterpretations(calls.slice(0, -1).join(" "), dealer, zal).find(c => c.call_name === o);
    return x && x.rule_name ? { regula: x.rule_name, opis: x.description, wiedza: x.knowledge_string } : null;
  } catch { return null; }
}

/** Co ręce pokazały w licytacji: dla N, E, S, W { ph: [min, max], dl: [[min, max] x 4 kolory od trefli] }. Licytacja poza systemem: to, co wynikało z początku. */
export function zakresy(calls: string[], dealer: string, zal: string) {
  const wynik = [0, 1, 2, 3].map(() => ({ ph: [0, 37], dl: [[0, 13], [0, 13], [0, 13], [0, 13]] }));
  const d = MIEJSCA.indexOf(dealer);
  for (let n = calls.length; n > 0; n--) {
    try {
      new Interpreter().withHistory(_callHistory(calls.slice(0, n).join(" "), dealer, zal), h => {
        const tura = (d + n) % 4;
        [h.me, h.lho, h.partner, h.rho].forEach((w, i) => {
          wynik[(tura + i) % 4] = { ph: [w.minHcp, w.maxPoints], dl: SUITS.map(s => [w.minLength(s), w.maxLength(s)]) };
        });
      });
      return { zakresy: wynik, pelne: n === calls.length };
    } catch { /* odzywka spoza systemu: spróbuj bez niej */ }
  }
  return { zakresy: wynik, pelne: calls.length === 0 };
}

/** Podręcznikowy pierwszy wist: { karta: "D4", powod }. rekaSHDC: "pik.kier.karo.trefl". */
export function wist(rekaSHDC: string, calls: string[], dealer: string, zal: string, wistujacy: string, miano: string) {
  let sztuczne = calls.map(() => false);
  try {
    sztuczne = new Interpreter().withHistory(_callHistory(calls.join(" "), dealer, zal), h => h.annotationsByCall().map(a => a.includes(annotations.Artificial)));
  } catch { /* nieznana licytacja: traktuj wszystko jako naturalne */ }
  const [nasze, ich] = bidSuits(calls, MIEJSCA.indexOf(dealer), MIEJSCA.indexOf(wistujacy), sztuczne);
  const [karta, powod] = choose(rekaSHDC, miano, nasze, ich);
  return { karta, powod };
}

/** Co system zrobiłby z tą ręką i dlaczego nie inaczej (do podpowiedzi i tutora). */
export function analiza(reka: string, calls: string[], dealer: string, zal: string) {
  try { return getHandAnalysis(reka, calls.join(" "), dealer, zal); } catch { return null; }
}

/** Wszystkie reguły systemu, po angielsku (do sprawdzenia tłumaczeń). */
export const reguly = () => [...new Set(StandardAmericanYellowCard.rules.map(r => formatRuleName(r.name)))];
