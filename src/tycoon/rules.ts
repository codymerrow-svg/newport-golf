// Newport Tycoon: how the business works. Pure math, one week at a time, and every roll comes from the seed, so a game can be replayed.
// Real-world numbers (prices, busy days, months, costs) come from the tee sheet simulator.
import { mulberry } from "../engine/engine";
import { EVENTS, happening, type Effect } from "./events";
import { around, CLUBS, fight, FROM, PLANS, plot, pullOf, rivals0, share, type Plan, type Rival } from "./rivals";
import { fits, PLOTS, thing, THINGS, type Does } from "./things";

export const KEY = "newport-tycoon-v1", YEAR = 52, CASH = 400000, CREWS = 2;
/** Where the year's money came from and went. */
export const IN = { fees: "Tee times", carts: "Carts", food: "Food and drinks", members: "Memberships", extra: "Everything you built", luck: "Good luck" }, OUT = { staff: "Staff", grass: "Looking after the course", bills: "Power, insurance, taxes", keep: "Running your buildings", stock: "Buying the food", trouble: "Bad luck", bank: "Paying the bank" };
export type InKey = keyof typeof IN; export type OutKey = keyof typeof OUT;
export interface Log { in: Record<InKey, number>; out: Record<OutKey, number>; built: number; rounds: number; lost: number; }
export interface Year { left: number; rounds: number; rate: number; built: number; }
/** What one week looked like. `full` is how full the tee sheet was, `lost` the golfers who couldn't get on. */
export interface Week { sky: number; rounds: number; money: number; full: number; lost: number; joy: number; short: [number, number, number]; steep: [number, number]; }
export interface Club { v: 1; seed: number; week: number; cash: number; /** 0 to 100, shown as stars. */ rep: number; /** Course condition, 0 to 100. */ turf: number; members: number;
  fee: [number, number]; dues: number; staff: [number, number, number]; care: number; built: Record<string, { p: string; at: number }>; jobs: { id: string; p: string; left: number }[];
  mods: { t: "draw" | "joy"; n: number; left: number }[]; ask?: string; /** Last answer, until it's been read. */ quiet: number; seen: string[]; log: Log; years: Year[]; stars: Record<string, number>; loan: number; champ?: number; over?: boolean; last?: Week; /** The other courses around here. */ rivals: Rival[]; }

export const blank = (): Log => ({ in: { fees: 0, carts: 0, food: 0, members: 0, extra: 0, luck: 0 }, out: { staff: 0, grass: 0, bills: 0, keep: 0, stock: 0, trouble: 0, bank: 0 }, built: 0, rounds: 0, lost: 0 });
export const fresh = (seed: number): Club => ({ v: 1, seed: seed >>> 0, week: 0, cash: CASH, rep: 38, turf: 40, members: 96, fee: [36, 59], dues: 1200, staff: [4, 3, 2], care: 1, built: {}, jobs: [], mods: [], quiet: 3, seen: [], log: blank(), years: [], stars: {}, loan: 0, rivals: rivals0() });
export const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
/** Money left over this year: in minus out, before anything you built. */
export const left = (g: Log) => sum(g.in) - sum(g.out);
export const rate = (c: Pick<Club, "rep">) => Math.round((1 + c.rep / 25) * 10) / 10;
export const year = (c: Pick<Club, "week">) => Math.floor(c.week / YEAR) + 1, wk = (c: Pick<Club, "week">) => c.week % YEAR;

// ---------- the calendar: a year runs April to March, so winter comes last ----------
export const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = [30, 31, 30, 31, 31, 30, 31, 30, 31, 31, 28, 31];
/** The month of a week of the year, 1 for January. */
export function month(w: number): number { let d = (w % YEAR) * 7 + 3; for (let i = 0; i < 12; i++) { if (d < DAYS[i]) return (i + 3) % 12 + 1; d -= DAYS[i]; } return 3; }
// How busy each week of the year is, smoothed from the tee sheet's months
const BUSY = [0, .15, .35, .45, .6, .72, .8, .86, .9, .94, .97, 1, 1, 1, 1, 1, 1, .99, .98, .97, .95, .92, .88, .86, .84, .8, .72, .66, .58, .46, .32, .2, .1];
export const busyness = (w: number) => BUSY[w % YEAR] ?? 0, open = (w: number) => busyness(w) > 0;
export const look = (w: number) => { const k = w % YEAR; return k < 5 ? "spring" : k < 25 ? "summer" : k < 33 ? "fall" : k < 50 ? "winter" : "spring"; };
export const SKY: [string, number][] = [["Sunny", 1.08], ["Fair", .92], ["Hot", .82], ["Showers", .58], ["Rain", .3], ["Snow", 0], ["Cold", 0]];
const ODDS: Record<number, number[]> = { 4: [.22, .36, 0, .26, .16], 5: [.3, .34, .02, .22, .12], 6: [.4, .3, .08, .15, .07], 7: [.42, .24, .18, .11, .05], 8: [.42, .25, .17, .11, .05], 9: [.44, .32, .03, .14, .07], 10: [.38, .34, 0, .18, .1], 11: [.2, .4, 0, .22, .18] };

