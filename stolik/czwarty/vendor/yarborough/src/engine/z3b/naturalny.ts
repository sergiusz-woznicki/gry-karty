// gry-karty: Naturalny (Jassem): system z tomu 1 podręcznika "Brydż dla samouków" (lekcje 12-13, 21-23), bez konwencji.
// Własne reguły: otwarcia, pierwsza odpowiedź i druga odzywka otwierającego, gdy przeciwnicy pasują; pytanie o asy 4♣.
// Reszta (wejścia i kontry przeciwników, dalsze okrążenia) jak w SAYC: tom 1 o niej milczy, a tom 2 od lekcji 31 to już uproszczony WJ.
//
//  1 w kolor  12-19, czwórka lub dłużej, najdłuższy kolor (równe: starszy)
//  1BA 16-19, 2BA 20-23, 3BA 24+: zrównoważone, bez piątki
//  2 w kolor  20+ (z piątki; forsuje)
//  po 1 w kolor: 0-6 pas; 7-10 podniesienie z czwórką (najpierw), kolor na jedynce, 1BA; 11-13 najlepszy kolor najniżej (na dwójce od 11),
//      bez innej czwórki podniesienie z przeskokiem; 14+ skok w kolor z piątki, bez niego 2BA (do dogranej)
//  druga odzywka otwierającego: dolny 12-15 (BA bez skoku, powtórzenie koloru, podniesienie bez skoku), górny 16-19 (skok, nowy kolor
//      starszy od otwarcia); nowy kolor młodszy bez skoku 12-19; po podniesieniu: inwit 16-17, dograna 18-19 (po 3 w kolor: od 13)
//  po 1BA: 2 w kolor słabe do gry, 2BA 7-8, 3 w starszy 9-14 z piątki, 3BA 9-14, 4 w starszy z szóstki, 6BA 15-17
//  po 2BA: 3 w kolor z piątki (forsuje), 3BA 3-10, 4 w starszy z szóstki, 6BA 11-13
//  po 2 w kolor: poparcie z trójki, swój kolor z piątki, inaczej BA; wszystko najniżej
//  4♣ pyta o asy (skokiem po kolorze albo po BA): 4♦ 0, 4♥ 1, 4♠ 2, 4BA 3, 5♣ 4
import type { Call } from "../core/call";
import { compareStrains } from "../core/suit";
import { RULE_CLASSES, compileSystem } from "./sayc";
import type { History } from "./history";
import { Constraint, MinLength, MinLengthInPartnersLastSuit } from "./constraints";
import { balanced, clubs, diamonds, hearts, numberOfAces, points, positions, spades } from "./model";
import { annotations, ForcedToBid, InvertedPrecondition, JumpFromLastContract, LastBidHasAnnotation, LastBidHasLevel, LastBidHasStrain, LastBidWas, NotJumpFromLastContract, Precondition, RaiseOfPartnersLastSuit, RebidSameSuit, UnbidSuit } from "./preconditions";
import { Cheapest, Longest } from "./prefer";
import { Rule, rule, type RuleClass } from "./rule_compiler";
import * as rules from "./rules";
import { NOTRUMP } from "../core/suit";
import { z3, type Expr } from "./z3";

const And = (...a: Parameters<typeof z3.And>) => z3.And(...a), Not = (a: Parameters<typeof z3.Not>[0]) => z3.Not(a);
const pc = (a: number, b: number) => And(points.ge(a), points.le(b));
const bezPiatki = And(clubs.le(4), diamonds.le(4), hearts.le(4), spades.le(4));
const rowne = And(balanced, bezPiatki);
const KOLORY = { C: clubs, D: diamonds, H: hearts, S: spades } as const;
const NAZWA = { C: "Clubs", D: "Diamonds", H: "Hearts", S: "Spades" } as const;
const ann = (n: string[]) => Object.fromEntries(n.map(x => [x, (annotations as unknown as Record<string, unknown>)["Bid" + NAZWA[x[1] as "C"]]])) as never;
const per = <T>(n: string[], f: (x: string) => T) => Object.fromEntries(n.map(x => [x, f(x)]));
const kolory = (poziomy: number[]) => poziomy.flatMap(p => ["C", "D", "H", "S"].map(k => `${p}${k}`));
const NIGDY = points.lt(0);

// --- Gdzie działa ten system --------------------------------------------------------------

