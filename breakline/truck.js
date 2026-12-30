// Wildfire 77. Coordinates are local to the chassis, nose toward -Z.
let wildfire
function buildTruck(){
 const root=group(scene),pivot=group(root,0,.84,0),frame=group(pivot,0,-.84,0),shell=group(frame)
 const tire=0x18191e,rubber=0x282930,metal=0x566170,silver=0xc1ced2,red=0xb52013,paint=0xe63812,gold=0xffac14,glass=0x102336
 const hot=mat(0xffedbb,true),tail=mat(0xff2709,true)
 const can=new T.CylinderGeometry(1,1,1,24)
 function tube(p,x,y,z,r,l,c,axle=false){
  let o=mesh(can,c,x,y,z,p);o.scale.set(r,l,r);if(axle)o.rotation.z=pi/2;return o
 }
 const panel=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,shell)
 // Painted doors, hand drawn flame tongues and racing numbers.
 function art(side){
  return mat(tex(1024,256,(g,w,h)=>{
   if(side<0){g.translate(w,0);g.scale(-1,1)}
   const gradient=g.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'#ff6017');gradient.addColorStop(1,'#981009')
   g.fillStyle=gradient;g.fillRect(0,0,w,h)
   for(const [color,dy] of [['#45101b',0],['#ff9c08',14],['#fff080',36]]){
    g.save();g.translate(0,dy);g.fillStyle=color;g.beginPath();g.moveTo(0,55)
    g.bezierCurveTo(125,142,204,-18,401,21);g.bezierCurveTo(288,12,271,126,173,121)
    g.bezierCurveTo(253,177,339,47,490,101);g.bezierCurveTo(358,92,311,222,218,186)
    g.bezierCurveTo(337,252,654,136,939,76);g.lineTo(615,208);g.lineTo(1024,177);g.lineTo(1024,256);g.lineTo(0,256);g.fill();g.restore()
   }
   if(side<0){g.translate(w,0);g.scale(-1,1)}
   g.font='italic 1000 212px Arial';g.textAlign='center';g.strokeStyle='#14141b';g.lineWidth=25
   g.strokeText('77',512,208);g.fillStyle='#fff9e8';g.fillText('77',512,208)
  }))
 }
 panel(0,.68,0,1.05,.21,2.58,tire)
 panel(0,.97,0,1.51,.49,2.93,paint)
 panel(0,1.21,-.94,1.53,.12,1.06,red)
 panel(0,1.25,-1,.8,.11,.81,rubber)
 panel(0,1.34,-.98,.55,.14,.49,metal)
 panel(0,1.35,-1.231,.45,.075,.02,tire)
 panel(0,1.44,-.03,1.31,.48,1.14,glass)
 panel(0,1.69,-.03,1.44,.095,1.26,paint)
 const roof=mat(tex(512,384,g=>{
  g.fillStyle='#e63812';g.fillRect(0,0,512,384)
  g.textAlign='center';g.font='italic 1000 338px Arial';g.strokeStyle='#311519';g.lineWidth=36
  g.strokeText('77',245,307);g.fillStyle='#ffedbb';g.fillText('77',245,307)
 }))
 mesh(new T.PlaneGeometry(1.36,1.02),roof,0,1.739,0,shell).rotation.x=-pi/2
 panel(0,1.27,.98,1.37,.12,.8,tire)
 panel(0,1.01,-1.477,.96,.35,.08,tire)
 for(let i=0;i<4;i++)panel(0,.9+i*.075,-1.527,.89,.023,.027,silver)
 for(let s of [-1,1]){
  panel(s*.675,1.46,.51,.11,.46,.12,red)
  panel(s*.663,1.46,-.556,.085,.5,.1,paint)
  panel(s*.734,1.25,.994,.09,.124,.946,paint)
  panel(s*.594,1.06,-1.5,.285,.142,.08,hot)
  panel(s*.588,1.04,1.476,.232,.16,.05,tail)
  panel(0,.783,s*1.51,1.6,.133,.15,metal)
  const o=mesh(new T.PlaneGeometry(2.93,.485),art(s),s*.76,.97,0,shell);o.rotation.y=s*pi/2
  beam([s*.56,1.63,.55],[s*.57,1.18,1.42],.066,tire,shell)
  beam([s*.55,1.62,.58],[-s*.55,1.23,.58],.055,metal,shell)
  for(let z of [-1,1]){
   panel(.79*s,1.196,z,.29,.122,1.02,paint)
   beam([s*.7,.46,z],[s*.39,.89,z*.4],.083,metal,frame)
   beam([s*.65,.48,z],[s*.54,1.12,z*.77],.097,gold,frame)
  }
 }
 panel(0,1.764,-.517,1.2,.13,.16,tire)
 for(let i=-4;i<=4;i++)panel(i*.127,1.768,-.604,.091,.079,.02,hot)
 const badge=mat(tex(512,144,g=>{
  g.fillStyle='#261925';g.fillRect(0,0,512,144);g.font='italic 1000 99px Arial';g.fillStyle='#ffbc27';g.textAlign='center';g.fillText('WILDFIRE',256,108,478)
 }))
 mesh(new T.PlaneGeometry(1.02,.299),badge,0,1.019,1.474,shell)
 const wheels=[],jets=[]
 for(let z of [-1,1]){
  tube(frame,0,.466,z,.102,1.98,metal,true)
  for(let s of [-1,1]){
   const hub=group(frame,s*.936,.486,z),wheel=group(hub)
   tube(wheel,0,0,0,.454,.502,tire,true)
   for(let side of [-1,1]){
    let ring=mesh(new T.TorusGeometry(.348,.108,9,28),tire,side*.181,0,0,wheel);ring.rotation.y=pi/2
   }
   tube(wheel,s*.246,0,0,.253,.094,gold,true)
   tube(wheel,s*.291,0,0,.202,.038,rubber,true)
   tube(wheel,s*.321,0,0,.092,.082,metal,true)
   for(let i=0;i<6;i++){
    let a=i*pi/3;box(s*.315,.137*sin(a),.137*cos(a),.023,.039,.119,silver,wheel).rotation.x=-a
   }
   wheels.push({hub,wheel,z,s})
  }
 }
 const tread=new T.InstancedMesh(geo,mat(rubber),4*32),dummy=new T.Object3D()
 frame.add(tread);tread.frustumCulled=false
 const blocks=[]
 for(let i=0;i<16;i++)for(let s of [-1,1]){
  let a=i*pi/8
  dummy.position.set(s*.127,.46*cos(a),.46*sin(a));dummy.rotation.set(a,s*.43,0)
  dummy.scale.set(.277,.062,.09);dummy.updateMatrix();blocks.push(dummy.matrix.clone())
 }
 const flameGeo=new T.ConeGeometry(1,1,9)
 for(let s of [-1,1]){
  const nozzle=group(shell,s*.59,1.36,1.29)
  tube(nozzle,0,0,0,.094,.38,metal).rotation.x=pi/2
  tube(nozzle,0,0,.193,.079,.016,tire).rotation.x=pi/2
  const jet=group(nozzle,0,0,.197)
  for(let [r,l,c] of [[.099,1.48,0xff3900],[.079,.89,0xffac00],[.058,.59,0xfffee0]]){
   const tongue=mesh(flameGeo,mat(c,true),0,0,l*.5,jet);tongue.rotation.x=pi/2;tongue.scale.set(r,l,r)
   tongue.position.y=r*-.65
  }
  jets.push(jet)
 }
 // Pool soft particles in world space so smoke stays behind through a spin.
 const haze=tex(64,64,g=>{
  let f=g.createRadialGradient(32,32,0,32,32,32);f.addColorStop(0,'#fff');f.addColorStop(.55,'#ffffff98');f.addColorStop(1,'#ffffff00');g.fillStyle=f;g.fillRect(0,0,64,64)
 })
 const trail=group(scene),puffs=Array.from({length:64},()=>{
  const o=new T.Sprite(new T.SpriteMaterial({map:haze,transparent:true,depthWrite:false}))
  trail.add(o);o.visible=false;return o
 })
 const footprint=truckFootprint(),surface=new V()
 let cursor=0,clock=0,landing=false,post=null
 function clear(){for(const p of puffs)p.visible=false;clock=0;landing=false;footprint.patch.visible=false;post?.reset()}
 function drive({floor=null,rail=false,grounded=false,speedNow=0,vx=0,vz=0,dt=0,t,travel=0,lean=0,steer=0,load=0,shock=0,style=0,hold=0,type=0,phase=0,slide=0,pitch=0,bank=0,burn=0,fall=0}){
  const fx=hold>.04?style:-1,u=phase*2*pi-Math.sin(phase*2*pi),arc=sin(phase*pi)
  const rolls=type===1?1:type===-1?-1:type===5?1:type===6?-1:0
  const flip=type===2?-1:type===3?1:type===4?2:0
  pivot.rotation.set(flip*u+pitch+(fx===3?.6:fx===2?-.55:0)*hold,slide+(type===0||type===5||type===6?u:0),rolls*u+bank+fall*1.3+(fx===4?-.65:fx===5?.65:0)*hold,'YXZ')
  pivot.position.y=.84+.51*arc+.46*Math.abs(sin(pivot.rotation.x))+.42*Math.abs(sin(pivot.rotation.z))
  shell.position.y=-.132*load-.085*shock+.014*sin(travel*3)
  shell.rotation.z=.074*lean
  frame.updateWorldMatrix(true,false)
  for(let [j,{hub,wheel,z}] of wheels.entries()){
   hub.rotation.y=z<0?steer:0;wheel.rotation.x=-travel/.486
   hub.updateMatrix();wheel.updateMatrix();dummy.matrix.multiplyMatrices(hub.matrix,wheel.matrix)
   for(let i=0;i<32;i++)tread.setMatrixAt(j*32+i,dummy.matrixWorld.multiplyMatrices(dummy.matrix,blocks[i]))
  }
  tread.instanceMatrix.needsUpdate=true
  const power=Math.max(burn,fx===0||fx===7?hold:0,arc*.65)
  jets.forEach((jet,i)=>{
   jet.visible=power>.06;jet.scale.set(1+power,1+power,power*(.84+.18*sin(51*t+3*i)))
   jet.rotation.set(-.21+.095*sin(32*t+i),i?.65:-.65,0)
  })
  if(dt>0&&floor)footprint.update(frame,wheels,floor,sun.position)
  for(const o of puffs)if(o.visible){
   const d=o.userData;d.age+=dt;const f=d.age/d.life
   if(f>=1){o.visible=false;continue}
   const steps=Math.max(1,Math.ceil(dt/.0167)),step=dt/steps
   for(let i=0;i<steps;i++){
    const spark=d.spark
    d.v.multiplyScalar(Math.exp(-step*(spark?.52:1.75)))
    d.v.y+=step*(spark?-13.2:d.neon?2.45:.88)
    if(!spark){
     d.v.x+=step*(1.18+.75*sin(t*4+cursor*.07+o.id))
     d.v.z+=step*.83*cos(t*3+o.id)
    }
    o.position.addScaledVector(d.v,step)
    if(floor){
     const p=o.position,h=floor(p.x,p.z)+.036
     if(p.y<h){
      p.y=h
      const nx=(floor(p.x-.06,p.z)-floor(p.x+.06,p.z))/.12,nz=(floor(p.x,p.z-.06)-floor(p.x,p.z+.06))/.12
      surface.set(nx,1,nz).normalize()
      d.v.addScaledVector(surface,-Math.min(0,d.v.dot(surface))*(spark?1.43:1.04)).multiplyScalar(spark?.8:.9)
     }
    }
   }
   o.material.rotation+=d.spin*dt
   o.material.opacity=(1-f)**1.32*(d.spark?1:d.neon?.76:.64)
   const size=d.size*(d.spark?1-.68*f:.18+f)
   o.scale.set(size,d.spark?size*1.72:size,1)
  }
  if(!dt)return
  const skid=grounded&&speedNow>5&&(Math.abs(lean)>.28||shock>.12)
  const dust=fx===1||fx===6,hot=power>.26||fx===7||rail
  const impact=shock>.16&&!landing&&grounded
  landing=shock>.12
  function emit(spark,groundedDust=false){
   const o=puffs[cursor++%puffs.length],s=cursor%2?1:-1,r=Math.random
   const neon=fx===6&&!groundedDust
   o.visible=true
   if(groundedDust){
    wheels[(cursor%4)].hub.getWorldPosition(o.position)
    o.position.y=floor?floor(o.position.x,o.position.z)+.06:o.position.y-.42
   }else if(rail&&spark)root.localToWorld(o.position.set(s*.17,.11,.83))
   else if(spark)jets[cursor%2].localToWorld(o.position.set(0,0,.6))
   else frame.localToWorld(o.position.set(s*.74,.55,1.32))
   o.material.blending=spark?T.AdditiveBlending:T.NormalBlending
   o.material.color.set(spark?(s>0?0xff660a:0xffdf78):neon?(s>0?0x29edff:0xc064ff):groundedDust?0xc1a88c:s>0?0xffcd63:0xca813b)
   o.material.rotation=r()*pi;o.material.opacity=spark?1:.51
   const v=new V(s*(.84+r()*(spark?3.8:2)),0,(spark?3:1)+r()*3).applyQuaternion(root.quaternion)
   v.y+=(spark?1.4:0)+r()*(spark?3:1.56)
   v.x+=vx*.29;v.z+=vz*.29
   const size=spark?.12+r()*.12:groundedDust?.78+r()*.74:2.6
   o.scale.setScalar(spark?size:size*.18)
   o.userData={age:0,life:spark?.42+r()*.36:groundedDust?.66:1.28,size,v,spark,neon,spin:r()*3-1.5}
  }
  if(impact)for(let i=0;i<10;i++)emit(false,true)
  if(dust||skid||hot){
   clock+=dt
   const interval=hot?.022:dust?.035:.072
   while(clock>=interval){
    clock-=interval
    if(hot)emit(true)
    if(dust||skid)emit(false,!dust)
   }
  }else clock=0
 }
 function render(dt){
  if(!renderer.capabilities.isWebGL2){renderer.render(scene,camera);return}
  post??=truckPost()
  post.draw(dt,root)
 }
 return {mesh:root,drive,clear,render,footprint,resetHistory(){post?.reset()},release(){clear();post?.dispose()}}

}

