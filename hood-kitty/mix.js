// One-shot actions only. Prepare the attack sample before the first gesture.
let mix,muted=false;
const sounds=typeof fetch==='function'?['hiss','thump'].map(name=>
 fetch(name+'.wav').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)):[];
function soundUI(){
 const el=$('#audio'),on=!!mix&&ac.state==='running'&&!muted;
 el.setAttribute('aria-pressed',String(on));
 el.setAttribute('aria-label',on?'Mute effects':muted?'Unmute effects':'Enable sound');
 el.textContent=on?'SFX ON':muted?'OFF':'SOUND'
}
function toggleSound(){
 muted=!!(mix&&ac.state==='running'&&!muted);
 try{
   unlock();
   if(!mix){$('#audio').textContent='N/A';return}
   audioFrame(0,true);if(!muted)hiss(1,cat.x);
   soundUI()
 }catch(err){$('#audio').textContent='RETRY';console.warn('Sound start',err)}
}
function unlock(){
 if(typeof AudioContext==='undefined'&&typeof webkitAudioContext==='undefined')return;
 if(!ac||ac.state==='closed'||!mix){
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
 mix=null;
 ac=new (window.AudioContext||window.webkitAudioContext)();
 const master=ac.createGain(),limiter=ac.createDynamicsCompressor();
 master.connect(limiter).connect(ac.destination);master.gain.value=muted?0:.85;
 const noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.3),ac.sampleRate);
 const data=noise.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 const m=mix={master,noise,nextAir:0,nextHit:0,nextCue:0};
 const ctx=ac;
 sounds.forEach((data,i)=>data.then(bytes=>bytes&&ctx.decodeAudioData(bytes.slice(0),buffer=>{
   m[i?'thump':'hiss']=buffer;
   if(!i&&m===mix&&m.pending&&!muted&&ctx.currentTime-m.pending.time<.18)hiss(m.pending.energy,m.pending.x)
 },()=>{})).catch(()=>{}));
 ac.onstatechange=soundUI;soundUI()
 }
 resumeSound()
}
function resumeSound(){
 if(ac&&(ac.state==='suspended'||ac.state==='interrupted'))ac.resume().catch(()=>{});
}
// Touch activation may arrive on release, after the first pointerdown.
document.addEventListener('pointerup',resumeSound,true);
document.addEventListener('touchend',resumeSound,true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)resumeSound()});