/** Nasza para otworzyła, przeciwnicy tylko pasują: ile odzywek (bez pasów) dała dotąd para i czy otworzyłem ja. */
function przebieg(history: History) {
  const c = history.callHistory.calls, n = c.length, o = c.findIndex(x => !x.isPass());
  if (o < 0 || (n - o) % 2) return null;
  let nasze = 0;
  for (let i = o; i < n; i++) { if ((n - i) % 2 === 0) { if (!c[i].isPass()) nasze++; } else if (!c[i].isPass()) return null; }
  return { nasze, otworzylem: (n - o) % 4 === 0 };
}
/** Odpowiadam na otwarcie partnera albo mówię drugi raz jako otwierający: tu reguły tego systemu, a reguły SAYC milkną. */
export class NJContext extends Precondition {
  fits(history: History, call: Call): boolean { const p = przebieg(history); return !!p && (p.otworzylem ? p.nasze === 2 : p.nasze === 1) || poNowym.fits(history, call); }
}
class Odpowiadam extends Precondition { fits(h: History, _c: Call): boolean { const p = przebieg(h); return !!p && !p.otworzylem && p.nasze === 1; } }
class Powtarzam extends Precondition { fits(h: History, _c: Call): boolean { const p = przebieg(h); return !!p && p.otworzylem && p.nasze === 2; } }
const odp = new Odpowiadam(), powt = new Powtarzam();

/** O ile poziomów odzywka przeskakuje ostatni kontrakt (0: najniżej, jak można). */
function skok(history: History, call: Call): number {
  const l = history.callHistory.lastContract(); if (!l || !call.isContract()) return 0;
  return compareStrains(call.strain!, l.strain!) <= 0 ? call.level! - l.level! - 1 : call.level! - l.level!;
}
/** Siła zależna od skoku: [bez skoku, pojedynczy skok]; większy skok: nigdy. */
class WgSkoku extends Constraint {
  readonly zakresy: readonly Expr[];
  constructor(...zakresy: Expr[]) { super(); this.zakresy = zakresy; }
  expr(history: History, call: Call): Expr { return this.zakresy[skok(history, call)] ?? NIGDY; }
}
/** Nowy kolor otwierającego: bez skoku i młodszy od otwarcia 12-19, starszy albo skokiem 16-19. */
class NowyKolorOtwierajacego extends Constraint {
  expr(history: History, call: Call): Expr {
    const s = skok(history, call), m = history.me.lastCall!;
    if (s > 1) return NIGDY;
    return s === 0 && compareStrains(call.strain!, m.strain!) < 0 ? pc(12, 19) : pc(16, 19);
  }
}
/** Partner podniósł mój kolor. */
class PartnerPodniosl extends Precondition {
  fits(h: History, _c: Call): boolean { const p = h.partner.lastCall, m = h.me.lastCall; return !!p && !!m && !!p.strain && p.strain === m.strain; }
}
const partnerPodniosl = new PartnerPodniosl();
/** Dograna po podniesieniu: po 2 w kolor od 18, po 3 w kolor od 13; 3BA tylko w młodszym. */
class ProgDogranej extends Constraint {
  expr(history: History, call: Call): Expr {
    const p = history.partner.lastCall!, mlodszy = "CD".includes(p.strain!.char);
    if (call.strain === NOTRUMP ? !mlodszy : mlodszy) return NIGDY;
    return points.ge(p.level === 2 ? 18 : 13);
  }
}

/** BA otwierającego: po 1BA partnera 2BA 16-17, 3BA 18-19; po kolorze partnera bez skoku 12-15, skokiem 16-19. */
class BezAtuOtwierajacego extends Constraint {
  expr(history: History, call: Call): Expr {
    if (history.partner.lastCall!.strain === NOTRUMP) return call.level === 2 ? pc(16, 17) : call.level === 3 ? pc(18, 19) : NIGDY;
    return new WgSkoku(pc(12, 15), pc(16, 19)).expr(history, call);
  }
}

class SwojAlboPartnera extends Precondition { fits(h: History, c: Call): boolean { return !!c.strain && (c.strain === h.me.lastCall?.strain || c.strain === h.partner.lastCall?.strain || h.isUnbidSuit(c.strain)); } }

