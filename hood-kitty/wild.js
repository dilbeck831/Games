// Specials share one slot. Tank and Shadow keep their independent controls.
const moves={
 berserk:['RIP','Savage spin','Sweeps both sides and smashes props',210],
 electric:['STORM','Storm','Lightning leaps between five targets',1270],
 celestial:['SUN','Sun pillar','A delayed strike grants brief cover',860],
 necro:['PACK','Grave pack','Ghost cats and rats hunt moving targets',370],
 vampire:['POOP','Litter Box','Turn and spray up to four foes for a heart',520],
 plague:['FARTS','Farts','Blast a lingering stink cloud that spreads to nearby foes',155],
 tank:['BOOM','Bazooka','Lob bombs with B or hold to fire',200],
 shadow:['BLINK','Night slash','Blink through a lane of enemies with N',700]
};
function fieldGuide(){
 return '<br>Hold the colored attack or M. Tap Swap or Q to change it. Bazooka and Blink keep their own buttons.<br>'+forms.map(f=>{
 const m=moves[f.flag];
 return '<b style="color:'+f.color+'">'+(run[f.flag]?'★ ':'')+f.name+' · '+m[1]+'</b><br>'+f.pair.map(i=>perks[i][0]).join(' + ')+'<br>'+m[2]
 }).join('<br>')+'<br>Jump or leave the orange rings. The Rat King resurfaces in the marked spot. The Golem slams twice at half health. Mother Crow sweeps the orange lane twice at half health. Jump, climb, or sidestep, then strike when she lands.<br>'
}
function switchMove(){
 if(mode!=='play'||!run.moves.length)return;
 run.active=run.moves[(run.moves.indexOf(run.active)+1)%run.moves.length];
 say(moves[run.active][1].toUpperCase());moveUI()
}
function moveUI(){
 const a=$('#special'),b=$('#swap'),id=run.active;
 const hide=mode!=='play'||!id;
 if(a.hidden!==hide)a.hidden=hide;
 const single=hide||run.moves.length<2;
 if(b.hidden!==single)b.hidden=single;
 if(!id||a.move===id)return;
 a.move=id;a.textContent=moves[id][0];a.title=moves[id][1];a.style.borderColor=forms.find(f=>f.flag===id).color;
 a.style.color=a.style.borderColor
}
function nearest(x,y,max,prefer=0){
 let best,score=max;
 for(const e of foes){
  if(e.dead||e.past||e.untargetable)continue;
  const d=Math.hypot(e.x-x,(e.y-y)*1.35);
  if(d>max)continue;
  const value=d+(prefer&&(e.x-x)*prefer<0?58:0);
  if(!best||value<score){score=value;best=e}
 }
 return best
}
function bossAt(x,radius,power){
 if(run.hunt==null||run.warning||run.buried||abs(run.hunt-x)>radius)return false;
 hitSpirit({x,y:cat.y,dir:cat.dir},null,radius,power);return true
}
function effect(type,x,y,X,Y,color,duration,extra={}){
 if(run.effects.length>=48)run.effects.shift();
 run.effects.push({type,x,y,X,Y,color,born:run.time,duration,...extra})
}
function nightSlash(x,y,X,Y){
 effect('shade',x,y,X,Y,'#bc8cff',.34,{dir:cat.dir,size:cat.size,z:cat.z});
 const dx=X-x,dy=Y-y;
 for(const e of foes){
  if(e.dead||e.untargetable)continue;
  const u=clamp(((e.x-x)*dx+(e.y-y)*dy)/(dx*dx+dy*dy||1),0,1);
  if(Math.hypot(e.x-x-u*dx,e.y-y-u*dy)<26)impactEnemy(e,Math.sign(dx)||cat.dir,1.2,'SHADE')
 }
 bossAt((x+X)/2,abs(dx)/2+24,2)
}
function specialCast(){
 const id=run.active,p=cat;
 if(mode!=='play'||!id||!run[id])return;
 const color=forms.find(f=>f.flag===id).color;
 const boss=run.hunt!=null&&!run.warning&&!run.buried&&abs(run.hunt-p.x)<205;
 const e=nearest(p.x,p.y,210,p.dir);
 const X=boss?run.hunt:e?.x??p.x+120*p.dir,Y=boss?p.y:e?.y??p.y;
 if(id==='plague'||id==='vampire')comicBurst(id==='vampire',p.x);else cue(moves[id][3],1450,.12,.16,p.x);
 if(id==='berserk'){
  p.swing=.24;p.spin=true;p.slashDir=p.dir;p.fierce=true;
  wave(p.x,p.y,run.fury?137:100,color,1.6);bossAt(p.x,100,3);
  for(const o of boxs)if(o.kind===6&&Math.hypot(o.x-p.x,o.y-p.y)<87)strike(o,Math.sign(o.x-p.x)||p.dir,1.65,true)
 }else if(id==='electric'){
  let x=p.x,y=p.y;
  if(boss){effect('bolt',x,y,X,Y,color,.23);bossAt(X,20,2);x=X}
  for(let k=0;k<(run.fury?8:5);k++){
   const target=nearest(x,y,k?110:215);
   if(!target){if(!k&&!boss)effect('bolt',x,y,X,Y,color,.22);break}
   effect('bolt',x,y,target.x,target.y,color,.23);
   x=target.x;y=target.y;impactEnemy(target,p.dir,1,'STORM',k>0)
  }
 }else if(id==='celestial'){
  effect('sun',p.x,p.y,X,Y,color,.33,{z:p.z,size:p.size,dir:Math.sign(X-p.x)||p.dir});p.inv=Math.max(p.inv,.32)
 }else if(id==='necro'){
  for(let i=0;i<(run.fury?6:3);i++)effect('pack',p.x-i*p.dir*14,clamp(p.y+(i%3-1)*22,174,280),X,Y,color,1.45,{rat:i%2,dir:p.dir})
 }else rearBurst(p,id,X,Y)
}
function wildTick(dt){
 while(run.scrap.length&&run.time-run.scrap[0].born>.88)run.scrap.shift();
 if(run.heldMove&&run.time>=run.heldMove.next){specialCast();run.heldMove.next=run.time+.31}
 for(const e of foes){
  if(e.dead)continue;
  if(e.splatted<=run.time||e.infected<=run.time){
   if(e.infected&&e.spread){
    for(const o of foes)if(!o.dead&&!o.infected&&Math.hypot(e.x-o.x,e.y-o.y)<62)o.infected=run.time+.3
   }
   emit(e.x,e.y-22,6,e.splatted?'#9e542b':'#c5ff43',.7);
   impactEnemy(e,Math.sign(e.x-cat.x)||1,1,e.splatted?'SPLAT':'STINK')
  }
 }
 const list=run.effects;
 for(let i=list.length-1;i>=0;i--){
  const q=list[i],age=run.time-q.born;
  let done=age>=q.duration;
  if(q.type==='pack'){
   const e=nearest(q.x,q.y,260);
   const X=run.hunt!=null&&!run.warning&&!run.buried&&abs(run.hunt-q.x)<180?run.hunt:e?.x??q.x+q.dir*99;
   const Y=X===run.hunt?cat.y:e?.y??q.y;
   const d=Math.hypot(X-q.x,Y-q.y),u=Math.min(1,dt*305/(d||1));
   q.dir=Math.sign(X-q.x)||q.dir;q.x+=(X-q.x)*u;q.y+=(Y-q.y)*u;
   if(bossAt(q.x,16,1))done=true;
   else if(e&&d<23){impactEnemy(e,q.dir,1,'PACK');done=true}
  }
  if(q.type==='fog'){
   for(const e of foes)if(!e.dead&&!e.infected&&Math.hypot(e.x-q.X,(e.y-q.Y)*1.35)<65){
    e.infected=run.time+.24;e.spread=true
   }
  }
  if(!done)continue;
  if(q.type==='echo'){
   let n=0;
   for(const e of foes){
    if(e.dead||e.untargetable)continue;
    if(q.aim?directedHit(q,e,q.aim):abs(e.x-q.x)<q.reach&&abs(e.y-q.y)<q.depth)
     impactEnemy(e,Math.sign(e.x-q.x)||q.dir,1.1,'ECHO',n++>0)
   }
   bossAt(q.x,q.reach,1)
  }
  if(q.type==='sun'){wave(q.X,q.Y,78,q.color,1.45);bossAt(q.X,78,3)}
  if(q.type==='gas'){
   q.type='fog';q.born=run.time;q.duration=2.1;bossAt(q.X,65,2);continue
  }
  list.splice(i,1)
 }
}
function critter(species,x,y,id){
 return {species,x,y,kind:2,stun:0,dir:-1,step:0,id,rise:1,pose:'stand'}
}
function swarm(x,y,n){
 for(let j=0;j<n&&foes.length<45;j++)foes.push(critter('rat',x+(j%2?45:-45),clamp(y+(j-1)*33,174,280),foes.length+100))
}
function bossTick(dt){
 const now=run.time,king=run.beast==='king',half=run.spiritHP<=run.maxHP/2;
 if(half&&!run.split){
  run.split=true;
  if(king)swarm(run.hunt,cat.y,3);
  else burstAt(run.hunt,cat.y-68,'#ff9e52',20,cat.y,1.4)
 }
 if(!run.mark&&now>=run.nextSmash){
  run.mark={x:cat.x,y:cat.y,at:now+(king?.82:.68),again:!king&&half};
  run.buried=king;cue(240,64,.23,.23)
 }
 const m=run.mark;
 if(!m||now<m.at)return;
 if(king){run.hunt=m.x;run.buried=false;swarm(m.x,m.y,2)}
 const R=king?52:73;
 run.pulses.push({x:m.x,y:m.y,radius:R,color:'#ff793f',born:now});thump(1.4,m.x);
 if(Math.hypot(cat.x-m.x,(cat.y-m.y)*1.6)<R&&cat.inv<=0&&!cat.power&&!run.fury&&cat.dash<=0&&cat.z<18){
  cat.inv=1.4;juice.red=.46;
  if(run.level[2])run.level[2]--;else{run.hurt=true;cat.hp--;survive()}
 }
 run.mark=m.again?{x:cat.x,y:cat.y,at:now+.55,again:false}:null;
 run.nextSmash=now+(half?1.75:2.6);run.stagger=.6
}
function wildDraw(project){
 drawFlight(project);
 const m=run.mark;
 if(m&&run.hunt!=null){
  const [x,y]=project(m.x,m.y),[X]=project(m.x+(run.beast==='king'?52:73),m.y),r=abs(X-x);
  oval(x,y,r,r*.45,'#ff561044');
  for(const ratio of [1,clamp(1-(m.at-run.time)*1.25,0,1)]){
   g.beginPath();g.ellipse(x,y,r*ratio,r*.45*ratio,0,0,Math.PI*2);g.strokeStyle='#ffb045';g.lineWidth=2;g.stroke()
  }
 }
 for(const q of run.effects){
  const [x,y]=project(q.x,q.y),[X,Y]=project(q.X,q.Y),u=clamp((run.time-q.born)/q.duration,0,1),c=q.color;
  if(q.type==='pack'||q.type==='echo'){
   g.save();if(q.type==='echo'){g.globalAlpha=.8;g.translate(q.dir*22*u,-10)}
   g.translate(x,y-10-abs(sin(t*14))*6);g.scale(q.dir*(q.rat?.72:1),q.rat?.72:1);
   halo(0,0,29,20,'#54ff8788');oval(0,0,13,6,c);oval(11,-5,7,7,c);
   if(q.rat)oval(8,-10,4,4,white);else shape(c,5,-6,6,-17,14,-8,18,-15,18,-4);
   stroke(c,2,-9,1,-19,-4,-25,-10+sin(t*18)*5);oval(14,-6,1.5,2,ink);g.restore()
  }else if(q.type==='fog'){
   for(let j=0;j<5;j++)halo(X+(j-2)*21,Y-13-6*sin(t*6+j),32,24,c+'88')
  }else if(q.type==='sun'){
   pathBlur(q,project,u);stroke('#ffb63488',8+u*16,X,0,X,Y);stroke(white,2+u*5,X,0,X,Y);oval(X,Y,29*u,9*u,c)
  }else if(q.type==='bolt'){
   const path=[];for(let j=0;j<=8;j++)path.push(x+(X-x)*j/8,y-26+(Y-y)*j/8+(j%2?sin(t*51+j)*13:0));
   stroke('#3877ed',6,...path);stroke(c,2,...path)
  }else if(q.type==='shade'){
   pathBlur(q,project,u)
  }else drawBurst(q,x,y,X,Y,u)
 }
}
function flatCritter(o,x,y){
 const dog=o.species==='dog';
 g.save();g.translate(x,y);g.scale(o.dir*(dog?1.6:1),dog?1.6:1);
 const c=o.undead?'#ebe3cc':dog?'#ab6035':'#81738e';
 oval(0,-9,14,8,c);oval(12,-14,8,7,c);oval(10,-21,4,4,dog?ink:'#fca5a5');oval(16,-15,2,2,red);
 stroke(c,2,-10,-8,-25,-12+sin(t*10)*4);g.restore()
}

