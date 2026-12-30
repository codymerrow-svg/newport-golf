// Slow scenery over the hole map: the flag, cloud shadows, light on water and rain. It has its own see-through canvas, so nothing here
// can touch a shot. It stops for reduced motion, a hidden page or a slow phone, and the plain map is what's left.
import { useEffect, useRef } from "react";
import { drawSky } from "./patch-weather";
import { lieAt, type Geo, type Pt } from "./engine/engine";

export interface Stage { W: number; H: number; dpr: number; s: number; key: string; g: Geo; green: boolean; night: boolean; frozen: boolean; toWorld: (x: number, y: number) => Pt; /** Top of the flagstick, or null while the flag is out. */ flag: [number, number] | null; color: string; /** Which way the air moves on screen (unit), and how fast. */ air: [number, number]; mph: number; gust: number; /** Patchwork Planet: the kind of weather on this world. */ sky?: string; }
const MAX_GLINTS = 80;
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const calm = (): boolean => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

let cloudArt: HTMLCanvasElement | null = null;
/** One soft cloud shadow, blurred once and reused. */
function cloud(): HTMLCanvasElement {
  if (cloudArt) return cloudArt; const c = document.createElement("canvas"); c.width = 320; c.height = 200; const x = c.getContext("2d")!;
  for (const [a, b, r] of [[105, 105, 78], [165, 82, 74], [215, 112, 72], [150, 125, 70], [72, 118, 50], [252, 100, 46]]) { const g = x.createRadialGradient(a, b, r * .25, a, b, r); g.addColorStop(0, "rgba(8,28,18,.3)"); g.addColorStop(1, "rgba(8,28,18,0)"); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); }
  return cloudArt = c;
}
/** The cloth: hangs in still air, streams out and snaps as the wind picks up, and always points downwind. */
export function drawFlag(x: CanvasRenderingContext2D, [px, py]: [number, number], color: string, air: [number, number], mph: number, t: number) {
  const pull = Math.min(1, mph / 13), L = 15, dir = air[0] < -.12 ? -1 : 1, reach = Math.max(.45, Math.abs(air[0])) * (.35 + .65 * pull), sag = (1 - pull) * 8, n = 7, top: number[][] = [], low: number[][] = [];
  for (let i = 0; i <= n; i++) { const u = i / n, wave = Math.sin(t * (3 + mph * .55) - u * 5) * u * (.7 + pull * 1.5), a = px + dir * L * reach * u, b = py + sag * u * u + wave; top.push([a, b + u * 3.4]); low.push([a, b + 10 - u * 3.4]); }
  x.fillStyle = color; x.beginPath(); [...top, ...low.reverse()].forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill();
}

