// The two celebrations: an eagle glides across the map for an eagle (a white seabird for an albatross), and for a hole in one a ball that goes to space on fire and blows up the cup.
// Both are drawn from plain shapes as a function of time, so nothing loads and any frame can be drawn on its own.
import { useEffect, useRef } from "react";
import { playShow } from "./audio";
type C = CanvasRenderingContext2D;
export type ShowKind = "eagle" | "albatross" | "ace";
export const SHOW_MS: Record<ShowKind, number> = { eagle: 3000, albatross: 3000, ace: 7000 };
const FONT = 'Inter, -apple-system, "Segoe UI", system-ui, sans-serif', TAU = Math.PI * 2, clamp = (v: number) => Math.max(0, Math.min(1, v));
const rnd = (n: number) => { const s = Math.sin(n * 91.7 + 13.3) * 43758.5453; return s - Math.floor(s); };

/* ---------- The bird, seen from above, flying toward +x ---------- */
const EAGLE = { fly: ["#3a2415", "#2b190e"], arm: ["#5b3a20", "#4a2e19"], small: ["#7c5430", "#69452a"], body: "#4a2e19", head: "#f7f4ea", tail: "#f3efe3", beak: "#f2b21b", len: 1, out: 1 };
const GULL = { fly: ["#1d2126", "#14171b"], arm: ["#3a4047", "#2f343a"], small: ["#e9edf0", "#d6dce1"], body: "#f6f8f9", head: "#ffffff", tail: "#dfe4e8", beak: "#f0a48c", len: .56, out: 1.22 };
function feather(c: C, x: number, y: number, a: number, len: number, w: number, fill: string) {
  c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -w * .32); c.bezierCurveTo(len * .35, -w * .62, len * .8, -w * .55, len, 0); c.bezierCurveTo(len * .86, w * .5, len * .4, w * .6, 0, w * .32); c.closePath();
  c.fillStyle = fill; c.fill(); c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = .7; c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(len * .92, 0); c.strokeStyle = "rgba(255,240,215,.16)"; c.stroke(); c.restore();
}
/** flap: 1 is wings spread flat, lower is raised or pushed down (they look shorter from above). */
function bird(c: C, k: typeof EAGLE, flap: number, bank: number, shadow = false) {
  const dark = "#04120a", ink = (v: string) => (shadow ? dark : v);
  for (let i = 0; i < 7; i++) { const s = (i - 3) / 3; feather(c, -34, s * 6, Math.PI - s * .42, (50 - Math.abs(s) * 5) * (k.len < 1 ? .7 : 1), 13, ink(k.tail)); }
  for (const side of [-1, 1]) {
    c.save(); c.scale(1, side * (flap + side * bank) * k.out); const sweep = (1 - flap) * -26, L = k.len, bone = (u: number): [number, number] => u < .55 ? [12 + u / .55 * 16, 10 + u / .55 * 50] : [28 + (u - .55) / .45 * (4 + sweep), 60 + (u - .55) / .45 * 36];
    for (let i = 11; i >= 0; i--) { const [x, y] = bone(i / 11 * .56); feather(c, x - 6, y, Math.PI - .05 - i * .012, (54 - i * .4) * L, 12, ink(k.fly[i % 2])); }
    for (let i = 0; i < 9; i++) { const u = i / 8, [x, y] = bone(.56 + u * .44); feather(c, x - 4 + u * 3, y, Math.PI - .16 - u * 1.36, (56 + Math.sin(u * 2.6) * 20) * (L < 1 ? .72 : 1), 11.5, ink(k.fly[i % 2])); }
    for (let i = 13; i >= 0; i--) { const [x, y] = bone(i / 13 * .9); feather(c, x - 2, y, Math.PI - .08 - i * .035, 31 * L, 11, ink(k.arm[i % 2])); }
    for (let i = 14; i >= 0; i--) { const [x, y] = bone(i / 14 * .94); feather(c, x + 3, y, Math.PI - .1 - i * .04, 18 * (L < 1 ? .8 : 1), 9.5, ink(k.small[i % 2])); }
    c.beginPath(); c.moveTo(20, 4); c.quadraticCurveTo(26, 30, 34, 58); c.quadraticCurveTo(38, 78, 33 + sweep, 99); c.quadraticCurveTo(28, 78, 25, 60); c.quadraticCurveTo(16, 34, 8, 8); c.closePath(); c.fillStyle = ink(k.small[1]); c.fill();
    if (!shadow) { c.beginPath(); c.moveTo(20, 6); c.quadraticCurveTo(27, 30, 34, 58); c.quadraticCurveTo(38, 78, 33 + sweep, 98); c.strokeStyle = "rgba(255,235,200,.4)"; c.lineWidth = 1.6; c.stroke(); }
    c.restore();
  }
  c.beginPath(); c.ellipse(2, 0, 42, 14.5, 0, 0, TAU); c.fillStyle = ink(k.body); c.fill();
  if (!shadow) { // a light back and soft feather rows
    for (let r = 0; r < 6; r++) for (let j = -2; j <= 2; j++) { const x = 24 - r * 10, y = j * 5 + (r % 2 ? 2.5 : 0); if (Math.abs(y) > 11) continue; c.beginPath(); c.arc(x, y, 4.6, Math.PI * .6, Math.PI * 1.4); c.strokeStyle = k.len < 1 ? "rgba(60,75,90,.16)" : "rgba(255,225,180,.22)"; c.lineWidth = 1.2; c.stroke(); }
  }
  c.beginPath(); c.moveTo(66, 0); c.quadraticCurveTo(64, -9.5, 53, -10.5); for (let i = 0; i <= 6; i++) c.lineTo(i % 2 ? 24 : 34, -11 + i * 22 / 6); c.lineTo(53, 10.5); c.quadraticCurveTo(64, 9.5, 66, 0); c.fillStyle = ink(k.head); c.fill();
  c.beginPath(); c.moveTo(62, -4.6); c.quadraticCurveTo(75, -4.4, 80, 0); c.quadraticCurveTo(75, 4.4, 62, 4.6); c.closePath(); c.fillStyle = ink(k.beak); c.fill();
  if (!shadow) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(63, s * 5); c.lineTo(52, s * 8.4); c.strokeStyle = "#8b6b3a"; c.lineWidth = 1.8; c.stroke(); c.beginPath(); c.arc(57.5, s * 7.2, 1.9, 0, TAU); c.fillStyle = "#171006"; c.fill(); }
}
let small: HTMLCanvasElement | undefined;
/** The shadow is drawn tiny and stretched, which softens it for free. */
function shade(k: typeof EAGLE, flap: number, bank: number) {
  small ??= document.createElement("canvas"); small.width = small.height = 64; const q = small.getContext("2d"); if (q) { q.scale(.19, .19); q.translate(168, 168); bird(q, k, flap, bank, true); } return small;
}
function bigWord(c: C, s: string, x: number, y: number, size: number, fill: string | CanvasGradient, edge: string, tilt = 0) {
  c.save(); c.translate(x, y); if (tilt) c.transform(1, 0, tilt, 1, 0, 0); c.font = `900 ${size}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.strokeStyle = edge; c.lineWidth = size * .16; c.strokeText(s, 0, size * .035); c.fillStyle = fill; c.fillText(s, 0, 0); c.restore();
}
export function drawBird(c: C, W: number, H: number, ms: number, word: string, sub: string, gull = false) {
  const T = SHOW_MS.eagle, t = clamp(ms / T), x = 2 * t - 1, go = .5 + (x * .46 + x ** 3 * .54) / 2; // in fast, a long glide in the middle, out fast
  const M = Math.min(W, H), k = gull ? GULL : EAGLE, z = M / (gull ? 340 : 305), pad = 150 * z, A: [number, number] = [-pad, H * .74], B: [number, number] = [W + pad, H * .2], ang = Math.atan2(B[1] - A[1], B[0] - A[0]), bow = Math.sin(go * Math.PI) * H * .035;
  const px = A[0] + (B[0] - A[0]) * go, py = A[1] + (B[1] - A[1]) * go + bow, sec = ms / 1000, beat = Math.abs(x) * .36, flap = 1 - beat * (.5 + .5 * Math.sin(sec * 15)) - .03 * (.5 + .5 * Math.sin(sec * 3)), bank = Math.sin(t * Math.PI * 2) * .07;
  const dim = Math.min(1, t * 7, (1 - t) * 6); c.fillStyle = `rgba(3,16,10,${.42 * dim})`; c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = .34 * dim; c.translate(px + 34 * z, py + 62 * z); c.rotate(ang); c.drawImage(shade(k, flap, bank), -150 * z, -150 * z, 300 * z, 300 * z); c.restore();
  // the word is uncovered as the bird passes over it
  const size = Math.min(W * .94 / (word.length * .69), H * .2), wy = H * .47 + size * .2, end = clamp((1 - t) * 7), wide = word.length * size * .69, left = W / 2 - wide / 2;
  c.save(); c.globalAlpha = end; c.beginPath(); c.moveTo(0, 0); const cut = px; c.lineTo(cut + size, 0); c.lineTo(cut - size * .4, H); c.lineTo(0, H); c.closePath(); if (cut < W * .86) c.clip();
  bigWord(c, word, W / 2, wy, size, "#ffffff", "#0b2417", -.14); c.font = `800 ${Math.max(17, size * .24)}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = 6; c.strokeStyle = "#0b2417"; c.strokeText(sub, W / 2, wy + size * .82); c.fillStyle = "#fff"; c.fillText(sub, W / 2, wy + size * .82); c.restore();
  c.save(); c.translate(px, py); c.rotate(ang + Math.sin(t * TAU) * .05); c.scale(z, z); bird(c, k, flap, bank); c.restore();
  for (let i = 0; i < 4; i++) { const born = .34 + i * .07, age = (t - born) * T / 1000; if (age <= 0) continue; const go0 = .5 + ((2 * born - 1) * .46 + (2 * born - 1) ** 3 * .54) / 2, fx = A[0] + (B[0] - A[0]) * go0 + (rnd(i) - .5) * 120 * z + Math.sin(age * 3.4 + i) * 20, fy = A[1] + (B[1] - A[1]) * go0 + age * (44 + i * 9); c.save(); c.globalAlpha = end * Math.min(1, age * 4); c.translate(fx, fy); c.rotate(Math.sin(age * 3.4 + i) * .7 + 1.2); feather(c, -13, 0, 0, 26 * Math.min(1.2, z), 9 * Math.min(1.2, z), i % 2 ? k.small[0] : k.tail); c.restore(); }
}

