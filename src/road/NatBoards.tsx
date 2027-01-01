// The Nationals bracket, your team's five matches, and the screen after each one.
import { COLLEGES } from "./colleges";
import { bracket, ROUND, type Match, type Pair, type Tie } from "./nationals";
import type { Road } from "./rules";

const logo = (s: number) => `./road/${COLLEGES[s].key}.webp`;
/** Every round that's been drawn, newest first. */
export function Bracket({ r, yr }: { r: Road; yr?: 4 | 5 }) {
  const b = bracket(r, yr); if (!b) return null;
  const side = (t: Tie, s: number, seed: number, won: number) => <div className={(s === b.me ? "me " : "") + (t.done && won < 3 ? "out" : "")}><i>{seed}</i><img src={logo(s)} alt="" width="33" height="30" /><span>{COLLEGES[s].nick}</span><b>{t.done ? won : ""}</b></div>;
  return <div className="nat-rounds">{b.rounds.map((ties, i) => <section key={i}><h4>{i < 2 ? ROUND[i + 1] + "s" : ROUND[3]}</h4><div className={"nat-ties" + (ties.length === 1 ? " one" : "")}>{ties.map((t) => <div key={t.a} className={"nat-tie" + (t.you && !t.done ? " next" : "")}>{side(t, t.a, t.sa, t.wa)}{side(t, t.b, t.sb, t.wb)}</div>)}</div></section>).reverse()}</div>;
}
/** One line for each of the five matches, yours on top. */
export const Pairs5 = ({ xs }: { xs: Pair[] }) => <ol className="nat-pairs">{xs.map((p) => <li key={p.name} className={(p.you ? "me " : "") + (p.over ? p.up > 0 ? "won" : "lost" : "")}><span>{p.you ? "You" : p.name.split(" ").pop()}</span><b>{p.over ? `${p.up > 0 ? "Won" : "Lost"} ${p.line}` : p.line || "–"}</b><span>{p.foe.split(" ").pop()}</span></li>)}</ol>;
/** Both schools and the matches each has won. */
export const Score = ({ m }: { m: Match }) => <div className="nat-score"><img src={logo(m.school)} alt="" width="44" height="40" /><b className={m.us >= m.them ? "up" : ""}>{m.us}</b><span>{COLLEGES[m.school].nick}<small>{COLLEGES[m.foe].nick}</small></span><b className={m.them >= m.us ? "up" : ""}>{m.them}</b><img src={logo(m.foe)} alt="" width="44" height="40" /></div>;
