import fs from 'node:fs'
function edit(file,changes){
 let s=fs.readFileSync(file,'utf8').replaceAll('\r','')
 for(const [a,b] of changes){
 const next=s.replace(a,b)
 if(next===s)throw Error('Source moved: '+a)
 s=next
 }
 fs.writeFileSync(file,s)
}
edit('src/engine/engine.ts',[
['bulge: number; }','bulge: number; impact?: {target:Pt; fraction:number}; }'],
['export function simulate(',`// Signed midpoint offset in yards, perpendicular to the landing chord.
export function airPoint(a:Pt,b:Pt,bend:number,t:number):Pt {
  const dx=b[0]-a[0],dy=b[1]-a[1]
  const k=4*t*(1-t)*bend/(Math.hypot(dx,dy)||1)
  return [a[0]+dx*t+dy*k,a[1]+dy*t-dx*k]
}
export function inFlight(r:ShotResult,t:number):[Pt,number] {
  if(t>=1)return [r.land,0]
  const hit=r.impact
  const f=hit?.fraction??1
  const u=hit?Math.min(f,t*f/.82):t
  const p=airPoint(r.from,hit?.target??r.land,r.bulge,u)
  const drop=hit?Math.max(0,(t-.82)/.18):0
  return [[p[0]+(r.land[0]-p[0])*drop,p[1]+(r.land[1]-p[1])*drop],4*r.apex*u*(1-u)*(1-drop)]
}
export function simulate(`],
['lat += cross *','const drift = cross *'],
['carry * sh.wind;\n  carry = Math.max(3, carry);','carry * sh.wind;\n  lat += drift;\n  carry = Math.max(3, carry);'],
['let clipped = false;',`// Wind already contributes to landing. Delay that drift until later in flight.
  // Small timing misses remain pushes/pulls. Severe ones also bend.
  const miss=Math.sign(ra)*Math.max(0,Math.abs(ra)-.035)*.35
  const bulge=Math.max(-.14*carry,Math.min(.14*carry,(sh.bulge+miss)*carry-drift*.25))
  let impact:ShotResult['impact']
  let clipped = false;`],
['const p = add(from, u, k);','const p = airPoint(from,land,bulge,t);'],
['=== "trees") { land = add(add(p','=== "trees") { impact={target:land,fraction:t}; land = add(add(p'],
['bulge: sh.bulge * carry','bulge, impact']
])
edit('src/App.tsx',[['0.25 + dist(r.land, r.end) / 35','0.65 + dist(r.land, r.end) / 35']])
edit('src/MapCanvas.tsx',[
['computeView, decodeTrees','inFlight, computeView, decodeTrees'],
[/      } else if \(t < F.d1\) \{[\s\S]*?\n      }\n      if \(!animating/,`      } else {
        const still=window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const u=still?1:Math.max(0,Math.min(1,t/F.d1))
        const k=still?1:Math.min(1,Math.max(0,(t-F.d1)/F.d2))
        const ease=k*(2-k)
        const height=(p:Pt,z:number)=>Math.min(Math.max(0,Y(p)-16),z*v.s*.72,56)
        ctx.save();ctx.setLineDash([]);ctx.lineCap='round';ctx.lineJoin='round'
        ctx.beginPath()
        for(let j=0;j<=48;j++){
          const [p,z]=inFlight(r,u*j/48)
          bp=p;lift=height(p,z)
          if(j===0)ctx.moveTo(X(p),Y(p));else ctx.lineTo(X(p),Y(p)-lift)
        }
        ctx.strokeStyle='rgba(4,29,23,.65)';ctx.lineWidth=5;ctx.stroke()
        ctx.strokeStyle='#edff87';ctx.lineWidth=2.5;ctx.stroke()
        if(u===1){
          const dx=r.end[0]-r.land[0],dy=r.end[1]-r.land[1]
          bp=[r.land[0]+dx*ease,r.land[1]+dy*ease]
          lift=k<.38?Math.sin(Math.PI*k/.38)*Math.min(8,Math.hypot(dx,dy)*v.s*.55,r.apex*.35):0
          ctx.beginPath();ctx.arc(X(r.land),Y(r.land),7,0,2*Math.PI)
          ctx.strokeStyle='white';ctx.lineWidth=1.6;ctx.stroke()
          ctx.beginPath();ctx.moveTo(X(r.land),Y(r.land));ctx.lineTo(X(bp),Y(bp))
          ctx.strokeStyle='#ffbd54';ctx.lineWidth=3;ctx.stroke()
        }
        ctx.restore()
        animating=still?t<1.15:t<F.d1+F.d2+.24
      }
      if (!animating`],
['4.5 + lift / 40','F && !F.r.putt ? 6.5 : 4.5']
])
