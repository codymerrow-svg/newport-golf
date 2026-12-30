// How your driver and putter look in the clubface picture. Looks only: they never change a shot. Generic shapes of each real type, with the game's own
// made-up brands. Drawn looking down at a right-handed club: the face runs along y = 77, the heel is on the left and the ball sits above.
// TO ADD ONE: add an entry. `at` is where the shaft meets the head, `lead` is how far the hands sit ahead of it.
import { useState, type ReactNode } from "react";
import { HEADS, socket, WoodHead } from "./woods";

export interface Look { name: string; note: string; at: [number, number]; lead: number; /** Shaft thickness, if not a putter's. */ shaft?: number; art: (col: string) => ReactNode; }
const face = (col: string, x1: number, x2: number, y = 77) => <path d={`M${x1} ${y}H${x2}`} stroke={col} strokeWidth="4" strokeLinecap="round" />;
const line = (d: string, c = "#fff", w = 2) => <path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" fill="none" />;
const dark = { fill: "#2b3036", stroke: "#aeb8b2", strokeWidth: 2 }, steel = { fill: "#c3cbc7", stroke: "#eef2ef", strokeWidth: 1.6 }, black = { fill: "#15181b", stroke: "#8f9a94", strokeWidth: 1.8 };

const wood = (k: keyof typeof HEADS, name: string, note: string, lead = 1): Look => ({ name, note, at: socket(HEADS[k].w), lead, shaft: 3.3, art: (col) => <WoodHead c={HEADS[k]} col={col} /> });
export const DRIVERS: Look[] = [
  wood("all", "All-around", "Full size and balanced. A good fit for most golfers."),
  wood("max", "Max forgiving", "Stretched back so it twists less on off-center hits."),
  wood("low", "Low spin", "Smaller, with the weight forward for a flatter flight. Made for fast swings."),
  wood("draw", "Draw bias", "Extra weight by the heel helps the face close, which fights a slice.", 3),
  wood("mini", "Mini driver", "Smaller than a driver. Easier to control, and playable off the fairway."),
  wood("old", "Old persimmon", "Real wood, the way they used to make them. Small sweet spot."),
];
export const PUTTERS: Look[] = [
  { name: "Scooter Camden blade", note: "Classic heel and toe weights with a bent neck. Suits a slight arc.", at: [42, 78], lead: 5, art: (c) => <><path d="M35 76H86V89H76V84H45V89H35Z" {...steel} />{line("M60.500 80V84", "#d33", 2)}{face(c, 37, 84)}<rect x="37" y="75" width="9" height="6" rx="1.500" fill="#eef2ef" stroke="#5d6863" /></> },
  { name: "Scooter Camden mallet", note: "Rounded back and one long line to aim with.", at: [42, 80], lead: 3, art: (c) => <><path d="M34 76H87V83Q84 102 60.500 103Q37 102 34 83Z" {...steel} />{line("M60.500 81V99", "#222", 2.5)}{face(c, 36, 85)}</> },
  { name: "Bellinardi wide blade", note: "A blade with a wider sole, so it sits steadier.", at: [42, 79], lead: 4, art: (c) => <><path d="M35 76H86V94H35Z" {...dark} /><path d="M44 84H77V94H44Z" fill="#3c444b" />{line("M60.500 85V93")}{face(c, 37, 84)}</> },
  { name: "SeeLess blade", note: "Hide the dot under the shaft and your eyes are in the right spot.", at: [42, 80], lead: 3, art: (c) => <><path d="M35 76H86V90Q60 93 35 90Z" {...black} /><circle cx="60.500" cy="85" r="3.200" fill="#e5484d" />{face(c, 37, 84)}</> },
  { name: "Toulouse heel shaft", note: "Shaft right at the heel. The toe wants to swing, so it suits a bigger arc.", at: [36, 80], lead: 1, art: (c) => <><path d="M34 76H87V84Q74 87 48 86Q35 86 34 82Z" {...steel} />{face(c, 36, 85)}</> },
  { name: "Perretti center shaft", note: "Shaft in the middle. Suits a straight back, straight through stroke.", at: [60.5, 81], lead: 1, art: (c) => <><path d="M35 76H86V87H35Z" {...steel} />{line("M48 81V86", "#5d6863", 1.5)}{line("M73 81V86", "#5d6863", 1.5)}{face(c, 37, 84)}</> },
  { name: "Iliad fangs", note: "Weight out in two prongs keeps it steady on off-center hits.", at: [42, 80], lead: 3, art: (c) => <><path d="M33 76H88V104H75L71 87H50L46 104H33Z" {...dark} />{line("M60.500 80V86")}{face(c, 35, 86)}</> },
  { name: "Evenstroll square mallet", note: "Big and square, with rails as wide as the ball.", at: [42, 80], lead: 3, art: (c) => <><path d="M32 76H89V106H32Z" {...black} /><path d="M46 86H75V106H46Z" fill="#2f5a34" />{line("M53 81V104")}{line("M68 81V104")}{face(c, 34, 87)}</> },
  { name: "L.O.B. zero torque mallet", note: "Balanced so the face doesn't want to twist open or shut.", at: [60.5, 88], lead: 3, art: (c) => <><path d="M31 76H90Q94 88 86 101Q74 108 60.500 100Q47 108 35 101Q27 88 31 76Z" fill="#2a4f8f" stroke="#b9cdf2" strokeWidth="2" />{[38, 46, 75, 83].map((x) => <circle key={x} cx={x} cy="95" r="2" fill="#dfe8fa" />)}{line("M60.500 80V85")}{face(c, 34, 87)}</> },
  { name: "L.O.B. zero torque frame", note: "The same no-twist balance in an open frame with two sight lines.", at: [60.5, 86], lead: 3, art: (c) => <><path fillRule="evenodd" d="M32 76H89L82 107H39ZM43 90L46 101H75L78 90Z" {...black} />{line("M51 80V87", "#6dff5a", 2.5)}{line("M70 80V87", "#6dff5a", 2.5)}{line("M60.500 101V106")}{face(c, 34, 87)}</> },
  { name: "Axle One zero torque blade", note: "No-twist balance, but it looks like a blade.", at: [60.5, 83], lead: 4, art: (c) => <><path d="M34 76H87V90H72L69 86H52L49 90H34Z" fill="#8a5a2b" stroke="#e7c79b" strokeWidth="1.800" />{face(c, 36, 85)}</> },
];
const KEY = "newport-heads"; type Pick = { d: number; p: number };
const read = (): Pick => { try { const x = JSON.parse(localStorage.getItem(KEY) || "null") as Partial<Pick> | null, n = (v: unknown, m: number) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < m ? v as number : 0; return { d: n(x?.d, DRIVERS.length), p: n(x?.p, PUTTERS.length) }; } catch { return { d: 0, p: 0 }; } };
let mine = read(); export const myDriver = () => DRIVERS[mine.d], myPutter = () => PUTTERS[mine.p];
const keep = (x: Partial<Pick>) => { mine = { ...mine, ...x }; try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch { /* this visit only */ } };
export function LookPic({ look, col = "#6dff5a", size }: { look: Look; col?: string; size?: number }) { return <svg viewBox="8 54 98 68" width={size} aria-hidden="true">{look.art(col)}<path d={`M${look.at[0]} ${look.at[1]}L9 ${look.at[1] - look.lead}`} stroke="#dfe5e1" strokeWidth={look.shaft ?? 4.5} strokeLinecap="round" /><circle cx="60" cy="66" r="7.5" fill="#fff" stroke="#111" strokeWidth="1.5" /></svg>; }
export function HeadsSheet({ face: on, show }: { /** The clubface picture is switched on. */ face: boolean; show: () => void }) {
  const [, redraw] = useState(0), list = (title: string, all: Look[], at: number, set: (i: number) => void) => <><h4>{title}</h4><div className="head-grid" role="group" aria-label={title}>{all.map((l, i) => <button key={l.name} type="button" className={at === i ? "sel" : ""} aria-pressed={at === i} onClick={() => { set(i); redraw((n) => n + 1); }}><LookPic look={l} /><b>{l.name}</b><small>{l.note}</small></button>)}</div></>;
  return <div className="heads"><p>Pick how your clubs look in the picture after each swing. Looks only. They don't change your shots.</p>{!on && <button type="button" className="walk-btn" onClick={show}>Turn on the clubface picture</button>}{list("Driver", DRIVERS, mine.d, (d) => keep({ d }))}{list("Putter", PUTTERS, mine.p, (p) => keep({ p }))}</div>;
}
export function HeadsRow({ open }: { open: () => void }) { return <button type="button" className="coin-row" onClick={open}><LookPic look={myPutter()} size={52} /><span><b>Driver and putter looks</b><small>{DRIVERS.length} drivers and {PUTTERS.length} putters</small></span></button>; }
