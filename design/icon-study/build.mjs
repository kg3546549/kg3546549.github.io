import { readFileSync,writeFileSync,mkdirSync } from 'node:fs'
import { dirname,resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { draw,list } from './figures.mjs'
const inkStyle=readFileSync(new URL('../../src/apply/projectArt.css',import.meta.url),'utf8')
const here=dirname(fileURLToPath(import.meta.url))
const out=resolve(process.argv[2]||resolve(here,'output'))
const compiled=await build({entryPoints:[resolve(here,'interaction.mjs')],bundle:true,write:false,minify:true,charset:'utf8',target:'es2022',format:'iife'})
const markup=readFileSync(resolve(here,'preview.html'),'utf8').replace('/* DRAWING_STYLES */',()=>inkStyle).replace('/* STUDIO_SCRIPT */',()=>compiled.outputFiles[0].text)
mkdirSync(resolve(out,'outputs','project-icons-v2'),{recursive:true})
writeFileSync(resolve(out,'project-icons-v2.html'),markup)
for(const [i,item] of list.entries()){
  const svg=draw(i).replace('viewBox=','width="160" height="128" viewBox=').replace('><', '><style>'+inkStyle.replace('width:100%;height:auto;','')+'</style><')
  writeFileSync(resolve(out,'outputs','project-icons-v2',String(i+1).padStart(2,'0')+'-'+item[0]+'.svg'),svg)
}
console.log('Preview',Buffer.byteLength(markup),'bytes,',list.length,'original drawings')