/** Kolor partnera z trójką, własny z szóstką, nowy z czwórką. */
class DlugoscOtwierajacego extends Constraint {
  expr(h: History, c: Call): Expr {
    const s = KOLORY[c.strain!.char as "C"]; return s.ge(c.strain === h.partner.lastCall?.strain ? 3 : c.strain === h.me.lastCall?.strain ? 6 : 4);
  }
}

class TrzyBA extends Constraint {
  expr(h: History, _c: Call): Expr {
    const p = h.partner.lastCall!;
    if (p.name === "2N") return points.ge(18);
    if (p.level === 3 && p.strain !== NOTRUMP) return "HS".includes(p.strain!.char) ? KOLORY[p.strain!.char as "H"].le(2) : points.ge(0);
    return NIGDY;
  }
}

/** 4♣ pyta o asy po BA partnera albo skokiem, gdy partner nie zgłaszał trefli. */
class PytanieOAsy extends Precondition {
  fits(h: History, c: Call): boolean {
    const p = h.partner.lastCall; if (!p || !p.isContract()) return false;
    if (p.strain === NOTRUMP) return true;
    const q = przebieg(h); // skokiem tylko w odpowiedzi na otwarcie; dalej 4♣ naturalne (jak w SAYC)
    return !!q && !q.otworzylem && q.nasze === 1 && p.strain!.char !== "C" && skok(h, c) >= 1;
  }
}
const silnaOdp = new LastBidHasAnnotation(positions.Partner, annotations.NJGameForce);
const naJedynce = new LastBidHasAnnotation(positions.Partner, annotations.OneLevelSuitOpening);
const naDwojce = new LastBidHasAnnotation(positions.Partner, annotations.NJStrongTwo);
const otwarlemJedynke = new LastBidHasAnnotation(positions.Me, annotations.OneLevelSuitOpening);
const otwarlemDwojke = new LastBidHasAnnotation(positions.Me, annotations.NJStrongTwo);
const otwarlemBA = new LastBidHasAnnotation(positions.Me, annotations.NJNotrump);
const nie = (p: Precondition) => new InvertedPrecondition(p);

// --- Otwarcia (lekcja 12) ---------------------------------------------------------------------

export class NJOneLevelSuitOpening extends rules.Opening {
  static override dsl = rule({
    purpose: "MajorDiscovery",
    annotations: annotations.OneLevelSuitOpening,
    annotationsPerCall: ann(["1C", "1D", "1H", "1S"]),
    sharedConstraints: And(pc(12, 19), Not(And(rowne, points.ge(16)))),
    constraints: { "1C": clubs.ge(4), "1D": diamonds.ge(4), "1H": hearts.ge(4), "1S": spades.ge(4) },
    prefer: [new Longest("1C", "1D", "1H", "1S"), "1S", "1H", "1D", "1C"],
  });
}

export class NJNotrumpOpening extends rules.Opening {
  static override dsl = rule({
    purpose: "EnterNotrumpSystem",
    annotations: annotations.NJNotrump,
    constraints: { "1N": And(pc(16, 19), rowne), "2N": And(pc(20, 23), rowne), "3N": And(points.ge(24), rowne) },
  });
}

export class NJTwoLevelOpening extends rules.Opening {
  static override dsl = rule({
    purpose: "GameForce",
    annotations: annotations.NJStrongTwo,
    annotationsPerCall: ann(["2C", "2D", "2H", "2S"]),
    sharedConstraints: And(points.ge(20), Not(rowne)),
    constraints: { "2C": clubs.ge(4), "2D": diamonds.ge(4), "2H": hearts.ge(4), "2S": spades.ge(4) },
    prefer: [new Longest("2C", "2D", "2H", "2S"), "2S", "2H", "2D", "2C"],
    forcing: true,
  });
}

// --- Odpowiedzi na 1 w kolor (lekcja 13) --------------------------------------------------------

export class NJRaise extends Rule {
  static override dsl = rule({
    purpose: "SupportMajors",
    preconditions: [odp, naJedynce, new RaiseOfPartnersLastSuit()],
    callNames: kolory([2, 3]),
    // 7-10 podnosi zawsze (przed kolorem na jedynce); 11-13 z przeskokiem, tylko bez innej czwórki do pokazania
    constraints: per(kolory([2, 3]), n => [new MinLengthInPartnersLastSuit(4), new WgSkoku(pc(7, 10), And(pc(11, 13), ...Object.entries(KOLORY).filter(([k]) => k !== n[1]).map(([, s]) => s.le(3))))]) as never,
    prefer: [],
  });
}

