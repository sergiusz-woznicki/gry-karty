// gry-karty: the system Bidder and Interpreter use (several systems, one at a time).
// No imports at run time, so that forcing.ts and bidder.ts can read it without an import cycle.
import type { BiddingSystem } from "./sayc";

export const ACTIVE: { system: BiddingSystem | null; onSwitch: (() => void) | null } = {
  system: null,
  onSwitch: null,
};
export function setDefaultSystem(system: BiddingSystem): void {
  if (!ACTIVE.system) ACTIVE.system = system;
}
/** Switch systems; the history cache (histories interpreted under the old one) is cleared. */
export function setActiveSystem(system: BiddingSystem): void {
  if (ACTIVE.system === system) return;
  ACTIVE.system = system;
  if (ACTIVE.onSwitch) ACTIVE.onSwitch();
}
