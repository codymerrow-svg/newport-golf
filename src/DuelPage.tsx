import { useEffect, useState, type ReactNode } from "react";
import { awayGeos, dayGeos, TEES } from "./engine/engine";
import { AWAY, awayCourse, awayId, awayRound, loadAway, type AwayLayout } from "./away";
import { DIFFS, fmtToPar } from "./game";
import { DUEL_COLORS, DUEL_GAMES, freeSeat, holeLine, isIn, MAX_OWN, othersOf, place, visible, type Tab, newDuel, newPlayer, recordLine, resultsFor, standingOf, tally, toParOf, totalOf, type Duel, type DuelGame } from "./duel";
import { claimPin, cleanCode, dropMatch, findPin, flushOut, matches, newCode, noteMatch, noteResult, okCode, okPin, patchMatch, pull, push, records, type Seen } from "./duelnet";
import { GAME_URL } from "./Share";
import { fmtDate } from "./season";

const NEWPORT_NAME = "Newport Golf Club", KEY = "newport-pass-setup-v1";
export const duelPlace = (d: Pick<Duel, "course">): string => d.course ? awayCourse(d.course)?.name ?? "another course" : "Newport";
/** The number on the tee sign of a player's current hole, or "" once they're in. */
export const holeNow = (d: Duel, i: number): string => { const k = d.players[i].holes.findIndex((h) => h.score === null); return k < 0 ? "" : String((d.course ? awayRound(d.id)?.order[k] ?? k : (d.back ? 9 : 0) + k) + 1); };
const Dot = ({ i }: { i: number }) => <i className="duel-dot" style={{ background: DUEL_COLORS[i] }} aria-hidden="true" />;
interface Where { course: string; layout: AwayLayout; }
const count = (w: Where) => w.layout === "twice" ? 18 : w.layout === "all" ? (w.course ? awayCourse(w.course)?.holes ?? 18 : 18) : 9;
const layouts = (course: string): [AwayLayout, string][] => course && awayCourse(course)?.holes === 9 ? [["all", "9 holes"], ["twice", "18, twice round"]] : [["front", "Front 9"], ["back", "Back 9"], ["all", "18 holes"]];
const tag = () => Math.random().toString(36).slice(2, 10);
const idFor = (w: Where, kind: "pass" | "h2h", t: string) => w.course ? awayId(w.course, "stroke", 0, w.layout) + kind + t : `${kind}-${t}`;
const seed = () => Math.floor(Math.random() * 1e9);
const backOf = (w: Where) => !w.course && w.layout === "back";

