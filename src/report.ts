// "Something's wrong": one tap sends what the game was doing, so a bug can be found again. No names, no passwords, nothing about the player.
import { readDoc, writeDoc } from "./duelnet";
import { tidyIdea } from "./suggest";

export const REPORTS = "trouble-reports", MAX_REPORTS = 120, KINDS = [["see", "Cut off or overlapping"], ["stuck", "Froze or stuck"], ["ball", "Ball did something weird"], ["score", "Wrong score"], ["friends", "Friends or matches"], ["other", "Something else"]] as const;
export interface Report { at: number; kinds: string[]; note: string; /** Filled in by the game: where they were and what the phone is. */ g: Record<string, string | number | boolean | null | (string | number | null)[]>; }
const errs: string[] = [], SENT = "newport-reports";
/** Remembers the last few things that went wrong by themselves. */
export function noteError(e: unknown): void { const x = e as { message?: string; stack?: string } | undefined, s = `${x?.message ?? String(e)} ${(x?.stack ?? "").split("\n").slice(1, 4).map((l) => l.trim().replace(/https?:\/\/[^\s)]*\//g, "")).join(" < ")}`.slice(0, 260); if (errs[errs.length - 1] !== s) { errs.push(s); if (errs.length > 3) errs.shift(); } }
if (typeof window !== "undefined" && typeof window.addEventListener === "function") { window.addEventListener("error", (e) => noteError((e as ErrorEvent).error ?? (e as ErrorEvent).message)); window.addEventListener("unhandledrejection", (e) => noteError((e as PromiseRejectionEvent).reason)); }
/** The phone, in the few words that matter for a layout bug. */
export function phone(): Report["g"] {
  const u = navigator.userAgent, os = /iPhone OS ([\d_]+)|CPU OS ([\d_]+)/.exec(u), an = /Android ([\d.]+)/.exec(u);
  return { w: innerWidth, h: innerHeight, sw: screen.width, sh: screen.height, dpr: Math.round(devicePixelRatio * 100) / 100, zoom: Math.round((window.visualViewport?.scale ?? 1) * 100) / 100, os: os ? "iOS " + (os[1] ?? os[2]).replace(/_/g, ".") : an ? "Android " + an[1] : u.includes("Mac") ? "Mac" : u.includes("Windows") ? "Windows" : "other", br: /CriOS|Chrome/.test(u) ? "Chrome" : /FxiOS|Firefox/.test(u) ? "Firefox" : "Safari", app: matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true, net: navigator.onLine, errs: [...errs] };
}
export function readReports(text: string | null | undefined): Report[] { try { const x = JSON.parse(text || "null") as { rows?: Report[] } | null; return x && Array.isArray(x.rows) ? x.rows.filter((r) => r && Number.isFinite(r.at) && Array.isArray(r.kinds) && typeof r.note === "string" && r.note.length <= 200 && !!r.g && typeof r.g === "object").slice(-MAX_REPORTS) : []; } catch { return []; } }
const mine = (): number[] => { try { const x = JSON.parse(localStorage.getItem(SENT) || "[]") as unknown; return Array.isArray(x) ? x.filter((n): n is number => Number.isFinite(n) && (n as number) > Date.now() - 864e5) : []; } catch { return []; } };
/** "full" when this phone has already sent ten today. The oldest reports make room for new ones. */
export async function sendReport(kinds: string[], note: string, where: Report["g"]): Promise<"sent" | "full"> {
  if (mine().length >= 10) return "full"; const row: Report = { at: Date.now(), kinds, note: tidyIdea(note, 200), g: { ...where, ...phone() } };
  for (let i = 0; i < 6; i++) {
    const p = await readDoc(REPORTS); let rows = [...readReports(p?.data), row].slice(-MAX_REPORTS), text = JSON.stringify({ v: 1, rows }); while (text.length > 55000 && rows.length > 1) { rows = rows.slice(1); text = JSON.stringify({ v: 1, rows }); }
    if (await writeDoc(REPORTS, text, p ? p.ver : null) !== "moved") { try { localStorage.setItem(SENT, JSON.stringify([...mine(), row.at])); } catch { /* it still went */ } return "sent"; }
    await new Promise((f) => setTimeout(f, 80 + Math.random() * 240 * (i + 1)));
  }
  throw new Error("busy");
}
