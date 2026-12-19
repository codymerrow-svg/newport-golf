import {useRef,useEffect} from 'react'
import {getGeos,type Pt} from './engine/engine'
import {openTour} from '../tour.js'
export function Heritage({hole,tee,cup,onDone}:{hole:number,tee:number,cup:Pt,onDone:()=>void}){
 const ref=useRef<HTMLDivElement>(null)
 const cb=useRef(onDone)
 cb.current=onDone
 useEffect(()=>{
  if(!ref.current)return
  const prev=document.activeElement
  const stop=openTour(ref.current,getGeos(),hole,tee,()=>cb.current(),cup)
  return ()=>{stop();if(prev instanceof HTMLElement)prev.focus()}
 },[hole,tee,cup])
 return <div ref={ref}/>
}
