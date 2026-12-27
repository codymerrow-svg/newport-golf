// The message line inside the top card. It takes over the small bottom row for a few seconds after a shot: first what happened,
// then why, then the commentary, one line at a time. Nothing sits on the map, and nothing is ever cut off: long text becomes more lines.
import { useEffect, useMemo, useState } from "react";

export interface Msg { text: string; why?: string; call?: string }
interface Frame { t: string; k: "what" | "why" | "call" }
const FONT = { what: "600 14px", why: "700 14px", call: "italic 500 14px" } as const;
let pen: CanvasRenderingContext2D | null = null;
export function widthOf(t: string, k: Frame["k"]): number {
  try { pen ??= document.createElement("canvas").getContext("2d"); if (!pen) return t.length * 7.4; pen.font = `${FONT[k]} Inter, system-ui, sans-serif`; return pen.measureText(t).width; } catch { return t.length * 7.4; }
}
/** Room for one line inside the top card, less the Hide link when it shows. */
export const lineRoom = (hide = false): number => Math.min(innerWidth, matchMedia("(orientation: landscape) and (max-height: 500px)").matches ? 360 : 9999) - 46 - (hide ? 44 : 0);
/** Break text at sentences, then at dots, then at words, and pack as much as fits on each line. */
export function pack(text: string, k: Frame["k"], room: number, measure = widthOf): string[] {
  const out: string[] = []; let cur = "";
  const add = (x: string, join: string) => { const n = cur ? cur + join + x : x; if (measure(n, k) <= room) cur = n; else { if (cur) out.push(cur); cur = x; } };
  for (const s of text.match(/[^.!?]+(?:[.!?]+["”’]?(?=\s|$)|$)|[.!?]+/g) ?? [text]) {
    const x = s.trim(); if (!x) continue;
    if (measure(x, k) <= room) { add(x, " "); continue; }
    for (const part of x.split(" · ")) { if (measure(part, k) <= room) add(part, cur && !/[.!?]$/.test(cur) ? " · " : " "); else for (const w of part.split(" ")) add(w, " "); }
  }
  if (cur) out.push(cur); return out;
}
/** The hole number, par and yardage are already on the card, so a new hole goes straight to the line about it. */
const intro = /^Hole \d+, par \d, [\d,]+ yards\.\s*/;
export function frames(m: Msg, hide: boolean, measure = widthOf, width = lineRoom): Frame[] {
  const hole = intro.test(m.text), what = hole ? "" : m.text, call = (hole ? m.text.replace(intro, "") : m.call ?? "").trim();
  const q = call ? pack(call, "call", width(hide) - 14, measure).map((t, i, a) => ({ t: `${i ? "" : "“"}${t}${i === a.length - 1 ? "”" : ""}`, k: "call" as const })) : [];
  return [...(what ? pack(what, "what", width(), measure).map((t) => ({ t, k: "what" as const })) : []), ...(m.why ? pack(m.why, "why", width(), measure).map((t) => ({ t, k: "why" as const })) : []), ...q];
}
export const hold = (t: string): number => Math.max(1700, Math.min(3000, 900 + t.length * 45));

export function HudSay({ msg, hide, onFrame, done }: { msg: Msg; hide: boolean; onFrame: (k: Frame["k"] | null) => void; done: () => void }) {
  const list = useMemo(() => frames(msg, hide), []), [i, setI] = useState(0), f = list[i];
  useEffect(() => { if (!f) { onFrame(null); done(); return; } onFrame(f.k); const t = setTimeout(() => setI(i + 1), hold(f.t)); return () => clearTimeout(t); }, [i]);
  useEffect(() => () => onFrame(null), []);
  return f ? <span key={i} className={`hud-say ${f.k}`} aria-hidden="true">{f.t}</span> : null;
}
