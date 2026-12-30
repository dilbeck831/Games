// Fixed foot pegs, long-travel fork, swingarm and 1.44 m wheelbase.
function motoParts({frame,fork,crank,head,arms,grips,wheels,pedals,rod,tube,oval,block,loop,joint,v}){
 const red=0xf63910,dark=0x161923,white=0xfff9e8,steel=0x8996a0,gold=0xffb43c
 oval(head,red,-.018,.13,0,.17,.145,.155,26)
 oval(head,dark,.104,.079,0,.077,.079,.15,24)
 oval(head,0x41d7fa,.136,.085,0,.052,.05,.138,24)
 block(head,white,.153,.16,0,.189,.014,.261,-.13)
 oval(head,white,.11,-.005,0,.106,.053,.129)
 block(head,dark,.21,-.001,0,.014,.045,.09)
 for(let {foot,shin} of arms){
  block(shin,dark,0,-.307,0,.152,.217,.147)
  block(shin,white,.069,-.311,0,.035,.19,.132)
  block(foot,dark,.046,-.012,0,.292,.11,.13)
 }
 const part=(b,c,x,y,z,w,h,d,r=0)=>block(b,c,x,y-b.rest.y,z-b.rest.z,w,h,d,0,r)
 part(frame,dark,0,.535,.018,.294,.4,.41,-.17)
 part(frame,red,0,.795,-.182,.336,.26,.45,.23)
 part(frame,dark,0,.92,.089,.252,.104,.709,.085)
 part(frame,red,0,.909,.597,.225,.054,.601,-.172)
 part(frame,dark,0,.884,.605,.145,.045,.55,-.172)
 part(frame,red,0,.96,.77,.205,.037,.224,-.172)
 part(fork,red,0,.873,-.8,.213,.049,.55,.11)
 part(fork,white,0,.998,-.538,.284,.27,.048,.34)
 part(fork,dark,0,1.108,-.377,.248,.091,.08)
 part(frame,steel,0,.334,.063,.318,.047,.322)
 for(let s of [-1,1]){
  let x=s*.115
  tube(frame,steel,[x,.35,.14],[x,.35,.72],.039)
  tube(frame,steel,[x,.37,.1],[x,.869,-.366],.034)
  tube(frame,dark,[x,.49,.142],[x,.899,.498],.021)
  part(frame,white,s*.142,.789,.287,.038,.196,.422,-.31)
  part(frame,red,s*.168,.74,-.198,.032,.24,.375,.44)
  part(frame,dark,s*.164,.783,.265,.014,.13,.096,-.31)
  part(frame,gold,s*.176,.788,.254,.012,.08,.022,-.31)
  rod(frame,steel,[x,-.157,.414],[s*.178,-.157,.414],.108,18)
  for(let j=0;j<5;j++)part(frame,steel,x,.55+j*.032,-.122,.108,.014,.237)
  tube(fork,gold,[x,.39,-.704],[x,1.063,-.435],.031)
  tube(fork,white,[x,.35,-.72],[x,.645,-.602],.041)
  tube(fork,dark,[0,1.104,-.377],[s*.245,1.165,-.38],.017)
  tube(fork,dark,[s*.245,1.165,-.38],[s*.406,1.165,-.342],.022)
  grips.push(v(s*.337,1.165,-.358).sub(fork.rest))
  let peg=joint('Peg'+s,crank,s*.181,.062,0)
  pedals.push(peg);block(peg,dark,0,0,0,.144,.031,.061)
 }
 tube(frame,steel,[.17,.53,.072],[.175,.802,.58],.028)
 tube(frame,dark,[.175,.791,.54],[.175,.892,.829],.065)
 tube(frame,steel,[.175,.877,.79],[.175,.9,.848],.046)
 tube(frame,dark,[.175,.9,.848],[.175,.908,.864],.031)
 for(let f of [true,false]){
  let hub=joint(f?'Front':'Rear',f?fork:frame,0,-.291,(f?-.72:.72)+.373)
  wheels.push(hub)
  loop(hub,0,.284,.057,0x231d1c,52,10)
  loop(hub,0,.229,.018,steel)
  loop(hub,0,.215,.008,red)
  loop(hub,.055,.105,.014,steel)
  rod(hub,dark,[-.115,0,0],[.115,0,0],.039)
  for(let i=0;i<42;i++){
   let a=i*Math.PI/21
   block(hub,dark,0,.34*Math.cos(a),.34*Math.sin(a),i%2?.103:.071,.022,.031,0,a)
   if(i%2)for(let s of [-1,1])rod(hub,steel,[s*.044,0,0],[0,.221*Math.cos(a),.221*Math.sin(a)],.003,4)
  }
 }
}
function buildMoto(parts){return buildBMX({...parts,moto:true})}

