(()=>{
let save={}
try{save=JSON.parse(localStorage.guardKitties)||{}}catch{}
const look=save.look||[],pick=(s,i)=>'#'+(s.split(' ')[look[i]||0]||s.split(' ')[0])
document.querySelector('h1').textContent=save.cats?.[0]?.name||'Pepper'
const coat=pick('797986 f6f3ed ec9339 b38663 c093ee f49bbe 75dec2 7cbeff 414257',0),eye=pick('ba6326 2099ff 21cb94 f9ac22 9e65ff ff5086 8ae6ff 73a92c 96bed2',1),band=pick('47434c e52230 21baa6 935aca f4a921 e2448a 367ae7 307749 fff0c7',3)
let R
try{R=new THREE.WebGLRenderer({canvas:document.querySelector('canvas'),alpha:true,antialias:true})}catch{hint.textContent='3D needs WebGL. Tap Game to return.';return}
const T=THREE,S=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.1,60),V=(...v)=>new T.Vector3(...v),pi=Math.PI,sin=Math.sin,cos=Math.cos
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
S.add(new T.HemisphereLight(0xfff8e9,0xffdcc9,1.65))
function light(color,n,x,y,z){let l=new T.DirectionalLight(color,n);l.position.set(x,y,z);S.add(l);return l}
const sun=light(0xffedd9,2.25,-4,7,5);sun.castShadow=true;sun.shadow.mapSize.set(768,768);Object.assign(sun.shadow.camera,{left:-3,right:3,top:4,bottom:-3});sun.shadow.normalBias=.018
light(0xffefce,3,2,3,-4);light(0xc1e6ff,.55,4,1,3)
const cream='#fff1da',ink='#291c2b',pink='#fa8b95',gold='#ffbc36',sphere=new T.SphereGeometry(1,32,24)
function joint(parent,x=0,y=0,z=0){let b=new T.Bone();parent.add(b);b.position.set(x,y,z);return b}
function mesh(parent,geo,col,x,y,z,extra={}){
 let m=new T.Mesh(geo,new T.MeshStandardMaterial({color:col,roughness:.75,...extra}));parent.add(m);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m}
function ball(parent,col,x,y,z,a,b,c,extra){let m=mesh(parent,sphere,col,x,y,z,extra);m.scale.set(a,b,c);return m}
function line(parent,col,points,r){return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),20,r,7,false),col,0,0,0)}
function fluff(parent,rx,ry,rz,n){
 let pts=[],cs=[],tone=new T.Color(coat)
 for(let i=0;i<n;i++){
 let y=Math.random()*2-1,t=Math.random()*pi*2,q=Math.sqrt(1-y*y),x=q*cos(t),z=q*sin(t)
 if(z>.42&&y<.55)continue
 let l=.014+Math.random()*.033,h=tone.clone().multiplyScalar(.76+Math.random()*.8)
 pts.push(x*rx*.99,y*ry*.99,z*rz*.99,x*(rx+l),y*(ry+l)-.018,z*(rz+l))
 cs.push(h.r,h.g,h.b,h.r*1.35,h.g*1.35,h.b*1.35)}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cs,3))
 parent.add(new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.45,depthWrite:false})))}
