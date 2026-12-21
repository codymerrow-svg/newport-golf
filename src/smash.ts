export const stages=["Ring Rush","River Drift","Double or Drop"];
export const yards=[105,165,225];
export const prizes=[100,200,400];
export const radii=[21,18,15];
export function position(i:number,ball:number,t:number){
  const offset=[-34,36,0][i]*(ball%2===0?1:-1);
  return offset+(ball<4?0:(ball<8?17:23)*Math.sin(t*(.85+i*.16)+i*2.1));
}
export function carry(seconds:number){
  return 60+190*(1-Math.abs((seconds%2.6)/1.3-1));
}
export function impact(i:number,ball:number,time:number,landing:number,streak:number,bet:boolean,reduced=false){
  const d=Math.hypot(landing-yards[i],reduced?0:position(i,ball,time)-position(i,ball,time+1));
  const center=d<=radii[i]*.42, hit=d<=radii[i];
  const next=hit?Math.min(5,streak+1):0;
  const risk=bet && ball>=8;
  const points=hit?prizes[i]*(center?2:1)*Math.max(1,streak)*(risk?2:1):risk?-400:0;
  return {points,center,hit,next};
}
