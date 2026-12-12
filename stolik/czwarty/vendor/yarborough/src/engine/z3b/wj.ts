// gry-karty: Wspólny Język 2005: otwarcia, odpowiedzi na 1♣ i na otwarcia dwójkowe, powtórzenie po 1♣ (etap 1),
// dalsza licytacja po 1♣ (etap 2), podniesienia 1♦/1♥/1♠ i Multi ze stopniami (etap 3).
// Reszta jak w SAYC (nowe kolory i 1BA po 1♦/1♥/1♠, 1BA ze Staymanem i transferami, wejścia poza 1♣),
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
//  Multi 2♦ 2BA: 3♣ kiery 6-8, 3♦ piki 6-8, 3♥ kiery 9-11, 3♠ piki 9-11; po słabszej pytający 3 albo 4 w kolor (18+ z fitem)
//  etap 2, po 1♣ 1♦ 2♦: 2♥ 0-4, 2♠ 5+ z czwórką pików, 3♥ 5+ z czwórką kierów, 3♣ 3♦ 5+ z piątki, 2BA 5+ reszta
//      po 1♣ 1BA: pas 12-13, 2BA 14, 3BA 15+; po 1♣ 2BA: 3♣ piątka trefl, 3♦ 3♥ 3♠ 18+ z koloru, 3BA reszta
//      po 1♣ 2♣/2♦ (do dogranej): starsza czwórka, fit (trzy karty), druga młodsza, 2BA reszta
//      po 1♣ 3♣/3♦: 3BA od 13, inaczej pas; po 1♣ 3♥/3♠: 4 w kolor od 16 z dwiema kartami
//  etap 3, po 1♥/1♠ (ręka niespasowana, bez wejścia): 2 w kolor 6-10 z trójką, 3 w kolor blok do 8 z czwórką,
//      4 w kolor blok do 9 z piątką, 2BA 11+ z fitem (inwit lub silniej; otwierający 3 w kolor 12-13, 4 od 14),
//      splinter 12-15 z czwórką: skok w krótkość (po 1♥: 3♠ 4♣ 4♦; po 1♠: 4♣ 4♦ 4♥), otwierający 4 w kolor
//      po 1♦: 2♦ 10+ z czwórką karo bez starszej czwórki (forsuje; otwierający 2BA zrównoważone, 2♥/2♠ czwórka,
//      3♣ czwórka trefl, 3♦ reszta; odpowiadający 3BA od 13), 3♦ blok do 9 z piątką
//  wejście przeciwnika po 1♣: po kontrze odpowiedzi jak bez niej; po kolorze albo 1BA: kontra 7+, nowy kolor 7+ z czwórki na jedynce,
//      10+ z piątki wyżej, 1BA 7-10, 2BA 11-12, 3BA 13+ z zatrzymaniem, skok 0-6 z szóstki; otwierający po wejściu za odpowiedzią
//      powtarza jak zwykle (bez atu z zatrzymaniem), z 18+ bez odzywki kontra; po wejściu i pasie partnera: 1BA/2BA 18-19
//      z zatrzymaniem, 2♣/3♣ 15-17 z piątki, nowy kolor 15+ z piątki, kontra 18+, inaczej pas
//  po 2♥/2♠: 2BA pytanie 11+ -> drugi kolor; 3 w kolor otwarcia inwit 9-11 z fitem; po 2BA otwarcia: 3♣/3♦ do koloru
import type { Call } from "../core/call";
import { compileSystem, RULE_CLASSES } from "./sayc";
import type { History } from "./history";
import { MinLength, OpeningRuleConstraint, StoppersInOpponentsSuits } from "./constraints";
import { balanced, clubs, diamonds, hearts, NO_CONSTRAINTS, points, positions, spades } from "./model";
import { AndPrecondition, annotations, EitherPrecondition, InvertedPrecondition, JumpFromLastContract, LastBidHasAnnotation, LastBidWas, NotJumpFromLastContract, Precondition, UnbidSuit } from "./preconditions";
import { Cheapest, Highest, Longest } from "./prefer";
import { Rule, rule, type RuleClass } from "./rule_compiler";
import * as rules from "./rules";
import { z3 } from "./z3";

