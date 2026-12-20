import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
const types={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',txt:'text/plain',geojson:'application/geo+json'}
const port=Number(process.argv[2]||4174)
createServer((req,res)=>{
 const path=req.url.split('?')[0]||'/'
 const name=path==='/'?'/index.html':path
 const type=types[name.split('.').at(-1)]
 if(type && /^\/(?:data\/|vendor\/)?[\w-]+\.\w+$/.test(name)){
   try {
     const file=readFileSync(new URL('../web'+name,import.meta.url))
     res.setHeader('Content-Type',type+(type.startsWith('text/')?'; charset=utf-8':''))
     res.end(file)
     return
   }catch{}
 }
 res.writeHead(404);res.end()
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
