// gry-karty: 2/1 („dwa na jeden”) = SAYC z trzema zmianami, tylko po otwarciu partnera 1♥/1♠,
// bez wejścia przeciwnika, gdy nie jestem ręką spasowaną:
//  - nowy kolor na poziomie dwóch: 12+ PH, forsuje do dogranej (annotations.GameForcing, forcing.ts);
//  - 1BA: 6-12, forsuje na okrążenie;
//  - po forsującym 1BA otwierający z ręką zrównoważoną mówi młodszy kolor już z trójki.
// Reszta reguł bez zmian; te same reguły SAYC w pozostałych sytuacjach (warunek odwrócony).
import type { Call } from "../core/call";
import { MINORS } from "../core/suit";
import { compileSystem, RULE_CLASSES } from "./sayc";
import { Constraint, ConstraintNot, MinimumCombinedPoints, MinLength } from "./constraints";
import { newMinorWithFive, newSuitPurpose } from "./natural";
import { Cheapest } from "./prefer";
import type { History } from "./history";
import type { Expr } from "./z3";
import { NO_CONSTRAINTS, points, positions } from "./model";
import { annotations, InvertedPrecondition, Precondition, SuitLowerThanMyLastSuit } from "./preconditions";
import { rule, type RuleClass } from "./rule_compiler";
import * as rebids from "./rules/rebids";
import * as responses from "./rules/responses";

/** Moja pierwsza odpowiedź na otwarcie partnera 1♥/1♠, przeciwnik spasował, nie spasowałem przed otwarciem. */
export class TwoOverOneSeat extends Precondition {
  fits(history: History, _call: Call): boolean {
    const p = history.partner, rho = history.rho, me = history.me;
    if (!p.lastCall || !["1H", "1S"].includes(p.lastCall.name)) return false;
    if (!p.annotationsForLastCall.includes(annotations.Opening)) return false;
    if (!rho.lastCall || !rho.lastCall.isPass()) return false;
    return me.lastCall === null; // przed otwarciem nie mówiłem: nie jestem ręką spasowaną
  }
}

/** Partner odpowiedział forsującym 1BA (2/1): na młodszy kolor wystarczy trójka. */
class AfterForcingNotrump extends Precondition {
  fits(history: History, _call: Call): boolean {
    const r = history.partner.ruleForLastCall;
    return !!r && r.name === "ForcingNotrumpResponse";
  }
}
class MinLengthAfterForcingNotrump extends Constraint {
  expr(history: History, call: Call): Expr {
    const mlodszy = call.strain !== null && MINORS.includes(call.strain!);
    return new MinLength(mlodszy && new AfterForcingNotrump().fits(history, call) ? 3 : 4).expr(history, call);
  }
}

const nie21 = new InvertedPrecondition(new TwoOverOneSeat());

export class TwoOverOneGameForce extends responses.NewSuitAtTheTwoLevel {
  static override dsl = rule({
    preconditions: new TwoOverOneSeat(),
    annotations: annotations.GameForcing,
    sharedConstraints: points.ge(12),
  });
}
class NewSuitAtTheTwoLevel extends responses.NewSuitAtTheTwoLevel {
  static override dsl = rule({ preconditions: nie21 });
}
export class ForcingNotrumpResponse extends responses.OneNotrumpResponse {
  static override dsl = rule({ preconditions: new TwoOverOneSeat(), forcing: true });
}
class OneNotrumpResponse extends responses.OneNotrumpResponse {
  static override dsl = rule({ preconditions: nie21 });
}
// Kopia rebids.NewSuitByOpener (wspólne ograniczenia sumują się z przodkami, więc nie przez dziedziczenie): MinLength(4) -> trójka po forsującym 1BA.
class NewSuitByOpener extends rebids.SecondSuitFromOpener {
  static override dsl = rule({
    purpose: newSuitPurpose,
    conditionalPurposes: newMinorWithFive,
    preconditions: new SuitLowerThanMyLastSuit(),
    constraints: {
      "2C": NO_CONSTRAINTS,
      "2D": NO_CONSTRAINTS,
      "2H": NO_CONSTRAINTS,
      "3C": new MinimumCombinedPoints(25),
      "3D": new MinimumCombinedPoints(25),
      "3H": new MinimumCombinedPoints(25),
    },
    sharedConstraints: [
      new MinLengthAfterForcingNotrump(),
      points.le(18),
      new ConstraintNot(new rebids.ReverseAvailable()),
    ],
    prefer: [new Cheapest("2H", "3H"), new Cheapest("2C", "2D", "3C", "3D")],
  });
}

export const RULE_CLASSES_21: Readonly<Record<string, RuleClass>> = {
  ...RULE_CLASSES,
  NewSuitAtTheTwoLevel,
  TwoOverOneGameForce,
  OneNotrumpResponse,
  ForcingNotrumpResponse,
  NewSuitByOpener,
};

export const TwoOverOne = compileSystem(RULE_CLASSES_21, { gameForce: true });
void positions;
