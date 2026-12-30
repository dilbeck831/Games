// Arc length along the U, separate downhill travel and ballistic height above the lip.
function snowRun(){
 const R=6.6,flat=5.3,L=flat+R*Math.PI/2,g=12.4,pi=Math.PI,abs=Math.abs
 const limit=(x,a,b)=>Math.max(a,Math.min(b,x)),ease=t=>t*t*(3-2*t)
 const names=['Nose grab','Mute','Indy','Stalefish','Tail grab','Melon','Method','Japan']
 const grips=[2,4,1,5,3,0,6,7]
 // Pitch, bank, counter-rotation and knee flex are independent of the grip.
 const styles=[
  ['Nose bone',.46,0,.18,-.13],['Right poke',.32,.36,.36,-.08],
  ['Right shifty',0,.12,.91,0],['Right tweak',-.25,.63,.42,.09],
  ['Tail bone',-.46,0,-.18,-.13],['Left tweak',-.25,-.63,-.42,.09],
  ['Left shifty',0,-.12,-.91,0],['Left poke',.32,-.36,-.36,-.08],
  ['Tuck',.15,.07,.1,.19]
 ]
 const s={styles,pose:8,amount:0,next:null,names,grips,L,flat,R,path:0,x:0,y:0,dir:1,dist:0,cross:14,down:12,boost:0,charge:0,buffer:0,impact:0,air:0,fall:0,reach:0,kind:2,angle:0,switch:0,wind:0,peak:0,events:[],max:0,turn:0}
 // Keep the direction at tap time. Each action may fire only once per lip.
 const early=new Map(),fired=new Set()
 function cancelInputs(k){
  if(k){early.delete(k);if(k==='pop')s.pump=s.buffer=0;if(k==='invert')s.next=null;if(k==='grind')s.follow=null;return}
  early.clear();s.next=s.follow=null;s.pump=s.buffer=s.charge=0;release()
 }
 function launch(power){
  s.air=.0001;s.v=Math.sqrt(Math.max(55,s.cross*s.cross-2*g*R))+1.8+3.6*power
  s.span=2*s.v/g;s.peak=s.v*s.v/(2*g);s.max=Math.max(s.max,s.peak)
  s.rise=0;s.angle=s.goal=s.wind=s.sweep=s.style=s.roll=s.axis=s.flip=s.flipTime=s.grabTime=0;s.reward=power>0
  s.next=s.follow=null;s.amount=s.poseTime=s.poseEnd=s.autoRelease=0
  s.circle=0;s.prev=null;s.events=[];s.charge=s.buffer=0;s.lock=0;s.held=false
  fired.clear()
  for(const [key,job] of early){
   fired.add(key);action(key,job.d)
   if(key==='grab'&&job.tap)release(true)
  }
  early.clear()
 }
 function pop(){
  if(s.fall)return
  if(!s.air){s.buffer=.58;s.power=s.charge;s.charge=0}
  else if(s.span-s.air<=.15)s.pump=1
  else if(s.air<.24&&!s.reward){s.v+=3.5;s.span=2*s.v/g;s.reward=1;s.peak=s.v*s.v/(2*g);s.max=Math.max(s.max,s.peak)}
 }
 function rotate(sign,cork=0){
  if(!s.air||s.span-s.air<.29)return
  if(!s.goal||cork)s.style=cork
  s.goal+=sign*pi;s.lock=.23
 }
 function action(k,d){
  if(!s.air){
   if(!s.fall&&['flip','grab','grind','invert'].includes(k))early.set(k,{d,left:.2})
   return
  }
  if(s.span-s.air<.17)return
  let side=d>=1&&d<=3?1:d>=5?-1:s.dir
  if(k==='grab'){
   release()
   s.kind=d<0?2:d;s.held=true;s.grabTime=0;s.autoRelease=0
  }
  if(k==='flip'||k==='spin')rotate(side)
  if(k==='grind'){
   if(s.poseTime){
    if(s.span-s.poseEnd>.18)s.follow=d
    return
   }
   s.pose=d<0?8:d;s.poseTime=s.air;s.poseEnd=Math.min(s.span-.045,s.air+.58)
  }
  if(k==='invert'){
   const axis=d===2||d===6?2:1,sign=[0,1,2,7].includes(d)?-1:1
   let job={axis,sign,name:axis===2?'Sideflip':sign<0?'Frontflip':'Backflip'}
   if(!s.flipTime)beginFlip(job)
   else if(!s.next&&s.span-s.flipTime-s.duration>.45)s.next=job
  }
 }
 function beginFlip(job){
  if(s.span-s.air<.44)return
  s.flipTime=s.air;s.duration=Math.min(.6,s.span-s.air-.035)
  s.axis=job.axis;s.flip=job.sign;s.flipName=job.name
 }
 function finishStyle(){
  s.events.push([styles[s.pose][0],290]);s.poseTime=s.amount=0
 }
 function release(tap=false){
  if(!s.air&&tap&&early.has('grab'))early.get('grab').tap=true
  if(!s.held)return
  // A quick tap gives one thumb time to move to Flip without dropping the grab.
  if(tap&&s.grabTime<.16){s.autoRelease=s.air+.54;return}
  if(s.grabTime>.055)s.events.push([names[s.kind],250+Math.round(340*s.grabTime)])
  s.held=false;s.autoRelease=0
 }
 function live(){
  const moves=s.events.map(e=>e[0])
  if(s.held)moves.push(names[s.kind])
  if(s.flipTime)moves.push(s.flipName)
  if(s.poseTime)moves.push(styles[s.pose][0])
  if(abs(s.angle)>=pi/2)moves.push(s.style===1?'Cork':s.style===-1?'Rodeo':'Spin')
  return moves
 }
 function step(dt,h,v,press,arcade,land){
  s.impact=Math.max(0,s.impact-dt*3.6);s.fall=Math.max(0,s.fall-dt)
  s.down+=(12.5+s.boost*.8+v*3+(press?2:0)-s.down)*dt*1.65
  s.dist+=s.down*dt
  s.turn+=(h-s.turn)*dt*9
  if(!s.air){
   for(const [key,job] of early)if((job.left-=dt)<0)early.delete(key)
   s.charge=press?Math.min(1,s.charge+dt*3.2):0
   s.buffer=Math.max(0,s.buffer-dt)
   s.cross+=(14.6+.9*Math.max(0,-s.dir*(s.bank||0))+s.boost*.65+h*s.dir*2.3+(press?1.6:0)-s.cross)*dt*2
   let a=Math.max(0,(abs(s.path)-flat)/R)
   s.path+=s.dir*dt*Math.sqrt(Math.max(55,s.cross*s.cross-2*g*R*(1-Math.cos(a))))
   if(s.path*s.dir>=L){s.path=L*s.dir;launch(s.buffer>0?Math.max(.01,s.power):0)}
  }else{
   s.air+=dt
   let left=s.span-s.air
   s.rise=Math.max(0,s.air*(s.v-.5*g*s.air))
   s.lock-=dt
   let az=Math.hypot(h,v)>.57?Math.atan2(h,v):null
   if(az!==null&&s.prev!==null){
    let d=az-s.prev;d=Math.atan2(Math.sin(d),Math.cos(d))
    if(abs(d)<1.45)s.sweep+=d
    if(abs(s.sweep)>.58)s.circle=.27
    if(abs(s.sweep)>2.45){rotate(Math.sign(s.sweep),1);s.sweep=0}
   }else s.sweep=0
   s.prev=az
   s.circle-=dt
   if(s.circle<=0&&abs(h)>.48&&s.lock<=0&&left>.35&&abs(s.goal-s.angle)<1.45)
    rotate(Math.sign(h),v>.42?1:v<-.42?-1:0)
   s.angle+=limit(s.goal-s.angle,-dt*11.9,dt*11.9)
   if(s.flipTime){
    let u=limit((s.air-s.flipTime)/s.duration,0,1)
    s.roll=s.flip*2*pi*(.4*u+.6*ease(u))
    if(u>=1){
     s.events.push([s.flipName,620]);s.flipTime=s.roll=0
     if(s.next){beginFlip(s.next);s.next=null}
    }
   }
   if(s.poseTime){
    s.amount=ease(limit(Math.min(s.air-s.poseTime,s.poseEnd-s.air)/.135,0,1))
    if(s.air>=s.poseEnd){
     finishStyle()
     if(s.follow!==null){action('grind',s.follow);s.follow=null}
    }
   }
   if(s.held)s.grabTime+=dt
   if(left<.13||(s.autoRelease&&s.air>=s.autoRelease))release()
   s.reach=limit(s.reach+(s.held?1:-1)*dt*7,0,1)
   if(left<=0){
    let n=Math.round(s.angle/pi),bad=arcade&&abs(s.angle-n*pi)>.74
    if(n)s.events.push([(n>0?'FS ':'BS ')+(s.style===1?'Cork ':s.style===-1?'Rodeo ':'')+abs(n)*180,abs(n)*220+(s.style?310:0)])

    s.switch=(s.switch+abs(n))%2;s.dir*=-1;s.air=s.angle=s.roll=s.rise=0;s.impact=limit(s.v/14,.34,1.22)
    s.boost=bad?0:Math.min(4,s.boost+Number(!!s.events.length));if(bad)s.fall=.72
    if(!bad&&s.pump)s.cross+=1.6
    s.pump=0;land(s.events,bad)
   }
  }
  let a=Math.max(0,(abs(s.path)-flat)/R)
  s.x=limit(s.path,-flat,flat)+Math.sign(s.path)*R*Math.sin(a)
  s.y=R*(1-Math.cos(a))+(s.rise||0)
  s.bank=a*Math.sign(s.path)
 }
 return Object.assign(s,{step,pop,action,release,rotate,live,cancelInputs,fired})
}
if(typeof module!=='undefined')module.exports=snowRun

