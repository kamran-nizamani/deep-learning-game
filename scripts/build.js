import {copyFile,mkdir,readdir,readFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
await mkdir('dist/src',{recursive:true})
let raw=0,gzip=0
const files=['index.html','reef.html','forge.html',...(await readdir('src')).filter(f=>/^[\w-]+\.(js|css)$/.test(f)).map(f=>'src/'+f)]
for (const f of files) {
 const data=await readFile(f)
 raw+=data.length;gzip+=gzipSync(data).length
 await copyFile(f,'dist/'+f)
}
if(gzip>2000000)throw Error('Initial asset budget exceeded')
console.log({files:files.length,bytes:raw,gzip})
