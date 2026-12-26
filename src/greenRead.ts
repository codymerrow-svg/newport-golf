import { contours } from 'd3-contour'
import { greenZ, greenGrad, inPoly, type Geo, type Pt } from './engine/engine'

type Read = { lines: Pt[][], arrows: [Pt,number,number][] }
const cache = new WeakMap<Geo,Read>()
export function readGreen(g:Geo):Read {
  const saved=cache.get(g)
  if(saved) return saved
  const [left,bottom,right,top]=g.green.bb
  const x0=left-2,y0=bottom-2, step=Math.max(.5,(right-left+4)/90,(top-bottom+4)/90)
  const nx=Math.ceil((right-x0+2)/step),ny=Math.ceil((top-y0+2)/step)
  const values=Array.from({length:nx*ny},(_,i)=>greenZ(g,[x0+(i%nx+.5)*step,y0+(Math.floor(i/nx)+.5)*step]))
  const lines:Pt[][]=[],arrows:Read['arrows']=[]
  if(values.every(Number.isFinite)){
    const lo=Math.min(...values),hi=Math.max(...values)
    const interval=Math.max(.25,(hi-lo)/16) // model feet
    const levels:number[]=[]
    for(let z=Math.ceil(lo/interval)*interval;z<hi;z+=interval) levels.push(z)
    for(const band of contours().size([nx,ny]).thresholds(levels)(values)){
      for(const poly of band.coordinates) for(const ring of poly)
        lines.push(ring.map(([x,y]:number[]):Pt=>[x0+x*step,y0+y*step]))
    }
    for(let x=left+2;x<right;x+=5) for(let y=bottom+2;y<top;y+=5){
      const p:Pt=[x,y]
      if(!inPoly(p,g.green))continue
      const [a,b]=greenGrad(g,p), grade=Math.hypot(a,b)
      if(grade>.003) arrows.push([p,Math.atan2(-b,-a),grade])
    }
  }
  const result={lines,arrows}; cache.set(g,result); return result
}
export function drawRead(c:CanvasRenderingContext2D,g:Geo,X:(p:Pt)=>number,Y:(p:Pt)=>number){
  const {lines,arrows}=readGreen(g)
  c.save()
  const trace=(ring:Pt[])=>ring.forEach((p,i)=>i?c.lineTo(X(p),Y(p)):c.moveTo(X(p),Y(p)))
  c.beginPath(); g.green.rings.forEach(trace); c.clip('evenodd')
  c.setLineDash([]); c.lineWidth=1; c.strokeStyle='rgba(255,255,245,.44)'
  c.beginPath();lines.forEach(trace);c.stroke()
  c.strokeStyle='rgba(12,56,39,.65)';c.lineWidth=1.35
  for(const [p,angle,grade] of arrows){
    const l=2+Math.min(5,grade*115)
    const q:Pt=[p[0]+Math.cos(angle),p[1]+Math.sin(angle)]
    c.save();c.translate(X(p),Y(p));c.rotate(Math.atan2(Y(q)-Y(p),X(q)-X(p)))
    c.beginPath();c.moveTo(-l,0);c.lineTo(l,0);c.moveTo(l-3,-2.4);c.lineTo(l,0);c.lineTo(l-3,2.4);c.stroke();c.restore()
  }
  c.restore()
}


