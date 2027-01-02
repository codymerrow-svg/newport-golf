// Money in Road to the Tour: what's in the bank, who carries your bag, bets with Cole, and the tournament with your name on it.
// Prize money was always counted. This only keeps track of where it goes. It never buys skill points.
import { clock, did, hostKind, spentOn } from "./lived";
import { cash, hash, lvlOf, LEVEL, spotOf, totals, type Board, type Result, type Road, type RoadEvent } from "./rules";

export type Bag = "benny" | "vet" | "none";
export interface Bet { /** when, so it only counts for that event */ at: number; /** 0 when you handed it back */ stake: number; /** the winner gives it to junior golf */ kids?: 1; /** 1 you won, 0 a tie, -1 you lost */ end?: 1 | 0 | -1; }
export interface Purse { /** paid to caddies so far */ paid: number; /** bets, won minus lost */ net: number; won: number; lost: number; bet?: Bet; }
/** One year of your own tournament. */
export interface Hosted { s: number; place: number; toPar: number; /** the best of everybody else */ top: string; money: number; kids?: 1; }
export const CUT: Record<Bag, number> = { benny: .07, vet: .1, none: 0 };
export const BENNY_SAYS = "Keeps you calm. A bad tap costs a little less at big events.", VET_SAYS = "Knows every green. One extra putt preview each round.";
/** Who has the bag. Before you pick, it goes by the story. */
export const bagOf = (r: Road): Bag => r.bag ?? (did(r, "benny-bag") === 0 || did(r, "benny-again") >= 0 ? "benny" : spotOf(r).season > 0 || did(r, "benny-bag") === 1 ? "vet" : "none");
export const vetName = (r: Road): string => did(r, "benny-again") >= 0 || did(r, "benny-bag") === 0 ? "Hollis Drake" : "Rosa Delgado";
export const bank = (r: Road): number => Math.round(totals(r).money - spentOn(r) - (r.purse?.paid ?? 0) + (r.purse?.net ?? 0) + (r.co ? r.co.paid - r.co.spent : 0));
const ZERO: Purse = { paid: 0, net: 0, won: 0, lost: 0 }, STAKES = [10e3, 25e3, 50e3, 100e3, 250e3, 500e3, 1e6, 2e6, 5e6];
/** About a tenth of what you have. */
export const stakeOf = (r: Road): number => [...STAKES].reverse().find((x) => x <= bank(r) * .1) ?? 0;
/** Every so often Cole wants to make it interesting. */
export function betDue(r: Road): boolean {
  const s = spotOf(r), at = clock(r), last = r.purse?.bet; return s.season > 0 && !s.setup && s.next[0] === "t" && s.n >= 2 && stakeOf(r) > 0 && !(last && (last.at === at || at - last.at < 4)) && !(r.lived ?? []).some((l) => l.at === at) && hash(`${r.seed}:bet:${at}`) % 100 < 28;
}
export function placeBet(r: Road, pick: number): Road { const stake = pick > 1 ? 0 : stakeOf(r) * (pick + 1); return { ...r, purse: { ...(r.purse ?? ZERO), bet: { at: clock(r), stake, ...(pick === 1 ? { kids: 1 as const } : {}) } } }; }
/** The bet on the event you're about to play, or just played when `at` says so. */
export const betOn = (r: Road, at = clock(r)): Bet | null => { const b = r.purse?.bet; return b && b.stake > 0 && b.at === at ? b : null; };
/** After a Pro Tour event: the caddie's share, and the bet with Cole. */
export function settle(r: Road, ev: RoadEvent, b: Board, x: Result): { purse?: Purse; box?: true } {
  if (ev.stage !== "tour" || ev.id === "cup") return {}; const p = { ...(r.purse ?? ZERO) }, bet = betOn(r), won = cash(x.place, ev.id, lvlOf(r)); p.paid += Math.round(won * CUT[bagOf(r)]); if (!bet) return { purse: p };
  const d = b.mate.toPar - b.you.toPar, end = d > 0 ? 1 : d < 0 ? -1 : 0; p.bet = { ...bet, end }; if (end > 0) { p.won++; if (!bet.kids) p.net += bet.stake; } else if (end < 0) { p.lost++; p.net -= bet.stake; } return { purse: p, ...(end > 0 && bet.kids ? { box: true as const } : {}) };
}
// ---------- your own tournament ----------
/** Ready to play this season? It comes up once, from the middle of the season. */
export const hostReady = (r: Road): boolean => { const s = spotOf(r); return hostKind(r) >= 0 && s.season > 0 && !s.setup && s.next[0] === "t" && s.n >= 6 && !(r.hosted ?? []).some((h) => h.s === s.season); };
export const hostMoney = (r: Road, place: number): number => hostKind(r) === 0 ? Math.round(1.5e6 * LEVEL[lvlOf(r)].pay / place ** 1.15 / 500) * 500 : 0;
export function hostDone(r: Road, b: Board): Road { const s = spotOf(r).season, top = b.rows.find((y) => !y.you)!.name; return { ...r, hosted: [...(r.hosted ?? []), { s, place: b.you.place, toPar: b.you.toPar, top, money: hostMoney(r, b.you.place), ...(hostKind(r) === 1 ? { kids: 1 as const } : {}) }].slice(-60) }; }
/** The last junior to win yours at least three seasons ago is on Tour now. */
export const graduate = (r: Road, season: number): string => [...(r.hosted ?? [])].reverse().find((h) => h.kids && h.s <= season - 3)?.top ?? "";
// ---------- never trust stored data ----------
const num = (n: unknown, top: number): number => Number.isFinite(n) ? Math.max(-top, Math.min(top, Math.round(n as number))) : 0;
export function cleanMoney(out: Road, r: Road): void {
  if (r.bag === "benny" || r.bag === "vet" || r.bag === "none") out.bag = r.bag; const p = r.purse;
  if (p && typeof p === "object") { const b = p.bet; out.purse = { paid: Math.max(0, num(p.paid, 1e12)), net: num(p.net, 1e12), won: Math.max(0, num(p.won, 1e5)), lost: Math.max(0, num(p.lost, 1e5)), ...(b && Number.isInteger(b.at) && b.at >= 0 && Number.isFinite(b.stake) && b.stake >= 0 && b.stake <= 1e7 ? { bet: { at: b.at, stake: b.stake, ...(b.kids === 1 ? { kids: 1 as const } : {}), ...(b.end === 1 || b.end === 0 || b.end === -1 ? { end: b.end } : {}) } } : {}) }; }
  if (Array.isArray(r.hosted)) { const xs: Hosted[] = []; for (const h of r.hosted.slice(-60)) if (h && Number.isInteger(h.s) && h.s > 0 && h.s < 1e5 && !xs.some((y) => y.s === h.s) && Number.isInteger(h.place) && h.place >= 1 && h.place <= 40 && Number.isInteger(h.toPar) && Math.abs(h.toPar) < 200 && typeof h.top === "string") xs.push({ s: h.s, place: h.place, toPar: h.toPar, top: h.top.slice(0, 30), money: Math.max(0, num(h.money, 1e7)), ...(h.kids === 1 ? { kids: 1 as const } : {}) }); if (xs.length) out.hosted = xs; }
}
