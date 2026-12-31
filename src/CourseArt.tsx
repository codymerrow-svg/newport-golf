import { useState } from "react";
import { ModeMark } from "./Emblems";

/** A course's illustrated card, drawn by scripts/coursecards. The name is lettered in the picture; it is also there as text for screen readers, and takes over with the emblem if the picture can't load. */
export function CourseArt({ id, name }: { id: string; name: string }) {
  const [bad, setBad] = useState(false);
  return <span className={"cc" + (bad ? " bad" : "")}>{bad ? <ModeMark id={id} size={40} /> : <img src={`cards/${id}.webp`} alt="" width={1080} height={270} loading="lazy" decoding="async" draggable={false} onError={() => setBad(true)} />}<b>{name}</b></span>;
}
