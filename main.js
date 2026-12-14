'use strict';
let state=createState(),mode='home',view='menu',link=null,other='',lastSeen=0,paused=false;
let stamp=0,lastSend=0,shot=0,pending=null,received=0,joinTime=0,shown='',ping=0,lag=.11;
let lastTick=0,audio,on=true,confirmed=[0,0],lastPing=0;
const role=token(10),now=()=>performance.now()/1000,guest=()=>mode==='guest',online=()=>guest()||mode==='host';
const code=location.hash.slice(1);
function tone(notes){
  if(!on)return;
  try{
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume();
    notes.forEach((hz,i)=>{
      const t=audio.currentTime+.075*i,g=audio.createGain(),o=audio.createOscillator();
      o.type='triangle';o.frequency.value=hz;o.connect(g);g.connect(audio.destination);
      g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.19);o.start(t);o.stop(t+.2);
    });
  }catch{}
}
function show(v){
  view=v;
  $('menu').hidden=v!=='menu';
  $('room').hidden=v==='menu'||v==='play';
  $('invite').hidden=v!=='host';
  $('hud').hidden=$('pads').hidden=$('leave').hidden=v!=='play';
  document.body.classList.toggle('playing',v==='play');
  $('count').textContent='';$('status').textContent='';$('details').textContent='';
  $('start').disabled=false;$('start').hidden=false;
  $('room').scrollTop=0;
}
function status(msg){
  if($('status').textContent!==msg)$('status').textContent=msg;
}
function stop(message){
  link?.close();link=null;mode='closed';show('closed');
  $('heading').textContent='房间已关闭';status(message);$('start').hidden=true;
  $('confirm').close();
}
function leave(){
  if(online())link?.send({type:'bye',from:role,to:other});
  const l=link;link=null;mode='closed';
  setTimeout(()=>{l?.close();history.replaceState(null,'',location.href.split('#')[0]);location.reload()},170);
}
function offer(){
  show('join');$('heading').textContent='收到挖矿邀请';
  $('details').textContent='你将操控红色矿钩，和朋友来一场 90 秒夺金赛。';
  $('start').textContent='加入房间';$('start').onclick=()=>connect(false);
}
async function connect(host){
  if(link)return;
  mode=host?'host':'guest';show(mode);joinTime=now();
  const secret=host?token():code;
  $('heading').textContent=host?'邀请朋友':'正在加入房间';
  $('start').hidden=true;status('正在连接矿场…');tone([330,495]);
  if(host){
    const url=location.href.split('#')[0]+'#'+secret;
    $('details').textContent='发链接或让朋友扫码，你是蓝方。';
    $('url').value=url;
    const qr=qrcode(0,'M');qr.addData(url);qr.make();
    const n=qr.getModuleCount();
    $('qr').replaceChildren(art((n+8)*4,(n+8)*4,()=>{
      box(0,0,800,800,'white');
      for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))box((x+4)*4,(y+4)*4,4,4,'#201627');
    }));
  }
  try{link=await openLink(secret,host,receive)}
  catch{stop('无法建立连接，请在浏览器中打开 HTTPS 游戏页面。')}
}
function waiting(){
  show('ready');
  $('heading').textContent='两人已就位';
  $('details').textContent=guest()?'你是红方，控制右边的矿钩。':'你是蓝方，控制左边的矿钩。';
  status(guest()?'等待房主开始…':'看准方向，点击画面出钩。');
  $('start').hidden=guest();$('start').textContent='开始比赛';$('start').onclick=begin;tone([440,660]);
}
function send(){
  if(!link?.online)return;
  lastSend=now();
  const msg={from:role,to:other,active:!document.hidden};
  if(guest()){
    msg.type='hello';msg.ping=lastSend;msg.shot=pending;
  }else{
    if(!other)return;
    msg.type='sync';msg.ping=ping;msg.processing=lastSend-lastPing;msg.paused=paused;
    if(view==='play'||view==='result')msg.state=state;
  }
  link.send(msg);
}
function receive(m){
  if(!m||m.to&&m.to!==role||!online())return;
  if(m.type==='full'&&m.to===role){stop('已有两位玩家在房间里，请让朋友另开一局。');return}
  if(other&&m.from!==other){
    if(!guest()&&m.type==='hello')link.send({type:'full',to:m.from,from:role});
    return;
  }
  if(m.type==='bye'){if(m.from===other)stop('朋友已退出，请重新创建房间。');return}
  if(m.type!==(guest()?'sync':'hello'))return;
  const fresh=!other;other=m.from;lastSeen=now();
  if(guest()){
    paused=m.paused||!m.active;
    if(m.ping&&m.ping!==received){
      received=m.ping;lag=min(.26,max(.025,(now()-received-m.processing)*.5));
    }
    if(!m.state){if(fresh)waiting();return}
    const first=state.id!==m.state.id;
    if(first){pending=null;shot=0}
    state=m.state;confirmed=state.p.map(h=>h.score);
    if(state.done){if(view!=='result'||first)finish();return}
    if(first||view!=='play')playUI();
    if(!paused)simulate(state,min(lag,.2));
    if(pending){
      if(state.p[1].ack>=pending.n)pending=null;
      else fire(state,1,pending.angle);
    }
  }else{
    ping=m.ping;lastPing=lastSeen;const wasPaused=paused;
    paused=!m.active;
    if(fresh)waiting();
    const a=m.shot,h=state.p[1];
    if(a&&a.id===state.id&&a.n>h.ack&&view==='play'&&!paused){
      h.ack=a.n;fire(state,1,a.angle);send();
    }else if(fresh||wasPaused!==paused||view!=='play')send();
  }
}
function tickNet(){
  if(!link)return;
  const connected=link.online,elapsed=now()-lastSeen;
  if(!other){
    if(!connected)status(now()-joinTime>10?'中转连接较慢，正在重试…':'正在连接矿场…');
    else if(guest())status(now()-joinTime>12?'房主未响应，请确认邀请仍有效。':'正在寻找房主…');
    else status('已连线，等待朋友加入…');
  }else{
    if(!connected||elapsed>4)paused=true;
    if(view==='ready'||view==='result'){
      $('start').disabled=paused;
      status(paused?'等待对方恢复连接…':guest()?(view==='ready'?'等待房主开始…':'等待房主再开一局…'):(view==='ready'?'看准方向，点击画面出钩。':'双方仍在房间内'));
    }
    if(elapsed>40)stop('连接超时，请重新邀请朋友。');
  }
  if(now()-lastSend>(guest()?(pending ? .28:1):.56))send();
}
setInterval(tickNet,110);
document.addEventListener('visibilitychange',()=>{lastTick=0;if(online())send()});
function playUI(){
  show('play');stamp=0;shown='';
  const same=mode==='local';
  $('left').textContent=guest()?'蓝方':same?'蓝方':'我方';
  $('right').textContent=guest()?'我方':'红方';
  $('b').parentNode.style.visibility=state.solo?'hidden':'';
  $('p0').hidden=guest();$('p1').hidden=!guest()&&!same;
  $('pads').classList.toggle('one',!same);
  $('p0').textContent=same?'蓝方出钩 A':'蓝方出钩';
  $('p1').textContent=same?'红方出钩 L':'红方出钩';
}
function begin(){
  if(guest()||paused)return;
  pending=null;state=createState(mode==='solo');playUI();tone([440]);send();
}
function finish(){
  show('result');
  const [a,b]=state.p.map(h=>h.score);
  $('heading').textContent=state.solo?'练习结束':a===b?'平分秋色':(a>b?'蓝方':'红方')+'获胜！';
  $('details').textContent=state.solo?'本局收获 '+a+' 分':'蓝方 '+a+' 分　红方 '+b+' 分';
  $('start').textContent='再来一局';$('start').onclick=begin;$('start').hidden=guest();
  if(guest())status('等待房主再开一局…');
  else send();
  tone([523,659,784,1047]);
}
function launch(i=guest()?1:0){
  if(view!=='play'||paused||state.done||$('confirm').open||pending)return;
  const angle=state.p[i].angle;
  if(!fire(state,i,angle))return;
  if(guest())pending={id:state.id,n:++shot,angle};
  send();tone([260,175]);
}
function display(){
  const [a,b]=state.p;if(guest()){a.score=confirmed[0];b.score=confirmed[1]}
  $('a').textContent=a.score;$('b').textContent=b.score;
  let n=max(0,Math.ceil(state.end-max(0,state.t)));
  $('clock').textContent=n;$('clock').classList.toggle('low',n<=10);
  let msg=paused?'等待对方重连…':state.t<0?String(Math.ceil(-state.t)):state.t<.54?'开挖！':'';
  if(msg!==shown){shown=msg;$('count').textContent=msg;if(msg)tone([state.t<0?440:880])}
  if(a.score+b.score>stamp){stamp=a.score+b.score;tone([659,988])}
}
function frame(ms){
  const dt=lastTick?min((ms-lastTick)/1000,.15):0;lastTick=ms;
  if(view==='play'){
    if(!paused&&!(online()&&document.hidden))simulate(state,dt);
    if(state.done&&!guest())finish();
    else display();
  }
  render(state,ms/1000,view!=='play'&&view!=='result');
  requestAnimationFrame(frame);
}
$('scene').onpointerdown=e=>{
  if(e.button===0)launch(mode==='local'?Number(e.clientX>innerWidth/2):guest()?1:0);
};
for(let i of [0,1]){
  $('p'+i).onpointerdown=e=>{e.preventDefault();launch(i)};
  $('p'+i).onclick=e=>{if(!e.detail)launch(i)};
}
window.onkeydown=e=>{
  if(view!=='play'||e.repeat||e.ctrlKey||e.metaKey||$('confirm').open)return;
  if(e.code==='Space'){e.preventDefault();launch()}
  if(mode==='local'&&['KeyA','KeyL'].includes(e.code))launch(e.code==='KeyL'?1:0);
};
$('host').onclick=()=>connect(true);
$('local').onclick=()=>{mode='local';begin()};
$('solo').onclick=()=>{mode='solo';begin()};
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('url').value);$('copy').textContent='已复制，发给朋友吧'}
  catch{$('url').focus();$('url').select();$('copy').textContent='长按或按 Ctrl+C 复制'}
};
$('url').onclick=()=>$('url').select();
$('leave').onclick=()=>$('confirm').showModal();
$('resume').onclick=()=>$('confirm').close();
document.querySelectorAll('.quit').forEach(b=>b.onclick=leave);
$('sound').onclick=()=>{on=!on;$('sound').textContent=on?'♪':'×';tone([523,659])};
$('help').onclick=()=>$('rules').showModal();$('ok').onclick=()=>$('rules').close();
for(let [i,k] of Object.keys(ore).entries()){
  const d=document.createElement('div');d.append(tiles[k],['石块','大石','金粒','金矿','巨金','钻石','宝箱','加时'][i]+' '+ore[k][1]+(i===7?' +5秒':''));
  $('prices').append(d);
}
if(/^[0-9a-f]{36}$/.test(code))offer();
requestAnimationFrame(frame);



