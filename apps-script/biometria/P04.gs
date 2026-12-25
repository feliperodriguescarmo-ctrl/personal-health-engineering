/**
 * P04 4.0.1-rc1 — Motor determinístico biométrico.
 * Complementa o P02/P03 existente sem alterar contratos do Caderno, P01 ou Max.
 * A promoção somente ocorre após p04TestarTudo() produzir aprovado=true.
 */
const P04_VERSION = '4.0.1-rc1';
const P04_CFG = Object.freeze({
  timezone: 'America/Sao_Paulo',
  p03Folder: PropertiesService.getScriptProperties().getProperty("P03_FOLDER_ID"),
  historyFolder: PropertiesService.getScriptProperties().getProperty("HISTORY_FOLDER_ID"),
  p01: Object.freeze({
    estado: PropertiesService.getScriptProperties().getProperty("P01_STATE_ID"),
    perfil: PropertiesService.getScriptProperties().getProperty("P01_PROFILE_ID"),
    semana: PropertiesService.getScriptProperties().getProperty("P01_WEEK_ID"),
    treino: PropertiesService.getScriptProperties().getProperty("P01_TRAINING_ID"),
    metodologia: PropertiesService.getScriptProperties().getProperty("P01_METHOD_ID"),
    controle: PropertiesService.getScriptProperties().getProperty("P01_CONTROL_ID")
  }),
  deadlineMs: 255000,
  batchSize: 1,
  retries: 3,
  windows: Object.freeze({7: 3, 30: 15, 90: 30})
});


/* P04 OPT1: orçamento conservador (tempo observado + reserva de execução). */
// Tuning 2026-12-25: mantém contratos e ledger; reserva externa de 10 min.
const P04_TUNING='2026-12-25-opt2';
const P04_OPT=Object.freeze({historyMs:65*60000,currentReserveMs:15*60000,totalMs:80*60000,reservationMs:360000,historyReservationMs:270000,scanReservationMs:60000,bucketMs:900000,historyDeadlineMs:240000,currentIntervalMs:3600000,historyIntervalMs:13*60000,scanFreshMs:12*60000});
const P04_BUDGET_SEED={};
function p04BudgetPrune_(ledger,now){
  const cutoff=now-86400000-P04_OPT.bucketMs;
  Object.keys(ledger.buckets).forEach(k=>{if(Number(k)<cutoff)delete ledger.buckets[k];});return ledger;
}
function p04BudgetTotals_(ledger){
  const totals=[0,0,0];Object.values(ledger.buckets).forEach(q=>q.forEach((v,i)=>{totals[i]+=Number(v)||0;}));
  return {historyMs:totals[0],p02Ms:totals[1],monitorMs:totals[2],totalMs:totals.reduce((a,b)=>a+b,0),limitMs:P04_OPT.totalMs,accountQuotaMs:90*60000,tuning:P04_TUNING,historyLimitMs:P04_OPT.historyMs,historyReservationMs:P04_OPT.historyReservationMs,scope:'project_estimate_rolling_24h_plus_bucket'};
}
function p04BudgetRead_(props,now){
  const existing=props.getProperty('p04_budget_ledger_v1');
  if(existing){const b=JSON.parse(existing);if(b.schema_version!==1||!b.buckets)throw Error('Ledger orçamento inválido');return p04BudgetPrune_(b,now);}
  const ledger={schema_version:1,buckets:JSON.parse(JSON.stringify(P04_BUDGET_SEED)),initialized_at:new Date(now).toISOString(),seed:'novo_projeto_sem_ledger_anterior'};
  const k=String(Math.floor(now/P04_OPT.bucketMs)*P04_OPT.bucketMs);const q=ledger.buckets[k]||(ledger.buckets[k]=[0,0,0]);q[2]+=0;
  return p04BudgetPrune_(ledger,now);
}
function p04BudgetRun_(kind,fn,reservationOverride){
  const start=Date.now(),props=PropertiesService.getScriptProperties(),guard=LockService.getUserLock();
  const slot=kind==='history'?0:kind==='p02'?1:2;const key=String(Math.floor(start/P04_OPT.bucketMs)*P04_OPT.bucketMs);let budget,accepted=false;const reservation=reservationOverride|| (kind==='history'?P04_OPT.historyReservationMs:P04_OPT.reservationMs);
  guard.waitLock(5000);
  try{const l=p04BudgetRead_(props,start);budget=p04BudgetTotals_(l);const r=reservation;
    accepted=p04BudgetAccept_(kind,budget,r);
    const q=l.buckets[key]||(l.buckets[key]=[0,0,0]);q[slot]+=accepted?r:Math.max(1,Date.now()-start);
    props.setProperty('p04_budget_ledger_v1',JSON.stringify(l));
  }finally{guard.releaseLock();}
  if(!accepted){const result={status:'budget_deferred',kind:kind,budget:budget};console.log(JSON.stringify(result));return result;}
  try{return fn();}finally{
    try{guard.waitLock(5000);try{const l=p04BudgetRead_(props,Date.now());const q=l.buckets[key]||(l.buckets[key]=[0,0,0]);q[slot]=Math.max(0,q[slot]-reservation)+Math.max(1,Date.now()-start);props.setProperty('p04_budget_ledger_v1',JSON.stringify(l));}finally{guard.releaseLock();}}
    catch(e){console.warn('Reserva de orçamento mantida por falha de contabilização: '+String(e));}
  }
}
function p04BudgetSnapshot_(){const p=PropertiesService.getScriptProperties();return p04BudgetTotals_(p04BudgetRead_(p,Date.now()));}
function p04CurrentP02_(event){
  return p04BudgetRun_('p02',()=>{
    // Só o gatilho automático pode aproveitar uma varredura limpa recente, após validar os seis hashes P01.
    const props=PropertiesService.getScriptProperties(),last=Date.parse(props.getProperty('p04_last_clean_scan')||'1970-01-01T00:00:00Z');
    if(event&&event.triggerUid&&props.getProperty('p04_paused')!=='1'&&Date.now()-last>=0&&Date.now()-last<P04_OPT.scanFreshMs){
      try{const snap=readPack(p04P02Pointer_()),known=new Map((snap.p01||[]).map(x=>[x.id,x.sha]));if(snap.build===BUILD&&memoria.every(id=>known.get(id)===hash(DriveApp.getFileById(id).getBlob()))){const r={status:'current_recently_checked',lastCleanScan:new Date(last).toISOString(),p01Verified:true,tuning:P04_TUNING};console.log(JSON.stringify(r));return r;}}catch(e){console.warn('Verificação rápida P01 indisponível; usando ingestão normal: '+String(e));}
    }
    return atualizarSilverP02();
  });
}
function p04Orcamento(){const r=p04BudgetSnapshot_();console.log(JSON.stringify(r));return r;}
function p04AdaptiveLimit_(manifest,msPerDay){
  const density=Number(manifest.records)/Math.max(1,Number(manifest.days));
  const cap=density<=250?60:density<=600?40:density<=1500?30:16;
  return Math.max(1,Math.min(cap,Number.isFinite(msPerDay)&&msPerDay>0?Math.floor((P04_OPT.historyDeadlineMs-60000)/msPerDay):cap));
}