function Seg<T extends string>({ value, set, options, label }: { value: T; set: (v: T) => void; options: readonly (readonly [T, string])[]; label: string }) {
  return <div className="seg duel-seg" role="group" aria-label={label}>{options.map(([k, l]) => <button key={k} type="button" className={value === k ? "on" : ""} aria-pressed={value === k} onClick={() => set(k)}>{l}</button>)}</div>;
}
function WherePick({ w, set }: { w: Where; set: (w: Where) => void }) {
  return <><h4>Where</h4>
    <select className="duel-course" aria-label="Course" value={w.course} onChange={(e) => { const c = e.target.value; set({ course: c, layout: layouts(c)[0][0] }); }}><option value="">{NEWPORT_NAME}</option>{AWAY.slice().sort((a, b) => a.name.localeCompare(b.name)).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
    <Seg label="Holes" value={w.layout} set={(layout) => set({ ...w, layout })} options={layouts(w.course)} /></>;
}
const Pick = ({ label, value, set, children }: { label: string; value: number; set: (n: number) => void; children: ReactNode }) => <label><small>{label}</small><select value={value} onChange={(e) => set(+e.target.value)}>{children}</select></label>;
const teeOptions = TEES.map((t, i) => <option key={t} value={i}>{t}</option>), diffOptions = DIFFS.map((d, i) => <option key={d} value={i}>{d}</option>);
const CARRY = Array.from({ length: 21 }, (_, i) => 120 + i * 10);

interface Row { name: string; tee: number; diff: number; carry: number; }
const lastRows = (): Row[] => { try { const x = JSON.parse(localStorage.getItem(KEY) || "[]") as Row[]; return Array.isArray(x) && x.length >= 2 && x.length <= 4 && x.every((r) => r && typeof r.name === "string" && [0, 1, 2].includes(r.tee) && [0, 1, 2, 3].includes(r.diff) && (r.carry === 0 || CARRY.includes(r.carry))) ? x : []; } catch { return []; } };

export function PassSetup({ me, tee, diff, start, msg }: { me: string; tee: number; diff: number; start: (d: Duel) => void; msg: string }) {
  const [rows, setRows] = useState<Row[]>(() => { const l = lastRows(); return l.length ? l : [{ name: me.slice(0, 14), tee, diff, carry: 0 }, { name: "", tee, diff, carry: 0 }]; });
  const [w, setW] = useState<Where>({ course: "", layout: "front" }), [game, setGame] = useState<DuelGame>("stroke"), [by, setBy] = useState<"hole" | "shot">("hole");
  const play: DuelGame = game === "match" && rows.length > 2 ? "stroke" : game, edit = (i: number, x: Partial<Row>) => setRows((r) => r.map((y, k) => k === i ? { ...y, ...x } : y));
  const go = () => {
    const names: string[] = []; for (const [i, r] of rows.entries()) { const n = r.name.trim().slice(0, 14) || `Player ${i + 1}`; names.push(names.includes(n) ? `${n.slice(0, 12)} ${i + 1}` : n); }
    try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch { /* optional */ }
    start(newDuel({ id: idFor(w, "pass", tag()), game: play, seed: seed(), course: w.course, back: backOf(w), by, players: rows.map((r, i) => newPlayer(names[i], r.tee, r.diff, r.carry, count(w))) }));
  };
  return <div className="duel">
    <p className="small">Two to four people, one phone. Everyone gets the same pins and wind.</p>
    <h4>Who's playing</h4>
    {rows.map((r, i) => <section key={i} className="duel-row">
      <div><Dot i={i} /><input value={r.name} maxLength={14} placeholder={`Player ${i + 1}`} aria-label={`Player ${i + 1} name`} autoComplete="off" onChange={(e) => edit(i, { name: e.target.value })} />{rows.length > 2 && <button type="button" className="duel-x" aria-label={`Remove player ${i + 1}`} onClick={() => setRows((x) => x.filter((_, k) => k !== i))}>×</button>}</div>
      <div><Pick label="Tees" value={r.tee} set={(t) => edit(i, { tee: t })}>{teeOptions}</Pick><Pick label="Level" value={r.diff} set={(d) => edit(i, { diff: d })}>{diffOptions}</Pick><Pick label="Drives it" value={r.carry} set={(c) => edit(i, { carry: c })}><option value={0}>My bag</option>{CARRY.map((c) => <option key={c} value={c}>{c} yd</option>)}</Pick></div>
    </section>)}
    {rows.length < 4 && <button type="button" className="duel-more" onClick={() => setRows((r) => [...r, { name: "", tee, diff, carry: 0 }])}>+ Add a player</button>}
    <WherePick w={w} set={setW} />
    <h4>Game</h4>
    <Seg label="Game" value={play} set={setGame} options={DUEL_GAMES.filter((g) => g.id !== "match" || rows.length === 2).map((g) => [g.id, g.name] as const)} />
    <p className="muted small">{DUEL_GAMES.find((g) => g.id === play)!.line}{rows.length > 2 ? " Match play is for two players." : ""}</p>
    <h4>Pass the phone</h4>
    <Seg label="Pass the phone" value={by} set={setBy} options={[["hole", "After each hole"], ["shot", "After each shot"]]} />
    <p className="muted small">{by === "hole" ? "Finish the hole, then hand it over." : "Farthest from the hole goes next, like a real round."}</p>
    {msg && <p role="alert">{msg}</p>}
    <button type="button" className="primary duel-go" onClick={go}>Tee off</button>
    <p className="muted small">Just for fun. These rounds stay off the leaderboard, your handicap and Local Legend.</p>
  </div>;
}

/** The invite: the phone's own share sheet, or a copied message. */
export function SendInvite({ code, d }: { code: string; d: Duel }) {
  const [copied, setCopied] = useState(false), url = `${GAME_URL}#play=${code}`, text = `Play me head to head in Newport Golf. ${duelPlace(d)}, ${d.players[0].holes.length} holes. Tap the link${d.pin ? `, or open Quick round, Head to head and type ${d.pin}` : ""}.`;
  const send = async () => {
    if (typeof navigator.share === "function") { try { await navigator.share({ title: "Newport Golf", text, url }); return; } catch (e) { if ((e as Error)?.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); setCopied(true); } catch { /* the code is on screen */ }
  };
  return <button type="button" className="primary" onClick={() => void send()}>{copied ? "Copied. Paste it in a text" : "Send invite"}</button>;
}

const STYLES = [["shot", "Take turns", "You hit, they hit. Watch each other's ball fly."], ["live", "Own pace, live scores", "Nobody waits. See everyone's score and what hole they're on."], ["end", "Own pace, reveal at the end", "Scores stay secret until everyone finishes."]] as const;
export const seated = (d: Duel, seat: number): Duel => d.by === "own" ? { ...place(d, seat), seat } : { ...d, seat };
/** One line for the list of matches. */
function matchLine(d: Duel): string {
  if (d.done) return tally(d, pars0(d)).line; const others = d.players.map((p, i) => ({ p, i })).filter(({ p, i }) => i !== d.seat && p.name); if (!others.length) return "Nobody has joined yet";
  if (d.by !== "own") return d.turn === d.seat ? "Your turn" : `${others[0].p.name}'s turn`;
  const me = holeNow(d, d.seat!); return `${me ? `You're on ${me}` : "You're in"}. ${others.map(({ p, i }) => { const h = holeNow(d, i); return h ? `${p.name} on ${h}` : `${p.name} is in`; }).join(", ")}`;
}
const pars0 = (d: Duel): number[] => { const g = (d.course ? awayGeos(d.course) : dayGeos()).map((x) => x.hole.par), o = d.course ? awayRound(d.id)?.order ?? [] : d.players[0].holes.map((_, i) => (d.back ? 9 : 0) + i); return o.map((i) => g[i] ?? 4); };

export interface MatchState { code: string; vs: string; line: string; /** What it wants from this player, if anything. */ wants: "" | "turn" | "play" | "result"; }
/** Looks up every open match, and recent finished ones in case a friend wants a rematch. */
export async function matchStates(skip = ""): Promise<MatchState[]> {
  await flushOut(skip).catch(() => {}); const out: MatchState[] = [], day = 864e5;
  for (const m of matches().filter((x) => !x.done || !x.seen || !x.next && Date.now() - x.at < 3 * day).slice(0, 8)) try {
    const s = await pull(m.code); if (!s) continue; const d = seated(s.d, m.seat); if (d.course) await loadAway(d.course); const vs = othersOf(d) || m.vs;
    if (d.done) { noteResult(m.code, resultsFor(d, pars0(d))); patchMatch(m.code, { vs, done: true, next: d.next, line: matchLine(d) }); if (d.next && !matches().some((x) => x.code === d.next)) noteMatch({ code: d.next, seat: m.seat, vs, at: Date.now(), done: false }); }
    else if (vs !== m.vs) patchMatch(m.code, { vs });
    out.push({ code: m.code, vs, line: matchLine(d), wants: d.done ? (m.seen ? "" : "result") : !othersOf(d) ? "" : d.by === "own" ? (isIn(d.players[m.seat]) ? "" : "play") : d.turn === m.seat ? "turn" : "" });
    if (d.next && !out.some((x) => x.code === d.next)) { const r = await pull(d.next); if (r && !r.d.done) { const x = seated(r.d, m.seat); out.push({ code: d.next, vs, line: matchLine(x), wants: x.by === "own" ? (isIn(x.players[m.seat]) ? "" : "play") : x.turn === m.seat ? "turn" : "" }); } }
  } catch { break; }
  const seen = new Set<string>(); return out.filter((x) => !seen.has(x.code) && seen.add(x.code));
}
const RecordList = ({ rows }: { rows: Tab[] }) => rows.length ? <><h4>Your record</h4><ul className="duel-rec">{rows.slice(0, 8).map((r) => <li key={r.name}>{recordLine(r)}</li>)}</ul></> : null;

export function H2HSetup({ me, tee, diff, open, code: first, msg }: { me: string; tee: number; diff: number; /** Opens a match on this phone. */ open: (s: Seen, fresh: boolean) => void; code: string; msg: string }) {
  const [tab, setTab] = useState<"new" | "join">(first ? "join" : "new"), [name, setName] = useState(me.slice(0, 14)), [t, setT] = useState(tee), [lv, setLv] = useState(diff);
  const [w, setW] = useState<Where>({ course: "", layout: "front" }), [game, setGame] = useState<DuelGame>("match"), [style, setStyle] = useState<"shot" | "live" | "end">("shot"), [states, setStates] = useState<Record<string, MatchState>>({});
  const [code, setCode] = useState(first), [found, setFound] = useState<Seen | null>(null), [note, setNote] = useState(""), [busy, setBusy] = useState(false), [mine, setMine] = useState(matches);
  const nm = name.trim().slice(0, 14), act = async (f: () => Promise<void>) => { if (busy) return; setBusy(true); setNote(""); try { await f(); } catch { setNote("Couldn't connect. Check your signal and try again."); } setBusy(false); };
  const who = <><h4>You</h4><section className="duel-row"><div><Dot i={tab === "new" ? 0 : 1} /><input value={name} maxLength={14} placeholder="Your name" aria-label="Your name" onChange={(e) => setName(e.target.value)} /></div><div><Pick label="Tees" value={t} set={setT}>{teeOptions}</Pick><Pick label="Level" value={lv} set={setLv}>{diffOptions}</Pick></div></section></>;
  const create = () => act(async () => {
    const c = newCode(), pin = await claimPin(c), n = count(w), d: Duel = { ...newDuel({ id: idFor(w, "h2h", c), game, seed: seed(), course: w.course, back: backOf(w), by: style === "shot" ? "shot" : "own", ...(style === "end" ? { hide: true } : {}), players: [newPlayer(nm, t, lv, 0, n), newPlayer("", t, lv, 0, n)] }), code: c, pin };
    const r = await push(d, null); if (r === "moved") { setNote("That didn't go through. Try again."); return; }
    noteMatch({ code: c, seat: 0, vs: "", at: Date.now(), done: false }); open({ d: { ...d, seat: 0 }, ver: r.ver }, true);
  });
  const look = (typed: string) => act(async () => { let c = typed;
    if (okPin(c)) { const k = await findPin(c); if (!k) { setNote("No match with that code. Codes last one day. Check it with your friend."); return; } c = k; }
    if (!okCode(c)) { setNote("Codes are three digits."); return; }
    await flushOut().catch(() => {}); const s = await pull(c); if (!s) { setNote("No match with that code. Check it with your friend."); return; }
    const had = matches().find((m) => m.code === c); if (had) { open({ ...s, d: seated(s.d, had.seat) }, false); return; }
    if (freeSeat(s.d) < 0) { setNote(s.d.done ? "That match has finished." : "Someone has already joined that match."); return; } setFound(s);
  });
  useEffect(() => { let on = true; void matchStates().then((l) => { if (on) { setStates(Object.fromEntries(l.map((x) => [x.code, x]))); setMine(matches()); } }); return () => { on = false; }; }, []);
  useEffect(() => { if (okCode(first)) void look(first); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- came in on an invite link
  const join = () => act(async () => {
    let s: Seen | null = found; for (let i = 0; i < 4 && s; i++) { // the host may be mid-shot: look again and retry
      const at = freeSeat(s.d); if (at < 0) { setNote("Someone has already joined that match."); setFound(null); return; }
      const nm2 = s.d.players.some((p) => p.name === nm) ? `${nm.slice(0, 12)} ${at + 1}` : nm, me2 = newPlayer(nm2, t, lv, 0, s.d.players[0].holes.length), players = s.d.players.slice(); players[at] = me2;
      const d: Duel = { ...s.d, players, order: players.map((_, k) => s!.d.order[k] ?? k) }, r = await push(d, s.ver);
      if (r !== "moved") { const x = seated(d, at); noteMatch({ code: d.code!, seat: at, vs: othersOf(x), at: Date.now(), done: false }); open({ d: x, ver: r.ver }, false); return; }
      s = await pull(d.code!);
    } setNote("That didn't go through. Try again.");
  });
  return <div className="duel">
    <p className="small">Play a friend, each on your own phone.</p>
    <Seg label="Start or join" value={tab} set={(x) => { setTab(x); setNote(""); }} options={[["new", "Start a match"], ["join", "Join with a code"]]} />
    {tab === "new" ? <>
      <h4>How you play</h4><div className="duel-styles" role="group" aria-label="How you play">{STYLES.map(([k, l, x]) => <button key={k} type="button" className={style === k ? "on" : ""} aria-pressed={style === k} onClick={() => setStyle(k)}><b>{l}</b><small>{x}</small></button>)}</div>
      {who}<WherePick w={w} set={setW} />
      <h4>Game</h4><Seg label="Game" value={game} set={setGame} options={DUEL_GAMES.map((g) => [g.id, g.name] as const)} /><p className="muted small">{DUEL_GAMES.find((g) => g.id === game)!.line.replace(" It ends when someone can't be caught.", style === "shot" ? " It ends when someone can't be caught." : "")}{style !== "shot" ? (game === "match" ? " Two players." : ` Up to ${MAX_OWN} players, all on the same code.`) : ""}</p>
      <button type="button" className="primary duel-go" disabled={!nm || busy} onClick={create}>{busy ? "Setting up…" : nm ? "Create match" : "Add your name first"}</button></>
      : found ? <><section className="duel-found"><b>{found.d.players[0].name} {found.d.by === "own" ? "challenged you" : "is waiting for you"}</b><p>{duelPlace(found.d)}, {found.d.players[0].holes.length} holes. {DUEL_GAMES.find((g) => g.id === found.d.game)!.name}. {found.d.by === "own" ? (found.d.hide ? "Play at your own pace. Scores show at the end." : "Play at your own pace with live scores.") : "You take turns, shot by shot."}</p></section>{who}
        <button type="button" className="primary duel-go" disabled={!nm || busy} onClick={join}>{busy ? "Joining…" : nm ? "Join match" : "Add your name first"}</button></>
      : <><label className="duel-code"><span>Code from your friend</span><input value={okCode(code) ? "Invite" : code} placeholder="123" aria-label="Match code" inputMode="numeric" autoComplete="off" readOnly={okCode(code)} onChange={(e) => { const c = cleanCode(e.target.value); setCode(okCode(c) ? c : c.replace(/\D/g, "").slice(0, 3)); }} /></label>
        <button type="button" className="primary duel-go" disabled={busy || !(okPin(code) || okCode(code))} onClick={() => look(code)}>{busy ? "Looking…" : "Find match"}</button></>}
    {(note || msg) && <p role="alert">{note || msg}</p>}
    {mine.length > 0 && !found && <><h4>Your matches</h4><ul className="duel-list">{mine.slice().sort((a, b) => +!!states[b.code]?.wants - +!!states[a.code]?.wants).map((m) => <li key={m.code} className={states[m.code]?.wants ? "hot" : ""}><button type="button" disabled={busy} onClick={() => look(m.code)}><b>{m.vs || "Waiting for a friend"}</b><small>{states[m.code] || m.line ? (states[m.code]?.line ?? m.line) + " · " : ""}{fmtDate(new Date(m.at).toLocaleDateString("en-CA"))}{m.done && !states[m.code] && !m.line ? " · finished" : ""}</small></button><button type="button" className="duel-x" aria-label={`Remove match with ${m.vs || "a friend"}`} onClick={() => { dropMatch(m.code); setMine(matches()); }}>×</button></li>)}</ul></>}
    <RecordList rows={records()} />
    <p className="muted small">You can leave and come back later. The game has to be open to see your friend's latest scores. These matches stay off the leaderboard and your handicap.</p>
  </div>;
}

/** Always on screen during the round. Tap for the full card. */
export function DuelStrip({ d, pars, open }: { d: Duel; pars: number[]; open: () => void }) {
  const own = d.by === "own", v = visible(d), t = tally(v, pars), me = d.seat ?? d.turn;
  if (own) return <button type="button" className="invite-strip duel-strip own" style={{ gridTemplateColumns: `repeat(${d.players.length}, minmax(0, 1fr))` }} onClick={open} aria-label={`${t.line}. Tap for the scorecard.`}>
    {d.players.map((p, i) => { const h = holeNow(d, i), sc = d.hide && !d.done && i !== me ? "" : d.game === "stroke" || d.hide && !d.done ? fmtToPar(toParOf(p, pars)) : standingOf(v, t, i, pars); return <span key={i} className={i === me ? "you" : ""}><small><Dot i={i} />{p.name || "Friend"}</small><em>{sc && p.name && <b>{sc}</b>}{!p.name ? "not in yet" : h ? `Hole ${h}` : "Done"}</em></span>; })}</button>;
  return <button type="button" className="invite-strip duel-strip" style={{ gridTemplateColumns: `repeat(${d.players.length}, minmax(0, 1fr))` }} onClick={open} aria-label={`${t.line}. Tap for the scorecard.`}>
    {d.players.map((p, i) => <span key={i} className={i === d.turn && !d.done ? "you" : ""}><small><Dot i={i} />{p.name || "Friend"}</small><b>{standingOf(d, t, i, pars)}</b></span>)}</button>;
}

export function DuelCard({ d: full, layout, bare }: { d: Duel; bare?: boolean; layout: { n: number; par: number }[] }) {
  const d = visible(full), secret = d !== full, pars = layout.map((l) => l.par), t = tally(d, pars), row = (a: number, b: number, name: string) => layout.length === 18 ? <tr className="sum" key={name}><td>{name}</td><td>{pars.slice(a, b).reduce((x, y) => x + y, 0)}</td>{d.players.map((p, i) => <td key={i}>{p.holes.slice(a, b).reduce((x, h) => x + (h.score ?? 0), 0) || ""}</td>)}</tr> : null;
  const line = (l: { n: number; par: number }, i: number) => <tr key={i}><td>{l.n}</td><td>{l.par}</td>{d.players.map((p, k) => { const s = p.holes[i].score, x = s === null ? 0 : s - l.par; return <td key={k} className={(t.holes[i] === k ? "won " : "") + (s === null ? "" : x < 0 ? "under" : x > 0 ? "over" : "")}>{s ?? ""}</td>; })}</tr>;
  return <section className="duel-card">{!bare && <strong>{secret ? "Scores show when everyone finishes" : full.by === "own" && !full.done ? (t.holes.length ? `${t.line} after ${t.holes.length}` : "Nothing to compare yet") : t.line}</strong>}
    <table><thead><tr><th>Hole</th><th>Par</th>{d.players.map((p, i) => <th key={i}><Dot i={i} />{p.name || "Friend"}{full.by === "own" && !full.done && p.name && <small>{holeNow(full, i) ? `Hole ${holeNow(full, i)}` : "Done"}</small>}</th>)}</tr></thead>
      <tbody>{layout.slice(0, 9).map(line)}{row(0, 9, "Out")}{layout.slice(9).map((l, i) => line(l, i + 9))}{row(9, 18, "In")}
        <tr className="sum"><td>Total</td><td>{pars.reduce((a, b) => a + b, 0)}</td>{d.players.map((p, i) => <td key={i}>{totalOf(p) || ""}{totalOf(p) ? <small>{fmtToPar(toParOf(p, pars))}</small> : null}</td>)}</tr>
        {d.game === "skins" && <tr className="sum"><td>Skins</td><td />{t.skins.map((s, i) => <td key={i}>{s}</td>)}</tr>}</tbody></table>
    <p className="muted small">Gold means that player won the hole.</p></section>;
}

/** Between turns: how the hole went, and who goes next. */
export function DuelCover({ d, layout, prev, ready, dist }: { d: Duel; layout: { n: number; par: number }[]; /** The hole that just ended, if one did. */ prev: number | null; ready: () => void; dist: string }) {
  const pars = layout.map((l) => l.par), t = tally(d, pars), p = d.players[d.turn], net = d.seat !== undefined, now = layout[d.hole];
  const done = d.players.filter((x) => x.holes[d.hole].score !== null);
  return <div className="duel-cover" role="dialog" aria-modal="true" aria-label={prev !== null ? "Hole result" : "Pass the phone"}><div>
    {prev !== null && <section className="duel-hole"><small>Hole {layout[prev].n} · Par {layout[prev].par}</small><strong>{holeLine(d, t, prev)}</strong>
      <ul>{d.players.map((x, i) => <li key={i} className={t.holes[prev] === i ? "won" : ""}><Dot i={i} /><span>{x.name || "Friend"}</span><b>{x.holes[prev].score}</b><i>{standingOf(d, t, i, pars)}</i></li>)}</ul><p>{d.game === "skins" ? `Next hole is worth ${t.pot} skin${t.pot > 1 ? "s" : ""}` : t.line}</p></section>}
    {!net && <><small>Pass the phone to</small><h2 style={{ color: DUEL_COLORS[d.turn] }}>{p.name}</h2><p>Hole {now.n}, par {now.par}. {p.ball ? `Shot ${p.ball.strokes + 1}, ${dist}.` : `${TEES[p.tee]} tees, ${dist}.`}</p>
      {prev === null && d.by === "hole" && done.length > 0 && <p className="muted">{done.map((x) => `${x.name} made ${x.holes[d.hole].score}`).join(". ")}.</p>}</>}
    <button type="button" className="primary" onClick={ready} autoFocus>{net ? "Next hole" : `${p.name}, I'm ready`}</button>
  </div></div>;
}

export function DuelLobby({ d, ready }: { d: Duel; ready: () => void }) {
  return <div className="duel-cover" role="dialog" aria-modal="true" aria-label="Match created"><div>
    <small>Match created</small>{d.pin && <h2 className="duel-big">{d.pin}</h2>}<p>{d.by === "own" && d.game !== "match" ? `Up to ${MAX_OWN - 1} friends open Head to head and type this.` : "Your friend opens Head to head and types this."} Or text them a link.</p>
    <SendInvite code={d.code!} d={d} /><button type="button" className="duel-more" onClick={ready}>{d.by === "own" ? "Start my round" : "Hit my first tee shot"}</button><p className="muted">{d.by === "own" ? "No need to wait. They can play any time today, or later with the link." : "You can start now. They'll see your drive when they join."}</p></div></div>;
}

export function DuelWait({ d, note }: { d: Duel; note: string }) {
  const them = d.players[1 - (d.seat ?? 0)].name;
  return <div className="duel-wait" role="status">{them ? <><b><span className="duel-pulse" style={{ background: DUEL_COLORS[d.turn] }} />{them}'s turn</b><small>{note || "You'll see it as soon as they hit."}</small></> : <><b>Waiting for your friend</b><small>{note || (d.pin ? <>Code <strong>{d.pin}</strong></> : "Send them the link.")}</small><SendInvite code={d.code!} d={d} /></>}</div>;
}

/** Own pace, and this player has finished first. Updates while the others play on. */
export function DuelIn({ d, layout, note }: { d: Duel; layout: { n: number; par: number }[]; note: string }) {
  const pars = layout.map((l) => l.par), me = d.players[d.seat ?? d.turn], alone = d.players.some((p) => !p.name);
  return <><section className="podium plain duel-win"><small>You're in, {me.name}</small><strong>{totalOf(me)} ({fmtToPar(toParOf(me, pars))})</strong><small>{note || (alone ? "Nobody has joined yet." : "The result shows here once everyone finishes.")}</small></section>
    <ul className="duel-out">{d.players.map((p, i) => i === (d.seat ?? d.turn) || !p.name ? null : <li key={i}><Dot i={i} /><b>{p.name}</b><span>{isIn(p) ? "Done" : `On hole ${holeNow(d, i)}`}{!d.hide && ` · ${fmtToPar(toParOf(p, pars))}`}</span></li>)}</ul>
    {alone && <SendInvite code={d.code!} d={d} />}<DuelCard d={d} layout={layout} /><p className="muted small">You can leave. Find this match again under Head to head.</p></>;
}

export function DuelResult({ d, layout, asked }: { d: Duel; layout: { n: number; par: number }[]; /** A friend has already set up the rematch. */ asked: boolean }) {
  const t = tally(d, layout.map((l) => l.par)), one = t.winners.length === 1 ? t.winners[0] : -1;
  const [tabs, setTabs] = useState<Tab[]>([]); useEffect(() => { if (!d.code) return; patchMatch(d.code, { line: t.line }); noteResult(d.code, resultsFor(d, layout.map((l) => l.par))); const names = d.players.filter((_, i) => i !== d.seat).map((p) => p.name.toLowerCase()); setTabs(records().filter((r) => names.includes(r.name.toLowerCase()))); }, [d.code]); // eslint-disable-line react-hooks/exhaustive-deps
  return <><section className="podium plain duel-win"><small>{DUEL_GAMES.find((g) => g.id === d.game)!.name} · {duelPlace(d)}</small><strong style={{ color: one >= 0 ? DUEL_COLORS[one] : undefined }}>{t.line}</strong>{tabs.map((r) => <small key={r.name}>{recordLine(r)}</small>)}</section>{asked && <p className="duel-asked" role="status">{othersOf(d)} wants a rematch</p>}<DuelCard d={d} layout={layout} bare /></>;
}
