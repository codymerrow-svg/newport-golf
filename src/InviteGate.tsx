// Opened from a friend's invite, in a phone's browser, with no account: suggests the Home Screen, where the game runs full screen.
// An iPhone gives the Home Screen app a memory of its own, so the invite has to travel in the icon's address (see index.html), with the
// three-digit number as a fallback. Android shares memory with the browser, so it is kept there.
import { useEffect, useState } from "react";
import { pull, readDoc, type Dead } from "./duelnet";

export type Invite = { k: "cup" | "play"; code: string };
const KEPT = "newport-invite", USED = "newport-invite-used", DAY = 864e5;
/** Remembers the invite for the installed game. */
export const keepInvite = (i: Invite): void => { try { localStorage.setItem(KEPT, JSON.stringify({ ...i, at: Date.now() })); } catch { /* the number still works */ } };
export function keptInvite(k: Invite["k"]): string { try { const x = JSON.parse(localStorage.getItem(KEPT) || "null") as (Invite & { at: number }) | null; return x && x.k === k && typeof x.code === "string" && Date.now() - x.at < 3 * DAY ? x.code : ""; } catch { return ""; } }
/** The icon can carry the invite's address for good, so each invite opens itself only until it has been dealt with. */
export const usedInvite = (code: string): boolean => { try { return (JSON.parse(localStorage.getItem(USED) || "[]") as string[]).includes(code); } catch { return false; } };
export const useUpInvite = (code: string): void => { try { localStorage.removeItem(KEPT); const l = JSON.parse(localStorage.getItem(USED) || "[]") as string[]; if (!l.includes(code)) localStorage.setItem(USED, JSON.stringify([...l, code].slice(-20))); } catch { /* it opens again */ } };

/** Asked once for each invite. */
const SKIP = "newport-gate-skip";
export const skipped = (code: string): boolean => { try { return !!code && localStorage.getItem(SKIP) === code; } catch { return false; } };
export const skipGate = (code: string): void => { try { localStorage.setItem(SKIP, code); } catch { /* it asks again */ } };

const ua = () => navigator.userAgent;
const ios = () => /iPhone|iPad|iPod/.test(ua()) || /Mac/.test(ua()) && navigator.maxTouchPoints > 1;
/** A page opened inside another app, which can't add to the Home Screen. */
const inApp = () => /FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|Line\/|Twitter|LinkedInApp|GSA\//.test(ua());
export const onPhone = (): boolean => matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 1100;

const Share = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 10H5v11h14V10h-3M12 15V2.500M8 6l4-4 4 4" /></svg>;
const Plus = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.500 3.500h17v17h-17zM12 8v8M8 12h8" /></svg>;
const Dots = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v.01M12 12v.01M12 19v.01" strokeWidth="4" /></svg>;

/** How to put the game on the Home Screen from this browser. */
const AddSteps = ({ apple, last }: { apple: boolean; last: string }) => <ol className="gate-steps">{apple ? <><li><Share /><span>Tap <b>Share</b>. If you don't see it, tap <b>•••</b> first.</span></li><li><Plus /><span>Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.</span></li></>
  : <><li><Dots /><span>Tap the <b>menu</b> in the corner of your browser.</span></li><li><Plus /><span>Tap <b>Add to Home screen</b> or <b>Install app</b>.</span></li></>}<li><img src="apple-touch-icon.png" alt="" width={34} height={34} /><span>Open <b>Newport Golf</b> from your Home Screen {last}.</span></li></ol>;

