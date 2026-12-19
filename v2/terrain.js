import {path} from './camera.js'
import {elevHole,treeAt,teePos,teeSpot,mulberry} from '../src/engine/engine.ts'
export function model(g,tee,cup){
 const h=g.hole, start=teeSpot(g,tee), end=cup||h.gc, rnd=mulberry(h.n*701)
 const route=[start,...g.line.slice(1,-1).filter(p=>p[1]>start[1]),end]
 const low=start[1]-32,high=end[1]+39,mid=(low+high)/2,L=high-low
 const center=y=>{
  const i=Math.max(1,route.findIndex(p=>p[1]>=y))
  if(y>end[1])return end[0]
  const a=route[i-1],b=route[i]
  return a[0]+(b[0]-a[0])*Math.max(0,Math.min(1,(y-a[1])/(b[1]-a[1])))
 }
 const radius=Math.min(85,Math.max(48,L*.194))
 const width=y=>radius*(1+.047*Math.sin(y*.068)+.04*Math.cos(y*.125))*Math.sqrt(Math.max(0,1-Math.pow((y-mid)*2/L,6)))
 const z0=elevHole(g,start)
 const point=([x,y])=>[x,y,(elevHole(g,[x,y])-z0)/3]
 const outline=[],trees=[],stripes=[],grain=[]
 for(let j=0;j<180;j++){
  const a=j*Math.PI/90,y=mid+L*.5*Math.sin(a)
  outline.push(point([center(y)+Math.sign(Math.cos(a))*width(y),y]))
 }
 for(let y=low;y<high;y+=11){
  const s=[]
  for(let j=-110;j<=110;j+=11)s.push(point([center(y)+j,y]))
  for(let j=110;j>=-110;j-=11)s.push(point([center(y)+j,y+5.5]))
  stripes.push(s)
 }
 for(let y=high;y>low;y-=5)for(let x=center(y)-width(y)+2;x<center(y)+width(y)-2;x+=5){
  const p=[x+4*rnd(),y-4*rnd()]
  if(Math.abs(p[0]-center(p[1]))>width(p[1])-1)continue
  if(treeAt(g,p)&&Math.hypot(p[0]-start[0],p[1]-start[1])>6)trees.push([point(p),6+rnd()*8,rnd()])
  else if(rnd()<.32)grain.push(point(p))
 }
 const layer=[]
 for(const k of ['d','f','t','river','w','g','b']){
 const rings=k==='river'?g.rivers.map(r=>[r]):g.polys.filter(q=>q.k===k&&q.bb[3]>=low&&q.bb[1]<=high&&q.bb[2]>=-200&&q.bb[0]<=200).map(q=>q.rings)
 for(const group of rings)layer.push([k,group.map(r=>r.map(point))])
 }
 const pin=point(end),box=point(start),way=route.map(point)
 const delta=Math.round(pin[2]*3)
 const sprites=Array.from({length:8},(_,i)=>{
 const c=document.createElement('canvas');c.width=52;c.height=76
 const x=c.getContext('2d'),color=['#173e31','#24533c','#36613a','#365836','#45632d','#527238','#945528','#b87730'][i]
 x.fillStyle='#392e21';x.fillRect(24,44,4,30)
 for(let k=0;k<4;k++){
 const a=64-k*10,b=23-k*4
 x.fillStyle=color;x.beginPath();x.moveTo(26,a-31);x.lineTo(26+b,a-3);x.lineTo(26,a+2);x.lineTo(26-b,a);x.fill()
 x.fillStyle='rgba(255,236,140,.33)';x.beginPath();x.moveTo(26,a-31);x.lineTo(21,a-5);x.lineTo(26-b,a);x.fill()
 x.fillStyle='rgba(4,28,21,.32)';x.beginPath();x.moveTo(26,a-31);x.lineTo(26+b,a-3);x.lineTo(28,a);x.fill()
 }
 return c})
 const track=path(way,h.n,L)
 function draw(c,W,H,t,flat){
 const state=track(t),a=flat?0:state.angle,co=Math.cos(a),si=Math.sin(a),tilt=flat?1:state.tilt
 const proj=([x,y,z])=>[x*co+(y-mid)*si, (x*si-(y-mid)*co)*tilt-(flat?0:z*.93)]
 const bounds=outline.map(proj),xs=bounds.map(p=>p[0]),ys=bounds.map(p=>p[1])
 const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys)
 const fit=Math.min((W-34)/(right-left),(H-52)/(bottom-top))
 const scale=fit*(flat?1:state.zoom),follow=proj(state.p),blend=flat?0:state.blend
 const ox=W/2-scale*((left+right)/2*(1-blend)+follow[0]*blend)
 const oy=H*.49-scale*((top+bottom)/2*(1-blend)+follow[1]*blend)
 const P=p=>{const [x,y]=proj(p);return [x*scale+ox,y*scale+oy]}
 c.clearRect(0,0,W,H)
 const line=(r,dy=0)=>{for(let i=0;i<r.length;i++){const [x,y]=P(r[i]);if(!i)c.moveTo(x,y+dy);else c.lineTo(x,y+dy)}}
 function base(d,col){c.beginPath();line(outline,d);c.closePath();c.fillStyle=col;c.fill()}
 c.save()
 if(!flat){
 c.shadowColor='#00130f';c.shadowBlur=19;c.shadowOffsetY=9;base(17,'#352419');c.shadowBlur=0;c.shadowOffsetY=0
 for(const j of [16,12,10,5,3])base(j,j>12?'#493523':j>10?'#956239':j>5?'#62422a':j>3?'#926d43':'#444125')
 }
 base(0,flat?'#d8d3a4':'#a1ac55');c.clip()
 const fills=flat?{d:'#b0be87',f:'#8eae6e',t:'#719459',w:'#82b3ba',g:'#bad47f',b:'#fff4d5'}:{d:'#6f984a',f:'#70a247',t:'#82b557',w:'#28777a',g:'#add460',b:'#ffe2a3'}
 for(const [k,groups] of layer){
 c.beginPath();for(const r of groups){line(r);if(k!=='river')c.closePath()}
 if(k==='river'){c.strokeStyle=fills.w;c.lineWidth=scale*8;c.lineJoin='round';c.stroke();continue}
 c.fillStyle=fills[k];c.fill('evenodd');c.strokeStyle=k==='b'?'#905e35':'#34583766';c.lineWidth=.9;c.stroke()
 if(k==='f'){c.save();c.clip('evenodd');c.beginPath();for(const r of stripes){line(r);c.closePath()}c.fillStyle='#faffbb24';c.fill();c.restore()}
 }
 c.fillStyle='#fff3ad44';for(const p of grain){const [x,y]=P(p);c.fillRect(x,y,1.2,1)}
 c.fillStyle='#102c2244';c.beginPath()
 for(const [p,r] of trees){const [x,y]=P(p);c.moveTo(x,y);c.ellipse(x+scale*r*.28,y,scale*r*.58,scale*r*.23,-.33,0,6.29)}
 c.fill()
 for(const [p,r,v] of trees){const [x,y]=P(p),s=scale*r*(flat?.67:1);if(y<0||y>H+s||x<-s||x>W+s)continue
 c.drawImage(sprites[Math.floor(v*7.28)],x-s*.37,y-s*.94,s*.74,s)}
 c.restore()
 c.beginPath();line(outline);c.closePath();c.strokeStyle=flat?'#575630':'#eed88888';c.lineWidth=1;c.stroke()
 if(flat){
 c.save();c.lineJoin='round';c.lineCap='round'
 for(const [color,width] of [['#143e34',4],['#fffbe0',2]]){
 c.beginPath();line(way);c.strokeStyle=color;c.lineWidth=width;c.setLineDash(width===4?[]:[3,5]);c.stroke()}
 if(h.n===8){c.beginPath();line([box,pin]);c.strokeStyle='#e99622';c.lineWidth=2.5;c.stroke()}
 c.restore()}
 const [x,y]=P(pin)
 c.strokeStyle='#173627';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-23);c.stroke()
 c.fillStyle='#ce4224';c.beginPath();c.moveTo(x,y-24);c.lineTo(x+16,y-19);c.lineTo(x,y-14);c.fill()
 const [tx,ty]=P(box)
 c.fillStyle=['#4573d7','#fff9e6','#edb634'][tee];c.strokeStyle='#153229';c.lineWidth=1.6
 for(const f of [-1,1]){c.beginPath();c.arc(tx+f*8,ty,4,0,6.3);c.fill();c.stroke()}
 }
 return {draw,delta,track,layer,low,L,trees,point,center,width,pin,box,tee,outline,mid}
}
