import { lazy, Suspense, Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
const BeltEnd = lazy(() => import("./BeltPage").then((m) => ({ default: m.BeltEnd })));
import { wordFor } from "./road/Boards";
import { ModeMark } from "./Emblems";
import { awayGeos, dayGeos, TEES } from "./engine/engine";
import { awayCourse, awayId, awayRound, loadAway, type AwayLayout } from "./away";
import { DIFFS, fmtToPar } from "./game";
import { clocks, neverBegan, imIn, DUEL_COLORS, DUEL_GAMES, freeSeat, holeLine, isIn, MAX_OWN, othersOf, place, visible, type Tab, newDuel, newPlayer, recordLine, resultsFor, standingOf, tally, toParOf, totalOf, type Duel, type DuelGame } from "./duel";
import { inviteNow, quitMatch, serverNow, settleLate, claimPin, cleanCode, dropMatch, findPin, flushOut, matches, newCode, noteMatch, noteResult, okCode, okPin, patchMatch, pull, push, records, type Seen } from "./duelnet";
import { GAME_URL } from "./Share";
import { CoursePick, HZ30, PlaceButton } from "./CoursePick";
import { groupAt } from "./league";
import { MatchStory } from "./MatchStory";
import { pickedTracer } from "./tracer";
import { BandPick, BANDS, bandsOf, myBand, okBand, setMyBand, type Band } from "./bands";
import { countMatch, sentSign, stripsOf, WinnerCard } from "./sign";
import { lineOf, muted, SAY, setMuted } from "./say";
import { nameKey } from "./career";

const KEY = "newport-pass-setup-v1";
export const duelPlace = (d: Pick<Duel, "course" | "map">): string => d.course ? awayCourse(d.course)?.name ?? "another course" : d.map ? "Horizon Golf 2030" : "Newport";
/** The number on the tee sign of a player's current hole, or "" once they're in. */
export const holeNow = (d: Duel, i: number): string => { const k = d.players[i].holes.findIndex((h) => h.score === null); return k < 0 ? "" : String((d.course ? awayRound(d.id)?.order[k] ?? k : (d.back ? 9 : 0) + k) + 1); };
const Dot = ({ i }: { i: number }) => <i className="duel-dot" style={{ background: DUEL_COLORS[i] }} aria-hidden="true" />;
export interface Where { course: string; layout: AwayLayout; }
export const count = (w: Where) => w.layout === "quick" ? 3 : w.layout === "twice" ? 18 : w.layout === "all" ? (!local(w.course) ? awayCourse(w.course)?.holes ?? 18 : 18) : 9;
/** Newport's own ground, today's or 2030's. */
export const local = (course: string) => !course || course === HZ30, whereOf = (w: Where) => local(w.course) ? { course: "", ...(w.course ? { map: 2030 as const } : {}) } : { course: w.course };
const layouts = (course: string): [AwayLayout, string][] => course && awayCourse(course)?.holes === 9 ? [["all", "9 holes"], ["twice", "18, twice round"]] : [...(!local(course) ? [] : [["quick", "3 holes"] as [AwayLayout, string]]), ["front", "Front 9"], ["back", "Back 9"], ["all", "18 holes"]];
const tag = () => Math.random().toString(36).slice(2, 10);
export const idFor = (w: Where, kind: "pass" | "h2h", t: string) => !local(w.course) ? awayId(w.course, "stroke", 0, w.layout) + kind + t : `${kind}-${t}`;
const seed = () => Math.floor(Math.random() * 1e9);
export const backOf = (w: Where) => local(w.course) && w.layout === "back";

export function Seg<T extends string | number>({ value, set, options, label }: { value: T; set: (v: T) => void; options: readonly (readonly [T, string])[]; label: string }) {
  return <div className="seg duel-seg" role="group" aria-label={label}>{options.map(([k, l]) => <button key={k} type="button" className={value === k ? "on" : ""} aria-pressed={value === k} onClick={() => set(k)}>{l}</button>)}</div>;
}
export function WherePick({ w, set, browse }: { w: Where; set: (w: Where) => void; browse: () => void }) {
  return <><h4>Where</h4><PlaceButton id={w.course} go={browse} change />
    <Seg label="Holes" value={w.layout} set={(layout) => set({ ...w, layout })} options={layouts(w.course)} /></>;
}
export const Browse = ({ w, set, back }: { w: Where; set: (w: Where) => void; back: () => void }) => <CoursePick value={w.course} back={back} pick={(c) => { set({ course: c, layout: !local(c) && awayCourse(c)?.holes === 9 ? "all" : layouts(c).some(([l]) => l === w.layout) ? w.layout : "front" }); back(); }} />;
const Pick = ({ label, value, set, children }: { label: string; value: number; set: (n: number) => void; children: ReactNode }) => <label><small>{label}</small><select value={value} onChange={(e) => set(+e.target.value)}>{children}</select></label>;
const teeOptions = TEES.map((t, i) => <option key={t} value={i}>{t}</option>), diffOptions = DIFFS.map((d, i) => <option key={d} value={i}>{d}</option>);
const CARRY = Array.from({ length: 21 }, (_, i) => 120 + i * 10);

interface Row { name: string; tee: number; diff: number; carry: number; band?: Band; }
const Swatch = ({ c, on, go, label }: { c: number; on: boolean; go: () => void; label: string }) => <button type="button" className="band-sw" style={{ background: BANDS[c][1] }} aria-expanded={on} aria-label={label} onClick={go} />;
const mineBand = (): { band?: Band; tr?: number; sg: ReturnType<typeof sentSign> } => { const b = myBand(), tr = pickedTracer(); return { ...(b ? { band: b } : {}), ...(tr ? { tr } : {}), sg: sentSign() }; };
const bandOf = (r: Row, i: number): Band => r.band ?? (i === 0 ? myBand() : undefined) ?? [[0, 4], [4, 6], [6, 9], [9, 0]][i] as Band;
const lastRows = (): Row[] => { try { const x = JSON.parse(localStorage.getItem(KEY) || "[]") as Row[]; return Array.isArray(x) && x.length >= 2 && x.length <= 4 && x.every((r) => r && typeof r.name === "string" && [0, 1, 2].includes(r.tee) && [0, 1, 2, 3].includes(r.diff) && (r.carry === 0 || CARRY.includes(r.carry)) && (r.band === undefined || okBand(r.band))) ? x : []; } catch { return []; } };

export function PassSetup({ me, tee, diff, start, msg }: { me: string; tee: number; diff: number; start: (d: Duel) => void; msg: string }) {
  const [rows, setRows] = useState<Row[]>(() => { const l = lastRows(); return l.length ? l : [{ name: me.slice(0, 14), tee, diff, carry: 0 }, { name: "", tee, diff, carry: 0 }]; });
  const [coloring, setColoring] = useState(-1), [browsing, setBrowsing] = useState(false), [w, setW] = useState<Where>({ course: "", layout: "front" }), [game, setGame] = useState<DuelGame>("stroke"), [by, setBy] = useState<"hole" | "shot">("hole");
  const play: DuelGame = game === "match" && rows.length > 2 ? "stroke" : game, edit = (i: number, x: Partial<Row>) => setRows((r) => r.map((y, k) => k === i ? { ...y, ...x } : y));
  const go = () => {
    const names: string[] = []; for (const [i, r] of rows.entries()) { const n = r.name.trim().slice(0, 14) || `Player ${i + 1}`; names.push(names.includes(n) ? `${n.slice(0, 12)} ${i + 1}` : n); }
    try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch { /* optional */ }
    start(newDuel({ id: idFor(w, "pass", tag()), game: play, seed: seed(), ...whereOf(w), back: backOf(w), by, players: rows.map((r, i) => ({ ...newPlayer(names[i], r.tee, r.diff, r.carry, count(w)), band: bandOf(r, i) })) }));
  };
  if (browsing) return <Browse w={w} set={setW} back={() => setBrowsing(false)} />;
  return <div className="duel">
    <p className="small">Two to four people, one phone. Everyone gets the same pins and wind.</p>
    <h4>Who's playing</h4>
    {rows.map((r, i) => <section key={i} className="duel-row">
      <div><Dot i={i} /><input value={r.name} maxLength={14} placeholder={`Player ${i + 1}`} aria-label={`Player ${i + 1} name`} autoComplete="off" onChange={(e) => edit(i, { name: e.target.value })} /><Swatch c={bandOf(r, i)[0]} on={coloring === i} go={() => setColoring(coloring === i ? -1 : i)} label={`Color for ${r.name || `player ${i + 1}`}`} />{rows.length > 2 && <button type="button" className="duel-x" aria-label={`Remove player ${i + 1}`} onClick={() => setRows((x) => x.filter((_, k) => k !== i))}>×</button>}</div>
      <div><Pick label="Tees" value={r.tee} set={(t) => edit(i, { tee: t })}>{teeOptions}</Pick><Pick label="Level" value={r.diff} set={(d) => edit(i, { diff: d })}>{diffOptions}</Pick><Pick label="Drives it" value={r.carry} set={(c) => edit(i, { carry: c })}><option value={0}>My bag</option>{CARRY.map((c) => <option key={c} value={c}>{c} yd</option>)}</Pick></div>
      {coloring === i && <BandPick value={bandOf(r, i)} name={r.name} set={(b) => edit(i, { band: b })} />}
    </section>)}
    {rows.length < 4 && <button type="button" className="duel-more" onClick={() => setRows((r) => [...r, { name: "", tee, diff, carry: 0 }])}>+ Add a player</button>}
    <WherePick w={w} set={setW} browse={() => setBrowsing(true)} />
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

/** Opens the phone's share sheet with a link to the match. True when it was copied instead. */
async function sendText(code: string, text: string): Promise<boolean> {
  const url = `${GAME_URL}vs/#play=${code}`;
  if (typeof navigator.share === "function") { try { await navigator.share({ text, url }); return false; } catch (e) { if ((e as Error)?.name === "AbortError") return false; } }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); return true; } catch { return false; }
}
/** A friendly poke, by text. */
export function Nudge({ code, own, className = "" }: { code: string; own: boolean; className?: string }) {
  const [copied, setCopied] = useState(false);
  return <button type="button" className={"duel-nudge " + className} onClick={() => void sendText(code, own ? "Still waiting on you to finish our match." : "Your shot. I'm waiting.").then((c) => setCopied(c))}>{copied ? "Copied" : "Nudge"}</button>;
}
/** The invite: the phone's own share sheet, or a copied message. */
export function SendInvite({ code, d }: { code: string; d: Duel }) {
  const [copied, setCopied] = useState(false), text = `You vs. me${d.course || d.map ? ` at ${duelPlace(d)}` : ""}.${d.pin ? ` Code ${d.pin}` : ""}`;
  const send = async () => { if (await sendText(code, text)) setCopied(true); };
  return <button type="button" className="primary" onClick={() => void send()}>{copied ? "Copied. Paste it in a text" : "Send invite"}</button>;
}