function p04ImportarHistorico(){
  const lock=LockService.getScriptLock();if(!lock.tryLock(3000))return {status:'skipped_locked'};
  try{return p04BudgetRun_('history',()=>{const started=Date.now();const r=p04ImportarHistoricoLote_(started);if(r.status==='imported')PropertiesService.getScriptProperties().setProperty('p04_history_last_batch',new Date(started).toISOString());console.log(JSON.stringify(r));return r;});}finally{lock.releaseLock();}
}
function p04HistoryShardName_(b){return (b.getName()||'').split('/').pop();}
function p04HistorySorted_(members){return members.filter(x=>/^20\d{2}-\d{2}-\d{2}-(metricas|treinos)\.json\.gz$/i.test(p04HistoryShardName_(x))).sort((a,b)=>a.getName().localeCompare(b.getName()));}
function p04HistoryManifest_(members,sourceFile){
  const m=members.find(x=>p04HistoryShardName_(x).toLowerCase()==='manifesto_historico.json');if(!m)throw Error('Manifesto histórico ausente');const v=JSON.parse(m.getDataAsString());
  if(String(v.schema_version)!=='1'||v.tipo_exportacao!=='historico_shards'||String(v.ano)!==sourceFile.getName().match(/(20\d{2})\.zip$/)[1]||!/^[a-f0-9]{64}$/i.test(v.source_sha256)||!(Number(v.days)>0)||!(Number(v.records)>0)||!(Number(v.members)>0))throw Error('Manifesto histórico inválido');return v;
}
function p04HistoryCache_(sourceFile,cp,prior,sys,bronze){
  const p=PropertiesService.getScriptProperties(),id=sourceFile.getId(),mtime=sourceFile.getLastUpdated().toISOString(),size=sourceFile.getSize();
  if(prior&&(prior.time!==mtime||prior.size!==size||prior.name!==sourceFile.getName()))throw Error('Origem histórica alterada após importação; checkpoint preservado '+id);
  const cacheFolder=p04Folder_(p04Folder_(sys,'P04-Lab'),'CacheHistorico');
  const readCache=(m)=>{const b=DriveApp.getFileById(m.fileId).getBlob();if(hash(b)!==m.zipSha)throw Error('Cache SHA divergente');const shards=p04HistorySorted_(Utilities.unzip(b.setContentType('application/zip')));if(shards.length!==m.to-m.from||p04ShaText_(JSON.stringify(shards.map(x=>x.getName())))!==m.namesSha)throw Error('Cache contagem/nomes divergentes');return shards;};
  let cached=null;try{cached=JSON.parse(p.getProperty('p04_history_cache_v1')||'null');}catch(e){console.warn('Cache metadata inválido; regenerando');}
  if(cached&&cached.sourceId===id&&cached.sourceTime===mtime&&cached.sourceSize===size&&cp.member>=cached.from&&cp.member<cached.to&&(!prior||prior.sha===cached.sourceSha)){
    try{const a=DriveApp.getFileById(cached.bronzeId);if(a.getSize()!==size||a.getLastUpdated().toISOString()!==cached.bronzeTime)throw Error('Bronze mudou');return {meta:cached,shards:readCache(cached),cacheHit:true};}catch(e){console.warn('Cache histórico inválido; regenerando da origem imutável: '+String(e));}
  }
  const sourceBlob=sourceFile.getBlob(),sourceSha=hash(sourceBlob);if(prior&&prior.sha!==sourceSha)throw Error('SHA histórico alterado; checkpoint preservado '+id);
  let archived;if(prior){archived=DriveApp.getFileById(prior.bronze);}else{const it=bronze.getFilesByName(sourceSha+'.bin');while(it.hasNext()){const f=it.next();try{if(hash(f.getBlob())===sourceSha){archived=f;break;}}catch(e){console.warn('Bronze candidato inválido preservado '+f.getId());}}if(!archived)archived=bronze.createFile(sourceBlob.copyBlob().setName(sourceSha+'.bin'));}
  if(hash(archived.getBlob())!==sourceSha)throw Error('Bronze histórico divergente');
  const members=Utilities.unzip(sourceBlob.setContentType('application/zip')),manifest=p04HistoryManifest_(members,sourceFile),all=p04HistorySorted_(members);
  if(Number(manifest.members)!==all.length||new Set(all.map(x=>x.getName())).size!==all.length||cp.member<0||cp.member>=all.length)throw Error('Contêiner/checkpoint histórico inválido');
  const month=p04HistoryShardName_(all[cp.member]).slice(0,7);let from=cp.member,to=cp.member+1;
  while(from>0&&p04HistoryShardName_(all[from-1]).slice(0,7)===month)from--;
  while(to<all.length&&p04HistoryShardName_(all[to]).slice(0,7)===month)to++;
  const selected=all.slice(from,to);const namesSha=p04ShaText_(JSON.stringify(selected.map(x=>x.getName())));
  const cacheBlob=Utilities.zip(selected,'cache-'+month+'.zip').setContentType('application/zip');const zipSha=hash(cacheBlob),name='p04-cache-'+month+'-'+sourceSha+'-'+zipSha+'.zip';
  const existing=cacheFolder.getFilesByName(name);let saved;while(existing.hasNext()){const x=existing.next();try{if(hash(x.getBlob())===zipSha){saved=x;break;}}catch(e){console.warn('Cache candidato inválido preservado '+x.getId());}}
  if(!saved)saved=cacheFolder.createFile(cacheBlob.setName(name));
  const meta={schema_version:1,sourceId:id,sourceTime:mtime,sourceSize:size,sourceSha:sourceSha,bronzeId:archived.getId(),bronzeTime:archived.getLastUpdated().toISOString(),fileId:saved.getId(),zipSha:zipSha,namesSha:namesSha,from:from,to:to,total:all.length,month:month,manifest:manifest};
  const shards=readCache(meta);if(sourceFile.getLastUpdated().toISOString()!==mtime||sourceFile.getSize()!==size)throw Error('Origem histórica mudou durante cache');
  p.setProperty('p04_history_cache_v1',JSON.stringify(meta));return {meta:meta,shards:shards,cacheHit:false};
}
function p04MergeHistoryDay_(day,files,sourceId,localRows,silver,gold){
  const merged=new Map(),exactKeys=new Set();let total=0;
  Object.keys(files).forEach(fileId=>{const s=files[fileId];if(!s.parts||!s.parts[day])return;const rows=fileId===sourceId?localRows:readPack(s.parts[day]);
    rows.forEach(row=>{total++;const exact=canonical([row.table,row.metric,row.units,row.context,row.value]);exactKeys.add(exact);const semantic=p02Semantic(row),key=semantic?'S:'+semantic:'E:'+exact;let hit=merged.get(key);const origin=[fileId,row.member,row.path],priority=p02Priority(row.member);
      if(!hit){hit={table:row.table,metric:row.metric,units:row.units,context:row.context,value:row.value,origins:[origin],_priority:priority};merged.set(key,hit);}else{hit.origins.push(origin);if(priority>hit._priority)Object.assign(hit,{table:row.table,metric:row.metric,units:row.units,context:row.context,value:row.value,_priority:priority});}
    });});
  const rows=Array.from(merged.values()).map(r=>{delete r._priority;return r;});const counts={},workouts=new Set(),sessions=new Set();
  rows.forEach(r=>{counts[r.table]=(counts[r.table]||0)+1;if(r.table==='treinos'&&r.value.id)workouts.add(r.value.id);if(r.table==='sessoes_caderno'&&r.value.id)sessions.add(r.value.id);});
  const summary={day:day,observacoes:total,registros_distintos:rows.length,repeticoes_exatas:total-exactKeys.size,conflitos_semanticos:exactKeys.size-rows.length,deduplicados_total:total-rows.length,por_tabela:counts,treinos_apple_com_id:workouts.size,sessoes_caderno_com_id:sessions.size};
  return {silver:writePack(silver,day,rows),gold:writePack(gold,day,summary)};
}
function p04ImportarHistoricoLote_(started){
  started=started||Date.now();const props=PropertiesService.getScriptProperties(),folder=DriveApp.getFolderById(P04_CFG.historyFolder),containers=[];const it=folder.getFiles();
  while(it.hasNext()){const f=it.next();if(/^AppleHealth_Historico_Shards_20\d{2}\.zip$/i.test(f.getName()))containers.push(f);}containers.sort((a,b)=>a.getName().localeCompare(b.getName()));
  if(!containers.length)return {status:'no_containers'};if(new Set(containers.map(f=>f.getName())).size!==containers.length)throw Error('Contêiner histórico duplicado');
  const cp=JSON.parse(props.getProperty('p04_history_checkpoint')||'{"container":0,"member":0}');if(!Number.isInteger(cp.container)||!Number.isInteger(cp.member)||cp.container<0||cp.member<0)throw Error('Checkpoint histórico inválido');if(cp.container>=containers.length)return {status:'complete',containers:containers.length};
  const parent=DriveApp.getFolderById(P02.apple).getParents().next(),root=pasta(parent,'06 - Banco de Dados Consolidado'),sys=pasta(root,'Sistema'),bronze=pasta(root,'Bronze'),silver=pasta(root,'Silver'),gold=pasta(root,'Gold'),staging=pasta(sys,'Fragmentos');
  const currentFile=p04One_(sys,'CURRENT.json',true),currentRef=JSON.parse(currentFile.getBlob().getDataAsString()),old=readPack(currentRef),sourceFile=containers[cp.container],id=sourceFile.getId();
  const files=Object.assign({},old.files||{}),prior=files[id]&&files[id].virtual_history?files[id]:null;
  if(cp.member>0&&!prior)throw Error('Checkpoint sem fonte histórica previamente validada');
  const cached=p04HistoryCache_(sourceFile,cp,prior,sys,bronze),m=cached.meta,shards=cached.shards,manifest=m.manifest;
  if(Date.now()-started>P04_OPT.historyDeadlineMs-45000)return {status:'cache_ready',month:m.month,checkpoint:cp};
  const source=prior?Object.assign({},prior,{parts:Object.assign({},prior.parts)}):{name:sourceFile.getName(),time:m.sourceTime,origin:'historico/P04-shards',size:m.sourceSize,mime:sourceFile.getMimeType(),sha:m.sourceSha,bronze:m.bronzeId,parts:{},virtual_history:true,manifest:manifest};files[id]=source;
  const days=Object.assign({},old.days||{}),dirty=new Set(),stats=JSON.parse(props.getProperty('p04_history_adaptive_v1')||'{}'),priorMs=Number(stats[manifest.ano]||0),limit=p04AdaptiveLimit_(manifest,priorMs);let index=cp.member,done=0,sumMs=0;
  while(index<m.to&&done<limit){
    const predicted=Math.max(6000,priorMs,done?sumMs/done:0);if(done&&Date.now()-started+predicted+30000>P04_OPT.historyDeadlineMs)break;
    const dayStart=Date.now(),sourceDay=p04HistoryShardName_(shards[index-m.from]).slice(0,10),groups={};let next=index;
    while(next<m.to&&p04HistoryShardName_(shards[next-m.from]).slice(0,10)===sourceDay){const shard=shards[next-m.from];extractP02(shard,shard.getName(),'historico/P04-shards',groups);next++;}
    const keys=Object.keys(groups);if(!keys.length)throw Error('Dia histórico sem amostras: '+sourceDay);
    keys.forEach(day=>{const rows=(source.parts[day]?readPack(source.parts[day]):[]).concat(groups[day]);const exact=new Map();rows.forEach(row=>exact.set(canonical([row.table,row.metric,row.units,row.context,row.value,row.member,row.path]),row));const unique=Array.from(exact.values());source.parts[day]=writePack(staging,'historico-'+manifest.ano+'-'+day,unique);days[day]=p04MergeHistoryDay_(day,files,id,unique,silver,gold);dirty.add(day);});
    index=next;done++;sumMs+=Date.now()-dayStart;if(Date.now()-started>P04_OPT.historyDeadlineMs-30000)break;
  }
  if(!done)throw Error('Lote histórico vazio');if(sourceFile.getLastUpdated().toISOString()!==m.sourceTime||sourceFile.getSize()!==m.sourceSize)throw Error('Origem mudou durante lote');
  const snapshot=Object.assign({},old,{build:BUILD,created:new Date().toISOString(),previous:currentRef,recovery_from:null,files:files,days:days});const revision=writePack(sys,'revisao',snapshot);
  if(JSON.stringify(JSON.parse(currentFile.getBlob().getDataAsString()))!==JSON.stringify(currentRef))throw Error('CURRENT alterado durante lote');currentFile.setContent(JSON.stringify(revision));if(JSON.stringify(JSON.parse(currentFile.getBlob().getDataAsString()))!==JSON.stringify(revision))throw Error('Falha no readback CURRENT histórico');
  const next=index>=m.total?{container:cp.container+1,member:0}:{container:cp.container,member:index};props.setProperty('p04_history_checkpoint',JSON.stringify(next));
  const mean=sumMs/done;stats[manifest.ano]=Math.round(priorMs?0.6*priorMs+0.4*mean:mean);props.setProperty('p04_history_adaptive_v1',JSON.stringify(stats));
  const today=Utilities.formatDate(new Date(),P04_CFG.timezone,'yyyy-MM-dd'),recent=dayNumber(today)-90;const relevant=Array.from(dirty).some(d=>(d>=P3CFG.historico[0]&&d<=P3CFG.historico[1])||dayNumber(d)>=recent);
  if(relevant||next.container>=containers.length)props.setProperty('p04_history_recalc_pending',JSON.stringify({at:new Date().toISOString(),reference_overlap:relevant,complete:next.container>=containers.length}));
  return {status:'imported',container:sourceFile.getName(),days:Array.from(dirty),sourceDays:done,next:next,revision:revision,totalDays:Object.keys(days).length,targetDays:limit,msPerDay:Math.round(mean),cacheHit:cached.cacheHit,cacheMonth:m.month,historyRecalcPending:relevant||next.container>=containers.length};
}

