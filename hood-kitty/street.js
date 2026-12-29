// Three-dimensional stage. One simulation unit is approximately two centimetres.
function makeStreet(){
 if(typeof THREE==='undefined'||typeof WebGLRenderingContext==='undefined')return null;
 const T=THREE,canvas=$('#cinema'),renderer=new T.WebGLRenderer({canvas,alpha:false,powerPreference:'high-performance',antialias:false});
 const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info');
 const cpu=dbg&&/swiftshader|llvmpipe|softpipe|software/i.test(String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)));
 let lightMode=!!cpu;
 canvas.hidden=false;canvas.style.imageRendering='auto';
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,5,2850);
 const PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z),C=x=>new T.Color(x),cos=Math.cos;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
 renderer.shadowMap.enabled=!lightMode;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const key=new T.DirectionalLight(0xffd8a1,2.85),hemi=new T.HemisphereLight(0xfff1db,0x8c8297,1.55);
 scene.add(key,key.target,hemi);key.castShadow=true;
 Object.assign(key.shadow.camera,{left:-470,right:470,top:365,bottom:-365,near:25,far:1600});
 key.shadow.mapSize.set(768,768);key.shadow.bias=-.00024;key.shadow.normalBias=.62;
 if(!lightMode){const env=new T.DataTexture(skyPixels(0),256,128,T.RGBAFormat,T.FloatType);
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;
 const bake=new T.PMREMGenerator(renderer);scene.environment=bake.fromEquirectangular(env).texture;bake.dispose();env.dispose()}
 const point=new T.PointLight(0xffde99,0,148,1.5);scene.add(point);
 const sky=new T.Mesh(new T.SphereGeometry(2200,24,12),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{warm:{value:C(0xffcf9d)},high:{value:C(0x629cbd)}},
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir;uniform vec3 warm,high;
 void main(){vec3 v=normalize(dir);float a=clamp((v.y+.2)*1.55,0.,1.);
 vec3 s=mix(warm,high,a);float d=distance(v,normalize(vec3(-.24,.02,-1.)));
 gl_FragColor=vec4(s+vec3(1.,.62,.26)*(.01/(.012+d*d)+1.5*smoothstep(.044,.04,d)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));
 scene.add(sky);scene.fog=new T.FogExp2(0xfbd6ba,.00073);
 const materials={},geo={box:new T.BoxGeometry(),oval:new T.SphereGeometry(1,lightMode?10:16,lightMode?7:12),tiny:new T.SphereGeometry(1,8,6),rod:new T.CylinderGeometry(1,1,1,9),cone:new T.ConeGeometry(1,1,10),plane:new T.PlaneGeometry()};
 function mat(name,params){materials[name]=lightMode?new T.MeshLambertMaterial({map:params.map||null,emissive:params.emissive||0,emissiveMap:params.emissiveMap||null}):new T.MeshStandardMaterial({roughness:.79,envMapIntensity:.34,...params})}
 mat('solid',{});mat('iron',{metalness:.62,roughness:.44});mat('glass',{roughness:.16,metalness:.45,envMapIntensity:.76});
 materials.light=new T.MeshBasicMaterial({toneMapped:false});
 materials.distant=new T.MeshLambertMaterial();
 function texture(src){let tx=new T.CanvasTexture(src);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return tx}
 for(const k of ['brick','stucco','asphalt','shutter'])mat(k,{metalness:k==='shutter'?.53:.03,roughness:k==='asphalt'?.47:.83});
 const atlas=new Image();
 atlas.onload=()=>['brick','stucco','asphalt','shutter'].forEach((k,i)=>{
   const tile=document.createElement('canvas');tile.width=tile.height=512;
   let x=atlas.width/2,y=atlas.height/2;
   tile.getContext('2d').drawImage(atlas,(i%2)*x+4,(i>>1)*y+4,x-8,y-8,0,0,512,512);
   const tex=texture(tile);tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping;
   if(i===0)tex.repeat.set(2.5,2);if(i===2)tex.repeat.set(1,1.5);
   let m=materials[k];m.map=tex;m.needsUpdate=true;if(m.isMeshLambertMaterial)return;m.bumpMap=tex;m.bumpScale=i===0?.48:i===2?.32:.2;m.roughnessMap=tex;m.roughness=i===2?1.5:1.18;m.needsUpdate=true
 });atlas.src='./surfaces.png';
 function stamp(k,paint,W=256,H=256){
   let cv=document.createElement('canvas');cv.width=W;cv.height=H;paint(cv.getContext('2d'),W,H);
   return texture(cv)
 }
 const shadowTex=stamp('ao',ctx=>{let d=ctx.createRadialGradient(128,128,0,128,128,127);d.addColorStop(0,'#100819e8');d.addColorStop(.42,'#11091991');d.addColorStop(1,'#12081800');ctx.fillStyle=d;ctx.fillRect(0,0,256,256)});
 materials.ao=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false});
 materials.glow=new T.MeshBasicMaterial({map:stamp('lamp',ctx=>{let d=ctx.createRadialGradient(128,128,0,128,128,127);d.addColorStop(0,'#ffffffd0');d.addColorStop(.2,'#ffffff48');d.addColorStop(1,'#ffffff00');ctx.fillStyle=d;ctx.fillRect(0,0,256,256)}),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const furTex=stamp('fur',(ctx,W,H)=>{
  ctx.fillStyle='#ffcb94';ctx.fillRect(0,0,W,H);
  for(let i=0;i<15;i++){let x=i*W/15;ctx.fillStyle='#995139';ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+10,0);ctx.quadraticCurveTo(x-5,55,x+10,86+58*rnd(i));ctx.fill()}
  for(let i=0;i<23000;i++){const x=rnd(i)*W,y=rnd(i*5)*H;ctx.strokeStyle=i%3?'#45160032':'#fffbd766';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-3+4*rnd(i*3),y+6);ctx.stroke()}
 },512,256);
 mat('fur',{map:furTex,bumpMap:furTex,bumpScale:.08,roughness:.91});
 const cloth=stamp('cloth',(ctx,W,H)=>{ctx.fillStyle='#d5ccc1';ctx.fillRect(0,0,W,H);for(let i=0;i<6100;i++){ctx.fillStyle=i%4?'#20191339':'#f5e5cd55';ctx.fillRect(rnd(i)*W,rnd(i*3)*H,1+rnd(i*9)*6,2)}});
 mat('cloth',{map:cloth,bumpMap:cloth,bumpScale:.18});
 const D=new T.Object3D(),local=new T.Matrix4(),unit=V(0,1,0),axis=V(0,0,0),col=new T.Color();
 let batch,parent=new T.Matrix4(),staticMode=false;
 function put(type,material,color){
  let id=type+':'+material,group=batch.get(id);
  if(!group){group={type,material,rows:[],count:0};batch.set(id,group)}
  D.updateMatrix();local.multiplyMatrices(parent,D.matrix);
  let i=group.count++,row=group.rows[i];if(!row)row=group.rows[i]={m:new T.Matrix4(),c:new T.Color()};
  row.m.copy(local);row.c.set(color)
 }
 function form(type,x,y,z,a,b,d,color,material='solid',rx=0,ry=0,rz=0){
  D.position.set(x,y,z);D.scale.set(a,b,d);D.rotation.set(rx,ry,rz);put(type,material,color)
 }
 function box(...a){form('box',...a)}
 function egg(...a){form('oval',...a)}
 function dot(...a){form('tiny',...a)}
 function beam(x,y,z,X,Y,Z,r,color,m='solid',type='rod'){
  axis.set(X-x,Y-y,Z-z);let len=axis.length();if(len<.01)return;
  D.position.set((x+X)/2,(y+Y)/2,(z+Z)/2);D.scale.set(r,len,r);D.quaternion.setFromUnitVectors(unit,axis.normalize());put(type,m,color)
 }
 function plane(x,y,z,width,height,color,m,rot=0){form('plane',x,y,z,width,height,1,color,m,rot)}
 function ao(x,z,a,b){plane(x,.35,z,a,b,0xffffff,'ao',-PI/2)}
 function group(x,y,z,scale,angle=0){parent.makeRotationY(angle);parent.scale(axis.set(scale,scale,scale));parent.setPosition(x,y,z)}
 function commit(b,permanent=false){
   for(const a of b.values()){
    if(!a.mesh||a.count>a.mesh.instanceMatrix.count){
     if(a.mesh){scene.remove(a.mesh);a.mesh.dispose()}
     let mesh=new T.InstancedMesh(geo[a.type],materials[a.material],permanent?a.count:Math.max(8,a.count*2));a.mesh=mesh;
     mesh.receiveShadow=true;mesh.castShadow=!['distant','glow','ao','light','glass'].includes(a.material)&&a.type!=='plane';
     mesh.frustumCulled=permanent;if(!permanent)mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
     scene.add(mesh)
    }
    const m=a.mesh;m.count=a.count;m.visible=a.count>0;
    for(let i=0;i<a.count;i++){m.setMatrixAt(i,a.rows[i].m);m.setColorAt(i,a.rows[i].c)}
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
    if(permanent){m.computeBoundingSphere();a.rows=null}
   }
 }
 const signs=[['PADARIA','BAR DO SOL','MERCADO','LANCHES'],['LAUNDRY','5TH STREET','HOTEL','PAWN SHOP'],['GARAGE','NO PARKING','REPAIRS','NIGHT MARKET']];
 function sign(x,y,z,n,i){
   let k='sign'+n+i;
   if(!materials[k]){
     let tex=stamp(k,(ctx,W,H)=>{
      ctx.fillStyle=['#175e56','#782a24','#203748'][n];ctx.fillRect(0,0,W,H);ctx.strokeStyle='#ddbd88';ctx.lineWidth=5;ctx.strokeRect(6,6,W-12,H-12);
      ctx.textAlign='center';ctx.font='900 73px sans-serif';ctx.fillStyle='#ffe8ad';ctx.fillText(signs[n][i],W/2,88,W-35);
      for(let j=0;j<650;j++){ctx.fillStyle='#190d0a4e';ctx.fillRect(W*rnd(j),H*rnd(3*j),1+rnd(j*2)*12,2)}
     },512,128);mat(k,{map:tex,emissiveMap:tex,emissive:0x825431})
   }
   box(x,y,z,114,29,4,0x231d1b,'iron');plane(x,y,z+2.2,111,27,0xffffff,k)
 }
 const dark=0x27282c,steel=0x474649,ivory=0xe4d1a8,ember=0xffb355;
 function windowBay(x,y,z,W,H,lit){
   box(x,y,z,W+6,H+6,5,0x4c4138);box(x,y,z+3,W,H,2,lit?0xffb663:0x273f4d,lit?'light':'glass');
   box(x,y,z+5,2,H,2,dark);box(x,y,z+5,W,2,2,dark);box(x,y-H/2-3,z+4,W+10,3,13,0xaaaa99);
   for(let j=-2;j<=2;j++)box(x+j*W/5,y,z+7,.85,H+4,1,dark,'iron')
 }
 function palm(x,z,height,s){
   beam(x,0,z,x+7,height,z,3.4,0x665238,'distant');
   for(let i=0;i<(lightMode?6:11);i++){
    let angle=i*2.4+s,dx=cos(angle),dz=sin(angle),hh=13+rnd(i+s)*18;
    for(let k=0;k<5;k++){
     const d=k*11;let Y=k=>height+hh*sin(k*.62)-k*k*1.25;
     beam(x+7+dx*d,Y(k),z+dz*d,x+7+dx*(d+11),Y(k+1),z+dz*(d+11),1.6,0x2c5539,'distant');
     for(let j of [-1,1])beam(x+7+dx*d,Y(k),z+dz*d,x+7+dx*(d+9)+dz*j*11,Y(k)-12,z+dz*(d+9)-dx*j*11,2.7,i%2?0x526735:0x294e39,'distant','cone')
    }
   }
 }
 function backdrop(x,n,s){
   const colors=[0xcf845f,0xcbac82,0xe2c096,0x8baca6,0xd47b52,0xbd997b];
   for(let j=0;j<(lightMode?2:4);j++)for(let i=0;i<4;i++){
    let X=x+i*111+32*rnd(j+s+i),Z=-405-192*j,ht=n===0?110+72*j+rnd(s+i*2+j*31)*110:140+rnd(s+i*17+j*31)*290;
    box(X,ht/2,Z,106,ht,128,n===0?colors[(s+j+i+600)%6]:0x8a8583,'distant');
    box(X,ht,Z,112,5,134,0xa59582,'distant');
    for(let f=0;f<3;f++)for(let k=-1;k<=1;k++)box(X+28*k,ht-20-39*f,Z+65,13,21,2,rnd(j+i+k+f+s)>.88?0xf7b877:0x403942,'distant');
    box(X+16,ht+10,Z,22,20,24,0x344956,'distant')
   }
   if(n!==2)palm(x+340,-259,188+rnd(s)*64,s)
 }
 function build(x0,n,s){
   const b=batch=new Map();parent.identity();
   const walls=[0xf6b271,0xd67542,0x91c9bb,0xeadbc0,0x70acca,0xf1a969];
   backdrop(x0,n,s);
   box(x0+216,-5,-346,432,8,427,0x79716c,'asphalt');
   box(x0+216,-12,379,432,22,402,0x6a605a,'asphalt');
   for(let j=0;j<8;j++)box(x0+27+54*j,0,134,53.5,6,80,0x8a8172,'stucco');
   for(let k=0;k<2;k++){
    let x=x0+k*216+108,id=s*7+k+4012,front=-163-24*rnd(id),H=126+round(rnd(id+11)*2)*92,ww=176+32*rnd(id+3),style=(s+k+30)%4;
    if(k===1&&n===0)ww=145;
    if(n===0&&k===1&&s%3!==1){
      // An open stair street provides a deep view of the stacked houses.
      for(let b=0;b<20;b++){
        let H=5+b*5;box(x-8,H/2,-153-b*11,72,H,11,0xbfb4a5,'stucco');
        if(b%4===0)for(let d of [-1,1])beam(x-8+d*34,H,-153-b*11,x-8+d*34,H+33,-153-b*11,1.2,0x455b59,'iron')
      }
      for(let d of [-1,1]){
        beam(x-8+d*34,37,-153,x-8+d*34,132,-362,1.8,0x3a5750,'iron');
        let xx=x-10+d*76;
        box(xx,22,-213,66,45,123,0xe3b587,'brick');
        box(xx,46,-211,70,4,127,0xbfa78a,'stucco');
        for(let j=0;j<19;j++){
          let pos=xx+rnd(id+j)*55-27,hh=55+26*rnd(id+j*3);
          beam(xx,46,-166,pos,hh+4,-180+rnd(j)*38,4.2,j%2?0x2a5b28:0x6a843e,'distant','cone')
        }
      }
      palm(x+72,-178,154,s);continue
    }
    if(n===2&&k===0){
      for(let d of [-1,1]){
        let xx=x+d*84;box(xx,123,-282,35,246,277,0x807778,'brick');
        for(let h=26;h<240;h+=53)box(xx-d*21,h,-269,12,8,242,dark,'iron');
        for(let a=0;a<3;a++){
          let Z=-162-a*70;
          box(xx-d*20,101,Z,9,4,39,0xe1ab68,'light');
          plane(xx-d*24,101,Z+9,77,77,0xff7b44,'glow')
        }
        beam(xx,0,-139,xx,212,-139,4,0x5b5556,'iron')
      }
      box(x,55,-315,109,110,6,0x646481,'shutter');box(x,116,-312,147,9,14,0xf6b468,'light');
      for(let j=0;j<4;j++){box(x-43+j*24,12,-225,23,24,33,0x876a50,'stucco');box(x-43+j*24,12,-207,5,25,1,ivory)}
      continue
    }
    let tint=n===0?walls[id%6]:n===1?0xbdafa5:0x797e87;
    box(x,H/2,front-69,ww,H,136,(id%3===0||n===2)?0xe8d6cb:tint,id%3===0||n===2?'brick':'stucco');
    box(x,H+3,front-62,ww+10,6,150,0xb39b86,'stucco');
    box(x,8,front+1,ww,16,4,0x574c41,'stucco');
    for(let f=143;f<H;f+=92){
      for(let j=-1;j<=1;j++)windowBay(x+j*ww*.29,f+5,front,33,49,rnd(id+j+f)>.72);
      box(x,f-33,front+7,ww,5,21,0x9c8c76,'stucco');
      if(n!==0){
       for(let j=-4;j<=4;j++)box(x+j*14,f-20,front+19,1.6,24,2,dark,'iron');
       box(x,f-8,front+19,119,2,2,dark,'iron')
      }
    }
    if(n===0){
      form('rod',x+25,H+15,front-37,21,30,21,0x305273);
      form('rod',x+25,H+31,front-37,22,3,22,0x263a4e);
      beam(x-32,H,front-38,x-32,H+51,front-38,1.4,dark,'iron');
      for(let h=0;h<4;h++)box(x-32,H+49-h*4,front-38,26-h*4,1,2,dark)
    }
    box(x-19,42,front+1,97,84,6,0x282625);
    box(x-19,42,front+5,89,80,4,n===2?0xb7adab:0xe9ded2,'shutter');
    for(let j of [-1,1])box(x-19+j*45,42,front+8,3,83,4,steel,'iron');
    box(x+49,40,front+1,36,80,6,0x302b2b);box(x+49,38,front+5,29,76,4,n===0?0x29635b:0x69413c,'stucco');
    windowBay(x+49,54,front+6,20,25,n!==0);
    box(x+58,30,front+9,3,3,4,ivory,'iron');
    sign(x-8,101,front+4,n,style);
    if(n===0||n===1&&k===1){
     for(let j=-5;j<=5;j++)box(x-10+j*11,85,front+19,11,2,38,j%2?0xb13925:ivory,'cloth',.25);
     for(let j=-5;j<=5;j++)box(x-10+j*11,77,front+37,11,8,1,j%2?0xa52923:ivory,'cloth')
    }
    box(x-ww*.5+5,H*.5,front+4,4,H,6,steel,'iron');
    box(x+57,100,front+6,24,17,11,0xb7b8aa,'iron');
    for(let j=0;j<4;j++)box(x+57,95+j*3,front+12,19,1,1,dark);
    box(x+49,1,front+16,39,5,27,0xb1a089,'stucco');
    ao(x,front+5,ww*1.7,63);
    if(n===1){
      let tx=x-31;
      box(x+37,13,-118,32,21,22,0x60666d,'iron');
      for(let j=0;j<5;j++)box(x+24+j*6,13,-106,1,21,1,0xbcc2c5,'iron');
      for(let d of [-1,1])dot(x+37+d*11,4,-111,4,4,3,dark);
      dot(x+37,24,-116,14,8,9,0x294457,'cloth');
      for(let a of [-1,1])box(tx+a*16,18,-115,4,54,52,a===1?0xb26934:0x356482,'cloth',0,0,a*.72);
      form('cone',tx,17,-93,32,40,15,0x304759,'cloth');ao(tx,-108,109,56)
    }
    if(n===2||k===1&&n===0){
      let tx=x-56;
      box(tx,19,-118,55,38,35,0x2e544e,'iron');box(tx,39,-118,59,4,37,0x1e272a,'iron');
      for(let a=-2;a<=2;a++)box(tx+a*10,20,-100,2,31,2,0x3c675b);
      for(let j=0;j<4;j++)dot(tx+25+j*7,8,-103,10,9+rnd(j)*7,9,0x25252a,'glass')
    }
   }
   let X=x0+186;
   beam(X,0,-126,X,181,-126,3.4,steel,'iron');beam(X,148,-126,X+4,156,-95,2.5,steel,'iron');
   box(X+4,155,-93,19,5,11,dark);
   for(let j=0;j<4;j++)for(let i=0;i<16;i++){
    let at=i=>180-6*j-(26+7*j)*sin(PI*i/16);beam(X+i*27,at(i),-125+j*2,X+27*(i+1),at(i+1),-125+j*2,.62,dark,'distant')
   }
   if(n===0){
    beam(X+61,144,-117,X+193,144,-117,.66,dark);
    for(let i=0;i<7;i++)box(X+75+i*17,136,-118,13,17+rnd(i)*11,1,walls[(i+3)%6],'cloth',0,.15,-.12);}
   for(let k=0;k<8;k++){
    box(x0+k*54+27,-1,-102,53.6,7,80,0x978a7f,'stucco');
    box(x0+k*54+27,1,-62,53.6,5,5,0xc7b29b,'stucco')
   }
   box(x0+216,-3,52,432,5,270,n===2?0x8798ac:0xc2b9b6,'asphalt');
   for(let i=0;i<(lightMode?22:45);i++){
     let x=x0+rnd(s*52+i)*432,z=-70+180*rnd(37*i+s);
     if(i%3)box(x,.02,z,2+rnd(i)*4,.4,2,i%4?0xb8a48d:0x786254,'distant',0,rnd(i)*PI);
     else dot(x,-.3,z,4+rnd(i)*18,.44,1+rnd(i)*4,0x36404b,'glass')
   }
   commit(b,true);return b
 }
 const ginger=0xffa247,cream=0xffead0,rust=0x9a421d,black=0x231c20;
 function kitty(o,mini=false){
   const ginger=mini?0xffa247:run.shadow&&(!run.celestial||run.time<run.hiddenUntil)?0x443861:run.celestial?0xfff5da:0xffa247;
   const stride=o.moving||0,phase=o.step||0,air=o.z>3&&!o.floor,swipe=o.swing>0?(.36+.64*sin(o.swing/.24*PI))*Math.min(1,o.swing*14):0;
   let y=16+stride*abs(sin(phase))*2+sin(3*t)*.44-(o.squash||0)*6-juice.brake*1.5-(o.recoil||0)*4;
   if(run.dread||run.fury)for(let i=0;i<12;i++)beam(-14+i*2,y+6,0,-17+i*2,y+9+(run.fury?1:run.dread)*(3+i%3),0,1.5,rust,'fur','cone');
   if(run.bell>0&&!mini){dot(14,y-6,7,3,3,3,0xffcb3c,'light');beam(13,y+6,7,14,y-6,7,1,0xc33a3a)}
   if(o.charging)for(let i=0;i<8;i++)dot(15+cos(t*9+i*.785)*15,12+sin(t*9+i*.785)*12,7,1,1,1,0xffc443,'light');
   const [razor,spring,shield,hunter,smart,rush]=run.level;
   if(run.berserk)for(let s of [-1,1]){
     egg(10,y+2,s*5,9,10,6,0xed7030,'fur',0,0,-.35);
     for(let n=0;n<3;n++)beam(9+n*2,y+8-n*2,s*10,4+n*2,y+3-n*2,s*10,1.2,0x942130,'fur','cone')
   }
   if(run.electric)for(let s of [-1,1])for(let i=0;i<3;i++){
     let x=-14+i*5;
     beam(x,y+7,s*7,x+4,y+1,s*8,1.1,0x3acfff,'light');
     beam(x+4,y+1,s*8,x+1,y+2,s*8,1.1,0x3acfff,'light');
     beam(x+1,y+2,s*8,x+5,y-4,s*8,.96,0x7bfdff,'light','cone')
   }
   const rank=Math.min(4,razor+(run.fury?3:0)),flare=run.glow>0?sin(run.glow*PI/1.2):0;
   if(!mini)for(const s of [-1,1]){
    if(run.necro){
     for(let i=0;i<3;i++)beam(-13+i*5,y+9,s*6,-9+i*5,y-3,s*12,1.7,0xffe7c1,'solid');
     form('cone',-13,y+15+sin(t*11)*2,s*6,3,12,3,0x4effaa,'light')
    }
    if(run.plague)for(let i=0;i<3;i++)beam(6-i*6,y+6,s*11,2-i*6,y+1,s*12,1.1,0xadff30,'light')
   }
   if(!mini&&run.gear>=4)dot(12,y-5,12,3,4,2,0xc082ff,'light');
   if(!mini&&run.gear>=6&&!run.haloSpent)for(let i=0;i<9;i++)dot(13+13*cos(i*PI/6),y+31,11*sin(i*PI/6),2,.8,2,0xffb851,'light');
   if(run.tank&&!mini){
    beam(-20,y+10,6,12,y+22,6,4,0x243543,'iron');
    beam(8,y+20.5,6,14,y+23,6,5,0xffa533,'iron');
    beam(-16,y+11,6,-12,y+13,6,4.6,0xee6835,'iron')
   }
   if(run.celestial&&!mini)for(let i=0;i<12;i++)dot(14+10*cos(i*PI/6),y+25+sin(t*4),9*sin(i*PI/6),1.6,.7,1.6,0xffd351,'light');
   if(run.shadow&&!mini)for(let i=0;i<5;i++)dot(-15-i*4,y+sin(t*6+i)*4,6,3-i*.46,2,2,0x9964e9,'light');
   if(run.tank&&!mini)for(let side of [-1,1]){
     for(let j=0;j<3;j++){
       const x=-12+j*6;
       egg(x,y+6,side*8,5,7,3.4,0x45576b,'iron',0,0,-.32);
       dot(x,y+9,side*11,1.2,1.2,1.2,0xffb33c,'light')
     }
     beam(8,y+9,side*10,18,y+14,side*10,3,0xe9b254,'iron','cone')
   }
   if(shield){
    for(let j=0;j<9;j++){
      const a=j*PI*2/9;
      egg(7,y+3+8*cos(a),8*sin(a),5.8,4.8,4.6,j%2?0xc4dcff:0xf8f4ff,'cloth');
    }
    for(let j=0;j<Math.min(4,shield);j++)dot(5-j*3,y+5,9.6,1.1,1.1,1.1,0x6ecfff,'light')
   }
   if(hunter)for(let s of [-1,1]){
     egg(-5,y-2,9*s,5,2.8,1.3,0xf9a622,'iron');
     form('cone',-10,y-2,9*s,3,4,1.3,0xffc64c,'iron',0,0,-PI/2);
     dot(-3,y-1,10.3*s,.65,.65,.65,black)
   }
   if(smart)for(let s of [-1,1]){
     beam(10,y+6,s*6,-3,y+7+sin(t*8)*1.3,s*9,2.1,0x0aa479,'cloth');
     beam(-3,y+7+sin(t*8)*1.3,s*9,-14-stride*6,y+9+sin(t*8-1)*2,s*9,1.8,0x67ffbe,'cloth','cone')
   }
   if(run.glow>0)for(let j=0;j<9;j++){
     let a=j*PI*2/9+t*3;
     dot(cos(a)*27,y+sin(a)*19,10,flare,flare*1.6,flare,skillColors[run.flash],'light')
   }
   egg(-1,y,0,17,8.7,7.1,ginger,'fur',0,0,.055+(o.tilt||0));
   egg(-1,y-3.1,0,13.7,6,6.1,cream,'fur');
   egg(-11,y+.5,0,8.9,9.3,7.5,ginger,'fur');
   egg(10,y+2,0,7.9,10.5,7.3,ginger,'fur',0,0,-.32);
   egg(13.5,y+1,0,5.7,8,6.3,cream);
   for(let side of [-1,1]){
    for(let end of [-1,1]){
     let ang=phase+end*1.12+side*PI*.5;
     let a=end*10,b=side*4.4,dx=sin(ang)*8*stride,up=Math.max(0,cos(ang))*6*stride;
     if(air){
       const rising=clamp(o.v/300,-1,1);
       dx=end*(6+3*stride)+rising*3;up=5+side*1.2+rising*end*2.4
     }else{dx+=juice.brake*end*3-juice.twist*o.dir*2.5}

     if(end>0){dx+=swipe*(14+rank*3+(o.fierce?6:0));up+=swipe*(14+rank)}
     let knee=a+end*-3+dx*.47,K=y*.57+up*.45;
     egg(a+dx*.23,y-2,b,4.7,7,3.6,ginger,'fur',0,0,dx*.058);
     beam(a,y-2,b,knee,K,b,3,ginger,'fur');dot(knee,K,b,3,3.1,3,ginger,'fur');
     beam(knee,K,b,a+dx,up+2,b,2.1,0xd47832,'fur');
     dot(a+dx+1,2.3+up,b,3.8,2.3,2.5,run.celestial?0xffbb31:cream);
     const px=a+dx,py=up+2;
     if(!mini&&end>0&&run.gear)beam(px,py,b,px,py+4,b,3.7,0x55dfff,'light');
     if(!mini&&end>0&&run.gear>=3)for(let j=-1;j<=1;j++)beam(px+3,py,b+j*2,px+13,py-2,b+j*3,1.2,0xff573c,'light','cone');
     if(end>0&&rank){
       form('rod',px,py+2,b,3.6,3,3.5,0x187985,'iron');
       for(let j=-1;j<=1;j++){
        let reach=(run.berserk?13:8)+rank*1.8+swipe*5;
        beam(px+2,py+1,b+j*1.7,px+reach,py-.9+j*.65+swipe*4,b+j*2.7,run.berserk?1.64:1.16,run.berserk?0xff9852:0x80faff,'light','cone')
       }
     }
     if(end<0&&spring){
       form('rod',px,py+2,b,3.55,3.5,3.5,0x8249c7,'iron');
       for(let j=0;j<3;j++)beam(px-1,py+2,b+side*2,px-9+j*2,py+4+j*2+Number(air)*2,b+side*3,1.55,0xe6beff,'light','cone')
     }

    }
    for(let j=0;j<5;j++){
     let xx=j*4-10;beam(xx,y+6,side*5,xx+2,y-1,6.96*side,.97,rust,'fur','cone')
    }
   }
   const head=y+11+(air?1:0)+.5*sin(t*2.4)-swipe*1.8-juice.brake*1.5;
   form('rod',13,y+6,0,7.7,2,7.7,0x08b5ab,'iron',0,0,-.44);dot(19,y+2,0,2.1,2.1,2.1,0xfab128,'iron');
   const gaze=o.gaze||0;
   if(gaze){
    parent.multiply(local.makeTranslation(16,head,0)).multiply(local.makeRotationY(-gaze*o.dir*.52)).multiply(local.makeTranslation(-16,-head,0))
   }
   egg(16,head,0,9.5,9.1,9.5,ginger,'fur');
   for(let s of [-1,1]){
    form('cone',14,head+8,5.5*s,4.9,11,4.2,ginger,'fur',s*.25,0,.17+.68*Math.max(juice.threat,run.dread));
    form('cone',15.4,head+8,6*s,3.45,8,3.3,0xdd885e,'solid',s*.25,0,.14+.68*Math.max(juice.threat,run.dread));
    egg(20,head-2,s*4,6,4.6,4.6,cream);
    if(!mini&&run.vampire){
     beam(23,head-4,s*4,24,head-11,s*4,1.6,cream,'solid','cone');
     beam(12,head+7,s*6,19,head-2,s*9,1.5,0xe01c44,'light')
    }

    if(swipe>.1||rush)beam(19,head+5,7*s,25,head+3.6,7*s,1.1,rush?0xc72721:rust);
    egg(22.6,head+1.6,s*5,2.55,3,2.5,0x40291b);
    egg(23.2,head+1.6,s*5.3,2.22,2.64,2.3,run.fury?0xffdf42:run.berserk?0xff3120:run.electric?0x45cfff:0xa2ce70,run.fury||run.berserk||run.electric?'light':'glass');
    egg(24.4,head+1.6,s*6,1.12+Math.max(juice.threat,run.dread)*.7,2.3,1.2,black,'glass');
    dot(25.4,head+2.5,s*6.4,.59,.69,.6,0xffffff,'light');
    for(let j=0;j<3;j++){
     beam(23,head-2-j,5*s,26-j,head-1-j*2,15*s,.17,cream);
     beam(14-j,head+3-j*2,8.6*s,18,head+1-j*2,9*s,.83,rust,'fur','cone')
    }
   }
   dot(26,head-1,0,1.3,1.2,2.15,0x643135);
   for(let i=-1;i<=1;i++)beam(17,head+8.7,i*3,22,head+5,i*3,1,rust,'fur','cone');
   if(gaze){
    parent.multiply(local.makeTranslation(16,head,0)).multiply(local.makeRotationY(gaze*o.dir*.52)).multiply(local.makeTranslation(-16,-head,0))
   }
   // Fine broken silhouette at the back, cheeks and the chest ruff.
   for(let i=0;i<(lightMode?12:43);i++){
    let x=rnd(i)*26-14,f=rnd(i+55),v=6*(2*f-1),hh=y+8.7*Math.sqrt(Math.max(0,1-x*x/360-v*v/65));
    beam(x,hh-.9,v,x-2.6,hh+1.25,v,.46,i%3?ginger:rust,'fur','cone')
   }
   let prev=[-15,y+1,0];
   for(let j=1;j<=12;j++){
    let u=j/12,q=[-15-23*sin(u*1.8)-stride*9*u,y+1+u*u*(22-13*stride)-sin(u*PI)*4+sin(t*4-u*3)*u*4,4*u*sin(t*3+u)+((o.tail||0)+juice.twist*5+juice.vy*.016)*u];
    let tint=!mini&&run.gear>=2&&j>8?0xc06cff:run.electric&&j>8?0x42deff:rush&&j>6?(j%2?0xff402d:0xffb350):j>10?cream:j%3===0?rust:ginger;
    beam(...prev,...q,2.75-u*.85,tint,rush&&j>6?'light':'fur');dot(...q,2.72-u*.85,2.72-u*.85,2.72-u*.85,tint,'fur');prev=q
   }
 }
 function beastModel(dog,step,king=false,mutant=false,undead=false){
   const body=undead?0x473b55:mutant?(dog?0xa53bd2:0x4ac899):king?0x554169:dog?0x9c512f:0x746076,skin=dog?0x432a29:0xef99a3;
   const y=(dog?17:10)+abs(sin(step))*(dog?2.8:1.3);
   egg(0,y,0,16,9,8,body,'fur');
   egg(13,y+5,0,9,8,7,undead?0xfce6bd:body,'fur');
   if(undead){
    for(let i=-1;i<=1;i++)egg(i*6,y,0,1.75,10,9,0xffefc9);
    box(0,y+9,0,24,3,3,0xe9dbb6)
   }
   egg(20,y+3,0,dog?8:6,4,5,dog?0xe6b378:0xac8493,'fur');
   dot(25,y+4,0,2,2,3,black);
   for(const s of [-1,1]){
    if(dog)form('cone',10,y+14,s*5,4,12,4,skin,'fur',s*.22,0,.2);
    else dot(10,y+11,s*6,4,5,2,skin);
    dot(17,y+7,s*6,1.7,1.4,1.3,king?0xffdb3a:0xff3a22,'light');
    if(dog||king)beam(22,y+2,s*3,22,y-3,s*3,1.5,cream,'solid','cone');
    for(const j of [-1,1]){
      const x=j*10+s*j*5*sin(step);
      beam(j*9,y,s*5,x,3,s*5,dog?3:2,body,'fur');
      dot(x+1,2,s*5,4,2,2,skin)
    }
   }
   beam(-11,y,0,-23,y+(dog?9:-4),0,dog?3:1.3,skin);
   beam(-23,y+(dog?9:-4),0,-32,y+sin(t*9)*4,0,dog?2:1,skin);
   if(dog)beam(9,y-6,0,9,y+8,0,8.3,0xb4222e,'iron');
   if(king){
    form('rod',12,y+14,0,8,4,8,0xffaf1b,'iron');
    for(let i=-1;i<=1;i++)form('cone',12+5*i,y+18,4,2.8,9,3,0xffd442,'light')
   }
 }
 function motherCrow(){
   const flap=sin(t*(run.flight?15:7)),body=run.flashHit?0xffe6ae:0x211e36;
   egg(0,23,0,15,18,14,body,'fur',0,0,.32);
   egg(7,35,0,13,12,12,body,'fur');
   beam(13,34,4,34,31,6,5.5,0xffb349,'iron','cone');
   beam(12,31,4,27,29,6,3.2,0xbf5621,'solid','cone');
   for(let s of [-1,1]){
     dot(14,38,s*8,3,2,2,0xff3e36,'light');
     beam(6,43,s*7,17,40,s*8,2.1,0x524673,'fur');
     beam(s*6,14,0,s*8,4,2,1.9,0xb97636);
     for(let k=-1;k<=1;k++)beam(s*8,4,2,s*8+k*3,1,10,1,0xffd86e,'iron','cone');
     const elbow=36+flap*17;
     beam(s*8,26,1,s*35,elbow,0,9,body,'fur');
     for(let j=0;j<7;j++){
       const x=18+j*4,h=25+(elbow-25)*j/6;
       beam(s*x,h,0,s*(x+12+j*4),h+flap*(10+j*2)-21+j*3,-8+j*2,5.8,j%2?0x4a4269:0x342e54,'fur','cone')
     }
   }
   for(let k=-1;k<=1;k++)beam(-4,23,k*4,-34,14+k*6,k*10,5,0x30254e,'fur','cone');
   for(let k=-1;k<=1;k++)form('cone',7+k*5,49,2,3,11-abs(k)*3,3,0xfeba52,'iron')
 }
 function cartArm(s){
   for(let i=-2;i<=2;i++)beam(i*5,-6,10,i*6,10,10,1,0xc2d3ce,'iron');
   for(let j of [-1,1]){
    box(0,j*8,0,28,2,22,0x91a6a9,'iron');
    dot(9*j,-12,7,3,3,3,black)
   }
   box(0,11,11,30,3,3,0xe94b36,'iron')
 }
 function golem(){
   const bob=sin(t*7)*3,steel=run.flashHit?0xffdaa3:0x416567;
   const lift=run.mark?clamp(1-(run.mark.at-run.time),0,1)*75:0;
   for(let s of [-1,1]){
    box(s*16,21+s*bob,0,20,36,22,0x383741,'iron');
    box(s*17,7+s*bob,4,25,12,33,steel,'iron');
    beam(s*24,77+bob,0,s*47,39+lift,6,10,0x605468,'iron');
    if(run.spiritHP>4){
     parent.multiply(local.makeTranslation(s*49,32+lift,8));cartArm(s);parent.multiply(local.makeTranslation(-s*49,-32-lift,-8))
    }else box(s*49,32+lift,8,18,20,20,0xae643f,'iron');
    for(let i=-1;i<=1;i++)box(s*49+i*7,18+lift,14,5,13,17,0x403948,'iron')
   }
   box(0,61+bob,0,61,52,37,steel,'iron');
   box(0,86+bob,0,66,6,41,0x293848,'iron');
   if(run.spiritHP>11){
    box(0,60+bob,20,34,37,7,0xdfd5ae);
    dot(0,57+bob,24,13,13,3,0x243139,'glass');dot(0,57+bob,27,9,9,2,0x4a7482,'glass')
   }else for(let i=-2;i<=2;i++)box(i*9,61+bob,20,4,30,4,0xff6028,'light');
   if(!run.split)for(let s of [-1,1])box(s*32,82+bob,0,22,19,34,0xe8a038,'iron');
   box(0,101+bob,0,34,23,26,0x8c8180,'iron');
   box(0,101+bob,14,29,13,3,0x251d30);
   for(let s of [-1,1])box(s*7,101+bob,16,8,4,3,0xff4932,'light')
 }
 function person(o){
  const jacket=o.rider?[0xffb649,0x45aac1,0xac5895][o.seat]:[0x99412e,0x426257,0x695778,0x87603b][o.id%4],skin=o.id%2?0x945538:0xc8865b,pants=0x3e4956;
  let p=o.joints?o.joints.map(j=>[j.x-o.x,o.y-j.y,0]):null;
  const gap=Math.hypot(cat.x-o.x,cat.y-o.y);
  const rest=restWeight(o);
  const a=o.step+o.id*.64,running=rest?0:o.rider?Number(!!o.flee):o.stun<=0&&gap<210?1:0,step=sin(a)*running,bob=abs(step)*2+.46*sin(t*3.1+o.id*2);
  const reach=o.rider?0:running*clamp((75-gap)/50,0,1);
  if(!p){
   p=[[0,39+bob,0],[4+running*3+reach*6,63+bob-reach*6,0],[7+running*3+reach*7,76+bob-reach*8,0]];
   for(let s of [-1,1]){
    let foot=s*(5+step*15),lift=running*Math.max(0,s*cos(a))*14;
    p.push([4+foot*.54+lift*.56,21+lift*.55,s*5],[foot,4+lift,s*5])
   }
   for(let s of [-1,1])p.push([3-s*step*10*(1-reach)+reach*17,48+bob-reach*3,s*11],[9-s*step*17*(1-reach)+reach*20,43+running*12-s*step*4-reach*25,s*10])
  }
  if(rest){
    // The bench is 19 units high. Compensate for each passenger's scale.
    const scale=o.school?.68:o.elder?.92:1;
    const seat=o.rider?19/scale+5:9;
    const lie=o.pose==='lie';
    function pose(i,x,y,z){
      const v=p[i];v[0]+=(x-v[0])*rest;v[1]+=(y-v[1])*rest;v[2]+=(z-v[2])*rest
    }
    pose(0,0,lie?10:seat,0);
    pose(1,lie?-24:3,lie?10:seat+23,0);
    pose(2,lie?-37:7,lie?12:seat+36+bob,0);
    for(let side of [-1,1]){
      const k=side<0?3:5,el=side<0?7:9;
      pose(k,o.rider?22:19,lie?10+side*3:seat+2,side*7);
      pose(k+1,lie?39:o.rider?25:34,o.school?12:4,side*8);
      pose(el,lie?-15:6,lie?7:seat+12,side*12);
      pose(el+1,lie?-4:17,lie?10:seat+6,side*10)
    }
  }
  let hip=p[0],shoulder=p[1],head=p[2],lean=-Math.atan2(shoulder[0]-hip[0],shoulder[1]-hip[1]);
  function local(x,y,z){return [hip[0]+x*cos(lean)-y*sin(lean),hip[1]+x*sin(lean)+y*cos(lean),z]}
  egg(...local(0,1,0),8,8,10,pants,'cloth',0,0,lean);
  egg(...local(0,14,0),9.7,16,12,jacket,'cloth',0,0,lean);
  if(o.elder&&!o.dead){
    form('cone',0,34-8*rest,0,16,30,14,0x764473,'cloth');
    for(let side of [-1,1]){
      const z=side*12;
      const hand=p[side<0?8:10];hand[0]=20;hand[1]=42;hand[2]=z;
      beam(11,2,z,18,42,z,1.4,0xbac9cd,'iron');
      beam(19,42,z,34,3,z,1.4,0xbac9cd,'iron');
      beam(13,42,z,25,42,z,2,black);
      dot(34,3,z,3,3,1.7,black)
    }
    beam(29,17,-12,29,17,12,1.4,0xbac9cd,'iron')
  }
  if(o.school&&!o.dead){
    box(...local(-9,14,0),10,21,19,0x292d49,'cloth',0,0,lean);
    box(...local(-12,15,0),7,3,21,0xffbf55,'cloth',0,0,lean)
  }
  if(o.armor&&!o.dead)for(let s of [-1,1]){
    egg(...local(1,21,s*12),11,8,6,0x465465,'iron',0,0,lean);
    for(let j=-1;j<=1;j++)beam(...local(-5+j*5,20,s*18),...local(-2+j*5,25,s*18),1.3,0xffbc42,'light')
  }
  egg(...local(-4,23,0),9,6,13,0x423631,'cloth',0,0,lean);
  beam(...local(9,3,0),...local(9,24,0),.84,0xd0b58f,'iron');
  if(!o.rider&&!lightMode&&!o.dead)for(let j=0;j<12;j++){let ang=j*PI/6;form('cone',...local(8*cos(ang),2,9*sin(ang)),2.8,7+rnd(j)*6,3.3,jacket,'cloth',0,0,PI+lean)}
  for(let i=0;i<2;i++){
    let s=i*2-1,k=p[3+i*2],shoe=p[4+i*2],el=p[7+i*2],hand=p[8+i*2],root=local(0,23,9*s);
    beam(...local(0,1,5*s),...k,5.2,pants,'cloth');egg(...k,5,5.8,5,pants,'cloth');
    beam(...k,...shoe,4.3,pants,'cloth');egg(shoe[0]+2.5,shoe[1],shoe[2],7.7,4.2,4.8,0x3c2d25,'cloth');
    box(shoe[0]+2.5,shoe[1]-2.8,shoe[2],14,1.8,8,0xa5947b);
    if(!lightMode&&!o.rider&&!o.dead)for(let j=-1;j<=1;j++)box(k[0]+2,k[1]+j*1.8,k[2]+3*s,4.5,.9,2,j?0xb9ab92:skin,'cloth',0,0,s*.18);
    egg(...root,5.8,6.3,5.5,jacket,'cloth');beam(...root,...el,4.9,jacket,'cloth');dot(...el,4.8,4.8,4.8,0x5d4934,'cloth');beam(...el,...hand,4,jacket,'cloth');egg(...hand,3.2,4.6,3.7,skin)
  }
  beam(...shoulder,...head,5,skin);
  function face(x,y,z){return [head[0]+x*cos(lean)-y*sin(lean),head[1]+x*sin(lean)+y*cos(lean),z]}
  egg(...head,7.4,9.7,7.3,skin,'solid',0,0,lean);
  if(!o.rider)egg(...face(3,-5,0),6,6.6,6.7,0x443127,'cloth',0,0,lean);
  egg(...face(7.6,-1,0),2.5,2.6,1.9,skin);
  for(let s of [-1,1]){
   egg(...face(0,-1,s*7),1.9,2.5,1.4,skin);
   egg(...face(6.75,1,s*3.65),1.5,1.25,1.45,0x140e0a);
   beam(...face(7,2,s*2),...face(6,3,s*5),.94,black)
  }
  if(o.elder){
    egg(...face(-2,6,0),10,6,9,0xd6d2c8,'cloth');egg(...face(-10,8,0),5,5,5,0xeee6df,'cloth');
    for(let j of [-1,1])dot(...face(7.5,1,j*4),1.3,2.5,2.8,0x524758,'glass');
    return
  }
  if(o.school){
    egg(...face(-2,6,0),9,6,9,0x3a2820,'cloth');
    if(o.seat===1)egg(...face(-9,1,0),4,8,4,0x483325,'cloth');
    else box(...face(5,7,0),16,2,14,0xf3af42,'cloth');
    return
  }
  egg(...face(0,7.5,0),8.6,5.6,8.4,0x342f31,'cloth',0,0,lean);
  form('rod',...face(0,5.5,0),8.8,2,8.7,0x484444,'cloth',0,0,lean);
  if(o.id%2===0)box(...face(7.8,6.3,0),6,1.3,12,0x423837,'cloth',0,0,lean)
 }
 function streetProp(o){
   const h=o.height,W=o.width,u=o.age,near=abs(cat.x-o.x)<68&&abs(cat.y-o.y)<23;
   const red=0xbc302c,blue=0x83edff,metal=0x99a3ac,wood=0xaa663a;
   function eyes(x,y,z){for(let s of [-1,1])dot(x+s*3,y,z,1.8,.83,.9,0xff613a,'light')}
   if(o.type==='yarn'){
     const v=13+sin(t*4)*2;
     dot(0,v,0,10,10,10,0xe43989,'cloth');
     for(let j=-1;j<=1;j++)beam(-7,v+4*j-4,7,7,v+4*j+4,7,1.2,0xffabda,'light');
     beam(4,v-7,2,17,2,5,1,0xff85c9,'cloth')
   }else if(o.type==='ghost'){
     const v=12+sin(t*5)*3;
     dot(0,v,0,8,6,4,0x69ffdf,'light');
     for(let k=-1;k<=1;k++)dot(k*7,v+11-abs(k)*3,0,3,4,3,0xc7fff2,'light')
   }else if(o.type==='milk'){
     const v=13+sin(t*3)*1.4;
     box(0,v,0,13,19,12,ivory);box(0,v-2,0,13.3,8,12.3,0x2286cf);
     for(let side of [-1,1])box(side*3.3,v+12,0,9,1.5,12,ivory,'solid',0,0,-side*.68);
     box(0,v+16,0,2,3,12,0x2286cf);dot(0,v-2,6.3,2.2,3,.6,ivory)
   }else if(o.type==='bell'){
     const v=12+sin(t*4)*2;
     egg(0,v,0,8,10,8,0xffb333,'iron');form('rod',0,v-6,0,10,3,10,0xffcc52,'iron');
     dot(0,v-9,0,3,3,3,0xfe9b1a,'iron');dot(0,v+11,0,2,3,2,0xffdd66,'light')
   }else if(parkSurface(o)){
     box(0,h-3,-22,W*2,6,68,steel,'iron');box(0,h-1,12,W*2,2,2,0x5bfadc,'light');
     for(let j of [-1,1]){
       beam(j*(W-6),0,-34,j*(W-6),h,-34,2,steel,'iron');
       beam(j*(W-6),h-25,-34,j*(W-6),h-5,8,1.6,steel,'iron')
     }
     if(o.type==='balcony'){
       for(let i=-4;i<=4;i++)box(i*10,h+10,-37,2,20,2,steel);
       box(0,h+20,-37,W*2,2,3,metal)
     }else for(let i=-W+6;i<W;i+=12)box(i,h-5,-22,3,3,68,metal,'iron')
   }else if(o.type==='mesh'||o.type==='pipe'){
     for(let j of [-1,1])beam(W*j,0,-19,W*j,h+5,-19,o.type==='pipe'?3:1.7,metal,'iron');
     for(let i=0;i<6;i++){
       box(0,6+i*9,-19,2*W,1,2,metal);
       if(o.type==='mesh')box(i*9-22,h/2,-19,1,h,1,metal)
     }
   }else if(o.type==='cart'){
     for(let s of [-1,1]){
       dot(s*11,3,7,3.2,3.2,2,black);beam(-15,9,s*8,16,9,s*8,1.25,metal,'iron');
       beam(-18,25,s*8,17,25,s*8,1.25,metal,'iron');
       for(let j=-3;j<=3;j++)beam(j*4.4,9,s*7,j*5.5,25,s*8,.63,metal,'iron');
       beam(-10,4,s*7,-21,33,s*7,1.2,metal)
     }
     box(-21,33,0,4,3,19,red);box(0,16,0,31,1,17,steel)
   }else if(o.type==='can'){
     let a=o.vx?u*13:0;
     form('rod',0,14,0,11,26,11,metal,'iron',0,0,a);
     for(let i of [-1,1])form('rod',-sin(a)*13*i,14+cos(a)*13*i,0,12,2,12,steel,'iron',0,0,a)
   }else if(o.type==='bag'&&!o.broken){
     egg(0,11,0,17,13,14,0x29253b,'glass');form('cone',0,25,0,5,9,5,0x49364d,'cloth',0,0,PI);
   }else if(o.type==='hydrant'){
     if(!o.demolished){form('rod',0,10,0,6,20,6,red,'iron');form('rod',0,14,0,4,20,4,red,'iron',0,0,PI/2)}
     if(!o.broken)egg(0,21,0,7,5,7,red,'iron');
     else if(o.demolished||u<3)for(let i=0;i<24;i++){
       let q=(u*1.6+i/28)%1;
       dot(q*(i%2?1:-1)*23,(o.demolished?1:20)+q*(1-q)*(o.demolished?295*Math.min(1,o.spray*2):220),sin(i)*q*14,1.4,3,1.4,blue,'light')
     }
   }else if(o.type==='fence'){
     const a=Math.min(1,u*3)*1.53;
     for(let i=-3;i<=3;i++)box(i*9,h*cos(a)/2+1,-sin(a)*19,8,h,3,i%2?wood:0xb98451,'stucco',-a);
     for(let j of [9,29])box(0,2+j*cos(a),3-j*sin(a),64,5,3,wood,'solid',-a)
   }else if(o.type==='window'){
     box(0,30,-29,90,60,5,wood);box(0,30,-25,84,54,2,0x161324);
     if(!o.broken){
       box(0,30,-23,83,52,2,0x36525d,'glass');
       let px=sin(t*1.8)*26;
       if(run.dread){
         let rx=clamp(cat.x-o.x,-26,26)+sin(t*2)*5;
         egg(rx,14,-19,10,5,2,0x996245);dot(rx+8,19,-19,5,5,2,0xcc7c46);
         for(let j of [-1,1])form('cone',rx+8+j*3,24,-19,2,5,1,0xcc7c46)
       }
       egg(px,33,-21,7,10,2,black);egg(px,11,-21,13,18,2,black);eyes(px,34,-18);
       for(let j of [-1,1])box(j*28,34,-18,1,33,1,0x94b4b9,'glass',0,0,-.31)
     }
     box(0,29,-16,3,57,2,steel);box(0,59,-21,94,7,20,red);
     for(let i=-4;i<=4;i++)box(i*10,59,-10,5,7,2,ivory)
   }else if(o.type==='stop'){
     const z=-7;
     for(let j of [-1,1]){
       box(j*47,43,z,4,86,5,steel,'iron');
       box(j*31,8,z+9,4,16,10,metal,'iron')
     }
     box(0,46,z-3,90,62,2,0x255662,'glass');
     box(0,83,z+7,110,6,36,0x107d82,'iron');box(0,80,z+25,108,2,2,0xffdc86,'light');
     box(0,17,z+9,80,4,15,wood);box(0,26,z+3,80,10,3,wood);
     box(-25,52,z,29,37,2,ivory);box(-25,64,z+2,26,5,1,red);
     for(let j=0;j<5;j++)box(-26,57-j*4,z+2,19-j%3*4,1,1,steel);
     box(59,45,z+16,2,90,3,metal,'iron');box(59,85,z+17,23,24,3,0x157eb0);
     box(59,86,z+19,16,15,1,ivory);box(59,88,z+20,12,6,1,black);
     for(let j of [-1,1])dot(59+j*5,79,z+21,2,2,1,black)
   }else if(o.type==='car'){
     const z=-21,d=o.damage||0,hit=(o.kick||0)/.17,paint=d<5?0xc95427:0x923720;
     const lift=hit*3,base=Math.max(4,26-d*2.35)+lift;
     box(0,base,z,113,Math.max(5,18-d),30,d===10?steel:paint,'iron');
     box(0,Math.max(2,base-7),z+16,111,3,2,black);
     if(d<8){
       const roof=base+24-d*2.55;
       if(d<4)box(-5,base+14,z-3,65,16,24,0x193443,'glass');
       for(let j of [-1,1])beam(j*34-4,base+5,z+9,j*27-6,roof,z+9,1.8,metal,'iron');
       box(-5,roof,z-3,70,4,27,paint,'iron',0,0,-d*.021);
       if(d>=2&&d<4)for(let j of [-1,1])beam(-6,base+13,z+10,j*12,base+14+j*5,z+10,.7,ivory)
     }
     for(let j of [-1,1]){
       const flat=Math.max(3,13-Math.max(0,d-4)*2),x=j*(36+Math.max(0,d-6)*3);
       dot(x,flat,z+12,13,flat,6,black);dot(x,flat,z+17,7,flat*.55,2,metal,'iron');
       if(d<7)box(j*54,base+1,z+15,7,6,2,o.alarm&&u<2.2&&sin(u*18)>0?0xff4931:ivory,'light');
       if(d<6)box(j*15,base+3,z+16,6,1.6,2,metal,'iron');
       if(d>=8)box(j*21,base+4,z,47,4,24,paint,'iron',0,0,j*(10-d)*.12)
     }
     if(d>0&&d<8)box(43,base+10+hit*6,z,24,3,29,paint,'iron',0,0,.19+.08*d+hit*.3);
     if(d===10){
       for(let i=-2;i<=2;i++){
         box(i*19,8+(i%2)*1.4,z+11,21,3,13,i%2?0xb94a25:0x82301e,'iron',0,0,i%2?-.21:.16);
         beam(i*18-10,6,z+18,i*18+3,9+i%2,z+18,1.1,metal,'iron')
       }
       box(-41,6,z+21,15,4,1,ivory,'iron',0,0,-.22);
       box(24,10,z+5,13,2,8,blue,'glass',0,0,.21)
     }
     if(d<5)eyes(0,7,z+18)
   }else if(o.type==='drain'){
     box(0,.7,0,46,1,18,black);
     for(let j=-4;j<=4;j++)box(j*5,1.5,0,2,1,18,steel);
     if(near||run.hunt!=null)for(let s of [-1,1]){
       let y=12+9*sin(t*6+s);
       beam(9*s,0,0,s*14,y,0,2.8,0x554b67);
       for(let j=-2;j<=2;j++)beam(s*14,y,0,s*14+j*2,y+7-abs(j),2,.85,0xa49bb1)
     }
   }else if(o.type==='flock'&&u<1.6)for(let j=0;j<6;j++){
     let x=j*11-32+u*(j-2)*51,y=5+u*(79+j*12),z=sin(j*57)*12;
     dot(x,y,z,6,3.5,3.5,0x68768b);dot(x+4,y+4,z,3,3,3,0x366263);
     for(let s of [-1,1])beam(x,y,z,x-4,y+(u?sin(u*26+j)*11:1),z+s*(u?10:3),2.3,metal)
   }
 }
 function prop(o){
   if(o.kind===6)return streetProp(o);
   if(o.kind===1){
    let y=17+2*sin(t*3+o.x);
    egg(0,y,0,10,5,4,0x60e7cc,'iron');egg(1,y-1,0,8,3.8,4.1,0xffeac6);
    for(let s of [-1,1]){
      beam(-8,y,0,-14,y+s*5,0,3.7,0x35eacb,'light','cone');
      dot(6,y+1,3*s,1.35,1.4,1.1,black)
    }
    plane(0,y,0,42,42,0x1ec9ac,'glow');return
   }
   if(o.kind===5){
     let y=21+sin(t*3)*2;
     beam(-8,y-8,0,8,y+8,0,5,0xe6f4e7,'iron');beam(-5,y-5,0,6,y+6,0,5.2,0xaaff27,'light');
     beam(-14,y-14,0,-8,y-8,0,2,steel);beam(-18,y-10,0,-10,y-18,0,1.6,ivory);beam(8,y+8,0,16,y+16,0,.72,ivory,'iron');
     plane(0,y,0,59,59,0x94ff22,'glow');return
   }
   if(o.kind===3){
    let metal=o.id%2,body=metal?0x2d6b64:0xce8746;
    box(0,15,0,32,29,28,body,metal?'iron':'stucco');
    for(let s of [-1,1]){box(s*15,15,15,3,30,2,body);box(0,15+s*13,15,32,3,2,body)}
    if(!metal)for(let s of [-1,1])box(0,15,16,3,36,2,0xc58349,'solid',0,0,s*.78);
    else{let rattle=run.dread*Math.max(0,sin(t*5+o.id))*abs(sin(t*21))*8;
     box(0,31+rattle,0,35,4,31,dark,'iron',0,0,rattle*.04);
     if(rattle>3)for(let j of [-1,1])dot(j*5,31,11,1.6,1,1,red,'light');for(let j=-2;j<=2;j++)box(j*5,15,14,2,23,2,0x398379,'iron')}
   }
   if(o.kind===4){
    box(0,13,0,69,26,28,0xd59c59,'stucco');
    for(let s of [-1,1]){
     box(s*36,25,0,12,1,29,0xc28c51,'solid',0,0,s*.46);
    }
    for(let i=0;i<4;i++){
      let x=-24+i*16,y=31-(run.quiet&&!o.past?6:0)+(o.past&&run.joy>0?12*abs(sin(run.joy*8+i*.7)):0)+sin(t*3+i)*1.5+(i===3?-2:0),co=litter[i][1];
      egg(x,y,0,8,8,8,co);
      for(let j of [-1,1]){
        form('cone',x+j*5,y+7,0,3.5,8,4,co);
        dot(x+j*3,y+1,7,1.7,i===1?.4:2,1.4,black);
        if(i!==1)dot(x+j*3,y+2,8,.6,.6,.6,white,'light')
      }
      dot(x,y-1,8,1,.8,.9,0xff9797)
    }
    if(nest.food>=6)box(0,24,14,68,4,4,0x419c97,'cloth');
   }
 }
 const chunks=new Map(),active=new Map(),P=new T.Vector3();
 const distance=553,pitch=.365;
 let lastW=0,lastH=0,slow=0,cap=lightMode?.55:1.1,loss=false,prev=-1,resetId=0;
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();loss=true;canvas.hidden=true});
 canvas.addEventListener('webglcontextrestored',()=>{loss=false;canvas.hidden=false});
 function project(x,y,z){
  P.set(x,y,z).project(camera);return [(1+P.x)*w*.5,(1-P.y)*h*.5]
 }
 function Z(y){return (y-218)*1.74}
 function dispose(b){for(const a of b.values()){scene.remove(a.mesh);a.mesh.dispose()}}
 // Directional shutter blur in display space. Read back only on the GPU, only during a burst.
 const shutter=new T.Scene(),screenCamera=new T.Camera(),corner=new T.Vector2();
 const uniforms={frameTex:{value:null},travel:{value:new T.Vector2()},focus:{value:new T.Vector2()},ratio:{value:1},radius:{value:.2}};
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms,depthWrite:false,depthTest:false,toneMapped:false,
   vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`uniform sampler2D frameTex;
    uniform vec2 travel,focus;
    uniform float ratio,radius;
    varying vec2 st;
    void main(){
     vec2 offset=(st-focus)*vec2(ratio,1.);
     float weight=smoothstep(radius,radius+.32,length(offset));
     vec2 stepUV=travel*weight*.5;
     vec3 c=texture2D(frameTex,st).rgb*.4;
     c+=(texture2D(frameTex,st+stepUV).rgb+texture2D(frameTex,st-stepUV).rgb)*.21;
     c+=(texture2D(frameTex,st+stepUV*2.).rgb+texture2D(frameTex,st-stepUV*2.).rgb)*.09;
     gl_FragColor=vec4(c,1.);
    }`
 }));
 quad.frustumCulled=false;shutter.add(quad);
 function speedBlur(){
   const J=juice;
   if(steady||lightMode||J.blur<.045||frameCost>30||mode!=='play')return;
   let tex=uniforms.frameTex.value;
   if(!tex||tex.image.width!==lastW||tex.image.height!==lastH){
     if(tex)tex.dispose();
     tex=new T.FramebufferTexture(lastW,lastH);
     tex.minFilter=tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;
     uniforms.frameTex.value=tex
   }
   const [x,y]=project(cat.x,cat.z+17*cat.size,Z(cat.y));
   uniforms.focus.value.set(x/w,1-y/h);uniforms.ratio.value=w/h;
   uniforms.radius.value=(55+18*cat.size)/h;
   uniforms.travel.value.set((.6*J.pan+.4*J.vx)*.013*J.blur/w,-J.vy*.009*J.blur/h);
   renderer.copyFramebufferToTexture(corner,tex);
   renderer.render(shutter,screenCamera)
 }
 function sideRoom(center){
  const market=run.room.market;
  const id=run.room.id;
  if(id>=6){
   const lab=id===6;
   box(center,-5,0,w*2+1000,10,1000,lab?0x305562:0x493943);
   box(center,170,-152,w*2+1000,400,15,lab?0x122c40:0x211727);
   for(let i=Math.floor((center-w)/150)-1;i<=Math.ceil((center+w)/150)+1;i++){
    const x=i*150;
    box(x,0,0,2,1,380,0x211828);
    if(lab){
     const light=i%2?0x58ffcf:0x44ceff;
     box(x,78,-125,79,139,12,0x164d59);
     for(let s of [-1,1]){
      box(x+42*s,78,-113,4,131,8,light,'light');
      box(x,78+s*69,-110,100,15,42,0x788b96,'iron')
     }
     for(let j=0;j<9;j++){
      const u=t*1.7+j*.8+i;
      dot(x+23*sin(u),29+j*12,-106,5,5,5,light,'light');
      dot(x-23*sin(u),29+j*12,-106,4,4,4,0xf5ffec,'light')
     }
     plane(x,2,-40,110,132,light,'glow',-PI/2)
    }else{
     box(x,75,-122,28,175,37,0x71616a);
     for(const y of [12,146])box(x,y,-116,47,17,45,0x968070);
     for(let j=0;j<3;j++){
      box(x+75,14+j*43,-115,99,8,42,0x675965);
      for(let k=-1;k<=1;k++){
       const px=x+75+k*29,py=32+j*43;
       egg(px,py,-103,12,13,10,0xdbc29c);
       for(let s of [-1,1])dot(px+5*s,py,-94,3,4,2,0x281635)
      }
     }
     egg(x,91+sin(t*7+i)*2,-86,6,13,6,0xffbe54,'light');
     plane(x,90,-79,87,95,0xff7145,'glow')
    }
   }
   return
  }
  if(id>=3){
   const pet=id===3,shop=id===4;
   box(center,-5,0,w*2+1000,10,1000,pet?0x43666b:shop?0x714137:0x46325c);
   box(center,170,-152,w*2+1000,400,15,pet?0x153138:shop?0x511d27:0x231a3b);
   for(let i=Math.floor((center-w)/160)-1;i<=Math.ceil((center+w)/160)+1;i++){
    const x=i*160;
    box(x,0,0,2,1,380,0x251631);
    if(pet){
     for(const y of [35,105]){
      box(x,y,-122,144,64,30,0x0e2028);
      box(x,y-31,-103,148,5,44,0x598b88,'iron');
      for(let k=-4;k<=4;k++)if(k||i%2)box(x+k*16,y,-90,3,60,4,0x819595,'iron');
      if((i+y)%3)for(let s of [-1,1])dot(x+s*6+8,y,-99,3,2,2,0xcaff45,'light')
     }
     box(x,148,-100,104,5,6,0x7effcc,'light');
     plane(x,3,-51,100,95,0x45ff99,'glow',-PI/2)
    }else if(shop){
     box(x,40,-118,158,80,36,0xbba894);
     for(let k=-2;k<=2;k++)box(x+k*32,40,-99,2,80,2,0x60464a);
     box(x,84,-116,160,9,54,0x472523);
     box(x,174,-88,161,6,6,0x999890,'iron');
     for(let s of [-1,1]){
      const h=128+10*s;
      beam(x+38*s,174,-88,x+38*s,h,-88,3,black);
      box(x+38*s,h,-88,35,24,4,0xb8c5ca,'iron');
      box(x+38*s,h-11,-88,35,3,4,0xffffff,'light')
     }
     plane(x,94,-90,131,89,0xff3827,'glow')
    }else{
     box(x,87,-125,106,144,9,0x151127);
     box(x,89,-118,93,128,4,0x6960ac,'light');
     dot(x+19,117,-114,16,16,2,0xfff7ce,'light');
     box(x,90,-109,6,135,5,0x1c1530);box(x,90,-109,97,7,5,0x1c1530);
     for(let s of [-1,1])box(x+55*s,84,-99,28,171,14,0x572652,'cloth');
     plane(x,1,-12,114,150,0x946bff,'glow',-PI/2)
    }
   }
   return
  }
  const ground=market?0x9b7060:0x2b474b;
  box(center,-5,0,w*2+1000,10,1000,ground);
  box(center,180,-158,w*2+1000,420,15,market?0x22445c:0x192937);
  for(let i=Math.floor((center-w)/166)-1;i<=Math.ceil((center+w)/166)+1;i++){
   const x=i*166;
   box(x,0,0,2,1,380,0x172034);
   if(market){
    for(const side of [-1,1])box(x+side*78,83,-109,7,166,7,0x573e2d);
    for(let j=0;j<8;j++){
     const c=j%2?0xffe8cd:i%2?0xc73d36:0x269d93;
     box(x-72+20.5*j,141,-113,21,5,75,c,'solid',.24);
     box(x-72+20.5*j,120,-77,21,22,5,c)
    }
    box(x,31,-115,149,61,52,0xa86036);box(x,63,-112,156,6,58,0xecd1ab);
    for(let j=-2;j<=2;j++){
     egg(x+j*27,71,-94,12,6,5,j%2?0x54acc1:0xef8456,'iron');
     dot(x+j*27+6,72,-89,1.6,1.6,1,black)
    }
    beam(x,135,-84,x,100,-84,1.2,black);
    egg(x,95,-84,8,12,8,0xff7734,'light');plane(x,96,-81,57,57,0xff7034,'glow')
   }else{
    box(x,124,-128,17,262,40,0x344552);
    egg(x+80,51,-142,60,59,14,0x080c19);
    for(let k=0;k<10;k++){
     const a=k*PI/10,b=a+PI/10;
     beam(x+80+60*cos(a),51+60*sin(a),-119,x+80+60*cos(b),51+60*sin(b),-119,7,0x526369,'iron')
    }
    for(let j=-3;j<=3;j++)box(x+80+j*14,47,-118,5,94-4*j*j,6,0x39434b,'iron');
    beam(x,135,-110,x+166,135,-110,11,0x86523b,'iron');
    box(x+80,158,-115,62,5,8,0x73ffca,'light');
    plane(x+80,152,-86,145,98,0x45d7a8,'glow');
    box(x,0,-80,168,2,31,0x177d73,'glass');
    box(x,0,120,168,2,17,0x1a7468,'glass')
   }
  }
 }
 function frame(list){
   if(loss)return false;
   const wide=w>750;
   if(rawFrame>110&&t>.14)slow+=5;else if(frameCost>35)slow++;else slow=Math.max(0,slow-1);
   if(slow>7&&!lightMode&&(frameCost>47||rawFrame>110)){
     lightMode=true;cap=.58;renderer.shadowMap.enabled=false;
     for(let [k,m] of Object.entries(materials)){
       if(m.isMeshStandardMaterial)materials[k]=new T.MeshLambertMaterial({map:m.map,emissive:m.emissive,emissiveMap:m.emissiveMap});
     }
     for(const rows of [...chunks.values(),active])for(let b of rows.values())if(b.mesh)b.mesh.material=materials[b.material]
   }
   if(slow>12&&cap>.43){cap=Math.max(.43,cap*.75);slow=0}
   let mult=Math.min(cap,Math.sqrt(1100000/(c.clientWidth*c.clientHeight||1)));
   let W=Math.max(320,round(c.clientWidth*mult)),H=round(W*h/w);
   if(lastW!==W||lastH!==H){lastW=W;lastH=H;renderer.setSize(W,H,false);camera.aspect=w/h;camera.fov=2*Math.atan(h/(distance*2))*180/PI;camera.updateProjectionMatrix()}
   if(camera.zoom!==juice.zoom){camera.zoom=juice.zoom;camera.updateProjectionMatrix()}
   let center=cam+w*.5+juice.kick;
   camera.position.set(center,56+distance*sin(pitch),distance*cos(pitch));camera.rotation.set(-pitch,0,0);camera.updateMatrixWorld();
   sky.position.copy(camera.position);
   let town=(district-1)%3;
   const keys=[0xffd29b,0xffba87,0xabbcfb],mist=[0xe2be9b,0xb99887,0x7b829f],skyColors=[0x779fc9,0x7f849e,0x414872];
   let mix=clamp((cat.x-(district-originBlock-1)*LENGTH+80)/330,0,1);mix=mix*mix*(3-2*mix);
   let before=district===1?0:(town+2)%3;
   function tint(out,palette){out.set(palette[before]).lerp(col.set(palette[town]),mix)}
   tint(key.color,keys);tint(scene.fog.color,mist);tint(sky.material.uniforms.warm.value,mist);tint(sky.material.uniforms.high.value,skyColors);
   const snap=center;
   key.position.set(snap-360,640,300);key.target.position.set(snap,0,-90);
   point.position.set(cat.x,42+cat.z,Z(cat.y)+18);point.color.set(cat.power?0x99ff54:0xffbd71);point.intensity=cat.power?470:85;
   const min=Math.floor((center-w*1.16-150)/432),max=Math.floor((center+w*1.16+150)/432);
   // Rebase the existing street with the actors. Keep one spare chunk at each
   // edge to avoid allocation churn during reversals.
   if(prev!==originBlock){
     const shift=originBlock-prev;
     if(shift===30){
       const old=Array.from(chunks);chunks.clear();
       for(const [i,b] of old){
         for(const a of b.values())a.mesh.position.x-=shift*LENGTH;
         chunks.set(i-shift*3,b)
       }
     }else{for(const b of chunks.values())dispose(b);chunks.clear()}
     prev=originBlock
   }
   for(let i=min;i<=max;i++)if(!chunks.has(i)){
     let chunk=i+originBlock*3,zone=Math.floor(Math.max(0,chunk)/3)%3;
     chunks.set(i,build(i*432,zone,chunk+36))
   }
   for(let [i,b] of chunks)if(i<min-1||i>max+1){dispose(b);chunks.delete(i)}
   for(const b of chunks.values())for(const v of b.values())v.mesh.visible=!run.room;
   batch=active;for(const a of active.values())a.count=0;
   if(run.room)sideRoom(center);
   else if(routeName()){
    const x=hatchX(),z=Z(255),tint=[0,0x64ffad,0xffb742,0xcaff45,0xff5142,0xcd88ff,0x41ffff,0xe8c174][district%10];
    form('rod',x,1,z,28,2,28,0x12202b);
    for(let i=-2;i<=2;i++)box(x+i*8,2,z,3,2,39-5*abs(i),0x768896,'iron');
    for(let i=0;i<16;i++)dot(x+28*cos(i*PI/8),3,z+28*sin(i*PI/8),2,2,2,tint,'light');
    plane(x,5,z,95,95,tint,'glow',-PI/2)
   }
   let dread=run.dread||0;
   materials.fur.emissive.setRGB(.21*dread,.071*dread,.012*dread);key.intensity=2.85-1.8*dread;hemi.intensity=1.55-.71*dread;
   if(dread)scene.fog.color.lerp(col.set(0x44345b),dread*.8);
   if(!run.room)for(let i=Math.floor((center-w)/432);i<=Math.ceil((center+w)/432);i++){
     const x=i*432+190;
     const alive=!dread||x>cat.x-260+dread*320;
     if(alive&&(reduced||sin(t*5+i)+sin(t*11)<1.72)){
       box(x,152,-93,17,1,9,0xffe8ba,'light');plane(x,152,-88,54,54,0xffba65,'glow');
       plane(x,4,-55,101,76,0xffb769,'glow',-PI/2)
     }
     if(dread&&i%3===0){
       const xg=x+150*sin(t*.58),h=287+sin(t*2)*7;
       egg(xg,h,-384,30,54,33,0x130f21);
       egg(xg,h-120,-384,95,104,55,0x171628);
       for(let s of [-1,1]){
         dot(xg+s*12,h,-353,4,2,3,0xff825e,'light');
         beam(xg+s*71,h-73,-384,xg+s*129,h-202,-365,18,0x181522)
       }
     }
   }
   for(const part of run.scrap){
     const u=(run.time-part.born)/.88;
     group(part.x+part.side*(25+82*u),8+(1-u)*(58+150*u),Z(part.y)+u*28,1-u**5,u*8);
     if(part.i===0){box(0,0,0,17,32,8,0xdfd5ae);dot(0,0,5,8,9,2,0x303846)}
     else if(part.i===1)box(0,0,0,22,19,34,0xe8a038,'iron');
     else cartArm(part.side);
     parent.identity()
   }
   if(run.hunt!=null||run.sighting){
     group(run.sighting||run.hunt,0,run.sighting?-135:run.warning?-118:Z(cat.y),run.sighting?.7:run.warning?.8+.2*run.dread:1);
     const dark=run.flashHit?0xffe6bb:0x0c0919;
     if(run.beast==='warden'&&run.hunt!=null){
       group(run.hunt,0,run.warning?-110:Z(cat.y),run.warning?1.6:2.15,-.64);
       beastModel(true,t*11,true);
       box(0,29,0,20,7,21,0x2a354b,'iron');
       for(let i=-1;i<=1;i++)box(6*i,33,0,3,3,19,0xff6333,'light')
     }else if(run.beast==='crow'&&run.hunt!=null){
       group(run.hunt,run.altitude,run.warning?-118:Z(run.birdY),run.warning?.77:1,run.flight?.dir===-1?PI+.35:-.35);motherCrow()
     }else if(run.beast==='king'&&run.hunt!=null){
       if(!run.buried){group(run.hunt,0,run.warning?-118:Z(cat.y),run.warning?1.9:2.35,-.65);beastModel(false,t*11,true)}
     }else if(run.beast==='golem'&&run.hunt!=null)golem();
     else if(run.ghost&&run.hunt!=null){
       egg(0,89,0,18,26,16,run.flashHit?0xffffff:0x88b8ca,'cloth');
       egg(0,92,12,14,17,7,dark);
       for(let j=-1;j<=1;j++){
         beam(j*12,78,0,j*17+sin(t*5+j)*9,13+abs(j)*11,1,8,0x79baba,'cloth','cone');
         if(j)dot(j*6,94,19,2,3,2,0x54ffff,'light')
       }
     }else{
     egg(0,124,0,8,14,9,dark);box(0,136,0,35,3,22,dark);box(0,142,0,19,12,16,dark);
     form('cone',0,79,0,21,88,17,dark);egg(0,98,0,15,22,11,dark);
     for(let j of [-1,1]){
       let k=run.warning||run.sighting?0:sin(t*11)*j;
       beam(j*8,54,0,j*9+k*21,3+Math.max(0,-k*12),j*3,4,dark);
       beam(j*12,108,0,j*22-k*11,30,1,3,dark);
       dot(j*3,124,9,1.5,.75,1,0xff453c,'light')
     }
     }
     parent.identity()
   }
   for(const o of list){
     if(abs(o.x-center)>w*.66+65)continue;
     if(o.kind===2&&o.dead&&o.age>=2&&abs(o.x-cat.x)>240)continue;
     let z=Z(o.y),a=o===cat?o.size:1;
     if(lightMode&&(o===cat||o.kind==2||o.kind==3))ao(o.x+11*a,z-8,62*a,24*a);
     ao(o.x,z,o===cat?67*a:o.kind===4?115:o.kind===2?57:o.kind===3?65:36,o.kind===3?53:28*a);
     if(o===cat){
       const turn=sprayPose(),base=o.dir>0?-.17:PI+.17;
       const yaw=turn?base+((turn.dir>0?-.17:PI+.17)-base)*turn.weight:base+(o.spin&&o.swing>0?2*PI*o.swing/.24:0);
       group(o.x,o.z,z,a,yaw);
       if(turn)parent.multiply(local.makeRotationZ(-.17*turn.weight));
       if(o.thrown)parent.multiply(local.makeRotationZ(-.7*sin(o.thrown*PI)));
       if(o.slide)parent.scale(axis.set(1.16,.36,1));
       if(o.slam)parent.multiply(local.makeRotationZ(-.62));
       kitty(o);parent.identity();
       if(o.swing>0){
        let f=1-o.swing/.24;
        const reach=starterReach()*(1+.25*run.level[0])*(o.fierce?1.3:1);
        const slash=o.power?0xcaff51:run.level[0]?0x88ffff:o.fierce?0xff6850:0xffdf9e;
        for(let j=0;j<3;j++)for(let i=0;i<7;i++){
          function edge(k){let u=k/7;
            if(o.strikeAim){
              let q=Math.atan2(o.strikeAim.y,o.strikeAim.x)+(u-.5)*1.75,d=.7+j*.13;
              return [o.x+Math.cos(q)*slashSize(o)*d,o.z+15+a*(17-u*16),z+sin(q)*87*d]
            }
            return [o.x+o.slashDir*a*reach*(12+6*j+sin(u*2.45)*31),o.z+a*(49-u*40-7*f),z+8+u*5]}
          beam(...edge(i),...edge(i+1),a*(.38+sin(i*PI/7)*(run.level[0]||o.fierce?1.66:.91)),slash,'light')
        }
       }
     }else if(o.kind===2){
       const side=o.dir>0?-.55:PI+.55;
       if(o.species){
        if(!o.dead||o.age<.48){
         const k=o.dead?Math.max(.01,1-o.age/.48):1;
         group(o.x,o.dead?sin(o.age*6.5)*26:0,z,k*(o.species==='dog'?1.1:.76),side);
         beastModel(o.species==='dog',o.step,false,o.mutant,o.undead);
         if(o.mutant){
          for(let i=-1;i<=1;i++)form('cone',8*i,o.species==='dog'?29:22,0,4,13,4,0xcaff36,'light');
          plane(0,2,0,52,38,0x81ff38,'glow',-PI/2)
         }parent.identity()
        }
        continue
       }
       const seat=(o.dir>0?-1.57:4.71)+(o.elder?-.58:o.seat===1?.18:.65);
       const angle=o.rider?side+(seat-side)*restWeight(o):side;
       group(o.x,startleHeight(o),z,o.school?.68:o.elder?.92:1,o.dead?0:angle);person(o);parent.identity()
     }else{group(o.x,0,z,1,o.kind===1?.24*sin(t*3+o.x):0);prop(o);parent.identity()}
   }
   for(const q of motes)if(abs(q.x-center)<w*.7){
     const scale=q.size*Math.min(1,q.life*7);
     form('tiny',q.x,Math.max(1,q.floor-q.y),Z(q.floor),scale*(1+Math.min(2,Math.hypot(q.vx,q.vy)/130)),.74*scale,.7*scale,q.color.substring(0,7),'light',0,0,Math.atan2(-q.vy,q.vx))
   }
   for(const b of bits)box(b.x,b.ground-b.y+1,Z(b.ground),b.len,1.4,1.4,b.color,'solid',b.angle,b.angle*.5,0);
   for(const q of rings){let radius=(q.force*16+15)*q.age/.23;for(let i=0;i<18;i++)dot(q.x+cos(i*PI/9)*radius,27+sin(i*PI/9)*radius,Z(q.y+25),1-q.age*3,1,1,q.big?lime:gold,'light')}
   commit(active);
   renderer.render(scene,camera);speedBlur();
   return true
 }
 function overlay(){
   g.save();g.setTransform(scaleFactor,0,0,scaleFactor,0,0);
   drawInstinct((x,y)=>project(x,.8,Z(y)));
   g.restore()
 }
 return {frame,overlay}
}
function skyPixels(index){
 const pixels=new Float32Array(256*128*4);
 const zenith=[[.26,.18,.62],[.09,.085,.32],[.05,.10,.22]][index];
 const horizon=[[2.35,.96,.35],[1.56,.5,.62],[.24,.51,.87]][index];
 for(let y=0;y<128;y++)for(let x=0;x<256;x++){
   const v=(y+.5)/128,u=(x+.5)/256,f=Math.pow(Math.max(0,1-Math.abs(v-.5)*2),3);
   const sun=Math.exp(-((u-.273)**2+(v-.41)**2)*2800)*(index===2?5:48);
   const building=v>.49-.115*rnd(Math.floor(x/9)),windowLight=building&&y<70&&x%4<2&&y%4<2&&rnd(x*y)>.55;
   const n=4*(y*256+x);
   for(let i=0;i<3;i++)pixels[n+i]=building?
     [.11,.084,.149][i]+(windowLight?[4,1.65,.51][i]:0):
     zenith[i]*(1-f)+horizon[i]*f+sun*[1,.71,.44][i];
   pixels[n+3]=1;
 }
 return pixels
}
