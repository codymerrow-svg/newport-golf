import {tourQuality} from './quality.js'
import {createGL} from './relief.js'
import {model} from './terrain.js'
import {medal} from '../medals.js'
import {holes} from '../heritage.js'
export function openTour(host,geos,index=0,tee=1,onDone=null,cup=null){
 const s=host.shadowRoot||host.attachShadow({mode:'open'})
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 s.innerHTML=`<style>
 *{box-sizing:border-box}button,select{font:inherit;color:inherit;background:none;cursor:pointer;border:1px solid #ffedb233;border-radius:24px;min-height:44px;min-width:44px;padding:0 14px;touch-action:manipulation}button:active{transform:scale(.97)}option{background:#143932}
 main{position:fixed;inset:0;z-index:2147483600;background:radial-gradient(ellipse at 50% 40%,#28564a,#092d28 53%,#061c1b);color:#fff6dd;font:14px system-ui;overflow:auto}
 article{height:100%;min-height:485px;max-width:600px;margin:auto;padding:calc(10px + env(safe-area-inset-top)) 16px calc(7px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;text-align:center}
 header,nav,.row{display:flex;align-items:center;justify-content:space-between;gap:6px}
 #skip{min-width:44px;min-height:44px}
 header{text-align:left}strong{font:18px Georgia;letter-spacing:1px}small{display:block;font-size:10px;letter-spacing:2px;color:#e9c182;font-weight:600}h1{margin:4px 0;font:clamp(25px,7vw,37px)/1.08 Georgia}
 section{flex:1;position:relative;min-height:130px}canvas{position:absolute;inset:0;width:100%;height:100%}
 .coin{position:absolute;bottom:0;left:0;filter:drop-shadow(0 5px 5px #001b17ab);width:clamp(62px,20vw,100px);padding:0;border:0;transition:transform .65s,opacity .4s;z-index:2}
 svg{width:100%;display:block}.hero{left:50%;bottom:50%;transform:translate(-50%,50%) scale(2.2);pointer-events:none}
 .bar{height:2px;background:#ffffff25}.bar div{height:100%;background:#e2bb73;transform-origin:left}
 p{font:16px/1.28 Georgia;width:100%;margin:0 auto;max-width:420px;min-height:42px;display:grid;align-items:center}
 nav{justify-content:center}nav button{padding:0 14px}.primary{background:#f1d397;color:#0f3129;font-weight:700}
 .row select:first-of-type{flex:1;min-width:0}select{padding:0 8px;max-width:100%}
 footer{font-size:10px;opacity:.75}main.flat{background:radial-gradient(#fbf6e4,#e8dbc0);color:#1d382d}.flat small{color:#755025}.flat button,.flat select{border-color:#463a2666}.flat option{background:#fff}.flat .primary{background:#143e33;color:#fff3ce}
 .flat .coin{filter:drop-shadow(0 4px 5px #49391c66)}
 .badge{position:absolute;right:0;bottom:4px;font-size:11px;letter-spacing:1px}
 @media(max-height:650px){article{gap:4px;padding-top:5px}p{font-size:14px;min-height:34px}header strong{font-size:15px}h1{font-size:24px}.coin{width:54px}header small{font-size:8px}}
 @media(prefers-reduced-motion:reduce){.coin{transition:none}}
 </style>
 <main role="dialog" aria-label="Heritage Eighteen"><article>
 <header><div><strong>Newport Golf Club</strong><small>HERITAGE · <span id="kind">MOTION</span></small></div><button id="skip">Skip ›</button></header>
 <div><h1></h1><small id="info"></small></div>
 <section><canvas></canvas><span class="coin" aria-hidden="true"></span><span class="badge"></span></section>
 <div class="bar"><div></div></div><p></p><p id="mini" style="margin:0;font:italic 13px/1.35 Georgia,serif;color:#e9c182;opacity:.95"></p>
 <nav><button id="play">↻ Replay flyover</button></nav>
 <div class="row">${onDone?'<button class="primary" style="width:100%" id="exit">Back to play</button>':'<button id="prev" aria-label="Previous hole">‹</button><select id="hole" aria-label="Choose hole"></select><select id="tee" aria-label="Choose tee"><option>Blue</option><option>White</option><option>Gold</option></select><button id="next" aria-label="Next hole">›</button>'}</div>
 <footer>Map © OpenStreetMap contributors · USGS 3DEP · Illustrated terrain</footer>
 </article></main>`
 const $=q=>s.querySelector(q),cv=$('canvas'),ctx=cv.getContext('2d')
 let gpu=null, sample, cap=2
 const surface=document.createElement('canvas')
 surface.style.pointerEvents='none'
 cv.after(surface)
 try{gpu=createGL(surface);$('#kind').textContent='OGL 3D'}catch{surface.hidden=true;$('#kind').textContent='2D fallback'}
 let mode='tour',m,frame=0,t=1,closed=false,started=0
 function stop(){cancelAnimationFrame(frame)}
 function close(){if(closed)return;closed=true;stop();gpu?.dispose();obs.disconnect();document.removeEventListener('keydown',keys);s.replaceChildren()}
 function done(ended){close();onDone?.(ended===true)}
 function keys(e){if(e.key==='Escape'){e.preventDefault();skip()}}
 function paint(){
 const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,devicePixelRatio||1)
 if(!w||!h||closed)return
 if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0)
 surface.hidden=!gpu||mode==='map'
 cv.hidden=false
 if(gpu && mode!=='map'){
  try{gpu.draw(m,w,h,t,cap);ctx.clearRect(0,0,w,h);surface.style.opacity=mode==='story'?'.16':t<.09?'.34':'1'}
  catch{try{gpu.dispose()}catch{} gpu=null;surface.hidden=true;$('#kind').textContent='2D fallback'}
 }
 if(!gpu||mode==='map')m.draw(ctx,w,h,t,mode==='map')
 $('.bar div').style.transform='scaleX('+t+')'
 $('.coin').classList.toggle('hero',t<.09||mode==='story')
 cv.style.opacity=mode==='story'?'.16':t<.09?'.34':'1'
 }
 function tick(now){
 if(closed)return
 if(gpu)cap=sample(now,document.hidden)
 t=Math.max(0,Math.min(1,(now-started)/8000)) // flyover length: 8 s (was 5 s)
 paint()
 if(t<1)frame=requestAnimationFrame(tick)
 else if(onDone)done(true)
 else $('#skip').style.visibility='hidden'
 }
 function show(next='tour',animate=false){
 stop();mode=next;sample=tourQuality();cap=2
 const h=holes[index],g=geos[index],flat=mode==='map'
 $('main').classList.toggle('flat',flat)
 $('h1').textContent=h.name
 $('#info').textContent='HOLE '+String(index+1).padStart(2,'0')+'  ·  PAR '+g.hole.par+'  ·  '+g.hole.yd[tee]+' YD  ·  '+['BLUE','WHITE','GOLD'][tee]
 $('.badge').textContent=(m.delta>0?'+':'')+m.delta+' FT  ·  EST.'
 $('#mini').textContent=h.story
 $('p').textContent=mode==='story'?h.story:flat&&index===7?'White follows the fairway. Gold shows the direct carry.':h.read
 t=animate&&!reduce.matches?0:1
 $('#skip').style.visibility=onDone||!t?'visible':'hidden'
 paint();started=performance.now()
 if(!t)frame=requestAnimationFrame(tick)
 }
 function load(){
 m=model(geos[index],tee,cup)
 $('.coin').innerHTML=medal(index+1)
 if(!onDone){$('#hole').selectedIndex=index;$('#tee').selectedIndex=tee}
 show('tour',true)
 }
 function skip(){onDone?done():show()}
 if(!onDone){
 holes.forEach((h,i)=>$('#hole').add(new Option((i+1)+' · '+h.name,i)))
 $('#hole').onchange=e=>{index=e.target.selectedIndex;load()}
 $('#tee').onchange=e=>{tee=e.target.selectedIndex;load()}
 $('#prev').onclick=()=>{index=(index+17)%18;load()}
 $('#next').onclick=()=>{index=(index+1)%18;load()}
 }else {
  $('#exit').onclick=done
  const scene=$('section')
  scene.addEventListener('click',e=>{if(e.target===scene||e.target===cv)skip()})
 }
 $('#skip').onclick=skip
 $('#play').onclick=()=>show('tour',true)
 document.addEventListener('keydown',keys)
 const obs=new ResizeObserver(paint)
 load();obs.observe(cv)
 return close
}