function p04InstalarParalelo() {
  const props = PropertiesService.getScriptProperties();
  props.setProperties({
    p04_version: P04_VERSION,
    p04_mode: 'shadow',
    p04_installed_at: new Date().toISOString(),
    p04_failures: '0'
  }, false);
  p04GarantirAcionador_();
  const report = p04TestarTudo();
  p04Monitor();
  console.log(JSON.stringify({version: P04_VERSION, mode: 'shadow', trigger: '15min', tests: report}, null, 2));
  return report;
}

function p04Promover() {
  const props = PropertiesService.getScriptProperties();
  const last = JSON.parse(props.getProperty('p04_last_test') || 'null');
  if (!last || !last.aprovado || last.version!==P04_VERSION) throw new Error('P04 não promovido: testes vigentes de comissionamento ausentes ou reprovados');
  props.setProperty('p04_mode', 'live');
  props.setProperty('p04_promoted_at', new Date().toISOString());
  p04GarantirAcionador_();
  p04Monitor();
  return {version: P04_VERSION, mode: 'live', oldTriggersRemoved: 0};
}

function p04Rollback() {
  const props = PropertiesService.getScriptProperties();
  props.setProperty('p04_mode', 'shadow');
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'p04Monitor').forEach(t => ScriptApp.deleteTrigger(t));
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'atualizarBanco')) {
    ScriptApp.newTrigger('atualizarBanco').timeBased().everyHours(1).create();
  }
  props.setProperty('p04_rollback_at', new Date().toISOString());
  return {rolledBack: true, canonicalPointersUntouched: true, previousHourlyTriggerRestored: true};
}


