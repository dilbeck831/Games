const plans={
'Pepper’s behavior':['Automatic moods and routines','Blink, look around and follow touches','Move toward furniture and toys','Cuddle up at the bed','Play with the teddy','Purr when stroked','Look for food when hungry','Grooming and bubbles','Dream while sleeping','Welcome you back','React to outfits','Dirt and interactive baths','Favorite foods and dislikes','Full walking, eating and yawning sprite sheets','Independent tail animation'],
'Game feel':['Easing and squash on landings','Heart and splash particles','Smooth Apple Catch movement','More forgiving apple catches','Input buffering for training','Physical iPhone and iPad tests','Optional light screen shake'],
'Performance':['Frame-rate independent apple motion','Furniture texture atlas','60 FPS checks on iPad and iPhone','Reuse particles','Reduce overdraw','Split expensive work across frames','Optimize wardrobe rendering and memory']}
function roadmap(){
 let html='<h2>Guard Kitties · V7</h2><p>3D preview · jointed poses, tail, gaze and rotation</p><p>Touch zones · gesture controls · stable buttons · full-bowl limits · separate training motions</p><p>✓ In game · Check future priorities below</p>'
 for(const [name,items] of Object.entries(plans)){
 html+='<h3>'+name+'</h3>'
 items.forEach((t,i)=>{let done=i<[11,4,2][Object.keys(plans).indexOf(name)]
 html+=done?'<label>✅ '+t+'</label>':'<label><input type=checkbox '+(data.wishes.includes(t)?'checked':'')+' onchange="wish(this.parentNode.textContent.trim(),this.checked)">'+t+'</label>'})
 }
 modal(html+'<button onclick="journal()">Journal</button>');panel.scrollTop=0
}
const portraitImg=$('#portrait'),canvas=$('#pose'),p=canvas.getContext('2d'),dish=document.createElement('div')
dish.id='dish';dish.textContent='🍲';world.insertBefore(dish,pet)
let behavior='idle',next=0,blink=0,blinkEnd=0,gaze=[0,0],lastGaze=0,previous='',travel,gesture,turn=0,napDream=0,hold=0
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
function idle(){return !kitty&&(!mode||mode==='room')&&panel.hidden&&!studio.open&&!shop.open&&!document.hidden}
function faceFrame(closed,dx,dy){
 if(!portraitImg.complete||!portraitImg.naturalWidth)return
 let key=[closed,dx,dy].join()
 if(previous===key)return
 previous=key
 let normal=!closed&&!dx&&!dy
 canvas.style.display=normal?'none':'block';portraitImg.style.visibility=normal?'':'hidden'
 if(normal)return
 p.setTransform(1.28,0,0,1.28,0,0);p.clearRect(0,0,500,500);p.drawImage(portraitImg,0,0,500,500)
 if(data.look[10]===2||data.look[9]===5)return
 for(let xx of [193,311]){
 p.save();p.beginPath();p.ellipse(xx,174,43,36,0,0,Math.PI*2);p.clip()
 if(closed){
 let col=swatches[0][data.look[0]],q=p.createLinearGradient(0,135,0,210)
 q.addColorStop(0,col);q.addColorStop(1,'#fff0da');p.fillStyle=q;p.fillRect(xx-45,135,90,80)
 p.lineWidth=5;p.strokeStyle='#42292b';p.lineCap='round';p.beginPath();p.moveTo(xx-30,175);p.quadraticCurveTo(xx,197,xx+30,175);p.stroke()
 }else p.drawImage(portraitImg,dx,dy,500,500)
 p.restore()
 }
}
portraitImg.addEventListener('load',()=>{previous='';canvas.style.display='none';portraitImg.style.visibility=''})
function settle(){
 const old=travel?getComputedStyle(pet).transform:null
 travel?.cancel();travel=null;behavior='idle';pet.classList.remove('roam');pet.dataset.emote='';dish.style.display='none';next=performance.now()+4200;hold=0;faceFrame(false,0,0)
 if(old&&old!=="none"&&!quiet)motion(pet,[],260,old)
}
function purr(){
 if(muted||!ctx)return
 let o=ctx.createOscillator(),amp=ctx.createGain(),lfo=ctx.createOscillator(),depth=ctx.createGain(),t=ctx.currentTime
 o.frequency.value=83;lfo.frequency.value=24;depth.gain.value=.035
 lfo.connect(depth);depth.connect(amp.gain);amp.gain.value=.055
 let fade=ctx.createGain();fade.gain.setValueAtTime(1,t);fade.gain.linearRampToValueAtTime(0,t+1.35)
 o.connect(amp);amp.connect(fade);fade.connect(ctx.destination)
 for(let v of [o,lfo]){v.start();v.stop(t+1.4)}
}
world.addEventListener('pointermove',e=>{
 if(!idle()||quiet)return
 let r=pet.getBoundingClientRect()
 gaze=[Math.round(5*Math.tanh((e.clientX-r.x-r.width/2)/140)),Math.round(3*Math.tanh((e.clientY-r.y-r.height*.35)/100))]
 lastGaze=performance.now()
})
function act(){
 let room=mode==='room',choices=['wash','stretch','watch']
 if(room){
 let toys=['nest','light','tree','teddy'].filter((_,i)=>life.things[i]?.show)
 if(toys.length)choices=[...toys,'wash',...toys,'stretch']
 }
 let a=choices[turn++===0?0:Math.floor(Math.random()*choices.length)]
 if(cat.food<26&&turn%2)a='food'
 else if(cat.energy<26&&room&&life.things[0]?.show)a='nest'
 let id=['nest','light','tree','teddy'].indexOf(a),item=life.things[id]
 let x=0,y=0
 if(item){x=(item.x-50)*innerWidth/100*.86;y=(item.y-78)*innerHeight/100}
 else if(a==='food'){dish.style.display='block';x=-innerWidth*.2}
 else if(a==='watch'||a==='stretch')x=innerWidth*(turn%2?.11:-.11)
 let scale=item?.show ? .57:a==='food'?.71:1
 let dest='translate('+x+'px,'+y+'px) scale('+scale+')'
 let frames=[{transform:'none',offset:0}]
 for(let i=1;i<=6;i++){
 let f=i/6
 frames.push({offset:f*.3,transform:'translate('+x*f+'px,'+(y*f-(i%2?10:0))+'px) rotate('+(i%2?3:-2)+'deg) scale('+(1+(scale-1)*f)+')'})
 }
 let motions={nest:'rotate(-17deg) scale(1,.67)',wash:'rotate(12deg) scale(.94,.90)',stretch:'scale(1.08,.77)',teddy:'translateY(-15%) rotate(9deg)',food:'rotate(-8deg) scaleY(.78)',tree:'rotate(-9deg)',light:'rotate(8deg)',watch:'rotate(6deg)'}
 for(let i=0;i<5;i++)frames.push({offset:.36+i*.095,transform:dest+(i%2&&a!=='nest'?'':' '+motions[a])})
 frames.push({offset:.79,transform:dest},{offset:.96,transform:'scale(1.05,.93)'},{offset:1,transform:'none'})
 behavior=a;pet.classList.add('roam')
 travel=pet.animate(frames,{duration:4400,easing:'linear'})
 let current=travel
 setTimeout(()=>{
 if(travel!==current||!idle())return
 pet.dataset.emote=({nest:'💤',teddy:'💗',tree:'🌱',food:'🍗',wash:'🫧',light:'✨',watch:'👀',stretch:'🐾'})[a]
 if(a==='nest'){cat.energy=Math.min(100,cat.energy+5);update()}
 if(a==='teddy'){life.joy=Math.min(100,life.joy+3);update()}
 if(a==='food')speak('My tummy is rumbling!')
 if(a==='wash')for(let j=0;j<3;j++)pop('🫧',43+j*6,52-j*3)
 },1450)
 travel.onfinish=()=>{if(travel===current)settle()}
}
setInterval(()=>{
 let t=performance.now()
 if(document.hidden)return
 if(mode==='sleep'&&!kitty){
 faceFrame(true,0,0)
 if(t>napDream){pop(['🐟','🍎','🧶','🦋'][Math.floor(Math.random()*4)],46,42);napDream=t+2500}
 return}
 if(!idle()){faceFrame(false,0,0);return}
 if(t>blink){blink=t+2600+Math.random()*3200;blinkEnd=t+155}
 let shut=t<blinkEnd||(['wash','nest','stretch'].includes(behavior)&&travel?.currentTime>1350&&travel.currentTime<3300)
 let look=t-lastGaze<1800?gaze:behavior==='watch'?[4,1]:[0,0]
 faceFrame(shut,...look)
 if(!quiet&&!gesture&&!travel&&t>next&&!message.textContent)act()
},70)
function outfitReaction(){setTimeout(()=>{if(idle())speak(data.look[7]?'Look at my new hat!':data.look[6]?'Ready to race in these shoes!':data.look[5]?'Such a cozy shirt!':'Purrfect! I love this look!')},280)}
settle()
if(elapsed>60000)speak('You’re back! I missed you ♥')