const NOWE = ["1D", "1H", "1S", "2C", "2D", "2H"];
export class NJNewSuit extends Rule {
  static override dsl = rule({
    purpose: "MajorDiscovery",
    preconditions: [odp, naJedynce, new UnbidSuit(), new NotJumpFromLastContract()],
    callNames: NOWE,
    annotationsPerCall: ann(NOWE),
    constraints: { "1D": pc(7, 13), "1H": pc(7, 13), "1S": pc(7, 13), "2C": pc(11, 13), "2D": pc(11, 13), "2H": pc(11, 13) },
    sharedConstraints: new MinLength(4),
    prefer: [new Longest(...NOWE), new Cheapest(...NOWE)],
    forcing: true,
  });
}

export class NJOneNotrumpResponse extends Rule {
  static override dsl = rule({
    purpose: "CharacterizeStrength",
    preconditions: [odp, naJedynce],
    callNames: "1N",
    sharedConstraints: pc(7, 10),
  });
}

const SKOKI = ["2D", "2H", "2S", "3C", "3D", "3H"];
export class NJStrongResponse extends Rule {
  static override dsl = rule({
    purpose: "GameForce",
    preconditions: [odp, naJedynce, new JumpFromLastContract(1)],
    preconditionsPerCall: { [SKOKI.join(" ")]: new UnbidSuit() },
    annotations: annotations.NJGameForce,
    annotationsPerCall: ann(SKOKI),
    constraints: { ...per(SKOKI, () => new MinLength(5)), "2N": points.ge(14) },
    sharedConstraints: points.ge(14),
    prefer: [new Longest(...SKOKI), "2N"],
    forcing: true,
  });
}

// --- Odpowiedzi na BA i na dwójki (lekcje 21, 23) ------------------------------------------------

export class NJWeakTakeout extends Rule {
  static override dsl = rule({
    purpose: "CharacterizeStrength",
    preconditions: [odp, new LastBidWas(positions.Partner, "1N")],
    annotationsPerCall: ann(["2C", "2D", "2H", "2S"]),
    constraints: { "2C": clubs.ge(5), "2D": diamonds.ge(5), "2H": hearts.ge(5), "2S": spades.ge(5) },
    sharedConstraints: points.le(6),
    prefer: [new Longest("2C", "2D", "2H", "2S"), "2S", "2H", "2D", "2C"],
    forcing: false,
  });
}
// Bez atu partnera: limitujące (pas wolno) i kolor z piątki na trzech (forsuje: otwierający wybiera 4 w starszy albo 3BA)
const poBA = (o: string) => [odp, new LastBidWas(positions.Partner, o)];
export class NJResponseToOneNotrump extends Rule {
  static override dsl = rule({
    purpose: "BalancedLimit",
    preconditions: poBA("1N"),
    annotationsPerCall: ann(["4H", "4S"]),
    constraints: {
      "2N": pc(7, 8),
      "3N": And(pc(9, 14), hearts.le(4), spades.le(4)),
      "4H": And(pc(9, 14), hearts.ge(6), spades.le(hearts)), "4S": And(pc(9, 14), spades.ge(6), hearts.lt(spades)),
      "6N": And(pc(15, 17), hearts.le(4), spades.le(4)),
    },
    prefer: ["4S", "4H"],
    forcing: false,
  });
}
export class NJFiveCardAfterOneNotrump extends Rule {
  static override dsl = rule({
    purpose: "BalancedLimit",
    preconditions: poBA("1N"),
    annotationsPerCall: ann(["3H", "3S"]),
    constraints: { "3H": And(pc(9, 14), hearts.eq(5), spades.le(hearts)), "3S": And(pc(9, 14), spades.eq(5), hearts.lt(spades)) },
    prefer: [],
    forcing: true,
  });
}
export class NJResponseToTwoNotrump extends Rule {
  static override dsl = rule({
    purpose: "BalancedLimit",
    preconditions: poBA("2N"),
    annotationsPerCall: ann(["4H", "4S"]),
    constraints: {
      "3N": And(pc(3, 10), hearts.le(4), spades.le(4)),
      "4H": And(pc(3, 10), hearts.ge(6), spades.le(hearts)), "4S": And(pc(3, 10), spades.ge(6), hearts.lt(spades)),
      "6N": And(pc(11, 13), hearts.le(4), spades.le(4)),
    },
    prefer: ["4S", "4H"],
    forcing: false,
  });
}
export class NJFiveCardAfterTwoNotrump extends Rule {
  static override dsl = rule({
    purpose: "BalancedLimit",
    preconditions: poBA("2N"),
    annotationsPerCall: ann(["3C", "3D", "3H", "3S"]),
    constraints: {
      "3C": And(points.ge(11), clubs.ge(5)), "3D": And(points.ge(11), diamonds.ge(5)),
      "3H": And(pc(3, 10), hearts.eq(5), spades.le(hearts)), "3S": And(pc(3, 10), spades.eq(5), hearts.lt(spades)),
    },
    prefer: ["3S", "3H", new Longest("3C", "3D")],
    forcing: true,
  });
}