/* ---------- The hole in one: up past the moon on fire, straight back down into the cup, and the cup goes off ---------- */
function golfBall(c: C, x: number, y: number, r: number, turn: number) {
  c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, r, 0, TAU); const g = c.createRadialGradient(-r * .35, -r * .45, r * .1, 0, 0, r); g.addColorStop(0, "#ffffff"); g.addColorStop(.7, "#eef0f6"); g.addColorStop(1, "#a9afc8"); c.fillStyle = g; c.fill(); c.strokeStyle = "#1a1f4a"; c.lineWidth = Math.max(1, r * .035); c.stroke(); c.clip();
  for (let a = -5; a <= 5; a++) for (let b = 0; b < 16; b++) { const la = a * .27, lo = b / 16 * TAU + (a & 1 ? .2 : 0), X = Math.sin(la), n = Math.cos(la), Y = n * Math.sin(lo + turn), Z = n * Math.cos(lo + turn); if (Z < .08) continue; c.beginPath(); c.ellipse(X * r, Y * r, r * .068, r * .068 * (.35 + Z * .65), 0, 0, TAU); c.fillStyle = `rgba(98,106,140,${.12 + Z * .28})`; c.fill(); }
  c.restore();
}
const UP = 1900, DOWN = 2750, BOOM = 3050, HOT = ["#d8261c", "#ff6a1a", "#ffb52e", "#fff3c9"];
/** A flame that streams from 0,0 toward +y. */
function flame(c: C, w: number, len: number, ms: number) {
  HOT.forEach((col, j) => { const k = 1 - j * .2, l = len * (1 - j * .19) * (1 + Math.sin(ms * .031 + j * 2) * .07); c.beginPath(); c.moveTo(-w * k, 0); c.arc(0, 0, w * k, Math.PI, 0);
    for (let i = 1; i <= 12; i++) { const y = l * i / 12, r = w * k * (1 - i / 12) ** .8, q = Math.sin(ms * .024 - i * .62 + j) * w * .16 * i / 12; c.lineTo(q + r, y); } for (let i = 11; i >= 1; i--) { const y = l * i / 12, r = w * k * (1 - i / 12) ** .8, q = Math.sin(ms * .024 - i * .62 + j) * w * .16 * i / 12; c.lineTo(q - r, y); } c.closePath(); c.fillStyle = col; c.fill(); });
}
const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`;
function flag(c: C, x: number, y: number, h: number, ms: number, tall = 2) {
  c.strokeStyle = "#f4f6f8"; c.lineWidth = Math.max(1.5, h * .022 * tall); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke(); c.beginPath(); c.moveTo(x, y - h); for (let i = 1; i <= 8; i++) c.lineTo(x + h * .5 * i / 8, y - h + h * .03 * i / 2 + Math.sin(ms * .012 - i * .8) * h * .022 * i / 4); for (let i = 8; i >= 0; i--) c.lineTo(x + h * .5 * i / 8, y - h * .68 - h * .03 * i / 3 + Math.sin(ms * .012 - i * .8) * h * .022 * i / 4); c.closePath(); c.fillStyle = "#e5281f"; c.fill();
}
export function drawAce(c: C, W: number, H: number, ms: number, sub: string) {
  const M = Math.min(W, H * .62), cx = W / 2; c.save(); c.fillStyle = "#02040c"; c.fillRect(0, 0, W, H);
  if (ms < UP) { // up through the clouds and past the moon
    const p = ms / UP, sky = c.createLinearGradient(0, 0, 0, H), q = clamp(p * 1.7); sky.addColorStop(0, mix([58, 140, 214], [2, 4, 12], clamp(q * 1.25))); sky.addColorStop(1, mix([164, 212, 240], [14, 26, 62], q)); c.fillStyle = sky; c.fillRect(0, 0, W, H);
    const j = 5 * (1 - p); c.translate(Math.sin(ms * .08) * j, Math.cos(ms * .1) * j);
    for (let i = 0; i < 70; i++) { const y = (rnd(i) * H + ms * (.25 + rnd(i + 80) * .5)) % H, l = 3 + 50 * Math.sin(p * Math.PI) * rnd(i + 9); c.fillStyle = `rgba(255,255,255,${q * (.3 + rnd(i + 40) * .6)})`; c.fillRect(rnd(i + 200) * W, y, 1.6, l); }
    for (let i = 0; i < 9; i++) { const y = -H * .3 + (ms / 1000 * 2.6 - rnd(i) * .9) * H, x = (rnd(i + 30) * 1.2 - .1) * W, z = M * (.16 + rnd(i + 60) * .2); if (y < -z * 2 || y > H + z * 2) continue; c.fillStyle = "rgba(255,255,255,.86)"; for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(x + k * z * .62, y - (2 - Math.abs(k)) * z * .2, z * (.62 - Math.abs(k) * .13), 0, TAU); c.fill(); } }
    const my = -H * .25 + clamp((p - .38) / .62) * H * 1.02, mr = M * .33, mx = W * .8; if (p > .36) { flag(c, mx - mr * .35, my - mr * .92, mr * .62, ms); const g = c.createRadialGradient(mx - mr * .4, my - mr * .4, mr * .1, mx, my, mr); g.addColorStop(0, "#fbf8ec"); g.addColorStop(1, "#a9a69a"); c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fillStyle = g; c.fill(); for (const [a, b, r] of [[-.3, .2, .2], [.35, -.25, .15], [.2, .45, .24], [-.5, -.3, .1], [.6, .2, .09]]) { c.beginPath(); c.arc(mx + a * mr, my + b * mr, r * mr, 0, TAU); c.fillStyle = "rgba(110,106,96,.35)"; c.fill(); } }
    const r = M * (.13 + .05 * p), y = H * (.78 - .3 * (1 - (1 - p) ** 2)), x = cx - Math.sin(p * 5) * M * .05; c.save(); c.translate(x, y); c.shadowColor = "#ff7a1a"; c.shadowBlur = 40; flame(c, r * 1.26, r * (3.2 + p * 3), ms); c.restore(); golfBall(c, x, y, r, -ms * .02);
  } else if (ms < DOWN) { // looking straight down: the whole course rushes up
    const p = (ms - UP) / (DOWN - UP), z = M * .15 * Math.exp(p * 1.3 + p ** 2.6 * 3.9), cy = H / 2; c.fillStyle = "#0d4f86"; c.fillRect(0, 0, W, H); c.translate(Math.sin(ms * .09) * 5 * p, Math.cos(ms * .11) * 5 * p); c.translate(cx, cy); c.rotate(p * 1.5 - .5);
    for (let i = 0; i < 26; i++) { const a = rnd(i) * TAU, d = z * (3.4 + rnd(i + 7) * 9); c.beginPath(); c.ellipse(Math.cos(a) * d, Math.sin(a) * d, z * .5, z * .06, 0, 0, TAU); c.fillStyle = "rgba(255,255,255,.18)"; c.fill(); }
    const blob = (r: number, f: string, sd: number) => { if (r > 6000) { c.fillStyle = f; c.fillRect(-3000, -3000, 6000, 6000); return; } c.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, q = r * (1 + .11 * Math.sin(a * 3 + sd) + .06 * Math.sin(a * 5 + sd * 2)); i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fillStyle = f; c.fill(); };
    blob(z * 3.2, "#7fc4d8", 1); blob(z * 2.9, "#ead9a8", 1); blob(z * 2.6, "#235c2b", 1.2); for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, d = z * (1.95 + rnd(i) * .38); c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, z * (.1 + rnd(i + 5) * .07), 0, TAU); c.fillStyle = i % 2 ? "#15401d" : "#1b4d24"; c.fill(); } blob(z * 1.6, "#3f8b3c", 2.4); for (const [x, y] of [[1.05, .5], [-.95, .75], [-.4, -1.2]]) { c.beginPath(); c.ellipse(x * z, y * z, z * .24, z * .14, x, 0, TAU); c.fillStyle = "#efe0b4"; c.fill(); } blob(z * .85, "#7fd069", 3.1);
    c.beginPath(); c.arc(0, 0, z * .06, 0, TAU); c.fillStyle = "#040806"; c.fill(); if (z * .06 < H) { c.strokeStyle = "#fff"; c.lineWidth = z * .008; c.stroke(); }
    const r = Math.max(M * .014, M * .2 * (1 - p) ** 1.6); for (let i = 5; i >= 1; i--) { c.beginPath(); c.arc(Math.sin(ms * .03 + i) * r * .12, -r * i * .1, r * (1 + i * .22), 0, TAU); c.fillStyle = ["#fff3c9", "#ffb52e", "#ff8a1f", "#ff5a1a", "#d8261c"][i - 1]; c.globalAlpha = .55; c.fill(); } c.globalAlpha = 1; golfBall(c, 0, 0, r, ms * .02);
  } else if (ms >= BOOM) { // the cup erupts
    const w = ms - BOOM, t = w / 1000, gy = H * .84, hole = M * .17, sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#050b22"); sky.addColorStop(.7, "#182a5c"); sky.addColorStop(1, "#4a2a52"); c.fillStyle = sky; c.fillRect(0, 0, W, H); if (t < .7) { const q = (1 - t / .7) * 13; c.translate(Math.sin(ms * .09) * q, Math.cos(ms * .12) * q); }
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${.25 + rnd(i) * .5})`; c.fillRect(rnd(i + 11) * W, rnd(i + 70) * H * .8, 1.8, 1.8); }
    for (const s of [-1, 1]) for (const k of [.55, 1]) { c.save(); c.translate(cx + s * W * .56 * k, gy + H * .05); c.rotate(s * (-.3 - Math.sin(t * 1.5 + k * 3) * .3)); const g = c.createLinearGradient(0, 0, 0, -H); g.addColorStop(0, "rgba(190,220,255,.4)"); g.addColorStop(1, "rgba(190,220,255,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.lineTo(M * .16, -H * 1.1); c.lineTo(-M * .16, -H * 1.1); c.fill(); c.restore(); }
    const rise = clamp(t / .25), g = c.createLinearGradient(0, gy, 0, gy - H); g.addColorStop(0, "rgba(255,246,214,.95)"); g.addColorStop(.35, "rgba(255,150,40,.62)"); g.addColorStop(1, "rgba(255,70,20,0)"); c.fillStyle = g; const bw = hole * (1 + Math.sin(ms * .02) * .05); c.beginPath(); c.moveTo(cx - bw, gy); c.lineTo(cx + bw, gy); c.lineTo(cx + bw * 3.4, gy - H * rise); c.lineTo(cx - bw * 3.4, gy - H * rise); c.fill();
    c.save(); c.translate(cx, gy); c.scale(1, -1); flame(c, hole * .82, M * (.62 + .12 * Math.sin(t * 7)) * rise, ms); c.restore();
    for (let i = 0; i < 46; i++) { const born = i * .055, age = (t - born) % 2.6; if (t < born || age < 0) continue; const vx = (rnd(i) - .5) * W * .85, vy = H * (1.02 + rnd(i + 20) * .42), y = gy - vy * age + H * .62 * age * age * 1.15; if (y > H + 40) continue; const r = M * (.017 + rnd(i + 44) * .026) * (1 + age * .35); golfBall(c, cx + vx * age, y, r, ms * .02 + i); }
    c.beginPath(); c.moveTo(-20, H + 20); c.lineTo(-20, gy + H * .07); c.quadraticCurveTo(cx, gy - H * .06, W + 20, gy + H * .07); c.lineTo(W + 20, H + 20); c.closePath(); const gg = c.createLinearGradient(0, gy, 0, H); gg.addColorStop(0, "#79c862"); gg.addColorStop(1, "#2c7a35"); c.fillStyle = gg; c.fill();
    for (let i = 0; i < 3; i++) { const q = (t - i * .16) / .9; if (q <= 0 || q >= 1) continue; c.beginPath(); c.ellipse(cx, gy + H * .012, hole + W * .75 * q, (hole + W * .75 * q) * .17, 0, 0, TAU); c.strokeStyle = `rgba(255,240,200,${.8 * (1 - q)})`; c.lineWidth = 9 * (1 - q) + 1; c.stroke(); }
    c.beginPath(); c.ellipse(cx, gy + H * .008, hole, hole * .27, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); c.beginPath(); c.ellipse(cx, gy + H * .008, hole * .93, hole * .235, 0, 0, TAU); c.fillStyle = "#ffcf63"; c.fill(); c.beginPath(); c.ellipse(cx, gy + H * .008, hole * .6, hole * .14, 0, 0, TAU); c.fillStyle = "#fffbe8"; c.fill();
    if (t < 1.1) { const y = gy - (t * t * 2.1 + t * .5) * H; c.save(); c.translate(cx, y); c.rotate(Math.sin(t * 9) * .1); c.translate(0, -M * .05); flame(c, M * .035, M * .3, ms); flag(c, 0, 0, M * .5, ms); c.restore(); } // the flagstick takes off
    const n = Math.max(9, Math.round(W / 42)); for (let i = 0; i < n; i++) { const x = (i + .5) / n * W, k = .85 + rnd(i) * .35, hop = Math.abs(Math.sin(t * (5 + rnd(i + 3) * 1.5) + i * 1.7)) * M * .05 * clamp(t * 2), h = M * .15 * k, y = H + h * .22 - hop, up = .5 + .5 * Math.sin(t * 6 + i); c.fillStyle = c.strokeStyle = "#070d1d"; c.lineCap = "round"; c.beginPath(); c.arc(x, y - h, h * .17, 0, TAU); c.fill(); c.beginPath(); c.roundRect(x - h * .23, y - h * .8, h * .46, h, h * .16); c.fill(); c.lineWidth = h * .13; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * h * .18, y - h * .7); c.lineTo(x + s * h * .36, y - h * (.95 + up * .12)); c.lineTo(x + s * h * (.3 + up * .1), y - h * (1.28 + up * .14)); c.stroke(); } if (i % 4 === 1) { c.fillRect(x - h * .2, y - h * 1.13, h * .4, h * .07); c.fillRect(x - h * .13, y - h * 1.2, h * .26, h * .1); } }
    const low = H < 480, room = gy - M * .1, size = low ? Math.min(W * .125, room * .5) : Math.min(W * .27, H * .15), top = low ? room * .42 : H * .2;
    const word = (s: string, y: number, z: number, at: number, hot: boolean) => { const q = (w - at) / 280; if (q <= 0) return; const land = q < 1 ? 4 - 3 * q * q : 1 + Math.exp(-(q - 1) * 3) * Math.sin((q - 1) * 11) * .12; c.save(); c.globalAlpha = Math.min(1, q * 2); c.translate(cx, y); c.scale(land, land); c.rotate(Math.sin(t * 2.2 + at) * .012); let fill: string | CanvasGradient = "#ffffff"; if (hot) { fill = c.createLinearGradient(0, -z * .45, 0, z * .45); fill.addColorStop(0, "#fff6d8"); fill.addColorStop(.45, "#ffb52e"); fill.addColorStop(1, "#f0361c"); } c.shadowColor = "rgba(0,0,0,.5)"; c.shadowOffsetY = z * .06; bigWord(c, s, 0, 0, z, fill, "#0a0f26", -.08); c.restore(); };
    if (low) word("HOLE IN ONE", top, size, 350, true); else { word("HOLE IN", top, size * .92, 300, false); word("ONE", top + size * 1.16, size * 1.5, 620, true); }
    const q = clamp((w - 1100) / 300); if (q) { const y = low ? top + size * 1.05 : top + size * 2.3, fs = Math.max(18, Math.min(26, W * .055)); c.save(); c.globalAlpha = q; c.font = `800 ${fs}px ${FONT}`; const tw = c.measureText(sub).width + 34; c.fillStyle = "#0a0f26"; c.beginPath(); c.roundRect(cx - tw / 2, y - fs, tw, fs * 2, fs); c.fill(); c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(sub, cx, y + 1); c.restore(); }
    if (t < .35) { c.fillStyle = `rgba(255,248,226,${.8 * (1 - t / .35)})`; c.fillRect(-30, -30, W + 60, H + 60); }
  }
  c.restore();
}

