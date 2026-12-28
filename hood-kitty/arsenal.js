// Everything here belongs to the current outing. Gate transitions clear only local effects.
const relics=[
 [6,'Thunder Paws','Land a jump to shock nearby enemies'],
 [14,'Tail of the Eclipse','Dash leaves a burning trail'],
 [24,'Freddy’s Claws','Claw fires a piercing blade'],
 [35,'Collar of Echoes','A ghost repeats each claw strike'],
 [48,'Bottomless Stomach','Each fish adds 2% size and reach, up to 30%'],
 [65,'Broken Halo','Revive once with two shields, even in Classic']
];
function loadout(){
 const names=forms.filter(f=>run[f.flag]).map(f=>f.name);
 return '<br><b>'+(run.event?run.event+' · ':'')+(names.join(' • ')||'Street Cat')+'</b><br>'+relics.map(([n,name,desc],i)=>
 (i===5&&run.haloSpent?'Spent · ':run.gear>i?'★ ':n+' KOs · ')+name+' — '+desc).join('<br>')+'<br>Legendary gear stacks until you go home.<br>'
}
function equipLegend(){
 const item=relics[run.gear];if(!item||run.kills<item[0])return;
 run.gear++;run.loot=item[1];cue(690,1760,.21,.24);emit(cat.x,cat.y-25,14,gold,1.1)
}
function specialUI(){
 for(const [key,flag] of [['rocket','tank'],['blink','shadow']]){
  const el=$('#'+key),hide=!run[flag]||mode!=='play';
  if(el.hidden!==hide)el.hidden=hide;

 }
}
function cast(key){
 if(mode!=='play')return;
 const p=cat,[a,b]=axes();
 if(key==='blink'){
  if(!run.shadow)return;p.dive=null;
  const x=p.x,y=p.y;
  p.x=clamp(x+95*(a||(!b?p.dir:0)),Math.max(22,finish-LENGTH-210),finish+12);
  p.y=clamp(y+78*b,174,280);p.dir=Math.sign(p.x-x)||p.dir;
  run.hiddenUntil=run.time+1.05;nightSlash(x,y,p.x,p.y);
  for(let j=0;j<=6;j++)emit(x+(p.x-x)*j/6,y+(p.y-y)*j/6-15,3,'#a784ef',.8);
  swish(1,p.x,660)
 }else{
  if(!run.tank)return;
  let target,best=-Infinity;
  for(const e of foes){
   if(e.dead||e.untargetable||e.past)continue;
   const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy*1.4);
   if(d>265||e.x<cam+6||e.x>cam+w-6)continue;
   const value=(dx*(a||(!b?p.dir:0))+dy*b)/Math.max(1,d)*90-abs(d-135)*.33+(e.windup?38:0);
   const score=value-(run.shells.some(q=>Math.hypot(q.X-e.x,q.Y-e.y)<72)?95:0);
   if(score>best){best=score;target=e}
  }
  const hunt=run.hunt!=null&&!run.warning&&!run.buried&&abs(run.hunt-p.x)<250&&(!a||(run.hunt-p.x)*a>=0);
  const X=hunt?run.hunt:target?.x??p.x+155*(a||(!b?p.dir:0)),Y=hunt?p.y:target?.y??clamp(p.y+100*b,174,280);
  p.dir=Math.sign(X-p.x)||p.dir;
  const launch=(x,y,arc)=>run.shells.push({x:p.x+p.dir*15,y:p.y,z:p.z+36,X:x,Y:y,born:run.time,dir:p.dir,arc});
  launch(X,Y,255+run.shells.length%3*39);
  if(run.fury){
   launch(X-p.dir*66,clamp(Y-39,174,280),180);
   launch(X+p.dir*66,clamp(Y+39,174,280),340)
  }
  swish(1.5,p.x,390);cue(198,56,.14,.26,p.x)
 }

}
function wave(x,y,radius,color,force){
 run.pulses.push({x,y,radius,color,born:run.time});
 let count=0;
 for(const e of foes){
  if(e.dead||e.past||e.untargetable||Math.hypot(e.x-x,(e.y-y)*1.35)>radius)continue;
  impactEnemy(e,Math.sign(e.x-x)||cat.dir,force,'BLAST',count++>0)
 }
 emit(x,y-17,18,color,1.5);burstAt(x,y-10,color,19,y,force);
 if(!count)thump(force,x)
}
function blade(p){
 if(run.gear>=3)run.blades.push({x:p.x,y:p.y,dir:p.dir,end:run.time+.35,last:run.time})
}
function arsenalTick(p,fast,landed){
 const now=run.time;
 if(run.fire&&now>=run.fire.next){cast('rocket');run.fire.next=now+.16}
 while(run.pulses.length&&now-run.pulses[0].born>=.32)run.pulses.shift();
 while(run.shells.length&&now-run.shells[0].born>=.42){
  const q=run.shells.shift();
  bossAt(q.X,92,2);wave(q.X,q.Y,92,'#ff9832',2.15);streetNoise({x:q.X,y:q.Y});
  for(const o of boxs)if(o.kind===6&&Math.hypot(o.x-q.X,(o.y-q.Y)*1.35)<83)strike(o,Math.sign(o.x-q.X)||q.dir,1.8,true)
 }
 if(landed&&run.gear){
  wave(p.x,p.y,61,'#69eaff',1.25);cue(1430,128,.13,.18,p.x)
 }
 if(run.gear>=2&&fast&&!run.wasFast){
  run.trail={x:p.x,y:p.y,X:p.x,Y:p.y,end:now+.65};run.trails.push(run.trail)
 }
 while(run.trails.length&&run.trails[0].end<=now)run.trails.shift();
 run.wasFast=fast;
 for(const l of run.trails){
  if(fast&&l===run.trail){l.X=p.x;l.Y=p.y}
  const dx=l.X-l.x,dy=l.Y-l.y;
  for(const e of foes){
   if(e.dead||e.untargetable)continue;
   const u=clamp(((e.x-l.x)*dx+(e.y-l.y)*dy)/(dx*dx+dy*dy||1),0,1);
   if(Math.hypot(e.x-l.x-u*dx,e.y-l.y-u*dy)<21)impactEnemy(e,Math.sign(dx)||p.dir,1,'ECLIPSE')
  }
 }
 while(run.blades.length&&run.blades[0].end<=now)run.blades.shift();
 for(const v of run.blades){
  const prev=v.x;v.x+=v.dir*520*(now-(v.last??now));v.last=now;
  for(const e of foes)if(!e.dead&&!e.untargetable&&abs(e.y-v.y)<24&&(e.x-prev)*v.dir>=-8&&(e.x-v.x)*v.dir<=8)impactEnemy(e,v.dir,1,'BLADE')
 }
 if(run.celestial&&now>=(run.graceAt||0)&&p.hp<4){
  p.hp++;p.inv=Math.max(p.inv,1.4);run.graceAt=now+15;emit(p.x,p.y-22,14,gold,1);cue(550,1100,.14,.22)
 }
}
function tactics(e,p,dt,dx,dy,m){
 const now=run.time;
 if(now<run.hiddenUntil){e.rush=null;e.windup=0;return true}
 if(district<2)return false;
 if(e.rush){
  const q=e.rush;e.windup=Math.max(0,q.go-now);
  if(e.windup)return true;
  const u=clamp((now-q.go)/.29,0,1);
  e.x=q.x+(q.X-q.x)*u;e.y=q.y+(q.Y-q.y)*u;e.step+=dt*24;
  if(u===1){e.rush=null;e.stun=.62}
  return false
 }
 if(e.species==='rat'){
  if(m<54)return false;
  const x=dx+(e.id%3-1)*25,y=clamp(p.y+((e.id+1)%3-1)*32,174,280)-e.y;
  const step=dt*118/Math.max(1,Math.hypot(x,y));
  e.x+=x*step;e.y+=y*step;e.dir=Math.sign(x)||1;e.step+=dt*18;return true
 }
 if(e.id%3===0&&m>86&&m<(e.species?201:175)&&now>=(e.species?run.dogAt||0:run.rushAt||0)&&!p.power&&!run.fury){
  e.dir=Math.sign(dx)||1;e.windup=.52;
  e.rush={x:e.x,y:e.y,X:p.x+clamp(p.vx*.32,-46,46)+e.dir*24,Y:clamp(p.y+p.vy*.32,174,280),go:now+.52};
  if(e.species){e.rush.Y=p.y;e.rush.go=now+.34;run.dogAt=now+2.5;run.rushAt=now+1.4}
  else run.rushAt=now+1.85;cue(340,680,.13,.14,e.x);return true
 }
 // Send wings to different intercept points, close normally at melee distance.
 if(m>49&&e.id%3){
  const x=dx+clamp(p.vx*.27,-36,36),y=clamp(p.y+(e.id%3===1?-26:26),174,280)-e.y;
  const step=dt*(58+stage*10)/Math.max(1,Math.hypot(x,y));
  e.x+=x*step;e.y+=y*step;e.dir=Math.sign(x)||1;e.step+=dt*13;e.lean=e.dir;return true
 }
 return false
}
function drawArsenal(project){
 const now=run.time;
 g.save();
 wildDraw(project);
 for(const e of foes)if(!e.dead&&e.boundUntil>now){
  const [x,y]=project(e.x,e.y);
  for(let j=0;j<3;j++)stroke('#ff85c9',2,x-13,y-6-j*5,x+12,y-12-j*4)
 }
 if(run.ghostUntil>now){
  const [x,y]=project(cat.x,cat.y);g.beginPath();g.ellipse(x,y-cat.z-20,34,30,0,0,Math.PI*2);g.strokeStyle='#a2ffebaa';g.lineWidth=2;g.stroke()
 }
 for(const e of foes)if(e.rush&&!e.dead&&e.windup>0){
  const a=e.rush,A=project(a.x,a.y),B=project(a.X,a.Y);
  stroke('#ff693d55',13,...A,...B);stroke('#ffba65',1.6,...A,...B)
 }
 for(const l of run.trails){
  const A=project(l.x,l.y),B=project(l.X,l.Y);
  g.globalAlpha=Math.min(1,(l.end-now)*3);
  stroke('#813aff99',13,...A,...B);stroke('#ffd1ff',2,...A,...B);g.globalAlpha=1
 }
 for(const v of run.blades){
  const [x,y]=project(v.x,v.y);
  for(let i=0;i<3;i++)stroke(i===1?white:'#ff634c',2,x+i*4,y-41,x+v.dir*11+i*4,y-22,x+i*4,y-7)
 }
 for(const q of run.shells){
  const u=(now-q.born)/.42,[x,y]=project(q.x+(q.X-q.x)*u,q.y+(q.Y-q.y)*u);
  oval(x,y,8,3,'#190c2255');g.save();g.translate(x,y-(1-u)*(q.z+q.arc*u));
  g.rotate(Math.atan2(q.arc*(2*u-1)+q.z,q.X-q.x));
  halo(-10,0,24,10,'#ff821bcc');stroke(gold,4,-20,0,-5,0);stroke(ink,9,-6,0,6,0);
  stroke('#b7c7cb',6,-6,0,4,0);stroke('#ff5635',6,4,0,7,0);stroke(white,1,-5,-2,5,-2);g.restore()
 }
 for(const b of run.pulses){
  const u=(now-b.born)/.32,[x,y]=project(b.x,b.y),[X]=project(b.x+b.radius,b.y),R=abs(X-x)*(1-(1-u)**3);
  g.globalAlpha=1-u;halo(x,y-13,R+1,R*.7+1,b.color+'ee');
  g.beginPath();g.ellipse(x,y,R,R*.41,0,0,Math.PI*2);g.strokeStyle=b.color;g.lineWidth=7*(1-u);g.stroke();
  for(let i=0;i<8;i++)oval(x+R*.54*Math.cos(i*2.4),y-14+R*.27*sin(i*2.4)-u*22,14*(1-u),16*(1-u),i%2?white:b.color)
 }
 g.restore()
}
