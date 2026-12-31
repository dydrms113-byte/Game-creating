// Some weapons cross the nominal cell boundaries. Assign each connected
// silhouette to its own frame before sampling, keeping the original resolution.
function isolatePoses(frame){
 const {width:w,height:h,data}=frame
 const pixels=new Uint32Array(data.buffer),visited=new Uint8Array(w*h)
 const queue=new Int32Array(w*h),side=w/4
 const pad=460,canvas=document.createElement('canvas')
 canvas.width=4*pad;canvas.height=3*pad
 const ctx=canvas.getContext('2d'),out=ctx.createImageData(canvas.width,canvas.height)
 const dest=new Uint32Array(out.data.buffer)
 const boxes=Array.from({length:12},()=>({l:w,r:0,t:h,b:0}))
 const pieces=[]
 function visit(i){
 if(visited[i]||!(pixels[i]>>>24))return
 visited[i]=1;queue[tail++]=i
 }
 let tail
 for(let i=0;i<pixels.length;i++){
 if(visited[i]||!(pixels[i]>>>24))continue
 tail=0;visit(i)
 let l=w,t=h,r=0,b=0
 for(let head=0;head<tail;head++){
 const n=queue[head],x=n%w,y=Math.floor(n/w)
 l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
 if(x)visit(n-1)
 if(x<w-1)visit(n+1)
 if(y)visit(n-w)
 if(y<h-1)visit(n+w)
 }
 if(tail<120)continue
 const col=Math.floor((l+r)/(2*side)),row=Math.floor((t+b)/(2*side))
 // A few adjacent weapons touch; only split those components on the seam.
 const wide=r-l>pad-4,tall=b-t>pad-4
 const index=n=>(wide?Math.floor((n%w)/side):col)+4*(tall?Math.floor(n/w/side):row)
 for(let j=0;j<tail;j++){
 const n=queue[j],x=n%w,y=Math.floor(n/w),box=boxes[index(n)]
 box.l=Math.min(box.l,x);box.r=Math.max(box.r,x)
 box.t=Math.min(box.t,y);box.b=Math.max(box.b,y)
 }
 pieces.push({index,points:queue.slice(0,tail)})
 }
 const offsets=boxes.map(({l,r,t,b},i)=>{
 const x=i%4*pad+pad/2-Math.floor((l+r)/2)
 const y=Math.floor(i/4)*pad+pad/2-Math.floor((t+b)/2)
 return [x,y]
 })
 for(const {points,index} of pieces)for(const n of points){
 const i=index(n),[dx,dy]=offsets[i],x=n%w+dx,y=Math.floor(n/w)+dy
 if(Math.floor(x/pad)===i%4&&Math.floor(y/pad)===Math.floor(i/4))dest[x+y*canvas.width]=pixels[n]
 }
 ctx.putImageData(out,0,0)
 canvas.frames=boxes.map(({l,r,t,b},i)=>{
 const span=Math.min(pad,Math.max(side,r-l+5,b-t+5))
 return [i%4*pad+(pad-span)/2,Math.floor(i/4)*pad+(pad-span)/2,span,span]
 })
 return canvas
}
