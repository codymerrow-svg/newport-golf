import {Renderer,Geometry,Mesh,Program,Texture} from './ogl.js'
const vertex=`
attribute vec3 position;
attribute vec3 color;
uniform vec4 view;
uniform vec4 camera;
uniform vec4 field;
varying vec3 tint;
varying vec2 uv;
void main(){
 float a=camera.x, k=camera.y, h=sqrt(1.-k*k);
 float x=position.x, y=position.y-field.z,z=position.z;
 float side=x*cos(a)+y*sin(a), front=y*cos(a)-x*sin(a);
 vec2 p=(vec2(side,front*k+z*h)-camera.zw)*view.xy;
 gl_Position=vec4(p,(front*h-z*k)/1024.,1.);
 tint=color;
 uv=vec2((x+225.)/450.,(position.y-field.x)/field.y);
}`
const fragment=`
precision mediump float;
uniform sampler2D grass;
varying vec3 tint;
varying vec2 uv;
void main(){
 vec3 base=tint.r<0.?texture2D(grass,uv).rgb*(-tint.r):tint;
 gl_FragColor=vec4(base,1.);
}`
function surface({layer,low,L,trees}){
 const cv=document.createElement('canvas')
 cv.width=1024;cv.height=1024
 const c=cv.getContext('2d')
 c.setTransform(1024/450,0,0,-1024/L,512,1024*(1+low/L))
 c.fillStyle='#9aab57';c.fillRect(-225,low,450,L)
 for(const [k,rings] of layer){
  c.beginPath()
  for(const r of rings){r.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(k!=='river')c.closePath()}
  if(k==='river'){c.strokeStyle='#28797e';c.lineWidth=8;c.lineJoin='round';c.stroke();continue}
  c.fillStyle=({d:'#779749',f:'#609641',w:'#267981',t:'#94bd56',g:'#b1d467',b:'#ffdfa0'})[k]
  c.fill('evenodd');c.strokeStyle=k==='b'?'#936736':'#26493266';c.lineWidth=.8;c.stroke()
  if(k==='f'){
   c.save();c.clip('evenodd');c.rotate(-.24);c.fillStyle='#d6ff9936'
   for(let y=-250;y<850;y+=13)c.fillRect(-400,y,800,6.5)
   c.restore()
  }
 }
 c.fillStyle='rgba(18,41,28,.32)'
 for(const [[x,y],r] of trees){c.beginPath();c.ellipse(x+r*.33,y-r*.18,r*.58,r*.22,-.43,0,6.29);c.fill()}
 return cv
}
function buffers(d){
 const {point,center,width,low,L,trees,pin,box,tee}=d
 const pos=[],col=[]
 const tri=(a,b,c,t)=>{pos.push(...a,...b,...c);col.push(...t,...t,...t)}
 const quad=(a,b,c,e,t)=>{tri(a,b,c,t);tri(a,c,e,t)}
 const shade=(rgb,f)=>rgb.map(x=>x*f)
 const ny=Math.ceil(L/3),nx=48
 let last
 for(let j=0;j<=ny;j++){
  const y=low+L*.5*(1-Math.cos(j*Math.PI/ny))
  const row=Array.from({length:nx+1},(_,i)=>point([center(y)+(2*i/nx-1)*width(y),y]))
  if(last){
   for(let i=0;i<nx;i++){
    const a=last[i],b=last[i+1],c=row[i],e=row[i+1]
    const slope=(b[2]-a[2])/Math.max(1,b[0]-a[0])
    quad(a,b,e,c,[-Math.max(.76,Math.min(1.23,1+.95*slope)),0,0])
   }
   for(const i of [0,nx]){
    const a=last[i],b=row[i]
    const drop=(p,t)=>[p[0],p[1],p[2]-t]
    for(const [z,h,rgb] of [[0,1.5,[.27,.29,.11]],[1.5,5,[.56,.38,.22]],[5,7,[.35,.23,.14]],[7,12,[.45,.29,.17]]])
      quad(drop(a,z),drop(b,z),drop(b,h),drop(a,h),shade(rgb,.91+.12*Math.sin(y*.15)))
   }
  }
  last=row
 }
 function cone([x,y,z],r,h,color,n=7){
  const v=i=>[x+r*Math.cos(i*6.283185/n),y+r*Math.sin(i*6.283185/n),z]
  for(let i=0;i<n;i++)tri(v(i),v(i+1),[x,y,z+h],shade(color,.86-.33*Math.cos((i+.5)*6.283185/n)))
 }
 for(const [[x,y,z],r,v] of trees){
  const rgb=v>.94?[.84,.42,.12]:v>.81?[.47,.56,.16]:v>.37?[.19,.42,.21]:[.09,.29,.19]
  cone([x,y,z-.8],r*.33,r*.8,rgb)
  cone([x,y,z+r*.31],r*.26,r*.76,shade(rgb,1.16))
 }
 const [x,y,z]=pin,flag=L*.05
 quad([x-.55,y,z],[x+.55,y,z],[x+.55,y,z+flag],[x-.55,y,z+flag],[1,.98,.86])
 tri([x,y,z+flag],[x+flag*.6,y,z+flag*.86],[x,y,z+flag*.72],[1,.19,.08])
 for(const f of [-1,1])cone([box[0]+f*4,box[1],box[2]-.25],2,3,[[.15,.42,1],[1,1,1],[1,.73,.15]][tee])
 return {position:{size:3,data:new Float32Array(pos)},color:{size:3,data:new Float32Array(col)}}
}
export function createGL(canvas){
 const renderer=new Renderer({canvas,alpha:true,antialias:true,dpr:1,preserveDrawingBuffer:true})
 const gl=renderer.gl
 if(!gl)throw Error('No WebGL')
 const uniforms={grass:{value:null},camera:{value:[]},view:{value:[]},field:{value:[]}}
 const program=new Program(gl,{vertex,fragment,uniforms,cullFace:null})
 if(!gl.getProgramParameter(program.program,gl.LINK_STATUS))throw Error('Shader link failed')
 let current,mesh
 function clear(){
   if(mesh){mesh.geometry.remove();gl.deleteTexture(uniforms.grass.value.texture);mesh=null}
 }
 function draw(d,w,h,t,cap=2){
  if(gl.isContextLost())throw Error('Lost context')
  if(current!==d){
   clear()
   uniforms.grass.value=new Texture(gl,{image:surface(d),flipY:true})
   mesh=new Mesh(gl,{geometry:new Geometry(gl,buffers(d)),program,frustumCulled:false})
   current=d
  }
  const ratio=Math.min(cap,devicePixelRatio||1)
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
    renderer.setSize(Math.round(w*ratio),Math.round(h*ratio));canvas.style.width='100%';canvas.style.height='100%'
  }
  const {angle:a,tilt:k,p,zoom,blend}=d.track(t)
  const co=Math.cos(a),si=Math.sin(a),up=Math.sqrt(1-k*k)
  const proj=([x,y,z])=>[x*co+(y-d.mid)*si,((y-d.mid)*co-x*si)*k+z*up]
  const pts=d.outline.map(proj),xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1])
  const l=Math.min(...xs),r=Math.max(...xs),b=Math.min(...ys),top=Math.max(...ys)
  const fit=Math.min((w-32)/(r-l),(h-58)/(top-b))*zoom
  const [u,v]=proj(p)
  uniforms.camera.value=[a,k,(l+r)*.5*(1-blend)+u*blend,(b+top)*.5*(1-blend)+v*blend]
  uniforms.view.value=[fit*2/w,fit*2/h,0,0]
  uniforms.field.value=[d.low,d.L,d.mid,0]
  renderer.render({scene:mesh,frustumCull:false})
 }
 return {draw,dispose(){clear();program.remove();gl.getExtension('WEBGL_lose_context')?.loseContext()}}
}
