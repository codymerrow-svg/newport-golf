import { useState } from "react";
import { MISS, SNAGS, WANTS, markSurvey, sendAnswer, type Answer } from "./survey";

export function SurveyPage({ game, close }: { game: () => Answer["g"]; close: () => void }) {
  const [snag, setSnag] = useState<string[]>([]), [what, setWhat] = useState(""), [want, setWant] = useState(""), [miss, setMiss] = useState(""), [one, setOne] = useState(""), [busy, setBusy] = useState(false), [msg, setMsg] = useState(""), [sent, setSent] = useState(false);
  const flip = (k: string) => setSnag((l) => k === "none" ? ["none"] : l.includes(k) ? l.filter((x) => x !== k) : [...l.filter((x) => x !== "none"), k].slice(-2)), ask = SNAGS.find((x) => x[0] === snag[snag.length - 1])?.[2], ready = snag.length > 0 && !!want && !!miss;
  const send = async () => { if (busy || !ready) return; setBusy(true); setMsg(""); try { await sendAnswer({ at: Date.now(), snag, what: ask ? what : "", want, miss, one, g: game() }); markSurvey("sent"); setSent(true); } catch { setMsg("That didn't send. Check your signal and try again."); } setBusy(false); };
  if (sent) return <div className="survey"><p className="sg-ok">Thanks. Your answers get read this Wednesday, and they decide what gets fixed first.</p><div className="next-bar"><button type="button" className="primary next-btn" onClick={close}>Done</button></div></div>;
  const pick = (k: string, label: string, on: boolean, tap: () => void) => <button key={k} type="button" className={on ? "picked" : ""} aria-pressed={on} onClick={tap}>{label}</button>;
  return <div className="survey">
    <p>Four quick questions, under a minute. No name goes with it, just your answers and basics like your level, swing style and screen size.</p>
    <h4>What got in your way most?</h4><small>Pick up to two</small><div className="sv">{SNAGS.map(([k, l]) => pick(k, l, snag.includes(k), () => flip(k)))}</div>
    {ask && <label>{ask}<input value={what} maxLength={140} placeholder="A few words helps us fix it" onChange={(e) => setWhat(e.target.value)} /></label>}
    <h4>What would get you playing more?</h4><small>Pick one</small><div className="sv">{WANTS.map(([k, l]) => pick(k, l, want === k, () => setWant(k)))}</div>
    <h4>If the game went away tomorrow?</h4><div className="sv one">{MISS.map(([k, l]) => pick(k, l, miss === k, () => setMiss(k)))}</div>
    <h4>If you could fix one thing, what would it be?</h4><input value={one} maxLength={140} aria-label="If you could fix one thing" placeholder="Optional" onChange={(e) => setOne(e.target.value)} />
    {msg && <p role="alert">{msg}</p>}
    <div className="next-bar row"><button type="button" className="again-btn" onClick={() => { markSurvey("later"); close(); }}>No thanks</button><button type="button" className="primary next-btn" disabled={!ready || busy} onClick={() => void send()}>{busy ? "Sending…" : "Send"}</button></div>
  </div>;
}
