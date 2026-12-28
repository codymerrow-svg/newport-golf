import { Club, HoleRec, mulberry } from "./engine/engine";

export const routes = [
  { name: "River Run", detail: "Forward markers and front pins. Play for birdies." },
  { name: "Horizon Lines", detail: "Alternating tees and left/right pins. Pick your angle." },
  { name: "Sunday", detail: "Back markers and Sunday pins. Protect par." },
];
export const schools = [
  ["Newport Tigers","#ff812b","#18130f","Power · +10% driver carry","D","1 5 6"],
  ["Kearsarge Cougars","#ffdf48","#00338d","Control · 24% tighter driver dispersion","D","2 3 9"],
  ["Sunapee Lakers","#effff6","#075539","Precision · 22% tighter short irons","7i 8i 9i","4 7 8"],
  ["Stevens Cardinals","#fd484d","#370e1a","Touch · 28% tighter wedges","PW GW SW LW","1 8 9"],
  ["Lebanon Raiders","#edbb50","#27221c","Reach · +8% woods carry","3W 5W","1 5 9"],
  ["Hanover Bears","#d0cdd3","#701933","Approach · 25% tighter long irons","5i 6i","4 5 6"],
  ["Springfield Cosmos","#86ffba","#113e32","Versatility · 24% tighter woods and hybrids","3W 5W 4H","2 3 6"],
  ["Kimball Union Wildcats","#141414","#ff9239","Sand saves · 32% tighter bunker wedges","PW GW SW LW","4 8 9"],
];
export function bonus(id = "") {
  if (/^hz27-0-/.test(id)) return { route: 4, school: -1, title: "Horizon Golf 2027" }; // older rounds started "trial27-" and were played on today's course
  if (/^hz30-0-/.test(id)) return { route: 3, school: -1, title: "Horizon Golf 2030" };
  const m = /^(nwp28|sugar)-([0-7])-/.exec(id);
  const route = m?.[1] === "nwp28" && routes[+m[2]] ? +m[2] : -1;
  const school = m?.[1] === "sugar" ? +m[2] : -1;
  const title = route >= 0 ? "Horizon Golf 2028 · " + routes[route].name :
    school >= 0 ? "Sugar River Championship · " + schools[school][0] : "";
  return { route, school, title };
}
export function schoolBag(bag: Club[], school: number) {
  if (!schools[school]) return bag;
  return bag.map(c => {
    if (!schools[school][4].split(" ").includes(c.id)) return c;
    if (school === 7) return {...c, sandFactor: .68};
    const carry = [1.10,1,1,1,1.08,1,1][school];
    const dispersion = [1,.76,.78,.72,1,.75,.76][school];
    return {...c, carry: Math.round(c.carry * carry), disp: c.disp * dispersion};
  });
}
// A fixed draw per player/hole keeps a reload or out-of-order play from rerolling opponents.
export function standings(seed: number, team: number, holes: HoleRec[], pars: number[]) {
  return schools.map(([name,,,,,strong], i) => {
    let total = 0;
    const cards: number[][] = [];
    holes.slice(0,9).forEach(({score}, h) => {
      if (score === null) return;
      const scores = [0,1,2].map(player => {
        if (i === team && !player) return score;
        const r = mulberry((seed + i*997 + h*53 + player) >>> 0)();
        const edge = strong.split(" ").includes(String(h+1)) ? .12 : 0;
        return pars[h] + (r < .085+edge ? -1 : r < .55+edge ? 0 : r < .90+edge/2 ? 1 : 2);
      });
      cards.push(scores);
      total += scores.reduce((a,b)=>a+b,0) - 2*pars[h] - Math.max(...scores);
    });
    return {name, i, total, cards};
  }).sort((a,b)=>a.total-b.total);
}
