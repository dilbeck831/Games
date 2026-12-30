const feel=typeof buildFeel==="function"?buildFeel():null
let gym=false
let moto=false
let snow=false,alpine,runSnow
let truck=false,hobby=false,bmx=false,barView=false
let street=false
let phase='home',arcade=false,high=false,muted=false,ac,rolling,volume,filter,points,remaining,record=0,topCombo,longest,bails,spawn=0,marker,active=false,elapsed=0
let x,z,y,angle,speed,vy,air,vert,grinding,manual,balance,drift,rideTime,dist,fall,fallHeight,landing,spin,flip,grab,linkTime,lock,revert,spinHeld,bankIn,charge,pressed={},keys={},fingers=new Map(),sx=0,sy=0,turn=0,push=0,camAngle=0,elev=0,camY=0,slope=0,notice='',timer=0,tip='',tipTime=0,popQueue=0,gap='',moveNames=[],base=0,mult=0,repeats={},balanceTime=0,lastMove='',railSide=1,catchTime=0
const fmt=n=>Math.floor(n).toLocaleString('en-US'),abs=Math.abs,now=()=>performance.now()/1000
function get(k){try{return +localStorage.getItem('bl_'+k)||0}catch{return 0}}
function save(k,v){try{localStorage.setItem('bl_'+k,v)}catch{}}
high=!!get('high');muted=!!get('mute')
function soundIcon(){$('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 5q6 7 0 14"/>'+(muted?'<path d="M2 2L22 22" stroke="#ff581e" stroke-width="3"/>':'')+'</svg>'}
function audio(){
 try{
 if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();let buf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),arr=buf.getChannelData(0);for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1;rolling=ac.createBufferSource();rolling.buffer=buf;rolling.loop=true;volume=ac.createGain();volume.gain.value=0;filter=ac.createBiquadFilter();filter.type='bandpass';rolling.connect(filter).connect(volume).connect(ac.destination);rolling.start()}
 ac.resume()
 }catch{}
}
function hit(f=155,d=.09,g=.13){
 if(!ac||muted)return
 let o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.value=f*(.98+.04*Math.random());o.frequency.exponentialRampToValueAtTime(f*.28,t+d);v.gain.value=g;v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v).connect(ac.destination);o.start();o.stop(t+d)
}
function toggleSound(){muted=!muted;feel?.sound();save('mute',+muted);soundIcon();audio();hit(500)}
$('sound').onclick=toggleSound;soundIcon()
function select(a){arcade=a;record=get((gym?'gym_':moto?'moto_':snow?'snow_':(truck?'truck_':hobby?'ranch_':bmx?'bmx_':'')+(street?'street':outdoor?'pool':hall?'bay10':''))+(a?'arcade':'practice'));$('practice').classList.toggle('on',!a);$('arcade').classList.toggle('on',a);$('desc').textContent=street?(a?'600 m · Beat the clock':'600 m · Downhill · No falls'):truck?(a?'2 minutes · Stunt, flip and slide':'Hold Style for flames · ↑ + Style for dust'):hobby?(a?'2 minutes · Style ↑ for lasso':'Style for hat · ↑ + Style for lasso'):gym?(a?'Floor routine · 90 seconds':'Free practice · Link skills') :a?'Score attack · 2 minutes':moto?'Forest descent · No falls':snow?'Endless halfpipe · No falls':bmx?'Free ride · No falls':'Free skate · No falls';$('best').innerHTML=(a?'BEST RUN':'BEST COMBO')+' &nbsp; <span class="accent">'+fmt(record)+'</span>'}
$('practice').onclick=()=>select(false);$('arcade').onclick=()=>select(true);select(false)
function msg(t,d=1.1){notice=t;timer=d}
function sportText(t){
 if(gym)return t.replaceAll('Keep skating','Keep going').replaceAll('Tricks','Skills')
 if(moto||snow)return t.replaceAll('skating','riding').replaceAll('Skate again','Ride again')
 if(truck)return t.replaceAll('Board','Stunt').replaceAll('BOARD','STUNT').replaceAll('Grab','Style').replaceAll('GRAB','STYLE').replaceAll('50-50','Frame slide').replaceAll('grabs','styles').replaceAll('skating','driving').replaceAll('Skate again','Drive again').replaceAll('Pop','Hop').replaceAll('POP','HOP').replaceAll('Manual / Nose manual','Wheelie / Stoppie')
 if(hobby)return t.replaceAll('Board','Horse').replaceAll('BOARD','HORSE').replaceAll('Grab','Style').replaceAll('GRAB','STYLE').replaceAll('grabs','styles').replaceAll('50-50','Boot slide').replaceAll('skating','riding').replaceAll('Skate again','Ride again').replaceAll('Pop','Hop').replaceAll('POP','HOP')
 return !bmx?t:t.replaceAll('Board · J','Bike · J').replaceAll('Grab · K','Style · K').replaceAll('50-50','Double peg').replaceAll('BOARD','BIKE').replaceAll('GRAB','STYLE').replaceAll('Board','Bike').replaceAll('Grab','Style').replaceAll('grabs','style tricks').replaceAll('skating','riding').replaceAll('Skate again','Ride again').replaceAll('Pop','Hop').replaceAll('POP','HOP')
}
function hint(t,d=3){tip=sportText(t);tipTime=d}
function clearChain(){moveNames=[];base=mult=balanceTime=0;repeats={};bankIn=0;lastMove=''}
function add(name,value,bonus=false){
 let n=repeats[name]||0;repeats[name]=n+1;base+=Math.floor(value*Math.max(.25,1-n*.25));if(!bonus)mult++
 moveNames.push(name);if(!bonus)feel?.skill(mult,value);lastMove=name;timer=0;bankIn=0;hit(350+mult*39,.065,.055)
}
function bankValue(){
 const total=base*clamp(mult,1,20)
 if(mult<3)return total
 const variety=Math.min(6,new Set(moveNames).size)
 return total+Math.round(total*Math.max(0,variety-2)*(arcade?.06:.04))
}
function bank(){
 if(base){let n=bankValue();feel?.cash(mult,n-base*clamp(mult,1,20));points+=n;topCombo=Math.max(topCombo,n);longest=Math.max(longest,mult);msg('+'+fmt(n)+'  /  '+moveNames.slice(-3).join(' + '),1.4);hit(890,.14,.09)
 if((arcade?points:n)>record){record=arcade?points:n;save((gym?'gym_':moto?'moto_':snow?'snow_':(truck?'truck_':hobby?'ranch_':bmx?'bmx_':'')+(street?'street':outdoor?'pool':hall?'bay10':''))+(arcade?'arcade':'practice'),record)}}
 clearChain()
}
let edgeGrace=0,bufferPower=0
// Only action buttons read this release snapshot. Steering always sees the live stick.
let flick=null,lateRail=null,followInvert=null,followGrab=null
function forgetActions(){
 flick=lateRail=followInvert=followGrab=nextAir=pendingInvert=null
 queuedFlip=false
}
function rememberStick(){
 const dx=sx+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0)
 const dy=sy+(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0)
 if(Math.hypot(dx,dy)>=.27)flick={dx,dy,until:now()+.15}
}
function actionDir(){
 const d=direction()
 return d<0&&flick&&now()<=flick.until?direction(flick.dx,flick.dy):d
}
function clearInput(){forgetActions();if(gym&&routine)routine.queue.length=0;downTap=null;popQueue=edgeGrace=0;if(moto&&mx)mx.cancelInputs();if(snow&&runSnow)runSnow.cancelInputs();dropRequest=false;grindIntent=false;grindBuffer=0;pressed={};keys={};sx=sy=charge=0;fingers.clear();$('stick').style.transform='';$('nub').style.transform='';document.querySelectorAll('.down').forEach(e=>e.classList.remove('down'))}
// The approach window follows distance to the coping, not a fixed timer.
const walls=[
 {left:15,right:33,lip:2,dir:1,h:4.03,r:4.2},
 {left:35,right:46,lip:8,dir:1,h:2.59,r:2.7},
 {left:35,right:46,lip:24,dir:-1,h:2.59,r:2.7},
 {left:4,right:13,lip:2,dir:1,h:3.072,r:3.2}
]
let dropRequest=false
let queuedWall=null,queuedFlip=false,grindBuffer=0,grindIntent=false,railAssist=0,railLift=0,railShift=0,releaseSpin=false,steerRate=0,camHeight=null
let momentum=0,earnedAir=false,stickAngle=null,sweep=0,orbitTime=0,orbitDir=1
const speedCap=()=>(street?21:bmx?16.5:15)+momentum*.65,extraLift=()=>momentum*.45
function rewardLanding(){
 if(earnedAir){
  momentum=Math.min(4,momentum+1)
  speed=Math.min(speedCap(),speed+1.45+.16*Math.min(3,Math.max(0,mult-1)))
 }
 earnedAir=false;orbitTime=sweep=0;stickAngle=null
}
function resetAssists(){
 forgetActions()
 downTap=null
 edgeGrace=popQueue=0
 momentum=0;earnedAir=false;orbitTime=sweep=0;stickAngle=null
 motion=motionState()
 stopSpin();hipGrace=0;repeatRail=null
 nextAir=null;popPower=railKind=grindKind=grabKind=0;nose=airPop=false
 queuedWall=null;queuedFlip=false;grindBuffer=0;grindIntent=false
 railAssist=railLift=railShift=steerRate=turn=push=0;releaseSpin=false;camHeight=null
}
function approach(){
 if(street||air||grinding||fall)return null
 if(outdoor||hall)return poolApproach()
 for(const w of walls){
  let d=(z-w.lip)*w.dir,heading=cos(angle)*w.dir
  if(w.lip!==2&&x>40&&x<41)continue
  if(heading<.26||d<0||d>w.r+clamp(speed*.29,1.85,4.3))continue
  let at=x+sin(angle)*d/heading
  if(x>w.left&&x<w.right&&at>w.left-1.2&&at<w.right+1.2)return w
 }
 return null
}
// Sample a reachable end as it passes. A late tap credits the short slide and
// goes straight to its dismount, never rewinding the rider to a rail behind them.
function sampleRailEnd(nz,uz){
 if(grinding||vert||fall||lock>0||flip||grab||invert||speed<2||vy>1.5)return
 if(abs(uz)<.4)return
 for(const r of (street?streetRails:rails)){
  const end=uz<0?r.a:r.b
  if((end-z)*uz<0||(nz-end)*uz<=0)continue
  if(street&&(upper?r.run!==upper:r.run))continue
  const dx=x-(r.kind?lane(-z)+r.offset:r.x),h=y-railTop(r,z)
  if(abs(dx)>1.4||h>.55||h<-(r.kind==='Guardrail'?1.04:r.kind==='Awning'?.39:.85))continue
  lateRail={r,left:.2,x}
  break
 }
}
function lateSlide(){
 if(!lateRail||grinding||vert||flip||invert||grab||vy>1.5||abs(x-lateRail.x)>1.65)return false
 const {r}=lateRail
 lateRail=null
 scoreSpin();stopSpin();grindKind=railKind
 add((r.kind?r.kind+' ':'')+grinds[railKind][0],grinds[railKind][1])
 hit(680);feel?.impact(.25)
 air=true;manual=false;bankIn=0;vy=Math.max(.75,vy);edgeGrace=.18
 lock=.06;grindIntent=dropRequest=false;grindBuffer=0;repeatRail=null;gap=''
 return true
}
function railTarget(){
 if(grinding||vert||fall||lock>0)return null
 if(street)return streetTarget()
 let dz=-cos(angle),dir=Math.sign(dz),dx=sin(angle)
 if(abs(dz)<.48)return null
 let best=null
 for(let r of rails){
  if(r.kind)continue
  let near=dir>0?r.a:r.b,far=dir>0?r.b:r.a
  let ahead=Math.max(0,(near-z)*dir),left=(far-z)*dir
  if(left<0||ahead>clamp(speed*1.36,8,hall?16:13))continue
  let offset=r.x-x,projected=offset-dx*ahead/abs(dz)
  let radius=hall?Math.min(4.6,1.83+.47*ahead):Math.min(4.2,1.4+.44*ahead)
  if(air&&dropRequest)radius=Math.min(radius,2.15)
  if(abs(projected)>radius||abs(offset)>radius+ahead*.46)continue
  let score=abs(projected)+ahead*.28
  if(!best||best.score>score)best={r,ahead,dir,near,offset,score}
 }
 return best
}
function steerToRail(target,dt){
 let {r,dir,ahead,offset}=target
 // Aim at an entry just inside the rail, then match the tangent.
 let toward=Math.atan2(offset,Math.max(1.4,ahead+1.05))
 let desired=dir>0?pi-toward:toward
 angle+=clamp(angular(angle,desired),-4.5*dt,4.5*dt)
 x+=offset*(1-Math.exp(-dt*(ahead<2?10:3.5)))
 if(!air)speed=Math.max(6.5,speed)
}
// Only an explicit Grind input shortens flight. Automatic regrinds keep trick airtime.
function railTop(r,at){
 if(r.kind)return grade(-at)+r.height+.05
 return mix(r.h1,r.h2,clamp((at-r.a)/(r.b-r.a),0,1))+.05
}
function pullToRail(target,uz,dt){
 if(!dropRequest||!air||flip||invert||grab||catchTime>0||pendingInvert)return
 const {r,dir,ahead,offset}=target,forward=abs(uz)*speed
 if(forward<2||abs(offset)>1.45||ahead>forward*.42)return
 const entry=ahead/forward,exit=((dir>0?r.b:r.a)-z)*dir/forward
 // Aim just inside the entry, or under the rider if already over the rail.
 const time=Math.max(.06,Math.min(entry+.105,exit-.035))
 const height=y-railTop(r,z+uz*speed*time)
 if(height<0||height>8)return
 const desired=clamp(11*time-height/time,-24,4.5)
 // Brake the ascent briskly, then converge without an instantaneous position jump.
 const accel=vy>0?140:96
 if(vy>desired)vy=Math.max(desired,vy-accel*dt)
}
function tryRail(target,uz){
 let r=target.r
 const lineX=r.kind?lane(-z)+r.offset:r.x
 if(z<r.a||z>r.b||abs(x-lineX)>1.4||abs(uz)<.4)return false
 let top=railTop(r,z)
 // Give the last few frames over a rail a little extra reach. The existing
 // railLift blend settles the visible rider onto the deck over 140 ms.
 const endDistance=uz>0?r.b-z:z-r.a
 const reach=dropRequest&&air&&vy<=0&&endDistance<speed*.12?1.35:.55
 if(y>top+reach||y<top-(r.kind==='Guardrail'?1.04:r.kind==='Awning'?.39:.85)||air&&vy>1.5||flip||invert)return false
 if(grab&&!arcade&&repeatRail===r)letGrab()
 if(grab)return false
 railShift=x-lineX;railLift=y-top;railAssist=.14
 grindKind=railKind;scoreSpin();x=lineX;y=top;angle=uz<0?0:pi
 if(street){
  crossSpeed=escapeTime=0
  if(repeatRail&&repeatRail!==r)add('Rail transfer',250,true)
 }
 if(repeatRail===r){add('Regrind',200,true);repeatRail=null}
 lateRail=null;repeatRail=null;dropRequest=false;edgeGrace=popQueue=0;stopSpin();grinding=r;air=manual=false;bankIn=0;vy=0;speed=Math.max(5,speed*.96)
 rewardLanding();balanceStart();hit(680);hint('Grind locked',1.1)
 grindIntent=false;grindBuffer=steerRate=0;gap='';return true
}