// Project a soft footprint onto the same surface samples used by the suspension.
function truckFootprint(){
 const n=20,geo=new T.PlaneGeometry(1,1,n,n),pos=geo.attributes.position
 const uniforms={gap:{value:0},lightOffset:{value:new T.Vector2()},feet:{value:[0,1,2,3].map(()=>new V())}}
 const ink=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
  vertexShader:`varying vec2 pad;
   void main(){pad=(uv-.5)*7.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 pad;uniform float gap;uniform vec2 lightOffset;uniform vec3 feet[4];
   void main(){
    vec2 d=abs(pad-lightOffset)-vec2(.85,1.18);
    float softness=.52+.22*gap;
    float body=1.-smoothstep(-.24,softness,length(max(d,0.))+min(max(d.x,d.y),0.));
    float shade=.42*body/(1.+.72*gap);
    for(int i=0;i<4;i++){
     vec2 f=(pad-feet[i].xy)/vec2(.35,.46);
     shade+=.56*exp(-dot(f,f)-4.*feet[i].z);
    }
    gl_FragColor=vec4(.008,.004,.012,min(.84,shade)*(1.-smoothstep(2.88,3.48,max(abs(pad.x),abs(pad.y)))));
   }`})
 const patch=new T.Mesh(geo,ink);scene.add(patch);patch.frustumCulled=false;patch.visible=false;patch.renderOrder=-2
 const center=new V(),forward=new V(),foot=new V()
 function update(frame,wheels,floor,light){
  frame.updateWorldMatrix(true,false)
  center.setFromMatrixPosition(frame.matrixWorld);forward.set(0,0,1).transformDirection(frame.matrixWorld)
  let a=Math.atan2(forward.x,forward.z),c=cos(a),s=sin(a)
  let x=center.x,z=center.z,h=floor(x,z),gap=Math.max(0,center.y-h)
  patch.visible=gap<9
  if(!patch.visible)return
  uniforms.gap.value=gap
  let k=-Math.min(.95,.31+.26*gap)/Math.max(1,Math.hypot(light.x,light.z))
  uniforms.lightOffset.value.set(k*(light.x*c-light.z*s),k*(light.x*s+light.z*c))
  wheels.forEach(({hub},j)=>{
   hub.getWorldPosition(foot)
   const dx=foot.x-x,dz=foot.z-z
   uniforms.feet.value[j].set(dx*c-dz*s,dx*s+dz*c,Math.max(0,foot.y-.49-floor(foot.x,foot.z)))
  })
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   const dx=(i/n-.5)*7,dz=(.5-j/n)*7,X=x+c*dx+s*dz,Z=z-s*dx+c*dz
   pos.setXYZ(j*(n+1)+i,X,floor(X,Z)+.019,Z)
  }
  pos.needsUpdate=true
 }
 return {patch,update}
}

