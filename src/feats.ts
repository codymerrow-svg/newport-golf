// Shared boards beyond the main leaderboard: weekly games, closest to the pin, longest drive, aces, course records.
// Same Firestore REST approach. Every board is one short query, and a phone only writes when it beats its own best.
const ROOT = "projects/newport-golf/databases/(default)/documents";
const BASE = "https://firestore.googleapis.com/v1/" + ROOT;
export interface Feat { name: string; value: number; note: string; date: string; }
export const PAR3S = [4, 7, 11, 16];
export const LD_HOLES = [1, 10, 18];
const HIGH = (board: string) => /^(ld|island)-/.test(board);
const better = (board: string, a: number, b: number) => HIGH(board) ? a > b : a < b;

type Doc = { name: string; fields: Record<string, { stringValue?: string; integerValue?: string }> };
const read = (d: Doc): Feat => ({ name: d.fields.name?.stringValue ?? "?", value: Number(d.fields.value?.integerValue ?? 0), note: d.fields.note?.stringValue ?? "", date: d.fields.date?.stringValue ?? "" });
async function query(parent: string, q: object): Promise<Doc[]> {
  const r = await fetch(`${BASE}${parent}:runQuery`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ structuredQuery: q }) });
  if (!r.ok) throw new Error("board " + r.status);
  return ((await r.json()) as { document?: Doc }[]).flatMap((x) => x.document ? [x.document] : []);
}
/** Every entry on a board, best first. */
export async function fetchEntries(board: string, n: number): Promise<Feat[]> {
  return (await query("/boards/" + board, { from: [{ collectionId: "entries" }], orderBy: [{ field: { fieldPath: "value" }, direction: HIGH(board) ? "DESCENDING" : "ASCENDING" }], limit: n })).map(read);
}
/** Best entry per player, top n. */
export async function fetchBoard(board: string, n = 5): Promise<Feat[]> {
  const ds = await fetchEntries(board, 40);
  const seen = new Set<string>(); return ds.filter((f) => { const k = f.name.trim().toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, n);
}
export async function fetchAces(): Promise<Feat[]> {
  return (await query("/boards/aces", { from: [{ collectionId: "entries" }], orderBy: [{ field: { fieldPath: "at" }, direction: "DESCENDING" }], limit: 20 })).map(read);
}
/** One small document per hole, tee and difficulty: "4-1-2" is hole 4, White, Pro. Reads just the 18 for one setup. */
export async function fetchRecords(tee: number, diff: number): Promise<Record<string, Feat>> {
  const r = await fetch(BASE + ":batchGet", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ documents: Array.from({ length: 18 }, (_, i) => `${ROOT}/records/${i + 1}-${tee}-${diff}`) }) });
  if (!r.ok) throw new Error("records " + r.status);
  return Object.fromEntries(((await r.json()) as { found?: Doc }[]).flatMap((x) => x.found ? [[x.found.name.split("/").pop() as string, read(x.found)]] : []));
}
export const postEntry = (board: string, id: string, f: Feat): Promise<void> => commit(`boards/${board}/entries/${id}`, f, true);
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
/** Send anything not yet shared (offline, or no name at the time). One refusal never blocks the rest. */
let busy = false, again = false;
export async function sync(name: string): Promise<void> {
  if (!name.trim()) return; if (busy) { again = true; return; } busy = true; // a claim made mid-send gets its own pass
  try {
    for (const [board, f] of Object.entries(mine())) {
      if (f.sent) continue;
      if (/^(ctp|ld)-\d+-\d{4}-|^rec-\d+-\d$/.test(board)) { const m = mine(); delete m[board]; keep(m); continue; } // first-hour format with no difficulty
      try {
        if (board.startsWith("rec-")) await commit("records/" + board.slice(4), { ...f, name }, false).catch(async (e) => { if (!/ 403/.test(String(e))) throw e; const [, t, d] = board.slice(4).split("-").map(Number); const now = (await fetchRecords(t, d))[board.slice(4)]; if (!now || now.value > f.value) throw e; }); // refused because someone already has it as low
        else await commit(`boards/${board.startsWith("ace-") ? "aces" : board}/entries/${uid()}`, { ...f, name }, true);
        const m = mine(); if (m[board]?.value === f.value) { m[board].sent = true; keep(m); }
      } catch { /* stays unsent; tried again after the next round */ }
    }
  } finally { busy = false; }
  if (again) { again = false; await sync(name); }
}
export const inches = (v: number): string => v <= 0 ? "Holed" : `${Math.floor(v / 12)}' ${v % 12}"`;