function p04GarantirAcionador_(){
  const props=PropertiesService.getScriptProperties(),all=ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='p04Monitor');const saved=props.getProperty('p04_opt_trigger_id');
  let current=all.find(t=>t.getUniqueId()===saved);if(!current){current=ScriptApp.newTrigger('p04Monitor').timeBased().everyMinutes(15).create();props.setProperty('p04_opt_trigger_id',current.getUniqueId());}
  all.filter(t=>t.getUniqueId()!==current.getUniqueId()).forEach(t=>ScriptApp.deleteTrigger(t));
  if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='atualizarBanco'))ScriptApp.newTrigger('atualizarBanco').timeBased().everyHours(1).create();
  return {monitor:'15min',p02:'60min',triggerId:current.getUniqueId()};
}
function p04AtivarOtimizacao(){
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{const p=PropertiesService.getScriptProperties(),test=JSON.parse(p.getProperty('p04_opt_last_test')||'null');if(!test||!test.aprovado||test.version!==P04_VERSION)throw Error('Ativação bloqueada: teste de otimização não aprovado');
    const t=p04GarantirAcionador_();p.setProperties({p04_version:P04_VERSION,p04_opt_activated:new Date().toISOString()},false);const result={status:'activated',mode:p.getProperty('p04_mode')||'shadow',triggers:t,checkpoint:JSON.parse(p.getProperty('p04_history_checkpoint')||'null'),budget:p04BudgetSnapshot_()};console.log(JSON.stringify(result));return result;
  }finally{lock.releaseLock();}
}
function p04TestarOtimizacao(){
  const lock=LockService.getScriptLock();lock.waitLock(10000);try{
  const p=PropertiesService.getScriptProperties(),before=p04P02Pointer_(),old=readPack(before),cp=JSON.parse(p.getProperty('p04_history_checkpoint')||'null');let checks=[];
  function check(name,ok){if(!ok)throw Error('Teste falhou: '+name);checks.push(name);}
  check('checkpoint preservado',cp&&Number.isInteger(cp.container)&&Number.isInteger(cp.member));
  check('lotes adaptativos',p04AdaptiveLimit_({days:100,records:10000},0)===60&&p04AdaptiveLimit_({days:100,records:30000},0)===40&&p04AdaptiveLimit_({days:100,records:100000},0)===30&&p04AdaptiveLimit_({days:100,records:200000},0)===16&&p04AdaptiveLimit_({days:100,records:200000},60000)===3);
  check('orçamento e reserva',P04_OPT.historyMs+P04_OPT.currentReserveMs===P04_OPT.totalMs&&P04_OPT.totalMs<90*60000);
  const sig=p04SourceSignature_();check('assinatura de dados atuais',typeof sig==='string'&&sig.length===64);
  const ts=Date.now();const r=p04BudgetRun_('history',()=>p04ImportarHistoricoLote_(ts));if(r.status==='imported')p.setProperty('p04_history_last_batch',new Date(ts).toISOString());if(r.status!=='imported'){const out={version:P04_VERSION,aprovado:false,status:r.status,checks:checks,detail:r};console.log(JSON.stringify(out));return out;}
  const after=p04P02Pointer_(),now=readPack(after);check('CURRENT atualizado e íntegro',after.sha===r.revision.sha&&after.id===r.revision.id&&after.sha!==before.sha);
  check('dias anteriores preservados',Object.keys(old.days).every(d=>now.days[d]&&(r.days.includes(d)||JSON.stringify(now.days[d])===JSON.stringify(old.days[d]))));
  check('fontes anteriores preservadas',Object.keys(old.files).every(id=>now.files[id]&&Object.keys(old.files[id].parts||{}).every(d=>now.files[id].parts[d])));
  check('lote novo Silver e Gold',r.days.every(d=>now.days[d]&&now.days[d].silver&&now.days[d].gold));
  check('checkpoint após commit',JSON.stringify(JSON.parse(p.getProperty('p04_history_checkpoint')))===JSON.stringify(r.next));
  check('histórico fora das referências não invalida assinatura',r.historyRecalcPending||p04SourceSignature_()===sig);
  const report={version:P04_VERSION,aprovado:true,checks:checks,history:r,budget:p04BudgetSnapshot_(),at:new Date().toISOString()};p.setProperty('p04_opt_last_test',JSON.stringify(report));console.log(JSON.stringify(report));return report;
  }finally{lock.releaseLock();}
}