const And = (...a: Parameters<typeof z3.And>) => z3.And(...a), Or = (...a: Parameters<typeof z3.Or>) => z3.Or(...a), Not = (a: Parameters<typeof z3.Not>[0]) => z3.Not(a);
const bezStarszej4 = And(hearts.le(3), spades.le(3));
const bezStarszej5 = And(hearts.le(4), spades.le(4));
const czw4414 = And(hearts.eq(4), spades.eq(4), clubs.eq(4));
const pc = (a: number, b: number) => And(points.ge(a), points.le(b));
const zatrzymanie = new StoppersInOpponentsSuits(); // bez atu po wejściu przeciwnika: zatrzymanie w jego kolorach (bez wejścia nic nie wymaga)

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

// Po kontrze na 1♣ odpowiedzi jak bez niej.
class PoKlubie extends Rule {
  static override dsl = rule({
    preconditions: [new LastBidHasAnnotation(positions.Partner, annotations.PolishClub), new EitherPrecondition(new LastBidWas(positions.RHO, "P"), new LastBidWas(positions.RHO, "X"))],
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

// Także po wejściu przeciwnika za odpowiedzią (odzywki, które jeszcze są wolne; bez atu z zatrzymaniem).
class OtwierajacyPoKlubie extends Rule {
  static override dsl = rule({
    preconditions: new LastBidHasAnnotation(positions.Me, annotations.PolishClub),
  });
}

const r1819 = And(pc(18, 19), balanced);
const silna5M = And(points.ge(18), Not(balanced), Or(hearts.ge(5), spades.ge(5)));
const silne6T = And(points.ge(18), Not(balanced), clubs.ge(6), bezStarszej5);

export class WJRebidAfterNegative extends OtwierajacyPoKlubie {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: new LastBidHasAnnotation(positions.Partner, annotations.WJNegative),
    annotationsPerCall: { "1H": annotations.BidHearts, "1S": annotations.BidSpades, "2C": annotations.BidClubs, "2D": annotations.WJStrong, "2H": annotations.BidHearts, "2S": annotations.BidSpades, "3C": annotations.BidClubs },
    constraints: {
      "1H": And(pc(12, 14), hearts.eq(4)),
      "1S": And(pc(12, 14), spades.eq(4), hearts.le(3)),
      "1N": [And(pc(12, 14), bezStarszej4), zatrzymanie],
      "2C": pc(15, 17),
      "2N": [r1819, zatrzymanie],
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
    preconditions: new EitherPrecondition(new LastBidWas(positions.Partner, "1H"), new LastBidWas(positions.Partner, "1S")),
    annotationsPerCall: { "1S": annotations.BidSpades, "2C": annotations.BidClubs, "2D": annotations.GameForcing },
    constraints: {
      "2H": And(pc(12, 14), hearts.ge(4)),
      "3H": And(pc(15, 17), hearts.ge(4)),
      "4H": And(points.ge(18), hearts.ge(4)),
      "2S": And(pc(12, 14), spades.ge(4)),
      "3S": And(pc(15, 17), spades.ge(4)),
      "4S": And(points.ge(18), spades.ge(4)),
      "1S": And(pc(12, 14), spades.eq(4), hearts.le(3)),
      "1N": [pc(12, 14), zatrzymanie],
      "2C": pc(15, 17),
      "2N": [r1819, zatrzymanie],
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
      "3C 3D 3H 3S": new LastBidHasAnnotation(positions.Partner, annotations.WJRelay),
    },
    annotationsPerCall: { "2S": annotations.BidSpades, "3C": annotations.WJMultiWeak, "3D": annotations.WJMultiWeak, "3H": annotations.BidHearts, "3S": annotations.BidSpades },
    constraints: { P: hearts.eq(6), "2S": spades.eq(6), "3C": And(hearts.eq(6), pc(6, 8)), "3D": And(spades.eq(6), pc(6, 8)), "3H": And(hearts.eq(6), pc(9, 11)), "3S": And(spades.eq(6), pc(9, 11)) },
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

// --- Multi 2♦ 2BA: pytający po odpowiedzi słabszej -------------------------------------------

export class WJAfterMultiWeak extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: [new LastBidHasAnnotation(positions.Me, annotations.WJRelay), new LastBidHasAnnotation(positions.Partner, annotations.WJMultiWeak), new LastBidWas(positions.RHO, "P")],
    preconditionsPerCall: { "3H 4H": new LastBidWas(positions.Partner, "3C"), "3S 4S": new LastBidWas(positions.Partner, "3D") },
    constraints: { "3H": NO_CONSTRAINTS, "3S": NO_CONSTRAINTS, "4H": And(points.ge(18), hearts.ge(2)), "4S": And(points.ge(18), spades.ge(2)) },
    prefer: ["4H", "4S", "3H", "3S"],
  });
}

// --- Etap 2: dalsza licytacja po 1♣ ------------------------------------------------------

// 1♣ 1♦ 2♦ (18+, forsuje): odpowiadający mówi siłę i kolor.
export class WJAfterStrongRelay extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: [new LastBidHasAnnotation(positions.Partner, annotations.WJStrong), new LastBidWas(positions.RHO, "P")],
    annotationsPerCall: { "2H": annotations.WJNegative, "2S": annotations.BidSpades, "3H": annotations.BidHearts, "3C": annotations.BidClubs, "3D": annotations.BidDiamonds },
    constraints: {
      "2H": points.le(4),
      "2S": spades.ge(4),
      "3H": And(hearts.ge(4), spades.le(3)),
      "3C": clubs.ge(5),
      "3D": diamonds.ge(5),
      "2N": NO_CONSTRAINTS,
    },
    prefer: ["2H", "2S", "3H", new Longest("3C", "3D"), "3C", "3D", "2N"],
  });
}