/** The names this phone already knows: friends it has invited or played. */
const pals = (): string[] => { const seen = new Set<string>(); return [...matches().flatMap((m) => [m.to ?? "", ...(m.vs ? m.vs.split(/, | and /) : [])]), ...records().map((r) => r.name)].map((x) => x.trim()).filter((x) => { const k = x.toLowerCase(); return x && !seen.has(k) && !!seen.add(k); }).slice(0, 4); };
type Book = { select(p: string[], o: { multiple: boolean }): Promise<{ name?: string[] }[]> };
/** Labels an invite with a name. It never leaves this phone. Some Android phones can pick from contacts; iPhones don't let websites see them. */
export function PalInput({ value, set, auto, done }: { value: string; set: (x: string) => void; auto?: boolean; done?: (x: string) => void }) {
  const [known] = useState(pals), book = (navigator as unknown as { contacts?: Book }).contacts, give = (x: string) => { const n = x.trim().slice(0, 20); set(n); done?.(n); };
  return <div className="pal"><form onSubmit={(e) => { e.preventDefault(); give(value); }}><input value={value} maxLength={20} autoFocus={auto} placeholder="Their name" aria-label="Who is it for?" autoComplete="off" autoCapitalize="words" enterKeyHint="done" onChange={(e) => set(e.target.value)} />{done && <button type="submit" className="mc-go">Save</button>}{typeof book?.select === "function" && <button type="button" onClick={() => { void book.select(["name"], { multiple: false }).then((r) => { const n = r[0]?.name?.[0]; if (n) give(n); }).catch(() => { /* they backed out */ }); }}>Contacts</button>}</form>
    {known.length > 0 && <div className="pal-known">{known.map((x) => <button key={x} type="button" onClick={() => give(x)}>{x}</button>)}</div>}</div>;
}

