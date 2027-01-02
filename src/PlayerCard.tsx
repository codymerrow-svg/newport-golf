import { BANDS, myBand } from "./bands";
import { CoinPic, myCoin } from "./coin";
import { CardArt, mySign, strip } from "./sign";
export interface CardAlert { big: string; small: string; /** How many things are waiting, this one included. */ n: number; go: string; busy: boolean; act: () => void; }
/** The player's card on the main menu: their coin, call sign and colors, Local Legend and match record, and an alert when a friend is waiting. */
export function PlayerCard({ name, title, signedIn, stats, open, alert, belt }: { name: string; title: string; signedIn: boolean; stats: [string, string][]; open: () => void; alert: CardAlert | null; /** The belt, while this player has it. */ belt?: { text: string; open: () => void } | null }) {
  const sign = mySign();
  return <div className={"home-card" + (signedIn ? "" : " signed-out") + (alert ? " alerting" : "")}>
    {alert && <button type="button" className="hc-alert" disabled={alert.busy} onClick={alert.act}>
      <i className="hc-ping" aria-label={`${alert.n} waiting`}>{alert.n}</i><span><b>{alert.big}</b><small>{alert.small}</small></span><em>{alert.go}</em></button>}
    {belt && <button type="button" className="hc-belt" onClick={belt.open}><img src="./belt/small.webp" width="420" height="195" alt="" /><b>{belt.text}</b></button>}
    <button type="button" className="hc-main" onClick={open} aria-label={signedIn ? `Signed in as ${name}. Open Local Legend` : "Sign in or create a profile"}>
      <span className="hc-top" style={{ background: strip(BANDS[myBand()?.[0] ?? 0][1], sign) }}><CoinPic coin={myCoin()} size={42} /><span><b>{name}{signedIn && <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" /></svg>}</b><small>{title}</small></span>{signedIn ? <span className="cs-thumb"><CardArt n={sign.c} plain crop="330 5 270 140" /></span> : <span className="home-signin">Sign in ›</span>}</span>
      <span className="hc-stats">{stats.map(([l, v]) => <span key={l}><small>{l}</small><b>{v}</b></span>)}</span>
    </button>
  </div>;
}
