import { scoring } from "./RoundForm";
import { useEffect, useState } from "react";
import type { ScorecardModel } from "./scorecard";

function draw(m: ScorecardModel, tee: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = m.holes.length > 9 ? 1250 : 1020;
  const context = canvas.getContext("2d");
  if (!context) throw Error("No canvas"); const c=context;
  const mint = "#85f4b6", white = "#f6f9ef", muted = "#b6d2c9";
  const bg = c.createLinearGradient(0,0,850,960);
  bg.addColorStop(0,"#144f42");
  bg.addColorStop(1,"#061f21");
  c.fillStyle = bg;
  c.fillRect(0,0,1080,canvas.height);
  c.strokeStyle = "#ffffff12";
  c.lineWidth = 2;
  for(let i=0;i<24;i++){
    c.beginPath();
    c.ellipse(950,0,120+i*21,70+i*13,-0.62,0,Math.PI*2);
    c.stroke();
  }
  function label(s:string|number,x:number,y:number,size:number,color=white,align:CanvasTextAlign="left",width=960){
    c.fillStyle=color;
    c.textAlign=align;
    c.font="bold "+size+"px Arial, sans-serif";
    c.fillText(String(s),x,y,width);
  }
  c.fillStyle=mint;
  c.fillRect(60,48,5,52);
  c.beginPath(); c.moveTo(65,48); c.lineTo(108,62); c.lineTo(65,75); c.fill();
  label("NEWPORT GOLF CLUB",127,88,39);
  label("SIMULATOR",1020,85,25,mint,"right");
  label(m.total,52,316,212,white,"left",420);
  label(m.toPar===0?"EVEN":(m.toPar>0?"+":"")+m.toPar,1020,235,86,mint,"right");
  label(m.complete?"FINAL  /  "+m.played+" HOLES":"THRU "+m.played+" OF "+m.holes.length,1020,301,32,muted,"right");
  label(m.label.toUpperCase()+"    /    "+tee.toUpperCase(),60,382,34);
  let top=424;
  for(let start=0;start<m.holes.length;start+=9){
    const row=m.holes.slice(start,start+9);
    c.fillStyle="#00151777"; c.fillRect(54,top,972,208);
    const col=(x:number,a:string|number,b:string|number,d:string|number)=>{
      label(a,x,top+48,26,muted,"center",95);
      label(b,x,top+105,30,muted,"center",95);
      label(d,x,top+178,34,white,"center",98);
    };
    col(120,"HOLE","PAR","SCR");
    row.forEach((h,i)=>{
      const x=194+(i+.5)*710/row.length;
      col(x,h.n,h.par,h.score??"-");
      if(h.toPar){
        c.strokeStyle=h.toPar<0?mint:"#ffb88a"; c.lineWidth=3;
        c.beginPath();
        if(h.toPar<0)c.arc(x,top+166,30,0,Math.PI*2);
        else c.rect(x-28,top+138,56,56);
        c.stroke();
      }
    });
    const played=row.filter(h=>h.score!==null);
    col(964,m.holes.length>9?(start?"IN":"OUT"):"TOT",row.reduce((s,h)=>s+h.par,0),played.length?played.reduce((s,h)=>s+(h.score??0),0):"-");
    top+=230;
  }
  const stat=(v:ScorecardModel["fir"])=>v.known?v.made+"/"+v.known:"-";
  ["FAIRWAYS","GREENS","PUTTS"].forEach((k,i)=>{
    label(k,210+i*330,top+49,25,muted,"center");
    label([stat(m.fir),stat(m.gir),m.putts??"-"][i],210+i*330,top+110,46,white,"center");
  });
  const form = scoring(m);
  ["EAGLE OR BETTER","BIRDIE","PAR","BOGEY","DOUBLE OR WORSE"].forEach((name,i)=>{
    const x=150+i*195;
    label(name,x,top+168,21,muted,"center",180);
    label(form.counts[i],x,top+213,36,white,"center");
  });
  label(form.title.toUpperCase()+"   /   "+form.result,540,top+279,32,mint,"center");
  top+=170;
  label("codymerrow-svg.github.io/newport-golf",540,top+166,24,mint,"center");
  return canvas;
}

export function ScoreImage({model,tee}:{model:ScorecardModel;tee:string}){
  const [open,setOpen]=useState(false);
  const [pic,setPic]=useState<{file:File;url:string}|null>(null);
  const [msg,setMsg]=useState("");
  const data=JSON.stringify(model);
  useEffect(()=>{
    if(!open)return;
    let dead=false,url="";
    const fail=()=>setMsg("Couldn't create PNG. Try the text recap.");
    try{
      draw(JSON.parse(data),tee).toBlob(blob=>{
        if(dead)return;
        if(!blob)return fail();
        url=URL.createObjectURL(blob);
        setPic({file:new File([blob],"newport-score.png",{type:"image/png"}),url});
      },"image/png");
    }catch{fail();}
    return ()=>{dead=true;if(url)URL.revokeObjectURL(url);};
  },[open,data,tee]);
  async function send(copy:boolean){
    if(!pic)return;
    setMsg("");
    try{
      if(copy){
        await navigator.clipboard.write([new ClipboardItem({"image/png":pic.file})]);
        setMsg("PNG copied. Paste it into a message.");
      }else{
        if(!navigator.canShare?.({files:[pic.file]}))throw Error();
        await navigator.share({files:[pic.file]});
      }
    }catch(e){
      if(e instanceof Error && e.name==="AbortError")return;
      setMsg((copy?"Copy":"Sharing")+" unavailable. Save PNG or press and hold the image.");
    }
  }
  const style={minHeight:46,flex:"1 1 115px",margin:0};
  return <div style={{marginBlock:12}}>
    <button type="button" className="primary" style={{width:"100%",minHeight:48}} aria-expanded={open}
      onClick={()=>{setPic(null);setMsg("");setOpen(!open);}}>{open?"Close preview":"Share score as PNG"}</button>
    {open && (pic?<>
      <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBlock:10}}>
        <button type="button" style={style} onClick={()=>send(true)}>Copy PNG</button>
        <button type="button" style={style} onClick={()=>send(false)}>Share.</button>
        <a href={pic.url} download={pic.file.name} style={{...style,display:"grid",placeItems:"center",color:"inherit",textDecoration:"underline"}}>Save PNG</a>
      </div>
      <p role="status" className="small">{msg}</p>
      <img style={{width:"100%",userSelect:"auto",display:"block"}} src={pic.url} alt={model.label+" scorecard, "+model.total+" strokes"} />
    </>:<p role="status">{msg||"Creating PNG."}</p>)}
  </div>;
}
