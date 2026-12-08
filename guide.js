
(function(){
'use strict';
const data=window.EDEN_GUIDE;
const el=id=>document.getElementById(id);
const tr=()=>data[select.value];
const src=()=>translations[select.value];
const canon=['Liberazione','Padroni gentili','Tutore','Errori corretti','Divario crescente','Deriva','Allarme e freno','Arma','La macchina comanda'];
const routePoints=[
[[1,1],[1,1.08],[1,1.16],[1,1.26],[1,1.36],[1,1.43],null],
[[1,1],[1,1.10],[1,1.25],[1,1.44],[1,1.75],[1,2],[1,2]],
[[1,1],[.83,.98],[.62,.93],[.30,.84],[.15,.62],[0,.25],[0,0]],
[[1,1],[1,1],[1.08,1.04],[1.34,1.13],[1.72,1.30],[1.90,1.78],[2,2]]];
const colors=['#94601e','#ad353c','#24694a','#6244a0'];
const dates=['2026-12-08','2027-06-08','2027-12-08','2028-12-08','2029-12-08','2031-12-08','2036-12-08'];
const sources=['https://www.ilo.org/resource/news/one-four-jobs-risk-being-transformed-genai-new-ilo%E2%80%93nask-global-index-shows','https://www.oecd.org/en/publications/2026/12/oecd-economic-outlook-volume-2026-issue-2_a0662bef/full-report/adopting-artificial-intelligence-from-technological-promise-to-economic-gains_0eaa0e7c.html','https://ec.europa.eu/eurostat/en/web/products-eurostat-news/w/ddn-20251103-1'];
let route=0,horizon=4;
const state={autonomy:90,control:'unknown',govern:'unknown',outcomes:'unknown'};
const fields=[['guide-control','control',['unknown','effective','lost'],'controlOpts'],['guide-power','govern',['unknown','shared','few'],'powerOpts'],['guide-outcomes','outcomes',['unknown','good','mixed','bad'],'outcomeOpts']];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
for(const [k,v] of Object.entries(data)){for(const field of ['title','intro','qual','note','direction','open','timeline','credits'])translations[k][field]=v[field]}
const previousShow=show;
show=function(n){previousShow(n);el('guide-example').textContent=tr().examples[n]};
const changeOptions=(node,values,labels,selected)=>{node.replaceChildren(...values.map((v,i)=>{const o=document.createElement('option');o.value=v;o.textContent=labels[i];return o}));node.value=String(selected)};
const localDate=i=>new Intl.DateTimeFormat(select.value,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(dates[i]+'T12:00:00Z'));
function classify(s){if(!['effective','lost'].includes(s.control)||!['good','mixed','bad'].includes(s.outcomes))return null;const col=s.control==='lost'?2:s.govern==='shared'?0:s.govern==='few'?1:null;return col===null?null:['good','mixed','bad'].indexOf(s.outcomes)*3+col}
const routeCell=p=>p?Math.round(p[1])*3+Math.round(p[0]):null;
const xy=p=>[57+108*p[0],42+77*p[1]];
function wrap(s){if(s.length<17||!s.includes(' '))return [s];const words=s.split(' ');let a='',b='';for(const w of words){if(!b&&(a+' '+w).trim().length<=17)a=(a+' '+w).trim();else b=(b+' '+w).trim()}return b?[a,b]:[a]}
function mapSvg(points,p,index,color){
 const t=src(),v=tr(),name=index===null?v.unknown:t.scenarios[index][0];let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 241" role="img" aria-label="'+esc(v.position+': '+name)+'"><defs><marker id="g-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10Z" fill="'+color+'"/></marker></defs>';
 for(let i=0;i<9;i++){const [x,y]=xy([i%3,Math.floor(i/3)]),lines=wrap(t.scenarios[i][0]);svg+='<rect x="'+(x-52)+'" y="'+(y-38)+'" width="104" height="73" rx="6" fill="'+['#dceee0','#dfe9f1','#f4e3de'][Math.floor(i/3)]+'" stroke="'+(i===index?color:'#b8c5c6')+'" stroke-width="'+(i===index?2:1)+'"/><text x="'+x+'" y="'+(y-22)+'" font-size="9.5" font-weight="650" font-family="system-ui,sans-serif" fill="#172e31" text-anchor="middle">'+lines.map((l,j)=>'<tspan x="'+x+'" dy="'+(j?11:0)+'">'+esc(l)+'</tspan>').join('')+'</text>'}
 const known=points.slice(0,horizon+1).filter(Boolean);if(known.length>1){let path=known.map((q,i)=>(i?'L':'M')+xy(q).join(' ')).join(' ');svg+='<path d="'+path+'" stroke="'+color+'" stroke-width="2.8" stroke-dasharray="4 3" fill="none" stroke-linecap="round" stroke-linejoin="round" '+(p&&Math.hypot(p[0]-1,p[1]-1)>.05?'marker-end="url(#g-arrow)"':'')+'/>'}
 const [sx,sy]=xy([1,1]);svg+='<circle cx="'+sx+'" cy="'+sy+'" r="4" fill="white" stroke="#293d44" stroke-width="1.5"/>';if(p){const [x,y]=xy(p);svg+='<circle cx="'+x+'" cy="'+y+'" r="6" fill="'+color+'" stroke="white" stroke-width="2"/>'}
 return svg+'</svg>';
}
function drawTime(){const v=tr(),t=src(),p=routePoints[route][horizon],i=routeCell(p);el('guide-premise').textContent=v.premises[route];el('guide-map').innerHTML=mapSvg(routePoints[route],p,i,colors[route]);el('guide-position').textContent=i===null?v.unknown:t.scenarios[i][0];el('guide-story').textContent=horizon===0?v.start:v.stories[route][horizon-1]}
function drawSim(){const v=tr(),t=src(),i=classify(state);el('guide-auto-value').textContent=state.autonomy+'/100';el('guide-power').disabled=state.control==='lost';el('guide-sim-result').textContent=i===null?v.unknown:t.scenarios[i][0];el('guide-sim-detail').textContent=i===null?v.missing:t.scenarios[i][1]+' '+v.examples[i];el('guide-export').disabled=false;if(i!==null)show(i)}
function fillSim(){for(const [id,key,values,label] of fields)changeOptions(el(id),values,tr()[label],state[key]);el('guide-auto').value=state.autonomy;drawSim()}
function setPreset(i){const presets=[{autonomy:100,control:'effective',govern:'shared',outcomes:'good'},{autonomy:100,control:'lost',govern:'unknown',outcomes:'good'},{autonomy:25,control:'effective',govern:'few',outcomes:'mixed'},{autonomy:90,control:'unknown',govern:'unknown',outcomes:'unknown'}];Object.assign(state,presets[i]);fillSim()}
function drawEvidence(){el('guide-evidence').replaceChildren(...tr().evidence.map((r,i)=>{const a=document.createElement('article'),label=document.createElement('b'),num=document.createElement('strong'),p=document.createElement('p'),link=document.createElement('a');label.textContent=r[0];num.textContent=r[1];p.textContent=r[2];link.textContent=r[3];link.href=sources[i];link.target='_blank';link.rel='noopener noreferrer';a.append(label,num,p,link);return a}))}
function renderGuide(){const v=tr();for(const id of ['timeTitle','timeIntro','noDate','simTitle','simIntro','auto','autoNote','simResult','simExplain','evidenceTitle','evidenceIntro','advanced','advancedNote'])el(id).textContent=v[id];for(const [id,k] of [['row-legend','rowLegend'],['routeLabel','route'],['dateLabel','date'],['positionLabel','position'],['controlLabel','control'],['powerLabel','power'],['outcomesLabel','outcomes'],['guide-export','export']])el(id).textContent=v[k];changeOptions(el('guide-route'),['0','1','2','3'],v.routeNames,route);changeOptions(el('guide-date'),dates.map((_,i)=>String(i)),dates.map((_,i)=>v.horizons[i]+' · '+localDate(i)),horizon);el('guide-presets').replaceChildren(...v.preset.map((s,i)=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.dataset.preset=i;b.onclick=()=>setPreset(i);return b}));fillSim();drawTime();drawEvidence();el('guide-example').textContent=v.examples[current]}
el('guide-route').onchange=e=>{route=Number(e.target.value);drawTime()};el('guide-date').onchange=e=>{horizon=Number(e.target.value);drawTime()};el('guide-auto').oninput=e=>{state.autonomy=Number(e.target.value);drawSim()};for(const [id,key] of fields)el(id).onchange=e=>{state[key]=e.target.value;drawSim()};
el('guide-export').onclick=()=>{const i=classify(state),payload={schema:'eden-simulation/0.3',kind:'SIMULATION',created:new Date().toISOString(),inputs:{...state},cell:i===null?null:canon[i],method:'noncompensatory-categorical-v1'};const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));a.href=url;a.download='eden-simulation.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
select.addEventListener('change',renderGuide);
render();renderGuide();
})();
