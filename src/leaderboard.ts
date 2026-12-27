// Main leaderboard on Firebase Firestore (project "newport-golf"), via the public REST API.
// One board per tee and difficulty ("r18-1-2" is White tees, Pro), so a round only ranks against the same setup.
// The original /scores list never stored difficulty; it stays readable as "Earlier rounds".
import { fetchEntries, fetchEntriesSince, postEntry } from "./feats";
import { localDateKey } from "./season";
const BASE = "https://firestore.googleapis.com/v1/projects/newport-golf/databases/(default)/documents";
const PAR = 71;

export interface Score { name: string; toPar: number; total: number; tee: number; date: string; id?: string; playerId?: string; }
export interface Ranked<T> { item: T; rank: number; tied: boolean; label: string; }
export const roundBoard = (tee: number, diff: number): string => `r18-${tee}-${diff}`;

/** Local calendar date key N days ago (avoids UTC midnight cutoff drift). */
export function cutoffDateKey(days: number, now = new Date()): string {
  return localDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - days));
}

/**
 * Standard competition ranking (1, 2, T3, T3, 5...) computed across the FULL set before slicing.
 * Ensures boundary ties (e.g., T5 tied with #6) are never mislabeled as sole 5th.
 */
export function rankEntries<T>(entries: readonly T[], valueOf: (item: T) => number, highWins = false, limit?: number): Ranked<T>[] {
  const ordered = [...entries].sort((a, b) => highWins ? valueOf(b) - valueOf(a) : valueOf(a) - valueOf(b));
  const counts = new Map<number, number>();
  for (const item of ordered) { const v = valueOf(item); counts.set(v, (counts.get(v) ?? 0) + 1); }
  const ranked: Ranked<T>[] = ordered.map((item) => {
    const v = valueOf(item);
    let better = 0;
    for (const other of ordered) {
      const ov = valueOf(other);
      if (highWins ? ov > v : ov < v) better++;
    }
    const rank = 1 + better;
    const tied = (counts.get(v) ?? 0) > 1;
    return { item, rank, tied, label: tied ? `T${rank}` : String(rank) };
  });
  return limit != null ? ranked.slice(0, limit) : ranked;
}

export async function fetchTop(tee: number, diff: number, n = 100): Promise<Score[]> {
  return (await fetchEntries(roundBoard(tee, diff), n)).map((f) => ({
    name: f.name, toPar: f.value, total: PAR + f.value, tee, date: f.date, id: f.id, ...(f.playerId ? { playerId: f.playerId } : {}),
  }));
}

/** Fetch rounds from the last `days` local calendar days directly by date so 100 older rounds never hide recent ones. */
export async function fetchTopSince(tee: number, diff: number, days = 30, n = 200): Promise<{ scores: Score[]; sampledAllTime: boolean }> {
  const since = cutoffDateKey(days);
  try {
    const rows = await fetchEntriesSince(roundBoard(tee, diff), since, n);
    return {
      scores: rows.map((f) => ({
        name: f.name, toPar: f.value, total: PAR + f.value, tee, date: f.date, id: f.id, ...(f.playerId ? { playerId: f.playerId } : {}),
      })),
      sampledAllTime: false,
    };
  } catch {
    const fallback = (await fetchTop(tee, diff, 100)).filter((s) => s.date >= since);
    return { scores: fallback, sampledAllTime: true };
  }
}

/** The round's own id is the entry id, so one round can only ever post once. */
export const postScore = (id: string, s: Score, diff: number): Promise<void> => postEntry(roundBoard(s.tee, diff), id, { name: s.name, value: s.toPar, note: "", date: s.date });

export async function fetchEarlier(): Promise<Score[]> {
  const body = { structuredQuery: { from: [{ collectionId: "scores" }], orderBy: [{ field: { fieldPath: "toPar" }, direction: "ASCENDING" }], limit: 50 } };
  const r = await fetch(BASE + ":runQuery", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error("leaderboard " + r.status);
  const rows = (await r.json()) as { document?: { name?: string; fields: Record<string, { stringValue?: string; integerValue?: string }> } }[];
  return rows.filter((x) => x.document).map((x) => { const f = x.document!.fields;
    return {
      name: f.name?.stringValue ?? "?",
      toPar: Number(f.toPar?.integerValue ?? 0),
      total: Number(f.total?.integerValue ?? 0),
      tee: Number(f.tee?.integerValue ?? 0),
      date: f.date?.stringValue ?? "",
      id: x.document!.name?.split("/").pop(),
      ...(f.pid?.stringValue ? { playerId: f.pid.stringValue } : {}),
    }; });
}
