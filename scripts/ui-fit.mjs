// Vérifie qu'aucun texte ne dépasse de son bouton, de sa case ou de l'écran, sur toutes les largeurs d'iPhone et sur iPad.
// Usage : node scripts/ui-fit.mjs [dossier=www]  →  échoue et liste chaque débordement. CHROME_PATH : navigateur à utiliser.
import {createServer} from 'node:http';
import {readFileSync,existsSync,mkdirSync,statSync} from 'node:fs';
import {extname,join} from 'node:path';
import {once} from 'node:events';
import {createRequire} from 'node:module';
const {chromium,webkit}=createRequire(process.env.PW_FROM||import.meta.url)('playwright');
const root=process.argv[2]||'www',exe=process.env.CHROME_PATH;
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.woff2':'font/woff2'};
const server=createServer((q,r)=>{let p=new URL(q.url,'http://x').pathname;if(p==='/')p='/index.html';const f=join(root,p);
  if(!existsSync(f)||!statSync(f).isFile()){r.writeHead(404);return r.end();}r.setHeader('content-type',types[extname(f)]||'application/octet-stream');r.end(readFileSync(f));});
server.listen(0,'127.0.0.1');await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port+'/';
mkdirSync('shots',{recursive:true});
// Mesure le texte réel (Range) et le compare à l'intérieur de la case, avec au moins 4 px de marge de chaque côté.
const audit=()=>{
  const bad=[],W=document.documentElement.clientWidth;
  const boxes='button,select,.tag,.who,.g,.tier,.nb,.codes,.lvl div,.prof div,.tabs a,.card,.sl li,.ml li,.toast,.dlg>div,.rg,.score,.fanfare>div';
  if(document.documentElement.scrollWidth>W+1)bad.push('la page défile sur le côté');
  const shown=e=>e.checkVisibility?e.checkVisibility():e.offsetParent!==null;
  for(const el of document.querySelectorAll(boxes)){
    if(!shown(el))continue;
    const b=el.getBoundingClientRect();if(!b.width||!b.height)continue;
    const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n,l=1e9,r=-1e9,t=1e9,d=-1e9;
    while(n=w.nextNode()){if(!n.data.trim()||!shown(n.parentElement))continue;const g=document.createRange();g.selectNodeContents(n);
      for(const c of g.getClientRects()){if(!c.width)continue;l=Math.min(l,c.left);r=Math.max(r,c.right);t=Math.min(t,c.top);d=Math.max(d,c.bottom);}}
    if(r<l)continue;
    const m=el.matches('.btn,.opts button,.seg button,.chipsw,.stp button')?4:0;
    const name=(el.id?'#'+el.id:el.tagName.toLowerCase()+'.'+el.className)+' « '+el.textContent.trim().replace(/\s+/g,' ').slice(0,40)+' »';
    if(l<b.left+m-.5||r>b.right-m+.5)bad.push('texte trop large : '+name+' (texte '+Math.round(r-l)+', case '+Math.round(b.width)+')');
    if(m&&(t<b.top-1||d>b.bottom+1))bad.push('texte trop haut : '+name);
    if(!el.closest('.seg')&&(b.left<-.5||b.right>W+.5))bad.push('hors de l\'écran : '+name);
  }
  // Boutons voisins qui se chevauchent
  for(const row of document.querySelectorAll('.row,.set,.cb,.opts,.mtools,.stp,.predbar')){
    const k=[...row.children].filter(shown).map(e=>[e,e.getBoundingClientRect()]);
    for(let i=0;i<k.length;i++)for(let j=i+1;j<k.length;j++){const a=k[i][1],b=k[j][1];
      if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)bad.push('chevauchement : '+k[i][0].textContent.trim().slice(0,30)+' / '+k[j][0].textContent.trim().slice(0,30));}
  }
  return [...new Set(bad)];
};
const all=[];
const browser=await(exe?chromium.launch({executablePath:exe}):webkit.launch());
try{
  for(const [w,h] of [[320,568],[360,780],[375,812],[390,844],[402,874],[430,932],[440,956],[382,678],[466,678],[669,951],[951,669],[744,1133],[820,1180],[1180,820]]){
    const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'fr-FR',reducedMotion:'reduce'});
    const page=await ctx.newPage();
    await page.goto(url+'#accueil');await page.locator('#stats .rg').first().waitFor();await page.evaluate(()=>document.fonts.ready);
    const check=async s=>{for(const b of await page.evaluate(audit))all.push(w+' px · '+s+' · '+b);};
    const click=s=>page.evaluate(s=>document.querySelector(s).click(),s);
    await check('bienvenue');
    await page.evaluate(()=>location.hash='#fins');await page.locator('#gate').waitFor({state:'visible'});await check('rideau des fins');await page.evaluate(()=>location.hash='#accueil');
    await click('[data-hello="all"]');await check('accueil');
    await click('#openPrefs');await check('réglages');
    if(w===375||w===320){await page.locator('#settings').scrollIntoViewIfNeeded();await page.locator('#settings').screenshot({path:`shots/reglages-${w}.png`});}
    await click('#closePrefs');
    // Compteurs au maximum : les nombres les plus longs
    for(const i of await page.locator('#counters .cv').all()){await i.evaluate(e=>e.click());await check('saisie compteur');await page.locator('#numIn').fill('9999');await click('#numYes');}
    await check('compteurs au maximum');
    for(const [open,close,s] of [['#bkRestore','#bkNo','restaurer'],['#resetBtn','#dlgNo','remise à zéro'],['#openSearch','#closeSearch','recherche']]){await click(open);await check(s);await click(close);}
    for(const t of ['missions','fins','boutiques']){
      await page.evaluate(t=>location.hash='#'+t,t);await page.locator('#v-'+t).waitFor({state:'visible'});
      const segs=await page.locator(`#v-${t} [data-seg]`).evaluateAll(e=>e.map(x=>x.dataset.seg));
      for(const s of segs.length?segs:[null]){
        if(s)await click(`[data-seg="${s}"]`);
        await page.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
        await check(s||t);
        if(w===375)await page.screenshot({path:`shots/fit-${(s||t).replace(':','-')}.png`,fullPage:true});
      }
      if(t==='missions'){await click('[data-seg="missions:story"]');await click('#m20 .ck');await check('message après une mission');
        for(const c of [1,3,4]){await page.evaluate(c=>{const t={1:22,3:59,4:84}[c],a={1:1,3:34,4:60}[c];for(let i=a;i<=t;i++){const k=document.querySelector('#m'+i+' .ck');if(k.getAttribute('aria-pressed')==='true')k.click();}for(let i=1;i<=t;i++){const k=document.querySelector('#m'+i+' .ck');if(k.getAttribute('aria-pressed')!=='true')k.click();}},c);await page.locator('#fanfare').waitFor({state:'visible'});await check('chapitre '+c+' bouclé');await click('#fanfare');}}
      if(t==='fins')for(const o of await page.locator('#v-fins .opts button').all()){if(await o.count()){await o.evaluate(e=>e.click());await check('fins, choix');}}
      if(t==='boutiques'){await page.locator('#shopFind').fill('zzzz');await check('filtre vide');}
    }
    await ctx.close();
  }
}finally{await browser.close();server.close();}
const u=[...new Set(all)];
if(u.length){console.error(u.length+' débordement(s) :\n'+u.join('\n'));process.exit(1);}
console.log('Aucun texte ne dépasse, sur 10 tailles d\'écran.');
