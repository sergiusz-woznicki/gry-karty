// SAYC (Standard American Yellow Card): silnik vendor/yarborough bez zmian.
import { StandardAmericanYellowCard } from "../../vendor/yarborough/src/engine/z3b/sayc";
import { zSilnika } from "./silnik";
export const { odzywka, znaczenie, zakresy, wist, analiza, reguly, doDogranej } = zSilnika(StandardAmericanYellowCard);
