import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
const server=createServer(async(req,res)=>{
  const p=req.url.split('?')[0]
  const file=p==='/'?'/index.html':p
  try{
    if(!/^\/(index\.html|reef\.html|forge\.html|src\/[\w-]+\.(js|css|svg))$/.test(file))throw Error()
    const bytes=await readFile((process.argv[2]||'.')+file)
    res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'})[extname(file)]+'; charset=utf-8','Cache-Control':'no-store'})
    res.end(bytes)
  } catch {res.writeHead(404);res.end()}
})
const port=Number(process.env.PORT||4173)
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
