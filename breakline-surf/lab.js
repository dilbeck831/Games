const $=id=>document.getElementById(id)
const next=()=>new Promise(requestAnimationFrame)
async function compare(version){
 const t0=performance.now()
 const src=version===33?'v33.html':'index.html'
 const res=await fetch(src,{cache:'no-store'}),html=await res.text()
 const w=+$('size').value,h=w*9/16,n=+$('count').value,box=document.createElement('iframe')
 box.width=w;box.height=h
 const scale=Math.min(1,$('live').clientWidth/w)
 box.style.transform='scale('+scale+')';$('live').style.height=h*scale+'px'
 const setup=html.replace('renderer.setSize(innerWidth, innerHeight);','renderer.setPixelRatio(1);renderer.setSize(innerWidth, innerHeight);').replace('low=quality===0\nrenderer.info','mode=1;quality=1;low=false;\nrenderer.info')
 const harness=`
 if(typeof cinema!=='undefined')cinema=true;renderer.info.autoReset=false
 const gl=renderer.getContext(),dbg=gl.getExtension("WEBGL_debug_renderer_info")
 const vendor=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
 const fixedSeed=seed
 function startLab(){
  reset(0);run=true;seed=fixedSeed;last=Infinity
  $("panel").hidden=true
  history=[];particles=[];dots.fill(-999);idx=0;previousZ=-1;cursor=0;wakePoints.fill(-999)
  if(typeof historyValid!=='undefined')historyValid=false
 }
 function runStep(i){
   renderer.info.reset()
   stick=i<10?[0,0]:i<22?[.86,.15]:i<33?[-.86,0]:[0,0]
   if(i===33)action("pump",true)
   if(i===44){held.pump.t=s.t-.37;held.pump.ms=performance.now()-370;action("pump",false)}
   for(let j=0;j<4;j++)step(1/120)
   draw(1/30)
   return [renderer.info.render.calls,renderer.info.render.triangles]
 }
 window.lab={startLab,runStep,vendor,info:()=>[renderer.info.memory.geometries,renderer.info.memory.textures,typeof pageStats==='undefined'?null:pageStats,gl.getError()],shot:()=>$("c").toDataURL("image/png"),sync:()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))}
 `
 const loaded=new Promise(resolve=>box.onload=resolve)
 box.srcdoc=setup.replace('resize();\nrequestAnimationFrame(frame);','resize();\n'+harness).replace('localStorage.surfMute = quiet;','').replace('localStorage.breaklineQuality = mode;','').replace('localStorage.surfFX = low;','').replace("localStorage.setItem('surf6-'+key,'1')","void 0")
 $('live').replaceChildren(box);await loaded
 const api=box.contentWindow.lab
 if(!api)throw Error('Unable to initialize V'+version)
 api.sync()
 const startup=performance.now()-t0
 api.startLab()
 for(let i=0;i<10;i++){api.runStep(i);await next()}
 api.sync()
 const times=[],calls=[],tri=[]
 let last=await next()
 for(let i=0;i<n;i++){
  if(document.hidden)throw Error('Keep this tab visible and restart the test.')
  const r=api.runStep(i+10);calls.push(r[0]);tri.push(r[1])
  if(i%10===0)$('status').textContent='V'+version+' · '+i+' / '+n+' frames'
  const now=await next();times.push(now-last);last=now
 }
 api.sync()
 const avg=x=>x.reduce((a,b)=>a+b,0)/x.length
 const fmt=x=>x.toFixed(2),sort=times.slice().sort((a,b)=>b-a)
 const [g,t,pages,error]=api.info()
 const mem=performance.memory?.usedJSHeapSize
 const report=document.createElement('article')
 report.innerHTML='<h2>V'+version+' · '+'Balanced'+'</h2><pre></pre>'
 report.querySelector('pre').textContent=[api.vendor,w+' × '+h+' · '+n+' samples',fmt(1000/avg(times))+' fps · '+fmt(1000/avg(sort.slice(0,Math.ceil(n*.01))))+' fps 1% low',fmt(avg(times))+' ms mean · '+fmt(sort[Math.ceil(n*.05)-1])+' ms p95',fmt(startup)+' ms to first rendered frame',fmt(avg(calls))+' draws · '+Math.round(avg(tri))+' triangles/frame',g+' geometries · '+t+' textures',mem?fmt(mem/1048576)+' MiB page JS heap':'Heap unavailable',html.length+' HTML characters',pages?JSON.stringify(pages):'No page streaming','GL error '+error].join('\n')
 $('out').append(report)
 const link=document.createElement('a');link.textContent='Save raw timings';link.href=URL.createObjectURL(new Blob([JSON.stringify({version,times,calls,tri,startup,g,t,mem,pages,vendor:api.vendor})],{type:'application/json'}));link.download='V'+version+'.json';report.append(link)
 $('status').textContent='V'+version+' · capturing the replay'
 // Keep the actual test path and render the same inputs at full display resolution.
 api.startLab()
 for(let i=0;i<=29;i++){
  api.runStep(i)
  if([8,28].includes(i)){
    const img=document.createElement('img');img.alt='V'+version+' frame '+i;img.src=api.shot()
    const caption=document.createElement('p');caption.textContent=i===8?'Shoulder · frame 8':'Cutback · frame 28'
    report.append(caption,img)
  }
  if(i%4===0)await next()
 }
 box.remove();$('live').style.height='0'
}
$('go').onclick=async()=>{
 $('count').disabled=$('size').disabled=$('go').disabled=true;$('out').replaceChildren()
 try{for(const v of [33,34]){$('status').textContent='Loading V'+v;await compare(v)}
 $('status').textContent='Ride complete · measured in this browser'}catch(e){$('status').textContent=e.message}
 finally{$('count').disabled=$('size').disabled=$('go').disabled=false}
}
