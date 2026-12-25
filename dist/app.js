'use strict'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const icons={
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3M12 17v.2',
 upload:'M12 16V3m-5 5 5-5 5 5M4 14v5q0 2 2 2h12q2 0 2-2v-5',
 download:'M12 3v13m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 split:'M3 5h6v14H3zM15 5h6v14h-6zM12 2v20',
 overlay:'M14.5 12a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM22.5 12a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z',
 difference:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 3v18m0-6 8-8m-8 3 5-5m-5 15 9-9',
 swap:'M3 7h17l-4-4M21 17H4l4 4',
 grid:'M3 3h18v18H3zM9 3v18m6 0V3M3 9h18m0 6H3',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 shrink:'M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6',
 handle:'M8 8l-4 4 4 4m8-8 4 4-4 4',
 reset:'M3 5v6h6M3 11a9 9 0 1 1 2 7',
 scan:'M3 9V5q0-2 2-2h4m6 0h4q2 0 2 2v4m0 6v4q0 2-2 2h-4m-6 0H5q-2 0-2-2v-4M2 12h20',
 target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 1v6m0 10v6M1 12h6m10 0h6',
 shield:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 12l3 3 5-6',
 code:'M7 7l-5 5 5 5m10 0 5-5-5-5M14 4l-4 16',
 close:'M5 5l14 14M5 19 19 5',
 camera:'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 play:'M8 5v14l11-7Z',pause:'M8 5v14M16 5v14',
 zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6M7 10h6m-3-3v6'
}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
all('[data-i]').forEach(e=>e.outerHTML=icon(e.dataset.i))
function canvas(w=1280,h=720){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c
}
const W=320,H=180
const tiny=canvas(W,H).getContext('2d',{willReadFrequently:true})
const mask=canvas(W,H), ctx=$('#preview').getContext('2d')
const frames=[canvas(),canvas()], takes=[null,null], serial=[0,0]
const letter=i=>'AB'[i]
const clock=t=>[Math.floor(t/60),Math.floor(t)%60,Math.floor((t%1)*100)].map(n=>String(n).padStart(2,'0')).join(':')
let mode='split', result, selected, currentRegion, notification, animation
function message(s){
 $('#toast').textContent=s
 $('#toast').hidden=false
 clearTimeout(notification)
 notification=setTimeout(()=>$('#toast').hidden=true,5200)
}
function fit(c,source){
 const w=source.videoWidth||source.width,h=source.videoHeight||source.height
 const scale=Math.min(c.width/w,c.height/h), p=c.getContext('2d')
 p.fillStyle='#07080a'
 p.fillRect(0,0,c.width,c.height)
 p.drawImage(source,(c.width-w*scale)/2,(c.height-h*scale)/2,w*scale,h*scale)
}
function pixels(c){
 tiny.drawImage(c,0,0,W,H)
 return tiny.getImageData(0,0,W,H).data
}
function draw(){
 ctx.drawImage(frames[0],0,0)
 ctx.save()
 if(mode==='split'){
   const x=1280*$('#wipe').value/100
   ctx.beginPath();ctx.rect(x,0,1280,720);ctx.clip()
   ctx.drawImage(frames[1],0,0)
 }else if(mode==='overlay'){
   ctx.globalAlpha=$('#blend').value/100
   ctx.drawImage(frames[1],0,0)
 }else{
   ctx.fillStyle='rgba(3,5,12,.64)'
   ctx.fillRect(0,0,1280,720)
   ctx.drawImage(mask,0,0,1280,720)
 }
 ctx.restore()
}
function analyze(){
 if(!takes.every(Boolean))return
 result=compare(...frames.map(pixels),W,H,+$('#sensitivity').value)
 const p=mask.getContext('2d'),data=p.createImageData(W,H)
 result.mask.forEach((v,i)=>{if(v)data.data.set([255,95,45,255],i*4)})
 p.putImageData(data,0,0)
 $('#score').textContent=(result.match<100&&result.match>99.95?'>99.9':result.match.toFixed(1))+'%'
 $('.meter').style.setProperty('--n',result.match+'%')
 $('#count').textContent=result.regions.length
 const list=$('#list')
 list.replaceChildren()
 if(!result.regions.length) list.innerHTML='<p>No distinct changes found. Try increasing sensitivity to see finer details.</p>'
 result.regions.forEach((r,i)=>{
   const row=document.createElement('button')
   row.className='region'
   row.innerHTML=`<canvas width="216" height="144"></canvas><span>${r.name}<small>${area(r)} of frame</small></span>${icon('zoom')}`
   crop(row.querySelector('canvas'),frames[0],r)
   row.onclick=()=>{stop();showRegion(i);$('#detail').showModal()}
   list.append(row)
 })
 $('#tip').hidden=!result.regions.length
 draw()
}
function area(r){
 const percent=r.count/(W*H)*100
 return (percent<.01?'<0.01':percent.toFixed(2))+'%'
}
function crop(c,source,r){
 const w=Math.min(1280,Math.max(260,r.width*1900,r.height*1650))
 const h=Math.min(720,w*c.height/c.width)
 const x=Math.max(0,Math.min(1280-w,r.x*1280-w/2)),y=Math.max(0,Math.min(720-h,r.y*720-h/2))
 const p=c.getContext('2d')
 p.fillStyle='#07080a';p.fillRect(0,0,c.width,c.height)
 p.drawImage(source,x,y,w,h,0,(c.height-c.width*h/w)/2,c.width,c.width*h/w)
}
function showRegion(i){
 const total=result.regions.length
 currentRegion=(i+total)%total
 const r=result.regions[currentRegion]
 $('#location').textContent=r.name
 $('#detailInfo').textContent=area(r)+' of the frame changed in this area.'
 $('#position').textContent=(currentRegion+1)+' / '+total
 $('#prev').disabled=$('#next').disabled=total<2
 all('.crops canvas').forEach((c,j)=>{c.width=720;c.height=480;crop(c,frames[j],r)})
}
$('#prev').onclick=()=>showRegion(currentRegion-1)
$('#next').onclick=()=>showRegion(currentRegion+1)
function switchMode(m){
 mode=m
 all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode))
 $('#divider').hidden=$('#wipe').hidden=mode!=='split'
 $('#labels').hidden=mode==='difference'
 $('#opacity').hidden=mode!=='overlay'
 draw()
}
all('[data-mode]').forEach(b=>b.onclick=()=>switchMode(b.dataset.mode))
$('#wipe').oninput=e=>{$('#divider').style.left=e.target.value+'%';draw()}
function slider(s,fn){
 const el=$(s)
 const update=()=>{el.style.setProperty('--fill',el.value+'%');fn(el.value)}
 el.oninput=update
 update()
}
slider('#blend',v=>{$('#opacityVal').value=v+'%';draw()})
slider('#sensitivity',v=>{$('#value').value=v+'%';analyze()})
slider('#ghostAmount',v=>$('#ghost').style.opacity=v/100)
$('#gridBtn').onclick=()=>{
 const grid=$('#grid')
 grid.hidden=!grid.hidden
 $('#gridBtn').setAttribute('aria-pressed',!grid.hidden)
}
$('#expand').onclick=()=>{
 const big=$('#viewer').classList.toggle('big')
 $('#expand').innerHTML=icon(big?'shrink':'expand')
 $('#expand').title=big?'Exit expanded view':'Expand viewer'
 $('#expand').setAttribute('aria-label',$('#expand').title)
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('.big')&&!$('dialog[open]')) $('#expand').click()
})
all('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('#help').onclick=()=>{stop();$('#guide').showModal()}

// One HTMLVideoElement per clip. Thumbnail seeks use a separate decoder
// so they never change the frame selected in the viewer.
function waitFor(el,event){
 return new Promise((ok,fail)=>{
   const timeout=setTimeout(error,18000)
   function done(){clearTimeout(timeout);el.removeEventListener(event,ready);el.removeEventListener('error',error)}
   function error(){done();fail(new Error('Media unavailable'))}
   function ready(){done();ok()}
   el.addEventListener(event,ready)
   el.addEventListener('error',error)
 })
}
async function video(url){
 const v=document.createElement('video')
 v.muted=true;v.playsInline=true;v.preload='auto'
 const ready=waitFor(v,'loadeddata')
 v.src=url
 await ready
 if(!Number.isFinite(v.duration)||!v.duration||!v.videoWidth)throw Error('Invalid clip')
 return v
}
async function seek(v,t){
 const ready=waitFor(v,'seeked')
 v.currentTime=t
 await ready
}
async function thumbnails(take){
 let v
 try{
   v=await video(take.url)
   const p=take.strip.getContext('2d')
   for(let k=0;k<10;k++){
     if(!takes.includes(take))break
     await seek(v,v.duration*(k+.5)/10)
     p.drawImage(v,k*160,0,160,90)
   }
 }catch{/* The fallback strip is already populated. */}
 finally{if(v){v.removeAttribute('src');v.load()}}
}
function release(t){
 if(!t)return
 if(t.video){t.source.pause();t.source.removeAttribute('src');t.source.load()}
 if(t.url?.startsWith('blob:')) URL.revokeObjectURL(t.url)
}
async function load(i,input){
 const version=++serial[i]
 stop()
 const sample=typeof input==='string'
 const still=input instanceof HTMLCanvasElement
 const url=still?null:sample?input:URL.createObjectURL(input)
 const t={url,name:still?'Camera still':sample?'Alpine_'+letter(i)+'.mp4':input.name,strip:canvas(1600,90),video:!still&&(sample||!input.type.startsWith('image/'))}
 const track=all('.track')[i]
 track.setAttribute('aria-busy','true')
 track.querySelector('.meta span').textContent='Loading…'
 try{
   if(still)t.source=input
   else if(t.video){
     // Some static hosts ignore Range and a seek silently stays at zero.
     // Only the two short bundled clips need fetching. User files are already blobs.
     if(sample){
       const response=await fetch(url)
       if(!response.ok)throw Error('Sample unavailable')
       t.url=URL.createObjectURL(await response.blob())
     }
     t.source=await video(t.url)
     if(i===0)await seek(t.source,Math.max(0,t.source.duration-.01))
   }else{
     t.source=new Image()
     t.source.src=url
     await t.source.decode()
   }
   if(version!==serial[i]){release(t);return}
   const temp=canvas()
   fit(temp,t.source)
   pixels(temp)
   for(let k=0;k<10;k++)t.strip.getContext('2d').drawImage(temp,k*160,0,160,90)
   release(takes[i]);takes[i]=t
   if(t.video){
     t.source.onseeked=()=>{const idx=takes.indexOf(t);if(idx!==-1)refresh(idx)}
     t.source.onended=()=>stop()
     thumbnails(t)
   }
   attach(i)
   if(takes.every(Boolean)){
     $('#loading').hidden=true
     $('#export').disabled=false
     $('#swap').disabled=false
     analyze()
   }
 }catch{
   if(takes[i]!==t)release(t)
   if(version===serial[i]){
     track.querySelector('.meta span').textContent=takes[i]?.name||'Choose media'
     message('Could not open that file. Try an H.264 MP4, JPEG or PNG.')
     if(!takes.every(Boolean))$('#loading').textContent='Import two supported frames to start.'
   }
 }finally{if(version===serial[i])track.removeAttribute('aria-busy')}
}
function refresh(i,check=true){
 const t=takes[i],track=all('.track')[i]
 if(!t)return
 fit(frames[i],t.source)
 if(t.video){
   const v=t.source
   track.querySelector('time').textContent=clock(v.currentTime)
   if(!v.seeking)track.querySelector('input').value=v.currentTime
   track.querySelector('.pin').style.left='calc('+100*v.currentTime/v.duration+'% - 1px)'
 }
 if(check) analyze()
}
function attach(i){
 const t=takes[i],track=all('.track')[i]
 const name=track.querySelector('.meta span'), scrub=track.querySelector('input')
 name.textContent=name.title=t.name
 // A swap moves each canvas out of its old row. Either row can be empty.
 track.querySelector('canvas')?.remove()
 track.querySelector('.strip').prepend(t.strip)
 track.querySelector('.play').disabled=!t.video
 track.querySelector('.pin').hidden=scrub.hidden=!t.video
 if(t.video)scrub.max=t.source.duration
 else track.querySelector('time').textContent='Still image'
 refresh(i,false)
}
function stop(){
 cancelAnimationFrame(animation)
 takes.forEach((t,i)=>{
   if(t?.video&&!t.source.paused)t.source.pause()
   const b=all('.play')[i]
   if(b){b.innerHTML=icon('play');b.setAttribute('aria-label','Play take '+letter(i))}
   if(t?.video&&!t.source.seeking)refresh(i,false)
 })
 analyze()
}
async function play(i){
 const v=takes[i].source, playing=!v.paused
 stop()
 if(playing)return
 if(v.currentTime>=v.duration-.04)v.currentTime=0
 try{await v.play()}catch{message('Playback paused. Drag the strip to select a frame.');return}
 const b=all('.play')[i]
 b.innerHTML=icon('pause')
 b.setAttribute('aria-label','Pause take '+letter(i))
 let last=0
 function tick(time){
   if(v.paused)return
   if(time-last>48){
     refresh(i);last=time
   }
   animation=requestAnimationFrame(tick)
 }
 animation=requestAnimationFrame(tick)
}
function pick(i){
 selected=i
 $('#file').value=''
 $('#file').click()
}
for(let i=0;i<2;i++){
 const x=letter(i)
 $('#tracks').insertAdjacentHTML('beforeend',`<div class="track">
 <b>${x}</b><button class="plain play" disabled aria-label="Play take ${x}">${icon('play')}</button>
 <div class="meta"><span>Loading…</span><time>00:00:00</time></div>
 <div class="strip"><canvas></canvas><div class="pin" hidden></div><input hidden type="range" min="0" step="0.04" aria-label="Seek take ${x}"></div>
 <button class="plain replace" aria-label="Replace take ${x}" title="Replace take ${x}">${icon('upload')}</button></div>`)
 const row=all('.track')[i]
 row.querySelector('.play').onclick=()=>play(i)
 row.querySelector('.replace').onclick=()=>pick(i)
 row.querySelector('input').oninput=e=>{
   const v=takes[i].source,t=+e.target.value
   if(takes.some(m=>m?.video&&!m.source.paused))stop()
   v.currentTime=t
   row.querySelector('.pin').style.left=100*t/v.duration+'%'
   row.querySelector('time').textContent=clock(t)
 }
 row.ondragover=e=>e.preventDefault()
 row.ondrop=e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)load(i,f)}
 $('#pickers').insertAdjacentHTML('beforeend',`<div class="pick"><b>${x}</b><div>${i?'Current':'Reference'}<small></small></div><button>${icon('upload')}File</button><button>${icon('camera')}Camera</button></div>`)
 const buttons=all('.pick')[i].querySelectorAll('button')
 buttons[0].onclick=()=>pick(i)
 buttons[1].onclick=()=>openCamera(i)
}
$('#file').onchange=e=>{
 const f=e.target.files[0]
 if(f){$('#choose').close();load(selected,f)}
}
$('#import').onclick=()=>{
 stop()
 all('.pick small').forEach((e,i)=>e.textContent=takes[i]?.name||'No media')
 $('#choose').showModal()
}
$('#swap').disabled=true
$('#swap').onclick=()=>{
 if($('.track[aria-busy]'))return message('Please wait for the new take.')
 stop();takes.reverse();attach(0);attach(1);analyze()
}
function reset(){
 $('#wipe').value=50
 $('#divider').style.left='50%'
 for(const key of ['blend','sensitivity']){
   const s=$('#'+key)
   s.value=50;s.dispatchEvent(new Event('input'))
 }
 if(!$('#grid').hidden)$('#gridBtn').click()
 switchMode('split')
 load(0,'take-a.mp4');load(1,'take-b.mp4')
}
$('#reset').onclick=reset
reset()
