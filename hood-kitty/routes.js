// The workbench uses its own wallet. Existing family saves have no crafting fields.
const recipes=[
 ['Scrap vest','Start with one shield per rank'],
 ['Hook claws','Add 10% claw reach per rank'],
 ['Fish charm','Pull fish from 45, 70 or 95 units']
];
function readBench(){
 const raw=nest.workshop||{};
 const ranks=recipes.map((_,i)=>Number.isInteger(raw.ranks?.[i])?clamp(raw.ranks[i],0,3):0);
 const worn=Number.isInteger(raw.worn)&&ranks[raw.worn]?raw.worn:-1;
 return {scrap:Number.isSafeInteger(raw.scrap)&&raw.scrap>0?raw.scrap:0,ranks,worn}
}
function saveBench(b){nest.workshop=b;saveNest()}
function scrapAward(n){const b=readBench();b.scrap+=n;saveBench(b)}
function starter(){
 const b=readBench();run.starter=b.worn;run.rank=b.ranks[b.worn]||0;
 if(b.worn===0)run.level[2]+=run.rank
}
function benchAction(i,craft){
 if(mode!=='workshop'||!recipes[i])return;
 const b=readBench(),rank=b.ranks[i],price=3*(rank+1);
 if(craft){
  if(rank===3||b.scrap<price)return;
  b.scrap-=price;b.ranks[i]++;b.worn=i;cue(450,1380,.16,.19)
 }else{
  if(!rank)return;
  b.worn=b.worn===i?-1:i
 }
 saveBench(b);workshop()
}
function workshop(){
 const b=readBench(),back=run.benchBack==='home'?()=>shelter():()=>menu('pause');
 panel('workshop','Shelter workshop',
 '<span class="wallet">'+b.scrap+' SCRAP</span> · '+(canSave?'Saved on this device':'Session only')+
 '<br>Equip one item for the next run. Switching keeps your upgrades.'+
 recipes.map(([name,desc],i)=>{
  const rank=b.ranks[i],cost=3*(rank+1);
  return '<span class="recipe"><span><b>'+name+' · '+rank+'/3</b><small>'+desc+'</small></span>'+
   '<button id="craft'+i+'" '+(rank===3||cost>b.scrap?'disabled':'')+'>'+(rank===3?'Max':(rank?'Upgrade':'Craft')+' · '+cost)+'</button>'+
   '<button id="wear'+i+'" '+(!rank?'disabled':'')+'>'+(b.worn===i?'Unequip':'Equip')+'</button></span>'
 }).join('')+'Earn 3 scrap per detour, 1 per wreck and 2 per boss. Duplicate relics add 2 scrap.','BACK',back);
 for(let i=0;i<recipes.length;i++){
  $('#craft'+i).onclick=()=>benchAction(i,true);
  $('#wear'+i).onclick=()=>benchAction(i,false)
 }
}
function benchLink(){
 const b=readBench();
 return '<br><button id="bench">WORKSHOP · '+b.scrap+' SCRAP</button><br>Next run · '+(recipes[b.worn]?.[0]||'No starter')+'<br>'
}
function bindBench(){
 $('#bench').onclick=()=>{run.benchBack=mode;workshop()}
}
const detours=[null,
 ['Sewer Kingdom',10,14,'rats'],['Fish Market',8,10,'fish'],
 ['Abandoned Pet Store',8,12,'mutants'],['Butcher’s Basement',5,11,'blades'],
 ['Haunted Apartment',5,11,'keys'],
 ['Underground Laboratory',4,9,'dodges'],['Catacombs',9,13,'undead']];
