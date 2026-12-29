// Street objects share simulation coordinates with enemies and use local block offsets.
function setPieces(start,number){
 const pieces=[];
 function put(type,x,y,width=17,height=28){pieces.push({kind:6,type,x:start+x,y,width,height,age:0,vx:0,number})}
 put('stop',206,175,55,84);put('stop',1070,175,55,84);
 put(number%2?'milk':'bell',number%2?505:395,number%2?237:211,9,21);
 put(number%2?'yarn':'ghost',925,number%2?219:254,11,19);
 put('bag',183,220);put('mesh',267,177,24,47);put('roof',359,177,86,47);
 put('balcony',530,177,43,61);put('pipe',620,177,9,56);put('roof',716,177,86,56);
 put('cart',305,249);put('hydrant',441,221);put('can',550,264);
 put('car',715,219,56,49);put('fence',869,243,31,39);
 put('window',991,175,44,59);put('drain',1075,221,25,2);put('flock',1140,257);
 return pieces
}
function support(p){
 return boxs.find(o=>parkSurface(o)&&abs(o.x-p.x)<=o.width+3&&abs(o.y-p.y)<19)
}
function parkSurface(o){return o.type==='roof'||o.type==='balcony'}
function climbable(p){
 return boxs.find(o=>['pipe','mesh','fence','window'].includes(o.type)&&!o.broken&&abs(p.x-o.x)<o.width+16&&abs(p.y-o.y)<23)
}
function trick(k,p){
 const [a,b]=axes();
 if(k==='jump'){
  let wall=climbable(p);
  if(wall&&p.z>0&&!p.wallUsed){
   p.wallUsed=true;p.v=318;p.kick=.16;p.launch=abs(a)>.25?Math.sign(a):p.x<wall.x?-1:1;
   reward(p.x,p.y-61,wall.type==='pipe'?'PIPE!':wall.type==='mesh'?'CLIMB!':'WALL!',80);return true
  }
  if(p.floor){p.floor=null;p.v=280;sound(250,680);return true}
 }
 if(k==='dash'&&p.dash<=0&&b>.52&&!p.z){
   p.slide=.34;p.dash=dashDelay;p.dx=abs(a)>.2?Math.sign(a):p.dir;p.dy=0;p.dodge=false;
   cue(203,41,.09,.26);return true
 }
 return false
}
// A resting actor must complete the rise before moving or causing contact damage.
function restWeight(e){
 if(e.dead||!e.pose||e.pose==='stand')return 0;
 const u=e.rise||0;return 1-u*u*(3-2*u)
}
function startleHeight(e){
 return e.rider&&!e.dead&&e.rise>0&&e.rise<1?sin(e.rise*Math.PI)*(e.elder?5:12):0
}
function streetNoise(o){
 for(const e of foes){
   if(e.dead||e.rider||abs(e.x-o.x)>172||abs(e.y-o.y)>95)continue;
   e.lure={x:o.x,y:o.y,until:run.time+.85+.08*(e.id%3)}
 }
}
function reactToStreet(e,p,dt,dx,dy,d){
 const distracted=e.lure&&run.time<e.lure.until;
 const scary=!!(p.power||run.fury);
 if(!scary)e.spooked=false;
 if(e.rise<1){
   if(!e.waking&&d>124&&!distracted)return true;
   e.waking=true;
   e.rise=Math.min(1,e.rise+dt/(e.pose==='lie'?.44:.28));
   return true
 }
 if(scary&&!e.spooked&&d<101){
   e.spooked=true;e.fleeUntil=run.time+.43+.05*(e.id%3)
 }
 const retreat=run.time<e.fleeUntil;
 if(!retreat&&(!distracted||d<42))return false;
 const x=retreat?-dx:e.lure.x-e.x,y=retreat?-dy:e.lure.y-e.y;
 const len=Math.hypot(x,y);
 if(len>3){
   const step=dt*(retreat?84:62)/len;
   e.dir=Math.sign(x)||e.dir;e.x=clamp(e.x+x*step,finish+72-LENGTH,finish+48);
   e.y=clamp(e.y+y*step,174,280);e.step+=dt*13;e.lean=e.dir
 }
 return true
}
function scatter(e,p,dt,d){
 if(!e.flee){
   if(d>88&&!(p.swing>0&&d<150))return;
   e.flee=true;e.dir=e.x>=p.x?1:-1;e.delay=.055*e.seat;
   e.lane=[179,235,269][e.seat]
 }
 if((e.delay-=dt)>0||e.gone)return;
 if(e.rise<1){
   e.rise=Math.min(1,e.rise+dt/(e.elder?.32:.24));
   if(e.rise<1)return
 }
 if(p.x*e.dir>e.x*e.dir+12)e.dir*=-1;
 const speed=e.elder?54:103+e.seat*10;
 e.x+=dt*e.dir*speed;e.y=ease(e.y,e.lane,3.7,dt);e.step+=dt*(e.elder?8:14+e.seat);e.lean=e.dir;
 if(e.x>finish+70||e.x<finish-LENGTH||d>390)e.gone=true
}
function dentCar(o,dir,force,direct){
 if(o.wrecked||(!direct&&run.time<(o.cool||0)))return;
 if(!o.damage)streetNoise(o);
 o.cool=run.time+.095;
 const before=o.damage||0;
 o.damage=Math.min(10,before+(force>=1.5?2:1));o.kick=.17;o.side=dir;
 const glass=before<4&&o.damage>=4,done=o.damage===10;
 o.height=done?7:53-o.damage*4;
 const x=o.x-dir*26;
 punch(x,o.y-o.height*.6,done?2:force,dir);
 burstAt(x,o.y-o.height,glass?'#9dfaff':'#ffac48',done?26:12,o.y,force,dir);
 swish(force,x,glass?5200:1500);cue(glass?2460:450,glass?630:83,.12,.18,x);
 gainFury(3);
 if(done){
   o.wrecked=true;raiseHeat(14);scrapAward(1);run.wrecks=(run.wrecks||0)+1;
   emit(o.x,o.y-6,24,gold,1.5);reward(o.x,o.y-44,'TOTALLED',1000);
   say('SCRAP METAL   +1 SHIELD');run.level[2]++
 }else reward(o.x,o.y-o.height-8,glass?'GLASS':o.damage>=7?'CRUSH':'DENT',glass?150:45)
}
function strike(o,dir,force,direct=false){
 if(o.type==='milk'||o.type==='bell'||o.type==='yarn'||o.type==='ghost')return;
 if(o.type==='hydrant'&&o.broken&&!o.past){
   if(o.demolished||o.age<.09)return;
   o.demolished=true;raiseHeat(7);o.spray=1.35;
   burstAt(o.x,o.y-12,'#ca3531',24,o.y,1.6,dir);
   punch(o.x,o.y-8,1.55,dir);streetNoise(o);
   reward(o.x,o.y-18,'DEMOLITION',175);gainFury(5);return
 }
 if(o.type==='car'&&!o.past){dentCar(o,dir,force,direct);return}
 if(o.broken||o.past||o.vx||parkSurface(o)||['mesh','pipe','drain','stop'].includes(o.type))return;
 if(['window','fence','hydrant','cart','can'].includes(o.type))streetNoise(o);
 const colors={bag:'#877ca2',fence:'#c68651',window:'#abffff',hydrant:'#52bcff',car:'#ff9e47',flock:'#c4c0d2'};
 if(o.type==='cart'||o.type==='can'){
  o.vx=dir*(o.type==='cart'?410:318)*force;o.life=2.25;o.hits=new Set();thump(.6,o.x);return
 }
 o.broken=true;o.age=0;gainFury(3);
 const col=colors[o.type]||gold;
 if(o.type!=='flock'){
   burstAt(o.x,o.y-o.height*.66,col,24,o.y,force,dir);
   emit(o.x,o.y-16,16,col,force,dir,o.y);swish(force,o.x,o.type==='window'?4800:o.type==='fence'?1100:700);
   if(o.type==='window')cue(3500,820,.11,.33,o.x);else thump(force,o.x)
 }else cue(465,221,.07,.18,o.x);
 reward(o.x,o.y-o.height-12,({window:'CRASH',car:'ALARM',hydrant:'SPLASH',bag:'POP',flock:'FLUSH',fence:'TIMBER'})[o.type],60)
}
function impactEnemy(e,dir,power,title,quiet=false){
 if(e.dead)return;
 knockout();e.dead=true;e.dir=-dir;e.fall=e.step=e.stun=0;e.start=e.x;e.big=false;
 ragStart(e,dir,power);if(!quiet)punch(e.x,e.y-30,power,dir);reward(e.x,e.y-66,title,135)
}
function streetTick(dt,p,b,oldZ,fall){
 run.bell=Math.max(0,(run.bell||0)-dt);
 if(p.dive&&(!p.z||p.dive.left<=0)){
   p.dive=null;p.swing=0;
   for(const e of foes)if(!e.dead&&!e.untargetable&&Math.hypot(e.x-p.x,e.y-p.y)<32){
     impactEnemy(e,p.dir,1.4,'POUNCE!');p.v=210;p.z=2;break
   }
 }
 if(p.thrown){
   p.thrown=Math.max(.01,p.thrown-dt*2.7);
   if(!p.z){p.thrown=0;p.squash=.27;p.tilt=0;emit(p.x,p.y,9,'#ffdb92',.8)}
 }
 const floor=support(p);
 if(p.v<=0&&floor&&oldZ>=floor.height-1&&p.z<=floor.height){
   if(!floor.visited){floor.visited=true;reward(p.x,p.y-floor.height-35,floor.type==='roof'?'ROOFTOP':'BALCONY',125)}
   p.z=floor.height;p.v=0;p.floor=floor;run.air=0;p.wallUsed=false
 }else p.floor=null;
 if(p.z>16&&!p.floor&&b>.6&&p.v<130&&!p.slide){p.slam=true;p.v=-560}
 if(p.slam&&(!p.z||p.floor)){
   p.slam=false;punch(p.x,p.y-15,1.4,p.dir);p.squash=.35;
   for(let o of boxs)if(o.kind===6&&abs(p.x-o.x)<79&&abs(p.y-o.y)<42)strike(o,p.dir,1.25);
   for(let e of foes)if(abs(e.x-p.x)<68&&abs(e.y-p.y)<38)impactEnemy(e,Math.sign(e.x-p.x)||1,1.3,'SLAM')
 }
 if(!p.z)p.wallUsed=false;
 instinct(dt,p);
 for(let o of boxs){
   if(o.kind!==6)continue;
   let dx=abs(o.x-p.x),dy=abs(o.y-p.y);
   if(o.type==='milk'||o.type==='bell'||o.type==='yarn'||o.type==='ghost'){
     if(dx<28&&dy<26&&p.z<32){
       if(o.type==='yarn'){
         for(const e of foes)if(!e.dead&&!e.rider&&Math.hypot(e.x-p.x,e.y-p.y)<185){
           e.boundUntil=run.time+3;e.stun=Math.max(e.stun,3);e.windup=0;e.rush=e.lure=null
         }
         o.spent=true;emit(o.x,o.y-12,14,'#ff85c9',1);cue(860,230,.15,.23)
       }else if(o.type==='ghost'){
         run.ghostUntil=run.time+5;p.inv=Math.max(p.inv,5);
         o.spent=true;emit(o.x,o.y-12,14,mint,1);cue(490,1590,.19,.19)
       }else if(o.type==='milk'){
         run.milkGuard=p.hp>=4;
         if(run.milkGuard)run.level[2]++;else p.hp++;
         run.milkUntil=run.time+1.5;
         o.spent=true;emit(o.x,o.y-18,15,run.milkGuard?mint:white,.85);cue(270,590,.15,.15)
       }else if(o.type==='bell'){
         run.bell=8;o.spent=true;emit(o.x,o.y-18,14,gold,.8);cue(1720,1280,.14,.32)
       }
     }
     continue
   }
   if(run.tank&&p.dash>dashDelay-dashTime&&dx<32&&dy<22&&p.z<22){
     if(o.type!=='car'||!o.rammed)strike(o,p.dir,1.5);
     o.rammed=true
   }else o.rammed=false;
   if(o.type==='car'){
     o.kick=Math.max(0,(o.kick||0)-dt);
     if(!o.alarm&&!o.wrecked&&(o.damage||dx<43&&dy<15&&!p.slide&&p.z<16)){
       o.alarm=true;o.age=0;cue(770,505,.1,.2,o.x);
     }
     if(o.alarm&&!o.wrecked&&o.age<2.2){
       o.age+=dt;
       if(Math.floor(o.age*4)!==Math.floor((o.age-dt)*4))cue(850,490,.1,.2,o.x)
     }
     if(o.damage>=6&&!o.wrecked&&Math.random()<dt*6)emit(o.x+34,o.y-o.height,1,'#67727f',.6)
   }
   if(o.type==='flock'&&dx<57&&dy<40)strike(o,p.dir,1);
   if(o.type==='bag'&&!o.broken&&dx<20&&dy<16&&oldZ>14&&p.z<=14&&fall>0){
     strike(o,p.dir,1);p.v=390;p.z=15;run.air=0;
   }
   if(o.type==='car'&&dx<42&&dy<16&&!o.passed&&p.slide>0){o.passed=true;reward(o.x,o.y-56,'LOW RIDER',160)}

   if(o.broken){
     o.age+=dt;
     if(o.demolished){o.spray-=dt;if(o.spray<=0)o.spent=true}
     if(o.type==='hydrant'&&(o.demolished?o.spray>0:o.age<3)){
       if(Math.random()<dt*50)emit(o.x,o.y-20-Math.random()*60,3,'#87e6ff',.85);
       for(let e of foes)if(!e.dead&&abs(e.x-o.x)<22&&abs(e.y-o.y)<25)e.stun=.45
     }

   }
   if(o.vx){
     o.x+=o.vx*dt;o.age+=dt;o.life-=dt;o.vx*=Math.exp(-dt*.76);
     for(let e of foes)if(!e.dead&&!o.hits.has(e)&&abs(e.x-o.x)<31&&abs(e.y-o.y)<25){
       o.hits.add(e);impactEnemy(e,Math.sign(o.vx),.8+abs(o.vx)/440,'BOWLED');o.vx*=.82
     }
     for(let q of boxs)if(q!==o&&q.kind===6&&!q.vx&&abs(q.x-o.x)<25&&abs(q.y-o.y)<23)strike(q,Math.sign(o.vx),1)
     if(o.life<0||o.x>finish||o.x<finish-LENGTH)o.spent=true
   }
 }
 if(foes.some(e=>e.gone))foes=foes.filter(e=>!e.gone);
 if(boxs.some(o=>o.spent))boxs=boxs.filter(o=>!o.spent);
 for(let e of foes)if(e.dead&&e.age<.5&&!e.chainHit&&abs(e.joints[0].vx)>85){
   const other=foes.find(v=>!v.dead&&abs(v.x-e.x)<21&&abs(v.y-e.y)<18);
   if(other){e.chainHit=true;impactEnemy(other,Math.sign(e.joints[0].vx),1,'DOMINO')}
 }
}
function haunt(dt){
 const d=cat.x-(finish+72-LENGTH);
 run.sighting=!run.beast&&district%5===2&&d>635&&d<990?finish-204:null;
 const kittensNearby=d>967&&d<1180;
 run.quiet=kittensNearby&&(run.hunt!=null||foes.some(e=>!e.dead&&abs(e.x-cat.x)<105));
 if(kittensNearby&&!run.quiet&&run.time>=(run.callAt||0)){
   cue(690,1010,.047,.21,finish);run.callAt=run.time+.77
 }
 if(run.sighting&&run.whisperBlock!==district){run.whisperBlock=district;whisper(cat.x+127)}

 run.dread=run.hunt==null?0:run.warning?clamp((d-140)/265,0,1):1;
 if(run.warning&&!run.called){run.called=true;distantCall(true,cat.x+145)}
 if(!run.warning)run.called=false;
 if(run.warning)run.hunt=finish+72-LENGTH+370+(d-140)*.36;
 if(run.hunt!=null){
  const phase=Math.floor(d/138);
  if(phase!==run.lastPhase){run.lastPhase=phase;if(phase===4||phase===7)distantCall(false,cat.x-106);cue(92,28,.13,.5,cat.x-90);if(phase%2)cue(1100,222,.032,.68,cat.x+140)}
 }
}
function flatProp(o,x,y){
 if(o.broken&&o.type!=='car'&&o.type!=='hydrant')return;
 if(o.type==='hydrant'&&o.broken){
   if(!o.demolished)r(x-6,y-15,12,15,'#c43329');
   if(o.demolished||o.age<3)stroke('#8ddfff',2,x,y,x,y-32,x+9,y-19);
   return
 }
 if(o.type==='yarn'){oval(x,y-12,10,10,'#de448a');for(let k=0;k<3;k++)stroke('#ffb3d6',2,x-7,y-10+k*3,x+6,y-18+k*3);return}
 if(o.type==='ghost'){oval(x,y-9,8,6,mint);for(let k=-1;k<=1;k++)oval(x+7*k,y-19+3*abs(k),3,4,white);return}
 if(o.type==='milk'){r(x-6,y-18,12,18,white);r(x-6,y-13,12,6,'#3986db');r(x-4,y-22,8,4,white);return}
 if(o.type==='bell'){oval(x,y-11,8,9,gold);r(x-10,y-6,20,3,gold);return}
 const h=o.height,W=o.width;
 r(x-W,y-h,W*2,h,'#253146');
 r(x-W,y-h,W*2,3,parkSurface(o)?mint:o.type==='hydrant'?red:gold);
 if(o.type==='window')r(x-W+4,y-h+5,W*2-8,h-10,'#508797');
 if(o.type==='car'){
   r(x-W,y-Math.min(h,15),W*2,Math.min(h,15),'#151324');
 }
}
