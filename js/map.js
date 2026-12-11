// Mapas-base rasterizados mantidos DENTRO DO MESMO estilo MapLibre.
// Assim, a troca do mapa-base não usa map.setStyle(), que removeria todas
// as fontes e camadas GeoJSON do Atlas. Alternamos apenas a visibilidade
// das duas camadas raster, preservando Municípios, Sedes, Rios e demais temas.
const BASE_STYLE = {
  version: 8,
  sources: {
    esriWorldImagery: {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: 'Tiles &copy; Esri — World Imagery'
    },
    osmStandard: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      maxzoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }
  },
  layers: [
    {
      id: 'basemap-satellite',
      type: 'raster',
      source: 'esriWorldImagery',
      layout: { visibility: 'visible' }
    },
    {
      id: 'basemap-osm',
      type: 'raster',
      source: 'osmStandard',
      layout: { visibility: 'none' }
    }
  ]
};

function setBasemap(name) {
  const satelliteVisible = name === 'satellite';
  const osmVisible = name === 'osm';

  if (map.getLayer('basemap-satellite')) {
    map.setLayoutProperty(
      'basemap-satellite',
      'visibility',
      satelliteVisible ? 'visible' : 'none'
    );
  }

  if (map.getLayer('basemap-osm')) {
    map.setLayoutProperty(
      'basemap-osm',
      'visibility',
      osmVisible ? 'visible' : 'none'
    );
  }

  // As camadas de referência continuam acima dos temas e do mapa-base.
  raiseReferenceLayers();
}

'use strict';
const GEO_COLORS={'Coberturas Lateríticas Maturas':'#f9db97','Codó':'#ecfeca','Depósitos Aluvionares':'#fff4d3','Depósitos de pântanos e mangues':'#faf8d8','Depósitos flúvio-lagunares':'#f5f590','Ipixuna':'#c8d1a6','Itapecuru':'#b8d1bd'};
const SOIL_COLORS={'AGUA':'#0085fc','ARGISSOLO AMARELO':'#f6d6d2','ARGISSOLO VERMELHO-AMARELO':'#ffb893','GLEISSOLO HÁPLICO':'#c1dff1','GLEISSOLO MELÂNICO':'#7efbfb','GLEISSOLO TIOMÓRFICO':'#7bb2d5','LATOSSOLO AMARELO':'#ffd674','LATOSSOLO VERMELHO-AMARELO':'#fadab6','LUVISSOLO CRÔMICO':'#dfa72b','LUVISSOLO HÁPLICO':'#ddc023','NEOSSOLO FLÚVICO':'#f1efe3','NEOSSOLO LITÓLICO':'#a7a6a6','NEOSSOLO QUARTZARÊNICO':'#fefd8c','PLINTOSSOLO ARGILÚVICO':'#f59dd3','PLINTOSSOLO HÁPLICO':'#dfc7d3','PLINTOSSOLO PÉTRICO':'#f3bcd4'};
const LYR_COLORS = {
  geologia: {
    'Barreiras':'#ffce27','Coberturas Lateríticas Imaturas':'#fbeaa1','Coberturas Lateríticas Maturas':'#f9db97',
    'Codó':'#ecfeca','Corda':'#56b560','Depósitos Aluvionares':'#fff4d3','Depósitos colúvio-eluviais':'#ffe083',
    'Depósitos de pântanos e mangues':'#faf8d8','Depósitos flúvio-lagunares':'#f5f590','Grajaú':'#b6e1ba',
    'Ipixuna':'#c8d1a6','Itapecuru':'#b8d1bd','Mosquito':'#00e1fe','Rosário':'#ff978e','Sambaíba, Grupo Balsas':'#b8cebd'
  },
  relevo: {
    'Baixos platôs':'#7c0034','Baixos platôs dissecados':'#9f8315','Degraus estruturais e rebordos erosivos':'#e1afc7',
    'Domínio de colinas dissecadas e de morros baixos':'#49fb30','Domínio de morros e de serras baixas':'#00e7b9',
    'Domínios de colinas amplas e suaves':'#d7fdcc','Inselbergs e outros relevos residuais':'#eb8cfc','Planaltos':'#cf640e',
    'Planícies fluviais ou flúvio-lacustres':'#fffecc','Planícies flúvio-marinhas':'#9dbfc5',
    'Superfícies aplainadas retocadas ou degradadas':'#eae6f0','Vales encaixados':'#9e5978'
  },
  hipsometria: {
    '0 - 78,12':'#007210','78,13 - 170,07':'#88b721','170,08 - 251,20':'#fefd32',
    '251,21 - 335,03':'#ffab1f','335,04 - 686,58':'#ff3f08'
  },
  solos: {
    'Argissolo Amarelo':'#f6d6d2','Argissolo Vermelho':'#f89592','Argissolo Vermelho-Amarelo':'#ffb893',
    'Gleissolo Haplico':'#c1dff1','Gleissolo Melanico':'#7efbfb','Gleissolo Tiomorfico':'#7bb2d5',
    'Latossolo Amarelo':'#ffd674','Latossolo Vermelho':'#f9c695','Latossolo Vermelho-Amarelo':'#fadab6',
    'Luvissolo Cromico':'#dfa72b','Luvissolo Háplico':'#ddc023','Neossolo Flúvico':'#f1efe3',
    'Neossolo Litólico':'#a7a6a6','Neossolo Quartzarênico':'#fefd8c','Nitossolo Vermelho':'#bb4d09',
    'Plintossolo Argilúvico':'#f59dd3','Plintossolo Haplico':'#dfc7d3','Plintossolo Petrico':'#f3bcd4',
    'Vertissolo Ebanico':'#97a086','Água':'#0085fc'
  },
  geodiversidade: {
    'DCDL':'#eac792','DCDLi':'#f2d0a3','DCGR2salc':'#ff9554','DCSR':'#fbefcc','DCT':'#fee05a',
    'DCa':'#fdf0c8','DCfl':'#fffcdb','DCm':'#ffecd1','DSVMPae':'#a3b487','DSVMPaef':'#dbe5c4',
    'DSVMPasaf':'#7ec358','DSVMPsabc':'#68a555','DVMba':'#0061b5'
  },
  aptidao: {'B/A':'#4afb30','B/P':'#eae92d','N/R':'#bfbfbf','R/A':'#ff2b06','R/P':'#fffecc'}
};


