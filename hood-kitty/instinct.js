// Keep steering and attack pointers independent. A tap always resolves immediately.
// Dragging steers only the follow-up. Returning to the origin cancels it.
function beginClaw(id,x=0,y=0){
 if(cat.grip||!['ready','play'].includes(mode))return;
 action('swipe');
 cat.grip={id,x,y};cat.charging=true;cat.charge=0
}
function dragClaw(e){
 const h=cat.grip;if(!h||h.id!==e.pointerId)return;
 const x=e.clientX-h.x,y=e.clientY-h.y,d=Math.hypot(x,y);
 if(d>16){
   h.dragged=true;h.aim={x:x/d,y:y/d};
   cat.charging=true;delete queue.swipe
 }else if(h.dragged&&d<10)h.aim=null
}
function cancelCharge(){
 if(cat.grip?.dragged)delete queue.swipe;
 cat.grip=null;cat.charging=false;cat.charge=0
}
function finishClaw(id,cancel=false){
 const h=cat.grip;if(!h||h.id!==id)return;
 if(!cancel&&h.aim&&mode==='play')cat.follow=h.aim;
 if(cancel)delete queue.swipe;
 cancelCharge()
}
function growth(){return 1+.02*(run.fullness||0)}
function starterReach(){return (run.cleaver?1.35:1)*(run.starter===1?1+.1*run.rank:1)}
function slashSize(p){return starterReach()*growth()*(p.power?111:59)*(1+.25*run.level[0])*1.3}
function directedHit(p,o,aim){
 const x=(o.x-p.x)/slashSize(p),y=(o.y-p.y)/50;
 return x*x+y*y<=1&&(x*aim.x+y*aim.y)>=.64*Math.hypot(x,y)
}
function findThreat(p,candidates,aim){
 let best=null,value=-Infinity;
 for(const e of candidates){
   if(e.dead||e.past||e.untargetable)continue;
   let x=e.x-p.x,y=e.y-p.y;
   if(aim?!directedHit(p,e,aim):abs(x)>Math.max(98,slashSize(p))||abs(y)>50)continue;
   const distance=Math.hypot(x,y*1.65);
   const risk=(e.stun>0?-42:0)+(abs(x)<29&&abs(y)<18?40:0)+(e.windup>0?28:0);
   const score=risk-(e.rider?25:0)-distance+(e===p.focus?10:0)+(x*p.dir>0?5:0);
   if(score>value){best=e;value=score}
 }
 return best
}
function instinct(dt,p){
 const h=p.grip;
 p.focus=findThreat(p,foes,h?.aim||p.follow);
 const look=p.focus?clamp((p.focus.y-p.y)/38,-1,1):0;
 p.gaze=ease(p.gaze||0,look,14,dt);
 if(h&&p.charging)p.charge+=dt;

 if(p.follow){
   const aim=p.follow;p.follow=null;p.charged=true;claw(p,aim);p.charged=false;cue(145,960,.12,.2);return
 }
 if(!h||h.dragged||p.swipe>0)return;
 if(p.charging&&p.charge>=.58){
   p.charging=false;p.charged=true;claw(p);p.charged=false;p.charge=0;cue(130,870,.15,.26)
 }else if(!p.charging)claw(p)
}
function drawInstinct(project){
 const p=cat,h=p.grip,e=p.focus;
 if(mode!=='play')return;
 g.save();drawScan(project);drawDetour(project);drawArsenal(project);drawBolts(project);drawLanding(project,p);
 if(h?.aim&&e&&!e.dead&&foes.includes(e)){
  const [x,y]=project(e.x,e.y),[X]=project(e.x+18,e.y);
  g.beginPath();g.ellipse(x,y,abs(X-x),5,0,0,Math.PI*2);
  g.lineWidth=3;g.strokeStyle='#221633';g.stroke();
  g.lineWidth=1.55;g.strokeStyle=h?.aim?mint:gold;g.stroke()
 }
 if(h?.aim){
   const a=Math.atan2(h.aim.y,h.aim.x),arc=Math.acos(.64);
   g.beginPath();g.moveTo(...project(p.x,p.y));
   for(let i=0;i<=24;i++){
    let q=a+arc*(i/12-1);
    g.lineTo(...project(p.x+slashSize(p)*Math.cos(q),p.y+50*sin(q)))
   }
   g.closePath();g.fillStyle='#41fbd53d';g.fill();g.strokeStyle=mint;g.lineWidth=1.5;g.stroke()
 }
 g.restore()
}
// Evolutions are earned for this outing only and never consume the underlying skills.
const forms=[
 {name:'Tank Cat',pair:[2,3],flag:'tank',color:'#ffba51'},
 {name:'Berserker',pair:[0,5],flag:'berserk',color:'#ff6e48'},
 {name:'Thunder Cat',pair:[1,4],flag:'electric',color:'#74eeff'},
 {name:'Shadow Cat',pair:[1,5],flag:'shadow',color:'#b98cff'},
 {name:'Celestial Cat',pair:[2,4],flag:'celestial',color:'#ffde80'},
 {name:'Necro Cat',pair:[0,4],flag:'necro',color:'#6affc0'},
 {name:'Vampire Cat',pair:[0,3],flag:'vampire',color:'#ff536d'},
 {name:'Plague Cat',pair:[3,5],flag:'plague',color:'#baff49'}
];
function unlockWith(id){
 return forms.find(f=>!run[f.flag]&&f.pair.includes(id)&&f.pair.every(i=>i===id||run.level[i]||run.learned[i]))
}
function evolve(f){
 if(!f)return;
 run[f.flag]=true;
 if(!['tank','shadow'].includes(f.flag)){run.moves.push(f.flag);run.active=f.flag}
 run.glow=1.2;cue(140,990,.16,.5);
 emit(cat.x,cat.y-22,24,f.color,1.45);say(f.name.toUpperCase()+'  EVOLVED!')
}
function strikeChain(first){
 if(!run.electric||!first)return;
 let from=first;run.arcs=[];
 for(let step=0;step<2;step++){
  let target=null,dist=92;
  for(let e of foes){
   if(e.dead||e.untargetable)continue;
   let d=Math.hypot(e.x-from.x,(e.y-from.y)*1.5);
   if(d<dist){dist=d;target=e}
  }
  if(!target)break;
  run.arcs.push([from.x,from.y,target.x,target.y]);
  impactEnemy(target,Math.sign(target.x-from.x)||cat.dir,1,'VOLT');
  from=target
 }
 if(run.arcs.length){run.sparkEnd=run.time+.23;cue(1350,94,.11,.17)}
}
function drawBolts(project){
 if(!(run.time<run.sparkEnd))return;
 for(let [x,y,X,Y] of run.arcs){
  const [a,b]=project(x,y),[c,d]=project(X,Y),pts=[];
  for(let k=0;k<=8;k++)pts.push(a+(c-a)*k/8,b+(d-b)*k/8-34+(k===0||k===8?0:sin(k*36+Math.floor(run.time*20))*6));
  stroke('#258bdc',4,...pts);stroke('#b4ffff',1.7,...pts)
 }
}