const cat=joint(S),chest=joint(cat,0,.84,0),head=joint(chest,0,1.15,.14),ears=[],eyes=[],arms=[],legs=[]
const torso=ball(chest,coat,0,0,0,.65,.81,.62);const bib=ball(chest,cream,0,-.03,.34,.47,.65,.36)
ball(head,coat,0,0,0,1.01,.85,.83);fluff(head,1.01,.85,.83,10500)
const dark=new T.Color(coat).multiplyScalar(.42)
for(let s of [-1,1]){
 let ear=joint(head,.62*s,.49,-.035);ears.push(ear);ear.name='ear'
 for(let inner of [false]){
 let geo=new T.ConeGeometry(.36,.72,48,24)
 geo.scale(1,1,.57)
 let tint=[];for(let i=0;i<geo.attributes.position.count;i++){const u=geo.attributes.position.getY(i),v=geo.attributes.position.getZ(i);tint.push(...new T.Color(u>-.21&&v>(.36-u)*.19+.016?pink:coat).toArray())}geo.setAttribute("color",new T.Float32BufferAttribute(tint,3));let e=mesh(ear,geo,"white",0,.2,0,{vertexColors:true});e.rotation.z=-s*.35;e.rotation.x=-.13}
 let socket=joint(head,.405*s,-.028,.697);socket.rotation.y=s*.31;socket.name='eyes'
 ball(socket,ink,0,0,0,.249,.282,.14)
 let iris=joint(socket,0,0,.032);eyes.push({socket,iris})
 ball(iris,look[1]===8?(s<0?'#51cbff':gold):eye,0,0,0,.23,.256,.14,{roughness:.2})
 ball(iris,'#160f20',0,.022,.048,.185,.218,.122,{roughness:.13})
 for(let [x,y,r] of [[-.066,.117,.049],[.083,.063,.021]])ball(iris,'white',x,y,.156,r,r,r,{emissive:0xffffff})
 ball(head,cream,s*.145,-.26,.753,.218,.154,.122)
 for(let k=0;k<3;k++){
 line(head,'#fff5df',[[s*.255,-.25-k*.03,.81],[s*.61,-.24-k*.052,.814],[s*(1.04-.055*k),-.18-k*.105,.73]],.005)
 ball(head,dark,s*(.76-.03*k),-.17-k*.098,.448,.128,.032,.035).rotation.y=s*.78}
 line(head,ink,[[0,-.24,.878],[s*.083,-.302,.872],[s*.163,-.278,.874]],.011)
 let leg=joint(cat,s*.48,.43,-.12);legs.push(leg);ball(leg,coat,0,-.14,.17,.177,.215,.19);ball(leg,coat,0,0,0,.347,.425,.48);ball(leg,cream,s*.085,-.279,.37,.206,.152,.29)
 let arm=joint(chest,s*.31,.19,.411);arms.push(arm);arm.name='paw'
 ball(arm,coat,0,-.44,.075,.181,.525,.192)
 ball(arm,cream,0,-.862,.186,.214,.169,.253)
 for(let j=-1;j<=1;j++)ball(arm,cream,j*.107,-.882,.326,.088,.105,.113)
 ball(arm,pink,0,-1.022,.18,.089,.013,.085)
 for(let j=-1;j<=1;j++)ball(arm,pink,j*.086,-.992,.296,.033,.02,.039)
}
for(let i=-1;i<=1;i++){
 let stripe=ball(head,dark,.18*i,.583,.567,.057,.212,.03);stripe.rotation.x=-.84;stripe.rotation.z=i*.25}
let nose=ball(head,pink,0,-.181,.876,.083,.056,.048,{roughness:.26});nose.name='nose'
const collar=mesh(chest,new T.TorusGeometry(.588,.095,18,60),band,0,.411,.035);collar.rotation.x=pi/2
let bell=joint(chest,0,.398,.693);ball(bell,gold,0,-.108,.016,.123,.126,.092,{metalness:.42,roughness:.24});ball(bell,ink,0,-.14,.105,.02,.024,.012)
const tailGeo=new T.CylinderGeometry(.119,.155,1.85,18,40),idx=[],weights=[],cols=[]
tailGeo.translate(0,.925,0)
for(let i=0;i<tailGeo.attributes.position.count;i++){
 let v=Math.max(0,tailGeo.attributes.position.getY(i)/1.85*10),j=Math.min(9,Math.floor(v))
 idx.push(j,j+1,0,0);weights.push(1-v+j,v-j,0,0)
 let color=v>8.55?new T.Color(cream):Math.floor(v*1.3)%2?dark:new T.Color(coat);cols.push(...color.toArray())}
