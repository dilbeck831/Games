// Bay 04 shares the pool integrator with Pacific Bowl. Each has a separate floor plan.
let hall=false,bowlBase=15,bowlLip=20
const bayStarts=[[24,53.4,0],[24,38,0],[24,-33,0],null,[38,37,0],[10,40,0],[38,54.4,0],[10,13,0],[3,32,0]]
const bayHips=[
 {hip:true,x:24,z:46,skew:.34,width:6,height:2.15},
 {hip:true,x:24,z:-5,skew:-.42,width:6,height:2.45},
 {hip:true,x:38,z:47,skew:-.53,width:5.7,height:1.85},
 {hip:true,x:38,z:-12,skew:.4,width:5.6,height:2.2},
 {hip:true,x:10,z:-18,skew:.32,width:5.6,height:1.65}
]
const bayRails=[
 {x:24,a:7,b:34,h1:.55,h2:.55},
 {x:10,a:23,b:32,h1:.54,h2:2.16},
 {x:10,a:-5,b:5,h1:.55,h2:2.55},
 {x:38,a:1,b:14,h1:.57,h2:.57},
 {x:16,a:9,b:19,h1:.46,h2:.46},
 {x:31,a:31,b:43,h1:.49,h2:.49}
]
const bayStairs=[{top:31,n:7,h:1.6},{top:4,n:8,h:2}]
function bayFloor(X,Z){
 let height=0
 for(let h of bayHips)if(Math.abs(h.z-Z)<5)height+=hipHeight(h,X,Z)
 let street=clamp((4.8-Math.abs(X-10))/1.9,0,1)
 if(street)for(let {top,n,h} of bayStairs){
  let d=Z-top
  if(d>=-n&&d<9)height+=street*h*(d<0?Math.ceil(n+d)/n:d<2?1:wave((d-2)/7))
 }
 let gate=clamp((5.6-Math.abs(X-38))/2,0,1)
 let d=Math.abs(Z-26)
 if(d<9)height+=gate*(d<2?-1.1*wave(d/2):1.6*(9-d)/7)
 // Two shallow rollers leave clear lateral exits beyond the ends of the street lines.
 for(let z of [-24,60])height+=.96*wave((X-24)/9)*wave((Z-z)/4.5)
 return height
}
function setupBowl(useHall){
 hall=useHall;bowlBase=hall?25:15;bowlLip=bowlBase+5
}
function bayCross(X,Z,next){
 if(Math.abs(X-38)<3.8&&((Z>28&&next<=28)||(Z<24&&next>=24)))return 'Freight gap'
 if(Math.abs(X-10)<3.4)for(let w of bayStairs)if(Z>w.top&&next<=w.top)return w.n+' stair'
 return ''
}
// Capsule with a continuous rolled edge. Arc length is measured clockwise from the east side.
const coastRails=[{x:24,a:-1,b:36,h1:.55,h2:.55},{x:15,a:13,b:22,h1:2.02,h2:.52},{x:33,a:29,b:40,h1:.5,h2:.5}]
const coastStarts=[[24,43,0],[24,38,0],[24,-17,0],null,[33,23,0],[15,6,pi],[15,36.2,0],[32,-5,pi]]
function rim(X,Z){
 let a=X-24,b=Z-clamp(Z,hall?-10:-4,hall?46:40),r=Math.hypot(a,b)
 return {r,nx:r?a/r:1,nz:r?b/r:0}
}
function wave(a){return Math.abs(a)<1?.5+.5*cos(pi*a):0}
const hips=[
 {hip:true,x:15,z:30,skew:.46,width:5.5,height:2.05},
 {hip:true,x:32,z:1,skew:-.52,width:5.4,height:1.65}
]
function hipHeight(h,X,Z){
 return h.height*wave((X-h.x+(Z-h.z)*h.skew)/h.width)*wave((Z-h.z)/5)
}
// Look along the actual approach, including oblique and reverse lines.
function nextHip(){
 let dx=sin(angle),dz=-cos(angle)
 for(let h of hall?bayHips:hips){
  if(abs(h.x-x)>10||abs(h.z-z)>10)continue
  let a=(x-h.x+(z-h.z)*h.skew)/h.width,b=(z-h.z)/5
  let u=(dx+dz*h.skew)/h.width,v=dz/5
  let d=-(a*u+b*v)/(u*u+v*v)
  if(d<-.32||d>clamp(5+speed*.32,7,9.8))continue
  if(hipHeight(h,x+dx*d,z+dz*d)>.38)return h
 }
 return null
}
let hipGrace=0
function hipLaunch(h){
 let boost=queuedWall===h
 let power=queuedWall===h?popPower:clamp(charge/.3,0,1)
 speed=Math.max(speed,7.8)
 vy=(boost?10.2+2.3*power+Math.min(1,speed*.065):6.25)+extraLift()
 hipGrace=boost?0:.28
 queuedWall=null;popPower=0
 air=true;manual=false;spin=0;bankIn=0;gap='Hip air';releaseSpin=abs(turn)>.25
 if(queuedFlip){flip=queuedFlip;queuedFlip=false}
 else if(pressed.grab)grab={t:0,type:grabKind}
 hit(295);hint('Hip air  •  Stick sideways to spin',.7)
}
function rimAvailable(){
 if(!(outdoor||hall)||fall||grinding||lock>0)return false
 if(vert)return !!vert.pool
 let p=rim(x,z),outward=p.nx*sin(angle)-p.nz*cos(angle)
 return (p.r>bowlBase-3.6&&outward>.21)||(p.r>bowlBase+2&&outward>-.18)
}
function aimAtCoping(dt){
 let p=rim(x,z),side=copingSign(p)
 let outward=p.nx*sin(angle)-p.nz*cos(angle)
 // On a near-parallel approach, close the last few metres only on a Grind request.
 if(outward<.68){
  let heading=Math.atan2(p.nx*.7-side*p.nz*.714,-p.nz*.7-side*p.nx*.714)
  angle+=angular(angle,heading)*(1-Math.exp(-dt*6))
 }
 speed=Math.max(8,speed)
}
function copingSign(p){
 let side=-sin(angle)*p.nz-cos(angle)*p.nx
 return Math.abs(side)>.075?Math.sign(side):turn<-.1?-1:1
}
function latchCoping(p,dir,fromAir=false){
 if(fromAir){
  if(arcade&&(invert||flip||grab||catchTime>0))return bail('Late coping catch')
  if(grab)letGrab()
  if(vert&&vert.popped)add('Big air',300)
  if(vert&&vert.recatch)add('Regrind',200,true)
  scoreSpin()
 }
 invert=null;stopSpin();spin=0;grab=flip=nextAir=queuedFlip=false
 let q=followRim(x,z,0,bowlLip)
 x=q.x;z=q.z;y=4.74;angle=Math.atan2(-p.nz*dir,-p.nx*dir)
 edgeGrace=popQueue=0;grinding={rim:true,dir,slideEntry:!!lipPop(),prepared:!!vert?.drop};air=manual=vert=false;vy=0;gap=''
 speed=clamp(speed,7.8,12.5);rewardLanding();balanceStart()
 grindKind=railKind;grindBuffer=linkTime=bankIn=railAssist=0
 queuedWall=repeatRail=null;grindIntent=false;hit(740,.09)
}
function alongCoping(dt){
 let dir=grinding.dir,q=followRim(x,z,dir*speed*dt,bowlLip)
 x=q.x;z=q.z;y=4.74;angle=Math.atan2(-q.nz*dir,-q.nx*dir)
}
function leaveCoping(pop=0){
 let dir=grinding.dir,p=rim(x,z)
 grinding=false;lock=.28;grindIntent=false;grindBuffer=0;bankIn=0;linkTime=0
 if(pop){
  let up=pop+1.3
  vert={pool:true,recatch:true,catchEdge:true,popped:false,old:angle,up,t:0,d:up/11,
    start:followRim(x,z,0,bowlLip),along:dir*speed,drift:0,sign:dir}
  air=true;vy=up;spin=0;releaseSpin=abs(turn)>.25;hit(300)
 }else{
  let q=followRim(x,z,0,(bowlLip-.04))
  x=q.x;z=q.z;y=poolHeight(x,z)
  angle=Math.atan2(-p.nx-dir*p.nz*.68,p.nz-dir*p.nx*.68)
  speed=Math.max(8,speed);air=false;bankIn=.21;landing=.2;revert=.21;hit(170)
 }
}

