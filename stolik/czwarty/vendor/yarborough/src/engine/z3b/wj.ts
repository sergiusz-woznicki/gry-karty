// gry-karty: Wspólny Język 2005, etap 1 (otwarcia, odpowiedzi na 1♣ i na otwarcia dwójkowe, pierwsze powtórzenie po 1♣).
// Reszta jak w SAYC (odpowiedzi na 1♦/1♥/1♠, 1BA ze Staymanem i transferami, licytacja z przeciwnikiem),
// a czego brak, uzupełnia licytacja naturalna silnika i odzywka awaryjna.
//
//  1♣  12-14 zrównoważone bez starszej piątki i czwórki karo (też 4-4-1-4); 15-17 z piątką trefl
//      na układzie niezrównoważonym (albo 4-4-1-4); 18+ dowolne
//  1♦  12-17, czwórka karo (12-14 także 4 kara i 5 trefli); 1♥ 1♠ 12-17 z piątki; 1BA 15-17
//  2♣  11-14: 6 trefli albo 5 trefli i starsza czwórka; 2♦ Multi 6-11 ze starszą szóstką
//  2♥  6-11, 5 kierów i inna piątka; 2♠ 6-11, 5 pików i młodsza piątka; 2BA 6-11, 5-5 w młodszych
//  po 1♣: 1♦ negat (0-6 dowolnie, 7-8 bez starszej czwórki, 9-11 niezrównoważone na młodszych),
//      1♥ 1♠ od 7 z czwórki, 1BA 9-11 bez starszej czwórki, 2BA 12+ bez starszej czwórki (do dogranej),
//      2♣ 2♦ 12+ z piątki bez starszej czwórki (do dogranej), 3♣ 3♦ 9-11 z szóstki, 3♥ 3♠ słabe z siódemki
//  po 1♣ 1♦: 1♥ 1♠ 12-14 z czwórką, 1BA 12-14, 2♣ 15-17 z treflami, 2BA 18-19, 2♥ 2♠ 18+ z piątki,
//      3♣ 18+ z szóstką trefl, 2♦ reszta 18+ (forsuje)
//  po 1♣ 1♥/1♠: podniesienie 2 (12-14), 3 (15-17), 4 (18+) z czwórką; 1♠ po 1♥ z czwórką, 1BA 12-14,
//      2♣ 15-17 z treflami, 2BA 18-19, 2♦ reszta 18+ (do dogranej)
//  po 2♣: 2♦ pytanie (11+) -> 2♥/2♠ czwórka, 2BA 13-14 bez czwórki, 3♣ 11-12 bez czwórki; 2♥ 2♠ z piątki do 10; 3♣ 9-10 z fitem
//  po 2♦: 2♥ do koloru (pas z kierami, 2♠ z pikami); 2BA pytanie 15+ -> 3♥ kiery, 3♠ piki
//  po 2♦ z kontrą i pasie partnera: otwierający mówi swój kolor; po 2BA i odpowiedzi 3♥/3♠: 4 w kolor z fitem, 3BA bez
//  po 2♥/2♠: 2BA pytanie 11+ -> drugi kolor; 3 w kolor otwarcia inwit 9-11 z fitem; po 2BA otwarcia: 3♣/3♦ do koloru
import type { Call } from "../core/call";
import { compileSystem, RULE_CLASSES } from "./sayc";
import type { History } from "./history";
import { MinLength, OpeningRuleConstraint } from "./constraints";
import { balanced, clubs, diamonds, hearts, points, positions, spades } from "./model";
import { annotations, EitherPrecondition, InvertedPrecondition, LastBidHasAnnotation, LastBidWas, Precondition } from "./preconditions";
import { Cheapest, Highest, Longest } from "./prefer";
import { Rule, rule, type RuleClass } from "./rule_compiler";
import * as rules from "./rules";
import { z3 } from "./z3";

