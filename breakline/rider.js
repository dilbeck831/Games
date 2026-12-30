// Bind pose in metres. +X faces the chest, -Z points down the line.
function buildRider(T,bikeBuilder=null,snowboard=false){
 const v=(...a)=>new T.Vector3(...a),Q=T.Quaternion,P=[],UV=[],seams=[],C=[],J=[],W=[],I=[],bones=[],arms=[],wheels=[]
 function joint(name,parent,x=0,y=0,z=0){
  let b=new T.Bone();b.name=name;b.position.set(x,y,z);b.slot=bones.length;b.rest=v(x,y,z)
  if(parent){parent.add(b);b.rest.add(parent.rest)}bones.push(b);return b
 }
 const root=joint('Root'),hips=joint('Pelvis',root,0,1,0),spine=joint('Spine',hips,0,.14),chest=joint('Chest',spine,0,.2),neck=joint('Neck',chest,0,.186),head=joint('Head',neck,0,.085),deck=joint('Deck',root,0,bikeBuilder?0:.11)
 const navy=0x172336,ink=0x11161e,cloth=0x354457,red=0xe54a22,rib=0xa52f18,cream=0xf4e5c9,skin=0xb97855,hair=0x271b19,steel=0x91a0ad
 const white=0xffffff,glass=0x305971
 function vertex(b,x,y,z,color,shade=1,other=b,t=0,uv=null){
  let swatch=color===steel?2:color===glass?3:color===skin?1:color===hair?5:color===cream?4:0
  let [u,v]=uv||[880,568+swatch*80]
  UV.push(u/1024,v/1024)
  let c=new T.Color(color).multiplyScalar(shade)
  P.push(x+b.rest.x,y+b.rest.y,z+b.rest.z);C.push(c.r,c.g,c.b);J.push(b.slot,other.slot,0,0);W.push(1-t,t,0,0)
 }
 // Profile rows: elevation, sagittal and lateral radii, offsets, second bone and blend.
 // Split the UV seam and weld normals after skinning data is built.
 const panels={jacket:[3,4,753,342],sleeve:[3,361,305,339],denim:[326,363,340,640],suede:[4,716,304,140],cap:[4,875,304,132]}
 function form(b,color,rows,n=24,fold=0,style=null){
  let start=P.length/3,stride=n+1,patch=panels[style]
  rows.forEach(([y,a,d,x=0,z=0,o=b,t=0],i)=>{
   let fY=(rows.at(-1)[0]-y)/(rows.at(-1)[0]-rows[0][0])
   for(let k=0;k<=n;k++){
    let u=k*2*Math.PI/n,l=start+stride*i+k
    let f=fold*(Math.sin(6*u+i*.85)*Math.cos(3*u-i*.77)+.33*Math.sin(4*u-i*2))
    let uv=patch?[patch[0]+(1-k/n)*patch[2],patch[1]+fY*patch[3]]:null
    let ao=1
    if(style==='denim')ao=(.87+.13*Math.sin(fY*Math.PI))*(1-.21*Math.max(0,Math.cos(u))*Math.exp(-((fY-.55)**2)/.01))
    if(style==='jacket')ao=1-.27*Math.max(0,-Math.cos(u))*Math.max(0,1-fY*3)
    if(b===head&&color===skin)ao=.93-.3*Math.max(0,1-Math.abs(y-.09)*14)-.18*Math.max(0,1-y*36)
    if(color===skin&&b===neck)ao=.69
    let taper=style==='denim'?.81+.14*(1-fY):style==='sleeve'?.82+.16*(1-fY):1
    vertex(b,x+a*Math.cos(u)*(1+f)*taper,y+f*.12,z+d*Math.sin(u)*(1+f)*taper,patch?white:color,ao*((i===0?.8:1)+f*2),o,t,uv)
    if(i&&k<n)I.push(l-stride,l,l+1,l+1,l+1-stride,l-stride)
   }
   seams.push([start+i*stride,start+i*stride+n])
  })
  let end=start+stride*(rows.length-1)
  for(let i=1;i<n-1;i++)I.push(start,start+i,start+i+1,end,end+i+1,end+i)
 }
 function rod(b,c,p,q,r,n=8){
  let a=v(...p),d=v(...q).sub(a),m=a.addScaledVector(d,.5),rot=new Q().setFromUnitVectors(v(0,1,0),d.clone().normalize())
  let g=new T.CylinderGeometry(r,r,d.length(),n),base=P.length/3
  for(let i=0;i<g.attributes.position.count;i++){
   let vec=v().fromBufferAttribute(g.attributes.position,i).applyQuaternion(rot).add(m)
   vertex(b,...vec.toArray(),c)
  }
  for(let i of g.index.array)I.push(base+i)
 }
 function oval(b,c,x,y,z,a,h,d,n=16){
  form(b,c,Array.from({length:11},(_,i)=>{let u=(i-5)*Math.PI/10;return [y+h*Math.sin(u),a*Math.cos(u),d*Math.cos(u),x,z]}),n)
 }
 function block(b,c,x,y,z,a,h,d,rz=0,rx=0){
  let g=new T.BoxGeometry(a,h,d).rotateZ(rz).rotateX(rx),base=P.length/3
  for(let i=0;i<g.attributes.position.count;i++){let p=v().fromBufferAttribute(g.attributes.position,i);vertex(b,p.x+x,p.y+y,p.z+z,c)}
  for(let i of g.index.array)I.push(base+i)
 }
 oval(hips,cloth,-.019,0,0,.15,.122,.207)
 form(hips,cream,[[-.02,.158,.216],[.055,.151,.21]])
 form(hips,rib,[[.004,.156,.218],[.04,.161,.224,0,0,spine,.25]])
 form(spine,red,[[-.107,.16,.223,0,0,hips,.77],[-.084,.183,.235,0,0,hips,.67],[-.047,.171,.226,0,0,hips,.42],[0,.161,.22],[.056,.168,.214,0,0,chest,.18],[.128,.168,.229,0,0,chest,.55],[.21,.176,.244,0,0,chest,1],[.286,.162,.251,0,0,chest,1],[.326,.135,.228,0,0,chest,1],[.365,.104,.11,0,0,chest,1]],48,.043,"jacket")
 // Stand collar, dropped hood and woven racing patch
 oval(chest,rib,-.122,.124,0,.112,.112,.196)
 oval(chest,red,-.142,.15,0,.102,.091,.187)
 form(chest,rib,[[.139,.124,.133],[.207,.125,.139],[.219,.107,.121]])
 for(let s of [-1,1]){
  oval(chest,steel,.124,.19,s*.047,.008,.009,.009,10)
  rod(chest,cream,[.124,.19,s*.047],[.182,.076,s*.05],.0035)
  rod(chest,cream,[.182,.076,s*.05],[.18,.02+s*.012,s*.056],.0035)
  rod(chest,ink,[.18,.02+s*.012,s*.056],[.18,.001+s*.012,s*.056],.004)
 }
 // Jaw, cheek planes, lip, bridge and ear cartilage under a six-panel cap.
 oval(neck,skin,0,.04,0,.061,.113,.063)
 form(head,skin,[[-.026,.031,.034,.06],[-.018,.055,.048,.045],[-.004,.08,.067,.018],[.011,.094,.074,.005],[.029,.097,.077,.005],[.048,.102,.087],[.062,.104,.089],[.08,.096,.087],[.096,.104,.089],[.119,.108,.09],[.164,.081,.076],[.183,.044,.04]],40)
 form(head,hair,[[.016,.02,.045,-.075],[.045,.058,.084,-.061],[.084,.078,.098,-.043],[.138,.092,.101,-.031],[.18,.078,.072,-.016]])
 form(head,skin,[[.034,.009,.011,.102],[.04,.016,.018,.108],[.049,.016,.014,.111],[.06,.01,.011,.106],[.092,.01,.009,.096]],16)
 oval(head,0x9d593f,.1,.013,0,.005,.005,.024)
 oval(head,0x743b30,.103,.016,0,.003,.002,.023)
 oval(head,0xb56853,.101,.01,0,.005,.004,.018)
 for(let s of [-1,1]){
  oval(head,0x783828,.115,.039,s*.01,.004,.002,.004,10)
  oval(head,skin,-.01,.055,s*.09,.019,.032,.013)
  oval(head,0x904733,-.009,.056,s*.101,.013,.022,.004)
  oval(head,skin,-.003,.052,s*.104,.006,.012,.003)
  oval(head,steel,-.007,.034,s*.1,.004,.004,.004,10)
  for(let j=0;j<10;j++)oval(head,hair,-.024-j*.009,.049+.012*Math.sin(j*2),s*(.079-.00054*j*j),.014,.034+.007*Math.cos(j),.013,8)
  // Swept lenses wrap into the temples.
  for(let layer=0;layer<2;layer++){
   let start=P.length/3
   for(let i=0;i<=6;i++)for(let j=0;j<=12;j++){
    let t=j/12,z=.009+t*.082,edge=Math.pow(Math.abs(t*2-1),4)
    let y=.078+(i/6-.5)*(.051-.012*edge-.007*layer)+.006*t
    vertex(head,.118-.035*t*t+layer*.002,y,s*z,layer?glass:ink,layer?.32+i*.16:1)
    let k=start+i*13+j
    if(i&&j)I.push(k-14,k-1,k,k-14,k,k-13)
   }
  }
  rod(head,ink,[.085,.098,s*.089],[-.023,.083,s*.098],.004)
  rod(head,ink,[.117,.093,s*.01],[.087,.105,s*.09],.004)
 }
 block(head,ink,.118,.088,0,.009,.008,.024)
 if(snowboard){
  oval(head,navy,-.014,.144,0,.146,.105,.122,32)
  oval(head,ink,.097,.088,0,.047,.058,.116,24)
  oval(head,0x56c8fc,.111,.09,0,.042,.048,.112,24)
  block(head,ink,-.014,.092,0,.21,.038,.235)
 }else if(!bikeBuilder){
 form(head,navy,[[.111,.119,.107,-.01],[.119,.122,.109,-.01],[.13,.123,.109,-.01],[.158,.121,.105,-.011],[.184,.106,.095,-.013],[.202,.079,.068,-.014],[.215,.033,.029,-.014]],40,.009,'cap')
 oval(head,navy,.107,.116,0,.095,.006,.098,32)
 oval(head,red,-.016,.216,0,.013,.004,.013)
 for(let i=-1;i<=1;i++)block(head,cream,.111,.156,i*.014,.007,.029,.008,-.22)
 }
 for(let s of [-1,1]){
  let side=s<0?'Lead':'Rear',thigh=joint(side+'Thigh',hips,0,0,s*.105),shin=joint(side+'Shin',thigh,0,-.43),foot=joint(side+'Foot',shin,0,-.42),upper=joint(side+'Arm',chest,0,.094,s*.221),lower=joint(side+'Forearm',upper,0,-.325),hand=joint(side+'Hand',lower,0,-.295)
  arms.push({s,thigh,shin,foot,upper,lower,hand})
  form(thigh,cloth,[[-.828,.072,.071,0,0,shin,1],[-.809,.099,.093,0,0,shin,1],[-.775,.088,.085,0,0,shin,1],[-.735,.102,.09,0,0,shin,1],[-.684,.095,.086,0,0,shin,1],[-.59,.105,.096,-.009,0,shin,1],[-.51,.103,.099,0,0,shin,.94],[-.46,.114,.104,0,0,shin,.73],[-.43,.124,.108,0,0,shin,.5],[-.391,.113,.108,0,0,shin,.24],[-.32,.118,.107],[-.2,.129,.109],[-.098,.132,.111,0,0,hips,.13],[0,.133,.104,0,0,hips,.58],[.059,.119,.094,0,0,hips,.9]],32,.063,"denim")
  // Stitched utility pockets, elastic trouser hem, gum tread and vulcanized foxing.
  form(thigh,0x2c3947,[[-.289,.064,.012,0,s*.079],[-.278,.079,.024,0,s*.083],[-.169,.081,.025,0,s*.089],[-.145,.07,.016,0,s*.087]],20,.025)
  form(thigh,0x445265,[[-.19,.074,.021,0,s*.096],[-.154,.084,.024,0,s*.092],[-.144,.079,.016,0,s*.09]])
  for(let d of [-1,1])oval(thigh,ink,d*.043,-.174,s*.115,.005,.005,.003,8)
  form(shin,0x1c2731,[[-.404,.065,.065],[-.385,.073,.069],[-.374,.08,.074]])
  form(foot,0x754632,[[-.073,.134,.058,.047],[-.069,.145,.064,.047],[-.064,.146,.065,.047]],36)
  form(foot,cream,[[-.065,.147,.065,.047],[-.059,.15,.066,.047],[-.044,.15,.066,.047],[-.037,.147,.064,.047]],36)
  form(foot,ink,[[-.056,.151,.0665,.047],[-.053,.151,.0665,.047]],36)
  form(foot,ink,[[-.038,.146,.064,.047],[-.022,.145,.064,.047],[-.009,.137,.062,.04],[.003,.128,.06,.031],[.018,.11,.058,.013],[.041,.086,.056,-.005],[.062,.076,.056,-.012]],32,.015,'suede')
  oval(foot,0x292f39,.063,.022,0,.058,.022,.041)
  for(let d of [-1,1]){
   rod(foot,cream,[-.043,-.013,d*.054],[.025,-.021,d*.064],.005)
   rod(foot,cream,[.025,-.021,d*.064],[.083,-.005,d*.058],.005)
   for(let i=0;i<5;i++){
    let x=.058+i*.018,h=.045-i*.011,z=.034-i*.001
    let p=[x,h,d*z]
    oval(foot,steel,...p,.005,.004,.005,8)
    if(i<4)rod(foot,cream,p,[x+.018,h-.011,-d*(z-.001)],.003)
   }
  }
  if(snowboard){
   form(foot,navy,[[-.055,.15,.07,.044],[.006,.14,.07,.04],[.07,.09,.073],[.125,.083,.071]])
   block(foot,ink,-.108,.018,0,.025,.193,.143,-.08)
   for(let x of [.044,.133])block(foot,0xff7a18,x,.059-x*.52,0,.044,.026,.15,-.42)
  }
  block(foot,red,-.099,-.051,0,.005,.015,.049)
  form(upper,red,[[-.59,.061,.056,0,0,lower,1],[-.564,.079,.076,0,0,lower,1],[-.53,.074,.069,0,0,lower,1],[-.471,.081,.079,0,0,lower,1],[-.38,.088,.082,0,0,lower,.91],[-.325,.096,.088,0,0,lower,.5],[-.28,.092,.087,0,0,lower,.12],[-.17,.097,.091],[-.094,.103,.1],[-.016,.109,.098,0,0,chest,.23],[.044,.093,.078,0,0,chest,.5],[.076,.048,.041,0,0,chest,.76]],28,.058,"sleeve")
  form(lower,rib,[[-.302,.043,.041],[-.295,.046,.044],[-.259,.052,.049]])
  form(hand,skin,[[-.09,.036,.015],[-.067,.044,.023],[-.03,.041,.025],[.005,.033,.024],[.016,.029,.021]],16)
  for(let i=0;i<4;i++){
   let f=joint(side+'Finger'+i,hand,(i-1.5)*.02,-.077,0),len=[.072,.083,.079,.065][i]
   if(bikeBuilder){
    // Knuckles wrap the 38 mm rubber grips.
    let knuckle=[0,-.017,-.021],mid=[0,-.029,.005],tip=[0,-.01,.024]
    rod(f,skin,[0,0,-.016],knuckle,.010)
    rod(f,skin,knuckle,mid,.0095)
    rod(f,skin,mid,tip,.009)
    for(let [x,y,z] of [knuckle,mid,tip])oval(f,skin,x,y,z,.009,.009,.009,6)
    continue
   }
   form(f,skin,[[-len,.005,.005,0,-s*.009],[-len+.006,.008,.008,0,-s*.008],[-.036,.009,.009,0,-s*.003],[-.025,.01,.01],[0,.01,.011]],10)
   oval(f,0xce9370,0,-len+.011,s*.0006,.005,.008,.002,8)
  }
  oval(hand,skin,.038,-.04,-s*.015,.015,.038,.015)
  oval(hand,skin,.048,-.068,-s*.028,.012,.022,.012)
 }
 // Concave board with separate printed base, laminated sidewall and gritty grip.
 const bend=(x,z)=>snowboard?.094*Math.pow(Math.max(0,(Math.abs(z)-.59)/.20),2):.052*Math.pow(Math.max(0,Math.abs(z)-.291)/.141,1.45)+.008*(x/.111)**2
 const width=z=>.111*Math.sqrt(1-Math.pow(Math.max(0,(Math.abs(z)-.323)/.1091),2))
 let bike=null
 if(snowboard){
  // Twin tip, hourglass sidecut and exposed steel edge.
  for(let j=0;j<=100;j++){
   let z=(j-50)*.0158,u=Math.abs(z),w=(.127+.032*Math.min(1,(u/.63)**2))*Math.sqrt(1-Math.min(1,Math.max(0,(u-.64)/.15))**2)
   for(let k=0;k<4;k++){
    let a=P.length/3,n=(k+1)%4
    for(let m of [k,n]){
     let x=m===0||m===3?-w:w,top=m<2
     vertex(deck,x,bend(x,z)+(top?.009:-.009),z,k%2?steel:u>.68||j%20===4?cream:k===0?(j<32?0x00c6dc:navy):j<42?0xff4516:0x01b8d2)
    }
    if(j)I.push(a-8,a-7,a,a-7,a+1,a)
   }
  }
 }else if(!bikeBuilder){
 for(let face of [-1,1]){
  let start=P.length/3
  for(let i=0;i<=72;i++)for(let k=0;k<=12;k++){
   let z=(i-36)*.012,x=width(z)*(k/6-1),a=start+i*13+k
   vertex(deck,x,bend(x,z)+.009*face,z,white,1,deck,0,[(face>0?960:832)+x*520,248+z*548])
   if(i&&k)I.push(...(face>0?[a-14,a-1,a,a-14,a,a-13]:[a-14,a,a-1,a-14,a-13,a]))
  }
 }
 for(let side of [-1,1])for(let j=0;j<5;j++){
  let start=P.length/3
  for(let i=0;i<=72;i++){
   let z=(i-36)*.012,x=side*width(z),a=start+i*2
   for(let h of [j,j+1])vertex(deck,x,bend(x,z)-.009+.0036*h,z,[0x955839,0xeec891,0xa36639,0xe8b87e,ink][j])
   if(i)I.push(a-2,a-1,a,a-1,a+1,a)
  }
 }
 for(let s of [-1,1]){
  block(deck,steel,0,-.015,s*.257,.064,.012,.084)
  for(let d of [-1,1])for(let j of [-1,1]){
   let x=d*.022,z=s*.257+j*.029
   oval(deck,steel,x,bend(x,z)+.009,z,.005,.002,.005,10)
  }
  rod(deck,steel,[0,-.022,s*.282],[0,-.064,s*.257],.015)
  rod(deck,ink,[0,-.028,s*.239],[0,-.049,s*.25],.017)
  rod(deck,steel,[-.09,-.063,s*.257],[.09,-.063,s*.257],.012,16)
  for(let d of [-1,1]){
   let wheel=joint('Wheel'+wheels.length,deck,d*.089,-.073,s*.257);wheels.push(wheel)
   let start=P.length/3
   const profile=[[-.019,.012,steel],[-.019,.029,cream],[-.015,.036,cream],[.014,.036,0xdac59e],[.018,.033,cream],[.019,.03,cream],[.019,.027,ink],[.019,.024,cream],[.019,.014,cream],[.016,.012,steel]]
   profile.forEach(([x,r,c],j)=>{
    for(let k=0;k<24;k++){
     let a=start+j*24+k,b=start+j*24+(k+1)%24,t=k*Math.PI/12
     vertex(wheel,d*x,r*Math.cos(t),r*Math.sin(t),c)
     if(j)I.push(a-24,b-24,a,b-24,b,a)
    }
   })
   rod(wheel,steel,[-.021,0,0],[.021,0,0],.01,6)
   block(wheel,red,d*.0195,.027,0,.002,.007,.012)
  }
 }
 }
 const down=v(0,-1,0),rot=(x,y,z)=>new Q().setFromEuler(new T.Euler(x,y,z,'YXZ'))
 if(bikeBuilder)bike=bikeBuilder({T,root,deck,hips,spine,chest,neck,head,arms,joint,rod,block,oval,vertex,I,P,v,rot,solve,steel,ink,cream})
 const geo=new T.BufferGeometry()
 for(let [key,data,size] of [['uv',UV,2],['position',P,3],['color',C,3],['skinIndex',J,4],['skinWeight',W,4]])geo.setAttribute(key,key==='skinIndex'?new T.Uint16BufferAttribute(data,size):new T.Float32BufferAttribute(data,size))
 geo.setIndex(I);geo.computeVertexNormals()
 const normals=geo.attributes.normal
 for(let [i,j] of seams){
  let avg=v().fromBufferAttribute(normals,i).add(v().fromBufferAttribute(normals,j)).normalize()
  normals.setXYZ(i,...avg.toArray());normals.setXYZ(j,...avg.toArray())
 }
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide})
 if(typeof document!=='undefined'){
  const load=new T.TextureLoader()
  mat.map=load.load('skater.jpg');mat.map.colorSpace=T.SRGBColorSpace;mat.map.flipY=false;mat.map.anisotropy=4
  mat.metalnessMap=mat.roughnessMap=load.load('finish.png');mat.roughnessMap.flipY=false
  mat.metalness=mat.roughness=1
 }
 let mesh=new T.SkinnedMesh(geo,mat)
 mesh.name='Breakline';mesh.add(root);mesh.updateMatrixWorld();mesh.bind(new T.Skeleton(bones));mesh.frustumCulled=false
 function solve(a,b,end,start,target,pole,parent,final){
  let l=-b.position.y,r=-end.position.y,dir=target.clone().sub(start),d=Math.max(Math.abs(l-r)+.001,Math.min(l+r-.0001,dir.length()))
  dir.normalize()
  let h=(l*l-r*r+d*d)/(2*d),joint=dir.clone().multiplyScalar(h).addScaledVector(pole.addScaledVector(dir,-pole.dot(dir)).normalize(),Math.sqrt(Math.max(0,l*l-h*h)))
  let qa=new Q().setFromUnitVectors(down,joint.normalize()),qb=new Q().setFromUnitVectors(down,dir.multiplyScalar(d).addScaledVector(joint,-l).normalize())
  a.quaternion.copy(parent).invert().multiply(qa);b.quaternion.copy(qa).invert().multiply(qb)
  if(final)end.quaternion.copy(qb).invert().multiply(final)
 }
 // Grab targets are deck-local. Each entry controls hand, edge, reach, bone-out and counter-rotation.
 const holds=[
  [-1,-.103,0,0,0,0], [1,.103,.04,0,0,0],
  [-1,.03,-.395,.22,-.05,.12], [1,.035,.395,-.26,.08,-.12],
  [-1,.106,-.094,.12,.31,-.27], [1,-.106,.11,-.14,-.35,.31],
  [-1,-.103,-.085,-.16,-.69,-.44], [0,0,-.383,.62,.02,.08]
 ]
 function pose(c,lean,reach,air,flip,spin,tilt,fall,bal,grip=0,phase=0,distance=0,twist=0,switchYaw=0,flipType=0,pop=0,impact=0,load=0,hop=0,railWeight=0){
  let [side,gx,gz,pitch,edge,wind]=holds[grip]||holds[0]
  const smooth=t=>t*t*(3-2*t)
  let lead=1-2*switchYaw,stage=smooth(reach)
  // Shift toward the tail under load, then move back over the front bolts on the catch.
  let drive=lead*(.071*load-.052*pop-.038*impact)
  twist+=lead*(.14*load-.16*pop+.09*impact)+wind*reach
  tilt+=pitch*reach
  let cant=edge*reach
  if(flipType===5||flipType===6)tilt+=(flipType===5?.79:-.46)*Math.sin(phase*Math.PI)
  let release=Math.sin(Math.PI*Math.min(1,phase)),slide=bal?spin:0
  let turn=slide*.76,flex=c*.58+reach*.24+.14*impact+.09*load-.09*pop,hipYaw=.12+turn+twist*.24-(.24*switchYaw)
  hips.position.set(-.036-c*.125+lean*.085-.028*impact,.981-.342*c-.076*reach+.066*air+.02*release,lean*.028+drive)
  hips.position.x+=Math.sin(slide)*railWeight*.58
  hips.position.z+=Math.cos(slide)*railWeight*.52
  hips.rotation.set(-c*.075+drive*.8,hipYaw,-fall*1.36,'YXZ');hips.position.y+=hop*.095-fall*.27
  spine.rotation.set(-.09*c,(.14-.28*switchYaw)+lean*.16-turn*.4+twist*.38,-flex*.57-lean*.13,'YXZ')
  chest.rotation.set(.05*lean+drive*1.24+side*.18*reach,(.17-.34*switchYaw)+lean*.095-turn*.42+twist*.52,-flex*.43,'YXZ')
  neck.rotation.set(0,.27-.54*switchYaw,.21*c);head.rotation.set(0,(.61-1.22*switchYaw)+lean*.16-twist*.36,.28*c-.07+.11*impact-.07*pop)
  deck.rotation.set(tilt,spin,flip+cant,'YXZ');deck.position.set(0,.11+.068*air+.217*reach+.074*air*(1-reach),fall*.65)
  if(snowboard){deck.position.y-=.097;hips.position.y-=.097;deck.position.z=0}
  for(let wheel of wheels)wheel.rotation.x=-distance/.042
  let cq=hips.quaternion.clone().multiply(spine.quaternion).multiply(chest.quaternion)
  let base=chest.position.clone().applyQuaternion(spine.quaternion).add(spine.position).applyQuaternion(hips.quaternion).add(hips.position)
  // Curl the fingers under the actual edge. Nose and tail are higher than the waist of the deck.
  function wrist(s){
   let x=side?gx:s*.063,tip=Math.abs(gz)>.32
   if(!tip)x=Math.sign(x)*.123
   let z=tip?Math.sign(gz)*(side?.437:.418):gz
   if(snowboard){x=side?Math.sign(x)*.137:s*.068;z=tip?Math.sign(gz)*.636:gz}
   let yaw=tip?0:s*Math.sign(x)*Math.PI/2
   let point=v(x,bend(x,z)+.079,z).applyQuaternion(deck.quaternion).add(deck.position)
   return {point,q:deck.quaternion.clone().multiply(rot(0,yaw,0))}
  }
  // A grab pulls the deck to the shoulder's reach sphere. Move both feet with it.
  if(stage>.001&&phase===0){
   for(let pass=0;pass<(side?1:2);pass++)for(let {s,upper} of arms){
    if(side&&s!==side)continue
    let delta=upper.position.clone().applyQuaternion(cq).add(base).sub(wrist(s).point)
    let length=delta.length()
    if(length>.594)deck.position.addScaledVector(delta,stage*Math.min(.19,length-.594)/length)
   }
  }
  for(let {s,thigh,shin,foot,upper,lower,hand} of arms){
   let pivot=thigh.position.clone().applyQuaternion(hips.quaternion).add(hips.position)
   let fq=rot(tilt,slide,cant),toe=v(-.037,.088,s*.242).applyQuaternion(fq).add(deck.position)
   let flick=Math.sin(Math.PI*phase)*Math.pow(1-phase,2)*2.4
   let heel=flipType===-1||flipType===6
   toe.z-=fall*.65;toe.y-=fall*.119;toe.x+=s<0?flick*(heel?.15:-.14):release*.048
   toe.y+=hop*(s<0?.18:.15)+release*(s<0?.236:.198)+flick*(s<0?.045:0)
   if(s<0)toe.z-=.034*pop
   toe.z+=release*s*.055
   if(snowboard)toe.copy(v(-.037,.088,s*.265).applyQuaternion(fq).add(deck.position))
   solve(thigh,shin,foot,pivot,toe,v(1,0,s*(.31+.21*c+.16*air)+lean*.12+drive*1.2).applyQuaternion(rot(0,turn,0)),hips.quaternion,fq.multiply(rot(0,s<0?.39:-.12,release*s*(heel?-.27:.27))))
   let shoulder=upper.position.clone().applyQuaternion(cq).add(base)
   let goal=v(.106+lean*.16+s*twist*.45,hips.position.y-.084+air*.36+bal*.29+s*lean*.18+s*twist*.42,s*(.43+air*.265+bal*.24))
   goal.z-=railWeight*.55;goal.y-=s*railWeight*.56
   goal.z+=s*(.053*pop+.085*impact-.065*load)
   goal.y+=.16*hop+.13*pop-.13*load+.08*impact+s*(drive+release*.094)
   goal.x+=.53*fall;goal.y-=.39*fall;goal.x+=.11*impact-.09*pop+.06*s*lean
   let grab=!side||s===side?reach:0
   let contact=grab?wrist(s):null
   if(side&&grip>=4&&side!==s){
    goal.y+=reach*(grip===6?.43:.25)
    goal.x-=reach*wind
   }
   if(grab)goal.lerp(contact.point,stage)
   // Keep inside grabs clear of the knee and let the free elbow trail the shoulder.
   let elbow=v(-.55,-.4,s)
   if(grab&&grip!==5&&grip!==6)elbow.lerp(v(.84,-.18,-s*.53),stage).addScaledVector(v(.1,.95,s),Math.sin(Math.PI*stage)*1.4)
   solve(upper,lower,hand,shoulder,goal,elbow,cq,null)
   hand.rotation.set(s*.18,0,.08)
   if(grab){
    let forearm=cq.clone().multiply(upper.quaternion).multiply(lower.quaternion)
    hand.quaternion.slerp(forearm.invert().multiply(contact.q),stage)
   }
   for(let finger of hand.children)finger.rotation.x=s*.24+(grip===7?-1:s)*grab*1.08
  }
 }
 function sample(mode,t){
  let wave=Math.sin(t*Math.PI*2),u=Math.min(1,Math.max(0,(t-.22)/.56)),air=Math.sin(Math.PI*u),p=Math.min(1,Math.max(0,(u-.1)/.75)),jump=['Kickflip','Indy','Ollie'].includes(mode),gr=mode==='Indy'?air:0
  let c=jump?.17+.57*Math.exp(-(((t-.145)/.081)**2))+.4*air+.37*gr+.5*Math.exp(-(((t-.82)/.069)**2)):.23+.11*wave
  let flip=mode==='Kickflip'?p:0
  let pop=jump?Math.sin(Math.PI*Math.min(1,u*3)):0
  let impact=jump?Math.sin(Math.PI*Math.max(0,Math.min(1,(t-.78)/.18))):0
  let load=jump&&t<.22?Math.sin(Math.PI*t/.22):0
  pose(c,mode==='Carve'?wave*.85:0,gr,jump?air:0,(flip-.145*Math.sin(flip*Math.PI*2))*Math.PI*2,0,jump?.31*Math.sin(2*Math.PI*u)*air:0,0,mode==='Grind'?1:0,1,flip,t*6,0,0,0,pop,impact,load)
  root.position.y=jump?air*.58:0
 }
 if(bike){
  // In the handlebar view draw the rider's arms and bike only, avoiding helmet clipping.
  const full=geo.index,visible=[]
  for(let i=0;i<I.length;i+=3){
   let name=bones[J[I[i]*4]].name
   if(/Arm|Forearm|Hand|Finger|Whip|Headset|Crank|Pedal|Front|^Rear$/.test(name))visible.push(I[i],I[i+1],I[i+2])
  }
  const cockpit=new T.Uint16BufferAttribute(visible,1)
  bike.cockpit=enabled=>{let index=enabled?cockpit:full;if(geo.index!==index)geo.setIndex(index)}
 }
 return {bike,mesh,bones,pose,sample,root,deck,arms}
}
if(typeof module!=='undefined')module.exports=buildRider
