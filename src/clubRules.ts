// Isolated career. No profile bag, legacy XP, leaderboard or cloud writes.
import {
  DEFAULT_CLUBS,
  WEDGES,
  GOLFER0,
  newBall,
  type BallState,
  type Wind,
  type Club,
} from "./engine/engine";
import { holeCtx, autoSetup, takeShot, type Setup } from "./game";
export const skills = ["Power", "Accuracy", "Short game", "Putting"];
export const slots = ["Driver", "Irons", "Wedges", "Putter"];
export const events = [
  { name: "Gold Tee Trial", holes: [4, 5, 6], tee: 2 },
  { name: "River Bend", holes: [7, 8, 9], tee: 2 },
  { name: "Club Qualifier", holes: [1, 2, 3], tee: 1 },
  { name: "North Loop", holes: [10, 11, 12, 13, 14, 15], tee: 1 },
  { name: "Sunday Nine", holes: [10, 11, 12, 13, 14, 15, 16, 17, 18], tee: 1 },
  {
    name: "Newport Cup",
    holes: Array.from({ length: 18 }, (_, i) => i + 1),
    tee: 0,
  },
];
// Each fitting replaces one slot. The second choice trades length for control or vice versa.
export const kit = [
  ["Sugar River", "Launch 01", 0, 9, 1.05, 1],
  ["Granite Works", "Line 9", 0, -4, 0.87, 1],
  ["Granite Works", "Field CB", 1, -3, 0.88, 2],
  ["Sugar River", "Lift 7", 1, 6, 1.04, 2],
  ["Mill Brook", "Silt 56", 2, 0, 0.9, 3],
  ["Mill Brook", "Reach 52", 2, 5, 1.03, 3],
  ["Clocktower", "Brass 1", 3, 0, 0.9, 4],
  ["Clocktower", "Sunday 2", 3, 0, 0.84, 5],
] as const;
export type Run = { event: number; card: number[]; ball: BallState };
export type Career = {
  v: 1;
  ranks: number[];
  gear: number[];
  cards: number[][];
  run: Run | null;
};
export const fresh = (): Career => ({
  v: 1,
  ranks: [0, 0, 0, 0],
  gear: [-1, -1, -1, -1],
  cards: [],
  run: null,
});
export const points = (s: Career) =>
  s.cards.length * 3 - s.ranks.reduce((a, b) => a + b, 0);
