const motes=[];
function shade(x,y,X,Y,...colors){let a=g.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a}
function oval(x,y,a,b,col,rot=0){g.beginPath();g.ellipse(x,y,a,b,rot,0,Math.PI*2);g.fillStyle=col;g.fill()}
function halo(x,y,a,b,col){g.save();g.translate(x,y);g.scale(a,b);let gr=g.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,col);gr.addColorStop(1,col.slice(0,7)+'00');g.fillStyle=gr;g.fillRect(-1,-1,2,2);g.restore()}
function stroke(color,k,...p){g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.lineWidth=k;g.strokeStyle=color;g.stroke()}
function shape(col,...p){g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fillStyle=col;g.fill()}
function furPatch(x,y,a,b,n){
for(let i=1;i<=n;i+=scaleFactor===1?2:1){let u=rnd(i)*6.283,f=Math.sqrt(rnd(17+i*2)),X=x+a*Math.cos(u)*f,Y=y+b*sin(u)*f;stroke(['#74301d77','#fff5be88','#ffb34399','#fff1b055'][i%4],.32,X,Y,X-1.3-rnd(i+45),Y+sin(u)*1.6+.45)}
}
function tabby(o,x,y){
if(o.inv>0&&Math.floor(t*16)%2)g.globalAlpha=.54;
let moving=o.moving||0,a=o.step,air=o.z>0,bb=air?-1:abs(sin(a))*moving*2+sin(t*3)*.35;
if(o.power>0)halo(x,y-o.z-32,79,59,'#aaff4290');
g.save();g.translate(x,y-o.z);const turn=sprayPose();g.scale((turn&&turn.weight>.5?turn.dir:o.dir)*o.size,o.size);g.rotate(o.tilt-o.recoil-(turn?.weight||0)*.17);
g.scale(1+o.squash*.52,1-o.squash);
if(o.dash>dashDelay-dashTime)for(let i=0;i<5;i++)stroke('#86ffe3aa',1,-16,-6-i*3,-31-i*4,-5-i*3);
let tail=[-11,-14-bb,-19,-13-bb,-25,-16+sin(t*5)*2,-29,-25+moving*6,-27+sin(t*4)*3+o.tail,-31+moving*7];
stroke('#602e28',5,...tail);stroke('#eb8737',3.7,...tail);for(let i=2;i<9;i+=2)oval(tail[i],tail[i+1],2.4,1.3,i==8?white:'#8f4327',i==2?.9:0);
let [razor,spring,shield,hunter,smart,rush]=run.level;
if(rush)stroke(skillColors[5],4,...tail.slice(-6));
if(smart)stroke(skillColors[4],3,10,-20,-6,-22,-19,-22+sin(t*7)*3);
for(let s of [-1,1])for(let f of [-1,1]){
let phase=a+(s==1?0:Math.PI)+f*.9,foot=f*10+sin(phase)*moving*7+s*2,dy=-1-Math.max(0,Math.cos(phase))*moving*6;
if(air){foot=f*18+s*3;dy=-8+s*2}
if(f==1&&s==1&&o.swing>.08){foot=31;dy=-14}
stroke(s==-1?'#803a28':'#da732c',4.7,f*9,-12-bb,f*7+sin(phase)*4,-7+dy*.4,foot,dy-1);oval(foot+.8,dy,3.2,1.65,s==-1?'#d2956d':white);
if((razor||run.fury)&&f===1)for(let j=-1;j<=1;j++)stroke(skillColors[0],1.2,foot+2,dy-2,foot+8+Math.min(4,razor)*2,dy-2+j*2);
if(spring&&f===-1)for(let j=0;j<3;j++)stroke(skillColors[1],1.8,foot,dy-2,foot-8+j*2,dy-3-j*2)
}
g.translate(0,-bb);
oval(0,-13,16,8.6,shade(0,-22,0,-4,'#ffe097','#ef872b','#ac4720','#ffe1ac'));
for(let i=-12;i<11;i+=5)shape('#8c4026',i,-20+abs(i)*.16,i+3,-20+abs(i)*.13,i+1,-16,i+2,-12);
oval(10,-12,5,6,'#ffe1ad');furPatch(0,-14,15,7,142);
stroke('#166870',3.4,9,-22,13,-12);stroke(mint,1.5,10,-22,14,-12);oval(14,-11,1.6,1.6,gold);
if(run.berserk)oval(9,-14,8,10,'#e35b27');
if(run.tank)for(let j=-12;j<=0;j+=6){oval(j,-19,4,7,'#485e73');oval(j,-21,1.4,1.4,gold)}
if(run.electric)for(let i=-13;i<0;i+=5)stroke('#70edff',1.7,i,-20,i+3,-15,i+1,-15,i+4,-9);
if(shield)for(let j=0;j<5;j++)oval(8,-9-3*j,4,3.6,j%2?white:skillColors[2]);
if(hunter){oval(-2,-12,5,3,gold);shape(gold,-6,-12,-10,-15,-10,-9);oval(0,-13,.7,.7,ink)}
g.translate(15,-20+sin(t*2)*.35);
for(let i of [-1,1]){shape('#9e4426',i*3,-5,i*7,-14,i*9,-2);shape('#ffb17a',i*4,-5,i*7,-11,i*7,-3)}
oval(0,0,9,8,shade(0,-8,0,7,'#ffdb89','#ea7e25','#ffc371'));furPatch(0,-1,8,6,65);
for(let i of [-1,1]){stroke('#8d452d',1.2,i*2,-7,i*1.4,-4);stroke('#934526',1.1,i*8,-2,i*6,0);oval(i*3.7,.1,2.1,2.7,'#47281c');oval(i*3.7+.25,0,1.7,2.2,'#b9dc71');oval(i*3.7+.65,0,.95,2.1,ink);oval(i*3.7+.95,-1,.54,.64,'white');oval(1+i*2,4.4,3.4,2.7,white);
for(let n=0;n<3;n++)stroke('#ffeed4cf',.37,1+i*4,4+n*.65,1+i*12,2+n*2.3)}
shape('#633038',-.6,2.9,2.7,2.9,1,4.5);g.restore();g.globalAlpha=1;
clawFX(o,x,y);

}
function walker(o,x,y){if(o.dead)return ragDraw(o);
let id=o.id,cloth=['#a84c34','#3e7773','#77608c','#7a6b42'][id%4],skin=id%2?'#a56243':'#dc9265',a=o.stun>0?0:sin(o.step),lean=o.stun>0?-6:3,base=-39-abs(a)*2,face=base-29;
g.save();
const rest=restWeight(o);g.translate(x,y-startleHeight(o));g.scale(o.dir,1);
if(rest&&o.pose==='lie'){g.translate(0,-8*rest);g.rotate(-Math.PI*.5*rest);g.translate(0,37*rest)}
else if(rest){base+=(o.rider?14:30)*rest}
if(o.school){g.scale(.68,.68);r(-19,-58,14,23,'#2274af');r(-19,-48,14,4,gold)}
if(o.elder){g.scale(.92,.92);cloth='#a16289';stroke('#d7d9d8',3,9,0,17,-39,31,0);stroke('#e5eded',2,12,-12,28,-12);oval(31,-2,3,3,ink)}
g.rotate(.055*abs(o.lean||0)+.015*sin(3*t+o.id));
for(let s of [-1,1]){
let u=s*(4+10*a),v=-4-Math.max(0,s*Math.cos(o.step))*6*(o.step?1:0),k=s*4+a*s*5+4;
if(rest&&o.pose!=='lie'){k+=18*rest;u+=rest*(o.rider?20:33);v-=rest*2}
let leg=[s*4,base+1,k,-21,u,v];stroke('#171626',11,...leg);stroke(s<0?'#2e2c40':'#41475a',9,...leg);stroke('#726b72',1,s*4-3,base+1,k-4,-20,u-3,v);
for(let i=0;i<4;i++)stroke(i==2?skin:'#ada18b',1,k-3,-23+i*1.3,k+3,-22+i*1.1);
stroke('#231d2a',6,u,v,u+6,v+1);stroke('#a99b82',1.7,u-3,v+2,u+9,v+3);stroke('#c5b599',.8,u,v-2,u+4,v-1);
}
g.translate(0,base);
function arm(s){let armX=lean+s*5,el=armX-4-s*a*7,hand=el+11+s*4,Y=-5+s*8*a;stroke('#251b29',10,armX,-20,el,-8,hand,Y);stroke(s<0?'#493942':cloth,8,armX,-20,el,-8,hand,Y);stroke('#39252bcc',2,el-2,-10,el+3,-7);oval(hand+3,Y,3.7,4,skin);stroke('#d9b786',1.4,hand-1,Y-3,hand-2,Y+3)}
arm(-1);
let fabric=shade(-12,0,12,0,'#392539',cloth,'#372632',cloth);
shape(fabric,-12,5,-10,-19,lean-5,-26,lean+8,-24,12,-12,11,5,7,2,5,7,2,3,-1,6,-5,2,-7,7);
stroke('#dfa86c',.9,-11,2,-9,-18,lean-6,-25);stroke('#22212d',2,lean+5,-21,6,3);
for(let i=0;i<60;i++){let X=rnd(i+id*11)*18-9,Y=rnd(i*17+id)*24-21;oval(X,Y,.35+rnd(i+8)*1.5,.7,i%4?'#24182059':'#ebc28b55',-.5)}
for(let i=0;i<6;i++)stroke('#291b29a0',1.2,-6,-16+i*3,4,-18+i*3);
shape('#74685e',-9,-5,-3,-6,-2,0,-8,1);for(let i=0;i<4;i++)stroke('#eabf93',.5,-8+i*1.5,-5,-7+i*1.5,-4);
arm(1);
g.translate(lean,-30+sin(t*3+id)*.45);
oval(-2,6,12,5,'#322330',.24);stroke(cloth,4,-10,3,-4,7,5,8);
oval(1,-4,8.1,10.2,shade(-7,0,10,0,'#522e30',skin,'#ffbd80'));
shape(skin,6,-6,12,0,7,1);oval(0,-2,2.1,3,skin);
if(o.rider){
 oval(-3,-11,10,6,o.elder?'#efebe2':'#382722');oval(6,-4,1,1,ink);
 if(o.elder)oval(-10,-15,6,5,white);g.restore();return
}
let beard=id%2?'#38252a':'#553a34';shape(beard,-6,-6,-1,-5,2,0,8,0,9,5,6,10,-2,7,-6,2);
for(let i=0;i<32;i++){let X=-4+rnd(i)*12,Y=1+rnd(i+8)*6;stroke(i%3?beard:'#a58468',.6,X,Y,X+.3,Y+2.6)}
stroke('#281e29',1.6,3,-6,8,-5);oval(6.6,-3.7,1,1,ink);stroke('#df9675',1,5,2,9,2);
oval(0,-11,9.5,6.5,id%2?'#794336':'#383342');stroke('#302536',4,-8,-8,8,-9);stroke('#e09359',.9,-8,-10,7,-11);
if(id%2==0)stroke('#372d3c',2,4,-9,14,-8);
g.restore()
}
function contact(o){let x=o.x-cam,y=o.y,z=o.z||0,a=o.kind==4?42:o.kind==1?12:22;if(x<-80||x>w+80)return;
if(o.dead){halo(x,y,22+22*o.fall,9,'#080617e8');return}
if(o==cat)a*=o.size;
let dir=(x-w*.56)/w;
halo(x+dir*27,y+5,a*1.8,9,'#100b257f');halo(x,y,a*1.45+z*.31,7+z*.12,z>9?'#120a2177':'#120a21df');
if(o===cat&&z<6){
 for(let f of [-1,1])halo(x+f*10*o.size,y,6*o.size,2*o.size,'#0a061aef')
}
if(o.kind===2)for(let f of [-1,1])halo(x+f*(4+10*sin(o.step)),y,8,2.5,'#080617df');
if(o.kind!=1&&o.kind!=5&&z<10)halo(x,y,a,4,'#080612ee');
if(o.kind==2){let d=dir*52;stroke('#140d274f',10,x,y,x+d*.46,y+8,x+d,y+14);oval(x+d*.8,y+12,11,4,'#140d274f')}
if(o.kind==1)halo(x,y-16,19,18,'#75ffc65a')
}
function lighting(){
let sunset=stage==3?'#8bbff982':'#ff955f96';
halo(w*.56-cam*.04,69,138,99,sunset);
r(0,164,w,26,shade(0,164,0,190,'#150f25cc','#24153400','#160f2d60'));
r(0,187,w,101,shade(0,187,0,288,'#140e2d98','#47304d40','#16112999'));
for(let i=Math.floor(cam/216)-1;i<(cam+w)/216+.35;i++){
let x=i*216-cam;halo(x+182,65,31,32,'#ffb83da8');halo(x+182,65,10,9,'#ffebaaee');
shape(shade(0,66,0,190,'#ffe89933','#ffc16400'),x+178,66,x+186,66,x+241,195,x+118,195);
halo(x+182,181,64,19,'#ffd28482');halo(x+38,144,32,19,'#4affdc6f');
halo(x+69,126,106,10,'#19102799');halo(x+65,202,80,39,'#f8794b42');
for(let j=0;j<155;j+=scaleFactor===1?3:1){let X=x+rnd(j+42)*216,Y=190+95*rnd(j*33);g.fillStyle=j%3?'#17122c5a':'#ffc9b641';g.fillRect(X,Y,.4+3*rnd(j*3),.6)}
for(let j=0;j<16;j++){let X=x+178+sin(j*26)*18,Y=190+rnd(j+15)*32;stroke('#ffbd7366',.65,X,Y,X+4+rnd(j)*10,Y)}
}
}
const freeDust=[];
function emit(x,y,n,color,force=1,direction=0,ground){
 const cap=frameCost>30?72:135;
 const strength=clamp(force,.08,3);
 for(let i=0;i<n&&motes.length<cap;i++){
   const q=freeDust.pop()||{};
   q.x=x;q.y=y;q.floor=ground??(y+Math.random()*8);
   q.vx=((Math.random()-.5)*115+direction*(23+Math.random()*49))*strength+cat.vx*.046;
   q.vy=-(14+Math.random()*83)*strength;q.gravity=206+Math.random()*150;
   q.life=.22+Math.random()*.28+.07*strength;q.color=color;q.size=.5+.39*strength;
   motes.push(q)
 }
}
function atmosphere(){
for(let i=0;i<w/(scaleFactor===1?12:7);i++){let x=((rnd(i)*w+t*(6+i%12)-cam*(.5+(i%4)*.35))%w+w)%w,y=87+rnd(i+5)*187+sin(t+i)*9;oval(x,y,.4+i%4*.2,.55,'#ffe0a396')}
for(let p of motes){g.globalAlpha=Math.min(1,p.life*3);oval(p.x-cam,p.y,1+p.life*2,1,p.color,p.vy*.05)}g.globalAlpha=1;
for(let n=0;n<9;n++){let x=((n*151-cam*1.32-t*14)%(w+260)+w+260)%(w+260)-80;oval(x,277+sin(n*13+t)*10,3.5,1.2,'#cf754a',sin(t*4+n))}
r(0,291,w,28,shade(0,291,0,319,'#120e2200','#0f0d25cf'));
for(let i=0;i<w+230;i+=225){let x=i-cam*1.55%225;stroke('#151128',5,x,318,x,286);stroke('#835363',1,x-2,318,x-2,286);oval(x,285,4,2,ink);for(let a=0;a<225;a+=6)stroke(ink,2,x+a,289+sin(a/225*Math.PI)*19,x+a+6,289+sin((a+6)/225*Math.PI)*19)}
let edge=g.createRadialGradient(w/2,170,w*.26,w/2,170,Math.max(w*.62,240));edge.addColorStop(0,'#150e2700');edge.addColorStop(1,'#13082185');r(0,-topY,w,h,edge)
}
function weathered(x,y,id){
r(x-16,y-28,32,28,shade(x-16,0,x+16,0,'#ffc27940','#20132922','#130e24aa'));
r(x-16,y-27,32,27,shade(0,y-27,0,y,'#0b102777','#21172600','#170f26a8'));
for(let n=0;n<46;n++){let X=x-14+rnd(n+id)*28,Y=y-rnd(n+28)*26;stroke(n%3?'#1b102766':'#ffe7ad69',.6,X,Y,X+rnd(n+19)*2,Y-.5)}
}
