// Options > Pick a style. Nothing changes until "Use", and the old settings can be put back.
import { useState } from "react";
import hole from "./style-hole.webp";
import { STYLES, styleOf, type Kit, type StyleId } from "./styles";

/** The playing screen in each style, small. */
function Mini({ id }: { id: StyleId }) {
  const tv = id === "tv" || id === "loud", big = id === "big", bar = tv ? "#090a0c" : "#16241b", hot = tv ? "#ffc531" : "#2fbf71", ink = tv ? "#171002" : "#06210f", r = tv ? 0 : 5, h = big ? 56 : 42, b = big ? 48 : 34, font = { fontFamily: "Inter, system-ui, sans-serif", fontWeight: 800 } as const;
  return <svg viewBox="0 0 183 206" aria-hidden="true"><image href={hole} width="183" height="206" preserveAspectRatio="xMidYMid slice" />
    {id === "loud" && <path d="M88 184Q98 110 84 76" fill="none" stroke="#ff4fb0" strokeWidth="3.500" strokeLinecap="round" />}
    <rect x={tv ? 0 : 4} y={tv ? 0 : 4} width={tv ? 183 : 175} height={h} rx={r} fill={bar} />{tv && <rect y={h} width="183" height="2" fill={hot} />}
    <rect x="12" y={tv ? 8 : 12} width={big ? 34 : 26} height={big ? 40 : 26} rx={r / 1.5} fill={hot} /><text x={big ? 29 : 25} y={big ? 40 : tv ? 27 : 31} textAnchor="middle" fontSize={big ? 24 : 16} fill={ink} {...font}>7</text>
    <text x={big ? 54 : 47} y={big ? 42 : tv ? 28 : 32} fontSize={big ? 28 : 20} fill="#fff" {...font}>540 yds</text>
    {id === "tv" && <><circle cx="149" cy="130" r="29" fill={bar} /><circle cx="149" cy="130" r="22" fill="none" stroke="#3b4048" strokeWidth="6" /><path d="M149 108A22 22 0 0 1 169 139" fill="none" stroke={hot} strokeWidth="6" /><path d="M149 130L163 118" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" /></>}
    {id === "loud" && <><rect x="5" y="143" width="173" height="19" fill={bar} /><rect x="10" y="149" width="163" height="7" fill="#3b4048" /><rect x="116" y="149" width="26" height="7" fill="#57c06a" /><rect x="142" y="149" width="31" height="7" fill="#e5382f" /><rect x="126" y="145" width="4" height="15" fill="#ff4fb0" /></>}
    {[5, 145].map((x) => <rect key={x} x={x} y={201 - b} width="33" height={b} rx={r} fill={bar} />)}<rect x="43" y={201 - b} width="97" height={b} rx={r} fill={hot} /><text x="91.500" y={201 - b / 2 + (big ? 11 : 6)} textAnchor="middle" fontSize={big ? 30 : 17} fill={ink} {...font}>HIT</text></svg>;
}

export default function StylePage({ now, use, more, done, road }: { now: Kit; use: (k: Kit) => void; /** To the full list of options. */ more: () => void; done: () => void; road: boolean }) {
  const mine = styleOf(now), [pick, setPick] = useState<StyleId>(mine ?? "classic"), [old, setOld] = useState<Kit | null>(null), s = STYLES.find((x) => x.id === pick)!, on = mine === pick;
  const go = () => { if (!old) setOld(now); use(s.kit); };
  return <div className="style-page"><p className="style-lead">Each one sets how the game looks, sounds and swings. Your tees, level, call sign, coin and ball stay the same.</p>
    <div className="style-grid" role="group" aria-label="Ready-made styles">{STYLES.map((x) => <button key={x.id} type="button" className={x.id === pick ? "on" : ""} aria-pressed={x.id === pick} onClick={() => setPick(x.id)}><Mini id={x.id} /><b>{x.name}</b><small>{x.say}</small>{x.id === mine && <em>On now</em>}</button>)}</div>
    {road && <p className="small">Road to the Tour keeps its TV look and swing meter in any style.</p>}
    <button type="button" className="style-more" onClick={() => { if (!on) go(); more(); }}>{on ? "Change things one by one" : "Use it, then change things one by one"}</button>
    <div className={"next-bar style-bar" + (old ? " two" : "")}><p role="status">{old && on ? `${s.name} is on.` : ""}</p>
      {old && <button type="button" className="style-undo" onClick={() => { use(old); setPick(styleOf(old) ?? "classic"); setOld(null); }}>Undo</button>}
      <button type="button" className="primary next-btn" onClick={on ? done : go}>{on ? old ? "Done" : `Keep ${s.name}` : `Use ${s.name}`}</button></div></div>;
}
