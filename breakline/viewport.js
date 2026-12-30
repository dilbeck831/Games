// Keep the entire play surface in the visible rectangle during browser UI changes.
const viewportTag=document.querySelector('meta[name="viewport"]')
const baseViewport=viewportTag.content
let fitPending=0
function fitScreen(){
 fitPending=0
 const vp=window.visualViewport
 const playing=phase==='play'||phase==='pause'
 const scale=vp&&playing?vp.scale||1:1
 if(vp&&playing&&scale>.1){
  app.style.width=Math.round(vp.width*scale)+'px'
  app.style.height=Math.round(vp.height*scale)+'px'
  app.style.transform='translate('+vp.offsetLeft+'px,'+vp.offsetTop+'px) scale('+(1/scale)+')'
 }else{app.style.width='100%';app.style.height='100dvh';app.style.transform=''}
 if(app.clientWidth&&app.clientHeight&&(renderer.domElement.clientWidth!==app.clientWidth||renderer.domElement.clientHeight!==app.clientHeight||Math.abs(camera.aspect-app.clientWidth/app.clientHeight)>.0001))resize()
}
function queueFit(){if(!fitPending)fitPending=requestAnimationFrame(fitScreen)}
function screenMode(){
 let mode=phase==='play'
 viewportTag.content=baseViewport+(mode?', maximum-scale=1, user-scalable=no':'')
 if(mode)window.scrollTo(0,0)
 queueFit()
}
for(const evt of ['gesturestart','gesturechange','gestureend'])document.addEventListener(evt,e=>{if(phase==='play')e.preventDefault()},{passive:false})
hud.addEventListener('touchmove',e=>{if(phase==='play'&&e.cancelable)e.preventDefault()},{passive:false})
hud.addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false})
for(const evt of ['resize','scroll'])window.visualViewport?.addEventListener(evt,queueFit)
addEventListener('resize',queueFit)
addEventListener('pageshow',()=>{clearInput();screenMode()})
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(phase==='play')pause()})
renderer.domElement.addEventListener('webglcontextrestored',queueFit)
$('fit').onclick=()=>{clearInput();camHeight=null;camY=y;camAngle=angle;elev=+high;screenMode();hint('View restored',1)}
$('street').onclick=()=>switchStreet(!street)
$('park').onclick=()=>{
 if(street)return switchStreet(false)
 setPark(!outdoor);document.title=outdoor?'Breakline — Pacific Bowl':'Breakline — The Warehouse';marker=null;select(arcade);$('parkName').textContent=outdoor?'Pacific Bowl':'The Warehouse';$('bay').textContent=outdoor?'Pacific Coast':'Bay 04'
}