tailGeo.setAttribute('skinIndex',new T.Uint16BufferAttribute(idx,4));tailGeo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));tailGeo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
let tail=new T.SkinnedMesh(tailGeo,new T.MeshStandardMaterial({vertexColors:true})),bones=[]
cat.add(tail);tail.position.set(.24,.21,-.45);tail.castShadow=true;tail.frustumCulled=false
for(let i=0;i<=10;i++)bones.push(joint(i?bones[i-1]:tail,0,i?.185:0,0))
cat.updateMatrixWorld(true);tail.bind(new T.Skeleton(bones));ball(bones[10],cream,0,0,0,.12,.12,.12)
let mat=mesh(S,new T.CylinderGeometry(3.4,3.43,.09,88),'#479e99',0,-.045,0)
for(let r of [3.14,3.21])mesh(S,new T.TorusGeometry(r,.012,8,100),'#ffe8a8',0,.004,0).rotation.x=pi/2
let shade=ball(cat,'#462c37',0,.009,0,.92,.012,.72,{transparent:true,opacity:.23});shade.castShadow=false
let angle=0,yaw=0,pitch=.09,focus=false,blend=0,x=0,y=0,down,until=0,blink=2,raise=-10,petAt=-10,side=0,last=0,earAt=-10
const canvas=R.domElement,ray=new T.Raycaster(),now=()=>performance.now()/1000
function resize(){R.setPixelRatio(Math.min(devicePixelRatio,1.65));R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
resize();addEventListener('resize',resize)
function tell(msg){hint.textContent=msg;until=now()+2.5}
wave.onclick=()=>{choose("sit");side=1-side;raise=now();tell('High five!')}
zoom.onclick=()=>{focus=!focus;zoom.textContent=focus?'Full view':'Close up'}
front.onclick=()=>{choose("sit");angle=0;pitch=.09;focus=false;zoom.textContent='Close up'}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);down=[e.clientX,e.clientY,angle,pitch]}
canvas.onpointermove=e=>{
 x=e.clientX/innerWidth*2-1;y=1-e.clientY/innerHeight*2;last=now()
 if(down){angle=down[2]+(e.clientX-down[0])*.011;pitch=Math.max(-.025,Math.min(.46,down[3]+(e.clientY-down[1])*.003))}}
canvas.onpointercancel=()=>down=null
canvas.onpointerup=e=>{
 if(!down)return
 let tap=Math.hypot(e.clientX-down[0],e.clientY-down[1])<10;down=null;if(!tap)return
 ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam)
 let obj=ray.intersectObject(cat,true).find(h=>h.object.isMesh)?.object
 if(!obj)return
 while(obj&&!obj.name)obj=obj.parent
 if(obj?.name==="paw"){choose("sit");side=arms.indexOf(obj);raise=now();tell('High five!')}
 else if(obj?.name==='ear'){earAt=now();tell('Ear scratches!')}
 else{petAt=now();tell(obj?.name==='nose'?'Boop!':'Prrrr…')}}
