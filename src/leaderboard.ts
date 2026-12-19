// Shared leaderboard on Firebase Firestore (project "newport-golf"), via the public REST API.
// Security rules only allow creating a well-formed score; nothing can be edited or deleted from the game.
const BASE = "https://firestore.googleapis.com/v1/projects/newport-golf/databases/(default)/documents";

export interface Score { name: string; toPar: number; total: number; tee: number; date: string; }

export async function fetchTop(n = 3): Promise<Score[]> {
  const body = { structuredQuery: { from: [{ collectionId: "scores" }], orderBy: [{ field: { fieldPath: "toPar" }, direction: "ASCENDING" }], limit: n } }; // single-field order: no composite index needed
  const r = await fetch(BASE + ":runQuery", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error("leaderboard " + r.status);
  const rows = (await r.json()) as { document?: { fields: Record<string, { stringValue?: string; integerValue?: string }> } }[];
  return rows.filter((x) => x.document).map((x) => {
    const f = x.document!.fields;
    return { name: f.name?.stringValue ?? "?", toPar: Number(f.toPar?.integerValue ?? 0), total: Number(f.total?.integerValue ?? 0), tee: Number(f.tee?.integerValue ?? 0), date: f.date?.stringValue ?? "" };
  });
}

export async function postScore(id: string, s: Score): Promise<void> {
  const name = `projects/newport-golf/databases/(default)/documents/scores/${id}`;
  const body = { writes: [{
    update: { name, fields: { name: { stringValue: s.name.slice(0, 20) }, toPar: { integerValue: String(s.toPar) }, total: { integerValue: String(s.total) }, tee: { integerValue: String(s.tee) }, date: { stringValue: s.date } } },
    updateTransforms: [{ fieldPath: "at", setToServerValue: "REQUEST_TIME" }],
    currentDocument: { exists: false },
  }] };
  const r = await fetch(BASE + ":commit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error("post " + r.status);
}
