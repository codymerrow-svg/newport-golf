// Options, Airplane mode: pick what to keep on this phone, download it, and see plainly whether it is ready to fly.
import { useEffect, useState } from "react";
import { AWAY } from "./away";
import { ModeMark } from "./Emblems";
import { canSave, clearSaved, courseSize, download, fileList, GAMES, gameSize, mb, missing, needed, pack, ready, sizeOf, type Files, type Game, type Pack } from "./offline";

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
export const packLine = (p: Pack): string => { const n = needed(p).filter((c) => c !== "island").length, g = p.games.filter((x) => x !== "music").length; return `Newport${g ? `, ${g} more ${g === 1 ? "game" : "games"}` : ""}${n ? ` and ${n} other ${n === 1 ? "course" : "courses"}` : ""}`; };
const Plane = () => <svg className="off-plane" viewBox="0 0 24 24" aria-hidden="true"><path d="M21.500 15.500v-2l-8-5V3a1.500 1.500 0 0 0-3 0v5.500l-8 5v2l8-2.500v5l-2 1.500V21l3.500-1 3.500 1v-1.500l-2-1.500v-5z" /></svg>;
const Box = ({ on, lock }: { on: boolean; lock?: boolean }) => <i className={"off-box" + (on ? " ticked" : "") + (lock ? " lock" : "")} aria-hidden="true" />;

