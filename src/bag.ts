// Build a player's bag from one number: their driver carry.
import { Club, DEFAULT_CLUBS } from "./engine/engine";
import { BagEntry } from "./engine/save";

const BASE_DRIVER = DEFAULT_CLUBS[0].carry; // 230
export const DRIVER_MIN = 120, DRIVER_MAX = 340;

/** Scale every club from the default bag by driver carry. Short clubs scale a bit less than
 *  long ones (wedge distance varies less between players than driver distance does). */
export function bagFromDriver(driver: number): BagEntry[] {
  const d = Math.max(DRIVER_MIN, Math.min(DRIVER_MAX, Math.round(driver)));
  const r = d / BASE_DRIVER;
  return DEFAULT_CLUBS.filter((c: Club) => c.id !== "P").map((c: Club) => {
    const k = 0.75 + 0.25 * (c.carry / BASE_DRIVER); // 1.0 for driver → ~0.82 for lob wedge
    const carry = c.id === "D" ? d : Math.round(c.carry * (1 + (r - 1) * k));
    return { id: c.id, carry: Math.max(30, Math.min(340, carry)), lr: 0, sb: 0, sp: 1 };
  });
}

/** Keep clubs in descending order with at least a 3-yd gap after a manual edit. */
export function tidyBag(bag: BagEntry[]): BagEntry[] {
  const out = bag.map((b) => ({ ...b }));
  for (let i = 1; i < out.length; i++) if (out[i].carry > out[i - 1].carry - 3) out[i].carry = Math.max(30, out[i - 1].carry - 3);
  return out;
}