/** An invite link that can't be used anymore turns into an invitation to start a match of your own. Every step can be skipped. */
export function Expired({ dead, invite, group, install, signedIn, go, close, signIn, peek }: { dead: Dead; invite: Invite; /** The name of a group tournament or league. */ group?: string; install: (() => Promise<boolean>) | null; signedIn: boolean; /** Start a new one. */ go: () => void; close: () => void; signIn: () => void; /** Look at it anyway: the final scores, or the match you were already in. */ peek?: () => void }) {
  const [added, setAdded] = useState(false), [copied, setCopied] = useState(false), inBrowser = onPhone() && !(matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true), apple = ios(), app = inApp(), who = dead.host || "a friend";
  useEffect(() => { if (inBrowser) keepInvite(invite); const on = () => setAdded(true); window.addEventListener("appinstalled", on); return () => window.removeEventListener("appinstalled", on); }, [invite.code]); // eslint-disable-line react-hooks/exhaustive-deps -- the icon opens this page again, so they can carry on there
  const copy = async () => { try { await navigator.clipboard.writeText(location.href); setCopied(true); } catch { /* the menu still works */ } };
  const title = dead.why === "gone" ? "That invite is gone" : dead.why === "over" ? group ? `${group} is over` : "That match is over" : dead.host ? `${dead.host}'s invite expired` : "This invite expired", start = group || invite.k === "cup" ? "Start your own" : `Challenge ${who}`;
  return <div className="welcome gate dead" role="dialog" aria-label={title}>
    <div className="wl-top"><button type="button" className="mc-close" aria-label="Close" onClick={close}>×</button><h1>{title}</h1><p>{dead.why === "expired" ? "Invites last 24 hours. " : ""}{invite.k === "cup" ? "You can run the next one. It takes a minute to set up." : dead.host ? `So turn it around and challenge ${who}.` : "So start a match and send the link yourself."}</p></div>
    <ol className="dead-steps">
      {(inBrowser || added) && <li className={added ? "ok" : "now"}><b>Get the game</b><span>{added ? "It's on your Home Screen. Open it there." : "Add it to your Home Screen. It's free, with no app store."}</span></li>}
      <li className={signedIn ? "ok" : inBrowser ? "" : "now"}><b>{signedIn ? "You're signed in" : "Make your player"}</b><span>{signedIn ? "Your record and stats are saved." : "Your name and a PIN. It keeps your record on any phone."}</span></li>
      <li className={signedIn && !inBrowser ? "now" : ""}><b>{start}</b><span>{invite.k === "cup" ? "Pick a course and send one link to the group." : "Pick a course and text the link. They get 24 hours."}</span></li></ol>
    {inBrowser && !added ? <>{app ? <div className="wl-end"><p className="wl-note">You're inside another app. Open this page in {apple ? "Safari" : "Chrome"} to add the game.</p><button type="button" className="mc-big gate-play" onClick={() => void copy()}>{copied ? "Copied. Paste it in your browser" : "Copy the link"}</button></div>
      : install ? <div className="wl-end"><button type="button" className="mc-big gate-play" onClick={() => void install().then((ok) => { if (ok) setAdded(true); })}>Add to Home Screen</button></div>
      : <><h2 className="dead-h">Add it now</h2><AddSteps apple={apple} last="and carry on there" /></>}
      <div className="wl-end"><button type="button" className="mc-big" onClick={go}>Skip that. {start} now</button></div></>
      : !added && <div className="wl-end"><button type="button" className="mc-big gate-play" onClick={go}>{start}</button></div>}
    <div className="wl-end dead-more">{!signedIn && <button type="button" className="wl-help" onClick={signIn}>I already have an account</button>}{peek && <button type="button" className="wl-help" onClick={peek}>{invite.k === "cup" ? "See the final scores" : "I'm already in this match"}</button>}</div>
  </div>;
}

export function InviteGate({ title, line, invite, pin: known, install, skip, close, signIn }: { title: string; line: string; invite: Invite; pin?: string; /** Android's own install window, when the browser offers one. */ install: (() => Promise<boolean>) | null; skip: () => void; close: () => void; signIn: () => void }) {
  const [pin, setPin] = useState(known ?? ""), [done, setDone] = useState(false), [copied, setCopied] = useState(false), apple = ios(), app = inApp();
  useEffect(() => { keepInvite(invite); if (known) { setPin(known); return; } let live = true; if (invite.k === "play") pull(invite.code).then((s) => { if (live) setPin(s?.d.pin ?? ""); }).catch(() => { /* the steps still stand */ }); else readDoc("group-cup|" + invite.code).then((x) => { if (live && x) setPin(((b: { cup?: { pin?: string }; league?: { pin?: string } }) => (b.cup ?? b.league)?.pin ?? "")(JSON.parse(x.data))); }).catch(() => { /* same */ }); return () => { live = false; }; }, [invite.code, known]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const on = () => setDone(true); window.addEventListener("appinstalled", on); return () => window.removeEventListener("appinstalled", on); }, []);
  const copy = async () => { try { await navigator.clipboard.writeText(location.href); setCopied(true); } catch { /* the menu still works */ } };
  return <div className="welcome gate" role="dialog" aria-label="Add the game to your Home Screen">
    <div className="wl-top"><button type="button" className="mc-close" aria-label="Close" onClick={close}>×</button><h1>{title}</h1><p>{line}</p></div>
    <div className="gate-app"><img src="apple-touch-icon.png" alt="" width={72} height={72} /><div><h2>{done ? "It's on your Home Screen" : "Looks best from your Home Screen"}</h2><p>{done ? "Close this page and tap the Newport Golf icon." : "Add it and it plays full screen, like an app. It's free, with no app store."}</p></div></div>
    {app && !done ? <><ol className="gate-steps"><li><Dots /><span>You're inside another app. Open its <b>menu</b> and pick <b>Open in {apple ? "Safari" : "Chrome"}</b>.</span></li><li><Plus /><span>Then follow the steps you see there.</span></li></ol><div className="wl-end"><button type="button" className="mc-big" onClick={() => void copy()}>{copied ? "Copied. Paste it in your browser" : "Copy the link"}</button></div></>
      : done ? null
      : install ? <div className="wl-end"><button type="button" className="mc-big" onClick={() => void install().then((ok) => { if (ok) setDone(true); })}>Add to Home Screen</button></div>
      : <AddSteps apple={apple} last="and play" />}
    {!done && <div className="wl-end"><button type="button" className="mc-big gate-play" onClick={skip}>Skip, just play</button><button type="button" className="wl-help" onClick={signIn}>I already have an account</button></div>}
    {pin && <p className="gate-pin">{done ? "If your invite doesn't open there," : "Already have the icon, or your invite doesn't open there? In the game,"} tap <b>Multiplayer</b>, then <b>Join</b>, and type <b className="gate-no">{pin}</b></p>}
  </div>;
}