// A jump launches on press. Holding it arms an optional second, descending move.
function leapTarget(p){
 if(!p.leap||run.time-p.leap.time<.16||p.z<15||p.floor||p.slam||p.kick||p.dash>dashDelay-dashTime)return;
 let best,dist=117;
 const [a,b]=axes();
 for(const e of foes){
   const x=e.x-p.x,y=e.y-p.y,d=Math.hypot(x,y*1.45);
   if(e.dead||e.past||e.untargetable||d>=dist||((a||b)&&x*a+y*b<0))continue;
   best=e;dist=d
 }
 return best
}
function endLeap(id,abort=false){
 const p=cat;if(p.leap?.id!==id)return;
 const e=leapTarget(p);p.leap=null;
 if(abort||!e||mode!=='play')return;
 p.dive={x:e.x,y:e.y,left:.18};p.dir=Math.sign(e.x-p.x)||p.dir;
 p.v=70-p.z/.18;p.swing=.22;p.slashDir=p.dir;p.spin=false;
 swish(1.3,e.x,1480)
}
function aimDash(e){
 const h=cat.vector;if(h?.id!==e.pointerId)return;
 let x=e.clientX-h.x,y=e.clientY-h.y,n=Math.hypot(x,y);
 if(n>14){h.drag=true;h.dir=[x/n,y/n]}else if(n<9)h.dir=null
}
function resetDash(p){
 if(run.plasma)wave(p.x,p.y,68,'#53fff1',1.1);
 p.dash=p.kick=p.slide=0;p.dive=null;run.wasFast=false
}
function endDash(e,cancel=false){
 const p=cat,h=p.vector;if(h?.id!==e.pointerId)return;
 p.vector=null;
 if(cancel||mode!=='play'||h.drag&&!h.dir)return;
 if(!h.drag)return action('dash');
 resetDash(p);
 [p.dx,p.dy]=h.dir;p.dash=dashDelay;p.dodge=false;sound(430,80)
}
function dashMark(p){
 const d=p.vector?.dir;if(!d)return;
 const range=dashTime*500;
 return {x:clamp(p.x+d[0]*range,Math.max(22,finish-LENGTH-210),finish+100),y:clamp(p.y+d[1]*range*.82,174,280)}
}
function drawLanding(project,p){
 const mark=dashMark(p)||leapTarget(p);if(!mark)return;
 const [x,y]=project(mark.x,mark.y),color=p.vector?.dir?mint:'#ffb449';
 g.save();g.beginPath();g.moveTo(...project(p.x,p.y));g.lineTo(x,y);
 g.lineWidth=2;g.strokeStyle=color;g.stroke();
 g.beginPath();g.ellipse(x,y,17,7,0,0,Math.PI*2);g.fillStyle=color+'44';g.fill();
 g.stroke();g.restore()
}

