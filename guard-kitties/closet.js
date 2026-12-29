const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const base=new Image(),c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true})
c.width=c.height=640
const groups=['Color wash','Eyes','Spots','Collar','Charm','Shirt','Shoes','Hat','Hair','Products','Glasses','Aura']
const opts=[
'Pepper|Snow|Ginger|Latte|Lilac|Bubblegum|Mint|Sky|Midnight',
'Brown|Ocean|Jade|Honey|Violet|Rose|Ice|Forest|Odd eyes',
'None|Freckles|Domino|Clouds|Calico|Heart',
'Charcoal|Cherry|Seafoam|Violet|Golden|Berry|Blue|Forest|Ivory',
'Paw|Bell|Heart|Star|Moon|Fish|Gem|Ribbon|Flower',
'None|Team 7|Sailor|Heart tee|Ninja|Sunshine',
'None|Red kicks|Mint boots|High tops|Pink kicks|Gold boots',
'None|Crown|Wizard|Beanie|Straw|Top hat',
'None|Blond curl|Pink bob|Punk|Aqua bangs|Emo',
'None|Blush|Face paint|Glitter|Whisker wax|Spa mask',
'None|Round|Shades|Rose|Monocle|Professor',
'None|Hearts|Stars|Snow|Fire|Bubbles'].map(s=>s.split('|'))
const swatches=[
'88878b f6f3ed ec9339 b38663 c093ee f49bbe 75dec2 7cbeff 414257',
'843e1c 2099ff 21cb94 f9ac22 9e65ff ff5086 8ae6ff 73a92c 96bed2',null,
'47434c e52230 21baa6 935aca f4a921 e2448a 367ae7 307749 fff0c7'].map(s=>s?.split(' ').map(h=>'#'+h))
const icons=[null,null,'🐾∴⚫☁️🍂🧡',null,'🐾🔔💗⭐🌙🐟💎🎀🌸','✕🏀⚓💗🥷🌞','✕👟🥾👞🩰👢','✕👑🪄🧶🌾🎩','✕🟡🌸🔥💧🖤','✕🌷🎨✨〰🥒','✕👓🕶💗🧐🔎','✕💗⭐❄🔥🫧']
let draft,tabIndex=0,raw,rendered
const defaults=()=>groups.map(()=>0)
data.look??=defaults()
function tint(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
function render(a){
 if(!raw)return 'cat.webp'
 let [fur,eyes,dots,band,charm,shirt,shoe,hat,hair,product,spec,aura]=a
 let img=new ImageData(new Uint8ClampedArray(raw.data),640,640),d=img.data
 let coat=tint(swatches[0][fur]),iris=tint(swatches[1][eyes]),scarf=tint(swatches[3][band])
 for(let j=0;j<d.length;j+=4){
 if(!d[j+3])continue
 let x=(j/4%640)*500/640,y=Math.floor(j/2560)*500/640,r=d[j],v=d[j+1],b=d[j+2],lum=(.3*r+.59*v+.11*b)
 let eye=y>135&&y<209&&((x-193)**2+(y-178)**2<34**2||(x-311)**2+(y-178)**2<34**2)
 let cloth=y>270&&y<420&&x<350&&r>v*1.65&&v<135&&(v-b<35||x<115&&y<355)
 let tone=coat,l=lum/202
 if(eye){if(!eyes||lum<30||r-b<22||lum>160)continue;tone=eyes===8?(x<250?[55,179,255]:[255,176,31]):iris;l=Math.min(1.35,lum/94)}
 else if(cloth){tone=scarf;l=(r+v)/220}
 else if((x-206)**2+(y-308)**2<22**2||y>190&&y<210&&Math.abs(x-253)<14)continue
 else {
 let mix=Math.max(0,Math.min(1,(r-b-25)/95))
 let ear=Math.max(0,Math.min(1,(Math.abs(x-250)-79-y*.28)/21,(y-19)/19,(139-y)/24,(r-v-32)/45))
 for(let k=0;k<3;k++){
 let wash=lum*(1-mix)+mix*(tone[k]*l+Math.max(0,l-1)*185)
 d[j+k]=wash*(1-ear)+ear*[r,v,b][k]
 }
 continue
 }
 for(let k=0;k<3;k++)d[j+k]=Math.min(255,tone[k]*l+Math.max(0,l-1)*185)
 }
 g.putImageData(img,0,0);g.save();g.scale(1.28,1.28);g.lineJoin='round';g.lineCap='round'
 function draw(p,col,edge='#412636',w=3){g.fillStyle=col;g.fill(p);if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke(p)}}
 function path(s,...args){draw(new Path2D(s),...args)}
 function oval(x,y,w,h,...args){let p=new Path2D;p.ellipse(x,y,w,h,0,0,7);draw(p,...args)}
 function label(t,x,y,n,col='white'){g.textAlign='center';g.textBaseline='middle';g.font='bold '+n+'px sans-serif';g.fillStyle=col;g.fillText(t,x,y)}
 function grad(col){let q=g.createLinearGradient(0,0,0,90);q.addColorStop(0,'#fff8eb');q.addColorStop(.3,col);q.addColorStop(1,'#392545');return q}
 if(dots){g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=.58
 for(let i of [-1,1]){
 let x=251+i*106
 if(dots===1)for(let [u,v] of [[0,0],[14,7],[20,-4],[5,10]])oval(x+i*u,225+v,3,3,'#482533',null)
 if(dots>=2&&dots<5)for(let [u,v,r] of [[14,221,15],[33,213,10],[-22,95,22],[8,111,12],[4,397,14],[15,421,9]])oval(x+i*u,v,r,r*.9,dots===2?'#23182c':dots===3?'#fff':i===-1?'#d36a29':'#322335',null)
 if(dots===5)label('♥',x,231,36,'#db1850')}
 g.restore()}
 if(shirt){
 let color=['','#358be2','#193779','#e85895','#383444','#ffb729'][shirt]
 path('M163 340 Q126 348 108 401 L151 420 165 404 180 437 Q248 450 318 437 L331 405 346 420 380 396 Q359 350 328 339 Q244 364 163 340Z',color)
 path('M169 341 Q249 418 323 342 Q247 374 169 341','#fff4df',null)
 path('M177 424 Q249 437 320 424 L318 435 Q246 447 180 435Z','#fff5e4',null)
 label(['','7','⚓','♥','✦','☀'][shirt],249,401,37)}
 if(charm){path('M205 324L205 352','transparent','#f6bb3e',6);oval(205,347,21,21,'#ffdd83','#813815',3);label([...icons[4]][charm],205,348,31)}
 if(shoe)for(let s of [-1,1]){
 g.save();g.translate(245,0);g.scale(s,1)
 let clr=['','#e53440','#23c4a0','#453b70','#fc78a4','#d59222'][shoe]
 path('M5 446 Q36 436 66 444 L74 458 Q99 462 96 485 L94 491 6 491Z',clr)
 path('M6 479 Q46 485 96 478 L94 491 6 491Z','#fff4dc')
 for(let y of [453,464])path('M29 '+y+'l28 -2','white','white',5)
 g.restore()}
 if(product)for(let s of [-1,1]){
 let x=251+s*107
 if(product===1)oval(x,228,24,11,'#ff658881',null)
 if(product===2)label('★',x,226,41,'#31a7ff')
 if(product===3)label('✨',x,224,33)
 if(product===4)for(let j of [-1,1])path('M'+(251+s*68)+' 223 q'+(s*80)+' '+j*10+' '+s*118+' '+j*31,'transparent','#fff',3)
 if(product===5)label('🥒',251+s*59,174,70)}
 if(spec){
 let frame=['','#935226','#211a2c','#e94b87','#f4b840','#202032'][spec]
 for(let s of [-1,1]){if(spec===4&&s===-1)continue
 oval(251+60*s,173,49,spec===5?34:44,spec===2?'#15132ceb':spec===3?'#fc74a94f':'#9feeff22',frame,6)
 path('M'+(251+s*86)+' 148l-13 12','transparent','#ffffffa8',5)}
 if(spec!==4)path('M240 172Q251 161 262 172','transparent',frame,6)
 else path('M348 204Q361 253 323 282','transparent',frame,4)}
 if(hair){let color=['','#fdbd44','#f489b1','#f34c36','#2fcdc5','#372a48'][hair]
 path(['','M190 94Q195 31 285 32Q342 40 295 86Q260 115 259 73Q246 101 190 94','M128 160Q131 29 255 45Q371 35 376 166L333 113 266 119 243 87 233 117 164 112Z','M215 108L187 41 226 56 246 5 270 44 309 19 281 105Z','M140 116Q184 3 333 58L361 124 301 98 310 132 229 90 209 127 202 98Z','M137 184Q146 5 327 65Q268 88 201 152L214 118Z'][hair],grad(color))}
 if(hat===1)path('M163 32L209 62 254 7 296 61 343 31 321 97 Q252 117 181 97Z',grad('#ffc331'),'#83491c',4),label('💎',252,77,32)
 if(hat===2)path('M122 104L190 83 262 4 324 84 387 104 Q250 130 122 104Z','#583c9c'),label('⭐',259,65,43)
 if(hat===3){oval(251,34,26,26,'#fff');path('M147 107Q153 20 248 34Q341 18 356 107Z','#dc4052');path('M145 88Q251 70 358 88L360 115Q250 100 143 115Z','#ff7981')}
 if(hat===4){path('M159 95L195 27Q254 11 310 27L341 95Z','#ffcd73');oval(251,83,88,14,'#ca4837');oval(251,105,151,19,'#ffdf85')}
 if(hat===5){path('M181 98L170 11L331 11L321 98Z','#352b46');oval(250,97,108,16,'#443850');path('M180 70H324V87H180Z','#cd4852')}
 if(aura)for(let [x,y,n] of [[45,132,44],[80,188,20],[453,96,32],[468,209,44],[54,451,32],[414,456,28]])label([...icons[11]][aura],x,y,n)
 g.restore();return c.toDataURL('image/webp',.93)
}
function equip(){window.outfitReaction?.()
 sprite=render(data.look)
 face.style.backgroundImage='url('+sprite+')'
 catcher.src=sprite
 if(!kitty)portrait.src=sprite
 paws.style.filter=['grayscale(1)','grayscale(1) brightness(1.4)','','sepia(.4)','hue-rotate(240deg)','hue-rotate(290deg)','hue-rotate(120deg)','hue-rotate(180deg)','grayscale(1) brightness(.55)'][data.look[0]]
}
function show(){
 tabs.replaceChildren();options.replaceChildren()
 groups.forEach((s,i)=>{let b=document.createElement('button');b.textContent=s;b.setAttribute('aria-pressed',tabIndex===i);b.onclick=()=>{tabIndex=i;show()};tabs.append(b)})
 opts[tabIndex].forEach((s,i)=>{let b=document.createElement('button');b.innerHTML=(swatches[tabIndex]?'<i style="background:'+swatches[tabIndex][i]+'"></i>':'<b>'+[...icons[tabIndex]][i]+'</b>')+s;b.setAttribute('aria-pressed',draft[tabIndex]===i);b.onclick=()=>{draft[tabIndex]=i;beep();refresh()};options.append(b)})
 options.scrollTop=0
}
function refresh(){let pos=options.scrollTop;show();options.scrollTop=pos;model.src=render(draft)}
dress.onclick=()=>{home();draft=data.look.slice();nickname.value=cat.name;studio.showModal();randomize.focus();refresh()}
randomize.onclick=()=>{draft=opts.map((o,i)=>i>6&&Math.random()<.54?0:Math.floor(Math.random()*o.length));refresh()}
resetLook.onclick=()=>{draft=defaults();nickname.value='Pepper';refresh()}
$('#cancel').onclick=()=>studio.close()
saveLook.onclick=()=>{cat.name=nickname.value.trim()||'Pepper';data.look=draft.slice();equip();studio.close();home('Looking good, '+cat.name+'!');beep()}
nickname.onkeydown=e=>{if(e.key==='Enter')saveLook.click()}
const routines={food:'Serve a meal',water:'Fill the water bowl',sleep:'Get some rest',pet:'Pet your kitty',swim:'Finish a swim lesson',fight:'Finish sparring',apple:'Play Apple Catch',click:'Finish Paw Clicker'}
const future=['Brush fur and wash muddy paws','Clean the litter box','Track happiness and favorite toys','Build trust and unlock new tricks','Grow from kitten to guardian','Choose a bedtime and wake-up routine','Visit the vet for checkups','Grow snacks in a little garden','Decorate a cozy bedroom with stars','Collect daily photos and milestones','Unlock new outfits through training','Add vacation care while you’re away']
function daily(){let key=new Date().toDateString();if(data.day!==key){data.day=key;data.tasks={}}return data.tasks}
function track(k){window.bondWith?.(k);if(routines[k])daily()[k]=true}
data.wishes??=[]
function journal(plans=false){
 home()
 let tasks=daily(),num=Object.keys(tasks).length
 modal('<h2>Kitty journal</h2><button onclick="roadmap()">V7 checklist</button><button onclick="journal()" class="'+(!plans?'gold':'')+'">Today '+num+'/8</button><button onclick="journal(true)" class="'+(plans?'gold':'')+'">Future ideas</button>'+(plans?'<p>Pick the features you’d like to add next. Your choices stay saved here.</p>'+future.map((t,i)=>i===8?"<label>✅ Bedroom decorating · V3</label>":'<label><input type=checkbox onchange="wish('+i+',this.checked)" '+(data.wishes.includes(i)?'checked':'')+'>'+t+'</label>').join(''):'<p>Tasks check off as you play and reset at midnight.</p>'+Object.entries(routines).map(([k,t])=>'<label><input type=checkbox disabled '+(tasks[k]?'checked':'')+'>'+t+'</label>').join('')))
 panel.scrollTop=0
}
function wish(i,v){data.wishes=data.wishes.filter(n=>n!==i);if(v)data.wishes.push(i);update()}
book.onclick=()=>journal()
info.onclick=()=>{home();modal('<h2>'+safe(cat.name)+'</h2><p>'+cat.xp+' XP · '+(30-cat.xp%30)+' to next level</p>🌊 '+cat.swim+' swims &nbsp; 🥊 '+cat.fight+' fights<p>🍗 '+cat.food+'% &nbsp; 💧 '+cat.water+'% &nbsp; ⚡ '+cat.energy+'%</p><button onclick="dress.click()">Customize & rename</button><button onclick="journal()">Checklist</button>')}
home()
base.onload=()=>{g.drawImage(base,0,0,640,640);raw=g.getImageData(0,0,640,640);equip();if(studio.open)refresh()}
base.src='cat.webp'
