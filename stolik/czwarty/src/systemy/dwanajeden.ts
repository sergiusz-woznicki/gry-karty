// 2/1 („dwa na jeden”): SAYC, w którym nowy kolor na poziomie dwóch po 1♥/1♠ forsuje do dogranej, a 1BA forsuje na okrążenie.
// Reguły: vendor/yarborough/src/engine/z3b/dwanajeden.ts.
import { TwoOverOne } from "../../vendor/yarborough/src/engine/z3b/dwanajeden";
import { zSilnika } from "./silnik";
export const { odzywka, znaczenie, zakresy, wist, analiza, reguly, doDogranej } = zSilnika(TwoOverOne);
