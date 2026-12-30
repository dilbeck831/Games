// BMX coordinates in metres, local forward -Z. Motion is solved in rider space.
function buildBMX({moto=false,T,root,deck,hips,spine,chest,neck,head,arms,joint,rod,block,oval,vertex,I,P,v,rot,solve,steel,ink,cream}){
 const paint=0x15bccc,accent=0xfe5f25,black=0x141922,rubber=0x22232a,alloy=0xc5d4d8
 const {PI,sin,cos}=Math,tau=2*PI
 const frame=joint('Whip',deck,0,.64,-.373),fork=joint('Headset',deck,0,.64,-.373)
 const crank=joint('Crank',frame,0,-.31,.50)
 const pedals=[],wheels=[],grips=[]
 function tube(b,c,a,d,r,n=10){
  let local=p=>v(...p).sub(b.rest).toArray()
  rod(b,c,local(a),local(d),r,n)
 }
 function loop(b,x,r,t,c,N=48,K=8){
  let base=P.length/3
  for(let i=0;i<N;i++)for(let j=0;j<K;j++){
   let a=i*tau/N,q=j*tau/K,d=r+t*cos(q),h=base+i*K+j,k=base+(i+1)%N*K+j
   vertex(b,x+t*sin(q),cos(a)*d,sin(a)*d,c)
   let step=j===K-1?1-K:1
   I.push(h,k,h+step,k,k+step,h+step)
  }
 }
 // Skate cap is replaced with a vented shell and chin straps.
 oval(head,ink,-.013,.148,0,.146,.1,.133,28)
 oval(head,0x183543,-.016,.157,0,.144,.098,.132,28)
 for(let s of [-1,1]){
  for(let k=0;k<3;k++)oval(head,black,.07-k*.065,.195,s*(k===1?.12:.103),.022,.009,.007,10)
  rod(head,black,[-.09,.13,.093*s],[.013,-.034,.071*s],.008)
  rod(head,black,[.055,.12,.112*s],[.013,-.034,.071*s],.007)
  rod(head,accent,[-.06,.129,.131*s],[.04,.129,.131*s],.005)
 }
 if(moto){
  motoParts({frame,fork,crank,head,arms,grips,wheels,pedals,rod,tube,oval,block,loop,joint,v})
 }else{
 const bb=[0,.33,.127],top=[0,.58,.198],stem=[0,.706,-.353]
 tube(frame,paint,bb,[0,.568,-.395],.026,16)
 tube(frame,paint,top,stem,.021,14)
 tube(frame,paint,bb,top,.019)
 tube(frame,paint,[0,.55,-.4],stem,.032,14)
 tube(frame,black,top,[0,.692,.226],.014)
 oval(frame,ink,0,.06,.58,.079,.035,.135,18)
 oval(frame,0x40434a,0,.077,.58,.074,.022,.128)
 tube(frame,cream,[0,.601,.104],[0,.617,.032],.022)
 tube(frame,accent,[0,.619,.025],[0,.626,-.004],.022)
 rod(crank,black,[-.086,0,0],[.086,0,0],.031)
 loop(crank,.062,.052,.009,steel,32)
 for(let j=0;j<5;j++)rod(crank,ink,[.062,0,0],[.062,.05*cos(j*tau/5),.05*sin(j*tau/5)],.007)
 for(let s of [-1,1]){
  let dropout=[s*.055,.255,.493]
  tube(frame,paint,dropout,bb,.012)
  tube(frame,paint,dropout,top,.012)
  tube(fork,black,[s*.051,.255,-.493],[s*.035,.56,-.396],.016)
  tube(fork,black,[s*.035,.56,-.396],[0,.561,-.393],.019)
  tube(fork,black,[s*.075,.753,-.403],[s*.202,.965,-.37],.013)
  tube(fork,black,[s*.202,.965,-.37],[s*.357,.967,-.333],.012)
  tube(fork,rubber,[s*.241,.966,-.36],[s*.352,.967,-.334],.019)
  tube(fork,accent,[s*.238,.966,-.36],[s*.248,.966,-.359],.021)
  grips.push(v(s*.298,.966,-.346).sub(fork.rest))
  rod(crank,black,[s*.08,0,0],[s*.09,0,s*.164],.014)
  let pedal=joint('Pedal'+s,crank,s*.129,0,s*.164)
  block(pedal,black,0,0,0,.1,.026,.097)
  block(pedal,accent,s*.049,0,0,.004,.014,.068)
  pedals.push(pedal)
  tube(frame,steel,[.061,.33+s*.056,.127],[.061,.255+s*.019,.493],.004)
 }
 tube(fork,black,stem,[0,.751,-.403],.024)
 tube(fork,black,[-.079,.753,-.403],[.079,.753,-.403],.015)
 tube(fork,black,[-.163,.9,-.38],[.163,.9,-.38],.009)
 for(let front of [true,false]){
  let b=front?fork:frame,hub=joint(front?'Front':'Rear',b,0,-.385,(front?-.493:.493)+.373)
  wheels.push(hub)
  loop(hub,0,.226,.029,rubber,60,12)
  loop(hub,0,.196,.012,black)
  loop(hub,0,.184,.0035,alloy)
  rod(hub,steel,[-.064,0,0],[.064,0,0],.022)
  for(let s of [-1,1]){
   rod(hub,black,[s*.059,0,0],[s*.167,0,0],.02,12)
   rod(hub,steel,[s*.158,0,0],[s*.165,0,0],.021)
   loop(hub,s*.026,.216,.003,0x966f4c)
   block(hub,cream,s*.029,.222,0,.002,.009,.05)
  }
  for(let i=0;i<32;i++){
   let a=i*tau/32,s=i%2?1:-1
   rod(hub,0x89999d,[s*.032,.018*cos(a+.56*s),.018*sin(a+.56*s)],[0,.187*cos(a),.187*sin(a)],.0016,4)
  }
 }
 }
 // Transform a component point through its parent chain without a world-matrix pass.
 function point(b,p=v()){
  for(;b!==root;b=b.parent)p.applyQuaternion(b.quaternion).add(b.position)
  return p
 }
 const forward=rot(0,PI/2,0)
 const steerAxis=v(0,.961,.276).normalize()
 function ride({c=.2,lean=0,steer=0,travel=0,pedal=0,pitch=0,roll=0,lift=0,style=0,hold=0,phase=0,type=0,fall=0,hop=0,pop=0,impact=0,balance=0,rail=0,air=0}={}){
  let r=phase*tau-Math.sin(phase*tau),open=sin(phase*PI),out=open*open
  let whipBar=type===6?Math.min(1,Math.max(0,(phase-.56)/.44)):0
  let bars=type===0?r:type===-1?-r:type===4?2*r:type===6?whipBar*tau-sin(whipBar*tau):0
  let whip=type===2?r:type===3?2*r:type===5?-r:type===6?tau*Math.min(1,phase/.62)-sin(tau*Math.min(1,phase/.62)):0
  let pose=n=>style===n?hold:0
  let tabletop=pose(4),extension=pose(1),noHands=pose(0),can=pose(5),seat=pose(6),cross=pose(7)
  deck.rotation.set(pitch,rail,roll+tabletop*1.17-fall*1.25,'YXZ')
  let pivot=v(0,.38+.38*tabletop,.02)
  deck.position.copy(pivot).sub(pivot.clone().applyQuaternion(deck.quaternion))
  deck.position.y+=lift+.09*air+.12*tabletop
  frame.rotation.set(0,whip,0)
  fork.quaternion.setFromAxisAngle(steerAxis,steer+bars+cross*(moto?.71:2.78))
  crank.rotation.x=-pedal-(type===1?r:0)
  for(let i=0;i<2;i++){
   wheels[i].rotation.x=-travel/(moto?.349:.255)
   if(moto)wheels[i].position.y=-.291+.075*impact
   pedals[i].rotation.x=-crank.rotation.x
  }
  let free=whip||type===1?open:0
  hips.position.set(lean*.073+.024*sin(pedal)* (1-air)-.23*tabletop,1.079-.19*c+.035*pop-.039*impact+.018*cos(pedal*2)*(1-air)+.075*free+.10*extension-.39*fall+.1*hop,.126+.066*c+.11*pop+.34*extension+.14*balance-.12*seat)
  if(moto){
   hips.position.y+=.146-.065*impact
   hips.position.z-=.077
   deck.position.y-=.075*impact
  }
  let bodyPitch=.44+.4*c+.47*extension-.25*noHands+.2*impact+.35*fall
  hips.quaternion.copy(rot(-bodyPitch*.33,0,-lean*.085-fall*.7)).multiply(forward)
  spine.rotation.set(lean*.11,.13*lean,-bodyPitch*.37)
  chest.rotation.set(-.13*lean,-.2*lean+.18*seat+.18*can,-bodyPitch*.30)
  neck.rotation.set(0,0,bodyPitch*.33)
  head.rotation.set(0,-lean*.26,bodyPitch*.53-.065)
  let cq=hips.quaternion.clone().multiply(spine.quaternion).multiply(chest.quaternion)
  for(let [i,{s,thigh,shin,foot,upper,lower,hand}] of arms.entries()){
   let target=point(pedals[i],v(0,.089,.046))
   if(free)target.lerp(v(.34*s,.61,.16+s*.14),Math.min(1,free*2.4))
   target.lerp(v(s*.178,1.14,1.22),extension)
   if(s===1){
    target.lerp(v(.71,.61,.42),pose(3))
    target.lerp(v(-.54,.58,.02),can)
    target.y+=.36*sin(can*PI)
   }
   target.lerp(v(s*.31,.085,.16+s*.18),fall);target.y+=hop*.16
   let fq=deck.quaternion.clone().multiply(forward)
   fq.slerp(forward,Math.max(free,extension,fall))
   solve(thigh,shin,foot,point(thigh),target,v(s*(.26+.31*c+.55*free),.3,-1),hips.quaternion,fq)
   let palm=point(fork,grips[i].clone())
   if(bars)palm.lerp(v(s*.36,1.15,-.31),Math.min(1,(type===6?sin(whipBar*PI):open)*2.65))
   palm.lerp(v(.82*s,1.45,0),noHands)
   if(s===-1)palm.lerp(v(-.7,1.81,-.14),pose(2))
   if(s===1)palm.lerp(point(frame,v(.06,moto?.232:.09,.58)),seat)
   palm.lerp(v(.4*s,.45,-.28),fall)
   let wrist=palm.add(v(0,.058,.047))
   solve(upper,lower,hand,point(upper),wrist,v(.91*s,-.16,.75),cq,rot(.68,0,0))
   for(let finger of hand.children)finger.rotation.x=.55*Math.max(noHands,pose(2)*(s<0),fall)
  }
 }
 return {ride,point,grips,frame,fork,crank,wheels,pedals}
}
if(typeof module!=='undefined')module.exports=buildBMX