const And = (...a: Parameters<typeof z3.And>) => z3.And(...a), Or = (...a: Parameters<typeof z3.Or>) => z3.Or(...a), Not = (a: Parameters<typeof z3.Not>[0]) => z3.Not(a);
const bezStarszej4 = And(hearts.le(3), spades.le(3));
const bezStarszej5 = And(hearts.le(4), spades.le(4));
const czw4414 = And(hearts.eq(4), spades.eq(4), clubs.eq(4));
const pc = (a: number, b: number) => And(points.ge(a), points.le(b));

// --- Otwarcia ---------------------------------------------------------------------------

export const klubA = And(pc(12, 14), bezStarszej5, diamonds.le(3), Or(balanced, czw4414));
export const klubB = And(pc(15, 17), bezStarszej5, Not(balanced), Or(And(clubs.ge(5), clubs.gt(diamonds)), czw4414));
export const klubC = points.ge(18);

export class WJOneClub extends rules.Opening {
  static override dsl = rule({
    purpose: "MajorDiscovery",
    annotations: annotations.PolishClub,
    callNames: "1C",
    sharedConstraints: Or(klubA, klubB, klubC),
  });
}

export class WJOneLevelSuitOpening extends rules.Opening {
  static override dsl = rule({
    purpose: "MajorDiscovery",
    sharedConstraints: [new OpeningRuleConstraint(), pc(12, 17)],
    annotationsPerCall: { "1D": annotations.BidDiamonds, "1H": annotations.BidHearts, "1S": annotations.BidSpades },
    annotations: annotations.OneLevelSuitOpening,
    constraints: {
      "1D": And(diamonds.ge(4), bezStarszej5, Not(And(pc(12, 14), balanced, diamonds.le(3))), Or(points.le(14), diamonds.ge(clubs))),
      "1H": hearts.ge(5),
      "1S": spades.ge(5),
    },
    prefer: [new Longest("1H", "1S"), "1S", "1H", "1D"],
  });
}

export class WJNotrumpOpening extends rules.Opening {
  static override dsl = rule({
    purpose: "EnterNotrumpSystem",
    annotations: annotations.NotrumpSystemsOn,
    callNames: "1N",
    sharedConstraints: And(pc(15, 17), balanced),
  });
}

export class WJTwoClubs extends rules.Opening {
  static override dsl = rule({
    purpose: "MajorDiscovery",
    annotations: [annotations.PrecisionTwoClubs, annotations.BidClubs],
    callNames: "2C",
    sharedConstraints: And(pc(11, 14), bezStarszej5, diamonds.le(3), Or(clubs.ge(6), And(clubs.eq(5), Or(hearts.eq(4), spades.eq(4))))),
  });
}

const slabe = pc(6, 11);
export class WJMulti extends rules.Opening {
  static override dsl = rule({
    purpose: "Preempt",
    annotations: annotations.Multi,
    callNames: "2D",
    sharedConstraints: And(slabe, Or(And(hearts.eq(6), spades.le(3)), And(spades.eq(6), hearts.le(3))), clubs.le(4), diamonds.le(4)),
  });
}

export class WJTwoSuiter extends rules.Opening {
  static override dsl = rule({
    purpose: "Preempt",
    annotations: annotations.PolishTwoSuiter,
    annotationsPerCall: { "2H": annotations.BidHearts, "2S": annotations.BidSpades },
    constraints: {
      "2H": And(hearts.eq(5), Or(spades.ge(5), diamonds.ge(5), clubs.ge(5))),
      "2S": And(spades.eq(5), hearts.le(4), Or(diamonds.ge(5), clubs.ge(5))),
    },
    sharedConstraints: slabe,
    prefer: ["2H", "2S"],
  });
}

export class WJTwoNotrumpMinors extends rules.Opening {
  static override dsl = rule({
    purpose: "Preempt",
    annotations: annotations.WJMinors,
    callNames: "2N",
    sharedConstraints: And(slabe, clubs.ge(5), diamonds.ge(5)),
  });
}

