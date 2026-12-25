// All geometry is normalized to the reference frame. No model or network needed.
function compare(a,b,w,h,sensitivity=50) {
  const threshold=100-sensitivity*.86
  const size=5, cols=Math.ceil(w/size), rows=Math.ceil(h/size)
  const blocks=new Uint8Array(cols*rows), mask=new Uint8Array(w*h)
  let changed=0
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const p=y*w+x, i=p*4
    const delta=Math.max(...[0,1,2].map(c=>Math.abs(a[i+c]-b[i+c])))
    if(delta>threshold) {
      blocks[Math.floor(y/size)*cols+Math.floor(x/size)]++
      mask[p]=255
      changed++
    }
  }
  // Link nearby active tiles. An isolated changed pixel affects the score
  // but shouldn't become a separate inspection target.
  const regions=[]
  for(let i=0;i<blocks.length;i++){
    if(blocks[i]<2) continue
    let left=cols,right=0,top=rows,bottom=0,count=0
    const queue=[i]
    while(queue.length) {
      const j=queue.pop(), x=j%cols, y=Math.floor(j/cols)
      if(blocks[j]<2) continue
      count+=blocks[j]
      blocks[j]=0
      left=Math.min(left,x)
      right=Math.max(right,x+1)
      top=Math.min(top,y)
      bottom=Math.max(bottom,y+1)
      for(let v=Math.max(0,y-2);v<=Math.min(y+2,rows-1);v++)
        for(let u=Math.max(0,x-2);u<=Math.min(x+2,cols-1);u++)
          if(blocks[v*cols+u]>=2) queue.push(v*cols+u)
    }
    if(count<6) continue
    const x=(left+right)/2/cols, y=(top+bottom)/2/rows
    const name=[['Top left','Top center','Top right'],['Center left','Center','Center right'],['Bottom left','Bottom center','Bottom right']][Math.floor(y*3)][Math.floor(x*3)]
    regions.push({x,y,width:(right-left)/cols,height:(bottom-top)/rows,count,name})
  }
  return {match:100*(1-changed/(w*h)),mask,regions:regions.sort((a,b)=>b.count-a.count)}
}
if(typeof module!=='undefined') module.exports=compare
