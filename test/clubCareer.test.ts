// Bundle with the esbuild included by Vite. Run from project root with the 18-hole course.
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  initEngine,
  mulberry,
  setRng,
  DEFAULT_CLUBS,
  dayGeos,
} from "../src/engine/engine";
import {
  bag,
  begin,
  decode,
  commit,
  events,
  fit,
  fresh,
  points,
  shot,
  total,
  train,
  type Career,
} from "../src/clubRules";
initEngine(JSON.parse(fs.readFileSync("public/course.json", "utf8")));
const plain = JSON.stringify(DEFAULT_CLUBS);
const a = fresh();
assert.equal(bag(a)[0].carry, 179);
assert.equal(begin(a, 1), a);
assert.equal(fit(a, 0), a);
assert.equal(train(a, 0), a);
function play(s: Career, i: number, seed: number) {
  setRng(mulberry(seed));
  let x = begin(s, i);
  assert(x.run);
  assert.equal(fit(x, 0), x);
  assert.equal(train(x, 0), x);
  let n = 0;
  while (x.run) {
    assert(++n <= events[i].holes.length * 10);
    const result = shot(x);
    x = result.next;
    if (seed === 1) assert.deepEqual(decode(JSON.stringify(x)), x);
    if (result.complete) return { s: x, score: total(result.card) };
  }
  throw Error("No result");
}
let s = a;
for (let i = 0; i < 6; i++) {
  s = play(s, i, 1).s;
  assert.equal(points(s), 3 * (i + 1));
  assert.equal(points(play(s, i, 2).s), points(s));
}
assert.equal(bag(fit(train(s, 0), 0))[0].carry, 198);
assert.equal(bag(fit(fit(s, 0), 1))[0].carry, 175);
assert.equal(bag(fit(fit(s, 0), 0))[0].carry, 179);
assert.equal(JSON.stringify(DEFAULT_CLUBS), plain);
assert.throws(() => decode('{"v":3}'));
assert.throws(() => decode(JSON.stringify({ ...a, ranks: [1, 0, 0, 0] })));
const st = new Map<string, string>();
const store = {
  getItem: (k: string) => st.get(k) ?? null,
  setItem: (k: string, v: string) => st.set(k, v),
};
const saved = commit(store, "guest", null, s);
assert.throws(() => commit(store, "guest", null, a));
assert.throws(() =>
  commit(
    {
      ...store,
      setItem: () => {
        throw Error("quota");
      },
    },
    "guest",
    saved,
    a,
  ),
);
assert.equal(store.getItem("guest"), saved);
console.log(
  "PASS: six events, reload, replay, ranks, gear, isolated bag, failed and stale writes",
);
for (const i of [0, 2]) {
  const par = total(events[i].holes.map((n) => dayGeos()[n - 1].hole.par));
  for (const [name, ranks, gear] of [
    ["rookie", [0, 0, 0, 0], a.gear],
    ["long", [6, 6, 3, 3], [0, 3, 4, 7]],
    ["touch", [3, 4, 5, 6], [1, 2, 4, 7]],
  ] as const) {
    const scores = Array.from(
      { length: 24 },
      (_, j) =>
        play({ ...s, ranks: [...ranks], gear: [...gear] }, i, 500 + j).score,
    );
    console.log(
      i,
      name,
      par,
      total(scores) / scores.length,
      scores.filter((v) => v <= par).length,
      Math.min(...scores),
      Math.max(...scores),
    );
  }
}