// 1♣ 1BA (9-11 zrównoważone bez starszej czwórki).
export class WJRebidAfterOneNotrump extends OtwierajacyPoKlubie {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: new LastBidWas(positions.Partner, "1N"),
    constraints: { P: points.le(13), "2N": [points.eq(14), zatrzymanie], "3N": [points.ge(15), zatrzymanie] },
  });
}

// 1♣ 2BA (12+ zrównoważone bez starszej czwórki, do dogranej).
export class WJRebidAfterTwoNotrump extends OtwierajacyPoKlubie {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: new LastBidWas(positions.Partner, "2N"),
    annotationsPerCall: { "3C": annotations.BidClubs, "3D": annotations.BidDiamonds, "3H": annotations.BidHearts, "3S": annotations.BidSpades },
    constraints: {
      "3H": And(points.ge(18), hearts.ge(5), hearts.ge(spades)),
      "3S": And(points.ge(18), spades.ge(5), spades.gt(hearts)),
      "3C": clubs.ge(5),
      "3D": And(points.ge(18), diamonds.ge(4)),
      "3N": zatrzymanie,
    },
    prefer: ["3H", "3S", "3C", "3D", "3N"],
  });
}

// 1♣ 2♣ / 1♣ 2♦ (12+ z piątki, do dogranej): starsza czwórka, fit (trzy karty), druga młodsza, 2BA reszta.
const poMlodszej = (kolor: "C" | "D") => class extends OtwierajacyPoKlubie {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: new LastBidWas(positions.Partner, "2" + kolor),
    annotationsPerCall: { "2D": annotations.BidDiamonds, "2H": annotations.BidHearts, "2S": annotations.BidSpades, "3C": annotations.BidClubs, "3D": annotations.BidDiamonds },
    constraints: {
      "2H": hearts.ge(4),
      "2S": And(spades.ge(4), hearts.le(3)),
      ...(kolor === "C" ? { "3C": clubs.ge(3), "2D": diamonds.ge(4) } : { "3D": diamonds.ge(3), "3C": clubs.ge(5) }),
      "2N": zatrzymanie,
    },
    prefer: kolor === "C" ? ["2H", "2S", "3C", "2D", "2N"] : ["2H", "2S", "3D", "3C", "2N"],
  });
};
export const WJRebidAfterTwoClubs = poMlodszej("C");
export const WJRebidAfterTwoDiamonds = poMlodszej("D");