function intensity(){
 return clamp((run.fury?.32:0)+juice.speed/860+juice.threat*.32+(juice.mult-1)*.09+(cat.power?.19:0)+
    .04*(stage-1)+.08*juice.impact+.035*Math.min(3,run.bag),0,1)
}
function audioFrame(dt,force=false){
 if(!mix)return;
 if(force)mix.master.gain.setTargetAtTime(muted?0:.85,ac.currentTime,.012);
 if(!muted&&mode==='play'&&juice.speed>230&&ac.currentTime>=mix.nextAir){
   mix.nextAir=ac.currentTime+.16;swish(juice.speed/920,cat.x+cat.dir*70,680)
 }
}
function hiss(energy,x){
 if(!mix||muted)return;
 const now=ac.currentTime;
 if(!mix.hiss){mix.pending={time:now,energy,x};swish(energy,x,4400);return}
 mix.pending=null;
 if(mix.voice){
   const old=mix.voice;old.gain.gain.setTargetAtTime(0,now,.01);old.src.stop(now+.045)
 }
 const src=ac.createBufferSource(),gain=ac.createGain();
 src.buffer=mix.hiss;src.playbackRate.value=clamp(1.2-energy*.15+Math.random()*.09,.83,1.28);
 gain.gain.value=Math.min(1.1,.72+energy*.18);
 src.connect(gain);pan(gain,x);mix.voice={src,gain};
 src.onended=()=>{if(mix?.voice?.src===src)mix.voice=null};src.start()
}
function swish(force,x,freq){
 if(!mix||muted)return;
 const src=ac.createBufferSource(),tone=ac.createBiquadFilter(),v=ac.createGain(),now=ac.currentTime;
 const energy=clamp(force,.1,2.3),len=.07+.065*energy;
 src.buffer=mix.noise;tone.type='bandpass';tone.Q.value=.9;
 tone.frequency.value=freq*(.9+Math.random()*.2);tone.frequency.exponentialRampToValueAtTime(freq*.32,now+len);
 v.gain.value=.0001;v.gain.linearRampToValueAtTime(.19*energy,now+.012);
 v.gain.exponentialRampToValueAtTime(.0001,now+len);
 src.connect(tone).connect(v);pan(v,x);src.start(now,Math.random()*.035);src.stop(now+len)
}
function cue(a,b,vol=.09,len=.16,x=cat.x){
 if(!mix||muted)return;
 if(vol<=.13&&ac.currentTime<mix.nextCue)return;mix.nextCue=ac.currentTime+.04;
 len*=.955+.09*Math.random();let src=ac.createOscillator(),v=ac.createGain(),now=ac.currentTime,k=.97+Math.random()*.06;
 src.type='triangle';src.frequency.value=a*k;src.frequency.exponentialRampToValueAtTime(b*k,now+len);
 v.gain.value=.0001;v.gain.linearRampToValueAtTime(vol,now+.004);v.gain.exponentialRampToValueAtTime(.0001,now+len);
 src.connect(v);pan(v,x);src.start();src.stop(now+len+.01)
}
function pan(v,x){if(!ac.createStereoPanner)return v.connect(mix.master);let p=ac.createStereoPanner();p.pan.value=clamp((x-cat.x)/140,-.8,.8);v.connect(p).connect(mix.master)}
function thump(force,x){
 if(!mix||muted)return;

 if(ac.currentTime<mix.nextHit)return;mix.nextHit=ac.currentTime+.038;
 if(mix.thump){let hit=ac.createBufferSource(),v=ac.createGain();hit.buffer=mix.thump;hit.playbackRate.value=clamp(1.45-force*.32+Math.random()*.14,.65,1.7);v.gain.value=.31*force;hit.connect(v);pan(v,x);hit.start(0,.067)}
 cue(133,31,.11*force,.13+force*.04,x)
}
// A breathy descending shriek or a low, vibrating throat sound, spatialized off-screen.
function distantCall(high,x){
 if(!mix||muted)return;
 const now=ac.currentTime,len=high?1.15:.92,osc=ac.createOscillator(),v=ac.createGain(),tone=ac.createBiquadFilter(),lfo=ac.createOscillator(),depth=ac.createGain();
 osc.type='sawtooth';osc.frequency.value=high?480:68;
 osc.frequency.exponentialRampToValueAtTime(high?880:41,now+.21);
 osc.frequency.exponentialRampToValueAtTime(high?315:29,now+len);
 lfo.frequency.value=high?6:18;depth.gain.value=high?29:9;lfo.connect(depth).connect(osc.frequency);
 tone.type='lowpass';tone.frequency.value=high?1450:288;
 v.gain.value=.0001;v.gain.linearRampToValueAtTime(high?.024:.071,now+.18);v.gain.exponentialRampToValueAtTime(.0001,now+len);
 osc.connect(tone).connect(v);pan(v,x);osc.start();lfo.start();osc.stop(now+len);lfo.stop(now+len)
}
// Formant-filtered breath with a descending pitch. No speech or audio files required.
function whisper(x){
 if(!mix||muted)return;
 let now=ac.currentTime,src=ac.createOscillator(),gain=ac.createGain();
 src.type='sawtooth';src.frequency.value=113;src.frequency.exponentialRampToValueAtTime(56,now+.91);
 for(let [from,to] of [[710,340],[1260,2020],[2700,2300]]){
   let f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=8;f.frequency.value=from;f.frequency.linearRampToValueAtTime(to,now+.62);src.connect(f).connect(gain)
 }
 gain.gain.value=.0001;gain.gain.linearRampToValueAtTime(.12,now+.18);gain.gain.linearRampToValueAtTime(.025,now+.31);gain.gain.linearRampToValueAtTime(.1,now+.49);gain.gain.exponentialRampToValueAtTime(.0001,now+.93);pan(gain,x);src.start();src.stop(now+.95)
}
function comicBurst(litter,x){
 if(!mix||muted||ac.currentTime<(mix.nextPuff||0))return;
 const now=ac.currentTime;mix.nextPuff=now+.07;
 const src=ac.createOscillator(),v=ac.createGain(),filter=ac.createBiquadFilter();
 src.type=litter?'triangle':'sawtooth';filter.type='lowpass';filter.frequency.value=litter?850:440;
 for(let i=0;i<9;i++){
  const at=now+.05+i*.029;
  src.frequency.setValueAtTime((litter?230:112)*(1-.057*i)*(i%2?.67:1),at);
  v.gain.setValueAtTime(.001,at);v.gain.linearRampToValueAtTime(litter?.22:.15,at+.006);
  v.gain.exponentialRampToValueAtTime(litter?.001:.034,at+.028)
 }
 v.gain.linearRampToValueAtTime(0,now+.33);src.connect(filter).connect(v);pan(v,x);src.start(now+.05);src.stop(now+.34)
}
