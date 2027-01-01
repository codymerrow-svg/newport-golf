// Picking a course for a match: the Play Away list and its map, with Newport and Horizon 2030 on top.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AWAY, awayCourse } from "./away";
import { CourseMap } from "./CourseMap";
import { CourseArt } from "./CourseArt";
import { ModeMark } from "./Emblems";

export const HZ30 = "hz30";
interface Place { id: string; name: string; tip: string; town?: string; c1: string; c2: string; ink: string; mark: string; font: string; }
const HOME: Place[] = [
  { id: "", name: "Newport Golf Club", tip: "Home. Newport, New Hampshire", c1: "#0b2a1c", c2: "#2f8f5b", ink: "#ffffff", mark: "", font: "Inter, system-ui, sans-serif" },
  { id: HZ30, name: "Horizon Golf 2030", tip: "Newport after a $1 million makeover", c1: "#4a1d0c", c2: "#c4701f", ink: "#fff3dc", mark: "maple", font: "Inter, system-ui, sans-serif" },
];
export const placeOf = (id: string): Place => { const h = HOME.find((x) => x.id === id), c = awayCourse(id); return h ?? (c ? { id, name: c.name, tip: c.like ? `Inspired by ${c.like}` : c.place, town: c.like ? c.place : "", c1: c.c1, c2: c.c2, ink: c.ink, mark: id, font: c.font } : HOME[0]); };
export function PlaceButton({ id, on, go, change }: { id: string; on?: boolean; go: () => void; /** The one already picked, on the setup page. */ change?: boolean }) {
  const p = placeOf(id);
  if (id !== HZ30) return <button type="button" className={"cp-row art" + (on ? " on" : "")} aria-pressed={change ? undefined : !!on} style={{ "--c1": p.c1, "--c2": p.c2, "--ink": p.ink, "--bf": p.font } as CSSProperties} onClick={go}>
    <CourseArt id={id || "newport"} name={p.name} /><span><span className="cp-tip"><small>{p.tip}</small>{p.town && <small className="town">{p.town}</small>}</span>{change && <em>Change</em>}</span></button>;
  return <button type="button" className={"cp-row" + (on ? " on" : "")} aria-pressed={change ? undefined : !!on} style={{ "--c1": p.c1, "--c2": p.c2, "--ink": p.ink, "--bf": p.font } as CSSProperties} onClick={go}>
    {p.mark ? <ModeMark id={p.mark} size={34} /> : <img src="./ngc-seal.png" alt="" width={34} height={34} />}<span><b>{p.name}</b><small>{p.tip}</small>{p.town && <small>{p.town}</small>}</span>{change && <em>Change</em>}</button>;
}
export function CoursePick({ value, pick, back }: { value: string; pick: (id: string) => void; back: () => void }) {
  const [view, setView] = useState<"list" | "map">("list"), top = useRef<HTMLDivElement>(null);
  useEffect(() => { top.current?.closest(".sheet")?.scrollTo?.({ top: 0 }); }, [view]);
  return <div className="cp" ref={top}>
    <div className="cp-top"><button type="button" className="cp-back" onClick={back}>‹ Back</button><div className="seg duel-seg" role="group" aria-label="List or map">{(["list", "map"] as const).map((v) => <button key={v} type="button" className={view === v ? "on" : ""} aria-pressed={view === v} onClick={() => setView(v)}>{v === "list" ? "List" : "Map"}</button>)}</div></div>
    {HOME.map((h) => <PlaceButton key={h.id} id={h.id} on={value === h.id} go={() => pick(h.id)} />)}
    {view === "map" ? <CourseMap go="Pick this course" onPlay={(c) => pick(c.id)} /> : <><h4>Play Away</h4>{AWAY.map((c) => <PlaceButton key={c.id} id={c.id} on={value === c.id} go={() => pick(c.id)} />)}</>}
  </div>;
}
