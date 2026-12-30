const T=THREE,$=id=>document.getElementById(id),app=$('app'),scene=new T.Scene(),camera=new T.PerspectiveCamera(55,2,.035,115),V=T.Vector3,pi=Math.PI,sin=Math.sin,cos=Math.cos,clamp=(a,b,c)=>Math.max(b,Math.min(c,a)),mix=(a,b,f)=>a+(b-a)*f
function createRenderer(opt){try{return new T.WebGLRenderer(opt)}catch(e){$('intro').innerHTML='<h2>3D unavailable</h2><p>This browser could not start WebGL. Open in a browser with hardware acceleration enabled.</p>';throw e}}
const renderer=createRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
app.prepend(renderer.domElement)
function pixelLimit(w,h){return Math.min(devicePixelRatio,1.55,Math.sqrt(2050000/w/h))}
function resize(){let w=app.clientWidth,h=app.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(pixelLimit(w,h));renderer.setSize(w,h,false)}
resize();addEventListener('resize',resize)
scene.background=new T.Color(0xb3c6cf);scene.fog=new T.FogExp2(0xabc3d3,.014)
const fillLight=new T.HemisphereLight(0xe6f2ff,0xe6c0a0,1.75);scene.add(fillLight)
let sun=new T.DirectionalLight(0xffe4bf,2.05);sun.position.set(10,14,-7);scene.add(sun)
function tex(w,h,paint,rx=1,ry=1){let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
function mat(m,flat=false){if(m.isMaterial)return m;let a=m.isTexture?{map:m}:{color:m};return flat?new T.MeshBasicMaterial(a):new T.MeshLambertMaterial(a)}
const mats={},geo=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,12),steel=0x23303a,orange=0xff5417
function mesh(g,c,x,y,z,p=scene){let m=new T.Mesh(g,c.isMaterial?c:mats[c]??=mat(c));m.position.set(x,y,z);p.add(m);return m}
function box(x,y,z,w,h,d,c,p){let o=mesh(geo,c,x,y,z,p);o.scale.set(w,h,d);return o}
function egg(x,y,z,w,h,d,c,p){let o=mesh(ball,c,x,y,z,p);o.scale.set(w,h,d);return o}
function group(p,x=0,y=0,z=0){let o=new T.Group();o.position.set(x,y,z);p.add(o);return o}
function beam(a,b,r,c,p=scene){let v=new V(...b).sub(new V(...a)),m=box(...a,r,r,v.length(),c,p);m.position.addScaledVector(v,.5);m.quaternion.setFromUnitVectors(new V(0,0,1),v.normalize());return m}
function noise(g,w,h,n){let im=g.getImageData(0,0,w,h);for(let i=0;i<im.data.length;i+=4){let k=(Math.random()-.5)*n;for(let j=0;j<3;j++)im.data[i+j]+=k}g.putImageData(im,0,0)}
let wood=mat(tex(512,512,(g,w,h)=>{g.fillStyle='#c89160';g.fillRect(0,0,w,h);for(let i=0;i<2500;i++){g.fillStyle=Math.random()<.5?'#41230d12':'#ffeac61a';g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,Math.random()*125)}for(let i=0;i<512;i+=128){g.fillStyle='#48271688';g.fillRect(i,0,1.5,h);for(let j=6;j<h;j+=32)g.fillRect(i+5,j,2,2)}g.fillRect(0,0,w,2);noise(g,w,h,14)}))
let floor=mat(tex(1024,1024,(g,w,h)=>{g.fillStyle='#8d9395';g.fillRect(0,0,w,h);for(let i=0;i<16000;i++){g.fillStyle=i%2?'#00000005':'#ffffff06';g.beginPath();g.arc(Math.random()*w,Math.random()*h,Math.random()*19,0,7);g.fill()}g.fillStyle='#424548';g.fillRect(0,0,2,h);g.fillRect(0,0,w,2);for(let i=0;i<80;i++){g.strokeStyle='#17232d12';g.lineWidth=Math.random()*3;g.beginPath();g.arc(Math.random()*w,Math.random()*h,300+Math.random()*450,0,Math.random()*7);g.stroke()}noise(g,w,h,33)},8,6))
function plane(x,y,z,w,h,c,rot=-pi/2,p=scene){let o=mesh(new T.PlaneGeometry(w,h),c,x,y,z,p);o.rotation.x=rot;return o}

