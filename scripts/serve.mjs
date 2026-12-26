import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const dir=fileURLToPath(new URL('../dist/',import.meta.url))
export function preview(port=0,base='/') {
  if(!/^\/(?:[a-z0-9_-]+\/)?$/i.test(base))throw Error('Invalid project base')
  // Deliberately no access logging, uploads, directory listing or external bind.
  return new Promise((res,rej)=>{
    const server=http.createServer(async(req,resp)=>{
      const pathname=req.url.split('?')[0]
      const path=pathname.startsWith(base)?pathname.slice(base.length-1):''
      if(!['GET','HEAD'].includes(req.method)||!['/','/index.html','/university.html'].includes(path)){resp.writeHead(404);resp.end();return}
      try {
        const buf=await readFile(resolve(dir,path.slice(1)||'index.html'))
        resp.writeHead(200,{'Content-Type':'text/html;charset=UTF-8','Content-Length':buf.length,'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'})
        resp.end(req.method==='HEAD'?undefined:buf)
      }catch{resp.writeHead(404);resp.end()}
    })
    server.once('error',rej)
    server.listen(port,'127.0.0.1',()=>res({url:'http://127.0.0.1:'+server.address().port+base,close:()=>new Promise(done=>server.close(done))}))
  })
}
if(resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log((await preview(Number(process.env.PORT||4367))).url)
