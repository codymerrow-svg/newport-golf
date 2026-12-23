import {useRef,useEffect} from 'react'
import {getGeos,type Geo,type Pt} from './engine/engine'
import {openTour} from '../tour.js'
export function Heritage({hole,tee,cup,geos,onDone}:{hole:number,tee:number,cup:Pt,geos?:Geo[],onDone:()=>void}){
 const ref=useRef<HTMLDivElement>(null)
 const cb=useRef(onDone)
 cb.current=onDone
 useEffect(()=>{
  if(!ref.current)return
  const prev=document.activeElement
  const stop=openTour(ref.current,geos??getGeos(),hole,tee,()=>cb.current(),cup)
  return ()=>{stop();if(prev instanceof HTMLElement)prev.focus()}
 },[hole,tee,cup])
 return <div ref={ref}/>
}
