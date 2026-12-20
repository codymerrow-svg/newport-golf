import {ease} from './ease.js'
// Camera position is handled by the path. Only the viewport width changes.
function widthCurve(a,b){
 const scale=Math.log(b/a)
 return t=>a*Math.exp(t*scale)
}
const glide=ease(.32,.06,.38,1),soft=ease(.42,0,.28,1)
const clamp=x=>Math.min(1,Math.max(x,0))
const mix=(a,b,t)=>a.map((x,i)=>x+t*(b[i]-x))
export function path(way,num,L){
 const pts=[way[0]]
 for(let i=1;i<way.length-1;i++){
  const a=mix(way[i],way[i-1],.19),b=mix(way[i],way[i+1],.19)
  for(let j=0;j<=24;j++){
    const u=j/24
    pts.push(mix(mix(a,way[i],u),mix(way[i],b,u),u))
  }
 }
 pts.push(way.at(-1))
 let total=0
 const lengths=pts.map((p,i)=>i?total+=Math.hypot(...p.map((v,j)=>v-pts[i-1][j])):0)
 const at=f=>{
   const d=total*clamp(f)
   let i=1
   while(i<pts.length-1&&lengths[i]<d)i++
   return mix(pts[i-1],pts[i],(d-lengths[i-1])/(lengths[i]-lengths[i-1]||1))
 }
 const zoom=widthCurve(1/2.18,1/1.53)
 const exit=widthCurve(1/1.53,1)
 const yaw=[.13,-.23,.32,-.14,.28,.16,-.15,.25,-.16,.14,-.19,.14,-.25,.13,-.27,.18,.24,-.26][num-1]
 return t=>{
  const u=glide(clamp((t-.055)/.715)),back=soft(clamp((t-.72)/.28))
  const p=at(u),a=at(u-.08),b=at(u+.08)
  const turn=Math.atan2(b[0]-a[0],Math.max(.1,b[1]-a[1]))
  return {p,angle:(yaw*(1-u)+turn*.24)*(1-back)-.075*back,tilt:.55+.15*u+.08*back,
   zoom:1/(t<.72?zoom(clamp(u)):exit(back)),blend:(1-back)*.81}
 }
}
