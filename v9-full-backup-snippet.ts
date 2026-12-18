// v9 "Full backup" — paste into canvas_src_v9.tsx so Cody can carry EVERYTHING to the GitHub Pages build.
// v9's existing "Export JSON" only has club carries + rounds. This one adds custom club tweaks (lr/sb/sp),
// career (XP, attributes, milestones) and settings, in the v10 save format that v10's Import accepts directly.
//
// 1) Paste this function at top level, e.g. right after saveGolfer() (around line 590). Self-contained: no imports.
function fullBackupV10(): string {
  const out: { schema: 1; savedAt: string; profiles: Record<string, { id: string; name: string; bag: unknown[]; golfer: unknown }>; rounds: unknown[]; prefs: unknown } =
    { schema: 1, savedAt: new Date().toISOString(), profiles: {}, rounds: [], prefs: {} };
  let s: Storage | null = null; try { s = window.localStorage; } catch { s = null; }
  if (!s) return JSON.stringify(out);
  const byName: Record<string, { id: string; name: string; bag: unknown[]; golfer: unknown }> = {};
  const prof = (name: string) => byName[name] || (byName[name] = { id: Math.random().toString(36).slice(2, 10), name, bag: [], golfer: null });
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i); if (!k) continue;
    try {
      if (k.indexOf("newport-bag-") === 0) prof(k.slice(12)).bag = JSON.parse(s.getItem(k) || "[]");
      else if (k.indexOf("newport-golfer-") === 0) prof(k.slice(15)).golfer = JSON.parse(s.getItem(k) || "null");
      else if (k === "newport-rounds") out.rounds = JSON.parse(s.getItem(k) || "[]");
      else if (k === "newport-prefs-v9") out.prefs = JSON.parse(s.getItem(k) || "{}");
    } catch { /* skip a bad key */ }
  }
  // players who only exist in memory this session (storage blocked) still get their current bag
  for (const id in byName) out.profiles[byName[id].id] = byName[id];
  return JSON.stringify(out);
}

// 2) In the Menu's backup row, next to the existing "Export JSON" button (around line 1611), add:
//
//    {menuBtn("Full backup (for v10)", false, () => { setIoText(fullBackupV10()); setIoMsg("Full backup generated below. Copy it, then paste into v10: Menu → Backup → Import."); })}
//
// Nothing else in v9 changes. The old Export JSON keeps working, and v10 imports both formats.
