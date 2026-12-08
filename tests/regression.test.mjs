import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const part=(start,end)=>{
  const a=script.indexOf(start),b=script.indexOf(end,a+start.length);
  assert.ok(a>=0&&b>a, 'Section introuvable : '+start);
  return script.slice(a,b);
};
const run=(source,expression)=>vm.runInNewContext(source+'\n'+expression,{TextEncoder,TextDecoder,atob,btoa});
test('syntaxe JavaScript',()=>{new vm.Script(script)});
const styles=part('const STY=','const LOOKS=');
const budget=part('const pick=a=>','function showLook()');
test('192 combinaisons par pièce : aucun dépassement',()=>{
  const counts=run(styles+budget, '(()=>{let total=0,missing=0;for(const st of STY)for(const w of ["L","J"])for(const [k] of SLOTS)for(const b of [0,1,2]){total++;const p=pickPiece(st[w][k],b);if(!p)missing++;else if(p[1]!==b)throw Error("Budget dépassé");}return [total,missing]})()');
  assert.equal(counts[0],192);assert.equal(counts[1],88);
});
test('budget libre : toutes les pièces disponibles',()=>{
  assert.equal(run(styles+budget,'STY.every(st=>["L","J"].every(w=>SLOTS.every(([k])=>pickPiece(st[w][k],3))))'),true);
});
test('générateur : refuse un look incomplet et désactive la sauvegarde',()=>{
  const source=styles+budget+';const WHO={L:"Lucia",J:"Jason"};const esc=s=>s;const G={sty:"boss",who:"D",bud:0,cur:{}};const elements={"#gSave":{disabled:false},"#gOut":{innerHTML:""}};const $=s=>elements[s];function showLook(){throw Error("Look impossible")};';
  assert.equal(run(source,'generate();G.cur===null&&elements["#gSave"].disabled&&elements["#gOut"].innerHTML.includes("Aucune tenue complète")'),true);
});
const state=part('const KEY=','let S=blank(),');
const codec=part('const toB64=','/* ---------------- OUTILS');
test('ancienne sauvegarde partielle : progression conservée',()=>{
  assert.equal(run(state,'clean({done:{"1":true}}).done[1]'),true);
});
test('format versionné et codes CAVALE1 historiques',()=>{
  assert.equal(run(state+codec,'(()=>{let a=blank();delete a.version;a.done[1]=true;a.cnt.cards=4;const b=readCode(PFX+toB64(JSON.stringify(a)));return b.done[1]&&b.cnt.cards===4&&b.version===1;})()'),true);
});
test('codes corrompus et format futur refusés',()=>{
  assert.equal(run(state+codec,'!readCode("CAVALE1:invalide")&&!readCode(PFX+toB64("{}"))&&!readCode(PFX+toB64(JSON.stringify({...blank(),version:99})))'),true);
});
test('simulateur : les huit fins restent accessibles',()=>{
  const sim=part('function simulate(s){','function bestGap(s)');
  const n=run(sim,'(()=>{const ids=new Set();for(const rel of [1,3,4])for(const broke of [0,1])for(const sav of [0,1,2])for(const pj of [0,2])for(const pl of [0,2])for(const mendez of ["deal","shoot"])for(const br of ["swim","nosurr"])for(const exit of [0,1])for(const tw of ["down","defend"])ids.add(simulate({rel,broke,sav,pj,pl,mendez,br,exit,tw}));return ids.size})()');
  assert.equal(n,8);
});
test('recherche : conditions des fins masquées sauf choix explicite',()=>{
  const search=part('function doSearch(){','function openSearch()');
  const source='const IDX=[{k:"Fin",t:"Fin (spoiler)",d:"",spoilerTitle:"Titre secret",spoilerDetail:"Condition secrète",s:"fin"}];IDX.norm=s=>s;const S={reveal:false};const elements={"#q":{value:"fin"},"#sres":{}};const $=s=>elements[s];const esc=s=>s;'+search;
  assert.equal(run(source,'doSearch();!elements["#sres"].innerHTML.includes("Condition secrète")&&!elements["#sres"].innerHTML.includes("Titre secret")'),true);
  assert.equal(run(source,'S.reveal=true;doSearch();elements["#sres"].innerHTML.includes("Condition secrète")'),true);
});
test('navigation : résultat de recherche autorisé malgré le masquage',()=>{
  assert.ok(html.includes('body.hidedone:not(.mission-filter-override) .ml li.done:not(.search-target)'));
  const go=part('function go(v,seg,id){','window.addEventListener("hashchange"');
  const source='const S={hide:true};const location={hash:"#missions"};const el={hidden:false,classList:new Set(["done"]),closest:()=>null};el.classList.contains=el.classList.has.bind(el.classList);const document={getElementById:()=>el};const requestAnimationFrame=()=>{};function clearSearchTarget(){}function show(){}function setSeg(){}function updateMissionFilters(){}'+go;
  assert.equal(run(source,'go("missions","story","m1");el.classList.has("search-target")'),true);
});
test('navigation : filtre boutique réinitialisé si cible cachée',()=>{
  const go=part('function go(v,seg,id){','window.addEventListener("hashchange"');
  const source='const S={hide:false};const location={hash:"#boutiques"};const el={hidden:true,closest:()=>null};const input={value:"filtre"};const $=()=>input;const document={getElementById:()=>el};const requestAnimationFrame=()=>{};let calls=0;function filterShops(){calls++;el.hidden=false}function toast(){}function clearSearchTarget(){}function show(){}function setSeg(){}'+go;
  assert.equal(run(source,'go("boutiques","clo","c0-0");input.value===""&&calls===1&&!el.hidden'),true);
});

