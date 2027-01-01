// Friends: accept-first stat sharing on the free Firestore plan, with no accounts.
// /people/{name}   public key, written once. Lets anyone send a sealed note to that name.
// /mail/{name}/in  sealed notes. Only the holder of that name's private key can read who sent one or what it says.
// /social/{id}     a 64-character secret address. One holds my friends list and private key, locked with a key made from my sign-in;
//                  another is my stat card. The card's address is the permission: I only send it to people I accept, and change it when I drop one.
import { nameKey, type CareerLogin } from "./career";

const BASE = "https://firestore.googleapis.com/v1/projects/newport-golf/databases/(default)/documents", ROOT = "projects/newport-golf/databases/(default)/documents";
import type { SignSent } from "./sign";
import { serverNow } from "./duelnet";
export interface Card { name: string; level: number; title: string; hcp: number | null; best: number | null; avg: number | null; rounds: number; fir: number | null; gir: number | null; last: { label: string; toPar: number; date: string } | null; /** Their call sign and strip color. */ sg?: SignSent; bd?: number; }
export interface Friend { key: string; name: string; card: string; }
export interface Ask { key: string; name: string; card: string; id: string; }
interface Box { v: 1; priv: JsonWebKey; pub: JsonWebKey; epoch: number; friends: Friend[]; sent: { key: string; name: string }[]; asks: Ask[]; since: string; /** Matches friends have invited this player to. */ plays?: Play[]; }
export interface Play { key: string; name: string; code: string; at: string; }
type Note = { t: "ask" | "yes" | "move" | "bye" | "play"; name: string; card: string; /** "play" only: the key of the match. */ play?: string };
export const MAX_FRIENDS = 50;

const enc = new TextEncoder(), dec = new TextDecoder(), S = () => crypto.subtle;
const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
const b64 = (b: ArrayBuffer | Uint8Array) => { let s = ""; for (const x of new Uint8Array(b as ArrayBuffer)) s += String.fromCharCode(x); return btoa(s); };
const un64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const sha = async (s: string) => hex(await S().digest("SHA-256", enc.encode(s)));
const EC = { name: "ECDH", namedCurve: "P-256" } as const;
const priv = (k: JsonWebKey) => S().importKey("jwk", k, EC, false, ["deriveKey"]), pub = (k: JsonWebKey) => S().importKey("jwk", k, EC, false, []);
const shared = async (a: JsonWebKey, b: JsonWebKey) => S().deriveKey({ name: "ECDH", public: await pub(b) }, await priv(a), { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
const lock = async (k: CryptoKey, s: string) => { const iv = crypto.getRandomValues(new Uint8Array(12)); return b64(iv) + "." + b64(await S().encrypt({ name: "AES-GCM", iv }, k, enc.encode(s))); };
const open = async (k: CryptoKey, s: string) => { const [iv, d] = s.split("."); return dec.decode(await S().decrypt({ name: "AES-GCM", iv: un64(iv) }, k, un64(d))); };
const boxKey = async (id: string) => S().importKey("raw", await S().digest("SHA-256", enc.encode(id + "|friends-key")), "AES-GCM", false, ["encrypt", "decrypt"]);
const boxId = (id: string) => sha(id + "|friends-box"), cardId = (id: string, epoch: number) => sha(`${id}|card|${epoch}`);

/** Sealed twice: the outside with a one-time key so nobody can see who wrote it, the inside with the writer's own key so it can't be faked. */
export async function seal(from: { key: string; priv: JsonWebKey }, to: JsonWebKey, note: Note): Promise<string> {
  const inner = await lock(await shared(from.priv, to), JSON.stringify(note)), once = await S().generateKey(EC, true, ["deriveKey"]);
  const e = await S().exportKey("jwk", once.publicKey), ep = await S().exportKey("jwk", once.privateKey);
  return `${e.x}.${e.y}.${await lock(await shared(ep, to), JSON.stringify({ from: from.key, inner }))}`;
}
export async function unseal(mine: JsonWebKey, data: string, keyOf: (key: string) => Promise<JsonWebKey | null>): Promise<{ from: string; note: Note } | null> {
  try {
    const [x, y, iv, d] = data.split("."), o = JSON.parse(await open(await shared(mine, { kty: "EC", crv: "P-256", x, y }), `${iv}.${d}`)) as { from: string; inner: string };
    if (typeof o.from !== "string" || nameKey(o.from) !== o.from) return null;
    const k = await keyOf(o.from); if (!k) return null;
    const n = JSON.parse(await open(await shared(mine, k), o.inner)) as Note;
    if (!["ask", "yes", "move", "bye", "play"].includes(n.t) || (n.t === "play" && !/^[A-HJKMNP-Z2-9]{6}$/.test(n.play ?? "")) || typeof n.name !== "string" || nameKey(n.name) !== o.from || !/^([0-9a-f]{64})?$/.test(n.card)) return null;
    return { from: o.from, note: { t: n.t, card: n.card, name: n.name.slice(0, 20), ...(n.t === "play" ? { play: n.play } : {}) } };
  } catch { return null; }
}

type Fields = Record<string, { stringValue?: string; timestampValue?: string }>;
const str = (s: string) => ({ stringValue: s });
async function get(path: string): Promise<Fields | null> { const r = await fetch(`${BASE}/${path}`); if (r.status === 404) return null; if (!r.ok) throw new Error("friends " + r.status); return ((await r.json()) as { fields: Fields }).fields; }
async function put(path: string, fields: Fields, create = false): Promise<void> {
  const r = await fetch(BASE + ":commit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ writes: [{ update: { name: `${ROOT}/${path}`, fields }, updateTransforms: [{ fieldPath: "at", setToServerValue: "REQUEST_TIME" }], ...(create ? { currentDocument: { exists: false } } : {}) }] }) });
  if (!r.ok) throw new Error("friends " + r.status);
}
const keys = new Map<string, JsonWebKey>();
async function keyOf(key: string): Promise<JsonWebKey | null> {
  const had = keys.get(key); if (had) return had; const f = await get("people/" + key); if (!f?.pub?.stringValue) return null;
  const [x, y] = f.pub.stringValue.split("."), k: JsonWebKey = { kty: "EC", crv: "P-256", x, y }; keys.set(key, k); return k;
}
/** Only notes newer than the last one read, so opening the game costs next to nothing. */
async function inbox(key: string, since: string): Promise<{ id: string; data: string; at: string }[]> {
  const r = await fetch(`${BASE}/mail/${key}:runQuery`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "in" }], where: { fieldFilter: { field: { fieldPath: "at" }, op: "GREATER_THAN", value: { timestampValue: since } } }, orderBy: [{ field: { fieldPath: "at" }, direction: "ASCENDING" }], limit: 40 } }) });
  if (!r.ok) throw new Error("friends " + r.status);
  return ((await r.json()) as { document?: { name: string; fields: Fields } }[]).flatMap((x) => x.document ? [{ id: x.document.name.split("/").pop() as string, data: x.document.fields.data?.stringValue ?? "", at: x.document.fields.at?.timestampValue ?? "" }] : []);
}

