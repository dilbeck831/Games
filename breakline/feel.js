// Presentation consumes fixed-step events, never feeds random values into movement.
function buildFeel(){
 let musicOff=!!get('noMusic')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const sat=n=>Math.min(1,Math.max(0,n||0)),variation=()=>.88+.24*Math.random()
 const badge=$('reward'),states=new WeakMap()
 let cityPost,music,filterNode,gainNode,loading=false,beat=0,post,energy=0,shock=0,seed=0,stop=0,clock=0
 let intensity=0,drift=0,amount=0,airtime=0,frameTime=0,edge=0,pending=0,power=0,burst=0
 let lowPower=false,running=false,lastScroll=0,current=0,lastX=0,airLast=false
 const motionDelta=new V()
 const meter=$('frameStats'),tracks=new Map()
 // A travel band in metres. Filter the camera only, never steer the player.
 function track(key,value,radius){
  const previous=tracks.get(key)??value
  const v=Math.abs(value-previous)>2?value:clamp(previous,value-radius,value+radius)
  tracks.set(key,v);return v
 }
 let frames=0,span=0,sim=0,drawCost=0,debt=0,stable=0,cooldown=0
 function clearWindow(){frames=span=sim=drawCost=0}
 function profile(dt,physics,render){
  if(dt<=0||phase!=='play')return
  frames++;span+=dt;sim+=physics;drawCost+=render
  if(span<.4)return
  const ms=1000*span/frames,ratio=renderer.getPixelRatio()
  if(!meter.hidden)meter.textContent=Math.round(1000/ms)+' FPS · '+ms.toFixed(1)+' ms · CPU '+(1000*sim/frames).toFixed(1)+' + '+(1000*drawCost/frames).toFixed(1)+' ms'
  // Hysteresis prevents a single expensive frame from reallocating render targets.
  cooldown-=Math.min(.5,span)
  debt=ms>25?debt+Math.min(.5,span):0
  stable=ms<18.6?stable+span:0
  const cap=pixelLimit(app.clientWidth,app.clientHeight)
  let next=ratio
  if(cooldown<=0&&debt>=.8){
   if(!lowPower)lowPower=true
   else next=Math.min(cap,Math.max(.7,ratio*.82))
   cooldown=.85;debt=0
  }else if(cooldown<=0&&stable>=3.2){
   if(ratio<cap-.005)next=Math.min(cap,ratio*1.1)
   else lowPower=false
   cooldown=2;stable=0
  }else{clearWindow();return}
  if(Math.abs(next-ratio)>.005)renderer.setPixelRatio(next)
  cityPost?.reset();post?.reset()
  if(truck)wildfire.resetHistory()
  clearWindow()
 }
 const normal=new V()
 function bounce(a,g){
  const p=a.p,v=a.v
  p.y=g+.012
  normal.set(0,1,0)
  if(moto)normal.z=(mxGround(mx.d-p.z+.08)-mxGround(mx.d-p.z-.08))/.16
  else if(!gym&&!snow){
   normal.x=(ground(p.x-.08,p.z)-ground(p.x+.08,p.z))/.16
   normal.z=(ground(p.x,p.z-.08)-ground(p.x,p.z+.08))/.16
  }
  normal.normalize()
  const incoming=normal.dot(v)
  if(incoming<0)v.addScaledVector(normal,-1.36*incoming).multiplyScalar(.84)
 }
 function sound(){
  musicOff=!!get("noMusic")
  if(!ac||muted||musicOff||loading||music)return
  loading=true
  fetch('drive.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(buffer=>{
   music=ac.createBufferSource();music.loop=true;music.buffer=buffer
   filterNode=ac.createBiquadFilter();filterNode.type='lowpass';filterNode.frequency.value=880
   gainNode=ac.createGain();gainNode.gain.value=0
   music.connect(filterNode).connect(gainNode).connect(ac.destination);music.start()
  }).catch(()=>{loading=false})
 }
 function mixMusic(){
  const play=phase==='play'&&!muted&&!musicOff
  if(!gainNode)return
  const t=ac.currentTime
  gainNode.gain.setTargetAtTime(play?(.075+.102*energy)*(1-.42*shock):0,t,play?.18:.028)
  filterNode.frequency.setTargetAtTime(830+13000*energy*energy,t,.18)
 }
 function reward(title,n){
  badge.textContent=title
  badge.style.color=n>=5?'#ffcd51':n>=3?'#75ffcf':'#fff6dd'
  badge.style.opacity='1';beat=1
  if(!reduce.matches){badge.getAnimations().forEach(a=>a.cancel());badge.animate([{transform:'translateX(-50%) scale(.85)'},{transform:'translateX(-50%) scale('+ (1.05+sat(n/8)*.14)+')',offset:.34},{transform:'translateX(-50%) scale(1)'}],{duration:195*variation()})}
 }
 function skill(n,value){
  intensity=Math.max(intensity,sat(.13*n+.00024*value))
  if(n>=2)reward('×'+Math.min(n,20)+(n>=3&&new Set(moveNames).size>=3?'  •  VARIETY':''),n)
 }
 function cash(n,bonus){
  if(bonus>0)reward('VARIETY  +'+fmt(bonus),n)
  if(n>=3){intensity=1;hit(565+Math.min(9,n)*53,.154,.084)}
 }
 function impact(force,bad=false){
  const weight=sat(force)*variation()
  power=Math.max(power,weight)
  shock=Math.max(shock,weight*(bad?1:.74));seed=Math.random()*6.28
  burst=Math.max(burst,Math.round(weight*19))
  if(weight>.57&&!reduce.matches)stop=Math.max(stop,Math.min(.048,(bad?.045:.032)*weight))
  if(bad)reward('BAIL',0)
  hit((bad?63:108+33*weight)*variation(),.08+.11*weight,.035+.12*weight)
 }
 function reset(){
  running=false;tracks.clear();clearWindow();debt=stable=0;meter.hidden=true;beat=shock=stop=power=energy=drift=intensity=burst=edge=airtime=amount=pending=0
  lastScroll=lastX=0;airLast=false
  badge.style.opacity='0';cityPost?.reset();post?.reset();cloud.visible=false
  for(const p of parts)p.life=0
 }
 function step(dt){
  if(phase!=='play'){if(running){reset();mixMusic()}return dt}
  if(!running)meter.hidden=!get('stats')
  running=true
  const held=Math.min(stop,dt);stop-=held
  frameTime=dt-held
  clock+=dt;beat=Math.max(0,beat-dt*1.65)
  if(beat<.36)badge.style.opacity=String(beat/.36)
  shock*=Math.exp(-12*dt);intensity*=Math.exp(-1.2*dt)
  const target=gym?Math.max(routine.pace,routine.move?(.28+.24*routine.move.distance):0):!active?0:snow?Math.hypot(runSnow.down,runSnow.cross)/25:moto?mx.v/32:speed/19
  amount=mix(amount,sat(target),1-Math.exp(-dt*6))
  const lateral=gym?routine.vx/7:moto?mx.lean:snow?runSnow.turn:turn
  drift=mix(drift,lateral||0,1-Math.exp(-dt*8))
  const list=snow?runSnow.events:moto?mx.chain:null
  const count=list&&air?list.length:0
  if(count>pending){hit(386+count*73,.064,.064);reward(list[count-1][0]+'  ×'+count,count);intensity=sat(.23*count)}
  pending=count
  if(air&&!gym&&!airLast){hit(235*variation(),.075,.048);edge=.8}
  airLast=air;airtime=mix(airtime,air&&!gym?1:0,1-Math.exp(-dt*6));edge*=Math.exp(-dt*9)
  energy=mix(energy,sat(.49*amount+.13*airtime+.37*intensity+.065*Math.min(6,Math.max(mult||0,count))),1-Math.exp(-dt*4))
  mixMusic()
  return frameTime
 }
 // Pool a single draw call of fragments. Downhill particles use the moving course frame.
 const parts=Array.from({length:84},()=>({p:new V(),v:new V(),life:0})),geo=new T.BufferGeometry()
 const coords=new T.BufferAttribute(new Float32Array(parts.length*3),3),colors=new T.BufferAttribute(new Float32Array(parts.length*3),3)
 geo.setAttribute('position',coords);geo.setAttribute('color',colors)
 const cloud=new T.Points(geo,new T.PointsMaterial({vertexColors:true,transparent:true,opacity:.87,size:.067,depthWrite:false}))
 cloud.frustumCulled=false;cloud.visible=false
 const tint=new T.Color(),from=new V()
 function fragments(body,dt,distance,shift){
  if(truck)return
  if(cloud.parent!==body.parent)body.parent.add(cloud)
  const skid=!gym&&!air&&!fall&&(grinding||Math.abs(drift)>.45&&amount>.43)
  if(street&&!air&&!fall)current+=dt*amount*10
  current+=skid?dt*(grinding?48:23)*amount:0
  let count=burst+Math.floor(current);current%=1
  from.copy(body.position)
  if(gym)from.y=0
  const hue=gym?0xffdc87:snow?0xe1faff:moto||hobby?0xe4a267:grinding?0xffbf45:0xd7c2a9
  let draw=0
  for(const a of parts){
   if(a.life>0){
    a.p.z+=distance;a.p.x-=shift
    a.v.y-=dt*(snow?6:12);a.p.addScaledVector(a.v,dt);a.v.multiplyScalar(Math.exp(-dt*1.7))
    const g=gym?0:moto?mxGround(mx.d-a.p.z):snow?a.base:ground(a.p.x,a.p.z)
    if(a.p.y<g)bounce(a,g)
    a.life-=dt
   }
   if(a.life<=0&&count>0){
    count--;a.p.copy(from);a.p.x+=(Math.random()-.5)*.45;a.p.y+=.07;a.base=from.y
    const spread=.85+amount+power*2.4
    a.v.set((Math.random()-.5)*spread*2,(.35+Math.random()*.88)*spread,(Math.random()-.5)*spread*1.55)
    if(street){a.v.z+=speed*.23;a.v.x-=turn*2.8}
    a.life=a.span=(.27+.3*power)*variation();a.hue=hue
   }
   if(a.life>0){
    coords.setXYZ(draw,a.p.x,a.p.y,a.p.z);tint.set(a.hue).multiplyScalar(.18+.82*a.life/a.span)
    colors.setXYZ(draw++,tint.r,tint.g,tint.b)
   }
  }
  geo.setDrawRange(0,draw);coords.needsUpdate=colors.needsUpdate=true;cloud.visible=draw>0
 }
 // Angular ragdoll with driven pelvis, damped joint limits and gravity in parent space.
 const gravity=new V(),inverse=new T.Quaternion()
 function pose(rig,body,dt){
  const bones=rig?.bones
  if(!bones)return
  let joints=states.get(body)
  if(!joints){
   joints=bones.filter(b=>/^(Chest|Head|Spine|LeadArm|RearArm|LeadForearm|RearForearm|LeadThigh|RearThigh|LeadShin|RearShin)$/.test(b.name)).map(b=>({
    b,arm:/Arm|Forearm/.test(b.name),side:b.name.startsWith('Lead')?-1:1,limit:/Arm|Forearm/.test(b.name)?1.04:/Head|Spine|Chest/.test(b.name)?.32:.53,
    q:new T.Quaternion(),a:0,w:0,loose:false
   }))
   states.set(body,joints)
  }
  for(const j of joints){
   const b=j.b;j.q.copy(b.quaternion)
   if(fall>0){
    if(!j.loose){j.a=0;j.w=(5+6*power)*variation()*j.side*(Math.random()<.5?-1:1);j.loose=true}
    b.parent.getWorldQuaternion(inverse);gravity.set(0,-1,0).applyQuaternion(inverse.invert())
    const n=Math.ceil(dt*120)
    for(let k=0;k<n;k++){
     const force=gravity.x*cos(j.a)+gravity.y*sin(j.a)
     j.w+=(force*(j.arm?36:21)-j.w*6-j.a*11)*dt/n
     j.a+=j.w*dt/n
     if(abs(j.a)>j.limit){j.a=Math.sign(j.a)*j.limit;j.w*=-.31}
    }
    b.rotateZ(j.a*sat(fall/.13));b.rotateX(j.side*j.a*.36*sat(fall/.13))
   }else{
    j.loose=false
    if(b.name==='Head'){b.rotateY(-drift*.17);b.rotateZ(.016*sin(clock*4)+.12*shock-.07*edge)}
    if(b.name==='Chest'&&!bmx&&!moto&&!grab&&!snow)b.rotateZ(.028*sin(clock*3.3)-.058*shock+.05*edge)
   }
  }
  return joints
 }
 function draw(world,body,rig){
  const dt=frameTime,scrollNow=moto?mx.d:snow?runSnow.dist:0,path=moto?mxLine(mx.d):0
  const delta=scrollNow>=lastScroll&&lastScroll>0?scrollNow-lastScroll:0,shift=delta?path-lastX:0
  lastScroll=scrollNow;lastX=path
  const f=reduce.matches?0:barView?.34:1
  camera.fov+=f*((gym?3.4:7)*amount**2+1.45*airtime+.86*intensity-1.08*shock)
  camera.rotateZ(f*(-.026*drift*amount+.011*shock*sin(clock*73+seed)))
  camera.translateX(f*(.051*shock*sin(clock*84+seed)+drift*amount*.09))
  camera.translateY(f*.054*shock*cos(clock*103+seed))
  camera.updateProjectionMatrix()
  const joints=pose(rig,body,dt)
  fragments(body,dt,delta,shift);burst=0;power*=Math.exp(-dt*7)
  if(street){barrio.quality(lowPower);barrio.clearView(-z)}
  if(truck&&!lowPower)wildfire.render(dt)
  else if(!lowPower&&renderer.capabilities.isWebGL2&&!reduce.matches){
   if(street)cityPost??=truckPost(true,true)
   else post??=truckPost(false)
   motionDelta.set(shift,0,-delta).applyQuaternion(body.parent.quaternion);
   (street?cityPost:post).draw(dt,body,world,amount,motionDelta)
  }else renderer.render(world,camera)
  if(joints)for(const j of joints)j.b.quaternion.copy(j.q)
 }
 return {track,profile,skill,impact,cash,step,draw,reset,sound,mixMusic}
}