// Three non-boss streets per ten blocks. Preview and active street share a rotation.
function neighborhood(n){
 const slot=[2,9,1].indexOf(n%10);
 if(n===1||slot<0)return '';
 const round=Math.floor((n-2)/10);
 const shift=Math.floor(rnd(run.seed+round*101)*3);
 return ['Dog Day','Infestation','Feeding Frenzy'][(slot+shift)%3]
}
function populateEvent(n,start,foods,foes){
 const name=neighborhood(n);
 if(name==='Dog Day'){
  for(let i=0;i<5;i++){
   const dog=critter('dog',start+285+i*192,i%2?268:184,120+i*3);
   dog.patrol=dog.x;foes.push(dog)
  }
 }else if(name==='Infestation'){
  for(let i=0;i<12;i++)foes.push(critter('rat',start+244+72*i,182+i%3*44,130+i))
 }else if(name==='Feeding Frenzy'){
  for(const f of foods.slice())for(const side of [-1,1])
   foods.push({...f,x:f.x+side*32,y:clamp(f.y+side*24,174,280)});
  // Triple the base attackers in Classic as well as Rampage.
  if(!rampage)for(const e of foes.slice())if(!e.species)
   for(let i=1;i<=2;i++)foes.push({...e,id:foes.length,armor:false,x:e.x+35*i,y:i===1?220:454-e.y})
 }
}
function crowTick(dt){
 const now=run.time,half=run.spiritHP<=run.maxHP/2;
 if(!run.flight){
  run.hunt=ease(run.hunt,cat.x-85,6,dt);
  run.birdY=ease(run.birdY,cat.y,6,dt);
  run.altitude=ease(run.altitude,now<run.grounded?9:78,14,dt);
  if(now<run.nextSmash)return;
  run.flight={x:cat.x,y:cat.y,start:now,dir:1,second:half};
  cue(1250,250,.28,.24)
 }
 const f=run.flight,age=now-f.start;
 const u=clamp((age-.64)/.54,0,1);
 run.hunt=f.x+f.dir*(u*300-150);
 run.birdY=f.y;
 run.altitude=10+80*(1-sin(u*Math.PI));
 if(!f.hit&&u>.25&&u<.75&&abs(cat.x-run.hunt)<36&&abs(cat.y-f.y)<23&&cat.z<34&&cat.dash<=0&&!cat.power&&!run.fury&&cat.inv<=0){
  f.hit=true;cat.inv=1.4;juice.red=.55;thump(1.45,cat.x);
  if(run.level[2])run.level[2]--;else{run.hurt=true;cat.hp--;survive()}
 }
 if(u<1)return;
 if(f.second){
  run.flight={x:cat.x,y:cat.y,start:now,dir:-1,second:false};
  cue(1490,360,.21,.25);return
 }
 run.flight=null;run.grounded=now+1.25;run.nextSmash=now+2.2;
 run.hunt=cat.x-38;run.altitude=9;run.birdY=cat.y;
 burstAt(run.hunt,cat.y-18,'#a496ff',10,cat.y,.65)
}
function drawFlight(project){
 const f=run.flight;
 if(!f||run.hunt==null)return;
 const a=project(f.x-f.dir*150,f.y),b=project(f.x+f.dir*150,f.y);
 const u=clamp((run.time-f.start)/.64,0,1);
 stroke('#ff833840',23,...a,...b);
 stroke('#ffbf65',2,...a,a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u);
 for(let i=1;i<5;i++){
  const [x,y]=project(f.x+f.dir*(60*i-150),f.y);
  stroke('#ffe9a4',2,x-4*f.dir,y-4,x+2*f.dir,y,x-4*f.dir,y+4)
 }
}
function shedParts(oldHP){
 for(const [i,limit] of [11,8,4].entries()){
  if(oldHP<=limit||run.spiritHP>limit)continue;
  for(const side of [-1,1])run.scrap.push({i,side,x:run.hunt,y:cat.y,born:run.time});
  burstAt(run.hunt,cat.y-64,'#ffab57',10,cat.y,1.35)
 }
}

