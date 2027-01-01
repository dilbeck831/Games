// Random block access. The quantized 8D latent feeds a 32-unit ReLU decoder.
// Red and blue residuals preserve the lichen tint without a second network.
const rows=new Map()
let weights
function decodeBlock(data,k,lum,q,h){
 const [A,b,B,c]=weights
 for(let i=0;i<32;i++){
   let v=b[i]
   for(let j=0;j<8;j++)v+=A[j*32+i]*(data[k+j]/127.5-1)
   h[i]=Math.max(0,v)
 }
 for(let i=0;i<16;i++){
   let v=c[i]
   for(let j=0;j<32;j++)v+=h[j]*B[j*16+i]
   lum[q+(i>>2)*256+(i&3)]=128+128*v
 }
}
onmessage=async({data:id})=>{
 try{
 if(!weights)weights=(await (await fetch('reef/weights.json')).json()).map(a=>new Float32Array(a))
 // GitHub Pages groups tiles by row. Keep the four most recent rows.
 const [level,x,y]=id.split('-').map(Number)
 const key=level+'-'+x
 if(!rows.has(key)){
   const res=await fetch('reef/'+key+'.bin')
   if(!res.ok)throw Error('row unavailable')
   const row=new Uint8Array(await res.arrayBuffer())
   if(row.length!==40960*(16>>level))throw Error('row size')
   rows.set(key,row)
   if(rows.size>4)rows.delete(rows.keys().next().value)
 }
 const data=rows.get(key).subarray(40960*y,40960*(y+1))
 if(data.length!==40960)throw Error('page size')
 const lum=new Uint8ClampedArray(65536),h=new Float32Array(32)
 for(let i=0;i<4096;i++)decodeBlock(data,10*i,lum,(i>>6)*1024+4*(i&63),h)
 const base=new Uint8ClampedArray(262144),surface=new Uint8ClampedArray(262144)
 for(let i=0;i<65536;i++){
   const x=i&255,y=i>>8,k=((y>>2)*64+(x>>2))*10,j=i*4,v=lum[i]
   const l=x?lum[i-1]:v,r=x<255?lum[i+1]:v,u=y?lum[i-256]:v,d=y<255?lum[i+256]:v
   const dx=(l-r)/85,dy=(u-d)/85,len=127/Math.sqrt(1+dx*dx+dy*dy)
   base[j]=v+data[k+8]-128;base[j+1]=v;base[j+2]=v+data[k+9]-128;base[j+3]=v
   surface[j]=128+len*dx;surface[j+1]=128+len*dy
   surface[j+2]=Math.min(245,142+.31*v+Math.abs(l-r)*.32)
   surface[j+3]=255-Math.max(0,(l+r+u+d-4*v)*.96)-Math.max(0,92-v)*.56
 }
 postMessage({id,base:base.buffer,surface:surface.buffer},[base.buffer,surface.buffer])
 }catch(e){postMessage({id,error:String(e)})}
}
