'use strict';
const screenCanvas=$('scene'),ctx=screenCanvas.getContext('2d',{alpha:false});
let c=ctx,W,H,X,Y,deep,mine,seed;
const dark='#211831',cream='#fff5c5',colors=['#4edcff','#ff7764'];
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const R=(a,b)=>a+floor((b-a+1)*rnd());
function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(round(x),round(y),round(w),round(h))}
function stroke(x,y,a,b,k,w=1){
  let n=max(1,Math.ceil(max(abs(x-a),abs(y-b))));
  for(let i=0;i<=n;i++)box(x+(a-x)*i/n,y+(b-y)*i/n,w,w,k);
}
function ball(x,y,w,h,k){
  for(let j=-h;j<=h;j++){let u=round(w*Math.sqrt(1-j*j/h/h));box(x-u,y+j,u*2+1,1,k)}
}
function shine(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,g);
}
function sparkle(x,y,k){box(x-2,y,5,1,k);box(x,y-2,1,5,k)}
function gradient(y,h,...colors){
  let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));box(0,y,W,h,g);
}
function art(w,h,fn){
  const old=c,a=document.createElement('canvas');a.width=w;a.height=h;c=a.getContext('2d');fn();c=old;return a;
}
function rock(x,y,r,k){
  let g=k==='gold'||k==='nugget'||k==='lode';
  let a=g?['#682d20','#e87817','#ffb31c','#ffde40','#fff79e']:['#271f37','#534561','#746989','#9688a0','#b6a8b4'];
  for(let j=-r;j<=r;j++){
    let u=min(r-abs(j)*.12,r*1.52-abs(j)),w=u-(j<0?-j*.27:0);
    box(x-u,y+j,u+w+1,1,dark);
    if(abs(j)<r-1){
      box(x-u+1,y+j,u+w-2,1,a[j>r*.63?0:1]);
      if(j<r*.55)box(x-u+1,y+j,(u+w-2)*.78,1,a[j<-r*.5?4:2]);
      if(j<r*.32)box(x-u+2,y+j,max(1,r*.74-j*.41),1,a[j<-r*.45?4:3]);
    }
  }
  box(x+1,y-r*.48,r*.4,2,a[3]);box(x-2,y+r*.42,r*.67,2,a[1]);box(x-r*.56,y+1,2,2,a[4]);
}
const tiles=Object.fromEntries(Object.keys(ore).map(k=>[k,art(44,44,()=>{
  c.translate(22,22);
  if(k==='gem'){
    for(let j=0;j<17;j++){
      let d=j<6?5+j:round((16-j)*.9);
      box(-d,j-8,2*d+1,1,dark);
      if(j>0&&d>0){
        box(-d+1,j-8,2*d-1,1,j<5?'#92fff4':'#3063ee');
        box(-d+1,j-8,d,1,j<5?'#f4ffff':'#35d5ff');
        box(-d*.42,j-8,d*.86,1,j<5?'#47e6f6':'#1f97f2');
      }
    }
    box(-8,-3,17,1,'#c3ffff');sparkle(-5,-5,'#ffffff');
  }else if(k==='chest'){
    box(-12,-7,25,16,dark);box(-10,-10,21,3,dark);box(-11,-6,23,13,'#992b3c');box(-9,-9,19,6,'#dd4c34');
    box(-9,-8,19,2,'#ff9450');box(-11,-2,23,3,dark);
    for(let i of [-10,7]){box(i,-7,4,14,'#ffab1f');box(i,-6,2,12,'#ffe56a')}
    box(-4,-3,9,7,dark);box(-3,-2,7,5,'#ffd344');box(-1,-1,3,3,dark);
  }else if(k==='clock'){
    box(-2,-12,5,3,'#ffe477');
    for(let [n,col] of [[10,dark],[9,'#cf51ea'],[7,'#ffe8ff']])ball(0,0,n,n,col);
    box(-1,-5,2,6,'#61257f');box(0,-1,5,2,'#61257f');
  }else rock(0,0,ore[k][0],k);
})]));
function crystal(x,y,h,w,bright=false){
  let l=R(-4,4);
  for(let j=0;j<h;j++){
    let d=min(w,round((h-j)*.55)),u=x+l*j/h;
    box(u-d,y-j,2*d+1,1,bright?'#6537ac':'#412e64');box(u-d,y-j,d,1,bright?'#a864e5':'#55417c');
    if(j>h-w*2)box(u-d,y-j,d,1,bright?'#efb3ff':'#936fc4');
  }
}
function lantern(x,y){
  box(x,y-19,1,18,dark);box(x-4,y-3,9,12,dark);box(x-5,y-2,11,2,'#91482e');
  box(x-3,y,7,7,'#ff8d18');box(x-1,y+1,3,5,'#fffbc7');box(x-4,y+7,9,2,'#c3642b');shine(x,y+3,25,'#ff931180');
}
function scenery(){
  seed=147;
  gradient(0,Y,'#2b235a','#aa5384','#ff9971','#ffda80');
  let sx=W/2;
    if(H>430){
    shine(sx,Y-79,78,'#ffcf4dae');ball(sx,Y-79,27,27,'#fff6b5');
    for(let j=0;j<6;j++){
      let x=sx-51+j*10,y=Y-108+sin(j*2.2)*7;
      stroke(x-3,y-2,x,y,'#854056');stroke(x,y,x+3,y-2,'#854056');
    }
    for(let j=0;j<40;j++)box(R(75,325),R(Y-72,Y-47),R(5,28),1,'#ffca82a8');
  }else{
    shine(sx,Y-22,47,'#ffbd35ab');ball(sx,Y-22,14,14,'#fff8a4');
  }
  for(let i=0;i<W*.09;i++)box(R(0,W),R(10,Y-10),R(3,33),1,'#ffbf8d92');
  for(let j=0;j<3;j++){
    let noise=0;
    for(let x=0;x<W;x++){
      noise=noise*.92+rnd()*2-1;
      let h=max(0,(H>430?37:12)+13*sin(x*.05+j*2)+noise+min(33,abs(x-sx)*.21)-j*9);
      box(x,Y-h,1,h+1,['#b35469','#743c67','#412c55'][j]);
    }
  }
  gradient(Y,H-Y,'#573045','#39233a','#241c35','#18152e');
  for(let i=0;i<W*(H-Y)/158;i++){
    let x=R(0,W),y=R(Y,H),h=R(1,5);
    box(x,y,R(2,14),h,rnd()<.5?'#140f221f':'#ff96500d');
  }
  for(let side=0;side<2;side++){
    c.save();if(side){c.translate(W,0);c.scale(-1,1)}
    for(let y=0;y<H;y++){
      let w=X+5+sin(y*.085)*4+(y<Y?max(0,Y-y-20)*.8:0);
      box(0,y,w+R(2,6),1,'#633646');box(0,y,w,1,'#301e37');box(0,y,w-12+R(0,4),1,'#20182e');
    }
    for(let i=0;i<(X+14)*H/97;i++){
      let x=R(-2,X-3),y=R(0,H);
      box(x,y,R(2,13),R(1,6),rnd()<.5?'#75537136':'#1d1228');
    }
    for(let x=X-17;x>0;x-=83){
      for(let i=0;i<6;i++)crystal(x+R(-9,9),H-R(1,9),R(9,36),R(2,6),true);
      box(x-6,Y,12,H-Y,'#1b1326');box(x-4,Y,7,H-Y,'#512c36');box(x-4,Y,2,H-Y,'#7a3f3a');
      stroke(x-2,Y+38,x+32,Y+3,'#231828',6);stroke(x,Y+38,x+32,Y+4,'#703637',3);
      for(let y=Y+42;y<H;y+=66){box(x-7,y,14,7,'#2a2032');box(x-5,y+1,10,1,'#73515c')}
    }
    lantern(X+16,Y+19);
    if(X>42)lantern(X-26,Y+126);
    for(let i=0;i<9;i++)crystal(X+R(-30,15),H-R(0,18),R(12,37),R(3,6),true);
    if(H>430){
      for(let j=0;j<32;j++){
        let x=R(0,164),h=(1-x/164);
        crystal(x,H-R(1,8),round(h*R(20,79))+5,R(3,8),j%4===0);
      }
    }
    c.restore();
  }
  for(let x=0;x<W;x+=19){
    let y=Y-9+R(-1,1);
    box(x,y,18,11,dark);box(x,y+1,18,7,'#935032');box(x+1,y+1,16,2,'#ffb255');box(x+3,y+5,8,1,'#693543');box(x+14,y+4,2,2,dark);
    if(x%3===0){box(x+6,y+9,5,6,dark);box(x+6,y+9,4,2,'#885738')}
  }
  for(let x=0;x<W;x+=R(2,6))box(x,H-R(2,6),6,8,dark);
}
function resize(){
  let s=min(innerWidth/400,innerHeight/301);
  W=screenCanvas.width=round(innerWidth/s);H=screenCanvas.height=round(innerHeight/s);
  X=round(W/2)-200;Y=round(H*.252);
  deep=min((H-Y-9)/213,1+(H-301)*.00236);
  if(H>430){Y=round(H*.286);deep=(H*.526)/213}
  mine=art(W,H,scenery);
}
function bot(x,y,i,t,busy){
  const color=colors[i],shade=i?'#bd3144':'#2773c1';
  c.save();c.translate(x,y);if(H>430)c.scale(1.5,1.5);if(i)c.scale(-1,1);
  box(-19,-13,38,12,dark);box(-17,-11,34,8,shade);box(-17,-11,34,2,color);
  for(let a of [-13,13]){ball(a,-3,4,4,dark);ball(a,-3,2,2,'#9b8190')}
  const bob=round(sin(t*4+i));
  c.save();c.translate(-3,-14+bob);
  box(-10,-10,21,12,dark);box(-8,-9,17,9,shade);box(-2,-7,6,7,color);
  box(-12,-24,25,18,dark);box(-10,-23,21,15,color);box(-7,-19,18,10,'#22203b');
  for(let a of [-3,6])box(a,-16,2,t%4<.14?1:4,'#fffbb7');
  ball(0,-21,12,10,dark);ball(0,-21,10,9,shade);ball(0,-22,9,7,color);
  box(-14,-23,31,5,dark);box(-13,-22,29,3,color);box(-5,-29,4,4,'#ffffff88');
  box(-7,-18,18,9,'#201c35');
  for(let a of [-3,6])box(a,-16,2,(t+i)%4<.14?1:5,'#fffbb7');
  ball(4,-25,5,5,dark);ball(4,-25,4,4,'#ffb02a');ball(4,-25,3,3,cream);shine(4,-25,12,'#ffcb3075');
  box(11,-6,7,6,dark);box(12,-5,5,4,color);
  c.restore();
  ball(13,-14,6,6,dark);ball(13,-14,4,4,'#917487');ball(13,-14,2,2,'#39283c');
  let a=busy?t*8:0;stroke(13,-14,13+cos(a)*5,-14+sin(a)*5,cream,2);
  c.restore();
}
function render(s,t,preview){
  c.drawImage(mine,0,0);
  for(let i=0;i<42;i++)box((i*129+sin(t+i)*6+10)%W,H-(i*31+t*6)%(H-Y-15),1,1,'#ffc17577');
  for(let [j,o] of s.board.entries()){
    const x=o.x+X,y=round(Y+(o.y-CY)*deep);
    if(o.k==='gem'||o.k==='lode')shine(x,y,24,o.k==='gem'?'#22eeff45':'#ffaf1938');
    c.drawImage(tiles[o.k],x-22,y-22);
    if((o.k==='gem'||o.k==='gold'||o.k==='lode')&&sin(t*3+j*7)>.78)sparkle(x-4,y-6,cream);
  }
  for(let i of [0,1]){
    if(s.solo&&i)continue;
    let h=s.p[i],x=X+OX[i],a=preview?swing(t,i):h.angle;
    bot(x,Y-9,i,t,h.phase);
    const u=x+sin(a)*h.len,v=Y+cos(a)*h.len*deep;
    stroke(x-1,Y-6,u-1,v,dark,3);stroke(x,Y-6,u,v,colors[i]);
    ball(x,Y-4,5,5,dark);ball(x,Y-4,3,3,colors[i]);
    if(h.item)c.drawImage(tiles[h.item],round(u)-22,round(v)-22);
    c.save();c.translate(round(u),round(v));c.rotate(-Math.atan2(sin(a),cos(a)*deep));
    box(-4,-3,9,6,dark);box(-3,-2,7,4,colors[i]);
    for(let side of [-1,1]){
      const d=h.item?8:6;
      for(let [k,n] of [[dark,4],[cream,2]]){
        stroke(2*side-n/2,1,d*side-n/2,5,k,n);stroke(d*side-n/2,5,d*side-n/2,9,k,n);
        stroke(d*side-n/2,9,(d-3)*side-n/2,11,k,n);
      }
    }
    c.restore();
    if(h.flash&&s.t-h.flash<1.1){
      c.font='14px Mine, monospace';c.textAlign='center';c.fillStyle=cream;c.strokeStyle=dark;c.lineWidth=3;
      const text='+'+h.earned+(h.bonus?'  +5s':''),y=Y-49-(s.t-h.flash)*13;
      c.strokeText(text,x,y);c.fillText(text,x,y);
    }
  }
}
resize();window.addEventListener('resize',resize);

