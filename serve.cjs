const http=require('http'),fs=require('fs')
process.chdir(require('node:path').join(__dirname,'dist'))
const server=http.createServer((req,res)=>{
 const file=req.url==='/'?'index.html':req.url.slice(1)
 if(!/^[\w.-]+\.(html|js|css|svg|mp4|zip|jpg|txt)$/.test(file)||!fs.existsSync(file))return res.writeHead(404).end()
 const bytes=fs.readFileSync(file)
 const range=req.headers.range?.match(/bytes=(\d+)-(\d*)/)
 const start=range?Number(range[1]):0,end=range?.[2]?Number(range[2])+1:bytes.length
 const types={html:'text/html',css:'text/css',js:'application/javascript',mp4:'video/mp4',svg:'image/svg+xml',zip:'application/zip',jpg:'image/jpeg',txt:'text/plain; charset=utf-8'}
 if(range)res.setHeader('Content-Range','bytes '+start+'-'+(end-1)+'/'+bytes.length)
 res.writeHead(range?206:200,{'Content-Type':types[file.split('.').pop()],'Accept-Ranges':'bytes','Content-Length':end-start})
 res.end(bytes.subarray(start,end))
}).listen(8452,'127.0.0.1',()=>http.get('http://127.0.0.1:8452/',r=>console.log('http://127.0.0.1:8452/',r.statusCode,process.pid)))

