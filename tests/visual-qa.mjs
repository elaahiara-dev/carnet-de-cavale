import {readFileSync,mkdirSync,writeFileSync,existsSync} from 'node:fs';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const before=readFileSync(process.env.BASELINE_HTML||'/tmp/cavale-baseline.html');
const after=readFileSync(new URL('../index.html',import.meta.url));
const fonts=[['righteous','Righteous',400],...([400,500,600,700].map(w=>['inter','Inter',w]))];
const localFonts=new Map();
for(const [pkg,family,w] of fonts){
  const filename=pkg+'-latin-'+w+'-normal.woff2';
  const file='node_modules/@fontsource/'+pkg+'/files/'+filename;
  if(!existsSync(file))throw Error('Police embarquée introuvable : '+file);
  localFonts.set('/fonts/'+filename,readFileSync(file));
}
const fontCss=fonts.map(([pkg,family,w])=>"@font-face{font-family:'"+family+"';font-weight:"+w+";font-style:normal;font-display:swap;src:url('/fonts/"+pkg+"-latin-"+w+"-normal.woff2') format('woff2')}").join('');
const bundle=buf=>buf.toString('utf8').replace(/<link rel="preconnect"[^>]*>\s*/g,'').replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/,'<style>'+fontCss+'</style>');
const versions={before:bundle(before),after:bundle(after)};
const server=createServer((req,res)=>{
  if(localFonts.has(req.url)){res.setHeader('content-type','font/woff2');res.end(localFonts.get(req.url));return;}
  res.setHeader('content-type','text/html; charset=utf-8');res.end(req.url.startsWith('/before')?versions.before:versions.after);
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const origin='http://127.0.0.1:'+server.address().port;
const dir='qa-artifacts';mkdirSync(dir,{recursive:true});
const views=['accueil','missions','fins','tenues','boutiques'];
const devices=[['iphone-compact',375,667],['iphone',390,844],['ipad-portrait',820,1180],['ipad-landscape',1180,820]];
const measurements=[],captures=[];
const median=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length/2)];
async function pageFor(browser,viewport,colorScheme){
  const c=await browser.newContext({viewport,colorScheme,hasTouch:true,locale:'fr-FR',reducedMotion:'reduce'});
  await c.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  return [c,await c.newPage()];
}
try{
  const browser=await webkit.launch();
  try{
    for(const [name,width,height] of devices)for(const scheme of ['light','dark']){
      const [context,page]=await pageFor(browser,{width,height},scheme);
      try{
        const errors=[];page.on('pageerror',e=>errors.push(String(e)));
        await page.goto(origin+'/after');
        for(const view of views){
          await page.locator('.tabs [data-tab="'+view+'"]').click();
          await page.locator('#v-'+view).waitFor({state:'visible'});
          await page.evaluate(async()=>{await document.fonts.ready;window.scrollTo(0,0)});
          const file=name+'-'+scheme+'-'+view+'.png';
          await page.screenshot({path:dir+'/'+file,animations:'disabled'});
          const dimensions=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth}));
          assert.ok(dimensions.document<=dimensions.viewport+1,file+' : dépassement horizontal');
          captures.push({file,...dimensions});
        }
        assert.deepEqual(errors,[]);
      }finally{await context.close()}
    }
  }finally{await browser.close()}
  // Démonstration réelle du mouvement, distincte des captures statiques et des tests.
  // Les pauses sont uniquement destinées à rendre la vidéo lisible.
  let demoBrowser,demoContext;
  try{
    demoBrowser=await chromium.launch();
    demoContext=await demoBrowser.newContext({
      viewport:{width:390,height:844},colorScheme:'light',hasTouch:true,locale:'fr-FR',
      reducedMotion:'no-preference',recordVideo:{dir:dir+'/motion-raw',size:{width:390,height:844}}
    });
    await demoContext.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    const page=await demoContext.newPage(),video=page.video();
    await page.goto(origin+'/after');
    await page.locator('#resumeMission').waitFor();
    await page.waitForTimeout(1000);
    await page.locator('#nextBox .btn').click();
    await page.waitForTimeout(850);
    await page.locator('.tabs [data-tab="missions"]').click();
    await page.waitForTimeout(900);
    await page.locator('#m2 .ck').click();
    await page.waitForTimeout(700);
    await page.locator('.tabs [data-tab="tenues"]').click();
    await page.waitForTimeout(750);
    await page.locator('#gGo').click();
    await page.locator('#gOut .look').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    await page.locator('#gSave').click();
    await page.waitForTimeout(700);
    await page.locator('.tabs [data-tab="boutiques"]').click();
    await page.waitForTimeout(800);
    await page.locator('#openSearch').click();
    await page.waitForTimeout(450);
    await page.locator('#q').fill('Nola');
    await page.waitForTimeout(1000);
    await page.locator('#sres button').first().click();
    await page.waitForTimeout(900);
    await page.locator('.tabs [data-tab="accueil"]').click();
    await page.waitForTimeout(1000);
    await demoContext.close();demoContext=null;
    await video.saveAs(dir+'/motion-preview.webm');
    await video.delete();
    console.log('Aperçu animé généré : motion-preview.webm');
  }catch(e){console.warn('Aperçu animé indisponible : '+e.message);}
  finally{if(demoContext)await demoContext.close();if(demoBrowser)await demoBrowser.close();}
  const bench=await chromium.launch();
  try{
    for(const [name,width,height] of [devices[0],devices[3]]){
      const samples={before:[],after:[]};
      for(let i=0;i<5;i++)for(const version of i%2?['after','before']:['before','after']){
        const [context,page]=await pageFor(bench,{width,height},'light');
        try{
          await page.goto(origin+'/'+version,{waitUntil:'load'});
          await page.locator('#nextBox .btn').waitFor();
          const m=await page.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return {domReadyMs:n.domContentLoadedEventEnd,loadMs:n.loadEventEnd,domNodes:document.querySelectorAll('*').length,heapBytes:performance.memory?.usedJSHeapSize??null}});
          samples[version].push(m);
        }finally{await context.close()}
      }
      for(const version of ['before','after']){
        const a=samples[version];measurements.push({device:name,version,domReadyMs:median(a.map(x=>x.domReadyMs)),loadMs:median(a.map(x=>x.loadMs)),domNodes:median(a.map(x=>x.domNodes)),heapBytes:a[0].heapBytes===null?null:median(a.map(x=>x.heapBytes))});
      }
    }
  }finally{await bench.close()}
  const report={method:'5 runs per version; fresh context, local embedded fonts, blocked external traffic; browser emulation, not real iOS; heap is approximate',htmlBytes:{before:before.length,after:after.length},captures,measurements};
  writeFileSync(dir+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify({captures:captures.length,htmlBytes:report.htmlBytes,measurements},null,2));
}finally{await new Promise(r=>server.close(r))}