/** Po otwarciu na wysokości dwóch nie wolno spasować: poparcie z trójki, swój kolor z piątki, inaczej BA; najniżej. */
export class NJSupportTwo extends Rule {
  static override dsl = rule({
    // starszy kolor najpierw: poparcie starszego, własny starszy, własny młodszy, poparcie młodszego, BA
    purposesPerCall: { "3C": "SupportMinorWithFive", "3D": "SupportMinorWithFive", "3H": "SupportMajors", "3S": "SupportMajors" },
    preconditions: [odp, naDwojce, new RaiseOfPartnersLastSuit(), new NotJumpFromLastContract()],
    callNames: kolory([3]),
    sharedConstraints: new MinLengthInPartnersLastSuit(3),
    prefer: [],
  });
}
export class NJSuitAfterTwo extends Rule {
  static override dsl = rule({
    purpose: "Discovery",
    preconditions: [odp, naDwojce, new UnbidSuit(), new NotJumpFromLastContract()],
    callNames: kolory([2, 3]),
    annotationsPerCall: ann(kolory([2, 3])),
    sharedConstraints: new MinLength(5),
    prefer: [new Longest(...kolory([2, 3])), new Cheapest(...kolory([2, 3]))],
    forcing: true,
  });
}
export class NJNotrumpAfterTwo extends Rule {
  static override dsl = rule({
    purpose: "CharacterizeStrength",
    preconditions: [odp, naDwojce, new NotJumpFromLastContract()],
    callNames: ["2N", "3N"],
    sharedConstraints: points.ge(0),
    prefer: [new Cheapest("2N", "3N")],
  });
}

// --- Druga odzywka otwierającego (lekcja 22) ------------------------------------------------------

/** Partner podniósł: po 2 w kolor inwit 16-17 i dograna 18-19, po 3 w kolor dograna od 13 (młodszy: 3BA). */
export class NJOpenerAfterRaise extends Rule {
  static override dsl = rule({
    purpose: "Game",
    preconditions: [powt, otwarlemJedynke, partnerPodniosl],
    callNames: ["3C", "3D", "3H", "3S", "3N", "4H", "4S"],
    preconditionsPerCall: { "3C 3D 3H 3S": [new RebidSameSuit(), new LastBidHasLevel(positions.Partner, 2)], "4H 4S": new RebidSameSuit() },
    constraints: {
      "3C": pc(16, 17), "3D": pc(16, 17), "3H": pc(16, 17), "3S": pc(16, 17),
      "3N": new ProgDogranej(), "4H": new ProgDogranej(), "4S": new ProgDogranej(),
    },
    prefer: [],
  });
}