function place(pos){
 if(street){resetLines();canopy=null;crossSpeed=escapeTime=0}
 if(truck&&typeof wildfire!=='undefined')wildfire.clear()
 resetAssists()
 invert=pendingInvert=null;clearInput();clearChain();[x,z,angle]=pos;y=ground(x,z);speed=8.8;vy=fall=spin=landing=lock=revert=linkTime=catchTime=popQueue=slope=balance=dist=rideTime=0;air=manual=grinding=vert=flip=grab=false;gap='';camAngle=angle;elev=+high;camY=y
}
const starts=[[23,31.5,0],[8.6,8.25,pi],[38,13,0],null,[24,8,0],[25.1,7.3,.68]]
function start(i=0){audio();feel?.reset();feel?.sound();if(truck&&ac)startMotor();spawn=i;points=topCombo=longest=bails=elapsed=0;remaining=120;active=false;timer=0;if(gym)return floorStart();if(moto)return mxStart();if(snow)return snowStart();if(street){const [d,off]=practiceLines[i]||practiceLines[0];place([lane(d)+off,-d,0]);active=true}else place(i===3?marker:(hall?bayStarts:outdoor?coastStarts:starts)[i]);phase='play';screenMode();$('modal').hidden=$('home').hidden=true;$('hud').hidden=false;hint(hall?['Release Pop on the hip, then Grind','Tap Grind for the long rail','Hold Pop and release on the curve','Push up to roll','Pop off the orange edge','Grind the handrail or jump the seven','Release Pop on the first hip','Grind the eight or jump the stairs','Carve the open lane to the bowl'][i]:outdoor?['Tap Grind, then Pop and Flip','Pop from the rail and tap Flip','Hold Pop, release on the curve','Push up to roll','Pop at the first orange stripe','Grind the stairs','Tap Pop to launch off the hip','Tap Pop to launch off the hip'][i]:['Push up to roll  •  Tap the lit buttons','Tap Grind to lock onto the handrail','Roll forward  •  Tap Pop at the arrows','Push up to roll','Pop, then Grind in the air','Release Pop on the ramp to cross'][i],5);last=now();$('reset').ariaLabel=arcade?'Restart run':'Reset to start';if(street)hint('Hold Pop for speed · Steer to choose a line',3);paint(0)}
$('start').onclick=()=>start()
function menu(){feel?.reset();if(truck)wildfire.clear();hideTargets();clearInput();phase='home';feel?.mixMusic();screenMode();$('modal').hidden=$('hud').hidden=true;$('home').hidden=false;select(arcade)}
function modal(title,content,buttons){
 $('modal').hidden=false;let panel=$('panel');panel.innerHTML='<h2>'+title+'</h2>'+content
 for(let row of buttons){let d=document.createElement('div');d.className='row';for(let [name,fn,main] of row){let b=document.createElement('button');b.textContent=sportText(name);b.onclick=fn;if(main)b.className='primary';d.append(b)}panel.append(d)}panel.scrollTop=0
}
function help(page=0){
 if(typeof page!=='number')page=0
 if(street&&page===0)return modal('Puerto Sol','<p>Carve downhill to the harbor. Hold Pop to accelerate, release to jump. Pull back to brake. Steer left or right in the air. Circle to spin. Flick down to catch a nearby rail or drop faster over open ground.</p><p>Orange ramps launch you automatically. Steer to either edge and tap Grind for the gold guardrails. Land on an awning from above, then tap Grind for its gold lip. Hold Grind to link nearby edges. Aim and tap Grind to switch tricks. Pop out, trick and Grind again. Carve up the pipe walls for air. Follow the turquoise ramps to the rooftops, ride the orange kickers over gaps and grind the billboard tops. Try each line from Pause in Practice.</p>',[[['Tricks',()=>help(1)],['Back',()=>{if(phase==='pause')pause();else menu()}]]])
 if(gym)return floorHelp()
 if(moto)return mxHelp()
 if(snow)return snowHelp(page)
 let pages=[
 ['Controls','<p><b>Steer</b> with the left stick or WASD. Push up to build speed, pull back to brake. '+(!bmx?'Tap down on the stick in midair to drop quickly. ':'')+'In the air, sweep a circle or hold the stick sideways to spin. Release to line up. E and Q spin right and left. Enter the ramp at an angle to travel sideways. Use a small stick correction in the air to adjust the landing. If you launch while turning, center the stick first.</p><p><b>Pop · Space</b> Hold to accelerate and crouch. Release on the ramp or hip to launch. Full power in 0.30 seconds. Missed the lip? Release within 0.28 seconds. Land tricks for up to four speed and height boosts.</p><p><b>Flip · B</b> Aim up for a frontflip, down or center for a backflip, left or right for a side flip. Tap early in the air. Combine with Board or Grab on bigger jumps.</p><p><b>Manual · U</b> Swipe down on open space on the right near landing. Swipe up for a nose manual. Repeat to bank. Ramp landings include a revert. Balance up/down in manuals and left/right on rails.</p><p>Practice saves landings. Arcade keeps bails. V switches view, R resets, Esc pauses.</p>'],
 ['Trick list','<p>Aim the stick and tap Grind before reaching a rail or bowl edge. Tap Grind in the air to drop onto a rail below you. After popping off the rim, tap again to catch it early.</p>' + (!bmx?'<p><b>Bowl slides</b> Pop on the wall, then tap Grind or slide from Pop to Grind. Aim ↑ Noseslide, ↓ Tailslide or ← Bluntslide.</p>':'') + '<p> Center gives a 50-50. After locking on, steer to balance. Pop to jump off. You can also swipe from Grind, Board or Grab. Release grabs before landing.</p>'+trickMap()+'<div class="book">'+[
 ['Flip ↑ / ↓ · B','Frontflip / Backflip'],['Flip ← / →','Side flip'],['Air stick ← → · Q / E','Spin'],['Grind · Center','50-50'],['Right side ↓ / ↑','Manual / Nose manual']].map(([a,b])=>'<div><b>'+a+'</b><span>'+b+'</span></div>').join('')+'</div>'],
 ['Practice lines',hall?'<p><b>Center · Main</b> Ride the orange hip, then tap Grind to catch the long gold rail. Pop off toward the second hip.</p><p><b>Street · Left</b> The seven and eight stair sets face the same direction. Take the rails or jump the steps.</p><p><b>Air · Right</b> Carve the skewed hip, clear the freight gap and catch the flat rail.</p><p><b>Perimeter</b> Both outside lanes run clear. Ride up any curve for a return air or tap Grind to follow the coping.</p>':outdoor?'<p><b>Rails</b> · Tap Grind. Pop off, hit Flip and steer sideways, then land back on the rail. Regrind is automatic while the rail is beneath you. Tap Grind to drop out.</p><p><b>Bowl</b> · Release Pop on the curve, then hold the stick sideways to spin. Flip or Grab while spinning. Swipe down on the right near touchdown.</p><p><b>Pool edge</b> · Tap Grind on the curve or during your air. Pop into a trick for an automatic regrind. Tap Grind again to drop in.</p><p><b>Gap</b> · Jump at the orange stripe to cross the dip. <b>Stairs</b> · Jump or grind over the steps. Choose West hip or East hip. Tap Pop at the arrows or release near the crest for extra height.</p>':'<p><b>Carve · Big transfer</b><br>Hold Pop from the angled start and release on the ramp. Keep the stick centered to carry your line onto the mini ramp. Ease left or right to change your landing. Reset repeats the line.</p><p><b>Launch · Ramp to rail</b><br>Release Pop near the lip. Tap Flip and then Grind before the aerial cue disappears. The board drops onto the yellow rail. Pop off and Flip.</p><p><b>Vert · Cross the channel</b><br>Tap Pop to launch, then tap Pop again in the air to cross to the next ramp. Flip, then swipe down on the right as you land. Ride up the opposite wall and Pop again.</p><p><b>Vert · Coping grind</b><br>Tap Grind in the air instead of crossing. Pop off the top edge and Grab. Release before landing.</p><p><b>Rails · Street combo</b><br>Tap Grind, slide from Pop to Flip on exit, then swipe down on the right before landing.</p>']
 ]
 let [title,body]=pages[page]
 if(bmx&&page===0)body='<p><b>Hop · Space</b> Pedal with the stick or hold Hop to accelerate and preload. Release to bunny hop. Pull back to brake. Lean into a turn and pump through transitions.</p><p><b>Bike · J</b> Point and tap for a moving bike trick. <b>Style · K</b> Hold for a pose and release before touchdown. Center gives a barspin or no-hander. Use Flip for body rotations and Grind for pegs.</p><p>Use the camera button or V for chase, high and handlebar views. Swipe down on the right for a manual or up for a nose manual. Practice saves landings. Arcade keeps bails.</p>'
 if(hobby&&page===0)body='<p><b>Gallop</b> Push up or hold Hop (Space) to build speed. Release Hop to jump. Pull back to brake.</p><p><b>Style · K</b> Hold with the stick centered to lift your hat. Hold up + Style to spin the lasso. Release before landing. Swipe up on Style to switch to the rope.</p><p><b>Horse · J</b> Spin your stick horse. Add a Flip (B) or steer sideways in the air to spin. Tap Grind (I) to slide a fence rail.</p>'
 if(truck&&page===0)body='<p><b>Wildfire 77</b> Push forward to drive, pull back to brake. Hold Hop (Space) to accelerate and load the suspension. Release at the lip.</p><p><b>Stunt · J</b> Tap to spin, or aim for eight stunts. Tap Flip (B) for a backflip, up for a frontflip or sideways for a roll.</p><p><b>Style · K</b> Hold with a centered stick for twin flames. Aim up for Crop Duster. Release before landing. Layer Style over a Flip or follow a Stunt with Style.</p><p><b>Grind · I</b> Catch a rail or the coping. Hop off and trick back onto it. Swipe down on the right for a wheelie.</p>'
 modal(title,sportText(body),[[['Controls',()=>help(0)],['Tricks',()=>help(1)],['Lines',()=>help(2)]],[['Back',()=>phase==='home'?menu():pause(),true]]])
}
$('help').onclick=help
function resume(){phase='play';feel?.sound();screenMode();$('modal').hidden=true;last=now();audio()}
function pause(){
 if(phase==='home'||phase==='over')return
 phase='pause';feel?.mixMusic();screenMode();clearInput();grab=false;if(volume)volume.gain.value=0
 let buttons=[[['Resume',resume,true]],[['Tricks',()=>help(1)],[muted?'Sound off':'Sound on',()=>{toggleSound();pause()}],['Restart',()=>start(spawn)]]]
 buttons.push([[get('noMusic')?'Music off':'Music on',()=>{save('noMusic',+!get('noMusic'));feel?.sound();pause()}],[get('stats')?'FPS on':'FPS off',()=>{save('stats',+!get('stats'));pause()}]])
 if(street&&!arcade){
  buttons.push([['Full run',()=>start()],['Roof R',()=>start(1)],['Roof L',()=>start(2)]])
  buttons.push([['Half 1',()=>start(3)],['Half 2',()=>start(4)],['Quarter 1',()=>start(5)],['Quarter 2',()=>start(6)]])
 }
 if(!street&&!arcade&&!snow&&!moto&&!gym){buttons.push(hall?[['Main',()=>start()],['Rail',()=>start(1)],['Bowl',()=>start(2)],['Gap',()=>start(4)]]:outdoor?[['Main',()=>start()],['Rails',()=>start(1)],['Bowl',()=>start(2)],['Gap',()=>start(4)],['Stairs',()=>start(5)]]:[['Main',()=>start()],['Rails',()=>start(1)],['Vert',()=>start(2)],['Launch',()=>start(4)],['Carve',()=>start(5)]])
 if(hall)buttons.push([['7 stair',()=>start(5)],['8 stair',()=>start(7)],['Hips',()=>start(6)],['Cruise',()=>start(8)]])
 if(outdoor)buttons.push([['West hip',()=>start(6)],['East hip',()=>start(7)]])
 let row=[];if(!air&&!grinding&&!fall&&abs(y)<.01&&(hall?rim(x,z).r<bowlBase:x>3&&x<45&&z>3&&z<33))row.push(['Set marker',()=>{marker=[x,z,angle];spawn=3;hint('Marker saved');resume()}]);if(marker)row.push(['Use marker',()=>start(3)]);if(row.length)buttons.push(row)}
 buttons.push([['Exit to menu',()=>arcade&&active?modal('End run?','<p>Your current run will end.</p>',[[['Keep skating',resume],['Exit',menu]]]):menu()]])
 modal('Paused','<p>'+fmt(points)+' points &nbsp; / &nbsp; Best combo '+fmt(topCombo)+'</p><p>Link 3–6 different moves for up to '+(arcade?24:16)+'% extra when you bank.</p>',buttons)
}
function end(){phase='over';screenMode();clearInput();modal('Time up','<p><b>'+fmt(points)+' POINTS</b> &nbsp; / &nbsp; Best run '+fmt(record)+'</p><p>Best combo '+fmt(topCombo)+' · '+longest+' moves · '+bails+' bails</p>',[[['Skate again',()=>start(),true]],[['Main menu',menu]]])}
$('pause').onclick=pause
function view(){if(bmx&&!truck&&!hobby&&high){high=false;barView=true;return hint('Handlebar camera',1)}if(barView){barView=false;high=false;return hint('Chase camera',1)}high=!high;save('high',+high);hint(high?'High camera':'Chase camera',1)}
$('view').onclick=view
function reset(){feel?.reset();if(street)return start(spawn);if(gym||moto||snow||arcade)return start();place(spawn===3?marker:(hall?bayStarts:outdoor?coastStarts:starts)[spawn]);active=false;msg('Ready');hint('Push up to roll')}
$('reset').onclick=reset
const bailDuration=.35
function bail(t){
 if(fall||!arcade)return
 feel?.impact(.46+Math.hypot(speed,vy)/28,true);bails++;clearChain();msg(t+'  /  BAIL',1.35);hit(110,.27,.35)
 // Freeze the impact coordinates. A missed rail can be above the riding surface.
 fall=bailDuration;fallHeight=y;speed=vy=0
 manual=grinding=grab=flip=vert=air=false
 invert=pendingInvert=null
 let height=camHeight,poseState=motion
 resetAssists()
 camHeight=height;motion=poseState
 spin=landing=lock=revert=linkTime=catchTime=popQueue=balance=dist=rideTime=charge=0
 gap='';tipTime=0
 for(let k in pressed)if(pressed[k])release(k,true)
}
function recover(){
 fall=0;y=ground(x,z)
 // Drop back into the bowl instead of immediately launching off the coping.
 if(hall||outdoor){
  let p=rim(x,z)
  if(p.r>bowlLip-.08&&sin(angle)*p.nx-cos(angle)*p.nz>-.2){
   let along=clamp(-sin(angle)*p.nz-cos(angle)*p.nx,-.75,.75)
   let inward=Math.sqrt(1-along*along)
   angle=Math.atan2(-p.nx*inward-p.nz*along,p.nz*inward-p.nx*along)
  }
 }
 speed=6;active=true;lock=.3;landing=.22;motion.impact=.52
}

