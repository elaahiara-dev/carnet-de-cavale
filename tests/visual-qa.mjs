import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const before=readFileSync(process.env.BASELINE_HTML||'/tmp/cavale-baseline.html');
const after=readFileSync(new URL('../index.html',import.meta.url));
const server=createServer((req,res)=>{res.setHeader('content-type','text/html; charset=utf-8');res.end(req.url.startsWith('/before')?before:after)});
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
          await page.evaluate(()=>window.scrollTo(0,0));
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
  const report={method:'5 runs per version; fresh context, blocked external traffic; browser emulation, not real iOS; heap is approximate',htmlBytes:{before:before.length,after:after.length},captures,measurements};
  writeFileSync(dir+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify({captures:captures.length,htmlBytes:report.htmlBytes,measurements},null,2));
}finally{await new Promise(r=>server.close(r))}
