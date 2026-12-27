import {useRef,useEffect} from 'react'
import {getGeos,type Geo,type Pt} from './engine/engine'
import {openTour} from '../tour.js'
export function Heritage({hole,tee,cup,geos,onDone}:{hole:number,tee:number,cup:Pt,geos?:Geo[],onDone:(ended:boolean)=>void}){
 const ref=useRef<HTMLDivElement>(null)
 const cb=useRef(onDone)
 cb.current=onDone
 useEffect(()=>{
  if(!ref.current)return
  const prev=document.activeElement
  const stop=openTour(ref.current,geos??getGeos(),hole,tee,(ended)=>cb.current(ended),cup)
  return ()=>{stop();if(prev instanceof HTMLElement)prev.focus()}
 },[hole,tee,cup])
 return <div ref={ref}/>
}

/** Asked after a flyover is skipped. Yes turns them off for this round only; Options has the switch for good. */
export function SkipAsk({yes,no}:{yes:()=>void,no:()=>void}){
 const first=useRef<HTMLButtonElement>(null)
 useEffect(()=>{first.current?.focus({preventScroll:true})},[])
 return <div className="fly-ask" role="dialog" aria-modal="true" aria-labelledby="fly-ask-t" onKeyDown={e=>{if(e.key==='Escape')no()}}><div>
  <b id="fly-ask-t">Skip flyovers for the rest of this round?</b>
  <p>You can still watch them from the menu.</p>
  <button ref={first} type="button" className="yes" onClick={yes}>Yes, skip them all</button>
  <button type="button" onClick={no}>No, keep showing them</button></div></div>
}