export const wind: Wind = { mph: 0, v: [0, 0], tempF: 70 };
export function train(s: Career, i: number): Career {
  if (s.run || points(s) < 1 || !(s.ranks[i] < 6)) return s;
  return { ...s, ranks: s.ranks.map((n, k) => (k === i ? n + 1 : n)) };
}
export function fit(s: Career, i: number): Career {
  const item = kit[i];
  if (s.run || !item || s.cards.length < item[5]) return s;
  return {
    ...s,
    gear: s.gear.map((n, k) => (k === item[2] ? (i === n ? -1 : i) : n)),
  };
}
export const effect = (s: Career, k: number) => kit[s.gear[k]];
export function bag(s: Career): Club[] {
  return DEFAULT_CLUBS.map((c) => {
    const k =
      c.id === "P" ? 3 : WEDGES.includes(c.id) ? 2 : c.id === "D" ? 0 : 1;
    const item = k === 1 && !c.id.endsWith("i") ? undefined : effect(s, k);
    const carry =
      k === 3
        ? 0
        : Math.round(c.carry * (0.78 + 0.043 * s.ranks[0])) + (item?.[3] ?? 0);
    const spread =
      k === 3 ? 1 : (2.08 - 0.19 * s.ranks[k === 2 ? 2 : 1]) * (item?.[4] ?? 1);
    return { ...c, carry, sp: spread };
  });
}
export function context(r: Run) {
  const e = events[r.event];
  return holeCtx(e.holes[r.card.length] - 1, e.tee, 0);
}
function tee(event: number, card: number[]): Run {
  const e = events[event];
  return {
    event,
    card,
    ball: newBall(holeCtx(e.holes[card.length] - 1, e.tee, 0).tee),
  };
}
export function begin(s: Career, event: number): Career {
  if (s.run || !events[event] || event > s.cards.length) return s;
  return { ...s, run: tee(event, []) };
}
export function shot(s: Career, setup?: Setup) {
  const run = s.run!;
  const h = context(run),
    clubs = bag(s),
    ball = run.ball;
  const a = setup ?? autoSetup(h, ball, clubs, wind, "Pro");
  const isPutt = clubs[a.clubIdx].id === "P";
  const dm = (2.08 - 0.19 * s.ranks[3]) * (effect(s, 3)?.[4] ?? 1);
  const out = takeShot({
    h,
    clubs,
    ball,
    wind,
    s: a,
    shape: "Straight",
    boost: false,
    diff: "Pro",
    gimme: false,
    golfer: GOLFER0,
    awardHoleXp: false,
    meter: isPutt
      ? { power: 100, mods: { ang: 0, pm: 1, dm }, note: "Career" }
      : undefined,
  });
  const card = out.holed ? [...run.card, out.ball.strokes] : run.card;
  const complete = card.length === events[run.event].holes.length;
  const cards = s.cards.slice();
  if (complete && (!cards[run.event] || total(card) < total(cards[run.event])))
    cards[run.event] = card;
  const next: Career = {
    ...s,
    cards,
    run: complete
      ? null
      : out.holed
        ? tee(run.event, card)
        : { ...run, ball: out.ball },
  };
  return { out, next, card, complete };
}
export const total = (a: number[]) => a.reduce((x, y) => x + y, 0);
const validCard = (a: number[]) =>
  Array.isArray(a) && a.every((n) => Number.isInteger(n) && n > 0 && n <= 10);
export function decode(raw: string | null): Career {
  if (raw === null) return fresh();
  const s: Career = JSON.parse(raw);
  const r = s.run;
  if (
    s.v !== 1 ||
    !Array.isArray(s.cards) ||
    s.cards.length > events.length ||
    !s.cards.every(
      (c, i) => validCard(c) && c.length === events[i].holes.length,
    ) ||
    !Array.isArray(s.ranks) ||
    s.ranks.length !== 4 ||
    !s.ranks.every((n) => Number.isInteger(n) && n >= 0 && n <= 6) ||
    points(s) < 0 ||
    !Array.isArray(s.gear) ||
    s.gear.length !== 4 ||
    !s.gear.every(
      (n, i) =>
        n === -1 ||
        (Number.isInteger(n) &&
          kit[n]?.[2] === i &&
          kit[n][5] <= s.cards.length),
    ) ||
    (r !== null &&
      (!Number.isInteger(r.event) ||
        !events[r.event] ||
        r.event > s.cards.length ||
        !validCard(r.card) ||
        r.card.length >= events[r.event].holes.length ||
        !Array.isArray(r.ball.pos) ||
        r.ball.pos.length !== 2 ||
        !r.ball.pos.every(Number.isFinite) ||
        !Number.isInteger(r.ball.strokes) ||
        r.ball.strokes < 0 ||
        r.ball.strokes >= 10 ||
        !Array.isArray(r.ball.trails) ||
        !Array.isArray(r.ball.log) ||
        !r.ball.sg))
  )
    throw Error("Unsupported career save");
  return s;
}
export function commit(
  store: Pick<Storage, "getItem" | "setItem">,
  key: string,
  prior: string | null,
  s: Career,
) {
  if (store.getItem(key) !== prior)
    throw Error("Another tab changed this career");
  const raw = JSON.stringify(s);
  decode(raw);
  store.setItem(key, raw);
  if (store.getItem(key) !== raw) throw Error("Could not verify save");
  return raw;
}
