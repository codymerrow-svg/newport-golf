// A swipe up to leave the game starts on the HIT button. These tell a swipe from a tap, so leaving never costs a shot.
import { useEffect, useRef } from "react";
import type { PointerEvent as Touch } from "react";

/** Watches the finger that just landed on HIT. `undo` runs if the phone takes the touch for itself, or, on the tap that starts a swing, if the finger slides up. */
export function watchTouch(e: Touch, starts: boolean, undo: () => void): void {
  const id = e.pointerId, x = e.clientX, y = e.clientY, t = performance.now(), on = new AbortController(), o = { signal: on.signal, capture: true };
  const back = () => { on.abort(); undo(); };
  window.addEventListener("pointercancel", (q) => { if (q.pointerId === id) back(); }, o);
  window.addEventListener("pointerup", (q) => { if (q.pointerId === id) on.abort(); }, o);
  if (starts) window.addEventListener("pointermove", (q) => { if (q.pointerId === id && performance.now() - t < 700 && y - q.clientY > 20 && y - q.clientY > Math.abs(q.clientX - x)) back(); }, o);
}
/** Calls off a swing in progress when the game goes to the background. Otherwise it would finish by itself on the way back in. */
export function useCallOff(swinging: boolean, undo: () => void): void {
  const f = useRef(undo); f.current = undo;
  useEffect(() => {
    if (!swinging) return; const on = new AbortController(), go = () => f.current(), o = { signal: on.signal };
    document.addEventListener("visibilitychange", () => { if (document.hidden) go(); }, o); window.addEventListener("pagehide", go, o); window.addEventListener("blur", () => { if (!document.hasFocus()) go(); }, o);
    return () => on.abort();
  }, [swinging]);
}