// ---------- what you've built, added up ----------
export const has = (c: Club, id: string) => !!c.built[id];
export function does(c: Club): Required<Does> { const t: Required<Does> = { food: 0, spend: 0, side: 0, winter: 0, draw: 0, worth: 0, turf: 0, joy: 0, join: 0, wet: 0 }; for (const id in c.built) { const d = thing(id)!.does; for (const k in d) t[k as keyof Does] += d[k as keyof Does]!; } return t; }
const mod = (c: Club, t: "draw" | "joy") => c.mods.reduce((a, m) => a + (m.t === t ? m.n : 0), 0), dig = (c: Club) => c.jobs.reduce((a, j) => a + (thing(j.id)?.dig ?? 0), 0);
/** What a round feels worth on a weekday and a weekend. Better grass, a better name and better buildings all push it up. */
export const worth = (c: Club, d = does(c)): [number, number] => { const w = 28.5 + c.turf * .13 + c.rep * .075 + d.worth; return [w, w * 1.58]; };
export const duesWorth = (c: Club) => 760 + c.turf * 5 + c.rep * 6 + Object.keys(c.built).length * 14;
/** How many still come at this price. Cheap brings a few more, steep chases people off fast. */
const pull = (r: number) => r <= 1 ? Math.exp(.5 * (1 - r)) : Math.exp(-2.4 * (r - 1) - 1.2 * (r - 1) ** 2);
export const priceWord = (r: number) => r < .72 ? "A steal" : r < .9 ? "A good deal" : r < 1.06 ? "Fair" : r < 1.22 ? "A bit steep" : r < 1.5 ? "Too much" : "A joke";
export const CARE: [string, number, number, string][] = [["Bare bones", 700, 0, "Mow it and hope."], ["Basic", 1700, 9, "Mowed, watered, fine."], ["Good", 3300, 19, "Fertilizer, hand work, clean edges."], ["Tournament", 6200, 28, "Every blade gets a name."]];
export const WAGE: [number, number, number] = [880, 640, 600], STAFF = ["Greenkeepers", "Pro shop", "Kitchen"], CREW_MAX = [10, 8, 9];
/** Where the course's condition is heading with this crew, this care and what's been built. */
export const turfGoal = (c: Club, d = does(c)) => Math.max(5, Math.min(100, 11 + 31 * (1 - Math.exp(-c.staff[0] * (has(c, "shed") ? 1.15 : 1) / 4)) + CARE[c.care][2] + d.turf - (has(c, "water") ? 0 : 2)));
/** A big resort costs more to run every year, and people expect more from a famous one. Nothing until year 4, all of it by year 7. */
export const LATE = 156, later = (c: Pick<Club, "week">) => lim((c.week - LATE) / 156, 0, 1.2);
export const worthAll = (c: Club) => Object.keys(c.built).reduce((a, id) => a + thing(id)!.cost, 0) / 1e6;
/** How much more wages and upkeep cost than they used to: 1 is the same. */
export const grown = (c: Club) => 1 + later(c) * (.045 * Math.min(8, worthAll(c)) + .2 * Math.max(0, c.rep - 60) / 40);
const cap = 205; // golfers a day before the tee sheet is full

