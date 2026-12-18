import { useEffect, useMemo, useRef, useState } from "react";
import {
  Club, Pt, HoleRec, Golfer, Advice, COURSE, TEES, SHAPES, getGeos, emptyHoles, playsLikeBreakdown, caddieAdvice,
  dist, norm, fmtDist,
} from "./engine/engine";
import { SaveV1, loadSave, writeSave, profileByName, bagToClubs, exportSave, importSave, addRound } from "./engine/save";
import MapCanvas, { Flight } from "./MapCanvas";
import { conditionsFor, windArrowDeg } from "./weather";
import {
  Diff, DIFFS, Setup, holeCtx, autoSetup, reAim, takeShot, freshBall, lieForShot, scoreToPar, fmtToPar, puttTarget,
} from "./game";

const PLAYER = "Player 1";
const CREDITS = "Map data © OpenStreetMap contributors (ODbL) · Elevation: USGS 3DEP lidar · Weather: National Weather Service";
type Sheet = null | "club" | "shot" | "menu" | "caddie";

export default function App() {
  const save0 = useRef<SaveV1>(loadSave()).current;
  const [save, setSave] = useState<SaveV1>(save0);
  const prof = profileByName(save, PLAYER);
  const clubs: Club[] = useMemo(() => bagToClubs(prof.bag), [prof.bag]);
  const [golfer, setGolfer] = useState<Golfer>(prof.golfer);

  const [teeIdx, setTeeIdx] = useState<number>(save.prefs.teeIdx ?? 1);
  const [diff, setDiff] = useState<Diff>((DIFFS as string[]).includes(save.prefs.diff || "") ? (save.prefs.diff as Diff) : "Amateur");
  const [gimme, setGimme] = useState<boolean>(save.prefs.gimme ?? true);
  const [holeIdx, setHoleIdx] = useState(0);
  const [holes, setHoles] = useState<HoleRec[]>(() => emptyHoles());
  const roundId = useRef(Math.random().toString(36).slice(2));
  const [seed] = useState(() => Math.floor(Math.random() * 1e9));

  const h = useMemo(() => holeCtx(holeIdx, teeIdx), [holeIdx, teeIdx]);
  const cond = useMemo(() => conditionsFor(h.g, seed, holeIdx), [h, seed, holeIdx]);
  const wind = cond.wind;
  const [ball, setBall] = useState(() => freshBall(h));
  const [s, setS] = useState<Setup>(() => autoSetup(h, freshBall(h), clubs, wind, diff));
  const [shape, setShape] = useState("Straight");
  const [boost, setBoost] = useState(false);
  const [flight, setFlight] = useState<Flight | null>(null);
  const pending = useRef<ReturnType<typeof takeShot> | null>(null);
  const [chip, setChip] = useState<{ text: string; key: number } | null>(null);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [hudOpen, setHudOpen] = useState(false);
  const [advice, setAdvice] = useState<{ key: string; a: Advice | null } | null>(null);
  const firing = useRef(false);

  // new hole (or tee change): reset the ball and set up the first shot
  useEffect(() => {
    const b = freshBall(h); setBall(b); setS(autoSetup(h, b, clubs, wind, diff)); setShape("Straight"); setBoost(false);
    setFlight(null); pending.current = null; setAdvice(null); setSheet(null);
  }, [h]);
  // keep prefs saved
  useEffect(() => { const n = { ...save, prefs: { ...save.prefs, teeIdx, diff, gimme } }; setSave(n); writeSave(n); }, [teeIdx, diff, gimme]);
  // chip fades on its own; it never blocks play
  useEffect(() => { if (!chip) return; const t = setTimeout(() => setChip(null), 4500); return () => clearTimeout(t); }, [chip]);

  const club = clubs[s.clubIdx]; const putt = club.id === "P";
  const target: Pt = putt ? puttTarget(ball, s, h.cup) : s.aim;
  const pl = playsLikeBreakdown(h.g, ball.pos, target, wind);
  const toPin = dist(ball.pos, h.cup); const onGreen = ball.lie === "green";
  const dirToPin = norm(ball.pos, h.cup);
  const scoreTP = scoreToPar(holes);

  const onAim = (p: Pt) => setS((cur) => reAim(h, ball, clubs, wind, cur, p));

  const hit = () => {
    if (flight || ball.holed || firing.current) return; // guards double taps and taps mid-flight
    firing.current = true; setSheet(null);
    const out = takeShot({ h, ball, clubs, s, shape, boost, wind, diff, gimme, golfer });
    pending.current = out; setBoost(false); setAdvice(null);
    const r = out.r; const d1 = r.putt ? 0 : 0.9 + r.carry / 170; const d2 = r.putt ? 0.5 + Math.sqrt(r.total) * 0.45 : 0.25 + dist(r.land, r.end) / 35;
    setFlight({ r, t0: performance.now(), d1, d2 });
  };

  const onFlightDone = () => {
    const out = pending.current; pending.current = null; setFlight(null); firing.current = false; if (!out) return;
    setBall(out.ball); setGolfer(out.golfer);
    setChip({ text: out.chip + " · " + out.note, key: Date.now() });
    const p2 = profileByName(save, PLAYER); p2.golfer = out.golfer;
    if (out.holeRec) {
      const nh = holes.map((x, i) => (i === holeIdx ? (out.holeRec as HoleRec) : x)); setHoles(nh);
      const done = nh.every((x) => x.score !== null);
      if (done) {
        addRound(save, { id: roundId.current, date: new Date().toISOString().slice(0, 10), player: PLAYER, tee: teeIdx, holes: nh });
        setTimeout(() => setChip({ text: `Round complete: ${fmtToPar(scoreToPar(nh))}. Saved. Menu → New round to play again.`, key: Date.now() }), 2600);
      } else {
        // auto-advance to the next hole still to play
        const n = getGeos().length; let next = (holeIdx + 1) % n; while (nh[next].score !== null && next !== holeIdx) next = (next + 1) % n;
        setTimeout(() => setHoleIdx(next), 2600);
      }
    } else {
      setS(autoSetup(h, out.ball, clubs, wind, diff));
    }
    writeSave(save);
  };

  const nudge = (d: number) => setS((cur) => putt ? { ...cur, puttFt: Math.max(1, Math.min(120, cur.puttFt + d)) } : { ...cur, power: Math.max(20, Math.min(110, cur.power + d * 5)) });
  const pickClubManual = (i: number | null) => {
    if (i === null) setS(autoSetup(h, ball, clubs, wind, diff));
    else setS((cur) => ({ ...cur, clubIdx: i, manualClub: true, power: 100, puttFt: clubs[i].id === "P" ? Math.max(1, Math.round(dist(ball.pos, cur.aim) * 3)) : cur.puttFt }));
    setSheet(null);
  };

  const caddieKey = `${holeIdx}|${ball.pos[0].toFixed(1)},${ball.pos[1].toFixed(1)}|${ball.strokes}|${shape}|${wind.mph}`;
  const openCaddie = () => {
    setSheet("caddie");
    if (advice?.key === caddieKey) return; // cached for this spot
    setAdvice({ key: caddieKey, a: null });
    setTimeout(() => setAdvice({ key: caddieKey, a: caddieAdvice(h.g, ball, lieForShot(ball), clubs, wind, h.cup, shape) }), 30); // let the sheet paint first
  };
  const applyAdvice = (a: Advice) => { setS((cur) => ({ ...cur, aim: a.aim, clubIdx: a.idx, power: a.power, manualClub: true })); setSheet(null); };

  const [ioText, setIoText] = useState(""); const [ioMsg, setIoMsg] = useState("");
  const showRead = diff === "Beginner" || diff === "Amateur";

  return (
    <div className="app">
      <MapCanvas h={h} ball={ball} clubs={clubs} s={s} wind={wind} diff={diff} shape={shape} boost={boost}
        flight={flight} onFlightDone={onFlightDone} onAim={onAim} showRead={showRead} />

      {/* top bar */}
      <button className="hud" onClick={() => setHudOpen(!hudOpen)} aria-expanded={hudOpen}>
        <div className="hud-row">
          <span className="hud-hole"><b>Hole {h.g.hole.n}</b><small>Par {h.par} · {h.g.hole.yd[teeIdx]}y</small></span>
          <span className="hud-dist"><b>{fmtDist(toPin, onGreen)}</b><small>{putt ? "to the cup" : `aim ${Math.round(pl.raw)} · plays ${Math.round(pl.pl)} (Est.)`}</small></span>
          <span className="hud-right"><b className="hud-score">{fmtToPar(scoreTP)}</b>
            <small className="hud-wind"><i style={{ transform: `rotate(${windArrowDeg(wind, dirToPin)}deg)` }}>↑</i> {wind.mph} mph</small></span>
        </div>
        {hudOpen && (
          <div className="hud-more">
            <div>Wind {wind.mph} mph{cond.fromDeg !== null ? ` from ${cond.fromDeg}°` : ""} · {cond.tempF}°F</div>
            <div>Elevation {pl.dzFt >= 0 ? "+" : ""}{Math.round(pl.dzFt)} ft · wind {pl.windYd >= 0 ? "+" : ""}{Math.round(pl.windYd)}y · temp {pl.tempYd >= 0 ? "+" : ""}{Math.round(pl.tempYd)}y (Est.)</div>
            <div className="muted">{cond.label}</div>
          </div>
        )}
      </button>

      {chip && <div className="chip" key={chip.key} role="status">{chip.text}</div>}

      {/* side buttons */}
      <div className="side">
        <button className="round" onClick={() => setSheet(sheet === "menu" ? null : "menu")} aria-label="Menu">☰</button>
        <button className="round" onClick={openCaddie} aria-label="Caddie" disabled={!!flight || ball.holed}>🧢</button>
      </div>

      {/* bottom dock: Club · HIT · Shot */}
      <div className="dock">
        <button className="dock-side" onClick={() => setSheet(sheet === "club" ? null : "club")}>
          <b>{club.short}</b><small>{putt ? "putter" : `${Math.round(club.carry + club.sb)}y${s.manualClub ? " · set" : ""}`}</small>
        </button>
        <div className="dock-hit">
          <button className="nudge" onClick={() => nudge(-1)} aria-label={putt ? "Shorter putt" : "Less power"}>−</button>
          <button className="hit" onClick={hit} disabled={!!flight || ball.holed}>
            <span>{putt ? "PUTT" : "HIT"}</span><small>{putt ? `${s.puttFt} ft` : `${s.power}%`}</small>
          </button>
          <button className="nudge" onClick={() => nudge(1)} aria-label={putt ? "Longer putt" : "More power"}>+</button>
        </div>
        <button className="dock-side" onClick={() => setSheet(sheet === "shot" ? null : "shot")} disabled={putt}>
          <b>{putt ? "Read" : shape}</b><small>{boost ? "boost on" : "shot"}</small>
        </button>
      </div>

      {/* one sheet at a time */}
      {sheet && <div className="scrim" onClick={() => setSheet(null)} />}
      {sheet === "club" && (
        <div className="sheet">
          <h3>Club</h3>
          <div className="grid">
            <button className={!s.manualClub ? "on" : ""} onClick={() => pickClubManual(null)}>Auto</button>
            {clubs.map((c, i) => (
              <button key={c.id} className={s.manualClub && i === s.clubIdx ? "on" : ""} onClick={() => pickClubManual(i)}>
                <b>{c.short}</b><small>{c.id === "P" ? "putt" : Math.round(c.carry + c.sb) + "y"}</small>
              </button>
            ))}
          </div>
        </div>
      )}
      {sheet === "shot" && (
        <div className="sheet">
          <h3>Shot</h3>
          <div className="seg">{SHAPES.map((x) => <button key={x} className={x === shape ? "on" : ""} onClick={() => setShape(x)}>{x}</button>)}</div>
          <label className="toggle"><input type="checkbox" checked={boost} onChange={(e) => setBoost(e.target.checked)} /> Power boost (+10% distance, wider spread)</label>
        </div>
      )}
      {sheet === "caddie" && (
        <div className="sheet">
          <h3>Caddie</h3>
          {!advice?.a ? <p className="muted">Reading the shot…</p> : (
            <><p>{advice.a.text}</p><button className="primary" onClick={() => applyAdvice(advice.a as Advice)}>Use this</button></>
          )}
          <p className="muted small">Caddie suggestions are estimates.</p>
        </div>
      )}
      {sheet === "menu" && (
        <div className="sheet tall">
          <h3>Hole</h3>
          <div className="grid holes">{getGeos().map((g, i) => (
            <button key={i} className={i === holeIdx ? "on" : ""} onClick={() => setHoleIdx(i)}>{g.hole.n}<small>{holes[i].score ?? ""}</small></button>
          ))}</div>
          <button className="primary" onClick={() => { setHoles(emptyHoles()); roundId.current = Math.random().toString(36).slice(2); setHoleIdx(0); setBall(freshBall(holeCtx(0, teeIdx))); setSheet(null); }}>New round</button>
          <h3>Tees</h3>
          <div className="seg">{TEES.map((t, i) => <button key={t} className={i === teeIdx ? "on" : ""} onClick={() => setTeeIdx(i)}>{t}</button>)}</div>
          <h3>Difficulty</h3>
          <div className="seg">{DIFFS.map((d) => <button key={d} className={d === diff ? "on" : ""} onClick={() => setDiff(d)}>{d}</button>)}</div>
          <p className="muted small">Putts drop inside 4 / 3 / 2 / 1.25 ft by difficulty.</p>
          <label className="toggle"><input type="checkbox" checked={gimme} onChange={(e) => setGimme(e.target.checked)} /> Gimmes inside 3 ft (not on Tour)</label>
          <h3>Backup</h3>
          <div className="row">
            <button onClick={() => { setIoText(exportSave(save)); setIoMsg("Copy this text somewhere safe."); }}>Export</button>
            <button onClick={() => { const r = importSave(save, ioText, PLAYER); setSave(r.save); writeSave(r.save); setIoMsg(r.message); }} disabled={!ioText}>Import</button>
          </div>
          <textarea value={ioText} onChange={(e) => setIoText(e.target.value)} rows={3} placeholder="Paste a backup here (v9 or v10)" />
          {ioMsg && <p className="muted small">{ioMsg}</p>}
          <p className="muted small">Ball flights, plays-like yardages, dispersion and strokes gained are simulated estimates, not measurements. {CREDITS}.</p>
        </div>
      )}
      <div className="credits">{CREDITS}</div>
    </div>
  );
}

export function courseLoaded(): boolean { return !!COURSE; }

