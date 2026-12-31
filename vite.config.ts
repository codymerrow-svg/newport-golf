import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { existsSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Lists every file the game needs with no signal, so Airplane mode can save it. Written fresh with each build. */
function offlineList(): Plugin {
  let out = "dist";
  return { name: "offline-list", apply: "build", configResolved: (c) => { out = c.build.outDir; }, closeBundle() {
    const all: [string, number][] = [], walk = (dir: string) => { for (const f of readdirSync(join(out, dir), { withFileTypes: true })) { const p = dir ? `${dir}/${f.name}` : f.name; if (f.isDirectory()) walk(p); else all.push([p, statSync(join(out, p)).size]); } };
    if (!existsSync(join(out, "index.html"))) return; walk("");
    const skip = /^(sw\.js|offline\.json|share-card\.jpg|\.|cup\/|vs\/)/, away: Record<string, [string, number][]> = {}, core: [string, number][] = [], road: [string, number][] = [], music: [string, number][] = [];
    for (const [p, n] of all.sort()) {
      if (skip.test(p)) continue; const c = /^(?:away|cards)\/(?!newport\.)([a-z0-9]+)[.-]/.exec(p) ?? (/^road\/hero\/(?!newport|granitewake)([a-z0-9]+)\./.exec(p));
      if (c) (away[c[1]] ??= []).push([p, n]); else if (p.startsWith("road/") && !p.startsWith("road/hero/")) road.push([p, n]); else if (p.startsWith("music/")) music.push([p, n]); else core.push([p, n]);
    }
    writeFileSync(join(out, "offline.json"), JSON.stringify({ build: core.find(([p]) => /^assets\/index-.*\.js$/.test(p))?.[0] ?? "", core, road, music, away }));
  } };
}
// base "./" so the build works at https://<user>.github.io/<repo>/ without knowing the repo name.
export default defineConfig({ base: "./", plugins: [react(), offlineList()], build: { target: "es2020", sourcemap: false } });