/** One week of business, without the surprises. Used by the real thing and to look ahead. */
export function trade(c: Club, sky: number): { g: Log; w: Week } {
  const d = does(c), k = wk(c), b = busyness(k), g = blank(), cold = b === 0, fame = .79 + c.rep / 180, W = worth(c, d), steep: [number, number] = [c.fee[0] / W[0], c.fee[1] / W[1]];
  let sun = SKY[sky][1]; sun += Math.max(0, 1 - sun) * d.wet * 2; const crowd = b * sun * (1 + d.draw) * Math.max(.1, 1 + mod(c, "draw") - dig(c)) * fight(c, steep[1]);
  // golfers: members play free, everyone else pays; only so many fit in a day
  const own = c.members * 2 * b * Math.sqrt(sun), per = [5, 2], base = [84, 139], want = base.map((n, i) => n * crowd * fame * pull(steep[i])), day = want.map((n, i) => n + own * (i ? .35 : .65) / per[i]), on = day.map((n) => Math.min(cap, n)), rounds0 = on[0] * 5 + on[1] * 2, lost = Math.max(0, day[0] * 5 + day[1] * 2 - rounds0);
  // enough people to run it? short-handed means lines, cold food and lost golfers
  const need = [0, rounds0 / 235, rounds0 * (7 + d.food) * .58 / 2500 + (has(c, "patio") ? .6 : 0)], shop = b ? Math.max(0, 1 - c.staff[1] / Math.max(.5, need[1])) : 0, cook = b ? Math.max(0, 1 - c.staff[2] / Math.max(.3, need[2])) : 0, kept = 1 - shop * .28, rounds = rounds0 * kept, pay = [0, 1].map((i) => Math.max(0, on[i] - own * (i ? .35 : .65) / per[i]) * per[i] * kept);
  g.in.fees = (pay[0] * c.fee[0] + pay[1] * c.fee[1]) * .86; g.in.carts = rounds * (8.6 + d.spend); g.in.food = rounds * (7 + d.food) * (1 - cook); g.in.members = c.members * c.dues / YEAR;
  const warm = Math.max(0, Math.min(1, b * 1.1)), known = .45 + c.rep / 110; g.in.extra = (d.side * warm * (.6 + .4 * sun) + d.winter * (cold ? 1 : Math.max(0, .4 - b))) * known;
  const wages = c.staff.map((n, i) => n * WAGE[i]), busyWinter = has(c, "simbarn") || has(c, "lodge"); const taxes = Object.keys(c.built).reduce((a, id) => a + thing(id)!.cost, 0) * .08 / YEAR, grow = (1 + .025 * (year(c) - 1)), more = grown(c); g.out.staff = grow * more * (cold ? wages[0] * .26 + (wages[1] + wages[2]) * (busyWinter ? .42 : .24) : sum(wages as unknown as Record<string, number>));
  g.out.grass = CARE[c.care][1] * (cold ? .12 : 1) * more; g.out.bills = ((cold ? 4300 : 9300) + rounds * 4.4 + taxes) * grow * (1 + (more - 1) * .5); g.out.keep = Object.keys(c.built).reduce((a, id) => a + Math.max(0, thing(id)!.keep), 0) * (cold ? .6 : 1) * more; g.out.grass = Math.max(0, g.out.grass + Object.keys(c.built).reduce((a, id) => a + Math.min(0, thing(id)!.keep), 0) * (cold ? 0 : 1)); /* less to mow */ g.out.stock = g.in.food * .4; g.out.bank = Math.min(c.loan, 1800);
  g.rounds = rounds; g.lost = lost + rounds0 - rounds;
  // how happy people leave
  const full = (on[0] * 5 + on[1] * 2) / (cap * 7), price = (steep[0] * pay[0] + steep[1] * pay[1]) / Math.max(1, pay[0] + pay[1]) || 1, joy = Math.max(0, Math.min(100, 21 + c.turf * .5 + d.joy + Math.min(8, d.worth * .8) + Math.max(-34, Math.min(9, (1.04 - price) * (price > 1.04 ? 62 : 26))) - shop * 42 - cook * 26 - Math.max(0, full - .8) * 34 - later(c) * Math.max(0, c.rep - 72) * .35 + mod(c, "joy")));
  return { g, w: { sky, rounds: Math.round(rounds), money: Math.round(left(g)), full, lost: Math.round(g.lost), joy, short: [c.turf < 45 && c.staff[0] < 4 ? .5 : 0, shop, cook], steep } };
}
export const roll = (c: Club, salt: number) => mulberry((c.seed + c.week * 7919 + salt * 104729) >>> 0);
/** The week's weather. Winter is cold or snowy. */
export function skyOf(c: Club): number { const r = roll(c, 1)(), o = ODDS[month(wk(c))]; if (!open(wk(c)) || !o) return r < .45 ? 5 : 6; let t = 0; for (let i = 0; i < 5; i++) if (r < (t += o[i])) return i; return 1; }
const add = (a: Log, b: Log): Log => ({ in: Object.fromEntries(Object.entries(a.in).map(([k, v]) => [k, v + b.in[k as InKey]])) as Log["in"], out: Object.fromEntries(Object.entries(a.out).map(([k, v]) => [k, v + b.out[k as OutKey]])) as Log["out"], built: a.built + b.built, rounds: a.rounds + b.rounds, lost: a.lost + b.lost });
const lim = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/** Runs one week and moves the calendar on. Waits if there's a question on the table. */
export function tick(c0: Club): Club {
  if (c0.ask || c0.over) return c0; const c: Club = { ...c0 }, sky = skyOf(c), { g, w } = trade(c, sky), d = does(c), k = wk(c), golf = open(k);
  c.cash += left(g); c.log = add(c.log, g); c.last = w; c.loan = Math.max(0, c.loan - g.out.bank);
  const dry = sky === 2 && !has(c, "water") ? 1.3 : 0, goal = turfGoal(c, d); c.turf = lim(c.turf + (goal - c.turf) * (golf ? .075 : .012) - dry - (golf ? Math.max(0, w.full - .75) : 0), 0, 100);
  if (golf) c.rep = lim(c.rep + (w.joy - c.rep) * (w.joy > c.rep ? .028 : .042), 0, 100); else c.rep = lim(c.rep - .05 + (d.winter > 5000 ? .07 : 0), 0, 100);
  const join = Math.max(10, 84 * (.55 + c.rep / 84) * Math.exp(-1.7 * (c.dues / duesWorth(c) - 1)) + d.join); c.members = lim(c.members + (Math.min(230, join) - c.members) * .035, 0, 260);
  c.mods = c.mods.map((m) => ({ ...m, left: m.left - 1 })).filter((m) => m.left > 0);
  if (c.week >= FROM && c.week % 4 === 0) c.rivals = plot(c, w.steep[1], roll(c, 20));
  const done = c.jobs.filter((j) => j.left <= 1); c.jobs = c.jobs.filter((j) => j.left > 1).map((j) => ({ ...j, left: j.left - 1 })); if (done.length) c.built = { ...c.built, ...Object.fromEntries(done.map((j) => [j.id, { p: j.p, at: c.week + 1 }])) };
  if (c.champ === c.week) { if (c.turf >= 66) { c.cash += 90000; c.log = { ...c.log, in: { ...c.log.in, luck: c.log.in.luck + 90000 } }; c.rep = lim(c.rep + 5, 0, 100); c.stars = { ...c.stars, champ: c.stars.champ ?? year(c) }; } else c.rep = lim(c.rep - 6, 0, 100); }
  c.week++; if (wk(c) === 0) { const yr = c.week / YEAR, l = left(c.log); c.years = [...c.years, { left: Math.round(l), rounds: Math.round(c.log.rounds), rate: rate(c), built: Math.round(c.log.built) }].slice(-60); c.stars = won(c, yr, true); c.log = blank(); c.seen = []; } else c.stars = won(c, year(c), false);
  if (c.champ !== undefined && c.week > c.champ + 2) delete c.champ;
  // the bank lends once (and goes easy through the first winter), then it sells your buildings one at a time, then it's over
  if (c.cash < -60000) { if (!lends(c) && !sellable(c)) c.over = true; else c.ask = "bank"; return c; }
  c.quiet++; const r = roll(c, 2), can = EVENTS.filter((e) => !c.seen.includes(e.id) && (!e.m || e.m.includes(month(wk(c)))) && (!e.has || has(c, e.has)) && (!e.not || !has(c, e.not)) && (!e.when || e.when(c)));
  if (c.quiet >= 3 && wk(c) > 1 && wk(c) < 51 && can.length && r() < .36) { const pick = can[Math.floor(r() * can.length)]; c.ask = pick.id; c.seen = [...c.seen, pick.id]; c.quiet = 0; }
  return c;
}