export function OfflinePage({ iconFirst }: { /** On an iPhone, in the browser: the Home Screen icon keeps its own files. */ iconFirst: boolean }) {
  const old = pack(), [games, setGames] = useState<Game[]>(old?.games ?? []), [courses, setCourses] = useState<string[]>(old?.courses ?? []);
  const [files, setFiles] = useState<Files | null>(null), [ok, setOk] = useState<Pack | null | undefined>(undefined), [stale, setStale] = useState(false), [prog, setProg] = useState<[number, number] | null>(null), [msg, setMsg] = useState("");
  const look = async () => { setOk(await ready()); try { const f = await fileList(), p = pack(); setFiles(f); setStale(!!p && (f.build !== p.build || !!await missing(p, f))); } catch { setFiles(null); } };
  useEffect(() => { if (canSave()) void look(); else setOk(null); }, []);
  const picks = { games, courses }, brought = needed({ games, courses: [] }), have = pack(), changed = !have || !same(have.games, games) || !same(have.courses, courses), all = AWAY.every((c) => courses.includes(c.id) || brought.includes(c.id)) && GAMES.every((g) => games.includes(g.id));
  const flip = <T,>(l: T[], x: T): T[] => l.includes(x) ? l.filter((y) => y !== x) : [...l, x];
  const go = async () => {
    if (!files || prog) return; setMsg(""); setProg([0, 1]);
    try { await download(files, picks, (a, b) => setProg([a, b])); setMsg(""); } catch (e) { setMsg(/quota/i.test(String((e as Error)?.name) + e) ? "Your phone is out of space. Pick fewer courses or free some up." : "The download stopped. Check your signal and try again. What finished is kept."); }
    setProg(null); await look();
  };
  if (!canSave()) return <div className="offline"><p>This browser can't keep the game for offline play. Open it in Safari or Chrome, not in a private tab.</p></div>;
  const state = prog ? "busy" : ok === undefined ? "look" : ok ? stale ? "old" : "ready" : "none";
  return <div className="offline">
    <div className={"off-top " + state} role="status"><Plane /><div><b>{state === "ready" ? "Ready to fly" : state === "old" ? "Update before you fly" : state === "busy" ? "Downloading" : state === "look" ? "Checking" : "Not ready yet"}</b>
      <span>{state === "ready" || state === "old" ? `${packLine(ok!)} ${needed(ok!).length || ok!.games.length ? "are" : "is"} on this phone.` : state === "busy" ? `${prog![0]} of ${prog![1]} files. Keep this page open.` : state === "look" ? "Looking at what's on this phone." : "Pick what you want, then download it while you have signal."}</span>
      {prog && <div className="off-bar"><i style={{ width: `${100 * prog[0] / prog[1]}%` }} /></div>}</div></div>
    {iconFirst && <p className="off-warn"><b>Open the game from your Home Screen first.</b> An iPhone keeps the icon's downloads apart from Safari's.</p>}
    <h4>Always included</h4>
    <div className="off-row fixed"><Box on lock /><ModeMark id="course" size={30} /><span><b>Newport</b><small>Quick rounds, Season, Local Legend, Bonus modes and one-phone matches</small></span><em>{files ? mb(sizeOf(files, { games: [], courses: [] })) : ""}</em></div>
    <h4>Games</h4>
    {GAMES.map((g) => <button key={g.id} type="button" className="off-row" role="checkbox" aria-checked={games.includes(g.id)} disabled={!!prog} onClick={() => setGames(flip(games, g.id))}><Box on={games.includes(g.id)} /><ModeMark id={g.icon} size={30} /><span><b>{g.name}</b><small>{g.say}</small></span><em>{files ? mb(gameSize(files, g.id)) : ""}</em></button>)}
    <div className="off-head"><h4>Courses</h4><button type="button" disabled={!!prog} onClick={() => { if (all) { setGames([]); setCourses([]); } else { setGames(GAMES.map((g) => g.id)); setCourses(AWAY.map((c) => c.id)); } }}>{all ? "Clear all" : "Pick everything"}</button></div>
    {AWAY.map((c) => { const lock = brought.includes(c.id) && !courses.includes(c.id), on = lock || courses.includes(c.id); return <button key={c.id} type="button" className="off-row" role="checkbox" aria-checked={on} disabled={!!prog || lock} onClick={() => setCourses(flip(courses, c.id))}><Box on={on} lock={lock} /><ModeMark id={c.id} size={30} /><span><b>{c.name}</b><small>{lock ? "Comes with a game you picked" : c.place}</small></span><em>{files ? mb(courseSize(files, c.id)) : ""}</em></button>; })}
    <p className="muted small">Friend matches on two phones, tournaments, leaderboards and signing in still need signal. Scores you make offline save on this phone and go up when you're back.</p>
    {have && <button type="button" className="off-clear" disabled={!!prog} onClick={() => { if (window.confirm("Remove the downloads? The game will need signal to open.")) void clearSaved().then(() => { setGames([]); setCourses([]); return look(); }); }}>Remove downloads</button>}
    <div className="next-bar">{msg && <p role="alert">{msg}</p>}<button type="button" className="primary next-btn" disabled={!!prog || !files || ok === undefined || !!ok && !changed && !stale} onClick={() => void go()}>{prog ? `Downloading ${Math.round(100 * prog[0] / prog[1])}%` : !files ? navigator.onLine ? "Checking" : "Needs signal to change" : ok && !changed && !stale ? "Ready to fly" : ok && !changed ? "Update" : have ? `Save changes, ${mb(sizeOf(files, picks))} total` : `Download ${mb(sizeOf(files, picks))}`}</button></div>
  </div>;
}

/** On the menu with no signal: what still plays. */
export function OfflineNote({ open }: { open: () => void }) {
  const [off, setOff] = useState(!navigator.onLine), [p, setP] = useState<Pack | null>(null);
  useEffect(() => { const on = () => { setOff(!navigator.onLine); if (!navigator.onLine) void ready().then(setP); }; on(); for (const e of ["online", "offline"]) window.addEventListener(e, on); return () => { for (const e of ["online", "offline"]) window.removeEventListener(e, on); }; }, []);
  return off ? <button type="button" className="home-off" onClick={open}><Plane /><span><b>No signal</b><small>{p ? `${packLine(p)} still ${needed(p).length || p.games.length ? "play" : "plays"}` : "Newport still plays. Don't close the game"}</small></span></button> : null;
}
