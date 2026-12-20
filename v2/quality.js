// One sampler per tour. Leave the text overlay at native resolution.
export function tourQuality(){
 let last, count=0, slow=0, cap=2
 return (now,hidden=false)=>{
  const dt=now-last
  last=hidden?undefined:now
  if(hidden || !(dt>0) || dt>250){
   count=slow=0
  }else if(cap>1){
   if(dt>(cap===2?26:40))slow++
   if(++count===12){
    if(slow>=8)cap-=.5
    count=slow=0
   }
  }
  return cap
 }
}
