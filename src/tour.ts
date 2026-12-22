import { Club, DEFAULT_CLUBS } from "./engine/engine";

// PGA Tour bonus: four made-up tour pros, loosely inspired by real playing styles. Names and stories are fiction.
export interface Pro { name: string; nick: string; bio: string; carry: number; driver: number; disp: number; wedge: number; putt: number; color: string; accent: string; }
export const PROS: Pro[] = [
  { name: "Brock Duchamp", nick: "The Mad Scientist", color: "#0b4fae", accent: "#c8ff3d",
    bio: "Physics-degree bomber with single-length irons and a protractor in his bag. Biggest driver on tour, a little wild.",
    carry: 1.12, driver: 1.24, disp: 1.12, wedge: 1.0, putt: 1.0 },
  { name: "Ronan McAllister", nick: "The Holywood Kid", color: "#0f7a53", accent: "#ffe27a",
    bio: "Effortless high draws, the prettiest swing in golf. Long and straight off the tee, a touch streaky with the wedges.",
    carry: 1.1, driver: 1.16, disp: 0.86, wedge: 1.1, putt: 1.05 },
  { name: "Ty Woodward", nick: "The Closer", color: "#a81e2d", accent: "#ffffff",
    bio: "Fifteen-time champion in a red Sunday shirt. Surgical irons, stingers on demand and the best short game alive.",
    carry: 1.08, driver: 1.08, disp: 0.74, wedge: 0.7, putt: 0.85 },
  { name: "Scotty Shepherd", nick: "The Machine", color: "#5a3a9e", accent: "#7df0ff",
    bio: "World No. 1 who never seems to miss a fairway or a green. Odd footwork, boring golf, unreal results.",
    carry: 1.07, driver: 1.1, disp: 0.66, wedge: 0.85, putt: 0.95 },
];
const WEDGE_IDS = ["PW", "GW", "SW", "LW"];
/** The pro's bag: the stock set stretched to tour length, with the pro's own accuracy. */
export function proBag(i: number): Club[] {
  const p = PROS[i];
  return DEFAULT_CLUBS.map((c) => {
    if (c.id === "P") return { ...c, disp: c.disp * p.putt };
    const k = c.id === "D" ? p.driver : p.carry;
    const d = WEDGE_IDS.includes(c.id) ? p.wedge : p.disp;
    return { ...c, carry: Math.round(c.carry * k), disp: c.disp * d };
  });
}
export const tourPro = (id: string): number => { const m = /^tour-(\d)-/.exec(id); return m ? Number(m[1]) : -1; };