test('missions : statut explicite prioritaire et missions communes visibles',()=>{
  const fn=part('function missionMatches(','function activeMissionPane()');
  assert.equal(run(fn,'missionMatches(true,"J","complete","J",true)'),true);
  assert.equal(run(fn,'missionMatches(true,"J","default","all",true)'),false);
  assert.equal(run(fn,'missionMatches(false,"JL","remaining","L",false)'),true);
  assert.equal(run(fn,'missionMatches(false,"L","all","J",false)'),false);
});
test('collections : compter les objectifs atteints sans dépasser le total',()=>{
  const fn=part('function collectionProgress(','function updateCollections()');
  const src='const CNT=[["a","A",3,5],["b","B",2,4],["c","C",5,5]];'+fn;
  assert.equal(run(src,'collectionProgress({cnt:{a:5,b:1,c:5}}).complete'),2);
  assert.equal(run(src,'collectionProgress({cnt:{}}).total'),3);
});

test('boutiques : recherche multiterme insensible aux accents',()=>{
  const fn=part('function normalizeSearch(','function filterShops()');
  assert.equal(run(fn,'matchesSearch("Épicerie de Léonida","leonida EPICERIE")'),true);
  assert.equal(run(fn,'matchesSearch("Ocean Beach","ocean nola")'),false);
});
test('migration : thème et paramètres du simulateur invalides sécurisés',()=>{
  assert.equal(run(state,'clean({done:{"1":true},theme:"dark",sim:{rel:9,mendez:"invalid",pj:2}}).theme'),"dark");
  assert.equal(run(state,'clean({sim:{rel:9,pj:2}}).sim.rel'),4);
  assert.equal(run(state,'clean({sim:{rel:9,pj:2}}).sim.pj'),2);
  assert.equal(run(state,'clean({theme:"invalid"}).theme'),"auto");
});
test('recherche globale : la catégorie limite les résultats',()=>{
  const search=part('function doSearch(){','function openSearch()');
  const source='const IDX=[{k:"Mission",t:"Nola mission",d:"",s:"nola",v:"missions"},{k:"Boutique",t:"Nola boutique",d:"",s:"nola",v:"boutiques"}];IDX.norm=s=>s;const S={reveal:false};const elements={"#q":{value:"nola"},"#sres":{},"#searchCount":{},"#searchCategory":{value:"boutiques"}};const $=s=>elements[s];const esc=s=>s;'+search;
  assert.equal(run(source,'doSearch();elements["#sres"].innerHTML.includes("Nola boutique")&&!elements["#sres"].innerHTML.includes("Nola mission")'),true);
});

test('sauvegarde illisible et clés réservées : traitement sûr',()=>{
  assert.equal(run(state,'parseState("not-json")===null&&parseState(null)===null'),true);
  assert.equal(run(state,'(()=>{const s=clean(JSON.parse(\'{"done":{"constructor":true,"__proto__":true,"1":true},"cnt":{"constructor":4,"cards":2}}\'));return Object.keys(s.done).join(",")==="1"&&Object.keys(s.cnt).join(",")==="cards"})()'),true);
});
