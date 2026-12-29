let lastHero='',portraitCanvas=document.createElement('canvas')
let yaw=-.18,closeup=false,cache=new Map(),cycle=0
function upgrade(c){if(!c)return;if(c.v.length===7)c.v.push(c.v[4]==5?5:0,c.v[4]==5?5:0)}
function sprite(c,small){
let key=JSON.stringify([c.v,c.fur,c.trim,c.arm,c.flip,small])
if(!cache.has(key)){let el=document.createElement('canvas'),size=small?320:640;el.width=el.height=size;el.getContext('2d').drawImage(plush(c,small?-.14:0,size,small),0,0)
cache.set(key,el);if(cache.size>48)cache.delete(cache.keys().next().value)}
return cache.get(key)}
function portrait(){
let c=document.createElement('canvas');c.width=c.height=1200;c.getContext('2d').drawImage(plush(s.c,yaw,1200),0,0)
let url=c.toDataURL()
modal('Photo booth','<a href="'+url+'" download="Grime-Gang-monster.png">Save transparent PNG ↓</a><p>On mobile, hold the picture to save it.</p><img style="background:#d8c7f5;border-radius:20px" src="'+url+'">')
}
function thumbs(arr,cat=-1){
let id=++cycle,list=[...document.querySelectorAll('.thumb')],i=0
function next(){if(id!=cycle||!list[i]?.isConnected)return
let el=list[i],c=arr[i++];ctx(el,260,190)
let w=[258,542,694,373,471,305,200,524,628][cat]||200,offset=[.128,.149,.025,.284,-.206,.084,0,-.29,-.392][cat]||0
if(plush)x.drawImage(sprite(c,true),130-w/2,95-w/2+w*offset,w,w)
else draw(c,130,95,.46)
if(i<list.length)requestAnimationFrame(next)}
list.forEach((el,j)=>{let c=arr[j],key=JSON.stringify([c.v,c.fur,c.trim,c.arm,c.flip,true]);if(cache.has(key)){let w=[258,542,694,373,471,305,200,524,628][cat]||200,offset=[.128,.149,.025,.284,-.206,.084,0,-.29,-.392][cat]||0;ctx(el,260,190);x.drawImage(cache.get(key),130-w/2,95-w/2+w*offset,w,w)}})
requestAnimationFrame(next)}
function heroDraw(moving=false){
let el=$('hero');if(!el)return
let g=el.getContext('2d');g.clearRect(0,0,960,1100)
if(!plush){x=g;x.save();x.translate(480,505);x.scale(2,2);crit(s.c);x.restore();return}
function shade(a,b,w,h,color){g.save();g.translate(a,b);g.scale(w,h);let r=g.createRadialGradient(0,0,0,0,0,1);r.addColorStop(0,color);r.addColorStop(1,'#24163300');g.fillStyle=r;g.fillRect(-1,-1,2,2);g.restore()}
if(!closeup){shade(536,886,358,59,'#1c0e32b0');for(let j of [-1,1])shade(480+j*91*Math.cos(yaw),887-j*6*Math.sin(yaw),111,24,'#180a25da')}
let size=closeup?1490:904,key=JSON.stringify([s.c.v,s.c.fur,s.c.trim,s.c.arm,yaw,moving])
if(key!==lastHero){let pic=plush(s.c,yaw,moving?480:960);portraitCanvas.width=pic.width;portraitCanvas.height=pic.height;portraitCanvas.getContext('2d').drawImage(pic,0,0);lastHero=key}
g.drawImage(portraitCanvas,480-size/2,(closeup?720:512)-size/2,size,size)
$('deg').textContent=(Math.round(yaw*180/Math.PI)%360+360)%360+'°'}
function turn(){let el=$('hero');el.width=960;el.height=1100;let start,frame
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);start=[e.clientX,yaw]}
el.onpointermove=e=>{if(!start)return;yaw=start[1]+(e.clientX-start[0])*6.28/el.clientWidth;if(!frame)frame=requestAnimationFrame(()=>{frame=null;heroDraw(!!start)})}
el.onpointercancel=el.onpointerup=()=>{start=null;heroDraw()}
heroDraw()}