// Separate the knockout count from the short, all-action points combo.
function gainFury(amount){
 if(!rampage||run.fury>0)return;
 run.rage+=amount;
 if(run.rage<100)return;
 run.rage=0;run.fury=8;cat.hp=4;
 emit(cat.x,cat.y-28,24,gold,1.5);cue(155,980,.19,.4);

}
function knockout(){
 if(run.boneCharm&&++run.boneCount>=3){
  run.boneCount=0;
  for(const dir of [-1,1])effect('pack',cat.x+dir*24,cat.y,cat.x+dir*100,cat.y,'#e1b8ff',1.45,{dir,rat:true})
 }
 run.kills++;raiseHeat(run.kos>=3?1.25:.7);equipLegend();collectReward(0,1,1);
 if(!rampage)return;
 run.kos++;run.window=12;
 if(run.kos%3===0&&cat.hp<4){cat.hp++;cue(520,1120,.12,.24)}
 if(run.kos%10===0){
   let bonus=100*run.kos;score+=bonus;
   collectReward(bonus);cue(330,1320,.14,.35)
 }
 gainFury(10)
}
function survive(){
 if(cat.hp>0)return;
 if(run.gear>=6&&!run.haloSpent){
  run.haloSpent=true;cat.hp=4;cat.inv=5;run.hurt=true;run.level[2]+=2;
  say('BROKEN HALO   +2 SHIELDS');emit(cat.x,cat.y-24,22,gold,1.45);cue(360,1590,.2,.38);return
 }
 if(!rampage)return stop('lost');
 cat.hp=4;cat.inv=4;juice.red=.22;run.hurt=true;
 say('NINE LIVES   /   BACK IN ACTION');emit(cat.x,cat.y-25,22,mint,1.4);cue(240,1200,.15,.42)
}
function hitSpirit(p,aim,reach,power){
 if(run.hunt==null||run.warning||run.buried)return;
 if(run.beast==='crow'&&p===cat){
  if(run.altitude>cat.z+35)return;
  if(cat.floor||cat.z>32)power+=2
 }
 const dx=run.hunt-p.x;
 if(abs(dx)>reach||(aim&&Math.sign(dx)*aim.x<.64))return;
 const x=run.hunt;
 p.dir=p.slashDir=Math.sign(dx)||p.dir;
 const oldHP=run.spiritHP;
 run.spiritHP=Math.max(0,run.spiritHP-power);
 if(run.beast==='golem')shedParts(oldHP);run.flashHit=.16;
 punch(x,p.y-48,1+power*.24,p.dir);emit(x,p.y-48,14,'#95faff',1.3);
 if(run.spiritHP){
   run.hunt-=12;run.stagger=.17;
   return
 }
 if(run.beast==='king')swarm(x,cat.y,3);
 run.flight=null;run.mark=null;run.hunt=null;run.escaped=district;run.escapes++;run.bosses++;const warden=run.beast==='warden';scrapAward(warden?6:2);if(warden)coolHeat(80);else raiseHeat(12);run.dread=0;
 cat.hp=4;run.level[2]+=2+run.mastery[2];knockout();
 reward(x,p.y-64,'BANISHED',1500,mint);say(run.spirit+' DOWN +'+(2+run.mastery[2])+' SHIELDS');cue(188,1340,.18,.55)
}
