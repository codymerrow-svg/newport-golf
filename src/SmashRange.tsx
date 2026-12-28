import React,{useEffect,useRef,useState} from "react";
import {carry,impact,prizes,radii,stages,yards} from "./smash";
import {landscape,paint,Play} from "./rangeArt";
import "./smash.css";

const recordKey="newport-range-best-v1";
function record(){
  try{return Number(localStorage.getItem(recordKey))||0}catch{return 0}
}
export default function SmashRange({close}:{close:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null), canvas=useRef<HTMLCanvasElement>(null);
  const meter=useRef<HTMLDivElement>(null), needle=useRef<HTMLSpanElement>(null);
  const [best,setBest]=useState(record);
  const [turn,setTurn]=useState({ball:0,total:0,streak:0,hits:0,report:"Choose a ring. Swing, then Strike in the white zone."});
  const [target,setTarget]=useState(1), [phase,setPhase]=useState<"ready"|"power"|"flight">("ready");
  const [bet,setBet]=useState(false);
  const p=useRef<Play>({ball:0,target:1,time:0,distance:60,shot:null,reduced:false}).current;
  const done=turn.ball===12;
  const stage=Math.min(2,Math.floor(turn.ball/4));
  const phaseStart=useRef(0);
  const state=useRef({bet,phase});
  const frame=useRef(0);
  useEffect(()=>{
    const el=dialog.current!;
    el.showModal();
    return ()=>el.close();
  },[]);
  useEffect(()=>{
    if(done)return;
    const cv=canvas.current!,ctx=cv.getContext("2d",{alpha:false})!;
    const bg=document.createElement("canvas"), base=bg.getContext("2d",{alpha:false})!;
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    let last=0;
    function resize(){
      const w=Math.min(840,Math.round(cv.clientWidth*Math.min(2,devicePixelRatio||1)));
      if(!w||bg.width===w && bg.height!==150)return;
      cv.width=bg.width=w;cv.height=bg.height=Math.round(w*1.125);
      base.setTransform(w/400,0,0,bg.height/450,0,0);landscape(base);
      render();
    }
    function render(){
      ctx.resetTransform();ctx.drawImage(bg,0,0);
      ctx.setTransform(cv.width/400,0,0,cv.height/450,0,0);
      paint(ctx,p);
    }
    function tick(now:number){
      if(document.hidden)return;
      if(last && now-last<1000/32){frame.current=requestAnimationFrame(tick);return}
      p.time+=last?Math.min(.08,(now-last)/1000):0;last=now;
      const mode=state.current.phase;
      if(mode==="power"){
        p.distance=carry(p.time-phaseStart.current);
        meter.current!.style.transform="scaleX("+((p.distance-60)/190)+")";
        needle.current!.textContent=Math.round(p.distance)+" yd";
      }
      render();
      if(mode==="flight" && p.shot!==null && p.time-p.shot>=1){
        const distance=p.distance,ball=p.ball,idx=p.target,shot=p.shot,risk=state.current.bet;
        const reduced=p.reduced;
        p.ball++;p.shot=null;
        state.current.phase="ready";setPhase("ready");setBet(false);
        setTurn(prev=>{
          const result=impact(idx,ball,shot,distance,prev.streak,risk,reduced);
          const total=Math.max(0,prev.total+result.points);
          const delta=total-prev.total;
          const report=(result.center?"Bullseye":result.hit?"On target":distance<yards[idx]-radii[idx]?"Short":distance>yards[idx]+radii[idx]?"Long":"Drifted off")+" · "+Math.round(distance)+" yd · "+(delta>0?"+":"")+delta;
          return {ball:ball+1,total,streak:result.next,hits:prev.hits+Number(result.hit),report};
        });
        if(p.ball>=12)return;
      }
      if(state.current.phase!=="ready" || (p.ball>=4 && !p.reduced))frame.current=requestAnimationFrame(tick);
      else last=0;
    }
    function wake(){
      cancelAnimationFrame(frame.current);last=0;p.reduced=motion.matches;
      if(!document.hidden)frame.current=requestAnimationFrame(tick);
    }
    const obs=new ResizeObserver(resize);obs.observe(cv);resize();wake();
    document.addEventListener("visibilitychange",wake);motion.addEventListener("change",wake);
    return ()=>{cancelAnimationFrame(frame.current);obs.disconnect();document.removeEventListener("visibilitychange",wake);motion.removeEventListener("change",wake)};
  },[done,phase,target,p]);
  useEffect(()=>{
    if(done && turn.total>best){setBest(turn.total);try{localStorage.setItem(recordKey,String(turn.total))}catch{}}
  },[best,done,turn.total]);
  const touched=useRef(-1e9); // act when the finger lands, not when it lifts
  function swing(){
    if(state.current.phase==="ready"){
      p.distance=60;phaseStart.current=p.time;state.current={phase:"power",bet};setPhase("power");
    }else if(state.current.phase==="power"){
      p.shot=p.time;state.current.phase="flight";setPhase("flight");
    }
  }
  function replay(){
    p.ball=0;p.time=0;p.shot=null;p.target=1;p.distance=60;
    setTurn({ball:0,total:0,streak:0,hits:0,report:"Choose a ring. Swing, then Strike in the white zone."});setTarget(1);setBet(false);
  }
  return <dialog ref={dialog} className="smash" aria-label="Sugar River Smash" onCancel={e=>{e.preventDefault();close()}}>
    <div className="smash-wrap">
      <header><div><small>NEWPORT   /   RANGE ARCADE</small><h2>Sugar River Smash</h2></div>
        <button onClick={close} aria-label="Exit range">✕</button></header>
      <div className="smash-stats"><b>{turn.total.toLocaleString()} pts</b><span>×{Math.max(1,turn.streak)}</span><span>{done?"FINAL":"BALL "+(turn.ball+1)+" / 12"}</span></div>
      {done?<div className="smash-end">
        <small>{turn.report}</small><h2>{turn.hits} / 12 on target</h2>
        <p>Personal best · {Math.max(best,turn.total).toLocaleString()} pts</p>
        <button className="smash-hit" onClick={replay}>Play again</button>
        <button onClick={close}>Back to Bonus modes</button>
      </div>:<>
        <div className="smash-scene"><canvas ref={canvas} aria-label="Driving range with three scoring rings"/>
          {turn.ball>0 && <output key={turn.ball} className="smash-pop">{turn.report}</output>}
          <strong>{stage+1} / 3 · {stages[stage]}</strong>
        </div>
        <div className="smash-controls">
          <div className="smash-note" aria-live="polite">{turn.report}</div>
          <div className="smash-choices">{yards.map((y,i)=><button key={y} disabled={phase!=="ready"} aria-pressed={target===i} onClick={()=>{p.target=i;setTarget(i)}}>{y} yd <small>{prizes[i]} pts</small></button>)}</div>
          {stage===2?<button className="smash-risk" disabled={phase!=="ready"} aria-pressed={bet} onClick={()=>setBet(!bet)}>{bet?"✓ ":""}Double points · Miss costs 400</button>:
          <p>{stage===0?"Center hits score double. Chain hits for up to 5×.":"Watch the drift. Strike as the target turns."}</p>}
          <div className="smash-meter"><div ref={meter} style={{transform:phase==="ready"?"scaleX(0)":undefined}}/>
            <i style={{left:100*(yards[target]-60-radii[target])/190+"%",width:200*radii[target]/190+"%"}}/>
          </div>
          <button className="smash-hit" disabled={phase==="flight"} onPointerDown={(e)=>{if(e.button)return;touched.current=e.timeStamp;swing()}} onClick={()=>{if(performance.now()-touched.current>1500)swing()}}>
            {phase==="ready"?"Swing":phase==="power"?"Strike":"In flight"} <span ref={needle} hidden={phase!=="power"}/>
          </button>
        </div>
      </>}
    </div>
  </dialog>
}
