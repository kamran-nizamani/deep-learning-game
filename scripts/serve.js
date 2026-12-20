import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
const server=createServer(async(req,res)=>{
  const p=req.url.split('?')[0]
  if(p==='/'){
    res.writeHead(307,{Location:'/tidewright.html'+req.url.slice(1),'Cache-Control':'no-store'})
    return res.end()
  }
  const file=p
  try{
    if(!/^\/(index\.html|tidewright\.html|practice\.html|foundry\/[\w-]+\.js|reef\.html|forge\.html|relay\.html|engine\/(LICENSE|three\.(core|module)\.min\.js)|src\/[\w-]+\.(js|css|svg))$/.test(file))throw Error()
    const source=!process.argv[2]&&file.startsWith('/engine/')?
      'node_modules/three/'+(file==='/engine/LICENSE'?'LICENSE':'build/'+file.slice(8)):
      (process.argv[2]||'.')+file
    const bytes=await readFile(source)
    res.writeHead(200,{'Content-Type':({'':'text/plain','.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'})[extname(file)]+'; charset=utf-8','Cache-Control':'no-store'})
    res.end(bytes)
  } catch {res.writeHead(404);res.end()}
})
const port=Number(process.env.PORT||4173)
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