// ---------- goals ----------
export const GOALS: { id: string; name: string; by?: number; text: string; won?: string }[] = [
  { id: "black", name: "End a year with money left over", by: 1, text: "More in than out. Buildings don't count against you.", won: "Money left over" },
  { id: "four", name: "Reach 4 stars", by: 3, text: "Good grass, fair prices, happy golfers.", won: "Four stars" },
  { id: "champ", name: "Host a championship", by: 5, text: "Once you're ready, ask for it right here.", won: "A championship" },
  { id: "rounds", name: "24,000 rounds in one year", text: "That's a full parking lot all summer.", won: "24,000 rounds in a year" },
  { id: "resort", name: "Build everything", text: "Everything on the list, lodge included. The big projects don't count.", won: "You built it all" },
  { id: "great", name: "Reach 4.6 stars", text: "People drive up from three states away.", won: "4.6 stars" },
  { id: "big", name: "Finish a big project", by: 7, text: "Save up. They're at the top of the Build list.", won: "A big project, done" },
  { id: "busy", name: "Win the golfers around here", by: 7, text: "End a year with almost half the golfers, year 4 or later.", won: "The busiest course around" },
  { id: "three", name: "Finish three big projects", by: 10, text: "One at a time. Keep enough for winter.", won: "Three big projects" },
  { id: "ten", name: "Have a great year 10", by: 10, text: "4.5 stars and $700,000 left over, in year 10 or any year after.", won: "A great year 10" },
];
function won(c: Club, yr: number, end: boolean): Record<string, number> { const s = { ...c.stars }, get = (id: string, ok: boolean) => { if (ok && !s[id]) s[id] = yr; }; if (end) { const y = c.years[c.years.length - 1]; get("black", y.left > 0); get("busy", yr >= 4 && share(c, c.fee[1] / worth(c)[1]) >= .45); get("ten", yr >= 10 && y.left >= 700000 && y.rate >= 4.5); } const big = THINGS.filter((t) => t.big && has(c, t.id)).length; get("big", big > 0); get("three", big > 2); get("rounds", c.log.rounds >= 24000); get("four", rate(c) >= 4); get("great", rate(c) >= 4.6); get("resort", THINGS.every((t) => t.big || has(c, t.id))); return s; }
export const onTime = (c: Club, id: string) => { const g = GOALS.find((x) => x.id === id); return !!c.stars[id] && (!g?.by || c.stars[id] <= g.by); };
export const CHAMP_NEEDS = ["range", "patio", "sand", "carts"];
/** What's missing before you can ask for the championship. Empty means you can. */
export function champGaps(c: Club): string[] { return [...(rate(c) < 4 ? ["4 stars"] : []), ...(c.turf < 72 ? ["the course in great shape"] : []), ...CHAMP_NEEDS.filter((i) => !has(c, i)).map((i) => thing(i)!.name.toLowerCase())]; }
/** It's played in late August, at least ten weeks from when you ask. */
export function askChamp(c: Club): Club { if (champGaps(c).length || c.champ !== undefined || c.stars.champ) return c; let w = Math.floor(c.week / YEAR) * YEAR + 20; while (w < c.week + 10) w += YEAR; return { ...c, champ: w }; }

