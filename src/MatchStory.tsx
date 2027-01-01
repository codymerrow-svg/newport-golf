// How a finished match went: who led after each hole, the hole that decided it, and a few numbers worth talking about.
import type { CSSProperties } from "react";
import { bandsOf } from "./bands";
import { tally, toParOf, type Duel } from "./duel";
import { scoreName } from "./engine/engine";

export interface Story { /** The player the line follows. */ a: number; /** Their lead over the best of the rest after each hole. */ lead: number[]; /** Index of the hole that decided it, or -1. */ turn: number; head: string; say: string; most: string; stats: [string, string][]; }
const made = (score: number, par: number): string => score === 1 ? "a hole in one" : score - par > 3 ? `a ${score}` : scoreName(score - par).toLowerCase();
export function storyOf(d: Duel, layout: { n: number; par: number }[]): Story | null {
  const pars = layout.map((l) => l.par), t = tally(d, pars); let n = t.holes.length;
  if (d.game === "match") for (let h = 0, up = 0; h < n; h++) { up += t.holes[h] === 0 ? 1 : t.holes[h] === 1 ? -1 : 0; if (Math.abs(up) > pars.length - h - 1) n = h + 1; } // own pace plays every hole, but the match ended here
  if (n < 3 || d.players.length < 2 || d.players.some((p) => p.out || !p.name)) return null;
  const val = (i: number, h: number): number => { if (d.game === "stroke") return -toParOf({ ...d.players[i], holes: d.players[i].holes.map((x, k) => k <= h ? x : { ...x, score: null }) }, pars); let pot = 1, v = 0; for (let k = 0; k <= h; k++) { const w = t.holes[k]; if (d.game === "skins") { if (w === i) v += pot; pot = w < 0 ? pot + 1 : 1; } else if (w === i) v++; } return v; };
  const tie = t.winners.length !== 1, a = tie ? d.seat ?? 0 : t.winners[0], lead = Array.from({ length: n }, (_, h) => val(a, h) - Math.max(...d.players.flatMap((_, i) => i === a ? [] : [val(i, h)])));
  const nm = (i: number) => d.players[i].name, rival = d.players.length === 2 ? 1 - a : -1; let turn = -1;
  if (tie) { for (let h = 1; h < n; h++) if (lead[h] === 0 && lead[h - 1] !== 0) turn = h; } else { for (let h = n - 1; h >= 0 && lead[h] > 0; h--) turn = h; }
  const wire = !tie && turn === 0; if (wire) for (let h = 1, top = lead[0]; h < n; h++) if (lead[h] - lead[h - 1] > top) { top = lead[h] - lead[h - 1]; turn = h; } // never behind: point at the biggest swing instead
  // the hole itself, told from the scores: whoever gained on it
  let say = ""; if (turn >= 0) {
    const up = lead[turn] >= (turn ? lead[turn - 1] : 0), who = up ? a : rival >= 0 ? rival : a, h = d.players[who].holes[turn], par = pars[turn], ft = h.pf && h.pf >= 6 ? `, with a ${h.pf}-foot putt` : "", others = d.players.flatMap((p, i) => i === who ? [] : [`${p.name} made ${made(p.holes[turn].score ?? par, par)}`]);
    say = `${nm(who)} made ${made(h.score ?? par, par)}${ft}. ${others.length > 2 ? "" : others.join(". ") + "."}`.trim();
  }
  const best = Math.max(...lead), worst = Math.min(...lead), unit = (x: number) => d.game === "match" ? `${x} up` : d.game === "skins" ? `${x} skin${x === 1 ? "" : "s"}` : `${x} shot${x === 1 ? "" : "s"}`, most = best >= -worst ? best > 0 ? wire && best === lead[n - 1] ? "Never behind" : `Biggest lead: ${unit(best)}` : "Level all the way" : rival >= 0 ? `${nm(rival)} led by ${unit(-worst).replace(" up", "")}` : `Was ${unit(-worst).replace(" up", "")} back`;
  const head = turn < 0 ? "Level all the way" : wire ? `Led from start to finish. Biggest swing: hole ${layout[turn].n}` : !tie ? `Turning point: hole ${layout[turn].n}` : `Level again on hole ${layout[turn].n}`;
  const stats: [string, string][] = [], top = (v: (i: number) => number, low = false): number[] => { const x = d.players.map((_, i) => v(i)), m = low ? Math.min(...x) : Math.max(...x); return x.flatMap((y, i) => y === m ? [i] : []); }, one = (l: number[]) => l.length === 1;
  const dr = top((i) => d.players[i].dr ?? 0), pf = (i: number) => Math.max(0, ...d.players[i].holes.map((h) => h.pf ?? 0)), long = top(pf), played = (i: number) => d.players[i].holes.slice(0, n);
  // only when every phone kept count: a friend on an older copy of the game has no numbers, and blank is not short
  if (d.players.every((p) => p.dr) && one(dr)) stats.push([`${d.players[dr[0]].dr} yd`, `Longest drive, ${nm(dr[0])}`]);
  if (d.players.every((_, i) => pf(i) > 0) && pf(long[0]) >= 4 && one(long)) stats.push([`${pf(long[0])} ft`, `Longest putt, ${nm(long[0])}`]);
  if (rival >= 0) { const w = (i: number) => t.holes.slice(0, n).filter((x) => x === i).length, f = w(a) >= w(rival) ? a : rival; stats.push([`${w(f)} to ${w(f === a ? rival : a)}`, w(a) === w(rival) ? "Holes won" : `Holes won, ${nm(f)}`]); }
  const putts = (i: number) => played(i).reduce((s, h) => s + (h.putts ?? 0), 0), few = top(putts, true); if (d.players.every((_, i) => played(i).every((h) => h.putts !== null)) && one(few)) stats.push([String(putts(few[0])), `Fewest putts, ${nm(few[0])}`]);
  const birds = (i: number) => played(i).filter((h, k) => h.score !== null && h.score < pars[k]).length, bl = top(birds); if (birds(bl[0]) > 0 && one(bl)) stats.push([String(birds(bl[0])), `Birdies or better, ${nm(bl[0])}`]);
  return { a, lead, turn, head, say, most, stats: stats.slice(0, 3) };
}
export function MatchStory({ d, layout }: { d: Duel; layout: { n: number; par: number }[] }) {
  const s = storyOf(d, layout); if (!s) return null;
  const n = s.lead.length, big = Math.max(1, ...s.lead.map(Math.abs)), W = 340, H = 132, x = (h: number) => 8 + (h + 1) * (W - 16) / n, y = (v: number) => H / 2 - v / big * (H / 2 - 12), bands = bandsOf(d), rival = d.players.length === 2 ? 1 - s.a : -1, me = d.players[s.a].name;
  const pts = [[8, y(0)], ...s.lead.map((v, h) => [x(h), y(v)])].map((p) => p.map((q) => q.toFixed(1)).join(" ")), marks = [...new Set([0, Math.floor((n - 1) / 2), n - 1])].filter((h) => h === s.turn || Math.abs(h - s.turn) > n / 12);
  return <section className="story" style={{ "--a": bands[s.a], "--b": rival >= 0 ? bands[rival] : "#8b93a7" } as CSSProperties} aria-label="How the match went">
    <div className="st-top"><span className="up">{me} ahead</span><span>{s.most}</span></div>
    <svg viewBox={`0 0 ${W} ${H + 20}`} role="img" aria-label={`${me}'s lead after each hole: ${s.lead.join(", ")}`}>
      <defs><clipPath id="st-up"><rect width={W} height={H / 2} /></clipPath><clipPath id="st-dn"><rect y={H / 2} width={W} height={H / 2} /></clipPath></defs>
      <path d={`M${pts.join("L")}L${x(n - 1).toFixed(1)} ${H / 2}L8 ${H / 2}Z`} fill="var(--a)" opacity=".38" clipPath="url(#st-up)" /><path d={`M${pts.join("L")}L${x(n - 1).toFixed(1)} ${H / 2}L8 ${H / 2}Z`} fill="var(--b)" opacity=".38" clipPath="url(#st-dn)" />
      <path d={`M8 ${H / 2}H${W - 8}`} stroke="#8b93a7" strokeWidth="1.5" /><path d={`M${pts.join("L")}`} fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {s.turn >= 0 && <circle cx={x(s.turn)} cy={y(s.lead[s.turn])} r="7" fill="#ffc531" stroke="#0b0b0c" strokeWidth="2" />}
      {s.turn !== n - 1 && <circle cx={x(n - 1)} cy={y(s.lead[n - 1])} r="5" fill="#fff" />}
      <g className="st-n">{marks.map((h) => <text key={h} x={Math.min(W - 8, Math.max(10, x(h)))} y={H + 15}>{layout[h].n}</text>)}{s.turn >= 0 && !marks.includes(s.turn) && <text className="hot" x={x(s.turn)} y={H + 15}>{layout[s.turn].n}</text>}</g></svg>
    <div className="st-top low"><span className="dn">{rival >= 0 ? `${d.players[rival].name} ahead` : "Behind"}</span></div>
    <div className="st-turn"><b>{s.head}</b>{s.say && <p>{s.say}</p>}</div>
    {s.stats.length > 0 && <div className="st-stats">{s.stats.map(([v, k]) => <div key={k}><b>{v}</b><small>{k}</small></div>)}</div>}
  </section>;
}
