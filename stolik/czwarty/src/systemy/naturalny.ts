// Naturalny (Jassem): system z tomu 1 podręcznika "Brydż dla samouków"; reszta jak SAYC.
// Reguły: vendor/yarborough/src/engine/z3b/naturalny.ts.
import { NaturalnyJassem } from "../../vendor/yarborough/src/engine/z3b/naturalny";
import { zSilnika } from "./silnik";
export const { odzywka, znaczenie, zakresy, wist, analiza, reguly, doDogranej } = zSilnika(NaturalnyJassem);