// ---------- what you can do ----------
export const building = (c: Club, id: string) => c.jobs.some((j) => j.id === id);
export const taken = (c: Club, p: string) => Object.entries(c.built).find(([id, b]) => b.p === p && !["sand", "grass"].includes(id))?.[0] ?? c.jobs.find((j) => j.p === p && !["sand", "grass"].includes(j.id))?.id;
/** Why this can't be built now, or an empty string. */
export function block(c: Club, id: string): string { const t = thing(id); return !t ? "No such thing" : has(c, id) ? "Built" : building(c, id) ? "Going up now" : t.big && year(c) < 4 ? "From year 4" : t.needs && !has(c, t.needs) ? `Needs the ${thing(t.needs)!.name.replace(/^The /, "").toLowerCase()} first` : t.stars && rate(c) < t.stars ? `Needs ${t.stars} stars` : c.jobs.length >= CREWS ? "Both crews are busy" : c.cash < t.cost ? "Not enough money" : ""; }
export const spotsFor = (c: Club, id: string) => PLOTS.filter((p) => fits(p).includes(id) && (["sand", "grass"].includes(id) || !taken(c, p.id)));
export function build(c: Club, id: string, p: string): Club { const t = thing(id); if (!t || block(c, id) || !spotsFor(c, id).some((q) => q.id === p)) return c; return { ...c, cash: c.cash - t.cost, log: { ...c.log, built: c.log.built + t.cost }, jobs: [...c.jobs, { id, p, left: t.weeks }] }; }
export const setFee = (c: Club, i: 0 | 1, n: number): Club => ({ ...c, fee: c.fee.map((f, j) => j === i ? lim(Math.round(n), 10, 200) : f) as [number, number] });
export const setDues = (c: Club, n: number): Club => ({ ...c, dues: lim(Math.round(n / 50) * 50, 300, 5000) });
export const setStaff = (c: Club, i: number, n: number): Club => ({ ...c, staff: c.staff.map((s, j) => j === i ? lim(Math.round(n), i ? 0 : 1, CREW_MAX[i]) : s) as [number, number, number] });
export const setCare = (c: Club, n: number): Club => ({ ...c, care: lim(Math.round(n), 0, 3) });
/** What it takes to get from now to spring, if the cold months go as usual. Zero in spring and early summer, when money is still coming in. */
export function winterNeed(c: Club): number { let need = 0, low = 0; for (let w = c.week; w % YEAR !== 0 || w === c.week; w++) { need += left(trade({ ...c, week: w, mods: [], jobs: [] }, open(w) ? 1 : 6).g) * (open(w) ? .85 : 1); low = Math.min(low, need); if (w > c.week + 60) break; } return Math.round(-low / 1000) * 1000; }

