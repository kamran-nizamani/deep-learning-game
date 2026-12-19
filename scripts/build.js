import {stripTypeScriptTypes} from 'node:module'
import {writeFile,copyFile,mkdir,readdir,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
await mkdir('dist/src',{recursive:true})
await mkdir('dist/engine',{recursive:true})
const modules=['three.core.min.js','three.module.min.js','LICENSE']
// Check the three distributed files against the reviewed upstream r180 build.
const expected={
 'engine/three.module.min.js':'e2b5ee6bccd38fd6d8a2428546b83c5f2426d84b152ef82be8055556e3b40eb6',
 'engine/three.core.min.js':'61ba0df005b05991361d040d8ff670e1aadfd0ce7aeebd1fdb0725957a8957de',
 'engine/LICENSE':'bfe119ea4fd413f5f7ca3fcd63adb0c4a073ed39daa2fe7d3e6b769e21272601'
}
let raw=0,gzip=0
const files=['index.html','tidewright.html','practice.html','reef.html','forge.html','relay.html',...modules.map(n=>'engine/'+n),...(await readdir('src')).filter(f=>/^[\w-]+\.(js|css)$/.test(f)).map(f=>'src/'+f)]
for (const f of files) {
 const source=f.startsWith('engine/')?'node_modules/three/'+(f==='engine/LICENSE'?'LICENSE':'build/'+f.slice(7)):f
 const data=await readFile(source)
 if(expected[f]&&createHash('sha256').update(data).digest('hex')!==expected[f])throw Error('Unexpected Three.js file '+f)
 raw+=data.length;gzip+=gzipSync(data).length
 await copyFile(source,'dist/'+f)
}
await mkdir('dist/foundry',{recursive:true})
for(const file of await readdir('foundry')){
 if(!/^[\w-]+\.ts$/.test(file))continue
 const source=await readFile('foundry/'+file,'utf8')
 const data=stripTypeScriptTypes(source).replaceAll(/(from ['"]\.\/[\w-]+)\.ts(['"])/g,'$1.js$2')
 await writeFile('dist/foundry/'+file.replace('.ts','.js'),data)
 files.push(file);raw+=Buffer.byteLength(data);gzip+=gzipSync(data).length
}
if(gzip>2000000)throw Error('Initial asset budget exceeded')
console.log({files:files.length,bytes:raw,gzip})