/** Bloki od trzech: jak w SAYC, bez dwójek (te mają inne znaczenia). */
export class WJPreemptiveOpen extends rules.PreemptiveOpen {
  static override dsl = rule({
    callNames: ["3C", "3D", "3H", "3S", "4C", "4D", "4H", "4S"],
    constraints: { "3C 3D 3H 3S": new MinLength(7), "4C 4D 4H 4S": new MinLength(8) },
    prefer: [new Highest("3C", "3D", "3H", "3S", "4C", "4D", "4H", "4S")],
  });
}

// --- Odpowiedzi na 1♣ (bez wejścia) -----------------------------------------------------

class PoKlubie extends Rule {
  static override dsl = rule({
    preconditions: [new LastBidHasAnnotation(positions.Partner, annotations.PolishClub), new LastBidWas(positions.RHO, "P")],
  });
}

export class WJNegativeResponse extends PoKlubie {
  static override dsl = rule({
    purpose: "Answer",
    annotations: annotations.WJNegative,
    callNames: "1D",
    sharedConstraints: And(Not(And(pc(5, 8), Or(hearts.ge(7), spades.ge(7)))), Or(points.le(6), And(pc(7, 8), bezStarszej4), And(pc(9, 11), Not(balanced), bezStarszej4, clubs.le(5), diamonds.le(5)))),
  });
}

export class WJOneMajorResponse extends PoKlubie {
  static override dsl = rule({
    purpose: "MajorDiscovery",
    annotationsPerCall: { "1H": annotations.BidHearts, "1S": annotations.BidSpades },
    constraints: {
      "1H": And(hearts.ge(4), Not(And(hearts.ge(7), points.le(8)))),
      "1S": And(spades.ge(4), Not(And(spades.ge(7), points.le(8)))),
    },
    sharedConstraints: points.ge(7),
    prefer: [new Longest("1H", "1S"), new Cheapest("1H", "1S")],
  });
}

export class WJNotrumpResponseToClub extends PoKlubie {
  static override dsl = rule({
    purpose: "BalancedLimit",
    annotationsPerCall: { "2N": annotations.GameForcing },
    constraints: {
      "1N": pc(9, 11),
      "2N": points.ge(12),
    },
    sharedConstraints: And(balanced, bezStarszej4),
  });
}

export class WJTwoMinorResponseToClub extends PoKlubie {
  static override dsl = rule({
    purpose: "GameForce",
    annotationsPerCall: { "2C": [annotations.BidClubs, annotations.GameForcing], "2D": [annotations.BidDiamonds, annotations.GameForcing] },
    constraints: { "2C": clubs.ge(5), "2D": diamonds.ge(5) },
    sharedConstraints: And(points.ge(12), Not(balanced), bezStarszej4),
    prefer: [new Longest("2C", "2D"), new Cheapest("2C", "2D")],
  });
}

export class WJThreeLevelResponseToClub extends PoKlubie {
  static override dsl = rule({
    purpose: "LongSuitInvitation",
    annotationsPerCall: { "3C": annotations.BidClubs, "3D": annotations.BidDiamonds, "3H": annotations.BidHearts, "3S": annotations.BidSpades },
    constraints: {
      "3C": And(pc(9, 11), clubs.ge(6), bezStarszej4),
      "3D": And(pc(9, 11), diamonds.ge(6), bezStarszej4),
      "3H": And(pc(5, 8), hearts.ge(7)),
      "3S": And(pc(5, 8), spades.ge(7)),
    },
    prefer: [new Longest("3C", "3D", "3H", "3S")],
  });
}

// --- Powtórzenie otwierającego po 1♣ ----------------------------------------------------

class OtwierajacyPoKlubie extends Rule {
  static override dsl = rule({
    preconditions: [new LastBidHasAnnotation(positions.Me, annotations.PolishClub), new LastBidWas(positions.RHO, "P")],
  });
}