function apply(c: Club, e: Effect): Club { const q: Club = { ...c, mods: [...c.mods] }; if (e.cash) { q.cash += e.cash; q.log = { ...c.log, in: { ...c.log.in }, out: { ...c.log.out } }; if (e.cash > 0) q.log.in.luck += e.cash; else q.log.out.trouble -= e.cash; } q.rep = lim(q.rep + (e.rep ?? 0), 0, 100); q.turf = lim(q.turf + (e.turf ?? 0), 0, 100); q.members = lim(q.members + (e.members ?? 0), 0, 260); if (e.draw) q.mods.push({ t: "draw", n: e.draw[0], left: e.draw[1] }); if (e.joy) q.mods.push({ t: "joy", n: e.joy[0], left: e.joy[1] }); return q; }
/** Answers the question on the table. Gives back the club and how it went. */
export function answer(c: Club, i: number): [Club, Effect | null] { if (!c.ask) return [c, null]; const q: Club = { ...c }; delete q.ask;
  if (c.ask === "bank") { q.stars = { ...q.stars, bank: year(c) }; const s = sellable(c); if ((i === 1 || !lends(c)) && s) { const t = thing(s)!, get = Math.round(t.cost * .6); q.built = { ...q.built }; delete q.built[s]; q.cash += get; if (q.cash < 30000 && lends(c)) { const more = 110000 - Math.min(0, q.cash); q.cash += more; q.loan += Math.round(more * 1.1); } return [q, { then: `The ${t.name.toLowerCase()} is gone. It hurt. You're still open.` }]; } const more = 110000 - Math.min(0, q.cash); q.cash += more; q.loan += Math.round(more * 1.15); return [q, { then: "You sign in four places. The pen is on a chain. Don't expect a second pen." }]; }
  const h = happening(c.ask), a = h?.picks[i] ?? h?.picks[0]; if (!h || !a) return [q, null]; const e = a.or && roll(c, 3 + i)() < a.or[0] ? a.or[1] : a.do; return [apply(q, e), e]; }
/** Will the bank still lend? */
export const lends = (c: Club) => !c.stars.bank || c.week <= YEAR + 8;
/** The building that brings the most if you have to sell one. */
export const sellable = (c: Club) => Object.keys(c.built).filter((id) => PLOTS.find((p) => p.id === c.built[id].p)?.r && id !== "shop").sort((a, b) => thing(b)!.cost - thing(a)!.cost)[0];

