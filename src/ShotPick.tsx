// The shot button in the bottom row, with a picture of the shot on it, and the little window it opens.
import type { ReactNode } from "react";
const ART: Record<string, ReactNode> = {
  Straight: <path d="M12 21V4M7.5 8.5 12 3.5l4.5 5" />, Draw: <path d="M12 21C18 16 17 9 9.5 4.5M9 10.5 8.5 4l6.3.7" />, Fade: <path d="M12 21C6 16 7 9 14.500 4.500M15 10.500 15.500 4l-6.300.7" />,
  Punch: <path d="M2.500 18.500Q12 11 21 16.500M16 17.800l5.300-1.200-2.300-4.800" />, High: <path d="M2.500 19.500C6-1 17-1 20.500 18M15.800 14.800l4.900 3.700 2-5.700" />, Power: <path d="M13.500 2.500 5 13.500h6l-1.500 8L19 9.800h-6.200z" fill="currentColor" />,
};
export const ShotArt = ({ k, size = 26 }: { k: string; size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ART[k]}</svg>;
const SAY: Record<string, string> = { Straight: "No curve", Draw: "Curves right to left", Fade: "Curves left to right", Punch: "Low, under trees and wind", High: "Lands soft, drifts more in wind", Power: "10% longer, wider spread" };

/** What the button itself shows. */
export const ShotFace = ({ shape, boost }: { shape: string; boost: boolean }) => <><i className="shot-tab" aria-hidden="true">Shot ▴</i><span className="shot-art"><ShotArt k={shape} />{boost && <ShotArt k="Power" size={17} />}</span><b>{shape}</b></>;

/** Pick a shot and it closes. Power goes on top of any shot, so it stays open. `need` is the rating that opens a shot in Road to the Tour, or 0. */
export function ShotPick({ shapes, shape, boost, need, overall, pick, power }: { shapes: readonly string[]; shape: string; boost: boolean; need: (s: string) => number; overall?: number; pick: (s: string) => void; power: (on: boolean) => void }) {
  const cell = (k: string, on: boolean, act: () => void) => { const n = need(k); return <button type="button" key={k} className={on ? "on" : ""} aria-pressed={on} aria-label={`${k}${n ? `, opens at ${n}` : `. ${SAY[k]}`}`} disabled={n > 0} onClick={act}><ShotArt k={k} size={29} /><span>{k}</span>{n > 0 && <small>At {n}</small>}</button>; }, locked = need("Power") > 0;
  return <div className="shot-pick" role="dialog" aria-label="Pick your shot"><p>Pick your shot</p>
    <div className="shapes">{shapes.map((k) => cell(k, k === shape, () => pick(k)))}{cell("Power", boost, () => power(!boost))}</div>
    <p className="shot-say" role="status">{locked && overall !== undefined ? `You're ${overall} overall. New shots open as your golfer gets better.` : `${shape}: ${SAY[shape].toLowerCase()}.${boost ? ` Power: ${SAY.Power.toLowerCase()}.` : ""}`}</p></div>;
}
