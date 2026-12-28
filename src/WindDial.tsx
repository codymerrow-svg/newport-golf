/** The wind, as a dial on the map: the arrow is where it pushes the ball (up is toward your target), the number is the speed. Wind does not move putts, so the green gets GreenDial instead. */
const LEVEL = (top: number): string => top <= 0 ? "still" : top < 7 ? "light" : top < 13 ? "fair" : top < 19 ? "strong" : "wild";
const TICKS = Array.from({ length: 24 }, (_, i) => i > 9 && i < 15 ? null : <path key={i} d={`M50 3v${i % 6 ? 4 : 8}`} strokeWidth={i % 6 ? 1.2 : 2.6} opacity={i % 6 ? .4 : .9} transform={`rotate(${i * 15} 50 50)`} />);
const POINTS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"], LONG = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
/** from is the real compass direction the wind blows from, the way a forecast says it. */
export function WindDial({ deg, range, meter, from = null }: { deg: number; range: string; meter: boolean; from?: number | null }) {
  const speed = range.replace(/\s*mph.*$/, ""), nums = speed.match(/\d+/g)?.map(Number) ?? [0], top = Math.max(...nums), a = ((deg % 360) + 360) % 360;
  const way = a < 45 || a > 315 ? "helping" : a > 135 && a < 225 ? "against you" : a < 180 ? "pushing right" : "pushing left";
  const pt = top && from !== null ? ((Math.round(from / 45) % 8) + 8) % 8 : -1;
  return <div className={`wind-dial ${LEVEL(top)}${meter ? " over-meter" : ""}`} role="img" aria-label={top ? `Wind ${nums.join(" to ")} miles per hour${pt < 0 ? "" : ` from the ${LONG[pt]}`}, ${way}` : "No wind"}>
    <svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="currentColor">{TICKS}</g>
      <g transform="translate(50 35)">{top ? <g style={{ transform: `rotate(${deg}deg)` }}><path d="M0-20L14-2H5V17H-5V-2H-14z" fill="currentColor" /></g> : <circle r="6" fill="currentColor" />}</g></svg>
    <span><b>{speed}</b><small>mph{pt < 0 ? null : <i>{POINTS[pt]}</i>}</small></span></div>;
}
