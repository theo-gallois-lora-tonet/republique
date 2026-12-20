import {readFileSync as read, writeFileSync, mkdirSync, copyFileSync, existsSync} from 'node:fs'

// URL publique de base (modifiable ici ou via la variable d'environnement SITE_URL lors du passage sur domaine personnalisé)
export const SITE_URL=(process.env.SITE_URL||'https://republique-kappa.vercel.app').replace(/\/+$/,'')

const modules=['legacy-v1','data','content','economy','opinion','coalition','parliament','territories','press','events','stories','content-v5','bots','portraits','figures','info-sheets','scandals','governance','refonte','game','share']
const js=name=>read('src/'+name+'.js','utf8')
export const engine=modules.map(js).join('\n')

export function build(){
 let style=read('src/style.css','utf8').replace(/ASSET\(([\w.-]+)\)/g,(_,name)=>'url(data:'+(name.endsWith('webp')?'image/webp':'font/woff')+';base64,'+read('assets/'+name).toString('base64')+')')
 const licenses=['dm-sans','lora'].map(font=>read('assets/'+font+'-OFL.txt','utf8')).join('\n')
 style+='\n/* '+licenses+' */'
 const code=engine+'\n'+['audio','hemicycle','atlas','press-studio','drama','chronicle','interface','strategy','screens','browser'].map(js).join('\n')
 new Function(code)

 const title='République · Jeu de stratégie politique dans la République d’Astrée'
 const desc='Dirigez un parti ou fondez votre mouvement en Astrée : négociez des coalitions, votez 110 lois, gérez 6 territoires vivants, affrontez la presse et gagnez les élections.'
 const ogImg=SITE_URL+'/og-image.png'

 const headMeta=[
  '<meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
  '<meta name="theme-color" content="#10283f">',
  `<title>${title}</title>`,
  `<meta name="description" content="${desc}">`,
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
  '<meta name="apple-mobile-web-app-title" content="République">',
  '<meta property="og:type" content="website">',
  '<meta property="og:locale" content="fr_FR">',
  `<meta property="og:site_name" content="République · Astrée">`,
  `<meta property="og:title" content="${title}">`,
  `<meta property="og:description" content="${desc}">`,
  `<meta property="og:url" content="${SITE_URL}/">`,
  `<meta property="og:image" content="${ogImg}">`,
  '<meta property="og:image:width" content="1200">',
  '<meta property="og:image:height" content="630">',
  '<meta name="twitter:card" content="summary_large_image">',
  `<meta name="twitter:title" content="${title}">`,
  `<meta name="twitter:description" content="${desc}">`,
  `<meta name="twitter:image" content="${ogImg}">`,
  '<link rel="icon" type="image/svg+xml" href="./favicon.svg">',
  '<link rel="icon" type="image/png" sizes="64x64" href="./favicon.png">',
  '<link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">',
  '<link rel="manifest" href="./manifest.webmanifest">'
 ].join('')

 const out=`<!DOCTYPE html><html lang="fr"><head>${headMeta}<style>${style}</style></head><body><main id="root"></main><dialog id="modal"></dialog><div id="deltaLayer" class="deltaLayer" aria-hidden="true"></div><div id="toast" role="status" aria-live="polite"></div><div id="helpBackdrop" class="helpbackdrop" hidden></div><div id="helpPop" class="helppop" hidden role="dialog" aria-modal="true"></div><script>\n"use strict";window.__REPUBLIQUE_URL__=${JSON.stringify(SITE_URL)};(()=>{\n${code}\n})()\n</script></body></html>`

 mkdirSync('dist',{recursive:true})
 writeFileSync('dist/index.html',out)

 // Copier les assets web statiques (favicon, apple-touch-icon, icônes PWA, og-image)
 for(const file of ['favicon.svg','favicon.png','apple-touch-icon.png','icon-192.png','icon-512.png','og-image.png']){
  if(existsSync('assets/'+file))copyFileSync('assets/'+file,'dist/'+file)
 }

 // Générer un manifest.webmanifest PWA léger et propre
 const manifest={
  name:'République · Stratégie politique',
  short_name:'République',
  description:desc,
  lang:'fr',
  start_url:'./',
  scope:'./',
  display:'standalone',
  background_color:'#f4eee2',
  theme_color:'#13263a',
  orientation:'any',
  icons:[
   {src:'./icon-192.png',sizes:'192x192',type:'image/png',purpose:'any maskable'},
   {src:'./icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'},
   {src:'./favicon.svg',sizes:'any',type:'image/svg+xml'}
  ]
 }
 writeFileSync('dist/manifest.webmanifest',JSON.stringify(manifest,null,2))
}
if(process.argv[1]?.endsWith('build.mjs'))build()