/** Plays once over the whole screen. The bird lets taps through to the game; the hole in one closes on a tap. */
export function Show({ kind, sub, sound, done }: { kind: ShowKind; sub: string; sound: boolean; done: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null), fin = useRef(done); fin.current = done;
  useEffect(() => {
    const el = cv.current, c = el?.getContext("2d"); if (!el || !c) return; const t0 = performance.now(), T = SHOW_MS[kind]; let id = 0, w = 0, h = 0; if (sound) playShow(kind);
    const frame = () => {
      const ms = performance.now() - t0; if (ms >= T) { fin.current(); return; } const W = el.clientWidth, H = el.clientHeight, d = Math.min(2, window.devicePixelRatio || 1); if (W !== w || H !== h) { w = W; h = H; el.width = W * d; el.height = H * d; }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); if (kind === "ace") { c.globalAlpha = 1; drawAce(c, W, H, ms, sub); el.style.opacity = String(Math.min(1, (T - ms) / 300)); } else drawBird(c, W, H, ms, kind === "eagle" ? "EAGLE" : "ALBATROSS", sub, kind === "albatross"); id = requestAnimationFrame(frame);
    }; frame(); const stop = window.setTimeout(() => fin.current(), T + 400); return () => { cancelAnimationFrame(id); window.clearTimeout(stop); };
  }, [kind]); // eslint-disable-line react-hooks/exhaustive-deps
  const name = kind === "ace" ? "Hole in one!" : kind === "eagle" ? "Eagle!" : "Albatross!";
  return kind === "ace" ? <button type="button" className="show show-ace" aria-label={`${name} ${sub}. Tap to close.`} onClick={done}><canvas ref={cv} /></button> : <div className="show" role="status" aria-label={`${name} ${sub}`}><canvas ref={cv} /></div>;
}
