// UVs increase down the screen in all intermediate render targets.
const screenVS=`#version 300 es
out vec2 uv;
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 uv=p;gl_Position=vec4(p*2.-1.,0.,1.);
}`;
const commonFS=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
uniform vec2 px;
uniform sampler2D src;
layout(location=0) out vec4 outColor;
float sat(float x){return clamp(x,0.,1.);}
vec3 linearize(vec3 x){return x*x;}
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
`;
const surfaceFS=commonFS+`
uniform sampler2D propertyMap, normalMap, panorama, mirrorMap;
uniform vec4 camera,previous;
uniform vec2 size, sun;
uniform float travel,oldTravel,night;
uniform vec3 keyColor;
layout(location=1) out vec4 motion;
const float PI=3.14159265;
vec3 env(vec3 v,float level){
 vec2 at=vec2(atan(v.z,v.x)/6.283185+.5,acos(clamp(v.y,-1.,1.))/PI);
 return textureLod(panorama,at,level).rgb;
}
vec3 fresnel(vec3 f,float mu){float x=1.-sat(mu);return f+(1.-f)*x*x*x*x*x;}
vec3 direct(vec3 base,vec3 n,vec3 v,vec3 l,vec3 f0,float a,float metal){
 vec3 h=normalize(v+l);
 float nv=max(.05,dot(n,v)), nl=sat(dot(n,l)),nh=sat(dot(n,h));
 float a2=a*a*a*a,den=nh*nh*(a2-1.)+1.;
 float D=a2/max(.0001,PI*den*den);
 float k=(a+1.)*(a+1.)/8.;
 float vis=.25/(mix(nv,1.,k)*mix(nl,1.,k));
 vec3 F=fresnel(f0,dot(v,h));
 return nl*((1.-F)*base*(1.-metal)/PI+F*D*vis);
}
void main(){
 vec2 p=(uv*size-camera.xy)/camera.z;
 vec2 world=p+vec2(travel,0.);
 vec4 info=texture(propertyMap,uv);
 int mat=int(floor(info.r*16.+.5));
 bool sprite=info.a>.48 && mat>0;
 float tile=mod(world.x,216.);
 bool street=!sprite && p.y>=164. && p.y<288.;
 bool asphalt=street&&p.y>=187.;
 bool wall=!sprite&&tile<146.&&p.y<164.&&p.y>39.;
 bool glass=wall&&p.y>130.&&p.y<157.;
 bool sky=!sprite&&!wall&&p.y<125.;
 vec3 raw=texture(src,uv).rgb;
 vec3 base=linearize(raw);
 float depth=sprite?mix(.48,.12,sat((p.y-85.)/200.)):street?mix(.5,.08,sat((p.y-164.)/124.)):wall?.54:sky?.98:.68;
 if(p.y>=288.)depth=.04;
 vec2 texcoord=world/116.;
 if(street)texcoord.y*=2.25;
 if(sprite){
   if(mat==6)texcoord=vec2(texcoord.x+.4*texcoord.y,texcoord.y*2.6);
   if(mat==4)texcoord.x*=.36;
   if(mat==2)texcoord*=1.7;
 }
 vec4 detail=texture(normalMap,texcoord);
 vec2 micro=detail.rg*2.-1.;
 float wet=asphalt?smoothstep(.35,.65,detail.a+.075*sin(world.y*.48)):0.;
 float rough=mix(.58,.91,detail.b);
 if(street)rough=mix(rough,.115+.16*detail.b,wet);
 float metal=0.;
 if(glass)rough=.19+.08*detail.b;
 if(sprite){
   if(mat==3){metal=.56;rough=.32+.32*detail.b;}
   if(mat==1||mat==5){rough=.18+.18*detail.b;metal=.32;}
   if(mat==6)rough=.66+.23*detail.b;
 }
 vec2 off=px*1.25;
 float dx=luma(texture(src,uv+vec2(off.x,0)).rgb-texture(src,uv-vec2(off.x,0)).rgb);
 float dy=luma(texture(src,uv+vec2(0,off.y)).rgb-texture(src,uv-vec2(0,off.y)).rgb);
 vec2 slope=vec2(-dx,dy)*(sprite?1.6:.74)+micro*(glass?.035:rough*.24);
 vec3 N=normalize(vec3(slope,1.));
 vec3 V=normalize(vec3((.5-uv.x)*.44,(uv.y-.5)*.17,1.));
 if(street){
   N=normalize(vec3(slope.x*.47,1.,.05+slope.y*.3));
   V=normalize(vec3((.5-uv.x)*.55,.20+.002*(p.y-164.),1.));
 }
 vec3 F0=mix(vec3(mix(.041,.021,wet)),base,metal);
 vec3 R=reflect(-V,N);
 vec3 F=fresnel(F0,dot(N,V));
 vec3 diffuse=env(N,5.4);
 vec3 spec=env(R,rough*5.5);
 vec3 L=normalize(vec3((sun.x-p.x)*.004,.68,.64));
 float ao=mix(.14,1.,smoothstep(.035,.215,luma(raw)));
 vec3 color=base*(.53+diffuse*.72)*(1.-metal*.45)*ao;
 color+=min(vec3(1.75),keyColor*direct(base,N,V,L,F0,rough,metal))*ao;
 // Suppress the solar disc on ground planes where the local reflection probe replaces the sky.
 if(street)spec=min(spec,vec3(.34,.24,.29))*.44;
 color+=spec*F*(1.-rough*.68)*ao*ao;
 float lamp=mod(world.x-182.+108.,216.)-108.;
 vec3 lampDir=normalize(vec3(-lamp,95.,44.));
 float attenuation=1./(1.+lamp*lamp*.0009+pow(abs(p.y-165.)*.014,2.));
 color+=min(vec3(1.45),direct(base,N,V,lampDir,F0,rough,metal)*vec3(3.4,1.82,.74))*attenuation*ao;
 if(street){
   vec2 jitter=(micro*vec2(.008,.018)+vec2(.003*sin(world.y*1.1),0.))*(.36+rough);
   vec2 q=uv+jitter;
   vec3 mirror=linearize(texture(mirrorMap,q).rgb);
   vec2 smear=vec2(.001,.012)*rough;
   mirror=(mirror*2.+linearize(texture(mirrorMap,q+smear).rgb)+linearize(texture(mirrorMap,q-smear).rgb))*.25;
   float reflectance=F.r*(.075+wet*.72)*ao*ao;
   color=color*(1.-wet*.32)+mirror*reflectance*2.6;
   color+=vec3(1.,.41,.10)*exp(-abs(lamp+micro.x*7.)*.14)*wet*attenuation*.32*ao;
 }
 float lum=luma(base);
 float signLight=wall&&p.y>97.&&p.y<158.?1.:0.;
 float emit=smoothstep(.31,.84,lum)*(.36+signLight*1.25);
 if(sprite&&(mat==1||mat==5))emit+=.7;
 color+=base*emit;
 if(sprite&&(mat==2||mat==6)){
   float fuzz=pow(1.-sat(dot(N,V)),2.)*(.7+detail.b);
   color+=keyColor*base*fuzz*.55;
 }
 if(sky)color=base*(1.05+emit);
 vec3 haze=mix(vec3(.55,.22,.22),vec3(.12,.23,.49),night);
 color=mix(color,haze,depth*depth*.19);
 color+=keyColor*.095*exp(-length((p-sun)*vec2(.014,.022)))*depth;
 outColor=vec4(max(color,vec3(0)),depth);
 float parallax=sky?.22:p.y>288.?1.4:1.;
 vec2 past=p+vec2((travel-oldTravel)*parallax,0.);
 if(sprite)past=p+vec2(travel-oldTravel,0.)-(info.gb*255.-128.)*.25;
 vec2 velocity=uv-(past*previous.z+previous.xy)/size;
 motion=vec4((clamp(velocity/px,vec2(-63.),vec2(63.))*2.+128.)/255.,depth,1.);
}`;
const resolveFS=commonFS+`
uniform sampler2D velocity,history;
uniform float blend;
void main(){
 vec4 now=texture(src,uv);
 vec2 mv=(texture(velocity,uv).xy*255.-128.)*.5*px;
 vec2 pos=uv-mv;
 vec4 last=texture(history,pos);
 vec3 a=texture(src,uv+vec2(px.x,0)).rgb,b=texture(src,uv-vec2(px.x,0)).rgb;
 vec3 c=texture(src,uv+vec2(0,px.y)).rgb,d=texture(src,uv-vec2(0,px.y)).rgb;
 vec3 lo=min(now.rgb,min(min(a,b),min(c,d))),hi=max(now.rgb,max(max(a,b),max(c,d)));
 float confidence=1.-smoothstep(.015,.09,abs(last.a-now.a));
 confidence*=1.-smoothstep(.04,.42,abs(luma(last.rgb-now.rgb)));
 confidence*=float(all(greaterThanEqual(pos,vec2(0)))&&all(lessThanEqual(pos,vec2(1))));
 outColor=vec4(mix(now.rgb,clamp(last.rgb,lo,hi),confidence*blend),now.a);
}`;
const bloomFS=commonFS+`
void main(){
 vec3 c=vec3(0.);
 for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2){
  vec3 a=texture(src,uv+vec2(i,j)*px).rgb;
  c+=a*smoothstep(.54,1.45,luma(a));
 }
 outColor=vec4(c*.25,1.);
}`;
const presentFS=commonFS+`
uniform sampler2D velocity,bloom;
uniform float shutter;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec2 q=vec2(uv.x,1.-uv.y);
 vec4 a=texture(src,q);
 vec2 speed=(texture(velocity,q).rg*255.-128.)*.5;
 vec2 stepUV=speed*px*shutter*min(1.,20./max(length(speed),.01));
 vec3 col=a.rgb;float k=1.;
 if(shutter>0.&&length(speed)>2.){
  for(int i=-2;i<=2;i++){
   vec4 s=texture(src,q+stepUV*float(i)*.24);
   float weight=.66*(1.-smoothstep(.02,.11,abs(a.a-s.a)));
   col+=s.rgb*weight;k+=weight;
  }
 }
 vec3 glow=textureLod(bloom,q,1.).rgb*.48+textureLod(bloom,q,2.).rgb*.34+textureLod(bloom,q,3.).rgb*.18;
 col=col/k+glow*.22;
 col*=mix(vec3(.88,.96,1.14),vec3(1.08,1.,.92),smoothstep(.015,.58,luma(col)));
 col=aces(col*.83);
 col=mix(vec3(luma(col)),col,1.08);
 outColor=vec4(pow(max(col,vec3(0)),vec3(.454545)),1.);
}`;
