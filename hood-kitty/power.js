const lime='#baff49',duration=10;
let boosts=[],shake=0,rings=[],bits=[];
function resetPower(){
  cat.power=cat.swing=0;cat.size=1;shake=0;rings=[];bits=[];
  boosts=[];
}
function serum(o,x,y){
  y-=24+sin(t*4)*3;
  halo(x,y,33,32,'#9cff3599');
  for(let k=0;k<5;k++){let a=t*2+k*1.257;oval(x+18*Math.cos(a),y+15*sin(a),1,.95,lime)}
  g.save();g.translate(x,y);g.rotate(-.76);
  stroke('#1d172e',2.8,7,0,20,0);stroke(white,1,7,0,20,0);
  stroke(ink,5,-16,0,-6,0);stroke('#d5edfa',2,-16,0,-6,0);
  stroke(ink,4,-16,-4,-16,4);stroke(white,2,-16,-4,-16,4);
  r(-10,-6,20,12,ink);r(-8,-4,16,8,'#e4fffd');r(-6,-3,13,6,'#62d52f');r(-6,-3,13,2,lime);
  for(let i=-5;i<7;i+=3)r(i,1,1,2,ink);
  r(9,-2,4,5,'#84b2d8');r(-11,-7,2,14,white);g.restore();

}
function burstAt(x,y,color,amount,ground,force=1,dir=cat.dir){
  for(let i=0;i<amount&&bits.length<(frameCost>30?54:90);i++)bits.push({x,y,ground,vx:((Math.random()-.5)*214+dir*50)*force,vy:-(35+Math.random()*119)*Math.sqrt(force),color:i%3?color:white,angle:i,spin:(Math.random()-.5)*23*force,len:1+Math.random()*5,life:.55+Math.random()*.45});
}
function claw(p,aim=null){
  run.used=true;run.streak=run.time-run.last<.63?run.streak%3+1:1;run.last=run.time;
  let spin=p.dash>dashDelay-dashTime,fin=run.streak===3||p.charged,air=p.z>4&&!p.floor;
  let big=p.power>0,reach=(big?111:59)*(1+.25*run.level[0])*(spin||fin?1.3:air?1.16:1),depth=big||spin||fin?50:29;
  reach*=growth()*starterReach();
  p.spin=spin;p.fierce=spin||fin;if((spin||fin)&&rings.length<10)rings.push({x:p.x,y:p.y-15,age:0,big:true,force:1.45});
  if(air)p.v=Math.min(p.v,-180);
  p.attackDelay=(big?giantDelay:normalDelay)*(run.berserk?.76:1);p.swipe=p.attackDelay;p.swing=.24;p.heavy=big;
  if(run.fury){if(!p.fierce&&rings.length<10)rings.push({x:p.x,y:p.y-15,age:0,big:true,force:1.6});reach*=1.55;depth=64;fin=true;p.fierce=true;p.swipe=p.attackDelay*=.54}
  hitSpirit(p,aim,reach,(big?3:fin||spin||air?2:1)+(run.fury?2:0));
  const near=e=>aim?directedHit(p,e,aim):abs(e.x-p.x)<reach&&abs(e.y-p.y)<depth;
  let hits=foes.filter(e=>!e.dead&&!e.untargetable&&near(e));
  let target=findThreat(p,hits,aim);p.strikeAim=aim;
  if(aim)p.dir=Math.sign(aim.x)||p.dir;else if(target)p.dir=Math.sign(target.x-p.x)||p.dir;
  if(air&&target){p.kick=.12;p.launch=p.dir;p.v=-245;p.slam=false}
  p.slashDir=p.dir;
  if(run.gear>=4)effect('echo',p.x,p.y,p.x+22*p.dir,p.y,'#b79bff',.21,{dir:p.dir,reach,depth,aim});

  const energy=(big?1.45:1)*(fin||spin?1.2:1)+juice.speed/970;
  hiss(energy,p.x+20*p.dir);
  for(let e of hits){
    let dir=Math.sign(e.x-p.x)||p.dir;
    if(e.armor){
      e.armor=false;emit(e.x,e.y-45,12,'#ffce71',1.3,dir,e.y);
      cue(1880,560,.14,.22,e.x);cue(3240,980,.05,.12,e.x);
      if(!big&&!fin&&!spin&&!air){
        e.stun=.68;e.x+=dir*12;p.recoil=.17;
        jolt(.45,dir,.024);continue
      }
    }
    if(big)run.giant++;knockout();e.dead=true;e.stun=0;e.fall=0;e.dir=-dir;e.start=e.x;e.step=0;e.big=big;
    let force=(big?1.37:.86)+Math.max(0,dir*p.vx)/520+Math.max(0,-p.v)/860;
    if(fin||spin)force*=1.38;if(p.charged)force*=1.35;ragStart(e,dir,force);p.recoil=.105*force;
    punch(e.x,e.y-36,force,dir);
    reward(e.x,e.y-70,p.charged?'CHARGED!':fin?'FINISH!':spin?'SPIN!':air?'POUNCE!':big?'CRUSH!':'K.O.',(fin||spin?250:big?200:100)+(p.z>15?75:0),big?lime:gold)
  }
  strikeChain(target);blade(p);
  boxs=boxs.filter(b=>{
    if(b.kind===6){
      if(b.type==='car'){
        const edge={x:clamp(p.x,b.x-49,b.x+49),y:b.y};
        if(aim&&edge.x===p.x)edge.x=b.x;
        if(near(edge))strike(b,Math.sign(b.x-p.x)||p.dir,big||fin||spin?1.6:1,true);
        return true
      }
      if(near(b))strike(b,p.dir,big||fin?1.55:1);return true}
    if(!near(b)||(!big&&!fin&&b.id%2))return true;
    burstAt(b.x,b.y-19,b.id%2?'#59c4b5':'#da8048',22,b.y,(big?1:.56)+juice.speed/900,p.dir);
    punch(b.x,b.y-15,(big?1:.56)+juice.speed/900,p.dir);reward(b.x,b.y-43,'SMASH!',50);return false
  })
}
function tickPower(dt){
  let p=cat;p.power=Math.max(0,p.power-dt);p.swing=Math.max(0,p.swing-dt);
  shake=Math.max(0,shake-dt);
  boosts=boosts.filter(o=>{
    if(abs(p.x-o.x)>22||abs(p.y-o.y)>19)return true;
    p.power=duration;p.swipe=0;timeout=0;emit(p.x,p.y-18,24,lime,1.8);
    sound(126,920);return false
  });
  p.size+=((p.power>0?2.12*growth():growth())-p.size)*Math.min(1,dt*13);
  if(p.power>0&&Math.random()<dt*18)emit(p.x+(Math.random()-.5)*56,p.y-p.z-9,1,lime,.75);
  for(let e of foes)if(e.dead)ragStep(e,dt);
  if(bits.length>90)bits.splice(0,bits.length-90);
  for(let q of bits){q.vy+=350*dt;q.y+=q.vy*dt;q.x+=q.vx*dt;q.angle+=dt*q.spin;q.life-=dt;if(q.y>q.ground){q.y=q.ground;q.vy*=-.32;q.vx*=.58;q.spin*=.53}}
  bits=bits.filter(q=>q.life>0);rings=rings.filter(q=>(q.age+=dt)<.23)
}
function clawFX(o,x,y){
  if(!o.swing)return;
  let f=1-o.swing/.24;
  g.save();g.translate(x,y-o.z);g.scale(o.slashDir*(o.heavy?1.85:1)*(1+.25*run.level[0])*(o.fierce?1.3:1),o.heavy?1.68:1);
  g.globalAlpha=Math.min(1,o.swing*8);
  for(let k=0;k<3;k++){
    let a=13+k*6,b=12*f;
    g.beginPath();g.moveTo(a,-46+b);g.quadraticCurveTo(a+52,-34+b,a+22,1+b*.35);g.quadraticCurveTo(a+40,-30+b,a,-46+b);
    g.fillStyle=o.heavy?lime:run.level[0]?skillColors[0]:'#ff773a';g.fill();
    g.beginPath();g.moveTo(a,-46+b);g.quadraticCurveTo(a+52,-34+b,a+22,1+b*.35);g.strokeStyle=white;g.lineWidth=1.6;g.stroke()
  }
  g.restore()
}
function debris(){
  g.save();
  for(let q of bits){g.globalAlpha=Math.min(1,q.life*5);stroke(q.color,1.8,q.x-cam,q.y,q.x-cam+q.len*Math.cos(q.angle),q.y+q.len*sin(q.angle))}
  for(let q of rings){let f=q.age/.23,x=q.x-cam,y=q.y,R=(26+q.force*18)*f;g.globalAlpha=1-f;g.strokeStyle=q.big?lime:gold;g.lineWidth=3*(1-f);g.beginPath();g.arc(x,y,R,0,Math.PI*2);g.stroke();
    for(let k=0;k<10;k++){let a=.628*k,X=R*Math.cos(a),Y=R*sin(a);stroke(white,1.7,x+X*.8,y+Y*.8,x+X*1.34,y+Y*1.34)}}
  g.restore()
}