const defs={
 bacia:{url:'limite_bacia',title:'Bacia do Rio Pindaré',kind:'boundary',color:'#14532d'},
 municipios:{url:'municipios_bacia',title:'Municípios',kind:'boundary',color:'#394a42'},
 sedes:{url:'sedes_municipais',title:'Sedes municipais',kind:'point',color:'#173126'},
 rios_principais:{url:'rio_pindare',title:'Rio Pindaré',kind:'line',color:'#06b6d4',width:2},
 massas_agua:{url:'Lagos_Pindaré',title:'Massas de água',kind:'polygon',color:'#2f9ed6',lineColor:'#126b9b'},
 relevo:{url:'relevo',title:'Relevo',kind:'theme',field:'classe',colors:LYR_COLORS.relevo},
 hipsometria:{url:'hipsometria',title:'Hipsometria',kind:'theme',field:'classe',colors:LYR_COLORS.hipsometria},
 geodiversidade:{url:'geodiversidade',title:'Geodiversidade',kind:'theme',field:'cod_unigeo',colors:LYR_COLORS.geodiversidade},
 terras_indigenas:{url:'terras_indigenas',title:'Terras Indígenas',kind:'polygon',color:'#c2410c',lineColor:'#9a3412'},
 ucs:{url:'unidades_conservacao',title:'Unidades de Conservação',kind:'polygon',color:'#15803d',lineColor:'#166534'},
 aptidao:{url:'aptidao_agricola',title:'Aptidão agrícola',kind:'theme',field:'classe',colors:{...LYR_COLORS.aptidao,'Sem classificação':'#b8c2bb'}},
 hidrografia:{url:'hidrografia',title:'Rede hidrográfica',kind:'line',color:'#37b9f0'},
 geologia:{url:'geologia',title:'Geologia',kind:'theme',field:'unidade',colors:GEO_COLORS},
 solos:{url:'solos',title:'Solos',kind:'theme',field:'ordem',colors:SOIL_COLORS},
 potencialidades:{url:'potencialidades',title:'Potencialidades',kind:'point',color:'#c44d25'}
};
const state=Object.fromEntries([...document.querySelectorAll('input[data-layer]')].map(x=>[x.dataset.layer,x.checked]));
const dataCache=new Map(), dataPromises=new Map(), additions=new Map(), categoryValues={}, clickable=new Set();
let activePopup, baciaBounds, ready=false, opacity=.62, pending=0;
const escapeHtml=v=>String(v??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=v=>Number.isFinite(Number(v))?Number(v).toLocaleString('pt-BR',{maximumFractionDigits:2}):'—';
const errorBox=document.getElementById('mapError'),errorText=document.getElementById('mapErrorText'),loading=document.getElementById('loading');
function report(message){errorText.textContent=message;errorBox.classList.remove('hidden');}
function busy(delta){pending+=delta;loading.classList.toggle('hidden',pending<=0);loading.textContent='Carregando camadas…';}
function bounds(gj){const b=new maplibregl.LngLatBounds();function walk(c){if(typeof c?.[0]==='number')b.extend(c.slice(0,2));else c?.forEach(walk);}gj.features.forEach(f=>walk(f.geometry?.coordinates));return b;}
async function getData(key){
 if(dataCache.has(key))return dataCache.get(key);
 if(dataPromises.has(key))return dataPromises.get(key);
 const promise=(async()=>{busy(1);try{const response=await fetch('data/'+defs[key].url+'.geojson?v=pindare-2');if(!response.ok)throw Error(`${defs[key].title}: HTTP ${response.status}. Confira o arquivo na pasta data/.`);const gj=await response.json();if(gj.type!=='FeatureCollection'||!Array.isArray(gj.features))throw Error('GeoJSON inválido: '+key);if(defs[key].kind==='theme')for(const f of gj.features){f.properties??={};if(f.properties[defs[key].field]==null||f.properties[defs[key].field]==='')f.properties[defs[key].field]='Sem classificação';}dataCache.set(key,gj);return gj;}finally{busy(-1);dataPromises.delete(key);}})();dataPromises.set(key,promise);return promise;
}
let map;
try{map=new maplibregl.Map({container:'map',style:BASE_STYLE,center:[-45.9,-3.8],zoom:6,attributionControl:true});}
catch(error){report('O navegador não conseguiu iniciar o mapa. Confira a disponibilidade de WebGL e a aceleração gráfica. '+error.message);throw error;}
window.pindareMap=map;
map.addControl(new maplibregl.NavigationControl(),'top-right');map.addControl(new maplibregl.ScaleControl({unit:'metric'}),'bottom-right');
map.on('error',e=>{console.warn('[Atlas Pindaré]',e.error);if(e.sourceId&&defs[e.sourceId])report('Falha ao desenhar '+defs[e.sourceId].title+'. Consulte os detalhes no console.');});
function ids(key){return ['theme','boundary','polygon'].includes(defs[key].kind)?[key+'-fill',key+'-line']:[key+'-main'];}
function raiseReferenceLayers(){if(!map)return;['bacia-fill','municipios-fill','municipios-line','bacia-line','sedes-main'].forEach(id=>{if(map.getLayer(id))map.moveLayer(id);});}
function colorExpression(field,values,colors){if(!values.length)return '#b8c2bb';return ['match',['to-string',['coalesce',['get',field],'']],...values.flatMap(v=>[v,colors[v]||'#b8c2bb']),'#b8c2bb'];}
async function addLayer(key){
 const d=defs[key],gj=await getData(key);if(map.getSource(key))return;
 map.addSource(key,{type:'geojson',data:gj,tolerance:0});const visibility=state[key]?'visible':'none';
 const add=(suffix,type,paint)=>map.addLayer({id:key+suffix,type,source:key,layout:{visibility},paint});
 if(d.kind==='theme'){
  const values=[...new Set(gj.features.map(f=>String(f.properties[d.field]??'')).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));categoryValues[key]=values;
  add('-fill','fill',{'fill-color':colorExpression(d.field,values,d.colors),'fill-opacity':opacity});
  add('-line','line',{'line-color':'#685b47','line-width':.45,'line-opacity':.5});clickable.add(key+'-fill');
 }else if(d.kind==='polygon'){
  add('-fill','fill',{'fill-color':d.color,'fill-opacity':opacity});add('-line','line',{'line-color':d.lineColor||d.color,'line-width':1.1});clickable.add(key+'-fill');
 }else if(d.kind==='boundary'){
  add('-fill','fill',{'fill-color':d.color,'fill-opacity':.012});
  add('-line','line',{'line-color':d.color,'line-width':key==='bacia'?2.6:1,'line-opacity':.95});clickable.add(key+'-fill');
 }else if(d.kind==='point'){
  add('-main','circle',{'circle-radius':['interpolate',['linear'],['zoom'],5,4,10,7],'circle-color':d.color,'circle-stroke-color':'#fff','circle-stroke-width':1.7});clickable.add(key+'-main');
 }else{
  add('-main','line',{'line-color':d.color,'line-width':['interpolate',['linear'],['zoom'],5,(d.width||.5),10,(d.width?3:1.3),14,(d.width?5:2)],'line-opacity':.85});clickable.add(key+'-main');
 }
 raiseReferenceLayers();
}
async function setLayer(key,on){state[key]=on;document.querySelector(`input[data-layer="${key}"]`).checked=on;if(!ready)return;
 try{if(on&&!map.getSource(key)){if(!additions.has(key))additions.set(key,addLayer(key).finally(()=>additions.delete(key)));await additions.get(key);}ids(key).forEach(id=>{if(map.getLayer(id))map.setLayoutProperty(id,'visibility',state[key]?'visible':'none');});raiseReferenceLayers();legend();}
 catch(error){state[key]=false;document.querySelector(`input[data-layer="${key}"]`).checked=false;console.error(error);report(error.message);}
}
function legend(){let html='';for(const[key,d]of Object.entries(defs)){if(!state[key])continue;html+=`<div class="legend-title">${escapeHtml(d.title)}</div>`;
 if(d.kind==='theme')html+=(categoryValues[key]||[]).map(v=>`<div class="legend-item"><i class="swatch" style="background:${d.colors[v]||'#b8c2bb'}"></i><span>${escapeHtml(v)}</span></div>`).join('');
 else html+=`<div class="legend-item"><i class="${d.kind==='line'||d.kind==='boundary'?'line-swatch':'swatch'}" style="background:${d.color}"></i><span>${escapeHtml(d.title)}</span></div>`;
 }document.getElementById('legendContent').innerHTML=html;document.getElementById('legendPanel').classList.toggle('hidden',!html);}
function popupRows(key,p){switch(key){case'bacia':return [['Área (campo area_km2)',number(p.area_km2)+' km²'],['Curso principal',p.curso_prin],['Bacia de referência',p.suprabacia]];case'municipios':return [['Município',p.nome],['Código IBGE',p.codigo]];case'sedes':return [['Município',p.nome],['Código IBGE',p.codigo],['UF',p.uf?.toUpperCase()]];case'rios_principais':return [['Curso principal',p.nome||'Rio Pindaré'],['Comprimento informado',p.comprimento_m?number(p.comprimento_m)+' m':'—']];case'massas_agua':return [['Nome',p.nome||'Não informado'],['Tipo',p.tipotrecho],['Regime',p.regime],['Salinidade',p.salinidade]];case'relevo':return [['Classe',p.classe]];case'hipsometria':return [['Classe altimétrica',p.classe],['Área da feição na bacia',number(p.area_recorte_km2)+' km²']];case'geodiversidade':return [['Código',p.cod_unigeo],['Unidade',p.unigeo],['Domínio',p.dominio],['Relevo',p.relevo]];case'terras_indigenas':return [['Nome',p.nome],['Etnia',p.etnia],['Fase',p.fase],['Superfície informada na origem',p.superficie_ha?number(p.superficie_ha)+' ha':'—']];case'ucs':return [['Nome',p.nome_estadual||p.nome_federal||p.nome],['Categoria',p.categoria],['Grupo',p.grupo],['Esfera',p.esfera],['Ano de criação',p.ano_criacao]];case'aptidao':return [['Classe',p.classe],['Área da feição na bacia',number(p.area_recorte_km2)+' km²']];case'geologia':return [['Unidade',p.unidade]];case'solos':return [['Classe',p.ordem]];case'hidrografia':return [['Nome',p.nome||'Não informado na base']];case'potencialidades':return [['Local',p.nome]];default:return[];}}
map.on('click',e=>{
 const layers=[...clickable].filter(id=>map.getLayer(id)&&map.getLayoutProperty(id,'visibility')!=='none');if(!layers.length)return;
 const features=map.queryRenderedFeatures(e.point,{layers}),available=[...new Set(features.map(f=>f.source))];
 if(!available.length){activePopup?.remove();return;}
 const priority=k=>k==='sedes'||k==='potencialidades'?0:k==='municipios'?80:k==='bacia'?90:10;
 available.sort((a,b)=>priority(a)-priority(b));let selected=available[0];
 const content=document.createElement('div'),select=document.createElement('select');select.className='select';select.setAttribute('aria-label','Selecionar camada consultada');available.forEach(k=>{const o=document.createElement('option');o.value=k;o.textContent=defs[k].title;select.append(o);});
 const body=document.createElement('div');function render(){const feature=features.find(f=>f.source===selected),p=feature.properties||{};body.innerHTML=`<h3 class="popup-title">${escapeHtml(p.nome||p.nome_estadual||p.nome_federal||defs[selected].title)}</h3><div class="popup-table">${popupRows(selected,p).map(([a,b])=>`<span>${escapeHtml(a)}</span><strong>${escapeHtml(b)}</strong>`).join('')}</div>`;}
 if(available.length>1){content.append(select);select.onchange=()=>{selected=select.value;render();};}content.append(body);render();activePopup?.remove();activePopup=new maplibregl.Popup({maxWidth:'360px',offset:10}).setLngLat(e.lngLat).setDOMContent(content).addTo(map);
});
map.on('mousemove',e=>{const layers=[...clickable].filter(id=>map.getLayer(id)&&map.getLayoutProperty(id,'visibility')!=='none');map.getCanvas().style.cursor=layers.length&&map.queryRenderedFeatures(e.point,{layers}).length?'pointer':'';});
map.on('load',async()=>{ready=true;setBasemap(document.getElementById('basemapSelect').value);try{const basin=await getData('bacia');baciaBounds=bounds(basin);map.fitBounds(baciaBounds,{padding:45,duration:0});await Promise.all(Object.keys(state).filter(k=>state[k]).map(k=>setLayer(k,true)));const gj=await getData('municipios'),sel=document.getElementById('municipioSelect');gj.features.slice().sort((a,b)=>a.properties.nome.localeCompare(b.properties.nome,'pt-BR')).forEach(f=>{const o=document.createElement('option');o.value=f.properties.codigo;o.textContent=f.properties.nome;sel.append(o);});}catch(error){report(error.message);}});
document.querySelectorAll('input[data-layer]').forEach(el=>el.addEventListener('change',()=>setLayer(el.dataset.layer,el.checked)));
document.getElementById('basemapSelect').onchange=e=>{if(ready)setBasemap(e.target.value);};
document.getElementById('thematicOpacity').oninput=e=>{opacity=Number(e.target.value)/100;Object.keys(defs).filter(k=>['theme','polygon'].includes(defs[k].kind)).forEach(k=>{if(map.getLayer(k+'-fill'))map.setPaintProperty(k+'-fill','fill-opacity',opacity);});};
document.getElementById('homeBtn').onclick=()=>{if(baciaBounds)map.fitBounds(baciaBounds,{padding:45});};
document.getElementById('zoomMunicipioBtn').onclick=async()=>{const code=document.getElementById('municipioSelect').value;if(!code)return;try{const gj=await getData('municipios'),f=gj.features.find(x=>String(x.properties.codigo)===code);if(f)map.fitBounds(bounds({features:[f]}),{padding:55});}catch(error){report(error.message);}};
document.getElementById('menuBtn').onclick=()=>{document.getElementById('sidebar').classList.toggle('closed');document.body.classList.toggle('sidebar-closed');setTimeout(()=>map.resize(),280);};