const zwykla = [powt, otwarlemJedynke, nie(partnerPodniosl), nie(silnaOdp)];
export class NJOpenerRaisesPartner extends Rule {
  static override dsl = rule({
    purpose: "SupportMajors",
    preconditions: [...zwykla, new RaiseOfPartnersLastSuit()],
    callNames: kolory([2, 3, 4]),
    sharedConstraints: [new MinLengthInPartnersLastSuit(4), new WgSkoku(pc(12, 15), pc(16, 19))],
    prefer: [],
  });
}
export class NJOpenerNotrump extends Rule {
  static override dsl = rule({
    purpose: "BalancedLimit",
    preconditions: zwykla,
    callNames: ["1N", "2N", "3N"],
    sharedConstraints: [balanced, new BezAtuOtwierajacego()],
    prefer: [],
  });
}
export class NJOpenerNewSuit extends Rule {
  static override dsl = rule({
    purpose: "MajorDiscovery",
    preconditions: [...zwykla, new UnbidSuit(), new NotJumpFromLastContract()],
    callNames: kolory([1, 2, 3]),
    annotationsPerCall: ann(kolory([1, 2, 3])),
    sharedConstraints: [new MinLength(4), new NowyKolorOtwierajacego()],
    prefer: [new Longest(...kolory([1, 2, 3])), new Cheapest(...kolory([1, 2, 3]))],
    forcing: true,
  });
}
/** Nowy kolor skokiem: górny przedział 16-19 z piątką; z czwórką nowy kolor bez skoku (12-19, nic nie mówi o sile). */
export class NJOpenerJumpNewSuit extends Rule {
  static override dsl = rule({
    purpose: "TwoSuiter",
    preconditions: [...zwykla, new UnbidSuit(), new JumpFromLastContract(1)],
    callNames: kolory([2, 3]),
    annotationsPerCall: ann(kolory([2, 3])),
    sharedConstraints: [new MinLength(5), pc(16, 19)],
    prefer: [new Longest(...kolory([2, 3])), new Cheapest(...kolory([2, 3]))],
    forcing: true,
  });
}
export class NJOpenerRebidsSuit extends Rule {
  static override dsl = rule({
    purpose: "RebidSuit",
    preconditions: [...zwykla, new RebidSameSuit()],
    callNames: kolory([2, 3]),
    sharedConstraints: [new MinLength(5), new WgSkoku(pc(12, 15), And(pc(16, 19), Not(balanced)))],
    prefer: [],
  });
}

/** Po silnej odpowiedzi (skok, 2BA): do dogranej, naturalnie i najniżej. */
const poSilnej = [powt, otwarlemJedynke, silnaOdp, new NotJumpFromLastContract()];
export class NJOpenerAfterStrong extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: poSilnej,
    callNames: [...kolory([3, 4]), "3N"],
    preconditionsPerCall: { [kolory([3, 4]).join(" ")]: new SwojAlboPartnera() },
    constraints: { ...per(kolory([3, 4]), () => new DlugoscOtwierajacego()), "3N": balanced },
    prefer: [new Cheapest(...kolory([3, 4]), "3N")],
  });
}

/** Po otwarciu na dwójce i odpowiedzi partnera: poparcie z trójki, własny z szóstką, nowy z czwórką, BA; najniżej. */
export class NJOpenerAfterTwo extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: [powt, otwarlemDwojke, new NotJumpFromLastContract()],
    callNames: [...kolory([2, 3, 4]), "2N", "3N"],
    preconditionsPerCall: { [kolory([2, 3, 4]).join(" ")]: new SwojAlboPartnera() },
    constraints: per(kolory([2, 3, 4]), () => new DlugoscOtwierajacego()) as never,
    prefer: [new Cheapest(...kolory([2, 3, 4]), "2N", "3N")],
  });
}

/** Po odpowiedzi na 1BA/2BA: z 2BA partnera 3BA od 18; z 3 w starszy 4 w kolor z trójką, inaczej 3BA; po młodszym 3BA. */
export class NJOpenerAfterNotrumpResponse extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: [powt, otwarlemBA],
    callNames: ["3N", "4H", "4S"],
    preconditionsPerCall: { "4H": new LastBidWas(positions.Partner, "3H"), "4S": new LastBidWas(positions.Partner, "3S") },
    constraints: { "3N": new TrzyBA(), "4H": hearts.ge(3), "4S": spades.ge(3) },
    prefer: ["4H", "4S", "3N"],
  });
}

