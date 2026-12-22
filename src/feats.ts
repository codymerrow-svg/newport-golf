// Shared boards beyond the main leaderboard: weekly games, closest to the pin, longest drive, aces, course records.
// Same Firestore REST approach. Every board is one short query, and a phone only writes when it beats its own best.
const ROOT = "projects/newport-golf/databases/(default)/documents";
const BASE = "https://firestore.googleapis.com/v1/" + ROOT;
export interface Feat { name: string; value: number; note: string; date: string; }
export const PAR3S = [4, 7, 11, 16];
export const LD_HOLES = [1, 10, 18];
const HIGH = (board: string) => board.startsWith("ld-");
const better = (board: string, a: number, b: number) => HIGH(board) ? a > b : a < b;

type Doc = { name: string; fields: Record<string, { stringValue?: string; integerValue?: string }> };
const read = (d: Doc): Feat => ({ name: d.fields.name?.stringValue ?? "?", value: Number(d.fields.value?.integerValue ?? 0), note: d.fields.note?.stringValue ?? "", date: d.fields.date?.stringValue ?? "" });
async function query(parent: string, q: object): Promise<Doc[]> {
  const r = await fetch(`${BASE}${parent}:runQuery`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ structuredQuery: q }) });
  if (!r.ok) throw new Error("board " + r.status);
  return ((await r.json()) as { document?: Doc }[]).flatMap((x) => x.document ? [x.document] : []);
}
/** Best entry per player, top n. */
export async function fetchBoard(board: string, n = 5): Promise<Feat[]> {
  const ds = await query("/boards/" + board, { from: [{ collectionId: "entries" }], orderBy: [{ field: { fieldPath: "value" }, direction: HIGH(board) ? "DESCENDING" : "ASCENDING" }], limit: 40 });
  const seen = new Set<string>(); return ds.map(read).filter((f) => { const k = f.name.trim().toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, n);
}
export async function fetchAces(): Promise<Feat[]> {
  return (await query("/boards/aces", { from: [{ collectionId: "entries" }], orderBy: [{ field: { fieldPath: "at" }, direction: "DESCENDING" }], limit: 20 })).map(read);
}
/** One small document per hole and tee: key "4-1" is hole 4, White. */
export async function fetchRecords(): Promise<Record<string, Feat>> {
  const ds = await query("", { from: [{ collectionId: "records" }], limit: 54 });
  return Object.fromEntries(ds.map((d) => [d.name.split("/").pop() as string, read(d)]));
}
async function commit(path: string, f: Feat, create: boolean): Promise<void> {
  const body = { writes: [{ update: { name: `${ROOT}/${path}`, fields: { name: { stringValue: f.name.slice(0, 20) }, value: { integerValue: String(Math.round(f.value)) }, note: { stringValue: f.note.slice(0, 40) }, date: { stringValue: f.date } } },
    updateTransforms: [{ fieldPath: "at", setToServerValue: "REQUEST_TIME" }], ...(create ? { currentDocument: { exists: false } } : {}) }] };
  const r = await fetch(BASE + ":commit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error("post " + r.status);
}

const KEY = "newport-feats-v1";
type Mine = Record<string, Feat & { sent?: boolean }>;
export function mine(): Mine { try { const x = JSON.parse(localStorage.getItem(KEY) || "{}"); return x && typeof x === "object" ? x : {}; } catch { return {}; } }
const keep = (m: Mine) => { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* storage is optional */ } };
const uid = () => Math.random().toString(36).slice(2, 12);
/** Save a personal best and share it. Returns true when it beats this phone's best on that board. */
export function claim(board: string, f: Feat): boolean {
  const m = mine(), old = m[board]; if (old && !better(board, f.value, old.value)) return false;
  m[board] = { ...f, sent: false }; keep(m); void sync(f.name); return true;
}
/** Send anything not yet shared (offline, no name at the time, or boards not switched on yet). */
let busy = false;
export async function sync(name: string): Promise<void> {
  if (busy || !name.trim()) return; busy = true;
  try {
    for (const [board, f] of Object.entries(mine())) {
      if (f.sent) continue;
      if (board.startsWith("rec-")) await commit("records/" + board.slice(4), { ...f, name }, false).catch(async (e) => { if (!/ 403/.test(String(e))) throw e; await fetchRecords(); }); // refused but readable: someone already has it as low
      else await commit(`boards/${board.startsWith("ace-") ? "aces" : board}/entries/${uid()}`, { ...f, name }, true);
      const m = mine(); if (m[board]?.value === f.value) { m[board].sent = true; keep(m); }
    }
  } catch { /* stays unsent; tried again after the next round */ } finally { busy = false; }
}
export const inches = (v: number): string => v <= 0 ? "Holed" : `${Math.floor(v / 12)}' ${v % 12}"`;
