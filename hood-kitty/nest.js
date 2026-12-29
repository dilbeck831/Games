// One save per browser. Run-only state resets on a new outing.
const levels=['Wet cardboard box','Newspaper & blanket','Dumpster hideout','Delivery van','Rooftop sanctuary','Cat community','Restored apartment'],costs=[0,6,18,36,60,96,144];
const litter=[['Bean','#403955','asks for seconds'],['Mochi','#fff4e6','falls asleep on your paw'],['Pickles','#ff9340','pounces on your tail'],['Ghost','#9296ac','peeks out from behind you']];
const perks=[['Razor Claws','25% more reach'],['Spring Paws','One more air jump'],['Thick Fur','Block one hit'],['Hungry Hunter','50% more fish points'],['Street Smarts','Draw fish closer'],['Adrenaline','Faster after damage']];
let nest={food:0,best:0,chain:0,trips:0,pet:0},run,canSave=true;
try{Object.assign(nest,JSON.parse(localStorage.getItem('hood.nest.1')||'{}'))}catch{canSave=false}
let rampage=nest.rampage!==false;
function toggleRampage(){
 rampage=nest.rampage=!rampage;saveNest();
 if(!rampage)run.fury=run.rage=run.kos=run.window=0;
 $('#difficulty').textContent=rampage?'MODE · RAMPAGE':'MODE · CLASSIC'
}
function saveNest(){
 nest.best=Math.max(nest.best,score);nest.chain=Math.max(nest.chain,juice.best);
 try{localStorage.setItem('hood.nest.1',JSON.stringify(nest))}catch{canSave=false}
}
function newTrip(){$("#joy").hidden=$("#draft").hidden=true;run={heat:0,peakHeat:0,noiseAt:0,scanAt:0,heatScrap:0,announcedHeat:0,ranks:0,mastery:[0,0,0],moves:[],effects:[],gear:0,learned:[],kills:0,kos:0,window:0,rage:0,fury:0,bosses:0,seed:Math.floor(Math.random()*99999),joy:0,glow:0,fish:0,giant:0,escapes:0,clean:0,bag:0,level:[0,0,0,0,0,0],air:0,time:0,next:35,streak:0,last:-5,slow:0}}
function portraits(){
 return '<div class="litter">'+litter.map(([name,color],i)=>`<button data-pet="${i}"><svg viewBox="0 0 90 74" aria-hidden="true"><path fill="${color}" stroke="#17142a" stroke-width="3" d="M9 39L8 4 32 18Q45 14 58 18L82 4 81 39Q92 71 45 71T9 39"/><path fill="#f4998e" d="M14 14l14 10-13 5M76 14L62 24l13 5"/><ellipse fill="#ffe3c4" cx="45" cy="54" rx="17" ry="11"/>${[28,62].map(x=>i===1?'<path d="M'+(x-8)+' 39q8 8 16 0" stroke="#26182a" stroke-width="4" fill="none"/>':'<circle cx="'+x+'" cy="39" r="10" fill="#171426"/><circle cx="'+(x-3)+'" cy="36" r="3" fill="white"/>').join('')}<path fill="#e57280" d="M39 47h12l-6 6z"/><path d="M36 54q5 6 9 0 5 6 9 0" fill="none" stroke="#362534" stroke-width="2"/></svg>${name}</button>`).join('')+'</div>'
}
function panel(state,title,html,go,callback){
 $('#joy').hidden=$('#draft').hidden=true;mode=state;held={};release();for(let key in queue)delete queue[key];audioFrame(0,true);
 $('#coach').hidden=true;
 const back=$('#back');
 back.hidden=state!=='guide';back.onclick=()=>menu('pause');
 $('#quick').hidden=state!=='workshop'||run.benchBack!=='pause';
 $('#quick').onclick=resumeTrip;
 $('#modal').className=state;
 $('p').scrollTop=0;
 $('#modal').hidden=false;$('h1').textContent=title;$('p').innerHTML=html;
 $('#go').hidden=!go;$('#go').textContent=go;$('#go').onclick=callback;
 $('article').scrollTop=0
}
function resumeTrip(){$('#joy').hidden=!(run.joy>0);$('#draft').hidden=!run.options||run.joy>0;unlock();$('#modal').hidden=true;mode='play'}
function startTrip(){unlock();$('#modal').hidden=true;score=0;init()}
function shelter(add=0){
 const tier=costs.filter(x=>nest.food>=x).length-1;
 panel('home',levels[tier],portraits()+'<span id="reaction">'+(add?'Dinner delivered! +'+add+' fish':'Tap a kitten to say hello.')+'</span><br>'+nest.food+' fish shared · '+(tier===6?'Fully restored':(costs[tier+1]-nest.food)+' to '+levels[tier+1])+benchLink()+'<br>Record '+nest.best+' pts · Best chain '+nest.chain+'<br>'+(canSave?'Saved in this browser':'Session only')+' · <span data-install>Hood Kitty V28</span>','NEW RUN',startTrip);
 bindBench();
 for(let i=0;i<4;i++)$('[data-pet="'+i+'"]').onclick=()=>{unlock();$('#reaction').textContent=litter[i][0]+' '+litter[i][2]+'.';cue(370+i*45,690+i*38,.19,.19);nest.pet|=1<<i;saveNest()}
}
function cashOut(){let n=run.bag;run.bag=0;nest.food+=n;nest.trips++;saveNest();shelter(n)}
function checkpoint(fed,bonus){
 heatCheckpoint(fed);
 const carryBonus=run.hurt?0:Math.min(10,run.bag)*50;
 if(carryBonus){
   score+=carryBonus;collectReward(carryBonus);cue(775,1580,.092,.18)
 }
 run.clean=run.hurt?0:run.clean+1;run.hurt=false;daily();
 if(fed){
   const old=nest.food;
   nest.food+=6;run.bag+=mealsAtGate-6;
   const tier=costs.findIndex(x=>old<x&&nest.food>=x);
   run.joy=2.35;run.chirp=0;timeout=0;
   const faces=portraits().match(/<svg.*?<\/svg>/g);
   const message=tier>0?levels[tier]:['Four happy tummies!','Bean saved you a bite!','Mochi purrs in her sleep','Pickles does a victory lap','Ghost nuzzles your paw'][district%5];
   $('#joy').innerHTML=faces.map((s,i)=>s.replace('<svg','<svg style="--lag:'+i*.1+'s"')+'<em style="left:'+(6+10*i)+'%;--lag:'+i*.1+'s">♥</em>').join('')+'<span>KITTENS FED! +'+bonus+'<small>'+message+'</small></span>';
   $('#joy').hidden=false;
   $('#draft').hidden=true;
 }
 saveNest()
}
let mealsAtGate=0;
// The pause hub and its pages share the same frozen run. Only cashOut ends it.
const glyphs={
 cat:'M3 12V3l6 4h6l6-4v11c0 9-18 9-18 0z M8 12v1m8-1v1m-5 3h2',
 gear:'M12 2l9 4v6q-1 7-9 10-8-3-9-10V6z M8 12l3 3 5-6',
 bench:'M14 6a5 5 0 0 0-6 6l-6 6 4 4 6-6a5 5 0 0 0 6-6l-3 3-4-4z',
 world:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17m6-14v17',
 goals:'M7 3h10v6a5 5 0 0 1-10 0z M7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 2v6m-5 1h10',
 help:'M2 4q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1z M12 5v15',
 prefs:'M3 6h7m4 0h7M3 12h12m4 0h2M3 18h3m4 0h11M10 4v4m9 2v4M6 16v4',
 visit:'M2 11L12 2l10 9M5 9v12h5v-7h4v7h5V9',
 move:'M12 2v20M2 12h20M9 5l3-3 3 3m-6 14 3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3',
 aim:'M4 20L20 4M9 4h11v11M4 12v8h8',
 claw:'M3 20Q6 8 14 3M9 20Q12 8 19 4M15 20l6-11',
 jump:'M3 19Q12-11 21 19m-7-3 7 3 1-7',
 slam:'M12 2v14m-6-6 6 6 6-6M3 21h18',
 cancel:'M4 10h11a5 5 0 0 1 0 10H9M10 4l-6 6 6 6',
 fish:'M2 12q7-10 15-3l5-4v14l-5-4Q9 22 2 12z M8 11v1',
 hold:'M7 12V4a2 2 0 0 1 4 0v6l8 2v5l-3 5H9l-6-8q0-4 4-2z'
};
function icon28(k){
 return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+glyphs[k]+'"/></svg>'
}
function entry(title,body,icon,accent){
 return '<span class="entry">'+(icon?icon28(icon):'')+'<span><b style="color:'+(accent||'#fff3dc')+'">'+title+'</b><small>'+body+'</small></span></span>'
}
function runStats(){
 return '<span class="stats">'+[['Block',district],['Score',score.toLocaleString('en-US')],['KOs',run.kills],['Bosses',run.bosses]].map(([k,n])=>'<span>'+k+'<b>'+n+'</b></span>').join('')+'</span>'
}
const pages28={cat:'My Cat',gear:'Equipment',bench:'Workshop',world:'World',goals:'Challenges',help:'How to Play',prefs:'Settings',visit:'Return Home'};
const routePrize=['','Farts or two shields','Six extra fish for home','Ghost Kitten hunts nearby foes','Butcher Claws add 35% reach','Shadow Veil protects after dashes','Plasma Dash blasts nearby foes','Bone Charm summons allies every third KO'];
function menu(m){
 saveNest();
 if(m==='lost'){
  panel('lost','Caught!',runStats()+'Dropped '+run.bag+' fish. Your shelter is safe.<br>Best score · '+nest.best+'<br><button id="visit">Visit shelter</button><details><summary>Run details</summary>'+daily()+loadout()+heatReport()+'</details><details><summary>Evolution guide</summary>'+fieldGuide()+'</details>','Try again',startTrip);
  $('#visit').onclick=()=>shelter();return
 }
 const b=readBench(),unlocked=forms.filter(f=>run[f.flag]),dailyLabel=daily();
 const desc=[unlocked.length+' of 8 forms',run.gear+' of 6 legends',b.scrap+' scrap',run.room?detours[run.room.id][0]:detours.slice(1).filter((_,i)=>nest.clears&(1<<i)).length+' of 7 cleared',dailyLabel.includes('complete')?'Daily complete':'Daily goal','Touch controls',rampage?'Rampage':'Classic','End run · '+run.bag+' fish'];
 panel('pause','Paused',runStats()+'<span class="tiles">'+Object.keys(pages28).map((k,i)=>
  '<button class="tile" id="'+k+'">'+icon28(k)+'<span>'+pages28[k]+'<small>'+desc[i]+'</small></span></button>').join('')+
  '</span><span class="foot">'+run.level[2]+' shields · '+run.bag+' fish in bag · <span data-install>Hood Kitty V28</span></span>','Resume',resumeTrip);
 for(const k of Object.keys(pages28))if(k!=='bench')$('#'+k).onclick=()=>openPage(k);
 bindBench()
}
function openPage(k){
 let html='';
 if(k==='visit'){
  html=entry('End this run?','Bring '+run.bag+' bagged fish home. Your shelter, workshop and records stay saved. Run gear and evolutions reset.','visit')+'<button id="cashout">End run &amp; go home</button>'
 }else if(k==='cat'){
  html='Combine two skills to evolve. You keep the forms you unlock this run.'+forms.map(f=>{
   const a=moves[f.flag],pair=f.pair.map(i=>(run.level[i]||run.learned[i]?'✓ ':'')+perks[i][0]).join(' + ');
   return entry((run[f.flag]?'★ ':'')+f.name+' · '+a[1],pair+'<br>'+a[2],null,f.color)
  }).join('')+entry('Passive perks','Tank rams foes while dashing. Celestial restores a missing heart with brief protection every 15 seconds.','gear')
 }else if(k==='gear'){
  html=entry('Starter · '+(recipes[run.starter]?.[0]||'None'),run.rank?'Rank '+run.rank+' · '+recipes[run.starter][1]:'Craft a starter in the Workshop for your next run.','bench')+
   entry('Mastery · '+run.ranks+'/3',masterySkills.map(([n,d],i)=>n+' '+run.mastery[i]+' · '+d).join('<br>')+'<br>Choose at 100, 200 and 350 KOs.','goals')+
   relics.map(([n,name,d],i)=>entry((i===5&&run.haloSpent?'Spent':run.gear>i?'Equipped':n+' KOs')+' · '+name,d,'gear',run.gear>i?mint:gold)).join('')+
   ['scout','cleaver','veil','plasma','boneCharm'].map((flag,i)=>run[flag]?entry(detours[i+3][0],routePrize[i+3],'world',mint):'').join('')
 }else if(k==='world'){
  html='Tap the button near a glowing hatch. The number is the last digit of the block. Clears are tracked from V28. Clear a room for 3 scrap. Exit early to return to the street.'+
   detours.slice(1).map(([name,n,s,unit],i)=>entry((i+1)+' · '+name+(run.room?.id===i+1?' · Inside':nest.clears&(1<<i)?' · Cleared':''),n+' '+unit+' in '+s+'s · '+routePrize[i+1],null,gold)).join('')+
   entry('Boss warnings','Leave orange rings and jump charge lanes. Rat King resurfaces at the marker. Golem slams twice at half health. Sidestep Mother Crow’s second sweep and strike on landing.','aim')+
   heatReport()
 }else if(k==='goals'){
  html=entry(daily(),'Earn 2,500 points once a day.','goals',gold)+entry('This run',run.fish+' fish · '+run.giant+' giant KOs · '+run.clean+' clean blocks · '+juice.best+' best chain','fish')+
  entry('Personal best',nest.best.toLocaleString('en-US')+' points · '+nest.chain+' chain','cat')+entry('Neighborhood', (run.event||'Regular block')+' · Heat '+heatRank()+'/6 · '+run.heatScrap+' bonus scrap','world')
 }else if(k==='help'){
  html=[
   ['move','Move','Drag the left stick. Keep steering while attacking with your right thumb.'],
   ['fish','Feed the kittens','Collect six fish before the shelter. Take extras home in your bag. A clean block earns 50 points per carried fish, up to 500.'],
   ['claw','Tap or hold Claw','Tap repeatedly or hold for heavy, continuous attacks. Fight spirits or sprint past them. Heavy hits pierce striped armor. Hold beside cars to wreck them for shields.'],
   ['aim','Aim a strike or dash','Drag from Claw or Dash toward a target. Release to launch.'],
   ['cancel','Cancel aiming','Drag back to the center of the button before you lift your thumb.'],
   ['jump','Jump and climb','Tap Jump again beside a fence or pipe to climb. Follow mint ledges. Bounce off bags.'],
   ['hold','Pounce','Hold Jump until a foe is marked. Release to dive.'],
   ['slam','Slam or slide','Pull the stick down while falling to slam. Hold down and tap Dash on the ground to slide.'],
   ['cat','Evolve','Pick a skill when the cards appear. The first is selected after 10 seconds. See My Cat for pairs. Hold the colored special and tap Swap to cycle.'],
   ['aim','Bazooka and Blink','Tank and Shadow keep dedicated buttons. Steer to aim rockets. Tap for each shot or hold to repeat. Fury fires three. Blink hides you briefly.'],
   ['gear','Street pickups','Milk heals or shields. Pink yarn traps pursuers for 3 seconds. A mint paw protects for 5 seconds. Hit hydrants twice and claw carts or cans to launch them.'],
   ['world','Keyboard','WASD or arrows move. J jumps, K claws, L dashes. B fires, N blinks, M uses a special, Q swaps, E enters a route. Use 1–3 to choose skills and P to pause.']
  ].map(([ic,n,d])=>entry(n,d,ic)).join('')
 }else if(k==='prefs'){
  html='<span class="settings">'+[
   ['difficulty','Mode · '+(rampage?'Rampage':'Classic'),'Rampage revives you, heals every third KO and grants 8 seconds of Fury. Classic allows defeat.'],
   ['sounds','Effects · '+(muted?'Off':mix?'On':'Enable'),'Action sounds only.'],
   ['sizing','Buttons · '+(nest.large?'Large':'Standard'),'Adjust the joystick and attack targets together.'],
   ['tips','Tips · '+(nest.tips===false?'Off':'On'),'Show brief controls as you play. Turn on to replay tips.'],
   ...(reduced?[]:[['steady','Camera · '+(steady?'Steady':'Dynamic'),'Steady reduces movement and impact effects.']])
  ].map(([id,n,d])=>'<span><button id="'+id+'">'+n+'</button><small>'+d+'</small></span>').join('')+'</span>'
 }
 panel('guide',pages28[k],html,'Resume',resumeTrip);
 if(k==='visit')$('#cashout').onclick=cashOut;
 if(k==='prefs'){
  $('#difficulty').onclick=()=>{toggleRampage();$('#difficulty').textContent='Mode · '+(rampage?'Rampage':'Classic')};
  $('#sounds').onclick=()=>{toggleSound();$('#sounds').textContent='Effects · '+(muted?'Off':'On')};
  if(!reduced)$('#steady').onclick=()=>{steadyView();$('#steady').textContent='Camera · '+(steady?'Steady':'Dynamic')};
  $('#tips').onclick=()=>{nest.tips=nest.tips===false;nest.seenTips=0;run.tipEnd=0;saveNest();$('#tips').textContent='Tips · '+(nest.tips?'On':'Off')};
  $('#sizing').onclick=()=>{nest.large=!nest.large;saveNest();applySize();$('#sizing').textContent='Buttons · '+(nest.large?'Large':'Standard')}
 }
}
function applySize(){document.body?.classList.toggle('large',!!nest.large)}
const lessons=[
 ['fish','Collect 6 fish for the kittens'],
 ['jump','Tap Jump to clear obstacles'],
 ['claw','Hold Claw to attack nearby foes'],
 ['hold','Hold Claw beside a car to wreck it'],
 ['visit','Bring extra fish home from Pause'],
 ['cat','Thick Fur + Hungry Hunter unlock Tank']
];
function coach(){
 const tip=$('#coach');
 if(mode==='ready'&&nest.tips!==false&&!nest.seenTips){
  if(tip.hidden){tip.innerHTML=icon28('move')+'Drag the left stick to move';tip.hidden=false}
  return
 }
 if(mode!=='play'||nest.tips===false||run.joy>0||run.options||run.room||run.hunt!=null||timeout>0||run.recapTime>0||nearHatch()){
  if(!tip.hidden)tip.hidden=true;
  return
 }
 if(run.tipEnd>run.time){tip.hidden=false;return}
 if(!tip.hidden)tip.hidden=true;
 if(run.time<(run.tipEnd||0)+.6||nest.seenTips===63||run.time<(run.tipCheck||0))return;
 run.tipCheck=run.time+.25;
 const i=lessons.findIndex((_,j)=>!(nest.seenTips&(1<<j))&&(
  j===0?meals<6:j===1?boxs.some(o=>o.x>=cat.x-10&&o.x<cat.x+140):
  j===2?foes.some(e=>!e.dead&&abs(cat.x-e.x)<150):
  j===3?boxs.some(o=>o.type==='car'&&abs(cat.x-o.x)<140):
  j===4?run.bag>0||meals>=6:run.time>18&&!run.tank));
 if(i<0)return;
 const [ic,msg]=lessons[i];tip.innerHTML=icon28(ic)+msg;tip.hidden=false;
 run.tipEnd=run.time+2.6;nest.seenTips=(nest.seenTips||0)|(1<<i)
}
const skillColors=['#7ffaff','#cba1ff','#b7ddff','#ffc754','#83ffb9','#ff826c'];
const shortSkills=['Reach +25%','Extra jump','Block a hit','Fish +50%','Fish magnet','Speed on hit'];
function offer(){
 run.next+=run.moves.length<6?21:35;
 const ids=[0,1,2,3,4,5];run.options=[];run.timer=10;
 while(run.options.length<3)run.options.push(ids.splice(Math.floor(Math.random()*ids.length),1)[0]);
 const missing=ids.find(i=>!run.learned[i]);
 if(missing!==undefined&&run.options.every(i=>run.learned[i]))run.options[0]=missing;
 const partner=ids.find(i=>unlockWith(i));
 if(partner!==undefined&&!run.options.some(i=>unlockWith(i)))run.options[2]=partner;
 if(!run.tank&&run.next<=77){
  const want=run.learned[2]||run.level[2]?3:2;
  if(!run.options.includes(want))run.options[1]=want
 }
 $('#draft').innerHTML=run.options.map((i,n)=>'<button style="--skill:'+skillColors[i]+'" id="pick'+n+'">'+(n+1)+' '+perks[i][0]+'<small>'+(unlockWith(i)?.name||shortSkills[i])+'</small></button>').join('')+'<i></i>';
 for(let n=0;n<3;n++)$('#pick'+n).onclick=()=>choose(n);
 $('#draft').hidden=false
}
function choose(n){
 if(mode!=='play'||!run.options||run.joy>0)return;
 const i=run.options[n];run.options=null;$('#draft').hidden=true;
 if(i>=6){
  const j=i-6;run.mastery[j]++;run.ranks++;
  if(j===2)run.level[2]++;
  say('MASTERY · '+masterySkills[j][0].toUpperCase()+' '+run.mastery[j]);
  emit(cat.x,cat.y-22,12,gold);cue(330,1320,.18,.16);return
 }
 run.learned[i]=true;run.level[i]++;run.flash=i;run.glow=1.2;
 say(perks[i][0].toUpperCase()+'  +'+run.level[i]);emit(cat.x,cat.y-26,16,skillColors[i],1.15);cue(470,1190,.11,.26);for(const f of forms)if(!run[f.flag]&&f.pair.includes(i)&&f.pair.every(j=>run.level[j]||run.learned[j]))evolve(f)
}
function inlineTick(dt){
 run.glow=Math.max(0,run.glow-dt);
 if(run.joy>0){
   run.joy-=dt;
   if(run.chirp<4&&2.35-run.joy>.08+.135*run.chirp){cue(530+run.chirp*82,840+run.chirp*108,.063,.15);run.chirp++}
   if(run.joy<=0){$('#joy').hidden=true;$('#draft').hidden=!run.options}
   return
 }
 if(run.options){
   run.timer-=dt;$('#draft i').style.transform='scaleX('+Math.max(0,run.timer/10)+')';
   if(run.timer<=0)choose(0)
 }else if(!run.room&&run.time>=run.next)offer();
 else if(!run.room&&run.kills>=masteryAt[run.ranks])offerMastery()
}
function stalk(dt){
 const start=finish+72-LENGTH,d=cat.x-start;
 const warden=run.beast==='warden'||(heatRank()===6&&[1,2,9].includes(district%10)&&d<690);
 const beast=warden?'warden':district%10===6?'crow':district%10===4?'king':district%10===7?'golem':null;
 const ghost=district%5===0;
 if((!beast&&!ghost&&district%5!==3)||run.escaped===district)return;
 run.flashHit=Math.max(0,(run.flashHit||0)-dt);
 run.stagger=Math.max(0,(run.stagger||0)-dt);
 if(run.hunt==null&&d>140){run.beast=beast;run.split=false;run.spirit=warden?'THE WARDEN':beast==='crow'?'MOTHER CROW':beast==='king'?'RAT KING':beast?'GARBAGE GOLEM':ghost?'WRAITH':'TALL MAN';run.ghost=ghost;run.spiritHP=run.maxHP=warden?20:beast?(beast==="king"?12:16):ghost?5:7;run.hunt=start+370;run.warning=true;cue(104,29,.23,1.3)}
 if(run.warning&&d>405){run.warning=false;run.nextSmash=run.time+.65;run.hunt=cat.x-151;thump(1.3,cat.x)}
 if(run.hunt==null||run.warning)return;
 if(beast==='crow'){
  crowTick(dt);
  if(d>1090){run.flight=null;run.hunt=null;run.escaped=district;coolHeat(12);run.level[2]+=2;reward(cat.x,cat.y-48,'ESCAPED',1000);say('ESCAPED   +2 SHIELDS');run.escapes++}
  return
 }
 if(beast){bossTick(dt);if(mode!=='play')return}
 if(!run.stagger&&!run.buried)run.hunt+=dt*Math.min(149,112+district*2);
 if(Math.floor(run.time*2)!==Math.floor((run.time-dt)*2))thump(.8,cat.x);
 if(!run.buried&&cat.x-run.hunt<19&&!run.stagger){
   run.hunt=cat.x-(rampage?58:180);
   if(cat.inv<=0&&!cat.power&&!run.fury&&cat.dash<=dashDelay-dashTime){
     cat.inv=rampage?3:1.5;
     if(run.level[2]){run.level[2]--;}
     else{juice.red=rampage?.35:1;run.hurt=true;cat.hp--;survive();if(mode!=='play')return}
   }
 }
 if(d>1090){run.mark=null;run.buried=false;run.hunt=null;run.escaped=district;coolHeat(12);run.level[2]+=2;reward(cat.x,cat.y-48,'ESCAPED',1000);say('ESCAPED   +2 SHIELDS');run.escapes++}
}
const challenges=['Survive 5 minutes without claws','Collect 100 fish','20 giant knockouts','Escape the Tall Man','3 clean blocks in a row','Reach a 25 chain'];
function daily(){
 let date=new Date(),day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000,index=day%6;
 let done=[!run.used&&run.time>=300,run.fish>=100,run.giant>=20,run.escapes>0,run.clean>=3,juice.best>=25][index];
 if(done&&nest.day!==day){nest.day=day;score+=2500;saveNest();say('DAILY   +2500')}
 return (nest.day===day?'Daily complete · ':'Daily · ')+challenges[index]
}