function releasePop(){
 lateRail=null
 let power=clamp(charge/.3,0,1),w=approach()
 if(street&&air&&['Street kicker','Rooftop entry','Roof gap','Halfpipe','Quarterpipe'].includes(gap)&&edgeGrace>0){
  vy+=(1.3+power*2.1)*Math.sqrt(9.8/22);edgeGrace=0;hit(310);return
 }
 if(street&&!air&&!grinding&&!fall){
  const off=x-lane(-z),p=pipeAt(-z,Math.sign(off))
  if(p&&pipeHeight(p,-z,off)>.4){
   pipeLaunch(p,Math.sign(off),(9.7+power*2+extraLift())*Math.sqrt(9.8/22));edgeGrace=0;return
  }
  if(upper)return jump((7.5+2.2*power)*Math.sqrt(9.8/22),power,true)
  const lip=streetJumps.find(j=>abs(x-j.x)<j.w&&-z>j.end-3.2&&-z<=j.end)
  if(lip){gap='Street kicker';return jump((8.2+power*2.4+lip.h*.5)*Math.sqrt(9.8/22),power,true)}
 }
 // Only natural edge exits get late pop. Never re-arm on an intentional jump.
 if(air&&!vert&&edgeGrace>0){
  vy=Math.max(vy,7.4+power*2.4+extraLift()-Math.max(0,.12-edgeGrace)*12)
  edgeGrace=0;hit(270);return
 }
 if(air&&!vert&&vy<0&&hipGrace<=0){popQueue=.15;bufferPower=power;return}
 // Quick taps in the run-up retain lip assist. Release on the incline starts flight now.
 if(w){
  let onFace=w.hip?hipHeight(w,x,z)>.003:w.pool?rim(x,z).r>=bowlBase:(z-w.lip)*w.dir<=w.r
  if(onFace){
   queuedWall=w;popPower=power
   if(w.hip)return hipLaunch(w)
   if(w.pool)return poolLaunch(rim(x,z))
   return launch(w)
  }
  if(charge>.1){
   if(!w.hip){queuedWall=w;popPower=power;return w.pool?poolLaunch(rim(x,z)):launch(w)}
   queuedWall=null;return jump(street?(6.8+2.4*power)*Math.sqrt(9.8/22):6.8+2.4*power,power,true)
  }
 }
 jump(street?(6.8+2.4*power)*Math.sqrt(9.8/22):6.8+2.4*power,power)
}
function jump(v=7.4,power=0,flat=false){
 lateRail=null
 v+=extraLift()
 if(fall)return
 if(grinding.rim)return leaveCoping(v)
 if(grinding.coping)return exitCoping(v)
 if(air){
  if(hipGrace>0&&gap==='Hip air'){
   vy=Math.max(vy,10.2+power*2.3+Math.min(1,speed*.065)+extraLift()-Math.max(0,.28-hipGrace)*12)
   hipGrace=0;hit(290);return
  }
  if(vert&&vert.t<.28&&!vert.popped&&!vert.recatch&&!vert.path){
   let old=vert.up
   vert.boostF=vert.t/vert.d;vert.popped=true;vert.up=(vert.pool?12.25+1.9*power:11.8+1.65*power)+extraLift();vert.d=2*vert.up/22
   vert.extra=(vert.up-old)*vert.t;vert.boostAt=vert.t;vy=vert.up-22*vert.t
   hit(305)
  }
  return
 }
 // A curb-side ollie should clear the front lip even from a slow roll.
 if(street&&!grinding&&!canopy&&!upper){
  const off=x-lane(-z)
  const lip=abs(off)>3&&sideLines.find(r=>r.kind==='Awning'&&r.side*off>0&&z>=r.a&&z-r.b<speed*.65)
  if(lip)v=Math.max(v,(Math.sqrt(44*(lip.height+.59))-speed*.09+power*.9)*Math.sqrt(9.8/22))
 }
 let w=!flat&&approach()
 if(w){if(!queuedWall)popPower=power;queuedWall=w;speed=Math.max(7.8,speed);bankIn=0;hint(w.hip?'Hip launch ready':'Pop ready  •  Trick at the lip',.8);return}
 if(!street&&!outdoor&&!hall&&x>4&&x<10&&z>=8&&z<=12&&cos(angle)<-.5)gap='Steps'
 if(grinding){dropRequest=!!pressed.grind;repeatRail=grinding;lock=.20;grindIntent=true;grindBuffer=1.35;railAssist=0}
 releaseSpin=false;air=true;grinding=manual=false;vy=v;spin=0;bankIn=0;hit(260);hint('Tap FLIP for a body flip or BOARD for a trick',1)
}
// A flip owns the board until its catch. A second input can be saved meanwhile.
const skateFlips={
 0:['Kickflip',250,.32,1,0],'-1':['Heelflip',275,.34,-1,0],
 1:['Shove-it',200,.28,0,.5],2:['Varial flip',400,.39,1,.5],
 3:['360 flip',550,.48,1,1],4:['Double kickflip',525,.51,2,0],5:['Hardflip',500,.435,1,-.5],6:['Inward heel',575,.45,-1,.5]
}
const skateGrabs=[['Melon',300],['Indy',325],['Nosegrab',350],['Tailgrab',350],['Mute',400],['Stalefish',450],['Method',475],['Rocket',525]]
// Clockwise from up. Sample the raw stick on button down, before steering filters.
const compass=['↑','↗','→','↘','↓','↙','←','↖'],flipDirs=[2,5,1,4,3,6,-1,0],grabDirs=[1,5,3,7,0,6,2,4]
function direction(dx=sx+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),dy=sy+(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0)){
 if(Math.hypot(dx,dy)<.27)return -1
 return (Math.round(Math.atan2(dx,dy)*4/pi)+8)%8
}
// Name, points, deck yaw, pitch, longitudinal contact (metres), crouch.
const skateGrinds=[
 ['50-50',150,0,0,0,.08],
 ['Boardslide',225,pi/2,0,0,.16],
 ['Nosegrind',250,0,-.18,-.257,.18],
 ['5-0',250,0,.18,.257,.15],
 ['Crooked',325,.49,-.24,-.257,.26],
 ['Noseslide',300,-pi/2,-.13,-.35,.22],
 ['Smith',350,-.44,-.17,.257,.28],
 ['Tailslide',300,pi/2,.13,.35,.22],
 ['Bluntslide',425,-pi/2,.65,.325,.33]
]
const bikeFlips={
 0:['Barspin',275,.36,0,0],'-1':['Reverse barspin',300,.37,0,0],
 1:['Crankflip',250,.34,0,0],2:['Tailwhip',450,.49,0,0],
 3:['Double tailwhip',825,.69,0,0],4:['Double barspin',575,.52,0,0],
 5:['Opposite whip',475,.49,0,0],6:['Whip to bar',750,.62,0,0]
}
const bikeStyles=[['No-hander',300],['Superman',525],['One-hander',200],['One-footer',225],['Tabletop',350],['Can-can',400],['Seat grab',425],['X-up',375]]
const bikeGrinds=[['Double peg',175,0,0,0],['Pedal grind',250,.08,0,0],['Toothpick',325,0,-.29,-.493],['Icepick',325,0,.29,.493],['Crooked',350,.23,0,0],['Toothpick hangover',425,-.39,-.21,-.493],['Smith',375,-.17,-.19,-.493],['Feeble',300,.17,.19,.493]]
let flips=skateFlips,grabs=skateGrabs,grinds=skateGrinds
const ranchStyles=[['Hats off',325],['Lasso',525],['Rodeo wave',200],['Star kick',275],['No hands',350],['Pike kick',425],['Buckaroo',425],['Victory',375]]
const ranchFlips=Object.fromEntries(Object.entries(bikeFlips).map(([i,v])=>[i,[['Pony spin','Forward roll','Ranch whip','Double spin','Tumbleweed','Reverse whip','Bronco whip'][i]||'Reverse spin',...v.slice(1)]]))
const ranchGrinds=bikeGrinds.map((v,i)=>[['Boot slide','Stirrup slide','Toe slide','Heel slide','Side saddle','Outlaw','Spur slide','Saddle slide'][i],...v.slice(1)])
const truckStunts={
 0:['Firestorm 360',325,.44,0,0],'-1':['Port roll',350,.48,0,0],1:['Starboard roll',350,.48,0,0],
 2:['Nose dive',400,.49,0,0],3:['Moon launch',425,.51,0,0],4:['Double back',875,.72,0,0],
 5:['Corkscrew',600,.59,0,0],6:['Reverse cork',625,.61,0,0]
}
const truckStyles=[['Flamethrower',325],['Crop Duster',500],['Nose stand',275],['Sky wheelie',275],['Left bicycle',375],['Right bicycle',375],['Neon fog',425],['Meteor shower',475]]
const truckGrinds=[['Frame slide',175,0,0],['Axle drag',250,.16,0],['Bumper kiss',325,0,-.29],['Hitch drag',325,0,.29],['Cross slide',350,1.57,0],['Nose crook',425,-.49,-.24],['Tail crook',375,.49,.24],['Door grind',400,-1.12,.11]]
function chooseSport(bike){
 bmx=bike;barView=false
 if(truck){flips=truckStunts;grabs=truckStyles;grinds=truckGrinds;return}
 if(hobby){flips=ranchFlips;grabs=ranchStyles;grinds=ranchGrinds;return}
 flips=bmx?bikeFlips:skateFlips;grabs=bmx?bikeStyles:skateGrabs;grinds=bmx?bikeGrinds:skateGrinds
}
const grindDirs=[2,5,1,7,3,6,1,4]
function lipPop(){
 return !bmx&&(hall||outdoor)&&(vert?.pool&&(vert.popped||vert.recatch)||queuedWall?.pool||pressed.pop&&rimAvailable())
}
function pickGrind(dir){
 // Preserve the ordinary rail map. A popped lip gets single-axis slide shortcuts.
 const slide=lipPop()||grinding?.slideEntry
 railKind=slide&&dir===0?5:slide&&dir===4?7:slide&&dir===6?8:grindDirs[dir]??0
 railSide=dir===2?-1:1
}
function trickMap(){
 return '<div class="directions"><b>Stick</b><b>Board · J</b><b>Grab · K</b><b>Grind · I</b>'+compass.map((a,i)=>'<span>'+a+'</span><span>'+flips[flipDirs[i]][0]+'</span><span>'+grabs[grabDirs[i]][0]+'</span><span>'+grinds[grindDirs[i]][0]+'</span>').join('')+'</div>'
}
let nextAir=null,popPower=0,railKind=0,grindKind=0,grabKind=0,nose=false,airPop=false
function flipMove(type){return {t:0,type}}
function doFlip(type=0){
 if(!air&&!queuedWall)jump()
 if(queuedWall){if(queuedFlip&&type===0&&queuedFlip.type===0)queuedFlip.type=4;else queuedFlip=flipMove(type);return}
 if(!air)return
 followGrab=null
 if(grab)letGrab()
 if(flip){
  if(flip.type===0&&flip.t<.21&&type===0){flip.type=4;hit(550,.04)}
  else if(flips[flip.type][2]-flip.t<=.200001)nextAir=flipMove(type)
 }else{flip=flipMove(type);hit(425,.045)}
}
function letGrab(){
 if(grab&&grab.t>=.095){
  let [name,value]=grabs[grab.type]
  earnedAir=true;add(name,value+Math.min(200,50*Math.floor(grab.t*4)));catchTime=.045
 }
 grab=false
}
// Read the raw stick at the tap so a fast flick is independent of steering smoothing.
let invert=null,pendingInvert=null
function requestInvert(){
 if(pendingInvert)return
 let dx=sx+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0)
 let dy=sy+(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0)
 if(Math.hypot(dx,dy)<.27&&flick&&now()<=flick.until){dx=flick.dx;dy=flick.dy}
 let side=Math.hypot(dx,dy)>=.27&&abs(dx)>abs(dy)
 let sign=side?(dx>0?-1:1):(dy>=.27?-1:1)
 let job={side,sign,name:side?(dx>0?'Right side flip':'Left side flip'):sign<0?'Frontflip':'Backflip'}
 if(!air&&!queuedWall)jump()
 if(invert){if(invert.d-invert.t<=.2)followInvert=job;return}
 if(air)beginInvert(job)
 else if(queuedWall)pendingInvert=job
}
function beginInvert(job){
 let gAir=street?9.8:22,left=vert?vert.d-vert.t:(vy+Math.sqrt(vy*vy+2*gAir*Math.max(0,y-ground(x,z))))/gAir
 if(left<.34){hint('Tap Flip earlier in the air',.8);return}
 invert={...job,t:0,d:clamp(left-.065,.30,.55)}
 orbitTime=sweep=0;stickAngle=null;releaseSpin=true
 hit(340,.06)
}
function advanceAir(dt){
 if(pendingInvert&&(air||!queuedWall)){
  let job=pendingInvert;pendingInvert=null
  if(air&&!invert)beginInvert(job)
 }
 if(invert&&air){
  invert.t+=dt
  if(invert.t>=invert.d){
   earnedAir=true;add(invert.name,600);invert=null
   if(followInvert){const next=followInvert;followInvert=null;beginInvert(next)}
   releaseSpin=abs(turn)>.22
  }
 }
 if(flip){
  flip.t+=dt
  let [name,value,duration]=flips[flip.type]
  if(flip.t>=duration){
   earnedAir=true;add(name,value);flip=nextAir||false;nextAir=null
   if(!flip&&(pressed.grab||followGrab!==null))grab={t:0,type:pressed.grab?grabKind:followGrab,tap:!pressed.grab}
   followGrab=null
  }
 }
 if(grab){grab.t+=dt;if(grab.tap&&grab.t>=.11)letGrab()}
}
function scoreSpin(){
 let halves=Math.round(spin/pi)
 if(abs(spin-halves*pi)>.68)halves=Math.trunc(spin/pi)
 if(!bmx&&abs(halves)%2)motion.switchYaw=motion.switchYaw?0:pi
 if(halves)earnedAir=true
 if(halves)add(abs(halves)*180+'°',Math.min(4,abs(halves))*150,true)
 spin=0
}
function route(v){
 if(v.wall===walls[0])return abs(x-26)<=6.8?'rail':'coping'
 return 'coping'
}
function chooseTrack(){
 let v=vert
 if(!v||v.path||v.t/v.d>.7)return false
 v.path=route(v);v.at=v.t;v.takeX=x;v.takeAngle=angle;v.startZ=z;v.startY=y;v.speedY=v.up-22*v.t
 if(v.path==='rail'){
  v.dest=26;v.endZ=12.35
  v.d=v.at+(v.speedY+Math.sqrt(v.speedY*v.speedY+44*(y-.51)))/22
  v.d=Math.max(v.d,v.at+.68)
 }else{
  let lo=v.lip===2?v.wall.left+.3:x<40.5?35.2:41.3,hi=v.lip===2?v.wall.right-.3:x<40.5?39.7:45.8
  v.dest=clamp(x+v.vx*(v.d-v.t)*.55,lo,hi);v.endZ=v.lip
  v.edgeDir=abs(v.vx)>1&&v.dest>lo+.7&&v.dest<hi-.7?Math.sign(v.vx):v.dest<(lo+hi)/2?1:-1
 }
 linkTime=0;dropRequest=false;grindIntent=false;grindBuffer=0;hit(530,.07)
 return true
}
function transfer(){
 let v=vert
 if(!v||v.lip===2||v.path||v.t/v.d>.68)return
 v.path='gap';v.at=v.t;v.takeX=x;v.dest=v.from<40.5?43.4:37.6;v.land=destination(v,v.dest);hit(480)
}
function catchTrack(v){
 if(invert&&arcade)return bail("Late flip")
 invert=null
 if(arcade&&(flip||grab||catchTime>0)){bail('Missed catch');return}
 if(grab)letGrab()
 flip=nextAir=false;scoreSpin()
 if(v.popped)add('Big air',300)
 rewardLanding()
 vert=air=manual=false;lock=0;bankIn=0;vy=0;linkTime=0;speed=clamp(speed,7,11)
 if(v.path==='rail'){
  x=26;z=12.35;y=.51;angle=pi
  tryRail({r:rails[0]},1);add('Wall to rail',450,true)
 }else{
  let lo=v.lip===2?v.wall.left+.3:x<40.5?35.2:41.3,hi=v.lip===2?v.wall.right-.3:x<40.5?39.7:45.8
  let dx=v.edgeDir
  grinding={coping:true,lo,hi,dx,dir:v.dir,lip:v.lip}
  x=clamp(x,lo,hi);z=v.lip;y=v.h+.06;angle=dx*pi/2;speed=5
  grindKind=railKind;balanceStart();hit(660)
 }
}
function exitCoping(jumpSpeed){
 let r=grinding
 angle=returnAngle(r.dir,r.dx*3.6);z=r.lip+r.dir*.1
 grinding=false;air=true;vy=jumpSpeed;lock=.36;speed=8.8;spin=0;railAssist=0;bankIn=0
 hit(270)
}
// Travel along the coping is independent of the skater's trick rotation.
function rampAt(px,pz){
 return walls.find(w=>px>=w.left&&px<=w.right&&!(w.lip!==2&&px>40&&px<41)&&(pz-w.lip)*w.dir>=0&&(pz-w.lip)*w.dir<w.r)
}
function rideCurve(w,delta){
 // Advance by distance around the arc, avoiding a vertical snap at the coping.
 let u=clamp(1-(z-w.lip)*w.dir/w.r,0,1)
 let theta=Math.asin(u)-delta*w.dir/w.r
 if(theta<0)return w.lip+w.dir*w.r*(1-theta)
 return w.lip+w.dir*w.r*(1-sin(Math.min(theta,pi/2)))
}
function returnAngle(dir,vx){
 return Math.atan2(vx,-dir*Math.max(4.2,Math.sqrt(Math.max(0,speed*speed-vx*vx))))
}
function laneAt(px){
 return px<40.5?clamp(px,35.46,39.54):clamp(px,41.46,45.54)
}
function destination(v,px){
 let w=v.wall,landing=w,tx=px,bonus=''
 if(w===walls[0]&&px>=34){
  landing=walls[1];tx=laneAt(px);bonus='Warehouse transfer'
 }else if(w===walls[0]&&px<14){
  landing=walls[3];tx=clamp(px,4.55,12.5);bonus='Street transfer'
 }else if(w===walls[3]&&px>=14){
  landing=walls[0];tx=clamp(px,15.5,32.5);bonus='Street transfer'
 }else if(w===walls[1]&&px<=33.7){
  landing=walls[0];tx=clamp(px,15.5,32.5);bonus='Warehouse transfer'
 }else if(w.lip!==2){
  tx=laneAt(px)
  if((tx<40.5)!==(v.from<40.5))bonus='Channel transfer'
 }else tx=clamp(px,w.left+.4,w.right-.4)
 return {wall:landing,x:tx,bonus}
}
function aerialLine(v,dt,f){
 // Short steering corrections move the landing point without rewriting the entry vector.
 if(f<.65){
  v.vx=clamp(v.vx+v.dir*turn*dt*11,-14,14)
  let projected=v.from+v.vx*v.d
  if(v.path==='gap')projected=clamp(projected,v.from<40.5?41.7:35.6,v.from<40.5?45.4:39.3)
  if(v.path==='gap')projected=mix(v.dest,projected,.35)
  let candidate=destination(v,projected)
  // Commit long crossings early enough to clear the deck and its barrier.
  if(f<.4||candidate.wall===v.land.wall)v.land=candidate
  else v.land=destination(v,clamp(projected,v.land.wall.left+.46,v.land.wall.right-.46))
 }
 let land=v.land,w=land.wall
 let t=v.path==='gap'?clamp((v.t-v.at)/(v.d-v.at),0,1):f
 let origin=v.path==='gap'?v.takeX:v.from
 let k=t*t*(3-2*t)
 let travel=land.x-origin
 let tangent=clamp(v.entryVX*(v.d-(v.at||0)),-abs(travel)*1.5,abs(travel)*1.5)
 let outVX=clamp((land.x-v.from)/v.d,-speed*.84,speed*.84)
 let room=Math.min(w.right-land.x,land.x-w.left)
 if(w.lip!==2)room=Math.min(room,abs(land.x-40.5)-.5)
 if(room<1.5)outVX*=clamp(room/1.5,.18,1)
 if(land.bonus)outVX*=.58
 // Let assisted crossings run out toward open wood on the far wall.
 if(w.lip!==2&&land.bonus){
  let space=outVX>0?45.35-land.x:land.x-35.65
  outVX=clamp(outVX,-speed*space/21,speed*space/21)
 }
 let tx=mix(origin,land.x,k)+t*(1-t)*((1-t)*tangent-t*outVX*(v.d-(v.at||0)))
 x+=clamp(tx-x,-dt*20,dt*20)
 let blend=clamp((f-.32)/.68,0,1)
 blend=blend*blend*(3-2*blend)
 z=mix(v.lip,w.lip,blend)+v.dir*(.012+.28*sin(f*pi))+(v.entryZ-v.lip-v.dir*.012)*(1-ease(f/.61))
 y+=blend*(w.h-v.h)
 if(f>.72)y+=(ground(land.x,w.lip+w.dir*.012)-w.h)*ease((f-.72)/.28)
 v.exit=returnAngle(w.dir,outVX)
 // Preserve the side of a carve even if a midair correction crosses center.
 let end=angular(v.old,v.exit)
 if(v.arcSign*end<0&&abs(end)>pi*.59)end+=v.arcSign*2*pi
 angle=v.old+end*f*f*(3-2*f)
}
function fly(v,dt){
 v.t=Math.min(v.d,v.t+dt)
 let f=v.t/v.d,tf=v.path?clamp((v.t-v.at)/(v.d-v.at),0,1):0
 y=arcHeight(v,v.h,f)
 if(!v.path||v.path==='gap')aerialLine(v,dt,f)
 else{
  let s=tf*tf*(3-2*tf)
  x=mix(v.takeX,v.dest,s)
  let exit=v.path==='rail'?pi:v.edgeDir*pi/2
  angle=v.takeAngle+angular(v.takeAngle,exit)*s
  if(v.path==='rail'){
   z=mix(v.startZ,v.endZ,tf*tf*(2-tf))
   let seconds=v.d-v.at
   y=mix(v.startY,.51,tf)+(v.speedY*seconds+v.startY-.51)*tf*(1-tf)
  }else z=mix(v.startZ,v.endZ,s)
 }
 if(v.t<v.d)return
 if(v.path==='rail'||v.path==='coping')return catchTrack(v)
 let land=v.land,w=land.wall
 x=land.x;angle=v.exit;z=w.lip+w.dir*.012;y=ground(x,z);speed=Math.max(8,speed*.97)
 if(land.bonus)add(land.bonus,w===v.wall?500:850)
 else if(v.popped&&abs(x-v.from)>4)add('Wide carve',Math.floor(abs(x-v.from))*65,true)
 landed(true)
}
function balanceStart(){balance=rideTime=dist=0;drift=mult%2?1:-1}
function link(){
 if(manual){manual=false;bank();return}
 if(grinding)return
 if(air){linkTime=.55;hint('Manual queued',.35);return}
 if(landing>0&&revert>0){add('Revert',100);speed*=.9;revert=.19}
 manual=true;linkTime=0;bankIn=0;balanceStart();hint('Balance ↑ ↓  •  Swipe down to bank',2)
}
let rotationGoal=0,rotationDir=1,spinMode=false,repeatRail=null
function stopSpin(){spinMode=false;rotationGoal=0;spinHeld=0}
function queueSpin(dir){
 if(!air&&!queuedWall)jump()
 rotationDir=dir;spinHeld=0
 if(!spinMode)rotationGoal=Math.round(spin/pi)*pi
 rotationGoal+=dir*pi;spinMode=true
}
function updateSpin(dt,target){
 if(invert&&!spinMode){spin=mix(spin,Math.round(spin/pi)*pi,1-Math.exp(-24*dt));return}
 if(spinMode){
  spinHeld+=dt
  if(pressed.spin&&spinHeld>.23&&abs(rotationGoal-spin)<.55){
   let gAir=street?9.8:22,remain=vert?vert.d-vert.t:(vy+Math.sqrt(Math.max(0,vy*vy+2*gAir*(y-ground(x,z)))))/gAir
   if(remain>.25)rotationGoal+=rotationDir*pi
  }
  spin+=clamp(rotationGoal-spin,-12.5*dt,12.5*dt)
 }else{
  // A sweeping thumb maintains one rotation direction through both halves of a circle.
  orbitTime-=dt
  if(Math.hypot(sx,sy)>.48){
   let theta=Math.atan2(sx,sy)
   if(stickAngle!==null){
    let delta=angular(stickAngle,theta)
    if(abs(delta)>1.85)sweep=0
    else if(abs(delta)>.001){
     sweep=sweep*delta<0?delta:sweep+delta
     if(abs(sweep)>(street?1.85:.85)){orbitDir=Math.sign(sweep);orbitTime=.19;releaseSpin=false}
    }
   }
   stickAngle=theta
  }else{stickAngle=null;sweep=orbitTime=0}
  if(abs(turn)<.22)releaseSpin=false
  let drive=orbitTime>0?orbitDir:street?0:abs(turn)>(vert?.62:.42)&&!releaseSpin?turn:0
  if(drive&&!target&&(!vert||vert.d-vert.t>.105))spin+=drive*9.2*dt
  else spin=mix(spin,Math.round(spin/pi)*pi,1-Math.exp(-24*dt))
 }
}

