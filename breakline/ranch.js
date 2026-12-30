// Suncrest Ranch reuses the same collision samples as Bay 04.
let ranchRoot,cowgirl,previousPark
function ranchMode(on){
 if(on){
  previousPark=outdoor;setPark(false);warehouse.visible=false
  if(!ranchRoot){ranchRoot=group(scene);buildHall(ranchRoot,true);cowgirl=buildCowgirl()}
  ranchRoot.visible=true
  scene.background=new T.Color(0x83c8ed);scene.fog=new T.FogExp2(0xffebc9,.0095)
  sun.position.set(-9,14,6);sun.intensity=2.04;fillLight.intensity=1.83
  fillLight.color.set(0xe3f4ff);fillLight.groundColor.set(0xf6c894)
 }else if(ranchRoot?.visible){ranchRoot.visible=false;setPark(previousPark)}
}
function ranchMat(){
 return mat(tex(512,512,(g,w,h)=>{
  g.fillStyle='#d8a676';g.fillRect(0,0,w,h)
  for(let i=0;i<4000;i++){g.fillStyle=i%2?'#63390d16':'#ffe6b529';g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*6,1+Math.random()*2)}
  noise(g,w,h,26)
 },9,19))
}
function farmScenery(W,outline){
 const cream=0xffefce,red=0xb63424,iron=0x35464b,brown=0x78422a
 function barn(x,z,a){
  const p=group(W,x,4.59,z);p.rotation.y=a
  box(0,4,0,17,8,15,red,p)
  for(let i=-8;i<=8;i++)box(i,4,7.51,.11,8,.12,0x952a20,p)
  for(let s of [-1,1]){
   box(s*8.35,4,7.55,.33,8,.28,cream,p)
   box(s*2,2.95,7.69,3.95,5.9,.14,0x84281f,p)
   beam([s*4,.1,7.84],[0,5.8,7.84],.2,cream,p);beam([s*4,5.8,7.84],[0,.1,7.84],.2,cream,p)
   box(s*4,3,7.77,.24,6,.21,cream,p)
   box(s*4.55,9.99,0,10.3,.4,16.5,iron,p).rotation.z=-s*.436
   beam([s*9.1,7.81,8.2],[0,12.12,8.2],.38,cream,p)
  }
  for(let j=0;j<17;j++)box(0,8+j*.235,0,17-j,.26,15,red,p)
  box(0,6,7.8,8.6,.29,.27,cream,p);box(0,7.9,7.65,17,.3,.21,cream,p)
  box(0,9.38,7.7,2,2,.21,cream,p);box(0,9.38,7.85,1.6,1.6,.2,iron,p)
  mesh(new T.CylinderGeometry(3,3,13,24),0xb1b2aa,13,6.5,0,p)
  egg(13,13,0,3.06,2.5,3.06,iron,p)
  for(let y=2;y<=13;y+=2)mesh(new T.CylinderGeometry(3.04,3.04,.1,24),iron,13,y,0,p)
 }
 barn(24,-54,0);barn(22,90,pi);barn(69,20,-pi/2);barn(-21,8,pi/2)
 for(let j=0;j<320;j+=4){
  let [x,z]=outline(j,32),[X,Z]=outline(j+4,32)
  box(x,5.43,z,.27,1.74,.27,brown,W)
  for(let y of [5.15,5.87])beam([x,y,z],[X,y,Z],.19,cream,W)
  if(j%20===0)for(let i=0;i<3;i++){
   let hay=box(x+(i-1)*.68,5.16+(i===1?1.12:0),z,1.36,1.14,1.55,0xe5ae39,W)
   for(let d of [-.39,.39])box(hay.position.x+d,hay.position.y,z,.07,1.16,1.57,0xaa702b,W)
  }
 }
 for(let i=0;i<52;i++){
  let [x,z]=outline(i*320/52,55+4*sin(i))
  egg(x,1,z,16,10+5*cos(i*7),16,i%2?0x739746:0x94b852,W)
  let h=6+sin(i)*2
  box(x,8,z,.8,9,.8,brown,W);egg(x,9+h*.5,z,3,h,3,i%3?0x476e34:0x65913b,W)
  if(i%4===0)egg(x,25+6*cos(i),z,10,1.8,6,mat(0xfff8ec,true),W)
 }
 for(let [x,z] of [[-5,-29],[53,64]]){
  for(let s of [-1,1])beam([x+s*2,4,z],[x,20,z],.34,brown,W)
  for(let i=0;i<12;i++){let a=i*pi/6;box(x+2.6*sin(a),20+2.6*cos(a),z,.74,4,.18,cream,W).rotation.z=-a}
  egg(x,20,z,.8,.8,.55,red,W)
 }
}
function buildCowgirl(){
 const root=group(scene),body=group(root),head=group(body,0,.68,0),horse=group(body,0,.19,-.35)
 const skin=0xc67b51,hair=0x46201b,denim=0x29436b,boot=0x64301e,cream=0xffedbe,black=0x231d21
 const ruby=0xaf2438,gold=0xffc344,chestnut=0xab5027,shirt=0x118d93
 const cylinder=new T.CylinderGeometry(1,1,1,12),up=new V(0,1,0)
 function rod(p,c,r,a,b){
  let o=mesh(cylinder,c,0,0,0,p),u=new V(),d=new V()
  function set(a,b){
   u.set(...a);d.set(...b).sub(u);o.position.copy(u).addScaledVector(d,.5)
   o.scale.set(r,d.length(),r);o.quaternion.setFromUnitVectors(up,d.normalize())
  }
  if(a)set(a,b)
  return set
 }
 egg(0,.03,0,.186,.164,.132,denim,body)
 egg(0,.296,0,.201,.295,.142,shirt,body)
 egg(0,.132,0,.193,.07,.145,boot,body)
 box(0,.14,-.143,.089,.068,.022,gold,body)
 for(let i=0;i<3;i++)egg(0,.25+i*.073,-.139,.013,.013,.01,cream,body)
 rod(body,skin,.089,[0,.46,0],[0,.64,0])
 egg(0,.496,0,.196,.068,.161,ruby,body)
 for(let s of [-1,1])rod(body,ruby,.041,[0,.495,.125],[s*.095,.32,.163])
 egg(0,0,0,.18,.21,.178,skin,head)
 egg(0,.043,.063,.196,.217,.17,hair,head)
 egg(0,-.027,-.17,.028,.029,.024,skin,head)
 for(let s of [-1,1]){
  egg(s*.071,.006,-.166,.022,.03,.013,black,head)
  egg(s*.071-.006,.015,-.178,.007,.008,.006,cream,head)
  egg(s*.071,.055,-.161,.038,.008,.011,hair,head)
  egg(s*.171,-.021,.004,.029,.048,.027,skin,head)
  egg(s*.132,.112,-.084,.066,.125,.107,hair,head).rotation.z=s*.49
  rod(head,ruby,.006,[0,-.09,-.165],[s*.041,-.077,-.159])
 }
 const braid=group(head,0,.02,.176)
 for(let i=0;i<9;i++)egg(.024*sin(i*3.8),-.05*i,.035+i*.009,.067-i*.003,.071,.057,hair,braid)
 egg(0,-.395,.114,.067,.033,.063,ruby,braid)
 const hat=group(body)
 let brim=new T.CylinderGeometry(1,1,.033,48,1),pos=brim.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)+.089*pos.getX(i)**4)
 brim.computeVertexNormals();mesh(brim,cream,0,0,0,hat).scale.set(.366,1,.316)
 mesh(new T.CylinderGeometry(.168,.22,.19,32),0xf5ce88,0,.09,0,hat).scale.z=1.09
 mesh(new T.CylinderGeometry(.212,.225,.052,32),boot,0,.035,0,hat).scale.z=1.09
 egg(0,.042,-.243,.039,.039,.012,gold,hat)
 for(let s of [-1,1])egg(.078*s,.175,0,.097,.049,.18,cream,hat)
 // Plush horse with a blaze, yarn mane, stitched bridle and wooden stick.
 rod(horse,0xb67836,.032,[0,-.64,.81],[0,.17,-.07])
 rod(horse,boot,.029,[-.23,0,0],[.23,0,0])
 egg(0,.127,-.05,.133,.257,.143,chestnut,horse).rotation.x=-.41
 egg(0,.337,-.188,.166,.179,.234,chestnut,horse)
 egg(0,.231,-.39,.149,.128,.153,0xf6ca92,horse)
 egg(0,.348,-.361,.053,.127,.089,cream,horse)
 for(let j=0;j<8;j++)egg(0,.49-.056*j,-.109+.081*Math.sqrt(j),.083,.079,.093,boot,horse)
 for(let s of [-1,1]){
  egg(s*.104,.505,-.148,.053,.119,.05,chestnut,horse).rotation.z=-s*.29
  egg(s*.146,.354,-.261,.031,.042,.038,black,horse)
  egg(s*.163,.369,-.284,.011,.012,.012,cream,horse)
  egg(s*.071,.252,-.519,.023,.017,.017,boot,horse)
  rod(horse,ruby,.018,[s*.15,.257,-.38],[s*.14,.435,-.114])
  rod(horse,boot,.011,[s*.15,.257,-.38],[s*.17,0,0])
  egg(s*.15,.257,-.38,.028,.028,.028,gold,horse)
 }
 const loop=group(body),rope=rod(body,0xffda76,.012)
 mesh(new T.TorusGeometry(.55,.015,7,56),0xffd568,0,0,0,loop).rotation.x=pi/2
 const limbs=[-1,1].map(s=>({s,upper:rod(body,shirt,.075),lower:rod(body,shirt,.058),hand:egg(0,0,0,.062,.067,.063,skin,body),thigh:rod(body,denim,.095),shin:rod(body,denim,.078),shaft:rod(body,boot,.083),shoe:egg(0,0,0,.089,.085,.174,boot,body),knee:egg(0,0,0,.094,.094,.094,denim,body),elbow:egg(0,0,0,.072,.072,.072,shirt,body)}))
 let sag=0,velocity=0,previous=0
 function ride({t,travel=0,pace=0,c=0,air=0,lean=0,style=0,hold=0,phase=0,type=0,fall=0,pitch=0}){
  let run=pace*(1-air),cycle=travel*1.43,bob=.091*run*sin(cycle)**2
  body.position.set(0,.914-.211*c+bob-.57*fall,0)
  body.rotation.set(-.12*c+pitch-.79*fall,0,-.14*lean-.74*fall)
  let dt=Math.min(.033,Math.max(0,t-previous));previous=t
  if(!dt)sag=velocity=0
  velocity+=dt*((-.24*run-.35*air-.48*fall+.14*sin(cycle*2)*run-sag)*130-velocity*11)
  sag+=dt*velocity
  braid.rotation.x=-.27+sag-.09*sin(t*8)
  head.rotation.z=.13*lean+.26*fall*sin(13*t)
  head.rotation.x=-.13*pitch+.04*run*sin(2*cycle)

  let wave=sin(pi*phase),off=style===0?hold:0,lasso=style===1?hold:0
  horse.rotation.set(.06*run*sin(cycle*2)+.28*air+(type===1||type===4?2*pi*phase:0),type===0||type===-1||type===3?(type===-1?-1:type===3?2:1)*2*pi*phase:0,(type===2||type===5||type===6?(type===5?-1:1)*2*pi*phase:0)+.48*wave*(type===6?1:0))
  horse.rotation.y-=.22
  hat.position.set(.44*off,.815+.214*off,-.055*off);hat.rotation.z=-.34*off
  loop.visible=lasso>.16
  const a=t*10,grip=[.455+.094*cos(a),.982,-.122+.094*sin(a)]
  loop.position.set(grip[0]+.37*cos(a),1.29,grip[2]+.37*sin(a));loop.scale.setScalar(lasso);loop.rotation.set(.13*cos(a),0,.13*sin(a))
  const tie=new V(.55,0,0).applyEuler(loop.rotation).multiplyScalar(lasso).add(loop.position)
  rope(loop.visible?grip:[0,.3,0],loop.visible?tie.toArray():[0,.31,0])
  for(let {s,upper,lower,hand,thigh,shin,shaft,shoe,knee,elbow} of limbs){
   let step=s*sin(cycle)*run,stretch=hold*(style===3||style===5||style===6?1:0)
   let foot=[s*(.139+.34*stretch),-.83+.211*c-bob+.3*air+.25*Math.max(0,step)+.22*stretch,.039-.35*step+.22*air+(style===6?.46:style===5?-.48:0)*stretch]
   let joint=[s*(.16+.16*stretch),foot[1]*.51,-.115-.19*c-.23*air-.22*step]
   thigh([s*.106,0,0],joint);knee.position.set(...joint);shin(joint,foot);shaft(foot,foot.map((n,i)=>mix(n,joint[i],.55)))
   shoe.position.set(...foot);shoe.position.z-=.06;shoe.rotation.x=-.46*Math.max(0,-step)
   let target=[s*.17,.19,-.35],amount=0,dest=target
   if(s===1&&off){let f=Math.min(1,off*3);dest=[hat.position.x+.158,hat.position.y-.035,-.065];amount=f}
   else if(s===1&&lasso){dest=grip;amount=lasso}
   else if(style>=2&&(s===1||style===4||style===7)){amount=hold;dest=[s*(style===7?.32:.64),style===2?.95:style===7?1.02:.43,style===6?.19:0]}
   else if(wave){amount=wave;dest=[s*.54,.4,.04]}
   let end=target.map((v,i)=>mix(v,dest[i],amount)),mid=[s*.312+end[0]*.32,(.46+end[1])*.5-.115,end[2]*.46+.115]
   upper([s*.138,.435,0],mid);elbow.position.set(...mid);lower(mid,end);hand.position.set(...end)
  }
 }
 return {mesh:root,ride}
}
