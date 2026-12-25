const test=require('node:test')
const assert=require('node:assert/strict')
const compare=require('./dist/compare')
const w=320,h=180
function frame(...patches){
 const data=new Uint8ClampedArray(w*h*4)
 for(const [x,y,size,level] of patches)
   for(let dy=0;dy<size;dy++)for(let dx=0;dx<size;dx++)
     data[((y+dy)*w+x+dx)*4]=level
 return data
}
const check=(patches,s)=>compare(frame(),frame(...patches),w,h,s)
test('identical frames match exactly',()=>{
 const r=check([])
 assert.equal(r.match,100)
 assert.equal(r.regions.length,0)
})
test('single red channel change is enough, including at frame edges',()=>{
 const r=check([[0,0,5,255],[310,170,10,255]])
 assert.deepEqual(r.regions.map(x=>x.name),['Bottom right','Top left'])
 assert.equal(r.mask.filter(Boolean).length,125)
 assert.equal(r.match,100*(1-125/(w*h)))
})
test('threshold suppresses small lighting shifts and is adjustable',()=>{
 const p=[[140,85,8,35]]
 assert.equal(check(p,50).regions.length,0)
 assert.equal(check(p,85).regions.length,1)
})
test('isolated noise is scored but has no inspection row',()=>{
 const r=check([[65,93,1,255]])
 assert.ok(r.match<100)
 assert.equal(r.regions.length,0)
})
test('nearby tiles merge and separate objects stay distinct',()=>{
 const r=check([[50,60,5,200],[60,65,5,200],[240,130,5,250]])
 assert.deepEqual(r.regions.map(x=>x.count),[50,25])
})
test('a complete change has zero match',()=>{
 const data=frame()
 data.fill(255)
 const r=compare(frame(),data,w,h)
 assert.equal(r.match,0)
 assert.equal(r.regions.length,1)
})