const mxNames=['No hander','Superman','One hander','One footer','Tabletop','Can-can','Seat grab','Turn bar']
const mxLines=[
 ['Raven ledge',-13,0],['Fern gap',8,16],['Timber chute',-18,-9],
 ['Eagle step-up',11,12],['North shore',-15,-13],['Summit kicker',13,9]
]
function mxSection(d){return mxLines[(Math.floor(d/160)%6+6)%6]}
function mxSmooth(t){t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
// Move between glades during the run-out, leaving the takeoff and landing aligned.
function mxLine(d){
 let a=d+36,x=mxSection(a)[2],last=mxSection(a-160)[2]
 return last+(x-last)*mxSmooth((a-160*Math.floor(a/160))/68)
}
const mxGround=d=>{
 let u=d-160*Math.floor(d/160),H=mxSection(d)[1]
 if(H<0){
  // The deck ends at a rock face. The run-out rejoins the downhill grade gradually.
  if(u<=44)return Math.max(0,u-22)*.17
  return 3.74+(H*.75-3.74)*mxSmooth((u-44)/2)+(-H*.75)*mxSmooth((u-67)/93)
 }
 if(u<16)return 0
 if(u<=44)return H*((u-16)/28)**2
 if(u<57)return H*(57-u)/13
 if(u<78)return 0
 if(u<99)return H*.84*mxSmooth((u-78)/21)
 if(u<138)return H*.84*(1-mxSmooth((u-99)/39))
 return 0
}
function mxRun(){
 const pending=new Map(),follow=new Map()
 function cancelInputs(k){
  if(!k||k==='grab')s.held=false
  if(!k||k==='pop')s.buffer=s.pump=0
  if(k){pending.delete(k);follow.delete(k)}
  else{pending.clear();follow.clear()}
 }
 function pop(){
  if(s.fall)return
  if(!s.air){if(s.d%160>=32&&s.d%160<44)s.buffer=1;return}
  if(s.air<=.18&&!s.loaded){s.vy+=2.45;s.loaded=true}
  else if(s.vy<0)s.pump=.15
 }
 function chainNext(k){
  if(!follow.has(k))return
  const dir=follow.get(k);follow.delete(k)
  action(k,dir)
  if(k==='grab')s.held=false
 }
 const s={d:0,x:0,v:18,vx:0,y:0,vy:0,air:0,impact:0,pitch:0,tilt:0,lean:0,boost:0,fall:0,angle:0,roll:0,hold:0,style:0,whip:0,chain:[],gap:0,buffer:0,jumps:0}
 const lim=(x,a,b)=>Math.max(a,Math.min(b,x)),pi=Math.PI
 function action(k,dir){
  if(s.fall)return
  if(!s.air){
   if(s.d%160>=38&&s.d%160<44&&['flip','invert','grab'].includes(k))pending.set(k,dir)
   return
  }
  if(s.y-mxGround(s.d)<1&&s.vy<0)return
  if(k==='flip'&&s.swing>=.56||k==='invert'&&s.flip>=.72||k==='grab'&&s.pose>=.4){
   follow.set(k,dir);return
  }
  let side=dir>0&&dir<4?1:dir>4?-1:s.side
  if(k==='grab'&&!s.pose){s.pose=.001;s.style=dir<0?1:dir;s.held=true}
  if(k==='flip'&&!s.swing){s.swing=.001;s.side=side}
  if(k==='invert'&&!s.flip){s.flip=.001;s.sign=[0,1,7].includes(dir)?-1:1}
 }
 function step(dt,h,v,gas,brake,arcade,bank){
  const u=s.d%160,lip=s.d-u+44
  if(s.pump>0)s.pump-=dt
  s.impact=Math.max(0,s.impact-dt*3.5);s.buffer=Math.max(0,s.buffer-dt);s.fall=Math.max(0,s.fall-dt)
  s.v+=(s.air?0:dt*1.65*((s.fall?12:brake?13:gas?28+s.boost:22+3*v)-s.v))
  s.vx+=((s.fall?0:h)*(s.air?1.6:6)-s.vx)*dt*(s.air?2.4:9)
  s.x=lim(s.x+s.vx*dt,-3.52,3.52)
  s.lean+=(h-s.lean)*dt*8
  if(!s.air&&!s.fall&&!brake)s.v-=dt*1.7*Math.sin(s.pitch)
  s.d+=s.v*dt
  let ground=mxGround(s.d)
  if(!s.air&&u<44&&s.d>=lip){
   let H=mxGround(lip)
   s.air=.001;s.take=lip;s.y=H;s.drop=mxSection(lip)[1]<0;s.vy=(s.drop?3.7:11+H*.38)+(s.buffer?2.45:0)+.12*(s.v-22)
   s.loaded=s.buffer>0;s.pump=0
   s.side=h<0?-1:1;s.chain=[];s.jumps++;s.tilt=0;s.buffer=0
   for(let [k,d] of pending)action(k,d)
   pending.clear()
  }
  if(s.air){
   s.air+=dt;s.vy-=14*dt;s.y+=s.vy*dt;s.gap=s.d-s.take
   s.tilt+=(v*.86-s.tilt)*dt*4.5
   let groundPitch=Math.atan2(mxGround(s.d+.72)-mxGround(s.d-.72),1.44)
   let assist=s.vy<0?lim(1-(s.y-ground)/5,0,1):0
   s.pitch+=((1-assist)*Math.atan2(s.vy,s.v)+assist*groundPitch+s.tilt-s.pitch)*dt*13
   if(s.swing){
    s.swing+=dt;let f=Math.min(1,s.swing/.76)
    s.whip=s.side*Math.sin(pi*f)**2
    if(f===1){s.swing=s.whip=0;s.chain.push(['Whip',380]);chainNext('flip')}
   }
   if(s.pose){
    s.pose+=dt
    s.hold=lim(s.hold+dt*((s.held||s.pose<.46)&&(s.vy>=0||s.y-ground>2.25)?6:-7),0,1)
    if(!s.hold){s.chain.push([mxNames[s.style],430]);s.pose=0;chainNext('grab')}
   }
   if(s.flip){
    s.flip+=dt;let f=Math.min(1,s.flip/.92)
    s.roll=s.sign*2*pi*(f-Math.sin(2*pi*f)/(2*pi))
    if(f===1){s.chain.push([s.sign===1?'Backflip':'Frontflip',780]);s.flip=s.roll=0;chainNext('invert')}
   }
   if(s.y<=ground){
    let bad=arcade&&(Math.abs(s.tilt)>.69||Math.abs(Math.sin(s.roll/2))>.45||Math.abs(s.whip)>.72)
    if(s.pose>.15)s.chain.push([mxNames[s.style],430])
    s.air=s.flip=s.pose=s.hold=s.swing=s.whip=s.roll=0;s.impact=lim(Math.abs(s.vy)/17,.32,1.22);s.y=ground
    s.chain.push([Math.round(s.gap)+(s.drop?' m drop gap':' m jump'),Math.round(s.gap*4)])
    s.boost=bad?0:Math.min(3,s.boost+1);if(bad)s.fall=.72
    if(!bad&&s.pump>0)s.v+=Math.min(1.6,Math.max(0,31-s.v))
    follow.clear();s.pump=0
    bank(s.chain,bad)
   }
  }else{
   s.y=ground
   let slope=Math.atan2(mxGround((u<44?Math.min(lip,s.d+.72):s.d+.72))-mxGround(s.d-.72),1.44)
   s.pitch+=(slope-s.pitch)*dt*18
  }
 }
 return Object.assign(s,{step,action,pop,cancelInputs})
}
function mxForest(){
 const world=new T.Scene(),road=new T.Group(),rig=buildRider(T,buildMoto),body=rig.mesh
 world.add(road,body)
 world.background=new T.Color(0xbdd5d2);world.fog=new T.FogExp2(0xb8d0c9,.013)
 const sunMX=new T.DirectionalLight(0xffe3ae,2.7)
 sunMX.position.set(-8,11,6);world.add(sunMX,new T.HemisphereLight(0xe3f4ff,0xb5a586,1.61))
 const sky=mesh(new T.SphereGeometry(360,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 ray;void main(){
 vec3 d=normalize(ray);float a=max(0.,dot(d,normalize(vec3(-.57,.29,-1.))));
 vec3 c=mix(vec3(.79,.88,.85),vec3(.21,.53,.68),smoothstep(-.06,.52,d.y));
 gl_FragColor=vec4(c+vec3(1.,.83,.55)*(.6*pow(a,38.)+2.*pow(a,1400.)),1.);}`}),0,0,0,world)
 let seed=237
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const dirt=tex(512,1024,g=>{
  g.fillStyle='#b68c68';g.fillRect(0,0,512,1024)
  for(let i=0;i<60000;i++){
   g.fillStyle=rand()>.46?'#53271132':'#ffda8640';g.fillRect(rand()*512,rand()*1024,rand()*6,rand()*7)
  }
  for(let i=0;i<85;i++){
   let x=rand()*512;g.fillStyle='#57220718';g.fillRect(x,0,rand()*9,1024)
  }
  for(let x of [73,124,192,220,268,309,414]){
   g.fillStyle='#5b290f38';g.fillRect(x,0,8,1024)
   for(let j=0;j<256;j++){g.fillStyle='#56200e58';g.fillRect(x+rand()*3,j*4,6,2)}
  }
 })
 // Ridge shoulders fall away on alternating sides of the singletrack.
 function shoulder(d,x){
  let a=abs(x),h=mxGround(d),u=(d+960)%160
  let edge=mxSection(d)[1]<0&&u>22&&u<46
  let valley=-3+3.4*sin(d*pi/96)*Math.sign(x)+2*cos(d*pi/48+x*.43)
  let forest=valley+Math.max(0,a-9)*(.19+.42*sin(d*pi/160)*Math.sign(x))+1.3*cos(x+d*pi/24)
  if(a<=4.55)return h
  if(edge&&a<=5.5)return mix(h,Math.min(h-2,forest-6),mxSmooth((a-4.55)/.95))
  if(edge)forest-=6*(1-mxSmooth((a-5.5)/6))
  return mix(h,forest,mxSmooth((a-4.55)/(edge?1:6)))
 }
 let pos=[],uv=[],idx=[],colors=[]
 const width=[-90,-40,-26,-17,-12,-10,-8,-6,-5.5,-4.7,-4.55,-4.25,-3.8,-3,-2,-1,0,1,2,3,3.8,4.25,4.55,4.7,5.5,6,8,10,12,17,26,40,90]
 for(let i=0;i<=1920;i++){
  let d=i*.5,height=mxGround(d),x0=mxLine(d)
  for(let x of width){
   let a=abs(x),k=pos.length/3,y=shoulder(d,x)
   pos.push(x0+x,y,-d);uv.push((x+4.55)/9.1,d/15)
   let light=.86+.11*cos(d*pi/8+x*.52)+.1*sin(d*pi/3+x*1.82)+.08*rand()
   let col=new T.Color(a>4.55?0x72cd66:a>=4.25?0xb89c61:0xffe4be)
   if(a>4.55)col.multiplyScalar(.56+rand()*.82)
   colors.push(...col.multiplyScalar(light).toArray())
   if(i&&x!==-90){let b=k-width.length;idx.push(b-1,b,k,k,k-1,b-1)}
  }
 }
 let g=new T.BufferGeometry()
 for(let [name,arr,n] of [['position',pos,3],['uv',uv,2],['color',colors,3]])g.setAttribute(name,new T.Float32BufferAttribute(arr,n))
 g.setIndex(idx);g.computeVertexNormals()
 mesh(g,new T.MeshLambertMaterial({vertexColors:true,map:dirt,side:T.DoubleSide}),0,0,0,road)
 const chunks=[]
 let chunk
 function batch(geo,items){
  if(!items.length)return
  const inst=new T.InstancedMesh(geo,new T.MeshLambertMaterial({vertexColors:!!geo.attributes.color,side:T.DoubleSide}),items.length),o=new T.Object3D()
  items.forEach(([x,y,z,w,h,d,c,r=0,pitch=0],i)=>{
   o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(pitch,r,0,'YXZ')
   o.updateMatrix();inst.setMatrixAt(i,o.matrix);inst.setColorAt(i,new T.Color(c))
  })
  chunk.add(inst)
 }
 // Shared conifer mesh with offsets at each whorl and downward sweeping boughs.
 const pine=new T.BufferGeometry(),leaves=[],tint=[]
 for(let j=0;j<9;j++){
  let y=.11+j*.09,r=(.165-j*.014)*(1+rand()*.12)
  let limb=k=>{
   let t=k*pi/9+j*1.83,w=r*(k%2?.54:1.04+.15*sin(k*7+j))
   return [w*sin(t),y+(k%2?.065:.012*sin(k*5+j)),w*cos(t)]
  }
  for(let k=0;k<18;k++){
   let color=new T.Color(j>6?0x99bf83:0x739775).multiplyScalar(.54+.4*rand()+j*.03)
   for(let p of [limb(k),limb(k+1),[0,y+.18-.005*j,0]]){
    leaves.push(...p);tint.push(...color.toArray())
   }
  }
 }
 pine.setAttribute('position',new T.Float32BufferAttribute(leaves,3));pine.setAttribute('color',new T.Float32BufferAttribute(tint,3));pine.computeVertexNormals()
 const post=new T.BoxGeometry(),trunk=new T.CylinderGeometry(.54,1,1,6),boulder=new T.DodecahedronGeometry(1,0)
 for(let base=0;base<960;base+=80){
  chunk=new T.Group();chunks.push(chunk)
  const markers=[],rocks=[],trees=[],bark=[],shrubs=[]
  const drop=mxSection(base)[1]<0
  for(let side of [-1,1]){
   for(let d=base;d<base+80;d+=8){
    let y=mxGround(d),x=mxLine(d)+side*4.29
    if(d%160>=48&&d%160<88)continue
    markers.push([x,y+.47,-d,.13,1.14,.13,0x543723],[x,y+.91,-d,.145,.19,.145,0xffe7a7])
    if(d%160===40){
     let flag=drop?0xffc412:0xff4d12
     markers.push([x,y+1.86,-d,.095,4,.095,0x392d25],[x+side*.51,y+2.56,-d,1.02,2.62,.07,flag],[x+side*.51,y+3.39,-d+.043,1,.24,.02,0x16201e])
    }
   }
   for(let i=0;i<82;i++){
    let d=base+rand()*80,x=side*(7+rand()**1.38*48),h=9+rand()*23
    let y=shoulder(d,x)-1,tx=x+mxLine(d),w=h*(.71+rand()*.4)
    bark.push([tx,y+h*.29,-d,h*.014,h*.65,h*.014,0x533927])
    trees.push([tx,y,-d,w,h,w,[0x669d84,0xa1c67f,0x5c9684,0x86a873,0xaaca8b][i%5],d])
   }
   for(let i=0;i<125;i++){
    let d=base+rand()*80,x=side*(4.84+rand()*6),y=shoulder(d,x),w=.14+rand()*.72
    if(drop&&d%160>21&&d%160<46)continue
    if(i%3===0)rocks.push([mxLine(d)+x,y-.14,-d,w,w*.73,w*1.5,0x6f7264,i])
    else shrubs.push([mxLine(d)+x,y-.19,-d,w,w*(.6+rand()),w,[0x537d2e,0x76983d,0x325a34][i%3],i])
   }
  }
  if(base%160===0&&drop){
   let x=mxLine(base+44)
   for(let i=0;i<50;i++){
    let d=base+29+i*.3
    markers.push([mxLine(d),mxGround(d)+.022,-d,8.94,.075,.282,[0xa17045,0x95643d,0xb78959,0xa5784d][i%4],0,.168])
   }
   for(let side of [-1,1]){
    markers.push([x+side*4.37,mxGround(base+38),-base-38,.25,.42,12.32,0x583d2b,0,.168])
    for(let i=0;i<17;i++)rocks.push([x+side*(5.8+rand()*3.2),-8,-base-34-rand()*12,1.8,7+rand()*4,1.9,0x53564e,i])
   }
  }
  batch(post,markers);batch(trunk,bark);batch(pine,trees);batch(boulder,rocks);batch(boulder,shrubs)
 }
 const next=road.clone()
 next.children[0].geometry=g.clone()
 const shade=mesh(new T.PlaneGeometry(1.85,3.15),new T.MeshBasicMaterial({map:shadowMat.map,transparent:true,depthWrite:false,color:0x2c1614}),0,0,0,world)
 const particles=new T.BufferGeometry(),spray=new T.Float32BufferAttribute(new Float32Array(300),3)
 particles.setAttribute('position',spray)
 const trail=new T.Points(particles,new T.PointsMaterial({color:0xffbe7e,map:tex(32,32,g=>{let f=g.createRadialGradient(16,16,0,16,16,16);f.addColorStop(0,'#ffffffce');f.addColorStop(1,'#ffffff00');g.fillStyle=f;g.fillRect(0,0,32,32)}),size:.49,transparent:true,opacity:.33,depthWrite:false}))
 trail.frustumCulled=false;world.add(trail)
 const course=new T.Group()
 world.add(course);course.add(body,road,next,trail,shade)
 course.rotation.x=-.214;course.add(...chunks)
 let eye=0
 function draw(s,home,t,dt=0){
  let d=home?16:s.d,center=mxLine(d),path=(mxLine(d+1)-mxLine(d-1))*.5,curvature=(mxLine(d+5)+mxLine(d-5)-2*center)/25
  road.position.set(-center,0,(d+935)%960+25)
  next.position.set(-center,0,road.position.z-960)
  for(let segment of [road,next]){
   const row=(width.length-1)*6,first=Math.max(0,Math.floor((segment.position.z-18)*2)),end=Math.min(1920,Math.ceil((segment.position.z+206)*2))
   segment.visible=end>first
   if(segment.visible)segment.children[0].geometry.setDrawRange(first*row,(end-first)*row)
  }
  for(let i=0;i<chunks.length;i++){
   let delta=(i*80-d%960+960+118)%960-118
   chunks[i].visible=delta<205
   chunks[i].position.set(-center,0,i*80-delta)
  }
  camera.far=395;camera.fov=home?48:high?62:56;camera.updateProjectionMatrix()
  let floor=home?0:mxGround(d),lift=home?1:clamp((s.y-floor)/3,0,1)
  body.rotation.set(home?.28:s.pitch+s.roll,home?-.99:-Math.atan(path+s.vx*.027),home?.39:-clamp(curvature*16,-.33,.33)-s.lean*.26-s.whip*.34,'YXZ')
  body.position.set(home?0:s.x,(home?6:s.y)+.85,0)
  body.position.sub(new V(0,.85,0).applyQuaternion(body.quaternion))
  rig.bike.ride({travel:d,c:home?.52:.36+.3*s.impact+.19*lift,air:lift,impact:s.impact,style:home?4:s.style,hold:home?.37:s.hold,rail:s.whip*.93,lean:s.lean,steer:-s.lean*.12-s.whip*.39,fall:s.fall})
  shade.visible=!home;shade.material.opacity=.85-.74*lift
  shade.position.set(s.x,floor+.07,0);shade.rotation.x=-pi/2+(s.air?0:s.pitch)
  trail.visible=!home&&!s.air
  if(trail.visible){
   for(let i=0;i<100;i++){
    let u=(i*.257+d*.25)%1
    spray.setXYZ(i,s.x-(s.vx*.13+path*3)*u+u*sin(i)*.84,s.y+.12+u*(1+sin(7*i))*.6-u*s.pitch*3,.9+u*3.6)
   }
   spray.needsUpdate=true
  }
  if(home){
   camera.position.set(.1*sin(t),6.51,3.36);camera.lookAt(0,6.84,0);camera.rotateY(.162*camera.aspect)
  }else{
   const back=high?9.2:5.8
   if(d<1)eye=s.y
   let cy=feel.track("trail",s.y,s.air?.02:.105)
   eye=mix(eye,cy,1-Math.exp(-dt*(s.air?14:10)))
   let y=Math.max(eye+(high?4.9:2.05),mxGround(d-back)+1.3)
   camera.position.set(s.x*.79+.52+lift*1.46-path*back,y+lift*1.25,back)
   camera.lookAt(s.x+path*1.5,cy+1.12+.48*Math.max(0,s.pitch)*(1-lift),-1.5)
  }
  camera.position.applyQuaternion(course.quaternion)
  camera.quaternion.premultiply(course.quaternion)
  sky.position.copy(camera.position)
  if(home)renderer.render(world,camera);else feel.draw(world,body,rig)
 }
 return {draw}
}
let mxScene,mx,engine,engineLevel
function mxHelp(){
 modal('Blackpine','<p>Follow the ridge through six features. Orange flags mark dirt jumps. Yellow flags mark timber drops. The bike follows the bends while you choose your line.</p><p><b>Gas · Space</b> Hold for speed. Release near the crest when Gas lights up to preload a bigger jump. Brake (I) shortens the gap. Steer left and right to pick your line.</p><p><b>In the air</b> Push up to lift the front wheel or pull down to lower it. Return to level before landing. Tap Whip (J) to throw the rear wheel sideways. Aim up and tap Flip (B) for a frontflip, or center for a backflip.</p><p><b>Style · K</b> Aim and hold. Layer a flip or whip over your pose. Center gives Superman.</p><div class="book">'+mxNames.map((n,i)=>'<div><b>'+['↑','↗','→','↘','↓','↙','←','↖'][i]+'</b><span>'+n+'</span></div>').join('')+'</div>',[[['Back',()=>phase==='home'?menu():pause(),true]]])
}
function mxStart(){
 clearInput();clearChain();mx=mxRun();speed=mx.v;active=true;air=fall=grinding=manual=flip=grab=false
 phase='play';screenMode();$('modal').hidden=$('home').hidden=true;$('hud').hidden=false
 $('reset').ariaLabel='Restart run';$('meter').hidden=true;last=now();acc=0
 startMotor()
}
function startMotor(){
 if(ac&&!engine){
  engine=ac.createOscillator();engine.type='triangle';engineLevel=ac.createGain();engineLevel.gain.value=0
  engine.connect(engineLevel);engineLevel.connect(ac.destination);engine.start()
 }
}
function mxTick(dt){
 timer-=dt;if(arcade)remaining-=dt
 let h=clamp(sx+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),-1,1)
 let v=clamp(sy+(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0),-1,1)
 let was=mx.air
 mx.step(dt,h,v,pressed.pop,pressed.grind,arcade,(chain,bad)=>{
  feel?.impact(mx.impact,bad)
  if(bad){bails++;msg('Bail',1);hit(61);return}
  for(let e of chain)add(...e)
  bank();hit(92,.18)
 })
 if(!was&&mx.air){
  for(let k of ['grab','flip','invert'])if(pressed[k])mx.action(k,actionDir())
  mx.held=!!pressed.grab
 }
 air=!!mx.air;speed=mx.v;fall=mx.fall
 if(arcade&&remaining<=0&&!air)end()
}
function mxHUD(){
 const u=mx.d%160,near=u>=32&&u<44,sec=Math.max(0,Math.ceil(remaining))
 function put(id,t){if($(id).textContent!==t)$(id).textContent=t}
 put('score',fmt(points));put('clock',!arcade?'PRACTICE':sec?Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'):'OVERTIME')
 put('boost',Math.round(mx.v*2.237)+' MPH · '+fmt(mx.d)+' m')
 put('chain',air?Math.floor(mx.gap)+' m':'');put('degrees','')
 put('label',air?[...mx.chain.map(e=>e[0]),mx.flip?(mx.sign>0?'Backflip':'Frontflip'):'',mx.swing?'Whip':'',mx.pose?mxNames[mx.style]:''].filter(Boolean).slice(-3).join(' + '):timer>0?notice:'')
 put('hint',air?(mx.jumps<3?'Whip · Flip · Style':''):near?(mx.buffer?'Loaded':pressed.pop?'Release Gas':'Gas now'):u<32?'Hold Gas · '+mxSection(mx.d)[0]+(mxSection(mx.d)[1]<0?' · Drop':' · Jump'):'')
 $('hint').classList.toggle('prompt',near)
 $('pop').classList.toggle('target',near);$('pop').classList.toggle('armed',!!mx.buffer)
}
if(typeof module!=='undefined')module.exports={mxRun,mxGround,mxLine,mxSection,motoParts,buildMoto}