// 1♣ 3♣/3♦ (9-11 z szóstki): 3BA od 13; 1♣ 3♥/3♠ (słabe z siódemki): dograna od 16 z dwiema kartami.
export class WJRebidAfterThreeLevel extends OtwierajacyPoKlubie {
  static override dsl = rule({
    purpose: "Answer",
    preconditionsPerCall: {
      "3N": new EitherPrecondition(new LastBidWas(positions.Partner, "3C"), new LastBidWas(positions.Partner, "3D")),
      "4H": new LastBidWas(positions.Partner, "3H"),
      "4S": new LastBidWas(positions.Partner, "3S"),
    },
    constraints: { "3N": [points.ge(13), zatrzymanie], "4H": And(points.ge(16), hearts.ge(2)), "4S": And(points.ge(16), spades.ge(2)) },
  });
}

// --- Etap 3: podniesienia otwarć 1♦/1♥/1♠ ---------------------------------------------------

/** Pierwsza odpowiedź na otwarcie partnera WJ jeden w kolor (z listy), przeciwnik spasował, nie spasowałem wcześniej. */
class PierwszaNaKolor extends Precondition {
  constructor(readonly otwarcia: string[]) { super(); }
  fits(history: History, _call: Call): boolean {
    const p = history.partner;
    return !!p.lastCall && this.otwarcia.includes(p.lastCall.name) && p.annotationsForLastCall.includes(annotations.OneLevelSuitOpening)
      && !!history.rho.lastCall && history.rho.lastCall.isPass() && history.me.lastCall === null;
  }
}

const podniesienie = (M: "H" | "S", kol: typeof hearts, krotkie: Record<string, typeof hearts>) => {
  const sp = Object.keys(krotkie);
  return class extends Rule {
    static override dsl = rule({
      purpose: "SupportMajors",
      preconditions: new PierwszaNaKolor(["1" + M]),
      annotationsPerCall: { ["3" + M]: annotations.WJPreemptRaise, "2N": annotations.WJFit, [sp.join(" ")]: annotations.WJSplinter },
      constraints: {
        ["2" + M]: And(pc(6, 10), kol.ge(3), Not(And(points.le(8), kol.ge(4)))),
        ["3" + M]: And(points.le(8), points.ge(3), kol.ge(4)),
        ["4" + M]: And(points.le(9), kol.ge(5)),
        "2N": And(points.ge(11), kol.ge(3)),
        ...Object.fromEntries(sp.map(c => [c, And(pc(12, 15), kol.ge(4), krotkie[c].le(1))])),
      },
      prefer: [...sp, "2N", "4" + M, "3" + M, "2" + M],
    });
  };
};
export const WJRaiseHearts = podniesienie("H", hearts, { "3S": spades, "4C": clubs, "4D": diamonds });
export const WJRaiseSpades = podniesienie("S", spades, { "4C": clubs, "4D": diamonds, "4H": hearts });

export class WJRaiseDiamonds extends Rule {
  static override dsl = rule({
    purpose: "SupportMajors",
    preconditions: new PierwszaNaKolor(["1D"]),
    annotationsPerCall: { "2D": [annotations.BidDiamonds, annotations.WJFit], "3D": annotations.WJPreemptRaise },
    constraints: { "2D": And(points.ge(10), diamonds.ge(4), bezStarszej4), "3D": And(points.le(9), points.ge(3), diamonds.ge(5), bezStarszej4) },
    prefer: ["2D", "3D"],
  });
}

