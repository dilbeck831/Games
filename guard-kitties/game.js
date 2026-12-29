const $=s=>document.querySelector(s), nav=$('nav'), swap=$('#switch'), fruit=$('#field span'), catcher=$('#field img')
let data={id:0,stars:0,best:0,cats:[{name:"Pepper",xp:0,food:62,water:48,energy:75,swim:0,fight:0}]},sprite="cat.webp"
try{data=JSON.parse(localStorage.guardKitties)||data}catch{}
if(data.cats.length>1){try{if(!localStorage.guardOriginal)localStorage.guardOriginal=JSON.stringify(data)}catch{} data.cats=[data.cats[1]];data.id=0}
let cat,kitty=false,mode='',timer,delay,muted=false,ctx,count,side,score,round,x=.5,ax,y,last,frame
for(let i=0;i<17;i++){let f=document.createElement('div');f.className='flower';f.style.cssText='left:'+Math.random()*95+'%;animation-duration:'+(6+Math.random()*7)+'s;animation-delay:-'+Math.random()*12+'s';world.prepend(f)}
function beep(n=620){
 if(muted)return
 try{ctx??=new AudioContext();ctx.resume();let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=n;o.frequency.exponentialRampToValueAtTime(n*1.45,ctx.currentTime+.11);g.gain.value=.07;g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18);o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.2)}catch{}
}
sound.onclick=()=>{muted=!muted;sound.textContent=muted?'🔇':'🔊';beep()}
function update(){
 cat=data.cats[data.id]
 nameTag.innerHTML=safe(cat.name)+' <small>Lv. '+(1+Math.floor(cat.xp/30))+'</small>'
 $('#xp i').style.width=cat.xp%30/30*100+'%'
 stats.innerHTML=['food','water','energy'].map((k,i)=>['🍗','💧','⚡'][i]+'<span title="'+k+' '+cat[k]+'%"><i style="background:'+['#ff935c','#51ceff','#ffdc3e'][i]+';width:'+cat[k]+'%"></i></span>').join('')
 stars.textContent='⭐ '+data.stars
 window.refreshMood?.()
 try{localStorage.guardKitties=JSON.stringify(data)}catch{}
}
function say(t){message.textContent=t;message.style.display=t?'block':'none'}
function pop(t,l=50,h=44){let e=document.createElement('div');e.className='burst';e.textContent=t;e.style.left=l+'%';e.style.top=h+'%';world.append(e);setTimeout(()=>e.remove(),900)}
function move(el,transform){el.animate([{transform:'none'},{transform},{transform:'none'}],{duration:330})}
function buttons(...items){nav.replaceChildren();for(let [icon,label,fn] of items){let b=document.createElement('button');b.innerHTML='<strong>'+icon+'</strong>'+label;b.onclick=fn;nav.append(b)}}
const back=['↩','Home',()=>home()]
function clear(){
 world.classList.remove("room","busy")
 clearInterval(timer);clearTimeout(delay);cancelAnimationFrame(frame);panel.hidden=true;target.style.display=field.style.display=dark.style.display=waterline.style.display='none';pet.style.visibility='visible';prop.textContent='';say('');hero.style.transform='';hero.style.animation='';nav.hidden=false;paws.style.display=kitty?'flex':'none';hero.src=kitty?'coach.webp':sprite;swap.textContent=kitty?'🙋 Be the trainer':'🐾 Be the cat';update()
}
function home(note=''){
 window.closeShop?.()
 mode='';clear()
 buttons(['🍗',kitty?'Eat':'Feed',()=>care('food')],['💧',kitty?'Drink':'Water',()=>care('water')],['🌙','Sleep',nap],['🌊','Swim',()=>lesson('swim')],['🥊','Fight',()=>lesson('fight')],['🎮','Games',games])
 if(note){say(note);delay=setTimeout(()=>say(''),2300)}
}
function modal(html){panel.innerHTML=html+'<br><button onclick="home()">Close</button>';panel.hidden=false}
function care(k){
 home();track(k);beep(400);let food=k==='food'
 prop.textContent=food?'🍲':'🥣';cat[k]=Math.min(100,cat[k]+32);update();say((food?'Yum! 🍗 ':'Refreshing! 💧 ')+cat[k]+'%')
 hero.animate([{transform:'none'},{transform:'translateY(7%) scaleY(.86)'},{transform:'none'}],{duration:550,iterations:2})
 window.reactTo?.(k)
}
function nap(){
 clear();mode='sleep';dark.style.display='block';prop.textContent='💤';hero.style.animation='none';hero.style.transform='rotate(-12deg) scale(.82,.69)'
 buttons(['☀️','Wake up',()=>home('Good morning!')])
 function tick(){track("sleep");cat.energy=Math.min(100,cat.energy+5);update();say(cat.energy===100?'Fully rested!':'Resting… ⚡ '+cat.energy+'%');pop('z',58,51)}
 tick();timer=setInterval(tick,650)
}
pet.onclick=()=>{if(mode==='click')tap();else if(!mode){track("pet");update();window.reactTo?.("pet");beep();move(hero,'translateY(-6%) rotate(4deg)');pop('💕',55);if(kitty)home('Coach Kai • Try Swim or Fight!')}}
function reward(n){track(mode);cat.xp+=n;data.stars+=n;for(let k of ['energy','water','food'])cat[k]=Math.max(0,cat[k]-Math.ceil(n*1.5));update();beep(960);pop('⭐')}
function lesson(k){
 clear()
 let need=['food','water','energy'].find(v=>cat[v]===0)
 if(need){home('Time for '+(need==='energy'?'a nap':need)+'!');return}
 world.classList.add('busy');mode=k;count=0;side=0
 if(k==='swim'){waterline.style.display='block';buttons(['◀','Left',()=>stroke(0)],back,['▶','Right',()=>stroke(1)])}
 else{buttons(back);target.style.display='block';place()}
 cue()
}
function cue(){
 say((kitty?'Kai • ':cat.name+' • ')+(mode==='swim'?'Paddle '+(side?'right':'left'):'Tap the mitt')+'  '+count+'/10')
 if(mode==='swim')Array.from(nav.children).forEach((b,i)=>b.classList.toggle('gold',i===side*2))
}
function stroke(s){
 if(mode!=='swim')return
 if(s!==side){beep(120);say('Try the '+(side?'right':'left')+' side!');return}
 side=1-side;pop('💦',s?63:32,60);hit(s)
}
function place(){target.style.left=(side?74:26)+'%';target.style.top=(36+Math.random()*28)+'%'}
target.onclick=()=>{if(mode==='fight'){pop('💥',parseFloat(target.style.left),parseFloat(target.style.top));let s=side;side=1-side;place();hit(s)}}
function hit(s){
 beep(300+count*36);move(kitty?paws.children[s]:hero,'translate('+(s?12:-12)+'%,-12%) rotate('+(s?12:-12)+'deg)')
 if(++count===10){cat[mode]++;reward(10);home((mode==='fight'?'Sparring':'Swimming')+' complete! +10 ⭐')}else cue()
}
function games(){home();modal('<h2>Mini games</h2><button onclick="apple()">🍎 Apple Catch</button><button onclick="clicker()">🐾 Paw Clicker</button><p>Best catch • '+data.best+'/15</p>')}
function clicker(){clear();mode='click';count=0;buttons(['🐾','Tap!',tap],back);say('Tap the paw 25 times!')}
function tap(){if(mode!=='click')return;beep(350+count*18);move(kitty?paws.children[count%2]:hero,'scale(1.08)');pop('🐾',35+Math.random()*30,55);say('Paw power • '+(++count)+'/25');if(count===25){reward(8);home('Paw power! +8 ⭐')}}
function apple(){
 clear();world.classList.add('busy');mode='apple';pet.style.visibility='hidden';paws.style.display='none';field.style.display='block';nav.hidden=true;swap.textContent='↩ Exit game';round=score=0;x=.5;last=performance.now();drop();frame=requestAnimationFrame(loop)
}
swap.onclick=()=>{if(mode==="apple"){home();return}kitty=!kitty;home(kitty?'Coach Kai • Pick a lesson!':'Tap your kitten to pet them!');beep()}
function drop(){round++;ax=round===1?.5:.16+Math.random()*.68;y=-.07;say('Drag to catch • 🍎 '+score+' / 15')}
function steer(v){x=Math.min(.91,Math.max(.09,v))}
field.onpointerdown=e=>{field.setPointerCapture(e.pointerId);steer(e.clientX/innerWidth)}
field.onpointermove=e=>steer(e.clientX/innerWidth)
function loop(t){
 let dt=Math.min(.06,(t-last)/1000);last=t;y+=dt*(.39+.026*round)
 catcher.style.left=x*100+'%';fruit.style.left=ax*100+'%';fruit.style.top=y*100+'%'
 let mouth=1-catcher.offsetHeight*.57/field.clientHeight
 let caught=Math.abs(y-mouth)<.05&&Math.abs(x-ax)*innerWidth<catcher.offsetWidth*.31
 if(caught||y>1.05){
 if(caught){score++;beep(740);pop('✨',x*100,80);move(catcher,'scale(1.13)')}
 if(round===15){data.best=Math.max(score,data.best);reward(score);home();modal('<h2>🍎 '+score+' of 15 caught!</h2><p>+'+score+' ⭐ · Best '+data.best+'</p><button onclick="apple()">Play again</button>');return}
 drop()}
 frame=requestAnimationFrame(loop)
}
onkeydown=e=>{if(studio.open||document.querySelector("#shop[open]")){return}let s=['ArrowLeft','ArrowRight'].indexOf(e.key);if(e.key==='Escape')home();if(s!==-1){if(mode==='apple')steer(x+(s?.055:-.055));else stroke(s)}if(e.code==='Space'&&!e.repeat&&mode==='click'){e.preventDefault();tap()}}
