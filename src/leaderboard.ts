// Main leaderboard on Firebase Firestore (project "newport-golf"), via the public REST API.
// One board per tee and difficulty ("r18-1-2" is White tees, Pro), so a round only ranks against the same setup.
// The original /scores list never stored difficulty; it stays readable as "Earlier rounds".
import { fetchEntries, postEntry } from "./feats";
const BASE = "https://firestore.googleapis.com/v1/projects/newport-golf/databases/(default)/documents";
const PAR = 71;

export interface Score { name: string; toPar: number; total: number; tee: number; date: string; }
export const roundBoard = (tee: number, diff: number): string => `r18-${tee}-${diff}`;

export async function fetchTop(tee: number, diff: number, n = 100): Promise<Score[]> {
  return (await fetchEntries(roundBoard(tee, diff), n)).map((f) => ({ name: f.name, toPar: f.value, total: PAR + f.value, tee, date: f.date }));
}
/** The round's own id is the entry id, so one round can only ever post once. */
export const postScore = (id: string, s: Score, diff: number): Promise<void> => postEntry(roundBoard(s.tee, diff), id, { name: s.name, value: s.toPar, note: "", date: s.date });

export async function fetchEarlier(): Promise<Score[]> {
  const body = { structuredQuery: { from: [{ collectionId: "scores" }], orderBy: [{ field: { fieldPath: "toPar" }, direction: "ASCENDING" }], limit: 50 } };
  const r = await fetch(BASE + ":runQuery", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error("leaderboard " + r.status);
  const rows = (await r.json()) as { document?: { fields: Record<string, { stringValue?: string; integerValue?: string }> } }[];
  return rows.filter((x) => x.document).map((x) => { const f = x.document!.fields;
    return { name: f.name?.stringValue ?? "?", toPar: Number(f.toPar?.integerValue ?? 0), total: Number(f.total?.integerValue ?? 0), tee: Number(f.tee?.integerValue ?? 0), date: f.date?.stringValue ?? "" }; });
}
