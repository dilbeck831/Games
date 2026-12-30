// Puerto Sol. Distances are metres downhill, world Z points up the hill.
const streetLength=600,streetRails=[],streetJumps=[],streetSteps=[]
const streetOffsets=[0,10,-3,11,-1,9,0]
let barrio=null
const streetNames=['Mirador','Escaleras','Mercado','La Curva','Azoteas','Puerto']
function lane(d){
 const i=clamp(Math.floor(d/100),0,5),offsets=streetOffsets
 const t=clamp((d-i*100-58)/40,0,1);return mix(offsets[i],offsets[i+1],t*t*(3-2*t))
}
function grade(d){
 let h=-.145*d
 for(const a of streetSteps)h-=clamp((d-a)/8,0,1)*2.6
 return h
}
for(let i=0;i<6;i++)streetSteps.push(i*100+31)
for(let i=0;i<6;i++){
 const a=100*i,c=lane(a),side=i%2?1:-1
 streetJumps.push({start:a+17,end:a+26,x:c+(i===0?0:side*2.15),w:1.63,h:i===4?2.65:1.38+i%3*.3})
 if(i===2||i===4)streetJumps.push({start:a+7,end:a+15,x:c+.2,w:1.55,h:1.35})
 if(i%2===1)streetJumps.push({start:a+44,end:a+51,x:c-side*2,w:1.8,h:1.6})
 for(const [start,end,dx] of [[14,31,-side*2.45],[31,39,-side*2.45],[39,56,-side*2.45]]){
  streetRails.push({a:-a-end,b:-a-start,x:c+dx,h1:grade(a+end)+.64,h2:grade(a+start)+.64,street:true})
 }
}
// The same spans drive rendering, landings and rail locks. Positive X is rider right.
// Optional lines share the downhill coordinate frame with the main road.
// Each roof chain has a banked entry, three decks and two open alleys.
const skyline=[{start:96,side:1},{start:400,side:-1}]
const decks=[[10,35,5.1],[41,63,4.25],[69,88,3.05]]
const pipes=[{start:160,end:192,side:-1},{start:256,end:304,side:0},{start:352,end:400,side:0},{start:464,end:496,side:1}]
const practiceLines=[[0,0],[90,4.65],[394,-4.65],[251,0],[347,0],[155,-1],[459,1]]
let upper=null,returning=0,wallKick=0,carry=0,level=-1
function resetLines(){
 upper=null;returning=wallKick=carry=0;level=-1;streetHeading=streetYaw=0
}
function deckAt(t){
 return decks.findIndex(([a,b])=>t>=a&&t<b)
}
function launchHeight(t){return 5.22*clamp(t/10,0,1)**1.65}
function deckHeight(i,t,off){
 const [,end,h]=decks[i]
 // The inside line follows the kicker. The far lane drops off the flat edge.
 return h+(i<2&&off<9.2?1.15*clamp((t-end+5)/5,0,1)**2:0)
}
function pipeAt(d,side){
 return pipes.find(p=>d>=p.start&&d<p.end&&(!p.side||p.side===side))
}
function pipeHeight(p,d,off){
 const a=clamp((Math.abs(off)-1.95)/3.3,0,1)
 return 3.1*(1-Math.sqrt(Math.max(0,1-a*a)))*ease((d-p.start)/6)*ease((p.end-d)/6)
}
// Measure travel along the curved surface. Near the coping almost all
// cross-pipe travel becomes climb, rather than passing through the wall.
function arcTravel(off,step,p,d){
 const fade=ease((d-p.start)/6)*ease((p.end-d)/6)
 const o=abs(off),u=Math.sign(off)*(o<=1.95?o:1.95+3.3*Math.asin(clamp((o-1.95)/3.3,0,1)))
 const v=u+step,a=abs(v)
 const curved=Math.sign(v)*(a<=1.95?a:1.95+3.3*sin(Math.min(pi/2,(a-1.95)/3.3)))
 return mix(off+step,curved,fade)
}
function pipeLaunch(p,side,up){
 wallKick=side;carry=0;crossSpeed=0
 streetLaunch(p.side?'Quarterpipe':'Halfpipe',up*streetLaunchScale)
}
function reserved(d,side){
 return pipeAt(d,side)||skyline.some(r=>side===r.side&&d>=r.start&&d<r.start+104)
}
function streetLaunch(name,up){
 air=true;manual=false;bankIn=0;gap=name;vy=up;edgeGrace=.18;hit(265)
}
function lineTick(d,off){
 const prev=-z
 if(!upper&&!air&&!canopy){
  const run=skyline.find(r=>d>=r.start&&d<r.start+5&&off*r.side>=3.45)
  if(run){upper=run;level=-1;crossSpeed=0}
 }
 if(upper){
  const t=d-upper.start,s=off*upper.side,old=prev-upper.start
  if(s<3.4||t>=88){
   if(!air)streetLaunch('Roof drop',.3*streetLaunchScale)
   returning=s>=3.4?upper.side:0;upper=null;level=-1
   return
  }
  if(!air){
   if(old<10&&t>=10)streetLaunch('Rooftop entry',(6.4+extraLift())*streetLaunchScale)
   for(let i=0;i<2;i++){
    const end=decks[i][1]
    if(old<end&&t>=end){
     if(s<9.2)streetLaunch('Roof gap',(clamp(88/speed,4.2,10)+extraLift())*streetLaunchScale)
     else streetLaunch('Roof drop',.35*streetLaunchScale)
    }
   }
  }
  return
 }
 const p=pipeAt(d,Math.sign(off))
 if(!air&&p&&Math.abs(off)>5.245&&pipeHeight(p,d,off)>2.1&&!wallKick&&crossSpeed*Math.sign(off)>1){
  y=Math.max(y,grade(d)+pipeHeight(p,d,5.25))
  pipeLaunch(p,Math.sign(off),7.6+abs(crossSpeed)*.18+extraLift())
 }
}
function lineCue(d,off){
 if(upper){
  const t=d-upper.start
  if(grinding)return 'BILLBOARD  ·  POP OUT'
  if(t<10)return 'ROOFTOPS  ·  RIDE UP'
  if(air&&streetTarget(true)?.r.kind==='Billboard')return 'DOWN TO GRIND BILLBOARD'
  if(t>69)return 'DROP TO STREET  ·  '+(upper.side>0?'STEER LEFT':'STEER RIGHT')
  if(!air&&((t>26&&t<35)||(t>54&&t<63)))return 'KICKER  ·  POP THE GAP'
  return 'GOLD BILLBOARD  ·  GRIND'
 }
 if(wallKick)return wallKick>0?'STEER LEFT  ·  ↑ EXIT':'STEER RIGHT  ·  ↑ EXIT'
 const r=skyline.find(r=>d>r.start-19&&d<r.start+4)
 if(r)return r.side>0?'ROOFTOPS  ·  KEEP RIGHT':'ROOFTOPS  ·  KEEP LEFT'
 const p=pipes.find(p=>d>=p.start-7&&d<p.end-4)
 if(p&&!air)return p.side?(p.side>0?'QUARTERPIPE  ·  RIGHT':'QUARTERPIPE  ·  LEFT'):'HALFPIPE  ·  LEFT ↔ RIGHT TO CARVE'
 return ''
}