function press(k){
 downTap=null
 if(phase!=='play')return
 if(gym){
  if(arcade&&remaining<=0)return
  if(routine.input(k,actionDir())){pressed[k]=true;$(k)?.classList.add('down');hit(520,.045,.045)}
  return
 }
 if(moto){
  pressed[k]=true;$(k)?.classList.add('down');mx.action(k,actionDir());return
 }
 if(snow){
  pressed[k]=true;$(k)?.classList.add('down')
  if(k==='spin')runSnow.rotate(keys.KeyQ?-1:1)
  else runSnow.action(k,actionDir())
  return
 }
 if(fall){if(k==='pop')recover();return}
 if(arcade&&remaining<=0&&!air&&!manual&&!grinding)return
 active=true;pressed[k]=true;$(k)?.classList.add('down')
 if(k==='spin')queueSpin(keys.KeyQ||turn<-.35?-1:1)
 if(k==='pop'){popQueue=charge=0;airPop=!!vert;if(vert&&!vert.pool&&vert.lip!==2)transfer();else if(vert&&!vert.path)jump()}
 if(k==='grind'){
  pickGrind(grinding?direction():actionDir())
  if(lateRail&&railTarget()?.ahead!==0&&lateSlide())return
  if(street&&grinding?.kind&&direction()!==-1){
   if(dist>=1.6&&railKind!==grindKind){
    grindKind=railKind;dist=0;hit(620);feel?.impact(.28)
   }
   return
  }
  if(grinding.rim)return leaveCoping()
  if(vert&&vert.pool){
   if(vert.drop?.fast)vert.drop=null
   vert.catchEdge=true;vert.quickCatch=true;return
  }
  dropRequest=true
  if(air&&(repeatRail||street))lock=Math.min(lock,.065)
  if(rimAvailable()){
   grindIntent=true;grindBuffer=2.4;speed=Math.max(8,speed);return
  }
  if(vert){if(!chooseTrack()&&!vert.path)hint('Grind earlier on the next air',1.1);return}
  if(grinding.coping)return exitCoping(1.7)
  if(grinding){grinding=false;air=true;vy=2;lock=.38;dropRequest=false;grindIntent=false;grindBuffer=0}
  else{grindBuffer=1.5;grindIntent=true;hint('Grind ready',.75)}
 }
 if(k==='invert')requestInvert()
 if(k==='flip')doFlip(flipDirs[actionDir()]??0)
 if(k==='grab'){grabKind=grabDirs[actionDir()]??0;if(!air&&!queuedWall)jump();if(air&&!flip)grab={t:0,type:grabKind}
  else if(flip&&flips[flip.type][2]-flip.t<=.200001){nextAir=null;followGrab=grabKind}}
 if(k==='link'){nose=false;link()}
}
function release(k,cancel=false){
 if(!pressed[k])return;pressed[k]=false;$(k)?.classList.remove('down')
 if(gym)return
 if(moto){
  if(k==='grab')mx.held=false
  if(cancel)mx.cancelInputs(k);else if(k==='pop')mx.pop()
  return
 }
 if(snow){if(cancel)runSnow.cancelInputs(k);else if(k==='pop')runSnow.pop();if(k==='grab')runSnow.release(!cancel);return}
 if(fall)return
 if(k==='pop'&&!cancel){
  if(vert&&!vert.catchEdge&&(!vert.path||vert.path==='gap')&&vert.d-vert.t<=.15){
   popQueue=.15;bufferPower=clamp(charge/.3,0,1)
  }else if(!airPop||!air)releasePop()
 }
 if(cancel){
  if(k==='grab')followGrab=null
  if(k==='invert')followInvert=pendingInvert=null
  if(k==='flip'){nextAir=null;queuedFlip=false}
 }
 if(k==='grab'){if(!cancel)letGrab();else grab=false}
 if(k==='grind'&&cancel){dropRequest=false;grindBuffer=0;grindIntent=false;if(vert)vert.quickCatch=false}
}
// Recognize a discrete tap, not a held brake, diagonal trick or stick rotation.
let downTap=null
function beginDown(source){
 if(phase==='play'&&air&&!fall&&!bmx&&!gym&&!moto&&!snow&&!orbitTimeActive()&&(!pressed.grind||street))
  downTap={source,at:now()}
}
function orbitTimeActive(){return orbitTime>0||(!street&&abs(sweep)>.55)}
function finishDown(source){
 if(downTap?.source!==source)return
 const age=now()-downTap.at;downTap=null
 if(age>.29||phase!=='play'||!air||fall||grinding||orbitTimeActive())return
 if(vert?.pool){
  if(vert.catchEdge){vert.quickCatch=true;return}
  if(vert.drop||vert.d-vert.t<.09)return
  const r=rim(x,z).r,exitR=clamp(r-.65,bowlBase,bowlLip-.68)
  const finish=4.6*(1-Math.sqrt(Math.max(0,1-((exitR-bowlBase)/5)**2)))
  vert.drop={fast:true,exitR,finish,y,r,t:vert.t,age:0,d:Math.min(vert.d-vert.t,.14+Math.max(0,y-finish)*.034)}
 }else if(!vert){
  if(street&&downToRail())return
  if(vy<=-12)return
  vy=Math.min(vy,-clamp(6.2+(y-ground(x,z))*1.65,6.2,15))
  edgeGrace=hipGrace=popQueue=0
 }else return
 hit(135,.07,.055);hint('Fast drop',.34)
}
function downStick(f){
 if(downTap?.source===f){
  if(abs(sx)>.34||sy>.24)downTap=null
  else if(sy>-.22)finishDown(f)
 }
 if(sy<-.49&&abs(sx)<.24&&f.canDrop!==false){
  beginDown(f);f.canDrop=false
 }else if(Math.hypot(sx,sy)<.26)f.canDrop=true
 else if(abs(sx)>.34)f.canDrop=street
}
const hud=$('hud')
function stickMove(f,e){let a=e.clientX-f.x,b=f.y-e.clientY,r=Math.hypot(a,b),k=clamp((r-2)/40,0,1)/(r||1);if(k*r<.27)rememberStick();sx=a*k;sy=b*k;downStick(f);$('nub').style.transform='translate('+sx*42+'px,'+(-sy*42)+'px)';if(r>3)active=true}
hud.onpointerdown=e=>{
 if(phase!=='play'||e.target.closest('#top'))return
 let btn=e.target.closest('.action'),k=btn?.id;if(k&&[...fingers.values()].some(v=>v.k===k))return
 let f={x:e.clientX,y:e.clientY,k};if(!k){if(e.clientX>innerWidth*.49){
  f.k='manualSwipe';fingers.set(e.pointerId,f);try{hud.setPointerCapture(e.pointerId)}catch{}e.preventDefault();return
 }if([...fingers.values()].some(v=>v.k==='stick'))return;f.k='stick';let b=$('stick').getBoundingClientRect();if(e.target.closest('#stick')){f.x=b.x+b.width/2;f.y=b.y+b.height/2}
 else{$('stick').style.transform='translate('+(f.x-b.x-b.width/2)+'px,'+(f.y-b.y-b.height/2)+'px)'}stickMove(f,e);active=true}else press(k)
 fingers.set(e.pointerId,f);try{hud.setPointerCapture(e.pointerId)}catch{}e.preventDefault()
}
hud.onpointermove=e=>{
 let f=fingers.get(e.pointerId);if(!f)return;if(f.k==='stick')return stickMove(f,e)
 if(gym){
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.action')?.id
  if(target&&target!==f.k&&!pressed[target]&&f.k!=='manualSwipe'){release(f.k);press(f.k=target)}
  return
 }
 if(moto||snow){
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.action')?.id
  if(!target||target===f.k){f.over=null;return}
  if(f.over===target||target==='pop'||pressed[target])return
  f.over=target
  if(f.k==='pop'||(target==='grab'&&f.k!=='manualSwipe')){
   release(f.k);press(f.k=target)
  }else if(f.k!=='manualSwipe')(moto?mx:runSnow).action(target,actionDir())
  return
 }
 if(f.k==='manualSwipe'){
  let dy=e.clientY-f.y
  if(!fall&&!f.swiped&&abs(dy)>30&&abs(dy)>abs(e.clientX-f.x)*1.35){
   f.swiped=true;nose=dy<0;link()
  }
  return
 }
 let k=document.elementFromPoint(e.clientX,e.clientY)?.closest('.action')?.id
 let dx=e.clientX-f.x,dy=e.clientY-f.y
 if(!f.swiped&&Math.hypot(dx,dy)>16){
  f.swiped=true
  let side=abs(dx)>abs(dy)
  if(f.k==='flip'){
   let job=nextAir||flip||queuedFlip
   if(job&&job.t<.2)job.type=flipDirs[direction(dx,-dy)]
  }
  if(f.k==='grab'){grabKind=grabDirs[direction(dx,-dy)];if(followGrab!==null)followGrab=grabKind;if(grab)grab.type=grabKind}
  if(f.k==='grind'&&(!grinding||dist<.5)){pickGrind(direction(dx,-dy));if(grinding)grindKind=railKind}
 }
 if(f.k==='pop'&&(k==='flip'||k==='grab'||k==='invert'||k==='grind'&&!pressed.grind)){release(f.k);press(f.k=k);f.x=e.clientX;f.y=e.clientY;f.swiped=false}
 if(f.k==='grind'&&k==='pop'&&grinding){press(k);release(f.k);f.k=k}
}
function up(e){let f=fingers.get(e.pointerId);if(!f)return;fingers.delete(e.pointerId);if(f.k==='stick'){if(e.type==='pointerup'){rememberStick();finishDown(f)}else{flick=null;downTap=null}sx=sy=0;$('stick').style.transform='';$('nub').style.transform=''}else if(f.k!=='manualSwipe')release(f.k,e.type!=='pointerup')}
hud.onpointerup=hud.onpointercancel=hud.onlostpointercapture=up;addEventListener('pointerup',up);addEventListener('pointercancel',up);hud.oncontextmenu=e=>e.preventDefault()
const map={KeyB:'invert',KeyQ:'spin',KeyE:'spin',Space:'pop',KeyJ:'flip',KeyK:'grab',KeyI:'grind',KeyU:'link',KeyL:'flip',KeyF:'flip',KeyG:'flip'}
onkeydown=e=>{
 if(e.repeat)return
 if(e.code==='Escape'){if(phase==='play')pause();else if(phase==='pause')resume();return}
 if(phase!=='play')return
 e.preventDefault();let k=e.code;keys[k]=1
 if((k==='ArrowDown'||k==='KeyS')&&direction()===4)beginDown(k)
 else downTap=null
 if(map[k])press(map[k]);if(gym||moto||snow){if(k==='KeyR')reset();if(k==='KeyV')view();return}if(flip&&k==='KeyL')flip.type=1;if(flip&&k==='KeyJ'&&e.shiftKey)flip.type=-1;if(k==='KeyK'&&e.shiftKey){grabKind=1;if(grab)grab.type=1}
 if(k==='KeyU'&&e.shiftKey)nose=true
 if(k==='KeyI'&&e.shiftKey)pickGrind(6)
 if(k==='KeyF'||k==='KeyG'){let job=nextAir||flip||queuedFlip;if(job)job.type=k==='KeyF'?2:3}
 if(k==='KeyR')reset();if(k==='KeyV')view();if(/^(Key[WASD]|Arrow)/.test(k))active=true
}
onkeyup=e=>{if(/^(Key[WASD]|Arrow)/.test(e.code))rememberStick();finishDown(e.code);keys[e.code]=0;if(map[e.code])release(map[e.code])}
addEventListener('blur',()=>{if(phase==='play')pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase==='play')pause()})
matchMedia('(orientation:portrait)').addEventListener('change',()=>{if(phase==='play')pause()})
function landed(wall=false){
 followGrab=followInvert=null
 downTap=null
 if(invert&&arcade)return bail("Late flip")
 invert=null
 stopSpin();hipGrace=0;repeatRail=null
 let popped=vert&&vert.popped;nextAir=null
 if(!arcade){
  if(grab)letGrab()
  flip=grab=false;catchTime=0
  if(abs(spin-Math.round(spin/pi)*pi)>.68)spin=Math.trunc(spin/pi)*pi
 }
 if(flip||grab||catchTime>0)return bail(grab?'Release grab earlier':'Late catch')
 let halves=Math.round(spin/pi)
 if(abs(spin-halves*pi)>.68)return bail('Land straight')
 if(!bmx&&abs(halves)%2)motion.switchYaw=motion.switchYaw?0:pi
 if(halves)earnedAir=true
 if(halves)add(abs(halves)*180+'°',Math.min(4,abs(halves))*150,true)
 if(gap==='Steps'&&z>16.18)add('Stair set',250,true)
 if(gap==='Kicker'&&(z>=32||z<=29))add('Transfer',350,true)
 feel?.impact((vert?vert.up:abs(vy))/15)
 rewardLanding()
 motion.impact=clamp((vert?vert.up:abs(vy))/12,.42,1.15);gap='';spin=0;air=vert=false;landing=.22;revert=wall?.22:0;vy=0;hit(wall?105:155,.13,.19)
 if(wall&&popped)add('Big air',300)
 bankIn=.2;if(linkTime>0)link()
 edgeGrace=0
 if(popQueue>0&&!pressed.pop){
  popQueue=0;jump(6.8+bufferPower*2.4,bufferPower,true)
 }else popQueue=0
}
function launch(wall){
 let {dir,lip,h}=wall
 let pumped=!!queuedWall
 let strength=queuedWall?popPower:clamp(charge/.3,0,1)
 let up=pumped?11.8+strength*1.65+extraLift():clamp(speed*.79+.5,8.5,10)+extraLift()
 queuedWall=null;steerRate=0;releaseSpin=abs(turn)>.32
 let vx=sin(angle)*speed*1.12
 let d=2*up/22
 vert={entryY:y,entryZ:z,wall,popped:pumped,dir,lip,h,t:0,d,up,old:angle,from:x,vx,entryVX:vx,arcSign:abs(vx)>.08?Math.sign(vx)*dir:dir}
 vert.land=destination(vert,x+vx*d)
 air=true;vy=up;spin=0;manual=false;popQueue=0;bankIn=0;hit(245);hint(pumped?'Big air  •  Flip or Grab':'Tap Pop on approach for more air',.85)
 if(queuedFlip){flip=queuedFlip;queuedFlip=false}
 else if(pressed.grab)grab={t:0,type:grabKind}
 if(grindIntent)chooseTrack()
}
function tick(dt){
 if(!active)return
 elapsed+=dt
 if(arcade){remaining-=dt;if(remaining<=-10||remaining<=0&&!air&&!base)return end()}
 timer-=dt;tipTime-=dt;edgeGrace-=dt;hipGrace-=dt;lock-=dt;linkTime-=dt;landing-=dt;revert-=dt;catchTime-=dt;popQueue-=dt
 if(fall){
  fall-=dt
  y=mix(fallHeight,ground(x,z),ease((bailDuration-fall)/.16))
  if(fall<=0)recover()
  return
 }
 let a=clamp(sx+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),-1,1)
 let lateral=Math.sign(a)*Math.pow(clamp((abs(a)-.085)/.915,0,1),1.38)
 turn=mix(turn,lateral,1-Math.exp(-dt*(abs(lateral)<abs(turn)?48:31)))
 if(abs(turn)<.002)turn=0
 railAssist=Math.max(0,railAssist-dt);grindBuffer-=dt
 if(!pressed.grind&&grindBuffer<=0)dropRequest=grindIntent=false
 if(lateRail&&(lateRail.left-=dt)<=0)lateRail=null
 let target=grindIntent&&!rimAvailable()?railTarget():null
 if(street){
  if(grindIntent&&air&&abs(turn)>.52&&(!target||target.offset*turn<.1)&&!pressed.grind&&orbitTime<=0)escapeTime+=dt
  else escapeTime=0
  if(escapeTime>.095){
   grindIntent=dropRequest=false;grindBuffer=escapeTime=0;repeatRail=target=null
  }
 }else{
  if(repeatRail&&!dropRequest&&target&&target.r!==repeatRail)target=null
  if(target)steerToRail(target,dt)
 }
 if(queuedWall&&approach()!==queuedWall&&!(queuedWall.hip&&hipHeight(queuedWall,x,z)>.37)){
  let missedHip=queuedWall.hip,job=queuedFlip
  queuedWall=null;queuedFlip=false
  if(missedHip&&!air&&!grinding){jump(7.5+popPower*1.6);if(air&&job)flip=job}
 }
 push=clamp(sy+(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0),-1,1)
 if(pressed.pop)charge=Math.min(.3,charge+dt)
 if(bankIn>0&&!air&&!manual&&!grinding){bankIn-=dt;if(bankIn<=0){bank();if(arcade&&remaining<=0)return end()}}
 advanceAir(dt)
 if(manual||grinding){
 rideTime+=dt;balanceTime+=dt
 if(rideTime>.48)balance+=dt*(drift*Math.min(1.18,.22+.06*balanceTime)+.35*balance+1.82*(grinding?turn:-push))
 if(!arcade)balance=clamp(balance*Math.exp(-1.1*dt),-.86,.86)
 else if(abs(balance)>1)return bail('Lost balance')
 let d=dist;dist+=speed*dt
 if(manual&&d<1&&dist>=1)add(nose?'Nose manual':'Manual',nose?125:100)
 if(grinding&&d<.5&&dist>=.5)feel?.impact(.18+speed/42)
 if(grinding&&d<.5&&dist>=.5)add((grinding.rim?'Coping ':grinding.kind?grinding.kind+' ':'')+grinds[grindKind][0],grinds[grindKind][1])
 if(Math.floor(dist)>Math.floor(d))base+=grinding?40:25
 }
 if(grinding){
 let r=grinding
 if(r.kind)return grindSide(r,dt)
 if(r.rim)return alongCoping(dt)
 if(r.coping){x+=r.dx*speed*dt;if(x<=r.lo||x>=r.hi){x=clamp(x,r.lo,r.hi);exitCoping(1.6);edgeGrace=.18}return}
 z-=cos(angle)*speed*dt;x=r.x;y=mix(r.h1,r.h2,clamp((z-r.a)/(r.b-r.a),0,1))+.05
 if(street&&z<r.a){
  const next=rails.find(q=>q.b===r.a&&q.x===r.x)
  if(next){grinding=next;y=railTop(next,z);return}
 }
 if(z<r.a||z>r.b){tipTime=0;grinding=false;air=true;edgeGrace=.18;vy=.75;lock=.23}
 return
 }
 if(air){
 if(!vert?.quickCatch||spinMode)updateSpin(dt,target)
 if(vert&&vert.pool)return poolFlight(vert,dt)
 if(vert)return fly(vert,dt)
 }else{
 let curve=approach()
 let response=curve?.83:1
 steerRate=target?0:turn*mix(3.78,2.26,clamp(speed/14,0,1))*response
 if(bmx){
  // Bicycle yaw rate from steering angle, 986 mm wheelbase and a speed-dependent turn limit.
  let limit=Math.atan(.986*mix(3.25,1.8,clamp(speed/16,0,1))/Math.max(2.4,speed))
  motion.steering=mix(motion.steering,target?0:-turn*limit*response,1-Math.exp(-27*dt))
  steerRate=target?0:-Math.max(1.6,speed)*Math.tan(motion.steering)/.986
  motion.lean=mix(motion.lean,-Math.atan(speed*steerRate/29),1-Math.exp(-12*dt))
 }
 if(!street&&!(queuedWall?.pool&&grindIntent))angle+=steerRate*dt
 if(curve&&(queuedWall||pressed.pop)){

  speed=Math.max(7.8,speed)
  }
 if(!manual){
  let run=pressed.pop&&speed<13.6+momentum*.65
  if(street){
   const descent=clamp((grade(-z)-grade(-z+.2))*5,0,.52)
   // Slope supplies the drive. Drag is set so a steady descent settles near the old cruising speed.
   const accel=9.8*descent+push*(push<0?13:3.2)+(pressed.pop?4.2:0)-.0052*speed*speed-abs(turn)*.7-abs(Math.sin(angle))*speed*.08
   speed=clamp(speed+accel*dt,4,21+momentum*.65)
  }else if(bmx){
   let pedal=pressed.pop?1:Math.max(0,push)
   let drive=push<-.18?push*16:pedal*(10.8-.34*speed)
   let drag=(speed>7||push<-.18?.12+.009*speed*speed:0)+.18*abs(steerRate)
   speed=clamp(speed+dt*(drive-drag),0,speedCap())
   motion.cadence=mix(motion.cadence,pedal&&push>=-.18?Math.min(11,speed/.72):0,1-Math.exp(-16*dt))
   motion.crank=(motion.crank+dt*motion.cadence)%(2*pi)
  }else speed=clamp(speed+dt*(push<-.18?push*14:run?9.6:push>0?push*6:pressed.pop?0:speed>9?-.85:speed>1?.11:0),0,speedCap())
 }
 }
 // Roll into the fall line on downhill exits. Keep automatic launch windows unchanged.
 if(!street&&!air&&!manual&&!grinding&&speed>2&&!pressed.pop&&push>=0){
  let descent=ground(x,z)-ground(x+.25*sin(angle),z-.25*cos(angle))
  if(descent>.018)speed=Math.min(speedCap(),speed+dt*Math.min(2.4,descent*13.6))
 }
 if(grindIntent&&!air&&rimAvailable())aimAtCoping(dt)
 if(street)return streetMove(dt,target)
 let ux=sin(angle),uz=-cos(angle),nx=x+ux*speed*dt,nz=z+uz*speed*dt
 if(target)pullToRail(target,uz,dt)
 if(outdoor||hall)return poolRide(dt,nx,nz,target,uz)
 let face=!air&&rampAt(x,z)
 if(face&&nx>=face.left&&nx<=face.right)nz=rideCurve(face,uz*speed*dt)
 let ng=ground(nx,nz)
 if(nx<.8||nx>47.2||nz<.8||nz>35.2||(nx<3||nx>45)&&(nz<4.2||nz>31.8)){
 let side=nx<.8||nx>47.2,front=nz<.8||nz>35.2
 if(!side&&!front){side=abs(ux)>abs(uz);front=!side}
 angle=Math.atan2(side?-ux:ux,front?uz:-uz)
 speed=Math.max(speed*.84,5);if(arcade&&air&&flip)return bail('Wall hit');return
 }
 if(!air){
 let wall=walls.find(w=>(w.lip===2||nx<=40||nx>=41)&&nx>w.left&&nx<w.right&&(z-w.lip)*w.dir>=0&&(nz-w.lip)*w.dir<=.02&&uz*w.dir<-.22)
 if(wall){
  if(speed>3){launch(wall);return}
  angle+=pi;speed=5;return
 }
 if(ng-y>.55){angle=abs(ux)>.25?-angle:angle+pi;speed=Math.max(5,speed*.75);return}
 if(face&&abs(z-face.lip)<.04&&uz*face.dir<0&&abs(uz)<.23)angle=returnAngle(face.dir,ux*speed*.9)
 let onCurve=walls.some(w=>x>w.left&&x<w.right&&nx>w.left&&nx<w.right&&(z-w.lip)*w.dir>=0&&(z-w.lip)*w.dir<w.r+.1)
 if(y-ng>.34&&!onCurve){edgeGrace=.18;air=true;vy=0;manual=false;bankIn=0}
 if(nx>=34&&nx<=43&&((z<=29&&nz>29)||(z>=32&&nz<32))){edgeGrace=.18;air=true;vy=5.6;manual=false;gap='Kicker'}
 if(nx>=4&&nx<=10&&z<=12&&nz>12&&speed>7&&!target){edgeGrace=.18;air=true;vy=4;manual=false;gap='Steps'}
 }
 if(air&&!gap&&nx>=34&&nx<=43&&((z<=29&&nz>29)||(z>=32&&nz<32)))gap='Kicker'
 sampleRailEnd(nz,uz)
 x=nx;z=nz
 if(target&&tryRail(target,uz))return
 if(air){

 vy-=22*dt;y+=vy*dt
 if(y<=ng){
 y=ng
 if((z<2.8&&x>15&&x<33&&uz<0)||(x>35&&x<46&&((z<8.6&&z>6.3&&uz<0)||(z>23.4&&z<25.7&&uz>0))))angle+=pi
 landed()
 }
 }else{
 if(y-ng>.002&&push>=0)speed=Math.min(speedCap(),speed+(y-ng)*.66)
 y=ng
 }
}
function angular(a,b){return Math.atan2(sin(b-a),cos(b-a))}
function ease(t){t=clamp(t,0,1);return t*t*(3-2*t)}
// Join the measured position of the wheels to the parabolic flight and absorb late pop corrections.
function arcHeight(v,h,f){
 let rise=v.up*v.t-11*v.t*v.t
 let entryF=v.boostAt?v.boostF+(v.t-v.boostAt)*(1-v.boostF)/(v.d-v.boostAt):f
 let entry=((v.entryY??h)-h)*(1-ease(entryF/.68))
 let late=v.extra?v.extra*(1-ease((v.t-v.boostAt)/.32)):0
 return h+rise+entry-late
}
function motionState(){
 return {cadence:0,crank:0,steering:0,lean:0,wheelLift:0,pop:0,load:0,shock:0,time:0,entry:0,roll:0,c:.16,tuck:0,reach:0,grip:0,impact:1,switchYaw:0,facing:0,yaw:0,twist:0,tilt:0}
}
let motion=motionState(),wheelTravel=0
function ridePose(dt){
 let m=motion,blend=k=>1-Math.exp(-dt*k)
 let aim=0,bank=-turn*.135,tuck=0,kick=0,twist=0
 if(!air){
  m.time=0
  if(grinding?.kind)aim=Math.atan(grade(-z+.5)-grade(-z-.5))
  else if(grinding&&grinding.b>grinding.a)aim=Math.atan2((grinding.h2-grinding.h1)*(-cos(angle)),grinding.b-grinding.a)
  if(!grinding){
   let dx=sin(angle),dz=-cos(angle)
   aim=Math.atan((ground(x+dx*.16,z+dz*.16)-ground(x-dx*.16,z-dz*.16))/.32)
   if(street){
    const fast=clamp((speed-7)/15,0,1)
    const offset=x-lane(-z),pipe=pipeAt(-z,Math.sign(offset))
    if(pipe&&!upper&&abs(offset)>1.95){
     const arc=Math.asin(clamp((abs(offset)-1.95)/3.3,0,1))
     const face=arc*ease((-z-pipe.start)/6)*ease((pipe.end+z)/6)
     aim=face*sin(angle)*Math.sign(offset)
     bank=-Math.sign(offset)*face*cos(angle)
    }
    const yaw=typeof streetYaw==='number'?streetYaw:0
    const carveLean=clamp(Math.atan(speed*yaw/9.8),-.42,.42)
    bank-=carveLean;twist-=turn*.28
    tuck=fast*.54+.05*sin(wheelTravel*1.7)
   }else if(outdoor||hall){
    let p=rim(x,z)
    if(p.r>bowlBase){
     let theta=Math.asin(clamp((p.r-bowlBase)/5,0,1))
     aim=theta*(dx*p.nx+dz*p.nz)
     bank+=theta*(cos(angle)*p.nx+sin(angle)*p.nz)*.72
    }
   }else{
    let w=rampAt(x,z)
    if(w)aim=Math.asin(clamp(1-(z-w.lip)*w.dir/w.r,0,1))*cos(angle)*w.dir
   }
  }
 }else{
  if(!m.time)m.entry=slope
  m.time+=dt
  let height=Math.max(0,y-ground(x,z))
  let gAir=street?9.8:22,left=vert?vert.d-vert.t:clamp((vy+Math.sqrt(vy*vy+2*gAir*height))/gAir,0,3)
  let f=vert?vert.t/vert.d:m.time/(m.time+left)
  let arch=sin(pi*f),side=vert?(vert.sign||vert.arcSign||1):Math.sign(turn||1)
  let wall=vert&&!vert.recatch,catching=vert&&(vert.catchEdge||vert.path==='rail'||vert.path==='coping')
  tuck=ease(m.time/.18)*ease(left/.24)
  if(wall){
   let across=vert.pool?vert.along:vert.entryVX
   let face=1.24-.48*clamp(abs(across)/Math.max(1,speed),0,1)
   let exit=catching?0:vert.pool?face:1.18-.48*abs(sin(vert.exit??angle))
   aim=mix(Math.max(.5,m.entry),face,ease(f/.18))*(1-ease(f/.58))-exit*ease((f-.42)/.58)
   bank-=side*(.48+.15*(vert.popped?1:0))*arch
   twist=side*.34*arch
  }else{
   aim=m.entry*(1-ease(m.time/.26))+(gap==='Hip air'?.48:.23)*sin(2*pi*f)
   if(!vert&&left<.23){
    let X=x+speed*sin(angle)*left,Z=z-speed*cos(angle)*left
    let dy=ground(X+.16*sin(angle),Z-.16*cos(angle))-ground(X-.16*sin(angle),Z+.16*cos(angle))
    aim=mix(aim,clamp(Math.atan(dy/.32),-.82,.82),1-ease(left/.23))
   }
   bank+=side*(gap==='Hip air'?.32:.14)*arch
   twist=side*.18*arch
  }
  // A sharp tail snap, then a softer nose-down level out before the catch.
  kick=(wall?.16:.38)*sin(pi*clamp(m.time/.23,0,1))-.105*arch*ease(left/.19)
  kick*=ease(left/.14)
 }
 if(bmx){
  if(!air&&!grinding){
   let span=.493*Math.max(.25,cos(slope)),dx=span*sin(angle),dz=-span*cos(angle)
   let front=ground(x+dx,z+dz),back=ground(x-dx,z-dz)
   if(rim(x,z).r<bowlBase+.3){
    aim=Math.atan2(front-back,span*2)
    m.wheelLift=mix(m.wheelLift,clamp((front+back)*.5-y,-.21,.27),blend(32))
   }else m.wheelLift*=1-blend(22)
   bank+=m.lean*.78
  }else{
   m.steering*=1-blend(20);m.lean*=1-blend(10);m.wheelLift*=1-blend(24)
  }
 }
 let fold=invert?sin(pi*invert.t/invert.d):0
 tuck=Math.max(tuck,fold)
 let impact=landing>0?sin(pi*(1-landing/.22)**.65)*m.impact:0
 // Keep the shoulders following the board when landing switch or catching a grind.
 let rotation=m.switchYaw-spin
 m.yaw+=angular(m.yaw,rotation)*blend(air?54:bmx?13:26)
 m.facing=mix(m.facing,m.switchYaw?1:0,blend(13))
 let pre=pressed.pop&&!air?clamp(charge*4,.21,.75):0
 m.load=mix(m.load,pre/.75,blend(24))
 m.pop=mix(m.pop,air?sin(pi*clamp(m.time/.26,0,1)):0,blend(38))
 m.shock=mix(m.shock,impact,blend(20))
 if(grab)m.grip=grab.type
 m.reach=mix(m.reach,grab?1:0,blend(grab?26:32))
 m.tuck=mix(m.tuck,tuck,blend(26))
 m.c=mix(m.c,clamp(.16+abs(turn)*.14+pre-.12*m.pop+.22*fold+.46*tuck+.32*m.reach+.53*impact+(grinding?(bmx?.18:grinds[grindKind][5]):0),0,1),blend(26))
 m.wind=mix(m.wind||0,air?0:-turn*m.load*.39,blend(air?18:9))
 m.twist=mix(m.twist,twist+m.wind+.095*turn*m.pop,blend(20))
 m.roll=mix(m.roll,clamp(bank,-.88,.88),blend(20))
 // Set up the deck before contact so the slide lands on its nose or tail.
 m.lip=!bmx&&vert?.drop&&!flip&&!grab&&!invert&&[5,7,8].includes(railKind)?ease((vert.drop.age/vert.drop.d-.25)/.75):0
 if(m.lip)kick=mix(kick,grinds[railKind][3],m.lip)
 m.tilt=mix(m.tilt,manual?(nose?-.2:.2):grinding?grinds[grindKind][3]:kick,blend(29))
 if(street&&air&&wallKick){
  aim=clamp(vy/7,-1,1)*1.49
  m.roll*=1-blend(24)
 }
 const steep=street&&(wallKick||!air&&abs(aim)>1)
 slope=mix(slope,clamp(aim,steep?-1.51:-1.32,steep?1.51:1.32),blend(steep?48:air?26:30))
 return m
}
function cues(){
 if(street)return streetCue()
 let edge=rimAvailable(),r=edge?null:railTarget(),w=approach()
 let armed=!!(queuedWall||w&&pressed.pop||r&&grindIntent)
 let showRail=!!r&&!w
 touchdown.visible=!!(vert&&!vert.pool&&(!vert.path||vert.path==='gap')&&vert.t/vert.d<.95)
 if(touchdown.visible){
  let dst=vert.land,face=dst.wall,pz=face.lip+face.dir*.04
  touchdown.position.set(dst.x,face.h+.22,pz)
  touchdown.rotation.x=0
 }
 guide.visible=!!w||showRail;railHalo.visible=railLine.visible=showRail
 guideInk.color.set(armed?0x56ffd2:0xffdc48)
 if(w&&w.hip){
  let dx=sin(angle),dz=-cos(angle)
  let a=(x-w.x+(z-w.z)*w.skew)/w.width,b=(z-w.z)/5
  let u=(dx+dz*w.skew)/w.width,v=dz/5
  let d=clamp(-(a*u+b*v)/(u*u+v*v),0,9)
  let X=x+dx*d,Z=z+dz*d
  guide.position.set(X,hipHeight(w,X,Z)+1.22,Z)
  guide.rotation.set(.86,-angle,0,'YXZ')
 }else if(w&&w.pool){
  let p=rim(x,z)
  guide.position.set(x+p.nx*(bowlLip-.03-p.r),5.7,z+p.nz*(bowlLip-.03-p.r))
  guide.rotation.set(pi/2,Math.atan2(-p.nx,-p.nz),0,'YXZ')
 }else if(w){
  let depth=abs(z-w.lip),arc=w.r*Math.acos(1-Math.min(1,depth/w.r))+Math.max(0,depth-w.r)
  let center=clamp(x+sin(angle)*arc/Math.max(.25,abs(cos(angle))),w.left+.75,w.right-.75)
  guide.position.set(clamp(x+sin(angle)*(depth-w.r)/Math.max(.25,abs(cos(angle))),w.left+.75,w.right-.75),.105,w.lip+w.dir*(w.r+.65));guide.rotation.y=-angle
  if(abs(z-w.lip)<w.r+2.2){
   guide.position.set(center,w.h+1.66,w.lip+.08*w.dir)
   guide.rotation.y=w.dir>0?0:pi;guide.rotation.x=pi/2
  }else guide.rotation.x=0
 }else if(r){
  let {near,dir,r:bar}=r,entry=clamp(z,bar.a,bar.b)
  guide.rotation.set(0,dir>0?pi:0,0)
  guide.position.set(bar.x,ground(bar.x,near-dir*.2)+.11,near-dir*.24)
  railHalo.position.set(bar.x,mix(bar.h1,bar.h2,(entry-bar.a)/(bar.b-bar.a))+.115,entry)
  railLine.position.set(bar.x,(bar.h1+bar.h2)/2,(bar.a+bar.b)/2)
  railLine.rotation.x=-Math.atan2(bar.h2-bar.h1,bar.b-bar.a)
  railLine.scale.z=Math.hypot(bar.b-bar.a,bar.h2-bar.h1)
 }
 if(edge){
  let p=vert?followRim(vert.start.x,vert.start.z,vert.drift+vert.along*(vert.d-vert.t),bowlLip):followRim(x,z,0,bowlLip)
  railHalo.visible=true;railHalo.position.set(p.x,4.77,p.z)
  guideInk.color.set(grindIntent||vert.catchEdge?0x56ffd2:0xffdc48)
 }
 for(let [id,on] of [['pop',!!w],['grind',showRail||edge]]){
  $(id).classList.toggle('target',on);$(id).classList.toggle('armed',!!(on&&(id==='grind'?(grindIntent||vert.catchEdge):armed)))
 }
 let cue=w?armed?'POP QUEUED':'POP NOW':showRail?armed?'LINING UP':'TAP GRIND':''
 if(grinding)cue='POP + TRICK'
 if(air&&repeatRail&&r&&r.r===repeatRail)cue='REGRIND READY'
 if(vert&&vert.pool)cue='STICK ← → + FLIP'
 let open=vert&&!vert.pool&&!vert.path&&vert.t/vert.d<.68
 let crossing=open&&vert.lip!==2
 $('pop').classList.toggle('cross',!!crossing)
 $('pop').textContent=crossing?'GAP':bmx?'HOP':'POP'
 $('grind').classList.toggle('cross',!!open)
 let power=clamp(charge/.3,0,1)
 $('pop').classList.toggle('charging',!!pressed.pop&&!air)
 $('pop').style.setProperty('--power',(power*360)+'deg')

 if(open)cue=crossing?'GAP or GRIND':route(vert)==='rail'?'GRIND TO RAIL':'GRIND LIP'
 if(open&&vert.land.bonus){cue=vert.land.bonus.toUpperCase();$('grind').classList.remove('cross')}
 if(vert&&vert.path)cue=vert.path==='rail'?'RAIL LOCKED':vert.path==='gap'?'TRANSFER':'COPING'
 if(vert&&vert.t>vert.d-.48&&(!vert.path||vert.path==='gap')&&!open)cue=linkTime>0?'MANUAL READY':'SWIPE ↓ ON RIGHT'
 if(air&&!vert&&!grindIntent&&vy<-.2)cue=linkTime>0?'MANUAL READY':'SWIPE ↓ ON RIGHT'
 if(vert&&(vert.path==='rail'||open&&!vert.land.bonus&&route(vert)==='rail')){
  railLine.visible=railHalo.visible=true;guideInk.color.set(vert.path?0x56ffd2:0xffdc48)
  railLine.position.set(26,.46,16);railLine.scale.z=8;railLine.rotation.x=0;railHalo.position.set(26,.6,12.35)
 }
 if(w&&w.hip)cue=armed?'HIP READY':'POP ON HIP'
 if(edge)cue=vert.catchEdge||grindIntent?'EDGE QUEUED':vert?'GRIND EDGE':armed?'POP QUEUED':'POP OR GRIND'
 if(vert&&vert.recatch)cue=vert.catchEdge?'REGRIND READY':'DROP IN'
 if(grinding.rim)cue='GRIND TO DROP'
 if(!grinding&&(grindIntent||vert?.catchEdge||vert?.path==='rail'||vert?.path==='coping'))cue=grinds[railKind][0].toUpperCase()+' READY'
 if(pressed.pop&&(!air||hipGrace>0||vert&&!vert.popped&&!vert.path&&!vert.recatch&&vert.t<.28))cue=power>=1?'RELEASE TO POP':'CHARGING'
 return sportText(cue)
}