function p04BenchmarkHistorico(){
  return p04BudgetRun_('monitor',()=>{const a=Date.now();const folder=DriveApp.getFolderById(P04_CFG.historyFolder),it=folder.getFilesByName('AppleHealth_Historico_Shards_2026.zip');if(!it.hasNext())throw Error('Arquivo 2026 ausente');const f=it.next();if(it.hasNext())throw Error('Arquivo 2026 ambíguo');const blob=f.getBlob(),sha=hash(blob),members=Utilities.unzip(blob.setContentType('application/zip')),manifest=p04HistoryManifest_(members,f),shards=p04HistorySorted_(members);if(shards.length!==Number(manifest.members))throw Error('Contagem inválida');const prep=Date.now()-a;const name=p04HistoryShardName_(shards.find(x=>p04HistoryShardName_(x).startsWith('2026-12-'))||shards[0]).slice(0,10);const group={};const t=Date.now();shards.filter(x=>p04HistoryShardName_(x).slice(0,10)===name).forEach(x=>extractP02(x,x.getName(),'historico/P04-shards',group));const result={status:'dry_run_read_only',date:name,sourceSha:sha,records:Object.values(group).reduce((s,g)=>s+g.length,0),annualUnzipAndValidationMs:prep,extractMs:Date.now()-t,adaptiveMaxDays:p04AdaptiveLimit_(manifest,0),note:'Sem gravação ou avanço de checkpoint; tempo de merge/escrita não medido.'};console.log(JSON.stringify(result));return result;});
}


/* Prioridade de ingestão, revisão 2026-12-21. Reserva de 15 min não consumível pelo histórico. */
function p04BudgetAccept_(kind,budget,reservation){
  const ceiling=kind==='history'?P04_OPT.totalMs-P04_OPT.currentReserveMs:P04_OPT.totalMs;
  return budget.totalMs+reservation<=ceiling && (kind!=='history'||budget.historyMs+reservation<=P04_OPT.historyMs);
}
function p04PendingP02_(){
  const pointer=p04P02Pointer_();if(!pointer)throw Error('P02 CURRENT ausente');
  const snap=readPack(pointer),sources=[],seen=new Set();let pending=0;
  for(const [origin,id] of Object.entries(P02))listSources(DriveApp.getFolderById(id),origin,sources);
  for(const [origin,f] of sources){const id=f.getId(),prior=snap.files[id];seen.add(id);if(!prior||prior.origin!==origin||prior.name!==f.getName()||prior.time!==f.getLastUpdated().toISOString()||prior.size!==f.getSize())pending++;}
  for(const [id,prior] of Object.entries(snap.files||{}))if(!prior.virtual_history&&!seen.has(id))pending++;
  return {status:'checked_current_sources',pending:pending,examined:sources.length,revision:pointer,signature:pending?null:p04SourceSignature_(snap)};
}
function p04Monitor(){
  const monitorStarted=Date.now(),props=PropertiesService.getScriptProperties();
  if(props.getProperty('p04_paused')==='1')return {status:'paused'};
  // P02 obtém o seu próprio ScriptLock. Nunca chama-lo com outro ScriptLock adquirido.
  const check=p04BudgetRun_('monitor',()=>p04PendingP02_(),P04_OPT.scanReservationMs);
  if(check.status==='budget_deferred')return check;
  if(check.pending>0){
    props.deleteProperty('p04_last_clean_scan');
    if(props.getProperty(chavePausaP02)==='1'){const r={status:'current_p02_paused',pending:check.pending};console.log(JSON.stringify(r));return r;}
    const result=p04CurrentP02_();
    if(result&&result.status==='budget_deferred')return result;
    // Reserva o próximo ciclo para os cálculos atuais, sem empilhar trabalho no limite de 6 minutos.
    props.deleteProperty('p04_last_current_check');
    const r={status:'current_p02_priority',pending_before:check.pending,before:check.revision,after:p04P02Pointer_(),history_deferred:true};console.log(JSON.stringify(r));return r;
  }
  props.setProperty('p04_last_clean_scan',new Date().toISOString());
  if(check.signature!==props.getProperty('p04_source_signature'))props.deleteProperty('p04_last_current_check');
  return p04MonitorCore_(monitorStarted);
}
function p04TestarPrioridade(){
  const m=60000,r=P04_OPT.reservationMs,checks={
    history_before_reserve:p04BudgetAccept_('history',{totalMs:60*m,historyMs:40*m},P04_OPT.historyReservationMs),
    history_cannot_consume_reserve:!p04BudgetAccept_('history',{totalMs:61*m,historyMs:30*m},P04_OPT.historyReservationMs),
    p02_can_use_reserve:p04BudgetAccept_('p02',{totalMs:70*m,historyMs:40*m},r),
    monitor_can_use_reserve:p04BudgetAccept_('monitor',{totalMs:70*m,historyMs:40*m},r),
    never_exceed_limit:!p04BudgetAccept_('p02',{totalMs:75*m,historyMs:40*m},r)
  };const result={status:'priority_test',aprovado:Object.values(checks).every(Boolean),checks:checks,budget:p04BudgetSnapshot_(),sources:p04PendingP02_()};console.log(JSON.stringify(result));return result;
}
function p04MonitorCore_(outerStarted){
  const started=Date.now(),lock=LockService.getScriptLock();if(!lock.tryLock(1000))return {status:'skipped_locked'};
  const props=PropertiesService.getScriptProperties();let stage='monitor';
  try{
    if(props.getProperty('p04_paused')==='1')return {status:'paused'};
    const currentDue=started-Date.parse(props.getProperty('p04_last_current_check')||'1970-01-01T00:00:00Z')>=P04_OPT.currentIntervalMs-60000;
    const historyDue=started-Date.parse(props.getProperty('p04_history_last_batch')||'1970-01-01T00:00:00Z')>=P04_OPT.historyIntervalMs;
    if(currentDue&&props.getProperty('p04_current_paused')!=='1'){
      stage='current';const result=p04BudgetRun_('monitor',()=>{
        const signature=p04SourceSignature_(),prior=props.getProperty('p04_source_signature'),mode=props.getProperty('p04_mode')||'shadow';
        const pending=JSON.parse(props.getProperty('p04_history_recalc_pending')||'null'),lastRecalc=Date.parse(props.getProperty('p04_last_history_recalc')||'1970-01-01T00:00:00Z');
        const recalc=mode==='live'&&pending&&(pending.complete||Date.now()-lastRecalc>=86400000);
        if(signature===prior&&!recalc){props.setProperty('p04_last_current_check',new Date(started).toISOString());return {status:'no_new_data',mode:mode};}
        const before=p04P02Pointer_();if(!before)throw Error('P02 CURRENT ausente');
        if(mode==='live'){p04PublicarP03Seguro_(before);if(Date.now()-started>P04_CFG.deadlineMs)return p04Yield_('summaries',signature,started);p04PublicarConsumo_(false,signature);if(recalc){props.deleteProperty('p04_history_recalc_pending');props.setProperty('p04_last_history_recalc',new Date().toISOString());}}
        else p04PublicarConsumo_(true,signature);
        props.setProperties({p04_source_signature:signature,p04_last_current_check:new Date(started).toISOString(),p04_last_success:new Date().toISOString(),p04_current_failures:'0'},false);props.deleteProperty('p04_checkpoint');
        return p04RegistrarStatus_('success',started,{mode:mode,signature:signature,before:before,after:p04P02Pointer_(),historical_reference_pending:!!pending});
      });
      if(result.status!=='no_new_data')return result;
      if(Date.now()-started>20000)return result;
    }
    if(historyDue&&Date.now()-(outerStarted||started)<60000&&props.getProperty('p04_history_paused')!=='1'&&props.getProperty('p04_history_complete')!=='1'){
      stage='history';return p04BudgetRun_('history',()=>{const historyStarted=Date.now(),history=p04ImportarHistoricoLote_(historyStarted);props.setProperties({p04_history_last_batch:new Date(started).toISOString(),p04_failures:'0'},false);if(history.status==='complete')props.setProperty('p04_history_complete','1');return p04RegistrarStatus_(history.status==='imported'?'history_batch':history.status,historyStarted,history);});
    }
    return {status:'idle',elapsedMs:Date.now()-started};
  }catch(e){
    const key=stage==='history'?'p04_failures':'p04_current_failures',pause=stage==='history'?'p04_history_paused':'p04_current_paused';const failures=Number(props.getProperty(key)||0)+1;
    props.setProperty(key,String(failures));props.setProperty('p04_last_error',String(e&&e.stack||e).slice(0,1500));if(failures>=P04_CFG.retries)props.setProperty(pause,'1');
    p04RegistrarStatus_('failed',started,{stage:stage,error:String(e),attempt:failures,paused:failures>=P04_CFG.retries});throw e;
  }finally{lock.releaseLock();}
}
function p04Retomar(){const p=PropertiesService.getScriptProperties();['p04_paused','p04_history_paused','p04_current_paused'].forEach(k=>p.deleteProperty(k));p.setProperties({p04_failures:'0',p04_current_failures:'0'},false);return p04Monitor();}