// 1♥ 2♥ 3♥ (inwit): podnoszący 6-10 przyjmuje od 9.
export class WJAfterGameTry extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: [new LastBidWas(positions.RHO, "P"), new EitherPrecondition(new AndPrecondition(new LastBidWas(positions.Me, "2H"), new LastBidWas(positions.Partner, "3H")), new AndPrecondition(new LastBidWas(positions.Me, "2S"), new LastBidWas(positions.Partner, "3S")))],
    preconditionsPerCall: { "4H": new LastBidWas(positions.Me, "2H"), "4S": new LastBidWas(positions.Me, "2S") },
    constraints: { "4H": points.ge(9), "4S": points.ge(9), P: points.le(8) },
  });
}

// Otwierający po podniesieniu WJ.
export class WJOpenerAfterFit extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: [new LastBidHasAnnotation(positions.Partner, annotations.WJFit), new LastBidWas(positions.RHO, "P")],
    preconditionsPerCall: {
      "3H 4H": new LastBidWas(positions.Me, "1H"),
      "3S 4S": new LastBidWas(positions.Me, "1S"),
      "2H 2S 3C 3D 3N": new LastBidWas(positions.Me, "1D"),
      "2N": new LastBidWas(positions.Me, "1D"),
    },
    constraints: {
      "3H": points.le(13), "3S": points.le(13), "4H": points.ge(14), "4S": points.ge(14),
      "2N": balanced,
      "2H": And(hearts.ge(4), Not(balanced)),
      "2S": And(spades.ge(4), hearts.le(3), Not(balanced)),
      "3C": And(clubs.ge(4), bezStarszej4, Not(balanced)),
      "3D": NO_CONSTRAINTS,
    },
    prefer: ["4H", "4S", "3H", "3S", "2N", "2H", "2S", "3C", "3D"],
  });
}
export class WJOpenerAfterRaise extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: [new EitherPrecondition(new LastBidHasAnnotation(positions.Partner, annotations.WJSplinter), new LastBidHasAnnotation(positions.Partner, annotations.WJPreemptRaise)), new LastBidWas(positions.RHO, "P")],
    preconditionsPerCall: {
      "4H": new LastBidWas(positions.Me, "1H"),
      "4S": new LastBidWas(positions.Me, "1S"),
      "P": new LastBidHasAnnotation(positions.Partner, annotations.WJPreemptRaise),
    },
    constraints: { "4H": NO_CONSTRAINTS, "4S": NO_CONSTRAINTS, P: points.le(15) },
    prefer: ["P", "4H", "4S"], // po splinterze zawsze dograna, po bloku od 16
  });
}
// Odpowiadający po odpowiedzi otwierającego na fit inwit+.
export class WJResponderAfterFit extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: [new LastBidHasAnnotation(positions.Me, annotations.WJFit), new LastBidWas(positions.RHO, "P")],
    preconditionsPerCall: {
      "4H": new LastBidWas(positions.Partner, "3H"),
      "4S": new LastBidWas(positions.Partner, "3S"),
      "3N": new LastBidWas(positions.Me, "2D"),
      "3D": new EitherPrecondition(new LastBidWas(positions.Partner, "2H"), new LastBidWas(positions.Partner, "2S"), new LastBidWas(positions.Partner, "3C")),
      P: new EitherPrecondition(new LastBidWas(positions.Partner, "3H"), new LastBidWas(positions.Partner, "3S"), new LastBidWas(positions.Partner, "2N"), new LastBidWas(positions.Partner, "3D")),
    },
    constraints: { "4H": points.ge(13), "4S": points.ge(13), "3N": points.ge(13), "3D": NO_CONSTRAINTS, P: NO_CONSTRAINTS },
    prefer: ["4H", "4S", "3N", "3D", "P"],
  });
}

