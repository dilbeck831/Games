// Floor exercise. Move distance is measured in metres on a 12 m square.
const floorBook={
 pop:[['Roundoff',.81,2.14,230],['Front handspring',.81,2.08,270],['Cartwheel',.96,1.66,180],['Back handspring',.78,2.03,300],['Aerial',.93,2.18,410]],
 invert:[['Back tuck',.98,1.36,370],['Front tuck',.97,1.64,350],['Full twist',1.08,1.52,520],['Back layout',1.01,1.72,420],['Double tuck',1.28,1.77,670]],
 grab:[['Split leap',.93,1.88,250],['Switch leap',1,2.14,350],['Stag leap',.92,1.87,290],['Wolf jump',.86,.85,280],['Straddle jump',.92,.55,260]],
 flip:[['Passé turn',.92,.03,230],['Double turn',1.3,.03,400],['Illusion turn',1.23,.05,470],['Wolf turn',1.25,.04,490],['Arabesque turn',1.19,.06,350]],
 grind:[['Salute',.72,0,80],['High V',.72,0,80],['Arabesque',1.04,0,150],['Lunge',.91,0,100],['Side balance',1,0,140]]
}
const floorTitles={pop:'Tumble',invert:'Flip',grab:'Leap',flip:'Turn',grind:'Finish'}
const floorPasses=[['pop','invert','grind'],['grab','flip','grind'],['pop','pop','invert','grind'],['flip','grab','pop','invert','grind']]
function floorRun(){
 const r={x:-3.6,z:.9,yaw:0,face:1,queue:[],move:null,progress:0,walk:0,pace:0,vx:0,vz:0,travel:0,time:0,window:0,count:0,challenge:0,matched:0,pose:null}
 function begin(job){
  if(job.key==='pop'&&job.index===0&&['Roundoff','Back handspring'].includes(r.previous))job={...job,index:3}
  let [name,duration,distance,value]=floorBook[job.key][job.index]
  // Keep the approach line and carry some speed through connected skills.
  let speed=Math.hypot(r.vx,r.vz),power=Math.max(Math.min(1,speed/6),r.window>0?r.carry||0:0)
  let line=speed>.65?Math.atan2(-r.vz,r.vx):r.travel
  if(speed<.65&&job.aim&&Math.cos(line)*job.aim<.15)line=job.aim<0?Math.PI:0
  if(job.key!=='flip')distance*=1+power*.44
  let dx=Math.cos(line)*distance,dz=-Math.sin(line)*distance
  if(Math.abs(r.x+dx)>5.65)dx=-dx
  if(Math.abs(r.z+dz)>5.65)dz=-dz
  if(distance)line=Math.atan2(-dz,dx)
  r.move={...job,name,duration,distance,value,line,dx,dz,start:r.x,z:r.z,power,stride:r.pace}
  r.vx=r.vz=0
  r.progress=r.window=r.pace=0;r.pose=null
 }
 function input(key,d=-1){
  if(!floorBook[key]||r.queue.length>=4||r.queue.some(q=>q.key==='grind'))return false
  // A finish banks the pass. Accept one lead-in for the next routine.
  if(r.move?.key==='grind'&&(key==='grind'||r.queue.length||(1-r.progress)*r.move.duration>.2))return false
  let index=d<0?0:1+(Math.floor((d+1)/2)%4)
  // A turn during the first part of a salto twists in flight.
  if(key==='flip'&&r.move?.key==='invert'&&r.progress<.46&&!r.move.twist&&!r.queue.length){
   const m=r.move
   m.twist=d>=5?-1:1;m.twistStart=r.progress
   if(m.index===2)m.twist=1
   m.name+= ' + twist';m.value+=320
   return true
  }
  let dir=d>=1&&d<=3?1:d>=5?-1:r.queue.at(-1)?.dir||r.move?.dir||r.face
  const job={key,index,dir,aim:d>=1&&d<=3?1:d>=5?-1:0}
  if(r.move)r.queue.push(job);else begin(job)
  return true
 }
 function step(dt,h,v,score,finish){
  r.time+=dt
  if(!r.move){
   const mag=Math.hypot(h,v),pressure=Math.max(0,(Math.min(1,mag)-.12)/.88)
   const target=(2.2+4.6*pressure)*pressure/(mag||1),response=1-Math.exp(-dt*(pressure?17:24))
   r.vx+=(h*target-r.vx)*response;r.vz+=(-v*target-r.vz)*response
   r.x=Math.max(-5.6,Math.min(5.6,r.x+r.vx*dt));r.z=Math.max(-5.6,Math.min(5.6,r.z+r.vz*dt))
   if(Math.abs(r.x)>=5.6&&r.vx*r.x>0)r.vx=0
   if(Math.abs(r.z)>=5.6&&r.vz*r.z>0)r.vz=0
   let speed=Math.hypot(r.vx,r.vz)
   r.pace=Math.min(1,speed/6.8)
   if(speed>.15){
    r.pose=null;r.walk+=dt*(6+speed*1.28)
    r.travel=Math.atan2(-r.vz,r.vx);r.face=Math.cos(r.travel)<0?-1:1
   }
   if(r.window>0&&(r.window-=dt)<=0){finish(false);r.previous=null;r.count=r.matched=r.window=0}
  }else{
   let m=r.move
   r.progress=Math.min(1,r.progress+dt/m.duration)
   let u=r.progress
   let path=u-Math.sin(2*Math.PI*u)*.31/(2*Math.PI)
   r.x=m.start+m.dx*path;r.z=m.z+m.dz*path
   if(u===1){
    let pass=floorPasses[r.challenge],last=m.key==='grind'
    r.matched=m.key===pass[r.matched]?r.matched+1:m.key===pass[0]?1:0
    let completed=r.matched===pass.length
    if(completed){r.challenge=(r.challenge+1)%floorPasses.length;r.matched=0}
    r.count++;score(m,completed)
    r.previous=last?null:floorBook[m.key][m.index][0];r.travel=m.line;r.face=Math.cos(m.line)<0?-1:1;r.carry=m.power*.76;r.window=1.14;r.move=null;r.progress=0
    if(last){r.window=0;r.pose=m;finish(completed);r.count=r.matched=0}
    if(r.queue.length)begin(r.queue.shift())
   }
  }
  let m=r.move,heading=m?.line??r.travel
  if(m?.key==='pop'&&m.index===0)heading+=Math.PI*Math.min(1,Math.max(0,(r.progress-.33)*2.5))
  if(m&&(m.key==='pop'&&m.index===3||m.key==='invert'&&m.index!==1))heading+=Math.PI
  if(!m&&r.pace>.04)r.previous=null
  else if(!m&&r.window>0&&['Roundoff','Back handspring','Back tuck','Full twist','Back layout','Double tuck'].includes(r.previous))heading+=Math.PI
  r.yaw+=Math.atan2(Math.sin(heading-r.yaw),Math.cos(heading-r.yaw))*Math.min(1,dt*18)
 }
 return Object.assign(r,{input,step})
}
if(typeof module!=='undefined')module.exports={floorRun,floorBook,floorPasses}
function buildGymnast(T){
 const root=new T.Group(),pelvis=new T.Group(),trunk=new T.Group(),limbs=[]
 root.add(pelvis);pelvis.add(trunk)
 const fabric=c=>new T.MeshStandardMaterial({color:c,roughness:.53})
 const skin=fabric(0xb8724a),suit=fabric(0x332480),panel=fabric(0x8756e5),hair=fabric(0x341b24),gold=fabric(0xffcf72),gem=fabric(0x91f6eb),ink=fabric(0x251932)
 const sphere=new T.SphereGeometry(1,20,14)
 function ball(parent,material,x,y,z,w,h,d){
  let o=new T.Mesh(sphere,material);parent.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o
 }
 function joint(parent,x,y,z){let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
 function limb(parent,material,len,a,b){
  let o=new T.Mesh(new T.CylinderGeometry(a,b,len,16),material)
  parent.add(o);o.position.y=-len/2;ball(parent,material,0,0,0,a,a,a);ball(parent,material,0,-len,0,b,b,b)
 }
 ball(trunk,suit,0,.015,0,.124,.143,.177)
 ball(trunk,suit,0,.184,0,.119,.224,.15)
 ball(trunk,panel,0,.359,0,.134,.177,.191)
 ball(trunk,gem,0,.244,0,.124,.029,.158).rotation.z=.16
 ball(trunk,gold,0,.221,0,.124,.013,.157).rotation.z=.16
 ball(trunk,skin,0,.53,0,.067,.101,.064)
 const head=joint(trunk,0,.643,0)
 ball(head,skin,.016,0,0,.128,.155,.122)
 ball(head,hair,-.043,.043,0,.125,.145,.135)
 ball(head,hair,.007,.113,0,.126,.082,.132)
 ball(head,gem,-.112,.155,0,.08,.047,.092).rotation.z=.58
 ball(head,hair,-.14,.202,0,.092,.085,.1)
 ball(head,skin,.14,-.016,0,.02,.019,.018)
 ball(head,ink,.131,-.058,0,.005,.005,.025)
 for(let s of [-1,1]){
  ball(head,skin,-.008,-.008,s*.12,.024,.034,.019)
  ball(head,ink,.134,.018,.049*s,.011,.016,.011)
  ball(head,hair,.13,.047,.052*s,.005,.006,.024)
  for(let j=0;j<10;j++)ball(trunk,j%2?gold:gem,s*.13*Math.sqrt(1-(j/12)**2),.306+j*.014,(j-2)*.017,.008,.008,.008)
  let thigh=joint(pelvis,0,0,s*.094),knee=joint(thigh,0,-.421,0),foot=joint(knee,0,-.404,0)
  limb(thigh,suit,.421,.091,.059);limb(knee,suit,.404,.059,.034)
  ball(knee,suit,-.012,-.118,0,.061,.14,.053)
  ball(knee,gem,0,-.361,0,.04,.018,.041)
  ball(foot,skin,.048,-.037,0,.109,.043,.051)
  ball(foot,skin,.126,-.052,0,.058,.028,.053)
  let arm=joint(trunk,0,.426,.19*s),elbow=joint(arm,0,-.303,0),hand=joint(elbow,0,-.267,0)
  limb(arm,panel,.303,.061,.043);limb(elbow,suit,.267,.044,.027)
  ball(elbow,gem,0,-.221,0,.034,.027,.034)
  ball(elbow,gold,0,-.192,0,.035,.008,.035)
  ball(hand,skin,0,-.061,0,.027,.085,.039)
  ball(hand,skin,.03,-.041,0,.014,.037,.015).rotation.z=.4
  limbs.push({s,thigh,knee,foot,arm,elbow,hand})
 }
 const P=Math.PI,cl=t=>Math.min(1,Math.max(0,t)),smooth=t=>cl(t)**2*(3-2*cl(t))
 const v=new T.Vector3()
 function animate(r){
  const m=r.move||r.pose||{},u=r.pose ? .5 : r.progress,k=m.key,i=m.index
  const f=Math.sin(P*u),open=smooth((u-.08)*4)*smooth((.92-u)*4),rot=smooth((u-.09)/.82)
  let angle=0,twist=0,side=0,airtime=0,bend=0,chest=0,lift=0,footX=0,footZ=0
  let leap=k==='grab',turn=k==='flip',hands=k==='pop',salute=k==='grind',flip=k==='invert'
  const entry=(m.stride||0)*(1-smooth(u/.125)),run=k?entry:r.pace,cycle=r.walk,breath=Math.sin((r.time||0)*3.3)
  const spring=Math.sin(P*cl((u-.115)/.77))
  const load=(flip||hands||leap)?Math.sin(P*cl(u/.14))+.88*Math.sin(P*cl((1-u)/.14)):0
  if(hands){
   angle=(i===3?1:-1)*2*P*rot
   airtime=i===4?.54*f:.06*f
   lift=i===4?.58*f:0
  }
  if(flip){
   angle=(i===1?-1:1)*2*P*rot*(i===4?2:1)
   if(i===2)twist=2*P*rot
   if(m.twist){
    const start=Math.max(.13,m.twistStart)
    twist+=m.twist*2*P*smooth((u-start)/(.895-start))
   }
   airtime=((i===4?1.42:1.09)+.27*(m.power||0))*spring
  }
  if(turn){
   twist=2*P*rot*(i===1?2:1)
   if(i===2)chest=-1.93*open
   if(i===4)chest=-.72*open
   if(i===3){bend=2.26*open;chest=-.54*open}
   footX=(i===3?-.16:0)*open;footZ=.094*open*Math.cos(twist);footX+=.094*open*Math.sin(twist)
  }
  if(leap)airtime=(.74+.24*(m.power||0))*spring
  if(salute){lift=smooth(u*3);chest=i===2?-.67*lift:0}
  chest-=load*.23
  if(!k||entry){
   chest+=-.245*run+.022*breath*(k?entry:1)
   twist=.12*Math.sin(cycle)*run
   side=.052*Math.cos(cycle)*run
  }
  trunk.rotation.y=k?(turn?.23*Math.sin(2*P*u):0):-twist*2.1
  head.rotation.y=k?(turn?-.52*Math.sin(4*P*rot):0):twist

  pelvis.position.set(footX,0,footZ)
  pelvis.rotation.set(side,twist,angle,'ZYX');trunk.rotation.z=chest
  head.rotation.z=-chest*.55-(flip?.28*open:0)
  for(let {s,thigh,knee,foot,arm,elbow,hand} of limbs){
   let stride=Math.sin(r.walk)*s*run
   let hip=.63*stride,flex=.69*Math.max(0,-stride),spread=0,reach=-stride*.59,out=.15,el=-.05,point=0
   if(!k||entry){
    const phase=cycle+(s<0?P:0),drive=Math.sin(phase),recovery=Math.max(0,Math.cos(phase))
    const weight=Math.min(1,run*2.6)
    flex=(.18+.31*Math.max(0,-Math.cos(phase))+recovery*(.85+run*.98))*weight
    hip=(.42+.46*run)*drive*weight+.42*flex
    reach=-.9*drive*weight-.34*weight+.04*breath
    el=.12+weight*(1.07+.17*drive)
    point=recovery*.63*weight
    out=.14+.046*breath
   }
   const approach=entry?[hip,flex,reach,el,point]:null
   if(k){hip=flex=reach=0;el=0}
   if(hands){
    let split=i===2||i===4?1.45:i===0?.94:.19
    hip=s*split*open
    reach=(i===3?-1:1)*P*smooth(u*5)*smooth((1-u)*5)
    if(i===4){out=1.48*open;reach=0}
    else out=.07
    point=open
   }
   if(flip){
    let tuck=i===0||i===1||i===4
    hip=(tuck?2.22:.1)*open;flex=(tuck?2.34:.12)*open
    reach=(tuck?1.14:P)*open;el=tuck?1.45*open:0;out=.12
    point=open
   }
   if(leap){
    hip=s*1.49*open;out=1.57*open
    if(i===1)hip*=Math.tanh(13*(u-.32))
    if(i===2&&s>0)flex=1.61*open
    if(i===3){hip=1.44*open;flex=s<0?2.32*open:0}
    if(i===4){hip=.08;spread=-s*1.44*open}
    point=open
   }
   if(turn){
    hip=bend*.5;flex=bend
    if(s>0){
     hip=[1.16,1.16,-1.32,1.5,-1.1][i]*open
     flex=i<2?2.36*open:0;spread=-.28*open;point=open
    }
    out=(i<2?2.78:1.48)*open+.65*Math.sin(2*P*u)**2*(1-open)
    el=.32*open
    if(s<0)point=.29*open
   }
   if(salute){
    out=[2.45,2.76,1.47,1.68,1.56][i]*lift
    if(i===2&&s>0){hip=-1.27*lift;point=lift}
    if(i===3){hip=(s>0?1.08:-.54)*lift;flex=s>0?1.12*lift:0}
    if(i===4&&s>0){spread=-1.65*lift;point=lift}
   }
   if(flip||leap){
    reach+=1.98*Math.sin(P*cl((u-.065)/.26))-.49*load
    out+=1.24*Math.sin(P*cl((u-.68)/.32))
   }
   if(approach){
    const mix=1-smooth(u/.125)
    hip+=approach[0]*mix;flex+=approach[1]*mix;reach+=approach[2]*mix
    el+=approach[3]*mix;point+=approach[4]*mix
   }
   const compression=.88*load
   thigh.rotation.set(spread,0,hip+compression*.5)
   knee.rotation.z=-flex-compression
   foot.rotation.z=-hip+flex+compression*.5-point*(1.31-hip+flex)
   arm.rotation.set(-s*out,0,reach);elbow.rotation.z=el;hand.rotation.z=0
  }
  // Solve the floor contact height from the lowest part of the current pose.
  pelvis.updateWorldMatrix(true,true)
  let low=-.14
  for(let b of limbs)for(let [bone,x,y] of [[b.foot,.16,-.078],[b.foot,-.03,-.075],[b.knee,0,-.044],[b.hand,0,-.143],[head,0,.23]]){
   v.set(x,y,0).applyMatrix4(bone.matrixWorld);low=Math.min(low,v.y-root.position.y)
  }
  let ground=-low
  if(flip||leap||i===4&&hands)ground=Math.max(ground,.9+airtime)
  else if(hands)ground=Math.max(ground,.9+.23*f)
  pelvis.position.y=ground+.115*run*Math.sin(cycle)**2
 }
 return {root,animate}
}
function floorArena(){
 const world=new T.Scene(),gymnast=buildGymnast(T)
 world.background=new T.Color(0x15142e);world.fog=new T.FogExp2(0x221943,.028)
 world.add(gymnast.root,new T.HemisphereLight(0xfff6ee,0xa1bfff,1.72))
 const key=new T.DirectionalLight(0xfff3cd,2.16);key.position.set(6,9,5);world.add(key)
 const rimLight=new T.DirectionalLight(0x72e6ff,2);rimLight.position.set(-4,4,-5);world.add(rimLight)
 const unit=new T.BoxGeometry(),materials={}
 function slab(x,y,z,w,h,d,c){
  let m=mesh(unit,materials[c]??=new T.MeshLambertMaterial({color:c}),x,y,z,world);m.scale.set(w,h,d);return m
 }
 const teal=0x55e4d7,pink=0xff6ea8,night=0x201d42
 slab(0,-.36,0,56,.15,56,night)
 slab(0,-.15,0,14,.29,14,0x432b82)
 const carpet=tex(512,512,g=>{
  g.fillStyle='#4166ba';g.fillRect(0,0,512,512)
  for(let i=0;i<46000;i++){g.fillStyle=i%2?'#c8daff1c':'#1319631a';g.fillRect(Math.random()*512,Math.random()*512,2,1)}
 },5,5)
 let floor=mesh(new T.PlaneGeometry(12,12),new T.MeshLambertMaterial({map:carpet}),0,0,0,world)
 floor.rotation.x=-pi/2
 for(let s of [-1,1]){
  slab(6*s,.002,0,.066,.009,12,0xffffff);slab(0,.002,s*6,12,.009,.066,0xffffff)
  slab(6.86*s,.002,0,.07,.009,13.75,teal);slab(0,.002,s*6.86,13.75,.009,.07,teal)
  slab(s*15,4,-2,.4,12,42,night)
 }
 const banner=tex(2048,192,g=>{
  g.fillStyle='#191733';g.fillRect(0,0,2048,192)
  for(let i=0;i<14;i++){g.fillStyle=i%2?'#6349b3':'#493498';g.beginPath();g.moveTo(i*160,0);g.lineTo(i*160-200,192);g.lineTo(i*160-120,192);g.lineTo(i*160+80,0);g.fill()}
  g.font='italic 900 102px sans-serif';g.fillStyle='white';g.textAlign='center';g.fillText('BREAKLINE    ✦    FLOOR',1024,132)
 })
 const board=new T.MeshBasicMaterial({map:banner})
 for(let j=-1;j<=1;j++)mesh(new T.PlaneGeometry(9.5,.91),board,j*9.5,.35,-8.92,world)
 slab(0,.34,-9,30,1,.12,night)
 slab(0,.86,-9,30,.043,.1,teal)
 for(let j=0;j<9;j++){
  slab(0,.16+j*.48,-10-j,31,.52,1.1,0x302958)
  slab(0,.41+j*.48,-9.49-j,31,.034,.04,j%3?0x544779:pink)
 }
 // Instanced spectator silhouettes and arena spotlights.
 const seats=new T.InstancedMesh(new T.SphereGeometry(1,7,6),new T.MeshLambertMaterial(),9*42*2)
 const o=new T.Object3D();let seed=13,random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<9*42;i++){
  let x=(i%42-20.5)*.7,y=.78+Math.floor(i/42)*.48+random()*.13,z=-10-Math.floor(i/42)
  for(let j=0;j<2;j++){
   o.position.set(x,y+j*.38,z);o.scale.set(...(j?[.133,.164,.139]:[.24,.33,.162]));o.updateMatrix()
   seats.setMatrixAt(i*2+j,o.matrix)
   seats.setColorAt(i*2+j,new T.Color((j?[0xa0715c,0xb88b76,0x855240,0x795646]:[0x4b6091,0xb55383,0x383563,0x34808e])[Math.floor(random()*4)]))
  }
 }
 world.add(seats)
 for(let x=-14;x<=14;x+=2){
  slab(x,7,-17,1.68,5,.15,x%4?0x4b3284:0x24224f)
  slab(x-.8,7,-16.88,.045,5,.05,teal)
  slab(x,6,-14,1.34,.14,.6,0xfff6dc)
 }
 const shadow=mesh(new T.PlaneGeometry(1.7,.79),new T.MeshBasicMaterial({map:shadowMat.map,transparent:true,depthWrite:false}),0,.012,0,world)
 shadow.rotation.x=-pi/2
 function draw(r,home,t){
  let preview=home?{move:{key:'grab',index:0},progress:.5,yaw:-.31,walk:0,pace:0}:r
  let px=home?0:r.x,pz=home?0:r.z
  gymnast.root.position.set(px,0,pz);gymnast.root.rotation.y=preview.yaw
  gymnast.animate(preview)
  shadow.position.set(px,.012,pz)
  shadow.material.opacity=.65-.21*Math.sin(pi*preview.progress)
  camera.far=90;camera.fov=home?41:high?51:43;camera.updateProjectionMatrix()
  if(home){
   camera.position.set(.13*sin(t),1.21,Math.max(3.85,5.77/camera.aspect));camera.lookAt(0,1.71,0);camera.rotateY(.153*camera.aspect)
  }else{
   const cx=feel.track("matX",px,.14),cz=feel.track("matZ",pz,.12)
   camera.position.set(cx*.73,high?6.2:2.35,cz+(high?7:5.04))
   camera.lookAt(cx*.91,1.29,cz)
  }
  if(home)renderer.render(world,camera);else feel.draw(world,gymnast.root,null)
 }
 return {draw}
}
let arena,routine
function floorHelp(){
 const rows=Object.entries(floorBook).map(([k,moves])=>'<p><b>'+floorTitles[k]+'</b> · '+moves.map(([n],j)=>['Center ','↑ ','→ ','↓ ','← '][j]+n).join(' · ')+'</p>').join('')
 modal('Floor exercise','<p>Push the stick fully to run. Aim diagonally for a longer approach. Tap Flip, then Turn before halfway for a twisting flip. Tap Turn on its own to pirouette. Tap skills to queue a pass. Aim while tapping for a variation. Tap Tumble twice with the stick centered for a roundoff into a back handspring. Tap Finish for a final pose and bonus points. Match the sequence below the gymnast for an extra 500 base points.</p><p>Space · Tumble &nbsp; B · Flip &nbsp; K · Leap &nbsp; J · Turn &nbsp; I · Finish</p>'+rows,[[['Back',()=>phase==='home'?menu():pause(),true]]])
}
function floorStart(){
 clearInput();clearChain();routine=floorRun();remaining=90;speed=0;active=true;air=fall=grinding=manual=flip=grab=false
 phase='play';screenMode();$('modal').hidden=$('home').hidden=true;$('hud').hidden=false
 $('reset').ariaLabel='Restart routine';$('meter').hidden=true;last=now();acc=0
}
function floorTick(dt){
 timer-=dt;if(arcade)remaining-=dt
 let h=clamp(sx+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),-1,1)
 let v=clamp(sy+(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0),-1,1)
 routine.step(dt,h,v,(m,complete)=>{
  feel?.impact(m.key==="invert"?.62+.24*m.power:m.key==="grab"?.44+.16*m.power:m.key==="pop"?.32:.09)
  add(m.name,m.value+(complete?500:0))
 },complete=>{
  const n=mult,earned=bankValue()
  bank();msg((complete?'Routine bonus · ':'')+n+' skills  +'+fmt(earned),1.2)
 })
 if(arcade&&remaining<=0&&!routine.move){
  bank();phase='over';screenMode();clearInput()
  modal('Final score','<p>'+fmt(points)+' points · Best combo '+fmt(topCombo)+' · Longest pass '+longest+'</p>',[[['Again',()=>start(),true]],[['Main menu',menu]]])
 }
}
function floorHUD(){
 const r=routine,sec=Math.max(0,Math.ceil(remaining)),m=r.move
 function put(id,t){if($(id).textContent!==t)$(id).textContent=t}
 put('score',fmt(points));put('clock',!arcade?'PRACTICE':sec?Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'):'FINAL PASS')
 put('chain',mult?fmt(base)+' × '+mult:'');put('degrees','')
 put('label',m?m.name:timer>0?notice:mult?'Link another skill':'')
 put('boost',m?.twist?'Air twist +320':r.queue.length?'Next · '+r.queue.map(q=>floorTitles[q.key]).join(' + '):m?.key==='invert'&&r.progress<.46?'Tap Turn to twist':r.pace>.72?'Running':'')
 put('hint','Try  '+floorPasses[r.challenge].map((key,i)=>(i<r.matched?'✓ ':'')+floorTitles[key]).join(' · '))
 $('hint').classList.toggle('prompt',false)
 for(let key in floorBook)$(key).classList.toggle('armed',r.queue.some(q=>q.key===key))
}
if(typeof module!=='undefined')module.exports.buildGymnast=buildGymnast