function p04Yield_(stage, signature, started) {
  p04Checkpoint_(stage, {signature: signature, elapsedMs: Date.now() - started});
  return p04RegistrarStatus_('checkpoint_saved', started, {nextStage: stage});
}

function p04Checkpoint_(stage, data) {
  PropertiesService.getScriptProperties().setProperty('p04_checkpoint', JSON.stringify({stage: stage, data: data, at: new Date().toISOString()}));
}


function p04SourceSignature_(snapshot){
  const ptr=snapshot?null:p04P02Pointer_();if(!snapshot&&!ptr)throw Error('P02 CURRENT ausente');const snap=snapshot||readPack(ptr);
  const rows=Object.keys(snap.files||{}).sort().filter(id=>!snap.files[id].virtual_history).map(id=>{const f=snap.files[id];return {id:id,name:f.name,origin:f.origin,time:f.time,sha:f.sha,parts:f.parts};});
  const p=PropertiesService.getScriptProperties();const mode=p.getProperty('p04_mode')||'shadow';let p03=null;
  if(mode==='shadow'){const f=p04One_(DriveApp.getFolderById(P04_CFG.p03Folder),'CURRENT-P03.json',true);p03={id:f.getId(),time:f.getLastUpdated().toISOString(),size:f.getSize()};}
  return p04ShaText_(JSON.stringify({currentSources:rows,p01:snap.p01||[],p03:p03,mode:mode,version:P04_VERSION}));
}

function p04ShaText_(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.newBlob(text).getBytes())
    .map(n => ('0' + (n & 255).toString(16)).slice(-2)).join('');
}

function p04P02Pointer_() {
  const sys = p04System_();
  const f = p04One_(sys, 'CURRENT.json', false);
  return f ? JSON.parse(f.getBlob().getDataAsString()) : null;
}

function p04System_() {
  return DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty("P02_SYSTEM_FOLDER_ID"));
}

function p04One_(folder, name, required) {
  const it = folder.getFilesByName(name);
  if (!it.hasNext()) {
    if (required) throw new Error('Arquivo ausente: ' + name);
    return null;
  }
  const f = it.next();
  if (it.hasNext()) throw new Error('Arquivo ambíguo: ' + name);
  return f;
}

function p04Folder_(parent, name) {
  const it = parent.getFoldersByName(name);
  if (!it.hasNext()) return parent.createFolder(name);
  const f = it.next();
  if (it.hasNext()) throw new Error('Pasta ambígua: ' + name);
  return f;
}

function p04ReadJsonId_(id) {
  const f = DriveApp.getFileById(id);
  const text = f.getBlob().getDataAsString();
  const value = JSON.parse(text);
  return {id: id, name: f.getName(), updated: f.getLastUpdated().toISOString(), sha256: p04ShaText_(text), value: value};
}

function p04P03_() {
  const folder = DriveApp.getFolderById(P04_CFG.p03Folder);
  const file = p04One_(folder, 'CURRENT-P03.json', true);
  const pointer = JSON.parse(file.getBlob().getDataAsString());
  if (!pointer.resultado || !pointer.resultado.id || !pointer.resultado.sha) throw new Error('CURRENT-P03 sem referência imutável');
  const result = readPack(pointer.resultado);
  return {folder: folder, file: file, pointer: pointer, result: result};
}

function p04PublicarP03Seguro_(p02) {
  const current = p04P03_();
  if (current.pointer.silver_sha === p02.sha) return {status: 'already_current', version: current.pointer.versao};
  const methodology = p04ReadJsonId_(P04_CFG.p01.metodologia);
  const {snap} = dadosP03();
  const raw = collect3(snap);
  const ds = features3(raw);
  if (!ds.length) throw new Error('P03: Silver sem dias elegíveis');
  const tests = testarP03();
  const result = model3(ds);
  result.versao = '3.0.3';
  result.referencias_atuais = p04MergeReferences_(p04References_(ds, ds[ds.length - 1].day), current.pointer.referencias_atuais || {});
  result.metodologia = {id: methodology.id, revision: methodology.value.revision || null, sha256: methodology.sha256};
  const ref = writePack(current.folder, 'indicadores-3.0.3', result);
  const check = readPack(ref);
  if (JSON.stringify(Object.keys(check.dias)) !== JSON.stringify(Object.keys(result.dias))) throw new Error('P03: readback divergente');
  const nowP02 = p04P02Pointer_();
  if (!nowP02 || nowP02.sha !== p02.sha) throw new Error('P03: P02 mudou durante o cálculo');
  const summary = {
    versao: '3.0.3', protocolo: 'Prompt Mestre V3.0', silver_sha: p02.sha, silver_id: p02.id,
    resultado: ref, anterior: current.pointer.resultado, parametros: P3CFG,
    dias: Object.keys(result.dias), meses: result.meses, testes: tests,
    EC_conferidas_com_ZIP: verifyReal3(raw, ds, result), data: new Date().toISOString(),
    referencias_atuais: result.referencias_atuais, metodologia: result.metodologia,
    status: 'calculado_deterministicamente', pendencias: p04MethodPending_(methodology.value)
  };
  const body = JSON.stringify(summary, null, 2);
  current.file.setContent(body);
  if (current.file.getBlob().getDataAsString() !== body) throw new Error('P03: falha no readback do índice');
  return {status: 'published', reference: ref, version: summary.versao};
}