// A short presentation-only pivot keeps steering, targeting and dash momentum intact.
function sprayPose(){
 const q=run.turn;
 if(!q||run.time>=q.end)return null;
 const weight=clamp(Math.min((run.time-q.start)/.075,(q.end-run.time)/.09),0,1);
 return {dir:q.dir,weight:weight*weight*(3-2*weight)}
}
function rearBurst(p,id,X,Y){
 const poop=id==='vampire',dir=Math.sign(X-p.x)||p.dir;
 const old=run.turn;
 run.turn={dir:-dir,start:old&&old.dir===-dir&&old.end>run.time+.08?old.start:run.time,end:run.time+.43};
 const x=p.x+dir*17*p.size,z=p.z+19*p.size;
 if(!poop){
  effect('gas',x,p.y,X,Y,'#baff49',.26,{z,dir});return
 }
 let count=0;
 const spray=(a,b)=>effect('litter',x,p.y,a,b,'#a45c2b',.36,{z,dir});
 for(const target of foes){
  const dx=target.x-p.x,dy=target.y-p.y;
  if(target.dead||target.past||target.untargetable||target.splatted||dir*dx< -12||Math.hypot(dx,dy*1.5)>130)continue;
  target.splatted=run.time+.36;target.stun=Math.max(target.stun,.4);
  spray(target.x,target.y);if(++count===4)break
 }
 const hit=run.hunt!=null&&(run.hunt-p.x)*dir>=-12&&bossAt(p.x,130,2);
 if(hit||count)p.hp=Math.min(4,p.hp+1);
 if(hit||!count)spray(p.x+dir*Math.min(130,abs(X-p.x)||90),Y)
}
function drawBurst(q,x,y,X,Y,u){
 const s=clamp((u-.21)/.79,0,1);
 if(!s)return;
 const a=x+(X-x)*s,b=y+(Y-y)*s-q.z*(1-s)-23*s;
 if(q.type==='gas'){
  for(let j=0;j<6;j++){
   const k=Math.max(0,s-j*.08),r=5+12*k;
   const cx=x+(X-x)*k,cy=y+(Y-y)*k-q.z*(1-k)-22*k+sin(j*4)*7;
   oval(cx,cy,r,r*.8,j%2?'#9dae3699':'#c8ed5eaa')
  }
  return
 }
 for(let j=-2;j<=2;j++){
  const v=clamp(s-.042*abs(j),0,1),h=sin(v*Math.PI);
  const cx=a-q.dir*(s-v)*abs(X-x)+j*4*s,cy=b-h*(18+j*10)+j*5*s;
  const r=4+(j===0?2:0);
  oval(cx,cy,r+1,r*.87+1,'#402219',j+h);
  oval(cx,cy-1,r,r*.87,'#975026',j+h);
  oval(cx-1,cy-2,1.8,1,'#e5a55e');
  oval(cx-8*q.dir,cy+4,1.4,1.2,'#f5c989')
 }
}
// Draw a bounded sequence of tinted cat silhouettes instead of blurring the HUD.
function pathBlur(q,project,u){
 const [x,y]=project(q.x,q.y),[X,Y]=project(q.X,q.Y);
 const sun=q.type==='sun',end=sun?Math.min(1,u*1.8):1;
 const n=steady||reduced?1:frameCost>30?4:9;
 const alpha=(1-u*u)*(sun?.63:.76);
 const from=y-q.z-17,to=Y-(sun?21:q.z+17);
 g.save();g.globalAlpha=alpha*.5;
 for(let j=-1;j<=1;j++)stroke(q.color,1.6,x,from+j*6,x+(X-x)*end,from+(to-from)*end+j*6);
 for(let j=0;j<n;j++){
  const f=j/n,v=end*f;
  g.save();g.globalAlpha=alpha*(.14+.7*f);
  g.translate(x+(X-x)*v,from+(to-from)*v);
  g.scale(q.dir*q.size,q.size);
  const c=q.color;
  oval(0,0,17,7,c);oval(14,-6,9,8,c);
  shape(c,7,-9,8,-19,14,-12,21,-18,21,-5);
  stroke(c,3,-11,-2,-24,-4,-32,-12);
  stroke(c,4,-10,2,-21,8);stroke(c,4,8,2,21,5);
  oval(18,-7,2,1.3,white);g.restore()
 }
 g.restore()
}