function paint(dt){
 if((!air&&!grinding)||bmx)wheelTravel+=speed*(dt||0)
 shadow.visible=!truck;let g=ground(x,z)
 let m=ridePose(dt)
 let blend=railAssist/.14
 guy.position.set(x+railShift*blend,y+.018+railLift*blend+.13*sin(blend*pi),z)
 // Rotate tricks around the rider's local up axis so the pitch stays aligned with the transition.
 guy.rotation.set(slope,-angle,m.roll,'YXZ')
 // Pivot the whole rig around the tucked torso in travel space, including when riding switch.
 if(invert){
  let u=invert.t/invert.d,r=invert.sign*2*pi*(u-sin(2*pi*u)/(2*pi))
  guy.translateY(truck?.84:.64)
  if(invert.side)guy.rotateZ(r)
  else guy.rotateX(r)
  guy.translateY(truck?-.84:-.64)
 }
 guy.rotateY(m.yaw)
 // Translate the rig around the locked truck or deck end. Never displace the physics path.
 let yaw=0,weight=0
 if((grinding||m.lip)&&!bmx){
  let kind=grinding?grindKind:railKind
  let [, ,rotation,,contact]=grinds[kind]
  let settle=m.lip||(grinding.prepared&&[5,7,8].includes(kind)?1:ease(rideTime/.105))
  yaw=rotation*settle*(kind===1?railSide:1)
  weight=contact*settle
  let underside=kind===1||kind===5||kind===7||kind===8
  let depth=underside?(contact?.002:-.009):-.074
  let lateral=weight*cos(m.tilt)+depth*sin(m.tilt)
  guy.translateX(-sin(yaw)*lateral)
  guy.translateY((grinding.rim||m.lip?-.12:-.104)*settle-depth*cos(m.tilt)*settle+weight*sin(m.tilt))
 }
 let progress=1-fall/bailDuration
 let stumble=ease(progress/.4)*(1-ease((progress-.4)/.52))
 let hop=sin(pi*clamp((progress-.54)/.46,0,1))
 let phaseFlip=flip?clamp(flip.t/flips[flip.type][2],0,1):0
 let roll=2*pi*(phaseFlip-.145*sin(2*pi*phaseFlip))
 if(truck){
  const lockOn=grinding?ease(rideTime/.105):0
  wildfire.drive({dt,floor:ground,rail:!!grinding,grounded:!air&&!grinding,speedNow:speed,vx:sin(angle)*speed,vz:-cos(angle)*speed,t:elapsed,travel:wheelTravel,lean:turn,steer:m.steering,load:m.load,shock:m.shock,
   hold:pressed.grab&&!flip?1:m.reach,style:pressed.grab&&!flip?grabKind:m.grip,phase:phaseFlip,type:flip?flip.type:0,slide:grinding?grinds[grindKind][2]*lockOn:0,
   pitch:manual?m.tilt*2.3:m.tilt*.82,bank:grinding&&grindKind===7?.48*lockOn:0,fall:stumble,burn:invert?.8:m.pop*.66})
 }else if(hobby){
  cowgirl.ride({t:elapsed,travel:wheelTravel,pace:clamp(speed/6,0,1),c:m.c,lean:turn,air:grinding?0:m.tuck,hold:m.reach,style:m.grip,phase:phaseFlip,type:flip?flip.type:0,pitch:m.tilt*.6,fall:stumble})
 }else if(bmx){
  let lockOn=grinding?ease(rideTime/.105):0
  let rail=grinding?grinds[grindKind][2]*lockOn:0
  let peg=grinding?grinds[grindKind][4]:0
  let pitch=grinding?m.tilt:manual?m.tilt*1.62:m.tilt*.72
  let lift=m.wheelLift
  if(grinding){
   let pegX=grindKind===4?0:railSide*.129
   guy.translateX(-(pegX*cos(rail)+peg*sin(rail))*lockOn)
   lift+=(-.246+peg*sin(pitch))*lockOn
  }else if(manual)lift+=abs(sin(pitch))*.493
  cyclist.bike.cockpit(barView)
  cyclist.bike.ride({c:m.c,lean:turn,steer:m.steering,travel:wheelTravel,pedal:m.crank,pitch,rail,lift,air:m.tuck,
   hold:m.reach,style:m.grip,phase:phaseFlip,type:flip?flip.type:0,pop:m.pop,impact:m.shock,
   balance:manual?(nose?-1:1):peg*1.85,fall:stumble,hop})
 }else pose(m.c,turn,m.reach,m.tuck,flip?roll*flips[flip.type][3]:0,grinding||m.lip?yaw:flip?roll*flips[flip.type][4]:revert>0&&manual?pi*revert/.22:0,m.tilt,stumble,manual||grinding||m.lip?.85:0,m.grip,phaseFlip,wheelTravel,m.twist,m.facing,flip?flip.type:0,m.pop,m.shock,m.load,hop,weight)
 shadow.position.set(x,g+.022,z);shadow.rotation.set(-pi/2+slope,-angle,0,'YXZ');shadowMat.opacity=clamp(.75-(y-g)*.26,.07,.75)
 contactInk.opacity=clamp(1-(y-g)*4,0,1)
 contactPatch.visible=contactInk.opacity>0&&!grinding&&!bmx
 elev=mix(elev,+high,1-Math.exp(-12*dt))
 camAngle+=angular(camAngle,angle)*(1-Math.exp(-dt*(vert?13:10)))
 let back=truck?mix(7.32,8.15,elev):mix(bmx?5.25:4.88,6.4,elev),cx=sin(camAngle),cz=-cos(camAngle)
 camY=mix(camY,feel?feel.track("park",y,air?.018:.085):y,1-Math.exp(-(air?18:14)*dt))
 let px=outdoor||hall?x-cx*back:clamp(x-cx*back,.54,47.46),pz=outdoor||hall?z-cz*back:clamp(z-cz*back,.54,35.46)
 if(hobby){px-=cz*1.48*(1-elev);pz+=cx*1.48*(1-elev)}
 let py=Math.min(12.7,Math.max(camY+(truck?mix(3.54,8.85,elev):mix(2.38,7.65,elev))+Math.max(0,back-Math.hypot(x-px,z-pz))*.78,ground(px,pz)+1.35))
 for(let i=1;i<=5;i++){let f=i/6;py=Math.min(12.7,Math.max(py,y+1+(ground(mix(x,px,f),mix(z,pz,f))+.34-y-1)/f))}
 camHeight=camHeight===null?py:mix(camHeight,py,1-Math.exp(-dt*(py>camHeight?22:11)))
 camera.position.set(px,Math.max(camHeight,ground(px,pz)+.48),pz);let lead=vert&&!vert.pool&&(!vert.path||vert.path==='gap')?clamp((vert.land.x-x)*.19,-1.3,1.3)*sin(pi*vert.t/vert.d):0;camera.lookAt(x+cx*1.52+lead,camY+mix(.53,-.1,elev),z+cz*1.52)
 camera.fov=(hobby?51:55)-elev*5
 if(bmx&&barView){
  let eyeY=y+1.47-.16*m.c
  camera.position.set(x-cx*.095,eyeY,z-cz*.095)
  camera.lookAt(x+cx*3.1,eyeY-1.46+2.2*sin(slope),z+cz*3.1)
  camera.rotateZ(m.roll*.43);camera.fov=87
 }
 if(street)streetCamera(dt)
 camera.updateProjectionMatrix()
 let sec=Math.ceil(Math.max(0,remaining)),show=manual||grinding
 function set(id,v){if($(id).textContent!==v)$(id).textContent=v}
 set('degrees',air&&abs(spin)>.05?Math.round(abs(spin)*180/pi)+'°':'')
 set('boost',momentum?'BOOST '+momentum+' / 4':'');set('score',fmt(points));set('clock',street?streetNames[clamp(Math.floor(-z/100),0,5)]+' · '+Math.max(0,Math.ceil(600+z))+' m · '+(arcade?Math.ceil(remaining):elapsed.toFixed(1))+'s':!arcade?'PRACTICE':remaining<=0?'OVERTIME':Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'))
 set('chain',base?fmt(base)+' × '+clamp(mult,1,20):'')
 let live=[invert?.name,flip?flips[flip.type][0]:grab?grabs[grab.type][0]:''].filter(Boolean).join(' + ')
 set('label',live?[...moveNames.slice(-2),live].join(' + '):timer>0?notice:moveNames.slice(-3).join(' + '));let cue=cues();set('hint',cue||(tipTime>0?tip:''));$('hint').classList.toggle('prompt',!!cue)
 $('meter').hidden=!show;$('needle').style.left=(50+balance*48)+'%'
}
let last=now(),acc=0,lastTitle=-1
function loop(){
 const t=now(),realDt=Math.max(0,t-last);last=t
 let dt=Math.min(.12,realDt)
 if(feel)dt=feel.step(dt)
 if(outdoor)dome.position.copy(camera.position)
 if(phase==='home'){if(t-lastTitle>(moto?.48:.095)){if(gym)arena.draw(routine,true,t);else if(moto)mxScene.draw(mx,true,t);else if(snow)alpine.draw(runSnow,true,t);else{if(street)streetTitle(t);else titleScene(t);renderer.render(scene,camera)}lastTitle=t}}
 else if(phase==='play'&&dt>0){
 acc+=dt;while(acc>=1/120&&phase==='play'){if(gym)floorTick(1/120);else if(moto)mxTick(1/120);else if(snow)snowStep(1/120);else tick(1/120);acc-=1/120}
 const drawnAt=now()
 if(gym){arena.draw(routine,false,t);floorHUD()}else if(moto){mxScene.draw(mx,false,t,dt);mxHUD()}else if(snow){alpine.draw(runSnow,false,t);snowHUD()}else{paint(dt);feel.draw(scene,guy,truck||hobby?null:bmx?cyclist:rider)}
 feel.profile(realDt,drawnAt-t,now()-drawnAt)
 }
 if(engine){
  engineLevel.gain.setTargetAtTime((truck||moto)&&phase==='play'&&!muted?.058:0,ac.currentTime,.035)
  engine.frequency.setTargetAtTime((truck?33+(speed||0)*3:42+(mx?.v||0)*2.6)+(pressed.pop?27:0)+3*sin(t*29),ac.currentTime,.065)
 }
 if(volume){volume.gain.setTargetAtTime(phase==='play'&&active&&!muted&&!air&&!fall?(grinding?.14:.026)*(speed||0)/10:0,ac.currentTime,.025);filter.frequency.value=grinding?2700:220+(speed||0)*18}
 requestAnimationFrame(loop)
}
function mount(bike,winter=false,motor=false,exercise=false,horse=false,monster=false){
 if(street)switchStreet(false)
 $('street').hidden=bike||winter||motor||exercise||horse||monster
 if(truck)wildfire.release()
 truck=monster;save('truck',+truck);app.classList.toggle('truck',truck)
 $('truckMode').setAttribute('aria-pressed',String(truck))
 if(truck)wildfire??=buildTruck()
 shadow.scale.set(truck?3:1,truck?2.45:1,1)
 if(horse!==hobby){marker=null;ranchMode(horse)}
 hobby=horse;save('horse',+hobby);app.classList.toggle('ranch',hobby)
 $('horseMode').setAttribute('aria-pressed',String(hobby))
 gym=exercise;save('gym',+gym);app.classList.toggle('gym',gym)
 if(gym){arena??=floorArena();routine=floorRun()}
 $('rigLink').hidden=gym||hobby||truck
 $('floorMode').setAttribute('aria-pressed',String(gym))
 $('invert').ariaLabel=gym?'Flip':'Body flip'

 moto=motor;save('moto',+moto)
 if(moto){mxScene??=mxForest();mx=mxRun()}
 $('mxMode').setAttribute('aria-pressed',String(moto))
 $('glacier').textContent=hobby?'Suncrest Ranch · Hobby Horse':gym?'Aurora · Floor exercise':moto?'Blackpine · Downhill':'Glacier · Endless halfpipe'

 snow=winter;save('snow',+snow)
 if(snow){alpine??=glacier();runSnow=snowRun()}
 camera.far=snow?310:115
 $('snowMode').setAttribute('aria-pressed',String(snow))
 $('park').hidden=snow||moto||gym||hobby;$('glacier').hidden=!snow&&!moto&&!gym&&!hobby
 $('bay').textContent=hobby?'Suncrest Ranch':gym?'Aurora':moto?'Blackpine':snow?'Glacier':outdoor?'Pacific Coast':'Bay 04'
 document.title='Breakline — '+(truck?'Wildfire 77':hobby?'Hobby Horse':gym?'Aurora Gymnastics':moto?'Blackpine MX':snow?'Glacier Superpipe':outdoor?'Pacific Bowl':'The Warehouse')
 $('grind').textContent=moto?'Brake':snow?'Style':'Grind'
 for(let o of document.querySelectorAll('.action'))o.classList.remove('target','armed')

 chooseSport(bike);save('bike',+bike)
 if(bmx&&!truck&&!hobby&&!cyclist){cyclist=buildRider(T,buildBMX);scene.add(cyclist.mesh)}
 guy.visible=false;guy=truck?wildfire.mesh:hobby?cowgirl.mesh:bmx?cyclist.mesh:rider.mesh;guy.visible=true
 $('bikeMode').setAttribute('aria-pressed',String(bmx&&!hobby&&!truck));$('skateMode').setAttribute('aria-pressed',String(!bmx&&!snow&&!moto&&!gym))
 $('startText').textContent=truck?'Drive monster truck':hobby?'Ride hobby horse':gym?'Start routine':moto?'Start motocross':snow?'Start snowboarding':bmx?'Start riding':'Start skating'
 $('flip').textContent=truck?'Stunt':hobby?'Horse':moto?'Whip':snow?'Spin':bmx?'Bike':'Board';$('grab').textContent=bmx||moto?'Style':'Grab'
 $('pop').textContent=moto?'Gas':bmx?'Hop':'Pop'
 if(gym)for(let k in floorTitles)$(k).textContent=floorTitles[k]
 select(arcade);lastTitle=-1
}
$('bikeMode').onclick=()=>mount(true);$('skateMode').onclick=()=>mount(false)
$('snowMode').onclick=()=>mount(false,true)
$('mxMode').onclick=()=>mount(false,false,true)
$('floorMode').onclick=()=>mount(false,false,false,true)
$('horseMode').onclick=()=>mount(true,false,false,false,true)
$('truckMode').onclick=()=>mount(true,false,false,false,false,true)
mount(!!get('bike'),!!get('snow'),!!get('moto'),!!get('gym'),!!get('horse'),!!get('truck'))
loop()
