import { createRoot } from "react-dom/client";
import { initEngine, CourseRaw } from "./engine/engine";
import App from "./App";
import "./styles.css";

const root = createRoot(document.getElementById("root") as HTMLElement);
// course.json = the same course data v9's build pasted into '__DATA__' (OSM geometry, elevation, pins, saved forecast).
fetch("./course.json", { cache: "no-cache" })
  .then((r) => { if (!r.ok) throw new Error("course.json " + r.status); return r.json(); })
  .then((c: CourseRaw) => { initEngine(c); root.render(<App />); })
  .catch((e) => root.render(<div className="boot">Couldn't load the course ({String(e.message || e)}). Try reloading.</div>));

// Auto-update: phones (especially a Home Screen web app) can keep an old copy of the game.
// On launch and whenever the app comes back to the front, ask the server which build is current
// and reload once if it's newer than the one running.
function checkForUpdate() {
  const mine = Array.from(document.scripts).map((s) => s.src).find((u) => /assets\/index-[^/]+\.js/.test(u));
  if (!mine) return; // dev server
  fetch("./?v=" + Date.now(), { cache: "no-store" }).then((r) => r.text()).then((html) => {
    const m = html.match(/assets\/index-[^"']+\.js/);
    if (m && !mine.endsWith(m[0])) {
      const key = "newport-reloaded-for";
      try { if (sessionStorage.getItem(key) === m[0]) return; sessionStorage.setItem(key, m[0]); } catch { /* private mode */ } // don't loop if the CDN is mid-update
      location.reload();
    }
  }).catch(() => {});
}
checkForUpdate();
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") checkForUpdate(); });
