// A swipe up to leave the game starts on the HIT button. These tell a swipe from a tap, so leaving never costs a shot.
import { useEffect, useRef } from "react";
import type { KeyboardEvent as Key, MouseEvent as Click, PointerEvent as Touch } from "react";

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
/** A second touch this soon after the last is a bounced finger or the other thumb, never a new tap. */
const BOUNCE = 100;
/** After the ball stops, someone still hammering HIT has to let up this long before the next shot can start. */
const REST = 350;
/** The HIT button. One touch, click or key press is one tap, counted when it goes down on the meter and when it lifts with one tap.
 *  A touch that began while the button was off (the ball in the air) counts for nothing. */
export function useHit({ meter, off, swinging, tap, undo }: { meter: boolean; off: boolean; swinging: boolean; tap: (at: number) => void; undo: () => void }) {
  const last = useRef(-1e9), live = useRef(false), wild = useRef(-1e9), box = useRef<HTMLButtonElement>(null), keys = useRef(false), now = useRef({ off, swinging }); now.current = { off, swinging };
  useEffect(() => { if (!off && keys.current) box.current?.focus(); }, [off]); // a button that goes off loses its place, and keyboard players had to find it again after every shot
  // A button that is off hears nothing, so these are watched from the page.
  useEffect(() => {
    const f = (e: PointerEvent) => { const r = box.current?.getBoundingClientRect(); if (r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom && now.current.off) { wild.current = performance.now(); live.current = false; } };
    window.addEventListener("pointerdown", f, true); return () => window.removeEventListener("pointerdown", f, true);
  }, []);
  /** Is this a tap? `touch` is false for a key or a screen reader. */
  const ok = (at: number, touch: boolean): boolean => {
    if (at - last.current < BOUNCE) return false;
    if (touch && !now.current.swinging && at - wild.current < REST) { wild.current = at; return false; }
    last.current = at; return true;
  };
  return {
    ref: box,
    onPointerDown: (e: Touch) => { if (e.button) return; keys.current = false; const good = ok(e.timeStamp, true); live.current = good && !meter; if (!meter || !good) return; watchTouch(e, !swinging, undo); tap(e.timeStamp); },
    // detail is 0 when the click came from a key or a screen reader rather than a finger
    onClick: (e: Click) => { if (e.detail === 0) { if (ok(e.timeStamp, false)) tap(e.timeStamp); return; } if (meter || !live.current) return; live.current = false; tap(e.timeStamp); },
    onKeyDown: (e: Key) => { if (e.key !== " " && e.key !== "Enter") return; e.preventDefault(); keys.current = true; if (!e.repeat && ok(e.timeStamp, false)) tap(e.timeStamp); },
    onKeyUp: (e: Key) => { if (e.key === " ") e.preventDefault(); },
  };
}
