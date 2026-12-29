// Quick lines friends can send each other. Only the number of a line travels, so nobody can send anything that isn't here.
export const SAY: { id: string; name: string; lines: string[] }[] = [
  { id: "nice", name: "Nice", lines: ["That's a dart!", "Pure contact.", "What a read.", "Laser straight!", "Right on the money.", "That swing was smooth.", "You cooked that one.", "Flag hunting!", "Great touch.", "That's how it's done."] },
  { id: "needle", name: "Trash talk", lines: ["Scenic route?", "Nice tour of the rough.", "The trees say thanks.", "That's a long way around.", "Wrong zip code.", "Even the cart is worried.", "Sandcastle time?", "That ball has plans.", "The pin misses you.", "Creative club choice."] },
  { id: "nerves", name: "Pressure", lines: ["No pressure. None.", "The fairway awaits.", "Big swing energy.", "Can you stick it?", "Time to make a move.", "Show me the line.", "Make this one count.", "Don't blink.", "Deep breath, big moment.", "Let's see that tempo."] },
  { id: "after", name: "After", lines: ["Good match!", "Well played.", "Run it back?", "That was a battle.", "Respect earned.", "Great round together.", "Next round is mine.", "See you on the first.", "What a finish!", "Till the next tee."] },
];
export const lineOf = (n: number): string => SAY[Math.floor(n / 10)]?.lines[n % 10] ?? "";
const MUTE = "newport-h2h-mute";
export const muted = (): boolean => { try { return localStorage.getItem(MUTE) === "1"; } catch { return false; } };
export const setMuted = (on: boolean): void => { try { if (on) localStorage.setItem(MUTE, "1"); else localStorage.removeItem(MUTE); } catch { /* this visit only */ } };