// ---------- what golfers say ----------
export interface Voice { good: boolean; say: string; fix: string; }
/** The loudest things golfers are saying, complaints first, and what would fix each. */
export function voices(c: Club): Voice[] {
  const w = c.last, W = worth(c), v: [number, Voice][] = [], bad = (n: number, say: string, fix: string) => { if (n > 0) v.push([n, { good: false, say, fix }]); }, good = (n: number, say: string) => { if (n > 0) v.push([n * .6, { good: true, say, fix: "" }]); }, s = [c.fee[0] / W[0], c.fee[1] / W[1]], r = roll({ ...c, week: Math.floor(c.week / 4) }, 9), one = (...a: string[]) => a[Math.floor(r() * a.length)];
  bad((s[1] - 1.06) * 4, one("For that money on a Saturday I expect a towel and an apology.", "Saturday costs more than my shoes."), "Lower the weekend price"); bad((s[0] - 1.06) * 4, one("I love golf. I don't love it that much on a Tuesday.", "My wallet topped it on the first tee."), "Lower the weekday price"); bad((c.dues / duesWorth(c) - 1.1) * 3, "I did the math on my membership. I shouldn't have.", "Lower the membership price");
  bad((46 - c.turf) / 22, one("I had a good lie once. It was in the parking lot.", "The fairways have a bald spot, and so do I, but I didn't charge anyone for it."), c.staff[0] < 5 ? "Hire a greenkeeper" : "Spend more on the course"); bad((w?.short[1] ?? 0) * 3, one("I waited so long to check in that my glove dried out.", "Nobody at the desk. I checked myself in and gave me a discount."), "Hire for the pro shop"); bad((w?.short[2] ?? 0) * 3, one("I ordered a hot dog on the 9th. It found me on the 16th.", "The kitchen ran out of buns, then hot dogs, then hope."), "Hire for the kitchen");
  bad(((w?.full ?? 0) - .8) * 6, "We waited on every tee. I know that other group's whole life story.", "Raise the price on busy days"); bad(has(c, "carts") ? 0 : .34, "My cart went slower uphill than I walk. Downhill was worse.", "Buy new carts"); bad(has(c, "sand") ? 0 : .3, "I've been in gravel driveways softer than that bunker.", "Redo the bunkers"); bad(!has(c, "patio") && c.week > 8 ? .32 : 0, "Great round. Then we drove to another town for dinner.", "Open a restaurant"); bad(!has(c, "water") && [7, 8].includes(month(wk(c))) ? .5 : 0, "My drive rolled 60 yards. It's not me, it's concrete.", "Put in irrigation"); bad(!has(c, "shop") ? .28 : 0, "The clubhouse has the same carpet as my grandmother. Hers is newer.", "Fix up the clubhouse");
  good((c.turf - 62) / 30, one("I'd play those greens every day if my back let me.", "The fairways are nicer than my living room.")); good((1 - s[1]) * 2, "For what you get, it's the best deal in the state. Don't print that."); good(has(c, "patio") ? .7 : 0, "Chowder, sunset, somebody else three-putting. Perfect night."); good(has(c, "cabins") ? .5 : 0, "We came for a night and stayed for three. My boss thinks I'm sick."); good(has(c, "bridge") ? .4 : 0, "I took eleven pictures of the bridge and lost one ball off it."); good(has(c, "tees") ? .35 : 0, "First time I ever reached a green in two. I called my mother."); good(has(c, "putt") ? .3 : 0, "My six-year-old beat me on the putting course. She won't stop bringing it up."); good(.12, one("Nice people. They laughed at my swing, but nicely.", "I shot 104 and I'd do it again tomorrow."));
  if (c.week >= LATE) { const t = [...around(c)].sort((a, b) => pullOf(c, b, s[1]) - pullOf(c, a, s[1]))[0], n = t && CLUBS.find((q) => q.id === t.id)!.name; if (t) bad(t.fee < c.fee[1] * .85 ? (pullOf(c, t, s[1]) - .5) * .9 : 0, `${n} is $${c.fee[1] - t.fee} cheaper on a Saturday, and they wave.`, "Lower the weekend price, or be worth it"); bad(later(c) * (c.rep - 74) / 40 + (c.care < 3 ? .1 : -.3), "For a place this famous, I expected the grass to know my name.", "Spend more on the course"); good(has(c, "spa") ? .55 : 0, "I shot 112 and then somebody put hot rocks on me. Ten out of ten."); good(has(c, "nine") ? .5 : 0, "The short course takes an hour. I've told my wife it takes four."); good(has(c, "stadium") ? .55 : 0, "I missed a two-footer on 18 and eleven hundred people sighed. I've never felt so alive."); good(has(c, "buyout") ? .45 : 0, "I used to hate Mud Boot. Now it has a roof and everything."); }
  const pick = v.sort((a, b) => b[0] - a[0]).map((x) => x[1]), b = pick.filter((x) => !x.good).slice(0, 2), g = pick.filter((x) => x.good).slice(0, 3 - b.length); return [...b, ...g];
}