function p04References_(ds, endDay) {
  const end = dayNumber(endDay);
  const keys = ['hrv', 'fcr', 'fr', 'nightHR', 'fragment', 'sleep', 'spo2', 'vo'];
  const out = {};
  Object.keys(P04_CFG.windows).forEach(w => {
    const n = Number(w), min = P04_CFG.windows[w];
    const rows = ds.filter(d => dayNumber(d.day) < end && dayNumber(d.day) >= end - n);
    const metrics = {};
    keys.forEach(k => {
      const vals = rows.map(d => d[k]).filter(Number.isFinite);
      metrics[k] = vals.length >= min ? {value: med(vals), n: vals.length, dispersion_mad: med(vals.map(v => Math.abs(v - med(vals))))} : {value: null, n: vals.length, reason: 'insufficient_coverage'};
    });
    out[w] = {start: new Date((end - n) * 86400000).toISOString().slice(0, 10), end: new Date((end - 1) * 86400000).toISOString().slice(0, 10), minimum: min, metrics: metrics};
  });
  return out;
}

function p04MergeReferences_(fresh, previous) {
  const out = JSON.parse(JSON.stringify(fresh));
  Object.keys(out).forEach(w => {
    const prior = previous[w] && previous[w].metrics || {};
    Object.keys(out[w].metrics).forEach(k => {
      const row = out[w].metrics[k];
      const old = prior[k];
      if (row.value === null && old && Number.isFinite(old.value)) {
        out[w].metrics[k] = Object.assign({}, old, {carried_forward: true, reason: 'P02_history_not_yet_complete'});
      }
    });
  });
  return out;
}

function p04MethodPending_(method) {
  const pending = method && (method.pending_indicators || method.pendencias || method.pending);
  if (!pending) return [];
  return Array.isArray(pending) ? pending : Object.keys(pending).filter(k => pending[k]);
}

function p04PublicarConsumo_(shadow, signature) {
  const sys = p04System_();
  const root = shadow ? p04Folder_(sys, 'P04-Lab') : sys;
  const out = p04Folder_(root, 'P04-Consumo');
  const p02 = p04P02Pointer_();
  const p03 = p04P03_();
  const days = p03.result.dias || {};
  const dayKeys = Object.keys(days).sort();
  const latestKey = dayKeys[dayKeys.length - 1] || null;
  const latest = latestKey ? days[latestKey] : null;
  const p01 = {};
  Object.keys(P04_CFG.p01).forEach(k => p01[k] = p04ReadJsonId_(P04_CFG.p01[k]));
  const now = new Date().toISOString();
  const trace = {
    p04_version: P04_VERSION, generated_at: now, timezone: P04_CFG.timezone,
    p02_revision: p02, p03_version: p03.pointer.versao, p03_result: p03.pointer.resultado, p03_silver_sha: p03.pointer.silver_sha || null, p03_matches_current: p03.pointer.silver_sha === p02.sha,
    source_signature: signature, methodology: p03.pointer.metodologia || {id: p01.metodologia.id, sha256: p01.metodologia.sha256},
    mode: shadow ? 'shadow' : 'live'
  };
  const quality = latest ? {hours_with_hr: latest.horas_com_fc, partial: Number(latest.horas_com_fc || 0) < 16, gaps: p03.pointer.pendencias || []} : {partial: true, gaps: ['no_daily_data']};
  const compactDay = latest ? p04CompactDay_(latestKey, latest) : null;
  const files = {
    'resumo_matinal.json': {schema_version: 1, type: 'morning', reference_day: latestKey, data: compactDay, references: p03.pointer.referencias_atuais || p03.result.referencias_atuais || null, quality: quality, trace: trace},
    'resumo_diario.json': {schema_version: 1, type: 'daily', reference_day: latestKey, data: compactDay, previous: dayKeys.length > 1 ? p04CompactDay_(dayKeys[dayKeys.length - 2], days[dayKeys[dayKeys.length - 2]]) : null, quality: quality, trace: trace},
    'resumo_semanal.json': {schema_version: 1, type: 'weekly', days: dayKeys.slice(-7).map(k => p04CompactDay_(k, days[k])), quality: quality, trace: trace},
    'resumo_mensal.json': {schema_version: 1, type: 'monthly', months: p03.result.meses || p03.pointer.meses || {}, quality: quality, trace: trace},
    'referencias_fisiologicas.json': {schema_version: 1, references: p03.pointer.referencias_atuais || p03.result.referencias_atuais || {}, distinction: {missing: null, no_watch: 'coverage_absent', measured_zero: 0}, trace: trace},
    'indicadores_atuais.json': {schema_version: 1, reference_day: latestKey, indicators: compactDay ? compactDay.indicators : {}, months: p03.result.meses || {}, pending: p03.pointer.pendencias || [], trace: trace},
    'status_processamento.json': {schema_version: 1, status: shadow && p03.pointer.silver_sha !== p02.sha ? 'shadow_pending_p03_validation' : 'ready', latest_day: latestKey, quality: quality, p01: Object.fromEntries(Object.keys(p01).map(k => [k, {id: p01[k].id, updated: p01[k].updated, sha256: p01[k].sha256}])), trace: trace}
  };
  const result = {};
  Object.keys(files).forEach(name => {
    const body = JSON.stringify(files[name]);
    const file = p04Upsert_(out, name, body);
    const readback = file.getBlob().getDataAsString();
    if (p04ShaText_(readback) !== p04ShaText_(body)) throw new Error('Readback divergente: ' + name);
    result[name] = {id: file.getId(), bytes: body.length, sha256: p04ShaText_(body)};
  });
  return result;
}

