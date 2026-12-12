// Wspólny Język 2005, etap 1: otwarcia, odpowiedzi na 1♣ i na otwarcia dwójkowe, pierwsze powtórzenie po 1♣; reszta jak w SAYC.
// Reguły: vendor/yarborough/src/engine/z3b/wj.ts.
import { WspolnyJezyk } from "../../vendor/yarborough/src/engine/z3b/wj";
import { zSilnika } from "./silnik";
export const { odzywka, znaczenie, zakresy, wist, analiza, reguly, doDogranej } = zSilnika(WspolnyJezyk);
