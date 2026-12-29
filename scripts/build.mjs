import {build} from 'esbuild'
import fs from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
process.chdir(root)
await fs.mkdir('dist',{recursive:true})
const license=await fs.readFile('node_modules/three/LICENSE','utf8')
// esbuild can retain the caller’s initial directory at import time. Always
// resolve entries and dependencies from the selected project snapshot.
const opt={absWorkingDir:root,minify:true,legalComments:'eof',write:false,bundle:true,platform:'browser',target:'es2020',charset:'utf8'}
async function bundle(entry){
  const result=await build({...opt,entryPoints:[entry]})
  return result.outputFiles[0].text
}
const {version}=JSON.parse(await fs.readFile('package.json','utf8'))
const template=(await fs.readFile('src/index.html','utf8')).replace('BUILD_VERSION',version)
const [css,js]=await Promise.all([bundle('src/app.css'),bundle('src/main.js')])
const html=template.replace('<!--STYLE-->',()=>'<style>'+css+'</style>')
  .replace('<!--CODE-->',()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
  .replace('<!--LICENSE-->',()=> '<!--\n'+license+'\n-->')
for(const f of ['dist/index.html','高中岛.html'])await fs.writeFile(f,html)
console.log('Built offline game, '+(Buffer.byteLength(html)/1024).toFixed(1)+' KiB')
