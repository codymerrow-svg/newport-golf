// Caddie personality: one short line after the moments that matter. Never advice that changes the read.
export const CADDIES = [
  { id: "walt", name: "Walt", about: "Calm. Forty years on the bag." },
  { id: "dee", name: "Dee", about: "All energy, all the time." },
  { id: "murph", name: "Murph", about: "Dry. Means well." },
  { id: "off", name: "Off", about: "No comments." },
] as const;
export type CaddieId = (typeof CADDIES)[number]["id"];
export type Moment = "ace" | "eagle" | "birdie" | "par" | "bogey" | "blowup" | "water" | "trees" | "sand" | "ob" | "close";
const L: Record<Exclude<CaddieId, "off">, Record<Moment, string[]>> = {
  walt: {
    ace: ["Forty years, and that never gets old."], eagle: ["That's one you'll remember."], birdie: ["Nicely done. Same again.", "Good hole. Stay patient."],
    par: ["Par's a good score here.", "On to the next."], bogey: ["It's one shot. Let it go.", "Plenty of holes left."], blowup: ["Leave that one on the green."],
    water: ["It happens. Take your drop and find grass."], trees: ["Get it back in play first."], sand: ["Just splash it out."], ob: ["Smooth swing next time. No hurry."], close: ["That'll do nicely."],
  },
  dee: {
    ace: ["ACE! ACE! I'm calling everyone!"], eagle: ["EAGLE! Are you kidding me?!"], birdie: ["BIRDIE! Let's go!", "Yes! Keep the foot down!"],
    par: ["Solid! Birdie's next!", "Love it, easy par!"], bogey: ["Shake it off, we're getting it back!", "Next hole is OURS!"], blowup: ["Forget it ever happened! Fresh start!"],
    water: ["Splash! Whatever, big recovery coming!"], trees: ["Hero shot time! Or, you know, the safe one!"], sand: ["Sandy save, let's do it!"], ob: ["Reload! This one's perfect!"], close: ["Ooooh, kick-in range!"],
  },
  murph: {
    ace: ["Well. I had nothing to do with that."], eagle: ["Don't tell the handicap committee."], birdie: ["Who are you and where's my golfer?", "I'll allow it."],
    par: ["Suspiciously competent.", "Adequate."], bogey: ["The scenic route.", "I've seen worse. Today, actually."], blowup: ["We'll call that a practice hole."],
    water: ["The fish send their regards."], trees: ["Ah. Nature."], sand: ["Bring a towel?"], ob: ["That one belongs to the neighbors now."], close: ["Even I could make that."],
  },
};
export function caddieLine(who: CaddieId, m: Moment | null, r: () => number = Math.random): string { if (who === "off" || !m) return ""; const a = L[who][m]; return a[Math.floor(r() * a.length)]; }
export function moment(o: { holed: boolean; score: number; par: number; lie: string; toCupYd: number; putt: boolean; penalty: number }): Moment | null {
  if (o.holed) { const d = o.score - o.par; return o.score === 1 ? "ace" : d <= -2 ? "eagle" : d === -1 ? "birdie" : d === 0 ? "par" : d === 1 ? "bogey" : "blowup"; }
  if (o.lie === "water" || o.lie === "ob" || o.lie === "trees" || o.lie === "sand") return o.lie;
  return !o.putt && o.lie === "green" && o.toCupYd < 2.7 ? "close" : null;
}