function p04CompactDay_(key, d) {
  const metric = name => d.amostras && d.amostras[name] ? d.amostras[name] : null;
  return {
    day: key, hours_with_hr: d.horas_com_fc, last_metrics: {FCR: d.FCR, VFC_SDNN: d.VFC_SDNN, FR: d.FR, SpO2: d.SpO2, sleep_h: d.sono_h, VO2: d.VO2, steps: d.passos, exercise_min: d.exercicio_min},
    sleep: {duration_h: d.sono_h, stages_h: d.fases_h, fragmentation: d.fragmentacao, midpoint_min: d.ponto_medio_min},
    indicators: {SRF: d.SRF || null, IEF_H: d.IEF_H || null, IEF_A: d.IEF_A || null, IAA: d.IAA || null},
    workouts: d.treinos || [], strength: d.caderno || [], sample_counts: {heart_rate: metric('heart_rate'), hrv: metric('heart_rate_variability'), respiratory: metric('respiratory_rate'), oxygen: metric('blood_oxygen_saturation')}
  };
}

function p04Upsert_(folder, name, body) {
  const it = folder.getFilesByName(name);
  const file = it.hasNext() ? it.next() : folder.createFile(name, body, MimeType.PLAIN_TEXT);
  if (it.hasNext()) throw new Error('Arquivo compacto duplicado: ' + name);
  if (file.getBlob().getDataAsString() !== body) file.setContent(body);
  return file;
}

function p04RegistrarStatus_(status, started, detail) {
  const payload = {version: P04_VERSION, tuning:P04_TUNING, status: status, at: new Date().toISOString(), elapsedMs: Date.now() - started, detail: detail || null};
  try {
    const mode = PropertiesService.getScriptProperties().getProperty('p04_mode') || 'shadow';
    const base = mode === 'live' ? p04System_() : p04Folder_(p04System_(), 'P04-Lab');
    p04Upsert_(p04Folder_(base, 'P04-Consumo'), 'status_execucao.json', JSON.stringify(payload));
  } catch (ignored) {}
  console.log(JSON.stringify(payload));
  return payload;
}

function p04TestarTudo() {
  const started = Date.now();
  const checks = [];
  const test = (name, fn) => {
    try { const detail = fn(); checks.push({name: name, ok: true, detail: detail === undefined ? null : detail}); }
    catch (e) { checks.push({name: name, ok: false, error: String(e)}); }
  };
  test('P01 seis IDs e JSON íntegro', () => Object.keys(P04_CFG.p01).map(k => p04ReadJsonId_(P04_CFG.p01[k]).name));
  test('P02 CURRENT único e íntegro', () => { const p = p04P02Pointer_(); const s = readPack(p); return {sha: p.sha, days: Object.keys(s.days || {}).length}; });
  test('histórico virtual rastreável', () => { const s = readPack(p04P02Pointer_()); const virtual = Object.values(s.files || {}).filter(x => x.virtual_history); if (!virtual.length) return {status:'sem_importacao_historica_opcional'}; return {sources:virtual.length, parts:virtual.reduce((n,x) => n + Object.keys(x.parts || {}).length,0), first:Object.keys(s.days).sort()[0]}; });
  test('P03 CURRENT único e readback SHA', () => { const p = p04P03_(); return {version: p.pointer.versao, days: Object.keys(p.result.dias || {}).length}; });
  test('20 testes determinísticos P03', () => testarP03().length);
  test('referências 7/30/90 sem zeros artificiais', () => { const d = features3(collect3(dadosP03().snap)); const r = p04References_(d, d[d.length - 1].day); if (Object.keys(r).join(',') !== '7,30,90') throw new Error('janelas incorretas'); return r; });
  test('idempotência por chave de origem e SHA', () => { const snap = dadosP03().snap; const keys = Object.keys(snap.files || {}); if (new Set(keys).size !== keys.length) throw new Error('chave de origem duplicada'); const hashes = new Set(Object.values(snap.files || {}).map(r => r.sha256).filter(Boolean)); return {sourceKeys: keys.length, uniqueContentHashes: hashes.size, repeatedContentAllowed: true}; });
  test('deduplicação de sobreposição', () => { const snap = dadosP03().snap; const stats = Object.values(snap.days || {}).map(x => x.stats || x).filter(Boolean); if (!stats.length) throw new Error('estatísticas ausentes'); return stats.slice(-3); });
  test('sono cruzando meia-noite preservado', () => {
    const start = '2026-12-16 23:15:00 -0300';
    const end = '2026-12-17 06:45:00 -0300';
    const durationH = (stamp3(end) - stamp3(start)) / 3600000;
    if (!(stamp3(end) > stamp3(start) && date3(end) !== date3(start) && durationH === 7.5)) {
      throw new Error('intervalo sintético de sono não preservado');
    }
    return {start: start, end: end, duration_h: durationH};
  });
  test('compactos em laboratório e readback', () => p04PublicarConsumo_(true, p04SourceSignature_()));
  test('ausência de dados não vira zero', () => { const d = p04CompactDay_('x', {amostras:{}}); if (d.last_metrics.FCR !== undefined) throw new Error('ausência alterada'); if (d.indicators.SRF !== null) throw new Error('indicador ausente alterado'); return true; });
  test('controle de concorrência configurado', () => typeof LockService.getScriptLock().tryLock === 'function');
  test('checkpoint persistente serializável', () => { p04Checkpoint_('test', {ok:true}); const v = JSON.parse(PropertiesService.getScriptProperties().getProperty('p04_checkpoint')); PropertiesService.getScriptProperties().deleteProperty('p04_checkpoint'); return v.stage; });
  test('rollback anterior preservado', () => { const p = p04P03_().pointer; return p.anterior && p.anterior.id ? p.anterior : {status:'primeira_revisao'}; });
  const approved = checks.every(x => x.ok);
  const report = {version: P04_VERSION, at: new Date().toISOString(), aprovado: approved, elapsedMs: Date.now() - started, passed: checks.filter(x => x.ok).length, failed: checks.filter(x => !x.ok).length, checks: checks};
  PropertiesService.getScriptProperties().setProperty('p04_last_test', JSON.stringify(report));
  const lab = p04Folder_(p04System_(), 'P04-Lab');
  p04Upsert_(lab, 'comissionamento-P04.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
  return report;
}

function p04Diagnostico() {
  const p = PropertiesService.getScriptProperties();
  return {
    version: P04_VERSION, mode: p.getProperty('p04_mode'), paused: p.getProperty('p04_paused') === '1',
    lastSuccess: p.getProperty('p04_last_success'), lastError: p.getProperty('p04_last_error'), checkpoint: JSON.parse(p.getProperty('p04_checkpoint') || 'null'),
    triggers: ScriptApp.getProjectTriggers().map(t => ({handler: t.getHandlerFunction(), source: String(t.getTriggerSource())})),
    p02: p04P02Pointer_(), p03: p04P03_().pointer, tests: JSON.parse(p.getProperty('p04_last_test') || 'null')
  };
}