// The Play Away course map: every course on its real spot, regions to jump to, and a passport of the places you have played.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { AWAY, awayCourse, layoutName, type AwayCourse } from "./away";
import { boxOf, cluster, FULL, inRegion, milesHome, NEWPORT, mapXY, passport, PATCH, PLACES, REGIONS, spotOf, stateCount, type Box } from "./places";
import { ModeMark } from "./Emblems";
import { CourseArt } from "./CourseArt";
import { fmtToPar } from "./game";

type Look = { title: string; ids: string[]; sel: string | null; box: Box };
const ALL: Look = { title: "", ids: [], sel: null, box: FULL };
let last: Look = ALL; // coming back from a course's page returns to the same spot
let art: { land: string; lines: string } | null = null;
const fit = (b: Box, ratio: number): Box => { const w = Math.max(b.w, b.h * ratio), h = w / ratio; return { x: b.x + b.w / 2 - w / 2, y: b.y + b.h / 2 - h / 2, w, h }; };
const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const regionOf = (id: string) => REGIONS.find((r) => r.states.includes(PLACES[id][2]))!.name;

function Badge({ c, size = 38 }: { c: AwayCourse; size?: number }) { return <span className="cm-badge" style={{ background: c.c2, width: size, height: size }}><ModeMark id={c.id} size={Math.round(size * .66)} /></span>; }