function routeName(){
 if(run.visited===district)return '';
 return detours[district%10]?.[0]||''
}
function hatchX(){return finish+72-LENGTH+405}
function nearHatch(){return !!routeName()&&abs(cat.x-hatchX())<=132}
function routeUI(){
 const btn=$('#detour'),room=run.room;
 const visible=mode==='play'&&!run.options&&!(run.joy>0)&&(room||nearHatch());
 if(btn.hidden===!!visible)btn.hidden=!visible;
 if(!visible)return;
 const str=room?'Exit · '+room.count+'/'+room.goal+' '+detours[room.id][3]+' · '+Math.ceil(Math.max(0,room.until-run.time))+'s':'↓ '+routeName();
 if(btn.textContent!==str)btn.textContent=str
}
function cleanPortal(){
 run.shells=[];run.pulses=[];run.effects=[];run.trails=[];run.trail=null;run.blades=[];run.arcs=[];run.turn=null;
 run.sighting=null;cat.focus=cat.dive=cat.floor=null;
 cat.v=cat.z=cat.kick=cat.slide=cat.dash=0;cat.slam=false;cat.inv=Math.max(cat.inv,1);
 bits.length=rings.length=motes.length=0;juice.trail=false
}
function useHatch(){
 if(mode!=='play')return;
 if(run.room)return leaveRoom(false);
 if(!nearHatch()||run.options||run.joy>0)return;
 const id=district%10,market=id===2,boss={};
 // Suspend the street encounter, including its attack clock.
 for(const k of ['hunt','warning','beast','ghost','mark','buried','dread','sighting','nextSmash','flight','grounded']){
  boss[k]=run[k];run[k]=null
 }
 run.dread=0;
 run.room={id,boss,born:run.time,market,hadPlague:run.plague,count:0,goal:detours[id][1],until:run.time+detours[id][2],
  street:{foods,foes,boxs,boosts,behind,ahead,x:cat.x,y:cat.y,cam},start:finish+72-LENGTH};
 run.visited=district;run.drone=null;cleanPortal();
 timeout=0;const x=run.room.start;
 cat.x=x+175;cat.y=220;cam=Math.max(0,cat.x-w*.38);
 foods=[];foes=[];boxs=[];boosts=[];behind=[];ahead=[];
 if(id===6){
  run.room.nextPulse=run.time+.28;
  say('DODGE 4 BLASTS · MOVE OR JUMP')
 }else if(id===7){
  for(let i=0;i<14;i++){
   const e=critter(i%4?'rat':'dog',x+284+Math.floor(i/3)*160+19*(i%3),183+38*(i%3),410+i);
   e.undead=true;foes.push(e)
  }
  say('DEFEAT 9 UNDEAD')
 }else if(id===3){
  for(let i=0;i<12;i++){
   const e=critter(i%3?'rat':'dog',x+282+Math.floor(i/3)*185+24*(i%3),182+39*(i%3),300+i);
   e.mutant=true;foes.push(e)
  }
 }else if(id>=4){
  const room=run.room;
  room.loot=[];room.hazards=[];
  for(let i=0;i<7;i++){
   room.loot.push({x:x+275+i*132,y:[220,184,256,220,185,250,220][i]});
   room.hazards.push({x:x+341+i*132,y:220,i})
  }
  say(id===4?'JUMP TRAPS · GRAB BLADES':'DODGE GHOSTS · GET KEYS')
 }else if(market){
  for(let j=0;j<18;j++)foods.push({kind:1,x:x+250+j*48,y:[218,218,185,185,218,252,252,218,218][j%9]})
 }else{
  for(let j=0;j<15;j++)foes.push(critter('rat',x+270+Math.floor(j/3)*158+j%3*19,179+44*(j%3),200+j))
 }
 cue(740,160,.19,.28);routeUI()
}
function leaveRoom(win){
 const room=run.room;if(!room)return;
 const s=room.street;
 ({foods,foes,boxs,boosts,behind,ahead,cam}=s);
 cat.x=s.x;cat.y=s.y;run.room=null;cleanPortal();
 Object.assign(run,room.boss);
 const elapsed=run.time-room.born;
 if(run.flight)run.flight.start+=elapsed;
 if(run.grounded>room.born)run.grounded+=elapsed;
 if(run.mark)run.mark.at+=elapsed;
 if(run.nextSmash!=null)run.nextSmash+=elapsed;
 if(win){
  nest.clears=(nest.clears||0)|(1<<(room.id-1));
  coolHeat(25);
  const duplicate=!!run[[null,null,null,'scout','cleaver','veil','plasma','boneCharm'][room.id]];
  let msg;
  if(room.id===3){
   run.scout=true;run.scoutAt=run.time;msg='RARE · GHOST KITTEN'
  }else if(room.id===4){
   run.cleaver=true;msg='BUTCHER CLAWS +35%'
  }else if(room.id===5){
   run.veil=true;msg='SHADOW VEIL · DASH GUARD'
  }else if(room.id===6){
   run.plasma=true;msg='PLASMA DASH'
  }else if(room.id===7){
   if(!run.boneCharm)run.boneCount=0;
   run.boneCharm=true;msg='BONE CHARM'
  }else if(room.market){nest.food+=6}
  else if(!run.plague)evolve(forms.find(f=>f.flag==='plague'));
  else run.level[2]+=2;
  scrapAward(duplicate?5:3);reward(cat.x,cat.y-40,'DETOUR',750,mint);
  say(duplicate?'+5 SCRAP · DUPLICATE SALVAGED':msg?'+3 SCRAP · '+msg:room.market?'+3 SCRAP · 6 FISH HOME':room.hadPlague?'+3 SCRAP · 2 SHIELDS':'+3 SCRAP · FARTS');
  cue(330,1460,.21,.24)
 }else say('BACK ON THE STREET');
 routeUI()
}
function routeTick(){
 const room=run.room;if(!room)return;
 cat.x=clamp(cat.x,room.start+110,room.start+1150);
 if(room.id===6)labTick(room);
 else if(room.loot)lootTick(room);
 else if(!room.market)room.count=foes.reduce((n,e)=>n+Number(!!e.dead),0);
 if(room.count>=room.goal||run.time>=room.until)leaveRoom(room.count>=room.goal)
}
function flatRoom(){
 const market=run.room.market,id=run.room.id;
 if(id>=3){
  r(0,-topY,w,h,['#123e43','#502432','#302550','#0b344d','#21192a'][id-3]);
  r(0,155,w,170,['#426165','#815049','#54416b','#246775','#54434a'][id-3]);
  for(let x=-cam%120;x<w;x+=120){
   r(x+6,42,102,100,ink);
   for(let j=0;j<4;j++)r(x+14+j*24,52,16,77,id===3?mint:id===4?'#bd6461':'#9984d8')
  }
  return
 }
 r(0,-topY,w,h,market?'#124760':'#182135');
 r(0,155,w,160,market?'#876151':'#31545b');
 for(let i=-1;i<=w/110;i++){
  const x=i*110-cam%110;
  r(x,25,7,135,'#111c27');
  if(market){
   for(let j=0;j<6;j++)r(x+18*j,45,18,44,j%2?'#ffe1bb':'#dc493d');
   r(x+8,123,94,32,'#ae6745');drawFish(x+60,113)
  }else{
   oval(x+55,110,43,45,ink);
   for(let j=-3;j<=3;j++)r(x+53+10*j,76,4,74,'#507571');
   r(x,44,110,8,mint)
  }
 }
}
// Run-only relics stack with the equipped starter and reset on a new trip.
function relicTick(fast){
 if(run.veil&&fast)cat.inv=Math.max(cat.inv,.36);
 if(run.scout&&run.time>=run.scoutAt){
  run.scoutAt=run.time+.25;
  const e=nearest(cat.x,cat.y,215);
  if(e){
   effect('pack',cat.x-cat.dir*27,cat.y,e.x,e.y,'#95ffda',1.3,{dir:cat.dir,rat:false});
   run.scoutAt=run.time+1.65
  }
 }
}
function lootTick(room){
 const age=run.time-room.born,ghost=room.id===5;
 for(const q of room.hazards){
  const phase=age*2.8+q.i*2.2;
  q.y=220+sin(phase)*(ghost?47:32);
  q.live=ghost||sin(phase*1.5)>.05;
  if(q.live&&cat.z<23&&cat.dash<=dashDelay-dashTime&&abs(cat.x-q.x)<19&&abs(cat.y-q.y)<22&&!(room.safe>run.time)){
   room.safe=run.time+.75;room.until-=1.5;
   emit(cat.x,cat.y-12,8,'#ff7960');say('−1.5 SEC');cue(220,60,.1,.18)
  }
 }
 for(const q of room.loot)if(!q.taken&&abs(cat.x-q.x)<27&&abs(cat.y-q.y)<24){
  q.taken=true;room.count++;emit(q.x,q.y-15,6,gold);cue(590,770+room.count*75,.09,.13)
 }
}
function drawDetour(project){
 const room=run.room;
 if(room?.pulse){
  const q=room.pulse,[x,y]=project(q.x,q.y),rx=abs(project(q.x+55,q.y)[0]-x),ry=abs(project(q.x,q.y+38)[1]-y);
  const u=clamp((q.at-run.time)/.85,0,1);
  oval(x,y,rx,ry,'#ff355552');
  for(const k of [1,u]){
   g.beginPath();g.ellipse(x,y,rx*k,ry*k,0,0,Math.PI*2);
   g.lineWidth=2;g.strokeStyle=k===1?'#ff5972':'#fff9bc';g.stroke()
  }
 }
 if(!room?.loot)return;
 const ghost=room.id===5;
 for(const q of room.hazards){
  const [x,y]=project(q.x,q.y);
  oval(x,y,18,6,q.live?'#ff416a99':'#11152799');
  if(ghost){
   const u=y-21+sin(t*5+q.i)*3;
   oval(x,u,12,15,'#bca0ffea');
   for(let i=-1;i<=1;i++)oval(x+i*7,u+10,5,7+sin(t*6+i)*2,'#bca0ff');
   for(const i of [-4,4])oval(x+i,u-2,2,4,'#320d46')
  }else{
   r(x-16,y-4,32,5,'#381427');
   for(let i=-1;i<=1;i++){
    const a=x+i*10;
    g.fillStyle=q.live?'#ff5449':'#de956b';g.beginPath();
    g.moveTo(a-5,y);g.lineTo(a,y-(q.live?23:5));g.lineTo(a+5,y);g.fill()
   }
  }
 }
 for(const q of room.loot)if(!q.taken){
  const [x,b]=project(q.x,q.y),y=b-18+sin(5*t+q.x)*3;
  oval(x,b,10,3,'#110f2388');oval(x,y,14,14,'#442037cc');
  if(ghost){
   oval(x,y-5,6,6,gold);oval(x,y-5,3,3,ink);r(x-2,y,4,10,gold);r(x,y+6,6,3,gold)
  }else{
   r(x-7,y-9,14,12,'#ffd762');r(x-7,y+1,14,3,white);r(x-7,y+4,4,7,'#f47f43');r(x+3,y-7,2,2,ink)
  }
 }
}
function labTick(room){
 if(!room.pulse&&run.time>=room.nextPulse){
  room.pulse={x:cat.x,y:cat.y,at:run.time+.85};
  cue(420,980,.13,.16)
 }
 const q=room.pulse;if(!q||run.time<q.at)return;
 const safe=cat.z>=23||cat.dash>0||Math.hypot((cat.x-q.x)/55,(cat.y-q.y)/38)>1;
 if(safe)room.count++;
 run.pulses.push({x:q.x,y:q.y,radius:55,color:safe?mint:'#ff4060',born:run.time});
 emit(q.x,q.y,12,safe?mint:red);
 cue(safe?540:160,safe?1100:60,.12,.21);
 room.pulse=null;room.nextPulse=run.time+.5
}
