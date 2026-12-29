
const $=s=>document.querySelector(s),c=$('#hud');let g=c.getContext('2d');const ink='#19142f',white='#fff0c6',gold='#ffbf52',mint='#63f2cd',red='#ff565d',round=Math.round,abs=Math.abs,sin=Math.sin,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),rnd=n=>{let v=sin(n*44.72)*76543;return v-Math.floor(v)};
let w,h,topY,cam=0,t=0,stage=1,mode='ready',cat,foes,foods,finish,boxs,held={},ax=0,ay=0,stick=null,toast='',timeout=0,score=0,ac;
const blocks=new Map(), dashDelay=.19, dashTime=.19, normalDelay=.31, giantDelay=.22;
let pendingSize=false,scaleFactor=0,detailCap=3,slowFrames=0;
function resize(){
  pendingSize=false;
  const width=c.clientWidth||innerWidth,height=c.clientHeight||innerHeight;
  const stable=$('#measure').clientHeight||height;
  const unit=Math.min(width/312,stable/320);
  const prev=w;
  w=round(width/unit);h=round(height/unit);
  const res=Math.min(detailCap,w*h>190000?2:3,Math.max(2,round(unit*devicePixelRatio)));
  if(res!==scaleFactor){blocks.clear();scaleFactor=res}
  if(c.width===w*res&&c.height===h*res)return;
  c.width=w*res;c.height=h*res;
  g.setTransform(res,0,0,res,0,0);topY=round((h-320)*.49);g.imageSmoothingEnabled=false;
  if(cat){
    if(w!==prev){release();cam=clamp(cat.x-w*.38,0,Math.max(0,finish+82))}
    render()
  }
}
function queueResize(){if(!pendingSize){pendingSize=true;requestAnimationFrame(resize)}}
onresize=queueResize;
if(typeof ResizeObserver!='undefined'){
  const observer=new ResizeObserver(queueResize);
  observer.observe(c);observer.observe($('#measure'))
}
function preventZoom(e){if(e.cancelable)e.preventDefault()}
for(const event of ['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(event,preventZoom,{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)preventZoom(e)},{passive:false});
resize();
function r(x,y,a,b,col){g.fillStyle=col;g.fillRect(round(x),round(y),round(a),round(b))}
function label(s,x,y,n,col=white,align='center'){g.font='900 '+n+'px monospace';g.textAlign=align;g.fillStyle=ink;g.fillText(s,round(x+1),round(y+2));g.fillStyle=col;g.fillText(s,round(x),round(y))}
function line(x,y,X,Y,col,k=1){let n=Math.max(1,abs(X-x),abs(Y-y));for(let i=0;i<=n;i++)r(x+(X-x)*i/n,y+(Y-y)*i/n,k,k,col)}
function disk(x,y,m,col){for(let i=-m;i<=m;i++){let b=Math.floor(Math.sqrt(m*m-i*i));r(x-b,y+i,b*2+1,1,col)}}
function sprite(pattern,x,y,pal,size=1,face=1){pattern.forEach((row,b)=>[...row].forEach((k,a)=>{if(pal[k])r(x+(face==1?a:row.length-1-a)*size,y+b*size,size,size,pal[k])}))}
const kitty=[
'.............#....#..',
'............#o#..#o#.',
'............#of##fo#.',
'..##.......#ooooooo#.',
'.#ff#......#ororooo#.',
'.#o#.......#ooo#oo#.#',
'.#r#..######ooo#of#f#',
'..#o##oororo#offfff#.',
'...#ooooooooommmmm#..',
'....#ooroooooofff#...',
'....#oooooooffff#....',
'.....###########.....'],fur={'#':ink,o:'#ff973d',r:'#bb492e',f:white,m:mint};
const fish=['.....###....','#..##aaa##..','a##aaaaffa#.','aaaaffff#fa#','a##fffffff#.','#..##bbb##..','.....###....'];
function drawFish(x,y){sprite(fish,x-6,y-4,{'#':ink,a:'#66f6e2',b:'#1b94af',f:white})}
function world(){if(run.room)return flatRoom();
let sky=[['#41306f','#a65793','#ff806c','#ffc262'],['#1e2050','#53408a','#b15a98','#fb997c'],['#131633','#32356b','#545496','#51afb5']][stage-1];
r(0,-topY,w,180+topY,sky[0]);for(let i=0;i<36;i++){let q=i/12,a=Math.floor(q);let col='#';for(let k of [1,3,5])col+=round(parseInt(sky[a].slice(k,k+2),16)*(1-q+a)+parseInt(sky[a+1].slice(k,k+2),16)*(q-a)).toString(16).padStart(2,'0');r(0,6+i*3,w,3,col)}
for(let i=0;i<90;i++)r((rnd(i)*w+2*w-cam*.03)%w,rnd(i+6)*(topY+57)-topY,1,1,white);
let sun=round(w*.56-cam*.04);disk(sun,66,25,stage==3?'#c4e7ff':'#ffe68b');for(let a=0;a<5;a++)r(sun-25,68+a*5,51,1+a*.4,sky[2]);
for(let k=0;k<2;k++){let off=cam*(.12+k*.16),b=26+9*k;for(let i=Math.floor(off/b);i<(off+w)/b;i++){let x=i*b-off,y=98-rnd(i+k*42)*38+k*12,col=k?'#483561':'#8a4b79';r(x,y,b,130-y,col);r(x+5,y-5,12,5,col);r(x+9,y-13,1,12,col);for(let n=4;n<b-2;n+=6)for(let a=5;a<50;a+=7)if(rnd(i+n*7+a)>.52)r(x+n,y+a,3,3,k?'#d77875':'#fa9c80')}}
for(let i=0;i<w+130;i+=110){let x=i-round(cam*.45)%110;r(x,95,7,82,ink);line(x,118,x+19,98,ink,3)}
r(0,96,w,6,ink);r(0,96,w,1,'#be6b76');
for(let i=0;i<5;i++){let x=round((t*27+cam*-.42+i*65+10000*(w+470))%(w+470))-330;r(x,81,63,15,'#423355');r(x+2,80,59,2,'#995578');for(let a=3;a<61;a+=10)r(x+a,84,7,5,'#ffb46a');r(x,91,63,2,'#ca5f65')}
r(0,139,w,48,'#443550');
for(let i=Math.floor(cam/216)-1;i<=(cam+w)/216;i++){
let x=round(i*216-cam),id=(i+stage-1)%4;
if(id<0)continue;
if(x+414<0||x-3>w)continue;
let tile=blocks.get(i);
if(!tile){
  tile=document.createElement('canvas');tile.width=420*scaleFactor;tile.height=140*scaleFactor;
  const screen=g;g=tile.getContext('2d');g.scale(scaleFactor,scaleFactor);g.translate(4,-30);
  paintStore(i,id);g=screen;blocks.set(i,tile)
}
g.drawImage(tile,x-4,30,420,140);
}
r(0,164,w,23,'#ac7779');r(0,166,w,2,'#edab82');r(0,182,w,5,'#623e59');r(0,181,w,2,'#f0ad88');r(0,187,w,110,'#453b59');
for(let x=-(round(cam)%48);x<w;x+=48)r(x,165,2,17,'#674659');
for(let i=0;i<w/8;i++){let a=i+Math.floor(cam/8),x=i*8-cam%8,y=192+rnd(a)*92;r(x,y,4+rnd(a+1)*15,2,'#37314e');if(a%10==0){r(x,y,29,2,'#685473');r(x+9,y+3,27,1,'#90708b')}}
for(let x=-(round(cam)%72);x<w;x+=72)r(x,239,36,4,'#a97c68');
r(0,288,w,7,'#936272');r(0,288,w,2,'#e59c7e');r(0,295,w,h,'#251f3a');
for(let x=-(round(cam*1.34)%108);x<w;x+=108){r(x,299,95,4,'#473553');r(x+17,309,63,3,'#3b2a49');r(x+29,314,81,topY+12,ink)}
}
function sound(a,b){cue(a,b)}
const LENGTH=1296;
let district=1,originBlock=0,meals=0,behind=[],ahead=[];
function districtObjects(district,stage){
 const start=(district-1-originBlock)*LENGTH;
 const foods=[],boxs=[],foes=[];
 const offset=district===1?0:Math.floor(10*rnd(district+91));
 for(let i=0;i<10;i++)foods.push({x:start+155+i*106,y:[212,176,253,210,272,174,230,200,255,182][(i+offset)%10],kind:1});
 for(let i=0;i<stage+4;i++){
   const curb=i%2===district%2?278:176;
   const pose=i===0||i===3?'stand':(i+district)%3===0?'lie':'sit';
   foes.push({x:start+321+i*(LENGTH-452)/(stage+3),y:i===3?222:curb,pose,rise:pose==='stand'?1:0,kind:2,armor:district>=3&&i===2,stun:0,dir:-1,step:0,id:i})
 }
 if(rampage&&district>=2){
   // Sidekicks arrive just behind their leader. Leave the opposite lane open.
   const leaders=foes.slice();
   for(const e of leaders)for(let i=1;i<=2;i++)foes.push({...e,id:foes.length,armor:false,x:e.x+35*i,
     y:i===1?(e.y>220?176:278):e.y,
     pose:i===1?'sit':e.pose==='sit'?'lie':'stand',rise:i===1||e.pose==='sit'?0:1})
 }
 if(district>=2){
   foes.push(critter('dog',start+530,220,90));
   for(let j=0;j<3;j++)foes.push(critter('rat',start+805+j*24,179+j*46,91+j))
 }
 populateEvent(district,start,foods,foes);
 for(let i=0;i<6;i++)boxs.push({kind:3,x:start+239+i*172,y:[264,194,240,175,253,208][(i+offset)%6],id:i});
 // Stable for the preview and the active street. One pickup in blocks 2–4 of each four-block group.
 const slot=2+Math.floor(3*rnd(run.seed+Math.floor((district-1)/4)));
 const index=Math.floor(3*rnd(run.seed+district*73));
 const boosts=(district-1)%4+1===slot?[{x:start+[332,612,966][index],y:[182,206,244][index],kind:5}]:[];
 boxs.splice(2,3);boxs.push(...setPieces(start,district));
 for(const stop of boxs)if(stop.type==='stop'){
   // Coordinates in a preview and in an active block must get identical riders.
   const roll=rnd(run.seed+district*31+stop.x-start);
   const riders=roll<.42?1:roll<.82?2:3;
   for(let i=0;i<riders;i++)foes.push({x:stop.x+32*(i-(riders-1)/2),y:stop.y+2,pose:"bench",rise:0,kind:2,id:foes.length,stun:0,step:0,dir:i===1?-1:1,rider:true,seat:i,elder:i===0,school:i>0})
 }
 return {foods,foes,boxs,boosts}
}
function populate(){run.turn=null;run.event=neighborhood(district);run.scrap=[];run.flight=null;run.grounded=0;run.altitude=78;run.birdY=cat.y;run.hunt=null;run.warning=false;run.stagger=run.flashHit=0;run.effects=[];run.beast=null;run.buried=false;run.mark=null;run.shells=[];run.blades=[];run.pulses=[];run.trails=[];run.trail=null;run.arcs=[];cat.focus=null;run.quiet=false;run.sighting=null;run.dread=0;run.lastPhase=-1;
 blocks.clear();finish=(district-originBlock)*LENGTH-72;meals=0;
 ({foods,foes,boxs,boosts}=districtObjects(district,stage));
 ahead=Object.values(districtObjects(district+1,stage%3+1)).flat().map(o=>({...o,past:true}));
}
function init(){newTrip();starter();
 blocks.clear();motes.length=0;district=stage=1;originBlock=0;behind=[];
 cat={x:90,y:219,z:0,v:0,hp:4,dir:1,dash:0,swipe:0,inv:0,step:0};
 finish=LENGTH;resetPower();fresh();cam=0;timeout=0;populate();mode='ready'
}
function nextDistrict(){cat.dive=null;mealsAtGate=meals;
 const fed=meals>=6,bonus=500*juice.mult;
 if(fed){score+=bonus;cat.hp=Math.min(4,cat.hp+1);cue(350,1430,.17,.42)}
 behind=[...boxs,...foods,...foes,...boosts,{kind:4,x:finish,y:162}].filter(o=>o.x>finish-w*.8).map(o=>({...o,past:true}));
 district++;stage=1+(district-1)%3;
 if(district-originBlock>31){
   let delta=30*LENGTH;originBlock+=30;cat.x-=delta;cam-=delta;
   for(let q of [...motes,...bits,...rings,...behind]){q.x-=delta;if(q.joints)for(let pt of q.joints)pt.x-=delta}
 }
 populate();checkpoint(fed,bonus);
}
function say(s){toast=s;timeout=1.7}
function count(){return meals}
function stop(m){menu(m)}
function activate(){if(mode=='ready')mode='play';try{unlock()}catch{}}
function action(k){if(mode!='ready'&&mode!='play')return;activate();let p=cat;
if(k=='pause')return stop('pause');
if(k==='dash')resetDash(p);
if(k==='swipe')p.swipe=0;
if(trick(k,p))return;
if(k=='jump'&&p.z>0&&run.air>=run.level[1]||p[k]>0){queue[k]=.115;return}
delete queue[k];
if(k=='jump'){if(p.z>0)run.air++;p.v=p.dash>dashDelay-dashTime?347:275;p.squash=-.12;sound(230,640)}
if(k=='dash'&&p.dash<=0){p.dash=dashDelay;p.dodge=false;let [a,b]=axes();p.dx=a||(!b?p.dir:0);p.dy=b;sound(430,80)}
if(k=='swipe'&&p.swipe<=0)claw(p)}
$('#pause').onpointerdown=e=>{e.preventDefault();action('pause')};
for(const k of ['jump','dash']){
 const button=$('#'+k);
 button.onpointerdown=e=>{
   e.preventDefault();if(!['play','ready'].includes(mode))return;
   if(k==='jump'){
     if(cat.leap)return;
     action('jump');cat.leap={id:e.pointerId,time:run.time}
   }else{
     if(cat.vector)return;
     activate();cat.vector={id:e.pointerId,x:e.clientX,y:e.clientY}
   }
   button.setPointerCapture(e.pointerId)
 };
 if(k==='dash')button.onpointermove=aimDash;
 const end=(e,cancel)=>k==='jump'?endLeap(e.pointerId,cancel):endDash(e,cancel);
 button.onpointerup=e=>end(e,false);
 button.onlostpointercapture=button.onpointercancel=e=>end(e,true)
}
$('#swipe').onpointerdown=e=>{
 e.preventDefault();if(cat.grip)return;
 beginClaw(e.pointerId,e.clientX,e.clientY);
 if(cat.grip)e.currentTarget.setPointerCapture(e.pointerId)
};
$('#swipe').onpointermove=dragClaw;
$('#swipe').onpointerup=e=>finishClaw(e.pointerId);
$('#swipe').onpointercancel=$('#swipe').onlostpointercapture=e=>finishClaw(e.pointerId,true);
function releaseStick(){stick=null;ax=ay=0;$('#knob').style.transform=''}
function release(){if(run)run.fire=run.heldMove=null;if(cat){cancelCharge();cat.vector=cat.leap=cat.follow=null}releaseStick()}
function drag(e){if(e.pointerId!==stick)return;let b=$('#pad').getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,m=Math.max(b.width*.33,Math.hypot(x,y));ax=x/m;ay=y/m;$('#knob').style.transform='translate('+ax*b.width*.33+'px,'+ay*b.height*.33+'px)'}
$('#pad').onpointerdown=e=>{activate();if(stick!==null)return;stick=e.pointerId;e.currentTarget.setPointerCapture(stick);drag(e)};
$('#pad').onpointermove=drag;$('#pad').onpointerup=$('#pad').onpointercancel=$('#pad').onlostpointercapture=e=>{if(e.pointerId===stick)releaseStick()};
function pressMove(id){
 if(mode!=='play'||!run.active)return;
 specialCast();run.heldMove={id,next:run.time+.31}
}
function liftMove(id){if(run.heldMove?.id===id)run.heldMove=null}
$('#special').onpointerdown=e=>{e.preventDefault();pressMove(e.pointerId);e.currentTarget.setPointerCapture(e.pointerId)};
$('#special').onpointerup=$('#special').onpointercancel=$('#special').onlostpointercapture=e=>liftMove(e.pointerId);
$('#swap').onpointerdown=e=>{e.preventDefault();switchMove()};
function fireDown(id){
 if(mode!=='play'||!run.tank)return;
 cast('rocket');run.fire={id,next:run.time+.16}
}
function fireUp(id){if(run.fire?.id===id)run.fire=null}
$('#rocket').onpointerdown=e=>{
 e.preventDefault();fireDown(e.pointerId);e.currentTarget.setPointerCapture(e.pointerId)
};
$('#rocket').onpointerup=$('#rocket').onlostpointercapture=$('#rocket').onpointercancel=e=>fireUp(e.pointerId);
$('#blink').onpointerdown=e=>{e.preventDefault();cast('blink')};
$('#detour').onpointerdown=e=>{e.preventDefault();useHatch()};
onkeydown=e=>{let k=e.key.toLowerCase();if(k.startsWith('arrow')||k==' ')e.preventDefault();if(e.repeat)return;if(run.options&&/^[123]$/.test(k))return choose(+k-1);if((k==='p'||k==='escape')&&!$('#modal').hidden){
 if(mode==='guide'&&k==='escape')return $('#back').click();
 if(mode==='workshop')return $('#go').click();
 if(mode==='pause'||mode==='guide')return resumeTrip()
}if($('#modal').hidden==false)return;held[k]=1;if(k==='e')return useHatch();if(k==='m')return pressMove('key');if(k==='q')return switchMove();if(k==='b')return fireDown('key');if(k==='n')return cast('blink');if(['a','d','w','s'].includes(k)||k.startsWith('arrow'))activate();let a={j:'jump',' ':'jump',k:'swipe',l:'dash',shift:'dash',escape:'pause',p:'pause'}[k];if(k==='k')beginClaw('key');else if(a){action(a);if(a==='jump'&&!cat.leap)cat.leap={id:k,time:run.time}}};
onkeyup=e=>{if(e.key.toLowerCase()==='m')liftMove('key');if(e.key.toLowerCase()==='b')fireUp('key');endLeap(e.key.toLowerCase());if(e.key.toLowerCase()==='k')finishClaw('key');delete held[e.key.toLowerCase()]};onblur=()=>{held={};release();if(mode=='play')stop('pause')};
function axes(){let a=ax+Number(!!(held.d||held.arrowright))-Number(!!(held.a||held.arrowleft)),b=ay+Number(!!(held.s||held.arrowdown))-Number(!!(held.w||held.arrowup)),n=Math.max(1,Math.hypot(a,b));return Math.hypot(a,b)<.12?[0,0]:[a/n,b/n]}
function update(dt){run.time+=dt;
run.fury=Math.max(0,run.fury-dt);run.window=Math.max(0,run.window-dt);if(!run.window)run.kos=0;
inlineTick(dt);if(!cat.z)run.air=0;inputBuffer(dt);let p=cat,[a,b]=axes();p.inv-=dt;p.swipe-=dt;p.dash-=dt;p.slide=Math.max(0,(p.slide||0)-dt);p.kick=Math.max(0,(p.kick||0)-dt);
let oldZ=p.z,wasAir=p.z>0,fall=-p.v;p.z=Math.max(0,p.z+p.v*dt);p.v=p.z?p.v-780*dt:0;
let fast=p.dash>dashDelay-dashTime;relicTick(fast);motion(dt,p,a,b,fast,wasAir&&!p.z,fall);streetTick(dt,p,b,oldZ,fall);
foods=foods.filter(o=>{if(Math.hypot(p.x-o.x,p.y-o.y)<Math.max(run.starter===2?20+25*run.rank:0,run.bell>0||run.level[4]?(run.bell>0?175:60)+20*run.level[4]:0)+35*run.mastery[1]){o.x+=(p.x-o.x)*dt*9;o.y+=(p.y-o.y)*dt*9}if(abs(p.x-o.x)<23&&abs(p.y-o.y)<17){emit(o.x,o.y-15,16,mint);reward(o.x,o.y-28,p.z>15?'AIR':'',(p.z>15?150:100)*(1+.5*run.level[3]),mint);run.fish++;if(run.room)run.room.count++;meals++;if(run.gear>=5)run.fullness=Math.min(15,(run.fullness||0)+1);return false}return true});
arsenalTick(p,fast,wasAir&&!p.z);wildTick(dt);tickPower(dt);for(let e of foes){if(e.dead)continue;e.stun-=dt;let dx=p.x-e.x,dy=p.y-e.y,m=Math.hypot(dx,dy);if(run.tank&&fast&&m<31&&!e.untargetable){impactEnemy(e,p.dir,1.6,'RAM!');continue}if(e.rider){
 if(e.stun<=0)scatter(e,p,dt,m);
 continue
}
if(e.patrol&&m>190&&!e.lure&&e.stun<=0){
  const dest=e.patrol+sin(run.time*2+e.id)*42;
  e.dir=Math.sign(dest-e.x)||1;e.x=ease(e.x,dest,7,dt);e.step+=dt*12;continue
 }
 if(e.stun>0||reactToStreet(e,p,dt,dx,dy,m)||m>210){
 if(e.rush){e.rush=null;e.windup=0}continue
}
if(tactics(e,p,dt,dx,dy,m))continue;
if(e.rush||e.stun>0){dx=p.x-e.x;dy=p.y-e.y;m=Math.hypot(dx,dy)}
else {e.dir=Math.sign(dx)||1;let v=(e.mutant?148:e.species?111:52+stage*10+e.id%3*5)*dt/Math.max(1,m);e.x+=dx*v;e.y+=dy*v;e.step+=dt*(10+stage+e.id%3);e.lean=dx/Math.max(1,m)}
if(!p.dodge&&fast&&!p.power&&p.inv<=0&&m<28&&e.risk!==true){e.risk=p.dx*dx+p.dy*dy<0}
if(fast&&e.risk&&!p.dodge&&!p.power&&p.inv<=0&&p.dx*dx+p.dy*dy>0&&m<29){p.dodge=true;gainFury(5);juice.close=1;run.slow=.21+.07*clamp(juice.speed/500,0,1);reward(p.x,p.y-58,'SLIP!',175);jolt(.22,p.dir);cue(990,155,.095,.22,p.x)}
if(!fast)e.risk=false;
if(!e.vaulted&&!p.power&&!fast&&!p.floor&&p.z>29&&Math.abs(dy)<12&&Math.abs(dx)<17&&juice.speed>92){
 e.vaulted=true;juice.close=.95;reward(p.x,p.y-p.z-15,'VAULT',125,mint)
}
if(!p.dive&&p.swing>0&&p.z>10&&p.v<0&&m<34&&!p.floor){impactEnemy(e,p.dir,1.35,'POUNCE');p.v=231;continue}
if(abs(dx)<22&&abs(dy)<15&&p.inv<=0&&!p.power&&!fast&&!run.fury&&p.z<22){p.inv=rampage?3:1.55;if(!rampage){juice.time=juice.chain=0;juice.mult=1;}juice.red=run.level[2]?.16:1;let push=1+juice.speed/610;jolt(push,-e.dir,.052);thump(push,p.x);p.vx=-e.dir*188;p.recoil=.24;p.v=150;p.thrown=1;emit(p.x,p.y-15,17,red);p.blocked=run.level[2]>0;if(p.blocked){run.level[2]--;}else {run.hurt=true;p.hp--;}e.stun=.65;e.x-=e.dir*45;if(p.blocked){cue(900,1830,.13,.16)}else{sound(180,44)}if(p.hp<=0){survive();if(mode!=='play')return}}}
if(run.room){routeTick();return}stalk(dt);if(mode!=='play')return;heatTick(dt);haunt(dt);if(mode!=="play")return;if(Math.floor(run.time)!==Math.floor(run.time-dt))daily();if(p.x>=finish+22)nextDistrict();
}
function actor(o){let x=round(o.x-cam),y=round(o.y);if(x< -115||x>w+115)return;if(o.kind===6)return flatProp(o,x,y);if(o.kind==5)return serum(o,x,y);

if(o.kind==1){y-=16+round(3*sin(t*4+x*.02));g.save();g.translate(x,y);g.scale(1.65,1.65);drawFish(0,0);g.restore();return}
if(o.kind==3){let col=o.id%2?'#29877e':'#ba663a';r(x-17,y-30,34,31,ink);r(x-15,y-28,30,26,col);r(x-14,y-27,28,3,o.id%2?mint:gold);if(o.id%2){r(x-19,y-33,38,5,ink);for(let a=-10;a<=10;a+=5)r(x+a,y-21,2,16,'#225361')}else{line(x-12,y-22,x+11,y-5,gold,3);line(x+11,y-22,x-12,y-5,gold,3)}weathered(x,y,o.id);return}
if(o.kind==4){r(x-34,y-42,68,43,ink);r(x-31,y-40,62,37,'#b46139');for(let a of [-13,13])sprite(kitty,x+a-11,y-45,fur);r(x-32,y-31,64,29,'#ea9351');r(x-35,y-32,70,5,gold);return}
if(o.species&&o.dead)return;if(o.mutant)oval(x,y-12,21,15,'#aaff6699');if(o.species)return flatCritter(o,x,y);if(o.kind==2)walker(o,x,y);else tabby(o,x,y)}
let street=null;
try{street=makeStreet()}catch(err){console.warn('3D initialization',err);$('#cinema').hidden=true}
const drawList=[];
function byDepth(a,b){return a.y-b.y-(a.fall===1?5:0)+(b.fall===1?5:0)}
function render(){coach();routeUI();specialUI();moveUI();
g.clearRect(0,0,w,h);
const visible=drawList;visible.length=0;
const middle=cam+w*.5,range=w*.66+78;
for(const group of [behind,ahead,boosts,boxs,foods,foes]){
 for(const o of group)if(abs(o.x-middle)<range)visible.push(o)
}
if(!run.room)visible.push({kind:4,x:finish,y:162});visible.push(cat);
visible.sort(byDepth);if(street&&street.frame(visible)){street.overlay()}
else{sceneCamera();world();lighting();drawInstinct((x,y)=>[x-cam,y]);visible.forEach(contact);visible.forEach(actor);debris();atmosphere();blurPass();
g.restore()}
if(run.hunt!=null){
 r(0,0,w,h,run.warning?'#17154342':'#100c3940');
 if(!street&&run.beast==='warden'){g.save();g.translate(run.hunt-cam,cat.y);g.scale(2,2);flatCritter({species:'dog',dir:1},0,0);g.restore()}else if(!street&&run.beast==='crow'){
    const x=run.hunt-cam,y=run.birdY-run.altitude-22;oval(x,y,20,13,ink);
    for(const s of [-1,1])shape('#584285',x,y,x+50*s,y-25*sin(t*8),x+27*s,y+13);
    oval(x+9,y-3,3,3,gold)
   }else if(!street)r(run.hunt-cam-9,topY+66,18,150,'#100c21');
 const bossTop=run.options||run.joy>0||nearHatch()?46:69;
 if(run.warning)label(run.spirit,w/2,bossTop+11,10,white);
 else{
   r(w/2-54,bossTop,108,16,ink);
   label(run.spirit+'  '+run.spiritHP+'/'+run.maxHP,w/2,bossTop+10,9,white);
   r(w/2-52,bossTop+13,104*run.spiritHP/run.maxHP,2,run.flashHit?white:run.ghost?mint:red)
 }
}
if(juice.close>0&&!steady){
 const edge=g.createLinearGradient(0,0,w,0);
 edge.addColorStop(0,'#64ffe8');edge.addColorStop(.19,'#64ffe800');edge.addColorStop(.81,'#64ffe800');edge.addColorStop(1,'#64ffe8');
 g.save();g.globalAlpha=juice.close*.28;r(0,0,w,h,edge);g.restore()
}
let yy=10,width=Math.min(w-72,374),left=round((w-width)/2)-(w<380?18:10);
r(left,yy,width,35,'#101722de');r(left,yy+34,width,1,'#f6b963');label(rampage?(run.fury?'FURY '+Math.ceil(run.fury)+'s':'RAMPAGE'):'HOOD KITTY',left+8,yy+13,11,run.fury?lime:gold,'left');
if(rampage){r(left+8,yy+15,61,2,'#534268');r(left+8,yy+15,61*(run.fury?run.fury/8:run.rage/100),2,run.fury?lime:gold)}
const milkActive=run.milkUntil>run.time;
if(milkActive)r(left+6,yy+17,66,15,run.milkGuard?'#356999':'#842847');
for(let i=0;i<4;i++)sprite(['.##.##.','#######','#######','.#####.','..###..','...#...'],left+8+i*16,yy+18,{'#':i<cat.hp?red:'#514360'},2);
drawFish(left+width*.44,yy+12);label((count()>6?count()+'!':count()+'/6'),left+width*.44+10,yy+16,12,mint,'left');label(milkActive?(run.milkGuard?'+1 SHIELD':'+1 HEART'):cat.power?'GIANT '+Math.ceil(cat.power)+'s':run.bag?'BAG '+run.bag:run.level[2]?'SHIELD '+run.level[2]:'SCORE',left+width-8,yy+14,10,milkActive?mint:cat.power?lime:gold,'right');label(String(score).padStart(6,'0'),left+width-8,yy+28,10,white,'right');
r(left+width*.37,yy+24,width*.31,3,'#534268');r(left+width*.37,yy+24,width*.31*clamp(1-(finish-cat.x)/LENGTH,0,1),3,mint);
drawHeat(left,yy,width);if(run.hunt==null||!nearHatch())drawRecap();
}
let last=performance.now(), frameCost=16,rawFrame=0;
function loop(now){
 rawFrame=now-last;
 if(mode==='play')advanceRecap(Math.max(0,rawFrame)/1000);
 let dt=clamp((now-last)/1000,0,.067);last=now;
 if(mode=='play'||mode=='ready'){
  if(now>0&&dt>=.066&&frameCost>23&&scaleFactor>1)slowFrames+=4;
  frameCost+=.045*(dt*1000-frameCost);
  slowFrames=frameCost>27?slowFrames+1:Math.max(0,slowFrames-2);
  if(slowFrames>(frameCost>42?8:38)&&scaleFactor>1){detailCap=frameCost>42?1:scaleFactor-1;slowFrames=0;juice.trail=false;queueResize()}
  if(juice.freeze>0){
    // Brief impact compression without dropping input or swallowing a whole frame.
    const pause=Math.min(dt,juice.freeze);juice.freeze-=pause;dt-=pause*.55
  }
  t+=dt;
  if(mode=='play'&&dt>0){if(run.slow>0){run.slow-=dt;dt*=.46}let n=Math.ceil(dt*120);for(let i=0;i<n&&mode==='play';i++)update(dt/n)}
  if(dt>0||juice.dirty){render();juice.dirty=false}audioFrame(dt)
 }
 requestAnimationFrame(loop)
}
$('#audio').onclick=toggleSound;
applySize();init();requestAnimationFrame(loop)

function paintStore(i,id){let x=0;
let width=146,y=39+round(rnd(i+32)*20),wall=['#9c484a','#525078','#783d5d','#946053'][id];
for(let a=141;a<210;a+=8){line(x+a,123,x+a+32,155,'#92758b');line(x+a,123,x+a-32,155,'#92758b')}
r(x+146,121,70,3,ink);r(x+180,117,4,43,ink);
r(x,y,width,165-y,wall);for(let a=y+4;a<158;a+=6)for(let n=2+(a%4)*3;n<137;n+=15)if(rnd(a*n)>.4)r(x+n,a,11,2,'#24193432');
r(x-3,y-3,152,7,ink);r(x-3,y-3,152,2,'#c58077');r(x+141,y,5,165-y,'#3e2948');
for(let n=8;n<135;n+=34){r(x+n,y+9,23,26,ink);r(x+n+3,y+12,17,19,rnd(i+n)>.44?'#ffac60':'#62456f');r(x+n+10,y+10,2,22,ink);r(x+n,y+21,23,2,ink);r(x+n-2,y+34,27,3,'#c98174')}
r(x+4,96,136,67,ink);r(x+8,99,128,19,['#aa3046','#236775','#713877','#ab503b'][id]);r(x+9,100,126,1,white);
label(['★  PIZZA  ★','WASH  24H','ARCADE','FISH  MART'][id],x+72,114,15,id%2?mint:gold);
for(let n=0;n<13;n++){r(x+n*11,119,11,10,n%2?'#ffdd9e':id%2?'#388995':'#d44051');r(x+n*11,127,11,3,n%2?'#c57656':'#8c3149')}
for(let n=9;n<130;n+=32){r(x+n,132,27,25,'#805471');r(x+n+1,133,25,20,'#e47c59');r(x+n,144,27,2,ink);r(x+n+4,136,4,14,'#ffb559');r(x+n,151,27,6,'#533552')}
r(x+70,130,33,34,ink);r(x+74,133,24,30,'#423859');r(x+76,135,20,16,'#6882a0');r(x+93,154,3,2,gold);label('OPEN',x+40,148,10,mint);
let pole=x+197;r(pole-2,61,4,107,ink);r(pole-16,60,20,3,ink);r(pole-20,62,13,4,gold);r(pole-18,64,9,2,white);
for(let n=0;n<216;n++){let v=n/216;r(pole+n,70+v*(1-v)*65,1,2,ink);r(pole+n,75+v*(1-v)*84,1,1,ink)}
}