export function CourseMap({ onPlay, go = "Play here" }: { go?: string; onPlay: (c: AwayCourse) => void }) {
  const [look, setLook] = useState<Look>(last), [size, setSize] = useState({ w: 358, h: 236 }), [shapes, setShapes] = useState(art), ref = useRef<HTMLDivElement>(null), top = useRef<HTMLDivElement>(null);
  const goal = useMemo(() => fit(look.box, size.w / size.h), [look, size]), [view, setView] = useState(goal), now = useRef(goal); now.current = view;
  const book = useMemo(passport, []), done = AWAY.filter((c) => book[c.id]);
  useEffect(() => { last = look; }, [look]);
  useEffect(() => { if (art) return; let live = true; fetch("./coursemap.json").then((r) => { if (!r.ok) throw new Error("map"); return r.json(); }).then((j) => { art = j; if (live) setShapes(j); }).catch(() => { /* the pins and lists still work */ }); return () => { live = false; }; }, []);
  useLayoutEffect(() => { const el = ref.current; if (!el) return; const read = () => { const w = el.clientWidth, h = el.clientHeight; if (w && h) setSize((s) => s.w === w && s.h === h ? s : { w, h }); }; read(); if (typeof ResizeObserver === "undefined") return; const o = new ResizeObserver(read); o.observe(el); return () => o.disconnect(); }, []);
  useEffect(() => { // glide to the new spot; Hawaii and Scotland are too far to glide to
    const a = now.current, b = goal, far = (a.y > 800) !== (b.y > 800) || Math.abs(a.w / a.h - b.w / b.h) > .01; if (calm() || far || (a.x === b.x && a.w === b.w)) { setView(b); return; }
    let id = 0; const t0 = performance.now(), run = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / 420)), e = 1 - (1 - k) ** 3, w = a.w * (b.w / a.w) ** e, f = Math.abs(b.w - a.w) < 1e-6 ? e : (w - a.w) / (b.w - a.w); setView(k === 1 ? b : { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, w, h: a.h + (b.h - a.h) * f }); if (k < 1) id = requestAnimationFrame(run); };
    id = requestAnimationFrame(run); return () => cancelAnimationFrame(id);
  }, [goal]);
  const k = size.w / view.w, px = (p: [number, number]) => ({ x: (p[0] - view.x) * k, y: (p[1] - view.y) * k });
  const pins = cluster(AWAY.map((c) => ({ id: c.id, ...px(spotOf(c.id)) })).filter((p) => p.x > -20 && p.y > -20 && p.x < size.w + 20 && p.y < size.h + 20).map((p) => ({ ...p, x: Math.min(size.w - 22, Math.max(22, p.x)), y: Math.min(size.h - 22, Math.max(22, p.y)) })), 40), home = px(mapXY(...NEWPORT));
  const up = () => top.current?.closest(".sheet")?.scrollTo?.({ top: 0, behavior: calm() ? "auto" : "smooth" });
  const region = (name: string) => { const ids = inRegion(name).map((c) => c.id); setLook({ title: name, ids, sel: ids.length === 1 ? ids[0] : null, box: PATCH[name] ?? boxOf(ids) }); up(); };
  const pick = (id: string) => { setLook((l) => { const keep = l.ids.includes(id), r = regionOf(id), near = boxOf([id], 70); return { title: keep ? l.title : r, ids: keep ? l.ids : inRegion(r).map((c) => c.id), sel: id, box: PATCH[r] ?? (now.current.w < 200 && keep ? { ...near, w: now.current.w, x: near.x + near.w / 2 - now.current.w / 2 } : near) }; }); up(); };
  const open = (ids: string[]) => { const names = new Set(ids.map(regionOf)); setLook({ title: names.size === 1 && ids.length === inRegion([...names][0]).length ? [...names][0] : `${ids.length} courses here`, ids, sel: null, box: boxOf(ids) }); };
  const surprise = () => { const left = AWAY.filter((c) => !book[c.id] && c.id !== look.sel), from = left.length ? left : AWAY; pick(from[Math.floor(Math.random() * from.length)].id); };
  const row = (c: AwayCourse, right: string, small = c.like ? `Inspired by ${c.like}` : c.place) => <li key={c.id}><button type="button" className="cm-row" aria-pressed={look.sel === c.id} onClick={() => pick(c.id)}><Badge c={c} /><span><b>{c.name}</b><small>{small}</small>{small.startsWith("Inspired") && <small>{c.place}</small>}</span><em>{right}</em></button></li>;
  const score = (id: string) => { const s = book[id]; return !s ? "" : s.best === null ? "Played" : fmtToPar(s.best); };
  const near = AWAY.filter((c) => !book[c.id] && !["Scotland", "Another world"].includes(PLACES[c.id][2])).sort((a, b) => milesHome(a.id) - milesHome(b.id)).slice(0, 3), best = done.filter((c) => book[c.id].best !== null).sort((a, b) => book[a.id].best! - book[b.id].best!)[0];
  const sel = look.sel ? awayCourse(look.sel) : undefined, whole = look.box === FULL, states = stateCount(AWAY.map((c) => c.id)), mine = stateCount(done.map((c) => c.id));
  return <div className="cm" ref={top}>
    <div className="cm-map" ref={ref} role="group" aria-label={whole ? "Map of all the courses" : `Map of ${look.title}`}>
      <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} preserveAspectRatio="none" aria-hidden="true">{shapes && <><path d={shapes.land} fill="#1b4a69" stroke="#3f86ab" strokeWidth={1.1 / k} strokeLinejoin="round" /><path d={shapes.lines} fill="none" stroke="#3a7896" strokeWidth={1 / k} strokeLinejoin="round" /></>}</svg>
      {!whole && view.y < 800 && home.x > 0 && home.x < size.w && home.y > 0 && home.y < size.h && pins.every((p) => Math.hypot(p.x - home.x, p.y - home.y) > 25) && <span className="cm-home" style={{ left: home.x, top: home.y }} title="Newport Golf Club" />}
      {pins.sort((a, b) => a.y - b.y).map((p) => { const one = p.ids.length === 1 ? awayCourse(p.ids[0])! : null, got = p.ids.filter((i) => book[i]).length;
        return <button type="button" key={p.ids.join()} className={"cm-pin" + (one ? "" : " many") + (got === p.ids.length ? " got" : got ? " some" : "") + (p.ids.includes(look.sel ?? "") ? " lit" : "")} style={{ left: p.x, top: p.y, "--pin": one?.c2 } as CSSProperties} aria-label={one ? `${one.name}, ${one.place}${got ? ", played" : ""}` : `${p.ids.length} courses, ${got} played`} onClick={() => one ? pick(one.id) : open(p.ids)}><i>{one ? <ModeMark id={one.id} size={21} /> : p.ids.length}</i></button>; })}
    </div>
    {!whole && <div className="cm-bar"><b>{look.title}</b><button type="button" onClick={() => setLook(ALL)}>Whole map</button></div>}
    {sel && <div className="cm-card" style={{ "--c1": sel.c1, "--c2": sel.c2, "--hi": sel.hi, "--bf": sel.font } as CSSProperties}><CourseArt key={sel.id} id={sel.id} name={sel.name} /><div><span>{sel.like && <small>Inspired by {sel.like}</small>}<small>{sel.place}</small><small>{sel.holes} holes · Par {sel.par} · {sel.id === "patchwork" ? "Not on any map" : `${milesHome(sel.id).toLocaleString()} miles from Newport`}{book[sel.id] ? book[sel.id].best === null ? " · Played" : ` · Your best ${fmtToPar(book[sel.id].best!)}` : ""}</small></span></div><button type="button" className="cm-go" onClick={() => onPlay(sel)}>{go}</button></div>}
    {!whole ? look.ids.length > 1 && <ul className="cm-list">{look.ids.map((i) => awayCourse(i)!).map((c) => row(c, score(c.id)))}</ul> : <>
      <div className="cm-pass"><div><b>{done.length} of {AWAY.length} played</b><span>{mine} of {states} states</span></div><div className="cm-prog" role="progressbar" aria-label="Courses played" aria-valuemin={0} aria-valuemax={AWAY.length} aria-valuenow={done.length}><i style={{ width: `${done.length / AWAY.length * 100}%` }} /></div><small>{done.length ? "A green ring marks a place you have played on this phone." : "Finish a round anywhere to earn your first green ring."}</small></div>
      <button type="button" className="cm-go" onClick={surprise}>Surprise me</button>
      <h4>Regions</h4>
      <ul className="cm-list">{REGIONS.map((r) => { const cs = inRegion(r.name), got = cs.filter((c) => book[c.id]).length; return <li key={r.name}><button type="button" className="cm-row" onClick={() => region(r.name)}><span><b>{r.name}</b><small>{cs.length} course{cs.length > 1 ? "s" : ""}{got ? ` · ${got} played` : ""}</small></span><span className="cm-stack">{cs.slice(0, 3).map((c) => <Badge key={c.id} c={c} size={34} />)}</span></button></li>; })}</ul>
      {near.length > 0 && <><h4>Closest you haven't played</h4><ul className="cm-list">{near.map((c) => row(c, `${milesHome(c.id)} mi`, c.place))}</ul></>}
      {best && <><h4>Your best away</h4><ul className="cm-list">{row(best, fmtToPar(book[best.id].best!), layoutName(best, book[best.id].layout))}</ul></>}
      <p className="cm-note">Pins mark the real courses these were inspired by. Course spots © OpenStreetMap contributors. Outlines: US Census Bureau and Natural Earth.</p></>}
  </div>;
}
/** The folded map on the flag that opens this page. */
export const MapIcon = ({ size = 28 }: { size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d="M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3zM9 4v13M15 7v13" /></svg>;
