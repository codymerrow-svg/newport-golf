import { hcpText, nameKey } from "./career";
import { useEffect, useRef, useState } from "react";
import { Friends, seenText, type Card } from "./friends";
import type { CareerLogin } from "./career";
import { fmtToPar } from "./game";
import { BANDS } from "./bands";
import { recordLine } from "./duel";
import { records } from "./duelnet";
import { CallCard, okSent, starterSign } from "./sign";

const pct = (v: number | null) => v === null ? "–" : v + "%", num = (v: number | null) => v === null ? "–" : String(v), par = (v: number | null) => v === null ? "–" : fmtToPar(Math.round(v));
type Cards = Record<string, { card: Card; at: number }>;
/** Every friend has a card. Until their game has shared the one they picked, it is one of the free ones, always the same for the same name. */
const Sign = ({ k, name, c, right }: { k: string; name: string; c?: Card; right?: string }) => <CallCard s={okSent(c?.sg) ? c!.sg! : starterSign(k)} base={BANDS[c?.bd ?? 0]?.[1] ?? BANDS[0][1]} name={name} right={right} />;
export default function FriendsPage({ login, me, signIn, asks, challenge }: { challenge: (f: { key: string; name: string }) => void; login: CareerLogin | null; me: Card; signIn: () => void; asks: (n: number) => void }) {
  const f = useRef<Friends | null>(null), [, tick] = useState(0), [cards, setCards] = useState<Cards>({}), [state, setState] = useState<"load" | "ok" | "fail">("load"), [name, setName] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false), [open, setOpen] = useState<string | null>(null);
  const load = async () => { if (!login) return; setState("load"); try { f.current = await Friends.start(login, me); setCards(await f.current.cards()); try { localStorage.setItem("newport-friends-on", "1"); } catch { /* checks only while this page is open */ } asks(f.current.asks.length); setState("ok"); } catch { setState("fail"); } };
  useEffect(() => { void load(); }, [login?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const run = async (job: () => Promise<string | void>) => { if (busy) return; setBusy(true); setMsg(""); try { setMsg(await job() ?? ""); setCards(await f.current!.cards()); } catch { setMsg("That didn't go through. Check your signal and try again."); } setBusy(false); asks(f.current?.asks.length ?? 0); tick((n) => n + 1); };
  if (!login) return <div className="friends"><p>Sign in first, so friends can find you by name.</p><button className="primary" onClick={signIn}>Sign in or create a profile</button></div>;
  if (state === "fail") return <div className="friends"><p>Couldn't load your friends. Check your signal.</p><button className="primary" onClick={load}>Try again</button></div>;
  if (state === "load" || !f.current) return <div className="friends"><p role="status">Loading your friends…</p></div>;
  const F = f.current, rows = F.friends.map((x) => ({ ...x, c: cards[x.key] })), tabs = new Map(records().map((r) => [nameKey(r.name), recordLine(r)]));
  return <div className="friends">
    {F.asks.map((a) => <div key={a.key} className="fr-ask"><Sign k={a.key} name={a.name} c={cards[a.key]?.card} /><b>{a.name} wants to be friends</b><small>Accept and you can see each other's stats.</small><div><button className="yes" disabled={busy} onClick={() => run(async () => { await F.accept(a.key); return `You and ${a.name} are friends.`; })}>Accept</button><button disabled={busy} onClick={() => run(() => F.decline(a.key))}>No thanks</button></div></div>)}
    <form onSubmit={(e) => { e.preventDefault(); void run(async () => { const m = await F.ask(name); if (/^Asked|friends now/.test(m)) setName(""); return m; }); }}><label htmlFor="fr-name">Add a friend by player name</label><div><input id="fr-name" value={name} maxLength={20} autoComplete="off" autoCapitalize="words" onChange={(e) => setName(e.target.value)} placeholder="Player name" /><button className="yes" disabled={busy || !name.trim()}>{busy ? "Wait…" : "Ask"}</button></div></form>
    {msg && <p role="status" className="fr-msg">{msg}</p>}
    {rows.length ? <ul>{rows.map((x) => { const c = x.c?.card, on = open === x.key, seen = x.c ? seenText(x.c.at) : ""; return <li key={x.key} className={on ? "is-open" : ""}>
      <button className="fr-row" aria-expanded={on} onClick={() => setOpen(on ? null : x.key)}><Sign k={x.key} name={x.name} c={c} /><span className="fr-line"><span><small className={seen === "Playing now" ? "live" : ""}>{c ? `${c.title}, level ${c.level}${seen ? ". " + seen : ""}` : "No stats yet"}</small></span><span className="fr-hcp"><b>{c ? hcpText(c.hcp) : "–"}</b><small>LL Handicap</small></span></span></button>
      {on && <div className="fr-more">{c && <>{tabs.get(x.key) && <p className="fr-rec">{tabs.get(x.key)}</p>}<div className="fr-vs"><i /><b>{x.name}</b><b>You</b>{([["LL Handicap", hcpText(c.hcp), hcpText(me.hcp)], ["Best round", par(c.best), par(me.best)], ["Average", par(c.avg), par(me.avg)], ["Rounds", num(c.rounds), num(me.rounds)], ["Fairways hit", pct(c.fir), pct(me.fir)], ["Greens a round", num(c.gir), num(me.gir)]] as const).map(([l, a, b]) => [<i key={l}>{l}</i>, <span key={l + 1}>{a}</span>, <span key={l + 2}>{b}</span>])}</div>
        {c.last && <p>Last round: {c.last.label}, {fmtToPar(c.last.toPar)}, {c.last.date}</p>}</>}
        <button className="primary fr-play" onClick={() => challenge({ key: x.key, name: x.name })}>Challenge {x.name}</button>
        <button className="fr-drop" disabled={busy} onClick={() => { if (window.confirm(`Remove ${x.name}? They won't be able to see your stats anymore.`)) void run(async () => { await F.remove(x.key); setOpen(null); return `${x.name} is removed.`; }); }}>Remove friend</button></div>}</li>; })}</ul>
      : !F.asks.length && <p className="fr-none">No friends yet. Ask someone above. They need to be signed in and open Friends once.</p>}
    {!!F.sent.length && <><h4>Waiting for an answer</h4><ul className="fr-sent">{F.sent.map((x) => <li key={x.key}><b>{x.name}</b><button disabled={busy} onClick={() => run(async () => { await F.remove(x.key); return `Took back your request to ${x.name}.`; })}>Take back</button></li>)}</ul></>}
    <p className="fr-note">Friends see your call sign, coin, level, handicap, averages, last round and when you last played. Nobody else can.</p>
  </div>;
}
