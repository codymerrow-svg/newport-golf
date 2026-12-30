import { createRoot } from "react-dom/client";
import { initEngine, CourseRaw } from "./engine/engine";
import App from "./App";
import { awayCourse, loadAway } from "./away";
import { Catch } from "./ReportPage";
import { classicLook } from "./knows";
import { RESUME_KEY } from "./resume";
import "./styles.css";
import "./desk.css";

// Installed on an iPhone Home Screen, iOS can report the page about one status bar shorter than the screen and cut
// everything below that line. --cut is how much is missing: backgrounds stretch past it, controls stay above it.
let stretch = 0; // the page keeps its extra height once it has needed it, so the two can't flip back and forth
function measureCut() {
  const ios = (navigator as unknown as { standalone?: boolean }).standalone === true;
  const a = screen.width, b = screen.height, full = window.innerWidth > window.innerHeight ? Math.min(a, b) : Math.max(a, b);
  const cut = full - window.innerHeight;
  document.documentElement.classList.toggle("ios-app", ios);
  const short = ios && cut > 0 && cut <= 100 ? cut : 0; stretch = Math.max(stretch, short);
  document.documentElement.style.setProperty("--cut", short + "px"); document.documentElement.style.setProperty("--stretch", stretch + "px");
}
measureCut();
// iOS 26 blurs the top of a Home Screen app, about 40 points past the clock, over whatever is there. The page can't turn it off, so everything up top starts below it.
if ((navigator as unknown as { standalone?: boolean }).standalone === true && CSS.supports("animation-timeline: scroll()")) document.documentElement.classList.add("ios-blur");
if (classicLook()) document.documentElement.classList.add("classic");
for (const e of ["resize", "orientationchange", "pageshow"]) window.addEventListener(e, () => { measureCut(); setTimeout(measureCut, 300); });

const root = createRoot(document.getElementById("root") as HTMLElement);
// course.json = the same course data v9's build pasted into '__DATA__' (OSM geometry, elevation, pins, saved forecast).
((window as unknown as { newportCourse?: Promise<Response> }).newportCourse ?? fetch("./course.json", { cache: "no-cache" })) // index.html starts this download before the game code arrives
  .then((r) => { if (!r.ok) throw new Error("course.json " + r.status); return r.json(); })
  .then(async (c: CourseRaw) => {
    initEngine(c);
    // A round saved on another course needs that course before the first screen. Offline, the round just isn't offered.
    try { const id = /^away-([a-z0-9]+)-/.exec(JSON.parse(localStorage.getItem(RESUME_KEY) || "null")?.id ?? "")?.[1]; if (id && awayCourse(id)) await loadAway(id); } catch { /* start without it */ }
    root.render(<Catch><App /></Catch>);
  })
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