function glacier(){
 const world=new T.Scene(),hill=new T.Group(),rig=buildRider(T,null,true),body=rig.mesh
 world.add(hill);hill.add(body);hill.rotation.x=-.25
 world.background=new T.Color(0xbad9ec);world.fog=new T.FogExp2(0xc2daef,.009)
 world.add(new T.HemisphereLight(0xd9efff,0x90aed5,1.58))
 const key=new T.DirectionalLight(0xffedd5,2.1);key.position.set(7,9,4);world.add(key)
 let seed=24
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const sky=mesh(new T.SphereGeometry(285,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 ray;void main(){
 vec3 d=normalize(ray);float glow=max(0.,dot(d,normalize(vec3(-.52,.28,-1.))));
 vec3 c=mix(vec3(.85,.93,1.),vec3(.06,.33,.67),smoothstep(-.08,.54,d.y));
 gl_FragColor=vec4(c+vec3(1.,.83,.62)*(.5*pow(glow,30.)+pow(glow,690.)),1.);}`}),0,0,0,world)
 function surface(pos,indices,colors,parent,m){
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(indices)
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
  return mesh(geo,m||new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0,parent)
 }
 // Layered alpine ridges. Split faces along ridgelines for blue shadow and bright snow.
 sky.renderOrder=-3
 let backdrop=new T.Group();world.add(backdrop)
 for(let layer=0;layer<3;layer++){
  let pos=[],colors=[],idx=[],radius=165-42*layer,N=324
  for(let i=0;i<=N;i++){
   let t=i*2*pi/N,h=10+7*sin(9*t+layer)+5*cos(19*t)+4*rand()+3*sin(32*t)-layer*13
   for(let j=0;j<=7;j++){
    let r=radius-j*4+rand()*4,y=h-j*9+rand()*3
    pos.push(sin(t)*r,y,-cos(t)*r)
    let k=i*8+j
    if(i&&j)idx.push(k-9,k-8,k,k-9,k,k-1)
   }
  }
  let flat=[],fi=[]
  for(let i=0;i<idx.length;i+=3){
   let [a,b,c]=idx.slice(i,i+3).map(k=>new V().fromArray(pos,k*3))
   let normal=b.clone().sub(a).cross(c.clone().sub(a)).normalize()
   let col=new T.Color(a.y>8-layer*11&&abs(normal.y)>.24?0xf1f8ff:0x486582)
   col.lerp(new T.Color(0x5277a4),clamp(.49+normal.x*.71,0,.94))
   for(let p of [a,b,c]){flat.push(...p.toArray());colors.push(...col.clone().lerp(new T.Color(0xc2daef),clamp((-p.y-6)/14,0,1)).toArray());fi.push(fi.length)}
  }
  let ridge=surface(flat,fi,colors,backdrop)
  ridge.material.depthWrite=false;ridge.renderOrder=-2+layer*.5
 }
 const snow=tex(1024,1024,(g,w,h)=>{
  g.fillStyle='#fafcff';g.fillRect(0,0,w,h)
  for(let i=0;i<48000;i++){g.fillStyle='rgba(81,119,157,'+rand()*.14+')';g.fillRect(rand()*w,rand()*h,2,rand()*7)}
  for(let i=0;i<180;i++){let a=rand()*w,b=rand()*h;g.strokeStyle='#3573a915';g.lineWidth=rand()*3;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+70,b+100,a+240,b+220);g.stroke()}
 },3,10)
 let pos=[],colors=[],idx=[],uv=[]
 function line(x,y,c){
  let k=pos.length/3
  for(let z of [-168,32]){pos.push(x,y,z);uv.push((x+20+y*Math.sign(x))/40,(z+168)/200);colors.push(...new T.Color(c).toArray())}
  if(k)idx.push(k-2,k-1,k,k-1,k+1,k)
 }
 let rows=[[0,0,0xe8f4ff],[5.18,0,0xe2efff],[5.21,0,0x378ed4],[5.32,0,0x378ed4],[5.34,0,0xd9eaff]]
 for(let i=1;i<=64;i++){
  let t=i*pi/128
  rows.push([5.3+6.6*sin(t),6.6*(1-cos(t)),i>=62?0x1874b7:i===61?0xe1f4ff:new T.Color(0xdcedff).lerp(new T.Color(0x81acd7),sin(t)*.84)])
 }
 rows.push([12.12,6.6,0x258cdb],[12.15,6.6,0xffffff],[16,6.6,0xe8f3ff],[46,9,0xbdd6ec])
 for(let [x,y,c] of rows.slice(1).reverse())line(-x,y,c)
 for(let a of rows)line(...a)
 let pipe=surface(pos,idx,colors,hill,new T.MeshBasicMaterial({map:snow,vertexColors:true,side:T.DoubleSide}))
 pipe.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 // Everything that passes the rider recycles out of view. No growing geometry or world coordinates.
 let forest=new T.Group();hill.add(forest)
 let trees=[],flags=[]
 for(let side of [-1,1])for(let i=0;i<20;i++){
  let z=30-i*10
  flags.push([side*12.62,7.54,z, .055,1.89,.055],[side*12.62,8.06,z-.54,.06,.83,1.05])
  for(let j=0;j<7;j++){
   let x=20+rand()*24,h=2+rand()*7
   trees.push([side*x,6.4+(x-16)*.08,z-rand()*10,h])
  }
 }
 function batch(g,mat,items){
  let inst=new T.InstancedMesh(g,mat,items.length),o=new T.Object3D()
  items.forEach(([x,y,z,w,h,d],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();inst.setMatrixAt(i,o.matrix)})
  forest.add(inst)
 }
 batch(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xff5120}),flags)
 // Serrated boughs with a layer of powder on the upper surface.
 let fir=[],fc=[],faces=[]
 for(let j=0;j<8;j++){
  let y=.12+j*.108,r=(.225-j*.022)*(.81+.23*rand())
  for(let i=0;i<20;i++){
   let point=k=>[r*cos(k*pi/10+j)*(.84+.16*sin(k*2)),y+.04*(k%2)+.025*cos(k*3+j),r*sin(k*pi/10+j)*(.84+.16*sin(k*2))]
   let a=point(i),b=point(i+1)
   for(let cap of [0,1]){
    let ink=new T.Color(cap?0xd3e8fa:0x183a48).multiplyScalar(.65+.3*cos(i*.314)+.15*rand())
    for(let [x,h,z] of [a,b,[0,y+.28,0]]){
     fir.push(x*(1-cap*.09),h+cap*.048,z*(1-cap*.09));fc.push(...ink.toArray());faces.push(faces.length)
    }
   }
  }
 }
 let tree=surface(fir,faces,fc,new T.Group())
 batch(tree.geometry,tree.material,trees.filter((_,i)=>i%3===0).map(([x,y,z,h])=>[x,y,z,h,h,h]))
 const extension=forest.clone();hill.add(extension)
 const shade=mesh(new T.PlaneGeometry(1.45,2.28),new T.MeshBasicMaterial({map:shadowMat.map,transparent:true,depthWrite:false,color:0x0f396b}),0,0,0,hill)
 const powder=new T.BufferGeometry(),spray=new T.Float32BufferAttribute(new Float32Array(120*3),3)
 powder.setAttribute('position',spray)
 const trail=new T.Points(powder,new T.PointsMaterial({color:0xffffff,size:.059,transparent:true,opacity:.72,depthWrite:false}))
 trail.frustumCulled=false;hill.add(trail)
 function draw(s,home,t){
  camera.far=310;camera.fov=home?46:high?63:57;camera.updateProjectionMatrix()
  snow.offset.y=-(s.dist%20)/20;forest.position.z=s.dist%200;extension.position.z=forest.position.z-200
  let a=s.air?Math.min(1,s.air/.47,(s.span-s.air)/.47):0
  let f=ease(a),p=s.air?s.air/s.span:0,bank=s.bank||0
  let across=s.dir*(s.air?cos(pi*p):1)
  let yaw=-Math.atan2(across*s.cross,s.down)+s.angle+s.switch*pi
  let lean=s.turn*.13*(1-f),tilt=s.style*f*sin(pi*p)*1.12||0
  body.rotation.set(0,0,bank*(1-f),'ZXY')
  body.rotateX((s.axis===1?s.roll:0)||0);body.rotateZ(tilt+((s.axis===2?s.roll:0)||0));body.rotateY(yaw)
  body.position.set(s.x||0,s.y||0,0)
  const [,pitch,edge,twist,flex]=s.styles[s.pose],weight=s.amount
  body.rotateY(twist*weight);body.rotateX(pitch*weight);body.rotateZ(edge*weight)
  let pivot=new V(0,.73*f,0)
  body.position.add(pivot).sub(pivot.applyQuaternion(body.quaternion))
  rig.pose(.44+.34*s.charge+.4*s.impact+.39*f+flex*weight,lean,s.reach,f,0,0,0,s.fall,0,s.grips[s.kind],0,0,.2*across-.62*twist*weight,s.switch,0,0,s.impact,s.charge)
  trail.visible=!home&&!s.air
  if(trail.visible){
   let plume=.17+abs(bank)*.19+s.impact*.33
   for(let i=0;i<120;i++){
    let u=(i*.173+s.dist*.58)%1,r=.06+u*plume
    spray.setXYZ(i,-s.dir*(.25+u*1.47)+r*sin(i*32),r*(.78+.74*cos(i*71)),.27+u*1.65+r*cos(i*24))
   }
   spray.needsUpdate=true;trail.position.set(s.x,s.y,0);trail.rotation.z=bank
  }
  shade.visible=!home&&!s.air;shade.material.opacity=.76
  shade.position.set(s.x||0,s.y||0,0);shade.rotation.set(-pi/2,0,bank,'ZXY');shade.translateZ(.036)
  if(home){
   body.position.set(0,7.44,0);body.rotation.set(-.44,-.85,.64,'YXZ')
   rig.pose(.98,.05,1,1,0,0,-.06,0,0,6)
   camera.position.set(.09*sin(t),7.15,2.31);camera.lookAt(0,7.53,0);camera.rotateY(.175*camera.aspect)
  }else{
   let cy=feel.track("pipe",s.y,s.air?.018:.055),target=new V(s.x,cy+1.02,0),offset=high?8:4.75
   let eye=new V(s.x*.79,cy+(high?3.94:1.48)+f*.34,offset)
   camera.position.copy(eye.applyQuaternion(hill.quaternion))
   target.x*=.94;target.z=-.85;camera.lookAt(target.applyQuaternion(hill.quaternion))
  }
  sky.position.copy(camera.position);backdrop.position.copy(camera.position).multiplyScalar(.84)
  if(home)renderer.render(world,camera);else feel.draw(world,body,rig)
 }
 return {draw}
}

function snowHelp(page){
 const rows=runSnow.names.map((name,i)=>'<div><b>'+['↑','↗','→','↘','↓','↙','←','↖'][i]+'</b><span>'+name+' / '+runSnow.styles[i][0]+'</span></div>').join('')
 modal(['Superpipe','Grab / Style','Spin guide'][page],[
 '<p>Ride from wall to wall automatically. Steer into a wall to build speed or away to soften your line. Push up to go faster downhill.</p><p><b>Pop · Space</b> Hold to tuck. Release when Pop lights up near the blue lip for extra height. No input still gives you air.</p><p>Tap Grab, then Flip and Style in the same air. Hold Grab for a longer catch. Tap Flip twice early for a double. Practice saves landings. Arcade rewards clean landings for two minutes.</p>',
 '<p>Aim and tap Grab (K) or Style (I). Center gives Indy or Tuck. Hold Grab and slide onto Flip, Spin or Style to layer tricks. Tap again for another move in the same air.</p><div class="book">'+rows+'</div>',
 '<p><b>Right / left</b> Frontside / backside. Hold for more rotations. Center to finish the current 180. Circle the stick in either direction to add spins.</p><p><b>Up diagonals</b> Cork. <b>Down diagonals</b> Rodeo. Tap Spin (J) for a 180 or hold sideways for more rotations. Q / E spin left / right.</p><p><b>Flip · B</b> Up for front, sideways for side, down for back. Combine with a spin and grab on the same air. Release before the lip.</p>'
 ][page],[[['Ride',()=>snowHelp(0)],['Grab / Style',()=>snowHelp(1)],['Spins',()=>snowHelp(2)]],[['Back',()=>phase==='home'?menu():pause(),true]]])
}
function snowStart(){
 clearInput();clearChain();runSnow=snowRun();speed=runSnow.down;active=true;air=fall=grinding=manual=flip=grab=false
 phase='play';screenMode();$('modal').hidden=$('home').hidden=true;$('hud').hidden=false
 $('reset').ariaLabel='Restart run';$('meter').hidden=true
 hint('Hold Pop · Release at the blue lip',3);last=now();acc=0
}
function snowStep(dt){
 let s=runSnow
 timer-=dt;tipTime-=dt;if(arcade)remaining-=dt
 let h=clamp(sx+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),-1,1)
 let v=clamp(sy+(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0),-1,1)
 if(keys.KeyQ||keys.KeyE)h=keys.KeyQ?-1:1
 let was=s.air
 s.step(dt,h,v,pressed.pop,arcade,(events,bad)=>{
  feel?.impact(s.v/16,bad)
  if(bad){bails++;msg('Edge catch',1);hit(84);return}
  if(events.length){
   for(let e of events)add(...e)
   let total=bankValue()
   bank()
   if(events.length>1)msg('+'+fmt(total)+'  /  '+events.length+' tricks · '+events.slice(-3).map(e=>e[0]).join(' + '),1.55)
  }
  else msg('Air  '+s.peak.toFixed(1)+' m',.94)
 })
 if(!was&&s.air){hit(178);for(let k of ['grab','flip','grind','invert'])if(pressed[k]&&!s.fired.has(k))s.action(k,actionDir())}
 air=!!s.air;speed=s.down;fall=s.fall
 if(arcade&&remaining<=0&&!air)end()
}
function snowHUD(){
 const s=runSnow,sec=Math.max(0,Math.ceil(remaining)),near=!air&&s.dir*s.path>10.7
 function put(id,t){if($(id).textContent!==t)$(id).textContent=t}
 put('score',fmt(points));put('clock',!arcade?'PRACTICE':sec?Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'):'OVERTIME')
 put('boost',fmt(s.dist)+' m'+(s.boost?'  ·  BOOST '+s.boost:''))
 put('degrees',air&&s.angle?(s.angle>0?'FS ':'BS ')+Math.round(abs(s.angle)*180/pi)+'°':'')
 const moves=s.live()
 put('chain',air?(s.rise||0).toFixed(1)+' m'+(moves.length?'  × '+Math.min(20,moves.length):''):'')
 put('label',air?moves.slice(-4).join(' + '):timer>0?notice:'')
 $('grab').classList.toggle('armed',!!s.held)
 $('grind').classList.toggle('armed',!!s.poseTime)
 $('invert').classList.toggle('armed',!!s.next)
 put('hint',near?(s.buffer?'Pop ready':pressed.pop?'Release Pop':'Pop now'):air?(s.dist<100?'Grab + Flip + Style':''):tipTime>0?tip:'')
 $('hint').classList.toggle('prompt',near)
 $('pop').classList.toggle('target',near);$('pop').classList.toggle('armed',!!s.buffer)
}
