// Vérification de l'interface de Carnet de Cavale (iPhone WebKit, iPhone sombre, iPad Chromium) et aperçus d'écrans.
// Usage : node scripts/ui-qa.mjs [dossier=www]  →  échoue si un parcours casse ou si une erreur JavaScript apparaît ; écrit shots/
// CHROME_PATH=/chemin/vers/chrome : utilise ce navigateur pour tous les écrans (pratique sans WebKit installé).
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
      const ctx=await browser.newContext({viewport,deviceScaleFactor:2,isMobile:true,hasTouch:true,colorScheme,locale:'fr-FR'});
      await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
      const page=await ctx.newPage(),errors=[],dialogs=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('dialog',d=>{dialogs.push(d.type());d.dismiss().catch(()=>{})});
      const tab=async t=>{await page.evaluate(t=>location.hash='#'+t,t);await page.locator(`#v-${t}`).waitFor({state:'visible'})};
      // Émulation mobile : l'échelle et la largeur du viewport doivent rester stables.
      const assertViewport=async label=>{
        const v=await page.evaluate(()=>({scale:window.visualViewport?.scale??1,width:document.documentElement.clientWidth,inner:window.innerWidth}));
        assert.ok(Math.abs(v.scale-1)<0.02,label+' : zoom inattendu '+v.scale);
        assert.ok(Math.abs(v.width-viewport.width)<=1 && Math.abs(v.inner-viewport.width)<=1,label+' : largeur du viewport incorrecte');
      };
      const stat=i=>page.locator('#stats .stat').nth(i).innerText();
      const toastBtn=label=>page.locator('#toast button',{hasText:label});

      // Première ouverture : mot de bienvenue, quatre tuiles, puis le choix du flou
      await page.goto(origin+'/#accueil');
      const meta=await page.locator('meta[name=viewport]').getAttribute('content');
      for(const rule of ['width=device-width','initial-scale=1','minimum-scale=1','maximum-scale=1','user-scalable=no','viewport-fit=cover'])assert.ok(meta.replace(/\s/g,'').split(',').includes(rule),'viewport : '+rule);
      assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).touchAction),'manipulation');
      for(const control of await page.locator('input,textarea,select').all()){
        assert.ok(await control.evaluate(el=>parseFloat(getComputedStyle(el).fontSize))>=16,'champ de saisie inférieur à 16px');
      }
      await assertViewport('ouverture');
      await page.locator('#stats .stat').first().waitFor();
      assert.equal(await page.locator('#stats .stat').count(),4);
      await page.locator('#hello').waitFor({state:'visible'});
      await page.waitForTimeout(450);
      {const f=`shots/${dev}-bienvenue.png`;await page.screenshot({path:f});shots.push({dev,t:'bienvenue',f});}
      await page.locator('[data-hello="blur"]').click();
      await page.locator('#hello').waitFor({state:'hidden'});
      await page.locator('#toast').waitFor({state:'visible'});
      assert.equal(await page.evaluate(()=>document.body.classList.contains('reveal')),false);
      await page.locator('#toast').waitFor({state:'hidden'}); // le message s'efface tout seul : les aperçus qui suivent restent nets

      const tabs=['accueil','missions','fins','tenues','boutiques'];
      for(const t of tabs){
        await tab(t);
        assert.equal(await page.locator(`.tabs a[data-tab="${t}"]`).getAttribute('aria-current'),'page');
        await page.waitForTimeout(450);
        await assertViewport(t);
        if(dev!=='iphone-sombre'||t==='accueil'||t==='missions'||t==='fins'){const f=`shots/${dev}-${t}.png`;await page.screenshot({path:f});shots.push({dev,t,f});}
      }

      // Cocher une mission met à jour le compteur de l'accueil
      await tab('missions');
      const ck=page.locator('#storyPane .ck').first();
      await ck.click();
      assert.equal(await ck.getAttribute('aria-pressed'),'true');
      assert.equal(await page.locator('#m2').getAttribute('class'),'next','la mission suivante doit être repérée');
      await tab('accueil');
      assert.match(await stat(0),/^1\/91/);

      // Cocher une mission plus loin propose de cocher celles d'avant, puis d'annuler
      await tab('missions');
      await page.locator('#m20 .ck').click();
      await toastBtn('Tout cocher').click();
      await tab('accueil');
      assert.match(await stat(0),/^20\/91/);
      await toastBtn('Annuler').click();
      assert.match(await stat(0),/^2\/91/);
      // L'avertissement lié à la mission 20 (point de non-retour) s'estompe, pas les suivants
      const past=m=>page.locator(`.warn li[data-m="${m}"]`).evaluate(el=>el.classList.contains('past'));
      assert.equal(await past(20),true);
      assert.equal(await past(33),false);

      // Une tuile de l'accueil mène au bon endroit
      await page.locator('#stats .stat').nth(1).click();
      await page.locator('#v-missions').waitFor({state:'visible'});
      assert.equal(await page.locator('[data-seg="missions:hidden"]').getAttribute('aria-pressed'),'true');
      assert.match(await page.locator('#mCount').innerText(),/^0 \/ 31/);
      await page.locator('[data-seg="missions:story"]').click();

      // Chaque onglet retient sa hauteur ; toucher l'onglet ouvert remonte en haut
      await page.evaluate(()=>window.scrollTo(0,500));
      await tab('fins');await tab('missions');
      assert.ok(Math.abs(await page.evaluate(()=>window.scrollY)-500)<3,'la hauteur de l\'onglet Missions n\'est pas retrouvée');
      await page.locator('.tabs a[data-tab="missions"]').click();
      await page.waitForFunction(()=>window.scrollY===0);

      // « Masquer les terminées » depuis l'onglet Missions
      await page.locator('#hideQuick').click();
      assert.equal(await page.locator('#m1').isVisible(),false);
      assert.equal(await page.locator('#swHide').getAttribute('aria-pressed'),'true');
      await page.locator('#hideQuick').click();
      assert.equal(await page.locator('#m1').isVisible(),true);

      // Compteurs du 100 % : bouton +, puis saisie directe jusqu'à l'objectif
      await tab('accueil');
      await page.locator('[data-c="cards"][data-d="1"]').click();
      assert.equal(await page.locator('#n-cards .cv').innerText(),'1 / 15');
      await page.locator('#n-cards .cv').click();
      await page.locator('#num').waitFor({state:'visible'});
      await page.locator('#numIn').fill('15');
      await assertViewport('saisie compteur');
      await page.locator('#numYes').click();
      assert.equal(await page.locator('#n-cards .cv').innerText(),'15 / 15');
      assert.match(await page.locator('#n-cards').getAttribute('class'),/full/);
      assert.equal(await page.locator('#cntPc').innerText(),'1/13');

      // La saisie d'une sauvegarde ne doit pas provoquer de zoom.
      await page.locator('#bkRestore').click();
      await page.locator('#bkTxt').waitFor({state:'visible'});
      await page.locator('#bkTxt').fill('test');
      await assertViewport('saisie sauvegarde');
      await page.locator('#bkNo').click();
      await assertViewport('fermeture sauvegarde');

      // Apparence : le choix s'applique tout de suite et tient après un rechargement
      await page.locator('[data-th="dark"]').click();
      assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'dark');
      assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(11, 32, 35)');
      await page.reload();
      await page.locator('#stats .stat').first().waitFor();
      assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'dark');
      assert.equal(await page.locator('#hello').isVisible(),false,'le mot de bienvenue ne doit plus revenir');
      await page.locator('[data-th="auto"]').click();
      assert.equal(await page.evaluate(()=>document.documentElement.hasAttribute('data-theme')),false);

      // Simulateur : le rappel collé sous l'en-tête suit les réglages
      await tab('fins');
      const before=await page.locator('#predTag').innerText();
      await page.locator('[data-o="mendez"][data-v="deal"]').click();
      assert.notEqual(await page.locator('#predTag').innerText(),before);
      await page.evaluate(()=>window.scrollTo(0,700));
      const bar=await page.locator('#simPred').boundingBox();
      assert.ok(bar.y>=40&&bar.y<140,'le rappel de la fin prévue doit rester sous l\'en-tête');
      await page.locator('[data-o="mendez"][data-v="shoot"]').click();

      // Tenues : générer, garder, supprimer puis annuler
      await tab('tenues');
      await page.locator('#gGo').click();
      await page.locator('#gOut .look').waitFor();
      await page.locator('#gSave').click();
      assert.equal(await page.locator('#favList [data-del]').count(),1);
      await page.locator('#favList [data-del]').click();
      assert.equal(await page.locator('#favList [data-del]').count(),0);
      await toastBtn('Annuler').click();
      assert.equal(await page.locator('#favList [data-del]').count(),1);

      // Boutiques : filtre sans accents, compte par catégorie, liste vide et retour
      await tab('boutiques');
      await page.locator('#shopFind').fill('edition ultimate');
      await assertViewport('filtre boutiques');
      assert.ok(await page.locator('#cloPane li[data-s]:not([hidden])').count()>0,'le filtre doit ignorer les accents');
      assert.equal(await page.locator('[data-seg="boutiques:clo"] .nb').isVisible(),true);
      await page.locator('#shopFind').fill('zzzz');
      await page.locator('#shopEmpty').waitFor({state:'visible'});
      await page.locator('#shopEmpty [data-clear]').click();
      assert.equal(await page.locator('#shopFind').inputValue(),'');
      assert.equal(await page.locator('#shopEmpty').isVisible(),false);

      // Recherche : suggestions à toucher, résultats comptés, puis on ouvre un résultat
      await page.locator('#openSearch').click();
      assert.equal(await page.locator('#sres .sugg button').count(),6);
      await page.locator('#sres .sugg button').first().click();
      assert.ok(await page.locator('#sres [data-r]').count()>0,'la suggestion ne renvoie rien');
      assert.match(await page.locator('#sres .cntl').innerText(),/résultat/);
      await page.locator('#q').fill('lucia');
      await assertViewport('recherche');
      assert.ok(await page.locator('#sres [data-r]').count()>0,'la recherche ne renvoie rien');
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#search').isVisible(),false);

      // Tout effacer, puis annuler : la progression revient
      await tab('accueil');
      await page.locator('#resetBtn').click();
      await page.locator('#dlgYes').click();
      assert.match(await stat(0),/^0\/91/);
      await toastBtn('Annuler').click();
      assert.match(await stat(0),/^2\/91/);
      assert.equal(await page.locator('#n-cards .cv').innerText(),'15 / 15');

      // La barre d'onglets reste dans l'écran
      const box=await page.locator('.tabs').boundingBox();
      assert.ok(box.y+box.height<=viewport.height&&box.x>=0&&box.x+box.width<=viewport.width,'barre d\'onglets hors écran');
      assert.deepEqual(dialogs,[],'aucune fenêtre du système ne doit s\'ouvrir');
      assert.deepEqual(errors,[]);
      console.log(dev+' : bienvenue, onglets, missions, compteurs, apparence, simulateur, tenues, boutiques, recherche, remise à zéro OK');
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
