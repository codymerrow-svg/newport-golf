// Original artwork, all drawn in code: one crest and one award for every career event, one logo for every bonus mode.
import { useId, type ReactNode } from "react";
import type { Place } from "./field";
import { TOURS } from "./tours";

const P = (d: string) => <path d={d} fillRule="evenodd" fill="currentColor" />;
const S = (d: string, w = 2) => <path d={d} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
/** 24 x 24 icons */
const ICON: Record<string, ReactNode> = {
  sunset: P("M4 15a8 8 0 0 1 16 0z M2 17h20v2H2z M6 20.5h12V22H6z M11 1.5h2v4h-2z M3 6.5l1.5-1.5 2.5 2.5L5.5 9z M21 6.5L19.5 5 17 7.5 18.5 9z"),
  pencil: P("M3 21l1.3-5.3L15.8 4.2l4 4L8.3 19.7z M17 3l1.3-1.3a1 1 0 0 1 1.4 0l2.6 2.6a1 1 0 0 1 0 1.4L21 7z"),
  guests: P("M8 11a3.6 3.6 0 1 0 0-7.2A3.6 3.6 0 0 0 8 11z M16 11a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2z M1.5 20.5c0-4.3 2.9-7.5 6.5-7.5 1.6 0 3 .6 4 1.7 1-1.1 2.4-1.7 4-1.7 3.6 0 6.5 3.2 6.5 7.5z"),
  crown: P("M2 6.5l5 4.5 5-8 5 8 5-4.5L20 18H4z M4 19.5h16v2H4z"),
  leaf: P("M12 1l2 4.2 2.8-1.4-.8 5 3.3-2 .8 2.1L23 9l-2 4 1.4 1-5.4 4 .4 1.8-4.6-.6V23h-1.6v-3.8l-4.6.6L7 18l-5.4-4L3 13 1 9l2.9-.1.8-2.1 3.3 2-.8-5L10 5.2z"),
  bridge: P("M1.5 10L12 3.5 22.5 10v2H20v8h-3.5v-4.5a4.5 4.5 0 0 0-9 0V20H4v-8H1.5z M1 21h22v1.7H1z"),
  bolt: P("M13.5 1L4 14h6l-1.5 9L19.5 9.5h-6z"),
  wind: <>{S("M2 8.5h11.5a3 3 0 1 0-3-3")}{S("M2 13h16.5a3 3 0 1 1-3 3")}{S("M2 17.5h8a2.3 2.3 0 1 1-2.3 2.3")}</>,
  drop: P("M12 1.5C8 7 5 11 5 15a7 7 0 0 0 14 0c0-4-3-8-7-13.5z M8 15h1.6a2.6 2.6 0 0 0 2.6 2.6v1.6A4.2 4.2 0 0 1 8 15z"),
  cap: P("M2.5 14.5C2.5 9 6.5 5.5 12 5.5c4.8 0 8 2.8 9 6.5l1.8 2.3c.6.8 0 1.7-1 1.7H3.5a1 1 0 0 1-1-1.5z M3.5 17.5H16v2H3.5z"),
  tree: P("M12 1l6 8h-3l5 7h-6.5v6h-3v-6H4l5-7H6z"),
  snow: S("M12 2v20 M3.3 7l17.4 10 M20.7 7L3.3 17 M9.5 3.5L12 6l2.5-2.5 M9.5 20.5L12 18l2.5 2.5 M3.5 10.5l3.4-1L6 6 M20.5 13.5l-3.4 1 .9 3.5 M20.5 10.5l-3.4-1L18 6 M3.5 13.5l3.4 1L6 18", 1.7),
  star: P("M12 1.5l3.2 6.8 7.3.9-5.4 5 1.4 7.3L12 17.9l-6.5 3.6 1.4-7.3-5.4-5 7.3-.9z"),
  flag: P("M4 1.5h2.6v21H4z M7.8 2.5L21 7.8 7.8 13z M9 18.5h13v3H9z"),
  waves: <>{S("M2 6.5c3.5-4 6.5 4 10 0s6.500 4 10 0", 2.4)}{S("M2 12.5c3.5-4 6.500 4 10 0s6.500 4 10 0", 2.4)}{S("M2 18.5c3.5-4 6.500 4 10 0s6.500 4 10 0", 2.4)}</>,
  coffee: P("M3 8h13v7.500a4.500 4.500 0 0 1-4.500 4.500h-4A4.500 4.500 0 0 1 3 15.500z M17 9.500h1.500a3.250 3.250 0 0 1 0 6.500H17v-2h1.500a1.250 1.250 0 0 0 0-2.500H17z M5.500 2h1.700v4H5.500z M8.700 2h1.700v4H8.700z M11.900 2h1.700v4h-1.700z M2 21h15v1.600H2z"),
  fish: P("M1.500 12C6 5.500 13 5.500 16.500 10.500L22 6.500v11l-5.500-4C13 18.500 6 18.500 1.500 12z M6.500 10a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600z"),
  peak: P("M1 21L9 5.500l4.200 7.200L16 9l7 12z M9 9.200l-2.200 4.300 2.200-1 2 1.200z"),
  moon: P("M14.500 1.500a10.500 10.500 0 1 0 8 15.200A9.200 9.200 0 0 1 14.500 1.500z"),
  sun: <><circle cx="12" cy="12" r="5.200" fill="currentColor" />{S("M12 1.500v3M12 19.500v3M1.500 12h3M19.500 12h3M4.600 4.600l2.100 2.100M17.300 17.300l2.100 2.100M19.400 4.600l-2.100 2.100M6.700 17.300l-2.100 2.100")}</>,
  paw: <>{[[5, 10, 2.3], [9.500, 5.500, 2.500], [14.500, 5.500, 2.500], [19, 10, 2.300]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="currentColor" />)}{P("M12 11c4 0 7 4.500 7 7.500 0 3-3.500 3.500-7 2.300C8.500 22 5 21.500 5 18.500 5 15.500 8 11 12 11z")}</>,
  gear: <><circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" strokeWidth="3.500" />{S("M12 1.500v3.500M12 19v3.500M1.500 12H5M19 12h3.500M4.600 4.600L7 7M17 17l2.400 2.400M19.400 4.600L17 7M7 17l-2.400 2.400", 3)}</>,
  wall: P("M1.500 4h9.500v5H1.500z M12.500 4h10v5h-10z M1.500 10.500h5v5h-5z M8 10.500h7v5H8z M16.500 10.500h6v5h-6z M1.500 17h9.500v5H1.500z M12.500 17h10v5h-10z"),
  clock: <><circle cx="12" cy="12" r="9.500" fill="none" stroke="currentColor" strokeWidth="2.500" />{S("M12 6v6.500l4.500 2.500", 2.400)}</>,
  tee: P("M5 2h14c-.5 4-4.500 5.500-5.500 8L12 23l-1.500-13C9.500 7.500 5.500 6 5 2z"),
  barn: P("M12 2l9.500 6v14H15v-7H9v7H2.500V8z M10 8.500h4V12h-4z"),
  umbrella: <>{P("M12 2.5C6 2.5 1.5 7 1.5 13h21C22.5 7 18 2.5 12 2.5z")}{S("M12 12v7.5a2.500 2.500 0 0 0 5 0", 2.400)}</>,
  kettle: <>{P("M5.5 11h11c2 2 2.800 4.500 2.300 7-.4 2-1.800 3.500-3.500 4H6.700C5 21.500 3.600 20 3.200 18c-.5-2.500.3-5 2.300-7z M9.800 7.800h2.400v2.400H9.800z")}{P("M16.500 13.500h2.200L22.300 9.500l1.300 1.100-4.600 8.400h-2.500z")}{S("M4.500 11C4.500 3.500 17.500 3.500 17.500 11", 1.900)}</>,
  bell: P("M10.800 1.500h2.400v2.200c3.600.7 5.600 3.500 5.600 7.300 0 4 .9 5.800 2.700 7.500v1H2.500v-1c1.800-1.700 2.700-3.500 2.700-7.500 0-3.800 2-6.600 5.600-7.300z M9 20.800h6a3 3 0 0 1-6 0z"),
  aim: <>{S("M12 1.500v21M4.500 22L9 2M19.500 22L15 2", 2.200)}</>,
  key: P("M7.500 6a6 6 0 1 1 0 12 6 6 0 0 1 0-12z M7.500 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z M12.500 10.500H23v3h-2v3h-3v-3h-5.500z"),
};
interface EvArt { icon: string; award: string; form: string; c1: string; c2: string; }
export const EV_ART: Record<string, EvArt> = {
  twilight: { icon: "sunset", award: "Sunset Medal", form: "medal", c1: "#5b2a6e", c2: "#ffb25e" },
  qualifier: { icon: "pencil", award: "Qualifier Rosette", form: "rosette", c1: "#0f5c8a", c2: "#d9f1ff" },
  memberguest: { icon: "guests", award: "Member-Guest Shield", form: "shield", c1: "#14603f", c2: "#f4e6b4" },
  clubchamp: { icon: "crown", award: "Club Champion's Cup", form: "cup", c1: "#0d2f66", c2: "#ffd54a" },
  fallclassic: { icon: "leaf", award: "Harvest Platter", form: "platter", c1: "#8a3210", c2: "#ffc26b" },
  open: { icon: "bridge", award: "Covered Bridge Jug", form: "jug", c1: "#8c1620", c2: "#fff1d6" },
  goldsprint: { icon: "bolt", award: "Sprint Medal", form: "diamond", c1: "#3b3200", c2: "#ffe14d" },
  windcup: { icon: "wind", award: "Wind Cup", form: "flute", c1: "#0e6f78", c2: "#d6fbff" },
  sugarbowl: { icon: "drop", award: "Maple Jug", form: "bottle", c1: "#5a2d0c", c2: "#ffb347" },
  seniorsmixer: { icon: "cap", award: "Mixer Mug", form: "stein", c1: "#4a4a2a", c2: "#f1e7c8" },
  foliage: { icon: "tree", award: "Foliage Wreath", form: "wreath", c1: "#a33a0e", c2: "#ffe08a" },
  carnival: { icon: "snow", award: "Ice Crystal", form: "crystal", c1: "#1b4f9c", c2: "#e4f4ff" },
  legends: { icon: "star", award: "Legends Star", form: "column", c1: "#0b4a2b", c2: "#ffe07a" },
  blueline: { icon: "flag", award: "Blue Line Pennant", form: "pennant", c1: "#123fb0", c2: "#cfe0ff" },
  rivermedal: { icon: "waves", award: "River Pendant", form: "pendant", c1: "#0b5563", c2: "#8ff0e0" },
};
/** Tour trophies: fifteen shapes, each tour's own colors and pictures, never the same pairing twice in a tour. */
const FORMS: [string, string][] = [["medal", "Medal"], ["cup", "Cup"], ["shield", "Shield"], ["rosette", "Rosette"], ["platter", "Platter"], ["jug", "Jug"], ["diamond", "Diamond"], ["flute", "Flute"], ["bottle", "Bottle"], ["stein", "Stein"], ["wreath", "Wreath"], ["crystal", "Crystal"], ["pennant", "Pennant"], ["pendant", "Pendant"], ["column", "Star"]];
const PICS: Record<string, string[]> = { town: ["guests", "flag", "tee"], diner: ["coffee", "drop", "star"], river: ["fish", "waves", "drop"], bridge: ["bridge", "barn", "pencil"], season: ["leaf", "snow", "sun"], backnine: ["sunset", "clock", "moon"], peaks: ["peak", "snow", "flag"], critter: ["paw", "tree", "fish"], mill: ["gear", "clock", "wall"], stone: ["wall", "barn", "leaf"], bluetee: ["tee", "flag", "key"], guard: ["cap", "tee", "crown"], school: ["pencil", "key", "bolt"], grand: ["crown", "star", "bridge"] };
const shift = (hex: string, k: number) => "#" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, "0")).join("");
TOURS.forEach((t, ti) => t.ev.forEach((row, j) => {
  const name = row.slice(4).split("|")[0], [form, word] = FORMS[(j + ti * 4) % FORMS.length], short = name.replace(/^The /, "").replace(/ (Open|Classic|Cup|Nine|Championship|Invitational|Trophy)$/, "");
  EV_ART[t.id + (j + 1)] = { icon: PICS[t.id][(j + (j > 4 ? 1 : 0)) % 3], award: `${short} ${word}`, form, c1: shift(t.c1, [1, 1.3, .8, 1.15, .95][j % 5]), c2: t.c2 };
}));
// Added after the tours so every older crest keeps its shape.
EV_ART.raincheck = { icon: "umbrella", award: "Raincheck Cup", form: "flute", c1: "#24506e", c2: "#bfe6ff" };
EV_ART.tightline2 = { icon: "aim", award: "Tight Line Shield", form: "shield", c1: "#7a4a12", c2: "#ffe3a1" };
EV_ART.quietkettle = { icon: "kettle", award: "Quiet Kettle", form: "medal", c1: "#3b5a55", c2: "#d6ece2" };
EV_ART.lowbell = { icon: "bell", award: "Low Bell Cup", form: "cup", c1: "#6a4a16", c2: "#f3d998" };
const SHAPES = [
  "M24 2l19 6v17c0 11-8 18-19 21C13 43 5 36 5 25V8z", // shield
  "M24 2a22 22 0 1 1 0 44 22 22 0 0 1 0-44z", // roundel
  "M24 1l20 11.5v23L24 47 4 35.5v-23z", // hexagon
  "M6 4h36v28L24 46 6 32z", // pennant
];
/** The event's logo. */
export function Crest({ id, size = 48, dim }: { id: string; size?: number; dim?: boolean }) {
  const a = EV_ART[id]; if (!a) return null; const k = Object.keys(EV_ART).indexOf(id);
  return <svg className="crest" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={dim ? { filter: "grayscale(1)", opacity: .45 } : undefined}>
    <path d={SHAPES[k % 4]} fill={a.c1} stroke={a.c2} strokeWidth="2" /><g transform="translate(12 11.5)" style={{ color: a.c2 }}>{ICON[a.icon]}</g></svg>;
}
const METAL = [["#fff3bf", "#e3ae35", "#8a5a0c"], ["#ffffff", "#b7c2cc", "#5b6873"], ["#ffdcbd", "#c67d40", "#6b3711"], ["#5a665f", "#414c46", "#2b342f"]];
/** What you win: a different award for every event, in gold, silver or bronze. Place 0 is the empty spot in the case. */
export function Award({ id, place, size = 64 }: { id: string; place: Place | 0; size?: number }) {
  const g = useId().replace(/:/g, ""), a = EV_ART[id]; if (!a) return null;
  const [hi, mid, lo] = METAL[place ? place - 1 : 3], fill = `url(#${g})`, c1 = place ? a.c1 : "#333d38", c2 = place ? a.c2 : "#49554e", ln = { stroke: lo, strokeWidth: 1.5, strokeLinejoin: "round" as const };
  const icon = (x: number, y: number, k = 1.25, col = lo) => <g transform={`translate(${x - 12 * k} ${y - 12 * k}) scale(${k})`} style={{ color: col }}>{ICON[a.icon]}</g>;
  const base = (y: number, w = 34) => <><rect x={40 - w / 2} y={y} width={w} height="9" rx="2" fill={c1} /><rect x={40 - w / 2 - 4} y={y + 8} width={w + 8} height="7" rx="2" fill={c1} /><rect x={40 - w / 2 + 5} y={y + 2.5} width={w - 10} height="4" rx="1" fill={mid} /></>;
  const ribbon = <><path d="M18 0h15l9 30-10 8z" fill={c1} stroke={c2} strokeWidth="1.2" /><path d="M62 0H47l-9 30 10 8z" fill={c2} /></>;
  const FORM: Record<string, ReactNode> = {
    medal: <>{ribbon}<circle cx="40" cy="62" r="29" fill={fill} {...ln} /><circle cx="40" cy="62" r="22.5" fill="none" stroke={lo} strokeOpacity=".5" strokeWidth="1.5" />{icon(40, 62)}</>,
    rosette: <><path d="M26 56l-8 38 13-7 7 9 4-36z" fill={c1} /><path d="M54 56l8 38-13-7-7 9-4-36z" fill={c2} />{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={40 + 24 * Math.cos(i * Math.PI / 6)} cy={36 + 24 * Math.sin(i * Math.PI / 6)} r="8.5" fill={i % 2 ? c1 : c2} />)}<circle cx="40" cy="36" r="22" fill={fill} {...ln} />{icon(40, 36, 1.15)}</>,
    shield: <><path d="M8 6h64v50c0 18-16 30-32 38C24 86 8 74 8 56z" fill={place ? "#5b3418" : "#333d38"} /><path d="M17 15h46v40c0 13-11 21-23 28-12-7-23-15-23-28z" fill={fill} {...ln} />{icon(40, 44, 1.35)}</>,
    cup: <><path d="M20 16H8c0 16 6 24 17 26M60 16h12c0 16-6 24-17 26" fill="none" stroke={mid} strokeWidth="5" /><path d="M18 8h44v22c0 17-10 27-22 27S18 47 18 30z" fill={fill} {...ln} /><path d="M36 56h8v14h-8z" fill={mid} {...ln} />{icon(40, 30, 1.15)}{base(70, 36)}</>,
    platter: <><path d="M22 92l8-22h20l8 22z" fill={c1} /><circle cx="40" cy="42" r="37" fill={fill} {...ln} /><circle cx="40" cy="42" r="28" fill="none" stroke={lo} strokeOpacity=".45" strokeWidth="2" />{icon(40, 42, 1.6)}</>,
    jug: <><path d="M54 24c16-2 18 26 0 30" fill="none" stroke={mid} strokeWidth="5" /><path d="M28 6l22-2 4 5-3 9c6 7 8 15 8 24 0 13-8 21-19 21S21 55 21 42c0-9 3-17 9-24z" fill={fill} {...ln} /><path d="M29 17h23" stroke={lo} strokeOpacity=".6" strokeWidth="2" /><path d="M34 62h12v8H34z" fill={mid} {...ln} />{icon(40, 41, 1.05)}{base(70, 34)}</>,
    diamond: <><path d="M12 0h12l18 28-6 6z" fill={c2} /><path d="M68 0H56L38 28l6 6z" fill={c1} /><path d="M40 28l31 34-31 32L9 62z" fill={fill} {...ln} /><path d="M40 38l22 24-22 23-22-23z" fill="none" stroke={lo} strokeOpacity=".45" strokeWidth="1.5" />{icon(40, 62, 1.2)}</>,
    flute: <><path d="M27 5h26l-3 36c-1 9-5 14-10 14s-9-5-10-14z" fill={fill} {...ln} /><circle cx="40" cy="4" r="4" fill={mid} {...ln} /><path d="M27 14C14 14 14 32 29 34M53 14c13 0 13 18-2 20" fill="none" stroke={mid} strokeWidth="4" /><path d="M37 54h6v16h-6z" fill={mid} {...ln} />{icon(40, 25, .850)}{base(70, 30)}</>,
    bottle: <><path d="M46 20c12-4 16 12 6 16" fill="none" stroke={mid} strokeWidth="4.5" /><path d="M33 8h14v14c10 4 17 12 17 25 0 15-10 23-24 23S16 62 16 47c0-13 7-21 17-25z" fill={fill} {...ln} /><rect x="31" y="2" width="18" height="9" rx="2.5" fill={c1} /><rect x="24" y="38" width="32" height="26" rx="4" fill={c1} />{icon(40, 51, .850, c2)}{base(74, 38)}</>,
    stein: <><path d="M57 28h9c8 0 8 30-1 30h-8" fill="none" stroke={mid} strokeWidth="5.5" /><path d="M20 20h38v46H20z" fill={fill} {...ln} /><path d="M16 20c0-9 9-10 12-6 3-9 18-8 19 0 8-4 15 0 14 6z" fill={place ? "#fffaf0" : "#414c46"} stroke={lo} strokeWidth="1" />{icon(39, 43, 1.15)}{base(70, 38)}</>,
    wreath: <>{Array.from({ length: 16 }, (_, i) => { const t = (i / 16) * 6.283; return <ellipse key={i} cx={40 + 28 * Math.cos(t)} cy={44 + 28 * Math.sin(t)} rx="10" ry="4.8" fill={i % 3 === 0 ? c2 : i % 3 === 1 ? c1 : mid} transform={`rotate(${(t * 180) / Math.PI + 62} ${40 + 28 * Math.cos(t)} ${44 + 28 * Math.sin(t)})`} />; })}<circle cx="40" cy="44" r="20" fill={fill} {...ln} /><path d="M30 74l-6 20 16-9 16 9-6-20z" fill={c1} />{icon(40, 44, 1.05)}</>,
    crystal: <><path d="M40 2l24 18v34L40 70 16 54V20z" fill={fill} {...ln} /><path d="M40 2v68M16 20l24 14 24-14M16 54l24-20 24 20" fill="none" stroke={hi} strokeOpacity=".7" strokeWidth="1.3" /><circle cx="40" cy="35" r="15" fill={c1} />{icon(40, 35, .950, c2)}{base(72, 36)}</>,
    pennant: <><path d="M8 5h64" stroke={mid} strokeWidth="6" strokeLinecap="round" /><circle cx="8" cy="5" r="4.500" fill={mid} {...ln} /><circle cx="72" cy="5" r="4.500" fill={mid} {...ln} /><path d="M14 9h52v52L40 88 14 61z" fill={c1} stroke={c2} strokeWidth="2" strokeLinejoin="round" /><path d="M14 9h52v8H14z" fill={c2} /><path d="M21 24h38v33L40 77 21 57z" fill={fill} {...ln} />{icon(40, 45, 1.1)}</>,
    pendant: <><path d="M10 0c0 24 14 30 30 34M70 0c0 24-14 30-30 34" fill="none" stroke={mid} strokeWidth="3.500" strokeDasharray="5 2.500" /><circle cx="40" cy="33" r="6" fill="none" stroke={mid} strokeWidth="3.500" /><path d="M40 38c17 0 27 11 27 25S55 94 40 94 13 77 13 63s10-25 27-25z" fill={fill} {...ln} /><path d="M40 45c12 0 20 8 20 18S51 87 40 87 20 73 20 63s8-18 20-18z" fill={c1} />{icon(40, 66, 1.1, c2)}</>,
    column: <><path d="M40 2l9 18 20 3-14 14 3 20-18-9-18 9 3-20L11 23l20-3z" fill={fill} {...ln} /><path d="M33 48h14l3 22H30z" fill={mid} {...ln} /><circle cx="40" cy="30" r="8" fill={c1} />{icon(40, 30, .500, c2)}{base(70, 40)}</>,
  };
  return <svg className="award" width={size * 80 / 96} height={size} viewBox="0 0 80 96" role="img" aria-label={place ? `${a.award}, ${["gold", "silver", "bronze"][place - 1]}` : `${a.award}, not won yet`}>
    <defs><linearGradient id={g} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={hi} /><stop offset=".45" stopColor={mid} /><stop offset="1" stopColor={lo} /></linearGradient></defs>{FORM[a.form]}</svg>;
}

