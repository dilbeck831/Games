const motions=new Map()
function motion(el,poses,ms,start){
 const old=motions.get(el)
 let initial=start||getComputedStyle(el).transform
 old?.cancel()
 const end=el===pet?'none':getComputedStyle(el).transform
 const a=el.animate([initial,...poses,end].map(transform=>({transform,easing:'ease-in-out'})),{duration:quiet?1:ms})
 motions.set(el,a)
 a.onfinish=()=>{if(motions.get(el)===a)motions.delete(el)}
}
function resetMotion(){
 gesture=null
 for(const [el,a] of motions){
 if(el!==pet){a.cancel();motions.delete(el)}
 }
}
function strike(s){
 const r=target.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
 const mitt=target.cloneNode(true);mitt.removeAttribute('id');mitt.disabled=true;mitt.setAttribute('aria-hidden','true')
 Object.assign(mitt.style,{position:'fixed',pointerEvents:'none',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',padding:0,borderRadius:'50%',fontSize:'5vh',zIndex:4})
 world.append(mitt)
 const hand=document.createElement('span')
 hand.textContent='🐾'
 const h=(kitty?paws.children[s]:hero).getBoundingClientRect()
 Object.assign(hand.style,{position:'fixed',left:x+'px',top:y+'px',translate:'-50% -50%',fontSize:'7vh',pointerEvents:'none',zIndex:6})
 world.append(hand)
 const from='translate('+(h.left+h.width*(s?.67:.33)-x)+'px,'+(h.top+h.height*.7-y)+'px)'
 const timing={duration:quiet?1:300,fill:'both'}
 hand.animate([{transform:from},{transform:'none',offset:.32},{transform:'none',offset:.52},{transform:from,opacity:0}],timing)
 mitt.animate([{transform:'none'},{transform:'none',offset:.32},{transform:'scale(.86)',offset:.52},{transform:'translateY(-30%)',opacity:0}],timing)
 setTimeout(()=>{hand.remove();mitt.remove()},320)
 if(kitty)motion(paws.children[s],['translateY(-40%)'],230)
 else motion(hero,[`translateX(${s?5:-5}%) rotate(${s?5:-5}deg)`],250)
}
const mask=document.createElement('canvas');mask.width=mask.height=256
const mc=mask.getContext('2d',{willReadFrequently:true})
let pixels
function cacheMask(){
 if(!portraitImg.naturalWidth)return
 mc.clearRect(0,0,256,256);mc.drawImage(portraitImg,0,0,256,256)
 pixels=mc.getImageData(0,0,256,256).data
}
portraitImg.addEventListener('load',cacheMask);cacheMask()
function region(e){
 if(!pixels)return

 const m=new DOMMatrix(getComputedStyle(pet).transform).multiply(new DOMMatrix(getComputedStyle(hero).transform)).multiply(new DOMMatrix(getComputedStyle(portraitImg).transform))
 const bounds=portraitImg.getBoundingClientRect()
 const pt=new DOMPoint(e.clientX-bounds.left-bounds.width/2,e.clientY-bounds.top-bounds.height/2).matrixTransform(m.inverse())
 let x=pt.x/hero.offsetWidth+.5,y=pt.y/hero.offsetHeight+.5
 if(x<0||y<0||x>=1||y>=1||pixels[(Math.floor(y*256)*256+Math.floor(x*256))*4+3]<84)return
 if(y<.23&&(x<.35||x>.65))return 'ear'
 if(y<.47)return 'head'
 if(y<.57)return 'chin'
 if(x>.75)return 'tail'
 if(y>.86)return 'paw'
 return 'belly'
}
pet.onpointerdown=e=>{
 if(gesture||(!idle()&&mode!=='click')||e.button!==0)return
 let part=region(e);if(!part)return
 if(mode==="click"){tap();return}
 pet.setPointerCapture(e.pointerId)
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY,part,t:performance.now()}
 travel?.pause();blinkEnd=performance.now()+230
 beep(280)
}
pet.onpointermove=e=>{
 if(gesture?.id!==e.pointerId||gesture.stroke)return
 if(Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>12){
 gesture.stroke=true;blinkEnd=performance.now()+800;purr();pop('💕',e.clientX/innerWidth*100,e.clientY/innerHeight*100)
 }
}
pet.onpointercancel=pet.onlostpointercapture=e=>{
 if(gesture?.id===e.pointerId){gesture=null;travel?.play()}
}
pet.onpointerup=e=>{
 if(gesture?.id!==e.pointerId)return
 const g=gesture;gesture=null
 if(!idle()){travel?.play();return}
 const hold=performance.now()-g.t>460
 next=performance.now()+4000
 if(travel){const a=travel;setTimeout(()=>{if(a===travel&&!gesture)a.play()},550)}
 track('pet');update()
 if(!g.stroke)purr()
 blinkEnd=performance.now()+(hold?950:520)
 const reactions={ear:['More ear scratches!','rotate(-6deg)'],head:['Prrrr…','translateY(-3%)'],chin:['Right there!','rotate(4deg) translateY(-4%)'],tail:['What’s back there?','rotate(7deg)'],paw:['High five!','translateY(-6%)'],belly:['That tickles!','scale(1.04,.95)']}
 const [line,pose]=reactions[g.part]
 speak(g.stroke?'That feels lovely!':hold?'I love cuddles!':line)
 motion(hero,[pose],430)
 if(!g.stroke)pop(g.part==='paw'?'🐾':'💕',e.clientX/innerWidth*100,e.clientY/innerHeight*100)
}
