'use strict'
const feed=$('#feed')
let requestId=0
function closeCamera(){
 requestId++
 feed.srcObject?.getTracks().forEach(t=>t.stop())
 feed.srcObject=null
 $('#capture').disabled=true
}
$('#camera').onclose=closeCamera
window.addEventListener('pagehide',closeCamera)
async function openCamera(i){
 selected=i
 const id=++requestId
 $('#choose').close()
 $('#camLetter').textContent=letter(i)
 const ghost=$('#ghost')
 ghost.width=1280;ghost.height=720
 if(takes[1-i])ghost.getContext('2d').drawImage(frames[1-i],0,0)
 $('#camera').showModal()
 try{
   const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false})
   if(id!==requestId){stream.getTracks().forEach(t=>t.stop());return}
   feed.srcObject=stream
   await feed.play()
   if(id===requestId)$('#capture').disabled=false
 }catch{
   if(id!==requestId)return
   $('#camera').close()
   message('Camera unavailable. Check access or choose a local file instead.')
 }
}
$('#capture').onclick=()=>{
 if(!feed.videoWidth)return
 const shot=canvas()
 fit(shot,feed)
 $('#camera').close()
 load(selected,shot)
}
$('#export').onclick=()=>{
 if($('.track[aria-busy]')||takes.some(t=>t.source.seeking))return message('Wait for the frames to finish loading.')
 stop()
 const report=canvas(1680,1150),p=report.getContext('2d')
 function label(text,x,y,size,color='#fff',limit=1560){
   p.fillStyle=color;p.font='600 '+size+'px "Segoe UI",sans-serif'
   p.fillText(text,x,y,limit)
 }
 p.fillStyle='#15161a';p.fillRect(0,0,1680,1150)
 label('MATCHCUT   /   CONTINUITY REPORT',52,69,32,'#ff7548')
 label($('#score').textContent+' frame match',1180,69,34,'#69dbb4')
 takes.forEach((t,i)=>{
   const x=52+i*804
   label(letter(i)+'    '+t.name,x,136,26,i?'#76c1ff':'#ff7548',570)
   label(t.video?clock(t.source.currentTime):'Still image',x+620,136,24)
   p.drawImage(frames[i],x,157,772,434)
 })
 label('Difference map',52,651,28)
 p.drawImage(frames[0],52,673,772,434)
 p.fillStyle='#060810b5';p.fillRect(52,673,772,434)
 p.drawImage(mask,52,673,772,434)
 label(result.regions.length+' changed areas',859,651,28)
 label('Sensitivity '+$('#sensitivity').value+'%   ·   320 × 180 pixel comparison',859,708,24,'#b7bbc4')
 result.regions.slice(0,7).forEach((r,i)=>{
   label((i+1)+'.   '+r.name,859,765+46*i,24)
   label(area(r)+' of frame',1360,765+46*i,24,'#b7bbc4')
 })
 if(result.regions.length>7)label('Plus '+(result.regions.length-7)+' smaller areas',859,1096,22,'#b7bbc4')
 report.toBlob(blob=>{
   if(!blob)return message('Export failed. Try a smaller clip.')
   const a=document.createElement('a')
   a.href=URL.createObjectURL(blob)
   a.download='Matchcut-'+Date.now()+'.png'
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   message('PNG report ready. Check your downloads.')
 })
}
