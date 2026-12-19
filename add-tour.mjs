import fs from 'node:fs'
const f='src/App.tsx'
let s=fs.readFileSync(f,'utf8').replaceAll('\r','')
if(s.includes('Heritage'))throw Error('Already installed or source changed')
function change(a,b){if(s.split(a).length!==2)throw Error('Review manually: '+a);s=s.replace(a,b)}
change('const [setupOpen, setSetupOpen]',`const [intro,setIntro]=useState(false)
  const [autoIntro,setAutoIntro]=useState(()=>{try{return localStorage.getItem('newport-heritage-auto')!=='off'}catch{return true}})
  const visited=useRef(new Set<number>())
  const [setupOpen, setSetupOpen]`)
change('<div className="app">',`<div className="app">
      {intro && !flight && <Heritage hole={holeIdx} tee={teeIdx} cup={h.cup} onDone={()=>setIntro(false)}/>} `)
change('  return (\n    <div className="app">',`  useEffect(()=>{
    if(setupOpen || flight || ball.strokes || visited.current.has(holeIdx))return
    visited.current.add(holeIdx)
    if(autoIntro && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)setIntro(true)
  },[holeIdx,setupOpen,autoIntro,flight,ball.strokes])
  return (
    <div className="app">`)
change('<h3>Hole</h3>',`<button disabled={!!flight} onClick={()=>{setSheet(null);setIntro(true)}}>Heritage flyover</button>
          <label className="toggle"><input type="checkbox" checked={autoIntro} onChange={e=>{setAutoIntro(e.target.checked);try{localStorage.setItem('newport-heritage-auto',e.target.checked?'on':'off')}catch{}}}/> Automatic flyovers</label>
          <h3>Hole</h3>`)
fs.writeFileSync(f,"import {Heritage} from './Heritage'\\n".replace('\\n','\n')+s)