let dark=mat(0x0e141a,true);dark.transparent=true;dark.opacity=.18;dark.depthWrite=false
let glow=mat(0xfff9dd,true),glass=mat(tex(256,256,(g,w,h)=>{let f=g.createLinearGradient(0,0,40,h);f.addColorStop(0,'#b6d7e6');f.addColorStop(1,'#fffef1');g.fillStyle=f;g.fillRect(0,0,w,h);noise(g,w,h,12)}),true)
let wall=mat(tex(512,512,(g,w,h)=>{g.fillStyle='#65717a';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=16){g.fillStyle='#0003';g.fillRect(i,0,5,h);g.fillStyle='#fff2';g.fillRect(i+5,0,2,h)}noise(g,w,h,16)}))
let sign=(str,bg,fg)=>mat(tex(512,512,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font='bold 360px Arial';g.textAlign='center';g.fillText(str,256,390,470);g.fillRect(25,432,460,12);g.font='bold 48px Arial';g.fillText('B A Y   /   B R K',256,80);noise(g,w,h,16)}))
const num=sign('04','#ef4913','#151b22'),alt=sign('///','#15212a','#f1e7d9')
let ramps=[],rails=[]
function ramp(x1,x2,z1,z2,fn,n=24,material=wood){
 ramps.push({x1,x2,z1,z2,fn})
 let pos=[],uv=[],idx=[]
 for(let i=0;i<=n;i++){let f=i/n,z=mix(z1,z2,f),y=fn(f);pos.push(x1,y,z,x2,y,z,x1,-.03,z,x2,-.03,z);uv.push(0,f*1.5,(x2-x1)/5,f*1.5,0,0,0,0)
 if(i<n){let a=i*4;idx.push(a,a+4,a+1,a+1,a+4,a+5,a,a+2,a+4,a+4,a+2,a+6,a+1,a+5,a+3,a+3,a+5,a+7)}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();material.side=T.DoubleSide;mesh(g,material,0,0,0)
 for(let x of [x1,x2])plane(x,.006,(z1+z2)/2,.6,z2-z1,dark)
}
function rail(x,a,b,h1,h2,c=0xffae0d){rails.push({x,a,b,h1,h2});beam([x,h1,a],[x,h2,b],.094,c);for(let f of [.04,.5,.96]){let z=mix(a,b,f),y=mix(h1,h2,f);box(x,y/2,z,.085,y,.085,c);box(x,.036,z,.41,.06,.16,steel)}plane(x-.14,.012,(a+b)/2,.14,b-a,dark)}
function half(x1,x2,z,dir,r){
 let end=z+dir*r,h=r*.96
 ramp(x1,x2,Math.min(z,end),Math.max(z,end),f=>h*(1-Math.sqrt(1-Math.pow((dir>0?1-f:f)*.999,2))))
 box((x1+x2)/2,h/2,z-dir*.84,x2-x1,h,1.68,wood)
 box((x1+x2)/2,h,z,x2-x1,.11,.12,steel)
 box((x1+x2)/2,h-.2,z-dir*1.69,x2-x1,.22,.04,orange)
 for(let x of [x1+.24,x2-.24])box(x,h+.54,z-dir*1.45,.08,1.1,.08,steel)
 box((x1+x2)/2,h+1.08,z-dir*1.45,x2-x1,.08,.08,steel)
}
function classicCourse(){
half(15,33,2,1,4.2);for(let [a,b] of [[35,40],[41,46]]){
 half(a,b,8,1,2.7);half(a,b,24,-1,2.7)
 for(let lip of [8,24])box((a+b)/2,2.62,lip,b-a,.084,.12,0xffb61b)
}
for(let dir of [1,-1])for(let i=0;i<8;i++){
 let stripe=plane(40.5,.016,dir>0?7+i*.52:25-i*.52,.86,.225,i%2?0xffaa14:steel)
 stripe.rotation.z=.19
}
ramp(20,25.5,25,32,f=>f*1.6,1);box(22.75,.8,34,5.5,1.6,4,wood)
rail(26,12,20,.46,.46)
half(4,13,2,1,3.2);ramp(4,13,5.2,8,f=>f*1.1,1);box(8.5,.55,10,9,1.1,4,wood)
for(let i=0;i<5;i++)box(7,(5-i)*.11,12.42+i*.84,6,(5-i)*.22,.84,0x9b9c9c)
ramp(10,13,12,16.2,f=>1.1*(1-f),1);rail(8.6,11.5,16.7,1.62,.52)
box(9,.14,29,7,.28,3,0xa5a49b);for(let x of [5.5,12.5])box(x,.26,29,.08,.08,3,steel)
ramp(34,43,26,29,f=>f*.85,1);ramp(34,43,32,35,f=>(1-f)*.85,1)
for(let z of [29,32])box(38.5,.425,z,9,.85,.06,steel)
for(let x of [1.8,46.2])for(let z of [3,33]){box(x,1,z,2,2,2,wood);for(let i of [-.9,.9])box(x+i,1,z,.11,2.05,2.05,steel)}
}
function ground(x,z){
 if(typeof street!=="undefined"&&street)return streetFloor(x,z)
 if(outdoor||hall)return poolHeight(x,z)
 for(let r of ramps)if(x>=r.x1&&x<=r.x2&&z>=r.z1&&z<=r.z2)return r.fn((z-r.z1)/(r.z2-r.z1))
 if(x>=20&&x<=25.5&&z>32)return 1.6
 if(x>=4&&x<=13&&z<2)return 3.072
 if(x>=15&&x<=33&&z<2)return 4.032
 if(x>=35&&x<=46&&(x<=40||x>=41)&&((z<8&&z>6.32)||(z>24&&z<25.68)))return 2.592
 if(x>=4&&x<=13&&z>=8&&z<12)return 1.1
 if(x>=4&&x<=10&&z>=12&&z<16.2)return .22*(5-Math.floor((z-12)/.84))
 if(x>=5.5&&x<=12.5&&z>=27.5&&z<=30.5)return .28
 return 0
}
// Batch
const rider=buildRider(T),pose=rider.pose
let guy=rider.mesh,cyclist=null
scene.add(guy)
let shadowMat=mat(tex(128,128,g=>{let f=g.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,'#000c');f.addColorStop(1,'#0000');g.fillStyle=f;g.fillRect(0,0,128,128)}),true);shadowMat.transparent=true;shadowMat.depthWrite=false
let shadow=plane(0,0,0,1.16,1.9,shadowMat)
let contactInk=mat(tex(128,256,g=>{
 for(let x of [44,84])for(let y of [64,192]){
  let f=g.createRadialGradient(x,y,0,x,y,32);f.addColorStop(0,'#101017e6');f.addColorStop(.4,'#11131a6b');f.addColorStop(1,'#11131a00')
  g.fillStyle=f;g.fillRect(x-32,y-32,64,64)
 }
}),true)
contactInk.transparent=true;contactInk.depthWrite=false
const contactPatch=plane(0,0,.003,.57,1.03,contactInk,0,shadow)
function titleScene(t){
 shadow.visible=false;guy.position.set(26,outdoor?6.2:2.6,15);guy.rotation.set(-.35,-.49,.56,'YXZ')
 if(truck){
  guy.position.set(24,outdoor?6.3:2.7,18);guy.rotation.set(.13,-2.21,-.12,'YXZ')
  wildfire.drive({t,travel:t*2,steer:.14,shock:.3*sin(t*2),burn:.77})
  camera.fov=41;camera.updateProjectionMatrix()
  camera.position.set(24+.26*sin(.65*t),guy.position.y+1.67,18+Math.max(7.16,11.71/camera.aspect))
  camera.lookAt(24,guy.position.y+.9,18);camera.rotateY(.166*camera.aspect)
  return
 }
 if(hobby){
  guy.position.set(24,2.45,18);guy.rotation.set(.03,-2.34,-.085,'YXZ')
  const showcase=sin(t*.86)
  cowgirl.ride({t,style:showcase>0?1:0,hold:Math.min(1,Math.abs(showcase)*3),air:.56,c:.26,travel:t})
  camera.fov=41;camera.updateProjectionMatrix()
  camera.position.set(24+.06*sin(t),3.58,18+Math.max(4.04,5.72/camera.aspect))
  camera.lookAt(24,3.56,18);camera.rotateY(.163*camera.aspect)
  return
 }
 if(bmx){
  guy.rotation.set(.25,-.85,-.14,'YXZ')
  cyclist.bike.cockpit(false)
  cyclist.bike.ride({c:.56,style:4,hold:.48,travel:t,pedal:.16,air:.82})
  camera.fov=47;camera.updateProjectionMatrix()
  camera.position.set(28.55+.08*sin(t),guy.position.y+.94,16.65)
  camera.lookAt(26,guy.position.y+.83,15);camera.rotateY(.31*camera.aspect/1.86)
  return
 }
 pose(.98,.3,1,1,0,0,-.2,0,0)
 camera.fov=48;camera.updateProjectionMatrix()
 camera.position.set(27.55+.07*sin(t*.35),outdoor?6.13:2.34,16.68);camera.lookAt(25.96,outdoor?6.8:3.19,15);camera.rotateY(.332*camera.aspect/1.86);camera.rotateZ(-.105)
}
// World-space approach cues stay on the obstacle when the camera moves.
const guide=group(scene),guideInk=mat(0xffdf65,true),guideEdge=mat(0x202b30,true)
guide.visible=false
for(let n=0;n<3;n++)for(let side of [-1,1]){
 let z=n*.54
 beam([0,0,z],[side*.58,0,z+.32],.16,guideEdge,guide)
 beam([0,.05,z],[side*.58,.05,z+.32],.105,guideInk,guide)
}
const railHalo=mesh(new T.TorusGeometry(.46,.048,8,32),guideInk,0,0,0)
railHalo.rotation.x=pi/2;railHalo.visible=false
const railLine=box(0,0,0,.15,.15,1,guideInk);railLine.visible=false
function hideTargets(){touchdown.visible=false;guide.visible=railHalo.visible=railLine.visible=false}
// A small landing marker on the face shows where the current carve will return.
const touchdown=group(scene)
touchdown.visible=false
const trimInk=mat(0x52ffe1,true)
for(let side of [-1,1]){
 beam([.8*side,0,-.32],[.8*side,0,.32],.085,trimInk,touchdown)
 for(let edge of [-1,1])beam([.8*side,0,.32*edge],[.51*side,0,.32*edge],.085,trimInk,touchdown)
}
