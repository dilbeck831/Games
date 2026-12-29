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
 $('#modal').hidden=false;$('h1').textContent=title;$('p').innerHTML=html;
 $('#go').hidden=!go;$('#go').textContent=go;$('#go').onclick=callback;
 $('article').scrollTop=0
}
function resumeTrip(){$('#joy').hidden=!(run.joy>0);$('#draft').hidden=!run.options||run.joy>0;unlock();$('#modal').hidden=true;mode='play'}
function startTrip(){unlock();$('#modal').hidden=true;score=0;init()}
function shelter(add=0){
 const tier=costs.filter(x=>nest.food>=x).length-1;
 panel('home',levels[tier],portraits()+'<span id="reaction">'+(add?'Dinner delivered! +'+add+' fish':'Tap a kitten to say hello.')+'</span><br>'+nest.food+' fish shared · '+(tier===6?'Fully restored':(costs[tier+1]-nest.food)+' to '+levels[tier+1])+benchLink()+'<br>Record '+nest.best+' pts · Best chain '+nest.chain+'<br>'+(canSave?'Saved in this browser':'Session only')+' · <span data-install>Hood Kitty V27</span>','NEW RUN',startTrip);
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
function menu(m){
 saveNest();let lost=m==='lost';
 panel(m,lost?'Caught!':'Paused','Block '+district+' · '+score+' pts · Record '+nest.best+'<br>'+(lost?'Dropped '+run.bag+' fish. Your shelter is safe.':'Bag '+run.bag+' · Shields '+run.level[2])+'<br>'+run.kills+' KOs · '+run.bosses+(run.bosses===1?' boss':' bosses')+(lost?'':benchLink())+heatReport()+'Look for glowing hatches on blocks ending in 1–7. Tap the route button or press E. Earn 3 scrap per clear. Tap Exit to leave early.'+loadout()+fieldGuide()+(lost?'':'<button id="difficulty">'+(rampage?'MODE · RAMPAGE':'MODE · CLASSIC')+'</button><br>Rampage auto-revives you. Every 3 KOs heal a heart. Fill Fury for 8 seconds of invincible attacks. Classic allows defeat.<br>Hold Claw to fight spirits or run past them.<br>')+daily()+'<br>Move with the stick or WASD. J jumps, K claws, L dashes.<br>Jump twice by a fence or pipe to scale it. Follow the mint ledges.<br>Down + dash slides. Down while falling slams. Hold Claw or K for a heavy hit and continuous attacks.<br>Drag Dash to aim, release to launch or return to cancel. Hold Jump to mark a foe and release to pounce.<br>Thick Fur + Hungry Hunter unlock Tank Cat. Dash through foes and breakables. Tap Bazooka (B) to lob a shell toward enemies. Steer to favor a direction. Tap for every shot or hold to fire continuously. Fury launches three bombs per shot. Dash, Blink and Claw respond to every tap. Pink yarn ties up nearby pursuers for 3 seconds. A mint paw protects you for 5 seconds.<br>Spring Paws + Adrenaline unlock Shadow Cat. Blink (N) teleports and hides you for a second. Thick Fur + Street Smarts unlock Celestial Cat, restoring a missing heart with brief protection every 15 seconds.<br>Sidestep orange charge lanes or jump over the rush.<br>Drag Claw to aim the next strike. Release to hit or drag back to cancel.<br>Razor Claws + Adrenaline unlock Berserker. Spring Paws + Street Smarts unlock Thunder Cat.<br>Gold-striped armor breaks on the first hit. A heavy strike pierces it.<br>Milk restores a heart or adds a shield at full health. Hit hydrants twice to destroy them.<br>Hold Claw beside a car to flatten it and earn a shield. Riders flee from each bus stop.<br>Claw carts and cans to launch them. Land on bags to bounce.<br>Six fish feed the kittens as you pass. Take extras home to save them. Carry them through a clean block for 50 points each, up to 500.<br>Tap a skill or press 1–3. The first activates after 10 seconds.<br><button id="visit">'+(lost?'SHELTER':'END RUN & GO HOME')+'</button> <span data-install>Hood Kitty V27</span>',lost?'TRY AGAIN':'RESUME',lost?startTrip:resumeTrip);
 if(!lost&&!reduced){
  $('p').innerHTML+='<br><button id="steady">'+(steady?'CAMERA · STEADY':'CAMERA · DYNAMIC')+'</button>';
  $('#steady').onclick=steadyView
 }
 if(!lost)bindBench();
 if(!lost)$('#difficulty').onclick=toggleRampage;
 $('#visit').onclick=lost?()=>shelter():cashOut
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
