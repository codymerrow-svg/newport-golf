import type { Club, HoleRec } from "./engine/engine";
import { DEFAULT_CLUBS } from "./engine/engine";

export const arcade = [
  {name:"Three Club Shuffle", detail:"Six holes with only a 5 wood, 8 iron and putter. Break 25.", holes:[1,2,4,6,8,9]},
  {name:"Pin Hunt", detail:"All four par threes. Hit three greens in regulation.", holes:[4,7,11,16]},
  {name:"Birdie Bank", detail:"Six holes. Birdie +3, eagle or better +6, par +1, bogey −1, worse −2. Bank 10 points.", holes:[1,8,9,10,11,18]},
  {name:"Upstream", detail:"Play 18 through 10 backwards in order. Make three straight pars or better.", holes:[18,17,16,15,14,13,12,11,10]}
];
export function arcadeId(id="") {
  const match=/^arcade-([0-3])-/.exec(id);
  return match ? Number(match[1]) : -1;
}
export function challengeBag(bag:Club[], mode:number){
  if(mode!==0) return bag;
  return ["5W","8i","P"].map(id=>bag.find(c=>c.id===id) ?? DEFAULT_CLUBS.find(c=>c.id===id)!);
}
export function progress(mode:number, holes:HoleRec[], pars:number[]){
  const done=holes.filter(h=>h.score!==null).length;
  let strokes=0, greens=0, points=0, streak=0, best=0;
  holes.forEach((h,i)=>{
    if(h.score===null){streak=0;return;}
    const rel=h.score-pars[i];
    strokes+=h.score;
    if(h.gir || h.score===1) greens++;
    points+=rel<=-2?6:rel===-1?3:rel===0?1:rel===1?-1:-2;
    streak=rel<=0?streak+1:0;
    best=Math.max(best,streak);
  });
  const metric=[strokes+" of 24 strokes",greens+"/3 greens",points+"/10 pts",best+"/3 streak"][mode];
  const won=[strokes<25,greens>=3,points>=10,best>=3][mode];
  return metric+" · "+(done===holes.length?(won?"Challenge won":"Try again"):done+"/"+holes.length+" played");
}
