import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {chromium,webkit} from 'playwright';

const html=readFileSync(new URL('../index.html',import.meta.url));
const server=createServer((req,res)=>{
  res.setHeader('content-type','text/html; charset=utf-8');
  res.end(html);
});
server.listen(0,'127.0.0.1');
await once(server,'listening');
const origin='http://127.0.0.1:'+server.address().port;
const state=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('carnet-cavale-v1')||'{}'));
const visible=async(page,selector)=>{await page.locator(selector).first().waitFor({state:'visible'})};
const hidden=async(page,selector)=>{await page.locator(selector).first().waitFor({state:'hidden'})};
const navigate=async(page,view)=>{await page.locator('.tabs [data-tab="'+view+'"]').click();await visible(page,'#v-'+view)};
async function withPage(engine,viewport,colorScheme,fn){
  const browser=await engine.launch();
  try{
    const context=await browser.newContext({viewport,colorScheme,hasTouch:true,locale:'fr-FR'});
    await context.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    page.on('dialog',d=>d.accept());
    await page.goto(origin);
    await visible(page,'#resumeMission');
    await fn(page);
    assert.deepEqual(errors,[],'Erreurs JavaScript dans le navigateur');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Débordement horizontal');
  }finally{await browser.close()}
}
test('iPhone compact Chromium : accueil, missions, compteurs, sauvegarde et recherche',async()=>{
  await withPage(chromium,{width:375,height:667},'light',async page=>{
    assert.equal(await page.locator('#storyPane li').count(),0,'Les missions ne doivent pas être rendues au démarrage');
    assert.equal(await page.locator('#cloPane li').count(),0,'Les boutiques ne doivent pas être rendues au démarrage');
    await page.locator('#resumeMission').click();
    await visible(page,'#m1');
    await page.locator('#m1 .ck').click();
    assert.equal((await state(page)).done['1'],true);
    await page.locator('#missionFilter').selectOption('remaining');
    await hidden(page,'#m1');
    await page.locator('#missionFilter').selectOption('complete');
    await visible(page,'#m1');
    await page.locator('#collapseChapters').click();
    assert.equal(await page.locator('#storyPane details[open]').count(),0);
    await page.locator('#expandChapters').click();
    assert.ok(await page.locator('#storyPane details[open]').count()>0);
    await navigate(page,'accueil');
    await page.locator('#n-cards [data-d="1"]').click();
    assert.equal((await state(page)).cnt.cards,1);
    await page.locator('#collectionFilter').selectOption('complete');
    await visible(page,'#collectionEmpty');
    await page.locator('#collectionFilter').selectOption('all');
    await page.locator('#themeSelect').selectOption('dark');
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    await page.reload();
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    assert.equal((await state(page)).done['1'],true);
    assert.equal((await state(page)).cnt.cards,1);
    await page.locator('#resetBtn').click();
    await page.locator('#dlgYes').click();
    await hidden(page,'#dlg');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'resetBtn');
    assert.deepEqual((await state(page)).done,{});
    await page.locator('#bkUndo').click();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('carnet-cavale-v1')).done['1']===true);
    const code=await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('carnet-cavale-v1'));delete s.version;s.cnt.cards=3;return 'CAVALE1:'+btoa(unescape(encodeURIComponent(JSON.stringify(s))))});
    await page.locator('#bkRestore').click();
    await page.locator('#bkTxt').fill(code);
    await page.locator('#bkYes').click();
    await hidden(page,'#bk');
    assert.equal((await state(page)).cnt.cards,3);
    await page.locator('#openSearch').click();
    await page.locator('#searchCategory').selectOption('missions');
    await page.locator('#q').fill('Tourist Trap');
    await visible(page,'#sres button');
    await page.locator('#sres button').first().click();
    await visible(page,'#v-missions');
    await hidden(page,'#search');
  });
});
test('iPad paysage WebKit : fins, tenues, boutiques, filtres et mode sombre',async()=>{
  await withPage(webkit,{width:1180,height:820},'dark',async page=>{
    await navigate(page,'fins');
    await page.locator('[data-o="rel"][data-v="1"]').click();
    assert.equal((await state(page)).sim.rel,1);
    await page.locator('#endList > li .ck').first().click();
    await page.locator('#endFilter').selectOption('complete');
    assert.equal(await page.locator('#endList > li:visible').count(),1);
    await page.locator('#simReset').click();
    assert.equal((await state(page)).sim.rel,4);
    assert.equal(Object.keys((await state(page)).end).length,1);
    await navigate(page,'tenues');
    await page.locator('#gGo').click();
    await visible(page,'#gOut .look');
    await page.locator('#gSave').click();
    assert.equal((await state(page)).favs.length,1);
    await page.locator('#favList summary').first().click();
    await visible(page,'#favList details[open]');
    await page.locator('[data-g="sty"][data-v="boss"]').click();
    await page.locator('[data-g="bud"][data-v="0"]').click();
    await page.locator('#gGo').click();
    assert.match(await page.locator('#gOut').innerText(),/Aucune tenue complète/);
    assert.equal(await page.locator('#gSave').isDisabled(),true);
    await navigate(page,'boutiques');
    await page.locator('#shopFind').fill('zzzz-introuvable');
    await visible(page,'#shopEmpty');
    await page.locator('#shopClear').click();
    await hidden(page,'#shopEmpty');
    await page.locator('#shopFind').fill('Nola');
    assert.ok(await page.locator('#cloPane li[data-s]:visible').count()>0);
    await page.locator('[data-seg="boutiques:car"]').click();
    await page.locator('#shopClear').click();
    await visible(page,'#carPane li.buy');
    await page.locator('#carPane li.buy .ck').first().click();
    assert.equal(Object.keys((await state(page)).gar).length,1);
    await page.locator('#openSearch').click();
    await page.locator('#searchCategory').selectOption('boutiques');
    await page.locator('#q').fill('Nola');
    await visible(page,'#sres button');
    await page.locator('#sres button').first().click();
    await visible(page,'#cloPane');
  });
});
test('sauvegarde illisible : ne pas écraser sans confirmation et conserver le fichier brut',async()=>{
  await withPage(chromium,{width:320,height:568},'light',async page=>{
    await page.evaluate(()=>localStorage.setItem('carnet-cavale-v1','{"version":99,"future":true}'));
    await page.reload();
    assert.match(await page.locator('#syncLine').innerText(),/illisible/);
    await page.locator('#n-cards [data-d="1"]').click();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('carnet-cavale-v1')).version),99);
    await page.locator('#resetBtn').click();
    await page.locator('#dlgYes').click();
    await hidden(page,'#dlg');
    assert.equal((await state(page)).version,1);
    const raw=await page.evaluate(()=>JSON.parse(localStorage.getItem('carnet-cavale-v1-unreadable')).local);
    assert.equal(JSON.parse(raw).version,99);
  });
});
test('migration stockage natif simulé et sauvegarde de secours',async()=>{
  const browser=await webkit.launch();
  try{
    const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
    await context.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    await context.addInitScript(()=>{
      window.Capacitor={isNativePlatform:()=>true};
      window.capacitorPreferences={Preferences:{
        get:async({key})=>({value:localStorage.getItem('native:'+key)}),
        set:async({key,value})=>{localStorage.setItem('native:'+key,value)}
      }};
      if(!localStorage.getItem('native:carnet-cavale-v1')){
        localStorage.setItem('native:carnet-cavale-v1',JSON.stringify({done:{1:true},cnt:{cards:2},t:Date.now()}));
      }
    });
    const page=await context.newPage();page.on('dialog',d=>d.accept());
    await page.goto(origin);
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('carnet-cavale-v1')||'{}').done?.['1']===true);
    await page.locator('#n-cards [data-d="1"]').click();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('native:carnet-cavale-v1')).cnt.cards===3);
    await page.locator('#resetBtn').click();
    await page.locator('#dlgYes').click();
    await hidden(page,'#dlg');
    await page.locator('#bkUndo').click();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('native:carnet-cavale-v1')).cnt.cards===3);
  }finally{await browser.close()}
});
test('animations : navigation, révélation des tenues et respect du mouvement réduit',async()=>{
  await withPage(webkit,{width:390,height:844},'light',async page=>{
    await page.emulateMedia({reducedMotion:'no-preference'});
    await navigate(page,'tenues');
    const active=await page.locator('.tabs .in').evaluate(el=>el.style.getPropertyValue('--active-tab'));
    assert.equal(active,'3');
    const lookAnimation=await page.evaluate(()=>{
      document.querySelector('#gGo').click();
      const look=document.querySelector('#gOut .look');
      return {present:!!look,animations:look?.getAnimations().length||0,items:document.querySelectorAll('#gOut .pcs>div').length};
    });
    assert.equal(lookAnimation.present,true);
    assert.ok(lookAnimation.animations>0,'Le look doit apparaître avec une animation');
    assert.ok(lookAnimation.items>0);
    await page.locator('#gSave').click();
    assert.equal((await state(page)).favs.length,1);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
    const reduced=await page.evaluate(()=>{
      document.querySelector('#gGo').click();
      return document.querySelector('#gOut .look').getAnimations().length;
    });
    assert.equal(reduced,0,'Le mouvement réduit doit neutraliser les animations JavaScript');
    assert.equal(await page.locator('#ringArc').evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
    await page.emulateMedia({reducedMotion:'no-preference'});
    await navigate(page,'accueil');
    await page.locator('#swMotion').click();
    assert.equal(await page.locator('html').getAttribute('data-motion'),'off');
    assert.equal((await state(page)).motion,false);
    await page.reload();
    assert.equal(await page.locator('html').getAttribute('data-motion'),'off');
    await navigate(page,'tenues');
    const disabled=await page.evaluate(()=>{
      document.querySelector('#gGo').click();
      return document.querySelector('#gOut .look').getAnimations().length;
    });
    assert.equal(disabled,0,'Le réglage manuel doit neutraliser les animations');
  });
});
test('iOS : champs sans zoom automatique, aperçu des animations et diagnostic',async()=>{
  await withPage(webkit,{width:390,height:844},'light',async page=>{
    await page.emulateMedia({reducedMotion:'no-preference'});
    assert.equal(await page.locator('#motionStatus').innerText(),'Animations actives · paysage animé et transitions.');
    assert.equal(await page.locator('.sea-ripple').evaluate(el=>getComputedStyle(el).animationName),'sea-drift');
    const sample=await page.evaluate(()=>{
      document.querySelector('#motionPreview').click();
      return document.querySelector('#motionSample').getAnimations().length;
    });
    assert.ok(sample>0,'Aperçu animé');
    await page.locator('#bkRestore').click();
    assert.ok(await page.locator('#bkTxt').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))>=16);
    await page.locator('#bkTxt').fill('CAVALE1:');
    await page.locator('#bkNo').click();
    await page.locator('#openSearch').click();
    assert.ok(await page.locator('#q').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))>=16);
    await page.locator('#closeSearch').click();
    await navigate(page,'boutiques');
    assert.ok(await page.locator('#shopFind').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))>=16);
    await navigate(page,'accueil');
    assert.ok(await page.locator('#themeSelect').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))>=16);
    assert.match(await page.locator('#buildInfo').innerText(),/Version 1\.0\.2/);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
    await page.locator('#motionPreview').click();
    assert.match(await page.locator('#motionStatus').innerText(),/limitées/);
    assert.equal(await page.locator('.sea-ripple').evaluate(el=>getComputedStyle(el).animationName),'none');
  });
});
test.after(()=>new Promise(resolve=>server.close(resolve)));
