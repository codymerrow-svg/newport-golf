// The color behind a player's name on match scoreboards. Everyone picks a first and a second choice, so two friends never share one.
import { useState } from "react";
import type { Duel } from "./duel";

export const BANDS: [string, string][] = [["Red", "#d81f46"], ["Magenta", "#c2185b"], ["Purple", "#7b2fa8"], ["Indigo", "#3f3fbf"], ["Blue", "#1565a8"], ["Teal", "#0b747e"], ["Green", "#0f6b3c"], ["Olive", "#55710f"], ["Gold", "#8f5b00"], ["Orange", "#b84a16"], ["Brown", "#6b4530"], ["Slate", "#3b4654"]];
export type Band = [number, number];
const SEATS = [0, 4, 6, 9], KEY = "newport-band";
const ok = (b: unknown): b is Band => Array.isArray(b) && b.length === 2 && b.every((x) => Number.isInteger(x) && x >= 0 && x < BANDS.length);
export const okBand = ok;
export const bandHex = (i: number): string => BANDS[i][1];
export function myBand(): Band | undefined { try { const b = JSON.parse(localStorage.getItem(KEY) || "null") as unknown; return ok(b) ? b : undefined; } catch { return undefined; } }
export function setMyBand(b: Band): void { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch { /* this visit only */ } }
/** One color per seat. People who chose go first, in seat order; a taken color falls to their second choice, then to any free one. */
export function bandsOf(d: Pick<Duel, "players">): string[] {
  const out: number[] = [], used = new Set<number>(), give = (i: number, wish: number[]) => { const c = [...wish, ...SEATS, ...BANDS.keys()].find((x) => !used.has(x))!; used.add(c); out[i] = c; };
  d.players.forEach((p, i) => { if (p.band) give(i, p.band); }); d.players.forEach((p, i) => { if (!p.band) give(i, [SEATS[i]]); });
  return out.map((c) => BANDS[c][1]);
}
export function BandPick({ value, set, name }: { value: Band; set: (b: Band) => void; name: string }) {
  const [which, setWhich] = useState<0 | 1>(0);
  return <div className="band-pick"><div className="seg duel-seg" role="group" aria-label="Which choice">{(["First choice", "Second choice"] as const).map((l, i) => <button key={l} type="button" className={which === i ? "on" : ""} aria-pressed={which === i} onClick={() => setWhich(i as 0 | 1)}>{l}</button>)}</div>
    <div className="band-grid" role="group" aria-label={which ? "Second choice" : "First choice"}>{BANDS.map(([l, c], i) => { const other = value[1 - which] === i; return <button key={l} type="button" aria-label={l} aria-pressed={value[which] === i} className={value[which] === i ? "sel" : ""} style={{ background: c }} onClick={() => set(which ? (other ? [value[1], i] : [value[0], i]) : (other ? [i, value[0]] : [i, value[1]]))}>{other ? (which ? "1st" : "2nd") : ""}</button>; })}</div>
    <div className="tower duel-strip band-show" aria-hidden="true"><span style={{ background: BANDS[value[0]][1] }}><i /><em>{name || "You"}</em><b>-2</b></span></div>
    <p className="muted small">If a friend already has your first choice in a match, you get your second one there.</p></div>;
}
/** The page under Multiplayer. */
export function BandSheet({ name }: { name: string }) {
  const [b, setB] = useState<Band>(myBand() ?? [0, 4]);
  return <div className="duel"><p className="small">Friends see this band behind your name on match scoreboards. It starts with your next match.</p><BandPick value={b} name={name} set={(x) => { setB(x); setMyBand(x); }} /></div>;
}
