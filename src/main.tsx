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
