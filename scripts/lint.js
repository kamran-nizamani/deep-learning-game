import {readdirSync,readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
for (const dir of ['src','tests','scripts']) {
 for (const file of readdirSync(dir)){
   const path=dir+'/'+file
   if(!/\.c?js$/.test(path))continue
   const src=readFileSync(path,'utf8')
   if(/[\t ]+$/m.test(src)||/\beval\s*\(|\bnew Function\(/.test(src))throw Error('Check formatting or dynamic code in '+path)
   execFileSync(process.execPath,['--check',path])
 }
}
