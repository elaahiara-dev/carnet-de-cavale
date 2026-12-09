// Vérification de l'interface de Carnet de Cavale (iPhone WebKit, iPad Chromium) et aperçus d'écrans.
// Usage : node scripts/ui-qa.mjs [dossier=www]  →  échoue si une erreur JavaScript apparaît ; écrit shots/
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync,existsSync,mkdirSync,statSync} from 'node:fs';
import {extname,join} from 'node:path';
import {once} from 'node:events';
import {chromium,webkit} from 'playwright';

const root=process.argv[2]||'www';
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};
const server=createServer((req,res)=>{
  let p=decodeURIComponent(new URL(req.url,'http://x').pathname);if(p==='/')p='/index.html';
  const f=join(root,p);
  if(!f.startsWith(root)||!existsSync(f)||!statSync(f).isFile()){res.writeHead(404);return res.end();}
  res.setHeader('content-type',types[extname(f)]||'application/octet-stream');res.end(readFileSync(f));
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const origin='http://127.0.0.1:'+server.address().port;
mkdirSync('shots',{recursive:true});
const exe=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{};
const runs=[['iphone',process.env.CHROME_PATH?chromium:webkit,{width:390,height:844},'light'],['iphone-sombre',chromium,{width:390,height:844},'dark'],['ipad',chromium,{width:1180,height:820},'light']];
const shots=[];
try{
  for(const [dev,engine,viewport,colorScheme] of runs){
    const browser=await engine.launch(engine===chromium?exe:{});
    try{
      const ctx=await browser.newContext({viewport,deviceScaleFactor:2,hasTouch:true,colorScheme,locale:'fr-FR'});
      await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
      const page=await ctx.newPage(),errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(origin+'/#accueil');
      await page.locator('#stats .stat').first().waitFor();
      assert.equal(await page.locator('#stats .stat').count(),4);
      const tabs=['accueil','missions','fins','tenues','boutiques'];
      for(const t of tabs){
        await page.evaluate(t=>location.hash='#'+t,t);
        await page.locator(`#v-${t}`).waitFor({state:'visible'});
        assert.equal(await page.locator(`.tabs a[data-tab="${t}"]`).getAttribute('aria-current'),'page');
        await page.waitForTimeout(450);
        if(dev!=='iphone-sombre'||t==='accueil'||t==='missions'){const f=`shots/${dev}-${t}.png`;await page.screenshot({path:f});shots.push({dev,t,f});}
      }
      // Cocher une mission met à jour le compteur de l'accueil
      await page.evaluate(()=>location.hash='#missions');
      const ck=page.locator('#storyPane .ck').first();
      await ck.click();
      assert.equal(await ck.getAttribute('aria-pressed'),'true');
      await page.evaluate(()=>location.hash='#accueil');
      assert.match(await page.locator('#stats .stat').first().innerText(),/^1\/91/);
      // Recherche
      await page.locator('#openSearch').click();
      await page.locator('#q').fill('lucia');
      assert.ok(await page.locator('#sres li').count()>0,'la recherche ne renvoie rien');
      await page.keyboard.press('Escape');
      // La barre d'onglets reste dans l'écran
      const box=await page.locator('.tabs').boundingBox();
      assert.ok(box.y+box.height<=viewport.height&&box.x>=0&&box.x+box.width<=viewport.width,'barre d\'onglets hors écran');
      assert.deepEqual(errors,[]);
      console.log(dev+' : onglets, missions, recherche OK');
      await ctx.close();
    }finally{await browser.close();}
  }
  const browser=await chromium.launch(exe);
  const page=await browser.newPage({viewport:{width:1800,height:900}});
  await page.setContent(`<style>body{margin:0;padding:16px;background:#eee;font:14px sans-serif;display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start}figure{margin:0;text-align:center}img{display:block;height:520px;border-radius:12px;box-shadow:0 4px 14px #0003}</style>`+shots.map(s=>`<figure><img src="data:image/png;base64,${readFileSync(s.f).toString('base64')}"><figcaption>${s.dev} · ${s.t}</figcaption></figure>`).join(''));
  await page.waitForTimeout(300);
  await page.screenshot({path:'shots/planche.jpg',fullPage:true,type:'jpeg',quality:70});
  await browser.close();
  if(process.env.CI){const b64=readFileSync('shots/planche.jpg').toString('base64');for(let i=0;i<b64.length;i+=4000)console.log('SHOT:'+b64.slice(i,i+4000));}
}finally{server.close();}