/** Bonus mode logos, 48 x 48, drawn in the mode's own colors. */
const T = (x: number, y: number, s: string, size: number, extra = {}) => <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="800" fontFamily="system-ui, sans-serif" fill="currentColor" {...extra}>{s}</text>;
const MARK: Record<string, ReactNode> = {
  trial: <>{S("M39 15A18 18 0 1 0 42 24", 3.5)}{P("M44 6v13H31z")}{T(23, 31, "27", 17)}</>,
  arcade: <>{["  #  #  ", " ###### ", "## ## ##", "########", "# #### #", "  #  #  "].flatMap((r, y) => [...r].map((c, x) => c === "#" && <rect key={`${x}-${y}`} x={4 + x * 5} y={9 + y * 5} width="5" height="5" fill="currentColor" />))}</>,
  compete: <>{S("M10 42L30 14M38 42L18 14", 3)}{P("M27 9l8 4-3 5-6-4zM21 9l-8 4 3 5 6-4z")}{P("M15 21h18v6a9 9 0 0 1-18 0z M22 35h4v5h-4z M17 40h14v4H17z")}</>,
  daily: <>{S("M8 11h32v30H8z M8 19h32", 3)}{S("M16 6v8M32 6v8", 3)}{T(24, 38, "3", 19)}</>,
  glow: <><circle cx="24" cy="20" r="11" fill="none" stroke="currentColor" strokeWidth="3" />{S("M24 31v12M18 43h12", 3)}{S("M6 20h3M39 20h3M11 7l2 2M37 7l-2 2", 3)}{[[20, 17], [27, 16], [24, 22]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.7" fill="currentColor" />)}</>,
  frozen: <g transform="scale(2)">{ICON.snow}</g>,
  maple: <>{P("M24 4l4 8 5-3-1 9 8-3-2 6 6 3-10 7 1 5-9-1v10h-4V35l-9 1 1-5-10-7 6-3-2-6 8 3-1-9 5 3z")}</>,
  horizon: <>{P("M10 26a14 14 0 0 1 28 0z")}{S("M4 30h40M9 36h30M15 42h18", 3)}</>,
  invite: <><circle cx="21" cy="26" r="16" fill="none" stroke="currentColor" strokeWidth="3" />{S("M5 26h32M21 10c-9 9-9 23 0 32M21 10c9 9 9 23 0 32", 2)}{P("M33 3h2.5v18H33z M35 4l10 4.5L35 13z")}</>,
  tour: <>{[8, 18, 28, 38].map((x, i) => <g key={x}><circle cx={x} cy={16 - (i === 1 || i === 2 ? 5 : 0)} r="4.5" fill="currentColor" /><path d={`M${x - 5} ${23 - (i === 1 || i === 2 ? 5 : 0)}h10v19h-10z`} fill="currentColor" /></g>)}</>,
  sugar: <>{P("M8 4h32v20c0 11-8 17-16 20C16 41 8 35 8 24z M12 8v7c4-3 8 3 12 0s8 3 12 0V8z M12 20v4c0 2 .3 3.5 1 5 4-3 7 3 11 0s7 3 11 0c.7-1.5 1-3 1-5v-4c-4 3-8-3-12 0s-8-3-12 0z")}</>,
  smash: <><circle cx="24" cy="24" r="19" fill="none" stroke="currentColor" strokeWidth="3" /><circle cx="24" cy="24" r="10" fill="none" stroke="currentColor" strokeWidth="3" />{P("M24 14l3 7 7-3-4 6 6 4-7 1 1 7-6-5-5 5 0-7-7-1 6-4-4-6 7 3z")}</>,
  away: <>{P("M22 3h4v5h13l5 5-5 5H26v3h-4v-3H9l-5-5 5-5h13z")}{S("M24 21v22M15 43h18", 3.5)}{P("M26 24h11l5 4.500-5 4.500H26z")}</>,
  course: <>{S("M16 43V7", 3)}{P("M18 7l17 6.500-17 6.500z")}{S("M6 40c8-9 28-9 36 0", 3)}</>,
  claremont: <>{P("M2 42c6-3 9-14 15-20 4-4 8-3 12 2 4 6 9 13 17 18z")}{S("M22 21V5", 3)}{P("M23 5l13 5-13 5z")}{S("M4 13c4-3 7 3 11 0", 2.5)}</>,
  windsor: <>{P("M24 6l21 12v5H3v-5z")}{P("M7 25h34v17h-8V34a9 7 0 0 0-18 0v8H7z")}{S("M2 44h44", 2.5)}</>,
  springfield: <>{P("M24 3l8 11h-4l7 9h-5l7 10H11l7-10h-5l7-9h-4z")}{P("M21 33h6v5h-6z")}{S("M3 42c8-7 14-4 21-1s13 3 21-3", 2.5)}</>,
  grantham: <>{P("M2 34L16 11l7 10 6-7 17 20z")}{P("M34 3l7 11h-4l6 9h-7v5h-4v-5h-7l6-9h-4z")}{S("M4 40h26M36 40h8M10 45h28", 2.5)}</>,
  granitewake: <>{P("M5 14c2-6 8-5 11-8 5-4 11-2 13 1 5-1 9 2 10 6 3 1 4 4 2 5-9 2-26 2-35 0-3-1-3-3-1-4z")}{S("M24 18c-2 5 1 8-1 14M24 25l7-6", 3.2)}{P("M12 40l5-8 7-2 9 4 5 6z")}{S("M2 44c5-3 9 2 14 0s9 2 14 0 9 2 14 0", 2.5)}</>,
  rosinwood: <>{[0, 72, 144, 216, 288].map((r) => <path key={r} transform={`rotate(${r} 24 24)`} d="M24 23C15 17 15 5 20 3c2 1 3 2 4 4 1-2 2-3 4-4 5 2 5 14-4 20z" fill="currentColor" opacity={r % 144 ? .82 : 1} />)}<circle cx="24" cy="24" r="4.200" fill="#ffd977" />{S("M7 45c6-6 10-9 17-10M41 45c-5-5-9-8-15-9", 2.4)}</>,
  heronbell: <>{P("M22 7c4-3 8-1 8 3 0 5-6 6-6 11 5-2 11 1 14 8-7 3-17 3-20-3-2-6 5-9 5-14 0-2-2-2-3-1L7 14z")}{S("M25 31v9M31 31v9", 2.4)}{S("M4 41c5-3 8 2 13 0M36 41c4-2 6 1 9 0M12 46c6-3 16 3 24 0", 2.4)}</>,
  kettlecrown: <>{P("M8 27L5 9l10 8 9-13 9 13 10-8-3 18z")}{S("M3 34c8-6 13 3 21-1s13 3 21-1M7 42c6-4 11 2 17-1s11 3 17-1", 2.8)}</>,
  gullbreak: <>{P("M3 15c7-6 14-4 19 3 5-9 13-12 22-9-7 1-12 5-15 11-2 4-9 5-12 1-3-4-8-6-14-6z")}{P("M4 45V33l9-4 3 5 6-3 2 6 7-1 3 9z")}{S("M37 38c3-2 5 1 8-1M37 44c3-2 5 1 8-1", 2.4)}</>,
  neonorbit: <><circle cx="24" cy="24" r="10" fill="currentColor" /><ellipse cx="24" cy="24" rx="21" ry="8" transform="rotate(-24 24 24)" fill="none" stroke="currentColor" strokeWidth="3" />{P("M41 7l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z")}</>,
  emberhollow: <>{P("M25 3c2 7 9 9 9 17a10 10 0 0 1-20 0c0-4 2-6 4-9 1 2 2 3 3 3 2-3 1-7 4-11z")}{S("M4 37c7-6 13 3 20-1s13 3 20-1M8 44c6-4 11 2 16-1s10 2 16-1", 2.8)}</>,
  lanternsound: <>{P("M18 14h12l2 15H16z M20 8h8l2 4H18z")}{S("M24 8V4", 2.6)}{S("M9 13l-5-3M8 21H3M39 13l5-3M40 21h5", 2.4)}{S("M3 37c5-3 9 2 14 0s9 2 14 0 9 2 14 0M8 44c4-2 7 1 11 0s7 1 11 0 6 1 10 0", 2.6)}</>,
  mossveil: <>{P("M4 19C4 10 13 4 24 4s20 6 20 15c-3 3-7 3-10 1-3 3-7 3-10 1-3 2-7 2-10-1-3 2-7 2-10-1z")}{P("M21 20h6l1 22h-8z")}{S("M10 24v8M15 24v5M33 24v9M38 23v6", 2.4)}{S("M8 44h32", 2.6)}</>,
  sprucenotch: <>{P("M12 6l7 12h-4l6 11H3l6-11H5z M36 6l7 12h-4l6 11H27l6-11h-4z")}{P("M10 29h4v6h-4z M34 29h4v6h-4z")}{S("M3 41h16l5-6 5 6h16", 2.8)}</>,
  cathedral: <>{P("M2 27L11 8l5 5 4-8 7 14 5-7 14 15z")}{S("M5 34c8-3 12 4 20 2s11 3 18 1", 3)}{S("M12 43c7-3 11 2 18 0", 2.6)}</>,
  suncook: <>{P("M24 3l8 11h-4l7 10h-5l8 11H10l8-11h-5l7-10h-4z")}{P("M21.500 35h5v6h-5z")}{S("M4 40c5-3 8 3 13 1M31 41c5 2 8-4 13-1", 2.6)}</>,
  greyfriar: <>{S("M15 6v27M33 6v27", 2.4)}{P("M16 6l12 4-12 4z M34 6l11 4-11 4z")}{P("M2 42c6-11 14-11 20-6 7-7 17-7 24 6z")}</>,
  blackthorn: <>{S("M7 43C16 34 28 26 41 6", 3)}{S("M17 34l-9-5M24 27l-1-12M30 21l12 2M21 31l9 6", 2.6)}{P("M12 15a4.500 4.500 0 1 0 .01 0z M38 27a5 5 0 1 0 .01 0z")}</>,
  sundial: <>{P("M24 6a11 11 0 0 1 11 11H13A11 11 0 0 1 24 6z")}{S("M6 17h3M39 17h3M11 6l2 2M37 6l-2 2", 2.4)}{P("M2 42V31h7v-6h10v9h5v-5h13v6h9v7z")}</>,
  blastrock: <>{P("M35 3l5 8h-3l5 8H28l5-8h-3z")}{P("M2 43V20h12v7h10v7h11v-8h11v17z")}{S("M7 12l3 3M14 8v4M21 12l-3 3", 2.4)}</>,
  juniperbench: <>{P("M4 31 13 15l7 9 9-13 15 20H4z")}{S("M9 36c9-3 16 3 25 0M14 43h23", 3)}{P("M31 4c0 3 4 5 5 8h-3l4 5h-5v6h-3v-6h-5l4-5h-3c2-4 5-6 6-8Z")}</>,
  burrmeadow: <>{S("M24 3L43 12v17c0 8-11 14-19 17C16 43 5 37 5 29V12z",2)}{P("M24 7l3.2 7.2 7.7-1.9-3.4 7.2 7.3 3.5-7.4 3.4 2.5 7.6-7.2-3.6-2.7 7.7-2.8-7.7-7.3 3.7 2.5-7.6L9 23l7.4-3.5-3.4-7.2 7.7 1.9z M24 18a5 5 0 1 0 0 10 5 5 0 1 0 0-10z")}{S("M12 37q7-4 12 0t12 0",1.5)}</>,
  coyoterun: <>{P("M8 4l12 9 10-3 9-6-2 14 4 8-8 10-11 3-10-8-4-11z M15 15l-3-6 6 6z M31 14l5-5-1 7z M13 23l5 2 2-3z M29 22l2 3 5-2z M19 30l6 5 6-5-6 1z")}{S("M3 43c7-4 13 2 20 0s13-5 22-1", 2.6)}</>,
  kahalashore: <><circle cx="35" cy="11" r="6" fill="currentColor" />{S("M5 32c9-5 13 5 22 0s12-4 16-1M5 39c10-4 13 4 22 0s12-3 16-1",2.5)}{P("M18 29c2-10 2-15-1-20 3 2 7 7 5 20z M17 10C12 4 5 7 3 12c6-2 10-2 14-2z M17 10C15 3 19 1 23 2c-2 4-4 6-6 8z M17 10c7-7 16-3 18 3-8-2-13-3-18-3z M17 10C9 10 6 16 8 22c4-6 7-10 9-12z M17 10c8 0 12 5 12 11-5-5-8-8-12-11z")}</>,
  lynncommon: <>{P("M6 28c4-8 10-12 18-12s14 4 18 12c-6 3-12 2-18 0s-12 3-18 0z")}{S("M24 27V8", 2.6)}{P("M25 8l12 4.5-12 4.5z")}{S("M4 36c6-3 10 3 16 0s10 3 16 0 8 2 8 2M8 43c6-3 10 2 16 0s10 2 16 0", 2.4)}</>,
  cedarshoal: <>{P("M24 3l6 9h-4l6 9h-4l6 9H14l6-9h-4l6-9h-4z")}{P("M22 30h4v6h-4z")}{S("M3 40c5-3 8 2 13 0s8 3 13 0 8 2 16 0", 2.6)}{S("M6 45c5-2 8 2 13 0s9 2 14 0", 2.2)}</>,
  redplainstrace: <>{P("M3 30c8-8 14-8 21-3 6-6 13-7 21-1v6H3z")}{S("M6 40c8-4 14 2 22-1s12-3 16 0", 2.6)}{P("M33 6a7 7 0 1 1 0 14 7 7 0 0 1 0-14z")}{S("M8 36c6 1 10-2 16-1", 2)}</>,
  copperbackridge: <>{P("M2 34 12 16l7 10 8-16 9 14 10 10H2z")}{P("M36 5a6 6 0 1 1 0 12 6 6 0 0 1 0-12z")}{S("M4 40c7-3 12 2 19 0s12 2 21-1", 2.6)}{S("M10 45h28", 2.2)}</>,
  marchwind: <>{S("M4 14c8-6 14 4 22-1s12-2 18 1", 2.8)}{S("M3 22c9-5 15 4 23-1s12-1 19 2", 2.8)}{S("M6 30c7-4 13 3 20-1", 2.6)}{S("M30 44V18", 2.6)}{P("M31 18l12 4.5-12 4.5z")}{S("M22 44h16", 2.4)}</>,
  foxhollowridge: <>{P("M12 3L19 8Q24 6.5 29 8L36 3L37 17L32 25L24 31L16 25L11 17Z M15 8L15 14L18.5 11Z M33 8L29.5 11L33 14Z M15 17L21 20L17.5 22Z M33 17L27 20L30.5 22Z M24 25L21.5 23.5L24 22.5L26.5 23.5Z")}{P("M3 44L13 32L19 38L23 35L29 40L36 30L45 44Z")}</>,
  stoningtonpines: <>{S("M24 3a21 21 0 1 0 0 42 21 21 0 1 0 0-42z", 2.2)}{P("M24 7l7 10h-4l7 10h-5l6 8H13l6-8h-5l7-10h-4z")}{P("M22 35h4v6h-4z")}{P("M11 22l4 6h-2l4 6H5l4-6H7z M37 22l4 6h-2l4 6h-12l4-6h-2z")}{S("M10 34v5M38 34v5", 2)}</>,
  pautipaugridge: <>{P("M2 35l11-17 6 7 10-18 8 13 3-3 6 18z")}{S("M5 40c6-3 11 3 18 0s12-3 20 0M12 45c5-2 9 2 14 0s8-2 12 0", 2.4)}{S("M6 19a5 5 0 0 1 10 0", 2.2)}</>,
  oneidavalley: <>{S("M24 4L44 15v18L24 44 4 33V15z", 2.4)}{P("M24 10c-4 5-4 9 0 12 4-3 4-7 0-12z M17 16c-5 1-6 5-3 9 4-1 5-5 3-9z M31 16c5 1 6 5 3 9-4-1-5-5-3-9z M24 24c-4 4-4 7 0 10 4-3 4-6 0-10z")}{S("M24 21v18M12 34c5-7 8-7 12-3 4-4 7-4 12 3", 2.2)}</>,
  patchwork: <>{S("M24 4a20 20 0 1 0 0 40a20 20 0 1 0 0-40z", 2.6)}{S("M9 13l6 4-2 6 7 3-1 7 5 4-1 7 M24 4l-2 8 6 4-1 7 7 2 1 7 6 3 M27 23l-7 3", 2.2)}{P("M37 3l1.6 4.4L43 9l-4.4 1.6L37 15l-1.6-4.4L31 9l4.4-1.6z")}</>,
  centralmeadow: <>{P("M2 32V21h5v11z M8 32V14h2v-4h2v4h2v18z")}{P("M36 32V19h4v-4h2v4h4v13z")}{P("M22 36h4V25h-4z")}{P("M24 4c4 0 7 3 7 6 4 0 6 3 5 6 3 3 1 8-3 8H15c-4 0-6-5-3-8-1-3 1-6 5-6 0-3 3-6 7-6z M24 9l-3 6h6z")}{P("M29 26h2v10h-2z M31 26l7 2.5-7 2.5z")}{S("M3 38c8-4 14-4 21-1s14 3 21-1", 2.4)}{S("M5 44c9-3 16-3 22-1s11 2 16-1", 2.2)}</>,
  hobesoundpines: <>{S("M3 36V24a21 21 0 0 1 42 0v12", 2)}{P("M16 8l7 10h-4l6 9h-4l5 9H6l5-9h-4l6-9h-4z")}{P("M34 15l5 8h-3l5 7h-3l3 6H27l3-6h-3l5-7h-3z")}{P("M15 35h4v5h-4z M32 35h4v5h-4z")}{S("M3 42c7-4 13 3 21 0s14-3 21 0", 2.5)}{S("M11 46h26", 2)}</>,
  montgomeryoaks: <>{P("M24 3c5 0 5 5 9 5 5 0 6 4 5 7 5 1 6 6 3 9 4 3 1 8-3 8 0 5-5 7-9 5-2 3-8 3-10 0-4 2-9 0-9-5-4 0-7-5-3-8-3-3-2-8 3-9-1-3 0-7 5-7 4 0 4-5 9-5z M23 12h2v23h-2z M15 17l2-1 6 8v3z M33 17l-8 11v-3l6-8z")}{S("M24 37v9M24 43l-7 3M24 42l7 4", 3)}{S("M4 43c4-3 8-3 11-1M33 42c4-2 7-1 11 1", 2)}</>,
  larkspurpines: <g fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"><path d="M4 32 15 16l7 10 9-18 13 24M12 31 15 23l4 6M30 17l1-9 6 11M5 37h38M12 42h24"/><path d="M23 35V16M23 25l-6 6h12l-6-6M23 20l-4 5h8l-4-5" fill="currentColor" strokeWidth="1.3"/><circle cx="39" cy="10" r="3" fill="currentColor" stroke="none"/></g>,
  milehighpark: <>{S("M4 39h40",2.5)}{P("M4 31l11-16 7 10 8-19 14 25z M19 29h5l6-13 6 13h-5l-1-3-2 3z")}{S("M7 38v-7M15 38v-4M35 38v-5M41 38v-8",2.2)}{S("M8 44h32",2.5)}</>,
  aurorameadow: <>{P("M3 27L15 7l8 13 7-9 15 16z")}{S("M5 33c10-5 21-4 38 0M6 40c10-5 23-4 36 0",2.8)}{S("M24 29V13",2.5)}{P("M25 13l11 4-11 4z")}</>,
  redstonemonolith: <>{S("M4 28V24a20 20 0 0 1 40 0v4", 2)}{P("M17 39l3-27 5-8 6 3 2 9-2 23z M24 12l2 0-1 24h-2z")}{P("M5 39l5-12 6-3-1 15z M35 39l1-13 5 3 3 10z")}{S("M3 43c9-4 16 2 23-1s12-2 19 0", 2.6)}</>,
  goldenmesatrace: <>{S("M17 15a7 7 0 0 1 14 0", 2.4)}{S("M24 3v3M13 7l2 2M35 7l-2 2", 2)}{P("M3 31l5-3 4-10h22l5 10 6 3v4H3z M13 23h20v2H12z M10 28h28v2H9z")}{S("M4 40c10-3 15 3 23 0s12-2 17 0", 2.4)}{S("M12 45c8-2 16 2 25-1", 2.2)}</>,
  longleafno2: <>{P("M24 4L29 10L27 10L32 16L29.5 16L34 22L28 22L28 24L20 24L20 22L14 22L18.5 16L16 16L21 10L19 10Z M22.5 24H25.5V36H22.5Z")}{P("M3 43Q11 36 19 41Q27 34 35 40Q41 37 45 41V45H3Z")}</>,
  barrierisland: <>{P("M5 30C12 24 18 26 24 22C30 18 36 22 43 28L43 33L5 33Z")}{S("M24 22V8M24 8L32 11L24 14", 1.6)}{S("M4 38Q12 34 20 38Q28 42 36 38Q41 36 44 38M4 43Q12 39 20 43Q28 47 36 43Q41 41 44 43", 1.8)}</>,
  lakebluffstraits: <>{P("M6 34L14 18L22 26L30 12L42 34Z")}{S("M29 12V4M29 4L36 7L29 10", 1.6)}{S("M4 38Q12 34 20 38Q28 42 36 38Q41 36 44 38M4 43Q12 39 20 43Q28 47 36 43Q41 41 44 43", 1.8)}</>,
  driftlesslido: <>{P("M4 33C10 25 16 29 22 24C28 19 34 26 44 22V40H4Z")}{S("M6 41Q14 38 22 41Q30 44 38 41Q41 40 43 41", 1.8)}{S("M30 22V9M30 9L38 12L30 15", 1.6)}</>,
  kestrelledge: <>{P("M3 41L17 20L23 26L31 12L45 41Z")}{S("M10 41L20 31M22 41L30 27", 1.4)}{P("M24 9C20 5 14 4 8 6C13 7 17 9 20 13C22 13 23 14 24 16C25 14 26 13 28 13C31 9 35 7 40 6C34 4 28 5 24 9Z")}</>,
  tidebell: <>{P("M21 15H27L32 33H16Z M22.600 19L19.400 30H28.600L25.400 19Z")}{P("M24 20C26.400 20 27 22.500 27.600 26H20.400C21 22.500 21.600 20 24 20Z")}{P("M13 33H35L32 38H16Z")}{P("M22 7H26V13H22Z")}{S("M15 12C12.500 9.500 12.500 6 15 3.500M33 12C35.500 9.500 35.500 6 33 3.500", 1.8)}{S("M3 42C8 38.500 12 38.500 17 42S27 45.500 32 42 41 38.500 45 42", 2.2)}</>,
  loonwater: <>{P("M5 31C8 24 15 21 23 21C27 21 29 19 29 15C29 9 33 6 37 7.500L46 12L38 13.500C38 20 39 23 41 26C43 30 39 35 32 35H14C9 35 6 34 5 31Z M34.500 9.800A1.300 1.300 0 1 0 34.500 12.400A1.300 1.300 0 1 0 34.500 9.800Z M29.500 18.500L37.500 17.500V19L29.200 20.200Z")}{S("M3 40C8 37 12 37 17 40S27 43 32 40 41 37 45 40", 2.2)}</>,
  cavalrybend: <>{S("M12 4V44", 3)}{P("M14 6H42L34 14.500L42 23H14Z")}{S("M17 42C24 42 23 34 30 34S38 41 45 37", 3)}</>,
  flintspur: <>{P("M24 3L27 12L35 7L33 16.500L42.500 16L37 24H29.500A5.500 5.500 0 0 0 18.500 24H11L5.500 16L15 16.500L13 7L21 12Z")}{S("M3 32C11 26 17 26 24 31S38 36 45 29", 2.600)}{S("M5 41C13 36 19 36 25 40S37 44 43 39", 2.600)}</>,
  birchfall: <>{S("M24 5C34 11 40 19 38 27C36 35 30 38 24 39C18 38 12 35 10 27C8 19 14 11 24 5Z", 2.6)}{S("M24 12V45M24 21L31 15M24 28L34 21M24 34L32 29M24 21L17 15M24 28L14 21M24 34L16 29", 1.8)}</>,
  woolcomb: <>{P("M24 7C20 3 13 5 13 10C7 10 5 17 9 20C6 24 9 30 14 30C15 39 19 45 24 45C29 45 33 39 34 30C39 30 42 24 39 20C43 17 41 10 35 10C35 5 28 3 24 7ZM17 21Q24 15 31 21C32 32 29 42 24 42C19 42 16 32 17 21Z")}{P("M8 25L1 27Q3 33 11 31ZM40 25L47 27Q45 33 37 31Z")}{S("M20.5 27V28.5M27.5 27V28.5", 2.6)}{S("M22 36L24 38L26 36", 1.6)}</>,
  saltweir: <>{S("M9 6V33M17 6V33M25 6V33M33 6V33M41 6V33", 2.6)}{S("M5 13Q15 17 24 13T43 13", 1.6)}{P("M11 24Q20 15 31 22L38 17V31L31 26Q20 33 11 24Z")}{S("M4 38Q9 34 14 38T24 38T34 38T44 38M9 43Q14 39 19 43T29 43T39 43", 2)}</>,
  tarnbrook: <>{P("M15 31H11L16 24H13L19 16H16L22 6L28 16H25L31 24H28L33 31H24V35H20V31Z")}{P("M35 31H31.5L35 25L33 25L37.500 17L42 25H40L43.500 31H39V35H36V31Z")}{S("M5 38Q11 35 17 38T29 38T43 38M11 43Q17 40 23 43T37 43", 2)}</>,
  marblegate: <>{P("M5 42V18H14V42ZM34 42V18H43V42ZM3 13H16V16H3ZM32 13H45V16H32Z")}{P("M16 31L24 19L32 31V34Q24 27 16 34Z")}{S("M16 41Q24 33 32 41", 1.8)}{P("M9.500 5L12 11H7ZM38.500 5L41 11H36Z")}</>,
  pinedrum: <>{S("M24 4L34 18H29L37 29H11L19 18H14Z", 2.6)}{S("M11 33C11 29 37 29 37 33V40C37 45 11 45 11 40ZM11 33C11 37 37 37 37 33M15 36L19 43L24 37L29 43L33 36", 1.8)}</>,
  coosridge: <>{P("M4 32L14 16L22 24L32 10L44 32Z")}{S("M16 28V20M16 20L12 24M16 20L20 24", 1.6)}{S("M10 40C16 34 20 38 26 33C31 29 35 34 40 30", 1.8)}</>,
  burlcoast: <>{P("M4 30C10 22 16 26 22 20C28 14 34 22 44 18V34H4Z")}{S("M24 20V8M24 8L32 11L24 14", 1.6)}{S("M5 39Q13 35 21 39Q29 43 37 39Q41 37 44 39", 1.8)}</>,
  gatorbasin: <>{P("M3 30c5-7 11-8 17-7 1-4 5-4 6-1 2-3 6-2 7 1 5 0 8 1 13 4 1 3-1 5-4 6-12 4-28 5-39-3z")}{S("M4 39c7-3 11 2 18 0s14-2 22 0", 2.6)}{S("M30 16V5", 2.4)}{P("M31 5l9 3.500-9 3.500z")}</>,
  glidercliffs: <>{P("M3 18L24 6l21 9-20 1z")}{S("M24 9l-3 14M26 14l-4 9M17 23h10", 2)}{P("M45 45V31l-8 1-4 5-7 1-4 7z")}{S("M3 40c5-3 9 2 15 0M3 45c5-2 8 1 13 0", 2.4)}</>,
  steelfurrow: <>{P("M11 6h26l8 36H3z M14.500 11l-1 4c7-2.500 14-2.500 21 0l-1-4z M12.500 19l-1.200 5c8-3 17-3 25.400 0l-1.200-5z M10.300 28l-1.300 6c9-3.500 21-3.500 30 0l-1.300-6z")}</>,
  tradewindridge: <>{S("M4 30a20 20 0 0 1 40 0M11 30a13 13 0 0 1 26 0", 2.800)}{P("M3 40c8-7 14-3 20-7 7-4 14-6 22-5v15H3z")}</>,
  coliseumsands: <>{P("M5 14h38v16H5z M9 18v3h4v-3z M17 18v3h4v-3z M25 18v3h4v-3z M33 18v3h4v-3z M9 24v3h4v-3z M17 24v3h4v-3z M25 24v3h4v-3z M33 24v3h4v-3z")}{S("M9 14V4M24 14V4M39 14V4", 2)}{P("M10 4l6 2-6 2z M25 4l6 2-6 2z M40 4l5 2-5 2z M6 41a18 5 0 1 1 36 0 18 5 0 1 1-36 0z")}</>,
  cogvalley: <>{P("M2 33L17 10l7 9 7-7 15 21z M12 20l3 3 2-3 3 3 2-1-5-8z")}{P("M22 37a6 6 0 0 1 4 0l1-2 3 2-1 2 2 2 2 0v3H15v-3h2l2-2-1-2 3-2z")}</>,
  longfescue: <>{S("M8 44C9 30 11 20 18 8M20 44c0-12 3-22 10-33M32 44c0-10 3-18 9-26", 2.600)}{P("M18 8c4 2 4 6 1 10-4-2-4-6-1-10z M30 11c4 2 4 6 1 10-4-2-4-6-1-10z M41 18c3 2 3 5 1 9-4-2-4-6-1-9z")}</>,
  gravelworks: <>{P("M4 10h40v6H4z M7 16h5v20H7z M17 16h5v20h-5z M27 16h5v20h-5z M37 16h5v20h-5z")}{S("M3 40h42M8 44h32", 2.600)}</>,
  bluegrassfalls: <>{P("M5 16c12-5 26-5 38 0l-3 6H8z")}{S("M12 25v14M18 25v17M24 25v14M30 25v17M36 25v14", 2.800)}{S("M24 13V3", 2.200)}{P("M25 3l9 3-9 3z")}</>,
  slotcanyon: <>{P("M3 4h12l3 10-4 8 5 9-3 13H3z M45 4H34l-5 9 4 9-6 10 4 12h14z")}{S("M24 12v14", 2.200)}{P("M24 12l7 2.500-7 2.500z")}</>,
  mojaveoasis: <>{P("M8 34C14 30 20 36 26 32C32 28 38 34 42 31V40H8Z")}{S("M24 32V16M24 16C18 14 14 18 12 16M24 16C30 13 36 17 38 15M24 16C22 10 18 8 16 9M24 16C27 10 32 8 34 10", 1.7)}<circle cx="36" cy="10" r="3.2" fill="#f7f1e4"/></>,
  rockybend: <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 32 14 17l7 11 8-17 12 21M4 37c7-4 12 4 19 0s13-3 21 0M7 42c7-4 12 4 19 0s10-2 15 0"/><path d="M29 11V5l10 3-10 4M11 25l3-8 4 6M25 20l4-9 5 9"/></g>,
  major: <>{[0, 72, 144, 216, 288].map((r) => <path key={r} transform={`rotate(${r} 24 24)`} d="M24 23C15 17 15 5 20 3c2 1 3 2 4 4 1-2 2-3 4-4 5 2 5 14-4 20z" fill="currentColor" opacity={r % 144 ? .82 : 1} />)}<circle cx="24" cy="24" r="4.200" fill="#ffd977" />{S("M7 45c6-6 10-9 17-10M41 45c-5-5-9-8-15-9", 2.4)}</>,
  brinecrest: <>{S("M23 40c3-10 3-17 0-25", 3.5)}{S("M23 15c-5-6-12-6-16-1M23 15c-7-2-12 2-13 9M23 15c4-7 11-8 16-3M23 15c7-1 12 3 13 10", 3)}{S("M3 42c5-4 9 3 14 0s9 3 14 0 9 3 14 0", 3)}</>,
  island: <>{S("M4 38c5-5 10 5 16 0s11 5 16 0 6 2 8 0", 3)}{P("M10 31a14 8 0 0 1 28 0z")}{S("M24 24V6", 3)}{P("M25 6l12 4.500-12 4.500z")}</>,
  road: <>{P("M8 44L20 8h8l12 36z")}<path d="M24 12v6M24 23v7M24 35v7" stroke="#1d3347" strokeWidth="2.6" fill="none" /></>,
  music: P("M19 9l21-4v28a6.5 6.5 0 1 1-4-6V14l-13 2.500v21a6.5 6.5 0 1 1-4-6z"),
  weekly: <>{P("M13 6h22v12a11 11 0 0 1-22 0z M21 29h6v7h-6z M15 36h18v6H15z")}{S("M13 10H6c0 8 3 11 8 12M35 10h7c0 8-3 11-8 12", 3)}</>,
  club3: <>{S("M10 6l8 30M24 6v30M38 6l-8 30", 3)}{P("M12 35h9v7h-9z M20 35h8v7h-8z M27 35h9v7h-9z")}</>,
  band: <>{P("M4 9h40v8H4z")}<g opacity=".7">{P("M4 21h40v8H4z")}</g><g opacity=".4">{P("M4 33h40v8H4z")}</g></>,
  match: <>{T(24, 32, "VS", 23)}{S("M5 8h38M5 41h38", 3)}</>,
  pass: <>{S("M8 6h16v36H8z", 3)}{S("M13 36h6", 2.5)}{S("M30 17h13M37.500 11l6 6-6 6M43 31H30M35.500 25l-6 6 6 6", 3)}</>,
  skins: <>{[[15, 32], [33, 32], [24, 17]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="10" fill="none" stroke="currentColor" strokeWidth="3" />{T(x, y + 5, "S", 13)}</g>)}</>,
  nassau: <>{P("M5 8h11v32H5z M18.500 8h11v32h-11z M32 8h11v32H32z")}{["F", "B", "18"].map((x, i) => <text key={x} x={10.5 + i * 13.5} y={29} textAnchor="middle" fontSize={x.length > 1 ? 9 : 13} fontWeight="800" fontFamily="system-ui, sans-serif" fill="#5a0f1c">{x}</text>)}</>,
  points: <>{T(24, 30, "+3", 23)}{S("M8 38h32", 3)}{S("M8 8h32", 3)}</>,
  cup: <>{P("M2 40l12-24 8 14 4-7 20 17z M14 16l-3 8 4-2 3 3z")}{S("M24 6v12", 2.5)}{P("M25 5l9 4-9 4z")}</>,
  boards: <>{P("M18 14h12v28H18z M5 22h11v20H5z M32 27h11v15H32z")}</>,
  shuffle: <>{S("M12 5l6 32M24 5v32M36 5l-6 32", 3)}{P("M12 37h24v5H12z")}</>,
  pinhunt: <><circle cx="24" cy="34" r="9" fill="none" stroke="currentColor" strokeWidth="3" />{S("M24 34V5", 3)}{P("M25 5l15 6-15 6z")}</>,
  birdie: <>{P("M4 27c8 0 9-9 17-11 5-1 10 1 12 4l11 2-9 4c-1 9-8 15-17 14l4-6c-7 1-13-2-18-7z")}</>,
  upstream: <>{S("M5 33c6-6 12 6 19 0s13 6 19 0M5 41c6-6 12 6 19 0s13 6 19 0", 3)}{P("M24 4l11 12h-7v10h-8V16h-7z")}</>,
  river: S("M5 14c7-7 13 7 20 0s12 6 18 0M5 25c7-7 13 7 20 0s12 6 18 0M5 36c7-7 13 7 20 0s12 6 18 0", 3.5),
  sunday: <>{S("M15 43V6", 3)}{P("M17 6l24 9-24 9z")}{S("M8 43h15", 3)}</>,
  quick18: T(24, 32, "18", 26), quickF: T(24, 32, "F9", 24), quickB: T(24, 32, "B9", 24),
};
export function ModeMark({ id, size = 40 }: { id: string; size?: number }) {
  if (id === "frozen") return <img className="mode-img" src="frozen-badge.webp" alt="" width={size} height={size} loading="lazy" />;
  return MARK[id] ? <svg className="mode-mark" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">{MARK[id]}</svg> : null;
}

/** The settings gear. */
export const Gear = ({ size = 25 }: { size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" d="M10.34 5.10L10.44 2.12L13.56 2.12L13.66 5.10L15.71 5.95L17.88 3.91L20.09 6.12L18.05 8.29L18.90 10.34L21.88 10.44L21.88 13.56L18.90 13.66L18.05 15.71L20.09 17.88L17.88 20.09L15.71 18.05L13.66 18.90L13.56 21.88L10.44 21.88L10.34 18.90L8.29 18.05L6.12 20.09L3.91 17.88L5.95 15.71L5.10 13.66L2.12 13.56L2.12 10.44L5.10 10.34L5.95 8.29L3.91 6.12L6.12 3.91L8.29 5.95ZM12 8.700a3.300 3.300 0 1 0 0 6.600a3.300 3.300 0 1 0 0-6.600Z" /></svg>;