// --- Druga odzywka odpowiadającego (lekcja 22) --------------------------------------------------------
// Gdy otwierający zgłosił nowy kolor (u Jassema forsuje, w SAYC nie): reguły tego systemu; poza tym jak w SAYC.
// Dolny przedział (7-10, po odpowiedzi na dwójce 11-12) bez skoku: powrót do pierwszego koloru partnera (wybór koloru),
// podniesienie drugiego z czwórką, własny kolor z piątki, BA najniżej. Górny (11+, po dwójce 13+): skok albo nowy kolor; 3BA od 13.
class PoNowymKolorzeOtwierajacego extends Precondition {
  fits(h: History, _c: Call): boolean {
    const p = przebieg(h); if (!p || p.otworzylem || p.nasze !== 3) return false;
    const nasze = h.callHistory.calls.filter((x, i, c) => (c.length - i) % 2 === 0 && !x.isPass()), [otw, odpow, druga] = nasze;
    if (!otw.strain || otw.strain === NOTRUMP || otw.level !== 1 || !druga.strain || druga.strain === NOTRUMP) return false;
    if (h.me.annotationsForLastCall.includes(annotations.NJGameForce)) return false;
    return druga.strain !== otw.strain && druga.strain !== odpow.strain; // nowy kolor
  }
}
const poNowym = new PoNowymKolorzeOtwierajacego();
const pierwszy = (h: History) => h.callHistory.calls.find(x => !x.isPass())!;
/** Siła drugiej odzywki odpowiadającego: dolny bez skoku, górny skokiem (po odpowiedzi na jedynce 7-10 / 11+, na dwójce 11-12 / 13+). */
class ZakresOdpowiadajacego extends Constraint {
  readonly dlugosc: (h: History, c: Call) => number;
  constructor(dlugosc: (h: History, c: Call) => number) { super(); this.dlugosc = dlugosc; }
  expr(h: History, c: Call): Expr {
    const s = skok(h, c), naDwojce = h.me.lastCall!.level === 2 && h.me.lastCall!.strain !== NOTRUMP, d = this.dlugosc(h, c);
    const dl = KOLORY[c.strain!.char as "C"].ge(d);
    return s === 0 ? And(naDwojce ? pc(11, 12) : pc(7, 10), dl) : s === 1 ? And(points.ge(naDwojce ? 13 : 11), dl) : NIGDY;
  }
}
class KolorPartnera extends Precondition { fits(h: History, c: Call): boolean { return !!c.strain && c.strain !== NOTRUMP && h.partner.bidSuits.includes(c.strain); } }
class MojKolor extends Precondition { fits(h: History, c: Call): boolean { return !!c.strain && c.strain === h.me.lastCall?.strain && c.strain !== NOTRUMP; } }
class ProgOdpowiadajacego extends Constraint { expr(h: History, _c: Call): Expr { return points.ge(h.me.lastCall!.level === 2 && h.me.lastCall!.strain !== NOTRUMP ? 13 : 11); } }
/** BA odpowiadającego: najniżej dolny przedział (2BA po odpowiedzi na jedynce: 7-12), 3BA skokiem od 13. */
class BaOdpowiadajacego extends Constraint {
  expr(h: History, c: Call): Expr {
    const naDwojce = h.me.lastCall!.level === 2 && h.me.lastCall!.strain !== NOTRUMP, s = skok(h, c);
    if (s) return c.level === 3 ? points.ge(13) : NIGDY; // 3BA skokiem: dograna od 13
    if (c.level === 3) return points.ge(7); // 3BA najniżej, jak można (po skoku otwierającego)
    return c.level === 1 ? pc(7, 10) : naDwojce ? pc(11, 12) : pc(7, 12);
  }
}
class PierwszyKolorPartnera extends Precondition { fits(h: History, c: Call): boolean { return !!c.strain && c.strain === pierwszy(h).strain; } }
class MinLengthInPartnersFirstSuit extends Constraint {
  readonly n: number;
  constructor(n: number) { super(); this.n = n; }
  expr(_h: History, c: Call): Expr { return KOLORY[c.strain!.char as "C"].ge(this.n); }
}
const DWA_TRZY = kolory([2, 3]), TRZY_CZTERY = kolory([2, 3, 4]);
export class NJResponderSupport extends Rule {
  static override dsl = rule({
    purpose: "SupportMajors",
    preconditions: [poNowym, new KolorPartnera()],
    callNames: TRZY_CZTERY,
    // pierwszy kolor partnera z trójką, drugi z czwórką
    sharedConstraints: new ZakresOdpowiadajacego((h, c) => c.strain === pierwszy(h).strain ? 3 : 4),
    prefer: [new Cheapest(...TRZY_CZTERY)],
  });
}
export class NJResponderOwnSuit extends Rule {
  static override dsl = rule({
    purpose: "RebidLongMajorMinimum",
    preconditions: [poNowym, new MojKolor()],
    callNames: TRZY_CZTERY,
    sharedConstraints: new ZakresOdpowiadajacego((_h, c) => skok(_h, c) ? 6 : 5),
    prefer: [],
  });
}
export class NJResponderNewSuit extends Rule {
  static override dsl = rule({
    purpose: "MajorDiscovery",
    preconditions: [poNowym, new UnbidSuit(), new NotJumpFromLastContract()],
    callNames: DWA_TRZY,
    annotationsPerCall: ann(DWA_TRZY),
    sharedConstraints: [new MinLength(4), new ProgOdpowiadajacego()],
    prefer: [new Longest(...DWA_TRZY), new Cheapest(...DWA_TRZY)],
    forcing: true,
  });
}
export class NJResponderNotrump extends Rule {
  static override dsl = rule({
    purpose: "CharacterizeStrength",
    preconditions: [poNowym],
    callNames: ["1N", "2N", "3N"],
    sharedConstraints: new BaOdpowiadajacego(),
    prefer: [],
  });
}
export class NJResponderPreference extends Rule { // z dwiema kartami w pierwszym kolorze partnera, gdy nic innego nie pasuje
  static override dsl = rule({
    purpose: "Forced",
    preconditions: [poNowym, new NotJumpFromLastContract(), new PierwszyKolorPartnera()],
    callNames: DWA_TRZY,
    sharedConstraints: new MinLengthInPartnersFirstSuit(2),
    prefer: [],
  });
}

