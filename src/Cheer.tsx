import { useEffect } from "react";
import { Show, type ShowKind } from "./Show";

export type Cheer = { kind: ShowKind; title: string; sub: string; key: number };
/** An eagle, an albatross or a hole in one gets a celebration. Anything else gets nothing: the top card already says it. */
export function cheerFor(score: number | null | undefined, par: number, hole: number, yards = 0): Cheer | null {
  if (score == null || score > par - 2 && score !== 1) return null;
  const key = Date.now(), sub = `Hole ${hole}` + (score === 1 && yards ? `, ${Math.round(yards)} yards` : "");
  return score === 1 ? { kind: "ace", title: "Hole in one!", sub, key } : score - par <= -3 ? { kind: "albatross", title: "Albatross!", sub, key } : { kind: "eagle", title: "Eagle!", sub, key };
}

function PineSeal() {
  return <svg width="46" height="46" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="29" fill="#0d261a" stroke="#f2cf66" strokeWidth="3" />
    <path d="M32 11 L42 26 H36.500 L45 40 H19 L27.500 26 H22 Z" fill="#5fe08c" />
    <rect x="29.500" y="40" width="5" height="9" fill="#d4a359" />
  </svg>;
}

/** With reduced motion on, a still badge takes the place of the animation. */
function Badge({ c, done }: { c: Cheer; done: () => void }) {
  useEffect(() => { const t = window.setTimeout(done, c.kind === "ace" ? 3400 : 2600); return () => window.clearTimeout(t); }, [c.key]); // eslint-disable-line react-hooks/exhaustive-deps
  return <button type="button" className="cheer" aria-label={`${c.title} ${c.sub}. Tap to close.`} onClick={done}>{c.kind === "ace" && <PineSeal />}<span><b>{c.title}</b><small>{c.sub}</small></span></button>;
}
export function Celebrate({ c, sound, done }: { c: Cheer; sound: boolean; done: () => void }) {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? <Badge key={c.key} c={c} done={done} /> : <Show key={c.key} kind={c.kind} sub={c.sub} sound={sound} done={done} />;
}
