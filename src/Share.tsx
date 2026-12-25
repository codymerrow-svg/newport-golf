import { useState } from "react";

export const GAME_URL = "https://codymerrow-svg.github.io/newport-golf/";
export const INVITE_TEXT = "Come play Newport Golf Club with me. It's free and plays right on your phone.";
export function scoreText(total: number, toPar: number, label: string, away = false): string {
  return `I shot ${total} (${toPar === 0 ? "E" : toPar > 0 ? "+" + toPar : toPar}) ${away ? `at ${label} in Newport Golf` : `at Newport Golf Club, ${label}`}. Think you can beat it?`;
}

// Opens the phone's own share sheet (Messages, Mail, anything installed). Without one, copies the message instead.
export function ShareButton({ text = INVITE_TEXT, label = "Share with friends", className = "" }: { text?: string; label?: string; className?: string }) {
  const [state, setState] = useState<"" | "copied" | "manual">("");
  const send = async () => {
    setState("");
    if (typeof navigator.share === "function") {
      try { await navigator.share({ title: "Newport Golf Club", text, url: GAME_URL }); return; }
      catch (e) { if ((e as Error)?.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(`${text}\n${GAME_URL}`); setState("copied"); }
    catch { setState("manual"); }
  };
  return <div className={"share-box " + className}>
    <button type="button" className="share-btn" onClick={send}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V3M7.5 7 12 2.8 16.5 7M7 11H5.5v10h13V11H17" /></svg>
      <span role="status">{state === "copied" ? "Copied. Paste it in a text" : label}</span>
    </button>
    {state === "manual" && <input readOnly aria-label="Game link" value={GAME_URL} onFocus={(e) => e.currentTarget.select()} />}
  </div>;
}