const STYLES = [["shot", "Take turns", "You hit, they hit. Watch each other's ball fly."], ["live", "Own pace, live scores", "Nobody waits. See everyone's score and what hole they're on."], ["end", "Own pace, reveal at the end", "Scores stay secret until everyone finishes."]] as const;
export const seated = (d: Duel, seat: number): Duel => d.by === "own" ? { ...place(d, seat), seat } : { ...d, seat };
/** One line for the list of matches. */
const daysLeft = (d: Duel, since: number): string => {
  const c = clocks(d, serverNow(), since).filter((x) => x.left < 3 * 864e5).sort((a, b) => Number(b.i === d.seat) - Number(a.i === d.seat) || a.left - b.left)[0]; if (!c) return ""; const n = Math.max(1, Math.ceil(c.left / 864e5));
  return `. ${c.i === d.seat ? "You have" : `${d.players[c.i].name} has`} ${n} day${n > 1 ? "s" : ""} left`;
};
/** Quits for good, and writes down how it went. */
export async function giveUp(code: string, seat: number): Promise<void> {
  const q = await quitMatch(code, seat); if (!q) { dropMatch(code); return; } const d = seated(q, seat); if (d.course) await loadAway(d.course);
  noteResult(code, resultsFor(d, pars0(d))); patchMatch(code, { done: true, seen: true, line: matchLine(d) });
}
export const quitAsk = (d: { players: { name: string; out?: string }[]; seat?: number }, free = false): string => { if (free) return "Turn down this rematch? Nobody has played it, so it won't count."; const l = d.players.filter((p, i) => i !== d.seat && p.name && !p.out); return `Quit this match for good? ${l.length === 1 ? `${l[0].name} gets the win.` : "It counts as a loss, and the others play on."} To finish later, use Main menu instead.`; };
function matchLine(d: Duel): string {
  if (d.done) return tally(d, pars0(d)).line; const others = d.players.map((p, i) => ({ p, i })).filter(({ p, i }) => i !== d.seat && p.name); if (!others.length) return "Nobody has joined yet";
  if (d.by !== "own") return d.turn === d.seat ? "Your turn" : `${others[0].p.name}'s turn`;
  if (d.players[d.seat!].out) return d.players[d.seat!].out === "quit" ? "You quit" : "You ran out of time";
  const me = holeNow(d, d.seat!); return `${me ? `You're on ${me}` : "You're in"}. ${others.map(({ p, i }) => { if (p.out) return `${p.name} is out`; const h = holeNow(d, i); return h ? `${p.name} on ${h}` : `${p.name} is in`; }).join(", ")}`;
}
const pars0 = (d: Duel): number[] => { const g = (d.course ? awayGeos(d.course) : dayGeos()).map((x) => x.hole.par), o = d.course ? awayRound(d.id)?.order ?? [] : d.players[0].holes.map((_, i) => (d.back ? 9 : 0) + i); return o.map((i) => g[i] ?? 4); };

/** Calling cards earned from a finished match. Safe to run twice. */
function noteCards(d: Duel): void {
  if (neverBegan(d)) return;
  if (!d.code || !d.done || d.seat === undefined || d.players[d.seat].out) return; const pars = pars0(d), me = d.players[d.seat], full = (p: Duel["players"][number]) => !!p.name && !p.out && p.holes.every((h) => h.score !== null);
  const by = d.game === "stroke" && full(me) ? Math.max(0, ...d.players.filter((p) => p !== me && full(p)).map((p) => toParOf(p, pars) - toParOf(me, pars))) : 0; const t = tally(d, pars), won = t.winners.length === 1 && t.winners[0] === d.seat, close = won && !d.players.some((p) => p.out) && (d.game === "match" ? Math.abs(t.up) === 1 : d.game === "stroke" && d.players.some((p) => p !== me && full(p) && toParOf(p, pars) - toParOf(me, pars) === 1));
  countMatch(d.code, by, d.game === "skins" ? t.skins[d.seat] : 0, close, records());
}
/** One line of a match's scoreboard. */
export interface MatchRow { n: string; c: string; me: boolean; info: string; s: string; }
export interface MatchState { /** Days left, if it's getting close. */ note: string; about: string; rows: MatchRow[]; code: string; vs: string; line: string; own: boolean; at: number; done: boolean; joined: boolean; /** Leaving costs nobody anything: a rematch that hasn't started. */ free?: boolean; /** It ran out before anyone played. */ gone?: boolean; /** Somebody is playing this player for the belt. */ belt?: boolean; /** What it wants from this player, if anything. */ wants: "" | "turn" | "play" | "result"; }
function rowsOf(d: Duel): MatchRow[] {
  const own = d.by === "own", pars = pars0(d), v = visible(d), t = tally(v, pars), me = d.seat ?? 0, secret = !!d.hide && !d.done, col = stripsOf(d);
  return (secret ? d.players.map((_, i) => i) : ranked(v, t, pars)).filter((i) => d.players[i].name).map((i) => { const p = d.players[i], h = holeNow(d, i); return { n: p.name, c: col[i], me: i === me, info: d.done || p.out ? "" : own ? h ? `on ${h}` : "Done" : i === d.turn ? "up next" : "", s: secret && i !== me ? "–" : secret ? fmtToPar(toParOf(p, pars)) : standingOf(v, t, i, pars) }; });
}
const aboutOf = (d: Duel): string => `${DUEL_GAMES.find((g) => g.id === d.game)?.name ?? "Match"}, ${duelPlace(d)}`;
/** Looks up every open match, and recent finished ones in case a friend wants a rematch. */
const fresh = async (code: string): Promise<boolean> => { const s = await pull(code); return !!s && !(await inviteNow(s)).gone; };
export async function matchStates(skip = ""): Promise<MatchState[]> {
  await flushOut(skip).catch(() => {}); const out: MatchState[] = [], day = 864e5;
  for (const m of matches().filter((x) => !x.done || !x.seen || !x.next && Date.now() - x.at < 3 * day).slice(0, 16)) try {
    const s0 = await pull(m.code); if (!s0) continue; const inv = await inviteNow(s0); if (inv.gone) { // nobody took it up in a day: no winner, nothing on the record
      const vs = m.vs || othersOf(seated(inv.s.d, m.seat)), line = vs ? "The rematch expired. It doesn't count." : "Nobody joined in 24 hours, so it doesn't count. Tap to send a new one."; patchMatch(m.code, { vs, done: true, seen: true, line }); out.push({ code: m.code, vs, own: inv.s.d.by === "own", at: m.at, done: true, joined: !!vs, free: true, gone: true, line, note: "", about: "", rows: [], wants: "" }); continue; }
    const since = Date.parse(s0.ver), s = await settleLate(inv.s), d = seated(s.d, m.seat), gone = d.done || !!d.players[m.seat].out; if (d.course) await loadAway(d.course); const vs = othersOf(d) || m.vs;
    if (d.done) { noteResult(m.code, resultsFor(d, pars0(d))); noteCards(d); patchMatch(m.code, { vs, done: true, next: d.next, line: matchLine(d) }); if (d.next && !matches().some((x) => x.code === d.next) && await fresh(d.next)) noteMatch({ code: d.next, seat: m.seat, vs, at: Date.now(), done: false }); }
    else if (vs !== m.vs) patchMatch(m.code, { vs });
    out.push({ code: m.code, vs, own: d.by === "own", at: m.at, done: gone, free: neverBegan(d), joined: !!othersOf(d), line: matchLine(d) + (gone ? "" : daysLeft(d, since)), note: gone ? "" : daysLeft(d, since).slice(2), ...(d.belt && m.seat === 1 && !d.done ? { belt: true } : {}), about: d.belt ? "For the belt" : aboutOf(d), rows: rowsOf(d), wants: d.done ? (m.seen ? "" : "result") : !othersOf(d) ? "" : d.by === "own" ? (imIn(d) ? "" : "play") : d.turn === m.seat ? "turn" : "" });
    if (d.next && !out.some((x) => x.code === d.next)) { const r = await pull(d.next); if (r && !r.d.done && !(await inviteNow(r)).gone) { const x = seated(r.d, m.seat); out.push({ code: d.next, vs, own: x.by === "own", at: Date.now(), done: false, joined: true, line: matchLine(x), note: "", about: aboutOf(x), rows: rowsOf(x), wants: x.by === "own" ? (isIn(x.players[m.seat]) ? "" : "play") : x.turn === m.seat ? "turn" : "" }); } }
  } catch { break; }
  const seen = new Set<string>(); return out.filter((x) => !seen.has(x.code) && seen.add(x.code));
}
export const RecordList = ({ rows }: { rows: Tab[] }) => rows.length ? <><h4>Your record</h4><ul className="duel-rec">{rows.slice(0, 8).map((r) => <li key={r.name}>{recordLine(r)}</li>)}</ul></> : null;

