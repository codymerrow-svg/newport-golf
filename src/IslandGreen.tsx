import { facePref, tvPref, useMeterLook } from "./knows";
import { WindDial } from "./WindDial";
import { useEffect, useMemo, useRef, useState } from "react";
import { awayGeos, DEFAULT_CLUBS, dist, norm, MAX_POWER, METER_TOL, meterOutcome, playsLikeInfo, teeSpot, type Club, type Golfer, type Pt } from "./engine/engine";
import { compassWindForHole } from "./engine/weather";
import { windArrowDeg } from "./weather";
import { autoSetup, DIFFS, freshBall, reAim, takeShot, type Diff, type HoleCtx, type Setup } from "./game";
import { loadAway } from "./away";
import { BALLS, fetchIsland, islandBest, islandPin, islandShot, islandWind, saveIsland, totals, type Shot } from "./island";
import MapCanvas, { type Flight } from "./MapCanvas";
import SwingMeter, { MeterResult, type Read } from "./SwingMeter";
import { useCallOff, watchTouch } from "./swingGuard";
import { playCup, playLand, playStrike, unlockSound, vibrate } from "./audio";
import { localDateKey } from "./season";
import type { Feat } from "./feats";

const TEE_NAMES = ["Back", "Middle", "Front"];
export default function IslandGreen({ clubs: bag, tee, diff, swingMode, sfx, haptics, golfer, name, ballColor, steps, close }: { steps: boolean; clubs: Club[]; tee: number; diff: Diff; swingMode: "Tap" | "Meter"; sfx: boolean; haptics: boolean; golfer: Golfer; name: string; ballColor: string; close: () => void }) {
  const [state, setState] = useState<"load" | "ok" | "err">(awayGeos("island").length ? "ok" : "load"), [tries, again] = useState(0);
  useEffect(() => { let live = true; if (awayGeos("island").length) { setState("ok"); return; } setState("load"); loadAway("island").then(() => live && setState("ok")).catch(() => live && setState("err")); return () => { live = false; }; }, [tries]);
  if (state !== "ok") return <div className="app island"><div className="island-wait" role="status"><b>Island Green Challenge</b>{state === "load" ? <p>Loading…</p> : <><p>Couldn't load it. Check your connection.</p><button className="primary" onClick={() => again(tries + 1)}>Try again</button></>}<button onClick={close}>Back to Bonus</button></div></div>;
  return <Game {...{ clubs: bag, tee, diff, swingMode, sfx, haptics, golfer, name, ballColor, steps, close }} />;
}
function Game({ clubs: own, tee, diff, swingMode, sfx, haptics, golfer, name, ballColor, steps, close }: { steps: boolean; clubs: Club[]; tee: number; diff: Diff; swingMode: "Tap" | "Meter"; sfx: boolean; haptics: boolean; golfer: Golfer; name: string; ballColor: string; close: () => void }) {
  const clubs = own.length ? own : DEFAULT_CLUBS, d = DIFFS.indexOf(diff);
  const circle = useMeterLook() === "circle";
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9)), [shots, setShots] = useState<Shot[]>([]), [ready, setReady] = useState(true);
  const k = Math.min(shots.length - (ready ? 0 : 1), BALLS - 1), done = ready && shots.length === BALLS, tot = totals(shots);
  const g = awayGeos("island")[0], w = islandWind(seed, k);
  const h = useMemo<HoleCtx>(() => { const p = g.hole.pins[islandPin(seed, k, g.hole.pins.length)]; return { g, holeIdx: 0, tee: teeSpot(g, tee), cup: [p[1], p[2]], par: 3 }; }, [g, seed, k, tee]);
  const wind = useMemo(() => compassWindForHole(w.from, w.mph, 72, g, undefined), [w.from, w.mph, g]);
  const [ball, setBall] = useState(() => freshBall(h)), [s, setS] = useState<Setup>(() => autoSetup(h, freshBall(h), clubs, wind, diff));
  const [flight, setFlight] = useState<Flight | null>(null), [picking, setPicking] = useState(false), [taps, setTaps] = useState(0), [swinging, setSwinging] = useState(false), [read, setRead] = useState<Read | null>(null), tapAt = useRef(0), touch = useRef(-1e9);
  const out = useRef<ReturnType<typeof takeShot> | null>(null), kept = useRef(false), [record, setRecord] = useState(false), [rows, setRows] = useState<Feat[] | null | "err">(null);
  useEffect(() => { const b = freshBall(h); setBall(b); setS(autoSetup(h, b, clubs, wind, diff)); setFlight(null); setSwinging(false); out.current = null; }, [h, wind]); // eslint-disable-line react-hooks/exhaustive-deps
  const hit = (meter?: ReturnType<typeof meterOutcome>, good = true) => {
    if (flight || !ready || done || out.current) return; setPicking(false);
    const o = takeShot({ h, ball, clubs, s, shape: "Straight", boost: false, wind, diff, gimme: false, golfer, meter, awardHoleXp: false }); out.current = o;
    if (sfx) playStrike(clubs[s.clubIdx].id, good); if (haptics) vibrate(12);
    const roll = o.r.roll ? o.r.roll.reduce((a, q, i, arr) => a + (i ? dist(arr[i - 1], q) : 0), 0) : dist(o.r.land, o.r.end);
    setFlight({ r: o.r, t0: performance.now(), d1: 0.9 + o.r.carry / 170, d2: 0.65 + roll / 35 });
  };
  const [redo, setRedo] = useState(0), callOff = () => { if (out.current) return; setSwinging(false); setRedo((n) => n + 1); }; useCallOff(swinging, callOff);
  const press = () => { if (flight || !ready || done) return; if (sfx) unlockSound(); if (swingMode === "Meter") { setPicking(false); setSwinging(true); setTaps((t) => t + 1); } else hit(); };
  const landed = () => {
    const o = out.current; if (!o || !flight) return; setFlight(null); const r = o.r;
    const shot = islandShot(r.final, h.cup, !r.penalty && r.lie === "green", r.holed, r.lie === "water" || !!r.penalty, totals(shots).streak);
    setBall(o.ball); setReady(false); setShots((x) => x.length < BALLS ? [...x, shot] : x);
  };
  // Leave the result on screen for a moment, then tee up the next ball.
  useEffect(() => { if (ready) return; const t = setTimeout(() => setReady(true), 1700); return () => clearTimeout(t); }, [ready]);
  useEffect(() => { if (!done || kept.current) return; kept.current = true; setRecord(saveIsland(tee, d, { name: name.trim(), value: tot.pts, note: `${tot.hits}/${BALLS}`, date: localDateKey() })); setRows(null); const t = setTimeout(() => fetchIsland(tee, d).then(setRows).catch(() => setRows("err")), 900); return () => clearTimeout(t); }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  const replay = () => { kept.current = false; setRecord(false); setShots([]); setReady(true); setSeed(Math.floor(Math.random() * 1e9)); };
  const last = shots[shots.length - 1], toPin = dist(ball.pos, h.cup), pl = playsLikeInfo(g, ball.pos, s.aim, wind).pl, club = clubs[s.clubIdx];
  const pick = (i: number | null) => { setS((c) => i === null ? autoSetup(h, ball, clubs, wind, diff) : { ...c, clubIdx: i, power: 100, manualClub: true }); setPicking(false); };
  return <div className={"app island" + (circle && swingMode === "Meter" ? " circle-on" : "") + (swinging ? " map-lock" : "") + (done ? " is-done" : "")}>
    <MapCanvas tv={tvPref()} h={h} ball={ball} clubs={clubs} s={s} wind={wind} diff={diff} shape="Straight" boost={false} flight={flight} onFlightDone={landed} onAim={(p: Pt) => ready && !flight && setS((c) => { const u = norm(ball.pos, h.cup), v = norm(ball.pos, p); return u[0] * v[0] + u[1] * v[1] < -.2 ? c : reAim(h, ball, clubs, wind, c, p); })}
      onImpact={(stage, lie) => { if (sfx) stage === "cup" ? playCup(-2) : playLand(lie); if (haptics) vibrate(stage === "cup" ? [10, 30, 18] : 25); }} showRead={false} puttReadMode="off" ballColor={ballColor} meter={(swingMode === "Meter") && (circle ? "circle" : true)} still={!ready || done} />
    <div className="top-stack"><div className="hud">
      <div className="hud-row"><span className="hud-hole"><b><i>Ball </i>{k + 1}</b><small>of {BALLS}</small></span>
        <span className="hud-dist"><b>{Math.round(toPin)} yds</b><small>Aim {Math.round(dist(ball.pos, s.aim))} · plays {Math.round(pl)}</small></span>
        <span className="hud-right"><b className="hud-score">{tot.pts.toLocaleString()}</b></span></div>
      <ol className="island-dots" aria-label={`${tot.hits} hits so far`}>{Array.from({ length: BALLS }, (_, i) => <li key={i} className={shots[i] ? (shots[i].ace ? "ace" : shots[i].hit ? "on-green" : "wet") : i === k ? "now" : ""} />)}</ol>
      <div className="hud-foot"><span>{TEE_NAMES[tee]} tee · {diff}</span><span>{tot.streak > 1 ? `${tot.streak} in a row` : `Best ${islandBest(tee, d).toLocaleString()}`}</span></div>
    </div>
      {!ready && last && <div className="chip island-pop" role="status"><b>{last.hit ? `+${last.pts}` : "0"}</b> {last.note}{last.hit && tot.streak > 1 ? `. ${tot.streak} in a row!` : ""}</div>}</div>
    {!done && <WindDial deg={windArrowDeg(wind, norm(ball.pos, s.aim))} range={`${w.mph} mph`} meter={swingMode === "Meter"} />}
    {!done && <div className="side"><button className="round" aria-label="Leave" onClick={() => { if (!shots.length || window.confirm("Leave this game? Your score so far won't be saved.")) close(); }}>✕</button></div>}
    {swingMode === "Meter" && flight && read && <MeterResult r={read} face={!!facePref()} />}
    {swingMode === "Meter" && !flight && ready && !done && <SwingMeter key={k + "-" + seed + "-" + redo} taps={taps} tapAt={tapAt} diff={diff} target={s.power / 100} shot="full" sound={sfx} steps={steps} onDone={(p, acc, t, aimed, dial) => { setRead({ power: p / Math.max(.05, aimed), off: acc / (METER_TOL[diff] ?? .03), tempo: t, putt: false, dial, club: clubs[s.clubIdx].id }); setSwinging(false); hit(meterOutcome(p, acc, diff, false), !(p > 1 || Math.abs(acc) > (METER_TOL[diff] ?? .03))); }} />}
    <div className={"dock" + (swinging ? " swinging" : "")}>
      <button className="dock-side" onClick={() => setPicking(!picking)} aria-expanded={picking} disabled={!!flight || !ready}><b>{club.short}</b><small>{Math.round(club.carry + club.sb)}y{s.manualClub ? " · set" : ""}</small></button>
      <div className="dock-hit"><button className="nudge" aria-label="Less power" onClick={() => setS((c) => ({ ...c, power: Math.max(20, c.power - 5) }))}>−</button>
        <button className="hit" disabled={!!flight || !ready || done} onPointerDown={(e) => { if (e.button || swingMode !== "Meter") return; tapAt.current = e.timeStamp || performance.now(); touch.current = performance.now(); watchTouch(e, !swinging, callOff); press(); }} onClick={() => { if (performance.now() - touch.current < 1200 && swingMode === "Meter") return; press(); }}><span>HIT</span><small>{s.power}%</small></button>
        <button className="nudge" aria-label="More power" onClick={() => setS((c) => ({ ...c, power: Math.min(MAX_POWER, c.power + 5) }))}>+</button></div>
      <button className="dock-side" onClick={() => pick(null)} disabled={!!flight || !ready}><b>Reset</b><small>aim</small></button>
    </div>
    {picking && <><div className="scrim" onClick={() => setPicking(false)} /><div className="sheet"><div className="sheet-header"><h3>Club</h3><span className="sheet-grabber" /><button className="sheet-close" aria-label="Close" onClick={() => setPicking(false)}>×</button></div>
      <div className="grid"><button className={!s.manualClub ? "on" : ""} onClick={() => pick(null)}>Auto</button>{clubs.map((c, i) => c.id === "P" ? null : <button key={c.id} className={s.manualClub && i === s.clubIdx ? "on" : ""} onClick={() => pick(i)}><b>{c.short}</b><small>{Math.round(c.carry + c.sb)}y</small></button>)}</div></div></>}
    {done && <div className="sheet tall island-end"><div className="sheet-header"><h3>Island Green Challenge</h3><span className="sheet-grabber" /><span /></div>
      <section className="island-total"><small>{record ? "New personal best" : "Final score"}</small><strong>{tot.pts.toLocaleString()}</strong><span>{tot.hits} of {BALLS} on the green · best run {tot.best}</span></section>
      <ol className="island-list">{shots.map((x, i) => <li key={i}><span>Ball {i + 1} · {islandWind(seed, i).mph} mph</span><span>{x.note}</span><b>{x.pts}</b></li>)}</ol>
      <h4>{TEE_NAMES[tee]} tee · {diff} board</h4>{rows === null ? <p className="muted small">Loading the board…</p> : rows === "err" ? <p className="muted small">The online board can't be reached right now. Your best is saved on this phone.</p> : rows.length ? <ol className="lb">{rows.map((r, i) => <li key={i}><b>{r.name}</b> {r.value.toLocaleString()} · {r.note}</li>)}</ol> : <p className="muted small">No scores here yet.</p>}
      {!name.trim() && <p className="muted small">Set your leaderboard name under Leaderboard to post your best.</p>}
      <div className="next-bar row"><button type="button" className="again-btn" onClick={replay}>Play again</button><button type="button" className="primary next-btn" onClick={close}>Bonus menu ›</button></div></div>}
    <div className="credits">Green shape © OpenStreetMap contributors</div>
  </div>;
}
