const moodBtn=$('#mood'),roomBtn=$('#roomBtn'),furn=$('#furniture'),shop=document.createElement('dialog')
shop.id='shop';document.body.append(shop)
data.life??={bond:0,likes:[0,0,0],joy:56,things:{},last:0}
const life=data.life
const names=['Snugglebug','Adventurer','Playful'],favorites=['cuddles','training','games']
const nature=()=>life.likes.indexOf(Math.max(...life.likes))
function feeling(){
 let k=['water','food','energy'].sort((a,b)=>cat[a]-cat[b])[0]
 if(cat[k]<26)return {water:['💧 Thirsty','Water, please!'],food:['🍗 Hungry','Is it dinner time?'],energy:['💤 Sleepy','Can we take a nap?']}[k]
 if(life.joy>=85)return ['😻 Delighted',['Prrrr! One more cuddle?','Ready for guard duty!','Can we play again?'][nature()]]
 if(life.joy>=60)return ['😸 Happy','I love '+favorites[nature()]+'!']
 return ['🐾 Curious','Let’s explore my room!']
}
window.refreshMood=()=>{
 const m=feeling();moodBtn.textContent=m[0]+' · ♥ '+life.bond
 hero.style.animationDuration=m[0].includes('Sleepy')?'5s':life.joy>80?'1.6s':'3s'
}
window.bondWith=k=>{
 if(k==='sleep'&&daily().sleep)return
 let i={pet:0,swim:1,fight:1,click:2,apple:2}[k]
 if(i!=null)life.likes[i]++
 let favorite=i===nature()
 life.joy=Math.min(100,life.joy+(favorite?9:5))
 if(k!=='pet'||Date.now()-life.last>1400){
 life.bond+=favorite?2:1;life.last=Date.now()
 }
}
function speak(s){
 clearTimeout(delay);say(s);delay=setTimeout(()=>{say('');prop.textContent=''},2300)
}
window.reactTo=k=>{
 if(kitty){if(k!=='pet')speak(k==='food'?'Yum!':'Fresh water!');return}
 if(k==='pet'){
 speak(feeling()[1]);beep(290)
 hero.animate([{rotate:'0deg'},{rotate:'-6deg'},{rotate:'5deg'},{rotate:'0deg'}],{duration:650})
 }else{pop(k==='food'?'😋':'💙');speak((k==='food'?'Delicious! 🍗 ':'Thank you! 💧 ')+cat[k]+'%')}
}
moodBtn.onclick=()=>{
 home()
 modal('<h2>'+safe(cat.name)+' · '+names[nature()]+'</h2><p>'+feeling()[0]+' · Happiness '+life.joy+'%</p><p>“'+feeling()[1]+'”</p><p>Favorite activity • '+favorites[nature()]+'</p><p>♥ '+life.bond+' friendship</p><p>Petting, training and games shape your kitty’s personality. Favorite activities earn extra hearts.</p><button onclick="enterRoom()">🏠 My room</button>')
}
const storeItems=[['Cloud bed',8,19,80],['Glow lantern',5,81,68],['Tiny bonsai',10,16,57],['Teddy',6,80,83]]
const bg=i=>'background-position:'+(i%2*100)+'% '+(i>1?100:0)+'%'
function drawRoom(){
 furn.replaceChildren()
 storeItems.forEach(([name],i)=>{
 let item=life.things[i];if(!item?.show)return
 let el=document.createElement('div');el.setAttribute('role','button');el.tabIndex=0;el.ariaLabel=name;el.className='piece';el.style.cssText=bg(i)
 const position=()=>{el.style.left=item.x+'%';el.style.top=item.y+'%'}
 position();furn.append(el)
 let start
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,item.x,item.y]}
 el.onpointermove=e=>{
 if(!start)return
 let dx=e.clientX-start[0],dy=e.clientY-start[1]
 if(Math.hypot(dx,dy)<6)return
 let tx=start[2]+dx*100/world.clientWidth
 item.x=tx<50?Math.max(14,Math.min(27,tx)):Math.max(73,Math.min(86,tx))
 item.y=Math.max(47,Math.min(81,start[3]+dy*100/world.clientHeight))
 position()}
 function enjoy(){
 pop(['💤','✨','🌱','💕'][i],item.x,item.y-12)
 if(!i)cat.energy=Math.min(100,cat.energy+10)
 else life.joy=Math.min(100,life.joy+4)
 speak(['Cozy! +10 energy','It’s like a tiny sun!','Smells like the forest!','My cuddle buddy!'][i]);move(hero,'translateY(-9%)');update();beep()
 }
 el.onpointerup=()=>{if(start&&start[2]===item.x&&start[3]===item.y)enjoy();start=null;update()}
 el.onpointercancel=()=>{start=null;update()}
 el.onkeydown=e=>{if(e.key==='Enter')enjoy()}
 })
}
function enterRoom(){
 kitty=false;home();mode='room';world.classList.add('room');drawRoom()
 buttons(['☀️','Dojo',()=>home()],['🛍️','Decorate',decorate],['💕','Cuddle',cuddle],['🎾','Play',playBall])
 speak(Object.values(life.things).some(t=>t.show)?'Drag furniture or tap it!':'Spend stars to decorate my room!')
}
roomBtn.onclick=enterRoom
function cuddle(){track('pet');update();reactTo('pet');pop('💕')}
pet.addEventListener('click',()=>{if(mode==='room')cuddle()})
function playBall(){
 bondWith('click');cat.energy=Math.max(0,cat.energy-2);update();beep(700);pop('🎾',37,56)
 move(hero,'translateX(-14%) rotate(-9deg)');speak('Got it! Toss it again!')
}
function decorate(){
 if(!shop.open)shop.showModal()
 shop.innerHTML='<h2>Room shop · ⭐ '+data.stars+'</h2><p>Earn stars in lessons and mini games. Drag items to arrange them.</p><div class=catalog>'+storeItems.map(([n,p],i)=>{
 let t=life.things[i]
 return '<button onclick="purchase('+i+')" '+(!t&&data.stars<p?'disabled':'')+'><b class=piece style="'+bg(i)+'"></b>'+n+'<span>'+(t?t.show?'Put away':'Place':data.stars<p?'Need '+(p-data.stars)+' more ⭐':'Buy · '+p+' ⭐')+'</span></button>'
 }).join('')+'</div><button class=gold onclick="shop.close()">Done</button>'
}
function purchase(i){
 const [n,p,x,y]=storeItems[i],t=life.things[i]
 if(t)t.show=!t.show
 else{if(data.stars<p)return;data.stars-=p;life.things[i]={x,y,show:true}}
 update();drawRoom();beep();decorate()
}
window.closeShop=()=>{if(shop.open)shop.close()}
const elapsed=Math.max(0,Date.now()-(life.seen||Date.now()))
life.joy=Math.max(25,life.joy-Math.min(25,Math.floor(elapsed/3600000)*3))
life.seen=Date.now()
document.addEventListener('visibilitychange',()=>{if(document.hidden){life.seen=Date.now();update()}})
update()