// --- Pytanie o asy (lekcja 23) ---------------------------------------------------------------------

export class NJGerber extends Rule {
  static override dsl = rule({
    purpose: "Planned",
    requiresPlanning: true,
    annotations: annotations.Gerber,
    callNames: "4C",
    preconditions: new PytanieOAsy(),
    sharedConstraints: points.ge(0),
    prefer: [],
  });
}
export class NJResponseToGerber extends Rule {
  static override dsl = rule({
    purpose: "Answer",
    preconditions: [new LastBidHasAnnotation(positions.Partner, annotations.Gerber), new LastBidWas(positions.Partner, "4C")],
    constraints: { "4D": numberOfAces.eq(0), "4H": numberOfAces.eq(1), "4S": numberOfAces.eq(2), "4N": numberOfAces.eq(3), "5C": numberOfAces.eq(4) },
    annotations: annotations.Artificial,
    prefer: [],
  });
}

// --- System ---------------------------------------------------------------------------------------

const ZOSTAJA = new Set(["DefaultPass", "NaturalPass"]);
const bezNJ = (nazwa: string, k: RuleClass): RuleClass => {
  if (ZOSTAJA.has(nazwa)) return k;
  const B = k as unknown as typeof Rule;
  return class extends B { static override dsl = rule({ preconditions: new InvertedPrecondition(new NJContext()) }); } as unknown as RuleClass;
};
// SAYC bez otwarć, bez Blackwooda i Gerbera (w tomie 1 tylko 4♣ i inne odpowiedzi), bez słabych dwójek i bloków
const USUNIETE = ["OneLevelSuitOpening", "NotrumpOpening", "ThreeNotrumpOpening", "StrongTwoClubs", "PreemptiveOpen", "JumpShiftByOpener",
  "GerberForAces", "GerberForKings", "ResponseToGerber", "BlackwoodForAces", "BlackwoodForKings"];
const reszta = Object.fromEntries(Object.entries(RULE_CLASSES as Record<string, RuleClass>).filter(([n]) => !USUNIETE.includes(n)));

export const RULE_CLASSES_NJ: Readonly<Record<string, RuleClass>> = {
  ...Object.fromEntries(Object.entries(reszta).map(([n, k]) => [n, bezNJ(n, k)])),
  NJOneLevelSuitOpening, NJNotrumpOpening, NJTwoLevelOpening,
  NJRaise, NJNewSuit, NJOneNotrumpResponse, NJStrongResponse,
  NJWeakTakeout, NJResponseToOneNotrump, NJFiveCardAfterOneNotrump, NJResponseToTwoNotrump, NJFiveCardAfterTwoNotrump, NJSupportTwo, NJSuitAfterTwo, NJNotrumpAfterTwo,
  NJOpenerAfterRaise, NJOpenerRaisesPartner, NJOpenerNotrump, NJOpenerNewSuit, NJOpenerJumpNewSuit, NJOpenerRebidsSuit, NJOpenerAfterStrong, NJOpenerAfterTwo, NJOpenerAfterNotrumpResponse,
  NJResponderSupport, NJResponderOwnSuit, NJResponderNewSuit, NJResponderNotrump, NJResponderPreference, NJGerber, NJResponseToGerber,
};

export const NaturalnyJassem = compileSystem(RULE_CLASSES_NJ);
