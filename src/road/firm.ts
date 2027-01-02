// Your own golf company in Road to the Tour: what it makes, how it sells, and which pros play it. The screens are in Company.tsx.
// It's money and story only. Your clubs are as good as any other brand's, never better, and they level up the same way.
// TO ADD A PRODUCT: add a line to MAKES and its words to pitch.ts, then a picture (see the note in Company.tsx).
import { own, type Lean, type Slot } from "./brands";
import { clock, did } from "./lived";
import { bank } from "./money";
import { hash, spotOf, totals, type Board, type Road, type RoadEvent } from "./rules";

export type Make = "driver" | "ball" | "putter" | "wedges";
export interface Product { k: Make; n: string; l: Lean; /** the season it came out */ s: number; sold: number; }
/** A pro won with something you made. */
export interface News { at: number; who: string; ev: string; k: Make; n: string; top: [string, number, string][]; you: [string, number]; orders: number; }
export interface Co { name: string; logo: number; color: number; /** the season you opened */ s: number; /** everything you ever made, newest last */ line: Product[]; sold: number; paid: number; spent: number; /** events in business */ n: number; yr: { s: number; sold: number; paid: number }; /** the last event: when, how many sold, and what you were paid */ wk?: [number, number, number]; /** Tour players using your gear */ pros: string[]; news?: News; /** the last news you read */ saw?: number; }
export const OPEN = 500e3, COLORS: [string, string][] = [["Orange", "#e8591c"], ["Pine", "#2f7a4f"], ["Blue", "#2f6fd6"], ["Red", "#cf2338"], ["Gold", "#e7b62c"], ["Silver", "#c9d0d6"]];
/** What you can make: the word for one, what a design costs, how many sell at an event in its first season, and what you keep on each. */
export const MAKES: Record<Make, { one: string; many: string; cost: number; week: number; keep: number; names: string[] }> = {
  driver: { one: "driver", many: "drivers", cost: 380e3, week: 1500, keep: 55, names: ["Sugarbush", "Nor'easter", "Long Winter", "Kancamagus", "Big Woods", "Frost Heave"] },
  ball: { one: "ball", many: "dozen balls", cost: 260e3, week: 3000, keep: 14, names: ["Snowline", "Black Fly", "First Frost", "Whitecap", "Loon", "Skipping Stone"] },
  putter: { one: "putter", many: "putters", cost: 240e3, week: 900, keep: 48, names: ["Stone Wall", "Covered Bridge", "Back Porch", "Woodstove", "Town Meeting", "Plumb Bob"] },
  wedges: { one: "wedge", many: "wedges", cost: 180e3, week: 1100, keep: 24, names: ["Mud Boot", "Ditch Digger", "Woodchuck", "Ice Auger", "Culvert", "Snow Shovel"] },
};
export const MAKE = Object.keys(MAKES) as Make[];
export const co = (r: Road): Co | null => r.co ?? null;
/** Somebody bought it from you. */
export const gone = (r: Road): boolean => did(r, "co-buyout") === 0;
export const canOpen = (r: Road): boolean => !r.co && totals(r).tour > 0 && spotOf(r).season > 0 && bank(r) >= OPEN;
/** What you make right now: the newest of each kind. */
export const current = (c: Co): Product[] => MAKE.map((k) => [...c.line].reverse().find((p) => p.k === k)).filter((p): p is Product => !!p);
/** One new design a season. */
export const canDesign = (r: Road): boolean => !!r.co && !gone(r) && !r.co.line.some((p) => p.s >= spotOf(r).season);
export const designCost = (r: Road, k: Make): number => r.co!.line.length ? MAKES[k].cost : 0;
/** What people are buying this season. It moves around every year. */
export const wants = (r: Road): Lean => (["L", "C", "E"] as const)[hash(`${r.seed}:wants:${spotOf(r).season}`) % 3];
/** 0 to 100: how much golfers trust the name. It starts at 75, and what you do in your scenes moves it. */
export function trust(r: Road): number { const k = did(r, "co-crack"), a = did(r, "co-kids"), b = did(r, "co-copy"), c = did(r, "co-cole"), d = did(r, "co-dad"); return Math.max(20, Math.min(100, 75 + (k === 0 ? 10 : k === 1 ? -35 : k === 2 ? -8 : 0) + (a === 0 ? 8 : 0) + (b === 1 ? 4 : 0) + (c === 0 ? 3 : 0) + (d === 0 ? 4 : 0))); }
const word = (s: unknown, n: number): string => (typeof s === "string" ? s : "").replace(/[^\p{L}\p{N} '&.\-]/gu, "").replace(/\s+/g, " ").trim().slice(0, n);
export const NAME = 18, MODEL = 14;
export const openCo = (r: Road, name: string, logo: number, color: number): Road => canOpen(r) && word(name, NAME) ? { ...r, co: { name: word(name, NAME), logo, color, s: spotOf(r).season, line: [], sold: 0, paid: 0, spent: OPEN, n: 0, yr: { s: spotOf(r).season, sold: 0, paid: 0 }, pros: [] } } : r;
/** The gear in your bag that a product turns into. A putter plays the same however you build it. */
export const gearId = (p: Pick<Product, "k" | "l">): string => `own-${p.k === "putter" ? "C" : p.l}.${p.k}`;
export function launch(r: Road, k: Make, n: string, l: Lean): Road {
  const c = r.co; if (!c || !canDesign(r) || !word(n, MODEL) || bank(r) < designCost(r, k)) return r; const p: Product = { k, n: word(n, MODEL), l, s: spotOf(r).season, sold: 0 }, id = gearId(p), was = r.gear[k as Slot];
  return { ...r, co: { ...c, line: [...c.line, p], spent: c.spent + designCost(r, k) }, owned: [...r.owned.filter((x) => !(x.startsWith("own-") && x.endsWith("." + k))), id], ...(was?.startsWith("own-") ? { gear: { ...r.gear, [k]: id } } : {}) };
}
/** After a Pro Tour event: what sold, who switched, and whether somebody won with your gear. */
export function sell(r: Road, ev: RoadEvent, b: Board): Co | undefined {
  const c = r.co; if (!c || ev.stage !== "tour" || ev.id === "cup" || gone(r) || !c.line.length) return c; const s = spotOf(r).season, at = clock(r), rnd = (k: string) => (hash(`${r.seed}:co:${k}:${at}`) % 1000) / 1000, tr = trust(r), names = b.rows.filter((x) => !x.you).map((x) => x.name), now = current(c), first = b.rows[0], hit = !first.you && c.pros.includes(first.name), best = [...now].sort((x, y) => y.s - x.s)[0], want = wants(r);
  const buzz = (1 + Math.min(20, totals(r).tour) * .05) * (1 + c.pros.length * .035) * (tr / 75) * (b.you.place === 1 ? 1.8 : b.you.place <= 10 ? 1.2 : 1) * (hit ? 1.5 : 1); let units = 0, money = 0;
  const line = c.line.map((p) => { if (!now.includes(p)) return p; const m = MAKES[p.k], age = [1, .62, .42, .3][s - p.s] ?? .2, n = Math.round(m.week * buzz * age * (p.l === want ? 1.25 : p.l === "E" ? 1 : .85) * (.8 + rnd("n" + p.k) * .4)); units += n; money += n * m.keep; return { ...p, sold: p.sold + n }; });
  // the Tour notices: players switch to you one at a time, and leave when they stop trusting you
  let pros = c.pros.filter((n) => names.includes(n)); const room = Math.min(24, 3 + c.line.length * 3);
  if (tr >= 55 && pros.length < room && rnd("join") < .3 + now.length * .06) { const free = names.filter((n) => !pros.includes(n) && n !== b.mate.name); if (free.length) pros = [...pros, free[hash(`${r.seed}:pro:${at}`) % free.length]]; } else if (tr < 55 && pros.length && rnd("quit") < .4) pros = pros.slice(1);
  if (did(r, "co-cole") === 0 && !pros.includes(b.mate.name) && names.includes(b.mate.name)) pros = [...pros, b.mate.name];
  const short = (n: string) => n.split(" ").slice(-1)[0], news: News | undefined = hit && at - (c.news?.at ?? -99) >= 6 ? { at, who: first.name, ev: ev.id, k: best.k, n: best.n, top: b.rows.filter((x) => !x.you).slice(0, 3).map((x) => [short(x.name), x.toPar, (x.tied ? "T" : "") + x.place]), you: [(b.you.tied ? "T" : "") + b.you.place, b.you.toPar], orders: units } : c.news;
  return { ...c, line, sold: c.sold + units, paid: c.paid + money, n: c.n + 1, pros, wk: [at, units, money], yr: c.yr.s === s ? { s, sold: c.yr.sold + units, paid: c.yr.paid + money } : { s, sold: units, paid: money }, ...(news ? { news } : {}) };
}
export const newsNow = (r: Road): News | null => { const n = r.co?.news; return n && n.at > (r.co!.saw ?? -1) ? n : null; };
/** Puts your name and logo on the gear, wherever a brand's logo shows. */
export function wearName(c: Co | undefined): void { own.name = c?.name ?? "Your company"; own.logo = c?.logo ?? 0; own.color = COLORS[c?.color ?? 0][1]; own.models = {}; if (c) for (const p of current(c)) own.models[p.k] = p.n; }

// ---------- never trust stored data ----------
const num = (n: unknown, top: number): number => Number.isFinite(n) ? Math.max(0, Math.min(top, Math.round(n as number))) : 0, int = (n: unknown, top: number): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= top;
export function cleanCo(x: unknown, top: number): Co | undefined {
  const c = x as Co; if (!c || typeof c !== "object" || !word(c.name, NAME) || !int(c.logo, 5) || !int(c.color, COLORS.length - 1) || !int(c.s, 1e5) || !Array.isArray(c.line)) return undefined;
  const line: Product[] = []; for (const p of c.line.slice(-60)) if (p && MAKE.includes(p.k) && word(p.n, MODEL) && (["L", "C", "E"] as const).includes(p.l) && int(p.s, 1e5) && !line.some((y) => y.s === p.s)) line.push({ k: p.k, n: word(p.n, MODEL), l: p.l, s: p.s, sold: num(p.sold, 1e9) });
  const names = (a: unknown, n: number): string[] => Array.isArray(a) ? [...new Set(a.filter((s): s is string => typeof s === "string" && s.length > 1 && s.length < 31))].slice(0, n) : [], n = c.news, pair = (v: unknown): boolean => Array.isArray(v) && typeof v[0] === "string" && v[0].length < 31 && Number.isInteger(v[1]) && Math.abs(v[1]) < 200;
  const news: News | undefined = n && typeof n === "object" && int(n.at, top) && typeof n.who === "string" && n.who.length < 31 && typeof n.ev === "string" && n.ev.length < 8 && MAKE.includes(n.k) && word(n.n, MODEL) && Array.isArray(n.top) && n.top.every((t) => pair(t) && typeof t[2] === "string" && t[2].length < 5) && pair(n.you) ? { at: n.at, who: n.who, ev: n.ev, k: n.k, n: word(n.n, MODEL), top: n.top.slice(0, 3).map((t) => [t[0], t[1], t[2]]), you: [n.you[0].slice(0, 4), n.you[1]], orders: num(n.orders, 1e7) } : undefined;
  return { name: word(c.name, NAME), logo: c.logo, color: c.color, s: c.s, line, sold: num(c.sold, 1e10), paid: num(c.paid, 1e12), spent: num(c.spent, 1e12), n: num(c.n, 1e5), yr: { s: num(c.yr?.s, 1e5), sold: num(c.yr?.sold, 1e9), paid: num(c.yr?.paid, 1e11) }, pros: names(c.pros, 25), ...(Array.isArray(c.wk) && int(c.wk[0], top) ? { wk: [c.wk[0], num(c.wk[1], 1e7), num(c.wk[2], 1e10)] as [number, number, number] } : {}), ...(news ? { news } : {}), ...(int(c.saw, top) ? { saw: c.saw } : {}) };
}
