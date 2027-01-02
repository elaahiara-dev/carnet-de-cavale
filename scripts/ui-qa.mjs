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
      const stat=i=>page.locator('#stats .rg em').nth(i).innerText();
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
      await page.locator('#stats .rg').first().waitFor();
      assert.equal(await page.locator('#stats .rg').count(),6,'six anneaux de progression');
      assert.equal(await page.locator('.tabs a').count(),4,'quatre onglets, sans les tenues');
      assert.equal(await page.locator('#v-tenues').count(),0,'le générateur de tenues a disparu');
      await page.locator('#bestMove .bm').waitFor();
      await page.locator('#hello').waitFor({state:'visible'});
      await page.waitForTimeout(450);
      {const f=`shots/${dev}-bienvenue.png`;await page.screenshot({path:f});shots.push({dev,t:'bienvenue',f});}
      await page.locator('[data-hello="blur"]').click();
      await page.locator('#hello').waitFor({state:'hidden'});
      await page.locator('#toast').waitFor({state:'visible'});
      assert.equal(await page.evaluate(()=>document.body.classList.contains('reveal')),false);
      await page.locator('#toast').waitFor({state:'hidden'}); // le message s'efface tout seul : les aperçus qui suivent restent nets

      const tabs=['accueil','missions','fins','boutiques'];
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
      await page.locator('#stats .rg').nth(2).click();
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

      // À ne pas rater : la même case que dans l'onglet Missions, dans les deux sens, et sans fausser le score
      await tab('accueil');
      await page.locator('#missList .ck').first().click();
      assert.match(await page.locator('#missPc').innerText(),/^1\/6/);
      await tab('missions');await page.locator('[data-seg="missions:side"]').click();
      assert.equal(await page.locator('#s1-0 .ck').getAttribute('aria-pressed'),'true');
      await page.locator('#s1-0 .ck').click();
      assert.match(await page.evaluate(()=>document.querySelector('#missPc').textContent),/^0\/6/);
      await page.locator('[data-seg="missions:story"]').click();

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
      await page.locator('#openPrefs').click();
      await page.locator('#prefs').waitFor({state:'visible'});
      await page.locator('#bkRestore').click();
      await page.locator('#bkTxt').waitFor({state:'visible'});
      await page.locator('#bkTxt').fill('test');
      await assertViewport('saisie sauvegarde');
      await page.locator('#bkNo').click();
      await assertViewport('fermeture sauvegarde');
      await page.locator('#closePrefs').click();
      assert.equal(await page.locator('#prefs').isVisible(),false);

      // Toujours en mode nuit, et le mot de bienvenue ne revient pas après un rechargement
      assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(12, 9, 18)');
      await page.reload();
      await page.locator('#stats .rg').first().waitFor();
      assert.equal(await page.locator('#hello').isVisible(),false,'le mot de bienvenue ne doit plus revenir');
      assert.equal(await page.locator('#ringPct').innerText().then(t=>/^\d+$/.test(t)),true,'score global affiché');

      // Simulateur : le rappel collé sous l'en-tête suit les réglages
      await tab('fins');
      // 0 spoil : le rideau cache le simulateur et les fins tant qu'on ne l'a pas ouvert
      assert.equal(await page.locator('#sim').isVisible(),false,'le simulateur doit rester derrière le rideau');
      assert.equal(await page.locator('#endCard').isVisible(),false,'les fins doivent rester derrière le rideau');
      assert.doesNotMatch(await page.locator('#v-fins').innerText(),/mendez|tom[aá]s|sur le pont|dans la tour/i,'un spoiler est lisible devant le rideau');
      await page.locator('#gateBtn').click();
      await page.locator('#sim').waitFor({state:'visible'});
      const before=await page.locator('#predTag').innerText();
      await page.locator('[data-o="mendez"][data-v="deal"]').click();
      assert.notEqual(await page.locator('#predTag').innerText(),before);
      await page.evaluate(()=>window.scrollTo(0,700));
      const bar=await page.locator('#simPred').boundingBox();
      assert.ok(bar.y>=40&&bar.y<140,'le rappel de la fin prévue doit rester sous l\'en-tête');
      await page.locator('[data-o="mendez"][data-v="shoot"]').click();

      // Boutiques : filtre sans accents, compte par catégorie, liste vide et retour
      await tab('boutiques');
      await page.locator('#shopFind').fill('edition ultimate');
      await assertViewport('filtre boutiques');
      assert.ok(await page.locator('#cloPane li[data-s]:not([hidden])').count()>0,'le filtre doit ignorer les accents');
      assert.equal(await page.locator('[data-seg="boutiques:clo"] .nb').isVisible(),true);
      await page.locator('#shopFind').fill('slinger');
      assert.equal(await page.locator('#cloPane li[data-s]:not([hidden])').count(),1,'une seule ligne par enseigne');
      assert.equal(await page.locator('#cloPane li[data-s]:not([hidden]) .ad').count(),6,'les six adresses de Slinger');
      await page.locator('#shopFind').fill('zzzz');
      await page.locator('#shopEmpty').waitFor({state:'visible'});
      await page.locator('#shopEmpty [data-clear]').click();
      assert.ok(await page.locator('#lookList li').count()>5,'les tenues repérées sont dans Boutiques');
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
      await page.locator('#openPrefs').click();
      await page.locator('#resetBtn').click();
      await page.locator('#dlgYes').click();
      assert.match(await stat(0),/^0\/91/);
      await toastBtn('Annuler').click();
      assert.match(await stat(0),/^2\/91/);
      assert.equal(await page.locator('#n-cards .cv').innerText(),'15 / 15');

      // Chapitre bouclé : le bandeau s'affiche, se ferme d'un toucher, et le soleil suit le score
      const sun=()=>page.evaluate(()=>+getComputedStyle(document.getElementById('hero')).getPropertyValue('--p'));
      const sunBefore=await sun();
      await page.evaluate(()=>{for(let i=1;i<=22;i++){const c=document.querySelector('#m'+i+' .ck');if(c.getAttribute('aria-pressed')!=='true')c.click();}});
      await page.locator('#fanfare').waitFor({state:'visible'});
      assert.match(await page.locator('#fanfare').innerText(),/Chapitre 1 bouclé/i);
      await page.waitForTimeout(800);
      {const f=`shots/${dev}-chapitre.png`;await page.screenshot({path:f});shots.push({dev,t:'chapitre',f});}
      await page.locator('#fanfare').click({position:{x:10,y:10}});
      assert.equal(await page.locator('#fanfare').isVisible(),false);
      assert.ok(await sun()>sunBefore,'le soleil doit monter avec le score');
      // Aucun code secret parmi les suggestions de recherche
      await page.locator('#openSearch').click();
      assert.doesNotMatch(await page.locator('#sres .sugg').innerText(),/\d{3,}|mendez/i);
      await page.locator('#closeSearch').click();
      // La flèche d'un chapitre tient sur la ligne du titre, à droite du compteur
      await tab('missions');
      assert.ok(await page.locator('.chap summary').first().evaluate(el=>getComputedStyle(el,'::after').gridRowStart==='1'),'flèche du chapitre mal placée');
      // iPad : les cartes de l'accueil sont alignées sur deux colonnes
      if(dev==='ipad'){
        await tab('accueil');
        const a=await page.locator('.card.now').boundingBox(),b=await page.locator('.card.before').boundingBox(),c=await page.locator('#missCard').boundingBox();
        assert.ok(Math.abs(a.y-b.y)<1&&b.x>a.x+a.width&&Math.abs(a.x-c.x)<1,'cartes de l\'accueil mal alignées sur iPad');
      }

      // La barre d'onglets reste dans l'écran
      const box=await page.locator('.tabs').boundingBox();
      assert.ok(box.y+box.height<=viewport.height&&box.x>=0&&box.x+box.width<=viewport.width,'barre d\'onglets hors écran');
      assert.deepEqual(dialogs,[],'aucune fenêtre du système ne doit s\'ouvrir');
      assert.deepEqual(errors,[]);
      console.log(dev+' : bienvenue, onglets, missions, compteurs, mode nuit, simulateur, boutiques et tenues repérées, recherche, remise à zéro OK');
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