// One post pass, only in Truck. Reproject the depth buffer to the previous
// camera so blur follows the actual movement of the ground and scenery.
function truckPost(occlusion=true,city=false){
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
 const screen=new T.Scene(),quadCamera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const u={rgb:{value:target.texture},depthMap:{value:target.depthTexture},invP:{value:new T.Matrix4()},lastView:{value:new T.Matrix4()},size:{value:new T.Vector2()},exposureTime:{value:0},bodyCenter:{value:new V()}}
 const previous=new T.Matrix4(),resolution=new T.Vector2()
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let ready=false
 const material=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 coord;
 void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 coord;
 uniform sampler2D rgb,depthMap;
 uniform mat4 invP,lastView;
 uniform vec2 size;
 uniform vec3 bodyCenter;
 uniform float exposureTime;
 vec3 viewAt(vec2 st){
  vec4 p=invP*vec4(st*2.-1.,texture2D(depthMap,st).r*2.-1.,1.);
  return p.xyz/p.w;
 }
 void main(){
  vec3 p=viewAt(coord);
  vec3 color=texture2D(rgb,coord).rgb;
  if(${occlusion?"true":"false"} && p.z> -32.){
   vec3 normal=normalize(cross(dFdx(p),dFdy(p)));
   vec2 dir=vec2(.809,.588);
   float ao=0.;
   float radius=clamp(.42*size.y/(-p.z),3.,44.);
   for(int i=0;i<10;i++){
    dir=mat2(-.737,.676,-.676,-.737)*dir;
    float t=(float(i)+1.)*.1;
    vec3 d=viewAt(coord+dir*(1.35+radius*t*t)/size)-p;
    float len=max(.0001,length(d));
    ao+=max(0.,(dot(d,normal)-.012)/len-.06)*(1.-smoothstep(.08,.78,len));
   }
   color*=1.-min(.48,.19*ao)*(1.-smoothstep(18.,32.,-p.z));
  }
  if(exposureTime>0.){
   vec4 old=lastView*vec4(p,1.);
   vec2 delta=(coord-(old.xy/max(.01,old.w)*.5+.5))*exposureTime;
   delta*=smoothstep(1.85,2.55,distance(p,bodyCenter));
   delta*=min(1.,.019/max(.00001,length(delta)));
   if(length(delta*size)>1.){
    vec3 sum=color*2.;float weight=2.;
    for(int i=1;i<=5;i++){
     vec2 uv2=coord-delta*(float(i)*.2);
     float diff=abs(viewAt(uv2).z-p.z);
     float w=(1.-float(i)*.12)*(1.-smoothstep(.3,1.6,diff));
     sum+=texture2D(rgb,uv2).rgb*w;weight+=w;
    }
    color=sum/weight;
   }
  }
  ${city?"color=pow(max(vec3(0.),color),vec3(1.03))*vec3(1.04,1.,.97)+vec3(.003,.004,.008);":""}
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`})
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 function draw(dt,object,world=scene,velocity=Math.min(1,Math.abs(speed)/12),offset=null){
  renderer.getDrawingBufferSize(resolution)
  const scale=Math.min(1,Math.sqrt(1380000/(resolution.x*resolution.y)))
  const w=Math.max(1,Math.floor(resolution.x*scale)),h=Math.max(1,Math.floor(resolution.y*scale))
  if(w!==target.width||h!==target.height){target.setSize(w,h);ready=false}
  renderer.setRenderTarget(target)
  try{renderer.render(world,camera)}finally{renderer.setRenderTarget(null)}
  u.size.value.set(w,h);u.invP.value.copy(camera.projectionMatrixInverse)
  u.lastView.value.copy(camera.matrixWorld)
  if(offset){let m=u.lastView.value.elements;m[12]+=offset.x;m[13]+=offset.y;m[14]+=offset.z}
  u.lastView.value.premultiply(previous)
  u.bodyCenter.value.set(0,.84,0).applyMatrix4(object.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
  u.exposureTime.value=ready&&dt>0&&dt<.085&&!reduce.matches?Math.min(1,.013/dt)*velocity:0
  previous.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);ready=true
  renderer.render(screen,quadCamera)
 }
 return {draw,reset(){ready=false},dispose(){target.dispose();ready=false}}
}
