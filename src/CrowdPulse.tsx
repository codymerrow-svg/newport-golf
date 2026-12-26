import { useEffect } from "react";
import { playCrowd } from "./audio";
import type { Moment, Reaction } from "./crowd";

/** One slow beat per level. Always well under three a second, so nothing flashes fast. */
export const BEAT = [0, 1300, 1000, 760];
/** Glow and rings at the edges of the screen. The map itself thumps through .crowd-N on the app. */
export function Crowd({ m, burst, sound }: { m: Moment; burst: { kind: Reaction; big: number; key: number } | null; sound: boolean }) {
  useEffect(() => {
    if (!sound || !m.level) return;
    const go = () => playCrowd(document.hidden ? 0 : m.level, BEAT[m.level]); go(); document.addEventListener("visibilitychange", go);
    return () => { document.removeEventListener("visibilitychange", go); playCrowd(0); };
  }, [m.level, sound]);
  return <div className="crowd" data-level={m.level} aria-hidden="true">{m.level > 0 && <><i /><i /><i /></>}{burst?.kind && <b key={burst.key} className={`${burst.kind} big-${burst.big}`} />}</div>;
}
export function CrowdLine({ m }: { m: Moment }) { return <span className="crowd-line"><i aria-hidden="true"><u /><u /><u /></i>{m.why}</span>; }
