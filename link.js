'use strict';
// The URL fragment stays in the browser. The relay sees a hash as the room
// topic and encrypted packets. Both paths deliver the same numbered packet.
const relays=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const token=(n=18)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
async function openLink(secret,host,receive){
  const enc=new TextEncoder(),dec=new TextDecoder();
  const hash=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s)));
  const topic='tm-v1/'+[...(await hash('topic/'+secret)).slice(0,16)].map(n=>n.toString(16).padStart(2,'0')).join('');
  const key=await crypto.subtle.importKey('raw',await hash('key/'+secret),'AES-GCM',false,['encrypt','decrypt']);
  const incoming=topic+(host?'/guest':'/host'),outgoing=topic+(host?'/host':'/guest');
  const ready=new Set(),clients=[],known=new Map(),session=token(8);
  let seq=0,closed=false;
  const link={
    get online(){return ready.size>0},
    async send(data){
      if(closed||!ready.size)return;
      const iv=crypto.getRandomValues(new Uint8Array(12));
      const buf=enc.encode(JSON.stringify({session,num:++seq,data}));
      const crypt=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(outgoing)},key,buf);
      const packet=new Uint8Array(12+crypt.byteLength);packet.set(iv);packet.set(new Uint8Array(crypt),12);
      for(const client of ready)if(client.connected)client.publish(outgoing,packet,{qos:0,retain:false});
    },
    close(){
      closed=true;ready.clear();clients.forEach(c=>c.end(true));
    }
  };
  for(const endpoint of relays){
    const client=mqtt.connect(endpoint,{clientId:'tm'+token(9),clean:true,keepalive:22,resubscribe:false,reconnectPeriod:3000,connectTimeout:7500,queueQoSZero:false});
    clients.push(client);
    client.on('connect',()=>client.subscribe(incoming,{qos:0},(err,ack)=>{
      if(!err&&ack?.[0]?.qos===0&&client.connected)ready.add(client);
    }));
    client.on('close',()=>ready.delete(client));
    client.on('error',()=>ready.delete(client));
    client.on('message',async (channel,packet)=>{
      if(channel!==incoming||packet.length<32||packet.length>12000||closed)return;
      let msg;
      try{
        const body=await crypto.subtle.decrypt({name:'AES-GCM',iv:packet.slice(0,12),additionalData:enc.encode(incoming)},key,packet.slice(12));
        msg=JSON.parse(dec.decode(body));
      }catch{return}
      if(closed||!Number.isSafeInteger(msg.num)||msg.num<=(known.get(msg.session)||0))return;
      known.set(msg.session,msg.num);
      receive(msg.data);
    });
  }
  return link;
}
