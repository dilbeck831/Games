(()=>{
 const el=document.getElementById('install');
 let message=el.textContent,timer;
 function status(text){
  message=text;el.textContent=text;el.hidden=false;
  clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,4200);
  updateMenu()
 }
 function updateMenu(){
  const item=document.querySelector('[data-install]');
  if(item)item.textContent='V21 · '+message
 }
 new MutationObserver(updateMenuIfNeeded).observe(document.querySelector('#modal'),{childList:true,subtree:true});
 function updateMenuIfNeeded(){
  if(document.querySelector('[data-install]')?.textContent==='Hood Kitty V21')updateMenu()
 }
 async function prepare(){
  if(!('serviceWorker' in navigator))return status('Offline mode unavailable');
  try{
   const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
   await navigator.serviceWorker.ready;
   const ch=new MessageChannel();
   ch.port1.onmessage=e=>{status(e.data?'Ready offline':'Connect and reopen to save');ch.port1.close()};
   reg.active.postMessage('verify',[ch.port2])
  }catch{status('Connect and reopen to save')}
 }
 timer=setTimeout(()=>status('Check connection and reopen'),20000);
 prepare()
})();