export function H2HSetup({ to = "", cup, account, foe, me, tee, diff, open, code: first, join: joinFirst, guest, msg }: { /** Who the invite is for, already filled in. */ to?: string; /** The number belongs to a group tournament. */ cup: (code: string) => void; /** Signed-in name, if any. */ account?: string; /** A friend picked from the Friends list. */ foe?: string; /** Start on the code box. */ join: boolean; /** `me` is a made-up name. */ guest: boolean; me: string; tee: number; diff: number; /** Opens a match on this phone. */ open: (s: Seen, fresh: boolean) => void; code: string; msg: string }) {
  const [tab, setTab] = useState<"new" | "join">(first || joinFirst ? "join" : "new"), [name, setName] = useState(me.slice(0, 14)), [t, setT] = useState(tee), [lv, setLv] = useState(diff);
  const [coloring, setColoring] = useState(false), [band, setBand] = useState<Band>(myBand() ?? [tab === "new" ? 0 : 4, tab === "new" ? 4 : 0]), [browsing, setBrowsing] = useState(false), [w, setW] = useState<Where>({ course: "", layout: "front" }), [game, setGame] = useState<DuelGame>("match"), [style, setStyle] = useState<"shot" | "live" | "end">("shot");
  const [code, setCode] = useState(first), [found, setFound] = useState<Seen | null>(null), [claim, setClaim] = useState<Seen | null>(null), [note, setNote] = useState(""), [busy, setBusy] = useState(false), [pal, setPal] = useState(to);
  const nm = name.trim().slice(0, 14), act = async (f: () => Promise<void>) => { if (busy) return; setBusy(true); setNote(""); try { await f(); } catch { setNote("Couldn't connect. Check your signal and try again."); } setBusy(false); };
  const who = <><h4>You</h4><section className="duel-row"><div><Dot i={tab === "new" ? 0 : 1} /><input value={name} maxLength={14} placeholder="Your name" aria-label="Your name" onChange={(e) => setName(e.target.value)} /><Swatch c={band[0]} on={coloring} go={() => setColoring(!coloring)} label="Your color" /></div><div><Pick label="Tees" value={t} set={setT}>{teeOptions}</Pick><Pick label="Level" value={lv} set={setLv}>{diffOptions}</Pick></div>{coloring && <BandPick value={band} name={nm} set={(b) => { setBand(b); setMyBand(b); }} />}</section>{guest && <p className="muted small">Playing as a guest. Change the name if you like.</p>}</>;
  const create = () => act(async () => {
    const c = newCode(), n = count(w), d0: Duel = { ...newDuel({ id: idFor(w, "h2h", c), game, seed: seed(), ...whereOf(w), back: backOf(w), by: style === "shot" ? "shot" : "own", ...(style === "end" ? { hide: true } : {}), players: [{ ...newPlayer(nm, t, lv, 0, n), at: serverNow(), ...mineBand(), ...(account ? { who: account } : {}) }, newPlayer("", t, lv, 0, n)] }), code: c, made: serverNow() }, first = await push(d0, null); // the match is saved before its number, so a number never points at nothing
    if (first === "moved") { setNote("That didn't go through. Try again."); return; } const d: Duel = { ...d0, pin: await claimPin(c) }, r = await push(d, first.ver); if (r === "moved") { setNote("That didn't go through. Try again."); return; }
    noteMatch({ code: c, seat: 0, vs: "", ...(foe || pal.trim() ? { to: (foe ?? pal).trim().slice(0, 20) } : {}), at: Date.now(), done: false }); open({ d: { ...d, seat: 0 }, ver: r.ver }, true);
  });
  const look = (typed: string) => act(async () => { let c = typed;
    if (okPin(c)) { const k = await findPin(c); if (!k) { setNote("No match with that code. Check it with your friend."); return; } c = k; }
    if (!okCode(c)) { setNote("Codes are three digits."); return; }
    await flushOut().catch(() => {}); const s = await pull(c); if (!s) { if (await groupAt(c)) { cup(c); return; } setNote("No match with that code. Check it with your friend."); return; }
    const had = matches().find((m) => m.code === c); if (had) { open({ ...s, d: seated(s.d, had.seat) }, false); return; }
    const inv = freeSeat(s.d) >= 0 ? await inviteNow(s) : null, late = !!inv && (inv.gone || inv.shut);
    if ((freeSeat(s.d) < 0 || late && !inv!.gone) && typed === first) { setClaim(s); return; }
    if (late) { setNote("That invite expired. They last 24 hours, so ask for a new one."); return; }
    if (freeSeat(s.d) < 0) { setNote(s.d.done ? "That match has finished." : "Someone has already joined that match."); return; } setFound(s);
  });
  useEffect(() => { if (okCode(first)) void look(first); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- came in on an invite link
  const join = () => act(async () => {
    let s: Seen | null = found; for (let i = 0; i < 4 && s; i++) { // the host may be mid-shot: look again and retry
      const at = freeSeat(s.d); if (at < 0) { setNote("Someone has already joined that match."); setFound(null); return; }
      const inv = await inviteNow(s); s = inv.s; if (inv.gone || inv.shut) { setNote("That invite just expired. Ask for a new one."); setFound(null); return; }
      const nm2 = s.d.players.some((p) => p.name === nm) ? `${nm.slice(0, 12)} ${at + 1}` : nm, me2 = { ...newPlayer(nm2, t, lv, 0, s.d.players[0].holes.length), at: serverNow(), ...mineBand(), ...(account ? { who: account } : {}) }, players = s.d.players.map((p) => p.name && s!.d.by !== "own" ? { ...p, at: serverNow() } : p); players[at] = me2;
      const d: Duel = { ...s.d, players, order: players.map((_, k) => s!.d.order[k] ?? k) }, r = await push(d, s.ver);
      if (r !== "moved") { const x = seated(d, at); noteMatch({ code: d.code!, seat: at, vs: othersOf(x), at: Date.now(), done: false }); open({ d: x, ver: r.ver }, false); return; }
      s = await pull(d.code!);
    } setNote("That didn't go through. Try again.");
  });
  if (browsing) return <Browse w={w} set={setW} back={() => setBrowsing(false)} />;
  return <div className="duel">
    <p className="small">{foe ? `Set up the match. ${foe} gets an invite in the game.` : "Play a friend, each on your own phone."}</p>
    {!foe && <Seg label="Start or join" value={tab} set={(x) => { setTab(x); setNote(""); }} options={[["new", "Start a match"], ["join", "Join with a code"]]} />}
    {tab === "new" ? <>
      {!foe && <><h4>Who's it for? (optional)</h4><PalInput value={pal} set={setPal} /></>}
      <h4>How you play</h4><div className="duel-styles" role="group" aria-label="How you play">{STYLES.map(([k, l, x]) => <button key={k} type="button" className={style === k ? "on" : ""} aria-pressed={style === k} onClick={() => setStyle(k)}><b>{l}</b><small>{x}</small></button>)}</div>
      {who}<WherePick w={w} set={setW} browse={() => setBrowsing(true)} />
      <h4>Game</h4><Seg label="Game" value={game} set={setGame} options={DUEL_GAMES.map((g) => [g.id, g.name] as const)} /><p className="muted small">{DUEL_GAMES.find((g) => g.id === game)!.line.replace(" It ends when someone can't be caught.", style === "shot" ? " It ends when someone can't be caught." : "")}{style !== "shot" ? (game === "match" ? " Two players." : ` Up to ${MAX_OWN} players, all on the same code.`) : ""}</p>
      <button type="button" className="primary duel-go" disabled={!nm || busy} onClick={create}>{busy ? "Setting up…" : nm ? (foe ? `Challenge ${foe}` : "Create match") : "Add your name first"}</button></>
      : claim ? <section className="duel-found"><b>Which player are you?</b><p>{duelPlace(claim.d)}, {claim.d.players[0].holes.length} holes. Pick your name to carry on with this match here.</p>{claim.d.players.map((p, i) => <button key={i} type="button" className="duel-more" onClick={() => { const x = seated(claim.d, i); noteMatch({ code: claim.d.code!, seat: i, vs: othersOf(x), at: Date.now(), done: x.done, seen: x.done }); open({ d: x, ver: claim.ver }, false); }}><Dot i={i} /> {p.name}</button>)}</section>
      : found ? <><section className="duel-found"><b>{found.d.players[0].name} {found.d.by === "own" ? "challenged you" : "is waiting for you"}</b><p>{duelPlace(found.d)}, {found.d.players[0].holes.length} holes. {DUEL_GAMES.find((g) => g.id === found.d.game)!.name}. {found.d.by === "own" ? (found.d.hide ? "Play at your own pace. Scores show at the end." : "Play at your own pace with live scores.") : "You take turns, shot by shot."}</p></section>{who}
        <button type="button" className="primary duel-go" disabled={!nm || busy} onClick={join}>{busy ? "Joining…" : nm ? "Join match" : "Add your name first"}</button></>
      : <><label className="duel-code"><span>Code from your friend</span><input value={okCode(code) ? "Invite" : code} placeholder="123" aria-label="Match code" inputMode="numeric" autoComplete="off" readOnly={okCode(code)} onChange={(e) => { const c = cleanCode(e.target.value); setCode(okCode(c) ? c : c.replace(/\D/g, "").slice(0, 3)); }} /></label>
        <button type="button" className="primary duel-go" disabled={busy || !(okPin(code) || okCode(code))} onClick={() => look(code)}>{busy ? "Looking…" : "Find match"}</button></>}
    {(note || msg) && <p role="alert">{note || msg}</p>}
    <p className="muted small">Play as many matches at once as you like. You can leave and come back later, but seven days without a shot and you forfeit. Invites last 24 hours. If nobody joins, or a rematch never starts, it doesn't count. The game has to be open to see your friend's latest scores. These matches stay off the leaderboard and your handicap.</p>
  </div>;
}

/** Always on screen during the round. Tap for the full card. */
/** Best first, the way a leaderboard reads. */
const ranked = (d: Duel, t: ReturnType<typeof tally>, pars: number[]): number[] => { const v = (i: number) => !d.players[i].name ? 999 : d.players[i].out ? 998 : d.game === "skins" ? -t.skins[i] : d.game === "match" ? (i === 0 ? -t.up : t.up) : toParOf(d.players[i], pars); return d.players.map((_, i) => i).sort((a, b) => v(a) - v(b) || a - b); };
const LIES: Partial<Record<string, string>> = { green: "on the green", fairway: "in the fairway", rough: "in the rough", sand: "in the sand", trees: "in the trees", fringe: "on the fringe", tall: "in the tall grass" };
/** Where a friend is right now, for whoever is waiting on them. */
export const spotOf = (d: Duel, i: number): string => { const b = d.players[i].ball; return !holeNow(d, i) || d.players[i].out ? "" : !b?.strokes ? "On the tee" : `${b.strokes} ${b.strokes === 1 ? "shot" : "shots"}${LIES[b.lie] ? `, ${LIES[b.lie]}` : ""}`; };
/** The small TV scoreboard on the map. It slides away while a shot is on. */
export function DuelStrip({ d, pars, open, left, away, idle }: { /** Nothing hit on this hole yet, so there's time to watch the others. */ idle?: boolean; d: Duel; pars: number[]; open: () => void; left: boolean; away: boolean }) {
  const own = d.by === "own", v = visible(d), t = tally(v, pars), me = own ? d.seat ?? d.turn : d.turn, secret = !!d.hide && !d.done, col = stripsOf(d), edge = bandsOf(d);
  return <button type="button" className={"tower duel-strip" + (own ? " own" : "") + (left ? " left" : "") + (away ? " gone" : "")} onClick={open} tabIndex={away ? -1 : undefined} aria-label={`${t.line}. Tap for the scorecard.`}>
    {(secret ? d.players.map((_, i) => i) : ranked(v, t, pars)).map((i) => { const p = d.players[i], h = holeNow(d, i), sc = !p.name || secret && i !== me ? "–" : secret ? fmtToPar(toParOf(p, pars)) : standingOf(v, t, i, pars);
      return <Fragment key={i}><span className={i === me && !d.done ? "you" : ""} style={{ background: col[i] }}><i>{i === me && !d.done ? <svg viewBox="0 0 10 12" width="10" height="12" aria-hidden="true"><path d="M1 0l9 6-9 6z" fill="#fff" /></svg> : <Dot i={i} />}</i><em>{p.name || "Friend"}</em>{own && <u>{!p.name || p.out ? "" : h ? `on ${h}` : "Done"}</u>}<b>{sc}</b></span>{own && idle && !secret && !d.done && i !== me && p.name && spotOf(d, i) && <small className="strip-spot" style={{ borderColor: edge[i] }}>{spotOf(d, i)}</small>}</Fragment>; })}</button>;
}

/** What a friend just said, under the scoreboard for a few seconds. */
export function DuelSay({ d, from, left, done }: { d: Duel; from: number; left: boolean; done: () => void }) {
  const p = d.players[from], end = useRef(done); end.current = done; useEffect(() => { const k = setTimeout(() => end.current(), 6000); return () => clearTimeout(k); }, []);
  return p?.say ? <button type="button" className={"duel-say" + (left ? " left" : "")} onClick={done}><Dot i={from} /><span><b>{p.name}</b>{lineOf(p.say.i)}</span></button> : null;
}
/** Pick a quick line to send. One every few seconds, and the other phone can turn them off. */
export function SayPad({ d, send }: { d: Duel; send: (i: number) => void }) {
  const [g, setG] = useState(d.done ? "after" : "needle"), [wait, setWait] = useState(-1), [off, setOff] = useState(muted()), t = useRef(0), k = SAY.findIndex((x) => x.id === g); useEffect(() => () => clearTimeout(t.current), []);
  if (!d.code || !d.players.some((p, i) => p.name && i !== d.seat)) return null;
  return <section className="duel duel-pad">{d.done && <h4>Say something</h4>}{!d.done && <div className="duel-seg seg">{SAY.slice(0, 3).map((x) => <button type="button" key={x.id} className={x.id === g ? "on" : ""} aria-pressed={x.id === g} onClick={() => setG(x.id)}>{x.name}</button>)}</div>}
    <div className="duel-lines">{SAY[k].lines.map((l, i) => { const id = k * 10 + i; return <button type="button" key={l} className={wait === id ? "on" : ""} disabled={wait >= 0 && wait !== id} onClick={() => { if (wait >= 0) return; send(id); setWait(id); t.current = window.setTimeout(() => setWait(-1), 6000); }}>{wait === id ? "Sent" : l}</button>; })}</div>
    <button type="button" className="duel-more" aria-pressed={off} onClick={() => { setMuted(!off); setOff(!off); }}>{off ? "Friends' messages are off. Turn on" : "Turn off friends' messages"}</button></section>;
}

/** The full TV scoreboard after a hole. Own pace moves on by itself; taking turns waits for a tap. */
function DuelBoard({ d: full, layout, prev, ready, dist, picked }: { picked?: boolean; d: Duel; layout: { n: number; par: number }[]; prev: number; ready: () => void; dist: string }) {
  const d = visible(full), own = full.by === "own", net = full.seat !== undefined, pars = layout.map((l) => l.par), t = tally(d, pars), me = full.seat ?? full.turn, mine = own ? d.players[me].holes[prev].score : null, end = useRef(ready); end.current = ready;
  useEffect(() => { if (!own) return; const k = setTimeout(() => end.current(), 3800); return () => clearTimeout(k); }, [own]);
  const head = mine !== null ? picked ? "Picked up" : wordFor(mine, pars[prev]) : holeLine(d, t, prev).replace(/\.$/, ""), both = t.holes.length, p = full.players[full.turn], now = layout[full.hole], col = stripsOf(full);
  const bar = d.game === "skins" ? `Next hole is worth ${t.pot} skin${t.pot > 1 ? "s" : ""}` : own ? (both ? `${t.line} after ${both}` : `Hole ${layout[prev].n} is in`) : t.line;
  return <div className="hole-board duel-board" role="dialog" aria-modal="true" aria-label={`${head}. ${t.line}`} onClick={own ? () => end.current() : undefined} style={full.course ? { background: `linear-gradient(${awayCourse(full.course)?.c1 ?? "#1c2750"}, #0b1022 46%)` } : undefined}>
    <img src={`./road/hero/${full.course || "newport"}.webp`} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
    <div className="db-top"><small>{(full.course || full.map) && <ModeMark id={full.course || "maple"} size={26} />}{duelPlace(full)}, hole {layout[prev].n}, par {layout[prev].par}</small><h2 className={head.length > 11 ? "long" : head.length > 7 ? "mid" : ""}>{head}</h2></div>
    <p className="hb-bar">{bar}</p>
    <ol className="duel-hole">{ranked(d, t, pars).map((i, k) => { const x = d.players[i], s = x.holes[prev].score, h = holeNow(full, i); return <li key={i} className={(i === me && net ? "you " : "") + (t.holes[prev] === i ? "won" : "")} style={{ "--from": 0, "--i": k } as CSSProperties}><div style={{ background: col[i] }}><i><Dot i={i} /></i><span>{x.name || "Friend"}</span><em>{s !== null ? `made ${s}` : !x.name || x.out ? "" : h ? `on ${h}` : ""}</em><b>{x.name ? standingOf(d, t, i, pars) : "–"}</b></div></li>; })}</ol>
    {!net && <p className="db-next">Pass the phone to <b>{p.name}</b><small>Hole {now.n}, par {now.par}. {TEES[p.tee]} tees, {dist}.</small></p>}
    <button type="button" className={"hb-go" + (!net && p.name.length > 8 ? " long" : "")} onClick={(e) => { e.stopPropagation(); end.current(); }}>{net ? `Play ${now.n}` : `${p.name}, I'm ready`}</button></div>;
}

export function DuelCard({ d: full, layout, bare }: { d: Duel; bare?: boolean; layout: { n: number; par: number }[] }) {
  const bands = bandsOf(full), d = visible(full), secret = d !== full, pars = layout.map((l) => l.par), t = tally(d, pars), row = (a: number, b: number, name: string) => layout.length === 18 ? <tr className="sum" key={name}><td>{name}</td><td>{pars.slice(a, b).reduce((x, y) => x + y, 0)}</td>{d.players.map((p, i) => <td key={i}>{p.holes.slice(a, b).reduce((x, h) => x + (h.score ?? 0), 0) || ""}</td>)}</tr> : null;
  const line = (l: { n: number; par: number }, i: number) => <tr key={i}><td>{l.n}</td><td>{l.par}</td>{d.players.map((p, k) => { const s = p.holes[i].score, x = s === null ? 0 : s - l.par; return <td key={k} className={(t.holes[i] === k && d.players.length > 1 ? "won " : "") + (s === null ? "" : x < 0 ? "under" : x > 0 ? "over" : "")}>{s ?? ""}</td>; })}</tr>;
  return <section className="duel-card">{!bare && <strong>{secret ? "Scores show when everyone finishes" : full.by === "own" && !full.done ? (t.holes.length ? `${t.line} after ${t.holes.length}` : "Nothing to compare yet") : t.line}</strong>}
    <table><thead><tr><th>Hole</th><th>Par</th>{d.players.map((p, i) => <th key={i} style={{ borderBottom: `4px solid ${bands[i]}` }}><Dot i={i} />{p.name || "Friend"}{full.by === "own" && !full.done && p.name && <small>{p.out ? "Out" : holeNow(full, i) ? `Hole ${holeNow(full, i)}` : "Done"}</small>}</th>)}</tr></thead>
      <tbody>{layout.slice(0, 9).map(line)}{row(0, 9, "Out")}{layout.slice(9).map((l, i) => line(l, i + 9))}{row(9, 18, "In")}
        <tr className="sum"><td>Total</td><td>{pars.reduce((a, b) => a + b, 0)}</td>{d.players.map((p, i) => <td key={i}>{totalOf(p) || ""}{totalOf(p) ? <small>{fmtToPar(toParOf(p, pars))}</small> : null}</td>)}</tr>
        {d.game === "skins" && <tr className="sum"><td>Skins</td><td />{t.skins.map((s, i) => <td key={i}>{s}</td>)}</tr>}</tbody></table>
    {d.players.length > 1 && <p className="muted small">Gold means that player won the hole.</p>}</section>;
}

/** Between turns: how the hole went, and who goes next. */
export function DuelCover({ d, layout, prev, ready, dist, picked }: { /** This player reached the ten-shot limit without holing out. */ picked?: boolean; d: Duel; layout: { n: number; par: number }[]; /** The hole that just ended, if one did. */ prev: number | null; ready: () => void; dist: string }) {
  if (prev !== null) return <DuelBoard picked={picked} d={d} layout={layout} prev={prev} ready={ready} dist={dist} />;
  const p = d.players[d.turn], net = d.seat !== undefined, now = layout[d.hole], done = d.players.filter((x) => x.holes[d.hole].score !== null);
  return <div className="duel-cover" role="dialog" aria-modal="true" aria-label="Pass the phone"><div>
    {!net && <><small>Pass the phone to</small><h2 style={{ color: DUEL_COLORS[d.turn] }}>{p.name}</h2><p>Hole {now.n}, par {now.par}. {p.ball ? `Shot ${p.ball.strokes + 1}, ${dist}.` : `${TEES[p.tee]} tees, ${dist}.`}</p>
      {d.by === "hole" && done.length > 0 && <p className="muted">{done.map((x) => `${x.name} made ${x.holes[d.hole].score}`).join(". ")}.</p>}</>}
    <button type="button" className="primary" onClick={ready} autoFocus>{net ? "Next hole" : `${p.name}, I'm ready`}</button>
  </div></div>;
}

export function DuelLobby({ d, ready }: { d: Duel; ready: () => void }) {
  return <div className="duel-cover" role="dialog" aria-modal="true" aria-label="Match created"><div>
    <small>Match created</small>{d.pin && <h2 className="duel-big">{d.pin}</h2>}<p>{d.by === "own" && d.game !== "match" ? `Up to ${MAX_OWN - 1} friends open Multiplayer and join with this code.` : "Your friend opens Multiplayer and joins with this code."} Or text them the link. It works for 24 hours.</p>
    <SendInvite code={d.code!} d={d} /><button type="button" className="duel-more" onClick={ready}>{d.by === "own" ? "Start my round" : "Hit my first tee shot"}</button><p className="muted">{d.by === "own" ? "No need to wait. They can play any time today, or later with the link." : "You can start now. They'll see your drive when they join."}</p></div></div>;
}

export function DuelWait({ d, note, next, play, talk }: { d: Duel; note: string; /** Opens the quick lines. */ talk: () => void; /** Another match where it's this player's turn. */ next?: MatchState; play: (code: string) => void }) {
  const them = d.players[1 - (d.seat ?? 0)].name, box = useRef<HTMLDivElement>(null);
  // the round buttons and the wind sit just above this panel, however tall it is, so the menu always works while waiting
  useEffect(() => { const e = box.current, r = document.documentElement; if (!e) return; const set = () => r.style.setProperty("--wait-h", `${e.offsetHeight}px`); set(); const o = new ResizeObserver(set); o.observe(e); return () => { o.disconnect(); r.style.removeProperty("--wait-h"); }; }, []);
  return <div ref={box} className="duel-wait" role="status">{them ? <><b><span className="duel-pulse" style={{ background: DUEL_COLORS[d.turn] }} />{them}'s turn</b><small>{note || "You'll see it as soon as they hit."}</small><div className="duel-pair"><Nudge code={d.code!} own={false} /><button type="button" className="duel-nudge" onClick={talk}>Talk</button>{next && <button type="button" className="primary" onClick={() => play(next.code)}>Play {next.vs} instead</button>}</div></> : <><b>Waiting for {matches().find((m) => m.code === d.code)?.to || "your friend"}</b><small>{note || (d.pin ? <>Code <strong>{d.pin}</strong></> : "Send them the link.")}</small><SendInvite code={d.code!} d={d} /></>}</div>;
}

/** Own pace, and this player has finished first. Updates while the others play on. */
export function DuelIn({ d, layout, note }: { d: Duel; layout: { n: number; par: number }[]; note: string }) {
  const pars = layout.map((l) => l.par), me = d.players[d.seat ?? d.turn], alone = d.players.some((p) => !p.name);
  return <><section className="podium plain duel-win"><small>{me.out ? "You're out" : `You're in, ${me.name}`}</small><strong>{totalOf(me)} ({fmtToPar(toParOf(me, pars))})</strong><small>{note || (alone ? "Nobody has joined yet." : "The result shows here once everyone finishes.")}</small></section>
    <ul className="duel-out">{d.players.map((p, i) => i === (d.seat ?? d.turn) || !p.name ? null : <li key={i}><Dot i={i} /><b>{p.name}</b><span>{p.out ? "Out" : isIn(p) ? "Done" : `On hole ${holeNow(d, i)}`}{!d.hide && ` · ${fmtToPar(toParOf(p, pars))}`}</span></li>)}</ul>
    {alone && <SendInvite code={d.code!} d={d} />}<DuelCard d={d} layout={layout} /><p className="muted small">You can leave. Find this match again under Head to head.</p></>;
}

/** After a match: one button for each opponent who isn't a friend yet. */
export function AddFriends({ d, account, friends, ask }: { d: Duel; account?: string; /** Name keys of friends already made. */ friends: string[]; ask: (name: string) => Promise<string> }) {
  const [said, setSaid] = useState<Record<string, string>>({}), [busy, setBusy] = useState(""); if (!d.code || d.seat === undefined) return null;
  const them = d.players.filter((p, i) => i !== d.seat && p.name && (p.who && said[p.who] || !(p.who && (friends.includes(nameKey(p.who)) || nameKey(p.who) === nameKey(account ?? ""))))); if (!them.length) return null;
  const go = async (n: string) => { setBusy(n); let s = ""; try { s = await ask(n); } catch { s = "Couldn't connect. Check your signal and try again."; } setSaid((x) => ({ ...x, [n]: s })); setBusy(""); };
  if (!account) return them.some((p) => p.who) ? <p className="muted small add-friend">Sign in from the main menu to add {them.filter((p) => p.who).map((p) => p.name).join(" and ")} as a friend.</p> : null;
  return <div className="add-friend">{them.map((p) => !p.who ? <p key={p.name} className="muted small">{p.name} played as a guest. You can add them once they sign in and play you again.</p> : said[p.who] && !said[p.who].startsWith("Couldn't") ? <p key={p.name} role="status">{said[p.who]}</p> : <div key={p.name}><button type="button" className="duel-more" disabled={!!busy} onClick={() => void go(p.who!)}>{busy === p.who ? "Asking…" : `Add ${p.name} as a friend`}</button>{said[p.who] && <p role="alert">{said[p.who]}</p>}</div>)}</div>;
}
export function DuelResult({ d, layout, asked }: { d: Duel; layout: { n: number; par: number }[]; /** A friend has already set up the rematch. */ asked: boolean }) {
  const t = tally(d, layout.map((l) => l.par)), one = t.winners.length === 1 ? t.winners[0] : -1;
  const [tabs, setTabs] = useState<Tab[]>([]); useEffect(() => { if (!d.code) return; patchMatch(d.code, { line: t.line }); noteResult(d.code, resultsFor(d, layout.map((l) => l.par))); noteCards(d); const names = d.players.filter((_, i) => i !== d.seat).map((p) => p.name.toLowerCase()); setTabs(records().filter((r) => names.includes(r.name.toLowerCase()))); }, [d.code]); // eslint-disable-line react-hooks/exhaustive-deps
  return <>{d.belt ? <Suspense fallback={null}><BeltEnd d={d} /></Suspense> : one >= 0 && !!d.code && <WinnerCard d={d} i={one} />}<section className="podium plain duel-win"><small>{DUEL_GAMES.find((g) => g.id === d.game)!.name} · {duelPlace(d)}</small><strong style={{ color: one >= 0 ? DUEL_COLORS[one] : undefined }}>{t.line}</strong>{tabs.map((r) => <small key={r.name}>{recordLine(r)}</small>)}</section>{asked && <p className="duel-asked" role="status">{othersOf(d)} wants a rematch</p>}<MatchStory d={d} layout={layout} /><DuelCard d={d} layout={layout} bare /></>;
}