let previous=now()
let action='sit',walking=0,sleeping=0,phase=0,orbit=0,heading=0
const actions={walk:document.getElementById('walk'),sit:document.getElementById('sit'),sleep:document.getElementById('nap')}
function choose(k){
 action=k
 for(let [key,b] of Object.entries(actions))b.setAttribute('aria-pressed',key===k)
 if(k!=='sit'){raise=-10;focus=false;zoom.textContent='Close up'}
 tell(k==='walk'?'Out for a stroll':k==='sleep'?'Sweet dreams…':'Ready for a cuddle')
}
for(let [key,b] of Object.entries(actions))b.onclick=()=>choose(key)
actions.sit.setAttribute('aria-pressed','true')
const rear=legs.map((l,i)=>ball(cat,coat,0,0,0,.168,.29,.166))
function locomotion(dt,t){
 const k=1-Math.exp(-4.3*dt)
 walking+=((action==='walk'?1:0)-walking)*k
 sleeping+=((action==='sleep'?1:0)-sleeping)*k
 let w=walking,d=sleeping
 phase+=dt*7.2*w
 orbit+=dt*.81*w
 heading+=Math.atan2(sin(orbit+w*pi/2-heading),cos(orbit+w*pi/2-heading))*k
 if(action!=='walk')heading+=Math.atan2(sin(-heading),cos(-heading))*k*3
 const rad=1.38*w
 cat.position.set(rad*sin(orbit+yaw),0,rad*cos(orbit+yaw))
 cat.rotation.y=yaw+heading
 torso.rotation.x=1.55*w+1.15*d
 torso.scale.y=.81+.19*w
 bib.position.set(0,-.03-.18*w,.34+.15*w)
 chest.position.y=.84+.012*sin(3*t)+w*(.18+.038*cos(phase*2))-.27*d
 head.position.set(0,1.15-.52*w-.79*d,.14+.69*w+.48*d)
 collar.position.set(0,.411-.14*w-.24*d,.035+.42*w)
 bell.position.set(0,.398-.13*w-.32*d,.693+.21*w)
 tail.position.set(.24,.21+.77*w,-.45-.41*w)
 shade.scale.z=.72+.39*w
 for(let i=0;i<2;i++){
 let s=i?1:-1,u=phase+i*pi,v=u+pi*.87
 let fl=w*Math.max(0,sin(u))*.17,rl=w*Math.max(0,sin(v))*.17
 let arm=arms[i],leg=legs[i]
 arm.position.set(s*.31,1.03-chest.position.y+fl-.025*w-.62*d,.411+.085*w+.1*d)
 arm.rotation.x=.235*w*cos(u)-.93*d
 arm.rotation.z=0
 leg.position.set(s*(.48-.156*w),.43+.397*w-.067*d,-.12-.45*w-.18*d)
 let foot=leg.children[2]
 foot.position.set(s*.085*(1-w),.151-leg.position.y+rl,.37*(1-w)+w*(.084-.235*cos(v)))
 let shin=rear[i],end=foot.position.clone().add(leg.position)
 let mid=end.clone().lerp(leg.position,.5)
 shin.position.copy(mid);shin.scale.y=end.distanceTo(leg.position)*.57
 shin.quaternion.setFromUnitVectors(V(0,1,0),end.sub(leg.position).normalize())
 }
}
function draw(){
 requestAnimationFrame(draw)
 let t=now(),dt=Math.min(.08,t-previous);previous=t
 if(t>until)hint.textContent='Drag to rotate · Touch ears, paws or nose'
 let ease=1-Math.exp(-10*dt);yaw+=(angle-yaw)*ease;locomotion(dt,t);blend+=(Number(focus)-blend)*ease
 let distance=Math.max(innerHeight<520?9:7.95,4.8/cam.aspect)*(1-.27*blend+walking*.5),center=1.36+.5*blend-.48*sleeping
 cam.position.set(cat.position.x*.63,center+distance*sin(pitch),distance*cos(pitch));cam.lookAt(cat.position.x*.63,center,cat.position.z*.63)
 let active=sleeping<.1&&t-last<2.5&&!down,tx=active?x*.36:.14*sin(t*.81),ty=active?y*.24:.055*sin(1.4*t)
 let pulse=(start,len)=>Math.pow(sin(pi*Math.min(1,(t-start)/len)),2)
 let affection=pulse(petAt,1.45),lift=pulse(raise,1.42)
 head.rotation.z=0
 head.rotation.y+=(tx-head.rotation.y)*ease;head.rotation.x+=(-ty-.18*affection-head.rotation.x)*ease
 head.rotation.z=.04*sin(t*1.6)+affection*.19+.29*sleeping+.035*walking*sin(phase)
 if(t>blink+.18)blink=t+2+Math.random()*3
 let shut=Math.max(Math.min(1,sleeping*1.6),t>blink?sin(pi*(t-blink)/.18):0,Math.min(1,affection*2))
 for(let i=0;i<2;i++){
 let s=i?1:-1
 ears[i].rotation.z=-s*(.03+.08*sin(t*2+i)+.33*pulse(earAt,.64)*sin(25*t)+.21*Math.pow(Math.max(0,sin(t*1.48+i*2)),28))
 eyes[i].socket.scale.y=1-.94*shut;eyes[i].iris.position.x=tx*.072;eyes[i].iris.position.y=ty*.09
 ears[i].rotation.z-=s*.2*sleeping
 let a=i===side?lift:0;arms[i].rotation.x-=a*1.72;arms[i].rotation.z=s*a*(.57+.15*sin(t*17))
 legs[i].rotation.y=s*(.03+.02*sin(t*2))
 }
 bell.rotation.z=.16*sin(t*2.1)+lift*.3
 bones.forEach((b,i)=>{b.rotation.z=i===0?-1.46+walking*1.32:i<5?.05:.315+.085*sin(t*2-i*.45);b.rotation.x=i===0?-.4-.92*walking:.09*sin(t*2.5-i*.45)})
 R.render(S,cam)}
draw()
})()
