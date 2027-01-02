import { useEffect, useMemo, useRef, useState } from "react";
import { playFilm, playHit } from "../audio";
import { bank } from "./money";
import { memOf, SKIPPED } from "./people";
import { drawPlace } from "./places";
import type { Road } from "./rules";
import type { Scene } from "./scenes";
import "./scene.css";

const money = (n: number) => `$${n >= 1e6 ? `${+(n / 1e6).toFixed(2)} million` : n.toLocaleString("en-US")}`;
/** What hangs in front of the picture: a caddie's bib, a ball with a number on it, or a sign. */
function Prop({ kind, word }: { kind: NonNullable<Scene["prop"]>; word: string }) {
  if (kind === "sign") return <div className="prop-sign"><b>{word}</b></div>;
  if (kind === "bib") return <svg className="prop" viewBox="0 0 198 250"><path d="M99 0v26M62 26h74" stroke="#d9d4c8" strokeWidth="4" /><path d="M40 28q20 2 30 22h58q10-20 30-22l22 30-8 180q-73 20-148 0L16 58z" fill="#f3f0e6" /><path d="M70 50q29 34 58 0" fill="none" stroke="#1f5a4a" strokeWidth="7" /><path d="M21 190h156l-1 20H22z" fill="#1f5a4a" /><text x="99" y="128" fontSize={Math.min(30, 210 / Math.max(6, word.length))} textAnchor="middle" fill="#15233c" className="prop-t">{word.toUpperCase()}</text><path d="M58 148h82v30H58z" fill="none" stroke="#15233c" strokeWidth="2.5" /><text x="99" y="169" fontSize="17" fontWeight="700" textAnchor="middle" fill="#15233c">Caddie</text></svg>;
  return <svg className="prop prop-ball" viewBox="0 0 160 160"><circle cx="80" cy="80" r="76" fill="#f6f4ee" /><g fill="#dcd8cd">{Array.from({ length: 78 }, (_, i) => { const a = i * 2.399, d = 8 * Math.sqrt(i); return d < 71 && <ellipse key={i} cx={80 + Math.cos(a) * d} cy={80 + Math.sin(a) * d} rx="3.300" ry="3" />; })}</g><g transform="rotate(-9 80 80)"><path d="M20 57h120v46H20z" fill="#f6f4ee" /><text x="80" y="96" fontSize="42" textAnchor="middle" fill="#c3202f" className="prop-t">{word}</text></g></svg>;
}

/** One scene with one of your people: what's happening, a choice, and how it goes. */
export default function SceneView({ r, s, sound, done }: { r: Road; s: Scene; sound: boolean; done: (pick: number) => void }) {
  const [pick, setPick] = useState(-1), box = useRef<HTMLDivElement>(null), m = useMemo(() => memOf(r), [r]), say = (x: Scene["text"]) => typeof x === "string" ? x : x(m), course = s.place.startsWith("c:") ? s.place.slice(2) : "";
  const art = useMemo(() => course ? "" : drawPlace(s.place, s.light), [s]), got = pick >= 0 ? s.picks[pick] : null, have = bank(r);
  useEffect(() => { if (!sound) return; const stop = playFilm(s.light === "dawn" || s.light === "day" ? "dawn" : "dusk"); return stop; }, [s]);
  useEffect(() => { box.current?.querySelector<HTMLElement>("button, [tabindex]")?.focus({ preventScroll: true }); box.current?.scrollTo(0, 0); }, [pick]);
  return <div className={`scene is-${s.light}`} role="dialog" aria-modal="true" aria-label={say(s.title)}>
    <div className="scene-art" aria-hidden="true">{course ? <img src={`./road/hero/${course}.webp`} alt="" /> : <div dangerouslySetInnerHTML={{ __html: art }} />}</div>
    <header><div><h2>{say(s.title)}</h2><p>{say(s.when)}</p></div>{!got && <button type="button" className="scene-skip" onClick={() => done(SKIPPED)}>Skip</button>}</header>
    {s.prop && !got && <div className="scene-prop" aria-hidden="true"><Prop kind={s.prop} word={s.word ? say(s.word) : ""} /></div>}
    <div className="scene-say" ref={box}>{got ? <div key="then" className="scene-in" role="status"><p className="scene-then">{say(got.then)}</p><button type="button" className="road-go" onClick={() => done(pick)}>Continue</button></div>
      : <div key="ask" className="scene-in"><p>{say(s.text)}</p>{s.picks.some((c) => (c.cost ?? 0) > 0) && <p className="scene-bank">You have {money(have)}</p>}{s.picks.map((c, i) => <button key={i} type="button" className="scene-pick" disabled={(c.cost ?? 0) > have} onClick={() => { if (sound) playHit(); setPick(i); }}><b>{c.label}</b>{(c.cost || c.tag) && <em>{c.tag ?? (c.cost! < 0 ? `+${money(-c.cost!)}` : money(c.cost!))}</em>}{c.note && <small>{c.note}</small>}</button>)}</div>}</div></div>;
}
