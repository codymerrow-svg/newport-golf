import { useEffect, useMemo, useRef, useState } from "react";
import { playFilm, playHit } from "../audio";
import { memOf, SKIPPED } from "./people";
import { drawPlace } from "./places";
import type { Road } from "./rules";
import type { Scene } from "./scenes";
import "./scene.css";

/** One scene with one of your people: what's happening, a choice, and how it goes. */
export default function SceneView({ r, s, sound, done }: { r: Road; s: Scene; sound: boolean; done: (pick: number) => void }) {
  const [pick, setPick] = useState(-1), box = useRef<HTMLDivElement>(null), m = useMemo(() => memOf(r), [r]), say = (x: Scene["text"]) => typeof x === "string" ? x : x(m), course = s.place.startsWith("c:") ? s.place.slice(2) : "";
  const art = useMemo(() => course ? "" : drawPlace(s.place, s.light), [s]), got = pick >= 0 ? s.picks[pick] : null;
  useEffect(() => { if (!sound) return; const stop = playFilm(s.light === "dawn" || s.light === "day" ? "dawn" : "dusk"); return stop; }, [s]);
  useEffect(() => { box.current?.querySelector<HTMLElement>("button, [tabindex]")?.focus({ preventScroll: true }); box.current?.scrollTo(0, 0); }, [pick]);
  return <div className={`scene is-${s.light}`} role="dialog" aria-modal="true" aria-label={say(s.title)}>
    <div className="scene-art" aria-hidden="true">{course ? <img src={`./road/hero/${course}.webp`} alt="" /> : <div dangerouslySetInnerHTML={{ __html: art }} />}</div>
    <header><div><h2>{say(s.title)}</h2><p>{say(s.when)}</p></div>{!got && <button type="button" className="scene-skip" onClick={() => done(SKIPPED)}>Skip</button>}</header>
    <div className="scene-say" ref={box}>{got ? <div key="then" className="scene-in" role="status"><p className="scene-then">{say(got.then)}</p><button type="button" className="road-go" onClick={() => done(pick)}>Continue</button></div>
      : <div key="ask" className="scene-in"><p>{say(s.text)}</p>{s.picks.map((c, i) => <button key={i} type="button" className="scene-pick" onClick={() => { if (sound) playHit(); setPick(i); }}><b>{c.label}</b>{c.note && <small>{c.note}</small>}</button>)}</div>}</div></div>;
}
