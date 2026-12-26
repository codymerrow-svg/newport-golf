import { useRef, useState } from "react";
import { dist, TEES } from "./engine/engine";
import { autoSetup, reAim, Setup } from "./game";
import MapCanvas, { Flight } from "./MapCanvas";
import {
  bag,
  begin,
  Career,
  commit,
  context,
  decode,
  events,
  fit,
  kit,
  points,
  shot,
  skills,
  slots,
  total,
  train,
  wind,
} from "./clubRules";
import "./clubCareer.css";

export default function ClubCareer({
  owner,
  close,
}: {
  owner: string;
  close: () => void;
}) {
  const key = "newport-club-v1:" + owner;
  const raw = useRef<string | null>(null);
  const [state, set] = useState(() => {
    try {
      raw.current = localStorage.getItem(key);
      return decode(raw.current);
    } catch {
      return null;
    }
  });
  const [tab, go] = useState("Season");
  const [setup, aim] = useState<Setup>();
  const [pending, hold] = useState<{
    flight: Flight;
    result: ReturnType<typeof shot>;
  } | null>(null);
  const [message, say] = useState("");
  const [error, fail] = useState(false);
  const [recap, show] = useState<{
    event: number;
    card: number[];
    earned: boolean;
  } | null>(null);
  const busy = useRef(false);
  if (!state)
    return (
      <div className="cc">
        Career data unavailable. Your save has been left intact.
        <button onClick={close}>Back</button>
      </div>
    );
  const s = state,
    clubs = bag(s),
    r = s.run;
  function save(next: Career, animate = false) {
    try {
      raw.current = commit(localStorage, key, raw.current, next);
      if (!animate) set(next);
      fail(false);
      return true;
    } catch {
      fail(true);
      return false;
    }
  }
  const warning = error && (
    <p role="alert">
      Change not saved. Check storage or reopen if another tab changed this
      career.
    </p>
  );
  if (r) {
    const h = context(r),
      a = setup ?? autoSetup(h, r.ball, clubs, wind, "Pro"),
      putt = clubs[a.clubIdx].id === "P";
    const event = events[r.event];
    const hit = () => {
      if (busy.current) return;
      busy.current = true;
      const result = shot(s, a);
      if (!save(result.next, true)) {
        busy.current = false;
        return;
      }
      hold({
        result,
        flight: {
          r: result.out.r,
          t0: performance.now(),
          d1: putt ? 0.01 : 0.85,
          d2: 0.6,
        },
      });
    };
    // Persist the resolved shot before animation, including the final reward.
    function done() {
      if (!pending || !busy.current) return;
      const { out, next, complete, card } = pending.result;
      busy.current = false;
      hold(null);
      aim(undefined);
      set(next);
      say(out.holed ? "Last hole: " + out.ball.strokes + " strokes" : out.note);
      if (complete) {
        show({
          event: r!.event,
          card,
          earned: next.cards.length > s.cards.length,
        });
        go("Season");
      }
    }
    return (
      <div className="cc play">
        <MapCanvas
          h={h}
          ball={r.ball}
          clubs={clubs}
          s={a}
          wind={wind}
          diff="Pro"
          shape="Straight"
          boost={false}
          flight={pending?.flight ?? null}
          onFlightDone={done}
          onAim={(p, ft) => {
            if (!busy.current) {
              const next = reAim(h, r.ball, clubs, wind, a, p);
              aim(ft ? { ...next, puttFt: ft } : next);
            }
          }}
          showRead
          puttReadMode="beads"
        />
        <div className="ccbar">
          <button disabled={!!pending} onClick={close}>
            Pause
          </button>
          <div>
            <small>
              {event.name} · {r.card.length + 1}/{event.holes.length}
            </small>
            <b>
              #{h.holeIdx + 1} · Par {h.par} ·{" "}
              {Math.round(dist(r.ball.pos, h.cup) * (putt ? 3 : 1))}{" "}
              {putt ? "ft" : "yd"}
            </b>
          </div>
        </div>
        <div className="ccdock">
          {warning}
          <small role="status">
            {total(r.card) + r.ball.strokes} total · Shot {r.ball.strokes + 1} ·{" "}
            {message || "Tap the course to aim"} · Calm
          </small>
          <div>
            <select
              aria-label="Club"
              value={a.clubIdx}
              disabled={!!pending}
              onChange={(e) =>
                aim({ ...a, clubIdx: +e.target.value, manualClub: true })
              }
            >
              {clubs.map((c, i) => (
                <option key={i} value={i}>
                  {c.short} {c.carry || ""}
                </option>
              ))}
            </select>
            {[-1, 0, 1].map((n) => (
              <button
                key={n}
                disabled={!!pending}
                className={n ? "" : "green"}
                onClick={
                  n
                    ? () =>
                        aim(
                          putt
                            ? {
                                ...a,
                                puttFt: Math.max(
                                  1,
                                  Math.min(120, a.puttFt + n),
                                ),
                              }
                            : {
                                ...a,
                                power: Math.min(
                                  100,
                                  Math.max(5, a.power + n * 5),
                                ),
                              },
                        )
                    : hit
                }
              >
                {n
                  ? n > 0
                    ? "+"
                    : "−"
                  : putt
                    ? "Putt " + a.puttFt + " ft"
                    : "Hit " + a.power + "%"}
              </button>
            ))}
          </div>
          <small>© OpenStreetMap contributors · USGS 3DEP</small>
        </div>
      </div>
    );
  }
  const count = s.cards.length,
    idx = Math.min(count, events.length - 1);
  const start = (i: number) => {
    if (save(begin(s, i))) {
      show(null);
      say("");
      aim(undefined);
    }
  };
  return (
    <section className="cc">
      <div className="ccinner">
        <header>
          <img src="./ngc-seal.png" width="49" alt="" />
          <div>
            <small>Newport, New Hampshire</small>
            <h1>Club Career</h1>
          </div>
          <button onClick={close}>Exit</button>
        </header>
        <small>
          {owner === "guest" ? "Guest" : "Profile"} · Device only · {count}/6
          events · {points(s)} skill points
        </small>
        <nav>
          {["Season", "Skills", "Pro Shop"].map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => go(t)}>
              {t}
            </button>
          ))}
        </nav>
        {warning}
        {tab === "Season" && (
          <>
            {recap && (
              <article>
                <small>Scorecard · {events[recap.event].name}</small>
                <h2>{total(recap.card)} strokes</h2>
                <p>{recap.card.join(" / ")}</p>
                <p>
                  {recap.earned
                    ? "+3 skill points. " +
                      kit
                        .filter((x) => x[5] === count)
                        .map((x) => x[1])
                        .join(" & ") +
                      (count <= 5 ? " unlocked." : "Season complete.")
                    : "Replay recorded. No extra skill points."}
                </p>
                <button className="green" onClick={() => go("Skills")}>
                  Train golfer
                </button>
              </article>
            )}
            <article>
              <small>
                {count === 6
                  ? "Defend your score"
                  : "Next event · " + (idx + 1).toString().padStart(2, "0")}
              </small>
              <h2>{events[idx].name}</h2>
              <p>
                {events[idx].holes.length} holes · {TEES[events[idx].tee]} tees
                · Pro
              </p>
              <p>
                Driver {clubs[0].carry} yd · 7 iron {clubs[6].carry} yd
              </p>
              <button className="green" onClick={() => start(idx)}>
                Play {events[idx].holes.length} holes
              </button>
            </article>
            <p>
              Finish each event once to earn 3 points and open the next. Your
              regular bag, XP and leaderboards stay separate.
            </p>
            {events.map((e, i) => (
              <div className="ccrow" key={i}>
                <div>
                  <b>{e.name}</b>
                  <small>
                    {s.cards[i]
                      ? "Best " + total(s.cards[i]) + " strokes"
                      : e.holes.length + " holes · " + TEES[e.tee]}
                  </small>
                </div>
                <button disabled={i > count} onClick={() => start(i)}>
                  {i > count ? "Locked" : i < count ? "Replay" : "Play"}
                </button>
              </div>
            ))}
          </>
        )}
        {tab === "Skills" && (
          <>
            <h2>Build your game</h2>
            <p>
              Spend one point per rank. You can earn 18 of 24 ranks. Choices are
              permanent in this preview.
            </p>
            {skills.map((name, i) => (
              <article key={i}>
                <div className="ccrow">
                  <b>
                    {name} · {s.ranks[i]}/6
                  </b>
                  <button
                    disabled={!points(s) || s.ranks[i] >= 6}
                    onClick={() => save(train(s, i))}
                  >
                    Train +1
                  </button>
                </div>
                <small>
                  {i === 0
                    ? "Driver " +
                      clubs[0].carry +
                      " yd" +
                      (points(s) && s.ranks[i] < 6
                        ? " to " + bag(train(s, i))[0].carry + " yd"
                        : "")
                    : ["", "Long shot spread", "Wedge spread", "Putt error"][
                        i
                      ] +
                      " · " +
                      Math.round((2.08 - 0.19 * s.ranks[i]) * 100) +
                      "% before gear"}
                </small>
                <progress max={6} value={s.ranks[i]} />
              </article>
            ))}
            <p>
              Lower spread means tighter shots. Power affects every club except
              the putter.
            </p>
          </>
        )}
        {tab === "Pro Shop" && (
          <>
            <h2>Fit your bag</h2>
            <p>
              One fitting per slot. Swap freely between events. Lower spread
              means tighter shots.
            </p>
            {kit.map(([maker, model, k, yards, mult, unlock], i) => (
              <article key={i}>
                <small>
                  {maker} · {slots[k]}
                </small>
                <div className="ccrow">
                  <b>{model}</b>
                  <button
                    aria-label={model}
                    disabled={count < unlock}
                    className={s.gear[k] === i ? "green" : ""}
                    onClick={() => save(fit(s, i))}
                  >
                    {count < unlock
                      ? "Event " + unlock
                      : s.gear[k] === i
                        ? "Remove"
                        : "Equip"}
                  </button>
                </div>
                <p>
                  {yards ? (yards > 0 ? "+" : "") + yards + " yd / " : ""}
                  {mult > 1 ? "+" : ""}
                  {Math.round((mult - 1) * 100)}%{" "}
                  {k === 3 ? "putt error" : "spread"}
                </p>
              </article>
            ))}
          </>
        )}
      </div>
    </section>
  );
}