const r1819 = And(pc(18, 19), balanced);
const silna5M = And(points.ge(18), Not(balanced), Or(hearts.ge(5), spades.ge(5)));
const silne6T = And(points.ge(18), Not(balanced), clubs.ge(6), bezStarszej5);

export class WJRebidAfterNegative extends OtwierajacyPoKlubie {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: new LastBidHasAnnotation(positions.Partner, annotations.WJNegative),
    annotationsPerCall: { "1H": annotations.BidHearts, "1S": annotations.BidSpades, "2C": annotations.BidClubs, "2H": annotations.BidHearts, "2S": annotations.BidSpades, "3C": annotations.BidClubs },
    constraints: {
      "1H": And(pc(12, 14), hearts.eq(4)),
      "1S": And(pc(12, 14), spades.eq(4), hearts.le(3)),
      "1N": And(pc(12, 14), bezStarszej4),
      "2C": pc(15, 17),
      "2N": r1819,
      "2H": And(silna5M, hearts.ge(5), hearts.ge(spades)),
      "2S": And(silna5M, spades.ge(5), spades.gt(hearts)),
      "3C": silne6T,
      "2D": And(points.ge(18), Not(r1819), Not(silna5M), Not(silne6T)),
    },
  });
}

export class WJRebidAfterMajor extends OtwierajacyPoKlubie {
  static override dsl = rule({
    purpose: "Answer",
    preconditionsPerCall: {
      "2H 3H 4H": new LastBidWas(positions.Partner, "1H"),
      "2S 3S 4S": new LastBidWas(positions.Partner, "1S"),
      "1S": new LastBidWas(positions.Partner, "1H"),
    },
    preconditions: new InvertedPrecondition(new LastBidHasAnnotation(positions.Partner, annotations.WJNegative)),
    annotationsPerCall: { "1S": annotations.BidSpades, "2C": annotations.BidClubs, "2D": annotations.GameForcing },
    constraints: {
      "2H": And(pc(12, 14), hearts.ge(4)),
      "3H": And(pc(15, 17), hearts.ge(4)),
      "4H": And(points.ge(18), hearts.ge(4)),
      "2S": And(pc(12, 14), spades.ge(4)),
      "3S": And(pc(15, 17), spades.ge(4)),
      "4S": And(points.ge(18), spades.ge(4)),
      "1S": And(pc(12, 14), spades.eq(4), hearts.le(3)),
      "1N": pc(12, 14),
      "2C": pc(15, 17),
      "2N": r1819,
      "2D": And(points.ge(18), Not(r1819)),
    },
    // z fitem podnieś; bez fitu: czwórka pików, potem bez atu albo trefle; silne: 2BA albo 2♦
    prefer: ["2H", "3H", "4H", "2S", "3S", "4S", "1S", "1N", "2C", "2N", "2D"],
  });
}

// --- Odpowiedzi na otwarcia dwójkowe (bez wejścia) ----------------------------------------

class PoOtwarciu extends Rule {
  static override dsl = rule({ preconditions: new LastBidWas(positions.RHO, "P") });
}

export class WJResponseToTwoClubs extends PoOtwarciu {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: new LastBidHasAnnotation(positions.Partner, annotations.PrecisionTwoClubs),
    annotationsPerCall: { "2D": annotations.WJRelay, "2H": annotations.BidHearts, "2S": annotations.BidSpades },
    constraints: {
      "2D": points.ge(12),
      "2H": And(points.le(11), hearts.ge(5), clubs.le(2)),
      "2S": And(points.le(11), spades.ge(5), clubs.le(2)),
      "3C": And(pc(9, 11), clubs.ge(3)),
    },
    prefer: ["2D", "3C", new Longest("2H", "2S")],
    forcing: false, // 2♥/2♠ do gry; 2♦ jest sztuczne (forsuje i tak)
  });
}

