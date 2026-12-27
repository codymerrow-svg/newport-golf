import { useEffect } from "react";
import type { CelebrationTier } from "./MapCanvas";

export type Cheer = { tier: CelebrationTier; title: string; sub: string; key: number };
/** Confetti for a birdie, confetti and a badge for an eagle or better. Pars get nothing: the top card already says it. */
export function cheerFor(score: number | null | undefined, par: number, hole: number): Cheer | null {
  if (score == null || score >= par) return null;
  const key = Date.now(), sub = `Hole ${hole}`;
  if (score === 1) return { tier: "ace", title: "Hole in one!", sub, key };
  const d = score - par;
  return d <= -3 ? { tier: "eagle", title: "Albatross!", sub, key } : d === -2 ? { tier: "eagle", title: "Eagle!", sub, key } : { tier: "birdie", title: "", sub, key };
}

function PineSeal() {
  return <svg width="46" height="46" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="29" fill="#0d261a" stroke="#f2cf66" strokeWidth="3" />
    <path d="M32 11 L42 26 H36.500 L45 40 H19 L27.500 26 H22 Z" fill="#5fe08c" />
    <rect x="29.500" y="40" width="5" height="9" fill="#d4a359" />
  </svg>;
}

export function CheerBadge({ c, done }: { c: Cheer; done: () => void }) {
  useEffect(() => { const t = window.setTimeout(done, c.tier === "ace" ? 3400 : c.tier === "eagle" ? 2600 : 1800); return () => window.clearTimeout(t); }, [c.key]); // eslint-disable-line react-hooks/exhaustive-deps
  return c.title ? <button type="button" className="cheer" aria-label={`${c.title} ${c.sub}. Tap to close.`} onClick={done}>{c.tier === "ace" && <PineSeal />}<span><b>{c.title}</b><small>{c.sub}</small></span></button> : null;
}
