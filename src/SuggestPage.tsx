import { useEffect, useState } from "react";
import { loadIdeas, myIdeas, PER_PHONE, sendIdea, tidyIdea, type Idea } from "./suggest";

const SAID = { soon: "Being built", added: "In the game", no: "Can't add this one" } as const;
export function SuggestPage({ name }: { name: string }) {
  const [c, setC] = useState(""), [w, setW] = useState(""), [note, setNote] = useState(""), [busy, setBusy] = useState(false), [msg, setMsg] = useState(""), [rows, setRows] = useState<Idea[]>([]), [ok, setOk] = useState("");
  useEffect(() => { let live = true; if (myIdeas().length) loadIdeas().then((l) => { if (live) setRows(l); }).catch(() => { /* the form still works */ }); return () => { live = false; }; }, []);
  const mine = rows.filter((r) => myIdeas().includes(r.id)), waiting = mine.filter((r) => !r.s).length, ready = tidyIdea(c, 60).length > 2 && tidyIdea(w, 60).length > 2;
  const send = async () => {
    if (busy || !ready) return; setBusy(true); setMsg(""); setOk("");
    try {
      const r = await sendIdea({ c: tidyIdea(c, 60), w: tidyIdea(w, 60), note: tidyIdea(note, 140), by: tidyIdea(name, 20) || "Guest" });
      if (r === "full") setMsg("The list is full this week. Try again after Wednesday."); else { setRows(r.rows); setOk(r.again ? `You already asked for ${r.idea.c}.` : r.idea.v > 1 ? `${r.idea.c} was already on the list, so your vote counts. ${r.idea.v} people want it.` : `${r.idea.c} is on the list.`); setC(""); setW(""); setNote(""); }
    } catch { setMsg("That didn't send. Check your signal and try again."); } setBusy(false);
  };
  return <div className="suggest"><p>Tell us a real course you'd like to play. New ones get picked every Wednesday, and the more people ask for a course, the better its chances.</p>
    {waiting >= PER_PHONE ? <p className="sg-ok">You have {waiting} waiting. You can send more once those are looked at.</p> : <>
      <label>Course<input value={c} maxLength={60} placeholder="Name of the course" onChange={(e) => setC(e.target.value)} /></label>
      <label>Town and state<input value={w} maxLength={60} placeholder="Where it is" onChange={(e) => setW(e.target.value)} /></label>
      <label>Anything to know? (optional)<input value={note} maxLength={140} placeholder="A favorite hole, maybe" onChange={(e) => setNote(e.target.value)} /></label>
      <button type="button" className="primary" disabled={!ready || busy} onClick={() => void send()}>{busy ? "Sending…" : ready ? "Send it in" : "Add the course and town"}</button></>}
    {ok && <p className="sg-ok" role="status">{ok}</p>}{msg && <p role="alert">{msg}</p>}
    {mine.length > 0 && <><h4>Your suggestions</h4><ul>{mine.map((r) => <li key={r.id}><b>{r.c}</b><small>{r.s ? `${SAID[r.s]}${r.r ? `: ${r.r}` : ""}` : `Waiting for Wednesday${r.v > 1 ? `, ${r.v} votes` : ""}`}</small></li>)}</ul></>}
    <p className="muted small">In the game, a course gets a made-up name that says which real one inspired it. Some can't be added, because there isn't enough public map data to build them.</p></div>;
}