const sideLines=[]
let canopy=null
function streetOpen(d,side){
 return side===1&&d%100<22||side===-1&&d%100>64||d>552
}
for(const side of [-1,1]){
 let last
 for(let d=0;d<600;d+=8){
  if(reserved(d,side)){last=null;continue}
  const edge=streetOpen(d,side),market=d>=208&&d<256
  if(!edge&&!market&&(d/8+(side>0?2:0))%5===3){last=null;continue}
  const kind=edge?'Guardrail':'Awning'
  if(last&&last.kind===kind&&last.market===market){last.a=-d-8;continue}
  last={street:true,kind,market,side,a:-d-8,b:-d,offset:side*(edge?5.25:market?3.4:3.86),height:edge?.9:market?2.68:2.06}
  sideLines.push(last)
 }
}
for(const r of sideLines){
 r.h1=grade(-r.a)+r.height;r.h2=grade(-r.b)+r.height
 streetRails.push(r)
}
for(const run of skyline)for(const [a,b,h] of decks){
 const start=run.start+a+2,end=run.start+b-4,height=h+1.62
 streetRails.push({kind:'Billboard',street:true,run,side:run.side,offset:run.side*8.35,a:-end,b:-start,height,h1:grade(end)+height,h2:grade(start)+height})
}
function roofY(r,X,Z){
 return grade(-Z)+r.height+.18*((X-lane(-Z))*r.side-Math.abs(r.offset))
}
function overRoof(r,X,Z){
 const side=(X-lane(-Z))*r.side
 return Z<=r.b&&Z>=r.a&&side>=Math.abs(r.offset)-.04&&side<=5.45
}
// Lateral speed is relative to the street, so bends carry a neutral rider
// around the corner at the same distance from the curb.
let crossSpeed=0,escapeTime=0,streetHeading=0,streetYaw=0
const streetGravity=9.8,streetLaunchScale=Math.sqrt(streetGravity/22)
function streetMove(dt,target){
 const d=-z,off=x-lane(d),slope=lane(d+.5)-lane(d-.5)
 const steering=orbitTime>0&&air?0:turn
 const pipe=pipeAt(d,Math.sign(off)||Math.sign(steering))
 const exit=returning&&returning*off>3.2
 if(!exit)returning=0
 const onPipe=pipe&&!upper&&!exit&&!canopy&&!target
 const roofAir=air&&(upper||returning||gap==='Roof drop'||gap==='Sign drop')
 const sideSpeed=roofAir?clamp(speed*.38,5,6.6):clamp(speed*.57,6.5,10.8)
 let desired=target?clamp(target.offset*12,-9,9):steering*sideSpeed
 const flight=!!wallKick&&air&&!target
 if(!flight)wallKick=0
 if(!onPipe||push>.5||target)carry=0
 if(exit&&!target){
  // Merge progressively, without a high-speed shove from the outer deck.
  const inward=clamp((returning*off-3)*2,3,10)
  desired=-returning*clamp(inward-steering*returning*4,2,12)
 }else if(flight){
  // Straight up the lip, then drift onto the same transition on descent.
  desired=-wallKick*(.18+1.15*ease(-vy/9)+Math.max(0,-wallKick*steering)*1.55)
 }else if(onPipe&&!air){
  const side=Math.sign(off),high=abs(off)>2.05
  if(carry&&carry*side>0&&abs(off)>2.1)carry=0
  let drive=steering
  if(carry){
   if(side*carry<0&&high)drive=carry*Math.max(.84,carry*drive)
   else if(abs(drive)<.18)drive=carry*.82
   else if(drive*carry<0)carry=0
  }
  if(high&&d<pipe.end-6&&abs(drive)<.12&&side*crossSpeed<2)drive=-side*.48
  desired=speed*sin(clamp(drive*1.65,-1.49,1.49))
 }else if(!target&&upper&&d>=upper.start+10&&d<upper.start+21&&abs(steering)<.18){
  desired=clamp((upper.side*6.75-off)*3,-5,5)
 }
 crossSpeed=mix(crossSpeed,desired,1-Math.exp(-dt*(flight?28:onPipe?23:air?20:17)))
 const roofAssist=!target&&upper&&d>=upper.start+10&&d<upper.start+21&&abs(steering)<.18
 const freeCarve=!target&&!flight&&!exit&&!(onPipe&&!air)&&!roofAssist&&!grinding
 if(freeCarve){
  // Wheels follow the board. Holding a steer keeps yawing, so the path is an arc.
  const rate=mix(air?.62: .78,air?.38:.46,clamp(speed/20,0,1))
  if(abs(steering)>.08){
   streetYaw=steering*rate
   streetHeading=clamp(streetHeading+streetYaw*dt,air?-.42:-.58,air?.42:.58)
  }else{
   streetYaw=0
   streetHeading=mix(streetHeading,0,1-Math.exp(-dt*(air?1.1:1.35)))
  }
  crossSpeed=speed*Math.sin(streetHeading)
 }else{
  streetYaw=0
  streetHeading=Math.atan2(crossSpeed,Math.max(4,speed))
 }
 const wide=upper&&d>=upper.start+10?upper.side:returning
 const limit=wide?12.1:5.25
 const curved=onPipe&&!air
 const raw=curved?arcTravel(off,crossSpeed*dt,pipe,d):off+crossSpeed*dt
 const move=clamp(raw,wide===-1?-limit:-5.25,wide===1?limit:5.25)
 if(abs(move)>=limit&&crossSpeed*move>0&&!curved){
  crossSpeed=0
  streetHeading=mix(streetHeading,0,1-Math.exp(-dt*3.2))
 }
 let forward=speed/Math.hypot(1,slope+(move-off)/(dt*Math.max(5,speed)))
 if(freeCarve)forward=speed*Math.cos(streetHeading)
 if(curved){
  const fade=ease((d-pipe.start)/4)*ease((pipe.end-d)/5)
  forward=mix(forward,Math.sqrt(Math.max((speed*.085)**2,speed*speed-crossSpeed*crossSpeed)),fade)
 }
 if(flight)forward=speed*(.16+.57*Math.max(0,push))
 const next=d+forward*dt,nx=lane(next)+move
 let heading=Math.atan2(nx-x,next-d)
 if(curved)heading=Math.atan2(crossSpeed+slope*forward,forward)
 if(flight)heading=wallKick*1.46*clamp(vy/5,-1,1)
 if(freeCarve)heading=streetHeading
 angle=mix(angle,heading,1-Math.exp(-dt*(freeCarve?18:onPipe?26:15)))
 const uz=-forward/speed
 if(target)pullToRail(target,uz,dt)
 return streetTick(dt,nx,-next,target,uz)
}
function streetTarget(down=false){
 const d=-z,off=x-lane(d)
 let best=null
 for(const r of streetRails){
  if(upper?r.run!==upper:r.run)continue
  const left=z-r.a,ahead=Math.max(0,z-r.b)
  if(left<.15||ahead>Math.min(down?6:13,speed*(down?.42:1.32)))continue
  const offset=r.kind?r.offset-off:r.x-x
  const roof=r.kind==='Awning'
  if(r.kind&&r.side*off<2.05)continue
  if(roof&&!canopy&&(!air||y-grade(d)<r.height-.37&&vy<1))continue
  const reach=down?1.85:r.kind?2.16:air?1.95:Math.min(3.6,1.4+ahead*.37)
  if(abs(offset)>reach)continue
  if(down&&ahead>0&&y+vy*0.04-railTop(r,r.b)<-.42)continue
  const sideBias=r.kind&&abs(off)>3.45?.8:0
  const score=abs(offset)+ahead*.27-sideBias-(canopy===r?.8:0)-(repeatRail===r?.45:0)
  if(!best||score<best.score)best={r,ahead,dir:-1,near:r.b,offset,score}
 }
 return best
}
function downToRail(){
 const t=streetTarget(true)
 if(!t)return false
 if(!grindIntent&&!repeatRail)pickGrind(-1)
 grindIntent=dropRequest=true;grindBuffer=1.12;lock=0
 edgeGrace=popQueue=0
 // Keep the remaining trick time, or immediately brake the climb above a rail.
 if(!flip&&!invert&&!grab&&y>=railTop(t.r,Math.min(z,t.r.b)))vy=Math.min(vy,-3.5)
 hit(180,.06,.05)
 return true
}
function followSide(r){
 const next=sideLines.find(q=>q.side===r.side&&q.b<=r.a&&r.a-q.b<=Math.min(8.1,speed*.82))
 if(!next||!pressed.grind)return false
 const ahead=Math.max(0,z-next.b),flight=clamp(ahead/speed+.14,.33,1.06)
 const rise=railTop(next,z-speed*flight)-y
 grinding=false;air=true;vy=clamp(rise/flight+(streetGravity/2)*flight,1.6,11.5*streetLaunchScale)
 edgeGrace=.18;lock=0;grindBuffer=1.3;grindIntent=true;dropRequest=false
 repeatRail=r;bankIn=0
 return true
}
function grindSide(r,dt){
 const d=-z,heading=Math.atan(lane(d+.5)-lane(d-.5))
 angle=heading;z-=speed*dt*cos(heading)
 x=lane(-z)+r.offset;y=railTop(r,z)
 if(z<r.a){
  if(r.run){grinding=false;streetLaunch('Sign drop',1.1*streetLaunchScale);lock=.1;return}
  if(followSide(r))return
  grinding=false;air=true;edgeGrace=.18;vy=.75*streetLaunchScale;lock=.06;tipTime=0
 }
}
function streetFloor(X,Z){
 const d=-Z,h=grade(d)
 const off=X-lane(d)
 if(upper&&off*upper.side>=3.4){
  const t=d-upper.start,i=deckAt(t)
  if(t<10)return h+launchHeight(t)
  if(i>=0)return h+deckHeight(i,t,abs(off))
 }
 const p=pipeAt(d,Math.sign(off))
 if(p)return h+pipeHeight(p,d,off)
 if(canopy&&overRoof(canopy,X,Z))return roofY(canopy,X,Z)
 for(const j of streetJumps)if(d>=j.start&&d<=j.end&&abs(X-j.x)<j.w)return h+j.h*((d-j.start)/(j.end-j.start))**2
 return h
}
function streetTick(dt,nx,nz,target,uz){
 const d=-nz,c=lane(d)
 if(canopy&&(air||!overRoof(canopy,nx,nz))){
  canopy=null
  if(!air){air=true;manual=false;edgeGrace=.18;vy=0;bankIn=0}
 }
 lineTick(d,nx-c)
 if(!air&&!canopy&&!upper&&!returning){
  for(const j of streetJumps)if(-z<j.end&&d>=j.end&&abs(x-j.x)<j.w){
   air=true;manual=false;gap='Street kicker';edgeGrace=.18;vy=(5.6+j.h+speed*.085+extraLift())*streetLaunchScale;bankIn=0;hit(260);break
  }
  if(!air&&-z<Math.floor(d/100)*100+31&&d%100>=31&&speed>7){
   air=true;manual=false;gap='Stair gap';vy=2.5*streetLaunchScale;edgeGrace=.18;bankIn=0;hit(170)
  }
 }
 sampleRailEnd(nz,uz)
 x=nx;z=nz
 if(target&&tryRail(target,uz)){canopy=null;return}
 const floor=streetFloor(x,z)
 if(air){
  const prev=y
  vy-=streetGravity*dt;y+=vy*dt
  // One-way fabric deck. Cross from above, never pull riders up from the street.
  if(!upper&&vy<0&&Math.abs(nx-c)>3.3){
   for(const r of sideLines){
    if(r.kind!=='Awning'||!overRoof(r,x,z))continue
    const top=roofY(r,x,z)
    if(prev>=top-.025&&y<=top){
     canopy=r;y=top;add('Awning landing',300,true);landed()
     if(!fall)hint('Awning · Grind the lip or Pop out',1)
     return
    }
   }
  }
  if(y<=floor){
   y=floor
   if(upper){
    const i=deckAt(d-upper.start)
    if(i>=0&&level!==i){add(level<0?'Rooftop entry':'Roof gap',level<0?300:475,true);level=i}
    if(i<0&&d>=upper.start+10){returning=upper.side;upper=null;level=-1}
   }
   if(wallKick){
    carry=push>.5?0:-wallKick
    crossSpeed=-wallKick*speed*.84;wallKick=0
   }
   if(gap==='Quarterpipe'||gap==='Halfpipe'||gap==='Roof drop')add(gap,325,true)
   if(gap==='Street kicker'||gap==='Stair gap')add(gap,gap==='Street kicker'?360:240,true)
   landed()
  }
 }else if(y-floor>.36&&(upper||canopy||!pipeAt(d,Math.sign(nx-c)))){air=true;manual=false;vy=0;edgeGrace=.18;bankIn=0}
 else y=floor
 if(d>=streetLength&&!air&&!fall){
  bank();phase='over';screenMode();clearInput()
  const best=spawn?0:get('solTime'+Number(arcade)),ms=Math.round(elapsed*1000)
  if(!spawn&&(!best||best>ms))save('solTime'+Number(arcade),ms)
  modal('Puerto Sol','<p>'+(600-practiceLines[spawn][0])+' m &nbsp; · &nbsp; '+elapsed.toFixed(2)+' s &nbsp; · &nbsp; '+fmt(points)+' points</p><p>'+(spawn?'Practice line':('Best time '+(Math.min(best||ms,ms)/1000).toFixed(2)+' s'))+' · Best combo '+fmt(topCombo)+' · '+bails+' bails</p>',[[['Run again',()=>start(spawn),true]],[['Main menu',menu]]])
 }
}
function streetCue(){
 const special=lineCue(-z,x-lane(-z));if(special)return special
 if(grinding?.kind)return grinds[grindKind][0].toUpperCase()+' · '+(pressed.grind?'HOLD TO LINK':'AIM + GRIND TO SWITCH')
 if(canopy&&!air)return 'AWNING  ·  GRIND OR POP'
 const line=railTarget()?.r
 if(air&&!grindIntent&&streetTarget(true))return 'FLICK DOWN TO GRIND'
 if(line?.kind&&!grinding)return (grindIntent?'LOCK ON':'GRIND')+'  ·  '+line.kind.toUpperCase()
 if(grinding)return grinds[grindKind][0].toUpperCase()+'  ·  POP TO EXIT'
 if(!air&&sideLines.some(r=>r.kind==='Awning'&&overRoof(r,x,z)))return 'POP  ·  LAND ON AWNING'
 if(air)return grindIntent?'GRIND READY':flip||invert||grab?'':'STEER IN AIR  ·  CIRCLE TO SPIN'
 const j=streetJumps.find(j=>j.start<-z+12&&j.end>=-z&&abs(x-j.x)<j.w+.4)
 if(j)return pressed.pop?'RELEASE AT THE LIP':'HOLD POP  ·  RELEASE AT THE LIP'
 return railTarget()?'GRIND  ·  HANDRAIL':''
}
function streetCamera(dt){
 const d=-z,look=(lane(d+10)-lane(d))/10
 const pipe=pipes.find(p=>!p.side&&d>=p.start-6&&d<=p.end+6)
 const width=pipe?ease((d-pipe.start+6)/8)*ease((pipe.end+6-d)/8):0
 const back=mix(5.15,7.2,elev)+width*2.35,h=grade(d),offset=camY-h
 // Keep the chase camera on the road side of the awning when passing underneath.
 const under=clamp((abs(x-lane(d))-2.7)/1.4,0,1)*clamp((2.45-y+h)/1.25,0,1)
 const elevated=upper||returning
 const eyeX=mix(x,lane(d),elevated?.06:mix(.22+.29*under,.76,width))-look*back
 camera.position.set(elevated?eyeX:clamp(eyeX,lane(d-back)-4.6,lane(d-back)+4.6),Math.max(grade(d-back)+1.5,h+mix(3.15,6.4,elev)+offset*.77+width*1.55),z+back)
 camera.lookAt(mix(x,lane(d),width*.48)+look*3+turn*.37,h+offset*.86+.46,z-2.8)
 barrio.clearView(d);camera.fov=58-elev*4
}
function switchStreet(on){
 if(street===on)return
 street=on;resetLines();canopy=null;marker=null;lastTitle=-1;hideTargets()
 if(on){
  barrio??=buildStreet()
  warehouse.visible=coast.visible=false;hall=outdoor=false;rails=streetRails
  barrio.root.visible=true;scene.background=barrio.sky;scene.environment=barrio.light;guy.material=barrio.skin;barrio.quality(false)
  scene.fog=new T.FogExp2(0xffe0c1,.013)
  sun.position.set(10,9,-12);sun.intensity=2.05
  fillLight.color.set(0xd6e9ff);fillLight.groundColor.set(0xd29c76);fillLight.intensity=1.24
  camera.far=155
 }else{
  barrio.root.visible=false;rider.mesh.material=barrio.original;scene.environment=null;setPark(false);camera.far=115
 }
 $('parkName').textContent=on?'Puerto Sol':'The Warehouse'
 $('street').textContent=on?'Back to parks':'Street ↓'
 $('bay').textContent=on?'Puerto Sol':'Bay 04'
 $('startText').textContent=on?'Start downhill':'Start skating'
 document.title='Breakline — '+(on?'Puerto Sol':'The Warehouse')
 select(arcade)
}
function streetTitle(t){
 barrio.clearView(0);shadow.visible=false;guy.position.set(0,0,0);guy.rotation.set(-.14,-.63,.04,'YXZ')
 pose(.31+.035*sin(t*2),.14,0,0,0,0,0,0,0)
 camera.position.set(1.4+.17*sin(.5*t),1.54,3.6)
 camera.lookAt(0,.91,0);camera.rotateY(.158*camera.aspect);camera.fov=42;camera.updateProjectionMatrix()
}
function buildStreet(){
 const root=new T.Group();scene.add(root)
 let seed=460
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const load=url=>{const t=new T.TextureLoader().load(url);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 const sky=load('bahia.jpg'),walls=load('cerro.jpg')
 // Linear radiance dome for PBR specular, independent of the LDR view plate.
 sky.repeat.set(.95,.81);sky.offset.set(.025,.015)
 const original=rider.mesh.material,skin=original.clone()
 // Thin skin approximation restricted to the skin swatch of the rider atlas.
 skin.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float skinMask=1.-smoothstep(.018,.032,length(vMapUv-vec2(.859375,.6328125)));
   float backGlow=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
   outgoingLight+=skinMask*diffuseColor.rgb*vec3(.46,.15,.095)*(.14+backGlow);
   #include <opaque_fragment>`)
 }
 const hdr=new Uint16Array(128*64*4)
 for(let j=0;j<64;j++)for(let i=0;i<128;i++){
  const index=(j*128+i)*4,v=j/64,lobe=32*Math.exp(-((i-46)**2+(j-43)**2)*.36)
  ;[.41+.13*v+lobe,.29+.42*v+lobe*.76,.22+.77*v+lobe*.45,1].forEach((a,k)=>hdr[index+k]=T.DataUtils.toHalfFloat(a))
 }
 const light=new T.DataTexture(hdr,128,64,T.RGBAFormat,T.HalfFloatType)
 light.mapping=T.EquirectangularReflectionMapping;light.needsUpdate=true
 const size=256,noise=Float32Array.from({length:size*size},()=>rnd()),norm=new Uint8Array(size*size*4)
 const asphalt=tex(size,size,(g,w,h)=>{
  const image=g.createImageData(w,h)
  for(let i=0;i<noise.length;i++){
   const u=i%w,v=i>>8,f=noise[i],k=106+46*f+2*sin(u*.19+sin(v*.07))+2*sin(v*.07)
   image.data.set([k,k-4,k-7,255],4*i)
   norm.set([128+82*(f-noise[i^1]),128+82*(f-noise[i^256]),250,255],4*i)
  }
  g.putImageData(image,0,0)
  for(let i=0;i<26;i++){g.fillStyle='#33231630';g.fillRect(rnd()*w,rnd()*h,1+rnd()*12,1)}
 })
 const normal=new T.DataTexture(norm,size,size);normal.wrapS=normal.wrapT=T.RepeatWrapping;normal.generateMipmaps=true;normal.minFilter=T.LinearMipmapLinearFilter;normal.needsUpdate=true
 const mat=props=>new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.82,envMapIntensity:.24,...props})
 const road=mat({map:asphalt,normalMap:normal,normalScale:new T.Vector2(.45,.45),roughnessMap:normal,roughness:1.48})
 const face=mat({map:walls}),solid=mat({}),steel=mat({roughness:.29,metalness:.58,envMapIntensity:.86})
 const overhead=mat({}),crossings=[]
 const sign=mat({map:tex(1024,256,g=>{
  for(let i=0;i<2;i++){g.fillStyle=i?'#0d2737':'#fc5926';g.fillRect(0,i*128,1024,128);g.fillStyle='white';g.textAlign='center';g.font='italic 900 94px sans-serif';g.fillText(i?'PUERTO SOL':'BREAKLINE',512,98+i*128)}
 })})
 const mist=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.13,side:T.DoubleSide,blending:T.AdditiveBlending,map:tex(64,128,g=>{
  const r=g.createLinearGradient(0,0,64,0);r.addColorStop(0,'#ffd39700');r.addColorStop(.47,'#ffeabc');r.addColorStop(1,'#ffeecc00');g.fillStyle=r;g.fillRect(0,0,64,128)
 })})
 // Batches split every block so the frustum rejects distant districts.
 let batches=new Map()
 function quad(m,a,b,c,d,col=0xffffff,uv=[0,0,1,1],shade=null){
  if(!batches.has(m))batches.set(m,{p:[],uv:[],c:[],idx:[]})
  const g=batches.get(m),i=g.p.length/3,t=new T.Color(col)
  g.p.push(...a,...b,...c,...d);g.idx.push(i,i+1,i+2,i,i+2,i+3)
  const [l,h,r,k]=uv;g.uv.push(l,h,r,h,r,k,l,k)
  for(let j=0;j<4;j++){const f=shade?shade[j]:1;g.c.push(t.r*f,t.g*f,t.b*f)}
 }
 function flush(at=null){
  for(const [m,b] of batches){
   if(at!==null&&m!==overhead&&m!==sign)continue
   const g=new T.BufferGeometry()
   for(const [key,list,n] of [['position',b.p,3],['uv',b.uv,2],['color',b.c,3]])g.setAttribute(key,new T.Float32BufferAttribute(list,n))
   g.setIndex(b.idx);g.computeVertexNormals()
   const mesh=new T.Mesh(g,m);root.add(mesh)
   if(at!==null)crossings.push({mesh,at})
   batches.delete(m)
  }

 }
 function beam(a,b,width,col,m=solid){
  const p=new V(...a),q=new V(...b),n=q.clone().sub(p).normalize(),u=new V(0,1,0)
  if(abs(n.y)>.97)u.set(1,0,0)
  u.cross(n).normalize().multiplyScalar(width*.5)
  const v=n.clone().cross(u)
  for(let i=0;i<4;i++){
   const s=[u,v,u.clone().negate(),v.clone().negate()][i],l=n.clone().cross(s)
   const at=(p,t)=>p.clone().add(s).addScaledVector(l,t).toArray()
   quad(m,at(p,-1),at(p,1),at(q,1),at(q,-1),col)
  }
 }
 function strip(m,d,e,a,b,h,k,col,uv,shade){
  quad(m,[lane(d)+a,h,-d],[lane(d)+b,h,-d],[lane(e)+b,k,-e],[lane(e)+a,k,-e],col,uv,shade)
 }
 const palette=[0xe95635,0xffb831,0x078884,0xf1e2bd,0x2e779d]
 // Sample the transition profile used by the board. Raised seams trace each lip.
 const pt=(d,o,h)=>[lane(d)+o,grade(d)+h,-d]
 const routeSign=mat({map:tex(1024,256,g=>{
  g.fillStyle='#07313b';g.fillRect(0,0,1024,256)
  g.fillStyle='#44ffe3';g.fillRect(0,0,1024,12);g.fillRect(0,244,1024,12)
  g.fillStyle='white';g.font='italic 900 148px sans-serif';g.textAlign='center';g.fillText('ROOFTOPS',512,182)
 })})
 for(const p of pipes){
  for(const side of p.side?[p.side]:[-1,1]){
   for(let d=p.start;d<p.end;d+=2){
    const pos=(z,t)=>{
     const off=side*(1.95+3.3*Math.sin(t*Math.PI/2))
     return pt(z,off,pipeHeight(p,z,off)+.026)
    }
    for(let j=0;j<14;j++){
     const a=j/14,b=(j+1)/14
     const color=j===13?0xff6027:j===11?0xffffff:j===12?0x116578:0xd8c0a2
     quad(solid,pos(d,a),pos(d,b),pos(d+2,b),pos(d+2,a),color,[0,0,1,1],[.88,.91,.97,.9])
    }
    beam(pos(d,1),pos(d+2,1),.108,0xc6d5df,steel)
    quad(solid,pos(d,1),pos(d+2,1),pt(d+2,side*5.25,0),pt(d,side*5.25,0),0x114557)
    if((d-p.start)%8===4){
     for(let j=0;j<2;j++){
      const a=.23+j*.19
      beam(pos(d,a),pos(d+1,a+.13),.095,0xff6429)
      beam(pos(d+2,a),pos(d+1,a+.13),.095,0xff6429)
     }
    }
   }
  }
  flush()
 }
 for(const run of skyline){
  const S=run.side,D=run.start
  const rp=(t,o,h)=>pt(D+t,S*o,h)
  for(let t=0;t<10;t++){
   const h=launchHeight(t)+.023,k=launchHeight(t+1)+.023
   quad(solid,rp(t,3.4,h),rp(t,8,h),rp(t+1,8,k),rp(t+1,3.4,k),0x069892)
   for(let e of [3.4,8]){
    quad(solid,rp(t,e,0),rp(t,e,h),rp(t+1,e,k),rp(t+1,e,0),0x0c4953)
    beam(rp(t,e,h),rp(t+1,e,k),.11,0x58ffdc)
    if(t%2===0)beam(rp(t,e===8?6.1:3.85,h+.045),rp(t+1,5,k+.043),.15,0xfff4bf)
   }
  }
  for(let j of [3.5,8])beam(rp(0,j,0),rp(0,j,5.1),.11,0x103238)
  const l=S>0?3.5:8,r=S>0?8:3.5
  quad(routeSign,rp(0,l,3.9),rp(0,r,3.9),rp(0,r,5.1),rp(0,l,5.1))
  for(let i=0;i<decks.length;i++){
   const [a,b,h]=decks[i]
   for(let t=a;t<b;t++){
    const k=deckHeight(i,t,6),n=deckHeight(i,t+1,6)
    const ramp=i<2&&t>=b-5
    quad(road,rp(t,3.4,k),rp(t,9.2,k),rp(t+1,9.2,n),rp(t+1,3.4,n),ramp?0xffb15e:0xf0e6dc,[0,t/5,1,(t+1)/5])
    quad(road,rp(t,9.2,h),rp(t,12.8,h),rp(t+1,12.8,h),rp(t+1,9.2,h),0xafb4c1,[0,t/4,1,(t+1)/4])
    for(let edge of [3.4,9.2]){
     if(ramp)quad(solid,rp(t,edge,h),rp(t,edge,k),rp(t+1,edge,n),rp(t+1,edge,h),0xb13718)
     beam(rp(t,edge,k),rp(t+1,edge,n),.09,ramp?0xff6214:0xfff2da)
     if(ramp)beam(rp(t,edge,k+.043),rp(t+1,6.3,n+.043),.105,0xfff4e2)
    }
    quad(solid,rp(t,3.4,h-.25),rp(t,3.4,h),rp(t+1,3.4,h),rp(t+1,3.4,h-.25),0x174659)
    beam(rp(t,12.65,h+.32),rp(t+1,12.65,h+.32),.35,0x8d5e4a)
   }
   for(let t=a;t<b;t+=6){
    const e=Math.min(b,t+6),u=i%2*.5,v=(i===1?0:.5)
    quad(face,rp(t,5.7,-1),rp(e,5.7,-1),rp(e,5.7,h),rp(t,5.7,h),0xd5d5d5,[u+.01,v+.01,u+.49,v+.49])
   }
   for(let end of [a,b])quad(face,rp(end,5.7,-1),rp(end,12.8,-1),rp(end,12.8,h),rp(end,5.7,h),0xffffff,[.01,.51,.49,.99])
   // Two faces per sign. The rim follows the same grade as its grind collider.
   for(let j=0;j<2;j++){
    const t=a+2+(b-a-6)*j/2,e=t+(b-a-6)/2,v=(i+j)%2*.5
    const start=S>0?t:e,stop=S>0?e:t
    quad(sign,rp(start,8.35,h+.25),rp(stop,8.35,h+.25),rp(stop,8.35,h+1.55),rp(start,8.35,h+1.55),0xffffff,[0,v,1,v+.5])
    for(const post of [t,e])beam(rp(post,8.35,h),rp(post,8.35,h+1.62),.095,0x273b41)
    for(let q=t;q<e;q++)beam(rp(q,8.35,h+1.62),rp(Math.min(q+1,e),8.35,h+1.62),.142,0xffac16,steel)
   }
  }
  flush()
 }
 for(let d=-16;d<646;d++){
  const h=grade(d),k=grade(d+1),cx=lane(d)
  const sunAt=(x,z)=>.44+.56*clamp((sin(.28*z+.31*x+.7*sin(z*.14))+.24)*5,0,1)
  const bands=[-5.6,-4.7,-3,-1,1,3,4.7,5.6]
  for(let i=1;i<bands.length;i++){
   const a=bands[i-1],b=bands[i],ao=x=>abs(x)>5?.28:abs(x)>4?.77:1
   const f=(x,z)=>ao(x)*sunAt(x,z)
   strip(road,d,d+1,a,b,h,k,0xffffff,[a/3,d/3,b/3,(d+1)/3],[f(a,d),f(b,d),f(b,d+1),f(a,d+1)])
  }
  for(const side of [-1,1]){
   if(reserved(d,side))continue
   let a=side*5
   strip(solid,d,d+1,a-.054,a+.054,h+.018,k+.018,0xffb633)
   strip(solid,d,d+1,a+.13*side,a+.58*side,h+.105,k+.105,0xb8ad9d)
   beam([cx+a+.13*side,h+.05,-d],[lane(d+1)+a+.13*side,k+.05,-d-1],.11,0x8c8176)
   if(d%4===0)strip(solid,d,d+.5,a*.91,a*.91+.12,h+.02,grade(d+.5)+.02,0xfff7df)
  }
  if(d%100>=31&&d%100<39){
   for(let j=0;j<3;j++){
    const a=d+j/3,b=a+1/3,H=grade(a)+.012
    strip(road,a,b,-3.9,3.9,H,H,0xfff4da,[0,0,3,.13])
    strip(solid,b,b,-3.9,3.9,H,grade(b),0x776957)
    strip(solid,b-.055,b,-3.9,3.9,H+.007,H+.007,0xf0d198)
   }
  }
  if(d%10===3){
   const X=rnd()*7-3.5
   strip(solid,d,d+.023,X,X+1.2,h+.011,h+.009,0x605348)
  }
  if(d%8===0){
   for(const side of [-1,1]){
    if(skyline.some(r=>side===r.side&&d>=r.start&&d<r.start+104))continue
    const bank=pipeAt(d,side)
    const open=!bank&&streetOpen(d,side)
    const x0=cx+side*(open?15:6.2),x1=lane(d+8)+side*(open?15:6.2)
    const floor=grade(d+8)-.22-(open?7:0),roof=floor+6+rnd()*3,back=x1+side*8
    const id=Math.floor(rnd()*4),u=id%2*.5,v=id<2?.5:0,uv=[u+.006,v+.006,u+.494,v+.494]
    const tint=side>0?0xc2d2ea:0xfff4df
    quad(face,[x0,floor,-d],[x1,floor,-d-8],[x1,roof,-d-8],[x0,roof,-d],tint,uv,[.48,.7,1,.97])
    quad(face,[x0,floor,-d],[back,floor,-d],[back,roof,-d],[x0,roof,-d],0xe7d2bc,uv)
    quad(solid,[x0,roof,-d],[back,roof,-d],[back,roof,-d-8],[x1,roof,-d-8],0x8a634d)
    beam([x0,roof,-d],[x1,roof,-d-8],.22,0x523f35)
    beam([x0,floor,-d],[x0,roof,-d],.083,0x363c38)
    const line=sideLines.find(r=>r.side===side&&d>=-r.b&&d< -r.a)
    if(line&&line.kind==='Awning'){
     const color=palette[abs(d/8)%5],lip=line.offset
     for(let j=0;j<8;j++){
      const a=d+j,b=a+1,l=lane(a),n=lane(b)
      const H=grade(a)+line.height,K=grade(b)+line.height
      const rise=(6.2-abs(lip))*.18
      quad(solid,[l+lip,H,-a],[n+lip,K,-b],[n+side*6.2,K+rise,-b],[l+side*6.2,H+rise,-a],line.market?(j%2?0xffefcd:0xd15631):color)
      quad(solid,[l+lip,H,-a],[n+lip,K,-b],[n+lip,K-.17,-b],[l+lip,H-.17,-a],color)
      beam([l+lip,H,-a],[n+lip,K,-b],.086,0xffb02a,steel)
     }
    }
    if(open){
     const edge=5.52*side
     quad(solid,[cx+edge,h-.06,-d],[lane(d+8)+edge,grade(d+8)-.06,-d-8],[x1,floor,-d-8],[x0,floor,-d],0x90796b)
     for(let j=0;j<8;j++){
      const a=d+j,b=a+1
      beam([lane(a)+side*5.25,grade(a)+.9,-a],[lane(b)+side*5.25,grade(b)+.9,-b],.12,0xffa427,steel)
     }
     for(let j=0;j<8;j+=2)beam([lane(d+j)+side*5.25,grade(d+j),-d-j],[lane(d+j)+side*5.25,grade(d+j)+.92,-d-j],.08,0x425766)
    }
   }
   if(d%24===8&&d!==8&&!reserved(d,1)&&!reserved(d,-1)){
    for(let side of [-1,1]){
     const pole=cx+side*5.48
     beam([pole,h,-d],[pole,h+6.34,-d],.085,0x22262c)
    }
    let prev
    for(let i=0;i<=20;i++){
     let a=cx-6+i*.6,Y=h+4.7+.0144*(i-10)**2
     if(prev)beam(prev,[a,Y,-d],.022,0x25262c,overhead)
     if(prev&&i%2)quad(overhead,prev,[a,Y,-d],[a-.29,Y-.63,-d+.13],[a-.31,Y-.63,-d+.13],palette[i%5])
     prev=[a,Y,-d]
    }
    flush(d)
   }
   if(d%32===0)flush()
  }
 }
 for(const j of streetJumps){
  const a=j.x-j.w,b=j.x+j.w,H=d=>grade(d)+j.h*((d-j.start)/(j.end-j.start))**2
  for(let d=j.start;d<j.end;d++){
   let h=H(d)+.018,k=H(d+1)+.018
   quad(road,[a,h,-d],[b,h,-d],[b,k,-d-1],[a,k,-d-1],0xffcb87,[0,d/4,1,(d+1)/4])
   for(let X of [a,b]){
    quad(solid,[X,grade(d),-d],[X,h,-d],[X,k,-d-1],[X,grade(d+1),-d-1],0xb33814)
    beam([X,h,-d],[X,k,-d-1],.085,0xff6412)
    if(d>=j.end-3)beam([X*.61+j.x*.39,h+.037,-d],[j.x,mix(h,k,.65)+.04,-d-.65],.116,0xfff1c8)
   }
  }
 }
 for(const r of streetRails){
  if(r.kind)continue
  beam([r.x,r.h1,r.a],[r.x,r.h2,r.b],.14,0xff9a0e,steel)
  for(let a=r.a;a<r.b;a+=2){
   const h=grade(-a)
   beam([r.x,h,a],[r.x,h+.64,a],.08,0x3e4242,steel)
  }
 }
 // Distinct landmarks on the second half, beyond the stair lines.
 for(let d of [72,236,334,546]){
  const h=grade(d),c=lane(d)
  beam([c-7,h+6,-d],[c+7,h+6,-d],.44,0x45444a,overhead)
  for(let j=0;j<3;j++)beam([c-7,h+6.36+j*.38,-d],[c+7,h+6.36+j*.38,-d],.067,0x333e49,overhead)
  for(let k=-6;k<=6;k++)beam([c+k,h+6,-d],[c+k,h+7.18,-d],.055,0x242e34,overhead)
  flush(d)
 }
 const shade=new T.MeshBasicMaterial({color:0x211b25,transparent:true,opacity:.43,depthWrite:false,side:T.DoubleSide,map:tex(64,16,g=>{
  const f=g.createLinearGradient(0,0,64,0)
  f.addColorStop(0,'#ffffff00');f.addColorStop(.5,'#fff');f.addColorStop(1,'#ffffff00');g.fillStyle=f;g.fillRect(0,0,64,16)
 })})
 for(const r of streetRails)if(!r.kind)strip(shade,-r.b,-r.a,r.x-lane(-r.b)-.69,r.x-lane(-r.b)-.27,r.h2-.61,r.h1-.61,0xffffff)
 for(let d of [11,208,310,516,600]){
  const c=lane(d),h=grade(d),t=d===600?0:.5
  for(let s of [-1,1])beam([c+5*s,h,-d],[c+5*s,h+6.5,-d],.17,0x252e36)
  quad(sign,[c-5,h+5,-d],[c+5,h+5,-d],[c+5,h+6.5,-d],[c-5,h+6.5,-d],0xffffff,[0,t,1,t+.5])
  flush(d)
  for(let i=0;i<20;i++)strip(solid,d,d+.42,i*.5-5,i*.5-4.5,h+.025,grade(d+.42)+.025,i%2?0xf5edda:0x333330)
  quad(mist,[c-8,h,-d-17],[c-2,h,-d-17],[c+8,h+12,-d-21],[c+5,h+12,-d-21])
 }
 flush()
 // Wet patches trace a reflected view ray into the roadside facade plane.
 const wet=new T.ShaderMaterial({uniforms:{atlas:{value:walls}},transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`varying vec3 pos;varying vec2 st;void main(){pos=position;st=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D atlas;varying vec3 pos;varying vec2 st;
 void main(){
 vec3 r=reflect(normalize(pos-cameraPosition),normalize(vec3(0.,1.,-.145)));
 float t=4.2/max(.03,abs(r.x));
 vec2 uv=fract(vec2((pos.z+r.z*t)/8.,(r.y-.145*r.z)*t/8.));
 float f=length((st-.5)*2.)+.07*sin(50.*st.x+sin(st.y*17.));
 vec3 c=mix(texture2D(atlas,uv*.48+.01).rgb,vec3(.58,.78,.89),smoothstep(5.,10.,(r.y-.145*r.z)*t));
 gl_FragColor=vec4(c,.46*(1.-smoothstep(.72,1.,f)));
 #include <colorspace_fragment>
 }`})
 for(let d=4;d<600;d+=100)if(!reserved(d,-1))strip(wet,d,d+6,-4.7,-1.4,grade(d)+.024,grade(d+6)+.024,0xffffff)
 flush()
 const simple=new Map()
 for(const m of [road,face,solid,steel,sign,overhead]){
  simple.set(m,new T.MeshBasicMaterial({map:m.map,vertexColors:true,side:T.DoubleSide,color:m===solid?0xbdb6b0:0xffffff}))
 }
 for(const child of root.children)child.userData.full=child.material
 let lite
 function quality(low){
  if(low===lite)return
  lite=low
  for(const child of root.children){
   const m=child.userData.full
   child.material=low&&simple.has(m)?simple.get(m):m
   child.visible=!low||m!==wet&&m!==mist
  }
 }
 function clearView(distance){
  for(const {mesh,at} of crossings)mesh.visible=at>distance+2&&at<distance+115
 }
 return {root,sky,light,skin,original,quality,clearView}
}