// ---------- saving ----------
const num = (x: unknown, a: number, b: number, d: number) => typeof x === "number" && Number.isFinite(x) ? lim(x, a, b) : d, obj = (x: unknown): Record<string, unknown> => x && typeof x === "object" && !Array.isArray(x) ? x as Record<string, unknown> : {}, arr = (x: unknown): unknown[] => Array.isArray(x) ? x : [], int = (x: unknown, a: number, b: number, d: number) => Math.round(num(x, a, b, d));
/** Rebuilds a saved game from scratch, keeping only what makes sense. Anything that isn't a save gives null. */
export function clean(raw: unknown): Club | null {
  const s = obj(raw); if (s.v !== 1 || typeof s.seed !== "number" || typeof s.week !== "number" || !Number.isFinite(s.seed + s.week) || s.week < 0) return null; const c = fresh(s.seed);
  c.week = int(s.week, 0, 5200, 0); c.cash = num(s.cash, -1e6, 1e9, CASH); c.rep = num(s.rep, 0, 100, 38); c.turf = num(s.turf, 0, 100, 40); c.members = num(s.members, 0, 260, 96); const f = arr(s.fee), st = arr(s.staff); c.fee = [int(f[0], 10, 200, 36), int(f[1], 10, 200, 59)]; c.dues = int(s.dues, 300, 5000, 1200); c.staff = [int(st[0], 1, CREW_MAX[0], 4), int(st[1], 0, CREW_MAX[1], 3), int(st[2], 0, CREW_MAX[2], 2)]; c.care = int(s.care, 0, 3, 1);
  const free = (id: string, p: unknown): string | null => { const q = PLOTS.find((x) => x.id === p); return q && fits(q).includes(id) && (["sand", "grass"].includes(id) || !taken(c, q.id)) ? q.id : null; };
  for (const [id, b] of Object.entries(obj(s.built))) { const t = THINGS.find((x) => x.id === id), p = t && free(id, obj(b).p); if (t && p) c.built[t.id] = { p, at: int(obj(b).at, 0, c.week, 0) }; }
  for (const j of arr(s.jobs)) { const q = obj(j), t = THINGS.find((x) => x.id === q.id); if (!t || c.built[t.id] || building(c, t.id) || c.jobs.length >= CREWS) continue; const p = free(t.id, q.p); if (p) c.jobs.push({ id: t.id, p, left: int(q.left, 1, t.weeks, t.weeks) }); }
  c.mods = arr(s.mods).map(obj).filter((m) => m.t === "draw" || m.t === "joy").slice(0, 12).map((m) => ({ t: m.t as "draw" | "joy", n: num(m.n, -10, 10, 0), left: int(m.left, 1, 52, 1) })).map((m) => m.t === "draw" ? { ...m, n: lim(m.n, -1, .5) } : m);
  if (typeof s.ask === "string" && (s.ask === "bank" || happening(s.ask))) c.ask = s.ask; c.quiet = int(s.quiet, 0, 99, 0); c.seen = [...new Set(arr(s.seen).filter((x): x is string => typeof x === "string" && !!happening(x)))];
  const L = obj(s.log), i = obj(L.in), o = obj(L.out); for (const k in c.log.in) c.log.in[k as InKey] = num(i[k], 0, 1e9, 0); for (const k in c.log.out) c.log.out[k as OutKey] = num(o[k], 0, 1e9, 0); c.log.built = num(L.built, 0, 1e9, 0); c.log.rounds = num(L.rounds, 0, 1e6, 0); c.log.lost = num(L.lost, 0, 1e6, 0);
  c.years = arr(s.years).slice(-60).map(obj).map((y) => ({ left: int(y.left, -1e9, 1e9, 0), rounds: int(y.rounds, 0, 1e6, 0), rate: num(y.rate, 1, 5, 2.5), built: int(y.built, 0, 1e9, 0) })); for (const id of [...GOALS.map((g) => g.id), "bank"]) { const y = obj(s.stars)[id]; if (typeof y === "number" && Number.isFinite(y) && y >= 1) c.stars[id] = int(y, 1, 100, 1); }
  c.loan = num(s.loan, 0, 1e6, 0); if (typeof s.champ === "number" && s.champ >= c.week - 2 && s.champ < c.week + 2 * YEAR) c.champ = Math.round(s.champ); if (s.over === true) c.over = true;
  if (s.last) { const w = obj(s.last), h = arr(w.short), p = arr(w.steep); c.last = { sky: int(w.sky, 0, 6, 1), rounds: int(w.rounds, 0, 5000, 0), money: int(w.money, -1e7, 1e7, 0), full: num(w.full, 0, 1, 0), lost: int(w.lost, 0, 50000, 0), joy: num(w.joy, 0, 100, 50), short: [num(h[0], 0, 1, 0), num(h[1], 0, 1, 0), num(h[2], 0, 1, 0)], steep: [num(p[0], 0, 20, 1), num(p[1], 0, 20, 1)] }; }
  const rv = arr(s.rivals).map(obj); c.rivals = c.rivals.map((d) => { const r = rv.find((x) => x.id === d.id), k = CLUBS.find((x) => x.id === d.id)!; return r ? { id: d.id, rep: num(r.rep, 0, k.top, d.rep), fee: int(r.fee, 10, 200, d.fee), plan: typeof r.plan === "string" && Object.keys(PLANS).includes(r.plan) ? r.plan as Plan : "still", left: int(r.left, 0, 12, 1) } : d; });
  return c;
}
/** The list of courses around here, busiest first: who's winning golfers this month, in a normal week. You have no id. */
export function table(c: Club): { id?: string; name: string; rate: number; fee: number; part: number; plan: string }[] { const s = c.fee[1] / worth(c)[1], mine = share(c, s); return [{ name: "Newport", rate: rate(c), fee: c.fee[1], part: mine, plan: "That's you" }, ...around(c).map((r) => ({ id: r.id, name: CLUBS.find((k) => k.id === r.id)!.name, rate: rate(r), fee: r.fee, part: mine * pullOf(c, r, s), plan: PLANS[r.plan] }))].sort((a, b) => b.part - a.part); }
export const load = (): Club | null => { try { return clean(JSON.parse(localStorage.getItem(KEY) ?? "null")); } catch { return null; } };
export const save = (c: Club | null) => { try { if (c) localStorage.setItem(KEY, JSON.stringify(c)); else localStorage.removeItem(KEY); } catch { /* private mode: play on, nothing kept */ } };