export class WJAnswerTwoClubsRelay extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: [new LastBidHasAnnotation(positions.Me, annotations.PrecisionTwoClubs), new LastBidHasAnnotation(positions.Partner, annotations.WJRelay), new LastBidWas(positions.RHO, "P")],
    constraints: {
      "2H": hearts.eq(4),
      "2S": And(spades.eq(4), hearts.le(3)),
      "2N": And(pc(13, 14), bezStarszej4),
      "3C": And(points.le(12), bezStarszej4),
    },
    prefer: ["2H", "2S", "2N", "3C"],
  });
}

export class WJResponseToMulti extends PoOtwarciu {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: new LastBidHasAnnotation(positions.Partner, annotations.Multi),
    annotationsPerCall: { "2H": annotations.WJPassOrCorrect, "2N": annotations.WJRelay },
    constraints: { "2H": points.le(14), "2N": points.ge(15) },
  });
}

export class WJAnswerMulti extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: [new LastBidHasAnnotation(positions.Me, annotations.Multi), new LastBidWas(positions.RHO, "P")],
    preconditionsPerCall: {
      "P 2S": new LastBidHasAnnotation(positions.Partner, annotations.WJPassOrCorrect),
      "3H 3S": new LastBidHasAnnotation(positions.Partner, annotations.WJRelay),
    },
    annotationsPerCall: { "2S": annotations.BidSpades, "3H": annotations.BidHearts, "3S": annotations.BidSpades },
    constraints: { P: hearts.eq(6), "2S": spades.eq(6), "3H": hearts.eq(6), "3S": spades.eq(6) },
  });
}

// 2♦ z kontrą przepasowane przez partnera: otwierający ucieka w swoją szóstkę.
export class WJMultiRescue extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: [new LastBidHasAnnotation(positions.Me, annotations.Multi), new LastBidWas(positions.Partner, "P"), new LastBidWas(positions.RHO, "P")],
    annotationsPerCall: { "2H": annotations.BidHearts, "2S": annotations.BidSpades },
    constraints: { "2H": hearts.eq(6), "2S": spades.eq(6) },
  });
}

export class WJResponseToTwoSuiter extends PoOtwarciu {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: new LastBidHasAnnotation(positions.Partner, annotations.PolishTwoSuiter),
    preconditionsPerCall: { "3H 4H": new LastBidWas(positions.Partner, "2H"), "3S 4S": new LastBidWas(positions.Partner, "2S") },
    annotationsPerCall: { "2N": annotations.WJRelay },
    constraints: {
      "2N": points.ge(11),
      "3H": And(pc(9, 12), hearts.ge(3)),
      "3S": And(pc(9, 12), spades.ge(3)),
      "4H": And(points.ge(13), hearts.ge(3)),
      "4S": And(points.ge(13), spades.ge(3)),
    },
    prefer: ["4H", "4S", "3H", "3S", "2N"],
  });
}

export class WJAnswerTwoSuiterAsk extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: [new LastBidHasAnnotation(positions.Me, annotations.PolishTwoSuiter), new LastBidHasAnnotation(positions.Partner, annotations.WJRelay), new LastBidWas(positions.RHO, "P")],
    preconditionsPerCall: { "3S": new LastBidWas(positions.Me, "2H") },
    constraints: { "3C": clubs.ge(5), "3D": diamonds.ge(5), "3S": spades.ge(5) },
    prefer: ["3S", "3D", "3C"],
  });
}

// Pytający po odpowiedzi 3♥/3♠ (Multi 2♦ 2BA, dwukolorówka 2♥ 2BA): z fitem dograna w kolor, bez fitu 3BA.
export class WJAfterAskAnswer extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: [new LastBidHasAnnotation(positions.Me, annotations.WJRelay), new LastBidWas(positions.RHO, "P"), new EitherPrecondition(new LastBidWas(positions.Partner, "3H"), new LastBidWas(positions.Partner, "3S"))],
    preconditionsPerCall: { "4H": new LastBidWas(positions.Partner, "3H"), "4S": new LastBidWas(positions.Partner, "3S") },
    constraints: { "4H": hearts.ge(2), "4S": spades.ge(2), "3N": points.ge(13) },
    sharedConstraints: points.ge(13),
    prefer: ["4H", "4S", "3N"],
  });
}