function features(X,Z){
 let stairs=clamp((4.8-Math.abs(X-15))/1.55,0,1)
 let sy=Z<6?0:Z<12?.75*(1-cos((Z-6)*pi/6)):Z<15?1.5:Z<21?.25*Math.ceil(21-Z):0
 let gate=clamp((4.6-Math.abs(X-33))/1.8,0,1)
 let channel=Z<7||Z>23?0:Z<13?(Z-7)/6*1.35:Z>17?(23-Z)/6*1.35:-.9*wave((Z-15)/2)
 let west=clamp((4.4-Math.abs(X-15))/1.9,0,1)
 let westGap=Z< -8||Z>6?0:Z< -2?(Z+8)*.18:Z>1?(6-Z)*.216:-.68*wave((Z+.5)/1.5)
 let rises=hipHeight(hips[0],X,Z)+hipHeight(hips[1],X,Z)
 let dips=-1.55*wave((X-15)/5)*wave((Z-40)/5)-1.2*wave((X-32)/5.4)*wave((Z-45)/4.6)
 return westGap*west+sy*stairs+channel*gate+rises+dips
}
function poolHeight(X,Z){
 let {r}=rim(X,Z)
 if(r<=bowlBase)return hall?bayFloor(X,Z):features(X,Z)
 return 4.6*(1-Math.sqrt(Math.max(0,1-((r-bowlBase)/5)**2)))
}
const poolFace={pool:true}
function poolApproach(){
 let p=rim(x,z)
 return p.r>bowlBase-3&&sin(angle)*p.nx-cos(angle)*p.nz>.32?poolFace:nextHip()
}
function followRim(X,Z,dist,rad){
 let p=rim(X,Z),steps=Math.max(1,Math.ceil(Math.abs(dist)/.3))
 for(let i=0;i<steps;i++){
  X-=p.nz*dist/steps;Z+=p.nx*dist/steps
  p=rim(X,Z);X+=p.nx*(rad-p.r);Z+=p.nz*(rad-p.r)
 }
 return {x:X,z:Z,...rim(X,Z)}
}
function poolLaunch(p){
 let pumped=!!queuedWall
 if(grindIntent&&!pumped&&!queuedFlip&&!pendingInvert)return latchCoping(p,copingSign(p))
 let power=queuedWall?popPower:clamp(charge/.3,0,1)
 let tangent=-sin(angle)*p.nz-cos(angle)*p.nx
 let up=(pumped?12.25+power*1.9:clamp(speed*.77,7.8,10))+extraLift()
 let along=tangent*speed*1.12,d=up/11
 let start=followRim(x,z,0,(bowlLip-.005))
 vert={entryY:y,entryR:p.r,pool:true,catchEdge:grindIntent,quickCatch:pumped&&grindIntent,popped:pumped,old:angle,up,t:0,d,start,along,drift:0,sign:Math.abs(tangent)>.06?Math.sign(tangent):1}
 grindIntent=false;grindBuffer=0;queuedWall=null;releaseSpin=abs(turn)>.25
 air=true;manual=false;spin=0;bankIn=0;vy=up;gap=''
 if(queuedFlip){flip=queuedFlip;queuedFlip=false}
 else if(pressed.grab)grab={t:0,type:grabKind}
 hit(265)
}
function poolFlight(v,dt){
 // Finish the arc along the coping without speeding up horizontal travel.
 if(v.quickCatch&&!v.drop&&!flip&&!invert&&!grab&&catchTime<=0&&v.d-v.t>.12){
  // Climb the remaining face, clear the pipe, then settle onto the tangent.
  // A late press above the lip still uses the downward catch.
  const p=rim(x,z),rise=Math.max(0,4.74-y),travel=Math.max(0,bowlLip-p.r)
  const d=Math.max(.145+Math.max(0,y-4.74)*.045,rise/13,travel/13)
  v.drop={y,r:p.r,t:v.t,age:0,d:Math.min(v.d-v.t,d),lift:v.recatch?0:clamp(.19+.04*rise-.28*Math.max(0,y-4.74),0,.36)}
 }
 if(v.drop){
  const a=v.drop
  a.age=Math.min(a.d,a.age+dt)
  v.t=mix(a.t,v.d,a.age/a.d)
 }else v.t=Math.min(v.d,v.t+dt)
 let f=v.t/v.d
 if(!v.recatch&&!v.drop&&f<.69)v.along=clamp(v.along+turn*dt*9,-14,14)
 v.drift+=v.along*dt
 let u=v.drop?v.drop.age/v.drop.d:0
 let p=followRim(v.start.x,v.start.z,v.drift,v.drop?mix(v.drop.r,v.drop.exitR??bowlLip,ease(u)):(bowlLip-.005)-.37*sin(pi*f)+((v.entryR??(bowlLip-.005))-(bowlLip-.005))*(1-ease(f/.61)))
 x=p.x;z=p.z;y=arcHeight(v,4.6,f)
 if(!v.recatch)y+=((v.catchEdge?4.74:poolHeight(p.x,p.z))-4.6)*ease((f-.76)/.24)
 let tx=clamp(v.along/speed,-.86,.86),inward=Math.sqrt(1-tx*tx)
 let end=Math.atan2(-p.nx*inward-p.nz*tx,p.nz*inward-p.nx*tx)
 let dir=abs(v.along)>.6?Math.sign(v.along):v.sign
 if(v.catchEdge)end=Math.atan2(-p.nz*dir,-p.nx*dir)
 if(v.recatch)y+=.14
 if(v.drop?.fast)y=Math.max(poolHeight(x,z),mix(v.drop.y,v.drop.finish,u*(1.45-.45*u)))
 else if(v.drop)y=mix(v.drop.y,4.74,v.drop.y<4.74?1-(1-u)**2:ease(u))+v.drop.lift*sin(pi*u)
 let delta=angular(v.old,end)
 if(delta*v.sign<0&&abs(delta)>pi*.62)delta+=v.sign*2*pi
 angle=v.old+delta*f*f*(3-2*f)
 if(v.t>=v.d){
  if(v.catchEdge)return latchCoping(p,dir,true)
  y=poolHeight(x,z);speed=Math.max(8,speed*.975)
  if(v.popped&&abs(v.drift)>4)add('Pool carve',Math.floor(abs(v.drift))*75,true)
  landed(true)
 }
}
function poolRide(dt,nx,nz,target,uz){
 let p=rim(x,z),n=rim(nx,nz)
 if(!air&&grindIntent&&queuedWall?.pool&&p.r>=bowlBase&&!bmx)return poolLaunch(p)
 if(n.r>bowlBase&&p.r>=bowlBase&&!air){
  // Integrate wheel travel along the circular cross section.
  let a=Math.asin(clamp((p.r-bowlBase)/5,0,1))+(n.r-p.r)/5
  let rr=bowlBase+5*sin(Math.min(pi/2,a))
  nx+=n.nx*(rr-n.r);nz+=n.nz*(rr-n.r);n=rim(nx,nz)
 }
 if(grindIntent&&!air&&n.r>=(bowlLip-.04)&&!queuedWall&&!pressed.pop)return latchCoping(n,copingSign(n))
 if(n.r>=(bowlLip-.012)&&(n.r>p.r||air)){
  if(air&&grindIntent&&y>4.1&&y<5.3&&!flip&&!grab&&!invert)return latchCoping(n,copingSign(n),true)
  if(!air&&speed>3&&n.r-p.r>.0001){poolLaunch(n);return}
  if(hall){
   // Carry shallow carves along the lip. A jump intersecting the rim returns through a bowl arc.
   if(air&&vy>0){
    poolLaunch(n);vert.entryY=y;vert.entryR=Math.min(bowlLip,n.r)
    vert.up=clamp(vy,6,12);vert.d=vert.up/11;return
   }
   let side=copingSign(n),along=.94*side,inside=.341
   angle=Math.atan2(-inside*n.nx-along*n.nz,inside*n.nz-along*n.nx)
   speed=Math.max(5,speed)
   let q=followRim(x,z,side*speed*dt,bowlLip-.04)
   nx=q.x;nz=q.z;n=q
  }else{
  let tangent=sin(angle)*(-n.nz)-cos(angle)*n.nx
  angle=Math.atan2(-n.nx-n.nz*tangent,n.nz-n.nx*tangent)
  speed=Math.max(6,speed);nx+=n.nx*((bowlLip-.035)-n.r);nz+=n.nz*((bowlLip-.035)-n.r)
  }
 }
 let ng=poolHeight(nx,nz)
 if(!air&&!target){
  let launchGap=!hall&&abs(nx-33)<3.6&&((z<13&&nz>=13)||(z>17&&nz<=17))
  let westGap=!hall&&abs(nx-15)<3.35&&((z< -2&&nz>=-2)||(z>1&&nz<=1))
  let steps=!hall&&abs(nx-15)<3.6&&z<15&&nz>=15
  let h=(hall?bayHips:hips).find(h=>hipHeight(h,x,z)>.37)
  if(h&&ng<=y&&speed>0&&(queuedWall===h||pressed.pop||speed>5.5)){
   hipLaunch(h);return
  }
  let feature=hall&&bayCross(nx,z,nz)
  if(feature){
   edgeGrace=.18;gap=feature;air=true;manual=false;bankIn=spin=0
   vy=(gap==='Freight gap'?7.7:8.6)+extraLift()
  }else if(launchGap||westGap||steps){
   edgeGrace=.18;air=true;gap=launchGap?'Pool gap':westGap?'West gap':'Pool stairs';vy=launchGap?6.9:westGap?6.2:5.8
   manual=false;bankIn=0;spin=0
  }
 }
 if(air&&!gap&&hall)gap=bayCross(x,z,nz)
 if(air&&!gap&&!hall){
  if(abs(x-33)<3.6&&((z<13&&nz>=13)||(z>17&&nz<=17)))gap='Pool gap'
  if(abs(x-15)<3.35&&((z< -2&&nz>=-2)||(z>1&&nz<=1)))gap='West gap'
  if(abs(x-15)<3.6&&z<15&&nz>=15)gap='Pool stairs'
 }
 sampleRailEnd(nz,uz)
 x=nx;z=nz
 if(target&&tryRail(target,uz))return
 if(air){
  vy-=22*dt;y+=vy*dt
  if(y<=ng){
   y=ng
   if(gap==='Pool gap'&&(z>17||z<13))add(gap,400,true)
   if(gap==='West gap'&&(z>1||z< -2))add(gap,350,true)
   if(gap==='Pool stairs'&&z>=21)add(gap,325,true)
   if(hall&&gap==='Freight gap'&&(z<24||z>28))add(gap,475,true)
   if(hall&&gap==='7 stair'&&z<=24)add(gap,350,true)
   if(hall&&gap==='8 stair'&&z<=-4)add(gap,425,true)
   if(gap==='Hip air')add(gap,260)
   landed()
  }
 }else{
  if(bmx){
   // Exchange kinetic and potential energy without punishing tall stair discontinuities.
   let drop=clamp(y-ng,-speed*dt,speed*dt)
   let pump=pressed.pop&&drop>0?1.42:1
   speed=Math.min(speedCap(),Math.sqrt(Math.max(speed>4?16:0,speed*speed+13*drop*pump)))
  }else if(push>=0&&ng<y)speed=Math.min(speedCap(),speed+(y-ng)*.42)
  y=ng
 }
}
