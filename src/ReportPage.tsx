import { Component, useState, type ReactNode } from "react";
import { KINDS, noteError, sendReport, type Report } from "./report";

export function ReportPage({ where, done }: { where: () => Report["g"]; done: () => void }) {
  const [on, setOn] = useState<string[]>([]), [note, setNote] = useState(""), [state, setState] = useState<"" | "busy" | "sent" | "full" | "fail">("");
  const send = async () => { if (state === "busy") return; setState("busy"); try { setState(await sendReport(on, note, where())); } catch { setState("fail"); } };
  if (state === "sent" || state === "full") return <div className="report"><p className="sg-ok" role="status">{state === "sent" ? "Sent. Thanks, that really helps." : "You've sent ten today, which is plenty to go on. Thanks!"}</p><button type="button" className="primary" onClick={done}>Back to the game</button></div>;
  return <div className="report"><p>Just tap Send. The game adds the hole, your phone's size and what was on screen.</p>
    <div className="rp-kinds" role="group" aria-label="What happened, if you want to say">{KINDS.map(([k, l]) => <button key={k} type="button" aria-pressed={on.includes(k)} className={on.includes(k) ? "on" : ""} onClick={() => setOn((x) => x.includes(k) ? x.filter((y) => y !== k) : [...x, k])}>{l}</button>)}</div>
    <label>Anything to add? (optional)<textarea value={note} maxLength={200} rows={2} placeholder="What you saw" onChange={(e) => setNote(e.target.value)} /></label>
    {state === "fail" && <p role="alert">That didn't send. Check your signal and try again.</p>}
    <p className="muted small">Your name isn't included.</p><div className="rp-send"><button type="button" className="primary" disabled={state === "busy"} onClick={() => void send()}>{state === "busy" ? "Sending…" : "Send"}</button></div></div>;
}
/** If the game itself breaks, this shows instead of a blank screen. The round is saved after every shot. */
export class Catch extends Component<{ children: ReactNode }, { bad: boolean; said: string }> {
  state = { bad: false, said: "" };
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch(e: unknown) { noteError(e); }
  send = async () => { this.setState({ said: "Sending…" }); try { await sendReport(["crash"], "", { at: "crash", round: (() => { try { return String((JSON.parse(localStorage.getItem("newport-resume-round-v1") || "null") as { id?: string } | null)?.id ?? ""); } catch { return ""; } })() }); this.setState({ said: "Sent. Thanks." }); } catch { this.setState({ said: "That didn't send. Check your signal." }); } };
  render() {
    if (!this.state.bad) return this.props.children;
    return <div className="boot crash" role="alert"><h1>Something broke</h1><p>Your round is saved up to your last shot.</p><button type="button" className="primary" onClick={() => location.reload()}>Open the game again</button><button type="button" onClick={() => void this.send()} disabled={!!this.state.said}>{this.state.said || "Tell us it broke"}</button></div>;
  }
}
