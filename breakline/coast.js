// Pacific Bowl. Build the outdoor scene once and switch the environment group.
let outdoor=true
const warehouse=group(scene),coast=group(scene)
for(let item of [...scene.children])if(item!==warehouse&&item!==coast&&!item.isLight&&item!==guy&&item!==shadow&&item!==guide&&item!==railHalo&&item!==railLine&&item!==touchdown)warehouse.add(item)
const indoorFog=scene.fog,indoorSky=scene.background
let sky=tex(8,512,(g,w,h)=>{let grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#1776b9');grad.addColorStop(.36,'#79c8ee');grad.addColorStop(.5,'#ffe9c7');grad.addColorStop(1,'#66bdd9');g.fillStyle=grad;g.fillRect(0,0,w,h)})
let skyM=mat(sky,true);skyM.side=T.BackSide;skyM.fog=false
const dome=mesh(new T.SphereGeometry(100,36,20),skyM,24,0,18,coast)
let plaster=mat(tex(512,512,(g,w,h)=>{
 g.fillStyle='#e0e0d6';g.fillRect(0,0,w,h)
 g.strokeStyle='#49566210';g.lineWidth=1.3
 for(let i=0;i<47;i++){g.beginPath();g.arc(Math.random()*w,Math.random()*h,Math.random()*160+100,i,i+1.3);g.stroke()}
 g.fillStyle='#828f8c66';g.fillRect(0,0,w,1);g.fillRect(0,0,1,h);noise(g,w,h,17)
}))
plaster.side=T.DoubleSide
function sheet(cols,rows,vertex,material){
 let pos=[],uv=[],idx=[],colors=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  let [X,Y,Z,u,v,col]=vertex(i,j)
  pos.push(X,Y,Z);uv.push(u,v)
  if(col)colors.push(...col)
  let a=j*(cols+1)+i,b=a+cols+1
  if(i<cols&&j<rows)idx.push(a,b,a+1,a+1,b,b+1)
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 if(colors.length){g.setAttribute('color',new T.Float32BufferAttribute(colors,3));material.vertexColors=true}
 g.setIndex(idx);g.computeVertexNormals();material.side=T.DoubleSide
 return mesh(g,material,0,0,0,coast)
}
sheet(128,304,(i,j)=>{
 let X=8+i/4,Z=-20+j/4,y=features(X,Z)
 let hip=(X<21&&Z>24&&Z<35||X>26&&Z<7)&&y>.12
 let stripe=Math.abs(X-24)<.12&&Z>=-1&&Z<=36,step=Math.abs(X-15)<4.5&&Z>=15&&Z<=21&&j%4===0
 let tint=hip?[.94,.43,.23]:[.42,.78,.88],alpha=hip?clamp(y*1.35,0,1):clamp(-y*1.6,0,1)
 let col=stripe||step?[.12,.3,.33]:tint.map(t=>mix(1,t,alpha))
 if(rim(X,Z).r>15.15)y=-.04
 return [X,y,Z,X/5,Z/5,col]
},plaster)
function edge(i,r){
 let t=i%240
 if(t<=60)return [24+r,-4+t*44/60]
 if(t<=120)return [24+r*cos(pi*(t-60)/60),40+r*sin(pi*(t-60)/60)]
 if(t<=180)return [24-r,40-(t-120)*44/60]
 return [24-r*cos(pi*(t-180)/60),-4-r*sin(pi*(t-180)/60)]
}
let tile=mat(tex(256,256,(g,w,h)=>{g.fillStyle='#008a9b';g.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.fillStyle=['#00758d','#008895','#178b94','#087988'][(i*i+j*3+i*j)%4];g.fillRect(i*32,j*32,31,31)}g.fillStyle='#fff5d9';g.fillRect(0,32,w,20);g.fillRect(0,207,w,20)}))
for(let [lo,hi,m,count] of [[0,1.38,plaster,20],[1.38,pi/2,tile,6]]){
 sheet(240,count,(i,j)=>{let a=mix(lo,hi,j/count),r=15+5*sin(a),[X,Z]=edge(i,r);return [X,4.6*(1-cos(a)),Z,i/(m===tile?1.3:6),j/count,m===tile?null:[.89,.99,1]]},m)
}
sheet(240,1,(i,j)=>{let [X,Z]=edge(i,20+j*16);return [X,4.6,Z,i/6,j*3,[1,.88,.74]]},plaster)
let lip=mat(0xe8eee2)
for(let i=0;i<240;i++){let [a,b]=edge(i,20),[c,d]=edge(i+1,20);beam([a,4.62,b],[c,4.62,d],.16,lip,coast)}
for(let r of coastRails){
 beam([r.x,r.h1,r.a],[r.x,r.h2,r.b],.113,0xffad0f,coast)
 let count=Math.ceil((r.b-r.a)/3)
 for(let n=0;n<=count;n++){
  let f=n/count,Z=mix(r.a,r.b,f),Y=mix(r.h1,r.h2,f)
  box(r.x,Y/2,Z,.09,Y,.09,steel,coast);box(r.x,features(r.x,Z)+.02,Z,.42,.04,.16,steel,coast)
 }
 if(r.x!==15)plane(r.x-.23,.024,(r.a+r.b)/2,.105,r.b-r.a,dark,-pi/2,coast)
}
for(let j of [-2,1])box(15,1.08,j,5.2,.07,.14,0xff922b,coast)
for(let j of [13,17])box(33,1.34,j,6,.07,.14,0xff922b,coast)
for(let j=15;j<=20;j++)box(15,(21-j)*.25,j+.02,6.42,.045,.075,0x304f59,coast)
let leaves=mat(0x377852);leaves.side=T.DoubleSide
function palm(X,Z,h,n){
 let offset=1.4*cos(n)
 beam([X,4.6,Z],[X+offset,4.6+h,Z],.27,0x8d6652,coast)
 for(let j=0;j<11;j++){
  let a=j*2.4+n,len=3.1+sin(j*n)*.65
  for(let k=0;k<4;k++){
   let pt=t=>[X+offset+cos(a)*len*t,4.6+h+sin(t*pi)*1.32+t*(j%3-1.45),Z+sin(a)*len*t]
   let b=beam(pt(k/4),pt((k+1)/4),.2, j%3===0?0x46845c:0x215d4b,coast);b.scale.x=[.35,.68,.5,.2][k];b.scale.y=.095
  }
 }
}
for(let i=0;i<19;i++){let [X,Z]=edge((i*13+6)%240,23+2*cos(i));palm(X,Z,6+2.3*cos(i*3.7),i+.5)}
for(let i=0;i<20;i++){
 let [X,Z]=edge(i*12,48+6*sin(i*3))
 let h=4+12*(.5+.5*cos(i*1.65))
 box(X,4+h/2,Z,9,h,8,0xc5b9ab,coast)
 for(let k=0;k<h-1;k+=2.1)box(X,5+k,Z,9.08,.81,8.1,0x658596,coast)
}
let banner=mat(tex(1024,256,(g,w,h)=>{g.fillStyle='#073e48';g.fillRect(0,0,w,h);g.fillStyle='#ff813f';g.fillRect(0,0,w,12);g.fillStyle='#fffbe6';g.font='italic 900 111px Arial';g.textAlign='center';g.fillText('PACIFIC  BOWL',512,165)}))
for(let i of [90,210,30,150]){
 let [X,Z]=edge(i,22.7),[a,b]=edge(i+1,22.7),q=group(coast,X,4.6,Z);q.rotation.y=Math.atan2(Z-18,X-24)+pi/2
 if(i%120===30)q.rotation.y=i===30?-pi/2:pi/2
 box(0,1.65,0,10,2.5,.17,banner,q)
 for(let x0 of [-4,4])box(x0,.57,0,.14,1.14,.14,steel,q)
}
let outdoorBatches=new Map()
coast.updateMatrixWorld()
coast.traverse(m=>{if(m.geometry===geo){if(!outdoorBatches.has(m.material))outdoorBatches.set(m.material,[]);outdoorBatches.get(m.material).push(m)}})
for(let [m,list] of outdoorBatches){let ins=new T.InstancedMesh(geo,m,list.length);list.forEach((o,i)=>{ins.setMatrixAt(i,o.matrixWorld);o.removeFromParent()});coast.add(ins)}
function setPark(isCoast){
 outdoor=isCoast;warehouse.visible=!outdoor;coast.visible=outdoor
 setupBowl(!outdoor);rails=outdoor?coastRails:bayRails
 scene.fog=outdoor?new T.FogExp2(0xffe9d2,.012):new T.FogExp2(0x93a3b2,.0108)
 scene.background=outdoor?new T.Color(0x7dbddc):indoorSky
 sun.intensity=outdoor?1.57:2.32
 sun.position.set(...(outdoor?[10,14,-7]:[-16,13,-5]))
 fillLight.intensity=outdoor?1.75:1.48
 fillLight.color.set(outdoor?0xe6f2ff:0xd9eaff)
 fillLight.groundColor.set(outdoor?0xe6c0a0:0xc79878)
}
setPark(false);buildHall()
