const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('atlas_pindare/index.html','utf8'),elements=new Map();
class Element{constructor(){this.checked=false;this.value='';this.style={};this.children=[];this.classList={toggle(){},add(){},remove(){}};}append(x){this.children.push(x);}addEventListener(name,fn){this[name]=fn;}setAttribute(){} }
for(const match of html.matchAll(/id="([^"]+)"/g))elements.set(match[1],new Element());
elements.get('basemapSelect').value='satellite';
const boxes=[...html.matchAll(/<input data-layer="([^"]+)"[^>]*>/g)].map(m=>{const e=new Element();e.dataset={layer:m[1]};e.checked=m[0].includes('checked');return e;});
const doc={getElementById:id=>elements.get(id),querySelectorAll:s=>s==='input[data-layer]'?boxes:[],querySelector:s=>boxes.find(e=>s.includes('"'+e.dataset.layer+'"')),createElement:()=>new Element(),body:new Element()};
class MockMap{constructor({style}){this.sources=new Map(Object.entries(style.sources));this.layers=style.layers.map(l=>structuredClone(l));this.handlers={};this.canvas={style:{}};}addControl(){}on(n,fn){(this.handlers[n]??=[]).push(fn);}addSource(id,s){assert(!this.sources.has(id));this.sources.set(id,s);}getSource(k){return this.sources.get(k);}addLayer(l){assert(!this.getLayer(l.id));this.layers.push(l);}getLayer(k){return this.layers.find(l=>l.id===k);}getLayoutProperty(k,v){return this.getLayer(k)?.layout?.[v];}setLayoutProperty(k,v,x){(this.getLayer(k).layout??={})[v]=x;}setPaintProperty(k,v,x){this.getLayer(k).paint[v]=x;}moveLayer(k){const l=this.getLayer(k);this.layers=this.layers.filter(l=>l.id!==k);this.layers.push(l);}fitBounds(b){this.lastBounds=b;}getCanvas(){return this.canvas;}queryRenderedFeatures(){return this.features||[];}resize(){} }
class Bounds{constructor(){this.coords=[];}extend(c){assert(c[0]>=-180&&c[0]<=180);this.coords.push(c);} }
let popups=0;
class Popup{constructor(){this.removed=false;popups++;}setLngLat(){return this;}setDOMContent(c){this.content=c;return this;}addTo(){return this;}remove(){if(!this.removed){popups--;this.removed=true;}}}
const fetches={};const context={document:doc,window:{},console,Map,Set,Number,String,Promise,setTimeout,fetch:async url=>{fetches[url]=(fetches[url]||0)+1;return{ok:true,json:async()=>JSON.parse(fs.readFileSync('atlas_pindare/'+url,'utf8'))};},maplibregl:{Map:MockMap,LngLatBounds:Bounds,Popup,NavigationControl:class{},ScaleControl:class{}}};vm.createContext(context);vm.runInContext(fs.readFileSync('atlas_pindare/js/map.js','utf8'),context);
(async()=>{
 await vm.runInContext("map.handlers.load[0]()",context);
 const map=context.window.pindareMap;
 assert(map.getLayer('sedes-main'));assert.equal(elements.get('municipioSelect').children.length,37);
 await vm.runInContext("Promise.all([setLayer('geologia',true),setLayer('geologia',true),setLayer('solos',true),setLayer('hidrografia',true)])",context);
 assert.equal(fetches['data/geologia.geojson'],1);assert.equal(map.getSource('geologia').data.features.length,7);assert.equal(map.getSource('solos').data.features.length,16);
 const sources=map.sources.size;vm.runInContext("setBasemap('osm')",context);assert.equal(map.sources.size,sources);assert.equal(map.getLayoutProperty('basemap-osm','visibility'),'visible');assert(map.getLayer('solos-fill'));
 vm.runInContext("setBasemap('satellite')",context);assert.equal(map.getLayoutProperty('basemap-osm','visibility'),'none');
 await vm.runInContext("setLayer('solos',false)",context);assert.equal(map.getLayoutProperty('solos-fill','visibility'),'none');await vm.runInContext("setLayer('solos',true)",context);assert.equal(fetches['data/solos.geojson'],1);
 const layerCount=map.layers.length;assert.equal(layerCount,new Set(map.layers.map(l=>l.id)).size);
 map.features=[{source:'municipios',properties:{nome:'Teste',codigo:'1'}},{source:'bacia',properties:{area_km2:40434}},{source:'geologia',properties:{unidade:'Itapecuru'}}];const event={point:{x:1,y:1},lngLat:{lng:-46,lat:-4}};
 map.handlers.click[0](event);assert.equal(popups,1);map.handlers.click[0](event);assert.equal(popups,1);
 const popup=vm.runInContext('activePopup',context);assert(popup.content.children[1].innerHTML.includes('Itapecuru'));
 popup.content.children[0].value='municipios';popup.content.children[0].onchange();assert(popup.content.children[1].innerHTML.includes('Teste'));
 assert(!html.includes('appbaciamearim'));for(const m of html.matchAll(/(?:src|href)="((?:js|css)\/[^"?]+)/g))assert(fs.existsSync('atlas_pindare/'+m[1]),m[1]);
 console.log('PASS: carregamento, 37 municípios, sete camadas, fetch deduplicado, troca de mapas-base, visibilidade, cache, popup único e seletor de feição.');
})().catch(e=>{console.error(e);process.exit(1);});