// --- Wejście przeciwnika po 1♣ -------------------------------------------------------------

/** Partner otworzył 1♣, przeciwnik po prawej odezwał się kolorem albo bez atu (kontra: zwykłe odpowiedzi, PoKlubie). */
class KlubIWejscie extends Precondition {
  fits(history: History, _call: Call): boolean {
    return !!history.partner.lastCall && history.partner.annotationsForLastCall.includes(annotations.PolishClub) && !!history.rho.lastCall && history.rho.lastCall.isContract();
  }
}
const kolory2 = ["2C", "2D", "2H", "2S", "3C", "3D", "3H"];
export class WJResponseOverOvercall extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: new KlubIWejscie(),
    preconditionsPerCall: { ["1H 1S " + kolory2.join(" ")]: [new UnbidSuit(), new NotJumpFromLastContract()] },
    annotationsPerCall: { X: annotations.NegativeDouble },
    constraints: {
      "1H 1S": [points.ge(7), new MinLength(4)],
      [kolory2.join(" ")]: [points.ge(10), new MinLength(5)],
      "1N": [pc(7, 10), zatrzymanie],
      "2N": [pc(11, 12), zatrzymanie],
      "3N": [points.ge(13), zatrzymanie],
      X: points.ge(7),
    },
    prefer: ["1H", "1S", new Longest(...kolory2), "3N", "2N", "1N", "X"],
  });
}
const skoki = ["2D", "2H", "2S", "3C", "3D", "3H", "3S"];
export class WJWeakJumpOverOvercall extends Rule {
  static override dsl = rule({
    purpose: "PreemptWeak",
    preconditions: new KlubIWejscie(),
    preconditionsPerCall: { [skoki.join(" ")]: [new UnbidSuit(), new JumpFromLastContract(1)] },
    callNames: skoki,
    sharedConstraints: [points.le(6), new MinLength(6)],
    prefer: [new Longest(...skoki)],
  });
}

/** Otwierający po 1♣, wejściu przeciwnika i pasie partnera (przeciwnik mógł podnieść): odzywka znów u niego. */
class KlubWejsciePas extends Precondition {
  fits(history: History, _call: Call): boolean {
    const c = history.lastContract;
    return history.me.annotationsForLastCall.includes(annotations.PolishClub) && !!history.partner.lastCall && history.partner.lastCall.isPass()
      && !!c && c.name !== "1C";
  }
}
const kolOtw = ["1H", "1S", "2C", "2D", "2H", "2S", "3C", "3D"];
export class WJOpenerReopen extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: new KlubWejsciePas(),
    preconditionsPerCall: { "1N 2N": new NotJumpFromLastContract(), [kolOtw.join(" ")]: [new UnbidSuit(), new NotJumpFromLastContract()] },
    constraints: {
      "1N 2N": [r1819, zatrzymanie],
      "2C 3C": [pc(15, 17), clubs.ge(5)],
      "1H 1S 2D 2H 2S 3D": [points.ge(15), new MinLength(5)],
      X: points.ge(18),
    },
    prefer: ["1N", "2N", new Longest(...kolOtw), "X"],
  });
}

/** Otwierający 1♣ z 17+ (silniejsza wersja), partner w dalszej licytacji mówi 2BA: dograna. */
class OtwarlemKlubem extends Precondition {
  fits(history: History, _call: Call): boolean {
    return history.me.annotations.includes(annotations.PolishClub) && !!history.me.lastCall && history.me.lastCall.name !== "1C";
  }
}
export class WJStrongClubAfterTwoNotrump extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: [new OtwarlemKlubem(), new LastBidWas(positions.Partner, "2N"), new LastBidWas(positions.RHO, "P")],
    callNames: "3N",
    sharedConstraints: points.ge(17),
  });
}