export class Friends {
  private constructor(private login: CareerLogin, private box: Box, private mine: Card) {}
  private get key() { return nameKey(this.login.name); }
  get friends() { return this.box.friends.slice().sort((a, b) => a.name.localeCompare(b.name)); }
  get asks() { return this.box.asks; }
  get sent() { return this.box.sent; }
  get plays(): Play[] { return (this.box.plays ?? []).filter((p) => !(serverNow() - Date.parse(p.at) > 864e5)); } // an invite lasts a day
  /** Opens (or sets up) this player's friends list, reads new notes and refreshes their own card. */
  static async start(login: CareerLogin, mine: Card): Promise<Friends> {
    const f = await get("social/" + await boxId(login.id)); let box: Box | null = null;
    if (f?.data?.stringValue) box = JSON.parse(await open(await boxKey(login.id), f.data.stringValue)) as Box;
    const me = new Friends(login, box as Box, mine);
    if (!box) {
      const k = await S().generateKey(EC, true, ["deriveKey"]);
      me.box = { v: 1, priv: await S().exportKey("jwk", k.privateKey), pub: await S().exportKey("jwk", k.publicKey), epoch: 0, friends: [], sent: [], asks: [], since: "2026-12-01T00:00:00Z" };
      await me.save();
      box = me.box;
    }
    const there = await keyOf(me.key); if (!there) await put("people/" + me.key, { name: str(login.name), pub: str(`${box.pub.x}.${box.pub.y}`) }, true); // missing only if the first try stopped halfway
    else if (there.x !== box.pub.x) throw new Error("name taken");
    await me.post(); await me.check(); return me;
  }
  private async save() { await put("social/" + await boxId(this.login.id), { data: str(await lock(await boxKey(this.login.id), JSON.stringify(this.box))) }); }
  private async post() { await put("social/" + await cardId(this.login.id, this.box.epoch), { data: str(JSON.stringify(this.mine)) }); }
  private async send(to: string, t: Note["t"], card = "", play?: string) {
    const k = await keyOf(to); if (!k) throw new Error("gone");
    await put(`mail/${to}/in/${hex(crypto.getRandomValues(new Uint8Array(32)).buffer)}`, { data: str(await seal({ key: this.key, priv: this.box.priv }, k, { t, name: this.login.name, card, ...(play ? { play } : {}) })) }, true);
  }
  private myCard() { return cardId(this.login.id, this.box.epoch); }
  private join(f: Friend) { const b = this.box; b.friends = b.friends.filter((x) => x.key !== f.key).concat(f); b.asks = b.asks.filter((x) => x.key !== f.key); b.sent = b.sent.filter((x) => x.key !== f.key); }
  async check(): Promise<void> {
    const b = this.box, fresh = await inbox(this.key, b.since); if (!fresh.length) return; const back: string[] = [];
    for (const m of fresh) {
      const got = await unseal(b.priv, m.data, keyOf); if (!got || got.from === this.key) continue; const { from, note } = got, known = b.friends.find((x) => x.key === from), asked = b.sent.some((x) => x.key === from);
      if (note.t === "ask" && (known || asked)) { this.join({ key: from, name: note.name, card: note.card }); back.push(from); } // we both asked
      else if (note.t === "ask") { if (b.asks.length < 30) b.asks = b.asks.filter((x) => x.key !== from).concat({ key: from, name: note.name, card: note.card, id: m.id }); }
      else if (note.t === "yes" && (asked || known)) this.join({ key: from, name: note.name, card: note.card });
      else if (note.t === "move" && known) known.card = note.card;
      else if (note.t === "play" && known) b.plays = [{ key: from, name: known.name, code: note.play!, at: m.at }, ...(b.plays ?? []).filter((x) => x.code !== note.play)].slice(0, 8);
      else if (note.t === "bye") { b.plays = (b.plays ?? []).filter((x) => x.key !== from); b.friends = b.friends.filter((x) => x.key !== from); b.asks = b.asks.filter((x) => x.key !== from); }
    }
    b.since = fresh[fresh.length - 1].at || b.since; const card = await this.myCard(); for (const k of back) await this.send(k, "yes", card); await this.save();
  }
  /** Returns a sentence to show. Asking someone lets them see your card, so they know who it is. */
  async ask(name: string): Promise<string> {
    const key = nameKey(name), b = this.box; if (key.length < 2) return "Type their player name."; if (key === this.key) return "That's you."; if (b.friends.some((x) => x.key === key)) return "You're already friends.";
    if (b.asks.some((x) => x.key === key)) { await this.accept(key); return "They'd already asked you. You're friends now."; }
    if (b.sent.some((x) => x.key === key)) return "You've already asked. They haven't answered yet."; if (b.friends.length + b.sent.length >= MAX_FRIENDS) return `You can have up to ${MAX_FRIENDS} friends.`;
    const f = await get("people/" + key); if (!f) return (await get("names/" + key)) ? "They need to open Friends once first. Ask them to sign in and tap Friends." : "Nobody plays under that name. Check the spelling.";
    const shown = f.name?.stringValue ?? name.trim(); await this.send(key, "ask", await this.myCard()); b.sent.push({ key, name: shown }); await this.save(); return `Asked ${shown}. You'll see their stats once they accept.`;
  }
  async accept(key: string): Promise<void> { const a = this.box.asks.find((x) => x.key === key); if (!a) return; await this.send(key, "yes", await this.myCard()); this.join({ key, name: a.name, card: a.card }); await this.save(); }
  /** Invites a friend to a match that is already saved. */
  async challenge(key: string, code: string): Promise<void> { if (!this.box.friends.some((x) => x.key === key)) throw new Error("not friends"); await this.send(key, "play", "", code); }
  /** Takes an invite off the list, played or not. */
  async answered(code: string): Promise<void> { if (!this.plays.some((x) => x.code === code)) return; this.box.plays = this.plays.filter((x) => x.code !== code); await this.save(); }
  async decline(key: string): Promise<void> { this.box.asks = this.box.asks.filter((x) => x.key !== key); await this.save(); }
  /** They lose access at once: my card moves to a new address that only the friends I keep are told. */
  async remove(key: string): Promise<void> {
    const b = this.box, old = await this.myCard(); b.friends = b.friends.filter((x) => x.key !== key); b.sent = b.sent.filter((x) => x.key !== key); b.epoch++; await this.save(); await this.post();
    await put("social/" + old, { data: str("") }); const now = await this.myCard(); for (const x of b.friends) await this.send(x.key, "move", now).catch(() => {}); for (const x of b.sent) await this.send(x.key, "ask", now).catch(() => {}); await this.send(key, "bye").catch(() => {});
  }
  async cards(): Promise<Record<string, { card: Card; at: number }>> {
    const fs = [...this.box.friends, ...this.box.asks.filter((a) => /^[0-9a-f]{64}$/.test(a.card))]; if (!fs.length) return {}; // whoever asks sends their own card along
    const r = await fetch(BASE + ":batchGet", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ documents: fs.map((f) => `${ROOT}/social/${f.card}`) }) }); if (!r.ok) throw new Error("friends " + r.status);
    const out: Record<string, { card: Card; at: number }> = {};
    for (const x of (await r.json()) as { found?: { name: string; fields: Fields } }[]) { const f = x.found && fs.find((k) => x.found!.name.endsWith(k.card)); if (!f) continue; try { const c = JSON.parse(x.found!.fields.data?.stringValue ?? "") as Card; if (nameKey(c.name) === f.key) out[f.key] = { card: c, at: Date.parse(x.found!.fields.at?.timestampValue ?? "") || 0 }; } catch { /* blank or damaged: show the name alone */ } }
    return out;
  }
}
/** "Active" text from the last time their game checked in. */
export function seenText(at: number, now = Date.now()): string { const m = Math.max(0, (now - at) / 60000); return !at ? "" : m < 6 ? "Playing now" : m < 60 ? `Active ${Math.round(m)} min ago` : m < 1440 ? `Active ${Math.round(m / 60)} hr ago` : m < 2880 ? "Active yesterday" : `Active ${Math.round(m / 1440)} days ago`; }
