import {readFileSync as read, writeFileSync, mkdirSync} from 'node:fs'
const modules=['legacy-v1','data','content','economy','opinion','coalition','parliament','territories','press','events','stories','bots','game']
const js=name=>read('src/'+name+'.js','utf8')
export const engine=modules.map(js).join('\n')
export function build(){
 let style=read('src/style.css','utf8').replace(/ASSET\(([\w.-]+)\)/g,(_,name)=>'url(data:'+(name.endsWith('webp')?'image/webp':'font/woff')+';base64,'+read('assets/'+name).toString('base64')+')')
 const licenses=['dm-sans','lora'].map(font=>read('assets/'+font+'-OFL.txt','utf8')).join('\n')
 style+='\n/* '+licenses+' */'
 const code=engine+'\n'+['interface','strategy','screens','browser'].map(js).join('\n')
 new Function(code)
 const out='<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#12283f"><title>République · Astrée</title><link rel="icon" href="data:,"><style>'+style+'</style></head><body><main id="root"></main><dialog id="modal"></dialog><div id="toast" role="status" aria-live="polite"></div><div id="helpPop" class="helppop" hidden role="dialog" aria-modal="false"></div><script>\n"use strict";(()=>{\n'+code+'\n})()\n</script></body></html>'
 mkdirSync('dist',{recursive:true})
 writeFileSync('dist/index.html',out)
}
if(process.argv[1]?.endsWith('build.mjs'))build()