/** Otwierający po odpowiedzi i wejściu przeciwnika: z 18+, gdy nic innego nie pasuje, kontra. */
export class WJOpenerDoubleAfterInterference extends OtwierajacyPoKlubie {
  static override dsl = rule({
    purpose: "Penalize",
    preconditions: [new InvertedPrecondition(new LastBidWas(positions.Partner, "P")), new InvertedPrecondition(new LastBidWas(positions.RHO, "P"))],
    callNames: "X",
    sharedConstraints: points.ge(18),
  });
}

// --- System -------------------------------------------------------------------------------

// Tam, gdzie działa Wspólny Język (odpowiedź na 1♣ i na dwójki, powtórzenie otwierającego po nich, dalsze odzywki
// z etapów 2-3, bez wejścia), reguły SAYC milkną: inaczej te same odzywki miałyby dwa znaczenia i silnik odrzuciłby obie.
// Zostają pasy. Przy pierwszej odpowiedzi na 1♦/1♥/1♠ milkną tylko odzywki, które WJ zmienia (podniesienia, 2BA, splintery).
const WJ_OTWARCIA = [annotations.PolishClub, annotations.PrecisionTwoClubs, annotations.Multi, annotations.PolishTwoSuiter, annotations.WJMinors];
export class WJContext extends Precondition {
  fits(history: History, call: Call): boolean {
    if (!history.rho.lastCall) return false;
    const p = history.partner.annotationsForLastCall, m = history.me.annotationsForLastCall;
    const partnerMowil0 = history.partner.lastCall !== null && !history.partner.lastCall.isPass();
    if (!history.rho.lastCall.isPass()) { // przeciwnik wszedł albo skontrował: WJ tylko wokół 1♣
      if (p.includes(annotations.PolishClub)) return true; // odpowiadam na 1♣
      if (m.includes(annotations.PolishClub) && partnerMowil0) return true; // powtarzam po odpowiedzi
      return new KlubWejsciePas().fits(history, call); // wznawiam po pasie partnera
    }
    if (new KlubWejsciePas().fits(history, call)) return true;
    if (WJ_OTWARCIA.some(a => p.includes(a)) && (history.me.lastCall === null || history.me.lastCall.isPass())) return true; // odpowiadam na otwarcie
    const partnerMowil = history.partner.lastCall !== null && !history.partner.lastCall.isPass();
    if (WJ_OTWARCIA.some(a => m.includes(a)) && partnerMowil) return true; // powtarzam po odpowiedzi
    if ([annotations.WJStrong, annotations.WJFit, annotations.WJSplinter, annotations.WJPreemptRaise, annotations.WJMultiWeak].some(a => p.includes(a))) return true;
    if (m.includes(annotations.WJFit) && partnerMowil) return true;
    return (ZMIENIONE[history.partner.lastCall?.name ?? ""] ?? []).includes(call.name) && PIERWSZA.fits(history, call);
  }
}
const ZMIENIONE: Record<string, string[]> = { "1H": ["2H", "3H", "4H", "2N", "3S", "4C", "4D"], "1S": ["2S", "3S", "4S", "2N", "4C", "4D", "4H"], "1D": ["2D", "3D"] };
const PIERWSZA = new PierwszaNaKolor(["1D", "1H", "1S"]);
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
  WJAfterMultiWeak,
  WJAfterStrongRelay,
  WJRebidAfterOneNotrump,
  WJRebidAfterTwoNotrump,
  WJRebidAfterTwoClubs,
  WJRebidAfterTwoDiamonds,
  WJRebidAfterThreeLevel,
  WJRaiseHearts,
  WJRaiseSpades,
  WJRaiseDiamonds,
  WJOpenerAfterFit,
  WJOpenerAfterRaise,
  WJResponderAfterFit,
  WJAfterGameTry,
  WJResponseOverOvercall,
  WJWeakJumpOverOvercall,
  WJOpenerReopen,
  WJOpenerDoubleAfterInterference,
  WJStrongClubAfterTwoNotrump,
};

export const WspolnyJezyk = compileSystem(RULE_CLASSES_WJ, { gameForce: true });
