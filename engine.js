'use strict';
const $=id=>document.getElementById(id);
const {sin,cos,min,max,floor,round,abs,PI,hypot}=Math;
const OX=[116,284], CY=74, LIMIT=287, ROUND=90;
const ore={
  rock:[10,10,59],stone:[15,20,43],nugget:[8,60,112],gold:[13,140,77],
  lode:[18,260,50],gem:[8,240,132],chest:[12,180,82],clock:[9,40,105]
};
function newBoard(){
  const board=[];
  // The two halves have equal value. Offset the rows to vary the shots.
  for(let side of [0,1]){
    for(let [j,k] of ['lode','stone','gold','gold','gem','chest','rock','rock','rock','nugget','nugget','nugget','clock','gem','nugget','rock'].entries()){
      let r=ore[k][0];
      for(let tries=0;tries<450;tries++){
        let x=round(r+8+Math.random()*(190-2*r)), y=round(102+r+Math.random()*(178-2*r));
        if(j===0)y=round(218+Math.random()*40);
        if(j===1)y=round(149+Math.random()*46);
        if(j===12)y=round(185+Math.random()*70);
        if(side)x=400-x;
        if(board.every(o=>hypot(o.x-x,o.y-y)>r+ore[o.k][0]+7)){
          board.push({k,x,y});break;
        }
      }
    }
  }
  return board;
}
const hook=()=>({phase:0,len:16,angle:0,item:'',score:0,ack:0,combo:0,flash:0,earned:0});
function createState(solo=false){
  return {id:Math.random().toString(36).slice(2),t:-3,end:ROUND,board:newBoard(),p:[hook(),hook()],solo,done:false};
}
const swing=(t,i)=>(i?-1:1)*sin(t*1.69+.27)*1.27;
function tip(h,i){return [OX[i]+sin(h.angle)*h.len,CY+cos(h.angle)*h.len]}
function fire(s,i,angle){
  let h=s.p[i];
  if(s.t<0||s.done||h.phase!==0||!Number.isFinite(angle))return false;
  h.angle=max(-1.27,min(1.27,angle));h.phase=1;return true;
}
function advance(s,dt){
  if(s.done)return;
  s.t+=dt;
  if(s.t>=s.end){s.done=true;return}
  if(s.t<0)return;
  // Alternate priority only for ties inside one simulation step.
  const first=floor(s.t*120)%2;
  for(let i of [first,1-first]){
    if(s.solo&&i===1)continue;
    const h=s.p[i];
    if(!h.phase){h.angle=swing(s.t,i);continue}
    if(h.phase===1){
      h.len+=dt*214;
      const [x,y]=tip(h,i);
      const hit=s.board.findIndex(o=>hypot(x-o.x,y-o.y)<ore[o.k][0]+3);
      if(hit!==-1){
        h.item=s.board.splice(hit,1)[0].k;
        h.phase=2;
      }else if(x<=3||x>=397||y>=LIMIT)h.phase=2;
    }else{
      h.len-=dt*(h.item?ore[h.item][2]:182);
      if(h.len<=16){
        if(h.item){
          const k=h.item;
          h.earned=ore[k][1];h.score+=h.earned;h.flash=s.t;
          if(k==='clock')s.end+=5;
          h.bonus=k==='clock';
        }
        h.len=16;h.phase=0;h.item='';
      }
    }
  }
  if(!s.board.length&&s.p.every(h=>!h.item))s.done=true;
}
function simulate(s,dt){
  while(dt>0&&!s.done){
    const step=min(dt,1/120);advance(s,step);dt-=step;
  }
}
