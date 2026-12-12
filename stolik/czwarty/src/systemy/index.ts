// Rejestr systemów licytacyjnych. Nowy system = plik obok z tymi samymi funkcjami + wpis tutaj. Reszta aplikacji zna tylko ten interfejs.
//
//   odzywka(reka, calls, dealer, zal)  -> '1H' | 'P' | ... | null (system nie zna odpowiedzi)
//   znaczenie(calls, dealer, zal)      -> { regula, opis, wiedza } ostatniej odzywki | null
//   zakresy(calls, dealer, zal)        -> { zakresy: [N, E, S, W] x { ph: [min, max], dl: [[min, max] x 4] }, pelne }
//   wist(rekaSHDC, calls, dealer, zal, wistujacy, miano) -> { karta: 'D4', powod }
//   analiza(reka, calls, dealer, zal)  -> co system wybiera i dlaczego nie inne odzywki | null
//   doDogranej(calls, dealer, zal)     -> true: licytacja forsuje nas do dogranej (2/1), awaryjna nie pasuje
//   reguly()                           -> nazwy reguł (do tłumaczeń)
//
// Ręce "trefl.karo.kier.pik"; odzywki 'P', 'X', 'XX', '1C' ... '7N'; dealer 'N' 'E' 'S' 'W'; zal 'None' | 'N-S' | 'E-W' | 'Both'.
import * as sayc from "./sayc";
import * as dwanajeden from "./dwanajeden";
import * as wj from "./wj";
import * as naturalny from "./naturalny";
import { awaryjna } from "../awaryjna.js";

export const SYSTEMY = {
  sayc: { nazwa: "SAYC", pelna: "Standard American Yellow Card", ...sayc },
  wj: { nazwa: "WJ", pelna: "Wspólny Język 2005 (otwarcia, odpowiedzi i dalsza licytacja po 1♣ i dwójkach, podniesienia 1♦/1♥/1♠, wejście przeciwnika po 1♣; reszta jak SAYC)", ...wj },
  naturalny: { nazwa: "Naturalny (Jassem)", pelna: "Naturalny (Jassem): system z tomu 1 podręcznika Brydż dla samouków (otwarcie 1 w kolor 12-19 z czwórki, 1BA 16-19, silne dwójki, pytanie o asy 4♣); wejścia i dalsze okrążenia jak SAYC", ...naturalny },
  "2/1": { nazwa: "2/1", pelna: "2/1: dwa na jeden, nowy kolor na poziomie dwóch forsuje do dogranej", ...dwanajeden },
};
type Id = keyof typeof SYSTEMY;

/** Odzywka bota: z systemu, a gdy system milczy, awaryjna (naturalna, z bilansu). */
export function licytuj(id: Id, reka: string, calls: string[], dealer: string, zal: string) {
  const s = SYSTEMY[id], o = s.odzywka(reka, calls, dealer, zal);
  return o ? { o, awaryjna: false } : { o: awaryjna(reka, calls, dealer, s.zakresy(calls, dealer, zal).zakresy, s.doDogranej(calls, dealer, zal)), awaryjna: true };
}
