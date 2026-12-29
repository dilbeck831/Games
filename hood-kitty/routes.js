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
 }).join('')+'Earn 3 scrap per detour, 1 per wreck and 2 per boss defeat.','BACK',back);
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
function routeName(){
 if(run.visited===district)return '';
 return district%10===1?'Sewer Kingdom':district%10===2?'Fish Market':''
}
function hatchX(){return finish+72-LENGTH+405}
function nearHatch(){return !!routeName()&&abs(cat.x-hatchX())<=132}
function routeUI(){
 const btn=$('#detour'),room=run.room;
 const visible=mode==='play'&&!run.options&&!(run.joy>0)&&(room||nearHatch());
 if(btn.hidden===!!visible)btn.hidden=!visible;
 if(!visible)return;
 const str=room?'Exit · '+room.count+'/'+room.goal+(room.market?' fish':' rats')+' · '+Math.ceil(Math.max(0,room.until-run.time))+'s':'↓ '+routeName();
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
 const market=routeName()==='Fish Market';
 run.room={market,hadPlague:run.plague,count:0,goal:market?8:10,until:run.time+(market?10:14),
  street:{foods,foes,boxs,boosts,behind,ahead,x:cat.x,y:cat.y,cam},start:finish+72-LENGTH};
 run.visited=district;cleanPortal();
 const x=run.room.start;
 cat.x=x+175;cat.y=220;cam=Math.max(0,cat.x-w*.38);
 foods=[];foes=[];boxs=[];boosts=[];behind=[];ahead=[];
 if(market){
  for(let j=0;j<18;j++)foods.push({kind:1,x:x+250+j*48,y:[218,218,185,185,218,252,252,218,218][j%9]})
 }else{
  for(let j=0;j<15;j++)foes.push(critter('rat',x+270+Math.floor(j/3)*158+j%3*19,179+44*(j%3),200+j))
 }
 timeout=0;cue(740,160,.19,.28);routeUI()
}
function leaveRoom(win){
 const room=run.room;if(!room)return;
 const s=room.street;
 ({foods,foes,boxs,boosts,behind,ahead,cam}=s);
 cat.x=s.x;cat.y=s.y;run.room=null;cleanPortal();
 if(win){
  if(room.market){nest.food+=6}
  else if(!run.plague)evolve(forms.find(f=>f.flag==='plague'));
  else run.level[2]+=2;
  scrapAward(3);reward(cat.x,cat.y-40,'DETOUR',750,mint);
  say(room.market?'+3 SCRAP · 6 FISH HOME':room.hadPlague?'+3 SCRAP · 2 SHIELDS':'+3 SCRAP · FARTS');
  cue(330,1460,.21,.24)
 }else say('BACK ON THE STREET');
 routeUI()
}
function routeTick(){
 const room=run.room;if(!room)return;
 cat.x=clamp(cat.x,room.start+110,room.start+1150);
 if(!room.market)room.count=foes.reduce((n,e)=>n+Number(!!e.dead),0);
 if(room.count>=room.goal||run.time>=room.until)leaveRoom(room.count>=room.goal)
}
function flatRoom(){
 const market=run.room.market;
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
