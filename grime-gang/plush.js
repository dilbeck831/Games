const plush=(()=>{
const T=THREE,PI=Math.PI,V=T.Vector3,scene=new T.Scene(),cam=new T.OrthographicCamera(-3,3,3,-3,.1,40)
let gl;try{gl=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})}catch{return null}
cam.position.set(0,.83,12);cam.lookAt(0,.16,0)
scene.add(new T.HemisphereLight(0xfff3e5,0xc1acd9,1.5))
function light(x,y,z,color,intensity){let l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)}
light(-4,7,5,0xffedce,2.15);light(4,2,3,0xbadfff,.75);light(4,5,-5,0xffe3f9,3.9)
let seed=22;const R=()=>((seed=seed*16807%2147483647)/2147483647),mix=(a,b,t)=>a+(b-a)*t
function texture(size,paint){let c=document.createElement('canvas');c.width=c.height=size;let g=c.getContext('2d');paint(g,size);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function fabric(type){return texture(512,(g,n)=>{
let img=g.createImageData(n,n)
for(let j=0;j<n;j++)for(let i=0;i<n;i++){
let m=type==='rib'?Math.sin(i*PI/8)*27+Math.cos((j+Math.abs(i%16-8))*1.1)*16:type==='denim'?Math.sin((i+j*.64)*1.98)*31+Math.sin(i*1.4)*17:type==='rubber'?Math.sin(i*.74)*7:Math.cos(j*2)*13
let k=4*(j*n+i),v=213+m+(R()-.5)*67+Math.sin(j*.14+i*.1)*5;img.data.set([v,v,v,255],k)}
g.putImageData(img,0,0)
for(let i=0;i<360;i++){let x=R()*n,y=R()*n,r=R()*27,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,R()<.64?'#39170830':'#fff6cd44');gr.addColorStop(1,'#57392b00');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
for(let i=0;i<280;i++){g.fillStyle=R()<.5?'#fff1d466':'#35211166';g.fillRect(R()*n,R()*n,1+R()*6,1+R()*2)}
})}
let maps={};for(let k of ['rib','denim','rubber','cloth'])maps[k]=fabric(k)
function iris(col){return texture(384,(g,n)=>{
g.translate(192,192);g.fillStyle='#241320';g.fillRect(-192,-192,n,n);let gr=g.createRadialGradient(0,0,57,0,0,186);['#4a301e',col,'#182531'].forEach((a,i)=>gr.addColorStop(i/2,a));g.fillStyle=gr;g.beginPath();g.arc(0,0,181,0,7);g.fill()
for(let i=0;i<2200;i++){g.rotate(R()*6);g.strokeStyle=R()<.56?'#140e2739':'#fff2c93a';g.lineWidth=R()*2.7;g.beginPath();g.moveTo(60+R()*80,0);g.lineTo(110+R()*70,R()*10);g.stroke()}
g.fillStyle='#090811';g.beginPath();g.arc(0,0,91,0,7);g.fill()
})}
const irises=['#67b9ba','#92653e','#b2d959','#b8ab7f','#ea8e40','#7e9fc7'].map(iris)
const logo=texture(256,g=>{g.fillStyle='#f6e4b6';g.beginPath();g.arc(128,112,98,0,7);g.fill();g.fillRect(76,165,104,71);g.globalCompositeOperation='destination-out';for(let a of [84,172]){g.beginPath();g.ellipse(a,115,31,37,0,0,7);g.fill()}for(let a of [104,147])g.fillRect(a,198,10,45);for(let i=0;i<1800;i++)g.fillRect(R()*256,R()*256,R()*7,2)})
let root,materials,low
function mat(color,type='',shine=0){let key=color+type+shine
if(!materials.has(key)){let m=new T.MeshPhongMaterial({color,map:maps[type]||null,specular:new T.Color(0xffffff).multiplyScalar(shine||.016),shininess:shine?65:8});if(type&&!low){m.bumpMap=maps[type];m.bumpScale=.018}materials.set(key,m)}return materials.get(key)}
function at(p,obj,x,y,z){p.add(obj);obj.position.set(x,y,z);return obj}
function group(p,...xyz){return at(p,new T.Group(),...xyz)}
function mesh(p,geo,m,x,y,z){return at(p,new T.Mesh(geo,m.isMaterial?m:mat(m)),x,y,z)}
function ball(p,m,x,y,z,a,b=a,c=a){let o=mesh(p,new T.SphereGeometry(1,low?16:32,low?12:24),m,x,y,z);o.scale.set(a,b,c);return o}
function band(p,m,x,y,z,w,h,d,r=.1){let o=mesh(p,new T.TorusGeometry(1,r,low?6:10,low?28:56),m,x,y,z);o.scale.set(w,h,d);return o}
function loop(p,m,x,y,z,w,d,r=.09){let o=band(p,m,x,y,z,w,d,w,r);o.rotation.x=PI/2;return o}
function line(p,m,r,pts){let curve=new T.CatmullRomCurve3(pts.map(v=>new V(...v)));return mesh(p,new T.TubeGeometry(curve,low?6:16,r,low?5:8,false),m,0,0,0)}
function slab(p,m,x,y,z,w,h,d,r=.035){let sh=new T.Shape(),a=w/2-r,b=h/2-r;sh.moveTo(-a,-b);sh.lineTo(a,-b);sh.lineTo(a,b);sh.lineTo(-a,b);sh.closePath();return mesh(p,new T.ExtrudeGeometry(sh,{depth:d,bevelThickness:r,bevelSize:r,bevelSegments:4}),m,x,y,z-d/2)}
function fur(p,col,x,y,z,a,b,c,length,N,face=false){
let base=new T.Color(col),under=base.clone().multiplyScalar(.48),o=ball(p,mat(under.getHex(),'cloth'),x,y,z,a,b,c)
let count=low?Math.ceil(N*.11):N,verts=[],cols=[],indices=[]
for(let i=0;i<count;i++){
let v=R()*2-1,t=R()*6.283,f=Math.sqrt(1-v*v),u=Math.cos(t)*f,w=Math.sin(t)*f
let sx=u*a,sy=v*b,sz=w*c,L=length*(.6+R()*.95),dx=u*.75+.22*Math.sin(t*16+v*14)+R()*.5-.25,dy=v*.78-.56+.21*Math.cos(t*15)+R()*.52-.26,dz=w*.83+R()*.45-.22
let ao=.92+.17*v+.08*Math.cos(u*17+v*12)+.06*Math.sin(w*20+v*33)
if(face&&w>.1){let D=Math.hypot(Math.abs(sx)-.49,sy-.22),M=Math.hypot(sx*.63,sy+.51);ao*=Math.min(1,.18+Math.min(D,M)**3*3.5);if(D<.43||M<.425)L*=.22}
if(face&&v>.65)ao*=.75
let width=(low?.029:.009)*(.65+R()),ax=width*Math.cos(t*7),ay=width*Math.sin(t*7),az=width*Math.cos(t*4),light=(.45+R()*.83)*ao
let k=verts.length/3
for(let j=0;j<5;j++){let s=[0,0,.55,.55,1][j],q=[1,-1,.57,-.57,0][j],g=light*(.37+s*.9)
verts.push(sx+dx*L*s+q*ax,sy+dy*L*s-.24*L*s*s+q*ay,sz+dz*L*s+q*az)
cols.push(base.r*g+.018*s,base.g*g+.014*s,base.b*g+.01*s)}
indices.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)}
let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(indices)
mesh(p,geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),x,y,z);return o}
function eye(p,j,e,Tint){
let a=group(p,j*.505, .23-j*.038, .932),r=e==2?.54:j<0?.438:.39
if(e===2)a.position.z=1.03
a.rotation.y=j*.21;ball(a,0x513235,0,0,-.06,r*1.15,r*1.17,r*.83)
if(e==1){ball(a,mat(Tint,'',.4),0,0,.09,r,r,.135);band(a,Tint,0,0,.16,r*.84,r*.84,.6,.085);for(let d of [-1,1]){ball(a,0x251b23,d*.115,0,.222,.052);line(a,0xe2c493,.023,[[-.12,0,.22],[0,.025*d,.25],[.12,0,.22]])}return}
ball(a,mat(0xfff1d6,'',.28),0,0,0,r,r,r)
for(let n=0;n<(low?0:13);n++){let t=R()*6.28;line(a,0xd79e91,.0028,[.15,.38,.6,.8].map(v=>[r*Math.cos(v)*Math.cos(t+.035*Math.sin(v*11)),r*Math.cos(v)*Math.sin(t+.035*Math.sin(v*11)),r*Math.sin(v)]))}
let pupil=group(a,0,0,0);pupil.rotation.y=-j*(e==4?.79:.31);pupil.rotation.x=e==4?j*.41:-.015
let size=r*(e==5?.38:.64),lens=mesh(pupil,new T.RingGeometry(0,size,48,12),new T.MeshPhongMaterial({map:irises[e],specular:0x333333}),0,0,r*.81)
let pos=lens.geometry.attributes.position;for(let i=0;i<pos.count;i++){let u=pos.getX(i),v=pos.getY(i);pos.setZ(i,Math.sqrt(r*r-u*u-v*v)-r*.81+.009)}lens.geometry.computeVertexNormals()
ball(pupil,new T.MeshBasicMaterial({color:0xffffff}),-size*.26,size*.31,r*.989,.049,.063,.03);ball(pupil,0xffffff,size*.21,size*.36,r*.985,.022)
if(e==3){ball(a,mat(0x956953,'cloth'),0,.21,.22,r*1.04,r*.63,r*.68)}
}
function mouth(p,m){
let a=group(p,0,-.52,.932);a.rotation.x=.29;a.rotation.z=.058
ball(a,mat(0x72383b,'',.08),0,0,-.035,.86,.444,.17);ball(a,0x250814,0,0,.042,.805,.402,.142)
band(a,mat(0xb76563,'',.23),0,0,.092,.771,.369,.54,.095)
ball(a,mat(0xd16b7b,'',.29),.075,-.208,.149,.42,.136,.077)
for(let j of [1,-1]){for(let i=-3;i<=3;i++){if(m==4||m==2&&(j<0||Math.abs(i)>1)||m==3&&i%2===0)continue
let x=i*.201,y=j*(.256-.092*(i/3)**2),fang=m==5||m==1&&Math.abs(i)==2,w=(.185+R()*.027)*(m==2?1.06:1),h=(.215+R()*.083)*(m==2?1.55:fang?1.39:1)
let k=group(a,x,y-j*(h-.24)*.48,.192-.061*(i/3)**2)
k.rotation.z=(R()-.5)*.36-i*j*.075;k.rotation.y=i*.153;k.rotation.x=(R()-.5)*.36
let enamel=mat(i==2?0xe1b875:i==-1?0xf2d8b6:0xffefc8,'',.33)
if(fang){let o=mesh(k,new T.ConeGeometry(.107,h,20),enamel,0,0,0);o.rotation.z=j*PI/2+PI/2}
else {let o=slab(k,enamel,0,0,0,w,h,.05,.062),pos=o.geometry.attributes.position;for(let n=0;n<pos.count;n++){let v=pos.getY(n)*j;pos.setX(n,pos.getX(n)*(1-.86*v));pos.setZ(n,pos.getZ(n)-v*v*.86-pos.getX(n)**2*1.19)}}
}}
}
function hat(p,h,F,Tint){
let a=group(p,0,1,0);a.rotation.z=.12
let black=mat(0x27232c,'cloth'),red=mat(Tint,'cloth'),gold=mat(0xffbb32,'rib'),pale=mat(0xffe6bc,'cloth'),dark=0x322431
if(h===5)return
if(!h||h==1){for(let j=-2;j<=2;j++){let tuft=group(a,j*.175,.055,-.03);tuft.rotation.z=-j*.19;fur(tuft,h?Tint:F,0,.09,0,.14,h?.4:.215,.25,.12,1350)}return}
if(h==2||h==10)for(let j of [-1,1]){let k=group(a,j*.82,-.21,.32);k.rotation.z=-j*.43;mesh(k,new T.ConeGeometry(.24,.85,30),h==2?pale:0xa71922,0,.31,0);for(let i=0;i<4;i++)loop(k,h==2?0xc29d73:0x701522,0,i*.117,0,.21-i*.033,.21-i*.033,.048)}
if(h==2)return
if(h==3||h==11){let m=h==3?gold:red;ball(a,m,0,-.12,0,1.08,.69,.99);loop(a,m,0,-.153,0,.95,.89,.17);loop(a,m,0,-.065,0,.935,.877,.165)
let tag=group(a,.43,-.12,.969);tag.rotation.y=.4;slab(tag,pale,0,0,0,.31,.208,.025,.015)
for(let i=-1;i<=1;i++)line(tag,dark,.014,[[i*.065-.02,-.048,.037],[i*.065+.02,.048,.037]])
if(h==11)fur(a,0xffe2c3,0,.63,0,.265,.265,.265,.099,4200);return}
if(h==4){let g=mat(0xeaa020,'',.65);loop(a,g,0,.11,0,.786,.74,.113)
for(let i=0;i<10;i++){let q=group(a,0,0,0);q.rotation.y=i*PI/5;mesh(q,new T.ConeGeometry(.243,.49,4),g,0,.31,.75);ball(q,0xff2763,0,.56,.75,.068)}return}
if(h==6||h==7){if(h==7)a.rotation.y=PI;ball(a,red,0,-.093,0,1.08,.66,.994);ball(a,red,0,.567,0,.076,.044,.076);ball(a,black,0,-.174,1.04,.92,.06,.69);ball(a,red,0,-.146,1.04,.921,.066,.691);for(let j of [-1,1])line(a,pale,.009,[[0,.565,0],[j*.25,.44,.54],[j*.46,.19,.789],[j*.52,-.09,.88]])
ball(a,pale,0,.085,.952,.195,.185,.04);ball(a,0x303040,0,.1,1,.091);return}
if(h==8){ball(a,black,0,-.082,0,1.4,.09,1.25);mesh(a,new T.CylinderGeometry(.82,.78,.85,48),black,0,.32,0);loop(a,red,0,.033,0,.795,.795,.102);return}
if(h==9){let m=mat(0xb78655,'cloth');ball(a,m,0,-.225,0,1.41,.104,1.28);ball(a,m,0,.015,0,.995,.542,.91);loop(a,0x573738,0,-.06,0,.974,.886,.078);return}
ball(a,black,0,-.117,0,1.044,.575,.95)
}
function leg(p,j,c,pose){
let [,,,,,,,jean,shoe]=c.v,leg=group(p,j*.413,-1.31,0)
leg.rotation.z=j*.09;leg.rotation.x=pose==4?-1.22:pose==3&&j>0?-.74:pose==5?-j*.45:0
let denim=mat([0x527ca5,0x333344,0x9abbdb,0x557549,0xba794a][jean]||c.fur,'denim'),stitch=0xedbe81
if(jean==5)fur(leg,c.fur,0,-.33,0,.32,.58,.332,.063,1800)
else{
ball(leg,denim,0,-.29,0,.374,.652,.402);loop(leg,denim,0,-.613,0,.32,.328,.14)
line(leg,stitch,.009,[[j*.305,0,.1],[j*.366,-.31,.106],[j*.292,-.62,.1]])
if(jean==0||jean==2||jean==1){let k=group(leg,0,-.31+j*.086,.38);k.rotation.z=j*.16;ball(k,0x2f2130,0,0,0,.24,.116,.042);ball(k,c.fur,0,.004,.023,.19,.08,.027)
for(let i=0;i<17;i++){let u=(R()-.5)*.245,v=.135+R()*.086;line(k,0xdad5ba,.004+R()*.005,[[-v,u,.026],[.015,u-.018,.061],[v,u+.012,.026]])}
for(let i=0;i<14;i++){let u=(R()-.5)*.37;line(k,0xeee6cd,.006,[[u,-.09,.04],[u+.01,-.145-R()*.067,.05]])}}
if(jean==3)slab(leg,denim,j*.32,-.26,0,.167,.33,.44)
if(jean==4)slab(leg,0x875337,0,-.31,.392,.37,.29,.018)
slab(leg,denim,0,-.11,-.38,.39,.29,.02);line(leg,stitch,.012,[[-.16,-.088,-.418],[0,-.16,-.418],[.16,-.088,-.418]])
}
let k=group(leg,0,-.817,.11);k.rotation.y=.27*j
if(shoe==5){fur(k,c.fur,0,0,.06,.37,.26,.54,.07,2400);return}
let rubber=mat(0xe6d2ac,'rubber'),leather=mat([c.trim,0x433936,0xbf783a,0xdedbc7,0x7853b1][shoe],'cloth'),sole=mat(0x332c2c,'rubber')
ball(k,sole,0,-.172,.075,.431,.104,.675);ball(k,rubber,0,-.112,.075,.439,.121,.68)
ball(k,leather,0,.025,.035,.411,.247,.621);ball(k,leather,0,.135,-.153,.389,shoe==2?.357:.236,.389);ball(k,rubber,0,-.01,.458,.353,.149,.279)
for(let i=0;i<4;i++){let z=.162+i*.073,y=.294-i*.021;for(let d of [-1,1]){ball(k,sole,d*.18,y-.04,z,.043);line(k,shoe==2?sole:rubber,.023,[[-.185,y-.04,z],[0,y+.012,z+.035*d],[.185,y-.04,z+.068*d]])}}
for(let i=0;i<17;i++){let t=R()*6.28;ball(k,mat(0x886956,'rubber'),.433*Math.sin(t),-.1+R()*.06,.075+.67*Math.cos(t),.013+R()*.023,.012,.023)}
}
function build(c,small){
seed=87;low=small;materials=new Map();root=new T.Group()
let [b,e,m,h,g,d,pose,jeans]=c.v,F=c.fur,Tint=c.trim,A=[1.317,1.144,1.17,1.25,1.42,1.415][b],B=[1.17,1.199,1.27,1.135,1.245,1.074][b],head=group(root,0,.842,0)
head.rotation.z=pose==5?-.17:.033
let dark=mat(0x29232e,'cloth'),denim=mat(0x5078a1,'denim'),shirt=g==0?dark:g==2?denim:mat(Tint,'cloth'),cream=mat(0xf7d9aa,'cloth')
for(let j of [-1,1]){
let ear=group(head,j*(A-.18),.704,-.18);ear.rotation.z=-j*(b==1?.47:.7)
if(b==0||b==1||b==4){let r=b==1?.927:b==4?.292:.46;fur(ear,F,0,b==1?.15:0,0,.392,r,.21,.089,3600);ball(ear,mat(0xd77c80,'cloth'),0,b==1?.15:0,.181,.25,r*.76,.099)}
if(b==3||b==5){ear.rotation.z=-j*1.34;mesh(ear,new T.ConeGeometry(.357,.991,30),mat(F,'cloth'),0,.194,0)}
leg(root,j,c,pose)
let arm=group(root,j*.765,-.478,0);arm.rotation.z=j*((pose==2||pose==1&&j==1||pose==5&&j<0?2.46:pose==5?1.5:.42)-(c.arm?.[j+1]||0))
fur(arm,F,0,-.495,0,.255,.57,.265,.071,3300)
if(g!=5)ball(arm,shirt,0,-.162,0,.32,g==1?.65:.43,.362)
fur(arm,F,0,-1.015,.04,.287,.283,.278,.065,1900)
for(let i=-1;i<=1;i++)ball(arm,mat(F,'cloth'),i*.143,-1.187,.168,.103,.143,.105)
}
if(jeans!=5)ball(root,mat([0x527ca5,0x333344,0x9abbdb,0x557549,0xba794a][jeans],'denim'),0,-1.248,0,.856,.476,.591)
if(g==5)fur(root,F,0,-.774,0,.897,.811,.672,.098,6800)
else{ball(root,shirt,0,-.692,0,.956,.96,.712);loop(root,shirt,0,-1.277,0,.753,.586,.078)
if(g==0){let o=mesh(root,new T.PlaneGeometry(.66,.66),new T.MeshPhongMaterial({map:logo,transparent:true,alphaTest:.32}),0,-.922,.716);o.rotation.x=.186}
if(g==1){loop(root,shirt,0,-.335,0,1.002,.797,.196);for(let j of [-1,1])line(root,cream,.027,[[j*.426,-.351,.81],[j*.31,-.73,.71],[j*.37,-.98,.703]])}
if(g==2)for(let j of [-1,1]){slab(root,denim,.39*j,-.602,.64,.21,.742,.052).rotation.z=-.351*j;ball(root,0xeeb348,j*.327,-.871,.699,.078)}
if(g==3){for(let j of [-1,1])ball(root,dark,j*.21,-.578,.784,.213,.194,.127);ball(root,cream,0,-.578,.87,.117)}
if(g==4)ball(root,shirt,0,-.839,-.579,1.216,1.159,.273)}
fur(head,F,0,0,0,A,B,1.056,b==4?.218:.147,low?41500:52000,true)
hat(head,h,F,Tint);for(let j of e==2?[0]:[-1,1])eye(head,j,e,Tint);mouth(head,m)
if(!d){let k=group(head,.914,.632,.709);k.rotation.order='YXZ';k.rotation.y=.66;k.rotation.x=-.466;k.rotation.z=-.56;slab(k,mat(0xe4a776,'cloth'),0,0,0,.64,.207,.036);slab(k,mat(0xb27657,'cloth'),0,0,.048,.208,.191,.018);for(let j of [-1,1])for(let i=0;i<3;i++)ball(k,0x713727,j*.208,(i-1)*.044,.057,.013)}
if(d==1||d==4||d==11){let slime=mat(0x93ec41,'',.84);ball(head,slime,-.51,-.613,1.183,.07,.07,.07);line(head,slime,.051,[[-.51,-.61,1.183],[-.511,-.791,1.186],[-.512,-1.19,1.172]]);ball(head,slime,-.512,-1.207,1.17,.087,.14,.086)}
if(d==2||d==4)for(let j of [-1,1])for(let i=0;i<6;i++)ball(head,mat(Tint,'',.13),j*(.88+R()*.16),-.13-R()*.47,.788,.049+R()*.064)
if(d==3){line(head,0xe08982,.098,[[1.013,.39,.51],[1.45,.733,.56],[1.61,.41,.72]]);ball(head,0xe08982,1.61,.41,.72,.122);ball(head,0x1a1433,1.61,.414,.834,.044)}
if(d==6||d==8){let goo=mat(0xb3cc35,'',.73);line(head,goo,.052,[[.133,-.117,1.176],[.113,-.247,1.258],[.163,-.445,1.279]]);ball(head,goo,.16,-.439,1.275,.094,.126,.092)
for(let i=0;i<7;i++)ball(head,goo,.162+R()*.078,-.26-R()*.187,1.338,.018+R()*.013)}
if(d==7||d==8){for(let i=0;i<7;i++){let u=group(head,0,0,0);u.rotation.y=-.74-R()*.34;u.rotation.x=.17+R()*.38;let r=.052+R()*.065;ball(u,mat(0xa45849,'',.2),0,0,1.205,r,r,.11);ball(u,mat(0xecd786,'',.3),0,0,1.302,r*.52,r*.52,.046)}}
if(d==9){for(let i=0;i<5;i++){let k=group(head,0,0,0);k.rotation.y=.76+i*.111;k.rotation.x=.447-i*.079;let z=1.21+(A-1.22)*.6;line(k,0x553233,.031,[[-.089,.088,z],[0,0,z+.085],[.087,-.089,z]])}}
if(d==10||d==11){for(let i=0;i<3;i++){let k=group(head,1.34+.233*Math.sin(4*i),.64+.33*i,.704+.29*Math.cos(i*4));k.rotation.z=i*2.048;ball(k,0x181324,0,0,0,.055,.117,.074);for(let j of [-1,1]){ball(k,0x951533,j*.035,.074,.026,.039);ball(k,mat(0xc8c9e2,'',.62),j*.066,-.031,.055,.055,.109,.017).rotation.z=j*.67}}}
if(d==11){let goo=mat(0x65bf28,'',.8);ball(head,goo,.39,-.54,1.2,.092);line(head,goo,.086,[[.39,-.54,1.2],[.414,-.781,1.211],[.46,-1.016,1.209]]);ball(head,goo,.46,-1.04,1.21,.124,.143,.114)}
root.scale.x=c.flip?-1:1;return root}
let current='',size=0,mainRoot=null,mainKey=''
function render(c,angle,res,small=false){
let key=JSON.stringify([c.v,c.fur,c.trim,c.arm,c.flip,small])
if(key!==current){if(root)scene.remove(root)
if(key===mainKey){if(root&&root!==mainRoot)dispose(root);root=mainRoot;scene.add(root);current=key}
else{
if(root&&root!==mainRoot)dispose(root)
if(!small&&mainRoot)dispose(mainRoot)
scene.add(build(c,small));current=key
if(!small){mainRoot=root;mainKey=key}
}}
function dispose(root){let ms=new Set();root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)ms.add(o.material)});ms.forEach(m=>m.dispose())}
root.rotation.y=angle
if(size!==res){size=res;gl.setSize(res,res,false)}
gl.render(scene,cam);return gl.domElement}
return render
})()
