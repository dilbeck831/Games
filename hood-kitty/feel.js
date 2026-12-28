const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
let steady=reduced;
try{steady=steady||localStorage.getItem('hood.steady')==='1'}catch{}
function steadyView(){
 steady=!steady;
 try{localStorage.setItem('hood.steady',steady?'1':'0')}catch{}
 if(steady)Object.assign(juice,{zoom:1,look:0,kick:0,blur:0,trail:false});
 $('#steady').textContent=steady?'CAMERA · STEADY':'CAMERA · DYNAMIC'
}
const juice={best:0},queue={},trail=document.createElement('canvas'),memory=trail.getContext('2d');
const ease=(from,to,rate,dt)=>from+(to-from)*(1-Math.exp(-rate*dt));
function fresh(){
 Object.assign(cat,{vx:0,vy:0,squash:0,tilt:0,tail:0,recoil:0});
 Object.assign(juice,{mult:1,chain:0,time:0,pulse:0,speed:0,threat:0,zoom:1,blur:0,vx:0,vy:0,pan:0,brake:0,impact:0,dirty:false,close:0,accent:0,twist:0,y:0,look:0,freeze:0,seed:0,kick:0,red:0,trail:false,beat:0});
 if(stage===1)juice.best=0;
 for(let key of Object.keys(queue))delete queue[key]
}
function reward(x,y,title,value,color=gold){
 const J=juice;
 const before=J.mult;J.chain++;J.best=Math.max(J.chain,J.best);J.time=rampage&&run.kos?5:2.35;J.span=J.time;
 J.mult=Math.min(5,1+Math.floor(J.chain/2));J.pulse=1;
 if(J.mult>before){J.accent=1;cue(670+110*J.mult,1340+125*J.mult,.09,.16,x)}
 let points=value*J.mult;score+=points;
 collectReward(points,J.mult);
 cue(460+J.mult*99,850+J.mult*167,.08+.009*J.mult,.14+J.mult*.02,x);
 emit(x,y+9,4+J.mult*2,color,.5+J.mult*.17)
}
function jolt(power,dir,freeze=0){
 const J=juice;power=clamp(power*(1+(J.mult-1)*.055),.05,2);
 J.dirty=true;
 J.impact=Math.max(J.impact,power);
 if(!steady&&power>.48)J.kick=clamp(J.kick+dir*(power-.48)*1.15,-1.85,1.85);shake=Math.max(shake,power*.103);
 J.freeze=Math.max(J.freeze,Math.min(frameCost>27?.012:.029,freeze*power*.42));J.seed=Math.random()*6
}
function punch(x,y,force,dir){
 force=clamp(force*(.965+.07*Math.random()),.1,2.45);
 if(rings.length>=10)rings.shift();
 jolt(force,dir,.046);thump(force,x);
 rings.push({x,y,age:0,big:force>1.3,force});
 emit(x,y,round(11*force),force>1.3?lime:gold,force*1.2,dir,Math.min(280,y+32))
}
function inputBuffer(dt){
 for(const k in queue){
  queue[k]-=dt;
  if(queue[k]<=0)delete queue[k];
  else if((k=='jump'?cat.z:cat[k])<=0){delete queue[k];action(k)}
 }
}
function motion(dt,p,a,b,fast,landed,fall){
 const J=juice;
 J.accent=Math.max(0,J.accent-dt*2.7);J.impact*=Math.exp(-dt*13);J.close=Math.max(0,J.close-dt*3);J.time=Math.max(0,J.time-dt);J.pulse*=Math.exp(-dt*8);J.red=Math.max(0,J.red-dt*3);J.kick*=Math.exp(-dt*19);
 if(!J.time){J.mult=1;J.chain=0}
 if(fast){a=p.dx;b=p.dy}
 if(p.slide){a=p.dx;b=0}
 if(p.kick){a=p.launch;b=0}
 if(abs(a)>.1)p.dir=Math.sign(a);
 const dashPhase=clamp((dashDelay-p.dash)/dashTime,0,1),pace=p.slide?385:p.kick?218:fast?615-230*dashPhase:161*(run.fury?1.16:1)*(run.electric?1.1:1)*(1+(p.inv>0?.2*run.level[5]:0));
 function accel(v,target){return fast||p.kick||p.slide?target:ease(v,target,target*v<0?46:!target?(p.z?9:17):p.z?15:26,dt)}
 const oldX=p.vx,oldY=p.vy;
 p.vx=accel(p.vx,a*pace);p.vy=accel(p.vy,b*pace*.82);
 if(abs(p.vx)<.25)p.vx=0;if(abs(p.vy)<.25)p.vy=0;
 if(p.dive){
   const d=p.dive;
   if(fast||p.kick||p.floor||p.slam)p.dive=null;
   else{
     p.vx=(d.x-p.x)/Math.max(dt,d.left);p.vy=(d.y-p.y)/Math.max(dt,d.left);d.left-=dt
   }
 }
 let slip=Math.hypot(oldX-p.vx,oldY-p.vy)/dt;
 let x=p.x,y=p.y;
 const blocked=()=>!fast&&p.z<19&&boxs.some(o=>(o.kind===3||o.type==="fence"&&!o.broken)&&abs(o.x-p.x)<(o.width||17)+10&&abs(o.y-p.y)<12);
 let inside=blocked();
 p.x=clamp(x+p.vx*dt,Math.max(22,finish-LENGTH-210),finish+100);if(!inside&&blocked()){p.x=x;p.vx=0}
 inside=blocked();p.y=clamp(y+p.vy*dt,174,280);if(!inside&&blocked()){p.y=y;p.vy=0}
 J.vx=(p.x-x)/dt;J.vy=(p.y-y)/dt;
 J.speed=Math.hypot(J.vx,J.vy);
 const braking=clamp((Math.hypot(oldX,oldY)-J.speed)/dt/4500,0,1);
 J.brake=Math.max(J.brake*Math.exp(-dt*14),braking);
 J.twist=ease(J.twist,clamp((J.vx-oldX)/dt/4300,-1,1),22,dt);
 if(!p.z&&braking>.68&&J.speed>60&&run.time>=(p.skidAt||0)){
   p.skidAt=run.time+.2;emit(p.x,p.y,6,'#ffd8a3',braking,-Math.sign(oldX));cue(200,53,.04*braking,.08)
 }
 p.moving=Math.min(1,J.speed/154);
 let cycle=Math.floor(p.step/Math.PI);p.step+=Math.min(32,J.speed*.137)*dt;
 if((!p.z||p.floor)&&Math.floor(p.step/Math.PI)>cycle&&J.speed>40){
  const foot=(p.floor?198:stage===3?123:98)/Math.sqrt(p.size);
  cue(foot,foot*.44,.014*p.size*p.moving,.046+Math.random()*.014,p.x+6*p.dir)
 }
 if(!p.z&&J.speed>20&&Math.random()<dt*(J.speed*.064+Math.min(60,slip*.009)))emit(p.x-10*p.dir,p.y,fast?3:1,'#e9b7a1aa',clamp(J.speed/315,.2,1.5),-Math.sign(J.vx));
 if(landed){let energy=clamp(fall/275,.1,1.15)*Math.sqrt(p.size);p.squash=.23*energy;emit(p.x,p.y,round(14*energy),'#f3c59e99',energy*.85);jolt(.36*energy,0);thump(.27*energy,p.x)}
 p.squash*=Math.exp(-dt*14);p.recoil*=Math.exp(-dt*18);
 p.tilt=ease(p.tilt,clamp(-p.v/1700+p.vx*p.dir*.00017,-.18,.19),19,dt);
 p.tail=ease(p.tail,clamp((p.vx-oldX)*p.dir*.12,-5,5),16,dt);
 J.threat=foes.reduce((max,e)=>e.dead||e.rider?max:Math.max(max,1-Math.hypot(e.x-p.x,e.y-p.y)/151),0);
 // Use measured displacement, not desired velocity, so pushing a wall cannot widen the view.
 const rush=steady?0:clamp((J.speed-205)/380,0,1);
 J.blur=rush*(1-J.close*.5);
 J.zoom=steady?1:ease(J.zoom,1-.024*rush,rush?15:8,dt);
 if(abs(1-J.zoom)<.0001&&!rush)J.zoom=1;
 J.look=steady?0:ease(J.look,clamp(J.vx*.045,-17,17),9,dt);
 if(abs(J.look)<.035&&!J.vx)J.look=0;
 const goal=Math.max(0,p.x-w*.38+J.look),lastCam=cam;
 cam=ease(cam,goal,12+5*rush,dt);if(abs(cam-goal)<.03)cam=goal;
 J.pan=clamp((cam-lastCam)/dt,-700,700);
 if(abs(J.kick)<.015||steady)J.kick=0;
 J.y=0;
 for(let i=motes.length-1;i>=0;i--){let q=motes[i];q.life-=dt;q.vx*=Math.exp(-dt*1.55);q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=q.gravity*dt;if(q.y>q.floor){q.y=q.floor;q.vy*=-.33;q.vx*=.7}if(q.life<=0){motes[i]=motes[motes.length-1];motes.pop();if(freeDust.length<135)freeDust.push(q)}}
}
function sceneCamera(){
 const J=juice,d=0;
 g.save();g.translate(w/2-J.kick,topY+160);
 g.scale(J.zoom,J.zoom);g.translate(-w/2,-160);
}
function blurPass(){
 const J=juice;
 if(steady||frameCost>36||J.speed<195||mode!='play'){J.trail=false;return}
 let v=J.blur;
 if(trail.width!==round(c.width/2)||trail.height!==round(c.height/2)){trail.width=round(c.width/2);trail.height=round(c.height/2);J.trail=false}
 if(J.trail){g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=.21*v;g.drawImage(trail,-cat.vx*.01*scaleFactor,-cat.vy*.01*scaleFactor,c.width,c.height);g.restore()}
 memory.drawImage(c,0,0,trail.width,trail.height);J.trail=true
}
// One fixed window starts with the first reward. Hits never restart the clock.
// Keep time in real playing seconds, independently of slow motion and hit-stop.
function collectReward(points,mult=1,kos=0){
 const batch=run.batch??={left:3,points:0,mult:1,kos:0,count:0};
 batch.points+=points;batch.kos+=kos;
 if(points)batch.count++;
 batch.mult=Math.max(batch.mult,mult)
}
function advanceRecap(dt){
 timeout=Math.max(0,timeout-dt);
 if(run.recapTime>0)run.recapTime=Math.max(0,run.recapTime-dt);
 const b=run.batch;
 if(!b)return;
 b.left-=dt;
 if(b.left>1e-7||run.options||run.joy>0||timeout>0)return;
 run.batch=null;
 if(!b.points||(!b.kos&&b.count===1))return;
 const count=b.kos?b.kos+(b.kos===1?' KO':' KOs'):b.count+' CHAIN';
 const boost=b.mult>1?'  ·  '+b.mult+'×':'';
 run.recap=count+boost+'  ·  +'+b.points.toLocaleString('en-US');
 run.recapLoot=run.loot;run.loot=null;run.recapTime=2.35
}
function drawRecap(){
 if(juice.red>0){g.save();g.globalAlpha=(steady?.07:.18)*juice.red;r(0,0,w,h,red);g.restore()}
 if(run.options||run.joy>0||mode!=='play')return;
 const message=timeout>0?toast:run.recapTime>0?run.recap:'';
 if(!message)return;
 const span=Math.min(w-82,16+message.length*6.2);
 g.save();
 if(!steady&&!timeout)g.globalAlpha=clamp(run.recapTime/.3,0,1);
 if(!timeout&&run.recapLoot){r(w/2-88,64,176,16,'#241638eb');label('★ '+run.recapLoot.toUpperCase(),w/2,75,10,gold)}
 r(w/2-span/2,48,span,16,'#101722e6');
 label(message,w/2,59,10,timeout?white:gold);
 g.restore()
}
// Verlet points: hips, shoulders, head, two knees and feet, elbows and hands.
function ragStart(e,dir,power){
 let load=clamp(power,.2,2.7)*(.94+Math.random()*.12);
 const pose=[[0,37],[0,59],[1,72],[-5,22],[-9,4],[7,21],[8,4],[-10,47],[-14,37],[11,48],[15,39]];
 e.joints=pose.map(([x,y],i)=>({x:e.x+x,y:e.y-y,vx:dir*(43+2.2*y)*load+(Math.random()-.5)*46,vy:-(74+Math.random()*43)*load,r:i===2?9:i<2?8:4}));
 e.bones=[[0,1],[1,2],[0,2],[0,3],[3,4],[0,5],[5,6],[1,7],[7,8],[1,9],[9,10]].map(([a,b])=>[a,b,Math.hypot(pose[a][0]-pose[b][0],pose[a][1]-pose[b][1])]);
 e.age=0;e.landed=false;e.bounces=0
}
function iBounce(pt){return pt.vy>70?(pt.r>6?.17:.23):0}
function ragStep(e,dt){
 if(e.age>=2)return;
 if(e.age>.55&&abs(e.x-cam-w*.5)>w*.6+60){e.age=2;return}
 e.age+=dt;const P=e.joints;
 let max=0;
 for(let p of P){p.X=p.x;p.Y=p.y;p.vy+=710*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
 for(let k=0,passes=frameCost>27||e.age>.8?3:6;k<passes;k++){
  for(let [i,j,L] of e.bones){let a=P[i],b=P[j],x=b.x-a.x,y=b.y-a.y,d=Math.max(.001,Math.hypot(x,y)),q=(d-L)/d*.5;a.x+=x*q;a.y+=y*q;b.x-=x*q;b.y-=y*q}
  for(let p of P){p.y=Math.min(p.y,e.y-p.r);p.x=clamp(p.x,5,finish+72)}
 }
 for(let p of P){
  let ground=p.y>=e.y-p.r-.001;
  if(ground)max=Math.max(max,p.vy);
  p.vx=(p.x-p.X)/dt*(ground?.75:.995);p.vy=ground?-Math.max(0,p.vy)*(iBounce(p)):(p.y-p.Y)/dt
 }
 e.x=P[0].x;e.fall=Math.min(1,e.age*1.45);
 if(!e.landed&&max>155){e.landed=true;let power=Math.min(1.6,max/300);emit(e.x,e.y,round(15*power),'#e8bd9f99',power);jolt(.52*power,-e.dir);thump(.45*power,e.x)}
}
function ragDraw(e){
 let pts=e.joints,shirt=['#a84c34','#3e7773','#77608c','#7a6b42'][e.id%4],skin=e.id%2?'#a56243':'#dc9265';
 g.save();g.translate(-cam,0);
 function limb(i,j,color,width){let a=pts[i],b=pts[j];stroke(ink,width+2,a.x,a.y,b.x,b.y);stroke(color,width,a.x,a.y,b.x,b.y)}
 for(let i of [3,5]){limb(0,i,'#41475a',9);limb(i,i+1,'#45455e',8);let p=pts[i+1];stroke('#261d2e',7,p.x,p.y,p.x+e.dir*6,p.y-2);stroke(white,1,p.x,p.y+3,p.x+e.dir*7,p.y)}
 limb(0,1,shirt,19);limb(0,1,'#422f38',1);
 for(let i of [7,9]){limb(1,i,shirt,8);limb(i,i+1,shirt,7);oval(pts[i+1].x,pts[i+1].y,4,4,skin)}
 let h=pts[2],b=pts[1];g.translate(h.x,h.y);g.rotate(Math.atan2(h.y-b.y,h.x-b.x)+Math.PI/2);
 oval(0,0,9,11,'#412937');oval(0,-2,8,7,skin);stroke(ink,5,-8,-7,8,-7);stroke(shirt,2,-9,-6,9,-6);
 for(let s of [-4,4]){stroke(white,1,s-1,-3,s+1,0);stroke(white,1,s-1,0,s+1,-3)}g.restore()
}