export default function Ambient({ stage, live, on, rain }: { stage: React.RefObject<Stage | null>; /** True while this draws the flag. */ live: React.MutableRefObject<boolean>; on: boolean; rain: boolean }) {
  const ref = useRef<HTMLCanvasElement | null>(null), props = useRef({ rain }); props.current = { rain };
  useEffect(() => {
    const cv = ref.current, x = cv?.getContext("2d"); if (!cv || !x || !on || calm()) { live.current = false; return; }
    let id = 0, last = 0, slow = 0, frames = 0, glints: number[][] = [], seen = "", made = "", since = 0, stopped = false;
    const stop = () => { stopped = true; live.current = false; cancelAnimationFrame(id); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); window.dispatchEvent(new Event("newport-redraw")); };
    const tick = (now: number) => {
      if (stopped) return; id = requestAnimationFrame(tick); if (now - last < (props.current.rain || stage.current?.sky ? 40 : 62) || document.hidden) return; last = now; const S = stage.current; if (!S) return; const t0 = performance.now();
      try {
        const d = Math.min(1.5, S.dpr), w = Math.round(S.W * d), h = Math.round(S.H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = S.W + "px"; cv.style.height = S.H + "px"; }
        x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, S.W, S.H); const t = now / 1000, wet = props.current.rain && !S.frozen && !S.sky;
        // find the water once the map has settled, never while it's being dragged
        if (S.key !== seen) { seen = S.key; since = now; glints = []; } else if (made !== seen && now - since > 220) {
          made = seen; const all: number[][] = [], step = 17; if (!S.frozen) for (let a = 4; a < S.W; a += step) for (let b = 60; b < S.H - 60; b += step) { const k = a * 7.3 + b * 3.1, p = a + hash(k) * step, q = b + hash(k + 1) * step, len = 4 + hash(k + 2) * 7; if (lieAt(S.g, S.toWorld(p, q)) === "water") all.push([p, q, hash(k + 3) * 6.28, len, lieAt(S.g, S.toWorld(p + len, q)) === "water" && lieAt(S.g, S.toWorld(p - 2, q)) === "water" ? 1 : 0]); }
          const keep = Math.min(1, MAX_GLINTS / Math.max(1, all.length)); glints = all.filter((_, i) => hash(i + 5) < keep);
        }
        if (wet) { x.fillStyle = "rgba(20,38,52,.13)"; x.fillRect(0, 0, S.W, S.H); }
        else if (!S.green && !S.night && !S.frozen && !S.sky) { // clouds sail with the wind; none on the putting view, where shade could be read as slope
          const art = cloud(), v = 5 + S.mph * 1.6; for (let i = 0; i < 3; i++) { const size = 1 + hash(i + 40) * .6, cw = 320 * size, ch = 200 * size, spanX = S.W + cw * 2, spanY = S.H + ch * 2, a = (((hash(i + 1) * spanX + S.air[0] * v * t) % spanX) + spanX) % spanX - cw, b = (((((i + hash(i + 9)) / 3) * spanY + S.air[1] * v * t) % spanY) + spanY) % spanY - ch; x.drawImage(art, a, b, cw, ch); }
        }
        x.lineCap = "round"; x.lineWidth = 1.3; x.strokeStyle = S.night ? "#9fc4ff" : "#fff";
        for (const [a, b, ph, len, ok] of glints) {
          if (wet) { const r = (t * .9 + ph) % 1.4; if (r < 1) { x.globalAlpha = .55 * (1 - r); x.beginPath(); x.ellipse(a, b, 1 + r * 5, .6 + r * 2.6, 0, 0, 7); x.stroke(); } continue; }
          const k = Math.sin(t * .9 + ph); if (k <= 0) continue; x.globalAlpha = k * (S.night ? .3 : .5); const l = ok ? len * (.5 + k * .5) : 1.5; x.beginPath(); x.moveTo(a, b); x.lineTo(a + l, b); x.stroke();
        }
        x.globalAlpha = 1;
        if (S.sky) drawSky(x, S.sky, S, t);
        if (S.flag) { const g = S.mph + (S.gust - S.mph) * Math.max(0, Math.sin(t * .7) * Math.sin(t * .23 + 1)); drawFlag(x, S.flag, S.color, S.air, g, t); }
        if (wet) { // short slanted streaks, thinner over a putt
          const n = S.green ? 34 : 70, lean = S.air[0] * Math.min(7, S.mph * .5); x.lineWidth = 1; x.strokeStyle = `rgba(222,238,250,${S.green ? .28 : .42})`; x.beginPath();
          for (let i = 0; i < n; i++) { const v = 460 + hash(i) * 240, b = ((t * v + hash(i + 200) * 2000) % (S.H + 60)) - 30, a = ((hash(i + 90) * (S.W + 80) + b * lean / 16) % (S.W + 80) + S.W + 80) % (S.W + 80) - 40; x.moveTo(a, b); x.lineTo(a + lean, b + 15); } x.stroke();
        }
        live.current = !!S.flag;
      } catch { stop(); return; }
      if (++frames > 20) { slow = slow * .92 + (performance.now() - t0) * .08; if (slow > 9) stop(); } // a phone that can't keep up gets the plain map
    };
    live.current = true; id = requestAnimationFrame(tick); return stop;
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} className="ambient" aria-hidden="true" />;
}