export class WJResponseToMinors extends PoOtwarciu {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: new LastBidHasAnnotation(positions.Partner, annotations.WJMinors),
    annotationsPerCall: { "3C": annotations.BidClubs, "3D": annotations.BidDiamonds },
    constraints: { "3C": clubs.ge(diamonds), "3D": diamonds.gt(clubs), "3N": And(points.ge(14), hearts.le(4), spades.le(4)) },
    prefer: ["3N", "3D", "3C"],
  });
}

// --- System -------------------------------------------------------------------------------

// Tam, gdzie działa Wspólny Język (odpowiedź na 1♣ i na dwójki, powtórzenie otwierającego po nich, bez wejścia),
// reguły SAYC milkną: inaczej te same odzywki miałyby dwa znaczenia i silnik odrzuciłby obie. Zostają pasy.
const WJ_OTWARCIA = [annotations.PolishClub, annotations.PrecisionTwoClubs, annotations.Multi, annotations.PolishTwoSuiter, annotations.WJMinors];
export class WJContext extends Precondition {
  fits(history: History, _call: Call): boolean {
    if (!history.rho.lastCall || !history.rho.lastCall.isPass()) return false;
    const p = history.partner.annotationsForLastCall, m = history.me.annotationsForLastCall;
    if (WJ_OTWARCIA.some(a => p.includes(a)) && (history.me.lastCall === null || history.me.lastCall.isPass())) return true; // odpowiadam na otwarcie
    return WJ_OTWARCIA.some(a => m.includes(a)) && history.partner.lastCall !== null && !history.partner.lastCall.isPass(); // powtarzam po odpowiedzi
  }
}
const ZOSTAJA = new Set(["DefaultPass", "NaturalPass"]);
const bezWJ = (nazwa: string, k: RuleClass): RuleClass => {
  if (ZOSTAJA.has(nazwa)) return k;
  const B = k as unknown as typeof Rule;
  return class extends B { static override dsl = rule({ preconditions: new InvertedPrecondition(new WJContext()) }); } as unknown as RuleClass;
};

const { OneLevelSuitOpening, NotrumpOpening, ThreeNotrumpOpening, StrongTwoClubs, PreemptiveOpen, ...reszta } = RULE_CLASSES as Record<string, RuleClass>;
void OneLevelSuitOpening; void NotrumpOpening; void ThreeNotrumpOpening; void StrongTwoClubs; void PreemptiveOpen;

export const RULE_CLASSES_WJ: Readonly<Record<string, RuleClass>> = {
  ...Object.fromEntries(Object.entries(reszta).map(([n, k]) => [n, bezWJ(n, k)])),
  WJOneClub,
  WJOneLevelSuitOpening,
  WJNotrumpOpening,
  WJTwoClubs,
  WJMulti,
  WJTwoSuiter,
  WJTwoNotrumpMinors,
  WJPreemptiveOpen,
  WJNegativeResponse,
  WJOneMajorResponse,
  WJNotrumpResponseToClub,
  WJTwoMinorResponseToClub,
  WJThreeLevelResponseToClub,
  WJRebidAfterNegative,
  WJRebidAfterMajor,
  WJResponseToTwoClubs,
  WJAnswerTwoClubsRelay,
  WJResponseToMulti,
  WJAnswerMulti,
  WJResponseToTwoSuiter,
  WJAnswerTwoSuiterAsk,
  WJMultiRescue,
  WJAfterAskAnswer,
  WJResponseToMinors,
};

export const WspolnyJezyk = compileSystem(RULE_CLASSES_WJ, { gameForce: true });
