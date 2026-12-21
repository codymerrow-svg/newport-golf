import {position,prizes,radii,yards} from "./smash";
type C=CanvasRenderingContext2D;
export type Play={ball:number; target:number; time:number; distance:number; shot:number|null; reduced:boolean};
const colors=["#6afbea","#ffcd52","#ff7464"];
const X=(x:number,z:number)=>200+x*380/(z+68);
const Y=(z:number)=>88+324*92/(z+92);
function disc(c:C,x:number,y:number,w:number,h:number,color:string){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
}
function label(c:C,s:string,x:number,y:number,n:number,color:string){
  c.font="900 "+n+"px system-ui";c.textAlign="center";c.fillStyle=color;c.fillText(s,x,y);
}
// Static canvas is painted once per size. All coordinates are in a 400 x 450 view.
export function landscape(c:C){
  let seed=1123;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const sky=c.createLinearGradient(0,0,0,156);
  sky.addColorStop(0,"#27336a");sky.addColorStop(.55,"#ea7d89");sky.addColorStop(1,"#ffcf7b");
  c.fillStyle=sky;c.fillRect(0,0,400,450);
  for(let i=0;i<45;i++)disc(c,random()*400,random()*65,.65,.65,"#fffc");
  disc(c,271,96,56,56,"#ffbc6e44");disc(c,271,96,44,44,"#ffe097");
  for(let i=0;i<5;i++){c.fillStyle="#ff9673";c.fillRect(226,93+i*7,90,1+i*.6)}
  for(let k=0;k<3;k++){
    c.fillStyle=["#ad5974","#5e4270","#283861"][k];
    c.beginPath();c.moveTo(0,175);
    for(let x=0;x<=410;x+=10)c.lineTo(x,65+24*k+Math.sin(x*.034+k*2)*12+Math.sin(x*.061)*5+random()*7+Math.sin(Math.PI*x/400)*32);
    c.lineTo(410,175);c.fill();
  }
  const turf=c.createLinearGradient(0,145,0,450);
  turf.addColorStop(0,"#257f76");turf.addColorStop(.72,"#104e4e");turf.addColorStop(1,"#062532");
  c.fillStyle=turf;c.fillRect(0,148,400,305);
  for(let x=-180;x<180;x+=36){
    c.fillStyle="#a5ffc310";c.beginPath();c.moveTo(X(x,400),148);c.lineTo(X(x+18,400),148);
    c.lineTo(X(x+18,-10),450);c.lineTo(X(x,-10),450);c.fill();
  }
  for(const side of [-1,1])for(let i=0;i<95;i++){
    const z=420-i*3.9,x=X(side*(86+random()*52),z),y=Y(z),h=(30+random()*72)*220/(z+90);
    c.fillStyle=i<50?"#153857":"#082f3a";
    for(let j=0;j<3;j++){
      c.beginPath();c.moveTo(x,y-h+h*j*.22);c.lineTo(x-h*(.16+j*.05),y-h*.4+j*h*.21);
      c.lineTo(x+h*(.16+j*.05),y-h*.4+j*h*.21);c.fill();
    }
  }
  for(let z=50;z<=250;z+=50){
    c.strokeStyle="#b8fff534";c.beginPath();c.moveTo(0,Y(z));c.lineTo(400,Y(z));c.stroke();
    label(c,String(z),20,Y(z)-4,10,"#b8e3da");
  }
  disc(c,200,441,143,48,"#052932");disc(c,200,439,133,46,"#2d9571");
  disc(c,200,442,123,44,"#157258");
  c.fillStyle="#ffbe55";c.fillRect(198,406,4,12);
}
export function paint(c:C,p:Play){
  const t=p.reduced?0:p.time;
  const start=p.shot===null?t:p.shot;
  const aim=position(p.target,p.ball,start);
  for(let i=2;i>=0;i--){
    const z=yards[i],x=X(position(i,p.ball,t),z),y=Y(z),r=radii[i]*380/(z+68);
    const b=colors[i];
    disc(c,x,y+4,r+2,r*.48,"#071830");disc(c,x,y,r,r*.48,b);
    disc(c,x,y,r*.82,r*.39,"#122b42");disc(c,x,y,r*.46,r*.22,b);
    if(p.target===i){
      c.strokeStyle="#fff";c.lineWidth=2;c.beginPath();c.ellipse(x,y,r+4,r*.48+4,0,0,7);c.stroke();
    }
    label(c,String(prizes[i]),x,y-r*.48-9,12,"#fff");
  }
  const u=p.shot===null?0:Math.min(1,Math.max(0,p.time-p.shot));
  const dest=Y(yards[p.target]);
  if(p.shot===null){
    c.setLineDash([4,6]);c.strokeStyle="#ffffff88";c.lineWidth=1.5;c.beginPath();c.moveTo(200,405);
    c.lineTo(X(aim,yards[p.target]),dest);c.stroke();c.setLineDash([]);
  }
  let x=200,y=402;
  if(p.shot!==null){
    c.beginPath();
    for(let i=0;i<=28;i++){
      const f=u*i/28,z=f*p.distance;
      x=X(aim*f,z);y=Y(z)-10*(1-f)-4*f*(1-f)*(70+p.distance*.17);
      if(i===0)c.moveTo(x,y);else c.lineTo(x,y);
    }
    c.lineWidth=3;c.strokeStyle="#ffdd77";c.stroke();
    disc(c,x,Y(u*p.distance),6-u*3,2,"#05193288");
  }
  disc(c,x,y,9-u*6,9-u*6,"#fff");disc(c,x-2,y-2,2,2,"#b2e1ef");
}
