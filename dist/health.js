/* Dashboard view. Existing P03/P04 scores are displayed, never recalculated.
   Inspired by the multi-window trends and detailed metric views of
   https://github.com/andreugordillovazquez/health-dashboard (MIT). */
(function(root){
'use strict';
const val=x=>typeof x==='number'&&Number.isFinite(x)?x:null;
const number=(x,d=0)=>val(x)===null?'—':x.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const unbox=x=>val(x?.value??x);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateLabel=x=>/^\d{4}-\d{2}-\d{2}$/.test(x||'')?x.slice(8,10)+'/'+x.slice(5,7):/^\d{4}-\d{2}$/.test(x||'')?x.slice(5,7)+'/'+x.slice(2,4):'—';
const defs=[
 ['FCR','FC de repouso','bpm',0,'#ff9c91','Frequência cardíaca em repouso. Compare com sua linha de base.'],
 ['VFC_SDNN','VFC · SDNN','ms',1,'#66d9cb','Variabilidade da frequência cardíaca; valores variam com recuperação e condições de medida.'],
 ['sleep_h','Sono','h',1,'#a9adff','Duração do sono registrada.'],
 ['VO2','VO₂ máximo','mL/kg/min',1,'#baff83','Aptidão cardiorrespiratória estimada pelo Apple Watch.'],
 ['SpO2','SpO₂','%',1,'#7bd8ff','Saturação periférica de oxigênio registrada.'],
 ['FR','Frequência respiratória','rpm',1,'#a1d9ff','Respirações por minuto.'],
 ['steps','Passos','passos',0,'#edca76','Passos registrados no período.'],
 ['exercise_min','Exercício','min',0,'#efaf7e','Minutos de exercício registrados.'],
 ['SRF','SRF · Recuperação','/100',0,'#baff83','Score de Recuperação Fisiológica.'],
 ['IEF_H','IEF-H · Estresse histórico','/100',0,'#f0aa79','Índice estimado de estresse fisiológico histórico; não é diagnóstico.'],
 ['IEF_A','IEF-A · Estresse agudo','/100',0,'#f4cf85','Índice estimado de estresse fisiológico agudo; não é diagnóstico.'],
 ['IAA','IAA · Ansiedade estimada','/100',0,'#c6afff','Estimativa fisiológica, não mede ansiedade clínica.'],
 ['SSB','SSB 2.0 · Saúde biométrica','/100',0,'#baff83','Score composto do P03; resultados parciais não equivalem aos completos.'],
 ['ICD','ICD · Completude','/100',0,'#7bd8ff','Índice de Completude dos Dados, não é um score clínico.'],
 ['EC','EC · Eficiência cardiovascular','',3,'#baff83','Eficiência cardiovascular calculada na fonte P03.'],
 ['EC2_estabilizada','EC2 · Eficiência estabilizada','',3,'#66d9cb','Eficiência estimada após a adaptação inicial ao exercício.'],
 ['RC1','RC1 · Recuperação em 1 min','bpm',0,'#ff9c91','Redução registrada da frequência cardíaca após um minuto.'],
 ['VEP','VEP · Modelo P03','',2,'#a9adff','Indicador de desempenho do P03, mostrado conforme fonte.'],
 ['DC','DC · Desacoplamento','%',1,'#f4cf85','Desacoplamento cardíaco em janelas comparáveis, quando válido.']
];
const byKey=Object.fromEntries(defs.map(x=>[x[0],x]));
const metrics=(d,k)=>unbox(d?.last_metrics?.[k]??d?.indicators?.[k]??d?.[k]);
const monthValue=(m,k)=>unbox(k==='VO2'?m?.VO2_mediana:m?.[k]??m?.indicadores_medios?.[k]);
function normalized(data){
 const map=new Map();
 for(const d of Array.isArray(data?.trends?.daily)?data.trends.daily:[])if(/^\d{4}-\d{2}-\d{2}$/.test(d?.day))map.set(d.day,d);
 const current=data?.current||{},k=current.referenceDate,m=current.metrics||{};
 if(/^\d{4}-\d{2}-\d{2}$/.test(k||'')&&!map.has(k))map.set(k,{day:k,last_metrics:{FCR:unbox(m.resting_hr),VFC_SDNN:unbox(m.hrv),SpO2:unbox(m.spo2),sleep_h:unbox(m.sleep)===null?null:unbox(m.sleep)/60}});
 const daily=[...map.values()].sort((a,b)=>a.day.localeCompare(b.day));
 const months=Object.entries(data?.trends?.months||{}).filter(([k,v])=>/^\d{4}-\d{2}$/.test(k)&&v&&typeof v==='object').sort(([a],[b])=>a.localeCompare(b));
 return {daily,months};
}
function rangeDays(rows,range){if(!rows.length||range==='all')return rows;const last=Date.parse(rows.at(-1).day+'T12:00:00Z');return rows.filter(x=>Date.parse(x.day+'T12:00:00Z')>=last-(Number(range)-1)*86400000)}
function points(rows,k,monthly){return rows.map(x=>monthly?{date:x[0],value:monthValue(x[1],k),status:x[1]?.[k]?.status??x[1]?.status}:{date:x.day,value:metrics(x,k),status:x.indicators?.[k]?.status})}
function mean(arr){const a=arr.filter(x=>val(x)!==null);return a.length?a.reduce((s,x)=>s+x,0)/a.length:null}
function delta(a,b){return val(a)===null||val(b)===null?null:a-b}
function chartHtml(id,ps,key){const def=byKey[key],v=ps.filter(p=>p.value!==null),last=v.at(-1),prev=v.at(-2);
 return '<article class="hd-chart panel"><div class="hd-chart-head"><div><span class="hd-overline">'+esc(def[1])+'</span><div class="hd-value">'+number(last?.value,def[3])+' <small>'+esc(def[2])+'</small></div></div><span class="hd-tag">'+(v.length?esc(dateLabel(last.date)):'Sem dados')+'</span></div>'+
 (prev&&last?'<p class="hd-change">Variação vs. registro anterior: '+(delta(last.value,prev.value)>0?'+':'')+number(delta(last.value,prev.value),def[3])+' '+esc(def[2])+'</p>':'<p class="hd-change">'+(v.length?'Apenas '+v.length+' registro válido':'Sem medições válidas neste recorte')+'</p>')+
 '<canvas id="'+id+'" class="hd-canvas" role="img" aria-label="Histórico de '+esc(def[1])+'"></canvas>'+
 '<details class="hd-data"><summary>Valores e interpretação</summary><p>'+esc(def[5])+'</p><div class="hd-table-scroll"><table><thead><tr><th>Data</th><th>Valor</th><th>Qualidade</th></tr></thead><tbody>'+ps.slice().reverse().map(p=>'<tr><td>'+esc(p.date)+'</td><td>'+number(p.value,def[3])+'</td><td>'+esc(p.status?String(p.status).replaceAll('_',' '):p.value===null?'Sem dado':'Registrado')+'</td></tr>').join('')+'</tbody></table></div></details></article>';
}
function draw(canvas,ps,key){
 if(!canvas)return;const dpr=Math.min(devicePixelRatio||1,2),w=Math.max(260,canvas.clientWidth),h=146;canvas.width=w*dpr;canvas.height=h*dpr;const c=canvas.getContext('2d');c.scale(dpr,dpr);const def=byKey[key],valid=ps.filter(p=>p.value!==null),color=def[4];c.font='11px system-ui';c.fillStyle='#b4c3c1';
 if(!valid.length){c.textAlign='center';c.fillText('Nenhum dado disponível',w/2,74);return}
 let min=Math.min(...valid.map(p=>p.value)),max=Math.max(...valid.map(p=>p.value));if(def[2]==='/100'){min=0;max=100}else{let span=max-min||Math.max(Math.abs(max)*.08,1);min-=span*.16;max+=span*.16}
 const x=i=>36+(w-48)*(ps.length===1?.5:i/(ps.length-1)),y=v=>10+(h-38)*(1-(v-min)/(max-min||1));c.textAlign='right';
 for(let j=0;j<=3;j++){const v=min+(max-min)*j/3,z=y(v);c.strokeStyle='#ffffff18';c.beginPath();c.moveTo(36,z);c.lineTo(w-8,z);c.stroke();c.fillText(number(v,def[3]===3?2:0),31,z+4)}
 c.strokeStyle=color;c.lineWidth=2.5;c.lineCap='round';c.lineJoin='round';c.beginPath();let active=false;ps.forEach((p,i)=>{if(p.value===null){active=false;return}if(!active)c.moveTo(x(i),y(p.value));else c.lineTo(x(i),y(p.value));active=true});c.stroke();c.fillStyle=color;ps.forEach((p,i)=>{if(p.value!==null){c.beginPath();c.arc(x(i),y(p.value),ps.length>40?2:3.3,0,Math.PI*2);c.fill()}});c.fillStyle='#b4c3c1';c.textAlign='left';c.fillText(dateLabel(ps[0]?.date),36,h-5);if(ps.length>1){c.textAlign='right';c.fillText(dateLabel(ps.at(-1)?.date),w-8,h-5)}
}
const sections={overview:['FCR','VFC_SDNN','sleep_h','VO2','SRF','IEF_A'],cardio:['FCR','VFC_SDNN','VO2','SpO2','FR'],sleep:['sleep_h','SRF'],activity:['steps','exercise_min'],scores:['SSB','SRF','IEF_H','IEF_A','IAA','ICD','VO2'],running:['EC','EC2_estabilizada','RC1','VEP','DC']};
const tabs={overview:'Visão geral',cardio:'Cardio',sleep:'Sono',activity:'Atividade',scores:'Indicadores',running:'Corridas'};
function pace(v){if(val(v)===null||v<=0)return '—';const s=Math.round(v*60);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function workouts(daily){return daily.flatMap(d=>(Array.isArray(d.workouts)?d.workouts:[]).filter(w=>/correr|running|corrida/i.test(w.modalidade||'')).map(w=>({...w,day:d.day}))).sort((a,b)=>(a.inicio||a.day).localeCompare(b.inicio||b.day))}
function render(target,data,mode='overview',range='30',gran='daily'){
 const n=normalized(data),rows=rangeDays(n.daily,range),monthly=gran==='monthly',monthRows=n.months,allRows=monthly?monthRows:rows;
 const current=data.current||{},latest=n.daily.at(-1),source=data.source||{},ref=current.referenceDate||latest?.day,now=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),lag=ref?Math.floor((Date.parse(now)-Date.parse(ref))/86400000):null;
 const selected=sections[mode]||sections.overview, charts=[];
 const htmlChart=(key,ps)=>{const id='hd-chart-'+charts.length;charts.push({id,ps,key});return chartHtml(id,ps,key)};
 const lastMonth=monthRows.at(-1)?.[1]||{},score=monthValue(lastMonth,'SSB'),icd=monthValue(lastMonth,'ICD');
 const cards=mode==='overview'?'<div class="hd-kpis">'+[['SSB','Saúde biométrica',score,lastMonth?.SSB?.status],['SRF','Recuperação',metrics(latest,'SRF'),latest?.indicators?.SRF?.status],['IEF_A','Estresse agudo',metrics(latest,'IEF_A'),latest?.indicators?.IEF_A?.status],['ICD','Completude mensal',icd,lastMonth?.ICD?.status]].map(([k,label,value,status])=>'<div class="panel hd-kpi"><span>'+esc(label)+'</span><strong style="color:'+byKey[k][4]+'">'+number(value)+'</strong><small>'+esc(status?String(status).replaceAll('_',' '):value===null?'Sem dado':'/100')+'</small></div>').join('')+'</div>':'';
 const plan=data.training||{},sess=plan.session||plan.plan||{},title=sess.split?'Treino '+sess.split+' · '+(sess.name||''):sess.name||'Treino ainda não definido';
 const runs=workouts(rows),runChart=key=>htmlChart(key,runs.map(w=>({date:w.day,value:unbox(w.valores?.[key]),status:w.motivos?.[key]})));
 const sleep=latest?.sleep?.stages_h,stages=sleep?['profundo','rem','nucleo','acordado'].map((k,i)=>({k,value:val(sleep[k]),color:['#8fa5ff','#71d8f4','#a99af6','#e7a96c'][i]})):[];
 const total=stages.reduce((s,x)=>s+(x.value??0),0);
 target.innerHTML='<div class="hd-source"><div><span class="hd-overline">Dados até</span><strong>'+esc(ref?ref.split('-').reverse().join('/'):'—')+'</strong><small>'+esc(source.label||'Camada Gold · P03')+'</small></div><span class="hd-tag '+((lag>1||current.status==='partial')?'hd-warn':'')+'">'+(lag>1?'Defasagem: '+lag+' dias':current.status==='partial'?'Dados parciais':'Fonte conectada')+'</span></div>'+
 ((source.p03MatchesCurrent===false||source.mode==='shadow')?'<p class="hd-notice">P04 em validação; a revisão P03 pode não corresponder ao P02 atual. Indicadores provisórios não são tratados como definitivos.</p>':'')+
 (lag>1?'<p class="hd-notice">A hora de atualização da fonte não é a data da medição. O histórico exibido depende da última consolidação disponível.</p>':'')+
 '<div class="hd-tabs" role="group" aria-label="Seções do painel">'+Object.entries(tabs).map(([k,label])=>'<button type="button" data-hd-tab="'+k+'" aria-pressed="'+(mode===k)+'">'+label+'</button>').join('')+'</div>'+
 '<div class="hd-controls"><div class="hd-segment" aria-label="Granularidade"><button data-hd-gran="daily" aria-pressed="'+(!monthly)+'">Diário</button><button data-hd-gran="monthly" aria-pressed="'+monthly+'">Mensal</button></div><div class="hd-segment" aria-label="Período">'+[['7','7d'],['30','30d'],['90','90d'],['all','Tudo']].map(([k,label])=>'<button data-hd-range="'+k+'" '+(monthly?'disabled':'')+' aria-pressed="'+(range===k)+'">'+label+'</button>').join('')+'</div></div>'+
 cards+(mode==='overview'?'<div class="panel hd-plan"><span class="hd-overline">Plano de treino · '+esc(plan.date||'—')+'</span><strong>'+esc(title)+'</strong><small>'+esc(plan.approval_status==='approved_by_user'?'Aprovado por você':plan.approval_status||plan.status||'Sem confirmação')+'</small></div>':'')+
 (mode==='sleep'&&total>0?'<div class="panel hd-plan"><span class="hd-overline">Estágios do sono · '+esc(latest.day)+'</span><div class="hd-stages">'+stages.map(x=>'<span style="background:'+x.color+';width:'+((x.value??0)/total*100)+'%"></span>').join('')+'</div><div class="hd-stage-legend">'+stages.map(x=>'<span><i style="background:'+x.color+'"></i>'+esc(x.k)+' '+number(x.value,1)+' h</span>').join('')+'</div></div>':'')+
 (monthly&&['sleep','activity'].includes(mode)?'<p class="hd-notice">Esta categoria está disponível no modo diário.</p>':mode==='running'?(monthly?'<p class="hd-notice">Detalhes de corridas estão disponíveis no modo diário.</p>':'<div class="hd-chart-grid">'+selected.map(runChart).join('')+'</div><div class="panel hd-runlist"><h3>Corridas registradas · '+runs.length+'</h3>'+(!runs.length?'<p class="sub">Nenhuma corrida disponível na fonte para o período.</p>':runs.slice().reverse().map(w=>'<div class="hd-run"><div><strong>'+esc(w.day.split('-').reverse().join('/'))+'</strong><small>'+esc(w.modalidade)+'</small></div><div><strong>'+number(val(w.entradas?.distancia_m)===null?null:w.entradas.distancia_m/1000,2)+' km</strong><small>'+pace(w.valores?.ritmo_min_km)+' /km · '+number(w.entradas?.fc_media)+' bpm</small></div></div>').join(''))+'</div>'):'<div class="hd-chart-grid">'+selected.filter(k=>monthly?['SSB','ICD','VO2','SRF','IEF_A','IEF_H','IAA'].includes(k):!['SSB','ICD'].includes(k)).map(k=>htmlChart(k,points(allRows,k,monthly))).join('')+'</div>')+
 (mode==='overview'&&!monthly?'<div class="hd-section"><h3>Evolução mensal</h3><div class="hd-chart-grid">'+['VO2','SSB','ICD'].map(k=>htmlChart(k,points(monthRows,k,true))).join('')+'</div></div>':'')+
 (mode==='scores'&&monthly&&lastMonth.SSB?.limite?'<p class="hd-notice">'+esc(lastMonth.SSB.limite)+'</p>':'')+
 '<details class="panel health-integrity"><summary><span><strong>Integridade do sistema</strong><small>Fonte e cobertura</small></span><span class="status-pill">Ver detalhes</span></summary><div class="hd-integrity"><p>Registros diários detalhados: '+n.daily.length+' · Meses: '+n.months.length+'</p><p>Completude dos dados (ICD): '+number(icd)+' /100</p><p>Testes de integridade: '+(data.system?.tests?.length||0)+'</p><p>P03: '+esc(data.trends?.version||'—')+' · P04: '+esc(source.version||'—')+'</p><p>Gerado pela fonte: '+esc(source.generatedAt||'não informado')+'</p>'+((Array.isArray(source.gaps)?source.gaps:[]).map(x=>'<p>• '+esc(x)+'</p>').join(''))+'<p>Este painel não substitui avaliação clínica. As lacunas não são convertidas em zero.</p></div></details>';
 requestAnimationFrame(()=>charts.forEach(c=>draw(target.querySelector('#'+c.id),c.ps,c.key)));
 target.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.hdTab)render(target,data,b.dataset.hdTab,range,b.dataset.hdTab==='scores'?'monthly':b.dataset.hdTab==='running'?'daily':gran);else if(b.dataset.hdRange)render(target,data,mode,b.dataset.hdRange,gran);else if(b.dataset.hdGran)render(target,data,mode,range,b.dataset.hdGran)};
}
const api={render,normalized,rangeDays,points,metrics,monthValue,mean,delta,workouts};if(typeof module!=='undefined')module.exports=api;else root.HealthDashboard=api;
})(typeof window!=='undefined'?window:globalThis);
